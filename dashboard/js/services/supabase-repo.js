/* Acesso ao Supabase pelo painel: sessão da equipe e leitura dos dados reais.
   Converte as linhas do banco para o mesmo formato que o painel usa com os dados de demonstração. */
(() => {
  const { C } = FV;
  const CFG = window.FAMERV_ADMIN_CONFIG || {};
  const SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  const enabled = Boolean(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);

  const ms = (iso) => (iso ? new Date(iso).getTime() : null);
  const reais = (cents) => (cents == null ? null : cents / 100);
  const one = (value) => (Array.isArray(value) ? value[0] || null : value);

  let clientPromise = null;
  const client = () => {
    clientPromise = clientPromise || new Promise((resolve, reject) => {
      if (window.supabase) return resolve();
      const script = document.createElement('script');
      script.src = SDK_URL;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Não foi possível carregar a conexão com o banco.'));
      document.head.appendChild(script);
    }).then(() => window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY));
    return clientPromise;
  };

  async function query(builder, what) {
    const { data, error } = await builder;
    if (error) throw new Error(`Erro ao carregar ${what}: ${error.message}`);
    return data;
  }

  // ---------- sessão ----------
  async function currentAdmin() {
    const sb = await client();
    const { data } = await sb.auth.getSession();
    const session = data.session;
    if (!session) return null;
    const admin = await query(
      sb.from('admins').select('user_id, name, role, active').eq('user_id', session.user.id).maybeSingle(),
      'o perfil da equipe'
    );
    if (!admin || !admin.active) return { denied: true, email: session.user.email };
    return { id: admin.user_id, name: admin.name, role: admin.role, email: session.user.email };
  }

  async function signIn(email, password) {
    const sb = await client();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.code === 'invalid_credentials' ? 'E-mail ou senha incorretos.' : error.message);
    return currentAdmin();
  }

  async function signOut() {
    const sb = await client();
    await sb.auth.signOut();
  }

  // ---------- conversões banco -> painel ----------
  function registerUnknownColors(products) {
    for (const p of products) for (const color of p.colors) {
      if (!C.COLORS[color]) C.COLORS[color] = { label: color.charAt(0).toUpperCase() + color.slice(1), hex: '#8A8F98' };
    }
  }

  const toProduct = (row) => {
    const cost = one(row.cost);
    return {
      id: row.id, name: row.name, art: row.art, categoryId: row.category_id,
      price: reais(row.price_cents), promo: reais(row.promo_cents), cost: cost ? reais(cost.cost_cents) : 0,
      colors: row.colors, sizes: row.sizes, status: row.status, collection: row.collection || '', print: row.print || '',
      pop: 0, launchAt: ms(row.launch_at) || ms(row.created_at), createdAt: ms(row.created_at),
      sku: row.sku, description: row.description || '', images: row.images, min: row.low_stock_min, history: [],
    };
  };

  // O painel identifica variações por "produto:cor:tamanho"; o uuid do banco fica em dbId.
  const variantKey = (productId, color, size) => `${productId}:${color}:${size}`;

  const toVariant = (row, productId) => ({
    id: variantKey(productId, row.color, row.size), dbId: row.id, productId, color: row.color, size: row.size, sku: row.sku, onHand: row.on_hand, reserved: row.reserved,
  });

  const toCustomer = (row) => {
    const membership = one(row.membership);
    return {
      id: row.id, name: row.name, email: row.email, phone: row.phone || '', cpf: '', course: row.course || '',
      socio: Boolean(membership && membership.status === 'active'), createdAt: ms(row.created_at),
      status: row.status, notes: [], weight: 1, memberNumber: row.member_number,
    };
  };

  const guestCustomer = (order) => ({
    id: 'guest:' + order.id, name: order.customer_name, email: order.customer_email, phone: order.customer_phone || '',
    cpf: '', course: 'Compra sem conta', socio: false, createdAt: ms(order.created_at), status: 'ativo', notes: [], weight: 1,
  });

  const toItem = (row) => ({
    kind: 'product', productId: row.product_id, variantId: variantKey(row.product_id, row.color, row.size), name: row.name, color: row.color, size: row.size,
    qty: row.quantity, unit: reais(row.unit_cents), unitCost: reais(row.unit_cost_cents) || 0,
  });

  const orderHistory = (row) => {
    const history = [{ t: ms(row.created_at), type: 'fin', text: 'Pedido criado', by: 'Sistema' }];
    if (row.approved_at) {
      history.push({
        t: ms(row.approved_at), type: 'fin', by: 'Sistema',
        text: row.is_test ? 'Pagamento simulado pelo superadministrador · teste, sem dinheiro real' : 'Pagamento aprovado',
      });
    }
    return history;
  };

  const toOrder = (row, customerId) => {
    const createdAt = ms(row.created_at);
    return {
      id: 'FV-' + row.number, uuid: row.id, number: row.number, customerId, createdAt,
      items: row.items.map(toItem),
      subtotal: reais(row.subtotal_cents), discount: reais(row.discount_cents), coupon: row.coupon_code, total: reais(row.total_cents),
      method: row.payment_method || 'pix', fin: row.payment_status, approvedAt: ms(row.approved_at), ful: row.fulfillment_status,
      notes: [], history: orderHistory(row), test: row.is_test,
      txId: null, refunded: reais(row.refunded_cents), hasProducts: row.items.length > 0,
    };
  };

  // Até a fase 5 (webhook do pagamento) as taxas reais não existem no banco: líquido = bruto.
  const toTransaction = (order) => ({
    id: 'tx-' + order.uuid, gateway: null, orderId: order.id, customerId: order.customerId, method: order.method,
    gross: order.total, fee: 0, commission: 0, net: order.total, status: order.fin, createdAt: order.createdAt,
    settleAt: order.approvedAt, payoutId: null, refunded: order.refunded,
  });

  const toMovement = (row, variantKeys) => ({
    id: 'mv-' + row.id, t: ms(row.created_at), variantId: variantKeys[row.variant_id], productId: row.product_id,
    type: row.type, qty: row.quantity, after: row.on_hand_after, reason: row.reason, by: row.created_by_name || 'Equipe',
  });

  const toEvent = (row) => ({
    id: row.id, name: row.title, category: row.category || 'Outros', date: ms(row.starts_at), place: row.place || '',
    capacity: row.capacity || 0, status: row.status, description: row.description || '', url: row.url,
    salesStart: ms(row.sales_start), salesEnd: ms(row.sales_end), organizers: ['Diretoria de Eventos'],
    featured: row.featured, createdAt: ms(row.created_at), cover: row.id,
  });

  const toTicketType = (row) => ({ id: row.id, eventId: row.event_id, name: row.name, perBuyer: row.per_buyer });

  const toLot = (row) => ({
    id: row.id, eventId: row.event_id, typeId: row.type_id, name: row.name, price: reais(row.price_cents),
    qty: row.quantity, sold: row.sold, reserved: row.reserved, start: ms(row.starts_at), end: ms(row.ends_at), paused: row.paused,
  });

  const toTicket = (row, orderIds) => {
    const createdAt = ms(row.created_at);
    const log = [];
    if (row.used_at) log.push({ t: ms(row.used_at), text: 'Entrada validada' + (row.used_gate ? ' · ' + row.used_gate : ''), by: row.checked_by_name || 'Equipe' });
    return {
      id: row.id, code: row.code, eventId: row.event_id, lotId: row.lot_id, typeId: row.type_id,
      orderId: orderIds[row.order_id], customerId: row.customer_id, holder: row.holder, price: reais(row.price_cents),
      createdAt, used: Boolean(row.used_at), usedAt: ms(row.used_at), cancelled: row.cancelled, log,
    };
  };

  const toUser = (row, emails, meId) => ({
    id: row.user_id, name: row.name, email: emails[row.user_id] || '', role: row.role,
    status: row.active ? 'ativo' : 'inativo', last: null, me: row.user_id === meId,
  });

  // ---------- carga completa ----------
  async function loadSnapshot(me) {
    const sb = await client();
    const [categories, productRows, profileRows, orderRows, adminRows, movementRows, eventRows, typeRows, lotRows, ticketRows] = await Promise.all([
      query(sb.from('categories').select('id, name').order('sort'), 'categorias'),
      query(sb.from('products').select('*, cost:product_costs(cost_cents), variants:product_variants(id, color, size, sku, on_hand, reserved)').order('created_at'), 'produtos'),
      query(sb.from('profiles').select('id, name, email, phone, course, status, member_number, created_at, membership:memberships(status)').order('created_at'), 'clientes'),
      query(sb.from('orders').select('*, items:order_items(*)').order('created_at'), 'pedidos'),
      query(sb.from('admins').select('user_id, name, role, active').order('created_at'), 'equipe'),
      query(sb.from('stock_movements').select('*').order('created_at', { ascending: false }).limit(300), 'movimentações de estoque'),
      query(sb.from('events').select('*').order('starts_at', { nullsFirst: false }), 'eventos'),
      query(sb.from('ticket_types').select('*'), 'tipos de ingresso'),
      query(sb.from('ticket_lots').select('*').order('starts_at', { nullsFirst: false }), 'lotes'),
      query(sb.from('tickets').select('*').order('created_at'), 'ingressos'),
    ]);

    const products = productRows.map(toProduct);
    registerUnknownColors(products);
    const variants = {};
    for (const row of productRows) for (const v of row.variants) {
      const variant = toVariant(v, row.id);
      variants[variant.id] = variant;
    }

    const variantKeys = Object.fromEntries(Object.values(variants).map((v) => [v.dbId, v.id]));
    const movements = movementRows.reverse().map((row) => toMovement(row, variantKeys));

    const customers = profileRows.map(toCustomer);
    const emails = Object.fromEntries(customers.map((c) => [c.id, c.email]));
    const orders = orderRows.map((row) => {
      if (row.customer_id) return toOrder(row, row.customer_id);
      const guest = guestCustomer(row);
      customers.push(guest);
      return toOrder(row, guest.id);
    });
    const orderIds = Object.fromEntries(orders.map((o) => [o.uuid, o.id]));
    const transactions = orders.map(toTransaction);
    orders.forEach((o, i) => { o.txId = transactions[i].id; });

    return {
      version: 3, seededAt: Date.now(), source: 'supabase',
      categories, collections: [...new Set(products.map((p) => p.collection).filter(Boolean))],
      products, variants, customers, orders,
      events: eventRows.map(toEvent), types: typeRows.map(toTicketType), lots: lotRows.map(toLot), coupons: [],
      transactions, refunds: [], tickets: ticketRows.map((row) => toTicket(row, orderIds)), movements, payouts: [],
      users: adminRows.map((row) => toUser(row, emails, me.id)),
      audit: [], notes: [], notifications: [],
      settings: { lowStock: C.STOCK.lowDefault, reserveMin: C.STOCK.reservationMinutes, orgName: C.ORG.name, pickup: 'Sede da Atlética · Bloco C, UniRV', motion: 'auto' },
      nextOrder: Math.max(1000, ...orders.map((o) => o.number)) + 1,
    };
  }

  FV.remote = { enabled, client, currentAdmin, signIn, signOut, loadSnapshot };
})();
