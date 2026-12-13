/* Shared by the interactive demos: numbers that glide, text that swaps without moving the page,
   and the "Demo control" strip that keeps the scenario buttons apart from the product being shown.
   Needs motion.js (PF) and demo-motion.css. Exposes window.DemoMotion. */
(function () {
  'use strict';
  var reduced = !!(window.PF && window.PF.reduced);

  // Glide a number from its last value to the new one. format(value) returns the text.
  function number(el, to, format) {
    var from = el._value, t0 = performance.now();
    cancelAnimationFrame(el._raf);
    el._value = to;
    if (reduced || from === undefined || from === to) { el.textContent = format(to); return; }
    (function tick(now) {
      var p = Math.min(1, Math.max(0, (now - t0) / 650)), eased = 1 - Math.pow(1 - p, 3);
      el._value = from + (to - from) * eased;       // a new target mid-way starts from what is on screen
      el.textContent = format(el._value);
      if (p < 1) el._raf = requestAnimationFrame(tick); else el._value = to;
    })(t0);
  }

  function fadeIn(el) {
    if (!reduced && el.animate) el.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
      { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }

  /* Text that keeps the height of its longest version, so nothing below it moves.
     The other versions sit in the same grid cell, invisible. Returns a function that sets the text. */
  function stack(el, versions) {
    var live = document.createElement('span');
    el.classList.add('dm-stack');
    el.replaceChildren(live);
    versions.filter(function (t, i) { return t && versions.indexOf(t) === i; }).forEach(function (t) {
      var ghost = document.createElement('span');
      ghost.className = 'dm-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.textContent = t;
      el.append(ghost);
    });
    return function (text) {
      if (live.textContent === text) return;
      live.textContent = text;
      fadeIn(live);
    };
  }

  // The strip above a demo. body is trusted markup written in the demo scripts.
  function strip(title, text, body) {
    return '<div class="dm-strip"><p class="dm-tag">Demo control</p><p class="dm-title">' + title + '</p>' +
      '<p class="dm-text">' + text + '</p>' + body + '</div>';
  }

  // One light sweep along the top of the frame: "this changed because of your button".
  function sweep(frame) {
    if (reduced) return;
    frame.classList.remove('is-swept');
    void frame.offsetWidth;
    frame.classList.add('is-swept');
  }

  window.DemoMotion = { reduced: reduced, number: number, fadeIn: fadeIn, stack: stack, strip: strip, sweep: sweep };
})();
