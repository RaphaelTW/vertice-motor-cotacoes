-- Apply after 001_initial.sql and 002_signup_guard.sql. No existing rows are removed.
alter table public.catalog add column if not exists revision bigint not null default 1;

create table if not exists public.privacy_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id),
  kind text not null check (kind in ('access','correction','erasure','anonymization')),
  description text not null check (char_length(description) between 10 and 2000),
  status text not null default 'open' check (status in ('open','in_review','resolved','rejected')),
  admin_note text,
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists privacy_requests_owner_created on public.privacy_requests(requester_id, created_at desc);
alter table public.privacy_requests enable row level security;
create policy privacy_request_read on public.privacy_requests for select to authenticated
  using (requester_id = auth.uid() or public.is_admin());
create policy privacy_request_create on public.privacy_requests for insert to authenticated
  with check (requester_id = auth.uid() and status = 'open' and admin_note is null and reviewed_by is null);
create policy privacy_request_admin_update on public.privacy_requests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
revoke all on public.privacy_requests from anon, authenticated;
grant select, insert on public.privacy_requests to authenticated;
grant update(status, admin_note, reviewed_by, updated_at) on public.privacy_requests to authenticated;
grant all on public.privacy_requests to service_role;

create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid,
  operation text not null,
  entity text not null,
  record_id text not null,
  result text not null default 'success',
  occurred_at timestamptz not null default now()
);
create index if not exists audit_events_occurred on public.audit_events(occurred_at desc);
alter table public.audit_events enable row level security;
create policy audit_admin_read on public.audit_events for select to authenticated using (public.is_admin());
revoke all on public.audit_events from anon, authenticated;
grant select on public.audit_events to authenticated;
grant all on public.audit_events to service_role;
grant usage, select on sequence public.audit_events_id_seq to service_role;

create or replace function public.record_audit_change() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare actor uuid := auth.uid();
begin
  if actor is not null then
    insert into public.audit_events(actor_id, operation, entity, record_id)
    values (actor, lower(tg_op), tg_table_name,
      case when tg_op = 'DELETE' then old.id::text else new.id::text end);
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;
revoke all on function public.record_audit_change() from public, anon, authenticated;
create trigger catalog_audit after insert or update on public.catalog
  for each row execute function public.record_audit_change();
create trigger profiles_audit after update on public.profiles
  for each row execute function public.record_audit_change();
create trigger deals_audit after update on public.deals
  for each row execute function public.record_audit_change();
create trigger privacy_requests_audit after insert or update on public.privacy_requests
  for each row execute function public.record_audit_change();

create or replace function public.guard_catalog_revision() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if new.revision <> old.revision + 1 then
    raise exception 'Revisão do catálogo desatualizada';
  end if;
  return new;
end;
$$;
create trigger catalog_revision_guard before update on public.catalog
  for each row execute function public.guard_catalog_revision();

create table if not exists public.rate_limit_buckets (
  key_hash text primary key,
  attempts integer not null,
  window_started_at timestamptz not null,
  expires_at timestamptz not null
);
create index if not exists rate_limit_buckets_expiry on public.rate_limit_buckets(expires_at);
revoke all on public.rate_limit_buckets from public, anon, authenticated;
grant all on public.rate_limit_buckets to service_role;

create or replace function public.consume_rate_limit(p_key_hash text, p_limit integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare count_now integer;
begin
  if p_key_hash !~ '^[a-f0-9]{64}$' or p_limit < 1 or p_limit > 1000
     or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'Parâmetros inválidos';
  end if;
  insert into public.rate_limit_buckets(key_hash, attempts, window_started_at, expires_at)
    values (p_key_hash, 1, now(), now() + make_interval(secs => p_window_seconds))
    on conflict (key_hash) do update set
      attempts = case when rate_limit_buckets.expires_at <= now() then 1 else rate_limit_buckets.attempts + 1 end,
      window_started_at = case when rate_limit_buckets.expires_at <= now() then now() else rate_limit_buckets.window_started_at end,
      expires_at = case when rate_limit_buckets.expires_at <= now() then now() + make_interval(secs => p_window_seconds) else rate_limit_buckets.expires_at end
    returning attempts into count_now;
  return count_now <= p_limit;
end;
$$;
revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;

-- Resolve retries atomically and return the original snapshot to the trusted API.
create or replace function public.create_quote(p_owner uuid, p_snapshot jsonb, p_request uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare q public.quotes;
begin
  insert into public.quotes(owner_id, snapshot, request_id)
    values (p_owner, p_snapshot, p_request)
    on conflict (request_id) do nothing returning * into q;
  if q.id is null then
    select * into q from public.quotes where request_id = p_request;
    if q.id is null or q.owner_id <> p_owner then
      raise exception 'Solicitação inválida';
    end if;
  else
    insert into public.deals(owner_id, quote_id) values (p_owner, q.id);
  end if;
  return jsonb_build_object('id', q.id, 'number', q.number,
    'public_token', q.public_token, 'snapshot', q.snapshot);
end;
$$;
revoke all on function public.create_quote(uuid,jsonb,uuid) from public, anon, authenticated;
grant execute on function public.create_quote(uuid,jsonb,uuid) to service_role;
