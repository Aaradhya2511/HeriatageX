import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { getProceduralTexturePair, TextureKey } from './textures.ts';

/**
 * Shared architectural geometry, UV projection & PBR material helpers for HeritageX reconstructions.
 * Prioritizes true monument silhouettes, bevelled edges, recessed openings, sculpted terrain/cliffs,
 * and consistent world-scale masonry UVs over bare primitive blocks.
 */

export function makeMat(
  color: number,
  options: {
    roughness?: number;
    metalness?: number;
    transparent?: boolean;
    opacity?: number;
    doubleSide?: boolean;
    texture?: TextureKey;
    bumpScale?: number;
    normalScale?: number;
    emissive?: number;
    emissiveIntensity?: number;
  } = {}
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.84,
    metalness: options.metalness ?? 0.04,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    side: options.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });

  if (options.emissive !== undefined) {
    mat.emissive = new THREE.Color(options.emissive);
    mat.emissiveIntensity = options.emissiveIntensity ?? 0.4;
  }

  if (options.texture) {
    const pair = getProceduralTexturePair(options.texture);
    if (pair) {
      mat.map = pair.map;
      mat.bumpMap = pair.bumpMap;
      mat.bumpScale = options.bumpScale ?? 0.03;
      mat.normalMap = pair.normalMap;
      const ns = options.normalScale ?? (options.texture === 'marble' || options.texture === 'limePlaster' ? 0.42 : 0.72);
      mat.normalScale = new THREE.Vector2(ns, ns);
    }
  }
  return mat;
}

/**
 * Project world-scale box/triplanar UVs onto a BufferGeometry so brick/ashlar stone
 * courses stay identical physical size across huge plinths, arches, walls, and roofs.
 */
export function applyWorldBoxUVs(geo: THREE.BufferGeometry, unitsPerTile = 2.6): void {
  const pos = geo.attributes.position;
  if (!pos) return;
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const norm = geo.attributes.normal;
  const inv = 1 / Math.max(0.25, unitsPerTile);

  const count = pos.count;
  const uvs = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    let u: number;
    let v: number;
    if (ny >= nx && ny >= nz) {
      u = x * inv;
      v = z * inv;
    } else if (nx >= ny && nx >= nz) {
      u = z * inv;
      v = y * inv;
    } else {
      u = x * inv;
      v = y * inv;
    }
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

export function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y + h / 2, z);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addBeveledBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  bevel: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0
): THREE.Mesh {
  const b = Math.min(bevel, Math.min(w, h, d) * 0.22);
  const iw = Math.max(0.02, w - b * 2);
  const id = Math.max(0.02, d - b * 2);
  const ih = Math.max(0.02, h - b * 2);
  const shape = new THREE.Shape();
  shape.moveTo(-iw / 2, -id / 2);
  shape.lineTo(iw / 2, -id / 2);
  shape.lineTo(iw / 2, id / 2);
  shape.lineTo(-iw / 2, id / 2);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: ih,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, b, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addCyl(
  parent: THREE.Object3D,
  rt: number,
  rb: number,
  h: number,
  segs: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addCone(
  parent: THREE.Object3D,
  r: number,
  h: number,
  segs: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.ConeGeometry(r, h, segs), mat);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Stepped architectural jagati/podium plinth with base flare, recessed waist, and projecting cornice cap.
 */
export function addMouldedPlinth(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  trimMat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const baseH = h * 0.24;
  const waistH = h * 0.54;
  const capH = h * 0.22;
  addBeveledBox(g, w * 1.05, baseH, d * 1.05, Math.min(0.05, baseH * 0.2), trimMat, 0, 0, 0);
  addBox(g, w * 0.96, waistH, d * 0.96, mat, 0, baseH, 0);
  addBeveledBox(g, w * 1.06, capH, d * 1.06, Math.min(0.045, capH * 0.22), trimMat, 0, baseH + waistH, 0);
  parent.add(g);
  return g;
}

/** Multi-step projecting classical / Mughal cornice band or chhajja eave strip. */
export function addCorniceBand(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, w * 0.98, h * 0.35, d * 0.98, mat, 0, 0, 0);
  addBeveledBox(g, w * 1.03, h * 0.35, d * 1.03, Math.min(0.03, h * 0.14), mat, 0, h * 0.35, 0);
  addBox(g, w * 1.07, h * 0.3, d * 1.07, mat, 0, h * 0.7, 0);
  parent.add(g);
  return g;
}

/**
 * True chamfered-octagon Hasht-Bihisht solid block (Taj Mahal, Humayun's Tomb, Gol Gumbaz).
 * Replaces overlapping rotated squares with a single clean bevelled architectural volume.
 */
export function makeChamferedOctagon(
  size: number,
  height: number,
  mat: THREE.Material,
  chamferRatio = 0.2,
  bevel = 0.04
): THREE.Mesh {
  const half = size / 2;
  const c = size * chamferRatio;
  const shape = new THREE.Shape();
  shape.moveTo(-half + c, -half);
  shape.lineTo(half - c, -half);
  shape.lineTo(half, -half + c);
  shape.lineTo(half, half - c);
  shape.lineTo(half - c, half);
  shape.lineTo(-half + c, half);
  shape.lineTo(-half, half - c);
  shape.lineTo(-half, -half + c);
  shape.closePath();

  const b = Math.min(bevel, height * 0.08);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.05, height - b * 2),
    bevelEnabled: b > 0.005,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, b, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Real bevelled extruded wall panel pierced by an authentic architectural arch cutout.
 * Supports Mughal ogee, Gothic lancet, round Roman/Baroque, Kashmiri trefoil, and cusped multi-foil arches.
 */
export function makePointedArchPanel(
  width: number,
  height: number,
  depth: number,
  archW: number,
  archH: number,
  mat: THREE.Material,
  style: 'mughal' | 'gothic' | 'round' | 'trefoil' | 'cusped' = 'mughal',
  bevel = 0.018
): THREE.Mesh {
  const hw = width / 2;
  const ahw = Math.min(archW / 2, hw - 0.06);
  const clampedArchH = Math.min(archH, height - 0.1);
  const springY = clampedArchH * 0.54;

  const wall = new THREE.Shape();
  wall.moveTo(-hw, 0);
  wall.lineTo(hw, 0);
  wall.lineTo(hw, height);
  wall.lineTo(-hw, height);
  wall.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-ahw, 0);
  hole.lineTo(-ahw, springY);

  if (style === 'round') {
    hole.absarc(0, springY, ahw, Math.PI, 0, true);
  } else if (style === 'gothic') {
    hole.quadraticCurveTo(-ahw * 0.9, clampedArchH * 0.89, 0, clampedArchH);
    hole.quadraticCurveTo(ahw * 0.9, clampedArchH * 0.89, ahw, springY);
  } else if (style === 'trefoil') {
    const lobe = ahw * 0.45;
    hole.quadraticCurveTo(-ahw * 1.18, springY + lobe * 0.72, -ahw * 0.52, springY + lobe * 1.16);
    hole.quadraticCurveTo(0, clampedArchH * 1.05, ahw * 0.52, springY + lobe * 1.16);
    hole.quadraticCurveTo(ahw * 1.18, springY + lobe * 0.72, ahw, springY);
  } else if (style === 'cusped') {
    // 5-foil Shah Jahani / Rajput scalloped arch
    const foils = 5;
    for (let i = 0; i < foils; i++) {
      const t0 = i / foils;
      const t1 = (i + 1) / foils;
      const tm = (t0 + t1) / 2;
      const a0 = Math.PI - t0 * Math.PI;
      const a1 = Math.PI - t1 * Math.PI;
      const am = Math.PI - tm * Math.PI;
      const hSpan = clampedArchH - springY;
      const ex = Math.cos(a1) * ahw;
      const ey = springY + Math.sin(a1) * hSpan;
      const cx = Math.cos(am) * ahw * 0.84;
      const cy = springY + Math.sin(am) * hSpan * 0.88;
      if (i === 0) hole.lineTo(Math.cos(a0) * ahw, springY + Math.sin(a0) * hSpan);
      hole.quadraticCurveTo(cx, cy, ex, ey);
    }
  } else {
    hole.bezierCurveTo(
      -ahw,
      springY + (clampedArchH - springY) * 0.55,
      -ahw * 0.34,
      clampedArchH * 0.92,
      0,
      clampedArchH
    );
    hole.bezierCurveTo(
      ahw * 0.34,
      clampedArchH * 0.92,
      ahw,
      springY + (clampedArchH - springY) * 0.55,
      ahw,
      springY
    );
  }

  hole.lineTo(ahw, 0);
  hole.closePath();
  wall.holes.push(hole);

  const b = Math.min(bevel, depth * 0.14);
  const geo = new THREE.ExtrudeGeometry(wall, {
    depth: Math.max(0.02, depth - b * 2),
    bevelEnabled: b > 0.004,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 1,
    curveSegments: 14,
  });
  geo.translate(0, 0, -(depth - b * 2) / 2);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Open pillared/arched gallery row composed of real cutout arch panels.
 */
export function addArcadeRow(
  parent: THREE.Object3D,
  count: number,
  bayWidth: number,
  height: number,
  depth: number,
  archW: number,
  archH: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0,
  style: 'mughal' | 'gothic' | 'round' | 'trefoil' | 'cusped' = 'mughal'
): THREE.Group {
  const row = new THREE.Group();
  row.position.set(x, y, z);
  row.rotation.y = rotY;
  const totalW = count * bayWidth;
  for (let i = 0; i < count; i++) {
    const bx = -totalW / 2 + bayWidth * (i + 0.5);
    const panel = makePointedArchPanel(bayWidth, height, depth, archW, archH, mat, style);
    panel.position.set(bx, 0, 0);
    row.add(panel);
  }
  parent.add(row);
  return row;
}

/** Framed recessed architectural window bay with sill, mullions & dark interior cavity. */
export function addWindowBay(
  parent: THREE.Object3D,
  w: number,
  h: number,
  depth: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  style: 'mughal' | 'gothic' | 'round' | 'rect' = 'gothic',
  mullions = 1,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  // Recessed interior glass/shadow backing
  addBox(g, w * 0.78, h * 0.84, 0.06, glassMat, 0, h * 0.06, -depth * 0.28);

  if (style === 'rect') {
    addBox(g, w, h * 0.1, depth, frameMat, 0, 0, 0);
    addBox(g, w * 1.12, h * 0.1, depth * 1.25, frameMat, 0, h * 0.9, 0);
    addBox(g, w * 0.14, h, depth, frameMat, -w * 0.43, 0, 0);
    addBox(g, w * 0.14, h, depth, frameMat, w * 0.43, 0, 0);
  } else {
    const frame = makePointedArchPanel(w, h, depth, w * 0.66, h * 0.82, frameMat, style, 0.012);
    g.add(frame);
    // Projecting stone sill
    addBeveledBox(g, w * 1.14, h * 0.09, depth * 1.38, 0.012, frameMat, 0, -h * 0.04, depth * 0.12);
  }

  // Slender interior stone mullions
  for (let m = 1; m <= mullions; m++) {
    const mx = -w * 0.33 + (m / (mullions + 1)) * w * 0.66;
    addBox(g, Math.max(0.035, w * 0.05), h * 0.76, depth * 0.45, frameMat, mx, h * 0.05, -depth * 0.05);
  }
  parent.add(g);
  return g;
}

/** Authentic Gothic rose / wheel tracery window (CSMT Mumbai, Se Cathedral, Bom Jesus). */
export function addRoseWindow(
  parent: THREE.Object3D,
  radius: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  spokes = 12,
  x = 0,
  y = 0,
  z = 0,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const backing = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.92, 24), glassMat);
  backing.position.z = -0.05;
  g.add(backing);

  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.12, 10, 32), frameMat);
  outerRim.castShadow = true;
  g.add(outerRim);

  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.38, radius * 0.06, 8, 24), frameMat);
  innerRim.position.z = 0.03;
  g.add(innerRim);

  const spokeGeo = new THREE.CylinderGeometry(radius * 0.032, radius * 0.032, radius * 1.85, 6);
  const inst = new THREE.InstancedMesh(spokeGeo, frameMat, Math.max(4, spokes / 2));
  const dummy = new THREE.Object3D();
  const half = Math.max(4, spokes / 2);
  for (let i = 0; i < half; i++) {
    dummy.position.set(0, 0, 0.02);
    dummy.rotation.set(0, 0, (i / half) * Math.PI);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  g.add(inst);

  parent.add(g);
  return g;
}

/** Articulated classical/temple column with stepped base, tapered shaft, neck ring & capital. */
export function addClusteredPillar(
  parent: THREE.Object3D,
  h: number,
  r: number,
  shaftMat: THREE.Material,
  capMat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  addBox(g, r * 3.1, h * 0.1, r * 3.1, capMat, 0, 0, 0);
  addCyl(g, r * 1.25, r * 1.4, h * 0.06, 10, capMat, 0, h * 0.1, 0);
  addCyl(g, r * 0.9, r * 1.06, h * 0.68, 10, shaftMat, 0, h * 0.16, 0);
  addCyl(g, r * 1.22, r * 0.94, h * 0.08, 10, capMat, 0, h * 0.84, 0);
  addBox(g, r * 3.2, h * 0.08, r * 3.2, capMat, 0, h * 0.92, 0);
  parent.add(g);
  return g;
}

/** Bulbous Mughal / Indo-Islamic onion dome using LatheGeometry with optional inverted lotus collar. */
export function makeOnionDome(
  radius: number,
  height: number,
  mat: THREE.Material,
  collarMat?: THREE.Material
): THREE.Group | THREE.Mesh {
  const pts: THREE.Vector2[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r: number;
    if (t < 0.24) {
      r = radius * (0.76 + 0.31 * Math.sin((t / 0.24) * (Math.PI / 2)));
    } else if (t < 0.84) {
      const u = (t - 0.24) / 0.6;
      r = radius * 1.07 * Math.cos(u * (Math.PI / 2));
    } else {
      const u = (t - 0.84) / 0.16;
      r = radius * 0.11 * (1 - u);
    }
    pts.push(new THREE.Vector2(Math.max(0.006, r), t * height));
  }
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  if (!collarMat) return mesh;

  const g = new THREE.Group();
  g.add(mesh);
  const lotus = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.25, height * 0.14, 14), collarMat);
  lotus.rotation.x = Math.PI;
  lotus.position.y = height * 0.94;
  lotus.castShadow = true;
  g.add(lotus);
  return g;
}

/** Ribbed/fluted monumental dome with meridian ribs and carved base collar. */
export function makeRibbedDome(
  radius: number,
  height: number,
  ribs: number,
  mat: THREE.Material,
  ribMat: THREE.Material,
  bulbous = true
): THREE.Group {
  const g = new THREE.Group();
  const pts: THREE.Vector2[] = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r: number;
    if (bulbous) {
      if (t < 0.24) {
        r = radius * (0.78 + 0.29 * Math.sin((t / 0.24) * (Math.PI / 2)));
      } else if (t < 0.85) {
        r = radius * 1.07 * Math.cos(((t - 0.24) / 0.61) * (Math.PI / 2));
      } else {
        r = radius * 0.095 * (1 - (t - 0.85) / 0.15);
      }
    } else {
      const ang = t * (Math.PI / 2);
      r = Math.max(0.01, Math.cos(ang) * radius);
    }
    pts.push(new THREE.Vector2(Math.max(0.008, r), t * height));
  }
  const core = new THREE.Mesh(new THREE.LatheGeometry(pts, Math.max(28, ribs * 2)), mat);
  core.castShadow = true;
  core.receiveShadow = true;
  g.add(core);

  const ribCurvePts = pts.slice(0, steps - 1).map((p) => new THREE.Vector3(p.x * 1.018, p.y, 0));
  const curve = new THREE.CatmullRomCurve3(ribCurvePts);
  const ribGeo = new THREE.TubeGeometry(curve, 18, Math.max(0.016, radius * 0.022), 5, false);

  const inst = new THREE.InstancedMesh(ribGeo, ribMat, ribs);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < ribs; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, (i / ribs) * Math.PI * 2, 0);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = true;
  g.add(inst);

  const band = new THREE.Mesh(
    new THREE.TorusGeometry(pts[0].x * 1.01, Math.max(0.03, radius * 0.034), 8, Math.max(24, ribs * 2)),
    ribMat
  );
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.02;
  g.add(band);
  return g;
}

/** Star-fluted sandstone shaft (Qutb Minar signature alternating rounded & angular ribs). */
export function makeStarFlutedShaft(
  rt: number,
  rb: number,
  h: number,
  flutes: number,
  mat: THREE.Material
): THREE.Mesh {
  const segs = flutes * 4;
  const geo = new THREE.CylinderGeometry(rt, rb, h, segs, 6, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.01) continue;
    const ang = Math.atan2(z, x);
    // Alternating round lobe & crisp angular wedge mimicking Qutb Minar storeys
    const wave = Math.sin(ang * flutes);
    const scale = 1 + (wave > 0 ? wave * 0.075 : Math.sign(wave) * Math.abs(wave) * 0.055);
    pos.setX(i, x * scale);
    pos.setZ(i, z * scale);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Genuine 3D carved spoked chariot wheel (for Konark Sun Temple & Hampi Stone Chariot).
 */
export function makeSpokedWheel(
  radius: number,
  thickness: number,
  spokes: number,
  mat: THREE.Material,
  hubMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, thickness * 0.55, 10, 28), mat);
  rim.castShadow = true;
  rim.receiveShadow = true;
  g.add(rim);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.56, thickness * 0.24, 8, 24), hubMat);
  g.add(inner);
  const spokeGeo = new THREE.CylinderGeometry(thickness * 0.14, thickness * 0.2, radius * 1.88, 6);
  const inst = new THREE.InstancedMesh(spokeGeo, mat, spokes);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < spokes; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, (i / spokes) * Math.PI);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = true;
  g.add(inst);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.22, radius * 0.26, thickness * 1.85, 12), hubMat);
  hub.rotation.x = Math.PI / 2;
  hub.castShadow = true;
  g.add(hub);
  return g;
}

/**
 * Continuous organic stratified basalt cliff arc (zero box seams!) for Ajanta Caves & gorges.
 */
export function makeContinuousCliffArc(
  innerR: number,
  outerR: number,
  heightFn: (t: number) => number,
  arcStart: number,
  arcEnd: number,
  segs: number,
  strataSteps: number,
  cliffMat: THREE.Material,
  topMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const wallGeo = new THREE.BufferGeometry();
  const positions: number[] = [];
  const indices: number[] = [];

  const rows = strataSteps + 1;
  const cols = segs + 1;

  // Inner cliff face (front-facing toward canyon) with natural horizontal basalt strata ledges
  for (let r = 0; r < rows; r++) {
    const v = r / strataSteps;
    const strataIndent = Math.sin(v * Math.PI * strataSteps * 1.0) * 0.16;
    for (let c = 0; c < cols; c++) {
      const t = c / segs;
      const ang = arcStart + t * (arcEnd - arcStart);
      const h = heightFn(t);
      const jitter =
        Math.sin(t * 21.3 + v * 5.7) * 0.18 + Math.cos(t * 11.4 - v * 9.2) * 0.12;
      const rad = innerR + (v * 0.55) + strataIndent + jitter;
      positions.push(Math.cos(ang) * rad, v * h, -Math.sin(ang) * rad);
    }
  }
  for (let r = 0; r < strataSteps; r++) {
    for (let c = 0; c < segs; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const cIdx = a + cols;
      const d = cIdx + 1;
      indices.push(a, cIdx, b, b, cIdx, d);
    }
  }

  // Outer back shell so cliff reads as a solid mountain massif from every orbit angle
  const backOffset = positions.length / 3;
  for (let r = 0; r < rows; r++) {
    const v = r / strataSteps;
    for (let c = 0; c < cols; c++) {
      const t = c / segs;
      const ang = arcStart + t * (arcEnd - arcStart);
      const h = heightFn(t) * (1.02 + Math.sin(t * 9.1) * 0.08);
      const rad = outerR + Math.sin(t * 13.7 + v * 4.2) * 0.35;
      positions.push(Math.cos(ang) * rad, v * h, -Math.sin(ang) * rad);
    }
  }
  for (let r = 0; r < strataSteps; r++) {
    for (let c = 0; c < segs; c++) {
      const a = backOffset + r * cols + c;
      const b = a + 1;
      const cIdx = a + cols;
      const d = cIdx + 1;
      indices.push(a, b, cIdx, b, d, cIdx);
    }
  }

  // Side end-caps closing horseshoe rock ends
  const closeEnd = (c: number, flip: boolean) => {
    for (let r = 0; r < strataSteps; r++) {
      const f0 = r * cols + c;
      const f1 = (r + 1) * cols + c;
      const b0 = backOffset + r * cols + c;
      const b1 = backOffset + (r + 1) * cols + c;
      if (flip) indices.push(f0, b0, f1, f1, b0, b1);
      else indices.push(f0, f1, b0, f1, b1, b0);
    }
  };
  closeEnd(0, false);
  closeEnd(segs, true);

  wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  wallGeo.setIndex(indices);
  applyWorldBoxUVs(wallGeo, 3.2);
  wallGeo.computeVertexNormals();
  const cliffMesh = new THREE.Mesh(wallGeo, cliffMat);
  cliffMesh.castShadow = true;
  cliffMesh.receiveShadow = true;
  g.add(cliffMesh);

  // Forested upper sloping plateau ridge cap
  const topGeo = new THREE.BufferGeometry();
  const tPos: number[] = [];
  const tIdx: number[] = [];
  for (let c = 0; c < cols; c++) {
    const t = c / segs;
    const ang = arcStart + t * (arcEnd - arcStart);
    const h = heightFn(t);
    const rIn = innerR + 0.5 + Math.sin(t * 21.3 + 5.7) * 0.16;
    const rOut = outerR + Math.sin(t * 13.7 + 4.2) * 0.35;
    tPos.push(Math.cos(ang) * rIn, h, -Math.sin(ang) * rIn);
    tPos.push(Math.cos(ang) * ((rIn + rOut) * 0.5), h + 0.72 + Math.sin(t * 17) * 0.25, -Math.sin(ang) * ((rIn + rOut) * 0.5));
    tPos.push(Math.cos(ang) * rOut, h * 1.02 + Math.sin(t * 9.1) * 0.08 * h, -Math.sin(ang) * rOut);
  }
  for (let c = 0; c < segs; c++) {
    const i0 = c * 3;
    const i1 = (c + 1) * 3;
    tIdx.push(i0, i0 + 1, i1, i1, i0 + 1, i1 + 1);
    tIdx.push(i0 + 1, i0 + 2, i1 + 1, i1 + 1, i0 + 2, i1 + 2);
  }
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(tPos, 3));
  topGeo.setIndex(tIdx);
  applyWorldBoxUVs(topGeo, 3.8);
  topGeo.computeVertexNormals();
  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  g.add(topMesh);

  return g;
}

/**
 * Irregular contoured rocky mesa/plateau extruded in tapering stratified rock tiers.
 * Replaces generic stacked 12-sided "wedding-cake" cylinders on hill forts!
 */
export function makeContouredMesa(
  points: [number, number][],
  height: number,
  strataLayers: number,
  cliffMat: THREE.Material,
  topMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const lh = height / strataLayers;

  for (let i = 0; i < strataLayers; i++) {
    const t = i / Math.max(1, strataLayers - 1);
    const scale = 1.0 - t * 0.2 + (i % 2 === 0 ? 0.025 : -0.015);
    const shape = new THREE.Shape();
    points.forEach(([px, pz], idx) => {
      const sx = px * scale;
      const sz = -pz * scale;
      if (idx === 0) shape.moveTo(sx, sz);
      else shape.lineTo(sx, sz);
    });
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: lh,
      bevelEnabled: true,
      bevelSize: 0.14,
      bevelThickness: 0.08,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    applyWorldBoxUVs(geo, 3.4);
    const mesh = new THREE.Mesh(geo, i === strataLayers - 1 ? topMat : cliffMat);
    mesh.position.y = i * lh;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
  }
  return g;
}

/** Ribbed glazed wrought-iron vaulted station train shed (CSMT Mumbai). */
export function makeVaultedTrainShed(
  width: number,
  length: number,
  height: number,
  ribs: number,
  ironMat: THREE.Material,
  glassMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  // Translucent arched skylight glass vault
  const vaultGeo = new THREE.CylinderGeometry(1, 1, length, 24, 1, true, 0, Math.PI);
  vaultGeo.rotateZ(Math.PI / 2);
  vaultGeo.scale(1, height, width / 2);
  vaultGeo.rotateY(Math.PI / 2);
  const vault = new THREE.Mesh(vaultGeo, glassMat);
  vault.castShadow = false;
  vault.receiveShadow = true;
  g.add(vault);

  // Curved steel arch truss ribs spanning across width along length
  for (let i = 0; i < ribs; i++) {
    const zPos = -length / 2 + (i / (ribs - 1)) * length;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 16; s++) {
      const a = (s / 16) * Math.PI;
      pts.push(new THREE.Vector3(Math.cos(a) * (width / 2), Math.sin(a) * height, zPos));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.08, 6, false), ironMat);
    rib.castShadow = true;
    g.add(rib);
  }

  // Longitudinal purlin beams tying ribs together
  [0.25, 0.5, 0.75].forEach((f) => {
    const a = f * Math.PI;
    const px = Math.cos(a) * (width / 2);
    const py = Math.sin(a) * height;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, length), ironMat);
    beam.position.set(px, py, 0);
    g.add(beam);
  });

  // Lower cast-iron support stanchions along both sides
  for (let i = 0; i < ribs; i++) {
    const zPos = -length / 2 + (i / (ribs - 1)) * length;
    addCyl(g, 0.09, 0.11, 2.0, 8, ironMat, -width / 2, -2.0, zPos);
    addCyl(g, 0.09, 0.11, 2.0, 8, ironMat, width / 2, -2.0, zPos);
  }
  return g;
}

/** Multi-part sculpted Indian temple elephant (Ellora Kailasa, Konark, Hampi). */
export function makeSculptedElephant(scale: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  // Rounded barrel torso
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.45 * scale, 12, 10), mat);
  body.scale.set(0.88, 0.85, 1.38);
  body.position.set(0, 0.65 * scale, 0);
  body.castShadow = true;
  g.add(body);

  // Domed head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3 * scale, 10, 8), mat);
  head.scale.set(0.95, 1.05, 1.0);
  head.position.set(0, 0.85 * scale, 0.58 * scale);
  head.castShadow = true;
  g.add(head);

  // Broad flat ears
  [-0.28, 0.28].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.06 * scale, 0.36 * scale, 0.28 * scale), mat);
    ear.position.set(ex * scale, 0.88 * scale, 0.45 * scale);
    ear.rotation.y = ex > 0 ? 0.35 : -0.35;
    g.add(ear);
  });

  // Curving trunk
  const tCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.78 * scale, 0.8 * scale),
    new THREE.Vector3(0, 0.48 * scale, 0.96 * scale),
    new THREE.Vector3(0, 0.24 * scale, 0.82 * scale),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 8, 0.085 * scale, 7, false), mat);
  trunk.castShadow = true;
  g.add(trunk);

  // 4 sturdy columnar legs
  [
    [-0.22, -0.36],
    [0.22, -0.36],
    [-0.22, 0.32],
    [0.22, 0.32],
  ].forEach(([lx, lz]) => {
    addCyl(g, 0.1 * scale, 0.12 * scale, 0.55 * scale, 8, mat, lx * scale, 0, lz * scale);
  });
  return g;
}

/** Multi-part sculpted rearing chariot horse (Konark Sun Temple). */
export function makeSculptedHorse(scale: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  // Angled torso facing +X
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * scale, 0.24 * scale, 0.92 * scale, 10), mat);
  torso.rotation.z = Math.PI / 2 - 0.28;
  torso.position.set(0, 0.62 * scale, 0);
  torso.castShadow = true;
  g.add(torso);
  // Arched neck & head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.17 * scale, 0.52 * scale, 8), mat);
  neck.position.set(0.4 * scale, 0.92 * scale, 0);
  neck.rotation.z = -0.38;
  neck.castShadow = true;
  g.add(neck);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32 * scale, 0.16 * scale, 0.16 * scale), mat);
  snout.position.set(0.58 * scale, 1.12 * scale, 0);
  snout.rotation.z = -0.2;
  g.add(snout);
  // Hind legs firmly grounded
  [-0.12, 0.12].forEach((lz) => {
    addCyl(g, 0.06 * scale, 0.07 * scale, 0.56 * scale, 6, mat, -0.36 * scale, 0, lz * scale);
    // Rearing forelegs
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * scale, 0.06 * scale, 0.48 * scale, 6), mat);
    fore.position.set(0.36 * scale, 0.46 * scale, lz * scale);
    fore.rotation.z = -0.75;
    g.add(fore);
  });
  return g;
}

/** Multi-part reclining sacred Nandi bull silhouette (Brihadisvara, Lepakshi). */
export function makeSculptedNandi(scale: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.48 * scale, 12, 10), mat);
  body.scale.set(0.85, 0.72, 1.38);
  body.position.set(0, 0.34 * scale, 0);
  body.castShadow = true;
  g.add(body);
  // Prominent hump
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.26 * scale, 10, 8), mat);
  hump.scale.set(0.82, 1.05, 0.85);
  hump.position.set(0, 0.68 * scale, 0.28 * scale);
  g.add(hump);
  // Head facing +Z
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32 * scale, 0.28 * scale, 0.48 * scale), mat);
  head.position.set(0, 0.56 * scale, 0.76 * scale);
  head.rotation.x = 0.22;
  g.add(head);
  // Curved horns
  [-0.14, 0.14].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.04 * scale, 0.24 * scale, 6), mat);
    horn.position.set(hx * scale, 0.74 * scale, 0.68 * scale);
    horn.rotation.z = hx > 0 ? -0.4 : 0.4;
    g.add(horn);
  });
  return g;
}

/** Crenellated battlement merlon parapet row along segment (x1,z1) -> (x2,z2) at height y. */
export function addMerlonRow(
  parent: THREE.Object3D,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  y: number,
  count: number,
  merlonW: number,
  merlonH: number,
  merlonD: number,
  mat: THREE.Material
): void {
  if (count <= 0) return;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const rotY = -Math.atan2(dz, dx);
  const geo = new THREE.BoxGeometry(merlonW, merlonH, merlonD);
  const inst = new THREE.InstancedMesh(geo, mat, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    dummy.position.set(x1 + dx * t, y + merlonH / 2, z1 + dz * t);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = true;
  inst.receiveShadow = true;
  parent.add(inst);
}

/**
 * Articulated Rajput / Mughal Jharokha projecting balcony window with corbel brackets,
 * optional semi-octagonal face, jali screen recess, overhanging chhajja eave & bangla/dome cap.
 */
export function addJharokhaBay(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  stoneMat: THREE.Material,
  trimMat: THREE.Material,
  screenMat: THREE.Material,
  rotY = 0,
  withDome = true,
  octagonal = false
): THREE.Group {
  const j = new THREE.Group();
  j.position.set(x, y, z);
  j.rotation.y = rotY;
  // Bracketed corbel base
  addBeveledBox(j, w * 0.9, h * 0.14, d * 0.72, 0.015, trimMat, 0, -h * 0.14, d * 0.36);
  if (octagonal) {
    // Semi-octagonal projecting bay typical of Hawa Mahal & Mehrangarh
    addCyl(j, w * 0.5, w * 0.5, h * 0.78, 6, stoneMat, 0, 0, d * 0.35);
    addBox(j, w * 0.45, h * 0.48, 0.08, screenMat, 0, h * 0.15, d * 0.8);
    addCyl(j, w * 0.44, w * 0.64, h * 0.16, 6, trimMat, 0, h * 0.78, d * 0.35);
  } else {
    addBeveledBox(j, w, h * 0.78, d, 0.015, stoneMat, 0, 0, d * 0.5);
    addBox(j, w * 0.64, h * 0.54, 0.08, screenMat, 0, h * 0.13, d + 0.005);
    addBeveledBox(j, w * 1.18, h * 0.12, d * 1.28, 0.015, trimMat, 0, h * 0.78, d * 0.54);
  }
  if (withDome) {
    const cap = makeOnionDome(w * 0.38, h * 0.38, stoneMat, trimMat);
    cap.position.set(0, h * 0.9, octagonal ? d * 0.35 : d * 0.5);
    j.add(cap);
  }
  parent.add(j);
  return j;
}

/** Deterministic vertex-displaced rock boulder or cliff massif. */
export function addSculptedRock(
  parent: THREE.Object3D,
  radius: number,
  sx: number,
  sy: number,
  sz: number,
  seed: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const geo = new THREE.IcosahedronGeometry(radius, 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n =
      Math.sin(vx * 2.1 + seed * 1.3) * 0.13 +
      Math.cos(vy * 3.4 + seed * 2.1) * 0.1 +
      Math.sin(vz * 2.7 - seed * 0.8) * 0.11;
    const strata = Math.sin(vy * 5.2 + seed) * 0.045;
    const f = 1 + n + strata;
    pos.setXYZ(i, vx * sx * f, vy * sy * f, vz * sz * f);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Drooping curved Bangla / Chala roof characteristic of Bishnupur, Amber Fort, Hawa Mahal & Rang Ghar. */
export function addCurvedBanglaRoof(
  parent: THREE.Object3D,
  w: number,
  d: number,
  h: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const segX = 18;
  const segZ = 10;
  const geo = new THREE.BoxGeometry(w, h, d, segX, 1, segZ);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const nx = vx / (w / 2);
    const nz = vz / (d / 2);
    const droop = -0.3 * h * nx * nx;
    if (vy > 0) {
      const arch = Math.cos(nz * (Math.PI / 2)) * h * 0.8;
      pos.setY(i, arch + droop);
    } else {
      pos.setY(i, droop * 0.85);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y + h * 0.25, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Slender sculpted Mughal garden cypress tree. */
export function addCypressTree(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  scale = 1
): void {
  const trunkMat = makeMat(0x4b3324, { roughness: 0.95 });
  const leafMat = makeMat(0x274729, { roughness: 0.92 });
  addCyl(parent, 0.04 * scale, 0.06 * scale, 0.35 * scale, 6, trunkMat, x, y, z);
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.23 * scale, 1.85 * scale, 10), leafMat);
  body.position.set(x, y + 1.15 * scale, z);
  body.castShadow = true;
  body.receiveShadow = true;
  parent.add(body);
  const lower = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 8, 6), leafMat);
  lower.scale.set(1, 1.65, 1);
  lower.position.set(x, y + 0.68 * scale, z);
  lower.castShadow = true;
  parent.add(lower);
}

/** Authentic Sanchi-style carved Torana gateway with curved triple architraves & scroll volutes. */
export function addToranaGate(
  parent: THREE.Object3D,
  stoneMat: THREE.Material,
  darkMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0
): THREE.Group {
  const tg = new THREE.Group();
  tg.position.set(x, y, z);
  tg.rotation.y = rotY;
  [-0.82, 0.82].forEach((px) => {
    addBeveledBox(tg, 0.3, 3.15, 0.3, 0.02, stoneMat, px, 0, 0);
    addBeveledBox(tg, 0.44, 0.3, 0.44, 0.02, darkMat, px, 1.85, 0);
    addBeveledBox(tg, 0.38, 0.24, 0.38, 0.02, darkMat, px, 2.98, 0);
  });
  [2.12, 2.62, 3.12].forEach((ay, idx) => {
    const span = 2.68 - idx * 0.14;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(span, 0.22, 0.24, 16, 1, 1), darkMat);
    const bPos = beam.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bPos.count; i++) {
      const bx = bPos.getX(i);
      const t = bx / (span / 2);
      const archLift = (1 - t * t) * 0.18;
      bPos.setY(i, bPos.getY(i) + archLift);
    }
    beam.geometry.computeVertexNormals();
    beam.position.set(0, ay, 0);
    beam.castShadow = true;
    tg.add(beam);
    [-span / 2 - 0.04, span / 2 + 0.04].forEach((vx) => {
      const vol = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.28, 12), stoneMat);
      vol.rotation.x = Math.PI / 2;
      vol.position.set(vx, ay + 0.02, 0);
      vol.castShadow = true;
      tg.add(vol);
    });
  });
  [-0.55, 0, 0.55].forEach((sx) => {
    addBox(tg, 0.14, 1.15, 0.18, stoneMat, sx, 2.15, 0);
  });
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 18), stoneMat);
  wheel.position.set(0, 3.68, 0);
  wheel.castShadow = true;
  tg.add(wheel);
  parent.add(tg);
  return tg;
}

/** Curvilinear pancharatha Nagara Shikhara spire (Rekha-prasada) with smooth bhumi-amalaka rhythm. */
export function makeNagaraSpire(
  baseWidth: number,
  height: number,
  mat: THREE.Material,
  trimMat: THREE.Material,
  accentMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const layers = 13;
  let y = 0;
  const layerH = height / layers;
  for (let i = 0; i < layers; i++) {
    const t = i / layers;
    const curve = Math.pow(1 - t * 0.85, 0.7);
    const w = baseWidth * curve;
    // Main bevelled ratha core
    addBeveledBox(g, w, layerH * 0.94, w, Math.min(0.03, w * 0.03), i % 2 === 0 ? mat : trimMat, 0, y, 0);
    // Projecting central raha & pratiratha vertical ribs creating unmistakable curvilinear silhouette
    addBox(g, w * 0.44, layerH * 0.96, w * 1.16, mat, 0, y, 0);
    addBox(g, w * 1.16, layerH * 0.96, w * 0.44, mat, 0, y, 0);
    if (i < 10) {
      addBox(g, w * 0.78, layerH * 0.86, w * 1.09, trimMat, 0, y + layerH * 0.04, 0);
      addBox(g, w * 1.09, layerH * 0.86, w * 0.78, trimMat, 0, y + layerH * 0.04, 0);
    }
    y += layerH;
  }
  addCyl(g, baseWidth * 0.16, baseWidth * 0.21, layerH * 0.58, 16, trimMat, 0, y, 0);
  const amalaka = new THREE.Mesh(
    new THREE.TorusGeometry(baseWidth * 0.25, baseWidth * 0.095, 10, 20),
    trimMat
  );
  amalaka.rotation.x = Math.PI / 2;
  amalaka.position.y = y + layerH * 0.76;
  amalaka.castShadow = true;
  g.add(amalaka);
  addCyl(
    g,
    0.02,
    baseWidth * 0.095,
    layerH * 1.25,
    12,
    accentMat || makeMat(0xdcb045, { roughness: 0.24, metalness: 0.85, texture: 'goldLeaf' }),
    0,
    y + layerH * 1.02,
    0
  );
  return g;
}

/** Articulated pyramidal Dravidian Vimana with corner kutas, central salas & octagonal kumbham. */
export function makeDravidianVimana(
  baseWidth: number,
  tiers: number,
  tierHeight: number,
  mat: THREE.Material,
  trimMat: THREE.Material,
  goldMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  let y = 0;
  for (let i = 0; i < tiers; i++) {
    const t = i / Math.max(1, tiers - 1);
    const w = THREE.MathUtils.lerp(baseWidth, baseWidth * 0.34, t);
    addBeveledBox(g, w, tierHeight, w, Math.min(0.025, tierHeight * 0.08), i % 2 === 0 ? mat : trimMat, 0, y, 0);
    addCorniceBand(g, w, tierHeight * 0.22, w, trimMat, 0, y + tierHeight * 0.78, 0);
    // Corner miniature kuta shrines + mid-edge barrel sala caps accentuating Dravidian tala rhythm
    if (tiers >= 3 && i < tiers - 1) {
      const k = Math.max(0.14, w * 0.16);
      [-1, 1].forEach((sx) => {
        [-1, 1].forEach((sz) => {
          addBeveledBox(g, k, tierHeight * 0.44, k, 0.012, mat, sx * (w * 0.44), y + tierHeight * 0.22, sz * (w * 0.44));
          addCone(g, k * 0.62, tierHeight * 0.24, 4, trimMat, sx * (w * 0.44), y + tierHeight * 0.66, sz * (w * 0.44));
        });
      });
      // Mid-side sala miniature roofs
      if (w > 1.3) {
        addBarrelVault(g, k * 0.75, k * 1.65, tierHeight * 0.24, trimMat, 0, y + tierHeight * 0.56, w * 0.46, 'x', 10);
        addBarrelVault(g, k * 0.75, k * 1.65, tierHeight * 0.24, trimMat, 0, y + tierHeight * 0.56, -w * 0.46, 'x', 10);
        addBarrelVault(g, k * 0.75, k * 1.65, tierHeight * 0.24, trimMat, w * 0.46, y + tierHeight * 0.56, 0, 'z', 10);
        addBarrelVault(g, k * 0.75, k * 1.65, tierHeight * 0.24, trimMat, -w * 0.46, y + tierHeight * 0.56, 0, 'z', 10);
      }
    }
    y += tierHeight;
  }
  addCyl(g, baseWidth * 0.14, baseWidth * 0.18, tierHeight * 0.45, 8, mat, 0, y, 0);
  const kumbh = makeOnionDome(baseWidth * 0.24, tierHeight * 1.25, trimMat);
  kumbh.position.y = y + tierHeight * 0.35;
  g.add(kumbh);
  const kalMat = goldMat || makeMat(0xdca83e, { roughness: 0.22, metalness: 0.86, texture: 'goldLeaf' });
  addCyl(g, 0.025, baseWidth * 0.065, tierHeight * 0.98, 8, kalMat, 0, y + tierHeight * 1.52, 0);
  return g;
}

/** Classic South Indian rectangular stepped Gopuram gateway tower with sculpted sala crest. */
export function makeGopuram(
  width: number,
  depth: number,
  height: number,
  tiers: number,
  baseMat: THREE.Material,
  towerMat: THREE.Material,
  accentMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const darkPassageMat = makeMat(0x1b1410, { roughness: 1 });
  const kalashaGoldMat = makeMat(0xe2b644, { roughness: 0.24, metalness: 0.85, texture: 'goldLeaf' });
  const baseH = height * 0.28;

  addBeveledBox(g, width, baseH, depth, 0.04, baseMat, 0, 0, 0);
  addBox(g, width * 0.34, baseH * 0.74, depth * 1.08, darkPassageMat, 0, 0, 0);
  addCorniceBand(g, width * 1.02, baseH * 0.16, depth * 1.04, accentMat, 0, baseH * 0.86, 0);

  let y = baseH;
  const th = (height * 0.6) / tiers;
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers;
    const w = THREE.MathUtils.lerp(width * 0.94, width * 0.44, t);
    const d = THREE.MathUtils.lerp(depth * 0.9, depth * 0.38, t);
    addBeveledBox(g, w, th, d, 0.02, i % 2 === 0 ? towerMat : accentMat, 0, y, 0);
    addCorniceBand(g, w, th * 0.22, d, baseMat, 0, y + th * 0.78, 0);
    // Miniature pilaster reliefs on front/back faces
    if (w > 1.4) {
      [-w * 0.3, 0, w * 0.3].forEach((px) => {
        addBox(g, 0.1, th * 0.7, d + 0.08, baseMat, px, y + 0.04, 0);
      });
    }
    y += th;
  }
  const crestW = width * 0.46;
  addBarrelVault(g, depth * 0.42, crestW, depth * 0.28, towerMat, 0, y, 0, 'x', 16);
  for (let k = -2; k <= 2; k++) {
    addCyl(
      g,
      0.018,
      0.055,
      height * 0.088,
      8,
      kalashaGoldMat,
      k * (crestW * 0.18),
      y + depth * 0.26,
      0
    );
  }
  return g;
}

/** Mughal / Rajput Chhatri kiosk pavilion with stepped plinth, chhajja eaves & bulbous dome. */
export function makeChhatri(
  radius: number,
  pillarHeight: number,
  stoneMat: THREE.Material,
  accentMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  addCyl(g, radius * 1.05, radius * 1.14, radius * 0.22, 8, stoneMat, 0, 0, 0);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    addCyl(
      g,
      radius * 0.075,
      radius * 0.095,
      pillarHeight,
      8,
      stoneMat,
      Math.cos(ang) * radius * 0.78,
      radius * 0.22,
      Math.sin(ang) * radius * 0.78
    );
  }
  addCyl(g, radius * 0.94, radius * 1.32, radius * 0.19, 8, stoneMat, 0, radius * 0.22 + pillarHeight, 0);
  addCyl(g, radius * 0.74, radius * 0.78, radius * 0.28, 16, stoneMat, 0, radius * 0.4 + pillarHeight, 0);
  const dome = makeOnionDome(radius * 0.78, radius * 1.15, stoneMat);
  dome.position.y = radius * 0.64 + pillarHeight;
  g.add(dome);
  addCyl(g, 0.015, radius * 0.08, radius * 0.5, 8, accentMat, 0, radius * 1.75 + pillarHeight, 0);
  return g;
}

/** Tapered Mughal Minaret with square plinth pedestal, balcony railings & chhatri crown. */
export function makeMughalMinaret(
  baseR: number,
  height: number,
  stoneMat: THREE.Material,
  darkMat: THREE.Material,
  goldMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  addBeveledBox(g, baseR * 2.55, height * 0.06, baseR * 2.55, 0.02, stoneMat, 0, 0, 0);
  addCyl(g, baseR * 1.16, baseR * 1.24, height * 0.04, 8, darkMat, 0, height * 0.06, 0);
  addCyl(g, baseR * 0.6, baseR * 0.98, height * 0.8, 28, stoneMat, 0, height * 0.1, 0);
  [0.34, 0.6, 0.86].forEach((f) => {
    const rAt = THREE.MathUtils.lerp(baseR, baseR * 0.6, f);
    addCyl(g, rAt * 1.03, rAt * 1.03, height * 0.018, 24, darkMat, 0, height * (f - 0.015), 0);
    addCyl(g, rAt * 1.44, rAt * 1.04, height * 0.026, 24, darkMat, 0, height * f, 0);
    addCyl(g, rAt * 1.5, rAt * 1.5, height * 0.024, 24, stoneMat, 0, height * f + height * 0.026, 0);
  });
  const crown = makeChhatri(baseR * 0.88, height * 0.075, stoneMat, goldMat);
  crown.position.y = height * 0.9;
  g.add(crown);
  return g;
}

/** Tibetan-Himalayan Chorten stupa with stepped base & golden spire. */
export function makeChorten(scale: number, mat: THREE.Material, accentMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  addBeveledBox(g, 1.4 * scale, 0.62 * scale, 1.4 * scale, 0.02 * scale, mat, 0, 0, 0);
  addBeveledBox(g, 1.12 * scale, 0.36 * scale, 1.12 * scale, 0.02 * scale, mat, 0, 0.62 * scale, 0);
  addBox(g, 0.88 * scale, 0.22 * scale, 0.88 * scale, accentMat, 0, 0.98 * scale, 0);
  addCyl(g, 0.46 * scale, 0.36 * scale, 0.72 * scale, 18, mat, 0, 1.2 * scale, 0);
  addBox(g, 0.48 * scale, 0.24 * scale, 0.48 * scale, accentMat, 0, 1.92 * scale, 0);
  addCone(g, 0.25 * scale, 0.9 * scale, 14, accentMat, 0, 2.16 * scale, 0);
  return g;
}

/** Connect polygon ring of bastions with curtain walls & optional crenellated merlons. */
export function addFortPerimeterRing(
  parent: THREE.Object3D,
  points: [number, number][],
  baseY: number,
  wallHeight: number,
  wallThickness: number,
  wallMat: THREE.Material,
  bastionMat: THREE.Material,
  bastionRadius = 0.62,
  withMerlons = true
): void {
  for (let i = 0; i < points.length; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[(i + 1) % points.length];
    // Tapered battered bastion tower with projecting collar
    addCyl(parent, bastionRadius * 0.9, bastionRadius * 1.08, wallHeight * 1.18, 16, bastionMat, x1, baseY, z1);
    addCyl(parent, bastionRadius * 0.98, bastionRadius * 0.94, 0.14, 16, wallMat, x1, baseY + wallHeight * 1.1, z1);
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = -Math.atan2(dz, dx);
    addBeveledBox(parent, len, wallHeight, wallThickness, 0.03, wallMat, (x1 + x2) / 2, baseY, (z1 + z2) / 2, angle);
    if (withMerlons && len > 2.2) {
      const count = Math.max(3, Math.floor(len / 0.85));
      addMerlonRow(
        parent,
        x1 + dx * 0.12,
        z1 + dz * 0.12,
        x2 - dx * 0.12,
        z2 - dz * 0.12,
        baseY + wallHeight,
        count,
        0.34,
        0.32,
        wallThickness * 0.65,
        bastionMat
      );
    }
  }
}

/** Sculpted coconut palm tree with gently curving trunk & arched fronds. */
export function addPalmTree(parent: THREE.Object3D, x: number, y: number, z: number, h = 2.6): void {
  const trunkMat = makeMat(0x6d5039, { roughness: 0.95, texture: 'timber', bumpScale: 0.04 });
  const leafMat = makeMat(0x3f6f34, { roughness: 0.82, doubleSide: true });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, y, z),
    new THREE.Vector3(x + 0.14, y + h * 0.45, z + 0.08),
    new THREE.Vector3(x + 0.24, y + h, z + 0.1),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.1, 7, false), trunkMat);
  trunk.castShadow = true;
  parent.add(trunk);

  const topX = x + 0.24;
  const topY = y + h;
  const topZ = z + 0.1;
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const frondGeo = new THREE.BoxGeometry(1.25, 0.05, 0.24, 6, 1, 1);
    const fPos = frondGeo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < fPos.count; v++) {
      const fx = fPos.getX(v) + 0.625;
      fPos.setX(v, fx);
      fPos.setY(v, fPos.getY(v) - fx * fx * 0.28 + fx * 0.18);
    }
    frondGeo.computeVertexNormals();
    const frond = new THREE.Mesh(frondGeo, leafMat);
    frond.position.set(topX, topY, topZ);
    frond.rotation.y = -ang;
    frond.castShadow = true;
    parent.add(frond);
  }
}

/** Layered Himalayan deodar cedar tree. */
export function addCedarTree(parent: THREE.Object3D, x: number, y: number, z: number, scale = 1): void {
  const trunkMat = makeMat(0x523928, { roughness: 0.95, texture: 'timber', bumpScale: 0.03 });
  const needleMat = makeMat(0x2a4f30, { roughness: 0.9 });
  addCyl(parent, 0.09 * scale, 0.16 * scale, 1.15 * scale, 7, trunkMat, x, y, z);
  addCone(parent, 1.05 * scale, 1.5 * scale, 9, needleMat, x, y + 0.85 * scale, z);
  addCone(parent, 0.82 * scale, 1.38 * scale, 9, needleMat, x, y + 1.8 * scale, z);
  addCone(parent, 0.56 * scale, 1.18 * scale, 9, needleMat, x, y + 2.68 * scale, z);
  addCone(parent, 0.34 * scale, 0.85 * scale, 8, needleMat, x, y + 3.45 * scale, z);
}

/** Hemispherical dome (for stupas, colonial domes, moidams). */
export function makeHemisphere(radius: number, height: number, mat: THREE.Material, segs = 32): THREE.Mesh {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const ang = (i / 20) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(0.01, Math.cos(ang) * radius), Math.sin(ang) * height));
  }
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, segs), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Exact shear-free rectangular hipped roof of width w (X), height h (Y), depth d (Z). */
export function addHipRoof(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): THREE.Mesh {
  const geo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4);
  geo.rotateY(Math.PI / 4);
  geo.scale(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Exact triangular pitched gable roof of width w (X), ridge height h (Y), length d (Z). */
export function addGableRoof(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  ridgeAxis: 'z' | 'x' = 'z'
): THREE.Mesh {
  const span = ridgeAxis === 'z' ? w : d;
  const len = ridgeAxis === 'z' ? d : w;
  const shape = new THREE.Shape();
  shape.moveTo(-span / 2, 0);
  shape.lineTo(span / 2, 0);
  shape.lineTo(0, h);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
  geo.translate(0, 0, -len / 2);
  if (ridgeAxis === 'x') {
    geo.rotateY(Math.PI / 2);
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Exact upward-arching barrel vault roof (half-cylinder arching strictly in +Y, base resting at y). */
export function addBarrelVault(
  parent: THREE.Object3D,
  width: number,
  length: number,
  height: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  axis: 'x' | 'z' = 'x',
  segs = 20
): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(1, 1, length, segs, 1, false, 0, Math.PI);
  geo.rotateZ(Math.PI / 2);
  geo.scale(1, height, width / 2);
  if (axis === 'z') {
    geo.rotateY(Math.PI / 2);
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** Hollow rectangular masonry enclosure (4 thin perimeter walls around an open/recessed interior). */
export function addHollowRectEnclosure(
  parent: THREE.Object3D,
  outerW: number,
  outerD: number,
  wallH: number,
  wallThick: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
): void {
  addBeveledBox(parent, outerW, wallH, wallThick, 0.02, mat, x, y, z - (outerD - wallThick) / 2);
  addBeveledBox(parent, outerW, wallH, wallThick, 0.02, mat, x, y, z + (outerD - wallThick) / 2);
  const sideD = Math.max(0.05, outerD - wallThick * 2);
  addBeveledBox(parent, wallThick, wallH, sideD, 0.02, mat, x - (outerW - wallThick) / 2, y, z);
  addBeveledBox(parent, wallThick, wallH, sideD, 0.02, mat, x + (outerW - wallThick) / 2, y, z);
}

/**
 * Batch static meshes sharing identical Material + shadow/render flags into single merged BufferGeometries
 * so complex caves render in ~20 draw calls instead of 1,500+ without changing a single triangle.
 */
export function batchGroupMeshesByMaterial(root: THREE.Group, outName?: string): THREE.Group {
  root.updateMatrixWorld(true);

  interface BatchBucket {
    mat: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    renderOrder: number;
    meshes: THREE.Mesh[];
  }

  const buckets = new Map<string, BatchBucket>();
  const keepMeshes: THREE.Object3D[] = [];

  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (!m.isMesh) return;
    if ((m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material) || !m.geometry) {
      keepMeshes.push(m);
      return;
    }
    const mat = m.material;
    const key = `${mat.uuid}|${m.castShadow ? 1 : 0}|${m.receiveShadow ? 1 : 0}|${m.renderOrder}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        mat,
        castShadow: m.castShadow,
        receiveShadow: m.receiveShadow,
        renderOrder: m.renderOrder,
        meshes: [],
      };
      buckets.set(key, bucket);
    }
    bucket.meshes.push(m);
  });

  const out = new THREE.Group();
  out.name = outName || root.name;
  out.userData.alreadyBatched = true;

  keepMeshes.forEach((km) => {
    out.attach(km);
  });

  buckets.forEach(({ mat, castShadow, receiveShadow, renderOrder, meshes }) => {
    const std = mat as THREE.MeshStandardMaterial;
    if (meshes.length === 1) {
      const m = meshes[0];
      if (!m.userData.skipAutoUV && std.map && (m.geometry.type === 'BoxGeometry' || m.geometry.type === 'ExtrudeGeometry')) {
        applyWorldBoxUVs(m.geometry, 2.8);
      }
      out.attach(m);
      return;
    }

    const wantsColor = Boolean(std.vertexColors) || meshes.some((m) => Boolean(m.geometry.attributes.color));
    const prepared: THREE.BufferGeometry[] = [];
    const originalsToDispose: THREE.BufferGeometry[] = [];

    for (const m of meshes) {
      const cloned = m.geometry.clone();
      if (!m.userData.skipAutoUV && std.map && (m.geometry.type === 'BoxGeometry' || m.geometry.type === 'ExtrudeGeometry')) {
        applyWorldBoxUVs(cloned, 2.8);
      }
      cloned.applyMatrix4(m.matrixWorld);
      const nonIdx = cloned.index ? cloned.toNonIndexed() : cloned;
      if (nonIdx !== cloned) cloned.dispose();

      if (!nonIdx.attributes.normal) {
        nonIdx.computeVertexNormals();
      }
      const posAttr = nonIdx.attributes.position;
      if (!posAttr) {
        nonIdx.dispose();
        continue;
      }
      if (!nonIdx.attributes.uv) {
        nonIdx.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posAttr.count * 2), 2));
      }
      if (wantsColor && !nonIdx.attributes.color) {
        const white = new Float32Array(posAttr.count * 3);
        white.fill(1);
        nonIdx.setAttribute('color', new THREE.BufferAttribute(white, 3));
      }
      for (const attrKey of Object.keys(nonIdx.attributes)) {
        if (
          attrKey !== 'position' &&
          attrKey !== 'normal' &&
          attrKey !== 'uv' &&
          !(wantsColor && attrKey === 'color')
        ) {
          nonIdx.deleteAttribute(attrKey);
        }
      }
      prepared.push(nonIdx);
      originalsToDispose.push(m.geometry);
    }

    const merged = prepared.length > 0 ? mergeGeometries(prepared, false) : null;
    prepared.forEach((g) => g.dispose());

    if (merged) {
      originalsToDispose.forEach((g) => g.dispose());
      const mergedMesh = new THREE.Mesh(merged, mat);
      mergedMesh.castShadow = castShadow;
      mergedMesh.receiveShadow = receiveShadow;
      mergedMesh.renderOrder = renderOrder;
      mergedMesh.userData.skipAutoUV = true;
      out.add(mergedMesh);
    } else {
      // Safe fallback if any attributes failed to align
      meshes.forEach((m) => out.attach(m));
    }
  });

  return out;
}

