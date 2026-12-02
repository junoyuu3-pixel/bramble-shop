/* BRAMBLE & INK — shared chrome, cart, wishlist, search, account */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

const ICONS = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 7h12l1.5 13h-15z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h11v10H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7" cy="17" r="2"/><circle cx="18" cy="17" r="2"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>'
};

const STATE = { cart: [], wishlist: [], user: null, discount: null };

try { STATE.cart = JSON.parse(localStorage.getItem('bramble-cart') || '[]'); } catch (e) { STATE.cart = []; }
try { STATE.wishlist = JSON.parse(localStorage.getItem('bramble-wish') || '[]'); } catch (e) { STATE.wishlist = []; }
try { STATE.user = JSON.parse(localStorage.getItem('bramble-user') || 'null'); } catch (e) { STATE.user = null; }
try { STATE.discount = JSON.parse(localStorage.getItem('bramble-discount') || 'null'); } catch (e) { STATE.discount = null; }

function saveState() {
  localStorage.setItem('bramble-cart', JSON.stringify(STATE.cart));
  localStorage.setItem('bramble-wish', JSON.stringify(STATE.wishlist));
  localStorage.setItem('bramble-user', JSON.stringify(STATE.user));
  localStorage.setItem('bramble-discount', JSON.stringify(STATE.discount));
}

/* ---------- shared UI ---------- */

function starsHTML(rating) {
  const full = Math.round(rating);
  return '\u2605'.repeat(full) + '\u2606'.repeat(5 - full);
}

function cardHTML(p) {
  const wished = STATE.wishlist.includes(p.id) ? 'active' : '';
  const badge = p.badge ? `<span class="badge ${p.badge === 'SALE' ? 'sale' : ''}">${p.badge}</span>` : '';
  const cmp = p.compareAt ? `<s>${money(p.compareAt)}</s>` : '';
  return `
    <a class="card" href="product.html?id=${p.id}">
      <div class="card-img">
        ${badge}
        <button class="wish-btn ${wished}" data-wish-id="${p.id}" aria-label="Wishlist">${ICONS.heart}</button>
        <img src="${p.imgs[0]}" alt="${p.name}" loading="lazy">
      </div>
      <div class="card-meta">
        <span class="card-cat">${p.cat}</span>
        <h3>${p.name}</h3>
        <div class="card-price">${money(p.price)}${cmp}</div>
        <div class="stars">${starsHTML(p.rating)}<span class="n">(${p.reviewCount})</span></div>
      </div>
    </a>`;
}

function renderChrome() {
  const headerRoot = $('[data-site-header]');
  const footerRoot = $('[data-site-footer]');
  const here = location.pathname.split('/').pop() || 'index.html';
  const link = (href, label) => `<a href="${href}" class="${here === href ? 'active' : ''}">${label}</a>`;

  if (headerRoot) {
    headerRoot.innerHTML = `
      <div class="announce">FREE US SHIPPING OVER $75 &nbsp;·&nbsp; SMALL-BATCH ART PRINTS &amp; GOODS &nbsp;·&nbsp; CODE <b>INK10</b> FOR 10% OFF</div>
      <header class="site-header">
        <nav class="container nav">
          <a class="brand" href="index.html">BRAMBLE <i>&amp;</i> INK</a>
          <div class="nav-links">
            ${link('collection.html', 'Shop')}
            ${link('collection.html?cat=Wall%20Art', 'Wall Art')}
            ${link('collection.html?cat=Home%20Living', 'Home Living')}
            ${link('collection.html?cat=Sale', 'Sale')}
            ${link('blogs.html', 'Journal')}
            ${link('about.html', 'About')}
            ${link('contact.html', 'Contact')}
          </div>
          <div class="nav-icons">
            <button class="icon-btn" data-open-search aria-label="Search">${ICONS.search}</button>
            <a class="icon-btn" href="wishlist.html" aria-label="Wishlist">${ICONS.heart}<span class="count" data-wish-count>0</span></a>
            <button class="icon-btn" data-open-account aria-label="Account">${ICONS.user}</button>
            <button class="icon-btn" data-open-cart aria-label="Bag">${ICONS.bag}<span class="count" data-cart-count>0</span></button>
          </div>
        </nav>
      </header>`;
  }

  if (footerRoot) {
    footerRoot.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div class="footer-brand">
            <a class="brand" href="index.html">BRAMBLE <i>&amp;</i> INK</a>
            <p>Small-batch art prints, ceramics and textiles for everyday living. Painted in the studio, packed with care.</p>
            <div class="footer-social">
              <a href="#" aria-label="Instagram">IG</a>
              <a href="#" aria-label="Pinterest">PT</a>
              <a href="#" aria-label="Facebook">FB</a>
            </div>
          </div>
          <div class="footer-col">
            <h4>Shop</h4>
            <a href="collection.html">All products</a>
            <a href="collection.html?cat=Wall%20Art">Wall Art</a>
            <a href="collection.html?cat=Drinkware">Drinkware</a>
            <a href="collection.html?cat=Wearable%20Art">Wearable Art</a>
            <a href="collection.html?cat=Home%20Living">Home Living</a>
          </div>
          <div class="footer-col">
            <h4>Help</h4>
            <a href="faq.html">FAQ</a>
            <a href="shipping-policy.html">Shipping</a>
            <a href="refund-policy.html">Returns &amp; Refunds</a>
            <a href="contact.html">Contact us</a>
            <a href="blogs.html">Journal</a>
          </div>
          <div class="footer-col">
            <h4>Merchant</h4>
            <div class="merchant-block">
              <strong>KUNGANG DIGITAL TECHNOLOGY CO., LIMITED</strong><br>
              RM 1905 NAM WO HONG BLDG, 148 WING LOK ST,<br>
              SHEUNG WAN, HONG KONG<br>
              info@kungangdigital.com
            </div>
            <div class="pay-badges">
              <span class="pay-badge visa">Visa</span>
              <span class="pay-badge mc">MasterCard</span>
              <span class="pay-badge">PayPal</span>
              <span class="pay-badge">Apple&nbsp;Pay</span>
            </div>
          </div>
        </div>
        <div class="container footer-bottom">
          <span>© 2026 BRAMBLE &amp; INK. All rights reserved.</span>
          <span>Demo storefront · Checkout disabled</span>
        </div>
      </footer>`;
  }

  document.body.insertAdjacentHTML('beforeend', `
    <div class="cart-overlay" data-cart-overlay></div>
    <aside class="cart-drawer" data-cart-drawer>
      <div class="cart-head">
        <h3>Your Bag (<span data-cart-count>0</span>)</h3>
        <button class="cart-close" data-close-cart>✕</button>
      </div>
      <div class="cart-body" data-cart-body></div>
      <div class="cart-foot" data-cart-foot></div>
    </aside>

    <div class="search-overlay" data-search-overlay>
      <button class="search-close" data-close-search>✕</button>
      <div class="search-inner">
        <input class="search-input" data-search-input placeholder="Search prints, mugs, textiles…" autocomplete="off">
        <div class="search-results" data-search-results></div>
        <p class="search-hint">Try: canvas, mug, linen, holiday</p>
      </div>
    </div>

    <div class="modal-overlay" data-account-overlay>
      <div class="modal" style="position:relative">
        <button class="modal-close" data-close-account>✕</button>
        <div data-account-body></div>
      </div>
    </div>

    <div class="toast" data-toast></div>
  `);
}

/* ---------- cart ---------- */

function cartCount() { return STATE.cart.reduce((n, i) => n + i.qty, 0); }
function cartSubtotal() { return STATE.cart.reduce((n, i) => n + i.qty * byId(i.id).price, 0); }
function cartDiscount() { return STATE.discount ? cartSubtotal() * 0.10 : 0; }
function cartTotal() { return cartSubtotal() - cartDiscount(); }
function cartShipping() { return cartSubtotal() >= 75 || cartSubtotal() === 0 ? 0 : 8; }

function addToCart(id, size, qty) {
  const found = STATE.cart.find(i => i.id === id && i.size === size);
  if (found) found.qty += qty; else STATE.cart.push({ id, size, qty });
  saveState();
  renderCart();
  openCart();
  toast('Added to bag');
}

function changeQty(key, delta) {
  const item = STATE.cart.find(i => i.id + '|' + i.size === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) STATE.cart = STATE.cart.filter(i => !(i.id + '|' + i.size === key));
  saveState();
  renderCart();
}

function removeItem(key) {
  STATE.cart = STATE.cart.filter(i => !(i.id + '|' + i.size === key));
  saveState();
  renderCart();
}

function renderCart() {
  $$('[data-cart-count]').forEach(el => el.textContent = cartCount());
  $$('[data-wish-count]').forEach(el => el.textContent = STATE.wishlist.length);

  const body = $('[data-cart-body]');
  const foot = $('[data-cart-foot]');
  if (!body) return;

  if (STATE.cart.length === 0) {
    body.innerHTML = '<div class="cart-empty">Your bag is empty.<br>Good things are waiting.</div>';
    foot.innerHTML = '';
    return;
  }

  body.innerHTML = STATE.cart.map(item => {
    const p = byId(item.id);
    const key = item.id + '|' + item.size;
    return `
      <div class="cart-item">
        <img src="${p.imgs[0]}" alt="">
        <div>
          <div class="cart-item-name">${p.name}</div>
          <div class="cart-item-meta">${item.size} · ${money(p.price)}</div>
          <div class="cart-item-qty">
            <button data-cart-minus="${key}">−</button>
            <span>${item.qty}</span>
            <button data-cart-plus="${key}">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-cart-remove="${key}">Remove</button>
      </div>`;
  }).join('');

  const disc = cartDiscount();
  foot.innerHTML = `
    <div class="discount-row">
      <input data-discount-input placeholder="Discount code" value="${STATE.discount ? STATE.discount.code : ''}">
      <button data-apply-discount>${STATE.discount ? 'Remove' : 'Apply'}</button>
    </div>
    <div class="cart-subtotal"><span>Subtotal</span><span>${money(cartSubtotal())}</span></div>
    ${disc > 0 ? `<div class="cart-subtotal discount"><span>Discount (10%)</span><span>−${money(disc)}</span></div>` : ''}
    <div class="cart-ship">${cartShipping() === 0 ? 'Free shipping applied' : 'Shipping calculated at checkout'}</div>
    <a class="btn-checkout" href="checkout.html" style="display:block;text-align:center;text-decoration:none;">Proceed to Checkout</a>
    <div class="cart-disabled-note">Demo store · no payment is collected</div>`;

  body.querySelectorAll('[data-cart-minus]').forEach(b => b.addEventListener('click', () => changeQty(b.dataset.cartMinus, -1)));
  body.querySelectorAll('[data-cart-plus]').forEach(b => b.addEventListener('click', () => changeQty(b.dataset.cartPlus, 1)));
  body.querySelectorAll('[data-cart-remove]').forEach(b => b.addEventListener('click', () => removeItem(b.dataset.cartRemove)));
  const input = $('[data-discount-input]');
  const apply = $('[data-apply-discount]');
  if (input && apply) {
    apply.addEventListener('click', () => {
      if (STATE.discount) {
        STATE.discount = null;
        saveState();
        renderCart();
        toast('Discount removed');
        return;
      }
      if (input.value.trim().toUpperCase() === 'INK10') {
        STATE.discount = { code: 'INK10' };
        saveState();
        renderCart();
        toast('10% off applied');
      } else {
        toast('Invalid code — try INK10');
      }
    });
  }
}

function openCart() {
  $('[data-cart-drawer]').classList.add('open');
  $('[data-cart-overlay]').classList.add('open');
}
function closeCart() {
  $('[data-cart-drawer]').classList.remove('open');
  $('[data-cart-overlay]').classList.remove('open');
}

/* ---------- wishlist ---------- */

function toggleWish(id) {
  const i = STATE.wishlist.indexOf(id);
  if (i >= 0) {
    STATE.wishlist.splice(i, 1);
    toast('Removed from wishlist');
  } else {
    STATE.wishlist.push(id);
    toast('Saved to wishlist');
  }
  saveState();
  renderCart();
  document.querySelectorAll('[data-wish-id="' + id + '"]').forEach(btn => btn.classList.toggle('active', STATE.wishlist.includes(id)));
}

/* ---------- search ---------- */

function openSearch() {
  $('[data-search-overlay]').classList.add('open');
  setTimeout(() => $('[data-search-input]').focus(), 50);
}
function closeSearch() { $('[data-search-overlay]').classList.remove('open'); }

function renderSearch(q) {
  const box = $('[data-search-results]');
  const term = q.trim().toLowerCase();
  if (!term) { box.innerHTML = ''; return; }
  const hits = PRODUCTS.filter(p =>
    (p.name + ' ' + p.cat + ' ' + p.sizes.join(' ')).toLowerCase().includes(term)
  ).slice(0, 6);
  box.innerHTML = hits.map(p => `
    <a class="search-result" href="product.html?id=${p.id}">
      <img src="${p.imgs[0]}" alt="">
      <div><b>${p.name}</b><br><span>${p.cat} · ${money(p.price)}</span></div>
    </a>`).join('') || '<p class="search-hint">No matches — try “canvas” or “mug”.</p>';
}

/* ---------- account ---------- */

function openAccount() {
  const box = $('[data-account-body]');
  if (STATE.user) {
    box.innerHTML = `
      <h3>Your account</h3>
      <p class="modal-sub">Signed in as ${STATE.user.email} (demo — stored in your browser)</p>
      <button class="btn btn-dark" data-account-signout>Sign out</button>`;
    $('[data-account-signout]').addEventListener('click', () => {
      STATE.user = null;
      saveState();
      updateAccountIcon();
      closeAccount();
      toast('Signed out');
    });
  } else {
    box.innerHTML = `
      <h3>Welcome to Bramble &amp; Ink</h3>
      <p class="modal-sub">Sign in or create an account (demo — no real account is created)</p>
      <form data-account-form>
        <div class="field"><label>Email</label><input type="email" required placeholder="you@example.com"></div>
        <div class="field"><label>Password</label><input type="password" required minlength="4" placeholder="At least 4 characters"></div>
        <button class="btn btn-dark" type="submit">Continue</button>
      </form>`;
    $('[data-account-form]').addEventListener('submit', e => {
      e.preventDefault();
      const email = e.target.querySelector('input[type=email]').value.trim();
      STATE.user = { email };
      saveState();
      updateAccountIcon();
      closeAccount();
      toast('Welcome, demo account created');
    });
  }
  $('[data-account-overlay]').classList.add('open');
}
function closeAccount() { $('[data-account-overlay]').classList.remove('open'); }

function updateAccountIcon() {
  const btn = $('[data-open-account]');
  if (btn) btn.title = STATE.user ? 'Signed in as ' + STATE.user.email : 'Account';
}

/* ---------- misc ---------- */

let toastTimer;
function toast(msg) {
  const el = $('[data-toast]');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

function initChrome() {
  renderChrome();
  renderCart();
  updateAccountIcon();

  $$('[data-open-cart]').forEach(b => b.addEventListener('click', () => { openCart(); }));
  $$('[data-close-cart]').forEach(b => b.addEventListener('click', closeCart));
  $('[data-cart-overlay]').addEventListener('click', closeCart);

  $('[data-open-search]').addEventListener('click', openSearch);
  $('[data-close-search]').addEventListener('click', closeSearch);
  $('[data-search-input]').addEventListener('input', e => renderSearch(e.target.value));

  $('[data-open-account]').addEventListener('click', openAccount);
  $('[data-close-account]').addEventListener('click', closeAccount);
  $('[data-account-overlay]').addEventListener('click', e => { if (e.target === e.currentTarget) closeAccount(); });

  document.addEventListener('click', e => {
    const w = e.target.closest('[data-wish-id]');
    if (w) {
      e.preventDefault();
      e.stopPropagation();
      toggleWish(w.dataset.wishId);
    }
  });
}
