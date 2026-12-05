# StockGuard storefront (frontend)

Plain HTML, CSS and vanilla JavaScript. No build step, no dependencies.

```
frontend/
  index.html
  css/styles.css
  js/
    config.js        API base URL, demo/live mode (the only place to configure)
    api.js           fetch() calls, error mapping, expected API contracts
    demo-data.js     TEMPORARY sample products + fake API (demo mode only)
    product-art.js   illustrated product tiles (Product has no image field)
    products.js      picks demo or live source, money formatting, availability
    cart.js          localStorage cart (stores productId + quantity only)
    ui.js            rendering and interactions
    app.js           start-up and purchase workflow
```

## Run locally

```bash
cd frontend
python -m http.server 5500      # or: npx serve -l 5500
```

Open http://localhost:5500. It starts in **demo mode** (yellow banner, sample data, orders are never saved).

## Connect to the API

1. Implement the endpoints below in `StockGuard.API`.
2. Enable CORS for the frontend origin (e.g. `http://localhost:5500`) in `Program.cs`.
3. In `js/config.js` set `mode: 'live'` (and `apiBaseUrl` if needed), or try it first with
   `http://localhost:5500/?mode=live&api=http://localhost:5072`.
4. Delete `js/demo-data.js` and its `<script>` tag when you no longer want demo mode.

In live mode a failed API call shows an error. It never falls back to demo data.

## Existing API endpoints used

None. `Program.cs` currently maps no endpoints (only `AddOpenApi`), so nothing can be used yet.

## Missing endpoints and expected contracts

**GET `/api/products`** -> `200` array of
`{ productId, name, description, price, stockQuantity, isActive }`
(mirrors `Product`; return a DTO so `RowVersion` is not exposed; `IProductRepository.GetAllProductsAsync` already exists).

**POST `/api/orders`**
- Request: `{ "items": [ { "productId": 1, "quantity": 2 } ] }` (no price: the server reads it from the database)
- `201`: `{ orderId, createdAt, items: [ { productId, quantity, unitPrice } ] }` (mirrors `Order` / `OrderItem`)
- `400` ProblemDetails / ValidationProblemDetails (empty items, quantity < 1, `Product.CanPurchase` false)
- `404` unknown product
- `409` catch `DbUpdateConcurrencyException` from the `RowVersion` check
- `500` unexpected

Backend work needed: an order service (in Application) that loads products, checks `CanPurchase`, subtracts stock, creates `Order` + `OrderItem`s with `UnitPrice` copied from the product, and saves in one transaction; an `IOrderRepository` (none exists); controllers or minimal-API routes; CORS; JSON enum/camelCase defaults are fine as is.

Optional: an `ImageUrl` on products. Until then the UI draws illustrated tiles.
