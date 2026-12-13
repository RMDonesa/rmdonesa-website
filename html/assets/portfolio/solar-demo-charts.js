/* Solar tab demo, part 2: a small SVG line chart with a crosshair readout (mouse, touch and arrow keys).
   SolarDemoChart(host, { points, min, max, ticks, unit, series, ref, label, describe }) draws into host.
   series: [{ get, color, dash, dots, area }]. get(point) may return null: the line skips that day.
   Drawing again with the same number of points bends the old line into the new one. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', H = 168, TOP = 8, BOTTOM = 146, LEFT = 44, RIGHT = 12;

  function node(tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }
  var reduced = !!(window.PF && window.PF.reduced);

  // Keep values inside the chart and fill skipped days on a straight line, so any two charts can blend.
  function level(values, min, max) {
    var known = [];
    values.forEach(function (v, i) { if (v !== null) known.push(i); });
    return values.map(function (v, i) {
      if (v === null) {
        var a = known.filter(function (k) { return k < i; }).pop(), b = known.filter(function (k) { return k > i; })[0];
        v = a === undefined ? (b === undefined ? min : values[b]) : b === undefined ? values[a]
          : values[a] + (values[b] - values[a]) * (i - a) / (b - a);
      }
      return Math.max(min, Math.min(max, v));
    });
  }
  function agoText(d) { return d === 0 ? 'today' : d + ' d ago'; }

  window.SolarDemoChart = function (host, o) {
    var pts = o.points, W = Math.max(260, host.clientWidth), svg = node('svg', { viewBox: '0 0 ' + W + ' ' + H, 'aria-hidden': 'true' });
    var x = function (i) { return LEFT + i / (pts.length - 1) * (W - LEFT - RIGHT); };
    var y = function (v) { return BOTTOM - (v - o.min) / (o.max - o.min) * (BOTTOM - TOP); };

    o.ticks.forEach(function (t) {
      svg.append(node('line', { x1: LEFT, x2: W - RIGHT, y1: y(t), y2: y(t), stroke: 'var(--border)' }),
        node('text', { 'class': 'svg-sub', x: LEFT - 6, y: y(t) + 3, 'text-anchor': 'end' }, t + (o.unit === '%' ? '%' : '')));
    });
    var steps = W > 480 ? 4 : 2;
    for (var s = 0; s <= steps; s++) {
      var at = Math.round(s / steps * (pts.length - 1));
      svg.append(node('text', { 'class': 'svg-sub', x: x(at), y: H - 4, 'text-anchor': s === 0 ? 'start' : s === steps ? 'end' : 'middle' }, agoText(pts[at].ago)));
    }
    pts.forEach(function (p, i) {
      if (p.cleaned) svg.append(node('line', { x1: x(i), x2: x(i), y1: TOP, y2: BOTTOM, stroke: 'var(--ok)', 'stroke-width': 1.5 }));
    });
    if (o.ref !== undefined) svg.append(node('line', { x1: LEFT, x2: W - RIGHT, y1: y(o.ref), y2: y(o.ref), stroke: 'var(--fault)', 'stroke-dasharray': '5 4' }));

    var lines = o.series.map(function (line) {
      var target = level(pts.map(line.get), o.min, o.max), on = pts.map(function (p) { return line.get(p) !== null; });
      var area = line.area && node('path', { fill: line.color, opacity: 0.09 });
      var path = node('path', { fill: 'none', stroke: line.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-dasharray': line.dash || 'none' });
      var dots = line.dots && pts.length <= 100 ? pts.map(function (p, i) { return on[i] ? node('circle', { cx: x(i), r: 2.5, fill: line.color }) : null; }) : [];
      if (area) svg.append(area);
      svg.append(path);
      dots.forEach(function (c) { if (c) svg.append(c); });
      return { target: target, draw: function (values) {
        var d = '', first = null, last = 0;
        values.forEach(function (v, i) {
          if (dots[i]) dots[i].setAttribute('cy', y(v));
          if (!on[i]) return;
          if (first === null) first = i;
          last = i;
          d += (d ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1);
        });
        path.setAttribute('d', d);
        if (area && d) area.setAttribute('d', d + 'L' + x(last) + ',' + BOTTOM + 'L' + x(first) + ',' + BOTTOM + 'Z');
      } };
    });
    var old = host._shown, same = old && old.length === lines.length && old[0].length === pts.length, t0 = performance.now();
    cancelAnimationFrame(host._raf);
    function frame(p) {
      host._shown = lines.map(function (l, k) {
        var now = p >= 1 ? l.target : l.target.map(function (v, i) { return old[k][i] + (v - old[k][i]) * p; });
        l.draw(now);
        return now;
      });
    }
    function tick(now) {
      var p = Math.min(1, Math.max(0, (now - t0) / 420));
      frame(1 - Math.pow(1 - p, 3));
      if (p < 1) host._raf = requestAnimationFrame(tick);
    }
    if (same && !reduced) tick(t0); else frame(1);

    var cursor = node('line', { y1: TOP, y2: BOTTOM, stroke: 'var(--text)', opacity: 0 });
    svg.append(cursor);
    var tip = document.createElement('div'), index = pts.length - 1;
    tip.className = 'sd-tip';
    tip.hidden = true;

    function show(i) {
      index = Math.max(0, Math.min(pts.length - 1, i));
      cursor.setAttribute('x1', x(index)); cursor.setAttribute('x2', x(index)); cursor.setAttribute('opacity', 0.6);
      tip.replaceChildren.apply(tip, o.describe(pts[index]).map(function (t, k) {
        var n = document.createElement(k ? 'span' : 'strong');
        n.textContent = t;
        return n;
      }));
      tip.hidden = false;
      tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, x(index) + (x(index) > W / 2 ? -tip.offsetWidth - 10 : 10))) + 'px';
    }
    function hide() { tip.hidden = true; cursor.setAttribute('opacity', 0); }

    host.replaceChildren(svg, tip);
    if (!old && !reduced) {                // first time: draw from left to right once it is on screen
      host.classList.add('is-waiting');
      window.PF.once(host, function () { host.classList.remove('is-waiting'); }, 0.3);
    }
    host.tabIndex = 0;
    host.setAttribute('role', 'group');
    host.setAttribute('aria-label', o.label + ' Use the left and right arrow keys to read each day.');
    tip.setAttribute('aria-live', 'polite');
    host.onpointermove = host.onpointerdown = function (e) {
      var px = e.clientX - host.getBoundingClientRect().left;
      show(Math.round((px - LEFT) / (W - LEFT - RIGHT) * (pts.length - 1)));
    };
    host.onpointerleave = host.onblur = hide;
    host.onkeydown = function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      show(tip.hidden ? index : index + (e.key === 'ArrowLeft' ? -1 : 1));
    };
  };
})();
