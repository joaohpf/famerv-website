/* Visão geral — o placar do período + atividade recente. */
(() => {
  const { U, K, S, F, A, Ch, C } = FV;
  const st = { metric: 'gross', compare: null, prevPeriod: null, kind: 'bar' };
  const METRICS = [['gross', 'Vendas (R$)'], ['net', 'Líquido', 1], ['prod', 'Produtos', 1], ['tick', 'Ingressos', 1], ['orders', 'Pedidos']];
  let chart = null;

  const fmtKey = (s) => (t) => s.hourly ? U.hm(t).slice(0, 2) + 'h' : U.dShort(t);

  FV.V['visao-geral'] = {
    render(el) {
      const r = FV.period, pr = F.prevRange(r), D = S.fin(), simple = FV.simple();
      if (st.compare == null || simple) st.compare = !simple;
      if (simple && !['gross', 'orders'].includes(st.metric)) st.metric = 'gross';
      const c = F.compute(D, r), p = F.compute(D, pr), bal = F.balances(D);
      const ser = F.series(D, r), pser = F.series(D, pr);
      const top = F.topProducts(D, r).slice(0, 6);
      const evr = Object.values(F.eventRevenue(D, r)).sort((a, b) => b.value - a.value).slice(0, 5);
      const bm = F.byMethod(D, r);
      const d = S.get();
      const lowList = d.products.filter((x) => x.status === 'publicado' && ['low', 'out'].includes(S.productLevel(x)));
      const dg = F.delta(c.gross, p.gross);
      const leaderEv = evr[0] && S.event(evr[0].id);
      const story = c.gross ? `${dg == null ? 'Primeiras vendas registradas neste período' : `Vendemos ${dg >= 0 ? `${U.pct(dg, 0)} a mais` : `${U.pct(-dg, 0)} a menos`} que no período anterior`}${top[0] ? `. Campeão de vendas: ${S.product(top[0].id).name}` : ''}${leaderEv ? `. Evento que mais vendeu: ${leaderEv.name}` : ''}.` : 'Nenhuma venda confirmada neste período.';
      const toSep = d.orders.filter((o) => o.hasProducts && ['aprovado', 'parcial'].includes(o.fin) && ['recebido', 'separacao'].includes(o.ful));
      const awaiting = d.orders.filter((o) => o.fin === 'aguardando');
      const reqs = d.refunds.filter((x) => x.status === 'solicitado');
      const deco = [
        ['Líquido', c.net, 'var(--c1)', 'financeiro'], ['Taxas', c.fees, 'var(--c4)', 'transacoes'], ['Comissão', c.comm, 'var(--c5)', 'transacoes'], ['Reembolsos', c.refunds, 'var(--bad)', 'reembolsos'],
      ];
      const decoTot = U.sum(deco, (x) => Math.max(0, x[1])) || 1;

      const upHTML = `<section class="panel"><header><h3>Próximos eventos</h3><button class="lnk" data-go="eventos" style="font-size:13px">Agenda →</button></header><div class="list-plain" style="margin-top:8px">${d.events.filter((e) => e.date > Date.now() && e.status !== 'rascunho').sort((a, b) => a.date - b.date).slice(0, 4).map((e) => { const es = S.eventStats(e.id); return `<a data-go="evento-${e.id}" tabindex="0" role="button"><span style="text-align:center;min-width:40px;line-height:1"><b class="mid" style="font-size:22px">${new Date(e.date).getDate()}</b><br><small class="muted">${U.MES[new Date(e.date).getMonth()]}</small></span><span style="flex:1;overflow:hidden"><b style="font-weight:560">${U.esc(e.name)}</b><br><span class="muted" style="font-size:12.5px">${U.until(e.date)} · ${es.sold}/${e.capacity} vendidos</span><div class="meter" style="margin-top:6px;height:4px"><i style="width:${Math.min(100, es.sold / e.capacity * 100)}%"></i></div></span></a>`; }).join('') || A.empty('Sem eventos futuros', 'Cadastre um evento para vê-lo aqui.')}</div></section>`;
      el.innerHTML = `
      <div class="ph"><div><h1>Resumo</h1><p>${U.esc(story)}</p></div><div class="acts"><button class="btn adv" id="ov-export">${K.i('dl')}Exportar resumo</button><button class="btn primary" id="ov-sale">${K.i('plus')}Registrar venda</button></div></div>
      <section class="board" aria-label="Placar do período">
        <div class="main-c">
          <div class="scoreline">
            <button class="lnk" data-go="financeiro" style="text-align:left;color:inherit"><div class="lbl">Total vendido · ${U.esc(FV.periodLabel().toLowerCase())} ${K.delta(dg)}</div><div class="big" id="ov-gross" data-v="0">${U.money(c.gross)}</div></button>
            <button class="lnk" data-go="financeiro" style="text-align:left;color:inherit"><div class="lbl">Ficou para a atlética ${K.delta(F.delta(c.net, p.net))}</div><div class="mid">${U.money(c.net)}</div><div class="help">já sem taxas e reembolsos</div></button>
            <button class="lnk" data-go="financeiro" style="text-align:left;color:inherit"><div class="lbl">Lucro estimado ${K.delta(F.delta(c.margin, p.margin))}</div><div class="mid">${U.money(c.margin)}</div><div class="help">descontando o custo dos produtos</div></button>
          </div>
          <div class="adv">
            <div class="decomp" role="img" aria-label="Composição do faturamento bruto">${deco.map(([l, v, col, go]) => `<div data-go="${go}" style="flex-grow:${Math.max(0, v) / decoTot};background:${col}" title="${l}: ${U.money(v)}">${v / decoTot > .1 ? l : ''}</div>`).join('')}</div>
            <div class="decomp-l" style="margin-top:8px">${deco.map(([l, v, col]) => `<span><i class="sw" style="background:${col};border-radius:2px;width:10px;height:10px;margin-right:6px"></i>${l} <b>${U.money(v)}</b></span>`).join('')}</div>
          </div>
          <div class="ch-ctrl" style="margin-top:6px">
            <div class="row" style="gap:8px"><div class="seg" id="ov-kind"><button data-k="bar" class="${st.kind === 'bar' ? 'on' : ''}">Barras</button><button data-k="line" class="${st.kind === 'line' ? 'on' : ''}">Linha</button></div><div class="seg" id="ov-metric">${METRICS.map(([k, l, adv]) => `<button data-m="${k}" class="${st.metric === k ? 'on' : ''} ${adv ? 'adv' : ''}">${l}</button>`).join('')}</div></div>
            <div class="row adv" style="gap:12px"><label class="row" style="gap:8px;font-size:13px;color:var(--muted)"><input type="checkbox" class="switch" id="ov-cmp" ${st.compare ? 'checked' : ''}> Comparar com período anterior</label>${st.prevPeriod ? `<button class="btn sm" id="ov-unzoom">${K.i('undo')}Desfazer zoom</button>` : `<span class="faint" style="font-size:12px">${st.kind === 'line' ? 'Arraste no gráfico para aproximar' : ''}</span>`}</div>
          </div>
          <div id="ov-chart"></div>
          <div class="legend" id="ov-leg"></div>
        </div>
        <div class="side-c">
          <div class="money-flow">
            <div class="row between"><b style="font-size:14px">Dinheiro da atlética</b><button class="lnk" data-go="${simple ? 'financeiro' : 'recebimentos'}" style="font-size:13px">Ver detalhes →</button></div>
            ${[['Ainda vai cair', bal.pending, 'var(--accent)', 'Vendas pagas que a maquininha/Pix ainda vai liberar'], ['Pronto para transferir', bal.available, 'var(--c1)', 'Já liberado, entra na conta na próxima segunda'], ['Já está na conta', bal.transferred, 'var(--ok)', 'Total transferido para a conta da atlética']].map(([l, v, col, s]) => `<div class="mf-row" data-go="${simple ? 'financeiro' : 'recebimentos'}" tabindex="0" role="button"><span class="dt" style="background:${col}"></span><span>${l}</span><span class="v">${U.money(v)}</span><p>${s}</p></div>`).join('')}
            <div class="stack100" aria-hidden="true"><i style="flex-grow:${bal.pending};background:var(--accent)"></i><i style="flex-grow:${bal.available};background:var(--c1)"></i><i style="flex-grow:${bal.transferred};background:var(--ok)"></i></div>
            <p class="faint adv" style="margin:0;font-size:12px">Saldos independem do período selecionado e seguem as regras de liquidação demonstrativas.</p>
          </div>
          <hr class="rule">
          <div style="padding:14px 18px 6px"><b style="font-size:14px">O que precisa de atenção</b></div>
          <div class="list-plain" id="ov-attn">
            ${[[toSep.length, 'pedidos pagos esperando entrega', 'pedidos', { ful: ['recebido', 'separacao'], fin: ['aprovado', 'parcial'] }, 'cart', 'warn'], [awaiting.length, 'pedidos esperando o cliente pagar', 'pedidos', { fin: ['aguardando'] }, 'wallet', 'mute'], [lowList.length, 'produtos acabando ou esgotados', 'estoque', { level: 'alert' }, 'box', 'bad'], [reqs.length, 'pedidos de reembolso para responder', 'reembolsos', { status: 'solicitado' }, 'undo', 'info']].map(([n, l, go, prm, ic, tone]) => `<a data-go="${go}" data-p='${JSON.stringify(prm)}' tabindex="0" role="button"><span class="mid" style="min-width:42px;color:${n ? `var(--${tone === 'mute' ? 'ink' : tone})` : 'var(--faint)'}">${n}</span><span style="flex:1;font-size:13.5px">${l}</span>${K.i('right')}</a>`).join('')}
          </div>
        </div>
      </section>

      <div class="grid g3" style="margin-top:14px">
        <section class="panel"><header><h3>De onde vem o dinheiro</h3></header><div class="pad" id="pie-src"></div></section>
        <section class="panel"><header><h3>Como os clientes pagam</h3></header><div class="pad" id="pie-pay"></div></section>
        <section class="panel"><header><h3>Vendas por categoria</h3></header><div class="pad" id="pie-cat"></div></section>
      </div>

      <div class="panel adv" style="margin-top:14px"><div class="strip" id="ov-strip">
        ${[
          ['Pedidos', U.n(c.orders), F.delta(c.orders, p.orders), ser.orders, 'pedidos', {}],
          ['Produtos vendidos', U.n(c.units), F.delta(c.units, p.units), ser.prod, 'pedidos', { kind: 'product', fin: ['aprovado', 'parcial', 'reembolsado'] }],
          ['Ingressos vendidos', U.n(c.tickets), F.delta(c.tickets, p.tickets), ser.tick, 'ingressos', {}],
          ['Ticket médio', U.money(c.avg), F.delta(c.avg, p.avg), null, 'pedidos', { fin: ['aprovado'] }],
          ['Taxas de processamento', U.money(c.fees), F.delta(c.fees, p.fees), null, 'transacoes', {}, true],
          ['Comissão da plataforma', U.money(c.comm), F.delta(c.comm, p.comm), null, 'transacoes', {}, true],
          ['Reembolsos', U.money(c.refunds), F.delta(c.refunds, p.refunds), null, 'reembolsos', {}, true],
          ['Cancelamentos', U.n(c.cancelled), F.delta(c.cancelled, p.cancelled), null, 'pedidos', { fin: ['cancelado', 'recusado'] }, true],
          ['Valores pendentes', U.money(bal.pending), null, null, 'recebimentos', {}],
          ['Estoque baixo', U.n(lowList.length) + ' produtos', null, null, 'estoque', { level: 'alert' }],
        ].map(([l, v, dl, sp, go, prm, inv]) => `<button data-go="${go}" data-p='${JSON.stringify(prm)}'><span class="l">${l}</span><span class="v">${v}</span><span class="s">${go === 'recebimentos' || l === 'Estoque baixo' ? '<span class="delta na">posição atual</span>' : K.delta(dl, inv)}${sp ? Ch.spark(sp, 'var(--brand)') : ''}</span></button>`).join('')}
      </div></div>

      <div class="grid g2" style="margin-top:14px">
        ${simple ? upHTML : ''}<section class="panel"><header><h3>Mais vendidos</h3><button class="lnk" data-go="produtos" style="font-size:13px">Catálogo →</button></header><div class="pad" id="ov-top">${top.length ? Ch.hbars(top.map((x) => { const pp = S.product(x.id); return { id: x.id, label: pp.name, value: x.value, sub: `${x.qty} un.`, lead: `<span class="thumb" style="width:26px;height:26px">${A.product(pp)}</span>` }; })) : A.empty('Sem vendas de produtos', 'Nenhum produto vendido no período.')}</div></section>
        <section class="panel adv"><header><h3>Eventos com maior arrecadação</h3><button class="lnk" data-go="eventos" style="font-size:13px">Eventos →</button></header><div class="pad" id="ov-ev">${evr.length ? Ch.hbars(evr.map((x) => { const e = S.event(x.id), es = S.eventStats(x.id); return { id: x.id, label: e.name, value: x.value, sub: `${Math.round(es.sold / e.capacity * 100)}% ocupação`, color: 'var(--c2)' }; })) : A.empty('Sem ingressos vendidos', 'Nenhum ingresso aprovado no período.')}</div></section>
        
      </div>

      <div class="grid g2 adv" style="margin-top:14px">
        <section class="panel"><header><h3>Produtos × ingressos</h3><div class="legend"><span><i style="background:var(--c1)"></i>Produtos</span><span><i style="background:var(--c2)"></i>Ingressos</span></div></header><div class="pad"><div id="ov-mix"></div></div></section>
        <section class="panel"><header><h3>Quando os pedidos acontecem</h3><span class="sub">pedidos por dia e hora · período</span></header><div class="pad" id="ov-heat"></div></section>
      </div>

      <div class="grid ${simple ? 'g2' : 'g3'}" style="margin-top:14px">
        <section class="panel"><header><h3>Pedidos recentes</h3><button class="lnk" data-go="pedidos" style="font-size:13px">Todos →</button></header><div class="list-plain" style="margin-top:8px" id="ov-recent">${d.orders.slice(-6).reverse().map((o) => `<a data-order="${o.id}" tabindex="0" role="button"><span class="avatar sm">${U.initials(S.customer(o.customerId).name)}</span><span style="flex:1;overflow:hidden"><b class="mono" style="font-weight:550">${o.id}</b> <span class="muted">· ${U.ago(o.createdAt)}</span><br><span style="font-size:12.5px">${K.fin(o.fin)}</span></span><span class="num nowrap">${U.money(o.total)}</span></a>`).join('')}</div></section>
        ${upHTML.replace('class="panel"', 'class="panel adv"')}
        <section class="panel"><header><h3>Produtos acabando</h3><button class="lnk" data-go="estoque" style="font-size:13px">Estoque →</button></header><div class="list-plain" style="margin-top:8px">${lowList.slice(0, 6).map((pp) => { const s = S.stockOf(pp.id); const lv = S.productLevel(pp); return `<a data-product="${pp.id}" tabindex="0" role="button"><span class="thumb">${A.product(pp)}</span><span style="flex:1;overflow:hidden"><b style="font-weight:550">${U.esc(pp.name)}</b><br><span class="st ${lv === 'out' ? 'bad' : 'warn'}" style="font-size:12.5px">${lv === 'out' ? 'Esgotado' : `${s.vs.filter((v) => FV.I.available(v) <= (pp.min ?? d.settings.lowStock)).length} variações baixas`}</span></span><span class="num muted">${s.avail} un.</span></a>`; }).join('') || A.empty('Estoque saudável', 'Nenhum produto abaixo do mínimo.')}</div></section>
      </div>

      <section class="panel adv" style="margin-top:14px"><header><h3>Atividades administrativas recentes</h3><button class="lnk" data-go="historico" style="font-size:13px">Histórico completo →</button></header><div class="pad"><ul class="tl" style="columns:2 320px;column-gap:28px">${d.audit.slice(0, 8).map((a) => `<li class="note" style="break-inside:avoid">${U.esc(a.text)}<small>${U.esc(a.who)} · ${U.ago(a.t)}</small></li>`).join('')}</ul></div></section>`;

      // gráfico principal: barras (padrão) ou linha
      const host = el.querySelector('#ov-chart');
      const brush = (i0, i1) => { if (ser.hourly) return; st.prevPeriod = FV.period; FV.setPeriod(FV.mkRange('custom', ser.keys[i0], ser.keys[i1])); };
      const setChart = () => {
        const m = st.metric, isCount = m === 'orders';
        const fmtV = isCount ? (v) => U.n(v) + ' pedidos' : U.money, fmtY = isCount ? (v) => U.n(v) : U.moneyShort;
        const prevVals = pser[m].slice(0, ser.keys.length); while (prevVals.length < ser.keys.length) prevVals.push(0);
        const tipTitle = (t) => ser.hourly ? `${U.dMon(t)} · ${U.hm(t)}` : `${U.SEM[new Date(t).getDay()]}, ${U.dLong(t)}`;
        chart && chart.destroy(); chart = null;
        if (st.kind === 'bar') {
          const mx = Math.max(...ser[m]);
          Ch.bars(host, { labels: ser.keys.map(fmtKey(ser)), tips: ser.keys.map(tipTitle), series: [{ name: METRICS.find((x) => x[0] === m)[1], values: ser[m], color: 'var(--c1)', colorAt: (i) => ser[m][i] === mx && mx > 0 ? 'var(--c2)' : 'var(--c1)', fmt: fmtV }] }, { height: 290, fmtY, gap: .7 });
        } else {
          chart = Ch.line(host, { height: 290, animate: true, fmtY, onBrush: brush, label: 'Evolução das vendas no período' });
          const series = [{ name: METRICS.find((x) => x[0] === m)[1] + ' · atual', values: ser[m], color: 'var(--c1)', area: true, width: 2.2, fmt: fmtV }];
          if (st.compare) series.push({ name: 'Período anterior', values: prevVals, color: 'var(--faint)', dash: true, fmt: fmtV });
          chart.set({ keys: ser.keys, series, fmtX: fmtKey(ser), tipTitle, tipExtra: st.compare ? (i) => { const dd = F.delta(ser[m][i], prevVals[i]); return `<div class="r" style="margin-top:4px;opacity:.8"><span>Variação</span><span>${dd == null ? 'sem base' : U.signedPct(dd)}</span></div>`; } : null });
        }
        const best = ser[m].indexOf(Math.max(...ser[m]));
        el.querySelector('#ov-leg').innerHTML = `<span><i style="background:var(--c1)"></i>${U.esc(FV.periodLabel())}</span>${st.kind === 'bar' && best >= 0 && ser[m][best] > 0 ? `<span><i style="background:var(--c2)"></i>Melhor ${ser.hourly ? 'horário' : 'dia'}: ${ser.hourly ? U.hm(ser.keys[best]) : U.dShort(ser.keys[best])}</span>` : ''}${st.kind === 'line' && st.compare ? `<span><i class="dash"></i>${U.d(pr.from)} – ${U.d(pr.to)}</span>` : ''}<span style="margin-left:auto">Total: <b style="color:var(--ink)">${isCount ? U.n(U.sum(ser[m])) + ' pedidos' : U.money(U.sum(ser[m]))}</b></span>`;
      };
      setChart();
      K.seg(el.querySelector('#ov-metric')); K.seg(el.querySelector('#ov-kind'));
      el.querySelector('#ov-metric').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.metric = b.dataset.m; setChart(); });
      el.querySelector('#ov-kind').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.kind = b.dataset.k; setChart(); });
      el.querySelector('#ov-cmp').onchange = (e) => { st.compare = e.target.checked; setChart(); };
      const uz = el.querySelector('#ov-unzoom'); if (uz) uz.onclick = () => { const p0 = st.prevPeriod; st.prevPeriod = null; FV.setPeriod(p0); };

      // pizzas
      const PCOL = { pix: 'var(--c3)', credito: 'var(--c1)', debito: 'var(--c5)', boleto: 'var(--c2)' };
      Ch.pie(el.querySelector('#pie-src'), [{ label: 'Produtos da loja', value: c.prod, color: 'var(--c1)', id: 'product' }, { label: 'Ingressos de eventos', value: c.tick, color: 'var(--c2)', id: 'ticket' }], { center: 'vendido', centerValue: U.moneyShort(c.gross), onClick: (x) => FV.go(x.id === 'ticket' ? 'eventos' : 'produtos') });
      Ch.pie(el.querySelector('#pie-pay'), Object.entries(bm).map(([k, v]) => ({ id: k, label: C.METHODS[k].label, value: v.value, color: PCOL[k] })), { center: 'pedidos pagos', centerValue: U.n(c.paidOrders), onClick: (x) => FV.go('transacoes', { method: x.id }) });
      const catM = {}; F.topProducts(D, r).forEach((x) => { const cid = S.product(x.id).categoryId; catM[cid] = (catM[cid] || 0) + x.value; });
      const CC = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', '#5A6B8C'];
      Ch.pie(el.querySelector('#pie-cat'), Object.entries(catM).sort((a, b) => b[1] - a[1]).map(([id, v], i) => ({ id, label: S.cat(id)?.name || '—', value: v, color: CC[i % CC.length] })), { center: 'em produtos', centerValue: U.moneyShort(c.prod), onClick: (x) => FV.go('produtos', { cat: x.id, status: 'all', q: '', coll: '', level: '' }) });
      U.tween(el.querySelector('#ov-gross'), c.gross, U.money, 800);

      // mix produtos × ingressos (agrupado por semana se período longo)
      const days = ser.keys.length, bucket = days > 45 ? 7 : days > 14 ? 3 : 1;
      const lab = [], tips = [], vp = [], vt = [];
      for (let i = 0; i < days; i += bucket) {
        const j = Math.min(days, i + bucket);
        lab.push(ser.hourly ? U.hm(ser.keys[i]).slice(0, 2) + 'h' : U.dShort(ser.keys[i]));
        tips.push(ser.hourly ? U.hm(ser.keys[i]) : bucket > 1 ? `${U.dShort(ser.keys[i])} – ${U.dShort(ser.keys[j - 1])}` : U.dLong(ser.keys[i]));
        vp.push(U.sum(ser.prod.slice(i, j))); vt.push(U.sum(ser.tick.slice(i, j)));
      }
      Ch.bars(el.querySelector('#ov-mix'), { labels: lab, tips, series: [{ name: 'Produtos', values: vp, color: 'var(--c1)' }, { name: 'Ingressos', values: vt, color: 'var(--c2)' }] }, { height: 230 });

      // heatmap
      const grid = Array.from({ length: 7 }, () => Array(24).fill(0));
      d.orders.forEach((o) => { if (F.inRange(o.createdAt, r)) { const x = new Date(o.createdAt); grid[x.getDay()][x.getHours()]++; } });
      const peak = grid.flatMap((row, di) => row.map((v, h) => [v, di, h])).sort((a, b) => b[0] - a[0])[0];
      el.querySelector('#ov-heat').innerHTML = Ch.heat(grid, (v) => v + ' pedidos') + (peak && peak[0] ? `<p class="muted" style="margin:12px 0 0;font-size:13px">Pico: <b style="color:var(--ink)">${U.SEM[peak[1]]} às ${peak[2]}h</b> (${peak[0]} pedidos). Bom horário para lançamentos e avisos de lote.</p>` : '');

      // navegação contextual
      el.addEventListener('click', (e) => {
        const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); FV.go(g.dataset.go, g.dataset.p ? JSON.parse(g.dataset.p) : null); return; }
        const o = e.target.closest('[data-order]'); if (o) { FV.V.openOrder(o.dataset.order, o); return; }
        const pd = e.target.closest('[data-product]'); if (pd) { FV.V.openProduct(pd.dataset.product); return; }
        const m = e.target.closest('[data-method]'); if (m) { FV.go('transacoes', { method: m.dataset.method }); return; }
        const tr = e.target.closest('#ov-top .row'); if (tr) { FV.V.openProduct(tr.dataset.id); return; }
        const ev = e.target.closest('#ov-ev .row'); if (ev) { FV.go('evento-' + ev.dataset.id); }
      });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[role=button]')) e.target.click(); });
      el.querySelector('#ov-sale').onclick = () => FV.V.newSale();
      el.querySelector('#ov-export').onclick = (e) => K.exportMenu(e.currentTarget, 'resumo-' + r.key,
        () => [{ label: 'Indicador', key: 'k' }, { label: 'Período atual', key: 'a', xraw: (x) => x.a }, { label: 'Período anterior', key: 'b', xraw: (x) => x.b }, { label: 'Variação', key: 'd' }],
        () => [['Faturamento bruto', c.gross, p.gross], ['Faturamento líquido', c.net, p.net], ['Receita de produtos', c.prod, p.prod], ['Receita de ingressos', c.tick, p.tick], ['Taxas de processamento', c.fees, p.fees], ['Comissão da plataforma', c.comm, p.comm], ['Reembolsos', c.refunds, p.refunds], ['Custo dos produtos', c.cogs, p.cogs], ['Margem estimada', c.margin, p.margin], ['Pedidos', c.orders, p.orders], ['Produtos vendidos', c.units, p.units], ['Ingressos vendidos', c.tickets, p.tickets], ['Ticket médio', c.avg, p.avg]].map(([k, a, b]) => ({ k, a: U.cents(a), b: U.cents(b), d: F.delta(a, b) == null ? 'sem base' : U.signedPct(F.delta(a, b)) })), 'visao-geral');
    },
  };

  /* Atividade recente: linha do tempo unificada */
  FV.V.atividade = {
    render(el) {
      const d = S.get(); const ev = [];
      d.orders.slice(-80).forEach((o) => o.history.forEach((h) => ev.push({ t: h.t, kind: h.type === 'ful' ? 'ful' : h.text.includes('recus') || h.text.includes('xpir') ? 'bad' : h.text.includes('aprovado') ? 'ok' : 'fin', text: `${o.id} — ${h.text}`, who: h.by, order: o.id })));
      d.audit.forEach((a) => ev.push({ t: a.t, kind: 'note', text: a.text, who: a.who }));
      d.movements.slice(-60).forEach((m) => ev.push({ t: m.t, kind: 'ful', text: `${C.MOVES[m.type].label}: ${m.qty} un. · ${d.variants[m.variantId] ? d.variants[m.variantId].sku : m.variantId}`, who: m.by }));
      d.tickets.filter((t) => t.usedAt && t.usedAt > Date.now() - 60 * U.DAY).slice(-40).forEach((t) => ev.push({ t: t.usedAt, kind: 'ok', text: `Check-in ${t.code} · ${S.event(t.eventId).name}`, who: t.log.length ? t.log[t.log.length - 1].by : '' }));
      ev.sort((a, b) => b.t - a.t);
      let f = 'all';
      el.innerHTML = `<div class="ph"><div><h1>Atividade recente</h1><p>Linha do tempo unificada de pedidos, pagamentos, estoque, check-ins e ações da equipe.</p></div></div>
      <section class="panel"><div class="toolbar"><div class="seg" id="af">${[['all', 'Tudo'], ['fin', 'Financeiro'], ['ful', 'Operação'], ['note', 'Equipe']].map(([k, l]) => `<button data-f="${k}" class="${k === 'all' ? 'on' : ''}">${l}</button>`).join('')}</div></div><div class="pad" id="alist"></div></section>`;
      const draw = () => {
        const list = ev.filter((x) => f === 'all' || x.kind === f || (f === 'fin' && ['ok', 'bad'].includes(x.kind))).slice(0, 120);
        const byDay = U.groupBy(list, (x) => U.sod(x.t));
        el.querySelector('#alist').innerHTML = Object.entries(byDay).map(([dday, xs]) => `<h4 style="margin:12px 0 10px;font-size:13px;color:var(--muted);font-weight:550">${U.sod(Date.now()) == dday ? 'Hoje' : U.SEM[new Date(+dday).getDay()] + ', ' + U.dLong(+dday)}</h4><ul class="tl">${xs.map((x) => `<li class="${x.kind}">${x.order ? `<a class="lnk" href="#" data-order="${x.order}">${U.esc(x.text)}</a>` : U.esc(x.text)}<small>${U.hm(x.t)} · ${U.esc(x.who || '')}</small></li>`).join('')}</ul>`).join('');
      };
      draw(); K.seg(el.querySelector('#af'));
      el.querySelector('#af').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { f = b.dataset.f; draw(); } });
      el.addEventListener('click', (e) => { const o = e.target.closest('[data-order]'); if (o) { e.preventDefault(); FV.V.openOrder(o.dataset.order); } });
    },
  };
})();
