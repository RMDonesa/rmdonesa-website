/* View-only 3D model viewer for printed parts.
   Markup: <div class="stl-stage" data-mesh="/path/part.mesh" data-label="Part name"></div>
   Each stage shows a "View 3D model" button; Three.js and the mesh load only on click.
   Meshes are RMQ1 files made by scripts/stl2mesh.py (quantized, not printable as-is).
   Drag or arrow keys rotate, wheel or +/- zoom, Reset returns to the start view. */
(function () {
  'use strict';
  const stages = document.querySelectorAll('.stl-stage[data-mesh]');
  if (!stages.length) return;
  const THREE_URL = '/automation/js/three/three.module.min.js';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let threePromise = null;

  stages.forEach((stage) => {
    const label = stage.dataset.label || '3D model';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'viz-btn stl-load';
    btn.textContent = 'View 3D model';
    btn.setAttribute('aria-label', 'View 3D model: ' + label);
    stage.appendChild(btn);
    btn.addEventListener('click', () => mount(stage, btn, label));
  });

  function parseMesh(buf) {
    const dv = new DataView(buf);
    if (dv.getUint32(0, false) !== 0x524d5131) throw new Error('bad mesh'); // "RMQ1"
    const count = dv.getUint32(4, true);
    const lo = [0, 1, 2].map((i) => dv.getFloat32(8 + 4 * i, true));
    const step = [0, 1, 2].map((i) => dv.getFloat32(20 + 4 * i, true));
    const q = new Uint16Array(buf, 32, count * 9);
    const pos = new Float32Array(count * 9);
    for (let i = 0; i < pos.length; i++) pos[i] = lo[i % 3] + q[i] * step[i % 3];
    return pos;
  }

  async function mount(stage, btn, label) {
    btn.disabled = true;
    btn.textContent = 'Loading…';
    let THREE, pos, renderer;
    try {
      threePromise = threePromise || import(THREE_URL);
      const [mod, res] = await Promise.all([threePromise, fetch(stage.dataset.mesh)]);
      if (!res.ok) throw new Error('mesh ' + res.status);
      THREE = mod;
      pos = parseMesh(await res.arrayBuffer());
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Could not load the model. Try again';
      return;
    }
    btn.remove();
    stage.classList.add('is-3d');

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 1, 5000);
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(1, 1.6, 1.2);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7dd3fc, 0.9);
    rim.position.set(-1.2, 0.6, -1);
    scene.add(rim);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.rotateX(-Math.PI / 2); // STL is Z-up, the scene is Y-up
    geo.computeVertexNormals();
    geo.computeBoundingBox();
    const center = geo.boundingBox.getCenter(new THREE.Vector3());
    geo.translate(-center.x, -center.y, -center.z);
    const radius = geo.boundingBox.getSize(new THREE.Vector3()).length() / 2;
    scene.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3b4558, roughness: 0.62, metalness: 0.05 })));

    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', '3D model of ' + label + '. Drag or use arrow keys to rotate, plus and minus to zoom.');
    stage.appendChild(canvas);
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'viz-btn stl-reset';
    reset.textContent = 'Reset';
    stage.appendChild(reset);

    const START = { az: -0.6, el: 0.45, zoom: 1 };
    let az = START.az, el = START.el, zoom = START.zoom;
    let tAz = az, tEl = el, tZoom = zoom, spin = !reduced, drag = null, raf = null, inView = true;

    function resize() {
      const w = Math.max(1, stage.clientWidth), h = Math.max(1, stage.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      kick();
    }
    function frame() {
      raf = null;
      if (spin) tAz += 0.004;
      az += (tAz - az) * 0.15; el += (tEl - el) * 0.15; zoom += (tZoom - zoom) * 0.15;
      const d = (radius / Math.sin((camera.fov * Math.PI) / 360)) * 1.05 * zoom;
      camera.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      const moving = spin || Math.abs(tAz - az) + Math.abs(tEl - el) + Math.abs(tZoom - zoom) > 1e-4;
      if (moving && inView && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    const rotate = (dx, dy) => { spin = false; tAz -= dx; tEl = Math.max(-1.2, Math.min(1.4, tEl + dy)); kick(); };
    const zoomBy = (f) => { spin = false; tZoom = Math.max(0.45, Math.min(2.2, tZoom * f)); kick(); };

    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag) return;
      rotate((e.clientX - drag.x) * 0.009, (e.clientY - drag.y) * 0.007);
      drag = { x: e.clientX, y: e.clientY };
    });
    const end = () => { drag = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
    canvas.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
      if (k) { e.preventDefault(); rotate(k[0], k[1]); }
      else if (e.key === '+' || e.key === '=') zoomBy(0.9);
      else if (e.key === '-') zoomBy(1.1);
    });
    reset.addEventListener('click', () => { tAz = START.az; tEl = START.el; tZoom = START.zoom; spin = !reduced; kick(); });

    new IntersectionObserver((en) => { inView = en[0].isIntersecting; if (inView) kick(); }).observe(stage);
    document.addEventListener('visibilitychange', kick);
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
    resize();
    canvas.focus({ preventScroll: true });
  }
})();
