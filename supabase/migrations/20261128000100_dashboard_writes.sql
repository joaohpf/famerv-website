-- Gravações do painel: histórico de movimentações de estoque e status do cliente.

create table public.stock_movements (
  id            bigint generated always as identity primary key,
  variant_id    uuid references public.product_variants (id) on delete set null,
  product_id    text references public.products (id) on delete set null,
  type          text not null check (type in ('entrada', 'reposicao', 'saida', 'ajuste', 'reserva', 'liberacao', 'venda', 'devolucao')),
  quantity      integer not null check (quantity >= 0),
  on_hand_after integer not null check (on_hand_after >= 0),
  reason        text not null,
  order_id      uuid references public.orders (id) on delete set null,
  created_by    uuid default auth.uid() references auth.users (id) on delete set null,
  created_by_name text,
  created_at    timestamptz not null default now()
);

create index stock_movements_created_idx on public.stock_movements (created_at desc);
create index stock_movements_variant_idx on public.stock_movements (variant_id);

alter table public.stock_movements enable row level security;

create policy "Equipe vê movimentações de estoque"
  on public.stock_movements for select to authenticated
  using (public.is_admin());

create policy "Estoque e comercial registram movimentações"
  on public.stock_movements for insert to authenticated
  with check (public.is_admin(array['estoque', 'comercial']));

-- O cliente pode editar o próprio perfil, mas o status (ativo/bloqueado) só muda por aqui.
create or replace function public.set_customer_status(customer_id uuid, new_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin(array['diretoria', 'comercial']) then
    raise exception 'Sem permissão para alterar o status de clientes' using errcode = '42501';
  end if;

  update public.profiles set status = new_status where id = customer_id;
end;
$$;

revoke execute on function public.set_customer_status(uuid, text) from public, anon;
grant execute on function public.set_customer_status(uuid, text) to authenticated;
