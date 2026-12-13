/* Solar tab demo, part 2: a small SVG line chart with a crosshair readout (mouse, touch and arrow keys).
   SolarDemoChart(host, { points, min, max, ticks, unit, series, ref, label, describe }) draws into host.
   series: [{ get, color, dash, dots }]. get(point) may return null: the line skips that day. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', H = 168, TOP = 8, BOTTOM = 146, LEFT = 44, RIGHT = 12;

  function node(tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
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

    o.series.forEach(function (line) {
      var d = '';
      pts.forEach(function (p, i) {
        var v = line.get(p);
        if (v === null) return;
        var cy = y(Math.max(o.min, Math.min(o.max, v)));
        d += (d ? 'L' : 'M') + x(i).toFixed(1) + ',' + cy.toFixed(1);
        if (line.dots && pts.length <= 100) svg.append(node('circle', { cx: x(i), cy: cy, r: 2.5, fill: line.color }));
      });
      svg.append(node('path', { d: d, fill: 'none', stroke: line.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-dasharray': line.dash || 'none' }));
    });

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
