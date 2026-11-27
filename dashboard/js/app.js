/* Shell: navegação, topbar, período global, command center, notificações, tema e atalhos. */
(() => {
  const { U, K, S, A, P, Ch } = FV;
  FV.V = FV.V || {};

  // 4º item = true → só aparece com "Mostrar mais detalhes"
  const NAV = [
    ['Início', [['visao-geral', 'Resumo', 'home'], ['atividade', 'Atividade recente', 'pulse', true]]],
    ['Loja', [['pedidos', 'Pedidos', 'cart'], ['produtos', 'Produtos', 'shirt'], ['categorias', 'Categorias', 'tag', true], ['estoque', 'Estoque', 'box'], ['clientes', 'Clientes', 'users']]],
    ['Eventos', [['eventos', 'Eventos', 'cal'], ['ingressos', 'Ingressos', 'ticket', true], ['checkin', 'Check-in', 'scan']]],
    ['Dinheiro', [['financeiro', 'Financeiro', 'wallet'], ['transacoes', 'Pagamentos recebidos', 'list', true], ['recebimentos', 'Repasses', 'inbox', true], ['reembolsos', 'Reembolsos', 'undo']]],
    ['Relatórios', [['relatorios', 'Relatórios', 'file'], ['analises', 'Análises', 'chart', true]]],
    ['Equipe', [['usuarios', 'Equipe e acessos', 'shield'], ['configuracoes', 'Configurações', 'gear'], ['historico', 'Histórico de ações', 'history', true]]],
  ];
  FV.simple = () => document.documentElement.dataset.mode !== 'full';
  FV.setMode = (m) => { document.documentElement.dataset.mode = m; try { localStorage.setItem('famerv-mode', m); } catch (e) { } render(); };
  try { document.documentElement.dataset.mode = localStorage.getItem('famerv-mode') || 'simple'; } catch (e) { document.documentElement.dataset.mode = 'simple'; }
  const ROUTES = {}; NAV.forEach(([g, items]) => items.forEach(([id, label, icon]) => (ROUTES[id] = { id, label, icon, group: g })));
  ROUTES.evento = { id: 'evento', label: 'Evento', icon: 'cal', group: 'Eventos', parent: 'eventos' };
  FV.ROUTES = ROUTES;

  // ---------- período global ----------
  const PERIODS = [['hoje', 'Hoje'], ['7d', 'Últimos 7 dias'], ['30d', 'Últimos 30 dias'], ['mes', 'Mês atual'], ['mesant', 'Mês anterior'], ['custom', 'Personalizado']];
  FV.PERIODS = PERIODS;
  const mkRange = (key, from, to) => {
    const now = Date.now(), t = U.sod(now); const d = new Date(t);
    switch (key) {
      case 'hoje': return { key, from: t, to: now };
      case '7d': return { key, from: U.addDays(t, -6), to: now };
      case '30d': return { key, from: U.addDays(t, -29), to: now };
      case 'mes': return { key, from: new Date(d.getFullYear(), d.getMonth(), 1).getTime(), to: now };
      case 'mesant': return { key, from: new Date(d.getFullYear(), d.getMonth() - 1, 1).getTime(), to: new Date(d.getFullYear(), d.getMonth(), 1).getTime() - 1 };
      case 'custom': return { key, from: U.sod(from), to: Math.min(U.eod(to), now) };
    }
  };
  FV.mkRange = mkRange;
  FV.period = mkRange('30d');
  FV.periodLabel = (r = FV.period) => r.key === 'custom' ? `${U.d(r.from)} – ${U.d(r.to)}` : PERIODS.find((p) => p[0] === r.key)[1];
  FV.setPeriod = (r) => { FV.period = r; renderTop(); render(true); };

  // ---------- navegação ----------
  let params = null, current = null;
  const scrolls = {};
  FV.go = (route, p) => { params = p || null; if (location.hash.slice(1) === route) render(); else location.hash = route; };
  FV.params = () => { const p = params; params = null; return p; };
  const parse = () => { const h = decodeURIComponent(location.hash.slice(1)) || 'visao-geral'; if (h.startsWith('evento-')) return { route: 'evento', id: h.slice(7) }; return { route: ROUTES[h] ? h : 'visao-geral' }; };

  // ---------- shell ----------
  document.body.insertAdjacentHTML('afterbegin', `
  <div class="app" id="app">
    <nav class="sb" aria-label="Navegação principal">
      <div class="sb-head"><a class="brand" href="#visao-geral">${A.mark(30)}<span class="brand-txt"><b>FAMERV</b><small>Central de comando</small></span></a></div>
      <div class="sb-nav" id="sbNav"></div>
      <div class="sb-ticker" id="ticker"></div>
      <div class="sb-foot"><a class="nav" href="#" id="collapse" role="button" aria-label="Recolher menu">${K.i('side')}<span class="lbl">Recolher menu</span><kbd class="cnt" style="margin-left:auto">[</kbd></a></div>
    </nav>
    <div class="main">
      <header class="top" id="top"></header>
      <main class="page" id="page" tabindex="-1"></main>
    </div>
  </div>`);
  const app = U.$('#app'), page = U.$('#page'), top = U.$('#top');

  const renderNav = () => {
    const d = S.get(), role = S.role();
    const cnt = {
      pedidos: d.orders.filter((o) => o.hasProducts && ['aprovado', 'parcial'].includes(o.fin) && ['recebido', 'separacao'].includes(o.ful)).length,
      estoque: d.products.filter((p) => p.status === 'publicado' && ['low', 'out'].includes(S.productLevel(p))).length,
      reembolsos: d.refunds.filter((r) => r.status === 'solicitado').length,
    };
    const cur = parse().route;
    U.$('#sbNav').innerHTML = NAV.map(([g, items]) => `<div class="sb-group"><span>${g}</span>${items.filter((x) => !(x[3] && FV.simple()) || cur === x[0]).map(([id, label, icon]) => {
      const can = P.can(role, P.ROUTE_MOD[id]); const on = cur === id || (ROUTES[cur] && ROUTES[cur].parent === id);
      return `<a class="nav ${on ? 'on' : ''} ${can ? '' : 'locked'}" href="#${id}" ${on ? 'aria-current="page"' : ''} title="${label}">${K.i(can ? icon : 'lock')}<span class="lbl">${label}</span>${cnt[id] ? `<span class="cnt ${id === 'reembolsos' ? 'hot' : ''}">${cnt[id]}</span>` : ''}</a>`;
    }).join('')}</div>`).join('') + `<button class="nav-mode" id="modeBtn">${K.i(FV.simple() ? 'plus' : 'x')}<span class="lbl">${FV.simple() ? 'Mostrar mais detalhes' : 'Voltar ao modo simples'}</span></button>`;
    U.$('#modeBtn').onclick = () => FV.setMode(FV.simple() ? 'full' : 'simple');
    // ticker do dia
    U.$('#ticker').classList.toggle('hide', !P.can(role, 'financeiro') || FV.simple());
    const today = mkRange('hoje'), c = FV.F.compute(S.fin(), today);
    const s14 = FV.F.series(S.fin(), mkRange('custom', U.addDays(Date.now(), -13), Date.now())).gross;
    U.$('#ticker').innerHTML = `<span class="muted">Hoje · bruto</span><b>${U.money(c.gross)}</b><span class="muted">${c.paidOrders} pedidos aprovados</span>${Ch.spark(s14, 'var(--brand)', 200, 26)}`;
  };

  const renderTop = () => {
    const pr = parse(); const r = ROUTES[pr.route];
    const unread = S.get().notifications.filter((n) => !n.read).length;
    const role = S.role(), me = S.me();
    const evName = pr.route === 'evento' && S.event(pr.id) ? S.event(pr.id).name : '';
    top.innerHTML = `
      <button class="icon-btn" id="mnav" aria-label="Abrir menu" style="display:none">${K.i('menu')}</button>
      <nav class="crumbs" aria-label="Trilha"><a href="#visao-geral" class="mid-c">FAMERV</a><span class="mid-c">/</span><span class="mid-c">${r.group}</span><span class="mid-c">/</span>${r.parent ? `<a href="#${r.parent}">${ROUTES[r.parent].label}</a><span>/</span><b>${U.esc(evName)}</b>` : `<b>${r.label}</b>`}</nav>
      <span class="grow"></span>
      <button class="btn sm" id="periodBtn" aria-haspopup="menu" title="Período global">${K.i('cal')}<span>${U.esc(FV.periodLabel())}</span>${K.i('down')}</button>
      <button class="search-btn" id="cmdBtn" aria-label="Pesquisar e executar comandos">${K.i('search')}<span>Buscar…</span><kbd>${navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'} K</kbd></button>
      <button class="icon-btn" id="quickBtn" aria-label="Ações rápidas" title="Ações rápidas">${K.i('plus')}</button>
      <button class="icon-btn" id="themeBtn" aria-label="Alternar tema claro/escuro" title="Alternar tema">${K.i(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
      <button class="icon-btn" id="bellBtn" aria-label="Notificações (${unread} não lidas)">${K.i('bell')}${unread ? `<span class="dot">${unread > 9 ? '9+' : unread}</span>` : ''}</button>
      ${S.remote ? '' : '<span class="env" title="Dados de exemplo — nada aqui movimenta dinheiro de verdade">Exemplo</span>'}
      <button class="icon-btn" id="meBtn" aria-label="Perfil e perfil de visualização"><span class="avatar sm" style="${role !== me.role ? 'background:var(--accent);color:#15171B' : ''}">${U.initials(me.name)}</span></button>`;
    if (innerWidth <= 900) U.$('#mnav').style.display = 'inline-grid';
    U.$('#mnav').onclick = () => app.classList.add('mobile-open');
    U.$('#cmdBtn').onclick = openCmd;
    U.$('#themeBtn').onclick = (e) => toggleTheme(e.currentTarget);
    U.$('#bellBtn').onclick = openNotifs;
    U.$('#quickBtn').onclick = (e) => K.menu(e.currentTarget, quickActions(), { alignRight: true });
    U.$('#periodBtn').onclick = (e) => periodMenu(e.currentTarget);
    U.$('#meBtn').onclick = (e) => K.menu(e.currentTarget, [
      { head: `${me.name} · ${P.ROLES[me.role].label}` },
      { head: 'Visualizar sistema como (demonstração)' },
      ...Object.entries(P.ROLES).map(([k, v]) => ({ label: v.label, on: role === k, fn: () => { S.setViewAs(k); K.toast(`Visualizando como ${v.label} — permissões apenas no frontend`, 'info'); } })),
      '-', { label: FV.simple() ? 'Mostrar mais detalhes' : 'Voltar ao modo simples', icon: 'eye', fn: () => FV.setMode(FV.simple() ? 'full' : 'simple') }, { label: 'Atalhos de teclado', icon: 'bolt', fn: shortcuts }, { label: 'Configurações', icon: 'gear', fn: () => FV.go('configuracoes') },
    ], { alignRight: true });
  };

  const periodMenu = (btn) => K.menu(btn, [
    { head: 'Período dos indicadores' },
    ...PERIODS.filter((p) => p[0] !== 'custom').map(([k, l]) => ({ label: l, on: FV.period.key === k, fn: () => FV.setPeriod(mkRange(k)) })),
    '-',
    { html: `<div style="padding:6px 9px 8px;display:grid;gap:8px"><span class="lab">Personalizado</span><div class="row" style="gap:6px;flex-wrap:nowrap"><input type="date" class="inp" id="pf" value="${U.isoDate(FV.period.from)}" max="${U.isoDate(Date.now())}" style="height:32px"><input type="date" class="inp" id="pt" value="${U.isoDate(FV.period.to)}" max="${U.isoDate(Date.now())}" style="height:32px"></div><button class="btn sm primary" id="papply">Aplicar intervalo</button></div>` },
  ], { alignRight: true, keep: false, onMount: (m, close) => m.querySelector('#papply').onclick = () => {
    const a = m.querySelector('#pf').value, b = m.querySelector('#pt').value;
    if (!a || !b || a > b) return K.toast('Intervalo inválido', 'bad');
    close(); FV.setPeriod(mkRange('custom', U.fromIso(a), U.fromIso(b)));
  } });

  const quickActions = () => [
    { label: 'Nova venda demonstrativa', icon: 'cart', fn: () => FV.V.newSale() },
    { label: 'Novo produto', icon: 'shirt', fn: () => FV.V.editProduct() },
    { label: 'Novo evento', icon: 'cal', fn: () => FV.V.editEvent() },
    { label: 'Movimentar estoque', icon: 'box', fn: () => FV.V.stockMove() },
    { label: 'Abrir check-in', icon: 'scan', fn: () => FV.go('checkin') },
  ];
  FV.quickActions = quickActions;

  // ---------- tema ----------
  const setTheme = (t) => { document.documentElement.dataset.theme = t; try { localStorage.setItem('famerv-theme', t); } catch (e) { } };
  const toggleTheme = (btn) => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || U.reduced()) { setTheme(next); renderTop(); return; }
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => { setTheme(next); renderTop(); });
    vt.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] }, { duration: 520, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => { });
  };
  try { setTheme(localStorage.getItem('famerv-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); } catch (e) { setTheme('light'); }

  // ---------- notificações ----------
  const NI = { pedido: 'cart', pagamento: 'wallet', estoque: 'box', evento: 'cal', lote: 'ticket', reembolso: 'undo', recebimento: 'inbox', admin: 'shield' };
  const openNotifs = () => {
    let filter = 'all';
    const body = () => {
      const ns = S.get().notifications.filter((n) => filter === 'all' || !n.read);
      return ns.length ? ns.map((n) => `<div class="notif ${n.read ? '' : 'unread'}" data-id="${n.id}" tabindex="0" role="button"><span class="ni">${K.i(NI[n.kind] || 'bell')}</span><div><div class="nt">${U.esc(n.text)}</div><small>${U.ago(n.t)} · ${U.dt(n.t)}</small></div></div>`).join('') : A.empty('Tudo em dia', 'Nenhuma notificação não lida.');
    };
    K.drawer({
      width: 420, key: 'notif',
      html: `<header><div class="t"><h2>Notificações</h2><div class="sub"><div class="seg" id="nf"><button class="on" data-f="all">Todas</button><button data-f="unread">Não lidas</button></div></div></div><button class="btn sm ghost" id="nall">Marcar todas como lidas</button><button class="icon-btn" data-close aria-label="Fechar">${K.i('x')}</button></header><div class="body" style="padding:0" id="nbody">${body()}</div>`,
      onMount: (d, L) => {
        K.seg(d.querySelector('#nf'));
        d.querySelector('#nf').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { filter = b.dataset.f; d.querySelector('#nbody').innerHTML = body(); } });
        d.querySelector('#nall').onclick = () => { S.markAllRead(); d.querySelector('#nbody').innerHTML = body(); };
        d.querySelector('#nbody').addEventListener('click', (e) => {
          const n = e.target.closest('.notif'); if (!n) return;
          const x = S.get().notifications.find((y) => y.id === n.dataset.id); S.markRead(x.id); L.close(true);
          if (x.link) FV.go(x.link.route, x.link.id ? { open: x.link.id } : null);
        });
      },
    });
  };

  // ---------- command center ----------
  const openCmd = () => {
    if (U.$('.cmd')) return;
    const ret = document.activeElement;
    const sc = U.h('<div class="scrim modal-scrim"></div>');
    const el = U.h(`<div class="cmd" role="dialog" aria-modal="true" aria-label="Central de comandos"><div class="q">${K.i('search')}<input id="cq" placeholder="Busque pedidos, clientes, produtos, eventos ou digite um comando…" autocomplete="off" aria-controls="clist" role="combobox" aria-expanded="true"></div><div class="list" id="clist" role="listbox"></div><div class="foot"><span><kbd>↑</kbd> <kbd>↓</kbd> navegar</span><span><kbd>↵</kbd> abrir</span><span><kbd>esc</kbd> fechar</span><span style="margin-left:auto">Dica: “#10234”, “@nome”, “&gt;” para ações</span></div></div>`);
    document.body.append(sc, el);
    let items = [], sel = 0;
    const layer = { close: () => { layers_remove(); sc.remove(); el.remove(); ret && ret.focus && ret.focus(); } };
    const layers_remove = () => { };
    const q = el.querySelector('#cq'), list = el.querySelector('#clist');
    const hl = (t, s) => { if (!s) return U.esc(t); const i = U.norm(t).indexOf(U.norm(s)); return i < 0 ? U.esc(t) : U.esc(t.slice(0, i)) + '<mark>' + U.esc(t.slice(i, i + s.length)) + '</mark>' + U.esc(t.slice(i + s.length)); };
    const build = () => {
      const raw = q.value.trim(); let s = raw; const d = S.get();
      let mode = 'all'; if (s.startsWith('>')) { mode = 'act'; s = s.slice(1).trim(); } else if (s.startsWith('#')) { mode = 'ord'; s = s.slice(1); } else if (s.startsWith('@')) { mode = 'cli'; s = s.slice(1); }
      const n = U.norm(s); const out = [];
      const acts = [...quickActions(), { label: 'Exportar pedidos (CSV)', icon: 'dl', fn: () => FV.go('pedidos', { export: 'csv' }) }, { label: 'Acessar relatórios', icon: 'file', fn: () => FV.go('relatorios') }, { label: 'Alternar tema claro/escuro', icon: 'moon', fn: () => toggleTheme(U.$('#themeBtn')) }, { label: 'Atalhos de teclado', icon: 'bolt', fn: shortcuts }, { label: 'Restaurar dados demonstrativos', icon: 'undo', fn: () => FV.go('configuracoes', { reset: 1 }) }];
      if (mode === 'all' || mode === 'act') acts.filter((a) => !n || U.norm(a.label).includes(n)).slice(0, mode === 'act' ? 20 : (n ? 4 : 5)).forEach((a) => out.push({ g: 'Ações', label: a.label, icon: a.icon, fn: a.fn }));
      if (mode === 'all') Object.values(ROUTES).filter((r) => !r.parent && (!n || U.norm(r.label).includes(n) || U.norm(r.group).includes(n))).slice(0, n ? 5 : 8).forEach((r) => out.push({ g: 'Ir para', label: r.label, sub: r.group, icon: r.icon, fn: () => FV.go(r.id) }));
      if (n.length >= 2 || mode === 'ord') {
        if (mode !== 'cli' && mode !== 'act') d.orders.filter((o) => o.id.toLowerCase().includes(n) || String(o.number).includes(n) || (mode === 'all' && U.norm(S.customer(o.customerId).name).includes(n))).slice(-6).reverse().forEach((o) => out.push({ g: 'Pedidos', label: `${o.id} · ${S.customer(o.customerId).name}`, sub: U.money(o.total) + ' · ' + U.dShort(o.createdAt), icon: 'cart', fn: () => FV.go('pedidos', { open: o.id }) }));
        if (mode === 'all' || mode === 'cli') d.customers.filter((c) => U.norm(c.name).includes(n) || c.email.includes(n)).slice(0, 5).forEach((c) => out.push({ g: 'Clientes', label: c.name, sub: U.maskEmail(c.email), icon: 'users', fn: () => FV.go('clientes', { open: c.id }) }));
        if (mode === 'all') d.products.filter((p) => U.norm(p.name).includes(n) || U.norm(p.sku).includes(n)).slice(0, 5).forEach((p) => out.push({ g: 'Produtos', label: p.name, sub: p.sku, thumb: A.product(p), fn: () => FV.go('produtos', { open: p.id }) }));
        if (mode === 'all') d.events.filter((e) => U.norm(e.name).includes(n)).slice(0, 4).forEach((e) => out.push({ g: 'Eventos', label: e.name, sub: U.dLong(e.date), icon: 'cal', fn: () => FV.go('evento-' + e.id) }));
      }
      items = out; sel = 0;
      let g = '';
      list.innerHTML = out.length ? out.map((it, i) => (it.g !== g ? `<div class="grp">${(g = it.g)}</div>` : '') + `<div class="it ${i === 0 ? 'on' : ''}" role="option" data-i="${i}" id="ci${i}"><span class="ic">${it.thumb ? `<span class="thumb">${it.thumb}</span>` : K.i(it.icon)}</span><span class="tx">${hl(it.label, s)}${it.sub ? `<small>${U.esc(it.sub)}</small>` : ''}</span><span class="hint">${it.g === 'Ações' ? 'executar' : 'abrir'}</span></div>`).join('') : A.empty('Nada encontrado', 'Tente outro termo: número do pedido, nome, SKU ou evento.');
      q.setAttribute('aria-activedescendant', out.length ? 'ci0' : '');
    };
    const move = (k) => { const its = U.$$('.it', list); if (!its.length) return; its[sel].classList.remove('on'); sel = (sel + k + its.length) % its.length; its[sel].classList.add('on'); its[sel].scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', its[sel].id); };
    const run = (i) => { const it = items[i]; if (!it) return; close(); setTimeout(() => it.fn(), 10); };
    const close = () => { document.removeEventListener('keydown', key, true); sc.remove(); el.remove(); };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); ret && ret.focus && ret.focus(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    };
    document.addEventListener('keydown', key, true);
    q.addEventListener('input', build);
    list.addEventListener('click', (e) => { const it = e.target.closest('.it'); if (it) run(+it.dataset.i); });
    list.addEventListener('mousemove', (e) => { const it = e.target.closest('.it'); if (it && +it.dataset.i !== sel) { U.$$('.it', list)[sel].classList.remove('on'); sel = +it.dataset.i; it.classList.add('on'); } });
    sc.onclick = close;
    build(); q.focus();
  };
  FV.openCmd = openCmd;

  const shortcuts = () => K.modal({
    title: 'Atalhos de teclado', width: 460,
    body: `<dl class="kv">${[['⌘/Ctrl K ou /', 'Central de comandos'], ['G depois V', 'Visão geral'], ['G depois O', 'Pedidos'], ['G depois P', 'Produtos'], ['G depois S', 'Estoque'], ['G depois C', 'Clientes'], ['G depois E', 'Eventos'], ['G depois F', 'Visão financeira'], ['G depois R', 'Relatórios'], ['N', 'Nova venda demonstrativa'], ['[', 'Recolher/expandir menu'], ['T', 'Alternar tema'], ['Esc', 'Fechar painel']].map(([a, b]) => `<dt><kbd>${a}</kbd></dt><dd>${b}</dd>`).join('')}</dl>`,
    foot: '<button class="btn primary" data-close>Entendi</button>',
  });

  // ---------- render ----------
  let rendering = false;
  const render = (keepScroll) => {
    const pr = parse(); const r = ROUTES[pr.route];
    if (current && current !== location.hash) scrolls[current] = scrollY;
    const isNew = current !== location.hash; current = location.hash;
    renderNav(); renderTop();
    app.classList.remove('mobile-open');
    const mod = P.ROUTE_MOD[pr.route];
    if (!P.can(S.role(), mod)) {
      page.innerHTML = `<div class="ph"><div><h1>${r.label}</h1></div></div>${A.empty('Acesso restrito ao seu perfil', `O perfil <b>${P.ROLES[S.role()].label}</b> não visualiza este módulo. Esta restrição é uma demonstração no frontend — em produção, a autorização é garantida pelo backend.`, `<button class="btn" id="backMe">Voltar ao perfil completo</button>`)}`;
      const b = U.$('#backMe'); if (b) b.onclick = () => S.setViewAs(S.me().role);
      return;
    }
    const v = FV.V[pr.route];
    rendering = true;
    try { page.innerHTML = ''; if (isNew) { page.classList.remove('enter'); void page.offsetWidth; page.classList.add('enter'); } v.render(page, pr.id); }
    catch (e) { console.error(e); page.innerHTML = A.empty('Não foi possível carregar este módulo', U.esc(e.message), '<button class="btn" onclick="location.reload()">Recarregar</button>'); }
    rendering = false;
    document.title = `${r.label} · FAMERV Admin`;
    if (isNew) { scrollTo(0, keepScroll ? scrollY : (scrolls[location.hash] || 0)); if (!keepScroll) page.focus({ preventScroll: true }); }
  };
  FV.render = render;

  window.addEventListener('hashchange', () => { K.closeDrawers(); render(); });
  U.$('#collapse').onclick = (e) => { e.preventDefault(); app.classList.toggle('collapsed'); try { localStorage.setItem('famerv-sb', app.classList.contains('collapsed') ? '1' : ''); } catch (er) { } };
  document.addEventListener('click', (e) => { if (app.classList.contains('mobile-open') && !e.target.closest('.sb') && !e.target.closest('#mnav')) app.classList.remove('mobile-open'); });
  addEventListener('resize', U.debounce(() => { const m = U.$('#mnav'); if (m) m.style.display = innerWidth <= 900 ? 'inline-grid' : 'none'; }, 100));

  // re-render reativo quando o estado muda
  const rerender = U.debounce(() => {
    const y = scrollY; renderNav(); renderTop();
    const v = FV.V[parse().route];
    if (v && !v.static && !U.$('.modal') && P.can(S.role(), P.ROUTE_MOD[parse().route])) { page.innerHTML = ''; v.render(page, parse().id); scrollTo(0, y); }
    else if (!v || !P.can(S.role(), P.ROUTE_MOD[parse().route])) render();
    const top = K.topLayer(); if (top && top.refresh) top.refresh();
  }, 60);
  S.on((what) => {
    if (what === 'persist-fail') return K.toast('Persistência local indisponível — alterações valem só nesta sessão', 'info');
    if (what === 'role') return render();
    rerender();
  });
  FV.refreshSoon = rerender;

  // atalhos
  let gMode = 0;
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); return; }
    if (e.target.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey || K.topLayer() || U.$('.cmd')) return;
    const k = e.key.toLowerCase();
    if (gMode && Date.now() - gMode < 1200) {
      const map = { v: 'visao-geral', o: 'pedidos', p: 'produtos', s: 'estoque', c: 'clientes', e: 'eventos', f: 'financeiro', r: 'relatorios', i: 'ingressos', t: 'transacoes' };
      gMode = 0; if (map[k]) { e.preventDefault(); FV.go(map[k]); } return;
    }
    if (k === 'g') { gMode = Date.now(); return; }
    if (k === '/') { e.preventDefault(); openCmd(); }
    else if (k === '[') U.$('#collapse').click();
    else if (k === 'n') FV.V.newSale();
    else if (k === 't') toggleTheme(U.$('#themeBtn'));
    else if (k === '?') shortcuts();
  });

  // expiração periódica de reservas
  setInterval(() => { const n = S.expire(); if (n) K.toast(`${n} reserva(s) expirada(s) liberada(s) no estoque`, 'info'); }, 60e3);

  FV.boot = async () => {
    try { if (localStorage.getItem('famerv-sb')) app.classList.add('collapsed'); } catch (e) { }
    await S.load();
    if (S.remote) FV.remoteBanner(S.remote);
    const b = U.$('#boot'); if (b) { b.style.opacity = 0; setTimeout(() => b.remove(), 300); }
    render();
  };
})();
