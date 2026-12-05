/*
 * products.js - product data and purchase logic.
 *
 * Chooses the data source (demo or live) in ONE place, so no other file needs
 * to know which mode is active. The mode is decided in config.js.
 */
window.StockGuard = window.StockGuard || {};

(function () {
  const { config } = StockGuard;

  const moneyFormatter = new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.currency
  });

  const isDemo = () => config.mode === 'demo';
  const source = () => (isDemo() ? StockGuard.demo : StockGuard.api);

  /** @returns {Promise<object[]>} products from the active source */
  function loadProducts() {
    return source().getProducts();
  }

  /**
   * Send an order to the active source.
   * Demo orders are flagged so the UI can never present them as real.
   * @param {{productId:number, quantity:number}[]} items
   */
  async function placeOrder(items) {
    const order = await source().createOrder(items);
    return { ...order, isDemo: isDemo() };
  }

  /**
   * 'out' | 'low' | 'in'. Display only: the backend decides whether a
   * purchase is allowed (Product.CanPurchase).
   */
  function getAvailability(product) {
    if (product.stock <= 0) return 'out';
    if (product.stock <= config.lowStockThreshold) return 'low';
    return 'in';
  }

  /** Is the requested quantity something worth sending to the API? */
  function validateQuantity(quantity, product) {
    if (!Number.isInteger(quantity) || quantity < 1) return 'Choose a quantity of 1 or more.';
    if (product.stock <= 0) return 'This item is out of stock.';
    if (quantity > product.stock) {
      return `Only ${product.stock} ${product.stock === 1 ? 'is' : 'are'} available.`;
    }
    return '';
  }

  StockGuard.products = {
    isDemo,
    formatMoney: (amount) => moneyFormatter.format(amount),
    loadProducts,
    placeOrder,
    getAvailability,
    validateQuantity
  };
})();
