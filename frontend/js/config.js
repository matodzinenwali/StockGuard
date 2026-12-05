/*
 * config.js - the ONE place to configure the frontend.
 *
 * mode:
 *   'demo' -> products come from js/demo-data.js. Nothing is sent to the API
 *             and no real order is ever created.
 *   'live' -> products and orders go to the ASP.NET Core API at apiBaseUrl.
 *             If the API fails we show an error. We never fall back to demo data.
 *
 * Quick overrides without editing this file:
 *   index.html?mode=live
 *   index.html?mode=live&api=https://localhost:7078
 */
window.StockGuard = window.StockGuard || {};

(function () {
  const params = new URLSearchParams(window.location.search);
  const requestedMode = params.get('mode');

  StockGuard.config = {
    // Change to 'live' once the API endpoints below exist.
    mode: requestedMode === 'live' || requestedMode === 'demo' ? requestedMode : 'demo',

    // Matches the "http" profile in StockGuard.API/Properties/launchSettings.json.
    apiBaseUrl: params.get('api') || 'http://localhost:5072',

    // Paths are relative to apiBaseUrl. These endpoints do NOT exist yet (see README).
    endpoints: {
      products: '/api/products',
      orders: '/api/orders'
    },

    // Stock at or below this number (but above 0) is shown as "Low stock".
    lowStockThreshold: 5,

    locale: 'en-ZA',
    currency: 'ZAR',

    // How long to wait for the API before giving up (milliseconds).
    requestTimeoutMs: 10000
  };
})();
