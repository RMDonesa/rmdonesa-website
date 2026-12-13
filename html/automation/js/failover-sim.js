/* Interactive failover simulator for the "Autonomous Multi-WAN Failover" build.
   Mount: <div class="viz" id="failover-sim"></div> (add data-plain for everyday words). Needs /assets/portfolio/motion.js. */
(function () {
  'use strict';
  var root = document.getElementById('failover-sim');
  if (!root || !window.PF) return;
  var PF = window.PF;

  // Everyday wording for client pages (/demos/). Without data-plain the technical text stays.
  var PLAIN = root.hasAttribute('data-plain') ? {
    'Failover simulator · try it': 'Backup internet · sample', 'Uplink': 'Internet from', 'Sim clock': 'Seconds passed', 'Guest tier': 'Guest speed',
    'the router and the Orange Pi run': 'my setup at home follows',
    'standby · off': 'backup · off', 'fiber · WAN1': 'main fiber', 'no light · LOS': 'fiber cut',
    'netwatch 1.1.1.1': 'checks the line', 'flask · tinytuya': 'turns modems on', 'Orange Pi Zero 3': 'Small computer',
    'profile: standard': 'full speed', 'profile: lite': 'lighter speed', 'LAN ctrl :6668': 'power on/off', '/tool fetch': 'asks for backup',
    'standard': 'full', 'lite': 'lighter', 'OFF · 0 W': 'off', 'DITO ON': 'on',
    'netwatch 1.1.1.1 up · rtt 18ms': 'Main line is working', 'PLDT carrying all traffic, backups unpowered': 'Backup modems are off, using no power',
    'PLDT link lost': 'Main line is down', 'netwatch: host DOWN, running on-down script': 'Starting the backup',
    '/tool fetch → opi:5000/failover': 'Router asks for the backup', 'tinytuya: relay DITO → ON (LAN, no cloud)': 'Backup modem switched on',
    'DITO up, default route moved (skipped ~38s boot)': 'Everyone is on the backup',
    'hotspot: guests moved to lite profile': 'Guests get a lighter speed limit', 'byte meter on ether2-isp2-dito started': 'Counting backup data used',
    'PLDT light back': 'Main line is back', 'netwatch: host UP, route back to PLDT': 'Everyone is back on the main line',
    'tinytuya: relay DITO → OFF': 'Backup modem switched off', 'backup modem off, nothing idling': 'Ready for the next outage'
  } : {};
  function say(text) { return PLAIN[text] || text; }

  function node(id, x, y, w, h, name, sub, led) {
    return '<g class="node" id="' + id + '">' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/>' +
      '<text x="' + (x + 10) + '" y="' + (y + 19) + '">' + say(name) + '</text>' +
      '<text class="svg-sub" x="' + (x + 10) + '" y="' + (y + 35) + '" id="' + id + '-sub">' + say(sub) + '</text>' +
      (led ? '<circle class="led" id="' + id + '-led" cx="' + (x + w - 11) + '" cy="' + (y + 11) + '" r="4"/>' : '') +
      '</g>';
  }
  function wire(id, d, cls) {
    return '<path class="wire" d="' + d + '"/><path class="flow ' + (cls || '') + '" id="' + id + '" d="' + d + '"/>';
  }

  var P = {
    pldt: 'M58,54 C58,92 180,84 180,118',
    dito: 'M180,54 L180,118',
    conv: 'M302,54 C302,92 180,84 180,118',
    hs: 'M232,170 C232,200 281,198 281,228',
    fetch: 'M128,170 C128,200 79,198 79,228',
    ctrl: 'M20,228 V72 H166 V54'
  };

  // On /demos/ the buttons sit in the shared "Demo control" strip, apart from the system being shown.
  var DM = root.hasAttribute('data-plain') && window.DemoMotion;
  var buttons = '<button class="viz-btn danger" id="fo-cut">Cut the fiber</button>' +
    '<button class="viz-btn" id="fo-restore" disabled>Bring fiber back</button></div>';
  if (DM) root.classList.add('dm-shell');

  root.innerHTML = (DM
    ? DM.strip('Simulate a broken line', 'These buttons stand in for a real outage. After you cut the fiber, everything below happens by itself.', '<div class="dm-row">' + buttons) +
      '<div class="dm-frame" id="fo-frame"><div class="dm-head"><p class="dm-name">Your internet</p><p class="dm-now">Sample, not live</p></div>'
    : '<div class="viz-head"><span class="viz-label">' + say('Failover simulator · try it') + '</span>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap">' + buttons + '</div>') +
    '<div class="fo-grid">' +
    '<svg viewBox="0 0 360 282" role="img" aria-label="Diagram: three internet lines feed a MikroTik router; an Orange Pi switches backup modems on through local relays.">' +
    wire('f-pldt', P.pldt, 'ok') + wire('f-dito', P.dito, 'idle') + wire('f-conv', P.conv, 'idle') +
    wire('f-hs', P.hs, 'ok') + wire('f-fetch', P.fetch, 'idle') +
    '<path class="wire" d="' + P.ctrl + '" stroke-dasharray="3 4"/>' +
    '<path class="flow idle" id="f-ctrl" d="' + P.ctrl + '"/>' +
    '<text class="svg-sub" x="34" y="196" transform="rotate(-90 34 196)">' + say('LAN ctrl :6668') + '</text>' +
    '<text class="svg-sub" x="106" y="214">' + say('/tool fetch') + '</text>' +
    '<g id="fo-break" opacity="0"><circle cx="119" cy="86" r="11" fill="#05080f" stroke="var(--fault)" stroke-width="1.5"/>' +
    '<path d="M115,82 l8,8 M123,82 l-8,8" stroke="var(--fault)" stroke-width="2" stroke-linecap="round"/></g>' +
    node('n-pldt', 4, 8, 108, 46, 'PLDT', 'fiber · WAN1', true) +
    node('n-dito', 126, 8, 108, 46, 'DITO', 'standby · off', true) +
    node('n-conv', 248, 8, 108, 46, 'Converge', 'standby · off', true) +
    node('n-mt', 110, 118, 140, 52, 'MikroTik', 'netwatch 1.1.1.1') +
    node('n-opi', 4, 228, 150, 48, 'Orange Pi Zero 3', 'flask · tinytuya') +
    node('n-hs', 206, 228, 150, 48, 'Hotspot guests', 'profile: standard') +
    '</svg>' +
    '<div><div class="readouts">' +
    '<div class="readout"><span>' + say('Uplink') + '</span><b id="r-up" class="ok">PLDT</b></div>' +
    '<div class="readout"><span>' + say('Sim clock') + '</span><b id="r-clock">0.0s</b></div>' +
    '<div class="readout"><span>Backup modems</span><b id="r-modem">' + say('OFF · 0 W') + '</b></div>' +
    '<div class="readout"><span>' + say('Guest tier') + '</span><b id="r-tier">' + say('standard') + '</b></div>' +
    '</div><div class="evlog" id="fo-log" aria-live="polite"></div></div></div>' +
    '<p class="viz-note">Times are compressed so you don\'t have to wait for a real modem to boot. ' +
    'The order of events is the same one ' + say('the router and the Orange Pi run') + ' every time PLDT drops.</p>' + (DM ? '</div>' : '');

  var $ = function (id) { return document.getElementById(id); };
  var rawLog = PF.logger($('fo-log'), 6);
  var log = { reset: rawLog.reset, add: function (msg, kind, t) { rawLog.add(say(msg), kind, t); } };
  var cut = $('fo-cut'), restore = $('fo-restore');
  var run = 0, simT = 0, clockTimer = null;

  function clock(on) {
    clearInterval(clockTimer);
    if (!on) return;
    clockTimer = setInterval(function () { simT += 0.3; $('r-clock').textContent = simT.toFixed(1) + 's'; }, 100);
  }
  function stamp() { return 't+' + simT.toFixed(1); }
  function readout(id, text, cls) { var el = $(id); el.textContent = say(text); el.className = cls || ''; }

  function broken(on) {         // the mark on the cut fiber
    var mark = $('fo-break');
    mark.setAttribute('opacity', on ? 1 : 0);
    if (on && !PF.reduced && mark.animate) {
      mark.style.transformOrigin = '119px 86px';
      mark.animate([{ opacity: 0, transform: 'scale(2.2)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    if (DM) DM.sweep($('fo-frame'));
  }

  function idle() {
    log.reset();
    log.add('netwatch 1.1.1.1 up · rtt 18ms', 'ok', 't+0.0');
    log.add('PLDT carrying all traffic, backups unpowered', '', 't+0.0');
  }
  idle();

  async function doCut() {
    var me = ++run; simT = 0; cut.disabled = true; restore.disabled = false;
    log.reset(); clock(true); broken(true);
    PF.setState($('n-pldt'), 'down'); PF.setState($('n-pldt-led'), 'fault');
    PF.setState($('f-pldt'), 'idle'); PF.setState($('f-hs'), 'idle');
    $('n-pldt-sub').textContent = say('no light · LOS');
    readout('r-up', 'none', 'fault');
    log.add('PLDT link lost', 'fault', stamp());
    for (var i = 1; i <= 3; i++) {
      await PF.sleep(900); if (me !== run) return;
      log.add(root.hasAttribute('data-plain') ? 'Check ' + i + ' of 3: no answer' : 'netwatch probe ' + i + '/3 → timeout', 'warn', stamp());
    }
    PF.setState($('n-mt'), 'warn');
    log.add('netwatch: host DOWN, running on-down script', 'warn', stamp());
    await PF.sleep(500); if (me !== run) return;
    PF.setState($('f-fetch'), 'ok'); PF.setState($('n-opi'), 'on');
    log.add('/tool fetch → opi:5000/failover', 'info', stamp());
    await PF.sleep(700); if (me !== run) return;
    PF.setState($('f-ctrl'), 'warn'); PF.setState($('n-dito-led'), 'ok');
    readout('r-modem', 'DITO ON', 'warn');
    log.add('tinytuya: relay DITO → ON (LAN, no cloud)', 'info', stamp());
    PF.setState($('n-dito'), 'warn'); $('n-dito-sub').textContent = say('booting…');
    await PF.sleep(1400); if (me !== run) return;
    simT += 38; // modem boot, skipped ahead
    PF.setState($('f-ctrl'), 'idle'); PF.setState($('f-fetch'), 'idle');
    PF.setState($('n-dito'), 'on'); $('n-dito-sub').textContent = say('5G · active');
    PF.setState($('f-dito'), 'warn'); PF.setState($('f-hs'), 'warn');
    PF.setState($('n-mt'), 'on');
    readout('r-up', 'DITO 5G', 'warn');
    log.add('DITO up, default route moved (skipped ~38s boot)', 'ok', stamp());
    await PF.sleep(600); if (me !== run) return;
    PF.setState($('n-hs'), 'warn'); $('n-hs-sub').textContent = say('profile: lite');
    readout('r-tier', 'lite', 'warn');
    log.add('hotspot: guests moved to lite profile', 'warn', stamp());
    await PF.sleep(600); if (me !== run) return;
    log.add('byte meter on ether2-isp2-dito started', 'info', stamp());
    clock(false);
  }

  async function doRestore() {
    var me = ++run; restore.disabled = true; clock(true); broken(false);
    PF.setState($('n-pldt'), null); PF.setState($('n-pldt-led'), 'ok');
    $('n-pldt-sub').textContent = say('fiber · WAN1');
    log.add('PLDT light back', 'ok', stamp());
    await PF.sleep(900); if (me !== run) return;
    log.add('netwatch: host UP, route back to PLDT', 'ok', stamp());
    PF.setState($('f-pldt'), 'ok'); PF.setState($('f-hs'), 'ok'); PF.setState($('f-dito'), 'idle');
    PF.setState($('n-mt'), null); PF.setState($('n-hs'), null);
    $('n-hs-sub').textContent = say('profile: standard');
    readout('r-up', 'PLDT', 'ok'); readout('r-tier', 'standard', '');
    await PF.sleep(900); if (me !== run) return;
    PF.setState($('f-ctrl'), 'warn');
    log.add('tinytuya: relay DITO → OFF', 'info', stamp());
    await PF.sleep(500); if (me !== run) return;
    PF.setState($('f-ctrl'), 'idle'); PF.setState($('n-dito-led'), null); PF.setState($('n-opi'), null);
    PF.setState($('n-dito'), null); $('n-dito-sub').textContent = say('standby · off');
    readout('r-modem', 'OFF · 0 W', '');
    log.add('backup modem off, nothing idling', 'ok', stamp());
    clock(false); cut.disabled = false;
  }

  PF.setState($('n-pldt-led'), 'ok');
  cut.addEventListener('click', doCut);
  restore.addEventListener('click', doRestore);
})();
