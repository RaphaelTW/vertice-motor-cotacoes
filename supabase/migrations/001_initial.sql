-- Run once in the Supabase SQL editor. No credentials belong in this file.
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 name text not null default '', phone text not null default '',
 role text not null default 'seller' check (role in ('admin','seller'))
);
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if coalesce(new.raw_app_meta_data->>'vertice_provisioned','false')<>'true' then raise exception 'Cadastro exclusivo da equipe; solicite acesso ao administrador.'; end if;
 insert into profiles(id,name) values(new.id,coalesce(new.raw_user_meta_data->>'name','')); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role='admin'); $$;
create table public.catalog(id integer primary key check(id=1), data jsonb not null, updated_at timestamptz not null default now());
create table public.quotes(
 id uuid primary key default gen_random_uuid(), number bigint generated always as identity unique,
 owner_id uuid not null references public.profiles(id),
 public_token uuid not null unique default gen_random_uuid(),
 request_id uuid not null unique,
 snapshot jsonb not null, created_at timestamptz not null default now()
);
create table public.deals(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references public.profiles(id),
 quote_id uuid not null unique references public.quotes(id),
 stage text not null default 'Cotação' check(stage in ('Novo lead','Cotação','Em negociação','Venda','Perdida')),
 loss_reason text, created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.catalog enable row level security;
alter table public.quotes enable row level security;
alter table public.deals enable row level security;
create policy profiles_read on profiles for select to authenticated using(id=auth.uid() or is_admin());
create policy profiles_admin on profiles for update to authenticated using(is_admin()) with check(is_admin());
create policy catalog_read on catalog for select to authenticated using(true);
create policy catalog_admin_insert on catalog for insert to authenticated with check(is_admin());
create policy catalog_admin_update on catalog for update to authenticated using(is_admin()) with check(is_admin());
create policy quotes_read on quotes for select to authenticated using(owner_id=auth.uid() or is_admin());
create policy deals_read on deals for select to authenticated using(owner_id=auth.uid() or is_admin());
create policy deals_update on deals for update to authenticated using(owner_id=auth.uid() or is_admin()) with check(owner_id=auth.uid() or is_admin());
grant usage on schema public to authenticated,service_role;
grant select on public.profiles,public.catalog to authenticated;
grant update on public.profiles,public.catalog to authenticated;
grant insert on public.catalog to authenticated;
grant all on public.profiles,public.catalog,public.quotes,public.deals to service_role;
grant usage,select on all sequences in schema public to service_role;
-- Quotes have no insert/update/delete policy. Only server-generated snapshots are accepted.
revoke all on public.quotes from anon,authenticated;
grant select on public.quotes to authenticated;
revoke all on public.deals from anon,authenticated;
grant select on public.deals to authenticated;
grant update(stage,loss_reason) on public.deals to authenticated;
create function public.create_quote(p_owner uuid,p_snapshot jsonb,p_request uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare q public.quotes;
begin
 insert into quotes(owner_id,snapshot,request_id) values(p_owner,p_snapshot,p_request) returning * into q;
 insert into deals(owner_id,quote_id) values(p_owner,q.id);
 return jsonb_build_object('id',q.id,'number',q.number,'public_token',q.public_token);
end; $$;
revoke all on function public.create_quote(uuid,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.create_quote(uuid,jsonb,uuid) to service_role;
-- An immutable snapshot is enforced even for accidental server-side updates.
create function public.immutable_quote() returns trigger language plpgsql as $$ begin raise exception 'Cotações são imutáveis; gere uma nova cotação.'; end; $$;
create trigger quote_immutable before update or delete on quotes for each row execute function immutable_quote();
