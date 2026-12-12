import * as THREE from 'three';
import { CASTLE_TOWER_POSITIONS } from './worldLayout3D';

export type Human3DRole =
  | 'king'
  | 'commander_atk'
  | 'commander_def'
  | 'soldier'
  | 'archer_guard'
  | 'merchant'
  | 'citizen'
  | 'farmer'
  | 'miner'
  | 'builder';

export interface AnimatedHuman3D {
  root: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  waypoints?: [number, number][];
  /** Precomputed segment lengths & total polyline length (avoids per-frame array allocations!) */
  segLens?: number[];
  totalLen?: number;
  speed: number;
  progress: number;
  role: Human3DRole;
  accumDt: number;
}

const ROLE_STYLES: Record<
  Human3DRole,
  { body: number; cloak?: number; hat: number; scale: number; tool: 'spear' | 'bow' | 'hammer' | 'pick' | 'staff' | 'none' }
> = {
  king: { body: 0xb68d30, cloak: 0x86181e, hat: 0xd9b24c, scale: 1.28, tool: 'staff' },
  commander_atk: { body: 0x942424, cloak: 0x5e1316, hat: 0xb58d3c, scale: 1.18, tool: 'spear' },
  commander_def: { body: 0x1c5386, cloak: 0x12365a, hat: 0xaab4c2, scale: 1.18, tool: 'spear' },
  soldier: { body: 0x7d2c24, hat: 0xa48646, scale: 1.0, tool: 'spear' },
  archer_guard: { body: 0x1c5760, hat: 0xa68240, scale: 1.02, tool: 'bow' },
  merchant: { body: 0x236556, cloak: 0x17443a, hat: 0xcab998, scale: 1.0, tool: 'none' },
  citizen: { body: 0x72563c, hat: 0xb59b78, scale: 0.96, tool: 'none' },
  farmer: { body: 0x516832, hat: 0xb9a268, scale: 0.98, tool: 'staff' },
  miner: { body: 0x4d535e, hat: 0x725b3e, scale: 0.98, tool: 'pick' },
  builder: { body: 0x925f28, hat: 0xbe9e56, scale: 1.02, tool: 'hammer' },
};

// Shared cached human materials so 15+ characters share a handful of WebGL materials!
const SHARED_HUMAN_MATS = {
  skin: new THREE.MeshStandardMaterial({ color: 0xcf9b74, roughness: 0.76, metalness: 0.02 }),
  leg: new THREE.MeshStandardMaterial({ color: 0x35271c, roughness: 0.88 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x634022, roughness: 0.9 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xcad4de, metalness: 0.82, roughness: 0.24 }),
  leather: new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.78, metalness: 0.08 }),
};
const roleMatCache = new Map<
  Human3DRole,
  { body: THREE.MeshStandardMaterial; hat: THREE.MeshStandardMaterial; cloak?: THREE.MeshStandardMaterial }
>();

function getRoleMats(role: Human3DRole) {
  const hit = roleMatCache.get(role);
  if (hit) return hit;
  const st = ROLE_STYLES[role];
  const isArmored = role === 'king' || role.startsWith('commander') || role === 'soldier';
  const entry = {
    body: new THREE.MeshStandardMaterial({
      color: st.body,
      roughness: isArmored ? 0.44 : 0.82,
      metalness: role === 'king' ? 0.62 : isArmored ? 0.4 : 0.04,
    }),
    hat: new THREE.MeshStandardMaterial({
      color: st.hat,
      roughness: isArmored ? 0.3 : 0.72,
      metalness: isArmored ? 0.72 : 0.06,
    }),
    cloak: st.cloak ? new THREE.MeshStandardMaterial({ color: st.cloak, roughness: 0.78 }) : undefined,
  };
  roleMatCache.set(role, entry);
  return entry;
}

export function createArticulatedHuman3D(role: Human3DRole): AnimatedHuman3D {
  const st = ROLE_STYLES[role];
  const root = new THREE.Group();
  const s = st.scale;

  const isArmored = role === 'king' || role.startsWith('commander') || role === 'soldier';
  const rm = getRoleMats(role);
  const skinMat = SHARED_HUMAN_MATS.skin;
  const bodyMat = rm.body;
  const hatMat = rm.hat;
  const legMat = SHARED_HUMAN_MATS.leg;
  const woodMat = SHARED_HUMAN_MATS.wood;
  const steelMat = SHARED_HUMAN_MATS.steel;
  const leatherMat = SHARED_HUMAN_MATS.leather;

  // Articulated Left & Right Legs (castShadow = false for smooth mobile GPU performance!)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.16 * s, 0.72 * s, 0);
  const llMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.09 * s, 0.72 * s, 6), legMat);
  llMesh.position.y = -0.36 * s;
  leftLeg.add(llMesh);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.16 * s, 0.72 * s, 0);
  const rlMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.09 * s, 0.72 * s, 6), legMat);
  rlMesh.position.y = -0.36 * s;
  rightLeg.add(rlMesh);
  root.add(leftLeg, rightLeg);

  // Torso (Persian tunic / armored lamellar cuirass + leather belt)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * s, 0.34 * s, 0.86 * s, 8), bodyMat);
  torso.position.y = 1.12 * s;
  root.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.33 * s, 0.12 * s, 8), leatherMat);
  belt.position.y = 0.82 * s;
  root.add(belt);

  // Armored shoulder pauldrons for military/royal characters
  if (isArmored) {
    for (const side of [-1, 1]) {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.14 * s, 6, 5), hatMat);
      pauldron.position.set(side * 0.32 * s, 1.48 * s, 0);
      root.add(pauldron);
    }
  }

  // Flowing royal/commander cloak on back
  if (rm.cloak) {
    const cloak = new THREE.Mesh(new THREE.BoxGeometry(0.58 * s, 0.96 * s, 0.12 * s), rm.cloak);
    cloak.position.set(0, 1.02 * s, -0.26 * s);
    cloak.rotation.x = 0.16;
    root.add(cloak);
  }

  // Head + Historical Persian Crown / Helmet / Turban
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s, 8, 6), skinMat);
  head.position.y = 1.76 * s;
  root.add(head);

  if (role === 'king') {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * s, 0.23 * s, 0.26 * s, 7), hatMat);
    crown.position.y = 2.02 * s;
    root.add(crown);
  } else if (role === 'soldier' || role.startsWith('commander') || role === 'archer_guard') {
    const helm = new THREE.Mesh(new THREE.ConeGeometry(0.26 * s, 0.34 * s, 7), hatMat);
    helm.position.y = 2.04 * s;
    root.add(helm);
  } else {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.25 * s, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
    cap.position.y = 1.84 * s;
    root.add(cap);
  }

  // Articulated Left & Right Arms + Held Weapon/Tool
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34 * s, 1.44 * s, 0);
  const laMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.08 * s, 0.62 * s, 5), bodyMat);
  laMesh.position.y = -0.3 * s;
  leftArm.add(laMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.34 * s, 1.44 * s, 0);
  const raMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * s, 0.08 * s, 0.62 * s, 5), bodyMat);
  raMesh.position.y = -0.3 * s;
  rightArm.add(raMesh);

  if (st.tool === 'spear' || st.tool === 'staff') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.04 * s, 2.2 * s, 5), woodMat);
    shaft.position.set(0, -0.1 * s, 0.16 * s);
    rightArm.add(shaft);
    if (st.tool === 'spear') {
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.34 * s, 5), steelMat);
      tip.position.set(0, 1.12 * s, 0.16 * s);
      rightArm.add(tip);
      // Persian round bronze-rimmed buckler shield on left arm
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34 * s, 0.34 * s, 0.07 * s, 8), hatMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(-0.08 * s, -0.22 * s, 0.24 * s);
      leftArm.add(shield);
    } else {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 6, 6), hatMat);
      orb.position.set(0, 1.05 * s, 0.16 * s);
      rightArm.add(orb);
    }
  } else if (st.tool === 'bow') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.45 * s, 0.04 * s, 5, 10, Math.PI), woodMat);
    bow.rotation.z = -Math.PI / 2;
    bow.position.set(0, -0.1 * s, 0.35 * s);
    leftArm.add(bow);
  } else if (st.tool === 'hammer' || st.tool === 'pick') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * s, 0.04 * s, 0.9 * s, 5), woodMat);
    handle.position.set(0, -0.42 * s, 0.25 * s);
    handle.rotation.x = Math.PI / 3;
    rightArm.add(handle);
    const headTool = new THREE.Mesh(new THREE.BoxGeometry(0.38 * s, 0.16 * s, 0.16 * s), steelMat);
    headTool.position.set(0, -0.25 * s, 0.62 * s);
    rightArm.add(headTool);
  }

  root.add(leftArm, rightArm);

  return {
    root,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    speed: 3.2,
    progress: 0,
    role,
    accumDt: 0,
  };
}

export function createLivingVillagePopulation3D(
  era: number,
  hasAttackCommander: boolean,
  hasDefenseCommander: boolean
): { group: THREE.Group; humans: AnimatedHuman3D[] } {
  const group = new THREE.Group();
  const humans: AnimatedHuman3D[] = [];

  // 1. Shahanshah strolling along the Royal Mosaic Boulevard in front of Citadel & Court
  const king = createArticulatedHuman3D('king');
  king.waypoints = [
    [-4.5, -6.2],
    [4.5, -6.2],
    [0, -1.0],
    [0, -6.2],
  ];
  king.speed = 2.4;
  group.add(king.root);
  humans.push(king);

  // 2. Appointed Attack & Defense Commanders patrolling garrison & south gate
  if (hasAttackCommander) {
    const atk = createArticulatedHuman3D('commander_atk');
    atk.waypoints = [
      [-18, 17.5],
      [0, 17.5],
      [18, 17.5],
      [0, 17.5],
    ];
    atk.speed = 3.8;
    atk.progress = 0.2;
    group.add(atk.root);
    humans.push(atk);
  }

  if (hasDefenseCommander) {
    const def = createArticulatedHuman3D('commander_def');
    def.waypoints = [
      [-8, 20.5],
      [8, 20.5],
    ];
    def.speed = 3.2;
    def.progress = 0.5;
    group.add(def.root);
    humans.push(def);
  }

  // 3. 4 Archer Watchtower Guards standing atop the 4 main corner castle towers
  const towerH = 5.8 + era * 0.7;
  [2, 3, 6, 7].forEach((towerIdx) => {
    const [tx, tz] = CASTLE_TOWER_POSITIONS[towerIdx];
    const guard = createArticulatedHuman3D('archer_guard');
    guard.root.position.set(tx, towerH + 0.1, tz);
    guard.root.rotation.y = Math.atan2(tx, tz);
    guard.speed = 0;
    group.add(guard.root);
    humans.push(guard);
  });

  // 4. Marching Soldiers, Merchants crossing the Stone Bridge, Citizens, Farmers & Miners!
  const walkerDefs: { role: Human3DRole; waypoints: [number, number][]; speed: number; offset: number }[] = [
    // Marching patrol squad inside inner avenues
    { role: 'soldier', waypoints: [[-20, 5.2], [20, 5.2], [20, 17.5], [-20, 17.5]], speed: 4.0, offset: 0.0 },
    { role: 'soldier', waypoints: [[-20, 5.2], [20, 5.2], [20, 17.5], [-20, 17.5]], speed: 4.0, offset: 0.04 },
    { role: 'soldier', waypoints: [[-20, 5.2], [20, 5.2], [20, 17.5], [-20, 17.5]], speed: 4.0, offset: 0.52 },
    // Merchant caravan crossing the Arched Stone Bridge into Market!
    { role: 'merchant', waypoints: [[9.5, 5.2], [0, 5.2], [0, 28.5], [0, 47.0], [-25, 51.5], [0, 47.0], [0, 28.5], [0, 5.2]], speed: 3.4, offset: 0.15 },
    // Citizens strolling Royal Boulevard & Courtyard
    { role: 'citizen', waypoints: [[0, -6.2], [13.5, -6.2], [9.5, 5.2], [-9.5, 5.2], [-13.5, -6.2]], speed: 2.9, offset: 0.3 },
    { role: 'citizen', waypoints: [[-9.5, 17.5], [0, 17.5], [0, 5.2], [-9.5, 5.2]], speed: 2.7, offset: 0.65 },
    // Farmers walking the West Valley Farm Roads!
    { role: 'farmer', waypoints: [[-45, -21], [-38, -19], [-42, -3], [-54, -3.5], [-42, -3], [-41, 14], [-53, 16], [-41, 14], [-32, 24], [-16, 28.5], [-32, 24], [-41, 14], [-42, -3], [-38, -19]], speed: 3.5, offset: 0.1 },
    { role: 'farmer', waypoints: [[-34, 50], [-14, 51], [0, 47], [0, 28.5], [0, 47], [-14, 51]], speed: 3.3, offset: 0.5 },
    // Miners walking the East Highland Mining Cart Roads!
    { role: 'miner', waypoints: [[42, 26.5], [34, 26.5], [44, 15], [55, 14.5], [44, 15], [44, -4], [55, -4.5], [44, -4], [38, -20], [44, -21.5], [38, -20], [44, -4], [44, 15], [34, 26.5]], speed: 3.6, offset: 0.25 },
  ];

  for (const w of walkerDefs) {
    const h = createArticulatedHuman3D(w.role);
    h.waypoints = w.waypoints;
    h.speed = w.speed;
    h.progress = w.offset;
    group.add(h.root);
    humans.push(h);
  }

  return { group, humans };
}

export function updateAnimatedHumans3D(
  humans: AnimatedHuman3D[],
  dt: number,
  elapsed: number,
  camFocusX = 0,
  camFocusZ = 0
) {
  for (let hi = 0; hi < humans.length; hi++) {
    const h = humans[hi];
    // Distance-based LOD throttling: distant characters update at ~15 Hz instead of every frame!
    const dxCam = h.root.position.x - camFocusX;
    const dzCam = h.root.position.z - camFocusZ;
    const distSq = dxCam * dxCam + dzCam * dzCam;
    const stepDt = distSq > 1600 ? (h.accumDt += dt) : dt;
    if (distSq > 1600) {
      if (h.accumDt < 0.066) continue;
      h.accumDt = 0;
    }

    if (h.role === 'builder') {
      // Animated hammering motion on construction site!
      h.rightArm.rotation.x = -0.9 + Math.sin(elapsed * 9.5) * 0.75;
      h.leftArm.rotation.x = -0.3;
      h.leftLeg.rotation.x = 0;
      h.rightLeg.rotation.x = 0;
      continue;
    }
    if (!h.waypoints || h.waypoints.length < 2) {
      // Watchtower archer gentle idle scan
      h.root.rotation.y += Math.sin(elapsed * 0.6 + h.root.position.x) * 0.002;
      h.leftArm.rotation.x = -0.7;
      h.rightArm.rotation.x = -0.65;
      continue;
    }

    // Lazily precompute polyline segment lengths ONCE (zero per-frame array allocations!)
    const pts = h.waypoints;
    if (!h.segLens || h.totalLen === undefined) {
      const segLens: number[] = new Array(pts.length);
      let totalLen = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        segLens[i] = l;
        totalLen += l;
      }
      h.segLens = segLens;
      h.totalLen = totalLen;
    }
    const totalLen = h.totalLen;
    if (totalLen < 0.1) continue;

    h.progress = (h.progress + (h.speed * stepDt) / totalLen) % 1;
    let dist = h.progress * totalLen;
    let idx = 0;
    const segLens = h.segLens;
    while (idx < segLens.length - 1 && dist > segLens[idx]) {
      dist -= segLens[idx];
      idx++;
    }
    const a = pts[idx];
    const b = pts[(idx + 1) % pts.length];
    const t = segLens[idx] > 0.01 ? dist / segLens[idx] : 0;
    const x = a[0] + (b[0] - a[0]) * t;
    const z = a[1] + (b[1] - a[1]) * t;
    // Slight bridge elevation when crossing z in [29, 44] at |x| < 3.5
    const bridgeY = Math.abs(x) < 3.4 && z > 29 && z < 44 ? 0.88 : 0.12;

    h.root.position.set(x, bridgeY, z);
    h.root.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);

    // Natural animated striding legs & counter-swinging arms!
    const swing = Math.sin(elapsed * h.speed * 2.4 + idx) * 0.55;
    h.leftLeg.rotation.x = swing;
    h.rightLeg.rotation.x = -swing;
    h.leftArm.rotation.x = -swing * 0.7;
    h.rightArm.rotation.x = swing * 0.7;
  }
}
