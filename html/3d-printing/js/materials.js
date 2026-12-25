/* "Will it survive?" heat test: why everything is printed in PETG. PLA is shown for comparison only.
   Softening points are typical published values (PLA ~55°C glass transition, PETG ~75°C per this page).
   Mount: <div class="viz" id="materials-viz"></div> */
(function () {
  'use strict';
  var root = document.getElementById('materials-viz');
  if (!root || !window.PF) return;

  var MATS = [
    { key: 'PLA', soft: 55, color: '#f472b6' },
    { key: 'PETG', soft: 75, color: '#38bdf8' }
  ];
  var PETG = { color: '#38bdf8', props: [4, 4, 3, 3, 4] };
  var PROPS = ['Toughness', 'Heat', 'Flex', 'Fine detail', 'Indoor / shade'];
  var SPOTS = [
    { t: 26, label: 'Aircon room' },
    { t: 34, label: 'GenSan shade, noon' },
    { t: 60, label: 'Motorbike seat in sun' },
    { t: 80, label: 'Parked car dashboard' }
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
  MATS.forEach(function (m) {
    html += '<div class="thermo-row"><span>' + m.key + '</span><div class="thermo-bar">' +
      '<i class="thermo-safe" style="width:' + (m.soft / MAX * 100) + '%;background:' + m.color + '"></i>' +
      '<b class="thermo-mark" id="mt-mark-' + m.key + '"></b></div>' +
      '<em id="mt-v-' + m.key + '">ok</em></div>';
  });
  html += '</div><p class="mt-verdict" id="mt-verdict" aria-live="polite"></p></div>' +
    '<div><div class="viz-head"><span class="viz-label">PETG · rough guide, not a datasheet</span></div>' +
    '<div class="props" id="mt-props">';
  PROPS.forEach(function (p, i) {
    html += '<div class="prop"><span>' + p + '</span><div class="pips" id="mt-p' + i + '">' +
      '<i></i><i></i><i></i><i></i><i></i></div></div>';
  });
  html += '</div><p class="viz-note">For indoors or in the shade. Takes a knock, and doesn\'t shatter when dropped.</p></div></div>';
  root.innerHTML = html;

  var range = document.getElementById('mt-range');
  var spotBtns = root.querySelectorAll('[data-t]');

  function heat() {
    var t = +range.value, fails = [];
    MATS.forEach(function (m) {
      var mark = document.getElementById('mt-mark-' + m.key);
      mark.style.left = (t / MAX * 100) + '%';
      var v = document.getElementById('mt-v-' + m.key);
      var bad = t >= m.soft, close = !bad && t >= m.soft - 8;
      v.textContent = bad ? 'warps' : close ? 'borderline' : 'ok';
      v.className = bad ? 'fault' : close ? 'warn' : 'ok';
      if (bad) fails.push(m.key);
    });
    spotBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.t === t)); });
    document.getElementById('mt-verdict').textContent = t + '°C: ' +
      (fails.length === 0 ? 'both plastics are fine here.' :
        fails.length === 1 ? 'common PLA softens. PETG holds, so that is what we print in.' :
          'too hot, also for PETG. Let\'s talk about a cooler spot.');
  }
  function props() {
    PETG.props.forEach(function (v, k) {
      document.getElementById('mt-p' + k).querySelectorAll('i').forEach(function (pip, n) {
        pip.className = n < v ? 'on' : '';
        pip.style.background = n < v ? PETG.color : '';
        pip.style.transitionDelay = (n * 40) + 'ms';
      });
    });
  }

  spotBtns.forEach(function (b) { b.addEventListener('click', function () { range.value = b.dataset.t; heat(); }); });
  range.addEventListener('input', heat);
  heat(); props();
})();
