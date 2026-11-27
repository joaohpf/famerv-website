-- Checkout simulado: só o superadministrador consegue "pagar" um pedido, sem dinheiro real,
-- para ver o fluxo completo (site -> banco -> painel) antes da integração com o Mercado Pago.
-- O pedido fica marcado como teste (is_test) e segue as mesmas regras do checkout real:
-- preço e estoque são conferidos no servidor, nunca vindos do navegador.

alter table public.orders add column is_test boolean not null default false;

create or replace function public.simulate_checkout(items jsonb, customer jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  item        jsonb;
  qty         integer;
  product     public.products;
  variant     public.product_variants;
  unit_cents  integer;
  cost_cents  integer;
  subtotal    integer := 0;
  new_order   public.orders;
  lines       jsonb := '[]'::jsonb;
  line        jsonb;
begin
  if not public.is_admin(array['super']) then
    raise exception 'O pagamento online ainda não está disponível.';
  end if;
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'A sacola está vazia.';
  end if;

  -- 1. Confere cada item no banco e trava a variação até o fim da transação.
  for item in select * from jsonb_array_elements(items) loop
    qty := (item ->> 'quantity')::integer;
    if qty is null or qty < 1 or qty > 20 then
      raise exception 'Quantidade inválida.';
    end if;

    select * into product from public.products p
     where p.id = item ->> 'product_id' and p.status = 'publicado';
    if not found then
      raise exception 'Produto indisponível: %.', item ->> 'product_id';
    end if;

    select * into variant from public.product_variants v
     where v.product_id = product.id and v.color = item ->> 'color' and v.size = item ->> 'size'
     for update;
    if not found or variant.on_hand - variant.reserved < qty then
      raise exception 'Sem estoque suficiente: % (% %).', product.name, item ->> 'color', item ->> 'size';
    end if;

    unit_cents := coalesce(product.promo_cents, product.price_cents);
    select c.cost_cents into cost_cents from public.product_costs c where c.product_id = product.id;
    subtotal := subtotal + unit_cents * qty;
    lines := lines || jsonb_build_object(
      'product_id', product.id, 'variant_id', variant.id, 'name', product.name, 'color', variant.color,
      'size', variant.size, 'quantity', qty, 'unit_cents', unit_cents, 'unit_cost_cents', cost_cents
    );
  end loop;

  -- 2. Cria o pedido já aprovado, como se o webhook do pagamento tivesse confirmado.
  insert into public.orders (customer_id, customer_name, customer_email, customer_phone, payment_status, payment_method,
                             subtotal_cents, total_cents, approved_at, is_test)
  values (auth.uid(), customer ->> 'name', customer ->> 'email', nullif(customer ->> 'phone', ''), 'aprovado', 'pix',
          subtotal, subtotal, now(), true)
  returning * into new_order;

  -- 3. Itens, baixa de estoque e histórico.
  for line in select * from jsonb_array_elements(lines) loop
    insert into public.order_items (order_id, product_id, variant_id, name, color, size, quantity, unit_cents, unit_cost_cents)
    values (new_order.id, line ->> 'product_id', (line ->> 'variant_id')::uuid, line ->> 'name', line ->> 'color',
            line ->> 'size', (line ->> 'quantity')::integer, (line ->> 'unit_cents')::integer, (line ->> 'unit_cost_cents')::integer);

    update public.product_variants
       set on_hand = on_hand - (line ->> 'quantity')::integer
     where id = (line ->> 'variant_id')::uuid
    returning * into variant;

    insert into public.stock_movements (variant_id, product_id, type, quantity, on_hand_after, reason, order_id, created_by_name)
    values (variant.id, variant.product_id, 'venda', (line ->> 'quantity')::integer, variant.on_hand,
            'Pedido #' || new_order.number || ' (pagamento simulado)', new_order.id, 'Pagamento simulado');
  end loop;

  insert into public.payments (order_id, provider, method, status, amount_cents, fee_cents)
  values (new_order.id, 'simulado', 'pix', 'approved', subtotal, 0);

  return jsonb_build_object(
    'order', jsonb_build_object('id', new_order.id, 'number', new_order.number, 'token', new_order.access_token,
                                'status', 'paid', 'total_cents', new_order.total_cents),
    'payment', jsonb_build_object('provider', 'simulado')
  );
end;
$$;

-- Consulta do pedido ao voltar do pagamento. Funciona sem login: o token do pedido é a prova de acesso.
create or replace function public.get_order_status(order_id uuid, token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('order', jsonb_build_object(
    'id', o.id,
    'number', o.number,
    'total_cents', o.total_cents,
    'status', case o.payment_status
                when 'aprovado' then 'paid'
                when 'aguardando' then 'pending'
                when 'recusado' then 'failed'
                when 'cancelado' then 'cancelled'
                else 'refunded'
              end
  ))
  from public.orders o
  where o.id = order_id and o.access_token = token;
$$;

revoke execute on function public.simulate_checkout(jsonb, jsonb) from public, anon;
grant execute on function public.simulate_checkout(jsonb, jsonb) to authenticated;
revoke execute on function public.get_order_status(uuid, uuid) from public;
grant execute on function public.get_order_status(uuid, uuid) to anon, authenticated;
