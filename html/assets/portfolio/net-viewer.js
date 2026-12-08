/* Lazy-loaded interactive 3D Network Topology viewer.
   Mounts on #net-3d-host on desktop (>=768px, no reduced motion).
   Controls: Cut/Restore Fiber failover, Device Anatomy focus views, Pause/Spin, keyboard orbit. */

(function () {
  'use strict';

  const host = document.getElementById('net-3d-host');
  if (!host) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.matchMedia('(max-width: 767px)').matches;
  if (reduced || isPhone) return;

  const ANATOMY = [
    { id: 'overview', name: 'Overview', az: 0.25, el: 0.56, dist: 7.4, look: [0, -0.2, 0.1], spec: 'Full studio network: WAN fiber + zero-idle backup -> MikroTik hEX -> Ruijie 8-port switch -> BE5100 AP, Orange Pi, NAS DXP2800 & edge switch.' },
    { id: 'wan-isp', name: 'WAN / ISP', az: -0.45, el: 0.46, dist: 4.4, look: [-2.3, -0.05, -1.2], spec: 'Primary PLDT fiber feed plus a backup cellular modem that stays powered off until MikroTik Netwatch detects a drop.' },
    { id: 'mikrotik-hex', name: 'MikroTik hEX', az: -0.15, el: 0.42, dist: 3.4, look: [-0.35, -0.34, -1.15], spec: 'MikroTik hEX (RB750Gr3): CAKE/FQ-CoDel queue trees, Netwatch failover, WireGuard VPN, and VLAN routing.' },
    { id: 'core-switch', name: 'Core Switch', az: 0.12, el: 0.44, dist: 3.5, look: [-0.1, -0.38, 0.08], spec: 'Ruijie Reyee RG-ES208GC 8-port managed Gigabit switch distributing VLAN trunks to APs, servers, and downstream drops.' },
    { id: 'ruijie-be5100', name: 'Ruijie BE5100', az: -0.35, el: 0.4, dist: 3.6, look: [-2.3, -0.1, 1.25], spec: 'Ruijie Reyee BE5100 Pro Wi-Fi 7 access point with 5 paddle antennas delivering low-latency wireless coverage.' },
    { id: 'orange-pi', name: 'Orange Pi', az: 0.2, el: 0.52, dist: 2.9, look: [-0.55, -0.45, 1.38], spec: 'Orange Pi Zero 3 running Flask/Docker automation: toggles Tuya backup plugs over LAN, polls solar inverter & serves dashboards.' },
    { id: 'nas-dxp2800', name: 'NAS DXP2800', az: 0.58, el: 0.34, dist: 3.8, look: [1.95, 0.02, 0.95], spec: 'UGREEN NASync DXP2800 2-bay Unraid server hosting rmdonesa.com, backups, CCTV streams, and local Docker services.' },
  ];

  let mounted = false;

  async function mountViewer() {
    if (mounted) return;
    mounted = true;

    let THREE, createNetworkTopologyScene;
    try {
      const threeUrl = new URL(host.dataset.threeUrl || '/automation/js/three/three.module.min.js', document.baseURI).href;
      const modelUrl = new URL(host.dataset.modelUrl || '/assets/portfolio/net-3d.js', document.baseURI).href;
      [THREE, { createNetworkTopologyScene }] = await Promise.all([import(threeUrl), import(modelUrl)]);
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
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 45);
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.4));
    const key = new THREE.DirectionalLight(0xffffff, 2.35);
    key.position.set(4.5, 7, 5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x7dd3fc, 1.05);
    fill.position.set(-5, 3, 4);
    scene.add(fill);

    const { group, update } = createNetworkTopologyScene(THREE);
    scene.add(group);

    host.classList.add('is-3d');
    const canvasWrap = document.createElement('div');
    canvasWrap.className = 'scene-3d-canvas';
    canvasWrap.tabIndex = 0;
    canvasWrap.setAttribute('role', 'img');
    canvasWrap.setAttribute('aria-label', 'Interactive 3D network topology: WAN to MikroTik hEX to Ruijie switch, BE5100 AP, Orange Pi and NAS DXP2800. Drag or use arrow keys to rotate.');
    canvasWrap.appendChild(renderer.domElement);

    const badge = document.createElement('div');
    badge.className = 'scene-3d-badge';
    badge.innerHTML =
      '<span class="scene-pill ok" id="net-wan-pill">WAN1: PLDT Fiber (Active)</span>' +
      '<span class="scene-pill" id="net-bak-pill">Backup: 0 W Standby</span>';

    const hud = document.createElement('div');
    hud.className = 'scene-3d-hud';
    hud.innerHTML =
      '<span class="scene-3d-tag" id="net-label">Drag to inspect · Network Topology</span>' +
      '<div class="scene-3d-btns">' +
      '<button type="button" class="viz-btn" id="net-failover" aria-pressed="false">Cut Fiber</button>' +
      '<button type="button" class="viz-btn" id="net-spin" aria-pressed="true">Pause</button>' +
      '<button type="button" class="viz-btn" id="net-reset">Reset</button>' +
      '</div>';

    host.appendChild(badge);
    host.appendChild(canvasWrap);
    host.appendChild(hud);

    const anatomy = document.createElement('div');
    anatomy.className = 'scene-anatomy';
    anatomy.innerHTML =
      '<div class="scene-anatomy-row" role="group" aria-label="Network device anatomy">' +
      ANATOMY.map((a, i) => `<button type="button" class="scene-part-btn" data-part="${a.id}" aria-pressed="${i === 0}">${a.name}</button>`).join('') +
      '</div>' +
      `<p class="scene-spec-line" aria-live="polite"><strong>${ANATOMY[0].name}:</strong> ${ANATOMY[0].spec}</p>`;
    host.insertAdjacentElement('afterend', anatomy);

    let fiberDown = false;
    let idlePaused = false;
    let az = ANATOMY[0].az, el = ANATOMY[0].el, dist = ANATOMY[0].dist;
    let tAz = az, tEl = el, tDist = dist;
    const lookCur = new THREE.Vector3(...ANATOMY[0].look);
    const lookTgt = new THREE.Vector3(...ANATOMY[0].look);
    let dragging = false, px = 0, py = 0, inView = true, raf = null, lastTs = 0;

    const wanPill = badge.querySelector('#net-wan-pill');
    const bakPill = badge.querySelector('#net-bak-pill');
    const foBtn = hud.querySelector('#net-failover');
    const spinBtn = hud.querySelector('#net-spin');
    const partBtns = [...anatomy.querySelectorAll('.scene-part-btn')];
    const specLine = anatomy.querySelector('.scene-spec-line');
    const labelEl = hud.querySelector('#net-label');

    function syncFailover() {
      foBtn.setAttribute('aria-pressed', String(fiberDown));
      foBtn.textContent = fiberDown ? 'Restore Fiber' : 'Cut Fiber';
      foBtn.classList.toggle('is-fault', fiberDown);
      wanPill.textContent = fiberDown ? 'WAN1: Fiber Dropped' : 'WAN1: PLDT Fiber (Active)';
      wanPill.className = 'scene-pill ' + (fiberDown ? 'fault' : 'ok');
      bakPill.textContent = fiberDown ? 'Backup: Powered via LAN (Active)' : 'Backup: 0 W Standby';
      bakPill.className = 'scene-pill ' + (fiberDown ? 'warn' : '');
    }

    function syncSpin() {
      spinBtn.setAttribute('aria-pressed', String(!idlePaused));
      spinBtn.textContent = idlePaused ? 'Spin' : 'Pause';
    }

    function selectPart(id) {
      const a = ANATOMY.find((x) => x.id === id) || ANATOMY[0];
      tAz = a.az; tEl = a.el; tDist = a.dist;
      lookTgt.set(...a.look);
      idlePaused = a.id !== 'overview';
      syncSpin();
      partBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.part === a.id)));
      specLine.innerHTML = `<strong>${a.name}:</strong> ${a.spec}`;
      labelEl.textContent = a.id === 'overview' ? 'Drag to inspect · Network Topology' : a.name;
    }

    foBtn.addEventListener('click', () => { fiberDown = !fiberDown; syncFailover(); });
    spinBtn.addEventListener('click', () => { idlePaused = !idlePaused; syncSpin(); });
    hud.querySelector('#net-reset').addEventListener('click', () => { fiberDown = false; syncFailover(); selectPart('overview'); });
    partBtns.forEach((b) => b.addEventListener('click', () => selectPart(b.dataset.part)));

    canvasWrap.addEventListener('pointerdown', (e) => { dragging = true; idlePaused = true; syncSpin(); px = e.clientX; py = e.clientY; canvasWrap.setPointerCapture(e.pointerId); });
    canvasWrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      tAz -= (e.clientX - px) * 0.008;
      tEl = Math.max(0.12, Math.min(1.15, tEl + (e.clientY - py) * 0.007));
      px = e.clientX; py = e.clientY;
    });
    canvasWrap.addEventListener('pointerup', () => { dragging = false; });
    canvasWrap.addEventListener('pointercancel', () => { dragging = false; });
    canvasWrap.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); idlePaused = true; tAz -= 0.18; }
      else if (e.key === 'ArrowRight') { e.preventDefault(); idlePaused = true; tAz += 0.18; }
      else if (e.key === 'ArrowUp') { e.preventDefault(); idlePaused = true; tEl = Math.min(1.15, tEl + 0.14); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); idlePaused = true; tEl = Math.max(0.12, tEl - 0.14); }
      else if (e.key === ' ') { e.preventDefault(); idlePaused = !idlePaused; }
      else if (e.key === 'r' || e.key === 'R') { selectPart('overview'); return; }
      else return;
      syncSpin();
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
      if (!dragging && !idlePaused) tAz += 0.0024;
      az += (tAz - az) * 0.12;
      el += (tEl - el) * 0.12;
      dist += (tDist - dist) * 0.12;
      lookCur.lerp(lookTgt, 0.12);
      camera.position.set(
        lookCur.x + Math.sin(az) * Math.cos(el) * dist,
        lookCur.y + Math.sin(el) * dist,
        lookCur.z + Math.cos(az) * Math.cos(el) * dist
      );
      camera.lookAt(lookCur);
      update(dt, { fiberDown });
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && inView && !document.hidden) { lastTs = 0; raf = requestAnimationFrame(tick); } }

    new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) start(); }, { threshold: 0.05 }).observe(host);
    document.addEventListener('visibilitychange', start);

    syncFailover();
    syncSpin();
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
