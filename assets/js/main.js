/* ============================================================
   Hinduja Reddy Gangireddygari — Portfolio interactions
   No dependencies. Everything degrades gracefully.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* ── Preloader ─────────────────────────────────────────── */
  var loader = $('#loader');
  var loaderBar = $('#loaderBar');
  var loaderCount = $('#loaderCount');
  var hero = $('.hero');

  function startHero() {
    if (!hero) return;
    hero.classList.add('is-ready');
    $$('.hero__title .w').forEach(function (w, i) {
      w.style.transitionDelay = 60 + i * 55 + 'ms';
    });
  }

  (function preload() {
    if (!loader) { startHero(); return; }
    var p = 0;
    var tick = setInterval(function () {
      p += Math.random() * 16 + 6;
      if (p >= 100) { p = 100; clearInterval(tick); }
      loaderBar.style.width = p + '%';
      loaderCount.textContent = Math.floor(p);
      if (p === 100) {
        setTimeout(function () {
          loader.classList.add('is-done');
          startHero();
          document.body.classList.add('is-loaded');
        }, 320);
      }
    }, reduced ? 30 : 130);
  })();

  /* ── Theme ─────────────────────────────────────────────── */
  var toggle = $('#themeToggle');
  var root = document.documentElement;

  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('hr-theme', t); } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0A0C0B' : '#F7F6F3');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ── Custom cursor ─────────────────────────────────────── */
  var dot = $('#cursorDot');
  var ring = $('#cursorRing');
  var label = $('#cursorLabel');

  if (dot && ring && !coarse) {
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;

    window.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      document.body.classList.add('cursor-ready');
      dot.style.transform = 'translate3d(' + (mx - 3) + 'px,' + (my - 3) + 'px,0)';
    }, { passive: true });

    (function loop() {
      rx = lerp(rx, mx, 0.16);
      ry = lerp(ry, my, 0.16);
      var r = ring.offsetWidth / 2;
      ring.style.transform = 'translate3d(' + (rx - r) + 'px,' + (ry - r) + 'px,0)';
      requestAnimationFrame(loop);
    })();

    $$('[data-cursor]').forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        var kind = el.getAttribute('data-cursor');
        if (kind === 'view') { ring.classList.add('is-view'); label.textContent = 'View'; }
        else if (kind === 'mail') { ring.classList.add('is-view'); label.textContent = 'Say hi'; }
        else { ring.classList.add('is-link'); }
      });
      el.addEventListener('mouseleave', function () {
        ring.classList.remove('is-link', 'is-view');
        label.textContent = '';
      });
    });
  }

  /* ── Nav state, scroll progress, card parallax ─────────── */
  var nav = $('#nav');
  var scrollBar = $('#scrollBar');
  var navLinks = $$('.nav__links a');
  var sections = navLinks
    .map(function (a) { return $(a.getAttribute('href')); })
    .filter(Boolean);
  var parallaxLayers = $$('.card__parallax');
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;

      if (nav) nav.classList.toggle('is-stuck', y > 24);

      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollBar) scrollBar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

      var mid = y + window.innerHeight * 0.35;
      var current = null;
      sections.forEach(function (s) {
        if (s.getBoundingClientRect().top + y <= mid) current = s.id;
      });
      navLinks.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
      });

      // Cards: art drifts against the scroll direction inside its frame
      if (!reduced) {
        var vh = window.innerHeight;
        parallaxLayers.forEach(function (layer) {
          var r = layer.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) return;
          var centre = r.top + r.height / 2;
          var off = (centre - vh / 2) / vh;
          layer.style.setProperty('--py', clamp(off * 18, -12, 12).toFixed(1) + 'px');
        });
      }

      processScroll();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Mobile menu ───────────────────────────────────────── */
  var burger = $('#burger');
  var menu = $('#menu');
  if (burger && menu) {
    var closeMenu = function () {
      menu.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('is-locked');
    };
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('is-locked', open);
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* ── Reveal on scroll ──────────────────────────────────── */
  var reveals = $$('.reveal');
  reveals.forEach(function (el) {
    var d = el.getAttribute('data-delay');
    if (d) el.style.setProperty('--d', d);
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── Skill bars (about card) ───────────────────────────── */
  var stack = $('.glass-stack');
  if (stack && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { stack.classList.add('is-live'); so.disconnect(); }
    }, { threshold: 0.3 });
    so.observe(stack);
  } else if (stack) {
    stack.classList.add('is-live');
  }

  /* ── Counters ──────────────────────────────────────────── */
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
    var dur = 1500, t0 = performance.now();

    function frame(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      el.textContent = (pad ? String(val).padStart(pad, '0') : val) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { co.observe(c); });
  } else {
    counters.forEach(runCounter);
  }

  /* ── Magnetic buttons ──────────────────────────────────── */
  if (!coarse && !reduced) {
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + x * 0.22 + 'px,' + y * 0.32 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ── 3D tilt (cards, tools, about stack) ───────────────── */
  if (!coarse && !reduced) {
    $$('.tilt').forEach(function (el) {
      var soft = el.classList.contains('tilt--soft');
      var maxA = soft ? 6 : 9;

      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        el.style.transform =
          'perspective(1000px) rotateY(' + (px - 0.5) * maxA * 2 + 'deg) rotateX(' +
          (0.5 - py) * maxA * 2 + 'deg) translateY(' + (soft ? -4 : -8) + 'px)';
        el.style.setProperty('--mx', px * 100 + '%');
        el.style.setProperty('--my', py * 100 + '%');
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ── Hero scene parallax ───────────────────────────────── */
  var scene = $('#scene3d');
  if (scene && !coarse && !reduced) {
    window.addEventListener('mousemove', function (e) {
      var x = (e.clientX / window.innerWidth - 0.5);
      var y = (e.clientY / window.innerHeight - 0.5);
      scene.style.setProperty('--ry', x * 16 + 'deg');
      scene.style.setProperty('--rx', -y * 12 + 'deg');
    }, { passive: true });
  }

  /* ── Hero speedometer readout ──────────────────────────── */
  var speed = $('#heroSpeed');
  if (speed && !reduced) {
    var s = 0, dir = 1;
    setInterval(function () {
      s += dir * (Math.random() * 4 + 1);
      if (s > 118) { s = 118; dir = -1; }
      if (s < 34) { s = 34; dir = 1; }
      speed.textContent = Math.round(s);
    }, 160);
  } else if (speed) {
    speed.textContent = '96';
  }

  /* ── Marquee: duplicate for a seamless loop ────────────── */
  var track = $('#marqueeTrack');
  if (track) track.innerHTML += track.innerHTML;

  /* ══ Responsive preview ═════════════════════════════════
     A miniature site whose layout responds to the frame width,
     not the viewport — so it can be resized right on the page. */
  var rwStage = $('#rwStage');
  var rwScaler = $('#rwScaler');
  var rwFrame = $('#rwFrame');
  var rwHandle = $('#rwHandle');
  var rwWidthOut = $('#rwWidth');
  var rwFade = $('#rwFade');
  var rwPresets = $$('.rw__presets button');
  var rwBps = $$('.rw__bp');

  var RW_BASE = 1180, RW_MIN = 360;
  var rwScale = 1, rwWidth = RW_BASE, rwHeight = 620, rwTouched = false, rwDemo = null;

  // A narrower viewport stacks the page, so the emulated device gets taller.
  function rwDeviceHeight(w) { return w >= 900 ? 620 : (w >= 640 ? 820 : 870); }

  function rwApply(w) {
    rwWidth = Math.round(clamp(w, RW_MIN, RW_BASE));
    rwHeight = rwDeviceHeight(rwWidth);

    if (rwFrame) {
      rwFrame.style.setProperty('--vw', rwWidth + 'px');
      rwFrame.style.setProperty('--vh', rwHeight + 'px');
      rwFrame.style.setProperty('--fade', rwWidth < 900 ? 1 : 0);
    }
    if (rwWidthOut) rwWidthOut.textContent = rwWidth;
    rwSizeStage();

    rwPresets.forEach(function (b) {
      b.classList.toggle('is-active', parseInt(b.dataset.w, 10) === rwWidth);
    });

    var bp = rwWidth >= 900 ? 'desktop' : (rwWidth >= 640 ? 'tablet' : 'mobile');
    rwBps.forEach(function (el) { el.classList.toggle('is-live', el.dataset.bp === bp); });
  }

  function rwSizeStage() {
    if (!rwStage) return;
    var cs = getComputedStyle(rwStage);
    rwStage.style.height =
      rwHeight * rwScale + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 'px';
  }

  function rwFit() {
    if (!rwStage || !rwScaler) return;
    var cs = getComputedStyle(rwStage);
    var inner = rwStage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    rwScale = clamp(inner / RW_BASE, 0.2, 1);
    rwScaler.style.setProperty('--s', rwScale);
    rwSizeStage();
  }

  if (rwStage && rwFrame) {
    rwFit();
    rwApply(RW_BASE);

    rwPresets.forEach(function (b) {
      b.addEventListener('click', function () {
        rwTouched = true;
        if (rwDemo) { clearTimeout(rwDemo); rwDemo = null; }
        rwApply(parseInt(b.dataset.w, 10));
      });
    });

    if (rwHandle) {
      var dragFrom = 0, widthFrom = 0, dragging = false;

      rwHandle.addEventListener('pointerdown', function (e) {
        dragging = true;
        rwTouched = true;
        if (rwDemo) { clearTimeout(rwDemo); rwDemo = null; }
        dragFrom = e.clientX;
        widthFrom = rwWidth;
        rwFrame.classList.add('is-dragging');
        rwHandle.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      rwHandle.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        // the frame is centred, so it grows from both edges at once
        rwApply(widthFrom + ((e.clientX - dragFrom) / rwScale) * 2);
      });

      var endDrag = function () {
        dragging = false;
        rwFrame.classList.remove('is-dragging');
      };
      rwHandle.addEventListener('pointerup', endDrag);
      rwHandle.addEventListener('pointercancel', endDrag);

      rwHandle.addEventListener('keydown', function (e) {
        var step = e.shiftKey ? 100 : 20;
        if (e.key === 'ArrowLeft') { rwTouched = true; rwApply(rwWidth - step); e.preventDefault(); }
        if (e.key === 'ArrowRight') { rwTouched = true; rwApply(rwWidth + step); e.preventDefault(); }
      });
    }

    // Play the breakpoints once when the section first comes into view
    if (!reduced && 'IntersectionObserver' in window) {
      var ro = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting || rwTouched) return;
        ro.disconnect();
        var steps = [[820, 900], [390, 2000], [1180, 3300]];
        steps.forEach(function (st) {
          rwDemo = setTimeout(function () { if (!rwTouched) rwApply(st[0]); }, st[1]);
        });
      }, { threshold: 0.35 });
      ro.observe(rwStage);
    }

    window.addEventListener('resize', function () { rwFit(); });
  }

  /* ── Process: scroll-driven horizontal card flow ───────── */
  var wrap = $('#processWrap');
  var ptrack = $('#processTrack');
  var pbar = $('#processBar');
  var pstep = $('#processStep');

  function processScroll() {
    if (!wrap || !ptrack) return;
    if (window.innerWidth <= 900 || reduced) { ptrack.style.transform = ''; return; }

    var rect = wrap.getBoundingClientRect();
    var total = wrap.offsetHeight - window.innerHeight;
    var p = clamp(-rect.top / (total || 1), 0, 1);
    var distance = ptrack.scrollWidth - window.innerWidth + 40;
    ptrack.style.transform = 'translate3d(' + -p * Math.max(distance, 0) + 'px,0,0)';

    var count = ptrack.children.length;
    var idx = clamp(Math.round(p * (count - 1)) + 1, 1, count);
    if (pbar) pbar.style.width = p * 100 + '%';
    if (pstep) pstep.textContent = String(idx).padStart(2, '0');
  }

  function sizeProcess() {
    if (!wrap || !ptrack) return;
    if (window.innerWidth <= 900 || reduced) { wrap.style.height = ''; return; }
    var distance = Math.max(ptrack.scrollWidth - window.innerWidth + 40, 0);
    wrap.style.height = window.innerHeight + distance * 1.15 + 'px';
    processScroll();
  }

  window.addEventListener('resize', sizeProcess);
  window.addEventListener('load', function () { sizeProcess(); rwFit(); onScroll(); });
  sizeProcess();
  onScroll();

  /* ── Hero canvas: drifting particle field ──────────────── */
  var canvas = $('#heroCanvas');
  if (canvas && canvas.getContext && !reduced) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [];
    var W = 0, H = 0;

    function resize() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var count = Math.round(clamp((W * H) / 26000, 24, 70));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() * 1.6 + 0.6
        });
      }
    }

    function colour() {
      return getComputedStyle(root).getPropertyValue('--dot').trim() || 'rgba(0,0,0,.4)';
    }

    var stroke = colour();
    var themeWatch = new MutationObserver(function () { stroke = colour(); });
    themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;

        ctx.globalAlpha = 0.5;
        ctx.fillStyle = stroke;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x, dy = p.y - q.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < 15000) {
            ctx.globalAlpha = (1 - d2 / 15000) * 0.16;
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    draw();
  }

  /* ── Misc ──────────────────────────────────────────────── */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  var toTop = $('#toTop');
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }
})();
