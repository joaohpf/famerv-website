/* Produtos, editor, categorias e estoque. */
(() => {
  const { U, K, S, F, A, C, I, Ch } = FV;
  const st = { q: '', status: 'all', cat: '', view: 'table', level: '', coll: '' };
  const STATUS = { publicado: ['Publicado', 'ok'], rascunho: ['Rascunho', 'mute ring'], agendado: ['Agendado', 'warn'], arquivado: ['Arquivado', 'mute'] };
  const pst = (p) => `<span class="st ${STATUS[p.status][1]}">${STATUS[p.status][0]}${p.status === 'agendado' ? ` <span class="muted">· ${U.dShort(p.launchAt)}</span>` : ''}</span>`;
  const levelBar = (p) => {
    const vs = S.variantsOf(p.id).filter((v) => !v.retired), min = p.min ?? S.get().settings.lowStock;
    return `<span class="row" style="gap:2px;flex-wrap:nowrap;width:${Math.min(96, vs.length * 8)}px" title="Disponibilidade por variação">${vs.map((v) => { const a = I.available(v); return `<i style="flex:1;height:14px;border-radius:2px;background:${a <= 0 ? 'var(--bad)' : a <= min ? 'var(--warn)' : 'var(--ok)'};opacity:${a <= 0 ? .55 : .85}"></i>`; }).join('')}</span>`;
  };

  const filtered = () => {
    const q = U.norm(st.q);
    return S.get().products.filter((p) => (st.status === 'all' ? p.status !== 'arquivado' : p.status === st.status) && (!st.cat || p.categoryId === st.cat) && (!st.coll || p.collection === st.coll) && (!q || U.norm(p.name + ' ' + p.sku).includes(q)) && (!st.level || (st.level === 'alert' ? ['low', 'out'].includes(S.productLevel(p)) : S.productLevel(p) === st.level)));
  };

  FV.V.produtos = {
    render(el) {
      const p = FV.params(); if (p) Object.assign(st, p);
      const d = S.get(), r = FV.period;
      const sales = Object.fromEntries(F.topProducts(S.fin(), r).map((x) => [x.id, x]));
      const rows = filtered();
      const counts = { all: d.products.filter((x) => x.status !== 'arquivado').length, ...U.groupBy(d.products, (x) => x.status) };
      el.innerHTML = `<div class="ph"><div><h1>Produtos</h1><p>${counts.all} produtos na FAMERV Store. Clique em um produto para ver detalhes, estoque e vendas.</p></div><div class="acts"><button class="btn adv" id="p-exp">${K.i('dl')}Exportar</button><button class="btn primary" id="p-new">${K.i('plus')}Novo produto</button></div></div>
      <section class="panel">
        <div class="tabs" id="p-tabs" style="padding:0 12px">${[['all', 'Ativos'], ['publicado', 'Publicados'], ['agendado', 'Agendados'], ['rascunho', 'Rascunhos'], ['arquivado', 'Arquivados']].map(([k, l]) => `<button data-t="${k}" class="${st.status === k ? 'on' : ''}">${l}<span class="c">${k === 'all' ? counts.all : (counts[k] || []).length}</span></button>`).join('')}</div>
        <div class="toolbar">
          <div class="inp-wrap">${K.i('search')}<input class="inp" id="p-q" placeholder="Nome ou SKU" value="${U.esc(st.q)}" aria-label="Buscar produtos"></div>
          <select class="inp" id="p-cat" style="width:auto" aria-label="Categoria"><option value="">Todas as categorias</option>${d.categories.map((c) => `<option value="${c.id}" ${st.cat === c.id ? 'selected' : ''}>${U.esc(c.name)}</option>`).join('')}</select>
          <select class="inp adv" id="p-coll" style="width:auto" aria-label="Coleção"><option value="">Todas as coleções</option>${d.collections.map((c) => `<option ${st.coll === c ? 'selected' : ''}>${U.esc(c)}</option>`).join('')}</select>
          <select class="inp" id="p-lv" style="width:auto" aria-label="Estoque"><option value="">Qualquer estoque</option><option value="alert" ${st.level === 'alert' ? 'selected' : ''}>Baixo ou esgotado</option><option value="out" ${st.level === 'out' ? 'selected' : ''}>Esgotado</option><option value="ok" ${st.level === 'ok' ? 'selected' : ''}>Saudável</option></select>
          <span style="flex:1"></span>
          <div class="seg" id="p-view"><button data-v="table" class="${st.view === 'table' ? 'on' : ''}" aria-label="Tabela">${K.i('list').replace('<svg', '<svg width="15" height="15" style="stroke:currentColor;fill:none;stroke-width:1.8;vertical-align:-3px"')} Tabela</button><button data-v="catalog" class="${st.view === 'catalog' ? 'on' : ''}" aria-label="Catálogo visual">${K.i('grid').replace('<svg', '<svg width="15" height="15" style="stroke:currentColor;fill:none;stroke-width:1.8;vertical-align:-3px"')} Catálogo</button></div>
        </div>
        <div id="p-body"></div>
      </section>`;
      const COLS = [
        { key: 'name', label: 'Produto', always: true, render: (x) => `<div class="cell-p"><span class="thumb" data-flip="${x.id}">${A.product(x)}</span><div><div class="t">${U.esc(x.name)}</div><div class="s mono">${U.esc(x.sku)}</div></div></div>` },
        { key: 'cat', label: 'Categoria', sort: (x) => S.cat(x.categoryId)?.name, render: (x) => `${U.esc(S.cat(x.categoryId)?.name || '—')}<div class="muted" style="font-size:12px">${U.esc(x.collection)}</div>` },
        { key: 'price', label: 'Preço', align: 'r', sort: (x) => S.price(x), render: (x) => x.promo ? `${U.money(x.promo)}<div class="faint" style="font-size:12px"><s>${U.money(x.price)}</s></div>` : U.money(x.price) },
        { key: 'cost', label: 'Custo', adv: true, align: 'r', render: (x) => U.money(x.cost) },
        { key: 'margin', label: 'Margem', adv: true, align: 'r', sort: (x) => S.marginOf(x), render: (x) => { const m = S.marginOf(x); return `<span style="color:${m < .35 ? 'var(--warn)' : 'inherit'}">${U.pct(m, 0)}</span>`; } },
        { key: 'stock', label: 'Estoque', sort: (x) => S.stockOf(x.id).avail, render: (x) => { const s = S.stockOf(x.id); return `<div class="row" style="gap:10px;flex-wrap:nowrap">${levelBar(x)}<span class="num">${s.avail}</span>${s.reserved ? `<span class="faint" style="font-size:12px">+${s.reserved} res.</span>` : ''}</div>`; } },
        { key: 'sold', label: 'Vendidos', align: 'r', sort: (x) => (sales[x.id] || {}).qty || 0, render: (x) => `${(sales[x.id] || {}).qty || 0}<div class="muted" style="font-size:12px">${U.money0((sales[x.id] || {}).value || 0)}</div>` },
        { key: 'status', label: 'Status', render: pst },
        { key: 'act', label: '', always: true, sortable: false, w0: true, render: (x) => `<button class="icon-btn" data-pm="${x.id}" aria-label="Ações">${K.i('more')}</button>` },
      ];
      const body = el.querySelector('#p-body');
      let table;
      const draw = (flip) => {
        const rows = filtered();
        const first = flip ? Object.fromEntries(U.$$('[data-flip]', body).map((n) => [n.dataset.flip, n.getBoundingClientRect()])) : null;
        if (st.view === 'table') {
          table = K.table({ id: 'products', cols: COLS, rows, key: 'id', onRow: (id) => FV.V.openProduct(id), sort: { key: 'sold', dir: 'desc' }, empty: A.empty('Nenhum produto encontrado', 'Ajuste os filtros ou cadastre um novo produto.', '<button class="btn primary" data-newp>Novo produto</button>') });
          body.innerHTML = ''; body.appendChild(table.el);
        } else {
          body.innerHTML = rows.length ? `<div class="catalog">${rows.map((x) => { const vs = S.variantsOf(x.id).filter((v) => !v.retired), min = x.min ?? d.settings.lowStock; return `<article class="pcard" data-open="${x.id}" tabindex="0" role="button" aria-label="${U.esc(x.name)}"><div class="ph-img" data-flip="${x.id}">${A.product(x)}${x.status !== 'publicado' ? `<span class="flag tag ${x.status === 'agendado' ? 'acc' : ''}">${STATUS[x.status][0]}</span>` : x.promo ? '<span class="flag tag brand">Promoção</span>' : ''}</div><div class="name">${U.esc(x.name)}</div><div class="meta"><span class="price">${U.money(S.price(x))}${x.promo ? `<s>${U.money(x.price)}</s>` : ''}</span><span class="dots">${x.colors.map((c) => `<i class="sw" style="background:${C.COLORS[c].hex};width:12px;height:12px"></i>`).join('')}</span></div><div class="stockbar" title="Disponibilidade por variação">${vs.map((v) => { const a = I.available(v); return `<i class="${a <= 0 ? 'out' : a <= min ? 'low' : ''}"></i>`; }).join('')}</div><div class="meta"><span>${S.stockOf(x.id).avail} disponíveis</span><span>${(sales[x.id] || {}).qty || 0} vendidos</span></div></article>`; }).join('')}</div>` : A.empty('Nenhum produto encontrado', 'Ajuste os filtros ou cadastre um novo produto.');
        }
        // morph FLIP entre tabela e catálogo
        if (first && !U.reduced()) U.$$('[data-flip]', body).forEach((n) => {
          const a = first[n.dataset.flip]; if (!a) return; const b = n.getBoundingClientRect(); if (!b.width) return;
          n.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, transformOrigin: 'top left' }, { transform: 'none', transformOrigin: 'top left' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
        });
      };
      draw();
      K.tabs(el.querySelector('#p-tabs'), (t) => { st.status = t; draw(); });
      K.seg(el.querySelector('#p-view'));
      el.querySelector('#p-view').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.v !== st.view) { st.view = b.dataset.v; draw(true); } });
      el.querySelector('#p-q').addEventListener('input', U.debounce((e) => { st.q = e.target.value; draw(); }, 160));
      el.querySelector('#p-cat').onchange = (e) => { st.cat = e.target.value; draw(); };
      el.querySelector('#p-coll').onchange = (e) => { st.coll = e.target.value; draw(); };
      el.querySelector('#p-lv').onchange = (e) => { st.level = e.target.value; draw(); };
      el.querySelector('#p-new').onclick = () => FV.V.editProduct();
      el.querySelector('#p-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'produtos', () => [
        { label: 'SKU', key: 'sku' }, { label: 'Produto', key: 'name' }, { label: 'Categoria', raw: (x) => S.cat(x.categoryId)?.name }, { label: 'Coleção', key: 'collection' },
        { label: 'Preço', raw: (x) => x.price.toFixed(2).replace('.', ','), xraw: (x) => x.price }, { label: 'Promocional', raw: (x) => x.promo ? x.promo.toFixed(2).replace('.', ',') : '', xraw: (x) => x.promo || '' },
        { label: 'Custo', raw: (x) => x.cost.toFixed(2).replace('.', ','), xraw: (x) => x.cost }, { label: 'Margem estimada', raw: (x) => U.pct(S.marginOf(x)), xraw: (x) => U.cents(S.marginOf(x)) },
        { label: 'Disponível', raw: (x) => S.stockOf(x.id).avail }, { label: 'Reservado', raw: (x) => S.stockOf(x.id).reserved }, { label: 'Status', raw: (x) => STATUS[x.status][0] },
      ], () => (table && st.view === 'table' ? table.rows() : filtered()), 'produtos');
      el.addEventListener('click', (e) => {
        const o = e.target.closest('[data-open]'); if (o) return FV.V.openProduct(o.dataset.open);
        if (e.target.closest('[data-newp]')) return FV.V.editProduct();
        const m = e.target.closest('[data-pm]'); if (m) { e.stopPropagation(); prodMenu(m, m.dataset.pm); }
      });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.pcard')) FV.V.openProduct(e.target.dataset.open); });
      if (p && p.open) setTimeout(() => FV.V.openProduct(p.open), 60);
    },
  };

  const prodMenu = (btn, id) => {
    const p = S.product(id);
    K.menu(btn, [
      { label: 'Editar', icon: 'edit', fn: () => FV.V.editProduct(id) },
      { label: 'Duplicar', icon: 'copy', fn: () => { const nid = S.duplicateProduct(id); K.toast('Cópia criada como rascunho', 'ok', { label: 'Editar', fn: () => FV.V.editProduct(nid) }); } },
      p.status === 'publicado' ? { label: 'Despublicar', icon: 'eye', fn: () => { S.setProductStatus(id, 'rascunho'); K.toast('Produto despublicado'); } } : { label: 'Publicar agora', icon: 'eye', fn: () => { S.setProductStatus(id, 'publicado'); K.toast('Produto publicado'); } },
      p.status !== 'arquivado' ? { label: 'Arquivar', icon: 'archive', fn: () => { S.setProductStatus(id, 'arquivado'); K.toast('Produto arquivado', 'ok', { label: 'Desfazer', fn: () => S.setProductStatus(id, 'publicado') }); } } : null,
      { label: 'Movimentar estoque', icon: 'box', fn: () => FV.V.stockMove({ productId: id }) },
      { label: 'Ver pedidos', icon: 'cart', fn: () => FV.go('pedidos', { product: id, scope: 'all' }) },
      '-',
      { label: 'Excluir', icon: 'trash', danger: true, fn: () => delProduct(id) },
    ].filter(Boolean), { alignRight: true });
  };
  const delProduct = async (id) => {
    const p = S.product(id);
    if (S.productHasOrders(id)) {
      const ok = await K.confirm({ title: 'Exclusão bloqueada', text: `"${U.esc(p.name)}" está associado a pedidos históricos. Excluí-lo comprometeria os registros. Deseja arquivá-lo? Ele sai da loja e dos relatórios ativos, mas o histórico é preservado.`, ok: 'Arquivar produto' });
      if (ok) { S.setProductStatus(id, 'arquivado'); K.toast('Produto arquivado'); }
      return;
    }
    if (await K.confirm({ title: `Excluir "${p.name}"?`, text: 'Esta ação remove o produto e suas variações. Não pode ser desfeita.', ok: 'Excluir', danger: true })) { try { S.deleteProduct(id); K.closeDrawers(); K.toast('Produto excluído'); } catch (e) { K.err(e); } }
  };

  // ---------- detalhe do produto ----------
  FV.V.openProduct = (id) => {
    K.drawer({ width: 820, key: 'prod:' + id, html: '<div id="pd" class="dc"></div>', onMount: (dEl, L) => { L.refresh = () => paint(dEl, L); paint(dEl, L); } });
    function paint(dEl, L) {
      const p = S.product(id); if (!p) return L.close();
      const d = S.get(), r = FV.period;
      const all = F.topProducts(S.fin(), { from: 0, to: Date.now() }).find((x) => x.id === id) || { qty: 0, value: 0, cost: 0 };
      const per = F.topProducts(S.fin(), r).find((x) => x.id === id) || { qty: 0, value: 0 };
      const orders = d.orders.filter((o) => o.items.some((i) => i.productId === id)).reverse();
      const st0 = S.stockOf(id), min = p.min ?? d.settings.lowStock;
      // vendas por semana (12 semanas)
      const weeks = Array.from({ length: 12 }, (_, i) => U.addDays(U.sod(Date.now()), -7 * (11 - i) - 6));
      const wv = weeks.map((w) => U.sum(orders.filter((o) => F.isPaid(o) && o.approvedAt >= w && o.approvedAt < U.addDays(w, 7)), (o) => U.sum(o.items.filter((i) => i.productId === id), (i) => i.qty)));
      let color = p.colors[0];
      dEl.querySelector('#pd').innerHTML = `
      <header><div class="t"><div class="sub" style="margin:0 0 4px"><span class="mono">${U.esc(p.sku)}</span>${pst(p)}</div><h2>${U.esc(p.name)}</h2><div class="sub">${U.esc(S.cat(p.categoryId)?.name || '')} · ${U.esc(p.collection)}</div></div>
      <button class="btn" id="pd-edit">${K.i('edit')}Editar</button><button class="icon-btn" id="pd-more" aria-label="Mais ações">${K.i('more')}</button><button class="icon-btn" data-close aria-label="Fechar">${K.i('x')}</button></header>
      <div class="body"><div class="stack" style="gap:20px">
        <div class="grid" style="grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:20px">
          <div><div class="viewer" id="pd-view"><div class="spin"><div class="face">${A.product(p, color, { render: true })}</div><div class="face back">${A.product(p, color, { render: true, back: true })}</div></div><span class="hint">Arraste para girar · frente e costas</span></div>
            <div class="row" style="margin-top:10px;gap:6px">${p.colors.map((c) => `<button class="pick ${c === color ? 'on' : ''}" data-color="${c}" title="${C.COLORS[c].label}"><i class="sw" style="background:${C.COLORS[c].hex}"></i></button>`).join('')}</div>
            ${p.images.length ? `<div class="gal" style="margin-top:10px">${p.images.map((im) => `<div class="gi"><img src="${im}" alt=""></div>`).join('')}</div>` : ''}
          </div>
          <div class="stack">
            <div class="row" style="gap:28px;align-items:flex-end"><div><div class="muted" style="font-size:12.5px">Preço de venda</div><div class="big" style="font-size:40px">${U.money(S.price(p))}</div>${p.promo ? `<div class="faint">de <s>${U.money(p.price)}</s></div>` : ''}</div><div><div class="muted" style="font-size:12.5px">Lucro por unidade</div><div class="mid">${U.money(S.price(p) - p.cost)}</div><div class="faint" style="font-size:12px">custa ${U.money(p.cost)} para a atlética</div></div></div>
            <dl class="kv"><dt>Vendidos · ${U.esc(FV.periodLabel().toLowerCase())}</dt><dd class="num">${per.qty} un. · ${U.money(per.value)}</dd><dt>Vendidos · histórico</dt><dd class="num">${all.qty} un. · ${U.money(all.value)}</dd><dt class="adv">Margem realizada (histórico)</dt><dd class="num adv">${all.value ? U.money(all.value - all.cost) : '—'}</dd><dt>Disponível agora</dt><dd class="num">${st0.avail} un. (${st0.reserved} reservadas)</dd><dt>Lançamento</dt><dd>${U.d(p.launchAt)}</dd></dl>
            <div><div class="lab" style="margin-bottom:6px">Unidades vendidas · últimas 12 semanas</div><div id="pd-weeks"></div></div>
          </div>
        </div>
        <div><div class="row between" style="margin-bottom:10px"><div class="lab">Estoque por variação</div><button class="btn sm" id="pd-move">${K.i('box')}Movimentar</button></div>${matrix([p], min)}</div>
        <div><div class="row between" style="margin-bottom:6px"><div class="lab">Pedidos relacionados <span class="muted">(${orders.length})</span></div><button class="lnk" id="pd-orders" style="font-size:13px">Ver na listagem →</button></div>
          <div class="list-plain" style="margin:0 -16px">${orders.slice(0, 6).map((o) => `<a data-order="${o.id}"><span class="mono" style="min-width:70px">${o.id}</span><span style="flex:1">${U.esc(S.customer(o.customerId).name)}<br><span class="muted" style="font-size:12px">${U.dt(o.createdAt)}</span></span>${K.fin(o.fin)}<span class="num nowrap" style="min-width:80px;text-align:right">${U.money(o.total)}</span></a>`).join('') || '<p class="muted" style="padding:0 16px">Sem pedidos.</p>'}</div></div>
        <div><div class="lab" style="margin-bottom:8px">Histórico de alterações</div><ul class="tl">${(p.history || []).slice(0, 8).map((h) => `<li class="note">${U.esc(h.text)}<small>${U.esc(h.by)} · ${U.dt(h.t)}</small></li>`).join('') || `<li class="note">Produto criado<small>${U.dt(p.createdAt)}</small></li>`}</ul></div>
      </div></div>`;
      Ch.bars(dEl.querySelector('#pd-weeks'), { labels: weeks.map((w) => U.dShort(w)), tips: weeks.map((w) => `Semana de ${U.dShort(w)}`), series: [{ name: 'Unidades', values: wv, color: 'var(--c1)', fmt: (v) => v + ' un.' }] }, { height: 120, fmtY: (v) => Math.round(v), noAxis: true });
      // viewer frente/costas
      const vw = dEl.querySelector('#pd-view'), spin = vw.querySelector('.spin'); let ang = 0, sx = null, a0 = 0;
      vw.addEventListener('pointerdown', (e) => { sx = e.clientX; a0 = ang; vw.setPointerCapture(e.pointerId); vw.style.cursor = 'grabbing'; });
      vw.addEventListener('pointermove', (e) => { if (sx == null) return; ang = a0 + (e.clientX - sx) * .8; spin.style.transform = `rotateY(${ang}deg)`; });
      vw.addEventListener('pointerup', () => { sx = null; vw.style.cursor = ''; ang = Math.round(ang / 180) * 180; spin.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; spin.style.transform = `rotateY(${ang}deg)`; setTimeout(() => (spin.style.transition = ''), 500); });
      vw.tabIndex = 0; vw.setAttribute('aria-label', 'Visualização do produto: setas giram'); vw.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { ang += e.key === 'ArrowRight' ? 180 : -180; spin.style.transition = 'transform .5s'; spin.style.transform = `rotateY(${ang}deg)`; } });
      U.$$('[data-color]', dEl).forEach((b) => b.onclick = () => { color = b.dataset.color; U.$$('[data-color]', dEl).forEach((x) => x.classList.toggle('on', x === b)); vw.querySelector('.face').innerHTML = A.product(p, color, { render: true }); vw.querySelector('.face.back').innerHTML = A.product(p, color, { render: true, back: true }); });
      dEl.querySelector('#pd-edit').onclick = () => FV.V.editProduct(id);
      dEl.querySelector('#pd-move').onclick = () => FV.V.stockMove({ productId: id });
      dEl.querySelector('#pd-orders').onclick = () => { L.close(true); FV.go('pedidos', { product: id, scope: 'all' }); };
      dEl.querySelector('#pd-more').onclick = (e) => prodMenu(e.currentTarget, id);
      dEl.querySelector('.body').addEventListener('click', (e) => { const o = e.target.closest('[data-order]'); if (o) FV.V.openOrder(o.dataset.order); const c = e.target.closest('.mx-cell[data-v]'); if (c) FV.V.stockMove({ variantId: c.dataset.v }); });
    }
  };

  // Matriz produto-cor × tamanho
  const matrix = (products, minOverride) => {
    const sizes = C.SIZES.concat('U').filter((s) => products.some((p) => p.sizes.includes(s)));
    const d = S.get();
    let h = `<div class="matrix" style="grid-template-columns:minmax(140px,1.6fr) repeat(${sizes.length},minmax(40px,1fr)) 64px"><span class="mx-head" style="place-items:center start">Variação</span>${sizes.map((s) => `<span class="mx-head">${s}</span>`).join('')}<span class="mx-head">Total</span>`;
    for (const p of products) for (const c of p.colors) {
      const min = minOverride ?? p.min ?? d.settings.lowStock;
      let tot = 0;
      h += `<span class="row" style="gap:8px;flex-wrap:nowrap;font-size:13px;overflow:hidden"><i class="sw" style="background:${C.COLORS[c].hex}"></i><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${products.length > 1 ? U.esc(p.name) + ' · ' : ''}${C.COLORS[c].label}</span></span>`;
      h += sizes.map((s) => { const v = d.variants[`${p.id}:${c}:${s}`]; if (!v || !p.sizes.includes(s)) return '<span class="mx-cell na">·</span>'; const a = I.available(v); tot += a; const lv = a <= 0 ? 'out' : a <= min ? 'low' : ''; return `<button class="mx-cell ${lv}" data-v="${v.id}" style="${lv ? '' : `background:color-mix(in srgb, var(--brand) ${Math.min(60, 8 + a * 1.6)}%, transparent);color:${a > 22 ? '#fff' : 'var(--ink)'}`};border:0" title="${v.sku}: ${a} disponíveis, ${v.reserved} reservadas, ${v.onHand} em estoque" aria-label="${C.COLORS[c].label} ${s}: ${a} disponíveis">${a}${v.reserved ? `<sup>${v.reserved}</sup>` : ''}</button>`; }).join('');
      h += `<span class="mx-head num" style="font-weight:600;color:var(--ink)">${tot}</span>`;
    }
    return h + '</div>';
  };
  FV.V.matrix = matrix;

  // ---------- editor de produto ----------
  FV.V.editProduct = (id) => {
    const src = id ? S.product(id) : null;
    const f = src ? JSON.parse(JSON.stringify(src)) : { id: 'prod-' + U.uid().slice(-6), name: '', art: 'tee', categoryId: S.get().categories[0].id, price: 0, promo: null, cost: 0, colors: ['azul'], sizes: ['P', 'M', 'G', 'GG'], status: 'rascunho', collection: S.get().collections[0], print: 'arara', launchAt: Date.now(), sku: 'FMV-NOVO' + U.uid().slice(-3).toUpperCase(), description: '', images: [], min: S.get().settings.lowStock, pop: 3 };
    const stock = {};
    S.variantsOf(f.id).forEach((v) => (stock[v.id] = v.onHand));
    let tab = 'info', dirty = false;
    const L = K.drawer({
      width: 1000, key: 'edit',
      html: `<header><div class="t"><div class="sub" style="margin:0 0 4px">${src ? 'Editar produto' : 'Novo produto'}</div><h2 id="ed-title">${U.esc(f.name || 'Sem nome')}</h2></div><button class="icon-btn" data-close aria-label="Fechar">${K.i('x')}</button></header>
      <div class="tabs" id="ed-tabs" style="padding:0 16px">${[['info', 'Informações'], ['media', 'Mídia'], ['var', 'Variações e estoque'], ['prev', 'Prévia na loja'], ['hist', 'Histórico']].map(([k, l], i) => `<button data-t="${k}" class="${i ? '' : 'on'}">${l}</button>`).join('')}</div>
      <div class="body" id="ed-body"></div>
      <footer><span class="muted" id="ed-hint" style="margin-right:auto;align-self:center;font-size:13px"></span><button class="btn ghost" data-close>Cancelar</button><button class="btn" id="ed-draft">Salvar como rascunho</button><button class="btn primary" id="ed-save">${src && src.status === 'publicado' ? 'Salvar alterações' : 'Salvar e publicar'}</button></footer>`,
      onMount: (d, layer) => {
        const body = d.querySelector('#ed-body');
        const marginHTML = () => {
          const price = +f.promo || +f.price || 0, cost = +f.cost || 0, fee = price * (C.METHODS.credito.pct + C.PLATFORM_FEE);
          const m = price > 0 ? (price - cost) / price : 0;
          return `<div class="margin-bar" aria-hidden="true"><div style="flex-grow:${cost};background:var(--sunk);color:var(--ink-2)">${cost / price > .15 ? 'Custo ' + U.money(cost) : ''}</div><div style="flex-grow:${fee};background:var(--c4);color:#fff">${fee / price > .12 ? 'Taxas' : ''}</div><div style="flex-grow:${Math.max(0, price - cost - fee)};background:var(--brand);color:#fff">${(price - cost - fee) / price > .15 ? 'Sobra ' + U.money(price - cost - fee) : ''}</div></div>
          <p style="margin:8px 0 0;font-size:13px">Margem estimada: <b>${price ? U.pct(m, 1) : '—'}</b> (${U.money(price - cost)} por unidade). <span class="muted">Considera preço ${f.promo ? 'promocional' : 'de venda'} menos custo de aquisição/fabricação. Não inclui taxas de pagamento (~${U.money(fee)} no crédito) nem custos de evento.</span></p>`;
        };
        const tabs = {
          info: () => `<form id="ed-f" class="grid g2" style="gap:14px 18px" novalidate>
            <div class="field span2"><label for="e-name">Nome do produto *</label><input class="inp" id="e-name" name="name" value="${U.esc(f.name)}" required maxlength="80"></div>
            <div class="field span2"><label for="e-desc">Descrição</label><textarea class="inp" id="e-desc" name="description" rows="3">${U.esc(f.description)}</textarea></div>
            <div class="field"><label for="e-cat">Categoria</label><select class="inp" id="e-cat" name="categoryId">${S.get().categories.map((c) => `<option value="${c.id}" ${f.categoryId === c.id ? 'selected' : ''}>${U.esc(c.name)}</option>`).join('')}</select></div>
            <div class="field"><label for="e-coll">Coleção</label><select class="inp" id="e-coll" name="collection">${S.get().collections.map((c) => `<option ${f.collection === c ? 'selected' : ''}>${U.esc(c)}</option>`).join('')}</select></div>
            <div class="field"><label for="e-price">Preço de venda *</label><div class="inp-wrap"><span class="pre">R$</span><input class="inp num" id="e-price" name="price" type="number" step="0.01" min="0" value="${f.price || ''}"></div></div>
            <div class="field"><label for="e-promo">Preço promocional</label><div class="inp-wrap"><span class="pre">R$</span><input class="inp num" id="e-promo" name="promo" type="number" step="0.01" min="0" value="${f.promo || ''}"></div><span class="hint">Deixe vazio para não aplicar promoção.</span></div>
            <div class="field"><label for="e-cost">Custo unitário *</label><div class="inp-wrap"><span class="pre">R$</span><input class="inp num" id="e-cost" name="cost" type="number" step="0.01" min="0" value="${f.cost || ''}"></div><span class="hint">Aquisição ou fabricação por unidade.</span></div>
            <div class="field"><label for="e-sku">SKU base *</label><input class="inp mono" id="e-sku" name="sku" value="${U.esc(f.sku)}"></div>
            <div class="span2" id="ed-margin">${marginHTML()}</div>
            <div class="field"><label for="e-status">Disponibilidade</label><select class="inp" id="e-status" name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${f.status === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div>
            <div class="field"><label for="e-launch">Data de lançamento</label><input class="inp" id="e-launch" name="launchAt" type="date" value="${U.isoDate(f.launchAt)}"><span class="hint">Com status “Agendado”, o produto entra na loja nesta data.</span></div>
            <div class="field"><label for="e-min">Estoque mínimo por variação</label><input class="inp num" id="e-min" name="min" type="number" min="0" value="${f.min}"></div>
            <div class="field"><label for="e-art">Modelo (render ilustrativo)</label><select class="inp" id="e-art" name="art">${['tee', 'jersey', 'hoodie', 'tank', 'shorts', 'lanyard', 'cup', 'mug', 'cap', 'flag', 'kit', 'socks'].map((a) => `<option ${f.art === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
          </form>`,
          media: () => `<div class="stack"><label class="dz" id="ed-dz" tabindex="0">${K.i('upload').replace('<svg', '<svg width="26" height="26" style="stroke:currentColor;fill:none;stroke-width:1.6"')}<b style="color:var(--ink)">Arraste fotos aqui ou clique para enviar</b><span>JPG, PNG ou WebP · redimensionadas para 720 px · a primeira é a capa</span><input type="file" accept="image/*" multiple class="sr" id="ed-file"></label>
            <div class="gal" id="ed-gal">${f.images.map((im, i) => `<div class="gi" draggable="true" data-i="${i}"><img src="${im}" alt="Foto ${i + 1}"><button class="rm" data-rm="${i}" aria-label="Remover foto">✕</button>${i === 0 ? '<span class="cov tag acc">Capa</span>' : ''}</div>`).join('')}</div>
            ${f.images.length ? '<p class="muted" style="font-size:12.5px;margin:0">Arraste as miniaturas para reordenar.</p>' : `<div class="note-demo">Sem fotos enviadas, o sistema usa um render ilustrativo do modelo. Substitua por fotografias oficiais da FAMERV Store.</div><div style="max-width:220px" class="thumb lg" aria-hidden="true">${A.product(f)}</div>`}</div>`,
          var: () => {
            const vlist = []; f.colors.forEach((c) => f.sizes.forEach((s) => vlist.push({ id: `${f.id}:${c}:${s}`, c, s })));
            return `<div class="stack"><div><div class="lab" style="margin-bottom:8px">Cores</div><div class="row" style="gap:6px">${Object.entries(C.COLORS).map(([k, v]) => `<button class="pick ${f.colors.includes(k) ? 'on' : ''}" data-tc="${k}" aria-pressed="${f.colors.includes(k)}"><i class="sw" style="background:${v.hex}"></i>${v.label}</button>`).join('')}</div></div>
            <div><div class="lab" style="margin-bottom:8px">Tamanhos</div><div class="row" style="gap:6px">${[...C.SIZES, 'U'].map((s) => `<button class="pick ${f.sizes.includes(s) ? 'on' : ''}" data-ts="${s}" aria-pressed="${f.sizes.includes(s)}">${s === 'U' ? 'Único' : s}</button>`).join('')}</div></div>
            <div><div class="row between" style="margin-bottom:8px"><div class="lab">Combinações geradas: ${vlist.length}</div><div class="row" style="gap:6px"><input class="inp num" id="ed-bulkq" type="number" min="0" placeholder="Qtd." style="width:80px;height:30px"><button class="btn sm" id="ed-bulk">Aplicar a todas</button></div></div>
            <table class="tbl compact"><thead><tr><th>Variação</th><th>SKU</th><th class="r">Reservado</th><th class="r" style="width:120px">Em estoque</th></tr></thead><tbody>${vlist.map((v) => { const ex = S.get().variants[v.id]; return `<tr><td><span class="row" style="gap:8px"><i class="sw" style="background:${C.COLORS[v.c].hex}"></i>${C.COLORS[v.c].label} · ${v.s}</span></td><td class="mono muted">${U.esc(f.sku)}-${v.c.slice(0, 2).toUpperCase()}-${v.s}</td><td class="r">${ex ? ex.reserved : 0}</td><td class="r"><input class="inp num" type="number" min="${ex ? ex.reserved : 0}" data-stock="${v.id}" value="${stock[v.id] ?? 0}" style="height:30px;text-align:right" aria-label="Estoque ${C.COLORS[v.c].label} ${v.s}"></td></tr>`; }).join('')}</tbody></table>
            <p class="muted" style="font-size:12.5px">Alterações de quantidade são registradas como “Ajuste manual” no histórico de estoque. Variações com pedidos não são apagadas ao sair da grade — ficam inativas para preservar o histórico.</p></div></div>`;
          },
          prev: () => `<div class="grid g2" style="gap:24px;align-items:start"><div class="store-prev"><div class="bar"><span>FAMERV STORE</span><span>SACOLA (0)</span></div><div class="im" id="sp-im">${A.product(f, f.colors[0])}</div><div class="in"><span style="font-size:12px;color:#666">${U.esc(S.cat(f.categoryId)?.name || '')} · ${U.esc(f.collection)}</span><b style="font:800 22px/1.05 var(--f-display);font-stretch:72%">${U.esc(f.name || 'Nome do produto')}</b><span style="font:750 20px var(--f-display);font-stretch:78%">${U.money(+f.promo || +f.price)}${f.promo ? ` <s style="font:500 13px var(--f-ui);color:#999">${U.money(f.price)}</s>` : ''}</span><div style="display:flex;gap:6px">${f.colors.map((c, i) => `<button data-spc="${c}" style="width:24px;height:24px;border-radius:50%;border:2px solid ${i ? '#ddd' : '#15171B'};background:${C.COLORS[c].hex};cursor:pointer" aria-label="${C.COLORS[c].label}"></button>`).join('')}</div><div style="display:flex;gap:6px;flex-wrap:wrap">${f.sizes.map((s) => { const v = S.get().variants[`${f.id}:${f.colors[0]}:${s}`]; const out = (stock[`${f.id}:${f.colors[0]}:${s}`] ?? 0) - (v ? v.reserved : 0) <= 0; return `<span style="min-width:36px;height:32px;display:grid;place-items:center;border:1px solid #ddd;border-radius:6px;font-weight:600;${out ? 'color:#bbb;text-decoration:line-through' : ''}">${s}</span>`; }).join('')}</div><span style="background:#2340D8;color:#fff;text-align:center;padding:11px;border-radius:8px;font-weight:700">Adicionar à sacola</span><p style="margin:0;font-size:13px;color:#555">${U.esc(f.description || 'Descrição do produto.')}</p></div></div>
            <div class="stack"><p class="muted" style="margin:0">Prévia interativa de como o produto aparece no site público. Troque a cor para conferir a variação; tamanhos sem estoque aparecem riscados.</p><dl class="kv"><dt>Status</dt><dd>${STATUS[f.status][0]}</dd><dt>Lançamento</dt><dd>${U.d(f.launchAt)}</dd><dt>Visível na loja</dt><dd>${f.status === 'publicado' || (f.status === 'agendado' && f.launchAt <= Date.now()) ? 'Sim' : 'Não'}</dd></dl></div></div>`,
          hist: () => `<ul class="tl">${((src && src.history) || []).map((h) => `<li class="note">${U.esc(h.text)}<small>${U.esc(h.by)} · ${U.dt(h.t)}</small></li>`).join('') || '<li class="note">Sem alterações registradas ainda.</li>'}</ul>`,
        };
        const read = () => {
          const fm = body.querySelector('#ed-f'); if (!fm) return;
          const g = (n) => fm.elements[n].value;
          Object.assign(f, { name: g('name').trim(), description: g('description'), categoryId: g('categoryId'), collection: g('collection'), price: +g('price'), promo: g('promo') ? +g('promo') : null, cost: +g('cost'), sku: g('sku').trim().toUpperCase(), status: g('status'), launchAt: U.fromIso(g('launchAt') || U.isoDate(Date.now())) + 10 * 3600e3, min: +g('min'), art: g('art') });
          d.querySelector('#ed-title').textContent = f.name || 'Sem nome';
        };
        const show = (t) => { if (tab === 'info') read(); tab = t; body.innerHTML = tabs[t](); bind(); };
        const bind = () => {
          const fm = body.querySelector('#ed-f');
          if (fm) fm.addEventListener('input', () => { dirty = true; read(); body.querySelector('#ed-margin').innerHTML = marginHTML(); });
          const dz = body.querySelector('#ed-dz');
          if (dz) {
            const file = body.querySelector('#ed-file');
            const add = async (files) => {
              for (const fl of [...files].slice(0, 8)) {
                if (!fl.type.startsWith('image/')) { K.toast(`${fl.name}: formato não suportado`, 'bad'); continue; }
                try { f.images.push(await shrink(fl)); dirty = true; } catch (e) { K.toast('Falha ao ler ' + fl.name, 'bad'); }
              }
              show('media');
            };
            file.onchange = () => add(file.files);
            dz.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
            ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('over'); }));
            ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('over'); }));
            dz.addEventListener('drop', (e) => add(e.dataTransfer.files));
            const gal = body.querySelector('#ed-gal'); let from = null;
            gal.addEventListener('click', (e) => { const r = e.target.closest('[data-rm]'); if (r) { f.images.splice(+r.dataset.rm, 1); dirty = true; show('media'); } });
            gal.addEventListener('dragstart', (e) => { const g = e.target.closest('.gi'); if (g) { from = +g.dataset.i; g.classList.add('dragging'); } });
            gal.addEventListener('dragover', (e) => e.preventDefault());
            gal.addEventListener('drop', (e) => { e.preventDefault(); const g = e.target.closest('.gi'); if (g && from != null) { const to = +g.dataset.i; const [x] = f.images.splice(from, 1); f.images.splice(to, 0, x); dirty = true; show('media'); } from = null; });
          }
          U.$$('[data-tc]', body).forEach((b) => b.onclick = () => { const k = b.dataset.tc; f.colors = f.colors.includes(k) ? f.colors.filter((x) => x !== k) : [...f.colors, k]; dirty = true; show('var'); });
          U.$$('[data-ts]', body).forEach((b) => b.onclick = () => { const k = b.dataset.ts; f.sizes = f.sizes.includes(k) ? f.sizes.filter((x) => x !== k) : [...f.sizes, k].sort((a, c) => [...C.SIZES, 'U'].indexOf(a) - [...C.SIZES, 'U'].indexOf(c)); dirty = true; show('var'); });
          U.$$('[data-stock]', body).forEach((i) => i.oninput = () => { stock[i.dataset.stock] = Math.max(0, Math.floor(+i.value || 0)); dirty = true; });
          const bk = body.querySelector('#ed-bulk'); if (bk) bk.onclick = () => { const v = Math.floor(+body.querySelector('#ed-bulkq').value); if (!(v >= 0)) return K.toast('Informe a quantidade', 'bad'); U.$$('[data-stock]', body).forEach((i) => { const mn = +i.min; i.value = Math.max(mn, v); stock[i.dataset.stock] = +i.value; }); dirty = true; };
          U.$$('[data-spc]', body).forEach((b) => b.onclick = () => { body.querySelector('#sp-im').innerHTML = A.product(f, b.dataset.spc, { render: !f.images.length ? false : false }); U.$$('[data-spc]', body).forEach((x) => (x.style.borderColor = x === b ? '#15171B' : '#ddd')); });
        };
        K.tabs(d.querySelector('#ed-tabs'), show);
        body.innerHTML = tabs.info(); bind();
        const save = (status) => {
          if (tab === 'info') read();
          if (status) f.status = status;
          if (!f.name || f.name.length < 3) { if (tab !== 'info') { U.$('[data-t=info]', d).click(); } return setTimeout(() => K.formErr(body.querySelector('#ed-f'), 'name', 'Informe um nome com ao menos 3 caracteres'), 30); }
          if (!(f.price > 0)) { if (tab !== 'info') U.$('[data-t=info]', d).click(); return setTimeout(() => K.formErr(body.querySelector('#ed-f'), 'price', 'Preço de venda obrigatório'), 30); }
          if (f.promo != null && !(f.promo < f.price)) { if (tab !== 'info') U.$('[data-t=info]', d).click(); return setTimeout(() => K.formErr(body.querySelector('#ed-f'), 'promo', 'Deve ser menor que o preço de venda'), 30); }
          if (f.status === 'publicado' && f.launchAt > Date.now() + U.DAY) f.status = 'agendado';
          try { S.saveProduct(f, stock); dirty = false; layer.close(); K.toast(src ? 'Produto atualizado' : 'Produto cadastrado', 'ok', { label: 'Ver', fn: () => FV.V.openProduct(f.id) }); } catch (e) { K.err(e); }
        };
        d.querySelector('#ed-save').onclick = () => save(src && src.status !== 'rascunho' ? null : 'publicado');
        d.querySelector('#ed-draft').onclick = () => save('rascunho');
        d.querySelector('#ed-hint').textContent = src ? `Última alteração ${src.history && src.history[0] ? U.ago(src.history[0].t) : '—'}` : 'Campos com * são obrigatórios';
      },
    });
    return L;
  };
  const shrink = (file) => new Promise((res, rej) => {
    const fr = new FileReader(); fr.onerror = rej;
    fr.onload = () => { const img = new Image(); img.onerror = rej; img.onload = () => { const k = Math.min(1, 720 / Math.max(img.width, img.height)); const cv = document.createElement('canvas'); cv.width = img.width * k; cv.height = img.height * k; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', .82)); }; img.src = fr.result; };
    fr.readAsDataURL(file);
  });

  // ---------- categorias e coleções ----------
  FV.V.categorias = {
    render(el) {
      const d = S.get(), r = FV.period;
      const sales = F.topProducts(S.fin(), r);
      const rows = d.categories.map((c) => { const ps = d.products.filter((p) => p.categoryId === c.id); const s = sales.filter((x) => ps.some((p) => p.id === x.id)); return { ...c, count: ps.length, active: ps.filter((p) => p.status === 'publicado').length, value: U.sum(s, (x) => x.value), qty: U.sum(s, (x) => x.qty), ps }; });
      el.innerHTML = `<div class="ph"><div><h1>Categorias e coleções</h1><p>Organização do catálogo. Receita referente a ${U.esc(FV.periodLabel().toLowerCase())}.</p></div><div class="acts"><button class="btn" id="c-coll">${K.i('plus')}Nova coleção</button><button class="btn primary" id="c-new">${K.i('plus')}Nova categoria</button></div></div>
      <div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr)">
        <section class="panel" id="c-tbl"></section>
        <div class="stack">
          <section class="panel"><header><h3>Participação na receita</h3></header><div class="pad">${Ch.hbars(rows.filter((x) => x.value).sort((a, b) => b.value - a.value).map((x, i) => ({ id: x.id, label: x.name, value: x.value, sub: x.qty + ' un.', color: `var(--c${(i % 6) + 1})` })))}</div></section>
          <section class="panel"><header><h3>Coleções</h3></header><div class="list-plain" style="margin-top:8px">${d.collections.map((c) => { const n = d.products.filter((p) => p.collection === c).length; return `<a data-coll="${U.esc(c)}"><span style="flex:1">${U.esc(c)}</span><span class="muted">${n} produtos</span>${K.i('right').replace('<svg', '<svg width="14" height="14" style="stroke:var(--muted);fill:none;stroke-width:2"')}</a>`; }).join('')}</div></section>
        </div>
      </div>`;
      const t = K.table({ id: 'cats', key: 'id', rows, stack: true, cols: [
        { key: 'name', label: 'Categoria', render: (x) => `<div class="cell-p"><span class="row" style="gap:3px;flex-wrap:nowrap">${x.ps.slice(0, 3).map((p) => `<span class="thumb" style="width:28px;height:28px">${A.product(p)}</span>`).join('')}</span><b style="font-weight:560">${U.esc(x.name)}</b></div>` },
        { key: 'count', label: 'Produtos', align: 'r', render: (x) => `${x.count} <span class="muted" style="font-size:12px">(${x.active} publicados)</span>` },
        { key: 'qty', label: 'Unidades', align: 'r' }, { key: 'value', label: 'Receita', align: 'r', render: (x) => U.money(x.value) },
        { key: 'act', label: '', sortable: false, w0: true, render: (x) => `<button class="btn sm ghost" data-ren="${x.id}">Renomear</button><button class="icon-btn" data-del="${x.id}" aria-label="Excluir categoria">${K.i('trash')}</button>` },
      ], onRow: (id) => FV.go('produtos', { cat: id, status: 'all', q: '', coll: '', level: '' }) });
      el.querySelector('#c-tbl').appendChild(t.el);
      const edit = (c) => K.modal({ title: c ? 'Renomear categoria' : 'Nova categoria', width: 420, body: `<form id="cf" class="field"><label for="cn">Nome</label><input class="inp" id="cn" name="name" value="${U.esc(c ? c.name : '')}"></form>`, foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="cok">Salvar</button>', onMount: (m, L) => { const go = (e) => { e && e.preventDefault(); try { S.saveCategory({ id: c && c.id, name: m.querySelector('#cn').value }); L.close(); K.toast('Categoria salva'); } catch (er) { K.formErr(m.querySelector('#cf'), 'name', er.message); } }; m.querySelector('#cok').onclick = go; m.querySelector('#cf').onsubmit = go; } });
      el.querySelector('#c-new').onclick = () => edit();
      el.querySelector('#c-coll').onclick = () => K.modal({ title: 'Nova coleção', width: 420, body: '<form id="cf" class="field"><label for="cn">Nome da coleção</label><input class="inp" id="cn" name="name"></form>', foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="cok">Criar</button>', onMount: (m, L) => { const go = (e) => { e && e.preventDefault(); try { S.addCollection(m.querySelector('#cn').value); L.close(); K.toast('Coleção criada'); } catch (er) { K.formErr(m.querySelector('#cf'), 'name', er.message); } }; m.querySelector('#cok').onclick = go; m.querySelector('#cf').onsubmit = go; } });
      el.addEventListener('click', async (e) => {
        const r0 = e.target.closest('[data-ren]'); if (r0) return edit(S.cat(r0.dataset.ren));
        const dl = e.target.closest('[data-del]'); if (dl) { const c = S.cat(dl.dataset.del); if (await K.confirm({ title: `Excluir "${c.name}"?`, text: 'Somente categorias sem produtos podem ser excluídas.', ok: 'Excluir', danger: true })) { try { S.deleteCategory(c.id); K.toast('Categoria excluída'); } catch (er) { K.err(er); } } return; }
        const cl = e.target.closest('[data-coll]'); if (cl) FV.go('produtos', { coll: cl.dataset.coll, cat: '', status: 'all', q: '', level: '' });
        const hb = e.target.closest('.hbar .row'); if (hb) FV.go('produtos', { cat: hb.dataset.id, status: 'all', q: '', coll: '', level: '' });
      });
    },
  };

  // ---------- estoque ----------
  const ist = { q: '', cat: '', alert: false, mvType: '' };
  FV.V.estoque = {
    render(el) {
      const p = FV.params(); if (p) { if (p.level === 'alert') ist.alert = true; if (p.open) setTimeout(() => FV.V.openProduct(p.open), 60); }
      const d = S.get(), r = FV.period;
      const vs = Object.values(d.variants).filter((v) => !v.retired && S.product(v.productId) && S.product(v.productId).status !== 'arquivado');
      const sold = U.sum(F.topProducts(S.fin(), r), (x) => x.qty);
      const outV = vs.filter((v) => I.available(v) <= 0).length;
      const lowP = d.products.filter((x) => x.status === 'publicado' && ['low', 'out'].includes(S.productLevel(x)));
      const value = U.sum(vs, (v) => v.onHand * S.product(v.productId).cost);
      const saleValue = U.sum(vs, (v) => v.onHand * S.price(S.product(v.productId)));
      const mv = d.movements.filter((m) => F.inRange(m.t, r));
      const prods = d.products.filter((x) => x.status !== 'arquivado' && (!ist.cat || x.categoryId === ist.cat) && (!ist.q || U.norm(x.name).includes(U.norm(ist.q))) && (!ist.alert || ['low', 'out'].includes(S.productLevel(x))));
      el.innerHTML = `<div class="ph"><div><h1>Estoque</h1><p>Quantas peças temos de cada tamanho e cor. Vermelho = acabou, amarelo = está acabando. <span class="adv">Pedidos esperando pagamento guardam as peças por ${d.settings.reserveMin} min (boleto: 3 dias).</span></p></div><div class="acts"><button class="btn adv" id="i-exp">${K.i('dl')}Exportar posição</button><button class="btn primary" id="i-move">${K.i('plus')}Entrada ou saída de peças</button></div></div>
      <div class="panel"><div class="strip">
        ${[['Peças disponíveis', U.n(U.sum(vs, (v) => I.available(v)))], ['Guardadas para pedidos', U.n(U.sum(vs, (v) => v.reserved))], ['Vendidas · ' + FV.periodLabel().toLowerCase(), U.n(sold)], ['Tamanhos/cores esgotados', U.n(outV)], ['Produtos acabando', U.n(lowP.length)], ['Valor a custo', U.money0(value), 1], ['Valor a preço de venda', U.money0(saleValue), 1], ['Movimentações no período', U.n(mv.length), 1]].map(([l, v, a]) => `<button data-k="${l}" class="${a ? 'adv' : ''}"><span class="l">${l}</span><span class="v">${v}</span></button>`).join('')}
      </div></div>
      <section class="panel" style="margin-top:14px"><header><h3>Peças por tamanho e cor</h3><span class="sub">clique num número para dar entrada ou saída</span></header>
        <div class="toolbar" style="border-bottom:0"><div class="inp-wrap">${K.i('search')}<input class="inp" id="i-q" placeholder="Filtrar produto" value="${U.esc(ist.q)}"></div><select class="inp" id="i-cat" style="width:auto"><option value="">Todas as categorias</option>${d.categories.map((c) => `<option value="${c.id}" ${ist.cat === c.id ? 'selected' : ''}>${U.esc(c.name)}</option>`).join('')}</select><label class="row" style="gap:8px;font-size:13px"><input type="checkbox" class="switch" id="i-alert" ${ist.alert ? 'checked' : ''}> Só o que está acabando</label><span style="flex:1"></span><div class="legend"><span><i style="background:var(--bad-soft);box-shadow:inset 0 0 0 1px var(--bad)"></i>Esgotado</span><span><i style="background:var(--warn-soft);box-shadow:inset 0 0 0 1px var(--warn)"></i>Acabando</span><span><i style="background:color-mix(in srgb,var(--brand) 40%,transparent)"></i>Tem estoque</span></div></div>
        <div class="pad" style="overflow-x:auto">${prods.length ? prods.map((x) => `<div style="margin-bottom:14px"><div class="row" style="margin-bottom:6px;gap:10px"><span class="thumb" style="width:28px;height:28px">${A.product(x)}</span><button class="lnk" data-prod="${x.id}" style="color:var(--ink);font-weight:600">${U.esc(x.name)}</button><span class="muted" style="font-size:12px">mín. ${x.min ?? d.settings.lowStock}/variação</span></div>${matrix([x])}</div>`).join('') : A.empty('Nenhum produto em alerta', 'Todo o catálogo está acima do estoque mínimo.')}</div>
      </section>
      <section class="panel" style="margin-top:14px"><header><h3>Entradas e saídas recentes</h3><select class="inp" id="i-mt" style="width:auto;height:30px"><option value="">Todos os tipos</option>${Object.entries(C.MOVES).map(([k, v]) => `<option value="${k}" ${ist.mvType === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></header><div id="i-mv" style="margin-top:10px"></div></section>`;
      const mvRows = [...d.movements].reverse().filter((m) => !ist.mvType || m.type === ist.mvType);
      const mt = K.table({ id: 'moves', key: 'id', rows: mvRows, compact: true, pageSize: 10, sort: null, cols: [
        { key: 't', label: 'Data', render: (m) => `<span class="nowrap">${U.dt(m.t)}</span>` },
        { key: 'type', label: 'Tipo', render: (m) => `<span class="st ${C.MOVES[m.type].sign > 0 ? 'ok' : C.MOVES[m.type].sign < 0 ? 'bad' : 'mute'}">${C.MOVES[m.type].label}</span>` },
        { key: 'sku', label: 'Variação', sort: (m) => m.variantId, render: (m) => { const v = d.variants[m.variantId], pp = S.product(m.productId); return `<div class="t">${U.esc(pp ? pp.name : '—')}</div><div class="s mono muted" style="font-size:12px">${v ? v.sku : m.variantId}</div>`; } },
        { key: 'qty', label: 'Qtd.', align: 'r', render: (m) => `${C.MOVES[m.type].sign > 0 ? '+' : C.MOVES[m.type].sign < 0 ? '−' : m.type === 'ajuste' ? '=' : ''}${m.qty}` },
        { key: 'after', label: 'Saldo após', align: 'r' },
        { key: 'reason', label: 'Motivo', render: (m) => `${U.esc(m.reason)}${m.orderId ? ` · <button class="lnk" data-order="${m.orderId}">${m.orderId}</button>` : ''}` },
        { key: 'by', label: 'Responsável' },
      ] });
      el.querySelector('#i-mv').appendChild(mt.el);
      el.querySelector('#i-q').addEventListener('input', U.debounce((e) => { ist.q = e.target.value; FV.render(); setTimeout(() => { const i = U.$('#i-q'); i.focus(); i.setSelectionRange(99, 99); }); }, 300));
      el.querySelector('#i-cat').onchange = (e) => { ist.cat = e.target.value; FV.render(); };
      el.querySelector('#i-alert').onchange = (e) => { ist.alert = e.target.checked; FV.render(); };
      el.querySelector('#i-mt').onchange = (e) => { ist.mvType = e.target.value; mt.set([...d.movements].reverse().filter((m) => !ist.mvType || m.type === ist.mvType)); };
      el.querySelector('#i-move').onclick = () => FV.V.stockMove();
      el.querySelector('#i-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'estoque', () => [{ label: 'SKU', key: 'sku' }, { label: 'Produto', raw: (v) => S.product(v.productId).name }, { label: 'Cor', raw: (v) => C.COLORS[v.color].label }, { label: 'Tamanho', key: 'size' }, { label: 'Em estoque', key: 'onHand' }, { label: 'Reservado', key: 'reserved' }, { label: 'Disponível', raw: (v) => I.available(v) }, { label: 'Custo unitário', raw: (v) => S.product(v.productId).cost.toFixed(2).replace('.', ','), xraw: (v) => S.product(v.productId).cost }], () => vs, 'estoque');
      el.addEventListener('click', (e) => {
        const c = e.target.closest('.mx-cell[data-v]'); if (c) return FV.V.stockMove({ variantId: c.dataset.v });
        const pr = e.target.closest('[data-prod]'); if (pr) return FV.V.openProduct(pr.dataset.prod);
        const o = e.target.closest('[data-order]'); if (o) return FV.V.openOrder(o.dataset.order);
        const k = e.target.closest('.strip [data-k]'); if (k && /alerta|esgot/.test(k.dataset.k)) { ist.alert = true; FV.render(); }
      });
    },
  };

  FV.V.stockMove = (pre = {}) => {
    const d = S.get();
    const prods = d.products.filter((p) => p.status !== 'arquivado');
    const v0 = pre.variantId ? d.variants[pre.variantId] : null;
    const pid = v0 ? v0.productId : pre.productId || prods[0].id;
    K.modal({
      title: 'Entrada ou saída de peças', width: 560,
      text: 'Diga o que aconteceu e o motivo. Fica registrado quem fez a alteração.',
      body: `<form id="mf" class="grid g2" style="gap:12px" novalidate>
        <div class="field span2"><label for="m-p">Produto</label><select class="inp" id="m-p" name="p">${prods.map((p) => `<option value="${p.id}" ${p.id === pid ? 'selected' : ''}>${U.esc(p.name)}</option>`).join('')}</select></div>
        <div class="field span2"><label for="m-v">Variação</label><select class="inp" id="m-v" name="v"></select></div>
        <div class="field"><label for="m-t">Tipo</label><select class="inp" id="m-t" name="t">${['entrada', 'reposicao', 'saida', 'ajuste', 'reserva', 'liberacao'].map((k) => `<option value="${k}">${C.MOVES[k].label}</option>`).join('')}</select></div>
        <div class="field"><label for="m-q" id="m-ql">Quantidade</label><input class="inp num" id="m-q" name="q" type="number" min="0" value="1"></div>
        <div class="field span2"><label for="m-r">Motivo *</label><input class="inp" id="m-r" name="r" placeholder="Ex.: chegada do fornecedor, avaria, inventário…"></div>
        <div class="span2 note-demo" id="m-prev" style="background:var(--surface-2)"></div>
      </form>`,
      foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="m-ok">Registrar</button>',
      onMount: (m, L) => {
        const q = (s) => m.querySelector(s);
        const fillV = () => { const p = S.product(q('#m-p').value); q('#m-v').innerHTML = S.variantsOf(p.id).filter((v) => !v.retired).map((v) => `<option value="${v.id}" ${v0 && v0.id === v.id ? 'selected' : ''}>${C.COLORS[v.color].label} · ${v.size} — ${I.available(v)} disp. / ${v.onHand} em estoque</option>`).join(''); prev(); };
        const prev = () => {
          const v = d.variants[q('#m-v').value], t = q('#m-t').value, n = Math.floor(+q('#m-q').value);
          q('#m-ql').textContent = t === 'ajuste' ? 'Nova quantidade em estoque' : 'Quantidade';
          if (!v) return;
          try { const s = I.apply(v, t, n); q('#m-prev').innerHTML = `<span>Em estoque <b>${v.onHand} → ${s.onHand}</b> · Reservado <b>${v.reserved} → ${s.reserved}</b> · Disponível <b>${I.available(v)} → ${s.onHand - s.reserved}</b></span>`; q('#m-ok').disabled = false; }
          catch (e) { q('#m-prev').innerHTML = `<span style="color:var(--bad)">${U.esc(e.message)}</span>`; q('#m-ok').disabled = true; }
        };
        q('#m-p').onchange = fillV; q('#m-v').onchange = prev; q('#m-t').onchange = prev; q('#m-q').oninput = prev; fillV();
        q('#m-ok').onclick = () => {
          const r = q('#m-r').value.trim(); if (r.length < 3) return K.formErr(q('#mf'), 'r', 'Informe o motivo');
          try { S.stockMove(q('#m-v').value, q('#m-t').value, Math.floor(+q('#m-q').value), r); L.close(); K.toast('Movimentação registrada'); } catch (e) { K.err(e); }
        };
      },
    });
  };
})();
