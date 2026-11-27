/* Tela de entrada da equipe quando o painel está ligado ao Supabase. */
(() => {
  const { U } = FV;

  const TEMPLATE = `
    <form class="login-card" novalidate>
      <h1>Painel FAMERV</h1>
      <p class="login-sub">Entre com a conta da equipe.</p>
      <div class="field"><label for="lgEmail">E-mail</label><input class="inp" id="lgEmail" name="email" type="email" autocomplete="username" required></div>
      <div class="field"><label for="lgPass">Senha</label><input class="inp" id="lgPass" name="password" type="password" autocomplete="current-password" required></div>
      <p class="login-err" role="alert"></p>
      <button class="btn primary" type="submit">Entrar</button>
    </form>`;

  const DENIED = (email) => `Sua conta (${U.esc(email)}) não faz parte da equipe do painel. Peça acesso a um superadministrador.`;

  FV.login = ({ denied } = {}) => new Promise((resolve) => {
    const screen = document.createElement('div');
    screen.className = 'login';
    screen.innerHTML = TEMPLATE;
    document.body.appendChild(screen);

    const form = screen.querySelector('form');
    const error = screen.querySelector('.login-err');
    const submit = form.querySelector('[type=submit]');
    if (denied) error.innerHTML = DENIED(denied);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      const password = form.password.value;
      if (!email || !password) { error.textContent = 'Informe e-mail e senha.'; return; }

      submit.disabled = true;
      error.textContent = '';
      try {
        const admin = await FV.remote.signIn(email, password);
        if (admin.denied) { await FV.remote.signOut(); error.innerHTML = DENIED(admin.email); return; }
        screen.remove();
        resolve(admin);
      } catch (ex) {
        error.textContent = ex.message;
      } finally {
        submit.disabled = false;
      }
    });

    form.email.focus();
  });

  FV.remoteBanner = (admin) => {
    const bar = document.createElement('div');
    bar.className = 'remote-bar';
    bar.innerHTML = `<span>Dados reais do Supabase · somente leitura por enquanto · ${U.esc(admin.name)}</span><button class="btn" type="button">Sair</button>`;
    bar.querySelector('button').addEventListener('click', async () => { await FV.remote.signOut(); location.reload(); });
    document.body.appendChild(bar);
  };
})();
