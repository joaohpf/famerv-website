/* Regras e enumerações centrais. Em produção, estas regras vivem no backend. */
(() => {
  const C = {};
  C.ORG = { name: 'Atlética Medicina FAMERV', short: 'FAMERV', store: 'FAMERV Store', city: 'Rio Verde · GO' };

  // Formas de pagamento + regras demonstrativas de taxa e liquidação (D+n).
  C.METHODS = {
    pix: { label: 'Pix', pct: 0.0099, fixed: 0, settle: 1 },
    credito: { label: 'Cartão de crédito', pct: 0.0399, fixed: 0.39, settle: 30 },
    debito: { label: 'Cartão de débito', pct: 0.0199, fixed: 0, settle: 2 },
    boleto: { label: 'Boleto', pct: 0, fixed: 3.49, settle: 2 },
  };
  C.PLATFORM_FEE = 0.02; // comissão da plataforma de vendas (demonstrativa)

  C.FIN = {
    aguardando: { label: 'Esperando pagamento', tone: 'warn' },
    aprovado: { label: 'Pago', tone: 'ok' },
    recusado: { label: 'Recusado', tone: 'bad' },
    cancelado: { label: 'Cancelado', tone: 'mute' },
    reembolsado: { label: 'Reembolsado', tone: 'info' },
    parcial: { label: 'Reembolso parcial', tone: 'info' },
  };
  C.FUL = {
    recebido: { label: 'Novo', step: 0 },
    separacao: { label: 'Em separação', step: 1 },
    retirada: { label: 'Pronto para retirar', step: 2 },
    enviado: { label: 'Enviado', step: 2 },
    entregue: { label: 'Entregue', step: 3 },
    cancelado: { label: 'Cancelado', step: -1 },
  };
  C.FUL_FLOW = ['recebido', 'separacao', 'retirada', 'enviado', 'entregue', 'cancelado'];

  C.EVENT_STATUS = {
    rascunho: 'Rascunho', publicado: 'Publicado', vendas: 'Vendas abertas', esgotado: 'Esgotado', encerrado: 'Encerrado',
  };
  C.EVENT_CATS = ['Festa', 'Esporte', 'Cultural', 'Acadêmico', 'Bateria'];

  C.MOVES = {
    entrada: { label: 'Entrada', sign: 1 },
    reposicao: { label: 'Reposição', sign: 1 },
    saida: { label: 'Saída', sign: -1 },
    ajuste: { label: 'Ajuste manual', sign: 0 },
    reserva: { label: 'Reserva', sign: 0 },
    liberacao: { label: 'Liberação de reserva', sign: 0 },
    venda: { label: 'Venda confirmada', sign: -1 },
    devolucao: { label: 'Devolução ao estoque', sign: 1 },
  };

  C.SIZES = ['PP', 'P', 'M', 'G', 'GG', 'XG'];
  C.COLORS = {
    azul: { label: 'Azul Cianose', hex: '#2340D8' },
    preta: { label: 'Preta', hex: '#15171B' },
    branca: { label: 'Branca', hex: '#F4F4F2' },
    amarela: { label: 'Amarela', hex: '#F2C230' },
    off: { label: 'Off-white', hex: '#E9E4D8' },
    vinho: { label: 'Vinho', hex: '#6E1F2E' },
    cinza: { label: 'Cinza mescla', hex: '#9EA2A8' },
  };

  C.STOCK = { lowDefault: 5, reservationMinutes: 30 };

  FV.C = C;
})();
