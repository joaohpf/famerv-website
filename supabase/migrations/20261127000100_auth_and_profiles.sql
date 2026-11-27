-- Equipe administrativa, perfis de clientes/sócios e funções de apoio.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Equipe do painel administrativo
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text not null,
  role       text not null check (role in ('super', 'diretoria', 'financeiro', 'comercial', 'estoque', 'eventos', 'checkin')),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Verdadeiro quando o usuário logado é admin ativo com um dos perfis pedidos.
-- O superadministrador passa em qualquer verificação.
create or replace function public.is_admin(required_roles text[] default null)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admins a
    where a.user_id = auth.uid()
      and a.active
      and (required_roles is null or a.role = 'super' or a.role = any (required_roles))
  );
$$;

create policy "Equipe vê a equipe"
  on public.admins for select to authenticated
  using (public.is_admin());

create policy "Superadmin gerencia a equipe"
  on public.admins for all to authenticated
  using (public.is_admin(array['super']))
  with check (public.is_admin(array['super']));

-- ---------------------------------------------------------------------------
-- Perfis (um por conta criada no site)
-- ---------------------------------------------------------------------------
create sequence public.member_number_seq start 1001;

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  name          text not null,
  email         text not null unique,
  phone         text,
  course        text,
  member_number integer not null unique default nextval('public.member_number_seq'),
  status        text not null default 'ativo' check (status in ('ativo', 'bloqueado')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Perfil visível ao dono e à equipe"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "Cliente edita o próprio perfil"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- O cliente só altera dados de contato; status e número de sócio ficam com o sistema.
revoke update on public.profiles from authenticated;
grant update (name, phone, course) on public.profiles to authenticated;

-- Cria o perfil automaticamente quando alguém se cadastra pelo Supabase Auth.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
