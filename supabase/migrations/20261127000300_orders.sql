-- Pedidos, itens e pagamentos.
-- Pedidos NÃO são criados pelo navegador: só a Edge Function de checkout (service role)
-- insere, depois de recalcular preços e estoque no servidor.

create table public.orders (
  id                 uuid primary key default gen_random_uuid(),
  number             bigint generated always as identity (start with 1001) unique,
  customer_id        uuid references public.profiles (id) on delete set null,
  customer_name      text not null,
  customer_email     text not null,
  customer_phone     text,
  payment_status     text not null default 'aguardando'
                     check (payment_status in ('aguardando', 'aprovado', 'recusado', 'cancelado', 'reembolsado', 'parcial')),
  fulfillment_status text not null default 'recebido'
                     check (fulfillment_status in ('recebido', 'separacao', 'retirada', 'enviado', 'entregue', 'cancelado')),
  payment_method     text check (payment_method in ('pix', 'credito', 'debito', 'boleto')),
  subtotal_cents     integer not null check (subtotal_cents >= 0),
  discount_cents     integer not null default 0 check (discount_cents >= 0),
  total_cents        integer not null check (total_cents >= 0),
  refunded_cents     integer not null default 0 check (refunded_cents >= 0),
  coupon_code        text,
  access_token       uuid not null default gen_random_uuid(),
  approved_at        timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check (total_cents = subtotal_cents - discount_cents),
  check (refunded_cents <= total_cents)
);

comment on column public.orders.access_token is 'Permite ao comprador sem conta consultar o pedido ao voltar do pagamento.';

create table public.order_items (
  id              bigint generated always as identity primary key,
  order_id        uuid not null references public.orders (id) on delete cascade,
  product_id      text references public.products (id) on delete set null,
  variant_id      uuid references public.product_variants (id) on delete set null,
  name            text not null,
  color           text,
  size            text,
  quantity        integer not null check (quantity > 0),
  unit_cents      integer not null check (unit_cents >= 0),
  unit_cost_cents integer check (unit_cost_cents >= 0)
);

create table public.payments (
  id                  uuid primary key default gen_random_uuid(),
  order_id            uuid not null references public.orders (id) on delete cascade,
  provider            text not null default 'mercadopago',
  provider_payment_id text unique,
  method              text,
  status              text not null,
  amount_cents        integer not null check (amount_cents >= 0),
  fee_cents           integer check (fee_cents >= 0),
  raw                 jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index orders_customer_idx     on public.orders (customer_id);
create index orders_created_idx      on public.orders (created_at desc);
create index orders_status_idx       on public.orders (payment_status);
create index order_items_order_idx   on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
create index payments_order_idx      on public.payments (order_id);

create trigger orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create trigger payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Acesso
-- ---------------------------------------------------------------------------
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;
alter table public.payments    enable row level security;

create policy "Cliente vê os próprios pedidos e a equipe vê todos"
  on public.orders for select to authenticated
  using (customer_id = auth.uid() or public.is_admin());

create policy "Equipe atualiza pedidos"
  on public.orders for update to authenticated
  using (public.is_admin(array['comercial', 'estoque', 'financeiro']))
  with check (public.is_admin(array['comercial', 'estoque', 'financeiro']));

create policy "Itens seguem a visibilidade do pedido"
  on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));

create policy "Financeiro vê pagamentos"
  on public.payments for select to authenticated
  using (public.is_admin(array['diretoria', 'financeiro']));
