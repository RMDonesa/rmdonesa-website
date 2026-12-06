/* Procedural 5U 3D-printed modular network rack reconstructed from docs/3d-refs/5u-printed-rack.jpg.
   Reuses the single shared Three.js module from html/automation/js/three/. */

import {
  createRackMaterials,
  createRJ45Socket,
  createSpiralFanGrille,
  createCarryHandle,
  createBarrelPlug,
} from './rack-3d-parts.js';
import { createRackInternals } from './rack-3d-internals.js';

export function createFiveURackModel(THREE) {
  const mats = createRackMaterials(THREE);
  const root = new THREE.Group();
  root.name = 'five-u-printed-rack';

  // Core enclosure dimensions (normalized world units; Y-up, +Z front face)
  const W = 2.48;
  const H = 2.24;
  const D = 1.92;
  const BROW_H = 0.42;
  const BROW_Z = 0.24;
  const FRONT_Z = D / 2 - 0.06;

  // 1. Macro: Chassis Shell (chamfered top-front brow + side walls + ventilated rear)
  const chassis = new THREE.Group();
  chassis.name = 'chassis-shell';
  chassis.userData = { label: '5U Printed PETG Chassis', explodeDir: new THREE.Vector3(0, 0, -0.35) };

  // Side-profile extrusion for the chamfered brow + main frame perimeter
  const wallT = 0.11;
  const sideShape = new THREE.Shape();
  sideShape.moveTo(-D / 2, -H / 2);
  sideShape.lineTo(D / 2, -H / 2);
  sideShape.lineTo(D / 2, H / 2 - BROW_H);
  sideShape.lineTo(D / 2 - BROW_Z, H / 2);
  sideShape.lineTo(-D / 2, H / 2);
  sideShape.closePath();

  const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
    depth: wallT,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  // Rotate -90 deg around Y so shape +X (front chamfer) maps cleanly to +Z (front face)
  sideGeo.rotateY(-Math.PI / 2);

  const leftWall = new THREE.Mesh(sideGeo, mats.petgBlack);
  leftWall.position.set(-W / 2 + wallT, 0, 0);
  const rightWall = new THREE.Mesh(sideGeo, mats.petgBlack);
  rightWall.position.set(W / 2, 0, 0);
  chassis.add(leftWall, rightWall);

  // Subtle recessed side panel ribs so side views read cleanly in 360-degree orbit
  [-W / 2 - 0.008, W / 2 + 0.008].forEach((sx) => {
    for (let i = 0; i < 4; i++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.045, 0.85), mats.portVoid);
      vent.position.set(sx, -0.35 - i * 0.14, -0.1);
      chassis.add(vent);
    }
  });

  // Sloped 45-deg top-front brow plate connecting left & right walls
  const browLen = Math.hypot(BROW_H, BROW_Z) + 0.03;
  const browMesh = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.01, browLen, 0.09),
    mats.petgBlack
  );
  browMesh.position.set(0, H / 2 - BROW_H / 2, D / 2 - BROW_Z / 2 - 0.015);
  browMesh.rotation.x = -Math.atan2(BROW_Z, BROW_H);
  chassis.add(browMesh);

  // Bottom floor and rear ventilated plate (hollow cavity holds internal modules)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.1, D), mats.petgBlack);
  floor.position.set(0, -H / 2 + 0.05, 0);
  const rear = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.09), mats.petgBlack);
  rear.position.set(0, 0, -D / 2 + 0.045);
  chassis.add(floor, rear);

  // Rear ventilation slats + IEC/DC rear panel detail (clean inferred back face)
  for (let i = 0; i < 6; i++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.045, 0.03), mats.portVoid);
    vent.position.set(0, 0.48 - i * 0.12, -D / 2 - 0.005);
    chassis.add(vent);
  }
  root.add(chassis);

  // 2. Macro: White Top Cooling Deck + Spiral Fan Grille + Twin Carry Handles
  const topDeck = new THREE.Group();
  topDeck.name = 'top-cooling-deck';
  topDeck.userData = { label: 'Top Exhaust Fan Deck & Carry Handles', explodeDir: new THREE.Vector3(0, 0.85, -0.1) };

  const topPlate = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.34, 0.055, D - BROW_Z - 0.14),
    mats.petgWhite
  );
  topPlate.position.set(0, H / 2 - 0.02, -BROW_Z / 2);
  topDeck.add(topPlate);

  const grille = createSpiralFanGrille(THREE, mats, 0.54);
  grille.position.set(0, H / 2 + 0.01, -BROW_Z / 2 + 0.02);
  topDeck.add(grille);

  // 4 black fan mount screws on white top plate
  [[-0.44, -0.44], [0.44, -0.44], [-0.44, 0.44], [0.44, 0.44]].forEach(([sx, sz]) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 12), mats.pvcBlack);
    s.position.set(sx, H / 2 + 0.015, -BROW_Z / 2 + 0.02 + sz);
    topDeck.add(s);
  });

  // Left & Right Top Carry Handles
  const handleL = createCarryHandle(THREE, mats);
  handleL.position.set(-W / 2 + 0.14, H / 2 + 0.11, -0.14);
  const handleR = createCarryHandle(THREE, mats);
  handleR.position.set(W / 2 - 0.14, H / 2 + 0.11, -0.14);
  topDeck.add(handleL, handleR);
  root.add(topDeck);

  // 3. Macro: Slotted Vertical Rack Rails + Instanced Pan-Head Screws
  const rails = new THREE.Group();
  rails.name = 'front-rack-rails';
  rails.userData = { label: '5U Slotted Rails & Stainless Fasteners', explodeDir: new THREE.Vector3(0, 0, 0.35) };

  [-W / 2 + 0.19, W / 2 - 0.19].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, H - BROW_H - 0.14, 0.05), mats.petgPlate);
    rail.position.set(rx, -BROW_H / 2 - 0.02, FRONT_Z);
    rails.add(rail);
    for (let i = 0; i < 12; i++) {
      const slot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 10), mats.portVoid);
      slot.rotation.x = Math.PI / 2;
      slot.scale.set(1.5, 1, 0.85);
      slot.position.set(rx, 0.56 - i * 0.135, FRONT_Z + 0.008);
      rails.add(slot);
    }
  });

  // Instanced stainless pan-head screws along rails and blades
  const screwCoords = [];
  const railYs = [0.62, -0.02, -0.15, -0.44, -0.57, -0.78, -0.9, -1.02];
  railYs.forEach((y) => {
    screwCoords.push([-W / 2 + 0.19, y, FRONT_Z + 0.036, 1.0]);
    screwCoords.push([W / 2 - 0.19, y, FRONT_Z + 0.036, 1.0]);
  });
  for (let i = 0; i < 6; i++) {
    const bx = -0.82 + i * 0.315;
    screwCoords.push([bx, 0.59, FRONT_Z + 0.034, 0.68]);
    screwCoords.push([bx, -0.03, FRONT_Z + 0.034, 0.68]);
  }

  const screwGeo = new THREE.SphereGeometry(0.044, 12, 8);
  screwGeo.scale(1, 1, 0.52);
  const screws = new THREE.InstancedMesh(screwGeo, mats.steelScrew, screwCoords.length);
  const dummy = new THREE.Object3D();
  screwCoords.forEach(([x, y, z, sc], i) => {
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    screws.setMatrixAt(i, dummy.matrix);
  });
  screws.instanceMatrix.needsUpdate = true;
  rails.add(screws);
  root.add(rails);

  // 4. Macro: Upper Modular 2.5U Blade Bay (6 vertical blades + white dual-RJ45 bay)
  const upperBay = new THREE.Group();
  upperBay.name = 'upper-modular-bay';
  upperBay.userData = { label: 'Modular Orange Pi / RJ45 / DC Faceplates', explodeDir: new THREE.Vector3(0, 0.42, 1.12) };

  const bladeW = 0.295;
  const bladeH = 0.74;
  const bladeY = 0.28;

  for (let i = 0; i < 5; i++) {
    const bx = -0.82 + i * 0.315;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(bladeW, bladeH, 0.045), mats.petgPlate);
    plate.position.set(bx, bladeY, FRONT_Z + 0.005);
    upperBay.add(plate);

    if (i === 0) {
      // Blade 1: 3 embossed square knockout bays + lower cable pass-through hole
      [0.44, 0.26, 0.08].forEach((py) => {
        const sq = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.015), mats.petgBlack);
        sq.position.set(bx, py, FRONT_Z + 0.028);
        upperBay.add(sq);
      });
      const grommet = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12), mats.portVoid);
      grommet.rotation.x = Math.PI / 2;
      grommet.position.set(bx, 0.09, FRONT_Z + 0.025);
      upperBay.add(grommet);
    } else if (i === 1) {
      // Blade 2: Orange Pi SBC I/O — metallic RJ45, orange-tongue USB-A, USB-C ports
      const eth = createRJ45Socket(THREE, mats, 1.05, true);
      eth.position.set(bx, 0.42, FRONT_Z + 0.018);
      upperBay.add(eth);

      const usbHousing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.068, 0.04), mats.portMetal);
      usbHousing.position.set(bx, 0.29, FRONT_Z + 0.016);
      const usbVoid = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.046, 0.03), mats.portVoid);
      usbVoid.position.set(bx, 0.29, FRONT_Z + 0.028);
      const usbTongue = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.016, 0.025), mats.usbOrange);
      usbTongue.position.set(bx, 0.284, FRONT_Z + 0.034);
      upperBay.add(usbHousing, usbVoid, usbTongue);

      // Dual USB-C / power slots below
      [0.19, 0.11].forEach((uy) => {
        const usbc = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.026, 0.03), mats.portVoid);
        usbc.position.set(bx, uy, FRONT_Z + 0.026);
        upperBay.add(usbc);
      });
    } else if (i === 2) {
      // Blade 3: 3-position DC keystone strip with pass-through cable
      [0.44, 0.28, 0.12].forEach((ky) => {
        const k = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.02), mats.petgBlack);
        k.position.set(bx, ky, FRONT_Z + 0.024);
        const hole = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 0.03), mats.portVoid);
        hole.position.set(bx, ky, FRONT_Z + 0.028);
        upperBay.add(k, hole);
      });
    } else {
      // Blades 4 & 5: Triple RJ45 Ethernet patch keystones each
      [0.45, 0.28, 0.11].forEach((py) => {
        const rj = createRJ45Socket(THREE, mats, 0.96, false);
        rj.position.set(bx, py, FRONT_Z + 0.016);
        upperBay.add(rj);
      });
    }
  }

  // Rightmost upper bay: White dual-RJ45 faceplate + dark rectangular display cutout below
  const rightX = 0.78;
  const rightBacking = new THREE.Mesh(new THREE.BoxGeometry(0.4, bladeH, 0.045), mats.petgPlate);
  rightBacking.position.set(rightX, bladeY, FRONT_Z + 0.005);
  const whiteDual = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.03), mats.petgWhite);
  whiteDual.position.set(rightX, 0.44, FRONT_Z + 0.02);
  [-0.08, 0.08].forEach((dx) => {
    const rj = createRJ45Socket(THREE, mats, 0.92, false);
    rj.position.set(rightX + dx, 0.44, FRONT_Z + 0.024);
    upperBay.add(rj);
  });
  const screenCut = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.05), mats.portVoid);
  screenCut.position.set(rightX, 0.14, FRONT_Z + 0.014);
  upperBay.add(rightBacking, whiteDual, screenCut);
  root.add(upperBay);

  // 5. Macro: Lower 2.5U Switch & Slotted Cable Bar Bay
  const lowerBay = new THREE.Group();
  lowerBay.name = 'lower-switch-bay';
  lowerBay.userData = { label: 'Managed Gigabit Switch & Cable Bar', explodeDir: new THREE.Vector3(0, -0.35, 1.05) };

  const lowerPlate = new THREE.Mesh(new THREE.BoxGeometry(W - 0.56, 0.72, 0.05), mats.petgPlate);
  lowerPlate.position.set(0, -0.5, FRONT_Z);
  lowerBay.add(lowerPlate);

  // Horizontal cable pass-through slot
  const cableSlot = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.09, 0.06), mats.portVoid);
  cableSlot.position.set(-0.08, -0.22, FRONT_Z + 0.006);
  lowerBay.add(cableSlot);

  // Recessed Ruijie-style switch bezel with 8 metallic Gigabit RJ45 ports + link LEDs
  const swBezel = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 0.08), mats.switchBody);
  swBezel.position.set(-0.18, -0.52, FRONT_Z - 0.01);
  lowerBay.add(swBezel);

  for (let p = 0; p < 8; p++) {
    const px = -0.78 + p * 0.165;
    const swPort = createRJ45Socket(THREE, mats, 0.88, true);
    swPort.position.set(px, -0.52, FRONT_Z + 0.02);
    lowerBay.add(swPort);

    if (p === 0 || p === 2 || p === 5) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, 0.016, 0.015),
        p === 0 ? mats.ledGreen : mats.ledCyan
      );
      led.position.set(px - 0.035, -0.45, FRONT_Z + 0.035);
      lowerBay.add(led);
    }
  }

  // Right auxiliary switch/DC jacks
  [0.64, 0.8].forEach((rx) => {
    const aux = createRJ45Socket(THREE, mats, 0.82, false);
    aux.position.set(rx, -0.46, FRONT_Z + 0.015);
    lowerBay.add(aux);
  });
  root.add(lowerBay);

  // 6. Macro: Translucent White 12-Way Screw Terminal Block
  const terminalStrip = new THREE.Group();
  terminalStrip.name = 'dc-terminal-strip';
  terminalStrip.userData = { label: '12-Way DC Bus Terminal Block', explodeDir: new THREE.Vector3(0, -0.45, 0.82) };

  const blockW = 1.06;
  const blockH = 0.22;
  const blockD = 0.24;
  const block = new THREE.Mesh(new THREE.BoxGeometry(blockW, blockH, blockD), mats.nylonBlock);
  block.position.set(-0.22, -0.96, FRONT_Z + 0.07);
  terminalStrip.add(block);

  // 10 terminal ribs + recessed brass screws
  for (let i = 0; i < 10; i++) {
    const tx = -0.68 + i * 0.102;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.022, blockH + 0.02, blockD + 0.01), mats.nylonBlock);
    rib.position.set(tx + 0.05, -0.96, FRONT_Z + 0.07);
    const termScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 10), mats.brass);
    termScrew.rotation.x = Math.PI / 2;
    termScrew.position.set(tx, -0.96, FRONT_Z + 0.19);
    terminalStrip.add(rib, termScrew);
  }
  root.add(terminalStrip);

  // 7. Macro: Three Curved DC Barrel Power Pigtails
  const cables = new THREE.Group();
  cables.name = 'dc-power-cables';
  cables.userData = { label: 'DC Power Pigtails & Barrel Plugs', explodeDir: new THREE.Vector3(0, -0.2, 1.1) };

  // Cable A: Left black pigtail looping from Blade 1 down into the left terminal block
  const curveA = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.82, 0.09, FRONT_Z - 0.02),
    new THREE.Vector3(-0.72, -0.18, FRONT_Z + 0.28),
    new THREE.Vector3(-0.52, -0.66, FRONT_Z + 0.36),
    new THREE.Vector3(-0.56, -0.92, FRONT_Z + 0.18),
  ]);
  cables.add(new THREE.Mesh(new THREE.TubeGeometry(curveA, 24, 0.024, 8, false), mats.pvcBlack));

  // Cable B: Center heavy black cable hanging clear in front of the terminal block
  const curveB = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.19, 0.12, FRONT_Z - 0.02),
    new THREE.Vector3(-0.02, -0.1, FRONT_Z + 0.34),
    new THREE.Vector3(0.14, -0.44, FRONT_Z + 0.45),
    new THREE.Vector3(0.19, -0.68, FRONT_Z + 0.43),
  ]);
  cables.add(new THREE.Mesh(new THREE.TubeGeometry(curveB, 22, 0.029, 8, false), mats.pvcBlack));
  const plugB = createBarrelPlug(THREE, mats, 1.0);
  plugB.position.set(0.19, -0.8, FRONT_Z + 0.43);
  cables.add(plugB);

  // Cable C: Right red/black twin-lead pigtail with smaller DC barrel plug
  const ptsC = [
    new THREE.Vector3(0.46, -0.44, FRONT_Z - 0.02),
    new THREE.Vector3(0.51, -0.6, FRONT_Z + 0.18),
    new THREE.Vector3(0.52, -0.8, FRONT_Z + 0.2),
  ];
  const curveCRed = new THREE.CatmullRomCurve3(ptsC.map((p) => new THREE.Vector3(p.x - 0.011, p.y, p.z)));
  const curveCBlk = new THREE.CatmullRomCurve3(ptsC.map((p) => new THREE.Vector3(p.x + 0.011, p.y, p.z)));
  cables.add(
    new THREE.Mesh(new THREE.TubeGeometry(curveCRed, 16, 0.013, 6, false), mats.pvcRed),
    new THREE.Mesh(new THREE.TubeGeometry(curveCBlk, 16, 0.013, 6, false), mats.pvcBlack)
  );
  const plugC = createBarrelPlug(THREE, mats, 0.72);
  plugC.position.set(0.52, -0.9, FRONT_Z + 0.2);
  cables.add(plugC);
  root.add(cables);

  // 8. Macro: Internal Electronics Modules (MikroTik, Orange Pi, Relays, Switch, PSU & Buck)
  const internals = createRackInternals(THREE, mats);
  root.add(internals.group);

  const parts = [chassis, topDeck, rails, upperBay, lowerBay, terminalStrip, cables, internals.group];
  parts.forEach((p) => { p.userData.basePos = p.position.clone(); });

  function setExplode(t) {
    const k = Math.max(0, Math.min(1, t));
    parts.forEach((p) => {
      p.position.copy(p.userData.basePos).addScaledVector(p.userData.explodeDir, k);
    });
  }

  return {
    group: root,
    parts,
    setExplode,
    setRelayState: internals.setRelayState,
    pulseLeds: internals.pulseLeds,
  };
}
