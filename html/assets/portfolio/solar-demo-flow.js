/* Solar tab demo, part 5: the live energy picture. Dots run along the wires, faster when more power moves.
   SolarDemoFlow(host) -> set(live, gridOut). Needs demo-motion.js. Wires are redrawn when the width changes. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', IDLE = 50;     // below 50 W a wire counts as idle
  var ICON = {
    solar: '<path d="M4 5h16l2 12H2zM3 11h18M9 5l-1 12M15 5l1 12M12 17v3M8 20h8"/>',
    grid: '<path d="M7 21 12 3l5 18M8.5 15h7M10 9h4M5 9h14M8.5 15l6-6M15.5 15l-6-6"/>',
    house: '<path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-6h4v6"/>',
    battery: '<path d="M3 7h15v10H3zM21 10.5v3M7 10v4M11 10v4"/>'
  };
  function card(id, name) {
    return '<li class="fl-card" data-fl="' + id + '"><span class="fl-name"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[id] + '</svg>' + name +
      '</span><b></b><small></small>' + (id === 'battery' ? '<i class="fl-soc" aria-hidden="true"><i></i></i>' : '') + '</li>';
  }
  function kw(w) { return Math.abs(w) >= 1000 ? (Math.abs(w) / 1000).toFixed(1) + ' kW' : Math.abs(Math.round(w)) + ' W'; }

  window.SolarDemoFlow = function (host) {
    var DM = window.DemoMotion, wires = {};
    host.classList.add('fl');
    host.innerHTML = '<svg class="fl-wires" aria-hidden="true"></svg><ul>' + card('solar', 'Solar') + card('house', 'House') +
      card('grid', 'Grid') + card('battery', 'Battery') + '</ul><span class="fl-hub">Inverter</span>';
    var svg = host.querySelector('.fl-wires'), hub = host.querySelector('.fl-hub');
    var get = function (id) { return host.querySelector('[data-fl="' + id + '"]'); };

    ['solar', 'house', 'grid', 'battery'].forEach(function (id) {
      wires[id] = ['fl-wire', 'fl-flow'].map(function (cls) {
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('class', cls);
        p.dataset.wire = id;
        svg.append(p);
        return p;
      });
    });

    function draw() {           // every path runs card -> hub; .is-out turns the dots around
      var box = host.getBoundingClientRect(), h = hub.getBoundingClientRect();
      if (!box.width) return;
      svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      Object.keys(wires).forEach(function (id) {
        var c = get(id).getBoundingClientRect(), left = c.left < h.left, top = c.top < h.top;
        var x1 = (left ? c.right : c.left) - box.left, y1 = c.top + c.height / 2 - box.top;
        var x2 = (left ? h.left : h.right) - box.left, y2 = h.top + h.height * (top ? 0.36 : 0.64) - box.top, mid = (x1 + x2) / 2;
        wires[id].forEach(function (p) { p.setAttribute('d', 'M' + x1 + ',' + y1 + ' C' + mid + ',' + y1 + ' ' + mid + ',' + y2 + ' ' + x2 + ',' + y2); });
      });
    }
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(host);
    else window.addEventListener('resize', draw);

    function wire(id, watts, outward, level) {
      var p = wires[id][1];
      p.classList.toggle('is-idle', Math.abs(watts) < IDLE);
      p.classList.toggle('is-out', outward);
      p.style.setProperty('--dur', (0.45 + 1.5 * Math.exp(-Math.abs(watts) / 1800)).toFixed(2) + 's');
      wires[id][0].dataset.level = level;
      get(id).dataset.level = level;
    }
    function say(id, small) { get(id).querySelector('small').textContent = small; }

    return function set(l, gridOut) {
      DM.number(get('solar').querySelector('b'), l.pv, kw);
      DM.number(get('house').querySelector('b'), l.load, kw);
      DM.number(get('battery').querySelector('b'), l.soc, function (v) { return Math.round(v) + '%'; });
      if (gridOut) { var g = get('grid').querySelector('b'); cancelAnimationFrame(g._raf); g._value = 0; g.textContent = 'Out'; }
      else DM.number(get('grid').querySelector('b'), l.grid, kw);
      say('solar', l.kwh + ' kWh today');
      say('house', 'in use now');
      say('grid', l.volts + ' V');
      say('battery', (l.batt < 0 ? 'giving ' : 'storing ') + kw(l.batt));
      get('battery').querySelector('.fl-soc i').style.transform = 'scaleX(' + l.soc / 100 + ')';
      wire('solar', l.pv, false, 'solar');
      wire('house', l.load, true, 'house');
      wire('battery', l.batt, l.batt > 0, l.batt < 0 ? 'watch' : 'ok');
      wire('grid', gridOut ? 0 : l.grid, false, gridOut ? 'act' : 'ok');
      draw();
    };
  };
})();
