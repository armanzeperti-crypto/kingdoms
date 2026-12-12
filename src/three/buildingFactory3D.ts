import * as THREE from 'three';
import { BuildingId, EraId } from '../data/gameConfig';
import { PbrTextureSet, WorldTextures } from './proceduralTextures';
import { createTorchBrazier, TorchNode3D } from './worldEnvironment3D';

function pbrMat(
  set: PbrTextureSet,
  opts: Partial<THREE.MeshStandardMaterialParameters> = {}
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map: set.map,
    bumpMap: set.bumpMap,
    bumpScale: set.bumpScale,
    roughnessMap: set.roughnessMap,
    roughness: 0.9,
    metalness: 0.04,
    ...opts,
  });
}

export interface AnimatedProp3D {
  mesh: THREE.Object3D;
  kind: 'spinY' | 'spinZ' | 'spinX' | 'bob';
  speed: number;
  baseY?: number;
}

export interface BuiltBuilding3D {
  group: THREE.Group;
  selectionRing: THREE.Mesh;
  animatedProps: AnimatedProp3D[];
  torches: TorchNode3D[];
}

interface EraPalette {
  wall: THREE.MeshStandardMaterial;
  wallDark: THREE.MeshStandardMaterial;
  column: THREE.MeshStandardMaterial;
  sasanianBrick: THREE.MeshStandardMaterial;
  trim: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  metalRoof: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  banner: THREE.MeshStandardMaterial;
  carpet: THREE.MeshStandardMaterial;
  darkDoor: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  turquoise: THREE.MeshStandardMaterial;
  wheat: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  darkRock: THREE.MeshStandardMaterial;
  fabricBase: PbrTextureSet;
}

const eraPaletteCache = new Map<EraId, { texRef: WorldTextures; palette: EraPalette }>();

function getCachedEraPalette(era: EraId, tex: WorldTextures): EraPalette {
  const hit = eraPaletteCache.get(era);
  if (hit && hit.texRef === tex) return hit.palette;
  const palette = makeEraPalette(era, tex);
  eraPaletteCache.set(era, { texRef: tex, palette });
  return palette;
}

function makeEraPalette(era: EraId, tex: WorldTextures): EraPalette {
  const wallSet =
    era === 1 ? tex.mudbrick : era === 2 ? tex.limestone : era === 3 ? tex.parthianBrick : tex.sasanianMarble;
  const wallTint = era === 1 ? 0xdac19c : era === 2 ? 0xe8ddc6 : era === 3 ? 0xd2a988 : 0xe4e0d8;
  const darkTint = era === 1 ? 0xb1926c : era === 2 ? 0xc2b396 : era === 3 ? 0xa77c5c : 0xc0bcb2;

  return {
    wall: pbrMat(wallSet, { color: wallTint, roughness: era === 4 ? 0.72 : 0.86 }),
    wallDark: pbrMat(wallSet, { color: darkTint, roughness: 0.92 }),
    column: pbrMat(tex.flutedColumn, {
      color: era === 1 ? 0xd3b992 : era === 4 ? 0xeae6dc : 0xe2d4b8,
      roughness: era >= 2 ? 0.62 : 0.86,
      metalness: era >= 2 ? 0.08 : 0.02,
    }),
    sasanianBrick: pbrMat(tex.sasanianBrick, { roughness: 0.84 }),
    trim:
      era === 2 || era === 4
        ? pbrMat(tex.turquoiseDome, { roughness: 0.36, metalness: 0.28 })
        : pbrMat(tex.sasanianBrick, {
            color: era === 1 ? 0x99734d : 0x9e4332,
            roughness: 0.84,
          }),
    gold: pbrMat(tex.goldTile, {
      color: 0xe2b84c,
      metalness: 0.84,
      roughness: 0.28,
    }),
    roof: pbrMat(era === 4 ? tex.turquoiseDome : era === 1 ? tex.wood : tex.terracottaRoof, {
      roughness: era === 4 ? 0.34 : 0.84,
      metalness: era === 4 ? 0.32 : 0.04,
    }),
    metalRoof: pbrMat(tex.metalRoof, {
      color: era === 4 ? 0x8ea0a6 : era === 2 ? 0xb99c68 : 0x869094,
      metalness: 0.74,
      roughness: 0.38,
    }),
    wood: pbrMat(tex.wood, { roughness: 0.92 }),
    bark: pbrMat(tex.bark, { color: 0x8d7258, roughness: 0.96 }),
    foliage: pbrMat(tex.foliage, { color: 0x739664, roughness: 0.88 }),
    grass: pbrMat(tex.grass, { color: 0x93a86b, roughness: 0.95 }),
    banner: pbrMat(tex.fabric, {
      color: era === 4 ? 0x1a538a : 0x941e22,
      roughness: 0.82,
    }),
    carpet: pbrMat(tex.fabric, { color: 0x9e1c24, roughness: 0.84 }),
    darkDoor: new THREE.MeshStandardMaterial({ color: 0x150e08, roughness: 0.96 }),
    terracotta: pbrMat(tex.terracottaRoof, { roughness: 0.82 }),
    turquoise: pbrMat(tex.turquoiseDome, { roughness: 0.34, metalness: 0.32 }),
    wheat: pbrMat(tex.wheat, { roughness: 0.94 }),
    rock: pbrMat(tex.rock, { roughness: 0.95 }),
    darkRock: pbrMat(tex.rock, { color: 0x5c626d, roughness: 0.92, metalness: 0.14 }),
    fabricBase: tex.fabric,
  };
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addColumn(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  h: number,
  r: number,
  p: EraPalette,
  withBullCapital = false
) {
  // Fluted Persepolis marble shaft (18-segment smooth cylinder with carved fluting PBR!)
  const col = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, h, 18), p.column);
  col.position.set(x, y + h / 2, z);
  col.castShadow = true;
  col.receiveShadow = true;
  parent.add(col);

  // Carved stepped plinth + bell-shaped Achaemenid lotus base
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(r * 3.0, 0.24, r * 3.0), p.wallDark);
  plinth.position.set(x, y + 0.12, z);
  plinth.receiveShadow = true;
  parent.add(plinth);

  const lotus = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.15, r * 1.48, 0.34, 14), p.column);
  lotus.position.set(x, y + 0.4, z);
  lotus.castShadow = true;
  parent.add(lotus);

  // Sculpted necking ring + golden Achaemenid Twin-Bull / Volute Capital
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.18, r * 1.05, 0.24, 14), p.gold);
  ring.position.set(x, y + h - 0.08, z);
  parent.add(ring);

  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(r * (withBullCapital ? 3.4 : 2.5), 0.46, r * 2.4),
    p.gold
  );
  cap.position.set(x, y + h + 0.24, z);
  cap.castShadow = true;
  parent.add(cap);

  if (withBullCapital) {
    // Twin projecting carved bull protomes facing left & right
    for (const side of [-1, 1]) {
      const bullHead = new THREE.Mesh(new THREE.BoxGeometry(r * 0.9, 0.38, r * 1.1), p.column);
      bullHead.position.set(x + side * r * 1.75, y + h + 0.28, z);
      bullHead.castShadow = true;
      parent.add(bullHead);
    }
  }
}

function addDome(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  radius: number,
  heightScale: number,
  mat: THREE.Material,
  goldMat: THREE.Material
) {
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.96, radius * 1.0, radius * 0.35, 16),
    goldMat
  );
  drum.position.set(x, y + radius * 0.17, z);
  parent.add(drum);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mat
  );
  dome.scale.set(1, heightScale, 1);
  dome.position.set(x, y + radius * 0.22, z);
  dome.castShadow = true;
  dome.receiveShadow = true;
  parent.add(dome);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.12, radius * 0.65, 8), goldMat);
  spire.position.set(x, y + radius * heightScale + radius * 0.42, z);
  parent.add(spire);
}

function addBanner(parent: THREE.Object3D, x: number, y: number, z: number, h: number, p: EraPalette) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 6), p.wood);
  pole.position.set(x, y + h / 2, z);
  parent.add(pole);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), p.gold);
  tip.position.set(x, y + h + 0.08, z);
  parent.add(tip);

  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.06), p.banner);
  cloth.position.set(x + 0.48, y + h - 0.45, z);
  cloth.castShadow = true;
  parent.add(cloth);
}

function addArchway(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  p: EraPalette
) {
  addBox(parent, w + 0.5, h + 0.35, 0.35, x, y, z, p.gold);
  addBox(parent, w, h, 0.44, x, y, z + 0.04, p.darkDoor);
}

function addMiniCypress(parent: THREE.Object3D, x: number, y: number, z: number, scale = 1, p: EraPalette) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 0.72 * scale, 6), p.bark);
  t.position.set(x, y + 0.36 * scale, z);
  t.castShadow = false;
  parent.add(t);
  for (const [rad, h, py] of [
    [0.58, 1.5, 1.25],
    [0.42, 1.35, 2.1],
  ] as [number, number, number][]) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(rad * scale, h * scale, 7), p.foliage);
    f.position.set(x, y + py * scale, z);
    f.castShadow = false;
    f.receiveShadow = true;
    parent.add(f);
  }
}

function addCrenellations(
  parent: THREE.Object3D,
  w: number,
  d: number,
  y: number,
  p: EraPalette,
  step = 1.4
) {
  const mat = p.wall;
  for (let x = -w / 2 + 0.4; x <= w / 2 - 0.3; x += step) {
    addBox(parent, 0.55, 0.55, 0.45, x, y, d / 2 - 0.22, mat);
    addBox(parent, 0.55, 0.55, 0.45, x, y, -d / 2 + 0.22, mat);
  }
  for (let z = -d / 2 + 0.4; z <= d / 2 - 0.3; z += step) {
    addBox(parent, 0.45, 0.55, 0.55, w / 2 - 0.22, y, z, mat);
    addBox(parent, 0.45, 0.55, 0.55, -w / 2 + 0.22, y, z, mat);
  }
}

function buildCitadel(g: THREE.Group, era: EraId, p: EraPalette, torches: TorchNode3D[]) {
  // Monumental Stepped Stone Base Terrace
  addBox(g, 11.4, 1.4, 10.6, 0, 0, 0, p.wallDark);
  addBox(g, 11.6, 0.32, 10.8, 0, 1.35, 0, p.trim);
  // Grand Royal Double Staircase descending toward south boulevard
  for (let s = 0; s < 4; s++) {
    addBox(g, 3.6, 0.35 * (4 - s), 0.7, 0, 0, 5.5 + s * 0.55, p.wall);
  }

  // Four corner keep bastions
  for (const cx of [-4.6, 4.6]) {
    for (const cz of [-4.2, 4.2]) {
      if (era >= 3) {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 4.6, 12), p.wall);
        cyl.position.set(cx, 1.4 + 2.3, cz);
        cyl.castShadow = true;
        cyl.receiveShadow = true;
        g.add(cyl);
        if (era === 4) addDome(g, cx, 6.0, cz, 1.25, 1.15, p.turquoise, p.gold);
        else {
          const cap = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.3, 12), p.terracotta);
          cap.position.set(cx, 6.65, cz);
          cap.castShadow = true;
          g.add(cap);
        }
      } else {
        addBox(g, 2.3, 4.0, 2.3, cx, 1.4, cz, p.wall);
        addBox(g, 2.45, 0.32, 2.45, cx, 5.1, cz, p.trim);
      }
    }
  }

  if (era === 1) {
    // Era 1 Median Ziggurat Fortress Citadel
    addBox(g, 8.2, 3.4, 7.6, 0, 1.4, -0.2, p.wall);
    addCrenellations(g, 8.2, 7.6, 4.8, p, 1.4);
    addBox(g, 5.2, 3.2, 4.8, 0, 4.8, -0.4, p.wallDark);
    addCrenellations(g, 5.2, 4.8, 8.0, p, 1.2);
    // Wooden watch canopy atop central keep
    for (const px of [-1.4, 1.4]) {
      for (const pz of [-1.4, 1.4]) {
        addBox(g, 0.24, 1.8, 0.24, px, 8.0, pz - 0.4, p.wood);
      }
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.5, 4), p.wood);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 10.55, -0.4);
    roof.castShadow = true;
    g.add(roof);
    addArchway(g, 0, 1.4, 3.65, 2.0, 2.4, p);
  } else if (era === 2) {
    // Era 2 Achaemenid Persepolis Apadana Palace with Tall Fluted Columns & Twin-Bull Capitals!
    addBox(g, 8.6, 1.0, 7.8, 0, 1.4, -0.2, p.wall);
    addBox(g, 6.2, 4.8, 5.8, 0, 2.4, -0.5, p.wallDark);
    // 10 Towering Persepolis fluted columns wrapping the grand Apadana portico
    for (const cx of [-3.6, -1.8, 0, 1.8, 3.6]) {
      addColumn(g, cx, 2.4, 3.2, 4.8, 0.34, p, true);
    }
    for (const cz of [-2.4, 0, 2.4]) {
      addColumn(g, -3.8, 2.4, cz, 4.8, 0.34, p, true);
      addColumn(g, 3.8, 2.4, cz, 4.8, 0.34, p, true);
    }
    // Monumental Apadana entablature + turquoise Persepolis frieze + golden winged solar emblem
    addBox(g, 8.8, 0.95, 8.0, 0, 7.6, -0.2, p.wall);
    addBox(g, 9.0, 0.42, 8.2, 0, 8.2, -0.2, p.turquoise);
    addBox(g, 9.1, 0.28, 8.3, 0, 8.6, -0.2, p.gold);
    // Winged Faravahar emblem crown on roof
    addBox(g, 4.4, 0.85, 0.65, 0, 8.9, -0.2, p.gold);
    const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), p.gold);
    sunDisc.position.set(0, 9.5, -0.2);
    g.add(sunDisc);
    addArchway(g, 0, 2.4, 2.45, 2.2, 3.2, p);
  } else if (era === 3) {
    // Era 3 Parthian Vaulted Iwan Fortress (Hatra / Ctesiphon)
    addBox(g, 8.8, 4.6, 7.8, 0, 1.4, -0.2, p.wall);
    addCrenellations(g, 8.8, 7.8, 6.0, p, 1.4);
    // Triple monumental vaulted Parthian Iwans facing south
    addBox(g, 4.6, 6.6, 5.4, 0, 2.4, -0.2, p.wall);
    addBox(g, 4.8, 0.45, 5.6, 0, 8.7, -0.2, p.gold);
    addArchway(g, 0, 2.4, 2.55, 2.8, 4.5, p);
    addArchway(g, -3.0, 1.4, 3.75, 1.6, 2.8, p);
    addArchway(g, 3.0, 1.4, 3.75, 1.6, 2.8, p);
    addDome(g, 0, 9.1, -0.8, 2.1, 1.1, p.terracotta, p.gold);
  } else {
    // Era 4 Sasanian Imperial Taq Kasra Palace with Baked-Brick Vaulting + Soaring Ribbed Turquoise & Gold Dome!
    addBox(g, 9.0, 4.4, 8.0, 0, 1.4, -0.2, p.wall);
    addBox(g, 9.2, 0.45, 8.2, 0, 5.5, -0.2, p.sasanianBrick);
    // Grand Taq Kasra vaulted central Iwan facade
    addBox(g, 5.2, 6.2, 6.2, 0, 2.2, 0.2, p.sasanianBrick);
    addBox(g, 5.4, 0.5, 6.4, 0, 8.1, 0.2, p.turquoise);
    addArchway(g, 0, 2.2, 3.35, 3.2, 4.8, p);
    // Secondary flanking Sasanian baked-brick domes
    addDome(g, -3.5, 5.8, -1.2, 1.35, 1.05, p.sasanianBrick, p.gold);
    addDome(g, 3.5, 5.8, -1.2, 1.35, 1.05, p.sasanianBrick, p.gold);
    // Soaring Sasanian Imperial Turquoise Dome + Golden Spire
    addDome(g, 0, 8.4, -0.6, 3.1, 1.38, p.turquoise, p.gold);
  }

  // Royal banners & twin eternal fire braziers (central citadel emits warm night glow!)
  addBanner(g, -4.6, 5.6, 4.2, 3.4, p);
  addBanner(g, 4.6, 5.6, 4.2, 3.4, p);
  const t1 = createTorchBrazier(-2.6, 1.6, 5.2, true);
  const t2 = createTorchBrazier(2.6, 1.6, 5.2, false);
  g.add(t1.group, t2.group);
  torches.push(t1.node, t2.node);
}

function buildCourt(g: THREE.Group, era: EraId, p: EraPalette, torches: TorchNode3D[]) {
  // Royal Audience Plinth + Woven Crimson Royal Carpet Staircase
  addBox(g, 8.4, 1.0, 7.6, 0, 0, 0, p.wallDark);
  for (let s = 0; s < 3; s++) {
    addBox(g, 2.4, 0.32 * (3 - s), 0.65, 0, 0, 3.85 + s * 0.55, p.carpet);
  }
  // Main Audience Hall
  addBox(g, 6.8, 3.6, 5.2, 0, 1.0, -0.4, p.wall);
  addBox(g, 7.0, 0.38, 5.4, 0, 4.35, -0.4, p.trim);
  // Iconic Front Colonnade (Persepolis golden twin-bull capitals!)
  for (const cx of [-2.6, -1.3, 1.3, 2.6]) {
    addColumn(g, cx, 1.0, 2.75, 3.4, 0.25, p, era >= 2);
  }
  addArchway(g, 0, 1.0, 2.25, 1.8, 2.7, p);

  if (era === 1) {
    // Warm gabled Median Council Hall
    addBox(g, 7.2, 0.5, 6.4, 0, 4.6, 0.1, p.wood);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.1, 4), p.wood);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(0, 6.1, -0.2);
    roof.castShadow = true;
    g.add(roof);
  } else if (era === 2) {
    // Achaemenid Golden-Crowned Hundred-Column Palace
    addBox(g, 7.4, 0.55, 6.6, 0, 4.75, 0.2, p.wall);
    addBox(g, 7.6, 0.35, 6.8, 0, 5.25, 0.2, p.turquoise);
    addBox(g, 4.2, 1.8, 3.8, 0, 5.5, -0.2, p.wall);
    addBox(g, 4.4, 0.32, 4.0, 0, 7.2, -0.2, p.gold);
  } else if (era === 3) {
    // Parthian Arched Chancellery
    addBox(g, 4.4, 2.6, 4.8, 0, 4.6, 0.1, p.wall);
    addArchway(g, 0, 4.6, 2.55, 2.0, 2.0, p);
    addDome(g, 0, 7.1, -0.3, 1.75, 1.1, p.terracotta, p.gold);
  } else {
    // Sasanian Imperial Turquoise-Domed Royal Court
    addBox(g, 7.2, 0.55, 6.4, 0, 4.7, 0.1, p.wall);
    addDome(g, 0, 5.2, -0.3, 2.4, 1.32, p.turquoise, p.gold);
  }

  addMiniCypress(g, -3.5, 1.0, 3.1, 0.95, p);
  addMiniCypress(g, 3.5, 1.0, 3.1, 0.95, p);
  addBanner(g, -3.2, 1.0, 3.4, 3.2, p);
  addBanner(g, 3.2, 1.0, 3.4, 3.2, p);
  const t1 = createTorchBrazier(-1.8, 1.15, 3.6, false);
  const t2 = createTorchBrazier(1.8, 1.15, 3.6, false);
  g.add(t1.group, t2.group);
  torches.push(t1.node, t2.node);
}

function buildAcademy(g: THREE.Group, era: EraId, p: EraPalette, anim: AnimatedProp3D[]) {
  addBox(g, 7.8, 0.85, 7.4, 0, 0, 0, p.wallDark);
  addBox(g, 6.2, 3.6, 5.6, 0, 0.85, -0.2, p.wall);
  addBox(g, 6.4, 0.4, 5.8, 0, 4.15, -0.2, p.turquoise);
  // Side colonnade portico
  for (const cx of [-2.2, -0.8, 0.8, 2.2]) {
    addColumn(g, cx, 0.85, 3.1, 2.8, 0.2, p, era >= 2);
  }
  addArchway(g, 0, 0.85, 2.65, 1.6, 2.4, p);
  // Shimmering Turquoise Persian Observatory Dome
  const domeR = 2.1 + era * 0.14;
  addDome(g, 0, 4.5, -0.3, domeR, 1.25, p.turquoise, p.gold);

  // Spinning 3D Golden Brass Astrolabe atop the Observatory Dome!
  const astrolabe = new THREE.Group();
  astrolabe.position.set(0, 4.5 + domeR * 1.25 + 1.4, -0.3);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 8, 20), p.gold);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.07, 8, 20), p.gold);
  ring2.rotation.x = Math.PI / 2.2;
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.06, 8, 16), p.gold);
  ring3.rotation.y = Math.PI / 3;
  astrolabe.add(ring1, ring2, ring3);
  g.add(astrolabe);
  anim.push({ mesh: astrolabe, kind: 'spinY', speed: 0.9 });

  addMiniCypress(g, -3.3, 0.85, 2.8, 0.9, p);
  addMiniCypress(g, 3.3, 0.85, 2.8, 0.9, p);
}

function buildMarket(g: THREE.Group, era: EraId, p: EraPalette) {
  addBox(g, 8.2, 0.65, 7.6, 0, 0, 0, p.wallDark);
  // Rear vaulted Caravanserai arcade
  addBox(g, 7.4, 3.2, 2.8, 0, 0.65, -2.0, p.wall);
  addBox(g, 7.6, 0.35, 3.0, 0, 3.6, -2.0, p.trim);
  for (const ax of [-2.2, 0, 2.2]) {
    addArchway(g, ax, 0.65, -0.58, 1.3, 2.1, p);
    addDome(g, ax, 3.9, -2.0, 0.95, 0.95, era === 4 ? p.turquoise : p.terracotta, p.gold);
  }
  // Vibrant Colorful Persian Silk Bazaar Awnings (Crimson, Turquoise, Saffron Gold)
  const stalls: [number, number, number][] = [
    [-2.4, 1.8, 0xc22c34],
    [0, 2.2, 0xdba028],
    [2.4, 1.8, 0x1e8fa8],
  ];
  for (const [sx, sz, col] of stalls) {
    for (const px of [-0.95, 0.95]) {
      for (const pz of [-0.8, 0.8]) {
        addBox(g, 0.14, 1.9, 0.14, sx + px, 0.65, sz + pz, p.wood);
      }
    }
    const awning = new THREE.Mesh(
      new THREE.ConeGeometry(1.55, 0.95, 4),
      pbrMat(p.fabricBase, { color: col, roughness: 0.82 })
    );
    awning.rotation.y = Math.PI / 4;
    awning.position.set(sx, 2.95, sz);
    awning.castShadow = true;
    g.add(awning);
    addBox(g, 1.3, 0.75, 0.85, sx, 0.65, sz, p.wood);
  }
}

function buildGranary(g: THREE.Group, era: EraId, p: EraPalette) {
  addBox(g, 7.6, 0.65, 7.2, 0, 0, 0, p.wallDark);
  // Three Iconic Domed Persian Grain Silos
  const silos: [number, number, number, number][] = [
    [-2.1, -1.2, 1.55, 3.4],
    [0.2, -1.6, 1.75, 4.0],
    [2.3, -1.0, 1.45, 3.2],
  ];
  for (const [sx, sz, sr, sh] of silos) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(sr * 0.92, sr, sh, 14), p.wall);
    cyl.position.set(sx, 0.65 + sh / 2, sz);
    cyl.castShadow = true;
    cyl.receiveShadow = true;
    g.add(cyl);
    addDome(g, sx, 0.65 + sh, sz, sr * 0.95, 1.05, era === 4 ? p.turquoise : p.wall, p.gold);
  }
  // Wooden front loading barn & golden wheat sacks
  addBox(g, 5.2, 2.2, 2.4, -0.4, 0.65, 1.7, p.wallDark);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.25, 2.9), p.wood);
  roof.position.set(-0.4, 3.05, 1.85);
  roof.rotation.x = 0.24;
  roof.castShadow = true;
  g.add(roof);
  for (const [wx, wz] of [[-2.4, 2.7], [-1.7, 2.9], [2.4, 2.2], [2.8, 2.7]]) {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), p.wheat);
    sack.scale.set(1.1, 0.85, 1.1);
    sack.position.set(wx, 1.0, wz);
    sack.castShadow = true;
    g.add(sack);
  }
}

function buildWarehouse(g: THREE.Group, era: EraId, p: EraPalette) {
  addBox(g, 7.6, 0.7, 7.0, 0, 0, 0, p.wallDark);
  addBox(g, 6.2, 3.4, 4.6, 0, 0.7, -0.6, p.wall);
  addBox(g, 6.4, 0.4, 4.8, 0, 3.85, -0.6, p.trim);
  addCrenellations(g, 6.2, 4.6, 4.1, p, 1.3);
  addArchway(g, -1.3, 0.7, 1.72, 1.4, 2.2, p);
  addArchway(g, 1.3, 0.7, 1.72, 1.4, 2.2, p);
  // Stacked cargo crates & barrels outside
  for (const [cx, cz, h] of [[-2.4, 2.5, 0.9], [-1.5, 2.7, 0.7], [2.2, 2.5, 1.0]]) {
    addBox(g, 0.9, h, 0.9, cx, 0.7, cz, p.wood);
  }
  if (era >= 3) addDome(g, 0, 4.1, -0.6, 1.5, 0.95, p.roof, p.gold);
}

function buildInfirmary(g: THREE.Group, era: EraId, p: EraPalette) {
  addBox(g, 7.6, 0.7, 7.2, 0, 0, 0, p.wallDark);
  // Serene U-shaped Healing Sanctuary around turquoise fountain pool
  addBox(g, 6.4, 3.1, 2.6, 0, 0.7, -1.8, p.wall);
  addBox(g, 1.9, 2.6, 3.8, -2.35, 0.7, 0.8, p.wall);
  addBox(g, 1.9, 2.6, 3.8, 2.35, 0.7, 0.8, p.wall);
  addBox(g, 6.6, 0.36, 2.8, 0, 3.55, -1.8, p.turquoise);
  addDome(g, 0, 3.8, -1.8, 1.65, 1.15, p.turquoise, p.gold);
  // Healing Courtyard Pool
  addBox(g, 2.2, 0.25, 2.0, 0, 0.7, 1.2, p.turquoise);
  // Crimson/Emerald Medical Crest above entrance
  const crestMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.45 });
  addBox(g, 0.9, 0.28, 0.28, 0, 2.8, -0.42, crestMat);
  addBox(g, 0.28, 0.9, 0.28, 0, 2.5, -0.42, crestMat);
  if (era >= 2) {
    addMiniCypress(g, -3.2, 0.7, 2.9, 0.85, p);
    addMiniCypress(g, 3.2, 0.7, 2.9, 0.85, p);
  }
}

function buildInfantryBarracks(g: THREE.Group, era: EraId, p: EraPalette) {
  addBox(g, 8.0, 0.65, 7.6, 0, 0, 0, p.wallDark);
  // Fortified barracks keep + corner watchtower
  addBox(g, 6.8, 3.2, 3.0, 0, 0.65, -1.8, p.wall);
  addCrenellations(g, 6.8, 3.0, 3.85, p, 1.3);
  addBox(g, 2.6, 5.4, 2.6, -2.2, 0.65, -1.8, p.wallDark);
  addCrenellations(g, 2.6, 2.6, 6.05, p, 1.0);
  if (era >= 3) addDome(g, -2.2, 6.1, -1.8, 1.15, 1.0, era === 4 ? p.turquoise : p.metalRoof, p.gold);
  else if (era === 2) {
    const capRoof = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.25, 4), p.metalRoof);
    capRoof.rotation.y = Math.PI / 4;
    capRoof.position.set(-2.2, 6.65, -1.8);
    capRoof.castShadow = true;
    g.add(capRoof);
  }
  addArchway(g, 1.1, 0.65, -0.28, 1.5, 2.2, p);
  // Crimson Royal Commander Tent in training courtyard
  const tent = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.4, 4), p.banner);
  tent.rotation.y = Math.PI / 4;
  tent.position.set(1.8, 1.85, 1.8);
  tent.castShadow = true;
  g.add(tent);
  // Sparring dummies & shield rack
  for (const dx of [-2.2, -1.0]) {
    addBox(g, 0.22, 1.5, 0.22, dx, 0.65, 2.0, p.wood);
    addBox(g, 1.0, 0.22, 0.22, dx, 1.65, 2.0, p.wood);
  }
  addBanner(g, -2.2, 6.05, -1.8, 2.8, p);
  addBanner(g, 3.2, 3.85, -0.6, 2.6, p);
}

function buildArcheryRange(g: THREE.Group, era: EraId, p: EraPalette) {
  addBox(g, 7.8, 0.65, 7.4, 0, 0, 0, p.wallDark);
  // Shooting gallery pavilion + tall arrow tower
  addBox(g, 5.8, 2.8, 2.6, -0.5, 0.65, -1.8, p.wall);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 3.1), p.terracotta);
  roof.position.set(-0.5, 3.65, -1.65);
  roof.rotation.x = 0.22;
  roof.castShadow = true;
  g.add(roof);
  addBox(g, 2.2, 5.0, 2.2, 2.5, 0.65, -1.8, p.wallDark);
  addCrenellations(g, 2.2, 2.2, 5.65, p, 0.9);
  if (era === 4) addDome(g, 2.5, 5.65, -1.8, 1.0, 1.0, p.turquoise, p.gold);

  // 3 Vivid Archery Targets in range yard
  const bullMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.7 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.8 });
  for (const tx of [-2.4, -0.6, 1.2]) {
    addBox(g, 0.16, 1.3, 0.16, tx, 0.65, 2.3, p.wood);
    const tgt = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 12), whiteMat);
    tgt.rotation.x = Math.PI / 2;
    tgt.position.set(tx, 1.65, 2.3);
    tgt.castShadow = true;
    g.add(tgt);
    const bull = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 10), bullMat);
    bull.rotation.x = Math.PI / 2;
    bull.position.set(tx, 1.65, 2.31);
    g.add(bull);
  }
  addBanner(g, 2.5, 5.65, -1.8, 2.6, p);
}

function buildStables(g: THREE.Group, era: EraId, p: EraPalette) {
  addBox(g, 8.0, 0.6, 7.6, 0, 0, 0, p.wallDark);
  // Grand L-shaped Terracotta-Roofed Persian Warhorse Barn
  addBox(g, 6.8, 2.9, 2.6, 0, 0.6, -2.0, p.wall);
  const roof1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 3.2), era === 4 ? p.turquoise : p.terracotta);
  roof1.position.set(0, 3.7, -1.9);
  roof1.rotation.x = 0.24;
  roof1.castShadow = true;
  g.add(roof1);
  for (const ax of [-2.0, 0, 2.0]) {
    addArchway(g, ax, 0.6, -0.68, 1.3, 2.0, p);
  }
  // Wooden Riding Paddock Fence + Water Trough + Hay Bales
  for (let fx = -3.4; fx <= 3.4; fx += 1.7) {
    addBox(g, 0.18, 1.15, 0.18, fx, 0.6, 3.2, p.wood);
  }
  addBox(g, 7.0, 0.14, 0.14, 0, 1.1, 3.2, p.wood);
  addBox(g, 7.0, 0.14, 0.14, 0, 1.5, 3.2, p.wood);
  addBox(g, 2.0, 0.55, 0.85, 1.8, 0.6, 2.2, p.turquoise);
  addBox(g, 1.4, 0.9, 1.1, -2.4, 0.6, 1.8, p.wheat);
  addBanner(g, 3.2, 3.5, -2.0, 2.6, p);
}

function buildSiegeWorkshop(g: THREE.Group, era: EraId, p: EraPalette, torches: TorchNode3D[]) {
  addBox(g, 8.0, 0.65, 7.6, 0, 0, 0, p.wallDark);
  // Heavy Stone & Timber Engineering Hall with Metallic Hammered-Bronze Roof
  addBox(g, 3.8, 3.6, 4.6, -1.8, 0.65, -1.0, p.wall);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 5.0), era >= 2 ? p.metalRoof : p.wood);
  roof.position.set(-1.8, 4.45, -1.0);
  roof.rotation.z = 0.18;
  roof.castShadow = true;
  g.add(roof);
  addArchway(g, -1.8, 0.65, 1.32, 2.0, 2.6, p);

  // Heavy Timber Gantry Crane & Siege Catapult Frame in Yard
  addBox(g, 0.32, 4.6, 0.32, 2.2, 0.65, -1.2, p.wood);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.28, 0.28), p.wood);
  boom.position.set(1.5, 4.75, -0.4);
  boom.rotation.y = 0.6;
  boom.castShadow = true;
  g.add(boom);

  // Catapult Base & Arm + Stacked Stone Siege Boulders
  addBox(g, 2.2, 0.45, 1.5, 1.8, 0.65, 1.8, p.wood);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.4, 0.22), p.wood);
  arm.position.set(1.8, 2.0, 1.8);
  arm.rotation.z = -0.45;
  arm.castShadow = true;
  g.add(arm);
  for (const [bx, bz] of [[0.2, 2.4], [0.8, 2.7], [-0.2, 2.8]]) {
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4, 1), p.rock);
    b.position.set(bx, 1.0, bz);
    b.castShadow = true;
    g.add(b);
  }
  const forge = createTorchBrazier(0.4, 0.85, 0.6, false);
  g.add(forge.group);
  torches.push(forge.node);
  if (era >= 2) addBanner(g, -3.4, 4.2, -2.8, 2.6, p);
}

function buildGatehouseWall(g: THREE.Group, era: EraId, p: EraPalette, torches: TorchNode3D[]) {
  // Monumental Fortified Southern Gatehouse (connects seamlessly to the Octagonal Curtain Wall!)
  const h = 4.6 + era * 0.55;
  addBox(g, 12.6, h, 3.0, 0, 0, 0, p.wall);
  addBox(g, 12.8, 0.45, 3.2, 0, h - 0.45, 0, p.trim);
  addCrenellations(g, 12.6, 3.0, h, p, 1.3);

  // Twin Towering Gate Bastions
  for (const tx of [-4.4, 4.4]) {
    if (era >= 3) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.15, h + 2.4, 14), p.wallDark);
      cyl.position.set(tx, (h + 2.4) / 2, 0.2);
      cyl.castShadow = true;
      g.add(cyl);
      if (era === 4) addDome(g, tx, h + 2.4, 0.2, 1.85, 1.2, p.turquoise, p.gold);
      else {
        const c = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.8, 12), p.terracotta);
        c.position.set(tx, h + 3.3, 0.2);
        c.castShadow = true;
        g.add(c);
      }
    } else {
      addBox(g, 3.4, h + 2.2, 3.6, tx, 0, 0.2, p.wallDark);
      addBox(g, 3.6, 0.45, 3.8, tx, h + 1.6, 0.2, p.trim);
      addCrenellations(g, 3.4, 3.6, h + 2.2, p, 1.1);
    }
    addBanner(g, tx, h + 2.2, 1.4, 3.0, p);
  }

  // Grand Bronze-Studded Gate Archway + Glowing Entrance Braziers
  addArchway(g, 0, 0, 1.52, 3.4, 3.6, p);
  const t1 = createTorchBrazier(-2.5, 0.6, 2.3, true);
  const t2 = createTorchBrazier(2.5, 0.6, 2.3, false);
  g.add(t1.group, t2.group);
  torches.push(t1.node, t2.node);
}

function buildOuterBuilding(
  id: BuildingId,
  g: THREE.Group,
  p: EraPalette,
  anim: AnimatedProp3D[],
  torches: TorchNode3D[]
) {
  if (id === 'farm_north' || id === 'farm_south') {
    // Lush Golden Wheat Terrace + Turquoise Irrigation Canal + Persian Farmhouse + Spinning Windmill!
    addBox(g, 9.6, 0.45, 8.8, 0, 0, 0, p.grass);
    addBox(g, 8.6, 0.32, 4.2, 0, 0.45, 1.8, p.wheat);
    addBox(g, 8.6, 0.36, 0.75, 0, 0.45, 1.8, p.turquoise);
    // Mudbrick farmhouse & barn
    addBox(g, 4.0, 2.5, 2.8, -1.6, 0.45, -2.0, p.wall);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.5, 4), p.terracotta);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-1.6, 3.7, -2.0);
    roof.castShadow = true;
    g.add(roof);
    // Persian Wooden Windmill / Silo with Spinning Sails!
    const mill = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 4.2, 10), p.wallDark);
    mill.position.set(2.4, 2.55, -2.0);
    mill.castShadow = true;
    g.add(mill);
    const blades = new THREE.Group();
    blades.position.set(2.4, 4.2, -0.9);
    const sailMat = pbrMat(p.fabricBase, { color: 0xe9dbc0, roughness: 0.82 });
    for (let b = 0; b < 4; b++) {
      const sail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.2, 0.08), sailMat);
      sail.position.y = 1.1;
      const arm = new THREE.Group();
      arm.rotation.z = (b * Math.PI) / 2;
      arm.add(sail);
      blades.add(arm);
    }
    g.add(blades);
    anim.push({ mesh: blades, kind: 'spinZ', speed: 1.1 });
    addMiniCypress(g, -3.9, 0.45, -2.8, 1.0, p);
    addMiniCypress(g, 4.0, 0.45, -2.8, 0.95, p);
  } else if (id === 'hunting_lodge') {
    addBox(g, 8.8, 0.42, 8.2, 0, 0, 0, p.grass);
    addBox(g, 4.2, 2.4, 3.4, -0.6, 0.42, -0.5, p.wood);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.9, 4), p.terracotta);
    roof.rotation.y = Math.PI / 4;
    roof.position.set(-0.6, 3.75, -0.5);
    roof.castShadow = true;
    g.add(roof);
    const camp = createTorchBrazier(2.4, 0.65, 1.8, false);
    g.add(camp.group);
    torches.push(camp.node);
    for (const [tx, tz, sc] of [[-3.4, -2.8, 1.2], [-3.5, 2.2, 1.05], [3.2, -2.6, 1.25], [3.4, 0.2, 1.0]]) {
      addMiniCypress(g, tx, 0.42, tz, sc, p);
    }
  } else if (id === 'pasture') {
    addBox(g, 9.4, 0.42, 8.8, 0, 0, 0, p.grass);
    addBox(g, 4.4, 2.4, 2.6, -1.6, 0.42, -2.2, p.wall);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.3, 3.1), p.wood);
    roof.position.set(-1.6, 3.05, -2.1);
    roof.rotation.x = 0.22;
    roof.castShadow = true;
    g.add(roof);
    // Ranch Fence + Grazing 3D White Sheep Flock
    for (const side of [-3.9, 3.9]) {
      addBox(g, 0.16, 0.9, 7.6, side, 0.42, 0, p.wood);
    }
    addBox(g, 7.9, 0.16, 0.16, 0, 1.05, 3.8, p.wood);
    const woolMat = pbrMat(p.fabricBase, { color: 0xece6d8, roughness: 0.94 });
    for (const [sx, sz] of [[-1.8, 1.2], [0.4, 2.0], [2.2, 1.0], [1.4, -0.6], [-0.8, 2.4]]) {
      const sheep = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), woolMat);
      sheep.scale.set(1.25, 0.9, 0.9);
      sheep.position.set(sx, 0.85, sz);
      sheep.castShadow = true;
      g.add(sheep);
    }
    addBox(g, 1.5, 1.0, 1.3, 2.4, 0.42, -2.2, p.wheat);
  } else if (id === 'lumber_mill') {
    addBox(g, 9.0, 0.45, 8.4, 0, 0, 0, p.grass);
    addBox(g, 4.8, 2.8, 3.6, -1.0, 0.45, -0.8, p.wood);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.32, 4.0), p.terracotta);
    roof.position.set(-1.0, 3.45, -0.8);
    roof.rotation.z = 0.16;
    roof.castShadow = true;
    g.add(roof);
    // Spinning 3D Waterwheel on right side!
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.22, 8, 14), p.wood);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(1.8, 1.75, -0.8);
    wheel.castShadow = true;
    g.add(wheel);
    anim.push({ mesh: wheel, kind: 'spinX', speed: 1.4 });
    // Stacked Cedar Timber Logs
    for (let i = 0; i < 4; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 2.8, 8), p.bark);
      log.rotation.z = Math.PI / 2;
      log.position.set(-1.2, 0.78 + (i > 2 ? 0.55 : 0), 2.2 + (i % 3) * 0.65);
      log.castShadow = true;
      g.add(log);
    }
    addMiniCypress(g, -3.7, 0.45, -3.0, 1.2, p);
    addMiniCypress(g, 3.5, 0.45, -2.8, 1.15, p);
  } else if (id === 'quarry') {
    // Stepped Pale Limestone Quarry Cliff + Carved Marble Blocks + Timber Lifting Crane!
    addBox(g, 9.4, 0.5, 8.6, 0, 0, 0, p.rock);
    addBox(g, 7.6, 2.6, 3.2, -0.2, 0.5, -2.2, p.rock);
    addBox(g, 5.4, 2.2, 2.2, -0.8, 3.1, -2.7, p.wall);
    for (const [bx, bz] of [[-2.0, 1.4], [0.2, 1.8], [2.2, 1.2], [1.2, 2.8]]) {
      addBox(g, 1.3, 0.9, 1.1, bx, 0.5, bz, p.wall);
    }
    // Quarry Crane
    addBox(g, 0.32, 4.8, 0.32, 2.4, 0.5, -0.2, p.wood);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.28, 0.28), p.wood);
    arm.position.set(1.2, 4.9, 0.5);
    arm.rotation.y = 0.5;
    arm.castShadow = true;
    g.add(arm);
  } else if (id === 'iron_mine') {
    // Craggy Dark Iron Mountain Peak + Timber Mine Tunnel + Glowing Molten Smelter Furnace!
    addBox(g, 9.2, 0.5, 8.4, 0, 0, 0, p.darkRock);
    const peak = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6.0, 7), p.darkRock);
    peak.position.set(-0.6, 3.5, -1.6);
    peak.castShadow = true;
    peak.receiveShadow = true;
    g.add(peak);
    // Timber Mine Tunnel Entrance
    addBox(g, 2.4, 2.4, 1.6, -0.6, 0.5, 0.8, p.wood);
    addBox(g, 1.8, 2.0, 1.7, -0.6, 0.5, 0.85, p.darkDoor);
    // Glowing Iron Smelter Chimney + Fire Brazier
    const smelter = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, 3.4, 10), p.metalRoof);
    smelter.position.set(2.6, 2.2, 1.4);
    smelter.castShadow = true;
    g.add(smelter);
    const fire = createTorchBrazier(2.6, 4.0, 1.4, false);
    g.add(fire.group);
    torches.push(fire.node);
  } else {
    // Gold Mint (ضرابخانه طلا — Gleaming Solid-Gold Domed Royal Treasury!)
    addBox(g, 8.4, 0.75, 7.8, 0, 0, 0, p.wallDark);
    addBox(g, 6.4, 3.4, 5.6, 0, 0.75, -0.2, p.wall);
    addBox(g, 6.6, 0.45, 5.8, 0, 3.85, -0.2, p.gold);
    addDome(g, 0, 4.2, -0.2, 2.25, 1.28, p.gold, p.gold);
    addArchway(g, 0, 0.75, 2.62, 1.8, 2.4, p);
    // Stacked gleaming gold bullion bars
    for (const [gx, gz] of [[-2.6, 2.8], [2.6, 2.8]]) {
      addBox(g, 1.1, 0.65, 0.8, gx, 0.75, gz, p.gold);
    }
    const t1 = createTorchBrazier(-2.2, 0.9, 3.3, false);
    const t2 = createTorchBrazier(2.2, 0.9, 3.3, false);
    g.add(t1.group, t2.group);
    torches.push(t1.node, t2.node);
  }
}

const MAIN_SHADOW_CASTER_BUILDINGS = new Set<BuildingId>([
  'citadel',
  'wall',
  'court',
  'academy',
  'market',
  'granary',
  'warehouse',
  'infirmary',
  'infantry_barracks',
  'archery_range',
  'stables',
  'siege_workshop',
]);

export function createBuilding3D(
  id: BuildingId,
  era: EraId,
  tex: WorldTextures,
  locked: boolean
): BuiltBuilding3D {
  const group = new THREE.Group();
  // Share cached EraPalette across buildings to minimize WebGL material/shader switches!
  const p = locked ? makeEraPalette(era, tex) : getCachedEraPalette(era, tex);
  const animatedProps: AnimatedProp3D[] = [];
  const torches: TorchNode3D[] = [];

  switch (id) {
    case 'citadel':
      buildCitadel(group, era, p, torches);
      break;
    case 'court':
      buildCourt(group, era, p, torches);
      break;
    case 'academy':
      buildAcademy(group, era, p, animatedProps);
      break;
    case 'market':
      buildMarket(group, era, p);
      break;
    case 'granary':
      buildGranary(group, era, p);
      break;
    case 'warehouse':
      buildWarehouse(group, era, p);
      break;
    case 'infirmary':
      buildInfirmary(group, era, p);
      break;
    case 'infantry_barracks':
      buildInfantryBarracks(group, era, p);
      break;
    case 'archery_range':
      buildArcheryRange(group, era, p);
      break;
    case 'stables':
      buildStables(group, era, p);
      break;
    case 'siege_workshop':
      buildSiegeWorkshop(group, era, p, torches);
      break;
    case 'wall':
      buildGatehouseWall(group, era, p, torches);
      break;
    default:
      buildOuterBuilding(id, group, p, animatedProps, torches);
      break;
  }

  // Shadow optimization: keep castShadow ONLY on Citadel, Walls & primary inner castle buildings!
  const allowShadows = MAIN_SHADOW_CASTER_BUILDINGS.has(id);
  if (!allowShadows) {
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = false;
      }
    });
  }

  // Dim locked buildings visually (e.g., Gold Mint before Era 2, Southern Orchard before Lv 3)
  if (locked) {
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const m = mesh.material as THREE.MeshStandardMaterial;
        if (m && 'color' in m && m.color) {
          m.color = m.color.clone().multiplyScalar(0.58);
        }
      }
    });
  }

  // Golden Hover/Selection Ground Ring (hidden until hovered!)
  const ringRadius = id === 'citadel' ? 6.8 : id === 'wall' ? 6.5 : 5.1;
  const selectionRing = new THREE.Mesh(
    new THREE.RingGeometry(ringRadius - 0.35, ringRadius, 36),
    new THREE.MeshBasicMaterial({
      color: 0xf7d872,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.position.y = 0.16;
  group.add(selectionRing);

  // Invisible generous-but-clean raycast proxy cylinder so clicking ANYWHERE on the building registers 100% accurately!
  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(ringRadius * 0.84, ringRadius * 0.88, id === 'citadel' ? 11.5 : 6.8, 12),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.position.y = id === 'citadel' ? 5.75 : 3.4;
  group.add(hitMesh);

  // Tag every child mesh for instant 3D Raycaster building lookup
  group.userData.buildingId = id;
  group.traverse((obj) => {
    obj.userData.buildingId = id;
  });

  return { group, selectionRing, animatedProps, torches };
}

/**
 * 3D Wooden Construction Scaffolding wrapped around any building actively upgrading!
 */
export function createScaffolding3D(radius = 4.6, height = 5.4): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x9e6b38, roughness: 0.9 });
  const plankMat = new THREE.MeshStandardMaterial({ color: 0xc99652, roughness: 0.88 });

  const corners: [number, number][] = [
    [-radius, -radius],
    [radius, -radius],
    [radius, radius],
    [-radius, radius],
  ];
  for (const [cx, cz] of corners) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, height, 5), poleMat);
    pole.position.set(cx, height / 2, cz);
    pole.castShadow = false;
    g.add(pole);
  }
  for (const h of [height * 0.42, height * 0.82]) {
    addBox(g, radius * 2.08, 0.22, 0.45, 0, h, radius, plankMat).castShadow = false;
    addBox(g, radius * 2.08, 0.22, 0.45, 0, h, -radius, plankMat).castShadow = false;
    addBox(g, 0.45, 0.22, radius * 2.08, radius, h, 0, plankMat).castShadow = false;
    addBox(g, 0.45, 0.22, radius * 2.08, -radius, h, 0, plankMat).castShadow = false;
  }
  return g;
}
