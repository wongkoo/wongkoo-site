import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(root, "dist");
const config = JSON.parse(await readFile(join(root, "site.config.json"), "utf8"));

const {
  origin,
  brandName,
  founder,
  contactEmail,
  githubURL,
  icpNumber,
  updatedDate,
  homeCampaignToken,
  petterDays,
  channels,
} = config;

const storeBaseURL = `https://apps.apple.com/app/id${petterDays.appStoreAppleID}`;
const campaignURL = (ct) =>
  `https://apps.apple.com/app/apple-store/id${petterDays.appStoreAppleID}?pt=${petterDays.providerToken}&ct=${encodeURIComponent(ct)}&mt=8`;

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function jsonLdScript(data) {
  const safeJson = JSON.stringify(data).replaceAll("<", "\\u003c");
  return `<script type="application/ld+json">${safeJson}</script>`;
}

function headHtml({
  lang,
  title,
  description,
  canonical,
  alternates = [],
  robots = "",
  smartBannerArg = "",
  ogImage = `${origin}/assets/brand/petterdays-icon.png`,
  jsonLd = null,
  moduleScript = "",
}) {
  const altLinks = alternates
    .map((item) => `<link rel="alternate" hreflang="${esc(item.hreflang)}" href="${esc(item.href)}">`)
    .join("");
  const robotsMeta = robots ? `<meta name="robots" content="${esc(robots)}">` : "";
  const bannerContent = smartBannerArg
    ? `app-id=${petterDays.appStoreAppleID}, app-argument=${smartBannerArg}`
    : `app-id=${petterDays.appStoreAppleID}`;
  const scriptTag = moduleScript ? `<script type="module" src="${esc(moduleScript)}"></script>` : "";
  const ldTag = jsonLd ? jsonLdScript(jsonLd) : "";

  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f5ef" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#141210" media="(prefers-color-scheme: dark)">
  <meta name="apple-itunes-app" content="${esc(bannerContent)}">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${robotsMeta}
  <link rel="canonical" href="${esc(canonical)}">
  ${altLinks}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(brandName)}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  <link rel="icon" type="image/svg+xml" href="/assets/brand/wongkoo-mark.svg">
  <link rel="apple-touch-icon" href="/assets/brand/petterdays-touch-icon.png">
  <link rel="stylesheet" href="/assets/styles.css">
  ${scriptTag}
  ${ldTag}
</head>`;
}

function headerHtml({ lang, current }) {
  const isEn = lang === "en";
  const homeHref = isEn ? "/en/" : "/";
  const srrHref = isEn ? "/en/tools/srr/" : "/tools/srr/";
  const switchHref = current === "srr" ? (isEn ? "/tools/srr/" : "/en/tools/srr/") : (isEn ? "/" : "/en/");
  const switchLabel = isEn ? "中文" : "EN";
  const townLink = !isEn && current === "home"
    ? '\n        <a class="town-nav" href="/town/">宠物小镇</a>'
    : "";

  return `<a class="skip-link" href="#main">${isEn ? "Skip to content" : "跳至正文"}</a>
  <header class="site-header">
    <nav class="nav" aria-label="${isEn ? "Primary navigation" : "主导航"}">
      <a class="brand" href="${homeHref}">
        <img class="brand-mark" src="/assets/brand/wongkoo-mark.svg" alt="" width="28" height="28">
        <span>${esc(brandName)}</span>
      </a>
      <div class="nav-links">
        <a href="${homeHref}"${current === "home" ? ' aria-current="page"' : ""}>${isEn ? "Studio" : "工作室"}</a>${townLink}
        <a href="${srrHref}"${current === "srr" ? ' aria-current="page"' : ""}>${isEn ? "SRR Timer" : "呼吸计时"}</a>
        <a href="${esc(petterDays.siteOrigin)}/" rel="noopener">${esc(petterDays.name)} ↗</a>
        <a class="lang-switch" href="${switchHref}" hreflang="${isEn ? "zh-Hans" : "en"}">${switchLabel}</a>
      </div>
    </nav>
  </header>`;
}

function footerHtml({ lang }) {
  const isEn = lang === "en";
  const icpHtml = icpNumber
    ? ` · <a href="https://beian.miit.gov.cn/" rel="noopener noreferrer" target="_blank">${esc(icpNumber)}</a>`
    : "";

  return `<footer class="site-footer">
    <div class="footer-inner">
      <div>
        <a class="brand" href="${isEn ? "/en/" : "/"}">
          <img class="brand-mark" src="/assets/brand/wongkoo-mark.svg" alt="" width="24" height="24">
          <span>${esc(brandName)}</span>
        </a>
        <p class="footer-note">${isEn
          ? `Independent software studio founded by ${esc(founder)}. Zero cookies, zero analytics, and zero third-party tracking scripts on this site.`
          : `由 ${esc(founder)} 创立的独立软件工作室。本网站不使用 Cookie、统计分析或第三方追踪脚本。`}<br>© 2026 ${esc(brandName)}${icpHtml}</p>
      </div>
      <nav class="footer-nav" aria-label="${isEn ? "Footer links" : "页脚导航"}">
        <a href="${esc(petterDays.siteOrigin)}/" rel="noopener">${isEn ? "Petter Days Site" : "Petter Days 官网"}</a>
        <a href="${esc(petterDays.siteOrigin)}/guide/" rel="noopener">${isEn ? "Guides" : "产品指南"}</a>
        <a href="${esc(petterDays.siteOrigin)}/privacy/" rel="noopener">${isEn ? "Privacy" : "隐私政策"}</a>
        <a href="${esc(petterDays.siteOrigin)}/support/" rel="noopener">${isEn ? "Support" : "支持"}</a>
        <a href="${esc(githubURL)}" rel="noopener">GitHub</a>
        <a href="mailto:${esc(contactEmail)}">${esc(contactEmail)}</a>
      </nav>
    </div>
  </footer>`;
}

function townEntry() {
  return `
    <section class="studio-town" aria-labelledby="town-title">
      <div class="town-intro">
        <div>
          <h2 id="town-title">宠物小镇</h2>
          <p>乔治和饼干喊你带毛孩子来玩。</p>
        </div>
        <div class="town-neighbors" aria-hidden="true">
          <img src="/town/assets/cat-sitting-v3.svg" alt="" width="104" height="104">
          <img src="/town/assets/dog-sitting.svg" alt="" width="104" height="104">
        </div>
        <a class="btn btn-primary" href="/town/" aria-label="逛逛宠物小镇">去逛逛 →</a>
      </div>
      <nav class="town-shops" aria-label="小镇快捷入口">
        <a href="/town/join/"><strong>深夜开发部</strong>给它办张工牌</a>
        <a href="/town/age/"><strong>时间研究所</strong>算算哪年同岁</a>
        <a href="/town/tailor/"><strong>皇家裁缝铺</strong>给它量量三围</a>
        <a href="/town/court/"><strong>宠物法庭</strong>请朋友来评理</a>
      </nav>
    </section>
`;
}

function renderHome(lang) {
  const isEn = lang === "en";
  const canonical = isEn ? `${origin}/en/` : `${origin}/`;
  const title = isEn
    ? `${brandName} — Independent Studio Behind Petter Days`
    : `${brandName} — 独立软件工作室 · Petter Days 出品方`;
  const description = isEn
    ? `${brandName} crafts quiet, local-first software for everyday life. Meet Petter Days, our privacy-first pet health and daily care app for iPhone and iPad.`
    : `${brandName} 专注打造安静、本地优先、尊重隐私的日常工具。代表作品 Petter Days：为长期照护设计的 iOS 宠物健康与日常档案应用。`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name: brandName,
        url: `${origin}/`,
        logo: `${origin}/assets/brand/wongkoo-mark.svg`,
        email: contactEmail,
        founder: {
          "@type": "Person",
          name: founder,
        },
        sameAs: [githubURL, `${petterDays.siteOrigin}/`, storeBaseURL],
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: brandName,
        publisher: { "@id": `${origin}/#organization` },
        inLanguage: ["zh-Hans", "en"],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${petterDays.siteOrigin}/#app`,
        name: petterDays.name,
        operatingSystem: "iOS, iPadOS",
        applicationCategory: "LifestyleApplication",
        url: `${petterDays.siteOrigin}/`,
        downloadUrl: storeBaseURL,
        publisher: { "@id": `${origin}/#organization` },
      },
    ],
  };

  const alternates = [
    { hreflang: "zh-Hans", href: `${origin}/` },
    { hreflang: "en", href: `${origin}/en/` },
    { hreflang: "x-default", href: `${origin}/` },
  ];

  const storeHref = campaignURL(homeCampaignToken);
  const srrHref = isEn ? "/en/tools/srr/" : "/tools/srr/";

  return `${headHtml({
    lang: isEn ? "en" : "zh-Hans",
    title,
    description,
    canonical,
    alternates,
    smartBannerArg: `${origin}/`,
    jsonLd,
  })}
<body>
  ${headerHtml({ lang, current: "home" })}
  <main id="main" class="container">
    <section class="hero">
      <p class="eyebrow">${isEn ? "Independent Software Studio" : "独立软件工作室"}</p>
      <h1>${isEn ? "Quiet, local-first tools built for real everyday care." : "专注打造安静、可靠、把数据还给用户的日常工具。"}</h1>
      <p class="lead">${isEn
        ? `${brandName} designs durable apps without dark patterns, forced accounts, or ad trackers. Our flagship app helps pet parents turn scattered daily moments into clear long-term health records.`
        : `${brandName} 坚持无强制账号、无广告追踪、无冗余打扰的产品原则。我们的旗舰作品 Petter Days，帮助每一位铲屎官把零散的日常记录沉淀为清晰可靠的长期健康档案。`}</p>
    </section>
${isEn ? "" : townEntry()}
    <section class="section" aria-labelledby="flagship-title">
      <div class="card flagship-card">
        <img class="app-icon" src="/assets/brand/petterdays-icon.png" alt="${esc(petterDays.name)}" width="96" height="96">
        <div>
          <div class="badge-row">
            <span class="pill">${isEn ? "Flagship App" : "旗舰作品"}</span>
            <span class="pill pill-sage">iPhone &amp; iPad</span>
            <span class="pill pill-neutral">${isEn ? "Local-First" : "本地优先"}</span>
          </div>
          <h2 id="flagship-title">${esc(petterDays.name)}</h2>
          <p class="flagship-copy">${isEn
            ? "Track litter, weight, medications, vet visits, resting respiratory rate, walks, care schedules, and supply inventory in one calm archive. Core tracking works completely offline; optional iCloud sync lets subscribed family members collaborate."
            : "将尿便、体重、用药、就诊、静息呼吸、遛弯、照护计划与用品库存整合在同一份清爽档案中。核心记录完全离线可用，备份、恢复与导出永久免费；需要多人协同时再按需开启私人 iCloud 同步。"}</p>
          <ul class="feature-chips">
            <li>${isEn ? "No developer account required" : "无需注册账号，打开即用"}</li>
            <li>${isEn ? "Free full backup, restore & export" : "完整备份、恢复与导出永久免费"}</li>
            <li>${isEn ? "NFC tap-to-log presets & custom types" : "支持自定义记录类型与 NFC 一碰速记"}</li>
            <li>${isEn ? "Exportable vet summary PDF packs" : "就诊前一键整理趋势与兽医 PDF 资料包"}</li>
          </ul>
          <div class="actions">
            <a class="btn btn-primary" href="${esc(storeHref)}" rel="noopener">${isEn ? "Download on App Store" : "前往 App Store 下载"}</a>
            <a class="btn btn-secondary" href="${esc(petterDays.siteOrigin)}/" rel="noopener">${isEn ? "Visit petterdays.app" : "访问 Petter Days 官网"}</a>
          </div>
          <div class="sub-links">
            <a href="${esc(petterDays.siteOrigin)}/guide/" rel="noopener">${isEn ? "Feature guide" : "探索功能指南"}</a>
            <a href="${esc(petterDays.siteOrigin)}/guide/nfc/" rel="noopener">${isEn ? "NFC stickers guide" : "NFC 贴纸教程"}</a>
            <a href="${esc(petterDays.siteOrigin)}/guide/our-story/" rel="noopener">${isEn ? "Developer story" : "开发者故事"}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="tool-title">
      <div class="tool-callout">
        <div>
          <p class="eyebrow">${isEn ? "Free Web Utility" : "免费网页小工具"}</p>
          <h2 id="tool-title">${isEn ? "Pet Resting Respiratory Rate (SRR) Timer" : "宠物静息呼吸频率（SRR）30 秒计时器"}</h2>
          <p>${isEn
            ? "Count your sleeping cat or dog's breaths directly in the browser with one thumb. Supports 15s / 30s / 60s presets, dark mode for night checks, and zero data upload."
            : "打开浏览器就能用大拇指轻点计数，支持 15 / 30 / 60 秒档位、夜间深色模式与本次会话均值，纯本地计算、不上传任何数据。"}</p>
        </div>
        <a class="btn btn-primary" href="${srrHref}">${isEn ? "Open Timer" : "立即使用"} →</a>
      </div>
    </section>

    <section class="section" aria-labelledby="principles-title">
      <div class="section-header">
        <p class="eyebrow">${isEn ? "How We Build" : "产品原则"}</p>
        <h2 id="principles-title">${isEn ? "Three commitments behind every release" : "我们坚持的三件事"}</h2>
      </div>
      <div class="grid-3">
        <article class="mini-card">
          <span class="index">01</span>
          <h3>${isEn ? "Your data stays yours" : "数据首先属于你"}</h3>
          <p>${isEn
            ? "Private pet health records live on your device and optionally in your own iCloud—never sold, never used to train ads."
            : "宠物健康档案保存在你的设备和私人 iCloud 中，核心备份与导出能力永远免费，不把用户数据锁进封闭后台。"}</p>
        </article>
        <article class="mini-card">
          <span class="index">02</span>
          <h3>${isEn ? "Honest boundaries" : "克制与清晰边界"}</h3>
          <p>${isEn
            ? "Observation tools are labeled clearly as non-medical helpers, with complete audit trails and timestamps on every entry."
            : "辅助观察工具明确标注非医疗诊断边界；每条记录保留时间、来源和修改历史，减少焦虑、增强判断依据。"}</p>
        </article>
        <article class="mini-card">
          <span class="index">03</span>
          <h3>${isEn ? "Built for the long haul" : "为长期照护而设计"}</h3>
          <p>${isEn
            ? "Fast offline workflows, calm typography, and zero bloat—crafted to remain dependable years into your pet's life."
            : "轻量、快速、离线可用，不靠堆砌指标博眼球，而是陪你稳定走过宠物相伴的很多年。"}</p>
        </article>
      </div>
    </section>

    <section class="section" aria-labelledby="contact-title">
      <div class="card contact-card">
        <div>
          <p class="eyebrow">${isEn ? "Contact & Press" : "联系与合作"}</p>
          <h2 id="contact-title">${isEn ? "Get in touch with WongKoo" : "与 WongKoo 工作室联系"}</h2>
          <p>${isEn
            ? "Questions, media inquiries, app review coverage, or product feedback are welcome. For Petter Days data support, visit the official support page first."
            : "欢迎产品交流、媒体评测、博主合作与反馈建议。如需 Petter Days 使用帮助，也可先查看官网支持页。"}</p>
        </div>
        <div class="contact-links">
          <a class="btn btn-primary" href="mailto:${esc(contactEmail)}">${isEn ? "Send Email" : "发送邮件"}</a>
          <a class="btn btn-secondary" href="${esc(githubURL)}" rel="noopener">GitHub</a>
        </div>
      </div>
    </section>
  </main>
  ${footerHtml({ lang })}
</body>
</html>
`;
}

function renderSrr(lang) {
  const isEn = lang === "en";
  const canonical = isEn ? `${origin}/en/tools/srr/` : `${origin}/tools/srr/`;
  const title = isEn
    ? `Pet Resting Respiratory Rate (SRR) Timer · ${brandName}`
    : `宠物静息呼吸频率（SRR）在线计时器 · ${brandName}`;
  const description = isEn
    ? "Free browser-based sleeping respiratory rate counter for cats and dogs. Tap each breath for 15, 30, or 60 seconds to estimate breaths per minute privately."
    : "免费、免登录的猫狗静息呼吸频率（SRR）网页计时器。支持 15 / 30 / 60 秒轻点计数，纯本地计算次/分并附参考区间说明。";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: isEn ? "Pet Resting Respiratory Rate Timer" : "宠物静息呼吸频率计时器",
    url: canonical,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: brandName,
      url: `${origin}/`,
    },
  };

  const alternates = [
    { hreflang: "zh-Hans", href: `${origin}/tools/srr/` },
    { hreflang: "en", href: `${origin}/en/tools/srr/` },
    { hreflang: "x-default", href: `${origin}/tools/srr/` },
  ];

  const srrAppStore = campaignURL("wk_srr");

  return `${headHtml({
    lang: isEn ? "en" : "zh-Hans",
    title,
    description,
    canonical,
    alternates,
    smartBannerArg: canonical,
    jsonLd,
    moduleScript: "/assets/srr.js",
  })}
<body>
  ${headerHtml({ lang, current: "srr" })}
  <main id="main" class="container">
    <section class="hero-narrow">
      <p class="eyebrow">${isEn ? "Free Pet Utility · Runs Locally" : "免费小工具 · 纯本地计算"}</p>
      <h1>${isEn ? "Resting Respiratory Rate Timer" : "宠物静息呼吸频率（SRR）计时器"}</h1>
      <p class="lead">${isEn
        ? "Measure your sleeping cat or dog's breathing rate quietly with one hand. Nothing is uploaded, stored on a server, or tracked."
        : "在宠物熟睡时单手轻点记录呼吸起伏，自动换算每分钟呼吸次数。无需登录，不上传任何数据。"}</p>
    </section>

    <div id="srr-root" class="srr-shell" data-lang="${isEn ? "en" : "zh"}">
      <section class="srr-panel" aria-label="${isEn ? "Respiratory counter" : "呼吸计数器"}">
        <div class="srr-controls">
          <div class="control-group">
            <span class="control-label">${isEn ? "Pet" : "宠物类型"}</span>
            <div class="segmented" role="group" aria-label="${isEn ? "Pet species" : "宠物类型"}">
              <button type="button" class="seg-btn" data-species="cat" aria-pressed="true">${isEn ? "Cat" : "猫咪"}</button>
              <button type="button" class="seg-btn" data-species="dog" aria-pressed="false">${isEn ? "Dog" : "狗狗"}</button>
            </div>
          </div>
          <div class="control-group">
            <span class="control-label">${isEn ? "Duration" : "计时时长"}</span>
            <div class="segmented" role="group" aria-label="${isEn ? "Countdown duration" : "计时时长"}">
              <button type="button" class="seg-btn" data-duration="15" aria-pressed="false">15s</button>
              <button type="button" class="seg-btn" data-duration="30" aria-pressed="true">30s</button>
              <button type="button" class="seg-btn" data-duration="60" aria-pressed="false">60s</button>
            </div>
          </div>
        </div>

        <div class="srr-readout">
          <span class="srr-timer-label">${isEn ? "Remaining" : "剩余时间"}</span>
          <span id="srr-timer" class="srr-timer" aria-live="off">30.0s</span>
        </div>
        <progress id="srr-progress" class="srr-progress" max="30" value="0"></progress>

        <button type="button" id="srr-tap-pad" class="tap-pad">
          <span id="srr-count" class="tap-count" aria-live="polite">0</span>
          <span id="srr-tap-title" class="tap-title">${isEn ? "Tap on the first breath to start" : "观察到一次完整起伏时轻点开始"}</span>
          <span id="srr-tap-hint" class="tap-hint">${isEn ? "One full rise + fall = 1 tap. Keyboard Space also works." : "吸气起伏 + 呼气回落计为 1 次 · 电脑端可按空格键"}</span>
        </button>

        <div class="srr-toolbar">
          <div class="contact-links">
            <button type="button" id="srr-undo-btn" class="btn btn-secondary" disabled>${isEn ? "Undo (-1)" : "撤销 -1"}</button>
            <button type="button" id="srr-reset-btn" class="btn btn-ghost" disabled>${isEn ? "Reset" : "重置"}</button>
          </div>
          <span class="srr-timer-label">${isEn ? "Tip: 30s × 2 = breaths/min" : "换算公式：次数 ÷ 秒数 × 60"}</span>
        </div>
      </section>

      <section id="srr-result" class="srr-result" hidden aria-live="polite">
        <div class="srr-result-top">
          <div>
            <span id="srr-bpm" class="srr-bpm-value">0</span><span class="srr-bpm-unit">${isEn ? "breaths/min" : "次/分"}</span>
            <div id="srr-result-meta" class="srr-timer-label"></div>
          </div>
          <span id="srr-badge" class="pill pill-sage"></span>
        </div>
        <p id="srr-result-desc" class="srr-result-desc"></p>
        <div class="actions">
          <button type="button" id="srr-restart-btn" class="btn btn-primary">${isEn ? "Measure again" : "再测一次"}</button>
          <button type="button" id="srr-copy-btn" class="btn btn-secondary">${isEn ? "Copy result" : "复制结果文本"}</button>
        </div>
        <div class="medical-callout">
          ${isEn
            ? "Reference note: This tool is for everyday observation only and is not a medical diagnosis. Individual pets vary—always consult a veterinarian if breathing looks labored, fast, or abnormal."
            : "非医疗声明：本工具仅用于日常观察辅助，不构成医疗诊断，也不能替代专业兽医意见。每只宠物的正常基线不同；如出现张口呼吸、腹部用力起伏、持续急促或精神异常，请立即联系兽医。"}
        </div>
      </section>

      <section id="srr-history-card" class="srr-panel" hidden>
        <div class="srr-result-top">
          <h3>${isEn ? "This session" : "本次页面记录"}</h3>
          <span id="srr-history-avg" class="srr-timer-label"></span>
        </div>
        <ul id="srr-history-list" class="history-list"></ul>
      </section>

      <section class="card srr-cta">
        <img class="app-icon" src="/assets/brand/petterdays-icon.png" alt="${esc(petterDays.name)}" width="64" height="64">
        <div class="srr-cta-body">
          <h3>${isEn ? "Save long-term trends in Petter Days" : "想保存长期呼吸趋势？试试 Petter Days"}</h3>
          <p>${isEn
            ? "Keep breathing logs alongside weight, meds, litter habits, and vet visit PDF packs—offline-first on iPhone and iPad."
            : "把每次静息呼吸和体重、用药、尿便记录放在一起，复查前一键导出趋势与兽医 PDF 资料包。"}</p>
        </div>
        <a class="btn btn-primary" href="${esc(srrAppStore)}" rel="noopener">${isEn ? "Get Petter Days" : "免费下载 App"}</a>
      </section>

      <section class="section">
        <h2>${isEn ? "Tips for an accurate count" : "如何测得更准确"}</h2>
        <div class="guide-tips">
          <article class="guide-tip">
            <h3>${isEn ? "1. Deep sleep only" : "1. 确认处于熟睡"}</h3>
            <p>${isEn
              ? "Wait until your pet has been resting quietly for 10+ minutes. Avoid measuring right after play, purring, or dreaming."
              : "在安静入睡 10 分钟后测量；避免在刚运动完、呼噜震动或明显做梦抽动时计数。"}</p>
          </article>
          <article class="guide-tip">
            <h3>${isEn ? "2. One rise and fall = 1" : "2. 一起一伏算 1 次"}</h3>
            <p>${isEn
              ? "Watch the chest or belly gently rise and drop back down. Count the full cycle as one single tap."
              : "观察胸腹部的缓慢起伏：吸气抬起并呼气回落完整一次，轻点 1 下屏幕。"}</p>
          </article>
          <article class="guide-tip">
            <h3>${isEn ? "3. Track your pet's baseline" : "3. 关注自身基线变化"}</h3>
            <p>${isEn
              ? "A steady upward trend over several days matters more to your vet than one isolated reading."
              : "比起单次数字，连续几天是否较平时基线明显升高，对兽医更有参考价值。"}</p>
          </article>
        </div>
      </section>
    </div>
  </main>
  ${footerHtml({ lang })}
</body>
</html>
`;
}

function renderChannelPage(channel) {
  const storeUrl = campaignURL(channel.campaignToken);
  const pageUrl = `${origin}/${channel.slug}/`;
  const title = `${petterDays.name} · ${channel.labelZh}`;
  const description = channel.noteZh;

  const secondaryLink = channel.secondaryHref
    ? `<a class="btn btn-secondary" href="${esc(channel.secondaryHref)}" rel="noopener">${esc(channel.secondaryLabelZh)}</a>`
    : `<a class="btn btn-secondary" href="${esc(petterDays.siteOrigin)}/" rel="noopener">浏览 Petter Days 官网</a>`;

  return `${headHtml({
    lang: "zh-Hans",
    title,
    description,
    canonical: pageUrl,
    robots: "noindex,nofollow",
    moduleScript: "/assets/go.js",
  })}
<body class="go-page">
  <div id="inapp-guide" class="inapp-guide" hidden role="status" aria-live="polite">
    <div class="inapp-guide-inner">
      <div>
        <strong id="inapp-guide-title">检测到当前在内置浏览器中打开</strong>
        <p id="inapp-guide-text">请点击右上角 ⋯ 菜单，选择「在 Safari / 默认浏览器中打开」，即可直接前往 App Store 下载。</p>
      </div>
      <span class="inapp-arrow" aria-hidden="true">↗</span>
    </div>
  </div>

  <main id="go-root" class="go-main" data-store-url="${esc(storeUrl)}" data-channel="${esc(channel.slug)}" data-lang="zh">
    <section class="go-card">
      <img class="app-icon" src="/assets/brand/petterdays-icon.png" alt="${esc(petterDays.name)}" width="84" height="84">
      <div class="badge-row">
        <span class="pill">${esc(channel.labelZh)}</span>
        <span class="pill pill-neutral">iOS · iPadOS</span>
      </div>
      <h1>${esc(petterDays.name)}</h1>
      <p class="go-note">${esc(channel.noteZh)}</p>
      <p id="go-status" class="go-status" aria-live="polite">点击下方按钮前往 App Store 下载 Petter Days。</p>
      <div class="go-actions">
        <a class="btn btn-primary" href="${esc(storeUrl)}" rel="noopener">前往 App Store 下载</a>
        ${secondaryLink}
        <button type="button" id="copy-link-btn" class="btn btn-ghost">复制当前链接</button>
      </div>
      <div class="go-meta">
        <a href="/tools/srr/">免费呼吸计时器</a>
        <a href="/">WongKoo 工作室</a>
        <a href="${esc(petterDays.siteOrigin)}/privacy/" rel="noopener">隐私设计</a>
      </div>
    </section>
  </main>
</body>
</html>
`;
}

function renderNotFound() {
  return `${headHtml({
    lang: "zh-Hans",
    title: `页面不存在 · ${brandName}`,
    description: "找不到这个页面。",
    canonical: `${origin}/404.html`,
    robots: "noindex,nofollow",
  })}
<body>
  ${headerHtml({ lang: "zh", current: "" })}
  <main id="main" class="container">
    <section class="hero">
      <p class="eyebrow">404</p>
      <h1>这里没有找到你要的页面。</h1>
      <p class="lead">链接地址可能已变更。你可以返回 WongKoo 首页、打开免费的静息呼吸计时器，或直接前往 Petter Days 下载入口。</p>
      <div class="actions">
        <a class="btn btn-primary" href="/">返回首页</a>
        <a class="btn btn-secondary" href="/tools/srr/">呼吸计时器</a>
        <a class="btn btn-secondary" href="/app/">下载 Petter Days</a>
      </div>
    </section>
  </main>
  ${footerHtml({ lang: "zh" })}
</body>
</html>
`;
}

async function writePage(relPath, content) {
  const fullPath = join(out, relPath);
  await mkdir(dirname(fullPath), { recursive: true });
  await writeFile(fullPath, content, "utf8");
}

// 1. Clean & copy static assets
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, "static"), out, { recursive: true });
await cp(join(root, "town", "public"), join(out, "town"), { recursive: true });

// 2. Indexable pages
await writePage("index.html", renderHome("zh"));
await writePage("en/index.html", renderHome("en"));
await writePage("tools/srr/index.html", renderSrr("zh"));
await writePage("en/tools/srr/index.html", renderSrr("en"));

// 3. Channel shortlink relay pages (noindex)
for (const channel of channels) {
  await writePage(`${channel.slug}/index.html`, renderChannelPage(channel));
}

// 4. 404 page
await writePage("404.html", renderNotFound());

// 5. sitemap.xml (indexable pages ONLY)
const indexableUrls = [
  `${origin}/`,
  `${origin}/en/`,
  `${origin}/tools/srr/`,
  `${origin}/en/tools/srr/`,
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableUrls.map((url) => `  <url><loc>${url}</loc><lastmod>${updatedDate}</lastmod></url>`).join("\n")}
</urlset>
`;
await writePage("sitemap.xml", sitemap);

// 6. llms.txt
const llmsTxt = `# ${brandName}

> Independent software studio founded by ${founder}. We build quiet, local-first tools that respect user privacy.

## Flagship Product
- [${petterDays.name}](${petterDays.siteOrigin}/): Local-first pet health & daily care tracking app for iPhone and iPad (no account required, free full backup/restore/export, optional iCloud family sync).
- [App Store Download](${storeBaseURL}): Official iOS & iPadOS App Store listing (ID ${petterDays.appStoreAppleID}).
- [Petter Days Full Documentation Index](${petterDays.siteOrigin}/llms.txt): Multilingual guides, NFC tutorials, privacy policy, and developer story.

## Free Browser Utility
- [Pet Resting Respiratory Rate (SRR) Timer (中文)](${origin}/tools/srr/): Client-side breath counter for sleeping cats and dogs. Zero upload, zero cookies.
- [Pet Resting Respiratory Rate (SRR) Timer (English)](${origin}/en/tools/srr/): English version of the sleeping respiratory rate counter.

## Contact
- Website: ${origin}/
- GitHub: ${githubURL}
- Email: ${contactEmail}
`;
await writePage("llms.txt", llmsTxt);

console.log(`Built ${brandName} site: ${indexableUrls.length} indexable pages + ${channels.length} channel relay pages → ${out}`);
