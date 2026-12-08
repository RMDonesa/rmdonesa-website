/* Lazy-loaded interactive 3D Solar Cooling System viewer.
   Mounts on #solar-3d-host on desktop (>=768px, no reduced motion).
   Controls: Sun/Load presets, Auto Cooling (50C on / 40C off), Anatomy camera views, keyboard orbit. */

(function () {
  'use strict';

  const host = document.getElementById('solar-3d-host');
  if (!host) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.matchMedia('(max-width: 767px)').matches;
  if (reduced || isPhone) return;

  const PRESETS = [
    { id: 'morning', label: 'Morning', sun: 0.35, rawTemp: 36 },
    { id: 'midday', label: 'Midday', sun: 0.78, rawTemp: 52 },
    { id: 'peak', label: 'Peak Sun', sun: 1.0, rawTemp: 60 },
  ];

  const ANATOMY = [
    { id: 'overview', name: 'Overview', az: 0.22, el: 0.32, dist: 6.4, spec: 'Complete loop: PV array feeds the hybrid inverter while the Orange Pi polls core temp and triggers cooling over LAN.' },
    { id: 'solar-panel', name: 'Solar Panel', az: -0.58, el: 0.34, dist: 4.5, spec: 'PV strings feed high-voltage DC into the inverter MPPT inputs; peak midday irradiance drives peak inverter heat.' },
    { id: 'hybrid-inverter', name: 'Hybrid Inverter', az: 0.08, el: 0.22, dist: 3.9, spec: 'GoodWe hybrid inverter with aluminum heatsink fins. Core temperature is polled every 300s over local LAN.' },
    { id: 'exhaust-fan', name: 'Exhaust Fan', az: 0.75, el: 0.26, dist: 4.2, spec: 'External exhaust fan switches on at >=50°C and holds until <=40°C, cutting peak core temp by ~15°C.' },
    { id: 'opi-controller', name: 'Orange Pi + LAN', az: 0.55, el: 0.42, dist: 3.8, spec: 'Orange Pi Zero 3 runs the local dashboard and toggles Tuya smart plugs directly on LAN port 6668 (zero cloud lag).' },
  ];

  let mounted = false;

  async function mountViewer() {
    if (mounted) return;
    mounted = true;

    let THREE, createSolarCoolingScene;
    try {
      const threeUrl = new URL(host.dataset.threeUrl || '/automation/js/three/three.module.min.js', document.baseURI).href;
      const modelUrl = new URL(host.dataset.modelUrl || '/assets/portfolio/solar-3d.js', document.baseURI).href;
      [THREE, { createSolarCoolingScene }] = await Promise.all([import(threeUrl), import(modelUrl)]);
    } catch {
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.35));
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(4, 6, 5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x7dd3fc, 1.0);
    fill.position.set(-4, 2, 3);
    scene.add(fill);

    const { group, parts, update } = createSolarCoolingScene(THREE);
    scene.add(group);

    host.classList.add('is-3d');
    const canvasWrap = document.createElement('div');
    canvasWrap.className = 'scene-3d-canvas';
    canvasWrap.tabIndex = 0;
    canvasWrap.setAttribute('role', 'img');
    canvasWrap.setAttribute('aria-label', 'Interactive 3D solar cooling diagram. Drag or use arrow keys to rotate.');
    canvasWrap.appendChild(renderer.domElement);

    const badge = document.createElement('div');
    badge.className = 'scene-3d-badge';
    badge.innerHTML =
      '<span class="scene-pill" id="sol-temp-pill">Core: 39°C</span>' +
      '<span class="scene-pill ok" id="sol-fan-pill">Fan: AUTO ON</span>';

    const hud = document.createElement('div');
    hud.className = 'scene-3d-hud';
    hud.innerHTML =
      '<span class="scene-3d-tag" id="sol-label">Drag to inspect · Solar Cooling Loop</span>' +
      '<div class="scene-3d-btns">' +
      PRESETS.map((p) => `<button type="button" class="viz-btn sol-preset" data-preset="${p.id}" aria-pressed="${p.id === 'peak'}">${p.label}</button>`).join('') +
      '<button type="button" class="viz-btn" id="sol-auto" aria-pressed="true">Auto Fan: ON</button>' +
      '<button type="button" class="viz-btn" id="sol-reset">Reset</button>' +
      '</div>';

    host.appendChild(badge);
    host.appendChild(canvasWrap);
    host.appendChild(hud);

    const anatomy = document.createElement('div');
    anatomy.className = 'scene-anatomy';
    anatomy.innerHTML =
      '<div class="scene-anatomy-row" role="group" aria-label="Solar system anatomy">' +
      ANATOMY.map((a, i) => `<button type="button" class="scene-part-btn" data-part="${a.id}" aria-pressed="${i === 0}">${a.name}</button>`).join('') +
      '</div>' +
      `<p class="scene-spec-line" aria-live="polite"><strong>${ANATOMY[0].name}:</strong> ${ANATOMY[0].spec}</p>`;
    host.insertAdjacentElement('afterend', anatomy);

    let preset = PRESETS[2]; // Peak Sun
    let autoCool = true;
    let fanOn = true;
    let tempCur = 45;
    let az = ANATOMY[0].az, el = ANATOMY[0].el, dist = ANATOMY[0].dist;
    let tAz = az, tEl = el, tDist = dist;
    let dragging = false, px = 0, py = 0, inView = true, raf = null, lastTs = 0;

    const tempPill = badge.querySelector('#sol-temp-pill');
    const fanPill = badge.querySelector('#sol-fan-pill');
    const autoBtn = hud.querySelector('#sol-auto');
    const presetBtns = [...hud.querySelectorAll('.sol-preset')];
    const partBtns = [...anatomy.querySelectorAll('.scene-part-btn')];
    const specLine = anatomy.querySelector('.scene-spec-line');
    const labelEl = hud.querySelector('#sol-label');

    function syncState() {
      const targetFan = autoCool && (preset.rawTemp >= 50 || (fanOn && preset.rawTemp > 40));
      fanOn = targetFan;
      const targetTemp = fanOn ? preset.rawTemp - 15 : preset.rawTemp;
      tempCur = targetTemp;

      tempPill.textContent = `Core: ${Math.round(tempCur)}°C`;
      tempPill.className = 'scene-pill ' + (tempCur >= 55 ? 'fault' : tempCur >= 48 ? 'warn' : 'ok');
      fanPill.textContent = fanOn ? 'Fan: RUNNING (LAN)' : (autoCool ? 'Fan: STANDBY (<50°C)' : 'Fan: OFF');
      fanPill.className = 'scene-pill ' + (fanOn ? 'ok' : (tempCur >= 50 ? 'warn' : ''));
      autoBtn.setAttribute('aria-pressed', String(autoCool));
      autoBtn.textContent = autoCool ? 'Auto Fan: ON' : 'Auto Fan: OFF';
      presetBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === preset.id)));
    }

    function selectPart(id) {
      const a = ANATOMY.find((x) => x.id === id) || ANATOMY[0];
      tAz = a.az; tEl = a.el; tDist = a.dist;
      partBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.part === a.id)));
      specLine.innerHTML = `<strong>${a.name}:</strong> ${a.spec}`;
      labelEl.textContent = a.id === 'overview' ? 'Drag to inspect · Solar Cooling Loop' : a.name;
    }

    presetBtns.forEach((b) => b.addEventListener('click', () => {
      preset = PRESETS.find((p) => p.id === b.dataset.preset) || PRESETS[2];
      syncState();
    }));
    autoBtn.addEventListener('click', () => { autoCool = !autoCool; syncState(); });
    hud.querySelector('#sol-reset').addEventListener('click', () => { preset = PRESETS[2]; autoCool = true; syncState(); selectPart('overview'); });
    partBtns.forEach((b) => b.addEventListener('click', () => selectPart(b.dataset.part)));

    canvasWrap.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; py = e.clientY; canvasWrap.setPointerCapture(e.pointerId); });
    canvasWrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      tAz -= (e.clientX - px) * 0.008;
      tEl = Math.max(-0.15, Math.min(1.05, tEl + (e.clientY - py) * 0.007));
      px = e.clientX; py = e.clientY;
    });
    canvasWrap.addEventListener('pointerup', () => { dragging = false; });
    canvasWrap.addEventListener('pointercancel', () => { dragging = false; });
    canvasWrap.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); tAz -= 0.18; }
      else if (e.key === 'ArrowRight') { e.preventDefault(); tAz += 0.18; }
      else if (e.key === 'ArrowUp') { e.preventDefault(); tEl = Math.min(1.05, tEl + 0.14); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); tEl = Math.max(-0.15, tEl - 0.14); }
      else if (e.key === 'r' || e.key === 'R') selectPart('overview');
    });

    function resize() {
      const r = canvasWrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvasWrap);

    function tick(ts) {
      raf = null;
      if (!inView || document.hidden) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      az += (tAz - az) * 0.12;
      el += (tEl - el) * 0.12;
      dist += (tDist - dist) * 0.12;
      camera.position.set(Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
      camera.lookAt(0, -0.1, 0);
      update(dt, { sunLevel: preset.sun, tempC: tempCur, fanOn });
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && inView && !document.hidden) { lastTs = 0; raf = requestAnimationFrame(tick); } }

    new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) start(); }, { threshold: 0.05 }).observe(host);
    document.addEventListener('visibilitychange', start);

    syncState();
    start();
  }

  if ('IntersectionObserver' in window) {
    const bootIO = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) { bootIO.disconnect(); mountViewer(); }
    }, { rootMargin: '220px 0px' });
    bootIO.observe(host);
  } else {
    mountViewer();
  }
})();
