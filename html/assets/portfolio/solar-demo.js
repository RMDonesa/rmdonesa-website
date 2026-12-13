/* Solar tab demo, part 3: the screen. Mount: <div id="solar-demo"></div>
   Load after demo-motion.js and the other solar-demo-*.js files. All data is sample data. */
(function () {
  'use strict';
  var root = document.getElementById('solar-demo');
  if (!root || !window.SolarDemo || !window.DemoMotion) return;
  var M = window.SolarDemo, DM = window.DemoMotion, WORD = { ok: 'OK', watch: 'Watch', act: 'Action', learning: 'Learning' };
  var HINT = {
    clean: 'A normal sunny day. The score compares clear-sky output with freshly cleaned panels.',
    dusty: 'Dirt has built up for months. Press “Log cleaning” and watch the output recover.',
    cloudy: 'Energy is down by half this week, but only clear skies count, so it does not tell you to clean.',
    string: 'One string is producing less. Cleaning would not fix it, so the advice is to check the wiring.',
    brownout: 'The grid is out and the battery is carrying the house. See the alert below, then restore the power.'
  };
  var AFTER = { log: 'One week later: the gain is measured and saved in the cleaning log.',
    restore: 'The grid is back. One message says so, and the brownout is saved under past alarms.' };
  var IDLE_LOG = 'Press “Log cleaning” and the score is measured again over the next clear days.';
  var state, live, gridOut, range = 90, timer = null, alerts;

  root.classList.add('dm-shell');
  root.innerHTML = DM.strip('Pick a situation to simulate',
      'These buttons are not part of the dashboard. Each one loads sample data so you can see how the dashboard reacts.',
      '<div class="sd-chips" role="group" aria-label="Choose a situation" data-sd="scenarios"></div><p class="sd-note" data-sd="hint" role="status"></p>') +
    '<div class="dm-frame" data-sd="frame"><div class="dm-head"><p class="dm-name">Solar dashboard</p><p class="dm-now">Sample data. Simulating: <b data-sd="now"></b></p></div>' +
    '<div data-sd="flow"></div>' +
    '<section aria-labelledby="sd-health"><h3 id="sd-health">Panel health</h3>' +
    '<div class="sd-status"><div class="sd-ring" data-sd="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="sd-arc" cx="50" cy="50" r="44" pathLength="100" data-sd="arc"/></svg>' +
    '<p class="sd-pct"><b data-sd="pct"></b><span>of clean</span></p></div>' +
    '<div role="status"><p class="sd-badge" data-sd="badge"></p><p class="sd-note" data-sd="advice"></p></div></div>' +
    '<dl class="sd-cats" data-sd="cats"></dl>' +
    '<div class="sd-balance"><p><span data-sd="m1"></span><span data-sd="m2"></span></p>' +
    '<div class="sd-bar" aria-hidden="true"><i data-sd="bar"></i><b data-sd="usual"></b></div><p class="sd-note" data-sd="usual-text"></p></div>' +
    '<div class="sd-chips" role="group" aria-label="Trend period" data-sd="ranges"></div>' +
    '<h4><span data-sd="kwh-title"></span><span class="sd-key"><i></i>Actual<i class="is-exp"></i>Expected for the weather</span></h4><div class="sd-plot" data-sd="kwh"></div>' +
    '<h4>Clear-sky output <span class="sd-key"><i></i>100% is clean<i class="is-ref"></i>Cleaning level<i class="is-clean"></i>Cleaned</span></h4><div class="sd-plot" data-sd="index"></div>' +
    '<p class="sd-note">Actual also drops below expected when the battery is full, because this system does not export to the grid. Those moments do not count against the panels.</p>' +
    '<div class="sd-row"><h4>Cleaning log</h4><button type="button" class="viz-btn" data-sd="log">Log cleaning</button></div>' +
    '<p class="sd-note" data-sd="progress" role="status"></p><ul class="sd-list" data-sd="events"></ul></section>' +
    '<section aria-labelledby="sd-alarms"><div class="sd-row"><h3 id="sd-alarms">Inverter alarms</h3><span class="sd-state" data-sd="alarm-state" role="status"></span></div>' +
    '<ul class="sd-list" data-sd="active"></ul><button type="button" class="viz-btn sd-sim" data-sd="restore">Demo: bring the grid back</button>' +
    '<details class="sd-past" data-sd="past-box"><summary data-sd="past-title"></summary><ul class="sd-list" data-sd="past"></ul></details>' +
    '<fieldset class="sd-apps"><legend>Send alerts to</legend><div class="sd-chips" data-sd="apps"></div></fieldset>' +
    '<div class="sd-preview" data-sd="preview" aria-live="polite"></div>' +
    '<button type="button" class="viz-btn" data-sd="test">Preview a test alert</button>' +
    '<p class="sd-note">Preview only: nothing is sent from this page. My own system uses Telegram, Pushover and a speaker. Yours can use the app you already check.</p></section>' +
    '<details class="sd-past"><summary>More readings</summary><div class="readouts" data-sd="more"></div></details></div>';

  var $ = function (name) { return root.querySelector('[data-sd="' + name + '"]'); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function fill(name, nodes) { var box = $(name); box.replaceChildren.apply(box, nodes); }
  function kw(w) { return Math.abs(w) >= 1000 ? (Math.abs(w) / 1000).toFixed(1) + ' kW' : Math.abs(Math.round(w)) + ' W'; }
  function ago(d) { return d === 0 ? 'Today' : d === 1 ? '1 day ago' : d + ' days ago'; }

  function choices(name, list, pick) {       // a row of buttons where one stays pressed
    var buttons = list.map(function (item) {
      var b = el('button', 'sd-chip', item[1]);
      b.type = 'button';
      b.onclick = function () { press(item[0]); pick(item[0]); };
      return b;
    });
    function press(value) { buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', String(list[i][0] === value)); }); }
    fill(name, buttons);
    return press;
  }

  // Every wording a spot can show, so it can keep room for the longest one.
  var all = Object.keys(M.SCENARIOS).map(function (id) { return M.health(M.create(id), id === 'brownout'); });
  var keep = function (name, texts) { return DM.stack($(name), texts); };
  var say = {
    hint: keep('hint', Object.keys(HINT).map(function (id) { return HINT[id]; }).concat(AFTER.log, AFTER.restore)),
    advice: keep('advice', all.map(function (h) { return h.advice; })),
    progress: keep('progress', [IDLE_LOG, progressText(0)])
  };
  var cats = all[0].cats.map(function (c, i) {
    var box = el('div'), dt = el('dt', '', c[0]), word = el('span'), dd = el('dd');
    dt.append(word);
    box.append(dt, dd);
    $('cats').append(box);
    return { dt: dt, word: word, say: DM.stack(dd, all.map(function (h) { return brief(h.cats[i], i); })) };
  });
  // The advice above already says what to do, so the first two rows only repeat the finding.
  function brief(c, i) { return i < 2 ? c[2].split('. ')[0].replace(/\.?$/, '.') : c[2]; }
  var setFlow = window.SolarDemoFlow($('flow')), logged = 0;
  function progressText(days) { return 'Recalibrating after cleaning: ' + days + ' of 5 clear days. Skipping ahead…'; }

  function renderLive() {
    var l = live;
    setFlow(l, gridOut);
    var m1 = l.pv * state.rows[state.rows.length - 1].share;
    fill('more', [['MPPT1', '388 V · ' + (m1 / 388).toFixed(1) + ' A'], ['MPPT2', '191 V · ' + ((l.pv - m1) / 191).toFixed(1) + ' A'],
      ['Battery bus', '53.1 V · ' + (l.batt / 53.1).toFixed(0) + ' A'], ['Grid frequency', gridOut ? '0.0 Hz' : '60.0 Hz'],
      ['Inverter', '51°C'], ['Battery temp', '34°C'], ['Mode', gridOut ? 'Backup' : 'On grid']].map(function (r) {
      var box = el('div', 'readout');
      box.append(el('span', '', r[0]), el('b', '', r[1]));
      return box;
    }));
  }

  function renderHealth() {
    var h = M.health(state, gridOut), one = Math.round(h.share * 100), usual = Math.round(h.usual * 100);
    if (h.pct === null) { cancelAnimationFrame($('pct')._raf); $('pct').textContent = '–'; }
    else DM.number($('pct'), h.pct, function (v) { return Math.round(v) + '%'; });
    $('arc').style.strokeDashoffset = 100 - (h.pct || 0);
    $('ring').dataset.level = h.level;
    $('badge').textContent = h.badge;
    $('badge').dataset.level = h.level;
    say.advice(h.advice);
    h.cats.forEach(function (c, i) {
      cats[i].dt.dataset.level = c[1];
      cats[i].word.textContent = WORD[c[1]];
      cats[i].say(brief(c, i));
    });
    $('m1').textContent = 'MPPT1 ' + one + '%';
    $('m2').textContent = 'MPPT2 ' + (100 - one) + '%';
    $('bar').style.width = one + '%';
    $('usual').style.left = usual + '%';
    $('usual-text').textContent = 'The line marks the usual balance, ' + usual + '% on MPPT1.';
    say.progress(h.progress < 5 ? progressText(h.progress) : IDLE_LOG);
    fill('events', M.effects(state).reverse().map(function (e, i) {
      var li = el('li', i === 0 && state.cleanings.length > logged ? 'is-new' : '');
      li.dataset.level = e.gain === null ? 'learning' : 'ok';
      li.append(el('strong', '', ago(state.rows.length - 1 - e.day)),
        el('span', '', e.gain === null ? 'Measuring: ' + e.clearAfter + ' of 5 clear days' : 'Output ' + (e.gain < 0 ? 'down ' : 'up ') + Math.abs(e.gain) + '% after cleaning'),
        el('span', '', e.note));
      return li;
    }));
    logged = state.cleanings.length;
  }

  function weekly(days) {       // a year of daily points is too dense to read
    var out = [];
    for (var i = days.length % 7; i < days.length; i += 7) {
      var w = days.slice(i, i + 7), avg = function (k) { return w.reduce(function (t, d) { return t + d[k]; }, 0) / 7; };
      out.push({ ago: w[6].ago, week: true, kwh: avg('kwh'), expected: avg('expected'), held: 0, rain: 0, cleaned: w.some(function (d) { return d.cleaned; }) });
    }
    return out;
  }
  function facts(p) { return [p.held >= 30 ? 'Battery full for ' + (p.held / 60).toFixed(1) + ' h' : '', p.rain ? 'Rain: ' + p.rain + ' mm' : '', p.cleaned ? 'Panels cleaned' : ''].filter(Boolean); }

  function renderCharts() {
    var days = M.trend(state, range), sun = '#facc15';
    $('kwh-title').textContent = range > 100 ? 'Daily energy, kWh (weekly average)' : 'Daily energy, kWh';
    window.SolarDemoChart($('kwh'), { points: range > 100 ? weekly(days) : days, min: 0, max: 50, ticks: [0, 25, 50], unit: 'kWh',
      label: 'Actual and expected energy per day, last ' + range + ' days.',
      series: [{ get: function (p) { return p.expected; }, color: 'var(--text-muted)', dash: '5 4' }, { get: function (p) { return p.kwh; }, color: sun, area: true }],
      describe: function (p) { return [p.week ? 'Week ending ' + ago(p.ago).toLowerCase() : ago(p.ago), 'Actual ' + p.kwh.toFixed(1) + ' kWh', 'Expected ' + p.expected.toFixed(1) + ' kWh'].concat(facts(p)); } });
    window.SolarDemoChart($('index'), { points: days, min: 75, max: 105, ticks: [80, 90, 100], unit: '%', ref: 90,
      label: 'Clear-sky output as a percentage of clean panels, last ' + range + ' days.',
      series: [{ get: function (p) { return p.pct; }, color: sun, dots: true }],
      describe: function (p) { return [ago(p.ago), p.pct === null ? 'Cloudy, not counted' : p.pct.toFixed(0) + '% of clean'].concat(facts(p)); } });
  }

  function render() { renderLive(); renderHealth(); renderCharts(); }
  function stop() { clearInterval(timer); timer = null; $('log').disabled = false; }

  function choose(id) {
    stop();
    state = M.create(id);
    live = Object.assign({}, M.SCENARIOS[id].live);
    gridOut = id === 'brownout';
    logged = state.cleanings.length;
    say.hint(HINT[id]);
    $('now').textContent = M.SCENARIOS[id].label;
    DM.sweep($('frame'));
    alerts.set(id);
    render();
  }

  $('log').onclick = function () {
    var left = 7;
    M.logCleaning(state);
    $('log').disabled = true;
    render();
    timer = setInterval(function () {
      M.addDay(state);
      left -= 1;
      if (!left) {
        stop();
        if (state.id === 'dusty') live = Object.assign({}, live, { pv: 6790, kwh: 24.4, batt: 4260 });
        say.hint(AFTER.log);
      }
      render();
    }, DM.reduced ? 60 : 480);
  };

  alerts = window.SolarDemoAlerts(root, function () {
    gridOut = false;
    live = Object.assign({}, live, { grid: 20, volts: 231 });
    $('now').textContent = 'Grid restored';
    say.hint(AFTER.restore);
    render();
  });
  var pressScenario = choices('scenarios', Object.keys(M.SCENARIOS).map(function (id) { return [id, M.SCENARIOS[id].label]; }), choose);
  var pressRange = choices('ranges', [[30, '30 days'], [90, '90 days'], [365, '1 year']], function (d) { range = d; renderCharts(); });
  pressRange(range);
  pressScenario('dusty');
  choose('dusty');
  // Links from other pages end in #try-it. If the browser has not scrolled there after loading, jump to it.
  window.addEventListener('load', function () {
    setTimeout(function () { if (location.hash === '#try-it' && window.scrollY < 50) document.getElementById('try-it').scrollIntoView({ behavior: 'instant' }); }, 300);
  });
  var width = root.clientWidth;
  window.addEventListener('resize', function () { if (root.clientWidth !== width) { width = root.clientWidth; renderCharts(); } });
})();
