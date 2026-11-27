-- Conteúdo institucional do site (eventos, diretoria, troféus) e Sócio FAMERV.

create table public.events (
  id          text primary key check (id ~ '^[a-z0-9-]+$'),
  title       text not null,
  description text,
  category    text,
  starts_at   timestamptz,
  place       text,
  capacity    integer check (capacity > 0),
  status      text not null default 'rascunho' check (status in ('rascunho', 'publicado', 'cancelado')),
  url         text,
  featured    boolean not null default false,
  sales_start timestamptz,
  sales_end   timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (sales_end is null or sales_start is null or sales_end > sales_start)
);

create table public.board_members (
  id        text primary key,
  role      text not null,
  name      text,
  photo_url text,
  crown     boolean not null default false,
  sort      integer not null default 0
);

create table public.trophies (
  id    text primary key,
  title text,
  sport text,
  year  integer check (year between 1950 and 2100),
  sort  integer not null default 0
);

create table public.partners (
  id       text primary key,
  name     text,
  category text not null,
  discount integer check (discount between 1 and 100),
  rule     text,
  city     text,
  url      text,
  active   boolean not null default true,
  sort     integer not null default 0
);

create table public.membership_plans (
  id             text primary key,
  name           text not null,
  interval       text not null check (interval in ('month', 'semester', 'year')),
  price_cents    integer not null check (price_cents > 0),
  monthly_cents  integer not null check (monthly_cents > 0),
  store_discount integer not null default 0 check (store_discount between 0 and 100),
  perks          text[] not null default '{}',
  featured       boolean not null default false,
  active         boolean not null default true,
  sort           integer not null default 0
);

create table public.memberships (
  user_id                  uuid primary key references public.profiles (id) on delete cascade,
  plan_id                  text not null references public.membership_plans (id),
  status                   text not null check (status in ('pending', 'active', 'past_due', 'canceled')),
  since                    date,
  renews_at                timestamptz,
  provider_subscription_id text unique,
  updated_at               timestamptz not null default now()
);

create trigger events_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

create trigger memberships_updated_at
  before update on public.memberships
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Acesso
-- ---------------------------------------------------------------------------
alter table public.events           enable row level security;
alter table public.board_members    enable row level security;
alter table public.trophies         enable row level security;
alter table public.partners         enable row level security;
alter table public.membership_plans enable row level security;
alter table public.memberships      enable row level security;

create policy "Eventos publicados são públicos"
  on public.events for select to anon, authenticated
  using (status = 'publicado' or public.is_admin());

create policy "Eventos gerencia eventos"
  on public.events for all to authenticated
  using (public.is_admin(array['eventos']))
  with check (public.is_admin(array['eventos']));

create policy "Diretoria é pública"
  on public.board_members for select to anon, authenticated
  using (true);

create policy "Troféus são públicos"
  on public.trophies for select to anon, authenticated
  using (true);

create policy "Parceiros ativos são públicos"
  on public.partners for select to anon, authenticated
  using (active or public.is_admin());

create policy "Planos ativos são públicos"
  on public.membership_plans for select to anon, authenticated
  using (active or public.is_admin());

create policy "Diretoria gerencia conteúdo institucional"
  on public.board_members for all to authenticated
  using (public.is_admin(array['diretoria']))
  with check (public.is_admin(array['diretoria']));

create policy "Diretoria gerencia troféus"
  on public.trophies for all to authenticated
  using (public.is_admin(array['diretoria']))
  with check (public.is_admin(array['diretoria']));

create policy "Diretoria gerencia parceiros"
  on public.partners for all to authenticated
  using (public.is_admin(array['diretoria']))
  with check (public.is_admin(array['diretoria']));

create policy "Diretoria gerencia planos"
  on public.membership_plans for all to authenticated
  using (public.is_admin(array['diretoria', 'financeiro']))
  with check (public.is_admin(array['diretoria', 'financeiro']));

-- Assinatura muda só pelo webhook do pagamento (service role); o sócio apenas lê.
create policy "Sócio vê a própria assinatura e a equipe vê todas"
  on public.memberships for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
