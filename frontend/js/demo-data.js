/*
 * demo-data.js - TEMPORARY demonstration data and a fake "API" for demo mode.
 *
 * This file is only used when config.mode === 'demo'. It is not a source of
 * truth: it exists so the storefront can be previewed before the real
 * endpoints are built. It exposes the same two functions as api.js
 * (getProducts / createOrder) so switching to live mode needs no other change.
 *
 * Orders made here live in memory only. They are NOT saved anywhere and the UI
 * labels them as demo orders.
 *
 * Once /api/products works you can delete this file and its <script> tag.
 */
window.StockGuard = window.StockGuard || {};

(function () {
  const { ApiError } = StockGuard.api;

  // Same shape as api.js produces after toProduct().
  const stock = [
    { id: 1, name: 'Rooibos Tea Tin', description: 'Loose-leaf red bush, grown in the Cederberg and packed in a reusable tin. 100 g.', price: 89.99, stock: 24, isActive: true },
    { id: 2, name: 'Karoo Biltong Box', description: 'Air-dried beef, sliced thin and lightly spiced with coriander. 250 g.', price: 149.0, stock: 4, isActive: true },
    { id: 3, name: 'Wild Honey Jar', description: 'Raw, unfiltered fynbos honey with a slow floral finish. 500 g.', price: 119.5, stock: 12, isActive: true },
    { id: 4, name: 'Hand-thrown Mug', description: 'Stoneware mug glazed in warm clay tones. Every one is slightly different.', price: 169.0, stock: 1, isActive: true },
    { id: 5, name: 'Shweshwe Tote', description: 'Sturdy cotton tote cut from indigo-dyed shweshwe fabric, with an inner pocket.', price: 249.99, stock: 0, isActive: true },
    { id: 6, name: 'Buttermilk Rusks', description: 'Twice-baked and made for dunking. A tin of twenty-four.', price: 74.99, stock: 18, isActive: true }
  ];

  const demoState = {
    // Tick the box in the demo banner to make the next purchase fail like a real 409.
    simulateConflictNext: false,
    nextOrderId: 9001
  };

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function getProducts() {
    await wait(450);
    return stock.map((product) => ({ ...product }));
  }

  async function createOrder(items) {
    await wait(700);

    if (demoState.simulateConflictNext) {
      demoState.simulateConflictNext = false;
      // Behave as if another customer bought the stock first.
      items.forEach(({ productId }) => {
        const product = stock.find((p) => p.id === productId);
        if (product) product.stock = Math.max(0, product.stock - 1);
      });
      throw new ApiError('conflict', { status: 409 });
    }

    // Mirrors Product.CanPurchase so demo behaviour matches the backend rule.
    const lines = items.map(({ productId, quantity }) => {
      const product = stock.find((p) => p.id === productId);
      if (!product) throw new ApiError('notFound', { status: 404 });
      if (!(product.isActive && quantity > 0 && quantity <= product.stock)) {
        throw new ApiError('validation', { status: 400, details: [`Not enough stock for ${product.name}.`] });
      }
      return { product, quantity };
    });

    lines.forEach(({ product, quantity }) => {
      product.stock -= quantity;
    });

    return {
      orderId: demoState.nextOrderId++,
      createdAt: new Date().toISOString(),
      items: lines.map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
        unitPrice: product.price
      }))
    };
  }

  StockGuard.demo = { state: demoState, getProducts, createOrder };
})();
