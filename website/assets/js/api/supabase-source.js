/*
 * Fonte de dados real: Supabase (Postgres + Auth + Edge Functions).
 * Devolve os dados no mesmo formato da fonte de demonstração (mock-source.js).
 * O que cada visitante pode ler ou gravar é decidido pelo RLS do banco.
 */
(function () {
  const ApiError = window.FamervApiError;

  const AUTH_MESSAGES = {
    invalid_credentials: 'E-mail ou senha incorretos.',
    email_not_confirmed: 'Confirme seu e-mail pelo link que enviamos antes de entrar.',
    user_already_exists: 'Já existe uma conta com este e-mail.',
    weak_password: 'Senha fraca. Use pelo menos 8 caracteres, com letras e números.',
    over_email_send_rate_limit: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.'
  };

  function toApiError(error, fallback) {
    if (error instanceof ApiError) return error;
    const code = error.code || 'supabase_error';
    return new ApiError(AUTH_MESSAGES[code] || fallback, { status: error.status || 0, code, details: error.message });
  }

  async function unwrap(query, fallback) {
    const { data, error } = await query;
    if (error) throw toApiError(error, fallback);
    return data;
  }

  const one = value => (Array.isArray(value) ? value[0] || null : value);

  const toProduct = row => ({
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category ? row.category.name : 'Outros',
    type: row.art,
    print: row.print,
    number: row.number,
    price_cents: row.promo_cents || row.price_cents,
    full_price_cents: row.price_cents,
    colors: row.colors,
    sizes: row.sizes,
    special: row.special,
    featured: row.featured,
    active: true
  });

  const toEvent = row => ({
    id: row.id,
    status: row.starts_at && new Date(row.starts_at) < new Date() ? 'past' : 'upcoming',
    date: row.starts_at,
    title: row.title,
    description: row.description,
    url: row.url
  });

  const toBoardMember = row => ({ id: row.id, role: row.role, name: row.name, photo: row.photo_url, crown: row.crown });

  const toUser = profile => {
    const membership = one(profile.membership);
    return {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      member_number: String(profile.member_number),
      since: new Date(profile.created_at).getFullYear(),
      membership: membership && {
        status: membership.status,
        plan_id: membership.plan_id,
        since: membership.since,
        renews_at: membership.renews_at
      }
    };
  };

  window.createSupabaseSource = function (client) {
    const siteUrl = () => location.origin + location.pathname;

    async function currentUser() {
      const { data } = await client.auth.getSession();
      if (!data.session) return null;
      const profile = await unwrap(
        client
          .from('profiles')
          .select('id, name, email, member_number, created_at, membership:memberships(plan_id, status, since, renews_at)')
          .eq('id', data.session.user.id)
          .single(),
        'Não foi possível carregar sua conta.'
      );
      return toUser(profile);
    }

    async function callRpc(name, args) {
      const { data, error } = await client.rpc(name, args);
      if (error) throw new ApiError(error.message, { status: error.status || 0, code: error.code || 'rpc_error' });
      return data;
    }

    async function callFunction(name, body, fallback) {
      const { data, error } = await client.functions.invoke(name, { body });
      if (error) throw toApiError(error, fallback);
      return data;
    }

    return {
      async products() {
        const rows = await unwrap(
          client
            .from('products')
            .select('id, sku, name, art, print, number, price_cents, promo_cents, colors, sizes, special, featured, category:categories(name)')
            .eq('status', 'publicado')
            .order('featured', { ascending: false })
            .order('name'),
          'Não foi possível carregar os produtos.'
        );
        return rows.map(toProduct);
      },

      async events() {
        const rows = await unwrap(
          client
            .from('events')
            .select('id, title, description, starts_at, url')
            .eq('status', 'publicado')
            .order('starts_at', { ascending: true, nullsFirst: false }),
          'Não foi possível carregar a agenda.'
        );
        return rows.map(toEvent);
      },

      async board() {
        const rows = await unwrap(
          client.from('board_members').select('id, role, name, photo_url, crown').order('sort'),
          'Não foi possível carregar a diretoria.'
        );
        return rows.map(toBoardMember);
      },

      trophies: () => unwrap(
        client.from('trophies').select('id, title, sport, year').order('sort'),
        'Não foi possível carregar os troféus.'
      ),

      plans: () => unwrap(
        client
          .from('membership_plans')
          .select('id, name, interval, price_cents, monthly_cents, store_discount, perks, featured')
          .eq('active', true)
          .order('sort'),
        'Não foi possível carregar os planos.'
      ),

      partners: () => unwrap(
        client.from('partners').select('id, name, category, discount, rule, city, url').eq('active', true).order('sort'),
        'Não foi possível carregar os parceiros.'
      ),

      auth: {
        me: currentUser,

        async login({ email, password }) {
          await unwrap(client.auth.signInWithPassword({ email, password }), 'Não foi possível entrar agora.');
          return currentUser();
        },

        async register({ name, email, password }) {
          const data = await unwrap(
            client.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: siteUrl() } }),
            'Não foi possível criar a conta agora.'
          );
          if (!data.session) {
            throw new ApiError('Conta criada! Confirme pelo link que enviamos ao seu e-mail e depois entre.', { code: 'confirm_email' });
          }
          return currentUser();
        },

        async logout() {
          await unwrap(client.auth.signOut(), 'Não foi possível sair agora.');
        },

        async forgot(email) {
          await unwrap(client.auth.resetPasswordForEmail(email, { redirectTo: siteUrl() }), 'Não foi possível enviar o e-mail agora.');
        }
      },

      subscribe: planId => callFunction('membership-subscribe', { plan_id: planId }, 'A assinatura online ainda não está disponível.'),

      async cancelMembership() {
        await callFunction('membership-cancel', {}, 'Não foi possível cancelar a assinatura agora.');
        return currentUser();
      },

      /* Até a integração com o Mercado Pago (fase 5), o checkout é simulado no banco e só o
         superadministrador consegue concluí-lo. A volta do "pagamento" usa o mesmo retorno do real. */
      async createCheckout({ items, customer }) {
        const result = await callRpc('simulate_checkout', { items, customer });
        const returnUrl = `${siteUrl()}?pedido=${result.order.id}&t=${result.order.token}`;
        return { order: result.order, payment: { provider: result.payment.provider, redirect_url: returnUrl } };
      },

      async getOrder(id, token) {
        const result = await callRpc('get_order_status', { order_id: id, token });
        if (!result) throw new ApiError('Pedido não encontrado.', { code: 'not_found' });
        return result;
      }
    };
  };
})();
