/* Liga as ações do painel ao Supabase quando ele está em modo real.
   Cada ação roda primeiro na tela (resposta imediata) e depois é gravada no banco.
   Se o banco recusar, o painel avisa e recarrega os dados reais. */
(() => {
  const { S, K } = FV;

  const NOT_YET = {
    createOrder: 'Vendas manuais chegam junto com o checkout (fase 5).',
    webhook: 'Pagamentos são confirmados pelo webhook (fase 5).',
    cancelOrder: 'Cancelar pedidos chega junto com o pagamento (fase 5).',
    registerRefund: 'Reembolsos chegam junto com o pagamento (fase 5).',
    denyRefund: 'Reembolsos chegam junto com o pagamento (fase 5).',
    addOrderNote: 'Observações de pedido ainda não são salvas no banco.',
    addCustomerNote: 'Observações de cliente ainda não são salvas no banco.',
    createCustomer: 'Clientes se cadastram pelo site.',
    inviteUser: 'Por enquanto, a equipe é cadastrada pelo SQL do supabase/README.md.',
    updateUser: 'Por enquanto, a equipe é alterada pelo SQL do supabase/README.md.',
    saveCoupon: 'Cupons chegam junto com o checkout (fase 5).',
    toggleCoupon: 'Cupons chegam junto com o checkout (fase 5).',
    saveSettings: 'Configurações ainda não são salvas no banco.',
  };

  function blockUnsupported() {
    for (const [name, message] of Object.entries(NOT_YET)) {
      S[name] = () => {
        K.toast(message, 'info');
        throw Object.assign(new Error(message), { shown: true });
      };
    }
  }

  async function reloadAfterFailure(error) {
    K.toast(`Não foi salvo no banco: ${error.message.replace(/\.$/, '')}. Recarregando os dados reais…`, 'bad');
    try { await S.reload(); }
    catch (e) { K.toast('Não foi possível recarregar. Atualize a página.', 'bad'); }
  }

  // Envolve uma ação: roda a versão local e, em seguida, grava no banco o que ela mudou.
  function persistAfter(name, write) {
    const local = S[name];
    S[name] = (...args) => {
      const movementsBefore = S.data.movements.length;
      const result = local(...args);
      const newMovements = S.data.movements.slice(movementsBefore);
      write({ args, result, newMovements }).catch(reloadAfterFailure);
      return result;
    };
  }

  const actor = () => S.actor();
  const variantsOfMovements = (movements) => [...new Set(movements.map((m) => m.variantId))].map((id) => S.data.variants[id]);

  function wireWrites() {
    const W = FV.remoteWrite;

    persistAfter('stockMove', ({ newMovements }) =>
      W.saveStock(variantsOfMovements(newMovements), newMovements, S.data.variants, actor()));

    persistAfter('saveProduct', async ({ args: [product], newMovements }) => {
      await W.saveProduct(S.product(product.id), S.data.variants);
      if (newMovements.length) await W.saveStock([], newMovements, S.data.variants, actor());
    });

    persistAfter('setProductStatus', ({ args: [id, status] }) => W.setProductStatus(id, status));
    persistAfter('deleteProduct', ({ args: [id] }) => W.deleteProduct(id));

    persistAfter('saveCategory', ({ args: [category] }) => {
      const saved = S.data.categories.find((c) => c.id === category.id) || S.data.categories.find((c) => c.name === category.name.trim());
      return W.saveCategory(saved);
    });
    persistAfter('deleteCategory', ({ args: [id] }) => W.deleteCategory(id));

    persistAfter('setFulfillment', async ({ args: [ids, status], result }) => {
      if (!result.changed) return;
      const uuids = ids.map((id) => S.order(id)).filter((o) => o.ful === status).map((o) => o.uuid);
      await W.setFulfillment(uuids, status);
    });

    persistAfter('saveEvent', ({ result: id }) => W.saveEvent(S.event(id)));
    persistAfter('setEventStatus', ({ args: [id, status] }) => W.setEventStatus(id, status));

    // saveType e saveLot criam o registro sem devolver o id: o novo é o último da lista.
    persistAfter('saveType', ({ args: [type] }) => W.saveTicketType(S.type(type.id) || S.data.types[S.data.types.length - 1]));
    persistAfter('saveLot', ({ args: [lot] }) => W.saveLot(S.lot(lot.id) || S.data.lots[S.data.lots.length - 1]));

    persistAfter('checkin', ({ args: [ticketId, gate], result }) => (result.ok ? W.checkIn(ticketId, gate) : Promise.resolve()));
    persistAfter('revertCheckin', ({ args: [ticketId, reason] }) => W.revertCheckIn(ticketId, reason));

    persistAfter('setCustomerStatus', ({ args: [id, status] }) => W.setCustomerStatus(id, status));
  }

  FV.enableRemoteSync = () => {
    blockUnsupported();
    wireWrites();
  };
})();
