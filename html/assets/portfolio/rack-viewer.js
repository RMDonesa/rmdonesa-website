/* Lazy-loaded interactive 3D viewer for the 5U Modular Printed Rack.
   - Desktop only (>=768px) and skipped under prefers-reduced-motion (keeps static rack-5u.jpg).
   - Loads html/automation/js/three/three.module.min.js only when scrolled near viewport.
   - Drag or arrow keys to rotate, Photo/3D compare, Pause/Spin, Explode/Reset, Anatomy presets. */

(function () {
  'use strict';

  const host = document.getElementById('rack-3d-host');
  if (!host) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.matchMedia('(max-width: 767px)').matches;
  if (reduced || isPhone) return;

  const ANATOMY = [
    { id: 'overview', name: 'Overview', az: -0.46, el: 0.36, exp: 0, spec: '5U PETG modular rack housing router, switch, Orange Pi, relays and 12-way DC bus.' },
    { id: 'top-cooling-deck', name: 'Top Fan', az: -0.35, el: 0.92, exp: 0.25, spec: 'Top exhaust fan deck behind a white spiral grille, flanked by integrated carry handles.' },
    { id: 'upper-modular-bay', name: 'Faceplates', az: -0.18, el: 0.22, exp: 0.35, spec: 'Numbered screw-on PETG plates for Orange Pi ports, RJ45 keystones and DC barrel leads.' },
    { id: 'lower-switch-bay', name: 'Switch Bay', az: 0.12, el: -0.08, exp: 0.35, spec: '8-port managed Gigabit switch mounted low with a recessed cable pass-through slot.' },
    { id: 'dc-terminal-strip', name: '12-Way DC Bus', az: -0.22, el: -0.24, exp: 0.4, spec: 'Translucent 12-way screw terminal block distributing DC power without wall adapters.' },
    { id: 'rj45-patch-jumpers', name: 'Patch Jumpers', az: 0.38, el: 0.12, exp: 0.5, spec: 'Short slim RJ45 jumpers linking front keystones and Orange Pi straight to switch ports.' },
    { id: 'internal-modules', name: 'Internals', az: 0.62, el: 0.32, exp: 1, spec: 'Exploded internal bay: MikroTik router, Orange Pi controller, relay board, PSU and buck converter.' },
  ];

  let mounted = false;

  async function mountViewer() {
    if (mounted) return;
    mounted = true;

    let THREE, createFiveURackModel;
    try {
      const threeUrl = new URL(host.dataset.threeUrl || './js/three/three.module.min.js', document.baseURI).href;
      const modelUrl = new URL(host.dataset.modelUrl || '../assets/portfolio/rack-3d.js', document.baseURI).href;
      [THREE, { createFiveURackModel }] = await Promise.all([import(threeUrl), import(modelUrl)]);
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
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x263248, 1.35));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4.2, 5.8, 5.2);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x7dd3fc, 1.15);
    fill.position.set(-4.8, 2.2, 3.2);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xbae6fd, 1.65);
    rim.position.set(-1.5, 3.8, -5.5);
    scene.add(rim);

    const { group, parts, setExplode, pulseLeds } = createFiveURackModel(THREE);
    scene.add(group);

    host.classList.add('is-3d');
    const canvasWrap = document.createElement('div');
    canvasWrap.className = 'rack-3d-canvas';
    canvasWrap.tabIndex = 0;
    canvasWrap.setAttribute('role', 'img');
    canvasWrap.setAttribute('aria-label', 'Interactive 3D model of the 5U printed rack. Drag or use arrow keys to rotate, Space to pause spin, E to explode, P to toggle photo.');
    canvasWrap.appendChild(renderer.domElement);

    const hud = document.createElement('div');
    hud.className = 'rack-3d-hud';
    hud.innerHTML =
      '<span class="rack-3d-tag" id="rack-part-label">Drag or use arrows · 5U Printed Rack</span>' +
      '<div class="rack-3d-btns">' +
      '<button type="button" class="viz-btn" id="rack-photo-btn" aria-pressed="false">Photo</button>' +
      '<button type="button" class="viz-btn" id="rack-spin-btn" aria-pressed="true">Pause</button>' +
      '<button type="button" class="viz-btn" id="rack-explode" aria-pressed="false">Explode</button>' +
      '<button type="button" class="viz-btn" id="rack-reset">Reset</button>' +
      '</div>';

    host.appendChild(canvasWrap);
    host.appendChild(hud);

    // Mount interactive Hardware Anatomy inspector bar directly below stage
    const anatomyBar = document.createElement('div');
    anatomyBar.className = 'rack-anatomy';
    anatomyBar.innerHTML =
      '<div class="rack-anatomy-chips" role="group" aria-label="Rack hardware anatomy">' +
      ANATOMY.map((a, idx) =>
        `<button type="button" class="rack-part-btn" data-part="${a.id}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${a.name}</button>`
      ).join('') +
      '</div>' +
      `<p class="rack-spec-line" aria-live="polite"><strong>${ANATOMY[0].name}:</strong> ${ANATOMY[0].spec}</p>`;
    host.insertAdjacentElement('afterend', anatomyBar);

    const DEFAULT_AZ = -0.46, DEFAULT_EL = 0.36, DEFAULT_DIST = 5.85;
    let az = DEFAULT_AZ, el = DEFAULT_EL, dist = DEFAULT_DIST;
    let targetAz = DEFAULT_AZ, targetEl = DEFAULT_EL;
    let explodeTarget = 0, explodeCur = 0;
    let dragging = false, moved = false, px = 0, py = 0, idlePaused = false, showPhoto = false;
    let inView = true, raf = null;

    const labelEl = hud.querySelector('#rack-part-label');
    const photoBtn = hud.querySelector('#rack-photo-btn');
    const spinBtn = hud.querySelector('#rack-spin-btn');
    const expBtn = hud.querySelector('#rack-explode');
    const rstBtn = hud.querySelector('#rack-reset');
    const specLine = anatomyBar.querySelector('.rack-spec-line');
    const partBtns = [...anatomyBar.querySelectorAll('.rack-part-btn')];

    function syncControls() {
      expBtn.setAttribute('aria-pressed', String(explodeTarget > 0.5));
      expBtn.textContent = explodeTarget > 0.5 ? 'Assemble' : 'Explode';
      spinBtn.setAttribute('aria-pressed', String(!idlePaused));
      spinBtn.textContent = idlePaused ? 'Spin' : 'Pause';
      photoBtn.setAttribute('aria-pressed', String(showPhoto));
      photoBtn.textContent = showPhoto ? '3D View' : 'Photo';
      host.classList.toggle('show-photo', showPhoto);
    }

    function selectAnatomy(id, autoMove = true) {
      const item = ANATOMY.find((a) => a.id === id) || ANATOMY[0];
      partBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.part === item.id)));
      specLine.innerHTML = `<strong>${item.name}:</strong> ${item.spec}`;
      labelEl.textContent = item.id === 'overview' ? 'Drag or use arrows · 5U Printed Rack' : item.name;
      if (autoMove) {
        if (showPhoto) showPhoto = false;
        targetAz = item.az;
        targetEl = item.el;
        explodeTarget = item.exp;
        idlePaused = item.id !== 'overview';
        syncControls();
        start();
      }
    }

    partBtns.forEach((btn) => btn.addEventListener('click', () => selectAnatomy(btn.dataset.part, true)));

    function resize() {
      const r = canvasWrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvasWrap);

    function updateCamera() {
      const d = dist + explodeCur * 1.95;
      camera.position.set(
        Math.sin(az) * Math.cos(el) * d,
        Math.sin(el) * d,
        Math.cos(az) * Math.cos(el) * d
      );
      camera.lookAt(0, -0.04, 0);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    function pickPart(ev) {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(parts, true);
      if (hits.length) {
        let obj = hits[0].object;
        while (obj && !obj.userData.label) obj = obj.parent;
        if (obj && obj.userData.label) {
          labelEl.textContent = obj.userData.label;
          const match = ANATOMY.find((a) => a.id === obj.name);
          if (match) selectAnatomy(match.id, false);
        }
      }
    }

    canvasWrap.addEventListener('pointerdown', (e) => {
      dragging = true; moved = false; idlePaused = true;
      px = e.clientX; py = e.clientY;
      canvasWrap.setPointerCapture(e.pointerId);
      syncControls();
    });
    canvasWrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - px, dy = e.clientY - py;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      px = e.clientX; py = e.clientY;
      targetAz -= dx * 0.0085;
      targetEl = Math.max(-0.45, Math.min(1.05, targetEl + dy * 0.007));
    });
    canvasWrap.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      if (!moved) pickPart(e);
    });
    canvasWrap.addEventListener('pointercancel', () => { dragging = false; });

    canvasWrap.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); idlePaused = true; targetAz -= 0.18; }
      else if (e.key === 'ArrowRight') { e.preventDefault(); idlePaused = true; targetAz += 0.18; }
      else if (e.key === 'ArrowUp') { e.preventDefault(); idlePaused = true; targetEl = Math.min(1.05, targetEl + 0.14); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); idlePaused = true; targetEl = Math.max(-0.45, targetEl - 0.14); }
      else if (e.key === ' ') { e.preventDefault(); idlePaused = !idlePaused; }
      else if (e.key === 'e' || e.key === 'E') { explodeTarget = explodeTarget > 0.5 ? 0 : 1; idlePaused = true; }
      else if (e.key === 'p' || e.key === 'P') { showPhoto = !showPhoto; }
      else if (e.key === 'r' || e.key === 'R') { selectAnatomy('overview', true); return; }
      else return;
      syncControls();
      start();
    });

    photoBtn.addEventListener('click', () => { showPhoto = !showPhoto; syncControls(); if (!showPhoto) start(); });
    spinBtn.addEventListener('click', () => { idlePaused = !idlePaused; syncControls(); start(); });
    expBtn.addEventListener('click', () => { explodeTarget = explodeTarget > 0.5 ? 0 : 1; idlePaused = true; syncControls(); start(); });
    rstBtn.addEventListener('click', () => selectAnatomy('overview', true));

    function tick(ts) {
      raf = null;
      if (!inView || document.hidden || showPhoto) return;
      if (!dragging && !idlePaused) targetAz += 0.0032;
      az += (targetAz - az) * 0.12;
      el += (targetEl - el) * 0.12;
      explodeCur += (explodeTarget - explodeCur) * 0.12;
      setExplode(explodeCur);
      if (typeof pulseLeds === 'function') pulseLeds((ts || 0) * 0.001);
      updateCamera();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }

    function start() { if (!raf && inView && !document.hidden && !showPhoto) raf = requestAnimationFrame(tick); }

    const io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) start();
    }, { threshold: 0.05 });
    io.observe(host);
    document.addEventListener('visibilitychange', start);

    window.__RACK_VIEWER__ = {
      setView(azDeg, elDeg, d) {
        idlePaused = true;
        az = targetAz = (azDeg * Math.PI) / 180;
        el = targetEl = (elDeg * Math.PI) / 180;
        if (d) dist = d;
        updateCamera();
        renderer.render(scene, camera);
      },
      setExplode(v) { explodeCur = explodeTarget = v; setExplode(v); updateCamera(); renderer.render(scene, camera); },
      selectPart(id) { selectAnatomy(id, true); },
      getPartNames() { return parts.map((p) => p.name); },
    };

    syncControls();
    updateCamera();
    renderer.render(scene, camera);
    start();
  }

  if ('IntersectionObserver' in window) {
    const bootIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { bootIO.disconnect(); mountViewer(); }
    }, { rootMargin: '220px 0px' });
    bootIO.observe(host);
  } else {
    mountViewer();
  }
})();
