/* Ilustrações geradas em SVG: produtos, capas de eventos, marca provisória, estados vazios.
   Identidade PROVISÓRIA — substituível pelos arquivos oficiais da FAMERV. */
(() => {
  const { C } = FV;
  const A = {};
  const hex = (c) => (C.COLORS[c] || { hex: c }).hex;
  const light = (c) => ['branca', 'off', 'amarela', 'cinza'].includes(c);
  const shade = (h, k) => { const n = parseInt(h.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (x) => Math.max(0, Math.min(255, Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k))); return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); };
  let gid = 0;

  A.pulse = (x, y, w, h, stroke, sw = 3) => {
    const k = w / 100;
    return `<path d="M${x} ${y} h${22 * k} l${6 * k} ${-h * .35} l${7 * k} ${h} l${8 * k} ${-h * 1.3} l${7 * k} ${h * .95} l${5 * k} ${-h * .3} h${45 * k}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  };
  const arara = (cx, cy, s, fill, acc) => `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-30 6 C-14 -18 6 -22 20 -14 C26 -11 30 -6 32 -1 L22 -3 C14 -2 8 4 2 12 C-6 22 -18 26 -32 24 C-22 18 -20 12 -30 6Z" fill="${fill}"/><path d="M20 -14 C28 -14 34 -9 36 -3 L30 -2 C29 -7 25 -10 20 -10Z" fill="${acc}"/><circle cx="22" cy="-8" r="1.6" fill="${acc === '#15171B' ? '#fff' : '#15171B'}"/><path d="M-30 6 C-40 12 -46 22 -48 34 C-38 28 -32 24 -26 22Z" fill="${acc}"/></g>`;

  const print = (kind, col, cx, cy, s = 1) => {
    const ink = light(col) ? '#2340D8' : '#F2C230', ink2 = light(col) ? '#15171B' : '#F4F4F2';
    switch (kind) {
      case 'arara': return arara(cx, cy, .62 * s, ink, ink2);
      case 'pulse': return A.pulse(cx - 26 * s, cy, 52 * s, 16 * s, ink, 3.2 * s) + `<text x="${cx}" y="${cy + 20 * s}" text-anchor="middle" style="font-family:Archivo,sans-serif;font-stretch:70%" font-weight="800" font-size="${9 * s}" letter-spacing="1" fill="${ink2}">CIANOSE</text>`;
      case 'caninde': return `<g fill="${ink}"><rect x="${cx - 22 * s}" y="${cy - 14 * s}" width="${44 * s}" height="${5 * s}"/><rect x="${cx - 22 * s}" y="${cy - 5 * s}" width="${44 * s}" height="${5 * s}" fill="${ink2}"/><rect x="${cx - 22 * s}" y="${cy + 4 * s}" width="${44 * s}" height="${5 * s}"/></g><text x="${cx}" y="${cy + 24 * s}" text-anchor="middle" style="font-family:Archivo,sans-serif;font-stretch:70%" font-weight="800" font-size="${9 * s}" fill="${ink2}">CANINDÉ</text>`;
      case 'num': return `<text x="${cx}" y="${cy + 14 * s}" text-anchor="middle" style="font-family:Archivo,sans-serif;font-stretch:62%" font-weight="800" font-size="${40 * s}" fill="${ink}">26</text>`;
      case 'college': return `<text x="${cx}" y="${cy + 4 * s}" text-anchor="middle" style="font-family:Archivo,sans-serif;font-stretch:75%" font-weight="800" font-size="${15 * s}" fill="${ink}" letter-spacing="1">FAMERV</text><text x="${cx}" y="${cy + 16 * s}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="600" font-size="${6 * s}" fill="${ink2}" letter-spacing="2">MEDICINA · RV</text>`;
      default: return '';
    }
  };

  const shapes = {
    tee: (c, pr) => `<path d="M62 46 L84 36 C90 46 110 46 116 36 L138 46 L158 72 L140 84 L132 76 L132 160 L68 160 L68 76 L60 84 L42 72Z" fill="${c}"/><path d="M84 36 C90 46 110 46 116 36 L112 34 C106 40 94 40 88 34Z" fill="${shade(c, -.18)}"/>${print(pr, c, 100, 96)}`,
    jersey: (c, pr, col) => `<path d="M64 46 L86 38 L100 56 L114 38 L136 46 L156 76 L138 86 L132 80 L132 160 L68 160 L68 80 L62 86 L44 76Z" fill="${c}"/><path d="M86 38 L100 56 L114 38 L110 37 L100 50 L90 37Z" fill="${light(col) ? '#2340D8' : '#F2C230'}"/><rect x="68" y="150" width="64" height="4" fill="${light(col) ? '#2340D8' : '#F2C230'}"/>${print(pr || 'num', col, 100, 98)}`,
    hoodie: (c, pr) => `<path d="M62 52 L82 40 C84 26 116 26 118 40 L138 52 L156 128 L140 132 L134 92 L134 164 L66 164 L66 92 L60 132 L44 128Z" fill="${c}"/><path d="M82 40 C84 26 116 26 118 40 C112 52 88 52 82 40Z" fill="${shade(c, -.22)}"/><path d="M80 132 h40 v18 h-40z" fill="${shade(c, -.1)}"/>${print(pr, c, 100, 92, .9)}`,
    tank: (c, pr) => `<path d="M76 36 C80 52 120 52 124 36 L132 38 C130 60 136 70 140 80 L140 160 L60 160 L60 80 C64 70 70 60 68 38Z" fill="${c}"/>${print(pr, c, 100, 104)}`,
    shorts: (c) => `<path d="M58 60 L142 60 L150 148 L108 150 L100 98 L92 150 L50 148Z" fill="${c}"/><rect x="58" y="60" width="84" height="10" fill="${shade(c, -.2)}"/><path d="M100 98 L100 70" stroke="${shade(c, -.25)}" stroke-width="1.5"/>`,
    lanyard: (c) => `<path d="M70 30 C66 90 86 130 100 140 C114 130 134 90 130 30" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="M70 30 C66 90 86 130 100 140 C114 130 134 90 130 30" fill="none" stroke="${light(c.replace ? '' : '') ? '#15171B' : 'rgba(255,255,255,.55)'}" stroke-width="1.5" stroke-dasharray="6 7"/><rect x="92" y="138" width="16" height="10" rx="2" fill="#B9BCC2"/><path d="M96 148 c-8 6 -8 18 4 20 c12 -2 12 -14 4 -20" fill="none" stroke="#8D9098" stroke-width="4"/>`,
    cup: (c) => `<path d="M72 40 L128 40 L120 164 L80 164Z" fill="${c}" opacity=".92"/><path d="M72 40 L128 40 L127 52 L73 52Z" fill="${shade(c, -.15)}"/><rect x="92" y="18" width="5" height="40" rx="2" fill="#15171B" transform="rotate(12 94 38)"/>${A.pulse(80, 108, 40, 14, light(c) ? '#2340D8' : '#fff', 2.6)}`,
    mug: (c) => `<rect x="62" y="62" width="62" height="78" rx="6" fill="${c}"/><path d="M124 80 h12 a14 14 0 0 1 0 28 h-12" fill="none" stroke="${c}" stroke-width="9"/><ellipse cx="93" cy="62" rx="31" ry="5" fill="${shade(c, -.2)}"/>${A.pulse(70, 102, 46, 14, light(c) ? '#2340D8' : '#F2C230', 2.6)}`,
    cap: (c) => `<path d="M50 112 C50 64 150 64 150 112Z" fill="${c}"/><path d="M118 112 C140 108 166 112 172 122 C150 126 128 122 112 116Z" fill="${shade(c, -.2)}"/><circle cx="100" cy="72" r="4" fill="${shade(c, -.25)}"/>${arara(98, 96, .42, light(c) ? '#2340D8' : '#F2C230', '#F4F4F2')}`,
    flag: (c) => `<rect x="44" y="26" width="5" height="150" fill="#8D9098"/><path d="M49 32 C90 22 120 44 160 34 L160 112 C120 122 90 100 49 110Z" fill="${c}"/><path d="M49 58 C90 48 120 70 160 60 L160 80 C120 90 90 68 49 78Z" fill="#2340D8"/><text x="104" y="104" text-anchor="middle" style="font-family:Archivo,sans-serif;font-stretch:70%" font-weight="800" font-size="13" fill="#15171B">CANINDÉ</text>`,
    kit: (c) => `<rect x="44" y="70" width="112" height="86" rx="4" fill="#15171B"/><rect x="44" y="70" width="112" height="14" fill="${c}"/>${A.pulse(62, 124, 76, 20, '#F2C230', 3)}<text x="100" y="148" text-anchor="middle" style="font-family:Archivo,sans-serif;font-stretch:70%" font-weight="800" font-size="11" fill="#fff" letter-spacing="1">KIT CALOURO</text>`,
    socks: (c) => `<path d="M80 30 h30 v80 c0 10 4 14 14 20 c16 10 10 34 -8 30 l-34 -10 c-10 -3 -12 -12 -12 -20Z" fill="${c}"/><rect x="80" y="30" width="30" height="12" fill="${shade(c, -.15)}"/><rect x="80" y="50" width="30" height="4" fill="#2340D8"/>`,
  };

  // Imagem do produto (render ilustrativo) — usa fotos enviadas quando existirem
  A.product = (p, color, opts = {}) => {
    if (p.images && p.images.length && !opts.render) return `<img src="${p.images[0]}" alt="" loading="lazy">`;
    const col = color || p.colors[0], c = hex(col), id = 'pg' + (++gid);
    const back = opts.back;
    const body = (shapes[p.art] || shapes.tee)(c, back ? '' : p.print, col);
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${FV.U.esc(p.name)}" class="pimg"><defs><radialGradient id="${id}" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="var(--studio-a)"/><stop offset="1" stop-color="var(--studio-b)"/></radialGradient></defs><rect width="200" height="200" fill="url(#${id})"/><ellipse cx="100" cy="176" rx="58" ry="6" fill="#000" opacity=".08"/><g style="filter:drop-shadow(0 3px 4px rgba(0,0,0,.14))">${body}</g>${back && ['tee', 'jersey'].includes(p.art) ? `<text x="100" y="104" text-anchor="middle" style="font-family:Archivo,sans-serif;font-stretch:62%" font-weight="800" font-size="34" fill="${light(col) ? '#2340D8' : '#F2C230'}">10</text><text x="100" y="70" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="700" font-size="9" letter-spacing="2" fill="${light(col) ? '#15171B' : '#fff'}">FAMERV</text>` : ''}</svg>`;
  };

  // Marca provisória: monograma com pulso
  A.mark = (size = 28) => `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="var(--brand)"/><path d="M12 10 h16 v5 h-10 v4 h8 v5 h-8 v6 h-6z" fill="#fff"/><path d="M4 27 h7 l2 -4 l3 8 l3 -12 l3 8 h14" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

  // Capa de evento (pôster gerado)
  A.cover = (e, w = 640, h = 280) => {
    const seed = [...e.id].reduce((a, c) => a + c.charCodeAt(0), 0);
    const palettes = { Festa: ['#15171B', '#F2C230', '#2340D8'], Esporte: ['#2340D8', '#F4F4F2', '#F2C230'], Bateria: ['#0D1440', '#F2C230', '#5B74FF'], Cultural: ['#6E1F2E', '#F2C230', '#F4F4F2'], 'Acadêmico': ['#1C2B4A', '#E9E4D8', '#F2C230'] };
    const [bg, a, b] = palettes[e.category] || palettes.Festa;
    let art = '';
    if (e.category === 'Esporte') art = `<g fill="none" stroke="${a}" stroke-opacity=".28" stroke-width="3"><rect x="${w * .52}" y="24" width="${w * .44}" height="${h - 48}"/><line x1="${w * .74}" y1="24" x2="${w * .74}" y2="${h - 24}"/><circle cx="${w * .74}" cy="${h / 2}" r="${h * .16}"/></g><circle cx="${w * .82}" cy="${h * .34}" r="${h * .1}" fill="${b}"/>`;
    else if (e.category === 'Bateria') art = Array.from({ length: 6 }, (_, i) => A.pulse(w * .45, 40 + i * (h - 60) / 5, w * .55, 22 + (i % 3) * 8, i === 2 ? a : b, i === 2 ? 4 : 1.6)).join('');
    else if (e.category === 'Cultural') art = Array.from({ length: 7 }, (_, i) => `<rect x="${w * .55 + i * w * .06}" y="0" width="${w * .03}" height="${h}" fill="${i % 2 ? a : b}" opacity=".85" transform="skewX(-14)"/>`).join('');
    else art = Array.from({ length: 9 }, (_, i) => { const rr = 18 + ((seed * (i + 3)) % 60); return `<circle cx="${w * .55 + ((seed * (i + 7)) % (w * .42))}" cy="${(seed * (i + 11)) % h}" r="${rr}" fill="${i % 3 ? a : b}" opacity="${i % 2 ? .9 : .5}"/>`; }).join('');
    const words = e.name.toUpperCase().split(' ');
    let fs = Math.min(h * .2, 64); const per = Math.max(8, Math.floor(w * .58 / (fs * .44)));
    const lines = []; let cur = '';
    for (const wd of words) { if ((cur + ' ' + wd).trim().length > per) { lines.push(cur.trim()); cur = wd; } else cur += ' ' + wd; } lines.push(cur.trim());
    if (lines.length > 2) fs *= .8;
    const longest = Math.max(...lines.map((l) => l.length)); fs = Math.min(fs, w * .62 / (longest * .46));
    const L = lines.slice(0, 3);
    const txt = L.map((l, i) => `<text x="${w * .04}" y="${h - h * .1 - (L.length - 1 - i) * fs * .94}" style="font-family:Archivo,sans-serif;font-stretch:62%;font-weight:800" font-size="${fs}" fill="${bg === '#F4F4F2' ? '#15171B' : '#fff'}">${FV.U.esc(l)}</text>`).join('');
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMinYMax slice" class="cover" aria-hidden="true"><rect width="${w}" height="${h}" fill="${bg}"/>${art}<rect width="${w * .62}" height="${h}" fill="${bg}" opacity=".35"/>${txt}<text x="${w * .04}" y="${Math.max(24, h * .16)}" font-family="Geist, sans-serif" font-weight="600" font-size="${Math.max(11, h * .045)}" fill="${a}" letter-spacing="1.5">${FV.U.esc(e.category.toUpperCase())} · FAMERV</text></svg>`;
  };

  // Estado vazio ilustrado
  A.empty = (title, text, action) => `<div class="empty"><svg viewBox="0 0 160 70" aria-hidden="true"><path d="M0 40 h48 l8 -14 l10 30 l12 -48 l10 40 l8 -8 h64" fill="none" stroke="var(--line-2)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M0 40 h48 l8 -14 l10 30 l12 -48 l10 40 l8 -8 h64" fill="none" stroke="var(--brand)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" class="ecg"/></svg><b>${title}</b><p>${text}</p>${action || ''}</div>`;

  FV.A = A;
})();
