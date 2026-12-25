/* Interactive tabbed Phone Dashboard for the /automation/ walkthrough.
   Solar is the default tab; includes Network, 4-ch Relays (synced to 3D rack LEDs),
   and DC/UPS. Works on both desktop 3D walkthrough and mobile/reduced-motion fallback. */

(function () {
  'use strict';

  const host = document.getElementById('wt-phone-dash');
  if (!host) return;

  const state = {
    tab: 'solar',
    fanLogic: true,
    fiberCut: false,
    mainsCut: false,
    relays: [true, false, false, false],
  };

  const TABS = [
    { id: 'solar', label: 'Solar' },
    { id: 'network', label: 'Network' },
    { id: 'relays', label: 'Relays' },
    { id: 'dcups', label: 'DC/UPS' },
  ];

  const RELAYS = [
    { ch: 'CH1', name: 'Inverter Fan', detail: 'On at 55°C, 10-min runs' },
    { ch: 'CH2', name: 'Backup Modem', detail: 'Zero-idle DITO 5G' },
    { ch: 'CH3', name: 'Gate Solenoid', detail: '12V DC latch' },
    { ch: 'CH4', name: 'Emergency Siren', detail: 'Armed 24/7 LAN' },
  ];

  function notifyRelay(idx, val) {
    if (typeof window.__WT_ON_RELAY__ === 'function') {
      window.__WT_ON_RELAY__(idx, val);
    }
  }

  function renderSolar() {
    const peak = state.fanLogic ? '49.2°C' : '64.8°C';
    const peakCls = state.fanLogic ? 'ok' : 'fault';
    const fanTxt = state.fanLogic ? 'AUTO · ON' : 'BYPASSED';
    const curve = state.fanLogic
      ? 'M6,56 Q56,42 96,26 T184,28 T254,48'
      : 'M6,56 Q62,36 108,14 T184,12 T254,40';
    return (
      '<div class="wtp-kpis">' +
      '<div class="wtp-kpi"><span>PV Input</span><b class="ok">2.84 kW</b></div>' +
      '<div class="wtp-kpi"><span>Core Temp</span><b class="' + peakCls + '">' + peak + '</b></div>' +
      '<div class="wtp-kpi"><span>LiFePO4 SOC</span><b>94% · 26.8V</b></div>' +
      '<div class="wtp-kpi"><span>Fan Relay</span><b class="' + (state.fanLogic ? 'ok' : 'warn') + '">' + fanTxt + '</b></div>' +
      '</div>' +
      '<svg class="wtp-svg" viewBox="0 0 260 68" role="img" aria-label="Solar inverter thermal curve">' +
      '<line x1="4" x2="256" y1="16" y2="16" stroke="var(--fault)" stroke-dasharray="3 3" opacity="0.6"/>' +
      '<line x1="4" x2="256" y1="30" y2="30" stroke="var(--accent)" stroke-dasharray="3 3" opacity="0.5"/>' +
      '<text x="254" y="13" text-anchor="end" fill="var(--fault)" font-size="8" font-family="var(--mono-font)">65°C crit</text>' +
      '<text x="254" y="27" text-anchor="end" fill="var(--accent)" font-size="8" font-family="var(--mono-font)">55°C fan</text>' +
      '<path d="' + curve + '" fill="none" stroke="' + (state.fanLogic ? 'var(--accent)' : 'var(--fault)') + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>' +
      '<div class="wtp-actions">' +
      '<button type="button" class="viz-btn" data-act="toggle-fan">' + (state.fanLogic ? 'Bypass fan logic' : 'Enable fan logic') + '</button>' +
      '<a href="#build-thermal" class="wtp-jump">Full chart ↑</a>' +
      '</div>'
    );
  }

  function renderNetwork() {
    const wan = state.fiberCut ? 'DITO 5G (Backup)' : 'PLDT Fiber';
    const wanCls = state.fiberCut ? 'warn' : 'ok';
    const rtt = state.fiberCut ? '42 ms' : '18 ms';
    const tier = state.fiberCut ? 'quota-saved' : 'standard';
    return (
      '<div class="wtp-kpis">' +
      '<div class="wtp-kpi"><span>Active WAN</span><b class="' + wanCls + '">' + wan + '</b></div>' +
      '<div class="wtp-kpi"><span>Netwatch RTT</span><b>' + rtt + '</b></div>' +
      '<div class="wtp-kpi"><span>Backup Modem</span><b>' + (state.fiberCut ? 'ON · 8W' : 'OFF · 0W') + '</b></div>' +
      '<div class="wtp-kpi"><span>Hotspot Tier</span><b>' + tier + '</b></div>' +
      '</div>' +
      '<div class="wtp-list">' +
      '<div class="wtp-row"><span>WAN1 · PLDT</span><b class="' + (state.fiberCut ? 'fault' : 'ok') + '">' + (state.fiberCut ? 'DOWN' : 'UP') + '</b></div>' +
      '<div class="wtp-row"><span>WAN2 · DITO Relay</span><b class="' + (state.fiberCut ? 'ok' : '') + '">' + (state.fiberCut ? 'ACTIVE' : 'STANDBY') + '</b></div>' +
      '<div class="wtp-row"><span>MikroTik Queue</span><b class="ok">CAKE · 0% loss</b></div>' +
      '</div>' +
      '<div class="wtp-actions">' +
      '<button type="button" class="viz-btn ' + (state.fiberCut ? '' : 'danger') + '" data-act="toggle-fiber">' +
      (state.fiberCut ? 'Restore fiber' : 'Cut fiber') + '</button>' +
      '<a href="#build-failover" class="wtp-jump">Failover sim ↑</a>' +
      '</div>'
    );
  }

  function renderRelays() {
    let rows = '<div class="wtp-relays">';
    RELAYS.forEach((r, i) => {
      const on = state.relays[i];
      rows +=
        '<button type="button" class="wtp-relay' + (on ? ' is-on' : '') + '" data-relay="' + i + '" aria-pressed="' + on + '">' +
        '<span><b>' + r.ch + ' · ' + r.name + '</b><small>' + r.detail + '</small></span>' +
        '<i class="wtp-pill">' + (on ? 'ON' : 'OFF') + '</i></button>';
    });
    rows += '</div>';
    return (
      rows +
      '<div class="wtp-actions">' +
      '<span class="wtp-hint">Toggles sync with 3D rack LEDs</span>' +
      '<a href="#build-siren" class="wtp-jump">Alert chain ↑</a>' +
      '</div>'
    );
  }

  function renderDcUps() {
    const src = state.mainsCut ? 'LiFePO4 24V' : 'Mains 24V PSU';
    const srcCls = state.mainsCut ? 'warn' : 'ok';
    return (
      '<div class="wtp-kpis">' +
      '<div class="wtp-kpi"><span>Bus Source</span><b class="' + srcCls + '">' + src + '</b></div>' +
      '<div class="wtp-kpi"><span>Transfer Gap</span><b class="ok">0.0 ms</b></div>' +
      '<div class="wtp-kpi"><span>Loads Online</span><b class="ok">4 / 4</b></div>' +
      '<div class="wtp-kpi"><span>Reboots</span><b class="ok">0</b></div>' +
      '</div>' +
      '<svg class="wtp-svg" viewBox="0 0 260 54" role="img" aria-label="DC bus stays flat when mains drops">' +
      '<line x1="72" x2="72" y1="4" y2="50" stroke="var(--fault)" stroke-dasharray="2 3" opacity="0.7"/>' +
      '<text x="76" y="13" fill="var(--fault)" font-size="8" font-family="var(--mono-font)">mains cut</text>' +
      '<path d="M4,34 H256" fill="none" stroke="var(--ok)" stroke-width="2.2"/>' +
      '<text x="6" y="27" fill="var(--ok)" font-size="8" font-family="var(--mono-font)">24V diode-OR bus: flat</text>' +
      '</svg>' +
      '<div class="wtp-actions">' +
      '<button type="button" class="viz-btn ' + (state.mainsCut ? '' : 'danger') + '" data-act="toggle-mains">' +
      (state.mainsCut ? 'Restore mains' : 'Cut mains') + '</button>' +
      '<a href="#build-dcups" class="wtp-jump">Full scope ↑</a>' +
      '</div>'
    );
  }

  function render() {
    let tabsHtml = '<div class="wtp-tabs" role="tablist" aria-label="Dashboard solutions">';
    TABS.forEach((t) => {
      const sel = state.tab === t.id;
      tabsHtml +=
        '<button type="button" role="tab" class="wtp-tab' + (sel ? ' is-active' : '') + '" ' +
        'data-tab="' + t.id + '" aria-selected="' + sel + '">' + t.label + '</button>';
    });
    tabsHtml += '</div>';

    let body = '';
    if (state.tab === 'solar') body = renderSolar();
    else if (state.tab === 'network') body = renderNetwork();
    else if (state.tab === 'relays') body = renderRelays();
    else body = renderDcUps();

    host.innerHTML =
      '<div class="wtp-bar"><span>RM.EDGE · LAN</span><span class="wtp-live">● LOCAL</span></div>' +
      tabsHtml +
      '<div class="wtp-body">' + body + '</div>';
  }

  host.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      state.tab = tabBtn.dataset.tab;
      render();
      return;
    }
    const relayBtn = e.target.closest('[data-relay]');
    if (relayBtn) {
      const idx = Number(relayBtn.dataset.relay);
      state.relays[idx] = !state.relays[idx];
      notifyRelay(idx, state.relays[idx]);
      render();
      return;
    }
    const actBtn = e.target.closest('[data-act]');
    if (!actBtn) return;
    const act = actBtn.dataset.act;
    if (act === 'toggle-fan') {
      state.fanLogic = !state.fanLogic;
      state.relays[0] = state.fanLogic;
      notifyRelay(0, state.relays[0]);
    } else if (act === 'toggle-fiber') {
      state.fiberCut = !state.fiberCut;
      state.relays[1] = state.fiberCut;
      notifyRelay(1, state.relays[1]);
    } else if (act === 'toggle-mains') {
      state.mainsCut = !state.mainsCut;
    }
    render();
  });

  window.__WT_DASH__ = {
    selectTab(id) {
      if (TABS.some((t) => t.id === id)) {
        state.tab = id;
        render();
      }
    },
    toggleRelay(idx) {
      if (idx >= 0 && idx < state.relays.length) {
        state.relays[idx] = !state.relays[idx];
        notifyRelay(idx, state.relays[idx]);
        render();
      }
    },
  };

  render();
})();
