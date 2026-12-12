import * as THREE from 'three';
import { EraId } from '../data/gameConfig';
import { PbrTextureSet, WorldTextures } from './proceduralTextures';

function makePbrMaterial(
  set: PbrTextureSet,
  opts: Partial<THREE.MeshStandardMaterialParameters> = {}
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: set.map,
    bumpMap: set.bumpMap,
    bumpScale: set.bumpScale,
    roughnessMap: set.roughnessMap,
    roughness: 0.92,
    metalness: 0.04,
    ...opts,
  });
}
import {
  BUILDING_SLOTS_3D,
  CASTLE_TOWER_POSITIONS,
  CASTLE_WALL_RING,
  ROAD_NETWORK_3D,
} from './worldLayout3D';

export interface TorchNode3D {
  flame: THREE.Mesh;
  halo?: THREE.Mesh;
  light?: THREE.PointLight;
  baseY: number;
  phase: number;
}

export interface WorldEnvironmentHandles {
  root: THREE.Group;
  wallsGroup: THREE.Group;
  terrainMesh: THREE.Mesh;
  waterMesh: THREE.Mesh;
  clouds: { mesh: THREE.Group; speed: number; minX: number; maxX: number }[];
  torches: TorchNode3D[];
  rebuildWallsForEra: (era: EraId) => void;
}

function riverCenterZ(x: number): number {
  return 36.5 + Math.sin(x * 0.045) * 2.8 + Math.cos(x * 0.02) * 1.4;
}

function getTerrainHeight(x: number, z: number): number {
  // Keep inner fortress courtyard and outer building pads completely level at y = 0
  if (Math.abs(x) < 33 && z > -29 && z < 28) return 0;

  // Check proximity to outer building flat pads or roads -> flatten smoothly to y = 0
  for (const slot of Object.values(BUILDING_SLOTS_3D)) {
    const d = Math.hypot(x - slot.x, z - slot.z);
    if (d < slot.footprintRadius + 4.5) return 0;
  }

  // Carve smooth southern river channel (keep bridge span at |x| < 5 shallow-banked)
  const rz = riverCenterZ(x);
  const distRiver = Math.abs(z - rz);
  if (distRiver < 6.8) {
    const t = 1 - distRiver / 6.8;
    return -1.85 * t * t;
  }

  // Keep road corridors & approach ramps gently level
  if (Math.abs(x) < 6 && z > 20 && z < 60) return 0;

  // Scenic distant Zagros mountain ridges on far north & far east perimeter
  let h = 0;
  if (z < -36) {
    const nz = (-36 - z) / 48;
    h += Math.pow(nz, 1.45) * 22 * (0.65 + 0.35 * Math.sin(x * 0.09) * Math.cos(z * 0.08));
  }
  if (x > 64) {
    const ex = (x - 64) / 45;
    h += Math.pow(ex, 1.4) * 18 * (0.7 + 0.3 * Math.cos(z * 0.1 + x * 0.05));
  }
  if (x < -64) {
    const wx = (-64 - x) / 50;
    h += Math.pow(wx, 1.35) * 9 * (0.7 + 0.3 * Math.sin(z * 0.08));
  }
  // Gentle natural meadow undulation outside playable flats
  const distCenter = Math.hypot(x, z);
  if (distCenter > 58 && distRiver > 9) {
    h += Math.sin(x * 0.08) * Math.cos(z * 0.08) * 0.7;
  }
  return Math.max(-2.0, h);
}

function createCypressTree(
  scale: number,
  seed: number,
  trunkMat: THREE.Material,
  foliageMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.28 * scale, 1.2 * scale, 6), trunkMat);
  trunk.position.y = 0.6 * scale;
  trunk.castShadow = false;
  trunk.receiveShadow = false;
  g.add(trunk);

  // Layered realistic Persian cypress tiers (castShadow = false for smooth mobile WebView FPS)
  const tiers: [number, number, number][] = [
    [0.95, 2.2, 1.9],
    [0.8, 2.2, 3.1],
    [0.52, 1.9, 4.3],
  ];
  for (let i = 0; i < tiers.length; i++) {
    const [rad, h, py] = tiers[i];
    const cone = new THREE.Mesh(new THREE.ConeGeometry(rad * scale, h * scale, 7), foliageMat);
    cone.position.set(Math.sin(seed + i) * 0.04 * scale, py * scale, Math.cos(seed + i) * 0.04 * scale);
    cone.rotation.y = (seed * 0.7 + i * 0.5) % Math.PI;
    cone.castShadow = false;
    cone.receiveShadow = true;
    g.add(cone);
  }
  return g;
}

function createOliveTree(
  scale: number,
  trunkMat: THREE.Material,
  leafMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.3 * scale, 1.5 * scale, 6), trunkMat);
  trunk.position.y = 0.75 * scale;
  trunk.castShadow = false;
  trunk.receiveShadow = false;
  g.add(trunk);

  const puffs: [number, number, number, number][] = [
    [0, 2.25, 0, 1.15],
    [0.7, 1.92, 0.36, 0.85],
    [-0.65, 1.96, -0.32, 0.88],
    [0.16, 2.62, -0.38, 0.76],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(pr * scale, 0), leafMat);
    m.scale.set(1.12, 0.82, 1.05);
    m.position.set(px * scale, py * scale, pz * scale);
    m.castShadow = false;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

interface SharedRoadMats {
  royal: THREE.MeshStandardMaterial;
  cobble: THREE.MeshStandardMaterial;
  dirt: THREE.MeshStandardMaterial;
  curb: THREE.MeshStandardMaterial;
  royalInlay: THREE.MeshStandardMaterial;
}

function createRoadRibbon(
  points: [number, number][],
  width: number,
  style: 'royal' | 'cobble' | 'dirt',
  roadMats: SharedRoadMats
): THREE.Group {
  const g = new THREE.Group();
  const mat = style === 'royal' ? roadMats.royal : style === 'cobble' ? roadMats.cobble : roadMats.dirt;

  for (let i = 0; i < points.length - 1; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.1) continue;

    const seg = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, len + width * 0.32), mat);
    seg.position.set((x1 + x2) / 2, style === 'royal' ? 0.08 : 0.05, (z1 + z2) / 2);
    seg.rotation.y = Math.atan2(dx, dz);
    seg.castShadow = false;
    seg.receiveShadow = true;
    g.add(seg);

    // Subtle stone curb border on royal & cobble streets (shared material, no shadow casting)
    if (style !== 'dirt') {
      for (const side of [-1, 1]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, len), roadMats.curb);
        const angle = Math.atan2(dx, dz);
        const nx = Math.cos(angle) * (width * 0.5 + 0.08) * side;
        const nz = -Math.sin(angle) * (width * 0.5 + 0.08) * side;
        curb.position.set((x1 + x2) / 2 + nx, 0.08, (z1 + z2) / 2 + nz);
        curb.rotation.y = angle;
        curb.castShadow = false;
        curb.receiveShadow = true;
        g.add(curb);
      }
    }

    // Glazed turquoise mosaic royal inlay strip along the North-South Royal Boulevard
    if (style === 'royal' && Math.abs(x1) < 1 && Math.abs(x2) < 1 && z2 <= 24) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, len), roadMats.royalInlay);
      strip.position.set((x1 + x2) / 2, 0.085, (z1 + z2) / 2);
      strip.castShadow = false;
      strip.receiveShadow = true;
      g.add(strip);
    }
  }
  return g;
}

function createStoneBridge(tex: WorldTextures, torches: TorchNode3D[]): THREE.Group {
  const g = new THREE.Group();
  const stoneMat = makePbrMaterial(tex.limestone, { roughness: 0.88 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x917c5c, roughness: 0.88 });

  // Slightly arched bridge deck spanning z = 29 to z = 44 over the turquoise river
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.8, 15.2), stoneMat);
  deck.position.set(0, 0.45, 36.5);
  deck.castShadow = true;
  deck.receiveShadow = true;
  g.add(deck);

  // Bridge ramps connecting seamlessly to ground roads
  const rampN = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.5, 3.2), stoneMat);
  rampN.position.set(0, 0.18, 28.4);
  rampN.rotation.x = 0.14;
  rampN.receiveShadow = true;
  g.add(rampN);

  const rampS = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.5, 3.2), stoneMat);
  rampS.position.set(0, 0.18, 44.6);
  rampS.rotation.x = -0.14;
  rampS.receiveShadow = true;
  g.add(rampS);

  // Stone bridge piers resting deep in the riverbed
  for (const pz of [32.5, 36.5, 40.5]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 1.4), trimMat);
    pier.position.set(0, -1.1, pz);
    pier.castShadow = true;
    pier.receiveShadow = true;
    g.add(pier);
  }

  // Left & right crenellated stone parapets + glowing bridge braziers
  for (const sx of [-3.05, 3.05]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.05, 15.0), stoneMat);
    wall.position.set(sx, 1.25, 36.5);
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    for (const pz of [30.2, 36.5, 42.8]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.5, 0.75), trimMat);
      post.position.set(sx, 1.45, pz);
      post.castShadow = true;
      g.add(post);

      if (pz !== 36.5) {
        const torch = createTorchBrazier(sx, 2.35, pz, false);
        g.add(torch.group);
        torches.push(torch.node);
      }
    }
  }
  return g;
}

export function createTorchBrazier(
  x: number,
  y: number,
  z: number,
  withPointLight = false
): { group: THREE.Group; node: TorchNode3D } {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.2, 0.42, 7),
    new THREE.MeshStandardMaterial({ color: 0x8e6b32, metalness: 0.78, roughness: 0.32 })
  );
  bowl.castShadow = false;
  group.add(bowl);

  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa634 });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.7, 6), flameMat);
  flame.position.y = 0.46;
  group.add(flame);

  // Warm translucent fire halo sphere that intensifies smoothly at dusk & night
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xff8c24,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.82, 7, 6), haloMat);
  halo.position.y = 0.52;
  group.add(halo);

  let light: THREE.PointLight | undefined;
  if (withPointLight) {
    light = new THREE.PointLight(0xff9430, 0, 32, 1.55);
    light.position.y = 1.15;
    group.add(light);
  }

  return {
    group,
    node: { flame, halo, light, baseY: 0.46, phase: x * 0.7 + z * 0.4 },
  };
}

function getEraWallMaterials(era: EraId, tex: WorldTextures) {
  if (era === 1) {
    return {
      wall: makePbrMaterial(tex.mudbrick, { roughness: 0.94 }),
      trim: makePbrMaterial(tex.wood, { color: 0x9b7a52, roughness: 0.9 }),
      accent: makePbrMaterial(tex.fabric, { color: 0x8e2422, roughness: 0.8 }),
      roof: makePbrMaterial(tex.wood, { roughness: 0.92 }),
    };
  }
  if (era === 2) {
    return {
      wall: makePbrMaterial(tex.limestone, { roughness: 0.82 }),
      trim: makePbrMaterial(tex.turquoiseDome, { roughness: 0.42, metalness: 0.24 }),
      accent: makePbrMaterial(tex.goldTile, { metalness: 0.8, roughness: 0.32 }),
      roof: makePbrMaterial(tex.metalRoof, { color: 0xb29a68, metalness: 0.72, roughness: 0.42 }),
    };
  }
  if (era === 3) {
    return {
      wall: makePbrMaterial(tex.parthianBrick, { roughness: 0.86 }),
      trim: makePbrMaterial(tex.sasanianBrick, { color: 0xb06e4d, roughness: 0.82 }),
      accent: makePbrMaterial(tex.goldTile, { metalness: 0.76, roughness: 0.36 }),
      roof: makePbrMaterial(tex.terracottaRoof, { roughness: 0.8 }),
    };
  }
  return {
    wall: makePbrMaterial(tex.sasanianMarble, { roughness: 0.72, metalness: 0.08 }),
    trim: makePbrMaterial(tex.sasanianBrick, { color: 0xc29872, roughness: 0.8 }),
    accent: makePbrMaterial(tex.goldTile, { metalness: 0.84, roughness: 0.28 }),
    roof: makePbrMaterial(tex.turquoiseDome, { roughness: 0.34, metalness: 0.32 }),
  };
}

function populateFortressWalls(
  wallsGroup: THREE.Group,
  era: EraId,
  tex: WorldTextures,
  torches: TorchNode3D[]
) {
  // Dispose previous wall meshes cleanly
  while (wallsGroup.children.length > 0) {
    wallsGroup.remove(wallsGroup.children[0]);
  }
  // Remove old wall torches (keep bridge torches which are first 4)
  torches.length = Math.min(torches.length, 4);

  const mats = getEraWallMaterials(era, tex);
  const wallHeight = 3.6 + era * 0.45;
  const towerHeight = 5.8 + era * 0.7;

  // Build curtain walls along octagonal ring (leaving clean opening for South Gatehouse building at z = 23.8 and North Gate at z = -25.5)
  for (let i = 0; i < CASTLE_WALL_RING.length; i++) {
    const [x1, z1] = CASTLE_WALL_RING[i];
    const [x2, z2] = CASTLE_WALL_RING[(i + 1) % CASTLE_WALL_RING.length];

    // Skip middle of southern wall where the interactive `wall` Gatehouse building sits (x in [-7, 7], z = 23.8)
    const isSouthWall = Math.abs(z1 - 23.8) < 1 && Math.abs(z2 - 23.8) < 1;
    const isNorthWall = Math.abs(z1 + 25.5) < 1 && Math.abs(z2 + 25.5) < 1;

    const addWallSpan = (ax: number, az: number, bx: number, bz: number) => {
      const dx = bx - ax;
      const dz = bz - az;
      const len = Math.hypot(dx, dz);
      if (len < 0.5) return;
      const angle = Math.atan2(dx, dz);

      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.75, wallHeight, len), mats.wall);
      wall.position.set((ax + bx) / 2, wallHeight / 2, (az + bz) / 2);
      wall.rotation.y = angle;
      wall.castShadow = true;
      wall.receiveShadow = true;
      wallsGroup.add(wall);

      // Decorative Era frieze band near parapet
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, len), mats.trim);
      trim.position.set((ax + bx) / 2, wallHeight - 0.35, (az + bz) / 2);
      trim.rotation.y = angle;
      wallsGroup.add(trim);

      // Stepped Persian battlements / merlons
      const merlonCount = Math.max(2, Math.floor(len / 2.2));
      for (let m = 0; m < merlonCount; m++) {
        const t = (m + 0.5) / merlonCount;
        const mx = ax + dx * t;
        const mz = az + dz * t;
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 0.9), mats.wall);
        merlon.position.set(mx, wallHeight + 0.36, mz);
        merlon.rotation.y = angle;
        merlon.castShadow = false;
        wallsGroup.add(merlon);
      }
    };

    if (isSouthWall) {
      addWallSpan(-13.5, 23.8, -6.2, 23.8);
      addWallSpan(6.2, 23.8, 13.5, 23.8);
    } else if (isNorthWall) {
      addWallSpan(-12.0, -25.5, -3.4, -25.5);
      addWallSpan(3.4, -25.5, 12.0, -25.5);
      // North Royal Archway Gate
      const archTop = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.2, 2.4), mats.wall);
      archTop.position.set(0, wallHeight + 0.2, -25.5);
      archTop.castShadow = true;
      wallsGroup.add(archTop);
      const archTrim = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.45, 2.55), mats.trim);
      archTrim.position.set(0, wallHeight + 1.15, -25.5);
      wallsGroup.add(archTrim);
    } else {
      addWallSpan(x1, z1, x2, z2);
    }
  }

  // 8 Corner Guard Watchtowers (distinct architecture per Era!)
  CASTLE_TOWER_POSITIONS.forEach(([tx, tz], idx) => {
    const tower = new THREE.Group();
    tower.position.set(tx, 0, tz);

    if (era === 3 || era === 4) {
      // Parthian & Sasanian cylindrical stone bastion towers!
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(2.05, 2.35, towerHeight, 14),
        mats.wall
      );
      cyl.position.y = towerHeight / 2;
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      tower.add(cyl);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(2.28, 2.28, 0.55, 14),
        mats.trim
      );
      collar.position.y = towerHeight - 0.35;
      tower.add(collar);

      if (era === 4) {
        // Gleaming Sasanian turquoise dome cap + golden finial
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(1.95, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
          mats.roof
        );
        dome.position.y = towerHeight + 0.15;
        dome.castShadow = true;
        tower.add(dome);
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.0, 8), mats.accent);
        finial.position.y = towerHeight + 2.3;
        tower.add(finial);
      } else {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(2.25, 2.0, 12), mats.roof);
        cone.position.y = towerHeight + 1.0;
        cone.castShadow = true;
        tower.add(cone);
      }
    } else {
      // Median & Achaemenid Persepolis square crenellated watchtowers
      const body = new THREE.Mesh(new THREE.BoxGeometry(3.7, towerHeight, 3.7), mats.wall);
      body.position.y = towerHeight / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      tower.add(body);

      const band = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.55, 3.95), mats.trim);
      band.position.y = towerHeight - 0.45;
      tower.add(band);

      for (const cx of [-1.45, 0, 1.45]) {
        for (const cz of [-1.45, 1.45]) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.75), mats.wall);
          m.position.set(cx, towerHeight + 0.42, cz);
          m.castShadow = true;
          tower.add(m);
        }
      }
      if (era === 2) {
        const goldCap = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.25, 3.85), mats.accent);
        goldCap.position.y = towerHeight + 0.05;
        tower.add(goldCap);
      }
    }

    // Royal fluttering banner mast on every tower
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 3.2, 6),
      new THREE.MeshStandardMaterial({ color: 0x5c3c20, roughness: 0.9 })
    );
    pole.position.set(1.1, towerHeight + 1.5, 1.1);
    tower.add(pole);

    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.75, 0.08),
      new THREE.MeshStandardMaterial({
        color: era === 4 ? 0x1d6fb8 : 0xb82026,
        roughness: 0.65,
      })
    );
    flag.position.set(1.75, towerHeight + 2.5, 1.1);
    flag.castShadow = true;
    tower.add(flag);

    // Night fire brazier on every tower (flames + halos on all 8 towers; dynamic PointLights kept on Citadel & Gatehouse to stay ultra-fast on mobile!)
    const torch = createTorchBrazier(-1.1, towerHeight + 0.25, 1.1, false);
    tower.add(torch.group);
    torches.push(torch.node);

    wallsGroup.add(tower);
  });
}

export function createWorldEnvironment3D(
  initialEra: EraId,
  tex: WorldTextures
): WorldEnvironmentHandles {
  const root = new THREE.Group();
  const torches: TorchNode3D[] = [];

  // 1. Sculpted 3D Persian Highland Valley Terrain (optimized 56x44 mesh for mobile GPUs)
  const terrainGeo = new THREE.PlaneGeometry(250, 200, 56, 44);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const cGrass = new THREE.Color(0x6e8c45);
  const cDry = new THREE.Color(0xb89668);
  const cRock = new THREE.Color(0x9d7a58);
  const cBank = new THREE.Color(0x7c7448);

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getTerrainHeight(x, z);
    posAttr.setY(i, y);

    const col = cGrass.clone();
    // Eastern Zagros foothill warm ochre/rock coloring
    if (x > 34) {
      const t = Math.min(1, (x - 34) / 34);
      col.lerp(cDry, t * 0.78);
    }
    if (y > 3.2) {
      col.lerp(cRock, Math.min(1, (y - 3.2) / 10));
    } else if (y < -0.3) {
      col.lerp(cBank, Math.min(1, -y / 1.5));
    }
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    makePbrMaterial(tex.grass, {
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.01,
    })
  );
  terrainMesh.receiveShadow = true;
  root.add(terrainMesh);

  // 2. Paved Sunlit Sandstone Inner Castle Courtyard Floor
  const shape = new THREE.Shape();
  CASTLE_WALL_RING.forEach(([x, z], idx) => {
    if (idx === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();
  const plazaGeo = new THREE.ShapeGeometry(shape);
  plazaGeo.rotateX(-Math.PI / 2);
  const plazaMesh = new THREE.Mesh(
    plazaGeo,
    makePbrMaterial(tex.courtyardStone, {
      roughness: 0.9,
      metalness: 0.03,
      color: 0xd8c7a8,
    })
  );
  plazaMesh.position.y = 0.03;
  plazaMesh.receiveShadow = true;
  root.add(plazaMesh);

  // 3. Complete 3D Connected Road Network (shared cached PBR materials — zero texture cloning!)
  const roadMats: SharedRoadMats = {
    royal: makePbrMaterial(tex.cobbleRoad, { roughness: 0.88, metalness: 0.03, color: 0xd9cab0 }),
    cobble: makePbrMaterial(tex.cobbleRoad, { roughness: 0.88, metalness: 0.03, color: 0xcbbba0 }),
    dirt: makePbrMaterial(tex.dirtRoad, { roughness: 0.96, metalness: 0.02, color: 0xc6b08c }),
    curb: new THREE.MeshStandardMaterial({ color: 0x7e6d53, roughness: 0.92 }),
    royalInlay: makePbrMaterial(tex.turquoiseDome, { roughness: 0.52, metalness: 0.2 }),
  };
  for (const seg of ROAD_NETWORK_3D) {
    root.add(createRoadRibbon(seg.points, seg.width, seg.style, roadMats));
  }

  // 4. Sparkling Reflective 3D Turquoise Persian River (Mobile-optimized Standard PBR + Normal Map!)
  const waterGeo = new THREE.PlaneGeometry(250, 12.8, 48, 4);
  waterGeo.rotateX(-Math.PI / 2);
  const wPos = waterGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < wPos.count; i++) {
    const wx = wPos.getX(i);
    const wz = wPos.getZ(i);
    wPos.setZ(i, wz + riverCenterZ(wx));
  }
  waterGeo.computeVertexNormals();
  const waterMat = new THREE.MeshStandardMaterial({
    map: tex.water.map,
    normalMap: tex.water.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: tex.water.roughnessMap,
    color: 0x248ea4,
    roughness: 0.16,
    metalness: 0.28,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 0.93,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = -0.35;
  waterMesh.castShadow = false;
  waterMesh.receiveShadow = true;
  root.add(waterMesh);

  // 5. Grand 3D Arched Persian Stone Bridge spanning the river
  root.add(createStoneBridge(tex, torches));

  // 6. 4-Era Evolving Octagonal Fortress Walls & 8 Watchtowers
  const wallsGroup = new THREE.Group();
  root.add(wallsGroup);
  populateFortressWalls(wallsGroup, initialEra, tex, torches);

  // 7. Lush Persian Cypress & Olive Groves Framing the Valley & Riverbanks
  const treeCoords: [number, number, 'cypress' | 'olive', number][] = [
    [-36, -10, 'cypress', 1.1],
    [-34, 8, 'cypress', 1.0],
    [-38, 22, 'olive', 1.15],
    [-64, -18, 'cypress', 1.25],
    [-65, 6, 'olive', 1.2],
    [-60, 26, 'cypress', 1.1],
    [-46, 46, 'olive', 1.2],
    [-18, 46, 'cypress', 1.05],
    [-22, 27, 'cypress', 0.95],
    [22, 27, 'cypress', 0.95],
    [16, 46, 'olive', 1.15],
    [32, 44, 'cypress', 1.15],
    [52, -26, 'cypress', 1.2],
    [34, -27, 'olive', 1.05],
    [-32, -28, 'olive', 1.1],
    [-14, -30, 'cypress', 1.05],
    [14, -30, 'cypress', 1.05],
    [-50, -32, 'cypress', 1.25],
  ];
  // Shared cached materials across ALL valley trees (zero duplicate materials!)
  const cypressTrunkMat = makePbrMaterial(tex.bark, { color: 0x8e7258, roughness: 0.96, metalness: 0.02 });
  const cypressLeafMatA = makePbrMaterial(tex.foliage, { color: 0x6f9260, roughness: 0.9, metalness: 0.02 });
  const cypressLeafMatB = makePbrMaterial(tex.foliage, { color: 0x7da068, roughness: 0.9, metalness: 0.02 });
  const oliveTrunkMat = makePbrMaterial(tex.bark, { color: 0x9b8268, roughness: 0.96 });
  const oliveLeafMat = makePbrMaterial(tex.foliage, { color: 0x98ae7c, roughness: 0.88 });

  treeCoords.forEach(([tx, tz, kind, sc], i) => {
    const ty = Math.max(0, getTerrainHeight(tx, tz));
    const tree =
      kind === 'cypress'
        ? createCypressTree(sc, i, cypressTrunkMat, i % 2 === 0 ? cypressLeafMatA : cypressLeafMatB)
        : createOliveTree(sc, oliveTrunkMat, oliveLeafMat);
    tree.position.set(tx, ty, tz);
    root.add(tree);
  });

  // 8. Sculpted Rocky Outcrops & Zagros Boulders on Eastern Highland (castShadow = false for mobile FPS)
  const rockMat = makePbrMaterial(tex.rock, { roughness: 0.95 });
  const rockCoords: [number, number, number][] = [
    [66, -24, 4.2],
    [70, -10, 3.6],
    [68, 8, 4.4],
    [64, 24, 3.2],
    [48, -32, 3.8],
    [26, -38, 5.2],
    [-26, -42, 4.8],
  ];
  for (const [rx, rz, rs] of rockCoords) {
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), rockMat);
    boulder.scale.set(1.4, 0.72, 1.1);
    boulder.position.set(rx, Math.max(0, getTerrainHeight(rx, rz)) + rs * 0.25, rz);
    boulder.rotation.set(rx * 0.1, rz * 0.2, 0);
    boulder.castShadow = false;
    boulder.receiveShadow = true;
    root.add(boulder);
  }

  // 9. Soft Translucent 3D Drifting Clouds High Over the Valley
  const clouds: { mesh: THREE.Group; speed: number; minX: number; maxX: number }[] = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  for (let c = 0; c < 5; c++) {
    const cg = new THREE.Group();
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(4.5 + p * 1.4, 10, 8), cloudMat);
      puff.scale.set(1.9, 0.45, 1.1);
      puff.position.set((p - 1) * 5.2, (p % 2) * 0.8, (p - 1) * 1.2);
      cg.add(puff);
    }
    cg.position.set(-95 + c * 46, 36 + (c % 2) * 5, -30 + c * 18);
    root.add(cg);
    clouds.push({ mesh: cg, speed: 1.4 + (c % 3) * 0.45, minX: -120, maxX: 120 });
  }

  return {
    root,
    wallsGroup,
    terrainMesh,
    waterMesh,
    clouds,
    torches,
    rebuildWallsForEra: (era: EraId) => populateFortressWalls(wallsGroup, era, tex, torches),
  };
}
