/* ==========================================================================
   BRAMBLE & INK — shell components (header, footer, cart, search, cards)
   ========================================================================== */
(function () {
  'use strict';

  const M = BI.money, E = BI.esc;

  /* ---------------------------------------------------------------- icons */
  const I = {
    bag: '<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-9.4A3.6 3.6 0 0112 8a3.6 3.6 0 017 2.6C19 15.4 12 20 12 20z"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
    user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c0-3.5 3.1-5.5 7-5.5s7 2 7 5.5"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>',
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.2-3 7.4-7 9-4-1.6-7-4.8-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M20 4C10 4 5 9 5 16c0 2 1 4 1 4s2-8 11-11c-6 4-9 8-10 14"/></svg>'
  };
  window.BI_ICON = I;

  const NAV = [
    { label: 'Shop', href: 'shop.html', mega: true },
    { label: 'Collections', href: 'shop.html' },
    { label: 'Journal', href: 'blog.html' },
    { label: 'About', href: 'about.html' }
  ];

  /* ---------------------------------------------------------------- header */
  function megaPanel() {
    const cats = BI.state.meta ? BI.state.meta.categories : [];
    const links = cats.map(c =>
      `<li><a href="shop.html?cat=${c.slug}">${E(c.name)} <span class="muted" style="font-size:11px">(${c.count})</span></a></li>`
    ).join('');
    return `
      <div class="mega">
        <div>
          <h6>By category</h6>
          <ul>${links}</ul>
        </div>
        <div>
          <h6>Curated</h6>
          <ul>
            <li><a href="shop.html?tag=new">New arrivals</a></li>
            <li><a href="shop.html?tag=bestseller">Bestsellers</a></li>
            <li><a href="shop.html?tag=sale">On sale</a></li>
            <li><a href="shop.html?cat=wall-art">Wall art</a></li>
            <li><a href="shop.html?cat=mugs-drinkware">Mugs &amp; drinkware</a></li>
            <li><a href="shop.html">Everything</a></li>
          </ul>
        </div>
        <div class="promo">
          <a href="shop.html?cat=wall-art">
            <img src="assets/img/card/001.jpg" alt="Framed canvas" loading="lazy">
            <span>The autumn series &rarr;</span>
          </a>
        </div>
      </div>`;
  }

  function headerHtml(active) {
    const nav = NAV.map(n => {
      const isActive = (n.label === 'Shop' && ['shop', 'product'].includes(active))
        || (n.label === 'Journal' && ['blog', 'blog-post'].includes(active))
        || (n.label === 'About' && active === 'about');
      return `<li><a href="${n.href}"${isActive ? ' aria-current="page"' : ''}>${n.label}</a>${n.mega ? megaPanel() : ''}</li>`;
    }).join('');

    return `
    <div class="announce">Complimentary US shipping over $75 &nbsp;·&nbsp; Printed and framed to order</div>
    <header class="site-header">
      <div class="hdr">
        <div class="hdr-left">
          <button class="burger icon-btn" data-open-mnav aria-label="Open menu">${I.menu}</button>
          <nav aria-label="Main"><ul class="nav">${nav}</ul></nav>
        </div>
        <a class="brand" href="index.html">Bramble <i>&amp;</i> Ink</a>
        <div class="hdr-right">
          <button class="icon-btn" data-open-search aria-label="Search">${I.search}</button>
          <button class="icon-btn" data-open-account aria-label="Account">${I.user}</button>
          <a class="icon-btn" href="wishlist.html" aria-label="Wishlist">${I.heart}<span class="count-badge" data-wish-count data-zero="1">0</span></a>
          <button class="icon-btn" data-open-cart aria-label="Basket">${I.bag}<span class="count-badge" data-cart-count data-zero="1">0</span></button>
        </div>
      </div>
    </header>`;
  }

  function mobileNavHtml() {
    const cats = BI.state.meta ? BI.state.meta.categories : [];
    return `
    <div class="mnav" id="mnav" aria-hidden="true">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <span class="kicker">Menu</span>
        <button class="icon-btn" data-close-mnav aria-label="Close">${I.close}</button>
      </div>
      <a href="shop.html">Shop all</a>
      <div class="mnav-sub">
        ${cats.map(c => `<a href="shop.html?cat=${c.slug}">${E(c.name)}</a>`).join('')}
      </div>
      <a href="blog.html">Journal</a>
      <a href="about.html">About</a>
      <a href="contact.html">Contact</a>
      <a href="faq.html">FAQ</a>
      <a href="wishlist.html">Wishlist</a>
      <div style="margin-top:auto;padding-top:26px;display:grid;gap:10px">
        <a class="btn btn-dark btn-block" href="shop.html">Shop the collection</a>
        <p class="muted" style="font-size:12px">info@kungangdigital.com</p>
      </div>
    </div>`;
  }

  /* ---------------------------------------------------------------- footer */
  function footerHtml() {
    return `
    <footer class="site-footer">
      <div class="container footer-top">
        <div class="footer-brand">
          <div class="brand">Bramble <i>&amp;</i> Ink</div>
          <p>Small-batch art prints, ceramics and textiles. Painted in the studio, printed to order, and made to be lived with.</p>
          <div class="foot-legal">
            <b>Merchant of record</b>
            KUNGANG DIGITAL TECHNOLOGY CO., LIMITED<br>
            RM 1905 NAM WO HONG BLDG, 148 WING LOK ST,<br>
            SHEUNG WAN, HONG KONG<br>
            <a href="mailto:info@kungangdigital.com">info@kungangdigital.com</a>
          </div>
        </div>
        <div class="foot-col">
          <h6>Shop</h6>
          <ul>
            <li><a href="shop.html">All products</a></li>
            <li><a href="shop.html?cat=wall-art">Wall art</a></li>
            <li><a href="shop.html?cat=home-living">Home living</a></li>
            <li><a href="shop.html?cat=mugs-drinkware">Mugs &amp; drinkware</a></li>
            <li><a href="shop.html?cat=wearable-art">Wearable art</a></li>
            <li><a href="shop.html?tag=sale">Sale</a></li>
          </ul>
        </div>
        <div class="foot-col">
          <h6>Help</h6>
          <ul>
            <li><a href="faq.html">FAQ</a></li>
            <li><a href="shipping.html">Shipping</a></li>
            <li><a href="returns.html">Returns &amp; refunds</a></li>
            <li><a href="contact.html">Contact us</a></li>
            <li><a href="wishlist.html">Wishlist</a></li>
          </ul>
        </div>
        <div class="foot-col">
          <h6>Studio</h6>
          <ul>
            <li><a href="about.html">About</a></li>
            <li><a href="blog.html">Journal</a></li>
            <li><a href="privacy.html">Privacy policy</a></li>
            <li><a href="shipping.html">Trade &amp; wholesale</a></li>
          </ul>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>&copy; <span data-year>2026</span> Bramble &amp; Ink · KUNGANG DIGITAL TECHNOLOGY CO., LIMITED</span>
        <div class="pay-icons">
          <span>VISA</span><span>MASTERCARD</span><span>AMEX</span><span>PAYPAL</span><span>APPLE PAY</span><span>G PAY</span><span>SHOP PAY</span>
        </div>
        <span class="credit">Artwork &amp; imagery &copy; JRStudio — demo build, not for commercial resale.</span>
      </div>
    </footer>`;
  }

  /* ---------------------------------------------------------------- cart drawer */
  function cartDrawerHtml() {
    return `
    <div class="scrim" data-close-cart></div>
    <aside class="drawer" id="cartDrawer" aria-label="Shopping basket" aria-hidden="true">
      <div class="drawer-head">
        <h3>Your basket <span class="muted" style="font-size:13px" data-cart-total-count></span></h3>
        <button class="icon-btn" data-close-cart aria-label="Close basket">${I.close}</button>
      </div>
      <div class="freeship" data-freeship></div>
      <div class="drawer-body" data-cart-body></div>
      <div class="drawer-foot" data-cart-foot></div>
    </aside>`;
  }

  function renderCart() {
    const lines = BI.cartLines();
    const body = document.querySelector('[data-cart-body]');
    const foot = document.querySelector('[data-cart-foot]');
    const fs = document.querySelector('[data-freeship]');
    if (!body) return;

    if (!lines.length) {
      body.innerHTML = `
        <div class="empty" style="padding:60px 10px">
          <p class="kicker">Nothing here yet</p>
          <h3 style="margin:10px 0 8px">Your basket is empty</h3>
          <p class="muted" style="font-size:14px">Pieces are made to order, so nothing sits waiting.</p>
          <a class="btn btn-dark mt-m" href="shop.html">Browse the collection</a>
        </div>`;
      foot.innerHTML = '';
      fs.innerHTML = '';
    } else {
      body.innerHTML = lines.map(l => {
        const p = l.product;
        const v = [l.size, l.color].filter(Boolean).join(' · ');
        return `
        <div class="citem">
          <a href="product.html?id=${p.id}"><img src="assets/img/card/${p.id}.jpg" alt="${E(p.name)}" loading="lazy"></a>
          <div>
            <a href="product.html?id=${p.id}" class="n">${E(p.name)}</a>
            ${v ? `<div class="v">${E(v)}</div>` : ''}
            <div class="row2">
              <div class="qty" data-key="${l.key}">
                <button data-cart-dec aria-label="Less">−</button>
                <input value="${l.qty}" data-cart-qty inputmode="numeric" aria-label="Quantity">
                <button data-cart-inc aria-label="More">+</button>
              </div>
              <strong style="font-size:13.5px">${M(l.total)}</strong>
            </div>
            <button class="rm" data-cart-remove="${l.key}">Remove</button>
          </div>
        </div>`;
      }).join('');

      const sub = BI.cartSubtotal();
      const disc = BI.promoDiscount();
      const ship = BI.shippingCost();
      const need = Math.max(0, BI.state.meta.freeShipAt - (sub - disc));
      fs.innerHTML = need > 0
        ? `You are <b>${M(need)}</b> from complimentary shipping
           <div class="bar"><i style="width:${Math.min(100, ((sub - disc) / BI.state.meta.freeShipAt) * 100)}%"></i></div>`
        : `Complimentary shipping unlocked <div class="bar"><i style="width:100%"></i></div>`;

      foot.innerHTML = `
        <div class="totals">
          <div class="r"><span>Subtotal</span><span>${M(sub)}</span></div>
          ${disc ? `<div class="r"><span>Discount (${E(BI.state.promo.code)})</span><span class="free">−${M(disc)}</span></div>` : ''}
          <div class="r"><span>Shipping</span><span>${ship ? M(ship) : 'Free'}</span></div>
          <div class="r big"><span>Total</span><span>${M(BI.cartTotal())}</span></div>
        </div>
        ${BI.state.promo ? '' : `
        <div class="promo">
          <input class="input" placeholder="Discount code" data-promo-input>
          <button class="btn btn-ghost" data-promo-apply>Apply</button>
        </div>`}
        <a class="btn btn-dark btn-block" href="checkout.html">Checkout</a>
        <button class="btn btn-ghost btn-block" style="margin-top:8px" data-close-cart>Continue shopping</button>
        <p class="muted" style="font-size:11.5px;text-align:center;margin-top:12px">Demo checkout · no payment is taken</p>`;
    }
    syncBadges();
  }

  function syncBadges() {
    const c = BI.cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(el => {
      el.textContent = c; el.classList.toggle('on', c > 0); el.dataset.zero = c ? '0' : '1';
    });
    document.querySelectorAll('[data-wish-count]').forEach(el => {
      const n = BI.state.wish.length;
      el.textContent = n; el.classList.toggle('on', n > 0); el.dataset.zero = n ? '0' : '1';
    });
    document.querySelectorAll('[data-cart-total-count]').forEach(el => {
      el.textContent = c ? '(' + c + ')' : '';
    });
  }

  const openCart = () => {
    document.querySelector('.scrim').classList.add('open');
    document.getElementById('cartDrawer').classList.add('open');
    document.getElementById('cartDrawer').setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    renderCart();
  };
  const closeCart = () => {
    document.querySelector('.scrim').classList.remove('open');
    const d = document.getElementById('cartDrawer');
    if (d) { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); }
    document.body.classList.remove('no-scroll');
  };

  /* ---------------------------------------------------------------- search */
  function searchHtml() {
    return `
    <div class="search-overlay" id="searchOverlay">
      <div class="search-panel">
        <div class="search-form">
          <input type="search" placeholder="Search the collection…" data-search-input autocomplete="off" aria-label="Search products">
          <button class="icon-btn" data-close-search aria-label="Close search">${I.close}</button>
        </div>
        <div class="search-meta">
          <span>Popular:</span>
          <button class="pill" data-search-chip="peony">Peony</button>
          <button class="pill" data-search-chip="eagle">Eagle</button>
          <button class="pill" data-search-chip="pepper">Peppers</button>
          <button class="pill" data-search-chip="autumn">Autumn</button>
          <button class="pill" data-search-chip="mug">Mug</button>
        </div>
        <div class="search-results" data-search-results></div>
      </div>
    </div>`;
  }

  function runSearch(q) {
    const box = document.querySelector('[data-search-results]');
    if (!box) return;
    q = (q || '').trim().toLowerCase();
    if (q.length < 2) { box.innerHTML = ''; return; }
    const hits = BI.state.products
      .filter(p => (p.name + ' ' + p.title + ' ' + p.category + ' ' + p.type).toLowerCase().includes(q))
      .slice(0, 8);
    box.innerHTML = hits.length
      ? hits.map(p => `
        <a class="search-hit" href="product.html?id=${p.id}">
          <img src="assets/img/card/${p.id}.jpg" alt="" loading="lazy">
          <span class="t">${E(p.name)}</span>
          <span class="c">${E(p.category)}</span>
        </a>`).join('')
      : `<p class="muted" style="padding:18px 8px">No pieces match “${E(q)}”. Try a colour or a subject.</p>`;
  }

  const openSearch = () => {
    document.getElementById('searchOverlay').classList.add('open');
    document.body.classList.add('no-scroll');
    setTimeout(() => { const i = document.querySelector('[data-search-input]'); if (i) i.focus(); }, 60);
  };
  const closeSearch = () => {
    document.getElementById('searchOverlay').classList.remove('open');
    document.body.classList.remove('no-scroll');
  };

  /* ---------------------------------------------------------------- account */
  function accountHtml() {
    return `
    <div class="scrim" id="acctScrim" data-close-account></div>
    <div class="mnav" id="acctModal" style="width:min(420px,92vw);justify-content:center;padding:34px 30px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span class="kicker">Members</span>
        <button class="icon-btn" data-close-account aria-label="Close">${I.close}</button>
      </div>
      <h3 style="font-size:26px;margin-bottom:8px">Sign in</h3>
      <p class="muted" style="font-size:13.5px;margin-bottom:22px">Members get early access to new drops and 10% off the first order.</p>
      <form data-acct-form style="display:grid;gap:12px">
        <div class="field"><label for="acct-name">Name</label><input class="input" id="acct-name" name="name" required></div>
        <div class="field"><label for="acct-email">Email</label><input class="input" id="acct-email" name="email" type="email" required></div>
        <button class="btn btn-dark btn-block" type="submit">Continue</button>
        <p class="muted" style="font-size:11.5px;text-align:center">Demo account — nothing is created or stored on a server.</p>
      </form>
    </div>`;
  }

  const openAccount = () => {
    document.getElementById('acctScrim').classList.add('open');
    document.getElementById('acctModal').classList.add('open');
  };
  const closeAccount = () => {
    document.getElementById('acctScrim').classList.remove('open');
    document.getElementById('acctModal').classList.remove('open');
  };

  /* ---------------------------------------------------------------- mobile nav */
  function openMnav() {
    const m = document.getElementById('mnav');
    if (m) { m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); }
    const s = document.querySelector('.scrim');
    if (s) s.classList.add('open');
    document.body.classList.add('no-scroll');
  }
  function closeMnav() {
    const m = document.getElementById('mnav');
    if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
    const cart = document.getElementById('cartDrawer');
    const s = document.querySelector('.scrim');
    if (s && !(cart && cart.classList.contains('open'))) s.classList.remove('open');
    if (!(cart && cart.classList.contains('open'))) document.body.classList.remove('no-scroll');
  }

  /* ---------------------------------------------------------------- toast */
  function toast(msg, type) {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'err' ? ' err' : '');
    el.innerHTML = (type === 'err' ? I.close : I.check) + '<span>' + E(msg) + '</span>';
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .4s'; }, 2600);
    setTimeout(() => el.remove(), 3100);
  }

  /* ---------------------------------------------------------------- product card */
  function productCard(p, opts) {
    opts = opts || {};
    const tag = p.onSale ? '<span class="card-tag sale">Sale</span>'
      : p.isNew ? '<span class="card-tag new">New</span>'
        : p.bestseller ? '<span class="card-tag">Bestseller</span>' : '';
    const price = p.onSale && p.compareAt
      ? `<span class="was">${M(p.compareAt)}</span><span class="now">${M(p.priceMin)}</span>`
      : `<span>From ${M(p.priceMin)}</span>`;
    const wished = BI.inWish(p.id) ? ' on' : '';

    return `
    <article class="card" data-card="${p.id}">
      <div class="card-media">
        <a class="card-media-link" href="product.html?id=${p.id}" aria-label="${E(p.name)}">
          <img class="img-a" src="assets/img/card/${p.id}.jpg" alt="${E(p.name)}" loading="lazy" width="700" height="700">
          <img class="img-b" src="assets/img/p/${p.id}/2.jpg" alt="" loading="lazy" aria-hidden="true">
        </a>
        ${tag}
        <button class="card-wish${wished}" data-wish="${p.id}" aria-label="Save ${E(p.name)}" aria-pressed="${wished ? 'true' : 'false'}">
          ${I.heart}
        </button>
        ${opts.quick === false ? '' : `<button class="card-quick" data-quick-add="${p.id}">Quick add — ${M(p.priceMin)}</button>`}
      </div>
      <div class="card-body">
        <span class="card-cat">${E(p.category)}</span>
        <a class="card-name" href="product.html?id=${p.id}">${E(p.name)}</a>
        <div class="card-price">${price}</div>
        <div class="card-rate">${BI.stars(p.rating)}<span>${p.rating} · ${p.reviews}</span></div>
      </div>
    </article>`;
  }

  /* ---------------------------------------------------------------- mount */
  function mount(activePage) {
    const hdr = document.querySelector('[data-site-header]');
    if (hdr) hdr.outerHTML = headerHtml(activePage);
    const ftr = document.querySelector('[data-site-footer]');
    if (ftr) ftr.outerHTML = footerHtml();
    document.body.insertAdjacentHTML('beforeend', mobileNavHtml() + cartDrawerHtml() + searchHtml() + accountHtml());
    document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
    renderCart();
    syncBadges();
    revealOnScroll();
    wireScroll();

    if (BI.state.user) {
      const b = document.querySelector('[data-open-account]');
      if (b) b.title = 'Signed in as ' + BI.state.user.name;
    }
  }

  /* ---------------------------------------------------------------- interactions */
  function wireScroll() {
    const hdr = document.querySelector('.site-header');
    if (!hdr) return;
    const onScroll = () => hdr.classList.toggle('is-stuck', window.scrollY > 6);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function revealOnScroll() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(e => io.observe(e));
  }
  window.BI_reveal = revealOnScroll;

  /* global delegated handlers */
  document.addEventListener('click', function (ev) {
    const t = ev.target;

    if (t.id === 'searchOverlay') { closeSearch(); return; }
    if (t.closest('[data-open-cart]')) { ev.preventDefault(); openCart(); return; }
    if (t.closest('[data-close-cart]')) { ev.preventDefault(); closeCart(); closeMnav(); return; }
    if (t.closest('[data-open-search]')) { ev.preventDefault(); openSearch(); return; }
    if (t.closest('[data-close-search]')) { ev.preventDefault(); closeSearch(); return; }
    if (t.closest('[data-open-account]')) {
      ev.preventDefault();
      if (BI.state.user) {
        const out = confirm('Signed in as ' + BI.state.user.name + '.\n\nSign out?');
        if (out) { BI.signOut(); toast('Signed out.'); location.reload(); }
        return;
      }
      openAccount(); return;
    }
    if (t.closest('[data-close-account]')) { ev.preventDefault(); closeAccount(); return; }
    if (t.closest('[data-open-mnav]')) { openMnav(); return; }
    if (t.closest('[data-close-mnav]')) { closeMnav(); return; }

    const chip = t.closest('[data-search-chip]');
    if (chip) {
      const q = chip.dataset.searchChip;
      const input = document.querySelector('[data-search-input]');
      input.value = q; runSearch(q); input.focus();
      return;
    }

    const wishBtn = t.closest('[data-wish]');
    if (wishBtn) {
      ev.preventDefault();
      const id = wishBtn.dataset.wish;
      const on = BI.toggleWish(id);
      wishBtn.classList.toggle('on', on);
      wishBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      syncBadges();
      const p = BI.get(id);
      toast(on ? (p ? p.name.slice(0, 40) + ' saved to wishlist' : 'Saved to wishlist') : 'Removed from wishlist');
      return;
    }

    const quick = t.closest('[data-quick-add]');
    if (quick) {
      ev.preventDefault();
      const p = BI.get(quick.dataset.quickAdd);
      if (!p) return;
      BI.addToCart(p.id, p.sizes[0] || '', p.colors[0] || '', 1);
      renderCart(); syncBadges(); openCart();
      return;
    }

    if (t.closest('[data-cart-inc]') || t.closest('[data-cart-dec]')) {
      const box = t.closest('.qty');
      const line = BI.state.cart.find(l => BI.lineKey(l) === box.dataset.key);
      if (line) {
        BI.setQty(box.dataset.key, line.qty + (t.closest('[data-cart-inc]') ? 1 : -1));
        renderCart();
      }
      return;
    }
    const rm = t.closest('[data-cart-remove]');
    if (rm) { BI.removeLine(rm.dataset.cartRemove); renderCart(); return; }

    const apply = t.closest('[data-promo-apply]');
    if (apply) {
      const input = document.querySelector('[data-promo-input]');
      const r = BI.applyPromo(input ? input.value : '');
      toast(r.msg, r.ok ? '' : 'err');
      renderCart();
      if (window.BI_onCartChange) window.BI_onCartChange();
      return;
    }
  });

  document.addEventListener('change', function (ev) {
    const q = ev.target.closest('[data-cart-qty]');
    if (q) {
      const key = q.closest('.qty').dataset.key;
      BI.setQty(key, q.value);
      renderCart();
    }
  });

  document.addEventListener('input', function (ev) {
    if (ev.target.matches('[data-search-input]')) runSearch(ev.target.value);
  });

  document.addEventListener('submit', function (ev) {
    const f = ev.target.closest('[data-acct-form]');
    if (f) {
      ev.preventDefault();
      const fd = new FormData(f);
      BI.signIn(fd.get('name') || 'Member', fd.get('email') || '');
      closeAccount();
      toast('Welcome, ' + BI.state.user.name + '.');
      const b = document.querySelector('[data-open-account]');
      if (b) b.title = 'Signed in as ' + BI.state.user.name;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      closeCart(); closeSearch(); closeAccount(); closeMnav();
      document.body.classList.remove('no-scroll');
    }
  });

  window.BI_UI = {
    mount, toast, renderCart, syncBadges, productCard,
    openCart, closeCart, openSearch, closeSearch, openAccount, closeAccount,
    openMnav, closeMnav,
    reveal: revealOnScroll
  };
})();
