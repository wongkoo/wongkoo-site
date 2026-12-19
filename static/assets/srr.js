export function calculateBpm(count, durationSec) {
  const safeCount = Math.max(0, Number(count) || 0);
  const safeDuration = Number(durationSec) || 0;
  if (safeDuration <= 0 || safeCount <= 0) return 0;
  return Math.round((safeCount / safeDuration) * 60);
}

export function evaluateSrr(bpm, count, species = "cat") {
  const safeBpm = Number(bpm) || 0;
  const safeCount = Number(count) || 0;
  const safeSpecies = species === "dog" ? "dog" : "cat";

  if (safeCount <= 0 || safeBpm < 8) {
    return { band: "incomplete", bpm: safeBpm, count: safeCount, species: safeSpecies };
  }
  if (safeBpm <= 30) {
    return { band: "normal", bpm: safeBpm, count: safeCount, species: safeSpecies };
  }
  if (safeBpm <= 39) {
    return { band: "elevated", bpm: safeBpm, count: safeCount, species: safeSpecies };
  }
  return { band: "high", bpm: safeBpm, count: safeCount, species: safeSpecies };
}

export function formatResultText({ lang = "zh", species = "cat", bpm = 0, count = 0, durationSec = 30, timestamp = "" }) {
  const isEn = lang === "en";
  const speciesLabel = isEn ? (species === "dog" ? "Dog" : "Cat") : (species === "dog" ? "狗狗" : "猫咪");
  const stamp = timestamp ? ` (${timestamp})` : "";
  if (isEn) {
    return `Pet Resting Respiratory Rate${stamp}: ${bpm} breaths/min (${speciesLabel}, ${count} taps in ${durationSec}s) — Measured via wongkoo.group/tools/srr/`;
  }
  return `宠物静息呼吸频率${stamp}：${bpm} 次/分（${speciesLabel}，${durationSec} 秒内记录 ${count} 次）—— 由 wongkoo.group/tools/srr/ 辅助记录`;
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

function formatClock(date) {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

function getBandCopy(band, species, lang) {
  const isEn = lang === "en";
  const pet = isEn ? (species === "dog" ? "dogs" : "cats") : (species === "dog" ? "狗狗" : "猫咪");
  const map = {
    incomplete: {
      pillClass: "pill pill-neutral",
      badge: isEn ? "Insufficient count" : "记录次数偏少",
      desc: isEn
        ? "Too few breaths were recorded to produce a meaningful estimate. Wait until your pet is deeply asleep and try again."
        : "本次点击次数偏少（换算频率低于 8 次/分），建议确认宠物处于熟睡且腹部起伏清晰可见时重新计数。",
    },
    normal: {
      pillClass: "pill pill-sage",
      badge: isEn ? "Typical resting range" : "常见静息参考范围",
      desc: isEn
        ? `For most healthy sleeping ${pet}, a resting respiratory rate below 30 breaths/min is commonly considered typical. Keep tracking patterns over time.`
        : `多数健康熟睡${pet}的静息呼吸频率通常在 30 次/分以下。建议在安静环境中多次记录，观察长期自身基线变化。`,
    },
    elevated: {
      pillClass: "pill",
      badge: isEn ? "Slightly elevated — recheck" : "偏高 · 建议安静复测",
      desc: isEn
        ? `31–39 breaths/min can happen after dreams, warmth, or light sleep. Wait 15–20 minutes and re-measure when deeply asleep; contact a vet if this persists.`
        : "31–39 次/分可能受做梦、环境偏热或浅睡影响。建议等待 15–20 分钟后在熟睡时复测；若持续偏高，请咨询兽医。",
    },
    high: {
      pillClass: "pill pill-rose",
      badge: isEn ? "High — monitor & consult vet" : "明显偏高 · 建议联系兽医",
      desc: isEn
        ? "40 breaths/min or higher while deeply asleep deserves close attention. Recheck calmly once, and seek veterinary advice promptly—especially if accompanied by open-mouth breathing or lethargy."
        : "熟睡状态下达到 40 次/分及以上需要重点关注。请确认没有误触后尽快联系兽医；若伴随张口呼吸、腹部用力起伏或精神萎靡，请立即就医。",
    },
  };
  return map[band] || map.incomplete;
}

function initSrrTool() {
  const root = document.getElementById("srr-root");
  if (!root) return;

  const lang = root.getAttribute("data-lang") || "zh";
  const isEn = lang === "en";

  const speciesButtons = Array.from(document.querySelectorAll("[data-species]"));
  const durationButtons = Array.from(document.querySelectorAll("[data-duration]"));
  const tapPad = document.getElementById("srr-tap-pad");
  const countEl = document.getElementById("srr-count");
  const tapTitleEl = document.getElementById("srr-tap-title");
  const tapHintEl = document.getElementById("srr-tap-hint");
  const timerEl = document.getElementById("srr-timer");
  const progressEl = document.getElementById("srr-progress");
  const undoBtn = document.getElementById("srr-undo-btn");
  const resetBtn = document.getElementById("srr-reset-btn");
  const resultSection = document.getElementById("srr-result");
  const bpmEl = document.getElementById("srr-bpm");
  const badgeEl = document.getElementById("srr-badge");
  const resultDescEl = document.getElementById("srr-result-desc");
  const resultMetaEl = document.getElementById("srr-result-meta");
  const copyBtn = document.getElementById("srr-copy-btn");
  const restartBtn = document.getElementById("srr-restart-btn");
  const historyCard = document.getElementById("srr-history-card");
  const historyList = document.getElementById("srr-history-list");
  const historyAvg = document.getElementById("srr-history-avg");

  if (!tapPad || !countEl || !timerEl || !progressEl) return;

  let species = "cat";
  let durationSec = 30;
  let count = 0;
  let state = "idle"; // "idle" | "running" | "finished"
  let startTimeMs = 0;
  let rafId = null;
  let intervalId = null;
  let pulseTimer = null;
  let lastResult = null;
  const sessionHistory = [];

  function stopTimers() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (intervalId !== null) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  }

  function updateControls() {
    for (const btn of speciesButtons) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-species") === species));
      btn.disabled = state === "running";
    }
    for (const btn of durationButtons) {
      const val = Number(btn.getAttribute("data-duration"));
      btn.setAttribute("aria-pressed", String(val === durationSec));
      btn.disabled = state === "running";
    }
    if (undoBtn) {
      undoBtn.disabled = state !== "running" || count <= 0;
    }
    if (resetBtn) {
      resetBtn.disabled = state === "idle" && count === 0;
    }
  }

  function renderIdleCopy() {
    countEl.textContent = "0";
    timerEl.textContent = `${durationSec.toFixed(1)}s`;
    progressEl.max = durationSec;
    progressEl.value = 0;
    tapPad.disabled = false;
    tapPad.classList.remove("is-running", "is-finished", "is-pulse");
    if (tapTitleEl) {
      tapTitleEl.textContent = isEn ? "Tap on the first breath to start" : "观察到一次完整起伏时轻点开始";
    }
    if (tapHintEl) {
      tapHintEl.textContent = isEn
        ? "One full rise + fall = 1 tap. Keyboard Space also works."
        : "吸气起伏 + 呼气回落计为 1 次 · 电脑端可按空格键";
    }
  }

  function resetRun() {
    stopTimers();
    state = "idle";
    count = 0;
    startTimeMs = 0;
    renderIdleCopy();
    updateControls();
  }

  function renderHistory() {
    if (!historyCard || !historyList || !historyAvg) return;
    if (sessionHistory.length === 0) {
      historyCard.hidden = true;
      return;
    }
    historyCard.hidden = false;
    historyList.textContent = "";
    for (const entry of sessionHistory.slice().reverse()) {
      const li = document.createElement("li");
      li.className = "history-item";
      const left = document.createElement("span");
      const speciesName = isEn ? (entry.species === "dog" ? "Dog" : "Cat") : (entry.species === "dog" ? "狗狗" : "猫咪");
      left.textContent = `${entry.timestamp} · ${speciesName} · ${entry.count}/${entry.durationSec}s`;
      const right = document.createElement("strong");
      right.textContent = `${entry.bpm} ${isEn ? "bpm" : "次/分"}`;
      li.appendChild(left);
      li.appendChild(right);
      historyList.appendChild(li);
    }

    const validEntries = sessionHistory.filter((item) => item.band !== "incomplete");
    if (validEntries.length >= 2) {
      const avg = Math.round(validEntries.reduce((sum, item) => sum + item.bpm, 0) / validEntries.length);
      historyAvg.textContent = isEn
        ? `Session average (${validEntries.length} checks): ${avg} breaths/min`
        : `本次会话平均（${validEntries.length} 次有效记录）：${avg} 次/分`;
    } else {
      historyAvg.textContent = "";
    }
  }

  function finishRun() {
    if (state === "finished") return;
    stopTimers();
    state = "finished";
    tapPad.disabled = true;
    tapPad.classList.remove("is-running", "is-pulse");
    tapPad.classList.add("is-finished");
    timerEl.textContent = "0.0s";
    progressEl.value = durationSec;

    if (tapTitleEl) {
      tapTitleEl.textContent = isEn ? "Measurement complete" : "本次计时已结束";
    }
    if (tapHintEl) {
      tapHintEl.textContent = isEn ? "Review your result below or measure again." : "请查看下方结果，或点击重新测量。";
    }

    const bpm = calculateBpm(count, durationSec);
    const evaluation = evaluateSrr(bpm, count, species);
    const bandCopy = getBandCopy(evaluation.band, species, lang);
    const timestamp = formatClock(new Date());

    lastResult = {
      lang,
      species,
      bpm,
      count,
      durationSec,
      band: evaluation.band,
      timestamp,
    };

    if (resultSection) resultSection.hidden = false;
    if (bpmEl) bpmEl.textContent = String(bpm);
    if (badgeEl) {
      badgeEl.className = bandCopy.pillClass;
      badgeEl.textContent = bandCopy.badge;
    }
    if (resultDescEl) resultDescEl.textContent = bandCopy.desc;
    if (resultMetaEl) {
      const petLabel = isEn ? (species === "dog" ? "Dog" : "Cat") : (species === "dog" ? "狗狗" : "猫咪");
      resultMetaEl.textContent = isEn
        ? `${petLabel} · ${count} taps in ${durationSec}s · ${timestamp}`
        : `${petLabel} · ${durationSec} 秒内记录 ${count} 次 · ${timestamp}`;
    }

    sessionHistory.push(lastResult);
    renderHistory();
    updateControls();
  }

  function tick() {
    if (state !== "running") return;
    const elapsedSec = (performance.now() - startTimeMs) / 1000;
    const remainingSec = Math.max(0, durationSec - elapsedSec);
    progressEl.value = Math.min(durationSec, elapsedSec);
    timerEl.textContent = `${remainingSec.toFixed(1)}s`;
    if (elapsedSec >= durationSec) {
      finishRun();
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function handleTap() {
    if (state === "finished") return;

    if (state === "idle") {
      state = "running";
      startTimeMs = performance.now();
      tapPad.classList.add("is-running");
      if (resultSection) resultSection.hidden = true;
      if (tapTitleEl) {
        tapTitleEl.textContent = isEn ? "Keep tapping each breath…" : "每次呼吸起伏轻点一下…";
      }
      if (tapHintEl) {
        tapHintEl.textContent = isEn ? "Timer stops automatically at 0.0s." : "倒计时结束后自动锁定并计算频率。";
      }
      rafId = window.requestAnimationFrame(tick);
      intervalId = window.setInterval(tick, 120);
    }

    count += 1;
    countEl.textContent = String(count);
    tapPad.classList.add("is-pulse");
    if (pulseTimer) window.clearTimeout(pulseTimer);
    pulseTimer = window.setTimeout(() => tapPad.classList.remove("is-pulse"), 90);
    updateControls();
  }

  for (const btn of speciesButtons) {
    btn.addEventListener("click", () => {
      if (state === "running") return;
      species = btn.getAttribute("data-species") === "dog" ? "dog" : "cat";
      updateControls();
    });
  }

  for (const btn of durationButtons) {
    btn.addEventListener("click", () => {
      if (state === "running") return;
      durationSec = Number(btn.getAttribute("data-duration")) || 30;
      resetRun();
    });
  }

  tapPad.addEventListener("click", handleTap);

  if (undoBtn) {
    undoBtn.addEventListener("click", () => {
      if (state !== "running" || count <= 0) return;
      count -= 1;
      countEl.textContent = String(count);
      updateControls();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetRun();
      if (resultSection) resultSection.hidden = true;
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      resetRun();
      if (resultSection) resultSection.hidden = true;
      tapPad.focus();
    });
  }

  if (copyBtn) {
    const defaultLabel = copyBtn.textContent || "";
    let timer = null;
    copyBtn.addEventListener("click", async () => {
      if (!lastResult) return;
      const text = formatResultText(lastResult);
      try {
        await copyText(text);
        copyBtn.textContent = isEn ? "Copied result" : "已复制结果";
      } catch {
        copyBtn.textContent = isEn ? "Copy unavailable" : "当前环境无法自动复制";
      }
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        copyBtn.textContent = defaultLabel;
      }, 2000);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space" || event.repeat) return;
    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      return;
    }
    if (state === "finished") return;
    event.preventDefault();
    handleTap();
  });

  renderIdleCopy();
  updateControls();
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSrrTool);
  } else {
    initSrrTool();
  }
}
