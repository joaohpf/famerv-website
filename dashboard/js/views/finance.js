/* Financeiro: visão, transações, recebimentos e reembolsos (registros demonstrativos). */
(() => {
  const { U, K, S, F, A, C, Ch } = FV;
  const TXS = { aprovado: 'ok', aguardando: 'warn', recusado: 'bad', cancelado: 'mute', reembolsado: 'info', parcial: 'info' };

  FV.V.financeiro = {
    render(el) {
      const r = FV.period, D = S.fin(), c = F.compute(D, r), p = F.compute(D, F.prevRange(r)), bal = F.balances(D), bm = F.byMethod(D, r);
      const d = S.get(), now = Date.now();
      // previsão de liquidação: próximos 30 dias
      const fut = Array.from({ length: 31 }, (_, i) => U.addDays(U.sod(now), i));
      const futV = fut.map((t) => U.sum(d.transactions.filter((x) => F.PAID.has(x.status) && !x.payoutId && U.sod(x.settleAt) === t), (x) => x.net - x.refunded));
      // 6 meses
      const months = Array.from({ length: 6 }, (_, i) => { const x = new Date(); x.setDate(1); x.setHours(0, 0, 0, 0); x.setMonth(x.getMonth() - 5 + i); const a = x.getTime(); x.setMonth(x.getMonth() + 1); return { from: a, to: Math.min(x.getTime() - 1, now), label: U.MES[new Date(a).getMonth()] }; });
      const mc = months.map((m) => F.compute(D, m));
      const marginPct = c.net ? c.margin / c.net : null;
      el.innerHTML = `<div class="ph"><div><h1>Financeiro</h1><p>${c.gross ? `A cada R$ 100 vendidos (${U.esc(FV.periodLabel().toLowerCase())}), R$ ${(c.net / c.gross * 100).toFixed(0)} ficam para a atlética depois das taxas e R$ ${(c.margin / c.gross * 100).toFixed(0)} são lucro depois de pagar os produtos.` : 'Nenhuma venda confirmada no período.'}</p></div><div class="acts"><button class="btn adv" id="f-exp">${K.i('dl')}Exportar demonstrativo</button></div></div>
      <div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)">
        <section class="panel"><header><h3>Do que foi vendido até o lucro</h3><span class="sub">${U.esc(FV.periodLabel())}</span></header><div class="pad"><div id="f-wf"></div></div></section>
        <section class="panel"><header><h3>Entenda os números</h3></header><div class="pad stack" style="gap:16px">
          ${[['Total vendido', c.gross, F.delta(c.gross, p.gross), 'Tudo o que os clientes pagaram.'], ['Ficou para a atlética', c.net, F.delta(c.net, p.net), 'Total vendido menos taxas do Pix/cartão, comissão e reembolsos.'], ['Lucro estimado', c.margin, F.delta(c.margin, p.margin), `O que sobra depois de pagar os produtos vendidos (${U.money(c.cogs)}).`], ['Pronto para transferir', bal.available, null, 'Dinheiro já liberado que entra na conta na próxima segunda.']].map(([l, v, dl, s], i) => `<div style="display:grid;grid-template-columns:1fr auto;gap:2px 12px;${i ? 'border-top:1px solid var(--line);padding-top:14px' : ''}"><span style="font-weight:560">${l}</span><span class="mid">${U.money(v)}</span><span class="muted" style="font-size:12.5px">${s}</span><span style="text-align:right">${i === 3 ? '<span class="delta na">posição atual</span>' : K.delta(dl)}</span></div>`).join('')}
        </div></section>
      </div>
      <div class="grid ${FV.simple() ? 'g2' : 'g3'}" style="margin-top:14px">
        <section class="panel"><header><h3>De onde veio e para onde foi</h3></header><div class="pad">
          <div id="f-pie-src"></div><div style="margin-top:16px" id="f-pie-out"></div><dl class="kv adv" style="margin-top:12px"><dt>Custo dos produtos vendidos</dt><dd class="num">${U.money(c.cogs)}</dd><dt>Margem bruta de produtos</dt><dd class="num">${c.prod ? U.pct((c.prod - c.cogs) / c.prod, 0) : '—'}</dd><dt>Ticket médio</dt><dd class="num">${U.money(c.avg)}</dd></dl>
        </div></section>
        <section class="panel adv"><header><h3>Taxas por forma de pagamento</h3></header><div class="pad"><table class="tbl compact"><thead><tr><th>Forma</th><th class="r">Regra</th><th class="r">Taxas</th><th class="r">Efetiva</th></tr></thead><tbody>${Object.entries(bm).map(([k, v]) => `<tr class="click" data-method="${k}"><td>${C.METHODS[k].label}<div class="muted" style="font-size:12px">D+${C.METHODS[k].settle}</div></td><td class="r muted" style="font-size:12.5px">${C.METHODS[k].pct ? U.pct(C.METHODS[k].pct, 2) : ''}${C.METHODS[k].fixed ? ` + ${U.money(C.METHODS[k].fixed)}` : ''}</td><td class="r">${U.money(v.fee)}</td><td class="r">${v.value ? U.pct(v.fee / v.value, 2) : '—'}</td></tr>`).join('')}</tbody></table><p class="faint" style="font-size:12px;margin:10px 0 0">+ comissão da plataforma de ${U.pct(C.PLATFORM_FEE, 0)} sobre o bruto (${U.money(c.comm)} no período).</p></div></section>
        <section class="panel"><header><h3>Quando o dinheiro chega</h3><button class="lnk adv" data-go="recebimentos" style="font-size:13px">Repasses →</button></header><div class="money-flow" style="padding-top:12px">
          ${[['Ainda vai cair', bal.pending, 'var(--accent)'], ['Pronto para transferir', bal.available, 'var(--c1)'], ['Já está na conta', bal.transferred, 'var(--ok)']].map(([l, v, col]) => `<div class="mf-row" data-go="recebimentos"><span class="dt" style="background:${col}"></span><span>${l}</span><span class="v">${U.money(v)}</span></div>`).join('')}
          <div><div class="lab" style="margin:6px 0">Previsão de entrada nos próximos 30 dias</div><div id="f-fut"></div></div>
        </div></section>
      </div>
      <section class="panel adv" style="margin-top:14px"><header><h3>Desempenho financeiro · 6 meses</h3><div class="legend"><span><i style="background:var(--c1)"></i>Líquido</span><span><i style="background:var(--c4)"></i>Deduções</span><span><i style="background:var(--c3)"></i>Margem estimada</span></div></header><div class="pad" style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:20px"><div id="f-6m"></div>
        <table class="tbl compact"><thead><tr><th>Mês</th><th class="r">Bruto</th><th class="r">Líquido</th><th class="r">Margem</th></tr></thead><tbody>${months.map((m, i) => `<tr><td>${U.MESF[new Date(m.from).getMonth()]}${i === 5 ? ' <span class="faint">(parcial)</span>' : ''}</td><td class="r">${U.money0(mc[i].gross)}</td><td class="r">${U.money0(mc[i].net)}</td><td class="r">${U.money0(mc[i].margin)}</td></tr>`).join('')}</tbody></table></div></section>`;
      Ch.waterfall(el.querySelector('#f-wf'), [
        { label: 'Vendido', short: 'Vendido', value: c.gross, kind: 'total', go: 'pedidos', note: 'Vendas aprovadas no período' },
        { label: 'Reembolsos', short: 'Reemb.', value: c.refunds, kind: 'neg', go: 'reembolsos', note: `${c.refundCount} reembolso(s) registrados` },
        { label: 'Taxas', short: 'Taxas', value: c.fees, kind: 'neg', go: 'transacoes', note: 'Processamento por forma de pagamento' },
        { label: 'Comissão', short: 'Comis.', value: c.comm, kind: 'neg', go: 'transacoes', note: 'Plataforma de vendas' },
        { label: 'Ficou', short: 'Ficou', value: Math.max(0, c.net), kind: 'total', color: 'var(--c1)' },
        { label: 'Custo dos produtos', short: 'Custo', value: c.cogs, kind: 'neg', go: 'produtos', note: 'Custo unitário × unidades vendidas' },
        { label: 'Lucro', short: 'Lucro', value: Math.max(0, c.margin), kind: 'total', color: 'var(--c3)' },
      ], { height: 320, onClick: (s) => s.go && FV.go(s.go) });
      Ch.pie(el.querySelector('#f-pie-src'), [{ label: 'Produtos da loja', value: c.prod, color: 'var(--c1)' }, { label: 'Ingressos', value: c.tick, color: 'var(--c2)' }], { center: 'vendido', centerValue: U.moneyShort(c.gross) });
      Ch.pie(el.querySelector('#f-pie-out'), [{ label: 'Lucro', value: Math.max(0, c.margin), color: 'var(--c3)' }, { label: 'Custo dos produtos', value: c.cogs, color: 'var(--c6)' }, { label: 'Taxas Pix/cartão', value: c.fees, color: 'var(--c4)' }, { label: 'Comissão', value: c.comm, color: 'var(--c5)' }, { label: 'Reembolsos', value: c.refunds, color: 'var(--bad)' }], { center: 'é lucro', centerValue: c.gross ? U.pct(Math.max(0, c.margin) / c.gross, 0) : '—', label: 'Para onde foi cada real vendido' });
      Ch.bars(el.querySelector('#f-fut'), { labels: fut.map((t) => U.dShort(t)), tips: fut.map((t) => `${U.SEM[new Date(t).getDay()]}, ${U.dLong(t)}`), series: [{ name: 'A liquidar', values: futV, color: 'var(--accent)' }] }, { height: 110, noAxis: true, onClick: () => FV.go('recebimentos') });
      Ch.bars(el.querySelector('#f-6m'), { labels: months.map((m) => m.label), series: [{ name: 'Margem estimada', values: mc.map((x) => Math.max(0, x.margin)), color: 'var(--c3)' }, { name: 'Líquido − margem (CPV)', values: mc.map((x) => Math.max(0, x.net - Math.max(0, x.margin))), color: 'var(--c1)' }, { name: 'Deduções', values: mc.map((x) => x.gross - x.net), color: 'var(--c4)' }] }, { height: 240, gap: .5 });
      el.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) FV.go(g.dataset.go); const m = e.target.closest('[data-method]'); if (m) FV.go('transacoes', { method: m.dataset.method }); });
      el.querySelector('#f-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'demonstrativo-' + r.key, () => [{ label: 'Linha', key: 'k' }, { label: 'Valor', raw: (x) => x.v.toFixed(2).replace('.', ','), xraw: (x) => U.cents(x.v) }], () => [['Faturamento bruto', c.gross], ['(−) Reembolsos', -c.refunds], ['(−) Taxas de processamento', -c.fees], ['(−) Comissão da plataforma', -c.comm], ['= Faturamento líquido', c.net], ['Receita de produtos', c.prod], ['Receita de ingressos', c.tick], ['(−) Custo dos produtos vendidos', -c.cogs], ['= Margem comercial estimada', c.margin], ['Saldo pendente (posição atual)', bal.pending], ['Saldo disponível (posição atual)', bal.available], ['Recebido/transferido (acumulado)', bal.transferred]].map(([k, v]) => ({ k, v })), 'financeiro');
    },
  };

  // ---------- transações ----------
  const tst = { q: '', method: '', status: '', scope: 'period' };
  const TX_EXPORT = [{ label: 'ID', key: 'id' }, { label: 'Gateway', key: 'gateway' }, { label: 'Pedido', key: 'orderId' }, { label: 'Cliente', raw: (x) => S.customer(x.customerId).name }, { label: 'Forma', raw: (x) => C.METHODS[x.method].label }, ...['gross', 'fee', 'commission', 'net', 'refunded'].map((k) => ({ label: { gross: 'Bruto', fee: 'Taxas', commission: 'Comissão', net: 'Líquido', refunded: 'Reembolsado' }[k], raw: (x) => (x[k] || 0).toFixed(2).replace('.', ','), xraw: (x) => x[k] || 0 })), { label: 'Status', raw: (x) => C.FIN[x.status].label }, { label: 'Data', raw: (x) => U.dt(x.createdAt) }, { label: 'Previsão de recebimento', raw: (x) => x.settleAt ? U.d(x.settleAt) : '' }];
  FV.V.transacoes = {
    render(el) {
      const p = FV.params(); if (p) Object.assign(tst, { q: '', method: '', status: '' }, p);
      const d = S.get(), r = FV.period;
      const rows = () => d.transactions.filter((x) => (tst.scope === 'all' || F.inRange(x.createdAt, r)) && (!tst.method || x.method === tst.method) && (!tst.status || x.status === tst.status) && (!tst.q || U.norm(x.id + x.gateway + x.orderId + S.customer(x.customerId).name).includes(U.norm(tst.q)))).reverse();
      const rs = rows(); const paid = rs.filter((x) => F.PAID.has(x.status));
      el.innerHTML = `<div class="ph"><div><h1>Pagamentos recebidos</h1><p>${U.n(rs.length)} movimentações · bruto ${U.money(U.sum(paid, (x) => x.gross))} · taxas ${U.money(U.sum(paid, (x) => x.fee))} · comissão ${U.money(U.sum(paid, (x) => x.commission))} · líquido ${U.money(U.sum(paid, (x) => x.net - x.refunded))}.</p></div><div class="acts"><button class="btn" id="x-exp">${K.i('dl')}Exportar</button></div></div>
      <section class="panel"><div class="toolbar"><div class="inp-wrap">${K.i('search')}<input class="inp" id="x-q" placeholder="ID, gateway, pedido ou cliente" value="${U.esc(tst.q)}"></div><div class="seg" id="x-scope"><button data-s="period" class="${tst.scope === 'period' ? 'on' : ''}">${U.esc(FV.periodLabel())}</button><button data-s="all" class="${tst.scope === 'all' ? 'on' : ''}">Todo histórico</button></div><select class="inp" id="x-m" style="width:auto"><option value="">Todas as formas</option>${Object.entries(C.METHODS).map(([k, v]) => `<option value="${k}" ${tst.method === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select><select class="inp" id="x-s" style="width:auto"><option value="">Todos os status</option>${Object.entries(C.FIN).map(([k, v]) => `<option value="${k}" ${tst.status === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select><span style="flex:1"></span><button class="icon-btn" id="x-cols" aria-label="Colunas">${K.i('cols')}</button></div><div id="x-tbl"></div></section>`;
      const t = K.table({ id: 'tx', key: 'id', rows: rs, onRow: (id, tr) => FV.V.openTx(id, tr), cols: [
        { key: 'id', label: 'Identificação', render: (x) => `<span class="mono">${x.gateway}</span><div class="muted mono" style="font-size:11.5px">${x.id}</div>` },
        { key: 'orderId', label: 'Pedido', render: (x) => `<button class="lnk mono" data-order="${x.orderId}">${x.orderId}</button>` },
        { key: 'cli', label: 'Cliente', sort: (x) => S.customer(x.customerId).name, render: (x) => U.esc(S.customer(x.customerId).name) },
        { key: 'method', label: 'Forma', render: (x) => C.METHODS[x.method].label },
        { key: 'gross', label: 'Bruto', align: 'r', render: (x) => U.money(x.gross) },
        { key: 'fee', label: 'Taxas', align: 'r', render: (x) => x.fee ? '−' + U.money(x.fee) : '—' },
        { key: 'commission', label: 'Comissão', align: 'r', render: (x) => x.commission ? '−' + U.money(x.commission) : '—' },
        { key: 'net', label: 'Líquido', align: 'r', render: (x) => F.PAID.has(x.status) ? `<b>${U.money(x.net - x.refunded)}</b>` : '—' },
        { key: 'status', label: 'Status', render: (x) => `<span class="st ${TXS[x.status]}">${C.FIN[x.status].label}</span>` },
        { key: 'createdAt', label: 'Data', align: 'r', render: (x) => `<span class="nowrap">${U.d(x.createdAt)}</span><div class="muted" style="font-size:12px">${U.hm(x.createdAt)}</div>` },
        { key: 'settleAt', label: 'Recebimento', align: 'r', sort: (x) => x.settleAt || 0, render: (x) => x.settleAt ? `<span class="nowrap">${U.d(x.settleAt)}</span><div style="font-size:12px" class="${x.payoutId ? 'muted' : ''}">${x.payoutId ? 'repassado' : x.settleAt <= Date.now() ? '<span style="color:var(--brand-ink)">disponível</span>' : U.until(x.settleAt)}</div>` : '—' },
      ] });
      el.querySelector('#x-tbl').appendChild(t.el);
      el.querySelector('#x-q').addEventListener('input', U.debounce((e) => { tst.q = e.target.value; t.set(rows()); }, 160));
      el.querySelector('#x-m').onchange = (e) => { tst.method = e.target.value; FV.render(); };
      el.querySelector('#x-s').onchange = (e) => { tst.status = e.target.value; FV.render(); };
      K.seg(el.querySelector('#x-scope')); el.querySelector('#x-scope').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { tst.scope = b.dataset.s; FV.render(); } });
      el.querySelector('#x-cols').onclick = (e) => t.colMenu(e.currentTarget);
      el.querySelector('#x-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'transacoes', () => TX_EXPORT, () => t.rows(), 'financeiro');
      el.addEventListener('click', (e) => { const o = e.target.closest('[data-order]'); if (o) { e.stopPropagation(); FV.V.openOrder(o.dataset.order); } }, true);
    },
  };
  FV.V.openTx = (id, from) => K.drawer({ width: 560, from, key: 'tx', html: '<div id="txd" class="dc"></div>', onMount: (d, L) => { const paint = () => {
    const x = S.tx(id), o = S.order(x.orderId), paid = F.PAID.has(x.status);
    d.querySelector('#txd').innerHTML = `<header><div class="t"><div class="sub" style="margin:0 0 4px">Transação · ${C.METHODS[x.method].label}</div><h2 class="mono" style="font-size:20px;font-family:var(--f-mono)">${x.gateway}</h2><div class="sub"><span class="st ${TXS[x.status]}">${C.FIN[x.status].label}</span><span>${U.dt(x.createdAt)}</span></div></div><button class="icon-btn" data-close aria-label="Fechar">${K.i('x')}</button></header>
    <div class="body"><div class="stack">
      <div><div class="muted" style="font-size:12.5px">Valor líquido</div><div class="big">${paid ? U.money(x.net - x.refunded) : '—'}</div></div>
      ${paid ? `<div class="margin-bar"><div style="flex-grow:${x.net - x.refunded};background:var(--brand);color:#fff">Líquido</div><div style="flex-grow:${x.fee};background:var(--c4)"></div><div style="flex-grow:${x.commission};background:var(--c5)"></div>${x.refunded ? `<div style="flex-grow:${x.refunded};background:var(--info)"></div>` : ''}</div>` : ''}
      <dl class="kv"><dt>Valor bruto</dt><dd class="num">${U.money(x.gross)}</dd><dt>Taxa de processamento</dt><dd class="num">−${U.money(x.fee)}</dd><dt>Comissão da plataforma</dt><dd class="num">−${U.money(x.commission)}</dd>${x.refunded ? `<dt>Reembolsado</dt><dd class="num">−${U.money(x.refunded)}</dd>` : ''}<dt>Líquido</dt><dd class="num"><b>${paid ? U.money(x.net - x.refunded) : '—'}</b></dd><dt>Previsão de recebimento</dt><dd>${x.settleAt ? `${U.d(x.settleAt)} (D+${C.METHODS[x.method].settle})` : '—'}</dd><dt>Repasse</dt><dd>${x.payoutId ? `<button class="lnk" data-go="recebimentos">${x.payoutId}</button>` : paid ? (x.settleAt <= Date.now() ? 'Disponível, aguardando repasse' : 'Pendente de liquidação') : '—'}</dd><dt>ID interno</dt><dd class="mono">${x.id}</dd><dt>Cliente</dt><dd><button class="lnk" data-cli="${x.customerId}">${U.esc(S.customer(x.customerId).name)}</button></dd></dl>
      <button class="btn" id="tx-ord" style="justify-self:start">${K.i('cart')}Abrir pedido ${o.id}</button>
      <div class="note-demo">Registro demonstrativo. Em produção, transações são criadas e atualizadas apenas por webhooks assinados do gateway.</div>
    </div></div>`;
    d.querySelector('#tx-ord').onclick = () => FV.V.openOrder(o.id);
    d.querySelector('.body').addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { L.close(true); FV.go(g.dataset.go); } const c = e.target.closest('[data-cli]'); if (c) FV.V.openCustomer(c.dataset.cli); });
  }; L.refresh = paint; paint(); } });

  // ---------- recebimentos ----------
  const rst = { month: null };
  FV.V.recebimentos = {
    render(el) {
      const d = S.get(), now = Date.now(), bal = F.balances(S.fin());
      const base = rst.month || U.sod(now); const m0 = new Date(base); m0.setDate(1);
      const start = U.addDays(m0.getTime(), -m0.getDay()); const days = Array.from({ length: 42 }, (_, i) => U.addDays(start, i));
      const settleByDay = U.groupBy(d.transactions.filter((x) => F.PAID.has(x.status) && x.settleAt), (x) => U.sod(x.settleAt));
      const payByDay = U.groupBy(d.payouts, (x) => U.sod(x.createdAt));
      // fluxo: 30 dias para trás (repasses) e 30 para frente (previsão)
      const flowK = Array.from({ length: 61 }, (_, i) => U.addDays(U.sod(now), i - 30));
      const flowIn = flowK.map((t) => t <= now ? U.sum(payByDay[t] || [], (x) => x.amount) : 0);
      const flowF = flowK.map((t) => t > U.sod(now) - 1 ? U.sum((settleByDay[t] || []).filter((x) => !x.payoutId), (x) => x.net - x.refunded) : 0);
      el.innerHTML = `<div class="ph"><div><h1>Repasses</h1><p>Liquidação demonstrativa: Pix D+1, débito e boleto D+2, crédito D+30. Repasses automáticos às segundas-feiras para a conta da atlética.</p></div></div>
      <div class="panel"><div class="strip">${[['A receber (pendente)', bal.pending, 'var(--accent)'], ['Disponível para repasse', bal.available, 'var(--c1)'], ['Transferido (acumulado)', bal.transferred, 'var(--ok)'], ['Próximo repasse', null]].map(([l, v, col]) => `<button><span class="l">${col ? `<i class="sw" style="background:${col};width:9px;height:9px;border-radius:2px;margin-right:6px"></i>` : ''}${l}</span><span class="v">${v == null ? (() => { const x = new Date(U.sod(now)); const add = (8 - x.getDay()) % 7 || 7; return U.SEM[1] + ', ' + U.dMon(U.addDays(U.sod(now), add)); })() : U.money(v)}</span></button>`).join('')}</div></div>
      <section class="panel" style="margin-top:14px"><header><h3>Fluxo de caixa</h3><div class="legend"><span><i style="background:var(--ok)"></i>Repasses realizados</span><span><i style="background:var(--accent)"></i>Liquidações previstas</span></div></header><div class="pad"><div id="r-flow"></div></div></section>
      <div class="grid" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);margin-top:14px">
        <section class="panel"><header><h3>Calendário financeiro</h3><div class="row" style="gap:4px"><button class="icon-btn" data-mo="-1" aria-label="Mês anterior">${K.i('left')}</button><b style="min-width:130px;text-align:center">${U.MESF[m0.getMonth()]} ${m0.getFullYear()}</b><button class="icon-btn" data-mo="1" aria-label="Próximo mês">${K.i('right')}</button></div></header><div class="pad"><div class="cal">${U.SEM.map((s) => `<div class="dw">${s}</div>`).join('')}${days.map((t) => { const x = new Date(t); const st = (settleByDay[t] || []); const v = U.sum(st, (y) => y.net - y.refunded); const po = U.sum(payByDay[t] || [], (y) => y.amount); return `<div class="dd ${x.getMonth() !== m0.getMonth() ? 'off' : ''} ${t === U.sod(now) ? 'today' : ''}"><span class="n">${x.getDate()}</span>${v ? `<span class="amt ${t > now ? 'fut' : ''}" title="${st.length} transações liquidando">${t > now ? '↗ ' : ''}${U.moneyShort(v)}</span>` : ''}${po ? `<span class="amt in" title="Repasse">⇣ ${U.moneyShort(po)}</span>` : ''}</div>`; }).join('')}</div><div class="legend" style="margin-top:8px"><span>↗ previsão de liquidação</span><span>valor = liquidado no dia</span><span style="color:var(--ok)">⇣ repasse para a conta</span></div></div></section>
        <section class="panel"><header><h3>Histórico de repasses</h3></header><div id="r-po" style="margin-top:8px"></div></section>
      </div>`;
      Ch.bars(el.querySelector('#r-flow'), { labels: flowK.map((t) => U.dShort(t)), tips: flowK.map((t) => (t === U.sod(now) ? 'Hoje · ' : '') + U.dLong(t)), series: [{ name: 'Repasse', values: flowIn, color: 'var(--ok)' }, { name: 'Previsto', values: flowF, color: 'var(--accent)' }] }, { height: 220 });
      const t = K.table({ id: 'payouts', key: 'id', rows: [...d.payouts].reverse(), compact: true, pageSize: 10, cols: [
        { key: 'createdAt', label: 'Data', render: (x) => U.d(x.createdAt) }, { key: 'count', label: 'Transações', align: 'r' }, { key: 'amount', label: 'Valor', align: 'r', render: (x) => `<b>${U.money(x.amount)}</b>` }, { key: 'status', label: 'Status', render: () => '<span class="st ok">Transferido</span>' },
      ] });
      el.querySelector('#r-po').appendChild(t.el);
      el.querySelectorAll('[data-mo]').forEach((b) => b.onclick = () => { const n = new Date(m0); n.setMonth(n.getMonth() + +b.dataset.mo); rst.month = n.getTime(); FV.render(); });
    },
  };

  // ---------- reembolsos ----------
  FV.V.reembolsos = {
    render(el) {
      const p = FV.params();
      const d = S.get(), r = FV.period;
      const all = [...d.refunds].sort((a, b) => b.createdAt - a.createdAt);
      const reqs = all.filter((x) => x.status === 'solicitado');
      const done = all.filter((x) => x.status === 'concluido');
      const inP = done.filter((x) => F.inRange(x.createdAt, r));
      const reasons = Object.entries(U.groupBy(done, (x) => x.reason)).map(([k, v]) => ({ id: k, label: k, value: U.sum(v, (x) => x.amount), sub: v.length + 'x' })).sort((a, b) => b.value - a.value);
      el.innerHTML = `<div class="ph"><div><h1>Reembolsos</h1><p>${U.money(U.sum(inP, (x) => x.amount))} reembolsados em ${U.esc(FV.periodLabel().toLowerCase())} (${inP.length}). Registros demonstrativos: nenhuma ação executa estornos reais.</p></div><div class="acts"><button class="btn" id="rb-exp">${K.i('dl')}Exportar</button><button class="btn primary" id="rb-new">${K.i('plus')}Registrar reembolso</button></div></div>
      ${reqs.length ? `<section class="panel" style="border-color:var(--info)"><header><h3>Solicitações aguardando decisão <span class="tag" style="background:var(--info-soft);color:var(--info)">${reqs.length}</span></h3></header><div class="list-plain" style="margin-top:8px">${reqs.map((x) => `<div style="cursor:default;flex-wrap:wrap"><span class="avatar sm">${U.initials(S.customer(x.customerId).name)}</span><span style="flex:1 1 220px"><b style="font-weight:560">${U.esc(S.customer(x.customerId).name)}</b> · <button class="lnk mono" data-order="${x.orderId}">${x.orderId}</button><br><span class="muted" style="font-size:13px">${U.esc(x.reason)} · ${U.ago(x.createdAt)}</span></span><span class="num" style="font-weight:600">${U.money(x.amount)}</span><button class="btn sm" data-deny="${x.id}">Negar</button><button class="btn sm primary" data-appr="${x.id}">Analisar e registrar</button></div>`).join('')}</div></section>` : ''}
      <div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr);margin-top:14px">
        <section class="panel" id="rb-tbl"></section>
        <section class="panel"><header><h3>Motivos</h3><span class="sub">histórico</span></header><div class="pad">${reasons.length ? Ch.hbars(reasons, { color: 'var(--info)' }) : A.empty('Sem reembolsos', 'Nenhum reembolso registrado.')}</div></section>
      </div>`;
      const t = K.table({ id: 'refunds', key: 'id', rows: all, onRow: (id) => FV.V.openOrder(S.get().refunds.find((x) => x.id === id).orderId), cols: [
        { key: 'orderId', label: 'Pedido', render: (x) => `<span class="mono">${x.orderId}</span>` },
        { key: 'cli', label: 'Cliente', sort: (x) => S.customer(x.customerId).name, render: (x) => U.esc(S.customer(x.customerId).name) },
        { key: 'original', label: 'Valor original', align: 'r', render: (x) => U.money(x.original) },
        { key: 'amount', label: 'Reembolsado', align: 'r', render: (x) => `<b>${U.money(x.amount)}</b>` },
        { key: 'type', label: 'Tipo', render: (x) => x.type === 'total' ? 'Total' : 'Parcial' },
        { key: 'reason', label: 'Motivo', render: (x) => `<span style="font-size:13px">${U.esc(x.reason)}</span>` },
        { key: 'status', label: 'Status', render: (x) => `<span class="st ${{ concluido: 'ok', solicitado: 'info', negado: 'mute' }[x.status]}">${{ concluido: 'Registrado', solicitado: 'Solicitado', negado: 'Negado' }[x.status]}</span>` },
        { key: 'createdAt', label: 'Data', align: 'r', render: (x) => U.d(x.createdAt) },
      ] });
      el.querySelector('#rb-tbl').appendChild(t.el);
      el.querySelector('#rb-new').onclick = () => FV.V.refundDialog();
      el.querySelector('#rb-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'reembolsos', () => [{ label: 'Pedido', key: 'orderId' }, { label: 'Cliente', raw: (x) => S.customer(x.customerId).name }, { label: 'Valor original', raw: (x) => x.original.toFixed(2).replace('.', ','), xraw: (x) => x.original }, { label: 'Valor reembolsado', raw: (x) => x.amount.toFixed(2).replace('.', ','), xraw: (x) => x.amount }, { label: 'Tipo', key: 'type' }, { label: 'Motivo', key: 'reason' }, { label: 'Status', key: 'status' }, { label: 'Data', raw: (x) => U.dt(x.createdAt) }, { label: 'Histórico', raw: (x) => x.history.map((h) => U.dt(h.t) + ' ' + h.text).join(' | ') }], () => t.rows(), 'financeiro');
      el.addEventListener('click', async (e) => {
        const o = e.target.closest('[data-order]'); if (o) return FV.V.openOrder(o.dataset.order);
        const a = e.target.closest('[data-appr]'); if (a) { const rq = d.refunds.find((x) => x.id === a.dataset.appr); return FV.V.refundDialog(rq.orderId, rq); }
        const n = e.target.closest('[data-deny]'); if (n) { const why = await K.confirm({ title: 'Negar solicitação?', text: 'O cliente deverá ser informado pelo atendimento.', ok: 'Negar', danger: true, reason: 'Justificativa' }); if (why) { S.denyRefund(n.dataset.deny, why); K.toast('Solicitação negada'); } }
      });
      if (p && p.status === 'solicitado' && reqs.length) setTimeout(() => el.querySelector('[data-appr]')?.focus(), 80);
    },
  };

  FV.V.refundDialog = (orderId, req) => {
    const d = S.get();
    const eligible = d.orders.filter((o) => ['aprovado', 'parcial'].includes(o.fin)).slice(-200).reverse();
    K.modal({
      title: req ? 'Analisar solicitação de reembolso' : 'Registrar reembolso', width: 560,
      text: 'Registro demonstrativo: atualiza pedido, transação, saldos e relatórios. <b>Nenhum valor é estornado de fato.</b>',
      body: `<form id="rf" class="grid g2" style="gap:12px" novalidate>
        <div class="field span2"><label for="rf-o">Pedido</label><select class="inp" id="rf-o" name="o" ${orderId ? 'disabled' : ''}>${(orderId ? [S.order(orderId)] : eligible).map((o) => `<option value="${o.id}">${o.id} · ${U.esc(S.customer(o.customerId).name)} · ${U.money(o.total - (o.refunded || 0))} reembolsável</option>`).join('')}</select></div>
        <div class="field"><label for="rf-t">Tipo</label><select class="inp" id="rf-t" name="t"><option value="total">Total</option><option value="parcial">Parcial</option></select></div>
        <div class="field"><label for="rf-a">Valor</label><div class="inp-wrap"><span class="pre">R$</span><input class="inp num" id="rf-a" name="a" type="number" step="0.01" min="0.01"></div></div>
        <div class="field span2"><label for="rf-r">Motivo *</label><input class="inp" id="rf-r" name="r" value="${U.esc(req ? req.reason : '')}"></div>
        <label class="row span2" style="gap:8px;font-size:13.5px" id="rf-rs-w"><input type="checkbox" class="switch" id="rf-rs"> Devolver os produtos ao estoque</label>
        <div class="span2" id="rf-info"></div>
      </form>`,
      foot: `<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="rf-ok">Registrar reembolso</button>`,
      onMount: (m, L) => {
        const q = (s) => m.querySelector(s);
        const sync = () => {
          const o = S.order(orderId || q('#rf-o').value); if (!o) return;
          const max = U.cents(o.total - (o.refunded || 0));
          if (q('#rf-t').value === 'total') { q('#rf-a').value = max.toFixed(2); q('#rf-a').readOnly = true; } else q('#rf-a').readOnly = false;
          q('#rf-a').max = max;
          q('#rf-rs-w').style.display = o.hasProducts ? '' : 'none';
          const tx = S.tx(o.txId);
          q('#rf-info').innerHTML = `<dl class="kv" style="background:var(--surface-2);padding:10px 12px;border-radius:8px"><dt>Total do pedido</dt><dd>${U.money(o.total)}</dd><dt>Já reembolsado</dt><dd>${U.money(o.refunded || 0)}</dd><dt>Forma</dt><dd>${C.METHODS[o.method].label}</dd><dt>Situação do repasse</dt><dd>${tx.payoutId ? 'Já repassado — será compensado no próximo repasse' : 'Ainda não repassado — abatido do saldo'}</dd></dl>`;
        };
        if (!orderId) q('#rf-o').onchange = sync;
        q('#rf-t').onchange = sync; sync();
        q('#rf-ok').onclick = async () => {
          const f = q('#rf'), o = orderId || q('#rf-o').value, amt = +q('#rf-a').value, reason = q('#rf-r').value.trim();
          if (reason.length < 4) return K.formErr(f, 'r', 'Informe o motivo');
          if (!(amt > 0) || amt > +q('#rf-a').max + 0.001) return K.formErr(f, 'a', `Valor entre R$ 0,01 e ${U.money(+q('#rf-a').max)}`);
          if (!(await K.confirm({ title: `Confirmar reembolso de ${U.money(amt)}?`, text: `Pedido ${o}. Esta ação é registrada no histórico e não pode ser desfeita no protótipo.`, ok: 'Registrar' }))) return;
          try { S.registerRefund({ orderId: o, amount: amt, reason, restock: q('#rf-rs').checked, requestId: req && req.id }); L.close(); K.toast('Reembolso registrado (demonstrativo)'); } catch (e) { K.err(e); }
        };
      },
    });
  };
})();
