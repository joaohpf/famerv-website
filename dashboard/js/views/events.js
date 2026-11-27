/* Eventos, ingressos, cupons e check-in. */
(() => {
  const { U, K, S, F, A, C, Ch } = FV;
  const EST = { rascunho: ['Rascunho', 'mute ring'], publicado: ['Publicado', 'brand ring'], vendas: ['Vendas abertas', 'ok'], esgotado: ['Esgotado', 'warn'], encerrado: ['Encerrado', 'mute'], cancelado: ['Cancelado', 'bad'] };
  const est = (e) => { const s = S.eventStatus(e); return `<span class="st ${EST[s][1]}">${EST[s][0]}</span>`; };
  const st = { tab: 'ativos', view: 'cards', month: null };

  const occ = (es, cap, cols = 50, rows = 4) => {
    const n = cols * rows, paid = es.valid.length, chk = es.checked, pend = Math.max(0, es.sold - paid);
    const k = n / cap; const a = Math.round(chk * k), b = Math.round(paid * k), c = Math.round((paid + pend) * k);
    return `<div class="occ" style="grid-template-columns:repeat(${cols},minmax(0,1fr))" role="img" aria-label="Ocupação: ${es.sold} de ${cap}">${Array.from({ length: n }, (_, i) => `<i class="${i < a ? 'c' : i < b ? 's' : i < c ? 'p' : ''}"></i>`).join('')}</div>`;
  };

  FV.V.eventos = {
    render(el) {
      const d = S.get(), now = Date.now();
      const list = d.events.slice().sort((a, b) => a.date - b.date);
      const groups = {
        ativos: list.filter((e) => ['vendas', 'esgotado'].includes(S.eventStatus(e))),
        proximos: list.filter((e) => e.date > now && e.status !== 'rascunho'),
        encerrados: list.filter((e) => S.eventStatus(e) === 'encerrado').reverse(),
        rascunhos: list.filter((e) => e.status === 'rascunho'),
        todos: list,
      };
      const feat = list.find((e) => e.featured && e.date > now) || groups.ativos[0] || list[list.length - 1];
      const fs = S.eventStats(feat.id);
      el.innerHTML = `<div class="ph"><div><h1>Eventos</h1><p>${groups.ativos.length} com vendas abertas · ${groups.proximos.length} próximos · ${U.money(U.sum(Object.values(F.eventRevenue(S.fin())), (x) => x.value))} arrecadados em ingressos no histórico.</p></div><div class="acts"><button class="btn" id="e-ck">${K.i('scan')}Check-in</button><button class="btn primary" id="e-new">${K.i('plus')}Novo evento</button></div></div>
      <section class="ev-hero" style="cursor:pointer" data-ev="${feat.id}" tabindex="0" role="button" aria-label="Abrir ${U.esc(feat.name)}">${A.cover(feat, 1200, 250)}
        <div style="position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,360px);gap:20px;padding:22px;align-items:end">
          <div></div>
          <div style="background:rgba(10,12,16,.72);backdrop-filter:blur(6px);border-radius:10px;padding:14px 16px;display:grid;gap:10px">
            <span class="tag acc" style="justify-self:start">Em destaque · ${U.until(feat.date)}</span><div class="row between"><span style="font-size:13px;opacity:.8">${U.dLong(feat.date)} · ${U.hm(feat.date)}</span>${est(feat).replace('st ', 'st ').replace('class="st', 'style="color:#fff" class="st')}</div>
            <div class="row" style="gap:22px"><div><div style="font-size:12px;opacity:.7">Arrecadação</div><div class="mid" style="color:#fff">${U.money0(fs.revenue)}</div></div><div><div style="font-size:12px;opacity:.7">Vendidos</div><div class="mid" style="color:#fff">${fs.sold}<span style="font-size:15px;opacity:.6">/${feat.capacity}</span></div></div></div>
            <div class="meter" style="background:rgba(255,255,255,.15)"><i style="width:${Math.min(100, fs.sold / feat.capacity * 100)}%;background:var(--accent)"></i></div>
          </div>
        </div>
      </section>
      <section class="panel" style="margin-top:14px">
        <div class="toolbar"><div class="tabs" id="e-tabs" style="border:0">${[['ativos', 'Ativos'], ['proximos', 'Próximos'], ['encerrados', 'Encerrados'], ['rascunhos', 'Rascunhos'], ['todos', 'Todos']].map(([k, l]) => `<button data-t="${k}" class="${st.tab === k ? 'on' : ''}">${l}<span class="c">${groups[k].length}</span></button>`).join('')}</div><span style="flex:1"></span><div class="seg" id="e-view"><button data-v="cards" class="${st.view === 'cards' ? 'on' : ''}">Cartazes</button><button data-v="list" class="${st.view === 'list' ? 'on' : ''}">Lista</button><button data-v="cal" class="${st.view === 'cal' ? 'on' : ''}">Calendário</button></div></div>
        <div class="pad" id="e-body"></div>
      </section>`;
      const body = el.querySelector('#e-body');
      const draw = () => {
        const g = groups[st.tab];
        if (st.view === 'cal') return drawCal(body, list);
        if (!g.length) { body.innerHTML = A.empty('Nenhum evento aqui', 'Crie um evento ou troque o filtro.', '<button class="btn primary" data-newev>Novo evento</button>'); return; }
        if (st.view === 'cards') body.innerHTML = `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(270px,1fr))">${g.map((e) => { const es = S.eventStats(e.id); return `<article class="ev-card" data-ev="${e.id}" tabindex="0" role="button"><div class="cv">${A.cover(e, 720, 300)}<span class="when"><b>${new Date(e.date).getDate()}</b><small>${U.MES[new Date(e.date).getMonth()]}</small></span></div><div class="bd"><div class="row between">${est(e)}<span class="muted" style="font-size:12.5px">${U.until(e.date)}</span></div><h4>${U.esc(e.name)}</h4><span class="muted" style="font-size:13px">${U.esc(e.place)}</span>${occ(es, e.capacity, 50, 2)}<div class="row between" style="font-size:13px"><span>${es.sold}/${e.capacity} · ${U.pct(es.sold / e.capacity, 0)}</span><b class="num">${U.money0(es.revenue)}</b></div></div></article>`; }).join('')}</div>`;
        else {
          body.innerHTML = '';
          const t = K.table({ id: 'events', key: 'id', rows: g, onRow: (id) => FV.go('evento-' + id), cols: [
            { key: 'name', label: 'Evento', render: (e) => `<div class="cell-p"><span class="thumb" style="width:52px;height:36px">${A.cover(e, 200, 140)}</span><div><div class="t">${U.esc(e.name)}</div><div class="s">${U.esc(e.category)} · ${U.esc(e.place)}</div></div></div>` },
            { key: 'date', label: 'Data', render: (e) => `<span class="nowrap">${U.d(e.date)} ${U.hm(e.date)}</span>` },
            { key: 'status', label: 'Status', sort: (e) => S.eventStatus(e), render: est },
            { key: 'occ', label: 'Ocupação', sort: (e) => S.eventStats(e.id).sold / e.capacity, render: (e) => { const es = S.eventStats(e.id); return `<div style="min-width:120px"><div class="meter"><i style="width:${Math.min(100, es.sold / e.capacity * 100)}%"></i></div><span class="muted" style="font-size:12px">${es.sold}/${e.capacity}</span></div>`; } },
            { key: 'rev', label: 'Arrecadação', align: 'r', sort: (e) => S.eventStats(e.id).revenue, render: (e) => U.money(S.eventStats(e.id).revenue) },
            { key: 'chk', label: 'Check-ins', align: 'r', sort: (e) => S.eventStats(e.id).checked, render: (e) => S.eventStats(e.id).checked },
          ] });
          body.appendChild(t.el);
        }
      };
      const drawCal = (host, evs) => {
        const base = st.month || U.sod(Date.now()); const m0 = new Date(base); m0.setDate(1);
        const start = U.addDays(m0.getTime(), -m0.getDay());
        const days = Array.from({ length: 42 }, (_, i) => U.addDays(start, i));
        host.innerHTML = `<div class="row between" style="margin-bottom:10px"><b style="font-size:16px">${U.MESF[m0.getMonth()]} ${m0.getFullYear()}</b><div class="row" style="gap:4px"><button class="icon-btn" data-mo="-1" aria-label="Mês anterior">${K.i('left')}</button><button class="btn sm" data-mo="0">Hoje</button><button class="icon-btn" data-mo="1" aria-label="Próximo mês">${K.i('right')}</button></div></div>
        <div class="cal">${U.SEM.map((s) => `<div class="dw">${s}</div>`).join('')}${days.map((t) => { const x = new Date(t); const es = evs.filter((e) => U.sod(e.date) === t); const sales = evs.filter((e) => e.status !== 'rascunho' && U.sod(e.salesStart) === t); return `<div class="dd ${x.getMonth() !== m0.getMonth() ? 'off' : ''} ${t === U.sod(Date.now()) ? 'today' : ''}"><span class="n">${x.getDate()}</span>${es.map((e) => `<button class="ev ${e.date < Date.now() ? 'past' : ''}" data-ev="${e.id}" title="${U.esc(e.name)}">${U.hm(e.date)} ${U.esc(e.name)}</button>`).join('')}${sales.map((e) => `<span class="faint" style="font-size:11px">↗ vendas: ${U.esc(e.name.split(' ')[0])}</span>`).join('')}</div>`; }).join('')}</div>`;
        host.querySelectorAll('[data-mo]').forEach((b) => b.onclick = () => { const k = +b.dataset.mo; if (!k) st.month = null; else { const n = new Date(m0); n.setMonth(n.getMonth() + k); st.month = n.getTime(); } drawCal(host, evs); });
      };
      draw();
      K.tabs(el.querySelector('#e-tabs'), (t) => { st.tab = t; if (st.view === 'cal') st.view = 'cards', FV.render(); else draw(); });
      K.seg(el.querySelector('#e-view'));
      el.querySelector('#e-view').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { st.view = b.dataset.v; draw(); } });
      el.querySelector('#e-new').onclick = () => FV.V.editEvent();
      el.querySelector('#e-ck').onclick = () => FV.go('checkin');
      el.addEventListener('click', (e) => { if (e.target.closest('[data-newev]')) return FV.V.editEvent(); const c = e.target.closest('[data-ev]'); if (c) FV.go('evento-' + c.dataset.ev); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-ev]')) FV.go('evento-' + e.target.dataset.ev); });
    },
  };

  // ---------- página individual do evento ----------
  const pst = { q: '' };
  FV.V.evento = {
    render(el, id) {
      const e = S.event(id);
      if (!e) { el.innerHTML = A.empty('Evento não encontrado', 'Ele pode ter sido removido.', '<a class="btn" href="#eventos">Voltar aos eventos</a>'); return; }
      const d = S.get(), es = S.eventStats(id), now = Date.now(), status = S.eventStatus(e);
      const types = d.types.filter((t) => t.eventId === id);
      const orders = d.orders.filter((o) => o.items.some((i) => i.eventId === id));
      const paidO = orders.filter(F.isPaid);
      const fees = U.sum(paidO, (o) => { const tx = S.tx(o.txId); const share = F.itemShare(o).filter((i) => i.eventId === id); const v = U.sum(share, (i) => i.value); return o.total ? (tx.fee + tx.commission) * v / o.total : 0; });
      const refunds = U.sum(d.refunds.filter((r) => r.status === 'concluido' && orders.some((o) => o.id === r.orderId)), (r) => r.amount);
      // série de vendas diárias desde abertura
      const from = U.sod(e.salesStart), to = Math.min(now, e.salesEnd);
      const days = []; for (let t = from; t <= to; t = U.addDays(t, 1)) days.push(t);
      const daily = days.map((t) => U.sum(paidO.filter((o) => U.sod(o.approvedAt) === t), (o) => U.sum(o.items.filter((i) => i.eventId === id), (i) => i.qty)));
      let acc = 0; const cum = daily.map((v) => (acc += v));
      const life = [
        ['Rascunho criado', e.createdAt, true], ['Vendas abertas', e.salesStart, now >= e.salesStart],
        ...es.lots.filter((l) => l.start > e.salesStart + 1000).map((l) => [`${S.type(l.typeId)?.name || ''} · ${l.name}`, l.start, now >= l.start]),
        ['Vendas encerradas', e.salesEnd, now >= e.salesEnd], ['Evento', e.date, now >= e.date], ['Encerramento e prestação de contas', e.date && e.date + 2 * U.DAY, Boolean(e.date) && now >= e.date + 2 * U.DAY],
      ].sort((a, b) => a[1] - b[1]);
      el.innerHTML = `
      <section class="ev-hero" style="min-height:260px">${A.cover(e, 1200, 270)}
        <div style="position:relative;display:flex;flex-direction:column;justify-content:space-between;padding:18px 20px;gap:40px">
          <div class="row" style="justify-content:flex-end;gap:6px"><a href="#eventos" class="btn sm">${K.i('left')}Eventos</a><button class="btn sm" id="ev-edit">${K.i('edit')}Editar</button><button class="btn sm" id="ev-more" aria-label="Mais ações">${K.i('more')}</button></div>
          <div class="row" style="justify-content:flex-end;align-items:flex-end;gap:20px"><div style="background:rgba(10,12,16,.72);color:#fff;padding:10px 14px;border-radius:8px;max-width:360px"><div style="font-size:13px;opacity:.85">${e.date ? U.SEM[new Date(e.date).getDay()] + ', ' : ''}${U.dLong(e.date)} · ${U.hm(e.date)} · ${U.esc(e.place)}</div><div class="row" style="gap:10px;margin-top:4px"><span class="st" style="color:var(--accent)">${EST[status][0]}</span><span style="opacity:.75;font-size:13px">${U.until(e.date)} · ${U.esc(e.category)}</span></div></div></div>
        </div>
      </section>
      ${e.status === 'rascunho' ? `<div class="note-demo" style="margin-top:14px">Este evento é um rascunho e não aparece no site. <button class="btn sm primary" id="ev-pub" style="margin-left:auto">Publicar evento</button></div>` : ''}
      <div class="panel" style="margin-top:14px"><div class="strip">${[
        ['Arrecadação bruta', U.money(es.revenue)], ['Líquido estimado', U.money(es.revenue - fees - refunds)], ['Ingressos vendidos', `${es.sold}/${e.capacity}`], ['Capacidade disponível', U.n(e.capacity - es.sold)], ['Taxa de ocupação', U.pct(es.sold / e.capacity, 0)], ['Check-ins', `${es.checked} · ${es.valid.length ? U.pct(es.checked / es.valid.length, 0) : '—'}`],
      ].map(([l, v]) => `<button><span class="l">${l}</span><span class="v">${v}</span></button>`).join('')}</div></div>
      <div class="grid" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);margin-top:14px">
        <section class="panel"><header><h3>Ocupação</h3><div class="legend"><span><i style="background:var(--accent)"></i>Check-in feito</span><span><i style="background:var(--brand)"></i>Pago</span><span><i style="background:color-mix(in srgb,var(--brand) 40%,transparent)"></i>Aguardando pagamento</span><span><i style="background:var(--sunk)"></i>Livre</span></div></header><div class="pad">${occ(es, e.capacity, 50, 6)}<p class="muted" style="font-size:12.5px;margin:10px 0 0">Cada quadrado representa ${(e.capacity / 300).toFixed(1).replace('.', ',')} lugar(es).</p>
          <div class="lab" style="margin:18px 0 8px">Vendas acumuladas</div><div id="ev-cum"></div></div></section>
        <section class="panel"><header><h3>Linha do tempo do evento</h3></header><div class="pad"><ul class="tl">${life.map(([l, t, done]) => `<li class="${done ? 'ok' : 'note'}" style="${done ? '' : 'opacity:.6'}">${U.esc(l)}<small>${U.dt(t)}${!done ? ' · ' + U.until(t) : ''}</small></li>`).join('')}</ul></div></section>
      </div>
      <section class="panel" style="margin-top:14px"><header><h3>Tipos e lotes</h3><button class="btn sm" id="ev-type">${K.i('plus')}Tipo</button><button class="btn sm primary" id="ev-lot">${K.i('plus')}Lote</button></header><div class="pad" style="padding-top:8px">
        <table class="tbl"><thead><tr><th>Tipo · lote</th><th>Janela de venda</th><th class="r">Preço</th><th>Vendidos</th><th class="r">Receita</th><th>Status</th><th class="w0"></th></tr></thead><tbody>${es.lots.map((l) => { const ls = S.lotStatus(l); return `<tr><td data-l="Lote"><b style="font-weight:560">${U.esc(S.type(l.typeId)?.name || '—')}</b> · ${U.esc(l.name)}<div class="muted" style="font-size:12px">máx. ${S.type(l.typeId)?.perBuyer || '—'} por comprador</div></td><td data-l="Janela" class="nowrap" style="font-size:13px">${U.dShort(l.start)} – ${U.dShort(l.end)}</td><td class="r" data-l="Preço">${l.price ? U.money(l.price) : 'Gratuito'}</td><td data-l="Vendidos" style="min-width:140px"><div class="meter"><i style="width:${l.sold / l.qty * 100}%;background:${ls === 'esgotado' ? 'var(--warn)' : 'var(--brand)'}"></i></div><span class="muted" style="font-size:12px">${l.sold}/${l.qty}</span></td><td class="r" data-l="Receita">${U.money(l.sold * l.price)}</td><td data-l="Status"><span class="st ${{ ativo: 'ok', esgotado: 'warn', agendado: 'brand ring', encerrado: 'mute', pausado: 'mute ring' }[ls]}">${{ ativo: 'Ativo', esgotado: 'Esgotado', agendado: 'Agendado', encerrado: 'Encerrado', pausado: 'Pausado' }[ls]}</span></td><td class="w0"><button class="icon-btn" data-lot="${l.id}" aria-label="Editar lote">${K.i('edit')}</button></td></tr>`; }).join('') || `<tr><td colspan="7">${A.empty('Sem lotes', 'Crie um tipo de ingresso e um lote para abrir as vendas.')}</td></tr>`}</tbody></table>
        <div class="lab" style="margin:18px 0 8px">Vendas por lote</div><div id="ev-lots" style="max-width:520px"></div>
      </div></section>
      <div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);margin-top:14px">
        <section class="panel"><header><h3>Participantes</h3><div class="inp-wrap" style="width:220px">${K.i('search')}<input class="inp" id="ev-q" placeholder="Nome ou código" value="${U.esc(pst.q)}" style="height:32px"></div><button class="btn sm" id="ev-exp">${K.i('dl')}Exportar lista</button></header><div id="ev-part" style="margin-top:10px"></div></section>
        <section class="panel"><header><h3>Financeiro do evento</h3></header><div class="pad"><dl class="kv"><dt>Receita bruta de ingressos</dt><dd class="num">${U.money(es.revenue)}</dd><dt>Taxas e comissão (rateadas)</dt><dd class="num">−${U.money(fees)}</dd><dt>Reembolsos</dt><dd class="num">−${U.money(refunds)}</dd><dt><b style="color:var(--ink)">Líquido estimado</b></dt><dd class="num"><b>${U.money(es.revenue - fees - refunds)}</b></dd><dt>Pedidos aprovados</dt><dd class="num">${paidO.length}</dd><dt>Ticket médio por ingresso</dt><dd class="num">${es.valid.length ? U.money(es.revenue / es.valid.length) : '—'}</dd></dl><p class="faint" style="font-size:12px">Custos de produção do evento não estão modelados nesta versão.</p><button class="btn" id="ev-orders" style="width:100%">${K.i('cart')}Ver pedidos do evento</button></div></section>
      </div>`;
      if (days.length > 1) Ch.line(el.querySelector('#ev-cum'), { height: 170, animate: true, fmtY: (v) => U.n(v), fmtTip: (v) => U.n(v) + ' ingressos' }).set({ keys: days, series: [{ name: 'Acumulado', values: cum, color: 'var(--c1)', area: true }, { name: 'No dia', values: daily, color: 'var(--c2)' }], fmtX: (t) => U.dShort(t), tipTitle: (t) => U.dLong(t) });
      else el.querySelector('#ev-cum').innerHTML = '<p class="muted">As vendas ainda não começaram.</p>';
      const lotsByWeek = es.lots.map((l, i) => ({ name: `${S.type(l.typeId)?.name || ''} · ${l.name}`, values: [l.sold], color: `var(--c${(i % 6) + 1})` }));
      Ch.pie(el.querySelector('#ev-lots'), lotsByWeek.map((x) => ({ label: x.name, value: x.values[0], color: x.color })), { fmt: (v) => U.n(v) + ' ingressos', center: 'vendidos', centerValue: U.n(es.sold) });
      const partRows = () => d.tickets.filter((t) => t.eventId === id && (!pst.q || U.norm(t.holder + t.code).includes(U.norm(pst.q))));
      const pt = K.table({ id: 'part-' + id, key: 'id', rows: partRows(), compact: true, pageSize: 10, cols: [
        { key: 'holder', label: 'Participante', render: (t) => `<div class="t">${U.esc(t.holder)}</div><div class="s mono muted" style="font-size:12px">${t.code}</div>` },
        { key: 'lot', label: 'Lote', sort: (t) => t.lotId, render: (t) => `${U.esc(S.type(t.typeId)?.name || '')} · ${U.esc(S.lot(t.lotId)?.name || '')}` },
        { key: 'fin', label: 'Pagamento', sort: (t) => S.order(t.orderId).fin, render: (t) => K.fin(S.order(t.orderId).fin) },
        { key: 'used', label: 'Utilização', render: (t) => t.cancelled ? '<span class="st bad">Cancelado</span>' : t.used ? `<span class="st ok">Entrou ${U.hm(t.usedAt)}</span>` : '<span class="st mute ring">Não utilizado</span>' },
      ], onRow: (tid) => FV.V.openOrder(d.tickets.find((t) => t.id === tid).orderId) });
      el.querySelector('#ev-part').appendChild(pt.el);
      el.querySelector('#ev-q').addEventListener('input', U.debounce((ev) => { pst.q = ev.target.value; pt.set(partRows()); }, 160));
      el.querySelector('#ev-exp').onclick = (ev) => K.exportMenu(ev.currentTarget, 'participantes-' + id, () => TK_EXPORT, () => pt.rows(), 'ingressos');
      el.querySelector('#ev-edit').onclick = () => FV.V.editEvent(id);
      el.querySelector('#ev-orders').onclick = () => FV.go('pedidos', { event: id, scope: 'all' });
      el.querySelector('#ev-lot').onclick = () => { if (!types.length) return K.toast('Crie um tipo de ingresso primeiro', 'bad'); editLot({ eventId: id }); };
      el.querySelector('#ev-type').onclick = () => editType({ eventId: id });
      const pub = el.querySelector('#ev-pub'); if (pub) pub.onclick = () => { if (!es.lots.length) return K.toast('Crie ao menos um lote antes de publicar', 'bad'); S.setEventStatus(id, 'publicado'); K.toast('Evento publicado'); };
      el.querySelector('#ev-more').onclick = (ev) => K.menu(ev.currentTarget, [
        { label: 'Abrir check-in deste evento', icon: 'scan', fn: () => FV.go('checkin', { event: id }) },
        { label: e.featured ? 'Remover destaque' : 'Destacar evento', icon: 'star', fn: () => { d.events.forEach((x) => (x.featured = false)); e.featured = !e.featured; S.saveEvent({ ...e }); } },
        e.status === 'rascunho' ? { label: 'Publicar', icon: 'eye', fn: () => S.setEventStatus(id, 'publicado') } : { label: 'Voltar para rascunho', icon: 'eye', fn: () => S.setEventStatus(id, 'rascunho') },
        { label: 'Exportar participantes', icon: 'dl', fn: () => K.doExport('csv', 'participantes-' + id, TK_EXPORT, partRows(), 'ingressos') },
      ], { alignRight: true });
      el.addEventListener('click', (ev) => { const l = ev.target.closest('[data-lot]'); if (l) editLot(S.lot(l.dataset.lot)); });
    },
  };

  const TK_EXPORT = [{ label: 'Código', key: 'code' }, { label: 'Participante', key: 'holder' }, { label: 'Evento', raw: (t) => S.event(t.eventId).name }, { label: 'Tipo', raw: (t) => S.type(t.typeId)?.name || '' }, { label: 'Lote', raw: (t) => S.lot(t.lotId)?.name || '' }, { label: 'Comprador', raw: (t) => S.customer(t.customerId).name }, { label: 'Valor', raw: (t) => t.price.toFixed(2).replace('.', ','), xraw: (t) => t.price }, { label: 'Status financeiro', raw: (t) => C.FIN[S.order(t.orderId).fin].label }, { label: 'Utilização', raw: (t) => t.cancelled ? 'Cancelado' : t.used ? 'Utilizado ' + U.dt(t.usedAt) : 'Não utilizado' }, { label: 'Data da compra', raw: (t) => U.dt(t.createdAt) }, { label: 'Pedido', key: 'orderId' }];

  FV.V.editEvent = (id) => {
    const e0 = id ? S.event(id) : null;
    const e = e0 ? { ...e0 } : { name: '', category: 'Festa', date: U.addDays(U.sod(Date.now()), 30) + 22 * 3600e3, place: '', capacity: 300, status: 'rascunho', description: '', salesStart: U.sod(Date.now()) + 10 * 3600e3, salesEnd: U.addDays(U.sod(Date.now()), 30) + 18 * 3600e3, organizers: ['Diretoria de Eventos'], featured: false };
    const dt = (t) => `${U.isoDate(t)}T${U.hm(t)}`;
    K.modal({
      title: e0 ? 'Editar evento' : 'Novo evento', width: 640,
      body: `<form id="ef" class="grid g2" style="gap:12px 14px" novalidate>
        <div class="field span2"><label for="ef1">Nome *</label><input class="inp" id="ef1" name="name" value="${U.esc(e.name)}"></div>
        <div class="field span2"><label for="ef2">Descrição</label><textarea class="inp" id="ef2" name="description" rows="2">${U.esc(e.description)}</textarea></div>
        <div class="field"><label for="ef3">Data e horário *</label><input class="inp" id="ef3" name="date" type="datetime-local" value="${dt(e.date)}"></div>
        <div class="field"><label for="ef4">Local</label><input class="inp" id="ef4" name="place" value="${U.esc(e.place)}"></div>
        <div class="field"><label for="ef5">Categoria</label><select class="inp" id="ef5" name="category">${C.EVENT_CATS.map((c) => `<option ${e.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="field"><label for="ef6">Capacidade *</label><input class="inp num" id="ef6" name="capacity" type="number" min="1" value="${e.capacity}"></div>
        <div class="field"><label for="ef7">Início das vendas</label><input class="inp" id="ef7" name="salesStart" type="datetime-local" value="${dt(e.salesStart)}"></div>
        <div class="field"><label for="ef8">Encerramento das vendas</label><input class="inp" id="ef8" name="salesEnd" type="datetime-local" value="${dt(e.salesEnd)}"></div>
        <div class="field"><label for="ef9">Organizadores</label><input class="inp" id="ef9" name="organizers" value="${U.esc(e.organizers.join(', '))}"></div>
        <div class="field"><label for="ef10">Status</label><select class="inp" id="ef10" name="status"><option value="rascunho" ${e.status === 'rascunho' ? 'selected' : ''}>Rascunho</option><option value="publicado" ${e.status !== 'rascunho' ? 'selected' : ''}>Publicado</option></select></div>
        <div class="span2 thumb" style="width:100%;height:120px;border-radius:8px" id="ef-cv">${A.cover({ ...e, id: e.id || 'novo' }, 640, 120)}</div><p class="faint span2" style="margin:-6px 0 0;font-size:12px">Capa gerada automaticamente pela categoria — substitua por arte oficial na integração com armazenamento de imagens.</p>
      </form>`,
      foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="ef-ok">Salvar evento</button>',
      onMount: (m, L) => {
        const f = m.querySelector('#ef');
        f.addEventListener('input', () => { m.querySelector('#ef-cv').innerHTML = A.cover({ id: e.id || 'novo', name: f.name.value || 'Novo evento', category: f.category.value }, 640, 120); });
        m.querySelector('#ef-ok').onclick = () => {
          const v = (n) => f[n].value; const tm = (n) => v(n) ? new Date(v(n)).getTime() : null;
          const nx = { ...e, name: v('name').trim(), description: v('description'), date: tm('date'), place: v('place') || 'A definir', category: v('category'), capacity: Math.floor(+v('capacity')), salesStart: tm('salesStart'), salesEnd: tm('salesEnd'), organizers: v('organizers').split(',').map((s) => s.trim()).filter(Boolean), status: v('status') };
          if (e0 && nx.capacity < S.eventStats(e0.id).sold) return K.formErr(f, 'capacity', 'Capacidade menor que ingressos já vendidos');
          try { const nid = S.saveEvent(nx); L.close(); K.toast(e0 ? 'Evento atualizado' : 'Evento criado', 'ok'); if (!e0) FV.go('evento-' + nid); }
          catch (er) { const map = { nome: 'name', data: 'date', Capacidade: 'capacity', vendas: 'salesEnd', Encerramento: 'salesEnd' }; const k = Object.keys(map).find((x) => er.message.includes(x)); K.formErr(f, k ? map[k] : 'name', er.message); }
        };
      },
    });
  };
  const editType = (t) => K.modal({
    title: t.id ? 'Editar tipo de ingresso' : 'Novo tipo de ingresso', width: 440,
    body: `<form id="tf" class="stack"><div class="field"><label for="t1">Nome</label><input class="inp" id="t1" name="name" value="${U.esc(t.name || '')}" placeholder="Ex.: Pista, Sócio, Open bar"></div><div class="field"><label for="t2">Limite por comprador</label><input class="inp num" id="t2" name="perBuyer" type="number" min="1" max="20" value="${t.perBuyer || 4}"></div></form>`,
    foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="tok">Salvar</button>',
    onMount: (m, L) => m.querySelector('#tok').onclick = () => { const f = m.querySelector('#tf'); try { S.saveType({ ...t, name: f.name.value.trim(), perBuyer: Math.max(1, Math.floor(+f.perBuyer.value)) }); L.close(); K.toast('Tipo salvo'); } catch (e) { K.formErr(f, 'name', e.message); } },
  });
  const editLot = (l) => {
    const types = S.get().types.filter((t) => t.eventId === l.eventId);
    const e = S.event(l.eventId);
    const dt = (t) => `${U.isoDate(t)}T${U.hm(t)}`;
    K.modal({
      title: l.id ? 'Editar lote' : 'Novo lote', width: 520, text: `${U.esc(e.name)} · capacidade ${e.capacity}`,
      body: `<form id="lf" class="grid g2" style="gap:12px">
        <div class="field"><label>Tipo</label><select class="inp" name="typeId">${types.map((t) => `<option value="${t.id}" ${l.typeId === t.id ? 'selected' : ''}>${U.esc(t.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Nome do lote</label><input class="inp" name="name" value="${U.esc(l.name || '')}" placeholder="Ex.: 2º lote"></div>
        <div class="field"><label>Preço (0 = gratuito)</label><div class="inp-wrap"><span class="pre">R$</span><input class="inp num" name="price" type="number" step="0.01" min="0" value="${l.price ?? ''}"></div></div>
        <div class="field"><label>Quantidade</label><input class="inp num" name="qty" type="number" min="1" value="${l.qty || ''}">${l.sold ? `<span class="hint">${l.sold} já vendidos</span>` : ''}</div>
        <div class="field"><label>Início</label><input class="inp" name="start" type="datetime-local" value="${dt(l.start || e.salesStart)}"></div>
        <div class="field"><label>Fim</label><input class="inp" name="end" type="datetime-local" value="${dt(l.end || e.salesEnd)}"></div>
        ${l.id ? `<label class="row span2" style="gap:8px;font-size:13.5px"><input type="checkbox" class="switch" name="paused" ${l.paused ? 'checked' : ''}> Pausar vendas deste lote</label>` : ''}
      </form>`,
      foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="lok">Salvar lote</button>',
      onMount: (m, L) => m.querySelector('#lok').onclick = () => {
        const f = m.querySelector('#lf'); const s = new Date(f.start.value).getTime(), en = new Date(f.end.value).getTime();
        if (!(en > s)) return K.formErr(f, 'end', 'Fim deve ser após o início');
        try { S.saveLot({ ...l, typeId: f.typeId.value, name: f.name.value.trim(), price: U.cents(+f.price.value), qty: Math.floor(+f.qty.value), start: s, end: en, paused: f.paused ? f.paused.checked : false }); L.close(); K.toast('Lote salvo'); }
        catch (e) { K.formErr(f, /Quantidade|capacidade|vendido/.test(e.message) ? 'qty' : /Preço/.test(e.message) ? 'price' : 'name', e.message); }
      },
    });
  };

  // ---------- ingressos ----------
  const tst = { tab: 'emitidos', ev: '', use: '', q: '' };
  FV.V.ingressos = {
    render(el) {
      const p = FV.params(); if (p && p.event) tst.ev = p.event;
      const d = S.get(), r = FV.period;
      const inPeriod = d.tickets.filter((t) => F.inRange(t.createdAt, r) && F.PAID.has(S.order(t.orderId).fin));
      el.innerHTML = `<div class="ph"><div><h1>Ingressos</h1><p>${U.n(d.tickets.filter((t) => !t.cancelled).length)} ingressos emitidos · ${U.n(inPeriod.length)} vendidos em ${U.esc(FV.periodLabel().toLowerCase())} · ${d.coupons.filter((c) => c.active).length} cupons ativos.</p></div><div class="acts"><button class="btn" id="t-exp">${K.i('dl')}Exportar</button><button class="btn primary" id="t-sale">${K.i('plus')}Vender ingresso (demo)</button></div></div>
      <section class="panel"><div class="tabs" id="t-tabs" style="padding:0 12px">${[['emitidos', 'Ingressos emitidos'], ['lotes', 'Tipos e lotes'], ['cupons', 'Cupons de desconto']].map(([k, l]) => `<button data-t="${k}" class="${tst.tab === k ? 'on' : ''}">${l}</button>`).join('')}</div><div id="t-body"></div></section>`;
      const body = el.querySelector('#t-body');
      let tbl = null;
      const rows = () => d.tickets.filter((t) => (!tst.ev || t.eventId === tst.ev) && (!tst.use || (tst.use === 'used' ? t.used : tst.use === 'cancel' ? t.cancelled : !t.used && !t.cancelled)) && (!tst.q || U.norm(t.code + t.holder).includes(U.norm(tst.q)))).reverse();
      const draw = () => {
        if (tst.tab === 'emitidos') {
          body.innerHTML = `<div class="toolbar"><div class="inp-wrap">${K.i('search')}<input class="inp" id="t-q" placeholder="Código ou participante" value="${U.esc(tst.q)}"></div><select class="inp" id="t-ev" style="width:auto"><option value="">Todos os eventos</option>${d.events.map((e) => `<option value="${e.id}" ${tst.ev === e.id ? 'selected' : ''}>${U.esc(e.name)}</option>`).join('')}</select><select class="inp" id="t-use" style="width:auto"><option value="">Qualquer utilização</option><option value="valid" ${tst.use === 'valid' ? 'selected' : ''}>Não utilizados</option><option value="used" ${tst.use === 'used' ? 'selected' : ''}>Utilizados</option><option value="cancel" ${tst.use === 'cancel' ? 'selected' : ''}>Cancelados</option></select></div><div id="t-tbl"></div>`;
          tbl = K.table({ id: 'tickets', key: 'id', rows: rows(), onRow: (id) => FV.V.openOrder(d.tickets.find((t) => t.id === id).orderId), cols: [
            { key: 'code', label: 'Código', render: (t) => `<span class="mono">${t.code}</span>` },
            { key: 'event', label: 'Evento', sort: (t) => t.eventId, render: (t) => `<div class="t">${U.esc(S.event(t.eventId).name)}</div><div class="s">${U.esc(S.type(t.typeId)?.name || '')} · ${U.esc(S.lot(t.lotId)?.name || '')}</div>` },
            { key: 'holder', label: 'Comprador', render: (t) => `${U.esc(S.customer(t.customerId).name)}${t.holder !== S.customer(t.customerId).name ? `<div class="s muted" style="font-size:12px">${U.esc(t.holder)}</div>` : ''}` },
            { key: 'price', label: 'Valor', align: 'r', render: (t) => t.price ? U.money(t.price) : 'Gratuito' },
            { key: 'fin', label: 'Financeiro', sort: (t) => S.order(t.orderId).fin, render: (t) => K.fin(S.order(t.orderId).fin) },
            { key: 'used', label: 'Utilização', render: (t) => t.cancelled ? '<span class="st bad">Cancelado</span>' : t.used ? `<span class="st ok">Utilizado</span><div class="muted" style="font-size:12px">${U.dt(t.usedAt)}</div>` : '<span class="st mute ring">Válido</span>' },
            { key: 'createdAt', label: 'Compra', align: 'r', render: (t) => `<span class="nowrap">${U.d(t.createdAt)}</span>` },
          ] });
          body.querySelector('#t-tbl').appendChild(tbl.el);
          body.querySelector('#t-q').addEventListener('input', U.debounce((e) => { tst.q = e.target.value; tbl.set(rows()); }, 160));
          body.querySelector('#t-ev').onchange = (e) => { tst.ev = e.target.value; tbl.set(rows()); };
          body.querySelector('#t-use').onchange = (e) => { tst.use = e.target.value; tbl.set(rows()); };
        } else if (tst.tab === 'lotes') {
          const evs = d.events.filter((e) => S.eventStatus(e) !== 'encerrado');
          body.innerHTML = `<div class="pad">${evs.map((e) => { const es = S.eventStats(e.id); return `<div style="margin-bottom:22px"><div class="row between" style="margin-bottom:8px"><a class="lnk" href="#evento-${e.id}" style="color:var(--ink);font-size:15px;font-weight:620">${U.esc(e.name)}</a><span class="row" style="gap:10px">${est(e)}<span class="muted" style="font-size:13px">${es.sold}/${e.capacity}</span></span></div><div class="hbar">${es.lots.map((l) => `<div class="row" data-goev="${e.id}"><div class="nm"><span>${U.esc(S.type(l.typeId)?.name || '')} · ${U.esc(l.name)} · ${l.price ? U.money(l.price) : 'Gratuito'}</span></div><div class="val">${l.sold}/${l.qty} <span class="muted">· ${{ ativo: 'ativo', esgotado: 'esgotado', agendado: 'abre ' + U.dShort(l.start), encerrado: 'encerrado', pausado: 'pausado' }[S.lotStatus(l)]}</span></div><div class="track"><i style="width:${l.sold / l.qty * 100}%;--c:${S.lotStatus(l) === 'esgotado' ? 'var(--warn)' : 'var(--brand)'}"></i></div></div>`).join('') || '<p class="muted">Sem lotes.</p>'}</div></div>`; }).join('')}</div>`;
          body.addEventListener('click', (e) => { const g = e.target.closest('[data-goev]'); if (g) FV.go('evento-' + g.dataset.goev); });
        } else {
          body.innerHTML = `<div class="toolbar"><span class="muted" style="font-size:13px">Cupons valem no checkout da loja e de ingressos (validação demonstrativa).</span><span style="flex:1"></span><button class="btn sm primary" id="cp-new">${K.i('plus')}Novo cupom</button></div><div id="cp-tbl"></div>`;
          const ct = K.table({ id: 'coupons', key: 'id', rows: d.coupons, stack: true, cols: [
            { key: 'code', label: 'Código', render: (c) => `<span class="mono" style="font-weight:600">${c.code}</span>` },
            { key: 'value', label: 'Desconto', render: (c) => c.kind === 'pct' ? c.value + '%' : U.money(c.value) },
            { key: 'eventId', label: 'Aplica-se a', render: (c) => c.eventId ? U.esc(S.event(c.eventId)?.name || '—') : 'Toda a loja' },
            { key: 'uses', label: 'Usos', render: (c) => `<div style="min-width:110px"><div class="meter"><i style="width:${Math.min(100, c.uses / c.maxUses * 100)}%"></i></div><span class="muted" style="font-size:12px">${c.uses}/${c.maxUses}</span></div>` },
            { key: 'expires', label: 'Validade', render: (c) => `<span class="${c.expires < Date.now() ? 'faint' : ''}">${U.d(c.expires)}</span>` },
            { key: 'active', label: 'Ativo', render: (c) => `<input type="checkbox" class="switch" data-tg="${c.id}" ${c.active ? 'checked' : ''} aria-label="Ativar cupom ${c.code}">` },
          ] });
          body.querySelector('#cp-tbl').appendChild(ct.el);
          body.querySelector('#cp-new').onclick = () => K.modal({
            title: 'Novo cupom', width: 480,
            body: `<form id="cf" class="grid g2" style="gap:12px"><div class="field span2"><label>Código</label><input class="inp mono" name="code" placeholder="EX.: BRANCA15" style="text-transform:uppercase"></div><div class="field"><label>Tipo</label><select class="inp" name="kind"><option value="pct">Percentual</option><option value="value">Valor fixo</option></select></div><div class="field"><label>Valor</label><input class="inp num" name="value" type="number" min="0" step="0.01"></div><div class="field"><label>Limite de usos</label><input class="inp num" name="maxUses" type="number" min="1" value="100"></div><div class="field"><label>Válido até</label><input class="inp" name="expires" type="date" value="${U.isoDate(U.addDays(Date.now(), 30))}"></div><div class="field span2"><label>Evento (opcional)</label><select class="inp" name="eventId"><option value="">Toda a loja</option>${d.events.map((e) => `<option value="${e.id}">${U.esc(e.name)}</option>`).join('')}</select></div></form>`,
            foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="cok">Criar cupom</button>',
            onMount: (m, L) => m.querySelector('#cok').onclick = () => { const f = m.querySelector('#cf'); try { S.saveCoupon({ code: f.code.value, kind: f.kind.value, value: +f.value.value, maxUses: Math.floor(+f.maxUses.value), expires: U.eod(U.fromIso(f.expires.value)), eventId: f.eventId.value || null, active: true }); L.close(); K.toast('Cupom criado'); } catch (e) { K.formErr(f, /Código|existe/.test(e.message) ? 'code' : 'value', e.message); } },
          });
          body.addEventListener('change', (e) => { if (e.target.dataset.tg) { S.toggleCoupon(e.target.dataset.tg); K.toast('Cupom ' + (e.target.checked ? 'ativado' : 'desativado')); } });
        }
      };
      draw();
      K.tabs(el.querySelector('#t-tabs'), (t) => { tst.tab = t; draw(); });
      el.querySelector('#t-sale').onclick = () => FV.V.newSale();
      el.querySelector('#t-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'ingressos', () => TK_EXPORT, () => (tbl && tst.tab === 'emitidos' ? tbl.rows() : rows()), 'ingressos');
    },
  };

  // ---------- check-in (mobile first) ----------
  const ck = { ev: null, last: null, gate: 'Portaria A' };
  FV.V.checkin = {
    render(el) {
      const p = FV.params(); if (p && p.event) ck.ev = p.event;
      const d = S.get(), now = Date.now();
      const evs = d.events.filter((e) => e.status !== 'rascunho' && e.date > now - 2 * U.DAY).sort((a, b) => a.date - b.date);
      const past = d.events.filter((e) => e.status !== 'rascunho' && e.date <= now - 2 * U.DAY).sort((a, b) => b.date - a.date);
      if (!ck.ev || !S.event(ck.ev)) ck.ev = (evs[0] || past[0]).id;
      const e = S.event(ck.ev), es = S.eventStats(e.id);
      const recent = d.tickets.filter((t) => t.eventId === e.id && t.log.length).sort((a, b) => b.log[b.log.length - 1].t - a.log[a.log.length - 1].t).slice(0, 8);
      el.innerHTML = `<div class="ck">
        ${S.remote ? '' : `<div class="note-demo">${K.i('alert').replace('<svg', '<svg width="18" height="18" style="flex:none;stroke:currentColor;fill:none;stroke-width:1.8"')}<span><b>Validação demonstrativa e local.</b> Não substitui a validação atômica no servidor, que impede uso duplicado entre portarias.</span></div>`}
        <div class="field"><label for="ck-ev">Evento</label><select class="inp" id="ck-ev">${evs.map((x) => `<option value="${x.id}" ${x.id === e.id ? 'selected' : ''}>${U.esc(x.name)} · ${U.dShort(x.date)}</option>`).join('')}${past.length ? `<optgroup label="Encerrados">${past.map((x) => `<option value="${x.id}" ${x.id === e.id ? 'selected' : ''}>${U.esc(x.name)} · ${U.dShort(x.date)}</option>`).join('')}</optgroup>` : ''}</select></div>
        <div class="panel"><div class="pad" style="display:grid;gap:8px"><div class="counter"><span class="big">${es.checked}</span><span class="muted">de ${es.valid.length} ingressos válidos já entraram</span></div><div class="meter" style="height:10px"><i style="width:${es.valid.length ? es.checked / es.valid.length * 100 : 0}%;background:var(--accent)"></i></div></div></div>
        <form class="panel scan" id="ck-f" autocomplete="off"><label class="lab" for="ck-q">Código do ingresso ou nome</label><input class="inp" id="ck-q" placeholder="FMV-XXXX-XXXX" autofocus inputmode="text" autocapitalize="characters"><div class="row"><button class="btn primary" style="flex:1;height:44px">${K.i('check')}Validar</button><label class="btn" style="height:44px" title="Ler QR Code a partir de uma foto">${K.i('qr')}Foto do QR<input type="file" accept="image/*" capture="environment" class="sr" id="ck-img"></label></div><select class="inp" id="ck-gate" aria-label="Portaria">${['Portaria A', 'Portaria B', 'Portaria VIP'].map((g) => `<option ${ck.gate === g ? 'selected' : ''}>${g}</option>`).join('')}</select><div id="ck-sug"></div></form>
        <div id="ck-res">${ck.last ? resHTML(ck.last) : ''}</div>
        <section class="panel"><header><h3>Últimas validações</h3><span class="sub">${U.esc(e.name)}</span></header><div class="list-plain" style="margin-top:8px">${recent.map((t) => { const l = t.log[t.log.length - 1]; return `<a data-t="${t.id}"><span class="st ${/Revers/.test(l.text) ? 'warn' : 'ok'}"></span><span style="flex:1"><b style="font-weight:550">${U.esc(t.holder)}</b><br><span class="mono muted" style="font-size:12px">${t.code}</span></span><span class="muted nowrap" style="font-size:12.5px">${U.hm(l.t)} · ${U.esc(l.by)}</span></a>`; }).join('') || '<p class="muted" style="padding:0 16px">Nenhuma validação registrada ainda.</p>'}</div></section>
      </div>`;
      const q = el.querySelector('#ck-q');
      const validate = (tid) => { const r = S.checkin(tid, ck.gate); ck.last = r; if (!r.ok) FV.render(); if (navigator.vibrate) try { navigator.vibrate(r.ok ? 60 : [80, 60, 80]); } catch (e) { } };
      el.querySelector('#ck-ev').onchange = (x) => { ck.ev = x.target.value; ck.last = null; FV.render(); };
      el.querySelector('#ck-gate').onchange = (x) => (ck.gate = x.target.value);
      q.addEventListener('input', U.debounce(() => {
        const found = S.findTickets(e.id, q.value);
        el.querySelector('#ck-sug').innerHTML = q.value.length >= 2 ? (found.length ? `<div class="list-plain" style="border:1px solid var(--line);border-radius:8px">${found.map((t) => `<a data-pick="${t.id}" tabindex="0"><span style="flex:1"><b style="font-weight:550">${U.esc(t.holder)}</b><br><span class="mono muted" style="font-size:12px">${t.code}</span></span><span class="st ${t.cancelled ? 'bad' : t.used ? 'warn' : 'ok'}" style="font-size:12.5px">${t.cancelled ? 'Cancelado' : t.used ? 'Já utilizado' : 'Válido'}</span></a>`).join('')}</div>` : '<p class="muted" style="margin:0;font-size:13px">Nenhum ingresso deste evento corresponde.</p>') : '';
      }, 120));
      el.querySelector('#ck-f').onsubmit = (x) => {
        x.preventDefault();
        const code = q.value.trim().toUpperCase().replace(/\s/g, '');
        const t = d.tickets.find((tk) => tk.code === code || tk.code.replace(/-/g, '') === code.replace(/-/g, ''));
        if (!t) { const f = S.findTickets(e.id, q.value); if (f.length === 1) return validate(f[0].id); ck.last = { ok: false, code: 'naoencontrado', q: code }; FV.render(); return; }
        if (t.eventId !== e.id) { ck.last = { ok: false, code: 'outroevento', t }; FV.render(); return; }
        validate(t.id);
      };
      el.querySelector('#ck-sug').addEventListener('click', (x) => { const a = x.target.closest('[data-pick]'); if (a) validate(a.dataset.pick); });
      el.querySelector('#ck-img').onchange = async (x) => {
        const f = x.target.files[0]; if (!f) return;
        if (!('BarcodeDetector' in window)) return K.toast('Leitura de QR não suportada neste navegador — digite o código', 'info');
        try { const bmp = await createImageBitmap(f); const r = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(bmp); if (!r.length) return K.toast('Nenhum QR Code encontrado na imagem', 'bad'); q.value = r[0].rawValue; el.querySelector('#ck-f').requestSubmit(); } catch (er) { K.toast('Não foi possível ler a imagem', 'bad'); }
      };
      el.addEventListener('click', async (x) => {
        const rv = x.target.closest('[data-revert]'); if (rv) { const why = await K.confirm({ title: 'Reverter check-in?', text: 'A reversão libera o ingresso para nova entrada e fica registrada com seu nome.', ok: 'Reverter', danger: true, reason: 'Motivo da reversão (obrigatório)' }); if (why) { try { S.revertCheckin(rv.dataset.revert, why); ck.last = null; K.toast('Check-in revertido e registrado'); } catch (er) { K.err(er); } } return; }
        const t = x.target.closest('[data-t]'); if (t) { const tk = d.tickets.find((y) => y.id === t.dataset.t); ck.last = { ok: false, code: tk.used ? 'usado' : 'info', t: tk, info: true }; FV.render(); }
      });
      setTimeout(() => q.focus(), 50);
    },
  };
  const resHTML = (r) => {
    if (r.code === 'naoencontrado') return `<div class="ck-res bad"><h3>Não encontrado</h3><span class="who">Nenhum ingresso com o código <span class="mono">${U.esc(r.q)}</span>.</span></div>`;
    const t = r.t, o = S.order(t.orderId);
    const who = `<span class="who"><b>${U.esc(t.holder)}</b> · <span class="mono">${t.code}</span><br>${U.esc(S.type(t.typeId)?.name || '')} · ${U.esc(S.lot(t.lotId)?.name || '')} · pedido ${o.id}</span>`;
    if (r.ok) return `<div class="ck-res ok"><h3>Entrada liberada</h3>${who}<small>${U.dt(t.usedAt)} · ${U.esc(t.log[t.log.length - 1].by)}</small></div>`;
    if (r.code === 'usado') return `<div class="ck-res warn"><h3>${r.info ? 'Ingresso utilizado' : 'Já utilizado'}</h3>${who}<small>Entrada registrada em ${U.dt(t.usedAt)} por ${U.esc(t.log.filter((l) => /validada/.test(l.text)).slice(-1)[0]?.by || '—')}. Um ingresso não pode ser validado duas vezes.</small><button class="btn sm" data-revert="${t.id}" style="justify-self:start">Reverter check-in (autorizado)</button></div>`;
    if (r.code === 'outroevento') return `<div class="ck-res bad"><h3>Outro evento</h3>${who}<small>Este ingresso é de ${U.esc(S.event(t.eventId).name)}.</small></div>`;
    if (r.code === 'pagamento') return `<div class="ck-res bad"><h3>Pagamento não confirmado</h3>${who}<small>Status financeiro: ${C.FIN[o.fin].label}.</small></div>`;
    if (r.code === 'cancelado') return `<div class="ck-res bad"><h3>Ingresso cancelado</h3>${who}</div>`;
    return `<div class="ck-res ok"><h3>Válido</h3>${who}</div>`;
  };
})();
