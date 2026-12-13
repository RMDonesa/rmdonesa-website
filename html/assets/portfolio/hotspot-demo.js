/* Guest Wi-Fi demo: the owner makes a voucher, the guest signs in, and fair sharing can be switched on and off.
   Mount: <div class="viz" id="hotspot-demo"></div>. Needs demo-motion.*, hotspot-demo-model.js, hotspot-demo-bloat.js and hotspot-demo.css. Sample data only. */
(function () {
  'use strict';
  var root = document.getElementById('hotspot-demo'), M = window.HotspotDemo, DM = window.DemoMotion;
  if (!root || !M || !DM) return;

  root.innerHTML =
    DM.strip('Pick a place to simulate', 'These buttons are not part of the product. They change the sample so it looks like your place.',
      '<div class="hs-seg" role="group" aria-label="Type of place" data-hs="places"></div><p class="hs-note" data-hs="note"></p>') +
    '<div class="dm-frame" data-hs="frame"><div class="dm-head"><p class="dm-name">Guest Wi-Fi</p><p class="dm-now">Sample, not live. Simulating: <b data-hs="now"></b></p></div>' +
    '<div class="hs-cols">' +
      '<section aria-labelledby="hs-own"><h3 id="hs-own">1. You make a voucher</h3>' +
        '<p class="hs-label" id="hs-plan">How long should it last?</p>' +
        '<div class="hs-seg" role="group" aria-labelledby="hs-plan" data-hs="plans"></div>' +
        '<button type="button" class="viz-btn hs-main" data-hs="make">Make a voucher</button>' +
        '<ul class="hs-vouchers" data-hs="vouchers" aria-live="polite"></ul></section>' +
      '<section aria-labelledby="hs-guest"><h3 id="hs-guest">2. The guest signs in</h3>' +
        '<div class="hs-phone"><p class="hs-brand" data-hs="brand"></p>' +
          '<form data-hs="form" novalidate><label for="hs-code">Voucher code</label>' +
            '<input id="hs-code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" aria-describedby="hs-msg">' +
            '<button type="submit" class="hs-connect">Connect</button></form>' +
          '<div class="hs-online" data-hs="online" hidden><svg class="hs-tick" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" pathLength="100"/><path d="M15 25l6 6 12-13" pathLength="100"/></svg><b>You are connected</b><span data-hs="left"></span>' +
            '<button type="button" class="viz-btn" data-hs="expire">Skip to the end of the voucher</button></div>' +
          '<p class="hs-msg" id="hs-msg" data-hs="msg" role="status"></p></div></section>' +
    '</div>' +
    '<section class="hs-share" aria-labelledby="hs-fair"><h3 id="hs-fair">3. One guest starts a huge download</h3>' +
      '<div class="hs-toggles"><label><input type="checkbox" data-hs="fair"> Fair sharing on</label>' +
        '<label><input type="checkbox" data-hs="backup"> Main internet is down, using backup</label></div>' +
      '<ul class="hs-bars" data-hs="bars"></ul><p class="hs-note" data-hs="result" role="status"></p></section>' +
    '<section class="hs-share" aria-labelledby="hs-lag" data-hs="bloat"></section>' +
    '<p class="viz-note">Example speeds: a ' + M.LINE + ' Mbps main line and a ' + M.BACKUP + ' Mbps backup. Your voucher lengths, speed limits and login page are set for your place.</p></div>';
  root.classList.add('dm-shell');

  var $ = function (n) { return root.querySelector('[data-hs="' + n + '"]'); };
  var input = root.querySelector('#hs-code');
  var place, plan, vouchers, active, busy = null;

  function buttons(host, items, current, pick) {
    host.innerHTML = '';
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = it.label;
      b.setAttribute('aria-pressed', String(it.id === current));
      b.addEventListener('click', function () {
        host.querySelectorAll('button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        pick(it.id);
      });
      host.appendChild(b);
    });
  }

  function message(text, level) { $('msg').textContent = text; $('msg').dataset.level = level || ''; }

  function renderVouchers(added) {
    var host = $('vouchers'); host.innerHTML = '';
    if (!vouchers.length) host.innerHTML = '<li class="is-empty"><span>Your voucher prints here.</span></li>';
    vouchers.forEach(function (v, i) {
      var li = document.createElement('li');
      if (added && i === 0) li.className = 'is-new';
      li.dataset.level = v.state === 'In use' ? 'ok' : v.state === 'Ended' ? 'off' : 'new';
      li.innerHTML = '<b></b><span></span>';
      li.firstChild.textContent = v.code;
      li.lastChild.textContent = v.plan + ' · ' + v.state;
      host.appendChild(li);
    });
  }

  function showPortal() {
    $('form').hidden = !!active; $('online').hidden = !active;
    if (active) $('left').textContent = 'Time left: ' + active.plan;
  }

  function make() {
    var v = { code: M.makeCode(), plan: plan, state: 'Not used yet' };
    vouchers.unshift(v); vouchers = vouchers.slice(0, 3);
    renderVouchers(true);
    if (active || busy) return;
    input.value = v.code; // saves typing on a phone
    message('Code filled in for you. Tap Connect.');
  }

  function connect(e) {
    e.preventDefault();
    if (busy) return;
    var code = M.clean(input.value);
    if (!code) return message('Enter a voucher code. Make one in step 1.', 'warn');
    var v = vouchers.filter(function (x) { return x.code === code; })[0];
    if (!v) return message('That code is not valid. Check the voucher and try again.', 'fault');
    if (v.state === 'Ended') return message('This voucher has ended. Ask the owner for a new one.', 'fault');
    var button = root.querySelector('.hs-connect'), mine = busy = {};
    button.textContent = 'Connecting…'; button.classList.add('is-busy'); message('', '');
    setTimeout(function () {
      button.textContent = 'Connect'; button.classList.remove('is-busy');
      if (busy !== mine) return;          // another place was picked meanwhile
      busy = null; v.state = 'In use'; active = v;
      renderVouchers(); showPortal(); DM.fadeIn($('online')); $('expire').focus({ preventScroll: true });
    }, DM.reduced ? 0 : 750);
  }

  function expire() {
    active.state = 'Ended'; active = null;
    renderVouchers(); showPortal();
    message('Time is up. The guest is signed out without you doing anything.', 'warn');
    input.focus({ preventScroll: true });
  }

  var RESULT = { off: 'One download takes almost the whole line. Everyone else complains to you.',
    backup: 'The backup is smaller, so every guest gets a lighter limit. Calls still work and the backup data lasts longer.',
    fair: 'The download still runs, but it cannot slow down the others.' };
  function speed(v) { return (v < 10 ? v.toFixed(1) : Math.round(v)) + ' Mbps'; }

  function renderShare() {                 // rows stay in place, so the bars and numbers can glide
    var fair = $('fair').checked, backup = $('backup').checked, rows = M.share(fair, backup), host = $('bars');
    var words = { ok: 'Smooth', warn: 'Slower, still works', fault: 'Keeps freezing', bulk: 'Downloading' };
    var total = backup ? M.BACKUP : M.LINE;
    rows.forEach(function (g, i) {
      var li = host.children[i];
      if (!li) {
        li = document.createElement('li');
        li.innerHTML = '<span class="hs-who"></span><span class="hs-state"></span><span class="hs-track"><i></i></span><span class="hs-speed"></span>';
        host.appendChild(li);
      }
      li.dataset.level = g.level;
      li.children[0].textContent = M.PLACES[place].unit + ' ' + g.id + ': ' + g.doing;
      li.children[1].textContent = words[g.level];
      li.querySelector('i').style.transform = 'scaleX(' + Math.max(0.01, g.got / total) + ')';
      DM.number(li.children[3], g.got, speed);
    });
    sayResult(!fair ? RESULT.off : backup ? RESULT.backup : RESULT.fair);
  }

  function setPlace(id) {
    place = id; vouchers = []; active = null; busy = null;
    $('now').textContent = M.PLACES[id].label; DM.sweep($('frame'));
    var p = M.PLACES[id]; plan = p.plans[p.pick];
    sayNote(p.note); $('brand').textContent = p.portal + ' Wi-Fi';
    buttons($('plans'), p.plans.map(function (x) { return { id: x, label: x }; }), plan, function (x) { plan = x; });
    input.value = ''; message('Make a voucher in step 1 first.');
    renderVouchers(); showPortal(); renderShare();
  }

  var sayNote = DM.stack($('note'), Object.keys(M.PLACES).map(function (k) { return M.PLACES[k].note; }));
  var sayResult = DM.stack($('result'), [RESULT.off, RESULT.backup, RESULT.fair]);
  if (window.HotspotDemoBloat) window.HotspotDemoBloat($('bloat'));
  buttons($('places'), Object.keys(M.PLACES).map(function (k) { return { id: k, label: M.PLACES[k].label }; }), 'boarding', setPlace);
  $('make').addEventListener('click', make);
  $('form').addEventListener('submit', connect);
  $('expire').addEventListener('click', expire);
  $('fair').addEventListener('change', renderShare);
  $('backup').addEventListener('change', renderShare);
  setPlace('boarding');
})();
