import * as THREE from 'three';
import { batchGroupMeshesByMaterial, makeMat } from './helpers.ts';
import { yieldToMain } from './textures.ts';

/**
 * Historically informed 3D archaeological reconstruction of
 * Ellora Caves — Kailasa Temple (Cave 16)
 * (Verul / Ellora, Maharashtra, India — Rashtrakuta Dynasty, Krishna I, c. 757–783 CE).
 *
 * Orientation (Authentic West-Facing Plan):
 * - +Z (West): Approach forecourt, two-storey Gopuram screen wall & Gajalakshmi portal
 * - -Z (East): Main Deccan basalt cliff escarpment backing the Vimana
 * - -X (North): North cloister, River Goddess chamber & upper rock-cut Lankeshvara hall
 * - +X (South): South cloister, Ravananugraha plinth cavern & Ramayana frieze
 */

export interface ElloraLightSpec {
  position: [number, number, number];
  color: number;
  intensity: number;
  distance: number;
}

export interface ElloraPresetSpec {
  position: [number, number, number];
  target: [number, number, number];
}

// ---------- Single Source of Truth Architectural Constants ----------
const COURT_Y = 0.0;
const PLINTH_TOP_Y = 3.65;
const MANDAPA_H = 4.1;
const TEMPLE_ROOF_Y = PLINTH_TOP_Y + MANDAPA_H; // 7.75
const COURT_HALF_W = 13.4; // Excavated trench inner width X: -13.4 .. +13.4
const COURT_FRONT_Z = 20.6; // West entrance Gopuram screen axis
const COURT_BACK_Z = -18.8; // East rear cloister wall face

const NANDI_Z = 13.4; // Nandi Mandapa center (span Z: 10.3 .. 16.5)
const GARBHA_Z = -11.4; // Garbhagriha & Vimana center axis
const LANKESHVARA_FLOOR_Y = 6.7;

// ---------- Deterministic Noise & Color Utilities ----------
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

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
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
    freq *= 2.07;
  }
  return sum / norm;
}

// ---------- Smooth Indexed Geometry & Vertex Color Helpers ----------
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

  pushQuad(a: number, b: number, c: number, d: number): void {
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

function applyVertexBasaltTint(
  geo: THREE.BufferGeometry,
  baseHex: number,
  variation = 0.07,
  aoBottomBias = 0.11
): THREE.BufferGeometry {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const minY = bb ? bb.min.y : 0;
  const spanY = bb ? Math.max(0.05, bb.max.y - bb.min.y) : 1;
  const pa = geo.attributes.position;
  const cols = new Float32Array(pa.count * 3);
  const base = new THREE.Color(baseHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < pa.count; i++) {
    const x = pa.getX(i);
    const y = pa.getY(i);
    const z = pa.getZ(i);
    const n = fbm3(x * 0.45 + 1.7, y * 0.52, z * 0.45 - 1.1, 2);
    const hNorm = clamp01((y - minY) / spanY);
    const ao = 1 - aoBottomBias * (1 - hNorm);
    const shade = clamp01(ao + n * variation);
    tmp.copy(base).multiplyScalar(shade);
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return geo;
}

/**
 * Create a smooth tapered tube geometry along a 3D CatmullRomCurve3 so arms, legs,
 * horns, and elephant trunks taper organically instead of looking cylindrical.
 */
function buildTaperedCurveGeometry(
  pts: [number, number, number][],
  rStart: number,
  rEnd: number,
  tubularSegs = 9,
  radialSegs = 7,
  bulgeMid = 0
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const vPos = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const radius = rStart * (1 - t) + rEnd * t + Math.sin(t * Math.PI) * bulgeMid;

    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      vPos.copy(p)
        .addScaledVector(N, radius * cos)
        .addScaledVector(B, radius * sin);
      pos.push(vPos.x, vPos.y, vPos.z);
      uv.push(t, j / radialSegs);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      idx.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

// ---------- Camera Presets & Archaeological Interior/Courtyard Lighting ----------
export function getElloraPresets(
  offset: THREE.Vector3 = new THREE.Vector3()
): Record<string, ElloraPresetSpec> {
  const s = (p: [number, number, number]): [number, number, number] => [
    p[0] + offset.x,
    p[1] + offset.y,
    p[2] + offset.z,
  ];

  return {
    iso: {
      position: s([30.5, 25.5, 36.5]),
      target: s([0.0, 5.5, 0.4]),
    },
    front: {
      position: s([0.0, 14.2, 41.0]),
      target: s([0.0, 5.6, 1.5]),
    },
    left: {
      position: s([-22.0, 23.8, 3.0]),
      target: s([0.0, 5.2, -1.2]),
    },
    side: {
      position: s([22.0, 23.8, 3.0]),
      target: s([0.0, 5.2, -1.2]),
    },
    right: {
      position: s([22.0, 23.8, 3.0]),
      target: s([0.0, 5.2, -1.2]),
    },
    rear: {
      position: s([-10.5, 34.5, -23.5]),
      target: s([0.0, 6.8, -5.5]),
    },
    nandi: {
      position: s([6.4, 6.1, 16.4]),
      target: s([0.0, 4.95, 13.2]),
    },
    temple: {
      position: s([11.2, 10.6, 11.4]),
      target: s([0.0, 8.2, -5.2]),
    },
    elephants: {
      position: s([10.6, 2.35, 4.8]),
      target: s([7.6, 1.75, -0.5]),
    },
    interior: {
      position: s([0.0, PLINTH_TOP_Y + 2.02, 2.2]),
      target: s([0.0, PLINTH_TOP_Y + 1.28, GARBHA_Z - 0.15]),
    },
    sculptures: {
      position: s([12.6, 2.55, -2.0]),
      target: s([7.6, 2.35, -2.0]),
    },
  };
}

export function getElloraInteriorLights(
  offset: THREE.Vector3 = new THREE.Vector3()
): ElloraLightSpec[] {
  const s = (p: [number, number, number]): [number, number, number] => [
    p[0] + offset.x,
    p[1] + offset.y,
    p[2] + offset.z,
  ];
  return [
    // Warm sunlit bounce in forecourt, Gopuram Gajalakshmi threshold & Nandi Mandapa
    { position: s([0.0, 4.2, 18.8]), color: 0xffe9c8, intensity: 10.0, distance: 15.0 },
    { position: s([0.0, 5.9, 13.4]), color: 0xffecd0, intensity: 9.0, distance: 12.5 },
    // Sabhamandapa 16-pillar hall interior illumination
    { position: s([0.0, PLINTH_TOP_Y + 3.0, 2.6]), color: 0xffe5bf, intensity: 12.5, distance: 14.0 },
    { position: s([0.0, PLINTH_TOP_Y + 3.0, -3.2]), color: 0xffe2b8, intensity: 12.0, distance: 14.0 },
    { position: s([-4.2, PLINTH_TOP_Y + 2.6, -0.6]), color: 0xf7e4cc, intensity: 7.5, distance: 10.5 },
    { position: s([4.2, PLINTH_TOP_Y + 2.6, -0.6]), color: 0xf7e4cc, intensity: 7.5, distance: 10.5 },
    // Garbhagriha warm sanctum glow over Shiva Lingam & Yoni-pitha
    { position: s([0.0, PLINTH_TOP_Y + 2.4, GARBHA_Z + 2.0]), color: 0xffd59c, intensity: 17.5, distance: 12.5 },
    { position: s([0.0, PLINTH_TOP_Y + 2.1, GARBHA_Z + 0.5]), color: 0xffca88, intensity: 20.0, distance: 11.0 },
    // South plinth Ravananugraha cavern & Ramayana grazing light
    { position: s([9.6, 2.6, -2.0]), color: 0xffe8c6, intensity: 15.0, distance: 12.5 },
    { position: s([9.6, 2.6, 2.6]), color: 0xf7e4c8, intensity: 9.5, distance: 11.5 },
    // North plinth & Lankeshvara upper cave colonnade illumination
    { position: s([-9.8, 2.8, -1.5]), color: 0xf7e4c8, intensity: 9.0, distance: 11.5 },
    { position: s([-11.2, LANKESHVARA_FLOOR_Y + 2.4, 0.5]), color: 0xffe6c4, intensity: 12.0, distance: 14.0 },
    // East rear cloister arcade illumination
    { position: s([0.0, 2.8, -17.0]), color: 0xf7e3c8, intensity: 10.5, distance: 16.0 },
    { position: s([-7.5, 2.8, -17.0]), color: 0xebd9c4, intensity: 8.0, distance: 13.0 },
    { position: s([7.5, 2.8, -17.0]), color: 0xebd9c4, intensity: 8.0, distance: 13.0 },
  ];
}

// ---------- Material Set ----------
interface ElloraMats {
  cliff: THREE.MeshStandardMaterial; // Stratified Deccan basalt hillside escarpment
  arch: THREE.MeshStandardMaterial; // Carved temple basalt (plinth, pillars, walls, vimana)
  archWarm: THREE.MeshStandardMaterial; // Sun-weathered warm grey-ochre stone mouldings & cornices
  sculpt: THREE.MeshStandardMaterial; // Fine-grained basalt sculpture relief (Nandi, Ravana, elephants)
  darkRecess: THREE.MeshStandardMaterial; // Shadowed grotto niches, jali backings & cloister walls
  paving: THREE.MeshStandardMaterial; // Courtyard flagstones & terrace floor
  lingam: THREE.MeshStandardMaterial; // Polished dark basalt Shiva Lingam & Yoni
  finial: THREE.MeshStandardMaterial; // Weathered carved stone/bronze-patina kalasha finials
  foliage: THREE.MeshStandardMaterial; // Subtle Sahyadri ridge scrub
}

function createElloraMats(): ElloraMats {
  const cliffTex = makeMat(0x7c7166, { roughness: 0.94, texture: 'elloraBasalt', normalScale: 0.72 });
  const cliff = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
  });
  if (cliffTex.map) {
    cliff.map = cliffTex.map;
    cliff.bumpMap = cliffTex.bumpMap;
    cliff.bumpScale = 0.028;
    cliff.normalMap = cliffTex.normalMap;
    cliff.normalScale = new THREE.Vector2(0.72, 0.72);
  }

  const carvedTex = makeMat(0x8e8071, { roughness: 0.88, texture: 'elloraCarved', normalScale: 0.56 });
  const arch = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.89,
    metalness: 0.02,
  });
  if (carvedTex.map) {
    arch.map = carvedTex.map;
    arch.bumpMap = carvedTex.bumpMap;
    arch.bumpScale = 0.022;
    arch.normalMap = carvedTex.normalMap;
    arch.normalScale = new THREE.Vector2(0.56, 0.56);
  }

  const archWarm = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.86,
    metalness: 0.025,
  });
  if (carvedTex.map) {
    archWarm.map = carvedTex.map;
    archWarm.bumpMap = carvedTex.bumpMap;
    archWarm.bumpScale = 0.02;
    archWarm.normalMap = carvedTex.normalMap;
    archWarm.normalScale = new THREE.Vector2(0.52, 0.52);
  }

  const sculptTex = makeMat(0x9b8c7b, { roughness: 0.82, texture: 'elloraSculpt', normalScale: 0.42 });
  const sculpt = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.82,
    metalness: 0.025,
  });
  if (sculptTex.map) {
    sculpt.map = sculptTex.map;
    sculpt.bumpMap = sculptTex.bumpMap;
    sculpt.bumpScale = 0.016;
    sculpt.normalMap = sculptTex.normalMap;
    sculpt.normalScale = new THREE.Vector2(0.42, 0.42);
  }

  const darkRecess = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.01,
  });
  if (cliffTex.map) {
    darkRecess.map = cliffTex.map;
    darkRecess.normalMap = cliffTex.normalMap;
    darkRecess.normalScale = new THREE.Vector2(0.38, 0.38);
  }

  const paving = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.91,
    metalness: 0.02,
  });
  if (carvedTex.map) {
    paving.map = carvedTex.map;
    paving.bumpMap = carvedTex.bumpMap;
    paving.bumpScale = 0.018;
    paving.normalMap = carvedTex.normalMap;
    paving.normalScale = new THREE.Vector2(0.45, 0.45);
  }

  const lingam = makeMat(0x282421, {
    roughness: 0.38,
    metalness: 0.05,
    texture: 'elloraSculpt',
    normalScale: 0.25,
  });

  const finial = makeMat(0xa38e6d, {
    roughness: 0.72,
    metalness: 0.1,
    texture: 'elloraSculpt',
    normalScale: 0.32,
  });

  const foliage = makeMat(0x5f6b47, { roughness: 0.95 });

  return {
    cliff,
    arch,
    archWarm,
    sculpt,
    darkRecess,
    paving,
    lingam,
    finial,
    foliage,
  };
}

// ---------- Mesh Creation Shortcuts ----------
function addCarvedBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  hex = 0x8d7e6f,
  ao = 0.1
): THREE.Mesh {
  const geo = applyVertexBasaltTint(new THREE.BoxGeometry(w, h, d), hex, 0.06, ao);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCarvedCyl(
  parent: THREE.Object3D,
  rTop: number,
  rBot: number,
  h: number,
  segs: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  hex = 0x8d7e6f,
  ao = 0.1
): THREE.Mesh {
  const geo = applyVertexBasaltTint(new THREE.CylinderGeometry(rTop, rBot, h, segs), hex, 0.06, ao);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBasaltPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  hex = 0x998978
): THREE.Mesh {
  applyVertexBasaltTint(geo, hex, 0.06, 0.1);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addTaperedLimb(
  parent: THREE.Object3D,
  pts: [number, number, number][],
  rStart: number,
  rEnd: number,
  mat: THREE.Material,
  hex = 0x998978,
  tubularSegs = 8,
  bulgeMid = 0
): THREE.Mesh {
  const geo = buildTaperedCurveGeometry(pts, rStart, rEnd, tubularSegs, 7, bulgeMid);
  return addBasaltPart(parent, geo, mat, 0, 0, 0, hex);
}

/**
 * Overhanging double-curved / sloped Dravidian kapota eave cornice molding.
 */
function addKapotaCornice(
  parent: THREE.Object3D,
  width: number,
  depth: number,
  height: number,
  x: number,
  y: number,
  z: number,
  mats: ElloraMats,
  hex = 0x9c8b78
): void {
  // Lower stepped fillet
  addCarvedBox(parent, width * 0.94, height * 0.38, depth * 0.94, mats.arch, x, y + height * 0.19, z, hex - 0x0a0908, 0.12);
  // Broad flared eave lip
  addCarvedBox(parent, width, height * 0.42, depth, mats.archWarm, x, y + height * 0.58, z, hex, 0.08);
  // Stepped top fillet
  addCarvedBox(parent, width * 0.96, height * 0.24, depth * 0.96, mats.arch, x, y + height * 0.9, z, hex - 0x050504, 0.08);
}

/**
 * Carved Dravidian horseshoe Kudu / Nasika dormer gable motif.
 */
function addKuduArch(
  parent: THREE.Object3D,
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  rotY: number,
  mats: ElloraMats,
  hex = 0xa2917d
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  // Horseshoe stone outer gable ring + dark recessed inner tympanum
  const outer = addBasaltPart(
    g,
    new THREE.TorusGeometry(width * 0.42, width * 0.11, 5, 10, Math.PI * 1.15),
    mats.archWarm,
    0,
    height * 0.36,
    0,
    hex
  );
  outer.rotation.z = -Math.PI * 0.075;

  const inner = addBasaltPart(
    g,
    new THREE.CylinderGeometry(width * 0.32, width * 0.32, depth * 0.5, 8, 1, false, 0, Math.PI),
    mats.darkRecess,
    0,
    height * 0.36,
    -depth * 0.15,
    0x4b4239
  );
  inner.rotation.z = Math.PI * 0.5;
  inner.rotation.y = Math.PI * 0.5;

  // Side cheek pilasters & finial crown (kirtimukha apex)
  [-width * 0.44, width * 0.44].forEach((px) => {
    addCarvedBox(g, width * 0.18, height * 0.44, depth * 0.85, mats.archWarm, px, height * 0.22, 0, hex - 0x060504, 0.1);
  });
  addCarvedCyl(g, width * 0.04, width * 0.16, height * 0.26, 6, mats.finial, 0, height * 0.86, 0, 0xaa9675, 0.06);

  parent.add(g);
}

/**
 * Perforated carved stone Jali lattice window framed inside molded jambs.
 */
function addStoneJaliWindow(
  parent: THREE.Object3D,
  width: number,
  height: number,
  x: number,
  y: number,
  z: number,
  rotY: number,
  mats: ElloraMats
): void {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  // Shadowed interior backing behind lattice holes
  addCarvedBox(g, width, height, 0.12, mats.darkRecess, 0, 0, -0.05, 0x453c34, 0.18);
  // Outer carved jambs & lintel
  addCarvedBox(g, width + 0.26, 0.18, 0.24, mats.archWarm, 0, height * 0.5 + 0.08, 0.04, 0x9c8b78, 0.09);
  addCarvedBox(g, width + 0.22, 0.16, 0.22, mats.archWarm, 0, -height * 0.5 - 0.07, 0.04, 0x907f6e, 0.11);
  [-width * 0.5 - 0.07, width * 0.5 + 0.07].forEach((jx) => {
    addCarvedBox(g, 0.14, height + 0.24, 0.22, mats.archWarm, jx, 0, 0.04, 0x968573, 0.1);
  });

  // Stone lattice ribs (3 vertical mullions × 3 horizontal transoms)
  [-width * 0.26, 0, width * 0.26].forEach((vx) => {
    addCarvedBox(g, 0.075, height, 0.12, mats.archWarm, vx, 0, 0.04, 0x9a8976, 0.08);
  });
  [-height * 0.26, 0, height * 0.26].forEach((hy) => {
    addCarvedBox(g, width, 0.075, 0.12, mats.archWarm, 0, hy, 0.04, 0x9a8976, 0.08);
  });

  parent.add(g);
}

function addKalashaFinial(
  parent: THREE.Object3D,
  mat: THREE.Material,
  fx: number,
  baseY: number,
  fz: number,
  s = 1.0
): void {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28 * s, 0.02 * s),
    new THREE.Vector2(0.16 * s, 0.14 * s),
    new THREE.Vector2(0.24 * s, 0.34 * s),
    new THREE.Vector2(0.12 * s, 0.54 * s),
    new THREE.Vector2(0.05 * s, 0.78 * s),
    new THREE.Vector2(0.01 * s, 0.94 * s),
  ];
  addBasaltPart(parent, new THREE.LatheGeometry(pts, 10), mat, fx, baseY, fz, 0xa89270);
}

/**
 * Historically informed Rashtrakuta rock-cut Dravidian pillar:
 * stepped square plinth base -> chamfered octagon -> carved decorative band ->
 * upper square shaft -> ribbed cushion (ghata/amalaka) -> flaring potika bracket.
 */
function addDravidianPillar(
  parent: THREE.Object3D,
  x: number,
  baseY: number,
  z: number,
  totalH: number,
  width: number,
  mat: THREE.Material,
  hex = 0x8d7e6f
): void {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);

  const pBaseH = totalH * 0.12;
  const lowSqH = totalH * 0.28;
  const octH = totalH * 0.24;
  const neckH = totalH * 0.12;
  const capH = totalH * 0.14;
  const brackH = totalH * 0.1;

  // Molded square base
  addCarvedBox(g, width * 1.24, pBaseH * 0.55, width * 1.24, mat, 0, pBaseH * 0.275, 0, hex - 0x060504, 0.14);
  addCarvedBox(g, width * 1.08, pBaseH * 0.45, width * 1.08, mat, 0, pBaseH * 0.775, 0, hex, 0.1);

  // Lower square shaft with carved collar molding
  let cy = pBaseH;
  addCarvedBox(g, width * 0.92, lowSqH, width * 0.92, mat, 0, cy + lowSqH * 0.5, 0, hex, 0.1);
  addCarvedBox(g, width * 1.02, lowSqH * 0.14, width * 1.02, mat, 0, cy + lowSqH * 0.92, 0, hex + 0x080706, 0.08);
  cy += lowSqH;

  // Chamfered 8-sided fluted mid-shaft
  addCarvedCyl(g, width * 0.48, width * 0.5, octH, 8, mat, 0, cy + octH * 0.5, 0, hex + 0x050404, 0.09);
  cy += octH;

  // Carved necking & upper 10-facet drum
  addCarvedCyl(g, width * 0.54, width * 0.54, neckH * 0.35, 10, mat, 0, cy + neckH * 0.18, 0, hex + 0x0a0806, 0.08);
  addCarvedCyl(g, width * 0.43, width * 0.46, neckH * 0.65, 10, mat, 0, cy + neckH * 0.68, 0, hex, 0.1);
  cy += neckH;

  // Fluted cushion / kalasha capital
  addCarvedCyl(g, width * 0.66, width * 0.42, capH * 0.55, 10, mat, 0, cy + capH * 0.28, 0, hex + 0x080706, 0.08);
  addCarvedCyl(g, width * 0.54, width * 0.66, capH * 0.45, 10, mat, 0, cy + capH * 0.78, 0, hex + 0x060504, 0.09);
  cy += capH;

  // Cruciform roll-bracket potika abacus meeting beam cleanly
  addCarvedBox(g, width * 1.48, brackH * 0.58, width * 0.84, mat, 0, cy + brackH * 0.29, 0, hex - 0x040403, 0.1);
  addCarvedBox(g, width * 0.84, brackH * 0.58, width * 1.48, mat, 0, cy + brackH * 0.29, 0, hex - 0x040403, 0.1);
  addCarvedBox(g, width * 1.15, brackH * 0.44, width * 1.15, mat, 0, cy + brackH * 0.78, 0, hex, 0.09);

  parent.add(g);
}

/**
 * Compute natural Charanandri hillside terrain height around the excavated U-trench.
 * Sculpted flat/excavated inside courtyard (COURT_Y), rising via steep chiseled basalt quarry faces
 * and stepped volcanic Deccan trap benches along North, East, and South cliffs.
 */
function hillsideHeight(x: number, z: number): number {
  const ax = Math.abs(x);
  const inPitX = ax < COURT_HALF_W + 0.55;
  const inPitZ = z > COURT_BACK_Z - 0.6 && z < COURT_FRONT_Z + 0.4;
  if (inPitX && inPitZ) {
    return COURT_Y - 0.08;
  }

  // Approach terrace outside West Gopuram entrance
  if (ax < 10.5 && z >= COURT_FRONT_Z + 0.4) {
    const approachT = clamp01((z - (COURT_FRONT_Z + 0.4)) / 10.0);
    return -0.22 * approachT + fbm3(x * 0.18, 0.2, z * 0.18, 2) * 0.12;
  }

  const rCorner = 2.0;
  const axCorner = Math.max(0, ax - (COURT_HALF_W + 0.55 - rCorner));
  const azBackCorner = Math.max(0, COURT_BACK_Z - 0.6 + rCorner - z);
  const dx = Math.max(0, ax - (COURT_HALF_W + 0.55));
  const dzFront = Math.max(0, z - (COURT_FRONT_Z - 0.6));
  const pitDist =
    z >= COURT_BACK_Z - 0.6 + rCorner && z <= COURT_FRONT_Z + 0.4
      ? dx
      : z < COURT_BACK_Z - 0.6 + rCorner
        ? Math.max(0, Math.hypot(axCorner, azBackCorner) - rCorner)
        : Math.max(0, dx - Math.max(0, z - COURT_FRONT_Z) * 0.25);

  if (pitDist <= 0.001 && z < COURT_FRONT_Z + 0.4) {
    return COURT_Y - 0.08;
  }

  // Steep vertical rock-cut quarry faces rising 12.8..20.2 units cleanly out of the hillside
  const wallRise = smoothstep(pitDist / 2.25);
  const backBias = clamp01((-z + 21.0) / 42.0);
  let h = (12.8 + backBias * 7.6) * wallRise;

  // Far outer ridge slopes naturally into Charanandri hillside terrain
  const outerDist = Math.hypot(x / 31.5, (z + 2.0) / 31.5);
  const outerDrop = smoothstep((outerDist - 0.7) / 0.34);
  h *= 1 - outerDrop * 0.78;

  // West cliff wing drops smoothly past Z > 12.5
  if (z > 12.5) {
    const westDrop = smoothstep((z - 12.5) / 10.5);
    h *= 1 - westDrop * 0.85;
  }

  // Smooth continuous Deccan trap horizontal strata + rock fracture relief (zero sawtooth steps)
  const noise = fbm3(x * 0.16 + 0.8, 0.5, z * 0.16 - 0.4, 3);
  const strata = Math.sin(h * 1.45 + noise * 0.85) * 0.24;
  h += (noise * 0.9 + strata) * (0.15 + 0.85 * wallRise);

  if (dzFront > 0 && ax < 12.0) {
    h *= smoothstep((ax - 8.0) / 4.5);
  }

  return Math.max(0.0, h);
}

// ---------- 1. Charanandri Basalt Escarpment & Deep Top-Down Excavation ----------
function buildBasaltEscarpment(mats: ElloraMats): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'ellora-basalt-escarpment';

  // High-density hillside & excavated U-trench terrain mesh with strata-mapped UVs (no stretched streaks or circles!)
  const cols = 104;
  const rows = 98;
  const minX = -32.0;
  const maxX = 32.0;
  const minZ = -34.0;
  const maxZ = 31.0;

  const mb = new SmoothMeshBuilder();
  const cWarmBasalt = new THREE.Color(0x665d54);
  const cStrataShadow = new THREE.Color(0x4b443d);
  const cTrapOchre = new THREE.Color(0x7c6d5d);
  const cRimScrub = new THREE.Color(0x5b5d47);
  const cApproach = new THREE.Color(0x7c7064);
  const tmp = new THREE.Color();

  const grid: number[][] = [];
  for (let r = 0; r <= rows; r++) {
    const rowArr: number[] = [];
    const tz = r / rows;
    const z = minZ + tz * (maxZ - minZ);
    for (let c = 0; c <= cols; c++) {
      const tx = c / cols;
      const x = minX + tx * (maxX - minX);
      const y = hillsideHeight(x, z);
      const n = fbm3(x * 0.24, y * 0.22, z * 0.24, 2);

      tmp.copy(cWarmBasalt);
      const strataBand = Math.sin(y * 2.15 + n * 1.6);
      if (strataBand < -0.24) tmp.lerp(cStrataShadow, 0.45);
      else if (strataBand > 0.32) tmp.lerp(cTrapOchre, 0.35);

      if (y > 11.4 && n > 0.06) {
        tmp.lerp(cRimScrub, smoothstep((y - 11.4) / 4.5) * 0.34);
      }
      if (Math.abs(x) < 6.4 && z > COURT_FRONT_Z && y < 0.65) {
        tmp.lerp(cApproach, 0.62);
      }
      tmp.multiplyScalar(0.92 + n * 0.14);

      const steepness = clamp01((y - 0.8) / 2.2);
      const flatU = x * 0.14;
      const flatV = z * 0.14;
      const wallU = (x + z) * 0.13;
      const wallV = y * 0.19;
      const u = flatU * (1 - steepness) + wallU * steepness;
      const v = flatV * (1 - steepness) + wallV * steepness;

      rowArr.push(mb.addVertex(new THREE.Vector3(x, y, z), tmp, u, v));
    }
    grid.push(rowArr);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      mb.pushQuad(grid[r][c], grid[r + 1][c], grid[r + 1][c + 1], grid[r][c + 1]);
    }
  }
  const hillMesh = new THREE.Mesh(mb.build(), mats.cliff);
  hillMesh.castShadow = true;
  hillMesh.receiveShadow = true;
  hillMesh.userData.skipAutoUV = true;
  grp.add(hillMesh);

  // Sculpted courtyard stone flagstone pavement inside the excavated U-trench
  const courtGeo = applyVertexBasaltTint(
    new THREE.BoxGeometry(COURT_HALF_W * 2 + 0.8, 0.24, COURT_FRONT_Z - COURT_BACK_Z + 1.2, 16, 1, 22),
    0x807468,
    0.06,
    0.03
  );
  const courtMesh = new THREE.Mesh(courtGeo, mats.paving);
  courtMesh.position.set(0, COURT_Y - 0.12, (COURT_FRONT_Z + COURT_BACK_Z) * 0.5);
  courtMesh.receiveShadow = true;
  grp.add(courtMesh);

  // Carved ritual paving spine along West entrance -> Gopuram -> Nandi axis
  addCarvedBox(grp, 4.6, 0.05, 11.4, mats.paving, 0, 0.025, 18.2, 0x8b7e70, 0.04);

  return grp;
}

// ---------- 2. Sculptural Basalt Relief Helpers (Hero Anatomy & Animal Forms) ----------
/**
 * Free-standing / high-relief carved Deccan elephant with tapered curled trunk,
 * folded broad fan ears, frontal kumbha bosses, ivory-stone tusks, jointed legs, and caparison blanket.
 */
function buildSculptedElephant(
  scale: number,
  mats: ElloraMats,
  options: {
    trunkPose?: 'curlDown' | 'raiseSalut' | 'sweepSide';
    turnHead?: number;
    halfPlinth?: boolean;
  } = {}
): THREE.Group {
  const { trunkPose = 'curlDown', turnHead = 0, halfPlinth = false } = options;
  const g = new THREE.Group();
  const s = scale;
  const hex = 0x948473;

  // Barrel-muscular body & sloped spine ridge
  const body = addBasaltPart(
    g,
    new THREE.SphereGeometry(0.62 * s, 12, 9),
    mats.sculpt,
    0,
    1.08 * s,
    halfPlinth ? -0.15 * s : 0,
    hex
  );
  body.scale.set(0.84, 0.9, halfPlinth ? 1.16 : 1.38);

  // Broad muscular shoulder harness & caparison saddle blanket
  const cloth = addBasaltPart(
    g,
    new THREE.BoxGeometry(0.98 * s, 0.22 * s, 0.84 * s),
    mats.archWarm,
    0,
    1.36 * s,
    halfPlinth ? -0.08 * s : 0.02 * s,
    0xa08e7a
  );
  cloth.scale.set(1.02, 1.0, 1.0);
  // Decorative girth strap around chest
  const girth = addBasaltPart(g, new THREE.TorusGeometry(0.56 * s, 0.045 * s, 5, 12), mats.archWarm, 0, 1.08 * s, 0.14 * s, 0xa2907c);
  girth.scale.set(0.92, 0.95, 1.0);

  // Jointed columnar legs with ankle collar & padded foot base
  const legPositions: [number, number][] = halfPlinth
    ? [
        [-0.31 * s, 0.42 * s],
        [0.31 * s, 0.42 * s],
      ]
    : [
        [-0.31 * s, 0.48 * s],
        [0.31 * s, 0.48 * s],
        [-0.29 * s, -0.48 * s],
        [0.29 * s, -0.48 * s],
      ];
  legPositions.forEach(([lx, lz]) => {
    addBasaltPart(g, new THREE.CylinderGeometry(0.19 * s, 0.17 * s, 0.46 * s, 8), mats.sculpt, lx, 0.65 * s, lz, hex);
    addBasaltPart(g, new THREE.CylinderGeometry(0.165 * s, 0.205 * s, 0.44 * s, 8), mats.sculpt, lx, 0.28 * s, lz + 0.02 * s, hex - 0x050504);
    addBasaltPart(g, new THREE.CylinderGeometry(0.225 * s, 0.235 * s, 0.13 * s, 8), mats.sculpt, lx, 0.065 * s, lz + 0.02 * s, hex - 0x080706);
  });

  // Head assembly
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 1.24 * s, 0.7 * s);
  headGrp.rotation.y = turnHead;
  g.add(headGrp);

  const cranium = addBasaltPart(headGrp, new THREE.SphereGeometry(0.41 * s, 10, 8), mats.sculpt, 0, 0.08 * s, 0.04 * s, hex + 0x050504);
  cranium.scale.set(0.92, 1.08, 0.96);

  // Twin frontal bosses (kumbha) + carved pearl head-band
  addBasaltPart(headGrp, new THREE.SphereGeometry(0.18 * s, 7, 6), mats.sculpt, -0.15 * s, 0.26 * s, 0.14 * s, hex + 0x070605);
  addBasaltPart(headGrp, new THREE.SphereGeometry(0.18 * s, 7, 6), mats.sculpt, 0.15 * s, 0.26 * s, 0.14 * s, hex + 0x070605);
  addCarvedBox(headGrp, 0.56 * s, 0.06 * s, 0.16 * s, mats.archWarm, 0, 0.16 * s, 0.28 * s, 0xa59480, 0.06);

  // Broad organic curved elephant ears swept naturally back against the shoulders
  [-1, 1].forEach((side) => {
    const ear = addBasaltPart(headGrp, new THREE.SphereGeometry(0.32 * s, 9, 7), mats.sculpt, side * 0.42 * s, 0.05 * s, -0.08 * s, hex);
    ear.scale.set(0.26, 1.08, 0.86);
    ear.rotation.y = -side * 0.48;
    ear.rotation.z = side * 0.14;
  });

  // Subtle carved eye-brow arches
  [-1, 1].forEach((side) => {
    addBasaltPart(headGrp, new THREE.BoxGeometry(0.11 * s, 0.04 * s, 0.14 * s), mats.sculpt, side * 0.25 * s, 0.08 * s, 0.26 * s, hex - 0x060504);
  });

  // Tapered curved tusks
  [-1, 1].forEach((side) => {
    addTaperedLimb(
      headGrp,
      [
        [side * 0.16 * s, -0.14 * s, 0.24 * s],
        [side * 0.21 * s, -0.22 * s, 0.5 * s],
        [side * 0.18 * s, -0.06 * s, 0.7 * s],
      ],
      0.068 * s,
      0.022 * s,
      mats.archWarm,
      0xad9d89,
      7
    );
  });

  // Smoothly tapered curved trunk (thick brow root -> curled dexterous tip!)
  const trunkPts: [number, number, number][] =
    trunkPose === 'raiseSalut'
      ? [
          [0, -0.04 * s, 0.32 * s],
          [0, -0.18 * s, 0.52 * s],
          [0, 0.08 * s, 0.68 * s],
          [0, 0.5 * s, 0.58 * s],
        ]
      : trunkPose === 'sweepSide'
        ? [
            [0, -0.04 * s, 0.32 * s],
            [0.08 * s, -0.44 * s, 0.48 * s],
            [0.24 * s, -0.78 * s, 0.44 * s],
            [0.14 * s, -0.88 * s, 0.28 * s],
          ]
        : [
            [0, -0.04 * s, 0.32 * s],
            [0, -0.48 * s, 0.48 * s],
            [0, -0.88 * s, 0.44 * s],
            [0, -0.96 * s, 0.26 * s],
          ];
  addTaperedLimb(headGrp, trunkPts, 0.145 * s, 0.055 * s, mats.sculpt, hex + 0x040303, 10, 0.01 * s);

  return g;
}

/**
 * Crouching / roaring lion guardian figure (Yali / Simha) alternating with elephants in Jagati frieze.
 */
function buildSculptedLion(scale: number, mats: ElloraMats): THREE.Group {
  const g = new THREE.Group();
  const s = scale;
  const hex = 0x918170;

  // Grounded crouched feline hindquarters & chest resting solidly on plinth ledge
  const haunch = addBasaltPart(g, new THREE.SphereGeometry(0.42 * s, 9, 7), mats.sculpt, 0, 0.44 * s, -0.26 * s, hex - 0x060504);
  haunch.scale.set(0.84, 0.86, 1.08);
  const torso = addBasaltPart(g, new THREE.CylinderGeometry(0.36 * s, 0.39 * s, 0.86 * s, 9), mats.sculpt, 0, 0.72 * s, -0.02 * s, hex);
  torso.rotation.x = Math.PI * 0.42;
  const chest = addBasaltPart(g, new THREE.SphereGeometry(0.43 * s, 10, 8), mats.sculpt, 0, 0.92 * s, 0.2 * s, hex);
  chest.scale.set(0.84, 0.92, 1.02);

  // Sculpted organic layered mane fused around neck & shoulders (never looks like a loose collar ring)
  const maneMass = addBasaltPart(g, new THREE.SphereGeometry(0.44 * s, 10, 8), mats.archWarm, 0, 1.12 * s, 0.38 * s, 0x9b8a77);
  maneMass.scale.set(0.95, 1.06, 0.68);
  const maneCrest = addBasaltPart(g, new THREE.SphereGeometry(0.35 * s, 9, 7), mats.archWarm, 0, 1.24 * s, 0.41 * s, 0x9e8d79);
  maneCrest.scale.set(0.92, 0.96, 0.64);
  const cranium = addBasaltPart(g, new THREE.SphereGeometry(0.28 * s, 9, 8), mats.sculpt, 0, 1.18 * s, 0.52 * s, hex + 0x060504);
  cranium.scale.set(0.96, 0.95, 1.05);

  // Sculpted broad feline cheekbones, roaring upper snout, lower open jaw & rounded ears
  const upperJaw = addBasaltPart(g, new THREE.SphereGeometry(0.17 * s, 8, 6), mats.sculpt, 0, 1.14 * s, 0.72 * s, hex + 0x060504);
  upperJaw.scale.set(1.08, 0.7, 1.15);
  const lowerJaw = addBasaltPart(g, new THREE.SphereGeometry(0.13 * s, 7, 6), mats.sculpt, 0, 0.99 * s, 0.69 * s, hex);
  lowerJaw.scale.set(0.92, 0.62, 1.12);
  [-0.2 * s, 0.2 * s].forEach((ex) => {
    addBasaltPart(g, new THREE.SphereGeometry(0.08 * s, 6, 5), mats.sculpt, ex, 1.41 * s, 0.49 * s, hex);
  });

  // Sculpted curved folded hind thighs & crouched paws resting flush on plinth base
  [-0.26 * s, 0.26 * s].forEach((hx) => {
    const hindLeg = addBasaltPart(g, new THREE.SphereGeometry(0.18 * s, 7, 6), mats.sculpt, hx, 0.22 * s, -0.18 * s, hex - 0x070605);
    hindLeg.scale.set(0.75, 0.95, 1.35);
    const hindPaw = addBasaltPart(g, new THREE.SphereGeometry(0.13 * s, 6, 5), mats.sculpt, hx, 0.08 * s, -0.02 * s, hex - 0x070605);
    hindPaw.scale.set(0.95, 0.62, 1.25);
  });

  // Tapered muscular forelegs & broad clawed paws
  [-0.25 * s, 0.25 * s].forEach((lx) => {
    addTaperedLimb(
      g,
      [
        [lx, 0.86 * s, 0.34 * s],
        [lx * 1.04, 0.46 * s, 0.44 * s],
        [lx * 1.04, 0.08 * s, 0.5 * s],
      ],
      0.15 * s,
      0.11 * s,
      mats.sculpt,
      hex,
      7
    );
    addBasaltPart(g, new THREE.SphereGeometry(0.15 * s, 7, 6), mats.sculpt, lx * 1.04, 0.08 * s, 0.56 * s, hex - 0x050504).scale.set(1, 0.65, 1.28);
  });

  return g;
}

/**
 * Classical standing/dancing high-relief deity or guardian sculpture (Nataraja, Dvarapala, Shiva-Parvati)
 * using tapered limbs, sculpted dhoti drapery pleats, carved facial features & tiered mukuta crown.
 */
function buildClassicalDeityFigure(
  height: number,
  mats: ElloraMats,
  options: {
    pose?: 'standing' | 'tribhanga' | 'nataraja';
    fourArms?: boolean;
    halo?: boolean;
    hex?: number;
  } = {}
): THREE.Group {
  const { pose = 'tribhanga', fourArms = true, halo = false, hex = 0x9b8b79 } = options;
  const g = new THREE.Group();
  const s = height / 2.2;

  // Stepped lotus pedestal base
  addBasaltPart(g, new THREE.CylinderGeometry(0.38 * s, 0.44 * s, 0.18 * s, 10), mats.archWarm, 0, 0.09 * s, 0, 0x8a7a69);

  // Tapered thighs -> calves (Nataraja lifts left leg cleanly across in bhujangatrasita dance pose!)
  if (pose === 'nataraja') {
    addTaperedLimb(
      g,
      [
        [0.14 * s, 0.94 * s, 0.04 * s],
        [0.24 * s, 0.56 * s, 0.1 * s],
        [0.1 * s, 0.18 * s, 0.06 * s],
      ],
      0.105 * s,
      0.068 * s,
      mats.sculpt,
      hex,
      8
    );
    addTaperedLimb(
      g,
      [
        [-0.14 * s, 0.94 * s, 0.04 * s],
        [-0.24 * s, 0.62 * s, 0.24 * s],
        [0.14 * s, 0.44 * s, 0.22 * s],
      ],
      0.1 * s,
      0.064 * s,
      mats.sculpt,
      hex,
      8
    );
  } else {
    const hipShift = pose === 'tribhanga' ? 0.06 * s : 0;
    addTaperedLimb(
      g,
      [
        [-0.13 * s + hipShift, 0.96 * s, 0.04 * s],
        [-0.15 * s, 0.56 * s, 0.08 * s],
        [-0.14 * s, 0.18 * s, 0.05 * s],
      ],
      0.105 * s,
      0.068 * s,
      mats.sculpt,
      hex,
      8
    );
    addTaperedLimb(
      g,
      [
        [0.13 * s + hipShift, 0.96 * s, 0.04 * s],
        [0.16 * s, 0.56 * s, 0.08 * s],
        [0.15 * s, 0.18 * s, 0.05 * s],
      ],
      0.105 * s,
      0.068 * s,
      mats.sculpt,
      hex,
      8
    );
  }

  // Sculpted torso, pleated dhoti waist drape, mekhala belt & royal necklace torque
  const hipX = pose === 'tribhanga' ? 0.04 * s : 0;
  const torsoPts = [
    new THREE.Vector2(0.0, 0.84 * s),
    new THREE.Vector2(0.24 * s, 0.9 * s),
    new THREE.Vector2(0.14 * s, 1.15 * s),
    new THREE.Vector2(0.24 * s, 1.44 * s),
    new THREE.Vector2(0.27 * s, 1.54 * s),
    new THREE.Vector2(0.11 * s, 1.64 * s),
    new THREE.Vector2(0.0, 1.66 * s),
  ];
  const torso = addBasaltPart(g, new THREE.LatheGeometry(torsoPts, 10), mats.sculpt, hipX, 0, 0.05 * s, hex);
  torso.scale.set(1.18, 1.0, 0.74);

  // Carved central pleated dhoti fall & curved sash loop
  addCarvedBox(g, 0.1 * s, 0.52 * s, 0.11 * s, mats.archWarm, hipX, 0.64 * s, 0.13 * s, hex + 0x050504, 0.08);
  addBasaltPart(g, new THREE.TorusGeometry(0.22 * s, 0.032 * s, 5, 12), mats.archWarm, hipX, 0.95 * s, 0.05 * s, 0xa5947e).rotation.x = Math.PI * 0.5;
  addBasaltPart(g, new THREE.TorusGeometry(0.16 * s, 0.025 * s, 5, 12), mats.archWarm, 0, 1.56 * s, 0.07 * s, 0xa5947e).rotation.x = Math.PI * 0.56;

  // Sculpted head, brow ridge, nose bridge, kundala earrings & tiered jatamukuta crown
  const headX = pose === 'tribhanga' ? -0.02 * s : 0;
  const head = addBasaltPart(g, new THREE.SphereGeometry(0.155 * s, 10, 8), mats.sculpt, headX, 1.79 * s, 0.08 * s, hex + 0x050504);
  head.scale.set(0.88, 1.08, 0.92);
  addBasaltPart(g, new THREE.BoxGeometry(0.105 * s, 0.022 * s, 0.032 * s), mats.sculpt, headX, 1.835 * s, 0.19 * s, hex + 0x040403);
  addBasaltPart(g, new THREE.BoxGeometry(0.026 * s, 0.065 * s, 0.032 * s), mats.sculpt, headX, 1.79 * s, 0.205 * s, hex + 0x060504);
  [-1, 1].forEach((side) => {
    addBasaltPart(g, new THREE.TorusGeometry(0.038 * s, 0.015 * s, 4, 8), mats.archWarm, headX + side * 0.15 * s, 1.74 * s, 0.08 * s, 0xa3927d);
  });

  const crownPts = [
    new THREE.Vector2(0.14 * s, 0),
    new THREE.Vector2(0.145 * s, 0.07 * s),
    new THREE.Vector2(0.115 * s, 0.14 * s),
    new THREE.Vector2(0.122 * s, 0.2 * s),
    new THREE.Vector2(0.09 * s, 0.29 * s),
    new THREE.Vector2(0.04 * s, 0.37 * s),
    new THREE.Vector2(0.01 * s, 0.42 * s),
  ];
  addBasaltPart(g, new THREE.LatheGeometry(crownPts, 8), mats.archWarm, headX, 1.9 * s, 0.07 * s, 0xa2917d);

  // Tapered lower arms (with Nataraja gajahasta diagonal gesture!)
  addTaperedLimb(
    g,
    [
      [-0.25 * s, 1.48 * s, 0.05 * s],
      [-0.42 * s, 1.24 * s, 0.14 * s],
      [pose === 'nataraja' ? 0.12 * s : -0.24 * s, 1.08 * s, 0.24 * s],
    ],
    0.076 * s,
    0.048 * s,
    mats.sculpt,
    hex,
    8
  );
  addTaperedLimb(
    g,
    [
      [0.25 * s, 1.48 * s, 0.05 * s],
      [0.4 * s, 1.26 * s, 0.14 * s],
      [0.26 * s, 1.18 * s, 0.26 * s],
    ],
    0.076 * s,
    0.048 * s,
    mats.sculpt,
    hex,
    8
  );

  // Upper divine arms (holding attribute spheres / mudras)
  if (fourArms) {
    [-1, 1].forEach((side) => {
      addTaperedLimb(
        g,
        [
          [side * 0.23 * s, 1.5 * s, 0.02 * s],
          [side * 0.46 * s, 1.68 * s, 0.08 * s],
          [side * 0.42 * s, 1.94 * s, 0.14 * s],
        ],
        0.066 * s,
        0.044 * s,
        mats.sculpt,
        hex,
        8
      );
      addBasaltPart(g, new THREE.SphereGeometry(0.065 * s, 6, 5), mats.archWarm, side * 0.42 * s, 1.98 * s, 0.14 * s, 0xa89680);
    });
  }

  // Optional Nataraja cosmic prabhamandala halo arch
  if (halo) {
    const ring = addBasaltPart(
      g,
      new THREE.TorusGeometry(0.74 * s, 0.065 * s, 6, 18, Math.PI * 1.45),
      mats.archWarm,
      0,
      1.26 * s,
      -0.02 * s,
      0x9b8975
    );
    ring.rotation.z = -Math.PI * 0.225;
  }

  return g;
}

/**
 * Hero sculptural panel: Ravananugraha (10-headed, 20-armed Ravana shaking Mount Kailasa
 * beneath calm seated Shiva & clinging Parvati inside the South Jagati cave-grotto niche).
 */
function buildRavananugrahaPanel(mats: ElloraMats): THREE.Group {
  const g = new THREE.Group();
  g.name = 'ellora-ravananugraha';

  // Deeply recessed cave grotto frame carved into the South Jagati plinth (taller so Shiva/Parvati crowns stay clear!)
  addCarvedBox(g, 3.85, 3.05, 0.92, mats.darkRecess, 0, 1.52, -0.4, 0x4b4137, 0.18);
  addCarvedBox(g, 0.48, 3.12, 0.88, mats.arch, -1.84, 1.56, 0.1, 0x887868, 0.12);
  addCarvedBox(g, 0.48, 3.12, 0.88, mats.arch, 1.84, 1.56, 0.1, 0x887868, 0.12);
  addKapotaCornice(g, 4.3, 1.15, 0.34, 0, 3.02, 0.18, mats, 0x998774);

  // Recessed craggy Mount Kailasa rocky ledge bisecting upper & lower registers (never hides Ravana's 10 heads!)
  const mtGeo = new THREE.BoxGeometry(2.75, 0.34, 0.62, 10, 3, 3);
  const pa = mtGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const vx = pa.getX(i);
    const vy = pa.getY(i);
    const vz = pa.getZ(i);
    const n = fbm3(vx * 1.6, vy * 2.2, vz * 1.6, 2);
    pa.setXYZ(i, vx, vy + n * 0.08, vz + Math.max(0, vz) * (0.06 + n * 0.1));
  }
  mtGeo.computeVertexNormals();
  addBasaltPart(g, mtGeo, mats.cliff, 0, 1.62, -0.1, 0x6f6357);

  // Lower Grotto: Ten-headed, multi-armed Ravana straining in wide heroic stance beneath Mt. Kailasa
  const rav = new THREE.Group();
  rav.position.set(0, 0.12, 0.24);
  g.add(rav);

  // Powerful braced warrior legs
  addTaperedLimb(rav, [[-0.22, 0.46, 0.06], [-0.48, 0.24, 0.24], [-0.4, 0.02, 0.08]], 0.115, 0.075, mats.sculpt, 0x998876, 8);
  addTaperedLimb(rav, [[0.22, 0.46, 0.06], [0.48, 0.24, 0.24], [0.4, 0.02, 0.08]], 0.115, 0.075, mats.sculpt, 0x998876, 8);

  const rTorso = addBasaltPart(rav, new THREE.CylinderGeometry(0.3, 0.2, 0.52, 9), mats.sculpt, 0, 0.65, 0.08, 0x9e8c79);
  rTorso.scale.set(1.24, 1.0, 0.78);

  // Ten clearly visible carved crowned demon-king heads (lower arc of 5 + upper crown tier of 5) below Kailasa ledge!
  addBasaltPart(rav, new THREE.SphereGeometry(0.135, 8, 7), mats.sculpt, 0, 1.02, 0.16, 0xa2907c);
  addBasaltPart(rav, new THREE.ConeGeometry(0.1, 0.2, 7), mats.archWarm, 0, 1.2, 0.14, 0xa99681);
  [-0.3, -0.16, 0.16, 0.3].forEach((hx) => {
    addBasaltPart(rav, new THREE.SphereGeometry(0.078, 6, 5), mats.sculpt, hx, 0.99, 0.12, 0x938270);
    addBasaltPart(rav, new THREE.ConeGeometry(0.045, 0.08, 5), mats.archWarm, hx, 1.08, 0.12, 0xa5927c);
  });
  [-0.22, -0.11, 0.11, 0.22].forEach((hx) => {
    addBasaltPart(rav, new THREE.SphereGeometry(0.07, 6, 5), mats.sculpt, hx, 1.13, 0.1, 0x968573);
    addBasaltPart(rav, new THREE.ConeGeometry(0.04, 0.07, 5), mats.archWarm, hx, 1.21, 0.1, 0xa5927c);
  });
  addBasaltPart(rav, new THREE.SphereGeometry(0.072, 6, 5), mats.sculpt, 0.0, 1.27, 0.08, 0x968573);
  addBasaltPart(rav, new THREE.ConeGeometry(0.042, 0.075, 5), mats.archWarm, 0.0, 1.35, 0.08, 0xa5927c);

  // Ten muscular straining pairs of arms fanned radially pressing upturned palms against Kailasa's underside
  [-1, 1].forEach((side) => {
    [
      [0.24, 0.88, 0.48, 1.12, 0.4, 1.28],
      [0.26, 0.83, 0.64, 1.02, 0.58, 1.26],
      [0.26, 0.78, 0.78, 0.9, 0.76, 1.22],
      [0.24, 0.73, 0.88, 0.76, 0.94, 1.15],
      [0.22, 0.68, 0.95, 0.6, 1.08, 1.04],
    ].forEach(([sx, sy, mx, my, ex, ey]) => {
      addTaperedLimb(
        rav,
        [
          [side * sx, sy, 0.08],
          [side * mx, my, 0.16],
          [side * ex, ey, 0.14],
        ],
        0.055,
        0.038,
        mats.sculpt,
        0x9c8a77,
        7
      );
      addBasaltPart(rav, new THREE.BoxGeometry(0.068, 0.048, 0.068), mats.archWarm, side * ex, ey + 0.02, 0.14, 0xa4927d);
    });
  });

  // Upper Mount Kailasa Throne: Calm Shiva & clinging Parvati seated flush on rocky terrace
  const shiva = buildClassicalDeityFigure(1.0, mats, { pose: 'standing', fourArms: true, hex: 0xa4927e });
  shiva.position.set(-0.24, 1.78, 0.16);
  g.add(shiva);

  const parvati = buildClassicalDeityFigure(0.84, mats, { pose: 'tribhanga', fourArms: false, hex: 0xa08e7a });
  parvati.position.set(0.32, 1.78, 0.18);
  g.add(parvati);

  [-1.12, 1.12].forEach((ax) => {
    const gana = buildClassicalDeityFigure(0.64, mats, { pose: 'tribhanga', fourArms: false, hex: 0x8e7d6c });
    gana.position.set(ax, 1.78, 0.12);
    g.add(gana);
  });

  return g;
}

/**
 * Hero sculptural panel: Gajalakshmi seated on a carved lotus flanked by lustrating elephants
 * inside the West Gopuram courtyard portal.
 */
function buildGajalakshmiPanel(mats: ElloraMats): THREE.Group {
  const g = new THREE.Group();
  g.name = 'ellora-gajalakshmi';

  addCarvedBox(g, 3.2, 2.35, 0.38, mats.darkRecess, 0, 1.18, -0.14, 0x4d4339, 0.16);
  addKapotaCornice(g, 3.45, 0.56, 0.28, 0, 2.3, -0.02, mats, 0x998875);

  // Central lotus throne & seated Lakshmi
  addBasaltPart(g, new THREE.CylinderGeometry(0.48, 0.56, 0.24, 10), mats.archWarm, 0, 0.38, 0.08, 0x9e8c78);
  const lakshmi = buildClassicalDeityFigure(1.18, mats, { pose: 'standing', fourArms: true, hex: 0xa3917d });
  lakshmi.position.set(0, 0.46, 0.1);
  g.add(lakshmi);

  // Flanking lustrating elephants raising trunks toward Lakshmi's crown
  [-0.94, 0.94].forEach((ex, i) => {
    const el = buildSculptedElephant(0.56, mats, {
      trunkPose: 'raiseSalut',
      turnHead: i === 0 ? 0.55 : -0.55,
      halfPlinth: true,
    });
    el.position.set(ex, 0.34, 0.08);
    el.rotation.y = i === 0 ? Math.PI * 0.35 : -Math.PI * 0.35;
    g.add(el);
  });

  return g;
}

/**
 * Multi-register narrative relief band (Ramayana & Mahabharata frieze strips):
 * sculpts recessed register moldings + rhythmic carved relief figures, battle chariots & bows.
 */
function buildNarrativeFrieze(
  width: number,
  height: number,
  rows: number,
  seed: number,
  mats: ElloraMats
): THREE.Group {
  const g = new THREE.Group();
  const rng = seededRng(seed);

  addCarvedBox(g, width, height, 0.2, mats.darkRecess, 0, height * 0.5, -0.06, 0x52483e, 0.16);
  const rowH = height / rows;

  for (let r = 0; r < rows; r++) {
    const ry = r * rowH;
    addCarvedBox(g, width + 0.08, 0.09, 0.28, mats.archWarm, 0, ry + rowH - 0.04, 0.02, 0x958472, 0.1);

    const numFigs = Math.max(4, Math.floor(width / 0.58));
    for (let f = 0; f < numFigs; f++) {
      const fx = -width * 0.44 + (f / Math.max(1, numFigs - 1)) * width * 0.88;
      // Inject occasional battle chariot canopy / arch silhouette for epic variety
      if ((f + r) % 4 === 2 && width > 2.4) {
        addCarvedBox(g, 0.48, rowH * 0.42, 0.18, mats.archWarm, fx, ry + rowH * 0.28, 0.08, 0x988774, 0.1);
        addCarvedCyl(g, 0.18, 0.18, 0.12, 8, mats.sculpt, fx, ry + rowH * 0.2, 0.14, 0xa2917c, 0.08).rotation.x = Math.PI * 0.5;
      }
      const figH = rowH * (0.64 + rng() * 0.14);
      const fig = buildClassicalDeityFigure(figH, mats, {
        pose: rng() > 0.45 ? 'tribhanga' : 'standing',
        fourArms: false,
        hex: 0x9a8976,
      });
      fig.position.set(fx, ry + 0.06, 0.08);
      fig.rotation.y = (rng() - 0.5) * 0.45;
      fig.scale.set(0.84, 1.0, 0.62);
      g.add(fig);
    }
  }

  return g;
}

// ---------- 3. West Entrance Gopuram Screen, Dhvajastambhas, Elephants & Nandi Bridge ----------
function buildForecourtAndGopuram(mats: ElloraMats): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'ellora-gopuram-forecourt';

  // --- Monumental Two-Storey West Gopuram Screen Wall (Z = COURT_FRONT_Z = 20.6) ---
  const screenSpan = COURT_HALF_W - 2.6;
  [-1, 1].forEach((side) => {
    const wingW = screenSpan;
    const wx = side * (2.6 + wingW * 0.5);
    addCarvedBox(grp, wingW, 4.4, 2.2, mats.arch, wx, 2.2, COURT_FRONT_Z, 0x87796a, 0.12);
    addKapotaCornice(grp, wingW + 0.35, 2.75, 0.46, wx, 4.4, COURT_FRONT_Z, mats, 0x9a8976);
    // Upper pierced stone gallery parapet with carved kudu cresting
    addCarvedBox(grp, wingW * 0.92, 1.38, 1.5, mats.arch, wx, 5.54, COURT_FRONT_Z, 0x857768, 0.12);
    for (let k = 0; k < 4; k++) {
      const kx = side * (3.8 + k * 2.3);
      addCarvedBox(grp, 0.42, 4.4, 2.48, mats.archWarm, kx, 2.2, COURT_FRONT_Z, 0x978674, 0.1);
      addKuduArch(grp, 0.72, 0.72, 0.35, kx, 6.22, COURT_FRONT_Z + 0.75, 0, mats, 0x9e8c79);
      if (k < 3) {
        addCarvedBox(grp, 1.2, 2.4, 0.24, mats.darkRecess, kx + side * 1.15, 2.3, COURT_FRONT_Z + 1.05, 0x4f453b, 0.16);
        addCarvedBox(grp, 1.2, 2.4, 0.24, mats.darkRecess, kx + side * 1.15, 2.3, COURT_FRONT_Z - 1.05, 0x4f453b, 0.16);
      }
    }
  });

  // Central Gopuram Tower Frame flanking open portal (opening X: -2.0 .. +2.0, H: 0 .. 4.8)
  [-2.7, 2.7].forEach((px) => {
    addCarvedBox(grp, 1.65, 6.2, 3.3, mats.arch, px, 3.1, COURT_FRONT_Z, 0x8b7c6d, 0.12);
    addKapotaCornice(grp, 1.92, 3.65, 0.38, px, 6.15, COURT_FRONT_Z, mats, 0x9b8a77);
  });
  addCarvedBox(grp, 7.2, 1.45, 3.4, mats.arch, 0, 5.5, COURT_FRONT_Z, 0x8b7c6d, 0.12);
  addKapotaCornice(grp, 7.8, 3.9, 0.45, 0, 6.25, COURT_FRONT_Z, mats, 0x9d8c79);

  // Gopuram second storey neck & Dravidian Sala barrel-vault crown with front arched gables
  addCarvedBox(grp, 5.8, 1.35, 2.4, mats.arch, 0, 7.35, COURT_FRONT_Z, 0x88796b, 0.12);
  addKapotaCornice(grp, 6.3, 2.8, 0.36, 0, 8.05, COURT_FRONT_Z, mats, 0x9c8b78);
  const gopuraRoof = addBasaltPart(
    grp,
    new THREE.CylinderGeometry(0.95, 1.28, 5.4, 10, 1, false, 0, Math.PI),
    mats.archWarm,
    0,
    8.41,
    COURT_FRONT_Z,
    0x988775
  );
  gopuraRoof.rotation.z = Math.PI / 2;
  // Flanking Sala end-gables & central Kudus
  addKuduArch(grp, 1.25, 1.15, 0.45, 0, 8.45, COURT_FRONT_Z + 1.15, 0, mats, 0xa2917d);
  addKuduArch(grp, 1.25, 1.15, 0.45, 0, 8.45, COURT_FRONT_Z - 1.15, Math.PI, mats, 0xa2917d);
  [-1.6, 0, 1.6].forEach((fx) => {
    addKalashaFinial(grp, mats.finial, fx, 9.33, COURT_FRONT_Z, 0.85);
  });

  // Hero Gajalakshmi Sculptural Panel visible on courtyard-facing inner threshold
  const gajaLakshmi = buildGajalakshmiPanel(mats);
  gajaLakshmi.position.set(0, 1.65, COURT_FRONT_Z - 1.56);
  gajaLakshmi.rotation.y = Math.PI;
  grp.add(gajaLakshmi);

  // Outer & Inner Dvarapala guardians flanking the Gopuram gateway
  [-1.65, 1.65].forEach((dx) => {
    const dvOut = buildClassicalDeityFigure(2.55, mats, { pose: 'tribhanga', fourArms: false, hex: 0x9a8976 });
    dvOut.position.set(dx, 0.1, COURT_FRONT_Z + 1.65);
    grp.add(dvOut);

    const dvIn = buildClassicalDeityFigure(2.4, mats, { pose: 'tribhanga', fourArms: false, hex: 0x968572 });
    dvIn.position.set(dx, 0.1, COURT_FRONT_Z - 1.65);
    dvIn.rotation.y = Math.PI;
    grp.add(dvIn);
  });

  // --- Gopuram-to-Nandi Forecourt Approach Stair-Bridge (Z: 16.5..19.2) ---
  addCarvedBox(grp, 3.1, 0.36, 2.5, mats.paving, 0, 0.18, 17.85, 0x8e7f70, 0.08);
  [-1.45, 1.45].forEach((bx) => {
    addCarvedBox(grp, 0.28, 0.62, 2.5, mats.archWarm, bx, 0.44, 17.85, 0x988774, 0.1);
  });

  // --- Twin Freestanding Life-Sized Courtyard Elephants (X = ±5.05, Z = 16.4) ---
  [-1, 1].forEach((side) => {
    const ped = addCarvedBox(grp, 2.35, 0.36, 3.1, mats.arch, side * 5.05, 0.18, 16.4, 0x857668, 0.12);
    ped.rotation.y = -side * 0.22;
    const elephant = buildSculptedElephant(1.38, mats, {
      trunkPose: side < 0 ? 'curlDown' : 'sweepSide',
      turnHead: -side * 0.14,
    });
    elephant.position.set(side * 5.05, 0.36, 16.4);
    elephant.rotation.y = Math.PI - side * 0.22;
    grp.add(elephant);
  });

  // --- Twin Monolithic Victory Pillars (Dhvajastambhas) at X = ±6.15, Z = NANDI_Z ---
  [-6.15, 6.15].forEach((px) => {
    addCarvedBox(grp, 2.25, 0.55, 2.25, mats.arch, px, 0.275, NANDI_Z, 0x847566, 0.14);
    addCarvedBox(grp, 1.85, 1.25, 1.85, mats.archWarm, px, 1.175, NANDI_Z, 0x918171, 0.12);
    addCarvedBox(grp, 2.02, 0.32, 2.02, mats.archWarm, px, 1.96, NANDI_Z, 0x9d8c7a, 0.09);
    addDravidianPillar(grp, px, 2.12, NANDI_Z, 9.4, 1.12, mats.arch, 0x938372);
    addCarvedBox(grp, 1.22, 0.44, 1.22, mats.archWarm, px, 11.74, NANDI_Z, 0xa08e7b, 0.09);
    addKalashaFinial(grp, mats.finial, px, 11.96, NANDI_Z, 1.22);
  });

  // --- Separate Elevated Two-Level Nandi Mandapa Pavilion (Z = NANDI_Z = 13.4) ---
  addCarvedBox(grp, 6.5, 0.65, 6.5, mats.arch, 0, 0.325, NANDI_Z, 0x827365, 0.14);
  addCarvedBox(grp, 5.88, 2.45, 5.88, mats.arch, 0, 1.875, NANDI_Z, 0x8c7d6d, 0.12);
  addKapotaCornice(grp, 6.65, 6.65, 0.55, 0, 3.1, NANDI_Z, mats, 0x9c8b78);

  // Decorative exterior pilasters, corner lions & niche reliefs on Nandi Mandapa podium
  [-1, 1].forEach((sx) => {
    [-1.95, 0, 1.95].forEach((pz) => {
      addCarvedBox(grp, 0.42, 2.45, 0.46, mats.archWarm, sx * 2.96, 1.875, NANDI_Z + pz, 0x978673, 0.1);
    });
    const lion = buildSculptedLion(0.76, mats);
    lion.position.set(sx * 2.94, 0.65, NANDI_Z + 1.15);
    lion.rotation.y = sx * Math.PI * 0.5;
    grp.add(lion);
  });

  // Open upper 4-corner + mid-framed Nandi Pavilion (Y: 3.65 -> 7.45)
  addCarvedBox(grp, 5.8, 0.14, 5.8, mats.paving, 0, PLINTH_TOP_Y + 0.07, NANDI_Z, 0x8e7f70, 0.06);
  [
    [-2.25, -2.25],
    [2.25, -2.25],
    [-2.25, 2.25],
    [2.25, 2.25],
  ].forEach(([px, pz]) => {
    addDravidianPillar(grp, px, PLINTH_TOP_Y + 0.14, NANDI_Z + pz, 3.7, 0.64, mats.arch, 0x908070);
  });
  // Sloped kakshasana balcony parapet walls with carved stone balusters along North/South sides
  [-2.25, 2.25].forEach((px) => {
    addCarvedBox(grp, 0.48, 0.96, 3.9, mats.archWarm, px, PLINTH_TOP_Y + 0.62, NANDI_Z, 0x948371, 0.1);
  });

  // Double-tiered Nandi Mandapa roof beam, curved kapota eave, Dravidian hara & octagonal shikhara
  addCarvedBox(grp, 5.65, 0.52, 5.65, mats.arch, 0, PLINTH_TOP_Y + 3.96, NANDI_Z, 0x897a6b, 0.12);
  addKapotaCornice(grp, 6.45, 6.45, 0.42, 0, PLINTH_TOP_Y + 4.22, NANDI_Z, mats, 0x9d8c78);
  // Roof cornice kudu gables
  [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5].forEach((ang) => {
    addKuduArch(
      grp,
      0.86,
      0.78,
      0.34,
      Math.sin(ang) * 3.12,
      PLINTH_TOP_Y + 4.42,
      NANDI_Z + Math.cos(ang) * 3.12,
      ang,
      mats,
      0xa18f7b
    );
  });
  addCarvedBox(grp, 4.3, 0.95, 4.3, mats.arch, 0, PLINTH_TOP_Y + 5.1, NANDI_Z, 0x8d7e6f, 0.12);
  addCarvedBox(grp, 2.85, 0.68, 2.85, mats.archWarm, 0, PLINTH_TOP_Y + 5.9, NANDI_Z, 0x998875, 0.1);
  addCarvedCyl(grp, 1.05, 1.55, 1.02, 8, mats.archWarm, 0, PLINTH_TOP_Y + 6.72, NANDI_Z, 0xa08e7a, 0.09);
  addKalashaFinial(grp, mats.finial, 0, PLINTH_TOP_Y + 7.22, NANDI_Z, 0.95);

  // Sculpted Sacred Reclining Nandi Bull facing East (-Z) toward main Garbhagriha Shiva Lingam!
  const nandi = new THREE.Group();
  nandi.position.set(0, PLINTH_TOP_Y + 0.14, NANDI_Z);
  nandi.rotation.y = Math.PI; // +Z nose rotated PI -> faces -Z (East toward Garbhagriha)
  grp.add(nandi);

  addCarvedBox(nandi, 2.2, 0.26, 2.95, mats.archWarm, 0, 0.13, 0, 0x918170, 0.1);
  // Contoured heavy bull torso, ribcage & hind haunch
  const nBody = addBasaltPart(nandi, new THREE.SphereGeometry(0.84, 14, 10), mats.sculpt, 0, 0.78, -0.06, 0x8c7d6d);
  nBody.scale.set(0.88, 0.72, 1.4);
  const nRump = addBasaltPart(nandi, new THREE.SphereGeometry(0.58, 10, 8), mats.sculpt, 0, 0.74, -0.78, 0x887969);
  nRump.scale.set(0.92, 0.82, 0.9);
  // Pronounced arched Zebu hump
  const nHump = addBasaltPart(nandi, new THREE.SphereGeometry(0.46, 10, 8), mats.sculpt, 0, 1.32, 0.44, 0x948473);
  nHump.scale.set(0.76, 0.96, 0.84);
  // Muscular neck, folded chest dewlap ridges & beaded neck bell garland
  addBasaltPart(nandi, new THREE.CylinderGeometry(0.39, 0.56, 0.78, 10), mats.sculpt, 0, 1.1, 0.82, 0x90806f);
  [0.72, 0.88].forEach((dy, di) => {
    addBasaltPart(nandi, new THREE.BoxGeometry(0.22 - di * 0.04, 0.42, 0.34), mats.sculpt, 0, dy, 1.06 - di * 0.06, 0x928271);
  });
  const collar = addBasaltPart(nandi, new THREE.TorusGeometry(0.47, 0.068, 6, 14), mats.archWarm, 0, 1.02, 0.85, 0xa8957e);
  collar.rotation.x = Math.PI * 0.42;
  addBasaltPart(nandi, new THREE.SphereGeometry(0.11, 7, 6), mats.archWarm, 0, 0.74, 1.18, 0xad9a82);

  // Sculpted Bull Head, brow plate, muzzle, alert sideways ears & curved tapering horns
  const nHead = addBasaltPart(nandi, new THREE.SphereGeometry(0.36, 11, 9), mats.sculpt, 0, 1.36, 1.16, 0x968675);
  nHead.scale.set(0.84, 0.9, 1.34);
  [-1, 1].forEach((side) => {
    // Tapered upward sweeping horns
    addTaperedLimb(
      nandi,
      [
        [side * 0.21, 1.52, 1.06],
        [side * 0.44, 1.72, 1.0],
        [side * 0.38, 1.98, 1.15],
      ],
      0.08,
      0.025,
      mats.archWarm,
      0xa7957e,
      8
    );
    // Pointed lateral ears beneath horn base
    const ear = addBasaltPart(nandi, new THREE.ConeGeometry(0.085, 0.26, 6), mats.sculpt, side * 0.38, 1.38, 1.02, 0x928270);
    ear.rotation.z = -side * Math.PI * 0.44;
    ear.rotation.x = 0.15;
    // Tucked reclining forelegs & folded hind haunches
    addBasaltPart(nandi, new THREE.BoxGeometry(0.34, 0.32, 0.94), mats.sculpt, side * 0.62, 0.41, 0.48, 0x857667);
    addBasaltPart(nandi, new THREE.BoxGeometry(0.36, 0.34, 0.98), mats.sculpt, side * 0.64, 0.41, -0.58, 0x837465);
  });

  // --- Elevated Carved Stone Connecting Bridge (Z: 7.25 -> 10.4, Y: 0 -> 3.65) ---
  // Joins Nandi Mandapa cleanly to Mukhamandapa porch!
  const bridgeMidZ = (10.4 + 7.25) * 0.5;
  const bridgeLen = 10.4 - 7.25;
  addCarvedBox(grp, 3.45, 0.52, bridgeLen, mats.arch, 0, PLINTH_TOP_Y - 0.26, bridgeMidZ, 0x8b7c6d, 0.12);
  addCarvedBox(grp, 3.45, 0.14, bridgeLen, mats.paving, 0, PLINTH_TOP_Y + 0.07, bridgeMidZ, 0x948474, 0.06);
  // Central arched under-pier anchoring bridge squarely onto courtyard pavement
  addCarvedBox(grp, 2.55, 3.15, bridgeLen * 0.72, mats.arch, 0, 1.575, bridgeMidZ, 0x7e6f61, 0.16);
  // Carved balustrade parapet rails with intermediate stone pilaster balusters
  [-1.56, 1.56].forEach((bx) => {
    addCarvedBox(grp, 0.3, 0.86, bridgeLen, mats.archWarm, bx, PLINTH_TOP_Y + 0.43, bridgeMidZ, 0x988775, 0.09);
    [-1.0, 0.0, 1.0].forEach((dz) => {
      addCarvedBox(grp, 0.38, 0.96, 0.26, mats.arch, bx, PLINTH_TOP_Y + 0.48, bridgeMidZ + dz, 0x9e8d7a, 0.08);
    });
  });

  return grp;
}

// ---------- 4. Main Kailasa Temple: Jagati Elephant Plinth, Sabhamandapa, Garbhagriha & Vimana ----------
function buildMainKailasaTemple(mats: ElloraMats): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'ellora-main-kailasa-temple';

  // --- A. Monumental Carved Jagati / Adhishthana Plinth (Y: 0.0 -> PLINTH_TOP_Y = 3.65) ---
  const plinthCoreW = 15.8;
  const plinthCoreLen = 22.8;
  const plinthCenterZ = -4.0; // spans Z: -15.4 .. +7.4

  // Stepped upapitha pedestal molding seated cleanly into courtyard flagstones
  addCarvedBox(grp, plinthCoreW + 1.3, 0.42, plinthCoreLen + 0.95, mats.arch, 0, 0.21, plinthCenterZ, 0x7a6b5e, 0.15);
  addCarvedBox(grp, plinthCoreW + 0.9, 0.26, plinthCoreLen + 0.6, mats.archWarm, 0, 0.55, plinthCenterZ, 0x8d7d6e, 0.12);
  // Inner deeply shadowed frieze core backing behind the elephant & lion sculptures
  addCarvedBox(grp, plinthCoreW - 1.1, 2.28, plinthCoreLen - 1.1, mats.darkRecess, 0, 1.82, plinthCenterZ, 0x52483e, 0.18);
  // Heavy overhanging upper kapota plinth cornice + terrace paving
  addKapotaCornice(grp, plinthCoreW + 1.05, plinthCoreLen + 0.85, 0.68, 0, PLINTH_TOP_Y - 0.66, plinthCenterZ, mats, 0x9c8b78);
  addCarvedBox(grp, plinthCoreW + 0.45, 0.14, plinthCoreLen + 0.35, mats.paving, 0, PLINTH_TOP_Y + 0.07, plinthCenterZ, 0x928272, 0.06);

  // West entrance Mukhamandapa forward plinth apron (connects seamlessly to stone bridge!)
  addCarvedBox(grp, 7.6, PLINTH_TOP_Y, 3.0, mats.arch, 0, PLINTH_TOP_Y * 0.5, 6.2, 0x88796b, 0.12);

  // --- Continuous Monumental Elephant & Lion Frieze Bearing the Temple Plinth ---
  const trunkCycle: ('curlDown' | 'raiseSalut' | 'sweepSide')[] = ['curlDown', 'sweepSide', 'raiseSalut'];
  const sideZs = [-13.6, -10.8, -8.0, -5.2, 1.4, 4.2];
  [-1, 1].forEach((side) => {
    sideZs.forEach((fz, i) => {
      if (i % 3 === 1) {
        const lion = buildSculptedLion(1.08, mats);
        lion.position.set(side * (plinthCoreW * 0.5 - 0.38), 0.66, fz);
        lion.rotation.y = side * Math.PI * 0.5;
        grp.add(lion);
      } else {
        const el = buildSculptedElephant(1.06, mats, {
          trunkPose: trunkCycle[i % trunkCycle.length],
          turnHead: ((i % 2) * 2 - 1) * 0.14,
          halfPlinth: true,
        });
        el.position.set(side * (plinthCoreW * 0.5 - 0.38), 0.66, fz);
        el.rotation.y = side * Math.PI * 0.5;
        grp.add(el);
      }
    });
  });

  // North-side central elephant pair balancing South Ravananugraha cavern
  const elNorthExtra = buildSculptedElephant(1.12, mats, { trunkPose: 'raiseSalut', turnHead: 0.1, halfPlinth: true });
  elNorthExtra.position.set(-(plinthCoreW * 0.5 - 0.38), 0.66, -2.0);
  elNorthExtra.rotation.y = -Math.PI * 0.5;
  grp.add(elNorthExtra);

  // Rear East (-Z) plinth elephants & roaring corner lions upholding the Garbhagriha terrace
  [-5.6, -2.8, 0, 2.8, 5.6].forEach((fx, i) => {
    if (i === 1 || i === 3) {
      const lion = buildSculptedLion(1.05, mats);
      lion.position.set(fx, 0.66, -15.05);
      lion.rotation.y = Math.PI;
      grp.add(lion);
    } else {
      const el = buildSculptedElephant(1.04, mats, {
        trunkPose: trunkCycle[i % trunkCycle.length],
        turnHead: (i - 2) * 0.06,
        halfPlinth: true,
      });
      el.position.set(fx, 0.66, -15.05);
      el.rotation.y = Math.PI;
      grp.add(el);
    }
  });

  // West front plinth flank elephants on either side of Mukhamandapa stairs
  [-5.5, 5.5].forEach((fx, i) => {
    const el = buildSculptedElephant(1.02, mats, { trunkPose: i === 0 ? 'curlDown' : 'sweepSide', halfPlinth: true });
    el.position.set(fx, 0.66, 7.1);
    grp.add(el);
  });

  // Hero Ravananugraha Cavern Niche carved directly into South Jagati Plinth (+X, Z = -2.0)
  const ravPanel = buildRavananugrahaPanel(mats);
  ravPanel.position.set(plinthCoreW * 0.5 - 0.1, 0.55, -2.0);
  ravPanel.rotation.y = Math.PI * 0.5;
  grp.add(ravPanel);

  // --- B. Mukhamandapa Entrance Porch & Sabhamandapa (Y: PLINTH_TOP_Y -> TEMPLE_ROOF_Y) ---
  // Accessible Pillared Interior: 4×4 = 16 Dravidian pillars inside Sabhamandapa
  const colXs = [-4.6, -1.85, 1.85, 4.6];
  const colZs = [3.8, 0.9, -2.0, -4.9];
  colXs.forEach((px) => {
    colZs.forEach((pz) => {
      addDravidianPillar(grp, px, PLINTH_TOP_Y + 0.14, pz, MANDAPA_H - 0.48, 0.66, mats.arch, 0x8d7e6f);
    });
  });

  // West Mukhamandapa porch columns, carved torana portal arch & doorway Dvarapalas
  [-2.45, 2.45].forEach((px) => {
    addDravidianPillar(grp, px, PLINTH_TOP_Y + 0.14, 6.8, MANDAPA_H - 0.48, 0.64, mats.arch, 0x908070);
  });
  [-1.65, 1.65].forEach((dx) => {
    const dv = buildClassicalDeityFigure(2.25, mats, { pose: 'tribhanga', fourArms: false, hex: 0x9b8b78 });
    dv.position.set(dx, PLINTH_TOP_Y + 0.14, 5.55);
    grp.add(dv);
  });
  addKapotaCornice(grp, 7.6, 2.65, 0.5, 0, TEMPLE_ROOF_Y - 0.36, 6.2, mats, 0x9b8a76);
  addKuduArch(grp, 1.45, 1.25, 0.42, 0, TEMPLE_ROOF_Y + 0.14, 7.45, 0, mats, 0xa2917d);

  // Sabhamandapa coffered transverse roof beams & central carved lotus ceiling medallion
  colZs.forEach((pz) => {
    addCarvedBox(grp, 12.2, 0.34, 0.56, mats.arch, 0, TEMPLE_ROOF_Y - 0.32, pz, 0x867768, 0.12);
  });
  colXs.forEach((px) => {
    addCarvedBox(grp, 0.56, 0.34, 10.6, mats.arch, px, TEMPLE_ROOF_Y - 0.32, -0.55, 0x867768, 0.12);
  });
  addCarvedBox(grp, 13.0, 0.48, 11.4, mats.arch, 0, TEMPLE_ROOF_Y + 0.08, -0.55, 0x88796a, 0.1);
  addKapotaCornice(grp, 14.3, 12.6, 0.4, 0, TEMPLE_ROOF_Y - 0.2, -0.55, mats, 0x9d8c78);
  addCarvedCyl(grp, 1.35, 1.55, 0.22, 12, mats.archWarm, 0, TEMPLE_ROOF_Y - 0.24, -0.55, 0xa08e7a, 0.08);

  // Sabhamandapa Roof Parapet Hara (corner kutas, cardinal salas, kudu gables & central lotus lantern)
  const roofTopY = TEMPLE_ROOF_Y + 0.32;
  addCarvedBox(grp, 4.3, 0.36, 4.3, mats.archWarm, 0, roofTopY + 0.18, -0.55, 0x948371, 0.1);
  addCarvedCyl(grp, 1.35, 1.75, 0.42, 12, mats.archWarm, 0, roofTopY + 0.56, -0.55, 0x9c8b78, 0.09);
  addCarvedCyl(grp, 0.48, 0.92, 0.34, 10, mats.arch, 0, roofTopY + 0.94, -0.55, 0xa2917e, 0.09);
  addKalashaFinial(grp, mats.finial, 0, roofTopY + 1.1, -0.55, 0.72);

  [
    [-5.8, -5.6],
    [5.8, -5.6],
    [-5.8, 4.5],
    [5.8, 4.5],
  ].forEach(([kx, kz]) => {
    addCarvedBox(grp, 1.2, 0.8, 1.2, mats.arch, kx, roofTopY + 0.4, kz, 0x8b7c6d, 0.1);
    addCarvedCyl(grp, 0.16, 0.7, 0.58, 4, mats.archWarm, kx, roofTopY + 1.08, kz, 0x9c8b77, 0.09).rotation.y = Math.PI * 0.25;
    addKalashaFinial(grp, mats.finial, kx, roofTopY + 1.36, kz, 0.46);
  });
  [-5.95, 5.95].forEach((px) => {
    const sign = px < 0 ? -1 : 1;
    addCarvedBox(grp, 0.38, 0.54, 9.2, mats.archWarm, px, roofTopY + 0.27, -0.55, 0x938270, 0.1);
    const sCyl = addCarvedCyl(grp, 0.44, 0.44, 2.45, 10, mats.arch, px, roofTopY + 0.72, -0.55, 0x988775, 0.1);
    sCyl.rotation.x = Math.PI * 0.5;
    [-3.1, -0.55, 2.0].forEach((kz) => {
      addKuduArch(grp, 0.72, 0.72, 0.28, px + sign * 0.2, roofTopY + 0.54, kz, sign * Math.PI * 0.5, mats, 0xa2917d);
    });
  });
  addCarvedBox(grp, 11.2, 0.54, 0.38, mats.archWarm, 0, roofTopY + 0.27, 4.75, 0x938270, 0.1);
  const fSala = addCarvedCyl(grp, 0.44, 0.44, 2.45, 10, mats.arch, 0, roofTopY + 0.72, 4.75, 0x988775, 0.1);
  fSala.rotation.z = Math.PI * 0.5;
  [-3.2, 0, 3.2].forEach((kx) => {
    addKuduArch(grp, 0.72, 0.72, 0.28, kx, roofTopY + 0.54, 4.95, 0, mats, 0xa2917d);
  });

  // Sabhamandapa pierced exterior walls: pilasters, carved stone jali windows, balconies & deity torana niches
  const addSteleFrame = (fx: number, fy: number, fz: number, ry: number, h: number) => {
    const fg = new THREE.Group();
    fg.position.set(fx, fy, fz);
    fg.rotation.y = ry;
    addCarvedBox(fg, 1.5, h + 0.32, 0.18, mats.darkRecess, 0, (h + 0.32) * 0.5, -0.06, 0x4f453b, 0.18);
    [-0.7, 0.7].forEach((px) => {
      addCarvedBox(fg, 0.22, h + 0.32, 0.36, mats.archWarm, px, (h + 0.32) * 0.5, 0.02, 0x958472, 0.1);
    });
    addCarvedBox(fg, 1.78, 0.26, 0.44, mats.archWarm, 0, h + 0.4, 0.06, 0xa08e7a, 0.09);
    addKuduArch(fg, 0.74, 0.68, 0.26, 0, h + 0.52, 0.18, 0, mats, 0xa4937e);
    grp.add(fg);
  };

  // West front flanking bay walls & carved stone jali panels either side of Mukhamandapa opening
  [-4.45, 4.45].forEach((fx) => {
    addCarvedBox(grp, 3.1, MANDAPA_H - 0.3, 0.6, mats.arch, fx, PLINTH_TOP_Y + MANDAPA_H * 0.5, 5.1, 0x8a7b6c, 0.12);
    addCarvedBox(grp, 3.25, 0.42, 0.74, mats.archWarm, fx, PLINTH_TOP_Y + 0.32, 5.1, 0x968573, 0.1);
    addStoneJaliWindow(grp, 1.15, 1.35, fx, PLINTH_TOP_Y + 2.15, 5.42, 0, mats);
    [-1.28, 1.28].forEach((px) => {
      addCarvedBox(grp, 0.28, MANDAPA_H - 0.35, 0.72, mats.archWarm, fx + px, PLINTH_TOP_Y + MANDAPA_H * 0.5, 5.12, 0x988775, 0.09);
    });
  });

  [-1, 1].forEach((side) => {
    const wx = side * 6.2;
    // Front & rear side wall segments flanking the open projecting balcony
    addCarvedBox(grp, 0.65, MANDAPA_H - 0.3, 3.2, mats.arch, wx, PLINTH_TOP_Y + MANDAPA_H * 0.5, 3.4, 0x8a7b6c, 0.12);
    addCarvedBox(grp, 0.65, MANDAPA_H - 0.3, 3.2, mats.arch, wx, PLINTH_TOP_Y + MANDAPA_H * 0.5, -4.4, 0x8a7b6c, 0.12);

    // Wall pilasters dividing side facade bays
    [2.05, 4.75, -3.05, -5.75].forEach((pz) => {
      addCarvedBox(grp, 0.82, MANDAPA_H - 0.32, 0.3, mats.archWarm, wx, PLINTH_TOP_Y + MANDAPA_H * 0.5, pz, 0x988774, 0.1);
    });

    // Side balcony projection (X = ±7.1, Z = -0.55) with sloped kakshasana stone bench parapet & fluted columns
    addCarvedBox(grp, 1.85, 0.86, 3.55, mats.archWarm, side * 6.95, PLINTH_TOP_Y + 0.43, -0.55, 0x948371, 0.1);
    addCarvedBox(grp, 0.28, 0.48, 3.45, mats.arch, side * 7.75, PLINTH_TOP_Y + 0.96, -0.55, 0x9c8b78, 0.08).rotation.z = -side * 0.25;
    [-1.65, 0.55].forEach((bz) => {
      addDravidianPillar(grp, side * 7.48, PLINTH_TOP_Y + 0.86, bz, MANDAPA_H - 1.28, 0.46, mats.arch, 0x928270);
    });
    addKapotaCornice(grp, 2.25, 3.95, 0.38, side * 7.0, TEMPLE_ROOF_Y - 0.28, -0.55, mats, 0x9d8c78);
    addKuduArch(grp, 1.05, 0.95, 0.32, side * 8.02, TEMPLE_ROOF_Y + 0.12, -0.55, side * Math.PI * 0.5, mats, 0xa3927e);

    // Exterior Wall Sculptural Niches (Nataraja on North, Shiva-Parvati on South) + Stone Jali flanking bays
    addSteleFrame(wx + side * 0.36, PLINTH_TOP_Y + 0.48, 3.4, side * Math.PI * 0.5, 2.25);
    const wallSculpt = buildClassicalDeityFigure(2.05, mats, {
      pose: side < 0 ? 'nataraja' : 'tribhanga',
      fourArms: true,
      halo: side < 0,
      hex: 0xa2907c,
    });
    wallSculpt.position.set(wx + side * 0.42, PLINTH_TOP_Y + 0.55, 3.4);
    wallSculpt.rotation.y = side * Math.PI * 0.5;
    grp.add(wallSculpt);

    addSteleFrame(wx + side * 0.36, PLINTH_TOP_Y + 0.48, -4.4, side * Math.PI * 0.5, 2.15);
    const rearDeity = buildClassicalDeityFigure(1.98, mats, { pose: 'tribhanga', fourArms: true, hex: 0x9d8c78 });
    rearDeity.position.set(wx + side * 0.42, PLINTH_TOP_Y + 0.55, -4.4);
    rearDeity.rotation.y = side * Math.PI * 0.5;
    grp.add(rearDeity);

    // Stone Jali window inset on rear wall shoulder facing courtyard
    addStoneJaliWindow(grp, 0.96, 1.22, wx + side * 0.36, PLINTH_TOP_Y + 2.05, -2.55, side * Math.PI * 0.5, mats);

    // Ramayana / Mahabharata narrative frieze along forward Jagati flank wall
    const extFrieze = buildNarrativeFrieze(2.9, 1.18, 2, side < 0 ? 41 : 79, mats);
    extFrieze.position.set(side * (plinthCoreW * 0.5 + 0.14), 1.05, 6.2);
    extFrieze.rotation.y = side * Math.PI * 0.5;
    grp.add(extFrieze);
  });

  // --- C. Antarala Vestibule, Shukanasa Transition & Sanctum Sanctorum (Garbhagriha) ---
  [-3.2, 3.2].forEach((ax) => {
    addCarvedBox(grp, 1.15, MANDAPA_H - 0.15, 2.45, mats.arch, ax, PLINTH_TOP_Y + MANDAPA_H * 0.5, -7.4, 0x877869, 0.12);
    addCarvedBox(grp, 1.32, 0.38, 2.6, mats.archWarm, ax, PLINTH_TOP_Y + 0.3, -7.4, 0x978674, 0.1);
  });
  [-1.98, 1.98].forEach((dx) => {
    const dv = buildClassicalDeityFigure(2.35, mats, { pose: 'tribhanga', fourArms: true, hex: 0x9e8d79 });
    dv.position.set(dx, PLINTH_TOP_Y + 0.14, -7.8);
    grp.add(dv);
  });

  // Garbhagriha outer walls (pilastered exterior bays with devakoshtha recesses on North, South & East rear!)
  [-3.05, 3.05].forEach((gx) => {
    const side = gx < 0 ? -1 : 1;
    addCarvedBox(grp, 1.08, MANDAPA_H - 0.08, 5.85, mats.arch, gx, PLINTH_TOP_Y + MANDAPA_H * 0.5, GARBHA_Z, 0x857667, 0.12);
    addSteleFrame(gx + side * 0.56, PLINTH_TOP_Y + 0.48, GARBHA_Z, side * Math.PI * 0.5, 2.1);
    const gDeity = buildClassicalDeityFigure(1.9, mats, { pose: 'standing', fourArms: true, hex: 0x9d8c78 });
    gDeity.position.set(gx + side * 0.62, PLINTH_TOP_Y + 0.55, GARBHA_Z);
    gDeity.rotation.y = side * Math.PI * 0.5;
    grp.add(gDeity);
  });
  addCarvedBox(grp, 7.2, MANDAPA_H - 0.08, 1.12, mats.arch, 0, PLINTH_TOP_Y + MANDAPA_H * 0.5, -14.25, 0x837465, 0.12);
  addSteleFrame(0, PLINTH_TOP_Y + 0.48, -14.84, Math.PI, 2.15);
  const eastDeity = buildClassicalDeityFigure(1.95, mats, { pose: 'standing', fourArms: true, hex: 0x9d8c78 });
  eastDeity.position.set(0, PLINTH_TOP_Y + 0.55, -14.9);
  eastDeity.rotation.y = Math.PI;
  grp.add(eastDeity);

  // Roof slab + kapota over Antarala & Garbhagriha + Shukanasa front gable linking Sabhamandapa to Vimana!
  addCarvedBox(grp, 7.6, 0.55, 7.9, mats.arch, 0, TEMPLE_ROOF_Y + 0.12, -10.9, 0x8a7b6c, 0.12);
  addKapotaCornice(grp, 8.45, 8.75, 0.42, 0, TEMPLE_ROOF_Y - 0.18, -10.9, mats, 0x9c8b78);
  // Shukanasa antarala projection stepping cleanly between Sabhamandapa roof & Vimana Tala 1 (with pilasters & niche!)
  addCarvedBox(grp, 4.15, 2.25, 2.45, mats.arch, 0, TEMPLE_ROOF_Y + 1.5, -7.25, 0x8b7c6d, 0.12);
  addCarvedBox(grp, 4.35, 0.36, 2.65, mats.archWarm, 0, TEMPLE_ROOF_Y + 0.54, -7.25, 0x978674, 0.1);
  [-1.92, 1.92].forEach((px) => {
    addCarvedBox(grp, 0.26, 2.2, 2.62, mats.archWarm, px, TEMPLE_ROOF_Y + 1.5, -7.25, 0x998875, 0.1);
  });
  addCarvedBox(grp, 1.45, 1.48, 0.2, mats.darkRecess, 0, TEMPLE_ROOF_Y + 1.52, -5.98, 0x4f453b, 0.16);
  const shukDeity = buildClassicalDeityFigure(1.32, mats, { pose: 'nataraja', fourArms: true, halo: true, hex: 0xa2917d });
  shukDeity.position.set(0, TEMPLE_ROOF_Y + 0.88, -5.9);
  grp.add(shukDeity);
  addKapotaCornice(grp, 4.55, 2.78, 0.34, 0, TEMPLE_ROOF_Y + 2.6, -7.25, mats, 0x9d8c79);
  const shukBarrel = addBasaltPart(
    grp,
    new THREE.CylinderGeometry(0.95, 1.05, 2.35, 10, 1, false, 0, Math.PI),
    mats.archWarm,
    0,
    TEMPLE_ROOF_Y + 2.95,
    -7.25,
    0x9a8976
  );
  shukBarrel.rotation.x = Math.PI * 0.5;
  addKuduArch(grp, 1.45, 1.35, 0.45, 0, TEMPLE_ROOF_Y + 2.95, -6.05, 0, mats, 0xa5937e);

  // Sacred Dark Polished Basalt Shiva Lingam on Yoni-Pitha Pedestal inside Garbhagriha
  const lingamGrp = new THREE.Group();
  lingamGrp.position.set(0, PLINTH_TOP_Y + 0.14, GARBHA_Z - 0.15);
  grp.add(lingamGrp);
  addBasaltPart(lingamGrp, new THREE.BoxGeometry(1.85, 0.44, 1.85), mats.lingam, 0, 0.22, 0, 0x332e2a);
  addBasaltPart(lingamGrp, new THREE.CylinderGeometry(0.72, 0.82, 0.4, 12), mats.lingam, 0, 0.62, 0, 0x302b27);
  addBasaltPart(lingamGrp, new THREE.BoxGeometry(0.95, 0.2, 0.34), mats.lingam, -0.78, 0.62, 0, 0x302b27);
  addBasaltPart(lingamGrp, new THREE.CylinderGeometry(0.3, 0.32, 0.94, 14), mats.lingam, 0, 1.16, 0, 0x26221e);
  addBasaltPart(lingamGrp, new THREE.SphereGeometry(0.3, 12, 8), mats.lingam, 0, 1.62, 0, 0x26221e);

  // --- D. Five Subsidiary Panchayatana Perimeter Shrines on Rear Pradakshina Terrace ---
  const subShrinePositions: [number, number][] = [
    [-5.8, -9.2],
    [5.8, -9.2],
    [-5.8, -14.2],
    [5.8, -14.2],
    [0.0, -15.45],
  ];
  subShrinePositions.forEach(([sx, sz]) => {
    const sg = new THREE.Group();
    sg.position.set(sx, PLINTH_TOP_Y + 0.14, sz);
    addCarvedBox(sg, 1.75, 1.48, 1.75, mats.arch, 0, 0.74, 0, 0x8b7c6d, 0.12);
    addKapotaCornice(sg, 2.02, 2.02, 0.26, 0, 1.48, 0, mats, 0x9c8b78);
    addCarvedBox(sg, 1.24, 0.72, 1.24, mats.arch, 0, 2.1, 0, 0x8e7f6f, 0.11);
    addCarvedCyl(sg, 0.44, 0.68, 0.7, 8, mats.archWarm, 0, 2.8, 0, 0x9d8c78, 0.09);
    addKalashaFinial(sg, mats.finial, 0, 3.16, 0, 0.45);
    grp.add(sg);
  });

  // --- E. Authentic Dravidian Tritala Vimana (Y: TEMPLE_ROOF_Y + 0.36 -> 22.8) ---
  // Moulded Adhishthana terrace podium beneath Vimana Tala 1
  let vy = TEMPLE_ROOF_Y + 0.36;
  addCarvedBox(grp, 8.2, 0.36, 8.2, mats.arch, 0, vy + 0.18, GARBHA_Z, 0x837465, 0.12);
  addCarvedBox(grp, 7.8, 0.28, 7.8, mats.archWarm, 0, vy + 0.5, GARBHA_Z, 0x988774, 0.1);
  vy += 0.64;

  const buildDravidianVimanaTala = (
    baseY: number,
    width: number,
    height: number,
    talaIndex: number
  ) => {
    const tg = new THREE.Group();
    tg.position.set(0, baseY, GARBHA_Z);

    // Recessed core storey with wall pilasters (kudyastambhas) + carved corner & cardinal bays
    addCarvedBox(tg, width * 0.88, height, width * 0.88, mats.arch, 0, height * 0.5, 0, 0x897a6b, 0.12);

    // Four cardinal projecting Bhadra bays (creating authentic staggered Dravidian wall silhouette!)
    const bhadraW = width * 0.38;
    const bhadraProj = width * 0.96;
    addCarvedBox(tg, bhadraW, height, bhadraProj, mats.archWarm, 0, height * 0.5, 0, 0x948371, 0.1);
    addCarvedBox(tg, bhadraProj, height, bhadraW, mats.archWarm, 0, height * 0.5, 0, 0x948371, 0.1);

    // Wall pilasters & cardinal Devakoshtha relief niches holding miniature sculpted deities
    const wallHalf = width * 0.44;
    const nicheHalf = bhadraProj * 0.5 + 0.02;
    [
      [0, nicheHalf, 0],
      [0, -nicheHalf, Math.PI],
      [-nicheHalf, 0, -Math.PI / 2],
      [nicheHalf, 0, Math.PI / 2],
    ].forEach(([nx, nz, ry]) => {
      const ng = new THREE.Group();
      ng.position.set(nx, 0, nz);
      ng.rotation.y = ry;
      addCarvedBox(ng, bhadraW * 0.52, height * 0.62, 0.14, mats.darkRecess, 0, height * 0.42, -0.02, 0x52483e, 0.16);
      [-bhadraW * 0.34, bhadraW * 0.34].forEach((px) => {
        addCarvedBox(ng, width * 0.055, height * 0.88, 0.18, mats.archWarm, px, height * 0.46, 0.05, 0x9d8c78, 0.09);
      });
      if (talaIndex <= 2) {
        const miniDeity = buildClassicalDeityFigure(height * 0.52, mats, { pose: 'standing', fourArms: false, hex: 0xa2917d });
        miniDeity.position.set(0, height * 0.14, 0.06);
        miniDeity.scale.set(0.72, 1.0, 0.55);
        ng.add(miniDeity);
      }
      tg.add(ng);
    });

    // Flanking recessed intermediate corner pilasters (karna & harantara bays)
    [-wallHalf * 0.82, wallHalf * 0.82].forEach((px) => {
      [-wallHalf * 0.82, wallHalf * 0.82].forEach((pz) => {
        addCarvedBox(tg, width * 0.08, height * 0.92, width * 0.08, mats.archWarm, px, height * 0.46, pz, 0x9a8975, 0.1);
      });
    });

    // Overhanging Kapota eave molding studded with Kudu gables around upper rim of this tala
    addKapotaCornice(tg, width + 0.62, width + 0.62, 0.36, 0, height - 0.12, 0, mats, 0x9e8d79);
    const eaveFace = (width + 0.62) * 0.5 + 0.04;
    const kuduSpan = width * 0.34;
    [
      [0, eaveFace, 0],
      [0, -eaveFace, Math.PI],
      [-eaveFace, 0, -Math.PI / 2],
      [eaveFace, 0, Math.PI / 2],
    ].forEach(([ex, ez, ry]) => {
      [-kuduSpan, 0, kuduSpan].forEach((lat) => {
        const isZFace = Math.abs(Math.sin(ry)) < 0.5;
        addKuduArch(
          tg,
          Math.max(0.42, width * 0.12),
          Math.max(0.42, height * 0.24),
          0.22,
          ex + (isZFace ? lat : 0),
          height + 0.08,
          ez + (isZFace ? 0 : lat),
          ry,
          mats,
          0xa4937e
        );
      });
    });

    // Authentic Hara roof-parapet ring atop the Kapota: Corner Kutas + Cardinal Salas + Intermediate Panjaras!
    const haraY = height + 0.24;
    const kOff = width * 0.46;
    const kSize = Math.max(0.82, width * 0.21);
    const kH = height * 0.46;
    [
      [-kOff, -kOff],
      [kOff, -kOff],
      [-kOff, kOff],
      [kOff, kOff],
    ].forEach(([kx, kz]) => {
      addCarvedBox(tg, kSize, kH * 0.52, kSize, mats.arch, kx, haraY + kH * 0.26, kz, 0x8e7e6e, 0.1);
      addKapotaCornice(tg, kSize * 1.18, kSize * 1.18, kH * 0.18, kx, haraY + kH * 0.5, kz, mats, 0x9e8d79);
      // Curved 4-sided Kuta bell cupola
      addCarvedCyl(tg, 0.14, kSize * 0.58, kH * 0.42, 4, mats.archWarm, kx, haraY + kH * 0.84, kz, 0xa2917d, 0.09).rotation.y =
        Math.PI * 0.25;
      addKalashaFinial(tg, mats.finial, kx, haraY + kH * 1.04, kz, Math.max(0.28, width * 0.06));
    });

    // Cardinal barrel-vaulted Sala shrines centered between corner Kutas
    const salaW = Math.max(1.25, width * 0.36);
    const salaD = Math.max(0.68, width * 0.17);
    const salaH = height * 0.42;
    [
      [0, kOff, 0],
      [0, -kOff, Math.PI],
      [-kOff, 0, -Math.PI / 2],
      [kOff, 0, Math.PI / 2],
    ].forEach(([sx, sz, ry]) => {
      const sg = new THREE.Group();
      sg.position.set(sx, haraY, sz);
      sg.rotation.y = ry;
      addCarvedBox(sg, salaW, salaH * 0.54, salaD, mats.arch, 0, salaH * 0.27, 0, 0x918170, 0.1);
      addKapotaCornice(sg, salaW * 1.12, salaD * 1.24, salaH * 0.18, 0, salaH * 0.52, 0, mats, 0x9e8d79);
      const barrel = addBasaltPart(
        sg,
        new THREE.CylinderGeometry(salaD * 0.52, salaD * 0.68, salaW * 1.02, 8, 1, false, 0, Math.PI),
        mats.archWarm,
        0,
        salaH * 0.72,
        0,
        0xa2917d
      );
      barrel.rotation.z = Math.PI / 2;
      addKuduArch(sg, salaD * 0.9, salaH * 0.55, 0.24, 0, salaH * 0.68, salaD * 0.52, 0, mats, 0xa89681);
      [-salaW * 0.3, 0, salaW * 0.3].forEach((fx) => {
        addKalashaFinial(sg, mats.finial, fx, salaH * 1.08, 0, Math.max(0.22, width * 0.048));
      });
      tg.add(sg);
    });

    grp.add(tg);
  };

  // Three historically proportioned Talas forming Kailasa's stately tapering profile
  buildDravidianVimanaTala(vy, 7.35, 2.55, 1);
  vy += 2.8;
  buildDravidianVimanaTala(vy, 5.45, 2.15, 2);
  vy += 2.4;
  buildDravidianVimanaTala(vy, 3.85, 1.75, 3);
  vy += 2.02;

  // Recessed Octagonal Griva (neck) with pilasters + Four Signature Corner Nandi Bulls on Tala 3 Shoulder!
  addCarvedBox(grp, 3.35, 0.28, 3.35, mats.archWarm, 0, vy + 0.14, GARBHA_Z, 0x988775, 0.1);
  addCarvedCyl(grp, 1.24, 1.38, 1.12, 8, mats.arch, 0, vy + 0.84, GARBHA_Z, 0x8b7c6d, 0.11);
  addCarvedCyl(grp, 1.46, 1.3, 0.26, 8, mats.archWarm, 0, vy + 1.42, GARBHA_Z, 0x9c8b78, 0.09);

  // 4 Miniature Reclining Corner Nandis guarding the four diagonal corners of the Griva terrace
  [
    [-1.42, -1.42, -Math.PI * 0.75],
    [1.42, -1.42, Math.PI * 0.75],
    [-1.42, 1.42, -Math.PI * 0.25],
    [1.42, 1.42, Math.PI * 0.25],
  ].forEach(([nx, nz, ry]) => {
    const gNandi = new THREE.Group();
    gNandi.position.set(nx, vy + 0.28, GARBHA_Z + nz);
    gNandi.rotation.y = ry;
    addBasaltPart(gNandi, new THREE.BoxGeometry(0.42, 0.34, 0.64), mats.sculpt, 0, 0.17, 0, 0x9a8976);
    addBasaltPart(gNandi, new THREE.SphereGeometry(0.19, 7, 6), mats.sculpt, 0, 0.38, 0.16, 0x9e8d7a);
    addBasaltPart(gNandi, new THREE.SphereGeometry(0.15, 7, 6), mats.sculpt, 0, 0.44, 0.36, 0xa2917d);
    grp.add(gNandi);
  });

  vy += 1.54;

  // Sculpted Octagonal Bell-Ribbed Vesara-Dravidian Shikhara Cupola + 4 Projecting Maha-Nasika Gables
  const shikhPts = [
    new THREE.Vector2(1.52, 0.0),
    new THREE.Vector2(1.98, 0.22),
    new THREE.Vector2(1.9, 0.62),
    new THREE.Vector2(1.66, 1.15),
    new THREE.Vector2(1.18, 1.72),
    new THREE.Vector2(0.62, 2.18),
    new THREE.Vector2(0.32, 2.42),
  ];
  const shikhara = addBasaltPart(grp, new THREE.LatheGeometry(shikhPts, 8), mats.archWarm, 0, vy, GARBHA_Z, 0xa08e7a);
  shikhara.rotation.y = Math.PI / 8;

  // 8 corner stone rib bands ascending the Shikhara flanks
  for (let r = 0; r < 8; r++) {
    const ang = (r / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = addCarvedBox(
      grp,
      0.16,
      2.05,
      0.16,
      mats.arch,
      Math.sin(ang) * 1.24,
      vy + 1.18,
      GARBHA_Z + Math.cos(ang) * 1.24,
      0x948371,
      0.08
    );
    rib.rotation.y = ang;
    rib.rotation.x = 0.48;
  }

  // Four Monumental Maha-Nasika (Kudu) Arched Gables recessed cleanly into cardinal Shikhara faces!
  [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5].forEach((ang) => {
    addKuduArch(
      grp,
      1.08,
      1.24,
      0.56,
      Math.sin(ang) * 1.46,
      vy + 0.52,
      GARBHA_Z + Math.cos(ang) * 1.46,
      ang,
      mats,
      0xa79580
    );
  });

  vy += 2.42;
  // Mahapadma fluted lotus seat & monumental carved Kalasha urn spire finial
  addCarvedCyl(grp, 0.42, 0.68, 0.34, 12, mats.archWarm, 0, vy + 0.17, GARBHA_Z, 0xa6947f, 0.08);
  const kalashaPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.38, 0.05),
    new THREE.Vector2(0.22, 0.24),
    new THREE.Vector2(0.36, 0.54),
    new THREE.Vector2(0.16, 0.86),
    new THREE.Vector2(0.07, 1.22),
    new THREE.Vector2(0.015, 1.46),
  ];
  addBasaltPart(grp, new THREE.LatheGeometry(kalashaPts, 10), mats.finial, 0, vy + 0.34, GARBHA_Z, 0xaa9574);

  return grp;
}

// ---------- 5. Cloister Galleries, River Goddesses & Upper Rock-Cut Lankeshvara ----------
function buildCloistersAndLankeshvara(mats: ElloraMats): THREE.Group {
  const grp = new THREE.Group();
  grp.name = 'ellora-cloisters-lankeshvara';

  const buildArcade = (
    pStart: number,
    pEnd: number,
    step: number,
    wallOffset: number,
    axis: 'x' | 'z',
    floorY: number,
    height: number,
    depth: number,
    friezeSeed: number
  ) => {
    const span = Math.abs(pEnd - pStart);
    const mid = (pStart + pEnd) * 0.5;
    const isZRun = axis === 'z';
    const dirSign = wallOffset < 0 ? 1 : -1;

    if (isZRun) {
      addCarvedBox(grp, 0.6, height, span, mats.darkRecess, wallOffset - dirSign * depth, floorY + height * 0.5, mid, 0x4b4238, 0.18);
      addCarvedBox(grp, depth + 0.6, 0.44, span, mats.arch, wallOffset - dirSign * (depth * 0.5), floorY + height + 0.22, mid, 0x857668, 0.12);
      addCarvedBox(grp, depth + 0.45, 0.42, span, mats.paving, wallOffset - dirSign * (depth * 0.5), floorY + 0.21, mid, 0x8e7f70, 0.08);
    } else {
      addCarvedBox(grp, span, height, 0.6, mats.darkRecess, mid, floorY + height * 0.5, wallOffset - dirSign * depth, 0x4b4238, 0.18);
      addCarvedBox(grp, span, 0.44, depth + 0.6, mats.arch, mid, floorY + height + 0.22, wallOffset - dirSign * (depth * 0.5), 0x857668, 0.12);
      addCarvedBox(grp, span, 0.42, depth + 0.45, mats.paving, mid, floorY + 0.21, wallOffset - dirSign * (depth * 0.5), 0x8e7f70, 0.08);
    }

    for (let pos = pStart + 1.0; pos <= pEnd - 0.9; pos += step) {
      const px = isZRun ? wallOffset : pos;
      const pz = isZRun ? pos : wallOffset;
      addDravidianPillar(grp, px, floorY + 0.42, pz, height - 0.42, 0.54, mats.arch, 0x8c7d6e);
    }

    const nBays = Math.max(2, Math.floor(span / 6.2));
    for (let b = 0; b < nBays; b++) {
      const bp = pStart + 2.8 + (b / Math.max(1, nBays - 1)) * (span - 5.6);
      const frieze = buildNarrativeFrieze(3.4, 2.2, 2, friezeSeed + b * 17, mats);
      if (isZRun) {
        frieze.position.set(wallOffset - dirSign * (depth - 0.45), floorY + 0.72, bp);
        frieze.rotation.y = dirSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      } else {
        frieze.position.set(bp, floorY + 0.72, wallOffset - dirSign * (depth - 0.45));
        frieze.rotation.y = dirSign > 0 ? 0 : Math.PI;
      }
      grp.add(frieze);
    }
  };

  // East Rear Cloister Arcade (Z = -17.4, facing +Z courtyard)
  buildArcade(-12.2, 12.2, 2.45, -17.4, 'x', COURT_Y, 4.05, 2.2, 101);
  // North Ground Cloister Arcade (X = -11.9, facing +X courtyard)
  buildArcade(-16.2, 14.5, 2.75, -11.9, 'z', COURT_Y, 4.05, 2.1, 202);
  // South Ground Cloister Arcade (X = +11.9, facing -X courtyard)
  buildArcade(-16.2, 14.5, 2.75, 11.9, 'z', COURT_Y, 4.05, 2.1, 303);

  // --- River Goddesses Shrine (Ganga, Yamuna, Saraswati) carved into North-West rock shoulder ---
  const riverShrine = new THREE.Group();
  riverShrine.position.set(-12.2, COURT_Y + 0.35, 15.8);
  riverShrine.rotation.y = Math.PI * 0.5;
  addCarvedBox(riverShrine, 4.4, 3.6, 1.8, mats.darkRecess, 0, 1.8, -0.8, 0x4f453b, 0.16);
  addKapotaCornice(riverShrine, 4.85, 2.15, 0.4, 0, 3.55, -0.65, mats, 0x998875);
  [-1.95, 1.95].forEach((px) => addDravidianPillar(riverShrine, px, 0, 0.1, 3.55, 0.5, mats.arch, 0x8f8070));
  [-1.15, 0, 1.15].forEach((gx) => {
    // River Goddess vahana plinth (makara / kurma / lotus pedestal) beneath each goddess
    addCarvedBox(riverShrine, 0.72, 0.32, 0.58, mats.archWarm, gx, 0.16, -0.35, 0x968572, 0.1);
    const goddess = buildClassicalDeityFigure(2.1, mats, { pose: 'tribhanga', fourArms: false, hex: 0xa2917d });
    goddess.position.set(gx, 0.32, -0.35);
    riverShrine.add(goddess);
  });
  grp.add(riverShrine);

  // --- Upper Rock-Cut Lankeshvara Cave Hall (excavated deeply into North Cliff, anchored cleanly) ---
  const lank = new THREE.Group();
  lank.name = 'ellora-lankeshvara-hall';
  lank.position.set(-12.5, LANKESHVARA_FLOOR_Y, -0.6);

  // Rock-cut cliff podium & sculpted natural stone flanking piers anchoring Lankeshvara into North cliff
  addCarvedBox(lank, 2.8, 2.35, 16.4, mats.arch, -1.5, -1.18, 0, 0x7e7063, 0.14);
  [-8.2, 7.0].forEach((jz) => {
    addCarvedBox(lank, 3.2, 4.9, 1.15, mats.cliff, -1.35, 2.3, jz, 0x7c6f63, 0.14);
  });

  // Deep rock-cut upper gallery recess, floor slab, organically sloped basalt cliff brow & vedika parapet
  addCarvedBox(lank, 2.2, 4.5, 15.8, mats.darkRecess, -2.85, 2.25, 0, 0x453d34, 0.18);
  addCarvedBox(lank, 3.6, 0.44, 16.2, mats.paving, -1.1, -0.22, 0, 0x8f8070, 0.1);
  // Continuous carved upper architrave beam & sloped rock-cut escarpment brow sealing Lankeshvara to North cliff
  addCarvedBox(lank, 1.4, 0.55, 15.6, mats.arch, -0.15, 4.32, 0, 0x7e7063, 0.12);
  {
    const mb = new SmoothMeshBuilder();
    const xSteps = 6;
    const zSteps = 16;
    const cMain = new THREE.Color(0x665d54);
    const cLedge = new THREE.Color(0x4b443d);
    const tmp = new THREE.Color();
    const browGrid: number[][] = [];
    for (let rz = 0; rz <= zSteps; rz++) {
      const tz = rz / zSteps;
      const lz = -7.65 + tz * 15.3;
      const wz = -0.6 + lz;
      const row: number[] = [];
      for (let cx = 0; cx <= xSteps; cx++) {
        const tx = cx / xSteps;
        const lx = -3.85 + tx * 3.55; // inner cave back (-3.85) to outer eave lip (-0.30)
        const wx = -12.5 + lx;
        const cliffTarget = Math.max(4.55, hillsideHeight(Math.min(wx, -14.8), wz) - LANKESHVARA_FLOOR_Y - 0.08);
        const rimTarget = 4.52 + (1 - tx) * 1.1;
        const n = fbm3(wx * 0.32 + 1.4, 2.2, wz * 0.32 - 1.1, 2);
        const ly = rimTarget * tx + Math.min(cliffTarget, rimTarget + 2.15) * (1 - tx) + n * 0.11;
        tmp.copy(cMain);
        if (tx < 0.45) tmp.lerp(cLedge, 0.38);
        tmp.multiplyScalar(0.92 + n * 0.12);
        row.push(mb.addVertex(new THREE.Vector3(lx, ly, lz), tmp, tx * 1.4, tz * 3.2));
      }
      browGrid.push(row);
    }
    for (let rz = 0; rz < zSteps; rz++) {
      for (let cx = 0; cx < xSteps; cx++) {
        mb.pushQuad(browGrid[rz][cx], browGrid[rz + 1][cx], browGrid[rz + 1][cx + 1], browGrid[rz][cx + 1]);
      }
    }
    const browMesh = new THREE.Mesh(mb.build(), mats.cliff);
    browMesh.castShadow = true;
    browMesh.receiveShadow = true;
    browMesh.userData.skipAutoUV = true;
    lank.add(browMesh);
  }
  // Carved front parapet balustrade overlooking courtyard with vedika panel pilasters
  addCarvedBox(lank, 0.42, 1.08, 15.4, mats.archWarm, 0.35, 0.54, 0, 0x978673, 0.12);
  for (let lz = -6.6; lz <= 6.6; lz += 2.64) {
    addDravidianPillar(lank, 0.28, 1.08, lz, 3.1, 0.62, mats.arch, 0x908070);
  }
  const lankDeity = buildClassicalDeityFigure(2.4, mats, { pose: 'nataraja', fourArms: true, halo: true, hex: 0xa3927e });
  lankDeity.position.set(-1.55, 0.12, 0);
  lankDeity.rotation.y = Math.PI * 0.5;
  lank.add(lankDeity);

  grp.add(lank);

  return grp;
}

// ---------- Main Exported Builders ----------
export function buildElloraMonument(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'ellora-caves-kailasa';
  const mats = createElloraMats();

  root.add(buildBasaltEscarpment(mats));
  root.add(buildForecourtAndGopuram(mats));
  root.add(buildMainKailasaTemple(mats));
  root.add(buildCloistersAndLankeshvara(mats));

  return batchGroupMeshesByMaterial(root, 'ellora-caves-kailasa');
}

export async function buildElloraMonumentAsync(
  onProgress?: (detail: string) => void,
  isCancelled?: () => boolean
): Promise<THREE.Group | null> {
  const root = new THREE.Group();
  root.name = 'ellora-caves-kailasa';
  const mats = createElloraMats();

  onProgress?.('Excavating Charanandri basalt escarpment & courtyard trench...');
  root.add(buildBasaltEscarpment(mats));
  await yieldToMain();
  if (isCancelled?.()) return null;

  onProgress?.('Carving West Gopuram, Dhvajastambha pillars & Nandi Mandapa...');
  root.add(buildForecourtAndGopuram(mats));
  await yieldToMain();
  if (isCancelled?.()) return null;

  onProgress?.('Sculpting elephant plinth, Sabhamandapa, Garbhagriha & Dravidian Vimana...');
  root.add(buildMainKailasaTemple(mats));
  await yieldToMain();
  if (isCancelled?.()) return null;

  onProgress?.('Excavating rock-cut cloisters, Lankeshvara & epic reliefs...');
  root.add(buildCloistersAndLankeshvara(mats));
  await yieldToMain();
  if (isCancelled?.()) return null;

  onProgress?.('Optimizing basalt geometry batches...');
  return batchGroupMeshesByMaterial(root, 'ellora-caves-kailasa');
}
