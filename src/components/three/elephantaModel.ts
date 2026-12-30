import * as THREE from 'three';
import { batchGroupMeshesByMaterial, makeMat } from './helpers.ts';
import { yieldToMain } from './textures.ts';

/**
 * Historically informed 3D archaeological reconstruction of Elephanta Caves
 * (Gharapuri Island, Mumbai, Maharashtra, India — UNESCO #244).
 *
 * Refinement Pass — Architecture, Natural Stone & Organic Sculpture:
 * - Natural volcanic basalt textures (`elephantaBasalt`, `elephantaCarved`,
 *   `elephantaSculpt`) completely replace repeating circular wall/column motifs.
 * - Contoured Gharapuri basalt headland sloping organically on East/West/South
 *   flanks (eliminating flat rectangular roof-slab silhouette), with stratified
 *   excavated rock cliff brow & rugged rock cheek-walls framing Cave 1.
 * - Historically informed Elephanta 6th-century monolithic pillars: heavy square
 *   lower shaft, chamfered octagonal transition collar, true 16-flute vertex-carved
 *   drum, lathed ribbed cushion (amalaka) capital & roll-bracket potika joining
 *   continuous monolithic ceiling beams.
 * - Monumental integrated Trimurti Sadashiva sculpted via LatheGeometry torso/crowns
 *   and TubeGeometry draped necklaces, sacred thread, brows & bent forearms.
 * - Coherent classical high-relief anatomy kit (`LatheGeometry` torsos &
 *   `TubeGeometry` bent limbs — zero mannequin sticks or flat fez hats) across
 *   Nataraja, Ardhanarishvara, Gangadhara, Yogishvara, Ravananugraha,
 *   Kalyanasundara, Andhakasuravadha, Umamaheshvara & all Dvarapala guardians.
 */

export interface ElephantaLightSpec {
  position: [number, number, number];
  color: number;
  intensity: number;
  distance: number;
}

export interface ElephantaPresetSpec {
  position: [number, number, number];
  target: [number, number, number];
}

// ---------- Single Source of Truth Architectural Constants ----------
const FLOOR_Y = 1.6;
const HALL_W = 18.0; // X: -9.0 .. +9.0
const HALL_FRONT_Z = 2.6; // North entrance facade
const HALL_BACK_Z = -13.4; // South rear wall (Trimurti!)
const HALL_DEPTH = HALL_FRONT_Z - HALL_BACK_Z; // 16.0
const HALL_H = 4.65;
const SHRINE_X = -3.8; // Authentic West-of-center Sarvatobhadra shrine (clear Trimurti sightline)
const SHRINE_Z = -4.2;

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash3(ix: number, iy: number, iz: number): number {
  let n = (ix * 374761393 + iy * 668265263 + iz * 2147483647) | 0;
  n = (n ^ (n >> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

function valueNoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);
  const fz = smoothstep(z - iz);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return (
    l(
      l(
        l(hash3(ix, iy, iz), hash3(ix + 1, iy, iz), fx),
        l(hash3(ix, iy + 1, iz), hash3(ix + 1, iy + 1, iz), fx),
        fy
      ),
      l(
        l(hash3(ix, iy, iz + 1), hash3(ix + 1, iy, iz + 1), fx),
        l(hash3(ix, iy + 1, iz + 1), hash3(ix + 1, iy + 1, iz + 1), fx),
        fy
      ),
      fz
    ) *
      2 -
    1
  );
}

function fbm3(x: number, y: number, z: number, octaves = 3): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise3(x * freq, y * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.08;
  }
  return sum / norm;
}

/** Ground height function (single source of truth for seating boulders, stairs & flora). */
function islandHeight(x: number, z: number): number {
  const nx = x / 22.5;
  const nz = (z + 2.5) / 18.0;
  const radial = Math.hypot(nx, nz);

  let h = 0.45 + Math.max(0, 1 - radial) * 1.15;
  if (z > 9.5) {
    h = Math.max(0.08, h - smoothstep((z - 9.5) / 5.5) * 1.05);
  }
  const noise = fbm3(x * 0.14 + 1.3, 0.5, z * 0.14 - 0.8, 3) * 0.62;
  h += noise;

  const inCaveCutout =
    x > -9.2 && x < 9.2 && z > HALL_BACK_Z - 0.2 && z < HALL_FRONT_Z + 3.2;
  const inEastCourt = x >= 8.5 && x < 14.0 && z > -7.2 && z < 4.5;
  const inWestCourt = x <= -8.5 && x > -14.8 && z > -6.8 && z < 4.0;
  const inCave2Cut = x > 13.0 && x < 18.2 && z > -2.5 && z < 3.6;
  const inFrontPath = Math.abs(x) < 4.6 && z >= HALL_FRONT_Z && z < 11.2;

  if (inCaveCutout || inEastCourt || inWestCourt || inCave2Cut || inFrontPath) {
    return Math.min(
      FLOOR_Y - 0.18,
      Math.max(0.18, inFrontPath ? 1.48 - Math.max(0, z - 5.2) * 0.22 : FLOOR_Y - 0.28)
    );
  }

  const rimFade = smoothstep((radial - 0.78) / 0.32);
  h = h * (1 - rimFade * 0.92) + 0.04 * rimFade;
  return Math.max(0.02, h);
}

// ---------- Camera Presets & Subtle Archaeological Interior Lighting ----------
export function getElephantaPresets(
  offset: THREE.Vector3 = new THREE.Vector3()
): Record<string, ElephantaPresetSpec> {
  const s = (p: [number, number, number]): [number, number, number] => [
    p[0] + offset.x,
    p[1] + offset.y,
    p[2] + offset.z,
  ];

  return {
    front: {
      position: s([0.4, 9.6, 30.8]),
      target: s([0.0, 3.8, -2.5]),
    },
    iso: {
      position: s([23.8, 16.0, 26.2]),
      target: s([0.0, 3.4, -3.2]),
    },
    side: {
      position: s([31.5, 9.8, 5.2]),
      target: s([1.0, 3.5, -3.6]),
    },
    rear: {
      position: s([-6.5, 15.2, -34.2]),
      target: s([0.0, 4.4, -4.5]),
    },
    cave1: {
      position: s([0.5, FLOOR_Y + 2.35, 10.6]),
      target: s([0.0, FLOOR_Y + 2.08, -2.0]),
    },
    mandapa: {
      position: s([1.6, FLOOR_Y + 2.05, 1.55]),
      target: s([-0.4, FLOOR_Y + 1.98, -10.8]),
    },
    trimurti: {
      // Full frontal monumental view framing all 3 faces, tall crown, broad shoulders, forearms & plinth
      position: s([0.0, FLOOR_Y + 2.38, -7.15]),
      target: s([0.0, FLOOR_Y + 2.32, HALL_BACK_Z + 0.56]),
    },
    'trimurti-detail': {
      // Close inspection view framing Tatpurusha face, flanking Aghora/Vamadeva profiles & full jata-mukuta
      position: s([0.0, FLOOR_Y + 2.98, -9.55]),
      target: s([0.0, FLOOR_Y + 2.96, HALL_BACK_Z + 0.78]),
    },
    lingam: {
      position: s([1.45, FLOOR_Y + 1.85, SHRINE_Z]),
      target: s([SHRINE_X, FLOOR_Y + 1.38, SHRINE_Z]),
    },
    umamaheshvara: {
      // Unobstructed close-up framing the full Umamaheshvara (Shiva-Parvati on Kailasa) relief behind the Lingam
      position: s([-5.12, FLOOR_Y + 1.48, -4.58]),
      target: s([-8.68, FLOOR_Y + 1.38, -4.60]),
    },
    sculptures: {
      // Unobstructed shot down the wide East outer aisle framing Kalyanasundara & Ravananugraha
      position: s([7.25, FLOOR_Y + 1.96, -2.05]),
      target: s([8.65, FLOOR_Y + 1.88, -7.8]),
    },
  };
}

export function getElephantaInteriorLights(
  offset: THREE.Vector3 = new THREE.Vector3()
): ElephantaLightSpec[] {
  const s = (p: [number, number, number]): [number, number, number] => [
    p[0] + offset.x,
    p[1] + offset.y,
    p[2] + offset.z,
  ];
  return [
    // Soft cool-warm North entrance daylight filtering naturally into the excavated hall
    { position: s([0, FLOOR_Y + 3.4, 2.0]), color: 0xf2e4d0, intensity: 7.4, distance: 16.5 },
    { position: s([-4.2, FLOOR_Y + 2.8, 1.8]), color: 0xd8d6d0, intensity: 3.8, distance: 11.5 },
    { position: s([4.2, FLOOR_Y + 2.8, 1.8]), color: 0xd8d6d0, intensity: 3.8, distance: 11.5 },
    // Soft directional grazing light from upper-right revealing Maheshmurti brow, nose & lip planes
    { position: s([1.55, FLOOR_Y + 3.35, -9.85]), color: 0xffe0b8, intensity: 11.2, distance: 11.8 },
    // Gentle cool stone bounce fill on left to keep Aghora profile legible without flattening relief
    { position: s([-2.15, FLOOR_Y + 2.6, -10.25]), color: 0xc4ceda, intensity: 4.9, distance: 10.2 },
    // Subtle low warm uplight catching underside of chin, layered hara beads & hands
    { position: s([0.0, FLOOR_Y + 1.15, -10.05]), color: 0xe6caa8, intensity: 3.5, distance: 7.2 },
    // Grazing side lights across Ardhanarishvara & Gangadhara (preventing dead-black rear corners)
    { position: s([5.35, FLOOR_Y + 2.68, -10.4]), color: 0xfbe0be, intensity: 8.2, distance: 10.0 },
    { position: s([-5.35, FLOOR_Y + 2.68, -10.4]), color: 0xfbe0be, intensity: 8.2, distance: 10.0 },
    // Sacred Lingam sanctuary subtle warm interior lighting + gentle diagonal fill for Yoni/Somasutra & portals
    { position: s([SHRINE_X + 0.85, FLOOR_Y + 2.25, SHRINE_Z + 0.45]), color: 0xffd49e, intensity: 8.6, distance: 8.8 },
    { position: s([SHRINE_X - 0.72, FLOOR_Y + 1.88, SHRINE_Z - 0.55]), color: 0xe6c8a8, intensity: 4.3, distance: 6.8 },
    { position: s([SHRINE_X + 2.35, FLOOR_Y + 2.45, SHRINE_Z + 1.4]), color: 0xfde0be, intensity: 5.4, distance: 8.5 },
    { position: s([SHRINE_X - 2.2, FLOOR_Y + 2.45, SHRINE_Z + 1.6]), color: 0xcfd4da, intensity: 4.4, distance: 8.2 },
    // Side gallery raking lights (Ravananugraha, Kalyanasundara, Andhakasuravadha, Umamaheshvara)
    { position: s([6.1, FLOOR_Y + 2.75, -8.5]), color: 0xfbe0c0, intensity: 8.2, distance: 9.8 },
    { position: s([6.1, FLOOR_Y + 2.65, -3.7]), color: 0xfbe0c0, intensity: 8.0, distance: 9.4 },
    { position: s([-6.1, FLOOR_Y + 2.75, -8.7]), color: 0xfbe0c0, intensity: 8.4, distance: 10.0 },
    { position: s([-6.55, FLOOR_Y + 2.68, -3.95]), color: 0xfbe0c0, intensity: 9.0, distance: 8.8 },
    { position: s([-6.65, FLOOR_Y + 1.48, -5.35]), color: 0xc2cbd6, intensity: 3.8, distance: 6.8 },
    // Inner North wall Nataraja & Yogishvara
    { position: s([-5.35, FLOOR_Y + 2.65, -0.35]), color: 0xfbe0c2, intensity: 8.0, distance: 8.6 },
    { position: s([5.35, FLOOR_Y + 2.65, -0.35]), color: 0xfbe0c2, intensity: 8.0, distance: 8.6 },
    // Balanced indirect rock-bounce fills illuminating excavated ceiling, side passages & pillar drums
    { position: s([1.85, FLOOR_Y + 3.15, -3.4]), color: 0xf2dfc6, intensity: 9.2, distance: 17.5 },
    { position: s([-1.4, FLOOR_Y + 2.95, -7.2]), color: 0xdcd4c6, intensity: 7.4, distance: 15.0 },
    { position: s([7.1, FLOOR_Y + 2.55, -2.4]), color: 0xd8cfc2, intensity: 6.2, distance: 11.5 },
    { position: s([-7.1, FLOOR_Y + 2.55, -2.4]), color: 0xd8cfc2, intensity: 6.2, distance: 11.5 },
    { position: s([0.0, FLOOR_Y + 2.85, -5.6]), color: 0xe6d6c2, intensity: 6.4, distance: 16.0 },
    { position: s([5.8, FLOOR_Y + 3.15, -6.2]), color: 0xe0d2bf, intensity: 5.8, distance: 12.0 },
    { position: s([-5.8, FLOOR_Y + 3.15, -6.2]), color: 0xe0d2bf, intensity: 5.4, distance: 12.0 },
  ];
}

// ---------- Shared Materials ----------
interface ElephantaMats {
  basaltCliff: THREE.MeshStandardMaterial; // vertexColors: true (terrain + rock lobes/massif ONLY)
  wallStone: THREE.MeshStandardMaterial; // natural weathered basalt for walls (no circles, no vertexColors)
  basaltDark: THREE.MeshStandardMaterial; // dark damp volcanic rock (lintels, ceiling, deep shadows)
  reliefBack: THREE.MeshStandardMaterial; // recessed rough-chiseled niche backing
  carved: THREE.MeshStandardMaterial; // dressed monolithic rock-cut stone (pillars, shrine, jambs)
  sculpt: THREE.MeshStandardMaterial; // smooth hand-rubbed sculptural stone
  sculptAccent: THREE.MeshStandardMaterial; // subtle lighter warm patina for crowns, drapery & ornaments
  trimurtiBasalt: THREE.MeshStandardMaterial; // weathered monolithic basalt with vertex AO for Maheshmurti
  pillarBasalt: THREE.MeshStandardMaterial; // vertex-colored weathered basalt for carved mandapa pillars
  wallBasalt: THREE.MeshStandardMaterial; // vertex-colored matte excavated Deccan basalt for interior walls
  ceilingBasalt: THREE.MeshStandardMaterial; // vertex-colored dark damp volcanic basalt for excavated ceiling
  floorBasalt: THREE.MeshStandardMaterial; // vertex-colored worn monolithic basalt hall floor
  floorStone: THREE.MeshStandardMaterial; // worn basalt floor slabs
  cavity: THREE.MeshStandardMaterial;
  lingamStone: THREE.MeshStandardMaterial; // dark polished non-metallic basalt
  lingamHeroStone: THREE.MeshStandardMaterial; // vertex-colored dark polished basalt for Cave 1 hero Lingam
  shrineBasalt: THREE.MeshStandardMaterial; // dark weathered volcanic basalt for shrine architecture
  shrineSculpt: THREE.MeshStandardMaterial; // vertex-colored weathered basalt for Yoni Peetha & shrine Dvarapalas
  lampAmber: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
}

// ---------- Smooth Indexed Surface Builder ----------
class SmoothMeshBuilder {
  pos: number[] = [];
  col: number[] = [];
  uv: number[] = [];
  idx: number[] = [];

  addVertex(p: THREE.Vector3, c: THREE.Color, u: number, v: number): number {
    const id = this.pos.length / 3;
    this.pos.push(p.x, p.y, p.z);
    this.col.push(c.r, c.g, c.b);
    this.uv.push(u, v);
    return id;
  }

  pushQuad(a: number, b: number, c: number, d: number) {
    this.idx.push(a, b, c, a, c, d);
  }

  build(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(this.idx);
    geo.computeVertexNormals();
    return geo;
  }
}

/**
 * Natural contoured Gharapuri Island basalt hill massif enclosing Cave 1:
 * Slopes organically down on East, West, and South flanks into rocky lobes
 * (zero flat rectangular box roof!), while presenting a stratified excavated
 * cliff cut facing North (+Z).
 */
function buildIslandTerrainAndCliff(mats: ElephantaMats): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'elephanta-island-terrain';

  // 1. Coastal rocky ground terrain mesh
  const cols = 60;
  const rows = 46;
  const minX = -24.5;
  const maxX = 24.5;
  const minZ = -19.5;
  const maxZ = 15.8;
  const mb = new SmoothMeshBuilder();
  const cDryRock = new THREE.Color(0x524940);
  const cMoss = new THREE.Color(0x465137);
  const cWetShore = new THREE.Color(0x353331);
  const cPath = new THREE.Color(0x6d6154);

  const gridIdx: number[][] = [];
  const tColScratch = new THREE.Color();
  for (let r = 0; r <= rows; r++) {
    const rowArr: number[] = [];
    const tz = r / rows;
    const z = minZ + tz * (maxZ - minZ);
    for (let c = 0; c <= cols; c++) {
      const tx = c / cols;
      const x = minX + tx * (maxX - minX);
      const y = islandHeight(x, z);
      const n = fbm3(x * 0.22, 0.3, z * 0.22, 2);
      tColScratch.copy(cDryRock);
      if (y < 0.35) {
        tColScratch.lerp(cWetShore, 0.72);
      } else if (Math.abs(x) < 4.5 && z >= HALL_FRONT_Z && z < 11.8) {
        tColScratch.lerp(cPath, 0.58);
      } else if (n > 0.06 && y > 0.6) {
        tColScratch.lerp(cMoss, Math.min(0.65, (n - 0.06) * 1.45));
      }
      tColScratch.multiplyScalar(0.86 + n * 0.18);
      rowArr.push(mb.addVertex(new THREE.Vector3(x, y, z), tColScratch, tx * 8, tz * 6));
    }
    gridIdx.push(rowArr);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      mb.pushQuad(gridIdx[r][c], gridIdx[r + 1][c], gridIdx[r + 1][c + 1], gridIdx[r][c + 1]);
    }
  }
  const terrainMesh = new THREE.Mesh(mb.build(), mats.basaltCliff);
  terrainMesh.receiveShadow = true;
  terrainMesh.userData.skipAutoUV = true;
  grp.add(terrainMesh);

  // 2. Arabian Sea coastal inlet band at front (+Z)
  const wCols = 42;
  const wRows = 12;
  const wb = new SmoothMeshBuilder();
  const cDeep = new THREE.Color(0x1d4859);
  const cShallow = new THREE.Color(0x3a6f7c);
  const wGrid: number[][] = [];
  for (let r = 0; r <= wRows; r++) {
    const arr: number[] = [];
    const tz = r / wRows;
    for (let c = 0; c <= wCols; c++) {
      const tx = c / wCols;
      const x = -24.0 + tx * 48.0;
      const waveOff = Math.sin(tx * Math.PI * 3.1 + 0.6) * 0.65;
      const z = 11.4 + tz * 4.4 + waveOff * (1 - tz * 0.5);
      tColScratch.copy(cShallow).lerp(cDeep, tz);
      arr.push(wb.addVertex(new THREE.Vector3(x, 0.28, z), tColScratch, tx * 6, tz * 2));
    }
    wGrid.push(arr);
  }
  for (let r = 0; r < wRows; r++) {
    for (let c = 0; c < wCols; c++) {
      wb.pushQuad(wGrid[r][c], wGrid[r + 1][c], wGrid[r + 1][c + 1], wGrid[r][c + 1]);
    }
  }
  const seaMesh = new THREE.Mesh(wb.build(), mats.water);
  seaMesh.receiveShadow = true;
  seaMesh.userData.skipAutoUV = true;
  grp.add(seaMesh);

  // 3. Organic layered volcanic basalt rock lobes
  const massifMat = mats.basaltCliff;
  const addRockLobe = (
    cx: number,
    cy: number,
    cz: number,
    rx: number,
    ry: number,
    rz: number,
    seed: number,
    detail = 2,
    mossBias = 0.72
  ) => {
    const geo = new THREE.IcosahedronGeometry(1, detail);
    const pa = geo.attributes.position;
    const colsArr = new Float32Array(pa.count * 3);
    const cBase = new THREE.Color(0x50463e);
    const cStrata = new THREE.Color(0x3f3730);
    const cDark = new THREE.Color(0x2f2924);
    const cLichen = new THREE.Color(0x475438);
    const tmp = new THREE.Color();

    for (let i = 0; i < pa.count; i++) {
      const vx = pa.getX(i);
      const vy = pa.getY(i);
      const vz = pa.getZ(i);
      const n1 = fbm3(vx * 1.9 + seed, vy * 2.8, vz * 1.9 - seed * 0.7, 3);
      const ridge = 0.84 + n1 * 0.26;
      // Natural stratified Deccan volcanic ledges
      const strata = Math.sin(vy * 13.0 + seed * 1.7) * 0.055;
      let px = vx * rx * (ridge + strata);
      let py = vy * ry * (vy < 0 ? 0.94 : ridge * 0.96);
      let pz = vz * rz * (ridge + strata);
      if (cy + py < 0.02) py = 0.02 - cy;
      pa.setXYZ(i, px, py, pz);

      const worldY = cy + py;
      tmp.copy(cBase);
      if (strata < -0.01) tmp.lerp(cStrata, 0.55);
      if (worldY < FLOOR_Y + 1.2) tmp.lerp(cDark, 0.34);
      if (vy > 0.42 && worldY > FLOOR_Y + HALL_H - 0.8) {
        tmp.lerp(cLichen, smoothstep((vy - 0.42) / 0.4) * mossBias);
      }
      const shade = 0.84 + n1 * 0.22;
      colsArr[i * 3] = tmp.r * shade;
      colsArr[i * 3 + 1] = tmp.g * shade;
      colsArr[i * 3 + 2] = tmp.b * shade;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colsArr, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, massifMat);
    mesh.position.set(cx, cy, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.skipAutoUV = true;
    grp.add(mesh);
  };

  // Solid rear basalt hill wall (safely behind HALL_BACK_Z - 0.6 so zero rock slices into relief panels)
  addRockLobe(0.0, 5.4, -18.8, 13.2, 6.4, 4.1, 1.2, 3, 0.78);
  addRockLobe(-9.4, 5.0, -18.2, 8.4, 5.9, 3.8, 2.7, 2, 0.72);
  addRockLobe(9.6, 5.1, -18.2, 8.6, 6.0, 3.8, 3.8, 2, 0.72);
  addRockLobe(-4.8, 2.5, -17.6, 6.4, 3.6, 2.9, 4.3, 2, 0.45);
  addRockLobe(5.0, 2.5, -17.6, 6.4, 3.6, 2.9, 4.9, 2, 0.45);

  // Contoured volcanic hillside cap — slopes naturally DOWN on sides & rear (NO boxy slab, NO pinched front corners!)
  // Underside strictly >= FLOOR_Y + HALL_H + 0.34 above the Cave 1 chamber!
  const browGeo = new THREE.BoxGeometry(27.0, 3.8, 22.8, 24, 5, 18);
  const bPos = browGeo.attributes.position;
  const bCols = new Float32Array(bPos.count * 3);
  const cRockTop = new THREE.Color(0x495638);
  const cRockMid = new THREE.Color(0x4f453d);
  const cRockDark = new THREE.Color(0x312b26);
  const tCol = new THREE.Color();
  for (let i = 0; i < bPos.count; i++) {
    let vx = bPos.getX(i);
    let vy = bPos.getY(i);
    let vz = bPos.getZ(i);
    const nx = Math.abs(vx) / 13.5; // 0 center .. 1 outer edge
    const nz = (vz + 11.4) / 22.8; // 0 rear (-Z) .. 1 front cliff face (+Z)
    const n = fbm3(vx * 0.22 + 2.1, vy * 0.35, vz * 0.22 - 1.4, 3);
    const strataStep = Math.sin(vy * 3.2 + vx * 0.14) * 0.16;

    // Gentle rounded plan silhouette (avoid sharp corner creases!)
    const cornerRound = Math.max(0, Math.hypot(nx, Math.max(0, nz - 0.15) * 1.05) - 0.96);
    if (cornerRound > 0) {
      const pull = 1 - Math.min(0.22, cornerRound * 0.42);
      vx *= pull;
      if (vz > 0) vz *= pull;
    }

    if (vy > 0) {
      // Smooth volcanic dome rising behind Cave 1 and sloping softly to flanks & brow
      const sideRoll = Math.pow(Math.max(0, 1 - nx * nx * 0.88), 0.78);
      const ridgeH = (1.85 + (1 - nz) * 2.7) * sideRoll;
      const frontSlope = Math.pow(Math.max(0, (nz - 0.65) / 0.35), 1.4) * 1.45;
      const topLift = Math.max(0.25, 1.9 + ridgeH + n * 0.88 - frontSlope - cornerRound * 2.2);
      vy = Math.max(0.42, (vy / 1.9) * topLift);
    } else {
      // Keep underside safely above Cave 1 ceiling and never cross top edge!
      if (vz > 7.6) {
        vy = Math.min(-0.95, vy - (0.08 + Math.abs(n) * 0.32) * (1 - nx * 0.5));
        vz += n * 0.45;
      } else if (nx > 0.76) {
        vy = Math.max(-2.6, vy - (nx - 0.76) * 2.8);
      } else {
        vy = Math.max(-1.82, vy);
      }
    }

    // Gentle stratified quarry irregularity along exposed cliff edges
    if (nz > 0.76) vz += n * 0.48 + strataStep * 0.7;
    if (nx > 0.76) vx += Math.sign(vx) * (n * 0.55 + strataStep * 0.6);
    if (nz < 0.16) vz -= Math.abs(n) * 0.65;

    bPos.setXYZ(i, vx, vy, vz);

    const isTop = vy > 0.55;
    tCol.copy(isTop ? cRockTop : vz > 7.8 ? cRockDark : cRockMid);
    if (isTop && (n < 0.02 || nx > 0.8)) tCol.lerp(cRockMid, 0.58);
    if (strataStep < -0.04) tCol.lerp(cRockDark, 0.28);
    tCol.multiplyScalar(0.84 + n * 0.22);
    bCols[i * 3] = tCol.r;
    bCols[i * 3 + 1] = tCol.g;
    bCols[i * 3 + 2] = tCol.b;
  }
  browGeo.setAttribute('color', new THREE.BufferAttribute(bCols, 3));
  browGeo.computeVertexNormals();
  const browMesh = new THREE.Mesh(browGeo, massifMat);
  browMesh.position.set(0.1, FLOOR_Y + HALL_H + 2.15, -6.1);
  browMesh.castShadow = true;
  browMesh.receiveShadow = true;
  browMesh.userData.skipAutoUV = true;
  grp.add(browMesh);

  // Additional organic volcanic rock shoulders wrapping the hillside down smoothly
  // (positioned cleanly outside |x| > 9.4 so Cave 1 side walls & panels remain 100% unobstructed)
  addRockLobe(-13.2, 6.4, -5.8, 3.6, 3.8, 7.6, 17.1, 2, 0.75);
  addRockLobe(13.4, 6.5, -6.0, 3.7, 3.9, 7.4, 18.2, 2, 0.75);
  addRockLobe(-1.2, 9.6, -12.6, 9.8, 2.5, 5.2, 19.4, 2, 0.85);

  // Craggy natural cliff buttresses framing Cave 1 excavated portal & cheek-walls
  // (safely outside |x| > 9.4 so interior relief walls stay 100% clear)
  addRockLobe(-11.0, 3.8, 2.2, 2.8, 4.6, 3.0, 5.1, 2, 0.35);
  addRockLobe(-14.2, 4.3, -3.5, 4.0, 5.2, 5.8, 6.4, 2, 0.5);
  addRockLobe(-15.9, 4.4, -11.0, 5.4, 5.9, 5.2, 7.2, 2, 0.65);
  addRockLobe(-12.4, 2.0, 5.4, 2.9, 2.4, 2.5, 8.1, 2, 0.3);

  // Irregular stratified rock brow shelves tucked seamlessly into the overhanging cliff cut
  addRockLobe(-8.8, 7.25, 2.3, 2.6, 1.15, 1.75, 13.1, 2, 0.45);
  addRockLobe(-5.4, 7.28, 2.6, 2.4, 0.95, 1.6, 13.7, 2, 0.4);
  addRockLobe(-1.8, 7.36, 2.55, 2.9, 1.08, 1.65, 14.2, 2, 0.5);
  addRockLobe(2.4, 7.26, 2.6, 2.5, 0.95, 1.55, 14.8, 2, 0.4);
  addRockLobe(5.6, 7.32, 2.45, 2.8, 1.1, 1.7, 15.3, 2, 0.45);
  addRockLobe(8.8, 7.22, 2.25, 2.5, 1.08, 1.75, 15.9, 2, 0.45);

  // Sculpted natural basalt cheek-rock masses encroaching slightly onto front wing outer edges
  // so Cave 1 clearly reads as carved INTO living rock (not a drywall box!)
  addRockLobe(-8.2, 3.6, 3.15, 1.9, 2.85, 0.88, 21.3, 2, 0.15);
  addRockLobe(8.2, 3.6, 3.15, 1.9, 2.85, 0.88, 22.1, 2, 0.15);

  addRockLobe(11.0, 3.8, 2.2, 2.8, 4.6, 3.0, 9.4, 2, 0.35);
  addRockLobe(16.2, 5.0, -8.4, 5.6, 5.9, 5.6, 10.6, 2, 0.6);
  addRockLobe(19.0, 3.8, -2.5, 4.0, 4.6, 5.0, 11.3, 2, 0.5);
  addRockLobe(13.8, 1.9, 5.8, 2.5, 2.0, 2.2, 12.1, 2, 0.3);

  // 4. Forecourt basalt rock-cut terrace & broad approach steps
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.36, 4.8), mats.floorStone);
  terrace.position.set(0, FLOOR_Y - 0.18, HALL_FRONT_Z + 2.2);
  terrace.receiveShadow = true;
  grp.add(terrace);

  const stepCount = 9;
  for (let i = 0; i < stepCount; i++) {
    const sy = FLOOR_Y - 0.14 - i * 0.145;
    const sz = HALL_FRONT_Z + 4.72 + i * 0.44;
    const sw = 5.4 + (i === stepCount - 1 ? 0.4 : 0);
    const step = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.18, 0.48), mats.floorStone);
    step.position.set(0, sy, sz);
    step.receiveShadow = true;
    grp.add(step);
  }
  [-3.05, 3.05].forEach((sx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 4.2), mats.basaltDark);
    cheek.position.set(sx, FLOOR_Y - 0.62, HALL_FRONT_Z + 6.45);
    cheek.rotation.x = 0.29;
    cheek.castShadow = true;
    grp.add(cheek);
  });

  const walkSegs = 8;
  for (let i = 0; i < walkSegs; i++) {
    const wz = 9.0 + i * 0.42;
    const wx = Math.sin(i * 0.42) * 0.35;
    const wy = islandHeight(wx, wz) + 0.05;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.6 + (i % 2) * 0.35, 0.12, 0.44), mats.floorStone);
    slab.position.set(wx, Math.max(0.28, wy), wz);
    slab.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.05;
    slab.receiveShadow = true;
    grp.add(slab);
  }

  return grp;
}

// ---------- Authentic 6th-Century Elephanta Monolithic Pillar ----------
/** Paint natural weathered basalt vertex colors + vertical AO onto architectural stone geometry. */
function paintArchBasalt(
  geo: THREE.BufferGeometry,
  darkHex: number,
  midHex: number,
  highHex: number,
  yMin: number,
  yMax: number,
  jitter = 0.0,
  seed = 0.0
): THREE.BufferGeometry {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  if (jitter > 0) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = fbm3(x * 3.1 + seed, y * 2.4 - seed * 0.5, z * 3.1 + seed * 0.7, 2);
      pos.setXYZ(i, x + n * jitter, y + n * jitter * 0.45, z + n * jitter);
    }
  }
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const cD = new THREE.Color(darkHex);
  const cM = new THREE.Color(midHex);
  const cH = new THREE.Color(highHex);
  const tmp = new THREE.Color();
  const span = Math.max(0.01, yMax - yMin);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ny = nrm.getY(i);
    const hNorm = Math.min(1, Math.max(0, (y - yMin) / span));
    const n = fbm3(x * 2.7 + seed, y * 3.2 - 0.3, z * 2.7 + 0.8, 2);
    // Darker near damp floor & ceiling shadow joints; warmer weathered brown-grey on exposed carved faces
    const vAO = 0.78 + 0.22 * Math.sin(hNorm * Math.PI * 0.92 + 0.12);
    const t = Math.min(1, Math.max(0, (0.50 + ny * 0.22 + n * 0.20) * vAO));
    tmp.copy(cD).lerp(cM, smoothstep(t / 0.68)).lerp(cH, smoothstep((t - 0.62) / 0.38) * 0.46);
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/** Build a chamfered rock-cut rectangular block (eliminates razor-sharp CG box edges). */
function makeChamferedBoxGeo(
  w: number,
  h: number,
  d: number,
  chamfer: number,
  segW = 4,
  segH = 4,
  segD = 4
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, segW, segH, segD);
  const p = geo.attributes.position as THREE.BufferAttribute;
  const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
  const cw = Math.min(chamfer, hw * 0.32);
  const ch = Math.min(chamfer * 0.75, hh * 0.26);
  const cd = Math.min(chamfer, hd * 0.32);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
    // Softly push outer corners inward along X/Z and top/bottom edges
    const ex = Math.max(0, ax - (hw - cw)) / Math.max(0.0001, cw);
    const ez = Math.max(0, az - (hd - cd)) / Math.max(0.0001, cd);
    const ey = Math.max(0, ay - (hh - ch)) / Math.max(0.0001, ch);
    const cornerXZ = Math.min(1, ex * ez);
    const edgeXY = Math.min(1, Math.max(ex, ez) * ey);
    const sx = 1 - (cornerXZ * 0.085 + edgeXY * 0.025) * (cw / Math.max(0.01, hw));
    const sz = 1 - (cornerXZ * 0.085 + edgeXY * 0.025) * (cd / Math.max(0.01, hd));
    p.setXYZ(i, x * sx, y, z * sz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an authentic square-to-octagonal-to-16-flute ribbed cushion-capital (amalaka)
 * rock-cut pillar with four-way cruciform potika roll-brackets connecting seamlessly
 * into both transverse and longitudinal ceiling beams.
 */
function makeElephantaPillar(
  height: number,
  scale: number,
  carvedMat: THREE.Material,
  darkMat: THREE.Material,
  seed = 0
): THREE.Group {
  const g = new THREE.Group();
  const s = scale * 1.06; // Slightly heavier monumental authentic Elephanta girth
  const addPart = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, dHex = 0x26211d, mHex = 0x5c5247, hHex = 0x7e7061, jit = 0.004) => {
    geo.computeBoundingBox();
    const bb = geo.boundingBox!;
    if (mat === carvedMat && (mat as THREE.MeshStandardMaterial).vertexColors) {
      paintArchBasalt(geo, dHex, mHex, hHex, bb.min.y, bb.max.y, jit, seed + y * 1.7);
    } else if (mat === darkMat && (mat as THREE.MeshStandardMaterial).vertexColors) {
      paintArchBasalt(geo, 0x1c1815, 0x3b342e, 0x544b42, bb.min.y, bb.max.y, jit * 0.8, seed + y * 1.3);
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.skipAutoUV = true;
    g.add(mesh);
    return mesh;
  };

  // 1. Substantial stepped square rock-cut plinth base (pitha), slightly embedded -0.05 into uneven floor
  const pH1 = height * 0.064 + 0.05;
  addPart(makeChamferedBoxGeo(1.24 * s, pH1, 1.24 * s, 0.09 * s, 4, 2, 4), darkMat, pH1 * 0.5 - 0.05, 0x1b1714, 0x3c352e, 0x524940, 0.005);

  const pH2 = height * 0.042;
  const plinth2Geo = new THREE.CylinderGeometry(0.56 * s * Math.SQRT2, 0.60 * s * Math.SQRT2, pH2, 4, 2);
  plinth2Geo.rotateY(Math.PI / 4);
  addPart(plinth2Geo, carvedMat, height * 0.064 + pH2 * 0.5, 0x241f1b, 0x534a40, 0x736659, 0.004);

  // 2. Monumental lower square die/shaft (~37% height) with subtle chamfered edges & recessed vertical faces
  const sqBaseY = height * 0.106;
  const sqH = height * 0.365;
  const sqGeo = makeChamferedBoxGeo(0.98 * s, sqH, 0.98 * s, 0.11 * s, 6, 8, 6);
  const sqPos = sqGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < sqPos.count; i++) {
    const x = sqPos.getX(i), y = sqPos.getY(i), z = sqPos.getZ(i);
    // Subtle restrained entasis taper (~2.5%) & shallow vertical recessed panel on mid-face (zero circular motifs)
    const yn = (y + sqH * 0.5) / sqH;
    const taper = 1.015 - yn * 0.032;
    const inMidY = smoothstep(Math.min(yn - 0.12, 0.88 - yn) / 0.14);
    const hw = 0.49 * s;
    const rx = Math.abs(x) < hw * 0.68 && Math.abs(z) > hw * 0.88 ? 0.968 : 1.0;
    const rz = Math.abs(z) < hw * 0.68 && Math.abs(x) > hw * 0.88 ? 0.968 : 1.0;
    sqPos.setXYZ(i, x * taper * (1 - (1 - rz) * inMidY), y, z * taper * (1 - (1 - rx) * inMidY));
  }
  addPart(sqGeo, carvedMat, sqBaseY + sqH * 0.5, 0x221e1a, 0x595046, 0x7a6c5e, 0.005);

  // Restrained upper collar band & chamfered shoulder blocks framing square-to-octagonal transition
  const trY = sqBaseY + sqH;
  const collarH = height * 0.032;
  addPart(makeChamferedBoxGeo(1.03 * s, collarH, 1.03 * s, 0.08 * s, 4, 2, 4), darkMat, trY + collarH * 0.5, 0x1b1714, 0x3b342d, 0x564c42, 0.003);

  // Authentic corner transition lugs bridging the square collar corners cleanly onto the octagonal neck
  const lugY = trY + collarH + height * 0.018;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([cx, cz]) => {
    const lug = addPart(
      makeChamferedBoxGeo(0.19 * s, height * 0.038, 0.19 * s, 0.045 * s, 2, 2, 2),
      darkMat,
      lugY,
      0x1c1815,
      0x3d362f,
      0x584e44,
      0.003
    );
    lug.position.set(cx * 0.37 * s, lugY, cz * 0.37 * s);
    lug.rotation.y = Math.PI / 4;
  });

  // 3. Tapered octagonal transition drum with crisp horizontal carved molding fillet
  const octH = height * 0.056;
  const octY = trY + collarH;
  const octGeo = new THREE.CylinderGeometry(0.455 * s, 0.505 * s, octH, 8, 2);
  octGeo.rotateY(Math.PI / 8);
  addPart(octGeo, carvedMat, octY + octH * 0.5, 0x25201c, 0x5d5349, 0x7f7162, 0.003);

  const astragalY = octY + octH;
  const astGeo = new THREE.CylinderGeometry(0.465 * s, 0.45 * s, height * 0.022, 24);
  addPart(astGeo, darkMat, astragalY + height * 0.011, 0x1c1815, 0x3f3831, 0x5b5147, 0.002);

  // 4. Deeply carved 16-flute monolithic upper drum with slight classical taper
  const shaftY = astragalY + height * 0.022;
  const shaftH = height * 0.196;
  const flutes = 16;
  const fluteGeo = new THREE.CylinderGeometry(0.405 * s, 0.445 * s, shaftH, flutes * 4, 4, false);
  const fPos = fluteGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i), y = fPos.getY(i), z = fPos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.01) continue;
    const yn = (y + shaftH * 0.5) / shaftH;
    const endFade = smoothstep(Math.min(yn, 1 - yn) / 0.12);
    const ang = Math.atan2(z, x);
    // Concave rock-cut classical fluting with flat narrow arris ridges between flutes
    const fluteWave = Math.pow(0.5 - 0.5 * Math.cos(ang * flutes), 1.35);
    const groove = 1.0 - 0.072 * fluteWave * endFade;
    fPos.setX(i, x * groove);
    fPos.setZ(i, z * groove);
  }
  addPart(fluteGeo, carvedMat, shaftY + shaftH * 0.5, 0x221e1a, 0x5c5247, 0x807263, 0.002);

  // 5. Deep recessed necking (griva) + lotus ring collar cradling the ribbed cushion capital
  const neckY = shaftY + shaftH;
  const neckH = height * 0.036;
  const neckPts = [
    new THREE.Vector2(0.415 * s, 0),
    new THREE.Vector2(0.36 * s, neckH * 0.35),
    new THREE.Vector2(0.34 * s, neckH * 0.65),
    new THREE.Vector2(0.40 * s, neckH),
  ];
  addPart(new THREE.LatheGeometry(neckPts, 28), darkMat, neckY, 0x181512, 0x352f29, 0x4e453d, 0.002);

  // 6. Iconic Elephanta compressed ribbed amalaka cushion capital via LatheGeometry
  const capY = neckY + neckH;
  const capH = height * 0.106;
  const cPts: THREE.Vector2[] = [
    new THREE.Vector2(0.34 * s, 0),
    new THREE.Vector2(0.49 * s, capH * 0.12),
    new THREE.Vector2(0.60 * s, capH * 0.36),
    new THREE.Vector2(0.625 * s, capH * 0.52),
    new THREE.Vector2(0.58 * s, capH * 0.72),
    new THREE.Vector2(0.46 * s, capH * 0.90),
    new THREE.Vector2(0.38 * s, capH),
  ];
  const cushionGeo = new THREE.LatheGeometry(cPts, 48);
  const cp = cushionGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.02) continue;
    const ribMask = Math.sin((y / capH) * Math.PI);
    const rib = 1.0 + Math.cos(Math.atan2(z, x) * 28) * 0.036 * ribMask;
    cp.setX(i, x * rib);
    cp.setZ(i, z * rib);
  }
  addPart(cushionGeo, carvedMat, capY, 0x221e1a, 0x5c5247, 0x827464, 0.002);

  // Subtle carved equatorial fillet hugging outer cushion ribs cleanly (continuous unbroken ring)
  const capBandGeo = new THREE.TorusGeometry(0.638 * s, 0.016 * s, 8, 48);
  capBandGeo.rotateX(Math.PI / 2);
  addPart(capBandGeo, darkMat, capY + capH * 0.52, 0x1a1613, 0x3a332d, 0x544b42, 0.001);

  // 7. Broad square abacus (phalaka) & flared capital cushion plinth
  const abY = capY + capH;
  const abH = height * 0.044;
  addPart(makeChamferedBoxGeo(1.08 * s, abH, 1.08 * s, 0.06 * s, 4, 2, 4), darkMat, abY + abH * 0.5, 0x1b1714, 0x3b342d, 0x574d43, 0.003);

  // 8. Four-way cruciform roll-bracket (potika) seamlessly carrying BOTH X & Z ceiling beams (+0.08 embed into beam)
  const brkY = abY + abH;
  const brkH = Math.max(0.14, height - brkY + 0.08);
  const brkArmX = makeChamferedBoxGeo(1.48 * s, brkH, 0.88 * s, 0.06 * s, 6, 3, 4);
  addPart(brkArmX, carvedMat, brkY + brkH * 0.5, 0x231f1b, 0x594f45, 0x796b5d, 0.004);
  const brkArmZ = makeChamferedBoxGeo(0.86 * s, brkH, 1.38 * s, 0.06 * s, 4, 3, 6);
  addPart(brkArmZ, darkMat, brkY + brkH * 0.5 + 0.008, 0x1e1a16, 0x453e37, 0x62584d, 0.003);

  // Rounded roll-volute (taranga) corbel ends blended seamlessly beneath all four bracket arms
  [-0.64 * s, 0.64 * s].forEach((bx) => {
    const rollGeo = new THREE.CylinderGeometry(0.108 * s, 0.108 * s, 0.82 * s, 12);
    rollGeo.rotateX(Math.PI / 2);
    const roll = addPart(rollGeo, darkMat, brkY + brkH * 0.28, 0x1a1613, 0x38312b, 0x524940, 0.002);
    roll.position.x = bx;
  });
  [-0.59 * s, 0.59 * s].forEach((bz) => {
    const rollGeo = new THREE.CylinderGeometry(0.10 * s, 0.10 * s, 0.80 * s, 12);
    rollGeo.rotateZ(Math.PI / 2);
    const roll = addPart(rollGeo, darkMat, brkY + brkH * 0.28, 0x1a1613, 0x38312b, 0x524940, 0.002);
    roll.position.z = bz;
  });

  return g;
}

// ---------- Coherent Classical High-Relief Anatomy Helpers ----------
/** Smooth TubeGeometry curved limb along 3 control points (zero floating sticks!). */
function makeCurvedLimb(
  pts: [number, number, number][],
  radius: number,
  mat: THREE.Material,
  endHand = true
): THREE.Group {
  const lg = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, radius, 8, false), mat);
  lg.add(tube);
  // Smooth joint cap at origin (acts as rounded deltoid shoulder seam)
  const cap0 = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.32, 10, 8), mat);
  cap0.position.set(pts[0][0], pts[0][1], pts[0][2]);
  lg.add(cap0);
  if (endHand) {
    const last = pts[pts.length - 1];
    const hand = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.15, 8, 6), mat);
    hand.position.set(last[0], last[1], last[2]);
    lg.add(hand);
  }
  return lg;
}

/** Organic LatheGeometry torso with soft rounded trapezius shoulders (no flat saucer rim!). */
function makeOrganicTorso(
  height: number,
  widthScale: number,
  depthScale: number,
  mat: THREE.Material,
  feminine = false
): THREE.Mesh {
  const pts: THREE.Vector2[] = feminine
    ? [
        new THREE.Vector2(0.16, 0),
        new THREE.Vector2(0.20, height * 0.10),
        new THREE.Vector2(0.145, height * 0.34),
        new THREE.Vector2(0.185, height * 0.62),
        new THREE.Vector2(0.20, height * 0.78),
        new THREE.Vector2(0.165, height * 0.89),
        new THREE.Vector2(0.105, height * 0.96),
        new THREE.Vector2(0.068, height),
      ]
    : [
        new THREE.Vector2(0.17, 0),
        new THREE.Vector2(0.195, height * 0.12),
        new THREE.Vector2(0.16, height * 0.36),
        new THREE.Vector2(0.225, height * 0.66),
        new THREE.Vector2(0.255, height * 0.80),
        new THREE.Vector2(0.21, height * 0.90),
        new THREE.Vector2(0.128, height * 0.97),
        new THREE.Vector2(0.082, height),
      ];
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.scale(widthScale, 1.0, depthScale);
  return new THREE.Mesh(geo, mat);
}

/** Smooth lathed draped dhoti wrap for standing classical figures. */
function makeDhotiWrap(height: number, wScale: number, dScale: number, mat: THREE.Material): THREE.Mesh {
  const pts = [
    new THREE.Vector2(0.20, 0),
    new THREE.Vector2(0.235, height * 0.28),
    new THREE.Vector2(0.23, height * 0.64),
    new THREE.Vector2(0.205, height * 0.88),
    new THREE.Vector2(0.185, height),
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.scale(wScale, 1.0, dScale);
  return new THREE.Mesh(geo, mat);
}

/** Sculpted oval classical head with neck, subtle facial planes & tiered jata-mukuta / hair bun. */
function makeSculptedHead(
  r: number,
  crownH: number,
  stone: THREE.Material,
  crownMat: THREE.Material,
  feminine = false
): THREE.Group {
  const hg = new THREE.Group();
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.56, r * 0.95, 10), stone);
  neck.position.y = -r * 0.82;
  hg.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 11), stone);
  head.scale.set(feminine ? 0.86 : 0.92, 1.12, 0.88);
  hg.add(head);

  // Subtle carved nose ridge & brow plane so heads read as sculptures even in raking light
  const nose = new THREE.Mesh(new THREE.ConeGeometry(r * 0.14, r * 0.42, 6), stone);
  nose.position.set(0, -r * 0.04, r * 0.88);
  nose.rotation.x = Math.PI * 0.08;
  hg.add(nose);

  // Elongated classical earlobes
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.1, r * 0.08, r * 0.48, 6), stone);
    ear.position.set(s * r * 0.88, -r * 0.08, r * 0.08);
    hg.add(ear);
  });

  if (feminine) {
    // Soft rounded kesa-bandha hair chignon with carved band
    const band = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, r * 0.12, 6, 14), crownMat);
    band.rotation.x = Math.PI / 2 - 0.18;
    band.position.set(0, r * 0.58, -r * 0.06);
    hg.add(band);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(r * 0.78, 12, 9), crownMat);
    bun.scale.set(0.96, 0.92, 1.05);
    bun.position.set(0, r * 0.98, -r * 0.14);
    hg.add(bun);
  } else {
    // Tiered lathed jata-mukuta crown (replaces flat cone/fez hats!)
    const cPts = [
      new THREE.Vector2(r * 0.84, 0),
      new THREE.Vector2(r * 0.88, crownH * 0.16),
      new THREE.Vector2(r * 0.74, crownH * 0.42),
      new THREE.Vector2(r * 0.78, crownH * 0.56),
      new THREE.Vector2(r * 0.62, crownH * 0.82),
      new THREE.Vector2(r * 0.44, crownH * 0.96),
      new THREE.Vector2(r * 0.06, crownH),
    ];
    const crown = new THREE.Mesh(new THREE.LatheGeometry(cPts, 14), crownMat);
    crown.position.y = r * 0.56;
    hg.add(crown);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.82, r * 0.08, 6, 14), crownMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = r * 0.62;
    hg.add(rim);
  }
  return hg;
}

/** Classical high-relief guardian figure (Dvarapala) in subtle tribhanga contrapposto. */
function makeDvarapala(
  scale: number,
  stoneMat: THREE.Material,
  accentMat: THREE.Material,
  darkMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.56 * scale, 0.22 * scale, 0.38 * scale), darkMat);
  ped.position.y = 0.11 * scale;
  g.add(ped);

  // Subtle curved legs in grounded contrapposto
  g.add(makeCurvedLimb([[-0.1 * scale, 0.86 * scale, 0.02 * scale], [-0.12 * scale, 0.54 * scale, 0.04 * scale], [-0.1 * scale, 0.22 * scale, 0.02 * scale]], 0.072 * scale, stoneMat, false));
  g.add(makeCurvedLimb([[0.1 * scale, 0.86 * scale, 0.02 * scale], [0.14 * scale, 0.54 * scale, 0.05 * scale], [0.11 * scale, 0.22 * scale, 0.02 * scale]], 0.072 * scale, stoneMat, false));

  // Lathed draped dhoti & carved waistband sash
  const dhoti = makeDhotiWrap(0.36 * scale, 1.05 * scale, 0.72 * scale, accentMat);
  dhoti.position.set(0, 0.74 * scale, 0.02 * scale);
  g.add(dhoti);
  const girdle = new THREE.Mesh(new THREE.TorusGeometry(0.19 * scale, 0.03 * scale, 6, 14), accentMat);
  girdle.rotation.x = Math.PI / 2;
  girdle.position.set(0, 1.08 * scale, 0.02 * scale);
  g.add(girdle);

  // Sculpted organic torso
  const torso = makeOrganicTorso(0.62 * scale, 1.12 * scale, 0.72 * scale, stoneMat, false);
  torso.position.set(0, 1.02 * scale, 0.02 * scale);
  g.add(torso);

  // Subtle carved yajnopavita hugging the actual stone chest surface (never floating!)
  const sashPts = [
    new THREE.Vector3(-0.14 * scale, 1.54 * scale, 0.145 * scale),
    new THREE.Vector3(-0.04 * scale, 1.38 * scale, 0.165 * scale),
    new THREE.Vector3(0.06 * scale, 1.22 * scale, 0.148 * scale),
    new THREE.Vector3(0.14 * scale, 1.08 * scale, 0.135 * scale),
  ];
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sashPts), 10, 0.017 * scale, 6, false), accentMat));

  // Bent resting arm on club (gada) + right arm resting cleanly on hip
  g.add(makeCurvedLimb([[-0.22 * scale, 1.5 * scale, 0.03 * scale], [-0.33 * scale, 1.24 * scale, 0.07 * scale], [-0.28 * scale, 1.02 * scale, 0.1 * scale]], 0.056 * scale, stoneMat));
  g.add(makeCurvedLimb([[0.22 * scale, 1.5 * scale, 0.03 * scale], [0.33 * scale, 1.26 * scale, 0.07 * scale], [0.18 * scale, 1.06 * scale, 0.11 * scale]], 0.056 * scale, stoneMat));

  // Resting carved gada club
  const gada = new THREE.Mesh(new THREE.CylinderGeometry(0.036 * scale, 0.082 * scale, 0.9 * scale, 10), darkMat);
  gada.position.set(-0.29 * scale, 0.62 * scale, 0.1 * scale);
  g.add(gada);

  const head = makeSculptedHead(0.148 * scale, 0.3 * scale, stoneMat, accentMat, false);
  head.position.set(0, 1.82 * scale, 0.03 * scale);
  g.add(head);
  return g;
}

// ---------- ICONIC MONUMENTAL TRIMURTI SADASHIVA (Unified Continuous Basalt High-Relief) ----------
const gExp = (d: number, w: number) => Math.exp(-(d * d) / (w * w));
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** GLSL-style smoothstep(x, edge0, edge1) — supports both rising (e0 < e1) and falling edges. */
const sStep = (x: number, edge0: number, edge1: number): number => {
  const denom = edge1 - edge0;
  if (Math.abs(denom) < 1e-6) return x >= edge0 ? 1 : 0;
  const t = clamp01((x - edge0) / denom);
  return t * t * (3 - 2 * t);
};

interface FaceEval {
  dr: number;
  ao: number; // 0 = deep dark recess .. 1 = bright raised stone crest
  ornament: number; // 0..1 slight carved patina lift for crowns/jewels/beads
}

/**
 * Evaluate historically informed high-relief anatomy for one aspect of the Elephanta Maheshmurti:
 * - tatpurusha (center): serene meditative oval, heavy-lidded eyes, proud straight nose, full Gupta lips, tall cylindrical jata-mukuta
 * - aghora (viewer's left): fierce knit V-brow, deep staring eyes, aquiline broader nose, sweeping moustache, fang hint, curls, skull & naga
 * - vamadeva (viewer's right): slender gentle oval, delicate downcast lotus eyes, soft smile, dhammilla hair waves, pearl tiara & floral rosette
 */
function evalMaheshmurtiFace(
  u: number,
  v: number,
  mode: 'tatpurusha' | 'aghora' | 'vamadeva'
): FaceEval {
  const au = Math.abs(u);
  const isFierce = mode === 'aghora';
  const isFem = mode === 'vamadeva';

  // Proportions matching authentic Elephanta 6th-century Gupta-Kalachuri sculpture
  const wFace = isFem ? 0.35 : isFierce ? 0.4 : 0.41;
  const hUp = 0.42;
  const hDn = isFem ? 0.46 : isFierce ? 0.48 : 0.51;

  const vy = v >= 0 ? v / hUp : v / hDn;
  const jawTaper =
    v < 0
      ? isFierce
        ? 1.0 - 0.25 * Math.pow(clamp01(-vy), 1.65)
        : isFem
          ? 1.0 - 0.42 * Math.pow(clamp01(-vy), 1.55)
          : 1.0 - 0.36 * Math.pow(clamp01(-vy), 1.65)
      : 1.0 - 0.08 * Math.pow(clamp01(vy), 2.0);

  const fx = u / (wFace * Math.max(0.46, jawTaper));
  const fDist = Math.hypot(fx, vy);
  const headMask = sStep(fDist, 1.24, 0.52);

  let dr = 0;
  let ao = 0.88;
  let ornament = 0;

  if (headMask > 0.001) {
    // Full rounded cranial oval volume emerging organically from the shared stone core
    const dome = Math.sqrt(Math.max(0.0, 1.0 - Math.min(1.0, fDist * 0.82) ** 2));
    dr += dome * (isFem ? 0.21 : isFierce ? 0.23 : 0.27) * headMask;

    // Classical broad serene forehead plane + gentle temple recess
    dr += gExp(v - 0.21, 0.16) * gExp(u, isFem ? 0.22 : 0.27) * 0.042 * headMask;
    dr -= gExp(v - 0.14, 0.1) * gExp(au - 0.29, 0.085) * 0.028 * headMask;

    // Strong superciliary brow arches (calm continuous sweep / fierce knitted V-brow / delicate arch)
    const browX = (au - 0.13) / 0.115;
    const browArchY = isFierce
      ? 0.098 + 0.046 * au * 3.0 - 0.038 * Math.exp(-au * au * 85)
      : isFem
        ? 0.132 + 0.026 * (1 - browX * browX) - 0.015 * Math.pow(au / 0.26, 2)
        : 0.13 + 0.025 * (1 - browX * browX) - 0.018 * Math.pow(au / 0.28, 2);
    const browBand = gExp(v - browArchY, isFierce ? 0.028 : 0.024) * gExp(au - 0.13, 0.118);
    dr += browBand * (isFierce ? 0.054 : isFem ? 0.03 : 0.04);
    ao += browBand * 0.09;

    if (isFierce) {
      // Deep angry frown furrows between brows on Aghora
      const frown = gExp(u, 0.034) * gExp(v - 0.088, 0.055);
      dr -= frown * 0.03;
      ao -= frown * 0.34;
      const creaseL = gExp(au - 0.03, 0.011) * gExp(v - 0.12, 0.04);
      dr -= creaseL * 0.015;
      ao -= creaseL * 0.2;
    } else if (!isFem) {
      // Subtle vertical carved third-eye (trinetra) mark on Tatpurusha forehead
      dr += gExp(u, 0.018) * gExp(v - 0.198, 0.048) * 0.018;
      ao -= gExp(u, 0.008) * gExp(v - 0.198, 0.032) * 0.22;
    } else {
      // Subtle circular bindi/tilaka on Vamadeva forehead
      dr += gExp(Math.hypot(u, v - 0.192), 0.022) * 0.014;
    }

    // Deeply sculpted orbital cavities creating authentic shadow pools under the brows
    const eyeX = isFem ? 0.125 : isFierce ? 0.14 : 0.138;
    const eyeY = isFierce ? 0.048 : 0.046;
    const sockD = Math.hypot((au - eyeX) / 0.092, (v - eyeY) / (isFierce ? 0.068 : 0.064));
    const socket = gExp(sockD, 0.9);
    dr -= socket * (isFierce ? 0.06 : 0.052);
    ao -= socket * (isFierce ? 0.38 : 0.28);

    // Sculpted lotus-petal almond eye with gently arched upper eyelid & soft meditative droop
    const ex = (au - eyeX) / (isFem ? 0.072 : isFierce ? 0.078 : 0.076);
    if (Math.abs(ex) < 1.28) {
      const almond = Math.sqrt(Math.max(0.0, 1.0 - Math.min(1.0, Math.abs(ex)) ** 2));
      const lotusDrop = -0.01 * ex * ex + (isFierce ? 0.008 * ex : 0.0);
      const localEyeY = eyeY + lotusDrop;
      const lidOpen = isFierce ? 0.038 * almond : isFem ? 0.018 * almond : 0.02 * almond;
      const eyeBall = gExp(ex, 0.9) * gExp(v - localEyeY, isFierce ? 0.042 : 0.038);
      dr += eyeBall * (isFierce ? 0.058 : 0.048);

      // Bold carved heavy upper eyelid bow
      const upLidY = localEyeY + lidOpen * 0.72 + (isFierce ? 0.012 : 0.012);
      const upLid = gExp(v - upLidY, 0.017) * gExp(ex, 0.95);
      dr += upLid * (isFierce ? 0.026 : 0.038);
      ao += upLid * 0.1;

      // Soft upper lid fold crease
      const lidCrease = gExp(v - (upLidY + 0.023), 0.012) * gExp(ex, 0.85);
      dr -= lidCrease * 0.013;
      ao -= lidCrease * 0.18;

      // Lower eyelid pillow
      const loLidY = localEyeY - lidOpen * 0.7 - 0.014;
      const loLid = gExp(v - loLidY, 0.015) * gExp(ex, 0.82);
      dr += loLid * 0.024;

      // Soft sculpted eye slit shadow line (meditative half-closed Gupta gaze — not horizontal dash!)
      const slitY = localEyeY - (isFierce ? 0.0 : 0.006);
      const slit = gExp(v - slitY, isFierce ? 0.017 : 0.009) * gExp(ex, 0.82);
      dr -= slit * (isFierce ? 0.028 : 0.021);
      ao -= slit * (isFierce ? 0.44 : 0.32);
    }

    // Proud classical nose bridge, rounded tip, flared alae & sub-nasal shadow
    const nLen = isFem ? 0.215 : isFierce ? 0.215 : 0.24;
    const nTop = 0.098;
    const nBot = nTop - nLen;
    if (v <= nTop + 0.07 && v >= nBot - 0.06) {
      const nt = clamp01((nTop - v) / nLen); // 0 bridge .. 1 tip
      const bridgeW = isFem
        ? 0.03 + nt * 0.022
        : isFierce
          ? 0.042 + nt * 0.038
          : 0.036 + nt * 0.028;
      // Soft rounded tip curve (avoiding overly sharp triangular point on side profiles)
      const tipCurve = Math.pow(nt, 0.85) * (1.0 - 0.14 * Math.pow(nt, 4));
      const proj =
        (isFierce
          ? 0.058 + tipCurve * 0.07 + Math.sin(nt * Math.PI) * 0.022
          : isFem
            ? 0.048 + tipCurve * 0.062
            : 0.058 + tipCurve * 0.082) *
        sStep(v, nBot - 0.036, nBot + 0.016) *
        sStep(v, nTop + 0.06, nTop - 0.01);
      const noseProfile = gExp(u, bridgeW);
      dr += noseProfile * proj;
      ao += noseProfile * (0.04 + nt * 0.1);

      // Soft rounded nostril wings (alae)
      const ala =
        gExp(au - (isFierce ? 0.066 : isFem ? 0.048 : 0.058), 0.026) *
        gExp(v - (nBot + 0.022), 0.026);
      dr += ala * (isFierce ? 0.052 : 0.04);

      // Recessed nostril holes & crisp shadow under septum
      const nostril =
        gExp(au - (isFierce ? 0.038 : 0.03), 0.015) * gExp(v - (nBot + 0.002), 0.013);
      dr -= nostril * 0.024;
      ao -= nostril * 0.4;
      const underNose = gExp(u, isFierce ? 0.064 : 0.054) * gExp(v - (nBot - 0.018), 0.018);
      dr -= underNose * 0.022;
      ao -= underNose * 0.3;
    }

    // Cheekbones (full calm Gupta planes vs chiseled Aghora vs soft rounded Vamadeva)
    const chX = isFem ? 0.175 : 0.2;
    const chY = isFierce ? -0.062 : -0.085;
    const cheek = gExp(au - chX, 0.12) * gExp(v - chY, 0.1);
    dr += cheek * (isFierce ? 0.054 : isFem ? 0.048 : 0.052);
    ao += cheek * 0.05;

    // Nasolabial fold (pronounced on fierce Aghora, subtle on serene aspects)
    const nlX = 0.078 + clamp01((-0.09 - v) / 0.16) * 0.1;
    const nlFold = gExp(au - nlX, 0.024) * gExp(v + 0.165, 0.088);
    dr -= nlFold * (isFierce ? 0.028 : 0.007);
    ao -= nlFold * (isFierce ? 0.3 : 0.09);

    // Subtle philtrum groove
    dr -= gExp(u, 0.018) * gExp(v - (nBot - 0.045), 0.03) * 0.013;
    ao -= gExp(u, 0.016) * gExp(v - (nBot - 0.045), 0.026) * 0.12;

    // Full sculptural Gupta lips (serene meditative calm vs fierce scowl + sweeping moustache on Aghora)
    const mY = isFem ? -0.236 : isFierce ? -0.246 : -0.256;
    const mW = isFem ? 0.102 : isFierce ? 0.136 : 0.128;
    const mu = u / mW;
    if (Math.abs(mu) < 1.3) {
      const mEnv = Math.exp(-mu * mu * 1.45);
      const smile = isFierce ? -0.02 * mu * mu : isFem ? 0.02 * mu * mu : 0.014 * mu * mu;
      const cupid = -0.009 * gExp(mu, 0.35);

      if (isFierce) {
        // Bold carved Bhairava moustache curving around mouth corners
        const mstY = mY + 0.048 - 0.05 * Math.pow(Math.abs(mu), 1.35);
        const mst = gExp(v - mstY, 0.025) * gExp(Math.abs(mu) - 0.45, 0.68);
        dr += mst * 0.048;
        ao -= gExp(v - (mstY - 0.026), 0.014) * mEnv * 0.24;
      }

      const upLip = gExp(v - (mY + 0.024 + smile + cupid), 0.021) * mEnv;
      dr += upLip * (isFem ? 0.036 : 0.042);
      const part = gExp(v - (mY + smile * 0.9), isFierce ? 0.015 : 0.009) * mEnv;
      dr -= part * (isFierce ? 0.036 : 0.028);
      ao -= part * (isFierce ? 0.46 : 0.38);

      if (isFierce) {
        const tusk = gExp(au - mW * 0.72, 0.015) * gExp(v - (mY - 0.014), 0.02);
        dr += tusk * 0.032;
        ornament += tusk * 0.25;
      }

      const loLip = gExp(v - (mY - 0.031 + smile * 0.7), 0.025) * gExp(mu, 0.8);
      dr += loLip * (isFem ? 0.038 : 0.048);
      ao += loLip * 0.07;

      const chinCrease = gExp(v - (mY - 0.066), 0.024) * gExp(mu, 0.74);
      dr -= chinCrease * 0.024;
      ao -= chinCrease * 0.24;
    }

    // Rounded sculpted chin blending naturally under jawline into neck (ZERO flat shelf!)
    const chinY = isFem ? -0.365 : -0.388;
    const chin = gExp(u, isFem ? 0.1 : isFierce ? 0.125 : 0.12) * gExp(v - chinY, 0.078);
    dr += chin * (isFierce ? 0.052 : 0.052);
    const underChin = gExp(u, 0.28) * gExp(v - (chinY - 0.115), 0.075);
    dr -= underChin * 0.032;
    ao -= underChin * 0.32;
  }

  // --- DISTINCT HISTORICALLY INFORMED HEADGEAR PER ASPECT ---
  if (v > 0.25) {
    if (mode === 'tatpurusha') {
      // Iconic tall proud cylindrical-tiered jata-mukuta crown of Sadashiva
      const cT = clamp01((v - 0.32) / 0.92);
      if (v > 0.26 && v < 1.28) {
        const taper = 1.0 - 0.26 * Math.pow(cT, 1.35);
        const cw = 0.46 * taper;
        const cEnv =
          sStep(cw - au, -0.06, 0.14) * sStep(v, 0.27, 0.38) * sStep(v, 1.26, 1.12);
        const braid = Math.cos(u * 48) * 0.01 * sStep(cT, 0.12, 0.32) * (1 - cT * 0.3);
        const crownVol =
          0.145 * Math.sqrt(Math.max(0.06, 1.0 - Math.min(0.94, (au / Math.max(0.24, cw + 0.09)) ** 2)));
        dr += (crownVol + braid) * cEnv;
        ornament += cEnv * 0.28;

        // Carved forehead diadem headband (flush carved stone relief, NOT a tin brim!)
        const b0 = gExp(v - 0.365, 0.044) * sStep(0.47 - au, 0.0, 0.1);
        const beads = 0.5 + 0.5 * Math.cos(u * 78);
        dr += b0 * (0.036 + 0.016 * beads);
        ornament += b0 * 0.55;
        ao -= gExp(v - 0.315, 0.018) * sStep(0.46 - au, 0.0, 0.09) * 0.28;

        // Crisp central kirtimukha / lotus scroll medallion crest above forehead
        const crest = gExp(u, 0.115) * gExp(v - 0.535, 0.125);
        const innerRing = gExp(Math.hypot(u, v - 0.535) - 0.088, 0.019);
        const crestCore = gExp(Math.hypot(u, v - 0.535), 0.048);
        const petals = 0.5 + 0.5 * Math.cos(Math.atan2(v - 0.535, u) * 8);
        dr += crest * 0.044 + innerRing * (0.026 + 0.01 * petals) + crestCore * 0.032;
        ornament += crest * 0.65;
        ao -= gExp(Math.hypot(u, v - 0.535) - 0.128, 0.022) * 0.26;
        ao -= gExp(Math.hypot(u, v - 0.535) - 0.06, 0.015) * 0.16;

        // Three stepped carved jewelled horizontal mukuta bands
        [0.72, 0.93, 1.1].forEach((by, idx) => {
          const bw = cw + 0.02;
          const band = gExp(v - by, 0.034) * sStep(bw - au, 0.0, 0.08);
          const scalloped = 0.5 + 0.5 * Math.cos(u * (66 - idx * 8));
          dr += band * (0.028 + 0.014 * scalloped);
          ao -= gExp(v - (by - 0.038), 0.016) * sStep(bw - au, 0.0, 0.08) * 0.22;
          ornament += band * 0.48;
        });

        // Subtle crescent moon emblem on crown right flank
        const cmX = u - 0.22;
        const cmY = v - 0.79;
        const cmRing = gExp(Math.hypot(cmX, cmY) - 0.072, 0.019) * sStep(cmX, -0.02, 0.04);
        dr += cmRing * 0.03;
        ornament += cmRing * 0.6;
      }
    } else if (mode === 'aghora') {
      // Rounded carved stone dreadlock curls (NOT spiky cones!) + kapala skull crest & coiled cobra
      if (v > 0.26 && v < 1.06) {
        const cT = clamp01((v - 0.3) / 0.72);
        const cw = 0.46 * (1.0 - 0.2 * Math.pow(cT, 1.6));
        const hEnv =
          sStep(cw - au, -0.06, 0.16) * sStep(v, 0.27, 0.38) * sStep(v, 1.05, 0.88);
        const lockA = Math.sin(u * 26 + v * 10) * Math.cos(v * 22 - u * 12);
        // Smooth rounded stone snail-shell ringlets
        const curls = Math.pow(0.5 + 0.5 * lockA, 1.15) * 0.036;
        dr += (0.125 + curls) * hEnv;
        ao -= (0.5 - 0.5 * lockA) * hEnv * 0.22;

        // Soft carved headband fillet (no protruding tin rim!)
        const band = gExp(v - 0.36, 0.042) * sStep(0.44 - au, 0.0, 0.09);
        dr += band * 0.032;
        ao -= gExp(v - 0.312, 0.017) * sStep(0.43 - au, 0.0, 0.08) * 0.26;
        ornament += band * 0.42;

        // Distinct skull (kapala) emblem centered above Aghora brow
        const sk = gExp(u, 0.078) * gExp(v - 0.525, 0.084);
        const skEye =
          gExp(au - 0.028, 0.016) * gExp(v - 0.532, 0.018) +
          gExp(u, 0.013) * gExp(v - 0.486, 0.018);
        dr += sk * 0.066 - skEye * 0.03;
        ao -= skEye * 0.42;
        ornament += sk * 0.5;

        // Coiled serpent (naga) sweeping gracefully across upper locks
        const snCurve = Math.abs(v - (0.68 + Math.sin(u * 9) * 0.055));
        const snake = gExp(snCurve, 0.028) * sStep(0.35 - au, 0.0, 0.09);
        dr += snake * 0.034;
        ornament += snake * 0.4;
      }
    } else {
      // Vamadeva / Uma graceful ornate dhammilla hair waves, pearl tiara & floral rosette
      if (v > 0.26 && v < 1.02) {
        const cT = clamp01((v - 0.3) / 0.68);
        const cw = 0.43 * (1.0 - 0.2 * Math.pow(cT, 1.5));
        const hEnv =
          sStep(cw - au, -0.05, 0.15) * sStep(v, 0.27, 0.38) * sStep(v, 1.01, 0.85);
        const wave = 0.5 + 0.5 * Math.cos(u * 34 - v * 14);
        dr += (0.128 + wave * 0.024) * hEnv;
        ornament += hEnv * 0.28;

        // Flush arched double pearl tiara fillet (soft stone carving, no brim edge)
        const tiaraY = 0.35 + 0.032 * Math.exp(-u * u * 34);
        const tiara = gExp(v - tiaraY, 0.036) * sStep(0.42 - au, 0.0, 0.09);
        const pearls = 0.5 + 0.5 * Math.cos(u * 88);
        dr += tiara * (0.032 + 0.013 * pearls);
        ornament += tiara * 0.6;
        ao -= gExp(v - (tiaraY - 0.036), 0.016) * sStep(0.41 - au, 0.0, 0.08) * 0.22;

        // Carved floral rosette medallion above forehead
        const lotusC = gExp(u, 0.092) * gExp(v - 0.525, 0.088);
        const petals = 0.5 + 0.5 * Math.cos(Math.atan2(v - 0.525, u) * 8);
        dr += lotusC * (0.048 + petals * 0.018);
        ornament += lotusC * 0.65;

        const chignon = gExp(u - 0.05, 0.25) * gExp(v - 0.76, 0.2);
        dr += chignon * 0.068;
      }
    }
  }

  return { dr, ao: clamp01(ao), ornament: clamp01(ornament) };
}

/** Build ONE continuous high-resolution cylindrical-dome basalt geometry for the three-faced head & crowns. */
function buildUnifiedMaheshmurtiHeadGeo(): THREE.BufferGeometry {
  const segU = 192;
  const segV = 128;
  const thMin = -1.78;
  const thMax = 1.78;
  const yMin = 1.92; // seamlessly merges behind the carved graiveyaka collar torque!
  const yMax = 4.12; // clean clearance below topLintel bottom (y=4.19)

  const positions = new Float32Array((segU + 1) * (segV + 1) * 3);
  const colors = new Float32Array((segU + 1) * (segV + 1) * 3);
  const uvs = new Float32Array((segU + 1) * (segV + 1) * 2);
  const indices: number[] = [];

  // Authentic cool-neutral weathered Elephanta Deccan volcanic basalt (not sandy tan!)
  const cDeep = new THREE.Color(0x211d1a);
  const cMid = new THREE.Color(0x575049);
  const cHigh = new THREE.Color(0x7c7267);
  const cLichen = new THREE.Color(0x474540);
  const tmp = new THREE.Color();

  const eyeYCenter = 2.86;
  const eyeYSide = 2.81;
  const sideAng = 1.04;

  for (let iv = 0; iv <= segV; iv++) {
    const fv = iv / segV;
    const y = yMin + fv * (yMax - yMin);

    for (let iu = 0; iu <= segU; iu++) {
      const fu = iu / segU;
      const th = thMin + fu * (thMax - thMin);
      const ath = Math.abs(th);

      // C1-SMOOTH continuous vertical profile (eliminates horizontal seams at chin y=2.38 & crown y=3.24!)
      const wNeckToHead = sStep(y, 2.22, 2.58);
      const wHeadToCrown = sStep(y, 3.06, 3.44);

      // 1) Sturdy gently concave human neck flaring smoothly down into collar torque
      const nt = clamp01((y - yMin) / 0.56);
      const rNeck = 0.72 + Math.pow(1 - nt, 1.8) * 0.08 - Math.sin(nt * Math.PI) * 0.06;

      // 2) Full balanced cranial core
      const ct = (y - 2.84) / 0.46;
      const rHead = 0.73 + 0.075 * Math.exp(-ct * ct * 1.4);

      // 3) Tall proud cylindrical-tiered central jata-mukuta flanked by lower side crowns
      const centerCol = Math.exp(-(th * th) / 0.25);
      const sideCrown =
        Math.exp(-((th + sideAng) ** 2) / 0.22) + Math.exp(-((th - sideAng) ** 2) / 0.22);
      const localTop = 3.55 + centerCol * 0.56 + Math.min(1, sideCrown) * 0.22;
      const kt = clamp01((y - 3.16) / Math.max(0.32, localTop - 3.16));
      let rCrown = 0.74 * Math.pow(Math.max(0.0, 1.0 - Math.pow(kt, 2.4)), 0.42);
      if (y > localTop - 0.09) {
        rCrown *= sStep(y, localTop + 0.14, localTop - 0.09);
      }

      let baseR = rNeck * (1 - wNeckToHead) + rHead * wNeckToHead;
      baseR = baseR * (1 - wHeadToCrown) + rCrown * wHeadToCrown;

      // Gently pull rear edges (|th| > 1.38) into recessed niche wall
      const rockFade = sStep(ath, 1.36, 1.78);
      baseR *= 1.0 - rockFade * 0.34;

      // Subtle classical double neck folds (trivali)
      const neckBand = gExp(y - 2.16, 0.024) + gExp(y - 2.26, 0.022);
      let dr = -neckBand * 0.014 * (1 - rockFade);
      let ao = 0.86 - neckBand * 0.14;
      let orn = 0;

      // Soft bottom neck tuck seamlessly behind the forward carved graiveyaka collar arc
      const botTuck = sStep(y, yMin, yMin + 0.22);
      baseR = baseR * (0.86 + 0.14 * botTuck);

      // Evaluate all three faces on ONE shared monolithic surface with smooth angular blending!
      const fC = evalMaheshmurtiFace(th, y - eyeYCenter, 'tatpurusha');
      const wC = sStep(ath, 0.58, 0.36);

      const fL = evalMaheshmurtiFace(th + sideAng, y - eyeYSide, 'aghora');
      const wL = sStep(Math.abs(th + sideAng), 0.58, 0.36);

      const fR = evalMaheshmurtiFace(th - sideAng, y - eyeYSide, 'vamadeva');
      const wR = sStep(Math.abs(th - sideAng), 0.58, 0.36);

      const wSum = wC + wL + wR;
      if (wSum > 0.001) {
        const inv = 1.0 / Math.max(1.0, wSum);
        dr += (fC.dr * wC + fL.dr * wL + fR.dr * wR) * inv * botTuck;
        const fAo = (fC.ao * wC + fL.ao * wL + fR.ao * wR) / wSum;
        ao = ao * (1 - Math.min(1, wSum)) + fAo * Math.min(1, wSum);
        orn = (fC.ornament * wC + fL.ornament * wL + fR.ornament * wR) * inv;
      }

      // Bold solid pendulous earlobes & heavy circular kundala discs framing the junctions!
      [-0.51, 0.51, -1.5, 1.5].forEach((eAng, idx) => {
        const de = th - eAng;
        const eScale = idx < 2 ? 1.0 : 0.72;
        const earBody = gExp(de, 0.056) * gExp(y - 2.68, 0.17);
        const kundala = gExp(Math.hypot(de / 0.088, (y - 2.48) / 0.092), 0.86);
        const kRing = gExp(Math.hypot(de / 0.082, (y - 2.48) / 0.086) - 0.62, 0.28);
        dr += (earBody * 0.048 + kundala * 0.054 + kRing * 0.032) * eScale * botTuck;
        orn += (kundala + kRing) * 0.45 * eScale;
        ao -= gExp(Math.abs(de) - 0.095, 0.025) * gExp(y - 2.62, 0.18) * 0.2 * eScale;
        ao -= gExp(Math.hypot(de / 0.032, (y - 2.48) / 0.034), 0.85) * 0.24 * eScale;
      });

      // Smooth heroic forward projection of Tatpurusha & subtle side aspect depth
      const cPush = gExp(th, 0.54) * sStep(y, 2.04, 2.52) * 0.16;
      const sidePush =
        (gExp(th + sideAng, 0.42) + gExp(th - sideAng, 0.42)) *
        sStep(y, 2.15, 2.62) *
        sStep(y, 3.85, 3.22) *
        0.075;
      const r = baseR + dr + cPush + sidePush;

      const micro = fbm3(th * 3.8 + 1.3, y * 4.2, r * 2.8, 3);
      const rFinal = Math.max(0.08, r + micro * 0.009);

      const x = rFinal * Math.sin(th) * 1.14;
      const z = 0.02 + rFinal * Math.cos(th) * 0.98;

      const idx = iv * (segU + 1) + iu;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      uvs[idx * 2] = fu * 2.2;
      uvs[idx * 2 + 1] = fv * 1.8;

      const vShade = clamp01(ao * 0.92 + micro * 0.07);
      tmp.copy(cDeep).lerp(cMid, sStep(vShade, 0.14, 0.72));
      tmp.lerp(cHigh, sStep(vShade, 0.68, 1.0) * (0.48 + orn * 0.36));
      tmp.lerp(cLichen, clamp01((-micro - 0.16) * 1.1) * 0.28);
      tmp.multiplyScalar((1.0 - rockFade * 0.38) * (0.8 + 0.2 * botTuck));

      colors[idx * 3] = tmp.r;
      colors[idx * 3 + 1] = tmp.g;
      colors[idx * 3 + 2] = tmp.b;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Build ONE continuous monumental rock-cut basalt wall, broad grounded shoulders, chest, layered jewellery & forearms. */
function buildUnifiedMaheshmurtiTorsoWallGeo(): THREE.BufferGeometry {
  const segU = 152;
  const segV = 112;
  const xMin = -2.32;
  const xMax = 2.32;
  const yMin = 0.54; // seated solidly flush on top of chestPlinth (top = 0.58)
  const yMax = 4.24;

  const positions = new Float32Array((segU + 1) * (segV + 1) * 3);
  const colors = new Float32Array((segU + 1) * (segV + 1) * 3);
  const uvs = new Float32Array((segU + 1) * (segV + 1) * 2);
  const indices: number[] = [];

  // Authentic cool-neutral weathered volcanic basalt matching headGeo seamlessly
  const cDeep = new THREE.Color(0x201c19);
  const cMid = new THREE.Color(0x554e47);
  const cHigh = new THREE.Color(0x786e63);
  const cWall = new THREE.Color(0x332e2a);
  const wallCol = new THREE.Color();
  const bustCol = new THREE.Color();
  const tmp = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const fv = iv / segV;
    const y = yMin + fv * (yMax - yMin);

    for (let iu = 0; iu <= segU; iu++) {
      const fu = iu / segU;
      const x = xMin + fu * (xMax - xMin);
      const ax = Math.abs(x);

      // Authentic rough-chiseled volcanic basalt cave niche wall with horizontal strata
      const micro = fbm3(x * 1.45 + 0.7, y * 1.55, 0.5, 3);
      const fine = fbm3(x * 4.6, y * 5.0, 2.1, 2);
      const strata = Math.sin(y * 3.6 + micro * 2.4) * 0.022;
      let z = -0.02 + micro * 0.068 + fine * 0.016 + strata;
      let ao = 0.44 + micro * 0.16;
      let onBust = 0;

      // Soft wide irregular rock backing strictly anchoring the bust & crowns into the cave wall
      const rockMassD = Math.hypot((x + micro * 0.24) / 2.02, (y - 2.66 + fine * 0.1) / 1.72);
      const rockMass = sStep(rockMassD, 1.05, 0.36);
      z += rockMass * 0.14;
      ao += rockMass * 0.08;

      // Broad mighty sloping shoulders filling the niche width and grounded flush onto the plinth
      const trapLift = 0.26 * Math.exp(-(ax * ax) / 0.42);
      const shoulderTop = 2.08 + trapLift - Math.pow(clamp01(ax / 2.08), 1.95) * 0.62;
      const torsoW = 2.08 - Math.max(0, y - 1.52) * 0.08;
      const torsoMask =
        sStep(torsoW - ax, -0.18, 0.32) *
        sStep(shoulderTop - y, -0.16, 0.3);

      if (torsoMask > 0.001) {
        onBust = torsoMask;
        const nx = clamp01(ax / 2.02);
        const bodyArch = Math.sqrt(Math.max(0.0, 1.0 - Math.pow(nx, 2.55)));
        const baseDepth = 0.86 * bodyArch; // brought slightly forward to seamlessly cradle the neck collar!
        const topRoll = sStep(shoulderTop - y, -0.06, 0.42);
        let bz = baseDepth * (0.64 + 0.36 * topRoll);

        // Broad serene Gupta chest planes + gentle sternum hollow
        const pec = gExp(ax - 0.52, 0.48) * gExp(y - 1.48, 0.38);
        bz += pec * 0.12;
        bz -= gExp(x, 0.18) * gExp(y - 1.42, 0.34) * 0.036;

        // Defined clavicles & suprasternal notch
        const clavY = 1.94 - ax * 0.07;
        const clav = gExp(y - clavY, 0.048) * sStep(1.16 - ax, 0.0, 0.22);
        bz += clav * 0.044;
        bz -= gExp(y - (clavY + 0.09), 0.055) * sStep(0.92 - ax, 0.0, 0.18) * 0.032;

        // Strong outer vertical upper arms dropping down from shoulders to rounded elbows on plinth
        const armX = 1.66;
        const arm = gExp(ax - armX, 0.27) * sStep(1.88 - y, 0.0, 0.24);
        bz += arm * 0.18;

        // Sculpted upper-arm keyura armlets with carved bead relief
        const armlet = gExp(y - 1.38, 0.05) * gExp(ax - armX, 0.25);
        const armBeads = 0.5 + 0.5 * Math.cos(x * 48);
        bz += armlet * (0.052 + 0.018 * armBeads);
        ao -= gExp(y - 1.32, 0.022) * gExp(ax - armX, 0.24) * 0.24;

        // Smooth horizontal bent forearms resting solidly along the lower chest plinth (zero pinched seam)
        const fArmY = 0.78 + 0.05 * Math.exp(-Math.pow(ax - 0.88, 2) / 0.32);
        const fArm =
          gExp(y - fArmY, 0.16) * sStep(1.78 - ax, 0.0, 0.22) * sStep(ax, 0.32, 0.68);
        bz += fArm * 0.15;
        ao -= gExp(y - (fArmY - 0.17), 0.052) * sStep(1.68 - ax, 0.0, 0.22) * 0.22;
        ao += fArm * 0.06;

        // Wrist bracelets (valaya)
        const wrist = gExp(ax - 0.8, 0.055) * gExp(y - fArmY, 0.145);
        bz += wrist * 0.044;

        // Cupped carved hands resting low on plinth holding broad smooth citron & lotus bud (grid-friendly widths!)
        const handHold = gExp(Math.hypot((ax - 0.56) / 0.2, (y - 0.82) / 0.16), 0.88);
        bz += handHold * 0.115;
        // Rounded bijapuraka citron fruit resting on viewer's left palm (-X)
        const citron = gExp(Math.hypot((x + 0.52) / 0.17, (y - 1.02) / 0.16), 0.88);
        bz += citron * 0.095;
        ao -= gExp(Math.hypot((x + 0.52) / 0.2, (y - 1.02) / 0.19) - 1.0, 0.28) * 0.2;
        // Graceful lotus stem & fluted lotus bud resting on viewer's right palm (+X)
        const stem =
          gExp(x - (0.52 + (y - 0.86) * 0.1), 0.052) *
          sStep(y, 0.78, 0.92) *
          sStep(y, 1.24, 1.08);
        const lotusBud = gExp(Math.hypot((x - 0.56) / 0.14, (y - 1.16) / 0.18), 0.88);
        const lRibs = 0.5 + 0.5 * Math.cos((x - 0.56) * 32);
        bz += stem * 0.045 + lotusBud * (0.095 + 0.014 * lRibs);
        ao -= gExp(Math.hypot((x - 0.56) / 0.17, (y - 1.16) / 0.21) - 1.0, 0.3) * 0.2;

        // --- CRISP LAYERED CLASSICAL CARVED NECKLACES (graiveyaka, ekavali, hara) ---
        const addBeadedArc = (
          yCenter: number,
          span: number,
          drop: number,
          w: number,
          depth: number,
          freq: number
        ) => {
          const arcY = yCenter - drop * (1 - Math.min(1, (x / span) ** 2));
          const mask = sStep(span - ax, 0.0, 0.14);
          const band = gExp(y - arcY, w) * mask;
          const beads = 0.5 + 0.5 * Math.cos(x * freq);
          bz += band * (depth * (0.72 + 0.42 * beads));
          ao -= gExp(y - (arcY - w * 1.22), w * 0.72) * mask * 0.28;
          ao += band * 0.12;
        };
        // Prominent wide carved collar torque (graiveyaka) seamlessly uniting neck & broad chest!
        addBeadedArc(2.08, 0.92, 0.12, 0.056, 0.095, 46);
        // Inner pearl strand (ekavali)
        addBeadedArc(1.9, 1.06, 0.25, 0.034, 0.058, 68);
        // Sweeping royal hara chest necklace descending directly into lotus pendant
        addBeadedArc(1.82, 1.28, 0.4, 0.038, 0.064, 56);

        // Distinct sculpted central lotus chest pendant
        const pend = gExp(x, 0.15) * gExp(y - 1.38, 0.15);
        const pendPetals = 0.5 + 0.5 * Math.cos(Math.atan2(y - 1.38, x) * 10);
        bz += pend * (0.092 + 0.026 * pendPetals);
        ao -= gExp(Math.hypot(x, y - 1.38) - 0.175, 0.028) * 0.32;

        // Flowing diagonal yajnopavita (sacred thread) carved cleanly over left shoulder across chest
        const threadX = -0.84 + clamp01((2.0 - y) / 1.46) * 1.56;
        const thread =
          gExp(x - threadX, 0.034) * sStep(y, 0.56, 0.68) * sStep(y, 2.04, 1.9);
        bz += thread * 0.048;
        ao -=
          gExp(x - (threadX + 0.038), 0.022) *
          sStep(y, 0.58, 0.7) *
          sStep(y, 2.02, 1.88) *
          0.22;

        const bustZ = bz + micro * 0.011;
        z = Math.max(z, bustZ * torsoMask + z * (1 - torsoMask));
        ao = ao * (1 - torsoMask) + (0.72 + bodyArch * 0.18 + fine * 0.06) * torsoMask;
      }

      // Deep niche shadow framing side pilasters & overhanging rock lintel
      const sideDark = sStep(ax, 1.76, 2.32);
      const topDark = sStep(y, 3.64, 4.24);
      const botContact = sStep(y, 0.7, 0.54);
      ao -= sideDark * 0.3 + topDark * 0.28 + botContact * 0.16;

      const idx = iv * (segU + 1) + iu;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      uvs[idx * 2] = fu * 2.8;
      uvs[idx * 2 + 1] = fv * 2.2;

      const vShade = clamp01(ao);
      wallCol.copy(cDeep).lerp(cWall, sStep(vShade, 0.08, 0.8));
      bustCol
        .copy(cDeep)
        .lerp(cMid, sStep(vShade, 0.16, 0.74))
        .lerp(cHigh, sStep(vShade, 0.7, 1.0) * 0.52);
      tmp.copy(wallCol).lerp(bustCol, onBust);

      colors[idx * 3] = tmp.r;
      colors[idx * 3 + 1] = tmp.g;
      colors[idx * 3 + 2] = tmp.b;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildTrimurtiSadashiva(mats: ElephantaMats): THREE.Group {
  const g = new THREE.Group();
  g.name = 'trimurti-sadashiva';

  const stone = mats.sculpt;
  const accent = mats.sculptAccent;
  const dark = mats.basaltDark;

  // Deep apsidal rock-cut niche framing the monumental 6m-scale relief
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.32, 4.56, 0.44), mats.reliefBack);
  backWall.position.set(0, 2.28, -0.22);
  g.add(backWall);

  // Heavy monolithic overhanging rock lintel & deeply recessed square pilasters
  const topLintel = new THREE.Mesh(new THREE.BoxGeometry(5.96, 0.5, 1.32), dark);
  topLintel.position.set(0, 4.44, 0.34);
  g.add(topLintel);
  [-2.58, 2.58].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.74, 4.4, 1.12), mats.carved);
    pil.position.set(px, 2.2, 0.24);
    g.add(pil);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 1.24), dark);
    cap.position.set(px, 4.02, 0.3);
    g.add(cap);
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.44, 1.22), dark);
    pBase.position.set(px, 0.22, 0.3);
    g.add(pBase);
  });

  // Flanking colossal recessed Dvarapala guardians beside Trimurti pilasters
  [-3.22, 3.22].forEach((gx) => {
    const dNiche = new THREE.Mesh(new THREE.BoxGeometry(1.06, 3.6, 0.34), dark);
    dNiche.position.set(gx, 1.8, 0.04);
    g.add(dNiche);
    const dv = makeDvarapala(1.22, stone, accent, dark);
    dv.position.set(gx, 0.02, 0.2);
    g.add(dv);
  });

  // Stepped low rock-cut ledge grounding the monumental relief solidly into Cave 1 floor
  const baseLedge = new THREE.Mesh(new THREE.BoxGeometry(4.64, 0.46, 1.34), dark);
  baseLedge.position.set(0, 0.23, 0.34);
  g.add(baseLedge);
  const chestPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.14, 1.22), mats.carved);
  chestPlinth.position.set(0, 0.51, 0.34);
  g.add(chestPlinth);

  // --- HERO MESH 1: Unified Continuous Rock-Cut Wall, Broad Grounded Shoulders, Layered Jewellery & Forearms ---
  const torsoWallMesh = new THREE.Mesh(buildUnifiedMaheshmurtiTorsoWallGeo(), mats.trimurtiBasalt);
  torsoWallMesh.name = 'trimurti-torso-wall-relief';
  torsoWallMesh.castShadow = true;
  torsoWallMesh.receiveShadow = true;
  torsoWallMesh.userData.skipAutoUV = true;
  g.add(torsoWallMesh);

  // --- HERO MESH 2: Unified Continuous Three-Faced Sculpted Head & Tall Tiered Jata-Mukuta ---
  const headMesh = new THREE.Mesh(buildUnifiedMaheshmurtiHeadGeo(), mats.trimurtiBasalt);
  headMesh.name = 'trimurti-unified-three-faced-head';
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headMesh.userData.skipAutoUV = true;
  g.add(headMesh);

  return g;
}

// ---------- Rock-Cut Basalt Relief Sculpting Engine (Dedicated to Cave 1 Panels) ----------

type ReliefHeadStyle = 'shiva' | 'parvati' | 'ardhanari' | 'fierce' | 'devotee' | 'ravana' | 'gana' | 'ganesha';
type TorsoVariant = 'maleHeroic' | 'female' | 'ardhanari' | 'gana' | 'fierce';

/** Weld seam normals where a Lathe/parametric mesh wraps around phi = 0 / 2π. */
function weldSeamNormals(geo: THREE.BufferGeometry, uSegs: number, vCount: number, uMajor = false) {
  const nrm = geo.attributes.normal;
  if (!nrm) return;
  for (let v = 0; v < vCount; v++) {
    const i0 = uMajor ? v : v * (uSegs + 1);
    const i1 = uMajor ? uSegs * vCount + v : v * (uSegs + 1) + uSegs;
    if (i1 >= nrm.count) continue;
    const nx = nrm.getX(i0) + nrm.getX(i1);
    const ny = nrm.getY(i0) + nrm.getY(i1);
    const nz = nrm.getZ(i0) + nrm.getZ(i1);
    const len = Math.hypot(nx, ny, nz) || 1;
    nrm.setXYZ(i0, nx / len, ny / len, nz / len);
    nrm.setXYZ(i1, nx / len, ny / len, nz / len);
  }
  nrm.needsUpdate = true;
}

/** Paint authentic Deccan trap weathered basalt vertex colors with directional relief AO onto any sculpted mesh. */
function makeBasaltReliefMesh(
  geo: THREE.BufferGeometry,
  mats: ElephantaMats,
  darkHex = 0x201c18,
  midHex = 0x574e46,
  highHex = 0x7c7063,
  aoBias = 0.0
): THREE.Mesh {
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const cD = new THREE.Color(darkHex);
  const cM = new THREE.Color(midHex);
  const cH = new THREE.Color(highHex);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ny = nrm.getY(i);
    const nz = nrm.getZ(i);
    const n = fbm3(x * 4.8 + 0.9, y * 4.8 - 0.3, z * 4.8 + 0.5, 2);
    const t = clamp01(0.5 + ny * 0.2 + nz * 0.22 + n * 0.19 + aoBias);
    tmp.copy(cD).lerp(cM, sStep(t, 0.12, 0.68)).lerp(cH, sStep(t, 0.68, 1.0) * 0.48);
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(geo, mats.shrineSculpt);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.skipAutoUV = true;
  return mesh;
}

/** Classical sculpted basalt head reusing evalMaheshmurtiFace for Trimurti-grade facial planes, eyes, lips & crowns. */
function makeReliefHead(
  style: ReliefHeadStyle,
  scale: number,
  mats: ElephantaMats,
  tiltZ = 0,
  yawY = 0
): THREE.Group {
  const grp = new THREE.Group();
  const isFem = style === 'parvati';
  const isArd = style === 'ardhanari';
  const isFierce = style === 'fierce' || style === 'ravana';
  const isGana = style === 'gana' || style === 'ganesha';
  const isDev = style === 'devotee';

  const isHero = scale >= 1.1;
  const segU = isHero ? 48 : 30;
  const segV = isHero ? 42 : 24;
  // Classical Elephanta proportions (~1.55:1 with crown, short sturdy neck merging cleanly into torso collar!)
  const yMin = -0.12;
  const yMax = isFem || isGana || isDev ? 0.25 : 0.285;
  const eyeY = 0.032;
  const fScale = 0.19; // eyes +0.032, lips -0.025, chin -0.054, diadem +0.100, crown top +0.241

  const pos = new Float32Array((segU + 1) * (segV + 1) * 3);
  const col = new Float32Array((segU + 1) * (segV + 1) * 3);
  const uv = new Float32Array((segU + 1) * (segV + 1) * 2);
  const idx: number[] = [];

  const cD = new THREE.Color(0x211d1a);
  const cM = new THREE.Color(0x575049);
  const cH = new THREE.Color(0x7c7267);
  const tmp = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const fv = iv / segV;
    const y = yMin + fv * (yMax - yMin);
    for (let iu = 0; iu <= segU; iu++) {
      const fu = iu / segU;
      const th = (fu - 0.5) * Math.PI * 2; // 0 = +Z front
      const ath = Math.abs(th);

      // Smooth classical silhouette: flared neck collar -> full cranial oval -> proud tiered crown
      const wNeck = sStep(y, -0.085, -0.030);
      const wCrown = sStep(y, 0.072, 0.115);
      const rNeck = (isFem ? 0.072 : isGana ? 0.094 : 0.084) + sStep(y, -0.078, -0.12) * 0.036;
      const ct = (y - 0.020) / 0.085;
      const rHead = (isFem ? 0.122 : isGana ? 0.136 : isFierce ? 0.134 : 0.128) * (0.94 + 0.10 * Math.exp(-ct * ct * 1.3));

      let rCrown = 0.08;
      if (isArd) {
        const femBlend = sStep(th, -0.14, 0.14);
        const mTop = 0.283;
        const mT = clamp01((y - 0.085) / (mTop - 0.085));
        const rM = 0.126 * Math.pow(Math.max(0.015, 1 - Math.pow(mT, 2.2)), 0.42);
        const fTop = 0.246;
        const fT = clamp01((y - 0.085) / (fTop - 0.085));
        const rF = 0.124 * Math.pow(Math.max(0.015, 1 - Math.pow(fT, 2.0)), 0.44);
        rCrown = rM * (1 - femBlend) + rF * femBlend;
      } else {
        const top = isFem || isGana || isDev ? 0.246 : 0.283;
        const kT = clamp01((y - 0.085) / (top - 0.085));
        rCrown = (isFem ? 0.124 : isGana ? 0.132 : 0.128) * Math.pow(Math.max(0.015, 1 - Math.pow(kT, 2.2)), 0.42);
      }

      let r = rNeck * (1 - wNeck) + rHead * wNeck;
      r = r * (1 - wCrown) + rCrown * wCrown;
      let ao = 0.80;

      // Directly sample Trimurti's proven sculpted face & crown relief at exact 1:1 cylindrical aspect ratio!
      if (ath < 1.38 && y > -0.095) {
        const uFace = th * 0.62;
        const vFace = (y - eyeY) / fScale;
        const fW = sStep(ath, 1.32, 0.72);
        let fRes: { dr: number; ao: number; ornament: number };
        if (isArd) {
          const fm = evalMaheshmurtiFace(uFace, vFace, 'tatpurusha');
          const ff = evalMaheshmurtiFace(uFace, vFace, 'vamadeva');
          const b = sStep(th, -0.09, 0.09);
          fRes = {
            dr: fm.dr * (1 - b) + ff.dr * b,
            ao: fm.ao * (1 - b) + ff.ao * b,
            ornament: fm.ornament * (1 - b) + ff.ornament * b,
          };
        } else if (isFem) {
          fRes = evalMaheshmurtiFace(uFace, vFace, 'vamadeva');
        } else if (isFierce) {
          fRes = evalMaheshmurtiFace(uFace, vFace, 'aghora');
        } else {
          fRes = evalMaheshmurtiFace(uFace, vFace, 'tatpurusha');
        }
        r += fRes.dr * fScale * 0.92 * fW;
        ao = ao * (1 - fW) + fRes.ao * fW + fRes.ornament * 0.08 * fW;
      }

      // Elongated earlobes + circular kundala earrings flanking the cheeks
      const eD = Math.abs(ath - 1.38);
      if (eD < 0.34 && y > -0.088 && y < 0.055) {
        const ear = gExp(eD, 0.13) * gExp(y + 0.012, 0.048);
        const isPatra = isFem || (isArd && th > 0);
        const disc = gExp(Math.hypot(eD / (isPatra ? 0.18 : 0.15), (y + 0.048) / (isPatra ? 0.028 : 0.024)), 0.85);
        r += ear * 0.018 + disc * (isPatra ? 0.026 : 0.020);
        ao -= gExp(eD - 0.16, 0.06) * 0.10;
      }

      // Coiled matted locks wrapping behind cheeks/head
      if (ath > 1.52 && y > -0.095 && y < 0.10) {
        const curl = 0.5 + 0.5 * Math.cos(th * 16 + y * 42);
        r += curl * 0.012;
        ao -= (1 - curl) * 0.10;
      }

      const micro = fbm3(th * 3.0, y * 16, r * 14, 2);
      const rf = Math.max(0.018, r + micro * 0.002);
      const vi = iv * (segU + 1) + iu;
      pos[vi * 3] = rf * Math.sin(th) * (isGana ? 1.06 : 1.02);
      pos[vi * 3 + 1] = y;
      pos[vi * 3 + 2] = rf * Math.cos(th) * 0.94;
      uv[vi * 2] = fu * 2;
      uv[vi * 2 + 1] = fv * 2;

      const val = clamp01(ao + micro * 0.06 + Math.cos(th) * 0.08);
      tmp.copy(cD).lerp(cM, sStep(val, 0.18, 0.68)).lerp(cH, sStep(val, 0.64, 0.98) * 0.62);
      col[vi * 3] = tmp.r;
      col[vi * 3 + 1] = tmp.g;
      col[vi * 3 + 2] = tmp.b;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  weldSeamNormals(geo, segU, segV + 1, false);

  const headMesh = new THREE.Mesh(geo, mats.shrineSculpt);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headMesh.userData.skipAutoUV = true;
  grp.add(headMesh);

  // Subtle carved crescent moon (candrakala) on Shiva & Ardhanari left crown
  if (style === 'shiva' || style === 'ardhanari') {
    const moon = makeBasaltReliefMesh(new THREE.TorusGeometry(0.036, 0.0085, 6, 14, Math.PI * 1.15), mats, 0x26221e, 0x675d52, 0x8e8173, 0.12);
    moon.position.set(isArd ? -0.068 : -0.062, 0.175, 0.095);
    moon.rotation.set(0.15, -0.35, -0.95);
    grp.add(moon);
  }

  // Graceful sculpted side hair chignon (dhammilla) for Parvati / right side of Ardhanari
  if (isFem || isArd) {
    const bun = makeBasaltReliefMesh(new THREE.SphereGeometry(isArd ? 0.062 : 0.078, 12, 9), mats, 0x201c18, 0x524a42, 0x766b5f);
    bun.scale.set(1.02, 0.85, 0.72);
    bun.position.set(isArd ? 0.105 : 0.098, isArd ? 0.12 : 0.105, -0.015);
    grp.add(bun);
  }

  // Carved Ganesha curved trunk + broad elephant ears!
  if (style === 'ganesha') {
    const trunkPts = [
      new THREE.Vector3(0, 0.015, 0.115),
      new THREE.Vector3(-0.012, -0.055, 0.165),
      new THREE.Vector3(-0.042, -0.145, 0.158),
      new THREE.Vector3(-0.075, -0.175, 0.132),
    ];
    grp.add(makeBasaltReliefMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trunkPts), 14, 0.026, 8, false), mats, 0x221d19, 0x5c534a, 0x827567));
    [-1, 1].forEach((side) => {
      const ear = makeBasaltReliefMesh(new THREE.SphereGeometry(0.095, 12, 9), mats, 0x201c18, 0x534a42, 0x786c60);
      ear.scale.set(0.95, 1.15, 0.25);
      ear.position.set(side * 0.17, 0.02, 0.0);
      ear.rotation.y = side * -0.35;
      grp.add(ear);
    });
  }

  grp.scale.setScalar(scale);
  grp.rotation.z = tiltZ;
  grp.rotation.y = yawY;
  return grp;
}

interface TorsoResult {
  group: THREE.Group;
  samplePt: (ly: number, theta: number, pad?: number) => THREE.Vector3;
  height: number;
}

/** Parametric high-resolution anatomical rock-cut torso with true pectoral/waist/hip/feminine/ardhanari relief! */
function makeAnatomyTorso(
  variant: TorsoVariant,
  wScale: number,
  hScale: number,
  dScale: number,
  mats: ElephantaMats
): TorsoResult {
  const segU = 28;
  const segV = 20;
  const height = 0.72 * hScale;
  const pos = new Float32Array((segU + 1) * (segV + 1) * 3);
  const uv = new Float32Array((segU + 1) * (segV + 1) * 2);
  const idx: number[] = [];

  const profileR = (v: number, theta: number): { rx: number; rz: number } => {
    const xSin = Math.sin(theta);
    const femMix = variant === 'female' ? 1 : variant === 'ardhanari' ? sStep(xSin, -0.18, 0.18) : 0;

    // Male heroic Gupta-Elephanta proportions: wide shoulders -> tapered waist -> athletic iliac hip
    const mW =
      0.172 * (1 - sStep(v, 0.08, 0.35)) +
      0.158 * sStep(v, 0.08, 0.35) * (1 - sStep(v, 0.35, 0.76)) +
      0.268 * sStep(v, 0.35, 0.78) * (1 - sStep(v, 0.8, 0.99)) +
      0.105 * sStep(v, 0.8, 1.0);
    const mWSmooth =
      v < 0.2 ? 0.178 - v * 0.08 :
      v < 0.76 ? 0.162 + 0.108 * Math.pow(sStep(v, 0.2, 0.76), 1.15) :
      0.27 - 0.168 * Math.pow(sStep(v, 0.76, 1.0), 1.35);
    void mW;

    // Female classical proportions: wide curved hips -> slender cinched waist -> sloped graceful shoulders
    const fWSmooth =
      v < 0.16 ? 0.224 - v * 0.16 :
      v < 0.42 ? 0.198 - 0.062 * sStep(v, 0.14, 0.42) :
      v < 0.76 ? 0.136 + 0.086 * Math.pow(sStep(v, 0.42, 0.76), 1.05) :
      0.222 - 0.132 * Math.pow(sStep(v, 0.76, 1.0), 1.3);

    // Gana stout joyful pot-belly profile
    const gWSmooth = 0.19 + Math.sin(v * Math.PI) * 0.085 - sStep(v, 0.82, 1.0) * 0.09;

    const rBase = variant === 'gana' ? gWSmooth : mWSmooth * (1 - femMix) + fWSmooth * femMix;
    const rx = rBase * 1.12 * wScale;
    let rz = rBase * 0.68 * dScale;

    // Sculpt anatomical front planes (cos(theta) > 0)
    const front = Math.max(0, Math.cos(theta));
    if (front > 0.05) {
      if (variant === 'gana') {
        rz += gExp(v - 0.36, 0.24) * front * 0.075 * dScale;
      } else {
        // Male broad pectoral plate + central sternum groove + clavicle ridge
        const mPec = (1 - femMix) * gExp(v - 0.67, 0.11) * gExp(Math.abs(xSin) - 0.42, 0.32) * front * 0.026 * dScale;
        const mSternum = -(1 - femMix) * gExp(v - 0.67, 0.11) * gExp(xSin, 0.14) * front * 0.012 * dScale;
        // Full rounded sculpted feminine breast (appears on Parvati & RIGHT half of Ardhanarishvara!)
        const fBreastCenter = variant === 'ardhanari' ? 0.42 : 0.4;
        const fSideMask = variant === 'ardhanari' ? sStep(xSin, 0.04, 0.22) : 1;
        const fBreast = femMix * fSideMask * gExp(Math.hypot((Math.abs(xSin) - fBreastCenter) / 0.34, (v - 0.64) / 0.125), 0.92) * front * 0.082 * dScale;
        const belly = gExp(v - 0.24, 0.16) * gExp(xSin, 0.65) * front * (0.018 * (1 - femMix) + 0.012 * femMix) * dScale;
        const clav = gExp(v - 0.84, 0.035) * gExp(Math.abs(xSin) - 0.42, 0.28) * front * 0.01 * dScale;
        rz += mPec + mSternum + fBreast + belly + clav;
      }
    }
    return { rx, rz };
  };

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const y = v * height;
    for (let iu = 0; iu <= segU; iu++) {
      const fu = iu / segU;
      const th = (fu - 0.5) * Math.PI * 2;
      const { rx, rz } = profileR(v, th);
      // Slight gentle hip asymmetry on Ardhanarishvara (Parvati right hip sits slightly fuller)
      const hipShift = variant === 'ardhanari' ? sStep(v, 0.45, 0.0) * 0.025 * wScale : 0;
      const micro = fbm3(Math.sin(th) * 3.1, v * 5.2, Math.cos(th) * 3.1, 2) * 0.004;
      const vi = iv * (segU + 1) + iu;
      pos[vi * 3] = (rx + micro) * Math.sin(th) + hipShift;
      pos[vi * 3 + 1] = y;
      pos[vi * 3 + 2] = (rz + micro) * Math.cos(th);
      uv[vi * 2] = fu * 2;
      uv[vi * 2 + 1] = v * 2;
    }
  }
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  weldSeamNormals(geo, segU, segV + 1, false);

  const grp = new THREE.Group();
  grp.add(makeBasaltReliefMesh(geo, mats, 0x201c18, 0x574e46, 0x7e7264));

  const samplePt = (ly: number, theta: number, pad = 1.035): THREE.Vector3 => {
    const v = clamp01(ly / height);
    const { rx, rz } = profileR(v, theta);
    const hipShift = variant === 'ardhanari' ? sStep(v, 0.45, 0.0) * 0.025 * wScale : 0;
    return new THREE.Vector3(rx * pad * Math.sin(theta) + hipShift, ly, rz * pad * Math.cos(theta));
  };

  // Fitted graiveyaka torque collar hugging base of neck
  const colPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const th = (i / 14 - 0.5) * Math.PI * 1.04;
    colPts.push(samplePt(height * (0.93 - Math.cos(th) * 0.065), th, 1.055));
  }
  grp.add(makeBasaltReliefMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(colPts), 16, 0.015 * Math.max(wScale, hScale), 7, false), mats, 0x28231d, 0x6f6457, 0x948777, 0.14));

  // Fitted draped beaded hara chest necklace
  const haraPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const th = (i / 14 - 0.5) * Math.PI * 0.88;
    const ly = height * (0.89 - Math.pow(Math.max(0, Math.cos(th * 0.94)), 1.25) * 0.21);
    haraPts.push(samplePt(ly, th, 1.055));
  }
  grp.add(makeBasaltReliefMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(haraPts), 16, 0.012 * Math.max(wScale, hScale), 7, false), mats, 0x28231d, 0x6c6155, 0x908273, 0.12));

  // Diagonal yajnopavita sacred thread (male & ardhanari masculine side!)
  if (variant === 'maleHeroic' || variant === 'fierce' || variant === 'ardhanari') {
    const sPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const ly = height * (0.88 * (1 - u) + 0.08 * u);
      const th = variant === 'ardhanari' ? -0.95 * (1 - u) + 0.08 * u : -0.92 * (1 - u) + 1.0 * u;
      sPts.push(samplePt(ly, th, 1.045));
    }
    grp.add(makeBasaltReliefMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sPts), 18, 0.011 * Math.max(wScale, hScale), 7, false), mats, 0x29241e, 0x6f6457, 0x928475, 0.1));
  }

  // Smooth deltoid shoulder caps so limbs blend organically
  [-1, 1].forEach((side) => {
    const isRightFem = variant === 'female' || (variant === 'ardhanari' && side > 0);
    const del = makeBasaltReliefMesh(new THREE.SphereGeometry((isRightFem ? 0.068 : 0.084) * Math.min(wScale, hScale), 12, 10), mats);
    del.scale.set(1.05, 0.9, 0.85);
    del.position.set(side * (isRightFem ? 0.215 : 0.255) * wScale, height * 0.78, 0);
    grp.add(del);
  });

  return { group: grp, samplePt, height };
}

/** Smoothly tapered anatomical limb with muscular swells, rounded cap ends, and optional carved hand/foot/armlet. */
function makeAnatomyLimb(
  pts: [number, number, number][],
  rStart: number,
  rMid: number,
  rEnd: number,
  mats: ElephantaMats,
  opts?: { armlet?: boolean; anklet?: boolean; hand?: 'open' | 'grip' | 'abhaya' | 'anjali' | 'none'; foot?: boolean }
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const tSegs = 14;
  const rSegs = 9;
  const rs = rStart * 1.22;
  const rm = rMid * 1.22;
  const re = rEnd * 1.20;
  const geo = new THREE.TubeGeometry(curve, tSegs, 1, rSegs, false);
  const pos = geo.attributes.position;
  const c = new THREE.Vector3();
  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    curve.getPointAt(t, c);
    const rad = t < 0.5 ? rs + (rm - rs) * (t * 2) : rm + (re - rm) * ((t - 0.5) * 2);
    for (let j = 0; j <= rSegs; j++) {
      const vi = i * (rSegs + 1) + j;
      pos.setXYZ(vi, c.x + (pos.getX(vi) - c.x) * rad, c.y + (pos.getY(vi) - c.y) * rad, c.z + (pos.getZ(vi) - c.z) * rad);
    }
  }
  geo.computeVertexNormals();
  g.add(makeBasaltReliefMesh(geo, mats));

  // Rounded start joint cap embedded solidly inside torso/socket
  const startCap = makeBasaltReliefMesh(new THREE.SphereGeometry(rs * 1.02, 9, 7), mats);
  startCap.position.set(pts[0][0], pts[0][1], pts[0][2]);
  g.add(startCap);

  // Carved keyura armlet at upper-arm station
  if (opts?.armlet) {
    const p = curve.getPointAt(0.28);
    const tan = curve.getTangentAt(0.28);
    const armlet = makeBasaltReliefMesh(new THREE.TorusGeometry((rs * 0.44 + rm * 0.56) * 1.06, rs * 0.14, 6, 12), mats, 0x2a241f, 0x706558, 0x928475, 0.14);
    armlet.position.copy(p);
    armlet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    g.add(armlet);
  }

  // Carved nupura anklet at lower-leg station
  const end = pts[pts.length - 1];
  if (opts?.anklet) {
    const p = curve.getPointAt(0.92);
    const tan = curve.getTangentAt(0.92);
    const ank = makeBasaltReliefMesh(new THREE.TorusGeometry(re * 1.12, re * 0.18, 6, 12), mats, 0x2a241f, 0x6f6457, 0x918373, 0.12);
    ank.position.copy(p);
    ank.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
    g.add(ank);
  }

  // Sculpted hand / mudra (palm + thumb + curved finger wedge — never bare severed tubes!)
  if (opts?.hand && opts.hand !== 'none') {
    const tan = curve.getTangentAt(1);
    const hGrp = new THREE.Group();
    const palm = makeBasaltReliefMesh(new THREE.SphereGeometry(rEnd * 1.08, 10, 8), mats);
    palm.scale.set(0.95, 1.38, 0.58);
    hGrp.add(palm);
    if (opts.hand === 'open' || opts.hand === 'abhaya' || opts.hand === 'anjali') {
      for (let f = -1; f <= 1; f++) {
        const finger = makeBasaltReliefMesh(new THREE.CylinderGeometry(rEnd * 0.18, rEnd * 0.22, rEnd * 1.35, 6), mats);
        finger.position.set(f * rEnd * 0.36, rEnd * 1.15, 0.005);
        hGrp.add(finger);
      }
      const thumb = makeBasaltReliefMesh(new THREE.CylinderGeometry(rEnd * 0.18, rEnd * 0.24, rEnd * 0.95, 6), mats);
      thumb.position.set(-rEnd * 0.78, rEnd * 0.3, 0.01);
      thumb.rotation.z = 0.65;
      hGrp.add(thumb);
    }
    hGrp.position.set(end[0], end[1], end[2]);
    hGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    g.add(hGrp);
  }

  // Grounded carved bare foot with heel, arch & toes
  if (opts?.foot) {
    const f = makeBasaltReliefMesh(new THREE.BoxGeometry(rEnd * 2.1, rEnd * 0.85, rEnd * 3.4), mats, 0x201c18, 0x554c43, 0x776b5e);
    f.position.set(end[0], Math.max(0.3, end[1]), end[2] + rEnd * 0.75);
    g.add(f);
  }

  return g;
}

/** Flowing sculpted antariya dhoti / silk saree skirt with carved vertical pleats, mekhala girdle & sash drape. */
function makeDrapedGarment(
  width: number,
  length: number,
  depth: number,
  mats: ElephantaMats,
  mode: 'dhoti' | 'saree' | 'ardhanari' = 'dhoti',
  swayX = 0
): THREE.Group {
  const g = new THREE.Group();
  const rSeg = 30;
  const hSeg = 14;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];

  for (let iv = 0; iv <= hSeg; iv++) {
    const v = iv / hSeg; // 0 = waist top, 1 = hem bottom
    const y = -v * length;
    for (let iu = 0; iu <= rSeg; iu++) {
      const fu = iu / rSeg;
      const th = (fu - 0.5) * Math.PI * 2;
      const femMix = mode === 'saree' ? 1 : mode === 'ardhanari' ? sStep(Math.sin(th), -0.18, 0.18) : 0;
      const effLenScale = mode === 'ardhanari' ? 0.62 * (1 - femMix) + 1.0 * femMix : 1;
      const yy = y * effLenScale;
      const flare = 0.92 + Math.sin(v * Math.PI * 0.75) * (0.18 + 0.14 * femMix);
      const pleat = Math.cos(th * (mode === 'saree' ? 18 : 14)) * 0.014 * Math.pow(v, 0.7);
      const rx = (width * 0.5 * flare + pleat) * Math.sin(th) + swayX * v * v;
      const rz = (depth * 0.5 * flare + pleat * 0.8) * Math.cos(th);
      pos.push(rx, yy, rz);
      uv.push(fu * 2, v * 2);
    }
  }
  for (let iv = 0; iv < hSeg; iv++) {
    for (let iu = 0; iu < rSeg; iu++) {
      const a = iv * (rSeg + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (rSeg + 1) + iu;
      const d = c + 1;
      idx.push(a, c, d, a, d, b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  weldSeamNormals(geo, rSeg, hSeg + 1, false);
  g.add(makeBasaltReliefMesh(geo, mats, 0x201c18, 0x5c534a, 0x807467));

  // Ornate carved mekhala hip girdle + central lotus clasp
  const belt = makeBasaltReliefMesh(new THREE.TorusGeometry(width * 0.48, 0.028, 8, 22), mats, 0x2a241f, 0x706558, 0x928475, 0.14);
  belt.rotation.x = Math.PI / 2 - 0.06;
  belt.scale.set(1.0, (depth / width) * 1.05, 1.0);
  belt.position.y = -0.02;
  g.add(belt);
  const clasp = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.044, 0.044, 0.036, 10), mats, 0x2c2620, 0x73685b, 0x968878, 0.16);
  clasp.rotation.x = Math.PI / 2;
  clasp.position.set(0, -0.02, depth * 0.48);
  g.add(clasp);

  // Flowing tapered central sash fold (urudama)
  const sH = Math.min(0.46, length * 0.78);
  const sash = new THREE.Shape();
  sash.moveTo(-0.048, 0);
  sash.lineTo(0.048, 0);
  sash.lineTo(0.036 + swayX * 0.35, -sH * 0.8);
  sash.quadraticCurveTo(swayX * 0.4, -sH, -0.036 + swayX * 0.35, -sH * 0.8);
  sash.closePath();
  const sGeo = new THREE.ExtrudeGeometry(sash, { depth: 0.024, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.007, bevelSegments: 2 });
  const sashMesh = makeBasaltReliefMesh(sGeo, mats, 0x231e1b, 0x62584d, 0x867a6c, 0.1);
  sashMesh.position.set(0, -0.04, depth * 0.44);
  g.add(sashMesh);
  return g;
}

/** Sculpted rock-cut trishula (trident) weapon prop. */
function makeTrishula(from: [number, number, number], to: [number, number, number], scale: number, mats: ElephantaMats): THREE.Group {
  const g = new THREE.Group();
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const unit = dir.clone().normalize();
  const shaft = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.022 * scale, 0.024 * scale, len, 8), mats, 0x24201b, 0x63594d, 0x877a6b, 0.1);
  shaft.position.copy(a).addScaledVector(unit, len * 0.5);
  shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
  g.add(shaft);
  const headGrp = new THREE.Group();
  headGrp.position.copy(b);
  headGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
  const cProng = makeBasaltReliefMesh(new THREE.ConeGeometry(0.028 * scale, 0.28 * scale, 6), mats, 0x26221d, 0x6e6357, 0x928475, 0.15);
  cProng.position.y = 0.12 * scale;
  headGrp.add(cProng);
  [-1, 1].forEach((side) => {
    const pCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.02 * scale, 0),
      new THREE.Vector3(side * 0.11 * scale, 0.04 * scale, 0),
      new THREE.Vector3(side * 0.1 * scale, 0.22 * scale, 0),
    ]);
    headGrp.add(makeBasaltReliefMesh(new THREE.TubeGeometry(pCurve, 10, 0.017 * scale, 6, false), mats, 0x26221d, 0x6c6155, 0x908273, 0.14));
  });
  g.add(headGrp);
  return g;
}

/** Flying celestial vidyadhara emerging from layered sculpted stone cloud scrolls in upper panel corners. */
function makeVidyadharaRelief(x: number, y: number, side: -1 | 1, scale: number, mats: ElephantaMats): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, 0.14);
  // Three clustered overlapping low-profile carved cloud scrolls tucked into the backwall
  [
    [side * 0.16, -0.05, 0.0, 0.18, 0.095, 0.06],
    [0.0, -0.08, 0.01, 0.22, 0.11, 0.065],
    [side * -0.15, -0.1, 0.015, 0.15, 0.085, 0.055],
  ].forEach(([cx, cy, cz, sx, sy, sz]) => {
    const lobe = makeBasaltReliefMesh(new THREE.SphereGeometry(1, 10, 8), mats, 0x221d19, 0x4b433b, 0x6c6155, -0.06);
    lobe.scale.set(sx * scale, sy * scale, sz * scale);
    lobe.position.set(cx * scale, cy * scale, cz);
    g.add(lobe);
  });
  // Swept flying torso leaning inward toward central deity
  const lean = side * 0.42;
  const body = makeAnatomyTorso('maleHeroic', 0.42 * scale, 0.44 * scale, 0.40 * scale, mats);
  body.group.position.set(side * -0.02 * scale, -0.04 * scale, 0.04);
  body.group.rotation.z = lean;
  g.add(body.group);
  // Head seated flush into torso neck collar along leaned axis
  const topX = side * -0.02 * scale - Math.sin(lean) * (body.height - 0.02 * scale);
  const topY = -0.04 * scale + Math.cos(lean) * (body.height - 0.02 * scale);
  const hd = makeReliefHead('devotee', 0.48 * scale, mats, side * 0.24, side * -0.32);
  hd.position.set(topX, topY, 0.055);
  g.add(hd);
  // Reaching arm offering garland toward deity
  g.add(makeAnatomyLimb([[side * -0.10 * scale, 0.16 * scale, 0.05], [side * -0.32 * scale, 0.20 * scale, 0.07], [side * -0.44 * scale, 0.10 * scale, 0.08]], 0.028 * scale, 0.023 * scale, 0.019 * scale, mats, { hand: 'open' }));
  return g;
}

/** Sculpted carved lotus halo / prabhamandala behind deity head. */
function makePrabhavaliHalo(radius: number, x: number, y: number, mats: ElephantaMats): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, 0.08);
  const outer = makeBasaltReliefMesh(new THREE.TorusGeometry(radius, 0.036, 8, 28), mats, 0x221d19, 0x4b433b, 0x675c51, -0.06);
  outer.scale.set(1, 1, 0.48);
  g.add(outer);
  const disc = makeBasaltReliefMesh(new THREE.CylinderGeometry(radius - 0.015, radius - 0.015, 0.032, 24), mats, 0x1b1714, 0x3b352f, 0x50473f, -0.12);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);
  return g;
}

/** Sculpted carved recessed basalt niche matching Elephanta Cave 1's excavated pilastered chambers. */
function makePanelFrame(w: number, h: number, mats: ElephantaMats): THREE.Group {
  const f = new THREE.Group();
  // Slightly undulating rough-chiseled monolithic basalt backwall
  const backGeo = new THREE.BoxGeometry(w, h, 0.24, 18, 16, 1);
  const bp = backGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    if (bp.getZ(i) > 0) {
      const vx = bp.getX(i), vy = bp.getY(i);
      const und = fbm3(vx * 1.4 + 2.1, vy * 1.2 - 0.4, 0.5, 2) * 0.045;
      bp.setZ(i, bp.getZ(i) + und);
    }
  }
  backGeo.computeVertexNormals();
  const recess = makeBasaltReliefMesh(backGeo, mats, 0x191613, 0x38322c, 0x4d453d, -0.14);
  recess.position.set(0, h / 2, -0.1);
  f.add(recess);

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.62, 0.34, 0.6), mats.basaltDark);
  lintel.position.set(0, h + 0.14, 0.14);
  f.add(lintel);

  [-w / 2 - 0.17, w / 2 + 0.17].forEach((px) => {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.34, h + 0.06, 0.5), mats.shrineBasalt);
    pil.position.set(px, h / 2, 0.11);
    f.add(pil);
    const pilBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.56), mats.basaltDark);
    pilBase.position.set(px, 0.15, 0.14);
    f.add(pilBase);
    const pilCap = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.56), mats.basaltDark);
    pilCap.position.set(px, h - 0.06, 0.14);
    f.add(pilCap);
  });
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.46, 0.28, 0.68), mats.basaltDark);
  sill.position.set(0, 0.14, 0.18);
  f.add(sill);
  return f;
}

/** 1. NATARAJA — Dynamic cosmic Tandava dance with 8 sculpted arms, Ganesha, musicians & flying celestials. */
function makeNatarajaPanel(mats: ElephantaMats): THREE.Group {
  const g = makePanelFrame(3.25, 3.45, mats);
  g.name = 'panel-nataraja';

  g.add(makePrabhavaliHalo(0.52, 0.02, 2.38, mats));
  // Carved lotus pedestal beneath Shiva's dancing feet
  const dais = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.58, 0.66, 0.14, 20), mats, 0x1d1916, 0x453e37, 0x62584d);
  dais.position.set(0.02, 0.34, 0.24);
  g.add(dais);

  // Dynamic wide bent ardhamandali dance legs (shifted hips right for kinetic sway!)
  g.add(makeAnatomyLimb([[-0.15, 1.18, 0.22], [-0.48, 0.84, 0.28], [-0.36, 0.4, 0.24]], 0.095, 0.072, 0.048, mats, { anklet: true, foot: true }));
  g.add(makeAnatomyLimb([[0.22, 1.18, 0.22], [0.5, 0.8, 0.3], [0.38, 0.4, 0.24]], 0.095, 0.072, 0.048, mats, { anklet: true, foot: true }));

  const dhoti = makeDrapedGarment(0.58, 0.56, 0.34, mats, 'dhoti', 0.12);
  dhoti.position.set(0.03, 1.24, 0.23);
  g.add(dhoti);

  const torso = makeAnatomyTorso('maleHeroic', 1.0, 1.12, 0.94, mats);
  torso.group.position.set(0.03, 1.2, 0.23);
  torso.group.rotation.z = -0.08;
  g.add(torso.group);

  // 8 anatomically rooted sculpted arms radiating smoothly in a cosmic wheel
  // Left side (viewer left)
  g.add(makeAnatomyLimb([[-0.18, 1.88, 0.23], [-0.58, 2.34, 0.22], [-0.74, 2.74, 0.2]], 0.058, 0.044, 0.036, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[-0.2, 1.84, 0.24], [-0.66, 2.04, 0.25], [-0.94, 1.98, 0.24]], 0.056, 0.042, 0.035, mats, { armlet: true, hand: 'open' }));
  g.add(makeAnatomyLimb([[-0.18, 1.78, 0.26], [-0.46, 1.56, 0.32], [0.16, 1.46, 0.38]], 0.058, 0.044, 0.036, mats, { armlet: true, hand: 'open' })); // iconic gajahasta!
  g.add(makeAnatomyLimb([[-0.16, 1.72, 0.22], [-0.54, 1.44, 0.23], [-0.66, 1.14, 0.22]], 0.05, 0.038, 0.032, mats, { hand: 'grip' }));

  // Right side (viewer right)
  g.add(makeAnatomyLimb([[0.28, 1.86, 0.23], [0.68, 2.32, 0.22], [0.8, 2.72, 0.2]], 0.058, 0.044, 0.036, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[0.3, 1.8, 0.24], [0.72, 2.02, 0.25], [0.96, 1.96, 0.24]], 0.056, 0.042, 0.035, mats, { armlet: true, hand: 'abhaya' }));
  g.add(makeAnatomyLimb([[0.28, 1.74, 0.25], [0.64, 1.54, 0.28], [0.82, 1.34, 0.26]], 0.054, 0.042, 0.034, mats, { hand: 'open' }));
  g.add(makeAnatomyLimb([[0.24, 1.68, 0.22], [0.56, 1.38, 0.22], [0.66, 1.12, 0.22]], 0.05, 0.038, 0.032, mats, { hand: 'grip' }));

  // Sacred axe (parashu) & coiled cobra (naga) in upper hands
  g.add(makeTrishula([-0.74, 2.48, 0.2], [-0.78, 2.95, 0.2], 0.65, mats));
  const cobra = makeBasaltReliefMesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.76, 2.66, 0.2), new THREE.Vector3(0.92, 2.86, 0.22), new THREE.Vector3(0.66, 2.96, 0.22)]), 12, 0.022, 6, false),
    mats
  );
  g.add(cobra);

  // Rhythmic sculpted Shiva head seated flush onto torso trapezius collar
  const head = makeReliefHead('shiva', 1.48, mats, -0.07, 0.05);
  head.position.set(0.09, 2.13, 0.24);
  g.add(head);

  // Documented supporting figures: Ganesha on lower left (with dancing arms & modaka bowl), drummer gana on lower right (grounded + mridanga drum)
  const ganBody = makeAnatomyTorso('gana', 0.66, 0.62, 0.7, mats);
  ganBody.group.position.set(-1.08, 0.56, 0.2);
  g.add(ganBody.group);
  g.add(makeAnatomyLimb([[-1.18, 0.6, 0.22], [-1.24, 0.42, 0.24], [-1.18, 0.3, 0.22]], 0.058, 0.044, 0.034, mats, { foot: true }));
  g.add(makeAnatomyLimb([[-0.98, 0.6, 0.22], [-0.92, 0.42, 0.24], [-0.96, 0.3, 0.22]], 0.058, 0.044, 0.034, mats, { foot: true }));
  g.add(makeAnatomyLimb([[-1.24, 0.9, 0.22], [-1.36, 0.78, 0.25], [-1.28, 0.66, 0.28]], 0.036, 0.028, 0.022, mats, { hand: 'open' }));
  g.add(makeAnatomyLimb([[-0.92, 0.9, 0.22], [-0.82, 0.8, 0.26], [-0.9, 0.74, 0.3]], 0.036, 0.028, 0.022, mats, { hand: 'grip' }));
  const ganHd = makeReliefHead('ganesha', 0.86, mats, 0.04, 0.20);
  ganHd.position.set(-1.08, 1.07, 0.21);
  g.add(ganHd);

  const musBody = makeAnatomyTorso('maleHeroic', 0.56, 0.62, 0.58, mats);
  musBody.group.position.set(1.08, 0.62, 0.2);
  g.add(musBody.group);
  g.add(makeAnatomyLimb([[0.99, 0.64, 0.2], [0.88, 0.44, 0.26], [0.98, 0.31, 0.23]], 0.054, 0.042, 0.032, mats, { foot: true }));
  g.add(makeAnatomyLimb([[1.17, 0.64, 0.2], [1.28, 0.44, 0.26], [1.18, 0.31, 0.23]], 0.054, 0.042, 0.032, mats, { foot: true }));
  const drum = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.08, 0.08, 0.32, 12), mats, 0x24201b, 0x5c5349, 0x7e7264);
  drum.rotation.z = Math.PI / 2 - 0.12;
  drum.position.set(1.08, 0.70, 0.31);
  g.add(drum);
  g.add(makeAnatomyLimb([[0.94, 0.96, 0.22], [0.86, 0.78, 0.27], [0.96, 0.72, 0.32]], 0.036, 0.028, 0.022, mats, { hand: 'grip' }));
  g.add(makeAnatomyLimb([[1.22, 0.96, 0.22], [1.3, 0.78, 0.27], [1.2, 0.72, 0.32]], 0.036, 0.028, 0.022, mats, { hand: 'grip' }));
  const musHd = makeReliefHead('devotee', 0.78, mats, 0, -0.25);
  musHd.position.set(1.08, 1.12, 0.21);
  g.add(musHd);

  // Flying celestial vidyadharas framing upper corners
  g.add(makeVidyadharaRelief(-1.12, 2.94, -1, 0.92, mats));
  g.add(makeVidyadharaRelief(1.12, 2.94, 1, 0.92, mats));
  return g;
}

/** 2. ARDHANARISHVARA — ONE unified half-Shiva (left), half-Parvati (right) relief leaning onto Nandi bull. */
function makeArdhanarishvaraPanel(mats: ElephantaMats): THREE.Group {
  const g = makePanelFrame(3.25, 3.55, mats);
  g.name = 'panel-ardhanarishvara';

  g.add(makePrabhavaliHalo(0.56, 0.08, 2.48, mats));

  // Standing graceful tribhanga legs (muscular straight Shiva leg left / gently curved Parvati leg right)
  g.add(makeAnatomyLimb([[-0.08, 1.26, 0.22], [-0.1, 0.78, 0.24], [-0.08, 0.32, 0.22]], 0.095, 0.072, 0.048, mats, { anklet: true, foot: true }));
  g.add(makeAnatomyLimb([[0.22, 1.26, 0.22], [0.28, 0.8, 0.25], [0.2, 0.32, 0.22]], 0.088, 0.068, 0.044, mats, { anklet: true, foot: true }));

  // Asymmetric unified half-dhoti (left) & flowing pleated saree (right)
  const gar = makeDrapedGarment(0.56, 0.86, 0.34, mats, 'ardhanari', 0.03);
  gar.position.set(0.08, 1.28, 0.23);
  g.add(gar);

  // TRUE SINGLE UNIFIED ASYMMETRIC TORSO (Shiva chest left / full sculpted Parvati breast right!)
  const torso = makeAnatomyTorso('ardhanari', 1.04, 1.16, 0.98, mats);
  torso.group.position.set(0.08, 1.24, 0.23);
  torso.group.rotation.z = -0.04;
  g.add(torso.group);

  // Shiva's masculine arms (viewer left): upper holding coiled cobra / lower resting authoritatively on Nandi!
  g.add(makeAnatomyLimb([[-0.18, 1.98, 0.23], [-0.58, 2.34, 0.24], [-0.72, 2.66, 0.23]], 0.058, 0.044, 0.036, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[-0.18, 1.92, 0.25], [-0.48, 1.56, 0.28], [-0.56, 1.12, 0.26]], 0.06, 0.046, 0.038, mats, { armlet: true, hand: 'open' }));
  g.add(makeTrishula([-0.72, 2.28, 0.21], [-0.76, 3.04, 0.21], 0.72, mats));

  // Parvati's feminine arms (viewer right): upper holding circular mirror (darpana) / lower holding saree fold
  g.add(makeAnatomyLimb([[0.32, 1.94, 0.24], [0.64, 1.72, 0.29], [0.68, 1.48, 0.34]], 0.05, 0.038, 0.032, mats, { armlet: true, hand: 'grip' }));
  const mirror = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.032, 16), mats, 0x2a241f, 0x6f6457, 0x948777, 0.16);
  mirror.rotation.x = Math.PI / 2;
  mirror.position.set(0.68, 1.58, 0.36);
  g.add(mirror);
  g.add(makeAnatomyLimb([[0.3, 1.88, 0.22], [0.58, 1.5, 0.24], [0.46, 1.16, 0.26]], 0.046, 0.036, 0.028, mats, { hand: 'open' }));

  // Unified half-Shiva / half-Parvati head seated flush onto torso shoulders
  const head = makeReliefHead('ardhanari', 1.54, mats, -0.02, 0);
  head.position.set(0.11, 2.22, 0.24);
  g.add(head);

  // Sculpted sacred kneeling Nandi bull on viewer LEFT directly under Shiva's resting hand
  const nandiPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.24, 0.08),
    new THREE.Vector2(0.32, 0.3),
    new THREE.Vector2(0.31, 0.62),
    new THREE.Vector2(0.24, 0.78),
    new THREE.Vector2(0.01, 0.84),
  ];
  const nGeo = new THREE.LatheGeometry(nandiPts, 18);
  nGeo.rotateZ(Math.PI / 2);
  nGeo.scale(1.0, 0.78, 0.72);
  const nBody = makeBasaltReliefMesh(nGeo, mats, 0x1e1a17, 0x524940, 0x75695c);
  nBody.position.set(-0.56, 0.68, 0.2);
  g.add(nBody);
  const nHump = makeBasaltReliefMesh(new THREE.SphereGeometry(0.15, 11, 9), mats, 0x201c18, 0x595047, 0x7d7062);
  nHump.scale.set(0.95, 1.05, 0.75);
  nHump.position.set(-0.7, 0.94, 0.22);
  g.add(nHump);
  const nNeck = makeAnatomyLimb([[-0.76, 0.78, 0.21], [-0.64, 0.93, 0.23], [-0.54, 1.0, 0.25]], 0.135, 0.115, 0.095, mats);
  g.add(nNeck);
  // Sculpted rounded oval Nandi head + tapered muzzle (no boxy cube!)
  const nSkull = makeBasaltReliefMesh(new THREE.SphereGeometry(0.135, 12, 10), mats, 0x211d19, 0x5a5047, 0x7e7264);
  nSkull.scale.set(1.18, 0.92, 0.82);
  nSkull.position.set(-0.52, 1.01, 0.25);
  g.add(nSkull);
  const muzPts = [new THREE.Vector2(0.01, 0), new THREE.Vector2(0.072, 0.02), new THREE.Vector2(0.095, 0.11), new THREE.Vector2(0.112, 0.20), new THREE.Vector2(0.02, 0.24)];
  const muzGeo = new THREE.LatheGeometry(muzPts, 12);
  muzGeo.rotateZ(Math.PI / 2 - 0.28);
  const nMuzzle = makeBasaltReliefMesh(muzGeo, mats, 0x211d19, 0x5d534a, 0x807466);
  nMuzzle.scale.set(1.0, 0.88, 0.84);
  nMuzzle.position.set(-0.34, 0.92, 0.27);
  g.add(nMuzzle);
  const nEar = makeBasaltReliefMesh(new THREE.SphereGeometry(0.068, 8, 6), mats, 0x1e1a17, 0x50473f, 0x72675b);
  nEar.scale.set(1.25, 0.42, 0.45);
  nEar.position.set(-0.62, 1.03, 0.34);
  nEar.rotation.z = 0.42;
  g.add(nEar);
  [-0.06, 0.06].forEach((hz) => {
    const horn = makeBasaltReliefMesh(new THREE.ConeGeometry(0.024, 0.20, 6), mats, 0x27221d, 0x6b6054, 0x8e8072);
    horn.position.set(-0.55, 1.15, 0.24 + hz);
    horn.rotation.z = 0.55;
    g.add(horn);
  });
  g.add(makeAnatomyLimb([[-1.12, 0.62, 0.2], [-1.18, 0.44, 0.22], [-1.06, 0.3, 0.22]], 0.058, 0.046, 0.036, mats));
  g.add(makeAnatomyLimb([[-0.72, 0.62, 0.2], [-0.62, 0.44, 0.22], [-0.72, 0.3, 0.22]], 0.058, 0.046, 0.036, mats));

  // Right-side chauri female attendant grounded cleanly inside pleated saree + seated head
  const att = makeAnatomyTorso('female', 0.52, 0.66, 0.56, mats);
  att.group.position.set(1.14, 0.88, 0.19);
  g.add(att.group);
  const attGar = makeDrapedGarment(0.32, 0.56, 0.20, mats, 'saree');
  attGar.position.set(1.14, 0.90, 0.19);
  g.add(attGar);
  g.add(makeAnatomyLimb([[1.08, 0.90, 0.20], [1.08, 0.56, 0.21], [1.08, 0.32, 0.20]], 0.044, 0.036, 0.028, mats, { foot: true }));
  g.add(makeAnatomyLimb([[1.20, 0.90, 0.20], [1.20, 0.56, 0.21], [1.20, 0.32, 0.20]], 0.044, 0.036, 0.028, mats, { foot: true }));
  g.add(makeAnatomyLimb([[1.02, 1.24, 0.20], [0.94, 1.06, 0.23], [1.02, 0.94, 0.25]], 0.030, 0.024, 0.020, mats, { hand: 'open' }));
  g.add(makeAnatomyLimb([[1.26, 1.24, 0.20], [1.34, 1.06, 0.23], [1.26, 0.94, 0.25]], 0.030, 0.024, 0.020, mats, { hand: 'open' }));
  const attHd = makeReliefHead('parvati', 0.78, mats, 0.04, -0.22);
  attHd.position.set(1.14, 1.42, 0.20);
  g.add(attHd);

  g.add(makeVidyadharaRelief(-1.12, 3.04, -1, 0.88, mats));
  g.add(makeVidyadharaRelief(1.12, 3.04, 1, 0.88, mats));
  return g;
}

/** 3. GANGADHARA — Monumental Shiva receiving triple-stream River Ganga, comforting Parvati & praying Bhagiratha. */
function makeGangadharaPanel(mats: ElephantaMats): THREE.Group {
  const g = makePanelFrame(3.25, 3.55, mats);
  g.name = 'panel-gangadhara';

  g.add(makePrabhavaliHalo(0.5, -0.24, 2.38, mats));

  // Standing monumental Shiva in gentle tribhanga sway
  g.add(makeAnatomyLimb([[-0.34, 1.24, 0.22], [-0.36, 0.78, 0.24], [-0.35, 0.32, 0.22]], 0.09, 0.07, 0.046, mats, { anklet: true, foot: true }));
  g.add(makeAnatomyLimb([[-0.12, 1.24, 0.22], [-0.08, 0.78, 0.24], [-0.1, 0.32, 0.22]], 0.09, 0.07, 0.046, mats, { anklet: true, foot: true }));
  const sGar = makeDrapedGarment(0.54, 0.66, 0.32, mats, 'dhoti');
  sGar.position.set(-0.23, 1.26, 0.23);
  g.add(sGar);
  const sTorso = makeAnatomyTorso('maleHeroic', 0.98, 1.14, 0.94, mats);
  sTorso.group.position.set(-0.23, 1.22, 0.23);
  sTorso.group.rotation.z = -0.04;
  g.add(sTorso.group);

  // Upper right arm lifting braided jata hair lock to catch Ganga; left arm comforting Parvati!
  g.add(makeAnatomyLimb([[-0.46, 1.94, 0.24], [-0.72, 2.34, 0.26], [-0.46, 2.68, 0.28]], 0.056, 0.042, 0.034, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[-0.46, 1.88, 0.22], [-0.68, 1.54, 0.23], [-0.56, 1.24, 0.24]], 0.05, 0.038, 0.032, mats, { hand: 'open' }));
  g.add(makeAnatomyLimb([[0.0, 1.92, 0.24], [0.24, 1.72, 0.28], [0.46, 1.78, 0.31]], 0.054, 0.042, 0.034, mats, { armlet: true, hand: 'open' }));
  g.add(makeAnatomyLimb([[0.02, 1.86, 0.22], [0.26, 1.56, 0.24], [0.16, 1.32, 0.25]], 0.048, 0.038, 0.03, mats, { hand: 'open' }));

  const sHead = makeReliefHead('shiva', 1.48, mats, 0.04, 0.14);
  sHead.position.set(-0.20, 2.18, 0.24);
  g.add(sHead);

  // Iconic triple-stream braided water & celestial goddess Ganga descending into Shiva's jata-mukuta
  [-1, 0, 1].forEach((lane) => {
    const stream = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28 + lane * 0.06, 3.42, 0.18),
      new THREE.Vector3(-0.28 + lane * 0.22, 3.04, 0.24),
      new THREE.Vector3(-0.22 + lane * 0.12, 2.66, 0.25),
    ]);
    g.add(makeBasaltReliefMesh(new THREE.TubeGeometry(stream, 12, lane === 0 ? 0.042 : 0.030, 7, false), mats, 0x221d19, 0x62584d, 0x867a6c, 0.08));
  });
  const gangaTorso = makeAnatomyTorso('female', 0.44, 0.42, 0.40, mats);
  gangaTorso.group.position.set(-0.28, 2.90, 0.23);
  g.add(gangaTorso.group);
  const gangaHd = makeReliefHead('parvati', 0.60, mats, 0.04, 0);
  gangaHd.position.set(-0.28, 3.24, 0.24);
  g.add(gangaHd);

  // Graceful swaying tribhanga Parvati beside Shiva
  g.add(makeAnatomyLimb([[0.48, 1.12, 0.22], [0.58, 0.72, 0.24], [0.48, 0.32, 0.22]], 0.074, 0.056, 0.038, mats, { anklet: true, foot: true }));
  g.add(makeAnatomyLimb([[0.68, 1.12, 0.22], [0.74, 0.72, 0.24], [0.66, 0.32, 0.22]], 0.074, 0.056, 0.038, mats, { anklet: true, foot: true }));
  const pGar = makeDrapedGarment(0.46, 0.78, 0.28, mats, 'saree', 0.05);
  pGar.position.set(0.58, 1.14, 0.23);
  g.add(pGar);
  const pTorso = makeAnatomyTorso('female', 0.84, 0.96, 0.82, mats);
  pTorso.group.position.set(0.56, 1.12, 0.23);
  pTorso.group.rotation.z = 0.08;
  g.add(pTorso.group);
  g.add(makeAnatomyLimb([[0.38, 1.72, 0.24], [0.24, 1.5, 0.26], [0.34, 1.32, 0.28]], 0.044, 0.034, 0.026, mats, { armlet: true, hand: 'open' }));
  g.add(makeAnatomyLimb([[0.68, 1.7, 0.23], [0.84, 1.46, 0.24], [0.76, 1.24, 0.26]], 0.044, 0.034, 0.026, mats, { armlet: true, hand: 'open' }));
  const pHead = makeReliefHead('parvati', 1.24, mats, 0.12, -0.22);
  pHead.position.set(0.49, 1.91, 0.24);
  g.add(pHead);

  // Kneeling King Bhagiratha praying in deep devotion (anjali mudra) at lower left
  const bhTorso = makeAnatomyTorso('maleHeroic', 0.54, 0.58, 0.54, mats);
  bhTorso.group.position.set(-1.02, 0.44, 0.2);
  bhTorso.group.rotation.z = -0.10;
  g.add(bhTorso.group);
  g.add(makeAnatomyLimb([[-1.12, 0.46, 0.22], [-0.94, 0.34, 0.28], [-1.14, 0.32, 0.22]], 0.056, 0.046, 0.034, mats, { foot: true }));
  g.add(makeAnatomyLimb([[-1.14, 0.80, 0.22], [-0.96, 0.72, 0.30], [-0.90, 0.84, 0.34]], 0.036, 0.028, 0.022, mats, { hand: 'anjali' }));
  g.add(makeAnatomyLimb([[-0.90, 0.80, 0.22], [-0.84, 0.74, 0.30], [-0.88, 0.84, 0.34]], 0.036, 0.028, 0.022, mats, { hand: 'anjali' }));
  const bhHead = makeReliefHead('devotee', 0.76, mats, -0.14, 0.32);
  bhHead.position.set(-0.98, 0.91, 0.21);
  g.add(bhHead);

  // Flanking celestial witnesses emerging from sculpted rock clouds
  g.add(makeVidyadharaRelief(-1.12, 2.98, -1, 0.86, mats));
  g.add(makeVidyadharaRelief(1.08, 2.96, 1, 0.9, mats));
  return g;
}

/** 4. YOGISHVARA — Monumental meditative Shiva in full padmasana atop Naga-borne blossomed lotus seat. */
function makeYogishvaraPanel(mats: ElephantaMats): THREE.Group {
  const g = makePanelFrame(3.25, 3.45, mats);
  g.name = 'panel-yogishvara';

  g.add(makePrabhavaliHalo(0.58, 0, 2.38, mats));

  // Sleek carved multi-petal padmapitha lotus seat & thick stalk supported by flanking Naga serpent kings
  const stem = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.24, 0.34, 0.66, 16), mats, 0x1d1916, 0x453e37, 0x62584d);
  stem.position.set(0, 0.61, 0.2);
  g.add(stem);
  const lotusPts = [
    new THREE.Vector2(0.0, 0),
    new THREE.Vector2(0.28, 0),
    new THREE.Vector2(0.68, 0.12),
    new THREE.Vector2(0.78, 0.24),
    new THREE.Vector2(0.70, 0.30),
    new THREE.Vector2(0.0, 0.30),
  ];
  const lotusBase = makeBasaltReliefMesh(new THREE.LatheGeometry(lotusPts, 20), mats, 0x201c18, 0x524940, 0x76695b);
  lotusBase.position.set(0, 0.92, 0.24);
  g.add(lotusBase);
  for (let i = 0; i < 11; i++) {
    const a = ((i / 10) - 0.5) * Math.PI * 1.1;
    const petal = makeBasaltReliefMesh(new THREE.SphereGeometry(0.10, 8, 6), mats, 0x231e1b, 0x5f554b, 0x827566);
    petal.scale.set(0.84, 1.3, 0.34);
    petal.position.set(Math.sin(a) * 0.68, 1.07, 0.24 + Math.cos(a) * 0.38);
    petal.rotation.z = -Math.sin(a) * 0.42;
    g.add(petal);
  }
  [-1, 1].forEach((side) => {
    const nagaTail = [
      new THREE.Vector3(side * 1.08, 0.32, 0.19),
      new THREE.Vector3(side * 0.96, 0.52, 0.22),
      new THREE.Vector3(side * 0.88, 0.66, 0.24),
    ];
    g.add(makeBasaltReliefMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nagaTail), 12, 0.068, 8, false), mats, 0x1e1a17, 0x4b433b, 0x6c6155));
    // Visible Naga king bust clearly outside lotus seat gripping stalk
    const nBust = makeAnatomyTorso('maleHeroic', 0.46, 0.48, 0.46, mats);
    nBust.group.position.set(side * 0.88, 0.62, 0.22);
    nBust.group.rotation.z = side * 0.14;
    g.add(nBust.group);
    g.add(makeAnatomyLimb([[side * 0.78, 0.86, 0.24], [side * 0.64, 0.76, 0.28], [side * 0.46, 0.76, 0.28]], 0.032, 0.025, 0.020, mats, { hand: 'grip' }));
    const hood = makeBasaltReliefMesh(new THREE.SphereGeometry(0.15, 10, 8), mats, 0x221d19, 0x595046, 0x7d7163);
    hood.scale.set(1.25, 1.0, 0.32);
    hood.position.set(side * 0.86, 1.12, 0.19);
    g.add(hood);
    const nhd = makeReliefHead('devotee', 0.66, mats, side * 0.06, -side * 0.32);
    nhd.position.set(side * 0.85, 1.02, 0.24);
    g.add(nhd);
  });

  // Authentic crossed-leg padmasana thighs, folded calves & upturned bare feet resting on lap
  g.add(makeAnatomyLimb([[-0.18, 1.32, 0.24], [-0.52, 1.28, 0.34], [-0.08, 1.26, 0.42]], 0.112, 0.092, 0.066, mats, { anklet: true }));
  g.add(makeAnatomyLimb([[0.18, 1.32, 0.24], [0.52, 1.28, 0.34], [0.08, 1.26, 0.42]], 0.112, 0.092, 0.066, mats, { anklet: true }));
  const waistCloth = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.28, 0.38, 0.14, 16), mats, 0x221d19, 0x5d534a, 0x807466);
  waistCloth.scale.set(1.15, 1.0, 0.72);
  waistCloth.position.set(0, 1.28, 0.24);
  g.add(waistCloth);

  // Calm erect heroic Mahayogi torso
  const torso = makeAnatomyTorso('maleHeroic', 1.02, 1.18, 0.96, mats);
  torso.group.position.set(0, 1.32, 0.24);
  g.add(torso.group);

  // Symmetrical meditative arms curving down gently onto crossed lap/knees (dhyana mudra!)
  g.add(makeAnatomyLimb([[-0.24, 2.02, 0.24], [-0.46, 1.66, 0.28], [-0.14, 1.36, 0.4]], 0.058, 0.044, 0.036, mats, { armlet: true, hand: 'open' }));
  g.add(makeAnatomyLimb([[0.24, 2.02, 0.24], [0.46, 1.66, 0.28], [0.14, 1.36, 0.4]], 0.058, 0.044, 0.036, mats, { armlet: true, hand: 'open' }));

  // Serene downcast meditative Shiva head seated flush onto torso shoulders
  const head = makeReliefHead('shiva', 1.54, mats, 0, 0);
  head.position.set(0, 2.30, 0.25);
  g.add(head);

  // Upper celestial devotees emerging from carved stone clouds
  g.add(makeVidyadharaRelief(-1.12, 2.94, -1, 0.88, mats));
  g.add(makeVidyadharaRelief(1.12, 2.94, 1, 0.88, mats));
  return g;
}

/** 5. RAVANANUGRAHA — Two-tier Kailasa rock narrative: straining multi-armed Ravana below, calm Shiva & Parvati above. */
function makeRavananugrahaPanel(mats: ElephantaMats): THREE.Group {
  const g = makePanelFrame(3.85, 3.68, mats);
  g.name = 'panel-ravananugraha';

  // Sculpted stratified irregular Mount Kailasa rock mass spanning the center
  const ledgeGeo = new THREE.BoxGeometry(3.62, 0.34, 0.72, 20, 4, 4);
  const lp = ledgeGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i), y = lp.getY(i), z = lp.getZ(i);
    const n = fbm3(x * 1.9 + 0.5, y * 2.8, z * 2.1, 3);
    const arch = Math.sin((x / 1.81) * Math.PI * 0.5) * 0.08;
    lp.setXYZ(i, x, y + n * 0.16 + Math.abs(arch) * 0.08, z + n * 0.12);
  }
  ledgeGeo.computeVertexNormals();
  const ledge = makeBasaltReliefMesh(ledgeGeo, mats, 0x1a1714, 0x3f3932, 0x5c5349, -0.05);
  ledge.position.set(0, 1.88, 0.18);
  g.add(ledge);

  // Rugged angular stratified basalt rock slabs with chamfered edges breaking up the Kailasa shelf
  [
    [-1.42, 1.88, 0.34, 0.76, 0.28, 0.34],
    [-0.76, 1.94, 0.36, 0.72, 0.34, 0.36],
    [-0.06, 1.89, 0.38, 0.86, 0.30, 0.38],
    [0.68, 1.95, 0.36, 0.78, 0.32, 0.36],
    [1.36, 1.87, 0.33, 0.78, 0.28, 0.34],
  ].forEach(([bx, by, bz, sx, sy, sz], bi) => {
    const rGeo = new THREE.BoxGeometry(sx, sy, sz, 7, 4, 4);
    const rp = rGeo.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const vx = rp.getX(i), vy = rp.getY(i), vz = rp.getZ(i);
      const ex = Math.abs(vx) / (sx * 0.5);
      const ey = Math.abs(vy) / (sy * 0.5);
      const bevel = 1.0 - Math.pow(ex, 2.4) * 0.14 - Math.pow(ey, 2.2) * 0.22;
      const n = fbm3(vx * 3.8 + bi * 2.1, vy * 5.2, vz * 4.0, 2);
      rp.setXYZ(i, vx + n * 0.075, vy + n * 0.09, vz * Math.max(0.55, bevel) + n * 0.075);
    }
    rGeo.computeVertexNormals();
    const slab = makeBasaltReliefMesh(rGeo, mats, 0x1c1815, 0x463f38, 0x645a4f, -0.04);
    slab.position.set(bx, by, bz);
    g.add(slab);
  });

  // LOWER TIER: Monumental straining Ravana bracing inside cavern recess beneath Kailasa
  g.add(makeAnatomyLimb([[-0.18, 0.72, 0.22], [-0.42, 0.5, 0.28], [-0.34, 0.3, 0.24]], 0.092, 0.072, 0.048, mats, { foot: true }));
  g.add(makeAnatomyLimb([[0.18, 0.72, 0.22], [0.42, 0.5, 0.28], [0.34, 0.3, 0.24]], 0.092, 0.072, 0.048, mats, { foot: true }));
  const rGar = makeDrapedGarment(0.52, 0.42, 0.3, mats, 'dhoti');
  rGar.position.set(0, 0.78, 0.24);
  g.add(rGar);
  const ravTorso = makeAnatomyTorso('fierce', 0.88, 0.92, 0.86, mats);
  ravTorso.group.position.set(0, 0.68, 0.24);
  g.add(ravTorso.group);

  // Fierce crowned central Ravana head + flanking secondary heads seated solidly onto shoulders
  const ravHead = makeReliefHead('ravana', 1.18, mats, 0, 0);
  ravHead.position.set(0, 1.36, 0.27);
  g.add(ravHead);
  [-1, 1].forEach((side) => {
    const sh = makeReliefHead('fierce', 0.78, mats, side * 0.14, side * 0.55);
    sh.position.set(side * 0.22, 1.33, 0.20);
    g.add(sh);
  });

  // 8 varied muscular flexing arms straining upward into the craggy underside of Mount Kailasa
  [-1, 1].forEach((side) => {
    const off = side < 0 ? 0.0 : 0.06;
    g.add(makeAnatomyLimb([[side * 0.2, 1.24, 0.25], [side * 0.46, 1.46 + off * 0.4, 0.29], [side * 0.52, 1.73, 0.28]], 0.056, 0.044, 0.036, mats, { armlet: true, hand: 'open' }));
    g.add(makeAnatomyLimb([[side * 0.22, 1.18, 0.24], [side * 0.68, 1.34 - off * 0.5, 0.27], [side * 0.82, 1.71, 0.26]], 0.052, 0.042, 0.034, mats, { armlet: true, hand: 'open' }));
    g.add(makeAnatomyLimb([[side * 0.22, 1.12, 0.22], [side * 0.84, 1.28 + off * 0.6, 0.24], [side * 1.08, 1.72, 0.24]], 0.048, 0.038, 0.030, mats, { hand: 'open' }));
    g.add(makeAnatomyLimb([[side * 0.2, 1.04, 0.2], [side * 0.96, 1.12, 0.22], [side * 1.32, 1.66, 0.22]], 0.044, 0.035, 0.028, mats, { hand: 'open' }));
  });

  // UPPER TIER: Serene royal Shiva in lalitasana embracing slightly alarmed Parvati
  g.add(makePrabhavaliHalo(0.46, -0.36, 3.00, mats));
  g.add(makeAnatomyLimb([[-0.22, 2.2, 0.26], [-0.66, 2.18, 0.34], [-0.34, 2.12, 0.4]], 0.088, 0.07, 0.048, mats, { anklet: true }));
  g.add(makeAnatomyLimb([[-0.42, 2.2, 0.26], [-0.52, 2.02, 0.38], [-0.46, 1.9, 0.38]], 0.084, 0.066, 0.044, mats, { foot: true }));
  const shTorso = makeAnatomyTorso('maleHeroic', 0.86, 0.98, 0.86, mats);
  shTorso.group.position.set(-0.36, 2.18, 0.26);
  g.add(shTorso.group);
  g.add(makeAnatomyLimb([[-0.56, 2.74, 0.26], [-0.74, 2.46, 0.28], [-0.56, 2.24, 0.32]], 0.05, 0.038, 0.03, mats, { armlet: true, hand: 'open' }));
  g.add(makeAnatomyLimb([[-0.18, 2.72, 0.26], [0.08, 2.54, 0.28], [0.28, 2.48, 0.3]], 0.048, 0.036, 0.028, mats, { armlet: true, hand: 'open' }));
  const shHead = makeReliefHead('shiva', 1.24, mats, 0, 0.08);
  shHead.position.set(-0.36, 2.93, 0.26);
  g.add(shHead);

  // Parvati leaning gracefully inward toward Shiva
  g.add(makeAnatomyLimb([[0.48, 2.18, 0.26], [0.76, 2.14, 0.34], [0.5, 2.1, 0.38]], 0.072, 0.056, 0.038, mats, { anklet: true }));
  const pvTorso = makeAnatomyTorso('female', 0.74, 0.84, 0.74, mats);
  pvTorso.group.position.set(0.54, 2.16, 0.25);
  pvTorso.group.rotation.z = 0.14;
  g.add(pvTorso.group);
  g.add(makeAnatomyLimb([[0.36, 2.66, 0.27], [0.16, 2.5, 0.3], [0.02, 2.56, 0.32]], 0.042, 0.032, 0.024, mats, { armlet: true, hand: 'open' }));
  g.add(makeAnatomyLimb([[0.68, 2.62, 0.25], [0.84, 2.38, 0.26], [0.74, 2.22, 0.28]], 0.042, 0.032, 0.024, mats, { hand: 'open' }));
  const pvHead = makeReliefHead('parvati', 1.08, mats, 0.14, -0.25);
  pvHead.position.set(0.42, 2.78, 0.25);
  g.add(pvHead);

  // Flanking trembling attendants seated with bent legs grounded onto Kailasa boulders
  const attL = makeAnatomyTorso('female', 0.44, 0.48, 0.46, mats);
  attL.group.position.set(-1.26, 2.14, 0.22);
  g.add(attL.group);
  g.add(makeAnatomyLimb([[-1.32, 2.16, 0.24], [-1.18, 2.02, 0.32], [-1.30, 1.96, 0.30]], 0.042, 0.034, 0.026, mats));
  g.add(makeAnatomyLimb([[-1.18, 2.42, 0.24], [-1.04, 2.32, 0.28], [-0.94, 2.44, 0.28]], 0.028, 0.022, 0.018, mats, { hand: 'open' }));
  const attLH = makeReliefHead('parvati', 0.65, mats, -0.08, 0.35);
  attLH.position.set(-1.26, 2.51, 0.22);
  g.add(attLH);

  const attR = makeAnatomyTorso('gana', 0.46, 0.44, 0.46, mats);
  attR.group.position.set(1.26, 2.12, 0.22);
  g.add(attR.group);
  g.add(makeAnatomyLimb([[1.32, 2.14, 0.24], [1.18, 2.0, 0.32], [1.30, 1.94, 0.30]], 0.044, 0.035, 0.026, mats));
  g.add(makeAnatomyLimb([[1.18, 2.38, 0.24], [1.04, 2.28, 0.28], [0.96, 2.40, 0.28]], 0.028, 0.022, 0.018, mats, { hand: 'open' }));
  const attRH = makeReliefHead('gana', 0.66, mats, 0.08, -0.35);
  attRH.position.set(1.26, 2.46, 0.22);
  g.add(attRH);
  return g;
}

/** 6. KALYANASUNDARA — Sacred divine marriage: Shiva clasping Parvati's hand, Himavan, Brahma & homa fire altar. */
function makeKalyanasundaraPanel(mats: ElephantaMats): THREE.Group {
  const g = makePanelFrame(3.85, 3.68, mats);
  g.name = 'panel-kalyanasundara';

  // Carved mandapa marriage canopy tucked cleanly BELOW top lintel (top = 3.42 < 3.68!)
  const canopy = makeBasaltReliefMesh(new THREE.TorusGeometry(1.44, 0.068, 8, 28, Math.PI), mats, 0x201c18, 0x524940, 0x73675b);
  canopy.position.set(0, 1.98, 0.14);
  g.add(canopy);
  [-1.44, 1.44].forEach((cx) => {
    const col = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.056, 0.068, 1.72, 10), mats, 0x1e1a17, 0x453e37, 0x62584d);
    col.position.set(cx, 1.14, 0.14);
    g.add(col);
  });

  // Helper for dignified standing wedding figures with flush seated heads
  const addStanding = (
    x: number,
    hScale: number,
    headStyle: ReliefHeadStyle,
    torsoVariant: TorsoVariant,
    garMode: 'dhoti' | 'saree',
    leanZ: number,
    yaw: number,
    skipLeft = false,
    skipRight = false
  ) => {
    const footY = 0.32;
    const hipY = footY + 0.94 * hScale;
    g.add(makeAnatomyLimb([[x - 0.1 * hScale, hipY, 0.22], [x - 0.11 * hScale, footY + 0.48 * hScale, 0.24], [x - 0.1 * hScale, footY, 0.22]], 0.078 * hScale, 0.06 * hScale, 0.04 * hScale, mats, { anklet: true, foot: true }));
    g.add(makeAnatomyLimb([[x + 0.1 * hScale, hipY, 0.22], [x + 0.11 * hScale, footY + 0.48 * hScale, 0.24], [x + 0.1 * hScale, footY, 0.22]], 0.078 * hScale, 0.06 * hScale, 0.04 * hScale, mats, { anklet: true, foot: true }));
    const gar = makeDrapedGarment(0.46 * hScale, (garMode === 'saree' ? 0.78 : 0.62) * hScale, 0.28 * hScale, mats, garMode);
    gar.position.set(x, hipY + 0.04 * hScale, 0.23);
    g.add(gar);
    const t = makeAnatomyTorso(torsoVariant, 0.86 * hScale, 0.98 * hScale, 0.84 * hScale, mats);
    t.group.position.set(x, hipY - 0.02 * hScale, 0.23);
    t.group.rotation.z = leanZ;
    g.add(t.group);
    const shY = hipY + 0.62 * hScale;
    if (!skipLeft) {
      g.add(makeAnatomyLimb([[x - 0.2 * hScale, shY, 0.24], [x - 0.32 * hScale, shY - 0.28 * hScale, 0.26], [x - 0.24 * hScale, shY - 0.5 * hScale, 0.27]], 0.044 * hScale, 0.034 * hScale, 0.026 * hScale, mats, { armlet: true, hand: 'open' }));
    }
    if (!skipRight) {
      g.add(makeAnatomyLimb([[x + 0.2 * hScale, shY, 0.24], [x + 0.32 * hScale, shY - 0.28 * hScale, 0.26], [x + 0.24 * hScale, shY - 0.5 * hScale, 0.27]], 0.044 * hScale, 0.034 * hScale, 0.026 * hScale, mats, { armlet: true, hand: 'open' }));
    }
    const hd = makeReliefHead(headStyle, 1.24 * hScale, mats, leanZ * 0.55, yaw);
    hd.position.set(x - Math.sin(leanZ) * (t.height - 0.02 * hScale), hipY - 0.02 * hScale + Math.cos(leanZ) * (t.height - 0.02 * hScale) + 0.08 * hScale, 0.24);
    g.add(hd);
  };

  // Central heroic Shiva (left) clasping shy Parvati's right hand (right) — panigrahana!
  addStanding(-0.42, 1.12, 'shiva', 'maleHeroic', 'dhoti', -0.03, 0.14, false, true);
  g.add(makePrabhavaliHalo(0.46, -0.4, 2.34, mats));
  addStanding(0.36, 0.98, 'parvati', 'female', 'saree', 0.07, -0.18, true, false);
  // Clasped wedding hands unmistakably joined in foreground
  g.add(makeAnatomyLimb([[-0.18, 2.02, 0.25], [-0.08, 1.72, 0.31], [-0.02, 1.62, 0.34]], 0.05, 0.038, 0.032, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[0.18, 1.84, 0.25], [0.1, 1.66, 0.31], [-0.02, 1.62, 0.34]], 0.044, 0.034, 0.028, mats, { armlet: true, hand: 'grip' }));

  // Differentiated witnesses: royal Himavan (right, giving bride) & Mena/Vishnu (left, holding sacred kalasha pot)
  addStanding(1.16, 0.94, 'shiva', 'maleHeroic', 'dhoti', 0.03, -0.26);
  addStanding(-1.24, 0.88, 'parvati', 'female', 'saree', -0.03, 0.26, false, true);
  g.add(makeAnatomyLimb([[-1.04, 1.68, 0.24], [-0.94, 1.50, 0.29], [-0.86, 1.54, 0.32]], 0.038, 0.030, 0.024, mats, { hand: 'grip' }));
  const kalasha = makeBasaltReliefMesh(new THREE.SphereGeometry(0.088, 12, 9), mats, 0x28231d, 0x6c6155, 0x908272, 0.14);
  kalasha.scale.set(1.0, 1.15, 0.9);
  kalasha.position.set(-0.84, 1.58, 0.32);
  g.add(kalasha);

  // Sacred homa fire altar & kneeling officiating priest Brahma beside it
  const altar = makeBasaltReliefMesh(new THREE.BoxGeometry(0.32, 0.16, 0.28), mats, 0x1e1a17, 0x453e37, 0x62584d);
  altar.position.set(-0.02, 0.36, 0.34);
  g.add(altar);
  const flame = makeBasaltReliefMesh(new THREE.ConeGeometry(0.068, 0.18, 8), mats, 0x2b251f, 0x766858, 0x9b8b78, 0.2);
  flame.position.set(-0.02, 0.53, 0.34);
  g.add(flame);
  const brTorso = makeAnatomyTorso('maleHeroic', 0.42, 0.44, 0.42, mats);
  brTorso.group.position.set(0.56, 0.46, 0.34);
  brTorso.group.rotation.z = 0.12;
  g.add(brTorso.group);
  g.add(makeAnatomyLimb([[0.48, 0.48, 0.34], [0.64, 0.36, 0.38], [0.46, 0.32, 0.35]], 0.046, 0.036, 0.028, mats));
  g.add(makeAnatomyLimb([[0.46, 0.72, 0.35], [0.28, 0.62, 0.36], [0.14, 0.56, 0.36]], 0.028, 0.022, 0.018, mats, { hand: 'open' }));
  const brHead = makeReliefHead('devotee', 0.58, mats, 0.1, -0.35);
  brHead.position.set(0.52, 0.84, 0.35);
  g.add(brHead);

  g.add(makeVidyadharaRelief(-1.32, 3.04, -1, 0.82, mats));
  g.add(makeVidyadharaRelief(1.32, 3.04, 1, 0.82, mats));
  return g;
}

/** 7. ANDHAKASURAVADHA — Fierce lunging Bhairava-Shiva under elephant-hide canopy spearing demon Andhaka. */
function makeAndhakasuravadhaPanel(mats: ElephantaMats): THREE.Group {
  const g = makePanelFrame(3.85, 3.68, mats);
  g.name = 'panel-andhakasuravadha';

  // Outstretched rippled carved elephant-hide canopy (gajasuracarma) arching overhead in the XY plane!
  const hideArc = makeBasaltReliefMesh(new THREE.TorusGeometry(1.30, 0.092, 9, 28, Math.PI), mats, 0x1c1815, 0x474038, 0x685e52, -0.04);
  hideArc.position.set(-0.06, 2.00, 0.14);
  g.add(hideArc);
  const drapeShape = new THREE.Shape();
  drapeShape.absarc(0, 0, 1.32, 0, Math.PI, false);
  drapeShape.absarc(0, 0, 1.08, Math.PI, 0, true);
  drapeShape.closePath();
  const drapeGeo = new THREE.ExtrudeGeometry(drapeShape, { depth: 0.08, bevelEnabled: false, curveSegments: 24 });
  const hideDrape = makeBasaltReliefMesh(drapeGeo, mats, 0x1b1714, 0x3b352f, 0x524940, -0.1);
  hideDrape.position.set(-0.06, 2.00, 0.06);
  g.add(hideDrape);
  [-1.36, 1.24].forEach((hx) => {
    const hPost = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.056, 0.068, 1.72, 8), mats, 0x1c1815, 0x423b34, 0x5e5449);
    hPost.position.set(hx, 1.14, 0.14);
    g.add(hPost);
  });

  // Wide heroic pratyalidha warrior lunge legs
  g.add(makeAnatomyLimb([[-0.56, 1.16, 0.22], [-0.94, 0.78, 0.28], [-1.18, 0.32, 0.22]], 0.098, 0.074, 0.048, mats, { anklet: true, foot: true }));
  g.add(makeAnatomyLimb([[-0.28, 1.16, 0.22], [-0.08, 0.82, 0.28], [0.02, 0.32, 0.22]], 0.098, 0.074, 0.048, mats, { anklet: true, foot: true }));
  const dhoti = makeDrapedGarment(0.56, 0.56, 0.32, mats, 'dhoti', -0.1);
  dhoti.position.set(-0.42, 1.2, 0.23);
  g.add(dhoti);

  const tilt = -0.24;
  const torso = makeAnatomyTorso('fierce', 1.0, 1.14, 0.96, mats);
  torso.group.position.set(-0.42, 1.18, 0.24);
  torso.group.rotation.z = tilt;
  g.add(torso.group);

  // Carved skull garland (mundamala) anchored tightly onto tilted warrior torso chest!
  const skullPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    const ly = 0.68 - Math.sin(u * Math.PI) * 0.42;
    const th = -0.78 + u * 1.56;
    skullPts.push(torso.samplePt(ly, th, 1.08));
  }
  torso.group.add(makeBasaltReliefMesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(skullPts), 14, 0.022, 7, false), mats, 0x26221d, 0x6c6154, 0x908272, 0.1));

  // World-space shoulder anchor coordinates embedded cleanly inside tilted torso deltoids!
  const lSh = torso.samplePt(torso.height * 0.78, -1.2, 0.85).applyEuler(torso.group.rotation).add(torso.group.position);
  const rSh = torso.samplePt(torso.height * 0.78, 1.2, 0.85).applyEuler(torso.group.rotation).add(torso.group.position);

  // 6 heroic warrior arms: top pair curved gracefully gripping inside elephant-hide arch, primary pair driving trishula spear!
  g.add(makeAnatomyLimb([[lSh.x, lSh.y, 0.23], [-0.94, 2.26, 0.23], [-1.14, 2.52, 0.20]], 0.056, 0.042, 0.034, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[rSh.x, rSh.y, 0.23], [0.42, 2.28, 0.23], [0.78, 2.54, 0.20]], 0.056, 0.042, 0.034, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[lSh.x, lSh.y - 0.06, 0.25], [-0.28, 1.72, 0.34], [-0.04, 1.68, 0.39]], 0.056, 0.044, 0.036, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[rSh.x, rSh.y - 0.06, 0.25], [0.16, 1.74, 0.34], [0.28, 1.5, 0.39]], 0.056, 0.044, 0.036, mats, { armlet: true, hand: 'grip' }));
  g.add(makeAnatomyLimb([[lSh.x, lSh.y - 0.12, 0.22], [-0.72, 1.62, 0.24], [-0.94, 1.48, 0.26]], 0.048, 0.036, 0.028, mats, { hand: 'grip' }));
  g.add(makeAnatomyLimb([[rSh.x, rSh.y - 0.12, 0.22], [0.34, 1.38, 0.24], [0.5, 1.24, 0.26]], 0.048, 0.036, 0.028, mats, { hand: 'open' }));

  // Fierce sculpted Bhairava head seated flush onto tilted torso neck collar
  const bHeadPos = torso.samplePt(torso.height - 0.02, 0, 0.0).applyEuler(torso.group.rotation).add(torso.group.position);
  const shHead = makeReliefHead('fierce', 1.44, mats, -0.14, 0.22);
  shHead.position.set(bHeadPos.x, bHeadPos.y + 0.10, 0.25);
  g.add(shHead);

  // Diagonal trishula spear driving decisively across chest into demon Andhaka
  g.add(makeTrishula([-0.24, 1.84, 0.4], [0.92, 0.98, 0.36], 1.12, mats));

  // Recoiling demon Andhaka on lower right with twisted torso & flush seated head
  g.add(makeAnatomyLimb([[0.82, 0.72, 0.22], [0.68, 0.48, 0.26], [0.6, 0.32, 0.22]], 0.074, 0.056, 0.038, mats, { foot: true }));
  g.add(makeAnatomyLimb([[1.02, 0.72, 0.22], [1.16, 0.5, 0.26], [1.22, 0.32, 0.22]], 0.074, 0.056, 0.038, mats, { foot: true }));
  const demTorso = makeAnatomyTorso('fierce', 0.68, 0.76, 0.68, mats);
  demTorso.group.position.set(0.92, 0.68, 0.24);
  demTorso.group.rotation.z = -0.34;
  g.add(demTorso.group);
  g.add(makeAnatomyLimb([[0.94, 1.14, 0.25], [0.76, 1.24, 0.3], [0.72, 1.06, 0.34]], 0.042, 0.032, 0.024, mats, { hand: 'open' }));
  const demTop = demTorso.samplePt(demTorso.height - 0.02, 0, 0).applyEuler(demTorso.group.rotation).add(demTorso.group.position);
  const demHead = makeReliefHead('fierce', 0.92, mats, -0.28, -0.32);
  demHead.position.set(demTop.x, demTop.y + 0.08, 0.25);
  g.add(demHead);

  // Grounded kneeling Yogeshvari / Shakti figure with folded legs & kapala bowl below left
  const yogTorso = makeAnatomyTorso('female', 0.44, 0.48, 0.46, mats);
  yogTorso.group.position.set(-0.98, 0.48, 0.22);
  g.add(yogTorso.group);
  g.add(makeAnatomyLimb([[-1.04, 0.50, 0.22], [-0.88, 0.36, 0.28], [-1.06, 0.31, 0.24]], 0.046, 0.036, 0.028, mats, { foot: true }));
  g.add(makeAnatomyLimb([[-0.92, 0.50, 0.22], [-1.14, 0.38, 0.26], [-0.94, 0.31, 0.23]], 0.046, 0.036, 0.028, mats));
  g.add(makeAnatomyLimb([[-0.88, 0.78, 0.24], [-0.72, 0.68, 0.3], [-0.62, 0.74, 0.32]], 0.03, 0.024, 0.02, mats, { hand: 'open' }));
  const bowl = makeBasaltReliefMesh(new THREE.SphereGeometry(0.08, 10, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mats, 0x25201b, 0x62584d, 0x867a6c);
  bowl.position.set(-0.6, 0.74, 0.33);
  g.add(bowl);
  const yogHd = makeReliefHead('parvati', 0.66, mats, -0.08, 0.28);
  yogHd.position.set(-0.98, 0.87, 0.23);
  g.add(yogHd);
  return g;
}

/** 8. UMAMAHESHVARA (Akṣakrīḍā / Kailāsa) — Seated Shiva & Parvati playing dice on Mount Kailasa, flanked by two ganas. */
function makeUmamaheshvaraPanel(mats: ElephantaMats): THREE.Group {
  const g = makePanelFrame(3.45, 3.45, mats);
  g.name = 'panel-umamaheshvara';

  // Carved lotus prabhavali halos framing Shiva & Parvati against the recessed basalt wall
  g.add(makePrabhavaliHalo(0.40, -0.45, 1.92, mats));
  g.add(makePrabhavaliHalo(0.35, 0.39, 1.78, mats));

  // Stratified Mount Kailasa rock seat — recessed behind pendant legs (front face <= 0.34) so feet & calves never clip!
  const seatGeo = new THREE.BoxGeometry(3.16, 0.58, 0.46, 20, 7, 4);
  const sp = seatGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const vx = sp.getX(i), vy = sp.getY(i), vz = sp.getZ(i);
    const n = fbm3(vx * 2.2 + 0.7, vy * 4.0 - 0.2, vz * 2.8, 3);
    const strata = Math.sin(vy * 18.0 + vx * 1.4) * 0.018;
    sp.setXYZ(i, vx, vy + n * 0.048, vz + (vz > 0 ? n * 0.042 + strata : 0));
  }
  seatGeo.computeVertexNormals();
  const kailasaBase = makeBasaltReliefMesh(seatGeo, mats, 0x1a1714, 0x413a33, 0x60564b, -0.06);
  kailasaBase.position.set(0, 0.57, 0.09);
  g.add(kailasaBase);

  // Rugged stepped basalt strata across the lower front wall face (strictly recessed <= 0.35)
  [
    [-1.18, 0.56, 0.22, 0.78, 0.44, 0.22],
    [-0.58, 0.54, 0.23, 0.68, 0.46, 0.22],
    [0.00, 0.56, 0.24, 0.54, 0.48, 0.24],
    [0.58, 0.54, 0.23, 0.68, 0.46, 0.22],
    [1.18, 0.56, 0.22, 0.78, 0.44, 0.22],
  ].forEach(([bx, by, bz, sx, sy, sz], bi) => {
    const rGeo = new THREE.BoxGeometry(sx, sy, sz, 7, 5, 3);
    const rp = rGeo.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const vx = rp.getX(i), vy = rp.getY(i), vz = rp.getZ(i);
      const ex = Math.abs(vx) / (sx * 0.5);
      const ey = Math.abs(vy) / (sy * 0.5);
      const bevel = 1.0 - Math.pow(ex, 2.4) * 0.14 - Math.pow(ey, 2.1) * 0.18;
      const n = fbm3(vx * 4.2 + bi * 2.4, vy * 5.6, vz * 4.2, 2);
      rp.setXYZ(i, vx + n * 0.045, vy + n * 0.055, vz * Math.max(0.55, bevel) + n * 0.036);
    }
    rGeo.computeVertexNormals();
    const slab = makeBasaltReliefMesh(rGeo, mats, 0x1c1815, 0x494139, 0x695e52, -0.04);
    slab.position.set(bx, by, bz);
    g.add(slab);
  });

  // Grounded carved rock footrest ledges directly beneath Shiva & Parvati's pendant feet
  [
    [-0.22, 0.36, 0.44, 0.30, 0.16, 0.26],
    [0.21, 0.36, 0.43, 0.28, 0.16, 0.25],
  ].forEach(([fx, fy, fz, sx, sy, sz], fi) => {
    const fGeo = new THREE.BoxGeometry(sx, sy, sz, 5, 3, 3);
    const fp = fGeo.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const vx = fp.getX(i), vy = fp.getY(i), vz = fp.getZ(i);
      const n = fbm3(vx * 6 + fi, vy * 6, vz * 6, 2);
      fp.setXYZ(i, vx + n * 0.02, vy + n * 0.02, vz + n * 0.02);
    }
    fGeo.computeVertexNormals();
    const step = makeBasaltReliefMesh(fGeo, mats, 0x1c1815, 0x484038, 0x675c50);
    step.position.set(fx, fy, fz);
    g.add(step);
  });

  // Grounded stone outcrop pedestal supporting the carved pāśa (dice game) board between Shiva & Parvati
  const diceBaseGeo = new THREE.BoxGeometry(0.30, 0.30, 0.24, 5, 4, 3);
  const dbp = diceBaseGeo.attributes.position;
  for (let i = 0; i < dbp.count; i++) {
    const vx = dbp.getX(i), vy = dbp.getY(i), vz = dbp.getZ(i);
    const n = fbm3(vx * 6.5, vy * 6.5, vz * 6.5, 2);
    dbp.setXYZ(i, vx + n * 0.022, vy, vz + n * 0.018);
  }
  diceBaseGeo.computeVertexNormals();
  const diceBase = makeBasaltReliefMesh(diceBaseGeo, mats, 0x1d1916, 0x4b433b, 0x6b6054, -0.02);
  diceBase.position.set(-0.01, 0.78, 0.38);
  g.add(diceBase);

  const board = makeBasaltReliefMesh(new THREE.BoxGeometry(0.33, 0.048, 0.26), mats, 0x24201b, 0x62584d, 0x867969, 0.06);
  board.position.set(-0.01, 0.945, 0.39);
  g.add(board);
  [-0.085, 0, 0.085].forEach((gx) => {
    const groove = makeBasaltReliefMesh(new THREE.BoxGeometry(0.012, 0.014, 0.22), mats, 0x161310, 0x2a2520, 0x3b352e, -0.18);
    groove.position.set(-0.01 + gx, 0.972, 0.39);
    g.add(groove);
  });
  [-0.055, 0.042].forEach((dx, di) => {
    const die = makeBasaltReliefMesh(new THREE.BoxGeometry(0.032, 0.026, 0.058), mats, 0x2a2520, 0x74685a, 0x998b7a, 0.14);
    die.position.set(-0.01 + dx, 0.982, 0.39 + (di === 0 ? -0.02 : 0.03));
    die.rotation.y = di === 0 ? 0.32 : -0.45;
    g.add(die);
  });

  // 1. SHIVA (left) — Seated royally in lalitāsana, reaching playfully toward the left side of the dice board (2 arms)
  // Folded left thigh + shin tucked naturally behind right knee cap (zero exposed tube cut!)
  g.add(makeAnatomyLimb([[-0.60, 0.98, 0.25], [-0.84, 0.95, 0.42], [-0.35, 0.91, 0.42]], 0.105, 0.086, 0.058, mats, { anklet: true }));
  const shFoldCap = makeBasaltReliefMesh(new THREE.SphereGeometry(0.068, 10, 8), mats);
  shFoldCap.position.set(-0.35, 0.91, 0.42);
  g.add(shFoldCap);
  // Relaxed right pendant leg positioned clearly in front of the recessed rock face & grounded onto footrest
  g.add(makeAnatomyLimb([[-0.34, 0.98, 0.29], [-0.20, 0.87, 0.48], [-0.22, 0.49, 0.46]], 0.102, 0.082, 0.054, mats, { anklet: true, foot: true }));

  const shDhoti = makeDrapedGarment(0.46, 0.28, 0.26, mats, 'dhoti');
  shDhoti.position.set(-0.48, 0.94, 0.20);
  g.add(shDhoti);

  const shTorso = makeAnatomyTorso('maleHeroic', 0.94, 1.12, 0.92, mats);
  shTorso.group.position.set(-0.48, 0.96, 0.24);
  shTorso.group.rotation.z = -0.04;
  shTorso.group.rotation.y = 0.16;
  g.add(shTorso.group);

  // Outer right arm resting calmly onto folded thigh
  g.add(makeAnatomyLimb([[-0.70, 1.60, 0.25], [-0.86, 1.28, 0.32], [-0.66, 1.02, 0.44]], 0.052, 0.040, 0.032, mats, { armlet: true, hand: 'open' }));
  // Inner left arm reaching affectionately above the left side of the dice board (clear gap from Parvati's hand!)
  g.add(makeAnatomyLimb([[-0.25, 1.59, 0.26], [-0.14, 1.33, 0.38], [-0.12, 1.14, 0.45]], 0.052, 0.040, 0.032, mats, { armlet: true, hand: 'none' }));
  // Expressive sculpted open palm turned slightly forward gesturing over the dice board
  const shHand = new THREE.Group();
  const shPalm = makeBasaltReliefMesh(new THREE.SphereGeometry(0.044, 10, 8), mats);
  shPalm.scale.set(0.92, 1.15, 0.56);
  shHand.add(shPalm);
  for (let fi = -1; fi <= 1; fi++) {
    const f = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.0085, 0.011, 0.052, 6), mats);
    f.position.set(fi * 0.017, -0.046, 0.01);
    f.rotation.x = -0.25;
    shHand.add(f);
  }
  const shThumb = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.009, 0.011, 0.040, 6), mats);
  shThumb.position.set(0.034, -0.006, 0.012);
  shThumb.rotation.z = 0.85;
  shHand.add(shThumb);
  shHand.position.set(-0.115, 1.125, 0.46);
  shHand.rotation.z = 0.28;
  shHand.rotation.x = -0.22;
  g.add(shHand);

  // Flush-seated regal Shiva head with tall jaṭā-mukuṭa & subtle turn toward Parvati
  const shHd = makeReliefHead('shiva', 1.34, mats, -0.05, 0.20);
  shHd.position.set(-0.45, 1.872, 0.26);
  g.add(shHd);

  // 2. PARVATI / UMA (right) — Gracefully poised in lalitāsana turned gently toward Shiva (2 arms)
  // Folded outer leg tucked naturally behind inner knee cap (zero exposed tube cut!)
  g.add(makeAnatomyLimb([[0.52, 0.95, 0.25], [0.76, 0.92, 0.41], [0.33, 0.89, 0.40]], 0.090, 0.072, 0.050, mats, { anklet: true }));
  const pvFoldCap = makeBasaltReliefMesh(new THREE.SphereGeometry(0.058, 10, 8), mats);
  pvFoldCap.position.set(0.33, 0.89, 0.40);
  g.add(pvFoldCap);
  // Relaxed inner pendant leg positioned clearly in front of recessed rock face & grounded onto footrest
  g.add(makeAnatomyLimb([[0.28, 0.95, 0.29], [0.18, 0.84, 0.47], [0.21, 0.48, 0.45]], 0.088, 0.070, 0.048, mats, { anklet: true, foot: true }));

  const pvSaree = makeDrapedGarment(0.42, 0.30, 0.25, mats, 'saree', 0.02);
  pvSaree.position.set(0.44, 0.92, 0.20);
  g.add(pvSaree);

  const pvTorso = makeAnatomyTorso('female', 0.82, 0.96, 0.84, mats);
  pvTorso.group.position.set(0.44, 0.93, 0.24);
  pvTorso.group.rotation.z = 0.08;
  pvTorso.group.rotation.y = -0.22;
  g.add(pvTorso.group);

  // Inner right arm gesturing tenderly over the right side of the dice board (clean silhouette gap!)
  g.add(makeAnatomyLimb([[0.24, 1.48, 0.26], [0.15, 1.26, 0.38], [0.12, 1.13, 0.45]], 0.044, 0.034, 0.026, mats, { armlet: true, hand: 'none' }));
  // Expressive sculpted open palm facing inward over the dice board
  const pvHand = new THREE.Group();
  const pvPalm = makeBasaltReliefMesh(new THREE.SphereGeometry(0.038, 10, 8), mats);
  pvPalm.scale.set(0.90, 1.14, 0.56);
  pvHand.add(pvPalm);
  for (let fi = -1; fi <= 1; fi++) {
    const f = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.0075, 0.010, 0.046, 6), mats);
    f.position.set(fi * 0.015, -0.041, 0.01);
    f.rotation.x = -0.25;
    pvHand.add(f);
  }
  const pvThumb = makeBasaltReliefMesh(new THREE.CylinderGeometry(0.008, 0.010, 0.036, 6), mats);
  pvThumb.position.set(-0.030, -0.005, 0.012);
  pvThumb.rotation.z = -0.85;
  pvHand.add(pvThumb);
  pvHand.position.set(0.115, 1.115, 0.46);
  pvHand.rotation.z = -0.26;
  pvHand.rotation.x = -0.22;
  g.add(pvHand);
  // Outer left arm resting lightly onto folded thigh
  g.add(makeAnatomyLimb([[0.62, 1.46, 0.25], [0.74, 1.22, 0.32], [0.58, 0.99, 0.42]], 0.044, 0.034, 0.026, mats, { armlet: true, hand: 'open' }));

  // Flush-seated expressive Parvati head angled warmly inward in conversational retort
  const pvHd = makeReliefHead('parvati', 1.16, mats, 0.06, -0.24);
  pvHd.position.set(0.385, 1.710, 0.26);
  g.add(pvHd);

  // 3. LEFT GANA ATTENDANT — Stout joyful rock-cut figure seated cleanly on left Kailasa ledge looking up at Shiva
  g.add(makeAnatomyLimb([[-1.24, 0.92, 0.24], [-1.36, 0.90, 0.35], [-1.14, 0.88, 0.37]], 0.068, 0.056, 0.042, mats));
  g.add(makeAnatomyLimb([[-1.08, 0.92, 0.24], [-0.96, 0.89, 0.35], [-1.16, 0.87, 0.38]], 0.066, 0.054, 0.042, mats));
  const lgTorso = makeAnatomyTorso('gana', 0.54, 0.56, 0.60, mats);
  lgTorso.group.position.set(-1.16, 0.88, 0.23);
  lgTorso.group.rotation.z = -0.10;
  lgTorso.group.rotation.y = 0.30;
  g.add(lgTorso.group);
  // Outer arm braced on knee; inner arm raised playfully toward Shiva
  g.add(makeAnatomyLimb([[-1.28, 1.20, 0.24], [-1.38, 1.04, 0.30], [-1.26, 0.92, 0.36]], 0.036, 0.028, 0.022, mats, { hand: 'open' }));
  g.add(makeAnatomyLimb([[-1.02, 1.20, 0.24], [-0.92, 1.18, 0.33], [-0.96, 1.34, 0.36]], 0.036, 0.028, 0.022, mats, { hand: 'open' }));
  const lgHd = makeReliefHead('gana', 0.78, mats, -0.08, 0.32);
  lgHd.position.set(-1.12, 1.337, 0.25);
  g.add(lgHd);

  // 4. RIGHT GANA ATTENDANT — Cheerful companion seated cleanly on right Kailasa ledge leaning toward the dice game
  g.add(makeAnatomyLimb([[1.22, 0.90, 0.24], [1.34, 0.88, 0.35], [1.12, 0.86, 0.37]], 0.066, 0.054, 0.040, mats));
  g.add(makeAnatomyLimb([[1.06, 0.90, 0.24], [0.94, 0.87, 0.34], [1.14, 0.85, 0.38]], 0.064, 0.052, 0.040, mats));
  const rgTorso = makeAnatomyTorso('gana', 0.52, 0.54, 0.58, mats);
  rgTorso.group.position.set(1.14, 0.86, 0.23);
  rgTorso.group.rotation.z = 0.11;
  rgTorso.group.rotation.y = -0.32;
  g.add(rgTorso.group);
  // Inner arm gesturing playfully inward toward Parvati & dice board; outer arm resting on boulder knee
  g.add(makeAnatomyLimb([[1.00, 1.17, 0.24], [0.89, 1.09, 0.33], [0.86, 1.19, 0.37]], 0.035, 0.027, 0.022, mats, { hand: 'open' }));
  g.add(makeAnatomyLimb([[1.26, 1.17, 0.24], [1.36, 1.01, 0.30], [1.24, 0.89, 0.36]], 0.035, 0.027, 0.022, mats, { hand: 'open' }));
  const rgHd = makeReliefHead('gana', 0.76, mats, 0.09, -0.34);
  rgHd.position.set(1.10, 1.300, 0.25);
  g.add(rgHd);

  return g;
}

// ---------- Central Four-Entrance Shiva Lingam Shrine (Sarvatobhadra Garbhagriha) ----------

/** Continuous high-resolution sculpted basalt head with real facial planes, heavy kundalas & tall tiered jata-mukuta. */
function makeShrineDvarapalaHeadGeo(): THREE.BufferGeometry {
  const segU = 44;
  const segV = 40;
  const yMin = -0.14;
  const yMax = 0.44;
  const pos = new Float32Array((segU + 1) * (segV + 1) * 3);
  const col = new Float32Array((segU + 1) * (segV + 1) * 3);
  const uv = new Float32Array((segU + 1) * (segV + 1) * 2);
  const idx: number[] = [];

  const cDeep = new THREE.Color(0x1f1b18);
  const cMid = new THREE.Color(0x524b44);
  const cHigh = new THREE.Color(0x766c61);
  const tmp = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const fv = iv / segV;
    const y = yMin + fv * (yMax - yMin);
    for (let iu = 0; iu <= segU; iu++) {
      const fu = iu / segU;
      const th = -Math.PI + fu * Math.PI * 2;
      const ath = Math.abs(th);

      // Smooth C1 vertical silhouette: sturdy neck -> noble ovoid cranium -> tall tiered jata-mukuta crown
      const wHead = sStep(y, -0.105, -0.02);
      const wCrown = sStep(y, 0.085, 0.145);
      // Thick flared base merges smoothly into the broad sculpted trapezius / collarbone slope
      const rNeck = 0.082 + sStep(y, -0.09, -0.14) * 0.032;
      const ht = clamp01((y + 0.02) / 0.18);
      const rHead = 0.128 * Math.pow(Math.max(0.08, Math.sin(Math.min(1, ht * 0.92 + 0.08) * Math.PI)), 0.34);
      const ct = clamp01((y - 0.12) / 0.28);
      // Rounded dome-topped jata-mukuta crown (no sharp needle spike!)
      const crownDome = Math.sqrt(Math.max(0.015, 1 - Math.pow(sStep(y, 0.32, 0.435), 2.1)));
      const rCrown = 0.118 * (1 - 0.28 * Math.pow(ct, 1.25)) * crownDome;

      let r = rNeck * (1 - wHead) + rHead * wHead;
      r = r * (1 - wCrown) + rCrown * wCrown;
      let ao = 0.84;

      // Detailed front facial carving (th centered at 0 facing +Z!)
      if (ath < 1.3 && y > -0.1 && y < 0.14) {
        const brow = gExp(y - 0.056, 0.012) * gExp(ath - 0.28, 0.22);
        const socket = gExp(Math.hypot((ath - 0.34) / 0.22, (y - 0.032) / 0.022), 0.9);
        const eyeLid = gExp(y - 0.036, 0.008) * gExp(ath - 0.34, 0.18);
        const eyeSlit = gExp(y - 0.028, 0.0045) * gExp(ath - 0.34, 0.16);
        const nose =
          gExp(ath, 0.14 + clamp01((0.05 - y) / 0.065) * 0.08) *
          sStep(y, -0.025, 0.0) *
          sStep(y, 0.065, 0.04) *
          (0.018 + clamp01((0.05 - y) / 0.06) * 0.024);
        const nostril = gExp(ath - 0.14, 0.06) * gExp(y + 0.012, 0.008);
        const cheek = gExp(ath - 0.56, 0.26) * gExp(y + 0.014, 0.03);
        const mStache = gExp(y - (-0.034 - 0.014 * Math.pow(ath / 0.45, 1.4)), 0.009) * gExp(ath - 0.18, 0.22);
        const lips = gExp(y + 0.048, 0.012) * gExp(ath, 0.24);
        const lipPart = gExp(y + 0.046, 0.0045) * gExp(ath, 0.22);
        const chin = gExp(ath, 0.26) * gExp(y + 0.078, 0.022);

        r += brow * 0.015 - socket * 0.011 + eyeLid * 0.014 - eyeSlit * 0.006 + nose * 1.32 + cheek * 0.013 + mStache * 0.011 + lips * 0.013 - lipPart * 0.006 + chin * 0.014;
        ao -= socket * 0.14 + eyeSlit * 0.2 + nostril * 0.16 + lipPart * 0.18;
        ao += brow * 0.12 + nose * 2.1 + cheek * 0.08 + lips * 0.08;
      }

      // Elongated sculpted earlobes & heavy circular kundala discs
      const eD = Math.abs(ath - 1.45);
      if (eD < 0.35 && y > -0.095 && y < 0.065) {
        const ear = gExp(eD, 0.14) * gExp(y + 0.02, 0.055);
        const disc = gExp(Math.hypot(eD / 0.16, (y + 0.058) / 0.026), 0.85);
        r += ear * 0.018 + disc * 0.022;
        ao -= gExp(eD - 0.18, 0.06) * 0.22;
      }

      // Tiered jata-mukuta diadem, vertical matted hair flutes & kirtimukha medallion
      if (y > 0.095) {
        const diadem = gExp(y - 0.125, 0.018);
        const pearls = 0.5 + 0.5 * Math.cos(th * 24);
        const flutes = Math.cos(th * 18) * 0.0045 * sStep(y, 0.14, 0.22) * sStep(y, 0.4, 0.32);
        const midBand = gExp(y - 0.23, 0.015) + gExp(y - 0.33, 0.013);
        const crest = gExp(ath, 0.36) * gExp(y - 0.185, 0.042);
        r += diadem * (0.016 + 0.005 * pearls) + flutes + midBand * 0.012 + crest * 0.024;
        ao -= gExp(y - 0.1, 0.008) * 0.24 + gExp(y - 0.212, 0.008) * 0.16 + gExp(y - 0.312, 0.008) * 0.14;
        ao += (diadem + crest) * 0.1;
      }

      // Flanking coiled hair curls resting behind ears toward shoulders
      if (ath > 1.6 && y > -0.11 && y < 0.12) {
        const curl = 0.5 + 0.5 * Math.cos(th * 16 + y * 36);
        r += curl * 0.014;
        ao -= (1 - curl) * 0.16;
      }

      const micro = fbm3(th * 3.4, y * 14, r * 12, 2);
      const rf = Math.max(0.018, r + micro * 0.0022);
      const vi = iv * (segU + 1) + iu;
      pos[vi * 3] = rf * Math.sin(th) * 1.04;
      pos[vi * 3 + 1] = y;
      pos[vi * 3 + 2] = rf * Math.cos(th) * 0.96;
      uv[vi * 2] = fu * 2;
      uv[vi * 2 + 1] = fv * 2;

      const s = clamp01(ao + micro * 0.08);
      tmp.copy(cDeep).lerp(cMid, sStep(s, 0.12, 0.72)).lerp(cHigh, sStep(s, 0.68, 1.0) * 0.52);
      col[vi * 3] = tmp.r;
      col[vi * 3 + 1] = tmp.g;
      col[vi * 3 + 2] = tmp.b;
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** Paint subtle authentic grey-brown weathered basalt vertex colors onto any sculpted shrine sub-mesh. */
function applyBasaltVertexColors(geo: THREE.BufferGeometry, darkHex: number, midHex: number, highHex: number): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const cD = new THREE.Color(darkHex);
  const cM = new THREE.Color(midHex);
  const cH = new THREE.Color(highHex);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ny = nrm ? nrm.getY(i) : 0;
    const nz = nrm ? nrm.getZ(i) : 0;
    const n = fbm3(x * 5.2 + 0.7, y * 5.2, z * 5.2 - 0.5, 2);
    const t = clamp01(0.55 + ny * 0.2 + nz * 0.14 + n * 0.22);
    tmp.copy(cD).lerp(cM, sStep(t, 0.15, 0.68)).lerp(cH, sStep(t, 0.68, 1.0) * 0.45);
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

/** Anatomically coherent 6th-century Elephanta Dvarapala guardian dedicated exclusively to the Lingam shrine. */
function makeShrineDvarapala(scale: number, mats: ElephantaMats, poseSide: -1 | 1): THREE.Group {
  const g = new THREE.Group();
  g.name = poseSide < 0 ? 'shrine-dvarapala-left' : 'shrine-dvarapala-right';
  const stone = mats.shrineSculpt;
  const dark = mats.shrineBasalt;
  const addVC = (geo: THREE.BufferGeometry, d = 0x221d1a, m = 0x564e46, h = 0x7a6f63) => {
    applyBasaltVertexColors(geo, d, m, h);
    const mesh = new THREE.Mesh(geo, stone);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.skipAutoUV = true;
    return mesh;
  };
  const makeTubeLimb = (pts: [number, number, number][], rTop: number, rMid: number, rBot: number, segs = 12) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const tubeSegs = 20;
    const radSegs = segs;
    const geo = new THREE.TubeGeometry(curve, tubeSegs, 1, radSegs, false);
    const pos = geo.attributes.position;
    const center = new THREE.Vector3();
    for (let i = 0; i <= tubeSegs; i++) {
      const t = i / tubeSegs;
      curve.getPointAt(t, center);
      const rad = t < 0.5 ? rTop + (rMid - rTop) * (t * 2) : rMid + (rBot - rMid) * ((t - 0.5) * 2);
      for (let j = 0; j <= radSegs; j++) {
        const vi = i * (radSegs + 1) + j;
        pos.setXYZ(
          vi,
          center.x + (pos.getX(vi) - center.x) * rad,
          center.y + (pos.getY(vi) - center.y) * rad,
          center.z + (pos.getZ(vi) - center.z) * rad
        );
      }
    }
    return addVC(geo);
  };

  // Carved stepped lotus pedestal seated flush on shrine plinth (y = 0)
  const pedBase = addVC(new THREE.BoxGeometry(0.66 * scale, 0.14 * scale, 0.44 * scale), 0x1c1815, 0x3b352f, 0x524940);
  pedBase.position.y = 0.07 * scale;
  g.add(pedBase);
  const pedTop = addVC(new THREE.BoxGeometry(0.58 * scale, 0.09 * scale, 0.38 * scale), 0x201c19, 0x453e37, 0x5d5349);
  pedTop.position.y = 0.185 * scale;
  g.add(pedTop);

  // Subtle carved niche backing slab behind guardian tying relief into corner pier stone
  const reliefBacking = addVC(new THREE.BoxGeometry(0.58 * scale, 1.98 * scale, 0.1 * scale), 0x1b1714, 0x35302b, 0x463f38);
  reliefBacking.position.set(0, 1.2 * scale, -0.09 * scale);
  g.add(reliefBacking);

  // Grounded bare feet & muscular tapered legs in natural tribhanga contrapposto (outer leg straight, inner flexed)
  const m = poseSide; // +1 means shrine portal's right pier (+X), so outer club is on +X!
  const lLeg = makeTubeLimb(
    [
      [m * -0.1 * scale, 1.02 * scale, 0.01 * scale],
      [m * -0.135 * scale, 0.64 * scale, 0.065 * scale],
      [m * -0.115 * scale, 0.25 * scale, 0.025 * scale],
    ],
    0.092 * scale,
    0.072 * scale,
    0.048 * scale
  );
  const rLeg = makeTubeLimb(
    [
      [m * 0.105 * scale, 1.02 * scale, 0.01 * scale],
      [m * 0.115 * scale, 0.64 * scale, 0.03 * scale],
      [m * 0.11 * scale, 0.25 * scale, 0.02 * scale],
    ],
    0.092 * scale,
    0.074 * scale,
    0.05 * scale
  );
  g.add(lLeg, rLeg);

  [-0.115, 0.11].forEach((fx) => {
    const foot = addVC(new THREE.BoxGeometry(0.11 * scale, 0.055 * scale, 0.18 * scale));
    foot.position.set(m * fx * scale, 0.255 * scale, 0.07 * scale);
    g.add(foot);
    // Carved anklets (nupura)
    const ank = addVC(new THREE.TorusGeometry(0.052 * scale, 0.012 * scale, 7, 14), 0x2a241f, 0x62584e, 0x867a6c);
    ank.rotation.x = Math.PI / 2;
    ank.position.set(m * fx * scale, 0.295 * scale, 0.025 * scale);
    g.add(ank);
  });

  // Layered pleated draped dhoti (antariya) with vertical carved folds + knotted waist sash (mekhala)
  const dhotiPts = [
    new THREE.Vector2(0.15, 0),
    new THREE.Vector2(0.21, 0.16),
    new THREE.Vector2(0.225, 0.34),
    new THREE.Vector2(0.21, 0.5),
    new THREE.Vector2(0.185, 0.58),
  ];
  const dGeo = new THREE.LatheGeometry(dhotiPts, 28);
  const dPos = dGeo.attributes.position;
  for (let i = 0; i < dPos.count; i++) {
    const x = dPos.getX(i), y = dPos.getY(i), z = dPos.getZ(i);
    const a = Math.atan2(x, z);
    const pleat = Math.cos(a * 14) * 0.009 * (1 - y / 0.65);
    dPos.setXYZ(i, x * 1.12 * scale + Math.sin(a) * pleat * scale, y * scale, z * 0.72 * scale + Math.cos(a) * pleat * scale);
  }
  const dhoti = addVC(dGeo, 0x211d1a, 0x5c534a, 0x7f7367);
  dhoti.position.set(0, 0.52 * scale, 0.015 * scale);
  g.add(dhoti);

  // Carved central pleated dhoti tail drape falling cleanly between legs with tapered hem
  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.056 * scale, 0.22 * scale);
  tailShape.lineTo(0.056 * scale, 0.22 * scale);
  tailShape.lineTo(0.044 * scale, -0.14 * scale);
  tailShape.quadraticCurveTo(0.0, -0.22 * scale, -0.044 * scale, -0.14 * scale);
  tailShape.closePath();
  const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
    depth: 0.028 * scale,
    bevelEnabled: true,
    bevelThickness: 0.008 * scale,
    bevelSize: 0.008 * scale,
    bevelSegments: 2,
  });
  const tail = addVC(tailGeo, 0x231e1b, 0x62584d, 0x84786a);
  tail.position.set(0, 0.78 * scale, 0.132 * scale);
  g.add(tail);

  // Ornate carved hip sash / girdle (mekhala) with central lotus clasp & side loop
  const girdle = addVC(new THREE.TorusGeometry(0.205 * scale, 0.032 * scale, 9, 20), 0x28221e, 0x6a5f54, 0x8c7f70);
  girdle.rotation.x = Math.PI / 2 - 0.08;
  girdle.scale.set(1.08, 0.72, 1.0);
  girdle.position.set(0, 1.06 * scale, 0.02 * scale);
  g.add(girdle);
  const clasp = addVC(new THREE.CylinderGeometry(0.052 * scale, 0.052 * scale, 0.04 * scale, 12), 0x2e2822, 0x73675a, 0x948777);
  clasp.rotation.x = Math.PI / 2;
  clasp.position.set(0, 1.06 * scale, 0.155 * scale);
  g.add(clasp);

  // Anatomically proportioned broad heroic torso with subtle chest/pectoral contour & waist taper
  const tPts = [
    new THREE.Vector2(0.165, 0),
    new THREE.Vector2(0.175, 0.14),
    new THREE.Vector2(0.195, 0.3),
    new THREE.Vector2(0.24, 0.46),
    new THREE.Vector2(0.268, 0.56),
    new THREE.Vector2(0.215, 0.64),
    new THREE.Vector2(0.105, 0.72),
  ];
  const tGeo = new THREE.LatheGeometry(tPts, 28);
  tGeo.scale(1.16 * scale, scale, 0.68 * scale);
  const torso = addVC(tGeo);
  const torsoX = m * 0.01 * scale;
  const torsoY = 1.02 * scale;
  const torsoZ = 0.015 * scale;
  torso.position.set(torsoX, torsoY, torsoZ);
  torso.rotation.z = -m * 0.04;
  g.add(torso);

  // Surface sampler mirroring tPts exactly so all necklaces & sacred thread hug the sculpted chest cleanly!
  const sampleTorsoR = (ly: number): number => {
    for (let i = 0; i < tPts.length - 1; i++) {
      const a = tPts[i];
      const b = tPts[i + 1];
      if (ly >= a.y && ly <= b.y) {
        const u = (ly - a.y) / (b.y - a.y);
        return a.x + (b.x - a.x) * u;
      }
    }
    return tPts[tPts.length - 1].x;
  };
  const torsoSurfPt = (ly: number, theta: number, pad = 1.025): THREE.Vector3 => {
    const r = sampleTorsoR(ly);
    const lx = r * 1.16 * Math.sin(theta) * pad;
    const lz = r * 0.68 * Math.cos(theta) * pad;
    const rot = -m * 0.04;
    const rx = lx * Math.cos(rot) - ly * Math.sin(rot);
    const ry = lx * Math.sin(rot) + ly * Math.cos(rot);
    return new THREE.Vector3(torsoX + rx * scale, torsoY + ry * scale, torsoZ + lz * scale);
  };

  // Fitted graiveyaka torque collar hugging the base of the neck / collarbones (never spilling onto shoulders!)
  const collarPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const th = (u - 0.5) * Math.PI * 1.05;
    const ly = 0.685 - Math.cos(th) * 0.042;
    collarPts.push(torsoSurfPt(ly, th, 1.04));
  }
  g.add(addVC(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(collarPts), 18, 0.016 * scale, 8, false), 0x2b2520, 0x72675a, 0x948777));

  // Fitted draped hara necklace curving neatly across the upper pectorals
  const haraPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const th = (u - 0.5) * Math.PI * 0.88;
    const ly = 0.65 - Math.pow(Math.max(0, Math.cos(th * 0.95)), 1.25) * 0.14;
    haraPts.push(torsoSurfPt(ly, th, 1.038));
  }
  g.add(addVC(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(haraPts), 18, 0.013 * scale, 8, false), 0x2b2520, 0x6f6457, 0x908373));

  // Fitted diagonal yajnopavita sacred thread sweeping cleanly from left collarbone down to right hip girdle
  const sashPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const ly = 0.64 * (1 - u) + 0.06 * u;
    const th = -0.92 * (1 - u) + 1.02 * u;
    sashPts.push(torsoSurfPt(ly, th, 1.026));
  }
  g.add(addVC(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sashPts), 20, 0.011 * scale, 7, false), 0x2d2722, 0x706558, 0x928576));

  // Smooth sculpted deltoid shoulder caps seamlessly joining arms into heroic torso
  [-1, 1].forEach((side) => {
    const deltoid = addVC(new THREE.SphereGeometry(0.088 * scale, 14, 12));
    deltoid.scale.set(1.05, 0.92, 0.88);
    deltoid.position.set(side * 0.245 * scale, 1.56 * scale, 0.02 * scale);
    g.add(deltoid);
  });

  // Outer arm leaning authoritatively onto heavy carved gada mace/club
  const outerArm = makeTubeLimb(
    [
      [m * 0.245 * scale, 1.56 * scale, 0.02 * scale],
      [m * 0.34 * scale, 1.32 * scale, 0.085 * scale],
      [m * 0.275 * scale, 1.07 * scale, 0.135 * scale],
    ],
    0.072 * scale,
    0.056 * scale,
    0.045 * scale
  );
  // Inner arm bent cleanly onto hip/girdle framing the shrine doorway
  const innerArm = makeTubeLimb(
    [
      [-m * 0.238 * scale, 1.56 * scale, 0.02 * scale],
      [-m * 0.32 * scale, 1.34 * scale, 0.08 * scale],
      [-m * 0.195 * scale, 1.1 * scale, 0.125 * scale],
    ],
    0.072 * scale,
    0.056 * scale,
    0.044 * scale
  );
  g.add(outerArm, innerArm);

  // Fitted upper-arm keyura armlets angled cleanly to biceps
  const oArmlet = addVC(new THREE.TorusGeometry(0.062 * scale, 0.012 * scale, 7, 16), 0x2b2520, 0x706558, 0x918475);
  oArmlet.rotation.set(Math.PI / 2 - 0.18, 0, -m * 0.34);
  oArmlet.position.set(m * 0.292 * scale, 1.44 * scale, 0.055 * scale);
  g.add(oArmlet);
  const iArmlet = addVC(new THREE.TorusGeometry(0.062 * scale, 0.012 * scale, 7, 16), 0x2b2520, 0x706558, 0x918475);
  iArmlet.rotation.set(Math.PI / 2 - 0.18, 0, m * 0.32);
  iArmlet.position.set(-m * 0.282 * scale, 1.44 * scale, 0.052 * scale);
  g.add(iArmlet);

  // Sculpted lotus-ribbed gada club resting firmly on the pedestal outer corner
  const gPts = [
    new THREE.Vector2(0.092, 0),
    new THREE.Vector2(0.104, 0.08),
    new THREE.Vector2(0.096, 0.22),
    new THREE.Vector2(0.055, 0.48),
    new THREE.Vector2(0.036, 0.72),
    new THREE.Vector2(0.052, 0.775),
    new THREE.Vector2(0.038, 0.82),
    new THREE.Vector2(0.022, 0.84),
  ];
  const gGeo = new THREE.LatheGeometry(gPts, 16);
  gGeo.scale(scale, scale, scale);
  const gada = addVC(gGeo, 0x1b1714, 0x423b35, 0x62584d);
  gada.position.set(m * 0.275 * scale, 0.23 * scale, 0.12 * scale);
  g.add(gada);
  // Subtle rounded hand gripping gada pommel + wrist bangle
  const wrist = addVC(new THREE.TorusGeometry(0.044 * scale, 0.01 * scale, 7, 14), 0x2b2520, 0x706558, 0x918475);
  wrist.rotation.x = Math.PI / 2 + 0.35;
  wrist.position.set(m * 0.28 * scale, 1.125 * scale, 0.132 * scale);
  g.add(wrist);
  const hand = addVC(new THREE.SphereGeometry(0.05 * scale, 10, 8));
  hand.scale.set(0.95, 0.82, 1.05);
  hand.position.set(m * 0.275 * scale, 1.072 * scale, 0.128 * scale);
  g.add(hand);

  // Subtle carved head with distinct features, heavy kundalas & rounded tiered jata-mukuta seated cleanly onto neck
  const head = new THREE.Mesh(makeShrineDvarapalaHeadGeo(), stone);
  head.scale.setScalar(scale);
  head.position.set(m * 0.018 * scale, 1.825 * scale, 0.022 * scale);
  head.rotation.y = -m * 0.16; // gazes slightly inward toward entering devotees!
  head.castShadow = true;
  head.receiveShadow = true;
  head.userData.skipAutoUV = true;
  g.add(head);

  // Ensure dark material reference keeps shadow consistency
  void dark;
  return g;
}

/** Build the historically informed carved square Yoni Peetha with recessed basin, drainage channel, Somasutra spout & dark polished basalt Lingam. */
function buildSculptedLingamAndYoniPeetha(mats: ElephantaMats): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'yoni-peetha-and-shiva-lingam';

  const addStoneVC = (geo: THREE.BufferGeometry, d = 0x1e1a17, m = 0x4b443d, h = 0x6d6358) => {
    applyBasaltVertexColors(geo, d, m, h);
    const mesh = new THREE.Mesh(geo, mats.shrineSculpt);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.skipAutoUV = true;
    return mesh;
  };

  // --- 1. SUBSTANTIAL SQUARE STEPPED ADHISHTHANA / PITHA BASE (y = 0.22 .. 0.80) ---
  // Upana bottom footing flush on shrine floor (y = 0.22)
  const upana = addStoneVC(new THREE.BoxGeometry(1.88, 0.12, 1.88), 0x1b1714, 0x3f3933, 0x585047);
  upana.position.y = 0.28;
  grp.add(upana);

  // Bevelled jagati lower course
  const jagati = addStoneVC(new THREE.BoxGeometry(1.72, 0.14, 1.72), 0x1d1916, 0x48413a, 0x63594f);
  jagati.position.y = 0.41;
  grp.add(jagati);

  // Rounded classical kumuda torus molding band
  const kumuda = addStoneVC(new THREE.BoxGeometry(1.64, 0.08, 1.64), 0x201c18, 0x524a42, 0x70655a);
  kumuda.position.y = 0.52;
  grp.add(kumuda);

  // Recessed kantha shadow neck with corner mini-pilasters
  const kantha = addStoneVC(new THREE.BoxGeometry(1.48, 0.14, 1.48), 0x181512, 0x36302b, 0x4c443c);
  kantha.position.y = 0.63;
  grp.add(kantha);
  [-0.72, 0.72].forEach((px) => {
    [-0.72, 0.72].forEach((pz) => {
      const cp = addStoneVC(new THREE.BoxGeometry(0.14, 0.15, 0.14), 0x201b17, 0x4e463e, 0x6a5f54);
      cp.position.set(px, 0.63, pz);
      grp.add(cp);
    });
  });

  // Flared overhanging kapota altar cornice deck slab (y = 0.70 .. 0.80)
  const deckSlab = addStoneVC(new THREE.BoxGeometry(1.74, 0.1, 1.74), 0x1f1b17, 0x4c453e, 0x6e6459);
  deckSlab.position.y = 0.75;
  grp.add(deckSlab);

  // --- 2. CARVED HOLLOWED YONI DECK, RAISED RIM & NORTH (+Z) DRAINAGE CHANNEL (y = 0.80 .. 0.92) ---
  // Note: ExtrudeGeometry shape is in XY; after rotation.x = +Math.PI/2, shape +Y maps to world +Z (North!)
  const rimShape = new THREE.Shape();
  const hw = 0.84;
  const rOut = 0.12;
  rimShape.moveTo(-hw + rOut, -hw);
  rimShape.lineTo(hw - rOut, -hw);
  rimShape.quadraticCurveTo(hw, -hw, hw, -hw + rOut);
  rimShape.lineTo(hw, hw - rOut);
  rimShape.quadraticCurveTo(hw, hw, hw - rOut, hw);
  // Cut North drainage channel exit straight through the +Y (world +Z) rim edge!
  const chHW = 0.12;
  rimShape.lineTo(chHW, hw);
  rimShape.lineTo(chHW, 0.44);
  // Trace circular central abhisheka basin opening clockwise around origin
  const basinR = 0.56;
  const startAng = Math.acos(clamp01(chHW / basinR));
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI * 0.5 - startAng) - (i / steps) * (Math.PI * 2 - 2 * startAng);
    rimShape.lineTo(Math.cos(a) * basinR, Math.sin(a) * basinR);
  }
  rimShape.lineTo(-chHW, hw);
  rimShape.lineTo(-hw + rOut, hw);
  rimShape.quadraticCurveTo(-hw, hw, -hw, hw - rOut);
  rimShape.lineTo(-hw, -hw + rOut);
  rimShape.quadraticCurveTo(-hw, -hw, -hw + rOut, -hw);

  const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  rimGeo.rotateX(Math.PI / 2); // +shape.Y -> world +Z, extrudes downward from top y = 0.91
  const rimMesh = addStoneVC(rimGeo, 0x1f1b18, 0x514941, 0x73685d);
  rimMesh.position.y = 0.91;
  grp.add(rimMesh);

  // Dark damp recessed basin floor encircling the Lingam base (y = 0.785)
  const basinFloor = addStoneVC(
    new THREE.CylinderGeometry(0.57, 0.55, 0.03, 36),
    0x141211,
    0x272421,
    0x37322e
  );
  basinFloor.position.y = 0.795;
  grp.add(basinFloor);

  // Subtle carved concentric collar ring hugging the base of the Lingam inside the basin
  const collarRing = addStoneVC(
    new THREE.TorusGeometry(0.325, 0.034, 12, 36),
    0x181513,
    0x3b3530,
    0x564e46
  );
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 0.818;
  grp.add(collarRing);

  // --- 3. OUTWARD-PROJECTING CARVED SOMASUTRA (PRANALA) DRAINAGE SPOUT (+Z North) ---
  // Spout trough floor + raised carved left/right side walls extending continuously from basin channel to z = 1.48!
  const spoutLen = 0.68;
  const spoutZ0 = 0.82;
  const spoutFloor = addStoneVC(
    new THREE.BoxGeometry(0.34, 0.06, spoutLen),
    0x181513,
    0x3e3832,
    0x595047
  );
  spoutFloor.position.set(0, 0.8, spoutZ0 + spoutLen * 0.5);
  grp.add(spoutFloor);
  // Damp mineral channel stain running inside the trough
  const wetChannel = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.014, spoutLen + 0.24),
    mats.basaltDark
  );
  wetChannel.position.set(0, 0.832, spoutZ0 + spoutLen * 0.5 - 0.12);
  grp.add(wetChannel);

  [-0.145, 0.145].forEach((sx) => {
    const sWall = addStoneVC(
      new THREE.BoxGeometry(0.09, 0.13, spoutLen),
      0x1f1b18,
      0x504840,
      0x72675c
    );
    sWall.position.set(sx, 0.87, spoutZ0 + spoutLen * 0.5);
    grp.add(sWall);
  });

  // Flared beveled stone lip at tip of Somasutra spout seated cleanly onto the trough floor & walls
  const lip = addStoneVC(
    new THREE.BoxGeometry(0.39, 0.072, 0.12),
    0x211d19,
    0x554c43,
    0x786c60
  );
  lip.position.set(0, 0.818, spoutZ0 + spoutLen + 0.03);
  lip.rotation.x = 0.24; // gentle downward pour angle!
  grp.add(lip);

  // Sculpted stepped stone support corbel bracket grounding the Somasutra solidly onto the plinth
  const supBase = addStoneVC(new THREE.BoxGeometry(0.3, 0.36, 0.28), 0x1b1714, 0x3b352f, 0x544b42);
  supBase.position.set(0, 0.4, 1.06);
  grp.add(supBase);
  const supCap = addStoneVC(new THREE.BoxGeometry(0.34, 0.18, 0.42), 0x1e1a17, 0x453e37, 0x62584d);
  supCap.position.set(0, 0.68, 1.12);
  grp.add(supCap);

  // --- 4. MONOLITHIC DARK POLISHED BASALT SHIVA LINGAM (ONE continuous sculpted Lathe profile!) ---
  const lingamPts: THREE.Vector2[] = [];
  const baseY = 0.78;
  const shaftTopY = 1.72;
  const crownTopY = 2.04;
  // Grounded slightly wider base emerging cleanly from the Yoni basin mortise
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const y = baseY + t * (shaftTopY - baseY);
    const r = 0.305 - 0.018 * Math.pow(t, 1.2) + Math.sin(t * Math.PI) * 0.005;
    lingamPts.push(new THREE.Vector2(r, y - baseY));
  }
  // Seamless noble rounded ellipsoidal Rudrabhaga dome (zero cylinder-sphere seam!)
  for (let i = 1; i <= 16; i++) {
    const a = (i / 16) * (Math.PI * 0.5);
    const r = 0.287 * Math.cos(a);
    const y = shaftTopY + (crownTopY - shaftTopY) * Math.sin(a);
    lingamPts.push(new THREE.Vector2(Math.max(0.001, r), y - baseY));
  }
  const lGeo = new THREE.LatheGeometry(lingamPts, 48);
  const lPos = lGeo.attributes.position;
  const lCol = new Float32Array(lPos.count * 3);
  const lDeep = new THREE.Color(0x141312);
  const lBody = new THREE.Color(0x232220);
  const lSheen = new THREE.Color(0x363430);
  const tmp = new THREE.Color();
  for (let i = 0; i < lPos.count; i++) {
    const x = lPos.getX(i), y = lPos.getY(i), z = lPos.getZ(i);
    // Subtle authentic natural basalt surface imperfections (never sterile CGI plastic!)
    const imp = fbm3(x * 6.5 + 1.1, y * 4.2, z * 6.5 - 0.7, 3);
    const lenXZ = Math.hypot(x, z);
    if (lenXZ > 0.02 && y > 0.04) {
      const disp = imp * 0.0032;
      lPos.setXYZ(i, x + (x / lenXZ) * disp, y + imp * 0.0012, z + (z / lenXZ) * disp);
    }
    const hNorm = clamp01(y / (crownTopY - baseY));
    const baseDamp = sStep(hNorm, 0.0, 0.28);
    const stoneVal = clamp01(0.28 + baseDamp * 0.34 + hNorm * 0.22 + imp * 0.24);
    tmp.copy(lDeep).lerp(lBody, sStep(stoneVal, 0.12, 0.7)).lerp(lSheen, sStep(stoneVal, 0.7, 1.0) * 0.45);
    lCol[i * 3] = tmp.r;
    lCol[i * 3 + 1] = tmp.g;
    lCol[i * 3 + 2] = tmp.b;
  }
  lGeo.setAttribute('color', new THREE.BufferAttribute(lCol, 3));
  lGeo.computeVertexNormals();
  // Weld LatheGeometry seam normals (phi = 0 and phi = 2π) so the polished basalt Lingam shows zero vertical crease!
  const lSegs = 48;
  const ringPts = lingamPts.length;
  const lNrm = lGeo.attributes.normal;
  for (let r = 0; r < ringPts; r++) {
    const i0 = r;
    const i1 = lSegs * ringPts + r;
    if (i1 >= lNrm.count) continue;
    const nx = lNrm.getX(i0) + lNrm.getX(i1);
    const ny = lNrm.getY(i0) + lNrm.getY(i1);
    const nz = lNrm.getZ(i0) + lNrm.getZ(i1);
    const len = Math.hypot(nx, ny, nz) || 1;
    lNrm.setXYZ(i0, nx / len, ny / len, nz / len);
    lNrm.setXYZ(i1, nx / len, ny / len, nz / len);
  }
  lNrm.needsUpdate = true;

  const lingamMesh = new THREE.Mesh(lGeo, mats.lingamHeroStone);
  lingamMesh.name = 'hero-shiva-lingam';
  lingamMesh.position.y = baseY;
  lingamMesh.castShadow = true;
  lingamMesh.receiveShadow = true;
  lingamMesh.userData.skipAutoUV = true;
  grp.add(lingamMesh);

  return grp;
}

function buildLingamShrine(mats: ElephantaMats): THREE.Group {
  const g = new THREE.Group();
  g.name = 'elephanta-lingam-shrine';

  const outerS = 4.24;
  const wallT = 0.48;
  const shrineH = HALL_H;
  const doorW = 1.94;
  const doorH = 2.76;
  const segW = (outerS - doorW) * 0.5;
  const archStone = mats.shrineBasalt;
  const trimStone = mats.basaltDark;

  // Stepped rock-cut plinth base enlarged slightly to ground all 8 guardian pedestals cleanly on top
  const lowerPlinth = new THREE.Mesh(new THREE.BoxGeometry(outerS + 1.04, 0.11, outerS + 1.04), trimStone);
  lowerPlinth.position.y = 0.055;
  lowerPlinth.receiveShadow = true;
  g.add(lowerPlinth);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(outerS + 0.88, 0.12, outerS + 0.88), archStone);
  plinth.position.y = 0.16;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Heavy overhanging rock-cut ceiling cornice uniting the shrine organically into the cave roof
  const corniceLower = new THREE.Mesh(new THREE.BoxGeometry(outerS + 0.28, 0.14, outerS + 0.28), archStone);
  corniceLower.position.y = shrineH - 0.3;
  g.add(corniceLower);
  const corniceTop = new THREE.Mesh(new THREE.BoxGeometry(outerS + 0.54, 0.22, outerS + 0.54), trimStone);
  corniceTop.position.y = shrineH - 0.11;
  g.add(corniceTop);

  for (let side = 0; side < 4; side++) {
    const wallGrp = new THREE.Group();
    wallGrp.rotation.y = (side * Math.PI) / 2;

    [-1, 1].forEach((s) => {
      // Heavy monolithic excavated corner pier
      const pierX = s * (doorW * 0.5 + segW * 0.5);
      const pierZ = outerS * 0.5 - wallT * 0.5;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(segW, shrineH - 0.22, wallT), archStone);
      pier.position.set(pierX, 0.22 + (shrineH - 0.22) * 0.5, pierZ);
      pier.castShadow = true;
      pier.receiveShadow = true;
      wallGrp.add(pier);

      // Grounding basal dado molding wrapping each pier cleanly onto plinth
      const pierDado = new THREE.Mesh(new THREE.BoxGeometry(segW + 0.08, 0.26, wallT + 0.08), trimStone);
      pierDado.position.set(pierX, 0.35, pierZ);
      wallGrp.add(pierDado);

      // Outer corner pilaster capital / bracket connecting pier solidly to cave ceiling
      const cap = new THREE.Mesh(new THREE.BoxGeometry(segW + 0.12, 0.2, wallT + 0.14), trimStone);
      cap.position.set(pierX, shrineH - 0.44, pierZ);
      wallGrp.add(cap);

      // Three-stepped carved dvara-shakha recessed door jamb frame (outer + inner reveal, zero Z-fighting!)
      const jInner = new THREE.Mesh(new THREE.BoxGeometry(0.11, doorH, wallT + 0.06), trimStone);
      jInner.position.set(s * (doorW * 0.5 + 0.04), 0.22 + doorH * 0.5, pierZ);
      wallGrp.add(jInner);

      const jMid = new THREE.Mesh(new THREE.BoxGeometry(0.14, doorH + 0.1, wallT + 0.14), mats.carved);
      jMid.position.set(s * (doorW * 0.5 + 0.14), 0.22 + (doorH + 0.1) * 0.5, pierZ);
      wallGrp.add(jMid);

      const jOuter = new THREE.Mesh(new THREE.BoxGeometry(0.11, doorH + 0.2, wallT + 0.22), trimStone);
      jOuter.position.set(s * (doorW * 0.5 + 0.23), 0.22 + (doorH + 0.2) * 0.5, pierZ);
      wallGrp.add(jOuter);

      // Carved jamb base pedestal block (purnaghata footing)
      const jFoot = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, wallT + 0.26), trimStone);
      jFoot.position.set(s * (doorW * 0.5 + 0.16), 0.38, pierZ);
      wallGrp.add(jFoot);

      // Dedicated anatomically sculpted rock-cut Dvarapala flanking each of the four portals!
      const dv = makeShrineDvarapala(0.95, mats, s as -1 | 1);
      dv.position.set(s * (doorW * 0.5 + 0.58), 0.22, outerS * 0.5 + 0.16);
      wallGrp.add(dv);
    });

    // Excavated monolithic doorway header & multi-tier carved uttaranga entablature
    const headH = shrineH - 0.22 - doorH;
    const header = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.18, headH - 0.06, wallT + 0.04), trimStone);
    header.position.set(0, 0.22 + doorH + 0.06 + (headH - 0.06) * 0.5, outerS * 0.5 - wallT * 0.5);
    wallGrp.add(header);

    // Inner & outer carved door lintel frames (offset cleanly to avoid soffit Z-fighting!)
    const lintelInner = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.44, 0.16, wallT + 0.16), mats.carved);
    lintelInner.position.set(0, 0.22 + doorH + 0.055, outerS * 0.5 - wallT * 0.5);
    wallGrp.add(lintelInner);

    // Projecting carved frieze & dentil/kudu-motif overdoor molding (uttaranga)
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.68, 0.18, 0.18), archStone);
    frieze.position.set(0, 0.22 + doorH + 0.24, outerS * 0.5 + 0.08);
    wallGrp.add(frieze);
    [-0.78, -0.39, 0, 0.39, 0.78].forEach((kx) => {
      const kudu = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.12), mats.carved);
      kudu.position.set(kx, 0.22 + doorH + 0.24, outerS * 0.5 + 0.15);
      wallGrp.add(kudu);
    });
    const overHood = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.86, 0.16, 0.32), trimStone);
    overHood.position.set(0, 0.22 + doorH + 0.42, outerS * 0.5 + 0.12);
    wallGrp.add(overHood);

    // Carved udumbara threshold sill + rounded chandrasila moonstone step on all 4 portals
    const moonOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(doorW * 0.48, doorW * 0.53, 0.11, 20, 1, false, -Math.PI * 0.5, Math.PI),
      mats.floorStone
    );
    moonOuter.position.set(0, 0.055, outerS * 0.5 + 0.52);
    wallGrp.add(moonOuter);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.18, 0.16, 0.34), trimStone);
    sill.position.set(0, 0.18, outerS * 0.5 + 0.14);
    wallGrp.add(sill);

    g.add(wallGrp);
  }

  // Hero sculpted square Yoni Peetha, hollow drainage channel, Somasutra spout & dark polished basalt Lingam
  g.add(buildSculptedLingamAndYoniPeetha(mats));

  // Subtle brass oil diya lamp resting respectfully near the East/South entrance inside the sanctum
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.075, 14), mats.lampAmber);
  lamp.position.set(0.58, 0.258, outerS * 0.5 - 0.88);
  g.add(lamp);

  return g;
}

// ---------- CAVE 1: THE GREAT CAVE ----------
function buildCave1GreatHall(mats: ElephantaMats): THREE.Group {
  const g = new THREE.Group();
  g.name = 'elephanta-cave1-great-hall';

  // 1. Weathered monolithic basalt rock floor — organic erosion & worn pilgrim paths (zero modern tile grid!)
  const hallCenterZ = (HALL_FRONT_Z + HALL_BACK_Z) * 0.5;
  const floorGeo = new THREE.BoxGeometry(HALL_W + 1.0, 0.44, HALL_DEPTH + 1.0, 36, 1, 32);
  const flPos = floorGeo.attributes.position as THREE.BufferAttribute;
  const flCol = new Float32Array(flPos.count * 3);
  const fcDark = new THREE.Color(0x28231e);
  const fcMid = new THREE.Color(0x4b433b);
  const fcWorn = new THREE.Color(0x645a4f);
  const fTmp = new THREE.Color();
  for (let i = 0; i < flPos.count; i++) {
    const vx = flPos.getX(i), vy = flPos.getY(i), vz = flPos.getZ(i);
    const wz = vz + hallCenterZ;
    let dispY = 0;
    let wear = 0.5;
    if (vy > 0) {
      // Keep shrine plinth footprint & entrance threshold level while adding gentle rock-cut undulation in aisles
      const distShrine = Math.hypot(vx - SHRINE_X, wz - SHRINE_Z);
      const shrineMask = smoothstep((distShrine - 2.65) / 1.4);
      const edgeMask = smoothstep(Math.min(HALL_W * 0.5 - Math.abs(vx), HALL_DEPTH * 0.5 - Math.abs(vz)) / 1.2);
      const und = fbm3(vx * 0.52 + 0.4, 0.2, wz * 0.48 - 0.6, 3);
      dispY = und * 0.022 * shrineMask * edgeMask;
      // Subtle worn warm patina down main central Trimurti & transverse pilgrim paths
      const mainPath = 1 - smoothstep((Math.abs(vx) - 1.8) / 2.6);
      const crossPath = 1 - smoothstep((Math.abs(wz + 10.6) - 1.6) / 2.2);
      const edgeDark = smoothstep(Math.min(HALL_W * 0.5 - Math.abs(vx), HALL_DEPTH * 0.5 - Math.abs(vz)) / 2.8);
      wear = Math.min(1, Math.max(0, 0.34 + 0.36 * edgeDark + 0.26 * Math.max(mainPath, crossPath) + und * 0.16));
      flPos.setY(i, vy + dispY);
    }
    fTmp.copy(fcDark).lerp(fcMid, smoothstep(wear / 0.62)).lerp(fcWorn, smoothstep((wear - 0.55) / 0.45) * 0.6);
    flCol[i * 3] = fTmp.r;
    flCol[i * 3 + 1] = fTmp.g;
    flCol[i * 3 + 2] = fTmp.b;
  }
  floorGeo.setAttribute('color', new THREE.BufferAttribute(flCol, 3));
  floorGeo.computeVertexNormals();
  const floor = new THREE.Mesh(floorGeo, mats.floorBasalt);
  floor.position.set(0, FLOOR_Y - 0.22, hallCenterZ);
  floor.receiveShadow = true;
  floor.userData.skipAutoUV = true;
  g.add(floor);

  // Subtle carved entrance threshold sill unifying terrace stairs into the excavated hall floor
  const sillGeo = makeChamferedBoxGeo(6.4, 0.08, 0.62, 0.04, 6, 1, 2);
  paintArchBasalt(sillGeo, 0x25201b, 0x4f463d, 0x6b5f53, -0.04, 0.04, 0.005, 4.1);
  const sill = new THREE.Mesh(sillGeo, mats.floorBasalt);
  sill.position.set(0, FLOOR_Y - 0.015, HALL_FRONT_Z - 0.05);
  sill.receiveShadow = true;
  sill.userData.skipAutoUV = true;
  g.add(sill);

  // 2. Single continuous excavated volcanic basalt ceiling vault with smooth integrated structural rock ribs
  //    & curved perimeter coves meeting the walls cleanly (eliminates floating rectangular beam slabs & corbels!)
  const ceilGeo = new THREE.BoxGeometry(HALL_W + 2.2, 0.78, HALL_DEPTH + 2.2, 72, 1, 64);
  const clPos = ceilGeo.attributes.position as THREE.BufferAttribute;
  const clUv = ceilGeo.attributes.uv as THREE.BufferAttribute;
  const clCol = new Float32Array(clPos.count * 3);
  const ccDeep = new THREE.Color(0x342f2a);
  const ccMid = new THREE.Color(0x524940);
  const ccLite = new THREE.Color(0x6b6054);
  const cTmp = new THREE.Color();
  const beamXs = [-6.2, -3.1, 0, 3.1, 6.2];
  const beamZs = [2.45, -1.6, -5.0, -8.4, -11.4];
  for (let i = 0; i < clUv.count; i++) {
    clUv.setXY(i, clUv.getX(i) * 3.5, clUv.getY(i) * 3.0);
  }
  for (let i = 0; i < clPos.count; i++) {
    const vx = clPos.getX(i), vy = clPos.getY(i), vz = clPos.getZ(i);
    const wz = vz + hallCenterZ;
    let ao = 0.56;
    if (vy < 0) {
      // Smooth rounded structural rock ribs sculpted directly out of the living ceiling mass above accepted pillars
      // Broad enough to cradle both X and Z potika bracket arms cleanly without protruding corners or gaps
      const nearX = Math.min(...beamXs.map((bx) => Math.abs(vx - bx)));
      const nearZ = Math.min(...beamZs.map((bz) => Math.abs(wz - bz)));
      const ribZ = 1.0 - smoothstep((nearZ - 0.34) / 0.58);
      const ribX = 1.0 - smoothstep((nearX - 0.30) / 0.52);
      const ribDrop = Math.max(ribZ * 0.40, ribX * 0.36);

      // Gentle curved rock cove haunch pulling the ceiling continuously down into the side & rear walls
      const edgeDistX = Math.max(0, HALL_W * 0.5 - Math.abs(vx));
      const edgeDistBack = Math.max(0, wz - HALL_BACK_Z);
      const edgeDist = Math.min(edgeDistX, edgeDistBack);
      const coveDrop = (1.0 - smoothstep(edgeDist / 1.15)) * 0.36;

      // Subtle irregular hand-excavated basalt undulation (soft rock mass, zero boxy slabs!)
      const nBroad = fbm3(vx * 0.36 + 2.1, 0.5, wz * 0.34 - 0.8, 3);
      const nFine = fbm3(vx * 1.15 - 0.6, 0.9, wz * 1.12 + 0.4, 2);
      const strata = Math.sin(vx * 0.65 + wz * 0.52 + nBroad * 1.4) * 0.022;
      const drop = Math.max(ribDrop, coveDrop);
      // Keep rib soffits squarely embedded over pillar potika tops (+4.31)
      const noiseScale = ribDrop > 0.22 ? 0.24 : 1.0;
      clPos.setY(i, vy + 0.06 - drop + (nBroad * 0.065 + nFine * 0.024 + strata) * noiseScale);

      // Restrained natural ambient occlusion: slightly darker in deep wall coves, warmer grey across bays & ribs
      const bayLift = smoothstep(Math.min(nearX, nearZ) / 1.1) * 0.20;
      const ribHighlight = ribDrop * 0.62;
      const coveShade = (1.0 - smoothstep(edgeDist / 1.35)) * 0.22;
      ao = Math.min(1, Math.max(0, 0.50 + bayLift + ribHighlight - coveShade + nBroad * 0.16));
    }
    cTmp.copy(ccDeep).lerp(ccMid, smoothstep(ao / 0.62)).lerp(ccLite, smoothstep((ao - 0.52) / 0.48) * 0.52);
    clCol[i * 3] = cTmp.r;
    clCol[i * 3 + 1] = cTmp.g;
    clCol[i * 3 + 2] = cTmp.b;
  }
  ceilGeo.setAttribute('color', new THREE.BufferAttribute(clCol, 3));
  ceilGeo.computeVertexNormals();
  const ceil = new THREE.Mesh(ceilGeo, mats.ceilingBasalt);
  ceil.position.set(0, FLOOR_Y + HALL_H + 0.36, hallCenterZ);
  ceil.receiveShadow = true;
  ceil.userData.skipAutoUV = true;
  g.add(ceil);

  // Subtle helper creating organically layered living rock-cut interior basalt wall slabs (zero uniform flat boxes!)
  const makeRockWall = (
    w: number,
    h: number,
    d: number,
    segX: number,
    segY: number,
    segZ: number,
    faceAxis: 'x' | 'z',
    faceSign: 1 | -1,
    seed: number,
    keepFlatMask?: (wx: number, wy: number, wz: number) => number,
    ox = 0,
    oy = 0,
    oz = 0
  ): THREE.Mesh => {
    const geo = new THREE.BoxGeometry(w, h, d, segX, segY, segZ);
    const p = geo.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const wDark = new THREE.Color(0x312c27);
    const wMid = new THREE.Color(0x534a41);
    const wHigh = new THREE.Color(0x6b6054);
    const tmp = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i), ly = p.getY(i), lz = p.getZ(i);
      const wx = lx + ox, wy = ly + oy, wz = lz + oz;
      const yn = (ly + h * 0.5) / h;
      const mask = keepFlatMask ? keepFlatMask(wx, wy, wz) : 1.0;
      const strata = Math.sin(wy * 2.9 + fbm3(wx * 0.35 + seed, wy * 0.25, wz * 0.35, 2) * 2.2) * 0.018;
      const und = fbm3(wx * 0.58 + seed, wy * 0.72 - seed * 0.4, wz * 0.58 + seed * 0.6, 3);
      const disp = (und * 0.036 + strata) * mask;
      if (faceAxis === 'z' && lz * faceSign > d * 0.35) {
        p.setZ(i, lz + faceSign * disp);
      } else if (faceAxis === 'x' && lx * faceSign > w * 0.35) {
        p.setX(i, lx + faceSign * disp);
      }
      // Vertical AO grounding wall smoothly into damp floor & recessed ceiling cove (never dead black!)
      const vAO = 0.76 + 0.24 * Math.sin(yn * Math.PI * 0.94 + 0.08);
      const t = Math.min(1, Math.max(0, (0.48 + und * 0.22 + strata * 3.5) * vAO));
      tmp.copy(wDark).lerp(wMid, smoothstep(t / 0.64)).lerp(wHigh, smoothstep((t - 0.58) / 0.42) * 0.42);
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mats.wallBasalt);
    m.position.set(ox, oy, oz);
    m.receiveShadow = true;
    m.userData.skipAutoUV = true;
    return m;
  };

  // Living rock-cut basalt rear wall with natural layering & continuous rounded dado plinth
  const rearWall = makeRockWall(
    HALL_W + 1.4,
    HALL_H + 0.6,
    1.04,
    24,
    10,
    1,
    'z',
    1,
    1.7,
    // Keep wall behind Trimurti, Gangadhara & Ardhanarishvara flat so zero rock pokes through panels
    (wx, wy) => (wy < FLOOR_Y + 4.1 && Math.abs(wx) < 7.8 ? 0.12 : 1.0),
    0,
    FLOOR_Y + HALL_H * 0.5,
    HALL_BACK_Z - 0.52
  );
  g.add(rearWall);
  const rearDadoGeo = makeChamferedBoxGeo(HALL_W + 0.2, 0.36, 0.26, 0.07, 16, 2, 2);
  paintArchBasalt(rearDadoGeo, 0x201c18, 0x3f3730, 0x574d43, -0.18, 0.18, 0.011, 2.3);
  const rearDado = new THREE.Mesh(rearDadoGeo, mats.wallBasalt);
  rearDado.position.set(0, FLOOR_Y + 0.16, HALL_BACK_Z + 0.05);
  rearDado.receiveShadow = true;
  rearDado.userData.skipAutoUV = true;
  g.add(rearDado);

  [-1, 1].forEach((s) => {
    const ss = s as 1 | -1;
    // Open portal edge cleanly to x = ±3.86 so entrance pillars at ±3.1 stand free without jamb clipping!
    const fWall = makeRockWall(
      5.16,
      HALL_H + 0.28,
      0.98,
      10,
      10,
      2,
      'z',
      -1,
      ss * 3.1,
      (wx, wy) => (wy < FLOOR_Y + 3.8 && Math.abs(wx) > 4.2 && Math.abs(wx) < 7.6 ? 0.15 : 0.85),
      s * 6.44,
      FLOOR_Y + HALL_H * 0.5,
      HALL_FRONT_Z
    );
    fWall.castShadow = true;
    g.add(fWall);
    // Softened excavated portal half-pilasters framing entrance bays outside column brackets
    const jambGeo = makeChamferedBoxGeo(0.46, HALL_H + 0.08, 1.08, 0.08, 4, 8, 4);
    paintArchBasalt(jambGeo, 0x221e1a, 0x4c433a, 0x675b50, -HALL_H * 0.5, HALL_H * 0.5, 0.011, s * 1.4);
    const jamb = new THREE.Mesh(jambGeo, mats.pillarBasalt);
    jamb.position.set(s * 3.88, FLOOR_Y + HALL_H * 0.5, HALL_FRONT_Z + 0.04);
    jamb.receiveShadow = true;
    jamb.userData.skipAutoUV = true;
    g.add(jamb);
    const outerPilGeo = makeChamferedBoxGeo(0.64, HALL_H + 0.08, 1.06, 0.08, 4, 8, 4);
    paintArchBasalt(outerPilGeo, 0x1e1a16, 0x3c352e, 0x554b42, -HALL_H * 0.5, HALL_H * 0.5, 0.012, s * 2.7);
    const outerPil = new THREE.Mesh(outerPilGeo, mats.wallBasalt);
    outerPil.position.set(s * 8.75, FLOOR_Y + HALL_H * 0.5, HALL_FRONT_Z + 0.06);
    outerPil.receiveShadow = true;
    outerPil.userData.skipAutoUV = true;
    g.add(outerPil);
  });

  // Deep overhanging excavated rock-cut portal entablature & dripline
  const entabGeo = makeChamferedBoxGeo(HALL_W + 1.5, 0.90, 1.58, 0.09, 20, 4, 4);
  paintArchBasalt(entabGeo, 0x1f1b17, 0x3d362f, 0x564c42, -0.45, 0.45, 0.018, 4.9);
  const entab = new THREE.Mesh(entabGeo, mats.wallBasalt);
  entab.position.set(0, FLOOR_Y + HALL_H + 0.12, HALL_FRONT_Z + 0.34);
  entab.castShadow = true;
  entab.receiveShadow = true;
  entab.userData.skipAutoUV = true;
  g.add(entab);
  const dripGeo = makeChamferedBoxGeo(HALL_W + 0.8, 0.24, 1.32, 0.06, 18, 2, 3);
  paintArchBasalt(dripGeo, 0x221e1a, 0x4c433b, 0x695d51, -0.12, 0.12, 0.014, 5.5);
  const dripCornice = new THREE.Mesh(dripGeo, mats.pillarBasalt);
  dripCornice.position.set(0, FLOOR_Y + HALL_H - 0.30, HALL_FRONT_Z + 0.40);
  dripCornice.userData.skipAutoUV = true;
  g.add(dripCornice);

  // Side walls (East +X & West -X) — organically excavated basalt with geological layering & recessed dado
  [-1, 1].forEach((s) => {
    const ss = s as 1 | -1;
    const inSide = (ss * -1) as 1 | -1;
    const wx = s * (HALL_W * 0.5 + 0.48);
    const backSeg = makeRockWall(
      0.96,
      HALL_H + 0.5,
      10.8,
      1,
      10,
      20,
      'x',
      inSide,
      ss * 6.2,
      // Keep rock face calm right behind side sculptural panels (Ravananugraha, Kalyanasundara, Andhakasuravadha, Umamaheshvara)
      (_wx, wy, wz) => (wy < FLOOR_Y + 3.9 && ((wz < -2.3 && wz > -6.5) || (wz < -7.2 && wz > -11.4)) ? 0.12 : 1.0),
      wx,
      FLOOR_Y + HALL_H * 0.5,
      HALL_BACK_Z + 5.3
    );
    g.add(backSeg);
    const frontSeg = makeRockWall(
      0.96,
      HALL_H + 0.5,
      2.35,
      1,
      10,
      6,
      'x',
      inSide,
      ss * 7.8,
      undefined,
      wx,
      FLOOR_Y + HALL_H * 0.5,
      HALL_FRONT_Z - 1.1
    );
    g.add(frontSeg);
    const sideHeaderGeo = makeChamferedBoxGeo(1.08, 1.18, 3.72, 0.09, 3, 4, 8);
    paintArchBasalt(sideHeaderGeo, 0x1e1a16, 0x3b342d, 0x544b41, -0.59, 0.59, 0.016, ss * 9.1);
    const sideHeader = new THREE.Mesh(sideHeaderGeo, mats.wallBasalt);
    sideHeader.position.set(wx, FLOOR_Y + HALL_H - 0.55, -1.0);
    sideHeader.receiveShadow = true;
    sideHeader.userData.skipAutoUV = true;
    g.add(sideHeader);

    // Restrained rounded rock dado plinth uniting side walls cleanly into the weathered floor
    const sideDadoGeo = makeChamferedBoxGeo(0.28, 0.36, 10.8, 0.07, 2, 2, 14);
    paintArchBasalt(sideDadoGeo, 0x1e1a16, 0x3e3730, 0x554c42, -0.18, 0.18, 0.011, s * 3.3);
    const sideDado = new THREE.Mesh(sideDadoGeo, mats.wallBasalt);
    sideDado.position.set(s * (HALL_W * 0.5 - 0.04), FLOOR_Y + 0.16, HALL_BACK_Z + 5.3);
    sideDado.receiveShadow = true;
    sideDado.userData.skipAutoUV = true;
    g.add(sideDado);

    // Restrained rock-cut engaged pilasters strictly in clear bays between sculptural panels (zero overlap!)
    [-1.6, -6.8, -11.9].forEach((pz, pi) => {
      const pilGeo = makeChamferedBoxGeo(0.24, HALL_H, 0.42, 0.07, 2, 6, 3);
      paintArchBasalt(pilGeo, 0x221e1a, 0x494139, 0x62574c, -HALL_H * 0.5, HALL_H * 0.5, 0.011, s * 5 + pi);
      const pil = new THREE.Mesh(pilGeo, mats.wallBasalt);
      pil.position.set(s * (HALL_W * 0.5 - 0.04), FLOOR_Y + HALL_H * 0.5, pz);
      pil.receiveShadow = true;
      pil.userData.skipAutoUV = true;
      g.add(pil);
    });
  });

  // Entrance triple-bay monolithic pillars aligned directly under beamZs[0] = 2.45 (flush into beam soffit!)
  [-3.1, 3.1].forEach((px, i) => {
    const p = makeElephantaPillar(HALL_H - 0.34, 0.94, mats.pillarBasalt, mats.ceilingBasalt, i * 3.7 + 1.1);
    p.position.set(px, FLOOR_Y, 2.45);
    g.add(p);
  });
  // Interior grid rows (-1.6, -5.0, -8.4) keeping the South transverse promenade in front of Trimurti WIDE OPEN
  const colRowsZ = [-1.6, -5.0, -8.4];
  const colColsX = [-6.2, -3.1, 3.1, 6.2];
  colRowsZ.forEach((pz, ri) => {
    colColsX.forEach((px, ci) => {
      if (Math.abs(px - SHRINE_X) < 2.8 && Math.abs(pz - SHRINE_Z) < 2.8) return;
      const p = makeElephantaPillar(HALL_H - 0.34, 0.89, mats.pillarBasalt, mats.ceilingBasalt, ri * 5.3 + ci * 2.9);
      p.position.set(px, FLOOR_Y, pz);
      g.add(p);
    });
  });

  // Central Four-Entrance Shiva Lingam Shrine
  const shrine = buildLingamShrine(mats);
  shrine.position.set(SHRINE_X, FLOOR_Y, SHRINE_Z);
  g.add(shrine);

  // Iconic Monumental Trimurti Sadashiva
  const trimurti = buildTrimurtiSadashiva(mats);
  trimurti.position.set(0, FLOOR_Y, HALL_BACK_Z + 0.08);
  g.add(trimurti);

  // All 8 Distinct Documented Cave 1 Shiva Sculptural Panels
  const gangadhara = makeGangadharaPanel(mats);
  gangadhara.position.set(-5.75, FLOOR_Y, HALL_BACK_Z + 0.14);
  g.add(gangadhara);

  const ardhanari = makeArdhanarishvaraPanel(mats);
  ardhanari.position.set(5.75, FLOOR_Y, HALL_BACK_Z + 0.14);
  g.add(ardhanari);

  const nataraja = makeNatarajaPanel(mats);
  nataraja.position.set(-5.85, FLOOR_Y, HALL_FRONT_Z - 0.42);
  nataraja.rotation.y = Math.PI;
  g.add(nataraja);

  const yogishvara = makeYogishvaraPanel(mats);
  yogishvara.position.set(5.85, FLOOR_Y, HALL_FRONT_Z - 0.42);
  yogishvara.rotation.y = Math.PI;
  g.add(yogishvara);

  const ravana = makeRavananugrahaPanel(mats);
  ravana.position.set(HALL_W * 0.5 - 0.12, FLOOR_Y, -9.2);
  ravana.rotation.y = -Math.PI / 2;
  g.add(ravana);

  const kalyana = makeKalyanasundaraPanel(mats);
  kalyana.position.set(HALL_W * 0.5 - 0.12, FLOOR_Y, -4.4);
  kalyana.rotation.y = -Math.PI / 2;
  g.add(kalyana);

  const andhaka = makeAndhakasuravadhaPanel(mats);
  andhaka.position.set(-HALL_W * 0.5 + 0.12, FLOOR_Y, -9.4);
  andhaka.rotation.y = Math.PI / 2;
  g.add(andhaka);

  const umamahesh = makeUmamaheshvaraPanel(mats);
  umamahesh.position.set(-HALL_W * 0.5 + 0.12, FLOOR_Y, -4.6);
  umamahesh.rotation.y = Math.PI / 2;
  g.add(umamahesh);

  return g;
}

async function buildCave1GreatHallAsync(
  mats: ElephantaMats,
  onProgress?: (detail: string) => void,
  isCancelled?: () => boolean
): Promise<THREE.Group | null> {
  const g = new THREE.Group();
  g.name = 'elephanta-cave1-great-hall';

  const hallCenterZ = (HALL_FRONT_Z + HALL_BACK_Z) * 0.5;
  const floorGeo = new THREE.BoxGeometry(HALL_W + 1.0, 0.44, HALL_DEPTH + 1.0, 36, 1, 32);
  const flPos = floorGeo.attributes.position as THREE.BufferAttribute;
  const flCol = new Float32Array(flPos.count * 3);
  const fcDark = new THREE.Color(0x28231e);
  const fcMid = new THREE.Color(0x4b433b);
  const fcWorn = new THREE.Color(0x645a4f);
  const fTmp = new THREE.Color();
  for (let i = 0; i < flPos.count; i++) {
    const vx = flPos.getX(i), vy = flPos.getY(i), vz = flPos.getZ(i);
    const wz = vz + hallCenterZ;
    let dispY = 0;
    let wear = 0.5;
    if (vy > 0) {
      const distShrine = Math.hypot(vx - SHRINE_X, wz - SHRINE_Z);
      const shrineMask = smoothstep((distShrine - 2.65) / 1.4);
      const edgeMask = smoothstep(Math.min(HALL_W * 0.5 - Math.abs(vx), HALL_DEPTH * 0.5 - Math.abs(vz)) / 1.2);
      const und = fbm3(vx * 0.52 + 0.4, 0.2, wz * 0.48 - 0.6, 3);
      dispY = und * 0.022 * shrineMask * edgeMask;
      const mainPath = 1 - smoothstep((Math.abs(vx) - 1.8) / 2.6);
      const crossPath = 1 - smoothstep((Math.abs(wz + 10.6) - 1.6) / 2.2);
      const edgeDark = smoothstep(Math.min(HALL_W * 0.5 - Math.abs(vx), HALL_DEPTH * 0.5 - Math.abs(vz)) / 2.8);
      wear = Math.min(1, Math.max(0, 0.34 + 0.36 * edgeDark + 0.26 * Math.max(mainPath, crossPath) + und * 0.16));
      flPos.setY(i, vy + dispY);
    }
    fTmp.copy(fcDark).lerp(fcMid, smoothstep(wear / 0.62)).lerp(fcWorn, smoothstep((wear - 0.55) / 0.45) * 0.6);
    flCol[i * 3] = fTmp.r;
    flCol[i * 3 + 1] = fTmp.g;
    flCol[i * 3 + 2] = fTmp.b;
  }
  floorGeo.setAttribute('color', new THREE.BufferAttribute(flCol, 3));
  floorGeo.computeVertexNormals();
  const floor = new THREE.Mesh(floorGeo, mats.floorBasalt);
  floor.position.set(0, FLOOR_Y - 0.22, hallCenterZ);
  floor.receiveShadow = true;
  floor.userData.skipAutoUV = true;
  g.add(floor);

  const sillGeo = makeChamferedBoxGeo(6.4, 0.08, 0.62, 0.04, 6, 1, 2);
  paintArchBasalt(sillGeo, 0x25201b, 0x4f463d, 0x6b5f53, -0.04, 0.04, 0.005, 4.1);
  const sill = new THREE.Mesh(sillGeo, mats.floorBasalt);
  sill.position.set(0, FLOOR_Y - 0.015, HALL_FRONT_Z - 0.05);
  sill.receiveShadow = true;
  sill.userData.skipAutoUV = true;
  g.add(sill);

  onProgress?.('Excavating Great Hall ceiling & walls...');
  await yieldToMain();
  if (isCancelled?.()) return null;

  const ceilGeo = new THREE.BoxGeometry(HALL_W + 2.2, 0.78, HALL_DEPTH + 2.2, 72, 1, 64);
  const clPos = ceilGeo.attributes.position as THREE.BufferAttribute;
  const clUv = ceilGeo.attributes.uv as THREE.BufferAttribute;
  const clCol = new Float32Array(clPos.count * 3);
  const ccDeep = new THREE.Color(0x342f2a);
  const ccMid = new THREE.Color(0x524940);
  const ccLite = new THREE.Color(0x6b6054);
  const cTmp = new THREE.Color();
  const beamXs = [-6.2, -3.1, 0, 3.1, 6.2];
  const beamZs = [2.45, -1.6, -5.0, -8.4, -11.4];
  for (let i = 0; i < clUv.count; i++) {
    clUv.setXY(i, clUv.getX(i) * 3.5, clUv.getY(i) * 3.0);
  }
  for (let i = 0; i < clPos.count; i++) {
    const vx = clPos.getX(i), vy = clPos.getY(i), vz = clPos.getZ(i);
    const wz = vz + hallCenterZ;
    let ao = 0.56;
    if (vy < 0) {
      const nearX = Math.min(...beamXs.map((bx) => Math.abs(vx - bx)));
      const nearZ = Math.min(...beamZs.map((bz) => Math.abs(wz - bz)));
      const ribZ = 1.0 - smoothstep((nearZ - 0.34) / 0.58);
      const ribX = 1.0 - smoothstep((nearX - 0.30) / 0.52);
      const ribDrop = Math.max(ribZ * 0.40, ribX * 0.36);

      const edgeDistX = Math.max(0, HALL_W * 0.5 - Math.abs(vx));
      const edgeDistBack = Math.max(0, wz - HALL_BACK_Z);
      const edgeDist = Math.min(edgeDistX, edgeDistBack);
      const coveDrop = (1.0 - smoothstep(edgeDist / 1.15)) * 0.36;

      const nBroad = fbm3(vx * 0.36 + 2.1, 0.5, wz * 0.34 - 0.8, 3);
      const nFine = fbm3(vx * 1.15 - 0.6, 0.9, wz * 1.12 + 0.4, 2);
      const strata = Math.sin(vx * 0.65 + wz * 0.52 + nBroad * 1.4) * 0.022;
      const drop = Math.max(ribDrop, coveDrop);
      const noiseScale = ribDrop > 0.22 ? 0.24 : 1.0;
      clPos.setY(i, vy + 0.06 - drop + (nBroad * 0.065 + nFine * 0.024 + strata) * noiseScale);

      const bayLift = smoothstep(Math.min(nearX, nearZ) / 1.1) * 0.20;
      const ribHighlight = ribDrop * 0.62;
      const coveShade = (1.0 - smoothstep(edgeDist / 1.35)) * 0.22;
      ao = Math.min(1, Math.max(0, 0.50 + bayLift + ribHighlight - coveShade + nBroad * 0.16));
    }
    cTmp.copy(ccDeep).lerp(ccMid, smoothstep(ao / 0.62)).lerp(ccLite, smoothstep((ao - 0.52) / 0.48) * 0.52);
    clCol[i * 3] = cTmp.r;
    clCol[i * 3 + 1] = cTmp.g;
    clCol[i * 3 + 2] = cTmp.b;
  }
  ceilGeo.setAttribute('color', new THREE.BufferAttribute(clCol, 3));
  ceilGeo.computeVertexNormals();
  const ceil = new THREE.Mesh(ceilGeo, mats.ceilingBasalt);
  ceil.position.set(0, FLOOR_Y + HALL_H + 0.36, hallCenterZ);
  ceil.receiveShadow = true;
  ceil.userData.skipAutoUV = true;
  g.add(ceil);

  const makeRockWall = (
    w: number,
    h: number,
    d: number,
    segX: number,
    segY: number,
    segZ: number,
    faceAxis: 'x' | 'z',
    faceSign: 1 | -1,
    seed: number,
    keepFlatMask?: (wx: number, wy: number, wz: number) => number,
    ox = 0,
    oy = 0,
    oz = 0
  ): THREE.Mesh => {
    const geo = new THREE.BoxGeometry(w, h, d, segX, segY, segZ);
    const p = geo.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const wDark = new THREE.Color(0x312c27);
    const wMid = new THREE.Color(0x534a41);
    const wHigh = new THREE.Color(0x6b6054);
    const tmp = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i), ly = p.getY(i), lz = p.getZ(i);
      const wx = lx + ox, wy = ly + oy, wz = lz + oz;
      const yn = (ly + h * 0.5) / h;
      const mask = keepFlatMask ? keepFlatMask(wx, wy, wz) : 1.0;
      const strata = Math.sin(wy * 2.9 + fbm3(wx * 0.35 + seed, wy * 0.25, wz * 0.35, 2) * 2.2) * 0.018;
      const und = fbm3(wx * 0.58 + seed, wy * 0.72 - seed * 0.4, wz * 0.58 + seed * 0.6, 3);
      const disp = (und * 0.036 + strata) * mask;
      if (faceAxis === 'z' && lz * faceSign > d * 0.35) {
        p.setZ(i, lz + faceSign * disp);
      } else if (faceAxis === 'x' && lx * faceSign > w * 0.35) {
        p.setX(i, lx + faceSign * disp);
      }
      const vAO = 0.76 + 0.24 * Math.sin(yn * Math.PI * 0.94 + 0.08);
      const t = Math.min(1, Math.max(0, (0.48 + und * 0.22 + strata * 3.5) * vAO));
      tmp.copy(wDark).lerp(wMid, smoothstep(t / 0.64)).lerp(wHigh, smoothstep((t - 0.58) / 0.42) * 0.42);
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mats.wallBasalt);
    m.position.set(ox, oy, oz);
    m.receiveShadow = true;
    m.userData.skipAutoUV = true;
    return m;
  };

  const rearWall = makeRockWall(
    HALL_W + 1.4,
    HALL_H + 0.6,
    1.04,
    24,
    10,
    1,
    'z',
    1,
    1.7,
    (wx, wy) => (wy < FLOOR_Y + 4.1 && Math.abs(wx) < 7.8 ? 0.12 : 1.0),
    0,
    FLOOR_Y + HALL_H * 0.5,
    HALL_BACK_Z - 0.52
  );
  g.add(rearWall);
  const rearDadoGeo = makeChamferedBoxGeo(HALL_W + 0.2, 0.36, 0.26, 0.07, 16, 2, 2);
  paintArchBasalt(rearDadoGeo, 0x201c18, 0x3f3730, 0x574d43, -0.18, 0.18, 0.011, 2.3);
  const rearDado = new THREE.Mesh(rearDadoGeo, mats.wallBasalt);
  rearDado.position.set(0, FLOOR_Y + 0.16, HALL_BACK_Z + 0.05);
  rearDado.receiveShadow = true;
  rearDado.userData.skipAutoUV = true;
  g.add(rearDado);

  [-1, 1].forEach((s) => {
    const ss = s as 1 | -1;
    const fWall = makeRockWall(
      5.16,
      HALL_H + 0.28,
      0.98,
      10,
      10,
      2,
      'z',
      -1,
      ss * 3.1,
      (wx, wy) => (wy < FLOOR_Y + 3.8 && Math.abs(wx) > 4.2 && Math.abs(wx) < 7.6 ? 0.15 : 0.85),
      s * 6.44,
      FLOOR_Y + HALL_H * 0.5,
      HALL_FRONT_Z
    );
    fWall.castShadow = true;
    g.add(fWall);
    const jambGeo = makeChamferedBoxGeo(0.46, HALL_H + 0.08, 1.08, 0.08, 4, 8, 4);
    paintArchBasalt(jambGeo, 0x221e1a, 0x4c433a, 0x675b50, -HALL_H * 0.5, HALL_H * 0.5, 0.011, s * 1.4);
    const jamb = new THREE.Mesh(jambGeo, mats.pillarBasalt);
    jamb.position.set(s * 3.88, FLOOR_Y + HALL_H * 0.5, HALL_FRONT_Z + 0.04);
    jamb.receiveShadow = true;
    jamb.userData.skipAutoUV = true;
    g.add(jamb);
    const outerPilGeo = makeChamferedBoxGeo(0.64, HALL_H + 0.08, 1.06, 0.08, 4, 8, 4);
    paintArchBasalt(outerPilGeo, 0x1e1a16, 0x3c352e, 0x554b42, -HALL_H * 0.5, HALL_H * 0.5, 0.012, s * 2.7);
    const outerPil = new THREE.Mesh(outerPilGeo, mats.wallBasalt);
    outerPil.position.set(s * 8.75, FLOOR_Y + HALL_H * 0.5, HALL_FRONT_Z + 0.06);
    outerPil.receiveShadow = true;
    outerPil.userData.skipAutoUV = true;
    g.add(outerPil);
  });

  const entabGeo = makeChamferedBoxGeo(HALL_W + 1.5, 0.90, 1.58, 0.09, 20, 4, 4);
  paintArchBasalt(entabGeo, 0x1f1b17, 0x3d362f, 0x564c42, -0.45, 0.45, 0.018, 4.9);
  const entab = new THREE.Mesh(entabGeo, mats.wallBasalt);
  entab.position.set(0, FLOOR_Y + HALL_H + 0.12, HALL_FRONT_Z + 0.34);
  entab.castShadow = true;
  entab.receiveShadow = true;
  entab.userData.skipAutoUV = true;
  g.add(entab);
  const dripGeo = makeChamferedBoxGeo(HALL_W + 0.8, 0.24, 1.32, 0.06, 18, 2, 3);
  paintArchBasalt(dripGeo, 0x221e1a, 0x4c433b, 0x695d51, -0.12, 0.12, 0.014, 5.5);
  const dripCornice = new THREE.Mesh(dripGeo, mats.pillarBasalt);
  dripCornice.position.set(0, FLOOR_Y + HALL_H - 0.30, HALL_FRONT_Z + 0.40);
  dripCornice.userData.skipAutoUV = true;
  g.add(dripCornice);

  [-1, 1].forEach((s) => {
    const ss = s as 1 | -1;
    const inSide = (ss * -1) as 1 | -1;
    const wx = s * (HALL_W * 0.5 + 0.48);
    const backSeg = makeRockWall(
      0.96,
      HALL_H + 0.5,
      10.8,
      1,
      10,
      20,
      'x',
      inSide,
      ss * 6.2,
      (_wx, wy, wz) => (wy < FLOOR_Y + 3.9 && ((wz < -2.3 && wz > -6.5) || (wz < -7.2 && wz > -11.4)) ? 0.12 : 1.0),
      wx,
      FLOOR_Y + HALL_H * 0.5,
      HALL_BACK_Z + 5.3
    );
    g.add(backSeg);
    const frontSeg = makeRockWall(
      0.96,
      HALL_H + 0.5,
      2.35,
      1,
      10,
      6,
      'x',
      inSide,
      ss * 7.8,
      undefined,
      wx,
      FLOOR_Y + HALL_H * 0.5,
      HALL_FRONT_Z - 1.1
    );
    g.add(frontSeg);
    const sideHeaderGeo = makeChamferedBoxGeo(1.08, 1.18, 3.72, 0.09, 3, 4, 8);
    paintArchBasalt(sideHeaderGeo, 0x1e1a16, 0x3b342d, 0x544b41, -0.59, 0.59, 0.016, ss * 9.1);
    const sideHeader = new THREE.Mesh(sideHeaderGeo, mats.wallBasalt);
    sideHeader.position.set(wx, FLOOR_Y + HALL_H - 0.55, -1.0);
    sideHeader.receiveShadow = true;
    sideHeader.userData.skipAutoUV = true;
    g.add(sideHeader);

    const sideDadoGeo = makeChamferedBoxGeo(0.28, 0.36, 10.8, 0.07, 2, 2, 14);
    paintArchBasalt(sideDadoGeo, 0x1e1a16, 0x3e3730, 0x554c42, -0.18, 0.18, 0.011, s * 3.3);
    const sideDado = new THREE.Mesh(sideDadoGeo, mats.wallBasalt);
    sideDado.position.set(s * (HALL_W * 0.5 - 0.04), FLOOR_Y + 0.16, HALL_BACK_Z + 5.3);
    sideDado.receiveShadow = true;
    sideDado.userData.skipAutoUV = true;
    g.add(sideDado);

    [-1.6, -6.8, -11.9].forEach((pz, pi) => {
      const pilGeo = makeChamferedBoxGeo(0.24, HALL_H, 0.42, 0.07, 2, 6, 3);
      paintArchBasalt(pilGeo, 0x221e1a, 0x494139, 0x62574c, -HALL_H * 0.5, HALL_H * 0.5, 0.011, s * 5 + pi);
      const pil = new THREE.Mesh(pilGeo, mats.wallBasalt);
      pil.position.set(s * (HALL_W * 0.5 - 0.04), FLOOR_Y + HALL_H * 0.5, pz);
      pil.receiveShadow = true;
      pil.userData.skipAutoUV = true;
      g.add(pil);
    });
  });

  onProgress?.('Carving 6th-century monolithic mandapa pillars...');
  await yieldToMain();
  if (isCancelled?.()) return null;

  [-3.1, 3.1].forEach((px, i) => {
    const p = makeElephantaPillar(HALL_H - 0.34, 0.94, mats.pillarBasalt, mats.ceilingBasalt, i * 3.7 + 1.1);
    p.position.set(px, FLOOR_Y, 2.45);
    g.add(p);
  });
  const colRowsZ = [-1.6, -5.0, -8.4];
  const colColsX = [-6.2, -3.1, 3.1, 6.2];
  for (let ri = 0; ri < colRowsZ.length; ri++) {
    const pz = colRowsZ[ri];
    for (let ci = 0; ci < colColsX.length; ci++) {
      const px = colColsX[ci];
      if (Math.abs(px - SHRINE_X) < 2.8 && Math.abs(pz - SHRINE_Z) < 2.8) continue;
      const p = makeElephantaPillar(HALL_H - 0.34, 0.89, mats.pillarBasalt, mats.ceilingBasalt, ri * 5.3 + ci * 2.9);
      p.position.set(px, FLOOR_Y, pz);
      g.add(p);
    }
    await yieldToMain();
    if (isCancelled?.()) return null;
  }

  onProgress?.('Sculpting Sarvatobhadra Lingam shrine...');
  const shrine = buildLingamShrine(mats);
  shrine.position.set(SHRINE_X, FLOOR_Y, SHRINE_Z);
  g.add(shrine);
  await yieldToMain();
  if (isCancelled?.()) return null;

  onProgress?.('Sculpting Trimurti Sadashiva masterpiece...');
  const trimurti = buildTrimurtiSadashiva(mats);
  trimurti.position.set(0, FLOOR_Y, HALL_BACK_Z + 0.08);
  g.add(trimurti);
  await yieldToMain();
  if (isCancelled?.()) return null;

  const panels: Array<{ label: string; build: () => THREE.Group; pos: [number, number, number]; rotY?: number }> = [
    { label: 'Gangadhara panel', build: () => makeGangadharaPanel(mats), pos: [-5.75, FLOOR_Y, HALL_BACK_Z + 0.14] },
    { label: 'Ardhanarishvara panel', build: () => makeArdhanarishvaraPanel(mats), pos: [5.75, FLOOR_Y, HALL_BACK_Z + 0.14] },
    { label: 'Nataraja panel', build: () => makeNatarajaPanel(mats), pos: [-5.85, FLOOR_Y, HALL_FRONT_Z - 0.42], rotY: Math.PI },
    { label: 'Yogishvara panel', build: () => makeYogishvaraPanel(mats), pos: [5.85, FLOOR_Y, HALL_FRONT_Z - 0.42], rotY: Math.PI },
    { label: 'Ravananugraha panel', build: () => makeRavananugrahaPanel(mats), pos: [HALL_W * 0.5 - 0.12, FLOOR_Y, -9.2], rotY: -Math.PI / 2 },
    { label: 'Kalyanasundara panel', build: () => makeKalyanasundaraPanel(mats), pos: [HALL_W * 0.5 - 0.12, FLOOR_Y, -4.4], rotY: -Math.PI / 2 },
    { label: 'Andhakasuravadha panel', build: () => makeAndhakasuravadhaPanel(mats), pos: [-HALL_W * 0.5 + 0.12, FLOOR_Y, -9.4], rotY: Math.PI / 2 },
    { label: 'Umamaheshvara panel', build: () => makeUmamaheshvaraPanel(mats), pos: [-HALL_W * 0.5 + 0.12, FLOOR_Y, -4.6], rotY: Math.PI / 2 },
  ];

  for (let i = 0; i < panels.length; i++) {
    const spec = panels[i];
    onProgress?.(`Sculpting Shiva reliefs (${i + 1} / ${panels.length}: ${spec.label})...`);
    const panelGrp = spec.build();
    panelGrp.position.set(...spec.pos);
    if (spec.rotY !== undefined) panelGrp.rotation.y = spec.rotY;
    g.add(panelGrp);
    await yieldToMain();
    if (isCancelled?.()) return null;
  }

  return g;
}

// ---------- SUBSIDIARY & SECONDARY ROCK-CUT CAVES ----------
function buildSecondaryCaves(mats: ElephantaMats): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'elephanta-secondary-caves';

  const eastCourtFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 8.6), mats.floorStone);
  eastCourtFloor.position.set(11.6, FLOOR_Y - 0.17, -1.2);
  grp.add(eastCourtFloor);
  const eastShrine = new THREE.Group();
  eastShrine.position.set(13.2, FLOOR_Y, -1.4);
  eastShrine.rotation.y = -Math.PI / 2;
  const eBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.1, 2.2), mats.basaltDark);
  eBack.position.set(0, 1.55, -0.9);
  eastShrine.add(eBack);
  const eCavity = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.35, 1.2), mats.cavity);
  eCavity.position.set(0, 1.18, 0.05);
  eastShrine.add(eCavity);
  [-1.35, 1.35].forEach((px) => {
    const p = makeElephantaPillar(2.9, 0.62, mats.carved, mats.basaltDark);
    p.position.set(px, 0, 0.45);
    eastShrine.add(p);
  });
  const eLingam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.62, 16), mats.lingamStone);
  eLingam.position.set(0, 0.68, -0.15);
  eastShrine.add(eLingam);
  const eYoni = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.95), mats.carved);
  eYoni.position.set(0, 0.24, -0.15);
  eastShrine.add(eYoni);
  grp.add(eastShrine);

  // Cave 2 (Eastern Spur — Rough-Hewn Incomplete Pillared Hall)
  const c2 = new THREE.Group();
  c2.name = 'elephanta-cave-2';
  c2.position.set(16.0, 1.48, 0.8);
  c2.rotation.y = -0.32;
  const c2Floor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 4.4), mats.floorStone);
  c2Floor.position.set(0, -0.15, -1.6);
  c2.add(c2Floor);
  const c2Back = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.95, 0.7), mats.cavity);
  c2Back.position.set(0, 1.48, -3.5);
  c2.add(c2Back);
  const c2Roof = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.56, 4.6), mats.basaltDark);
  c2Roof.position.set(0, 3.16, -1.6);
  c2.add(c2Roof);
  [-1.95, -0.65, 0.65, 1.95].forEach((px) => {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.86, 0.46), mats.carved);
    shaft.position.set(px, 1.43, 0.2);
    c2.add(shaft);
  });
  grp.add(c2);

  // West Wing Gallery & Rock-Cut Monsoon Cistern Ledge
  const westFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 8.2), mats.floorStone);
  westFloor.position.set(-11.6, FLOOR_Y - 0.17, -1.2);
  grp.add(westFloor);
  const cisternRim = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 3.8), mats.basaltDark);
  cisternRim.position.set(-12.6, FLOOR_Y + 0.08, -2.0);
  grp.add(cisternRim);
  const cisternMat = new THREE.MeshStandardMaterial({
    color: 0x265c6b,
    roughness: 0.14,
    metalness: 0.28,
  });
  const cisternWater = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.1), cisternMat);
  cisternWater.rotation.x = -Math.PI / 2;
  cisternWater.position.set(-12.6, FLOOR_Y + 0.21, -2.0);
  grp.add(cisternWater);

  return grp;
}

// ---------- Curved Palm Frond Geometry ----------
function makeCurvedPalmFrondGeo(): THREE.BufferGeometry {
  const segs = 5;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = t * 1.95;
    const y = Math.sin(t * Math.PI * 0.78) * 0.34 - t * t * 0.62;
    const hw = (0.08 + Math.sin(t * Math.PI) * 0.22) * (1 - t * 0.25);
    pos.push(-hw, y, z, hw, y, z);
    if (i < segs) {
      const a = i * 2;
      idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

// ---------- Instanced Tropical Island Vegetation & Basalt Talus ----------
function buildIslandFloraAndBoulders(mats: ElephantaMats): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'elephanta-flora-boulders';
  const rng = seededRng(244);

  const makeClusterGeo = (sx: number, sy: number, sz: number) => {
    const geo = new THREE.IcosahedronGeometry(0.75, 1);
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const vx = pa.getX(i);
      const vy = pa.getY(i);
      const vz = pa.getZ(i);
      const n = 0.78 + 0.4 * Math.abs(fbm3(vx * 3.1, vy * 3.2, vz * 3.1, 2));
      pa.setXYZ(i, vx * sx * n, vy * sy * n, vz * sz * n);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const treePts: { x: number; y: number; z: number; s: number; palm: boolean }[] = [];
  for (let i = 0; i < 66; i++) {
    const x = -9.6 + rng() * 19.2;
    const z = -13.6 + rng() * 10.6;
    if (Math.hypot(x / 9.8, (z + 8.4) / 5.4) > 0.92) continue;
    const nx = Math.abs(x) / 13.5;
    const nz = (z + 6.1 + 11.4) / 22.8;
    const sideRoll = Math.pow(Math.max(0, 1 - nx * nx * 0.88), 0.78);
    const ridgeH = (1.85 + (1 - nz) * 2.7) * sideRoll;
    const frontSlope = Math.pow(Math.max(0, (nz - 0.65) / 0.35), 1.4) * 1.45;
    const topY = FLOOR_Y + HALL_H + 2.15 + Math.max(0.42, 1.9 + ridgeH - frontSlope);
    treePts.push({ x, y: topY - 0.35, z, s: 0.78 + rng() * 0.62, palm: rng() > 0.74 });
  }
  for (let i = 0; i < 42; i++) {
    const side = rng() > 0.5 ? 1 : -1;
    const x = side * (11.5 + rng() * 10.0);
    const z = -10.5 + rng() * 20.5;
    if (side > 0 && x < 18.8 && z > -2.5 && z < 4.5) continue;
    const y = islandHeight(x, z);
    if (y < 0.36) continue;
    treePts.push({ x, y: y - 0.08, z, s: 0.66 + rng() * 0.64, palm: z > 5.0 || rng() > 0.65 });
  }

  const ficusPts = treePts.filter((t) => !t.palm);
  const palmPts = treePts.filter((t) => t.palm);
  const leafPalette = [0x3d4d2e, 0x4b5c34, 0x56643a, 0x354428, 0x5f683c, 0x465532];
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();

  const trunkGeo = new THREE.CylinderGeometry(0.09, 0.21, 1.85, 6);
  trunkGeo.translate(0, 0.92, 0);
  const ficusTrunks = new THREE.InstancedMesh(trunkGeo, mats.trunk, ficusPts.length);
  const padGeo = makeClusterGeo(1.45, 0.48, 1.3);
  const ficusPads = new THREE.InstancedMesh(padGeo, mats.foliage, ficusPts.length * 3);
  ficusTrunks.castShadow = true;
  ficusPads.castShadow = true;

  ficusPts.forEach((t, i) => {
    dummy.position.set(t.x, t.y, t.z);
    dummy.rotation.set((rng() - 0.5) * 0.14, rng() * Math.PI * 2, (rng() - 0.5) * 0.14);
    dummy.scale.set(t.s, t.s, t.s);
    dummy.updateMatrix();
    ficusTrunks.setMatrixAt(i, dummy.matrix);
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2 + rng() * 0.7;
      const off = k === 0 ? 0 : 0.68 * t.s;
      dummy.position.set(
        t.x + Math.cos(ang) * off,
        t.y + (1.65 + (k === 0 ? 0.32 : 0.0)) * t.s,
        t.z + Math.sin(ang) * off
      );
      dummy.rotation.set((rng() - 0.5) * 0.22, rng() * Math.PI * 2, (rng() - 0.5) * 0.22);
      const sc = k === 0 ? 0.95 : 0.74 + rng() * 0.2;
      dummy.scale.set(t.s * sc, t.s * (0.76 + rng() * 0.18), t.s * sc);
      dummy.updateMatrix();
      ficusPads.setMatrixAt(i * 3 + k, dummy.matrix);
      cTmp.setHex(leafPalette[(i + k) % leafPalette.length]).multiplyScalar(0.84 + rng() * 0.22);
      ficusPads.setColorAt(i * 3 + k, cTmp);
    }
  });
  ficusTrunks.instanceMatrix.needsUpdate = true;
  ficusPads.instanceMatrix.needsUpdate = true;
  if (ficusPads.instanceColor) ficusPads.instanceColor.needsUpdate = true;
  ficusTrunks.computeBoundingSphere();
  ficusPads.computeBoundingSphere();
  grp.add(ficusTrunks, ficusPads);

  const pTrunkGeo = new THREE.CylinderGeometry(0.065, 0.13, 3.05, 6);
  pTrunkGeo.translate(0, 1.52, 0);
  const pFrondGeo = makeCurvedPalmFrondGeo();
  const palmMat = makeMat(0xffffff, { roughness: 0.9, doubleSide: true });
  const palmTrunks = new THREE.InstancedMesh(pTrunkGeo, mats.trunk, palmPts.length);
  const palmFronds = new THREE.InstancedMesh(pFrondGeo, palmMat, palmPts.length * 7);
  palmTrunks.castShadow = true;
  palmFronds.castShadow = true;

  palmPts.forEach((t, i) => {
    const leanX = (rng() - 0.5) * 0.18;
    const leanZ = (rng() - 0.5) * 0.18;
    dummy.position.set(t.x, t.y, t.z);
    dummy.rotation.set(leanX, rng() * Math.PI * 2, leanZ);
    dummy.scale.set(t.s, t.s, t.s);
    dummy.updateMatrix();
    palmTrunks.setMatrixAt(i, dummy.matrix);

    const topX = t.x + Math.sin(leanZ) * -0.45 * t.s;
    const topZ = t.z + Math.sin(leanX) * 0.45 * t.s;
    const topY = t.y + 2.95 * t.s;
    for (let f = 0; f < 7; f++) {
      const ang = (f / 7) * Math.PI * 2 + rng() * 0.3;
      dummy.position.set(topX, topY, topZ);
      dummy.rotation.set((f % 2) * 0.16, ang, 0);
      dummy.scale.set(t.s * 0.95, t.s, t.s * (0.85 + rng() * 0.25));
      dummy.updateMatrix();
      palmFronds.setMatrixAt(i * 7 + f, dummy.matrix);
      cTmp.setHex(leafPalette[(i + f + 2) % leafPalette.length]).multiplyScalar(0.92 + rng() * 0.18);
      palmFronds.setColorAt(i * 7 + f, cTmp);
    }
  });
  palmTrunks.instanceMatrix.needsUpdate = true;
  palmFronds.instanceMatrix.needsUpdate = true;
  if (palmFronds.instanceColor) palmFronds.instanceColor.needsUpdate = true;
  palmTrunks.computeBoundingSphere();
  palmFronds.computeBoundingSphere();
  grp.add(palmTrunks, palmFronds);

  const rockGeo = new THREE.DodecahedronGeometry(0.58, 1);
  const rpa = rockGeo.attributes.position;
  for (let i = 0; i < rpa.count; i++) {
    const vx = rpa.getX(i);
    const vy = rpa.getY(i);
    const vz = rpa.getZ(i);
    const n = 0.78 + 0.34 * Math.abs(fbm3(vx * 3.5, vy * 3.2, vz * 3.5, 2));
    rpa.setXYZ(i, vx * n, vy * n * 0.62, vz * n);
  }
  rockGeo.computeVertexNormals();
  const bPts: { x: number; y: number; z: number; sx: number; sy: number; sz: number }[] = [];
  for (let i = 0; i < 62; i++) {
    const x = -21.0 + rng() * 42.0;
    const z = 5.6 + rng() * 7.5;
    if (Math.abs(x) < 4.4 && z < 11.2) continue;
    const y = Math.max(0.18, islandHeight(x, z));
    bPts.push({ x, y: y + 0.04, z, sx: 0.55 + rng() * 1.15, sy: 0.38 + rng() * 0.68, sz: 0.55 + rng() * 1.0 });
  }
  const boulders = new THREE.InstancedMesh(rockGeo, mats.basaltDark, bPts.length);
  boulders.castShadow = true;
  boulders.receiveShadow = true;
  bPts.forEach((b, i) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(rng() * 0.4, rng() * Math.PI * 2, rng() * 0.4);
    dummy.scale.set(b.sx, b.sy, b.sz);
    dummy.updateMatrix();
    boulders.setMatrixAt(i, dummy.matrix);
  });
  boulders.instanceMatrix.needsUpdate = true;
  boulders.computeBoundingSphere();
  grp.add(boulders);

  return grp;
}

// ---------- Main Exported Monument Builders ----------
function createElephantaMats(): ElephantaMats {
  // Dedicated natural volcanic basalt texture (ZERO repeating circles!)
  const cliffTex = makeMat(0x524940, { roughness: 0.96, texture: 'elephantaBasalt', normalScale: 1.05 });
  const basaltCliff = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.02,
  });
  if (cliffTex.map) {
    basaltCliff.map = cliffTex.map;
    basaltCliff.bumpMap = cliffTex.bumpMap;
    basaltCliff.bumpScale = 0.05;
    basaltCliff.normalMap = cliffTex.normalMap;
    basaltCliff.normalScale = new THREE.Vector2(1.05, 1.05);
  }

  const waterTex = makeMat(0x275b6c, { roughness: 0.1, metalness: 0.32, texture: 'water', normalScale: 0.5 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.1,
    metalness: 0.32,
  });
  if (waterTex.normalMap) {
    waterMat.normalMap = waterTex.normalMap;
    waterMat.normalScale = new THREE.Vector2(0.5, 0.5);
  }

  const sculptTex = makeMat(0x7c7063, { roughness: 0.89, texture: 'elephantaSculpt', normalScale: 0.58 });
  const trimurtiBasalt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.03,
  });
  if (sculptTex.map) {
    trimurtiBasalt.map = sculptTex.map;
    trimurtiBasalt.bumpMap = sculptTex.bumpMap;
    trimurtiBasalt.bumpScale = 0.028;
    trimurtiBasalt.normalMap = sculptTex.normalMap;
    trimurtiBasalt.normalScale = new THREE.Vector2(0.55, 0.55);
  }

  const lingamHeroStone = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.04,
  });
  if (sculptTex.normalMap) {
    lingamHeroStone.bumpMap = sculptTex.bumpMap;
    lingamHeroStone.bumpScale = 0.012;
    lingamHeroStone.normalMap = sculptTex.normalMap;
    lingamHeroStone.normalScale = new THREE.Vector2(0.32, 0.32);
  }

  const shrineSculpt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.89,
    metalness: 0.03,
  });
  if (sculptTex.map) {
    shrineSculpt.map = sculptTex.map;
    shrineSculpt.bumpMap = sculptTex.bumpMap;
    shrineSculpt.bumpScale = 0.024;
    shrineSculpt.normalMap = sculptTex.normalMap;
    shrineSculpt.normalScale = new THREE.Vector2(0.55, 0.55);
  }

  const pillarTex = makeMat(0x63574c, { roughness: 0.92, texture: 'elephantaCarved', normalScale: 0.72 });
  const pillarBasalt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.02,
  });
  if (pillarTex.map) {
    pillarBasalt.map = pillarTex.map;
    pillarBasalt.bumpMap = pillarTex.bumpMap;
    pillarBasalt.bumpScale = 0.032;
    pillarBasalt.normalMap = pillarTex.normalMap;
    pillarBasalt.normalScale = new THREE.Vector2(0.72, 0.72);
  }

  const wallBasalt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.01,
  });
  if (cliffTex.map) {
    wallBasalt.map = cliffTex.map;
    wallBasalt.bumpMap = cliffTex.bumpMap;
    wallBasalt.bumpScale = 0.024;
    wallBasalt.normalMap = cliffTex.normalMap;
    wallBasalt.normalScale = new THREE.Vector2(0.62, 0.62);
  }

  const ceilingBasalt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.01,
  });
  if (cliffTex.map) {
    ceilingBasalt.map = cliffTex.map;
    ceilingBasalt.bumpMap = cliffTex.bumpMap;
    ceilingBasalt.bumpScale = 0.026;
    ceilingBasalt.normalMap = cliffTex.normalMap;
    ceilingBasalt.normalScale = new THREE.Vector2(0.64, 0.64);
  }

  const floorBasalt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.93,
    metalness: 0.02,
  });
  if (cliffTex.map) {
    floorBasalt.map = cliffTex.map;
    floorBasalt.bumpMap = cliffTex.bumpMap;
    floorBasalt.bumpScale = 0.028;
    floorBasalt.normalMap = cliffTex.normalMap;
    floorBasalt.normalScale = new THREE.Vector2(0.62, 0.62);
  }

  return {
    basaltCliff,
    wallStone: makeMat(0x4c443c, { roughness: 0.97, texture: 'elephantaBasalt', normalScale: 0.65 }),
    basaltDark: makeMat(0x36302b, { roughness: 0.97, texture: 'elephantaBasalt', normalScale: 0.62 }),
    reliefBack: makeMat(0x3d352e, { roughness: 0.98, texture: 'elephantaBasalt', normalScale: 0.58 }),
    carved: makeMat(0x6d6053, { roughness: 0.88, texture: 'elephantaCarved', normalScale: 0.68 }),
    sculpt: makeMat(0x91806f, {
      roughness: 0.78,
      texture: 'elephantaSculpt',
      normalScale: 0.62,
      emissive: 0x241a12,
      emissiveIntensity: 0.14,
    }),
    sculptAccent: makeMat(0xa5937f, {
      roughness: 0.74,
      texture: 'elephantaSculpt',
      normalScale: 0.56,
      emissive: 0x2e2116,
      emissiveIntensity: 0.16,
    }),
    trimurtiBasalt,
    pillarBasalt,
    wallBasalt,
    ceilingBasalt,
    floorBasalt,
    floorStone: makeMat(0x5b5147, { roughness: 0.91, texture: 'elephantaCarved', normalScale: 0.55 }),
    cavity: makeMat(0x1b1613, { roughness: 1.0, doubleSide: true }),
    lingamStone: makeMat(0x1f1e1c, {
      roughness: 0.42,
      metalness: 0.04,
      texture: 'elephantaSculpt',
      normalScale: 0.34,
    }),
    lingamHeroStone,
    shrineBasalt: makeMat(0x4f4740, { roughness: 0.92, texture: 'elephantaBasalt', normalScale: 0.88 }),
    shrineSculpt,
    lampAmber: makeMat(0xb88942, {
      roughness: 0.4,
      metalness: 0.5,
      emissive: 0x8a4e16,
      emissiveIntensity: 0.38,
    }),
    water: waterMat,
    foliage: makeMat(0xffffff, { roughness: 0.94 }),
    trunk: makeMat(0x463628, { roughness: 0.96 }),
  };
}

export function buildElephantaMonument(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'elephanta-caves-complex';
  const mats = createElephantaMats();

  root.add(buildIslandTerrainAndCliff(mats));
  root.add(buildCave1GreatHall(mats));
  root.add(buildSecondaryCaves(mats));
  root.add(buildIslandFloraAndBoulders(mats));

  return batchGroupMeshesByMaterial(root, 'elephanta-caves-complex');
}

export async function buildElephantaMonumentAsync(
  onProgress?: (detail: string) => void,
  isCancelled?: () => boolean
): Promise<THREE.Group | null> {
  const root = new THREE.Group();
  root.name = 'elephanta-caves-complex';
  const mats = createElephantaMats();

  onProgress?.('Shaping Gharapuri Island basalt headland...');
  root.add(buildIslandTerrainAndCliff(mats));
  await yieldToMain();
  if (isCancelled?.()) return null;

  const hall = await buildCave1GreatHallAsync(mats, onProgress, isCancelled);
  if (!hall || isCancelled?.()) return null;
  root.add(hall);

  onProgress?.('Adding secondary caves & island flora...');
  root.add(buildSecondaryCaves(mats));
  root.add(buildIslandFloraAndBoulders(mats));
  await yieldToMain();
  if (isCancelled?.()) return null;

  onProgress?.('Optimizing basalt geometry batches...');
  return batchGroupMeshesByMaterial(root, 'elephanta-caves-complex');
}

