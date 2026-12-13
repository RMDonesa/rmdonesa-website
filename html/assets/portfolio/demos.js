/* /demos/ page: show one demo at a time. The address keeps the choice (#solar, #internet, #hotspot).
   Load it after the demo scripts, so they measure their width while still visible. */
(function () {
  'use strict';
  var panels = [].slice.call(document.querySelectorAll('.demo-panel'));
  var tabs = [].slice.call(document.querySelectorAll('.demo-tabs a'));
  if (!panels.length) return;

  function show(id, entering) {
    if (!panels.some(function (p) { return p.id === id; })) id = panels[0].id;
    panels.forEach(function (p) { p.hidden = p.id !== id; p.classList.toggle('is-entering', !!entering && p.id === id); });
    tabs.forEach(function (t) {
      if (t.hash === '#' + id) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
    window.dispatchEvent(new Event('resize')); // charts redraw if the width changed while hidden
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      history.replaceState(null, '', t.hash);
      if (t.getAttribute('aria-current') !== 'true') show(t.hash.slice(1), true);
    });
  });
  // Links elsewhere on the page or in the chat
  window.addEventListener('hashchange', function () {
    var id = location.hash.slice(1);
    if (panels.some(function (p) { return p.id === id; })) {
      show(id, true);
      document.getElementById(id).scrollIntoView({ behavior: 'instant' });
    }
  });

  show(location.hash.slice(1));
  // Arriving from a homepage card: land on the chooser, with the demo right below it.
  if (location.hash) window.addEventListener('load', function () {
    document.querySelector('.demo-tabs').scrollIntoView({ behavior: 'instant' });
  });
})();
