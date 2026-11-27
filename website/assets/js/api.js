/*
 * Camada de dados do site (FamervAPI).
 * A interface (app.js) só conversa com este arquivo. Trocar os dados de demonstração
 * pelo backend real é só configurar API_BASE_URL em config.js.
 * Contrato dos endpoints: docs/API.md
 */
(function () {
  const CFG = Object.assign({ API_BASE_URL: '', REQUEST_TIMEOUT_MS: 10000 }, window.FAMERV_CONFIG || {});
  const BASE = String(CFG.API_BASE_URL || '').replace(/\/$/, '');
  const LIVE = BASE !== '';

  class ApiError extends Error {
    constructor(message, { status = 0, code = 'network_error', details = null } = {}) {
      super(message);
      this.status = status; this.code = code; this.details = details;
    }
  }

  async function request(path, { method = 'GET', body } = {}) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), CFG.REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(BASE + path, {
        method,
        headers: Object.assign({ Accept: 'application/json' }, body ? { 'Content-Type': 'application/json' } : {}),
        body: body ? JSON.stringify(body) : undefined,
        signal: ctrl.signal,
        credentials: 'include' /* sessão do usuário via cookie httpOnly */
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const e = (data && data.error) || {};
        throw new ApiError(e.message || 'Erro ao falar com o servidor.', { status: res.status, code: e.code || 'http_error', details: e.details || null });
      }
      return data;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(err.name === 'AbortError' ? 'O servidor demorou para responder.' : 'Sem conexão com o servidor.');
    } finally {
      clearTimeout(timer);
    }
  }

  function mock(key) {
    const m = window.FAMERV_MOCK;
    if (!m || !m[key]) throw new ApiError('Dados de demonstração não encontrados (data/mock-data.js).', { code: 'mock_missing' });
    return { [key]: m[key] };
  }

  /* Formato da API -> formato usado pela interface */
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

  /* Conta de demonstração (sem backend): fica só neste navegador. A senha NÃO é guardada nem verificada. */
  const DEMO_KEY = 'famerv-demo-user';
  const demoGet = () => { try { return JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch (e) { return null; } };
  const demoSet = u => { try { u ? localStorage.setItem(DEMO_KEY, JSON.stringify(u)) : localStorage.removeItem(DEMO_KEY); } catch (e) {} return u; };
  const demoUser = (name, email) => ({ id: 'demo', name, email, member_number: String(1000 + Math.floor(Math.random() * 9000)), since: new Date().getFullYear(), demo: true });

  window.FamervAPI = {
    ApiError,
    isLive: () => LIVE,

    async getProducts() {
      const data = LIVE ? await request('/api/products') : mock('products');
      return (data.products || []).filter(p => p.active !== false).map(toProduct);
    },

    /* ---------- conta do sócio ----------
     * Backend: POST /api/auth/register | /api/auth/login | /api/auth/logout | /api/auth/forgot, GET /api/auth/me
     * A sessão deve ser um cookie httpOnly; as respostas trazem { user: { id, name, email, member_number, since } }.
     */
    auth: {
      async me() {
        if (!LIVE) return demoGet();
        try { return (await request('/api/auth/me')).user || null; }
        catch (e) { if (e.status === 401) return null; throw e; }
      },
      async login({ email, password }) {
        if (!LIVE) { const u = demoGet(); return demoSet(u && u.email === email ? u : demoUser(email.split('@')[0], email)); }
        return (await request('/api/auth/login', { method: 'POST', body: { email, password } })).user;
      },
      async register({ name, email, password }) {
        if (!LIVE) return demoSet(demoUser(name, email));
        return (await request('/api/auth/register', { method: 'POST', body: { name, email, password } })).user;
      },
      async logout() {
        if (!LIVE) { demoSet(null); return; }
        await request('/api/auth/logout', { method: 'POST' });
      },
      async forgot(email) {
        if (!LIVE) throw new ApiError('A recuperação de senha chega junto com o servidor.', { code: 'demo_mode' });
        await request('/api/auth/forgot', { method: 'POST', body: { email } });
      }
    },

    /* ---------- Sócio FAMERV (assinatura recorrente) ----------
     * GET /api/membership/plans · GET /api/membership/partners
     * POST /api/membership/subscribe { plan_id } -> { payment: { provider, redirect_url } }
     * POST /api/membership/cancel -> { user }
     * O status do sócio vem em user.membership: { status, plan_id, renews_at, since }
     */
    membership: {
      async plans() { return (LIVE ? await request('/api/membership/plans') : mock('plans')).plans || []; },
      async partners() { return (LIVE ? await request('/api/membership/partners') : mock('partners')).partners || []; },
      async subscribe(planId) {
        if (!LIVE) throw new ApiError('A assinatura online chega junto com o servidor de pagamentos.', { code: 'demo_mode' });
        return request('/api/membership/subscribe', { method: 'POST', body: { plan_id: planId } });
      },
      async cancel() {
        if (!LIVE) throw new ApiError('Sem servidor, não há assinatura para cancelar.', { code: 'demo_mode' });
        return (await request('/api/membership/cancel', { method: 'POST' })).user;
      }
    },

    async getBoard() {
      const data = LIVE ? await request('/api/board') : mock('board');
      return data.board || [];
    },

    async getTrophies() {
      const data = LIVE ? await request('/api/trophies') : mock('trophies');
      return data.trophies || [];
    },

    async getEvents() {
      const data = LIVE ? await request('/api/events') : mock('events');
      return (data.events || []).map(toEvent);
    },

    /**
     * Cria o pedido e a cobrança no backend. O servidor recalcula preços e estoque:
     * o site envia só ids, variações e quantidades.
     * Resposta esperada: { order: { id, token, status, total_cents }, payment: { provider, redirect_url } }
     */
    async createCheckout({ items, customer }) {
      if (!LIVE) throw new ApiError('Pagamento online ainda não está ativo.', { code: 'demo_mode' });
      return request('/api/checkout', {
        method: 'POST',
        body: {
          items: items.map(i => ({ product_id: i.id, color: i.color, size: i.size, quantity: i.qty })),
          customer
        }
      });
    },

    /** Consulta o pedido ao voltar do pagamento: /?pedido=ID&t=TOKEN */
    async getOrder(id, token) {
      if (!LIVE) throw new ApiError('Pedidos só existem com o backend ativo.', { code: 'demo_mode' });
      return request('/api/orders/' + encodeURIComponent(id) + '?token=' + encodeURIComponent(token || ''));
    }
  };
})();
