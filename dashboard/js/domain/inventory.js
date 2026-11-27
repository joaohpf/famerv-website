/* Política de estoque (demonstrativa — em produção, transação no banco).
   Disponível = em estoque − reservado.
   Pedido aguardando pagamento → reserva.  Aprovado → baixa (consome a reserva).
   Cancelado / recusado / expirado → libera a reserva.  Reembolso → devolução opcional.
   Nenhuma operação deixa estoque ou reserva negativos. */
(() => {
  const I = {};
  I.available = (v) => v.onHand - v.reserved;
  I.level = (v, min) => { const a = I.available(v); return a <= 0 ? 'out' : a <= min ? 'low' : 'ok'; };

  // Valida antes de aplicar: retorna mensagem de erro ou null
  I.check = (vars, items) => {
    const need = {};
    for (const it of items) if (it.kind === 'product') need[it.variantId] = (need[it.variantId] || 0) + it.qty;
    for (const [id, q] of Object.entries(need)) {
      const v = vars[id];
      if (!v) return 'Variação inexistente';
      if (I.available(v) < q) return `Estoque insuficiente para ${v.sku} (disponível: ${I.available(v)})`;
    }
    return null;
  };

  I.apply = (v, type, qty) => {
    const s = { onHand: v.onHand, reserved: v.reserved };
    switch (type) {
      case 'entrada': case 'reposicao': case 'devolucao': s.onHand += qty; break;
      case 'saida': if (qty > s.onHand - s.reserved) throw new Error('Saída maior que o disponível'); s.onHand -= qty; break;
      case 'ajuste': if (qty < s.reserved) throw new Error('Ajuste abaixo das unidades reservadas'); s.onHand = qty; break;
      case 'reserva': if (qty > s.onHand - s.reserved) throw new Error('Reserva maior que o disponível'); s.reserved += qty; break;
      case 'liberacao': s.reserved = Math.max(0, s.reserved - qty); break;
      case 'venda': // consome reserva existente; se não houver, baixa direto do disponível
        if (s.reserved >= qty) { s.reserved -= qty; s.onHand -= qty; }
        else { if (qty > s.onHand - s.reserved) throw new Error('Estoque insuficiente para confirmar a venda'); s.onHand -= qty; }
        break;
      default: throw new Error('Tipo de movimentação inválido');
    }
    if (s.onHand < 0 || s.reserved < 0) throw new Error('Operação resultaria em estoque negativo');
    return s;
  };
  FV.I = I;

  /* Perfis e matriz de permissões (demonstração no frontend; não é mecanismo de segurança). */
  const P = {};
  P.ROLES = {
    super: { label: 'Superadministrador', desc: 'Acesso completo ao sistema.' },
    diretoria: { label: 'Diretoria', desc: 'Informações estratégicas e relatórios.' },
    financeiro: { label: 'Financeiro', desc: 'Transações, recebimentos e relatórios financeiros.' },
    comercial: { label: 'Comercial', desc: 'Produtos, pedidos e clientes.' },
    estoque: { label: 'Estoque', desc: 'Inventário e separação de pedidos.' },
    eventos: { label: 'Eventos', desc: 'Eventos, ingressos e participantes.' },
    checkin: { label: 'Check-in', desc: 'Validação de ingressos.' },
  };
  // v = visualizar, e = editar
  P.MATRIX = {
    'visao-geral': { super: 'e', diretoria: 'v', financeiro: 'v', comercial: 'v', estoque: 'v', eventos: 'v' },
    pedidos: { super: 'e', diretoria: 'v', financeiro: 'v', comercial: 'e', estoque: 'e' },
    produtos: { super: 'e', diretoria: 'v', comercial: 'e', estoque: 'v' },
    estoque: { super: 'e', diretoria: 'v', comercial: 'v', estoque: 'e' },
    clientes: { super: 'e', diretoria: 'v', financeiro: 'v', comercial: 'e' },
    eventos: { super: 'e', diretoria: 'v', eventos: 'e', financeiro: 'v' },
    ingressos: { super: 'e', diretoria: 'v', eventos: 'e', financeiro: 'v' },
    checkin: { super: 'e', eventos: 'e', checkin: 'e' },
    financeiro: { super: 'e', diretoria: 'v', financeiro: 'e' },
    relatorios: { super: 'e', diretoria: 'e', financeiro: 'e', comercial: 'v' },
    usuarios: { super: 'e' },
    configuracoes: { super: 'e' },
    historico: { super: 'v', diretoria: 'v' },
  };
  P.MOD_LABEL = {
    'visao-geral': 'Visão geral', pedidos: 'Pedidos', produtos: 'Produtos e categorias', estoque: 'Estoque', clientes: 'Clientes',
    eventos: 'Eventos', ingressos: 'Ingressos', checkin: 'Check-in', financeiro: 'Financeiro', relatorios: 'Relatórios e análises',
    usuarios: 'Usuários e permissões', configuracoes: 'Configurações', historico: 'Histórico de atividades',
  };
  // rota → módulo de permissão
  P.ROUTE_MOD = {
    'visao-geral': 'visao-geral', atividade: 'visao-geral', pedidos: 'pedidos', produtos: 'produtos', categorias: 'produtos',
    estoque: 'estoque', clientes: 'clientes', eventos: 'eventos', evento: 'eventos', ingressos: 'ingressos', checkin: 'checkin',
    financeiro: 'financeiro', transacoes: 'financeiro', recebimentos: 'financeiro', reembolsos: 'financeiro',
    relatorios: 'relatorios', analises: 'relatorios', usuarios: 'usuarios', configuracoes: 'configuracoes', historico: 'historico',
  };
  P.can = (role, mod, need = 'v') => {
    const x = (P.MATRIX[mod] || {})[role];
    return need === 'v' ? !!x : x === 'e';
  };
  FV.P = P;
})();
