/* BRAMBLE & INK — original catalog data */

const SIZES = ['US 7', 'US 7.5', 'US 8', 'US 8.5', 'US 9', 'US 9.5', 'US 10', 'US 10.5', 'US 11', 'US 12'];

const PRODUCTS = [
  {
    id: 'p01', name: 'Meadow Light Canvas Print', cat: 'Wall Art', badge: 'NEW',
    price: 89.99, sizes: ['16"×20"', '20"×30"', '24"×36"'], imgs: ['assets/products/p01a.svg', 'assets/products/p01b.svg'],
    rating: 4.9, reviewCount: 58,
    desc: 'Layered greens and warm gold brushwork, printed on textured artist canvas and stretched over solid pine. A soft horizon for a quiet room.',
    details: 'Archival pigment print on 100% cotton canvas, gallery-wrapped over kiln-dried pine bars. UV-coated, fade-resistant for 75+ years. Ready to hang — hardware included. Made to order in small batches.'
  },
  {
    id: 'p02', name: 'Coastal Dusk Canvas Print', cat: 'Wall Art', badge: '',
    price: 109.99, sizes: ['16"×20"', '20"×30"', '24"×36"'], imgs: ['assets/products/p02a.svg', 'assets/products/p02b.svg'],
    rating: 4.8, reviewCount: 41,
    desc: 'A slow evening on the water, painted in muted blues and sand. Wide and calm — made for the wall above a sofa or bed.',
    details: 'Canvas stretched over 1.5" wooden frame. Hand-finished edges, so the artwork wraps around the sides. Arrives ready to hang with mounting hardware and a care card.'
  },
  {
    id: 'p03', name: 'Wildflower Study No.2', cat: 'Wall Art', badge: 'SALE',
    price: 79.99, compareAt: 99.99, sizes: ['16"×20"', '20"×30"'], imgs: ['assets/products/p03a.svg', 'assets/products/p03b.svg'],
    rating: 4.7, reviewCount: 33,
    desc: 'Loose botanical forms in sage and cream, from a series of studies painted in the studio garden.',
    details: 'Giclée print on 300 gsm cotton rag, stretched on 1.2" pine. Signed and numbered in pencil on the back. Ships in a rigid tube or box.'
  },
  {
    id: 'p04', name: 'Golden Hour Poster', cat: 'Wall Art', badge: '',
    price: 39.99, sizes: ['12"×18"', '18"×24"', '24"×36"'], imgs: ['assets/products/p04a.svg', 'assets/products/p04b.svg'],
    rating: 4.6, reviewCount: 26,
    desc: 'A flat, warm study in amber and rust — unframed and easy to live with. Pairs with almost anything.',
    details: 'Printed on 250 gsm matte museum paper with a subtle texture. Unframed, packed flat in a protective sleeve with a rigid backing board.'
  },
  {
    id: 'p05', name: 'Studio Blue Ceramic Mug', cat: 'Drinkware', badge: '',
    price: 24.99, sizes: ['11 oz', '15 oz'], imgs: ['assets/products/p05a.svg', 'assets/products/p05b.svg'],
    rating: 4.9, reviewCount: 74,
    desc: 'A heavyweight stoneware mug with a matte glaze outside and a warm glaze within. Holds heat, not just coffee.',
    details: 'Stoneware, 11 oz and 15 oz. Dishwasher and microwave safe. Artwork kiln-fired so it will not fade or peel. Small variations in glaze are part of the process.'
  },
  {
    id: 'p06', name: 'Terracotta Sunset Mug', cat: 'Drinkware', badge: 'NEW',
    price: 22.99, sizes: ['11 oz', '15 oz'], imgs: ['assets/products/p06a.svg', 'assets/products/p06b.svg'],
    rating: 4.8, reviewCount: 29,
    desc: 'Warm clay tones with a hand-painted sunset band. The mug that makes a Monday morning feel less Monday.',
    details: 'Stoneware, 11 oz and 15 oz. Dishwasher and microwave safe. Printed with a fired ceramic decal for a permanent, dishwasher-proof finish.'
  },
  {
    id: 'p07', name: 'Botanical Line Tumbler', cat: 'Drinkware', badge: '',
    price: 32.99, sizes: ['12 oz', '16 oz'], imgs: ['assets/products/p07a.svg', 'assets/products/p07b.svg'],
    rating: 4.7, reviewCount: 38,
    desc: 'A tall, stackable tumbler with a fine line-art study wrapped around the body. For iced coffee, water, or a very large wine.',
    details: 'Double-wall stoneware, 12 oz and 16 oz. Stackable, dishwasher safe. Artwork fired into the glaze.'
  },
  {
    id: 'p08', name: 'Ink & Bloom Tee', cat: 'Wearable Art', badge: '',
    price: 39.99, sizes: ['S', 'M', 'L', 'XL', '2XL'], colors: ['Ink', 'Bone'], imgs: ['assets/products/p08a.svg', 'assets/products/p08b.svg'],
    rating: 4.8, reviewCount: 64,
    desc: 'A heavyweight cotton tee with a soft-hand ink bloom across the chest. Cut slightly boxy, meant to be worn loose.',
    details: '100% organic cotton, 220 gsm. Garment-dyed, pre-shrunk. Water-based inks that sit soft on the fabric. Machine wash cold, inside out.'
  },
  {
    id: 'p09', name: 'Paper Meadow Tote', cat: 'Wearable Art', badge: 'NEW',
    price: 34.99, sizes: ['One size'], colors: ['Natural', 'Moss'], imgs: ['assets/products/p09a.svg', 'assets/products/p09b.svg'],
    rating: 4.9, reviewCount: 45,
    desc: 'A sturdy canvas tote with a painterly meadow print and reinforced handles. Groceries, books, or the beach.',
    details: '16 oz natural cotton canvas, 40 × 38 cm. Reinforced base and straps. Spot clean with a damp cloth.'
  },
  {
    id: 'p10', name: 'Sketchbook Hoodie', cat: 'Wearable Art', badge: '',
    price: 64.99, sizes: ['S', 'M', 'L', 'XL', '2XL'], colors: ['Rust', 'Ink'], imgs: ['assets/products/p10a.svg', 'assets/products/p10b.svg'],
    rating: 4.7, reviewCount: 31,
    desc: 'A brushed-back fleece hoodie in a warm rust wash, with a quiet studio sketch at the chest. Heavyweight, soft, unisex.',
    details: '80% cotton / 20% recycled polyester, 380 gsm brushed fleece. Double-lined hood, kangaroo pocket. Designed unisex; size up for a looser fit.'
  },
  {
    id: 'p11', name: 'Linen Horizon Cushion Cover', cat: 'Home Living', badge: '',
    price: 49.99, sizes: ['18"×18"', '20"×20"'], imgs: ['assets/products/p11a.svg', 'assets/products/p11b.svg'],
    rating: 4.6, reviewCount: 22,
    desc: 'A washed-linen cover with a soft horizon print. Zip closure, hidden seam — the calmest thing on the sofa.',
    details: '100% stonewashed European linen. Hidden YKK zip. Cover only — insert sold separately. Machine wash cold, gentle cycle.'
  },
  {
    id: 'p12', name: 'Woven Sunset Throw', cat: 'Home Living', badge: 'NEW',
    price: 129.99, sizes: ['50"×60"', '60"×80"'], imgs: ['assets/products/p12a.svg', 'assets/products/p12b.svg'],
    rating: 4.8, reviewCount: 19,
    desc: 'A soft, weighty throw woven in sunset bands — ochre, clay and dusk. For the end of the sofa that everyone fights over.',
    details: 'Recycled cotton blend, jacquard woven. Brushed on both sides, with hand-knotted fringe. Machine washable, cold.'
  },
  {
    id: 'p13', name: 'Studio Cotton Apron', cat: 'Home Living', badge: '',
    price: 59.99, sizes: ['One size'], imgs: ['assets/products/p13a.svg', 'assets/products/p13b.svg'],
    rating: 4.7, reviewCount: 17,
    desc: 'A durable canvas apron with a terracotta wash print — for the kitchen, the studio, or the garden.',
    details: '12 oz cotton canvas with adjustable leather neck strap. Two front pockets, one deep. Machine washable.'
  },
  {
    id: 'p14', name: 'Winter Pine Ornament Set', cat: 'Holiday', badge: 'NEW',
    price: 29.99, sizes: ['Set of 3', 'Set of 6'], imgs: ['assets/products/p14a.svg', 'assets/products/p14b.svg'],
    rating: 4.9, reviewCount: 52,
    desc: 'Hand-painted ceramic ornaments in deep pine with gold detail. Small, quiet and made to be kept.',
    details: 'Set of 3 or 6 ceramic baubles, 7 cm diameter. Hand-painted, with a matte gold hanging loop. Packed in a reusable cotton pouch.'
  },
  {
    id: 'p15', name: 'Holiday Wreath Card Pack', cat: 'Holiday', badge: '',
    price: 19.99, sizes: ['Pack of 8', 'Pack of 16'], imgs: ['assets/products/p15a.svg', 'assets/products/p15b.svg'],
    rating: 4.8, reviewCount: 24,
    desc: 'A wreath illustration in ink and gold on heavy, lightly textured card. Envelopes included — write something kind.',
    details: 'A6 cards, 300 gsm recycled cotton card stock. Blank inside. Includes matching envelopes. Pack of 8 or 16, packed in a kraft band.'
  },
  {
    id: 'p16', name: 'Snow & Ink Table Runner', cat: 'Holiday', badge: 'SALE',
    price: 44.99, compareAt: 54.99, sizes: ['14"×72"', '16"×90"'], imgs: ['assets/products/p16a.svg', 'assets/products/p16b.svg'],
    rating: 4.5, reviewCount: 13,
    desc: 'A crisp linen runner in winter blues, with a hand-fringed edge. Sets a table without shouting.',
    details: '100% washed linen. Hand-fringed ends. Machine wash cold; line dry. 14"×72" or 16"×90".'
  },
  {
    id: 'p17', name: 'Meadowlight Jigsaw Puzzle', cat: 'Gifts', badge: 'NEW',
    price: 39.99, sizes: ['500 pieces', '1000 pieces'], imgs: ['assets/products/p17a.svg', 'assets/products/p17b.svg'],
    rating: 4.9, reviewCount: 60,
    desc: 'Our most-loved painting, cut into a really good puzzle. Thick pieces, matte finish, no glare.',
    details: 'Extra-thick recycled board with a matte linen finish. 500 or 1000 pieces. Completed size 48 × 68 cm. Packed in a cloth bag inside a rigid box.'
  },
  {
    id: 'p18', name: 'Field Notes Hardcover Journal', cat: 'Gifts', badge: '',
    price: 27.99, sizes: ['A5', 'A4'], imgs: ['assets/products/p18a.svg', 'assets/products/p18b.svg'],
    rating: 4.7, reviewCount: 34,
    desc: 'A cloth-bound journal with 160 pages of fountain-pen-friendly paper. For lists, sketches and half-finished ideas.',
    details: 'A5 or A4. 160 pages of 100 gsm ivory paper, dotted. Lay-flat binding, ribbon marker, elastic closure. Cloth cover with a blind-embossed studio mark.'
  }
];

const REVIEW_POOL = [
  { name: 'Hannah R.', date: 'Nov 24, 2026', stars: 5, text: 'Colours are exactly as shown — warm without being loud. The canvas feels like a proper gallery piece, not a cheap print.' },
  { name: 'Owen C.', date: 'Nov 12, 2026', stars: 5, text: 'Bought two of these for our hallway and they look fantastic together. Arrived well packed and ready to hang.' },
  { name: 'Sofia M.', date: 'Nov 2, 2026', stars: 4, text: 'Beautiful print and lovely paper texture. One small thing — I wish the largest size came in landscape.' },
  { name: 'Marcus T.', date: 'Oct 19, 2026', stars: 5, text: 'This was a gift and the recipient immediately asked where it was from. High praise.' },
  { name: 'Elena K.', date: 'Oct 5, 2026', stars: 5, text: 'The mug is the perfect weight and the glaze is even nicer in person. Went back and ordered a second.' },
  { name: 'Ben W.', date: 'Sep 21, 2026', stars: 4, text: 'Great quality and quick shipping. Sizing is unisex and boxy — take your normal size for a relaxed fit.' },
  { name: 'Priya S.', date: 'Sep 8, 2026', stars: 5, text: 'Packaging was thoughtful and recyclable, which I appreciated. The piece itself is even better in the evening light.' },
  { name: 'Jonas L.', date: 'Aug 30, 2026', stars: 4, text: 'Solid craftsmanship, exactly as described. Delivery to the UK took a little longer than expected but worth it.' }
];

const BLOGS = [
  {
    id: 'b1', title: 'How to hang art so it actually looks good',
    date: 'Nov 28, 2026', img: 'assets/products/p01a.svg',
    excerpt: 'The 60-inch rule, spacing tricks and the one mistake almost everyone makes.',
    body: [
      'The most common mistake is hanging too high. The centre of the artwork should sit at roughly eye level — about 145–152 cm from the floor in most homes.',
      'If you are hanging above a sofa, use the "60-inch rule": the centre of the art should be 60 inches from the floor, or roughly two-thirds up the wall between the sofa back and the ceiling.',
      'For a gallery wall, keep 5–8 cm between frames and treat the whole arrangement as one shape. Sketch it on the floor first — or cut paper templates and tape them up before committing.',
      'And use the right hardware: a 20 × 30 print on canvas is light enough for a single hook, but anything bigger deserves two anchors rated for at least double the artwork weight.'
    ]
  },
  {
    id: 'b2', title: 'Care guide: cotton canvas, linen and stoneware',
    date: 'Nov 14, 2026', img: 'assets/products/p05a.svg',
    excerpt: 'Three materials, one small rulebook — keep everything looking new for years.',
    body: [
      'Canvas prints: keep out of direct sunlight where possible, dust with a soft dry cloth, and never wipe with a wet cloth — moisture can distort the cotton weave.',
      'Linen: wash cold, gentle cycle, and line dry. Linen actually gets softer with every wash. Skip the tumble dryer unless you like your cushion covers two sizes smaller.',
      'Stoneware: dishwasher and microwave safe, but avoid thermal shock — do not pour boiling water into a cold mug on a winter morning. Let it warm up first.'
    ]
  },
  {
    id: 'b3', title: 'Inside the studio: colour notes for this season',
    date: 'Oct 30, 2026', img: 'assets/products/p03a.svg',
    excerpt: 'Why this drop is quieter, warmer and a little bit olive.',
    body: [
      'Every season starts on the same table: a stack of paint chips, a handful of dried flowers, and a rule that any new colour must work with last season\'s artwork.',
      'This time the palette came from a walk — moss, clay, dusk blue and a single thread of gold. The result is a collection that layers well: an amber poster over a sage cushion over a linen throw.',
      'If you are building a wall from scratch, pick two colours you love and let everything else stay neutral. It is the cheapest way to make art feel intentional.'
    ]
  }
];

function byId(id) { return PRODUCTS.find(p => p.id === id); }
function money(n) { return '$' + n.toFixed(2); }
function reviewsFor(p) {
  const i = p.id.charCodeAt(1) - 48;
  return [REVIEW_POOL[(i + 2) % 8], REVIEW_POOL[(i + 5) % 8], REVIEW_POOL[(i + 1) % 8]];
}
