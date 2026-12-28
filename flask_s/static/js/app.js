(function () {
  "use strict";

  // Theme Toggle (Light / Dark)
  const root = document.documentElement;
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("pscly-theme", next);
      } catch (_) {}
    });
  });

  // Keep the translucent cover header in sync with keyboard and touch navigation.
  const mobileToggle = document.getElementById("mobileNavToggle");
  const mobileDrawer = document.getElementById("mobileNavDrawer");
  const header = document.querySelector(".site-header");
  const hasHero = document.body.classList.contains("has-hero");
  function syncHeader() {
    if (hasHero) {
      document.body.classList.toggle("is-scrolled", window.scrollY > 48 || mobileDrawer.classList.contains("is-open"));
    }
  }
  if (hasHero) {
    window.addEventListener("scroll", syncHeader, { passive: true });
    window.addEventListener("pageshow", syncHeader);
    syncHeader();
  }
  function toggleDrawer(open) {
    mobileDrawer.classList.toggle("is-open", open);
    mobileToggle.setAttribute("aria-expanded", String(open));
    mobileToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
    syncHeader();
  }
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => toggleDrawer(!mobileDrawer.classList.contains("is-open")));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        toggleDrawer(false);
        mobileToggle.focus();
      }
    });
    function dismissDrawer(event) {
      if (!header.contains(event.target) && mobileDrawer.classList.contains("is-open")) toggleDrawer(false);
    }
    document.addEventListener("click", dismissDrawer);
    document.addEventListener("focusin", dismissDrawer);
    window.matchMedia("(max-width: 720px)").addEventListener("change", () => toggleDrawer(false));
  }

  // User Popover Menu
  const userMenu = document.querySelector("[data-user-menu]");
  if (userMenu) {
    const trigger = userMenu.querySelector("[data-user-trigger]");
    if (trigger) {
      trigger.addEventListener("click", function (e) {
        e.stopPropagation();
        const isOpen = userMenu.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
      });
    }
    document.addEventListener("click", function (e) {
      if (!userMenu.contains(e.target)) {
        userMenu.classList.remove("is-open");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && userMenu.classList.contains("is-open")) {
        trigger?.focus();
        userMenu.classList.remove("is-open");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Both code snippets and the signed-in user's copy button need a real success signal.
  document.querySelectorAll("[data-copy-code], [data-copy-text]").forEach(btn => {
    const label = btn.textContent;
    let timer;
    btn.setAttribute("aria-live", "polite");
    btn.addEventListener("click", async () => {
      const code = btn.closest(".code-block")?.querySelector("pre code");
      const text = code?.textContent || btn.dataset.copyText;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = "已复制";
      } catch (_) {
        if (code) {
          const range = document.createRange();
          range.selectNodeContents(code);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
        }
        btn.textContent = "请手动复制";
      }
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = label; }, 2200);
    });
  });

  // Password Visibility Toggle
  document.querySelectorAll("[data-toggle-password]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const targetId = btn.getAttribute("data-toggle-password");
      const input = document.getElementById(targetId);
      if (!input) return;
      const isPassword = input.type === "password";
      input.type = isPassword ? "text" : "password";
      btn.setAttribute("aria-label", isPassword ? "隐藏密码" : "显示密码");
    });
  });

  // Curated Serene Scenery Cover Switcher
  const heroBg = document.getElementById("heroBgLayer");
  const sceneryBtn = document.getElementById("heroArtworkBtn");
  const sceneryNameEl = document.getElementById("heroSceneryName");
  if (heroBg && sceneryBtn) {
    const sceneries = [
      { url: "/static/images/1 (2).webp", name: "富士山晨湖" },
      { url: "/static/images/1 (12).webp", name: "托斯卡纳日落" },
      { url: "/static/images/1 (8).webp", name: "林间微光" },
      { url: "/static/images/1 (14).webp", name: "桂林星空" },
      { url: "/static/images/1 (16).webp", name: "翡翠河谷" },
      { url: "/static/images/1 (3).webp", name: "暮色松林" },
      { url: "/static/images/1 (1).webp", name: "雾海金门" },
      { url: "/static/images/1 (11).webp", name: "雪山云帽" },
      { url: "/static/images/1 (15).webp", name: "午后花房" }
    ];

    let idx = 0;
    let requested = 0;
    try {
      const saved = parseInt(localStorage.getItem("pscly-scenery-v2") || "0", 10);
      if (!Number.isNaN(saved) && saved >= 0 && saved < sceneries.length) {
        requested = saved;
      }
    } catch (_) {}

    const previous = document.getElementById("prevScene");
    function changeScene(step) {
      requested = (requested + step + sceneries.length) % sceneries.length;
      const target = requested;
      const item = sceneries[target];
      const img = new Image();
      img.onload = () => {
        if (target !== requested) return;
        idx = target;
        heroBg.dataset.scene = String(idx);
        heroBg.style.backgroundImage = 'url("' + item.url + '")';
        sceneryNameEl.textContent = item.name;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && step && heroBg.animate) {
          heroBg.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
        }
        try { localStorage.setItem("pscly-scenery-v2", String(idx)); } catch (_) {}
      };
      img.onerror = () => {
        if (target !== requested) return;
        requested = idx;
        sceneryNameEl.textContent = "暂时无法加载";
      };
      img.src = item.url;
    }
    if (requested) changeScene(0);
    previous?.addEventListener("click", () => changeScene(-1));
    sceneryBtn.addEventListener("click", () => changeScene(1));
  }

  // Calm Time-of-Day Greeting on Home Cover
  const greetingEl = document.getElementById("heroGreeting");
  if (greetingEl) {
    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }
    function updateGreeting() {
      const now = new Date();
      const h = now.getHours();
      let label = "夜深了，慢慢看";
      if (h >= 5 && h < 11) label = "早安，新的一天";
      else if (h >= 11 && h < 14) label = "午安，歇一会";
      else if (h >= 14 && h < 18) label = "午后好，慢慢写点代码";
      else if (h >= 18 && h < 22) label = "傍晚好，欢迎来坐坐";
      greetingEl.textContent = pad(h) + ":" + pad(now.getMinutes()) + " · " + label;
    }
    updateGreeting();
    setInterval(updateGreeting, 30000);
  }

  // Quiet Server Time (/md) Colophon Snapshot
  const fetchServerBtn = document.getElementById("fetchServerTimeBtn");
  const serverTimeVal = document.getElementById("serverTimeVal");
  const serverIpVal = document.getElementById("serverIpVal");
  if (serverTimeVal) {
    function loadServerSnapshot() {
      if (fetchServerBtn) fetchServerBtn.disabled = true;
      fetch("/md", { headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (data) {
          serverTimeVal.textContent = data.time || "已同步";
          if (serverIpVal) {
            serverIpVal.textContent = data.ip || "-";
          }
        })
        .catch(function () {
          serverTimeVal.textContent = "暂时不可用";
        })
        .finally(function () {
          if (fetchServerBtn) fetchServerBtn.disabled = false;
        });
    }
    if (fetchServerBtn) {
      fetchServerBtn.addEventListener("click", loadServerSnapshot);
    }
    const info = document.getElementById("serverInfo");
    if (info) {
      info.addEventListener("toggle", () => {
        if (info.open && !fetchServerBtn?.disabled) loadServerSnapshot();
      });
    } else loadServerSnapshot();
  }

  // One index for home and catalog, including section titles and shareable filters.
  const notesGrid = document.querySelector("[data-notes-grid]");
  if (notesGrid) {
    const cards = [...notesGrid.querySelectorAll("[data-note-card]")];
    const filters = [...document.querySelectorAll("[data-note-filter]")];
    const input = document.getElementById("noteSearchInput");
    const count = document.getElementById("notesVisibleCount");
    const empty = document.getElementById("notesEmptyState");
    const panel = document.getElementById("searchPanel");
    const trigger = document.querySelector(".journal-find");
    const notes = document.getElementById("notes");
    let active = "all";

    function setPanel(open) {
      if (!panel) return;
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
    }

    function matchNotes(save = true) {
      const query = input.value.trim().toLowerCase();
      const terms = query.split(/\s+/);
      let total = 0;
      for (const card of cards) {
        const categoryMatches = active === "all" || card.dataset.category === active;
        const match = categoryMatches && terms.every(term => card.dataset.search.includes(term));
        card.hidden = !match;
        if (match) total++;
      }
      count.textContent = total + " 篇";
      empty.hidden = total !== 0;
      for (const button of filters) {
        const current = button.dataset.noteFilter === active;
        button.classList.toggle("is-active", current);
        button.setAttribute("aria-pressed", String(current));
      }
      if (save) {
        const url = new URL(location.href);
        if (active === "all") url.searchParams.delete("category");
        else url.searchParams.set("category", active);
        if (query) url.searchParams.set("q", input.value.trim());
        else url.searchParams.delete("q");
        if (panel) url.hash = "notes";
        if (url.href !== location.href) history.replaceState(history.state, "", url);
      }
    }

    function readFilters() {
      const params = new URLSearchParams(location.search);
      const category = params.get("category");
      active = filters.some(button => button.dataset.noteFilter === category) ? category : "all";
      input.value = params.get("q") || "";
      setPanel(Boolean(input.value));
      matchNotes(false);
    }

    function openSearch() {
      setPanel(true);
      input.focus({ preventScroll: true });
      input.select();
      if (panel) notes.scrollIntoView({ block: "start" });
      else input.scrollIntoView({ block: "center" });
    }
    function closeSearch() {
      input.value = "";
      setPanel(false);
      matchNotes();
      (trigger || input).focus({ preventScroll: true });
    }
    document.querySelectorAll("[data-find]").forEach(button => {
      button.addEventListener("click", event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        if (button === trigger && !panel.hidden) closeSearch();
        else openSearch();
      });
    });
    document.getElementById("closeSearch")?.addEventListener("click", closeSearch);
    document.getElementById("resetFilters").addEventListener("click", () => {
      active = "all";
      input.value = "";
      matchNotes();
      (panel?.hidden ? filters[0] : input).focus();
    });
    filters.forEach(button => {
      button.addEventListener("click", () => {
        active = button.dataset.noteFilter;
        matchNotes();
      });
    });
    input.addEventListener("input", event => {
      if (!event.isComposing) matchNotes();
    });
    input.addEventListener("compositionend", () => matchNotes());
    document.addEventListener("keydown", event => {
      if (event.isComposing || event.metaKey || event.altKey || event.ctrlKey || event.defaultPrevented) return;
      if (event.key === "Escape" && event.target === input) {
        event.preventDefault();
        if (input.value) {
          input.value = "";
          matchNotes();
        } else if (panel) closeSearch();
        else input.blur();
      }
      if (event.key === "Enter" && event.target === input && input.value.trim()) {
        const first = cards.find(card => !card.hidden);
        if (first) first.click();
      }
      if (event.key !== "/" || event.target.closest("input,textarea,select,[contenteditable]")) return;
      event.preventDefault();
      if (mobileDrawer?.classList.contains("is-open")) toggleDrawer(false);
      openSearch();
    });
    readFilters();
    window.addEventListener("popstate", readFilters);
    window.addEventListener("pageshow", event => {
      if (event.persisted) matchNotes(false);
    });
  }

  // Both chapter menus refer to the same headings. Track the last one above the fold.
  const prose = document.getElementById("articleProse");
  if (prose) {
    const bar = document.getElementById("readingProgressBar");
    const details = document.getElementById("mobileToc");
    const label = document.getElementById("currentSection");
    const links = [...document.querySelectorAll("[data-toc-id]")];
    const headings = [...prose.querySelectorAll("h2[id]")];
    const compact = window.matchMedia("(max-width: 920px)");
    const diagram = prose.querySelector(".note-diagram");
    if (diagram) {
      const hint = document.createElement("div");
      hint.className = "diagram-hint";
      hint.textContent = "左右滑动查看完整图表 ↔";
      diagram.after(hint);
      function fitDiagram() {
        hint.hidden = diagram.scrollWidth <= diagram.clientWidth;
        diagram.tabIndex = hint.hidden ? -1 : 0;
      }
      fitDiagram();
      window.addEventListener("resize", fitDiagram);
    }
    let activeID;
    let pending = false;

    function updateReading() {
      pending = false;
      const start = prose.getBoundingClientRect().top;
      const distance = Math.max(1, prose.offsetHeight - window.innerHeight + 145);
      const ratio = Math.min(1, Math.max(0, (145 - start) / distance));
      bar.style.width = (ratio * 100).toFixed(1) + "%";
      const threshold = compact.matches ? 146 : 100;
      let current;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > threshold) break;
        current = heading;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) current = headings[headings.length - 1];
      if (current?.id === activeID) return;
      activeID = current?.id;
      if (label) label.textContent = current?.textContent || "";
      for (const link of links) {
        const active = link.dataset.tocId === activeID;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
    function requestUpdate() {
      if (!pending) window.requestAnimationFrame(updateReading);
      pending = true;
    }
    if (details) {
      const dismiss = () => { if (details.open) details.open = false; };
      details.addEventListener("focusout", event => {
        if (event.relatedTarget && !details.contains(event.relatedTarget)) dismiss();
      });
      details.addEventListener("click", event => {
        if (event.target.closest("a")) dismiss();
      });
      document.addEventListener("click", event => {
        if (!details.contains(event.target)) dismiss();
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && details.open) {
          dismiss();
          details.querySelector("summary").focus();
        }
      });
      compact.addEventListener("change", dismiss);
    }
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    if ("ResizeObserver" in window) new ResizeObserver(requestUpdate).observe(prose);
    updateReading();
  }
})();
