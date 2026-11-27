-- Catálogo da FAMERV Store: categorias, produtos, custos e variações (cor x tamanho).

create table public.categories (
  id   text primary key,
  name text not null unique,
  sort integer not null default 0
);

create table public.products (
  id            text primary key check (id ~ '^[a-z0-9-]+$'),
  sku           text not null unique,
  name          text not null check (char_length(name) >= 3),
  description   text,
  category_id   text not null references public.categories (id),
  art           text not null,
  print         text,
  number        integer,
  collection    text,
  price_cents   integer not null check (price_cents > 0),
  promo_cents   integer check (promo_cents > 0 and promo_cents < price_cents),
  colors        text[] not null check (cardinality(colors) > 0),
  sizes         text[] not null check (cardinality(sizes) > 0),
  status        text not null default 'rascunho' check (status in ('rascunho', 'agendado', 'publicado', 'arquivado')),
  featured      boolean not null default false,
  special       boolean not null default false,
  low_stock_min integer not null default 5 check (low_stock_min >= 0),
  images        text[] not null default '{}',
  launch_at     timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on column public.products.art is 'Tipo da peça usado na arte do produto: tee, jersey, hoodie, tank, cap, cup, lanyard, flag, ticket...';

-- Custo fica em tabela separada para nunca ser exposto ao site público.
create table public.product_costs (
  product_id text primary key references public.products (id) on delete cascade,
  cost_cents integer not null check (cost_cents >= 0),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id         uuid primary key default gen_random_uuid(),
  product_id text not null references public.products (id) on delete cascade,
  color      text not null,
  size       text not null,
  sku        text not null unique,
  on_hand    integer not null default 0 check (on_hand >= 0),
  reserved   integer not null default 0 check (reserved >= 0),
  unique (product_id, color, size)
);

create index product_variants_product_idx on public.product_variants (product_id);
create index products_category_idx on public.products (category_id);

create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create trigger product_costs_updated_at
  before update on public.product_costs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Acesso
-- ---------------------------------------------------------------------------
alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.product_costs    enable row level security;
alter table public.product_variants enable row level security;

create policy "Categorias são públicas"
  on public.categories for select to anon, authenticated
  using (true);

create policy "Comercial gerencia categorias"
  on public.categories for all to authenticated
  using (public.is_admin(array['comercial']))
  with check (public.is_admin(array['comercial']));

create policy "Produtos publicados são públicos"
  on public.products for select to anon, authenticated
  using (status = 'publicado' or public.is_admin());

create policy "Comercial gerencia produtos"
  on public.products for all to authenticated
  using (public.is_admin(array['comercial']))
  with check (public.is_admin(array['comercial']));

create policy "Custos visíveis à gestão"
  on public.product_costs for select to authenticated
  using (public.is_admin(array['diretoria', 'financeiro', 'comercial']));

create policy "Comercial gerencia custos"
  on public.product_costs for all to authenticated
  using (public.is_admin(array['comercial']))
  with check (public.is_admin(array['comercial']));

create policy "Variações de produtos visíveis seguem o produto"
  on public.product_variants for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));

create policy "Comercial e estoque gerenciam variações"
  on public.product_variants for all to authenticated
  using (public.is_admin(array['comercial', 'estoque']))
  with check (public.is_admin(array['comercial', 'estoque']));
