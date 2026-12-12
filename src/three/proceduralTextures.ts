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

function makeTriplet(size = 512) {
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    return [c, c.getContext('2d')!] as const;
  };
  const [cCol, col] = mk();
  const [cBump, bump] = mk();
  const [cRough, rough] = mk();
  return { cCol, col, cBump, bump, cRough, rough };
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
  t.anisotropy = 8;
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
 * Generates a lightweight realistic procedural Sky + Persian Highland Horizon IBL Environment Map
 * via THREE.PMREMGenerator so gold domes, turquoise glaze, metallic roofs, armor, and river water
 * display authentic Age of Empires Mobile PBR specular reflections!
 */
export function createSkyEnvironmentMap(renderer: THREE.WebGLRenderer): {
  texture: THREE.Texture;
  dispose: () => void;
} {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Vertical sky-to-horizon-to-earth gradient
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#3a6fa8'); // Deep Persian zenith sky
  grad.addColorStop(0.32, '#78aad4'); // Mid sky
  grad.addColorStop(0.49, '#edd9b8'); // Warm sunlit horizon haze
  grad.addColorStop(0.52, '#a38760'); // Distant Zagros foothills
  grad.addColorStop(0.7, '#5c663c'); // Highland steppe bounce
  grad.addColorStop(1.0, '#2e3522'); // Ground shadow bounce
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft radiant solar disc for crisp specular glints on water, gold finials & bronze roofs
  const sunGrad = ctx.createRadialGradient(w * 0.28, h * 0.26, 2, w * 0.28, h * 0.26, 68);
  sunGrad.addColorStop(0, 'rgba(255, 250, 232, 1)');
  sunGrad.addColorStop(0.25, 'rgba(255, 234, 184, 0.72)');
  sunGrad.addColorStop(1, 'rgba(255, 224, 165, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);

  // Secondary soft cloud sheen bands
  ctx.fillStyle = 'rgba(255, 248, 236, 0.16)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.ellipse((i * 47 + 30) % w, h * (0.28 + (i % 3) * 0.05), 34, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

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

/** Realistic Age of Empires Mobile weathered Persian steppe grass & soil */
function createGrassPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(1011);

  col.fillStyle = '#4B5E32';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#6E6E6E';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#E0E0E0';
  rough.fillRect(0, 0, 512, 512);

  // Organic dry soil, clover & highland moss macro patches
  for (let i = 0; i < 220; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 16 + rand() * 46;
    const tones = ['#586938', '#3F512A', '#6A6E3E', '#7C6D46', '#47582E', '#625838'];
    col.fillStyle = tones[Math.floor(rand() * tones.length)];
    col.globalAlpha = 0.22 + rand() * 0.24;
    col.beginPath();
    col.ellipse(x, y, r, r * (0.52 + rand() * 0.48), rand() * Math.PI, 0, Math.PI * 2);
    col.fill();

    bump.fillStyle = rand() > 0.5 ? '#8E8E8E' : '#525252';
    bump.globalAlpha = 0.26;
    bump.beginPath();
    bump.arc(x, y, r * 0.62, 0, Math.PI * 2);
    bump.fill();

    rough.fillStyle = rand() > 0.5 ? '#EAEAEA' : '#C8C8C8';
    rough.globalAlpha = 0.24;
    rough.beginPath();
    rough.arc(x, y, r * 0.55, 0, Math.PI * 2);
    rough.fill();
  }

  // Crisp grass blade clusters, wild dry straw & fine soil pebbles
  for (let i = 0; i < 5600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const bladeCols = ['#5D723B', '#3B4E26', '#768145', '#887B50', '#4A5E31', '#697842'];
    col.fillStyle = bladeCols[Math.floor(rand() * bladeCols.length)];
    col.globalAlpha = 0.42 + rand() * 0.36;
    col.fillRect(x, y, 1.4 + rand() * 2.4, 3.5 + rand() * 6.5);

    bump.fillStyle = rand() > 0.42 ? '#BEBEBE' : '#3C3C3C';
    bump.globalAlpha = 0.34;
    bump.fillRect(x, y, 2, 4);
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  rough.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 16, 16, 0.48);
}

/** Realistic Ashlar Stone / Mudbrick / Persepolis Limestone / Parthian Brick / Sasanian Marble */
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
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(opts.seed);

  col.fillStyle = opts.mortarCol;
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#141414'; // Deep recessed mortar joints
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#F2F2F2'; // Matte dusty mortar
  rough.fillRect(0, 0, 512, 512);

  const bh = 512 / opts.rows;
  const bw = 512 / opts.cols;

  for (let r = 0; r < opts.rows; r++) {
    const off = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= opts.cols; c++) {
      const x = c * bw + off;
      const y = r * bh;
      const pad = 2.8;
      const w = bw - pad * 2;
      const h = bh - pad * 2;

      col.fillStyle = opts.shades[Math.floor(rand() * opts.shades.length)];
      col.fillRect(x + pad, y + pad, w, h);

      // Subtle top sunlit bevel & bottom ambient-occlusion shadow lip
      col.fillStyle = 'rgba(255,245,222,0.18)';
      col.fillRect(x + pad, y + pad, w, 3);
      col.fillStyle = 'rgba(18,12,6,0.26)';
      col.fillRect(x + pad, y + pad + h - 3.5, w, 3.5);
      col.fillStyle = 'rgba(18,12,6,0.12)';
      col.fillRect(x + pad + w - 2.5, y + pad, 2.5, h);

      // Raised stone height in bump map with per-block variation
      const bhVal = Math.floor(172 + rand() * 62);
      bump.fillStyle = `rgb(${bhVal},${bhVal},${bhVal})`;
      bump.fillRect(x + pad, y + pad, w, h);

      // Stone roughness variation
      const rv = Math.floor(Math.max(46, Math.min(246, opts.roughBase + (rand() - 0.5) * 48)));
      rough.fillStyle = `rgb(${rv},${rv},${rv})`;
      rough.fillRect(x + pad, y + pad, w, h);

      // Achaemenid Persepolis carved chisel fluting & rosette relief frieze
      if (opts.reliefBand && r % 4 === 1) {
        col.fillStyle = 'rgba(84,66,42,0.26)';
        bump.fillStyle = '#7C7C7C';
        for (let k = 6; k < w - 6; k += 10) {
          col.fillRect(x + pad + k, y + pad + 4, 3, h - 8);
          bump.fillRect(x + pad + k, y + pad + 4, 3, h - 8);
        }
        // Carved 12-petal Persepolis lotus rosette medallion
        const cx = x + pad + w * 0.5;
        const cy = y + pad + h * 0.5;
        const rad = Math.min(w, h) * 0.28;
        col.strokeStyle = 'rgba(235,216,174,0.34)';
        col.lineWidth = 1.6;
        col.beginPath();
        col.arc(cx, cy, rad, 0, Math.PI * 2);
        col.stroke();
        bump.strokeStyle = '#EAEAEA';
        bump.lineWidth = 2;
        bump.beginPath();
        bump.arc(cx, cy, rad, 0, Math.PI * 2);
        bump.stroke();
      }

      // Sasanian decorative herringbone baked-brick course
      if (opts.herringboneBand && r % 5 === 2) {
        col.strokeStyle = 'rgba(54,32,18,0.35)';
        col.lineWidth = 2.2;
        bump.strokeStyle = '#383838';
        bump.lineWidth = 2.4;
        for (let k = 4; k < w - 4; k += 12) {
          col.beginPath();
          col.moveTo(x + pad + k, y + pad + 2);
          col.lineTo(x + pad + k + 6, y + pad + h - 2);
          col.stroke();
          bump.beginPath();
          bump.moveTo(x + pad + k, y + pad + 2);
          bump.lineTo(x + pad + k + 6, y + pad + h - 2);
          bump.stroke();
        }
      }
    }
  }

  // Natural rainwater weathering streaks, erosion pits, moss flecks & dust
  for (let i = 0; i < 2000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const dark = rand() > 0.42;
    col.fillStyle = dark ? 'rgba(34,24,14,0.15)' : 'rgba(248,238,216,0.12)';
    col.fillRect(x, y, 2 + rand() * 7, 2 + rand() * 16);
    bump.fillStyle = dark ? 'rgba(32,32,32,0.32)' : 'rgba(240,240,240,0.24)';
    bump.fillRect(x, y, 2 + rand() * 5, 2 + rand() * 6);
  }

  // Subtle marble veins for Sasanian royal marble
  if (opts.veins) {
    col.strokeStyle = 'rgba(122, 134, 148, 0.26)';
    col.lineWidth = 1.6;
    for (let v = 0; v < 28; v++) {
      col.beginPath();
      let vx = rand() * 512;
      let vy = rand() * 512;
      col.moveTo(vx, vy);
      for (let s = 0; s < 6; s++) {
        vx += (rand() - 0.3) * 44;
        vy += (rand() - 0.5) * 30;
        col.lineTo(vx, vy);
      }
      col.stroke();
    }
  }

  return buildSet(cCol, cBump, cRough, opts.repeat, opts.repeat, opts.bumpScale);
}

/**
 * Dedicated Persepolis Marble Fluted Column + Achaemenid Carved Relief Band PBR Texture
 */
function createFlutedColumnPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(3044);

  col.fillStyle = '#D5C7AD';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#B8B8B8';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#9C9C9C';
  rough.fillRect(0, 0, 512, 512);

  // 24 deep vertical Achaemenid column flutes with shadow trough & polished marble ridge
  const flutes = 24;
  const fw = 512 / flutes;
  for (let i = 0; i < flutes; i++) {
    const x = i * fw;
    const gCol = col.createLinearGradient(x, 0, x + fw, 0);
    gCol.addColorStop(0.0, '#E4D8C0');
    gCol.addColorStop(0.22, '#B6A587');
    gCol.addColorStop(0.5, '#9E8E72');
    gCol.addColorStop(0.78, '#BEB094');
    gCol.addColorStop(1.0, '#E4D8C0');
    col.fillStyle = gCol;
    col.fillRect(x, 0, fw, 512);

    const gBump = bump.createLinearGradient(x, 0, x + fw, 0);
    gBump.addColorStop(0.0, '#F0F0F0');
    gBump.addColorStop(0.25, '#8A8A8A');
    gBump.addColorStop(0.5, '#282828');
    gBump.addColorStop(0.75, '#8A8A8A');
    gBump.addColorStop(1.0, '#F0F0F0');
    bump.fillStyle = gBump;
    bump.fillRect(x, 0, fw, 512);

    const gRough = rough.createLinearGradient(x, 0, x + fw, 0);
    gRough.addColorStop(0.0, '#727272');
    gRough.addColorStop(0.5, '#C4C4C4');
    gRough.addColorStop(1.0, '#727272');
    rough.fillStyle = gRough;
    rough.fillRect(x, 0, fw, 512);
  }

  // Carved Achaemenid golden-ochre necking relief band (top & bottom collars)
  for (const by of [28, 444]) {
    col.fillStyle = '#BFA36D';
    col.fillRect(0, by, 512, 36);
    bump.fillStyle = '#D8D8D8';
    bump.fillRect(0, by, 512, 36);
    col.strokeStyle = '#6E5530';
    col.lineWidth = 2;
    col.strokeRect(0, by, 512, 36);
    for (let rx = 16; rx < 512; rx += 32) {
      col.fillStyle = '#DFC488';
      col.beginPath();
      col.arc(rx, by + 18, 8, 0, Math.PI * 2);
      col.fill();
      bump.fillStyle = '#FFFFFF';
      bump.beginPath();
      bump.arc(rx, by + 18, 8, 0, Math.PI * 2);
      bump.fill();
    }
  }

  // Fine marble pitting & weathering dust
  for (let i = 0; i < 1200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    col.fillStyle = rand() > 0.5 ? 'rgba(65,54,38,0.12)' : 'rgba(255,250,238,0.1)';
    col.fillRect(x, y, 2 + rand() * 4, 2 + rand() * 8);
  }

  return buildSet(cCol, cBump, cRough, 1, 1, 0.42);
}

/** Glazed Persian Turquoise Ceramic Mosaic & Imperial Hammered Gold */
function createGlazedMosaicPbr(goldDominant: boolean): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(goldDominant ? 881 : 771);

  col.fillStyle = goldDominant ? '#946C1B' : '#0B4C5B';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#202020';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#D6D6D6'; // Grout stays matte
  rough.fillRect(0, 0, 512, 512);

  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const tileTone = goldDominant
        ? rand() > 0.5 ? '#D4A53C' : '#BF8E2B'
        : rand() > 0.5 ? '#1B7B8E' : '#14687A';
      col.fillStyle = tileTone;
      col.beginPath();
      col.moveTo(x + step / 2, y + 3);
      col.lineTo(x + step - 3, y + step / 2);
      col.lineTo(x + step / 2, y + step - 3);
      col.lineTo(x + 3, y + step / 2);
      col.closePath();
      col.fill();
      col.strokeStyle = goldDominant ? '#F0CE72' : '#CFA348';
      col.lineWidth = 2.4;
      col.stroke();

      // Glazed diamond raised in bump & glossy (dark) in roughnessMap
      bump.fillStyle = '#E4E4E4';
      bump.beginPath();
      bump.moveTo(x + step / 2, y + 4);
      bump.lineTo(x + step - 4, y + step / 2);
      bump.lineTo(x + step / 2, y + step - 4);
      bump.lineTo(x + 4, y + step / 2);
      bump.closePath();
      bump.fill();

      const gloss = Math.floor(38 + rand() * 24);
      rough.fillStyle = `rgb(${gloss},${gloss},${gloss})`;
      rough.beginPath();
      rough.moveTo(x + step / 2, y + 4);
      rough.lineTo(x + step - 4, y + step / 2);
      rough.lineTo(x + step / 2, y + step - 4);
      rough.lineTo(x + 4, y + step / 2);
      rough.closePath();
      rough.fill();

      // Intricate gold arabesque rosette centerpiece
      col.fillStyle = '#E8C262';
      col.beginPath();
      col.arc(x + step / 2, y + step / 2, 5, 0, Math.PI * 2);
      col.fill();
      col.strokeStyle = goldDominant ? '#8B6214' : '#0D4350';
      col.lineWidth = 1.2;
      col.stroke();
    }
  }

  // Subtle vertical rib bands for Sasanian ribbed domes
  if (!goldDominant) {
    for (let x = 0; x < 512; x += 64) {
      col.fillStyle = 'rgba(218, 178, 86, 0.28)';
      col.fillRect(x - 2, 0, 4, 512);
      bump.fillStyle = '#FFFFFF';
      bump.fillRect(x - 2, 0, 4, 512);
    }
  }

  return buildSet(cCol, cBump, cRough, 2, 2, 0.38);
}

/** Hammered Oxidized Bronze / Copper-Iron Metallic Roof Plates with Rivets & Standing Seams */
function createMetalRoofPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(5512);

  col.fillStyle = '#4B565C';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#606060';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#787878';
  rough.fillRect(0, 0, 512, 512);

  const panelW = 64;
  const panelH = 128;
  const plateShades = ['#5D696D', '#525E63', '#667172', '#596765', '#6A6558'];

  for (let y = 0; y < 512; y += panelH) {
    for (let x = 0; x < 512; x += panelW) {
      col.fillStyle = plateShades[Math.floor(rand() * plateShades.length)];
      col.fillRect(x + 3, y + 3, panelW - 6, panelH - 6);

      // Subtle patina bronze/verdigris sheen near bottom lap
      const g = col.createLinearGradient(x, y, x, y + panelH);
      g.addColorStop(0, 'rgba(230,238,242,0.14)');
      g.addColorStop(0.75, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(26,56,52,0.28)');
      col.fillStyle = g;
      col.fillRect(x + 3, y + 3, panelW - 6, panelH - 6);

      // Raised standing seam on left & right edge
      col.fillStyle = '#384145';
      col.fillRect(x, y, 4, panelH);
      bump.fillStyle = '#F2F2F2';
      bump.fillRect(x, y, 4, panelH);

      const bv = Math.floor(135 + rand() * 35);
      bump.fillStyle = `rgb(${bv},${bv},${bv})`;
      bump.fillRect(x + 4, y + 3, panelW - 8, panelH - 6);

      const rv = Math.floor(72 + rand() * 58);
      rough.fillStyle = `rgb(${rv},${rv},${rv})`;
      rough.fillRect(x + 4, y + 3, panelW - 8, panelH - 6);

      // Corner hammered rivets
      for (const [rx, ry] of [
        [x + 10, y + 10],
        [x + panelW - 10, y + 10],
        [x + 10, y + panelH - 10],
        [x + panelW - 10, y + panelH - 10],
      ]) {
        col.fillStyle = '#8C9496';
        col.beginPath();
        col.arc(rx, ry, 2.5, 0, Math.PI * 2);
        col.fill();
        bump.fillStyle = '#FFFFFF';
        bump.beginPath();
        bump.arc(rx, ry, 2.8, 0, Math.PI * 2);
        bump.fill();
      }
    }
  }

  // Brushed hammered metallic micro-scratches
  for (let i = 0; i < 900; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    col.fillStyle = rand() > 0.5 ? 'rgba(220,230,235,0.08)' : 'rgba(18,22,26,0.12)';
    col.fillRect(x, y, 1.5, 6 + rand() * 14);
  }

  return buildSet(cCol, cBump, cRough, 2, 2, 0.34);
}

/** Realistic Rounded Cobblestone Avenue */
function createCobbleRoadPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(612);

  col.fillStyle = '#685942';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#121212';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#EFEFEF';
  rough.fillRect(0, 0, 512, 512);

  const rows = 16;
  const cols = 12;
  const rh = 512 / rows;
  const cw = 512 / cols;
  const stoneShades = ['#B6A280', '#A5906D', '#C0AC89', '#9A8565', '#AE9876'];

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.48);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off + 3;
      const y = r * rh + 3;
      const w = cw - 6;
      const h = rh - 6;
      col.fillStyle = stoneShades[Math.floor(rand() * stoneShades.length)];
      col.beginPath();
      col.roundRect(x, y, w, h, 6);
      col.fill();

      // Subtle stone highlight crown
      col.fillStyle = 'rgba(255,248,230,0.14)';
      col.beginPath();
      col.roundRect(x + 2, y + 2, w - 4, h * 0.38, 4);
      col.fill();

      const bh = Math.floor(178 + rand() * 65);
      bump.fillStyle = `rgb(${bh},${bh},${bh})`;
      bump.beginPath();
      bump.roundRect(x, y, w, h, 6);
      bump.fill();

      const rv = Math.floor(148 + rand() * 58);
      rough.fillStyle = `rgb(${rv},${rv},${rv})`;
      rough.beginPath();
      rough.roundRect(x, y, w, h, 6);
      rough.fill();
    }
  }
  return buildSet(cCol, cBump, cRough, 1, 1, 0.52);
}

/** Realistic Compacted Earth & Wheel-Rut Country Road */
function createDirtRoadPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(818);

  col.fillStyle = '#A4885E';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#888888';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#E6E6E6';
  rough.fillRect(0, 0, 512, 512);

  // Recessed cart wheel ruts
  col.fillStyle = 'rgba(88, 66, 40, 0.38)';
  col.fillRect(0, 118, 512, 48);
  col.fillRect(0, 346, 512, 48);
  bump.fillStyle = '#444444';
  bump.fillRect(0, 122, 512, 40);
  bump.fillRect(0, 350, 512, 40);

  for (let i = 0; i < 4000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const tones = ['#B5996D', '#93784F', '#C1A67B', '#7F6642', '#9D855E'];
    col.fillStyle = tones[Math.floor(rand() * tones.length)];
    col.globalAlpha = 0.44;
    col.fillRect(x, y, 2 + rand() * 5, 2 + rand() * 4);
    bump.fillStyle = rand() > 0.5 ? '#BCBCBC' : '#4E4E4E';
    bump.globalAlpha = 0.32;
    bump.fillRect(x, y, 3, 3);
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 1, 1, 0.42);
}

/** Weathered Aged Cedar Timber Planks */
function createWoodPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(409);

  col.fillStyle = '#5F3D23';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#1E1E1E';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#DCDCDC';
  rough.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 32) {
    col.fillStyle = rand() > 0.5 ? '#6A462A' : '#573820';
    col.fillRect(0, y + 1, 512, 29);
    bump.fillStyle = '#BCBCBC';
    bump.fillRect(0, y + 2, 512, 28);
    // Horizontal fiber grain & plank knots
    for (let g = 0; g < 18; g++) {
      const gy = y + 2 + rand() * 26;
      col.fillStyle = rand() > 0.5 ? 'rgba(215,175,130,0.1)' : 'rgba(24,12,5,0.2)';
      col.fillRect(0, gy, 512, 1.5);
      bump.fillStyle = rand() > 0.5 ? 'rgba(235,235,235,0.2)' : 'rgba(55,55,55,0.24)';
      bump.fillRect(0, gy, 512, 1.5);
    }
  }
  return buildSet(cCol, cBump, cRough, 2, 2, 0.38);
}

/** Organic Deeply Furrowed Cypress & Olive Tree Bark */
function createBarkPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(256);
  const rand = seededRandom(901);

  col.fillStyle = '#4B3623';
  col.fillRect(0, 0, 256, 256);
  bump.fillStyle = '#505050';
  bump.fillRect(0, 0, 256, 256);
  rough.fillStyle = '#E8E8E8';
  rough.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 2 + rand() * 5;
    const h = 14 + rand() * 38;
    col.fillStyle = rand() > 0.45 ? '#5E452F' : '#352517';
    col.globalAlpha = 0.6;
    col.fillRect(x, y, w, h);
    bump.fillStyle = rand() > 0.45 ? '#C8C8C8' : '#262626';
    bump.globalAlpha = 0.55;
    bump.fillRect(x, y, w, h);
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 2, 3, 0.52);
}

/** Rich Multi-Tone Cypress Needle & Olive Leaf Canopy PBR Texture */
function createFoliagePbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(256);
  const rand = seededRandom(902);

  col.fillStyle = '#2B4426';
  col.fillRect(0, 0, 256, 256);
  bump.fillStyle = '#606060';
  bump.fillRect(0, 0, 256, 256);
  rough.fillStyle = '#D4D4D4';
  rough.fillRect(0, 0, 256, 256);

  const leafTones = ['#395B30', '#243C21', '#4A6E3B', '#587842', '#1F341D', '#647C47'];
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rx = 2 + rand() * 4.5;
    const ry = 4 + rand() * 8;
    col.fillStyle = leafTones[Math.floor(rand() * leafTones.length)];
    col.globalAlpha = 0.72;
    col.beginPath();
    col.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    col.fill();

    const bv = Math.floor(45 + rand() * 195);
    bump.fillStyle = `rgb(${bv},${bv},${bv})`;
    bump.globalAlpha = 0.55;
    bump.beginPath();
    bump.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    bump.fill();
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 2, 2, 0.45);
}

/** Woven Persian Silk/Wool Fabric PBR Texture (for Royal Carpets, Bazaar Awnings & Banners) */
function createFabricPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(256);
  const rand = seededRandom(903);

  col.fillStyle = '#EAE2D0';
  col.fillRect(0, 0, 256, 256);
  bump.fillStyle = '#808080';
  bump.fillRect(0, 0, 256, 256);
  rough.fillStyle = '#D2D2D2';
  rough.fillRect(0, 0, 256, 256);

  // Subtle woven warp & weft threads + gold-bordered Persian weave
  for (let y = 0; y < 256; y += 4) {
    col.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(20,16,10,0.12)';
    col.fillRect(0, y, 256, 2);
    bump.fillStyle = y % 8 === 0 ? '#AEAEAE' : '#585858';
    bump.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 4) {
    col.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(20,16,10,0.09)';
    col.fillRect(x, 0, 2, 256);
    bump.fillStyle = x % 8 === 0 ? '#C0C0C0' : '#4E4E4E';
    bump.fillRect(x, 0, 2, 256);
  }
  for (let i = 0; i < 400; i++) {
    col.fillStyle = rand() > 0.5 ? 'rgba(255,245,220,0.08)' : 'rgba(30,20,10,0.08)';
    col.fillRect(rand() * 256, rand() * 256, 4, 4);
  }
  return buildSet(cCol, cBump, cRough, 2, 2, 0.22);
}

/** Overlapping Weathered Terracotta Clay Roof Shingles */
function createTerracottaPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(519);

  col.fillStyle = '#622D1B';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#141414';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#C8C8C8';
  rough.fillRect(0, 0, 512, 512);

  const shades = ['#934328', '#843921', '#9F4B2F', '#7B341E', '#8D442B'];
  for (let y = 0; y < 512; y += 44) {
    for (let x = 0; x < 512; x += 36) {
      col.fillStyle = shades[Math.floor(rand() * shades.length)];
      col.beginPath();
      col.roundRect(x + 2, y + 2, 32, 40, 8);
      col.fill();
      col.fillStyle = 'rgba(255,220,185,0.16)';
      col.fillRect(x + 5, y + 4, 9, 34);
      col.fillStyle = 'rgba(20,8,4,0.22)';
      col.fillRect(x + 2, y + 36, 32, 5);

      const bv = Math.floor(195 + rand() * 45);
      bump.fillStyle = `rgb(${bv},${bv},${bv})`;
      bump.beginPath();
      bump.roundRect(x + 3, y + 3, 30, 38, 7);
      bump.fill();

      const rv = Math.floor(170 + rand() * 45);
      rough.fillStyle = `rgb(${rv},${rv},${rv})`;
      rough.beginPath();
      rough.roundRect(x + 3, y + 3, 30, 38, 7);
      rough.fill();
    }
  }
  return buildSet(cCol, cBump, cRough, 2, 2, 0.48);
}

/** Sunlit Furrowed Golden Wheat */
function createWheatPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(616);

  col.fillStyle = '#99762C';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#2C2C2C';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#E6E6E6';
  rough.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 22) {
    col.fillStyle = '#70531D';
    col.fillRect(0, y, 512, 6);
    col.fillStyle = '#C59D40';
    col.fillRect(0, y + 6, 512, 14);
    bump.fillStyle = '#CECECE';
    bump.fillRect(0, y + 6, 512, 13);
  }
  for (let i = 0; i < 3600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    col.fillStyle = rand() > 0.45 ? '#DBB85A' : '#836320';
    col.fillRect(x, y, 2, 5);
  }
  return buildSet(cCol, cBump, cRough, 3, 3, 0.45);
}

/**
 * Realistic Specular River Water with True Procedural Tangent-Space Normal Map + Multi-Wave Heightfield
 */
function createWaterPbr(): PbrTextureSet {
  const size = 256;
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(size);
  const cNorm = document.createElement('canvas');
  cNorm.width = size;
  cNorm.height = size;
  const normCtx = cNorm.getContext('2d')!;

  // Multi-octave tileable periodic wave heightfield (seamless WrapRepeat!)
  const heights = new Float32Array(size * size);
  const tau = Math.PI * 2;
  for (let y = 0; y < size; y++) {
    const v = (y / size) * tau;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * tau;
      const h =
        Math.sin(u * 3 + v * 2) * 0.34 +
        Math.cos(u * 5 - v * 4) * 0.24 +
        Math.sin(u * 9 + v * 7) * 0.16 +
        Math.cos(u * 13 - v * 11) * 0.11 +
        Math.sin(u * 2 - v * 6) * 0.15;
      heights[y * size + x] = h;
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
      const hx = (sampleH(x + 1, y) - sampleH(x - 1, y)) * 2.8;
      const hy = (sampleH(x, y + 1) - sampleH(x, y - 1)) * 2.8;

      // Tangent-space normal vector (-dh/dx, -dh/dy, 1) normalized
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

      // Deep Persian turquoise-teal base color with subtle sunlit wave crests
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

      // Glossy specular water surface with slightly softer foam crests
      const rVal = Math.max(12, Math.min(95, Math.round(22 + crest * 32)));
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

  return buildSet(cCol, cBump, cRough, 12, 2.5, 0.3, cNorm);
}

/** Rugged Zagros Mountain Granite & Ochre Cliff Strata */
function createRockPbr(): PbrTextureSet {
  const { cCol, col, cBump, bump, cRough, rough } = makeTriplet(512);
  const rand = seededRandom(929);

  col.fillStyle = '#7A614A';
  col.fillRect(0, 0, 512, 512);
  bump.fillStyle = '#707070';
  bump.fillRect(0, 0, 512, 512);
  rough.fillStyle = '#E2E2E2';
  rough.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1100; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 14 + rand() * 56;
    const h = 6 + rand() * 22;
    const tones = ['#8B7056', '#675240', '#987B5E', '#584738', '#776F65'];
    col.fillStyle = tones[Math.floor(rand() * tones.length)];
    col.globalAlpha = 0.56;
    col.fillRect(x, y, w, h);

    const bv = Math.floor(35 + rand() * 205);
    bump.fillStyle = `rgb(${bv},${bv},${bv})`;
    bump.globalAlpha = 0.58;
    bump.fillRect(x, y, w, h);
  }
  col.globalAlpha = 1;
  bump.globalAlpha = 1;
  return buildSet(cCol, cBump, cRough, 4, 4, 0.62);
}

export function createWorldTextures(): WorldTextures {
  const grass = createGrassPbr();
  const courtyardStone = createMasonryPbr({
    seed: 111,
    mortarCol: '#746248',
    shades: ['#BDA782', '#B19973', '#C6B18B', '#A68E6A'],
    rows: 10,
    cols: 10,
    repeat: 9,
    roughBase: 192,
    bumpScale: 0.36,
  });
  const mudbrick = createMasonryPbr({
    seed: 222,
    mortarCol: '#6C5134',
    shades: ['#B1895A', '#A37B4E', '#BA9364', '#9A7348'],
    rows: 12,
    cols: 6,
    repeat: 2,
    roughBase: 224,
    bumpScale: 0.46,
  });
  const limestone = createMasonryPbr({
    seed: 333,
    mortarCol: '#86775E',
    shades: ['#CFC0A2', '#C4B494', '#D7C9AD', '#B9A788'],
    rows: 8,
    cols: 4,
    repeat: 2,
    roughBase: 172,
    bumpScale: 0.4,
    reliefBand: true,
  });
  const flutedColumn = createFlutedColumnPbr();
  const parthianBrick = createMasonryPbr({
    seed: 444,
    mortarCol: '#593925',
    shades: ['#A2704C', '#936240', '#AC7852', '#875838'],
    rows: 14,
    cols: 7,
    repeat: 2,
    roughBase: 205,
    bumpScale: 0.48,
  });
  const sasanianBrick = createMasonryPbr({
    seed: 488,
    mortarCol: '#5C412B',
    shades: ['#B6855A', '#A7774E', '#C29368', '#9B6D46'],
    rows: 14,
    cols: 8,
    repeat: 2,
    roughBase: 190,
    bumpScale: 0.44,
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
    bumpScale: 0.3,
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

  return {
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
      for (const s of sets) {
        s.map.dispose();
        s.bumpMap.dispose();
        s.roughnessMap.dispose();
        s.normalMap?.dispose();
      }
    },
  };
}
