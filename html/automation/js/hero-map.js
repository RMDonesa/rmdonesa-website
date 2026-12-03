/* Hero system map: the edge server in the middle, the four production builds around it.
   Each node scrolls to its write-up. Mount: <div class="viz hero-map" id="hero-map"></div> */
(function () {
  'use strict';
  var root = document.getElementById('hero-map');
  if (!root || !window.PF) return;

  var C = { x: 180, y: 118 };
  var nodes = [
    { id: 'build-failover', x: 14, y: 16, name: 'Multi-WAN failover', sub: 'netwatch · relays' },
    { id: 'build-cooling', x: 206, y: 16, name: 'Inverter cooling', sub: 'API poll · fan' },
    { id: 'build-ups', x: 14, y: 184, name: 'DC UPS rack', sub: 'LiFePO4 · ESP32' },
    { id: 'build-siren', x: 206, y: 184, name: 'Quake siren', sub: 'webhook · TTS' }
  ];
  var W = 140, H = 42;

  var svg = '<svg viewBox="0 0 360 240" role="img" aria-label="System map: an Orange Pi edge server links the failover, cooling, DC UPS and siren builds. Select one to jump to it.">';
  nodes.forEach(function (n, i) {
    var nx = n.x + W / 2, ny = n.y < C.y ? n.y + H : n.y;
    var d = 'M' + nx + ',' + ny + ' C' + nx + ',' + C.y + ' ' + C.x + ',' + (ny < C.y ? C.y - 40 : C.y + 40) + ' ' + C.x + ',' + (ny < C.y ? C.y - 22 : C.y + 22);
    svg += '<path class="wire" d="' + d + '"/><path class="flow" style="animation-delay:-' + (i * 0.3) + 's" d="' + d + '"/>';
  });
  svg += '<g class="node on"><rect x="' + (C.x - 74) + '" y="' + (C.y - 22) + '" width="148" height="44" rx="8"/>' +
    '<circle class="led ok pulse" cx="' + (C.x + 62) + '" cy="' + (C.y - 11) + '" r="3.5"/>' +
    '<text x="' + (C.x - 64) + '" y="' + (C.y - 2) + '">Orange Pi edge</text>' +
    '<text class="svg-sub" x="' + (C.x - 64) + '" y="' + (C.y + 13) + '">flask · docker · LAN</text></g>';
  nodes.forEach(function (n) {
    svg += '<a href="#' + n.id + '" class="map-link"><g class="node">' +
      '<rect x="' + n.x + '" y="' + n.y + '" width="' + W + '" height="' + H + '" rx="6"/>' +
      '<text x="' + (n.x + 10) + '" y="' + (n.y + 18) + '">' + n.name + '</text>' +
      '<text class="svg-sub" x="' + (n.x + 10) + '" y="' + (n.y + 33) + '">' + n.sub + '</text></g></a>';
  });
  svg += '</svg>';

  root.innerHTML = '<div class="viz-head"><span class="viz-label">Running 24/7 on my own hardware</span>' +
    '<span class="viz-label" style="color:var(--ok)">● tap a box</span></div>' + svg;
})();
