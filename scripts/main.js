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

  // Router modular per halaman FactoryHub
  if (path.startsWith("/quality/checksheet-master")) {
    // TODO: Perbaikan UX Checksheet Master
  } else if (path.startsWith("/quality/checksheet-accuracy")) {
    // TODO: Perbaikan UX Daily Accuracy
  } else if (path.startsWith("/quality/daily-accuracy")) {
    // TODO: Perbaikan UX Daily Accuracy Dashboard
  }
})();
