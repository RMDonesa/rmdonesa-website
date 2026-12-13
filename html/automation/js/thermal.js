/* Inverter cooling chart: one sunny day, with and without the fan logic.
   Fan thresholds (on 55°C, off 50°C, 10-min hold) match the controller; warn 60°C and critical 65°C are reference lines.
   The temperature curve itself is modelled, and the note under the chart says so.
   Mount: <div class="viz" id="thermal-viz"></div> */
(function () {
  'use strict';
  var root = document.getElementById('thermal-viz');
  if (!root || !window.PF) return;
  var PF = window.PF;

  var START = 6 * 60, END = 18 * 60, ON = 55, OFF = 50, HOLD = 10, WARN = 60, CRIT = 65;
  // wider canvas on desktop so labels stay a readable size
  var VW = root.clientWidth > 620 ? 600 : 330;
  var X0 = 34, X1 = VW - 8, Y0 = 12, Y1 = 172, TMIN = 25, TMAX = 70;

  // first-order thermal model: core temp chases a sun-driven target
  function simulate(fanLogic) {
    var T = 31, fan = false, onFor = 0, cool = 0, out = [];
    for (var m = START; m <= END; m++) {
      var h = m / 60;
      var target = 31 + 34 * Math.exp(-Math.pow((h - 13) / 2.6, 2));
      if (fanLogic) {
        if (!fan && T >= ON) { fan = true; onFor = 0; }
        else if (fan && onFor >= HOLD && T <= OFF) fan = false;
        if (fan) onFor++;
        cool += ((fan ? 22 : 0) - cool) / 6; // airflow takes a few minutes to bite
        target -= cool;
      }
      T += (target - T) / 20;
      out.push({ m: m, T: T, fan: fan });
    }
    return out;
  }
  var withFan = simulate(true), noFan = simulate(false);

  function x(m) { return X0 + (m - START) / (END - START) * (X1 - X0); }
  function y(t) { return Y1 - (t - TMIN) / (TMAX - TMIN) * (Y1 - Y0); }
  function line(data) {
    return data.map(function (p, i) { return (i ? 'L' : 'M') + x(p.m).toFixed(1) + ',' + y(p.T).toFixed(1); }).join('');
  }
  function bands(data) {
    var s = '', from = null;
    data.forEach(function (p, i) {
      if (p.fan && from === null) from = p.m;
      if ((!p.fan || i === data.length - 1) && from !== null) {
        s += '<rect x="' + x(from) + '" y="' + Y0 + '" width="' + (x(p.m) - x(from)) + '" height="' + (Y1 - Y0) + '" fill="rgba(56,189,248,0.08)"/>';
        from = null;
      }
    });
    return s;
  }
  function hline(t, label, color, dash) {
    return '<line x1="' + X0 + '" x2="' + X1 + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="' + color + '" stroke-width="1" ' +
      (dash ? 'stroke-dasharray="3 4"' : '') + ' opacity="0.7"/>' +
      '<text class="svg-sub" x="' + (X1 - 2) + '" y="' + (y(t) - 3) + '" text-anchor="end" fill="' + color + '">' + label + '</text>';
  }
  var ticks = '';
  for (var hr = 6; hr <= 18; hr += (VW > 400 ? 2 : 3)) {
    ticks += '<text class="svg-sub" x="' + x(hr * 60) + '" y="' + (Y1 + 16) + '" text-anchor="middle">' + (hr < 10 ? '0' : '') + hr + ':00</text>';
  }
  [30, 40, 50, 60, 70].forEach(function (t) {
    ticks += '<text class="svg-sub" x="' + (X0 - 6) + '" y="' + (y(t) + 3) + '" text-anchor="end">' + t + '°</text>';
  });

  root.innerHTML =
    '<div class="viz-head"><span class="viz-label">Inverter core temp · one sunny day</span>' +
    '<div class="seg" role="group" aria-label="Fan logic">' +
    '<button aria-pressed="true" data-fan="1">Fan logic on</button><button aria-pressed="false" data-fan="0">Off</button></div></div>' +
    '<svg viewBox="0 0 ' + VW + ' 194" role="img" aria-label="Chart of inverter temperature from 6am to 6pm. With the fan logic the peak stays near 55°C; without it the peak reaches the 65°C critical line.">' +
    '<g id="th-bands">' + bands(withFan) + '</g>' +
    hline(CRIT, 'critical 65°', 'var(--fault)') + hline(WARN, 'warn 60°', 'var(--warn)') +
    hline(ON, 'fan on 55°', 'var(--accent)', true) + hline(OFF, 'fan off 50°', '#64748b', true) +
    ticks +
    '<path id="th-nofan" d="' + line(noFan) + '" fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="4 4"/>' +
    '<path id="th-fan" d="' + line(withFan) + '" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<line id="th-cursor" y1="' + Y0 + '" y2="' + Y1 + '" stroke="#e2e8f0" stroke-width="1" opacity="0.6"/>' +
    '<circle id="th-dot" r="4" fill="var(--accent)" stroke="#05080f" stroke-width="2"/>' +
    '</svg>' +
    '<label class="viz-label" for="th-range" style="display:block;margin-top:.5rem">Drag through the day</label>' +
    '<input class="viz-range" id="th-range" type="range" min="0" max="' + (END - START) + '" value="420">' +
    '<div class="readouts">' +
    '<div class="readout"><span>Time</span><b id="th-time">13:00</b></div>' +
    '<div class="readout"><span>Core temp</span><b id="th-temp">--</b></div>' +
    '<div class="readout"><span>Fan relay</span><b><i id="th-relay" style="font-style:normal">--</i> <svg id="th-spin" viewBox="0 0 24 24" aria-hidden="true" style="display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em"><path fill="currentColor" d="M12 10.5C9 8 9 3 12 2c3 1 3 6 0 8.5zM13.3 12.7c3.600-1.3 7.900 1.200 7.3 4.3-2.400 2.100-6.7-.4-7.3-4.3zM10.7 12.7c-.6 3.900-4.900 6.400-7.3 4.3-.6-3.100 3.7-5.600 7.3-4.3z"/></svg></b></div>' +
    '<div class="readout"><span>Alert</span><b id="th-alert">--</b></div></div>' +
    '<p class="viz-note"><b>Solid line:</b> with the fan logic. <b>Dashed:</b> same day, no fan. Shaded = fan running. ' +
    'The curve is modelled to show the behaviour; the thresholds and the 10-minute hold are the real controller settings.</p>';

  var range = document.getElementById('th-range');
  var fanOn = true;
  var $ = function (id) { return document.getElementById(id); };

  var spin = !PF.reduced && $('th-spin').animate ? $('th-spin').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 700, iterations: Infinity }) : null;
  if (spin) spin.pause();

  function render() {
    var data = fanOn ? withFan : noFan, p = data[+range.value];
    var hh = Math.floor(p.m / 60), mm = p.m % 60;
    $('th-time').textContent = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
    $('th-temp').textContent = p.T.toFixed(1) + '°C';
    $('th-temp').className = p.T >= CRIT ? 'fault' : p.T >= WARN ? 'warn' : '';
    $('th-relay').textContent = p.fan ? 'ON' : 'off';
    $('th-relay').className = p.fan ? 'ok' : '';
    $('th-spin').style.color = p.fan ? 'var(--ok)' : 'var(--border-strong)';
    if (spin) { if (p.fan) spin.play(); else spin.pause(); }
    var a = p.T >= CRIT ? 'siren + push' : p.T >= WARN ? 'warning push' : 'none';
    $('th-alert').textContent = a;
    $('th-alert').className = p.T >= CRIT ? 'fault' : p.T >= WARN ? 'warn' : 'ok';
    $('th-cursor').setAttribute('x1', x(p.m)); $('th-cursor').setAttribute('x2', x(p.m));
    $('th-dot').setAttribute('cx', x(p.m)); $('th-dot').setAttribute('cy', y(p.T));
    $('th-dot').setAttribute('fill', fanOn ? 'var(--accent)' : '#94a3b8');
  }

  root.querySelectorAll('.seg button').forEach(function (b) {
    b.addEventListener('click', function () {
      fanOn = b.dataset.fan === '1';
      root.querySelectorAll('.seg button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      $('th-fan').style.opacity = fanOn ? 1 : 0.25;
      $('th-nofan').style.opacity = fanOn ? 0.6 : 1;
      $('th-bands').style.opacity = fanOn ? 1 : 0;
      render();
    });
  });
  range.addEventListener('input', render);
  render();

  // play the morning once, up to the hottest hour; touching the slider takes over
  var playing = false;
  function play() {
    var t0 = performance.now(), end = +range.value;
    playing = true;
    (function tick(now) {
      if (!playing) return;
      var p = Math.min(1, Math.max(0, (now - t0) / 3200));
      range.value = Math.round(end * (1 - Math.pow(1 - p, 2)));
      render();
      if (p < 1) requestAnimationFrame(tick); else playing = false;
    })(t0);
  }
  ['pointerdown', 'keydown', 'input'].forEach(function (e) { range.addEventListener(e, function () { playing = false; }); });

  // draw-in once when scrolled into view
  var path = $('th-fan'), len = path.getTotalLength();
  if (!PF.reduced) {
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    PF.once(root, function () {
      play();
      path.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.22,1,.36,1)';
      path.style.strokeDashoffset = 0;
      setTimeout(function () { path.style.strokeDasharray = ''; }, 1700);
    }, 0.4);
  }
})();
