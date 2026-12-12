import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  normalMap?: THREE.CanvasTexture;
  bumpScale: number;
}

export interface WorldTextures {
  grass: PbrTextureSet;
  courtyardStone: PbrTextureSet;
  mudbrick: PbrTextureSet;
  limestone: PbrTextureSet;
  flutedColumn: PbrTextureSet;
  parthianBrick: PbrTextureSet;
  sasanianBrick: PbrTextureSet;
  sasanianMarble: PbrTextureSet;
  turquoiseDome: PbrTextureSet;
  goldTile: PbrTextureSet;
  cobbleRoad: PbrTextureSet;
  dirtRoad: PbrTextureSet;
  wood: PbrTextureSet;
  bark: PbrTextureSet;
  foliage: PbrTextureSet;
  terracottaRoof: PbrTextureSet;
  metalRoof: PbrTextureSet;
  fabric: PbrTextureSet;
  wheat: PbrTextureSet;
  water: PbrTextureSet;
  rock: PbrTextureSet;
  dispose: () => void;
}

/** Module-level texture cache so textures are generated once and shared across rebuilds/mounts */
let cachedWorldTextures: WorldTextures | null = null;
let cachedRefCount = 0;

function makeTriplet(size = 256) {
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return [c, c.getContext('2d')!] as const;
  };
  const [cCol, col] = mk();
  const [cBump, bump] = mk();
  const [cRough, rough] = mk();
  return { cCol, col, cBump, bump, cRough, rough, size };
}

function wrapTex(
  canvas: HTMLCanvasElement,
  rx: number,
  ry: number,
  srgb: boolean
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  // Smooth crisp mipmapped filtering (anisotropy = 4) for sharp ground & buildings without pixelation
  t.anisotropy = 4;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function buildSet(
  cCol: HTMLCanvasElement,
  cBump: HTMLCanvasElement,
  cRough: HTMLCanvasElement,
  rx: number,
  ry: number,
  bumpScale: number,
  cNormal?: HTMLCanvasElement
): PbrTextureSet {
  return {
    map: wrapTex(cCol, rx, ry, true),
    bumpMap: wrapTex(cBump, rx, ry, false),
    roughnessMap: wrapTex(cRough, rx, ry, false),
    normalMap: cNormal ? wrapTex(cNormal, rx, ry, false) : undefined,
    bumpScale,
  };
}

function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Lightweight 256x128 procedural Sky + Persian Highland Horizon IBL Environment Map
 * via THREE.PMREMGenerator for gold domes, turquoise glaze, metallic roofs & water glints.
 */
export function createSkyEnvironmentMap(renderer: THREE.WebGLRenderer): {
  texture: THREE.Texture;
  dispose: () => void;
} {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#3a6fa8');
  grad.addColorStop(0.32, '#78aad4');
  grad.addColorStop(0.49, '#edd9b8');
  grad.addColorStop(0.52, '#a38760');
  grad.addColorStop(0.7, '#5c663c');
  grad.addColorStop(1.0, '#2e3522');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const sunGrad = ctx.createRadialGradient(w * 0.28, h * 0.26, 1, w * 0.28, h * 0.26, 34);
  sunGrad.addColorStop(0, 'rgba(255, 250, 232, 1)');
  sunGrad.addColorStop(0.28, 'rgba(255, 234, 184, 0.72)');
  sunGrad.addColorStop(1, 'rgba(255, 224, 165, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);

  const equirect = new THREE.CanvasTexture(canvas);
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  equirect.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  pmrem.dispose();

  return {
    texture: envRT.texture,
    dispose: () => envRT.dispose(),
  };
}

/** 256px Weathered Persian steppe grass & soil */
function createGrassPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(1011);

  col.fillStyle = '#4B5E32';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#6E6E6E';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#E0E0E0';
  rough.fillRect(0, 0, size, size);

  const tones = ['#586938', '#3F512A', '#6A6E3E', '#7C6D46', '#47582E', '#625838'];
  for (let i = 0; i < 110; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 8 + rand() * 24;
    col.fillStyle = tones[Math.floor(rand() * tones.length)];
    col.globalAlpha = 0.24 + rand() * 0.22;
    col.beginPath();
    col.ellipse(x, y, r, r * (0.52 + rand() * 0.48), rand() * Math.PI, 0, Math.PI * 2);
    col.fill();

    bump.fillStyle = rand() > 0.5 ? '#8E8E8E' : '#525252';
    bump.globalAlpha = 0.26;
    bump.beginPath();
    bump.arc(x, y, r * 0.62, 0, Math.PI * 2);
    bump.fill();
  }

  const bladeCols = ['#5D723B', '#3B4E26', '#768145', '#887B50', '#4A5E31', '#697842'];
  for (let i = 0; i < 1500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    col.fillStyle = bladeCols[Math.floor(rand() * bladeCols.length)];
    col.globalAlpha = 0.45 + rand() * 0.35;
    col.fillRect(x, y, 1 + rand() * 1.5, 2.5 + rand() * 4);

    bump.fillStyle = rand() > 0.42 ? '#BEBEBE' : '#3C3C3C';
    bump.globalAlpha = 0.32;
    bump.fillRect(x, y, 1.5, 3);
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 16, 16, 0.44);
}

/** 256px Ashlar Stone / Mudbrick / Persepolis Limestone / Parthian & Sasanian Masonry */
function createMasonryPbr(opts: {
  seed: number;
  mortarCol: string;
  shades: string[];
  rows: number;
  cols: number;
  repeat: number;
  roughBase: number;
  bumpScale: number;
  reliefBand?: boolean;
  veins?: boolean;
  herringboneBand?: boolean;
}): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(opts.seed);

  col.fillStyle = opts.mortarCol;
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#141414';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#F2F2F2';
  rough.fillRect(0, 0, size, size);

  const bh = size / opts.rows;
  const bw = size / opts.cols;

  for (let r = 0; r < opts.rows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= opts.cols; c++) {
      const x = c * bw + off;
      const y = r * bh;
      const pad = 1.6;
      const w = bw - pad * 2;
      const h = bh - pad * 2;

      col.fillStyle = opts.shades[Math.floor(rand() * opts.shades.length)];
      col.fillRect(x + pad, y + pad, w, h);

      col.fillStyle = 'rgba(255,245,222,0.18)';
      col.fillRect(x + pad, y + pad, w, 1.8);
      col.fillStyle = 'rgba(18,12,6,0.26)';
      col.fillRect(x + pad, y + pad + h - 2, w, 2);

      const bhVal = Math.floor(172 + rand() * 62);
      bump.fillStyle = `rgb(${bhVal},${bhVal},${bhVal})`;
      bump.fillRect(x + pad, y + pad, w, h);

      const rv = Math.floor(Math.max(46, Math.min(246, opts.roughBase + (rand() - 0.5) * 48)));
      rough.fillStyle = `rgb(${rv},${rv},${rv})`;
      rough.fillRect(x + pad, y + pad, w, h);

      if (opts.reliefBand && r % 4 === 1) {
        col.fillStyle = 'rgba(84,66,42,0.26)';
        bump.fillStyle = '#7C7C7C';
        for (let k = 3; k < w - 3; k += 6) {
          col.fillRect(x + pad + k, y + pad + 2, 1.8, h - 4);
          bump.fillRect(x + pad + k, y + pad + 2, 1.8, h - 4);
        }
        const cx = x + pad + w * 0.5;
        const cy = y + pad + h * 0.5;
        const rad = Math.min(w, h) * 0.28;
        col.strokeStyle = 'rgba(235,216,174,0.34)';
        col.lineWidth = 1.2;
        col.beginPath();
        col.arc(cx, cy, rad, 0, Math.PI * 2);
        col.stroke();
      }

      if (opts.herringboneBand && r % 5 === 2) {
        col.strokeStyle = 'rgba(54,32,18,0.35)';
        col.lineWidth = 1.4;
        bump.strokeStyle = '#383838';
        bump.lineWidth = 1.5;
        for (let k = 2; k < w - 2; k += 7) {
          col.beginPath();
          col.moveTo(x + pad + k, y + pad + 1);
          col.lineTo(x + pad + k + 3.5, y + pad + h - 1);
          col.stroke();
          bump.beginPath();
          bump.moveTo(x + pad + k, y + pad + 1);
          bump.lineTo(x + pad + k + 3.5, y + pad + h - 1);
          bump.stroke();
        }
      }
    }
  }

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const dark = rand() > 0.42;
    col.fillStyle = dark ? 'rgba(34,24,14,0.15)' : 'rgba(248,238,216,0.12)';
    col.fillRect(x, y, 1.5 + rand() * 4, 1.5 + rand() * 8);
    bump.fillStyle = dark ? 'rgba(32,32,32,0.3)' : 'rgba(240,240,240,0.22)';
    bump.fillRect(x, y, 1.5 + rand() * 3, 1.5 + rand() * 3.5);
  }

  if (opts.veins) {
    col.strokeStyle = 'rgba(122, 134, 148, 0.26)';
    col.lineWidth = 1.2;
    for (let v = 0; v < 16; v++) {
      col.beginPath();
      let vx = rand() * size;
      let vy = rand() * size;
      col.moveTo(vx, vy);
      for (let s = 0; s < 5; s++) {
        vx += (rand() - 0.3) * 24;
        vy += (rand() - 0.5) * 18;
        col.lineTo(vx, vy);
      }
      col.stroke();
    }
  }

  return buildSet(cCol, cBump, cRough, opts.repeat, opts.repeat, opts.bumpScale);
}

/** 256px Persepolis Marble Fluted Column + Carved Relief Band */
function createFlutedColumnPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(3044);

  col.fillStyle = '#D5C7AD';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#B8B8B8';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#9C9C9C';
  rough.fillRect(0, 0, size, size);

  const flutes = 20;
  const fw = size / flutes;
  for (let i = 0; i < flutes; i++) {
    const x = i * fw;
    const gCol = col.createLinearGradient(x, 0, x + fw, 0);
    gCol.addColorStop(0.0, '#E4D8C0');
    gCol.addColorStop(0.5, '#9E8E72');
    gCol.addColorStop(1.0, '#E4D8C0');
    col.fillStyle = gCol;
    col.fillRect(x, 0, fw, size);

    const gBump = bump.createLinearGradient(x, 0, x + fw, 0);
    gBump.addColorStop(0.0, '#F0F0F0');
    gBump.addColorStop(0.5, '#282828');
    gBump.addColorStop(1.0, '#F0F0F0');
    bump.fillStyle = gBump;
    bump.fillRect(x, 0, fw, size);
  }

  for (const by of [14, 222]) {
    col.fillStyle = '#BFA36D';
    col.fillRect(0, by, size, 18);
    bump.fillStyle = '#D8D8D8';
    bump.fillRect(0, by, size, 18);
    for (let rx = 8; rx < size; rx += 16) {
      col.fillStyle = '#DFC488';
      col.beginPath();
      col.arc(rx, by + 9, 4, 0, Math.PI * 2);
      col.fill();
    }
  }

  for (let i = 0; i < 360; i++) {
    col.fillStyle = rand() > 0.5 ? 'rgba(65,54,38,0.12)' : 'rgba(255,250,238,0.1)';
    col.fillRect(rand() * size, rand() * size, 2, 4);
  }

  return buildSet(cCol, cBump, cRough, 1, 1, 0.4);
}

/** 256px Glazed Persian Turquoise Ceramic Mosaic & Imperial Hammered Gold */
function createGlazedMosaicPbr(goldDominant: boolean): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(goldDominant ? 881 : 771);

  col.fillStyle = goldDominant ? '#946C1B' : '#0B4C5B';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#202020';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#D6D6D6';
  rough.fillRect(0, 0, size, size);

  const step = 32;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const tileTone = goldDominant
        ? rand() > 0.5 ? '#D4A53C' : '#BF8E2B'
        : rand() > 0.5 ? '#1B7B8E' : '#14687A';
      col.fillStyle = tileTone;
      col.beginPath();
      col.moveTo(x + step / 2, y + 1.5);
      col.lineTo(x + step - 1.5, y + step / 2);
      col.lineTo(x + step / 2, y + step - 1.5);
      col.lineTo(x + 1.5, y + step / 2);
      col.closePath();
      col.fill();
      col.strokeStyle = goldDominant ? '#F0CE72' : '#CFA348';
      col.lineWidth = 1.4;
      col.stroke();

      bump.fillStyle = '#E4E4E4';
      bump.beginPath();
      bump.moveTo(x + step / 2, y + 2);
      bump.lineTo(x + step - 2, y + step / 2);
      bump.lineTo(x + step / 2, y + step - 2);
      bump.lineTo(x + 2, y + step / 2);
      bump.closePath();
      bump.fill();

      const gloss = Math.floor(38 + rand() * 24);
      rough.fillStyle = `rgb(${gloss},${gloss},${gloss})`;
      rough.beginPath();
      rough.moveTo(x + step / 2, y + 2);
      rough.lineTo(x + step - 2, y + step / 2);
      rough.lineTo(x + step / 2, y + step - 2);
      rough.lineTo(x + 2, y + step / 2);
      rough.closePath();
      rough.fill();

      col.fillStyle = '#E8C262';
      col.beginPath();
      col.arc(x + step / 2, y + step / 2, 2.5, 0, Math.PI * 2);
      col.fill();
    }
  }

  if (!goldDominant) {
    for (let x = 0; x < size; x += 32) {
      col.fillStyle = 'rgba(218, 178, 86, 0.28)';
      col.fillRect(x - 1, 0, 2, size);
      bump.fillStyle = '#FFFFFF';
      bump.fillRect(x - 1, 0, 2, size);
    }
  }

  return buildSet(cCol, cBump, cRough, 2, 2, 0.36);
}

/** 256px Hammered Oxidized Bronze / Copper-Iron Metallic Roof Plates */
function createMetalRoofPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(5512);

  col.fillStyle = '#4B565C';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#606060';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#787878';
  rough.fillRect(0, 0, size, size);

  const panelW = 32;
  const panelH = 64;
  const plateShades = ['#5D696D', '#525E63', '#667172', '#596765', '#6A6558'];

  for (let y = 0; y < size; y += panelH) {
    for (let x = 0; x < size; x += panelW) {
      col.fillStyle = plateShades[Math.floor(rand() * plateShades.length)];
      col.fillRect(x + 1.5, y + 1.5, panelW - 3, panelH - 3);

      col.fillStyle = '#384145';
      col.fillRect(x, y, 2, panelH);
      bump.fillStyle = '#F2F2F2';
      bump.fillRect(x, y, 2, panelH);

      const bv = Math.floor(135 + rand() * 35);
      bump.fillStyle = `rgb(${bv},${bv},${bv})`;
      bump.fillRect(x + 2, y + 1.5, panelW - 4, panelH - 3);

      const rv = Math.floor(72 + rand() * 58);
      rough.fillStyle = `rgb(${rv},${rv},${rv})`;
      rough.fillRect(x + 2, y + 1.5, panelW - 4, panelH - 3);

      for (const [rx, ry] of [
        [x + 5, y + 5],
        [x + panelW - 5, y + 5],
        [x + 5, y + panelH - 5],
        [x + panelW - 5, y + panelH - 5],
      ]) {
        col.fillStyle = '#8C9496';
        col.beginPath();
        col.arc(rx, ry, 1.4, 0, Math.PI * 2);
        col.fill();
      }
    }
  }

  return buildSet(cCol, cBump, cRough, 2, 2, 0.34);
}

/** 256px Rounded Cobblestone Avenue */
function createCobbleRoadPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(612);

  col.fillStyle = '#685942';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#121212';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#EFEFEF';
  rough.fillRect(0, 0, size, size);

  const rows = 12;
  const cols = 10;
  const rh = size / rows;
  const cw = size / cols;
  const stoneShades = ['#B6A280', '#A5906D', '#C0AC89', '#9A8565', '#AE9876'];

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.48);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off + 1.5;
      const y = r * rh + 1.5;
      const w = cw - 3;
      const h = rh - 3;
      col.fillStyle = stoneShades[Math.floor(rand() * stoneShades.length)];
      col.beginPath();
      col.roundRect(x, y, w, h, 3);
      col.fill();

      const bh = Math.floor(178 + rand() * 65);
      bump.fillStyle = `rgb(${bh},${bh},${bh})`;
      bump.beginPath();
      bump.roundRect(x, y, w, h, 3);
      bump.fill();

      const rv = Math.floor(148 + rand() * 58);
      rough.fillStyle = `rgb(${rv},${rv},${rv})`;
      rough.beginPath();
      rough.roundRect(x, y, w, h, 3);
      rough.fill();
    }
  }
  return buildSet(cCol, cBump, cRough, 2, 6, 0.48);
}

/** 256px Compacted Earth & Wheel-Rut Country Road */
function createDirtRoadPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(818);

  col.fillStyle = '#A4885E';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#888888';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#E6E6E6';
  rough.fillRect(0, 0, size, size);

  col.fillStyle = 'rgba(88, 66, 40, 0.38)';
  col.fillRect(0, 58, size, 24);
  col.fillRect(0, 174, size, 24);
  bump.fillStyle = '#444444';
  bump.fillRect(0, 60, size, 20);
  bump.fillRect(0, 176, size, 20);

  const tones = ['#B5996D', '#93784F', '#C1A67B', '#7F6642', '#9D855E'];
  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    col.fillStyle = tones[Math.floor(rand() * tones.length)];
    col.globalAlpha = 0.44;
    col.fillRect(x, y, 1.5 + rand() * 3, 1.5 + rand() * 2.5);
    bump.fillStyle = rand() > 0.5 ? '#BCBCBC' : '#4E4E4E';
    bump.globalAlpha = 0.3;
    bump.fillRect(x, y, 2, 2);
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 1, 4, 0.38);
}

/** 256px Weathered Aged Cedar Timber Planks */
function createWoodPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(409);

  col.fillStyle = '#5F3D23';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#1E1E1E';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#DCDCDC';
  rough.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 16) {
    col.fillStyle = rand() > 0.5 ? '#6A462A' : '#573820';
    col.fillRect(0, y + 1, size, 14);
    bump.fillStyle = '#BCBCBC';
    bump.fillRect(0, y + 1, size, 14);
    for (let g = 0; g < 8; g++) {
      const gy = y + 1 + rand() * 13;
      col.fillStyle = rand() > 0.5 ? 'rgba(215,175,130,0.1)' : 'rgba(24,12,5,0.2)';
      col.fillRect(0, gy, size, 1);
    }
  }
  return buildSet(cCol, cBump, cRough, 2, 2, 0.36);
}

/** 128px Cypress & Olive Tree Bark */
function createBarkPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(128);
  const rand = seededRandom(901);

  col.fillStyle = '#4B3623';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#505050';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#E8E8E8';
  rough.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1.5 + rand() * 3;
    const h = 8 + rand() * 20;
    col.fillStyle = rand() > 0.45 ? '#5E452F' : '#352517';
    col.globalAlpha = 0.6;
    col.fillRect(x, y, w, h);
    bump.fillStyle = rand() > 0.45 ? '#C8C8C8' : '#262626';
    bump.globalAlpha = 0.5;
    bump.fillRect(x, y, w, h);
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 2, 2, 0.48);
}

/** 128px Cypress Needle & Olive Leaf Canopy */
function createFoliagePbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(128);
  const rand = seededRandom(902);

  col.fillStyle = '#2B4426';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#606060';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#D4D4D4';
  rough.fillRect(0, 0, size, size);

  const leafTones = ['#395B30', '#243C21', '#4A6E3B', '#587842', '#1F341D', '#647C47'];
  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 1.5 + rand() * 3;
    const ry = 2.5 + rand() * 5;
    col.fillStyle = leafTones[Math.floor(rand() * leafTones.length)];
    col.globalAlpha = 0.72;
    col.beginPath();
    col.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    col.fill();

    const bv = Math.floor(45 + rand() * 195);
    bump.fillStyle = `rgb(${bv},${bv},${bv})`;
    bump.globalAlpha = 0.5;
    bump.beginPath();
    bump.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    bump.fill();
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 2, 2, 0.42);
}

/** 128px Woven Persian Silk/Wool Fabric */
function createFabricPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(128);
  col.fillStyle = '#EAE2D0';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#808080';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#D2D2D2';
  rough.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    col.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(20,16,10,0.12)';
    col.fillRect(0, y, size, 2);
    bump.fillStyle = y % 8 === 0 ? '#AEAEAE' : '#585858';
    bump.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 4) {
    col.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(20,16,10,0.09)';
    col.fillRect(x, 0, 2, size);
  }
  return buildSet(cCol, cBump, cRough, 2, 2, 0.2);
}

/** 256px Terracotta Clay Roof Shingles */
function createTerracottaPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(519);

  col.fillStyle = '#622D1B';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#141414';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#C8C8C8';
  rough.fillRect(0, 0, size, size);

  const shades = ['#934328', '#843921', '#9F4B2F', '#7B341E', '#8D442B'];
  for (let y = 0; y < size; y += 22) {
    for (let x = 0; x < size; x += 18) {
      col.fillStyle = shades[Math.floor(rand() * shades.length)];
      col.beginPath();
      col.roundRect(x + 1, y + 1, 16, 20, 4);
      col.fill();
      col.fillStyle = 'rgba(255,220,185,0.16)';
      col.fillRect(x + 2.5, y + 2, 4.5, 17);

      const bv = Math.floor(195 + rand() * 45);
      bump.fillStyle = `rgb(${bv},${bv},${bv})`;
      bump.beginPath();
      bump.roundRect(x + 1.5, y + 1.5, 15, 19, 3.5);
      bump.fill();
    }
  }
  return buildSet(cCol, cBump, cRough, 2, 2, 0.45);
}

/** 256px Sunlit Furrowed Golden Wheat */
function createWheatPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(616);

  col.fillStyle = '#99762C';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#2C2C2C';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#E6E6E6';
  rough.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 12) {
    col.fillStyle = '#70531D';
    col.fillRect(0, y, size, 3);
    col.fillStyle = '#C59D40';
    col.fillRect(0, y + 3, size, 8);
    bump.fillStyle = '#CECECE';
    bump.fillRect(0, y + 3, size, 7);
  }
  for (let i = 0; i < 1100; i++) {
    col.fillStyle = rand() > 0.45 ? '#DBB85A' : '#836320';
    col.fillRect(rand() * size, rand() * size, 1.5, 3);
  }
  return buildSet(cCol, cBump, cRough, 3, 3, 0.42);
}

/** 128px Specular River Water with True Tileable Tangent-Space Normal Map */
function createWaterPbr(): PbrTextureSet {
  const size = 128;
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(size);
  const cNorm = document.createElement('canvas');
  cNorm.width = size;
  cNorm.height = size;
  const normCtx = cNorm.getContext('2d')!;

  const heights = new Float32Array(size * size);
  const tau = Math.PI * 2;
  for (let y = 0; y < size; y++) {
    const v = (y / size) * tau;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * tau;
      heights[y * size + x] =
        Math.sin(u * 3 + v * 2) * 0.34 +
        Math.cos(u * 5 - v * 4) * 0.24 +
        Math.sin(u * 9 + v * 7) * 0.16 +
        Math.sin(u * 2 - v * 6) * 0.16;
    }
  }

  const colImg = col.createImageData(size, size);
  const bumpImg = bump.createImageData(size, size);
  const roughImg = rough.createImageData(size, size);
  const normImg = normCtx.createImageData(size, size);
  const sampleH = (x: number, y: number) => heights[((y + size) % size) * size + ((x + size) % size)];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const h = sampleH(x, y);
      const hx = (sampleH(x + 1, y) - sampleH(x - 1, y)) * 2.6;
      const hy = (sampleH(x, y + 1) - sampleH(x, y - 1)) * 2.6;

      let nx = -hx;
      let ny = -hy;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      normImg.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normImg.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normImg.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normImg.data[idx + 3] = 255;

      const crest = Math.max(0, h);
      colImg.data[idx] = Math.min(255, Math.round(18 + crest * 46));
      colImg.data[idx + 1] = Math.min(255, Math.round(92 + crest * 56));
      colImg.data[idx + 2] = Math.min(255, Math.round(112 + crest * 48));
      colImg.data[idx + 3] = 255;

      const bVal = Math.max(0, Math.min(255, Math.round((h * 0.5 + 0.5) * 255)));
      bumpImg.data[idx] = bVal;
      bumpImg.data[idx + 1] = bVal;
      bumpImg.data[idx + 2] = bVal;
      bumpImg.data[idx + 3] = 255;

      const rVal = Math.max(14, Math.min(92, Math.round(24 + crest * 30)));
      roughImg.data[idx] = rVal;
      roughImg.data[idx + 1] = rVal;
      roughImg.data[idx + 2] = rVal;
      roughImg.data[idx + 3] = 255;
    }
  }

  col.putImageData(colImg, 0, 0);
  bump.putImageData(bumpImg, 0, 0);
  rough.putImageData(roughImg, 0, 0);
  normCtx.putImageData(normImg, 0, 0);

  return buildSet(cCol, cBump, cRough, 12, 2.5, 0.28, cNorm);
}

/** 256px Rugged Zagros Mountain Granite & Ochre Cliff Strata */
function createRockPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough, size } = makeTriplet(256);
  const rand = seededRandom(929);

  col.fillStyle = '#7A614A';
  col.fillRect(0, 0, size, size);
  bump.fillStyle = '#707070';
  bump.fillRect(0, 0, size, size);
  rough.fillStyle = '#E2E2E2';
  rough.fillRect(0, 0, size, size);

  const tones = ['#8B7056', '#675240', '#987B5E', '#584738', '#776F65'];
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 8 + rand() * 30;
    const h = 4 + rand() * 14;
    col.fillStyle = tones[Math.floor(rand() * tones.length)];
    col.globalAlpha = 0.56;
    col.fillRect(x, y, w, h);

    const bv = Math.floor(35 + rand() * 205);
    bump.fillStyle = `rgb(${bv},${bv},${bv})`;
    bump.globalAlpha = 0.55;
    bump.fillRect(x, y, w, h);
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 4, 4, 0.56);
}

/**
 * Returns a cached shared WorldTextures instance (256px / 128px PBR CanvasTextures)
 * so repeated mounts/rebuilds reuse GPU textures cleanly without bloating mobile VRAM!
 */
export function createWorldTextures(): WorldTextures {
  cachedRefCount++;
  if (cachedWorldTextures) return cachedWorldTextures;

  const grass = createGrassPbr();
  const courtyardStone = createMasonryPbr({
    seed: 111,
    mortarCol: '#746248',
    shades: ['#BDA782', '#B19973', '#C6B18B', '#A68E6A'],
    rows: 8,
    cols: 8,
    repeat: 9,
    roughBase: 192,
    bumpScale: 0.34,
  });
  const mudbrick = createMasonryPbr({
    seed: 222,
    mortarCol: '#6C5134',
    shades: ['#B1895A', '#A37B4E', '#BA9364', '#9A7348'],
    rows: 10,
    cols: 5,
    repeat: 2,
    roughBase: 224,
    bumpScale: 0.44,
  });
  const limestone = createMasonryPbr({
    seed: 333,
    mortarCol: '#86775E',
    shades: ['#CFC0A2', '#C4B494', '#D7C9AD', '#B9A788'],
    rows: 8,
    cols: 4,
    repeat: 2,
    roughBase: 172,
    bumpScale: 0.38,
    reliefBand: true,
  });
  const flutedColumn = createFlutedColumnPbr();
  const parthianBrick = createMasonryPbr({
    seed: 444,
    mortarCol: '#593925',
    shades: ['#A2704C', '#936240', '#AC7852', '#875838'],
    rows: 12,
    cols: 6,
    repeat: 2,
    roughBase: 205,
    bumpScale: 0.46,
  });
  const sasanianBrick = createMasonryPbr({
    seed: 488,
    mortarCol: '#5C412B',
    shades: ['#B6855A', '#A7774E', '#C29368', '#9B6D46'],
    rows: 12,
    cols: 6,
    repeat: 2,
    roughBase: 190,
    bumpScale: 0.42,
    herringboneBand: true,
  });
  const sasanianMarble = createMasonryPbr({
    seed: 555,
    mortarCol: '#788188',
    shades: ['#D6D2C7', '#CCC7BB', '#DDD9CE', '#C2BEB2'],
    rows: 8,
    cols: 4,
    repeat: 2,
    roughBase: 118,
    bumpScale: 0.28,
    veins: true,
  });
  const turquoiseDome = createGlazedMosaicPbr(false);
  const goldTile = createGlazedMosaicPbr(true);
  const cobbleRoad = createCobbleRoadPbr();
  const dirtRoad = createDirtRoadPbr();
  const wood = createWoodPbr();
  const bark = createBarkPbr();
  const foliage = createFoliagePbr();
  const terracottaRoof = createTerracottaPbr();
  const metalRoof = createMetalRoofPbr();
  const fabric = createFabricPbr();
  const wheat = createWheatPbr();
  const water = createWaterPbr();
  const rock = createRockPbr();

  const sets = [
    grass,
    courtyardStone,
    mudbrick,
    limestone,
    flutedColumn,
    parthianBrick,
    sasanianBrick,
    sasanianMarble,
    turquoiseDome,
    goldTile,
    cobbleRoad,
    dirtRoad,
    wood,
    bark,
    foliage,
    terracottaRoof,
    metalRoof,
    fabric,
    wheat,
    water,
    rock,
  ];

  cachedWorldTextures = {
    grass,
    courtyardStone,
    mudbrick,
    limestone,
    flutedColumn,
    parthianBrick,
    sasanianBrick,
    sasanianMarble,
    turquoiseDome,
    goldTile,
    cobbleRoad,
    dirtRoad,
    wood,
    bark,
    foliage,
    terracottaRoof,
    metalRoof,
    fabric,
    wheat,
    water,
    rock,
    dispose: () => {
      cachedRefCount = Math.max(0, cachedRefCount - 1);
      if (cachedRefCount === 0 && cachedWorldTextures) {
        for (const s of sets) {
          s.map.dispose();
          s.bumpMap.dispose();
          s.roughnessMap.dispose();
          s.normalMap?.dispose();
        }
        cachedWorldTextures = null;
      }
    },
  };

  return cachedWorldTextures;
}
