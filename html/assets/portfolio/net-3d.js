/* Procedural 3D Network Topology modeled from real hardware references:
   WAN (Fiber + Backup) -> MikroTik hEX -> Ruijie RG-ES208GC Switch
   -> branches to Ruijie BE5100 Pro AP, Orange Pi Zero 3, UGREEN NAS DXP2800, and Edge Switch. */

export function createNetworkTopologyScene(THREE) {
  const root = new THREE.Group();
  root.name = 'network-topology';

  const mats = {
    pad: new THREE.MeshStandardMaterial({ color: 0x0c1322, roughness: 0.88, metalness: 0.1 }),
    cloud: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.82 }),
    backup: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.48, metalness: 0.25 }),
    hexWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.34, metalness: 0.08 }),
    hexTeal: new THREE.MeshStandardMaterial({ color: 0x53b8b2, roughness: 0.36, metalness: 0.12 }),
    swDark: new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.48, metalness: 0.55 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 }),
    portVoid: new THREE.MeshStandardMaterial({ color: 0x05080f, roughness: 0.9 }),
    apBlack: new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.26, metalness: 0.22 }),
    apGloss: new THREE.MeshStandardMaterial({ color: 0x0d121a, roughness: 0.12, metalness: 0.4 }),
    pcbBlue: new THREE.MeshStandardMaterial({ color: 0x164e8c, roughness: 0.45, metalness: 0.18 }),
    chip: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5, metalness: 0.2 }),
    nasShell: new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.34, metalness: 0.72 }),
    nasTrim: new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.26, metalness: 0.82 }),
    nasBay: new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.38, metalness: 0.58 }),
    nasLatch: new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5, metalness: 0.2 }),
    usbBlue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3 }),
    ledGreen: new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x4ade80, emissiveIntensity: 1.5 }),
    ledCyan: new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 }),
    ledAmber: new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 1.4 }),
    ledOff: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 }),
    cableFiber: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 }),
    cableBackup: new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.45 }),
    cableLan: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 }),
    wifiRing: new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
  };

  // Bench floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.08, 4.8), mats.pad);
  floor.position.set(0, -0.58, 0);
  root.add(floor);

  // 1. WAN Cloud + Backup Modem (back-left)
  const wan = new THREE.Group();
  wan.name = 'wan-isp';
  wan.position.set(-2.55, 0.28, -1.25);
  [[-0.22, 0.02, 0, 0.24], [0.02, 0.14, 0, 0.3], [0.28, 0.02, 0, 0.22], [0.04, -0.02, 0.12, 0.22]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), mats.cloud);
    s.position.set(x, y, z);
    wan.add(s);
  });
  // Secondary backup cellular modem (sits beside cloud, powers up on failover)
  const modem = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.18), mats.backup);
  modem.position.set(0.72, -0.54, 0.1);
  wan.add(modem);
  const modemLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.02), mats.ledOff.clone());
  modemLed.position.set(0.72, -0.36, 0.2);
  wan.add(modemLed);
  root.add(wan);

  // 2. MikroTik hEX RB750Gr3 (back-center)
  const hex = new THREE.Group();
  hex.name = 'mikrotik-hex';
  hex.position.set(-0.35, -0.34, -1.15);
  hex.add(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 0.82), mats.hexWhite));
  const hexFace = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.22, 0.03), mats.hexTeal);
  hexFace.position.set(0, 0, 0.405);
  hex.add(hexFace);
  // 5 RJ45 ports on front teal faceplate + 5 top status LEDs (shared geometries)
  const hexPortGeo = new THREE.BoxGeometry(0.11, 0.11, 0.04);
  const hexLedGeo = new THREE.BoxGeometry(0.06, 0.018, 0.03);
  for (let i = 0; i < 5; i++) {
    const px = -0.14 + i * 0.15;
    const p = new THREE.Mesh(hexPortGeo, mats.portVoid);
    p.position.set(px, -0.01, 0.415);
    hex.add(p);
    const led = new THREE.Mesh(hexLedGeo, i === 0 ? mats.ledCyan.clone() : mats.ledGreen);
    led.position.set(px, 0.145, -0.26);
    hex.add(led);
  }
  const hexPwr = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), mats.portVoid);
  hexPwr.rotation.x = Math.PI / 2;
  hexPwr.position.set(-0.38, 0.01, 0.415);
  hex.add(hexPwr);
  root.add(hex);

  // 3. Ruijie RG-ES208GC 8-Port Managed Switch (center hub)
  const coreSw = new THREE.Group();
  coreSw.name = 'core-switch';
  coreSw.position.set(-0.1, -0.38, 0.08);
  coreSw.add(new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 0.78), mats.swDark));
  const shield = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 0.03), mats.metal);
  shield.position.set(-0.04, 0, 0.385);
  coreSw.add(shield);
  const swPortGeo = new THREE.BoxGeometry(0.1, 0.09, 0.04);
  const swLedGeo = new THREE.BoxGeometry(0.025, 0.02, 0.02);
  for (let i = 0; i < 8; i++) {
    const px = -0.58 + i * 0.154;
    const port = new THREE.Mesh(swPortGeo, mats.portVoid);
    port.position.set(px, -0.005, 0.395);
    coreSw.add(port);
    const led = new THREE.Mesh(swLedGeo, mats.ledGreen);
    led.position.set(px - 0.03, 0.048, 0.4);
    coreSw.add(led);
  }
  root.add(coreSw);

  // 4. Ruijie Reyee BE5100 Pro Wi-Fi 7 AP (front-left)
  const ap = new THREE.Group();
  ap.name = 'ruijie-be5100';
  ap.position.set(-2.3, -0.4, 1.25);
  ap.add(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.16, 0.74), mats.apBlack));
  const apTop = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.66), mats.apGloss);
  apTop.position.y = 0.085;
  ap.add(apTop);
  // Signature front recessed green LED status bar
  const apBar = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.02), mats.ledGreen);
  apBar.position.set(0, -0.01, 0.375);
  ap.add(apBar);
  // 5 tall flat paddle antennas (3 rear + 2 side)
  [-0.44, 0, 0.44].forEach((ax) => {
    const ant = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 0.03), mats.apBlack);
    ant.position.set(ax, 0.42, -0.34);
    ap.add(ant);
  });
  [-0.61, 0.61].forEach((ax) => {
    const ant = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.68, 0.11), mats.apBlack);
    ant.position.set(ax, 0.36, 0.02);
    ap.add(ant);
  });
  const wifiRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.5, 28), mats.wifiRing);
  wifiRing.rotation.x = -Math.PI / 2;
  wifiRing.position.y = 0.55;
  ap.add(wifiRing);
  root.add(ap);

  // 5. Orange Pi Zero 3 (front-center-left)
  const opi = new THREE.Group();
  opi.name = 'orange-pi';
  opi.position.set(-0.55, -0.48, 1.38);
  opi.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.58), mats.pcbBlue));
  const h618 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.18), mats.chip);
  h618.position.set(-0.04, 0.045, 0);
  opi.add(h618);
  const opiEth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.18), mats.metal);
  opiEth.position.set(0.22, 0.1, -0.15);
  opi.add(opiEth);
  const gpio = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.07), mats.chip);
  gpio.position.set(-0.04, 0.06, 0.22);
  opi.add(gpio);
  const opiLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.04), mats.ledGreen);
  opiLed.position.set(-0.24, 0.045, 0.08);
  opi.add(opiLed);
  root.add(opi);

  // 6. UGREEN NASync DXP2800 (front-right, vertical 2-bay brushed aluminum)
  const nas = new THREE.Group();
  nas.name = 'nas-dxp2800';
  nas.position.set(1.95, 0.06, 0.95);
  nas.rotation.y = -0.26;
  nas.add(new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.18, 1.24), mats.nasShell));
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.14, 0.04), mats.nasTrim);
  bezel.position.z = 0.61;
  nas.add(bezel);
  const innerFace = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.06, 0.04), mats.nasShell);
  innerFace.position.z = 0.62;
  nas.add(innerFace);
  // Two vertical hot-swap drive bays (01 & 02)
  [-0.17, 0.17].forEach((bx) => {
    const bay = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.72, 0.05), mats.nasBay);
    bay.position.set(bx, 0.11, 0.635);
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.18, 0.06), mats.nasLatch);
    latch.position.set(bx, -0.16, 0.64);
    nas.add(bay, latch);
  });
  // Bottom power button, 3 tiny LEDs, blue USB 3.2 port
  const pwr = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.04), mats.nasTrim);
  pwr.position.set(-0.26, -0.4, 0.64);
  const usb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.04), mats.usbBlue);
  usb.position.set(0.25, -0.4, 0.64);
  nas.add(pwr, usb);
  [-0.08, -0.02, 0.04].forEach((lx) => {
    const dLed = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.03), mats.ledCyan);
    dLed.position.set(lx, -0.4, 0.645);
    nas.add(dLed);
  });
  root.add(nas);

  // 7. Downstream Edge Switch (right-back)
  const edgeSw = new THREE.Group();
  edgeSw.name = 'edge-switch';
  edgeSw.position.set(2.25, -0.4, -0.95);
  edgeSw.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.56), mats.swDark));
  for (let i = 0; i < 5; i++) {
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.03), mats.portVoid);
    ep.position.set(-0.3 + i * 0.15, 0, 0.28);
    edgeSw.add(ep);
  }
  root.add(edgeSw);

  // 8. Topology cables & animated packets
  function makeLink(pts, mat, colorHex) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.022, 8, false), mat);
    root.add(tube);
    const pkt = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshBasicMaterial({ color: colorHex }));
    pkt.userData = { curve, t: Math.random() };
    root.add(pkt);
    return { tube, pkt };
  }

  const fiberLink = makeLink([[-2.25, 0.15, -1.2], [-1.55, -0.32, -1.2], [-0.9, -0.35, -1.15]], mats.cableFiber.clone(), 0x38bdf8);
  const backupLink = makeLink([[-1.82, -0.35, -1.1], [-1.35, -0.46, -0.95], [-0.9, -0.38, -0.95]], mats.cableBackup.clone(), 0xfbbf24);
  const uplink = makeLink([[-0.35, -0.35, -0.72], [-0.24, -0.42, -0.38], [-0.15, -0.38, -0.32]], mats.cableLan, 0x4ade80);
  const lanLinks = [
    makeLink([[-0.5, -0.38, 0.45], [-1.35, -0.45, 0.92], [-2.1, -0.4, 1.05]], mats.cableLan, 0x4ade80), // Switch -> BE5100 AP
    makeLink([[-0.25, -0.38, 0.45], [-0.4, -0.48, 0.92], [-0.45, -0.46, 1.15]], mats.cableLan, 0x38bdf8), // Switch -> Orange Pi
    makeLink([[0.35, -0.38, 0.45], [1.05, -0.42, 0.72], [1.55, -0.25, 0.85]], mats.cableLan, 0x38bdf8),   // Switch -> NAS DXP2800
    makeLink([[0.65, -0.38, -0.02], [1.45, -0.44, -0.48], [1.85, -0.4, -0.82]], mats.cableLan, 0x4ade80), // Switch -> Edge Switch
  ];

  let wifiPhase = 0;

  function update(dt, state) {
    const { fiberDown } = state;

    // Fiber vs Backup visual state
    fiberLink.tube.material.color.setHex(fiberDown ? 0xf87171 : 0x38bdf8);
    fiberLink.pkt.visible = !fiberDown;
    backupLink.pkt.visible = fiberDown;
    backupLink.tube.material.color.setHex(fiberDown ? 0xfbbf24 : 0x334155);
    modemLed.material.emissive.setHex(fiberDown ? 0xfbbf24 : 0x000000);
    modemLed.material.color.setHex(fiberDown ? 0xfbbf24 : 0x334155);

    // Move active packet spheres
    const active = [fiberLink.pkt, backupLink.pkt, uplink.pkt, ...lanLinks.map((l) => l.pkt)];
    active.forEach((p, idx) => {
      if (!p.visible) return;
      p.userData.t = (p.userData.t + dt * (0.45 + (idx % 3) * 0.12)) % 1;
      p.position.copy(p.userData.curve.getPoint(p.userData.t));
    });

    // Subtle Wi-Fi 7 wave expansion above BE5100 Pro
    wifiPhase = (wifiPhase + dt * 0.7) % 1;
    const sc = 0.7 + wifiPhase * 1.15;
    wifiRing.scale.set(sc, sc, 1);
    mats.wifiRing.opacity = (1 - wifiPhase) * 0.42;
  }

  return { group: root, parts: [wan, hex, coreSw, ap, opi, nas, edgeSw], update };
}
