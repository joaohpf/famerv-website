/* Gravações do painel no Supabase. Cada função recebe o dado já no formato do painel
   e o converte para as colunas do banco. Quem pode gravar o quê é decidido pelo RLS. */
(() => {
  const cents = (reais) => (reais === '' || reais == null ? null : Math.round(Number(reais) * 100));
  const iso = (ms) => (ms ? new Date(ms).toISOString() : null);

  async function run(builder) {
    const { data, error } = await builder;
    if (error) throw new Error(error.message);
    return data;
  }

  const productRow = (p) => ({
    id: p.id, sku: p.sku, name: p.name.trim(), description: p.description || null, category_id: p.categoryId,
    art: p.art, print: p.print || null, collection: p.collection || null,
    price_cents: cents(p.price), promo_cents: cents(p.promo) || null,
    colors: p.colors, sizes: p.sizes, status: p.status, low_stock_min: p.min ?? 5,
    images: p.images || [], launch_at: iso(p.launchAt),
  });

  const variantRow = (v) => ({ product_id: v.productId, color: v.color, size: v.size, sku: v.sku, on_hand: v.onHand, reserved: v.reserved });

  const movementRow = (m, variants, actor) => {
    const v = variants[m.variantId];
    return {
      variant_id: v ? v.dbId : null, product_id: m.productId, type: m.type, quantity: m.qty,
      on_hand_after: m.after, reason: m.reason, created_by_name: actor,
    };
  };

  async function saveProduct(product, variants) {
    const sb = await FV.remote.client();
    await run(sb.from('products').upsert(productRow(product)));
    await run(sb.from('product_costs').upsert({ product_id: product.id, cost_cents: cents(product.cost) || 0 }));

    const own = Object.values(variants).filter((v) => v.productId === product.id);
    const saved = await run(
      sb.from('product_variants').upsert(own.map(variantRow), { onConflict: 'product_id,color,size' }).select('id, color, size')
    );
    for (const row of saved) variants[`${product.id}:${row.color}:${row.size}`].dbId = row.id;

    const keep = saved.map((row) => row.id);
    await run(sb.from('product_variants').delete().eq('product_id', product.id).not('id', 'in', `(${keep.join(',')})`));
  }

  async function setProductStatus(id, status) {
    const sb = await FV.remote.client();
    await run(sb.from('products').update({ status }).eq('id', id));
  }

  async function deleteProduct(id) {
    const sb = await FV.remote.client();
    await run(sb.from('products').delete().eq('id', id));
  }

  async function saveCategory(category) {
    const sb = await FV.remote.client();
    await run(sb.from('categories').upsert({ id: category.id, name: category.name }));
  }

  async function deleteCategory(id) {
    const sb = await FV.remote.client();
    await run(sb.from('categories').delete().eq('id', id));
  }

  async function saveStock(variantList, movements, allVariants, actor) {
    const sb = await FV.remote.client();
    for (const v of variantList) {
      await run(sb.from('product_variants').update({ on_hand: v.onHand, reserved: v.reserved }).eq('id', v.dbId));
    }
    if (movements.length) await run(sb.from('stock_movements').insert(movements.map((m) => movementRow(m, allVariants, actor))));
  }

  async function setFulfillment(orderUuids, status) {
    const sb = await FV.remote.client();
    await run(sb.from('orders').update({ fulfillment_status: status }).in('id', orderUuids));
  }

  async function setCustomerStatus(customerId, status) {
    const sb = await FV.remote.client();
    await run(sb.rpc('set_customer_status', { customer_id: customerId, new_status: status }));
  }

  FV.remoteWrite = { saveProduct, setProductStatus, deleteProduct, saveCategory, deleteCategory, saveStock, setFulfillment, setCustomerStatus };
})();
