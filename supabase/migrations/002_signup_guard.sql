-- Provisioning is trusted only when it is stamped by the Auth Admin API.
-- A public signUp request can set user metadata, but cannot set app metadata.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path=public as $$
begin
 if coalesce(new.raw_app_meta_data->>'vertice_provisioned','false')<>'true' then
   raise exception 'Cadastro exclusivo da equipe; solicite acesso ao administrador.';
 end if;
 insert into profiles(id,name) values(new.id,coalesce(new.raw_user_meta_data->>'name',''));
 return new;
end;
$$;
