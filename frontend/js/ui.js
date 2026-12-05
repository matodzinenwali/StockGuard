/*
 * ui.js - rendering and interface interactions.
 *
 * This file only draws things and reports clicks back to app.js through the
 * handlers passed to init(). It never talks to the API itself.
 */
window.StockGuard = window.StockGuard || {};

(function () {
  const { config, products: productService, cart, productArt } = StockGuard;
  const escapeHtml = productArt.escapeHtml;
  const money = productService.formatMoney;

  const els = {
    banner: document.getElementById('mode-banner'),
    grid: document.getElementById('product-grid'),
    status: document.getElementById('shop-status'),
    shopNote: document.getElementById('shop-note'),
    cartButton: document.getElementById('cart-button'),
    cartCount: document.getElementById('cart-count'),
    cartDialog: document.getElementById('cart-dialog'),
    cartBody: document.getElementById('cart-body'),
    cartFooter: document.getElementById('cart-footer'),
    receiptDialog: document.getElementById('receipt-dialog'),
    receiptBody: document.getElementById('receipt-body'),
    toasts: document.getElementById('toast-region'),
    menuToggle: document.getElementById('menu-toggle'),
    nav: document.getElementById('site-nav')
  };

  let handlers = {};
  let shownProducts = [];
  // Per-card state that must survive a re-render: chosen quantity and message.
  const cardState = new Map();
  let cartMessage = null;
  let cartBusy = false;

  const availabilityLabels = { in: 'In stock', low: 'Low stock', out: 'Out of stock' };

  //messages

  /** Turn an ApiError into a friendly sentence. Raw exception text is never shown. */
  function describeError(error, { isCheckout = false } = {}) {
    const apiHint = !productService.isDemo() ? ` Check that the API is running at ${config.apiBaseUrl}.` : '';
    switch (error && error.kind) {
      case 'conflict':
        return 'Someone else bought some of this stock just before you, or availability changed. We have refreshed the shelf with the latest count. Please review and try again.';
      case 'validation':
        return error.details && error.details.length
          ? `We couldn't place that order: ${error.details.join(' ')}`
          : "We couldn't place that order. Please check the quantity and try again.";
      case 'notFound':
        return isCheckout
          ? 'One of the items in your cart is no longer sold. We have refreshed the shelf.'
          : 'That product is no longer available. We have refreshed the shelf.';
      case 'server':
        return 'Something went wrong on our side. Nothing was charged. Please try again in a moment.';
      case 'timeout':
        return `The shop took too long to respond. Please try again.${apiHint}`;
      case 'network':
        return `We couldn't reach the shop. Check your connection and try again.${apiHint}`;
      default:
        return 'We received a response we didn’t understand. Please try again.';
    }
  }

  //mode banner

  function renderModeBanner() {
    if (productService.isDemo()) {
      els.banner.className = 'mode-banner mode-banner--demo';
      els.banner.innerHTML = `
        <div class="mode-banner__inner">
          <p><strong>Demo mode.</strong> These products are sample data and orders are not saved or fulfilled.</p>
          <label class="mode-banner__toggle">
            <input type="checkbox" id="simulate-conflict">
            Make the next purchase fail with a 409 conflict
          </label>
        </div>`;
      document.getElementById('simulate-conflict').addEventListener('change', (event) => {
        StockGuard.demo.state.simulateConflictNext = event.target.checked;
      });
      els.shopNote.textContent = 'Sample range for preview. Stock is simulated.';
    } else {
      els.banner.className = 'mode-banner mode-banner--live';
      els.banner.innerHTML = `
        <div class="mode-banner__inner">
          <p><strong>Live.</strong> Connected to the StockGuard API at <code>${escapeHtml(config.apiBaseUrl)}</code>.</p>
        </div>`;
      els.shopNote.textContent = 'Stock shown is the last count from the shop.';
    }
  }

  function syncDemoToggle() {
    const toggle = document.getElementById('simulate-conflict');
    if (toggle) toggle.checked = StockGuard.demo.state.simulateConflictNext;
  }

  //shop states

  function setBusyShop(isBusy) {
    els.grid.setAttribute('aria-busy', String(isBusy));
  }

  function showLoading() {
    setBusyShop(true);
    els.status.className = 'shop-status';
    els.status.innerHTML = '<p>Setting out the shelf&hellip;</p>';
    els.grid.innerHTML = Array.from({ length: 3 }, () => '<li class="product-card product-card--skeleton" aria-hidden="true"><div class="product-card__media"></div><div class="product-card__body"><span></span><span></span><span></span></div></li>').join('');
  }

  function showLoadError(error) {
    setBusyShop(false);
    els.grid.innerHTML = '';
    els.status.className = 'shop-status shop-status--error';
    els.status.innerHTML = `
      <h3>We couldn&rsquo;t load the shelf</h3>
      <p>${escapeHtml(describeError(error))}</p>
      <button type="button" class="button button--outline" data-action="retry-load">Try again</button>`;
  }

  function showEmpty() {
    setBusyShop(false);
    els.grid.innerHTML = '';
    els.status.className = 'shop-status';
    els.status.innerHTML = '<h3>The shelf is empty right now</h3><p>New stock is on its way. Please check back soon.</p>';
  }

  function clearStatus() {
    els.status.className = 'shop-status';
    els.status.innerHTML = '';
  }

  //product cards

  function getCardState(product) {
    const state = cardState.get(product.id) || { quantity: 1, message: null };
    // Never keep a quantity above the (possibly just-refreshed) stock.
    if (product.stock > 0 && state.quantity > product.stock) state.quantity = product.stock;
    if (state.quantity < 1) state.quantity = 1;
    cardState.set(product.id, state);
    return state;
  }

  function stockText(product, availability) {
    if (availability === 'out') return 'Sold out';
    if (availability === 'low') return `Only ${product.stock} left`;
    return `${product.stock} available`;
  }

  function renderCard(product) {
    const availability = productService.getAvailability(product);
    const state = getCardState(product);
    const soldOut = availability === 'out';
    const name = escapeHtml(product.name);

    return `
      <li class="product-card${soldOut ? ' product-card--sold-out' : ''}" data-product-id="${product.id}">
        <div class="product-card__media">
          ${productArt.render(product)}
          <span class="badge badge--${availability}">${availabilityLabels[availability]}</span>
        </div>
        <div class="product-card__body">
          <h3 class="product-card__name">${name}</h3>
          <p class="product-card__description">${escapeHtml(product.description)}</p>
          <div class="product-card__meta">
            <p class="product-card__price">${money(product.price)}</p>
            <p class="product-card__stock product-card__stock--${availability}">${stockText(product, availability)}</p>
          </div>
          <div class="product-card__buy">
            <div class="stepper" role="group" aria-label="Quantity of ${name}">
              <button type="button" class="stepper__button" data-action="decrease" aria-label="Decrease quantity of ${name}" ${soldOut ? 'disabled' : ''}>&minus;</button>
              <input class="stepper__input" type="number" inputmode="numeric" min="1" max="${Math.max(product.stock, 1)}" step="1" value="${state.quantity}" aria-label="Quantity of ${name}" ${soldOut ? 'disabled' : ''}>
              <button type="button" class="stepper__button" data-action="increase" aria-label="Increase quantity of ${name}" ${soldOut ? 'disabled' : ''}>+</button>
            </div>
            <button type="button" class="button button--accent" data-action="buy-now" ${soldOut ? 'disabled' : ''}>${soldOut ? 'Sold out' : 'Buy now'}</button>
            <button type="button" class="button button--outline" data-action="add-to-cart" ${soldOut ? 'disabled' : ''}>Add to cart</button>
          </div>
          <p class="inline-message" data-role="message" role="status" aria-live="polite"></p>
        </div>
      </li>`;
  }

  /** Redraw the grid but keep the keyboard focus on the same control. */
  function renderProducts(products) {
    shownProducts = products;
    setBusyShop(false);
    clearStatus();

    const active = document.activeElement;
    const focusedId = active && active.closest && active.closest('[data-product-id]')
      ? active.closest('[data-product-id]').dataset.productId : null;
    const focusedAction = active && active.dataset ? active.dataset.action : null;

    els.grid.innerHTML = products.map(renderCard).join('');
    products.forEach((p) => paintCardMessage(p.id));

    if (focusedId && focusedAction) {
      const again = els.grid.querySelector(`[data-product-id="${focusedId}"] [data-action="${focusedAction}"]:not([disabled])`);
      if (again) again.focus();
    }
  }

  const cardElement = (productId) => els.grid.querySelector(`[data-product-id="${productId}"]`);

  function paintCardMessage(productId) {
    const card = cardElement(productId);
    const state = cardState.get(productId);
    if (!card || !state) return;
    const message = card.querySelector('[data-role="message"]');
    const text = state.message;
    message.className = `inline-message${text ? ` inline-message--${text.type}` : ''}`;
    message.textContent = text ? text.text : '';
  }

  function setCardMessage(productId, type, text) {
    const state = cardState.get(productId) || { quantity: 1 };
    state.message = text ? { type, text } : null;
    cardState.set(productId, state);
    paintCardMessage(productId);
  }

  function setCardBusy(productId, isBusy) {
    const card = cardElement(productId);
    if (!card) return;
    card.classList.toggle('is-busy', isBusy);
    card.setAttribute('aria-busy', String(isBusy));
    const buy = card.querySelector('[data-action="buy-now"]');
    const add = card.querySelector('[data-action="add-to-cart"]');
    const soldOut = card.classList.contains('product-card--sold-out');
    buy.disabled = isBusy || soldOut;
    add.disabled = isBusy || soldOut;
    buy.textContent = isBusy ? 'Placing order…' : soldOut ? 'Sold out' : 'Buy now';
  }

  function readCardQuantity(card) {
    return Number(card.querySelector('.stepper__input').value);
  }

  function onGridInteraction(event) {
    const card = event.target.closest('[data-product-id]');
    if (!card) return;
    const productId = Number(card.dataset.productId);
    const product = shownProducts.find((p) => p.id === productId);
    if (!product) return;
    const input = card.querySelector('.stepper__input');
    const state = getCardState(product);

    if (event.type === 'input' && event.target === input) {
      const quantity = Number(input.value);
      if (Number.isInteger(quantity)) state.quantity = quantity;
      const problem = productService.validateQuantity(quantity, product);
      setCardMessage(productId, 'error', problem);
      return;
    }

    const action = event.target.closest('[data-action]');
    if (event.type !== 'click' || !action) return;
    const name = action.dataset.action;

    if (name === 'decrease' || name === 'increase') {
      const next = readCardQuantity(card) + (name === 'increase' ? 1 : -1);
      const clamped = Math.min(Math.max(next, 1), Math.max(product.stock, 1));
      input.value = clamped;
      state.quantity = clamped;
      setCardMessage(productId, 'error', next > product.stock ? productService.validateQuantity(next, product) : '');
      return;
    }

    // Buy now and Add to cart both validate first.
    const quantity = readCardQuantity(card);
    const problem = productService.validateQuantity(quantity, product);
    if (problem) {
      setCardMessage(productId, 'error', problem);
      input.focus();
      return;
    }
    state.quantity = quantity;
    setCardMessage(productId, 'info', '');
    if (name === 'buy-now') handlers.onBuyNow(productId, quantity);
    if (name === 'add-to-cart') handlers.onAddToCart(productId, quantity);
  }

  //cart

  function updateCartCount() {
    const count = cart.getItemCount();
    els.cartCount.textContent = count;
    els.cartCount.classList.toggle('is-empty', count === 0);
  }

  function renderCart(products) {
    const lines = cart.getDetailedLines(products);

    if (!lines.length) {
      els.cartBody.innerHTML = `
        <div class="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add something from the shelf and it will wait for you here.</p>
          <button type="button" class="button button--outline" data-close-dialog>Back to the shop</button>
        </div>`;
      els.cartFooter.innerHTML = '';
      return;
    }

    els.cartBody.innerHTML = `<ul class="cart-lines">${lines.map(renderCartLine).join('')}</ul>`;
    els.cartFooter.innerHTML = `
      <p class="inline-message${cartMessage ? ` inline-message--${cartMessage.type}` : ''}" id="cart-message" role="status" aria-live="polite">${cartMessage ? escapeHtml(cartMessage.text) : ''}</p>
      <div class="cart-subtotal"><span>Subtotal</span><strong>${money(cart.getSubtotal(products))}</strong></div>
      <p class="cart-note">Prices are confirmed by the shop when you place your order.</p>
      <button type="button" class="button button--accent button--block" data-action="checkout" ${cartBusy ? 'disabled' : ''}>${cartBusy ? 'Placing order…' : productService.isDemo() ? 'Place demo order' : 'Place order'}</button>`;
  }

  function renderCartLine({ product, quantity }) {
    const name = escapeHtml(product.name);
    return `
      <li class="cart-line" data-product-id="${product.id}">
        <div class="cart-line__thumb" aria-hidden="true">${productArt.render(product)}</div>
        <div class="cart-line__info">
          <p class="cart-line__name">${name}</p>
          <p class="cart-line__price">${money(product.price)} each</p>
          <div class="stepper stepper--small" role="group" aria-label="Quantity of ${name}">
            <button type="button" class="stepper__button" data-action="cart-decrease" aria-label="Decrease quantity of ${name}">&minus;</button>
            <span class="stepper__value" aria-live="polite">${quantity}</span>
            <button type="button" class="stepper__button" data-action="cart-increase" aria-label="Increase quantity of ${name}" ${quantity >= product.stock ? 'disabled' : ''}>+</button>
          </div>
        </div>
        <div class="cart-line__end">
          <p class="cart-line__total">${money(product.price * quantity)}</p>
          <button type="button" class="text-button" data-action="cart-remove" aria-label="Remove ${name} from cart">Remove</button>
        </div>
      </li>`;
  }

  function onCartInteraction(event) {
    if (event.target.closest('[data-close-dialog]')) return els.cartDialog.close();
    const action = event.target.closest('[data-action]');
    if (!action) return;
    const line = action.closest('[data-product-id]');
    const productId = line ? Number(line.dataset.productId) : null;
    const name = action.dataset.action;
    const current = productId !== null ? cart.getQuantityFor(productId) : 0;

    if (name === 'cart-increase') handlers.onCartQuantity(productId, current + 1);
    if (name === 'cart-decrease') handlers.onCartQuantity(productId, current - 1);
    if (name === 'cart-remove') handlers.onCartRemove(productId);
    if (name === 'checkout') handlers.onCheckout();
  }

  function setCartState({ busy, message } = {}) {
    if (busy !== undefined) cartBusy = busy;
    if (message !== undefined) cartMessage = message;
  }

  const openCart = () => !els.cartDialog.open && els.cartDialog.showModal();
  const closeCart = () => els.cartDialog.open && els.cartDialog.close();
  const isCartOpen = () => els.cartDialog.open;

  //receipt

  function showReceipt(order, nameById) {
    const total = order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const rows = order.items.map((item) => `
      <li><span>${item.quantity} &times; ${escapeHtml(nameById.get(item.productId) || `Product ${item.productId}`)}</span><span>${money(item.quantity * item.unitPrice)}</span></li>`).join('');

    els.receiptBody.innerHTML = order.isDemo
      ? `<p class="stamp stamp--demo">Demo order</p>
         <h2 id="receipt-title">Demo only: nothing was bought</h2>
         <p>This is a preview. No order was saved, no stock was reserved in a database and nothing will be delivered.</p>
         <ul class="receipt-lines">${rows}</ul>
         <p class="receipt-total"><span>Total</span><strong>${money(total)}</strong></p>
         <p class="receipt-ref">Demo reference D-${order.orderId}</p>
         <button type="button" class="button" data-close-dialog>Keep browsing</button>`
      : `<p class="stamp stamp--live">Order confirmed</p>
         <h2 id="receipt-title">Thank you, your order is placed</h2>
         <p>Order number <strong>#${escapeHtml(order.orderId)}</strong>${order.createdAt ? ` &middot; ${escapeHtml(new Date(order.createdAt).toLocaleString(config.locale))}` : ''}</p>
         <ul class="receipt-lines">${rows}</ul>
         <p class="receipt-total"><span>Total</span><strong>${money(total)}</strong></p>
         <button type="button" class="button" data-close-dialog>Keep browsing</button>`;

    els.receiptDialog.setAttribute('aria-labelledby', 'receipt-title');
    if (!els.receiptDialog.open) els.receiptDialog.showModal();
  }

  //toast

  function toast(text, type = 'info') {
    const item = document.createElement('p');
    item.className = `toast toast--${type}`;
    item.textContent = text;
    els.toasts.appendChild(item);
    setTimeout(() => item.classList.add('is-leaving'), 3200);
    setTimeout(() => item.remove(), 3700);
  }

  //init

  function init(appHandlers) {
    handlers = appHandlers;

    ['click', 'input'].forEach((type) => els.grid.addEventListener(type, onGridInteraction));
    els.status.addEventListener('click', (event) => {
      if (event.target.closest('[data-action="retry-load"]')) handlers.onRetryLoad();
    });

    els.cartButton.addEventListener('click', handlers.onOpenCart);
    els.cartDialog.addEventListener('click', (event) => {
      // Click on the dark backdrop (the dialog element itself) closes the drawer.
      if (event.target === els.cartDialog) els.cartDialog.close();
      else onCartInteraction(event);
    });
    els.receiptDialog.addEventListener('click', (event) => {
      if (event.target === els.receiptDialog || event.target.closest('[data-close-dialog]')) els.receiptDialog.close();
    });

    // Mobile menu
    els.menuToggle.addEventListener('click', () => {
      const open = els.menuToggle.getAttribute('aria-expanded') === 'true';
      els.menuToggle.setAttribute('aria-expanded', String(!open));
      els.nav.classList.toggle('is-open', !open);
    });
    els.nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        els.menuToggle.setAttribute('aria-expanded', 'false');
        els.nav.classList.remove('is-open');
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && els.nav.classList.contains('is-open')) {
        els.menuToggle.setAttribute('aria-expanded', 'false');
        els.nav.classList.remove('is-open');
        els.menuToggle.focus();
      }
    });

    document.getElementById('year').textContent = new Date().getFullYear();
    renderModeBanner();
    updateCartCount();
  }

  StockGuard.ui = {
    init,
    describeError,
    syncDemoToggle,
    showLoading,
    showLoadError,
    showEmpty,
    renderProducts,
    setCardMessage,
    setCardBusy,
    updateCartCount,
    renderCart,
    setCartState,
    openCart,
    closeCart,
    isCartOpen,
    showReceipt,
    toast
  };
})();
