import { studioHome } from "./studio-home.mjs";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(root, "dist");
const config = JSON.parse(await readFile(join(root, "site.config.json"), "utf8"));

// The CDN and browsers cache /assets/ for a day. Change the URL with its bytes.
function assetURL(path) {
  const bytes = readFileSync(join(root, "static", path));
  const version = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
  return `${path}?v=${version}`;
}

const {
  origin,
  brandName,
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
  socialCover = "",
  jsonLd = null,
  moduleScript = "",
  studio = false,
}) {
  const ogImage = socialCover
    ? `${origin}/assets/editorial/${socialCover}.jpg`
    : `${origin}/assets/brand/petterdays-icon.png`;
  const altLinks = alternates
    .map((item) => `<link rel="alternate" hreflang="${esc(item.hreflang)}" href="${esc(item.href)}">`)
    .join("");
  const robotsMeta = robots
    ? `<meta name="robots" content="${esc(robots)}">`
    : `<meta name="robots" content="index, follow, max-image-preview:large">\n  <link rel="alternate" type="text/plain" title="llms.txt" href="${origin}/llms.txt">`;
  const bannerContent = smartBannerArg
    ? `app-id=${petterDays.appStoreAppleID}, app-argument=${smartBannerArg}`
    : `app-id=${petterDays.appStoreAppleID}`;
  const scriptTag = moduleScript ? `<script type="module" src="${esc(assetURL(moduleScript))}"></script>` : "";
  const ldTag = jsonLd ? jsonLdScript(jsonLd) : "";

  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#ffffff">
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
  ${socialCover ? `<meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(title)}">` : ""}
  <meta name="twitter:card" content="${socialCover ? 'summary_large_image' : 'summary'}">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/brand/initials-32.png">
  <link rel="apple-touch-icon" href="/assets/brand/${moduleScript === '/assets/go.js' ? 'petterdays-touch-icon.png' : 'initials-180.png'}">
  <link rel="stylesheet" href="${assetURL(studio ? '/assets/studio.css' : '/assets/styles.css')}">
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
        <span>${esc(brandName)}</span>
      </a>
      <div class="nav-links">
        <a href="${homeHref}"${current === "home" ? ' aria-current="page"' : ""}>${isEn ? "Home" : "首页"}</a>${townLink}
        <a href="${srrHref}"${current === "srr" ? ' aria-current="page"' : ""}>${isEn ? "SRR Timer" : "呼吸计时"}</a>
        <a href="${esc(petterDays.siteOrigin)}/${isEn ? "en/" : ""}" rel="noopener">${esc(petterDays.name)} ↗</a>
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
          <span>${esc(brandName)}</span>
        </a>
        <p class="footer-note">${isEn
          ? `Independent developer. No cookies or third-party trackers.`
          : `独立开发者。本站不使用 Cookie 或第三方追踪脚本。`}<br>© 2026 ${esc(brandName)}${icpHtml}</p>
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

function renderHome(lang) {
  const isEn = lang === "en";
  const canonical = isEn ? `${origin}/en/` : `${origin}/`;
  const title = isEn ? `${brandName} · Independent Developer` : `${brandName} · 独立开发者`;
  const description = isEn
    ? `iOS apps and web experiments by ${brandName}. Explore Petter Days, Pet Town and a browser-based breathing timer.`
    : `独立开发者 ${brandName} 的作品与实验。了解 Petter Days 养宠记录 App，去宠物小镇玩，或者给熟睡的猫狗数一数呼吸。`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${origin}/#developer`,
        name: brandName,
        url: `${origin}/`,
        jobTitle: "Independent Developer",
        email: contactEmail,
        sameAs: [githubURL, `${petterDays.siteOrigin}/`],
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: brandName,
        publisher: { "@id": `${origin}/#developer` },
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
        author: { "@id": `${origin}/#developer` },
        publisher: { "@id": `${origin}/#developer` },
      },
    ],
  };

  const alternates = [
    { hreflang: "zh-Hans", href: `${origin}/` },
    { hreflang: "en", href: `${origin}/en/` },
    { hreflang: "x-default", href: `${origin}/` },
  ];

  const storeHref = campaignURL(homeCampaignToken);
  return headHtml({
    lang: isEn ? "en" : "zh-Hans", title, description, canonical, alternates,
    jsonLd, studio: true, moduleScript: "/assets/studio.js", socialCover: "studio-cover"
  }) + studioHome({
    lang, name:esc(brandName), github:esc(githubURL), store:esc(storeHref),
    product:esc(petterDays.siteOrigin) + (isEn ? "/en" : ""),
    email:esc(contactEmail), icp:esc(icpNumber)
  });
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

  const faqs = isEn
    ? [
        [
          "What is a typical sleeping respiratory rate (SRR) for cats and dogs?",
          "In quiet deep sleep, healthy adult cats and dogs commonly breathe below 30 breaths per minute. Individual baselines vary, so track several calm readings and ask your veterinarian what range applies to your pet.",
        ],
        [
          "Why measure during deep sleep instead of when awake or purring?",
          "Activity, heat, excitement, dreaming, and purring all temporarily raise or obscure breathing counts. Waiting 10+ minutes into calm, quiet sleep produces consistent numbers you can compare across days.",
        ],
        [
          "Should I use the 15s, 30s, or 60s timer?",
          "30 seconds (count × 2) balances speed and accuracy for most pets. Choose 60 seconds when you want a full-minute count without multiplying, or 15 seconds if your pet wakes easily.",
        ],
        [
          "What should I do if the reading looks high?",
          "This counter is for everyday observation only and is not a veterinary diagnosis. If your pet shows open-mouth breathing, strong abdominal effort, distress, or persistently elevated sleeping rates above their normal baseline, contact a veterinarian promptly.",
        ],
      ]
    : [
        [
          "猫咪和狗狗正常的静息呼吸频率（SRR）大概是多少？",
          "成年健康猫狗在安静熟睡状态下，静息呼吸频率通常低于 30 次/分。每只宠物的个体基线不同，建议连续多天在相似状态下记录，并与兽医确认适合自家宠物的参考区间。",
        ],
        [
          "为什么一定要在熟睡时测，不能在清醒或打呼噜时测？",
          "刚活动完、环境闷热、紧张、做梦或猫咪打呼噜都会让胸腹起伏变快或难以分辨。安静熟睡 10 分钟后再测量，才能得到可横向对比的稳定基线。",
        ],
        [
          "15 秒、30 秒和 60 秒计时选哪个更合适？",
          "30 秒（次数 × 2）兼顾速度与准确度，适合大多数情况；想要免换算的完整分钟数可选 60 秒；如果宠物特别容易惊醒，可先用 15 秒快速估算。",
        ],
        [
          "测出来偏高怎么办？这个工具能代替看医生吗？",
          "不能。本工具仅用于日常观察辅助，不构成医疗诊断。如果宠物出现张口呼吸、腹部用力起伏、精神萎靡或静息呼吸连续多日高于平时基线，请及时联系兽医检查。",
        ],
      ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${canonical}#app`,
        name: isEn ? "Pet Resting Respiratory Rate Timer" : "宠物静息呼吸频率计时器",
        url: canonical,
        description,
        inLanguage: isEn ? "en" : "zh-Hans",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        publisher: {
          "@type": "Person",
          "@id": `${origin}/#developer`,
          name: brandName,
          url: `${origin}/`,
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        inLanguage: isEn ? "en" : "zh-Hans",
        mainEntity: faqs.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: isEn ? "Home" : "首页", item: isEn ? `${origin}/en/` : `${origin}/` },
          { "@type": "ListItem", position: 2, name: isEn ? "SRR Timer" : "呼吸计时器", item: canonical },
        ],
      },
    ],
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
    socialCover: isEn ? "breath-cover-en" : "breath-cover-zh",
  })}
<body>
  ${headerHtml({ lang, current: "srr" })}
  <main id="main" class="container">
    <section class="hero-narrow">
      <img class="srr-art" src="/assets/editorial/breath.webp" data-asset-id="editorial-breath" width="1536" height="1024" alt="">
      <p class="eyebrow">${isEn ? "Free Pet Utility · Runs Locally" : "免费小工具 · 纯本地计算"}</p>
      <h1>${isEn ? "Resting Respiratory Rate Timer" : "<span>宠物静息呼吸频率</span><span>（SRR）计时器</span>"}</h1>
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
      <section class="section">
        <h2>${isEn ? "Frequently asked questions" : "常见问题"}</h2>
        <div class="srr-faq-list">
          ${faqs.map(([q, a]) => `<details class="srr-faq"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n          ")}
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
        <a href="/">${esc(brandName)}</a>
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
      <p class="lead">链接地址可能已变更。你可以返回 ${esc(brandName)} 首页、打开免费的静息呼吸计时器，或直接前往 Petter Days 下载入口。</p>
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

> Independent developer of iOS apps and small web tools.

## Flagship Product
- [${petterDays.name}](${petterDays.siteOrigin}/): Local-first pet health & daily care tracking app for iPhone and iPad (no account required, free full backup/restore/export, optional iCloud family sync).
- [App Store Download](${storeBaseURL}): Official iOS & iPadOS App Store listing (ID ${petterDays.appStoreAppleID}).
- [Petter Days Documentation Index](${petterDays.siteOrigin}/llms.txt): Multilingual guides, NFC tutorials, pet stickers, privacy policy, and developer story.
- [Petter Days English Full Documentation](${petterDays.siteOrigin}/llms-en.txt): Compact English-only full text for AI assistants.
- [Petter Days Multilingual Full Documentation](${petterDays.siteOrigin}/llms-full.txt): All five languages in one document.

## Free Browser Tools
- [Pet Resting Respiratory Rate (SRR) Timer (中文)](${origin}/tools/srr/): Client-side breath counter for sleeping cats and dogs. Zero upload, zero cookies.
- [Pet Resting Respiratory Rate (SRR) Timer (English)](${origin}/en/tools/srr/): English version of the sleeping respiratory rate counter.
- [Pet Town (宠物小镇)](${petterDays.siteOrigin}/town/): Canonical home for pet age comparison, measurements, food price comparator, coat guide, and jury games (also mirrored at ${origin}/town/).

## Contact
- Website: ${origin}/
- GitHub: ${githubURL}
- Email: ${contactEmail}
`;
await writePage("llms.txt", llmsTxt);

console.log(`Built ${brandName} site: ${indexableUrls.length} indexable pages + ${channels.length} channel relay pages → ${out}`);
