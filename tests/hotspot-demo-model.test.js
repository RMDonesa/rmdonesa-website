const test = require('node:test');
const assert = require('node:assert');
const H = require('../html/assets/portfolio/hotspot-demo-model.js');
const sum = (rows) => rows.reduce((s, g) => s + g.got, 0);

test('no split ever uses more than the line has', () => {
  for (const fair of [true, false]) {
    assert.ok(sum(H.share(fair, false)) <= H.LINE + 0.01);
    assert.ok(sum(H.share(fair, true)) <= H.BACKUP + 0.01);
  }
});

test('without fair sharing the download starves the video call', () => {
  const rows = H.share(false, false);
  assert.strictEqual(rows[0].level, 'fault');
  assert.ok(rows[2].got > H.LINE * 0.8);
});

test('with fair sharing nobody but the download is held back', () => {
  assert.deepStrictEqual(H.share(true, false).map((g) => g.level), ['ok', 'ok', 'bulk', 'ok']);
});

test('on backup with fair sharing the call still works', () => {
  const rows = H.share(true, true);
  assert.strictEqual(rows[0].level, 'ok');
  assert.ok(rows.every((g) => g.level !== 'fault'));
});

test('voucher codes avoid look-alike characters and survive messy typing', () => {
  for (let i = 0; i < 200; i++) assert.match(H.makeCode(), /^[A-HJKMNP-Z2-9]{6}$/);
  assert.strictEqual(H.clean(' ab2-c3d '), 'AB2C3D');
});
