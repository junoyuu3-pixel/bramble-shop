# Bramble & Ink — 静态购物站

一个可以直接上线的静态电商站：**269 个商品 / 7 个分类 / 3519 个规格组合 / 14 个页面**，纯 HTML + CSS + 原生 JS，无构建步骤、无依赖、无后端。

数据来自你桌面上的 `products/`（269 个商品目录，含 `info.md` 规格表）与 `thumbnails/`（266 张封面图）。

---

## 一、站点结构

```
bramble-shop/
├── index.html              首页
├── shop.html               商品列表（分类 / 价格 / 颜色 / 标签筛选 + 搜索 + 排序）
├── product.html            商品详情（?id=001）
├── wishlist.html           心愿单
├── checkout.html           结账（三步式，演示不扣款）
├── about.html              关于
├── blog.html               博客列表
├── blog-post.html          博客详情（?slug=...）
├── contact.html            联系
├── faq.html                FAQ（18 条）
├── shipping.html           物流政策
├── returns.html            退换政策
├── privacy.html            隐私政策
├── 404.html                404
├── css/style.css           全部样式（配色 / 字体在 :root）
├── js/store.js             数据加载、购物车、心愿单、折扣码（localStorage）
├── js/components.js        页头页脚、购物袋抽屉、搜索浮层、会员弹窗、商品卡片
├── js/pages.js             各页面渲染逻辑
├── data/products.json      269 个商品（0.85 MB）
├── data/blog.json          6 篇博客
└── assets/img/
    ├── card/<id>.jpg       700×700 卡片图（269 张）
    └── p/<id>/1..4.jpg     900×900 商品画廊图（约 1000 张）
```

---

## 二、本地预览

```powershell
cd bramble-shop
python -m http.server 4176 --bind 127.0.0.1
# 打开 http://127.0.0.1:4176/
```

> 必须用 HTTP 打开。直接双击 `index.html` 会因浏览器安全策略无法 `fetch` 商品数据。

---

## 三、部署到 GitHub Pages

正式地址：**https://mostcom.click/**（www 同样可用）`n仓库：`junoyuu3-pixel/bramble-shop`，`https://junoyuu3-pixel.github.io/bramble-shop/` 会 301 跳转到正式域名

```powershell
$env:GH_CONFIG_DIR = "C:\Users\juno\Documents\deepseek-harness\default-workspace\tools\gh-config"

# 首次：建仓并推送
gh repo create junoyuu3-pixel/bramble-shop --public --source=. --push

# 开启 Pages（source = main 分支根目录）
gh api -X POST repos/junoyuu3-pixel/bramble-shop/pages `
  -f "source[branch]=main" -f "source[path]=/"

# 之后更新
git add -A; git commit -m "update"; git push
```

已放 `.nojekyll`，避免 Jekyll 忽略 `_` 开头的路径。

**绑定自有域名**：仓库 Settings → Pages → Custom domain 填域名；DNS 侧加 4 条 A 记录指向 `185.199.108.153 / .109.153 / .110.153 / .111.153`，`www` 加 CNAME 指向 `junoyuu3-pixel.github.io`；勾选 Enforce HTTPS。

---

## 四、替换商品图片（重要）

商品与图片是**按 id 一一对应**的，换素材不需要改任何 HTML/JS：

| 位置 | 尺寸 | 用途 |
|---|---|---|
| `assets/img/card/<id>.jpg` | 700×700 | 列表卡片、购物袋缩略图、博客封面 |
| `assets/img/p/<id>/1.jpg` … `4.jpg` | 900×900 | 商品详情画廊 |

`<id>` 就是 `data/products.json` 里的 `id`（`001` … `269`）。

有两种换法：

1. **只换图**：把新图按上面的文件名覆盖即可（保持正方形，`jpg`，质量 80 左右）。
2. **整站换品类**：改 `data/products.json` 的 `products` 数组（字段见下），再跑一次图片脚本。

商品字段：

```jsonc
{
  "id": "001",
  "name": "Into the woods",              // 卡片 / 标题上显示的名字
  "title": "Into the woods by JR ...",   // 完整标题
  "category": "Wall Art",
  "categorySlug": "wall-art",
  "priceMin": 23.99, "priceMax": 79.19,  // 价格区间（已含折扣）
  "compareAt": 29.99,                    // 划线原价，仅促销商品有
  "onSale": true, "isNew": false, "bestseller": true,
  "sizes": ["10\" x 8\" (Horizontal)", "..."],
  "colors": ["Black", "Espresso", "Natural", "White"],
  "colorHex": [["Black", "#1A1A1A"], ["..."]],
  "variants": [{ "size": "...", "color": "...", "price": 23.99, "sku": "...", "stock": "InStock" }],
  "galleryN": 4,
  "rating": 4.9, "reviews": 48,
  "type": "Framed canvas print",
  "desc": "...", "desc2": "...", "specs": [["Format", "..."], ["Material", "..."]]
}
```

生成脚本在 `../_build/`（`parse_products.py` → `enrich.py` → `build_images.py` → `build_site.py`），只在本机跑，产物就是本目录。

---

## 五、功能清单

| 需求 | 实现位置 |
|---|---|
| 响应式（桌面 / 平板 / 手机） | `css/style.css` 三个断点，390px 起可读 |
| 分类筛选 + 搜索 + 排序 | `shop.html` 侧栏 + 工具栏，支持 URL 参数 `?cat= &tag= &q= &sort=` |
| 规格 / 尺码选择 | 详情页尺寸 chip + 颜色色卡，价格随选择实时变化 |
| 多图画廊 | 4 图缩略图切换 + hover 放大 |
| 购物袋抽屉 | 右侧滑出，含免运费进度条、数量增减、移除、折扣码、去结账 |
| 收藏 / 心愿单 | 卡片心形 + `wishlist.html`，localStorage 持久化 |
| 折扣码 | 演示码 **INK10**（10% off），抽屉和结账页都能用 |
| 评价评分 | 详情页评分分布条 + 4 条已验证评价；卡片显示星级 |
| NEW / SALE / BESTSELLER 徽章 | 卡片左上角 |
| 相关推荐 / 最近浏览 | 详情页底部 |
| 会员注册（演示） | 页头人像图标，弹窗注册，仅本地 |
| 支付方式展示 | 页脚 7 个支付标 + 结账页 4 种支付方式 |
| 结账演示 | 三步式（联系 → 配送 → 支付），卡号自动格式化，下单后订单摘要，**不扣款** |
| SEO | 每页 title/description、`sitemap.xml`、`robots.txt`、`og:` 标签 |

---

## 六、接入真实支付（Stripe）

默认是**演示模式**：结账流程完整，但不扣款。要收真钱，用配套的 `../stripe-backend/`（Cloudflare Worker）。

**为什么不能直接改前端**：Stripe 的 `sk_` 密钥必须保密。写进前端 JS，任何人 F12 就能抄走，用你的账户退款、下单。所以真实收款要走「前端只传商品 id → Worker 重算金额 → Stripe 托管支付页」。

切换只需要改一个文件 `data/config.json`：

```json
{
  "checkout": {
    "mode": "stripe",
    "endpoint": "https://bramble-stripe.你的子域名.workers.dev"
  }
}
```

`mode` 是 `"demo"` 时走本地模拟，`"stripe"` 时跳 Stripe（用 `sk_test_` 就是测试模式，不扣钱）。`endpoint` 为空会自动退回 demo，不会白屏。

完整开户/部署/测试卡/上线检查清单见 **[../stripe-backend/README.md](../stripe-backend/README.md)**。

> 顺序提醒：**先换授权图，再开 live 支付**。带版权争议的商品真收了钱，投诉会直接冻结 Stripe 余额。

---

## 七、素材版权（务必先看）

站内商品图与商品名来自 **janetsartstudio 资料包**，版权归 **JRStudio** 所有。

- 页脚已标注 `© JRStudio — demo build`，站内文案也写明这是演示站。
- **在拿到客户书面授权前，不要把这个站当成客户的正式店铺对外营业**：图片侵权会导致 Shopify 关店、收款通道冻结，风险由店主承担。
- 正确做法：客户提供自有 / 已授权图片后，按第四节替换 `assets/img/` 即可，其余不用动。

---

## 八、迁移到真 Shopify

1. 客户注册 Shopify，选 **Dawn** 主题。
2. 按本站在 `css/style.css` 的 `:root` 还原配色与字体（`--paper` `--ink` `--accent` `--serif`）。
3. `data/products.json` 用 Shopify 的 CSV 导入：字段对应 `Title / Variant SKU / Option1(Size) / Option2(Color) / Variant Price / Variant Inventory Qty`。
4. 图片按 `card/<id>.jpg` 批量上传，主图设为第一种变体图。
5. 13 个页面在 Shopify 里对应：首页模板、`collection` 模板、`product` 模板、`page`（about/contact/faq/shipping/returns/privacy）、`blog` + `article`、`cart`、`wishlist`（用 App 或自建 page）。
6. 装支付（Shopify Payments / PayPal）、绑域名、关掉「密码页」上线。

---

## 九、商家信息（全站统一）

```
KUNGANG DIGITAL TECHNOLOGY CO., LIMITED
RM 1905 NAM WO HONG BLDG, 148 WING LOK ST, SHEUNG WAN, HONG KONG
yjy1688@mostcom.click
```

出现在：页脚、联系页、关于页、物流 / 退换 / 隐私三个政策页、FAQ 侧栏。
