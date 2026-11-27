/* Administração: usuários e permissões, configurações, histórico. */
(() => {
  const { U, K, S, A, C, P } = FV;

  FV.V.usuarios = {
    render(el) {
      const d = S.get();
      el.innerHTML = `<div class="ph"><div><h1>Equipe e acessos</h1><p>Quem usa o painel e o que cada pessoa pode ver ou mudar.</p></div><div class="acts"><button class="btn primary" id="u-inv">${K.i('plus')}Convidar membro</button></div></div>
      <section class="panel" id="u-tbl"></section>
      <section class="panel" style="margin-top:14px"><header><h3>Matriz de permissões</h3><div class="legend"><span><span class="perm"><i class="e"></i></span>Editar</span><span><span class="perm"><i class="v"></i></span>Visualizar</span><span><span class="perm"><i class="n"></i></span>Sem acesso</span></div></header>
        <div class="pad" style="overflow-x:auto"><table class="tbl compact" style="min-width:760px"><thead><tr><th>Módulo</th>${Object.entries(P.ROLES).map(([k, v]) => `<th class="c" title="${U.esc(v.desc)}">${v.label}</th>`).join('')}</tr></thead><tbody>${Object.entries(P.MOD_LABEL).map(([m, l]) => `<tr><td>${l}</td>${Object.keys(P.ROLES).map((r) => { const x = (P.MATRIX[m] || {})[r]; return `<td class="perm"><i class="${x || 'n'}" aria-label="${x === 'e' ? 'Editar' : x === 'v' ? 'Visualizar' : 'Sem acesso'}"></i></td>`; }).join('')}</tr>`).join('')}</tbody></table>
        <p class="muted" style="font-size:13px;margin:12px 0 0">Use o menu do seu perfil (canto superior direito) para visualizar o sistema como qualquer perfil e conferir as restrições.</p></div></section>
      <section class="panel" style="margin-top:14px"><header><h3>Alterações de acesso</h3></header><div class="pad"><ul class="tl">${d.audit.filter((a) => a.mod === 'usuarios').slice(0, 10).map((a) => `<li class="note">${U.esc(a.text)}<small>${U.esc(a.who)} · ${U.dt(a.t)}</small></li>`).join('') || '<li class="note">Sem alterações.</li>'}</ul></div></section>`;
      const t = K.table({ id: 'users', key: 'id', rows: d.users, stack: true, cols: [
        { key: 'name', label: 'Membro', render: (u) => `<div class="cell-p"><span class="avatar sm">${U.initials(u.name)}</span><div><div class="t">${U.esc(u.name)}${u.me ? ' <span class="tag">você</span>' : ''}</div><div class="s">${U.esc(u.email)}</div></div></div>` },
        { key: 'role', label: 'Perfil', render: (u) => `<select class="inp" data-role="${u.id}" style="height:32px;width:auto" aria-label="Perfil de ${U.esc(u.name)}" ${u.me ? 'disabled' : ''}>${Object.entries(P.ROLES).map(([k, v]) => `<option value="${k}" ${u.role === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>` },
        { key: 'status', label: 'Status', render: (u) => `<span class="st ${{ ativo: 'ok', convidado: 'warn', suspenso: 'bad' }[u.status]}">${{ ativo: 'Ativo', convidado: 'Convite enviado', suspenso: 'Suspenso' }[u.status]}</span>` },
        { key: 'last', label: 'Último acesso', sort: (u) => u.last || 0, render: (u) => u.last ? U.ago(u.last) : '<span class="faint">nunca</span>' },
        { key: 'act', label: '', sortable: false, w0: true, render: (u) => u.me ? '' : `<button class="btn sm ghost ${u.status === 'suspenso' ? '' : 'danger'}" data-sus="${u.id}">${u.status === 'suspenso' ? 'Reativar' : 'Suspender'}</button>` },
      ] });
      el.querySelector('#u-tbl').appendChild(t.el);
      el.addEventListener('change', async (e) => {
        const s = e.target.closest('[data-role]'); if (!s) return;
        const u = d.users.find((x) => x.id === s.dataset.role);
        if (await K.confirm({ title: `Alterar perfil de ${u.name}?`, text: `${P.ROLES[u.role].label} → ${P.ROLES[s.value].label}. A alteração fica registrada no histórico.`, ok: 'Alterar perfil' })) { try { S.updateUser(u.id, { role: s.value }); K.toast('Perfil atualizado'); } catch (er) { K.err(er); FV.render(); } } else s.value = u.role;
      });
      el.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-sus]'); if (!b) return;
        const u = d.users.find((x) => x.id === b.dataset.sus); const sus = u.status !== 'suspenso';
        if (await K.confirm({ title: `${sus ? 'Suspender' : 'Reativar'} ${u.name}?`, text: sus ? 'O membro perde o acesso imediatamente (em produção, sessões são revogadas no servidor).' : 'O acesso volta com o mesmo perfil.', ok: sus ? 'Suspender' : 'Reativar', danger: sus })) S.updateUser(u.id, { status: sus ? 'suspenso' : 'ativo' });
      });
      el.querySelector('#u-inv').onclick = () => K.modal({
        title: 'Convidar membro', width: 480, text: 'Nenhum e-mail é enviado no ambiente demonstrativo.',
        body: `<form id="if" class="stack" novalidate><div class="field"><label>Nome</label><input class="inp" name="name"></div><div class="field"><label>E-mail</label><input class="inp" name="email" type="email"></div><div class="field"><label>Perfil</label><select class="inp" name="role">${Object.entries(P.ROLES).filter(([k]) => k !== 'super').map(([k, v]) => `<option value="${k}">${v.label} — ${v.desc}</option>`).join('')}</select></div></form>`,
        foot: '<button class="btn ghost" data-close>Cancelar</button><button class="btn primary" id="iok">Enviar convite</button>',
        onMount: (m, L) => m.querySelector('#iok').onclick = () => { const f = m.querySelector('#if'); try { S.inviteUser({ name: f.name.value.trim(), email: f.email.value.trim(), role: f.role.value }); L.close(); K.toast('Convite registrado'); } catch (er) { K.formErr(f, /mail/i.test(er.message) ? 'email' : 'name', er.message); } },
      });
    },
  };

  FV.V.configuracoes = {
    render(el) {
      const p = FV.params();
      const d = S.get(), s = d.settings;
      el.innerHTML = `<div class="ph"><div><h1>Configurações</h1><p>Parâmetros da operação demonstrativa. Regras financeiras ficam centralizadas e alimentam todos os módulos.</p></div></div>
      <div class="grid g2">
        <section class="panel"><header><h3>Operação</h3></header><form class="pad stack" id="sf" novalidate>
          <div class="field"><label for="s1">Nome da organização</label><input class="inp" id="s1" name="orgName" value="${U.esc(s.orgName)}"></div>
          <div class="field"><label for="s2">Local de retirada dos pedidos</label><input class="inp" id="s2" name="pickup" value="${U.esc(s.pickup)}"></div>
          <div class="grid g2" style="gap:12px"><div class="field"><label for="s3">Estoque mínimo padrão</label><input class="inp num" id="s3" name="lowStock" type="number" min="0" value="${s.lowStock}"><span class="hint">Por variação; produtos podem sobrescrever.</span></div>
          <div class="field"><label for="s4">Expiração da reserva (min)</label><input class="inp num" id="s4" name="reserveMin" type="number" min="5" max="1440" value="${s.reserveMin}"><span class="hint">Pix e cartão. Boleto: 3 dias.</span></div></div>
          <div class="field"><label for="s5">Animações</label><select class="inp" id="s5" name="motion"><option value="auto" ${s.motion === 'auto' ? 'selected' : ''}>Seguir o sistema</option><option value="off" ${s.motion === 'off' ? 'selected' : ''}>Reduzir ao mínimo</option></select></div>
          <button class="btn primary" style="justify-self:start">Salvar configurações</button>
        </form></section>
        <section class="panel"><header><h3>Regras de pagamento (demonstrativas)</h3></header><div class="pad"><table class="tbl compact"><thead><tr><th>Forma</th><th class="r">Taxa</th><th class="r">Liquidação</th></tr></thead><tbody>${Object.values(C.METHODS).map((m) => `<tr><td>${m.label}</td><td class="r">${m.pct ? U.pct(m.pct, 2) : ''}${m.fixed ? ' + ' + U.money(m.fixed) : ''}</td><td class="r">D+${m.settle}</td></tr>`).join('')}<tr><td>Comissão da plataforma</td><td class="r">${U.pct(C.PLATFORM_FEE, 0)}</td><td class="r">—</td></tr></tbody></table>
          <p class="muted" style="font-size:13px">Valores ilustrativos. Na integração real, taxas e prazos vêm do contrato com o gateway e são lidos do backend.</p>
          <div class="note-demo"><span><b>Nenhuma integração real ativa.</b> Gateway, webhooks, e-mails, autenticação e armazenamento de imagens estão simulados no navegador. A estrutura de código separa modelos, regras, serviços e telas para receber Supabase/PostgreSQL e APIs REST.</span></div></div></section>
      </div>
      <section class="panel" style="margin-top:14px"><header><h3>Dados demonstrativos</h3></header><div class="pad row between" style="gap:16px">
        <p class="muted" style="margin:0;max-width:70ch">Os dados ficam salvos neste navegador (${S.persisting() ? 'persistência local ativa' : 'persistência indisponível — apenas memória'}). Restaurar apaga vendas, edições e movimentações feitas aqui e gera novamente o conjunto original fictício.</p>
        <div class="row"><button class="btn" id="s-backup">${K.i('dl')}Backup (.json)</button><button class="btn danger" id="s-reset">${K.i('undo')}Restaurar dados originais</button></div>
      </div></section>
      <section class="panel" style="margin-top:14px"><header><h3>Identidade visual</h3></header><div class="pad row" style="gap:18px;align-items:flex-start">${A.mark(56)}<p class="muted" style="margin:0;max-width:72ch;font-size:13.5px">Identidade <b>provisória</b>: monograma com o pulso da Cianose, azul e amarelo inspirados na arara do site público. Não corresponde à marca oficial da FAMERV — substitua o arquivo de marca, as cores em <span class="mono">css/app.css</span> e os renders de produtos pelas artes oficiais.</p></div></section>`;
      el.querySelector('#sf').onsubmit = (e) => {
        e.preventDefault(); const f = e.target;
        try { S.saveSettings({ orgName: f.orgName.value.trim() || s.orgName, pickup: f.pickup.value.trim(), lowStock: Math.floor(+f.lowStock.value), reserveMin: Math.floor(+f.reserveMin.value), motion: f.motion.value }); document.documentElement.dataset.motion = f.motion.value; K.toast('Configurações salvas'); }
        catch (er) { K.formErr(f, /reserva/i.test(er.message) ? 'reserveMin' : 'lowStock', er.message); }
      };
      const reset = async () => { if (await K.confirm({ title: 'Restaurar dados demonstrativos?', text: 'Todas as alterações feitas neste navegador serão perdidas.', ok: 'Restaurar', danger: true })) { S.reset(); K.toast('Dados demonstrativos restaurados'); FV.go('visao-geral'); } };
      el.querySelector('#s-reset').onclick = reset;
      el.querySelector('#s-backup').onclick = async () => { const r = await U.saveFile(`famerv-admin-backup-${U.isoDate(Date.now())}.json`, JSON.stringify(S.get())); K.toast(r.ok ? 'Backup gerado' : 'Download indisponível ou cancelado', r.ok ? 'ok' : 'info'); };
      if (p && p.reset) setTimeout(reset, 50);
    },
  };

  const hst = { mod: '', q: '' };
  FV.V.historico = {
    render(el) {
      const d = S.get();
      const mods = [...new Set(d.audit.map((a) => a.mod))];
      const rows = () => d.audit.filter((a) => (!hst.mod || a.mod === hst.mod) && (!hst.q || U.norm(a.text + a.who).includes(U.norm(hst.q))));
      el.innerHTML = `<div class="ph"><div><h1>Histórico de atividades</h1><p>Registro das ações administrativas com responsável e horário. Em produção, este log é imutável e gravado pelo servidor.</p></div><div class="acts"><button class="btn" id="h-exp">${K.i('dl')}Exportar</button></div></div>
      <section class="panel"><div class="toolbar"><div class="inp-wrap">${K.i('search')}<input class="inp" id="h-q" placeholder="Buscar ação ou pessoa" value="${U.esc(hst.q)}"></div><select class="inp" id="h-m" style="width:auto"><option value="">Todos os módulos</option>${mods.map((m) => `<option value="${m}" ${hst.mod === m ? 'selected' : ''}>${P.MOD_LABEL[m] || m}</option>`).join('')}</select></div><div id="h-tbl"></div></section>`;
      const t = K.table({ id: 'audit', key: 'id', rows: rows(), compact: true, cols: [
        { key: 't', label: 'Data', render: (a) => `<span class="nowrap">${U.dt(a.t)}</span>` },
        { key: 'who', label: 'Responsável', render: (a) => `<span class="row" style="gap:8px;flex-wrap:nowrap"><span class="avatar sm">${U.initials(a.who)}</span>${U.esc(a.who)}</span>` },
        { key: 'mod', label: 'Módulo', render: (a) => P.MOD_LABEL[a.mod] || U.esc(a.mod) },
        { key: 'text', label: 'Ação', render: (a) => U.esc(a.text) },
      ] });
      el.querySelector('#h-tbl').appendChild(t.el);
      el.querySelector('#h-q').addEventListener('input', U.debounce((e) => { hst.q = e.target.value; t.set(rows()); }, 160));
      el.querySelector('#h-m').onchange = (e) => { hst.mod = e.target.value; t.set(rows()); };
      el.querySelector('#h-exp').onclick = (e) => K.exportMenu(e.currentTarget, 'historico', () => [{ label: 'Data', raw: (a) => U.dt(a.t) }, { label: 'Responsável', key: 'who' }, { label: 'Módulo', raw: (a) => P.MOD_LABEL[a.mod] || a.mod }, { label: 'Ação', key: 'text' }], () => t.rows(), 'historico');
    },
  };
})();
