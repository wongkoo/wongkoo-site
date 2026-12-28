import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { detectInAppBrowser, townDownloadURL } from "../static/assets/go.js";
import { calculateBpm, evaluateSrr, formatResultText } from "../static/assets/srr.js";
import { checkTown } from "../town/check.mjs";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, "dist");
const config = JSON.parse(await readFile(join(root, "site.config.json"), "utf8"));

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function listFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listFiles(full)));
    } else {
      results.push(full);
    }
  }
  return results;
}

// 1. Verify required core files exist
const requiredFiles = [
  "index.html",
  "en/index.html",
  "tools/srr/index.html",
  "en/tools/srr/index.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
  "llms.txt",
  "_headers",
  "_redirects",
  "assets/styles.css",
  "assets/go.js",
  "assets/srr.js",
  "assets/brand/initials-180.png", "assets/brand/initials-32.png",
  "assets/editorial/studio-cover.jpg",
  "assets/editorial/breath-cover-zh.jpg", "assets/editorial/breath-cover-en.jpg",
  "assets/editorial/meal.webp", "assets/editorial/breath.webp",
  "town/assets/editorial/night.webp", "town/assets/editorial/court.webp",
  "assets/studio.css", "assets/studio.js",
  "assets/brand/petterdays-icon.png",
  "assets/brand/petterdays-touch-icon.png",
];
for (const ch of config.channels) {
  requiredFiles.push(`${ch.slug}/index.html`);
}
for (const rel of requiredFiles) {
  assert.ok(await exists(join(dist, rel)), `Missing built file: ${rel}`);
}

// 2. Validate sitemap.xml, robots.txt, llms.txt, _headers, _redirects
const sitemap = await readFile(join(dist, "sitemap.xml"), "utf8");
assert.ok(sitemap.includes("<loc>https://wongkoo.group/</loc>"), "sitemap missing root");
assert.ok(sitemap.includes("<loc>https://wongkoo.group/en/</loc>"), "sitemap missing /en/");
assert.ok(sitemap.includes("<loc>https://wongkoo.group/tools/srr/</loc>"), "sitemap missing /tools/srr/");
assert.ok(sitemap.includes("<loc>https://wongkoo.group/en/tools/srr/</loc>"), "sitemap missing /en/tools/srr/");
for (const ch of config.channels) {
  assert.ok(!sitemap.includes(`/${ch.slug}/</loc>`), `noindex channel /${ch.slug}/ must not be in sitemap`);
}

const robots = await readFile(join(dist, "robots.txt"), "utf8");
assert.ok(robots.includes("Sitemap: https://wongkoo.group/sitemap.xml"), "robots.txt missing sitemap");

const llms = await readFile(join(dist, "llms.txt"), "utf8");
assert.ok(llms.includes("https://petterdays.app/llms.txt"), "llms.txt missing petterdays.app/llms.txt");

const headers = await readFile(join(dist, "_headers"), "utf8");
assert.ok(headers.includes("Content-Security-Policy:"), "_headers missing CSP");
assert.match(headers, /; connect-src 'self';/, "_headers CSP must allow only same-origin connections");
for (const ch of config.channels) {
  assert.ok(headers.includes(`/${ch.slug}/*`), `_headers missing rule for /${ch.slug}/*`);
}

const redirects = await readFile(join(dist, "_redirects"), "utf8");
assert.ok(redirects.includes("/srr /tools/srr/ 301"), "_redirects missing /srr");
assert.ok(redirects.includes("/download /app/ 301"), "_redirects missing /download");

// 3. The town has its own campaign rules and shared cross-site checks.
await checkTown(new URL("../dist/", import.meta.url), "wongkoo.group");
const studioHome = await readFile(join(dist, "index.html"), "utf8");
for (const path of ["/town/", "/town/join/", "/town/age/", "/town/tailor/", "/town/court/"]) {
  assert.ok(studioHome.includes(`href="${path}"`), `Missing home link: ${path}`);
  assert.ok(await exists(join(dist, path, "index.html")), `Missing town page: ${path}`);
}
assert.ok(!sitemap.includes(`${config.origin}/town/`), "Town canonical URLs belong to petterdays.app");

// Scan studio pages for CSP hygiene, JSON-LD validity, local links, and campaign URLs
const allFiles = await listFiles(dist);
const htmlFiles = allFiles.filter((f) => f.endsWith(".html") && !f.startsWith(join(dist, "town", "/")));
assert.ok(htmlFiles.length >= 5 + config.channels.length, "Unexpectedly low HTML page count");

const channelRelSet = new Set(config.channels.map((ch) => `${ch.slug}/index.html`));
let campaignLinkCount = 0;

for (const file of htmlFiles) {
  const rel = file.slice(dist.length + 1);
  const html = await readFile(file, "utf8");

  const content = html.replace(/https?:\/\/[^"<>\s]+/g, "");
  assert.doesNotMatch(content, /WongKoo/i, "Unexpected old brand on "+rel);
  assert.ok(html.includes('property="og:site_name" content="ZhenHui Wang"'));
  const home = rel === "index.html" || rel === "en/index.html";
  const srr = rel === "tools/srr/index.html" || rel === "en/tools/srr/index.html";
  const js = home ? "studio.js" : srr ? "srr.js" : channelRelSet.has(rel) ? "go.js" : null;
  for (const asset of [home ? "studio.css" : "styles.css", js].filter(Boolean)) {
    const attr = asset.endsWith(".css") ? "href" : "src";
    const bytes = await readFile(join(dist, "assets", asset));
    const version = createHash("sha256").update(bytes).digest("hex").slice(0, 16);
    assert.ok(html.includes(`${attr}="/assets/${asset}?v=${version}"`), `Missing or stale ${asset} on ${rel}`);
  }
  if (home || srr) {
    const cover = home ? "studio-cover" : rel.startsWith("en/") ? "breath-cover-en" : "breath-cover-zh";
    const url = `${config.origin}/assets/editorial/${cover}.jpg`;
    assert.ok(html.includes(`property="og:image" content="${url}"`), `Unexpected share image on ${rel}`);
    assert.ok(html.includes(`name="twitter:image" content="${url}"`));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
    assert.ok(html.includes('rel="alternate" type="text/plain" title="llms.txt" href="https://wongkoo.group/llms.txt"'));
    assert.ok(html.includes('src="/assets/editorial/breath.webp"'));
  }
  if (srr) {
    assert.ok(html.includes('"@type":"FAQPage"'), `SRR page ${rel} missing FAQPage schema`);
  }
  if (home) {
    for (const art of ["/assets/editorial/meal.webp", "/town/assets/editorial/night.webp", "/town/assets/editorial/court.webp"]) {
      assert.ok(html.includes(`src="${art}"`), `Missing ${art} on ${rel}`);
    }
    assert.doesNotMatch(html, /story-off-duty|story-snack-mystery|class="cover (?:pass|breath)"/);
    assert.ok(html.includes('class="signature"'));
    assert.doesNotMatch(html, /<canvas|sculpture|Zhenhui wang/);
    assert.doesNotMatch(html, /role="search"|type="search"|id="search"|data-search=|assets\/search\.js/);
    const prefix = rel.startsWith('en/') ? '/en/' : '/';
    assert.ok(html.includes(`href="${config.petterDays.siteOrigin}${prefix}"`));
    assert.ok(html.includes(`href="${prefix}tools/srr/"`));
    assert.ok(html.includes(`ct=${config.homeCampaignToken}&amp;mt=8`));
    for (const slug of ["join", "age", "court", "tailor", "coats", "spot", "food", "toxic", "water"]) {
      assert.ok(html.includes(`href="/town/${slug}/"`));
    }
    for (const id of ["work", "product", "lab", "about"]) {
      assert.ok(html.includes(`id="${id}"`), `Missing ${id} in ${rel}`);
    }
  }
  // No inline event handlers
  assert.ok(!/\son[a-z]+\s*=/i.test(html), `Inline event handler found in ${rel}`);
  // No inline style attributes
  assert.ok(!/\sstyle\s*=/i.test(html), `Inline style attribute found in ${rel}`);

  // Check script tags: only external src or application/ld+json
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = scriptRe.exec(html)) !== null) {
    const attrs = match[1];
    const body = match[2].trim();
    if (/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) {
      const parsed = JSON.parse(body);
      assert.ok(parsed && typeof parsed === "object", `Invalid JSON-LD object in ${rel}`);
    } else if (/\bsrc\s*=\s*["'][^"']+["']/i.test(attrs)) {
      assert.equal(body, "", `External script tag must have empty body in ${rel}`);
    } else {
      assert.fail(`Forbidden inline script tag in ${rel}`);
    }
  }

  // Check local href="/..." and src="/..." resolve in dist
  const localRefRe = /\b(?:href|src)\s*=\s*["'](\/(?!\/)[^"'#?]*)/gi;
  while ((match = localRefRe.exec(html)) !== null) {
    const refPath = match[1];
    if (refPath === "/") {
      assert.ok(await exists(join(dist, "index.html")), `Broken root link in ${rel}`);
      continue;
    }
    const clean = refPath.replace(/^\//, "");
    const foundFile = await exists(join(dist, clean));
    const foundIndex = await exists(join(dist, clean, "index.html"));
    assert.ok(foundFile || foundIndex, `Broken local reference "${refPath}" in ${rel}`);
  }

  // Check App Store campaign links
  const storeRe = /href\s*=\s*["'](https:\/\/apps\.apple\.com\/[^"']+)["']/gi;
  while ((match = storeRe.exec(html)) !== null) {
    const url = match[1].replaceAll("&amp;", "&");
    assert.ok(url.includes(`id${config.petterDays.appStoreAppleID}`), `Missing App Store ID in ${rel}: ${url}`);
    assert.ok(url.includes(`pt=${config.petterDays.providerToken}`), `Missing provider token in ${rel}: ${url}`);
    assert.ok(url.includes("mt=8"), `Missing mt=8 in ${rel}: ${url}`);
    assert.ok(/[?&]ct=wk_[a-z0-9_]+/.test(url), `Invalid campaign token in ${rel}: ${url}`);
    campaignLinkCount += 1;
  }

  // Ensure channel relay pages are noindex
  if (channelRelSet.has(rel)) {
    assert.ok(
      html.includes('<meta name="robots" content="noindex,nofollow">'),
      `Channel relay page ${rel} missing noindex,nofollow`
    );
  }
}

assert.ok(campaignLinkCount > config.channels.length, "Expected campaign links on home, SRR, and channel pages");

// 4. Unit test detectInAppBrowser (go.js)
{
  const wechat = detectInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) MicroMessenger/8.0.50");
  assert.equal(wechat.isInApp, true);
  assert.equal(wechat.appKey, "wechat");
  assert.equal(wechat.isIOS, true);

  const xhs = detectInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) discover/8.42 XiaoHongShu");
  assert.equal(xhs.isInApp, true);
  assert.equal(xhs.appKey, "xiaohongshu");

  const douyin = detectInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Aweme_31.0.0 BytedanceWebview");
  assert.equal(douyin.isInApp, true);
  assert.equal(douyin.appKey, "douyin");

  const weibo = detectInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) Weibo (iPhone16,1__weibo__14.8.0)");
  assert.equal(weibo.isInApp, true);
  assert.equal(weibo.appKey, "weibo");

  const safari = detectInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 Version/18.2 Mobile/15E148 Safari/604.1");
  assert.equal(safari.isInApp, false);
  assert.equal(safari.isIOS, true);

  const macChrome = detectInAppBrowser("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36");
  assert.equal(macChrome.isInApp, false);
  assert.equal(macChrome.isIOS, false);
}

const wxDownload = "https://apps.apple.com/app/apple-store/id6802897091?pt=117877977&ct=wk_wx&mt=8";
for (const via of ["town", "join", "age", "tailor", "court", "coats", "spot", "food", "toxic", "water"]) {
  assert.equal(townDownloadURL(wxDownload, "wx", via), wxDownload.replace("wk_wx", "wk_wx_" + via));
}
assert.equal(townDownloadURL(wxDownload, "wx", "unknown"), wxDownload);
assert.equal(townDownloadURL(wxDownload, "wx", null), wxDownload);
assert.equal(townDownloadURL(wxDownload, "app", "join"), wxDownload);

// 5. Unit test calculateBpm, evaluateSrr, formatResultText (srr.js)
{
  assert.equal(calculateBpm(0, 30), 0);
  assert.equal(calculateBpm(10, 30), 20);
  assert.equal(calculateBpm(15, 30), 30);
  assert.equal(calculateBpm(16, 30), 32);
  assert.equal(calculateBpm(20, 30), 40);
  assert.equal(calculateBpm(7, 15), 28);
  assert.equal(calculateBpm(24, 60), 24);

  assert.equal(evaluateSrr(0, 0, "cat").band, "incomplete");
  assert.equal(evaluateSrr(6, 3, "cat").band, "incomplete");
  assert.equal(evaluateSrr(30, 15, "cat").band, "normal");
  assert.equal(evaluateSrr(32, 16, "dog").band, "elevated");
  assert.equal(evaluateSrr(39, 39, "dog").band, "elevated");
  assert.equal(evaluateSrr(40, 20, "cat").band, "high");

  const zhText = formatResultText({ lang: "zh", species: "cat", bpm: 24, count: 12, durationSec: 30, timestamp: "22:15:00" });
  assert.ok(zhText.includes(config.brandName) && zhText.includes("24 次/分") && zhText.includes("猫咪"), "Chinese result formatting failed");
  const enText = formatResultText({ lang: "en", species: "dog", bpm: 28, count: 14, durationSec: 30, timestamp: "22:15:00" });
  assert.ok(enText.includes("28 breaths/min") && enText.includes("Dog"), "English result formatting failed");
}

console.log(`Checks passed: ${htmlFiles.length} studio HTML files, ${campaignLinkCount} campaign links, CSP/JSON-LD/links clean, JS unit tests green.`);
