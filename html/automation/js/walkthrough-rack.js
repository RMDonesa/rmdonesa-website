/* Corner wall-mount network & automation rack populated with:
   - MikroTik hEX router, Managed Gigabit Switch, Orange Pi Zero 3,
   - Mini PC edge server, 4-ch Optocoupled Relay Board, 12V 5A PSU + DC rail,
   - Reused 5U 3D-printed modular rack from /assets/portfolio/rack-3d.js. */

import { createRackMaterials, createRJ45Socket } from '../../assets/portfolio/rack-3d-parts.js';
import { createFiveURackModel } from '../../assets/portfolio/rack-3d.js';

export function createCornerWallRack(THREE) {
  const mats = createRackMaterials(THREE);
  const root = new THREE.Group();
  root.name = 'corner-wall-rack';

  // Extra hardware materials matching the studio palette
  const hw = {
    cabinet: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.52 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc, roughness: 0.14, metalness: 0.05, transparent: true, opacity: 0.2,
    }),
    mikrotik: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.12 }),
    pcbGreen: new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.5, metalness: 0.15 }),
    pcbBlue: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.15 }),
    relayBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.1 }),
    psuMetal: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.78 }),
    ledAmber: new THREE.MeshStandardMaterial({
      color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.5, roughness: 0.2,
    }),
    ledOff: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }),
  };

  // Wall-mount 9U cabinet shell (width 1.48, height 1.56, depth 0.88)
  const W = 1.48, H = 1.56, D = 0.88;
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.05), hw.cabinet);
  back.position.set(0, 0, -D / 2);
  const topP = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, D), hw.cabinet);
  topP.position.set(0, H / 2, 0);
  const botP = new THREE.Mesh(new THREE.BoxGeometry(W, 0.05, D), hw.cabinet);
  botP.position.set(0, -H / 2, 0);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.05, H, D), hw.cabinet);
  sideL.position.set(-W / 2, 0, 0);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.05, H, D), hw.cabinet);
  sideR.position.set(W / 2, 0, 0);
  root.add(back, topP, botP, sideL, sideR);

  // Subtle internal rack strip light so hardware reads crisply inside the cabinet
  const rackLight = new THREE.PointLight(0xbae6fd, 1.35, 2.6);
  rackLight.position.set(0, 0.56, 0.22);
  root.add(rackLight);

  // Shelf dividers
  [-0.12, 0.28].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 0.025, D - 0.12), hw.cabinet);
    shelf.position.set(0, sy, -0.02);
    root.add(shelf);
  });

  const blinkLeds = [];
  const relayLeds = [];

  // ── TOP SHELF (y = 0.30..0.72): MikroTik hEX + Managed Switch + Mini PC ──
  const mt = new THREE.Group();
  mt.position.set(-0.42, 0.36, 0.12);
  const mtBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.34), hw.mikrotik);
  const mtBand = new THREE.Mesh(new THREE.BoxGeometry(0.425, 0.022, 0.345), mats.petgBlack);
  mtBand.position.y = 0.025;
  mt.add(mtBody, mtBand);
  for (let i = 0; i < 5; i++) {
    const p = createRJ45Socket(THREE, mats, 0.38, true);
    p.position.set(-0.14 + i * 0.07, -0.01, 0.17);
    mt.add(p);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.01), i < 3 ? mats.ledCyan : mats.ledGreen);
    led.position.set(-0.14 + i * 0.07, 0.032, 0.175);
    mt.add(led);
    blinkLeds.push(led);
  }
  root.add(mt);

  // Managed 8-port Gigabit Switch (center-top)
  const sw = new THREE.Group();
  sw.position.set(0.24, 0.35, 0.12);
  sw.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.36), mats.switchBody));
  for (let i = 0; i < 8; i++) {
    const p = createRJ45Socket(THREE, mats, 0.35, true);
    p.position.set(-0.26 + i * 0.072, -0.005, 0.18);
    sw.add(p);
    if (i % 2 === 0) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.01), mats.ledGreen);
      led.position.set(-0.26 + i * 0.072, 0.028, 0.184);
      sw.add(led);
      blinkLeds.push(led);
    }
  }
  root.add(sw);

  // Mini PC / Edge Server sitting on top-right
  const miniPc = new THREE.Group();
  miniPc.position.set(0.36, 0.51, 0.06);
  miniPc.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.15, 0.38), mats.petgPlate));
  const pcLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.01), mats.ledCyan);
  pcLed.position.set(-0.1, 0.03, 0.195);
  miniPc.add(pcLed);
  root.add(miniPc);

  // ── MIDDLE SHELF (y = -0.10..0.26): Orange Pi Zero 3 + 4-ch Relay Board + 12V 5A PSU ──
  // Orange Pi Zero 3 SBC with black heatsink & orange USB
  const opi = new THREE.Group();
  opi.position.set(-0.48, -0.04, 0.16);
  opi.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.24), hw.pcbGreen));
  const sink = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.038, 0.11), mats.switchBody);
  sink.position.set(0, 0.028, 0);
  const opiEth = createRJ45Socket(THREE, mats, 0.42, true);
  opiEth.position.set(-0.06, 0.028, 0.115);
  const opiUsb = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.04), mats.usbOrange);
  opiUsb.position.set(0.055, 0.026, 0.115);
  const opiLed = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.016), mats.ledGreen);
  opiLed.position.set(0.095, 0.018, 0.08);
  blinkLeds.push(opiLed);
  opi.add(sink, opiEth, opiUsb, opiLed);
  root.add(opi);

  // 4-Channel Optocoupled Relay Board (LEDs synced with phone dashboard Relays tab!)
  const relayBoard = new THREE.Group();
  relayBoard.position.set(0.0, -0.04, 0.16);
  relayBoard.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.022, 0.26), hw.pcbBlue));
  for (let i = 0; i < 4; i++) {
    const rx = -0.145 + i * 0.096;
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.068, 0.085), hw.relayBlue);
    cube.position.set(rx, 0.045, -0.02);
    const term = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.036, 0.05), hw.pcbGreen);
    term.position.set(rx, 0.028, 0.09);
    const ledMat = i === 0 ? mats.ledGreen.clone() : hw.ledOff.clone();
    const rLed = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), ledMat);
    rLed.position.set(rx, 0.025, 0.045);
    relayLeds.push(rLed);
    relayBoard.add(cube, term, rLed);
  }
  root.add(relayBoard);

  // 12V 5A Perforated Metal Switching PSU + DC terminal bus
  const psu = new THREE.Group();
  psu.position.set(0.46, 0.02, 0.08);
  psu.add(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.42), hw.psuMetal));
  const psuLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.01), hw.ledAmber);
  psuLed.position.set(-0.1, -0.03, 0.214);
  psu.add(psuLed);
  root.add(psu);

  // ── LOWER BAY (y = -0.74..-0.14): Reused 5U 3D-Printed Modular Rack ──
  const fiveU = createFiveURackModel(THREE);
  fiveU.group.scale.setScalar(0.255);
  fiveU.group.position.set(0, -0.44, 0.06);
  root.add(fiveU.group);

  // Patch cables linking MikroTik → Switch and Orange Pi → Relay board
  const patch1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 0.35, 0.29),
    new THREE.Vector3(-0.16, 0.3, 0.37),
    new THREE.Vector3(-0.02, 0.35, 0.3),
  ]);
  const patch2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.42, -0.01, 0.27),
    new THREE.Vector3(-0.24, -0.06, 0.33),
    new THREE.Vector3(-0.14, -0.01, 0.26),
  ]);
  root.add(
    new THREE.Mesh(new THREE.TubeGeometry(patch1, 16, 0.009, 6, false), mats.ledCyan),
    new THREE.Mesh(new THREE.TubeGeometry(patch2, 16, 0.008, 6, false), mats.pvcRed)
  );

  // Hinged smoked-glass front door (pivots from left edge x = -W/2, z = D/2)
  const rackDoorPivot = new THREE.Group();
  rackDoorPivot.position.set(-W / 2, 0, D / 2);
  const frameT = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, 0.03), hw.cabinet);
  frameT.position.set(W / 2, H / 2 - 0.03, 0);
  const frameB = new THREE.Mesh(new THREE.BoxGeometry(W, 0.06, 0.03), hw.cabinet);
  frameB.position.set(W / 2, -H / 2 + 0.03, 0);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.06, H, 0.03), hw.cabinet);
  frameL.position.set(0.03, 0, 0);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.06, H, 0.03), hw.cabinet);
  frameR.position.set(W - 0.03, 0, 0);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, H - 0.12, 0.012), hw.glass);
  glass.position.set(W / 2, 0, 0);
  rackDoorPivot.add(frameT, frameB, frameL, frameR, glass);
  root.add(rackDoorPivot);

  function setRackDoorOpen(t) {
    rackDoorPivot.rotation.y = -Math.max(0, Math.min(1, t)) * 1.75;
  }

  function setRelayState(idx, on) {
    const led = relayLeds[idx];
    if (!led) return;
    led.material.color.setHex(on ? 0x4ade80 : 0x334155);
    led.material.emissive = new THREE.Color(on ? 0x22c55e : 0x000000);
    led.material.emissiveIntensity = on ? 1.6 : 0;
  }

  function pulseLeds(timeSec) {
    blinkLeds.forEach((led, i) => {
      const on = Math.sin(timeSec * (4.2 + i * 0.7) + i * 1.9) > -0.35;
      led.visible = on;
    });
  }

  return { group: root, setRackDoorOpen, setRelayState, pulseLeds };
}
