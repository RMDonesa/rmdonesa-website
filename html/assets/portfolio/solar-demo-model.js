/* Solar tab demo, part 1: sample days and the health rules. No DOM here, so node can test it.
   The rules are ported from the dashboard's solar_advisor.py (same thresholds). Every number is made up
   by a seeded generator. Days are positions in state.rows; the last row is "today".
   Used by solar-demo.js. Tests: tests/solar-demo-model.test.js */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SolarDemo = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var RECENT = 14, MIN_CLEAR = 4, DROP = 10, BASE_DAYS = 5, SHIFT = 0.10, SHIFT_DAYS = 3;
  var YEAR = 365, DIRT_PER_DAY = 0.0008, USUAL_SHARE = 0.67;

  // ago: days since the last cleaning. live: what the power line shows. status: readings the demo does not calculate.
  var SCENARIOS = {
    clean: { label: 'Clean panels', ago: 20, seed: 11,
      live: { pv: 6840, kwh: 24.6, soc: 78, batt: 4310, load: 2490, grid: 20, volts: 231 } },
    dusty: { label: 'Dusty panels', ago: 172, seed: 23,
      live: { pv: 5870, kwh: 20.9, soc: 71, batt: 3360, load: 2470, grid: 18, volts: 230 } },
    cloudy: { label: 'Cloudy week', ago: 20, seed: 37,
      live: { pv: 1920, kwh: 8.3, soc: 54, batt: 130, load: 1760, grid: 24, volts: 229 } },
    string: { label: 'Weak string', ago: 24, seed: 41,
      live: { pv: 5610, kwh: 19.8, soc: 69, batt: 3080, load: 2490, grid: 21, volts: 231 } },
    brownout: { label: 'Brownout', ago: 20, seed: 11,
      live: { pv: 940, kwh: 31.2, soc: 86, batt: -1290, load: 2180, grid: 0, volts: 0 } }
  };

  function random(seed) {          // mulberry32: same seed, same days
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeDay(state, i, forceClear) {
    var r = state.rand, id = state.id, left = YEAR - 1 - i;      // left < 0: days added after "today"
    var clear = r() < 0.42, sun = 0.45 + r() * 0.42, noise = (r() - 0.5) * 0.024, rain = r(), full = r();
    if (id === 'cloudy' && left >= 0 && left < 7) { clear = false; sun = 0.24 + r() * 0.2; }
    else if (id === 'cloudy' && left >= 7 && left < 14) clear = true;
    else if (left >= 0 && left < 12 && left % 2 === 1) clear = true;
    if (forceClear) clear = true;
    var cleaned = state.cleanings.filter(function (c) { return c.day < i; }).pop();
    var dirt = DIRT_PER_DAY * (cleaned ? i - cleaned.day : Math.min(170, i + 120));
    var weak = id === 'string' && left < RECENT;
    var output = (1 - dirt) * (weak ? 0.83 : 1) * (1 + noise);
    var expected = (43 + 2.5 * Math.sin(i / 58)) * (clear ? 1 : sun);
    var held = clear && full < 0.4 ? Math.round(40 + full * 250) : 0;    // minutes the full battery held the panels back
    return {
      clear: clear ? output : null, expected: expected, kwh: expected * output * (1 - held / 900), held: held,
      rain: !clear && rain > 0.45 ? Math.round(rain * 22) : 0,
      share: (weak ? 0.595 : USUAL_SHARE) + (r() - 0.5) * 0.008
    };
  }

  function create(id) {
    var s = SCENARIOS[id], state = { id: id, rand: random(s.seed), rows: [], cleanings: [] };
    [{ ago: s.ago + 165, note: 'Hose rinse after the dry months' }, { ago: s.ago, note: 'Soft brush and water, early morning' }]
      .forEach(function (c) { state.cleanings.push({ day: YEAR - 1 - c.ago, note: c.note }); });
    for (var i = 0; i < YEAR; i++) state.rows.push(makeDay(state, i, false));
    return state;
  }

  function percentile(values, p) {
    var v = values.slice().sort(function (a, b) { return a - b; });
    return v[Math.floor(p * (v.length - 1))];
  }
  function clearBetween(rows, from, to) {        // clear-day outputs with from <= day < to
    return rows.slice(Math.max(0, from), Math.max(0, to)).map(function (r) { return r.clear; })
      .filter(function (c) { return c !== null; });
  }
  function afterCleaning(state, k) {
    var next = state.cleanings[k + 1];
    return clearBetween(state.rows, state.cleanings[k].day + 1, next ? next.day : state.rows.length).slice(0, BASE_DAYS);
  }

  // What "100% clean" means: the first 5 clear days after the newest cleaning that has them.
  function baseline(state) {
    for (var k = state.cleanings.length - 1; k >= 0; k--) {
      var after = afterCleaning(state, k);
      if (after.length === BASE_DAYS) return percentile(after, 0.75);
    }
    return percentile(clearBetween(state.rows, 0, state.rows.length), 0.9);
  }

  function effects(state) {
    return state.cleanings.map(function (c, k) {
      var before = clearBetween(state.rows, c.day - RECENT, c.day), after = afterCleaning(state, k);
      var ready = before.length >= MIN_CLEAR && after.length === BASE_DAYS;
      return { day: c.day, note: c.note, clearAfter: after.length,
        gain: ready ? Math.round((percentile(after, 0.75) / percentile(before, 0.75) - 1) * 1000) / 10 : null };
    });
  }

  function median(v) { return percentile(v, 0.5); }
  function stringCheck(state) {
    var shares = state.rows.map(function (r) { return r.share; }).slice(-60);
    var usual = median(shares.slice(0, -SHIFT_DAYS)), recent = shares.slice(-SHIFT_DAYS);
    var limit = SHIFT * Math.min(usual, 1 - usual);
    var moved = recent.every(function (x) { return Math.abs(x - usual) >= limit; });
    return { usual: usual, now: recent[SHIFT_DAYS - 1], moved: moved };
  }

  function pc(x) { return Math.round(x * 100) + '%'; }

  function health(state, gridOut) {
    var rows = state.rows, n = rows.length, last = state.cleanings[state.cleanings.length - 1];
    var recent = clearBetween(rows, Math.max(n - RECENT, last.day + 1), n);
    var base = baseline(state), strings = stringCheck(state), pct = null, drop = 0;
    if (recent.length >= MIN_CLEAR) { pct = Math.round(Math.min(1, percentile(recent, 0.75) / base) * 100); drop = 100 - pct; }
    var dirty = drop >= DROP && !strings.moved;
    var cleaning = pct === null
      ? ['learning', recent.length + ' of ' + MIN_CLEAR + ' clear days so far.']
      : dirty ? ['watch', 'Clear-sky output is ' + drop + '% below clean panels. Clean them early morning or late afternoon.']
      : strings.moved ? ['ok', 'Not judged by dirt while a string needs checking.']
      : ['ok', 'Clear-sky output is ' + pct + '% of clean panels.'];
    var string = strings.moved
      ? ['act', 'Balance between MPPT1 and MPPT2 moved from ' + pc(strings.usual) + ' to ' + pc(strings.now) +
          ' for 3 days. Check connectors, fuses, shading and panels on the weaker side.']
      : ['ok', 'Balance is normal for this system.'];
    var badge = strings.moved ? ['Check String / Hardware', 'act', string[1]]
      : dirty ? ['Cleaning Suggested', 'watch', cleaning[1]]
      : pct === null ? ['Insufficient Clear Data', 'learning', cleaning[1]]
      : ['Optimal', 'ok', 'Panels are performing normally. No cleaning needed.'];
    return {
      badge: badge[0], level: badge[1], advice: badge[2], pct: pct, share: strings.now, usual: strings.usual, base: base,
      progress: afterCleaning(state, state.cleanings.length - 1).length,
      cats: [['Panel cleaning'].concat(cleaning), ['Strings and DC wiring'].concat(string),
        ['Inverter and insulation', 'ok', 'No faults. Highest 51°C.'],
        ['Grid supply'].concat(gridOut ? ['watch', 'Grid power lost.'] : ['ok', 'Voltage and frequency in range.']),
        ['Battery', 'ok', 'Health 99%, highest 34°C.'],
        ['Long-term ageing', 'learning', 'Compares with last year once there is enough history.']]
    };
  }

  function logCleaning(state) { state.cleanings.push({ day: state.rows.length - 1, note: 'Logged by you in this demo' }); }
  function addDay(state) { state.rows.push(makeDay(state, state.rows.length, true)); }

  // Last `days` finished days for the charts, as a percentage of clean output.
  function trend(state, days) {
    var base = baseline(state), n = state.rows.length;
    return state.rows.slice(-days).map(function (r, k, all) {
      var day = n - all.length + k;
      return { day: day, ago: n - 1 - day, kwh: r.kwh, expected: r.expected * base, held: r.held, rain: r.rain,
        pct: r.clear === null ? null : r.clear / base * 100,
        cleaned: state.cleanings.some(function (c) { return c.day === day; }) };
    });
  }

  return { SCENARIOS: SCENARIOS, create: create, health: health, effects: effects, trend: trend,
    logCleaning: logCleaning, addDay: addDay };
});
