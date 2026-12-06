/* Procedural 3D room, hinged doorway, corner wall lighting, and over-the-shoulder
   person holding a smartphone for the /automation/ scroll-driven walkthrough. */

export function createWalkthroughRoom(THREE) {
  const root = new THREE.Group();
  root.name = 'walkthrough-room';

  const mat = {
    floor: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.78, metalness: 0.12 }),
    wall: new THREE.MeshStandardMaterial({ color: 0x162033, roughness: 0.86, metalness: 0.05 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.15 }),
    doorFrame: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.52, metalness: 0.25 }),
    doorLeaf: new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.58, metalness: 0.18 }),
    handle: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.88 }),
    conduit: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48, metalness: 0.55 }),
    ceilingGlow: new THREE.MeshStandardMaterial({
      color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 1.1, roughness: 0.2,
    }),
    personBody: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.08 }),
    personSkin: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65, metalness: 0.05 }),
    phoneBody: new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.28, metalness: 0.72 }),
    phoneScreen: new THREE.MeshStandardMaterial({
      color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 1.35, roughness: 0.15,
    }),
  };

  // Room dimensions: X in [-3.4, 3.4], Y in [0, 3.2], Z in [-3.6, 3.6]
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 9.6), mat.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.4);
  root.add(floor);

  const grid = new THREE.GridHelper(8.0, 16, 0x1e3a5f, 0x132036);
  grid.position.set(0, 0.006, 0.2);
  root.add(grid);

  // Back wall (z = -3.2) and left wall (x = -3.2) forming the equipment corner
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.14), mat.wall);
  backWall.position.set(0.2, 1.6, -3.2);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 6.8), mat.wall);
  leftWall.position.set(-3.2, 1.6, 0.2);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 6.8), mat.wall);
  rightWall.position.set(3.5, 1.6, 0.2);
  root.add(backWall, leftWall, rightWall);

  // Baseboards along back & left walls
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.14, 0.04), mat.trim);
  baseBack.position.set(0.15, 0.07, -3.11);
  const baseLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 6.6), mat.trim);
  baseLeft.position.set(-3.11, 0.07, 0.15);
  root.add(baseBack, baseLeft);

  // Ceiling LED batten lighting the rack corner + warm hallway entry light outside doorway
  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.14), mat.ceilingGlow);
  lightBar.position.set(-1.3, 3.12, -2.0);
  root.add(lightBar);

  const hallLight = new THREE.PointLight(0xe0f2fe, 1.6, 5.5);
  hallLight.position.set(0.65, 2.35, 3.6);
  root.add(hallLight);

  // EMT conduit runs feeding the corner wall rack from the ceiling
  [-2.35, -2.18, -1.98].forEach((cx) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.35, 10), mat.conduit);
    pipe.position.set(cx, 2.58, -3.08);
    root.add(pipe);
  });

  // Front entry wall (z = 2.6) with open doorway centered at x = 0.4 (width 1.35, height 2.35)
  const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(2.95, 3.2, 0.16), mat.wall);
  frontLeft.position.set(-1.75, 1.6, 2.6);
  const frontRight = new THREE.Mesh(new THREE.BoxGeometry(2.45, 3.2, 0.16), mat.wall);
  frontRight.position.set(2.3, 1.6, 2.6);
  const transom = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.16), mat.wall);
  transom.position.set(0.4, 2.775, 2.6);
  root.add(frontLeft, frontRight, transom);

  // Door jambs + threshold
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.38, 0.22), mat.doorFrame);
  jambL.position.set(-0.28, 1.19, 2.6);
  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.38, 0.22), mat.doorFrame);
  jambR.position.set(1.08, 1.19, 2.6);
  const header = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.09, 0.22), mat.doorFrame);
  header.position.set(0.4, 2.36, 2.6);
  const threshold = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.025, 0.24), mat.doorFrame);
  threshold.position.set(0.4, 0.012, 2.6);
  root.add(jambL, jambR, header, threshold);

  // Hinged door leaf (pivots inward from left jamb x = -0.24, z = 2.56)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.24, 0, 2.56);
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.32, 0.055), mat.doorLeaf);
  leaf.position.set(0.64, 1.16, 0);
  // Subtle recessed door panel & brushed lever handle
  const panelTop = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 0.068), mat.trim);
  panelTop.position.set(0.64, 1.68, 0);
  const panelBot = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.068), mat.trim);
  panelBot.position.set(0.64, 0.62, 0);
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.14), mat.handle);
  lever.position.set(1.12, 1.04, 0);
  doorPivot.add(leaf, panelTop, panelBot, lever);
  root.add(doorPivot);

  // Operator silhouette standing right-of-center holding a glowing phone toward the rack
  const person = new THREE.Group();
  person.name = 'operator-with-phone';
  person.position.set(1.15, 0, -0.35);
  person.rotation.y = 0.62;

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.64, 16), mat.personBody);
  torso.position.set(0, 1.16, 0);
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.3, 6, 12), mat.personBody);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 1.46, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.055, 0.12, 10), mat.personSkin);
  neck.position.set(0, 1.56, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 14), mat.personSkin);
  head.position.set(0, 1.7, 0);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.84, 14), mat.trim);
  legs.position.set(0, 0.42, 0);

  // Raised right forearm holding smartphone clearly in view to the right of torso
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.44, 10), mat.personBody);
  armR.position.set(0.24, 1.32, -0.2);
  armR.rotation.set(1.02, 0, -0.14);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.42, 10), mat.personBody);
  armL.position.set(-0.22, 1.24, -0.1);
  armL.rotation.set(0.45, 0, -0.18);

  const phone = new THREE.Group();
  phone.position.set(0.26, 1.38, -0.44);
  phone.rotation.set(-0.18, -0.28, 0);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.31, 0.016), mat.phoneBody);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.142, 0.282), mat.phoneScreen);
  screen.position.set(0, 0, 0.009);
  const phoneGlow = new THREE.PointLight(0x38bdf8, 1.1, 2.0);
  phoneGlow.position.set(0, 0, 0.14);
  phone.add(chassis, screen, phoneGlow);

  person.add(torso, shoulders, neck, head, legs, armR, armL, phone);
  root.add(person);

  // World-space anchor for the phone screen center (used by camera Beat 3 & 4)
  const phoneAnchor = new THREE.Vector3(1.15, 1.38, -0.35);

  function setDoorOpen(t) {
    const k = Math.max(0, Math.min(1, t));
    doorPivot.rotation.y = 0.55 + k * 1.05; // swings inward into room, revealing corner rack
  }

  return { group: root, setDoorOpen, phoneAnchor, phoneScreenMat: mat.phoneScreen };
}
