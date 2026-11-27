(function () {
  "use strict";

  // 1. Theme Toggle (Light / Dark)
  const root = document.documentElement;
  const themeButtons = document.querySelectorAll("[data-theme-toggle]");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("pscly-theme", theme);
    } catch (_) {}
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  });

  // 2. Mobile Navigation Drawer
  const mobileToggle = document.getElementById("mobileNavToggle");
  const mobileDrawer = document.getElementById("mobileNavDrawer");
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", function () {
      const isOpen = mobileDrawer.classList.toggle("is-open");
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        mobileDrawer.classList.remove("is-open");
        mobileToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 3. User Popover Menu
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

  // 4. Copy Buttons (e.g. yy code)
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

  // 5. Password Visibility Toggle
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

  // 6. Homepage Artwork Switcher (uses curated local webp gallery)
  const heroBg = document.getElementById("heroBgLayer");
  const artworkBtn = document.getElementById("heroArtworkBtn");
  const artworkIndexEl = document.getElementById("heroArtworkIdx");
  if (heroBg && artworkBtn) {
    const gallery = [
      "/static/images/1 (15).webp",
      "/static/images/1 (16).webp",
      "/static/images/1 (12).webp",
      "/static/images/1 (8).webp",
      "/static/images/1 (3).webp",
      "/static/images/1 (11).webp",
      "/static/images/1 (6).webp",
      "/static/images/1 (14).webp",
      "/static/images/1 (1).webp",
      "/static/images/1 (9).webp"
    ];

    let idx = 0;
    try {
      const saved = parseInt(localStorage.getItem("pscly-hero-art") || "0", 10);
      if (!Number.isNaN(saved) && saved >= 0 && saved < gallery.length) {
        idx = saved;
      }
    } catch (_) {}

    function renderArtwork(newIdx, animate) {
      const url = gallery[newIdx];
      if (animate) {
        const img = new Image();
        img.onload = function () {
          heroBg.style.opacity = "0.25";
          setTimeout(function () {
            heroBg.style.backgroundImage = 'url("' + url + '")';
            heroBg.style.opacity = "1";
          }, 160);
        };
        img.src = url;
      } else {
        heroBg.style.backgroundImage = 'url("' + url + '")';
      }
      if (artworkIndexEl) {
        artworkIndexEl.textContent = (newIdx + 1) + "/" + gallery.length;
      }
    }

    renderArtwork(idx, false);

    artworkBtn.addEventListener("click", function () {
      idx = (idx + 1) % gallery.length;
      try {
        localStorage.setItem("pscly-hero-art", String(idx));
      } catch (_) {}
      renderArtwork(idx, true);
    });
  }

  // 7. Homepage Live Clock & Server Time (/md) Snapshot
  const clockTimeEl = document.getElementById("liveClockTime");
  const clockDateEl = document.getElementById("liveClockDate");
  if (clockTimeEl) {
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }
    function tick() {
      const now = new Date();
      clockTimeEl.textContent =
        pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
      if (clockDateEl) {
        clockDateEl.textContent =
          now.getFullYear() + "年" + (now.getMonth() + 1) + "月" + now.getDate() + "日 · " + weekdays[now.getDay()];
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  const fetchServerBtn = document.getElementById("fetchServerTimeBtn");
  const serverTimeVal = document.getElementById("serverTimeVal");
  const serverIpVal = document.getElementById("serverIpVal");
  if (fetchServerBtn && serverTimeVal) {
    function loadServerSnapshot() {
      fetchServerBtn.disabled = true;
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
          serverTimeVal.textContent = "获取失败";
        })
        .finally(function () {
          fetchServerBtn.disabled = false;
        });
    }
    fetchServerBtn.addEventListener("click", loadServerSnapshot);
    loadServerSnapshot();
  }

  // 8. File List Instant Filter (down.html)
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

  // 9. Upload Dropzone Enhancement (up_file.html)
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
})();
