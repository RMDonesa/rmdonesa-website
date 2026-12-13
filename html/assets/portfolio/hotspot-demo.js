/* Guest Wi-Fi demo: the owner makes a voucher, the guest signs in, and fair sharing can be switched on and off.
   Mount: <div class="viz" id="hotspot-demo"></div>. Needs hotspot-demo-model.js and hotspot-demo.css. Sample data only. */
(function () {
  'use strict';
  var root = document.getElementById('hotspot-demo'), M = window.HotspotDemo;
  if (!root || !M) return;

  root.innerHTML =
    '<div class="viz-head"><span class="viz-label">Guest Wi-Fi</span><span class="hs-sample">Sample, not live</span></div>' +
    '<div class="hs-seg" role="group" aria-label="Type of place" data-hs="places"></div>' +
    '<p class="hs-note" data-hs="note"></p>' +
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
          '<div class="hs-online" data-hs="online" hidden><b>You are connected</b><span data-hs="left"></span>' +
            '<button type="button" class="viz-btn" data-hs="expire">Skip to the end of the voucher</button></div>' +
          '<p class="hs-msg" id="hs-msg" data-hs="msg" role="status"></p></div></section>' +
    '</div>' +
    '<section class="hs-share" aria-labelledby="hs-fair"><h3 id="hs-fair">3. One guest starts a huge download</h3>' +
      '<div class="hs-toggles"><label><input type="checkbox" data-hs="fair"> Fair sharing on</label>' +
        '<label><input type="checkbox" data-hs="backup"> Main internet is down, using backup</label></div>' +
      '<ul class="hs-bars" data-hs="bars"></ul><p class="hs-note" data-hs="result" role="status"></p></section>' +
    '<p class="viz-note">Example speeds: a ' + M.LINE + ' Mbps main line and a ' + M.BACKUP + ' Mbps backup. Your voucher lengths, speed limits and login page are set for your place.</p>';

  var $ = function (n) { return root.querySelector('[data-hs="' + n + '"]'); };
  var input = root.querySelector('#hs-code');
  var place, plan, vouchers, active;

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

  function renderVouchers() {
    var host = $('vouchers'); host.innerHTML = '';
    vouchers.forEach(function (v) {
      var li = document.createElement('li');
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
    renderVouchers();
    if (active) return;
    input.value = v.code; // saves typing on a phone
    message('Code filled in for you. Tap Connect.');
  }

  function connect(e) {
    e.preventDefault();
    var code = M.clean(input.value);
    if (!code) return message('Enter a voucher code. Make one in step 1.', 'warn');
    var v = vouchers.filter(function (x) { return x.code === code; })[0];
    if (!v) return message('That code is not valid. Check the voucher and try again.', 'fault');
    if (v.state === 'Ended') return message('This voucher has ended. Ask the owner for a new one.', 'fault');
    v.state = 'In use'; active = v;
    message('', ''); renderVouchers(); showPortal(); $('expire').focus({ preventScroll: true });
  }

  function expire() {
    active.state = 'Ended'; active = null;
    renderVouchers(); showPortal();
    message('Time is up. The guest is signed out without you doing anything.', 'warn');
    input.focus({ preventScroll: true });
  }

  function renderShare() {
    var fair = $('fair').checked, backup = $('backup').checked, rows = M.share(fair, backup);
    var words = { ok: 'Smooth', warn: 'Slower, still works', fault: 'Keeps freezing', bulk: 'Downloading' };
    var total = backup ? M.BACKUP : M.LINE, host = $('bars');
    host.innerHTML = '';
    rows.forEach(function (g) {
      var li = document.createElement('li'); li.dataset.level = g.level;
      li.innerHTML = '<span class="hs-who"></span><span class="hs-state"></span><span class="hs-track"><i></i></span><span class="hs-speed"></span>';
      li.children[0].textContent = M.PLACES[place].unit + ' ' + g.id + ': ' + g.doing;
      li.children[1].textContent = words[g.level];
      li.querySelector('i').style.width = Math.max(1, g.got / total * 100) + '%';
      li.children[3].textContent = (g.got < 10 ? g.got.toFixed(1) : Math.round(g.got)) + ' Mbps';
      host.appendChild(li);
    });
    $('result').textContent = !fair ? 'One download takes almost the whole line. Everyone else complains to you.'
      : backup ? 'The backup is smaller, so every guest gets a lighter limit. Calls still work and the backup data lasts longer.'
      : 'The download still runs, but it cannot slow down the others.';
  }

  function setPlace(id) {
    place = id; vouchers = []; active = null;
    var p = M.PLACES[id]; plan = p.plans[p.pick];
    $('note').textContent = p.note; $('brand').textContent = p.portal + ' Wi-Fi';
    buttons($('plans'), p.plans.map(function (x) { return { id: x, label: x }; }), plan, function (x) { plan = x; });
    input.value = ''; message('Make a voucher in step 1 first.');
    renderVouchers(); showPortal(); renderShare();
  }

  buttons($('places'), Object.keys(M.PLACES).map(function (k) { return { id: k, label: M.PLACES[k].label }; }), 'boarding', setPlace);
  $('make').addEventListener('click', make);
  $('form').addEventListener('submit', connect);
  $('expire').addEventListener('click', expire);
  $('fair').addEventListener('change', renderShare);
  $('backup').addEventListener('change', renderShare);
  setPlace('boarding');
})();
