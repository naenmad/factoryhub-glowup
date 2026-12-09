(() => {
  const path = window.location.pathname;
  console.log("[FactoryHub GlowUp] Active on:", path);

  // =========================================================
  // SIDEBAR: 3-State Toggle (expanded -> collapsed -> hidden) + Drag Resize
  // =========================================================
  const STATES = ["expanded", "collapsed", "hidden"];
  const STATE_LABELS = {
    expanded: "Sidebar: Normal (Klik untuk mode Ikon)",
    collapsed: "Sidebar: Ikon (Klik untuk sembunyikan)",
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
    const aside = document.querySelector("aside");
    if (aside && !document.getElementById("fh-sidebar-resizer")) {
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
  // ICON NORMALIZER: Replace emojis in sidebar with Lucide SVGs
  // =========================================================
  const LUCIDE_ICONS = {
    package: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/></svg>`,
    truck: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`,
    default: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/></svg>`,
  };

  function replaceSidebarEmojisWithIcons() {
    const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;
    document.querySelectorAll("aside a, aside button").forEach((item) => {
      if (item.id === "fh-sidebar-toggle") return;
      const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let node;
      while ((node = walker.nextNode())) {
        if (emojiRegex.test(node.nodeValue)) {
          textNodes.push(node);
        }
        emojiRegex.lastIndex = 0;
      }
      textNodes.forEach((tn) => {
        const text = tn.nodeValue;
        let svg = LUCIDE_ICONS.default;
        if (text.includes("📦")) svg = LUCIDE_ICONS.package;
        else if (text.includes("🚜")) svg = LUCIDE_ICONS.truck;

        const cleaned = text.replace(emojiRegex, "").trim();
        const parent = tn.parentElement;
        if (parent && parent.childNodes.length === 1 && cleaned === "") {
          parent.innerHTML = svg;
        } else {
          tn.nodeValue = cleaned ? ` ${cleaned}` : "";
          const span = document.createElement("span");
          span.innerHTML = svg;
          span.style.display = "inline-flex";
          span.style.alignItems = "center";
          tn.parentNode.insertBefore(span, tn);
        }
      });
    });
  }

  replaceSidebarEmojisWithIcons();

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

      // Force left-alignment on items that might have custom inline/utility classes
      if (!a.closest("aside > div:last-child")) {
        a.style.setProperty("justify-content", "flex-start", "important");
        a.style.setProperty("text-align", "left", "important");
        a.style.setProperty("margin-left", "0", "important");
      }
    });
  }

  syncActiveNavAndAlignment();

  // Router modular per halaman FactoryHub
  if (path.startsWith("/quality/checksheet-master")) {
    // TODO: Perbaikan UX Checksheet Master
  } else if (path.startsWith("/quality/checksheet-accuracy")) {
    // TODO: Perbaikan UX Daily Accuracy
  } else if (path.startsWith("/quality/daily-accuracy")) {
    // TODO: Perbaikan UX Daily Accuracy Dashboard
  }
})();
