/* Lazy-loaded interactive 3D viewer for the 5U Modular Printed Rack.
   - Desktop only (>=768px) and skipped under prefers-reduced-motion (keeps static rack-5u.jpg).
   - Loads html/automation/js/three/three.module.min.js only when scrolled near viewport.
   - Drag to rotate, gentle idle spin, Explode / Reset controls, click a part to inspect it. */

(function () {
  'use strict';

  const host = document.getElementById('rack-3d-host');
  if (!host) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.matchMedia('(max-width: 767px)').matches;
  if (reduced || isPhone) return; // keep lightweight static photo on phones & reduced motion

  let mounted = false;

  async function mountViewer() {
    if (mounted) return;
    mounted = true;

    let THREE, createFiveURackModel;
    try {
      const threeUrl = new URL(host.dataset.threeUrl || './js/three/three.module.min.js', document.baseURI).href;
      const modelUrl = new URL(host.dataset.modelUrl || '../assets/portfolio/rack-3d.js', document.baseURI).href;
      [THREE, { createFiveURackModel }] = await Promise.all([
        import(threeUrl),
        import(modelUrl),
      ]);
    } catch {
      return; // leave static photo cleanly in place
    }

    // Create WebGL renderer (bail gracefully to static photo if WebGL is unavailable)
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

    // Three-point studio hardware lighting + rear rim for clean 360-degree readability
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

    const { group, parts, setExplode } = createFiveURackModel(THREE);
    scene.add(group);

    // Build interactive stage over the static photo
    host.classList.add('is-3d');
    const canvasWrap = document.createElement('div');
    canvasWrap.className = 'rack-3d-canvas';
    canvasWrap.setAttribute('role', 'img');
    canvasWrap.setAttribute('aria-label', 'Interactive 3D model of the 5U printed modular network rack. Drag to rotate.');
    canvasWrap.appendChild(renderer.domElement);

    const hud = document.createElement('div');
    hud.className = 'rack-3d-hud';
    hud.innerHTML =
      '<span class="rack-3d-tag" id="rack-part-label">Drag to inspect · 5U Printed Rack</span>' +
      '<div class="rack-3d-btns">' +
      '<button type="button" class="viz-btn" id="rack-explode" aria-pressed="false">Explode</button>' +
      '<button type="button" class="viz-btn" id="rack-reset">Reset</button>' +
      '</div>';

    host.appendChild(canvasWrap);
    host.appendChild(hud);

    // Camera orbit state (shows white spiral top fan grille + 3/4 modular front + cables)
    const DEFAULT_AZ = -0.46;
    const DEFAULT_EL = 0.36;
    const DEFAULT_DIST = 5.85;
    let az = DEFAULT_AZ, el = DEFAULT_EL, dist = DEFAULT_DIST;
    let targetAz = DEFAULT_AZ, targetEl = DEFAULT_EL;
    let explodeTarget = 0, explodeCur = 0;
    let dragging = false, moved = false, px = 0, py = 0, idlePaused = false;
    let inView = true, raf = null;

    function resize() {
      const r = canvasWrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width));
      const h = Math.max(1, Math.round(r.height));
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

    // Raycast click to name clicked sub-assembly
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const labelEl = hud.querySelector('#rack-part-label');

    function pickPart(ev) {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(parts, true);
      if (hits.length) {
        let obj = hits[0].object;
        while (obj && !obj.userData.label) obj = obj.parent;
        if (obj && obj.userData.label) labelEl.textContent = obj.userData.label;
      }
    }

    canvasWrap.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = false;
      idlePaused = true;
      px = e.clientX;
      py = e.clientY;
      canvasWrap.setPointerCapture(e.pointerId);
    });
    canvasWrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      px = e.clientX;
      py = e.clientY;
      targetAz -= dx * 0.0085;
      targetEl = Math.max(-0.45, Math.min(1.05, targetEl + dy * 0.007));
    });
    canvasWrap.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      if (!moved) pickPart(e);
    });
    canvasWrap.addEventListener('pointercancel', () => { dragging = false; });

    const expBtn = hud.querySelector('#rack-explode');
    const rstBtn = hud.querySelector('#rack-reset');
    expBtn.addEventListener('click', () => {
      explodeTarget = explodeTarget > 0.5 ? 0 : 1;
      expBtn.setAttribute('aria-pressed', String(explodeTarget > 0.5));
      expBtn.textContent = explodeTarget > 0.5 ? 'Assemble' : 'Explode';
      idlePaused = true;
    });
    rstBtn.addEventListener('click', () => {
      targetAz = DEFAULT_AZ;
      targetEl = DEFAULT_EL;
      explodeTarget = 0;
      expBtn.setAttribute('aria-pressed', 'false');
      expBtn.textContent = 'Explode';
      labelEl.textContent = 'Drag to inspect · 5U Printed Rack';
      idlePaused = false;
    });

    function tick() {
      raf = null;
      if (!inView || document.hidden) return;
      if (!dragging && !idlePaused) targetAz += 0.0032;
      az += (targetAz - az) * 0.12;
      el += (targetEl - el) * 0.12;
      explodeCur += (explodeTarget - explodeCur) * 0.12;
      setExplode(explodeCur);
      updateCamera();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }

    function start() { if (!raf && inView && !document.hidden) raf = requestAnimationFrame(tick); }

    const io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) start();
    }, { threshold: 0.05 });
    io.observe(host);
    document.addEventListener('visibilitychange', start);

    // Deterministic verification handle for turntable / comparison renders
    window.__RACK_VIEWER__ = {
      setView(azDeg, elDeg, d) {
        idlePaused = true;
        az = targetAz = (azDeg * Math.PI) / 180;
        el = targetEl = (elDeg * Math.PI) / 180;
        if (d) dist = d;
        updateCamera();
        renderer.render(scene, camera);
      },
      setExplode(v) {
        explodeCur = explodeTarget = v;
        setExplode(v);
        updateCamera();
        renderer.render(scene, camera);
      },
      getPartNames() { return parts.map((p) => p.name); },
    };

    updateCamera();
    renderer.render(scene, camera);
    start();
  }

  // Lazy-mount only when the hardware section nears the viewport
  if ('IntersectionObserver' in window) {
    const bootIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        bootIO.disconnect();
        mountViewer();
      }
    }, { rootMargin: '220px 0px' });
    bootIO.observe(host);
  } else {
    mountViewer();
  }
})();
