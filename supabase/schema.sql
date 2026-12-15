create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  cpf text unique check (cpf ~ '^\d{11}$'),
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

-- papel nunca é lido dos metadados enviados pelo cadastro
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, cpf)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), nullif(new.raw_user_meta_data->>'cpf',''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

create function public.admin_total_usuarios() returns bigint
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'acesso negado' using errcode = '42501'; end if;
  return (select count(*) from public.profiles where role = 'user');
end $$;

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;
create policy ler on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy editar on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

revoke execute on function public.is_admin(), public.admin_total_usuarios() from public, anon;
grant execute on function public.is_admin(), public.admin_total_usuarios() to authenticated;
