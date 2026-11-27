-- Ingressos: tipos (Pista, Atleta…), lotes com preço e quantidade, ingressos emitidos e check-in.
-- Ingressos NÃO são criados pelo navegador: só a Edge Function de checkout (service role) emite.

create table public.ticket_types (
  id        text primary key,
  event_id  text not null references public.events (id) on delete cascade,
  name      text not null,
  per_buyer integer not null default 4 check (per_buyer between 1 and 20)
);

create table public.ticket_lots (
  id          text primary key,
  event_id    text not null references public.events (id) on delete cascade,
  type_id     text not null references public.ticket_types (id) on delete restrict,
  name        text not null,
  price_cents integer not null check (price_cents >= 0),
  quantity    integer not null check (quantity > 0),
  sold        integer not null default 0 check (sold >= 0),
  reserved    integer not null default 0 check (reserved >= 0),
  starts_at   timestamptz,
  ends_at     timestamptz,
  paused      boolean not null default false,
  check (sold + reserved <= quantity),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create table public.tickets (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique,
  event_id        text not null references public.events (id) on delete restrict,
  lot_id          text references public.ticket_lots (id) on delete set null,
  type_id         text references public.ticket_types (id) on delete set null,
  order_id        uuid references public.orders (id) on delete set null,
  customer_id     uuid references public.profiles (id) on delete set null,
  holder          text not null,
  price_cents     integer not null check (price_cents >= 0),
  cancelled       boolean not null default false,
  used_at         timestamptz,
  used_gate       text,
  checked_by_name text,
  created_at      timestamptz not null default now()
);

create index ticket_types_event_idx on public.ticket_types (event_id);
create index ticket_lots_event_idx  on public.ticket_lots (event_id);
create index tickets_event_idx      on public.tickets (event_id);
create index tickets_customer_idx   on public.tickets (customer_id);

-- ---------------------------------------------------------------------------
-- Acesso
-- ---------------------------------------------------------------------------
alter table public.ticket_types enable row level security;
alter table public.ticket_lots  enable row level security;
alter table public.tickets      enable row level security;

create policy "Tipos de ingresso seguem o evento"
  on public.ticket_types for select to anon, authenticated
  using (exists (select 1 from public.events e where e.id = event_id and (e.status = 'publicado' or public.is_admin())));

create policy "Eventos gerencia tipos de ingresso"
  on public.ticket_types for all to authenticated
  using (public.is_admin(array['eventos']))
  with check (public.is_admin(array['eventos']));

create policy "Lotes seguem o evento"
  on public.ticket_lots for select to anon, authenticated
  using (exists (select 1 from public.events e where e.id = event_id and (e.status = 'publicado' or public.is_admin())));

create policy "Eventos gerencia lotes"
  on public.ticket_lots for all to authenticated
  using (public.is_admin(array['eventos']))
  with check (public.is_admin(array['eventos']));

-- O painel nunca grava sold/reserved: só o checkout no servidor.
revoke update on public.ticket_lots from authenticated;
grant update (id, event_id, type_id, name, price_cents, quantity, starts_at, ends_at, paused) on public.ticket_lots to authenticated;

create policy "Dono vê os próprios ingressos e a equipe vê todos"
  on public.tickets for select to authenticated
  using (customer_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Check-in atômico: duas portarias lendo o mesmo ingresso ao mesmo tempo
-- não conseguem validar a entrada duas vezes.
-- Retorna: ok | usado | cancelado | pagamento | nao_encontrado
-- ---------------------------------------------------------------------------
create or replace function public.check_in_ticket(ticket_id uuid, gate text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  t public.tickets;
  paid boolean;
  staff text;
begin
  if not public.is_admin(array['eventos', 'checkin']) then
    raise exception 'Sem permissão para validar ingressos' using errcode = '42501';
  end if;

  select * into t from public.tickets where id = ticket_id for update;
  if not found then return 'nao_encontrado'; end if;
  if t.cancelled then return 'cancelado'; end if;
  if t.used_at is not null then return 'usado'; end if;

  select o.payment_status in ('aprovado', 'parcial') into paid from public.orders o where o.id = t.order_id;
  if not coalesce(paid, false) then return 'pagamento'; end if;

  select a.name into staff from public.admins a where a.user_id = auth.uid();
  update public.tickets
     set used_at = now(), used_gate = gate, checked_by_name = staff
   where id = ticket_id;
  return 'ok';
end;
$$;

create or replace function public.revert_check_in(ticket_id uuid, reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin(array['eventos']) then
    raise exception 'Sem permissão para reverter check-in' using errcode = '42501';
  end if;
  if char_length(coalesce(trim(reason), '')) < 5 then
    raise exception 'Descreva o motivo da reversão';
  end if;

  update public.tickets set used_at = null, used_gate = null, checked_by_name = null where id = ticket_id;
end;
$$;

revoke execute on function public.check_in_ticket(uuid, text) from public, anon;
revoke execute on function public.revert_check_in(uuid, text) from public, anon;
grant execute on function public.check_in_ticket(uuid, text) to authenticated;
grant execute on function public.revert_check_in(uuid, text) to authenticated;
