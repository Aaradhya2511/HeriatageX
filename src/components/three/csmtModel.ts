import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  makeMat,
  addBox,
  addBeveledBox,
  addCyl,
  addCone,
  addMouldedPlinth,
  addCorniceBand,
  addGableRoof,
  addClusteredPillar,
  addArcadeRow,
  addJharokhaBay,
  makePointedArchPanel,
  applyWorldBoxUVs,
} from './helpers.ts';
import { yieldToMain } from './textures.ts';

/**
 * Second-pass reference-based architectural miniature reconstruction of
 * Chhatrapati Shivaji Maharaj Terminus (CSMT), Mumbai (UNESCO #945).
 *
 * Architect: Frederick William Stevens (1878–1888)
 * Sculptural Collaboration: Thomas Earp & John Lockwood Kipling (J.J. School of Art)
 *
 * Verified second-pass architectural corrections:
 *   1. Authentic functional asymmetry across West, East, North (Star Chamber) & South (GIPR Admin)
 *      wings plus a distinct South office portico entrance bay and North Star Chamber transept.
 *   2. Articulated square-to-octagon dome transition (blind pointed gallery arcades + diagonal
 *      slate squinch roof shoulders + slender corner pinnacles — no blank boxy cube under drum!).
 *   3. Two-tier octagonal stained-glass drum clearing the clock gable completely, sculpted curved
 *      monsoon gargoyles at drum angles, ribbed Malad/Porbandar dome & Statue of Progress.
 *   4. Square-chamfered masonry corner turrets anchored with stepped buttresses, open arched
 *      octagonal stone pavilions & flared faceted slate roofs (not generic conical castle towers).
 *   5. Tripartite porte-cochère with vaulted soffit ribs, leafy granite capitals, low-relief
 *      tympanum tracery, overarching grand staircase hood mould, empty Queen Victoria niche,
 *      floral gable crockets, and differentiated Lion (Britain) & Tiger (India) gate pier sculptures.
 *   6. Distinct, North-offset 3-span corrugated-iron railway shed linked via open concourse gallery
 *      directly to the central East exit & North Star Chamber wing (leaving SE admin yard open!).
 *
 * Coordinate convention:
 *   +Z = West main ceremonial facade & open C-shaped forecourt garden
 *   -Z = East passenger concourse & separate North-offset 3-span corrugated-iron train shed
 *   +X = North wing (Star Chamber booking hall / passenger side)
 *   -X = South wing (GIPR administrative offices)
 */

// Custom helper: Gothic pointed-arch alternating polychrome voussoir ring (signature CSMT detail)
function addPolychromeVoussoirs(
  parent: THREE.Group,
  archW: number,
  archH: number,
  depth: number,
  maladMat: THREE.Material,
  redMat: THREE.Material,
  porbandarMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const halfW = archW * 0.52;
  const springY = archH * 0.52;
  const rise = archH - springY;
  const stepsPerSide = 5;

  for (const side of [-1, 1]) {
    for (let i = 0; i < stepsPerSide; i++) {
      const t0 = i / stepsPerSide;
      const t1 = (i + 1) / stepsPerSide;
      const tm = (t0 + t1) * 0.5;
      const px = side * halfW * Math.pow(1 - tm, 0.88);
      const py = springY + rise * Math.sin(tm * Math.PI * 0.5);
      const dx = side * halfW * (Math.pow(1 - t1, 0.88) - Math.pow(1 - t0, 0.88));
      const dy = rise * (Math.sin(t1 * Math.PI * 0.5) - Math.sin(t0 * Math.PI * 0.5));
      const ang = Math.atan2(dy, dx);
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(Math.hypot(dx, dy) * 0.96, 0.105, depth),
        i % 2 === 0 ? redMat : porbandarMat
      );
      block.position.set(px, py, 0);
      block.rotation.z = ang;
      g.add(block);
    }
  }
  const key = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.145, depth + 0.03), maladMat);
  key.position.set(0, archH + 0.02, 0.01);
  g.add(key);
  parent.add(g);
}

// Custom helper: Sculpted curved stone gargoyle / waterspout bracket (hounds/beasts monsoon runoff motif)
function addSculptedGargoyle(
  parent: THREE.Group,
  stoneMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY: number,
  scale = 1
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);
  // Wall corbel haunch
  addBeveledBox(g, 0.09, 0.12, 0.14, 0.012, stoneMat, 0, -0.04, 0.04);
  // Projecting tapered arched body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.068, 0.24), stoneMat);
  body.position.set(0, 0.02, 0.18);
  body.rotation.x = 0.08;
  body.castShadow = true;
  g.add(body);
  // Forward head / snout angled gently downward
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.072, 0.1), stoneMat);
  head.position.set(0, -0.005, 0.31);
  head.rotation.x = 0.32;
  g.add(head);
  parent.add(g);
}

// Custom helper: Indian projecting stone chhajja (monsoon eave) with carved stone bracket corbels
function addChhajja(
  parent: THREE.Group,
  width: number,
  proj: number,
  stoneMat: THREE.Material,
  bracketMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 0.055, proj), stoneMat);
  slab.position.set(0, 0, proj * 0.45);
  slab.rotation.x = 0.24;
  slab.castShadow = true;
  slab.receiveShadow = true;
  g.add(slab);

  const bCount = Math.max(2, Math.round(width / 1.15) + 1);
  for (let i = 0; i < bCount; i++) {
    const bx = -width * 0.44 + (i / (bCount - 1)) * width * 0.88;
    const brk = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.12, proj * 0.65), bracketMat);
    brk.position.set(bx, -0.09, proj * 0.28);
    g.add(brk);
  }
  parent.add(g);
}

// Custom helper: Pierced stone jali parapet / balcony balustrade
function addPiercedBalustrade(
  parent: THREE.Group,
  width: number,
  height: number,
  depth: number,
  stoneMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, width, 0.06, depth, stoneMat, 0, 0, 0);
  addBox(g, width + 0.04, 0.065, depth + 0.03, stoneMat, 0, height - 0.065, 0);
  const count = Math.max(3, Math.floor(width / 0.24));
  const innerH = Math.max(0.08, height - 0.12);
  for (let i = 0; i <= count; i++) {
    const bx = -width * 0.48 + (i / count) * width * 0.96;
    const isPost = i === 0 || i === count || (count >= 8 && i % Math.round(count / 2) === 0);
    addBox(g, isPost ? 0.11 : 0.055, innerH, isPost ? depth + 0.02 : depth * 0.65, stoneMat, bx, 0.06, 0);
  }
  parent.add(g);
}

// Custom helper: Sculpted stone guardian atop forecourt gate piers (Lion of Britain vs Tiger of India)
function addGateGuardian(
  parent: THREE.Group,
  stoneMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  isLion: boolean
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  // Moulded plinth cushion
  addBeveledBox(g, 0.56, 0.08, 0.62, 0.012, stoneMat, 0, 0, 0);
  // Hindquarters & crouched haunches
  addBeveledBox(g, 0.28, 0.22, 0.24, 0.04, stoneMat, 0, 0.08, -0.14);
  // Ribcage / torso angled slightly upward for proud posture
  const torso = new THREE.Mesh(new THREE.BoxGeometry(isLion ? 0.27 : 0.23, isLion ? 0.25 : 0.21, 0.28), stoneMat);
  torso.position.set(0, 0.24, 0.05);
  torso.rotation.x = -0.22;
  torso.castShadow = true;
  g.add(torso);
  // Front forelegs resting on pier edge
  [-0.085, 0.085].forEach((lx) => {
    addBeveledBox(g, 0.075, 0.2, 0.1, 0.018, stoneMat, lx, 0.08, 0.16);
  });
  // Differentiated Lion mane vs sleek Tiger neck/head
  if (isLion) {
    const mane = new THREE.Mesh(new THREE.DodecahedronGeometry(0.145, 0), stoneMat);
    mane.scale.set(1.0, 1.08, 0.92);
    mane.position.set(0, 0.37, 0.12);
    mane.castShadow = true;
    g.add(mane);
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.14, 0.17), stoneMat);
  head.position.set(0, isLion ? 0.39 : 0.34, isLion ? 0.21 : 0.2);
  head.castShadow = true;
  g.add(head);
  // Curved tail tucked along haunch
  addCyl(g, 0.022, 0.03, 0.2, 5, stoneMat, isLion ? 0.13 : -0.12, 0.12, -0.2);
  parent.add(g);
}

// Custom helper: Ogival octagonal dome radius profile (Florence/Bombay Gothic influenced, t in [0..1])
function csmtDomeRadius(t: number, rBase: number, rTop: number): number {
  const ease = Math.pow(Math.max(0, 1 - Math.pow(t, 1.54)), 0.55);
  return rTop + (rBase - rTop) * ease;
}

// Custom helper: 8-sided faceted ogival masonry dome shell with clean dovetailed Porbandar ribs
function buildOctagonalRibbedDome(
  rBase: number,
  rTop: number,
  height: number,
  stoneMat: THREE.Material,
  ribMat: THREE.Material,
  darkGlass: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const sides = 8;
  const rings = 16;
  const angleOffset = Math.PI / 8;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let vIdx = 0;

  for (let s = 0; s < sides; s++) {
    const a0 = angleOffset + (s / sides) * Math.PI * 2;
    const a1 = angleOffset + ((s + 1) / sides) * Math.PI * 2;
    const faceStart = vIdx;

    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const rad = csmtDomeRadius(t, rBase, rTop);
      const y = t * height;
      const x0 = Math.cos(a0) * rad;
      const z0 = Math.sin(a0) * rad;
      const x1 = Math.cos(a1) * rad;
      const z1 = Math.sin(a1) * rad;
      const xm = (x0 + x1) * 0.5 * 1.018;
      const zm = (z0 + z1) * 0.5 * 1.018;

      positions.push(x0, y, z0, xm, y, zm, x1, y, z1);
      const vCoord = t * 2.0;
      uvs.push(0, vCoord, 0.5, vCoord, 1, vCoord);
      vIdx += 3;
    }

    for (let r = 0; r < rings; r++) {
      const rowA = faceStart + r * 3;
      const rowB = faceStart + (r + 1) * 3;
      // Strictly outward CCW winding for (x = cos a, z = sin a, +Y up)
      indices.push(rowA, rowB + 1, rowA + 1, rowA, rowB, rowB + 1);
      indices.push(rowA + 1, rowB + 2, rowA + 2, rowA + 1, rowB + 1, rowB + 2);
    }
  }

  const shellGeo = new THREE.BufferGeometry();
  shellGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shellGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  shellGeo.setIndex(indices);
  shellGeo.computeVertexNormals();
  const shell = new THREE.Mesh(shellGeo, stoneMat);
  shell.castShadow = true;
  shell.receiveShadow = true;
  shell.userData.skipAutoUV = true;
  grp.add(shell);

  for (let s = 0; s < sides; s++) {
    const a = angleOffset + (s / sides) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const rad = csmtDomeRadius(t, rBase, rTop) + 0.038;
      pts.push(new THREE.Vector3(Math.cos(a) * rad, t * height, Math.sin(a) * rad));
    }
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.068, 6, false),
      ribMat
    );
    rib.castShadow = true;
    rib.receiveShadow = true;
    grp.add(rib);

    const aMid = a + Math.PI / sides;
    const mPts: THREE.Vector3[] = [];
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const rad = csmtDomeRadius(t, rBase, rTop) * 0.94 + 0.024;
      mPts.push(new THREE.Vector3(Math.cos(aMid) * rad, t * height, Math.sin(aMid) * rad));
    }
    grp.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mPts), 14, 0.022, 4, false),
        ribMat
      )
    );

    // Refined basal stone lucarne dormer vents tucked cleanly along lower dome shoulder
    const dormR = csmtDomeRadius(0.16, rBase, rTop) * 0.94;
    const dormer = new THREE.Group();
    dormer.position.set(Math.cos(aMid) * dormR, height * 0.11, Math.sin(aMid) * dormR);
    dormer.rotation.y = -aMid + Math.PI / 2;
    addBox(dormer, 0.24, 0.28, 0.18, ribMat, 0, 0, -0.04);
    addBox(dormer, 0.12, 0.17, 0.05, darkGlass, 0, 0.05, 0.045);
    [-0.08, 0.08].forEach((jx) => addBox(dormer, 0.035, 0.24, 0.04, stoneMat, jx, 0.02, 0.055));
    addGableRoof(dormer, 0.28, 0.18, 0.22, ribMat, 0, 0.27, -0.03, 'z');
    addCyl(dormer, 0.012, 0.02, 0.12, 5, ribMat, 0, 0.44, 0.04);
    grp.add(dormer);
  }

  // Basal stone boss ring & upper lantern springstone ring
  [0.025, 0.975].forEach((t, idx) => {
    const rad = csmtDomeRadius(t, rBase, rTop) + 0.028;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(rad, rad * 1.01, idx === 0 ? 0.12 : 0.085, sides),
      ribMat
    );
    band.rotation.y = angleOffset;
    band.position.y = t * height;
    band.castShadow = true;
    grp.add(band);
  });

  return grp;
}

// Custom helper: Allegorical Statue of Progress (16.5 ft Thomas Earp sculpture atop dome lantern)
function buildStatueOfProgress(bronzeMat: THREE.Material, flameMat: THREE.Material): THREE.Group {
  const fig = new THREE.Group();

  addCyl(fig, 0.12, 0.165, 0.09, 8, bronzeMat, 0, 0, 0);

  const skirtPts = [
    new THREE.Vector2(0.0, 0.09),
    new THREE.Vector2(0.11, 0.09),
    new THREE.Vector2(0.092, 0.21),
    new THREE.Vector2(0.074, 0.35),
    new THREE.Vector2(0.052, 0.45),
    new THREE.Vector2(0.062, 0.54),
    new THREE.Vector2(0.04, 0.6),
    new THREE.Vector2(0.0, 0.6),
  ];
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 10), bronzeMat);
  skirt.castShadow = true;
  fig.add(skirt);

  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.053, 0.1, 8), bronzeMat);
  shoulders.scale.set(1.22, 1, 0.7);
  shoulders.position.set(0, 0.56, 0);
  fig.add(shoulders);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), bronzeMat);
  head.position.set(0, 0.67, 0.004);
  fig.add(head);
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.033, 0.058, 6), flameMat);
  crown.position.set(0, 0.72, 0);
  fig.add(crown);

  const rArm = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.068, 0.58, 0),
    new THREE.Vector3(0.115, 0.68, 0.02),
    new THREE.Vector3(0.125, 0.8, 0.025),
  ]);
  fig.add(new THREE.Mesh(new THREE.TubeGeometry(rArm, 8, 0.016, 6, false), bronzeMat));
  addCyl(fig, 0.024, 0.011, 0.14, 6, bronzeMat, 0.125, 0.77, 0.025);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.088, 7), flameMat);
  flame.position.set(0.125, 0.94, 0.025);
  fig.add(flame);

  const lArm = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.068, 0.57, 0),
    new THREE.Vector3(-0.13, 0.53, 0.02),
    new THREE.Vector3(-0.17, 0.49, 0.025),
  ]);
  fig.add(new THREE.Mesh(new THREE.TubeGeometry(lArm, 8, 0.016, 6, false), bronzeMat));
  const wheel = new THREE.Group();
  wheel.position.set(-0.185, 0.43, 0.025);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 6, 16), flameMat));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.022, 8), bronzeMat);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.155, 4), flameMat);
    sp.rotation.z = (i / 6) * Math.PI;
    wheel.add(sp);
  }
  fig.add(wheel);

  return fig;
}

// Custom helper: Authentic CSMT Square-Chamfered Corner Pavilion Turret
// Replaces generic cylindrical castle cones with stepped diagonal buttresses, open arched octagonal
// belvedere pavilion, flared faceted slate roof with 4 miniature gablets & monsoon gargoyles!
function buildCSMTTurretPavilion(
  malad: THREE.Material,
  porbandar: THREE.Material,
  basalt: THREE.Material,
  accent: THREE.Material,
  slate: THREE.Material,
  iron: THREE.Material,
  darkGlass: THREE.Material,
  shaftH: number,
  roofH: number,
  halfW: number,
  withPavilion: boolean
): THREE.Group {
  const t = new THREE.Group();
  const w = halfW * 2;

  // Heavy battered grey basalt masonry plinth anchored into wing corner
  addBeveledBox(t, w + 0.24, 0.62, w + 0.24, 0.03, basalt, 0, 0, 0);

  // Square-chamfered yellow Malad stone tower pier tied structurally to wing walls
  addBeveledBox(t, w, shaftH, w, 0.06, malad, 0, 0.62, 0);

  // Stepped Porbandar corner buttress pilasters (authentic Victorian Gothic structural articulation)
  [
    [-halfW, -halfW],
    [halfW, -halfW],
    [-halfW, halfW],
    [halfW, halfW],
  ].forEach(([bx, bz]) => {
    addBeveledBox(t, 0.22, shaftH * 0.56, 0.22, 0.02, porbandar, bx, 0.62, bz);
    addBeveledBox(t, 0.17, shaftH * 0.44 + 0.06, 0.17, 0.02, porbandar, bx * 0.96, 0.62 + shaftH * 0.56, bz * 0.96);
  });

  // Floor string courses matching head-house exactly
  [1.98, 3.66].forEach((cy) => {
    if (cy < shaftH + 0.45) {
      addCorniceBand(t, w + 0.18, 0.14, w + 0.18, porbandar, 0, cy, 0);
    }
  });
  addBox(t, w + 0.08, 0.1, w + 0.08, accent, 0, Math.min(2.12, shaftH * 0.55), 0);

  // Paired narrow recessed lancets on outer faces
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ry) => {
    const fG = new THREE.Group();
    fG.rotation.y = ry;
    [-0.17, 0.17].forEach((lx) => {
      addBox(fG, 0.14, 0.72, 0.06, darkGlass, lx, 1.05, halfW + 0.005);
      addBox(fG, 0.2, 0.06, 0.09, porbandar, lx, 1.78, halfW + 0.015);
      if (shaftH > 3.2) {
        addBox(fG, 0.14, 0.76, 0.06, darkGlass, lx, 2.52, halfW + 0.005);
        addBox(fG, 0.2, 0.06, 0.09, porbandar, lx, 3.29, halfW + 0.015);
      }
    });
    t.add(fG);
  });

  let topY = 0.62 + shaftH;

  // Corbelled stone transition collar + corner monsoon gargoyles
  const colR = halfW * 1.12;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(colR * 1.08, colR * 0.94, 0.28, 8), porbandar);
  collar.rotation.y = Math.PI / 8;
  collar.position.y = topY + 0.14;
  collar.castShadow = true;
  t.add(collar);
  for (let i = 0; i < 4; i++) {
    const ang = Math.PI / 4 + (i / 4) * Math.PI * 2;
    addSculptedGargoyle(
      t,
      porbandar,
      Math.cos(ang) * (halfW * 1.12),
      topY + 0.18,
      Math.sin(ang) * (halfW * 1.12),
      -ang + Math.PI / 2,
      0.72
    );
  }
  topY += 0.28;

  // Open multi-arched octagonal stone belvedere pavilion (chhatri feel!) on prominent West corners
  if (withPavilion) {
    const pavH = 1.08;
    const pavR = halfW * 0.98;
    addCyl(t, pavR * 0.62, pavR * 0.64, pavH, 8, darkGlass, 0, topY, 0);
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i / 8) * Math.PI * 2;
      addCyl(t, 0.05, 0.06, pavH, 6, porbandar, Math.cos(a) * pavR, topY, Math.sin(a) * pavR);
      const aMid = a + Math.PI / 8;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(pavR * 0.72, 0.14, 0.12), accent);
      lintel.position.set(Math.cos(aMid) * (pavR * 0.92), topY + pavH - 0.09, Math.sin(aMid) * (pavR * 0.92));
      lintel.rotation.y = -aMid + Math.PI / 2;
      t.add(lintel);
    }
    const pCornice = new THREE.Mesh(new THREE.CylinderGeometry(pavR * 1.16, pavR * 1.04, 0.16, 8), porbandar);
    pCornice.rotation.y = Math.PI / 8;
    pCornice.position.y = topY + pavH + 0.08;
    t.add(pCornice);
    topY += pavH + 0.16;
  }

  // Subtly flared faceted octagonal pyramidal-ogival slate roof (NOT a straight witch-hat cone!)
  const rBase = halfW * (withPavilion ? 1.14 : 1.08);
  const roofPts = [
    new THREE.Vector2(rBase, 0.0),
    new THREE.Vector2(rBase * 0.84, roofH * 0.2),
    new THREE.Vector2(rBase * 0.54, roofH * 0.54),
    new THREE.Vector2(rBase * 0.22, roofH * 0.82),
    new THREE.Vector2(0.03, roofH),
  ];
  const roof = new THREE.Mesh(new THREE.LatheGeometry(roofPts, 8), slate);
  roof.rotation.y = Math.PI / 8;
  roof.position.y = topY;
  roof.castShadow = true;
  roof.receiveShadow = true;
  t.add(roof);

  // Crisp Porbandar hip ribs following flared octagonal roof curve
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + (i / 8) * Math.PI * 2;
    const pts = roofPts.map(
      (p) => new THREE.Vector3(Math.cos(a) * (p.x + 0.015), topY + p.y, Math.sin(a) * (p.x + 0.015))
    );
    t.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.022, 4, false), porbandar));
  }

  // 4 miniature Porbandar stone dormer gablets hugging roof eaves
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const dG = new THREE.Group();
    dG.position.set(Math.cos(a) * (rBase * 0.68), topY + 0.04, Math.sin(a) * (rBase * 0.68));
    dG.rotation.y = -a + Math.PI / 2;
    addBox(dG, 0.26, 0.3, 0.22, porbandar, 0, 0, -0.04);
    addBox(dG, 0.12, 0.18, 0.05, darkGlass, 0, 0.06, 0.06);
    addGableRoof(dG, 0.3, 0.2, 0.24, slate, 0, 0.3, -0.03, 'z');
    t.add(dG);
  }

  // Restrained Victorian iron finial crest
  addCyl(t, 0.014, 0.038, 0.48, 6, iron, 0, topY + roofH, 0);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.054, 7, 5), iron);
  orb.position.set(0, topY + roofH + 0.16, 0);
  t.add(orb);

  return t;
}

// Custom helper: Separate, historically accurate 1888 3-span corrugated-iron railway train shed
// (Fink/Pratt iron trusses, weathered corrugated iron sheeting, narrow skylight strips,
// raised louvered ridge smoke-ventilator monitors, cast-iron colonnades & platforms)
function buildRailwayTrainShed(
  totalWidth: number,
  lengthZ: number,
  trussRise: number,
  springY: number,
  ironMat: THREE.Material,
  roofIronMat: THREE.Material,
  skylightMat: THREE.Material,
  louverMat: THREE.Material,
  stoneMat: THREE.Material,
  basaltMat: THREE.Material,
  teakMat: THREE.Material
): THREE.Group {
  const shed = new THREE.Group();
  shed.name = 'csmt-railway-shed';
  const spans = 3;
  const spanW = totalWidth / spans;
  const halfSpan = spanW * 0.5;
  const bayCount = 9;

  // Raised dark basalt trackbed ballast slab
  addBox(shed, totalWidth + 1.4, 0.22, lengthZ + 0.8, basaltMat, 0, 0, -lengthZ * 0.5);

  // 4 raised stone passenger platforms framing 3 double-track corridors
  const platformSpecs: Array<[number, number]> = [
    [-totalWidth * 0.43, totalWidth * 0.12],
    [-totalWidth * 0.165, totalWidth * 0.11],
    [totalWidth * 0.165, totalWidth * 0.11],
    [totalWidth * 0.43, totalWidth * 0.12],
  ];
  platformSpecs.forEach(([px, pw]) => {
    addBeveledBox(shed, pw, 0.26, lengthZ + 0.45, 0.02, stoneMat, px, 0.22, -lengthZ * 0.5);
    addBox(shed, pw + 0.06, 0.04, lengthZ + 0.46, basaltMat, px, 0.46, -lengthZ * 0.5);
  });

  // 3 track corridors (6 parallel steel rails) + 120 individual gauge-aligned Burma teak sleepers + buffer stops
  const trackCenters = [-totalWidth * 0.3, 0, totalWidth * 0.3];
  const sleepersPerTrack = 20;
  const sleeperGeo = new THREE.BoxGeometry(0.76, 0.055, 0.14);
  const sleeperInst = new THREE.InstancedMesh(
    sleeperGeo,
    teakMat,
    trackCenters.length * 2 * sleepersPerTrack
  );
  const dummy = new THREE.Object3D();
  const bufferRed = makeMat(0x7c3426, { roughness: 0.68, metalness: 0.3 });
  let sIdx = 0;

  trackCenters.forEach((tx) => {
    [-0.6, 0.6].forEach((pairOffset) => {
      const subTx = tx + pairOffset;
      [-0.25, 0.25].forEach((rx) => {
        addBox(shed, 0.05, 0.075, lengthZ + 0.3, ironMat, subTx + rx, 0.26, -lengthZ * 0.5);
      });
      addBox(shed, 0.66, 0.28, 0.16, bufferRed, subTx, 0.32, -0.26);
      [-0.18, 0.18].forEach((bx) => {
        addCyl(shed, 0.04, 0.04, 0.2, 6, ironMat, subTx + bx, 0.42, -0.22);
      });
      // Individual sleepers centered precisely beneath each of the 6 tracks
      for (let i = 0; i < sleepersPerTrack; i++) {
        const z = -0.35 - (i / (sleepersPerTrack - 1)) * (lengthZ - 0.55);
        dummy.position.set(subTx, 0.23, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        sleeperInst.setMatrixAt(sIdx++, dummy.matrix);
      }
    });
  });
  sleeperInst.computeBoundingSphere();
  shed.add(sleeperInst);

  // Transverse head-of-line passenger transfer curb tying all 4 platform heads to the concourse apron
  addBox(shed, totalWidth + 1.2, 0.26, 0.56, stoneMat, 0, 0.22, -0.02);
  addBox(shed, totalWidth + 1.26, 0.04, 0.58, basaltMat, 0, 0.46, -0.02);

  // 4 longitudinal cast-iron colonnades with bases, capitals & curved spandrel brackets
  const colXs = [-totalWidth * 0.5, -spanW * 0.5, spanW * 0.5, totalWidth * 0.5];
  colXs.forEach((colX) => {
    for (let i = 0; i < bayCount; i++) {
      const z = -(i / (bayCount - 1)) * lengthZ;
      addCyl(shed, 0.13, 0.16, 0.32, 8, basaltMat, colX, 0.22, z);
      addCyl(shed, 0.072, 0.088, springY - 0.54, 8, ironMat, colX, 0.54, z);
      addCyl(shed, 0.145, 0.078, 0.16, 8, ironMat, colX, springY - 0.16, z);

      if (i < bayCount - 1) {
        const bCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(colX, springY - 0.72, z),
          new THREE.Vector3(colX, springY - 0.22, z - 0.26),
          new THREE.Vector3(colX, springY - 0.06, z - 0.52),
        ]);
        shed.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 6, 0.032, 5, false), ironMat));
      }
      if (i > 0) {
        const bCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(colX, springY - 0.72, z),
          new THREE.Vector3(colX, springY - 0.22, z + 0.26),
          new THREE.Vector3(colX, springY - 0.06, z + 0.52),
        ]);
        shed.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 6, 0.032, 5, false), ironMat));
      }

      // Diagonal lateral wind X-bracing in structural bays along outer colonnades (monsoon rigidity!)
      const isOuterCol = Math.abs(colX) > totalWidth * 0.45;
      if (isOuterCol && (i === 0 || i === 4 || i === bayCount - 2)) {
        const zNext = -((i + 1) / (bayCount - 1)) * lengthZ;
        const bayLen = Math.abs(zNext - z);
        const braceH = springY - 0.85;
        const diagLen = Math.hypot(bayLen, braceH);
        const diagAng = Math.atan2(braceH, bayLen);
        [-1, 1].forEach((dir) => {
          const rod = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, diagLen), ironMat);
          rod.position.set(colX, 0.62 + braceH * 0.5, (z + zNext) * 0.5);
          rod.rotation.x = dir * diagAng;
          shed.add(rod);
        });
      }
    }
    addBox(shed, 0.22, 0.22, lengthZ + 0.3, ironMat, colX, springY - 0.02, -lengthZ * 0.5);
  });

  // 3 parallel pitched ridge-and-furrow corrugated-iron spans with riveted trusses & louvered monitors
  const slopeAngle = Math.atan2(trussRise, halfSpan);
  const slopeLen = Math.hypot(halfSpan, trussRise);

  for (let sp = 0; sp < spans; sp++) {
    const cx = -totalWidth * 0.5 + spanW * (sp + 0.5);

    [-1, 1].forEach((side) => {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen + 0.14, 0.075, lengthZ + 0.22),
        roofIronMat
      );
      slab.position.set(cx + side * halfSpan * 0.5, springY + trussRise * 0.5 + 0.12, -lengthZ * 0.5);
      slab.rotation.z = side * -slopeAngle;
      slab.castShadow = true;
      slab.receiveShadow = true;
      shed.add(slab);

      const skylight = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen * 0.34, 0.09, lengthZ - 0.35),
        skylightMat
      );
      skylight.position.set(cx + side * halfSpan * 0.44, springY + trussRise * 0.56 + 0.145, -lengthZ * 0.5);
      skylight.rotation.z = side * -slopeAngle;
      skylight.renderOrder = 2;
      shed.add(skylight);

      // Transverse iron glazing mullions dividing wired-glass skylight strips into framed panes
      for (let m = 0; m < bayCount; m++) {
        const mz = -(m / (bayCount - 1)) * (lengthZ - 0.45) - 0.225;
        const mul = new THREE.Mesh(new THREE.BoxGeometry(slopeLen * 0.28, 0.098, 0.042), ironMat);
        mul.position.set(cx + side * halfSpan * 0.44, springY + trussRise * 0.56 + 0.14, mz);
        mul.rotation.z = side * -slopeAngle;
        shed.add(mul);
      }

      [0.32, 0.68].forEach((frac) => {
        const px = cx + side * halfSpan * frac;
        const py = springY + trussRise * (1 - frac) + 0.06;
        addBox(shed, 0.06, 0.08, lengthZ + 0.12, ironMat, px, py, -lengthZ * 0.5);
      });
    });

    const monW = 1.08;
    const monH = 0.34;
    const monY = springY + trussRise + 0.12;
    [-monW * 0.5, monW * 0.5].forEach((mx) => {
      addBox(shed, 0.06, monH, lengthZ + 0.08, louverMat, cx + mx, monY, -lengthZ * 0.5);
      for (let i = 0; i < bayCount; i++) {
        const z = -(i / (bayCount - 1)) * lengthZ;
        addBox(shed, 0.08, monH + 0.06, 0.06, ironMat, cx + mx, monY, z);
      }
    });
    [-1, 1].forEach((side) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(monW * 0.68, 0.065, lengthZ + 0.24), roofIronMat);
      cap.position.set(cx + side * monW * 0.3, monY + monH + 0.07, -lengthZ * 0.5);
      cap.rotation.z = side * -0.28;
      cap.castShadow = true;
      shed.add(cap);
    });
    // Longitudinal iron ridge cap beam running cleanly atop each smoke-ventilator monitor
    addBox(shed, 0.1, 0.075, lengthZ + 0.26, ironMat, cx, monY + monH + 0.14, -lengthZ * 0.5);

    for (let i = 0; i < bayCount; i++) {
      const z = -(i / (bayCount - 1)) * lengthZ;
      addBox(shed, spanW - 0.12, 0.065, 0.065, ironMat, cx, springY + 0.1, z);
      [-1, 1].forEach((side) => {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.06, 0.095, 0.075), ironMat);
        rafter.position.set(cx + side * halfSpan * 0.5, springY + trussRise * 0.5 + 0.06, z);
        rafter.rotation.z = side * -slopeAngle;
        shed.add(rafter);

        const strutLen = Math.hypot(halfSpan * 0.48, trussRise * 0.46);
        const strutAng = Math.atan2(trussRise * 0.46, halfSpan * 0.48);
        const strut = new THREE.Mesh(new THREE.BoxGeometry(strutLen, 0.048, 0.048), ironMat);
        strut.position.set(cx + side * halfSpan * 0.25, springY + trussRise * 0.26 + 0.1, z);
        strut.rotation.z = side * strutAng;
        shed.add(strut);

        addBox(shed, 0.04, trussRise * 0.5, 0.04, ironMat, cx + side * halfSpan * 0.5, springY + 0.1, z);
      });
      addBox(shed, 0.055, trussRise, 0.055, ironMat, cx, springY + 0.1, z);

      [-1, 1].forEach((side) => {
        const brace = new THREE.CatmullRomCurve3([
          new THREE.Vector3(cx + side * halfSpan, springY - 0.62, z),
          new THREE.Vector3(cx + side * (halfSpan - 0.3), springY - 0.14, z),
          new THREE.Vector3(cx + side * (halfSpan - 0.68), springY + 0.08, z),
        ]);
        shed.add(new THREE.Mesh(new THREE.TubeGeometry(brace, 6, 0.032, 5, false), ironMat));
      });
    }

    // Cast-iron rainwater valley gutters & diagonal lateral roof wind cross-bracing between trusses
    if (sp < spans - 1) {
      addBox(shed, 0.18, 0.1, lengthZ + 0.18, ironMat, cx + halfSpan, springY + 0.06, -lengthZ * 0.5);
    }
    for (let b = 0; b < bayCount - 1; b += 2) {
      const z0 = -(b / (bayCount - 1)) * lengthZ;
      const z1 = -((b + 1) / (bayCount - 1)) * lengthZ;
      const bayDz = Math.abs(z1 - z0);
      const braceLen = Math.hypot(halfSpan * 0.85, bayDz);
      const braceYaw = Math.atan2(halfSpan * 0.85, bayDz);
      [-1, 1].forEach((side) => {
        const rod = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, braceLen), ironMat);
        rod.position.set(cx + side * halfSpan * 0.45, springY + trussRise * 0.52 + 0.04, (z0 + z1) * 0.5);
        rod.rotation.y = side * braceYaw;
        rod.rotation.z = side * -slopeAngle;
        shed.add(rod);
      });
    }

    // Both far East (-lengthZ) AND station West (0) portal gable valances & bold arched steel ribs
    [-lengthZ - 0.06, 0.04].forEach((gz) => {
      const gShape = new THREE.Shape();
      gShape.moveTo(-halfSpan + 0.06, 0);
      gShape.lineTo(halfSpan - 0.06, 0);
      gShape.lineTo(0, trussRise);
      gShape.closePath();
      const valance = new THREE.Mesh(
        new THREE.ExtrudeGeometry(gShape, { depth: 0.09, bevelEnabled: false }),
        gz < 0 ? louverMat : skylightMat
      );
      valance.position.set(cx, springY + 0.12, gz);
      shed.add(valance);
      const gRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.036, 6, 16), ironMat);
      gRing.position.set(cx, springY + trussRise * 0.44, gz + (gz < 0 ? -0.04 : 0.1));
      shed.add(gRing);
      // Curved Victorian wrought-iron arch rib framing open portal mouth beneath each gable
      const archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx - halfSpan + 0.1, springY - 0.55, gz + 0.04),
        new THREE.Vector3(cx - halfSpan * 0.65, springY + 0.04, gz + 0.04),
        new THREE.Vector3(cx, springY + 0.16, gz + 0.04),
        new THREE.Vector3(cx + halfSpan * 0.65, springY + 0.04, gz + 0.04),
        new THREE.Vector3(cx + halfSpan - 0.1, springY - 0.55, gz + 0.04),
      ]);
      shed.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 16, 0.048, 6, false), ironMat));
      // Horizontal bottom portal fascia beam uniting valance with colonnade
      addBox(shed, spanW - 0.04, 0.13, 0.14, ironMat, cx, springY + 0.06, gz + 0.03);
    });
  }

  [-1, 1].forEach((side) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.065, lengthZ + 0.15), roofIronMat);
    skirt.position.set(side * (totalWidth * 0.5 + 0.54), springY - 0.34, -lengthZ * 0.5);
    skirt.rotation.z = side * -0.22;
    skirt.castShadow = true;
    shed.add(skirt);
    addBox(shed, 0.05, 0.22, lengthZ + 0.15, ironMat, side * (totalWidth * 0.5 + 1.08), springY - 0.54, -lengthZ * 0.5);
    // Cast-iron rainwater downpipes descending from outer valley gutters at mid/end bays
    [-0.5, -lengthZ * 0.5, -lengthZ + 0.5].forEach((dz) => {
      addCyl(shed, 0.032, 0.032, springY - 0.24, 6, ironMat, side * (totalWidth * 0.5 + 0.08), 0.26, dz);
    });
  });

  // Vintage cast-iron platform nameboards & globe lamp posts grounding human railway scale
  const boardMat = makeMat(0x283630, { roughness: 0.72, metalness: 0.18 });
  const lampGlass = makeMat(0xe8dec2, { roughness: 0.25, metalness: 0.05, emissive: 0x3f3018, emissiveIntensity: 0.35 });
  platformSpecs.forEach(([px]) => {
    [-lengthZ + 0.85, -lengthZ * 0.48].forEach((bz) => {
      addBox(shed, 0.76, 0.22, 0.045, boardMat, px, Math.min(1.78, springY - 0.36), bz);
      [-0.26, 0.26].forEach((rx) => addCyl(shed, 0.012, 0.012, 0.36, 4, ironMat, px + rx, Math.min(1.89, springY - 0.25), bz));
    });
    [-lengthZ * 0.22, -lengthZ * 0.76].forEach((lz) => {
      addCyl(shed, 0.022, 0.032, 1.06, 6, ironMat, px, 0.48, lz);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 7, 5), lampGlass);
      globe.position.set(px, 1.6, lz);
      shed.add(globe);
    });
  });

  return shed;
}

// Custom helper: Recessed Gothic lancet window bay with sill, drip-mould hood & teak mullions
function addCSMTWindow(
  parent: THREE.Group,
  w: number,
  h: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  teakMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, w + 0.16, 0.085, 0.2, frameMat, 0, -0.02, 0.05);
  const panel = makePointedArchPanel(w + 0.14, h + 0.12, 0.16, w * 0.74, h * 0.8, frameMat, 'gothic');
  panel.position.set(0, 0, -0.02);
  g.add(panel);
  addBox(g, w + 0.2, 0.055, 0.13, frameMat, 0, h + 0.1, 0.07);
  addBox(g, w * 0.76, h * 0.82, 0.05, glassMat, 0, 0.05, -0.02);
  addBox(g, 0.045, h * 0.82, 0.07, teakMat, 0, 0.05, 0.01);
  addBox(g, w * 0.74, 0.04, 0.07, teakMat, 0, h * 0.44, 0.01);
  parent.add(g);
}

// Custom helper: Authentic Venetian/Bombay-Gothic paired bifora window (central colonnette + upper oculus!)
function addBiforaWindow(
  parent: THREE.Group,
  w: number,
  h: number,
  frameMat: THREE.Material,
  colMat: THREE.Material,
  glassMat: THREE.Material,
  teakMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  // Projecting stone sill & enclosing pointed stone arch hood
  addBox(g, w + 0.2, 0.09, 0.22, frameMat, 0, -0.02, 0.06);
  const outerArch = makePointedArchPanel(w + 0.16, h + 0.14, 0.18, w * 0.84, h * 0.88, frameMat, 'gothic');
  outerArch.position.set(0, 0, -0.02);
  g.add(outerArch);
  // Deeply recessed glass + flanking teak sub-frames
  addBox(g, w * 0.82, h * 0.82, 0.05, glassMat, 0, 0.05, -0.03);
  [-w * 0.2, w * 0.2].forEach((ox) => {
    addBox(g, 0.032, h * 0.62, 0.065, teakMat, ox, 0.05, 0.0);
  });
  // Signature slender central marble/granite colonnette dividing the two pointed lights
  addCyl(g, 0.032, 0.038, h * 0.62, 6, colMat, 0, 0.05, 0.025);
  addBox(g, 0.11, 0.05, 0.09, frameMat, 0, h * 0.65, 0.025);
  // Pierced stone oculus ring tucked cleanly in spandrel above the twin sub-lights
  const oc = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, h) * 0.11, 0.022, 5, 10), frameMat);
  oc.position.set(0, h * 0.78, 0.04);
  g.add(oc);
  addBox(g, w + 0.24, 0.055, 0.15, frameMat, 0, h + 0.12, 0.07);
  parent.add(g);
}

// Custom helper: Utilitarian Mumbai heritage office window with angled Burma teak louvered shutters
function addLouveredOfficeWindow(
  parent: THREE.Group,
  w: number,
  h: number,
  frameMat: THREE.Material,
  glassMat: THREE.Material,
  teakMat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  addBox(g, w + 0.18, 0.085, 0.2, frameMat, 0, -0.02, 0.06);
  addBox(g, w + 0.14, h + 0.1, 0.12, frameMat, 0, 0, -0.02);
  addBox(g, w * 0.84, h * 0.88, 0.05, glassMat, 0, 0.05, 0.02);
  addBox(g, w * 0.92, 0.045, 0.08, teakMat, 0, h * 0.56, 0.045);
  // Flanking open wooden monsoon shutter leaves
  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h * 0.84, 0.035), teakMat);
    sh.position.set(side * (w * 0.5), 0.05 + h * 0.42, 0.07);
    sh.rotation.y = side * -0.45;
    g.add(sh);
  });
  // Simple stone lintel hood
  addBox(g, w + 0.22, 0.09, 0.16, frameMat, 0, h + 0.08, 0.06);
  parent.add(g);
}

// Custom helper: Clean Gothic wing gable with varied authentic window compositions & floral crockets
function addWingGable(
  parent: THREE.Group,
  wingW: number,
  gableH: number,
  malad: THREE.Material,
  porbandar: THREE.Material,
  accent: THREE.Material,
  slate: THREE.Material,
  glass: THREE.Material,
  teak: THREE.Material,
  iron: THREE.Material,
  x: number,
  baseY: number,
  z: number,
  rotY = 0,
  variant: 'triplet' | 'rose' | 'lancetPair' = 'triplet'
) {
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.rotation.y = rotY;

  const shape = new THREE.Shape();
  shape.moveTo(-wingW * 0.5, 0);
  shape.lineTo(wingW * 0.5, 0);
  shape.lineTo(0, gableH);
  shape.closePath();
  const triGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  applyWorldBoxUVs(triGeo, 2.4);
  const tri = new THREE.Mesh(triGeo, malad);
  tri.position.z = -0.18;
  tri.castShadow = true;
  tri.receiveShadow = true;
  g.add(tri);

  const slopeLen = Math.hypot(wingW * 0.52, gableH);
  const slopeAng = Math.atan2(gableH, wingW * 0.5);
  [-1, 1].forEach((side) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, 0.46), porbandar);
    beam.position.set(side * wingW * 0.25, gableH * 0.5, 0);
    beam.rotation.z = side * -slopeAng;
    beam.castShadow = true;
    g.add(beam);
    // Carved floral stone crocket buds along coping rake
    [0.24, 0.52, 0.78].forEach((f) => {
      addBeveledBox(g, 0.09, 0.11, 0.14, 0.015, porbandar, side * wingW * 0.5 * (1 - f), gableH * f + 0.09, 0);
    });
  });

  if (variant === 'rose') {
    // Grand circular Gothic wheel window framed by blind lancets (East stair-hall gable)
    const roseR = Math.min(wingW * 0.13, gableH * 0.26);
    const roseY = gableH * 0.38;
    const roseRing = new THREE.Mesh(new THREE.TorusGeometry(roseR, 0.055, 6, 16), porbandar);
    roseRing.position.set(0, roseY, 0.21);
    g.add(roseRing);
    const roseGlass = new THREE.Mesh(new THREE.CircleGeometry(roseR - 0.02, 16), glass);
    roseGlass.position.set(0, roseY, 0.195);
    g.add(roseGlass);
    for (let s = 0; s < 6; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.025, roseR * 1.9, 0.03), porbandar);
      sp.position.set(0, roseY, 0.215);
      sp.rotation.z = (s / 6) * Math.PI;
      g.add(sp);
    }
    [-wingW * 0.25, wingW * 0.25].forEach((lx) => {
      addCSMTWindow(g, 0.36, Math.min(0.68, gableH * 0.44), porbandar, glass, teak, lx, 0.14, 0.2);
    });
  } else if (variant === 'lancetPair') {
    // Paired Venetian bifora lights crowned by a small quatrefoil oculus (South wing / rear gablets)
    const lw = Math.min(0.56, wingW * 0.22);
    const lh = Math.min(0.84, gableH * 0.5);
    [-wingW * 0.15, wingW * 0.15].forEach((lx) => {
      addCSMTWindow(g, lw, lh, porbandar, glass, teak, lx, 0.12, 0.2);
    });
    const oc = new THREE.Mesh(new THREE.TorusGeometry(Math.min(0.18, gableH * 0.1), 0.032, 5, 12), porbandar);
    oc.position.set(0, Math.min(gableH * 0.68, 0.18 + lh + 0.2), 0.22);
    g.add(oc);
  } else {
    addCSMTWindow(g, 0.48, 0.98, porbandar, glass, teak, 0, 0.12, 0.2);
    addCSMTWindow(g, 0.38, 0.64, porbandar, glass, teak, -wingW * 0.22, 0.12, 0.2);
    addCSMTWindow(g, 0.38, 0.64, porbandar, glass, teak, wingW * 0.22, 0.12, 0.2);
  }
  addBox(g, wingW * 0.94, 0.11, 0.42, accent, 0, 0.02, 0);

  addCyl(g, 0.085, 0.13, 0.4, 6, porbandar, 0, gableH - 0.04, 0);
  addCone(g, 0.11, 0.34, 6, slate, 0, gableH + 0.34, 0);
  addCyl(g, 0.014, 0.03, 0.3, 6, iron, 0, gableH + 0.68, 0);

  parent.add(g);
}

// Custom helper: Tiered pointed Gothic arcade with clustered piers, carved capitals & polychrome voussoirs
function addCSMTTierArcade(
  parent: THREE.Group,
  count: number,
  bayW: number,
  h: number,
  depth: number,
  archW: number,
  archH: number,
  wallMat: THREE.Material,
  colMat: THREE.Material,
  maladMat: THREE.Material,
  redMat: THREE.Material,
  porbandarMat: THREE.Material,
  cx: number,
  baseY: number,
  cz: number,
  rotY = 0
) {
  const row = new THREE.Group();
  row.position.set(cx, baseY, cz);
  row.rotation.y = rotY;
  addArcadeRow(row, count, bayW, h, depth, archW, archH, wallMat, 0, 0, 0, 0, 'gothic');
  const startX = -((count - 1) * bayW) * 0.5;
  for (let i = 0; i <= count; i++) {
    const px = startX - bayW * 0.5 + i * bayW;
    addClusteredPillar(row, h, depth * 0.25, colMat, wallMat, px, 0, depth * 0.48);
  }
  for (let i = 0; i < count; i++) {
    const ax = startX + i * bayW;
    addPolychromeVoussoirs(row, archW, archH, depth * 0.24, maladMat, redMat, porbandarMat, ax, 0, depth * 0.44);
  }
  parent.add(row);
}

export function buildCSMTMonument(): THREE.Group {
  const g = new THREE.Group();
  g.name = 'csmt-mumbai-reconstruction';

  // === Authentic High-Contrast Historical CSMT Materials (crisp read in studio lighting!) ===
  const malad = makeMat(0xd6ba8c, { roughness: 0.84, texture: 'buffSandstone', normalScale: 0.72 });
  const maladDark = makeMat(0xbe9e6e, { roughness: 0.86, texture: 'buffSandstone', normalScale: 0.76 });
  const porbandar = makeMat(0xefe8da, { roughness: 0.62, texture: 'marble', normalScale: 0.34 });
  const basalt = makeMat(0x464440, { roughness: 0.9, texture: 'basalt', normalScale: 0.78 });
  const granite = makeMat(0x6d6862, { roughness: 0.6, texture: 'granite', normalScale: 0.48 });
  const redAccent = makeMat(0xa5523b, { roughness: 0.8, texture: 'redSandstone', normalScale: 0.56 });
  const slate = makeMat(0x536070, { roughness: 0.74, texture: 'slateRoof', normalScale: 0.68 });
  const teak = makeMat(0x5b3722, { roughness: 0.74, texture: 'timber', normalScale: 0.45 });
  const iron = makeMat(0x252b31, { roughness: 0.42, metalness: 0.74 });
  const roofIron = makeMat(0x8f98a0, { roughness: 0.58, metalness: 0.5, texture: 'slateRoof', normalScale: 0.68 });
  const louverDark = makeMat(0x23282d, { roughness: 0.68, metalness: 0.45 });
  const bronze = makeMat(0x708266, { roughness: 0.38, metalness: 0.74 });
  const mutedGold = makeMat(0xc9a452, { roughness: 0.3, metalness: 0.82 });
  const darkRecess = makeMat(0x14100d, { roughness: 0.99 });
  const darkGlass = makeMat(0x243440, { roughness: 0.28 });
  const lawn = makeMat(0x4e6e40, { roughness: 0.96, texture: 'grass', normalScale: 0.35 });
  const paving = makeMat(0xb2a899, { roughness: 0.9, texture: 'sand', normalScale: 0.4 });
  const clockMat = makeMat(0xffffff, { roughness: 0.4, texture: 'clockFace' });
  const stainedGlass = makeMat(0x6aa0be, {
    roughness: 0.16,
    metalness: 0.22,
    transparent: true,
    opacity: 0.88,
    texture: 'stainedGlass',
    doubleSide: true,
  });
  const skylightGlass = makeMat(0x9ad0e8, {
    roughness: 0.22,
    metalness: 0.18,
    transparent: true,
    opacity: 0.76,
    doubleSide: true,
  });
  skylightGlass.depthWrite = false;

  // === 1. WIDE GROUND SITE PLINTH, FORECOURT GARDEN & LION/TIGER GATE PIERS ===
  addBeveledBox(g, 28.4, 0.24, 24.8, 0.03, paving, 0, 0, -1.7);
  const baseY = 0.24;

  // Open West forecourt manicured garden plots inside the C-shaped courtyard
  [-4.45, 4.45].forEach((lx) => {
    addBox(g, 4.6, 0.05, 3.85, lawn, lx, baseY, 5.5);
    addBox(g, 4.72, 0.075, 0.12, basalt, lx, baseY, 3.55);
    addBox(g, 4.72, 0.075, 0.12, basalt, lx, baseY, 7.45);
  });
  // Ceremonial carriageway to central porte-cochère + subtle SE admin service yard apron border
  addBox(g, 3.9, 0.06, 6.2, basalt, 0, baseY + 0.005, 6.45);
  addBox(g, 6.4, 0.04, 0.14, basalt, -8.5, baseY, -3.4); // Low curb separating open SE admin yard

  // Low basalt & open wrought-iron picket front boundary fence + Lion (South) & Tiger (North) piers
  [-5.25, 5.25].forEach((fx) => {
    addBox(g, 3.9, 0.34, 0.24, basalt, fx, baseY, 8.35);
    addBox(g, 3.9, 0.04, 0.06, iron, fx, baseY + 0.35, 8.35);
    addBox(g, 3.9, 0.04, 0.06, iron, fx, baseY + 0.62, 8.35);
    for (let p = -8; p <= 8; p++) {
      addBox(g, 0.032, 0.32, 0.032, iron, fx + p * 0.23, baseY + 0.36, 8.35);
    }
  });
  [-2.35, 2.35].forEach((gx) => {
    addBeveledBox(g, 0.62, 1.32, 0.62, 0.025, malad, gx, baseY, 8.35);
    addCorniceBand(g, 0.72, 0.12, 0.72, porbandar, gx, baseY + 1.28, 8.35);
    addGateGuardian(g, porbandar, gx, baseY + 1.4, 8.35, gx < 0);
  });

  // === 2. WIDE HORIZONTAL C-SHAPED ADMINISTRATIVE SPINE ===
  addMouldedPlinth(g, 22.8, 0.32, 3.6, basalt, porbandar, 0, baseY, 0.95);
  const f0 = baseY + 0.32; // Ground floor start = 0.56

  addBox(g, 21.8, 4.18, 2.52, darkRecess, 0, f0, 0.95);

  // WEST courtyard recessed verandah wings flanking central porch
  [-4.98, 4.98].forEach((wx) => {
    addCSMTTierArcade(g, 3, 1.56, 1.68, 0.34, 0.98, 1.34, malad, granite, malad, redAccent, porbandar, wx, f0, 2.38, 0);
    addCSMTTierArcade(g, 3, 1.56, 1.56, 0.3, 0.9, 1.24, maladDark, porbandar, malad, redAccent, porbandar, wx, f0 + 1.84, 2.38, 0);
    addChhajja(g, 4.86, 0.48, porbandar, basalt, wx, f0 + 1.72, 2.5, 0);
    addChhajja(g, 4.86, 0.44, porbandar, basalt, wx, f0 + 3.44, 2.5, 0);
    [-1.56, 0, 1.56].forEach((dx) => {
      addBox(g, 0.66, 1.26, 0.1, teak, wx + dx, f0, 1.88);
    });
  });

  // String courses spanning full central spine
  addCorniceBand(g, 22.3, 0.15, 3.22, porbandar, 0, f0 + 1.68, 0.95);
  addBox(g, 22.15, 0.11, 3.14, redAccent, 0, f0 + 1.82, 0.95);
  addCorniceBand(g, 22.35, 0.15, 3.26, porbandar, 0, f0 + 3.42, 0.95);

  // Second-floor clerestory attic wall & pierced balustrades
  addBeveledBox(g, 22.0, 0.88, 2.94, 0.02, malad, 0, f0 + 3.56, 0.95);
  [-6.55, -5.0, -3.45, 3.45, 5.0, 6.55].forEach((wx) => {
    addCSMTWindow(g, 0.62, 0.58, porbandar, stainedGlass, teak, wx, f0 + 3.66, 2.43, 0);
  });
  addCorniceBand(g, 22.42, 0.18, 3.32, porbandar, 0, f0 + 4.34, 0.95);
  addPiercedBalustrade(g, 14.4, 0.3, 0.14, porbandar, 0, f0 + 4.5, 2.48, 0);
  addPiercedBalustrade(g, 14.4, 0.3, 0.14, porbandar, 0, f0 + 4.5, -0.58, Math.PI);

  // EAST rear elevation: broken into authentic rhythmic wing pavilions + buttresses (NO 13 identical cloned arches!)
  // South-East Admin Office facade: authentic louvered heritage office windows, rainwater downspouts & service door!
  [-8.6, -6.9, -5.2, -3.5].forEach((wx) => {
    if (wx === -6.9) {
      addBox(g, 0.82, 1.32, 0.14, teak, wx, f0, -0.5);
      addBox(g, 1.2, 0.14, 0.56, basalt, wx, baseY, -0.82);
      addBox(g, 1.06, 0.08, 0.42, basalt, wx, baseY + 0.14, -0.74);
    } else {
      addLouveredOfficeWindow(g, 0.74, 1.22, porbandar, darkGlass, teak, wx, f0 + 0.2, -0.52, Math.PI);
    }
    addLouveredOfficeWindow(g, 0.74, 1.14, porbandar, darkGlass, teak, wx, f0 + 2.02, -0.52, Math.PI);
    addCSMTWindow(g, 0.58, 0.56, porbandar, stainedGlass, teak, wx, f0 + 3.66, -0.53, Math.PI);
    addBeveledBox(g, 0.22, 4.18, 0.18, 0.015, porbandar, wx - 0.85, f0, -0.58);
  });
  // Cast-iron monsoon rainwater downspouts along SE East elevation piers
  [-9.42, -4.35].forEach((dx) => {
    addCyl(g, 0.036, 0.036, 4.12, 6, iron, dx, baseY + 0.34, -0.68);
  });
  // Restrained masonry service ventilation/chimney stack on SE rear roof slope
  addBeveledBox(g, 0.46, 1.65, 0.46, 0.02, maladDark, -5.85, f0 + 4.92, 0.28);
  addCorniceBand(g, 0.56, 0.12, 0.56, porbandar, -5.85, f0 + 6.48, 0.28);
  addChhajja(g, 7.6, 0.42, porbandar, basalt, -6.05, f0 + 1.72, -0.58, Math.PI);
  // North-East Passenger Concourse arcade leading out of Star Chamber booking hall toward the train shed
  addCSMTTierArcade(g, 4, 1.56, 1.68, 0.34, 0.98, 1.32, malad, granite, malad, redAccent, porbandar, 5.8, f0, -0.48, Math.PI);
  addCSMTTierArcade(g, 4, 1.56, 1.56, 0.3, 0.92, 1.24, maladDark, porbandar, malad, redAccent, porbandar, 5.8, f0 + 1.84, -0.48, Math.PI);
  [3.46, 5.02, 6.58, 8.14].forEach((dx) => {
    addBox(g, 0.72, 1.3, 0.12, teak, dx, f0, -0.05);
    addCSMTWindow(g, 0.62, 0.56, porbandar, stainedGlass, teak, dx, f0 + 3.66, -0.53, Math.PI);
  });
  // East wing projecting gablets breaking flat rear eaves asymmetrically (distinct lancet-pair vs triplet)
  addWingGable(g, 2.35, 1.18, malad, porbandar, redAccent, slate, stainedGlass, teak, iron, -6.05, f0 + 4.46, -0.56, Math.PI, 'lancetPair');
  addWingGable(g, 2.65, 1.38, malad, porbandar, redAccent, slate, stainedGlass, teak, iron, 5.8, f0 + 4.46, -0.56, Math.PI, 'triplet');
  addChhajja(g, 21.4, 0.42, porbandar, basalt, 0, f0 + 3.44, -0.58, Math.PI);

  // Steep Mangalore slate pitched roof spanning spine + iron ridge crest + West AND East rear dormers!
  addGableRoof(g, 22.2, 1.42, 3.16, slate, 0, f0 + 4.46, 0.95, 'x');
  addBox(g, 21.8, 0.18, 0.055, iron, 0, f0 + 5.86, 0.95);
  [-6.2, -4.4, 4.4, 6.2].forEach((dx) => {
    addBeveledBox(g, 0.46, 0.54, 0.42, 0.015, porbandar, dx, f0 + 4.74, 1.72);
    addBox(g, 0.22, 0.3, 0.06, stainedGlass, dx, f0 + 4.82, 1.94);
    addGableRoof(g, 0.52, 0.3, 0.46, slate, dx, f0 + 5.26, 1.72, 'z');
  });
  [-8.3, -3.5, 3.3, 8.2].forEach((dx) => {
    addBeveledBox(g, 0.44, 0.52, 0.4, 0.015, porbandar, dx, f0 + 4.74, 0.18);
    addBox(g, 0.2, 0.28, 0.06, stainedGlass, dx, f0 + 4.82, -0.04);
    addGableRoof(g, 0.5, 0.28, 0.44, slate, dx, f0 + 5.24, 0.18, 'z');
  });

  // === 3. NORTH (STAR CHAMBER) & SOUTH (ADMIN) WINGS — TRUE FUNCTIONAL ASYMMETRY ===
  const wings = [
    { name: 'south', centerX: -9.28, width: 3.8, length: 6.9, roofH: 1.72, isNorth: false },
    { name: 'north', centerX: 9.38, width: 4.05, length: 7.35, roofH: 1.98, isNorth: true },
  ];

  wings.forEach((wg) => {
    const innerDir = wg.isNorth ? -1 : 1;
    const wingCZ = -0.58 + wg.length * 0.5;
    const frontZ = -0.58 + wg.length;
    const outerX = wg.centerX - innerDir * (wg.width * 0.5);
    const innerX = wg.centerX + innerDir * (wg.width * 0.5);

    addMouldedPlinth(g, wg.width + 0.34, 0.32, wg.length + 0.24, basalt, porbandar, wg.centerX, baseY, wingCZ);
    addBeveledBox(g, wg.width, 4.24, wg.length, 0.03, malad, wg.centerX, f0, wingCZ);

    addCorniceBand(g, wg.width + 0.22, 0.15, wg.length + 0.18, porbandar, wg.centerX, f0 + 1.68, wingCZ);
    addBox(g, wg.width + 0.14, 0.11, wg.length + 0.12, redAccent, wg.centerX, f0 + 1.82, wingCZ);
    addCorniceBand(g, wg.width + 0.22, 0.15, wg.length + 0.18, porbandar, wg.centerX, f0 + 3.42, wingCZ);
    addCorniceBand(g, wg.width + 0.28, 0.18, wg.length + 0.24, porbandar, wg.centerX, f0 + 4.18, wingCZ);

    // Inner courtyard 2-tier deeply shadowed open Gothic loggia arcades + chhajjas
    const arcCZ = 2.6 + (frontZ - 2.6) * 0.5;
    const innerRot = innerDir > 0 ? Math.PI / 2 : -Math.PI / 2;
    addBox(g, 0.12, 3.44, 3.92, darkRecess, innerX + innerDir * 0.01, f0, arcCZ);
    addCSMTTierArcade(
      g, 3, 1.32, 1.66, 0.3, 0.84, 1.3, maladDark, granite, malad, redAccent, porbandar,
      innerX + innerDir * 0.16, f0, arcCZ, innerRot
    );
    addCSMTTierArcade(
      g, 3, 1.32, 1.54, 0.28, 0.82, 1.22, maladDark, porbandar, malad, redAccent, porbandar,
      innerX + innerDir * 0.16, f0 + 1.84, arcCZ, innerRot
    );
    addChhajja(g, wg.length - 2.5, 0.48, porbandar, basalt, innerX + innerDir * 0.24, f0 + 1.72, arcCZ, innerRot);
    addChhajja(g, wg.length - 2.5, 0.46, porbandar, basalt, innerX + innerDir * 0.24, f0 + 3.46, arcCZ, innerRot);

    // Outer side elevation: layered vertical Gothic buttresses + varied window archetypes!
    const outRot = innerDir > 0 ? -Math.PI / 2 : Math.PI / 2;
    const zBays = [1.25, 2.65, 4.1, 5.45].filter((z) => z < frontZ - 0.55);
    zBays.forEach((wz, idx) => {
      if (wg.isNorth) {
        addBiforaWindow(g, 0.86, 1.16, porbandar, granite, stainedGlass, teak, outerX - innerDir * 0.02, f0 + 0.22, wz, outRot);
        addBiforaWindow(g, 0.86, 1.12, porbandar, porbandar, stainedGlass, teak, outerX - innerDir * 0.02, f0 + 2.02, wz, outRot);
      } else {
        addLouveredOfficeWindow(g, 0.76, 1.14, porbandar, darkGlass, teak, outerX - innerDir * 0.02, f0 + 0.22, wz, outRot);
        addBiforaWindow(g, 0.82, 1.1, porbandar, porbandar, stainedGlass, teak, outerX - innerDir * 0.02, f0 + 2.02, wz, outRot);
      }
      addCSMTWindow(g, 0.56, 0.56, porbandar, stainedGlass, teak, outerX - innerDir * 0.02, f0 + 3.58, wz, outRot);
      // Stepped vertical Victorian-Gothic buttress piers giving strong side-elevation depth
      if (idx < zBays.length - 1) {
        const bz = (wz + zBays[idx + 1]) * 0.5;
        addBeveledBox(g, 0.34, 2.25, 0.26, 0.02, porbandar, outerX - innerDir * 0.14, f0, bz);
        addBeveledBox(g, 0.24, 2.02, 0.2, 0.02, porbandar, outerX - innerDir * 0.1, f0 + 2.22, bz);
        addCone(g, 0.14, 0.42, 4, slate, outerX - innerDir * 0.1, f0 + 4.44, bz);
      }
    });
    addJharokhaBay(
      g, outerX - innerDir * 0.02, f0 + 1.98, 3.45, 1.05, 1.04, 0.44,
      malad, porbandar, stainedGlass, outRot, false, true
    );
    addChhajja(g, wg.length - 0.9, 0.46, porbandar, basalt, outerX - innerDir * 0.06, f0 + 3.46, wingCZ, outRot);

    if (wg.isNorth) {
      // North Wing: prominent Star Chamber booking-hall transept & East passenger link gallery!
      addBeveledBox(g, 0.48, 4.24, 2.7, 0.02, malad, outerX + 0.2, f0, 2.85);
      addWingGable(g, 2.8, 1.72, malad, porbandar, redAccent, slate, stainedGlass, teak, iron, outerX + 0.4, f0 + 4.24, 2.85, Math.PI / 2);
      // North-East Star Chamber covered booking-hall annex connecting directly into the railway concourse
      addBeveledBox(g, 3.6, 3.2, 2.0, 0.03, maladDark, wg.centerX, f0, -1.55);
      addGableRoof(g, 3.8, 0.92, 2.1, slate, wg.centerX, f0 + 3.2, -1.55, 'z');
      addBiforaWindow(g, 0.92, 1.45, porbandar, granite, stainedGlass, teak, wg.centerX + 1.82, f0 + 0.8, -1.55, Math.PI / 2);
    } else {
      // South Wing: distinct projecting side administrative entrance portico & stair turret!
      addBeveledBox(g, 0.42, 4.6, 1.72, 0.02, maladDark, outerX - 0.16, f0, 2.25);
      addGableRoof(g, 1.86, 0.94, 0.68, slate, outerX - 0.16, f0 + 4.6, 2.25, 'x');
      addBeveledBox(g, 0.95, 0.2, 1.95, 0.02, porbandar, outerX - 0.62, f0 + 1.66, 2.25);
      [-0.78, 0.78].forEach((pz) => {
        addClusteredPillar(g, 1.66, 0.18, granite, porbandar, outerX - 1.0, f0, 2.25 + pz);
      });
    }

    // West Wing Front Elevation: Star Chamber triple lancets vs South paired Venetian bifora windows
    if (wg.isNorth) {
      [-0.98, 0, 0.98].forEach((ox) => {
        addCSMTWindow(g, 0.68, 1.32, porbandar, stainedGlass, teak, wg.centerX + ox, f0 + 0.22, frontZ + 0.02, 0);
        addCSMTWindow(g, 0.68, 1.24, porbandar, stainedGlass, teak, wg.centerX + ox, f0 + 2.02, frontZ + 0.02, 0);
      });
    } else {
      [-0.82, 0.82].forEach((ox) => {
        addBiforaWindow(g, 1.02, 1.26, porbandar, granite, stainedGlass, teak, wg.centerX + ox, f0 + 0.22, frontZ + 0.02, 0);
        addBiforaWindow(g, 1.02, 1.2, porbandar, porbandar, stainedGlass, teak, wg.centerX + ox, f0 + 2.02, frontZ + 0.02, 0);
      });
    }
    addChhajja(g, wg.width + 0.1, 0.46, porbandar, basalt, wg.centerX, f0 + 3.46, frontZ + 0.06, 0);
    addPiercedBalustrade(g, wg.width - 0.3, 0.26, 0.12, porbandar, wg.centerX, f0 + 4.28, frontZ + 0.05, 0);

    addGableRoof(g, wg.width + 0.32, wg.roofH, wg.length + 0.16, slate, wg.centerX, f0 + 4.28, wingCZ, 'z');
    addBox(g, 0.055, 0.18, wg.length - 0.6, iron, wg.centerX, f0 + 4.28 + wg.roofH - 0.02, wingCZ);
    addWingGable(
      g, wg.width + 0.26, wg.roofH + 0.1, malad, porbandar, redAccent, slate, stainedGlass, teak, iron,
      wg.centerX, f0 + 4.28, frontZ - 0.12, 0, wg.isNorth ? 'triplet' : 'lancetPair'
    );
  });

  // === 4. PROMINENT SQUARE-CHAMFERED BOMBAY-GOTHIC CORNER TURRET PAVILIONS ===
  const frontSouthTurret = buildCSMTTurretPavilion(
    malad, porbandar, basalt, redAccent, slate, iron, darkGlass, 4.95, 2.35, 0.62, true
  );
  frontSouthTurret.position.set(-11.12, baseY, 6.26);
  g.add(frontSouthTurret);

  const frontNorthTurret = buildCSMTTurretPavilion(
    malad, porbandar, basalt, redAccent, slate, iron, darkGlass, 5.15, 2.55, 0.68, true
  );
  frontNorthTurret.position.set(11.35, baseY, 6.64);
  g.add(frontNorthTurret);

  const rearSouthTurret = buildCSMTTurretPavilion(
    malad, porbandar, basalt, redAccent, slate, iron, darkGlass, 4.7, 2.05, 0.54, false
  );
  rearSouthTurret.position.set(-11.12, baseY, -0.5);
  g.add(rearSouthTurret);

  const rearNorthTurret = buildCSMTTurretPavilion(
    malad, porbandar, basalt, redAccent, slate, iron, darkGlass, 4.85, 2.15, 0.56, false
  );
  rearNorthTurret.position.set(11.35, baseY, -0.5);
  g.add(rearNorthTurret);

  // Slender bartizan tourelles anchoring inner C-shaped courtyard re-entrant corners
  [-7.42, 7.42].forEach((tx) => {
    addCyl(g, 0.2, 0.24, 5.18, 8, malad, tx, f0, 2.55);
    addCorniceBand(g, 0.5, 0.14, 0.5, porbandar, tx, f0 + 4.95, 2.55);
    addCone(g, 0.3, 1.15, 8, slate, tx, f0 + 5.18, 2.55);
    addCyl(g, 0.015, 0.03, 0.4, 6, iron, tx, f0 + 6.32, 2.55);
  });

  // === 5. BOLD PROJECTING CENTRAL ENTRANCE (PORTE-COCHÈRE), CLOCK GABLE & NAVE SADDLE ROOF ===
  const centerZ = 3.45; // Projected boldly forward (+0.40) to anchor central tower silhouette!
  addMouldedPlinth(g, 5.36, 0.32, 3.4, basalt, porbandar, 0, baseY, centerZ);
  for (let s = 0; s < 3; s++) {
    addBox(g, 3.1 + s * 0.24, 0.1, 0.32, basalt, 0, baseY + (2 - s) * 0.1, 5.05 + s * 0.22);
  }

  // Deep central masonry bay physically uniting front porch with crossing base (NO floating gap!)
  addBeveledBox(g, 4.92, 4.82, 3.48, 0.03, malad, 0, f0, 2.8);
  // Steep high-pitched slate saddle roof uniting central clock gable cleanly into the dome podium!
  addGableRoof(g, 4.96, 1.62, 3.25, slate, 0, f0 + 4.82, 2.75, 'z');
  addBox(g, 0.065, 0.22, 3.1, iron, 0, f0 + 6.44, 2.75);

  addBox(g, 4.1, 2.1, 1.35, darkRecess, 0, f0, 4.02);
  addBox(g, 1.54, 1.72, 0.12, teak, 0, f0, 3.68);
  // Recessed vaulted stone porch soffit ribs inside carriage bay
  [-0.85, 0, 0.85].forEach((rx) => {
    addBox(g, 0.1, 0.12, 0.92, porbandar, rx, f0 + 1.98, 4.16);
  });

  // Tripartite porte-cochère: 3 genuinely OPEN non-overlapping pointed arch panels + granite piers!
  const centerPorchArch = makePointedArchPanel(2.36, 2.18, 0.44, 1.88, 1.9, porbandar, 'gothic');
  centerPorchArch.position.set(0, f0, 4.62);
  g.add(centerPorchArch);
  const innerArchOrder = makePointedArchPanel(2.04, 2.02, 0.24, 1.62, 1.74, maladDark, 'gothic');
  innerArchOrder.position.set(0, f0, 4.38);
  g.add(innerArchOrder);
  // Dark wrought-iron fanlight radial bars crowning central carriage doorway
  addBox(g, 1.56, 0.045, 0.055, iron, 0, f0 + 1.34, 3.76);
  [-0.45, 0, 0.45].forEach((fx) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.46, 0.03), iron);
    bar.position.set(fx * 0.5, f0 + 1.55, 3.76);
    bar.rotation.z = -fx * 0.65;
    g.add(bar);
  });
  addPolychromeVoussoirs(g, 1.9, 1.92, 0.18, malad, redAccent, porbandar, 0, f0, 4.84);
  addBeveledBox(g, 0.38, 0.18, 0.08, 0.02, porbandar, 0, f0 + 1.98, 4.9);
  [-1.82, 1.82].forEach((px) => {
    const sideArch = makePointedArchPanel(1.28, 2.18, 0.44, 0.84, 1.5, porbandar, 'gothic');
    sideArch.position.set(px, f0, 4.62);
    g.add(sideArch);
    addBox(g, 0.72, 1.46, 0.1, teak, px, f0, 3.68);
    addPolychromeVoussoirs(g, 0.84, 1.5, 0.16, malad, redAccent, porbandar, px, f0, 4.84);
    addClusteredPillar(g, 2.18, 0.25, granite, porbandar, px < 0 ? px + 0.64 : px - 0.64, f0, 4.82);
    // Curated carved portrait medallion roundels in outer spandrel piers (railway pioneers motif)
    const med = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.028, 6, 14), porbandar);
    med.position.set(px, f0 + 1.88, 4.86);
    g.add(med);
    const medCore = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 12), redAccent);
    medCore.rotation.x = Math.PI / 2;
    medCore.position.set(px, f0 + 1.88, 4.84);
    g.add(medCore);
  });
  [-2.38, 2.38].forEach((px) => {
    addClusteredPillar(g, 2.18, 0.27, granite, porbandar, px, f0, 4.82);
  });
  // Flanking pioneer portrait medallions on solid triangular spandrels of central carriage arch
  [-0.78, 0.78].forEach((mx) => {
    const med = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.022, 6, 12), porbandar);
    med.position.set(mx, f0 + 1.84, 4.87);
    g.add(med);
    const medCore = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 10), maladDark);
    medCore.rotation.x = Math.PI / 2;
    medCore.position.set(mx, f0 + 1.84, 4.85);
    g.add(medCore);
  });

  // First-floor projecting carved stone balcony supported on corbel console brackets
  addCorniceBand(g, 5.26, 0.2, 3.3, porbandar, 0, f0 + 2.1, centerZ);
  [-2.1, -1.05, 0, 1.05, 2.1].forEach((bx) => {
    addBeveledBox(g, 0.11, 0.18, 0.28, 0.015, porbandar, bx, f0 + 1.94, 4.78);
  });
  addPiercedBalustrade(g, 4.82, 0.34, 0.14, porbandar, 0, f0 + 2.3, 4.88, 0);

  // Overarching grand pointed hood mould with deep recessed shadow well + Y-tracery mullions
  addBox(g, 3.4, 1.72, 0.16, darkRecess, 0, f0 + 2.32, 4.46);
  const grandHood = makePointedArchPanel(3.78, 2.02, 0.26, 3.22, 1.72, porbandar, 'gothic');
  grandHood.position.set(0, f0 + 2.3, 4.62);
  g.add(grandHood);
  addCSMTWindow(g, 0.92, 1.62, porbandar, stainedGlass, teak, 0, f0 + 2.36, 4.54, 0);
  addCSMTWindow(g, 0.64, 1.38, porbandar, stainedGlass, teak, -1.16, f0 + 2.36, 4.54, 0);
  addCSMTWindow(g, 0.64, 1.38, porbandar, stainedGlass, teak, 1.16, f0 + 2.36, 4.54, 0);
  [-0.58, 0.58].forEach((tx) => {
    addBox(g, 0.075, 1.56, 0.14, porbandar, tx, f0 + 2.34, 4.64);
    const branch = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.52, 0.1), porbandar);
    branch.position.set(tx * 0.64, f0 + 3.7, 4.66);
    branch.rotation.z = tx > 0 ? 0.58 : -0.58;
    g.add(branch);
    const subOc = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 5, 10), porbandar);
    subOc.position.set(tx * 1.12, f0 + 3.56, 4.67);
    g.add(subOc);
  });
  const tympOculus = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 14), porbandar);
  tympOculus.position.set(0, f0 + 3.7, 4.68);
  g.add(tympOculus);

  // Upper cornice & sculpted corner gargoyles
  addCorniceBand(g, 5.24, 0.18, 3.24, porbandar, 0, f0 + 4.22, centerZ);
  [-2.42, 2.42].forEach((gx) => {
    addSculptedGargoyle(g, porbandar, gx, f0 + 4.16, 4.78, 0, 0.95);
  });

  // Historic empty carved Gothic baldachin niche with recessed backplate, colonnettes & side pinnacles
  const nicheY = f0 + 4.38;
  addBeveledBox(g, 0.36, 0.16, 0.22, 0.015, porbandar, 0, nicheY - 0.14, 4.62);
  addBeveledBox(g, 0.54, 0.1, 0.3, 0.015, porbandar, 0, nicheY, 4.62);
  addBox(g, 0.38, 0.46, 0.08, darkRecess, 0, nicheY + 0.08, 4.55);
  [-0.22, 0.22].forEach((nx) => {
    addCyl(g, 0.028, 0.034, 0.46, 6, porbandar, nx, nicheY + 0.09, 4.68);
    addCone(g, 0.048, 0.2, 6, porbandar, nx, nicheY + 0.56, 4.68);
  });
  const nicheArch = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 5, 10, Math.PI), porbandar);
  nicheArch.position.set(0, nicheY + 0.38, 4.69);
  g.add(nicheArch);
  addCone(g, 0.27, 0.34, 6, porbandar, 0, nicheY + 0.54, 4.62);

  // Twin soaring octagonal flanking spirelets framing the central clock gable
  [-2.34, 2.34].forEach((px) => {
    addCyl(g, 0.26, 0.3, 5.72, 8, malad, px, f0, 4.56);
    addCorniceBand(g, 0.66, 0.14, 0.66, porbandar, px, f0 + 4.22, 4.56);
    addCorniceBand(g, 0.7, 0.14, 0.7, porbandar, px, f0 + 5.66, 4.56);
    addCyl(g, 0.2, 0.24, 0.76, 8, porbandar, px, f0 + 5.78, 4.56);
    addCone(g, 0.26, 1.08, 8, slate, px, f0 + 6.54, 4.56);
    addCyl(g, 0.015, 0.03, 0.44, 6, iron, px, f0 + 7.62, 4.56);
  });

  // ICONIC CENTRAL WEST GABLE with LARGER, CRISP STATION CLOCK
  const gableBaseY = f0 + 4.86;
  const gH = 1.98;
  const gShape = new THREE.Shape();
  gShape.moveTo(-2.42, 0);
  gShape.lineTo(2.42, 0);
  gShape.lineTo(0, gH);
  gShape.closePath();
  const cGableGeo = new THREE.ExtrudeGeometry(gShape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  applyWorldBoxUVs(cGableGeo, 2.4);
  const cGable = new THREE.Mesh(cGableGeo, malad);
  cGable.position.set(0, gableBaseY, 4.0);
  cGable.castShadow = true;
  cGable.receiveShadow = true;
  g.add(cGable);

  const cgLen = Math.hypot(2.48, gH + 0.04);
  const cgAng = Math.atan2(gH, 2.42);
  [-1, 1].forEach((side) => {
    const coping = new THREE.Mesh(new THREE.BoxGeometry(cgLen, 0.22, 0.76), porbandar);
    coping.position.set(side * 1.21, gableBaseY + gH * 0.5, 4.31);
    coping.rotation.z = side * -cgAng;
    coping.castShadow = true;
    g.add(coping);
    [0.24, 0.5, 0.76].forEach((f) => {
      addBeveledBox(g, 0.11, 0.14, 0.18, 0.015, porbandar, side * 2.42 * (1 - f), gableBaseY + gH * f + 0.12, 4.31);
    });
  });

  // Sculpted allegorical gable apex group (Commerce, Engineering & Agriculture figures + heraldic crest)
  const apexY = gableBaseY + gH;
  addBeveledBox(g, 0.88, 0.18, 0.46, 0.02, porbandar, 0, apexY - 0.04, 4.31);
  addCyl(g, 0.064, 0.095, 0.36, 8, porbandar, 0, apexY + 0.14, 4.33);
  addBeveledBox(g, 0.15, 0.11, 0.1, 0.02, porbandar, 0, apexY + 0.48, 4.33);
  const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), porbandar);
  cHead.position.set(0, apexY + 0.59, 4.33);
  g.add(cHead);
  const crestOrb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), mutedGold);
  crestOrb.position.set(0, apexY + 0.72, 4.33);
  g.add(crestOrb);
  [-0.27, 0.27].forEach((fx) => {
    addCyl(g, 0.052, 0.08, 0.24, 7, porbandar, fx, apexY + 0.12, 4.33);
    const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.038, 7, 5), porbandar);
    fHead.position.set(fx, apexY + 0.39, 4.33);
    g.add(fHead);
  });

  const clockY = gableBaseY + 0.82;
  const clockBezel = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.085, 8, 28), porbandar);
  clockBezel.position.set(0, clockY, 4.68);
  clockBezel.castShadow = true;
  g.add(clockBezel);
  const clockRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.036, 6, 28), redAccent);
  clockRing.position.set(0, clockY, 4.66);
  g.add(clockRing);
  const clockDial = new THREE.Mesh(new THREE.CircleGeometry(0.61, 28), clockMat);
  clockDial.userData.skipAutoUV = true;
  clockDial.position.set(0, clockY, 4.7);
  g.add(clockDial);

  // === 6. ARTICULATED DOME CROSSING BASE, BROAD TWO-TIER DRUM, RIBBED DOME & STATUE OF PROGRESS ===
  const domeZ = 0.95;
  const podiumY = f0 + 4.46;

  // Grounded, broad square-to-octagon crossing base (authentic monumental CSMT massing)
  addBeveledBox(g, 4.56, 1.56, 4.56, 0.04, malad, 0, podiumY, domeZ);
  addCorniceBand(g, 4.78, 0.2, 4.78, porbandar, 0, podiumY + 1.5, domeZ);
  // Blind pointed gallery lancets carved onto all 4 square podium faces
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((ry) => {
    const faceG = new THREE.Group();
    faceG.position.set(0, podiumY + 0.34, domeZ);
    faceG.rotation.y = ry;
    [-1.08, 0, 1.08].forEach((lx) => {
      addCSMTWindow(faceG, 0.48, 0.86, porbandar, darkGlass, teak, lx, 0, 2.29);
    });
    g.add(faceG);
  });
  // Solid diagonal stone squinch wedge haunches + pitched slate hip cheeks (zero floating gaps!)
  [
    [-1.68, -1.68, Math.PI / 4],
    [1.68, -1.68, -Math.PI / 4],
    [-1.68, 1.68, (3 * Math.PI) / 4],
    [1.68, 1.68, -(3 * Math.PI) / 4],
  ].forEach(([sx, sz, ry]) => {
    const haunch = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.38, 1.08), malad);
    haunch.position.set(sx, podiumY + 1.52, domeZ + sz);
    haunch.rotation.y = ry;
    haunch.castShadow = true;
    g.add(haunch);
    const sq = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.13, 1.16), slate);
    sq.position.set(sx, podiumY + 1.7, domeZ + sz);
    sq.rotation.y = ry;
    sq.rotation.x = 0.34;
    sq.castShadow = true;
    g.add(sq);
  });
  // 4 slender corner turret pinnacles framing the squinch transition
  [
    [-2.14, -2.14],
    [2.14, -2.14],
    [-2.14, 2.14],
    [2.14, 2.14],
  ].forEach(([bx, bz]) => {
    addCyl(g, 0.25, 0.31, 1.98, 8, porbandar, bx, podiumY, domeZ + bz);
    addCone(g, 0.31, 0.86, 8, slate, bx, podiumY + 1.98, domeZ + bz);
    addCyl(g, 0.016, 0.032, 0.36, 6, iron, bx, podiumY + 2.82, domeZ + bz);
  });

  // Broad, monumental octagonal drum matching real CSMT dome-to-frontage ratio (~18.2%)
  const drumBaseY = podiumY + 1.68;
  const drumR = 2.12;
  const drumH = 1.98;

  const drumPlinth = new THREE.Mesh(new THREE.CylinderGeometry(drumR + 0.14, drumR + 0.2, 0.22, 8), porbandar);
  drumPlinth.rotation.y = Math.PI / 8;
  drumPlinth.position.set(0, drumBaseY + 0.11, domeZ);
  g.add(drumPlinth);

  const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(drumR, drumR + 0.03, drumH, 8), malad);
  drumBody.rotation.y = Math.PI / 8;
  drumBody.position.set(0, drumBaseY + 0.22 + drumH / 2, domeZ);
  drumBody.castShadow = true;
  drumBody.receiveShadow = true;
  g.add(drumBody);

  const midRing = new THREE.Mesh(new THREE.CylinderGeometry(drumR + 0.07, drumR + 0.07, 0.09, 8), porbandar);
  midRing.rotation.y = Math.PI / 8;
  midRing.position.set(0, drumBaseY + 1.32, domeZ);
  g.add(midRing);

  const drumFrieze = new THREE.Mesh(new THREE.CylinderGeometry(drumR + 0.07, drumR + 0.07, 0.13, 8), redAccent);
  drumFrieze.rotation.y = Math.PI / 8;
  drumFrieze.position.set(0, drumBaseY + 2.02, domeZ);
  g.add(drumFrieze);

  const drumCornice = new THREE.Mesh(new THREE.CylinderGeometry(drumR + 0.18, drumR + 0.1, 0.18, 8), porbandar);
  drumCornice.rotation.y = Math.PI / 8;
  drumCornice.position.set(0, drumBaseY + 2.18, domeZ);
  g.add(drumCornice);

  // Scalloped dentil corbel brackets ringing the octagonal drum cornice
  for (let d = 0; d < 16; d++) {
    const aD = (d / 16) * Math.PI * 2;
    const dent = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.16), porbandar);
    dent.position.set(Math.cos(aD) * (drumR + 0.12), drumBaseY + 2.1, domeZ + Math.sin(aD) * (drumR + 0.12));
    dent.rotation.y = -aD + Math.PI / 2;
    g.add(dent);
  }

  // Pierced Gothic balustrade parapet encircling the octagonal dome base (no flat solid slabs!)
  const balR = drumR * Math.cos(Math.PI / 8) + 0.08;
  const balSegW = 2 * (drumR + 0.06) * Math.sin(Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const aFace = (i / 8) * Math.PI * 2;
    addPiercedBalustrade(
      g, balSegW - 0.12, 0.24, 0.1, porbandar,
      Math.cos(aFace) * balR, drumBaseY + 2.27, domeZ + Math.sin(aFace) * balR,
      -aFace + Math.PI / 2
    );
  }

  for (let i = 0; i < 8; i++) {
    const aCorner = Math.PI / 8 + (i / 8) * Math.PI * 2;
    const px = Math.cos(aCorner) * (drumR + 0.08);
    const pz = domeZ + Math.sin(aCorner) * (drumR + 0.08);
    addCyl(g, 0.11, 0.15, 2.28, 8, porbandar, px, drumBaseY + 0.18, pz);
    addCone(g, 0.16, 0.68, 8, slate, px, drumBaseY + 2.46, pz);
    addCyl(g, 0.014, 0.024, 0.26, 6, iron, px, drumBaseY + 3.12, pz);

    // Sculpted curved monsoon gargoyles projecting from every drum cornice angle
    addSculptedGargoyle(
      g,
      porbandar,
      Math.cos(aCorner) * (drumR + 0.16),
      drumBaseY + 2.14,
      domeZ + Math.sin(aCorner) * (drumR + 0.16),
      -aCorner + Math.PI / 2,
      0.85
    );

    const aFace = aCorner + Math.PI / 8;
    const faceR = drumR * Math.cos(Math.PI / 8) + 0.02;
    const fG = new THREE.Group();
    fG.position.set(Math.cos(aFace) * faceR, drumBaseY + 0.34, domeZ + Math.sin(aFace) * faceR);
    fG.rotation.y = -aFace + Math.PI / 2;
    [-0.28, 0.28].forEach((lx) => {
      addCSMTWindow(fG, 0.38, 0.84, porbandar, stainedGlass, teak, lx, 0, 0.015);
      addCSMTWindow(fG, 0.34, 0.4, porbandar, stainedGlass, teak, lx, 1.12, 0.015);
    });
    g.add(fG);
  }

  const domeSpringY = drumBaseY + 2.28;
  const domeH = 2.68;
  const dome = buildOctagonalRibbedDome(drumR - 0.02, 0.48, domeH, malad, porbandar, darkGlass);
  dome.position.set(0, domeSpringY, domeZ);
  g.add(dome);

  const lanternY = domeSpringY + domeH;
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.14, 8), porbandar);
  lanternBase.rotation.y = Math.PI / 8;
  lanternBase.position.set(0, lanternY + 0.07, domeZ);
  g.add(lanternBase);
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + (i / 8) * Math.PI * 2;
    addCyl(g, 0.042, 0.05, 0.54, 6, porbandar, Math.cos(a) * 0.42, lanternY + 0.14, domeZ + Math.sin(a) * 0.42);
  }
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.48, 8), porbandar);
  lanternCap.rotation.y = Math.PI / 8;
  lanternCap.position.set(0, lanternY + 0.92, domeZ);
  lanternCap.castShadow = true;
  g.add(lanternCap);

  const progressStatue = buildStatueOfProgress(bronze, mutedGold);
  progressStatue.position.set(0, lanternY + 1.16, domeZ);
  g.add(progressStatue);

  // === 7. INDEPENDENT EAST STAIR-HALL BAY + ENGINEERED CONCOURSE + PROPORTIONED 3-SPAN SHED ===
  addBeveledBox(g, 4.4, 4.92, 0.92, 0.03, malad, 0, f0, -0.8);
  addCorniceBand(g, 4.6, 0.15, 1.04, porbandar, 0, f0 + 1.68, -0.8);
  addCorniceBand(g, 4.6, 0.15, 1.04, porbandar, 0, f0 + 3.42, -0.8);
  addCorniceBand(g, 4.72, 0.18, 1.12, porbandar, 0, f0 + 4.82, -0.8);
  // Twin engaged octagonal rear buttress piers anchoring stair-hall into dome crossing tower above
  [-2.24, 2.24].forEach((bx) => {
    addCyl(g, 0.22, 0.26, 5.2, 8, malad, bx, f0, -1.24);
    addCorniceBand(g, 0.56, 0.14, 0.56, porbandar, bx, f0 + 4.82, -1.24);
    addCone(g, 0.28, 0.88, 8, slate, bx, f0 + 5.2, -1.24);
    addCyl(g, 0.015, 0.028, 0.32, 6, iron, bx, f0 + 6.08, -1.24);
    addSculptedGargoyle(g, porbandar, bx, f0 + 4.78, -1.38, Math.PI, 0.8);
  });
  // East grand passenger exit portal (cleanly below concourse fascia beam!)
  const eastPortal = makePointedArchPanel(2.2, 1.78, 0.26, 1.48, 1.48, porbandar, 'gothic');
  eastPortal.position.set(0, f0, -1.22);
  eastPortal.rotation.y = Math.PI;
  g.add(eastPortal);
  addPolychromeVoussoirs(g, 1.5, 1.5, 0.14, malad, redAccent, porbandar, 0, f0, -1.34, Math.PI);
  addBox(g, 1.62, 1.44, 0.12, teak, 0, f0, -1.16);
  [-1.38, 1.38].forEach((dx) => {
    addBox(g, 0.58, 1.2, 0.1, teak, dx, f0, -1.24);
  });
  // Upper East staircase triple lancets + shallow projecting inspection balcony rail
  addPiercedBalustrade(g, 3.6, 0.26, 0.12, porbandar, 0, f0 + 2.04, -1.36, Math.PI);
  [-1.08, 0, 1.08].forEach((lx) => {
    addCSMTWindow(g, 0.68, 1.15, porbandar, stainedGlass, teak, lx, f0 + 2.16, -1.26, Math.PI);
    addCSMTWindow(g, 0.68, 0.98, porbandar, stainedGlass, teak, lx, f0 + 3.62, -1.26, Math.PI);
  });
  // Distinct East stair-hall gable with circular rose wheel window!
  addWingGable(
    g, 4.5, 1.88, malad, porbandar, redAccent, slate, stainedGlass, teak, iron,
    0, f0 + 4.9, -1.04, Math.PI, 'rose'
  );

  // Low open-sided concourse apron flush with raised-pitch 3-span shed (SE admin yard stays open!)
  const shedCenterX = 3.2;
  addBox(g, 15.2, 0.14, 1.96, roofIron, shedCenterX, baseY + 2.2, -1.68);
  addBox(g, 15.2, 0.18, 0.16, iron, shedCenterX, baseY + 2.18, -2.58); // Bold steel fascia beam
  addBox(g, 14.4, 0.09, 0.72, skylightGlass, shedCenterX, baseY + 2.3, -1.78);
  [-4.2, -0.5, 3.2, 6.9, 10.6].forEach((cx) => {
    addCyl(g, 0.085, 0.105, 2.2, 8, iron, cx, baseY, -2.52);
    const kCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, baseY + 1.5, -2.52),
      new THREE.Vector3(cx, baseY + 2.0, -2.26),
      new THREE.Vector3(cx, baseY + 2.2, -1.96),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(kCurve, 6, 0.032, 5, false), iron));
  });

  // Prominent 3-span historic galvanized-iron train shed (~32° unmistakable ridge-and-furrow vaults!)
  const trainShed = buildRailwayTrainShed(
    14.4,
    10.4,
    1.48,
    2.24,
    iron,
    roofIron,
    skylightGlass,
    louverDark,
    paving,
    basalt,
    teak
  );
  trainShed.position.set(shedCenterX, baseY, -2.62);
  g.add(trainShed);

  // === 8. STATIC PER-MATERIAL DRAW-CALL BATCHING (fast rendering, exact transforms preserved!) ===
  g.updateMatrixWorld(true);
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const keepMeshes: THREE.Object3D[] = [];
  const toDispose: THREE.BufferGeometry[] = [];

  g.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (!m.isMesh) return;
    if ((m as THREE.InstancedMesh).isInstancedMesh || m.userData.skipAutoUV || Array.isArray(m.material)) {
      keepMeshes.push(m);
      return;
    }
    const mat = m.material as THREE.MeshStandardMaterial;
    const cloned = m.geometry.clone();
    if (mat.map && (m.geometry.type === 'BoxGeometry' || m.geometry.type === 'ExtrudeGeometry')) {
      applyWorldBoxUVs(cloned, 2.8);
    }
    cloned.applyMatrix4(m.matrixWorld);
    const nonIdx = cloned.index ? cloned.toNonIndexed() : cloned;
    if (nonIdx !== cloned) cloned.dispose();
    if (!nonIdx.attributes.normal) nonIdx.computeVertexNormals();
    if (!nonIdx.attributes.uv) {
      nonIdx.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nonIdx.attributes.position.count * 2), 2));
    }
    for (const key of Object.keys(nonIdx.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') {
        nonIdx.deleteAttribute(key);
      }
    }
    const list = batches.get(mat);
    if (list) list.push(nonIdx);
    else batches.set(mat, [nonIdx]);
    toDispose.push(m.geometry);
  });

  const out = new THREE.Group();
  out.name = 'csmt-mumbai-reconstruction';
  out.userData.alreadyBatched = true;
  keepMeshes.forEach((km) => {
    out.attach(km);
  });

  batches.forEach((geos, mat) => {
    const mergedGeo = mergeGeometries(geos, false);
    geos.forEach((geo) => geo.dispose());
    if (!mergedGeo) return;
    const mesh = new THREE.Mesh(mergedGeo, mat);
    const std = mat as THREE.MeshStandardMaterial;
    mesh.castShadow = !std.transparent;
    mesh.receiveShadow = !std.transparent;
    if (std.transparent) mesh.renderOrder = 2;
    mesh.userData.skipAutoUV = true;
    out.add(mesh);
  });

  toDispose.forEach((geo) => geo.dispose());
  return out;
}

export async function buildCSMTMonumentAsync(
  onProgress?: (detail: string) => void,
  isCancelled?: () => boolean
): Promise<THREE.Group | null> {
  onProgress?.('Constructing Victorian Gothic terminus & dome...');
  await yieldToMain();
  if (isCancelled?.()) return null;
  const result = buildCSMTMonument();
  await yieldToMain();
  if (isCancelled?.()) return null;
  return result;
}

