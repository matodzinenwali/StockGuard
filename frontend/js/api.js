/*
 * api.js - all HTTP communication with the StockGuard API.
 *
 * Nothing else in the frontend calls fetch(). Every failure is converted into
 * an ApiError with a `kind`, so the UI can show a friendly message.
 *
 * EXPECTED CONTRACTS (none of these endpoints exist in the API yet)
 *
 * GET /api/products
 *   200 -> [ { productId, name, description, price, stockQuantity, isActive } ]
 *   The names mirror StockGuard.Domain.Product. ASP.NET Core serialises
 *   properties as camelCase by default. Return a DTO rather than the entity
 *   so RowVersion is not sent to the browser. Only active products are shown.
 *
 * POST /api/orders
 *   Request  -> { items: [ { productId, quantity } ] }
 *   201      -> { orderId, createdAt, items: [ { productId, quantity, unitPrice } ] }
 *               (mirrors StockGuard.Domain.Order / OrderItem)
 *   400      -> ProblemDetails / ValidationProblemDetails (bad quantity, empty items,
 *               product inactive or not enough stock according to Product.CanPurchase)
 *   404      -> unknown productId
 *   409      -> DbUpdateConcurrencyException on Product.RowVersion: stock changed
 *   500      -> unexpected server error
 *
 * The price is never sent by the browser. The API must read it from the database.
 */
window.StockGuard = window.StockGuard || {};

(function () {
  const { config } = StockGuard;

  class ApiError extends Error {
    /**
     * @param {'network'|'timeout'|'validation'|'notFound'|'conflict'|'server'|'unexpected'} kind
     */
    constructor(kind, { status = null, details = [], technical = '' } = {}) {
      super(technical || kind);
      this.name = 'ApiError';
      this.kind = kind;
      this.status = status;
      this.details = details; // human-readable validation messages from the API, if any
    }
  }

  /** Pull readable messages out of ASP.NET Core ProblemDetails / ValidationProblemDetails. */
  function readProblemMessages(body) {
    if (!body || typeof body !== 'object') return [];
    const messages = [];
    if (body.errors && typeof body.errors === 'object') {
      Object.values(body.errors).forEach((list) => {
        (Array.isArray(list) ? list : [list]).forEach((m) => typeof m === 'string' && messages.push(m));
      });
    }
    if (!messages.length && typeof body.detail === 'string') messages.push(body.detail);
    return messages;
  }

  async function request(path, { method = 'GET', body } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.requestTimeoutMs);

    let response;
    try {
      response = await fetch(config.apiBaseUrl + path, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body ? { 'Content-Type': 'application/json' } : {})
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal
      });
    } catch (error) {
      throw new ApiError(error.name === 'AbortError' ? 'timeout' : 'network', {
        technical: error.message
      });
    } finally {
      clearTimeout(timer);
    }

    // Read the body once; it may be empty or not JSON.
    let data = null;
    const text = await response.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = null;
      }
    }

    if (response.ok) {
      if (data === null && response.status !== 204) {
        throw new ApiError('unexpected', { status: response.status, technical: 'Response was not JSON' });
      }
      return data;
    }

    const details = readProblemMessages(data);
    const options = { status: response.status, details };
    if (response.status === 400 || response.status === 422) throw new ApiError('validation', options);
    if (response.status === 404) throw new ApiError('notFound', options);
    if (response.status === 409) throw new ApiError('conflict', options);
    if (response.status >= 500) throw new ApiError('server', options);
    throw new ApiError('unexpected', options);
  }

  /** Convert an API product into the shape the UI uses. Rejects malformed items. */
  function toProduct(raw) {
    const valid =
      raw &&
      Number.isInteger(raw.productId) &&
      typeof raw.name === 'string' &&
      typeof raw.price === 'number' &&
      Number.isInteger(raw.stockQuantity);
    if (!valid) throw new ApiError('unexpected', { technical: 'Product did not match the expected contract' });

    return {
      id: raw.productId,
      name: raw.name,
      description: raw.description || '',
      price: raw.price,
      stock: raw.stockQuantity,
      isActive: raw.isActive !== false
    };
  }

  async function getProducts() {
    const data = await request(config.endpoints.products);
    if (!Array.isArray(data)) throw new ApiError('unexpected', { technical: 'Expected an array of products' });
    return data.map(toProduct).filter((product) => product.isActive);
  }

  /** @param {{productId:number, quantity:number}[]} items */

async function createOrder(items) {
  const data = await request(config.endpoints.orders, {
    method: 'POST',
    body: { orderItems: items }
  });

  if (!data || data.orderId === undefined) {
    throw new ApiError('unexpected', { technical: 'Order response had no orderId' });
  }

  return {
    orderId: data.orderId,
    createdAt: data.createdAt,
    items: data.orderItems || [],
    totalAmount: data.totalAmount
  };
}


  StockGuard.api = { ApiError, getProducts, createOrder };
})();
