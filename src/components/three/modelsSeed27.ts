import * as THREE from 'three';
import {
  makeMat,
  addBox,
  addBeveledBox,
  addCyl,
  addCone,
  addMouldedPlinth,
  addCorniceBand,
  makeOnionDome,
  makeRibbedDome,
  makeNagaraSpire,
  makeDravidianVimana,
  makeChhatri,
  makeChorten,
  makePointedArchPanel,
  addArcadeRow,
  addWindowBay,
  addRoseWindow,
  addClusteredPillar,
  addFortPerimeterRing,
  addPalmTree,
  addCedarTree,
  addSculptedRock,
  addCurvedBanglaRoof,
  makeHemisphere,
  addHipRoof,
  addGableRoof,
  addBarrelVault,
  addHollowRectEnclosure,
  makeContouredMesa,
  makeSculptedNandi,
} from './helpers.ts';

/**
 * 27 ARCHITECTURALLY UPGRADED MONUMENT-SPECIFIC 3D RECONSTRUCTIONS (36/36 States & UTs anchors)
 * Replaces flat slab platforms & stacked boxes with contoured mesas, moulded plinths,
 * framed recessed window bays, rose tracery, clustered columns, and sculpted figures.
 */

// 1. Lepakshi Veerabhadra Temple (Andhra Pradesh)
function buildLepakshi(): THREE.Group {
  const g = new THREE.Group();
  const granite = makeMat(0xa59685, { roughness: 0.88, texture: 'granite', normalScale: 0.8 });
  const darkGranite = makeMat(0x736658, { roughness: 0.94, texture: 'ashlarDark', normalScale: 0.78 });
  const warmStone = makeMat(0xc5b096, { roughness: 0.82, texture: 'carvedStone', normalScale: 0.88 });

  addBeveledBox(g, 15.2, 0.28, 12.2, 0.03, makeMat(0x827465, { roughness: 0.95, texture: 'sand' }), 0, 0, 0);
  addBeveledBox(g, 14.8, 1.05, 0.36, 0.03, darkGranite, 0, 0.28, -5.75);
  addBeveledBox(g, 0.36, 1.05, 11.5, 0.03, darkGranite, -7.2, 0.28, 0);
  addBeveledBox(g, 0.36, 1.05, 11.5, 0.03, darkGranite, 7.2, 0.28, 0);

  // Main raised Vijayanagara Natya-mandapa (preserving signature hanging pillar gap!)
  addMouldedPlinth(g, 6.3, 0.72, 5.3, darkGranite, granite, -1.2, 0.28, 0.4);
  for (let ix = -2.4; ix <= 2.4; ix += 1.2) {
    for (let iz = -2.0; iz <= 2.0; iz += 1.33) {
      const gap = ix === 2.4 && iz === 2.0 ? 0.14 : 0;
      addClusteredPillar(g, 2.35 - gap, 0.1, warmStone, granite, -1.2 + ix, 1.0 + gap, 0.4 + iz);
    }
  }
  addCorniceBand(g, 6.62, 0.38, 5.58, granite, -1.2, 3.35, 0.4);

  // Inner Ardha-mandapa & Garbhagriha with articulated Dravidian vimana
  addBeveledBox(g, 4.05, 2.6, 3.85, 0.04, granite, -1.2, 1.0, -3.5);
  const vimana = makeDravidianVimana(2.9, 4, 0.56, warmStone, darkGranite);
  vimana.position.set(-1.2, 3.6, -3.6);
  g.add(vimana);

  // Unfinished open Kalyana Mandapa colonnade
  addMouldedPlinth(g, 4.3, 0.65, 3.7, darkGranite, granite, 4.3, 0.28, -2.0);
  [-1.5, 0, 1.5].forEach((px) => {
    [-1.2, 1.2].forEach((pz) => {
      addClusteredPillar(g, 2.3, 0.11, warmStone, granite, 4.3 + px, 0.93, -2.0 + pz);
    });
  });

  // Monumental sculpted monolithic Nandi bull on moulded plinth
  addMouldedPlinth(g, 2.7, 0.48, 1.9, darkGranite, granite, 4.6, 0.28, 3.3);
  const nandi = makeSculptedNandi(1.22, darkGranite);
  nandi.position.set(4.65, 0.76, 3.3);
  nandi.rotation.y = -Math.PI / 2;
  g.add(nandi);
  return g;
}

// 2. Ita Fort (Arunachal Pradesh)
function buildItaFort(): THREE.Group {
  const g = new THREE.Group();
  const brick = makeMat(0xaa5138, { roughness: 0.88, texture: 'brick', normalScale: 0.85 });
  const darkBrick = makeMat(0x7c3624, { roughness: 0.92, texture: 'brick', normalScale: 0.88 });
  const forest = makeMat(0x49663c, { roughness: 0.96, texture: 'grass', normalScale: 0.65 });

  // Irregular contoured forested earthen mound
  const mound = makeContouredMesa(
    [
      [-7.8, -2.4],
      [-4.6, -6.2],
      [2.6, -6.4],
      [7.8, -2.8],
      [8.2, 3.2],
      [2.8, 6.4],
      [-4.8, 5.6],
      [-8.0, 1.8],
    ],
    1.76,
    3,
    makeMat(0x5d4c3b, { roughness: 0.96, texture: 'basalt' }),
    forest
  );
  g.add(mound);

  const pts: [number, number][] = [
    [-5.8, -1.6],
    [-3.2, -4.4],
    [1.8, -4.6],
    [5.8, -2.0],
    [6.1, 2.4],
    [2.0, 4.8],
    [-3.6, 4.1],
    [-6.0, 1.4],
  ];
  addFortPerimeterRing(g, pts, 1.72, 1.98, 0.72, brick, darkBrick, 0.68, true);

  [
    [0, 4.5, 0],
    [5.95, 0.2, Math.PI / 2],
    [-5.9, -0.1, -Math.PI / 2],
  ].forEach(([gx, gz, ry]) => {
    const gate = makePointedArchPanel(2.45, 2.82, 1.35, 1.05, 1.85, brick, 'mughal');
    gate.position.set(gx, 1.72, gz);
    gate.rotation.y = ry;
    g.add(gate);
    addCorniceBand(g, 2.75, 0.26, 1.52, darkBrick, gx, 4.54, gz, ry);
  });

  addBeveledBox(g, 3.8, 0.65, 2.4, 0.03, darkBrick, -0.8, 1.75, -0.5);
  addBeveledBox(g, 2.6, 0.45, 1.9, 0.03, brick, 2.5, 1.75, 0.8);
  return g;
}

// 3. Rang Ghar (Assam)
function buildRangGhar(): THREE.Group {
  const g = new THREE.Group();
  const brick = makeMat(0xb65840, { roughness: 0.86, texture: 'brick', normalScale: 0.8 });
  const cream = makeMat(0xf0e4d2, { roughness: 0.76, texture: 'limePlaster', normalScale: 0.4 });
  const roofMat = makeMat(0x8a3d2b, { roughness: 0.84, texture: 'terracottaTile', normalScale: 0.82 });
  const lawn = makeMat(0x4b6e3f, { roughness: 0.95, texture: 'grass' });
  const archDark = makeMat(0x1f120e, { roughness: 1.0 });

  addBox(g, 15.4, 0.24, 9.8, lawn, 0, 0, 0);
  addMouldedPlinth(g, 10.9, 0.48, 4.8, cream, brick, 0, 0.24, 0);

  addBox(g, 7.2, 1.92, 3.25, archDark, 0, 0.72, 0);
  addArcadeRow(g, 5, 1.52, 1.95, 0.28, 0.94, 1.44, brick, 0, 0.72, 1.76, 0, 'cusped');
  addArcadeRow(g, 5, 1.52, 1.95, 0.28, 0.94, 1.44, brick, 0, 0.72, -1.76, 0, 'cusped');
  [-3.8, 3.8].forEach((ex) => addCyl(g, 1.86, 1.86, 1.95, 8, brick, ex, 0.72, 0));

  addCorniceBand(g, 8.1, 0.24, 4.1, cream, 0, 2.65, 0);
  [-3.8, 3.8].forEach((ex) => addCyl(g, 2.04, 2.04, 0.24, 8, cream, ex, 2.65, 0));

  addBox(g, 7.1, 1.72, 3.1, archDark, 0, 2.89, 0);
  addArcadeRow(g, 5, 1.5, 1.75, 0.26, 0.9, 1.28, brick, 0, 2.89, 1.68, 0, 'cusped');
  addArcadeRow(g, 5, 1.5, 1.75, 0.26, 0.9, 1.28, brick, 0, 2.89, -1.68, 0, 'cusped');
  [-3.75, 3.75].forEach((ex) => addCyl(g, 1.78, 1.78, 1.75, 8, brick, ex, 2.89, 0));

  addBarrelVault(g, 3.92, 7.85, 1.42, roofMat, 0, 4.64, 0, 'x', 24);
  [-3.95, 3.95].forEach((ex) => addCone(g, 1.56, 1.18, 8, roofMat, ex, 4.64, 0));
  addBeveledBox(g, 7.7, 0.14, 0.24, 0.02, cream, 0, 6.0, 0);
  [-3.3, 0, 3.3].forEach((fx) => addCyl(g, 0.04, 0.17, 0.76, 8, cream, fx, 6.08, 0));
  return g;
}

// 4. Mahabodhi Temple Complex (Bihar)
function buildMahabodhi(): THREE.Group {
  const g = new THREE.Group();
  const brick = makeMat(0xcf9b68, { roughness: 0.84, texture: 'carvedStone', normalScale: 0.88 });
  const trim = makeMat(0xa57246, { roughness: 0.9, texture: 'buffSandstone', normalScale: 0.72 });
  const stone = makeMat(0xbba892, { roughness: 0.86, texture: 'granite', normalScale: 0.65 });
  const treeMat = makeMat(0x3a6e34, { roughness: 0.92, texture: 'grass' });
  const gold = makeMat(0xe2b644, { roughness: 0.24, metalness: 0.86, texture: 'goldLeaf' });

  addBox(g, 14.8, 0.28, 14.8, makeMat(0x887968, { roughness: 0.96, texture: 'sand' }), 0, 0, 0);
  addBeveledBox(g, 11.6, 0.14, 11.6, 0.02, stone, 0, 0.28, 0);
  addMouldedPlinth(g, 5.95, 2.55, 5.95, brick, trim, 0, 0.42, 0);
  const porch = makePointedArchPanel(2.2, 2.45, 1.82, 1.08, 1.84, trim, 'mughal');
  porch.rotation.y = Math.PI / 2;
  porch.position.set(3.45, 0.42, 0);
  g.add(porch);

  [
    [-2.18, -2.18],
    [2.18, -2.18],
    [-2.18, 2.18],
    [2.18, 2.18],
  ].forEach(([cx, cz]) => {
    const mini = makeNagaraSpire(1.2, 3.18, brick, trim, gold);
    mini.position.set(cx, 2.97, cz);
    g.add(mini);
  });

  // Straight-edged stepped pyramidal Mahabodhi spire with moulded cornice stringcourses
  let y = 2.97;
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const w = THREE.MathUtils.lerp(3.68, 1.24, t);
    addBeveledBox(g, w, 0.62, w, 0.025, i % 2 === 0 ? brick : trim, 0, y, 0);
    y += 0.62;
  }
  const amalaka = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.14, 10, 20), trim);
  amalaka.rotation.x = Math.PI / 2;
  amalaka.position.y = y + 0.16;
  g.add(amalaka);
  addCyl(g, 0.03, 0.22, 1.05, 10, gold, 0, y + 0.34, 0);

  // Sacred Bodhi Tree & Vajrasana seat
  addCyl(g, 0.24, 0.36, 2.25, 8, makeMat(0x5c402d, { texture: 'timber' }), -4.15, 0.42, 0);
  addSculptedRock(g, 1.45, 1.22, 0.92, 1.15, 4, treeMat, -4.15, 3.25, 0);
  addSculptedRock(g, 1.0, 1.1, 0.85, 1.0, 9, treeMat, -3.55, 3.65, 0.55);
  addBeveledBox(g, 1.28, 0.44, 1.28, 0.02, stone, -3.55, 0.42, 0);

  for (let x = -5.4; x <= 5.4; x += 1.2) {
    addBox(g, 0.16, 0.98, 0.16, stone, x, 0.42, 5.4);
    addBox(g, 0.16, 0.98, 0.16, stone, x, 0.42, -5.4);
  }
  addBox(g, 10.9, 0.1, 0.12, stone, 0, 1.32, 5.4);
  addBox(g, 10.9, 0.1, 0.12, stone, 0, 1.32, -5.4);
  return g;
}

// 5. Lakshmana Temple, Sirpur (Chhattisgarh)
function buildLakshmanaSirpur(): THREE.Group {
  const g = new THREE.Group();
  const brick = makeMat(0xb24e36, { roughness: 0.88, texture: 'brick', normalScale: 0.85 });
  const darkBrick = makeMat(0x823624, { roughness: 0.92, texture: 'brick', normalScale: 0.85 });
  const stonePlinth = makeMat(0xa5927c, { roughness: 0.86, texture: 'granite', normalScale: 0.72 });
  const carvedPortal = makeMat(0xcca478, { roughness: 0.8, texture: 'carvedStone', normalScale: 0.85 });

  addBox(g, 11.8, 0.24, 13.2, makeMat(0x576d44, { roughness: 0.95, texture: 'grass' }), 0, 0, 0);
  addMouldedPlinth(g, 5.9, 1.28, 7.7, stonePlinth, carvedPortal, 0, 0.24, 0);
  addBeveledBox(g, 2.25, 0.92, 1.45, 0.03, stonePlinth, 0, 0.24, 4.4);
  addBeveledBox(g, 4.15, 0.36, 3.05, 0.02, stonePlinth, 0, 1.52, 2.1);
  [-1.5, 1.5].forEach((px) => {
    [1.1, 2.9].forEach((pz) => addClusteredPillar(g, 1.48, 0.11, carvedPortal, stonePlinth, px, 1.52, pz));
  });
  addBeveledBox(g, 3.6, 2.58, 3.6, 0.04, brick, 0, 1.52, -1.25);
  addWindowBay(g, 1.65, 2.15, 0.3, carvedPortal, makeMat(0x1f1410), 'rect', 0, 0, 1.52, 0.58);
  const spire = makeNagaraSpire(3.48, 4.68, brick, darkBrick, carvedPortal);
  spire.position.set(0, 4.1, -1.25);
  g.add(spire);
  return g;
}

// 6. Basilica of Bom Jesus (Goa) — Laterite Baroque Church, Rose Window & Volutes
function buildBomJesus(): THREE.Group {
  const g = new THREE.Group();
  const laterite = makeMat(0x8c4634, { roughness: 0.92, texture: 'laterite', normalScale: 0.92 });
  const basalt = makeMat(0x4b423c, { roughness: 0.84, texture: 'ashlarDark', normalScale: 0.72 });
  const tileRoof = makeMat(0xa55030, { roughness: 0.82, texture: 'terracottaTile', normalScale: 0.88 });
  const plaster = makeMat(0xe2d6c3, { texture: 'marble', normalScale: 0.38 });
  const plaza = makeMat(0xa59685, { roughness: 0.92, texture: 'sand' });
  const darkIn = makeMat(0x1d130f, { roughness: 1.0 });

  addBox(g, 14.2, 0.24, 17.8, plaza, 0, 0, 0);
  addBeveledBox(g, 7.05, 4.88, 12.25, 0.04, laterite, 0, 0.24, -1.0);
  addGableRoof(g, 7.55, 1.95, 12.45, tileRoof, 0, 5.12, -1.0, 'z');
  addBeveledBox(g, 10.65, 4.48, 3.65, 0.04, laterite, 0, 0.24, -3.5);
  addGableRoof(g, 10.9, 1.58, 3.92, tileRoof, 0, 4.72, -3.5, 'x');

  const fz = 5.18;
  addBeveledBox(g, 7.25, 5.28, 0.35, 0.03, basalt, 0, 0.24, fz - 0.16);
  addBox(g, 5.6, 2.5, 0.25, darkIn, 0, 0.24, fz - 0.02);
  addArcadeRow(g, 3, 2.42, 2.8, 0.44, 1.15, 2.15, basalt, 0, 0.24, fz + 0.16, 0, 'round');
  addCorniceBand(g, 7.38, 0.24, 0.62, plaster, 0, 2.98, fz + 0.14);

  addBeveledBox(g, 7.25, 2.45, 0.48, 0.03, basalt, 0, 3.12, fz + 0.14);
  // 3 articulated upper-tier arched Baroque windows with mullions
  [-2.1, 0, 2.1].forEach((wx) => {
    addWindowBay(g, 1.1, 1.55, 0.28, plaster, darkIn, 'round', 1, wx, 3.5, fz + 0.36);
  });
  [-3.2, -1.1, 1.1, 3.2].forEach((px) => addBeveledBox(g, 0.3, 5.25, 0.68, 0.02, laterite, px, 0.24, fz + 0.22));
  addCorniceBand(g, 7.38, 0.26, 0.68, plaster, 0, 5.48, fz + 0.14);

  addBeveledBox(g, 4.48, 2.02, 0.56, 0.03, basalt, 0, 5.68, fz + 0.12);
  addRoseWindow(g, 0.62, plaster, darkIn, 8, 0, 6.66, fz + 0.42);
  addGableRoof(g, 4.82, 1.48, 0.66, laterite, 0, 7.7, fz + 0.12, 'z');
  [-2.62, 2.62].forEach((sx) => addCyl(g, 0.56, 0.56, 0.48, 18, basalt, sx, 5.68, fz + 0.1));
  addBox(g, 0.12, 0.96, 0.12, basalt, 0, 9.14, fz + 0.12);
  addBox(g, 0.56, 0.12, 0.12, basalt, 0, 9.68, fz + 0.12);
  return g;
}

// 7. Rakhigarhi Archaeological Site (Haryana)
function buildRakhigarhi(): THREE.Group {
  const g = new THREE.Group();
  const earth = makeMat(0x9e815f, { roughness: 0.96, texture: 'sand', normalScale: 0.65 });
  const mudBrick = makeMat(0xbe9a70, { roughness: 0.94, texture: 'buffSandstone', normalScale: 0.72 });
  const bakedBrick = makeMat(0xa5583d, { roughness: 0.88, texture: 'brick', normalScale: 0.8 });
  const drainMat = makeMat(0x476873, { roughness: 0.25, texture: 'water' });

  const mound = makeContouredMesa(
    [
      [-8.2, -6.2],
      [7.8, -6.8],
      [8.6, 5.8],
      [-7.8, 6.8],
    ],
    1.15,
    2,
    earth,
    earth
  );
  g.add(mound);
  const upper = makeContouredMesa(
    [
      [-5.6, -4.4],
      [2.6, -4.8],
      [3.1, 2.2],
      [-5.4, 2.4],
    ],
    0.78,
    2,
    mudBrick,
    earth
  );
  upper.position.y = 1.15;
  g.add(upper);

  [
    [-3.6, 1.93, -2.4, 2.8, 1.15, 2.2],
    [-0.4, 1.93, -2.5, 2.4, 0.95, 2.0],
    [-3.5, 1.93, 0.4, 2.6, 0.8, 2.1],
    [2.8, 1.15, 1.8, 3.2, 0.9, 2.4],
    [3.0, 1.15, -1.8, 2.8, 0.75, 2.6],
  ].forEach(([x, y, z, w, h, d], idx) => {
    addHollowRectEnclosure(g, w, d, h, 0.34, idx % 2 === 0 ? bakedBrick : mudBrick, x, y, z);
    addBox(g, w - 0.68, 0.14, d - 0.68, earth, x, y, z);
  });
  addBeveledBox(g, 10.4, 0.16, 0.75, 0.02, bakedBrick, 0.2, 1.13, 2.2);
  addBox(g, 10.2, 0.18, 0.35, drainMat, 0.2, 1.14, 2.2);
  [-1.2, 0.4].forEach((cx) => addCyl(g, 0.65, 0.68, 0.55, 18, bakedBrick, cx, 1.15, 3.8));
  return g;
}

// 8. Kangra Fort (Himachal Pradesh)
function buildKangraFort(): THREE.Group {
  const g = new THREE.Group();
  const ridge = makeMat(0x6e6050, { roughness: 0.96, texture: 'basalt', normalScale: 0.92 });
  const stone = makeMat(0xa59278, { roughness: 0.86, texture: 'granite', normalScale: 0.75 });
  const darkStone = makeMat(0x746350, { roughness: 0.92, texture: 'ashlarDark', normalScale: 0.78 });
  const river = makeMat(0x306e82, { roughness: 0.12, metalness: 0.26, texture: 'water' });

  addBox(g, 17.8, 0.2, 12.4, river, 0, 0, 0);
  // Narrow irregular rocky spur carved between Banganga & Manjhi rivers
  const spur = makeContouredMesa(
    [
      [-7.8, -2.1],
      [-4.2, -3.1],
      [2.8, -2.6],
      [7.4, -1.3],
      [7.2, 1.4],
      [2.4, 2.7],
      [-4.8, 2.8],
      [-8.0, 1.6],
    ],
    2.0,
    4,
    ridge,
    darkStone
  );
  spur.position.y = 0.2;
  g.add(spur);

  addBeveledBox(g, 12.6, 1.18, 0.42, 0.03, stone, -0.4, 2.2, 2.02);
  addBeveledBox(g, 12.6, 1.18, 0.42, 0.03, stone, -0.4, 2.2, -2.02);
  [5.4, 2.6, 0.1].forEach((gx, idx) => {
    const gate = makePointedArchPanel(3.1 - idx * 0.22, 2.25 + idx * 0.35, 1.1, 1.1, 1.45, idx % 2 === 0 ? stone : darkStone, 'mughal');
    gate.rotation.y = Math.PI / 2;
    gate.position.set(gx, 2.2, 0);
    g.add(gate);
  });
  addBeveledBox(g, 2.65, 1.62, 2.65, 0.03, stone, -4.4, 2.2, 0);
  const s = makeNagaraSpire(1.68, 2.48, darkStone, stone);
  s.position.set(-4.4, 3.82, 0);
  g.add(s);
  addCyl(g, 1.12, 1.26, 3.45, 14, darkStone, -6.4, 2.2, 0);
  return g;
}

// 9. Navratangarh Fort (Jharkhand)
function buildNavratangarh(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat(0x9a8268, { roughness: 0.88, texture: 'granite', normalScale: 0.72 });
  const plaster = makeMat(0xcfb48e, { roughness: 0.82, texture: 'limePlaster', normalScale: 0.4 });
  const water = makeMat(0x346978, { roughness: 0.14, metalness: 0.22, texture: 'water' });
  const turf = makeMat(0x526b41, { roughness: 0.95, texture: 'grass' });

  addBox(g, 14.6, 0.25, 14.6, turf, 0, 0, 0);
  addFortPerimeterRing(
    g,
    [
      [-5.8, -5.8],
      [5.8, -5.8],
      [5.8, 5.8],
      [-5.8, 5.8],
    ],
    0.25,
    1.52,
    0.55,
    stone,
    plaster,
    0.72,
    true
  );
  addMouldedPlinth(g, 4.9, 2.12, 4.9, plaster, stone, -0.6, 0.25, -1.0);
  addMouldedPlinth(g, 3.5, 1.48, 3.5, stone, plaster, -0.6, 2.37, -1.0);
  addBeveledBox(g, 2.02, 1.15, 2.02, 0.03, plaster, -0.6, 3.85, -1.0);
  [
    [-2.4, -2.8],
    [1.2, -2.8],
    [-2.4, 0.8],
    [1.2, 0.8],
  ].forEach(([tx, tz]) => {
    addCyl(g, 0.42, 0.46, 2.68, 8, stone, tx, 0.25, tz);
    const d = makeOnionDome(0.46, 0.72, plaster);
    d.position.set(tx, 2.93, tz);
    g.add(d);
  });
  addHollowRectEnclosure(g, 3.65, 3.65, 0.44, 0.36, stone, 3.2, 0.25, 2.9);
  addBox(g, 2.93, 0.16, 2.93, water, 3.2, 0.25, 2.9);
  return g;
}

// 10. Mattancherry Palace (Kerala)
function buildMattancherry(): THREE.Group {
  const g = new THREE.Group();
  const plaster = makeMat(0xf0e7d8, { roughness: 0.76, texture: 'limePlaster', normalScale: 0.4 });
  const timber = makeMat(0x5d3d28, { roughness: 0.84, texture: 'timber', normalScale: 0.65 });
  const roofTile = makeMat(0xa5482b, { roughness: 0.82, texture: 'terracottaTile', normalScale: 0.85 });
  const lawn = makeMat(0x4d6b3e, { roughness: 0.95, texture: 'grass' });
  const dark = makeMat(0x20150e, { roughness: 1.0 });

  addBox(g, 14.2, 0.24, 14.2, lawn, 0, 0, 0);
  const wingH = 2.68;
  addBeveledBox(g, 9.25, wingH, 2.22, 0.03, plaster, 0, 0.24, 3.5);
  addBeveledBox(g, 9.25, wingH, 2.22, 0.03, plaster, 0, 0.24, -3.5);
  addBeveledBox(g, 2.22, wingH, 5.25, 0.03, plaster, -3.5, 0.24, 0);
  addBeveledBox(g, 2.22, wingH, 5.25, 0.03, plaster, 3.5, 0.24, 0);
  [-2.6, -1.3, 0, 1.3, 2.6].forEach((wx) => {
    addWindowBay(g, 0.62, 1.12, 0.2, timber, dark, 'rect', 1, wx, 1.12, 4.6);
    addWindowBay(g, 0.62, 1.12, 0.2, timber, dark, 'rect', 1, wx, 1.12, -4.6, Math.PI);
  });
  addHipRoof(g, 9.65, 1.82, 2.78, roofTile, 0, 2.92, -3.5);
  addHipRoof(g, 9.65, 1.82, 2.78, roofTile, 0, 2.92, 3.5);
  addHipRoof(g, 2.78, 1.82, 5.48, roofTile, -3.5, 2.92, 0);
  addHipRoof(g, 2.78, 1.82, 5.48, roofTile, 3.5, 2.92, 0);
  addBeveledBox(g, 1.24, 0.65, 1.24, 0.02, plaster, 0, 0.24, 0);
  addHipRoof(g, 1.5, 0.68, 1.5, roofTile, 0, 0.89, 0);
  return g;
}

// 11. Khajuraho Group of Monuments (Madhya Pradesh)
function buildKhajuraho(): THREE.Group {
  const g = new THREE.Group();
  const buff = makeMat(0xd2ad82, { roughness: 0.82, texture: 'carvedStone', normalScale: 0.92 });
  const darkBuff = makeMat(0xa5825a, { roughness: 0.88, texture: 'buffSandstone', normalScale: 0.78 });
  const lawn = makeMat(0x526b42, { roughness: 0.95, texture: 'grass' });
  const gold = makeMat(0xe0b042, { roughness: 0.25, metalness: 0.84, texture: 'goldLeaf' });
  const dark = makeMat(0x211812, { roughness: 1.0 });

  addBox(g, 15.2, 0.24, 12.2, lawn, 0, 0, 0);
  addMouldedPlinth(g, 10.7, 1.4, 6.3, darkBuff, buff, 0, 0.24, 0);
  addBeveledBox(g, 1.82, 1.05, 1.82, 0.03, buff, 5.9, 0.24, 0);
  addBeveledBox(g, 2.02, 1.65, 2.62, 0.03, buff, 3.6, 1.64, 0);
  addHipRoof(g, 2.28, 1.38, 2.88, darkBuff, 3.6, 3.29, 0);
  addBeveledBox(g, 2.42, 2.12, 3.82, 0.03, buff, 1.6, 1.64, 0);
  addWindowBay(g, 0.92, 0.96, 0.2, darkBuff, dark, 'rect', 1, 1.6, 2.15, 1.9);
  addWindowBay(g, 0.92, 0.96, 0.2, darkBuff, dark, 'rect', 1, 1.6, 2.15, -1.9, Math.PI);
  addHipRoof(g, 2.74, 2.3, 4.14, darkBuff, 1.6, 3.76, 0);
  addBeveledBox(g, 3.88, 2.5, 4.28, 0.04, buff, -1.6, 1.64, 0);

  const mainSpire = makeNagaraSpire(3.5, 6.5, buff, darkBuff, gold);
  mainSpire.position.set(-1.6, 4.14, 0);
  g.add(mainSpire);
  [
    [-0.1, 0, 1.08, 2.88],
    [-3.1, 0, 1.08, 2.88],
    [-1.6, 1.35, 1.08, 2.88],
    [-1.6, -1.35, 1.08, 2.88],
    [-0.65, 0.9, 0.84, 2.08],
    [-0.65, -0.9, 0.84, 2.08],
    [-2.55, 0.9, 0.84, 2.08],
    [-2.55, -0.9, 0.84, 2.08],
  ].forEach(([ux, uz, uw, uh]) => {
    const uru = makeNagaraSpire(uw, uh, buff, darkBuff, gold);
    uru.position.set(ux, 4.14, uz);
    g.add(uru);
  });
  return g;
}

// 12. Kangla Fort (Manipur)
function buildKanglaFort(): THREE.Group {
  const g = new THREE.Group();
  const water = makeMat(0x306b7c, { roughness: 0.12, metalness: 0.25, texture: 'water' });
  const earth = makeMat(0x6d5f47, { roughness: 0.95, texture: 'grass' });
  const brick = makeMat(0xa5523a, { roughness: 0.88, texture: 'brick', normalScale: 0.8 });
  const white = makeMat(0xf4ede2, { roughness: 0.72, texture: 'limePlaster', normalScale: 0.4 });
  const gold = makeMat(0xe2b240, { roughness: 0.24, metalness: 0.86, texture: 'goldLeaf' });

  addBox(g, 15.8, 0.22, 15.8, water, 0, 0, 0);
  addMouldedPlinth(g, 11.5, 0.95, 11.5, earth, brick, 0, 0.22, 0);
  addFortPerimeterRing(
    g,
    [
      [-5.2, -5.2],
      [5.2, -5.2],
      [5.2, 5.2],
      [-5.2, 5.2],
    ],
    1.17,
    1.38,
    0.55,
    brick,
    brick,
    0.6,
    true
  );
  const gate = makePointedArchPanel(2.9, 2.22, 1.12, 1.25, 1.58, white, 'cusped');
  gate.position.set(0, 1.17, 5.2);
  g.add(gate);
  [-2.2, 2.2].forEach((kx) => {
    addMouldedPlinth(g, 1.0, 0.95, 1.0, white, brick, kx, 1.17, 3.6);
    addBeveledBox(g, 0.62, 2.48, 0.68, 0.03, white, kx, 2.12, 3.6);
    addCone(g, 0.42, 0.78, 4, makeMat(0xc4412e), kx, 4.6, 3.6);
  });
  addBeveledBox(g, 4.25, 1.82, 3.25, 0.03, white, 0, 1.17, -1.6);
  [-0.95, 0.95].forEach((dx) => {
    const d = makeOnionDome(0.76, 1.22, gold);
    d.position.set(dx, 2.99, -1.6);
    g.add(d);
  });
  return g;
}

// 13. Nartiang Durga Temple (Meghalaya)
function buildNartiang(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat(0x888076, { roughness: 0.92, texture: 'granite', normalScale: 0.8 });
  const roofMat = makeMat(0x964b36, { roughness: 0.78, texture: 'terracottaTile', normalScale: 0.85 });
  const wallMat = makeMat(0xf0e7d8, { roughness: 0.8, texture: 'limePlaster', normalScale: 0.4 });
  const grass = makeMat(0x4b6c3e, { roughness: 0.95, texture: 'grass' });

  const hill = makeContouredMesa(
    [
      [-7.8, -4.2],
      [-2.4, -6.2],
      [6.4, -5.2],
      [8.2, 2.2],
      [4.2, 6.2],
      [-5.6, 5.4],
    ],
    0.85,
    2,
    stone,
    grass
  );
  g.add(hill);

  addMouldedPlinth(g, 6.25, 0.65, 5.45, stone, wallMat, 0, 0.85, -0.4);
  addBeveledBox(g, 4.05, 2.2, 3.45, 0.03, wallMat, 0, 1.5, -0.5);
  addHipRoof(g, 4.75, 1.9, 4.08, roofMat, 0, 3.7, -0.5);
  addBeveledBox(g, 2.02, 1.72, 1.62, 0.03, wallMat, 0, 1.5, 1.6);
  [
    [-4.6, 2.6, 3.1],
    [-3.6, 2.9, 2.1],
    [4.4, 2.5, 2.7],
    [3.5, 2.8, 1.7],
    [-5.0, -1.8, 2.4],
  ].forEach(([mx, mz, mh]) => addBeveledBox(g, 0.46, mh, 0.24, 0.04, stone, mx, 0.85, mz));
  addBeveledBox(g, 1.82, 0.22, 1.42, 0.03, stone, -4.1, 1.35, 3.7);
  addBeveledBox(g, 1.62, 0.22, 1.22, 0.03, stone, 3.9, 1.35, 3.5);
  return g;
}

// 14. Vangchhia Archaeological Site (Mizoram)
function buildVangchhia(): THREE.Group {
  const g = new THREE.Group();
  const hill = makeMat(0x526b42, { roughness: 0.95, texture: 'grass' });
  const sandstone = makeMat(0xbe9e7e, { roughness: 0.9, texture: 'carvedStone', normalScale: 0.82 });
  const carved = makeMat(0x9a8266, { roughness: 0.92, texture: 'buffSandstone', normalScale: 0.72 });

  const base = makeContouredMesa(
    [
      [-7.2, -5.2],
      [7.4, -5.2],
      [7.2, 5.2],
      [-7.2, 5.2],
    ],
    0.8,
    2,
    carved,
    hill
  );
  g.add(base);
  const mid = makeContouredMesa(
    [
      [-6.0, -4.4],
      [6.0, -4.4],
      [5.8, 2.0],
      [-5.8, 2.0],
    ],
    0.85,
    2,
    carved,
    hill
  );
  mid.position.y = 0.8;
  g.add(mid);
  const top = makeContouredMesa(
    [
      [-4.6, -4.2],
      [4.6, -4.2],
      [4.4, -1.0],
      [-4.4, -1.0],
    ],
    0.85,
    2,
    carved,
    hill
  );
  top.position.y = 1.65;
  g.add(top);

  for (let i = -5; i <= 5; i++) {
    const h1 = 1.35 + ((i * 7 + 13) % 5) * 0.28;
    addBeveledBox(g, 0.56, h1, 0.22, 0.03, i % 2 === 0 ? sandstone : carved, i * 1.15, 0.8, 2.9);
  }
  for (let i = -4; i <= 4; i++) {
    const h2 = 1.65 + ((i * 5 + 9) % 4) * 0.35;
    addBeveledBox(g, 0.62, h2, 0.24, 0.03, i % 2 === 0 ? carved : sandstone, i * 1.15, 1.65, -0.3);
  }
  for (let i = -2; i <= 2; i++) {
    addBeveledBox(g, 0.72, 2.25 + (i === 0 ? 0.6 : 0), 0.28, 0.03, sandstone, i * 1.6, 2.5, -2.6);
  }
  return g;
}

// 15. Kachari Ruins, Dimapur (Nagaland)
function buildKachariRuins(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat(0xb29876, { roughness: 0.92, texture: 'carvedStone', normalScale: 0.85 });
  const darkStone = makeMat(0x826d54, { roughness: 0.94, texture: 'granite', normalScale: 0.75 });
  const lawn = makeMat(0x4e6b40, { roughness: 0.95, texture: 'grass' });

  addBox(g, 14.6, 0.26, 11.2, lawn, 0, 0, 0);
  [-3.8, -1.9, 0, 1.9, 3.8].forEach((px, idx) => {
    const h = 2.6 + (idx === 2 ? 0.6 : idx % 2 === 0 ? 0.2 : 0);
    addCyl(g, 0.34, 0.42, h, 16, stone, px, 0.26, 2.2);
    const cap = makeHemisphere(0.84, 0.8, darkStone, 20);
    cap.position.set(px, 0.26 + h - 0.12, 2.2);
    g.add(cap);
  });
  [-3.2, -1.1, 1.1, 3.2].forEach((px) => {
    addCyl(g, 0.35, 0.42, 2.35, 12, stone, px, 0.26, -2.0);
    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.1, 0.38), darkStone);
    leftArm.position.set(px - 0.34, 2.95, -2.0);
    leftArm.rotation.z = 0.45;
    leftArm.castShadow = true;
    g.add(leftArm);
    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.1, 0.38), darkStone);
    rightArm.position.set(px + 0.34, 2.95, -2.0);
    rightArm.rotation.z = -0.45;
    rightArm.castShadow = true;
    g.add(rightArm);
  });
  const arch = makePointedArchPanel(2.65, 2.92, 0.78, 1.1, 1.85, stone, 'mughal');
  arch.rotation.y = Math.PI / 2;
  arch.position.set(5.6, 0.26, 0);
  g.add(arch);
  return g;
}

// 16. Gobindgarh Fort (Punjab)
function buildGobindgarh(): THREE.Group {
  const g = new THREE.Group();
  const brick = makeMat(0xb06344, { roughness: 0.86, texture: 'brick', normalScale: 0.8 });
  const lime = makeMat(0xede2ce, { roughness: 0.78, texture: 'limePlaster', normalScale: 0.4 });
  const water = makeMat(0x306a7c, { roughness: 0.12, metalness: 0.25, texture: 'water' });
  const gold = makeMat(0xe0b240, { roughness: 0.24, metalness: 0.86, texture: 'goldLeaf' });

  addBox(g, 15.8, 0.2, 15.8, water, 0, 0, 0);
  addBeveledBox(g, 12.2, 0.55, 12.2, 0.04, makeMat(0x7c6f59, { roughness: 0.96, texture: 'sand' }), 0, 0.2, 0);
  const pts: [number, number][] = [
    [-5.2, -5.2],
    [5.2, -5.2],
    [5.2, 5.2],
    [-5.2, 5.2],
  ];
  addFortPerimeterRing(g, pts, 0.75, 2.38, 0.76, brick, brick, 0.92, true);
  pts.forEach(([x, z]) => {
    const ch = makeChhatri(0.58, 0.66, lime, gold);
    ch.position.set(x, 3.56, z);
    g.add(ch);
  });
  const gate = makePointedArchPanel(3.25, 3.35, 1.38, 1.3, 2.05, lime, 'cusped');
  gate.position.set(0, 0.75, 5.2);
  g.add(gate);
  addBeveledBox(g, 4.45, 2.12, 3.25, 0.03, lime, 0, 0.75, -1.2);
  addCorniceBand(g, 4.65, 0.24, 3.45, brick, 0, 2.87, -1.2);
  return g;
}

// 17. Rabdentse Ruins (Sikkim)
function buildRabdentse(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat(0x888074, { roughness: 0.92, texture: 'granite', normalScale: 0.8 });
  const white = makeMat(0xf0e9dd, { roughness: 0.78, texture: 'limePlaster', normalScale: 0.4 });
  const gold = makeMat(0xdca83f, { roughness: 0.28, metalness: 0.82, texture: 'goldLeaf' });
  const moss = makeMat(0x46633a, { roughness: 0.95, texture: 'grass' });

  const ridge = makeContouredMesa(
    [
      [-7.6, -4.4],
      [-1.8, -5.8],
      [7.2, -4.6],
      [7.8, 3.2],
      [3.6, 5.8],
      [-6.8, 4.8],
    ],
    1.75,
    3,
    stone,
    moss
  );
  g.add(ridge);

  addBeveledBox(g, 6.25, 1.38, 0.56, 0.03, stone, -1.2, 1.75, -2.5);
  addBeveledBox(g, 0.56, 1.18, 3.65, 0.03, stone, -4.1, 1.75, -0.9);
  addBeveledBox(g, 0.56, 1.02, 3.65, 0.03, stone, 1.7, 1.75, -0.9);
  addBeveledBox(g, 3.85, 0.65, 2.45, 0.03, stone, -1.2, 1.75, -0.8);
  [-1.8, 0, 1.8].forEach((cz, idx) => {
    const ch = makeChorten(idx === 1 ? 0.96 : 0.78, white, gold);
    ch.position.set(3.8, 1.75, cz);
    g.add(ch);
  });
  addCedarTree(g, -5.8, 1.75, 2.2, 0.88);
  addCedarTree(g, 5.8, 1.75, -2.4, 0.92);
  return g;
}

// 18. Neermahal (Tripura)
function buildNeermahal(): THREE.Group {
  const g = new THREE.Group();
  const water = makeMat(0x2a6e84, { roughness: 0.09, metalness: 0.3, texture: 'water' });
  const white = makeMat(0xf5f0e8, { roughness: 0.52, texture: 'limePlaster', normalScale: 0.38 });
  const terracotta = makeMat(0xbe563d, { roughness: 0.84, texture: 'redSandstone', normalScale: 0.72 });
  const lawn = makeMat(0x4b7042, { roughness: 0.94, texture: 'grass' });

  addCyl(g, 11.2, 11.4, 0.22, 40, water, 0, 0, 0);
  addMouldedPlinth(g, 12.7, 0.55, 7.7, terracotta, white, 0, 0.22, 0);
  addBox(g, 11.9, 0.12, 6.9, lawn, 0, 0.77, 0);
  addBeveledBox(g, 1.65, 0.42, 3.65, 0.02, white, 0, 0.22, 5.5);

  addBeveledBox(g, 9.65, 2.38, 3.65, 0.03, white, 0, 0.89, -0.4);
  addArcadeRow(g, 7, 1.32, 1.5, 0.22, 0.76, 1.12, terracotta, 0, 0.89, 1.48, 0, 'cusped');
  addBeveledBox(g, 5.45, 1.68, 2.65, 0.03, white, 0, 3.27, -0.4);
  addCorniceBand(g, 9.95, 0.2, 3.88, terracotta, 0, 3.19, -0.4);
  addCorniceBand(g, 5.75, 0.2, 2.88, terracotta, 0, 4.87, -0.4);

  const mainD = makeRibbedDome(1.12, 1.8, 16, white, terracotta, true);
  mainD.position.set(0, 5.0, -0.4);
  g.add(mainD);
  [-4.2, -2.1, 2.1, 4.2].forEach((dx, i) => {
    const d = makeOnionDome(i === 1 || i === 2 ? 0.56 : 0.65, 0.96, white, terracotta);
    d.position.set(dx, i === 1 || i === 2 ? 5.0 : 3.32, -0.4);
    g.add(d);
  });
  return g;
}

// 19. Kedarnath Temple (Uttarakhand)
function buildKedarnath(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat(0x888580, { roughness: 0.92, texture: 'granite', normalScale: 0.82 });
  const darkStone = makeMat(0x56544f, { roughness: 0.95, texture: 'ashlarDark', normalScale: 0.85 });
  const snow = makeMat(0xedf1f4, { roughness: 0.7, texture: 'marble', normalScale: 0.25 });
  const gold = makeMat(0xdca83f, { roughness: 0.25, metalness: 0.85, texture: 'goldLeaf' });

  const valley = makeContouredMesa(
    [
      [-7.6, -7.2],
      [7.4, -7.4],
      [7.8, 6.8],
      [-7.2, 7.4],
    ],
    0.58,
    2,
    darkStone,
    snow
  );
  g.add(valley);

  addMouldedPlinth(g, 6.9, 1.44, 9.5, darkStone, stone, 0, 0.58, 0);
  addBeveledBox(g, 2.45, 1.12, 1.65, 0.03, stone, 0, 0.58, 5.32);
  addBeveledBox(g, 4.65, 2.38, 3.85, 0.04, stone, 0, 2.02, 1.4);
  addHipRoof(g, 5.15, 1.48, 4.35, darkStone, 0, 4.4, 1.4);
  addBeveledBox(g, 4.25, 2.88, 4.25, 0.04, stone, 0, 2.02, -2.0);
  const spire = makeNagaraSpire(3.98, 4.5, stone, darkStone, gold);
  spire.position.set(0, 4.9, -2.0);
  g.add(spire);
  addSculptedRock(g, 1.62, 1.28, 0.92, 0.95, 5, darkStone, 0, 1.72, -5.7);
  return g;
}

// 20. Bishnupur Terracotta Temples (West Bengal)
function buildBishnupur(): THREE.Group {
  const g = new THREE.Group();
  const terracotta = makeMat(0xbe5639, { roughness: 0.86, texture: 'brick', normalScale: 0.85 });
  const darkTerra = makeMat(0x8e3a25, { roughness: 0.9, texture: 'terracottaTile', normalScale: 0.88 });
  const laterite = makeMat(0xa56c4a, { roughness: 0.9, texture: 'laterite', normalScale: 0.82 });
  const lawn = makeMat(0x526e42, { roughness: 0.95, texture: 'grass' });
  const archDark = makeMat(0x21130f, { roughness: 1.0 });

  addBox(g, 13.2, 0.24, 13.2, lawn, 0, 0, 0);
  addMouldedPlinth(g, 7.7, 0.98, 7.7, laterite, terracotta, 0, 0.24, 0);
  addBox(g, 4.75, 2.85, 4.75, archDark, 0, 1.22, 0);
  for (let i = 0; i < 4; i++) {
    addArcadeRow(
      g,
      3,
      1.74,
      2.88,
      0.34,
      0.92,
      1.85,
      terracotta,
      Math.sin((i * Math.PI) / 2) * 2.48,
      1.22,
      Math.cos((i * Math.PI) / 2) * 2.48,
      (i * Math.PI) / 2,
      'cusped'
    );
  }
  addCurvedBanglaRoof(g, 6.0, 6.0, 1.38, darkTerra, 0, 4.18, 0);
  addCyl(g, 0.88, 1.08, 1.78, 8, terracotta, 0, 4.9, 0);
  addCone(g, 1.04, 1.48, 8, darkTerra, 0, 6.68, 0);
  [
    [-1.95, -1.95],
    [1.95, -1.95],
    [-1.95, 1.95],
    [1.95, 1.95],
  ].forEach(([tx, tz]) => {
    addBeveledBox(g, 0.98, 1.08, 0.98, 0.02, terracotta, tx, 4.38, tz);
    addCone(g, 0.72, 1.15, 4, darkTerra, tx, 5.46, tz);
  });
  return g;
}

// 21. Martand Sun Temple (Jammu & Kashmir)
function buildMartand(): THREE.Group {
  const g = new THREE.Group();
  const limestone = makeMat(0xa5a096, { roughness: 0.9, texture: 'granite', normalScale: 0.78 });
  const darkLimestone = makeMat(0x747068, { roughness: 0.94, texture: 'ashlarDark', normalScale: 0.82 });
  const meadow = makeMat(0x5b7245, { roughness: 0.95, texture: 'grass' });

  addBox(g, 15.8, 0.25, 17.6, meadow, 0, 0, 0);
  const courtW = 11.4, courtD = 14.0;
  for (let x = -courtW / 2; x <= courtW / 2; x += 1.4) {
    addClusteredPillar(g, 2.0, 0.16, darkLimestone, limestone, x, 0.25, -courtD / 2);
  }
  for (let z = -courtD / 2 + 1.4; z <= courtD / 2 - 1.4; z += 1.55) {
    addClusteredPillar(g, 2.0, 0.16, darkLimestone, limestone, -courtW / 2, 0.25, z);
    addClusteredPillar(g, 2.0, 0.16, darkLimestone, limestone, courtW / 2, 0.25, z);
  }
  const gate = makePointedArchPanel(3.85, 3.85, 2.1, 1.55, 2.75, limestone, 'trefoil');
  gate.position.set(0, 0.25, courtD / 2);
  g.add(gate);
  addMouldedPlinth(g, 5.3, 1.5, 7.3, darkLimestone, limestone, 0, 0.25, -1.0);
  addBeveledBox(g, 4.2, 4.65, 4.2, 0.04, limestone, 0, 1.75, -2.0);
  const frontTrefoil = makePointedArchPanel(4.25, 4.65, 0.72, 1.95, 3.35, limestone, 'trefoil');
  frontTrefoil.position.set(0, 1.75, 0.28);
  g.add(frontTrefoil);
  addGableRoof(g, 4.5, 1.28, 0.86, darkLimestone, 0, 6.4, 0.28, 'z');
  [-2.62, 2.62].forEach((wx) => addBeveledBox(g, 1.12, 3.25, 2.25, 0.03, limestone, wx, 1.75, -1.0));
  return g;
}

// 22. Leh Palace (Ladakh)
function buildLehPalace(): THREE.Group {
  const g = new THREE.Group();
  const cliff = makeMat(0x9a8268, { roughness: 0.96, texture: 'basalt', normalScale: 0.95 });
  const mudWall = makeMat(0xcfb28c, { roughness: 0.9, texture: 'limePlaster', normalScale: 0.45 });
  const whiteWash = makeMat(0xf4ede2, { roughness: 0.82, texture: 'limePlaster', normalScale: 0.35 });
  const crimson = makeMat(0x882c22, { roughness: 0.86, texture: 'redSandstone' });
  const timber = makeMat(0x3b2a20, { roughness: 0.9, texture: 'timber' });

  const ridge = makeContouredMesa(
    [
      [-7.2, 4.2],
      [-6.8, -4.6],
      [6.8, -5.2],
      [7.4, 3.8],
      [2.2, 4.8],
    ],
    2.65,
    4,
    cliff,
    mudWall
  );
  g.add(ridge);

  let y = 2.65;
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const w = THREE.MathUtils.lerp(7.9, 5.65, t);
    const d = THREE.MathUtils.lerp(4.5, 3.25, t);
    addBeveledBox(g, w, 0.98, d, 0.03, i >= 4 ? whiteWash : mudWall, 0, y, -0.5);
    for (let wx = -w * 0.36; wx <= w * 0.36; wx += 0.92) {
      addWindowBay(g, 0.44, 0.48, 0.14, timber, makeMat(0x1f1610), 'rect', 1, wx, y + 0.25, -0.5 + d / 2 + 0.01);
    }
    y += 0.98;
  }
  addCorniceBand(g, 5.85, 0.42, 3.4, crimson, 0, y - 0.1, -0.5);
  addBeveledBox(g, 2.25, 0.92, 0.74, 0.03, timber, 0, 5.25, 1.75);
  return g;
}

// 23. Arikamedu Archaeological Site (Puducherry)
function buildArikamedu(): THREE.Group {
  const g = new THREE.Group();
  const river = makeMat(0x2e6f84, { roughness: 0.12, metalness: 0.24, texture: 'water' });
  const sand = makeMat(0xd5bc94, { roughness: 0.95, texture: 'sand' });
  const brick = makeMat(0xae563e, { roughness: 0.9, texture: 'brick', normalScale: 0.8 });
  const darkBrick = makeMat(0x823e2a, { roughness: 0.94, texture: 'brick', normalScale: 0.8 });

  addBox(g, 15.8, 0.2, 13.2, sand, 0, 0, 0);
  addBox(g, 15.8, 0.22, 3.45, river, 0, 0, 4.9);
  addHollowRectEnclosure(g, 6.25, 3.45, 1.08, 0.46, brick, -2.1, 0.2, -1.6);
  addBox(g, 5.33, 0.14, 2.53, sand, -2.1, 0.2, -1.6);
  addHollowRectEnclosure(g, 3.25, 2.85, 0.88, 0.38, darkBrick, 3.4, 0.2, -1.2);
  addBox(g, 2.49, 0.14, 2.09, sand, 3.4, 0.2, -1.2);
  [-3.6, -1.6, 0.4].forEach((tx) => {
    addCyl(g, 0.64, 0.64, 0.56, 18, darkBrick, tx, 0.2, 1.6);
    addCyl(g, 0.48, 0.48, 0.59, 18, river, tx, 0.21, 1.6);
  });
  addBeveledBox(g, 4.65, 1.48, 0.48, 0.03, brick, 3.2, 0.2, 1.8);
  addPalmTree(g, -6.2, 0.2, -3.5, 2.8);
  return g;
}

// 24. Diu Fort (Dadra & Nagar Haveli and Daman & Diu)
function buildDiuFort(): THREE.Group {
  const g = new THREE.Group();
  const sea = makeMat(0x236880, { roughness: 0.1, metalness: 0.28, texture: 'water' });
  const stone = makeMat(0xc5aa82, { roughness: 0.86, texture: 'buffSandstone', normalScale: 0.72 });
  const darkStone = makeMat(0x90785a, { roughness: 0.92, texture: 'granite', normalScale: 0.78 });
  const white = makeMat(0xf4f0e8, { roughness: 0.66, texture: 'limePlaster', normalScale: 0.38 });

  addBox(g, 16.8, 0.22, 15.2, sea, 0, 0, 0);
  const prom = makeContouredMesa(
    [
      [-7.2, 3.8],
      [-5.6, -4.8],
      [0.4, -7.2],
      [6.4, -3.8],
      [7.4, 3.6],
      [4.2, 5.8],
      [-4.4, 5.8],
    ],
    0.96,
    2,
    darkStone,
    stone
  );
  prom.position.y = 0.22;
  g.add(prom);

  addFortPerimeterRing(
    g,
    [
      [-5.8, 3.2],
      [0, -5.8],
      [5.8, 3.2],
      [3.8, 4.6],
      [-3.8, 4.6],
    ],
    1.18,
    2.18,
    0.85,
    stone,
    darkStone,
    1.05,
    true
  );
  addCyl(g, 0.48, 0.74, 4.85, 22, white, 0, 1.18, -2.1);
  addCyl(g, 0.64, 0.64, 0.66, 18, makeMat(0xb63f2c), 0, 6.03, -2.1);
  addCone(g, 0.58, 0.78, 18, white, 0, 6.69, -2.1);
  addBeveledBox(g, 2.85, 1.88, 2.25, 0.03, white, -2.0, 1.18, 1.4);
  addHipRoof(g, 3.12, 0.94, 2.52, makeMat(0x9f4a2e, { texture: 'terracottaTile' }), -2.0, 3.06, 1.4);
  addBeveledBox(g, 2.45, 1.28, 1.85, 0.03, stone, 2.2, 1.18, 1.6);
  return g;
}

// 25. Cellular Jail (Andaman & Nicobar Islands)
function buildCellularJail(): THREE.Group {
  const g = new THREE.Group();
  const brick = makeMat(0xb25a42, { roughness: 0.86, texture: 'brick', normalScale: 0.82 });
  const roof = makeMat(0x744434, { roughness: 0.9, texture: 'terracottaTile', normalScale: 0.8 });
  const white = makeMat(0xf0e8dc, { roughness: 0.76, texture: 'limePlaster', normalScale: 0.38 });
  const lawn = makeMat(0x4b6e3f, { roughness: 0.95, texture: 'grass' });
  const cellDark = makeMat(0x1f1410, { roughness: 1.0 });

  addBox(g, 16.2, 0.24, 15.2, lawn, 0, 0, 0);
  addCyl(g, 1.68, 1.84, 5.28, 20, brick, 0, 0.24, 0);
  addCyl(g, 1.9, 1.9, 0.28, 20, white, 0, 5.52, 0);
  addCone(g, 1.86, 1.38, 20, roof, 0, 5.8, 0);

  [0.25, 2.15, 4.15].forEach((ang) => {
    const wg = new THREE.Group();
    wg.rotation.y = ang;
    addBeveledBox(wg, 5.85, 3.25, 1.68, 0.03, brick, 4.4, 0.24, 0);
    addGableRoof(wg, 5.98, 0.74, 1.88, roof, 4.4, 3.49, 0, 'x');
    for (let cx = 2.0; cx <= 6.8; cx += 0.95) {
      [0.75, 1.75, 2.65].forEach((cy) => {
        addWindowBay(wg, 0.42, 0.56, 0.14, white, cellDark, 'round', 0, cx, cy, 0.84);
        addWindowBay(wg, 0.42, 0.56, 0.14, white, cellDark, 'round', 0, cx, cy, -0.84, Math.PI);
      });
    }
    g.add(wg);
  });
  const gate = makePointedArchPanel(3.85, 2.85, 1.62, 1.45, 2.0, white, 'round');
  gate.position.set(0, 0.24, 5.8);
  g.add(gate);
  return g;
}

// 26. Minicoy Lighthouse (Lakshadweep)
function buildMinicoyLighthouse(): THREE.Group {
  const g = new THREE.Group();
  const lagoon = makeMat(0x258da4, { roughness: 0.08, metalness: 0.28, texture: 'water' });
  const sand = makeMat(0xebdcc0, { roughness: 0.94, texture: 'sand' });
  const white = makeMat(0xf8f5ef, { roughness: 0.54, texture: 'limePlaster', normalScale: 0.3 });
  const red = makeMat(0xbe3a28, { roughness: 0.52 });
  const glass = makeMat(0xffe994, { roughness: 0.08, metalness: 0.3, emissive: 0xffd166, emissiveIntensity: 0.45 });

  addCyl(g, 10.8, 11.0, 0.2, 40, lagoon, 0, 0, 0);
  const atoll = makeContouredMesa(
    [
      [-6.8, -1.8],
      [-4.2, -5.6],
      [3.8, -5.4],
      [6.8, -1.2],
      [5.8, 4.4],
      [-1.8, 5.8],
      [-6.2, 3.6],
    ],
    0.45,
    1,
    sand,
    sand
  );
  atoll.position.y = 0.2;
  g.add(atoll);

  addBeveledBox(g, 3.25, 1.38, 2.25, 0.03, white, -2.5, 0.65, 1.2);
  addHipRoof(g, 3.55, 0.95, 2.55, makeMat(0xa5482b, { texture: 'terracottaTile' }), -2.5, 2.03, 1.2);

  addCyl(g, 0.96, 1.46, 0.65, 24, red, 0, 0.65, -0.4);
  addCyl(g, 0.58, 0.98, 6.95, 28, white, 0, 1.3, -0.4);
  addCyl(g, 0.94, 0.74, 0.36, 24, red, 0, 8.25, -0.4);
  addCyl(g, 0.55, 0.55, 0.96, 20, glass, 0, 8.61, -0.4);
  addCone(g, 0.74, 0.98, 20, red, 0, 9.57, -0.4);

  addPalmTree(g, 3.2, 0.65, 1.8, 2.55);
  addPalmTree(g, 4.1, 0.65, -1.6, 2.85);
  addPalmTree(g, -4.0, 0.65, -2.2, 2.45);
  return g;
}

// 27. Capitol Complex, Chandigarh (Chandigarh)
function buildCapitolComplex(): THREE.Group {
  const g = new THREE.Group();
  const concrete = makeMat(0xc5c1b8, { roughness: 0.84, texture: 'concrete', normalScale: 0.72 });
  const darkConcrete = makeMat(0x8c887f, { roughness: 0.9, texture: 'concrete', normalScale: 0.78 });
  const plaza = makeMat(0xd5cfc5, { roughness: 0.92, texture: 'sand' });
  const water = makeMat(0x367486, { roughness: 0.1, metalness: 0.28, texture: 'water' });
  const accentRed = makeMat(0xc44f32, { roughness: 0.68 });
  const accentYellow = makeMat(0xdda836, { roughness: 0.68 });

  addBox(g, 16.4, 0.25, 14.2, plaza, 0, 0, 0);
  addBox(g, 6.9, 0.09, 2.65, water, -2.4, 0.25, 4.2);

  addBeveledBox(g, 6.65, 3.12, 5.25, 0.03, concrete, -3.4, 0.25, -0.6);
  for (let px = -6.0; px <= -0.8; px += 0.9) addBeveledBox(g, 0.24, 2.68, 0.92, 0.02, darkConcrete, px, 0.25, 2.25);
  addBeveledBox(g, 6.98, 0.46, 1.9, 0.03, darkConcrete, -3.4, 3.37, 1.9);
  addCyl(g, 1.06, 1.52, 2.9, 28, concrete, -3.4, 3.37, -1.2);
  addCone(g, 1.14, 0.56, 28, accentRed, -3.4, 6.27, -1.2);

  addBeveledBox(g, 5.25, 3.68, 2.85, 0.03, concrete, 4.2, 0.25, -2.2);
  addBeveledBox(g, 5.68, 0.38, 3.48, 0.03, darkConcrete, 4.2, 3.93, -2.2);
  [2.5, 4.2, 5.9].forEach((bx, idx) => {
    addBeveledBox(g, 0.96, 3.42, 0.46, 0.02, idx === 1 ? accentYellow : accentRed, bx, 0.25, -0.7);
  });

  addMouldedPlinth(g, 1.65, 1.28, 1.65, darkConcrete, concrete, 3.4, 0.25, 3.5);
  const metal = makeMat(0x8e99a4, { roughness: 0.32, metalness: 0.78 });
  addCyl(g, 0.14, 0.18, 2.82, 12, concrete, 3.4, 1.53, 3.5);
  addBeveledBox(g, 1.58, 1.32, 0.24, 0.04, metal, 3.4, 4.35, 3.5);
  addBeveledBox(g, 0.38, 0.74, 0.24, 0.04, metal, 4.18, 4.9, 3.5);
  return g;
}

export const SEED_27_BUILDERS = {
  'lepakshi-veerabhadra-temple': buildLepakshi,
  'ita-fort': buildItaFort,
  'rang-ghar': buildRangGhar,
  'mahabodhi-temple-complex': buildMahabodhi,
  'lakshmana-temple': buildLakshmanaSirpur,
  'basilica-of-bom-jesus': buildBomJesus,
  'rakhigarhi-archaeological-site': buildRakhigarhi,
  'kangra-fort': buildKangraFort,
  'navratangarh-fort': buildNavratangarh,
  'mattancherry-palace': buildMattancherry,
  'khajuraho-group-of-monuments': buildKhajuraho,
  'kangla-fort': buildKanglaFort,
  'nartiang-durga-temple': buildNartiang,
  'vangchhia-archaeological-site': buildVangchhia,
  'kachari-ruins': buildKachariRuins,
  'gobindgarh-fort': buildGobindgarh,
  'rabdentse-ruins': buildRabdentse,
  'neermahal': buildNeermahal,
  'kedarnath-temple': buildKedarnath,
  'bishnupur-terracotta-temples': buildBishnupur,
  'martand-sun-temple': buildMartand,
  'leh-palace': buildLehPalace,
  'arikamedu-archaeological-site': buildArikamedu,
  'diu-fort': buildDiuFort,
  'cellular-jail': buildCellularJail,
  'minicoy-lighthouse': buildMinicoyLighthouse,
  'capitol-complex-chandigarh': buildCapitolComplex,
};
