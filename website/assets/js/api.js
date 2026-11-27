/*
 * Camada de dados do site (FamervAPI).
 * A interface (app.js) só conversa com este arquivo. Ele escolhe a fonte de dados:
 *   - Supabase, quando SUPABASE_URL e SUPABASE_ANON_KEY estão preenchidos em config.js;
 *   - dados de demonstração (data/mock-data.js), caso contrário.
 */
(function () {
  const ApiError = window.FamervApiError;
  const CFG = Object.assign({ SUPABASE_URL: '', SUPABASE_ANON_KEY: '', REQUEST_TIMEOUT_MS: 10000 }, window.FAMERV_CONFIG || {});
  const LIVE = Boolean(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
  const SUPABASE_SDK_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new ApiError('Não foi possível carregar a conexão com o servidor.', { code: 'sdk_load_failed' }));
      document.head.appendChild(script);
    });
  }

  async function createLiveSource() {
    if (!window.supabase) await loadScript(SUPABASE_SDK_URL);
    const client = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
    return window.createSupabaseSource(client);
  }

  let sourcePromise = null;
  const source = () => {
    sourcePromise = sourcePromise || (LIVE ? createLiveSource() : Promise.resolve(window.createMockSource(window.FAMERV_MOCK)));
    return sourcePromise;
  };

  function withTimeout(promise) {
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new ApiError('O servidor demorou para responder.', { code: 'timeout' })), CFG.REQUEST_TIMEOUT_MS);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
  }

  const call = pick => withTimeout(source().then(pick));

  /* Formato da fonte de dados -> formato usado pela interface */
  const toProduct = p => ({
    id: p.id, sku: p.sku, name: p.name, cat: p.category, type: p.type, print: p.print, num: p.number,
    price: p.price_cents / 100, priceCents: p.price_cents, colors: p.colors, sizes: p.sizes,
    special: !!p.special, big: !!p.featured, stock: p.stock || null
  });

  const toEvent = e => ({
    id: e.id, t: e.status === 'past' ? 'real' : 'prox', date: e.date,
    d: e.date ? new Date(e.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : 'Data a definir',
    n: e.title, p: e.description, l: e.url
  });

  const toCheckoutItem = i => ({ product_id: i.id, color: i.color, size: i.size, quantity: i.qty });

  window.FamervAPI = {
    ApiError,
    isLive: () => LIVE,

    getProducts: async () => (await call(s => s.products())).filter(p => p.active !== false).map(toProduct),
    getEvents: async () => (await call(s => s.events())).map(toEvent),
    getBoard: () => call(s => s.board()),
    getTrophies: () => call(s => s.trophies()),

    auth: {
      me: () => call(s => s.auth.me()),
      login: credentials => call(s => s.auth.login(credentials)),
      register: account => call(s => s.auth.register(account)),
      logout: () => call(s => s.auth.logout()),
      forgot: email => call(s => s.auth.forgot(email))
    },

    membership: {
      plans: () => call(s => s.plans()),
      partners: () => call(s => s.partners()),
      subscribe: planId => call(s => s.subscribe(planId)),
      cancel: () => call(s => s.cancelMembership())
    },

    /* O servidor recalcula preços e estoque: o site envia só ids, variações e quantidades. */
    createCheckout: ({ items, customer }) => call(s => s.createCheckout({ items: items.map(toCheckoutItem), customer })),

    /* Consulta o pedido ao voltar do pagamento: /?pedido=ID&t=TOKEN */
    getOrder: (id, token) => call(s => s.getOrder(id, token))
  };
})();
