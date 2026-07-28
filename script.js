(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };

  /* ── theme ──────────────────────────────────────────────── */
  var saved = null;
  try { saved = localStorage.getItem("hg-theme"); } catch (e) {}
  if (saved) root.setAttribute("data-theme", saved);
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  var themeBtn = $("#themeBtn");
  function syncBtn() { themeBtn.setAttribute("aria-pressed", String(isDark())); }
  syncBtn();
  themeBtn.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("hg-theme", next); } catch (e) {}
    syncBtn();
    readPalette();
  });

  /* ── mobile menu ────────────────────────────────────────── */
  (function menu() {
    var b = $("#burger"), sheet = $("#sheet");
    if (!b) return;
    function set(open) {
      document.body.classList.toggle("menu-open", open);
      b.setAttribute("aria-expanded", String(open));
      b.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    }
    b.addEventListener("click", function () { set(!document.body.classList.contains("menu-open")); });
    sheet.addEventListener("click", function (e) { if (e.target.tagName === "A") set(false); });
    window.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
  })();

  /* ── palette read (canvas follows the tokens) ───────────── */
  var pal = { signal: "#0C8B80", muted: "#5C6A67", amber: "#A96D14" };
  function readPalette() {
    var cs = getComputedStyle(root);
    pal.signal = cs.getPropertyValue("--signal").trim() || pal.signal;
    pal.muted = cs.getPropertyValue("--muted").trim() || pal.muted;
    pal.amber = cs.getPropertyValue("--amber").trim() || pal.amber;
  }
  readPalette();

  /* ── gauge ticks around the portrait ────────────────────── */
  (function ticks() {
    var g = $("#tickRing");
    if (!g) return;
    var cx = 200, cy = 206, out = 141, s = "";
    for (var i = 0; i < 44; i++) {
      var a = (-198 + i * (233 / 43)) * Math.PI / 180;
      var len = i % 5 === 0 ? 13 : 7;
      var hi = i > 33 ? " hi" : "";
      s += '<line class="tick' + hi + '" x1="' + (cx + Math.cos(a) * out) + '" y1="' + (cy + Math.sin(a) * out) +
        '" x2="' + (cx + Math.cos(a) * (out - len)) + '" y2="' + (cy + Math.sin(a) * (out - len)) + '"/>';
    }
    g.innerHTML = s;
  })();

  /* ── ticker ─────────────────────────────────────────────── */
  (function ticker() {
    var words = ["UX Research", "Automotive HMI", "Design Systems", "AI-Assisted UX", "Journey Mapping",
      "Information Architecture", "Interactive Prototyping", "Responsive Design", "Cluster Interfaces",
      "Component Libraries", "Usability Validation", "Product Strategy"];
    var one = words.map(function (w) { return '<span class="item"><i></i>' + w + "</span>"; }).join("");
    $("#tickerTrack").innerHTML = one + one;
  })();

  /* ── process rail ───────────────────────────────────────── */
  var ico = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5 21 21"/>',
    spark: '<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/><path d="M7.5 7.5 10 10M16.5 7.5 14 10M7.5 16.5 10 14M16.5 16.5 14 14"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    tree: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>',
    flow: '<rect x="3" y="4" width="7" height="6" rx="1.5"/><rect x="14" y="14" width="7" height="6" rx="1.5"/><path d="M10 7h4a3.5 3.5 0 0 1 3.5 3.5V14"/>',
    wire: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><circle cx="17.5" cy="17.5" r="3.5"/>',
    device: '<rect x="2" y="4" width="14" height="11" rx="2"/><rect x="17" y="9" width="5" height="11" rx="1.5"/><path d="M6 19h6"/>',
    cursor: '<path d="M5 3l6 17 2.5-6.5L20 11z"/>',
    gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="M12 18l4.5-5.5"/><path d="M4 21h16"/>',
    team: '<circle cx="8" cy="9" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M2.5 19c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5M16 14.5c2.8 0 5 1.9 5 4.5"/>'
  };
  var steps = [
    ["UX Research & Competitor Analysis", "Framing the real problem before a single frame exists — market, competitors, and the people involved.", "search"],
    ["AI-Assisted Research Synthesis", "AI clusters and summarises the raw material so patterns surface in hours, not weeks.", "spark"],
    ["User Personas & Journey Mapping", "Turning findings into people with goals, and journeys with the friction left visible.", "user"],
    ["Information Architecture", "Structuring content and navigation so nothing has to be searched for twice.", "tree"],
    ["User Flows & Task Flows", "Every path from intent to done, including the ones that fail.", "flow"],
    ["Wireframe Exploration", "Multiple directions explored fast, judged on the job they do — not how they look.", "wire"],
    ["Design Systems & Component Libraries", "Tokens, components and rules so the product scales without drifting.", "grid"],
    ["Responsive Web & Mobile Design", "One system, every breakpoint, no layout treated as an afterthought.", "device"],
    ["Interactive Prototyping", "High-fidelity prototypes people can actually use — the fastest way to be proven wrong.", "cursor"],
    ["Automotive HMI Design & Validation", "Cluster interfaces designed for a glance, then validated against safety and legibility constraints.", "gauge"],
    ["Cross-functional Collaboration", "Working with engineering from the start so what ships is what was designed.", "team"]
  ];
  var flow = $("#flow");
  flow.innerHTML = steps.map(function (s, i) {
    var n = ("0" + (i + 1)).slice(-2);
    return '<article class="step"><span class="n">' + n + " / 11</span><h3>" + s[0] + "</h3><p>" + s[1] +
      '</p><span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      ico[s[2]] + "</svg></span></article>";
  }).join("");

  var flowFill = $("#flowFill"), flowCount = $("#flowCount");
  var cards = [].slice.call(flow.children);
  function flowUpdate() {
    var max = flow.scrollWidth - flow.clientWidth;
    var p = max > 0 ? flow.scrollLeft / max : 0;
    flowFill.style.transform = "translateX(" + (p * (100 / 0.22 - 100)) + "%)";
    var mid = flow.scrollLeft + flow.clientWidth / 2, best = 0, bd = 1e9;
    cards.forEach(function (c, i) {
      var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < bd) { bd = d; best = i; }
      var t = Math.max(-1, Math.min(1, (c.offsetLeft + c.offsetWidth / 2 - mid) / (flow.clientWidth / 2)));
      c.classList.toggle("near", Math.abs(t) < 0.34);
      if (!reduce) {
        c.style.transform = "perspective(1400px) rotateY(" + (-t * 13) + "deg) translateZ(" + (-Math.abs(t) * 60) + "px) scale(" + (1 - Math.abs(t) * 0.06) + ")";
      }
    });
    flowCount.textContent = ("0" + (best + 1)).slice(-2) + " / 11";
  }
  var fTick = false;
  flow.addEventListener("scroll", function () {
    if (fTick) return; fTick = true;
    requestAnimationFrame(function () { flowUpdate(); fTick = false; });
  }, { passive: true });
  flow.addEventListener("wheel", function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { flow.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });
  (function drag() {
    var down = false, sx = 0, sl = 0, moved = 0;
    flow.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return;
      down = true; moved = 0; sx = e.clientX; sl = flow.scrollLeft; flow.classList.add("drag");
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      moved = Math.abs(e.clientX - sx);
      flow.scrollLeft = sl - (e.clientX - sx);
    });
    window.addEventListener("pointerup", function () {
      if (!down) return; down = false; flow.classList.remove("drag");
    });
  })();
  flow.addEventListener("keydown", function (e) {
    var w = cards[0].offsetWidth + 18;
    if (e.key === "ArrowRight") { flow.scrollLeft += w; e.preventDefault(); }
    if (e.key === "ArrowLeft") { flow.scrollLeft -= w; e.preventDefault(); }
  });
  window.addEventListener("resize", flowUpdate);
  flowUpdate();

  /* ── tools ──────────────────────────────────────────────── */
  var g = {
    figma: '<svg viewBox="0 0 48 72" aria-hidden="true"><path d="M24 0H12a12 12 0 0 0 0 24h12z" fill="#F24E1E"/><path d="M24 0h12a12 12 0 0 1 0 24H24z" fill="#A259FF"/><path d="M24 24H12a12 12 0 0 0 0 24h12z" fill="#FF7262"/><circle cx="36" cy="36" r="12" fill="#1ABCFE"/><path d="M24 48H12a12 12 0 0 0 0 24h12z" fill="#0ACF83"/></svg>',
    framer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 0h16v8h-8zM4 8h16v8H4zm0 8h8v8z" fill="#0055FF"/></svg>',
    xd: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" fill="#470137"/><text x="24" y="32" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="700" font-size="19" fill="#FF61F6">Xd</text></svg>',
    ps: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" fill="#001E36"/><text x="24" y="32" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="700" font-size="19" fill="#31A8FF">Ps</text></svg>',
    claude: '<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="#D97757">' +
      [0, 45, 90, 135, 180, 225, 270, 315].map(function (a, i) {
        var h = i % 2 ? 15 : 20;
        return '<rect x="21.6" y="' + (24 - h) + '" width="4.8" height="' + h * 2 + '" rx="2.4" transform="rotate(' + a + ' 24 24)"/>';
      }).join("") + "</g></svg>",
    blender: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 22c4-6 12-10 20-10 9 0 15 5 15 11s-7 11-16 11c-8 0-15-4-19-12z" fill="#EA7600"/><circle cx="28" cy="24" r="8.5" fill="#F5F7F7"/><circle cx="28" cy="24" r="4.2" fill="#2A2A2A"/><path d="M4 20l14-7-6 9z" fill="#265787"/></svg>',
    altia: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" fill="#12405E"/><path d="M14 33l10-19 10 19" stroke="#5FD0E8" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M18.5 27h11" stroke="#5FD0E8" stroke-width="3.4" stroke-linecap="round"/></svg>',
    stitch: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" fill="#1B2A3A"/><path d="M12 30c6 0 6-12 12-12s6 12 12 12" stroke="#7BB0FF" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="12" cy="30" r="3" fill="#7BB0FF"/><circle cx="36" cy="30" r="3" fill="#7BB0FF"/></svg>',
    pilot: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" fill="#2E1D6B"/><path d="M24 11l13 26-13-7-13 7z" fill="#A78BFA"/></svg>',
    relume: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" fill="#1C1C1C"/><rect x="12" y="12" width="10" height="24" rx="5" fill="#F4F4F4"/><rect x="26" y="12" width="10" height="10" rx="5" fill="#F4F4F4"/><rect x="26" y="26" width="10" height="10" rx="5" fill="#F4F4F4"/></svg>',
    visily: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="10" fill="#123A8F"/><path d="M13 15l11 20 11-20" stroke="#7FA8FF" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lovable: '<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="lv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6D3B"/><stop offset="1" stop-color="#FF2E63"/></linearGradient></defs><path d="M24 39S8 29 8 19.5A8.5 8.5 0 0 1 24 15a8.5 8.5 0 0 1 16 4.5C40 29 24 39 24 39z" fill="url(#lv)"/></svg>'
  };
  var tools = [
    [g.figma, "Figma", "Design & prototype"],
    [g.altia, "Altia", "Automotive HMI"],
    [g.framer, "Framer", "Web & motion"],
    [g.xd, "Adobe XD", "UI design"],
    [g.ps, "Photoshop", "Visual & assets"],
    [g.claude, "Claude & Claude Code", "AI pair designer"],
    [g.stitch, "Stitch", "AI UI generation"],
    [g.pilot, "UX Pilot", "AI UX flows"],
    [g.relume, "Relume AI", "Sitemaps & wireframes"],
    [g.visily, "Visily AI", "Rapid wireframing"],
    [g.lovable, "Lovable", "AI app building"],
    [g.blender, "Blender", "3D design & viz"]
  ];
  $("#toolGrid").innerHTML = tools.map(function (t, i) {
    return '<div class="tool rv" data-tilt="12" style="--i:' + (i % 6) + '"><span class="glyph">' + t[0] +
      "</span><b>" + t[1] + '</b><span>' + t[2] + "</span></div>";
  }).join("");


  /* ── project quick view ─────────────────────────────────── */
  (function quickView() {
    var modal = $("#modal");
    if (!modal) return;
    var gallery = $("#modalGallery"), meta = $("#modalMeta"), title = $("#modalTitle"),
        desc = $("#modalDesc"), tags = $("#modalTags"), link = $("#modalLink"),
        closeBtn = $("#modalClose"), backdrop = $("#modalBackdrop");
    var opener = null;

    function fill(container, items, tag) {
      container.innerHTML = "";
      items.forEach(function (text) {
        var el = document.createElement(tag);
        el.textContent = text.trim();
        container.appendChild(el);
      });
    }

    function openModal(card) {
      meta.textContent = card.getAttribute("data-meta") || "";
      title.textContent = card.getAttribute("data-title") || "Project";
      fill(desc, (card.getAttribute("data-desc") || "").split("||"), "p");
      fill(tags, (card.getAttribute("data-tags") || "").split(","), "span");
      link.href = card.getAttribute("data-link") || "#";

      var art = card.querySelector(".art");
      gallery.innerHTML = "";
      if (art) gallery.appendChild(art.cloneNode(true));

      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function closeModal() {
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (opener) { opener.focus(); opener = null; }
      setTimeout(function () {
        if (modal.getAttribute("aria-hidden") === "true") gallery.innerHTML = "";
      }, 550);
    }

    document.querySelectorAll(".card[data-title]").forEach(function (card) {
      var btn = card.querySelector(".quick");
      if (!btn) return;
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        opener = btn;
        openModal(card);
      });
    });

    closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", closeModal);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.getAttribute("aria-hidden") === "false") closeModal();
    });
  })();

  /* ── 3D pointer tilt ────────────────────────────────────── */
  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      var amt = parseFloat(el.getAttribute("data-tilt")) || 8, raf = null;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (raf) return;
        raf = requestAnimationFrame(function () {
          el.style.transform = "perspective(1200px) rotateX(" + ((0.5 - py) * amt).toFixed(2) +
            "deg) rotateY(" + ((px - 0.5) * amt).toFixed(2) + "deg) translateY(-4px)";
          raf = null;
        });
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ── reveal + counters + active nav ─────────────────────── */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  document.querySelectorAll(".rv").forEach(function (el) { io.observe(el); });

  function countTo(el, to, suffix) {
    var t0 = null, dur = 1300;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + (p === 1 ? (suffix || "") : "");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var to = parseInt(e.target.getAttribute("data-count"), 10);
      countTo(e.target, to, e.target.getAttribute("data-suffix") || "");
      cio.unobserve(e.target);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach(function (el) { cio.observe(el); });

  var card = $("#clusterCard"), counter = $("#counter");
  var kio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      card.classList.add("live");
      var t0 = null;
      requestAnimationFrame(function tick(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / 1600), e2 = 1 - Math.pow(1 - p, 3);
        counter.textContent = ("0" + Math.round(2 * e2)).slice(-2) + (p === 1 ? "+" : "");
        if (p < 1) requestAnimationFrame(tick);
      });
      kio.disconnect();
    });
  }, { threshold: 0.35 });
  kio.observe(card);

  var topbar = $("#siteHeader"), railFill = $("#railFill"), railPct = $("#railPct");
  var navLinks = [].slice.call(document.querySelectorAll(".nav a"));
  var secs = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function onScroll() {
    var y = window.scrollY;
    topbar.classList.toggle("stuck", y > 24);
    var max = document.body.scrollHeight - innerHeight;
    var p = max > 0 ? Math.min(1, y / max) : 0;
    railFill.style.height = (p * 100).toFixed(1) + "%";
    var pc = Math.round(p * 100);
    railPct.textContent = pc < 10 ? "0" + pc : String(pc);
    var act = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= innerHeight * 0.35) act = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle("on", i === act); });
  }
  var sTick = false;
  window.addEventListener("scroll", function () {
    if (sTick) return; sTick = true;
    requestAnimationFrame(function () { onScroll(); sTick = false; });
  }, { passive: true });
  onScroll();

  $("#year").textContent = new Date().getFullYear();

  /* ── hero: 3D wireframe cluster ring on canvas ──────────── */
  (function stage() {
    var cv = $("#stage");
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d");
    var W = 0, H = 0, DPR = 1;
    var MAJ = 44, MIN = 12, ring = [], dust = [];

    for (var i = 0; i < MAJ; i++) {
      for (var j = 0; j < MIN; j++) {
        var u = (i / MAJ) * Math.PI * 2, v = (j / MIN) * Math.PI * 2;
        ring.push([u, v]);
      }
    }
    for (var k = 0; k < 90; k++) {
      dust.push([(Math.random() - .5) * 2.6, (Math.random() - .5) * 2, (Math.random() - .5) * 2.4, Math.random() * .4 + .25]);
    }

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    var mx = 0, my = 0, tx = 0, ty = 0, t = 0;
    window.addEventListener("pointermove", function (e) {
      tx = (e.clientX / innerWidth - .5); ty = (e.clientY / innerHeight - .5);
    }, { passive: true });

    function proj(x, y, z, cx, cy, s) {
      var f = 3.2 / (3.2 + z);
      return [cx + x * s * f, cy + y * s * f, f];
    }

    function frame() {
      t += reduce ? 0 : 0.0032;
      mx += (tx - mx) * .05; my += (ty - my) * .05;
      ctx.clearRect(0, 0, W, H);

      var s = Math.min(W, H) * 0.42;
      var cx = W * 0.72, cy = H * 0.52, dim = 1;
      if (W < 980) { cx = W * 0.62; cy = H * 0.78; s = Math.min(W, H) * 0.3; dim = 0.42; }

      var ax = 1.02 + my * .5, ay = t + mx * .8;
      var ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay);
      var R = 1, r = 0.34;

      function pt(u, v) {
        var x = (R + r * Math.cos(v)) * Math.cos(u);
        var y = r * Math.sin(v);
        var z = (R + r * Math.cos(v)) * Math.sin(u);
        var y1 = y * ca - z * sa, z1 = y * sa + z * ca;
        var x2 = x * cb + z1 * sb, z2 = -x * sb + z1 * cb;
        return proj(x2, y1, z2, cx, cy, s);
      }

      /* dust field */
      for (var d = 0; d < dust.length; d++) {
        var p = dust[d];
        var yy = p[1] * ca - p[2] * sa, zz = p[1] * sa + p[2] * ca;
        var xx = p[0] * cb + zz * sb, z3 = -p[0] * sb + zz * cb;
        var q = proj(xx, yy, z3, cx, cy, s);
        ctx.globalAlpha = Math.max(0, Math.min(.5, q[2] * .34)) * p[3] * dim;
        ctx.fillStyle = pal.muted;
        ctx.beginPath(); ctx.arc(q[0], q[1], 1.3 * q[2], 0, 6.283); ctx.fill();
      }

      /* longitudinal wires */
      ctx.lineWidth = 1;
      for (var j2 = 0; j2 < MIN; j2++) {
        ctx.beginPath();
        for (var i2 = 0; i2 <= MAJ; i2++) {
          var a = pt((i2 % MAJ) / MAJ * 6.283, j2 / MIN * 6.283);
          if (i2 === 0) ctx.moveTo(a[0], a[1]); else ctx.lineTo(a[0], a[1]);
        }
        ctx.globalAlpha = (.1 + (j2 % 3 === 0 ? .1 : 0)) * dim;
        ctx.strokeStyle = j2 % 6 === 0 ? pal.signal : pal.muted;
        ctx.stroke();
      }
      /* tick ribs */
      for (var i3 = 0; i3 < MAJ; i3 += 1) {
        var hi = i3 % 4 === 0;
        ctx.beginPath();
        for (var j3 = 0; j3 <= MIN; j3++) {
          var b = pt(i3 / MAJ * 6.283, (j3 % MIN) / MIN * 6.283);
          if (j3 === 0) ctx.moveTo(b[0], b[1]); else ctx.lineTo(b[0], b[1]);
        }
        ctx.globalAlpha = (hi ? .26 : .08) * dim;
        ctx.strokeStyle = hi ? pal.signal : pal.muted;
        ctx.stroke();
      }

      /* sweep marker riding the ring */
      var m = pt((t * 1.6) % 6.283, 0);
      ctx.globalAlpha = .9 * dim;
      ctx.fillStyle = pal.amber;
      ctx.beginPath(); ctx.arc(m[0], m[1], 3.4 * m[2], 0, 6.283); ctx.fill();
      ctx.globalAlpha = 1;

      if (!reduce) requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener("resize", function () { resize(); if (reduce) frame(); });
    frame();
  })();
})();
