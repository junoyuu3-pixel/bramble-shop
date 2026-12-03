/* ==========================================================================
   BRAMBLE & INK — page renderers
   ========================================================================== */
(function () {
  'use strict';

  const M = BI.money, E = BI.esc;
  const qs = s => document.querySelector(s);
  const qsa = s => Array.prototype.slice.call(document.querySelectorAll(s));
  const card = (p, o) => BI_UI.productCard(p, o);

  function hash(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; }
    return Math.abs(h) || 1;
  }
  /* Deterministic "shuffle then take n" — always terminates. */
  function pickSeeded(arr, seed, n) {
    if (!arr || !arr.length) return [];
    const idx = arr.map(function (_, i) { return i; });
    let s = (seed || 1) & 0x7fffffff;
    const rnd = function () {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      const tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
    }
    return idx.slice(0, Math.min(n, arr.length)).map(function (i) { return arr[i]; });
  }

  /* ================================================================= HOME */
  function home() {
    const ps = BI.state.products;

    if (qs('#homeHeroImg')) {
      qs('#homeHeroImg').src = 'assets/img/p/001/1.jpg';
    }

    const cats = BI.state.meta.categories;
    if (qs('#homeCats')) {
      qs('#homeCats').innerHTML = cats.slice(0, 5).map((c, i) => {
        const sample = ps.filter(p => p.categorySlug === c.slug);
        const cover = sample[i % sample.length] || ps[0];
        return `<a class="cat-tile" href="shop.html?cat=${c.slug}">
          <img src="assets/img/card/${cover.id}.jpg" alt="${E(c.name)}" loading="lazy">
          <span class="cap"><b>${E(c.name)}</b><span>${c.count} pieces</span></span>
        </a>`;
      }).join('');
    }

    const newOnes = ps.filter(p => p.isNew).slice(0, 8);
    if (qs('#homeNew')) qs('#homeNew').innerHTML = newOnes.map(p => card(p)).join('');

    const best = ps.filter(p => p.bestseller).slice(0, 8);
    if (qs('#homeBest')) qs('#homeBest').innerHTML = best.map(p => card(p)).join('');

    if (qs('#homeHeroStat')) {
      qs('#homeHeroStat').innerHTML = `
        <div><b>${BI.state.meta.productCount}</b><span>Pieces</span></div>
        <div><b>${BI.state.meta.categories.length}</b><span>Collections</span></div>
        <div><b>${M(BI.state.meta.priceMin)}</b><span>From</span></div>`;
    }

    // editorial spotlight
    const spot = BI.get('001') || ps[0];
    if (qs('#homeSpot')) {
      qs('#homeSpot').innerHTML = `
        <div class="txt">
          <p class="kicker">Studio spotlight</p>
          <h2>Printed on canvas,<br>framed by hand.</h2>
          <p>Every piece in the studio is printed to order on a cotton–poly canvas with a matte coating, then set into a solid pine frame. Choose from four frame colours and eleven sizes — the same painting, at the scale your wall actually needs.</p>
          <p class="muted">${spot.imageCount} studio images · ${spot.variantCount} variants on this piece alone.</p>
          <div class="hero-cta"><a class="btn btn-dark" href="product.html?id=${spot.id}">See “${E(spot.name)}”</a></div>
        </div>
        <img src="assets/img/p/${spot.id}/3.jpg" alt="${E(spot.name)} framed in a room" loading="lazy">`;
    }

    // blog preview
    fetch('data/blog.json').then(r => r.json()).then(d => {
      const el = qs('#homeBlog');
      if (!el) return;
      el.innerHTML = d.posts.slice(0, 3).map(p => `
        <a class="post-card" href="blog-post.html?slug=${p.slug}">
          <img src="assets/img/card/${p.cover}.jpg" alt="" loading="lazy">
          <div class="pm">${E(p.cat)}</div>
          <h3>${E(p.title)}</h3>
          <p>${E(p.excerpt.slice(0, 110))}…</p>
          <div class="meta">${p.read} min read</div>
        </a>`).join('');
    });

    // testimonials
    if (qs('#homeRevs')) {
      const revs = [
        ['Mara T.', 'The canvas arrived stretched and the frame colour is exactly the espresso I hoped for. It reads beautifully against a dark wall.'],
        ['Daniel K.', 'Three pieces, one wall, no regrets. The packaging alone told me they care.'],
        ['Priya S.', 'I ordered the 24-inch and immediately wished I had gone bigger. Ordering a second now.'],
        ['Jonah R.', 'Colour is truer than the photos. That almost never happens.']
      ];
      qs('#homeRevs').innerHTML = revs.map(([n, t]) => `
        <div class="rev" style="border:0;padding:0">
          ${BI.stars(5)}
          <p style="margin-top:12px">“${E(t)}”</p>
          <div class="who" style="margin-top:14px">${E(n)} <span class="verified">Verified</span></div>
        </div>`).join('');
    }
  }

  /* ================================================================= SHOP */
  const SHOP = {
    page: 1, per: 24,
    cats: [], tags: [], colors: [], prices: [], q: '', sort: 'featured', view: []
  };

  const PRICE_BANDS = [
    { id: 'u25', label: 'Under $25', test: p => p.priceMin < 25 },
    { id: '25-50', label: '$25 – $50', test: p => p.priceMin >= 25 && p.priceMin < 50 },
    { id: '50-100', label: '$50 – $100', test: p => p.priceMin >= 50 && p.priceMin < 100 },
    { id: 'o100', label: '$100 +', test: p => p.priceMin >= 100 }
  ];

  function shopInit() {
    const params = new URLSearchParams(location.search);
    if (params.get('cat')) SHOP.cats = [params.get('cat')];
    if (params.get('tag')) SHOP.tags = [params.get('tag')];
    if (params.get('q')) SHOP.q = params.get('q');
    if (params.get('color')) SHOP.colors = [params.get('color')];
    if (params.get('sort')) SHOP.sort = params.get('sort');

    const allColors = {};
    BI.state.products.forEach(p => p.colors.forEach(c => { allColors[c] = (allColors[c] || 0) + 1; }));
    const topColors = Object.keys(allColors).sort((a, b) => allColors[b] - allColors[a]).slice(0, 16);

    const cats = BI.state.meta.categories;
    const side = qs('#shopFilters');
    if (side) {
      side.innerHTML = `
        <div class="fgroup">
          <h6>Category</h6>
          <ul>
            ${cats.map(c => `<label><input type="checkbox" data-f="cat" value="${c.slug}"> ${E(c.name)} <span class="n">${c.count}</span></label>`).join('')}
          </ul>
        </div>
        <div class="fgroup">
          <h6>Price</h6>
          <ul>
            ${PRICE_BANDS.map(b => `<label><input type="checkbox" data-f="price" value="${b.id}"> ${b.label}</label>`).join('')}
          </ul>
        </div>
        <div class="fgroup">
          <h6>Colour</h6>
          <div class="swatches">
            ${topColors.map(c => {
              const hex = (BI.state.products.find(p => p.colors.indexOf(c) > -1) || {}).colorHex || [];
              const h = (hex.find(x => x[0] === c) || [])[1] || '#ccc';
              return `<button class="swatch" data-f="color" data-val="${E(c)}" title="${E(c)}" style="background:${h}"></button>`;
            }).join('')}
          </div>
        </div>
        <div class="fgroup">
          <h6>Offer</h6>
          <ul>
            <label><input type="checkbox" data-f="tag" value="new"> New arrivals</label>
            <label><input type="checkbox" data-f="tag" value="bestseller"> Bestsellers</label>
            <label><input type="checkbox" data-f="tag" value="sale"> On sale</label>
          </ul>
        </div>
        <button class="btn btn-ghost btn-sm" data-clear-filters>Clear all filters</button>`;

      // restore checkboxes
      qsa('[data-f="cat"]').forEach(i => { i.checked = SHOP.cats.indexOf(i.value) > -1; });
      qsa('[data-f="tag"]').forEach(i => { i.checked = SHOP.tags.indexOf(i.value) > -1; });
    }

    const sortSel = qs('#shopSort');
    if (sortSel) sortSel.value = SHOP.sort;

    document.addEventListener('change', function (ev) {
      const f = ev.target.closest('[data-f]');
      if (f) {
        const kind = f.dataset.f;
        const val = f.value;
        const arr = kind === 'cat' ? SHOP.cats : kind === 'tag' ? SHOP.tags : kind === 'price' ? SHOP.prices : SHOP.colors;
        const i = arr.indexOf(val);
        if (f.checked && i === -1) arr.push(val);
        if (!f.checked && i > -1) arr.splice(i, 1);
        SHOP.page = 1;
        renderShop();
        return;
      }
      const s = ev.target.closest('#shopSort');
      if (s) { SHOP.sort = s.value; SHOP.page = 1; renderShop(); }
    });

    document.addEventListener('click', function (ev) {
      const sw = ev.target.closest('[data-f="color"]');
      if (sw) {
        const v = sw.dataset.val;
        const i = SHOP.colors.indexOf(v);
        if (i > -1) SHOP.colors.splice(i, 1); else SHOP.colors.push(v);
        sw.classList.toggle('on');
        SHOP.page = 1; renderShop(); return;
      }
      if (ev.target.closest('[data-clear-filters]')) {
        SHOP.cats = []; SHOP.tags = []; SHOP.colors = []; SHOP.prices = []; SHOP.q = '';
        qsa('[data-f]').forEach(i => { if (i.type === 'checkbox') i.checked = false; else i.classList.remove('on'); });
        const sb = qs('#shopSearch'); if (sb) sb.value = '';
        SHOP.page = 1; renderShop(); return;
      }
      if (ev.target.closest('[data-load-more]')) { SHOP.page++; renderShop(); return; }
      const af = ev.target.closest('[data-af-remove]');
      if (af) {
        const { kind, val } = af.dataset;
        const arr = kind === 'cat' ? SHOP.cats : kind === 'tag' ? SHOP.tags : kind === 'price' ? SHOP.prices : SHOP.colors;
        const i = arr.indexOf(val); if (i > -1) arr.splice(i, 1);
        if (kind === 'q') SHOP.q = '';
        SHOP.page = 1; renderShop(); return;
      }
      if (ev.target.closest('[data-toggle-filters]')) {
        const f = qs('#shopFilters');
        if (f) f.classList.toggle('open');
      }
    });

    const sb = qs('#shopSearch');
    if (sb) {
      sb.value = SHOP.q;
      let t;
      sb.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(() => { SHOP.q = sb.value; SHOP.page = 1; renderShop(); }, 220);
      });
    }

    const title = qs('#shopTitle');
    if (title && SHOP.cats.length === 1) {
      const c = BI.state.meta.categories.find(x => x.slug === SHOP.cats[0]);
      if (c) {
        title.textContent = c.name;
        const d = qs('#shopLead');
        if (d) d.textContent = `${c.count} pieces in this collection — printed to order on canvas, ceramic and cotton.`;
        document.title = c.name + ' — Bramble & Ink';
      }
    } else if (BI.state.meta.categories.length && SHOP.tags.length === 1) {
      const map = { new: 'New arrivals', bestseller: 'Bestsellers', sale: 'On sale' };
      if (map[SHOP.tags[0]]) { title.textContent = map[SHOP.tags[0]]; }
    }

    renderShop();
  }

  function shopFiltered() {
    let out = BI.state.products.slice();
    if (SHOP.cats.length) out = out.filter(p => SHOP.cats.indexOf(p.categorySlug) > -1);
    if (SHOP.tags.length) out = out.filter(p => SHOP.tags.every(t => p[t === 'sale' ? 'onSale' : t === 'new' ? 'isNew' : 'bestseller']));
    if (SHOP.colors.length) out = out.filter(p => p.colors.some(c => SHOP.colors.indexOf(c) > -1));
    if (SHOP.prices.length) {
      out = out.filter(p => SHOP.prices.some(id => {
        const b = PRICE_BANDS.find(x => x.id === id);
        return b && b.test(p);
      }));
    }
    if (SHOP.q) {
      const q = SHOP.q.toLowerCase();
      out = out.filter(p => (p.name + ' ' + p.title + ' ' + p.category + ' ' + p.type + ' ' + p.colors.join(' ')).toLowerCase().indexOf(q) > -1);
    }
    const s = SHOP.sort;
    if (s === 'price-asc') out.sort((a, b) => a.priceMin - b.priceMin);
    else if (s === 'price-desc') out.sort((a, b) => b.priceMin - a.priceMin);
    else if (s === 'rating') out.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    else if (s === 'newest') out.sort((a, b) => (b.isNew - a.isNew) || (b.id - a.id));
    else out.sort((a, b) => (b.bestseller - a.bestseller) || (b.reviews - a.reviews));
    return out;
  }

  function renderShop() {
    const list = shopFiltered();
    const grid = qs('#shopGrid');
    if (!grid) return;
    const show = list.slice(0, SHOP.page * SHOP.per);

    grid.innerHTML = show.length
      ? show.map(p => card(p)).join('')
      : `<div class="empty" style="grid-column:1/-1">
           <h3>Nothing matches those filters</h3>
           <p class="muted">Try removing a colour or widening the price range.</p>
           <button class="btn btn-dark mt-m" data-clear-filters>Clear filters</button>
         </div>`;

    const res = qs('#shopCount');
    if (res) res.textContent = list.length + (list.length === 1 ? ' piece' : ' pieces');

    // active filters
    const af = qs('#shopActive');
    if (af) {
      const bits = [];
      SHOP.cats.forEach(c => bits.push(['cat', c, BI.catName(c)]));
      SHOP.tags.forEach(t => bits.push(['tag', t, { new: 'New', bestseller: 'Bestseller', sale: 'On sale' }[t] || t]));
      SHOP.prices.forEach(p => bits.push(['price', p, (PRICE_BANDS.find(x => x.id === p) || {}).label || p]));
      SHOP.colors.forEach(c => bits.push(['color', c, c]));
      if (SHOP.q) bits.push(['q', SHOP.q, '“' + SHOP.q + '”']);
      af.innerHTML = bits.map(([k, v, l]) =>
        `<span class="af">${E(l)}<button data-af-remove data-kind="${k}" data-val="${E(v)}" aria-label="Remove">×</button></span>`).join('')
        + (bits.length > 1 ? `<button class="btn btn-ghost btn-sm" data-clear-filters>Clear</button>` : '');
    }

    const lm = qs('#shopLoadMore');
    if (lm) {
      const pct = Math.round((show.length / Math.max(1, list.length)) * 100);
      lm.innerHTML = show.length < list.length
        ? `<div class="bar"><i style="width:${pct}%"></i></div>
           <p class="muted" style="font-size:12px">Showing ${show.length} of ${list.length}</p>
           <button class="btn btn-dark" data-load-more>Load more</button>`
        : `<p class="muted" style="font-size:12px">You have seen all ${list.length} pieces.</p>`;
    }

    if (BI_UI.reveal) BI_UI.reveal();
  }

  /* ================================================================= PRODUCT */
  const PDP = { id: null, size: '', color: '', qty: 1, img: 1 };

  function productInit() {
    const params = new URLSearchParams(location.search);
    const id = params.get('id') || '001';
    const p = BI.get(id) || BI.state.products[0];
    PDP.id = p.id;
    PDP.size = p.sizes[0] || '';
    PDP.color = p.colors[0] || '';
    PDP.qty = 1;
    PDP.img = 1;

    BI.trackRecent(p.id);
    document.title = p.name + ' — Bramble & Ink';

    const wrap = qs('#pdp');
    if (!wrap) return;

    const crumb = qs('#pdpCrumb');
    if (crumb) crumb.innerHTML = `<a href="index.html">Home</a> / <a href="shop.html?cat=${p.categorySlug}">${E(p.category)}</a> / <span>${E(p.name)}</span>`;

    const n = Math.max(1, p.galleryN || 1);
    const thumbs = [];
    for (let i = 1; i <= n; i++) {
      thumbs.push(`<button data-img="${i}" class="${i === 1 ? 'on' : ''}" aria-label="Image ${i}">
        <img src="assets/img/p/${p.id}/${i}.jpg" alt="" loading="lazy"></button>`);
    }

    wrap.innerHTML = `
      <div class="gal">
        <div class="gal-thumbs">${thumbs.join('')}</div>
        <div>
          <div class="gal-main">
            <img id="pdpImg" src="assets/img/p/${p.id}/1.jpg" alt="${E(p.name)}" width="900" height="900">
            <span class="gal-zoom">Made to order</span>
          </div>
          <div class="pdp-assure" style="margin-top:16px">
            <span>${BI_ICON.truck} Free shipping over ${M(BI.state.meta.freeShipAt)}</span>
            <span>${BI_ICON.leaf} Printed to order</span>
            <span>${BI_ICON.shield} 30-day returns</span>
          </div>
        </div>
      </div>

      <div class="pdp-info">
        <div class="pdp-meta">
          ${BI.stars(p.rating)}
          <span><b>${p.rating}</b> · ${p.reviews} reviews</span>
          <a href="#reviews" class="muted" style="text-decoration:underline">Read reviews</a>
        </div>
        <h1 class="pdp-title">${E(p.name)}</h1>
        <div class="pdp-price" id="pdpPrice">${M(p.priceMin)}</div>
        <p class="muted" style="font-size:12.5px">${p.type} · ${p.variantCount} variants · ${p.colors.length ? p.colors.length + ' colourways' : 'one finish'}</p>

        <p class="pdp-desc">${E(p.desc)}</p>

        ${p.sizes.length > 1 || (p.sizes.length === 1 && p.sizes[0] !== '-') ? `
        <div class="opt" data-opt="size">
          <div class="opt-head"><span class="label">${p.categorySlug === 'wearable-art' ? 'Size' : 'Dimensions'}</span><span class="v" id="sizeVal">${E(PDP.size || '—')}</span></div>
          <div class="chips">${p.sizes.map(s => `<button class="chip ${s === PDP.size ? 'on' : ''}" data-size="${E(s)}">${E(s)}</button>`).join('')}</div>
        </div>` : ''}

        ${p.colors.length ? `
        <div class="opt" data-opt="color">
          <div class="opt-head"><span class="label">${p.categorySlug === 'wall-art' ? 'Frame colour' : 'Colour'}</span><span class="v" id="colorVal">${E(PDP.color)}</span></div>
          <div class="swatches">
            ${p.colorHex.map(([name, hex]) => `<button class="swatch ${name === PDP.color ? 'on' : ''}" data-color="${E(name)}" title="${E(name)}" aria-label="${E(name)}" style="background:${hex}"></button>`).join('')}
          </div>
        </div>` : ''}

        <div class="buy-row">
          <div class="qty">
            <button data-q="-1" aria-label="Less">−</button>
            <input id="pdpQty" value="1" inputmode="numeric" aria-label="Quantity">
            <button data-q="1" aria-label="More">+</button>
          </div>
          <button class="btn btn-dark" id="pdpAdd">Add to basket</button>
        </div>
        <button class="btn btn-ghost btn-block" id="pdpBuy">Buy it now</button>
        <button class="btn btn-ghost btn-block" id="pdpWish" style="margin-top:8px"></button>

        ${p.stockLow ? `<p style="font-size:12px;color:var(--accent);margin-top:12px">Low stock — a few left in this colourway.</p>` : ''}

        <div class="acc">
          <details open>
            <summary>Details &amp; materials <span class="pm"></span></summary>
            <div class="acc-body"><p>${E(p.desc2)}</p></div>
          </details>
          <details>
            <summary>Specifications <span class="pm"></span></summary>
            <div class="acc-body">
              <table class="spec-table">${p.specs.map(([k, v]) => `<tr><td>${E(k)}</td><td>${E(v)}</td></tr>`).join('')}</table>
            </div>
          </details>
          <details>
            <summary>Shipping <span class="pm"></span></summary>
            <div class="acc-body">
              <p>Made to order and dispatched in 3–5 business days. US delivery 3–6 days, international 7–14 days. Complimentary shipping over ${M(BI.state.meta.freeShipAt)}.</p>
              <p><a href="shipping.html" style="border-bottom:1px solid currentColor">Full shipping policy →</a></p>
            </div>
          </details>
          <details>
            <summary>Returns <span class="pm"></span></summary>
            <div class="acc-body">
              <p>30 days from delivery, unused and in its packaging. Made-to-order pieces are returnable — we just ask that you tell us why so we can improve.</p>
              <p><a href="returns.html" style="border-bottom:1px solid currentColor">Full returns policy →</a></p>
            </div>
          </details>
        </div>
      </div>`;

    // ---- gallery
    qsa('[data-img]').forEach(b => b.addEventListener('click', () => {
      qsa('[data-img]').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      qs('#pdpImg').src = `assets/img/p/${p.id}/${b.dataset.img}.jpg`;
    }));

    // ---- price sync
    function syncPrice() {
      const price = BI.unitPrice(p, PDP.size, PDP.color);
      const el = qs('#pdpPrice');
      if (p.onSale && p.compareAt) {
        const was = (p.compareAt / p.priceMin) * price;
        el.innerHTML = `<span class="was">${M(was)}</span><span>${M(price)}</span>`;
      } else el.textContent = M(price);
      const add = qs('#pdpAdd');
      if (add) add.textContent = 'Add to basket — ' + M(price * PDP.qty);
    }

    qsa('[data-size]').forEach(b => b.addEventListener('click', () => {
      qsa('[data-size]').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      PDP.size = b.dataset.size;
      qs('#sizeVal').textContent = PDP.size;
      syncPrice();
    }));
    qsa('[data-color]').forEach(b => b.addEventListener('click', () => {
      qsa('[data-color]').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      PDP.color = b.dataset.color;
      qs('#colorVal').textContent = PDP.color;
      syncPrice();
    }));

    const qty = qs('#pdpQty');
    qsa('[data-q]').forEach(b => b.addEventListener('click', () => {
      PDP.qty = Math.max(1, Math.min(99, PDP.qty + parseInt(b.dataset.q, 10)));
      qty.value = PDP.qty;
      syncPrice();
    }));
    qty.addEventListener('change', () => {
      PDP.qty = Math.max(1, Math.min(99, parseInt(qty.value, 10) || 1));
      qty.value = PDP.qty;
      syncPrice();
    });

    qs('#pdpAdd').addEventListener('click', () => {
      BI.addToCart(p.id, PDP.size, PDP.color, PDP.qty);
      BI_UI.renderCart(); BI_UI.syncBadges(); BI_UI.openCart();
    });
    qs('#pdpBuy').addEventListener('click', () => {
      BI.addToCart(p.id, PDP.size, PDP.color, PDP.qty);
      location.href = 'checkout.html';
    });

    function wishLabel() {
      const on = BI.inWish(p.id);
      const b = qs('#pdpWish');
      if (b) b.innerHTML = on ? '♥ Saved to wishlist' : '♡ Save to wishlist';
    }
    qs('#pdpWish').addEventListener('click', () => {
      BI.toggleWish(p.id); wishLabel(); BI_UI.syncBadges();
    });
    wishLabel();
    syncPrice();

    // ---- reviews
    const revEl = qs('#pdpReviews');
    if (revEl) {
      const names = ['Mara T.', 'Daniel K.', 'Priya S.', 'Jonah R.', 'Ellen W.', 'Tomas B.', 'Ana L.', 'Ruth H.'];
      const texts = [
        'Colour is truer than the photographs, which almost never happens. Arrived double-boxed and perfectly flat.',
        'Ordered two sizes to compare and ended up keeping both. The smaller one is on a shelf, the larger over a sofa.',
        'The frame grain is beautiful in person. Slightly warmer than I expected, in a good way.',
        'Shipping took about a week to the UK. Everything arrived without a mark.',
        'This is my third piece from Bramble & Ink. Consistency is the thing — the third matches the first two exactly.',
        'Exactly the scale I needed for a narrow hallway. Ordered the 20-inch and it fits the space perfectly.',
        'Gave it as a gift and immediately ordered one for myself.',
        'Beautifully printed. The matte finish means no glare from the window, which was the whole reason I chose it.'
      ];
      const seed = hash(p.id);
      const count = 4;
      const revs = pickSeeded(names.map((n, i) => [n, texts[(seed + i) % texts.length], i]), seed, count);
      const vlabel = function (i) {
        const s = p.sizes.length ? p.sizes[i % p.sizes.length] : '';
        const c = p.colors.length ? p.colors[i % p.colors.length] : '';
        return [s, c].filter(Boolean).join(' · ') || p.type;
      };
      const dist = [Math.round(p.reviews * 0.72), Math.round(p.reviews * 0.2), Math.round(p.reviews * 0.05), Math.round(p.reviews * 0.02), Math.max(0, Math.round(p.reviews * 0.01))];
      const max = Math.max.apply(null, dist);

      revEl.innerHTML = `
        <div class="rev-score">
          <p class="kicker">Reviews</p>
          <b>${p.rating}</b>
          ${BI.stars(p.rating)}
          <p class="muted" style="font-size:12.5px;margin-top:8px">Based on ${p.reviews} reviews</p>
          <div class="rev-bars">
            ${dist.map((n, i) => `<div class="rev-bar"><span>${5 - i}★</span><i><b style="width:${max ? (n / max) * 100 : 0}%"></b></i><span>${n}</span></div>`).join('')}
          </div>
        </div>
        <div class="rev-list">
          ${revs.map(([n, t], i) => `
            <div class="rev">
              <span class="who">${E(n)} <span class="verified">Verified buyer</span></span>
              <span class="when">${['3 days ago', '1 week ago', '2 weeks ago', '1 month ago'][i]}</span>
              ${BI.stars(5)}
              <p>${E(t)}</p>
              <span class="muted" style="font-size:11.5px;grid-column:1/-1">${E(vlabel(i))}</span>
            </div>`).join('')}
        </div>`;
    }

    // ---- related
    const rel = qs('#pdpRelated');
    if (rel) {
      const same = BI.state.products.filter(x => x.categorySlug === p.categorySlug && x.id !== p.id);
      rel.innerHTML = pickSeeded(same, hash(p.id + 'rel'), 4).map(x => card(x)).join('');
    }

    // ---- recently viewed
    const rv = qs('#pdpRecent');
    if (rv) {
      const list = BI.recentProducts().filter(x => x.id !== p.id).slice(0, 4);
      const block = rv.closest('section');
      if (!list.length) { if (block) block.remove(); }
      else rv.innerHTML = list.map(x => card(x, { quick: false })).join('');
    }
  }

  /* ================================================================= WISHLIST */
  function wishlistInit() {
    const grid = qs('#wishGrid');
    if (!grid) return;
    function draw() {
      const items = BI.state.wish.map(BI.get).filter(Boolean);
      const empty = qs('#wishEmpty');
      if (!items.length) {
        grid.innerHTML = '';
        if (empty) empty.classList.remove('hide');
        const bar = qs('#wishBar'); if (bar) bar.classList.add('hide');
        return;
      }
      if (empty) empty.classList.add('hide');
      const bar = qs('#wishBar'); if (bar) bar.classList.remove('hide');
      grid.innerHTML = items.map(p => `
        <article class="card">
          <div class="card-media">
            <a class="card-media-link" href="product.html?id=${p.id}">
              <img src="assets/img/card/${p.id}.jpg" alt="${E(p.name)}" loading="lazy" width="700" height="700">
            </a>
            <button class="card-wish on" data-remove-wish="${p.id}" aria-label="Remove">${BI_ICON.heart}</button>
          </div>
          <div class="card-body">
            <span class="card-cat">${E(p.category)}</span>
            <a class="card-name" href="product.html?id=${p.id}">${E(p.name)}</a>
            <div class="card-price"><span>From ${M(p.priceMin)}</span></div>
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="btn btn-dark btn-sm" style="flex:1" data-wish-add="${p.id}">Add to basket</button>
              <button class="btn btn-ghost btn-sm" data-remove-wish="${p.id}">Remove</button>
            </div>
          </div>
        </article>`).join('');
      const cnt = qs('#wishCount'); if (cnt) cnt.textContent = items.length;
    }
    draw();
    document.addEventListener('click', function (ev) {
      const rm = ev.target.closest('[data-remove-wish]');
      if (rm) { BI.toggleWish(rm.dataset.removeWish); draw(); BI_UI.syncBadges(); return; }
      const add = ev.target.closest('[data-wish-add]');
      if (add) {
        const p = BI.get(add.dataset.wishAdd);
        BI.addToCart(p.id, p.sizes[0] || '', p.colors[0] || '', 1);
        BI_UI.renderCart(); BI_UI.syncBadges(); BI_UI.openCart();
      }
      const all = ev.target.closest('[data-wish-all]');
      if (all) {
        BI.state.wish.map(BI.get).filter(Boolean).forEach(p => BI.addToCart(p.id, p.sizes[0] || '', p.colors[0] || '', 1));
        BI_UI.renderCart(); BI_UI.syncBadges(); BI_UI.openCart();
      }
    });
  }

  /* ================================================================= CHECKOUT */
  const CO = { step: 1, pay: 'card' };

  /* Landed back from Stripe: confirm, then clear the basket. */
  function checkoutAftercare(root, qp) {
    if (qp.get('cancelled') === '1') {
      root.innerHTML = `
        <div class="done-wrap">
          <p class="kicker">Checkout cancelled</p>
          <h1>No payment was taken.</h1>
          <p class="muted" style="max-width:48ch;margin:14px auto 26px">Your basket is exactly where you left it.</p>
          <a class="btn btn-dark" href="checkout.html">Return to checkout</a>
        </div>`;
      return;
    }

    const sid = qp.get('session_id') || '';
    const live = BI.isStripe();

    function show(info) {
      BI.clearCart();
      BI_UI.renderCart();
      BI_UI.syncBadges();

      const status = info.status === 'paid' ? 'Paid' : (info.status ? String(info.status) : 'Confirmed');
      const rows = [];
      if (info.reference) rows.push(['Reference', E(info.reference)]);
      if (info.amount != null) {
        const cur = info.currency && info.currency !== 'USD' ? info.currency + ' ' : '';
        rows.push(['Paid', cur + M(info.amount)]);
      }
      if (info.email) rows.push(['Receipt sent to', E(info.email)]);
      rows.push(['Delivery', '3–6 business days']);

      root.innerHTML = `
        <div class="done-wrap">
          <div class="tick">${BI_ICON.check}</div>
          <p class="kicker">Order confirmed</p>
          <h1>Thank you — it is in the studio queue.</h1>
          <p class="muted" style="max-width:52ch;margin:0 auto">A receipt is on its way to your email. Most pieces are printed and framed within 3–5 business days.</p>
          <div class="order-box">
            <div class="oh"><span>Order summary</span><span>${E(status)}</span></div>
            <div class="ob"><div class="totals">
              ${rows.map(r => `<div class="r"><span>${r[0]}</span><span>${r[1]}</span></div>`).join('')}
            </div></div>
          </div>
          <a class="btn btn-dark" href="shop.html" style="margin-top:26px">Continue shopping</a>
          <p class="muted" style="font-size:12px;margin-top:16px">Paid securely by Stripe. Card details never touch this site.</p>
        </div>`;
    }

    function unpaid() {
      root.innerHTML = `
        <div class="done-wrap">
          <p class="kicker">Payment not completed</p>
          <h1>That payment did not go through.</h1>
          <p class="muted" style="max-width:48ch;margin:14px auto 26px">Nothing has been charged and your basket is untouched. You can try again.</p>
          <a class="btn btn-dark" href="checkout.html">Back to checkout</a>
        </div>`;
    }

    if (!live) {
      root.innerHTML = `
        <div class="done-wrap">
          <p class="kicker">Demo mode</p>
          <h1>No payment was taken.</h1>
          <p class="muted" style="max-width:50ch;margin:14px auto 26px">This storefront is running in demonstration mode. Connect Stripe to accept real orders.</p>
          <a class="btn btn-dark" href="checkout.html">Back to checkout</a>
        </div>`;
      return;
    }
    if (!sid) { show({}); return; }

    root.innerHTML = '<div class="done-wrap"><p class="kicker">Payment received</p><h1>Confirming your order…</h1></div>';

    fetch(BI.endpoint() + '/verify-session?session_id=' + encodeURIComponent(sid))
      .then(r => r.json())
      .then(j => { if (j && j.paid) show(j); else unpaid(); })
      .catch(() => show({}));
  }

  function checkoutInit() {
    const root = qs('#checkout');
    if (!root) return;

    const qp = new URLSearchParams(location.search);
    if (qp.get('paid') === '1' || qp.get('cancelled') === '1') {
      checkoutAftercare(root, qp);
      return;
    }

    /* Live mode: the card UI belongs to Stripe, not to us. */
    if (BI.isStripe()) {
      const modeNote = qs('#coModeNote');
      if (modeNote) modeNote.textContent = 'Secure checkout · powered by Stripe';
      const demoNote = qs('#coDemoNote');
      if (demoNote) {
        demoNote.innerHTML = '<span>&#128274;</span><div><b>Payments are handled by Stripe.</b> You will be redirected to Stripe to pay, then brought straight back here. Card details never touch this site.</div>';
      }
      const step3 = qs('.co-step[data-step="3"]');
      if (step3) {
        const note = step3.querySelector('.demo-note');
        if (note) {
          note.innerHTML = '<span>&#128274;</span><div><b>Secure payment by Stripe.</b> Visa, Mastercard, Amex, Apple Pay and Google Pay — availability depends on your region.</div>';
        }
        Array.prototype.forEach.call(step3.querySelectorAll('.pay-opt, #cardFields, .check'), function (el) { el.remove(); });
      }
    }

    function renderSummary() {
      const lines = BI.cartLines();
      const box = qs('#coSummary');
      if (!box) return;
      if (!lines.length) {
        root.innerHTML = `<div class="done-wrap">
          <p class="kicker">Empty basket</p>
          <h1>Nothing to check out yet</h1>
          <p class="muted" style="margin:14px 0 26px">Add a piece first — most are made to order in under a week.</p>
          <a class="btn btn-dark" href="shop.html">Browse the collection</a>
        </div>`;
        return;
      }
      const sub = BI.cartSubtotal(), disc = BI.promoDiscount(), ship = BI.shippingCost();
      box.innerHTML = `
        <h4>Order summary</h4>
        <div>${lines.map(l => `
          <div class="sitem">
            <img src="assets/img/card/${l.product.id}.jpg" alt="" loading="lazy">
            <div>
              <div>${E(l.product.name)}</div>
              <div class="v">${[l.size, l.color].filter(Boolean).join(' · ')} × ${l.qty}</div>
            </div>
            <div>${M(l.total)}</div>
          </div>`).join('')}</div>
        <div class="totals" style="margin-top:18px">
          <div class="r"><span>Subtotal</span><span>${M(sub)}</span></div>
          ${disc ? `<div class="r"><span>Discount (${E(BI.state.promo.code)})</span><span class="free">−${M(disc)}</span></div>` : ''}
          <div class="r"><span>Shipping</span><span>${ship ? M(ship) : 'Free'}</span></div>
          <div class="r"><span>Tax</span><span>Calculated at payment</span></div>
          <div class="r big"><span>Total</span><span>${M(BI.cartTotal())}</span></div>
        </div>
        ${BI.state.promo ? `<p class="muted" style="font-size:12px">Code ${E(BI.state.promo.code)} applied.</p>`
          : `<div class="promo"><input class="input" placeholder="Discount code (try INK10)" data-co-promo><button class="btn btn-ghost" data-co-promo-apply>Apply</button></div>`}`;

      if (BI.isStripe()) {
        const payBtn = qs('[data-place-order]');
        if (payBtn) payBtn.textContent = 'Pay ' + M(BI.cartTotal());
      }
    }

    function goStep(n) {
      CO.step = n;
      qsa('.co-step').forEach(s => s.classList.toggle('on', s.dataset.step == n));
      qsa('.co-steps .s').forEach(s => {
        const i = parseInt(s.dataset.s, 10);
        s.classList.toggle('on', i === n);
        s.classList.toggle('done', i < n);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderSummary();
    }

    root.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-next]')) {
        const cur = qs('.co-step.on');
        const req = cur.querySelectorAll('[required]');
        let ok = true;
        req.forEach(i => {
          if (!i.value.trim()) { i.classList.add('err'); ok = false; }
          else i.classList.remove('err');
        });
        if (!ok) { BI_UI.toast('Please fill in the highlighted fields.', 'err'); return; }
        goStep(Math.min(3, CO.step + 1));
      }
      if (ev.target.closest('[data-back]')) goStep(Math.max(1, CO.step - 1));
      if (ev.target.closest('[data-co-promo-apply]')) {
        const inp = qs('[data-co-promo]');
        const r = BI.applyPromo(inp ? inp.value : '');
        BI_UI.toast(r.msg, r.ok ? '' : 'err');
        renderSummary(); BI_UI.renderCart();
      }
      const po = ev.target.closest('.pay-opt');
      if (po) {
        qsa('.pay-opt').forEach(x => x.classList.remove('on'));
        po.classList.add('on');
        po.querySelector('input').checked = true;
        CO.pay = po.dataset.pay;
        const cc = qs('#cardFields');
        if (cc) cc.style.display = CO.pay === 'card' ? '' : 'none';
      }
      if (ev.target.closest('[data-place-order]')) {
        const btn = ev.target.closest('[data-place-order]');

        /* ---- live: hand off to Stripe Checkout ------------------------- */
        if (BI.isStripe()) {
          if (!BI.state.cart.length) { BI_UI.toast('Your basket is empty.', 'err'); return; }
          btn.disabled = true;
          btn.textContent = 'Opening secure checkout…';
          const emailEl = qs('#co-email');
          fetch(BI.endpoint() + '/create-checkout-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              items: BI.state.cart.map(l => ({ id: l.id, size: l.size, color: l.color, qty: l.qty })),
              promo: BI.state.promo ? BI.state.promo.code : '',
              email: emailEl ? emailEl.value.trim() : ''
            })
          })
            .then(r => r.json().then(j => ({ ok: r.ok, j: j })))
            .then(res => {
              if (!res.ok || !res.j.url) throw new Error((res.j && res.j.error) || 'Could not start checkout.');
              window.location.href = res.j.url;
            })
            .catch(err => {
              BI_UI.toast(err.message || 'Payment could not start.', 'err');
              btn.disabled = false;
              btn.textContent = 'Place order';
            });
          return;
        }

        /* ---- demo: simulated order, no money moves --------------------- */
        btn.disabled = true;
        btn.textContent = 'Processing…';
        const total = BI.cartTotal();
        const order = 'BI-' + String(Date.now()).slice(-6);
        setTimeout(() => {
          const lines = BI.cartLines();
          const n = lines.reduce((a, l) => a + l.qty, 0);
          BI.clearCart();
          BI_UI.renderCart(); BI_UI.syncBadges();
          root.innerHTML = `
            <div class="done-wrap">
              <div class="tick">${BI_ICON.check}</div>
              <p class="kicker">Order confirmed</p>
              <h1>Thank you — it is in the studio queue.</h1>
              <p class="muted" style="max-width:52ch;margin:0 auto">A confirmation has been sent to your email. Most pieces are printed and framed within 3–5 business days.</p>
              <div class="order-box">
                <div class="oh"><span>Order ${order}</span><span>${n} item${n === 1 ? '' : 's'}</span></div>
                <div class="ob">
                  <div class="totals">
                    <div class="r"><span>Paid</span><span>${M(total)}</span></div>
                    <div class="r"><span>Method</span><span>${CO.pay === 'card' ? 'Card ending 4242' : CO.pay === 'paypal' ? 'PayPal' : 'Apple Pay'}</span></div>
                    <div class="r"><span>Delivery</span><span>3–6 business days</span></div>
                  </div>
                  <p class="muted" style="font-size:12px;margin-top:14px">This is a demonstration checkout. No payment was taken and no order was created.</p>
                </div>
              </div>
              <a class="btn btn-dark" href="shop.html" style="margin-top:26px">Continue shopping</a>
            </div>`;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 1100);
      }
    });

    // card field formatting
    root.addEventListener('input', function (ev) {
      const t = ev.target;
      if (t.id === 'ccNum') {
        t.value = t.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
      }
      if (t.id === 'ccExp') {
        let v = t.value.replace(/\D/g, '').slice(0, 4);
        if (v.length >= 3) v = v.slice(0, 2) + ' / ' + v.slice(2);
        t.value = v;
      }
      if (t.id === 'ccCvc') t.value = t.value.replace(/\D/g, '').slice(0, 4);
    });

    goStep(1);
    renderSummary();
  }

  /* ================================================================= BLOG */
  function blogInit() {
    const grid = qs('#blogGrid');
    if (!grid) return;
    fetch('data/blog.json').then(r => r.json()).then(d => {
      grid.innerHTML = d.posts.map(p => `
        <a class="post-card" href="blog-post.html?slug=${p.slug}">
          <img src="assets/img/card/${p.cover}.jpg" alt="" loading="lazy">
          <div class="pm">${E(p.cat)} · ${p.read} min read</div>
          <h3>${E(p.title)}</h3>
          <p>${E(p.excerpt)}</p>
          <div class="meta">${new Date(p.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>
        </a>`).join('');
    });
  }

  function blogPostInit() {
    const root = qs('#post');
    if (!root) return;
    const slug = new URLSearchParams(location.search).get('slug');
    fetch('data/blog.json').then(r => r.json()).then(d => {
      const p = d.posts.find(x => x.slug === slug) || d.posts[0];
      document.title = p.title + ' — Bramble & Ink';
      root.innerHTML = `
        <p class="am">${E(p.cat)}</p>
        <h1>${E(p.title)}</h1>
        <p class="lead">${E(p.excerpt)}</p>
        <div class="by">
          <span class="av">B</span>
          <span>Studio desk · ${new Date(p.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} · ${p.read} min read</span>
        </div>
        <img class="cover" src="assets/img/p/${p.cover}/1.jpg" alt="" loading="lazy">
        ${p.body}
        <hr class="rule" style="margin:46px 0 26px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap">
          <a class="text-link" href="blog.html">← All journal entries</a>
          <a class="text-link" href="shop.html">Shop the collection →</a>
        </div>`;
      const next = qs('#postNext');
      if (next) {
        const others = d.posts.filter(x => x.slug !== p.slug).slice(0, 2);
        next.innerHTML = others.map(x => `
          <a class="post-card" href="blog-post.html?slug=${x.slug}">
            <img src="assets/img/card/${x.cover}.jpg" alt="" loading="lazy">
            <div class="pm">${E(x.cat)}</div>
            <h3 style="font-size:19px">${E(x.title)}</h3>
          </a>`).join('');
      }
    });
  }

  /* ================================================================= CONTACT */
  function contactInit() {
    const f = qs('#contactForm');
    if (!f) return;
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      let ok = true;
      f.querySelectorAll('[required]').forEach(i => {
        const bad = !i.value.trim() || (i.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value));
        i.classList.toggle('err', bad);
        if (bad) ok = false;
      });
      if (!ok) { BI_UI.toast('Please check the highlighted fields.', 'err'); return; }
      const name = f.querySelector('[name="name"]').value.trim();
      f.innerHTML = `<div class="form-ok"><b>Thank you, ${E(name)}.</b><br>Your message is with the studio. We reply within one business day, usually sooner.</div>`;
      BI_UI.toast('Message sent.');
    });
  }

  /* ================================================================= BOOT */
  function boot() {
    const page = document.body.dataset.page;
    BI.load().then(() => {
      BI_UI.mount(page);
      if (page === 'home') home();
      if (page === 'shop') shopInit();
      if (page === 'product') productInit();
      if (page === 'wishlist') wishlistInit();
      if (page === 'checkout') checkoutInit();
      if (page === 'blog') blogInit();
      if (page === 'blog-post') blogPostInit();
      if (page === 'contact') contactInit();
      if (BI_UI.reveal) BI_UI.reveal();
    }).catch(err => {
      console.error(err);
      BI_UI.toast('Could not load the catalogue.', 'err');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
