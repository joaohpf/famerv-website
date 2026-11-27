/* Cálculos financeiros centralizados — fonte única para todos os módulos.
   Bruto = vendas aprovadas antes das deduções.
   Líquido = bruto − reembolsos − taxas − comissão.
   Margem estimada = líquido − custo dos produtos vendidos (CPV).
   Saldo disponível segue a liquidação (D+n) do gateway, não o líquido. */
(() => {
  const { U, C } = FV;
  const F = {};
  const PAID = new Set(['aprovado', 'reembolsado', 'parcial']);
  F.PAID = PAID;
  F.isPaid = (o) => PAID.has(o.fin);

  F.fees = (method, amount) => {
    const m = C.METHODS[method];
    const fee = amount > 0 ? U.cents(amount * m.pct + m.fixed) : 0;
    const commission = U.cents(amount * C.PLATFORM_FEE);
    return { fee, commission, net: U.cents(amount - fee - commission) };
  };
  F.settleAt = (method, t) => U.sod(U.addDays(t, C.METHODS[method].settle)) + 9 * 3600e3;

  // Valor de cada item já com desconto proporcional
  F.itemShare = (o) => {
    const k = o.subtotal > 0 ? o.total / o.subtotal : 0;
    return o.items.map((it) => ({ ...it, value: it.unit * it.qty * k }));
  };

  F.inRange = (t, r) => t >= r.from && t <= r.to;

  F.compute = (S, r) => {
    const paid = S.orders.filter((o) => o.approvedAt && PAID.has(o.fin) && F.inRange(o.approvedAt, r));
    const created = S.orders.filter((o) => F.inRange(o.createdAt, r));
    const txById = S.txIndex();
    let gross = 0, prod = 0, tick = 0, fees = 0, comm = 0, cogs = 0, units = 0, tickets = 0;
    for (const o of paid) {
      gross += o.total;
      const tx = txById[o.txId]; if (tx) { fees += tx.fee; comm += tx.commission; }
      for (const it of F.itemShare(o)) {
        if (it.kind === 'product') { prod += it.value; units += it.qty; if (o.fin !== 'reembolsado') cogs += (it.unitCost || 0) * it.qty; }
        else { tick += it.value; tickets += it.qty; }
      }
    }
    const refundsList = S.refunds.filter((f) => f.status === 'concluido' && F.inRange(f.createdAt, r));
    const refunds = U.sum(refundsList, (f) => f.amount);
    const net = gross - refunds - fees - comm;
    const cancelled = created.filter((o) => o.fin === 'cancelado' || o.fin === 'recusado');
    return {
      gross, net, prod, tick, fees, comm, refunds, cogs, margin: net - cogs,
      orders: created.length, paidOrders: paid.length, units, tickets,
      avg: paid.length ? gross / paid.length : 0,
      cancelled: cancelled.length, cancelledValue: U.sum(cancelled, (o) => o.total),
      refundCount: refundsList.length,
      awaiting: created.filter((o) => o.fin === 'aguardando').length,
    };
  };

  F.prevRange = (r) => { const len = r.to - r.from + 1; return { from: r.from - len, to: r.from - 1 }; };
  F.delta = (cur, prev) => (prev > 0 ? (cur - prev) / prev : null); // sem base → null (indisponível)

  // Saldos, independentes do período (posição em "agora")
  F.balances = (S, now = Date.now()) => {
    let pending = 0, available = 0, transferred = 0;
    for (const tx of S.transactions) {
      if (!PAID.has(tx.status)) continue;
      const v = tx.net - (tx.refunded || 0);
      if (tx.payoutId) transferred += v;
      else if (tx.settleAt > now) pending += v;
      else available += v;
    }
    return { pending: Math.max(0, pending), available: Math.max(0, available), transferred };
  };

  F.days = (r) => { const out = []; for (let t = U.sod(r.from); t <= r.to; t = U.addDays(t, 1)) out.push(t); return out; };

  // Séries diárias (ou por hora quando o período é um único dia)
  F.series = (S, r) => {
    const hourly = r.to - r.from < U.DAY + 1000;
    const keys = hourly ? Array.from({ length: 24 }, (_, i) => U.sod(r.from) + i * 3600e3) : F.days(r);
    const idx = (t) => hourly ? new Date(t).getHours() : Math.round((U.sod(t) - U.sod(r.from)) / U.DAY);
    const z = () => keys.map(() => 0);
    const out = { keys, hourly, gross: z(), net: z(), prod: z(), tick: z(), orders: z() };
    const txById = S.txIndex();
    for (const o of S.orders) {
      if (F.inRange(o.createdAt, r)) { const i = idx(o.createdAt); if (i >= 0 && i < keys.length) out.orders[i]++; }
      if (!o.approvedAt || !PAID.has(o.fin) || !F.inRange(o.approvedAt, r)) continue;
      const i = idx(o.approvedAt); if (i < 0 || i >= keys.length) continue;
      const tx = txById[o.txId];
      out.gross[i] += o.total; out.net[i] += o.total - (tx ? tx.fee + tx.commission : 0);
      for (const it of F.itemShare(o)) (it.kind === 'product' ? out.prod : out.tick)[i] += it.value;
    }
    for (const f of S.refunds) if (f.status === 'concluido' && F.inRange(f.createdAt, r)) { const i = idx(f.createdAt); if (i >= 0 && i < keys.length) out.net[i] -= f.amount; }
    return out;
  };

  F.byMethod = (S, r) => {
    const m = {}; Object.keys(C.METHODS).forEach((k) => (m[k] = { value: 0, count: 0, fee: 0 }));
    const txById = S.txIndex();
    for (const o of S.orders) if (o.approvedAt && PAID.has(o.fin) && F.inRange(o.approvedAt, r)) {
      m[o.method].value += o.total; m[o.method].count++; const tx = txById[o.txId]; if (tx) m[o.method].fee += tx.fee;
    }
    return m;
  };

  F.topProducts = (S, r) => {
    const m = {};
    for (const o of S.orders) if (o.approvedAt && PAID.has(o.fin) && F.inRange(o.approvedAt, r))
      for (const it of F.itemShare(o)) if (it.kind === 'product') {
        const x = (m[it.productId] = m[it.productId] || { id: it.productId, qty: 0, value: 0, cost: 0 });
        x.qty += it.qty; x.value += it.value; x.cost += (it.unitCost || 0) * it.qty;
      }
    return Object.values(m).sort((a, b) => b.value - a.value);
  };

  F.eventRevenue = (S, r) => {
    const m = {};
    for (const o of S.orders) if (o.approvedAt && PAID.has(o.fin) && (!r || F.inRange(o.approvedAt, r)))
      for (const it of F.itemShare(o)) if (it.kind === 'ticket') {
        const x = (m[it.eventId] = m[it.eventId] || { id: it.eventId, qty: 0, value: 0 });
        x.qty += it.qty; x.value += it.value;
      }
    return m;
  };

  FV.F = F;
})();
