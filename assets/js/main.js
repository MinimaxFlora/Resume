(function () {
  "use strict";
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var LANGS = {
    zh: { htmlLang: "zh-CN", title: "赵伟文 — 个人简历", copied: "已复制" },
    tw: { htmlLang: "zh-TW", title: "趙偉文 — 個人履歷", copied: "已複製" },
    en: { htmlLang: "en", title: "Zhao Weiwen — Résumé", copied: "Copied" },
    ja: { htmlLang: "ja", title: "趙偉文 — 履歴書", copied: "コピーしました" },
    ko: { htmlLang: "ko", title: "조위문 — 이력서", copied: "복사됨" }
  };

  function initialLang() {
    var hash = (location.hash.match(/lang=(zh|tw|en|ja|ko)/) || [])[1];
    if (hash) return hash;
    var saved = localStorage.getItem("resume-lang");
    if (saved && LANGS[saved]) return saved;
    var nav = (navigator.language || "").toLowerCase();
    if (nav.indexOf("ja") === 0) return "ja";
    if (nav.indexOf("ko") === 0) return "ko";
    if (nav === "zh-tw" || nav === "zh-hk" || nav === "zh-mo") return "tw";
    if (nav.indexOf("zh") === 0) return "zh";
    return "en";
  }

  var lang = initialLang();
  var theme = localStorage.getItem("resume-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

  var nameEl = document.querySelector(".name");

  function splitName() {
    if (!nameEl || reduceMotion) return;
    var text = nameEl.textContent;
    nameEl.textContent = "";
    text.split("").forEach(function (ch, i) {
      var span = document.createElement("span");
      span.className = "name-char";
      span.style.animationDelay = (i * 70) + "ms";
      span.textContent = ch === " " ? " " : ch;
      nameEl.appendChild(span);
    });
  }

  function applyLang(next) {
    lang = next;
    root.lang = LANGS[lang].htmlLang;
    document.querySelectorAll("[data-zh]").forEach(function (el) {
      el.textContent = el.dataset[lang] || el.dataset.zh;
    });
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
      var active = btn.dataset.lang === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.title = LANGS[lang].title;
    localStorage.setItem("resume-lang", lang);
    splitName();
  }

  function applyTheme(next) {
    theme = next;
    root.dataset.theme = theme;
    localStorage.setItem("resume-theme", theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#141210" : "#faf7f2");
  }

  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { applyLang(btn.dataset.lang); });
  });
  document.getElementById("themeToggle").addEventListener("click", function () {
    applyTheme(theme === "dark" ? "light" : "dark");
  });
  document.getElementById("printBtn").addEventListener("click", function () { window.print(); });
  document.getElementById("year").textContent = new Date().getFullYear();

  /* Copy contact + toast (Sonner-style, vanilla) */
  var toast = document.getElementById("toast");
  var toastTimer = null;
  function showToast(message) {
    toast.textContent = "✓ " + message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2200);
  }
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.dataset.copy;
      function done() { showToast(LANGS[lang].copied + " " + value); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, done);
      } else { done(); }
    });
  });

  /* Scroll progress */
  var progress = document.getElementById("scrollProgress");
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = "scaleX(" + ratio + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Reveal on scroll + skill bars, staggered per group */
  var revealTargets = document.querySelectorAll(
    ".section, .side-block, .highlight, .card, .timeline-item"
  );
  if (!reduceMotion && "IntersectionObserver" in window) {
    revealTargets.forEach(function (el) { el.classList.add("reveal"); });
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.filter.call(
          el.parentElement.children,
          function (c) { return c.classList && c.classList.contains("reveal"); }
        );
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 5) * 60 + "ms";
        el.classList.add("is-revealed");
        revealIO.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealTargets.forEach(function (el) { revealIO.observe(el); });
  }

  /* Scrollspy: highlight current section in nav */
  var navLinks = document.querySelectorAll(".toolbar-nav a");
  if ("IntersectionObserver" in window && navLinks.length) {
    var spyIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-current", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll(".section[id]").forEach(function (s) { spyIO.observe(s); });
  }

  /* Avatar tilt: subtle, fine pointers only, springs back on leave */
  var frame = document.querySelector(".avatar-frame");
  if (frame && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    frame.addEventListener("pointermove", function (e) {
      var r = frame.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform =
        "perspective(700px) rotateY(" + (x * 8) + "deg) rotateX(" + (-y * 8) + "deg)";
    });
    frame.addEventListener("pointerleave", function () { frame.style.transform = ""; });
  }

  applyLang(lang);
  applyTheme(theme);
})();
