/* Gráficos em SVG próprios: linha/área com comparação, seleção de intervalo e transição entre conjuntos;
   barras empilhadas; waterfall; sparkline; heatmap; treemap. */
(() => {
  const { U } = FV;
  const Ch = {};
  const nice = (v) => { if (v <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); const f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
  Ch.nice = nice;
  const resample = (arr, n) => {
    if (!arr || !arr.length) return Array(n).fill(0);
    if (arr.length === n) return arr.slice();
    return Array.from({ length: n }, (_, i) => { const x = n === 1 ? 0 : i / (n - 1) * (arr.length - 1); const a = Math.floor(x), b = Math.min(arr.length - 1, a + 1), k = x - a; return arr[a] * (1 - k) + arr[b] * k; });
  };
  const ease = (k) => 1 - Math.pow(1 - k, 3);

  Ch.spark = (vals, color = 'var(--brand)', w = 64, h = 22, fill = true) => {
    if (!vals.length) return '';
    const mx = Math.max(...vals, 1e-9), mn = Math.min(...vals, 0);
    const pts = vals.map((v, i) => [i / Math.max(1, vals.length - 1) * w, h - 2 - (v - mn) / (mx - mn || 1) * (h - 4)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${fill ? `<path d="${d}L${w} ${h}L0 ${h}Z" fill="${color}" opacity=".12"/>` : ''}<path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;
  };

  /* Linha/área interativa */
  Ch.line = (host, opt = {}) => {
    host.classList.add('fig');
    host.style.height = (opt.height || 300) + 'px';
    host.innerHTML = '<svg role="img"></svg><div class="ch-tip"></div>';
    const svg = host.querySelector('svg'), tip = host.querySelector('.ch-tip');
    svg.setAttribute('aria-label', opt.label || 'Gráfico');
    let data = null, cur = null, curMax = 1, raf = 0, hoverI = null, brush = null;
    const gid = 'g' + Math.random().toString(36).slice(2, 7);
    const M = { l: 58, r: 14, t: 14, b: 28 };
    const geo = () => { const W = host.clientWidth, H = host.clientHeight; return { W, H, iw: W - M.l - M.r, ih: H - M.t - M.b }; };

    const draw = () => {
      if (!data || !cur) return;
      const { W, H, iw, ih } = geo(); if (W < 40) return;
      const n = data.keys.length;
      const X = (i) => M.l + (n === 1 ? iw / 2 : i / (n - 1) * iw), Y = (v) => M.t + ih - v / curMax * ih;
      const ticks = 4, fmtY = opt.fmtY || U.moneyShort;
      let g = `<defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--c1)" stop-opacity=".22"/><stop offset="1" stop-color="var(--c1)" stop-opacity="0"/></linearGradient><pattern id="${gid}h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="var(--c1)" opacity=".18"/></pattern></defs>`;
      g += '<g class="ch-grid">' + Array.from({ length: ticks + 1 }, (_, i) => `<line x1="${M.l}" x2="${W - M.r}" y1="${Y(curMax / ticks * i)}" y2="${Y(curMax / ticks * i)}"/>`).join('') + '</g>';
      g += '<g class="ch-axis">' + Array.from({ length: ticks + 1 }, (_, i) => `<text x="${M.l - 10}" y="${Y(curMax / ticks * i) + 4}" text-anchor="end">${U.esc(fmtY(curMax / ticks * i))}</text>`).join('');
      const every = Math.max(1, Math.ceil(n / (W < 520 ? 4 : 8)));
      for (let i = 0; i < n; i += every) g += `<text x="${X(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : 'middle'}">${U.esc(data.fmtX(data.keys[i], i))}</text>`;
      g += '</g>';
      if (data.highlight) { const [a, b] = data.highlight; g += `<rect x="${X(a)}" y="${M.t}" width="${Math.max(2, X(b) - X(a))}" height="${ih}" fill="url(#${gid}h)"/>`; }
      cur.forEach((vals, si) => {
        const s = data.series[si];
        const d = vals.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
        if (s.area) g += `<path d="${d}L${X(n - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="url(#${gid})"/>`;
        g += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2}" ${s.dash ? 'stroke-dasharray="4 4"' : ''} stroke-linejoin="round" stroke-linecap="round" opacity="${s.dash ? .7 : 1}"/>`;
      });
      if (hoverI != null && hoverI < n) {
        g += `<line x1="${X(hoverI)}" x2="${X(hoverI)}" y1="${M.t}" y2="${M.t + ih}" stroke="var(--ink)" stroke-opacity=".35" stroke-dasharray="2 3"/>`;
        cur.forEach((vals, si) => { const s = data.series[si]; g += `<circle cx="${X(hoverI)}" cy="${Y(vals[hoverI])}" r="${s.dash ? 3 : 4.5}" fill="var(--surface)" stroke="${s.color}" stroke-width="2"/>`; });
      }
      if (brush) { const a = Math.min(brush.a, brush.b), b = Math.max(brush.a, brush.b); g += `<rect x="${a}" y="${M.t}" width="${b - a}" height="${ih}" fill="var(--accent)" opacity=".22"/><line x1="${a}" x2="${a}" y1="${M.t}" y2="${M.t + ih}" stroke="var(--accent-ink)"/><line x1="${b}" x2="${b}" y1="${M.t}" y2="${M.t + ih}" stroke="var(--accent-ink)"/>`; }
      svg.innerHTML = g;
    };

    const animateTo = () => {
      cancelAnimationFrame(raf);
      const n = data.keys.length;
      const target = data.series.map((s) => s.values);
      const from = data.series.map((_, i) => resample(cur && cur[i] ? cur[i] : (cur && cur[0]) || Array(n).fill(0), n));
      const tMax = nice(Math.max(1e-9, ...target.flat()) * 1.08), fMax = curMax;
      if (U.reduced() || !opt.animate) { cur = target.map((a) => a.slice()); curMax = tMax; draw(); return; }
      const t0 = performance.now(), dur = opt.duration || 700;
      const step = (t) => {
        const k = ease(Math.min(1, (t - t0) / dur));
        cur = target.map((a, si) => a.map((v, i) => from[si][i] + (v - from[si][i]) * k));
        curMax = fMax + (tMax - fMax) * k; draw();
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const idxAt = (clientX) => { const r = svg.getBoundingClientRect(); const { iw } = geo(); const n = data.keys.length; return U.clamp(Math.round((clientX - r.left - M.l) / iw * (n - 1)), 0, n - 1); };
    const showTip = (i, clientX) => {
      hoverI = i; draw();
      const r = host.getBoundingClientRect();
      tip.innerHTML = `<b>${U.esc(data.tipTitle(data.keys[i], i))}</b>` + data.series.map((s) => `<div class="r"><span><i style="background:${s.color}"></i>${U.esc(s.name)}</span><span>${U.esc((s.fmt || opt.fmtTip || U.money)(s.values[i]))}</span></div>`).join('') + (data.tipExtra ? data.tipExtra(i) : '');
      tip.classList.add('on');
      const tw = tip.offsetWidth; let x = clientX - r.left + 14; if (x + tw > r.width) x = clientX - r.left - tw - 14;
      tip.style.left = Math.max(0, x) + 'px'; tip.style.top = '6px';
    };
    svg.addEventListener('pointermove', (e) => {
      if (!data) return;
      if (brush && brush.down) { const r = svg.getBoundingClientRect(); const { W } = geo(); brush.b = U.clamp(e.clientX - r.left, M.l, W - M.r); draw(); return; }
      showTip(idxAt(e.clientX), e.clientX);
    });
    svg.addEventListener('pointerleave', () => { if (brush && brush.down) return; hoverI = null; tip.classList.remove('on'); draw(); });
    if (opt.onBrush) {
      svg.style.cursor = 'crosshair';
      svg.addEventListener('pointerdown', (e) => { if (e.button) return; const r = svg.getBoundingClientRect(); const x = e.clientX - r.left; if (x < M.l) return; brush = { a: x, b: x, down: true, sx: e.clientX }; svg.setPointerCapture(e.pointerId); tip.classList.remove('on'); });
      svg.addEventListener('pointerup', (e) => {
        if (!brush) return; const moved = Math.abs(brush.b - brush.a) > 8; const r = svg.getBoundingClientRect();
        const i0 = idxAt(Math.min(brush.a, brush.b) + r.left), i1 = idxAt(Math.max(brush.a, brush.b) + r.left);
        brush = null; draw();
        if (moved && i1 > i0) opt.onBrush(i0, i1); else if (opt.onPoint) opt.onPoint(idxAt(e.clientX));
      });
    }
    // teclado: setas percorrem pontos
    svg.setAttribute('tabindex', '0');
    svg.addEventListener('keydown', (e) => {
      if (!data) return; const n = data.keys.length;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const i = U.clamp((hoverI ?? -1) + (e.key === 'ArrowRight' ? 1 : -1), 0, n - 1); const { iw } = geo(); const r = svg.getBoundingClientRect(); showTip(i, r.left + M.l + i / Math.max(1, n - 1) * iw); }
    });
    svg.addEventListener('blur', () => { hoverI = null; tip.classList.remove('on'); draw(); });
    const ro = new ResizeObserver(() => draw()); ro.observe(host);
    return {
      set: (d) => { data = d; hoverI = null; animateTo(); },
      destroy: () => { ro.disconnect(); cancelAnimationFrame(raf); },
    };
  };

  /* Barras verticais (empilhadas ou simples) */
  Ch.bars = (host, d, opt = {}) => {
    host.classList.add('fig'); host.style.height = (opt.height || 220) + 'px';
    host.innerHTML = '<svg></svg><div class="ch-tip"></div>';
    const svg = host.querySelector('svg'), tip = host.querySelector('.ch-tip');
    const M = { l: opt.noAxis ? 6 : 52, r: 8, t: 10, b: 26 };
    let grown = U.reduced() ? 1 : 0, hov = null;
    const draw = () => {
      const W = host.clientWidth, H = host.clientHeight, iw = W - M.l - M.r, ih = H - M.t - M.b; if (W < 40) return;
      const n = d.labels.length, totals = d.labels.map((_, i) => U.sum(d.series, (s) => Math.max(0, s.values[i])));
      const neg = Math.min(0, ...d.series.flatMap((s) => s.values));
      const mx = nice(Math.max(...totals, 1e-9)), mn = neg < 0 ? -nice(-neg) : 0;
      const Y = (v) => M.t + (mx - v) / (mx - mn) * ih;
      const bw = Math.max(2, iw / n * (opt.gap || .62)), step = iw / n;
      let g = '<g class="ch-grid">' + [0, .25, .5, .75, 1].map((k) => `<line x1="${M.l}" x2="${W - M.r}" y1="${Y(mn + (mx - mn) * k)}" y2="${Y(mn + (mx - mn) * k)}"/>`).join('') + '</g>';
      if (!opt.noAxis) g += '<g class="ch-axis">' + [0, .5, 1].map((k) => `<text x="${M.l - 8}" y="${Y(mn + (mx - mn) * k) + 4}" text-anchor="end">${U.esc((opt.fmtY || U.moneyShort)(mn + (mx - mn) * k))}</text>`).join('') + '</g>';
      const every = Math.max(1, Math.ceil(n / (W < 520 ? 5 : 10)));
      g += '<g class="ch-axis">' + d.labels.map((l, i) => i % every ? '' : `<text x="${M.l + step * i + step / 2}" y="${H - 8}" text-anchor="middle">${U.esc(l)}</text>`).join('') + '</g>';
      d.labels.forEach((_, i) => {
        let acc = 0; const x = M.l + step * i + (step - bw) / 2;
        d.series.forEach((s) => {
          const v = s.values[i] * grown; const col = (s.colorAt && s.colorAt(i)) || s.color;
          const y0 = Y(acc), y1 = Y(acc + v);
          g += `<rect x="${x}" y="${Math.min(y0, y1)}" width="${bw}" height="${Math.abs(y1 - y0)}" fill="${col}" rx="1.5" opacity="${hov == null || hov === i ? 1 : .45}" ${s.hatch && s.hatch(i) ? `style="fill:${col};opacity:.5"` : ''}/>`;
          if (v > 0) acc += v;
        });
      });
      if (mn < 0) g += `<line x1="${M.l}" x2="${W - M.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--ink-2)"/>`;
      svg.innerHTML = g;
    };
    svg.addEventListener('pointermove', (e) => {
      const r = svg.getBoundingClientRect(); const W = host.clientWidth; const step = (W - M.l - M.r) / d.labels.length;
      const i = Math.floor((e.clientX - r.left - M.l) / step); if (i < 0 || i >= d.labels.length) return;
      hov = i; draw();
      tip.innerHTML = `<b>${U.esc(d.tips ? d.tips[i] : d.labels[i])}</b>` + d.series.map((s) => `<div class="r"><span><i style="background:${s.color}"></i>${U.esc(s.name)}</span><span>${U.esc((s.fmt || opt.fmt || U.money)(s.values[i]))}</span></div>`).join('');
      tip.classList.add('on'); const tw = tip.offsetWidth; let x = e.clientX - r.left + 12; if (x + tw > r.width) x -= tw + 24; tip.style.left = x + 'px'; tip.style.top = '4px';
    });
    svg.addEventListener('pointerleave', () => { hov = null; tip.classList.remove('on'); draw(); });
    if (opt.onClick) { svg.style.cursor = 'pointer'; svg.addEventListener('click', () => hov != null && opt.onClick(hov)); }
    const ro = new ResizeObserver(draw); ro.observe(host);
    if (!grown) { const t0 = performance.now(); const st = (t) => { grown = ease(Math.min(1, (t - t0) / 650)); draw(); if (grown < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
  };

  /* Waterfall: [{label, value, kind:'total'|'neg'|'pos'}] */
  Ch.waterfall = (host, steps, opt = {}) => {
    host.classList.add('fig'); host.style.height = (opt.height || 300) + 'px';
    host.innerHTML = '<svg></svg><div class="ch-tip"></div>';
    const svg = host.querySelector('svg'), tip = host.querySelector('.ch-tip');
    let k = U.reduced() ? 1 : 0;
    const draw = () => {
      const W = host.clientWidth, H = host.clientHeight, M = { l: 8, r: 8, t: 26, b: 40 }, iw = W - M.l - M.r, ih = H - M.t - M.b; if (W < 40) return;
      const mx = Math.max(1, ...steps.map((s) => s.value)) * 1.1;
      const Y = (v) => M.t + ih - v / mx * ih;
      const n = steps.length, step = iw / n, bw = Math.min(64, step * .66);
      let run = 0, g = '';
      const narrow = W < 560;
      steps.forEach((s, i) => {
        let a, b;
        if (s.kind === 'total') { a = 0; b = s.value; run = s.value; } else { a = run; b = run - s.value; run = b; }
        const lo = Math.min(a, b), hi = Math.max(a, b);
        const x = M.l + step * i + (step - bw) / 2;
        const col = s.kind === 'total' ? (s.color || 'var(--c1)') : 'var(--bad)';
        const hh = (Y(lo) - Y(hi)) * k;
        g += `<rect x="${x}" y="${Y(lo) - hh}" width="${bw}" height="${Math.max(1, hh)}" fill="${col}" rx="2" opacity="${s.kind === 'total' ? 1 : .78}" data-i="${i}"/>`;
        if (i < n - 1) g += `<line x1="${x + bw}" x2="${x + step}" y1="${Y(run)}" y2="${Y(run)}" stroke="var(--line-2)" stroke-dasharray="2 2"/>`;
        g += `<text x="${x + bw / 2}" y="${Y(hi) - 7}" text-anchor="middle" font-size="${narrow ? 10 : 12}" font-weight="600" fill="var(--ink)" style="font-variant-numeric:tabular-nums">${s.kind === 'total' ? '' : '−'}${U.esc(narrow ? U.moneyShort(s.value).replace('R$ ', '') : U.moneyShort(s.value))}</text>`;
        g += `<text x="${x + bw / 2}" y="${H - 22}" text-anchor="middle" font-size="11" fill="var(--muted)">${U.esc(narrow ? s.short || s.label : s.label)}</text>`;
      });
      g += `<line x1="${M.l}" x2="${W - M.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line-2)"/>`;
      svg.innerHTML = g;
    };
    svg.addEventListener('pointermove', (e) => {
      const i = e.target.dataset && e.target.dataset.i; if (i == null) { tip.classList.remove('on'); return; }
      const s = steps[+i], r = host.getBoundingClientRect();
      tip.innerHTML = `<b>${U.esc(s.label)}</b><div class="r"><span>Valor</span><span>${s.kind === 'total' ? '' : '−'}${U.money(s.value)}</span></div>${s.note ? `<div style="opacity:.75;margin-top:4px;max-width:220px;white-space:normal">${U.esc(s.note)}</div>` : ''}`;
      tip.classList.add('on'); let x = e.clientX - r.left + 12; if (x + tip.offsetWidth > r.width) x -= tip.offsetWidth + 24; tip.style.left = x + 'px'; tip.style.top = '0';
    });
    svg.addEventListener('pointerleave', () => tip.classList.remove('on'));
    if (opt.onClick) svg.addEventListener('click', (e) => { const i = e.target.dataset && e.target.dataset.i; if (i != null) opt.onClick(steps[+i]); });
    const ro = new ResizeObserver(draw); ro.observe(host);
    if (!k) { const t0 = performance.now(); const st = (t) => { k = ease(Math.min(1, (t - t0) / 900)); draw(); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
  };

  /* Barras horizontais em HTML */
  Ch.hbars = (items, o = {}) => {
    const mx = Math.max(...items.map((x) => x.value), 1e-9);
    return `<div class="hbar">${items.map((x, i) => `<div class="row ${x.dim ? 'dim' : ''}" data-id="${U.esc(x.id || '')}" tabindex="0" role="button"><div class="nm">${x.lead || ''}<span>${U.esc(x.label)}</span></div><div class="val">${U.esc(x.valueLabel || U.money(x.value))}${x.sub ? `<span class="muted" style="margin-left:8px">${U.esc(x.sub)}</span>` : ''}</div><div class="track"><i style="width:${(x.value / mx * 100).toFixed(1)}%;--c:${x.color || o.color || 'var(--brand)'}"></i></div></div>`).join('')}</div>`;
  };

  /* Heatmap dia da semana × hora */
  Ch.heat = (grid, fmt) => {
    const mx = Math.max(1, ...grid.flat());
    let h = '<div class="heat"><span></span>' + Array.from({ length: 24 }, (_, i) => `<span style="place-items:center">${i % 3 ? '' : i}</span>`).join('');
    grid.forEach((row, d) => { h += `<span>${U.SEM[d]}</span>` + row.map((v, hr) => `<i style="opacity:${v ? (.12 + .88 * v / mx).toFixed(2) : .05}" title="${U.SEM[d]} ${hr}h · ${fmt ? fmt(v) : v}"></i>`).join(''); });
    return h + '</div>';
  };

  /* Treemap squarified */
  Ch.treemap = (items, W, H) => {
    const total = U.sum(items, (x) => x.value); if (!total) return [];
    const area = items.map((x) => ({ ...x, a: x.value / total * W * H })).sort((a, b) => b.a - a.a);
    const out = []; let rect = { x: 0, y: 0, w: W, h: H }, row = [];
    const worst = (r, side) => { const s = U.sum(r, (x) => x.a), mx = Math.max(...r.map((x) => x.a)), mn = Math.min(...r.map((x) => x.a)); return Math.max(side * side * mx / (s * s), s * s / (side * side * mn)); };
    const layout = (r) => {
      const s = U.sum(r, (x) => x.a);
      if (rect.w >= rect.h) { const w = s / rect.h; let y = rect.y; r.forEach((x) => { const h = x.a / w; out.push({ ...x, x: rect.x, y, w, h }); y += h; }); rect = { x: rect.x + w, y: rect.y, w: rect.w - w, h: rect.h }; }
      else { const h = s / rect.w; let x0 = rect.x; r.forEach((x) => { const w = x.a / h; out.push({ ...x, x: x0, y: rect.y, w, h }); x0 += w; }); rect = { x: rect.x, y: rect.y + h, w: rect.w, h: rect.h - h }; }
    };
    for (const it of area) {
      const side = Math.min(rect.w, rect.h);
      if (!row.length || worst([...row, it], side) <= worst(row, side)) row.push(it);
      else { layout(row); row = [it]; }
    }
    if (row.length) layout(row);
    return out;
  };

  /* Pizza / rosca com legenda, hover e animação de abertura.
     items: [{label, value, color, id}] · opt: {fmt, center, onClick, size} */
  Ch.pie = (host, items, opt = {}) => {
    const fmt = opt.fmt || U.money;
    const data = items.filter((x) => x.value > 0);
    const tot = U.sum(data, (x) => x.value);
    host.classList.add('pie');
    if (!tot) { host.innerHTML = '<p class="muted" style="margin:0">Sem dados no período.</p>'; return; }
    const R = 100, r0 = opt.donut === false ? 0 : 64;
    host.innerHTML = `<div class="pie-fig"><svg viewBox="-110 -110 220 220" role="img" aria-label="${U.esc(opt.label || 'Gráfico de pizza')}"></svg>${opt.center !== false ? `<div class="pie-c"><b style="font-size:${String(opt.centerValue || (fmt === U.money ? U.moneyShort(tot) : fmt(tot))).length > 8 ? 14 : 18}px">${U.esc(opt.centerValue || (fmt === U.money ? U.moneyShort(tot) : fmt(tot)))}</b><span>${U.esc(opt.center || 'total')}</span></div>` : ''}<div class="ch-tip"></div></div>
      <ul class="pie-leg">${data.map((x, i) => `<li data-i="${i}" tabindex="0"><i style="background:${x.color}"></i><span class="pl">${U.esc(x.label)}</span><b>${U.pct(x.value / tot, 0)}</b><span class="pv">${U.esc(fmt(x.value))}</span></li>`).join('')}</ul>`;
    const svg = host.querySelector('svg'), tip = host.querySelector('.ch-tip'), fig = host.querySelector('.pie-fig');
    let k = U.reduced() ? 1 : 0, hov = null;
    const arc = (a0, a1, ro, ri) => {
      if (a1 - a0 >= Math.PI * 2 - 1e-6) a1 = a0 + Math.PI * 2 - 1e-4;
      const p = (a, rr) => [Math.sin(a) * rr, -Math.cos(a) * rr], L = a1 - a0 > Math.PI ? 1 : 0;
      const [x0, y0] = p(a0, ro), [x1, y1] = p(a1, ro);
      if (!ri) return `M0 0L${x0} ${y0}A${ro} ${ro} 0 ${L} 1 ${x1} ${y1}Z`;
      const [x2, y2] = p(a1, ri), [x3, y3] = p(a0, ri);
      return `M${x0} ${y0}A${ro} ${ro} 0 ${L} 1 ${x1} ${y1}L${x2} ${y2}A${ri} ${ri} 0 ${L} 0 ${x3} ${y3}Z`;
    };
    const draw = () => {
      let a = 0, g = '';
      data.forEach((x, i) => {
        const sw = x.value / tot * Math.PI * 2 * k, mid = a + sw / 2, off = hov === i ? 7 : 0;
        g += `<path d="${arc(a, a + sw, R, r0)}" fill="${x.color}" data-i="${i}" transform="translate(${Math.sin(mid) * off} ${-Math.cos(mid) * off})" stroke="var(--surface)" stroke-width="2" style="cursor:${opt.onClick ? 'pointer' : 'default'};opacity:${hov == null || hov === i ? 1 : .55};transition:opacity .15s"/>`;
        a += sw;
      });
      svg.innerHTML = g;
    };
    const show = (i, e) => {
      hov = i; draw(); U.$$('.pie-leg li', host).forEach((li) => li.classList.toggle('on', +li.dataset.i === i));
      if (i == null) { tip.classList.remove('on'); return; }
      const x = data[i];
      tip.innerHTML = `<b>${U.esc(x.label)}</b><div class="r"><span>${U.esc(fmt(x.value))}</span><span>${U.pct(x.value / tot, 1)}</span></div>`;
      tip.classList.add('on');
      if (e) { const rr = fig.getBoundingClientRect(); tip.style.left = Math.min(rr.width - 150, e.clientX - rr.left + 10) + 'px'; tip.style.top = (e.clientY - rr.top + 10) + 'px'; }
      else { tip.style.left = '10px'; tip.style.top = '10px'; }
    };
    svg.addEventListener('pointermove', (e) => { const i = e.target.dataset && e.target.dataset.i; show(i == null ? null : +i, e); });
    svg.addEventListener('pointerleave', () => show(null));
    const leg = host.querySelector('.pie-leg');
    leg.addEventListener('pointerover', (e) => { const li = e.target.closest('li'); if (li) show(+li.dataset.i); });
    leg.addEventListener('pointerleave', () => show(null));
    leg.addEventListener('focusin', (e) => { const li = e.target.closest('li'); if (li) show(+li.dataset.i); });
    if (opt.onClick) {
      const go = (e) => { const t = e.target.closest('[data-i]'); if (t) opt.onClick(data[+t.dataset.i]); };
      svg.addEventListener('click', go); leg.addEventListener('click', go); leg.style.cursor = 'pointer';
      leg.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(e); });
    }
    if (!k) { const t0 = performance.now(); const st = (t) => { k = 1 - Math.pow(1 - Math.min(1, (t - t0) / 800), 3); draw(); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); } else draw();
  };

  FV.Ch = Ch;
})();
