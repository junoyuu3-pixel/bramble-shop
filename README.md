# BRAMBLE & INK — 艺术生活方式电商站（交付文档）

> 为跨境卖家 Shopify 建站服务的演示/交付案例。全部商品、文案、图形均为原创，未使用任何第三方店铺资料。

## 一、访问方式

- 本地：`http://127.0.0.1:4175/`
- 公网（GitHub Pages）：部署后见下方链接
- 源码目录：`C:\Users\juno\Documents\deepseek-harness\default-workspace\atelier-shop\`

## 二、页面清单（13 个）

| 页面 | 文件 | 说明 |
|---|---|---|
| 首页 | index.html | Hero、分类导航、Best Sellers、品牌故事、服务承诺、New Arrivals、博客预览、订阅栏 |
| 商品列表 | collection.html | 分类筛选、尺码/规格筛选、排序、搜索词过滤 |
| 商品详情 | product.html | 多图画廊切换、规格选择、数量、加入购物袋、收藏、评分与评价、相关推荐 |
| 心愿单 | wishlist.html | 收藏集合 |
| 结账页 | checkout.html | 完整结账表单 + 订单摘要（演示，不扣款） |
| 品牌故事 | about.html | 品牌定位与理念 |
| 博客列表 | blogs.html | 3 篇原创文章 |
| 博客正文 | blog-post.html | 文章详情 |
| 联系我们 | contact.html | 表单 + 商家信息 |
| FAQ | faq.html | 常见问题折叠面板 |
| 物流政策 | shipping-policy.html | 含商家信息 |
| 退换政策 | refund-policy.html | 含商家信息 |
| 隐私政策 | privacy-policy.html | 含商家信息 |

## 三、功能对照（对应服务套餐表）

- ✅ 首页 / 产品页 / 产品系列页 / About / Contact / FAQ / 结账页 / Blogs / 政策页（物流·隐私·退款）
- ✅ 响应式布局（手机 / 平板 / 电脑）
- ✅ 规格（尺码）选择器、数量选择
- ✅ 商品多图画廊（缩略图切换）
- ✅ 相关产品推荐
- ✅ 产品评价 / 评分
- ✅ 产品徽章（NEW / SALE）
- ✅ 收藏与心愿单（本地存储）
- ✅ AJAX 购物袋（抽屉式，免刷新）
- ✅ 折扣码（演示码 INK10，9 折）
- ✅ 会员注册 / 登录（演示，数据存浏览器）
- ✅ 站内搜索
- ✅ 搜索 / 筛选 / 排序
- ✅ 公告栏、邮件订阅表单
- ✅ 多种支付方式展示（Visa / MasterCard / PayPal / Apple Pay）
- ⚠️ 真实支付、物流、会员账户、多语言多货币：需 Shopify 平台承载（见第五节）

## 四、商家信息（按客户提供已填入）

```
KUNGANG DIGITAL TECHNOLOGY CO., LIMITED
RM 1905 NAM WO HONG BLDG, 148 WING LOK ST, SHEUNG WAN, HONG KONG
info@kungangdigital.com
```

出现位置：全站页脚、联系页、结账页、三个政策页、FAQ。

> 正式上线前请确认该公司为客户真实注册主体（Shopify / 支付 KYC 会核验）。

## 五、绑定域名与上 Shopify 的步骤

### 阶段 1：域名绑到这个演示站（当前方案）
以 GitHub Pages 为例：
1. 在域名商（Dynadot 等）添加 DNS 记录：
   - `A` 记录（根域名）：`185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`
   - `CNAME`（www）：`junoyuu3-pixel.github.io`
2. 仓库设置 → Pages → Custom domain 填域名 → 保存
3. 等 DNS 生效（几分钟~几小时），HTTPS 自动签发

### 阶段 2：上真 Shopify 店（正式卖货）
1. 客户注册 Shopify（或 Partner 开发商店）
2. 安装 Dawn 主题，按本演示站的视觉/结构配置（配色、字体、栏目）
3. 商品：把 `js/data.js` 的 18 个商品录入商品库（图片换成客户实拍图）
4. 建页面：About / FAQ / Contact / 三个政策页（内容照抄本项目的对应页面）
5. 绑定域名：Shopify 后台 → 设置 → 域名 → 连接现有域名（DNS 改为 A 记录指向 Shopify IP + CNAME www → shops.myshopify.com）
6. 支付：客户自己的 Shopify Payments / Stripe / PayPal（KYC 客户完成）
7. 测试下单 → 上线

## 六、修改方式

- 商品数据：`js/data.js`（名称/价格/描述/徽章/尺码）
- 页面文案：对应 `.html`
- 配色：`css/style.css` 顶部 `:root` 变量
- 商品图片：`assets/products/*.svg`（生成脚本 `tools/gen-art.js`，可批量换配色）

## 七、待办（交付前）

- [ ] 客户确认商品图片版权（用自己的或供应商授权图替换占位图）
- [ ] 域名 DNS 指向并验证 HTTPS
- [ ] 商户信息与公司注册文件核对
- [ ] 支付/物流 KYC 由客户完成
