/*
 * app.js - application start-up and the purchase workflow.
 *
 * This is the only file that connects the data layer (products.js, cart.js)
 * to the interface (ui.js).
 */
(function () {
  const { products: productService, cart, ui } = StockGuard;

  let products = [];

  /** Reload products from the active source and redraw everything that shows stock. */
  async function refreshProducts() {
    products = await productService.loadProducts();
    cart.reconcile(products);
    ui.renderProducts(products);
    ui.renderCart(products);
  }

  async function loadShelf() {
    ui.showLoading();
    try {
      await refreshProducts();
      if (!products.length) ui.showEmpty();
    } catch (error) {
      // In live mode we show the error. We never swap in demo data.
      products = [];
      ui.showLoadError(error);
    }
  }

  /** After a failed purchase, fetch the latest stock so the screen tells the truth. */
  async function refreshAfterProblem(error) {
    const staleKinds = ['conflict', 'notFound', 'validation'];
    if (!staleKinds.includes(error.kind)) return;
    try {
      await refreshProducts();
    } catch {
      ui.toast('We could not refresh the stock count. Please reload the page.', 'error');
    }
  }

  const nameById = () => new Map(products.map((p) => [p.id, p.name]));

  async function buyNow(productId, quantity) {
    ui.setCardBusy(productId, true);
    try {
      const order = await productService.placeOrder([{ productId, quantity }]);
      const names = nameById(); // capture before the refresh replaces the list
      ui.showReceipt(order, names);
      await refreshProducts().catch(() => ui.toast('Order placed, but the stock count could not refresh.', 'error'));
      ui.setCardMessage(
        productId,
        'success',
        order.isDemo ? 'Demo order only. Nothing was bought.' : 'Order placed. Thank you!'
      );
    } catch (error) {
      await refreshAfterProblem(error);
      ui.setCardMessage(productId, 'error', ui.describeError(error));
    } finally {
      ui.setCardBusy(productId, false);
      ui.syncDemoToggle(); // demo only: untick the "simulate 409" box once it has been used
    }
  }

  function addToCart(productId, quantity) {
    const product = products.find((p) => p.id === productId);
    const wanted = cart.getQuantityFor(productId) + quantity;
    if (wanted > product.stock) {
      const room = product.stock - cart.getQuantityFor(productId);
      ui.setCardMessage(productId, 'error', room > 0
        ? `You already have some in your cart. You can add ${room} more.`
        : 'Your cart already holds all the available stock.');
      return;
    }
    cart.add(productId, quantity);
    ui.setCardMessage(productId, 'success', `Added ${quantity} to your cart.`);
    ui.toast(`${product.name} added to cart`, 'success');
  }

  function changeCartQuantity(productId, quantity) {
    const product = products.find((p) => p.id === productId);
    if (product && quantity > product.stock) return;
    cart.setQuantity(productId, quantity);
  }

  async function checkout() {
    const items = cart.getLines().map(({ productId, quantity }) => ({ productId, quantity }));
    if (!items.length) return;

    ui.setCartState({ busy: true, message: null });
    ui.renderCart(products);
    try {
      const order = await productService.placeOrder(items);
      const names = nameById();
      cart.clear();
      ui.setCartState({ busy: false, message: null });
      ui.closeCart();
      ui.showReceipt(order, names);
      await refreshProducts().catch(() => ui.toast('Order placed, but the stock count could not refresh.', 'error'));
    } catch (error) {
      ui.setCartState({ busy: false, message: { type: 'error', text: ui.describeError(error, { isCheckout: true }) } });
      await refreshAfterProblem(error);
      ui.renderCart(products);
    } finally {
      ui.syncDemoToggle();
    }
  }

  function openCart() {
    ui.setCartState({ message: null });
    ui.renderCart(products);
    ui.openCart();
  }

  function start() {
    ui.init({
      onBuyNow: buyNow,
      onAddToCart: addToCart,
      onCartQuantity: changeCartQuantity,
      onCartRemove: cart.remove,
      onCheckout: checkout,
      onOpenCart: openCart,
      onRetryLoad: loadShelf
    });

    // Any cart change updates the nav counter and, if open, the drawer.
    cart.subscribe(() => {
      ui.updateCartCount();
      ui.renderCart(products);
    });

    loadShelf();
  }

  start();
})();
