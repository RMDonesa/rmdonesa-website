/* Solar day replay: one real day of 5-minute readings from my GoodWe system (Orange Pi log).
   Data: /assets/portfolio/data/solar-day.json (exported from solar_data.csv, nothing else).
   Fan state and alerts are worked out in the browser from those readings with the live rules:
   fan on at 55°C, off at 50°C, 10-minute minimum run. Alert thresholds are simplified.
   Mount: <div class="viz" id="solar-replay"></div>  (needs motion.css; PF from motion.js is optional) */
(function () {
  'use strict';
  var root = document.getElementById('solar-replay');
  if (!root) return;
  var SRC = '/assets/portfolio/data/solar-day.json';
  var FAN_ON = 55, FAN_OFF = 50, HOLD = 10, HI_DISCHARGE = -2000, PEAK_SUN = 7000;
  var reduced = !!(window.PF && window.PF.reduced);
  var $ = function (id) { return document.getElementById(id); };

  function kw(w) { return Math.abs(w) >= 1000 ? (w / 1000).toFixed(1) + ' kW' : Math.round(w) + ' W'; }
  function fmtDate(d) { var p = d.split('-'); return +p[2] + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+p[1] - 1] + ' ' + p[0]; }

  function showLoading() { root.innerHTML = '<p class="viz-label" role="status">Loading the recorded day…</p>'; }
  function showError() {
    root.innerHTML = '<p class="viz-label" role="alert" style="color:var(--fault)">Couldn\'t load the recorded day.</p>' +
      '<button type="button" class="viz-btn" id="sr-retry">Try again</button>';
    $('sr-retry').addEventListener('click', load);
  }

  // turn raw rows into points with fan state and the alerts the rules would raise
  function prepare(d) {
    var pts = [], fan = false, onFor = 0, full = false, peak = false, dis = false, solar = false;
    d.rows.forEach(function (r) {
      var p = { t: r[0], m: +r[0].slice(0, 2) * 60 + +r[0].slice(3), pv: r[1] || 0, soc: r[2], batt: r[3] || 0,
        grid: r[4] || 0, load: r[5] || 0, gen: r[6] || 0, temp: r[7], ev: [] };
      if (p.temp != null) {
        if (!fan && p.temp >= FAN_ON) { fan = true; onFor = 0; p.ev.push(['info', 'Inverter at ' + p.temp + '°C: fan ON over LAN']); }
        else if (fan && onFor >= HOLD && p.temp <= FAN_OFF) { fan = false; p.ev.push(['ok', 'Inverter back to ' + p.temp + '°C: fan off']); }
        if (fan) onFor += d.interval_min;
      }
      p.fan = fan;
      if (!solar && p.pv > 50) { solar = true; p.ev.push(['ok', 'Solar producing']); }
      if (!peak && p.pv >= PEAK_SUN) { peak = true; p.ev.push(['info', 'Peak sun: ' + kw(p.pv)]); }
      if (!full && p.soc >= 100) { full = true; p.ev.push(['ok', 'Battery full']); }
      if (p.batt <= HI_DISCHARGE && !dis) { dis = true; p.ev.push(['warn', 'High battery discharge: ' + kw(-p.batt)]); }
      if (p.batt > HI_DISCHARGE + 500) dis = false;
      pts.push(p);
    });
    return pts;
  }

  function build(d) {
    var pts = prepare(d), N = pts.length;
    var VW = root.clientWidth > 620 ? 600 : 330, X0 = 34, X1 = VW - 30, Y0 = 10, Y1 = 150;
    var PMAX = Math.ceil(Math.max.apply(null, pts.map(function (p) { return Math.max(p.pv, p.load); })) / 1000) * 1000;
    var x = function (m) { return X0 + m / 1440 * (X1 - X0); };
    var yw = function (w) { return Y1 - w / PMAX * (Y1 - Y0); };
    var ys = function (s) { return Y1 - s / 100 * (Y1 - Y0); };
    var path = function (f) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + x(p.m).toFixed(1) + ',' + f(p).toFixed(1); }).join(''); };
    var bands = '', from = null;
    pts.forEach(function (p, i) {
      if (p.fan && from === null) from = p.m;
      if ((!p.fan || i === N - 1) && from !== null) { bands += '<rect x="' + x(from) + '" y="' + Y0 + '" width="' + Math.max(2, x(p.m) - x(from)) + '" height="' + (Y1 - Y0) + '" fill="rgba(56,189,248,0.10)"/>'; from = null; }
    });
    var ticks = '';
    for (var h = 0; h <= 24; h += (VW > 400 ? 3 : 6)) ticks += '<text class="svg-sub" x="' + x(h * 60) + '" y="' + (Y1 + 15) + '" text-anchor="middle">' + (h < 10 ? '0' : '') + h + ':00</text>';
    ticks += '<text class="svg-sub" x="' + (X0 - 5) + '" y="' + (Y0 + 4) + '" text-anchor="end">' + PMAX / 1000 + 'kW</text>' +
      '<text class="svg-sub" x="' + (X0 - 5) + '" y="' + Y1 + '" text-anchor="end">0</text>' +
      '<text class="svg-sub" x="' + (X1 + 4) + '" y="' + (Y0 + 4) + '" fill="var(--ok)">100%</text>';

    root.innerHTML =
      '<div class="viz-head"><span class="viz-label">Replay · ' + fmtDate(d.date) + ' · recorded, not live</span>' +
      '<div class="seg" role="group" aria-label="Playback"><button type="button" id="sr-play" aria-pressed="false">Play day</button>' +
      '<button type="button" id="sr-reset" aria-pressed="false">Reset</button></div></div>' +
      '<svg viewBox="0 0 ' + VW + ' 172" role="img" aria-label="Solar power, house load and battery charge across ' + fmtDate(d.date) + '. Shaded areas show when the inverter fan rule was on.">' +
      bands + ticks +
      '<path d="' + path(function (p) { return yw(p.pv); }) + 'L' + x(pts[N - 1].m) + ',' + Y1 + 'L' + x(pts[0].m) + ',' + Y1 + 'Z" fill="rgba(250,204,21,0.16)" stroke="#facc15" stroke-width="1.6"/>' +
      '<path d="' + path(function (p) { return yw(p.load); }) + '" fill="none" stroke="#e2e8f0" stroke-width="1.3" opacity="0.8"/>' +
      '<path d="' + path(function (p) { return ys(p.soc); }) + '" fill="none" stroke="var(--ok)" stroke-width="1.8" stroke-dasharray="5 3"/>' +
      '<line id="sr-cursor" y1="' + Y0 + '" y2="' + Y1 + '" stroke="#e2e8f0" stroke-width="1" opacity="0.6"/></svg>' +
      '<p class="viz-note" style="margin-top:.2rem"><b style="color:#facc15">Solar</b> · <b>House load</b> · <b style="color:var(--ok)">Battery %</b> (dashed) · shaded = inverter fan on</p>' +
      '<label class="viz-label" for="sr-range" style="display:block;margin-top:.5rem">Drag through the day</label>' +
      '<input class="viz-range" id="sr-range" type="range" min="0" max="' + (N - 1) + '" value="' + (N >> 1) + '">' +
      '<div class="readouts" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' +
      '<div class="readout"><span>Time</span><b id="sr-time">--</b></div>' +
      '<div class="readout"><span>Solar</span><b id="sr-pv">--</b></div>' +
      '<div class="readout"><span>Battery</span><b id="sr-batt">--</b></div>' +
      '<div class="readout"><span>House load</span><b id="sr-load">--</b></div>' +
      '<div class="readout"><span>Grid</span><b id="sr-grid">--</b></div>' +
      '<div class="readout"><span>Inverter</span><b id="sr-temp">--</b></div></div>' +
      '<div class="evlog" id="sr-log" aria-live="polite"></div>' +
      '<p class="viz-note"><b>Real data:</b> 5-minute readings my Orange Pi logged from a GoodWe hybrid inverter on ' + fmtDate(d.date) +
      '. The fan and alert events are worked out from those readings using my live rules (fan on at 55°C, off at 50°C). ' +
      'Solar, battery, grid and load are available from most inverter brands; inverter temperature depends on the brand.</p>';

    var range = $('sr-range'), timer = null;
    function render() {
      var i = +range.value, p = pts[i];
      $('sr-time').textContent = p.t;
      $('sr-pv').textContent = kw(p.pv);
      $('sr-batt').textContent = p.soc + '% ' + (p.batt > 30 ? '▲ ' + kw(p.batt) : p.batt < -30 ? '▼ ' + kw(-p.batt) : 'idle');
      $('sr-batt').className = p.soc < 30 ? 'warn' : p.batt > 30 ? 'ok' : '';
      $('sr-load').textContent = kw(p.load);
      $('sr-grid').textContent = kw(p.grid);
      $('sr-temp').textContent = (p.temp != null ? p.temp + '°C' : '--') + (p.fan ? ' · fan' : '');
      $('sr-temp').className = p.temp >= FAN_ON ? 'warn' : p.fan ? 'ok' : '';
      $('sr-cursor').setAttribute('x1', x(p.m)); $('sr-cursor').setAttribute('x2', x(p.m));
      var lines = [];
      for (var k = 0; k <= i; k++) pts[k].ev.forEach(function (e) { lines.push('<div class="' + e[0] + '"><span class="t">' + pts[k].t + '</span>' + e[1] + '</div>'); });
      $('sr-log').innerHTML = lines.slice(-5).join('') || '<div><span class="t">' + p.t + '</span>No events yet</div>';
    }
    function stop() { clearInterval(timer); timer = null; $('sr-play').textContent = 'Play day'; $('sr-play').setAttribute('aria-pressed', 'false'); }
    function play() {
      if (timer) return stop();
      if (+range.value >= N - 1) range.value = 0;
      $('sr-play').textContent = 'Pause'; $('sr-play').setAttribute('aria-pressed', 'true');
      timer = setInterval(function () {
        if (+range.value >= N - 1) return stop();
        range.value = +range.value + 1; render();
      }, reduced ? 250 : 90);
    }
    $('sr-play').addEventListener('click', play);
    $('sr-reset').addEventListener('click', function () { stop(); range.value = 0; render(); });
    range.addEventListener('input', function () { stop(); render(); });
    render();
  }

  function load() {
    showLoading();
    fetch(SRC, { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { if (!d.rows || !d.rows.length) throw new Error('empty'); build(d); })
      .catch(showError);
  }
  load();
})();
