/* Guest Wi-Fi demo, bufferbloat part: one video call sent through two routers while a guest downloads.
   HotspotDemoBloat(section) fills the section. The queues are simulated in hotspot-demo-model.js;
   here they are only drawn. It runs while on screen. With reduced motion it shows one settled picture. */
(function () {
  'use strict';
  var STEP = 130, H = 58, CALL = '#38bdf8', DOWNLOAD = '#55657d';
  var TEXT = {
    on: 'Same line, same download. In the ordinary router the call waits behind the download. With my setup it gets its own turn.',
    off: 'Nobody is downloading, so both routers feel fast. Start the download to see the difference.'
  };

  window.HotspotDemoBloat = function (host) {
    var M = window.HotspotDemo, DM = window.DemoMotion, PF = window.PF;
    function lane(title, mine) {
      return '<div class="hs-lane' + (mine ? ' is-mine' : '') + '"><div class="hs-lane-top"><div><strong>' + title + '</strong><span></span></div>' +
        '<p class="hs-delay"><b></b><small>ms</small></p></div><canvas aria-hidden="true"></canvas></div>';
    }
    host.innerHTML =
      '<div class="hs-lag-head"><h3 id="hs-lag">4. Calls stay clear during the download</h3><span class="hs-included">Included in the setup</span></div>' +
      '<p class="hs-lag-text"><b>Bufferbloat</b> is the lag you feel when one person fills the line. Even fast fiber can have it. I set the router to keep it as low as possible, so calls, games and browsing stay responsive.</p>' +
      '<button type="button" class="viz-btn"></button>' +
      '<div class="hs-lanes">' + lane('Ordinary router', false) + lane('With my setup', true) + '</div>' +
      '<p class="hs-legend"><span><i class="is-call"></i>Video call</span><span><i></i>Huge download</span><span>Lower delay is better. Sample numbers.</span></p>' +
      '<p class="hs-note" role="status"></p>';

    var button = host.querySelector('button'), say = DM.stack(host.querySelector('.hs-note'), [TEXT.on, TEXT.off]);
    var downloading = false, visible = false, started = false, touched = false, raf = 0, last = 0, due = 0;
    var lanes = [].map.call(host.querySelectorAll('.hs-lane'), function (box, i) {
      return { box: box, word: box.querySelector('span'), delay: box.querySelector('b'), canvas: box.querySelector('canvas'),
        ctx: box.querySelector('canvas').getContext('2d'), managed: i === 1, q: M.queue(i === 1), dots: [], w: 0 };
    });

    function size(l) {
      var w = l.canvas.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!w || w === l.w) return;
      l.w = w;
      l.canvas.width = w * dpr; l.canvas.height = H * dpr;
      l.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function step(l) {
      l.q.step(downloading);
      l.q.waiting.forEach(function (p) {
        if (!l.dots.some(function (d) { return d.p === p; })) l.dots.push({ p: p, x: null, gone: false });
      });
      if (l.q.sent) {
        var found = l.dots.filter(function (d) { return d.p === l.q.sent; })[0];
        if (!found) l.dots.push(found = { p: l.q.sent, x: null });
        found.gone = true;
      }
      l.dots = l.dots.filter(function (d) { return d.x === null || d.x < l.w + 12; });
    }

    function score(l) {
      var ms = l.q.delay, level = ms > 150 ? 'fault' : ms > 60 ? 'warn' : 'ok';
      if (l.shown === ms) return;
      l.shown = ms;
      DM.number(l.delay, ms, function (v) { return String(Math.round(v)); });
      l.box.dataset.level = level;
      l.word.textContent = { ok: 'Call is clear', warn: 'Call starts to lag', fault: 'Call freezes' }[level];
    }

    function draw(l, dt) {             // dt in ms; Infinity puts every packet straight in its place
      var c = l.ctx, gate = l.w - 34, gap = (gate - 14) / M.QUEUE_MAX, pull = 1 - Math.exp(-dt / 90), size = Math.min(8, gap - 2);
      c.clearRect(0, 0, l.w, H);
      c.strokeStyle = '#334155'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, 5); c.lineTo(gate - 8, 5); c.quadraticCurveTo(gate, 5, gate, 17); c.lineTo(l.w, 17);
      c.moveTo(0, H - 5); c.lineTo(gate - 8, H - 5); c.quadraticCurveTo(gate, H - 5, gate, H - 17); c.lineTo(l.w, H - 17); c.stroke();
      var slot = { call: 0, download: 0 };
      l.q.waiting.forEach(function (p) {
        var row = l.managed ? p.kind : 'download', d = l.dots.filter(function (o) { return o.p === p; })[0];
        if (d) d.slot = slot[row]++;
      });
      l.dots.forEach(function (d) {
        var call = d.p.kind === 'call', mid = H / 2;
        var y = d.gone && d.x >= gate - 12 ? mid : l.managed ? (call ? mid - 10 : mid + 10) : mid;
        if (d.x === null) { d.x = dt === Infinity ? gate - 10 - d.slot * gap : -10; d.y = y; }
        var from = d.x;
        if (d.gone) d.x += dt === Infinity ? 0 : d.x < gate ? Math.min(gate + 1 - d.x, dt * gate / 320) : dt * 0.22;   // nothing ahead: straight to the exit
        else d.x += (gate - 10 - d.slot * gap - d.x) * pull;
        d.y += (y - d.y) * pull;
        c.fillStyle = call ? CALL : DOWNLOAD;
        c.shadowColor = CALL; c.shadowBlur = call ? 10 : 0;
        var h = call ? 18 : 13;
        if (call && d.x - from > 6) {  // light trail behind a call that overtakes
          var tail = c.createLinearGradient(d.x - 90, 0, d.x, 0);
          tail.addColorStop(0, 'rgba(56,189,248,0)'); tail.addColorStop(1, 'rgba(56,189,248,0.55)');
          c.fillStyle = tail; c.fillRect(d.x - 90, d.y - 4, 90, 8); c.fillStyle = CALL;
        }
        c.fillRect(d.x - size / 2, d.y - h / 2, size, h);
      });
      c.shadowBlur = 0;
    }

    function settle() {                // reduced motion: jump to the result
      lanes.forEach(function (l) {
        size(l); l.dots = [];
        for (var i = 0; i < 161; i++) l.q.step(downloading);
        l.dots = l.q.waiting.map(function (p) { return { p: p, x: null }; });
        score(l); if (l.w) draw(l, Infinity);
      });
    }
    function loop(now) {
      raf = 0;
      if (!visible) return;
      var dt = Math.min(60, now - last); last = now; due += dt;
      var steps = Math.floor(due / STEP); due -= steps * STEP;
      lanes.forEach(function (l) {
        size(l);
        if (!l.w) return;
        for (var i = 0; i < steps; i++) step(l);
        score(l); draw(l, dt);
      });
      raf = requestAnimationFrame(loop);
    }
    function set(on) {
      downloading = on;
      button.textContent = on ? 'Stop the huge download' : 'Start a huge download';
      say(on ? TEXT.on : TEXT.off);
      if (DM.reduced) settle();
    }

    button.addEventListener('click', function () { touched = true; set(!downloading); });
    set(DM.reduced);
    lanes.forEach(score);
    PF.onVisible(host.querySelector('.hs-lanes'), function (inView) {
      visible = inView;
      if (!inView) return;
      if (DM.reduced) return settle();
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
      if (!started) { started = true; setTimeout(function () { if (!touched) set(true); }, 1600); }  // show it once without a click
    }, { threshold: 0.15 });
  };
})();
