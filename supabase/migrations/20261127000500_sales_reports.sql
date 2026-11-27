-- Relatórios de vendas consumidos pelo painel.
-- security_invoker faz as views respeitarem o RLS de orders, e o filtro is_admin
-- impede que um cliente veja estatísticas montadas a partir dos próprios pedidos.

create view public.paid_orders
with (security_invoker = true) as
select *
from public.orders
where payment_status in ('aprovado', 'parcial')
  and public.is_admin(array['diretoria', 'financeiro', 'comercial']);

create view public.sales_by_day
with (security_invoker = true) as
select
  (approved_at at time zone 'America/Sao_Paulo')::date as day,
  count(*)                                             as orders,
  sum(total_cents - refunded_cents)                    as revenue_cents
from public.paid_orders
group by 1;

create view public.top_products
with (security_invoker = true) as
select
  i.product_id,
  coalesce(p.name, min(i.name))                        as name,
  c.name                                               as category,
  sum(i.quantity)                                      as units,
  sum(i.quantity * i.unit_cents)                       as revenue_cents
from public.order_items i
join public.paid_orders o on o.id = i.order_id
left join public.products p on p.id = i.product_id
left join public.categories c on c.id = p.category_id
group by i.product_id, p.name, c.name;

create view public.sales_by_category
with (security_invoker = true) as
select
  coalesce(category, 'Sem categoria') as category,
  sum(units)                          as units,
  sum(revenue_cents)                  as revenue_cents
from public.top_products
group by 1;

revoke all on public.paid_orders, public.sales_by_day, public.top_products, public.sales_by_category from anon;
