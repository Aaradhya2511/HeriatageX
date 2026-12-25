import * as THREE from 'three';
import { makeMat } from './helpers.ts';

/**
 * Historically informed, modular 3D architectural & landscape reconstruction
 * of the UNESCO World Heritage Ajanta Caves complex (Maharashtra, India).
 *
 * Second-Pass Realism & Architectural Refinement:
 * - Smooth-normal welded basalt massif with dramatic irregular rock spurs,
 *   excavated overhangs, natural talus headlands (no vertical diorama cutaway,
 *   no repeating horizontal stripes).
 * - Coherent 3D world-space weathering & crevice ambient occlusion darkening
 *   around every carved cave opening so caves read as excavated INTO solid rock.
 * - Distinct, deeply recessed cave facades:
 *   Cave 1 (wing-chapels, bracketed 4-pillar veranda, ornate doorway, 20-pillar hall,
 *   monk cells, murals, Dharmachakrapravartana Buddha shrine),
 *   Cave 2 (raised plinth, chunky lotus-bracket columns, side chapels, attendant Bodhisattvas),
 *   Cave 16 (wide approach stair court, heavy brow, grand octagonal colonnade,
 *   pralambapadasana Buddha),
 *   Cave 26 (sunken forecourt, two-tier carved facade, arched gavaksha niches,
 *   monumental horseshoe sun-window with radial stone ribs, vaulted ribbed apsidal hall,
 *   colossal stupa with arched seated Buddha relief, reclining Mahaparinirvana Buddha).
 * - Organic contoured Waghora River gorge with natural irregular perimeter ridges,
 *   sinuous variable-width river channel, rocky rapids/islands, pebble banks, and
 *   multi-species non-spherical Deccan flora (spreading Ficus, tall Teak/Neem, scrub bushes).
 * - Preserves asset ID ('ajanta-caves'), buildAjantaMonument(), presets, interior lights,
 *   and Solid/Wireframe/Massing material snapshot compatibility.
 */

export interface AjantaLightSpec {
  position: [number, number, number];
  color: number;
  intensity: number;
  distance: number;
}

export interface AjantaPresetSpec {
  position: [number, number, number];
  target: [number, number, number];
}

// ---------- Parametric Horseshoe Geometry (Single Source of Truth) ----------
const GORGE_CENTER_Z = 2.8;
const RX = 16.8;
const RZ = 11.6;
const CLIFF_BASE_Y = 0.7;
const MASSIF_DEPTH = 17.5;

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Deterministic smooth 3D value noise for organic rock contours & weathering (zero zebra banding). */
function hash3(ix: number, iy: number, iz: number): number {
  let n = (ix * 374761393 + iy * 668265263 + iz * 2147483647) | 0;
  n = (n ^ (n >> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = smoothstep(x - ix), fy = smoothstep(y - iy), fz = smoothstep(z - iz);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c000 = hash3(ix, iy, iz), c100 = hash3(ix + 1, iy, iz);
  const c010 = hash3(ix, iy + 1, iz), c110 = hash3(ix + 1, iy + 1, iz);
  const c001 = hash3(ix, iy, iz + 1), c101 = hash3(ix + 1, iy, iz + 1);
  const c011 = hash3(ix, iy + 1, iz + 1), c111 = hash3(ix + 1, iy + 1, iz + 1);
  return l(
    l(l(c000, c100, fx), l(c010, c110, fx), fy),
    l(l(c001, c101, fx), l(c011, c111, fx), fy),
    fz
  ) * 2 - 1;
}

function fbm3(x: number, y: number, z: number, octaves = 3): number {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise3(x * freq, y * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.07;
  }
  return sum / norm;
}

/** Parametric angle along horseshoe: u=0 East (+X), u=0.5 North (-Z), u=1 West (-X). */
function horseshoeAngle(u: number): number {
  return Math.PI * (0.02 + u * 0.96);
}

interface CliffFrame {
  pos: THREE.Vector3; // base point along natural cliff contour (y=0)
  outDir: THREE.Vector3; // horizontal vector pointing INTO rock massif
  inDir: THREE.Vector3; // horizontal vector pointing INTO valley / river
  tanDir: THREE.Vector3; // tangent along increasing u (East -> West)
  yaw: number; // rotation.y so local +Z points along inDir
}

function cliffPointXZ(u: number): { x: number; z: number } {
  const th = horseshoeAngle(u);
  // Organic asymmetric U-bend echoing the real Waghora horseshoe gorge (not a uniform ellipse!)
  const majorBend = Math.sin(u * Math.PI * 2.15 + 0.45) * 1.35 + Math.cos(u * Math.PI * 3.2 - 0.5) * 0.72;
  const spur =
    Math.exp(-Math.pow((u - 0.255) / 0.045, 2)) * -0.55 + // rock spur between Cave 2 & 3
    Math.exp(-Math.pow((u - 0.452) / 0.032, 2)) * -0.45 + // outcrop before Hinayana chaityas
    Math.exp(-Math.pow((u - 0.588) / 0.035, 2)) * -0.5 +  // massif buttress east of Cave 16
    Math.exp(-Math.pow((u - 0.822) / 0.032, 2)) * -0.62;  // dramatic shoulder framing Cave 26
  const rx = RX + majorBend + spur;
  const northBulge = Math.exp(-Math.pow((u - 0.56) / 0.16, 2)) * 1.1;
  const rz = RZ + majorBend * 0.58 + spur * 0.8 + northBulge;
  // Slight organic westward curve near Cave 26-29
  const westHook = u > 0.78 ? Math.pow((u - 0.78) / 0.22, 1.6) * 1.6 : 0;
  const x = Math.cos(th) * rx - westHook * 0.4;
  const z = -Math.sin(th) * rz + GORGE_CENTER_Z + westHook * 0.9;
  return { x, z };
}

function sampleCliffFrame(u: number): CliffFrame {
  const p = cliffPointXZ(u);
  const pPrev = cliffPointXZ(Math.max(0, u - 0.002));
  const pNext = cliffPointXZ(Math.min(1, u + 0.002));
  const tanDir = new THREE.Vector3(pNext.x - pPrev.x, 0, pNext.z - pPrev.z).normalize();
  const outDir = new THREE.Vector3().crossVectors(tanDir, new THREE.Vector3(0, 1, 0)).normalize();
  const inDir = outDir.clone().negate();
  const yaw = Math.atan2(inDir.x, inDir.z);
  return { pos: new THREE.Vector3(p.x, 0, p.z), outDir, inDir, tanDir, yaw };
}

/** Asymmetric volcanic ridge rim elevation tapering organically into east & west canyon headlands. */
function cliffRimHeight(u: number): number {
  const env = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
  // Keep shoulders high enough around Cave 1 (u=0.09) and Cave 26 (u=0.92) to fully enclose rock-cut vaults!
  const core = 4.6 + Math.pow(Math.max(0, env), 0.36) * 7.6;
  const crownVar =
    fbm3(u * 7.2, 0.7, 1.3, 3) * 2.1 +
    Math.sin(u * 13.5 + 0.4) * 0.65;
  const northPeak = Math.exp(-Math.pow((u - 0.52) / 0.24, 2)) * 1.45;
  const flankDrop = u < 0.04 ? (1 - u / 0.04) * 2.4 : u > 0.96 ? ((u - 0.96) / 0.04) * 2.4 : 0;
  return Math.max(2.9, core + crownVar + northPeak - flankDrop);
}

/** Truly sinuous S-curving Waghora River centerline Z as a function of X. */
function riverCenterZ(x: number): number {
  return 6.6 + Math.sin(x * 0.14 + 0.4) * 2.15 + Math.cos(x * 0.24 - 0.7) * 0.75 - Math.sin(x * 0.06) * 1.1;
}

function riverHalfWidth(x: number): number {
  return 1.95 + Math.sin(x * 0.22 + 0.8) * 0.55 + Math.cos(x * 0.41) * 0.28;
}

/** Organic undulating gorge terrain elevation with carved riverbed, rocky banks & naturally tapered margins. */
function valleyHeight(x: number, z: number): number {
  const rcZ = riverCenterZ(x);
  const distRiver = Math.abs(z - rcZ);
  const rw = riverHalfWidth(x);
  let h: number;
  if (distRiver < rw) {
    const t = distRiver / rw;
    const bedRipple = fbm3(x * 0.35, 0.2, z * 0.35, 2) * 0.08;
    h = Math.max(0.05, 0.08 + t * t * 0.44 + bedRipple);
  } else {
    const bankT = Math.min(1, (distRiver - rw) / 5.2);
    h = 0.52 + Math.pow(bankT, 0.8) * 0.9;
    // Natural multi-octave rocky terrain undulation (eliminates flat tabletop feel!)
    h += fbm3(x * 0.16 + 2.1, 0.4, z * 0.16 - 1.3, 3) * 0.58;
    // Gently terraced lower boulder bench rising toward cliff base
    if (z < rcZ - rw) {
      const distFromBank = (rcZ - rw) - z;
      h += Math.min(0.84, Math.max(0, distFromBank - 1.8) * 0.075);
    }
    // Opposite southern forested bank rising gently, then dipping organically near south edge
    if (z > rcZ + rw + 0.8) {
      const rise = z - (rcZ + rw + 0.8);
      h += Math.min(1.65, Math.pow(rise, 1.05) * 0.22);
    }
  }
  // Smooth organic edge taper so terrain meets ground gracefully without a stark vertical diorama wall
  const edgeX = Math.max(0, (Math.abs(x) - 21.8) / 3.2);
  const edgeZ = z > 12.6 ? Math.min(1, (z - 12.6) / 4.4) : 0;
  const edgeFade = Math.max(Math.min(1, edgeX), edgeZ);
  if (edgeFade > 0) {
    const s = smoothstep(edgeFade);
    h = h * (1 - s * 0.92) + 0.04 * s;
  }
  return Math.max(0.03, h);
}

// ---------- Cave Excavation Specifications (East -> West) ----------
type CaveKind =
  | 'hero-vihara-1'
  | 'hero-vihara-2'
  | 'hero-vihara-16'
  | 'hero-chaitya-26'
  | 'chaitya-secondary'
  | 'vihara-secondary'
  | 'vihara-two-storey'
  | 'hinayana-plain';

interface CaveSpec {
  id: string;
  kind: CaveKind;
  u0: number;
  u1: number;
  floorY: number;
  openingH: number;
  depth: number;
  pillars?: number;
}

const CAVE_SPECS: CaveSpec[] = [
  // East Wing: Cave 1 & Cave 2
  { id: 'c1', kind: 'hero-vihara-1', u0: 0.088, u1: 0.172, floorY: 1.56, openingH: 3.18, depth: 7.4, pillars: 4 },
  { id: 'c2', kind: 'hero-vihara-2', u0: 0.186, u1: 0.244, floorY: 1.66, openingH: 2.75, depth: 5.8, pillars: 2 },
  // East-Center Wing: Caves 3, 4, 6 (two-storey), 7
  { id: 'c3', kind: 'hinayana-plain', u0: 0.262, u1: 0.290, floorY: 1.82, openingH: 2.02, depth: 2.5 },
  { id: 'c4', kind: 'vihara-secondary', u0: 0.302, u1: 0.346, floorY: 1.94, openingH: 2.55, depth: 3.2, pillars: 4 },
  { id: 'c6', kind: 'vihara-two-storey', u0: 0.358, u1: 0.402, floorY: 1.6, openingH: 4.55, depth: 3.3, pillars: 4 },
  { id: 'c7', kind: 'vihara-secondary', u0: 0.415, u1: 0.448, floorY: 1.78, openingH: 2.38, depth: 2.8, pillars: 2 },
  // Center: Early Chaityas 9 & 10 + Hinayana monastery cell 12
  { id: 'c9', kind: 'chaitya-secondary', u0: 0.464, u1: 0.495, floorY: 1.68, openingH: 3.2, depth: 3.9 },
  { id: 'c10', kind: 'chaitya-secondary', u0: 0.508, u1: 0.546, floorY: 1.62, openingH: 3.68, depth: 4.4 },
  { id: 'c12', kind: 'hinayana-plain', u0: 0.556, u1: 0.580, floorY: 1.86, openingH: 1.98, depth: 2.3 },
  // Center-West Hero: Cave 16 (Minister Varahadeva's monumental Vihara)
  { id: 'c16', kind: 'hero-vihara-16', u0: 0.598, u1: 0.678, floorY: 1.66, openingH: 3.32, depth: 7.4, pillars: 4 },
  // West-Center: Cave 17, Cave 19 (ornate chaitya), Cave 21
  { id: 'c17', kind: 'vihara-secondary', u0: 0.692, u1: 0.728, floorY: 1.72, openingH: 2.58, depth: 3.2, pillars: 4 },
  { id: 'c19', kind: 'chaitya-secondary', u0: 0.742, u1: 0.780, floorY: 1.76, openingH: 3.58, depth: 4.1 },
  { id: 'c21', kind: 'vihara-secondary', u0: 0.792, u1: 0.816, floorY: 1.86, openingH: 2.24, depth: 2.6, pillars: 2 },
  // West Hero: Cave 26 (Showcase Apsidal Chaitya-griha — depth 7.8 stays fully inside cliff massif)
  { id: 'c26', kind: 'hero-chaitya-26', u0: 0.834, u1: 0.916, floorY: 1.54, openingH: 4.78, depth: 7.8 },
  // Far West Edge: Cave 27/29 (high unfinished quarry excavation)
  { id: 'c29', kind: 'hinayana-plain', u0: 0.930, u1: 0.954, floorY: 2.22, openingH: 2.02, depth: 2.2 },
];

function heroCaveWorldTransform(id: string): { spec: CaveSpec; frame: CliffFrame; uMid: number } {
  const spec = CAVE_SPECS.find((c) => c.id === id)!;
  const uMid = (spec.u0 + spec.u1) * 0.5;
  return { spec, frame: sampleCliffFrame(uMid), uMid };
}

function worldFromCaveLocal(
  frame: CliffFrame,
  floorY: number,
  lx: number,
  ly: number,
  lz: number
): [number, number, number] {
  const sy = Math.sin(frame.yaw);
  const cy = Math.cos(frame.yaw);
  return [
    frame.pos.x + lx * cy + lz * sy,
    floorY + ly,
    frame.pos.z - lx * sy + lz * cy,
  ];
}

export function getAjantaPresets(offset: THREE.Vector3 = new THREE.Vector3()): Record<string, AjantaPresetSpec> {
  const shift = (p: [number, number, number]): [number, number, number] => [
    p[0] + offset.x,
    p[1] + offset.y,
    p[2] + offset.z,
  ];
  const c1 = heroCaveWorldTransform('c1');
  const c16 = heroCaveWorldTransform('c16');
  const c26 = heroCaveWorldTransform('c26');

  return {
    front: {
      position: shift([0.8, 10.6, 36.2]),
      target: shift([0.0, 3.8, -3.6]),
    },
    iso: {
      position: shift([26.0, 19.8, 30.5]),
      target: shift([-0.5, 3.3, -2.8]),
    },
    side: {
      position: shift([36.8, 11.2, 11.5]),
      target: shift([-1.0, 3.6, -2.2]),
    },
    rear: {
      position: shift([-4.5, 17.5, -43.5]),
      target: shift([0.0, 4.2, -5.0]),
    },
    cave1: {
      position: shift(worldFromCaveLocal(c1.frame, c1.spec.floorY, -0.4, 1.9, 6.2)),
      target: shift(worldFromCaveLocal(c1.frame, c1.spec.floorY, 0.0, 1.55, -1.2)),
    },
    cave26: {
      position: shift(worldFromCaveLocal(c26.frame, c26.spec.floorY, 0.35, 2.55, 7.6)),
      target: shift(worldFromCaveLocal(c26.frame, c26.spec.floorY, 0.0, 2.25, -1.1)),
    },
    chaitya: {
      // Positioned cleanly inside Cave 26 portal looking down vaulted ribbed nave toward stupa & seated Buddha
      position: shift(worldFromCaveLocal(c26.frame, c26.spec.floorY, 0.0, 1.62, -0.55)),
      target: shift(worldFromCaveLocal(c26.frame, c26.spec.floorY, 0.0, 1.5, -6.5)),
    },
    vihara: {
      // Inside Cave 1 hypostyle hall looking straight toward rear Buddha sanctum
      position: shift(worldFromCaveLocal(c1.frame, c1.spec.floorY, 0.0, 1.55, -1.65)),
      target: shift(worldFromCaveLocal(c1.frame, c1.spec.floorY, 0.0, 1.25, -6.3)),
    },
    cave16: {
      position: shift(worldFromCaveLocal(c16.frame, c16.spec.floorY, 0.25, 2.2, 6.8)),
      target: shift(worldFromCaveLocal(c16.frame, c16.spec.floorY, 0.0, 1.65, -1.3)),
    },
  };
}

export function getAjantaInteriorLights(offset: THREE.Vector3 = new THREE.Vector3()): AjantaLightSpec[] {
  const shift = (p: [number, number, number]): [number, number, number] => [
    p[0] + offset.x,
    p[1] + offset.y,
    p[2] + offset.z,
  ];
  const c1 = heroCaveWorldTransform('c1');
  const c2 = heroCaveWorldTransform('c2');
  const c16 = heroCaveWorldTransform('c16');
  const c26 = heroCaveWorldTransform('c26');

  return [
    { position: shift(worldFromCaveLocal(c1.frame, c1.spec.floorY, 0, 2.1, -3.5)), color: 0xffb974, intensity: 6.5, distance: 10.5 },
    { position: shift(worldFromCaveLocal(c1.frame, c1.spec.floorY, 0, 1.5, -6.2)), color: 0xffcf8f, intensity: 5.2, distance: 6.8 },
    { position: shift(worldFromCaveLocal(c2.frame, c2.spec.floorY, 0, 1.9, -3.0)), color: 0xffb570, intensity: 5.2, distance: 8.5 },
    { position: shift(worldFromCaveLocal(c16.frame, c16.spec.floorY, 0, 2.2, -3.6)), color: 0xffbc78, intensity: 6.8, distance: 10.5 },
    { position: shift(worldFromCaveLocal(c26.frame, c26.spec.floorY, 0, 2.8, -3.0)), color: 0xffbf7c, intensity: 7.8, distance: 12.5 },
    { position: shift(worldFromCaveLocal(c26.frame, c26.spec.floorY, 0, 2.2, -6.4)), color: 0xffd292, intensity: 7.0, distance: 8.8 },
    // Subtle warm sidelight illuminating reclining Mahaparinirvana relief in Cave 26 left aisle
    { position: shift(worldFromCaveLocal(c26.frame, c26.spec.floorY, -1.0, 1.4, -3.6)), color: 0xffbe7a, intensity: 3.5, distance: 4.5 },
  ];
}

// ---------- Smooth-Normal Indexed Surface Builder (Eliminates Flat Quad Stripes!) ----------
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

  addQuadByIndices(a: number, b: number, c: number, d: number, expectedNormal: THREE.Vector3) {
    const pa = new THREE.Vector3(this.pos[a * 3], this.pos[a * 3 + 1], this.pos[a * 3 + 2]);
    const pb = new THREE.Vector3(this.pos[b * 3], this.pos[b * 3 + 1], this.pos[b * 3 + 2]);
    const pc = new THREE.Vector3(this.pos[c * 3], this.pos[c * 3 + 1], this.pos[c * 3 + 2]);
    const e1 = new THREE.Vector3().subVectors(pb, pa);
    const e2 = new THREE.Vector3().subVectors(pc, pa);
    const n = new THREE.Vector3().crossVectors(e1, e2);
    if (n.dot(expectedNormal) >= 0) {
      this.idx.push(a, b, c, a, c, d);
    } else {
      this.idx.push(a, c, b, a, d, c);
    }
  }

  pushFlatQuad(
    a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3,
    expectedNormal: THREE.Vector3,
    ca: THREE.Color, cb: THREE.Color, cc: THREE.Color, cd: THREE.Color,
    ua = 0, va = 0, ub = 1, vb = 0, uc = 1, vc = 1, ud = 0, vd = 1
  ) {
    const ia = this.addVertex(a, ca, ua, va);
    const ib = this.addVertex(b, cb, ub, vb);
    const ic = this.addVertex(c, cc, uc, vc);
    const id = this.addVertex(d, cd, ud, vd);
    this.addQuadByIndices(ia, ib, ic, id, expectedNormal);
  }

  build(withVertexColors = true): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    if (withVertexColors) geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setIndex(this.idx);
    geo.computeVertexNormals();
    return geo;
  }
}

/** Organic 3D world-space volcanic basalt weathering color (NO repeating horizontal stripes!). */
function basaltWorldColor(p: THREE.Vector3, isTopSlope: boolean, nearCaveAO = 1.0): THREE.Color {
  const c = new THREE.Color();
  const nBroad = fbm3(p.x * 0.14 + 3.1, p.y * 0.22 - 1.7, p.z * 0.14 + 0.8, 3);
  const nDetail = fbm3(p.x * 0.42 - 1.2, p.y * 0.55 + 2.4, p.z * 0.42, 2);

  if (isTopSlope) {
    // Weathered plateau: muted dry Deccan scrub-moss blended smoothly into grey-brown basalt scree
    const veg = fbm3(p.x * 0.16, 0.5, p.z * 0.16, 3);
    if (veg > 0.18) {
      c.setHex(0x4a5238); // muted olive dry scrub
    } else if (veg > -0.15) {
      c.setHex(0x564c3e); // dusty rocky soil
    } else {
      c.setHex(0x453e38); // grey-brown volcanic outcrop
    }
    c.multiplyScalar(0.92 + nDetail * 0.12);
  } else {
    // Sheer cliff: richer natural mottled brown-grey basalt, strata bands, iron washes & overhang moss
    const baseDark = new THREE.Color(0x3a332d); // deep charcoal-brown basalt
    const baseMid = new THREE.Color(0x635547);  // warm weathered Deccan basalt
    const baseWarm = new THREE.Color(0x7c6550); // iron-oxide weathered patches
    const t = Math.max(0, Math.min(1, nBroad * 0.72 + 0.52));
    c.copy(baseDark).lerp(baseMid, t);
    const strata = Math.sin(p.y * 1.45 + nBroad * 2.2) * 0.5 + 0.5;
    if (strata > 0.62) c.lerp(baseWarm, (strata - 0.62) * 0.72);
    if (nDetail > 0.22) c.lerp(baseWarm, (nDetail - 0.22) * 0.75);
    // Subtle dark moisture staining right near base talus
    if (p.y < 1.9) c.multiplyScalar(0.78 + (p.y / 1.9) * 0.22);
    // Crevice moss flecks high near overhangs / damp cracks
    if (p.y > 6.8 && nBroad > 0.16 && nDetail > 0.08) c.lerp(new THREE.Color(0x4b5637), 0.34);
    c.multiplyScalar(0.95 + nDetail * 0.11);
  }
  c.multiplyScalar(nearCaveAO);
  return c;
}

// ---------- Build Smooth-Normal Solid Horseshoe Basalt Cliff Massif ----------
function buildHorseshoeCliff(basaltMat: THREE.MeshStandardMaterial): THREE.Mesh {
  const mb = new SmoothMeshBuilder();
  const N_U = 148;
  const N_Y = 14;
  const N_BACK = 10;

  // Build explicit angular stations merging uniform grid with exact cave boundaries
  const uSet = new Set<number>();
  for (let i = 0; i <= N_U; i++) uSet.add(Number((i / N_U).toFixed(5)));
  for (const c of CAVE_SPECS) {
    uSet.add(Number(c.u0.toFixed(5)));
    uSet.add(Number(c.u1.toFixed(5)));
  }
  const us = Array.from(uSet).sort((a, b) => a - b);

  const findCave = (uMid: number): CaveSpec | undefined =>
    CAVE_SPECS.find((c) => uMid > c.u0 + 0.0001 && uMid < c.u1 - 0.0001);

  /** Compute vertical & inward displacement for living rock cliff face. */
  const innerSurface = (u: number, yFrac: number, smoothForOpening: boolean): THREE.Vector3 => {
    const f = sampleCliffFrame(u);
    const rimH = cliffRimHeight(u);
    const y = CLIFF_BASE_Y + yFrac * (rimH - CLIFF_BASE_Y);
    const baseP = f.pos.clone(); baseP.y = y;
    const disp = fbm3(baseP.x * 0.28 + 1.4, baseP.y * 0.34, baseP.z * 0.28 - 0.9, 3);
    const ledge = Math.sin(baseP.y * 0.95 + fbm3(baseP.x * 0.12, 0.2, baseP.z * 0.12, 2) * 3.0) * 0.24;
    // Projecting natural rock overhang above caves, kept recessed/smooth at cave lintels
    const overhang = yFrac > 0.62 ? Math.pow((yFrac - 0.62) / 0.38, 1.35) * 1.45 : 0;
    const amp = smoothForOpening ? 0.18 : 1.0;
    const shiftIn = (disp * 1.05 + ledge) * amp + overhang * (smoothForOpening ? 0.25 : 1.0);
    // Keep front flank headlands naturally sloping backward near u=0 / u=1
    const flankRecede = u < 0.06 ? -((0.06 - u) / 0.06) * 2.2 : u > 0.94 ? -((u - 0.94) / 0.06) * 2.2 : 0;
    const p = f.pos.clone().addScaledVector(f.inDir, Math.max(-2.6, shiftIn + flankRecede));
    p.y = y;
    return p;
  };

  /** Continuous broad flat-topped basalt mesa & sloping rear mountain fully enclosing every cave vault. */
  const plateauPoint = (u: number, bFrac: number): THREE.Vector3 => {
    const f = sampleCliffFrame(u);
    const rimH = cliffRimHeight(u);
    if (bFrac === 0) return innerSurface(u, 1.0, false);
    const depthNoise = fbm3(u * 4.5, 1.2, bFrac * 2.0, 2) * 1.8;
    const distBack = bFrac * (MASSIF_DEPTH + depthNoise);
    const p = f.pos.clone().addScaledVector(f.outDir, Math.max(0.1, distBack));
    const flankTaper = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
    const ridgeNoise = fbm3(p.x * 0.15 + 0.5, 0.8, p.z * 0.15 - 0.4, 3) * 1.25;
    let y: number;
    if (bFrac < 0.52) {
      // Broad volcanic plateau stays well above every carved cave vault (including Cave 26 depth 7.8!)
      y = rimH + Math.sin((bFrac / 0.52) * Math.PI) * 1.65 + ridgeNoise * 0.65;
    } else {
      const t = (bFrac - 0.52) / 0.48;
      y = (rimH + 0.85) * Math.pow(1 - t, 1.18) + ridgeNoise * 0.55 * (1 - t);
    }
    const edgeBlend = smoothstep(Math.min(1, Math.min(u, 1 - u) / 0.1));
    const mesaScale = (0.68 + 0.2 * edgeBlend) + (0.32 - 0.2 * edgeBlend) * Math.pow(Math.max(0, flankTaper), 0.35);
    p.y = Math.max(0, y * mesaScale);
    return p;
  };

  // Pre-build smooth welded vertex grid for the rear plateau + hillside (ZERO facet stripes!)
  const platIds: number[][] = [];
  for (let i = 0; i < us.length; i++) {
    platIds[i] = [];
    const u = us[i];
    for (let b = 0; b <= N_BACK; b++) {
      const bf = b / N_BACK;
      const p = plateauPoint(u, bf);
      const isTop = bf < 0.64;
      platIds[i][b] = mb.addVertex(p, basaltWorldColor(p, isTop, bf < 0.08 ? 0.92 : 1.0), u * 10, bf * 5);
    }
  }
  for (let i = 0; i < us.length - 1; i++) {
    const fMid = sampleCliffFrame((us[i] + us[i + 1]) * 0.5);
    for (let b = 0; b < N_BACK; b++) {
      const bf = (b + 0.5) / N_BACK;
      const expN = new THREE.Vector3()
        .addScaledVector(new THREE.Vector3(0, 1, 0), Math.max(0.25, 1 - bf * 1.05))
        .addScaledVector(fMid.outDir, bf * 1.1)
        .normalize();
      mb.addQuadByIndices(platIds[i][b], platIds[i + 1][b], platIds[i + 1][b + 1], platIds[i][b + 1], expN);
    }
  }

  // Watertight recessed basalt backing curtains behind all non-cave piers & above all cave portals (ZERO sky pinholes!)
  const backCol = new THREE.Color(0x2a231e);
  for (let i = 0; i < us.length - 1; i++) {
    const u0 = us[i], u1 = us[i + 1];
    const uMid = (u0 + u1) * 0.5;
    const cave = findCave(uMid);
    const f0 = sampleCliffFrame(u0);
    const f1 = sampleCliffFrame(u1);
    const fMid = sampleCliffFrame(uMid);
    const h0 = cliffRimHeight(u0) - 0.25;
    const h1 = cliffRimHeight(u1) - 0.25;
    const yBot = cave ? cave.floorY + cave.openingH - 0.14 : 0;
    const b00 = f0.pos.clone().addScaledVector(f0.outDir, 0.55); b00.y = yBot;
    const b10 = f1.pos.clone().addScaledVector(f1.outDir, 0.55); b10.y = yBot;
    const b11 = f1.pos.clone().addScaledVector(f1.outDir, 0.55); b11.y = h1;
    const b01 = f0.pos.clone().addScaledVector(f0.outDir, 0.55); b01.y = h0;
    mb.pushFlatQuad(b00, b10, b11, b01, fMid.inDir, backCol, backCol, backCol, backCol);
  }

  // Smooth front cliff face welded between adjacent non-cave columns, punching REAL open portals!
  // We split contiguous non-cave runs so they share smooth normals while cave edges get solid rock cheek reveals.
  let runStart = -1;
  const flushNonCaveRun = (sIdx: number, eIdx: number) => {
    if (eIdx <= sIdx) return;
    const cols: number[][] = [];
    for (let i = sIdx; i <= eIdx; i++) {
      cols[i - sIdx] = [];
      const u = us[i];
      for (let j = 0; j <= N_Y; j++) {
        const yf = j / N_Y;
        const p = innerSurface(u, yf, false);
        const nearEdge = i === sIdx || i === eIdx;
        const ao = nearEdge && yf < 0.55 ? 0.72 : 1.0;
        cols[i - sIdx][j] = mb.addVertex(p, basaltWorldColor(p, false, ao), u * 9, yf * 3.5);
      }
    }
    for (let i = sIdx; i < eIdx; i++) {
      const fMid = sampleCliffFrame((us[i] + us[i + 1]) * 0.5);
      for (let j = 0; j < N_Y; j++) {
        const li = i - sIdx;
        mb.addQuadByIndices(cols[li][j], cols[li + 1][j], cols[li + 1][j + 1], cols[li][j + 1], fMid.inDir);
      }
      // Grounding skirt down to y = 0
      const f0 = sampleCliffFrame(us[i]);
      const f1 = sampleCliffFrame(us[i + 1]);
      const p00 = f0.pos.clone(); p00.y = 0;
      const p10 = f1.pos.clone(); p10.y = 0;
      const p11 = innerSurface(us[i + 1], 0, false);
      const p01 = innerSurface(us[i], 0, false);
      const dc = new THREE.Color(0x2f2822);
      mb.pushFlatQuad(p00, p10, p11, p01, fMid.inDir, dc, dc, dc, dc);
    }
    // Solid rock cheek reveals sealing left & right sides of each non-cave pier back into the massif
    for (const [edgeIdx, sideSign] of [[sIdx, -1], [eIdx, 1]] as const) {
      const u = us[edgeIdx];
      const f = sampleCliffFrame(u);
      const cheekN = f.tanDir.clone().multiplyScalar(sideSign);
      for (let j = 0; j < N_Y; j++) {
        const a = innerSurface(u, j / N_Y, false);
        const b = innerSurface(u, (j + 1) / N_Y, false);
        const c = b.clone().addScaledVector(f.outDir, 1.35);
        const d = a.clone().addScaledVector(f.outDir, 1.35);
        const cc = basaltWorldColor(a, false, 0.68);
        mb.pushFlatQuad(a, d, c, b, cheekN, cc, cc, cc, cc);
      }
    }
  };

  for (let i = 0; i < us.length - 1; i++) {
    const u0 = us[i], u1 = us[i + 1];
    const uMid = (u0 + u1) * 0.5;
    const cave = findCave(uMid);
    if (!cave) {
      if (runStart === -1) runStart = i;
    } else {
      if (runStart !== -1) {
        flushNonCaveRun(runStart, i);
        runStart = -1;
      }
      // Punched cave opening column: lower rock skirt + deep recessed rock reveals + overhanging brow above!
      const f0 = sampleCliffFrame(u0);
      const f1 = sampleCliffFrame(u1);
      const fMid = sampleCliffFrame(uMid);
      const h0 = cliffRimHeight(u0), h1 = cliffRimHeight(u1);
      const yFloor = cave.floorY;
      const yOpenTop = cave.floorY + cave.openingH;

      // Lower rock skirt beneath terrace floor
      const s00 = f0.pos.clone(); s00.y = 0;
      const s10 = f1.pos.clone(); s10.y = 0;
      const s11 = f1.pos.clone(); s11.y = yFloor;
      const s01 = f0.pos.clone(); s01.y = yFloor;
      const skC = basaltWorldColor(new THREE.Vector3(s01.x, 1.0, s01.z), false, 0.78);
      mb.pushFlatQuad(s00, s10, s11, s01, fMid.inDir, skC, skC, skC, skC);

      // Overhanging basalt cliff face strictly ABOVE cave portal opening (overlaps edges slightly to prevent cracks!)
      const u0Pad = Math.max(0, u0 - 0.0025);
      const u1Pad = Math.min(1, u1 + 0.0025);
      const f0p = sampleCliffFrame(u0Pad);
      const f1p = sampleCliffFrame(u1Pad);
      const yfS0 = Math.max(0.04, Math.min(0.95, (yOpenTop - CLIFF_BASE_Y) / (h0 - CLIFF_BASE_Y)));
      const yfS1 = Math.max(0.04, Math.min(0.95, (yOpenTop - CLIFF_BASE_Y) / (h1 - CLIFF_BASE_Y)));
      const topSteps = 8;
      const lIds: number[] = [];
      const rIds: number[] = [];
      for (let j = 0; j <= topSteps; j++) {
        const t = j / topSteps;
        const p0 = innerSurface(u0Pad, yfS0 + t * (1 - yfS0), j === 0);
        const p1 = innerSurface(u1Pad, yfS1 + t * (1 - yfS1), j === 0);
        if (j === 0) {
          p0.y = yOpenTop;
          p1.y = yOpenTop;
          p0.addScaledVector(f0p.inDir, 0.34);
          p1.addScaledVector(f1p.inDir, 0.34);
        }
        const ao = j === 0 ? 0.56 : j === 1 ? 0.78 : 1.0;
        lIds.push(mb.addVertex(p0, basaltWorldColor(p0, false, ao), u0Pad * 9, (yfS0 + t * (1 - yfS0)) * 3.5));
        rIds.push(mb.addVertex(p1, basaltWorldColor(p1, false, ao), u1Pad * 9, (yfS1 + t * (1 - yfS1)) * 3.5));
      }
      for (let j = 0; j < topSteps; j++) {
        mb.addQuadByIndices(lIds[j], rIds[j], rIds[j + 1], lIds[j + 1], fMid.inDir);
      }

      // Deep dark recessed rock soffit ceiling extending inward into cave excavation
      const bf0 = innerSurface(u0Pad, yfS0, true); bf0.y = yOpenTop; bf0.addScaledVector(f0p.inDir, 0.34);
      const bf1 = innerSurface(u1Pad, yfS1, true); bf1.y = yOpenTop; bf1.addScaledVector(f1p.inDir, 0.34);
      const bb0 = f0p.pos.clone().addScaledVector(f0p.outDir, 0.8); bb0.y = yOpenTop;
      const bb1 = f1p.pos.clone().addScaledVector(f1p.outDir, 0.8); bb1.y = yOpenTop;
      const soffitC = new THREE.Color(0x231c17);
      mb.pushFlatQuad(bb0, bb1, bf1, bf0, new THREE.Vector3(0, -1, 0), soffitC, soffitC, soffitC, soffitC);
    }
  }
  if (runStart !== -1) flushNonCaveRun(runStart, us.length - 1);

  // Close east/west canyon ends with naturally sloped dark basalt rock curtains (zero floating open edges)
  for (const side of [0, us.length - 1]) {
    const ue = us[side];
    const expEnd = sampleCliffFrame(ue).tanDir.clone().multiplyScalar(side === 0 ? -1 : 1);
    for (let b = 0; b < N_BACK; b++) {
      const p0 = plateauPoint(ue, b / N_BACK);
      const p1 = plateauPoint(ue, (b + 1) / N_BACK);
      const g0 = p0.clone(); g0.y = 0;
      const g1 = p1.clone(); g1.y = 0;
      const ec = basaltWorldColor(p0, false, 0.8);
      mb.pushFlatQuad(g0, g1, p1, p0, expEnd, ec, ec, ec, ec);
    }
  }

  const geo = mb.build(true);
  const mesh = new THREE.Mesh(geo, basaltMat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.skipAutoUV = true;
  return mesh;
}

// ---------- Organic Gorge Valley, Sinuous Waghora River & Natural Paths ----------
function buildGorgeValleyAndRiver(
  terrainMat: THREE.MeshStandardMaterial,
  waterMat: THREE.MeshStandardMaterial,
  pathMat: THREE.MeshStandardMaterial,
  basaltRockMat: THREE.MeshStandardMaterial
): THREE.Group {
  const grp = new THREE.Group();
  const mb = new SmoothMeshBuilder();
  const NX = 76;
  const NZ = 56;
  const minX = -25.0, maxX = 25.0;
  const minZ = -14.2, maxZ = 17.0;

  const ids: number[][] = [];
  for (let ix = 0; ix <= NX; ix++) {
    ids[ix] = [];
    const x = minX + (ix / NX) * (maxX - minX);
    for (let iz = 0; iz <= NZ; iz++) {
      const z = minZ + (iz / NZ) * (maxZ - minZ);
      const y = valleyHeight(x, z);
      const p = new THREE.Vector3(x, y, z);

      const rcZ = riverCenterZ(x);
      const distR = Math.abs(z - rcZ);
      const rw = riverHalfWidth(x);
      const n = fbm3(x * 0.25, 0.3, z * 0.25, 2);

      const c = new THREE.Color();
      if (distR < rw * 0.92) {
        c.setHex(0x2f2a24); // dark wet submerged riverbed
      } else if (distR < rw + 0.95) {
        c.setHex(0x635748); // damp river cobble/pebble shoreline
      } else if (z > rcZ + rw + 1.8) {
        c.setHex(n > 0.12 ? 0x454f34 : 0x524c3b); // wooded southern bank moss & earth
      } else {
        c.setHex(n > 0.15 ? 0x514c3c : 0x5c4f41); // rugged volcanic gorge floor earth/scree
      }
      c.multiplyScalar(0.9 + n * 0.14);
      ids[ix][iz] = mb.addVertex(p, c, ix / 10, iz / 10);
    }
  }
  const up = new THREE.Vector3(0, 1, 0);
  for (let ix = 0; ix < NX; ix++) {
    for (let iz = 0; iz < NZ; iz++) {
      mb.addQuadByIndices(ids[ix][iz], ids[ix][iz + 1], ids[ix + 1][iz + 1], ids[ix + 1][iz], up);
    }
  }
  // Subtle low grounding apron (only ~0.05..0.5m along tapered edges so it blends seamlessly, never a thick slab!)
  const skirtCol = new THREE.Color(0x2c251f);
  for (let ix = 0; ix < NX; ix++) {
    const pA = new THREE.Vector3(mb.pos[ids[ix][NZ] * 3], mb.pos[ids[ix][NZ] * 3 + 1], mb.pos[ids[ix][NZ] * 3 + 2]);
    const pB = new THREE.Vector3(mb.pos[ids[ix + 1][NZ] * 3], mb.pos[ids[ix + 1][NZ] * 3 + 1], mb.pos[ids[ix + 1][NZ] * 3 + 2]);
    mb.pushFlatQuad(new THREE.Vector3(pA.x, 0, pA.z), new THREE.Vector3(pB.x, 0, pB.z), pB, pA, new THREE.Vector3(0, 0, 1), skirtCol, skirtCol, skirtCol, skirtCol);
  }
  for (let iz = 0; iz < NZ; iz++) {
    const lA = new THREE.Vector3(mb.pos[ids[0][iz] * 3], mb.pos[ids[0][iz] * 3 + 1], mb.pos[ids[0][iz] * 3 + 2]);
    const lB = new THREE.Vector3(mb.pos[ids[0][iz + 1] * 3], mb.pos[ids[0][iz + 1] * 3 + 1], mb.pos[ids[0][iz + 1] * 3 + 2]);
    mb.pushFlatQuad(new THREE.Vector3(lA.x, 0, lA.z), new THREE.Vector3(lB.x, 0, lB.z), lB, lA, new THREE.Vector3(-1, 0, 0), skirtCol, skirtCol, skirtCol, skirtCol);
    const rA = new THREE.Vector3(mb.pos[ids[NX][iz + 1] * 3], mb.pos[ids[NX][iz + 1] * 3 + 1], mb.pos[ids[NX][iz + 1] * 3 + 2]);
    const rB = new THREE.Vector3(mb.pos[ids[NX][iz] * 3], mb.pos[ids[NX][iz] * 3 + 1], mb.pos[ids[NX][iz] * 3 + 2]);
    mb.pushFlatQuad(new THREE.Vector3(rA.x, 0, rA.z), new THREE.Vector3(rB.x, 0, rB.z), rB, rA, new THREE.Vector3(1, 0, 0), skirtCol, skirtCol, skirtCol, skirtCol);
  }
  const terrain = new THREE.Mesh(mb.build(true), terrainMat);
  terrain.receiveShadow = true;
  terrain.userData.skipAutoUV = true;
  grp.add(terrain);

  // Sinuous variable-width Waghora River surface mesh (deep teal-slate in center, lighter banks!)
  const wmb = new SmoothMeshBuilder();
  const rSegs = 68;
  const wEdge = new THREE.Color(0x476b70);
  const wDeep = new THREE.Color(0x1f4b56);
  const wIds: [number, number, number][] = [];
  for (let i = 0; i <= rSegs; i++) {
    const x = minX + 0.2 + (i / rSegs) * (maxX - minX - 0.4);
    const zc = riverCenterZ(x);
    const hw = riverHalfWidth(x) + 0.28;
    const y = 0.47;
    wIds.push([
      wmb.addVertex(new THREE.Vector3(x, y, zc - hw), wEdge, i * 0.25, 0),
      wmb.addVertex(new THREE.Vector3(x, y, zc), wDeep, i * 0.25, 0.5),
      wmb.addVertex(new THREE.Vector3(x, y, zc + hw), wEdge, i * 0.25, 1),
    ]);
  }
  for (let i = 0; i < rSegs; i++) {
    wmb.addQuadByIndices(wIds[i][0], wIds[i][1], wIds[i + 1][1], wIds[i + 1][0], up);
    wmb.addQuadByIndices(wIds[i][1], wIds[i][2], wIds[i + 1][2], wIds[i + 1][1], up);
  }
  const waterMesh = new THREE.Mesh(wmb.build(true), waterMat);
  waterMesh.receiveShadow = true;
  waterMesh.userData.skipAutoUV = true;
  grp.add(waterMesh);

  // Irregular rock-cut upper cave connecting ledge & stone retaining steps (follows cliff contour naturally!)
  const tmb = new SmoothMeshBuilder();
  const T_SEGS = 96;
  const tcA = new THREE.Color(0x786857);
  const tcB = new THREE.Color(0x5a4d3f);
  for (let i = 0; i < T_SEGS; i++) {
    const u0 = 0.08 + (i / T_SEGS) * 0.86;
    const u1 = 0.08 + ((i + 1) / T_SEGS) * 0.86;
    const f0 = sampleCliffFrame(u0);
    const f1 = sampleCliffFrame(u1);
    const y = 1.48 + Math.sin(u0 * 11.0) * 0.04;
    const y1 = 1.48 + Math.sin(u1 * 11.0) * 0.04;
    const w0 = 1.45 + Math.sin(u0 * 19.0) * 0.2;
    const w1 = 1.45 + Math.sin(u1 * 19.0) * 0.2;
    const b0 = f0.pos.clone().addScaledVector(f0.outDir, 0.3); b0.y = y;
    const b1 = f1.pos.clone().addScaledVector(f1.outDir, 0.3); b1.y = y1;
    const fr0 = f0.pos.clone().addScaledVector(f0.inDir, w0); fr0.y = y;
    const fr1 = f1.pos.clone().addScaledVector(f1.inDir, w1); fr1.y = y1;
    tmb.pushFlatQuad(b0, b1, fr1, fr0, up, tcA, tcA, tcB, tcB, u0 * 12, 0, u1 * 12, 0, u1 * 12, 1, u0 * 12, 1);
    const d0 = fr0.clone(); d0.y = valleyHeight(fr0.x, fr0.z) - 0.12;
    const d1 = fr1.clone(); d1.y = valleyHeight(fr1.x, fr1.z) - 0.12;
    tmb.pushFlatQuad(fr0, fr1, d1, d0, f0.inDir, tcB, tcB, new THREE.Color(0x3a3129), new THREE.Color(0x3a3129));
  }
  const terrace = new THREE.Mesh(tmb.build(true), pathMat);
  terrace.castShadow = true;
  terrace.receiveShadow = true;
  terrace.userData.skipAutoUV = true;
  grp.add(terrace);

  // Winding earthen-flagstone approach trail along the north riverbank connecting Cave 1, 16 & 26 stairs
  const pathMb = new SmoothMeshBuilder();
  const pSegs = 54;
  const pCol = new THREE.Color(0x74634e);
  for (let i = 0; i < pSegs; i++) {
    const x0 = -19.5 + (i / pSegs) * 39.0;
    const x1 = -19.5 + ((i + 1) / pSegs) * 39.0;
    const z0 = riverCenterZ(x0) - riverHalfWidth(x0) - 1.35 + Math.sin(x0 * 0.35) * 0.35;
    const z1 = riverCenterZ(x1) - riverHalfWidth(x1) - 1.35 + Math.sin(x1 * 0.35) * 0.35;
    const y0 = valleyHeight(x0, z0) + 0.04;
    const y1 = valleyHeight(x1, z1) + 0.04;
    pathMb.pushFlatQuad(
      new THREE.Vector3(x0, y0, z0 - 0.42),
      new THREE.Vector3(x0, y0, z0 + 0.42),
      new THREE.Vector3(x1, y1, z1 + 0.42),
      new THREE.Vector3(x1, y1, z1 - 0.42),
      up, pCol, pCol, pCol, pCol
    );
  }
  const trail = new THREE.Mesh(pathMb.build(true), pathMat);
  trail.receiveShadow = true;
  trail.userData.skipAutoUV = true;
  grp.add(trail);

  // Rock-cut stairways connecting Cave 1, Cave 16 (grand wide stair!), and Cave 26 down toward river trail
  const stairSpecs = [
    { u: 0.13, width: 1.25, steps: 6 },
    { u: 0.638, width: 2.05, steps: 7 }, // Cave 16 historic monumental stairway!
    { u: 0.875, width: 1.45, steps: 6 },
  ];
  for (const st of stairSpecs) {
    const f = sampleCliffFrame(st.u);
    const stairGrp = new THREE.Group();
    stairGrp.position.copy(f.pos).addScaledVector(f.inDir, 1.55);
    stairGrp.rotation.y = f.yaw;
    const stepGeo = new THREE.BoxGeometry(st.width, 0.16, 0.38);
    for (let s = 0; s < st.steps; s++) {
      const m = new THREE.Mesh(stepGeo, pathMat);
      m.position.set(0, 1.45 - s * 0.15, s * 0.36 + 0.18);
      m.castShadow = true;
      m.receiveShadow = true;
      stairGrp.add(m);
    }
    const railGeo = new THREE.BoxGeometry(0.18, 0.34, st.steps * 0.41);
    [-st.width * 0.5 - 0.08, st.width * 0.5 + 0.08].forEach((rx) => {
      const r = new THREE.Mesh(railGeo, basaltRockMat);
      r.position.set(rx, 1.12, st.steps * 0.18);
      r.rotation.x = 0.41;
      stairGrp.add(r);
    });
    grp.add(stairGrp);
  }

  // Natural embedded basalt boulder cascade feeding eastern river bend (no floating rectangular steps!)
  const cascadeGrp = new THREE.Group();
  const cX = 18.8;
  const cZ = riverCenterZ(cX) - 1.6;
  cascadeGrp.position.set(cX, 0.42, cZ);
  const cRng = seededRng(945);
  const cRockGeo = new THREE.DodecahedronGeometry(0.85, 1);
  const cPos = cRockGeo.attributes.position;
  for (let k = 0; k < cPos.count; k++) {
    const vx = cPos.getX(k), vy = cPos.getY(k), vz = cPos.getZ(k);
    const n = 0.78 + 0.34 * Math.abs(fbm3(vx * 3.1, vy * 2.9, vz * 3.1, 2));
    cPos.setXYZ(k, vx * n, vy * n * 0.56, vz * n);
  }
  cRockGeo.computeVertexNormals();
  // Stacked rounded mossy basalt outcrops flanking the chute
  for (let s = 0; s < 10; s++) {
    const side = s % 2 === 0 ? -1 : 1;
    const step = Math.floor(s / 2);
    const rock = new THREE.Mesh(cRockGeo, basaltRockMat);
    rock.position.set(
      step * 0.48 + side * (0.68 + cRng() * 0.25),
      step * 0.28 + 0.14,
      -step * 0.44 + (cRng() - 0.5) * 0.28
    );
    rock.scale.set(0.85 + cRng() * 0.45, 0.65 + cRng() * 0.4, 0.8 + cRng() * 0.35);
    rock.rotation.set(cRng() * 0.4, cRng() * Math.PI, cRng() * 0.3);
    cascadeGrp.add(rock);
  }
  // Continuous sloped cascade water ribbon nestled directly between flanking basalt boulders
  const cm = new SmoothMeshBuilder();
  const cwA = new THREE.Color(0x5b8994);
  const cwB = new THREE.Color(0x285662);
  for (let s = 0; s < 5; s++) {
    const t0 = s / 5, t1 = (s + 1) / 5;
    const x0 = t0 * 2.1, z0 = -t0 * 1.9, y0 = 0.08 + t0 * 1.38 + Math.sin(t0 * Math.PI) * 0.08;
    const x1 = t1 * 2.1, z1 = -t1 * 1.9, y1 = 0.08 + t1 * 1.38 + Math.sin(t1 * Math.PI) * 0.08;
    const hw0 = 0.62 - t0 * 0.18, hw1 = 0.62 - t1 * 0.18;
    cm.pushFlatQuad(
      new THREE.Vector3(x0 - hw0, y0, z0 + hw0 * 0.3),
      new THREE.Vector3(x0 + hw0, y0, z0 - hw0 * 0.3),
      new THREE.Vector3(x1 + hw1, y1, z1 - hw1 * 0.3),
      new THREE.Vector3(x1 - hw1, y1, z1 + hw1 * 0.3),
      new THREE.Vector3(-0.35, 0.85, 0.42).normalize(),
      cwA, cwA, cwB, cwB
    );
  }
  const cascadeWater = new THREE.Mesh(cm.build(true), waterMat);
  cascadeGrp.add(cascadeWater);
  grp.add(cascadeGrp);

  return grp;
}

// ---------- Reusable Carved Rock-Cut Architectural Elements ----------
function makeCarvedPillar(
  height: number,
  radius: number,
  stoneMat: THREE.Material,
  darkMat: THREE.Material,
  style: 'lotus' | 'heavy-oct' | 'pot' = 'lotus'
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.8, height * 0.15, radius * 2.8), darkMat);
  base.position.y = height * 0.075;
  g.add(base);
  const lowShaft = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.15, height * 0.25, radius * 2.15), stoneMat);
  lowShaft.position.y = height * 0.27;
  g.add(lowShaft);

  const midSegs = style === 'heavy-oct' ? 8 : 12;
  const midR = style === 'heavy-oct' ? radius * 1.1 : radius * 0.96;
  const midShaft = new THREE.Mesh(new THREE.CylinderGeometry(midR, midR * 1.05, height * 0.38, midSegs), stoneMat);
  midShaft.position.y = height * 0.56;
  g.add(midShaft);

  // Cleanly flared neck + cushion/pot capital (zero Z-fighting overlap!)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.24, midR * 1.08, height * 0.1, 12), darkMat);
  neck.position.y = height * 0.785;
  g.add(neck);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(style === 'pot' ? radius * 1.38 : radius * 1.26, 12, 8), stoneMat);
  cap.scale.set(1, style === 'pot' ? 0.68 : 0.54, 1);
  cap.position.y = height * 0.855;
  g.add(cap);

  // Sculpted bracket abacus & carved roll corbel arms
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(radius * 3.55, height * 0.11, radius * 2.3), darkMat);
  bracket.position.y = height * 0.945;
  g.add(bracket);
  if (style === 'lotus' || style === 'pot') {
    [-1, 1].forEach((s) => {
      const corbel = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.65, height * 0.08, radius * 1.6), stoneMat);
      corbel.position.set(s * radius * 1.9, height * 0.915, 0);
      corbel.rotation.z = s * 0.25;
      g.add(corbel);
    });
  }
  return g;
}

/** Sculpted seated Buddha shrine figure (Dharmachakrapravartana or Pralambapadasana). */
function makeSeatedBuddha(
  scale: number,
  stoneMat: THREE.Material,
  haloMat: THREE.Material,
  accentMat: THREE.Material,
  europeanPose = false
): THREE.Group {
  const g = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.22 * scale, 0.36 * scale, 0.8 * scale), stoneMat);
  plinth.position.y = 0.18 * scale;
  g.add(plinth);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.98 * scale, 0.1 * scale, 0.64 * scale), accentMat);
  cushion.position.y = 0.41 * scale;
  g.add(cushion);

  const backSlab = new THREE.Mesh(new THREE.BoxGeometry(1.14 * scale, 1.56 * scale, 0.18 * scale), stoneMat);
  backSlab.position.set(0, 0.94 * scale, -0.3 * scale);
  g.add(backSlab);
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * scale, 0.46 * scale, 0.08 * scale, 20), haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(0, 1.48 * scale, -0.21 * scale);
  g.add(halo);

  if (europeanPose) {
    [-0.18, 0.18].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085 * scale, 0.072 * scale, 0.44 * scale, 8), stoneMat);
      leg.position.set(lx * scale, 0.24 * scale, 0.25 * scale);
      g.add(leg);
    });
    const knees = new THREE.Mesh(new THREE.BoxGeometry(0.56 * scale, 0.16 * scale, 0.36 * scale), stoneMat);
    knees.position.set(0, 0.54 * scale, 0.1 * scale);
    g.add(knees);
  } else {
    const lotusLegs = new THREE.Mesh(new THREE.CylinderGeometry(0.44 * scale, 0.54 * scale, 0.24 * scale, 14), stoneMat);
    lotusLegs.scale.set(1.06, 1, 0.74);
    lotusLegs.position.set(0, 0.56 * scale, 0.02 * scale);
    g.add(lotusLegs);
  }

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.28 * scale, 0.56 * scale, 12), stoneMat);
  torso.scale.set(1.12, 1, 0.68);
  torso.position.set(0, 0.9 * scale, 0);
  g.add(torso);
  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.28 * scale, 12, 8), stoneMat);
  shoulders.scale.set(1.22, 0.54, 0.68);
  shoulders.position.set(0, 1.14 * scale, 0);
  g.add(shoulders);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.082 * scale, 0.1 * scale, 0.14 * scale, 10), stoneMat);
  neck.position.set(0, 1.27 * scale, 0);
  g.add(neck);

  [-0.28, 0.28].forEach((ax) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.074 * scale, 0.068 * scale, 0.34 * scale, 8), stoneMat);
    upper.position.set(ax * scale, 0.96 * scale, 0.03 * scale);
    upper.rotation.z = ax < 0 ? 0.26 : -0.26;
    g.add(upper);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * scale, 0.055 * scale, 0.24 * scale, 8), stoneMat);
    fore.position.set(ax * 0.45 * scale, 0.85 * scale, 0.2 * scale);
    fore.rotation.z = ax < 0 ? -1.1 : 1.1;
    fore.rotation.x = 0.55;
    g.add(fore);
  });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18 * scale, 12, 10), stoneMat);
  head.scale.set(0.92, 1.08, 0.94);
  head.position.set(0, 1.42 * scale, 0.01 * scale);
  g.add(head);
  const ushnisha = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 8), stoneMat);
  ushnisha.position.set(0, 1.61 * scale, -0.01 * scale);
  g.add(ushnisha);
  return g;
}

/** Sculpted reclining Mahaparinirvana Buddha relief panel (Cave 26 left aisle). */
function makeMahaparinirvanaRelief(stoneMat: THREE.Material, recessMat: THREE.Material, haloMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(4.15, 1.48, 0.2), recessMat);
  frame.position.set(0, 0.74, -0.08);
  g.add(frame);
  const couch = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.36, 0.46), stoneMat);
  couch.position.set(0, 0.18, 0.08);
  g.add(couch);
  // Folded cloth pillow
  const pillow = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.4, 10), stoneMat);
  pillow.rotation.x = Math.PI / 2;
  pillow.position.set(-1.46, 0.49, 0.1);
  g.add(pillow);
  // Halo behind reclining head
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 16), haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.set(-1.18, 0.68, -0.02);
  g.add(halo);
  // Serene head + ushnisha
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), stoneMat);
  head.scale.set(1.06, 0.92, 0.94);
  head.position.set(-1.18, 0.65, 0.12);
  g.add(head);
  // Elongated draped torso & legs tapering softly toward feet
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 1.55, 12), stoneMat);
  torso.rotation.z = Math.PI / 2;
  torso.scale.set(1.0, 1.0, 0.74);
  torso.position.set(-0.2, 0.58, 0.11);
  g.add(torso);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 1.15, 12), stoneMat);
  legs.rotation.z = Math.PI / 2;
  legs.scale.set(1.0, 1.0, 0.72);
  legs.position.set(1.1, 0.53, 0.11);
  g.add(legs);
  // Right hand tucked beneath cheek, left arm along side
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 1.35, 8), stoneMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-0.1, 0.66, 0.27);
  g.add(arm);
  // Sculpted mourning disciples along base frieze
  for (let i = 0; i < 7; i++) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.34 + (i % 2) * 0.05, 6), stoneMat);
    f.position.set(-1.5 + i * 0.5, 0.17, 0.3);
    g.add(f);
  }
  return g;
}

function addChamberShell(
  grp: THREE.Group,
  w: number,
  h: number,
  d: number,
  wallMat: THREE.Material,
  floorMat: THREE.Material,
  ceilMat: THREE.Material
) {
  // Keep side/top walls cleanly recessed inside the cliff opening (front flush at z = -0.04, NEVER sticking forward!)
  const thick = 0.24;
  const fl = new THREE.Mesh(new THREE.BoxGeometry(w + thick * 2, thick, d + 0.22, 2, 1, 4), floorMat);
  fl.position.set(0, -thick / 2, -d / 2 - 0.05);
  fl.receiveShadow = true;
  grp.add(fl);
  const cl = new THREE.Mesh(new THREE.BoxGeometry(w + thick * 2, thick, d + 0.16, 2, 1, 4), ceilMat);
  cl.position.set(0, h + thick / 2, -d / 2 - 0.08);
  grp.add(cl);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(w + thick * 2, h + thick * 2, thick, 2, 2, 1), wallMat);
  bk.position.set(0, h / 2, -d - thick / 2);
  grp.add(bk);
  [-1, 1].forEach((s) => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(thick, h + thick * 2, d + 0.14, 1, 2, 5), wallMat);
    sw.position.set(s * (w / 2 + thick / 2), h / 2, -d / 2 - 0.1);
    grp.add(sw);
  });
}

// ---------- Shared Materials ----------
interface SharedMats {
  basalt: THREE.MeshStandardMaterial;
  darkRock: THREE.MeshStandardMaterial;
  carved: THREE.MeshStandardMaterial;
  warmCarved: THREE.MeshStandardMaterial;
  cavity: THREE.MeshStandardMaterial;
  floorStone: THREE.MeshStandardMaterial;
  mural: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  buddhaStone: THREE.MeshStandardMaterial;
  haloGold: THREE.MeshStandardMaterial;
}

function caveLocalWidth(spec: CaveSpec): number {
  const p0 = cliffPointXZ(spec.u0);
  const p1 = cliffPointXZ(spec.u1);
  return Math.hypot(p1.x - p0.x, p1.z - p0.z);
}

/** Add rugged living-rock buttresses framing a cave opening so it sits carved INTO the dark basalt cliff. */
function addRockFramingButtresses(g: THREE.Group, w: number, h: number, darkRock: THREE.Material) {
  [-1, 1].forEach((s) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.56, h + 0.34, 0.72), darkRock);
    b.position.set(s * (w / 2 + 0.14), h / 2 + 0.06, -0.14);
    b.castShadow = true;
    g.add(b);
  });
  const topLip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.82, 0.28, 0.62), darkRock);
  topLip.position.set(0, h + 0.08, -0.06);
  g.add(topLip);
}

// ---------- HERO 1: Cave 1 — Richly Carved Mahayana Vihara ----------
function buildCave1Vihara(spec: CaveSpec, mats: SharedMats): THREE.Group {
  const g = new THREE.Group();
  const w = caveLocalWidth(spec);
  const h = spec.openingH;
  const d = spec.depth;

  addChamberShell(g, w - 0.1, h - 0.08, d, mats.mural, mats.floorStone, mats.ceiling);
  addRockFramingButtresses(g, w, h, mats.darkRock);

  // Recessed layered entablature + sculptural kirtimukha-inspired frieze band
  const entab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.44, 0.8), mats.carved);
  entab.position.set(0, h - 0.2, -0.18);
  g.add(entab);
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.26, 0.18), mats.warmCarved);
  frieze.position.set(0, h - 0.28, 0.22);
  g.add(frieze);
  // Subtle miniature chaitya-arch relief dentils across the frieze
  for (let i = -3; i <= 3; i++) {
    const dent = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.12), mats.darkRock);
    dent.position.set(i * (w * 0.115), h - 0.3, 0.3);
    g.add(dent);
  }

  // Distinct carved wing-cell chapels flanking the recessed veranda
  [-1, 1].forEach((s) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42, h - 0.2, 0.9), mats.carved);
    wing.position.set(s * (w / 2 - 0.24), (h - 0.2) / 2, -0.35);
    g.add(wing);
    const wingCap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.65), mats.warmCarved);
    wingCap.position.set(s * (w / 2 - 0.26), h - 0.56, -0.05);
    g.add(wingCap);
  });

  // 4-pillar recessed carved front veranda colonnade with lotus brackets
  [-w * 0.31, -w * 0.105, w * 0.105, w * 0.31].forEach((px) => {
    const p = makeCarvedPillar(h - 0.4, 0.11, mats.warmCarved, mats.carved, 'lotus');
    p.position.set(px, 0, -0.18);
    p.castShadow = true;
    g.add(p);
  });

  // Recessed porch partition wall with ornate central doorway & stone-framed side windows
  const partY = h - 0.42;
  [-1, 1].forEach((s) => {
    const pw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.34, partY, 0.22), mats.carved);
    pw.position.set(s * (w * 0.31), partY / 2, -1.35);
    g.add(pw);
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.9, 0.24), mats.warmCarved);
    winFrame.position.set(s * (w * 0.31), 1.35, -1.34);
    g.add(winFrame);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.27), mats.darkRock);
    win.position.set(s * (w * 0.31), 1.35, -1.34);
    g.add(win);
    // Carved stone lattice mullion bars across veranda windows
    const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.7, 0.29), mats.carved);
    mullV.position.set(s * (w * 0.31), 1.35, -1.34);
    g.add(mullV);
    const mullH = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.055, 0.29), mats.carved);
    mullH.position.set(s * (w * 0.31), 1.35, -1.34);
    g.add(mullH);
  });
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, 0.88, 0.26), mats.warmCarved);
  doorHeader.position.set(0, partY - 0.44, -1.35);
  g.add(doorHeader);
  [-0.58, 0.58].forEach((dx) => {
    const df = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.94, 0.32), mats.warmCarved);
    df.position.set(dx, 0.97, -1.3);
    g.add(df);
  });

  // Inner 20-pillar hypostyle courtyard
  for (let i = 0; i < 4; i++) {
    const pz = -2.2 - i * 0.92;
    [-w * 0.28, w * 0.28].forEach((px) => {
      const col = makeCarvedPillar(h - 0.14, 0.092, mats.warmCarved, mats.carved, 'lotus');
      col.position.set(px, 0, pz);
      g.add(col);
    });
  }
  [-w * 0.12, w * 0.12].forEach((px) => {
    const fc = makeCarvedPillar(h - 0.14, 0.092, mats.warmCarved, mats.carved, 'lotus');
    fc.position.set(px, 0, -2.2);
    g.add(fc);
    const bc = makeCarvedPillar(h - 0.14, 0.092, mats.warmCarved, mats.carved, 'lotus');
    bc.position.set(px, 0, -4.96);
    g.add(bc);
  });

  // Carved stone-framed monk cell doorways lining inner aisle walls
  [-1, 1].forEach((s) => {
    for (let c = 0; c < 3; c++) {
      const cz = -2.3 - c * 1.15;
      const cellFrame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.52, 0.8), mats.carved);
      cellFrame.position.set(s * (w / 2 - 0.14), 0.76, cz);
      g.add(cellFrame);
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.32, 0.6), mats.darkRock);
      cell.position.set(s * (w / 2 - 0.15), 0.66, cz);
      g.add(cell);
    }
  });

  // Flanking mineral-pigment Bodhisattva-inspired mural panels (evocative Padmapani/Vajrapani)
  [-0.95, 0.95].forEach((mx) => {
    const mf = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.02, 0.08), mats.mural);
    mf.position.set(mx, 1.24, -5.5);
    g.add(mf);
  });

  const shrineBack = new THREE.Mesh(new THREE.BoxGeometry(1.92, h - 0.3, 0.2), mats.carved);
  shrineBack.position.set(0, (h - 0.3) / 2, -d + 0.28);
  g.add(shrineBack);
  const shrineRecess = new THREE.Mesh(new THREE.BoxGeometry(1.52, h - 0.68, 0.22), mats.darkRock);
  shrineRecess.position.set(0, (h - 0.68) / 2 + 0.12, -d + 0.32);
  g.add(shrineRecess);
  const buddha = makeSeatedBuddha(1.22, mats.buddhaStone, mats.haloGold, mats.haloGold, false);
  buddha.position.set(0, 0.0, -d + 0.96);
  g.add(buddha);
  return g;
}

// ---------- HERO 2: Cave 2 — Distinct Smaller Raised-Plinth Vihara ----------
function buildCave2Vihara(spec: CaveSpec, mats: SharedMats): THREE.Group {
  const g = new THREE.Group();
  const w = caveLocalWidth(spec);
  const h = spec.openingH;
  const d = spec.depth;

  addChamberShell(g, w - 0.08, h - 0.08, d, mats.mural, mats.floorStone, mats.ceiling);
  addRockFramingButtresses(g, w, h, mats.darkRock);

  // Distinctive raised porch platform with short central steps
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.34, 1.15), mats.carved);
  plinth.position.set(0, 0.17, -0.35);
  g.add(plinth);

  const entab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.36, 0.72), mats.carved);
  entab.position.set(0, h - 0.18, -0.22);
  g.add(entab);

  // Thick distinctive 2-column pot-and-foliage porch flanked by solid carved rock side-piers
  [-w * 0.19, w * 0.19].forEach((px) => {
    const p = makeCarvedPillar(h - 0.66, 0.125, mats.warmCarved, mats.carved, 'pot');
    p.position.set(px, 0.34, -0.22);
    g.add(p);
  });
  [-w * 0.4, w * 0.4].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.46, h - 0.32, 0.68), mats.carved);
    pier.position.set(px, (h - 0.32) / 2, -0.28);
    g.add(pier);
  });

  // Interior hall colonnade framing view to shrine
  [-0.75, 0.75].forEach((px) => {
    [-2.0, -3.7].forEach((pz) => {
      const col = makeCarvedPillar(h - 0.14, 0.09, mats.warmCarved, mats.carved, 'pot');
      col.position.set(px, 0, pz);
      g.add(col);
    });
  });

  const buddha = makeSeatedBuddha(1.06, mats.buddhaStone, mats.haloGold, mats.haloGold, false);
  buddha.position.set(0, 0, -d + 0.88);
  g.add(buddha);
  // Flanking attendant relief figures
  [-0.68, 0.68].forEach((ax) => {
    const att = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.05, 8), mats.warmCarved);
    att.position.set(ax, 0.52, -d + 0.78);
    g.add(att);
  });
  return g;
}

// ---------- HERO 3: Cave 16 — Monumental Monastery Vihara ----------
function buildCave16Vihara(spec: CaveSpec, mats: SharedMats): THREE.Group {
  const g = new THREE.Group();
  const w = caveLocalWidth(spec);
  const h = spec.openingH;
  const d = spec.depth;

  addChamberShell(g, w - 0.08, h - 0.08, d, mats.mural, mats.floorStone, mats.ceiling);
  addRockFramingButtresses(g, w, h, mats.darkRock);

  // Heavy deep overhanging rock-cut entablature characteristic of Cave 16
  const entab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.48, 0.98), mats.darkRock);
  entab.position.set(0, h - 0.22, -0.18);
  g.add(entab);
  const band = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.16, 0.34), mats.warmCarved);
  band.position.set(0, h - 0.38, 0.24);
  g.add(band);

  // 4 monumental heavy octagonal columns (wide classical spacing)
  [-w * 0.34, -w * 0.115, w * 0.115, w * 0.34].forEach((px) => {
    const p = makeCarvedPillar(h - 0.44, 0.125, mats.warmCarved, mats.carved, 'heavy-oct');
    p.position.set(px, 0, -0.2);
    p.castShadow = true;
    g.add(p);
  });

  // Recessed porch back screen with broad central portal
  [-1, 1].forEach((s) => {
    const pw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.33, h - 0.44, 0.22), mats.carved);
    pw.position.set(s * (w * 0.32), (h - 0.44) / 2, -1.25);
    g.add(pw);
  });

  // Interior grand colonnade & side monk cells
  for (let i = 0; i < 4; i++) {
    const pz = -2.2 - i * 0.96;
    [-w * 0.3, w * 0.3].forEach((px) => {
      const col = makeCarvedPillar(h - 0.12, 0.1, mats.warmCarved, mats.carved, 'heavy-oct');
      col.position.set(px, 0, pz);
      g.add(col);
    });
  }
  [-1, 1].forEach((s) => {
    for (let c = 0; c < 3; c++) {
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.38, 0.65), mats.cavity);
      cell.position.set(s * (w / 2 - 0.14), 0.69, -2.25 - c * 1.2);
      g.add(cell);
    }
  });

  // Colossal seated Buddha in Pralambapadasana (European posture, historic Cave 16 feature)
  const buddha = makeSeatedBuddha(1.3, mats.buddhaStone, mats.haloGold, mats.haloGold, true);
  buddha.position.set(0, 0, -d + 0.98);
  g.add(buddha);
  return g;
}

// ---------- HERO 4: Cave 26 — SHOWCASE APSIDAL CHAITYA-GRIHA ----------
function buildCave26Chaitya(spec: CaveSpec, mats: SharedMats): THREE.Group {
  const g = new THREE.Group();
  const w = caveLocalWidth(spec);
  const h = spec.openingH;
  const d = spec.depth;

  addChamberShell(g, w - 0.08, h - 0.1, d, mats.mural, mats.floorStone, mats.darkRock);
  addRockFramingButtresses(g, w, h, mats.darkRock);

  // Recessed two-tier sculpted Chaitya facade nestled INSIDE the rock alcove
  const facadeZ = -0.18;
  [-1, 1].forEach((s) => {
    const flank = new THREE.Mesh(new THREE.BoxGeometry(w * 0.31, h, 0.72), mats.carved);
    flank.position.set(s * (w * 0.345), h / 2, facadeZ);
    flank.castShadow = true;
    g.add(flank);
    // Stacked carved Buddha gavaksha relief niches framing the sun-window
    [1.05, 2.25, 3.42].forEach((ny) => {
      const nf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.82, 0.2), mats.warmCarved);
      nf.position.set(s * (w * 0.34), ny, facadeZ + 0.28);
      g.add(nf);
      const niche = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.22), mats.darkRock);
      niche.position.set(s * (w * 0.34), ny, facadeZ + 0.3);
      g.add(niche);
      const fig = makeSeatedBuddha(0.28, mats.warmCarved, mats.haloGold, mats.carved, false);
      fig.position.set(s * (w * 0.34), ny - 0.26, facadeZ + 0.37);
      g.add(fig);
    });
  });

  // Heavy lower carved horizontal lintel separating entrance doorway from horseshoe sun-window
  const midSpandrel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.44, 0.42, 0.64), mats.warmCarved);
  midSpandrel.position.set(0, 2.26, facadeZ + 0.04);
  g.add(midSpandrel);
  const upperBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.42, 0.76), mats.carved);
  upperBand.position.set(0, h - 0.2, facadeZ + 0.04);
  g.add(upperBand);

  // Monumental Horseshoe Gavaksha Sun-Window Arch + Double Moulding + Radial Timber-Style Ribs
  const winY = 3.04;
  const winR = 0.88;
  const winArch = new THREE.Mesh(new THREE.TorusGeometry(winR, 0.16, 10, 28, Math.PI * 1.24), mats.warmCarved);
  winArch.position.set(0, winY, facadeZ + 0.26);
  winArch.rotation.z = -Math.PI * 0.12;
  winArch.castShadow = true;
  g.add(winArch);
  const winInner = new THREE.Mesh(new THREE.TorusGeometry(winR - 0.18, 0.068, 8, 22, Math.PI * 1.18), mats.carved);
  winInner.position.set(0, winY, facadeZ + 0.22);
  winInner.rotation.z = -Math.PI * 0.09;
  g.add(winInner);
  for (let s = 0; s <= 6; s++) {
    const a = 0.22 + (s / 6) * (Math.PI - 0.44);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.052, winR * 0.74, 0.06), mats.carved);
    spoke.position.set(Math.cos(a) * winR * 0.36, winY + Math.sin(a) * winR * 0.36 - 0.05, facadeZ + 0.18);
    spoke.rotation.z = a - Math.PI / 2;
    g.add(spoke);
  }

  // Porch pillars flanking recessed main doorway
  [-w * 0.18, w * 0.18].forEach((px) => {
    const p = makeCarvedPillar(2.12, 0.105, mats.warmCarved, mats.carved, 'pot');
    p.position.set(px, 0, facadeZ + 0.26);
    g.add(p);
  });

  // Interior Barrel-Vaulted Ceiling with Rock-Cut Stone Ribs (imitating timber rafters!)
  const naveW = w * 0.56;
  const vaultBaseY = 2.48;
  const vaultR = naveW * 0.52;
  const vaultGeo = new THREE.CylinderGeometry(vaultR, vaultR, d - 0.9, 20, 1, true, 0, Math.PI);
  vaultGeo.rotateZ(Math.PI / 2);
  vaultGeo.rotateY(Math.PI / 2);
  const vaultMat = mats.warmCarved.clone();
  vaultMat.side = THREE.DoubleSide;
  const vault = new THREE.Mesh(vaultGeo, vaultMat);
  vault.position.set(0, vaultBaseY, -(d - 0.6) / 2);
  g.add(vault);

  const ribCount = 11;
  for (let r = 0; r < ribCount; r++) {
    const rz = -0.75 - r * ((d - 2.6) / (ribCount - 1));
    const rib = new THREE.Mesh(new THREE.TorusGeometry(vaultR - 0.03, 0.068, 6, 18, Math.PI), mats.carved);
    rib.position.set(0, vaultBaseY, rz);
    g.add(rib);
  }

  // Curved apsidal rear enclosure wall framing monolithic stupa
  const apse = new THREE.Mesh(
    new THREE.CylinderGeometry(naveW * 0.58, naveW * 0.58, h - 0.25, 18, 1, true, Math.PI * 0.5, Math.PI),
    vaultMat
  );
  apse.position.set(0, (h - 0.25) / 2, -d + 2.35);
  g.add(apse);

  // Double-row colonnade separating nave from side aisles + curved apse ring columns
  for (let i = 0; i < 6; i++) {
    const pz = -1.0 - i * 0.96;
    [-naveW * 0.5, naveW * 0.5].forEach((px) => {
      const col = makeCarvedPillar(vaultBaseY + 0.05, 0.1, mats.warmCarved, mats.carved, 'pot');
      col.position.set(px, 0, pz);
      g.add(col);
    });
  }
  for (let a = 0; a <= 4; a++) {
    const ang = (a / 4) * Math.PI;
    const cx = Math.cos(ang) * (naveW * 0.5);
    const cz = -d + 2.35 - Math.sin(ang) * 1.18;
    const col = makeCarvedPillar(vaultBaseY + 0.05, 0.095, mats.warmCarved, mats.carved, 'pot');
    col.position.set(cx, 0, cz);
    g.add(col);
  }

  // MONUMENTAL ROCK-CUT MONOLITHIC STUPA at the apsidal focal end
  const stupaGrp = new THREE.Group();
  stupaGrp.position.set(0, 0, -d + 2.35);
  const drumBase = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.05, 0.36, 22), mats.carved);
  drumBase.position.y = 0.18;
  stupaGrp.add(drumBase);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.92, 1.18, 22), mats.warmCarved);
  drum.position.y = 0.92;
  stupaGrp.add(drum);
  const corniceBand = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.055, 8, 24), mats.carved);
  corniceBand.rotation.x = Math.PI / 2;
  corniceBand.position.y = 1.48;
  stupaGrp.add(corniceBand);
  const anda = new THREE.Mesh(new THREE.SphereGeometry(0.88, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), mats.buddhaStone);
  anda.position.y = 1.49;
  stupaGrp.add(anda);
  const harmika = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.32, 0.58), mats.carved);
  harmika.position.y = 2.46;
  stupaGrp.add(harmika);
  for (let u = 0; u < 3; u++) {
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.32 - u * 0.07, 0.28 - u * 0.06, 0.1, 14), mats.haloGold);
    ch.position.y = 2.7 + u * 0.18;
    stupaGrp.add(ch);
  }
  // Colossal seated Buddha relief set inside sculpted arch on front face of the stupa
  const archFrame = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.07, 8, 18, Math.PI * 1.1), mats.carved);
  archFrame.position.set(0, 0.95, 0.88);
  archFrame.rotation.z = -Math.PI * 0.05;
  stupaGrp.add(archFrame);
  const frontBuddha = makeSeatedBuddha(0.76, mats.buddhaStone, mats.haloGold, mats.haloGold, true);
  frontBuddha.position.set(0, 0.12, 0.9);
  stupaGrp.add(frontBuddha);
  g.add(stupaGrp);

  // RECLINING MAHAPARINIRVANA BUDDHA RELIEF along the left aisle wall (sculpted warm stone niche!)
  const maha = makeMahaparinirvanaRelief(mats.buddhaStone, mats.carved, mats.haloGold);
  maha.position.set(-w / 2 + 0.18, 0.02, -3.5);
  maha.rotation.y = Math.PI / 2;
  maha.scale.set(0.84, 0.88, 0.84);
  g.add(maha);

  return g;
}

// ---------- Secondary Varied Rock-Cut Caves ----------
function buildSecondaryCave(spec: CaveSpec, mats: SharedMats): THREE.Group {
  const g = new THREE.Group();
  const w = caveLocalWidth(spec);
  const h = spec.openingH;
  const d = spec.depth;

  addChamberShell(g, w - 0.06, h - 0.06, d, mats.cavity, mats.floorStone, mats.darkRock);
  addRockFramingButtresses(g, w, h, mats.darkRock);

  if (spec.kind === 'chaitya-secondary') {
    const winR = Math.min(0.58, w * 0.28);
    [-1, 1].forEach((s) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(w * 0.28, h, 0.56), mats.carved);
      f.position.set(s * (w * 0.36), h / 2, -0.18);
      g.add(f);
    });
    const spandrel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.44, 0.28, 0.5), mats.warmCarved);
    spandrel.position.set(0, 1.85, -0.16);
    g.add(spandrel);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(winR, 0.12, 8, 20, Math.PI * 1.22), mats.warmCarved);
    arch.position.set(0, 2.48, -0.05);
    arch.rotation.z = -0.32;
    g.add(arch);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.72, 12), mats.carved);
    st.position.set(0, 0.36, -d * 0.62);
    g.add(st);
    const stCap = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.warmCarved);
    stCap.position.set(0, 0.72, -d * 0.62);
    g.add(stCap);
  } else if (spec.kind === 'vihara-two-storey') {
    const midBeam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.34, 0.72), mats.carved);
    midBeam.position.set(0, h * 0.48, -0.16);
    g.add(midBeam);
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.32, 0.72), mats.carved);
    topBeam.position.set(0, h - 0.16, -0.16);
    g.add(topBeam);
    [-w * 0.32, -w * 0.11, w * 0.11, w * 0.32].forEach((px) => {
      const p1 = makeCarvedPillar(h * 0.44, 0.085, mats.warmCarved, mats.carved, 'heavy-oct');
      p1.position.set(px, 0, -0.16);
      g.add(p1);
      const p2 = makeCarvedPillar(h * 0.44, 0.08, mats.warmCarved, mats.carved, 'lotus');
      p2.position.set(px, h * 0.52, -0.16);
      g.add(p2);
    });
  } else if (spec.kind === 'vihara-secondary') {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.28, 0.62), mats.carved);
    lintel.position.set(0, h - 0.14, -0.2);
    g.add(lintel);
    const count = spec.pillars ?? 2;
    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0 : -0.34 + (i / (count - 1)) * 0.68;
      const p = makeCarvedPillar(h - 0.28, 0.088, mats.warmCarved, mats.carved, 'lotus');
      p.position.set(frac * w, 0, -0.18);
      g.add(p);
    }
  } else {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.22, 0.46), mats.darkRock);
    lintel.position.set(0, h - 0.11, -0.22);
    g.add(lintel);
    [-w * 0.38, w * 0.38].forEach((px) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.42), mats.darkRock);
      jamb.position.set(px, h / 2, -0.22);
      g.add(jamb);
    });
  }
  return g;
}

// ---------- Multi-Species Non-Spherical Deccan Flora + Natural Basalt Talus ----------
function buildEnvironmentInstanced(root: THREE.Group, boulderMat: THREE.Material) {
  const rng = seededRng(1819);

  interface TreePt { x: number; y: number; z: number; s: number; kind: 0 | 1 | 2; }
  const treeCoords: TreePt[] = [];

  // 1. Forested plateau & sloping rear hillside (strictly behind cliff vaults & seated ON actual surface!)
  for (let i = 0; i < 124; i++) {
    const u = 0.02 + rng() * 0.96;
    const backDist = 5.4 + rng() * 9.8; // set back behind Cave 26 & Cave 1 vaults!
    const f = sampleCliffFrame(u);
    const pt = f.pos.clone().addScaledVector(f.outDir, backDist);
    const rimH = cliffRimHeight(u);
    const bFrac = Math.min(1, backDist / MASSIF_DEPTH);
    const flankTaper = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
    const ridgeNoise = fbm3(pt.x * 0.15 + 0.5, 0.8, pt.z * 0.15 - 0.4, 3) * 1.25;
    const yBase =
      bFrac < 0.52
        ? rimH + Math.sin((bFrac / 0.52) * Math.PI) * 1.65 + ridgeNoise * 0.65
        : Math.max(0.2, (rimH + 0.85) * Math.pow(1 - (bFrac - 0.52) / 0.48, 1.18) + ridgeNoise * 0.55 * (1 - (bFrac - 0.52) / 0.48));
    const edgeBlend = smoothstep(Math.min(1, Math.min(u, 1 - u) / 0.1));
    const mesaScale = (0.68 + 0.2 * edgeBlend) + (0.32 - 0.2 * edgeBlend) * Math.pow(Math.max(0, flankTaper), 0.35);
    const y = yBase * mesaScale;
    if (y > 0.8) {
      const pick = rng();
      const kind: 0 | 1 | 2 = pick < 0.42 ? 0 : pick < 0.8 ? 1 : 2;
      treeCoords.push({ x: pt.x, y: y - 0.08, z: pt.z, s: 0.72 + rng() * 0.85, kind });
    }
  }

  // 2. Canyon banks & southern ridge (keeping central overview corridor open & cave entrances unobstructed!)
  for (let i = 0; i < 64; i++) {
    const x = -24.0 + rng() * 48.0;
    const rcZ = riverCenterZ(x);
    const rw = riverHalfWidth(x);
    const onFarBank = rng() > 0.25;
    const z = onFarBank ? rcZ + rw + 1.5 + rng() * 4.5 : rcZ - rw - 2.6 - rng() * 1.2;
    if (Math.abs(x) < 14.5 && z > rcZ + 1.0) continue; // keep center overview river crystal clear!
    if (!onFarBank && Math.abs(x) < 18.2) continue; // zero trees blocking caves!
    const y = Math.max(0.08, valleyHeight(x, z));
    const kind: 0 | 1 | 2 = rng() < 0.45 ? 2 : rng() < 0.72 ? 0 : 1;
    treeCoords.push({ x, y: y - 0.08, z, s: 0.62 + rng() * 0.68, kind });
  }

  // Build organic irregular faceted leaf cluster geometry (NOT a smooth round sphere!)
  const makeLeafClusterGeo = (sx: number, sy: number, sz: number) => {
    const g = new THREE.IcosahedronGeometry(0.75, 1);
    const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const vx = pa.getX(i), vy = pa.getY(i), vz = pa.getZ(i);
      const n = 0.76 + 0.42 * Math.abs(fbm3(vx * 3.1, vy * 3.4, vz * 3.1, 2));
      pa.setXYZ(i, vx * sx * n, vy * sy * n, vz * sz * n);
    }
    g.computeVertexNormals();
    return g;
  };

  const broadPadGeo = makeLeafClusterGeo(1.45, 0.46, 1.28);
  const tallCrownGeo = makeLeafClusterGeo(0.95, 1.15, 0.88);
  const shrubGeo = makeLeafClusterGeo(0.92, 0.56, 0.86);

  const trunkGeo = new THREE.CylinderGeometry(0.09, 0.2, 1.75, 6);
  trunkGeo.translate(0, 0.87, 0);
  const trunkMat = makeMat(0x473628, { roughness: 0.96 });

  const treeOnly = treeCoords.filter((t) => t.kind !== 2);
  const shrubs = treeCoords.filter((t) => t.kind === 2);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeOnly.length);
  trunkInst.castShadow = true;

  const broadMat = makeMat(0xffffff, { roughness: 0.95 });
  const ficusList = treeOnly.filter((t) => t.kind === 0);
  const teakList = treeOnly.filter((t) => t.kind === 1);

  const ficusInst = new THREE.InstancedMesh(broadPadGeo, broadMat, ficusList.length * 3);
  const teakInst = new THREE.InstancedMesh(tallCrownGeo, broadMat, teakList.length * 2);
  const shrubInst = new THREE.InstancedMesh(shrubGeo, broadMat, shrubs.length + 62);
  ficusInst.castShadow = true;
  teakInst.castShadow = true;
  shrubInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  const leafPalette = [0x3d4b2d, 0x4b5835, 0x575f39, 0x354227, 0x62603b, 0x444e32];

  treeOnly.forEach((t, i) => {
    dummy.position.set(t.x, t.y, t.z);
    dummy.rotation.set((rng() - 0.5) * 0.16, rng() * Math.PI * 2, (rng() - 0.5) * 0.16);
    dummy.scale.set(t.s, t.s * (t.kind === 1 ? 1.18 : 0.88), t.s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
  });

  // Spreading Ficus / Banyan layered flat pads
  ficusList.forEach((t, i) => {
    const baseY = t.y + 1.48 * t.s;
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2 + rng() * 0.8;
      const off = k === 0 ? 0 : 0.65 * t.s;
      dummy.position.set(
        t.x + Math.cos(ang) * off,
        baseY + (k === 0 ? 0.34 : k === 1 ? 0.08 : -0.1) * t.s,
        t.z + Math.sin(ang) * off
      );
      dummy.rotation.set((rng() - 0.5) * 0.28, rng() * Math.PI * 2, (rng() - 0.5) * 0.28);
      const sc = k === 0 ? 0.92 : 0.72 + rng() * 0.22;
      dummy.scale.set(t.s * sc, t.s * (0.72 + rng() * 0.22), t.s * sc);
      dummy.updateMatrix();
      ficusInst.setMatrixAt(i * 3 + k, dummy.matrix);
      cTmp.setHex(leafPalette[(i + k) % leafPalette.length]).multiplyScalar(0.84 + rng() * 0.24);
      ficusInst.setColorAt(i * 3 + k, cTmp);
    }
  });

  // Tall Teak / Neem asymmetric crowns
  teakList.forEach((t, i) => {
    for (let k = 0; k < 2; k++) {
      dummy.position.set(
        t.x + (rng() - 0.5) * 0.45 * t.s,
        t.y + (k === 0 ? 1.85 : 2.55) * t.s,
        t.z + (rng() - 0.5) * 0.45 * t.s
      );
      dummy.rotation.set((rng() - 0.5) * 0.25, rng() * Math.PI * 2, (rng() - 0.5) * 0.25);
      const sc = k === 0 ? 0.88 + rng() * 0.2 : 0.65 + rng() * 0.18;
      dummy.scale.set(t.s * sc, t.s * sc * 0.95, t.s * sc * 0.88);
      dummy.updateMatrix();
      teakInst.setMatrixAt(i * 2 + k, dummy.matrix);
      cTmp.setHex(leafPalette[(i + k + 2) % leafPalette.length]).multiplyScalar(0.85 + rng() * 0.24);
      teakInst.setColorAt(i * 2 + k, cTmp);
    }
  });

  // Low gnarled Deccan scrub bushes along cliff scree, riverbanks & trail edges
  shrubs.forEach((t, i) => {
    dummy.position.set(t.x, t.y + 0.18 * t.s, t.z);
    dummy.rotation.set((rng() - 0.5) * 0.2, rng() * Math.PI * 2, (rng() - 0.5) * 0.2);
    dummy.scale.set(t.s * 0.95, t.s * 0.72, t.s * 0.85);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(i, dummy.matrix);
    cTmp.setHex(leafPalette[(i + 1) % leafPalette.length]).multiplyScalar(0.86 + rng() * 0.22);
    shrubInst.setColorAt(i, cTmp);
  });
  // Additional small scrub tufts hugging riverbanks & breaking up the open valley floor (clear of stairs!)
  let shrubIdx = shrubs.length;
  for (let k = 0; k < 62; k++) {
    const x = -22 + rng() * 44;
    const rcZ = riverCenterZ(x);
    let z: number;
    if (k < 34) {
      const side = rng() > 0.45 ? 1 : -1;
      z = rcZ + side * (riverHalfWidth(x) + 0.85 + rng() * 1.6);
    } else {
      // Sparse low grass/scrub tufts across the central rocky gorge meadow
      z = rcZ - riverHalfWidth(x) - 2.6 - rng() * 5.2;
      if (Math.hypot(x - 14.5, z + 3.0) < 3.0 || Math.hypot(x + 14.5, z + 2.0) < 3.0) {
        dummy.position.set(0, 1.0, 0);
        dummy.scale.set(0.0001, 0.0001, 0.0001);
        dummy.updateMatrix();
        shrubInst.setMatrixAt(shrubIdx, dummy.matrix);
        shrubInst.setColorAt(shrubIdx, cTmp.setHex(leafPalette[0]));
        shrubIdx++;
        continue;
      }
    }
    const y = valleyHeight(x, z);
    const s = k < 34 ? 0.42 + rng() * 0.48 : 0.34 + rng() * 0.38;
    dummy.position.set(x, y + 0.08, z);
    dummy.rotation.set(0, rng() * Math.PI * 2, 0);
    dummy.scale.set(s * 1.15, s * 0.56, s);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(shrubIdx, dummy.matrix);
    cTmp.setHex(leafPalette[(k + 4) % leafPalette.length]).multiplyScalar(0.88 + rng() * 0.2);
    shrubInst.setColorAt(shrubIdx, cTmp);
    shrubIdx++;
  }

  trunkInst.instanceMatrix.needsUpdate = true;
  ficusInst.instanceMatrix.needsUpdate = true;
  teakInst.instanceMatrix.needsUpdate = true;
  shrubInst.instanceMatrix.needsUpdate = true;
  if (ficusInst.instanceColor) ficusInst.instanceColor.needsUpdate = true;
  if (teakInst.instanceColor) teakInst.instanceColor.needsUpdate = true;
  if (shrubInst.instanceColor) shrubInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  ficusInst.computeBoundingSphere();
  teakInst.computeBoundingSphere();
  shrubInst.computeBoundingSphere();
  root.add(trunkInst, ficusInst, teakInst, shrubInst);

  // 3. Angular Deccan Basalt Boulders, Talus Scree & River Rapid Stones
  const rockGeo = new THREE.DodecahedronGeometry(0.55, 1);
  const pa = rockGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const vx = pa.getX(i), vy = pa.getY(i), vz = pa.getZ(i);
    const n = 0.78 + 0.36 * Math.abs(fbm3(vx * 3.8, vy * 3.2, vz * 3.8, 2));
    pa.setXYZ(i, vx * n, vy * n * 0.62, vz * n);
  }
  rockGeo.computeVertexNormals();

  const bCoords: { x: number; y: number; z: number; sx: number; sy: number; sz: number }[] = [];
  // Talus slopes flanking outer east/west cliff shoulders (kept clear of Cave 1, 16, 26 stair approaches!)
  for (let i = 0; i < 64; i++) {
    const u = rng() < 0.5 ? 0.005 + rng() * 0.048 : 0.942 + rng() * 0.052;
    const f = sampleCliffFrame(u);
    const pt = f.pos.clone().addScaledVector(f.inDir, 0.8 + rng() * 3.0);
    const y = valleyHeight(pt.x, pt.z);
    bCoords.push({ x: pt.x, y: y + 0.05, z: pt.z, sx: 0.65 + rng() * 1.35, sy: 0.42 + rng() * 0.9, sz: 0.65 + rng() * 1.15 });
  }
  // Sparse weathered boulders across the rocky valley terrace (away from Cave 1/16/26 camera axes)
  for (let i = 0; i < 24; i++) {
    const x = -11.5 + rng() * 23.0;
    const rcZ = riverCenterZ(x);
    const z = rcZ - riverHalfWidth(x) - 2.4 - rng() * 5.0;
    if (Math.abs(x) < 3.2 && z < -3.0) continue;
    const y = valleyHeight(x, z);
    bCoords.push({ x, y: y + 0.02, z, sx: 0.35 + rng() * 0.72, sy: 0.22 + rng() * 0.36, sz: 0.35 + rng() * 0.62 });
  }
  // Riverbank boulders & mid-stream stepping/rapid rocks
  for (let i = 0; i < 82; i++) {
    const x = -23.0 + rng() * 46.0;
    const rw = riverHalfWidth(x);
    const inStream = i % 7 === 0;
    const side = rng() > 0.5 ? 1 : -1;
    const z = inStream ? riverCenterZ(x) + (rng() - 0.5) * rw * 1.1 : riverCenterZ(x) + side * (rw - 0.1 + rng() * 1.25);
    const y = inStream ? 0.36 : valleyHeight(x, z);
    bCoords.push({ x, y: y + 0.04, z, sx: 0.42 + rng() * 0.95, sy: 0.32 + rng() * 0.55, sz: 0.42 + rng() * 0.85 });
  }
  const rockInst = new THREE.InstancedMesh(rockGeo, boulderMat, bCoords.length);
  rockInst.castShadow = true;
  rockInst.receiveShadow = true;
  bCoords.forEach((b, i) => {
    dummy.position.set(b.x, b.y, b.z);
    dummy.rotation.set(rng() * 0.5, rng() * Math.PI * 2, rng() * 0.5);
    dummy.scale.set(b.sx, b.sy, b.sz);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
  });
  rockInst.instanceMatrix.needsUpdate = true;
  rockInst.computeBoundingSphere();
  root.add(rockInst);
}

// ---------- Main Exported Builder ----------
export function buildAjantaMonument(): THREE.Group {
  const root = new THREE.Group();
  root.name = 'ajanta-caves-complex';

  // Weathered matte volcanic Deccan basalt & rock-integrated carved stone palette
  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.97,
    metalness: 0.02,
  });
  const basaltTex = makeMat(0x52483f, { roughness: 0.97, texture: 'ajantaRock', normalScale: 1.1 });
  if (basaltTex.map) {
    basaltMat.map = basaltTex.map;
    basaltMat.bumpMap = basaltTex.bumpMap;
    basaltMat.bumpScale = 0.055;
    basaltMat.normalMap = basaltTex.normalMap;
    basaltMat.normalScale = new THREE.Vector2(1.1, 1.1);
  }

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.98,
    metalness: 0.01,
  });
  const terrainRaw = makeMat(0x544a3f, { roughness: 0.98, texture: 'basalt', normalScale: 0.85 });
  if (terrainRaw.map) {
    terrainMat.map = terrainRaw.map;
    terrainMat.normalMap = terrainRaw.normalMap;
    terrainMat.normalScale = new THREE.Vector2(0.75, 0.75);
  }

  const mats: SharedMats = {
    basalt: basaltTex,
    darkRock: makeMat(0x362f29, { roughness: 0.98, texture: 'ajantaRock', normalScale: 1.0 }),
    carved: makeMat(0x635547, { roughness: 0.94, texture: 'carvedStone', normalScale: 0.92 }),
    warmCarved: makeMat(0x7c6956, { roughness: 0.88, texture: 'carvedStone', normalScale: 0.92 }),
    cavity: makeMat(0x14100d, { roughness: 1.0, doubleSide: true }),
    floorStone: makeMat(0x5e5043, { roughness: 0.94, texture: 'granite', normalScale: 0.65 }),
    mural: makeMat(0xb08f6e, {
      roughness: 0.88,
      texture: 'ajantaMural',
      normalScale: 0.55,
      doubleSide: true,
      emissive: 0x3b2416,
      emissiveIntensity: 0.22,
    }),
    ceiling: makeMat(0xa08060, {
      roughness: 0.9,
      texture: 'ajantaCeiling',
      normalScale: 0.5,
      doubleSide: true,
      emissive: 0x2b1b11,
      emissiveIntensity: 0.16,
    }),
    buddhaStone: makeMat(0x947d64, {
      roughness: 0.8,
      texture: 'carvedStone',
      normalScale: 0.8,
      emissive: 0x382414,
      emissiveIntensity: 0.18,
    }),
    haloGold: makeMat(0xc09652, {
      roughness: 0.44,
      metalness: 0.42,
      texture: 'goldLeaf',
      emissive: 0x452d12,
      emissiveIntensity: 0.14,
    }),
  };

  // Realistic deep slate-teal water using vertex color bank-to-deep gradient
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.09,
    metalness: 0.34,
  });
  const waterTex = makeMat(0x285662, { roughness: 0.09, metalness: 0.34, texture: 'water', normalScale: 0.55 });
  if (waterTex.normalMap) {
    waterMat.normalMap = waterTex.normalMap;
    waterMat.normalScale = new THREE.Vector2(0.55, 0.55);
  }
  const pathMat = makeMat(0x756656, { roughness: 0.94, texture: 'granite', normalScale: 0.65 });

  root.add(buildHorseshoeCliff(basaltMat));
  root.add(buildGorgeValleyAndRiver(terrainMat, waterMat, pathMat, mats.darkRock));

  for (const spec of CAVE_SPECS) {
    const uMid = (spec.u0 + spec.u1) * 0.5;
    const frame = sampleCliffFrame(uMid);
    let caveGrp: THREE.Group;
    switch (spec.kind) {
      case 'hero-vihara-1':
        caveGrp = buildCave1Vihara(spec, mats);
        break;
      case 'hero-vihara-2':
        caveGrp = buildCave2Vihara(spec, mats);
        break;
      case 'hero-vihara-16':
        caveGrp = buildCave16Vihara(spec, mats);
        break;
      case 'hero-chaitya-26':
        caveGrp = buildCave26Chaitya(spec, mats);
        break;
      default:
        caveGrp = buildSecondaryCave(spec, mats);
        break;
    }
    caveGrp.position.set(frame.pos.x, spec.floorY, frame.pos.z);
    caveGrp.rotation.y = frame.yaw;
    caveGrp.name = `ajanta-${spec.id}`;
    root.add(caveGrp);
  }

  buildEnvironmentInstanced(root, mats.darkRock);
  return root;
}
