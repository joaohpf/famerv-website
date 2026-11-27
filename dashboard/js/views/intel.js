/* Relatórios (report builder com exportação real) e análises conectadas. */
(() => {
  const { U, K, S, F, A, C, Ch } = FV;
  const money = (k, label) => ({ key: k, label, money: true });
  const num = (k, label) => ({ key: k, label });

  const paidIn = (r) => S.get().orders.filter((o) => o.approvedAt && F.isPaid(o) && F.inRange(o.approvedAt, r));
  const prodLines = (r, flt) => { const out = []; for (const o of paidIn(r)) for (const it of F.itemShare(o)) if (it.kind === 'product') { const p = S.product(it.productId); if (flt.cat && p.categoryId !== flt.cat) continue; if (flt.product && p.id !== flt.product) continue; out.push({ o, it, p }); } return out; };

  const REPORTS = {
    'vendas-periodo': { label: 'Vendas por período', group: 'Vendas', chart: 'line', run: (r) => { const s = F.series(S.fin(), r); return { cols: [{ key: 'd', label: s.hourly ? 'Hora' : 'Dia' }, num('orders', 'Pedidos'), money('gross', 'Bruto'), money('net', 'Líquido'), money('prod', 'Produtos'), money('tick', 'Ingressos')], rows: s.keys.map((k, i) => ({ d: s.hourly ? U.hm(k) : U.d(k), orders: s.orders[i], gross: s.gross[i], net: s.net[i], prod: s.prod[i], tick: s.tick[i] })), label: 'd', value: 'gross' }; } },
    faturamento: { label: 'Faturamento', group: 'Financeiro', chart: 'bar', run: (r) => { const c = F.compute(S.fin(), r); return { cols: [{ key: 'k', label: 'Componente' }, money('v', 'Valor')], rows: [['Faturamento bruto', c.gross], ['Reembolsos', -c.refunds], ['Taxas de processamento', -c.fees], ['Comissão da plataforma', -c.comm], ['Faturamento líquido', c.net], ['Custo dos produtos', -c.cogs], ['Margem estimada', c.margin]].map(([k, v]) => ({ k, v })), label: 'k', value: 'v' }; } },
    'por-produto': { label: 'Vendas por produto', group: 'Vendas', chart: 'bar', filters: ['cat'], run: (r, f) => { const m = {}; prodLines(r, f).forEach(({ it, p }) => { const x = (m[p.id] = m[p.id] || { n: p.name, sku: p.sku, q: 0, v: 0, c: 0 }); x.q += it.qty; x.v += it.value; x.c += it.qty * (it.unitCost || 0); }); return { cols: [{ key: 'n', label: 'Produto' }, { key: 'sku', label: 'SKU' }, num('q', 'Unidades'), money('v', 'Receita'), money('c', 'Custo'), money('mg', 'Margem bruta')], rows: Object.values(m).map((x) => ({ ...x, mg: x.v - x.c })).sort((a, b) => b.v - a.v), label: 'n', value: 'v' }; } },
    'por-categoria': { label: 'Vendas por categoria', group: 'Vendas', chart: 'bar', run: (r) => { const m = {}; prodLines(r, {}).forEach(({ it, p }) => { const x = (m[p.categoryId] = m[p.categoryId] || { n: S.cat(p.categoryId)?.name || '—', q: 0, v: 0 }); x.q += it.qty; x.v += it.value; }); return { cols: [{ key: 'n', label: 'Categoria' }, num('q', 'Unidades'), money('v', 'Receita')], rows: Object.values(m).sort((a, b) => b.v - a.v), label: 'n', value: 'v' }; } },
    'por-tamanho': { label: 'Vendas por tamanho', group: 'Vendas', chart: 'bar', filters: ['cat', 'product'], run: (r, f) => { const m = {}; prodLines(r, f).forEach(({ it }) => { const x = (m[it.size] = m[it.size] || { n: it.size === 'U' ? 'Único' : it.size, q: 0, v: 0 }); x.q += it.qty; x.v += it.value; }); const order = [...C.SIZES, 'Único']; return { cols: [{ key: 'n', label: 'Tamanho' }, num('q', 'Unidades'), money('v', 'Receita')], rows: Object.values(m).sort((a, b) => order.indexOf(a.n) - order.indexOf(b.n)), label: 'n', value: 'q' }; } },
    'por-evento': { label: 'Vendas por evento', group: 'Eventos', chart: 'bar', run: (r) => { const ev = F.eventRevenue(S.fin(), r); return { cols: [{ key: 'n', label: 'Evento' }, { key: 'd', label: 'Data' }, num('q', 'Ingressos'), money('v', 'Receita'), { key: 'o', label: 'Ocupação total' }], rows: Object.values(ev).map((x) => { const e = S.event(x.id), es = S.eventStats(x.id); return { n: e.name, d: U.d(e.date), q: x.qty, v: x.value, o: U.pct(es.sold / e.capacity, 0) }; }).sort((a, b) => b.v - a.v), label: 'n', value: 'v' }; } },
    'por-lote': { label: 'Vendas por lote', group: 'Eventos', chart: 'bar', filters: ['event'], run: (r, f) => ({ cols: [{ key: 'n', label: 'Lote' }, { key: 'e', label: 'Evento' }, money('p', 'Preço'), num('s', 'Vendidos'), num('q', 'Disponibilizados'), money('v', 'Receita bruta')], rows: S.get().lots.filter((l) => !f.event || l.eventId === f.event).map((l) => ({ n: `${S.type(l.typeId)?.name || ''} · ${l.name}`, e: S.event(l.eventId).name, p: l.price, s: l.sold, q: l.qty, v: l.sold * l.price })).sort((a, b) => b.v - a.v), label: 'n', value: 's', note: 'Lotes refletem a posição atual (sem recorte de período).' }) },
    pagamentos: { label: 'Formas de pagamento', group: 'Financeiro', chart: 'bar', run: (r) => { const m = F.byMethod(S.fin(), r); return { cols: [{ key: 'n', label: 'Forma' }, num('c', 'Pedidos'), money('v', 'Valor'), money('f', 'Taxas')], rows: Object.entries(m).map(([k, v]) => ({ n: C.METHODS[k].label, c: v.count, v: v.value, f: v.fee })), label: 'n', value: 'v' }; } },
    desempenho: { label: 'Desempenho financeiro mensal', group: 'Financeiro', chart: 'bar', run: () => { const rows = []; for (let i = 5; i >= 0; i--) { const x = new Date(); x.setDate(1); x.setHours(0, 0, 0, 0); x.setMonth(x.getMonth() - i); const a = x.getTime(); x.setMonth(x.getMonth() + 1); const c = F.compute(S.fin(), { from: a, to: Math.min(Date.now(), x.getTime() - 1) }); rows.push({ n: U.MESF[new Date(a).getMonth()] + '/' + new Date(a).getFullYear(), g: c.gross, nt: c.net, mg: c.margin, o: c.paidOrders }); } return { cols: [{ key: 'n', label: 'Mês' }, num('o', 'Pedidos aprovados'), money('g', 'Bruto'), money('nt', 'Líquido'), money('mg', 'Margem estimada')], rows, label: 'n', value: 'g', note: 'Últimos 6 meses, independente do período.' }; } },
    estoque: { label: 'Posição de estoque', group: 'Estoque', chart: 'bar', filters: ['cat'], run: (r, f) => ({ cols: [{ key: 'n', label: 'Produto' }, num('oh', 'Em estoque'), num('rs', 'Reservado'), num('av', 'Disponível'), money('vc', 'Valor a custo')], rows: S.get().products.filter((p) => p.status !== 'arquivado' && (!f.cat || p.categoryId === f.cat)).map((p) => { const s = S.stockOf(p.id); return { n: p.name, oh: s.onHand, rs: s.reserved, av: s.avail, vc: s.onHand * p.cost }; }).sort((a, b) => b.vc - a.vc), label: 'n', value: 'av', note: 'Posição atual.' }) },
    margem: { label: 'Margem comercial por produto', group: 'Financeiro', chart: 'bar', filters: ['cat'], run: (r, f) => { const m = {}; prodLines(r, f).forEach(({ it, p }) => { const x = (m[p.id] = m[p.id] || { n: p.name, v: 0, c: 0 }); x.v += it.value; x.c += it.qty * (it.unitCost || 0); }); return { cols: [{ key: 'n', label: 'Produto' }, money('v', 'Receita'), money('c', 'Custo'), money('mg', 'Margem'), { key: 'pc', label: 'Margem %' }], rows: Object.values(m).map((x) => ({ ...x, mg: x.v - x.c, pc: U.pct((x.v - x.c) / x.v, 1) })).sort((a, b) => b.mg - a.mg), label: 'n', value: 'mg' }; } },
    recorrentes: { label: 'Clientes recorrentes', group: 'Clientes', chart: 'bar', run: (r) => { const m = U.groupBy(paidIn(r), (o) => o.customerId); return { cols: [{ key: 'n', label: 'Cliente' }, num('c', 'Pedidos no período'), money('v', 'Gasto no período'), { key: 'l', label: 'Última compra' }], rows: Object.entries(m).filter(([, os]) => os.length >= 2).map(([cid, os]) => ({ n: S.customer(cid).name, c: os.length, v: U.sum(os, (o) => o.total), l: U.d(Math.max(...os.map((o) => o.createdAt))) })).sort((a, b) => b.c - a.c || b.v - a.v), label: 'n', value: 'c' }; } },
    'mais-vendidos': { label: 'Produtos mais vendidos', group: 'Vendas', chart: 'bar', run: (r) => ({ cols: [{ key: 'n', label: 'Produto' }, num('q', 'Unidades'), money('v', 'Receita')], rows: F.topProducts(S.fin(), r).slice(0, 10).map((x) => ({ n: S.product(x.id).name, q: x.qty, v: x.value })), label: 'n', value: 'q' }) },
    'baixo-desempenho': { label: 'Produtos com baixo desempenho', group: 'Vendas', chart: 'bar', run: (r) => { const top = Object.fromEntries(F.topProducts(S.fin(), r).map((x) => [x.id, x])); return { cols: [{ key: 'n', label: 'Produto' }, num('q', 'Vendidos'), num('av', 'Em estoque disponível'), money('vc', 'Capital parado (custo)')], rows: S.get().products.filter((p) => p.status === 'publicado').map((p) => { const s = S.stockOf(p.id); return { n: p.name, q: (top[p.id] || {}).qty || 0, av: s.avail, vc: s.onHand * p.cost }; }).sort((a, b) => a.q - b.q || b.vc - a.vc).slice(0, 10), label: 'n', value: 'vc' }; } },
    cancelamentos: { label: 'Cancelamentos e recusas', group: 'Vendas', chart: 'bar', run: (r) => { const os = S.get().orders.filter((o) => ['cancelado', 'recusado'].includes(o.fin) && F.inRange(o.createdAt, r)); return { cols: [{ key: 'id', label: 'Pedido' }, { key: 'd', label: 'Data' }, { key: 'c', label: 'Cliente' }, { key: 'm', label: 'Forma' }, { key: 's', label: 'Status' }, money('v', 'Valor')], rows: os.map((o) => ({ id: o.id, d: U.dt(o.createdAt), c: S.customer(o.customerId).name, m: C.METHODS[o.method].label, s: C.FIN[o.fin].label, v: o.total })).reverse(), label: 'id', value: 'v' }; } },
    reembolsos: { label: 'Reembolsos', group: 'Financeiro', chart: 'bar', run: (r) => ({ cols: [{ key: 'id', label: 'Pedido' }, { key: 'd', label: 'Data' }, { key: 'c', label: 'Cliente' }, { key: 'm', label: 'Motivo' }, { key: 't', label: 'Tipo' }, money('v', 'Valor')], rows: S.get().refunds.filter((x) => x.status === 'concluido' && F.inRange(x.createdAt, r)).map((x) => ({ id: x.orderId, d: U.d(x.createdAt), c: S.customer(x.customerId).name, m: x.reason, t: x.type, v: x.amount })), label: 'id', value: 'v' }) },
  };
  const st = { type: 'vendas-periodo', period: null, cat: '', product: '', event: '', view: 'chart', hidden: {}, ck: 'bar' };

  FV.V.relatorios = {
    render(el) {
      const d = S.get();
      const r = st.period || FV.period;
      const def = REPORTS[st.type];
      const out = def.run(r, st);
      const hidden = st.hidden[st.type] || new Set();
      const cols = out.cols.filter((c, i) => i === 0 || !hidden.has(c.key));
      const xcols = cols.map((c) => ({ label: c.label, raw: (x) => c.money ? (x[c.key] || 0).toFixed(2).replace('.', ',') : x[c.key], xraw: (x) => c.money ? U.cents(x[c.key] || 0) : x[c.key] }));
      const BASIC = ['vendas-periodo', 'por-produto', 'por-tamanho', 'por-evento', 'estoque', 'reembolsos'];
      if (FV.simple() && !BASIC.includes(st.type)) st.type = 'vendas-periodo';
      const groups = U.groupBy(Object.entries(REPORTS).filter(([k]) => !FV.simple() || BASIC.includes(k)), ([, v]) => v.group);
      el.innerHTML = `<div class="ph"><div><h1>Relatórios</h1><p>Escolha um relatório à esquerda e baixe em planilha (Excel ou CSV) quando precisar.</p></div></div>
      <div class="grid" style="grid-template-columns:240px minmax(0,1fr);align-items:start" id="rp-grid">
        <nav class="panel" aria-label="Tipos de relatório" style="position:sticky;top:72px">${Object.entries(groups).map(([g, list]) => `<div style="padding:10px 8px 4px"><div class="faint" style="font-size:11.5px;padding:0 8px 4px">${g}</div>${list.map(([k, v]) => `<a class="nav" href="#" data-rt="${k}" style="display:flex;padding:7px 8px;border-radius:6px;text-decoration:none;font-size:13.5px;${k === st.type ? 'background:var(--sunk);font-weight:600' : 'color:var(--ink-2)'}">${v.label}</a>`).join('')}</div>`).join('')}</nav>
        <section class="panel">
          <header style="padding-bottom:2px"><h3 style="font-size:17px">${def.label}</h3><button class="btn sm adv" id="rp-print">${K.i('print')}Versão para impressão</button><button class="btn sm primary" id="rp-exp">${K.i('dl')}Exportar</button></header>
          <div class="toolbar" style="border-top:0">
            <label class="row" style="gap:6px;font-size:13px">Período <select class="inp" id="rp-per" style="width:auto;height:32px"><option value="">Global (${U.esc(FV.periodLabel())})</option>${FV.PERIODS.filter((p) => p[0] !== 'custom').map(([k, l]) => `<option value="${k}" ${st.period && st.period.key === k ? 'selected' : ''}>${l}</option>`).join('')}<option value="all" ${st.period && st.period.key === 'all' ? 'selected' : ''}>Todo o histórico</option></select></label>
            ${(def.filters || []).includes('cat') ? `<select class="inp" id="rp-cat" style="width:auto;height:32px"><option value="">Todas as categorias</option>${d.categories.map((c) => `<option value="${c.id}" ${st.cat === c.id ? 'selected' : ''}>${U.esc(c.name)}</option>`).join('')}</select>` : ''}
            ${(def.filters || []).includes('product') ? `<select class="inp" id="rp-prod" style="width:auto;height:32px"><option value="">Todos os produtos</option>${d.products.map((p) => `<option value="${p.id}" ${st.product === p.id ? 'selected' : ''}>${U.esc(p.name)}</option>`).join('')}</select>` : ''}
            ${(def.filters || []).includes('event') ? `<select class="inp" id="rp-ev" style="width:auto;height:32px"><option value="">Todos os eventos</option>${d.events.map((e) => `<option value="${e.id}" ${st.event === e.id ? 'selected' : ''}>${U.esc(e.name)}</option>`).join('')}</select>` : ''}
            <button class="chip adv" id="rp-cols">${K.i('cols')}Indicadores (${cols.length - 1}/${out.cols.length - 1})</button>
            <span style="flex:1"></span>
            ${def.chart !== 'line' ? `<div class="seg" id="rp-ck"><button data-c="bar" class="${st.ck === 'bar' ? 'on' : ''}">Barras</button><button data-c="pie" class="${st.ck === 'pie' ? 'on' : ''}">Pizza</button></div>` : ''}<div class="seg adv" id="rp-view"><button data-v="chart" class="${st.view === 'chart' ? 'on' : ''}">Gráfico + tabela</button><button data-v="table" class="${st.view === 'table' ? 'on' : ''}">Só tabela</button></div>
          </div>
          <div class="pad">
            <p class="muted" style="margin:0 0 12px;font-size:13px">${st.period && st.period.key === 'all' ? 'Todo o histórico' : `${U.d(r.from)} – ${U.d(r.to)}`} · ${out.rows.length} linha(s)${out.note ? ' · ' + out.note : ''}</p>
            ${st.view === 'chart' && out.rows.length ? `<div id="rp-chart" style="margin-bottom:18px"></div>` : ''}
            <div id="rp-tbl"></div>
          </div>
        </section>
      </div>`;
      if (innerWidth < 900) el.querySelector('#rp-grid').style.gridTemplateColumns = '1fr';
      const totals = {}; cols.forEach((c) => { if (c.money || typeof (out.rows[0] || {})[c.key] === 'number') totals[c.key] = U.sum(out.rows, (x) => x[c.key]); });
      const tcols = cols.map((c, i) => ({ key: c.key, label: c.label, align: i ? 'r' : '', render: (x) => c.money ? U.money(x[c.key]) : U.esc(typeof x[c.key] === 'number' ? U.n(x[c.key]) : x[c.key]) }));
      const t = K.table({ id: 'rep-' + st.type, key: cols[0].key, rows: out.rows.map((x, i) => ({ ...x, [cols[0].key]: x[cols[0].key] ?? i })), cols: tcols, compact: true, pageSize: 25, empty: A.empty('Sem dados', 'Nenhum registro para os filtros escolhidos.') });
      el.querySelector('#rp-tbl').appendChild(t.el);
      if (out.rows.length > 1 && Object.keys(totals).length && st.type !== 'faturamento') el.querySelector('#rp-tbl').insertAdjacentHTML('beforeend', `<div class="row between" style="padding:10px 12px;border-top:2px solid var(--ink);font-size:13.5px;font-weight:600"><span>Total</span><span class="row" style="gap:22px">${cols.filter((c) => totals[c.key] != null).map((c) => `<span class="num">${c.label}: ${c.money ? U.money(totals[c.key]) : U.n(totals[c.key])}</span>`).join('')}</span></div>`);
      const ch = el.querySelector('#rp-chart');
      if (ch) {
        const vk = cols.find((c) => c.key === out.value) ? out.value : (cols[1] || {}).key;
        const isMoney = (out.cols.find((c) => c.key === vk) || {}).money;
        if (def.chart === 'line' && out.rows.length > 2) { const s = F.series(S.fin(), r); Ch.line(ch, { height: 240, animate: true }).set({ keys: s.keys, series: [{ name: 'Bruto', values: s.gross, color: 'var(--c1)', area: true }, { name: 'Líquido', values: s.net, color: 'var(--c3)' }], fmtX: (k) => s.hourly ? U.hm(k) : U.dShort(k), tipTitle: (k) => s.hourly ? U.hm(k) : U.dLong(k) }); }
        else if (st.ck === 'pie' && out.rows.every((x) => (x[vk] || 0) >= 0)) { const CC = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', '#5A6B8C', '#B0B4BA']; const rows = out.rows.slice().sort((a, b) => (b[vk] || 0) - (a[vk] || 0)); const top = rows.slice(0, 7).map((x, i) => ({ label: String(x[out.label]), value: x[vk] || 0, color: CC[i] })); const rest = U.sum(rows.slice(7), (x) => x[vk] || 0); if (rest > 0) top.push({ label: 'Outros', value: rest, color: CC[7] }); ch.style.maxWidth = '640px'; Ch.pie(ch, top, { fmt: isMoney ? U.money : (v) => U.n(v) }); }
        else ch.innerHTML = Ch.hbars(out.rows.slice(0, 12).map((x) => ({ label: String(x[out.label]), value: Math.abs(x[vk] || 0), valueLabel: isMoney ? U.money(x[vk]) : U.n(x[vk]), color: (x[vk] || 0) < 0 ? 'var(--bad)' : 'var(--brand)' })));
      }
      el.querySelectorAll('[data-rt]').forEach((a) => a.onclick = (e) => { e.preventDefault(); st.type = a.dataset.rt; FV.render(); });
      el.querySelector('#rp-per').onchange = (e) => { const v = e.target.value; st.period = !v ? null : v === 'all' ? { key: 'all', from: 0, to: Date.now() } : FV.mkRange(v); FV.render(); };
      [['#rp-cat', 'cat'], ['#rp-prod', 'product'], ['#rp-ev', 'event']].forEach(([s, k]) => { const x = el.querySelector(s); if (x) x.onchange = () => { st[k] = x.value; FV.render(); }; });
      const ckEl = el.querySelector('#rp-ck'); if (ckEl) { K.seg(ckEl); ckEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { st.ck = b.dataset.c; FV.render(); } }); }
      K.seg(el.querySelector('#rp-view')); el.querySelector('#rp-view').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; FV.render(); } });
      el.querySelector('#rp-cols').onclick = (e) => K.menu(e.currentTarget, out.cols.slice(1).map((c) => ({ html: `<label><input type="checkbox" class="chk" data-k="${c.key}" ${hidden.has(c.key) ? '' : 'checked'}> ${c.label}</label>` })), { keep: true, onMount: (m) => m.addEventListener('change', (ev) => { const s = st.hidden[st.type] = st.hidden[st.type] || new Set(); ev.target.checked ? s.delete(ev.target.dataset.k) : s.add(ev.target.dataset.k); }) });
      const obsMenu = () => { const o = new MutationObserver(() => { if (!U.$('.menu')) { o.disconnect(); FV.render(); } }); o.observe(document.body, { childList: true }); };
      el.querySelector('#rp-cols').addEventListener('click', obsMenu);
      el.querySelector('#rp-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'relatorio-' + st.type, () => xcols, () => out.rows, 'relatorios');
      el.querySelector('#rp-print').onclick = () => {
        const html = `<div class="print-sheet"><b style="font:800 22px Archivo,sans-serif;font-stretch:72%">FAMERV · ${U.esc(def.label)}</b><p style="color:#666;margin:4px 0 16px">${st.period && st.period.key === 'all' ? 'Todo o histórico' : `${U.d(r.from)} – ${U.d(r.to)}`} · gerado em ${U.dt(Date.now())} · dados demonstrativos</p><table><thead><tr>${cols.map((c) => `<th>${U.esc(c.label)}</th>`).join('')}</tr></thead><tbody>${out.rows.map((x) => `<tr>${cols.map((c) => `<td>${c.money ? U.money(x[c.key]) : U.esc(x[c.key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        K.modal({ title: 'Versão para impressão', width: 820, text: 'Baixe o arquivo e imprima pelo navegador (a impressão direta não é permitida dentro do Claude).', body: `<div style="max-height:50vh;overflow:auto">${html}</div>`, foot: `<button class="btn ghost" data-close>Fechar</button><button class="btn primary" id="pp">${K.i('dl')}Baixar (.html)</button>`, onMount: (m) => m.querySelector('#pp').onclick = async () => { const res = await U.saveFile(`famerv-relatorio-${st.type}.html`, `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${U.esc(def.label)}</title><style>body{font:13px/1.45 system-ui,sans-serif;margin:28px}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:5px 4px;text-align:left}</style></head><body onload="print()">${html}</body></html>`); K.toast(res.ok ? 'Arquivo gerado' : 'Download indisponível ou cancelado', res.ok ? 'ok' : 'info'); if (res.ok) S.audit('relatorios', `Gerou versão de impressão de "${def.label}"`); } });
      };
    },
  };

  // ---------- análises conectadas ----------
  const ast = { cat: null };
  FV.V.analises = {
    render(el) {
      const r = FV.period, d = S.get();
      const lines = prodLines(r, {});
      const byCat = Object.values(lines.reduce((m, { it, p }) => { const x = (m[p.categoryId] = m[p.categoryId] || { id: p.categoryId, label: S.cat(p.categoryId)?.name || '—', value: 0, qty: 0 }); x.value += it.value; x.qty += it.qty; return m; }, {})).sort((a, b) => b.value - a.value);
      const sel = lines.filter((x) => !ast.cat || x.p.categoryId === ast.cat);
      const sizes = {}; sel.forEach(({ it }) => (sizes[it.size] = (sizes[it.size] || 0) + it.qty));
      const colors = {}; sel.forEach(({ it }) => (colors[it.color] = (colors[it.color] || 0) + it.qty));
      const prods = {}; sel.forEach(({ it, p }) => { const x = (prods[p.id] = prods[p.id] || { id: p.id, label: p.name, value: 0, qty: 0 }); x.value += it.value; x.qty += it.qty; });
      const buyers = new Set(sel.map((x) => x.o.customerId));
      const rec = [...buyers].filter((cid) => S.ordersOf(cid).filter(F.isPaid).length >= 2).length;
      const rev = U.sum(sel, (x) => x.it.value), cost = U.sum(sel, (x) => x.it.qty * (x.it.unitCost || 0));
      const catName = ast.cat ? S.cat(ast.cat)?.name : null;
      const COLS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', '#5A6B8C'];
      // coorte simples: clientes por nº de compras aprovadas
      const freq = {}; d.customers.forEach((c) => { const n = S.ordersOf(c.id).filter(F.isPaid).length; const k = n >= 5 ? '5+' : String(n); freq[k] = (freq[k] || 0) + 1; });
      el.innerHTML = `<div class="ph"><div><h1>Análises</h1><p>Visualizações conectadas: selecione uma categoria no mapa para filtrar tamanhos, cores, produtos e indicadores abaixo. ${U.esc(FV.periodLabel())}.</p></div>${ast.cat ? `<div class="acts"><button class="chip on" id="an-clear">${U.esc(catName)} <span class="x">✕</span></button></div>` : ''}</div>
      <section class="panel"><header><h3>Receita de produtos por categoria</h3><span class="sub">área proporcional à receita · clique para filtrar</span></header><div class="pad"><div class="treemap" id="an-tm"></div></div>
        <div class="strip">${[['Receita' + (catName ? ' · ' + catName : ''), U.money(rev)], ['Unidades', U.n(U.sum(sel, (x) => x.it.qty))], ['Margem bruta', rev ? U.pct((rev - cost) / rev, 0) : '—'], ['Compradores', U.n(buyers.size)], ['Recorrentes', buyers.size ? U.pct(rec / buyers.size, 0) : '—']].map(([l, v]) => `<button><span class="l">${l}</span><span class="v">${v}</span></button>`).join('')}</div></section>
      <div class="grid g3" style="margin-top:14px">
        <section class="panel"><header><h3>Grade de tamanhos</h3><span class="sub">unidades</span></header><div class="pad" id="an-size"></div></section>
        <section class="panel"><header><h3>Cores mais vendidas</h3></header><div class="pad">${Ch.hbars(Object.entries(colors).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: C.COLORS[k].label, value: v, valueLabel: v + ' un.', color: C.COLORS[k].hex, lead: `<i class="sw" style="background:${C.COLORS[k].hex}"></i>` })))}</div></section>
        <section class="panel"><header><h3>Produtos ${catName ? 'em ' + U.esc(catName) : ''}</h3></header><div class="pad" id="an-prods">${Ch.hbars(Object.values(prods).sort((a, b) => b.value - a.value).slice(0, 7).map((x) => ({ ...x, sub: x.qty + ' un.' })))}</div></section>
      </div>
      <div class="grid g2" style="margin-top:14px">
        <section class="panel"><header><h3>Frequência de compra</h3><span class="sub">clientes por nº de pedidos aprovados (histórico)</span></header><div class="pad"><div id="an-freq"></div></div></section>
        <section class="panel"><header><h3>Ingressos × produtos por cliente</h3><span class="sub">quem compra ingresso também compra produto?</span></header><div class="pad" id="an-cross"></div></section>
      </div>`;
      // treemap
      const tm = el.querySelector('#an-tm');
      const drawTm = () => {
        const W = tm.clientWidth, H = tm.clientHeight; const cells = Ch.treemap(byCat, W, H);
        tm.innerHTML = cells.map((c, i) => `<div data-cat="${c.id}" class="${ast.cat && ast.cat !== c.id ? 'dim' : ''}" style="left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px;background:${COLS[byCat.findIndex((b) => b.id === c.id) % COLS.length]}" tabindex="0" role="button" aria-pressed="${ast.cat === c.id}"><b>${U.esc(c.label)}</b>${c.h > 40 ? `<span>${U.moneyShort(c.value)} · ${U.pct(c.value / U.sum(byCat, (x) => x.value), 0)}</span>` : ''}</div>`).join('') || A.empty('Sem vendas de produtos', 'Nada no período.');
      };
      drawTm(); const ro = new ResizeObserver(U.debounce(drawTm, 80)); ro.observe(tm);
      tm.addEventListener('click', (e) => { const c = e.target.closest('[data-cat]'); if (!c) return; ast.cat = ast.cat === c.dataset.cat ? null : c.dataset.cat; FV.render(); });
      tm.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.click(); });
      const cl = el.querySelector('#an-clear'); if (cl) cl.onclick = () => { ast.cat = null; FV.render(); };
      const sk = [...C.SIZES, 'U'].filter((s) => sizes[s]);
      Ch.bars(el.querySelector('#an-size'), { labels: sk.map((s) => s === 'U' ? 'Único' : s), series: [{ name: 'Unidades', values: sk.map((s) => sizes[s]), color: 'var(--c1)', fmt: (v) => v + ' un.' }] }, { height: 200, fmtY: (v) => Math.round(v), gap: .6 });
      const fk = ['0', '1', '2', '3', '4', '5+'];
      Ch.bars(el.querySelector('#an-freq'), { labels: fk.map((k) => k + (k === '1' ? ' pedido' : ' pedidos')), series: [{ name: 'Clientes', values: fk.map((k) => freq[k] || 0), color: 'var(--c3)', fmt: (v) => v + ' clientes' }] }, { height: 200, fmtY: (v) => Math.round(v), gap: .6 });
      const both = d.customers.filter((c) => { const os = S.ordersOf(c.id).filter(F.isPaid); return os.some((o) => o.hasProducts) && os.some((o) => o.items.some((i) => i.kind === 'ticket')); }).length;
      const onlyP = d.customers.filter((c) => { const os = S.ordersOf(c.id).filter(F.isPaid); return os.some((o) => o.hasProducts) && !os.some((o) => o.items.some((i) => i.kind === 'ticket')); }).length;
      const onlyT = d.customers.filter((c) => { const os = S.ordersOf(c.id).filter(F.isPaid); return !os.some((o) => o.hasProducts) && os.some((o) => o.items.some((i) => i.kind === 'ticket')); }).length;
      const tot = both + onlyP + onlyT || 1;
      el.querySelector('#an-cross').innerHTML = `<div class="stack100" style="height:28px"><i style="flex-grow:${onlyT};background:var(--c2)"></i><i style="flex-grow:${both};background:var(--c3)"></i><i style="flex-grow:${onlyP};background:var(--c1)"></i></div><div class="grid g3" style="margin-top:14px;gap:10px">${[['Só ingressos', onlyT, 'var(--c2)'], ['Ambos', both, 'var(--c3)'], ['Só produtos', onlyP, 'var(--c1)']].map(([l, v, c]) => `<div><div class="muted" style="font-size:12.5px"><i class="sw" style="background:${c};width:9px;height:9px;border-radius:2px"></i> ${l}</div><div class="mid">${U.pct(v / tot, 0)}</div><div class="faint" style="font-size:12px">${v} clientes</div></div>`).join('')}</div><p class="muted" style="font-size:13px;margin:14px 0 0">${U.pct(onlyT / tot, 0)} dos compradores só compraram ingressos — público para um combo ingresso + copo ou camiseta no próximo evento.</p>`;
      el.querySelector('#an-prods').addEventListener('click', (e) => { const rw = e.target.closest('.row'); if (rw) FV.V.openProduct(rw.dataset.id); });
    },
  };
})();
