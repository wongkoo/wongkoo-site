export function detectInAppBrowser(userAgent = "") {
  const ua = String(userAgent);
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && /Mobile/i.test(ua));

  const matchers = [
    { appKey: "wechat", re: /MicroMessenger/i, appNameZh: "微信", appNameEn: "WeChat" },
    { appKey: "xiaohongshu", re: /xhslink|XiaoHongShu|discover\//i, appNameZh: "小红书", appNameEn: "Xiaohongshu" },
    { appKey: "douyin", re: /Aweme|BytedanceWebview/i, appNameZh: "抖音", appNameEn: "Douyin" },
    { appKey: "qq", re: /QQ\/|MQQBrowser.*TBS/i, appNameZh: "QQ", appNameEn: "QQ" },
    { appKey: "weibo", re: /Weibo/i, appNameZh: "微博", appNameEn: "Weibo" },
    { appKey: "alipay", re: /AlipayClient/i, appNameZh: "支付宝", appNameEn: "Alipay" },
  ];

  for (const matcher of matchers) {
    if (matcher.re.test(ua)) {
      return {
        isInApp: true,
        appKey: matcher.appKey,
        appNameZh: matcher.appNameZh,
        appNameEn: matcher.appNameEn,
        isIOS,
      };
    }
  }

  return {
    isInApp: false,
    appKey: "browser",
    appNameZh: "浏览器",
    appNameEn: "Browser",
    isIOS,
  };
}

function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "readonly");
      area.className = "skip-link";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(area);
      if (ok) resolve();
      else reject(new Error("Copy failed"));
    } catch (err) {
      reject(err);
    }
  });
}

function initGoPage() {
  const root = document.getElementById("go-root");
  if (!root) return;

  const storeUrl = root.getAttribute("data-store-url") || "";
  const lang = root.getAttribute("data-lang") || "zh";
  const statusEl = document.getElementById("go-status");
  const guideEl = document.getElementById("inapp-guide");
  const guideTitleEl = document.getElementById("inapp-guide-title");
  const guideTextEl = document.getElementById("inapp-guide-text");
  const copyBtn = document.getElementById("copy-link-btn");

  const ua = navigator.userAgent || "";
  const info = detectInAppBrowser(ua);
  const isIPadDesktop = /Macintosh/i.test(ua) && Number(navigator.maxTouchPoints || 0) > 1;
  const isIOSDevice = info.isIOS || isIPadDesktop;

  if (info.isInApp) {
    if (guideEl) guideEl.hidden = false;
    if (guideTitleEl) {
      guideTitleEl.textContent = lang === "en"
        ? `Opened inside ${info.appNameEn}`
        : `检测到你正在使用${info.appNameZh}打开`;
    }
    if (guideTextEl) {
      guideTextEl.textContent = lang === "en"
        ? "Tap the menu in the top-right corner and choose “Open in Safari / Browser” to jump straight to the App Store."
        : "请点击右上角 ⋯ 菜单，选择「在 Safari / 默认浏览器中打开」，即可直接前往 App Store 下载。";
    }
    if (statusEl) {
      statusEl.textContent = lang === "en"
        ? "In-app browsers often block App Store redirects. Open in Safari or copy the link below."
        : "当前内置浏览器可能拦截商店跳转。请在 Safari 中打开，或先复制下方链接。";
    }
  } else if (isIOSDevice && storeUrl) {
    if (statusEl) {
      statusEl.textContent = lang === "en"
        ? "Opening the App Store… If nothing happens, tap the button below."
        : "正在为你打开 App Store… 如果没有自动跳转，请点击下方按钮。";
    }
    window.setTimeout(() => {
      window.location.replace(storeUrl);
    }, 250);
  } else if (statusEl) {
    statusEl.textContent = lang === "en"
      ? "Petter Days is available for iPhone and iPad. You can open the App Store page or visit our website below."
      : "Petter Days 适用于 iPhone 与 iPad。你可以点击打开 App Store 页面，或先浏览官网介绍。";
  }

  if (copyBtn) {
    const defaultLabel = copyBtn.textContent || "";
    let resetTimer = null;
    copyBtn.addEventListener("click", async () => {
      const targetUrl = window.location.href;
      try {
        await copyText(targetUrl);
        copyBtn.textContent = lang === "en" ? "Link copied" : "已复制当前链接";
      } catch {
        copyBtn.textContent = lang === "en" ? "Copy from address bar" : "请从地址栏复制链接";
      }
      if (resetTimer) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyBtn.textContent = defaultLabel;
      }, 2200);
    });
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGoPage);
  } else {
    initGoPage();
  }
}
