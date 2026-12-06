/* Internal electronics modules mounted inside the 5U 3D-printed rack cavity:
   - MikroTik hEX router, Orange Pi Zero 3 SBC, 4-ch Optocoupled Relay Board (with
     controllable LEDs), Managed Switch internal body, 12V 5A PSU & DC buck circuits.
   Revealed when the 5U rack is exploded in both rack-viewer.js and walkthrough.js. */

import { createRJ45Socket } from './rack-3d-parts.js';

export function createRackInternals(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'internal-modules';
  group.userData = {
    label: 'Internal Modules: MikroTik, Orange Pi, Relays & PSU',
    explodeDir: new THREE.Vector3(0, 0.04, 0.24),
  };

  const hw = {
    tray: new THREE.MeshStandardMaterial({ color: 0x1a202c, roughness: 0.55, metalness: 0.25 }),
    mikrotik: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42, metalness: 0.12 }),
    pcbGreen: new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.48, metalness: 0.14 }),
    pcbBlue: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.16 }),
    relayBlue: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.34, metalness: 0.1 }),
    psuMetal: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.34, metalness: 0.78 }),
    copper: new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.8 }),
    ledAmber: new THREE.MeshStandardMaterial({
      color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.5, roughness: 0.2,
    }),
    ledOff: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 }),
  };

  const blinkLeds = [];
  const relayLeds = [];

  // Internal mid-shelf tray separating upper compute/relay tier from lower switch/PSU tier
  const midTray = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.045, 1.48), hw.tray);
  midTray.position.set(0, -0.06, -0.04);
  group.add(midTray);

  // ── UPPER TIER (y = 0.0..0.62): MikroTik hEX + Orange Pi Zero 3 + 4-ch Relay Board ──

  // 1. MikroTik hEX (upper-left)
  const mt = new THREE.Group();
  mt.position.set(-0.68, 0.14, 0.06);
  mt.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.2, 0.72), hw.mikrotik));
  const mtTrim = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.045, 0.73), mats.petgBlack);
  mtTrim.position.y = 0.04;
  mt.add(mtTrim);
  for (let i = 0; i < 5; i++) {
    const p = createRJ45Socket(THREE, mats, 0.62, true);
    p.position.set(-0.22 + i * 0.11, -0.02, 0.36);
    mt.add(p);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 0.02, 0.015),
      i < 3 ? mats.ledCyan : mats.ledGreen
    );
    led.position.set(-0.22 + i * 0.11, 0.06, 0.365);
    mt.add(led);
    blinkLeds.push(led);
  }
  group.add(mt);

  // 2. Orange Pi Zero 3 SBC (upper-center, aligned behind Blade 2)
  const opi = new THREE.Group();
  opi.position.set(0.0, 0.04, 0.12);
  opi.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.54), hw.pcbGreen));
  const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.22), mats.switchBody);
  heatsink.position.set(0, 0.065, -0.02);
  // Fin grooves on heatsink
  for (let f = -2; f <= 2; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.04, 0.21), mats.petgPlate);
    fin.position.set(f * 0.042, 0.115, -0.02);
    opi.add(fin);
  }
  const opiEth = createRJ45Socket(THREE, mats, 0.72, true);
  opiEth.position.set(-0.1, 0.06, 0.25);
  const opiUsb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.08), mats.usbOrange);
  opiUsb.position.set(0.11, 0.055, 0.25);
  const opiLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.03), mats.ledGreen);
  opiLed.position.set(0.16, 0.035, 0.15);
  blinkLeds.push(opiLed);
  opi.add(heatsink, opiEth, opiUsb, opiLed);
  group.add(opi);

  // 3. 4-Channel Optocoupled Relay Module (upper-right)
  const relay = new THREE.Group();
  relay.position.set(0.64, 0.04, 0.1);
  relay.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.56), hw.pcbBlue));
  for (let i = 0; i < 4; i++) {
    const rx = -0.23 + i * 0.155;
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.135, 0.16), hw.relayBlue);
    cube.position.set(rx, 0.085, -0.06);
    const term = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.07, 0.1), hw.pcbGreen);
    term.position.set(rx, 0.055, 0.19);
    const ledMat = i === 0 ? mats.ledGreen.clone() : hw.ledOff.clone();
    const rLed = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), ledMat);
    rLed.position.set(rx, 0.055, 0.085);
    relayLeds.push(rLed);
    relay.add(cube, term, rLed);
  }
  group.add(relay);

  // ── LOWER TIER (y = -0.95..-0.12): Switch Chassis + 12V 5A PSU + DC-DC Buck Circuit ──

  // 4. Managed Gigabit Switch internal body (lower-left)
  const sw = new THREE.Group();
  sw.position.set(-0.28, -0.52, -0.02);
  sw.add(new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.24, 0.88), mats.switchBody));
  const swPcb = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.03, 0.74), hw.pcbGreen);
  swPcb.position.y = 0.135;
  sw.add(swPcb);
  group.add(sw);

  // 5. 12V 5A Perforated Metal PSU (lower-right rear)
  const psu = new THREE.Group();
  psu.position.set(0.66, -0.58, -0.14);
  psu.add(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.82), hw.psuMetal));
  for (let r = 0; r < 4; r++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.026, 0.02), mats.portVoid);
    slot.position.set(0, 0.1 - r * 0.065, 0.415);
    psu.add(slot);
  }
  const psuLed = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.02), hw.ledAmber);
  psuLed.position.set(-0.18, -0.09, 0.415);
  psu.add(psuLed);
  group.add(psu);

  // 6. DC-DC Buck Converter & Fuse Circuit Board (lower-left bottom)
  const buck = new THREE.Group();
  buck.position.set(-0.58, -0.84, 0.12);
  buck.add(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.035, 0.42), hw.pcbBlue));
  // Toroid inductor + twin electrolytic caps
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.024, 8, 16), hw.copper);
  coil.position.set(-0.14, 0.06, 0);
  const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.12, 12), mats.switchBody);
  cap1.position.set(0.06, 0.075, -0.06);
  const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.12, 12), mats.switchBody);
  cap2.position.set(0.18, 0.075, -0.06);
  buck.add(coil, cap1, cap2);
  group.add(buck);

  // Internal patch cables linking MikroTik -> Orange Pi -> Relay board
  const linkNet = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.57, 0.14, 0.42),
    new THREE.Vector3(-0.34, 0.24, 0.52),
    new THREE.Vector3(-0.1, 0.1, 0.38),
  ]);
  const linkCtrl = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 0.08, 0.34),
    new THREE.Vector3(0.32, 0.14, 0.44),
    new THREE.Vector3(0.42, 0.09, 0.32),
  ]);
  group.add(
    new THREE.Mesh(new THREE.TubeGeometry(linkNet, 16, 0.016, 6, false), mats.ledCyan),
    new THREE.Mesh(new THREE.TubeGeometry(linkCtrl, 16, 0.013, 6, false), mats.pvcRed)
  );

  function setRelayState(idx, on) {
    const led = relayLeds[idx];
    if (!led) return;
    led.material.color.setHex(on ? 0x4ade80 : 0x334155);
    led.material.emissive = new THREE.Color(on ? 0x22c55e : 0x000000);
    led.material.emissiveIntensity = on ? 1.7 : 0;
  }

  function pulseLeds(timeSec) {
    blinkLeds.forEach((led, i) => {
      led.visible = Math.sin(timeSec * (4.2 + i * 0.65) + i * 1.7) > -0.35;
    });
  }

  return { group, setRelayState, pulseLeds };
}
