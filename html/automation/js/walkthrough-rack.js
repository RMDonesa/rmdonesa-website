/* Bare 5U 3D-printed modular server rack bolted directly to the room's corner wall
   (no outer box). Reuses createFiveURackModel (with internal MikroTik, Orange Pi,
   4-ch Relay Module, Switch, 12V PSU & DC circuits revealed when exploded). */

import { createFiveURackModel } from '../../assets/portfolio/rack-3d.js';

export function createCornerWallRack(THREE) {
  const root = new THREE.Group();
  root.name = 'bolted-corner-rack';

  const bracketMat = new THREE.MeshStandardMaterial({
    color: 0x334155, roughness: 0.42, metalness: 0.72,
  });
  const boltMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ec, roughness: 0.22, metalness: 0.9,
  });

  // Reused 5U printed rack scaled to real-world ~0.95m width on the wall
  const fiveU = createFiveURackModel(THREE);
  const SCALE = 0.44;
  fiveU.group.scale.setScalar(SCALE);
  root.add(fiveU.group);

  // 4 heavy-duty steel L-brackets + hex lag bolts anchoring the rack flush to the back wall
  const rearZ = -0.43;
  [[-0.56, 0.36], [0.56, 0.36], [-0.56, -0.36], [0.56, -0.36]].forEach(([bx, by]) => {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.025), bracketMat);
    flange.position.set(bx, by, rearZ);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.14, 0.12), bracketMat);
    arm.position.set(bx > 0 ? bx - 0.045 : bx + 0.045, by, rearZ + 0.06);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.028, 6), boltMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(bx > 0 ? bx + 0.018 : bx - 0.018, by, rearZ + 0.014);
    root.add(flange, arm, bolt);
  });

  // Subtle overhead work-light illuminating the exploded internal modules
  const rackLight = new THREE.PointLight(0xbae6fd, 1.45, 3.0);
  rackLight.position.set(0, 0.72, 0.55);
  root.add(rackLight);

  return {
    group: root,
    setExplode: fiveU.setExplode,
    setRelayState: fiveU.setRelayState,
    pulseLeds: fiveU.pulseLeds,
  };
}
