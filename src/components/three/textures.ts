import * as THREE from 'three';

/**
 * High-definition procedural PBR CanvasTexture generator for HeritageX architectural reconstructions.
 * - Zero external image fetches (100% offline/sandbox reliable, zero 404s).
 * - Generates paired albedo (`map`), height (`bumpMap`), and Sobel tangent-space `normalMap`.
 * - Set `repeat` to [1, 1] for structural materials so world-scale box UV projection
 *   in helpers.ts guarantees consistent brick/ashlar block sizes on every wall & plinth.
 * - SSR/Node-safe: returns null when `document` is undefined so headless `tsx` checks pass.
 * - All cached textures are tagged `userData.sharedTexture = true` so monument disposal
 *   never destroys shared GPU textures.
 */

export type TextureKey =
  | 'marble'
  | 'redSandstone'
  | 'buffSandstone'
  | 'pinkSandstone'
  | 'basalt'
  | 'granite'
  | 'laterite'
  | 'brick'
  | 'terracottaTile'
  | 'limePlaster'
  | 'timber'
  | 'concrete'
  | 'water'
  | 'grass'
  | 'sand'
  | 'goldLeaf'
  | 'jaliScreen'
  | 'clockFace'
  | 'carvedStone'
  | 'blueTile'
  | 'ashlarDark'
  | 'slateRoof'
  | 'stainedGlass'
  | 'verdigris'
  | 'ajantaRock'
  | 'ajantaMural'
  | 'ajantaCeiling'
  | 'ajantaAgedPlaster'
  | 'ajantaPadmapani'
  | 'ajantaVajrapani'
  | 'ajantaJataka'
  | 'ajantaCeilingCoffer'
  | 'elephantaBasalt'
  | 'elephantaCarved'
  | 'elephantaSculpt'
  | 'elloraBasalt'
  | 'elloraCarved'
  | 'elloraSculpt';

export interface TexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
}

const cache = new Map<TextureKey, TexturePair>();
let contactShadowTex: THREE.CanvasTexture | null = null;
let currentMaxAnisotropy = 8;

/** Deterministic pseudo-random generator for crisp, reproducible stone grain & mortar noise. */
function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createCanvasPair(size = 512): {
  cColor: HTMLCanvasElement;
  ctxC: CanvasRenderingContext2D;
  cBump: HTMLCanvasElement;
  ctxB: CanvasRenderingContext2D;
} {
  const cColor = document.createElement('canvas');
  cColor.width = size;
  cColor.height = size;
  const ctxC = cColor.getContext('2d')!;

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const ctxB = cBump.getContext('2d')!;

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);
  return { cColor, ctxC, cBump, ctxB };
}

/** Generate crisp tangent-space normal map from grayscale height canvas using wrapped Sobel kernel (fast typed-array loop). */
function createNormalCanvasFromHeight(heightCanvas: HTMLCanvasElement, strength = 2.6): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d')!;
  const src = hCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const k = strength / 255;

  for (let y = 0; y < h; y++) {
    const rowPrev = (y === 0 ? h - 1 : y - 1) * w;
    const rowCurr = y * w;
    const rowNext = (y === h - 1 ? 0 : y + 1) * w;

    for (let x = 0; x < w; x++) {
      const xp = x === 0 ? w - 1 : x - 1;
      const xn = x === w - 1 ? 0 : x + 1;

      const tl = src[(rowPrev + xp) << 2];
      const t = src[(rowPrev + x) << 2];
      const tr = src[(rowPrev + xn) << 2];
      const l = src[(rowCurr + xp) << 2];
      const r = src[(rowCurr + xn) << 2];
      const bl = src[(rowNext + xp) << 2];
      const b = src[(rowNext + x) << 2];
      const br = src[(rowNext + xn) << 2];

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * k;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * k;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1.0);

      const idx = (rowCurr + x) << 2;
      dst[idx] = ((-dx * invLen) * 0.5 + 0.5) * 255 + 0.5;
      dst[idx + 1] = ((-dy * invLen) * 0.5 + 0.5) * 255 + 0.5;
      dst[idx + 2] = (invLen * 0.5 + 0.5) * 255 + 0.5;
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  return outCanvas;
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeat: [number, number] = [1, 1],
  wrap = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = currentMaxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.userData.sharedTexture = true;
  tex.needsUpdate = true;
  return tex;
}

function drawAshlarGrid(
  ctxC: CanvasRenderingContext2D,
  ctxB: CanvasRenderingContext2D,
  size: number,
  rows: number,
  cols: number,
  baseRGB: [number, number, number],
  variation: number,
  mortarHex: string,
  mortarWidth: number,
  rng: () => number,
  speckleCount = 2400,
  speckleAlpha = 0.08
) {
  const rowH = size / rows;
  const colW = size / cols;
  ctxC.fillStyle = mortarHex;
  ctxC.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#242424';
  ctxB.fillRect(0, 0, size, size);

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? colW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const bx = x + mortarWidth / 2;
      const by = y + mortarWidth / 2;
      const bw = colW - mortarWidth;
      const bh = rowH - mortarWidth;
      const delta = (rng() - 0.5) * variation;
      const cr = Math.max(0, Math.min(255, Math.round(baseRGB[0] + delta)));
      const cg = Math.max(0, Math.min(255, Math.round(baseRGB[1] + delta * 0.92)));
      const cb = Math.max(0, Math.min(255, Math.round(baseRGB[2] + delta * 0.85)));

      // Subtle vertical weathering gradient per stone course
      const blockGrad = ctxC.createLinearGradient(bx, by, bx, by + bh);
      blockGrad.addColorStop(0, `rgb(${Math.min(255, cr + 7)},${Math.min(255, cg + 6)},${Math.min(255, cb + 5)})`);
      blockGrad.addColorStop(0.5, `rgb(${cr},${cg},${cb})`);
      blockGrad.addColorStop(1, `rgb(${Math.max(0, cr - 10)},${Math.max(0, cg - 10)},${Math.max(0, cb - 9)})`);
      ctxC.fillStyle = blockGrad;
      ctxC.fillRect(bx, by, bw, bh);

      // Soft mortar bevel edge AO on color map for sharp ashlar legibility
      ctxC.strokeStyle = 'rgba(20,14,10,0.16)';
      ctxC.lineWidth = 1.5;
      ctxC.strokeRect(bx + 0.75, by + 0.75, bw - 1.5, bh - 1.5);

      const bv = Math.max(105, Math.min(225, Math.round(168 + (rng() - 0.5) * 44)));
      ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
      ctxB.fillRect(bx, by, bw, bh);
      // Bevelled edge drop in heightmap so Sobel catches crisp masonry highlights
      ctxB.strokeStyle = '#686868';
      ctxB.lineWidth = 2.0;
      ctxB.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
    }
  }

  for (let i = 0; i < speckleCount; i++) {
    const sx = rng() * size;
    const sy = rng() * size;
    const sw = 1 + rng() * 3.0;
    const dark = rng() > 0.45;
    ctxC.fillStyle = dark ? `rgba(20,14,10,${speckleAlpha})` : `rgba(255,248,236,${speckleAlpha * 0.8})`;
    ctxC.fillRect(sx, sy, sw, sw * (0.6 + rng() * 0.8));
    ctxB.fillStyle = dark ? 'rgba(35,35,35,0.18)' : 'rgba(235,235,235,0.14)';
    ctxB.fillRect(sx, sy, sw, sw);
  }
}

function buildTexturePair(key: TextureKey): TexturePair {
  const size = key === 'clockFace' ? 512 : key === 'water' || key === 'grass' || key === 'sand' ? 256 : 512;
  const { cColor, ctxC, cBump, ctxB } = createCanvasPair(size);
  const rng = makeRng(key.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 17));
  let normalStrength = 2.2;

  switch (key) {
    case 'marble': {
      drawAshlarGrid(ctxC, ctxB, size, 8, 4, [244, 239, 231], 9, '#cbc2b4', 2.0, rng, 1200, 0.035);
      // Delicate Makrana mineral veins
      for (let v = 0; v < 22; v++) {
        ctxC.beginPath();
        let vx = rng() * size;
        let vy = rng() * size;
        ctxC.moveTo(vx, vy);
        for (let s = 0; s < 14; s++) {
          vx += 24 + rng() * 20;
          vy += (rng() - 0.35) * 32;
          ctxC.lineTo(vx % size, vy);
        }
        ctxC.strokeStyle = `rgba(168,158,144,${0.08 + rng() * 0.1})`;
        ctxC.lineWidth = 0.8 + rng() * 2.2;
        ctxC.stroke();
      }
      normalStrength = 1.4;
      break;
    }

    case 'redSandstone': {
      drawAshlarGrid(ctxC, ctxB, size, 10, 5, [168, 76, 55], 28, '#5f2519', 3.0, rng, 2800, 0.09);
      // Fine sandstone horizontal sedimentary bedding streaks
      for (let i = 0; i < 45; i++) {
        const y = rng() * size;
        ctxC.fillStyle = `rgba(218,142,108,${0.05 + rng() * 0.08})`;
        ctxC.fillRect(0, y, size, 1 + rng() * 2.5);
      }
      normalStrength = 2.8;
      break;
    }

    case 'buffSandstone': {
      drawAshlarGrid(ctxC, ctxB, size, 10, 5, [210, 170, 122], 24, '#805d3b', 2.6, rng, 2600, 0.08);
      normalStrength = 2.6;
      break;
    }

    case 'pinkSandstone': {
      drawAshlarGrid(ctxC, ctxB, size, 10, 5, [208, 114, 90], 18, '#f0e4d8', 2.6, rng, 1500, 0.05);
      // Crisp Jaipur white lime-border stringcourses
      ctxC.fillStyle = 'rgba(250,242,232,0.62)';
      ctxB.fillStyle = '#ececec';
      [0, 128, 256, 384].forEach((yy) => {
        ctxC.fillRect(0, yy, size, 4);
        ctxB.fillRect(0, yy, size, 4);
      });
      normalStrength = 2.4;
      break;
    }

    case 'basalt': {
      // Rich volcanic stratified Deccan basalt with natural cooling columns & ledges
      ctxC.fillStyle = '#4e4239';
      ctxC.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 8) {
        const band = Math.sin(y * 0.09) * 14 + (rng() - 0.5) * 26;
        const h = 6 + rng() * 14;
        ctxC.fillStyle = `rgb(${Math.round(80 + band)},${Math.round(69 + band)},${Math.round(60 + band)})`;
        ctxC.fillRect(0, y, size, h);
        const bv = Math.max(40, Math.min(220, Math.round(128 + band * 2.3)));
        ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
        ctxB.fillRect(0, y, size, h);
      }
      // Subtle horizontal weathering shadows & lichen flecks
      for (let i = 0; i < 180; i++) {
        const y = rng() * size;
        ctxC.fillStyle = rng() > 0.3 ? 'rgba(22,16,12,0.22)' : 'rgba(130,118,98,0.12)';
        ctxC.fillRect(rng() * size, y, 28 + rng() * 110, 2 + rng() * 4);
        ctxB.fillStyle = 'rgba(30,30,30,0.28)';
        ctxB.fillRect(rng() * size, y, 24 + rng() * 90, 2 + rng() * 3);
      }
      // Vertical fracture seams
      for (let i = 0; i < 75; i++) {
        const x = rng() * size;
        const y = rng() * size;
        const h = 24 + rng() * 96;
        ctxC.fillStyle = `rgba(22,17,13,${0.22 + rng() * 0.28})`;
        ctxC.fillRect(x, y, 1 + rng() * 3, h);
        ctxB.fillStyle = 'rgba(18,18,18,0.55)';
        ctxB.fillRect(x, y, 1.5 + rng() * 3, h);
      }
      normalStrength = 3.4;
      break;
    }

    case 'granite': {
      drawAshlarGrid(ctxC, ctxB, size, 8, 4, [156, 138, 118], 26, '#504439', 3.0, rng, 3400, 0.12);
      normalStrength = 3.0;
      break;
    }

    case 'ashlarDark': {
      drawAshlarGrid(ctxC, ctxB, size, 8, 4, [96, 88, 80], 22, '#2d2824', 3.0, rng, 2800, 0.1);
      normalStrength = 3.0;
      break;
    }

    case 'laterite': {
      drawAshlarGrid(ctxC, ctxB, size, 8, 4, [134, 65, 46], 24, '#441e15', 3.2, rng, 1200, 0.08);
      for (let i = 0; i < 950; i++) {
        const px = rng() * size;
        const py = rng() * size;
        const pr = 1.6 + rng() * 5.2;
        ctxC.beginPath();
        ctxC.arc(px, py, pr, 0, Math.PI * 2);
        ctxC.fillStyle = rng() > 0.35 ? 'rgba(48,18,12,0.48)' : 'rgba(176,102,68,0.28)';
        ctxC.fill();
        ctxB.beginPath();
        ctxB.arc(px, py, pr, 0, Math.PI * 2);
        ctxB.fillStyle = 'rgba(20,20,20,0.62)';
        ctxB.fill();
      }
      normalStrength = 3.2;
      break;
    }

    case 'brick': {
      drawAshlarGrid(ctxC, ctxB, size, 24, 8, [166, 82, 54], 30, '#583021', 2.4, rng, 2400, 0.08);
      normalStrength = 2.8;
      break;
    }

    case 'terracottaTile': {
      ctxC.fillStyle = '#9a462b';
      ctxC.fillRect(0, 0, size, size);
      const cols = 20;
      const ribW = size / cols;
      for (let i = 0; i < cols; i++) {
        const x = i * ribW;
        const grad = ctxC.createLinearGradient(x, 0, x + ribW, 0);
        grad.addColorStop(0, '#5c2214');
        grad.addColorStop(0.5, '#c1603b');
        grad.addColorStop(1, '#521d11');
        ctxC.fillStyle = grad;
        ctxC.fillRect(x, 0, ribW, size);

        const bGrad = ctxB.createLinearGradient(x, 0, x + ribW, 0);
        bGrad.addColorStop(0, '#282828');
        bGrad.addColorStop(0.5, '#f2f2f2');
        bGrad.addColorStop(1, '#282828');
        ctxB.fillStyle = bGrad;
        ctxB.fillRect(x, 0, ribW, size);
      }
      for (let y = 0; y < size; y += 36) {
        ctxC.fillStyle = 'rgba(32,10,6,0.42)';
        ctxC.fillRect(0, y, size, 4);
        ctxB.fillStyle = 'rgba(20,20,20,0.68)';
        ctxB.fillRect(0, y, size, 4);
      }
      normalStrength = 3.2;
      break;
    }

    case 'limePlaster': {
      ctxC.fillStyle = '#efe7da';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#b4b4b4';
      ctxB.fillRect(0, 0, size, size);
      for (let i = 0; i < 320; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rr = 14 + rng() * 44;
        ctxC.fillStyle = rng() > 0.5 ? 'rgba(195,180,158,0.07)' : 'rgba(255,252,246,0.08)';
        ctxC.beginPath();
        ctxC.arc(rx, ry, rr, 0, Math.PI * 2);
        ctxC.fill();
        ctxB.fillStyle = rng() > 0.5 ? 'rgba(110,110,110,0.08)' : 'rgba(215,215,215,0.08)';
        ctxB.beginPath();
        ctxB.arc(rx, ry, rr * 0.7, 0, Math.PI * 2);
        ctxB.fill();
      }
      normalStrength = 1.2;
      break;
    }

    case 'timber': {
      ctxC.fillStyle = '#5c3c24';
      ctxC.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 28) {
        const shade = Math.round((rng() - 0.5) * 18);
        ctxC.fillStyle = `rgb(${94 + shade},${62 + Math.round(shade * 0.7)},${38 + Math.round(shade * 0.5)})`;
        ctxC.fillRect(0, y, size, 26);
        ctxC.fillStyle = '#26170d';
        ctxC.fillRect(0, y + 26, size, 2);
        ctxB.fillStyle = `rgb(${155 + shade},${155 + shade},${155 + shade})`;
        ctxB.fillRect(0, y, size, 25);
        ctxB.fillStyle = '#303030';
        ctxB.fillRect(0, y + 25, size, 3);
      }
      for (let i = 0; i < 120; i++) {
        ctxC.strokeStyle = `rgba(38,22,12,${0.14 + rng() * 0.16})`;
        ctxC.beginPath();
        const yy = rng() * size;
        ctxC.moveTo(0, yy);
        ctxC.bezierCurveTo(size * 0.3, yy + (rng() - 0.5) * 8, size * 0.7, yy + (rng() - 0.5) * 8, size, yy);
        ctxC.stroke();
      }
      normalStrength = 2.4;
      break;
    }

    case 'concrete': {
      ctxC.fillStyle = '#beb9b0';
      ctxC.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 48) {
        const d = Math.round((rng() - 0.5) * 16);
        ctxC.fillStyle = `rgb(${190 + d},${186 + d},${177 + d})`;
        ctxC.fillRect(0, y, size, 46);
        ctxC.fillStyle = 'rgba(66,62,56,0.3)';
        ctxC.fillRect(0, y + 46, size, 2);
        ctxB.fillStyle = `rgb(${156 + d},${156 + d},${156 + d})`;
        ctxB.fillRect(0, y, size, 45);
        ctxB.fillStyle = '#484848';
        ctxB.fillRect(0, y + 45, size, 3);
      }
      for (let y = 24; y < size; y += 48) {
        for (let x = 48; x < size; x += 96) {
          ctxC.fillStyle = 'rgba(58,54,48,0.6)';
          ctxC.beginPath();
          ctxC.arc(x, y, 4.2, 0, Math.PI * 2);
          ctxC.fill();
        }
      }
      normalStrength = 2.2;
      break;
    }

    case 'water': {
      const grad = ctxC.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, '#235a6c');
      grad.addColorStop(0.5, '#2f7286');
      grad.addColorStop(1, '#1f5060');
      ctxC.fillStyle = grad;
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);
      for (let i = 0; i < 80; i++) {
        const x = rng() * size;
        const y = rng() * size;
        const w = 18 + rng() * 44;
        ctxC.strokeStyle = `rgba(175,222,235,${0.09 + rng() * 0.14})`;
        ctxC.lineWidth = 1 + rng() * 1.5;
        ctxC.beginPath();
        ctxC.moveTo(x, y);
        ctxC.quadraticCurveTo(x + w * 0.5, y + (rng() - 0.5) * 8, x + w, y);
        ctxC.stroke();

        ctxB.strokeStyle = `rgba(225,225,225,${0.28 + rng() * 0.22})`;
        ctxB.beginPath();
        ctxB.moveTo(x, y);
        ctxB.quadraticCurveTo(x + w * 0.5, y + (rng() - 0.5) * 8, x + w, y);
        ctxB.stroke();
      }
      normalStrength = 1.6;
      break;
    }

    case 'grass': {
      ctxC.fillStyle = '#47693a';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#909090';
      ctxB.fillRect(0, 0, size, size);
      for (let i = 0; i < 3200; i++) {
        const x = rng() * size;
        const y = rng() * size;
        const pick = rng();
        ctxC.fillStyle =
          pick < 0.33
            ? 'rgba(54,84,42,0.55)'
            : pick < 0.66
            ? 'rgba(88,124,62,0.45)'
            : 'rgba(116,136,78,0.3)';
        ctxC.fillRect(x, y, 2, 2 + rng() * 3);
        ctxB.fillStyle = pick > 0.5 ? 'rgba(185,185,185,0.28)' : 'rgba(85,85,85,0.24)';
        ctxB.fillRect(x, y, 2, 2);
      }
      normalStrength = 1.8;
      break;
    }

    case 'sand': {
      ctxC.fillStyle = '#cbb286';
      ctxC.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 10) {
        ctxC.strokeStyle = 'rgba(162,126,76,0.2)';
        ctxC.lineWidth = 3.5;
        ctxC.beginPath();
        ctxC.moveTo(0, y);
        ctxC.bezierCurveTo(size * 0.3, y + 4, size * 0.7, y - 4, size, y);
        ctxC.stroke();
      }
      for (let i = 0; i < 1600; i++) {
        ctxC.fillStyle = rng() > 0.5 ? 'rgba(255,245,220,0.2)' : 'rgba(128,96,60,0.16)';
        ctxC.fillRect(rng() * size, rng() * size, 2, 2);
      }
      normalStrength = 1.4;
      break;
    }

    case 'goldLeaf': {
      const grad = ctxC.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, '#c8922a');
      grad.addColorStop(0.5, '#f2cc5e');
      grad.addColorStop(1, '#b68020');
      ctxC.fillStyle = grad;
      ctxC.fillRect(0, 0, size, size);
      const cell = size / 8;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          ctxC.strokeStyle = 'rgba(110,70,10,0.25)';
          ctxC.strokeRect(c * cell, r * cell, cell, cell);
          ctxB.strokeStyle = '#404040';
          ctxB.lineWidth = 2;
          ctxB.strokeRect(c * cell, r * cell, cell, cell);
        }
      }
      normalStrength = 1.5;
      break;
    }

    case 'carvedStone': {
      // High-relief Indian temple sculptural frieze courses (lotus petals, pilasters & niches)
      drawAshlarGrid(ctxC, ctxB, size, 12, 8, [188, 154, 114], 20, '#523d28', 2.4, rng, 1800, 0.08);
      for (let y = 21; y < size; y += 42.6) {
        // Horizontal band molding shadow
        ctxC.fillStyle = 'rgba(42,26,14,0.34)';
        ctxC.fillRect(0, y - 4, size, 4);
        ctxB.fillStyle = '#303030';
        ctxB.fillRect(0, y - 4, size, 4);
        ctxB.fillStyle = '#dcdcdc';
        ctxB.fillRect(0, y, size, 6);
        for (let x = 16; x < size; x += 32) {
          ctxC.fillStyle = 'rgba(60,38,20,0.48)';
          ctxC.beginPath();
          ctxC.arc(x, y + 14, 8, 0, Math.PI * 2);
          ctxC.fill();
          ctxC.fillStyle = 'rgba(234,206,166,0.44)';
          ctxC.beginPath();
          ctxC.arc(x, y + 13, 4.2, 0, Math.PI * 2);
          ctxC.fill();
          ctxB.fillStyle = '#282828';
          ctxB.beginPath();
          ctxB.arc(x, y + 14, 8, 0, Math.PI * 2);
          ctxB.fill();
          ctxB.fillStyle = '#f5f5f5';
          ctxB.beginPath();
          ctxB.arc(x, y + 14, 4.2, 0, Math.PI * 2);
          ctxB.fill();
        }
      }
      normalStrength = 3.5;
      break;
    }

    case 'jaliScreen': {
      ctxC.fillStyle = '#cb7259';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#e6e6e6';
      ctxB.fillRect(0, 0, size, size);
      const cell = 32;
      for (let r = 0; r < size / cell; r++) {
        for (let c = 0; c < size / cell; c++) {
          const cx = c * cell + cell / 2;
          const cy = r * cell + cell / 2;
          ctxC.fillStyle = '#1e100c';
          ctxC.beginPath();
          ctxC.moveTo(cx, cy - 11);
          ctxC.lineTo(cx + 8, cy);
          ctxC.lineTo(cx, cy + 11);
          ctxC.lineTo(cx - 8, cy);
          ctxC.closePath();
          ctxC.fill();
          ctxC.strokeStyle = '#f5ebe0';
          ctxC.lineWidth = 2;
          ctxC.stroke();

          ctxB.fillStyle = '#141414';
          ctxB.beginPath();
          ctxB.arc(cx, cy, 9, 0, Math.PI * 2);
          ctxB.fill();
        }
      }
      normalStrength = 3.6;
      break;
    }

    case 'blueTile': {
      ctxC.fillStyle = '#1d6f8a';
      ctxC.fillRect(0, 0, size, size);
      const step = 42.6;
      for (let r = 0; r < 12; r++) {
        for (let c = 0; c < 12; c++) {
          ctxC.fillStyle = (r + c) % 2 === 0 ? '#2b90ab' : '#185e76';
          ctxC.fillRect(c * step + 1.5, r * step + 1.5, step - 3, step - 3);
          if ((r + c) % 2 === 0) {
            ctxC.fillStyle = '#e8bd3e';
            ctxC.beginPath();
            ctxC.arc(c * step + step / 2, r * step + step / 2, 7, 0, Math.PI * 2);
            ctxC.fill();
          }
          ctxB.strokeStyle = '#303030';
          ctxB.lineWidth = 3;
          ctxB.strokeRect(c * step, r * step, step, step);
        }
      }
      normalStrength = 2.0;
      break;
    }

    case 'slateRoof': {
      // Overlapping dark Victorian slate shingles for CSMT Mumbai & colonial roofs
      drawAshlarGrid(ctxC, ctxB, size, 18, 10, [68, 66, 70], 18, '#232225', 2.2, rng, 1800, 0.09);
      normalStrength = 2.8;
      break;
    }

    case 'stainedGlass': {
      // Leaded diamond-mullion glass vaulting for CSMT train shed & Gothic rose windows
      ctxC.fillStyle = '#4a6b7d';
      ctxC.fillRect(0, 0, size, size);
      const step = 32;
      for (let r = 0; r < size / step; r++) {
        for (let c = 0; c < size / step; c++) {
          const x = c * step;
          const y = r * step;
          const huePick = (r + c * 2) % 3;
          ctxC.fillStyle = huePick === 0 ? '#5b8196' : huePick === 1 ? '#7294a6' : '#4a6c7e';
          ctxC.fillRect(x + 2, y + 2, step - 4, step - 4);
          ctxC.strokeStyle = '#1f2529';
          ctxC.lineWidth = 2.5;
          ctxC.strokeRect(x, y, step, step);
          ctxB.strokeStyle = '#f0f0f0';
          ctxB.lineWidth = 2.5;
          ctxB.strokeRect(x, y, step, step);
        }
      }
      normalStrength = 1.8;
      break;
    }

    case 'verdigris': {
      ctxC.fillStyle = '#578578';
      ctxC.fillRect(0, 0, size, size);
      for (let i = 0; i < 420; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        ctxC.fillStyle = rng() > 0.5 ? 'rgba(116,162,146,0.16)' : 'rgba(42,74,66,0.16)';
        ctxC.fillRect(rx, ry, 8 + rng() * 24, 14 + rng() * 48);
      }
      normalStrength = 1.4;
      break;
    }

    case 'clockFace': {
      ctxC.fillStyle = '#f6f1e4';
      ctxC.fillRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const rad = size * 0.44;
      ctxC.strokeStyle = '#2d241c';
      ctxC.lineWidth = 18;
      ctxC.beginPath();
      ctxC.arc(cx, cy, rad, 0, Math.PI * 2);
      ctxC.stroke();
      ctxC.strokeStyle = '#9c7838';
      ctxC.lineWidth = 7;
      ctxC.beginPath();
      ctxC.arc(cx, cy, rad - 24, 0, Math.PI * 2);
      ctxC.stroke();
      for (let h = 0; h < 12; h++) {
        const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
        ctxC.strokeStyle = '#1f1812';
        ctxC.lineWidth = h % 3 === 0 ? 12 : 7;
        ctxC.beginPath();
        ctxC.moveTo(cx + Math.cos(a) * (rad - 62), cy + Math.sin(a) * (rad - 62));
        ctxC.lineTo(cx + Math.cos(a) * (rad - 30), cy + Math.sin(a) * (rad - 30));
        ctxC.stroke();
      }
      ctxC.strokeStyle = '#18120c';
      ctxC.lineWidth = 16;
      ctxC.lineCap = 'round';
      ctxC.beginPath();
      ctxC.moveTo(cx, cy);
      ctxC.lineTo(cx - rad * 0.45, cy - rad * 0.28);
      ctxC.stroke();
      ctxC.lineWidth = 11;
      ctxC.beginPath();
      ctxC.moveTo(cx, cy);
      ctxC.lineTo(cx + rad * 0.62, cy - rad * 0.36);
      ctxC.stroke();
      ctxC.fillStyle = '#9c7838';
      ctxC.beginPath();
      ctxC.arc(cx, cy, 18, 0, Math.PI * 2);
      ctxC.fill();
      const cNorm = createNormalCanvasFromHeight(cBump, 1.0);
      return {
        map: finalizeTexture(cColor, true, [1, 1], false),
        bumpMap: finalizeTexture(cBump, false, [1, 1], false),
        normalMap: finalizeTexture(cNorm, false, [1, 1], false),
      };
    }

    case 'ajantaRock': {
      // Natural weathered Deccan volcanic basalt: mottled brown-grey rock, irregular fractures & mineral drips (no repeating stripes)
      ctxC.fillStyle = '#534941';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);
      // Broad mottled volcanic rock patches
      for (let i = 0; i < 240; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 22 + rng() * 96;
        const rh = 12 + rng() * 48;
        const pick = rng();
        ctxC.fillStyle =
          pick < 0.30
            ? 'rgba(66,57,49,0.28)'
            : pick < 0.58
              ? 'rgba(98,85,72,0.24)'
              : pick < 0.80
                ? 'rgba(72,68,64,0.22)'
                : 'rgba(116,92,69,0.16)';
        ctxC.beginPath();
        ctxC.ellipse(rx, ry, rw * 0.5, rh * 0.5, (rng() - 0.5) * 0.35, 0, Math.PI * 2);
        ctxC.fill();
        const bv = Math.floor(85 + rng() * 95);
        ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.34)`;
        ctxB.beginPath();
        ctxB.ellipse(rx, ry, rw * 0.45, rh * 0.45, (rng() - 0.5) * 0.35, 0, Math.PI * 2);
        ctxB.fill();
      }
      // Subtle irregular broken flow seams (not continuous parallel bands)
      for (let i = 0; i < 18; i++) {
        let x = rng() * size * 0.5;
        let y = rng() * size;
        const len = 90 + rng() * 260;
        ctxC.strokeStyle = 'rgba(26,21,18,0.42)';
        ctxC.lineWidth = 1.5 + rng() * 2.5;
        ctxB.strokeStyle = 'rgba(32,32,32,0.75)';
        ctxB.lineWidth = 3;
        ctxC.beginPath(); ctxB.beginPath();
        ctxC.moveTo(x, y); ctxB.moveTo(x, y);
        for (let s = 1; s <= 7; s++) {
          x += len / 7;
          y += (rng() - 0.5) * 10;
          ctxC.lineTo(x, y); ctxB.lineTo(x, y);
        }
        ctxC.stroke(); ctxB.stroke();
      }
      // Vertical basalt cooling fractures & rainwater mineral streaks
      for (let i = 0; i < 48; i++) {
        const sx = rng() * size;
        const sy = rng() * size;
        const sw = 4 + rng() * 18;
        const sh = 45 + rng() * 165;
        ctxC.fillStyle = rng() < 0.6 ? 'rgba(34,29,25,0.2)' : 'rgba(66,70,52,0.12)';
        ctxC.fillRect(sx, sy, sw, sh);
      }
      for (let i = 0; i < 28; i++) {
        let fx = rng() * size;
        const fy = rng() * size * 0.5;
        const fh = 60 + rng() * 220;
        ctxC.strokeStyle = 'rgba(22,17,14,0.4)';
        ctxC.lineWidth = 1 + rng() * 1.6;
        ctxB.strokeStyle = 'rgba(30,30,30,0.68)';
        ctxB.lineWidth = 2;
        ctxC.beginPath(); ctxB.beginPath();
        ctxC.moveTo(fx, fy); ctxB.moveTo(fx, fy);
        for (let s = 1; s <= 6; s++) {
          fx += (rng() - 0.5) * 16;
          const ny = fy + (fh * s) / 6;
          ctxC.lineTo(fx, ny); ctxB.lineTo(fx, ny);
        }
        ctxC.stroke(); ctxB.stroke();
      }
      // Fine crystalline rock speckle
      for (let i = 0; i < 700; i++) {
        const px = rng() * size;
        const py = rng() * size;
        const l = rng() > 0.5 ? 115 + rng() * 35 : 42 + rng() * 28;
        ctxC.fillStyle = `rgba(${l | 0},${(l - 4) | 0},${(l - 8) | 0},0.28)`;
        ctxC.fillRect(px, py, 2, 2);
      }
      normalStrength = 2.4;
      break;
    }

    case 'ajantaMural': {
      // Historically inspired aged mineral-pigment lime-plaster fresco frieze (terracotta, ochre, terre-verte, lapis)
      ctxC.fillStyle = '#8b684b';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#848484';
      ctxB.fillRect(0, 0, size, size);

      // Aged plaster wash patches
      for (let i = 0; i < 180; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rad = 18 + rng() * 64;
        const palette = [
          'rgba(138,76,52,0.18)',   // Indian red / hematite
          'rgba(168,128,74,0.18)',  // yellow ochre
          'rgba(82,102,78,0.17)',   // terre-verte green
          'rgba(66,78,108,0.14)',   // muted lapis accent
          'rgba(62,44,34,0.22)',    // deep umber aging
          'rgba(196,174,142,0.12)', // faded lime ground
        ];
        ctxC.fillStyle = palette[Math.floor(rng() * palette.length)];
        ctxC.beginPath();
        ctxC.arc(rx, ry, rad, 0, Math.PI * 2);
        ctxC.fill();
      }

      // Horizontal narrative border registers (stylized frieze bands)
      const bands = [40, size - 56];
      for (const by of bands) {
        ctxC.fillStyle = 'rgba(72,38,26,0.62)';
        ctxC.fillRect(0, by, size, 16);
        ctxC.fillStyle = 'rgba(186,148,92,0.55)';
        ctxC.fillRect(0, by + 3, size, 3);
        ctxC.fillRect(0, by + 11, size, 2);
        for (let x = 16; x < size; x += 48) {
          ctxC.fillStyle = 'rgba(212,188,144,0.42)';
          ctxC.beginPath();
          ctxC.arc(x, by + 8, 5, 0, Math.PI * 2);
          ctxC.fill();
        }
      }

      // Stylized serene seated/standing silhouette motifs & halos (evocative mineral frieze, non-photographic)
      const figXs = [92, 256, 420];
      for (const fx of figXs) {
        // Halo ring (prabhavali)
        ctxC.fillStyle = 'rgba(176,142,84,0.34)';
        ctxC.beginPath();
        ctxC.arc(fx, 198, 52, 0, Math.PI * 2);
        ctxC.fill();
        ctxC.strokeStyle = 'rgba(78,94,74,0.45)';
        ctxC.lineWidth = 4;
        ctxC.beginPath();
        ctxC.arc(fx, 198, 48, 0, Math.PI * 2);
        ctxC.stroke();
        // Lotus pedestal base
        ctxC.fillStyle = 'rgba(148,74,56,0.45)';
        ctxC.beginPath();
        ctxC.ellipse(fx, 355, 58, 16, 0, 0, Math.PI * 2);
        ctxC.fill();
        // Robe & torso silhouette in warm muted ochre/red
        ctxC.fillStyle = fx === 256 ? 'rgba(154,96,62,0.55)' : 'rgba(116,128,96,0.48)';
        ctxC.beginPath();
        ctxC.moveTo(fx - 46, 350);
        ctxC.quadraticCurveTo(fx - 40, 255, fx, 238);
        ctxC.quadraticCurveTo(fx + 40, 255, fx + 46, 350);
        ctxC.closePath();
        ctxC.fill();
        // Serene head silhouette
        ctxC.fillStyle = 'rgba(178,136,96,0.58)';
        ctxC.beginPath();
        ctxC.ellipse(fx, 202, 21, 26, 0, 0, Math.PI * 2);
        ctxC.fill();
        // Headdress / crown hint
        ctxC.fillStyle = 'rgba(188,154,84,0.52)';
        ctxC.beginPath();
        ctxC.moveTo(fx - 22, 184);
        ctxC.lineTo(fx, 152);
        ctxC.lineTo(fx + 22, 184);
        ctxC.closePath();
        ctxC.fill();
      }

      // Fine plaster craquelure & dark age flaking patches
      for (let i = 0; i < 42; i++) {
        ctxC.fillStyle = 'rgba(54,42,34,0.34)';
        ctxC.beginPath();
        ctxC.ellipse(rng() * size, rng() * size, 6 + rng() * 20, 4 + rng() * 14, rng() * Math.PI, 0, Math.PI * 2);
        ctxC.fill();
        ctxB.fillStyle = 'rgba(70,70,70,0.4)';
        ctxB.beginPath();
        ctxB.arc(rng() * size, rng() * size, 8 + rng() * 18, 0, Math.PI * 2);
        ctxB.fill();
      }
      normalStrength = 1.1;
      break;
    }

    case 'ajantaCeiling': {
      // Coffered rock-cut ceiling painted with geometric lotus medallions & mineral borders
      ctxC.fillStyle = '#5c4130';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#7e7e7e';
      ctxB.fillRect(0, 0, size, size);
      const cell = size / 4;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const x = c * cell;
          const y = r * cell;
          const cx = x + cell / 2;
          const cy = y + cell / 2;
          ctxC.fillStyle = (r + c) % 2 === 0 ? '#784838' : '#4f5d48';
          ctxC.fillRect(x + 8, y + 8, cell - 16, cell - 16);
          ctxC.strokeStyle = '#b48f5a';
          ctxC.lineWidth = 5;
          ctxC.strokeRect(x + 5, y + 5, cell - 10, cell - 10);
          ctxB.strokeStyle = '#d4d4d4';
          ctxB.lineWidth = 8;
          ctxB.strokeRect(x + 2, y + 2, cell - 4, cell - 4);
          // Lotus rosette petals
          const petals = 8;
          for (let p = 0; p < petals; p++) {
            const ang = (p / petals) * Math.PI * 2;
            ctxC.save();
            ctxC.translate(cx, cy);
            ctxC.rotate(ang);
            ctxC.fillStyle = p % 2 === 0 ? 'rgba(202,168,112,0.72)' : 'rgba(154,96,68,0.68)';
            ctxC.beginPath();
            ctxC.ellipse(cell * 0.19, 0, cell * 0.13, cell * 0.06, 0, 0, Math.PI * 2);
            ctxC.fill();
            ctxC.restore();
          }
          ctxC.fillStyle = '#c49b56';
          ctxC.beginPath();
          ctxC.arc(cx, cy, cell * 0.1, 0, Math.PI * 2);
          ctxC.fill();
        }
      }
      normalStrength = 1.3;
      break;
    }

    case 'ajantaAgedPlaster': {
      // Raw weathered ancient lime-plaster over carved basalt (zero circular ornaments!)
      ctxC.fillStyle = '#6f5946';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);
      // Broad uneven trowel-applied plaster washes
      for (let i = 0; i < 200; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 26 + rng() * 110;
        const rh = 18 + rng() * 70;
        const p = rng();
        ctxC.fillStyle =
          p < 0.34
            ? 'rgba(132,104,78,0.2)'
            : p < 0.65
              ? 'rgba(84,64,49,0.22)'
              : p < 0.85
                ? 'rgba(154,126,96,0.14)'
                : 'rgba(62,53,46,0.24)';
        ctxC.beginPath();
        ctxC.ellipse(rx, ry, rw * 0.5, rh * 0.5, (rng() - 0.5) * 0.6, 0, Math.PI * 2);
        ctxC.fill();
        const bv = Math.floor(96 + rng() * 68);
        ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
        ctxB.fillRect(rx - rw * 0.25, ry - rh * 0.25, rw * 0.5, rh * 0.5);
      }
      // Subtle soot darkening near top & damp staining near bottom dado
      const grad = ctxC.createLinearGradient(0, 0, 0, size);
      grad.addColorStop(0, 'rgba(32,23,18,0.48)');
      grad.addColorStop(0.22, 'rgba(32,23,18,0.0)');
      grad.addColorStop(0.78, 'rgba(32,23,18,0.0)');
      grad.addColorStop(1, 'rgba(36,28,22,0.5)');
      ctxC.fillStyle = grad;
      ctxC.fillRect(0, 0, size, size);
      // Exposed grey basalt flaking patches & fine hairline plaster cracks
      for (let i = 0; i < 38; i++) {
        let fx = rng() * size;
        let fy = rng() * size;
        ctxC.strokeStyle = 'rgba(34,26,20,0.42)';
        ctxC.lineWidth = 0.9 + rng() * 1.1;
        ctxB.strokeStyle = 'rgba(42,42,42,0.6)';
        ctxB.lineWidth = 1.6;
        ctxC.beginPath(); ctxB.beginPath();
        ctxC.moveTo(fx, fy); ctxB.moveTo(fx, fy);
        for (let s = 0; s < 5; s++) {
          fx += (rng() - 0.5) * 44;
          fy += (rng() - 0.5) * 44;
          ctxC.lineTo(fx, fy); ctxB.lineTo(fx, fy);
        }
        ctxC.stroke(); ctxB.stroke();
      }
      for (let i = 0; i < 16; i++) {
        const px = rng() * size;
        const py = rng() * size;
        const rw = 14 + rng() * 34;
        const rh = 10 + rng() * 24;
        ctxC.fillStyle = 'rgba(58,50,45,0.45)';
        ctxC.beginPath();
        ctxC.ellipse(px, py, rw * 0.5, rh * 0.5, rng() * Math.PI, 0, Math.PI * 2);
        ctxC.fill();
      }
      normalStrength = 1.15;
      break;
    }

    case 'ajantaPadmapani': {
      // Historically inspired aged-plaster fresco of Bodhisattva Padmapani (Cave 1 rear-left)
      // Muted earthy cave-plaster ground with faded terre-verte foliage, ochre skin & blue lotus
      ctxC.fillStyle = '#5e4a39';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      // Aged mineral background washes (muted forest sage, warm umber, hints of faded lapis)
      for (let i = 0; i < 120; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 24 + rng() * 88;
        const rh = 20 + rng() * 64;
        const k = rng();
        ctxC.fillStyle =
          k < 0.35
            ? 'rgba(72,88,68,0.22)'
            : k < 0.65
              ? 'rgba(118,86,58,0.2)'
              : k < 0.85
                ? 'rgba(66,54,48,0.26)'
                : 'rgba(62,78,108,0.16)';
        ctxC.beginPath();
        ctxC.ellipse(rx, ry, rw * 0.5, rh * 0.5, (rng() - 0.5) * 0.7, 0, Math.PI * 2);
        ctxC.fill();
      }
      // Subtle leafy rocky backdrop silhouettes
      for (let i = 0; i < 18; i++) {
        const lx = rng() * size;
        const ly = 30 + rng() * (size * 0.65);
        ctxC.fillStyle = i % 2 === 0 ? 'rgba(66,86,62,0.34)' : 'rgba(92,102,72,0.26)';
        ctxC.beginPath();
        ctxC.ellipse(lx, ly, 22 + rng() * 26, 8 + rng() * 12, (rng() - 0.5) * 1.4, 0, Math.PI * 2);
        ctxC.fill();
      }
      // Subtle muted border frame rules (understated, NOT bright circles)
      ctxC.strokeStyle = 'rgba(128,72,48,0.6)';
      ctxC.lineWidth = 10;
      ctxC.strokeRect(8, 8, size - 16, size - 16);
      ctxC.strokeStyle = 'rgba(176,144,96,0.45)';
      ctxC.lineWidth = 2.5;
      ctxC.strokeRect(16, 16, size - 32, size - 32);

      // Soft arched nimbus behind head (muted faded wash, not a stark modern ring)
      const nimbus = ctxC.createRadialGradient(252, 168, 18, 252, 168, 78);
      nimbus.addColorStop(0, 'rgba(176,142,92,0.38)');
      nimbus.addColorStop(0.7, 'rgba(148,118,74,0.16)');
      nimbus.addColorStop(1, 'rgba(148,118,74,0.0)');
      ctxC.fillStyle = nimbus;
      ctxC.beginPath();
      ctxC.arc(252, 168, 78, 0, Math.PI * 2);
      ctxC.fill();

      // Secondary faded companion silhouette on far right (classic Cave 1 narrative context)
      ctxC.fillStyle = 'rgba(104,74,56,0.42)';
      ctxC.beginPath();
      ctxC.ellipse(394, 240, 26, 32, 0.12, 0, Math.PI * 2);
      ctxC.fill();
      ctxC.beginPath();
      ctxC.moveTo(356, 465);
      ctxC.quadraticCurveTo(366, 310, 394, 272);
      ctxC.quadraticCurveTo(430, 310, 444, 465);
      ctxC.closePath();
      ctxC.fill();

      // Padmapani swaying tribhanga torso & dhoti in warm luminous ochre-sienna
      ctxC.fillStyle = 'rgba(156,112,74,0.78)';
      ctxC.beginPath();
      ctxC.moveTo(192, 480);
      ctxC.quadraticCurveTo(188, 360, 206, 268);
      ctxC.quadraticCurveTo(196, 232, 224, 212);
      ctxC.quadraticCurveTo(260, 206, 294, 220);
      ctxC.quadraticCurveTo(306, 265, 290, 352);
      ctxC.quadraticCurveTo(298, 420, 294, 480);
      ctxC.closePath();
      ctxC.fill();
      // Subtle striped dhoti drapery lower register (cream lime & muted red)
      ctxC.fillStyle = 'rgba(176,148,118,0.52)';
      ctxC.beginPath();
      ctxC.moveTo(192, 480);
      ctxC.quadraticCurveTo(192, 392, 212, 356);
      ctxC.lineTo(290, 358);
      ctxC.quadraticCurveTo(298, 412, 294, 480);
      ctxC.closePath();
      ctxC.fill();
      ctxC.strokeStyle = 'rgba(128,64,46,0.45)';
      ctxC.lineWidth = 4;
      for (let sy = 382; sy < 476; sy += 22) {
        ctxC.beginPath();
        ctxC.moveTo(196, sy);
        ctxC.quadraticCurveTo(246, sy + 10, 292, sy - 4);
        ctxC.stroke();
      }
      // Curved right arm holding slender blue lotus (padma)
      ctxC.strokeStyle = 'rgba(156,112,74,0.82)';
      ctxC.lineWidth = 22;
      ctxC.beginPath();
      ctxC.moveTo(212, 232);
      ctxC.quadraticCurveTo(166, 276, 174, 238);
      ctxC.stroke();
      ctxC.strokeStyle = 'rgba(72,96,62,0.75)';
      ctxC.lineWidth = 4;
      ctxC.beginPath();
      ctxC.moveTo(174, 248);
      ctxC.quadraticCurveTo(156, 206, 162, 168);
      ctxC.stroke();
      // Blue lotus blossom (lapis mineral blue!)
      ctxC.fillStyle = 'rgba(78,108,148,0.82)';
      for (let p = -2; p <= 2; p++) {
        ctxC.save();
        ctxC.translate(162, 166);
        ctxC.rotate(p * 0.42);
        ctxC.beginPath();
        ctxC.ellipse(0, -14, 7, 15, 0, 0, Math.PI * 2);
        ctxC.fill();
        ctxC.restore();
      }
      // Pearl yajnopavita (sacred thread) & jeweled necklace
      ctxC.strokeStyle = 'rgba(218,200,168,0.7)';
      ctxC.lineWidth = 3.5;
      ctxC.beginPath();
      ctxC.moveTo(216, 218);
      ctxC.quadraticCurveTo(246, 292, 286, 344);
      ctxC.stroke();
      ctxC.beginPath();
      ctxC.arc(252, 218, 28, 0.25, Math.PI - 0.25);
      ctxC.stroke();

      // Tilted serene head & tall jeweled mukuta crown
      ctxC.fillStyle = 'rgba(168,122,82,0.86)';
      ctxC.beginPath();
      ctxC.ellipse(250, 172, 28, 36, -0.14, 0, Math.PI * 2);
      ctxC.fill();
      // Delicate dark umber brow, downcast eyes & hair curls
      ctxC.strokeStyle = 'rgba(42,26,18,0.68)';
      ctxC.lineWidth = 2.4;
      ctxC.beginPath(); ctxC.moveTo(230, 162); ctxC.quadraticCurveTo(238, 156, 246, 162); ctxC.stroke();
      ctxC.beginPath(); ctxC.moveTo(254, 160); ctxC.quadraticCurveTo(263, 154, 270, 159); ctxC.stroke();
      ctxC.fillStyle = 'rgba(38,24,18,0.78)';
      ctxC.beginPath();
      ctxC.ellipse(238, 167, 4.5, 2.2, -0.1, 0, Math.PI * 2);
      ctxC.ellipse(262, 165, 4.5, 2.2, -0.1, 0, Math.PI * 2);
      ctxC.fill();
      // Ornate crown with muted lapis & gold mineral highlights
      ctxC.fillStyle = 'rgba(176,142,84,0.82)';
      ctxC.beginPath();
      ctxC.moveTo(222, 148);
      ctxC.lineTo(234, 98);
      ctxC.lineTo(252, 86);
      ctxC.lineTo(270, 98);
      ctxC.lineTo(278, 144);
      ctxC.closePath();
      ctxC.fill();
      ctxC.fillStyle = 'rgba(72,98,134,0.75)';
      ctxC.fillRect(243, 114, 16, 16);

      // Authentic plaster flaking, smoke patina & fine crackle lines
      for (let i = 0; i < 46; i++) {
        ctxC.fillStyle = i % 3 === 0 ? 'rgba(44,34,27,0.44)' : 'rgba(66,52,42,0.3)';
        ctxC.beginPath();
        ctxC.ellipse(rng() * size, rng() * size, 6 + rng() * 24, 4 + rng() * 14, rng() * Math.PI, 0, Math.PI * 2);
        ctxC.fill();
      }
      const pGrad = ctxC.createLinearGradient(0, 0, 0, size);
      pGrad.addColorStop(0, 'rgba(28,19,14,0.52)');
      pGrad.addColorStop(0.25, 'rgba(28,19,14,0.0)');
      pGrad.addColorStop(0.82, 'rgba(28,19,14,0.0)');
      pGrad.addColorStop(1, 'rgba(30,22,16,0.55)');
      ctxC.fillStyle = pGrad;
      ctxC.fillRect(0, 0, size, size);
      normalStrength = 1.0;
      break;
    }

    case 'ajantaVajrapani': {
      // Historically inspired aged-plaster fresco of Bodhisattva Vajrapani (Cave 1 rear-right)
      ctxC.fillStyle = '#574334';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      for (let i = 0; i < 120; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 24 + rng() * 88;
        const rh = 20 + rng() * 64;
        const k = rng();
        ctxC.fillStyle =
          k < 0.34
            ? 'rgba(62,74,98,0.22)'
            : k < 0.66
              ? 'rgba(112,72,50,0.22)'
              : k < 0.86
                ? 'rgba(72,84,64,0.2)'
                : 'rgba(54,42,36,0.26)';
        ctxC.beginPath();
        ctxC.ellipse(rx, ry, rw * 0.5, rh * 0.5, (rng() - 0.5) * 0.7, 0, Math.PI * 2);
        ctxC.fill();
      }
      ctxC.strokeStyle = 'rgba(128,72,48,0.6)';
      ctxC.lineWidth = 10;
      ctxC.strokeRect(8, 8, size - 16, size - 16);
      ctxC.strokeStyle = 'rgba(176,144,96,0.45)';
      ctxC.lineWidth = 2.5;
      ctxC.strokeRect(16, 16, size - 32, size - 32);

      // Soft arched nimbus glow
      const vNimb = ctxC.createRadialGradient(256, 164, 18, 256, 164, 82);
      vNimb.addColorStop(0, 'rgba(182,138,84,0.34)');
      vNimb.addColorStop(0.7, 'rgba(124,84,56,0.14)');
      vNimb.addColorStop(1, 'rgba(124,84,56,0.0)');
      ctxC.fillStyle = vNimb;
      ctxC.beginPath();
      ctxC.arc(256, 164, 82, 0, Math.PI * 2);
      ctxC.fill();

      // Secondary faded attendant left
      ctxC.fillStyle = 'rgba(126,96,68,0.44)';
      ctxC.beginPath();
      ctxC.ellipse(112, 246, 24, 30, -0.1, 0, Math.PI * 2);
      ctxC.fill();
      ctxC.beginPath();
      ctxC.moveTo(78, 468);
      ctxC.quadraticCurveTo(88, 320, 112, 276);
      ctxC.quadraticCurveTo(142, 320, 152, 468);
      ctxC.closePath();
      ctxC.fill();

      // Deeper burnt-umber / ochre regal body of Vajrapani
      ctxC.fillStyle = 'rgba(132,88,58,0.82)';
      ctxC.beginPath();
      ctxC.moveTo(202, 480);
      ctxC.quadraticCurveTo(194, 360, 210, 258);
      ctxC.quadraticCurveTo(206, 224, 232, 210);
      ctxC.quadraticCurveTo(272, 206, 306, 222);
      ctxC.quadraticCurveTo(320, 272, 304, 356);
      ctxC.quadraticCurveTo(314, 424, 308, 480);
      ctxC.closePath();
      ctxC.fill();
      // Royal Indian-red & ochre dhoti sash
      ctxC.fillStyle = 'rgba(146,72,50,0.62)';
      ctxC.beginPath();
      ctxC.moveTo(202, 480);
      ctxC.lineTo(212, 358);
      ctxC.lineTo(304, 358);
      ctxC.lineTo(308, 480);
      ctxC.closePath();
      ctxC.fill();
      // Jeweled gold collar & waist girdle
      ctxC.strokeStyle = 'rgba(196,158,92,0.72)';
      ctxC.lineWidth = 6;
      ctxC.beginPath();
      ctxC.arc(258, 220, 32, 0.25, Math.PI - 0.25);
      ctxC.stroke();
      ctxC.fillStyle = 'rgba(192,154,88,0.68)';
      ctxC.fillRect(212, 352, 92, 12);

      // Right arm holding stylized vajra thunderbolt at chest
      ctxC.strokeStyle = 'rgba(132,88,58,0.86)';
      ctxC.lineWidth = 22;
      ctxC.beginPath();
      ctxC.moveTo(298, 234);
      ctxC.quadraticCurveTo(342, 286, 316, 306);
      ctxC.stroke();
      ctxC.strokeStyle = 'rgba(204,174,108,0.88)';
      ctxC.lineWidth = 6;
      ctxC.beginPath();
      ctxC.moveTo(316, 272);
      ctxC.lineTo(316, 336);
      ctxC.stroke();
      ctxC.beginPath();
      ctxC.moveTo(304, 284); ctxC.lineTo(316, 268); ctxC.lineTo(328, 284);
      ctxC.moveTo(304, 324); ctxC.lineTo(316, 340); ctxC.lineTo(328, 324);
      ctxC.stroke();

      // Head & tall regal jeweled crown
      ctxC.fillStyle = 'rgba(142,96,64,0.88)';
      ctxC.beginPath();
      ctxC.ellipse(258, 168, 29, 36, 0.1, 0, Math.PI * 2);
      ctxC.fill();
      ctxC.strokeStyle = 'rgba(36,22,14,0.72)';
      ctxC.lineWidth = 2.6;
      ctxC.beginPath(); ctxC.moveTo(238, 158); ctxC.quadraticCurveTo(246, 152, 254, 158); ctxC.stroke();
      ctxC.beginPath(); ctxC.moveTo(262, 158); ctxC.quadraticCurveTo(271, 152, 279, 158); ctxC.stroke();
      ctxC.fillStyle = 'rgba(32,18,12,0.8)';
      ctxC.beginPath();
      ctxC.ellipse(246, 164, 4.5, 2.2, 0.08, 0, Math.PI * 2);
      ctxC.ellipse(270, 164, 4.5, 2.2, 0.08, 0, Math.PI * 2);
      ctxC.fill();
      ctxC.fillStyle = 'rgba(186,148,82,0.85)';
      ctxC.beginPath();
      ctxC.moveTo(226, 144);
      ctxC.lineTo(238, 86);
      ctxC.lineTo(258, 72);
      ctxC.lineTo(278, 86);
      ctxC.lineTo(288, 144);
      ctxC.closePath();
      ctxC.fill();
      ctxC.fillStyle = 'rgba(138,66,46,0.8)';
      ctxC.fillRect(249, 108, 18, 18);

      for (let i = 0; i < 48; i++) {
        ctxC.fillStyle = i % 3 === 0 ? 'rgba(42,32,24,0.44)' : 'rgba(66,50,40,0.32)';
        ctxC.beginPath();
        ctxC.ellipse(rng() * size, rng() * size, 6 + rng() * 24, 4 + rng() * 14, rng() * Math.PI, 0, Math.PI * 2);
        ctxC.fill();
      }
      const vGrad = ctxC.createLinearGradient(0, 0, 0, size);
      vGrad.addColorStop(0, 'rgba(28,19,14,0.52)');
      vGrad.addColorStop(0.24, 'rgba(28,19,14,0.0)');
      vGrad.addColorStop(0.82, 'rgba(28,19,14,0.0)');
      vGrad.addColorStop(1, 'rgba(30,22,16,0.55)');
      ctxC.fillStyle = vGrad;
      ctxC.fillRect(0, 0, size, size);
      normalStrength = 1.0;
      break;
    }

    case 'ajantaJataka': {
      // Multi-register Buddhist Jataka narrative fresco: palace pavilions, processions, lotus pool (NO circular medallions!)
      ctxC.fillStyle = '#6b513e';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      // Aged lime plaster patches
      for (let i = 0; i < 160; i++) {
        const k = rng();
        ctxC.fillStyle =
          k < 0.28
            ? 'rgba(138,78,52,0.2)'
            : k < 0.56
              ? 'rgba(164,128,78,0.18)'
              : k < 0.8
                ? 'rgba(78,94,68,0.2)'
                : 'rgba(62,48,38,0.24)';
        ctxC.beginPath();
        ctxC.ellipse(rng() * size, rng() * size, 20 + rng() * 54, 12 + rng() * 34, (rng() - 0.5) * 0.5, 0, Math.PI * 2);
        ctxC.fill();
      }
      // Two horizontal narrative frieze bands separated by slender ochre-red architectural rules
      const regLines = [26, 248, 482];
      for (const ry of regLines) {
        ctxC.fillStyle = 'rgba(76,38,26,0.68)';
        ctxC.fillRect(0, ry, size, 10);
        ctxC.fillStyle = 'rgba(182,148,96,0.52)';
        ctxC.fillRect(0, ry + 3, size, 2);
      }

      // Upper register: Palace pavilion columns, eaves & seated royal court silhouettes
      ctxC.fillStyle = 'rgba(92,58,42,0.62)';
      ctxC.fillRect(46, 72, 168, 14);
      ctxC.fillRect(306, 82, 152, 12);
      for (const px of [58, 126, 198, 320, 382, 444]) {
        ctxC.fillStyle = 'rgba(166,132,90,0.48)';
        ctxC.fillRect(px, 86, 12, 152);
      }
      const upperFigs = [92, 162, 256, 352, 416];
      upperFigs.forEach((fx, idx) => {
        ctxC.fillStyle = idx % 2 === 0 ? 'rgba(154,106,68,0.65)' : 'rgba(104,116,84,0.58)';
        ctxC.beginPath();
        ctxC.ellipse(fx, 152 + (idx % 2) * 8, 12, 16, 0, 0, Math.PI * 2);
        ctxC.fill();
        ctxC.beginPath();
        ctxC.moveTo(fx - 20, 238);
        ctxC.quadraticCurveTo(fx - 16, 182, fx, 170);
        ctxC.quadraticCurveTo(fx + 16, 182, fx + 20, 238);
        ctxC.closePath();
        ctxC.fill();
      });

      // Lower register: Procession with stylized royal elephant silhouette & lotus pond
      ctxC.fillStyle = 'rgba(66,86,92,0.38)';
      ctxC.fillRect(28, 418, size - 56, 54);
      // Elephant silhouette carrying canopy
      ctxC.fillStyle = 'rgba(148,136,120,0.56)';
      ctxC.beginPath();
      ctxC.ellipse(152, 362, 48, 32, 0, 0, Math.PI * 2);
      ctxC.fill();
      ctxC.fillRect(114, 380, 18, 46);
      ctxC.fillRect(140, 382, 16, 44);
      ctxC.fillRect(172, 380, 18, 46);
      ctxC.beginPath();
      ctxC.moveTo(194, 352);
      ctxC.quadraticCurveTo(222, 366, 208, 408);
      ctxC.lineTo(196, 408);
      ctxC.quadraticCurveTo(206, 374, 188, 368);
      ctxC.closePath();
      ctxC.fill();
      ctxC.fillStyle = 'rgba(138,68,48,0.6)';
      ctxC.fillRect(128, 316, 46, 24);
      // Narrative walking figures toward palace pavilion
      for (const fx of [268, 316, 366, 422, 468]) {
        ctxC.fillStyle = fx % 2 === 0 ? 'rgba(162,116,74,0.62)' : 'rgba(128,74,52,0.58)';
        ctxC.beginPath();
        ctxC.ellipse(fx, 330, 11, 14, 0, 0, Math.PI * 2);
        ctxC.fill();
        ctxC.beginPath();
        ctxC.moveTo(fx - 15, 422);
        ctxC.quadraticCurveTo(fx - 12, 358, fx, 344);
        ctxC.quadraticCurveTo(fx + 14, 358, fx + 15, 422);
        ctxC.closePath();
        ctxC.fill();
      }
      // Flaking lime plaster & soot aging
      for (let i = 0; i < 42; i++) {
        ctxC.fillStyle = 'rgba(46,35,28,0.38)';
        ctxC.beginPath();
        ctxC.ellipse(rng() * size, rng() * size, 8 + rng() * 22, 5 + rng() * 14, rng() * Math.PI, 0, Math.PI * 2);
        ctxC.fill();
      }
      normalStrength = 1.05;
      break;
    }

    case 'ajantaCeilingCoffer': {
      // Authentic Cave 1 painted geometric structural beam & diamond/scroll coffer bay (NO identical circular rosettes!)
      ctxC.fillStyle = '#4e392b';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#7c7c7c';
      ctxB.fillRect(0, 0, size, size);

      // Outer structural umber beam border
      ctxC.strokeStyle = '#332319';
      ctxC.lineWidth = 28;
      ctxC.strokeRect(14, 14, size - 28, size - 28);
      ctxB.strokeStyle = '#d8d8d8';
      ctxB.lineWidth = 28;
      ctxB.strokeRect(14, 14, size - 28, size - 28);

      // Painted stepped inner mineral border bands (Indian red, ochre, muted terre-verte)
      ctxC.fillStyle = '#6c3f30';
      ctxC.fillRect(36, 36, size - 72, size - 72);
      ctxC.strokeStyle = '#a88450';
      ctxC.lineWidth = 4;
      ctxC.strokeRect(46, 46, size - 92, size - 92);

      ctxC.fillStyle = '#444e3c';
      ctxC.fillRect(72, 72, size - 144, size - 144);
      // Stepped diamond geometric inlay (no circular rosette!)
      ctxC.fillStyle = '#7a4b36';
      ctxC.beginPath();
      ctxC.moveTo(size / 2, 86);
      ctxC.lineTo(size - 86, size / 2);
      ctxC.lineTo(size / 2, size - 86);
      ctxC.lineTo(86, size / 2);
      ctxC.closePath();
      ctxC.fill();
      ctxC.strokeStyle = '#b48f58';
      ctxC.lineWidth = 5;
      ctxC.stroke();

      // Inner muted cross-square with delicate foliage scroll lines
      ctxC.fillStyle = '#5a4636';
      ctxC.fillRect(size / 2 - 74, size / 2 - 74, 148, 148);
      ctxC.strokeStyle = '#a6824e';
      ctxC.lineWidth = 3;
      ctxC.strokeRect(size / 2 - 64, size / 2 - 64, 128, 128);
      // Diagonal diamond center motif
      ctxC.fillStyle = '#8b5e3c';
      ctxC.beginPath();
      ctxC.moveTo(size / 2, size / 2 - 46);
      ctxC.lineTo(size / 2 + 46, size / 2);
      ctxC.lineTo(size / 2, size / 2 + 46);
      ctxC.lineTo(size / 2 - 46, size / 2);
      ctxC.closePath();
      ctxC.fill();
      // Subtle stylized scroll chevrons along corner bands
      ctxC.strokeStyle = 'rgba(188,154,102,0.52)';
      ctxC.lineWidth = 3;
      for (const [cx, cy] of [[104, 104], [size - 104, 104], [104, size - 104], [size - 104, size - 104]]) {
        ctxC.strokeRect(cx - 18, cy - 18, 36, 36);
        ctxC.beginPath();
        ctxC.moveTo(cx - 18, cy); ctxC.lineTo(cx, cy - 18); ctxC.lineTo(cx + 18, cy); ctxC.lineTo(cx, cy + 18);
        ctxC.closePath();
        ctxC.stroke();
      }
      // Smoke patina & aged plaster mottling
      for (let i = 0; i < 64; i++) {
        ctxC.fillStyle = i % 2 === 0 ? 'rgba(34,24,18,0.22)' : 'rgba(142,114,82,0.12)';
        ctxC.beginPath();
        ctxC.ellipse(rng() * size, rng() * size, 16 + rng() * 44, 12 + rng() * 32, rng() * Math.PI, 0, Math.PI * 2);
        ctxC.fill();
      }
      normalStrength = 1.25;
      break;
    }

    case 'elephantaBasalt': {
      // Authentic weathered Gharapuri Island volcanic basalt: mottled charcoal-brown, stratified ledges,
      // fine vertical cooling fractures & monsoon patina — zero circular ornaments or brick grids.
      ctxC.fillStyle = '#47403a';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      // Broad organic volcanic mineral patches (no harsh tiling shapes)
      for (let i = 0; i < 280; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 28 + rng() * 120;
        const rh = 14 + rng() * 52;
        const p = rng();
        ctxC.fillStyle =
          p < 0.32
            ? 'rgba(54,48,43,0.32)'
            : p < 0.62
              ? 'rgba(84,74,64,0.24)'
              : p < 0.84
                ? 'rgba(62,60,57,0.24)'
                : 'rgba(62,68,48,0.16)';
        ctxC.beginPath();
        ctxC.ellipse(rx, ry, rw * 0.5, rh * 0.5, (rng() - 0.5) * 0.3, 0, Math.PI * 2);
        ctxC.fill();
        const bv = Math.floor(78 + rng() * 102);
        ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
        ctxB.beginPath();
        ctxB.ellipse(rx, ry, rw * 0.48, rh * 0.48, (rng() - 0.5) * 0.3, 0, Math.PI * 2);
        ctxB.fill();
      }
      // Subtle low-contrast horizontal geological bedding (natural Deccan trap strata, no wire-like lines)
      for (let i = 0; i < 16; i++) {
        let x = rng() * size * 0.4;
        let y = rng() * size;
        const len = 130 + rng() * 260;
        ctxC.strokeStyle = `rgba(34,29,25,${0.12 + rng() * 0.10})`;
        ctxC.lineWidth = 2.6 + rng() * 3.8;
        ctxB.strokeStyle = 'rgba(92,92,92,0.34)';
        ctxB.lineWidth = 4.2;
        ctxC.beginPath(); ctxB.beginPath();
        ctxC.moveTo(x, y); ctxB.moveTo(x, y);
        for (let s = 1; s <= 7; s++) {
          x += len / 7;
          y += (rng() - 0.5) * 12;
          ctxC.lineTo(x, y); ctxB.lineTo(x, y);
        }
        ctxC.stroke(); ctxB.stroke();
      }
      // Soft organic monsoon mineral seepage gradients (no harsh rectangular bars)
      for (let i = 0; i < 24; i++) {
        const sx = rng() * size;
        const sy = rng() * size;
        const rx = 8 + rng() * 18;
        const ry = 42 + rng() * 110;
        ctxC.fillStyle = rng() < 0.68 ? 'rgba(34,30,26,0.11)' : 'rgba(66,68,54,0.08)';
        ctxC.beginPath();
        ctxC.ellipse(sx, sy, rx, ry, (rng() - 0.5) * 0.14, 0, Math.PI * 2);
        ctxC.fill();
      }
      // Restrained weathered hairline cooling seams (subtle, never repetitive scratches)
      for (let i = 0; i < 10; i++) {
        let fx = rng() * size;
        const fy = rng() * size * 0.5;
        const fh = 55 + rng() * 140;
        ctxC.strokeStyle = 'rgba(28,24,20,0.16)';
        ctxC.lineWidth = 1.0 + rng() * 1.1;
        ctxB.strokeStyle = 'rgba(72,72,72,0.32)';
        ctxB.lineWidth = 1.8;
        ctxC.beginPath(); ctxB.beginPath();
        ctxC.moveTo(fx, fy); ctxB.moveTo(fx, fy);
        for (let s = 1; s <= 5; s++) {
          fx += (rng() - 0.5) * 18;
          const ny = fy + (fh * s) / 5;
          ctxC.lineTo(fx, ny); ctxB.lineTo(fx, ny);
        }
        ctxC.stroke(); ctxB.stroke();
      }
      // Fine crystalline volcanic basalt speckle
      for (let i = 0; i < 1100; i++) {
        const l = rng() > 0.48 ? 92 + rng() * 28 : 40 + rng() * 22;
        ctxC.fillStyle = `rgba(${l | 0},${(l - 3) | 0},${(l - 6) | 0},0.11)`;
        ctxC.fillRect(rng() * size, rng() * size, 1, 1);
      }
      normalStrength = 2.6;
      break;
    }

    case 'elephantaCarved': {
      // Restrained hand-chiseled monolithic rock-cut basalt for Elephanta pillars, jambs & shrine walls.
      // ZERO repeating circles, ZERO ashlar mortar courses!
      ctxC.fillStyle = '#62564a';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      // Soft natural tonal clouding across carved stone faces
      for (let i = 0; i < 240; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 32 + rng() * 110;
        const rh = 24 + rng() * 84;
        const p = rng();
        ctxC.fillStyle =
          p < 0.35
            ? 'rgba(78,68,58,0.2)'
            : p < 0.7
              ? 'rgba(118,104,88,0.16)'
              : 'rgba(54,47,41,0.2)';
        ctxC.beginPath();
        ctxC.ellipse(rx, ry, rw * 0.5, rh * 0.5, (rng() - 0.5) * 0.6, 0, Math.PI * 2);
        ctxC.fill();
        const bv = Math.floor(100 + rng() * 56);
        ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.2)`;
        ctxB.beginPath();
        ctxB.ellipse(rx, ry, rw * 0.45, rh * 0.45, (rng() - 0.5) * 0.6, 0, Math.PI * 2);
        ctxB.fill();
      }
      // Subtle diagonal mason's chisel-dressing marks
      for (let i = 0; i < 650; i++) {
        const cx = rng() * size;
        const cy = rng() * size;
        const ang = 0.25 + (rng() - 0.5) * 0.3;
        const len = 6 + rng() * 12;
        ctxC.strokeStyle = rng() > 0.5 ? 'rgba(36,30,24,0.18)' : 'rgba(156,140,122,0.12)';
        ctxC.lineWidth = 1.0;
        ctxC.beginPath();
        ctxC.moveTo(cx, cy);
        ctxC.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctxC.stroke();
        ctxB.strokeStyle = rng() > 0.5 ? 'rgba(60,60,60,0.28)' : 'rgba(185,185,185,0.22)';
        ctxB.lineWidth = 1.2;
        ctxB.beginPath();
        ctxB.moveTo(cx, cy);
        ctxB.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctxB.stroke();
      }
      // Occasional hairline age fissures
      for (let i = 0; i < 16; i++) {
        let fx = rng() * size;
        let fy = rng() * size;
        ctxC.strokeStyle = 'rgba(26,21,17,0.34)';
        ctxC.lineWidth = 0.9 + rng() * 1.1;
        ctxB.strokeStyle = 'rgba(38,38,38,0.58)';
        ctxB.lineWidth = 1.8;
        ctxC.beginPath(); ctxB.beginPath();
        ctxC.moveTo(fx, fy); ctxB.moveTo(fx, fy);
        for (let s = 0; s < 5; s++) {
          fx += (rng() - 0.5) * 34;
          fy += (rng() - 0.5) * 34;
          ctxC.lineTo(fx, fy); ctxB.lineTo(fx, fy);
        }
        ctxC.stroke(); ctxB.stroke();
      }
      // Fine crystalline rock dust grain
      for (let i = 0; i < 950; i++) {
        const l = rng() > 0.5 ? 142 + rng() * 32 : 52 + rng() * 28;
        ctxC.fillStyle = `rgba(${l | 0},${(l - 6) | 0},${(l - 12) | 0},0.18)`;
        ctxC.fillRect(rng() * size, rng() * size, 1.8, 1.8);
      }
      normalStrength = 1.55;
      break;
    }

    case 'elephantaSculpt': {
      // Smooth hand-rubbed sculptural basalt with warm patina for Trimurti & Shiva high-reliefs.
      // Zero circles, zero lines, subtle tactile mineral grain so carved 3D contours catch light cleanly.
      ctxC.fillStyle = '#847565';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      for (let i = 0; i < 200; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 36 + rng() * 124;
        const rh = 30 + rng() * 100;
        const p = rng();
        ctxC.fillStyle =
          p < 0.38
            ? 'rgba(104,90,76,0.18)'
            : p < 0.72
              ? 'rgba(154,138,118,0.16)'
              : 'rgba(72,62,54,0.16)';
        ctxC.beginPath();
        ctxC.ellipse(rx, ry, rw * 0.5, rh * 0.5, rng() * Math.PI, 0, Math.PI * 2);
        ctxC.fill();
        const bv = Math.floor(110 + rng() * 36);
        ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.14)`;
        ctxB.beginPath();
        ctxB.ellipse(rx, ry, rw * 0.45, rh * 0.45, rng() * Math.PI, 0, Math.PI * 2);
        ctxB.fill();
      }
      // Subtle weathered pitting & warm mineral speckles
      for (let i = 0; i < 1100; i++) {
        const px = rng() * size;
        const py = rng() * size;
        const d = rng() > 0.45;
        ctxC.fillStyle = d ? 'rgba(54,44,36,0.16)' : 'rgba(186,168,144,0.14)';
        ctxC.fillRect(px, py, 1.5, 1.5);
        ctxB.fillStyle = d ? 'rgba(90,90,90,0.18)' : 'rgba(165,165,165,0.14)';
        ctxB.fillRect(px, py, 1.5, 1.5);
      }
      // Delicate rare hairline weathering cracks
      for (let i = 0; i < 8; i++) {
        let fx = rng() * size;
        let fy = rng() * size;
        ctxC.strokeStyle = 'rgba(42,34,28,0.28)';
        ctxC.lineWidth = 0.8;
        ctxB.strokeStyle = 'rgba(55,55,55,0.42)';
        ctxB.lineWidth = 1.2;
        ctxC.beginPath(); ctxB.beginPath();
        ctxC.moveTo(fx, fy); ctxB.moveTo(fx, fy);
        for (let s = 0; s < 4; s++) {
          fx += (rng() - 0.5) * 32;
          fy += (rng() - 0.5) * 32;
          ctxC.lineTo(fx, fy); ctxB.lineTo(fx, fy);
        }
        ctxC.stroke(); ctxB.stroke();
      }
      normalStrength = 0.95;
      break;
    }

    case 'elloraBasalt': {
      // Natural stratified Deccan trap volcanic basalt for Ellora's quarry cliffs:
      // Broken geological strata blocks, subtle charcoal-taupe weathering & linear chisel fractures — ZERO circles!
      ctxC.fillStyle = '#605850';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      // Broken multi-segment volcanic trap rock layers (irregular stepped blocks, not ruler-straight stripes)
      let y = 0;
      while (y < size) {
        const bandH = 14 + Math.floor(rng() * 34);
        const shade = Math.round((rng() - 0.5) * 18);
        const warmShift = Math.round((rng() - 0.5) * 10);
        const r = Math.max(52, Math.min(138, 96 + shade + warmShift));
        const g = Math.max(48, Math.min(128, 88 + shade + Math.round(warmShift * 0.4)));
        const b = Math.max(44, Math.min(120, 80 + shade - Math.round(warmShift * 0.3)));
        ctxC.fillStyle = `rgb(${r},${g},${b})`;
        ctxC.fillRect(0, y, size, bandH);

        const bv = Math.max(74, Math.min(176, Math.round(128 + shade * 1.4)));
        ctxB.fillStyle = `rgb(${bv},${bv},${bv})`;
        ctxB.fillRect(0, y, size, bandH);

        // Broken horizontal geological bedding seam
        if (rng() > 0.42) {
          let sx = rng() * size * 0.25;
          let sy = y + (rng() - 0.5) * 4;
          const span = size * (0.45 + rng() * 0.55);
          ctxC.strokeStyle = `rgba(30,26,23,${0.12 + rng() * 0.14})`;
          ctxC.lineWidth = 1.2 + rng() * 1.6;
          ctxB.strokeStyle = 'rgba(54,54,54,0.44)';
          ctxB.lineWidth = 2.2;
          ctxC.beginPath();
          ctxB.beginPath();
          ctxC.moveTo(sx, sy);
          ctxB.moveTo(sx, sy);
          for (let seg = 1; seg <= 10; seg++) {
            sx += span / 10;
            sy += (rng() - 0.5) * 6;
            ctxC.lineTo(sx, sy);
            ctxB.lineTo(sx, sy);
          }
          ctxC.stroke();
          ctxB.stroke();
        }
        y += bandH;
      }

      // Vertical hand-chiseled quarry fractures & cooling joints
      for (let i = 0; i < 72; i++) {
        let fx = rng() * size;
        const fy = rng() * size * 0.72;
        const fh = 32 + rng() * 130;
        const isDark = rng() > 0.35;
        ctxC.strokeStyle = isDark ? `rgba(34,30,27,${0.14 + rng() * 0.12})` : 'rgba(132,122,110,0.10)';
        ctxC.lineWidth = 1.1 + rng() * 1.8;
        ctxB.strokeStyle = isDark ? 'rgba(66,66,66,0.34)' : 'rgba(162,162,162,0.22)';
        ctxB.lineWidth = 1.8;
        ctxC.beginPath();
        ctxB.beginPath();
        ctxC.moveTo(fx, fy);
        ctxB.moveTo(fx, fy);
        for (let s = 1; s <= 5; s++) {
          fx += (rng() - 0.5) * 9;
          const ny = fy + (fh * s) / 5;
          ctxC.lineTo(fx, ny);
          ctxB.lineTo(fx, ny);
        }
        ctxC.stroke();
        ctxB.stroke();
      }

      // Fine crystalline basalt speckle
      for (let i = 0; i < 2800; i++) {
        const l = rng() > 0.48 ? 124 + rng() * 28 : 54 + rng() * 24;
        ctxC.fillStyle = `rgba(${l | 0},${(l - 4) | 0},${(l - 7) | 0},0.16)`;
        ctxC.fillRect(rng() * size, rng() * size, 1.5, 1.5);
        ctxB.fillStyle = rng() > 0.5 ? 'rgba(154,154,154,0.14)' : 'rgba(98,98,98,0.14)';
        ctxB.fillRect(rng() * size, rng() * size, 1.5, 1.5);
      }
      normalStrength = 1.45;
      break;
    }

    case 'elloraCarved': {
      // Isotropic hand-dressed grey-brown Deccan basalt stone — ZERO horizontal stripes and ZERO circles!
      ctxC.fillStyle = '#847a70';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      // Subtle blotched rectangular mineral tone variation (broken patches, never full-width lines)
      for (let i = 0; i < 160; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 18 + rng() * 54;
        const rh = 16 + rng() * 44;
        ctxC.fillStyle = rng() > 0.5 ? 'rgba(154,143,130,0.08)' : 'rgba(66,59,52,0.08)';
        ctxC.fillRect(rx, ry, rw, rh);
        const bv = rng() > 0.5 ? 138 : 118;
        ctxB.fillStyle = `rgba(${bv},${bv},${bv},0.08)`;
        ctxB.fillRect(rx, ry, rw, rh);
      }

      // Fine diagonal & cross-hatched mason chisel dressing marks
      for (let i = 0; i < 820; i++) {
        const cx = rng() * size;
        const cy = rng() * size;
        const ang = 0.25 + (rng() - 0.5) * 0.4;
        const len = 4 + rng() * 8;
        ctxC.strokeStyle = rng() > 0.5 ? 'rgba(46,40,34,0.11)' : 'rgba(168,156,142,0.09)';
        ctxC.lineWidth = 0.9;
        ctxC.beginPath();
        ctxC.moveTo(cx, cy);
        ctxC.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctxC.stroke();
        ctxB.strokeStyle = rng() > 0.5 ? 'rgba(98,98,98,0.15)' : 'rgba(156,156,156,0.14)';
        ctxB.lineWidth = 1.0;
        ctxB.beginPath();
        ctxB.moveTo(cx, cy);
        ctxB.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        ctxB.stroke();
      }

      // Fine weathered crystalline stone speckle
      for (let i = 0; i < 2400; i++) {
        const l = rng() > 0.5 ? 156 + rng() * 26 : 74 + rng() * 24;
        ctxC.fillStyle = `rgba(${l | 0},${(l - 5) | 0},${(l - 10) | 0},0.13)`;
        ctxC.fillRect(rng() * size, rng() * size, 1.5, 1.5);
      }
      normalStrength = 0.75;
      break;
    }

    case 'elloraSculpt': {
      // Smooth fine-grained carved basalt for statues, Nandi & elephants — ZERO stripes, ZERO circles!
      ctxC.fillStyle = '#92877b';
      ctxC.fillRect(0, 0, size, size);
      ctxB.fillStyle = '#808080';
      ctxB.fillRect(0, 0, size, size);

      for (let i = 0; i < 120; i++) {
        const rx = rng() * size;
        const ry = rng() * size;
        const rw = 16 + rng() * 48;
        const rh = 16 + rng() * 48;
        ctxC.fillStyle = rng() > 0.5 ? 'rgba(170,158,144,0.07)' : 'rgba(76,68,60,0.07)';
        ctxC.fillRect(rx, ry, rw, rh);
      }

      for (let i = 0; i < 2200; i++) {
        const px = rng() * size;
        const py = rng() * size;
        const d = rng() > 0.48;
        ctxC.fillStyle = d ? 'rgba(68,60,52,0.12)' : 'rgba(188,176,162,0.12)';
        ctxC.fillRect(px, py, 1.5, 1.5);
        ctxB.fillStyle = d ? 'rgba(106,106,106,0.12)' : 'rgba(148,148,148,0.12)';
        ctxB.fillRect(px, py, 1.5, 1.5);
      }
      normalStrength = 0.52;
      break;
    }
  }

  const cNorm = createNormalCanvasFromHeight(cBump, normalStrength);
  const repeat: [number, number] = [1, 1];
  return {
    map: finalizeTexture(cColor, true, repeat, true),
    bumpMap: finalizeTexture(cBump, false, repeat, true),
    normalMap: finalizeTexture(cNorm, false, repeat, true),
  };
}

export function getProceduralTexturePair(key: TextureKey): TexturePair | null {
  if (typeof document === 'undefined') return null;
  const hit = cache.get(key);
  if (hit) return hit;
  const created = buildTexturePair(key);
  cache.set(key, created);
  return created;
}

export function applyTextureAnisotropy(maxAnisotropy: number): void {
  currentMaxAnisotropy = Math.max(1, Math.min(8, maxAnisotropy || 1));
  cache.forEach(({ map, bumpMap, normalMap }) => {
    map.anisotropy = currentMaxAnisotropy;
    bumpMap.anisotropy = currentMaxAnisotropy;
    normalMap.anisotropy = currentMaxAnisotropy;
  });
}

/** Soft radial shadow sprite painted beneath monuments for crisp grounding contact. */
export function getContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (contactShadowTex) return contactShadowTex;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, 'rgba(0,0,0,0.56)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.userData.sharedTexture = true;
  tex.needsUpdate = true;
  contactShadowTex = tex;
  return tex;
}

/** Yield back to the browser event loop / paint pipeline between heavy procedural steps. */
export function yieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function' && typeof document !== 'undefined' && !document.hidden) {
      requestAnimationFrame(() => setTimeout(resolve, 0));
    } else {
      setTimeout(resolve, 0);
    }
  });
}

export function hasCachedTexturePair(key: TextureKey): boolean {
  return cache.has(key);
}

/**
 * Cooperatively pre-build uncached procedural PBR textures one-per-yield so
 * opening a rich monument never freezes the main thread in one burst.
 */
export async function prewarmTexturesAsync(
  keys: TextureKey[],
  onStep?: (completed: number, total: number, key: TextureKey) => void,
  isCancelled?: () => boolean
): Promise<void> {
  if (typeof document === 'undefined' || keys.length === 0) return;
  const uncached: TextureKey[] = [];
  const seen = new Set<TextureKey>();
  for (const k of keys) {
    if (!seen.has(k) && !cache.has(k)) {
      seen.add(k);
      uncached.push(k);
    }
  }
  if (uncached.length === 0) return;

  for (let i = 0; i < uncached.length; i++) {
    if (isCancelled?.()) return;
    const key = uncached[i];
    onStep?.(i, uncached.length, key);
    await yieldToMain();
    if (isCancelled?.()) return;
    getProceduralTexturePair(key);
  }
  onStep?.(uncached.length, uncached.length, uncached[uncached.length - 1]);
}

