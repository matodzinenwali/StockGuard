
window.StockGuard = window.StockGuard || {};

(function () {
  const params = new URLSearchParams(window.location.search);
  const requestedMode = params.get('mode');

  StockGuard.config = {
    mode: requestedMode === 'demo' ? 'demo' : 'live',

    apiBaseUrl: params.get('api') || 'http://localhost:5072',

    endpoints: {
      products: '/api/products',
      orders: '/api/orders'
    },

    lowStockThreshold: 5,

    locale: 'en-ZA',
    currency: 'ZAR',

    requestTimeoutMs: 10000
  };
})();
