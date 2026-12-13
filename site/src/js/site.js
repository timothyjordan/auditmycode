const mediaReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function readTrackingPref() {
  try {
    const saved = window.localStorage.getItem("amc-tracking");
    if (saved === "clean") return false;
    if (saved === "on") return true;
  } catch {
    // Ignore storage restriction errors
  }
  return !mediaReducedMotion.matches;
}

function saveTrackingPref(enabled) {
  try {
    window.localStorage.setItem("amc-tracking", enabled ? "on" : "clean");
  } catch {
    // Ignore storage restriction errors
  }
}

let trackingEnabled = readTrackingPref();

function applyTrackingState() {
  const active = trackingEnabled && !mediaReducedMotion.matches;
  document.body.classList.toggle("tracking-clean", !active);

  const btn = document.getElementById("navTrackingBtn");
  if (btn) {
    btn.setAttribute("aria-pressed", String(active));
    btn.textContent = active ? "TRACKING: ON" : "TRACKING: CLEAN";
  }
  return active;
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

function animateCopyButton(btn, stutterLabel) {
  const orig = btn.dataset.origLabel || btn.textContent;
  btn.dataset.origLabel = orig;
  const active = trackingEnabled && !mediaReducedMotion.matches;
  if (active) {
    btn.classList.remove("stutter-pop");
    void btn.offsetWidth;
    btn.classList.add("stutter-pop");
    btn.textContent = stutterLabel;
  } else {
    btn.textContent = "COPIED";
  }
  window.clearTimeout(Number(btn.dataset.timerId || 0));
  const timerId = window.setTimeout(() => {
    btn.textContent = orig;
  }, 1500);
  btn.dataset.timerId = String(timerId);
}

function flashSnow() {
  if (!trackingEnabled || mediaReducedMotion.matches) return;
  const snow = document.getElementById("heroSnow");
  if (!snow) return;
  const sCtx = snow.getContext("2d");
  if (!sCtx) return;

  const w = (snow.width = 220);
  const h = (snow.height = 140);
  const img = sCtx.createImageData(w, h);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.random() * 255;
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 200;
  }
  sCtx.putImageData(img, 0, 0);
  snow.classList.add("on");
  window.setTimeout(() => snow.classList.remove("on"), 130);
}

function initHeroCanvas() {
  const stage = document.getElementById("heroStage");
  const canvas = document.getElementById("louverCanvas");
  if (!stage || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let tick = 0;
  let rafId = 0;

  function resize() {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(380, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(animateFx) {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(320, rect.width);
    const h = Math.max(380, rect.height);

    ctx.fillStyle = "#0c0d10";
    ctx.fillRect(0, 0, w, h);

    const vx = w * 0.45 + (animateFx ? Math.sin(tick * 0.48) * 14 : 0);
    const vy = h * 0.49 + (animateFx ? Math.cos(tick * 0.34) * 8 : 0);

    const sliceY = animateFx && Math.random() < 0.045 ? Math.random() * h : -100;
    const sliceShift = animateFx ? (Math.random() - 0.5) * 12 : 0;

    // Left wall: rose-pink dashed perspective louvers
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(vx, 0);
    ctx.lineTo(vx, vy);
    ctx.lineTo(0, h * 0.88);
    ctx.closePath();
    ctx.clip();

    const count = 24;
    for (let i = -2; i < count; i++) {
      const f = i / count;
      const y0 = f * h * 1.16;
      const y1 = vy - (0.5 - f) * h * 0.64;
      const sh = Math.abs(y0 - sliceY) < 26 ? sliceShift : 0;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(216, 92, 148, 0.66)" : "rgba(216, 92, 148, 0.22)";
      ctx.lineWidth = 2.3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(-20 + sh, y0);
      ctx.lineTo(vx + 10 + sh, y1);
      ctx.stroke();
    }
    ctx.restore();

    // Right wall: mint-teal dashed perspective louvers
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(vx, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.84);
    ctx.lineTo(vx, vy);
    ctx.closePath();
    ctx.clip();

    for (let i = -2; i < count; i++) {
      const f = i / count;
      const y0 = vy - (0.5 - f) * h * 0.64;
      const y1 = f * h * 1.14;
      const sh = Math.abs(y1 - sliceY) < 26 ? sliceShift : 0;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(90, 200, 190, 0.62)" : "rgba(90, 200, 190, 0.19)";
      ctx.lineWidth = 2.3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(vx - 10 + sh, y0);
      ctx.lineTo(w + 20 + sh, y1);
      ctx.stroke();
    }
    ctx.restore();

    // Floor plane: warm gold radiating perspective beams
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h * 0.88);
    ctx.lineTo(vx, vy);
    ctx.lineTo(w, h * 0.84);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.clip();

    const rays = 22;
    for (let i = -rays; i <= rays; i++) {
      const bx = vx + i * (w * 0.085);
      ctx.strokeStyle = i % 2 === 0 ? "rgba(232, 184, 75, 0.66)" : "rgba(232, 184, 75, 0.22)";
      ctx.lineWidth = 2.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(bx, h + 20);
      ctx.stroke();
    }
    ctx.restore();
    ctx.setLineDash([]);

    // Rare subtle 1px analog dropout speckle on canvas only
    if (animateFx && Math.random() < 0.08) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.fillRect(Math.random() * w, Math.random() * h, 14 + Math.random() * 44, 1.5);
    }
  }

  function frame() {
    const active = trackingEnabled && !mediaReducedMotion.matches;
    if (active) {
      tick += 0.015;
      draw(true);
      rafId = window.requestAnimationFrame(frame);
    } else {
      draw(false);
      rafId = 0;
    }
  }

  function restart() {
    if (rafId) window.cancelAnimationFrame(rafId);
    resize();
    frame();
  }

  window.addEventListener("resize", restart);
  stage.addEventListener("amc:tracking-change", restart);
  restart();
}

function initQuickStart() {
  const tabs = Array.from(document.querySelectorAll(".mode-tab[data-mode]"));
  const agentRow = document.getElementById("agentRow");
  const agentCmd = document.getElementById("agentCmd");
  const agentHint = document.getElementById("agentModeHint");
  const copyInstallBtn = document.getElementById("copyInstallBtn");
  const copyAgentBtn = document.getElementById("copyAgentBtn");

  if (!tabs.length || !agentRow || !agentCmd || !agentHint) return;

  let currentMode = "read-only";

  function selectMode(mode) {
    if (mode === currentMode) return;
    currentMode = mode;
    const isYolo = mode === "almost-yolo";

    for (const tab of tabs) {
      const selected = tab.dataset.mode === mode;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }

    agentCmd.textContent = isYolo ? "/auditmycode almost-yolo" : "/auditmycode";
    agentHint.textContent = isYolo
      ? "fixes to green PRs · stops before merge"
      : "strictly read-only · stops at report";
    agentHint.classList.toggle("yolo", isYolo);
    agentRow.classList.toggle("yolo", isYolo);

    if (trackingEnabled && !mediaReducedMotion.matches) {
      agentRow.classList.remove("row-swap");
      void agentRow.offsetWidth;
      agentRow.classList.add("row-swap");
    }
  }

  for (const tab of tabs) {
    tab.addEventListener("click", () => selectMode(tab.dataset.mode));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const idx = tabs.indexOf(tab);
      const next = tabs[(idx + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      selectMode(next.dataset.mode);
    });
  }

  function selectFallback(el) {
    if (!el || !window.getSelection) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  function showCopyFailed(btn) {
    const orig = btn.dataset.origLabel || btn.textContent;
    btn.dataset.origLabel = orig;
    btn.textContent = "COPY FAILED";
    window.clearTimeout(Number(btn.dataset.timerId || 0));
    const timerId = window.setTimeout(() => {
      btn.textContent = orig;
    }, 1800);
    btn.dataset.timerId = String(timerId);
  }

  if (copyInstallBtn) {
    copyInstallBtn.addEventListener("click", async () => {
      const ok = await copyText("npx skills add timothyjordan/auditmycode --skill auditmycode");
      if (ok) {
        animateCopyButton(copyInstallBtn, "CO-CO-COPIED!");
      } else {
        const codeEl = copyInstallBtn.closest(".cmd-row")?.querySelector(".cmd-code");
        selectFallback(codeEl);
        showCopyFailed(copyInstallBtn);
      }
    });
  }

  if (copyAgentBtn) {
    copyAgentBtn.addEventListener("click", async () => {
      const ok = await copyText(agentCmd.textContent || "/auditmycode");
      if (ok) {
        animateCopyButton(copyAgentBtn, "CO-CO-COPIED!");
      } else {
        selectFallback(agentCmd);
        showCopyFailed(copyAgentBtn);
      }
    });
  }
}

function initDocCopyButtons() {
  for (const btn of document.querySelectorAll("[data-copy-code]")) {
    btn.addEventListener("click", async () => {
      const block = btn.closest(".code-block");
      const code = block ? block.querySelector("pre code") : null;
      if (!code) return;
      const ok = await copyText(code.textContent || "");
      if (ok) {
        animateCopyButton(btn, "CO-CO-COPIED!");
      } else {
        if (window.getSelection) {
          const range = document.createRange();
          range.selectNodeContents(code);
          const sel = window.getSelection();
          if (sel) {
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }
        const orig = btn.dataset.origLabel || btn.textContent;
        btn.dataset.origLabel = orig;
        btn.textContent = "COPY FAILED";
        window.clearTimeout(Number(btn.dataset.timerId || 0));
        const timerId = window.setTimeout(() => {
          btn.textContent = orig;
        }, 1800);
        btn.dataset.timerId = String(timerId);
      }
    });
  }
}

function initTrackingToggle() {
  const btn = document.getElementById("navTrackingBtn");
  applyTrackingState();
  if (btn) {
    btn.addEventListener("click", () => {
      trackingEnabled = !trackingEnabled;
      saveTrackingPref(trackingEnabled);
      const active = applyTrackingState();
      if (active) flashSnow();
      const stage = document.getElementById("heroStage");
      if (stage) stage.dispatchEvent(new CustomEvent("amc:tracking-change"));
    });
  }

  mediaReducedMotion.addEventListener("change", () => {
    applyTrackingState();
    const stage = document.getElementById("heroStage");
    if (stage) stage.dispatchEvent(new CustomEvent("amc:tracking-change"));
  });
}

initTrackingToggle();
initHeroCanvas();
initQuickStart();
initDocCopyButtons();
