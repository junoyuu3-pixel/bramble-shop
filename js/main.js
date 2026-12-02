/* BRAMBLE & INK — page initialisers */

function blogCardHTML(b) {
  return `
    <a class="blog-card" href="blog-post.html?id=${b.id}">
      <img src="${b.img}" alt="">
      <div class="blog-card-body">
        <span class="blog-date">${b.date}</span>
        <h3>${b.title}</h3>
        <p>${b.excerpt}</p>
      </div>
    </a>`;
}

function initHome() {
  const bestSlot = $('[data-slot="bestsellers"]');
  if (bestSlot) {
    const best = [...PRODUCTS].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);
    bestSlot.innerHTML = best.map(cardHTML).join('');
  }
  const newSlot = $('[data-slot="newarrivals"]');
  if (newSlot) {
    const fresh = PRODUCTS.filter(p => p.badge === 'NEW').slice(0, 4);
    newSlot.innerHTML = fresh.map(cardHTML).join('');
  }
  const blogSlot = $('[data-slot="blog"]');
  if (blogSlot) blogSlot.innerHTML = BLOGS.slice(0, 3).map(blogCardHTML).join('');
}

/* ---------- collection ---------- */

function initCollection() {
  const grid = $('[data-slot="collection"]');
  if (!grid) return;

  const params = new URLSearchParams(location.search);
  let cat = params.get('cat') || 'All';
  let size = 'All';
  let sort = 'featured';
  const q = (params.get('q') || '').toLowerCase();

  const bar = $('[data-filters]');
  const sizeSel = $('[data-size-filter]');
  const sortSel = $('[data-sort]');
  const countEl = $('[data-result-count]');

  const cats = ['All', 'Wall Art', 'Drinkware', 'Wearable Art', 'Home Living', 'Holiday', 'Gifts', 'New', 'Sale'];
  if (bar) {
    bar.innerHTML = cats.map(c => `<button class="chip ${c === cat ? 'active' : ''}" data-filter="${c}">${c}</button>`).join('');
    bar.addEventListener('click', e => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      cat = chip.dataset.filter;
      bar.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
      applyCollection();
    });
  }

  const allSizes = [...new Set(PRODUCTS.flatMap(p => p.sizes))];
  if (sizeSel) {
    sizeSel.innerHTML = ['All', ...allSizes].map(s => `<option value="${s}">${s === 'All' ? 'All sizes' : s}</option>`).join('');
    sizeSel.addEventListener('change', () => { size = sizeSel.value; applyCollection(); });
  }
  if (sortSel) sortSel.addEventListener('change', () => { sort = sortSel.value; applyCollection(); });

  function filtered() {
    let list = [...PRODUCTS];
    if (cat === 'New') list = list.filter(p => p.badge === 'NEW');
    else if (cat === 'Sale') list = list.filter(p => p.compareAt);
    else if (cat !== 'All') list = list.filter(p => p.cat === cat);
    if (q) list = list.filter(p => (p.name + ' ' + p.cat).toLowerCase().includes(q));
    if (size !== 'All') list = list.filter(p => p.sizes.includes(size));
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'newest') list.sort((a, b) => (b.badge === 'NEW') - (a.badge === 'NEW'));
    return list;
  }

  function applyCollection() {
    const list = filtered();
    if (countEl) countEl.textContent = list.length + ' pieces';
    grid.innerHTML = list.length ? list.map(cardHTML).join('') : '<div class="empty-state">Nothing matches those filters — try clearing them.</div>';
  }

  applyCollection();
}

/* ---------- product ---------- */

function initProduct() {
  const root = $('[data-product]');
  if (!root) return;
  const params = new URLSearchParams(location.search);
  const p = byId(params.get('id')) || PRODUCTS[0];

  document.title = p.name + ' — Bramble & Ink';
  $('[data-product-cat]').textContent = p.cat;
  $('[data-product-name]').textContent = p.name;
  $('[data-product-price]').innerHTML = money(p.price) + (p.compareAt ? `<s>${money(p.compareAt)}</s>` : '');
  $('[data-product-rating]').innerHTML = `<span class="stars">${starsHTML(p.rating)}</span><span class="review-count">${p.reviewCount} reviews</span>`;
  $('[data-product-desc]').textContent = p.desc;
  $('[data-product-details]').textContent = p.details;
  const img = $('[data-product-img]');
  img.src = p.imgs[0];
  img.alt = p.name;
  const crumb = $('[data-crumb]');
  if (crumb) crumb.textContent = p.name;

  /* gallery thumbnails */
  const thumbs = $('[data-gallery]');
  if (thumbs) {
    thumbs.innerHTML = p.imgs.map((src, i) => `<button class="thumb ${i === 0 ? 'active' : ''}" data-img="${src}"><img src="${src}" alt=""></button>`).join('');
    thumbs.addEventListener('click', e => {
      const t = e.target.closest('[data-img]');
      if (!t) return;
      img.src = t.dataset.img;
      thumbs.querySelectorAll('.thumb').forEach(x => x.classList.toggle('active', x === t));
    });
  }

  const badgeEl = $('[data-product-badge]');
  if (badgeEl) badgeEl.innerHTML = p.badge ? `<span class="badge ${p.badge === 'SALE' ? 'sale' : ''}">${p.badge}</span>` : '';

  const colorSlot = $('[data-colors]');
  if (colorSlot) {
    if (p.colors && p.colors.length) {
      colorSlot.innerHTML = p.colors.map((c, i) => `<button class="size-btn variant ${i === 0 ? 'active' : ''}" style="min-width:auto;padding:10px 16px">${c}</button>`).join('');
      colorSlot.addEventListener('click', e => {
        const b = e.target.closest('.size-btn');
        if (b) colorSlot.querySelectorAll('.size-btn').forEach(x => x.classList.toggle('active', x === b));
      });
    } else {
      colorSlot.closest('.variant-block').style.display = 'none';
    }
  }

  let selectedSize = p.sizes[0];
  const sizeSlot = $('[data-sizes]');
  sizeSlot.innerHTML = p.sizes.map(s => `<button class="size-btn ${s === selectedSize ? 'active' : ''}" data-size="${s}">${s}</button>`).join('');
  sizeSlot.addEventListener('click', e => {
    const btn = e.target.closest('[data-size]');
    if (!btn) return;
    selectedSize = btn.dataset.size;
    sizeSlot.querySelectorAll('.size-btn').forEach(b => b.classList.toggle('active', b === btn));
  });

  let qty = 1;
  const qtyEl = $('[data-qty]');
  $('[data-qty-minus]').addEventListener('click', () => { qty = Math.max(1, qty - 1); qtyEl.textContent = qty; });
  $('[data-qty-plus]').addEventListener('click', () => { qty = Math.min(9, qty + 1); qtyEl.textContent = qty; });

  $('[data-add-to-cart]').addEventListener('click', () => addToCart(p.id, selectedSize, qty));

  const wishBtn = $('[data-product-wish]');
  if (wishBtn) {
    wishBtn.dataset.wishId = p.id;
    wishBtn.classList.toggle('active', STATE.wishlist.includes(p.id));
  }

  /* reviews */
  const revSlot = $('[data-reviews]');
  if (revSlot) {
    revSlot.innerHTML = reviewsFor(p).map(r => `
      <div class="review">
        <div>
          <div class="review-author">${r.name}</div>
          <div class="review-date">${r.date}</div>
          <div class="stars">${'\u2605'.repeat(r.stars)}${'\u2606'.repeat(5 - r.stars)}</div>
        </div>
        <div class="review-body">${r.text}</div>
      </div>`).join('');
  }
  const scoreEl = $('[data-avg-score]');
  if (scoreEl) scoreEl.textContent = p.rating.toFixed(1);

  /* related */
  const relatedSlot = $('[data-slot="related"]');
  if (relatedSlot) {
    const related = PRODUCTS.filter(x => x.id !== p.id && x.cat === p.cat)
      .concat(PRODUCTS.filter(x => x.id !== p.id && x.cat !== p.cat))
      .slice(0, 4);
    relatedSlot.innerHTML = related.map(cardHTML).join('');
  }
}

/* ---------- wishlist page ---------- */

function initWishlist() {
  const grid = $('[data-slot="wishlist"]');
  if (!grid) return;
  const render = () => {
    const items = PRODUCTS.filter(p => STATE.wishlist.includes(p.id));
    grid.innerHTML = items.length ? items.map(cardHTML).join('') : '<div class="empty-state">Your wishlist is empty — tap the heart on any piece.</div>';
  };
  render();
  document.addEventListener('click', e => {
    if (e.target.closest('[data-wish-id]')) setTimeout(render, 0);
  });
}

/* ---------- checkout ---------- */

function initCheckout() {
  const body = $('[data-checkout-items]');
  if (!body) return;

  if (STATE.cart.length === 0) {
    body.innerHTML = '<div class="empty-state">Your bag is empty.<br><a href="collection.html" style="color:var(--accent);font-weight:700">Continue shopping</a></div>';
    const form = $('[data-checkout-form]');
    const summary = $('[data-checkout-summary]');
    if (form) form.style.display = 'none';
    if (summary) summary.style.display = 'none';
    return;
  }

  body.innerHTML = STATE.cart.map(item => {
    const p = byId(item.id);
    return `
      <div class="checkout-item">
        <img src="${p.imgs[0]}" alt="">
        <div>
          <div class="checkout-item-name">${p.name}</div>
          <div class="checkout-item-meta">${item.size} · Qty ${item.qty}</div>
        </div>
        <div class="checkout-item-price">${money(p.price * item.qty)}</div>
      </div>`;
  }).join('');

  const sub = cartSubtotal();
  const disc = cartDiscount();
  const ship = cartShipping();
  const total = sub - disc + ship;
  const summary = $('[data-checkout-summary]');
  summary.innerHTML = `
    <div class="checkout-summary"><span>Subtotal</span><span>${money(sub)}</span></div>
    ${disc > 0 ? `<div class="checkout-summary"><span>Discount (INK10)</span><span>−${money(disc)}</span></div>` : ''}
    <div class="checkout-summary"><span>Shipping</span><span>${ship === 0 ? 'Free' : money(ship)}</span></div>
    <div class="checkout-summary total"><span>Total (USD)</span><span>${money(total)}</span></div>`;

  $$('.pm').forEach(pm => pm.addEventListener('click', () => {
    $$('.pm').forEach(x => x.classList.remove('active'));
    pm.classList.add('active');
  }));

  const place = $('[data-place-order]');
  if (place) {
    place.addEventListener('click', e => {
      e.preventDefault();
      toast('Demo store — orders are disabled');
    });
  }
}

/* ---------- blog ---------- */

function initBlogList() {
  const slot = $('[data-slot="blogs"]');
  if (slot) slot.innerHTML = BLOGS.map(blogCardHTML).join('');
}

function initBlogPost() {
  const root = $('[data-post]');
  if (!root) return;
  const params = new URLSearchParams(location.search);
  const b = BLOGS.find(x => x.id === params.get('id')) || BLOGS[0];
  document.title = b.title + ' — Bramble & Ink';
  $('[data-post-title]').textContent = b.title;
  $('[data-post-date]').textContent = b.date;
  const img = $('[data-post-img]');
  img.src = b.img;
  $('[data-post-body]').innerHTML = b.body.map(par => `<p>${par}</p>`).join('');
}

/* ---------- contact + newsletter ---------- */

function initContact() {
  const form = $('[data-contact-form]');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    form.reset();
    toast('Message sent — we will reply within 1 business day');
  });
}

function initNewsletter() {
  $$('[data-newsletter]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      form.reset();
      toast('Subscribed — 10% code on its way (demo)');
    });
  });
}

/* ---------- boot ---------- */

initChrome();
const page = document.body.dataset.page;
if (page === 'home') initHome();
if (page === 'collection') initCollection();
if (page === 'product') initProduct();
if (page === 'wishlist') initWishlist();
if (page === 'checkout') initCheckout();
if (page === 'blogs') initBlogList();
if (page === 'post') initBlogPost();
if (page === 'contact') initContact();
initNewsletter();
