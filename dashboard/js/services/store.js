/* Estado compartilhado + serviços (camada que, em produção, chamaria a API/Supabase).
   Todas as telas leem e escrevem por aqui, então uma ação reflete em todos os módulos. */
(() => {
  const { U, C, F, I } = FV;
  const KEY = 'famerv-admin-v3';
  const S = { data: null, listeners: new Set(), persist: true };

  // Persistência local em IndexedDB (fallback: memória). Em produção: API/Supabase.
  const idb = () => new Promise((res, rej) => {
    try { const q = indexedDB.open('famerv-admin', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }
    catch (e) { rej(e); }
  });
  let dbp = null;
  const kv = async (mode, fn) => { dbp = dbp || idb(); const db = await dbp; return new Promise((res, rej) => { const tx = db.transaction('kv', mode); const r = fn(tx.objectStore('kv')); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }); };
  const save = U.debounce(async () => {
    if (!S.persist) return;
    try { await kv('readwrite', (st) => st.put(S.data, KEY)); }
    catch (e) { S.persist = false; S.emit('persist-fail'); }
  }, 400);

  async function loadRemote() {
    let admin = await FV.remote.currentAdmin();
    if (!admin || admin.denied) admin = await FV.login({ denied: admin && admin.email });
    S.remote = admin;
    S.persist = false;
    S.data = await FV.remote.loadSnapshot(admin);
    S.reindex();
    FV.enableRemoteSync();
  }

  S.reload = async () => {
    S.data = await FV.remote.loadSnapshot(S.remote);
    S.reindex();
    S.emit('reload');
  };

  S.load = async () => {
    if (FV.remote.enabled) return loadRemote();
    try { const d = await Promise.race([kv('readonly', (st) => st.get(KEY)), new Promise((r) => setTimeout(() => r(null), 2500))]); if (d && d.version === 3) S.data = d; }
    catch (e) { S.persist = false; }
    if (!S.data) { S.data = FV.seed(); save(); }
    S.reindex(); S.expire(true);
  };
  S.reset = () => {
    if (S.remote) return; S.data = FV.seed(); S.reindex(); S.expire(true); save(); S.emit('reset'); };
  S.on = (fn) => { S.listeners.add(fn); return () => S.listeners.delete(fn); };
  S.emit = (what) => { for (const fn of S.listeners) fn(what); };
  const commit = (what) => { S.reindex(); save(); S.emit(what); };

  // ---------- índices ----------
  let idx = {};
  S.reindex = () => {
    const d = S.data;
    idx = {
      product: Object.fromEntries(d.products.map((x) => [x.id, x])),
      customer: Object.fromEntries(d.customers.map((x) => [x.id, x])),
      order: Object.fromEntries(d.orders.map((x) => [x.id, x])),
      tx: Object.fromEntries(d.transactions.map((x) => [x.id, x])),
      event: Object.fromEntries(d.events.map((x) => [x.id, x])),
      lot: Object.fromEntries(d.lots.map((x) => [x.id, x])),
      type: Object.fromEntries(d.types.map((x) => [x.id, x])),
      cat: Object.fromEntries(d.categories.map((x) => [x.id, x])),
      ordersByCustomer: U.groupBy(d.orders, (o) => o.customerId),
    };
  };
  const view = () => S.data;
  S.get = view;
  S.product = (id) => idx.product[id]; S.customer = (id) => idx.customer[id]; S.order = (id) => idx.order[id];
  S.tx = (id) => idx.tx[id]; S.event = (id) => idx.event[id]; S.lot = (id) => idx.lot[id]; S.type = (id) => idx.type[id]; S.cat = (id) => idx.cat[id];
  S.ordersOf = (cid) => idx.ordersByCustomer[cid] || [];
  S.txIndex = () => idx.tx;
  // fachada usada pelos cálculos financeiros
  S.fin = () => ({ ...S.data, txIndex: S.txIndex });

  S.me = () => S.data.users.find((u) => u.me);
  S.actor = () => S.me().name;
  S.role = () => S.data.viewAs || S.me().role;

  // ---------- derivados ----------
  S.variantsOf = (pid) => Object.values(S.data.variants).filter((v) => v.productId === pid);
  S.stockOf = (pid) => { const vs = S.variantsOf(pid); return { onHand: U.sum(vs, (v) => v.onHand), reserved: U.sum(vs, (v) => v.reserved), avail: U.sum(vs, (v) => I.available(v)), vs }; };
  S.productLevel = (p) => {
    if (p.status === 'arquivado') return 'arch';
    const vs = S.variantsOf(p.id); const min = p.min ?? S.data.settings.lowStock;
    if (vs.every((v) => I.available(v) <= 0)) return 'out';
    if (vs.some((v) => I.available(v) <= min)) return 'low';
    return 'ok';
  };
  S.price = (p) => p.promo && p.promo < p.price ? p.promo : p.price;
  S.marginOf = (p) => { const pr = S.price(p); return pr > 0 ? (pr - p.cost) / pr : null; };
  S.eventStatus = (e, now = Date.now()) => {
    if (e.status === 'rascunho' || e.status === 'cancelado') return e.status;
    if (!e.date) return 'publicado';
    if (e.date + 6 * 3600e3 < now) return 'encerrado';
    const lots = S.data.lots.filter((l) => l.eventId === e.id);
    const cap = U.sum(lots, (l) => l.qty), sold = U.sum(lots, (l) => l.sold);
    if (cap && sold >= cap) return 'esgotado';
    if (now >= e.salesStart && now <= e.salesEnd) return 'vendas';
    return 'publicado';
  };
  S.lotStatus = (l, now = Date.now()) => l.sold >= l.qty ? 'esgotado' : now < l.start ? 'agendado' : now > l.end ? 'encerrado' : l.paused ? 'pausado' : 'ativo';
  S.eventStats = (eid) => {
    const lots = S.data.lots.filter((l) => l.eventId === eid);
    const tks = S.data.tickets.filter((t) => t.eventId === eid && !t.cancelled);
    const valid = tks.filter((t) => F.PAID.has((S.order(t.orderId) || {}).fin));
    const rev = F.eventRevenue(S.fin())[eid] || { value: 0, qty: 0 };
    const e = S.event(eid);
    return { lots, tickets: tks, valid, sold: U.sum(lots, (l) => l.sold), lotsCap: U.sum(lots, (l) => l.qty), cap: e.capacity, revenue: rev.value, checked: valid.filter((t) => t.used).length };
  };
  S.customerStats = (cid) => {
    const os = S.ordersOf(cid); const paid = os.filter(F.isPaid);
    const spent = U.sum(paid, (o) => o.total) - U.sum(paid, (o) => o.refunded || 0);
    return { orders: os.length, paid: paid.length, spent, avg: paid.length ? spent / paid.length : 0, last: os.length ? Math.max(...os.map((o) => o.createdAt)) : null };
  };

  // ---------- auditoria / notificações ----------
  S.audit = (mod, text) => S.data.audit.unshift({ id: U.uid('au-'), t: Date.now(), who: S.actor(), mod, text });
  S.notify = (kind, text, link) => S.data.notifications.unshift({ id: U.uid('nt-'), t: Date.now(), kind, text, link, read: false });
  S.markRead = (id) => { const n = S.data.notifications.find((x) => x.id === id); if (n) n.read = true; commit('notifications'); };
  S.markAllRead = () => { S.data.notifications.forEach((n) => (n.read = true)); commit('notifications'); };

  // ---------- estoque ----------
  const move = (variantId, type, qty, reason, orderId, by) => {
    const v = S.data.variants[variantId];
    const st = I.apply(v, type, qty);
    v.onHand = st.onHand; v.reserved = st.reserved;
    S.data.movements.push({ id: U.uid('mv-'), t: Date.now(), variantId, productId: v.productId, type, qty, after: v.onHand, reason, by: by || S.actor(), orderId });
    const p = S.product(v.productId), min = p.min ?? S.data.settings.lowStock, a = I.available(v);
    if (['venda', 'reserva', 'saida', 'ajuste'].includes(type) && p.status === 'publicado') {
      if (a <= 0) S.notify('estoque', `Esgotado: ${p.name} · ${C.COLORS[v.color].label} ${v.size}`, { route: 'estoque', id: p.id });
      else if (a <= min) S.notify('estoque', `Estoque baixo: ${p.name} · ${C.COLORS[v.color].label} ${v.size} (${a} un.)`, { route: 'estoque', id: p.id });
    }
  };
  S.stockMove = (variantId, type, qty, reason) => {
    if (!reason || !reason.trim()) throw new Error('Informe o motivo da movimentação');
    if (!(qty >= 0) || (type !== 'ajuste' && qty <= 0)) throw new Error('Quantidade inválida');
    move(variantId, type, qty, reason);
    const v = S.data.variants[variantId];
    S.audit('estoque', `${C.MOVES[type].label} de ${qty} un. em ${v.sku} · ${reason}`);
    commit('stock');
  };

  // ---------- pedidos ----------
  const orderProducts = (o) => o.items.filter((i) => i.kind === 'product');
  S.createOrder = ({ customerId, items, method, result, coupon }) => {
    if (!customerId) throw new Error('Selecione o cliente');
    if (!items.length) throw new Error('Adicione ao menos um item');
    const err = I.check(S.data.variants, items); if (err) throw new Error(err);
    for (const it of items) if (it.kind === 'ticket') {
      const l = S.lot(it.lotId); if (l.qty - l.sold < it.qty) throw new Error(`Lote ${l.name} sem disponibilidade`);
      if (S.lotStatus(l) !== 'ativo') throw new Error(`Lote ${l.name} não está ativo`);
      const tp = S.type(it.typeId); if (it.qty > tp.perBuyer) throw new Error(`Limite de ${tp.perBuyer} ingresso(s) por comprador em ${tp.name}`);
    }
    const now = Date.now();
    const subtotal = U.cents(U.sum(items, (i) => i.unit * i.qty));
    let discount = 0;
    if (coupon) {
      const cp = S.data.coupons.find((c) => c.code === coupon.toUpperCase());
      if (!cp || !cp.active || cp.expires < now || cp.uses >= cp.maxUses) throw new Error('Cupom inválido ou expirado');
      discount = U.cents(cp.kind === 'pct' ? subtotal * cp.value / 100 : Math.min(cp.value, subtotal)); cp.uses++;
    }
    const total = U.cents(subtotal - discount);
    const d = S.data, num = d.nextOrder++;
    const o = { id: 'FV-' + num, number: num, customerId, createdAt: now, items: items.map((i) => ({ ...i })), subtotal, discount, coupon: coupon || null, total, method, fin: 'aguardando', approvedAt: null, ful: 'recebido', notes: [], history: [], txId: null, refunded: 0, hasProducts: items.some((i) => i.kind === 'product'), demo: true };
    o.history.push({ t: now, type: 'fin', text: 'Pedido criado · aguardando pagamento', by: S.actor() });
    const tx = { id: U.uid('txn_'), gateway: 'demo_' + U.uid(), orderId: o.id, customerId, method, gross: total, fee: 0, commission: 0, net: 0, status: 'aguardando', createdAt: now, settleAt: null, payoutId: null, refunded: 0 };
    o.txId = tx.id;
    for (const it of orderProducts(o)) move(it.variantId, 'reserva', it.qty, 'Reserva do pedido ' + o.id, o.id, 'Sistema');
    for (const it of o.items) if (it.kind === 'ticket') {
      S.lot(it.lotId).sold += it.qty;
      for (let k = 0; k < it.qty; k++) d.tickets.push({ id: U.uid('tk-'), code: 'FMV-' + U.uid().slice(-4).toUpperCase() + '-' + U.uid().slice(-4).toUpperCase(), eventId: it.eventId, lotId: it.lotId, typeId: it.typeId, orderId: o.id, customerId, holder: k ? 'Acompanhante' : S.customer(customerId).name, price: it.unit, createdAt: now, used: false, usedAt: null, log: [] });
    }
    d.orders.push(o); d.transactions.push(tx);
    S.reindex();
    S.notify('pedido', `Novo pedido ${o.id} · ${U.money(total)}`, { route: 'pedidos', id: o.id });
    S.audit('pedidos', `Registrou a venda demonstrativa ${o.id} (${U.money(total)})`);
    if (result === 'aprovado' || total === 0) S.webhook(o.id, 'aprovado', true);
    else if (result === 'recusado') S.webhook(o.id, 'recusado', true);
    commit('orders');
    return o;
  };

  // Simula o retorno do gateway (webhook). Única via que altera o status financeiro de pagamento.
  S.webhook = (oid, result, silent) => {
    const o = S.order(oid), tx = S.tx(o.txId), now = Date.now();
    if (o.fin !== 'aguardando') throw new Error('Pedido não está aguardando pagamento');
    if (result === 'aprovado') {
      for (const it of orderProducts(o)) move(it.variantId, 'venda', it.qty, 'Venda confirmada · ' + o.id, o.id, 'Sistema');
      o.fin = 'aprovado'; o.approvedAt = now;
      Object.assign(tx, F.fees(o.method, o.total), { status: 'aprovado', settleAt: F.settleAt(o.method, now) });
      o.history.push({ t: now, type: 'fin', text: `Pagamento aprovado via ${C.METHODS[o.method].label} (webhook simulado)`, by: 'Gateway (demo)' });
      if (!o.hasProducts) { o.ful = 'entregue'; o.history.push({ t: now, type: 'ful', text: 'Ingresso digital emitido', by: 'Sistema' }); }
      S.notify('pagamento', `Pagamento aprovado · ${o.id} · ${U.money(o.total)}`, { route: 'pedidos', id: o.id });
      const c = S.customer(o.customerId); c.lastOrder = now;
    } else {
      releaseOrder(o, result === 'recusado' ? 'recusado' : 'cancelado', result === 'recusado' ? 'Pagamento recusado (webhook simulado)' : 'Pedido cancelado');
    }
    if (!silent) commit('orders'); else S.reindex();
  };
  const releaseOrder = (o, fin, text, by = 'Gateway (demo)') => {
    for (const it of orderProducts(o)) move(it.variantId, 'liberacao', it.qty, `Liberação · ${o.id} ${fin}`, o.id, 'Sistema');
    for (const it of o.items) if (it.kind === 'ticket') S.lot(it.lotId).sold -= it.qty;
    S.data.tickets.forEach((t) => { if (t.orderId === o.id) t.cancelled = true; });
    o.fin = fin; o.ful = 'cancelado';
    const tx = S.tx(o.txId); tx.status = fin;
    o.history.push({ t: Date.now(), type: 'fin', text, by });
  };
  S.cancelOrder = (oid, reason) => {
    const o = S.order(oid);
    if (o.fin !== 'aguardando') throw new Error('Pedidos pagos são encerrados por reembolso, não por cancelamento');
    releaseOrder(o, 'cancelado', 'Cancelado manualmente · ' + (reason || 'sem motivo'), S.actor());
    S.audit('pedidos', `Cancelou o pedido ${oid}`);
    commit('orders');
  };
  // Expiração de reservas: Pix/cartão após N min, boleto após 3 dias
  S.expire = (quiet) => {
    if (S.remote) return 0; // no modo real, a expiração de reservas é feita pelo servidor
    const now = Date.now(), mins = S.data.settings.reserveMin; let n = 0;
    for (const o of S.data.orders) if (o.fin === 'aguardando') {
      const lim = o.method === 'boleto' ? 3 * U.DAY : mins * 60e3;
      if (now - o.createdAt > lim) { releaseOrder(o, 'cancelado', 'Expirado sem pagamento · reserva liberada', 'Sistema'); n++; }
    }
    if (n && !quiet) commit('orders'); else if (n) { S.reindex(); save(); }
    return n;
  };

  S.setFulfillment = (ids, status, note) => {
    const now = Date.now(); let changed = 0; const skipped = [];
    for (const id of ids) {
      const o = S.order(id);
      if (!o.hasProducts) { skipped.push(id); continue; }
      if (['retirada', 'enviado', 'entregue'].includes(status) && !F.isPaid(o)) { skipped.push(id); continue; }
      if (o.fin === 'reembolsado' && status !== 'cancelado') { skipped.push(id); continue; }
      if (o.ful === status) continue;
      o.ful = status; changed++;
      o.history.push({ t: now, type: 'ful', text: 'Atendimento: ' + C.FUL[status].label + (note ? ' · ' + note : ''), by: S.actor() });
    }
    if (changed) { S.audit('pedidos', `Atualizou atendimento de ${changed} pedido(s) para "${C.FUL[status].label}"`); commit('orders'); }
    return { changed, skipped };
  };
  S.addOrderNote = (oid, text) => {
    const o = S.order(oid); o.notes.push({ t: Date.now(), text, by: S.actor() });
    o.history.push({ t: Date.now(), type: 'note', text: 'Observação adicionada', by: S.actor() });
    commit('orders');
  };

  // ---------- reembolsos (registros demonstrativos — nenhum dinheiro é movimentado) ----------
  S.registerRefund = ({ orderId, amount, reason, restock, requestId }) => {
    const o = S.order(orderId);
    if (!F.isPaid(o) || o.fin === 'reembolsado') throw new Error('Pedido sem valor reembolsável');
    const max = U.cents(o.total - (o.refunded || 0));
    amount = U.cents(amount);
    if (!(amount > 0) || amount > max) throw new Error(`Valor deve estar entre R$ 0,01 e ${U.money(max)}`);
    if (!reason) throw new Error('Informe o motivo');
    const now = Date.now();
    o.refunded = U.cents((o.refunded || 0) + amount);
    const total = o.refunded >= o.total - 0.001;
    o.fin = total ? 'reembolsado' : 'parcial';
    o.history.push({ t: now, type: 'fin', text: `Reembolso ${total ? 'total' : 'parcial'} registrado · ${U.money(amount)} (demonstrativo)`, by: S.actor() });
    const tx = S.tx(o.txId); tx.refunded = o.refunded; tx.status = o.fin;
    if (restock) for (const it of orderProducts(o)) move(it.variantId, 'devolucao', it.qty, 'Devolução · reembolso ' + o.id, o.id);
    if (total) { S.data.tickets.forEach((t) => { if (t.orderId === o.id) t.cancelled = true; }); if (o.ful !== 'entregue') o.ful = 'cancelado'; }
    if (requestId) {
      const rq = S.data.refunds.find((x) => x.id === requestId);
      Object.assign(rq, { status: 'concluido', amount, type: total ? 'total' : 'parcial', restock: !!restock }); rq.history.push({ t: now, text: 'Aprovado e registrado por ' + S.actor() });
    } else S.data.refunds.push({ id: U.uid('rb-'), orderId, customerId: o.customerId, original: o.total, amount, reason, type: total ? 'total' : 'parcial', status: 'concluido', createdAt: now, restock: !!restock, history: [{ t: now, text: 'Registrado por ' + S.actor() + ' (demonstrativo)' }] });
    S.notify('reembolso', `Reembolso registrado · ${o.id} · ${U.money(amount)}`, { route: 'reembolsos' });
    S.audit('financeiro', `Registrou reembolso de ${U.money(amount)} no pedido ${o.id}`);
    commit('refunds');
  };
  S.denyRefund = (id, why) => {
    const rq = S.data.refunds.find((x) => x.id === id); rq.status = 'negado'; rq.history.push({ t: Date.now(), text: 'Negado · ' + why });
    S.audit('financeiro', `Negou a solicitação de reembolso do pedido ${rq.orderId}`); commit('refunds');
  };

  // ---------- produtos ----------
  S.saveProduct = (p, stock) => {
    if (!p.name || p.name.trim().length < 3) throw new Error('Nome muito curto');
    if (!(p.price > 0)) throw new Error('Preço de venda inválido');
    if (p.promo != null && p.promo !== '' && !(p.promo > 0 && p.promo < p.price)) throw new Error('Preço promocional deve ser menor que o preço de venda');
    if (!(p.cost >= 0)) throw new Error('Custo inválido');
    if (!p.colors.length || !p.sizes.length) throw new Error('Defina ao menos uma cor e um tamanho');
    const d = S.data, exists = S.product(p.id), now = Date.now();
    if (!exists) { p.createdAt = now; p.history = []; d.products.push(p); }
    else Object.assign(exists, p);
    const prod = S.product(p.id) || p;
    prod.history = prod.history || [];
    prod.history.unshift({ t: now, by: S.actor(), text: exists ? 'Produto editado' : 'Produto criado' });
    // variações: cria novas; remove as sem histórico que saíram da grade
    const keep = new Set();
    for (const c of p.colors) for (const s of p.sizes) {
      const id = `${p.id}:${c}:${s}`; keep.add(id);
      if (!d.variants[id]) { d.variants[id] = { id, productId: p.id, color: c, size: s, sku: `${p.sku}-${c.slice(0, 2).toUpperCase()}-${s}`, onHand: 0, reserved: 0 }; }
      const want = stock && stock[id];
      if (want != null && want !== d.variants[id].onHand) move(id, 'ajuste', Math.max(d.variants[id].reserved, want), 'Ajuste pelo editor de produto');
    }
    for (const v of Object.values(d.variants)) if (v.productId === p.id && !keep.has(v.id)) {
      const hasOrders = d.orders.some((o) => o.items.some((i) => i.variantId === v.id));
      if (!hasOrders && !v.reserved) delete d.variants[v.id]; else v.retired = true;
    }
    S.audit('produtos', `${exists ? 'Editou' : 'Cadastrou'} o produto "${p.name}"`);
    commit('products');
  };
  S.setProductStatus = (id, status) => {
    const p = S.product(id); p.status = status; p.history.unshift({ t: Date.now(), by: S.actor(), text: 'Status: ' + status });
    S.audit('produtos', `Alterou o status de "${p.name}" para ${status}`); commit('products');
  };
  S.duplicateProduct = (id) => {
    const p = S.product(id), nid = p.id + '-' + U.uid().slice(-3);
    const copy = JSON.parse(JSON.stringify(p)); Object.assign(copy, { id: nid, name: p.name + ' (cópia)', status: 'rascunho', sku: p.sku + '-C', history: [] });
    S.saveProduct(copy, null); return nid;
  };
  S.productHasOrders = (id) => S.data.orders.some((o) => o.items.some((i) => i.productId === id));
  S.deleteProduct = (id) => {
    if (S.productHasOrders(id)) throw new Error('Produto com pedidos históricos não pode ser excluído — arquive-o');
    const p = S.product(id);
    S.data.products = S.data.products.filter((x) => x.id !== id);
    for (const v of Object.values(S.data.variants)) if (v.productId === id) delete S.data.variants[v.id];
    S.audit('produtos', `Excluiu o produto "${p.name}"`); commit('products');
  };
  S.saveCategory = (c) => {
    if (!c.name || !c.name.trim()) throw new Error('Informe o nome');
    if (S.data.categories.some((x) => x.id !== c.id && U.norm(x.name) === U.norm(c.name))) throw new Error('Já existe uma categoria com esse nome');
    const ex = S.cat(c.id); if (ex) ex.name = c.name.trim(); else S.data.categories.push({ id: U.uid('cat-'), name: c.name.trim() });
    S.audit('produtos', `${ex ? 'Renomeou' : 'Criou'} a categoria "${c.name}"`); commit('categories');
  };
  S.deleteCategory = (id) => {
    if (S.data.products.some((p) => p.categoryId === id)) throw new Error('Mova os produtos antes de excluir a categoria');
    const c = S.cat(id); S.data.categories = S.data.categories.filter((x) => x.id !== id);
    S.audit('produtos', `Excluiu a categoria "${c.name}"`); commit('categories');
  };
  S.addCollection = (name) => { if (!name.trim() || S.data.collections.includes(name.trim())) throw new Error('Coleção inválida ou repetida'); S.data.collections.push(name.trim()); S.audit('produtos', `Criou a coleção "${name}"`); commit('categories'); };

  // ---------- clientes ----------
  S.addCustomerNote = (cid, text) => { const c = S.customer(cid); c.notes.push({ t: Date.now(), text, by: S.actor() }); commit('customers'); };
  S.setCustomerStatus = (cid, st) => { const c = S.customer(cid); c.status = st; S.audit('clientes', `Alterou o status de ${c.name} para ${st}`); commit('customers'); };
  S.createCustomer = (c) => {
    if (!c.name || c.name.trim().split(' ').length < 2) throw new Error('Informe nome e sobrenome');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email || '')) throw new Error('E-mail inválido');
    if (S.data.customers.some((x) => x.email === c.email)) throw new Error('E-mail já cadastrado');
    const nc = { id: U.uid('cli-'), name: c.name.trim(), email: c.email, phone: c.phone || '—', cpf: c.cpf || '', course: c.course || 'Comunidade', socio: false, createdAt: Date.now(), status: 'ativo', notes: [] };
    S.data.customers.push(nc); S.audit('clientes', `Cadastrou o cliente ${nc.name}`); commit('customers'); return nc;
  };
  S.revealLog = (cid) => { S.audit('clientes', `Visualizou dados sensíveis de ${S.customer(cid).name}`); save(); };

  // ---------- eventos e ingressos ----------
  S.saveEvent = (e) => {
    if (!e.name || e.name.trim().length < 3) throw new Error('Informe o nome do evento');
    if (!e.date) throw new Error('Informe data e horário');
    if (!(e.capacity > 0)) throw new Error('Capacidade deve ser maior que zero');
    if (e.salesStart && e.salesEnd && e.salesEnd <= e.salesStart) throw new Error('Encerramento das vendas deve ser após o início');
    if (e.salesEnd > e.date) throw new Error('Vendas devem encerrar antes do evento');
    const ex = S.event(e.id);
    if (ex) Object.assign(ex, e); else { e.id = e.id || U.uid('ev-'); e.createdAt = Date.now(); S.data.events.push(e); }
    S.audit('eventos', `${ex ? 'Editou' : 'Criou'} o evento "${e.name}"`); commit('events'); return e.id;
  };
  S.setEventStatus = (id, st) => { const e = S.event(id); e.status = st; S.audit('eventos', `Status de "${e.name}": ${st}`); commit('events'); };
  S.saveLot = (l) => {
    const e = S.event(l.eventId);
    if (!l.name) throw new Error('Nome do lote obrigatório');
    if (!(l.price >= 0)) throw new Error('Preço inválido');
    if (!(l.qty > 0)) throw new Error('Quantidade inválida');
    const others = S.data.lots.filter((x) => x.eventId === l.eventId && x.id !== l.id);
    if (U.sum(others, (x) => x.qty) + l.qty > e.capacity) throw new Error(`Soma dos lotes excede a capacidade (${e.capacity})`);
    const ex = S.lot(l.id);
    if (ex) { if (l.qty < ex.sold) throw new Error('Quantidade menor que o já vendido'); Object.assign(ex, l); }
    else S.data.lots.push({ ...l, id: U.uid('lt-'), sold: 0, reserved: 0 });
    S.audit('ingressos', `${ex ? 'Editou' : 'Criou'} o lote "${l.name}" de "${e.name}"`); commit('lots');
  };
  S.saveType = (t) => {
    if (!t.name) throw new Error('Nome do tipo obrigatório');
    const ex = S.type(t.id); if (ex) Object.assign(ex, t); else S.data.types.push({ ...t, id: U.uid('tp-') });
    S.audit('ingressos', `${ex ? 'Editou' : 'Criou'} o tipo de ingresso "${t.name}"`); commit('lots');
  };
  S.saveCoupon = (c) => {
    c.code = (c.code || '').toUpperCase().trim();
    if (!/^[A-Z0-9]{4,16}$/.test(c.code)) throw new Error('Código: 4 a 16 letras/números');
    if (S.data.coupons.some((x) => x.code === c.code && x.id !== c.id)) throw new Error('Código já existe');
    if (!(c.value > 0) || (c.kind === 'pct' && c.value > 100)) throw new Error('Valor do desconto inválido');
    const ex = S.data.coupons.find((x) => x.id === c.id);
    if (ex) Object.assign(ex, c); else S.data.coupons.push({ ...c, id: U.uid('cp-'), uses: 0 });
    S.audit('ingressos', `${ex ? 'Editou' : 'Criou'} o cupom ${c.code}`); commit('lots');
  };
  S.toggleCoupon = (id) => { const c = S.data.coupons.find((x) => x.id === id); c.active = !c.active; commit('lots'); };

  // Check-in demonstrativo (em produção: validação atômica no servidor)
  S.findTickets = (eventId, q) => {
    const n = U.norm(q).replace(/\s/g, ''); if (n.length < 2) return [];
    return S.data.tickets.filter((t) => t.eventId === eventId && (U.norm(t.code).replace(/-/g, '').includes(n.replace(/-/g, '')) || U.norm(t.holder).replace(/\s/g, '').includes(n))).slice(0, 8);
  };
  S.checkin = (ticketId, gate) => {
    const t = S.data.tickets.find((x) => x.id === ticketId);
    const o = S.order(t.orderId);
    if (t.cancelled) return { ok: false, code: 'cancelado', t };
    if (!F.PAID.has(o.fin) || o.fin === 'reembolsado') return { ok: false, code: 'pagamento', t };
    if (t.used) return { ok: false, code: 'usado', t };
    t.used = true; t.usedAt = Date.now(); t.log.push({ t: t.usedAt, text: 'Entrada validada (demo)', by: gate || S.actor() });
    commit('checkin'); return { ok: true, t };
  };
  S.revertCheckin = (ticketId, reason) => {
    if (!reason || reason.trim().length < 5) throw new Error('Descreva o motivo da reversão');
    const t = S.data.tickets.find((x) => x.id === ticketId);
    t.used = false; t.usedAt = null; t.log.push({ t: Date.now(), text: 'Reversão autorizada · ' + reason, by: S.actor() });
    S.audit('checkin', `Reverteu o check-in do ingresso ${t.code} · ${reason}`); commit('checkin');
  };

  // ---------- usuários e configurações ----------
  S.inviteUser = (u) => {
    if (!u.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(u.email || '')) throw new Error('Nome e e-mail válidos são obrigatórios');
    if (S.data.users.some((x) => x.email === u.email)) throw new Error('E-mail já cadastrado');
    S.data.users.push({ id: U.uid('u'), name: u.name, email: u.email, role: u.role, status: 'convidado', last: null });
    S.audit('usuarios', `Convidou ${u.name} com o perfil ${FV.P.ROLES[u.role].label}`); commit('users');
  };
  S.updateUser = (id, patch) => {
    const u = S.data.users.find((x) => x.id === id);
    if (u.me && patch.role && patch.role !== 'super') throw new Error('Você não pode remover o próprio acesso de superadministrador');
    const before = { ...u }; Object.assign(u, patch);
    if (patch.role && patch.role !== before.role) S.audit('usuarios', `Alterou o perfil de ${u.name}: ${FV.P.ROLES[before.role].label} → ${FV.P.ROLES[u.role].label}`);
    if (patch.status && patch.status !== before.status) S.audit('usuarios', `${patch.status === 'suspenso' ? 'Suspendeu' : 'Reativou'} ${u.name}`);
    commit('users');
  };
  S.setViewAs = (role) => { S.data.viewAs = role === S.me().role ? null : role; commit('role'); };
  S.saveSettings = (patch) => {
    if (patch.lowStock != null && !(patch.lowStock >= 0)) throw new Error('Estoque mínimo inválido');
    if (patch.reserveMin != null && !(patch.reserveMin >= 5 && patch.reserveMin <= 1440)) throw new Error('Expiração da reserva: entre 5 e 1440 minutos');
    Object.assign(S.data.settings, patch); S.audit('configuracoes', 'Atualizou as configurações gerais'); commit('settings');
  };
  S.persisting = () => S.persist;

  FV.S = S;
})();
