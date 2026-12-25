# ZhenHui Wang (`wongkoo.group`)

`wongkoo.group` 工作室站点托管在 **Cloudflare Pages**，与阿里云上海 ECS 上的 App 服务分开部署。

网站包含四个主要部分。
1. **ZhenHui Wang 个人站**提供中英文首页、[Petter Days](https://petterdays.app/) 作品介绍、网页实验和联系方式。首页首屏提供产品介绍和下载入口。直接链接的工具与小游戏在 `scripts/studio-home.mjs` 中维护。首页用《第二顿饭》介绍 Petter Days。深夜开发部和宠物法庭的插画来自 `town/assets/editorial/`，呼吸计时器封面和工具页共用 `/assets/editorial/breath.webp`。首页和计时器的分享封面在 `/assets/editorial/` 下，分别为 `studio-cover.jpg` 和中英文 `breath-cover-*.jpg`。页面内嵌 `Person` / `WebSite` / `SoftwareApplication` JSON-LD，支持 Smart App Banner 与 `llms.txt`。
2. **社媒推广短链 & 内置浏览器防拦截中转页**：支持自动识别微信、小红书、抖音、QQ、微博、支付宝内置浏览器并弹出右上角打开 Safari 引导；非内置 iOS 浏览器自动拉起 App Store，并统一带上 Apple Campaign 归因参数。
3. **免费宠物静息呼吸频率（SRR）网页计时器**（`/tools/srr/` 与 `/en/tools/srr/`）：纯本地计算、支持 15/30/60 秒、支持深色模式与键盘空格键、零上传零 Cookie，底部自然引导下载 Petter Days。
4. **[宠物小镇](https://wongkoo.group/town/)** 可从中文首页进入，也可以直接打开 [深夜开发部](https://wongkoo.group/town/join/)、[时间研究所](https://wongkoo.group/town/age/)、[皇家裁缝铺](https://wongkoo.group/town/tailor/) 和 [宠物法庭](https://wongkoo.group/town/court/)。

构建会把 `town/public/` 复制到 `dist/town/`。小镇各页的规范网址指向 `https://petterdays.app/town/` 下的对应页面，工作室站点地图只列出原有工作室页面。宠物法庭的投票使用同源 `/api/jury` 接口，静态预览服务不运行 Pages Functions。

---

## 本地开发与校验

需要 Node.js 20+（推荐 22），无需执行 `npm install`：

```sh
npm run build    # 构建静态产物到 dist/
npm run check    # 校验文件完整性、严格 CSP、JSON-LD、站内链接、归因参数与 JS 单元测试
npm run preview  # 启动本地预览（默认 http://127.0.0.1:4174/，支持 PORT=xxxx 自定义）
```

---

## 同步小镇

`town/` 与 `functions/api/jury/` 是从 App 仓库 `projects/website/` 导入的完整快照。功能与素材只维护一份。修改源站后在这里运行 `npm run sync:town`，也可以通过 `npm run sync:town -- /path/to/app/projects/website` 指定来源。导入前和构建检查时都验证 `town-snapshot.json`，防止覆盖本地编辑。快照和摘要一同提交，因此 Pages 构建不需要访问其他仓库。

第一次部署前将两个项目的生产 D1 变量 `TOWN_JURY` 绑定到同一库，在该库执行 `town/jury-schema.sql`。路由清单仅开放两个法庭接口。与官网一起验收用源站的 `npm run preview:town`。工作室站下载来源为 wk_ 加玩法名，微信引导页为 wk_wx_ 加玩法名。原有无参数的微信引导页仍使用 wk_wx。

## 推广短链与 Apple Campaign 归因速查表

工作室首页、计时器和推广短链使用公开的 App Store Provider Token `117877977` 与 Apple ID `6802897091`，结果可在 **App Store Connect → 分析 → 用户获取 → 营销活动** 中查看。

| 推广短链 | 重定向 / 页面 | Campaign Token (`ct`) | 适用场景 |
| :--- | :--- | :--- | :--- |
| `https://wongkoo.group/` | 工作室首页 | `wk_home` | 品牌背书、个人简介、媒体资料 |
| `https://wongkoo.group/app/` | 通用下载中转页（`/download`、`/ios` 301 到此） | `wk_app` | 口播、二维码、通用链接 |
| `https://wongkoo.group/xhs/` | 小红书专属中转页 | `wk_xhs` | 小红书笔记、置顶评论、主页简介 |
| `https://wongkoo.group/wx/` | 微信专属中转页 | `wk_wx` | 朋友圈、微信群、公众号文章 |
| `https://wongkoo.group/bili/` | B 站专属中转页 | `wk_bili` | B 站视频简介、置顶评论 |
| `https://wongkoo.group/dy/` | 抖音专属中转页 | `wk_dy` | 抖音主页、评论区引导 |
| `https://wongkoo.group/jike/` | 即刻专属中转页 | `wk_jike` | 即刻动态、话题投稿 |
| `https://wongkoo.group/x/` | X / Twitter 专属中转页 | `wk_x` | X 推文、Bio |
| `https://wongkoo.group/nfc/` | NFC 贴纸导流页（附 `petterdays.app/guide/nfc/`） | `wk_nfc` | NFC 贴纸包装说明、教程卡片 |
| `https://wongkoo.group/tools/srr/` | 静息呼吸计时器（`/srr` 301 到此） | `wk_srr` | 搜索 SEO、宠物群实用工具分享 |

---

## Cloudflare DNS 迁移与 Cloudflare Pages 部署指南

> 域名注册商仍保留在阿里云（续费、实名不变），仅将 DNS 解析托管切换至 Cloudflare 免费版，实现零服务器运维与无限免费静态流量。

### 第 1 步：添加域名到 Cloudflare 并核对现有记录
1. 登录 Cloudflare 控制台 → **Add a site** → 输入 `wongkoo.group` → 选择 **Free** 计划。
2. Cloudflare 会自动扫描现有记录。请逐条核对以下记录是否已完整导入（**先不要删阿里云记录**）：
   - `pd-feedback`（`A` 记录 → 阿里云上海 ECS 公网 IP）
   - `pd-telemetry`（如果已在阿里云添加，同样保留原 `A` 记录）
   - 如仍需其他历史子域名记录，一并原样导入。

### 第 2 步：⚠️ 关键设置 — 后端子域名必须设为「仅 DNS（灰云）」
在 Cloudflare DNS 列表中，确保以下记录的代理状态为 **DNS only（灰色云朵）**，**绝不要开启 Proxied（橙色云朵）**：
- `pd-feedback.wongkoo.group` → **仅 DNS（灰云）**
- `pd-telemetry.wongkoo.group`（启用后）→ **仅 DNS（灰云）**

原因：
1. **国内低延迟直连**：上海 ECS 面向国内用户直连，开橙云会绕道海外再回源。
2. **Nginx 限流真实 IP**：`nginx-telemetry.conf` 使用 `$binary_remote_addr` 做 `limit_req` 单 IP 限流；橙云回源会导致所有用户共用 Cloudflare IP，容易误触发 `429`。
3. **Certbot 自动续期稳定**：灰云直连不干扰 Let's Encrypt HTTP-01 验证。

### 第 3 步：在阿里云切换 NS
1. 在 Cloudflare 页面记下分配的两条 Nameserver（类似 `xxx.ns.cloudflare.com`）。
2. 登录 **阿里云控制台 → 域名 → `wongkoo.group` → 修改 DNS 服务器**，替换为 Cloudflare 的两条 NS。
3. 等待生效（通常几分钟到数小时）。切换完成前，先保持 `pd-feedback` 等记录两边一致，即可实现零中断平滑过渡。

### 第 4 步：连接 GitHub 并部署到 Cloudflare Pages
1. 将本目录（`wongkoo-site/`）推送到新的 GitHub 仓库（例如 `wongkoo/wongkoo-site`）。
2. Cloudflare 控制台 → **Workers & Pages → Create → Pages → Connect to Git** → 选择该仓库。
3. 构建配置：
   - **Framework preset**: `None`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. 部署成功后，进入该项目 **Custom domains → Set up a custom domain**，添加 `wongkoo.group`（Cloudflare 会自动配置根域名 CNAME Flattening 与免费 HTTPS 证书）。

### 第 5 步：将 `www.wongkoo.group` 301 重定向到根域名
1. 在 Cloudflare **DNS** 中为 `www` 添加一条已代理（橙色云朵）的占位记录：类型 `AAAA`，名称 `www`，值 `100::`（如已把 `www` 绑定为 Pages 自定义域也可跳过占位记录）。
2. 进入 **Rules → Redirect Rules → Create rule**：
   - 名称：`Redirect www to apex`
   - 匹配条件：`Hostname equals www.wongkoo.group`
   - 目标 URL（Dynamic）：`concat("https://wongkoo.group", http.request.uri.path)`
   - 状态码：`301`（Permanent Redirect），勾选 **Preserve query string**。

### 第 6 步：后续维护
- **新增推广渠道短链**：在 `site.config.json` 的 `channels` 数组中增加一项，同时在 `static/_headers` 中补充对应的 `Cache-Control: no-store` / `X-Robots-Tag: noindex, nofollow` 规则，运行 `npm run build && npm run check` 后推送 GitHub 即可自动上线。
- **可选填写 ICP 备案号**：若后续需要在页脚展示备案号，只需修改 `site.config.json` 中的 `"icpNumber": ""`，留空时不渲染。
