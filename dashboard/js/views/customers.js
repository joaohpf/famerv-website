/* CRM — clientes fictícios; dados sensíveis mascarados por padrão. */
(() => {
  const { U, K, S, F, A, C, P } = FV;
  const st = { q: '', seg: 'all' };
  const SEG = [['all', 'Todos'], ['recorrentes', 'Recorrentes'], ['socios', 'Sócios'], ['inativos', 'Sem compra há 60 dias'], ['bloqueado', 'Bloqueados']];

  const rowsOf = () => {
    const now = Date.now(), q = U.norm(st.q).replace(/[.\-]/g, '');
    return S.get().customers.map((c) => ({ ...c, ...S.customerStats(c.id) })).filter((c) => {
      if (st.seg === 'recorrentes' && c.paid < 2) return false;
      if (st.seg === 'socios' && !c.socio) return false;
      if (st.seg === 'inativos' && c.last && now - c.last < 60 * U.DAY) return false;
      if (st.seg === 'bloqueado' && c.status !== 'bloqueado') return false;
      if (q && !U.norm(c.name + ' ' + c.email + ' ' + c.cpf.replace(/\D/g, '') + ' ' + c.phone.replace(/\D/g, '')).includes(q)) return false;
      return true;
    });
  };

  FV.V.clientes = {
    render(el) {
      const p = FV.params();
      const all = S.get().customers.map((c) => S.customerStats(c.id));
      const rec = all.filter((x) => x.paid >= 2).length;
      el.innerHTML = `<div class="ph"><div><h1>Clientes</h1><p>${U.n(all.length)} clientes fictícios · ${U.pct(rec / all.length, 0)} recorrentes · gasto médio de ${U.money(U.sum(all, (x) => x.spent) / all.length)} por cliente. CPF, e-mail e telefone mascarados por padrão.</p></div><div class="acts"><button class="btn" id="c-exp">${K.i('dl')}Exportar</button><button class="btn primary" id="c-new">${K.i('plus')}Novo cliente</button></div></div>
      <section class="panel"><div class="toolbar"><div class="inp-wrap">${K.i('search')}<input class="inp" id="c-q" placeholder="Nome, e-mail, CPF ou telefone" value="${U.esc(st.q)}" aria-label="Buscar clientes"></div><div class="seg" id="c-seg">${SEG.map(([k, l]) => `<button data-s="${k}" class="${st.seg === k ? 'on' : ''}">${l}</button>`).join('')}</div></div><div id="c-tbl"></div></section>`;
      const t = K.table({ id: 'customers', key: 'id', rows: rowsOf(), sort: { key: 'spent', dir: 'desc' }, onRow: (id, tr) => FV.V.openCustomer(id, tr), cols: [
        { key: 'name', label: 'Cliente', always: true, render: (c) => `<div class="cell-p"><span class="avatar sm" style="${c.socio ? 'background:var(--brand);color:#fff' : ''}">${U.initials(c.name)}</span><div><div class="t">${U.esc(c.name)}</div><div class="s">${U.esc(c.course)}${c.socio ? ' · sócio' : ''}</div></div></div>` },
        { key: 'email', label: 'E-mail', render: (c) => `<span class="muted">${U.esc(U.maskEmail(c.email))}</span>` },
        { key: 'phone', label: 'Telefone', hidden: innerWidth < 1300, render: (c) => `<span class="muted nowrap">${U.esc(U.maskPhone(c.phone))}</span>` },
        { key: 'createdAt', label: 'Cadastro', render: (c) => U.d(c.createdAt) },
        { key: 'orders', label: 'Pedidos', align: 'r' },
        { key: 'spent', label: 'Total gasto', align: 'r', render: (c) => U.money(c.spent) },
        { key: 'last', label: 'Última compra', align: 'r', sort: (c) => c.last || 0, render: (c) => c.last ? `<span class="nowrap">${U.ago(c.last)}</span>` : '<span class="faint">—</span>' },
        { key: 'status', label: 'Status', render: (c) => `<span class="st ${c.status === 'ativo' ? 'ok' : 'bad'}">${c.status === 'ativo' ? 'Ativo' : 'Bloqueado'}</span>` },
      ] });
      el.querySelector('#c-tbl').appendChild(t.el);
      el.querySelector('#c-q').addEventListener('input', U.debounce((e) => { st.q = e.target.value; t.set(rowsOf()); }, 160));
      K.seg(el.querySelector('#c-seg'));
      el.querySelector('#c-seg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { st.seg = b.dataset.s; t.set(rowsOf()); } });
      el.querySelector('#c-exp').onclick = (e) => {
        if (!P.can(S.role(), 'clientes', 'e')) return K.toast('Exportação de clientes restrita ao seu perfil', 'bad');
        K.exportMenu(e.currentTarget, 'clientes', () => [{ label: 'Nome', key: 'name' }, { label: 'E-mail (mascarado)', raw: (c) => U.maskEmail(c.email) }, { label: 'Cadastro', raw: (c) => U.d(c.createdAt) }, { label: 'Pedidos', key: 'orders' }, { label: 'Total gasto', raw: (c) => c.spent.toFixed(2).replace('.', ','), xraw: (c) => U.cents(c.spent) }, { label: 'Última compra', raw: (c) => c.last ? U.d(c.last) : '' }, { label: 'Status', key: 'status' }], () => t.rows(), 'clientes');
      };
      el.querySelector('#c-new').onclick = () => K.modal({
        title: 'Novo cliente', width: 480, text: 'Use apenas dados fictícios no ambiente demonstrativo.',
        body: '<form id="nf" class="stack" novalidate><div class="field"><label for="n1">Nome completo *</label><input class="inp" id="n1" name="name"></div><div class="field"><label for="n2">E-mail *</label><input class="inp" id="n2" name="email" type="email"></div><div class="field"><label for="n3">Telefone</label><input class="inp" id="n3" name="phone" placeholder="(64) 9____-____"></div></form>',
        foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="nok">Cadastrar</button>',
        onMount: (m, L) => m.querySelector('#nok').onclick = () => { const f = m.querySelector('#nf'); try { const c = S.createCustomer({ name: f.name.value, email: f.email.value.trim(), phone: f.phone.value }); L.close(); K.toast('Cliente cadastrado', 'ok', { label: 'Abrir', fn: () => FV.V.openCustomer(c.id) }); } catch (e) { K.formErr(f, /mail/i.test(e.message) ? 'email' : 'name', e.message); } },
      });
      if (p && p.open) setTimeout(() => FV.V.openCustomer(p.open), 60);
    },
  };

  FV.V.openCustomer = (id, from) => K.drawer({ width: 780, from, key: 'cli:' + id, html: '<div id="cd" class="dc"></div>', onMount: (d, L) => { let reveal = false; const paint = () => {
    const c = S.customer(id), s = S.customerStats(id), d0 = S.get();
    const os = S.ordersOf(id).slice().reverse();
    const tks = d0.tickets.filter((t) => t.customerId === id);
    const rfs = d0.refunds.filter((r) => r.customerId === id);
    const prods = {}; os.filter(F.isPaid).forEach((o) => o.items.filter((i) => i.kind === 'product').forEach((i) => { prods[i.productId] = (prods[i.productId] || 0) + i.qty; }));
    const journey = [{ t: c.createdAt, text: 'Cadastro realizado', k: 'note' }, ...os.map((o) => ({ t: o.createdAt, text: `${o.id} · ${U.money(o.total)} · ${C.FIN[o.fin].label}`, k: F.isPaid(o) ? 'ok' : o.fin === 'aguardando' ? 'fin' : 'bad', order: o.id })), ...tks.filter((t) => t.usedAt).map((t) => ({ t: t.usedAt, text: `Check-in · ${S.event(t.eventId).name}`, k: 'ful' })), ...rfs.map((r) => ({ t: r.createdAt, text: `Reembolso ${r.status === 'concluido' ? 'registrado' : 'solicitado'} · ${U.money(r.amount)}`, k: 'fin' }))].sort((a, b) => b.t - a.t);
    d.querySelector('#cd').innerHTML = `<header><span class="avatar lg" style="${c.socio ? 'background:var(--brand);color:#fff' : ''}">${U.initials(c.name)}</span><div class="t"><h2>${U.esc(c.name)}</h2><div class="sub"><span>${U.esc(c.course)}</span>${c.socio ? '<span class="tag brand">Sócio</span>' : ''}<span class="st ${c.status === 'ativo' ? 'ok' : 'bad'}">${c.status === 'ativo' ? 'Ativo' : 'Bloqueado'}</span><span>cliente desde ${U.d(c.createdAt)}</span></div></div><button class="icon-btn" id="cd-more" aria-label="Mais ações">${K.i('more')}</button><button class="icon-btn" data-close aria-label="Fechar">${K.i('x')}</button></header>
    <div class="body"><div class="stack" style="gap:20px">
      <div class="strip" style="border:1px solid var(--line);border-radius:8px">${[['Total gasto', U.money(s.spent)], ['Pedidos', s.orders], ['Gasto médio', U.money(s.avg)], ['Ingressos', tks.length], ['Reembolsos', U.money(U.sum(rfs.filter((r) => r.status === 'concluido'), (r) => r.amount))]].map(([l, v]) => `<button><span class="l">${l}</span><span class="v">${v}</span></button>`).join('')}</div>
      <div class="grid g2" style="gap:20px">
        <div><div class="row between" style="margin-bottom:8px"><span class="lab">Informações pessoais</span><button class="btn sm ghost" id="cd-rev">${K.i(reveal ? 'lock' : 'eye')}${reveal ? 'Ocultar' : 'Revelar'}</button></div>
          <dl class="kv"><dt>E-mail</dt><dd>${U.esc(reveal ? c.email : U.maskEmail(c.email))}</dd><dt>Telefone</dt><dd class="nowrap">${U.esc(reveal ? c.phone : U.maskPhone(c.phone))}</dd><dt>CPF</dt><dd class="mono">${reveal ? U.esc(c.cpf) : U.maskCPF(c.cpf)}</dd><dt>Vínculo</dt><dd>${U.esc(c.course)}</dd></dl>
          <p class="faint" style="font-size:12px;margin:8px 0 0">Dados fictícios. A visualização de dados sensíveis é registrada no histórico.</p>
          <div class="lab" style="margin:18px 0 8px">Produtos adquiridos</div>
          <div class="row" style="gap:8px">${Object.entries(prods).map(([pid, q]) => `<button class="thumb lg" data-prod="${pid}" title="${U.esc(S.product(pid).name)} · ${q} un." style="border:0;padding:0;cursor:pointer;position:relative">${A.product(S.product(pid))}<span class="tag" style="position:absolute;right:2px;bottom:2px">${q}</span></button>`).join('') || '<span class="muted">Nenhum produto.</span>'}</div>
          <div class="lab" style="margin:18px 0 8px">Ingressos</div>
          <div class="list-plain" style="margin:0 -16px">${tks.slice(-5).reverse().map((t) => `<a data-ev="${t.eventId}"><span class="mono" style="font-size:12.5px">${t.code}</span><span style="flex:1;font-size:13px">${U.esc(S.event(t.eventId).name)}</span><span class="st ${t.cancelled ? 'bad' : t.used ? 'ok' : 'brand'}" style="font-size:12.5px">${t.cancelled ? 'Cancelado' : t.used ? 'Utilizado' : 'Válido'}</span></a>`).join('') || '<p class="muted" style="padding:0 16px;margin:0">Nenhum ingresso.</p>'}</div>
        </div>
        <div><div class="lab" style="margin-bottom:10px">Jornada do cliente</div><ul class="tl">${journey.slice(0, 14).map((j) => `<li class="${j.k}">${j.order ? `<button class="lnk" data-order="${j.order}" style="color:inherit;text-align:left">${U.esc(j.text)}</button>` : U.esc(j.text)}<small>${U.dt(j.t)}</small></li>`).join('')}</ul></div>
      </div>
      <div><div class="row between" style="margin-bottom:6px"><span class="lab">Histórico de pagamentos</span><button class="lnk" id="cd-all" style="font-size:13px">Ver pedidos na listagem →</button></div>
        <table class="tbl compact"><thead><tr><th>Pedido</th><th>Data</th><th>Forma</th><th>Status</th><th class="r">Valor</th></tr></thead><tbody>${os.slice(0, 8).map((o) => `<tr class="click" data-order="${o.id}"><td class="mono">${o.id}</td><td>${U.d(o.createdAt)}</td><td>${C.METHODS[o.method].label}</td><td>${K.fin(o.fin)}</td><td class="r">${U.money(o.total)}</td></tr>`).join('')}</tbody></table></div>
      <div><div class="lab" style="margin-bottom:8px">Observações administrativas</div>${c.notes.map((n) => `<div style="background:var(--surface-2);border-radius:8px;padding:9px 11px;font-size:13.5px;margin-bottom:8px">${U.esc(n.text)}<div class="faint" style="font-size:12px">${U.esc(n.by)} · ${U.dt(n.t)}</div></div>`).join('')}<form id="cd-note" class="row"><input class="inp" name="t" placeholder="Adicionar observação" style="flex:1"><button class="btn">Adicionar</button></form></div>
    </div></div>
    <footer><button class="btn" id="cd-sale">${K.i('cart')}Nova venda para este cliente</button><button class="btn primary" data-close>Concluir</button></footer>`;
    const q = (x) => d.querySelector(x);
    q('#cd-rev').onclick = () => { if (!reveal && !P.can(S.role(), 'clientes', 'e')) return K.toast('Seu perfil não pode revelar dados sensíveis', 'bad'); reveal = !reveal; if (reveal) S.revealLog(id); paint(); };
    q('#cd-note').onsubmit = (e) => { e.preventDefault(); const t = e.target.t.value.trim(); if (t.length < 3) return; S.addCustomerNote(id, t); };
    q('#cd-all').onclick = () => { L.close(true); FV.go('pedidos', { customer: id, scope: 'all' }); };
    q('#cd-sale').onclick = () => FV.V.newSale({ customer: id });
    q('#cd-more').onclick = (e) => K.menu(e.currentTarget, [c.status === 'ativo' ? { label: 'Bloquear cliente', icon: 'lock', danger: true, fn: async () => { if (await K.confirm({ title: 'Bloquear cliente?', text: 'Clientes bloqueados não aparecem em campanhas e exigem revisão em novas compras (demonstrativo).', ok: 'Bloquear', danger: true })) S.setCustomerStatus(id, 'bloqueado'); } } : { label: 'Reativar cliente', icon: 'check', fn: () => S.setCustomerStatus(id, 'ativo') }, { label: 'Copiar ID', icon: 'copy', fn: () => K.copy(id) }], { alignRight: true });
    q('.body').addEventListener('click', (e) => { const o = e.target.closest('[data-order]'); if (o) return FV.V.openOrder(o.dataset.order); const pr = e.target.closest('[data-prod]'); if (pr) return FV.V.openProduct(pr.dataset.prod); const ev = e.target.closest('[data-ev]'); if (ev) { L.close(true); FV.go('evento-' + ev.dataset.ev); } });
  }; L.refresh = paint; paint(); } });
})();
