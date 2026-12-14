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
    const isMobile = window.innerWidth <= 768;
    if (asidePos === "fixed" && sibling && !isMobile) {
      sibling.classList.add("fh-main-synced");
      const pl = parseFloat(getComputedStyle(sibling).paddingLeft);
      const ml = parseFloat(getComputedStyle(sibling).marginLeft);
      if (pl > 0 || ml === 0) {
        sibling.style.setProperty("padding-left", "var(--fh-current-sidebar-width)", "important");
      } else {
        sibling.style.setProperty("margin-left", "var(--fh-current-sidebar-width)", "important");
      }
    } else if (sibling && isMobile) {
      sibling.style.removeProperty("padding-left");
      sibling.style.removeProperty("margin-left");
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
    if (btn) {
      btn.title = STATE_LABELS[state];
      btn.setAttribute("aria-label", STATE_LABELS[state]);
      btn.setAttribute("aria-expanded", String(state === "expanded"));
    }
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
      btn.setAttribute("aria-label", STATE_LABELS[current]);
      btn.setAttribute("aria-expanded", String(current === "expanded"));

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && window.innerWidth <= 768 && localStorage.getItem("fh-sidebar-state") === "expanded") {
          applySidebarState("hidden");
        }
      });

      window.addEventListener("resize", syncMainLayout);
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
    ticket: `<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>`,
    activity: `<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>`,
    alertTriangle: `<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>`,
    zap: `<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>`,
    settings: `<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>`,
    camera: `<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>`,
    user: `<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
    bookOpen: `<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>`,
    check: `<path d="M20 6 9 17l-5-5"/>`,
    x: `<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`,
    search: `<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>`,
    pencil: `<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>`,
    mapPin: `<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>`,
    lightbulb: `<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>`,
    lock: `<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
    tag: `<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>`,
    flag: `<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>`,
    trash: `<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>`,
    upload: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>`,
    arrowUp: `<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>`,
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
    if (t === "quality") return "shieldCheck";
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
    let bestMatch = null;
    let bestLen = -1;

    document.querySelectorAll("aside a").forEach((a) => {
      a.classList.remove("fh-nav-active");
      const href = a.getAttribute("href");
      let linkPath = "";
      if (href) {
        try {
          linkPath = new URL(href, window.location.origin).pathname;
        } catch (_) {
          linkPath = href;
        }
      }

      if (linkPath === "/" && currentPath === "/") {
        if (1 > bestLen) {
          bestLen = 1;
          bestMatch = a;
        }
      } else if (linkPath && linkPath !== "/" && (currentPath === linkPath || currentPath.startsWith(linkPath + "/"))) {
        if (linkPath.length > bestLen) {
          bestLen = linkPath.length;
          bestMatch = a;
        }
      }

      // Force left-alignment on all submenu items
      if (!a.closest("aside > div:last-child")) {
        a.style.setProperty("justify-content", "flex-start", "important");
        a.style.setProperty("margin-left", "0", "important");
      }
    });

    if (bestMatch) {
      bestMatch.classList.add("fh-nav-active");
    }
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
      eyeBtn.setAttribute("aria-label", "Tampilkan password");
      eyeBtn.setAttribute("aria-pressed", "false");
      eyeBtn.innerHTML = makeLucideSvg("eye", 18);

      eyeBtn.addEventListener("click", () => {
        const isHidden = pwInput.type === "password";
        pwInput.type = isHidden ? "text" : "password";
        eyeBtn.innerHTML = makeLucideSvg(isHidden ? "eyeOff" : "eye", 18);
        eyeBtn.setAttribute("aria-label", isHidden ? "Sembunyikan password" : "Tampilkan password");
        eyeBtn.setAttribute("aria-pressed", String(isHidden));
      });

      parent.appendChild(eyeBtn);
    }
  }

  initLoginPage();

  // =========================================================
  // HOME PAGE: Clean Operations Hub (No Stock Photos / No Slop)
  // =========================================================
  function pickHomeIconKey(title, href = "") {
    const t = title.toLowerCase();
    const u = href.toLowerCase();
    if (t.includes("ticketing") || u.includes("/ticketing")) return "ticket";
    if (t.includes("monitoring dashboard") || u.endsWith("/monitoring")) return "activity";
    if (t.includes("pm schedule") || u.includes("calendar")) return "calendar";
    if (t.includes("master assets") || u.includes("/machines")) return "cpu";
    if (t.includes("repair request") || u.includes("tooling-tickets")) return "clipboardList";
    if (t.includes("active jobs") || u.includes("/monitoring/job")) return "wrench";
    if (t.includes("quality dashboard") || u.includes("/quality/dashboard")) return "shieldCheck";
    if (t.includes("checksheet accuracy") || u.includes("/quality/tickets/daily")) return "clock";
    if (t.includes("part master") || u.includes("part-item")) return "package";
    if (t.includes("monitoring request") || u.includes("/quality/monitoring")) return "checkCircle";
    if (t.includes("my tasks") || u.includes("my-tickets")) return "fileText";
    if (t.includes("quality loss") || u.includes("loss-quality")) return "trendingDown";
    if (t.includes("delivery") || u.includes("loss-delivery")) return "truck";
    if (t.includes("safety") || u.includes("loss-safety")) return "alertTriangle";
    if (t.includes("stamping") || t.includes("stamp")) return "layers";
    if (t.includes("assembly") || t.includes("assy")) return "layoutGrid";
    if (t.includes("utilities") || u.includes("/utilities")) return "zap";
    return "layoutGrid";
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function initHomePage() {
    if (path !== "/" && path !== "/home") return;
    const main = document.querySelector("main");
    if (!main || !main.querySelector(".photo-card")) return;

    const container = main.querySelector(".pb-16") || main.firstElementChild;
    if (!container) return;

    document.documentElement.classList.add("fh-home-page");

    // Extract dynamic user name & server date from existing DOM
    const userSpan = container.querySelector("h1 span");
    const userName = userSpan ? userSpan.textContent.trim() : "";

    function extractBgUrl(el) {
      if (!el) return "";
      const cls = el.className || "";
      const m = cls.match(/bg-\[url\(['"]?([^'")\]]+)['"]?\)\]/);
      if (m) return m[1];
      const bg = getComputedStyle(el).backgroundImage;
      const m2 = bg && bg.match(/url\(['"]?([^'")]+)['"]?\)/);
      return m2 ? m2[1] : "";
    }

    const headerRow = container.firstElementChild;
    const heroBgEl = headerRow ? headerRow.querySelector('[class*="bg-[url("]') : null;
    const heroBgUrl = extractBgUrl(heroBgEl);

    // Extract each module section and its permitted links
    const sections = [];
    Array.from(container.children).forEach((block, idx) => {
      if (idx === 0) return; // skip header bento
      const h2 = block.querySelector("h2");
      if (!h2) return;
      const sectionTitle = h2.textContent.replace(/\s+/g, " ").trim();
      const subtitleEl = h2.parentElement ? h2.parentElement.querySelector("p") : null;
      const sectionSubtitle = subtitleEl ? subtitleEl.textContent.trim() : "";

      const links = Array.from(block.querySelectorAll("a[href]")).map((a) => {
        const titleEl = a.querySelector("h3");
        const descEl = a.querySelector("p");
        const bgEl = a.querySelector(".bg-img");
        const title = titleEl ? titleEl.textContent.replace(/\s+/g, " ").trim() : a.textContent.trim();
        const desc = descEl ? descEl.textContent.replace(/\s+/g, " ").trim() : "";
        return {
          href: a.getAttribute("href"),
          title,
          desc,
          bgUrl: extractBgUrl(bgEl),
          iconKey: pickHomeIconKey(title, a.getAttribute("href") || ""),
        };
      });

      if (links.length > 0) {
        sections.push({ title: sectionTitle, subtitle: sectionSubtitle, links });
      }
    });

    const featuredKeywords = [
      "monitoring dashboard",
      "quality dashboard",
      "quality loss",
      "master utilities",
    ];

    const sectionsHtml =
      sections.length === 0
        ? `<div class="fh-home-empty">
             <h2>No modules available</h2>
             <p>No operational modules are assigned to your account. Contact an administrator if you need access.</p>
           </div>`
        : sections
            .map((sec) => {
              const cardsHtml = sec.links
                .map((item) => {
                  const isFeatured =
                    sec.links.length === 1 ||
                    featuredKeywords.some((kw) => item.title.toLowerCase().includes(kw));
                  const bgHtml = item.bgUrl
                    ? `<div class="fh-home-card-media" style="background-image: url('${escapeHtml(item.bgUrl)}')" aria-hidden="true"></div>`
                    : "";
                  return `
                    <a href="${escapeHtml(item.href)}" class="fh-home-card${isFeatured ? " fh-home-card--featured" : ""}">
                      <div class="fh-home-card-main">
                        <div class="fh-home-card-icon" aria-hidden="true">
                          ${makeLucideSvg(item.iconKey, 20)}
                        </div>
                        <div class="fh-home-card-body">
                          <h3>${escapeHtml(item.title)}</h3>
                          ${item.desc ? `<p>${escapeHtml(item.desc)}</p>` : ""}
                        </div>
                      </div>
                      ${bgHtml}
                    </a>
                  `;
                })
                .join("");

              return `
                <section class="fh-home-section">
                  <header class="fh-home-section-head">
                    <h2>${escapeHtml(sec.title)}</h2>
                    ${sec.subtitle ? `<p>${escapeHtml(sec.subtitle)}</p>` : ""}
                  </header>
                  <div class="fh-home-grid">
                    ${cardsHtml}
                  </div>
                </section>
              `;
            })
            .join("");

    const heroBgHtml = heroBgUrl
      ? `<div class="fh-home-header-media" style="background-image: url('${escapeHtml(heroBgUrl)}')" aria-hidden="true"></div>`
      : "";

    container.className = "fh-home-wrap";
    container.innerHTML = `
      <header class="fh-home-header">
        <div class="fh-home-header-main">
          <div class="fh-home-welcome">
            <h1>Welcome back${userName ? `, <span>${escapeHtml(userName)}</span>` : ""}</h1>
            <p>Select a manufacturing module or operational tool below.</p>
          </div>
        </div>
        ${heroBgHtml}
      </header>
      <div class="fh-home-sections">
        ${sectionsHtml}
      </div>
    `;
  }

  initHomePage();

  // =========================================================
  // GLOBAL UI NORMALIZER: Replace Emojis -> Lucide Icons
  // =========================================================
  const EMOJI_ICON_MAP = {
    "📦": "package",
    "🚜": "truck",
    "🚚": "truck",
    "📷": "camera",
    "📅": "calendar",
    "👤": "user",
    "👥": "users",
    "📋": "clipboardList",
    "📘": "bookOpen",
    "📊": "barChart",
    "📈": "barChart",
    "📉": "trendingDown",
    "⚠": "alertTriangle",
    "⚠️": "alertTriangle",
    "🚨": "alertTriangle",
    "✓": "check",
    "✅": "checkCircle",
    "✗": "x",
    "✕": "x",
    "🛑": "x",
    "🔍": "search",
    "✏": "pencil",
    "✏️": "pencil",
    "⚙": "settings",
    "⚙️": "settings",
    "🛠": "wrench",
    "🛠️": "wrench",
    "⚡": "zap",
    "📺": "monitor",
    "📱": "monitor",
    "📍": "mapPin",
    "💡": "lightbulb",
    "🔄": "repeat",
    "🏭": "layers",
    "🏢": "layoutGrid",
    "🏷": "tag",
    "🏷️": "tag",
    "📡": "activity",
    "🔐": "lock",
    "📐": "ruler",
    "🔩": "wrench",
    "🎯": "checkCircle",
    "★": "flag",
    "🔺": "alertTriangle",
    "🟢": "dot",
    "🌐": "activity",
  };

  const GLOBAL_EMOJI_RE = /([\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✓✗✕★]\uFE0F?)/gu;

  function normalizeMainContent(root = document.querySelector("main")) {
    if (!root) return;

    // 1. Replace functional emojis with Lucide SVG icons; strip decorative-only emojis
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (
          tag === "SCRIPT" ||
          tag === "STYLE" ||
          tag === "TEXTAREA" ||
          tag === "CODE" ||
          tag === "PRE" ||
          parent.closest(".fh-inline-icon, svg")
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        GLOBAL_EMOJI_RE.lastIndex = 0;
        return GLOBAL_EMOJI_RE.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      },
    });

    const nodesToClean = [];
    let textNode;
    while ((textNode = walker.nextNode())) {
      nodesToClean.push(textNode);
    }

    nodesToClean.forEach((n) => {
      const parent = n.parentElement;
      if (!parent) return;
      GLOBAL_EMOJI_RE.lastIndex = 0;

      // <option> cannot contain SVG children; strip emojis cleanly there
      if (parent.tagName === "OPTION" || parent.tagName === "TITLE") {
        n.nodeValue = n.nodeValue.replace(GLOBAL_EMOJI_RE, "").replace(/\s{2,}/g, " ").trim();
        return;
      }

      const parts = n.nodeValue.split(GLOBAL_EMOJI_RE);
      if (parts.length <= 1) return;

      const btnParent = parent.closest("button, a");
      const btnHasSvg = Boolean(btnParent && btnParent.querySelector("svg"));

      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (!part) return;
        GLOBAL_EMOJI_RE.lastIndex = 0;
        if (GLOBAL_EMOJI_RE.test(part)) {
          if (btnHasSvg) return;
          const iconKey = EMOJI_ICON_MAP[part] || EMOJI_ICON_MAP[part.replace(/\uFE0F/g, "")];
          if (iconKey) {
            const span = document.createElement("span");
            span.className = "fh-inline-icon";
            span.setAttribute("aria-hidden", "true");
            span.innerHTML = makeLucideSvg(iconKey, 15);
            frag.appendChild(span);
          }
        } else {
          const cleanPart = btnHasSvg ? part.replace(/^\s+/, "") : part.replace(/^\s+/, (m) => (frag.childNodes.length ? " " : m));
          frag.appendChild(document.createTextNode(cleanPart));
        }
      });

      parent.replaceChild(frag, n);
    });

    // 2. Unify stroke-width on UI icon SVGs (skip charts & large illustrations)
    root.querySelectorAll("svg").forEach((svg) => {
      if (svg.closest(".apexcharts-canvas, .recharts-wrapper")) {
        svg.setAttribute("data-fh-keep-stroke", "1");
        return;
      }
      const rect = svg.getBoundingClientRect();
      if (rect.width > 48 || rect.height > 48) {
        svg.setAttribute("data-fh-keep-stroke", "1");
        return;
      }
      const stroke = svg.getAttribute("stroke");
      if (stroke && stroke !== "none") {
        svg.setAttribute("stroke-width", "1.75");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
      }
    });
  }

  function normalizeManualModals() {
    document.querySelectorAll('body > div.fixed').forEach((modal) => {
      if (modal.querySelector('[aria-label="Language Switcher"]') || /Manual Book/i.test(modal.textContent.slice(0, 400))) {
        if (!modal.classList.contains("fh-manual-modal")) {
          modal.classList.add("fh-manual-modal");
          normalizeMainContent(modal);
        }
      }
    });
  }

  normalizeMainContent();
  normalizeManualModals();

  // Keep dynamic Alpine.js / AJAX views & teleported Manual Book modals clean
  const mainEl = document.querySelector("main");
  if (mainEl) {
    let normTimer = null;
    const observer = new MutationObserver(() => {
      if (normTimer) clearTimeout(normTimer);
      normTimer = setTimeout(() => normalizeMainContent(mainEl), 120);
    });
    observer.observe(mainEl, { childList: true, subtree: true });
  }

  const bodyObserver = new MutationObserver(() => {
    normalizeManualModals();
  });
  bodyObserver.observe(document.body, { childList: true });

  function initScrollTopButton() {
    if (path === "/login" || path.startsWith("/login")) return;
    document.querySelectorAll('div[x-data="aiAssistant()"]').forEach((el) => el.remove());
    if (document.getElementById("fh-scroll-top")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "fh-scroll-top";
    btn.title = "Scroll to top";
    btn.setAttribute("aria-label", "Scroll to top");
    btn.innerHTML = makeLucideSvg("arrowUp", 18);
    document.body.appendChild(btn);

    const getScrollHost = () =>
      document.querySelector("main > div.overflow-y-auto") ||
      document.querySelector("main > div") ||
      null;

    const updateVisibility = () => {
      const host = getScrollHost();
      const top = Math.max(window.scrollY || 0, host ? host.scrollTop : 0);
      btn.classList.toggle("fh-scroll-top--visible", top > 180);
    };

    window.addEventListener("scroll", updateVisibility, { passive: true });
    const host = getScrollHost();
    if (host) host.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();

    btn.addEventListener("click", () => {
      const activeHost = getScrollHost();
      if (activeHost && activeHost.scrollTop > 0) {
        activeHost.scrollTo({ top: 0, behavior: "smooth" });
      }
      if ((window.scrollY || 0) > 0) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  initScrollTopButton();

  // Router modular per halaman FactoryHub
  if (path === "/quality/checksheet-master") {
    initQualityPages();
  } else if (/^\/quality\/checksheet-master\/(\d+\/(edit|revise)|create)$/.test(path)) {
    initChecksheetEditPage();
  } else if (/^\/quality\/checksheet-master\/\d+$/.test(path)) {
    initChecksheetShowPage();
  } else if (/^\/quality\/checksheet-master\/\d+\/print$/.test(path)) {
    initChecksheetPrintFix();
  } else if (path.startsWith("/quality/checksheet-accuracy")) {
    initQualityPages();
    initAutoJudgementGuard();
  } else if (path.startsWith("/quality/")) {
    initQualityPages();
  }

  // =========================================================
  // CHECKSHEET STANDARD FORMATTER & PARSER (STANDAR_BAKU)
  // =========================================================
  const STANDARD_METHODS = [
    "Caliper", "Micrometer", "Height Gauge", "Roll Meter", "Steelrule",
    "Ruler Gg", "Dial Indicator", "Pin chk.", "Pin chk. / Caliper",
    "Insert Pin Datum", "Thread Gauge", "Bolt", "Torque Wrench",
    "Tapper Gauge", "Tapper Gg", "Feeler Gauge", "Feeler Gg",
    "Visual", "Millsheet", "Data Label", "Hammering", "Thickness Meter",
  ];

  function normalizeStandardText(raw) {
    if (!raw) return raw;
    let s = String(raw).trim();
    if (!s || s === "-") return s;

    s = s
      .replace(/(\d),(\d)/g, "$1.$2")
      .replace(/\u2D17/g, "µ")
      .replace(/\b(\d+(?:\.\d+)?)\s*um\b/gi, "$1 µm")
      .replace(/[ø⌀]/g, "Ø")
      .replace(/Ø\s*/g, "Ø ")
      .replace(/<=/g, "≤")
      .replace(/>=/g, "≥")
      .replace(/\bmax\.?\s*:?\s*/gi, "≤ ")
      .replace(/\bmin\.?\s*:?\s*/gi, "≥ ")
      .replace(/^\s*±\s*/, "0 ± ")
      .replace(/^\s*\+\s*(\d+(?:\.\d+)?)\s*\/\s*-\s*(\d+(?:\.\d+)?)/, "0 + $1 / - $2")
      .replace(/\s*±\s*/g, " ± ")
      .replace(/^≤\s*/, "≤ ")
      .replace(/^≥\s*/, "≥ ")
      .replace(/\s{2,}/g, " ")
      .trim();
    return s;
  }

  function parseStandardRange(rawStd) {
    if (!rawStd || String(rawStd).trim() === "-") return { mode: "manual" };
    const s = String(rawStd).trim()
      .replace(/(\d),(\d)/g, "$1.$2")
      .replace(/[()[\]]/g, " ")
      .replace(/ø|⌀/gi, "Ø")
      .replace(/<=/g, "≤")
      .replace(/>=/g, "≥")
      .replace(/\bmax\.?\s*:?\s*/gi, "≤ ")
      .replace(/\bmin\.?\s*:?\s*/gi, "≥ ")
      .replace(/\s+/g, " ")
      .trim();

    if (/^(OK\s*\/\s*NG|SESUAI\s*SAMPLE|GO\s*\/\s*NO\s*GO)$/i.test(s)) {
      return { mode: "qualitative" };
    }

    let m = s.match(/^[ØR□]?\s*(\d+(?:\.\d+)?)°?\s*([+-])\s*(\d+(?:\.\d+)?)°?\s*\/\s*([+-])\s*(\d+(?:\.\d+)?)°?/);
    if (m) {
      const n = +m[1];
      const b1 = n + (m[2] === "-" ? -m[3] : +m[3]);
      const b2 = n + (m[4] === "-" ? -m[5] : +m[5]);
      return { mode: "range", min: Math.min(b1, b2), max: Math.max(b1, b2) };
    }

    m = s.match(/^[ØR□]?\s*(\d+(?:\.\d+)?)°?\s*±\s*(\d+(?:\.\d+)?)°?/);
    if (m) {
      return { mode: "range", min: +(+m[1] - +m[2]).toFixed(4), max: +(+m[1] + +m[2]).toFixed(4) };
    }

    m = s.match(/^(?:≤|BURRY\s*≤)\s*(\d+(?:\.\d+)?)/i);
    if (m) return { mode: "max", min: 0, max: +m[1] };

    m = s.match(/^≥\s*(\d+(?:\.\d+)?)/i) || s.match(/(\d+(?:\.\d+)?)\s*(?:µm|µ|mm|kN)\s*≥/i);
    if (m) return { mode: "min", min: +m[1], max: Infinity };

    m = s.match(/^(\d+(?:\.\d+)?)\s*[~–-]\s*(\d+(?:\.\d+)?)/);
    if (m && +m[1] < +m[2]) return { mode: "range", min: +m[1], max: +m[2] };

    return { mode: "manual" };
  }

  function initChecksheetPrintFix() {
    const bodyText = document.body ? document.body.textContent : "";
    const isSsw = bodyText.includes("SAI/RC/QA/02/01") || /\bSSW\b/.test(bodyText);
    if (!isSsw) return;
    document.querySelectorAll("h1, h2, h3, div, td, th").forEach((el) => {
      if (el.children.length === 0 && el.textContent.trim() === "FINAL CHECK SHEET") {
        el.textContent = "CHECK SHEET SPOT WELDING (IPQC SSW)";
      }
    });
  }

  function initAutoJudgementGuard() {
    // Fix Problem #55: ensure table wrappers can scroll vertically
    document.querySelectorAll("main .overflow-hidden").forEach((el) => {
      if (el.querySelector("table") && el.scrollHeight > el.clientHeight + 20) {
        el.style.overflowY = "auto";
      }
    });

    // Fix Problem #54: live guard for Max / Min / Range standards on numeric inputs
    document.querySelectorAll('main input[type="number"], main input[name*="actual" i]').forEach((inp) => {
      const row = inp.closest("tr");
      if (!row) return;
      const cells = Array.from(row.querySelectorAll("td"));
      const stdText = cells.map((c) => c.textContent.trim()).find((t) => /[≤≥±~]|max|min/i.test(t));
      if (!stdText) return;
      const parsed = parseStandardRange(stdText);
      if (parsed.mode === "manual" || parsed.mode === "qualitative") return;

      let badge = row.querySelector(".fh-judge-guard");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "fh-judge-guard";
        badge.setAttribute("aria-live", "polite");
        inp.after(badge);
      }

      const checkVal = () => {
        const raw = inp.value.trim().replace(",", ".");
        if (!raw) {
          badge.textContent = "";
          badge.className = "fh-judge-guard";
          return;
        }
        const num = parseFloat(raw);
        if (isNaN(num)) return;
        const ok = num >= parsed.min && num <= parsed.max;
        badge.textContent = ok ? "OK" : "NG";
        badge.className = `fh-judge-guard ${ok ? "fh-judge-guard--ok" : "fh-judge-guard--ng"}`;
      };

      inp.addEventListener("input", checkVal);
      checkVal();
    });
  }

  function initChecksheetEditPage() {
    const form = document.getElementById("main-form") || document.getElementById("revise-form");
    if (!form) return;

    document.documentElement.classList.add("fh-tmpl-edit-page");
    if (form.id === "revise-form") {
      document.documentElement.classList.add("fh-revise-page");
    }

    // 1. Clean "Revisi vs Edit" / "Panduan Revisi" & primary submit button
    const guideLink = form.querySelector('a[href*="manual"]');
    if (guideLink) {
      guideLink.className = "fh-tmpl-btn-secondary";
    }
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.className = "fh-tmpl-btn-primary";
    }

    // Preserve delta revision triangle SVG strokes
    form.querySelectorAll('svg[viewBox="0 0 24 22"]').forEach((svg) => {
      svg.setAttribute("data-fh-keep-stroke", "1");
    });

    // 2. Upgrade Existing Reference Images with visible Delete/Undo toggle
    form.querySelectorAll('input[name="remove_images[]"]').forEach((checkbox) => {
      const card = checkbox.closest("div.relative");
      if (!card) return;
      card.className = "fh-ref-img-card";

      const oldBadgeWrap = checkbox.closest("div.absolute");
      const oldLabel = checkbox.closest("label");
      const oldHoverBar = card.querySelector("div.bottom-0");
      if (oldHoverBar) oldHoverBar.remove();

      // Move checkbox directly into card (hidden) and remove old ugly <label> with X svg
      checkbox.style.display = "none";
      card.appendChild(checkbox);
      if (oldLabel) oldLabel.remove();

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "fh-ref-img-del";
      toggleBtn.setAttribute("aria-pressed", "false");

      const statusBadge = document.createElement("div");
      statusBadge.className = "fh-ref-img-status";
      statusBadge.textContent = "Marked for deletion";

      function syncDeleteState() {
        const checked = checkbox.checked;
        card.classList.toggle("fh-ref-img-card--deleted", checked);
        toggleBtn.setAttribute("aria-pressed", String(checked));
        toggleBtn.innerHTML = checked
          ? `${makeLucideSvg("repeat", 14)}<span>Undo</span>`
          : `${makeLucideSvg("trash", 14)}<span>Delete</span>`;
      }

      toggleBtn.addEventListener("click", (e) => {
        e.preventDefault();
        checkbox.checked = !checkbox.checked;
        syncDeleteState();
      });

      if (oldBadgeWrap) {
        oldBadgeWrap.className = "fh-ref-img-actions";
        oldBadgeWrap.appendChild(toggleBtn);
      } else {
        card.appendChild(toggleBtn);
      }
      card.appendChild(statusBadge);
      syncDeleteState();
    });

    // 3. Upgrade File Input into Drag & Drop + Paste Dropzone with Live Previews
    const fileInput = form.querySelector('input[type="file"][name="images[]"]');
    if (fileInput) {
      const box = fileInput.closest("div");
      if (box) {
        box.className = "fh-upload-zone";
        fileInput.className = "fh-upload-native-input";

        const dt = new DataTransfer();

        const previewGrid = document.createElement("div");
        previewGrid.className = "fh-upload-previews";

        const zoneContent = document.createElement("div");
        zoneContent.className = "fh-upload-inner";
        zoneContent.innerHTML = `
          <div class="fh-upload-icon" aria-hidden="true">${makeLucideSvg("upload", 20)}</div>
          <p class="fh-upload-title">Drag & drop images here, or paste screenshot (Ctrl+V / Cmd+V)</p>
          <p class="fh-upload-sub">Supports PNG, JPG, JPEG, WEBP. Multiple files allowed.</p>
          <div class="fh-upload-btns">
            <button type="button" class="fh-tmpl-btn-primary fh-upload-choose-btn">Choose Files</button>
            <button type="button" class="fh-tmpl-btn-secondary fh-upload-paste-btn">Paste from Clipboard</button>
          </div>
          <div class="fh-upload-feedback" aria-live="polite"></div>
        `;

        box.innerHTML = "";
        box.append(fileInput, zoneContent, previewGrid);

        const feedbackEl = zoneContent.querySelector(".fh-upload-feedback");
        const chooseBtn = zoneContent.querySelector(".fh-upload-choose-btn");
        const pasteBtn = zoneContent.querySelector(".fh-upload-paste-btn");

        function setFeedback(msg, isError = false) {
          feedbackEl.textContent = msg;
          feedbackEl.className = `fh-upload-feedback${isError ? " fh-upload-feedback--error" : ""}`;
        }

        function syncAndRenderPreviews() {
          fileInput.files = dt.files;
          previewGrid.innerHTML = "";
          Array.from(dt.files).forEach((file, idx) => {
            const item = document.createElement("div");
            item.className = "fh-upload-preview-item";

            const img = document.createElement("img");
            img.alt = file.name;
            const url = URL.createObjectURL(file);
            img.src = url;
            img.onload = () => URL.revokeObjectURL(url);

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "fh-ref-img-del fh-upload-preview-del";
            removeBtn.title = `Remove ${file.name}`;
            removeBtn.setAttribute("aria-label", `Remove ${file.name}`);
            removeBtn.innerHTML = makeLucideSvg("x", 14);
            removeBtn.addEventListener("click", () => {
              const next = new DataTransfer();
              Array.from(dt.files).forEach((f, i) => {
                if (i !== idx) next.items.add(f);
              });
              dt.items.clear();
              Array.from(next.files).forEach((f) => dt.items.add(f));
              syncAndRenderPreviews();
              setFeedback(dt.files.length ? `${dt.files.length} image(s) ready to upload.` : "");
            });

            const nameEl = document.createElement("span");
            nameEl.className = "fh-upload-preview-name";
            nameEl.textContent = file.name;

            item.append(img, removeBtn, nameEl);
            previewGrid.appendChild(item);
          });
        }

        function addImageFiles(fileList) {
          let added = 0;
          Array.from(fileList || []).forEach((file) => {
            if (!file.type.startsWith("image/")) return;
            const name = file.name && file.name !== "image.png"
              ? file.name
              : `pasted-${Date.now()}-${added + 1}.png`;
            const namedFile = new File([file], name, { type: file.type || "image/png" });
            dt.items.add(namedFile);
            added++;
          });
          if (added > 0) {
            syncAndRenderPreviews();
            setFeedback(`${dt.files.length} image(s) ready to upload.`);
          } else {
            setFeedback("No valid image files found.", true);
          }
        }

        chooseBtn.addEventListener("click", () => fileInput.click());

        fileInput.addEventListener("change", () => {
          if (fileInput.files && fileInput.files.length > 0) {
            addImageFiles(fileInput.files);
          }
        });

        box.addEventListener("dragover", (e) => {
          e.preventDefault();
          box.classList.add("fh-upload-zone--drag");
        });

        box.addEventListener("dragleave", (e) => {
          if (!box.contains(e.relatedTarget)) {
            box.classList.remove("fh-upload-zone--drag");
          }
        });

        box.addEventListener("drop", (e) => {
          e.preventDefault();
          box.classList.remove("fh-upload-zone--drag");
          if (e.dataTransfer && e.dataTransfer.files.length > 0) {
            addImageFiles(e.dataTransfer.files);
          }
        });

        document.addEventListener("paste", (e) => {
          const items = e.clipboardData && e.clipboardData.items;
          if (!items) return;
          const imgFiles = [];
          Array.from(items).forEach((item) => {
            if (item.type && item.type.startsWith("image/")) {
              const f = item.getAsFile();
              if (f) imgFiles.push(f);
            }
          });
          if (imgFiles.length > 0) {
            e.preventDefault();
            addImageFiles(imgFiles);
          }
        });

        pasteBtn.addEventListener("click", async () => {
          if (!navigator.clipboard || !navigator.clipboard.read) {
            setFeedback("Press Ctrl+V / Cmd+V anywhere on this page to paste an image.");
            return;
          }
          try {
            const clipItems = await navigator.clipboard.read();
            const imgFiles = [];
            for (const ci of clipItems) {
              const imgType = ci.types.find((t) => t.startsWith("image/"));
              if (imgType) {
                const blob = await ci.getType(imgType);
                imgFiles.push(new File([blob], `clipboard-${Date.now()}.png`, { type: imgType }));
              }
            }
            if (imgFiles.length > 0) {
              addImageFiles(imgFiles);
            } else {
              setFeedback("Clipboard does not contain an image.", true);
            }
          } catch (_) {
            setFeedback("Press Ctrl+V / Cmd+V anywhere on this page to paste an image.");
          }
        });
      }
    }

    normalizeMainContent(form);

    // 4. Autocomplete 22 Standard Methods (<datalist>)
    if (!document.getElementById("fh-method-list")) {
      const dl = document.createElement("datalist");
      dl.id = "fh-method-list";
      dl.innerHTML = STANDARD_METHODS.map((m) => `<option value="${escapeHtml(m)}"></option>`).join("");
      document.body.appendChild(dl);
    }

    function bindMethodDatalist(scope = form) {
      scope.querySelectorAll('input[name*="[method]"], input[name*="[instrument_tools]"], input[data-field="method"], input[data-field="instrument_tools"]').forEach((inp) => {
        inp.setAttribute("list", "fh-method-list");
      });
    }
    bindMethodDatalist();

    const tbodyTarget = form.querySelector("#inspection-tbody, #revise-tbody");
    if (tbodyTarget) {
      const rowObserver = new MutationObserver(() => bindMethodDatalist(tbodyTarget));
      rowObserver.observe(tbodyTarget, { childList: true });
    }

    // 5. Toolbar Tools: "Rapikan Format Standard" + "Paste dari Excel"
    const addRowBtn = form.querySelector('button[onclick*="addNewRow"], button[onclick*="addRevisedRow"]');
    if (addRowBtn && addRowBtn.parentElement) {
      const toolWrap = document.createElement("div");
      toolWrap.className = "fh-edit-tools";

      const formatBtn = document.createElement("button");
      formatBtn.type = "button";
      formatBtn.className = "fh-tmpl-btn-secondary";
      formatBtn.innerHTML = `${makeLucideSvg("checkCircle", 15)}<span>Rapikan Standard</span>`;
      formatBtn.addEventListener("click", () => {
        let changed = 0;
        form.querySelectorAll('input[name*="[standard]"], input[data-field="standard"]').forEach((inp) => {
          const next = normalizeStandardText(inp.value);
          if (next !== inp.value) {
            inp.value = next;
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            changed++;
          }
        });
        formatBtn.querySelector("span").textContent = changed > 0 ? `Dirapikan (${changed})` : "Sudah Rapi";
        setTimeout(() => {
          formatBtn.querySelector("span").textContent = "Rapikan Standard";
        }, 2200);
      });
      toolWrap.appendChild(formatBtn);

      if (form.id === "main-form" && typeof window.addNewRow === "function") {
        const pasteExcelBtn = document.createElement("button");
        pasteExcelBtn.type = "button";
        pasteExcelBtn.className = "fh-tmpl-btn-secondary";
        pasteExcelBtn.innerHTML = `${makeLucideSvg("clipboardList", 15)}<span>Paste dari Excel</span>`;

        pasteExcelBtn.addEventListener("click", () => {
          let modal = document.getElementById("fh-excel-paste-modal");
          if (modal) modal.remove();

          modal = document.createElement("div");
          modal.id = "fh-excel-paste-modal";
          modal.className = "fh-excel-modal";
          modal.setAttribute("role", "dialog");
          modal.setAttribute("aria-modal", "true");
          modal.innerHTML = `
            <div class="fh-excel-modal-card">
              <div class="fh-excel-modal-head">
                <h3>Paste Inspection Points dari Excel</h3>
                <button type="button" class="fh-excel-close" aria-label="Close modal">${makeLucideSvg("x", 16)}</button>
              </div>
              <p class="fh-excel-modal-sub">Salin kolom dari Excel (urutan: <strong>Inspection Item</strong> [Tab] <strong>Standard</strong> [Tab] <strong>Method</strong> [Tab] <strong>Master Data</strong>) lalu paste di bawah.</p>
              <textarea class="fh-excel-textarea" rows="8" placeholder="Contoh:&#10;Thickness&#9;0.8 ± 0.05 mm&#9;Micrometer&#9;0.8&#10;No Rust&#9;OK / NG&#9;Visual&#9;"></textarea>
              <div class="fh-excel-modal-foot">
                <span class="fh-excel-count">0 baris terdeteksi</span>
                <div class="fh-excel-modal-actions">
                  <button type="button" class="fh-tmpl-btn-secondary fh-excel-cancel">Cancel</button>
                  <button type="button" class="fh-tmpl-btn-primary fh-excel-apply">Tambahkan Baris</button>
                </div>
              </div>
            </div>
          `;

          document.body.appendChild(modal);
          const ta = modal.querySelector(".fh-excel-textarea");
          const countEl = modal.querySelector(".fh-excel-count");

          const parseLines = () =>
            ta.value
              .split(/\r?\n/)
              .map((l) => l.trimEnd())
              .filter((l) => l.trim().length > 0);

          ta.addEventListener("input", () => {
            countEl.textContent = `${parseLines().length} baris terdeteksi`;
          });

          const closeModal = () => modal.remove();
          modal.querySelector(".fh-excel-close").addEventListener("click", closeModal);
          modal.querySelector(".fh-excel-cancel").addEventListener("click", closeModal);
          modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
          });
          document.addEventListener("keydown", function escHandler(e) {
            if (e.key === "Escape" && document.getElementById("fh-excel-paste-modal")) {
              closeModal();
              document.removeEventListener("keydown", escHandler);
            }
          });

          modal.querySelector(".fh-excel-apply").addEventListener("click", () => {
            const lines = parseLines();
            const tbody = document.getElementById("inspection-tbody");
            if (!tbody || lines.length === 0) return;

            lines.forEach((line) => {
              const cols = line.split("\t").map((c) => c.trim());
              window.addNewRow();
              const tr = tbody.lastElementChild;
              if (!tr) return;
              const noInp = tr.querySelector('input[name*="[item_no]"], input[data-field="item_no"]');
              const itemInp = tr.querySelector('input[name*="[inspection_item]"], input[data-field="inspection_item"]');
              const stdInp = tr.querySelector('input[name*="[standard]"], input[data-field="standard"]');
              const methodInp = tr.querySelector('input[name*="[method]"], input[name*="[instrument_tools]"], input[data-field="method"], input[data-field="instrument_tools"]');
              const masterInp = tr.querySelector('input[name*="[master_data]"], input[data-field="master_data"]');

              if (noInp && !noInp.value) noInp.value = String(tbody.querySelectorAll("tr").length);
              if (itemInp) itemInp.value = cols[0] || "";
              if (stdInp) stdInp.value = normalizeStandardText(cols[1] || "");
              if (methodInp) methodInp.value = cols[2] || "";
              if (masterInp && cols[3] !== undefined) masterInp.value = cols[3];
            });

            bindMethodDatalist(tbody);
            closeModal();
          });

          ta.focus();
        });

        toolWrap.appendChild(pasteExcelBtn);
      }

      addRowBtn.parentElement.insertBefore(toolWrap, addRowBtn);
    }

    // 6. Duplicate Template Name Warning on /create
    if (path === "/quality/checksheet-master/create") {
      const nameInput = form.querySelector('input[name="name"]');
      if (nameInput && nameInput.parentElement) {
        const warnEl = document.createElement("div");
        warnEl.className = "fh-dup-warn";
        warnEl.setAttribute("aria-live", "polite");
        nameInput.parentElement.appendChild(warnEl);

        let dupTimer = null;
        nameInput.addEventListener("input", () => {
          if (dupTimer) clearTimeout(dupTimer);
          const q = nameInput.value.trim();
          if (q.length < 3) {
            warnEl.textContent = "";
            return;
          }
          dupTimer = setTimeout(async () => {
            try {
              const resp = await fetch(`/quality/checksheet-master?search=${encodeURIComponent(q)}`, {
                credentials: "same-origin",
              });
              if (!resp.ok) return;
              const html = await resp.text();
              const doc = new DOMParser().parseFromString(html, "text/html");
              const matches = [];
              doc.querySelectorAll("main table tbody tr").forEach((tr) => {
                const td1 = tr.querySelector("td:nth-child(1)");
                const td2 = tr.querySelector("td:nth-child(2)");
                if (td1 && td1.textContent.trim().toLowerCase() === q.toLowerCase()) {
                  matches.push(td2 ? td2.textContent.trim() : "Existing");
                }
              });
              warnEl.textContent = matches.length
                ? `Perhatian: "${q}" sudah terdaftar di kategori: ${matches.join(", ")}`
                : "";
            } catch (_) {}
          }, 450);
        });
      }
    }
  }

  function initChecksheetShowPage() {
    document.documentElement.classList.add("fh-show-page");
    const main = document.querySelector("main");
    if (!main) return;

    const topCard = main.querySelector(".panel-card");
    if (!topCard) return;

    // Ensure action buttons row wraps cleanly without overflow
    const headerRow = topCard.firstElementChild;
    if (headerRow) {
      headerRow.classList.add("fh-show-header");
      const btnWrap = headerRow.querySelector("div");
      if (btnWrap) btnWrap.classList.add("fh-show-actions");
    }

    // Polish Reference Images cards while preserving Alpine @click zoom binding
    topCard.querySelectorAll(".grid .cursor-pointer").forEach((card) => {
      const img = card.querySelector("img");
      if (!img) return;
      card.classList.add("fh-show-ref-card");
      img.classList.remove("object-cover");
      img.classList.add("fh-show-ref-img");

      const hoverSpan = card.querySelector("span");
      if (hoverSpan) {
        hoverSpan.classList.remove("text-blue-600");
        hoverSpan.classList.add("fh-show-ref-pill");
      }

      if (!card.querySelector(".fh-show-zoom-badge")) {
        const badge = document.createElement("span");
        badge.className = "fh-show-zoom-badge";
        badge.innerHTML = `${makeLucideSvg("search", 13)}<span>Zoom</span>`;
        card.appendChild(badge);
      }
    });
  }

  function initQualityPages() {
    const main = document.querySelector("main");
    if (!main) return;

    const root = main.querySelector(".space-y-6");
    if (!root) return;

    document.documentElement.classList.add("fh-quality-page");
    if (path === "/quality/checksheet-master") {
      document.documentElement.classList.add("fh-tmpl-page");
    }

    // 1. Normalize Header Banner (gradient banner or header-only panel-card; never replace detail/form cards)
    const banner = Array.from(root.children).find((el) => {
      if (!el.className) return false;
      if (el.className.includes("bg-gradient-")) return true;
      if (el.className.includes("panel-card") && el.querySelector("h1, h2")) {
        return !el.querySelector("label, table, .grid, select, textarea");
      }
      return false;
    });

    const header = document.createElement("header");
    header.className = "fh-tmpl-header";

    let searchForm = null;
    const toolbar = document.createElement("div");
    toolbar.className = "fh-tmpl-toolbar";

    if (banner) {
      const titleEl = banner.querySelector("h1, h2");
      const descEl = banner.querySelector("p");
      const titleText = titleEl ? titleEl.textContent.replace(/\s+/g, " ").trim() : "Quality Control";
      const descText = descEl ? descEl.textContent.replace(/\s+/g, " ").trim() : "";

      const headerLeft = document.createElement("div");
      headerLeft.className = "fh-tmpl-header-left";
      const h1 = document.createElement("h1");
      h1.textContent = titleText;
      headerLeft.appendChild(h1);
      if (descText) {
        const sub = document.createElement("p");
        sub.textContent = descText;
        headerLeft.appendChild(sub);
      }

      const headerActions = document.createElement("div");
      headerActions.className = "fh-tmpl-header-actions";

      searchForm = banner.querySelector('form:has(input[name="search"]), form:has(input[type="search"]), form:has(input[placeholder*="Search" i]), form:has(input[placeholder*="Cari" i])');
      const scanForm = banner.querySelector("#accuracyScanForm, form[action*='scan-job']");

      // Collect action buttons & links from banner (excluding those inside searchForm or scanForm)
      banner.querySelectorAll("button, a").forEach((el) => {
        if ((searchForm && searchForm.contains(el)) || (scanForm && scanForm.contains(el))) return;
        const isPrimary =
          el.className.includes("bg-teal-600") ||
          el.className.includes("bg-indigo-600") ||
          el.className.includes("bg-blue-600") ||
          (el.getAttribute("href") || "").includes("/create");
        el.className = isPrimary ? "fh-tmpl-btn-primary" : "fh-tmpl-btn-secondary";
        headerActions.appendChild(el);
      });

      header.append(headerLeft, headerActions);
      banner.replaceWith(header);

      if (scanForm) {
        scanForm.className = "fh-scan-form";
        const scanInput = scanForm.querySelector('input[type="text"], input[name="job_num"]');
        if (scanInput) {
          scanInput.placeholder = scanInput.placeholder.replace(/[\u{1F300}-\u{1FAFF}]/gu, "").trim() || "SCAN BARCODE / JOB NO...";
          scanInput.className = "fh-scan-input";
        }
        const camBtnInInput = scanForm.querySelector(".relative button");
        if (camBtnInInput) camBtnInInput.className = "fh-scan-cam-inline";
        scanForm.querySelectorAll(":scope > button").forEach((b) => {
          b.className = b.type === "submit" ? "fh-tmpl-btn-primary" : "fh-tmpl-btn-secondary";
        });
        toolbar.appendChild(scanForm);
      }
    }

    // 2. Setup Search Toolbar if searchForm was extracted
    if (searchForm) {
      searchForm.className = "fh-tmpl-search-form";
      const input = searchForm.querySelector('input[type="text"], input[type="search"], input:not([type="hidden"])');
      if (input) {
        input.className = "fh-tmpl-search-input";
        if (!input.placeholder) input.placeholder = "Search...";
        input.setAttribute("aria-label", input.placeholder);

        if (input.value.trim() !== "") {
          const params = new URLSearchParams(window.location.search);
          params.delete("search");
          params.delete("page");
          const qs = params.toString();
          const clearBtn = document.createElement("a");
          clearBtn.href = window.location.pathname + (qs ? `?${qs}` : "");
          clearBtn.className = "fh-tmpl-search-clear";
          clearBtn.title = "Clear search";
          clearBtn.setAttribute("aria-label", "Clear search");
          clearBtn.innerHTML = makeLucideSvg("x", 15);
          searchForm.appendChild(clearBtn);
        }
      }
      toolbar.appendChild(searchForm);
    }

    // 3. Normalize Category/Filter Tab Lists
    root.querySelectorAll("div.overflow-x-auto").forEach((wrap) => {
      if (wrap.querySelector("table")) return;
      const links = wrap.querySelectorAll(":scope > a");
      if (links.length < 2) return;
      wrap.className = "fh-tmpl-tabs";
      links.forEach((tab) => {
        const isActive =
          tab.className.includes("bg-teal-600") ||
          tab.className.includes("bg-indigo-600") ||
          tab.className.includes("bg-blue-600");
        tab.className = `fh-tmpl-tab${isActive ? " fh-tmpl-tab--active" : ""}`;
      });
    });

    // 4. Find primary table card & pagination
    const tableCard = Array.from(root.children).find((el) => el.querySelector("table") && (el.className.includes("panel-card") || el.querySelector(".overflow-x-auto")));
    if (tableCard) {
      tableCard.className = "fh-tmpl-table-card";
    }

    const tbody = tableCard ? tableCard.querySelector("tbody") : null;
    const rowTexts = tbody ? Array.from(tbody.querySelectorAll("tr")).map((tr) => tr.textContent.toLowerCase()).join(" ") : "";
    const hasStatusWords = /\b(pending|approved|rejected|open|closed)\b/.test(rowTexts);

    let statusFilter = null;
    function applyStatusFilter() {
      if (!statusFilter || !tableCard) return;
      const val = statusFilter.value;
      tableCard.querySelectorAll("tbody tr").forEach((tr) => {
        if (val === "all") {
          tr.style.display = "";
          return;
        }
        tr.style.display = tr.textContent.toLowerCase().includes(val) ? "" : "none";
      });
    }

    if (hasStatusWords && tbody) {
      statusFilter = document.createElement("select");
      statusFilter.className = "fh-tmpl-status-filter";
      statusFilter.setAttribute("aria-label", "Filter visible rows by status");
      statusFilter.innerHTML = `
        <option value="all">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
        <option value="open">Open</option>
        <option value="closed">Closed</option>
      `;
      statusFilter.addEventListener("change", applyStatusFilter);
      toolbar.appendChild(statusFilter);
    }

    // 5. Multi-page Pagination if Laravel pagination exists
    const navEl = tableCard ? tableCard.querySelector('nav[aria-label*="Pagination" i], nav') : null;
    let totalItems = 0;
    if (navEl) {
      const totalMatch = navEl.textContent.replace(/\s+/g, " ").match(/of\s+(\d+)\s+results/i);
      if (totalMatch) totalItems = parseInt(totalMatch[1], 10);
    }

    if (navEl && tbody && totalItems > 0) {
      const perPageSelect = document.createElement("select");
      perPageSelect.className = "fh-tmpl-per-page";
      perPageSelect.setAttribute("aria-label", "Items per page");
      perPageSelect.innerHTML = `
        <option value="10">10 / page</option>
        <option value="25">25 / page</option>
        <option value="50">50 / page</option>
        <option value="100">100 / page</option>
      `;
      const serverPageSize = Math.max(10, tbody.querySelectorAll("tr").length || 10);
      const savedPerPage = parseInt(localStorage.getItem("fh-quality-per-page") || "25", 10);
      perPageSelect.value = [10, 25, 50, 100].includes(savedPerPage) ? String(savedPerPage) : "25";
      toolbar.appendChild(perPageSelect);

      const customPag = document.createElement("div");
      customPag.className = "fh-tmpl-pagination";
      if (navEl.parentElement) {
        navEl.parentElement.replaceWith(customPag);
      }

      let currentLogicalPage = Math.max(1, parseInt(new URLSearchParams(window.location.search).get("page") || "1", 10));
      let activeFetchId = 0;

      function buildPageList(curr, totalPages) {
        if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
        const pages = [1];
        if (curr > 3) pages.push("...");
        for (let p = Math.max(2, curr - 1); p <= Math.min(totalPages - 1, curr + 1); p++) {
          pages.push(p);
        }
        if (curr < totalPages - 2) pages.push("...");
        pages.push(totalPages);
        return pages;
      }

      function renderPaginationBar(page, perPage, loadingMsg = "", errMsg = "") {
        const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
        const safePage = Math.min(page, totalPages);
        const startNum = (safePage - 1) * perPage + 1;
        const endNum = Math.min(totalItems, safePage * perPage);

        const statusHtml = loadingMsg
          ? `<span class="fh-tmpl-pag-status">${escapeHtml(loadingMsg)}</span>`
          : errMsg
            ? `<span class="fh-tmpl-pag-error">${escapeHtml(errMsg)}</span>`
            : `Showing <strong>${startNum}</strong> to <strong>${endNum}</strong> of <strong>${totalItems}</strong> results`;

        const pageItems = buildPageList(safePage, totalPages)
          .map((p) => {
            if (p === "...") return `<span class="fh-tmpl-pag-ellipsis">...</span>`;
            const isCurr = p === safePage;
            return `<button type="button" class="fh-tmpl-pag-btn${isCurr ? " fh-tmpl-pag-btn--active" : ""}" data-page="${p}" ${isCurr ? 'aria-current="page"' : ""}>${p}</button>`;
          })
          .join("");

        customPag.innerHTML = `
          <div class="fh-tmpl-pag-info">${statusHtml}</div>
          <div class="fh-tmpl-pag-controls">
            <button type="button" class="fh-tmpl-pag-btn" data-page="${safePage - 1}" ${safePage <= 1 ? "disabled" : ""} aria-label="Previous page">Prev</button>
            ${pageItems}
            <button type="button" class="fh-tmpl-pag-btn" data-page="${safePage + 1}" ${safePage >= totalPages ? "disabled" : ""} aria-label="Next page">Next</button>
          </div>
        `;

        customPag.querySelectorAll("button[data-page]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const target = parseInt(btn.getAttribute("data-page"), 10);
            if (!isNaN(target) && target >= 1 && target <= totalPages) {
              loadLogicalPage(target, parseInt(perPageSelect.value, 10));
            }
          });
        });
      }

      async function loadLogicalPage(logicalPage, perPage) {
        const fetchId = ++activeFetchId;
        const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
        currentLogicalPage = Math.min(Math.max(1, logicalPage), totalPages);

        const startIdx = (currentLogicalPage - 1) * perPage;
        const endIdx = Math.min(totalItems, startIdx + perPage);
        const firstServerPage = Math.floor(startIdx / serverPageSize) + 1;
        const lastServerPage = Math.floor((endIdx - 1) / serverPageSize) + 1;
        const sliceOffset = startIdx % serverPageSize;

        renderPaginationBar(currentLogicalPage, perPage, `Loading ${endIdx - startIdx} items...`);

        try {
          const baseParams = new URLSearchParams(window.location.search);
          const pageNumbers = [];
          for (let sp = firstServerPage; sp <= lastServerPage; sp++) pageNumbers.push(sp);

          const docs = await Promise.all(
            pageNumbers.map(async (sp) => {
              const params = new URLSearchParams(baseParams);
              params.set("page", String(sp));
              const resp = await fetch(`${window.location.pathname}?${params.toString()}`, {
                credentials: "same-origin",
              });
              if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
              const html = await resp.text();
              return new DOMParser().parseFromString(html, "text/html");
            })
          );

          if (fetchId !== activeFetchId) return;

          const allRows = [];
          docs.forEach((doc) => {
            doc.querySelectorAll("main table tbody tr").forEach((tr) => allRows.push(tr));
          });

          const selectedRows = allRows.slice(sliceOffset, sliceOffset + perPage);
          tbody.innerHTML = "";
          selectedRows.forEach((tr) => {
            tbody.appendChild(document.importNode(tr, true));
          });

          normalizeMainContent(tbody);
          applyStatusFilter();
          renderPaginationBar(currentLogicalPage, perPage);
        } catch (err) {
          if (fetchId !== activeFetchId) return;
          renderPaginationBar(currentLogicalPage, perPage, "", "Failed to load additional rows. Try refreshing.");
        }
      }

      perPageSelect.addEventListener("change", () => {
        const val = parseInt(perPageSelect.value, 10);
        localStorage.setItem("fh-quality-per-page", String(val));
        loadLogicalPage(1, val);
      });

      const initialPerPage = parseInt(perPageSelect.value, 10);
      if (initialPerPage !== serverPageSize && totalItems > serverPageSize) {
        loadLogicalPage(currentLogicalPage, initialPerPage);
      } else {
        renderPaginationBar(currentLogicalPage, initialPerPage);
      }
    }

    if (toolbar.children.length > 0 && header.parentElement) {
      header.after(toolbar);
    }

    normalizeMainContent(root);
  }
})();
