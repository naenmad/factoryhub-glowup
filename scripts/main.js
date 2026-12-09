(() => {
  const path = window.location.pathname;
  console.log("[FactoryHub GlowUp] Active on:", path);

  // =========================================================
  // SIDEBAR: 2-State Toggle (expanded <-> hidden) + Drag Resize
  // =========================================================
  const STATES = ["expanded", "hidden"];
  const STATE_LABELS = {
    expanded: "Sidebar: Terbuka (Klik untuk sembunyikan)",
    hidden: "Sidebar: Tersembunyi (Klik untuk tampilkan)",
  };

  function syncMainLayout() {
    const aside = document.querySelector("aside");
    if (!aside) return;

    const asidePos = getComputedStyle(aside).position;
    const sibling = aside.nextElementSibling;
    if (asidePos === "fixed" && sibling) {
      sibling.classList.add("fh-main-synced");
      const pl = parseFloat(getComputedStyle(sibling).paddingLeft);
      const ml = parseFloat(getComputedStyle(sibling).marginLeft);
      if (pl > 0 || ml === 0) {
        sibling.style.setProperty("padding-left", "var(--fh-current-sidebar-width)", "important");
      } else {
        sibling.style.setProperty("margin-left", "var(--fh-current-sidebar-width)", "important");
      }
    }
  }

  function applySidebarState(state) {
    const html = document.documentElement;
    STATES.forEach((s) => html.classList.remove(`fh-sidebar-${s}`));
    html.classList.add(`fh-sidebar-${state}`);
    localStorage.setItem("fh-sidebar-state", state);

    if (state === "expanded") {
      const w = localStorage.getItem("fh-sidebar-width") || "256";
      html.style.setProperty("--fh-current-sidebar-width", `${w}px`);
    } else if (state === "collapsed") {
      html.style.setProperty("--fh-current-sidebar-width", "68px");
    } else {
      html.style.setProperty("--fh-current-sidebar-width", "0px");
    }

    syncMainLayout();

    const btn = document.getElementById("fh-sidebar-toggle");
    if (btn) btn.title = STATE_LABELS[state];
  }

  function initSidebarControls() {
    const aside = document.querySelector("aside");
    if (!aside) return;

    // Restore saved width
    const savedWidth = localStorage.getItem("fh-sidebar-width") || "256";
    document.documentElement.style.setProperty("--fh-sidebar-width", `${savedWidth}px`);

    // Restore saved state
    const savedState = localStorage.getItem("fh-sidebar-state");
    applySidebarState(STATES.includes(savedState) ? savedState : "expanded");

    // Hide built-in top-left X close button if present
    document.querySelectorAll("button").forEach((b) => {
      if (b.id === "fh-sidebar-toggle") return;
      const rect = b.getBoundingClientRect();
      if (rect.width > 0 && rect.top < 70 && rect.left < 70) {
        b.style.setProperty("display", "none", "important");
      }
    });

    // Add toggle button outside the right edge of <aside>
    if (!document.getElementById("fh-sidebar-toggle")) {
      const btn = document.createElement("button");
      btn.id = "fh-sidebar-toggle";
      btn.type = "button";
      btn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect width="18" height="18" x="3" y="3" rx="2"/>
          <path d="M9 3v18"/>
        </svg>
      `;
      btn.addEventListener("click", () => {
        const current = localStorage.getItem("fh-sidebar-state") || "expanded";
        const next = STATES[(STATES.indexOf(current) + 1) % STATES.length];
        applySidebarState(next);
      });

      document.body.appendChild(btn);

      const current = localStorage.getItem("fh-sidebar-state") || "expanded";
      btn.title = STATE_LABELS[current];
    }

    // Add drag-to-resize handle on <aside>
    if (!document.getElementById("fh-sidebar-resizer")) {
      if (getComputedStyle(aside).position === "static") {
        aside.style.position = "relative";
      }
      const resizer = document.createElement("div");
      resizer.id = "fh-sidebar-resizer";
      aside.appendChild(resizer);

      resizer.addEventListener("mousedown", (e) => {
        e.preventDefault();
        document.documentElement.classList.add("fh-sidebar-resizing");

        const onMouseMove = (moveEvent) => {
          const newWidth = Math.min(450, Math.max(180, moveEvent.clientX));
          document.documentElement.style.setProperty("--fh-sidebar-width", `${newWidth}px`);
          document.documentElement.style.setProperty("--fh-current-sidebar-width", `${newWidth}px`);
          localStorage.setItem("fh-sidebar-width", String(newWidth));
        };

        const onMouseUp = () => {
          document.documentElement.classList.remove("fh-sidebar-resizing");
          document.removeEventListener("mousemove", onMouseMove);
          document.removeEventListener("mouseup", onMouseUp);
        };

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
      });
    }
  }

  initSidebarControls();

  // =========================================================
  // ICON NORMALIZER (Single Source of Truth: Lucide Icons)
  // =========================================================
  const LUCIDE_PATHS = {
    cpu: `<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>`,
    wrench: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>`,
    truck: `<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>`,
    repeat: `<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>`,
    shieldCheck: `<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>`,
    trendingDown: `<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>`,
    layers: `<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>`,
    monitor: `<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>`,
    users: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>`,
    clipboardList: `<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>`,
    calendar: `<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>`,
    package: `<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>`,
    layoutGrid: `<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>`,
    fileText: `<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>`,
    barChart: `<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>`,
    clock: `<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>`,
    checkCircle: `<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>`,
    ruler: `<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>`,
    sparkles: `<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>`,
    eye: `<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>`,
    eyeOff: `<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>`,
    dot: `<circle cx="12" cy="12" r="4"/>`,
  };

  function makeLucideSvg(key, size = 18) {
    const paths = LUCIDE_PATHS[key] || LUCIDE_PATHS.dot;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  }

  function pickIconKey(label) {
    const t = label.toLowerCase();
    if (t.includes("machines")) return "cpu";
    if (t.includes("tooling") && !t.includes("repair") && !t.includes("verifikasi")) return "wrench";
    if (t.includes("supply & forklift") || t.includes("forklift")) return "truck";
    if (t.includes("4m change")) return "repeat";
    if (t.includes("quality control")) return "shieldCheck";
    if (t.includes("factory loss")) return "trendingDown";
    if (t.includes("scraping")) return "layers";
    if (t.includes("dashboard") || t.includes("executive")) return "layoutGrid";
    if (t.includes("(tv)") || t.includes("monitoring machine")) return "monitor";
    if (t.includes("job")) return "users";
    if (t.includes("repair") || t.includes("request (manual)") || t.includes("template")) return "clipboardList";
    if (t === "pm" || t.includes("schedule") || t.includes("preventive")) return "calendar";
    if (t.includes("preparation") || t.includes("part master")) return "package";
    if (t.includes("accuracy") || t.includes("analytics") || t.includes("report")) return "barChart";
    if (t.includes("checksheet accuracy")) return "clock";
    if (t.includes("instrument")) return "ruler";
    if (t.includes("verifikasi") || t.includes("my quality") || t.includes("monitoring request")) return "checkCircle";
    if (t.includes("daftar")) return "fileText";
    if (t === "quality") return "sparkles";
    return "dot";
  }

  function normalizeSidebarIcons() {
    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;
    document.querySelectorAll("aside nav a, aside nav button").forEach((item) => {
      // Clean emojis from text nodes
      const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (emojiRegex.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(emojiRegex, "").trim();
        }
        emojiRegex.lastIndex = 0;
      }

      const label = item.textContent.trim();
      const iconKey = pickIconKey(label);
      const leadingContainer = item.tagName === "BUTTON" ? item.querySelector("div:first-child") : item;
      if (!leadingContainer) return;

      const existingSvg = leadingContainer.querySelector("svg");
      const wrapper = document.createElement("span");
      wrapper.innerHTML = makeLucideSvg(iconKey, 18);
      const newSvg = wrapper.firstElementChild;

      if (existingSvg) {
        existingSvg.replaceWith(newSvg);
      } else {
        leadingContainer.prepend(newSvg);
      }
    });
  }

  normalizeSidebarIcons();

  // Highlight active page in sidebar & enforce left-alignment on all nav items
  function syncActiveNavAndAlignment() {
    const currentPath = window.location.pathname;
    document.querySelectorAll("aside a").forEach((a) => {
      const href = a.getAttribute("href");
      if (href && href !== "/" && (currentPath === href || currentPath.startsWith(href + "/"))) {
        a.classList.add("fh-nav-active");
      } else if (href === "/" && currentPath === "/") {
        a.classList.add("fh-nav-active");
      } else {
        a.classList.remove("fh-nav-active");
      }

      // Force left-alignment on all submenu items
      if (!a.closest("aside > div:last-child")) {
        a.style.setProperty("justify-content", "flex-start", "important");
        a.style.setProperty("margin-left", "0", "important");
      }
    });
  }

  syncActiveNavAndAlignment();

  // =========================================================
  // LOGIN PAGE: Clean minimalist UI + Show/Hide Password toggle
  // =========================================================
  function initLoginPage() {
    const pwInput = document.querySelector('input[type="password"]');
    if (!pwInput || document.querySelector("aside")) return;

    document.documentElement.classList.add("fh-login-page");

    const parent = pwInput.parentElement;
    if (parent && !document.getElementById("fh-toggle-password")) {
      if (getComputedStyle(parent).position === "static") {
        parent.style.position = "relative";
      }
      pwInput.style.setProperty("padding-right", "42px", "important");

      const eyeBtn = document.createElement("button");
      eyeBtn.id = "fh-toggle-password";
      eyeBtn.type = "button";
      eyeBtn.title = "Tampilkan / Sembunyikan Password";
      eyeBtn.innerHTML = makeLucideSvg("eye", 18);

      eyeBtn.addEventListener("click", () => {
        const isHidden = pwInput.type === "password";
        pwInput.type = isHidden ? "text" : "password";
        eyeBtn.innerHTML = makeLucideSvg(isHidden ? "eyeOff" : "eye", 18);
      });

      parent.appendChild(eyeBtn);
    }
  }

  initLoginPage();

  // Router modular per halaman FactoryHub
  if (path.startsWith("/quality/checksheet-master")) {
    // TODO: Perbaikan UX Checksheet Master
  } else if (path.startsWith("/quality/checksheet-accuracy")) {
    // TODO: Perbaikan UX Daily Accuracy
  } else if (path.startsWith("/quality/daily-accuracy")) {
    // TODO: Perbaikan UX Daily Accuracy Dashboard
  }
})();
