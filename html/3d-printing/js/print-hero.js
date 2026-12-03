/* Hero animation: a vented PETG enclosure printing layer by layer, nozzle tracing each layer.
   Mount: <div class="viz print-hero" id="print-hero"></div>. Needs /assets/portfolio/motion.js. */
(function () {
  'use strict';
  var root = document.getElementById('print-hero');
  if (!root || !window.PF) return;
  var PF = window.PF;

  var PLATE = 206, TOP = 78, LAYERS = 160;
  // enclosure silhouette: mounting ears at the base, vent slots, a lid lip on top
  var body = 'M38,206 V194 H62 V92 H70 V78 H250 V92 H258 V194 H282 V206 Z';
  var holes = '<circle cx="50" cy="200" r="3"/><circle cx="270" cy="200" r="3"/>';
  var vents = '';
  for (var i = 0; i < 5; i++) vents += '<rect x="' + (104 + i * 24) + '" y="116" width="10" height="44" rx="3"/>';

  root.innerHTML =
    '<div class="viz-head"><span class="viz-label">On the plate now · demo</span>' +
    '<span class="viz-label" id="ph-mat">PETG · 0.20 mm</span></div>' +
    '<svg viewBox="0 0 320 236" role="img" aria-label="Animation of an electronics enclosure being 3D printed one layer at a time.">' +
    '<defs>' +
    '<pattern id="ph-lines" width="6" height="2.2" patternUnits="userSpaceOnUse">' +
    '<rect width="6" height="2.2" fill="#0e3a52"/><rect width="6" height="1" y="1.2" fill="#164e6c"/></pattern>' +
    '<clipPath id="ph-clip"><rect id="ph-clip-rect" x="0" y="' + PLATE + '" width="320" height="0"/></clipPath>' +
    '<mask id="ph-mask"><rect width="320" height="236" fill="#fff"/><g fill="#000">' + holes + vents + '</g></mask>' +
    '</defs>' +
    '<path d="' + body + '" fill="none" stroke="#1e293b" stroke-dasharray="3 4" mask="url(#ph-mask)"/>' +
    '<g clip-path="url(#ph-clip)" mask="url(#ph-mask)">' +
    '<path d="' + body + '" fill="url(#ph-lines)" stroke="#38bdf8" stroke-width="1.2"/></g>' +
    '<line id="ph-fresh" x1="0" x2="0" y1="0" y2="0" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/>' +
    '<rect x="14" y="' + PLATE + '" width="292" height="7" rx="2" fill="#1e293b"/>' +
    '<rect x="14" y="' + (PLATE + 7) + '" width="292" height="3" fill="#0f172a"/>' +
    '<g id="ph-nozzle"><rect x="-13" y="-34" width="26" height="22" rx="3" fill="#334155"/>' +
    '<rect x="-9" y="-28" width="18" height="3" fill="#1e293b"/>' +
    '<path d="M-6,-12 H6 L2,-3 H-2 Z" fill="#94a3b8"/><circle id="ph-tip" cy="-2" r="1.6" fill="var(--warn)"/></g>' +
    '<line x1="0" x2="320" y1="18" y2="18" stroke="#1e293b"/>' +
    '<rect id="ph-gantry" x="0" y="14" width="320" height="8" fill="#111827"/>' +
    '</svg>' +
    '<div class="readouts">' +
    '<div class="readout"><span>Layer</span><b id="ph-layer">0 / ' + LAYERS + '</b></div>' +
    '<div class="readout"><span>Height</span><b id="ph-height">0.0 mm</b></div>' +
    '<div class="readout"><span>Part</span><b>vented box</b></div></div>';

  var $ = function (id) { return document.getElementById(id); };
  var clip = $('ph-clip-rect'), nozzle = $('ph-nozzle'), fresh = $('ph-fresh');
  var gantry = $('ph-gantry');

  function extents(y) { // left/right edge of the part at height y
    if (y > 194) return [38, 282];
    if (y > 92) return [62, 258];
    return [70, 250];
  }

  var DURATION = 16000, HOLD = 1800, t0 = performance.now(), visible = false, raf = null;

  function frame(now) {
    raf = null;
    var t = (now - t0) % (DURATION + HOLD);
    var p = Math.min(1, t / DURATION);
    var h = (PLATE - TOP) * p, y = PLATE - h;
    clip.setAttribute('y', y); clip.setAttribute('height', h);
    var ex = extents(y + 0.5);
    var layer = Math.round(p * LAYERS);
    // nozzle sweeps across the layer; one sweep per layer
    var sweep = (p * LAYERS) % 1, dir = Math.floor(p * LAYERS) % 2;
    var nx = ex[0] + (ex[1] - ex[0]) * (dir ? 1 - sweep : sweep);
    if (p >= 1) nx = 300; // parks when done
    nozzle.setAttribute('transform', 'translate(' + nx.toFixed(1) + ',' + (p >= 1 ? TOP - 30 : y).toFixed(1) + ')');
    gantry.setAttribute('y', (p >= 1 ? TOP - 52 : y - 44).toFixed(1));
    fresh.setAttribute('x1', ex[0]); fresh.setAttribute('x2', p >= 1 ? ex[0] : nx);
    fresh.setAttribute('y1', y); fresh.setAttribute('y2', y);
    $('ph-layer').textContent = layer + ' / ' + LAYERS;
    $('ph-height').textContent = (layer * 0.2).toFixed(1) + ' mm';
    $('ph-layer').className = p >= 1 ? 'ok' : '';
    if (visible && !PF.reduced) raf = requestAnimationFrame(frame);
  }

  if (PF.reduced) { frame(t0 + DURATION * 0.62); return; }
  PF.onVisible(root, function (inView) {
    visible = inView;
    if (inView && !raf) raf = requestAnimationFrame(frame);
  }, { threshold: 0 });
})();
