/* Emergency alert chain: steps light up in order, ending in a siren + voice "waveform".
   Mount: <div class="viz" id="siren-viz"></div> */
(function () {
  'use strict';
  var root = document.getElementById('siren-viz');
  if (!root || !window.PF) return;
  var PF = window.PF;

  var steps = [
    ['Phone', 'Android receives the quake / emergency broadcast'],
    ['Webhook', 'gateway posts it to the edge server on the LAN'],
    ['Debounce', 'duplicates and test alerts are filtered out'],
    ['Siren relay', 'high-dB siren on, even inside quiet hours'],
    ['Voice', 'edge-tts reads the alert in Philippine English']
  ];

  var html = '<div class="viz-head"><span class="viz-label">Alert chain · under 2 seconds end to end</span>' +
    '<button class="viz-btn" id="sr-play">Run the alert</button></div><ol class="chain" id="sr-chain">';
  steps.forEach(function (s, i) {
    html += '<li><span class="chain-dot">' + (i + 1) + '</span><div><b>' + s[0] + '</b><span>' + s[1] + '</span></div></li>';
  });
  html += '</ol><div class="wave" id="sr-wave" aria-hidden="true">';
  for (var i = 0; i < 36; i++) html += '<i style="--d:' + ((i * 37) % 11) / 10 + 's"></i>';
  html += '</div><div class="readouts">' +
    '<div class="readout"><span>Routine audio</span><b>muted at night</b></div>' +
    '<div class="readout"><span>Emergency siren</span><b class="ok">armed 24/7</b></div>' +
    '<div class="readout"><span>Voice fallback</span><b>offline TTS</b></div></div>';
  root.innerHTML = html;

  var items = root.querySelectorAll('#sr-chain li');
  var wave = document.getElementById('sr-wave');
  var btn = document.getElementById('sr-play');
  var run = 0;

  async function play() {
    var me = ++run; btn.disabled = true;
    items.forEach(function (li) { li.classList.remove('lit'); });
    wave.classList.remove('live');
    for (var i = 0; i < items.length; i++) {
      await PF.sleep(i ? 380 : 120); if (me !== run) return;
      items[i].classList.add('lit');
    }
    wave.classList.add('live');
    await PF.sleep(3200); if (me !== run) return;
    wave.classList.remove('live');
    btn.disabled = false; btn.textContent = 'Run it again';
  }
  btn.addEventListener('click', play);
  PF.once(root, play, 0.6);
})();
