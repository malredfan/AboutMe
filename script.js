(function () {
  "use strict";
  var root = document.documentElement;
  var THEME_KEY = "ma-theme", LANG_KEY = "ma-lang", CONTRAST_KEY = "ma-contrast";
  var currentLang = "ar";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---- Loader ---- */
  var loadStart = Date.now();
  function hideLoader() {
    var delay = Math.max(0, 500 - (Date.now() - loadStart));
    setTimeout(function () {
      var l = $("#loader");
      if (l && !l.classList.contains("hidden")) {
        l.classList.add("hidden");
        setTimeout(function () { l.remove(); }, 600);
      }
    }, delay);
  }
  window.addEventListener("load", hideLoader);
  setTimeout(hideLoader, 4000);

  /* ---- Theme ---- */
  function setTheme(t) { root.setAttribute("data-theme", t); localStorage.setItem(THEME_KEY, t); }
  var savedTheme = localStorage.getItem(THEME_KEY);
  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  setTheme(savedTheme || (prefersDark ? "dark" : "light"));
  $("#themeBtn").addEventListener("click", function () {
    setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ---- High contrast ---- */
  var savedContrast = localStorage.getItem(CONTRAST_KEY) || "normal";
  root.setAttribute("data-contrast", savedContrast);
  $("#contrastBtn").addEventListener("click", function () {
    var next = root.getAttribute("data-contrast") === "high" ? "normal" : "high";
    root.setAttribute("data-contrast", next);
    localStorage.setItem(CONTRAST_KEY, next);
  });

  /* ---- Language ---- */
  var typingTimeout = null;
  function startTyping() {
    var el = $(".typing-text");
    if (!el) return;
    var phrases = currentLang === "ar"
      ? ["متخصص في الأمن السيبراني", "محلل أمن سيبراني", "باحث أمني", "مدافع سيبراني"]
      : ["Cybersecurity Professional", "Cybersecurity Analyst", "Security Researcher", "Cyber Defender"];
    var pi = 0, ci = 0, del = false;
    clearTimeout(typingTimeout);
    function tick() {
      var phrase = phrases[pi];
      if (del) ci--; else ci++;
      el.textContent = phrase.slice(0, ci);
      var d = del ? 45 : 90;
      if (!del && ci === phrase.length) { d = 1600; del = true; }
      else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; d = 500; }
      typingTimeout = setTimeout(tick, d);
    }
    tick();
  }

  function applyLanguage(lang) {
    currentLang = lang;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem(LANG_KEY, lang);
    $$("[data-ar]").forEach(function (el) {
      var v = el.getAttribute("data-" + lang);
      if (v !== null) el.textContent = v;
    });
    $$("[data-ar-placeholder]").forEach(function (el) {
      var v = el.getAttribute("data-" + lang + "-placeholder");
      if (v !== null) el.placeholder = v;
    });
    document.title = lang === "ar" ? "محمد عبدالرحمن | الأمن السيبراني" : "Mohamed Abdulrahman | Cybersecurity";
    $("#langBtn").textContent = lang === "ar" ? "EN" : "ع";
    startTyping();
    if ($("#searchOverlay").classList.contains("open")) renderResults($("#searchInput").value);
  }
  $("#langBtn").addEventListener("click", function () {
    applyLanguage(currentLang === "ar" ? "en" : "ar");
  });

  /* ---- Scroll progress & logo animation ---- */
  var logo = $(".brand-logo");
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    var max = document.body.scrollHeight - window.innerHeight;
    var p = max > 0 ? y / max : 0;
    $("#scrollProgress").style.transform = "scaleX(" + p + ")";
    if (logo) logo.style.transform = "rotate(" + Math.min(y * 0.1, 90) + "deg)";
    $("#backToTop").classList.toggle("visible", y > 400);
    $$("[data-parallax]").forEach(function (el) {
      var s = parseFloat(el.getAttribute("data-parallax")) || 0;
      if (y < window.innerHeight) el.style.transform = "translateY(" + (y * s) + "px)";
    });
  }, { passive: true });

  /* ---- Back to top + confetti ---- */
  $("#backToTop").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    if (!reduceMotion) fireConfetti();
    if (navigator.vibrate) navigator.vibrate(30);
  });

  function fireConfetti() {
    var c = $("#confettiCanvas");
    c.width = window.innerWidth; c.height = window.innerHeight;
    var ctx = c.getContext("2d");
    var colors = ["#0ea5e9", "#2563eb", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444"];
    var parts = [];
    for (var i = 0; i < 120; i++) {
      parts.push({
        x: c.width / 2, y: c.height - 30,
        vx: (Math.random() - 0.5) * 22, vy: -Math.random() * 22 - 6,
        s: Math.random() * 8 + 3, col: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35, life: 1
      });
    }
    var frame = 0;
    function draw() {
      ctx.clearRect(0, 0, c.width, c.height);
      parts.forEach(function (p) {
        p.vy += 0.55; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.008;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.col;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
        ctx.restore();
      });
      frame++;
      if (frame < 150) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, c.width, c.height);
    }
    draw();
  }

  /* ---- Reveal on scroll + counters + skill bars ---- */
  function animateCounters(container) {
    container.querySelectorAll("[data-target]").forEach(function (el) {
      var target = parseInt(el.getAttribute("data-target"), 10);
      var suffix = el.getAttribute("data-suffix") || "";
      var dur = 1500, start = performance.now();
      function step(now) {
        var prog = Math.min((now - start) / dur, 1);
        el.textContent = Math.floor(target * prog) + suffix;
        if (prog < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      if (e.target.classList.contains("skills-grid")) {
        e.target.querySelectorAll("[data-percent]").forEach(function (bar) {
          bar.style.width = bar.getAttribute("data-percent") + "%";
        });
      }
      if (e.target.classList.contains("stats-grid")) animateCounters(e.target);
      observer.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(function (el) { observer.observe(el); });

  /* ---- Mobile menu ---- */
  var mobileMenu = $("#mobileMenu");
  function openMobile() { mobileMenu.classList.add("open"); mobileMenu.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; }
  function closeMobile() { mobileMenu.classList.remove("open"); mobileMenu.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
  $("#hamburgerBtn").addEventListener("click", openMobile);
  $("#closeMobileMenu").addEventListener("click", closeMobile);
  mobileMenu.addEventListener("click", function (e) { if (e.target === mobileMenu) closeMobile(); });
  mobileMenu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMobile); });

  /* ---- Search ---- */
  var overlay = $("#searchOverlay");
  var input = $("#searchInput");
  var results = $("#searchResults");
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));

  function openSearch() { overlay.classList.add("open"); overlay.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; setTimeout(function () { input.focus(); }, 60); }
  function closeSearch() { overlay.classList.remove("open"); overlay.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; input.value = ""; results.innerHTML = ""; }
  $("#searchBtn").addEventListener("click", openSearch);
  $("#closeSearchBtn").addEventListener("click", closeSearch);
  overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSearch(); });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && overlay.classList.contains("open")) closeSearch();
    if (e.key === "Escape" && mobileMenu.classList.contains("open")) closeMobile();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "m") { e.preventDefault(); toggleMatrix(); }
  });

  function escapeHtml(s) { return s.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function highlightMatch(text, q) {
    var esc = escapeHtml(text);
    if (!q) return esc;
    var re = new RegExp("(" + escapeRegex(q) + ")", "gi");
    return esc.replace(re, "<mark>$1</mark>");
  }
  function getTitle(sec) { var h = sec.querySelector("h1, h2"); return h ? h.textContent.trim() : sec.id; }
  function getText(sec) {
    var parts = [];
    sec.querySelectorAll("[data-ar]").forEach(function (el) {
      parts.push(el.getAttribute("data-ar") || "");
      parts.push(el.getAttribute("data-en") || "");
    });
    if (!parts.length) parts.push(sec.innerText);
    return parts.join(" ").replace(/\s+/g, " ").toLowerCase();
  }
  function getPreview(sec) { var t = sec.innerText.replace(/\s+/g, " ").trim(); return t.length > 130 ? t.slice(0, 130) + "…" : t; }

  function renderResults(q) {
    var query = q.trim().toLowerCase();
    results.innerHTML = "";
    if (!query) return;
    var matches = sections.filter(function (s) { return getText(s).indexOf(query) !== -1; });
    if (!matches.length) {
      var em = document.createElement("p");
      em.className = "search-empty";
      em.textContent = currentLang === "ar" ? "لا توجد نتائج مطابقة." : "No matching results.";
      results.appendChild(em);
      return;
    }
    matches.forEach(function (sec) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-result";
      btn.innerHTML = "<strong>" + highlightMatch(getTitle(sec), query) + "</strong><span>" + highlightMatch(getPreview(sec), query) + "</span>";
      btn.addEventListener("click", function () {
        closeSearch();
        sec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        sec.classList.add("highlight");
        setTimeout(function () { sec.classList.remove("highlight"); }, 1600);
      });
      results.appendChild(btn);
    });
  }
  input.addEventListener("input", function (e) { renderResults(e.target.value); });

  /* ---- Magnetic buttons ---- */
  if (!reduceMotion) {
    $$(".magnetic").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + (x * 0.25) + "px," + (y * 0.25) + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ---- 3D tilt on cards ---- */
  if (!reduceMotion) {
    $$(".card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(800px) rotateY(" + (x * 8) + "deg) rotateX(" + (-y * 8) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---- Ripple ---- */
  $$("button, .btn-primary, .btn-ghost").forEach(function (el) {
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    el.style.overflow = "hidden";
    el.addEventListener("click", function (e) {
      var r = el.getBoundingClientRect();
      var sp = document.createElement("span");
      sp.className = "ripple";
      sp.style.left = (e.clientX - r.left) + "px";
      sp.style.top = (e.clientY - r.top) + "px";
      el.appendChild(sp);
      setTimeout(function () { sp.remove(); }, 600);
    });
  });

  /* ---- Particles in hero ---- */
  (function particles() {
    if (reduceMotion) return;
    var canvas = $("#particlesCanvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var pts = [];
    function resize() { canvas.width = canvas.offsetWidth || 800; canvas.height = canvas.offsetHeight || 500; }
    function build() {
      pts = [];
      var n = Math.min(50, Math.floor(canvas.width / 25));
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, r: Math.random() * 2 + 0.8 });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(14,165,233,0.55)"; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j];
          var dx = p.x - q.x, dy = p.y - q.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(14,165,233," + (0.16 * (1 - d / 120)) + ")";
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    resize(); build(); draw();
    window.addEventListener("resize", function () { resize(); build(); });
  })();

  /* ---- Matrix mode ---- */
  var matrixInterval = null;
  function startMatrix() {
    var c = $("#matrixCanvas");
    c.width = window.innerWidth; c.height = window.innerHeight;
    var ctx = c.getContext("2d");
    var chars = "01アイウエオカキクケコABCDEFGHIJKLMNOPQRSTUVWXYZ";
    var fs = 16;
    var cols = Math.floor(c.width / fs);
    var drops = [];
    for (var i = 0; i < cols; i++) drops.push(1);
    matrixInterval = setInterval(function () {
      ctx.fillStyle = "rgba(0,0,0,0.06)";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = "#0f0";
      ctx.font = fs + "px monospace";
      for (var i = 0; i < drops.length; i++) {
        var ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(ch, i * fs, drops[i] * fs);
        if (drops[i] * fs > c.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }, 55);
  }
  function stopMatrix() {
    clearInterval(matrixInterval);
    matrixInterval = null;
    var c = $("#matrixCanvas");
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
  }
  function toggleMatrix() {
    var next = root.getAttribute("data-matrix") === "on" ? "off" : "on";
    root.setAttribute("data-matrix", next);
    if (next === "on") startMatrix(); else stopMatrix();
  }
  $("#matrixBtn").addEventListener("click", toggleMatrix);

  /* ---- Contact form ---- */
  $("#contactForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    var status = $("#formStatus");
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var msg = form.message.value.trim();
    if (!name || !email || !msg) {
      status.textContent = currentLang === "ar" ? "يرجى ملء جميع الحقول." : "Please fill in all fields.";
      status.style.color = "#ef4444"; return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = currentLang === "ar" ? "البريد الإلكتروني غير صالح." : "Invalid email address.";
      status.style.color = "#ef4444"; return;
    }
    status.textContent = currentLang === "ar" ? "شكراً! تم استلام رسالتك." : "Thank you! Message received.";
    status.style.color = "var(--primary)";
    form.reset();
  });

  /* ---- Init ---- */
  applyLanguage(localStorage.getItem(LANG_KEY) || "ar");
})();