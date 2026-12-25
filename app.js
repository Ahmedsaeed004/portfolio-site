/* ============================================================
   Portfolio motion + 3D hero field.
   No external libraries. Respects prefers-reduced-motion.
   ============================================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header state ---------- */
  var header = document.querySelector('.site-header');
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 8) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  }
  onScrollHeader();

  /* ---------- reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reveals.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var groups = new Map();
      reveals.forEach(function (el) {
        var p = el.parentElement;
        var i = groups.get(p) || 0;
        el.style.transitionDelay = Math.min(i * 70, 420) + 'ms';
        groups.set(p, i + 1);
      });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- parallax ---------- */
  var paraEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var paraItems = paraEls.map(function (el) {
    return { el: el, speed: parseFloat(el.getAttribute('data-parallax')) || 0.12 };
  });

  /* ---------- hero 3D field ---------- */
  var canvas = document.getElementById('hero-canvas');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var W = 0, H = 0, DPR = 1, cols = 26, rows = 16;
  var mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  var scrollN = 0, t = 0, running = false, rafId = 0, heroVisible = true;

  function sizeCanvas() {
    if (!canvas || !ctx) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    var r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width));
    H = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var small = W < 720;
    cols = small ? 18 : 30;
    rows = small ? 12 : 18;
  }

  function project(x, y, z, tiltX, yaw, focal, cx, cy) {
    var cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
    var y1 = y * cosX - z * sinX;
    var z1 = y * sinX + z * cosX;
    var cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    var x2 = x * cosY + z1 * sinY;
    var z2 = -x * sinY + z1 * cosY;
    var zc = z2 + 11;
    if (zc < 0.8) return null;
    var s = focal / zc;
    return { x: cx + x2 * s, y: cy + y1 * s, z: zc, s: s };
  }

  function drawField() {
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    var cx = W < 900 ? W * 0.5 : W * 0.33;
    var cy = H * 0.52;
    var focal = Math.max(W, H) * 0.62;
    var tiltX = 0.54 + (mouse.y - 0.5) * 0.14;
    var yaw = (mouse.x - 0.5) * 0.42;
    var spanX = 18, spanZ = 20;
    var pts = [];
    var i, j;

    for (j = 0; j <= rows; j++) {
      pts[j] = [];
      for (i = 0; i <= cols; i++) {
        var u = i / cols, v = j / rows;
        var x = (u - 0.5) * spanX;
        var z = v * spanZ - 3.5;
        var wave = Math.sin(x * 0.42 + z * 0.36 + t * 0.9) * 0.42 +
                   Math.cos(z * 0.22 - t * 0.55) * 0.30;
        var y = wave * (0.35 + v * 0.9) + 0.9;
        pts[j][i] = project(x, y, z, tiltX, yaw, focal, cx, cy);
      }
    }

    // grid lines
    for (j = 0; j <= rows; j++) {
      for (i = 0; i <= cols; i++) {
        var p = pts[j][i];
        if (!p) continue;
        var depth = Math.max(0, Math.min(1, 1 - (p.z - 6) / 16));
        var a = depth * depth * 1.0;
        if (i < cols) {
          var q = pts[j][i + 1];
          if (q) {
            ctx.strokeStyle = 'rgba(96,146,255,' + (a * 0.5).toFixed(3) + ')';
            ctx.lineWidth = 0.6 + depth * 0.7;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        if (j < rows) {
          var r2 = pts[j + 1][i];
          if (r2) {
            ctx.strokeStyle = 'rgba(96,146,255,' + (a * 0.8).toFixed(3) + ')';
            ctx.lineWidth = 0.6 + depth * 0.9;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(r2.x, r2.y); ctx.stroke();
          }
        }
      }
    }

    // bright nodes (small, depth-scaled but capped)
    for (j = 0; j <= rows; j += 3) {
      for (i = 0; i <= cols; i += 3) {
        var n = pts[j][i];
        if (!n) continue;
        var d = Math.max(0, Math.min(1, 1 - (n.z - 6) / 16));
        var rad = Math.max(0.7, Math.min(2.3, 26 / n.z));
        ctx.fillStyle = 'rgba(170,200,255,' + (0.12 + d * 0.5).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(n.x, n.y, rad, 0, Math.PI * 2); ctx.fill();
        if ((i + j) % 12 === 0 && d > 0.4) {
          ctx.fillStyle = 'rgba(61,125,255,' + (0.20 + d * 0.35).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(n.x, n.y, rad * 2.6, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  function frame() {
    rafId = 0;
    if (!running) return;
    t += 0.006;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    drawField();
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (!ctx || running) return;
    if (reduce) { drawField(); return; }
    running = true;
    if (!rafId) rafId = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  if (canvas && ctx) {
    sizeCanvas();
    if (reduce) {
      drawField();
    } else {
      start();
      var hero = document.querySelector('.hero');
      if (hero && 'IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          heroVisible = entries[0].isIntersecting;
          if (heroVisible && !document.hidden) start(); else stop();
        }, { threshold: 0 }).observe(hero);
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else if (heroVisible) start();
      });
      window.addEventListener('pointermove', function (e) {
        mouse.tx = e.clientX / Math.max(1, window.innerWidth);
        mouse.ty = e.clientY / Math.max(1, window.innerHeight);
      }, { passive: true });
      window.addEventListener('resize', function () {
        sizeCanvas();
        if (reduce) drawField();
      }, { passive: true });
    }
  }

  /* ---------- scroll loop: header + parallax ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      onScrollHeader();
      if (reduce) return;
      var vh = window.innerHeight || 1;
      for (var k = 0; k < paraItems.length; k++) {
        var it = paraItems[k];
        var r = it.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        var off = (r.top + r.height / 2 - vh / 2) * -it.speed;
        it.el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
