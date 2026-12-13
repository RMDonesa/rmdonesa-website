// Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert');
const S = require('../html/assets/portfolio/solar-demo-model.js');

const check = (id) => S.health(S.create(id), id === 'brownout');

test('each scenario shows the status its button promises', () => {
  assert.equal(check('clean').badge, 'Optimal');
  assert.equal(check('dusty').badge, 'Cleaning Suggested');
  assert.equal(check('string').badge, 'Check String / Hardware');
  assert.equal(check('brownout').badge, 'Optimal');
});

test('a cloudy week lowers energy but never suggests cleaning', () => {
  const s = S.create('cloudy'), h = S.health(s);
  assert.equal(h.badge, 'Optimal');
  const avg = (a) => a.reduce((t, d) => t + d.kwh, 0) / a.length;
  const days = S.trend(s, 14);
  assert.ok(avg(days.slice(7)) < avg(days.slice(0, 7)) * 0.5);
});

test('a weak string is not blamed on dirt', () => {
  const h = check('string');
  assert.ok(h.pct <= 90);
  assert.equal(h.cats[0][1], 'ok');
  assert.ok(h.usual - h.share >= 0.033);
});

test('logging a cleaning recalibrates, then shows the gain', () => {
  const s = S.create('dusty');
  S.logCleaning(s);
  assert.equal(S.health(s).badge, 'Insufficient Clear Data');
  assert.equal(S.effects(s).at(-1).gain, null);
  for (let i = 0; i < 7; i++) S.addDay(s);
  const gain = S.effects(s).at(-1).gain;
  assert.ok(gain >= 8 && gain <= 20, `gain ${gain}`);
  assert.equal(S.health(s).badge, 'Optimal');
  assert.ok(S.health(s).pct >= 98);
});

test('the sample history already holds a measured cleaning in every scenario', () => {
  for (const id of Object.keys(S.SCENARIOS)) {
    const e = S.effects(S.create(id));
    assert.equal(e.length, 2);
    assert.ok(e[1].gain > 5, `${id} gain ${e[1].gain}`);
  }
});

test('same scenario, same numbers; energy is never negative', () => {
  assert.deepEqual(S.trend(S.create('dusty'), 365), S.trend(S.create('dusty'), 365));
  for (const id of Object.keys(S.SCENARIOS)) assert.ok(S.create(id).rows.every((r) => r.kwh > 0 && r.kwh < 60));
});

test('live power adds up in every scenario, allowing for conversion losses', () => {
  for (const { live: l } of Object.values(S.SCENARIOS)) {
    const gap = l.pv + l.grid - l.batt - l.load;
    assert.ok(gap >= 0 && gap < 120, `gap ${gap}`);
  }
});

test('the oldest sample cleaning also shows a believable gain', () => {
  for (const id of Object.keys(S.SCENARIOS)) {
    const g = S.effects(S.create(id))[0].gain;
    assert.ok(g >= 5 && g <= 20, `${id} gain ${g}`);
  }
});
