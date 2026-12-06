/* Reusable procedural materials, FDM bump textures, and mechanical sub-parts
   for the 5U 3D-printed modular network rack (img2threejs). */

export function createFdmBumpTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal FDM layer ridges + micro-extrusion noise (deterministic)
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < 256; y += 2) {
    const shade = 114 + Math.floor(rand() * 24);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
    const groove = 96 + Math.floor(rand() * 14);
    ctx.fillStyle = `rgb(${groove},${groove},${groove})`;
    ctx.fillRect(0, y + 1, 256, 1);
  }

  for (let i = 0; i < 650; i++) {
    const x = Math.floor(rand() * 256);
    const y = Math.floor(rand() * 256);
    const v = 100 + Math.floor(rand() * 55);
    ctx.fillStyle = `rgba(${v},${v},${v},0.25)`;
    ctx.fillRect(x, y, 3, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

export function createRackMaterials(THREE) {
  const fdmBump = createFdmBumpTexture(THREE);
  return {
    petgBlack: new THREE.MeshStandardMaterial({
      color: 0x252b35,
      roughness: 0.58,
      metalness: 0.08,
      bumpMap: fdmBump,
      bumpScale: 0.009,
    }),
    petgPlate: new THREE.MeshStandardMaterial({
      color: 0x2b323e,
      roughness: 0.52,
      metalness: 0.1,
      bumpMap: fdmBump,
      bumpScale: 0.006,
    }),
    petgWhite: new THREE.MeshStandardMaterial({
      color: 0xe9edf2,
      roughness: 0.52,
      metalness: 0.02,
      bumpMap: fdmBump,
      bumpScale: 0.004,
    }),
    switchBody: new THREE.MeshStandardMaterial({
      color: 0x151920,
      roughness: 0.44,
      metalness: 0.25,
    }),
    steelScrew: new THREE.MeshStandardMaterial({
      color: 0xdbe2ec,
      roughness: 0.2,
      metalness: 0.92,
    }),
    portMetal: new THREE.MeshStandardMaterial({
      color: 0x9aa4b2,
      roughness: 0.28,
      metalness: 0.85,
    }),
    portVoid: new THREE.MeshStandardMaterial({
      color: 0x05070b,
      roughness: 0.9,
      metalness: 0.0,
    }),
    usbOrange: new THREE.MeshStandardMaterial({
      color: 0xd96b43,
      roughness: 0.45,
      metalness: 0.05,
    }),
    pvcBlack: new THREE.MeshStandardMaterial({
      color: 0x13161b,
      roughness: 0.46,
      metalness: 0.05,
    }),
    pvcRed: new THREE.MeshStandardMaterial({
      color: 0xc92a2a,
      roughness: 0.45,
      metalness: 0.05,
    }),
    nylonBlock: new THREE.MeshPhysicalMaterial({
      color: 0xe2e7ee,
      roughness: 0.36,
      metalness: 0.0,
      transmission: 0.14,
      thickness: 0.12,
      clearcoat: 0.2,
      clearcoatRoughness: 0.35,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xc9a85c,
      roughness: 0.32,
      metalness: 0.86,
    }),
    ledGreen: new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x22c55e,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    }),
    ledCyan: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    }),
    rj45Clear: new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      roughness: 0.18,
      metalness: 0.05,
      transmission: 0.48,
      thickness: 0.05,
    }),
    patchCyan: new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.42,
      metalness: 0.06,
    }),
  };
}

export function createRJ45Socket(THREE, mats, scale = 1, shielded = false) {
  const g = new THREE.Group();
  const w = 0.145 * scale;
  const h = 0.125 * scale;
  const d = 0.05 * scale;

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    shielded ? mats.portMetal : mats.petgBlack
  );
  g.add(bezel);

  // Recessed socket cavity + top tab notch
  const cavity = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.78, h * 0.7, d * 0.6),
    mats.portVoid
  );
  cavity.position.set(0, -h * 0.04, d * 0.28);
  g.add(cavity);

  const notch = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.36, h * 0.22, d * 0.6),
    mats.portVoid
  );
  notch.position.set(0, h * 0.32, d * 0.28);
  g.add(notch);

  // Tiny gold contact pins inside bottom of jack
  const pins = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.56, h * 0.09, 0.008),
    mats.brass
  );
  pins.position.set(0, -h * 0.26, d * 0.45);
  g.add(pins);

  return g;
}

export function createSpiralFanGrille(THREE, mats, radius = 0.56) {
  const g = new THREE.Group();

  // Dark fan housing & blades beneath white top plate
  const pit = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.98, radius * 0.98, 0.06, 36),
    mats.portVoid
  );
  pit.position.y = -0.04;
  g.add(pit);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, 0.045, 20),
    mats.switchBody
  );
  hub.position.y = -0.02;
  g.add(hub);

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 0.62, 0.014, 0.14),
      mats.switchBody
    );
    blade.position.set(Math.cos(a) * radius * 0.46, -0.025, Math.sin(a) * radius * 0.46);
    blade.rotation.set(0.32, -a, 0);
    g.add(blade);
  }

  // White concentric grille rings
  [0.24, 0.48, 0.72, 0.96].forEach((f) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius * f, 0.015, 8, 36),
      mats.petgWhite
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.008;
    g.add(ring);
  });

  // 10 curved spiral-vane grille ribs (distinctive top fan grille from photo)
  for (let i = 0; i < 10; i++) {
    const a0 = (i / 10) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 8; s++) {
      const t = s / 8;
      const r = radius * (0.22 + t * 0.75);
      const a = a0 + t * 0.92;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.009, Math.sin(a) * r));
    }
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.013, 6, false),
      mats.petgWhite
    );
    g.add(rib);
  }

  return g;
}

export function createCarryHandle(THREE, mats) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.56, 0);
  shape.lineTo(-0.4, 0.25);
  shape.lineTo(0.4, 0.25);
  shape.lineTo(0.56, 0);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-0.34, 0.04);
  hole.lineTo(-0.24, 0.17);
  hole.lineTo(0.24, 0.17);
  hole.lineTo(0.34, 0.04);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.center();

  const mesh = new THREE.Mesh(geo, mats.petgBlack);
  mesh.rotation.y = Math.PI / 2;
  return mesh;
}

export function createRJ45Plug(THREE, mats, bootMat) {
  const g = new THREE.Group();
  // Translucent RJ45 modular plug body inserted into socket (+Z outward)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.072, 0.08), mats.rj45Clear);
  head.position.z = 0.04;
  // Molded snagless strain-relief boot
  const boot = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.054, 0.075), bootMat || mats.pvcRed);
  boot.position.z = 0.105;
  g.add(head, boot);
  return g;
}

export function createBarrelPlug(THREE, mats, scale = 1) {
  const g = new THREE.Group();
  // Strain relief boot (ribbed)
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry((0.036 - i * 0.003) * scale, (0.038 - i * 0.003) * scale, 0.022 * scale, 12),
      mats.pvcBlack
    );
    rib.position.y = (0.095 - i * 0.025) * scale;
    g.add(rib);
  }
  // Molded plug grip
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.088 * scale, 0.15 * scale, 0.088 * scale),
    mats.pvcBlack
  );
  body.position.y = -0.055 * scale;
  g.add(body);
  // Metallic DC barrel tip + dark center bore
  const tip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026 * scale, 0.026 * scale, 0.09 * scale, 14),
    mats.portMetal
  );
  tip.position.y = -0.17 * scale;
  g.add(tip);
  const bore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012 * scale, 0.012 * scale, 0.012 * scale, 10),
    mats.portVoid
  );
  bore.position.y = -0.215 * scale;
  g.add(bore);
  return g;
}
