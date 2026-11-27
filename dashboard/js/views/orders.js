/* Pedidos: listagem operacional, detalhes, venda demonstrativa, impressão. */
(() => {
  const { U, K, S, F, A, C } = FV;
  const st = { q: '', fin: [], ful: [], method: [], product: '', event: '', kind: '', scope: 'all', customer: '' };
  let table = null;

  const itemsSummary = (o) => {
    const ps = o.items.filter((i) => i.kind === 'product'), ts = o.items.filter((i) => i.kind === 'ticket');
    const parts = [];
    if (ps.length) parts.push(ps.length === 1 ? S.product(ps[0].productId).name : `${ps.length} produtos`);
    if (ts.length) parts.push(ts.length === 1 ? S.event(ts[0].eventId).name : `${ts.length} ingressos`);
    return parts.join(' + ');
  };
  const itemThumbs = (o) => o.items.slice(0, 3).map((it) => it.kind === 'product' ? `<span class="thumb" style="width:28px;height:28px">${A.product(S.product(it.productId), it.color)}</span>` : `<span class="thumb" style="width:28px;height:28px;display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-ink)">${K.i('ticket').replace('<svg', '<svg width="15" height="15" style="stroke:currentColor;fill:none;stroke-width:1.8"')}</span>`).join('');

  const filtered = () => {
    const d = S.get(), r = FV.period, q = U.norm(st.q).trim();
    return d.orders.filter((o) => {
      if (st.scope === 'period' && !F.inRange(o.createdAt, r)) return false;
      if (st.fin.length && !st.fin.includes(o.fin)) return false;
      if (st.ful.length && !st.ful.includes(o.ful)) return false;
      if (st.method.length && !st.method.includes(o.method)) return false;
      if (st.product && !o.items.some((i) => i.productId === st.product)) return false;
      if (st.event && !o.items.some((i) => i.eventId === st.event)) return false;
      if (st.kind === 'product' && !o.hasProducts) return false;
      if (st.kind === 'ticket' && !o.items.some((i) => i.kind === 'ticket')) return false;
      if (st.customer && o.customerId !== st.customer) return false;
      if (q) {
        const c = S.customer(o.customerId), tx = S.tx(o.txId);
        const hay = [o.id, o.number, c.name, c.email, c.cpf.replace(/\D/g, ''), tx && tx.gateway, tx && tx.id].map(U.norm).join(' ');
        if (!hay.includes(q.replace(/[.\-]/g, '')) && !hay.includes(q)) return false;
      }
      return true;
    }).reverse();
  };

  const COLS = [
    { key: 'id', label: 'Pedido', always: true, sort: (o) => o.number, render: (o) => { const c = S.customer(o.customerId); return `<div class="cell-p"><span class="avatar sm">${U.initials(c.name)}</span><div><div class="t"><span class="mono">${o.id}</span></div><div class="s">${U.esc(c.name)}</div></div></div>`; } },
    { key: 'items', label: 'Itens', sortable: false, render: (o) => `<div class="cell-p"><span class="row" style="gap:3px;flex-wrap:nowrap">${itemThumbs(o)}</span><span class="s" style="max-width:200px">${U.esc(itemsSummary(o))}</span></div>` },
    { key: 'qty', label: 'Qtd.', adv: true, align: 'r', sort: (o) => U.sum(o.items, (i) => i.qty), render: (o) => U.sum(o.items, (i) => i.qty) },
    { key: 'total', label: 'Valor', align: 'r', render: (o) => `${U.money(o.total)}${o.refunded ? `<div class="s" style="font-size:12px;color:var(--info)">−${U.money(o.refunded)}</div>` : ''}` },
    { key: 'method', label: 'Forma', adv: true, render: (o) => C.METHODS[o.method].label },
    { key: 'fin', label: 'Pagamento', render: (o) => K.fin(o.fin) },
    { key: 'ful', label: 'Entrega', render: (o) => K.ful(o) },
    { key: 'createdAt', label: 'Data', align: 'r', render: (o) => `<span class="nowrap">${U.d(o.createdAt)}</span><div class="muted" style="font-size:12px">${U.hm(o.createdAt)}</div>` },
    { key: 'email', label: 'E-mail', hidden: true, sort: (o) => S.customer(o.customerId).email, render: (o) => U.esc(U.maskEmail(S.customer(o.customerId).email)) },
    { key: 'tx', label: 'Transação', hidden: true, sortable: false, render: (o) => `<span class="mono muted">${U.esc(S.tx(o.txId).gateway)}</span>` },
    { key: 'act', label: '', always: true, sortable: false, w0: true, render: (o) => `<button class="icon-btn" data-act="${o.id}" aria-label="Ações do pedido ${o.id}">${K.i('more')}</button>` },
  ];
  const EXPORT_COLS = [
    { label: 'Pedido', key: 'id' }, { label: 'Data', raw: (o) => U.dt(o.createdAt) }, { label: 'Cliente', raw: (o) => S.customer(o.customerId).name },
    { label: 'E-mail', raw: (o) => S.customer(o.customerId).email }, { label: 'Itens', raw: (o) => o.items.map((i) => `${i.qty}x ${i.name}${i.size ? ` (${C.COLORS[i.color].label}/${i.size})` : ''}`).join(' | ') },
    { label: 'Subtotal', raw: (o) => o.subtotal.toFixed(2).replace('.', ','), xraw: (o) => o.subtotal }, { label: 'Desconto', raw: (o) => o.discount.toFixed(2).replace('.', ','), xraw: (o) => o.discount },
    { label: 'Total', raw: (o) => o.total.toFixed(2).replace('.', ','), xraw: (o) => o.total }, { label: 'Reembolsado', raw: (o) => (o.refunded || 0).toFixed(2).replace('.', ','), xraw: (o) => o.refunded || 0 },
    { label: 'Pagamento', raw: (o) => C.METHODS[o.method].label }, { label: 'Status financeiro', raw: (o) => C.FIN[o.fin].label }, { label: 'Atendimento', raw: (o) => C.FUL[o.ful].label },
    { label: 'Transação (gateway)', raw: (o) => S.tx(o.txId).gateway },
  ];
  FV.ORDER_EXPORT = EXPORT_COLS;

  const filterChip = (label, key, opts, multi = true) => {
    const v = st[key]; const n = multi ? v.length : v ? 1 : 0;
    const txt = !n ? label : multi ? `${label}: ${v.length === 1 ? opts.find((o) => o[0] === v[0])[1] : v.length}` : `${label}: ${opts.find((o) => o[0] === v)?.[1] || v}`;
    return `<button class="chip ${n ? 'on' : ''}" data-f="${key}">${n ? '' : K.i('plus')}<span>${U.esc(txt)}</span>${n ? '<span class="x" data-clear="' + key + '">✕</span>' : ''}</button>`;
  };
  const OPTS = () => ({
    fin: Object.entries(C.FIN).map(([k, v]) => [k, v.label]),
    ful: Object.entries(C.FUL).map(([k, v]) => [k, v.label]),
    method: Object.entries(C.METHODS).map(([k, v]) => [k, v.label]),
    product: S.get().products.map((p) => [p.id, p.name]),
    event: S.get().events.map((e) => [e.id, e.name]),
    kind: [['product', 'Com produtos'], ['ticket', 'Com ingressos']],
    customer: S.get().customers.map((c) => [c.id, c.name]),
  });

  FV.V.pedidos = {
    render(el) {
      const p = FV.params();
      if (p) { Object.assign(st, { q: '', fin: [], ful: [], method: [], product: '', event: '', kind: '', customer: '', scope: 'all' }, p.open || p.export || p.customer ? {} : { scope: 'period' }, p); delete st.open; delete st.export; }
      const o = OPTS();
      const rows = filtered();
      const active = ['fin', 'ful', 'method', 'product', 'event', 'kind', 'customer'].some((k) => (Array.isArray(st[k]) ? st[k].length : st[k])) || st.q;
      const sumV = U.sum(rows.filter(F.isPaid), (x) => x.total);
      el.innerHTML = `<div class="ph"><div><h1>Pedidos</h1><p>${U.n(rows.length)} pedidos ${st.scope === 'period' ? `em ${U.esc(FV.periodLabel().toLowerCase())}` : 'em todo o histórico'} · ${U.money(sumV)} em vendas pagas. Clique num pedido para ver os detalhes e atualizar a entrega.</p></div>
        <div class="acts"><button class="btn" id="o-exp">${K.i('dl')}Exportar</button><button class="btn primary" id="o-new">${K.i('plus')}Registrar venda</button></div></div>
        <section class="panel">
          <div class="toolbar">
            <div class="inp-wrap">${K.i('search')}<input class="inp" id="o-q" placeholder="Nome, CPF, e-mail, nº do pedido ou transação" value="${U.esc(st.q)}" aria-label="Pesquisar pedidos"></div>
            <div class="seg" id="o-scope"><button data-s="all" class="${st.scope === 'all' ? 'on' : ''}">Todo histórico</button><button data-s="period" class="${st.scope === 'period' ? 'on' : ''}">${U.esc(FV.periodLabel())}</button></div>
            <div class="chips">${filterChip('Pagamento', 'fin', o.fin)}${filterChip('Entrega', 'ful', o.ful)}${FV.simple() ? '' : filterChip('Forma', 'method', o.method)}${filterChip('Produto', 'product', o.product, false)}${filterChip('Evento', 'event', o.event, false)}${FV.simple() ? '' : filterChip('Tipo', 'kind', o.kind, false)}${st.customer ? filterChip('Cliente', 'customer', o.customer, false) : ''}</div>
            ${active ? '<button class="btn sm ghost" id="o-clear">Limpar filtros</button>' : ''}
            <span style="flex:1"></span><button class="icon-btn adv" id="o-cols" aria-label="Colunas visíveis" title="Colunas">${K.i('cols')}</button>
          </div>
          <div id="o-bulk"></div>
          <div id="o-tbl"></div>
        </section>`;
      table = K.table({
        id: 'orders', cols: COLS, rows, key: 'id', select: true, onRow: (id, tr) => FV.V.openOrder(id, tr), sort: { key: 'createdAt', dir: 'desc' },
        onSelect: (ids) => bulk(el, ids),
        empty: A.empty('Nenhum pedido encontrado', active ? 'Ajuste os filtros ou limpe a pesquisa.' : 'Registre uma venda demonstrativa para começar.', active ? '<button class="btn" data-clear-all>Limpar filtros</button>' : ''),
      });
      el.querySelector('#o-tbl').appendChild(table.el);
      bulk(el, table.selected());
      const q = el.querySelector('#o-q');
      q.addEventListener('input', U.debounce(() => { st.q = q.value; table.set(filtered()); }, 180));
      K.seg(el.querySelector('#o-scope'));
      el.querySelector('#o-scope').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { st.scope = b.dataset.s; FV.render(); } });
      el.querySelector('#o-cols').onclick = (e) => table.colMenu(e.currentTarget);
      el.querySelector('#o-new').onclick = () => FV.V.newSale();
      el.querySelector('#o-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'pedidos', () => EXPORT_COLS, () => table.rows(), 'pedidos');
      const clr = el.querySelector('#o-clear'); if (clr) clr.onclick = () => { Object.assign(st, { q: '', fin: [], ful: [], method: [], product: '', event: '', kind: '', customer: '' }); FV.render(); };
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-clear-all]')) { Object.assign(st, { q: '', fin: [], ful: [], method: [], product: '', event: '', kind: '', customer: '' }); FV.render(); return; }
        const cl = e.target.closest('[data-clear]'); if (cl) { e.stopPropagation(); const k = cl.dataset.clear; st[k] = Array.isArray(st[k]) ? [] : ''; FV.render(); return; }
        const ch = e.target.closest('.chip[data-f]'); if (ch) { chipMenu(ch, ch.dataset.f, o[ch.dataset.f]); return; }
        const a = e.target.closest('[data-act]'); if (a) { e.stopPropagation(); rowMenu(a, a.dataset.act); }
      });
      if (p && p.open) setTimeout(() => FV.V.openOrder(p.open, el.querySelector(`tr[data-id="${p.open}"]`)), 60);
      if (p && p.export) setTimeout(() => K.doExport(p.export, 'pedidos', EXPORT_COLS, table.rows(), 'pedidos'), 80);
    },
  };

  const chipMenu = (btn, key, opts) => {
    const multi = Array.isArray(st[key]);
    if (!multi) return K.menu(btn, [{ label: 'Qualquer', on: !st[key], fn: () => { st[key] = ''; FV.render(); } }, '-', ...opts.map(([k, l]) => ({ label: l, on: st[key] === k, fn: () => { st[key] = k; FV.render(); } }))]);
    K.menu(btn, opts.map(([k, l]) => ({ html: `<label><input type="checkbox" class="chk" value="${k}" ${st[key].includes(k) ? 'checked' : ''}> ${U.esc(l)}</label>` })), {
      keep: true, onMount: (m) => m.addEventListener('change', (e) => { const v = e.target.value; st[key] = e.target.checked ? [...st[key], v] : st[key].filter((x) => x !== v); table.set(filtered()); const t = btn.querySelector('span:not(.x)'); btn.classList.toggle('on', !!st[key].length); }),
    });
    const obs = new MutationObserver(() => { if (!document.querySelector('.menu')) { obs.disconnect(); FV.render(); } }); obs.observe(document.body, { childList: true });
  };

  const bulk = (el, ids) => {
    const h = el.querySelector('#o-bulk'); if (!h) return;
    if (!ids.length) { h.innerHTML = ''; return; }
    h.innerHTML = `<div class="bulk"><b>${ids.length} selecionado(s)</b><span style="flex:1"></span><label class="row" style="gap:6px">Entrega <select class="inp" id="b-ful">${C.FUL_FLOW.map((k) => `<option value="${k}">${C.FUL[k].label}</option>`).join('')}</select></label><button class="btn sm" id="b-apply">Aplicar</button><button class="btn sm" id="b-exp">${K.i('dl')}Exportar seleção</button><button class="btn sm" id="b-clear">Limpar</button></div>`;
    h.querySelector('#b-clear').onclick = () => table.clearSel();
    h.querySelector('#b-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'pedidos-selecionados', () => EXPORT_COLS, () => ids.map(S.order), 'pedidos');
    h.querySelector('#b-apply').onclick = async () => {
      const v = h.querySelector('#b-ful').value;
      if (v === 'cancelado' && !(await K.confirm({ title: 'Cancelar atendimento?', text: `O atendimento de ${ids.length} pedido(s) será marcado como cancelado. Isso não altera o status financeiro nem executa reembolsos.`, ok: 'Marcar como cancelado', danger: true }))) return;
      const r = S.setFulfillment(ids, v);
      K.toast(`${r.changed} pedido(s) atualizados${r.skipped.length ? ` · ${r.skipped.length} ignorados (sem produtos físicos ou pagamento não aprovado)` : ''}`, r.skipped.length ? 'info' : 'ok');
      table.clearSel();
    };
  };

  const rowMenu = (btn, id) => {
    const o = S.order(id);
    K.menu(btn, [
      { label: 'Abrir detalhes', icon: 'side', fn: () => FV.V.openOrder(id, btn.closest('tr')) },
      ...(o.hasProducts && F.isPaid(o) ? [{ head: 'Entrega' }, ...['separacao', 'retirada', 'enviado', 'entregue'].map((k) => ({ label: C.FUL[k].label, on: o.ful === k, fn: () => { S.setFulfillment([id], k); K.toast(`${id}: ${C.FUL[k].label}`); } })), '-'] : []),
      { label: 'Ver cliente', icon: 'users', fn: () => FV.V.openCustomer(o.customerId) },
      { label: 'Copiar nº do pedido', icon: 'copy', fn: () => K.copy(o.id, 'Número copiado') },
      { label: 'Imprimir detalhes', icon: 'print', fn: () => printOrder(o) },
    ], { alignRight: true });
  };

  // ---------- detalhes do pedido ----------
  FV.V.openOrder = (id, from) => {
    const L = K.drawer({ width: 760, from, key: 'order:' + id, html: '<div id="od" class="dc"></div>', onMount: (d, layer) => { layer.refresh = () => paint(d, layer); paint(d, layer); } });
    function paint(d, layer) {
      const o = S.order(id); if (!o) return layer.close();
      const c = S.customer(o.customerId), tx = S.tx(o.txId);
      const share = F.itemShare(o);
      const stepIdx = C.FUL[o.ful].step;
      const steps = [['recebido', 'Recebido'], ['separacao', 'Em separação'], [o.ful === 'enviado' ? 'enviado' : 'retirada', o.ful === 'enviado' ? 'Enviado' : 'Retirada'], ['entregue', 'Entregue']];
      d.querySelector('#od').innerHTML = `
      <header><div class="t"><div class="sub" style="margin:0 0 4px">Pedido · ${U.dt(o.createdAt)}${o.demo ? ' · <span class="tag acc">venda demo</span>' : ''}</div><h2 class="mono" style="font-family:var(--f-display)">${o.id}</h2><div class="sub">${K.fin(o.fin)}${K.ful(o)}<span>${C.METHODS[o.method].label}</span></div></div>
      <button class="icon-btn" id="od-more" aria-label="Mais ações">${K.i('more')}</button><button class="icon-btn" data-close aria-label="Fechar">${K.i('x')}</button></header>
      <div class="body"><div class="stack">
        ${o.fin === 'aguardando' ? `<div class="note-demo">${K.i('alert').replace('<svg', '<svg width="18" height="18" style="flex:none;stroke:currentColor;fill:none;stroke-width:1.8"')}<div><b>Esperando o cliente pagar.</b> ${o.hasProducts ? 'Os produtos ficam guardados até o pagamento.' : ''} <span class="adv">Em produção, apenas o webhook do gateway altera o status financeiro.</span> <div class="row" style="margin-top:8px"><button class="btn sm" data-wh="aprovado">Marcar como pago (exemplo)</button><button class="btn sm" data-wh="recusado">Pagamento recusado (exemplo)</button><button class="btn sm ghost danger" id="od-cancel">Cancelar pedido</button></div></div></div>` : ''}
        <div class="grid g2" style="gap:18px">
          <div><div class="lab" style="margin-bottom:8px">Valores</div>
            <dl class="kv"><dt>Subtotal</dt><dd class="num">${U.money(o.subtotal)}</dd>${o.discount ? `<dt>Desconto${o.coupon ? ` (${U.esc(o.coupon)})` : ''}</dt><dd class="num">−${U.money(o.discount)}</dd>` : ''}<dt><b style="color:var(--ink)">Total</b></dt><dd class="num"><b>${U.money(o.total)}</b></dd>${F.isPaid(o) ? `<dt class="adv">Taxa de processamento</dt><dd class="num adv">−${U.money(tx.fee)}</dd><dt class="adv">Comissão da plataforma</dt><dd class="num adv">−${U.money(tx.commission)}</dd>${o.refunded ? `<dt>Reembolsado</dt><dd class="num" style="color:var(--info)">−${U.money(o.refunded)}</dd>` : ''}<dt>Fica para a atlética</dt><dd class="num">${U.money(tx.net - (tx.refunded || 0))}</dd><dt class="adv">Liquidação prevista</dt><dd class="adv">${U.d(tx.settleAt)} ${tx.payoutId ? '<span class="st ok" style="font-size:12px">repassado</span>' : tx.settleAt < Date.now() ? '<span class="st brand" style="font-size:12px">disponível</span>' : ''}</dd>` : ''}
            <dt class="adv">Transação</dt><dd class="adv"><button class="lnk mono" id="od-tx" style="font-size:12.5px">${U.esc(tx.gateway)}</button></dd></dl>
          </div>
          <div><div class="lab" style="margin-bottom:8px">Comprador</div>
            <button class="list-plain" id="od-cli" style="all:unset;cursor:pointer;display:flex;gap:12px;align-items:center"><span class="avatar">${U.initials(c.name)}</span><span><b>${U.esc(c.name)}</b><br><span class="muted" style="font-size:13px">${U.esc(U.maskEmail(c.email))} · ${U.esc(U.maskPhone(c.phone))}</span><br><span class="muted" style="font-size:13px">CPF ${U.maskCPF(c.cpf)} · ${U.esc(c.course)}</span></span></button>
            ${o.hasProducts ? `<div class="lab" style="margin:16px 0 8px">Entrega</div><div class="steps">${o.ful === 'cancelado' ? '<div class="sp x"><i></i>Atendimento cancelado</div>' : steps.map(([k, l], i) => `<div class="sp ${i < stepIdx ? 'done' : i === stepIdx ? 'cur' : ''}"><i></i>${l}</div>`).join('')}</div>
            <div class="row" style="margin-top:10px"><select class="inp" id="od-ful" style="width:auto;flex:1" aria-label="Atualizar entrega">${C.FUL_FLOW.map((k) => `<option value="${k}" ${o.ful === k ? 'selected' : ''}>${C.FUL[k].label}</option>`).join('')}</select><button class="btn" id="od-ful-ok">Atualizar</button></div><p class="faint" style="font-size:12px;margin:6px 0 0">Mudar a entrega não muda o pagamento. Retirada: ${U.esc(S.get().settings.pickup)}.</p>` : '<p class="muted" style="font-size:13px;margin-top:16px">Pedido somente com ingressos digitais — entregues por e-mail e validados no check-in.</p>'}
          </div>
        </div>
        <hr class="rule">
        <div><div class="lab" style="margin-bottom:8px">Itens</div>
          <div class="list-plain" style="margin:0 -16px">${share.map((it) => it.kind === 'product' ? `<a data-prod="${it.productId}"><span class="thumb lg">${A.product(S.product(it.productId), it.color)}</span><span style="flex:1"><b style="font-weight:560">${U.esc(it.name)}</b><br><span class="muted" style="font-size:13px"><i class="sw" style="background:${C.COLORS[it.color].hex};width:10px;height:10px;vertical-align:-1px"></i> ${C.COLORS[it.color].label} · Tam. ${it.size} · ${S.get().variants[it.variantId] ? S.get().variants[it.variantId].sku : ''}</span></span><span class="r num nowrap">${it.qty} × ${U.money(it.unit)}<br><b>${U.money(it.unit * it.qty)}</b></span></a>` : `<a data-ev="${it.eventId}"><span class="thumb lg" style="display:grid;place-items:center;background:var(--accent-soft);color:var(--accent-ink)">${K.i('ticket').replace('<svg', '<svg width="22" height="22" style="stroke:currentColor;fill:none;stroke-width:1.6"')}</span><span style="flex:1"><b style="font-weight:560">${U.esc(S.event(it.eventId).name)}</b><br><span class="muted" style="font-size:13px">${U.esc(S.type(it.typeId) ? S.type(it.typeId).name : '')} · ${U.esc(S.lot(it.lotId) ? S.lot(it.lotId).name : '')} · ${S.get().tickets.filter((t) => t.orderId === o.id).map((t) => t.code).join(', ')}</span></span><span class="r num nowrap">${it.qty} × ${U.money(it.unit)}<br><b>${U.money(it.unit * it.qty)}</b></span></a>`).join('')}</div>
        </div>
        <hr class="rule">
        <div class="grid g2" style="gap:18px">
          <div><div class="lab" style="margin-bottom:10px">O que aconteceu</div><ul class="tl">${[...o.history].reverse().map((h) => `<li class="${h.type} ${/recus|xpir|ancel/.test(h.text) ? 'bad' : /aprovado/.test(h.text) ? 'ok' : ''}">${U.esc(h.text)}<small>${U.dt(h.t)} · ${U.esc(h.by)}</small></li>`).join('')}</ul></div>
          <div><div class="lab" style="margin-bottom:10px">Anotações da equipe</div>
            ${o.notes.length ? `<div class="stack" style="gap:8px;margin-bottom:10px">${o.notes.map((n) => `<div style="background:var(--surface-2);border-radius:8px;padding:9px 11px;font-size:13.5px">${U.esc(n.text)}<div class="faint" style="font-size:12px;margin-top:3px">${U.esc(n.by)} · ${U.dt(n.t)}</div></div>`).join('')}</div>` : ''}
            <form id="od-note" class="field"><textarea class="inp" name="note" rows="2" placeholder="Ex.: cliente retira na sexta, tamanho conferido…" aria-label="Nova observação"></textarea><button class="btn sm" style="justify-self:end">Adicionar observação</button></form>
          </div>
        </div>
      </div></div>
      <footer><button class="btn" id="od-print">${K.i('print')}Imprimir</button><button class="btn adv" id="od-rcpt">${K.i('file')}Comprovante</button>${F.isPaid(o) && o.fin !== 'reembolsado' ? `<button class="btn" id="od-refund">${K.i('undo')}Registrar reembolso</button>` : ''}<button class="btn primary" data-close>Concluir</button></footer>`;
      const q = (s) => d.querySelector(s);
      U.$$('[data-wh]', d).forEach((b) => b.onclick = async () => {
        const ok = await K.confirm({ title: b.dataset.wh === 'aprovado' ? 'Marcar este pedido como pago?' : 'Marcar pagamento como recusado?', text: 'Isto é um exemplo: na versão final, o pagamento é confirmado automaticamente pelo banco/Pix.', ok: 'Confirmar' });
        if (ok) { try { S.webhook(id, b.dataset.wh); K.toast(b.dataset.wh === 'aprovado' ? 'Pedido marcado como pago' : 'Pagamento recusado · produtos liberados', b.dataset.wh === 'aprovado' ? 'ok' : 'info'); } catch (e) { K.err(e); } }
      });
      if (q('#od-cancel')) q('#od-cancel').onclick = async () => { const r = await K.confirm({ title: `Cancelar ${id}?`, text: 'A reserva de estoque e os ingressos serão liberados.', ok: 'Cancelar pedido', danger: true, reason: 'Motivo do cancelamento' }); if (r) { try { S.cancelOrder(id, r); K.toast('Pedido cancelado · reserva liberada'); } catch (e) { K.err(e); } } };
      if (q('#od-ful-ok')) q('#od-ful-ok').onclick = async () => {
        const v = q('#od-ful').value;
        if (v === 'cancelado' && !(await K.confirm({ title: 'Cancelar atendimento?', text: 'O status financeiro não será alterado. Para devolver valores, registre um reembolso.', ok: 'Confirmar', danger: true }))) return;
        const r = S.setFulfillment([id], v);
        if (r.skipped.length) K.toast('Retirada, envio e entrega exigem pagamento aprovado', 'bad'); else if (r.changed) K.toast('Atendimento atualizado: ' + C.FUL[v].label);
      };
      q('#od-note').onsubmit = (e) => { e.preventDefault(); const t = e.target.note.value.trim(); if (t.length < 3) return K.formErr(e.target, 'note', 'Escreva a observação'); S.addOrderNote(id, t); K.toast('Observação adicionada'); };
      q('#od-cli').onclick = () => FV.V.openCustomer(c.id);
      q('#od-tx').onclick = () => FV.V.openTx(tx.id);
      q('#od-print').onclick = () => printOrder(o);
      q('#od-rcpt').onclick = () => printOrder(o, true);
      if (q('#od-refund')) q('#od-refund').onclick = () => FV.V.refundDialog(o.id);
      q('#od-more').onclick = (e) => K.menu(e.currentTarget, [
        { label: 'Copiar nº do pedido', icon: 'copy', fn: () => K.copy(o.id) },
        { label: 'Ver todos os pedidos do cliente', icon: 'users', fn: () => FV.go('pedidos', { customer: c.id }) },
        { label: 'Exportar este pedido (CSV)', icon: 'dl', fn: () => K.doExport('csv', o.id, EXPORT_COLS, [o], 'pedidos') },
      ], { alignRight: true });
      d.querySelector('.body').addEventListener('click', (e) => { const pd = e.target.closest('[data-prod]'); if (pd) FV.V.openProduct(pd.dataset.prod); const ev = e.target.closest('[data-ev]'); if (ev) { layer.close(true); FV.go('evento-' + ev.dataset.ev); } });
    }
    return L;
  };

  // ---------- impressão / comprovante (arquivo HTML real) ----------
  const printOrder = (o, receipt) => {
    const c = S.customer(o.customerId), tx = S.tx(o.txId);
    const html = `<div class="print-sheet"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px"><div><b style="font:800 22px Archivo,sans-serif;font-stretch:72%">FAMERV STORE</b><br><span style="color:#666">${U.esc(C.ORG.name)} · ${C.ORG.city}</span></div><div style="text-align:right"><b>${receipt ? 'COMPROVANTE DEMONSTRATIVO' : 'PEDIDO'} ${o.id}</b><br>${U.dt(o.createdAt)}</div></div>
      ${receipt ? '<p style="background:#FBF1CC;padding:6px 8px;border-radius:4px;font-size:12px">Documento sem valor fiscal, gerado em ambiente demonstrativo.</p>' : ''}
      <p><b>Cliente:</b> ${U.esc(c.name)} · CPF ${U.maskCPF(c.cpf)}<br><b>Pagamento:</b> ${C.METHODS[o.method].label} · ${C.FIN[o.fin].label} · ${U.esc(tx.gateway)}<br><b>Atendimento:</b> ${C.FUL[o.ful].label}</p>
      <table><thead><tr><th>Item</th><th>Variação</th><th style="text-align:right">Qtd.</th><th style="text-align:right">Unit.</th><th style="text-align:right">Total</th></tr></thead><tbody>${o.items.map((i) => `<tr><td>${U.esc(i.name)}</td><td>${i.size ? `${C.COLORS[i.color].label} / ${i.size}` : '—'}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${U.money(i.unit)}</td><td style="text-align:right">${U.money(i.unit * i.qty)}</td></tr>`).join('')}</tbody></table>
      <p style="text-align:right">Subtotal ${U.money(o.subtotal)}${o.discount ? `<br>Desconto −${U.money(o.discount)}` : ''}<br><b style="font-size:16px">Total ${U.money(o.total)}</b>${o.refunded ? `<br>Reembolsado −${U.money(o.refunded)}` : ''}</p>
      ${!receipt && o.notes.length ? `<p><b>Observações:</b><br>${o.notes.map((n) => U.esc(n.text)).join('<br>')}</p>` : ''}</div>`;
    K.modal({
      title: receipt ? 'Comprovante demonstrativo' : 'Prévia de impressão', width: 680,
      text: 'A impressão direta não está disponível dentro do Claude. Baixe o arquivo e imprima pelo navegador.',
      body: html,
      foot: `<button class="btn ghost" data-close>Fechar</button><button class="btn primary" id="pp-dl">${K.i('dl')}Baixar para impressão (.html)</button>`,
      onMount: (m) => m.querySelector('#pp-dl').onclick = async () => {
        const doc = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${o.id}</title><style>body{font:14px/1.5 system-ui,sans-serif;margin:32px;color:#111}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:6px 4px;text-align:left}</style></head><body onload="print()">${html}</body></html>`;
        const r = await U.saveFile(`famerv-${receipt ? 'comprovante' : 'pedido'}-${o.id}.html`, doc);
        K.toast(r.ok ? 'Arquivo gerado — abra e imprima' : r.code === 'declined' ? 'Download cancelado' : 'Downloads indisponíveis nesta visualização', r.ok ? 'ok' : 'info');
      },
    });
  };
  FV.V.printOrder = printOrder;

  // ---------- venda demonstrativa ----------
  FV.V.newSale = (preset = {}) => {
    const d = S.get();
    const cart = [];
    const pubs = d.products.filter((p) => p.status === 'publicado');
    const lots = d.lots.filter((l) => S.lotStatus(l) === 'ativo' && ['vendas', 'publicado'].includes(S.eventStatus(S.event(l.eventId))));
    K.modal({
      title: 'Registrar venda', width: 720,
      text: 'Use para registrar uma venda feita no balcão ou testar o sistema. O estoque, os ingressos e os relatórios são atualizados sozinhos. Nenhum pagamento é cobrado.',
      body: `<div class="grid g2" style="gap:12px">
        <div class="field"><label for="s-cli">Cliente</label><select class="inp" id="s-cli"><option value="">Selecione…</option>${[...d.customers].sort((a, b) => a.name.localeCompare(b.name)).map((c) => `<option value="${c.id}" ${preset.customer === c.id ? 'selected' : ''}>${U.esc(c.name)}</option>`).join('')}<option value="__new">+ Cadastrar novo cliente</option></select></div>
        <div class="field"><label for="s-met">Forma de pagamento</label><select class="inp" id="s-met">${Object.entries(C.METHODS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select></div>
      </div>
      <div id="s-newcli" class="grid g2 hide" style="gap:12px"><div class="field"><label>Nome completo</label><input class="inp" id="nc-name"></div><div class="field"><label>E-mail</label><input class="inp" id="nc-email" type="email"></div></div>
      <div class="tabs" id="s-tabs"><button class="on" data-t="p">Produto</button><button data-t="t">Ingresso</button></div>
      <div id="s-add-p" class="row" style="align-items:flex-end">
        <div class="field" style="flex:2 1 200px"><label>Produto</label><select class="inp" id="s-prod">${pubs.map((p) => `<option value="${p.id}">${U.esc(p.name)} · ${U.money(S.price(p))}</option>`).join('')}</select></div>
        <div class="field" style="flex:1 1 110px"><label>Cor</label><select class="inp" id="s-col"></select></div>
        <div class="field" style="flex:1 1 90px"><label>Tamanho</label><select class="inp" id="s-size"></select></div>
        <div class="field" style="width:80px"><label>Qtd.</label><input class="inp" id="s-qty" type="number" min="1" value="1"></div>
        <button class="btn" id="s-addp">${K.i('plus')}Adicionar</button>
      </div>
      <div id="s-add-t" class="row hide" style="align-items:flex-end">
        ${lots.length ? `<div class="field" style="flex:3 1 240px"><label>Evento · tipo · lote ativo</label><select class="inp" id="s-lot">${lots.map((l) => `<option value="${l.id}">${U.esc(S.event(l.eventId).name)} · ${U.esc(S.type(l.typeId).name)} · ${U.esc(l.name)} · ${U.money(l.price)} (${l.qty - l.sold} disp.)</option>`).join('')}</select></div><div class="field" style="width:80px"><label>Qtd.</label><input class="inp" id="s-tqty" type="number" min="1" value="1"></div><button class="btn" id="s-addt">${K.i('plus')}Adicionar</button>` : '<p class="muted">Nenhum lote com vendas ativas no momento.</p>'}
      </div>
      <p class="muted" id="s-avail" style="margin:-6px 0 0;font-size:12.5px"></p>
      <div id="s-cart"></div>
      <div class="grid g2" style="gap:12px">
        <div class="field"><label for="s-cp">Cupom (opcional)</label><input class="inp" id="s-cp" placeholder="Ex.: CALOURO10" style="text-transform:uppercase"></div>
        <div class="field"><label for="s-res">O cliente já pagou?</label><select class="inp" id="s-res"><option value="aprovado">Sim, já pagou</option><option value="aguardando">Ainda não (guardar os produtos)</option><option value="recusado">Pagamento recusado</option></select></div>
      </div>`,
      foot: `<span class="muted" id="s-tot" style="margin-right:auto;align-self:center"></span><button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="s-ok">Registrar venda</button>`,
      onMount: (m, L) => {
        const q = (s) => m.querySelector(s);
        const fillVar = () => {
          const p = S.product(q('#s-prod').value); if (!p) return;
          q('#s-col').innerHTML = p.colors.map((c) => `<option value="${c}">${C.COLORS[c].label}</option>`).join('');
          q('#s-size').innerHTML = p.sizes.map((s) => `<option>${s}</option>`).join('');
          avail();
        };
        const avail = () => { const v = d.variants[`${q('#s-prod').value}:${q('#s-col').value}:${q('#s-size').value}`]; q('#s-avail').textContent = v ? `Disponível: ${FV.I.available(v)} un. (${v.onHand} em estoque, ${v.reserved} reservadas)` : ''; };
        q('#s-prod').onchange = fillVar; q('#s-col').onchange = avail; q('#s-size').onchange = avail; fillVar();
        q('#s-cli').onchange = () => q('#s-newcli').classList.toggle('hide', q('#s-cli').value !== '__new');
        K.tabs(q('#s-tabs'), (t) => { q('#s-add-p').classList.toggle('hide', t !== 'p'); q('#s-add-t').classList.toggle('hide', t !== 't'); q('#s-avail').classList.toggle('hide', t !== 'p'); });
        const draw = () => {
          const sub = U.sum(cart, (i) => i.unit * i.qty);
          const fee = F.fees(q('#s-met').value, sub);
          q('#s-cart').innerHTML = cart.length ? `<table class="tbl compact"><tbody>${cart.map((i, k) => `<tr><td>${U.esc(i.name)}${i.size ? ` <span class="muted">· ${C.COLORS[i.color].label} ${i.size}</span>` : ''}</td><td class="r">${i.qty} × ${U.money(i.unit)}</td><td class="r"><b>${U.money(i.qty * i.unit)}</b></td><td class="w0"><button class="icon-btn" data-rm="${k}" aria-label="Remover">${K.i('x')}</button></td></tr>`).join('')}</tbody></table>` : '<p class="faint" style="margin:0;font-size:13px">Nenhum item adicionado.</p>';
          q('#s-tot').innerHTML = cart.length ? `Subtotal <b style="color:var(--ink)">${U.money(sub)}</b> · taxas estimadas ${U.money(fee.fee + fee.commission)}` : '';
        };
        q('#s-met').onchange = draw;
        q('#s-addp').onclick = () => {
          const p = S.product(q('#s-prod').value), color = q('#s-col').value, size = q('#s-size').value, qty = Math.floor(+q('#s-qty').value);
          if (!(qty >= 1)) return K.toast('Quantidade inválida', 'bad');
          const vid = `${p.id}:${color}:${size}`; const v = d.variants[vid];
          const inCart = U.sum(cart.filter((x) => x.variantId === vid), (x) => x.qty);
          if (!v || FV.I.available(v) < qty + inCart) return K.toast(`Estoque insuficiente (disponível: ${v ? FV.I.available(v) - inCart : 0})`, 'bad');
          const ex = cart.find((x) => x.variantId === vid);
          if (ex) ex.qty += qty; else cart.push({ kind: 'product', productId: p.id, variantId: vid, name: p.name, color, size, qty, unit: S.price(p), unitCost: p.cost });
          draw();
        };
        if (q('#s-addt')) q('#s-addt').onclick = () => {
          const l = S.lot(q('#s-lot').value), qty = Math.floor(+q('#s-tqty').value), tp = S.type(l.typeId);
          const inCart = U.sum(cart.filter((x) => x.lotId === l.id), (x) => x.qty);
          if (!(qty >= 1)) return K.toast('Quantidade inválida', 'bad');
          if (qty + inCart > tp.perBuyer) return K.toast(`Limite de ${tp.perBuyer} por comprador em ${tp.name}`, 'bad');
          if (qty + inCart > l.qty - l.sold) return K.toast('Lote sem disponibilidade suficiente', 'bad');
          const ex = cart.find((x) => x.lotId === l.id);
          if (ex) ex.qty += qty; else cart.push({ kind: 'ticket', eventId: l.eventId, lotId: l.id, typeId: l.typeId, name: `${S.event(l.eventId).name} · ${tp.name} · ${l.name}`, qty, unit: l.price });
          draw();
        };
        q('#s-cart').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { cart.splice(+b.dataset.rm, 1); draw(); } });
        draw();
        q('#s-ok').onclick = () => {
          try {
            let cid = q('#s-cli').value;
            if (!cid) return K.toast('Selecione o cliente', 'bad');
            if (cid === '__new') cid = S.createCustomer({ name: q('#nc-name').value, email: q('#nc-email').value }).id;
            const o = S.createOrder({ customerId: cid, items: cart, method: q('#s-met').value, result: q('#s-res').value, coupon: q('#s-cp').value.trim() || null });
            L.close();
            K.toast(`Venda ${o.id} registrada · ${C.FIN[S.order(o.id).fin].label}`, 'ok', { label: 'Abrir', fn: () => FV.V.openOrder(o.id) });
          } catch (e) { K.err(e); }
        };
      },
    });
  };
})();
