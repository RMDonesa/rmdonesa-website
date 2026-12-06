/* DC UPS power-flow diagram + "scope" comparing an AC UPS transfer gap with the diode-OR'd DC bus.
   Mount: <div class="viz" id="dcups-viz"></div> */
(function () {
  'use strict';
  var root = document.getElementById('dcups-viz');
  if (!root || !window.PF) return;
  var PF = window.PF;

  function box(id, x, y, w, h, name, sub) {
    return '<g class="node" id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/>' +
      '<text x="' + (x + 10) + '" y="' + (y + 19) + '">' + name + '</text>' +
      '<text class="svg-sub" id="' + id + '-sub" x="' + (x + 10) + '" y="' + (y + 34) + '">' + sub + '</text></g>';
  }
  function diode(cx, cy) { // small diode symbol pointing right
    return '<g stroke="#64748b" stroke-width="1.4" fill="#0f172a">' +
      '<path d="M' + (cx - 7) + ',' + (cy - 7) + ' L' + (cx + 6) + ',' + cy + ' L' + (cx - 7) + ',' + (cy + 7) + 'Z"/>' +
      '<line x1="' + (cx + 7) + '" x2="' + (cx + 7) + '" y1="' + (cy - 7) + '" y2="' + (cy + 7) + '"/></g>';
  }
  function w(id, d, cls) { return '<path class="wire" d="' + d + '"/><path class="flow ' + cls + '" id="' + id + '" d="' + d + '"/>'; }

  var loads = ['MikroTik', 'Orange Pi', 'NAS', 'Wi-Fi APs'];
  var loadSvg = '<g class="node" id="u-loads"><rect x="268" y="52" width="88" height="96" rx="6"/>' +
    '<text x="278" y="70">Loads</text>';
  loads.forEach(function (l, i) {
    loadSvg += '<circle class="led ok" cx="280" cy="' + (88 + i * 16) + '" r="3.5"/>' +
      '<text class="svg-sub" x="289" y="' + (91 + i * 16) + '">' + l + '</text>';
  });
  loadSvg += '</g>';

  root.innerHTML =
    '<div class="viz-head"><span class="viz-label">Power path · pull the plug</span>' +
    '<button class="viz-btn danger" id="u-toggle">Cut mains power</button></div>' +
    '<div class="fo-grid">' +
    '<svg viewBox="0 0 360 236" role="img" aria-label="Mains supply and LiFePO4 battery each feed the DC bus through an ideal diode; the bus feeds the router, Orange Pi, NAS and access points.">' +
    w('u-f-mains', 'M116,32 H170 C190,32 186,86 200,86', 'ok') +
    w('u-f-batt', 'M116,158 H170 C190,158 186,104 200,104', 'idle') +
    w('u-f-load', 'M252,95 H268', 'ok') +
    diode(146, 32) + diode(146, 158) +
    '<text class="svg-sub" x="134" y="20">ideal diode</text>' +
    box('u-mains', 4, 10, 112, 44, '24V mains', 'AC → DC PSU') +
    box('u-batt', 4, 136, 112, 44, 'LiFePO4 24V', '100Ah · standby') +
    '<g class="node on" id="u-bus"><rect x="200" y="72" width="52" height="46" rx="6"/>' +
    '<text x="209" y="91">BUS</text><text class="svg-sub" x="209" y="106">caps</text></g>' +
    loadSvg +
    box('u-esp', 4, 196, 160, 36, 'ESP32 "James Watt"', 'cell V · A · temp · SOC') +
    '<path class="wire" d="M60,180 V196" stroke-dasharray="3 4"/>' +
    '</svg>' +
    '<div><div class="readouts">' +
    '<div class="readout"><span>Source</span><b id="u-src" class="ok">mains</b></div>' +
    '<div class="readout"><span>Transfer</span><b id="u-xfer">none</b></div>' +
    '<div class="readout"><span>Loads up</span><b id="u-up" class="ok">4 / 4</b></div>' +
    '<div class="readout"><span>Reboots</span><b id="u-reb" class="ok">0</b></div></div>' +
    '<div class="viz-label" style="margin-top:.9rem">Supply at the load, around the cut</div>' +
    '<svg viewBox="0 0 300 110" id="u-scope" aria-label="Scope trace: a typical AC UPS drops output for several milliseconds during transfer; the DC bus stays flat.">' +
    '<line x1="0" x2="300" y1="34" y2="34" stroke="#1e293b"/><line x1="0" x2="300" y1="86" y2="86" stroke="#1e293b"/>' +
    '<line x1="80" x2="80" y1="4" y2="104" stroke="var(--fault)" stroke-dasharray="2 3" opacity="0.6"/>' +
    '<text class="svg-sub" x="84" y="12" fill="var(--fault)">mains lost</text>' +
    '<text class="svg-sub" x="2" y="26">typical AC UPS</text><text class="svg-sub" x="2" y="78">this DC bus</text>' +
    '<path id="u-tr-ac" d="" fill="none" stroke="#94a3b8" stroke-width="1.6"/>' +
    '<path id="u-tr-dc" d="" fill="none" stroke="var(--ok)" stroke-width="1.8"/>' +
    '<text class="svg-sub" x="124" y="58" id="u-gap" opacity="0">← 5 to 10 ms dark: reboot</text>' +
    '</svg></div></div>' +
    '<p class="viz-note">The battery sits on the same 24V bus as the mains supply, so there is nothing to "switch". ' +
    'The diodes just let whichever source is higher carry the load. The AC UPS trace is a typical line-interactive transfer, shown for comparison.</p>';

  var $ = function (id) { return document.getElementById(id); };
  var btn = $('u-toggle'), onBattery = false, raf = null;

  // trace generators: x 0..300 maps to -20ms..+40ms, cut at x=80
  function acTrace(upto) {
    var d = 'M0,34';
    for (var x = 2; x <= upto; x += 2) {
      var yv = 34;
      if (x > 80 && x < 120) yv = 62;               // output collapses during transfer
      d += ' L' + x + ',' + yv;
    }
    return d;
  }
  function dcTrace(upto) {
    var d = 'M0,86';
    for (var x = 2; x <= upto; x += 2) {
      var sag = x > 80 && x < 100 ? 1.5 * Math.sin((x - 80) / 20 * Math.PI) : 0;
      d += ' L' + x + ',' + (86 + sag).toFixed(1);
    }
    return d;
  }
  function drawTraces(animate) {
    cancelAnimationFrame(raf);
    var t0 = performance.now();
    (function step(now) {
      var upto = animate && !PF.reduced ? Math.min(300, (now - t0) / 2.6) : 300;
      $('u-tr-ac').setAttribute('d', acTrace(upto));
      $('u-tr-dc').setAttribute('d', dcTrace(upto));
      $('u-gap').setAttribute('opacity', upto > 120 ? 1 : 0);
      if (upto < 300) raf = requestAnimationFrame(step);
    })(t0);
  }
  $('u-tr-ac').setAttribute('d', 'M0,34 H300');
  $('u-tr-dc').setAttribute('d', 'M0,86 H300');

  function set(id, text, cls) { $(id).textContent = text; $(id).className = cls || ''; }

  btn.addEventListener('click', function () {
    onBattery = !onBattery;
    PF.setState($('u-mains'), onBattery ? 'down' : null);
    PF.setState($('u-batt'), onBattery ? 'on' : null);
    PF.setState($('u-f-mains'), onBattery ? 'idle' : 'ok');
    PF.setState($('u-f-batt'), onBattery ? 'ok' : 'idle');
    $('u-mains-sub').textContent = onBattery ? 'brownout / cut' : 'AC → DC PSU';
    $('u-batt-sub').textContent = onBattery ? 'carrying the rack' : '100Ah · standby';
    set('u-src', onBattery ? 'battery' : 'mains', onBattery ? 'warn' : 'ok');
    set('u-xfer', onBattery ? '< 1 ms' : 'none', onBattery ? 'ok' : '');
    btn.textContent = onBattery ? 'Restore mains' : 'Cut mains power';
    if (onBattery) drawTraces(true);
    else { $('u-tr-ac').setAttribute('d', 'M0,34 H300'); $('u-tr-dc').setAttribute('d', 'M0,86 H300'); $('u-gap').setAttribute('opacity', 0); }
  });
})();
