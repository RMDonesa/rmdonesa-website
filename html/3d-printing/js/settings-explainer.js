/* Infill + layer height explainer: the two slicer settings that move grams and hours the most.
   Numbers are relative to a 20% infill / 0.20 mm baseline, not a price list.
   Mount: <div class="viz" id="settings-viz"></div> */
(function () {
  'use strict';
  var root = document.getElementById('settings-viz');
  if (!root || !window.PF) return;

  var INFILLS = [10, 20, 40, 100], LAYERS = [0.12, 0.2, 0.28];
  var infill = 20, layer = 0.2;
  var S = 140; // square cross-section size

  root.innerHTML =
    '<div class="set-grid">' +
    '<div><div class="viz-head"><span class="viz-label">Infill · inside the part</span>' +
    '<div class="seg" role="group" aria-label="Infill">' +
    INFILLS.map(function (v) { return '<button data-i="' + v + '" aria-pressed="' + (v === infill) + '">' + v + '%</button>'; }).join('') +
    '</div></div><svg viewBox="0 0 ' + S + ' ' + S + '" class="set-svg" aria-label="Cross-section of a printed part showing the infill pattern">' +
    '<defs><clipPath id="se-in"><rect x="8" y="8" width="' + (S - 16) + '" height="' + (S - 16) + '" rx="3"/></clipPath></defs>' +
    '<g clip-path="url(#se-in)" id="se-grid"></g>' +
    '<rect x="4" y="4" width="' + (S - 8) + '" height="' + (S - 8) + '" rx="5" fill="none" stroke="#38bdf8" stroke-width="8"/>' +
    '</svg></div>' +
    '<div><div class="viz-head"><span class="viz-label">Layer height · side view</span>' +
    '<div class="seg" role="group" aria-label="Layer height">' +
    LAYERS.map(function (v) { return '<button data-l="' + v + '" aria-pressed="' + (v === layer) + '">' + v.toFixed(2) + '</button>'; }).join('') +
    '</div></div><svg viewBox="0 0 ' + S + ' ' + S + '" class="set-svg" aria-label="Side view of a curved surface showing visible layer steps">' +
    '<g id="se-layers"></g></svg></div></div>' +
    '<div class="readouts">' +
    '<div class="readout"><span>Weight vs 20%</span><b id="se-w">1.00×</b></div>' +
    '<div class="readout"><span>Time vs 0.20 mm</span><b id="se-t">1.00×</b></div>' +
    '<div class="readout"><span>Good for</span><b id="se-use">most parts</b></div></div>' +
    '<p class="viz-note">Pricing is grams plus machine hours, so these two settings move a quote more than anything else. ' +
    'Ratios are rough, for a mid-size part with 3 walls.</p>';

  var $ = function (id) { return document.getElementById(id); };

  function drawGrid() {
    var g = '', spacing = Math.max(4, 44 / Math.sqrt(infill / 10)), solid = infill >= 100;
    if (solid) {
      for (var y = -44; y < S; y += 3) g += '<line x1="0" x2="' + S + '" y1="' + y + '" y2="' + (y + 40) + '" stroke="#164e6c" stroke-width="2.4"/>';
    } else {
      for (var d = -S; d < S * 2; d += spacing) {
        g += '<line x1="' + d + '" y1="0" x2="' + (d + S) + '" y2="' + S + '" stroke="#38bdf8" stroke-width="1.3" opacity=".75"/>';
        g += '<line x1="' + d + '" y1="' + S + '" x2="' + (d + S) + '" y2="0" stroke="#38bdf8" stroke-width="1.3" opacity=".75"/>';
      }
    }
    $('se-grid').innerHTML = g;
  }

  function drawLayers() {
    // quarter-dome profile: higher layers show bigger steps
    var g = '', step = layer * 40, base = S - 10, r = S - 26;
    for (var y = base; y > base - r; y -= step) {
      var h = base - y, w = Math.sqrt(Math.max(0, r * r - h * h));
      g += '<rect x="10" y="' + (y - step).toFixed(2) + '" width="' + w.toFixed(1) + '" height="' + (step - 0.6).toFixed(2) + '" rx="' + Math.min(2, step / 2) + '" fill="#0e3a52" stroke="#38bdf8" stroke-width=".6"/>';
    }
    g += '<path d="M10,' + (base - r) + ' A' + r + ',' + r + ' 0 0 1 ' + (10 + r) + ',' + base + '" fill="none" stroke="#f8fafc" stroke-dasharray="2 3" opacity=".45"/>';
    g += '<rect x="4" y="' + base + '" width="' + (S - 8) + '" height="4" fill="#1e293b"/>';
    $('se-layers').innerHTML = g;
  }

  function stats() {
    var weight = (0.45 + 0.55 * infill / 100) / (0.45 + 0.55 * 0.2);
    var time = (0.2 / layer) * (0.7 + 0.3 * (0.45 + 0.55 * infill / 100) / 0.56);
    $('se-w').textContent = weight.toFixed(2) + '×';
    $('se-t').textContent = time.toFixed(2) + '×';
    var use = infill >= 100 ? 'small high-load bits' : infill >= 40 ? 'brackets, mounts' :
      layer <= 0.12 ? 'tags, figures' : infill <= 10 ? 'display models' : 'most parts';
    $('se-use').textContent = use;
  }

  root.querySelectorAll('[data-i]').forEach(function (b) {
    b.addEventListener('click', function () {
      infill = +b.dataset.i;
      root.querySelectorAll('[data-i]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      drawGrid(); stats();
    });
  });
  root.querySelectorAll('[data-l]').forEach(function (b) {
    b.addEventListener('click', function () {
      layer = +b.dataset.l;
      root.querySelectorAll('[data-l]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      drawLayers(); stats();
    });
  });
  drawGrid(); drawLayers(); stats();
})();
