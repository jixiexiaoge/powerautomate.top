window.initShowcase = function initShowcase(items, options = {}) {
  const casesGrid = document.getElementById("casesGrid");
  const filterTabs = document.getElementById("filterTabs");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const imgContainer = document.getElementById("imgContainer");
  const hudCaseMeta = document.getElementById("hudCaseMeta");
  const hudCaseTitle = document.getElementById("hudCaseTitle");
  const drawerNeed = document.getElementById("drawerNeed");
  const drawerImpl = document.getElementById("drawerImpl");
  const drawerCaps = document.getElementById("drawerCaps");
  const drawerValue = document.getElementById("drawerValue");
  const infoDrawer = document.getElementById("infoDrawer");
  const btnInfoToggle = document.getElementById("btnInfoToggle");
  const btnThemeToggle = document.getElementById("btnThemeToggle");

  const sceneLabelEl = document.getElementById("drawerSceneLabel");
  const implLabelEl = document.getElementById("drawerImplLabel");
  const capsLabelEl = document.getElementById("drawerCapsLabel");
  const valueLabelEl = document.getElementById("drawerValueLabel");

  if (options.sceneLabel && sceneLabelEl) sceneLabelEl.textContent = options.sceneLabel;
  if (options.implLabel && implLabelEl) implLabelEl.textContent = options.implLabel;
  if (options.capsLabel && capsLabelEl) capsLabelEl.textContent = options.capsLabel;
  if (options.valueLabel && valueLabelEl) valueLabelEl.textContent = options.valueLabel;

  let currentFilter = "all";
  let activeIndex = -1;

  // Inject Slide Presentation & Replay Intro buttons into topbar
  const topbarActions = document.querySelector(".topbar-actions");
  if (topbarActions) {
    if (!document.getElementById("btnPlaySlides")) {
      const btnSlides = document.createElement("button");
      btnSlides.id = "btnPlaySlides";
      btnSlides.className = "btn-pill primary";
      btnSlides.title = "开启全屏幻灯片放映 (F5 / P)";
      btnSlides.textContent = "▶ 幻灯片放映";
      btnSlides.addEventListener("click", startSlideshow);
      topbarActions.insertBefore(btnSlides, topbarActions.firstChild);
    }
    if (!document.getElementById("btnReplayIntro")) {
      const btnReplay = document.createElement("button");
      btnReplay.id = "btnReplayIntro";
      btnReplay.className = "btn-pill";
      btnReplay.title = "播放开场动画";
      btnReplay.textContent = "✨ 开场";
      btnReplay.addEventListener("click", () => playKeynoteIntro(true));
      topbarActions.appendChild(btnReplay);
    }
  }

  // Inject Slide Counter into Lightbox HUD
  const hudControls = document.querySelector(".hud-controls");
  let slideCounterEl = null;
  if (hudControls) {
    slideCounterEl = document.createElement("span");
    slideCounterEl.className = "slide-counter";
    slideCounterEl.id = "slideCounter";
    slideCounterEl.textContent = `01 / ${String(items.length).padStart(2, "0")}`;
    hudControls.insertBefore(slideCounterEl, hudControls.firstChild);
  }

  function startSlideshow() {
    const list = getFilteredItems();
    const first = list[0] || items[0];
    if (!first) return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    openItemById(first.id);
  }

  // Keynote Intro Splash
  function playKeynoteIntro(force = false) {
    const isHomePage = !location.pathname.includes("/M365-") && !location.pathname.includes("/Power-Platform-");
    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem("copilot_intro_played") === "1";
    } catch (_) {}

    if (!force && (!isHomePage || alreadyPlayed || location.hash.startsWith("#item-"))) {
      return;
    }

    const existing = document.getElementById("keynoteIntro");
    if (existing) existing.remove();

    const intro = document.createElement("div");
    intro.id = "keynoteIntro";
    intro.className = "keynote-intro";
    intro.innerHTML = `
      <div class="intro-orbit-wrap">
        <div class="intro-ring"></div>
        <div class="intro-ring inner"></div>
        <div class="intro-core">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
        </div>
      </div>
      <div class="intro-eyebrow">MICROSOFT COPILOT STUDIO · ENTERPRISE AI</div>
      <div class="intro-title">外企智能体落地场景与项目实践</div>
      <div class="intro-mvp">主讲：机械小鸽 · 微软最有价值专家 (Microsoft MVP)</div>
      <div class="intro-progress"><div class="intro-progress-bar"></div></div>
      <button class="intro-skip" type="button">点击任意位置或按任意键立即进入 →</button>
    `;
    document.body.appendChild(intro);

    try {
      sessionStorage.setItem("copilot_intro_played", "1");
    } catch (_) {}

    let dismissed = false;
    function dismiss() {
      if (dismissed) return;
      dismissed = true;
      intro.classList.add("leaving");
      setTimeout(() => intro.remove(), 760);
      window.removeEventListener("keydown", onAnyKey);
    }

    function onAnyKey() {
      dismiss();
    }

    intro.addEventListener("click", dismiss);
    window.addEventListener("keydown", onAnyKey, { once: true });
    setTimeout(dismiss, 2700);
  }

  function getFilteredItems() {
    return currentFilter === "all"
      ? items
      : items.filter((c) => c.category === currentFilter);
  }

  function renderGrid() {
    const list = getFilteredItems();
    casesGrid.innerHTML = list
      .map(
        (item, idx) => `
      <article class="case-card" style="--stagger-idx:${idx}" data-id="${item.id}" tabindex="0" role="button" aria-label="预览 ${item.code} ${item.title}">
        <div class="card-thumb-wrap">
          <img class="card-thumb" src="${item.image}" alt="${item.title}" loading="lazy" />
          <div class="card-thumb-overlay">
            <div class="card-badges">
              <span class="badge-num">${item.code}</span>
              <span class="badge-stage">${item.stage}</span>
            </div>
            <span class="card-preview-cta">⛶ 点击全屏放映</span>
          </div>
        </div>
        <div class="card-body">
          <h3 class="card-title">${item.title}</h3>
          <p class="card-summary">${item.need}</p>
          <div class="card-value">✦ 价值：${item.value}</div>
          <div class="card-tags">
            ${item.tags.map((t) => `<span class="tech-tag">${t}</span>`).join("")}
          </div>
        </div>
      </article>
    `
      )
      .join("");

    casesGrid.querySelectorAll(".case-card").forEach((card) => {
      const id = Number(card.dataset.id);
      card.addEventListener("click", () => openItemById(id));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openItemById(id);
        }
      });
    });
  }

  function openItemById(id, pushHistory = true) {
    activeIndex = items.findIndex((c) => c.id === id);
    if (activeIndex === -1) return;
    updateLightboxContent();
    lightbox.classList.add("open");
    document.body.classList.add("modal-open");
    if (pushHistory) {
      history.pushState({ itemId: id }, "", `#item-${id}`);
    }
  }

  function closeLightbox(fromPopState = false) {
    if (!lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    document.body.classList.remove("modal-open");
    if (!fromPopState && location.hash.startsWith("#item-")) {
      history.back();
    }
  }

  function updateLightboxContent() {
    const c = items[activeIndex];
    if (!c) return;
    lightboxImg.classList.remove("slide-switching");
    void lightboxImg.offsetWidth;
    lightboxImg.classList.add("slide-switching");
    lightboxImg.src = c.image;
    lightboxImg.alt = `${c.code} - ${c.title}`;
    hudCaseMeta.textContent = `${c.code} · ${c.categoryLabel} · ${c.stage}`;
    hudCaseTitle.textContent = c.title;
    if (slideCounterEl) {
      slideCounterEl.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    }
    drawerNeed.textContent = c.need;
    drawerImpl.textContent = c.impl;
    drawerCaps.innerHTML = c.caps.map((cap) => `<li>${cap}</li>`).join("");
    drawerValue.textContent = c.value;
  }

  function stepItem(delta) {
    if (activeIndex === -1) return;
    activeIndex = (activeIndex + delta + items.length) % items.length;
    updateLightboxContent();
  }

  if (filterTabs) {
    filterTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-tab");
      if (!btn) return;
      filterTabs.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      renderGrid();
    });
  }

  document.getElementById("btnBackHome").addEventListener("click", () => closeLightbox(false));
  document.getElementById("btnPrevCase").addEventListener("click", () => stepItem(-1));
  document.getElementById("btnNextCase").addEventListener("click", () => stepItem(1));

  btnInfoToggle.addEventListener("click", () => {
    const visible = infoDrawer.classList.toggle("visible");
    btnInfoToggle.classList.toggle("active", visible);
  });

  document.getElementById("lightboxStage").addEventListener("click", (e) => {
    if (e.target.id === "lightboxStage") {
      closeLightbox(false);
    }
  });

  const btnRandom = document.getElementById("btnRandomCase");
  if (btnRandom) {
    btnRandom.addEventListener("click", () => {
      const list = getFilteredItems();
      const pick = list[Math.floor(Math.random() * list.length)];
      const card = casesGrid.querySelector(`.case-card[data-id="${pick.id}"]`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.add("spotlight-flash");
        setTimeout(() => {
          card.classList.remove("spotlight-flash");
          openItemById(pick.id);
        }, 420);
      }
    });
  }

  const btnFullscreen = document.getElementById("btnFullscreenPage");
  if (btnFullscreen) {
    btnFullscreen.addEventListener("click", () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  function setTheme(theme) {
    if (theme === "dark") {
      document.documentElement.dataset.theme = "dark";
      if (btnThemeToggle) btnThemeToggle.textContent = "☀️ 课堂亮色";
    } else {
      delete document.documentElement.dataset.theme;
      if (btnThemeToggle) btnThemeToggle.textContent = "🌙 深色模式";
    }
    try {
      localStorage.setItem("copilot_showcase_theme", theme);
    } catch (_) {}
  }

  if (btnThemeToggle) {
    btnThemeToggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      setTheme(next);
    });
  }
  try {
    const savedTheme = localStorage.getItem("copilot_showcase_theme");
    if (savedTheme === "dark") setTheme("dark");
  } catch (_) {}

  window.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) {
      if (e.key === "F5" || (e.key.toLowerCase() === "p" && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        startSlideshow();
      }
      return;
    }
    if (e.key === "Escape") closeLightbox(false);
    if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
      e.preventDefault();
      stepItem(-1);
    }
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) {
      e.preventDefault();
      stepItem(1);
    }
    if (e.key.toLowerCase() === "i") {
      const visible = infoDrawer.classList.toggle("visible");
      btnInfoToggle.classList.toggle("active", visible);
    }
  });

  window.addEventListener("popstate", () => {
    if (location.hash.startsWith("#item-")) {
      const id = Number(location.hash.replace("#item-", ""));
      openItemById(id, false);
    } else {
      closeLightbox(true);
    }
  });

  // Subtle animated particle network background
  (function initParticles() {
    const canvas = document.getElementById("bgCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const count = Math.min(50, Math.floor((w * h) / 28000));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.8 + 0.9
    }));

    window.addEventListener("resize", () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, w, h);
      const isDark = document.documentElement.dataset.theme === "dark";
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? "rgba(0, 160, 220, 0.55)" : "rgba(0, 119, 181, 0.35)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = isDark
              ? `rgba(56, 189, 248, ${(1 - dist / 140) * 0.18})`
              : `rgba(0, 120, 212, ${(1 - dist / 140) * 0.14})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(tick);
    }
    tick();
  })();

  renderGrid();
  playKeynoteIntro(false);
  if (location.hash.startsWith("#item-")) {
    const initId = Number(location.hash.replace("#item-", ""));
    if (initId >= 1 && initId <= items.length) openItemById(initId, false);
  }

  // Watermark ("机械小鸽 · 微软最有价值专家") + Basic Anti-Copy / Anti-Save Protections
  (function initWatermarkAndProtection() {
    const WM_TEXT = "机械小鸽 · 微软最有价值专家";

    function buildWmDataUrl(isDark, opacity) {
      const color = isDark ? `rgba(148,163,184,${opacity})` : `rgba(15,23,42,${opacity})`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="220" viewBox="0 0 380 220">
        <g transform="rotate(-24 190 110)">
          <text x="190" y="105" text-anchor="middle" fill="${color}" font-family="Segoe UI, Microsoft YaHei, sans-serif" font-size="16" font-weight="600" letter-spacing="1.5">${WM_TEXT}</text>
          <text x="190" y="130" text-anchor="middle" fill="${color}" font-family="Segoe UI, sans-serif" font-size="11" font-weight="500" letter-spacing="1">Microsoft MVP · 仅供课堂演示</text>
        </g>
      </svg>`;
      return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
    }

    function ensureWatermark() {
      const isDark = document.documentElement.dataset.theme === "dark";
      let pageWm = document.getElementById("wmPageOverlay");
      if (!pageWm) {
        pageWm = document.createElement("div");
        pageWm.id = "wmPageOverlay";
        pageWm.className = "wm-overlay";
        document.body.appendChild(pageWm);
      }
      pageWm.style.backgroundImage = buildWmDataUrl(isDark, isDark ? 0.08 : 0.065);

      let badge = document.getElementById("wmCornerBadge");
      if (!badge) {
        badge = document.createElement("div");
        badge.id = "wmCornerBadge";
        badge.className = "wm-corner-badge";
        badge.textContent = `© ${WM_TEXT}`;
        document.body.appendChild(badge);
      }

      if (imgContainer) {
        let lbWm = document.getElementById("wmLightboxOverlay");
        if (!lbWm) {
          lbWm = document.createElement("div");
          lbWm.id = "wmLightboxOverlay";
          lbWm.className = "wm-lightbox-layer";
          imgContainer.appendChild(lbWm);
        }
        lbWm.style.backgroundImage = buildWmDataUrl(false, 0.11);
      }
    }

    ensureWatermark();

    if (btnThemeToggle) {
      btnThemeToggle.addEventListener("click", () => setTimeout(ensureWatermark, 10));
    }

    // Re-attach watermark if removed via DevTools
    const observer = new MutationObserver(() => {
      if (!document.getElementById("wmPageOverlay") || !document.getElementById("wmCornerBadge") || (imgContainer && !document.getElementById("wmLightboxOverlay"))) {
        ensureWatermark();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // Disable right-click, drag, copy, and common save/devtools shortcuts
    document.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("dragstart", (e) => e.preventDefault());
    document.addEventListener("copy", (e) => e.preventDefault());

    window.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();
      if (
        (e.ctrlKey && ["s", "c", "u", "p"].includes(key)) ||
        (e.ctrlKey && e.shiftKey && ["i", "j", "c"].includes(key)) ||
        e.key === "F12"
      ) {
        e.preventDefault();
      }
    });
  })();
};
