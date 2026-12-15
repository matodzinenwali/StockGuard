
/*
 * cart.js - a lightweight cart kept in the browser.
 *
 * Only { productId, quantity } is stored.
 * Prices and stock are always read from the latest product list.
 * Checkout sends the lines to POST /api/orders.
 */
window.StockGuard = window.StockGuard || {};

(function () {
  const storageKey = () => `stockguard.cart.${StockGuard.config.mode}`;
  const listeners = [];
  let lines = load();

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey()));

      if (!Array.isArray(saved)) return [];

      return saved.filter(
        (l) =>
          Number.isInteger(l.productId) &&
          Number.isInteger(l.quantity) &&
          l.quantity > 0
      );
    } catch {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(lines));
    } catch {
      // Cart persistence is optional.
    }

    listeners.forEach((listener) => listener());
  }

  const findLine = (productId) =>
    lines.find((l) => l.productId === productId);

  function add(productId, quantity = 1) {
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
      return;
    }

    const line = findLine(productId);

    if (line) {
      line.quantity += quantity;
    } else {
      lines.push({ productId, quantity });
    }

    save();
  }

  function setQuantity(productId, quantity) {
    if (!Number.isInteger(quantity)) return;

    if (quantity < 1) {
      return remove(productId);
    }

    const line = findLine(productId);

    if (line) {
      line.quantity = quantity;
      save();
    }
  }

  function remove(productId) {
    lines = lines.filter((l) => l.productId !== productId);
    save();
  }

  function clear() {
    lines = [];
    save();
  }

  /**
   * Remove unavailable products and cap quantities
   * to the latest available stock.
   */
function reconcile(products) {
  const before = JSON.stringify(lines);

  lines = lines.map((line) => {
    const product = products.find((p) => p.id === line.productId);

    if (!product || !product.isActive || product.stock <= 0) {
      return null;
    }

    return {
      ...line,
      quantity: Math.min(line.quantity, product.stock)
    };
  }).filter(Boolean);

  if (JSON.stringify(lines) !== before) save();
}

  /**
   * Join cart lines with their corresponding products.
   */
function getDetailedLines(products) {
  return lines.map((line) => ({
    ...line,
    product: products.find((p) => p.id === line.productId)
  })).filter((line) => line.product);
}

  const getLines = () => lines.map((l) => ({ ...l }));

  const getItemCount = () =>
    lines.reduce((sum, l) => sum + l.quantity, 0);

  const getSubtotal = (products) =>
    getDetailedLines(products).reduce(
      (sum, l) => sum + l.quantity * l.product.price,
      0
    );

  StockGuard.cart = {
    add,
    setQuantity,
    remove,
    clear,
    reconcile,
    getLines,
    getDetailedLines,
    getItemCount,
    getSubtotal,

    getQuantityFor: (productId) => {
      const line = findLine(productId);
      return line ? line.quantity : 0;
    },

    subscribe: (listener) => {
      listeners.push(listener);
    }
  };
})();
