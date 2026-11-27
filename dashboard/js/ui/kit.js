/* Componentes de interface: ícones, toasts, modais, confirmações, drawers, menus, tabela. */
(() => {
  const { U } = FV;
  const K = {};
  const P = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    pulse: 'M2 12h5l2-5 4 10 3-7 1.5 2H22',
    cart: 'M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2M9 20.5h.01M17 20.5h.01',
    shirt: 'M8 3 4 5 2 9l3 2 1-1v11h12V10l1 1 3-2-2-4-4-2a4 4 0 0 1-8 0z',
    tag: 'M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM7.5 7.5h.01',
    box: 'M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
    users: 'M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 20v-1.5a4 4 0 0 0-3-3.9M16 3.6a3.5 3.5 0 0 1 0 6.8',
    cal: 'M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M3 10h18M8 3v4M16 3v4',
    ticket: 'M3 8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v2a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1zM14 5v14',
    scan: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10',
    wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2M16.5 14.5h.01',
    list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
    inbox: 'M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z',
    undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
    file: 'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 13h6M9 17h6',
    chart: 'M3 3v18h18M7 15l4-5 3 3 5-7',
    shield: 'M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6zM9 12l2 2 4-4',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1',
    history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-4.3-4.3',
    bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
    sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8',
    plus: 'M12 5v14M5 12h14', menu: 'M4 6h16M4 12h16M4 18h16', x: 'M18 6 6 18M6 6l12 12',
    left: 'M15 18l-6-6 6-6', right: 'M9 18l6-6-6-6', down: 'M6 9l6 6 6-6',
    more: 'M5 12h.01M12 12h.01M19 12h.01', filter: 'M3 5h18l-7 8v6l-4 2v-8z', cols: 'M4 4h16v16H4zM10 4v16M15 4v16',
    check: 'M20 6 9 17l-5-5', dl: 'M12 3v12M7 10l5 5 5-5M5 21h14', print: 'M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', trash: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4', upload: 'M12 21V9M7 14l5-5 5 5M5 3h14', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2M14 18h2v2M18 18h2v2',
    alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0', side: 'M3 4h18v16H3zM9 4v16',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', swap: 'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
    star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z', logout: 'M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4M16 17l5-5-5-5M21 12H9', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', dot: 'M12 12h.01',
  };
  K.i = (n, cls = '') => `<svg viewBox="0 0 24 24" class="ico ${cls}" aria-hidden="true"><path d="${P[n] || P.dot}"/></svg>`;

  // ---------- toasts ----------
  const toasts = U.h('<div class="toasts" role="status" aria-live="polite"></div>');
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(toasts));
  K.toast = (msg, kind = 'ok', action) => {
    const t = U.h(`<div class="toast ${kind}"><i></i><span>${U.esc(msg)}</span>${action ? `<button>${U.esc(action.label)}</button>` : ''}</div>`);
    if (action) t.querySelector('button').onclick = () => { action.fn(); close(); };
    toasts.appendChild(t);
    const close = () => { t.classList.add('out'); setTimeout(() => t.remove(), 200); };
    setTimeout(close, action ? 6000 : 3600);
  };
  K.err = (e) => (e && e.shown) || K.toast(e && e.message ? e.message : String(e), 'bad');

  // ---------- pilha de camadas (Esc fecha a do topo) ----------
  const layers = [];
  K.topLayer = () => layers[layers.length - 1];
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && layers.length) { e.preventDefault(); layers[layers.length - 1].close(); } });
  const trap = (el) => el.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = U.$$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]', el).filter((x) => x.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  // ---------- modal ----------
  K.modal = ({ title, text, body = '', foot = '', width, onMount, onClose }) => {
    const ret = document.activeElement;
    const sc = U.h('<div class="scrim modal-scrim"></div>');
    const m = U.h(`<div class="modal" role="dialog" aria-modal="true" aria-label="${U.esc(title)}" style="${width ? `--mw:${width}px` : ''}"><header><h2>${U.esc(title)}</h2>${text ? `<p>${text}</p>` : ''}</header><div class="body">${body}</div><footer>${foot}</footer></div>`);
    document.body.append(sc, m); trap(m);
    const layer = { close: () => { if (layer.closed) return; layer.closed = true; layers.splice(layers.indexOf(layer), 1); sc.classList.add('out'); m.classList.add('out'); setTimeout(() => { sc.remove(); m.remove(); }, 180); onClose && onClose(); ret && ret.focus && ret.focus(); }, el: m };
    layers.push(layer);
    sc.onclick = layer.close;
    m.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) layer.close(); });
    onMount && onMount(m, layer);
    setTimeout(() => { const f = m.querySelector('[autofocus], .body input, .body select, .body textarea, footer .btn.primary'); f && f.focus(); }, 40);
    return layer;
  };
  K.confirm = ({ title, text, ok = 'Confirmar', danger, reason }) => new Promise((res) => {
    let done = false;
    K.modal({
      title, text, width: 440,
      body: reason ? `<div class="field"><label for="cf-r">${U.esc(reason)}</label><textarea id="cf-r" class="inp" rows="3"></textarea><span class="err hide"></span></div>` : '',
      foot: `<button class="btn ghost" data-close>Cancelar</button><button class="btn ${danger ? 'danger solid' : 'primary'}" data-ok>${U.esc(ok)}</button>`,
      onMount: (m, L) => m.querySelector('[data-ok]').onclick = () => {
        let v = true;
        if (reason) { v = m.querySelector('#cf-r').value.trim(); if (v.length < 5) { const er = m.querySelector('.err'); er.textContent = 'Descreva o motivo (mín. 5 caracteres).'; er.classList.remove('hide'); return; } }
        done = true; L.close(); res(v);
      },
      onClose: () => { if (!done) res(false); },
    });
  });

  // ---------- drawer (com continuidade a partir da linha clicada) ----------
  K.drawer = ({ html, width = 720, from, onMount, onClose, key }) => {
    const prev = layers.find((l) => l.drawer); if (prev) prev.close(true);
    const ret = document.activeElement;
    const sc = U.h('<div class="scrim"></div>');
    const d = U.h(`<aside class="drawer" role="dialog" aria-modal="true" style="--dw:${width}px">${html}</aside>`);
    const fly = from && !U.reduced() && innerWidth > 900;
    if (fly) {
      const r = from.getBoundingClientRect();
      const g = U.h('<div class="ghost-fly"></div>');
      Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      document.body.appendChild(g);
      const W = Math.min(width, innerWidth);
      g.animate([{ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', opacity: 1 }, { left: innerWidth - W + 'px', top: '0px', width: W + 'px', height: innerHeight + 'px', opacity: .0 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => g.remove();
      d.style.animationDelay = '70ms';
    }
    document.body.append(sc, d); trap(d);
    const layer = {
      drawer: true, key, el: d,
      close: (instant) => {
        if (layer.closed) return; layer.closed = true; layers.splice(layers.indexOf(layer), 1);
        if (instant === true) { sc.remove(); d.remove(); } else { sc.classList.add('out'); d.classList.add('out'); setTimeout(() => { sc.remove(); d.remove(); }, 230); }
        onClose && onClose(); if (instant !== true && ret && ret.focus) ret.focus({ preventScroll: true });
      },
    };
    layers.push(layer);
    sc.onclick = () => layer.close();
    d.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) layer.close(); });
    onMount && onMount(d, layer);
    setTimeout(() => { const f = d.querySelector('[data-close]'); f && f.focus({ preventScroll: true }); }, 60);
    return layer;
  };
  K.closeDrawers = () => layers.filter((l) => l.drawer).forEach((l) => l.close(true));

  // ---------- menu suspenso ----------
  K.menu = (anchor, items, opts = {}) => {
    const m = U.h('<div class="menu" role="menu"></div>');
    m.innerHTML = items.map((it, i) => it === '-' ? '<hr>' : it.head ? `<div class="mh">${U.esc(it.head)}</div>` : it.html ? it.html : `<button role="menuitem" data-i="${i}" class="${it.danger ? 'danger' : ''}">${it.icon ? K.i(it.icon) : ''}<span>${U.esc(it.label)}</span>${it.on ? '<span style="margin-left:auto">' + K.i('check') + '</span>' : ''}</button>`).join('');
    U.$$('svg', m).forEach((s) => { s.setAttribute('width', 16); s.setAttribute('height', 16); s.style.cssText = 'stroke:currentColor;fill:none;stroke-width:1.8;flex:none'; });
    document.body.appendChild(m);
    const r = anchor.getBoundingClientRect();
    const mw = m.offsetWidth, mh = m.offsetHeight;
    let x = opts.alignRight ? r.right - mw : r.left; x = U.clamp(x, 8, innerWidth - mw - 8);
    let y = r.bottom + 6; if (y + mh > innerHeight - 8) y = Math.max(8, r.top - mh - 6);
    Object.assign(m.style, { left: x + 'px', top: y + 'px' });
    const close = () => { m.remove(); document.removeEventListener('pointerdown', out, true); layers.splice(layers.indexOf(layer), 1); };
    const out = (e) => { if (!m.contains(e.target) && !anchor.contains(e.target)) close(); };
    setTimeout(() => document.addEventListener('pointerdown', out, true));
    const layer = { close }; layers.push(layer);
    m.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) { const it = items[+b.dataset.i]; if (!opts.keep) close(); it.fn && it.fn(); } });
    m.addEventListener('keydown', (e) => {
      const bs = U.$$('button[data-i]', m); const i = bs.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
    });
    const f = m.querySelector('button, input'); f && f.focus();
    opts.onMount && opts.onMount(m, close);
    return { el: m, close };
  };

  // ---------- segmented com indicador deslizante ----------
  K.seg = (el) => {
    let th = el.querySelector('.thumb'); if (!th) { th = U.h('<span class="thumb"></span>'); el.prepend(th); }
    const place = (anim = true) => { const on = el.querySelector('button.on'); if (!on) return; if (!anim) th.style.transition = 'none'; th.style.left = on.offsetLeft + 'px'; th.style.width = on.offsetWidth + 'px'; if (!anim) requestAnimationFrame(() => (th.style.transition = '')); };
    requestAnimationFrame(() => place(false));
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || !el.contains(b)) return; U.$$('button', el).forEach((x) => x.classList.toggle('on', x === b)); place(); });
    return place;
  };
  K.tabs = (el, onChange) => {
    let bar = el.querySelector('.bar'); if (!bar) { bar = U.h('<span class="bar"></span>'); el.appendChild(bar); }
    const place = () => { const on = el.querySelector('button.on'); if (on) { bar.style.left = on.offsetLeft + 'px'; bar.style.width = on.offsetWidth + 'px'; } };
    requestAnimationFrame(place);
    el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; U.$$('button', el).forEach((x) => x.classList.toggle('on', x === b)); place(); onChange && onChange(b.dataset.t); });
  };

  // ---------- status ----------
  K.fin = (s) => { const c = FV.C.FIN[s]; return `<span class="st ${c.tone}">${c.label}</span>`; };
  K.ful = (o) => {
    if (!o.hasProducts && o.ful === 'entregue') return '<span class="st mute ring">Digital</span>';
    const tone = { recebido: 'mute ring', separacao: 'warn', retirada: 'brand', enviado: 'brand', entregue: 'ok', cancelado: 'mute' }[o.ful];
    return `<span class="st ${tone}">${FV.C.FUL[o.ful].label}</span>`;
  };
  K.delta = (d, inverse) => d == null ? '<span class="delta na" title="Sem base de comparação no período anterior">sem base</span>' : `<span class="delta ${d >= 0 ? 'up' : 'down'} ${inverse ? 'inv' : ''}">${d >= 0 ? '↑' : '↓'} ${U.esc(U.signedPct(d).replace('+', '').replace('-', ''))}</span>`;

  // ---------- tabela ----------
  const tableState = {};
  K.table = (o) => {
    // o: {id, cols, rows, key, select, pageSize, onRow, sort:{key,dir}, stack, compact, empty, rowClass, onSelect}
    const st = tableState[o.id] = tableState[o.id] || { page: 0, size: o.pageSize || 25, sort: o.sort || null, hidden: new Set(o.cols.filter((c) => c.hidden).map((c) => c.key)), sel: new Set() };
    const root = U.h('<div class="tbl-host"></div>');
    let rows = o.rows;
    const visible = () => o.cols.filter((c) => !st.hidden.has(c.key) && !(c.adv && FV.simple && FV.simple()));
    const sorted = () => {
      if (!st.sort) return rows;
      const c = o.cols.find((x) => x.key === st.sort.key); if (!c) return rows;
      const f = c.sort || ((r) => r[c.key]); const dir = st.sort.dir === 'asc' ? 1 : -1;
      return [...rows].sort((a, b) => { const x = f(a), y = f(b); return (x > y ? 1 : x < y ? -1 : 0) * dir; });
    };
    const render = () => {
      const all = sorted();
      const pages = Math.max(1, Math.ceil(all.length / st.size)); st.page = Math.min(st.page, pages - 1);
      const slice = all.slice(st.page * st.size, (st.page + 1) * st.size);
      const vc = visible();
      const allSel = slice.length && slice.every((r) => st.sel.has(r[o.key]));
      const someSel = slice.some((r) => st.sel.has(r[o.key]));
      root.innerHTML = `<div class="tbl-wrap"><table class="tbl ${o.stack !== false ? 'stk' : ''} ${o.compact ? 'compact' : ''}"><thead><tr>${o.select ? `<th class="w0"><input type="checkbox" class="chk" data-all aria-label="Selecionar página" ${allSel ? 'checked' : ''}></th>` : ''}${vc.map((c) => `<th class="${c.align || ''} ${c.sortable !== false ? 'sort' : ''} ${st.sort && st.sort.key === c.key ? st.sort.dir : ''}" data-k="${c.key}" ${c.sortable !== false ? `tabindex="0" aria-sort="${st.sort && st.sort.key === c.key ? (st.sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}"` : ''}>${c.label}${c.sortable !== false ? '<span class="ar">↑</span>' : ''}</th>`).join('')}</tr></thead><tbody>${slice.length ? slice.map((r) => `<tr class="${o.onRow ? 'click' : ''} ${st.sel.has(r[o.key]) ? 'sel' : ''} ${o.rowClass ? o.rowClass(r) : ''}" data-id="${U.esc(r[o.key])}" ${o.onRow ? 'tabindex="0"' : ''}>${o.select ? `<td class="w0 selc"><input type="checkbox" class="chk" data-sel aria-label="Selecionar" ${st.sel.has(r[o.key]) ? 'checked' : ''}></td>` : ''}${vc.map((c, i) => `<td class="${c.align || ''} ${c.w0 ? 'w0' : ''} ${i === 0 ? 'lead' : ''}" data-l="${U.esc(c.label)}">${c.render ? c.render(r) : U.esc(r[c.key])}</td>`).join('')}</tr>`).join('') : ''}</tbody></table>${slice.length ? '' : (o.empty || FV.A.empty('Nada por aqui', 'Nenhum registro corresponde aos filtros atuais.'))}</div>
      ${all.length > Math.min(st.size, 10) || pages > 1 ? `<div class="pager"><span>${U.n(all.length)} registro${all.length === 1 ? '' : 's'}</span><span class="grow"></span><label class="row" style="gap:6px">Por página <select class="inp" data-size>${[10, 25, 50, 100].map((n) => `<option ${n === st.size ? 'selected' : ''}>${n}</option>`).join('')}</select></label><span class="tnum">${st.page + 1} / ${pages}</span><button class="icon-btn" data-pg="-1" aria-label="Página anterior" ${st.page ? '' : 'disabled'}>${K.i('left')}</button><button class="icon-btn" data-pg="1" aria-label="Próxima página" ${st.page < pages - 1 ? '' : 'disabled'}>${K.i('right')}</button></div>` : ''}`;
      const ha = root.querySelector('[data-all]'); if (ha) ha.indeterminate = !allSel && someSel;
    };
    root.addEventListener('click', (e) => {
      const th = e.target.closest('th.sort');
      if (th) { const k = th.dataset.k; st.sort = st.sort && st.sort.key === k ? (st.sort.dir === 'desc' ? { key: k, dir: 'asc' } : null) : { key: k, dir: 'desc' }; render(); return; }
      if (e.target.matches('[data-all]')) { const all = sorted().slice(st.page * st.size, (st.page + 1) * st.size); all.forEach((r) => e.target.checked ? st.sel.add(r[o.key]) : st.sel.delete(r[o.key])); render(); o.onSelect && o.onSelect([...st.sel]); return; }
      if (e.target.matches('[data-sel]')) { const id = e.target.closest('tr').dataset.id; e.target.checked ? st.sel.add(id) : st.sel.delete(id); e.target.closest('tr').classList.toggle('sel', e.target.checked); o.onSelect && o.onSelect([...st.sel]); return; }
      const pg = e.target.closest('[data-pg]'); if (pg) { st.page += +pg.dataset.pg; render(); root.scrollIntoView({ block: 'nearest' }); return; }
      if (e.target.closest('a, button, input, select, label')) return;
      const tr = e.target.closest('tbody tr'); if (tr && o.onRow) o.onRow(tr.dataset.id, tr);
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.matches('th.sort')) e.target.click();
      if (e.key === 'Enter' && e.target.matches('tbody tr') && o.onRow) o.onRow(e.target.dataset.id, e.target);
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target.matches('tbody tr')) { e.preventDefault(); const n = e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling; n && n.focus(); }
    });
    root.addEventListener('change', (e) => { if (e.target.matches('[data-size]')) { st.size = +e.target.value; st.page = 0; render(); } });
    render();
    return {
      el: root, state: st,
      set: (r, keepPage) => { rows = r; if (!keepPage) st.page = 0; const ids = new Set(r.map((x) => x[o.key])); [...st.sel].forEach((s) => ids.has(s) || st.sel.delete(s)); render(); },
      rows: () => sorted(), selected: () => [...st.sel], clearSel: () => { st.sel.clear(); render(); o.onSelect && o.onSelect([]); },
      cols: () => visible(), render,
      colMenu: (btn) => K.menu(btn, [{ head: 'Colunas visíveis' }, ...o.cols.filter((c) => !c.always && !(c.adv && FV.simple())).map((c) => ({ html: `<label><input type="checkbox" class="chk" data-col="${c.key}" ${st.hidden.has(c.key) ? '' : 'checked'}> ${c.label}</label>` }))], { keep: true, onMount: (m) => m.addEventListener('change', (e) => { const k = e.target.dataset.col; e.target.checked ? st.hidden.delete(k) : st.hidden.add(k); render(); }) }),
      flash: (id) => { const tr = root.querySelector(`tr[data-id="${CSS.escape(id)}"]`); if (tr) { tr.classList.remove('flash'); void tr.offsetWidth; tr.classList.add('flash'); } },
    };
  };

  // ---------- exportação com escolha de formato ----------
  K.exportMenu = (btn, name, getCols, getRows, mod) => K.menu(btn, [
    { head: `${getRows().length} registro(s) com os filtros atuais` },
    { label: 'Exportar CSV', icon: 'dl', fn: () => K.doExport('csv', name, getCols(), getRows(), mod) },
    { label: 'Exportar Excel (.xlsx)', icon: 'dl', fn: () => K.doExport('xlsx', name, getCols(), getRows(), mod) },
  ], { alignRight: true });
  K.doExport = async (fmt, name, cols, rows, mod) => {
    if (!rows.length) return K.toast('Nada para exportar com os filtros atuais', 'info');
    const file = `famerv-${name}-${U.isoDate(Date.now())}.${fmt}`;
    try {
      const data = fmt === 'csv' ? U.toCSV(cols, rows) : await U.toXLSX(name, cols, rows);
      const r = await U.saveFile(file, data);
      if (r.ok) { K.toast(`${file} gerado (${rows.length} linhas)`); FV.S.audit(mod || 'relatorios', `Exportou ${file}`); }
      else if (r.code === 'declined') K.toast('Download cancelado', 'info');
      else K.toast('Downloads indisponíveis nesta visualização — abra o artifact no navegador', 'bad');
    } catch (e) { K.err(e); }
  };
  K.copy = async (text, label = 'Copiado') => { try { await navigator.clipboard.writeText(text); K.toast(label); } catch (e) { K.toast('Não foi possível copiar', 'bad'); } };

  // ---------- validação de formulários ----------
  K.formErr = (form, name, msg) => {
    const f = form.querySelector(`[name="${name}"]`); if (!f) return K.toast(msg, 'bad');
    f.classList.add('bad'); f.setAttribute('aria-invalid', 'true');
    let er = f.closest('.field') && f.closest('.field').querySelector('.err');
    if (!er && f.closest('.field')) { er = U.h('<span class="err"></span>'); f.closest('.field').appendChild(er); }
    if (er) er.textContent = msg; f.focus();
    f.addEventListener('input', () => { f.classList.remove('bad'); f.removeAttribute('aria-invalid'); if (er) er.textContent = ''; }, { once: true });
  };

  FV.K = K;
})();
