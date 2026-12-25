/* ==========================================================================
   ZX Ding / just Ding — Interactive Shijiazhuang Metro Panorama Controller
   ========================================================================== */
(() => {
  const DATA = {
    email: "ding@zxding.com",
    socials: [
      {
        idx: "01",
        name: "Instagram",
        handle: "@zxding_",
        url: "https://www.instagram.com/zxding_",
        icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10m0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg>`,
      },
      {
        idx: "02",
        name: "YouTube",
        handle: "@mrzding",
        url: "https://www.youtube.com/@mrzding",
        icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg>`,
      },
      {
        idx: "03",
        name: "TikTok",
        handle: "@zxding",
        url: "https://www.tiktok.com/@zxding",
        icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.8A4.8 4.8 0 0 1 15.2 2h-3.4v13.4a2.6 2.6 0 1 1-1.9-2.5V9.4a6 6 0 1 0 5.3 6V8.6a8.2 8.2 0 0 0 4.8 1.5V6.7a4.8 4.8 0 0 1-3.4-.9Z"/></svg>`,
      },
      {
        idx: "04",
        name: "Facebook",
        handle: "JustDingIt",
        url: "https://www.facebook.com/JustDingIt",
        icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z"/></svg>`,
      },
      {
        idx: "05",
        name: "X",
        handle: "@JustDingIt",
        url: "https://x.com/JustDingIt",
        icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
      },
    ],
    paintings: [
      { title: "Candy", medium: "Procreate, 2021", src: "art/Candy.webp" },
      { title: "Sin Triptych", medium: "Blender and Procreate, 2021", src: "art/Sin_Triptych.webp" },
      { title: "Gorgeous Nature", medium: "Procreate, 2021", src: "art/Gorgeous_Nature.webp" },
      { title: "Self Love", medium: "Procreate, 2021", src: "art/Self_Love.webp" },
      { title: "Three Kids", medium: "Procreate, 2021", src: "art/Three_Kids.webp" },
      { title: "Essence of Sin", medium: "Procreate, 2021", src: "art/Essence_of_Sin.webp" },
      { title: "Essence of Ego", medium: "Procreate, 2021", src: "art/Essence_of_Ego.webp" },
      { title: "Essence of Hate", medium: "Procreate, 2021", src: "art/Essence_of_Hate.webp" },
      { title: "Essence of Fear", medium: "Procreate, 2021", src: "art/Essence_of_Fear.webp" },
      { title: "Essence of Fear, study", medium: "Procreate, 2021", src: "art/Essence_of_Fear_21-08-16.webp" },
    ],
    sketches: [
      { title: "Portrait Study I", medium: "Sketch", src: "images/sketch_lady.JPG" },
      { title: "Drapery Study", medium: "Sketch", src: "images/sketch_woman_cloth.jpg" },
      { title: "Portrait Study II", medium: "Sketch", src: "images/sketch_bro.JPG" },
      { title: "Portrait Study III", medium: "Sketch", src: "images/sketch_peace.JPG" },
      { title: "Portrait Study IV", medium: "Sketch", src: "images/sketch_older_lady.JPG" },
    ],
    tierList: [
      {
        title: "The Food Tier List",
        medium: "Cumulative Snack Ranking · Tap 2× Zoom to read",
        src: "media/tier_list.jpg",
      },
    ],
    swatches: [
      { hex: "#EFE9DC", name: "Warm Paper" },
      { hex: "#161512", name: "Ink" },
      { hex: "#C2261E", name: "Editorial Vermilion" },
      { hex: "#E89E96", name: "Sweep Pink" },
      { hex: "#FFE135", name: "Active Subtitle" },
    ],
  };

  const TABS = ["links", "metro-style", "paintings", "sketches", "tier-list", "about"];
  let currentTab = "links";

  // --------------------------------------------------------------------------
  // 1. Render Content
  // --------------------------------------------------------------------------
  const socialStack = document.getElementById("social-links");
  DATA.socials.forEach((s, i) => {
    const a = document.createElement("a");
    a.className = "link-row";
    a.href = s.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.dataset.stagger = String(i + 2);
    a.innerHTML = `
      <span class="link-idx">${s.idx}</span>
      <span class="link-icon">${s.icon}</span>
      <span class="link-meta">
        <span class="link-name">${s.name}</span>
        <span class="link-handle">${s.handle}</span>
      </span>
      <span class="link-arrow" aria-hidden="true">↗</span>`;
    socialStack.appendChild(a);
  });

  // Mini Paintings preview on Links tab (opens directly in lightbox)
  const homePaintings = document.getElementById("home-paintings");
  [0, 2, 4].forEach((pIdx) => {
    const p = DATA.paintings[pIdx];
    const btn = document.createElement("button");
    btn.className = "mini-plate";
    btn.type = "button";
    btn.setAttribute("aria-label", `Inspect ${p.title}`);
    btn.innerHTML = `<img src="${p.src}" alt="${p.title}" />`;
    btn.addEventListener("click", () => openLightbox(DATA.paintings, pIdx));
    homePaintings.appendChild(btn);
  });

  function renderMasonry(containerId, items) {
    const el = document.getElementById(containerId);
    items.forEach((item, i) => {
      const btn = document.createElement("button");
      btn.className = "piece";
      btn.type = "button";
      btn.dataset.stagger = String(Math.min(i + 1, 10));
      const num = String(i + 1).padStart(2, "0");
      btn.innerHTML = `
        <div class="piece-img-wrap"><img src="${item.src}" alt="${item.title}" /></div>
        <div class="piece-foot">
          <span class="art-title">${item.title}</span>
          <span class="art-idx">${num}</span>
        </div>
        <div class="art-meta">${item.medium}</div>`;
      btn.addEventListener("click", () => openLightbox(items, i));
      el.appendChild(btn);
    });
  }
  renderMasonry("paintings-grid", DATA.paintings);
  renderMasonry("sketches-grid", DATA.sketches);

  // Render clickable copy-hex swatches on Shijiazhuang Metro tab
  const swatchRow = document.getElementById("metro-swatches");
  if (swatchRow) {
    DATA.swatches.forEach((sw) => {
      const btn = document.createElement("button");
      btn.className = "swatch";
      btn.type = "button";
      btn.innerHTML = `
        <span class="swatch-chip" style="background:${sw.hex}"></span>
        <span class="swatch-info">
          <div class="swatch-hex">${sw.hex}</div>
          <div class="swatch-name">${sw.name}</div>
        </span>`;
      btn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(sw.hex); showToast(`Copied ${sw.hex} · ${sw.name}`); }
        catch { showToast(`${sw.hex} · ${sw.name}`); }
      });
      swatchRow.appendChild(btn);
    });
  }

  // Assign CSS stagger index custom property
  function applyStaggerVars(root) {
    root.querySelectorAll("[data-stagger]").forEach((el) => {
      el.style.setProperty("--stagger", el.dataset.stagger);
    });
  }
  applyStaggerVars(document);

  // --------------------------------------------------------------------------
  // 2. WP7 Metro Pivot Navigation + Indicator + Layer 1 Parallax
  // --------------------------------------------------------------------------
  const pivotNav = document.getElementById("metro-pivot");
  const indicator = document.getElementById("pivot-indicator");
  const tabButtons = Array.from(pivotNav.querySelectorAll(".pivot-tab[data-tab]"));
  const panels = Array.from(document.querySelectorAll(".panel"));
  const bgWords = Array.from(document.querySelectorAll(".bg-word"));

  function positionIndicator(btn) {
    if (!btn) return;
    indicator.style.width = `${btn.offsetWidth}px`;
    indicator.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
  }

  function switchTab(nextTab, { updateHash = true, animate = true } = {}) {
    if (!TABS.includes(nextTab)) nextTab = "links";
    const prevIdx = TABS.indexOf(currentTab);
    const nextIdx = TABS.indexOf(nextTab);
    const dir = nextIdx >= prevIdx ? "right" : "left";
    currentTab = nextTab;

    tabButtons.forEach((btn) => {
      const isAct = btn.dataset.tab === nextTab;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-selected", String(isAct));
      if (isAct) {
        // Retrigger word-progress sweep animation
        btn.querySelectorAll(".pivot-zh, .pivot-en").forEach((sp) => {
          sp.style.animation = "none";
          void sp.offsetWidth;
          sp.style.animation = "";
        });
        positionIndicator(btn);
        const targetLeft = Math.max(0, btn.offsetLeft - (pivotNav.clientWidth - btn.offsetWidth) / 2);
        pivotNav.scrollTo({ left: targetLeft, behavior: animate ? "smooth" : "auto" });
      }
    });

    bgWords.forEach((w) => {
      w.classList.toggle("active", w.dataset.for === nextTab);
    });

    panels.forEach((p) => {
      const isAct = p.dataset.panel === nextTab;
      p.hidden = !isAct;
      p.classList.remove("active", "anim-from-right", "anim-from-left");
      if (isAct) {
        p.classList.add("active");
        if (animate) {
          void p.offsetWidth;
          p.classList.add(dir === "right" ? "anim-from-right" : "anim-from-left");
        }
      }
    });

    if (updateHash) {
      const targetHash = nextTab === "links" ? "" : `#${nextTab}`;
      if (location.hash !== targetHash) {
        history.replaceState(null, "", targetHash || location.pathname);
      }
    }
    window.scrollTo({ top: 0, behavior: animate ? "smooth" : "auto" });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tab !== currentTab) switchTab(btn.dataset.tab);
    });
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.jump));
  });

  window.addEventListener("hashchange", () => {
    const h = location.hash.replace(/^#/, "") || "links";
    if (TABS.includes(h) && h !== currentTab) switchTab(h, { updateHash: false });
  });

  window.addEventListener("resize", () => {
    positionIndicator(pivotNav.querySelector(".pivot-tab.active"));
  });

  // Subtle horizontal touch swipe between Metro Pivot tabs (mobile native feel)
  let touchStartX = 0;
  let touchStartY = 0;
  const viewport = document.getElementById("pivot-viewport");
  viewport.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });
  viewport.addEventListener("touchend", (e) => {
    if (e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      const idx = TABS.indexOf(currentTab);
      if (dx < 0 && idx < TABS.length - 1) switchTab(TABS[idx + 1]);
      if (dx > 0 && idx > 0) switchTab(TABS[idx - 1]);
    }
  }, { passive: true });

  // Subtle desktop pointer parallax on Layer 1 display word
  const bgTrack = document.getElementById("bg-track");
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const ratio = (e.clientX / window.innerWidth - 0.5) * -22;
    bgTrack.style.transform = `translate3d(${ratio.toFixed(1)}px, 0, 0)`;
  }, { passive: true });

  // --------------------------------------------------------------------------
  // 3. Full-Screen Museum Lightbox (Prev/Next, 2x Zoom, Keyboard, Swipe)
  // --------------------------------------------------------------------------
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbTitle = document.getElementById("lb-title");
  const lbMeta = document.getElementById("lb-meta");
  const lbCounter = document.getElementById("lb-counter");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");
  const lbZoom = document.getElementById("lb-zoom");
  const lbClose = document.getElementById("lb-close");
  const lbStage = document.getElementById("lb-stage");

  let lbItems = [];
  let lbIndex = 0;

  function renderLightbox() {
    const item = lbItems[lbIndex];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.title;
    lbTitle.textContent = item.title;
    lbMeta.textContent = item.medium;
    lbCounter.textContent = `${String(lbIndex + 1).padStart(2, "0")} / ${String(lbItems.length).padStart(2, "0")}`;
    const single = lbItems.length <= 1;
    lbPrev.classList.toggle("hidden", single);
    lbNext.classList.toggle("hidden", single);
    setZoom(false);
  }

  function setZoom(on) {
    lb.classList.toggle("zoomed", on);
    lbZoom.classList.toggle("active", on);
    lbZoom.textContent = on ? "Fit" : "2× Zoom";
  }

  function openLightbox(items, idx = 0) {
    lbItems = items;
    lbIndex = idx;
    renderLightbox();
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    setZoom(false);
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    if (lbItems.length <= 1) return;
    lbIndex = (lbIndex + delta + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  lbClose.addEventListener("click", closeLightbox);
  lbPrev.addEventListener("click", () => stepLightbox(-1));
  lbNext.addEventListener("click", () => stepLightbox(1));
  lbZoom.addEventListener("click", () => setZoom(!lb.classList.contains("zoomed")));
  lbImg.addEventListener("click", () => setZoom(!lb.classList.contains("zoomed")));
  lbStage.addEventListener("click", (e) => {
    if (e.target === lbStage || e.target.id === "lb-img-wrap") closeLightbox();
  });

  // Tier List triggers -> open zoomable lightbox directly
  document.getElementById("home-tier-trigger").addEventListener("click", () => openLightbox(DATA.tierList, 0));
  document.getElementById("tier-board-zoom").addEventListener("click", () => openLightbox(DATA.tierList, 0));
  document.getElementById("tier-open-lb").addEventListener("click", () => openLightbox(DATA.tierList, 0));

  // Keyboard navigation (Lightbox or Pivot Tabs)
  document.addEventListener("keydown", (e) => {
    if (lb.classList.contains("open")) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === " " || e.key === "z") { e.preventDefault(); setZoom(!lb.classList.contains("zoomed")); }
      return;
    }
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    const idx = TABS.indexOf(currentTab);
    if (e.key === "ArrowRight" && idx < TABS.length - 1) switchTab(TABS[idx + 1]);
    if (e.key === "ArrowLeft" && idx > 0) switchTab(TABS[idx - 1]);
  });

  // --------------------------------------------------------------------------
  // 4. Copy Email + Metro Toast
  // --------------------------------------------------------------------------
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(DATA.email);
      showToast(`Copied · ${DATA.email}`);
    } catch {
      showToast(DATA.email);
    }
  }
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) copyBtn.addEventListener("click", copyEmail);
  const aboutCopyBtn = document.getElementById("about-copy-email");
  if (aboutCopyBtn) aboutCopyBtn.addEventListener("click", copyEmail);

  // --------------------------------------------------------------------------
  // 5. Boot & Intro Cleanup
  // --------------------------------------------------------------------------
  const intro = document.getElementById("intro-slash");
  setTimeout(() => intro.classList.add("done"), 720);

  const initialTab = location.hash.replace(/^#/, "") || "links";
  switchTab(TABS.includes(initialTab) ? initialTab : "links", { updateHash: false, animate: true });
  const syncPivotPos = () => {
    const act = pivotNav.querySelector(".pivot-tab.active");
    if (!act) return;
    positionIndicator(act);
    const targetLeft = Math.max(0, act.offsetLeft - (pivotNav.clientWidth - act.offsetWidth) / 2);
    pivotNav.scrollTo({ left: targetLeft, behavior: "auto" });
  };
  requestAnimationFrame(syncPivotPos);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncPivotPos);
})();
