/* Shared motion helpers for the portfolio pages.
   - scroll reveal (.reveal, .reveal-stagger)
   - count-up for .metric-val numbers
   - thin reading-progress bar
   - pauses SVG animation in .viz panels that are off screen
   Exposes window.PF for the page-specific diagram scripts. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function onVisible(el, cb, opts) {
    if (!hasIO) { cb(true); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { cb(e.isIntersecting, io); });
    }, opts || { threshold: 0.2 });
    io.observe(el);
  }

  function once(el, cb, threshold) {
    onVisible(el, function (inView, io) {
      if (inView) { cb(); if (io) io.disconnect(); }
    }, threshold ? { threshold: threshold } : { threshold: 0, rootMargin: '0px 0px -12% 0px' });
  }

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, reduced ? Math.min(ms, 120) : ms); }); }

  /* --- reveal --- */
  function initReveal() {
    document.querySelectorAll('.reveal, .reveal-stagger').forEach(function (el) {
      once(el, function () { el.classList.add('is-in'); });
    });
  }

  /* --- count-up: "&lt; 15s" -> counts 0..15 keeping "< " and "s" --- */
  function initCountUp() {
    document.querySelectorAll('.metric-val').forEach(function (el) {
      var raw = el.textContent;
      var m = raw.match(/^(\D*?)(\d+(?:\.\d+)?)(.*)$/);
      if (!m || reduced) return;
      var pre = m[1], target = parseFloat(m[2]), post = m[3];
      var decimals = (m[2].split('.')[1] || '').length;
      if (target < 5) return; // "0 Watts", "< 1ms" read better static
      el.textContent = pre + (0).toFixed(decimals) + post;
      once(el, function () {
        var t0 = performance.now(), dur = 900 + Math.min(target, 100) * 6;
        (function tick(now) {
          var p = Math.min(1, (now - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = pre + (target * eased).toFixed(decimals) + post;
          if (p < 1) requestAnimationFrame(tick); else el.textContent = raw;
        })(t0);
      }, 0.6);
    });
  }

  /* --- reading progress --- */
  function initProgress() {
    var bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
      ticking = false;
    }
    addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* --- pause animations in off-screen diagrams --- */
  function initPause() {
    document.querySelectorAll('.viz').forEach(function (el) {
      el.classList.add('paused');
      onVisible(el, function (inView) { el.classList.toggle('paused', !inView); }, { threshold: 0 });
    });
  }

  /* tiny helpers for diagram scripts */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function setState(el, state) {
    if (!el) return;
    el.classList.remove('on', 'warn', 'down', 'off', 'ok', 'fault', 'idle');
    if (state) el.classList.add(state);
  }
  function logger(box, max) {
    var start = Date.now();
    return {
      reset: function () { box.innerHTML = ''; start = Date.now(); },
      add: function (msg, kind, stamp) {
        var line = document.createElement('div');
        var s = stamp != null ? stamp : ((Date.now() - start) / 1000).toFixed(1) + 's';
        line.innerHTML = '<span class="t">' + s + '</span><span class="' + (kind || '') + '"></span>';
        line.lastChild.textContent = msg;
        box.appendChild(line);
        while (box.children.length > (max || 6)) box.removeChild(box.firstChild);
      }
    };
  }

  window.PF = { reduced: reduced, onVisible: onVisible, once: once, sleep: sleep, $: $, setState: setState, logger: logger };

  function init() { initReveal(); initCountUp(); initProgress(); initPause(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
