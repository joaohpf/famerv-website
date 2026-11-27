/* FAMERV Admin — utilitários puros (formatação, datas, DOM, exportação). */
window.FV = window.FV || {};
(() => {
  const U = {};
  const DAY = 864e5;
  U.DAY = DAY;

  // ---------- formatação ----------
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const brl0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const num = new Intl.NumberFormat('pt-BR');
  U.money = (v) => brl.format(v || 0);
  U.money0 = (v) => brl0.format(Math.round(v || 0));
  U.moneyShort = (v) => {
    const a = Math.abs(v);
    if (a >= 1e6) return 'R$ ' + (v / 1e6).toFixed(1).replace('.', ',') + ' mi';
    if (a >= 1e4) return 'R$ ' + (v / 1e3).toFixed(1).replace('.', ',') + ' mil';
    return brl0.format(Math.round(v));
  };
  U.n = (v) => num.format(Math.round(v || 0));
  U.pct = (v, d = 1) => (v == null || !isFinite(v) ? '—' : (v * 100).toFixed(d).replace('.', ',') + '%');
  U.signedPct = (v) => (v == null || !isFinite(v) ? null : (v > 0 ? '+' : '') + (v * 100).toFixed(1).replace('.', ',') + '%');
  U.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.cents = (v) => Math.round(v * 100) / 100;

  // ---------- datas (pt-BR) ----------
  const pad = (x) => String(x).padStart(2, '0');
  // Datas ausentes (ex.: evento ainda sem data definida) aparecem como "a definir".
  const NO_DATE = 'a definir';
  const dated = (fn) => (t, ...rest) => (t == null ? NO_DATE : fn(t, ...rest));
  U.d = dated((t) => { const x = new Date(t); return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}/${x.getFullYear()}`; });
  U.dShort = dated((t) => { const x = new Date(t); return `${pad(x.getDate())}/${pad(x.getMonth() + 1)}`; });
  U.hm = dated((t) => { const x = new Date(t); return `${pad(x.getHours())}:${pad(x.getMinutes())}`; });
  U.dt = (t) => (t == null ? NO_DATE : U.d(t) + ' ' + U.hm(t));
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MESF = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  U.MES = MES; U.MESF = MESF; U.SEM = SEM;
  U.dLong = dated((t) => { const x = new Date(t); return `${x.getDate()} ${MES[x.getMonth()]} ${x.getFullYear()}`; });
  U.dMon = dated((t) => { const x = new Date(t); return `${x.getDate()} ${MES[x.getMonth()]}`; });
  U.sod = (t) => { const x = new Date(t); x.setHours(0, 0, 0, 0); return x.getTime(); };
  U.eod = (t) => U.sod(t) + DAY - 1;
  U.addDays = (t, n) => { const x = new Date(t); x.setDate(x.getDate() + n); return x.getTime(); };
  U.isoDate = (t) => { const x = new Date(t); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
  U.fromIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
  U.ago = (t) => {
    const s = (Date.now() - t) / 1000;
    if (s < 60) return 'agora';
    if (s < 3600) return `há ${Math.floor(s / 60)} min`;
    if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
    if (s < 86400 * 7) return `há ${Math.floor(s / 86400)} d`;
    return U.dMon(t);
  };
  U.until = (t) => {
    if (t == null) return 'data a definir';
    const d = Math.round((U.sod(t) - U.sod(Date.now())) / DAY);
    if (d === 0) return 'hoje';
    if (d === 1) return 'amanhã';
    if (d > 0) return `em ${d} dias`;
    return `há ${-d} dias`;
  };

  // ---------- PRNG determinístico ----------
  U.rng = (seed) => {
    let s = seed >>> 0;
    const r = () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.wpick = (arr, w) => { const tot = w.reduce((a, b) => a + b, 0); let x = r() * tot; for (let i = 0; i < arr.length; i++) { x -= w[i]; if (x <= 0) return arr[i]; } return arr[arr.length - 1]; };
    return r;
  };
  U.uid = (p = '') => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6);

  // ---------- DOM ----------
  U.$ = (s, r = document) => r.querySelector(s);
  U.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  U.h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  U.debounce = (fn, ms = 160) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  U.reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  U.sum = (arr, f = (x) => x) => arr.reduce((a, x) => a + (f(x) || 0), 0);
  U.groupBy = (arr, f) => arr.reduce((m, x) => { const k = f(x); (m[k] = m[k] || []).push(x); return m; }, {});
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  U.maskCPF = (c) => c ? '•••.' + c.slice(4, 7) + '.•••-' + c.slice(-2) : '—';
  U.maskEmail = (e) => { const [a, b] = e.split('@'); return a.slice(0, 2) + '•••@' + b; };
  U.maskPhone = (p) => p.replace(/\d(?=\d{4})/g, '•');
  U.norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  // Animação de número (interpolação)
  U.tween = (el, to, fmt, ms = 650) => {
    const from = parseFloat(el.dataset.v || '0');
    el.dataset.v = to;
    if (U.reduced() || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // ---------- exportação (arquivos reais) ----------
  let dl = null;
  U.downloadsReady = (async () => {
    try { if (window.claude && window.claude.use) dl = await window.claude.use('downloads'); } catch (e) { dl = null; }
    return dl;
  })();
  U.canDownload = () => !!dl || !window.claude;
  U.saveFile = async (filename, data) => {
    if (dl) {
      try { await dl.save({ filename, data }); return { ok: true }; }
      catch (e) { return { ok: false, code: e && e.code, message: e && e.message }; }
    }
    if (!window.claude) { // fora do Claude (ex.: servidor local)
      const blob = data instanceof Blob ? data : new Blob([data]);
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      return { ok: true };
    }
    return { ok: false, code: 'unavailable' };
  };
  U.toCSV = (cols, rows) => {
    const q = (v) => { const s = String(v ?? ''); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    return '﻿' + [cols.map((c) => q(c.label)).join(';'), ...rows.map((r) => cols.map((c) => q(c.raw ? c.raw(r) : r[c.key])).join(';'))].join('\n');
  };
  let xlsxP = null;
  U.loadXLSX = () => xlsxP || (xlsxP = new Promise((res, rej) => {
    if (window.XLSX) return res(window.XLSX);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
    s.onload = () => res(window.XLSX); s.onerror = () => { xlsxP = null; rej(new Error('Biblioteca XLSX indisponível')); };
    document.head.appendChild(s);
  }));
  U.toXLSX = async (sheetName, cols, rows) => {
    const X = await U.loadXLSX();
    const aoa = [cols.map((c) => c.label), ...rows.map((r) => cols.map((c) => (c.xraw ? c.xraw(r) : c.raw ? c.raw(r) : r[c.key])))];
    const ws = X.utils.aoa_to_sheet(aoa);
    ws['!cols'] = cols.map((c) => ({ wch: Math.max(10, c.label.length + 2) }));
    const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
    const buf = X.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([buf]);
  };

  FV.U = U;
})();
