/* Dados demonstrativos fictícios, determinísticos e coerentes entre si.
   Nenhum dado pessoal real. Gerados em relação à data atual. */
(() => {
  const { U, C, F } = FV;

  const CATEGORIES = [
    { id: 'cat-cam', name: 'Camisetas' }, { id: 'cat-uni', name: 'Uniformes' }, { id: 'cat-mol', name: 'Moletons' },
    { id: 'cat-reg', name: 'Regatas e shorts' }, { id: 'cat-ace', name: 'Acessórios' }, { id: 'cat-cop', name: 'Copos e canecas' }, { id: 'cat-kit', name: 'Kits' },
  ];
  const COLLECTIONS = ['Temporada 2026', 'Cianose', 'Canindé', 'Calourada', 'Essenciais'];

  // [id, nome, art, categoria, preço, promo, custo, cores, tamanhos, status, coleção, popularidade, lançamento(dias), estampa]
  const PRODUCTS = [
    ['arara-voo', 'Camiseta Arara em Voo', 'tee', 'cat-cam', 89.9, null, 34, ['azul', 'branca', 'preta'], ['P', 'M', 'G', 'GG'], 'publicado', 'Temporada 2026', 10, -140, 'arara'],
    ['cianose-pulse', 'Camiseta Cianose Pulse', 'tee', 'cat-cam', 79.9, 69.9, 31, ['preta', 'azul'], ['P', 'M', 'G', 'GG'], 'publicado', 'Cianose', 8, -150, 'pulse'],
    ['caninde-arq', 'Camiseta Canindé Arquibancada', 'tee', 'cat-cam', 84.9, null, 32, ['amarela', 'branca'], ['P', 'M', 'G', 'GG'], 'publicado', 'Canindé', 6, -120, 'caninde'],
    ['uni-home', 'Uniforme de Jogo 2026 · Home', 'jersey', 'cat-uni', 149.9, null, 58, ['azul'], ['PP', 'P', 'M', 'G', 'GG', 'XG'], 'publicado', 'Temporada 2026', 7, -110, 'num'],
    ['uni-away', 'Uniforme de Jogo 2026 · Away', 'jersey', 'cat-uni', 149.9, null, 58, ['branca'], ['PP', 'P', 'M', 'G', 'GG', 'XG'], 'publicado', 'Temporada 2026', 4, -110, 'num'],
    ['mol-college', 'Moletom FAMERV College', 'hoodie', 'cat-mol', 199.9, null, 86, ['cinza', 'preta', 'vinho'], ['P', 'M', 'G', 'GG'], 'publicado', 'Essenciais', 5, -90, 'college'],
    ['mol-zip', 'Moletom Cianose Zip', 'hoodie', 'cat-mol', 219.9, null, 95, ['azul', 'preta'], ['P', 'M', 'G', 'GG'], 'agendado', 'Cianose', 0, 12, 'pulse'],
    ['regata-inter', 'Regata Interbatalha', 'tank', 'cat-reg', 69.9, null, 26, ['azul', 'branca'], ['P', 'M', 'G', 'GG'], 'publicado', 'Temporada 2026', 4, -100, 'arara'],
    ['shorts-treino', 'Shorts de Treino', 'shorts', 'cat-reg', 79.9, null, 30, ['preta', 'azul'], ['P', 'M', 'G', 'GG'], 'publicado', 'Essenciais', 3, -130, ''],
    ['tirante', 'Tirante FAMERV', 'lanyard', 'cat-ace', 24.9, null, 6, ['azul', 'amarela'], ['U'], 'publicado', 'Essenciais', 9, -150, ''],
    ['copo-long', 'Copo Long Drink 700 ml', 'cup', 'cat-cop', 34.9, null, 11, ['azul', 'amarela', 'off'], ['U'], 'publicado', 'Calourada', 9, -150, ''],
    ['caneca-plantao', 'Caneca Plantão', 'mug', 'cat-cop', 44.9, null, 16, ['branca', 'preta'], ['U'], 'publicado', 'Essenciais', 3, -80, ''],
    ['bone-arara', 'Boné Arara', 'cap', 'cat-ace', 69.9, null, 24, ['preta', 'azul'], ['U'], 'publicado', 'Temporada 2026', 3, -70, ''],
    ['bandeira-caninde', 'Bandeira Canindé 1,5 m', 'flag', 'cat-ace', 119.9, null, 45, ['amarela'], ['U'], 'publicado', 'Canindé', 1, -60, ''],
    ['kit-calouro', 'Kit Calouro 26.2', 'kit', 'cat-kit', 179.9, 159.9, 70, ['azul'], ['P', 'M', 'G', 'GG'], 'publicado', 'Calourada', 3, -125, ''],
    ['meia-cano', 'Meia Cano Alto', 'socks', 'cat-ace', 29.9, null, 9, ['branca', 'preta'], ['U'], 'rascunho', 'Essenciais', 0, 30, ''],
    ['cam-inter25', 'Camiseta Intermed 2025', 'tee', 'cat-cam', 74.9, null, 29, ['preta'], ['P', 'M', 'G'], 'arquivado', 'Temporada 2026', 0, -380, 'num'],
  ];

  const FIRST = ['Ana', 'Beatriz', 'Bruno', 'Camila', 'Carolina', 'Daniel', 'Eduarda', 'Felipe', 'Gabriel', 'Giovana', 'Gustavo', 'Helena', 'Igor', 'Isabela', 'João', 'Júlia', 'Larissa', 'Leonardo', 'Letícia', 'Lucas', 'Luísa', 'Marcela', 'Mariana', 'Matheus', 'Natália', 'Otávio', 'Paula', 'Pedro', 'Rafael', 'Renata', 'Rodrigo', 'Sofia', 'Thiago', 'Valentina', 'Vinícius', 'Yasmin', 'Amanda', 'Caio', 'Fernanda', 'Henrique'];
  const LAST = ['Almeida', 'Barbosa', 'Cardoso', 'Carvalho', 'Castro', 'Costa', 'Dias', 'Duarte', 'Ferreira', 'Freitas', 'Gomes', 'Lima', 'Lopes', 'Machado', 'Martins', 'Melo', 'Mendes', 'Moreira', 'Nogueira', 'Oliveira', 'Pereira', 'Pinto', 'Ramos', 'Ribeiro', 'Rocha', 'Santos', 'Silva', 'Souza', 'Teixeira', 'Vieira'];

  FV.seed = () => {
    const r = U.rng(20261125);
    const now = Date.now();
    const today = U.sod(now);
    const at = (dayOffset, h = 12, m = 0) => U.addDays(today, dayOffset) + h * 3600e3 + m * 60e3;

    // ---------- produtos e variações ----------
    const products = [], variants = {};
    for (const p of PRODUCTS) {
      const [id, name, art, cat, price, promo, cost, colors, sizes, status, collection, pop, launch, print] = p;
      const prod = {
        id, name, art, categoryId: cat, price, promo, cost, colors, sizes, status, collection, print,
        pop, launchAt: at(launch, 10), createdAt: at(Math.min(launch, -5) - 10, 15),
        sku: 'FMV-' + id.split('-').map((s) => s.slice(0, 3).toUpperCase()).join(''),
        description: DESCR[art] || 'Produto oficial da FAMERV Store.',
        images: [], min: art === 'jersey' ? 3 : C.STOCK.lowDefault, history: [],
      };
      products.push(prod);
      for (const c of colors) for (const s of sizes) {
        const vid = `${id}:${c}:${s}`;
        variants[vid] = { id: vid, productId: id, color: c, size: s, sku: `${prod.sku}-${c.slice(0, 2).toUpperCase()}-${s}`, onHand: 0, reserved: 0 };
      }
    }
    const byId = Object.fromEntries(products.map((p) => [p.id, p]));

    // ---------- clientes ----------
    const customers = [];
    const used = new Set();
    for (let i = 0; i < 800; i++) {
      let name; do { name = r.pick(FIRST) + ' ' + r.pick(LAST) + (r() < .35 ? ' ' + r.pick(LAST) : ''); } while (used.has(name)); used.add(name);
      const slug = U.norm(name).split(' ');
      const cpf = Array.from({ length: 11 }, () => r.int(0, 9)).join('');
      customers.push({
        id: 'cli-' + (1001 + i), name,
        email: `${slug[0]}.${slug[slug.length - 1]}${r.int(1, 99)}@exemplo.com.br`,
        phone: `(64) 9${r.int(8000, 9999)}-${r.int(1000, 9999)}`,
        cpf: cpf.slice(0, 3) + '.' + cpf.slice(3, 6) + '.' + cpf.slice(6, 9) + '-' + cpf.slice(9),
        course: r() < .8 ? `Medicina · ${r.int(1, 12)}º período` : r.pick(['Comunidade', 'Ex-aluno', 'Família']),
        socio: r() < .42, createdAt: at(-r.int(5, 400), r.int(8, 22), r.int(0, 59)), status: 'ativo', notes: [],
        weight: r() < .07 ? 7 : r() < .3 ? 1.6 : 1,
      });
    }
    customers[7].status = 'bloqueado';

    // ---------- eventos, tipos, lotes ----------
    const EV = [
      ['ev-calourada', 'Calourada FAMERV 26.2', 'Festa', -98, 22, 'Espaço Villa Verde · Rio Verde', 900, 'encerrado', 'Festa de recepção dos calouros do semestre, com Bateria Cianose ao vivo.', [['Pista', [['1º lote', 45, 300], ['2º lote', 55, 350], ['3º lote', 65, 250]]], ['Sócio', [['Lote único', 35, 200]]]]],
      ['ev-intermed', 'Intermed Centro-Oeste 2026', 'Esporte', -62, 8, 'Complexo Esportivo · Jataí', 600, 'encerrado', 'Delegação FAMERV nos jogos intermedicinas: transporte, kit e acesso às arenas.', [['Delegação', [['1º lote', 180, 200], ['2º lote', 210, 250]]], ['Torcida', [['Lote único', 60, 150]]]]],
      ['ev-sessions', 'Cianose Sessions', 'Bateria', -38, 21, 'Galpão 64 · Rio Verde', 400, 'encerrado', 'Noite da bateria com ensaio aberto, convidados e DJs.', [['Pista', [['1º lote', 30, 200], ['2º lote', 40, 200]]]]],
      ['ev-jogos', 'Jogos Internos FAMERV', 'Esporte', 3, 8, 'Ginásio UniRV · Campus', 300, 'vendas', 'Torneio interno entre períodos: futsal, vôlei e handebol.', [['Atleta', [['Inscrição', 25, 160]]], ['Torcida', [['Gratuito', 0, 140]]]]],
      ['ev-branca', 'Festa Branca Medicina', 'Festa', 11, 23, 'Quinta Real Eventos · Rio Verde', 1200, 'vendas', 'Festa tradicional de fim de ano da Medicina, tudo em branco.', [['Pista', [['1º lote', 70, 400], ['2º lote', 85, 450], ['3º lote', 100, 250]]], ['Open bar', [['Lote único', 160, 100]]]]],
      ['ev-caninde', 'Confraternização Canindé', 'Cultural', 18, 19, 'Sede da Atlética', 350, 'publicado', 'Encerramento da temporada da torcida, com premiação e churrasco.', [['Membro', [['Lote único', 40, 250]]], ['Convidado', [['Lote único', 55, 100]]]]],
      ['ev-intermed27', 'Intermed 2027', 'Esporte', 120, 8, 'A definir', 700, 'rascunho', 'Planejamento da próxima delegação.', [['Delegação', [['Pré-venda', 190, 300]]]]],
    ];
    const events = [], types = [], lots = [];
    for (const [id, name, cat, d, h, place, cap, status, desc, tps] of EV) {
      const date = at(d, h);
      const salesStart = U.addDays(date, d > 60 ? -20 : -40), salesEnd = date - 3 * 3600e3;
      events.push({ id, name, category: cat, date, place, capacity: cap, status, description: desc, salesStart, salesEnd, organizers: ['Diretoria de Eventos'], featured: id === 'ev-branca', createdAt: salesStart - 6 * U.DAY, cover: id });
      for (const [tname, tl] of tps) {
        const tid = id + ':' + U.norm(tname).replace(/\W/g, '');
        types.push({ id: tid, eventId: id, name: tname, perBuyer: tname === 'Atleta' ? 1 : 4 });
        const span = (salesEnd - salesStart) / tl.length;
        tl.forEach(([lname, price, qty], i) => lots.push({ id: tid + ':' + i, eventId: id, typeId: tid, name: lname, price, qty, start: salesStart + span * i, end: salesStart + span * (i + 1), sold: 0, reserved: 0 }));
      }
    }
    const coupons = [
      { id: 'cp1', code: 'CALOURO10', kind: 'pct', value: 10, eventId: null, maxUses: 200, uses: 0, active: true, expires: at(20) },
      { id: 'cp2', code: 'SOCIOBRANCA', kind: 'pct', value: 15, eventId: 'ev-branca', maxUses: 150, uses: 0, active: true, expires: at(10) },
      { id: 'cp3', code: 'CIANOSE5', kind: 'value', value: 5, eventId: 'ev-sessions', maxUses: 80, uses: 0, active: false, expires: at(-38) },
    ];

    // ---------- pedidos ----------
    const orders = [], transactions = [], refunds = [], tickets = [];
    const wCust = customers.map((c) => c.weight);
    const methods = ['pix', 'credito', 'debito', 'boleto'];
    let num = 10001;
    const prodPool = products.filter((p) => p.pop > 0);
    const DAYS = 150;
    for (let d = -DAYS; d <= 0; d++) {
      const date = at(d, 0);
      const dow = new Date(date).getDay();
      let base = 5 + (dow === 1 || dow === 2 ? 1.5 : 0) + (dow === 0 ? -2 : 0) + (d > -60 ? 1.5 : 0);
      // picos de lançamento
      for (const p of prodPool) { const dl = (date - p.launchAt) / U.DAY; if (dl >= 0 && dl < 5) base += 4 - dl * 0.6; }
      const nProd = Math.max(0, Math.round(base + (r() - .5) * 3));
      const live = lots.filter((l) => l.start <= date + U.DAY && l.end >= date && l.sold < l.qty);
      let nTick = 0;
      for (const ev of new Set(live.map((l) => l.eventId))) {
        const e = events.find((x) => x.id === ev);
        if (e.status === 'rascunho') continue;
        const toEv = (e.date - date) / U.DAY;
        nTick += Math.round(e.capacity / 140 * (toEv < 7 ? 3.4 : toEv < 15 ? 1.8 : 1) * (0.6 + r()));
      }
      const plan = [...Array(nProd).fill('p'), ...Array(nTick).fill('t')];
      for (const kind of plan) {
        const hour = r.wpick([9, 11, 12, 13, 15, 18, 19, 20, 21, 22, 23], [3, 4, 6, 5, 4, 6, 8, 10, 9, 6, 3]);
        let t = date + hour * 3600e3 + r.int(0, 59) * 60e3;
        if (t > now) t = now - r.int(5, 300) * 60e3;
        const cust = r.wpick(customers, wCust);
        const items = [];
        if (kind === 'p') {
          const n = r.wpick([1, 2, 3], [6, 3, 1]);
          for (let i = 0; i < n; i++) {
            const pool = prodPool.filter((p) => p.launchAt <= t);
            const p = r.wpick(pool, pool.map((x) => x.pop));
            const color = r.pick(p.colors), size = p.sizes.length === 1 ? 'U' : r.wpick(p.sizes, p.sizes.map((s) => ({ PP: 1, P: 3, M: 5, G: 4, GG: 2, XG: 1 }[s])));
            const vid = `${p.id}:${color}:${size}`;
            const ex = items.find((x) => x.variantId === vid);
            const unit = p.promo && d > -40 ? p.promo : p.price;
            if (ex) ex.qty++; else items.push({ kind: 'product', productId: p.id, variantId: vid, name: p.name, color, size, qty: 1, unit, unitCost: p.cost });
          }
        } else {
          const l = r.pick(live.filter((x) => x.sold < x.qty && events.find((e) => e.id === x.eventId).status !== 'rascunho'));
          if (!l) continue;
          const tp = types.find((x) => x.id === l.typeId);
          const q = Math.min(r.wpick([1, 2, 3, 4], [6, 3, 1, 1]), tp.perBuyer, l.qty - l.sold);
          l.sold += q;
          items.push({ kind: 'ticket', eventId: l.eventId, lotId: l.id, typeId: tp.id, name: `${events.find((e) => e.id === l.eventId).name} · ${tp.name} · ${l.name}`, qty: q, unit: l.price });
        }
        if (!items.length) continue;
        const subtotal = U.cents(U.sum(items, (i) => i.unit * i.qty));
        let discount = 0, coupon = null;
        if (r() < .07 && subtotal > 0) { coupon = 'CALOURO10'; discount = U.cents(subtotal * .1); coupons[0].uses++; }
        const total = U.cents(subtotal - discount);
        const method = total === 0 ? 'pix' : r.wpick(methods, [52, 30, 10, 8]);
        const ageH = (now - t) / 3600e3;
        let fin = r.wpick(['aprovado', 'recusado', 'cancelado'], [90, 4.5, 5.5]);
        if (method === 'boleto' && fin === 'aprovado' && ageH < 52 && r() < .7) fin = 'aguardando';
        if (ageH < 0.45 && method !== 'boleto' && r() < .7) fin = 'aguardando';
        if (total === 0) fin = 'aprovado';
        const approvedAt = fin === 'aprovado' ? t + (method === 'boleto' ? r.int(18, 48) * 3600e3 : method === 'pix' ? r.int(1, 8) * 60e3 : 30e3) : null;
        if (approvedAt && approvedAt > now) fin = 'aguardando';
        const o = {
          id: 'FV-' + num, number: num++, customerId: cust.id, createdAt: t, items, subtotal, discount, coupon, total, method, fin,
          approvedAt: fin === 'aprovado' ? approvedAt : null, ful: 'recebido', notes: [], history: [], txId: null, refunded: 0,
          hasProducts: items.some((i) => i.kind === 'product'),
        };
        o.history.push({ t, type: 'fin', text: 'Pedido criado · aguardando pagamento', by: 'Sistema' });
        if (fin === 'aprovado') o.history.push({ t: o.approvedAt, type: 'fin', text: `Pagamento aprovado via ${C.METHODS[method].label}`, by: 'Gateway (demo)' });
        if (fin === 'recusado') o.history.push({ t: t + 60e3, type: 'fin', text: 'Pagamento recusado pela operadora', by: 'Gateway (demo)' });
        if (fin === 'cancelado') { o.history.push({ t: t + 30 * 60e3, type: 'fin', text: 'Pedido expirado sem pagamento · reserva liberada', by: 'Sistema' }); o.ful = 'cancelado'; }
        if (fin === 'recusado') o.ful = 'cancelado';
        // atendimento
        if (fin === 'aprovado') {
          if (!o.hasProducts) { o.ful = 'entregue'; o.history.push({ t: o.approvedAt + 60e3, type: 'ful', text: 'Ingresso digital emitido e enviado por e-mail', by: 'Sistema' }); }
          else {
            const ad = (now - o.approvedAt) / U.DAY;
            const pickup = r() < .7;
            const steps = ad > 18 ? ['separacao', pickup ? 'retirada' : 'enviado', 'entregue'] : ad > 6 ? ['separacao', pickup ? 'retirada' : 'enviado'] : ad > 1.5 ? ['separacao'] : [];
            let tt = o.approvedAt;
            for (const s of steps) { tt += r.int(10, 60) * 3600e3; if (tt > now) break; o.ful = s; o.history.push({ t: tt, type: 'ful', text: 'Atendimento: ' + C.FUL[s].label, by: r.pick(['Marina Duarte', 'Caio Nogueira', 'Bruna Teles']) }); }
          }
        }
        // transação
        const tx = { id: 'txn_' + (o.number * 7919).toString(36) + r.int(100, 999), gateway: 'pay_' + Math.floor(r() * 36 ** 10).toString(36).padStart(10, '0'), orderId: o.id, customerId: cust.id, method, gross: total, fee: 0, commission: 0, net: 0, status: fin, createdAt: t, settleAt: null, payoutId: null, refunded: 0 };
        if (fin === 'aprovado') { Object.assign(tx, F.fees(method, total)); tx.settleAt = F.settleAt(method, o.approvedAt); }
        o.txId = tx.id;
        orders.push(o); transactions.push(tx);
        // ingressos emitidos
        if (fin === 'aprovado' || fin === 'aguardando') for (const it of items) if (it.kind === 'ticket') for (let k = 0; k < it.qty; k++) {
          const code = 'FMV-' + Math.floor(r() * 36 ** 4).toString(36).toUpperCase().padStart(4, '0') + '-' + Math.floor(r() * 36 ** 4).toString(36).toUpperCase().padStart(4, '0');
          tickets.push({ id: 'tk-' + tickets.length, code, eventId: it.eventId, lotId: it.lotId, typeId: it.typeId, orderId: o.id, customerId: cust.id, holder: k === 0 ? cust.name : `Acompanhante de ${cust.name.split(' ')[0]}`, price: it.unit, createdAt: t, used: false, usedAt: null, log: [] });
        }
        if (fin !== 'aprovado' && fin !== 'aguardando') for (const it of items) if (it.kind === 'ticket') lots.find((l) => l.id === it.lotId).sold -= it.qty;
      }
    }
    orders.sort((a, b) => a.createdAt - b.createdAt);

    // ---------- reembolsos ----------
    const reasons = ['Tamanho indisponível para troca', 'Desistência dentro do prazo', 'Cobrança em duplicidade', 'Produto com defeito', 'Evento: impossibilidade de comparecimento'];
    const paid = orders.filter((o) => o.fin === 'aprovado' && (now - o.approvedAt) > 4 * U.DAY);
    for (let i = 0; i < 14; i++) {
      const o = paid[r.int(0, paid.length - 1)];
      if (o.fin !== 'aprovado') continue;
      const partial = o.items.length > 1 || o.items[0].qty > 1 ? r() < .6 : false;
      const amount = partial ? U.cents(o.items[0].unit * (o.total / o.subtotal || 1)) : o.total;
      const t = o.approvedAt + r.int(2, 12) * U.DAY;
      if (t > now) continue;
      o.fin = partial ? 'parcial' : 'reembolsado'; o.refunded = amount;
      if (!partial && o.hasProducts && o.ful !== 'entregue') o.ful = 'cancelado';
      const reason = r.pick(reasons);
      o.history.push({ t, type: 'fin', text: `Reembolso ${partial ? 'parcial' : 'total'} registrado · ${U.money(amount)}`, by: 'Financeiro' });
      const tx = transactions.find((x) => x.id === o.txId); tx.status = o.fin; tx.refunded = amount;
      refunds.push({ id: 'rb-' + (refunds.length + 1), orderId: o.id, customerId: o.customerId, original: o.total, amount, reason, type: partial ? 'parcial' : 'total', status: 'concluido', createdAt: t, restock: false, history: [{ t: t - 3600e3 * 20, text: 'Solicitação recebida' }, { t, text: 'Reembolso concluído (registro demonstrativo)' }] });
      for (const tk of tickets) if (tk.orderId === o.id && !partial) tk.cancelled = true;
    }
    const pend = orders.filter((o) => o.fin === 'aprovado' && (now - o.approvedAt) < 6 * U.DAY).slice(-3);
    pend.forEach((o, i) => refunds.push({ id: 'rb-' + (refunds.length + 1), orderId: o.id, customerId: o.customerId, original: o.total, amount: o.total, reason: reasons[i + 1], type: 'total', status: 'solicitado', createdAt: now - (i + 1) * 9 * 3600e3, restock: false, history: [{ t: now - (i + 1) * 9 * 3600e3, text: 'Solicitação recebida pelo atendimento' }] }));

    // ---------- estoque coerente com as vendas ----------
    const sold = {}, reserved = {};
    for (const o of orders) for (const it of o.items) if (it.kind === 'product') {
      if (F.PAID.has(o.fin)) sold[it.variantId] = (sold[it.variantId] || 0) + it.qty;
      if (o.fin === 'aguardando') reserved[it.variantId] = (reserved[it.variantId] || 0) + it.qty;
    }
    const movements = [];
    for (const v of Object.values(variants)) {
      const p = byId[v.productId];
      const target = p.status === 'arquivado' ? 0 : p.status === 'rascunho' ? 40 : r() < .08 ? 0 : r() < .18 ? r.int(1, 4) : r.int(6, p.sizes.length === 1 ? 60 : 26);
      const res = reserved[v.id] || 0;
      v.onHand = target + res; v.reserved = res;
      const initial = v.onHand + (sold[v.id] || 0);
      movements.push({ id: 'mv-' + movements.length, t: p.createdAt + 3600e3, variantId: v.id, productId: p.id, type: 'entrada', qty: initial, after: initial, reason: 'Recebimento do fornecedor · lote inicial', by: 'Marina Duarte' });
      if (sold[v.id]) movements.push({ id: 'mv-' + movements.length, t: now - r.int(1, 40) * 3600e3, variantId: v.id, productId: p.id, type: 'venda', qty: sold[v.id], after: v.onHand, reason: 'Baixa consolidada de vendas aprovadas', by: 'Sistema', agg: true });
      if (res) movements.push({ id: 'mv-' + movements.length, t: now - r.int(1, 120) * 60e3, variantId: v.id, productId: p.id, type: 'reserva', qty: res, after: v.onHand, reason: 'Reserva por pedido aguardando pagamento', by: 'Sistema' });
    }
    movements.sort((a, b) => a.t - b.t);

    // ---------- ingressos usados (eventos passados) ----------
    for (const tk of tickets) {
      const e = events.find((x) => x.id === tk.eventId);
      if (e.date < now && !tk.cancelled && r() < .88) { tk.used = true; tk.usedAt = e.date + r.int(0, 180) * 60e3; tk.log.push({ t: tk.usedAt, text: 'Entrada validada', by: r.pick(['Portaria A', 'Portaria B']) }); }
    }

    // ---------- repasses (toda segunda-feira) ----------
    const payouts = [];
    const mondays = [];
    for (let d = -DAYS + 7; d <= 0; d++) if (new Date(at(d)).getDay() === 1) mondays.push(at(d, 10));
    for (const m of mondays) {
      const txs = transactions.filter((x) => F.PAID.has(x.status) && !x.payoutId && x.settleAt <= m);
      if (!txs.length) continue;
      const id = 'po-' + (payouts.length + 1);
      txs.forEach((x) => (x.payoutId = id));
      payouts.push({ id, createdAt: m, amount: U.cents(U.sum(txs, (x) => x.net - x.refunded)), count: txs.length, status: 'transferido', bank: 'Conta FAMERV · ag. 0001 · •••• 4821' });
    }

    // ---------- usuários ----------
    const users = [
      { id: 'u0', name: 'Administrador Demo', email: 'admin@famerv.demo', role: 'super', status: 'ativo', last: now - 60e3, me: true },
      { id: 'u1', name: 'Helena Ramos', email: 'presidencia@famerv.demo', role: 'diretoria', status: 'ativo', last: now - 5 * 3600e3 },
      { id: 'u2', name: 'Otávio Freitas', email: 'financeiro@famerv.demo', role: 'financeiro', status: 'ativo', last: now - 26 * 3600e3 },
      { id: 'u3', name: 'Marina Duarte', email: 'store@famerv.demo', role: 'comercial', status: 'ativo', last: now - 2 * 3600e3 },
      { id: 'u4', name: 'Caio Nogueira', email: 'estoque@famerv.demo', role: 'estoque', status: 'ativo', last: now - 8 * 3600e3 },
      { id: 'u5', name: 'Bruna Teles', email: 'estoque2@famerv.demo', role: 'estoque', status: 'ativo', last: now - 3 * U.DAY },
      { id: 'u6', name: 'Rafael Moreira', email: 'eventos@famerv.demo', role: 'eventos', status: 'ativo', last: now - 30 * 60e3 },
      { id: 'u7', name: 'Portaria A', email: 'portaria.a@famerv.demo', role: 'checkin', status: 'ativo', last: now - 38 * U.DAY },
      { id: 'u8', name: 'Lívia Castro', email: 'livia@famerv.demo', role: 'comercial', status: 'convidado', last: null },
    ];

    // ---------- histórico administrativo ----------
    const audit = [];
    const A = (t, who, mod, text) => audit.push({ id: 'au-' + audit.length, t, who, mod, text });
    A(now - 40 * 60e3, 'Rafael Moreira', 'eventos', 'Atualizou a descrição de "Festa Branca Medicina"');
    A(now - 2.2 * 3600e3, 'Marina Duarte', 'produtos', 'Alterou o preço promocional de "Camiseta Cianose Pulse" para R$ 69,90');
    A(now - 5 * 3600e3, 'Helena Ramos', 'relatorios', 'Exportou o relatório "Vendas por evento" (CSV)');
    A(now - 8 * 3600e3, 'Caio Nogueira', 'estoque', 'Registrou reposição de 30 un. de "Copo Long Drink 700 ml · Azul"');
    A(now - 20 * 3600e3, 'Otávio Freitas', 'financeiro', 'Registrou reembolso demonstrativo do pedido ' + (refunds[0] ? refunds[0].orderId : ''));
    A(now - 28 * 3600e3, 'Administrador Demo', 'usuarios', 'Convidou Lívia Castro com o perfil Comercial');
    A(now - 2 * U.DAY, 'Rafael Moreira', 'ingressos', 'Abriu o 2º lote de "Festa Branca Medicina · Pista"');
    A(now - 3 * U.DAY, 'Marina Duarte', 'produtos', 'Programou o lançamento de "Moletom Cianose Zip"');
    A(now - 4 * U.DAY, 'Administrador Demo', 'configuracoes', 'Alterou o estoque mínimo padrão para 5 unidades');
    A(now - 6 * U.DAY, 'Bruna Teles', 'pedidos', 'Marcou 12 pedidos como disponíveis para retirada');
    A(now - 9 * U.DAY, 'Helena Ramos', 'eventos', 'Criou o rascunho "Intermed 2027"');
    A(now - 12 * U.DAY, 'Marina Duarte', 'produtos', 'Arquivou "Camiseta Intermed 2025"');

    const s = { version: 3, seededAt: now, categories: CATEGORIES.map((c) => ({ ...c })), collections: [...COLLECTIONS], products, variants, customers, events, types, lots, coupons, orders, transactions, refunds, tickets, movements, payouts, users, audit, notes: [], notifications: [], settings: { lowStock: C.STOCK.lowDefault, reserveMin: C.STOCK.reservationMinutes, orgName: C.ORG.name, pickup: 'Sede da Atlética · Bloco C, UniRV', motion: 'auto' }, nextOrder: num };

    // ---------- notificações ----------
    const N = (t, kind, text, link, read = false) => s.notifications.push({ id: 'nt-' + s.notifications.length, t, kind, text, link, read });
    const lastOrders = orders.slice(-4).reverse();
    lastOrders.forEach((o, i) => N(o.createdAt, 'pedido', `Novo pedido ${o.id} · ${U.money(o.total)}`, { route: 'pedidos', id: o.id }, i > 1));
    const low = Object.values(variants).filter((v) => byId[v.productId].status === 'publicado' && v.onHand - v.reserved <= 0).slice(0, 2);
    low.forEach((v) => N(now - 3 * 3600e3, 'estoque', `Esgotado: ${byId[v.productId].name} · ${C.COLORS[v.color].label} ${v.size}`, { route: 'estoque', id: v.productId }));
    N(now - 6 * 3600e3, 'evento', 'Jogos Internos FAMERV acontece em 3 dias', { route: 'evento-ev-jogos' });
    const lot = lots.find((l) => l.eventId === 'ev-branca' && l.sold / l.qty > .6 && l.sold < l.qty);
    if (lot) N(now - 9 * 3600e3, 'lote', `Lote "${lot.name}" da Festa Branca com ${Math.round(lot.sold / lot.qty * 100)}% vendido`, { route: 'evento-ev-branca' });
    N(now - 20 * 3600e3, 'reembolso', 'Reembolso registrado no pedido ' + (refunds[0] ? refunds[0].orderId : ''), { route: 'reembolsos' }, true);
    N(now - 26 * 3600e3, 'recebimento', 'Recebimento previsto amanhã', { route: 'recebimentos' }, true);
    N(now - 28 * 3600e3, 'admin', 'Lívia Castro foi convidada como Comercial', { route: 'usuarios' }, true);
    s.notifications.sort((a, b) => b.t - a.t);
    return s;
  };

  const DESCR = {
    tee: 'Malha 100% algodão penteado 30.1, modelagem regular, estampa em silk de alta definição.',
    jersey: 'Tecido dry-fit com proteção UV, gola em V e numeração personalizada nas costas.',
    hoodie: 'Moletom flanelado 3 cabos, capuz forrado e bordado frontal.',
    tank: 'Regata em dry-fit leve, ideal para jogos e ensaios da bateria.',
    shorts: 'Tecido leve com elástico e bolsos laterais.',
    lanyard: 'Tirante em poliéster com mosquetão metálico e estampa nos dois lados.',
    cup: 'Copo long drink 700 ml em polipropileno, livre de BPA.',
    mug: 'Caneca de cerâmica 350 ml para os plantões mais longos.',
    cap: 'Boné aba curva com fecho ajustável e bordado 3D.',
    flag: 'Bandeira em cetim com acabamento costurado, 1,5 × 1 m.',
    kit: 'Camiseta + copo + tirante, com embalagem especial para calouros.',
    socks: 'Meia de cano alto com punho canelado.',
  };
})();
