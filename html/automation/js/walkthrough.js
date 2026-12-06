/* Scroll-driven 3D walkthrough controller for /automation/#hardware.
   Desktop (>=768px, motion allowed) mounts a lazy-loaded Three.js scene driven by
   scroll progress through 4 beats: Doorway -> Corner Wall Rack -> Operator -> Phone Dashboard.
   Mobile & reduced-motion keep the static story cards + interactive phone dashboard. */

(function () {
  'use strict';

  const section = document.getElementById('wt-root');
  const stage = document.getElementById('wt-stage');
  const phoneWrap = document.getElementById('wt-phone-wrap');
  const captionTitle = document.getElementById('wt-cap-title');
  const captionBody = document.getElementById('wt-cap-body');
  const progressBar = document.getElementById('wt-progress-fill');
  const chapBtns = Array.from(document.querySelectorAll('.wt-chap-btn'));
  if (!section || !stage) return;

  const BEATS = [
    {
      at: 0.06,
      title: '01 · Step Inside the Utility Room',
      body: 'Every site build starts with one clean room footprint — no loose modems or dangling power bricks.',
    },
    {
      at: 0.44,
      title: '02 · Wall-Bolted 5U Rack & Internal Modules',
      body: 'Bolted straight to the corner wall — explodes open to reveal the MikroTik hEX, Orange Pi Zero 3, 4-ch optocoupled relays, managed switch, and 12V PSU inside.',
    },
    {
      at: 0.72,
      title: '03 · Rack to Pocket Over Local LAN',
      body: 'No cloud lock-in. The Orange Pi serves a fast local web dashboard straight to any phone on the network.',
    },
    {
      at: 0.96,
      title: '04 · Live Solutions Dashboard',
      body: 'Switch tabs below to test Solar cooling, Multi-WAN failover, 4-channel relays (watch the rack LEDs), and the 24V DC UPS.',
    },
  ];

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.matchMedia('(max-width: 767px)').matches;
  if (reduced || isPhone) return;

  let mounted = false;

  async function mountWalkthrough() {
    if (mounted) return;
    mounted = true;

    let THREE, createWalkthroughRoom, createCornerWallRack;
    try {
      const base = document.baseURI;
      [THREE, { createWalkthroughRoom }, { createCornerWallRack }] = await Promise.all([
        import(new URL('./js/three/three.module.min.js', base).href),
        import(new URL('./js/walkthrough-room.js', base).href),
        import(new URL('./js/walkthrough-rack.js', base).href),
      ]);
    } catch {
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070c15);
    scene.fog = new THREE.Fog(0x070c15, 6.5, 14.5);

    const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.08, 30);

    // Balanced architectural + hardware studio lighting
    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 1.8);
    key.position.set(2.4, 4.5, 3.8);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x38bdf8, 0.95);
    fill.position.set(-3.2, 2.8, 1.2);
    scene.add(fill);

    const room = createWalkthroughRoom(THREE);
    scene.add(room.group);

    const rack = createCornerWallRack(THREE);
    rack.group.position.set(-2.05, 1.48, -2.68);
    rack.group.rotation.y = 0.0;
    scene.add(rack.group);

    // Sync phone relay toggles to the 3D rack's optocoupled relay LEDs
    window.__WT_ON_RELAY__ = (idx, on) => rack.setRelayState(idx, on);

    section.classList.add('is-3d');
    const canvasWrap = document.getElementById('wt-canvas-wrap');
    canvasWrap.appendChild(renderer.domElement);

    // Smooth 4-beat camera spline (position + lookAt)
    const camPosCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.58, 1.54, 4.75),   // 0.00 Outside ajar doorway
      new THREE.Vector3(0.35, 1.54, 1.95),   // 0.22 Passing through open door
      new THREE.Vector3(-0.95, 1.72, -0.45), // 0.45 Approaching bolted 5U rack
      new THREE.Vector3(-1.18, 1.76, -0.95), // 0.58 Exploded rack close-up (3/4 angle)
      new THREE.Vector3(2.15, 1.54, 0.45),   // 0.78 Over operator's right shoulder
      new THREE.Vector3(-0.15, 1.66, -0.35), // 1.00 Exploded rack left + phone dashboard right
    ]);

    const camLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.28, 1.38, 1.5),
      new THREE.Vector3(-1.35, 1.48, -1.85),
      new THREE.Vector3(-2.05, 1.46, -2.6),
      new THREE.Vector3(-2.05, 1.44, -2.55),
      new THREE.Vector3(0.15, 1.38, -1.25),
      new THREE.Vector3(-1.35, 1.44, -2.35),
    ]);

    let targetT = 0, curT = 0, manualOverride = false;
    let mouseX = 0, mouseY = 0;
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

    function readScrollProgress() {
      const track = document.getElementById('wt-track');
      if (!track) return 0;
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / total));
    }

    function updateUi(t) {
      if (progressBar) progressBar.style.width = (t * 100).toFixed(1) + '%';
      const beatIdx = t < 0.24 ? 0 : t < 0.62 ? 1 : t < 0.82 ? 2 : 3;
      const b = BEATS[beatIdx];
      if (captionTitle && captionTitle.textContent !== b.title) {
        captionTitle.textContent = b.title;
        captionBody.textContent = b.body;
      }
      chapBtns.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === beatIdx);
        btn.setAttribute('aria-current', i === beatIdx ? 'step' : 'false');
      });
      if (phoneWrap) {
        phoneWrap.classList.toggle('is-docked', t >= 0.78);
      }
    }

    function applyScene(t, nowSec) {
      room.setDoorOpen(Math.min(1, t / 0.22));
      // Smoothly explode the bolted 5U rack open on Beat 2 and keep internal modules visible through Beat 4
      const exp = Math.max(0, Math.min(1, (t - 0.3) / 0.22));
      rack.setExplode(exp * 0.85);
      rack.pulseLeds(nowSec);

      const pos = camPosCurve.getPoint(t);
      const look = camLookCurve.getPoint(t);
      camera.position.set(pos.x + mouseX * 0.08, pos.y + mouseY * 0.05, pos.z);
      camera.lookAt(look);
      updateUi(t);
    }

    window.addEventListener('scroll', () => {
      if (!manualOverride) targetT = readScrollProgress();
    }, { passive: true });

    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouseY = -((e.clientY - r.top) / r.height - 0.5) * 2;
    });

    chapBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        manualOverride = false;
        const track = document.getElementById('wt-track');
        if (!track) return;
        const total = Math.max(1, track.offsetHeight - window.innerHeight);
        const top = window.scrollY + track.getBoundingClientRect().top + BEATS[idx].at * total;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });

    function tick(now) {
      raf = null;
      if (!inView || document.hidden) return;
      curT += (targetT - curT) * 0.11;
      applyScene(curT, now * 0.001);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }

    function start() { if (!raf && inView && !document.hidden) raf = requestAnimationFrame(tick); }

    const io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView) start();
    }, { threshold: 0.02 });
    io.observe(section);
    document.addEventListener('visibilitychange', start);

    // Deterministic verification hook for Playwright screenshots
    window.__WALKTHROUGH__ = {
      setProgress(t) {
        manualOverride = true;
        curT = targetT = Math.max(0, Math.min(1, t));
        applyScene(curT, 1.5);
        renderer.render(scene, camera);
      },
      getBeat() {
        return curT < 0.24 ? 0 : curT < 0.62 ? 1 : curT < 0.82 ? 2 : 3;
      },
      selectTab(id) { window.__WT_DASH__ && window.__WT_DASH__.selectTab(id); },
      toggleRelay(i) { window.__WT_DASH__ && window.__WT_DASH__.toggleRelay(i); },
    };

    targetT = curT = readScrollProgress();
    applyScene(curT, 0);
    renderer.render(scene, camera);
    start();
  }

  if ('IntersectionObserver' in window) {
    const bootIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        bootIO.disconnect();
        mountWalkthrough();
      }
    }, { rootMargin: '300px 0px' });
    bootIO.observe(section);
  } else {
    mountWalkthrough();
  }
})();
