/* Solar tab demo, part 4: inverter alarms and the notification preview. Nothing is ever sent.
   SolarDemoAlerts(root, onRestore) -> { set(scenarioId) }. Wording follows the dashboard's solar_alarms.py. */
(function () {
  'use strict';
  var APPS = ['Telegram', 'Pushover', 'Discord', 'Email', 'Speaker'];
  var OUT = { title: 'Brownout: grid power is out', spoken: 'Brownout. Grid power is out. The house is running on solar and battery. Battery at 86 percent.',
    text: 'Started 4:38 PM. The house is running on solar and battery. Keep an eye on the battery level. Battery at 86%.' };
  var BACK = { title: 'Grid power is back to normal', text: 'Ended 5:30 PM after about 52 min.', spoken: 'Grid power is back to normal.' };
  var TEST = { title: 'Solar alarm test', text: 'This is only a test. Nothing is wrong.', spoken: 'This is only a test.' };
  var PAST = [['Grid power lost', '9 days ago, 2:14 PM to 2:51 PM (37 min)'], ['Grid voltage out of range', '31 days ago, 7:05 PM to 7:12 PM (7 min)']];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function alarm(level, title, lines) {
    var li = el('li');
    li.dataset.level = level;
    li.append(el('strong', '', title));
    lines.forEach(function (t) { li.append(el('span', '', t)); });
    return li;
  }

  window.SolarDemoAlerts = function (root, onRestore) {
    var $ = function (name) { return root.querySelector('[data-sd="' + name + '"]'); };
    var picked = { Telegram: true, Speaker: true }, sent = [], out = false, restored = false;

    // Both states share one spot and cross-fade, so the page does not move when an alarm starts.
    var quiet = alarm('ok', 'All clear', ['Grid, battery and inverter report nothing wrong.']);
    var active = alarm('act', 'Grid power lost', ['Since 4:38 PM', 'The house is running on solar and battery. Keep an eye on the battery level.']);
    $('active').append(quiet, active);

    function renderAlarms() {
      $('alarm-state').textContent = out ? '1 active' : 'No active alarms';
      $('alarm-state').dataset.level = out ? 'act' : 'ok';
      quiet.classList.toggle('is-shown', !out);
      active.classList.toggle('is-shown', out);
      $('restore').disabled = !out;
      var past = (restored ? [['Grid power lost', 'Today, 4:38 PM to 5:30 PM (52 min)']] : []).concat(PAST);
      $('past-title').textContent = 'Past alarms (' + past.length + ')';
      $('past').replaceChildren.apply($('past'), past.map(function (p) { return alarm('past', p[0], [p[1]]); }));
    }

    function cards(messages, apps) {
      var list = el('div', 'sd-cards');
      messages.forEach(function (m) {
        apps.forEach(function (a) {
          var card = el('div', 'sd-msg');
          card.style.setProperty('--i', list.children.length);
          card.append(el('span', 'sd-msg-app', a));
          if (a === 'Speaker') card.append(el('p', '', '“' + m.spoken + '”'));
          else card.append(el('strong', '', m.title), el('p', '', m.text));
          list.append(card);
        });
      });
      return list;
    }

    function renderPreview() {
      var apps = APPS.filter(function (a) { return picked[a]; }), box = $('preview');
      if (!apps.length) return box.replaceChildren(el('p', 'sd-empty', 'No app picked, so nobody would be told. Pick at least one.'));
      var room = cards([OUT], apps);          // invisible: keeps space ready for the longest alert
      room.classList.add('dm-ghost');
      room.setAttribute('aria-hidden', 'true');
      box.replaceChildren(room, sent.length ? cards(sent, apps)
        : el('p', 'sd-empty', 'No alerts right now. Choose Brownout at the top, or press "Preview a test alert".'));
    }

    $('apps').append.apply($('apps'), APPS.map(function (a) {
      var label = el('label', 'sd-app'), input = el('input');
      input.type = 'checkbox';
      input.checked = !!picked[a];
      input.onchange = function () { picked[a] = input.checked; renderPreview(); };
      label.append(input, document.createTextNode(a));
      return label;
    }));
    $('test').onclick = function () { sent = [TEST]; renderPreview(); };
    $('restore').onclick = function () {
      out = false; restored = true; sent = [BACK, OUT];
      renderAlarms(); renderPreview(); onRestore();
      $('past-box').open = true;
      $('past-title').focus({ preventScroll: true });
    };

    return { set: function (id) {
      out = id === 'brownout'; restored = false; sent = out ? [OUT] : [];
      $('past-box').open = false;
      renderAlarms(); renderPreview();
    } };
  };
})();
