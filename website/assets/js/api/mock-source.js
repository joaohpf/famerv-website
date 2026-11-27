/*
 * Fonte de dados de demonstração: usada quando o Supabase não está configurado.
 * Devolve os dados no mesmo formato da fonte real (supabase-source.js).
 */
(function () {
  const ApiError = window.FamervApiError;
  const DEMO_USER_KEY = 'famerv-demo-user';

  const demoOnly = message => () => Promise.reject(new ApiError(message, { code: 'demo_mode' }));

  function readDemoUser() {
    try { return JSON.parse(localStorage.getItem(DEMO_USER_KEY) || 'null'); }
    catch (e) { return null; }
  }

  function saveDemoUser(user) {
    try {
      if (user) localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(DEMO_USER_KEY);
    } catch (e) { /* armazenamento indisponível: a conta demo vive só nesta aba */ }
    return user;
  }

  const newDemoUser = (name, email) => ({
    id: 'demo',
    name,
    email,
    member_number: String(1000 + Math.floor(Math.random() * 9000)),
    since: new Date().getFullYear(),
    demo: true
  });

  window.createMockSource = function (mock) {
    const list = key => {
      if (!mock || !mock[key]) {
        return Promise.reject(new ApiError('Dados de demonstração não encontrados (data/mock-data.js).', { code: 'mock_missing' }));
      }
      return Promise.resolve(mock[key]);
    };

    return {
      products: () => list('products'),
      events: () => list('events'),
      board: () => list('board'),
      trophies: () => list('trophies'),
      plans: () => list('plans'),
      partners: () => list('partners'),

      /* Conta de demonstração: fica só neste navegador. A senha NÃO é guardada nem verificada. */
      auth: {
        me: async () => readDemoUser(),
        async login({ email }) {
          const current = readDemoUser();
          return saveDemoUser(current && current.email === email ? current : newDemoUser(email.split('@')[0], email));
        },
        register: async ({ name, email }) => saveDemoUser(newDemoUser(name, email)),
        logout: async () => { saveDemoUser(null); },
        forgot: demoOnly('A recuperação de senha chega junto com o servidor.')
      },

      subscribe: demoOnly('A assinatura online chega junto com o servidor de pagamentos.'),
      cancelMembership: demoOnly('Sem servidor, não há assinatura para cancelar.'),
      createCheckout: demoOnly('Pagamento online ainda não está ativo.'),
      getOrder: demoOnly('Pedidos só existem com o backend ativo.')
    };
  };
})();
