/* ==========================================================================
   BRAMBLE & INK — store core (data, cart, wishlist, helpers)
   ========================================================================== */
window.BI = (function () {
  'use strict';

  const KEY = {
    cart: 'bi.cart.v1',
    wish: 'bi.wish.v1',
    promo: 'bi.promo.v1',
    user: 'bi.user.v1',
    recent: 'bi.recent.v1'
  };

  const state = {
    meta: null,
    products: [],
    byId: {},
    cart: [],
    wish: [],
    promo: null,
    user: null,
    recent: [],
    // checkout.mode: 'demo' → simulated order, 'stripe' → real Stripe Checkout.
    // "stripe" only means "use the real Stripe flow" — whether money actually
    // moves depends on which key the Worker holds (sk_test_ vs sk_live_).
    config: { checkout: { mode: 'demo', endpoint: '' } }
  };

  function normalizeConfig(raw) {
    const c = (raw && raw.checkout) || {};
    const wantsStripe = c.mode === 'stripe' || c.mode === 'live'; // 'live' kept as an alias
    const endpoint = typeof c.endpoint === 'string' ? c.endpoint.trim().replace(/\/+$/, '') : '';
    // 'stripe' without an endpoint would just error at the counter — fall back.
    return { checkout: { mode: wantsStripe && endpoint ? 'stripe' : 'demo', endpoint: endpoint } };
  }

  /* ---------- storage ---------- */
  function read(k, fallback) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : fallback;
    } catch (e) { return fallback; }
  }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ }
  }

  /* ---------- formatting ---------- */
  const money = n => '$' + (Math.round(n * 100) / 100).toFixed(2);

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function stars(rating, cls) {
    const full = Math.round(rating);
    let out = '<span class="stars ' + (cls || '') + '" aria-label="' + rating + ' out of 5">';
    for (let i = 0; i < 5; i++) {
      out += '<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';
    }
    return out + '</span>';
  }

  function slugify(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  /* ---------- data ---------- */
  function load() {
    return Promise.all([
      fetch('data/products.json', { cache: 'force-cache' }).then(r => r.json()),
      fetch('data/config.json', { cache: 'no-store' })
        .then(r => r.json())
        .catch(() => ({})) // a missing config must never break the store
    ]).then(([data, cfg]) => {
      state.meta = data.meta;
      state.products = data.products;
      state.config = normalizeConfig(cfg);
      state.byId = {};
      data.products.forEach(p => { state.byId[p.id] = p; });
      hydrate();
      return state;
    });
  }

  function hydrate() {
    state.cart = read(KEY.cart, []).filter(l => state.byId[l.id]);
    state.wish = read(KEY.wish, []).filter(id => state.byId[id]);
    state.promo = read(KEY.promo, null);
    state.user = read(KEY.user, null);
    state.recent = read(KEY.recent, []).filter(id => state.byId[id]);
  }

  const get = id => state.byId[String(id)] || null;

  /* ---------- pricing ---------- */
  function variantOf(p, size, color) {
    if (!p) return null;
    const vs = p.variants;
    if (color) {
      const v = vs.find(x => x.color === color && (size ? x.size === size : true));
      if (v) return v;
    }
    if (size) {
      const v = vs.find(x => x.size === size);
      if (v) return v;
    }
    return vs[0] || null;
  }

  function unitPrice(p, size, color) {
    const v = variantOf(p, size, color);
    return v ? v.price : (p ? p.priceMin : 0);
  }

  const lineKey = l => l.id + '|' + (l.size || '') + '|' + (l.color || '');

  /* ---------- cart ---------- */
  function addToCart(id, size, color, qty) {
    const p = get(id);
    if (!p) return null;
    qty = Math.max(1, parseInt(qty || 1, 10));
    const key = id + '|' + (size || '') + '|' + (color || '');
    const found = state.cart.find(l => lineKey(l) === key);
    if (found) found.qty = Math.min(99, found.qty + qty);
    else state.cart.push({ id: String(id), size: size || '', color: color || '', qty: qty });
    write(KEY.cart, state.cart);
    trackRecent(id);
    return p;
  }

  function setQty(key, qty) {
    qty = parseInt(qty, 10);
    const line = state.cart.find(l => lineKey(l) === key);
    if (!line) return;
    if (qty <= 0) removeLine(key);
    else { line.qty = Math.min(99, qty); write(KEY.cart, state.cart); }
  }

  function removeLine(key) {
    state.cart = state.cart.filter(l => lineKey(l) !== key);
    write(KEY.cart, state.cart);
  }

  function clearCart() {
    state.cart = [];
    state.promo = null;
    write(KEY.cart, state.cart);
    write(KEY.promo, null);
  }

  const cartCount = () => state.cart.reduce((n, l) => n + l.qty, 0);

  function cartLines() {
    return state.cart.map(l => {
      const p = get(l.id);
      const unit = p ? unitPrice(p, l.size, l.color) : 0;
      return { ...l, key: lineKey(l), product: p, unit: unit, total: unit * l.qty };
    });
  }

  const cartSubtotal = () => cartLines().reduce((n, l) => n + l.total, 0);

  function promoDiscount() {
    if (!state.promo) return 0;
    return cartSubtotal() * (state.promo.pct / 100);
  }

  function shippingCost() {
    const sub = cartSubtotal() - promoDiscount();
    if (sub <= 0) return 0;
    return sub >= state.meta.freeShipAt ? 0 : 6.95;
  }

  function cartTotal() {
    return Math.max(0, cartSubtotal() - promoDiscount()) + shippingCost();
  }

  function applyPromo(code) {
    const c = String(code || '').trim().toUpperCase();
    if (!c) return { ok: false, msg: 'Enter a code first.' };
    if (c === state.meta.promo.code) {
      state.promo = { code: c, pct: state.meta.promo.pct };
      write(KEY.promo, state.promo);
      return { ok: true, msg: c + ' applied — ' + state.meta.promo.pct + '% off.' };
    }
    return { ok: false, msg: 'That code is not valid.' };
  }

  function clearPromo() { state.promo = null; write(KEY.promo, null); }

  /* ---------- wishlist ---------- */
  function toggleWish(id) {
    id = String(id);
    const i = state.wish.indexOf(id);
    const on = i === -1;
    if (on) state.wish.push(id); else state.wish.splice(i, 1);
    write(KEY.wish, state.wish);
    return on;
  }
  const inWish = id => state.wish.indexOf(String(id)) !== -1;

  /* ---------- recently viewed ---------- */
  function trackRecent(id) {
    id = String(id);
    state.recent = [id].concat(state.recent.filter(x => x !== id)).slice(0, 8);
    write(KEY.recent, state.recent);
  }
  const recentProducts = () => state.recent.map(get).filter(Boolean);

  /* ---------- account (demo) ---------- */
  function signIn(name, email) {
    state.user = { name: name, email: email, since: new Date().toISOString() };
    write(KEY.user, state.user);
  }
  function signOut() { state.user = null; write(KEY.user, null); }

  /* ---------- misc selectors ---------- */
  const catName = slug => {
    const c = (state.meta.categories || []).find(x => x.slug === slug);
    return c ? c.name : '';
  };

  const MIN_PRICE = () => Math.floor((state.meta ? state.meta.priceMin : 0));

  return {
    state, load, get, money, esc, stars, slugify,
    isStripe: () => state.config.checkout.mode === 'stripe',
    endpoint: () => state.config.checkout.endpoint,
    variantOf, unitPrice,
    addToCart, setQty, removeLine, clearCart, cartCount, cartLines,
    cartSubtotal, promoDiscount, shippingCost, cartTotal,
    applyPromo, clearPromo,
    toggleWish, inWish,
    trackRecent, recentProducts,
    lineKey, signIn, signOut, catName
  };
})();
