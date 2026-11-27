(function () {
  "use strict";

  // 1. Theme Toggle (Light / Dark)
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

  // 2. Transparent -> Warm Paper Header on Home Cover Scroll
  if (document.body.classList.contains("has-hero")) {
    function syncHeaderScroll() {
      const threshold = Math.min(260, window.innerHeight * 0.34);
      document.body.classList.toggle("is-scrolled", window.scrollY > threshold);
    }
    window.addEventListener("scroll", syncHeaderScroll, { passive: true });
    syncHeaderScroll();
  }

  // 3. Mobile Navigation Drawer
  const mobileToggle = document.getElementById("mobileNavToggle");
  const mobileDrawer = document.getElementById("mobileNavDrawer");
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", function () {
      const isOpen = mobileDrawer.classList.toggle("is-open");
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
      if (isOpen && document.body.classList.contains("has-hero")) {
        document.body.classList.add("is-scrolled");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        mobileDrawer.classList.remove("is-open");
        mobileToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 4. User Popover Menu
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
      if (e.key === "Escape") {
        userMenu.classList.remove("is-open");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 5. Copy Text Buttons (yy code)
  document.querySelectorAll("[data-copy-text]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const value = btn.getAttribute("data-copy-text") || "";
      if (!value) return;
      const done = function () {
        const prev = btn.textContent;
        btn.textContent = "已复制";
        setTimeout(function () {
          btn.textContent = prev;
        }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done).catch(done);
      } else {
        done();
      }
    });
  });

  // 6. Password Visibility Toggle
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

  // 7. Curated Serene Scenery Cover Switcher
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
    try {
      const saved = parseInt(localStorage.getItem("pscly-scenery-v2") || "0", 10);
      if (!Number.isNaN(saved) && saved >= 0 && saved < sceneries.length) {
        idx = saved;
      }
    } catch (_) {}

    function renderScenery(newIdx, animate) {
      const item = sceneries[newIdx];
      if (animate) {
        const img = new Image();
        img.onload = function () {
          heroBg.style.opacity = "0.25";
          setTimeout(function () {
            heroBg.style.backgroundImage = 'url("' + item.url + '")';
            heroBg.style.opacity = "1";
            if (sceneryNameEl) {
              sceneryNameEl.textContent = item.name;
            }
          }, 160);
        };
        img.src = item.url;
      } else {
        heroBg.style.backgroundImage = 'url("' + item.url + '")';
        if (sceneryNameEl) {
          sceneryNameEl.textContent = item.name;
        }
      }
    }

    renderScenery(idx, false);

    sceneryBtn.addEventListener("click", function () {
      idx = (idx + 1) % sceneries.length;
      try {
        localStorage.setItem("pscly-scenery-v2", String(idx));
      } catch (_) {}
      renderScenery(idx, true);
    });
  }

  // 8. Calm Time-of-Day Greeting on Home Cover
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

  // 9. Quiet Server Time (/md) Colophon Snapshot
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
    loadServerSnapshot();
  }

  // 10. File List Instant Filter (down.html)
  const fileSearchInput = document.getElementById("fileSearchInput");
  const fileTableBody = document.getElementById("fileTableBody");
  const fileCountBadge = document.getElementById("fileCountBadge");
  if (fileSearchInput && fileTableBody) {
    const rows = Array.from(fileTableBody.querySelectorAll("tr[data-filename]"));
    const total = rows.length;
    fileSearchInput.addEventListener("input", function () {
      const q = fileSearchInput.value.trim().toLowerCase();
      let visible = 0;
      rows.forEach(function (row) {
        const name = (row.getAttribute("data-filename") || "").toLowerCase();
        const show = !q || name.includes(q);
        row.style.display = show ? "" : "none";
        if (show) visible += 1;
      });
      if (fileCountBadge) {
        fileCountBadge.textContent = q ? (visible + " / " + total + " 个文件") : (total + " 个文件");
      }
    });
  }

  // 11. Upload Dropzone Enhancement (up_file.html)
  const dropzone = document.getElementById("uploadDropzone");
  const fileInput = document.getElementById("uploadFile");
  const filePicked = document.getElementById("uploadFilePicked");
  if (dropzone && fileInput) {
    function formatSize(bytes) {
      if (bytes < 1024) return bytes + " B";
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
      return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    }
    function updateSelected() {
      const file = fileInput.files && fileInput.files[0];
      if (!filePicked) return;
      if (file) {
        filePicked.textContent = file.name + " (" + formatSize(file.size) + ")";
        filePicked.hidden = false;
      } else {
        filePicked.hidden = true;
      }
    }
    fileInput.addEventListener("change", updateSelected);

    ["dragenter", "dragover"].forEach(function (evt) {
      dropzone.addEventListener(evt, function (e) {
        e.preventDefault();
        dropzone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach(function (evt) {
      dropzone.addEventListener(evt, function (e) {
        e.preventDefault();
        dropzone.classList.remove("is-dragover");
      });
    });
    dropzone.addEventListener("drop", function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        fileInput.files = e.dataTransfer.files;
        updateSelected();
      }
    });
  }

  // 12. Notes Category & Search Filtering (Homepage & /notes)
  const notesGrid = document.querySelector("[data-notes-grid]");
  if (notesGrid) {
    const cards = Array.from(notesGrid.querySelectorAll("[data-note-card]"));
    const filterButtons = Array.from(document.querySelectorAll("[data-note-filter]"));
    const searchInput = document.getElementById("noteSearchInput");
    const countEl = document.getElementById("notesVisibleCount");
    const emptyEl = document.getElementById("notesEmptyState");
    let activeCategory = "all";

    function applyNotesFilter() {
      const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
      let visible = 0;
      cards.forEach(function (card) {
        const cat = card.getAttribute("data-category") || "";
        const text = card.getAttribute("data-search") || "";
        const matchCat = activeCategory === "all" || cat === activeCategory;
        const matchQuery = !q || text.includes(q);
        const show = matchCat && matchQuery;
        card.style.display = show ? "" : "none";
        if (show) visible += 1;
      });
      if (countEl) {
        countEl.textContent = visible + " 篇";
      }
      if (emptyEl) {
        emptyEl.hidden = visible > 0;
      }
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-note-filter") || "all";
        filterButtons.forEach(function (other) {
          const isCurrent = other === btn;
          other.classList.toggle("is-active", isCurrent);
          other.setAttribute("aria-selected", String(isCurrent));
        });
        applyNotesFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyNotesFilter);
    }
  }

  // 13. Note Reader: Reading Progress Bar, TOC Active Spy & Code Copy
  const progressBar = document.getElementById("readingProgressBar");
  const articleProse = document.getElementById("articleProse");
  if (progressBar && articleProse) {
    function updateReadingProgress() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      progressBar.style.width = (ratio * 100).toFixed(1) + "%";
    }
    window.addEventListener("scroll", updateReadingProgress, { passive: true });
    updateReadingProgress();
  }

  const tocLinks = Array.from(document.querySelectorAll("[data-toc-id]"));
  if (tocLinks.length > 0 && "IntersectionObserver" in window) {
    const headings = tocLinks
      .map(function (link) {
        return document.getElementById(link.getAttribute("data-toc-id") || "");
      })
      .filter(Boolean);

    function setActiveToc(id) {
      tocLinks.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("data-toc-id") === id);
      });
    }

    if (headings.length > 0) {
      setActiveToc(headings[0].id);
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveToc(entry.target.id);
            }
          });
        },
        { rootMargin: "-84px 0px -65% 0px", threshold: 0 }
      );
      headings.forEach(function (h) {
        observer.observe(h);
      });
    }
  }

  const backToTopLink = document.getElementById("backToTopLink");
  if (backToTopLink) {
    backToTopLink.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.querySelectorAll("[data-copy-code]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const block = btn.closest(".code-block");
      const codeEl = block ? block.querySelector("pre code") : null;
      if (!codeEl) return;
      const text = codeEl.textContent || "";
      const finish = function () {
        btn.textContent = "已复制";
        setTimeout(function () {
          btn.textContent = "复制代码";
        }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(finish).catch(finish);
      } else {
        finish();
      }
    });
  });
})();
