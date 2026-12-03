/* "Will it survive?" heat test + rough material comparison.
   Softening points are typical published values (PLA ~55°C glass transition, PETG ~75°C per this page).
   Mount: <div class="viz" id="materials-viz"></div> */
(function () {
  'use strict';
  var root = document.getElementById('materials-viz');
  if (!root || !window.PF) return;

  var MATS = [
    { key: 'PLA', soft: 55, color: '#f472b6', props: [3, 1, 1, 5, 2] },
    { key: 'PETG', soft: 75, color: '#38bdf8', props: [4, 4, 3, 3, 4] },
    { key: 'TPU', soft: null, color: '#a3e635', props: [3, 3, 5, 2, 3] }
  ];
  var PROPS = ['Toughness', 'Heat', 'Flex', 'Fine detail', 'Outdoor / UV'];
  var SPOTS = [
    { t: 26, label: 'Aircon room' },
    { t: 34, label: 'GenSan shade, noon' },
    { t: 60, label: 'Motorbike seat in sun' },
    { t: 72, label: 'Parked car dashboard' }
  ];
  var MAX = 90;

  var html = '<div class="mat-grid"><div>' +
    '<div class="viz-head"><span class="viz-label">Heat test · where will the part live?</span></div>' +
    '<div class="seg seg-wrap" role="group" aria-label="Where the part will live">';
  SPOTS.forEach(function (s, i) {
    html += '<button data-t="' + s.t + '" aria-pressed="' + (i === 2) + '">' + s.label + '</button>';
  });
  html += '</div><input class="viz-range" id="mt-range" type="range" min="20" max="' + MAX + '" value="60" aria-label="Temperature in °C">' +
    '<div class="thermo" aria-hidden="true">';
  MATS.filter(function (m) { return m.soft; }).forEach(function (m) {
    html += '<div class="thermo-row"><span>' + m.key + '</span><div class="thermo-bar">' +
      '<i class="thermo-safe" style="width:' + (m.soft / MAX * 100) + '%;background:' + m.color + '"></i>' +
      '<b class="thermo-mark" id="mt-mark-' + m.key + '"></b></div>' +
      '<em id="mt-v-' + m.key + '">ok</em></div>';
  });
  html += '</div><p class="mt-verdict" id="mt-verdict" aria-live="polite"></p></div>' +
    '<div><div class="viz-head"><span class="viz-label">Rough guide · not a datasheet</span>' +
    '<div class="seg" role="group" aria-label="Material">';
  MATS.forEach(function (m, i) { html += '<button data-m="' + i + '" aria-pressed="' + (i === 1) + '">' + m.key + '</button>'; });
  html += '</div></div><div class="props" id="mt-props">';
  PROPS.forEach(function (p, i) {
    html += '<div class="prop"><span>' + p + '</span><div class="pips" id="mt-p' + i + '">' +
      '<i></i><i></i><i></i><i></i><i></i></div></div>';
  });
  html += '</div><p class="viz-note" id="mt-note"></p></div></div>';
  root.innerHTML = html;

  var notes = [
    'Crisp and colourful. Great indoors, but it sags in a hot car. We use it for display pieces and as support material.',
    'What most of our functional parts are printed in. Survives the sun, takes a knock, and doesn\'t shatter when dropped.',
    'Rubbery. Bumpers, gaskets, drone skids, anything that should bend back instead of crack.'
  ];
  var range = document.getElementById('mt-range');
  var spotBtns = root.querySelectorAll('[data-t]');
  var matBtns = root.querySelectorAll('[data-m]');

  function heat() {
    var t = +range.value, fails = [];
    MATS.forEach(function (m) {
      if (!m.soft) return;
      var mark = document.getElementById('mt-mark-' + m.key);
      mark.style.left = (t / MAX * 100) + '%';
      var v = document.getElementById('mt-v-' + m.key);
      var bad = t >= m.soft, close = !bad && t >= m.soft - 8;
      v.textContent = bad ? 'warps' : close ? 'borderline' : 'ok';
      v.className = bad ? 'fault' : close ? 'warn' : 'ok';
      if (bad) fails.push(m.key);
    });
    spotBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.t === t)); });
    document.getElementById('mt-verdict').textContent = t + '°C — ' +
      (fails.length === 0 ? 'either material is fine here.' :
        fails.length === 1 ? 'PLA will soften. This is a PETG job.' :
          'too hot for both. Let\'s talk about placement or a different material.');
  }
  function mat(i) {
    MATS[i].props.forEach(function (v, k) {
      document.getElementById('mt-p' + k).querySelectorAll('i').forEach(function (pip, n) {
        pip.className = n < v ? 'on' : '';
        pip.style.background = n < v ? MATS[i].color : '';
        pip.style.transitionDelay = (n * 40) + 'ms';
      });
    });
    matBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.m === i)); });
    document.getElementById('mt-note').textContent = notes[i];
  }

  spotBtns.forEach(function (b) { b.addEventListener('click', function () { range.value = b.dataset.t; heat(); }); });
  matBtns.forEach(function (b) { b.addEventListener('click', function () { mat(+b.dataset.m); }); });
  range.addEventListener('input', heat);
  heat(); mat(1);
})();
