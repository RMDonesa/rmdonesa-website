/* Guest Wi-Fi demo model: sample places, voucher codes and bandwidth sharing. No network access.
   Tests: node --test tests/ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HotspotDemo = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Sample numbers only. "opens" is how many connections that activity uses at once.
  var LINE = 50, BACKUP = 15, CAP = 20, LITE_CAP = 4;
  var PLACES = {
    boarding: { label: 'Boarding house', portal: 'Sample Boarding House', unit: 'Room', plans: ['1 day', '7 days', '30 days'], pick: 2,
      note: 'One voucher per tenant. When the month ends, the voucher ends, so there is no shared password to change.' },
    hotel: { label: 'Hotel or inn', portal: 'Sample Inn', unit: 'Room', plans: ['1 night', '2 nights', '3 nights'], pick: 0,
      note: 'The front desk hands out a voucher at check-in. It stops working after checkout.' },
    cafe: { label: 'Cafe', portal: 'Sample Cafe', unit: 'Table', plans: ['1 hour', '3 hours', 'Whole day'], pick: 0,
      note: 'Print vouchers ahead and give one with each order, so tables free up and the line stays fast.' }
  };
  var GUESTS = [
    { id: 1, doing: 'Video call', want: 3, opens: 1 },
    { id: 2, doing: 'Watching a movie', want: 8, opens: 1 },
    { id: 3, doing: 'Huge download', want: 200, opens: 40 },
    { id: 4, doing: 'Browsing', want: 4, opens: 1 }
  ];

  // No look-alike characters (0/O, 1/I/L), so codes are easy to read from a printed slip.
  function makeCode(random) {
    var set = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', out = '';
    for (var i = 0; i < 6; i++) out += set[Math.floor((random || Math.random)() * set.length)];
    return out;
  }
  function clean(code) { return String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''); }

  /* Split a line between guests. Fair: equal turns and a speed limit each.
     Not fair: whoever opens more connections takes more. Unused share goes back to the others. */
  function share(fair, onBackup) {
    var left = onBackup ? BACKUP : LINE, cap = onBackup ? LITE_CAP : CAP;
    var open = GUESTS.map(function (g) {
      return { id: g.id, doing: g.doing, want: g.want, limit: fair ? Math.min(g.want, cap) : g.want, weight: fair ? 1 : g.opens, got: 0 };
    });
    var all = open.slice();
    while (open.length && left > 0.001) {
      var weight = open.reduce(function (s, g) { return s + g.weight; }, 0), per = left / weight;
      var full = open.filter(function (g) { return g.limit <= per * g.weight; });
      if (!full.length) { open.forEach(function (g) { g.got = per * g.weight; }); break; }
      full.forEach(function (g) { g.got = g.limit; left -= g.limit; });
      open = open.filter(function (g) { return full.indexOf(g) < 0; });
    }
    return all.map(function (g) {
      var ratio = g.got / g.want, bulk = g.id === 3;
      var level = bulk ? 'bulk' : ratio >= 0.95 ? 'ok' : ratio >= 0.5 ? 'warn' : 'fault';
      return { id: g.id, doing: g.doing, got: g.got, level: level };
    });
  }

  return { PLACES: PLACES, LINE: LINE, BACKUP: BACKUP, makeCode: makeCode, clean: clean, share: share };
});
