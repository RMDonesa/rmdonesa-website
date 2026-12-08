/* Procedural 3D Solar Cooling System:
   Solar Panel -> Hybrid Inverter (with thermal heatsink) -> Exhaust Cooling Fan + Orange Pi LAN Trigger.
   Returns { group, parts, update(dt, state) } for interactive temperature, fan RPM, airflow & PV pulses. */

export function createSolarCoolingScene(THREE) {
  const root = new THREE.Group();
  root.name = 'solar-cooling-system';

  const mats = {
    frame: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.78 }),
    panelGlass: new THREE.MeshStandardMaterial({ color: 0x0f2a52, roughness: 0.16, metalness: 0.35 }),
    cellGrid: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4, metalness: 0.5, transparent: true, opacity: 0.45 }),
    stand: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.6 }),
    inverterBody: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.12 }),
    inverterAccent: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.2 }),
    heatsink: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.72, emissive: 0x000000, emissiveIntensity: 0 }),
    lcd: new THREE.MeshStandardMaterial({ color: 0x071a2b, emissive: 0x38bdf8, emissiveIntensity: 0.55, roughness: 0.2 }),
    fanHousing: new THREE.MeshStandardMaterial({ color: 0x18202f, roughness: 0.52, metalness: 0.18 }),
    fanBlade: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.25 }),
    pcbBlue: new THREE.MeshStandardMaterial({ color: 0x164e8c, roughness: 0.45, metalness: 0.15 }),
    chipBlack: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5, metalness: 0.2 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.85 }),
    cableSolar: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }),
    cableLan: new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45 }),
    cablePower: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.55 }),
    ledOk: new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x4ade80, emissiveIntensity: 1.4 }),
    ledWarn: new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 1.2 }),
    pulsePv: new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
    pulseLan: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    airflow: new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.0 }),
    basePad: new THREE.MeshStandardMaterial({ color: 0x0c1322, roughness: 0.85, metalness: 0.1 }),
  };

  // Subtle dark bench floor plate
  const pad = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.08, 3.2), mats.basePad);
  pad.position.set(0, -1.08, 0);
  root.add(pad);

  // 1. Solar Panel Array (left)
  const panel = new THREE.Group();
  panel.name = 'solar-panel';
  panel.userData = { label: 'PV Solar Panel Array' };
  panel.position.set(-2.15, -0.05, 0);

  const tilt = new THREE.Group();
  tilt.rotation.set(0.38, 0.28, 0);
  const pW = 1.65, pH = 1.15, pD = 0.06;
  tilt.add(new THREE.Mesh(new THREE.BoxGeometry(pW + 0.08, pH + 0.08, pD), mats.frame));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(pW, pH, 0.02), mats.panelGlass);
  glass.position.z = pD * 0.45;
  tilt.add(glass);

  // Silicon cell grid lines (shared geometries)
  const cellColGeo = new THREE.BoxGeometry(0.012, pH - 0.04, 0.01);
  for (let c = -2; c <= 2; c++) {
    const bar = new THREE.Mesh(cellColGeo, mats.cellGrid);
    bar.position.set(c * 0.28, 0, pD * 0.58);
    tilt.add(bar);
  }
  const cellRowGeo = new THREE.BoxGeometry(pW - 0.04, 0.012, 0.01);
  for (let r = -1; r <= 1; r++) {
    const row = new THREE.Mesh(cellRowGeo, mats.cellGrid);
    row.position.set(0, r * 0.3, pD * 0.58);
    tilt.add(row);
  }
  panel.add(tilt);

  // Tilted aluminum mounting legs
  const legGeo = new THREE.BoxGeometry(0.06, 0.95, 0.06);
  [-0.5, 0.5].forEach((lx) => {
    const leg = new THREE.Mesh(legGeo, mats.stand);
    leg.position.set(lx, -0.55, -0.15);
    panel.add(leg);
  });
  root.add(panel);

  // 2. Hybrid Solar Inverter (center)
  const inverter = new THREE.Group();
  inverter.name = 'hybrid-inverter';
  inverter.userData = { label: 'GoodWe Hybrid Solar Inverter' };
  inverter.position.set(0, 0.02, 0);

  const invBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.52, 0.44), mats.inverterBody);
  inverter.add(invBody);

  // Front dark fascia + LCD screen + status LEDs
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.48, 0.04), mats.inverterAccent);
  fascia.position.set(0, 0.25, 0.22);
  inverter.add(fascia);

  const lcd = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.02), mats.lcd);
  lcd.position.set(-0.08, 0.28, 0.245);
  inverter.add(lcd);

  const invLed = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.02), mats.ledOk.clone());
  invLed.position.set(0.32, 0.34, 0.245);
  inverter.add(invLed);

  // Side/rear extruded aluminum heatsink fins (shared geometries, glow warm when core temp rises)
  const sideFinGeo = new THREE.BoxGeometry(0.06, 1.38, 0.36);
  const rearFinGeo = new THREE.BoxGeometry(0.04, 1.38, 0.14);
  for (let i = 0; i < 8; i++) {
    const isRear = i >= 2;
    const fin = new THREE.Mesh(isRear ? rearFinGeo : sideFinGeo, mats.heatsink);
    if (isRear) {
      fin.position.set(-0.46 + (i - 2) * 0.18, 0, -0.26);
    } else {
      fin.position.set(-0.62 + (i % 2 === 0 ? 0 : 1.24), 0, -0.02);
    }
    inverter.add(fin);
  }

  // Bottom DC/AC gland connectors
  const glandGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10);
  [-0.36, -0.14, 0.14, 0.36].forEach((gx) => {
    const gland = new THREE.Mesh(glandGeo, mats.inverterAccent);
    gland.position.set(gx, -0.82, 0);
    inverter.add(gland);
  });
  root.add(inverter);

  // 3. External Exhaust Cooling Fan (right-top of inverter)
  const fanGroup = new THREE.Group();
  fanGroup.name = 'exhaust-fan';
  fanGroup.userData = { label: 'External Exhaust Cooling Fan' };
  fanGroup.position.set(1.95, 0.24, 0);

  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.95, 0.28), mats.fanHousing);
  fanGroup.add(shroud);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 10, 28), mats.frame);
  ring.position.z = 0.14;
  fanGroup.add(ring);

  const rotor = new THREE.Group();
  rotor.position.z = 0.04;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 16), mats.metal);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);
  for (let b = 0; b < 7; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.02), mats.fanBlade);
    const a = (b / 7) * Math.PI * 2;
    blade.position.set(Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0);
    blade.rotation.z = a - Math.PI / 2;
    blade.rotation.y = 0.36;
    rotor.add(blade);
  }
  fanGroup.add(rotor);

  // Support bracket under fan
  const fanLeg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.16), mats.stand);
  fanLeg.position.set(0, -0.86, 0);
  fanGroup.add(fanLeg);

  // Animated airflow streaks exiting fan
  const streaks = [];
  for (let s = 0; s < 5; s++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), mats.airflow);
    st.rotation.x = Math.PI / 2;
    const rowY = -0.24 + s * 0.12;
    const colX = (s % 2 === 0 ? -0.16 : 0.16);
    st.position.set(colX, rowY, 0.35 + (s * 0.15));
    st.userData = { baseZ: 0.26, phase: s * 0.2 };
    fanGroup.add(st);
    streaks.push(st);
  }
  root.add(fanGroup);

  // 4. Orange Pi + Tuya LAN Smart Plug Trigger (front-right)
  const controller = new THREE.Group();
  controller.name = 'opi-controller';
  controller.userData = { label: 'Orange Pi Zero 3 + LAN Smart Plug' };
  controller.position.set(1.55, -0.74, 0.82);

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.56), mats.pcbBlue);
  controller.add(pcb);
  const soc = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.18), mats.chipBlack);
  soc.position.set(-0.05, 0.05, 0);
  controller.add(soc);
  const eth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.18), mats.metal);
  eth.position.set(0.24, 0.09, -0.14);
  controller.add(eth);
  const ctrlLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.05), mats.ledOk);
  ctrlLed.position.set(-0.26, 0.05, 0.18);
  controller.add(ctrlLed);
  root.add(controller);

  // 5. Cables & animated pulse paths
  const pvCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.55, -0.42, -0.1),
    new THREE.Vector3(-1.05, -0.88, 0.05),
    new THREE.Vector3(-0.36, -0.85, 0.0),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(pvCurve, 24, 0.024, 8, false), mats.cableSolar));

  const lanCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.36, -0.82, 0.05),
    new THREE.Vector3(0.85, -0.92, 0.55),
    new THREE.Vector3(1.25, -0.74, 0.78),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(lanCurve, 20, 0.02, 8, false), mats.cableLan));

  const fanWire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.85, -0.72, 0.65),
    new THREE.Vector3(2.05, -0.65, 0.2),
    new THREE.Vector3(1.95, -0.22, 0),
  ]);
  root.add(new THREE.Mesh(new THREE.TubeGeometry(fanWire, 20, 0.02, 8, false), mats.cablePower));

  const pvPulses = [0, 0.33, 0.66].map((t) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), mats.pulsePv);
    m.userData = { t };
    root.add(m);
    return m;
  });

  const lanPulses = [0, 0.5].map((t) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), mats.pulseLan);
    m.userData = { t };
    root.add(m);
    return m;
  });

  let fanSpeed = 0;

  function update(dt, state) {
    const { sunLevel, tempC, fanOn } = state;

    // Heatsink warm thermal glow proportional to inverter temp (35C..62C)
    const heat = Math.max(0, Math.min(1, (tempC - 38) / 22));
    mats.heatsink.emissive.setRGB(heat * 0.85, heat * 0.22, 0.02);
    mats.heatsink.emissiveIntensity = heat * 1.15;

    // Inverter status LED color
    if (tempC >= 55) invLed.material.emissive.setHex(0xf87171);
    else if (tempC >= 48) invLed.material.emissive.setHex(0xfbbf24);
    else invLed.material.emissive.setHex(0x4ade80);

    // Smooth fan spin + airflow streaks
    const targetSpeed = fanOn ? 11.5 : 0;
    fanSpeed += (targetSpeed - fanSpeed) * Math.min(1, dt * 4.5);
    rotor.rotation.z -= fanSpeed * dt;

    mats.airflow.opacity = Math.min(0.65, (fanSpeed / 11.5) * 0.65);
    streaks.forEach((st) => {
      st.userData.phase = (st.userData.phase + dt * (fanOn ? 1.4 : 0.2)) % 1;
      st.position.z = st.userData.baseZ + st.userData.phase * 0.85;
    });

    // PV energy pulses from panel to inverter
    const pvRate = 0.22 + sunLevel * 0.55;
    pvPulses.forEach((p) => {
      p.userData.t = (p.userData.t + dt * pvRate) % 1;
      p.position.copy(pvCurve.getPoint(p.userData.t));
      p.visible = sunLevel > 0.08;
    });

    // LAN telemetry & trigger pulses
    lanPulses.forEach((p, idx) => {
      const curve = idx === 0 ? lanCurve : fanWire;
      p.userData.t = (p.userData.t + dt * (fanOn ? 0.85 : 0.35)) % 1;
      p.position.copy(curve.getPoint(p.userData.t));
      p.visible = idx === 0 || fanOn;
    });
  }

  return { group: root, parts: [panel, inverter, fanGroup, controller], update };
}
