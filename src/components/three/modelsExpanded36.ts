import * as THREE from 'three';
import {
  makeMat,
  addBox,
  addBeveledBox,
  addCyl,
  addCone,
  addMouldedPlinth,
  addCorniceBand,
  makeChamferedOctagon,
  makeOnionDome,
  makeRibbedDome,
  makeStarFlutedShaft,
  makeNagaraSpire,
  makeDravidianVimana,
  makeGopuram,
  makeChhatri,
  makeChorten,
  makePointedArchPanel,
  addArcadeRow,
  addWindowBay,
  addRoseWindow,
  addClusteredPillar,
  addMerlonRow,
  addJharokhaBay,
  addSculptedRock,
  addCurvedBanglaRoof,
  addCypressTree,
  addFortPerimeterRing,
  addPalmTree,
  addCedarTree,
  makeHemisphere,
  addHipRoof,
  addGableRoof,
  addHollowRectEnclosure,
  makeContouredMesa,
  makeVaultedTrainShed,
} from './helpers.ts';
import { buildCSMTMonument } from './csmtModel.ts';

/**
 * 36 ARCHITECTURALLY UPGRADED MONUMENT-SPECIFIC 3D RECONSTRUCTIONS (completes 75/75!)
 * Showpiece reconstructions on CSMT Mumbai (gable porch + rose window + drum arcade +
 * slate spirelets + glazed ribbed train shed), Hawa Mahal (semi-octagonal jharokhas +
 * curved bangla crown), Qutb Minar (star-fluted sandstone shaft), Charminar (open 4-way
 * crossing), Humayun's Tomb (chamfered octagon), and contoured mesas for all hill forts.
 */

// 1. Elephanta Caves (Maharashtra)
function buildElephanta(): THREE.Group {
  const g = new THREE.Group();
  const sea = makeMat(0x26667a, { roughness: 0.1, metalness: 0.28, texture: 'water' });
  const basalt = makeMat(0x524840, { roughness: 0.96, texture: 'basalt', normalScale: 0.95 });
  const carved = makeMat(0x8c7c6d, { roughness: 0.88, texture: 'carvedStone', normalScale: 0.85 });
  const cavity = makeMat(0x14100d, { roughness: 1 });
  const forest = makeMat(0x46633b, { roughness: 0.95, texture: 'grass' });

  addBox(g, 15.2, 0.2, 13.2, sea, 0, 0, 0);
  const headland = makeContouredMesa(
    [
      [-7.2, 1.8],
      [-6.8, -4.6],
      [-1.8, -5.8],
      [6.2, -4.8],
      [7.4, 1.4],
      [4.8, 3.2],
      [-5.2, 3.2],
    ],
    5.4,
    6,
    basalt,
    forest
  );
  headland.position.y = 0.2;
  g.add(headland);

  addMouldedPlinth(g, 9.0, 0.58, 4.2, carved, basalt, 0, 0.2, 2.2);
  addBox(g, 6.9, 2.68, 2.05, cavity, 0, 0.78, 1.4);
  [-2.6, -0.85, 0.85, 2.6].forEach((px) => {
    addClusteredPillar(g, 2.68, 0.21, carved, basalt, px, 0.78, 2.15);
  });
  addCorniceBand(g, 7.6, 0.34, 1.2, basalt, 0, 3.44, 1.9);
  // Monumental Trimurti (three-headed Sadashiva) relief sculpture
  addBeveledBox(g, 2.3, 1.98, 0.46, 0.03, carved, 0, 0.92, 0.55);
  [-0.58, 0, 0.58].forEach((hx) =>
    addBeveledBox(g, 0.36, 0.56, 0.28, 0.05, makeMat(0xa59685, { texture: 'carvedStone' }), hx, 2.1, 0.82)
  );
  return g;
}

// 2. CSMT Mumbai (Maharashtra) — Dedicated Museum-Grade C-Shaped Architectural Miniature
function buildCSMT(): THREE.Group {
  return buildCSMTMonument();
}

// 3. Bhimbetka Rock Shelters (Madhya Pradesh)
function buildBhimbetka(): THREE.Group {
  const g = new THREE.Group();
  const rock = makeMat(0x8a644b, { roughness: 0.96, texture: 'basalt', normalScale: 0.95 });
  const darkRock = makeMat(0x584032, { roughness: 0.98, texture: 'basalt', normalScale: 0.98 });
  const cavity = makeMat(0x1f1612, { roughness: 1 });
  const scrub = makeMat(0x51683e, { roughness: 0.95, texture: 'grass' });
  const rockArtOchre = makeMat(0xa54e32, { roughness: 0.96 });
  const rockArtChalk = makeMat(0xe2d6c3, { roughness: 0.95 });
  const trailMat = makeMat(0x8e795e, { roughness: 0.96, texture: 'sand' });

  const ground = makeContouredMesa(
    [
      [-7.8, -5.8],
      [7.8, -5.6],
      [8.0, 5.8],
      [-7.8, 6.0],
    ],
    0.45,
    1,
    darkRock,
    scrub
  );
  g.add(ground);
  addBox(g, 2.25, 0.08, 4.9, trailMat, 0.4, 0.45, 3.2);
  addBeveledBox(g, 9.8, 2.75, 4.4, 0.08, darkRock, 0, 0.45, -1.7);
  addBox(g, 6.2, 2.08, 2.45, cavity, 0, 0.45, -0.35);
  addBox(g, 5.2, 1.2, 0.14, rockArtOchre, 0, 0.92, -1.35);
  [-1.6, -0.5, 0.7, 1.7].forEach((px, i) => addBox(g, 0.28, 0.56, 0.16, rockArtChalk, px, 1.15 + (i % 2) * 0.12, -1.28));

  addSculptedRock(g, 4.2, 1.52, 0.56, 0.95, 2, rock, 0, 4.2, -0.65);
  addSculptedRock(g, 2.5, 1.12, 0.88, 1.0, 6, darkRock, 5.4, 2.2, 0.8);
  addSculptedRock(g, 1.9, 1.25, 0.72, 0.9, 11, rock, -5.2, 1.45, -0.4);
  addCedarTree(g, -6.0, 0.45, 2.6, 0.74);
  addCedarTree(g, 6.1, 0.45, 3.0, 0.68);
  return g;
}

// 4. Gwalior Fort (Madhya Pradesh)
function buildGwaliorFort(): THREE.Group {
  const g = new THREE.Group();
  const plateau = makeMat(0x7c6a53, { roughness: 0.96, texture: 'basalt', normalScale: 0.92 });
  const sandstone = makeMat(0xdca972, { roughness: 0.82, texture: 'buffSandstone', normalScale: 0.72 });
  const blueTile = makeMat(0x36a2bf, { roughness: 0.24, metalness: 0.2, texture: 'blueTile', normalScale: 0.6 });
  const yellowTile = makeMat(0xe6ba3c, { roughness: 0.3, metalness: 0.26, texture: 'goldLeaf' });

  const mesa = makeContouredMesa(
    [
      [-7.8, -3.6],
      [-5.2, -4.8],
      [6.4, -4.4],
      [8.0, 2.6],
      [4.2, 4.8],
      [-6.8, 4.4],
    ],
    2.65,
    4,
    plateau,
    plateau
  );
  g.add(mesa);

  addBeveledBox(g, 11.5, 3.85, 3.85, 0.04, sandstone, 0, 2.65, 0.4);
  addBox(g, 11.68, 0.5, 4.0, blueTile, 0, 4.45, 0.4);
  addCorniceBand(g, 11.68, 0.26, 4.0, yellowTile, 0, 5.45, 0.4);
  [-5.2, -2.6, 0, 2.6, 5.2].forEach((tx) => {
    addCyl(g, 0.78, 0.88, 4.48, 16, sandstone, tx, 2.65, 2.1);
    addCyl(g, 0.86, 0.86, 0.34, 16, blueTile, tx, 6.25, 2.1);
    const d = makeRibbedDome(0.76, 0.96, 12, yellowTile, blueTile, false);
    d.position.set(tx, 7.12, 2.1);
    g.add(d);
  });
  return g;
}

// 5. Agra Fort (Uttar Pradesh)
function buildAgraFort(): THREE.Group {
  const g = new THREE.Group();
  const red = makeMat(0xae4634, { roughness: 0.84, texture: 'redSandstone', normalScale: 0.8 });
  const darkRed = makeMat(0x7c2d20, { roughness: 0.9, texture: 'redSandstone', normalScale: 0.85 });
  const marble = makeMat(0xf7f2ea, { roughness: 0.38, texture: 'marble', normalScale: 0.38 });
  const river = makeMat(0x2f6b80, { roughness: 0.1, metalness: 0.28, texture: 'water' });
  const gold = makeMat(0xe0b240, { roughness: 0.24, metalness: 0.85, texture: 'goldLeaf' });

  addBox(g, 16.8, 0.22, 13.2, river, 0, 0, 0);
  const pts: [number, number][] = [
    [-6.2, 3.2],
    [-4.6, -4.4],
    [0, -5.8],
    [4.6, -4.4],
    [6.2, 3.2],
    [0, 5.0],
  ];
  addFortPerimeterRing(g, pts, 0.22, 3.28, 0.96, red, darkRed, 1.06, true);
  [-1.25, 1.25].forEach((gx) => addCyl(g, 0.96, 1.06, 4.25, 14, red, gx, 0.22, 4.6));
  const gate = makePointedArchPanel(2.4, 3.4, 1.2, 1.25, 2.15, darkRed, 'mughal');
  gate.position.set(0, 0.22, 4.75);
  g.add(gate);
  addBeveledBox(g, 5.25, 1.88, 2.65, 0.03, marble, 0, 3.2, -3.2);
  addCyl(g, 1.16, 1.22, 2.62, 8, marble, 3.6, 2.4, -3.6);
  const d = makeOnionDome(0.88, 1.28, marble, gold);
  d.position.set(3.6, 5.02, -3.6);
  g.add(d);
  return g;
}

// 6. Fatehpur Sikri (Uttar Pradesh)
function buildFatehpurSikri(): THREE.Group {
  const g = new THREE.Group();
  const red = makeMat(0xb6523a, { roughness: 0.84, texture: 'redSandstone', normalScale: 0.78 });
  const trim = makeMat(0xf0e8da, { roughness: 0.56, texture: 'marble', normalScale: 0.38 });
  const court = makeMat(0xbe8262, { roughness: 0.92, texture: 'redSandstone', normalScale: 0.6 });
  const dark = makeMat(0x1f1410, { roughness: 1.0 });

  addBox(g, 16.2, 0.35, 13.2, court, 0, 0, 0);
  addBox(g, 5.2, 6.2, 1.4, dark, -4.0, 0.35, 0.65);
  const buland = makePointedArchPanel(5.28, 6.25, 1.45, 2.68, 4.65, red, 'mughal');
  buland.position.set(-4.0, 0.35, 1.88);
  g.add(buland);
  addCorniceBand(g, 5.48, 0.28, 3.05, trim, -4.0, 6.38, 1.2);
  [-5.6, -4.0, -2.4].forEach((cx) => {
    const ch = makeChhatri(0.45, 0.56, red, trim);
    ch.position.set(cx, 6.66, 1.2);
    g.add(ch);
  });

  const widths = [4.8, 3.9, 3.0, 2.1, 1.2];
  let y = 0.35;
  widths.forEach((w, idx) => {
    if (idx < 4) {
      for (let ix = -w / 2 + 0.3; ix <= w / 2 - 0.3; ix += 0.9) {
        [-w / 2 + 0.3, w / 2 - 0.3].forEach((iz) => addClusteredPillar(g, 1.12, 0.06, red, trim, 3.6 + ix, y, -1.2 + iz));
      }
      addBeveledBox(g, w, 0.18, w, 0.02, red, 3.6, y + 1.12, -1.2);
    } else {
      const top = makeChhatri(0.64, 0.74, red, trim);
      top.position.set(3.6, y, -1.2);
      g.add(top);
    }
    y += 1.3;
  });

  addMouldedPlinth(g, 2.48, 1.12, 2.48, trim, trim, -0.4, 0.35, -3.4);
  const sd = makeOnionDome(0.86, 1.14, trim);
  sd.position.set(-0.4, 1.47, -3.4);
  g.add(sd);
  return g;
}

// 7. Dhamek Stupa, Sarnath (Uttar Pradesh)
function buildDhamekStupa(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat(0xcfa578, { roughness: 0.86, texture: 'carvedStone', normalScale: 0.88 });
  const brick = makeMat(0xa8583c, { roughness: 0.9, texture: 'brick', normalScale: 0.82 });
  const lawn = makeMat(0x4e6e40, { roughness: 0.95, texture: 'grass' });

  addBox(g, 14.2, 0.24, 14.2, lawn, 0, 0, 0);
  addCyl(g, 4.45, 4.55, 0.92, 40, stone, 0, 0.24, 0);
  addCyl(g, 3.58, 3.68, 3.42, 40, stone, 0, 1.16, 0);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    addBeveledBox(g, 0.78, 1.54, 0.36, 0.03, makeMat(0x826040, { texture: 'buffSandstone' }), Math.cos(a) * 3.58, 1.92, Math.sin(a) * 3.58, -a);
  }
  addCyl(g, 3.28, 3.48, 3.22, 36, brick, 0, 4.58, 0);
  const cap = makeHemisphere(3.28, 1.88, brick, 36);
  cap.position.y = 7.8;
  g.add(cap);
  return g;
}

// 8. Humayun's Tomb (Delhi) — True Chamfered-Octagon Hasht-Bihisht
function buildHumayunsTomb(): THREE.Group {
  const g = new THREE.Group();
  const red = makeMat(0xb44834, { roughness: 0.82, texture: 'redSandstone', normalScale: 0.75 });
  const marble = makeMat(0xf7f2ea, { roughness: 0.36, texture: 'marble', normalScale: 0.38 });
  const lawn = makeMat(0x4c6e40, { roughness: 0.95, texture: 'grass' });
  const water = makeMat(0x327084, { roughness: 0.08, metalness: 0.3, texture: 'water' });
  const dark = makeMat(0x1f1410, { roughness: 1.0 });
  const gold = makeMat(0xe0b240, { roughness: 0.24, metalness: 0.85, texture: 'goldLeaf' });

  addBox(g, 16.8, 0.25, 16.8, makeMat(0xd5c2aa, { texture: 'buffSandstone' }), 0, 0, 0);
  [
    [-4.8, -4.8],
    [4.8, -4.8],
    [-4.8, 4.8],
    [4.8, 4.8],
  ].forEach(([lx, lz]) => addBox(g, 5.25, 0.08, 5.25, lawn, lx, 0.25, lz));
  addBox(g, 1.12, 0.1, 16.0, water, 0, 0.25, 0);
  addBox(g, 16.0, 0.1, 1.12, water, 0, 0.25, 0);
  [-5.8, 5.8].forEach((cz) => {
    addCypressTree(g, -1.35, 0.33, cz, 0.68);
    addCypressTree(g, 1.35, 0.33, cz, 0.68);
  });

  addMouldedPlinth(g, 8.9, 1.48, 8.9, red, marble, 0, 0.25, 0);
  const core = makeChamferedOctagon(5.55, 2.8, red, 0.21, 0.04);
  core.position.y = 1.73;
  g.add(core);
  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    face.rotation.y = (i * Math.PI) / 2;
    addBox(face, 1.92, 2.52, 0.16, dark, 0, 1.73, 2.75);
    const pishtaq = makePointedArchPanel(2.6, 3.28, 0.4, 1.64, 2.4, marble, 'mughal');
    pishtaq.position.set(0, 1.73, 2.9);
    face.add(pishtaq);
    g.add(face);
  }
  addCyl(g, 1.48, 1.54, 1.2, 32, marble, 0, 4.53, 0);
  const d = makeRibbedDome(1.58, 2.38, 20, marble, makeMat(0xe0d8cc, { texture: 'marble' }), true);
  d.position.y = 5.54;
  g.add(d);
  addCyl(g, 0.03, 0.1, 0.85, 8, gold, 0, 7.84, 0);
  [
    [-1.96, -1.96],
    [1.96, -1.96],
    [-1.96, 1.96],
    [1.96, 1.96],
  ].forEach(([cx, cz]) => {
    const ch = makeChhatri(0.56, 0.66, marble, gold);
    ch.position.set(cx, 4.53, cz);
    g.add(ch);
  });
  return g;
}

// 9. Qutb Minar (Delhi) — Authentic Star-Fluted Tapered Sandstone Shaft!
function buildQutbMinar(): THREE.Group {
  const g = new THREE.Group();
  const red = makeMat(0xb2543a, { roughness: 0.84, texture: 'redSandstone', normalScale: 0.8 });
  const buff = makeMat(0xdcb07e, { roughness: 0.8, texture: 'buffSandstone', normalScale: 0.72 });
  const marble = makeMat(0xf4efe6, { roughness: 0.4, texture: 'marble', normalScale: 0.38 });
  const iron = makeMat(0x2f3438, { roughness: 0.32, metalness: 0.88 });

  addBox(g, 14.2, 0.26, 14.2, makeMat(0x526e42, { roughness: 0.95, texture: 'grass' }), 0, 0, 0);
  addMouldedPlinth(g, 6.25, 0.44, 6.25, buff, red, -2.0, 0.26, -1.0);
  const levels = [
    { rt: 1.38, rb: 1.66, h: 3.22, mat: red, flutes: 12 },
    { rt: 1.15, rb: 1.36, h: 2.32, mat: red, flutes: 12 },
    { rt: 0.92, rb: 1.12, h: 1.92, mat: buff, flutes: 12 },
    { rt: 0.72, rb: 0.9, h: 1.52, mat: marble, flutes: 0 },
    { rt: 0.56, rb: 0.7, h: 1.28, mat: marble, flutes: 0 },
  ];
  let y = 0.7;
  levels.forEach((lv) => {
    if (lv.flutes > 0) {
      const shaft = makeStarFlutedShaft(lv.rt, lv.rb, lv.h, lv.flutes, lv.mat);
      shaft.position.set(-2.0, y + lv.h / 2, -1.0);
      g.add(shaft);
    } else {
      addCyl(g, lv.rt, lv.rb, lv.h, 28, lv.mat, -2.0, y, -1.0);
    }
    addCyl(g, lv.rt * 1.25, lv.rt * 0.96, 0.28, 24, buff, -2.0, y + lv.h - 0.14, -1.0);
    y += lv.h;
  });
  const archScreen = makePointedArchPanel(4.5, 3.18, 0.76, 1.85, 2.35, buff, 'mughal');
  archScreen.position.set(3.5, 0.26, -2.2);
  g.add(archScreen);
  addCyl(g, 0.14, 0.19, 3.45, 16, iron, 3.2, 0.26, 2.2);
  return g;
}

// 10. Mehrangarh Fort (Rajasthan) — Contoured Sheer Cliff & Blue City
function buildMehrangarh(): THREE.Group {
  const g = new THREE.Group();
  const cliff = makeMat(0x6e5c4c, { roughness: 0.96, texture: 'basalt', normalScale: 0.95 });
  const sandstone = makeMat(0xcf9460, { roughness: 0.82, texture: 'buffSandstone', normalScale: 0.75 });
  const darkSand = makeMat(0xa57246, { roughness: 0.88, texture: 'redSandstone', normalScale: 0.78 });
  const blueCity = makeMat(0x5b8ab2, { roughness: 0.86, texture: 'limePlaster' });
  const jali = makeMat(0xcf725a, { roughness: 0.86, texture: 'jaliScreen' });
  const gold = makeMat(0xe0b240, { roughness: 0.26, metalness: 0.82, texture: 'goldLeaf' });

  const mesa = makeContouredMesa(
    [
      [-7.6, -1.8],
      [-4.8, -4.8],
      [3.6, -4.6],
      [7.8, -1.2],
      [7.0, 3.8],
      [-2.2, 4.4],
      [-7.4, 2.8],
    ],
    3.25,
    5,
    cliff,
    darkSand
  );
  g.add(mesa);

  addBeveledBox(g, 2.15, 0.86, 1.65, 0.03, blueCity, -5.6, 0, 4.8);
  addBeveledBox(g, 1.65, 0.74, 1.45, 0.03, blueCity, -3.4, 0, 5.4);
  addBeveledBox(g, 1.85, 0.8, 1.55, 0.03, blueCity, 4.8, 0, 4.9);

  addBeveledBox(g, 9.65, 3.45, 4.85, 0.04, sandstone, 0, 3.25, 0);
  addBeveledBox(g, 7.25, 2.15, 3.45, 0.04, darkSand, -0.8, 6.7, -0.4);
  const gate = makePointedArchPanel(2.45, 2.25, 2.25, 1.05, 1.48, sandstone, 'mughal');
  gate.rotation.y = Math.PI / 2;
  gate.position.set(5.2, 3.25, 1.2);
  g.add(gate);

  [-4.6, -1.4, 1.8, 4.6].forEach((bx, idx) => {
    addCyl(g, 0.96, 1.12, 4.15, 16, sandstone, bx, 3.25, 2.2);
    if (idx === 0 || idx === 3) {
      const ch = makeChhatri(0.56, 0.64, sandstone, gold);
      ch.position.set(bx, 7.4, 2.2);
      g.add(ch);
    }
  });
  [-2.8, -1.4, 0.0, 1.4].forEach((jx) => {
    addJharokhaBay(g, jx, 7.3, 1.32, 0.72, 0.98, 0.44, sandstone, darkSand, jali, 0, true, true);
  });
  addMerlonRow(g, -4.2, 1.22, 2.6, 1.22, 8.85, 11, 0.36, 0.36, 0.28, sandstone);
  return g;
}

// 11. Chittorgarh Fort (Rajasthan)
function buildChittorgarh(): THREE.Group {
  const g = new THREE.Group();
  const plateau = makeMat(0x7c6f59, { roughness: 0.96, texture: 'basalt', normalScale: 0.9 });
  const sand = makeMat(0xcfa06c, { roughness: 0.84, texture: 'carvedStone', normalScale: 0.85 });
  const darkSand = makeMat(0xa2764a, { roughness: 0.88, texture: 'buffSandstone', normalScale: 0.75 });
  const water = makeMat(0x306c80, { roughness: 0.12, metalness: 0.24, texture: 'water' });
  const gold = makeMat(0xe0b240, { roughness: 0.26, metalness: 0.82, texture: 'goldLeaf' });

  const mesa = makeContouredMesa(
    [
      [-7.8, -5.2],
      [7.4, -5.8],
      [8.2, 4.8],
      [-7.6, 5.8],
    ],
    1.62,
    3,
    plateau,
    plateau
  );
  g.add(mesa);

  let y = 1.62;
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const w = THREE.MathUtils.lerp(2.24, 1.18, t);
    addBeveledBox(g, w, 0.78, w, 0.025, i % 2 === 0 ? sand : darkSand, 0, y, 0);
    y += 0.78;
  }
  const ch = makeChhatri(0.76, 0.66, sand, gold);
  ch.position.set(0, y, 0);
  g.add(ch);
  addBox(g, 4.85, 0.18, 3.25, water, 4.2, 1.58, 2.2);
  addBeveledBox(g, 4.45, 2.12, 3.05, 0.03, darkSand, -4.4, 1.62, -1.8);
  return g;
}

// 12. Jaisalmer Fort (Rajasthan)
function buildJaisalmerFort(): THREE.Group {
  const g = new THREE.Group();
  const goldStone = makeMat(0xe2b86a, { roughness: 0.82, texture: 'buffSandstone', normalScale: 0.75 });
  const darkGold = makeMat(0xb88f48, { roughness: 0.88, texture: 'buffSandstone', normalScale: 0.8 });
  const dune = makeMat(0xd5ba84, { roughness: 0.95, texture: 'sand' });

  const trikuta = makeContouredMesa(
    [
      [-8.4, -1.2],
      [-5.2, -6.2],
      [4.4, -6.0],
      [8.4, -1.0],
      [6.4, 5.2],
      [-5.8, 5.4],
    ],
    1.45,
    3,
    darkGold,
    dune
  );
  g.add(trikuta);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    addCyl(g, 1.06, 1.18, 2.62, 14, darkGold, Math.cos(a) * 5.8, 1.45, Math.sin(a) * 4.8);
    addCyl(g, 0.88, 0.96, 2.22, 14, goldStone, Math.cos(a) * 5.1, 3.45, Math.sin(a) * 4.1);
  }
  addBeveledBox(g, 4.65, 2.62, 3.45, 0.03, goldStone, -0.6, 2.45, -0.4);
  addBeveledBox(g, 3.25, 1.92, 2.85, 0.03, darkGold, 2.0, 2.45, 0.8);
  const spire = makeNagaraSpire(1.42, 2.85, goldStone, darkGold);
  spire.position.set(-2.2, 4.25, 1.2);
  g.add(spire);
  return g;
}

// 13. Jantar Mantar, Jaipur (Rajasthan)
function buildJantarMantar(): THREE.Group {
  const g = new THREE.Group();
  const ochre = makeMat(0xd8a068, { roughness: 0.82, texture: 'buffSandstone', normalScale: 0.65 });
  const red = makeMat(0xb9583e, { roughness: 0.84, texture: 'redSandstone', normalScale: 0.65 });
  const marble = makeMat(0xf8f4ec, { roughness: 0.34, texture: 'marble', normalScale: 0.35 });
  const ground = makeMat(0xd2c0a8, { roughness: 0.92, texture: 'sand' });

  addBox(g, 15.8, 0.25, 12.8, ground, 0, 0, 0);
  const shape = new THREE.Shape();
  shape.moveTo(-3.4, 0);
  shape.lineTo(2.4, 0);
  shape.lineTo(2.4, 5.25);
  shape.closePath();
  const gnomon = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 1.0, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }),
    ochre
  );
  gnomon.position.set(0.5, 0.25, -0.5);
  gnomon.castShadow = true;
  g.add(gnomon);
  for (let s = 1; s <= 5; s++) {
    const t = s / 6;
    addBox(g, 0.5, 0.16, 1.08, marble, 0.5 + (-3.4 + 5.8 * t), 0.25 + 5.25 * t, 0);
  }
  [-2.2, 2.2].forEach((qz) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.34, 12, 28, Math.PI), marble);
    arc.rotation.y = Math.PI / 2;
    arc.rotation.z = Math.PI;
    arc.position.set(1.2, 2.86, qz);
    arc.castShadow = true;
    g.add(arc);
  });
  [-2.2, 2.2].forEach((bz) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.22, 10, 28), marble);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-4.3, 0.72, bz);
    g.add(rim);
    addCyl(g, 1.15, 0.92, 0.52, 28, red, -4.3, 0.25, bz);
    addCyl(g, 0.85, 0.85, 0.55, 22, makeMat(0x28211c), -4.3, 0.25, bz);
  });
  const ramX = 4.9, ramZ = 2.6;
  addCyl(g, 0.18, 0.2, 1.92, 12, marble, ramX, 0.25, ramZ);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    addBeveledBox(g, 0.9, 1.68, 0.26, 0.02, ochre, ramX + Math.cos(ang) * 1.15, 0.25, ramZ + Math.sin(ang) * 1.15, -ang);
  }
  return g;
}

// 14. Hawa Mahal (Rajasthan) — Curved Faceted Screen Wall & Semi-Octagonal Jharokhas!
function buildHawaMahal(): THREE.Group {
  const g = new THREE.Group();
  const pink = makeMat(0xd67458, { roughness: 0.8, texture: 'pinkSandstone', normalScale: 0.75 });
  const trim = makeMat(0xf7eee3, { roughness: 0.65, texture: 'limePlaster', normalScale: 0.35 });
  const jali = makeMat(0xcf725a, { roughness: 0.84, texture: 'jaliScreen', normalScale: 0.88 });

  addBox(g, 14.4, 0.26, 7.8, makeMat(0x887c72, { roughness: 0.94, texture: 'sand' }), 0, 0, 0);
  const rows = [
    { cols: 9, w: 11.2, h: 1.54, arcBow: 0.48 },
    { cols: 9, w: 10.7, h: 1.5, arcBow: 0.44 },
    { cols: 7, w: 8.6, h: 1.44, arcBow: 0.36 },
    { cols: 5, w: 6.4, h: 1.38, arcBow: 0.26 },
    { cols: 3, w: 4.1, h: 1.32, arcBow: 0.16 },
  ];
  let y = 0.26;
  rows.forEach((r) => {
    addBeveledBox(g, r.w, r.h, 1.48, 0.02, pink, 0, y, -0.08);
    addCorniceBand(g, r.w + 0.18, 0.14, 1.66, trim, 0, y + r.h - 0.12, -0.08);
    const spacing = r.w / r.cols;
    for (let i = 0; i < r.cols; i++) {
      const t = r.cols === 1 ? 0 : (i / (r.cols - 1)) * 2 - 1;
      const bx = -r.w / 2 + spacing * (i + 0.5);
      // Slight bowing facade curve mimicking Jaipur streetfront silhouette
      const bz = 0.68 + (1 - t * t) * r.arcBow;
      const isOct = i % 2 === 0;
      addJharokhaBay(g, bx, y + 0.16, bz, spacing * 0.78, r.h * 0.76, isOct ? 0.48 : 0.34, isOct ? pink : trim, trim, jali, 0, false, isOct);
    }
    y += r.h;
  });
  addCurvedBanglaRoof(g, 4.5, 1.95, 0.82, pink, 0, y - 0.05, 0.04);
  [-1.2, 0, 1.2].forEach((dx) => {
    const d = makeOnionDome(0.44, 0.78, pink, trim);
    d.position.set(dx, y + 0.2, 0.1);
    g.add(d);
  });
  // Flanking corner miniature dome turrets
  [-5.3, 5.3].forEach((tx) => {
    const ch = makeChhatri(0.42, 0.54, pink, trim);
    ch.position.set(tx, 3.22, 0.3);
    g.add(ch);
  });
  return g;
}

// 15. Dholavira Harappan City (Gujarat)
function buildDholavira(): THREE.Group {
  const g = new THREE.Group();
  const limestone = makeMat(0xd2c2a6, { roughness: 0.88, texture: 'buffSandstone', normalScale: 0.75 });
  const darkLime = makeMat(0xa09076, { roughness: 0.94, texture: 'granite', normalScale: 0.75 });
  const water = makeMat(0x307082, { roughness: 0.14, metalness: 0.22, texture: 'water' });
  const desert = makeMat(0xcbb288, { roughness: 0.96, texture: 'sand' });

  addBox(g, 16.8, 0.3, 14.2, desert, 0, 0, 0);
  addHollowRectEnclosure(g, 6.85, 5.25, 1.82, 0.66, limestone, -3.2, 0.3, -2.0);
  addBox(g, 5.53, 0.32, 3.93, desert, -3.2, 0.3, -2.0);
  addBeveledBox(g, 1.22, 2.22, 1.42, 0.03, darkLime, -4.4, 0.3, 1.1);
  addBeveledBox(g, 1.22, 2.22, 1.42, 0.03, darkLime, -2.0, 0.3, 1.1);
  [
    [3.8, -1.6, 5.4, 4.2],
    [3.8, 3.4, 5.4, 3.6],
  ].forEach(([rx, rz, rw, rd]) => {
    addHollowRectEnclosure(g, rw, rd, 0.68, 0.48, darkLime, rx, 0.3, rz);
    addHollowRectEnclosure(g, rw - 0.96, rd - 0.96, 0.42, 0.42, limestone, rx, 0.3, rz);
    addBox(g, rw - 1.8, 0.2, rd - 1.8, water, rx, 0.3, rz);
  });
  return g;
}

// 16. Sun Temple, Modhera (Gujarat)
function buildModhera(): THREE.Group {
  const g = new THREE.Group();
  const gold = makeMat(0xd6aa70, { roughness: 0.82, texture: 'carvedStone', normalScale: 0.88 });
  const darkGold = makeMat(0xa57e4c, { roughness: 0.88, texture: 'buffSandstone', normalScale: 0.78 });
  const water = makeMat(0x2a6a7a, { roughness: 0.14, metalness: 0.24, texture: 'water' });

  addBox(g, 16.8, 0.25, 11.2, makeMat(0x7d705c, { texture: 'sand' }), 0, 0, 0);
  addHollowRectEnclosure(g, 6.05, 6.45, 0.64, 0.56, darkGold, 4.6, 0.25, 0);
  addHollowRectEnclosure(g, 4.93, 5.33, 0.38, 0.46, gold, 4.6, 0.25, 0);
  addBox(g, 4.02, 0.18, 4.42, water, 4.6, 0.25, 0);
  [-1.1, 1.1].forEach((tz) => addClusteredPillar(g, 3.12, 0.16, gold, darkGold, 1.55, 0.25, tz));
  addCorniceBand(g, 0.5, 0.38, 2.88, darkGold, 1.55, 3.37, 0);
  addMouldedPlinth(g, 3.3, 0.74, 3.3, darkGold, gold, -0.8, 0.25, 0);
  [-1.1, 0, 1.1].forEach((px) => {
    [-1.1, 1.1].forEach((pz) => addClusteredPillar(g, 1.88, 0.1, gold, darkGold, -0.8 + px, 0.99, pz));
  });
  addHipRoof(g, 3.55, 1.48, 3.55, gold, -0.8, 2.87, 0);
  addBeveledBox(g, 3.65, 2.38, 3.65, 0.04, gold, -4.8, 0.25, 0);
  addBeveledBox(g, 2.85, 0.86, 2.85, 0.03, darkGold, -4.8, 2.63, 0);
  return g;
}

// 17. Pattadakal Monuments (Karnataka)
function buildPattadakal(): THREE.Group {
  const g = new THREE.Group();
  const sand = makeMat(0xcc9c6d, { roughness: 0.84, texture: 'carvedStone', normalScale: 0.88 });
  const darkSand = makeMat(0x9e7248, { roughness: 0.88, texture: 'buffSandstone', normalScale: 0.75 });
  const lawn = makeMat(0x526b42, { roughness: 0.95, texture: 'grass' });

  addBox(g, 15.8, 0.26, 11.2, lawn, 0, 0, 0);
  addMouldedPlinth(g, 4.5, 2.22, 5.5, sand, darkSand, -3.4, 0.26, 0);
  const drav = makeDravidianVimana(3.45, 4, 0.65, sand, darkSand);
  drav.position.set(-3.4, 2.48, -0.9);
  g.add(drav);
  addMouldedPlinth(g, 3.9, 1.98, 4.7, darkSand, sand, 3.4, 0.26, 0);
  const nag = makeNagaraSpire(2.85, 4.65, sand, darkSand);
  nag.position.set(3.4, 2.24, -0.7);
  g.add(nag);
  return g;
}

// 18. Hoysaleswara Temple, Halebidu (Karnataka) — True Stellate Extrusion!
function buildHoysaleswara(): THREE.Group {
  const g = new THREE.Group();
  const soap = makeMat(0x635d56, { roughness: 0.62, metalness: 0.14, texture: 'ashlarDark', normalScale: 0.78 });
  const lightSoap = makeMat(0x8e867e, { roughness: 0.72, texture: 'carvedStone', normalScale: 0.92 });
  const lawn = makeMat(0x4b6c40, { roughness: 0.95, texture: 'grass' });

  addBox(g, 15.2, 0.24, 14.2, lawn, 0, 0, 0);
  const makeStar = (rOut: number, rIn: number, h: number, mat: THREE.Material, y: number, z: number) => {
    const s = new THREE.Shape();
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const r = i % 2 === 0 ? rOut : rIn;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 });
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(0, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  };
  [-2.65, 2.65].forEach((cz) => {
    makeStar(3.75, 3.0, 0.86, soap, 0.24, cz);
    makeStar(2.55, 1.95, 2.32, lightSoap, 1.1, cz);
    makeStar(2.68, 2.1, 0.26, soap, 3.42, cz);
  });
  addBeveledBox(g, 3.65, 2.12, 3.25, 0.03, soap, 0, 1.1, 0);
  [-2.65, 2.65].forEach((cz) => {
    addBeveledBox(g, 1.92, 1.66, 1.92, 0.03, lightSoap, 4.6, 0.24, cz);
    addCorniceBand(g, 2.12, 0.24, 2.12, soap, 4.6, 1.9, cz);
  });
  return g;
}

// 19. Mysore Palace (Karnataka) — Open Cusped Durbar Arches & Gilded/Pink Domes
function buildMysorePalace(): THREE.Group {
  const g = new THREE.Group();
  const granite = makeMat(0xded5c6, { roughness: 0.66, texture: 'limePlaster', normalScale: 0.4 });
  const pinkDome = makeMat(0xc45054, { roughness: 0.36, metalness: 0.08, texture: 'marble' });
  const gold = makeMat(0xe6ba46, { roughness: 0.2, metalness: 0.88, texture: 'goldLeaf' });
  const lawn = makeMat(0x4b6e41, { roughness: 0.95, texture: 'grass' });
  const archDark = makeMat(0x281f1a, { roughness: 1.0 });

  addBox(g, 16.8, 0.24, 12.2, lawn, 0, 0, 0);
  addBox(g, 12.8, 3.6, 4.8, archDark, 0, 0.24, 0);
  addArcadeRow(g, 9, 1.44, 1.85, 0.32, 0.94, 1.44, granite, 0, 0.24, 2.55, 0, 'cusped');
  addArcadeRow(g, 9, 1.44, 1.75, 0.32, 0.9, 1.34, granite, 0, 2.09, 2.55, 0, 'cusped');
  addCorniceBand(g, 13.0, 0.26, 5.1, granite, 0, 3.74, 0);
  addBeveledBox(g, 13.0, 3.6, 0.42, 0.03, granite, 0, 0.24, -2.42);
  addBeveledBox(g, 5.45, 1.82, 5.65, 0.04, granite, 0, 3.84, 0);

  addCyl(g, 1.12, 1.16, 2.45, 8, granite, 0, 5.66, 0);
  const centralDome = makeRibbedDome(1.1, 1.82, 16, gold, gold, true);
  centralDome.position.set(0, 8.11, 0);
  g.add(centralDome);

  [-5.8, -2.6, 2.6, 5.8].forEach((dx, i) => {
    const isOuter = i === 0 || i === 3;
    addCyl(g, 0.72, 0.76, 1.12, 12, granite, dx, isOuter ? 3.84 : 5.66, 0);
    const pd = makeOnionDome(0.76, 1.24, pinkDome, gold);
    pd.position.set(dx, isOuter ? 4.96 : 6.78, 0);
    g.add(pd);
  });
  return g;
}

// 20. Shore Temple, Mamallapuram (Tamil Nadu)
function buildShoreTemple(): THREE.Group {
  const g = new THREE.Group();
  const sea = makeMat(0x236f86, { roughness: 0.1, metalness: 0.28, texture: 'water' });
  const granite = makeMat(0xbeaa94, { roughness: 0.88, texture: 'granite', normalScale: 0.8 });
  const darkGranite = makeMat(0x8c7a64, { roughness: 0.92, texture: 'ashlarDark', normalScale: 0.82 });

  addBox(g, 15.8, 0.2, 13.2, sea, 0, 0, 0);
  addMouldedPlinth(g, 11.6, 0.76, 8.8, darkGranite, granite, 0, 0.2, 0);
  addBeveledBox(g, 3.65, 2.02, 3.65, 0.04, granite, 2.0, 0.96, 0);
  const v1 = makeDravidianVimana(2.85, 5, 0.62, granite, darkGranite);
  v1.position.set(2.0, 2.98, 0);
  g.add(v1);
  addBeveledBox(g, 2.65, 1.52, 2.65, 0.03, granite, -2.2, 0.96, 0);
  const v2 = makeDravidianVimana(2.02, 4, 0.5, granite, darkGranite);
  v2.position.set(-2.2, 2.48, 0);
  g.add(v2);
  addBeveledBox(g, 10.6, 0.86, 0.3, 0.02, darkGranite, 0, 0.96, 3.8);
  addBeveledBox(g, 10.6, 0.86, 0.3, 0.02, darkGranite, 0, 0.96, -3.8);
  return g;
}

// 21. Meenakshi Amman Temple (Tamil Nadu)
function buildMeenakshi(): THREE.Group {
  const g = new THREE.Group();
  const base = makeMat(0x827566, { roughness: 0.92, texture: 'granite', normalScale: 0.8 });
  const pink = makeMat(0xcc585c, { roughness: 0.74, texture: 'carvedStone', normalScale: 0.82 });
  const teal = makeMat(0x368682, { roughness: 0.74, texture: 'blueTile' });
  const gold = makeMat(0xe6b842, { roughness: 0.24, metalness: 0.86, texture: 'goldLeaf' });
  const water = makeMat(0x306e7e, { roughness: 0.12, metalness: 0.24, texture: 'water' });

  addBox(g, 15.8, 0.25, 15.8, makeMat(0xa59482, { texture: 'sand' }), 0, 0, 0);
  addBeveledBox(g, 14.0, 1.22, 0.42, 0.03, base, 0, 0.25, 6.8);
  addBeveledBox(g, 14.0, 1.22, 0.42, 0.03, base, 0, 0.25, -6.8);
  addBeveledBox(g, 0.42, 1.22, 14.0, 0.03, base, -6.8, 0.25, 0);
  addBeveledBox(g, 0.42, 1.22, 14.0, 0.03, base, 6.8, 0.25, 0);
  [
    [0, 6.8, 0],
    [0, -6.8, Math.PI],
    [-6.8, 0, Math.PI / 2],
    [6.8, 0, -Math.PI / 2],
  ].forEach(([gx, gz, ry]) => {
    const gp = makeGopuram(3.65, 1.88, 6.65, 7, base, pink, teal);
    gp.position.set(gx, 0.25, gz);
    gp.rotation.y = ry;
    g.add(gp);
  });
  [-1.8, 1.6].forEach((vz) => {
    const gv = makeDravidianVimana(1.68, 3, 0.56, gold, pink, gold);
    gv.position.set(-2.1, 0.25, vz);
    g.add(gv);
  });
  addBox(g, 4.25, 0.18, 3.65, water, 2.5, 0.26, 0);
  return g;
}

// 22. Golconda Fort (Telangana) — Contoured Granite Hill Fort!
function buildGolconda(): THREE.Group {
  const g = new THREE.Group();
  const granite = makeMat(0x82796e, { roughness: 0.92, texture: 'granite', normalScale: 0.85 });
  const darkGranite = makeMat(0x565048, { roughness: 0.96, texture: 'basalt', normalScale: 0.92 });

  const hill = makeContouredMesa(
    [
      [-8.8, -1.8],
      [-5.6, -7.2],
      [4.2, -7.4],
      [8.6, -2.4],
      [8.2, 4.8],
      [1.8, 7.6],
      [-6.8, 5.4],
    ],
    4.5,
    6,
    darkGranite,
    granite
  );
  g.add(hill);

  const outer: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    outer.push([Math.cos(a) * 7.6, Math.sin(a) * 7.6]);
  }
  addFortPerimeterRing(g, outer, 1.12, 1.42, 0.56, granite, darkGranite, 0.72, true);
  addBeveledBox(g, 3.45, 1.88, 2.65, 0.03, makeMat(0xd2c2aa, { texture: 'limePlaster' }), 0, 4.5, 0);
  addCorniceBand(g, 3.65, 0.24, 2.85, darkGranite, 0, 6.38, 0);
  return g;
}

// 23. Charminar (Telangana) — Open 4-Way Crossing with Cusped Gallery & Minarets
function buildCharminar(): THREE.Group {
  const g = new THREE.Group();
  const cream = makeMat(0xf2e9dc, { roughness: 0.72, texture: 'limePlaster', normalScale: 0.42 });
  const trim = makeMat(0xcbbba4, { roughness: 0.82, texture: 'buffSandstone', normalScale: 0.65 });
  const gold = makeMat(0xe0b240, { roughness: 0.24, metalness: 0.85, texture: 'goldLeaf' });

  addBox(g, 13.4, 0.26, 13.4, makeMat(0x888078, { roughness: 0.94, texture: 'sand' }), 0, 0, 0);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    const wall = makePointedArchPanel(5.4, 4.2, 0.72, 2.65, 3.35, cream, 'mughal');
    wall.position.set(Math.sin(ang) * 2.48, 0.26, Math.cos(ang) * 2.48);
    wall.rotation.y = ang;
    g.add(wall);
    addArcadeRow(g, 5, 1.05, 1.15, 0.34, 0.62, 0.86, cream, Math.sin(ang) * 2.52, 4.46, Math.cos(ang) * 2.52, ang, 'cusped');
  }
  addCorniceBand(g, 5.65, 0.28, 5.65, trim, 0, 4.2, 0);
  addCorniceBand(g, 5.85, 0.24, 5.85, cream, 0, 5.6, 0);

  [
    [-2.78, -2.78],
    [2.78, -2.78],
    [-2.78, 2.78],
    [2.78, 2.78],
  ].forEach(([mx, mz]) => {
    addCyl(g, 0.56, 0.78, 8.25, 24, cream, mx, 0.26, mz);
    [3.85, 5.65, 7.25].forEach((ry) => addCyl(g, 0.86, 0.72, 0.26, 24, trim, mx, ry, mz));
    const d = makeOnionDome(0.68, 1.2, cream, gold);
    d.position.set(mx, 8.51, mz);
    g.add(d);
  });
  return g;
}

// 24. Nalanda Mahavihara (Bihar)
function buildNalanda(): THREE.Group {
  const g = new THREE.Group();
  const brick = makeMat(0xaa5138, { roughness: 0.9, texture: 'brick', normalScale: 0.82 });
  const darkBrick = makeMat(0x7c3624, { roughness: 0.94, texture: 'brick', normalScale: 0.85 });
  const lawn = makeMat(0x4b6e40, { roughness: 0.95, texture: 'grass' });

  addBox(g, 16.2, 0.24, 14.2, lawn, 0, 0, 0);
  addMouldedPlinth(g, 5.85, 1.42, 5.85, darkBrick, brick, -3.8, 0.24, -1.0);
  addMouldedPlinth(g, 4.45, 1.38, 4.45, brick, darkBrick, -3.8, 1.66, -1.0);
  addBeveledBox(g, 3.05, 1.32, 3.05, 0.03, darkBrick, -3.8, 3.04, -1.0);
  [
    [-6.1, -3.3],
    [-1.5, -3.3],
    [-6.1, 1.3],
    [-1.5, 1.3],
  ].forEach(([tx, tz]) => addCyl(g, 0.52, 0.56, 1.52, 14, brick, tx, 0.24, tz));
  [-3.2, 1.8].forEach((vz) => {
    addHollowRectEnclosure(g, 4.05, 4.05, 1.28, 0.65, brick, 3.4, 0.24, vz);
    addBox(g, 2.75, 0.16, 2.75, lawn, 3.4, 0.24, vz);
  });
  return g;
}

// 25. Jagannath Temple, Puri (Odisha)
function buildJagannathPuri(): THREE.Group {
  const g = new THREE.Group();
  const white = makeMat(0xf4eee4, { roughness: 0.7, texture: 'limePlaster', normalScale: 0.4 });
  const cream = makeMat(0xdcd0bc, { roughness: 0.78, texture: 'buffSandstone', normalScale: 0.65 });
  const chakra = makeMat(0x5a6875, { roughness: 0.3, metalness: 0.85 });

  addBox(g, 16.2, 0.26, 12.2, makeMat(0xb6a48e, { texture: 'sand' }), 0, 0, 0);
  addBeveledBox(g, 15.2, 1.62, 0.45, 0.03, cream, 0, 0.26, 5.5);
  addBeveledBox(g, 15.2, 1.62, 0.45, 0.03, cream, 0, 0.26, -5.5);
  addBeveledBox(g, 2.45, 1.92, 2.65, 0.03, cream, 4.4, 0.26, 0);
  addHipRoof(g, 2.75, 1.42, 2.95, white, 4.4, 2.18, 0);
  addBeveledBox(g, 2.85, 2.22, 3.25, 0.03, white, 1.6, 0.26, 0);
  addHipRoof(g, 3.2, 1.92, 3.55, cream, 1.6, 2.48, 0);
  addMouldedPlinth(g, 3.9, 3.12, 3.9, white, cream, -2.4, 0.26, 0);
  const spire = makeNagaraSpire(3.65, 6.28, white, cream, chakra);
  spire.position.set(-2.4, 3.38, 0);
  g.add(spire);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 10, 20), chakra);
  wheel.position.set(-2.4, 10.02, 0);
  g.add(wheel);
  return g;
}

// 26. Moidams of Charaideo (Assam)
function buildMoidams(): THREE.Group {
  const g = new THREE.Group();
  const grass = makeMat(0x4b703d, { roughness: 0.95, texture: 'grass' });
  const darkGrass = makeMat(0x3a5a2f, { roughness: 0.96, texture: 'grass' });
  const brick = makeMat(0xaa5138, { roughness: 0.9, texture: 'brick' });

  addBox(g, 16.2, 0.24, 14.2, makeMat(0x5d7d47, { roughness: 0.96, texture: 'grass' }), 0, 0, 0);
  [
    [0, -1.6, 3.25, 2.62],
    [-4.6, 2.0, 2.12, 1.72],
    [4.6, 2.0, 2.22, 1.82],
  ].forEach(([mx, mz, r, h], idx) => {
    const mound = makeHemisphere(r, h, idx === 0 ? grass : darkGrass, 36);
    mound.position.set(mx, 0.24, mz);
    g.add(mound);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addBeveledBox(g, r * 0.86, 0.46, 0.24, 0.02, brick, mx + Math.cos(a) * (r + 0.35), 0.24, mz + Math.sin(a) * (r + 0.35), -a + Math.PI / 2);
    }
    addBeveledBox(g, 0.46, 0.46, 0.46, 0.02, brick, mx, 0.24 + h - 0.1, mz);
  });
  return g;
}

// 27. Kamakhya Temple (Assam)
function buildKamakhya(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat(0xa5907a, { roughness: 0.88, texture: 'granite', normalScale: 0.78 });
  const white = makeMat(0xf4eee2, { roughness: 0.68, texture: 'limePlaster', normalScale: 0.38 });
  const red = makeMat(0xbe4234, { roughness: 0.8 });
  const gold = makeMat(0xe2b440, { roughness: 0.24, metalness: 0.86, texture: 'goldLeaf' });

  addBox(g, 14.2, 0.3, 12.2, makeMat(0x526e42, { texture: 'grass' }), 0, 0, 0);
  addMouldedPlinth(g, 8.7, 1.38, 5.3, stone, white, 0, 0.3, 0);
  addBeveledBox(g, 1.82, 0.92, 2.25, 0.03, stone, 4.9, 0.3, 0);
  [2.6, 0.2].forEach((mx, i) => {
    addBeveledBox(g, 2.22, 1.58, 2.62, 0.03, white, mx, 1.68, 0);
    const md = makeHemisphere(0.96, 1.18 - i * 0.15, white, 28);
    md.position.set(mx, 3.26, 0);
    g.add(md);
    addCyl(g, 0.03, 0.1, 0.5, 8, gold, mx, 4.38 - i * 0.15, 0);
  });
  addBeveledBox(g, 3.45, 2.12, 3.45, 0.04, white, -2.5, 1.68, 0);
  addCorniceBand(g, 3.62, 0.28, 3.62, red, -2.5, 3.55, 0);
  const beehive = makeRibbedDome(1.6, 3.25, 12, white, red, false);
  beehive.position.set(-2.5, 3.82, 0);
  g.add(beehive);
  addCyl(g, 0.04, 0.24, 1.08, 8, gold, -2.5, 7.02, 0);
  return g;
}

// 28. Victoria Memorial (West Bengal) — Pedimented Portico, Arched Bays & Ribbed Dome
function buildVictoriaMemorial(): THREE.Group {
  const g = new THREE.Group();
  const marble = makeMat(0xf8f5ef, { roughness: 0.34, texture: 'marble', normalScale: 0.38 });
  const trim = makeMat(0xe0dad0, { roughness: 0.46, texture: 'marble', normalScale: 0.42 });
  const water = makeMat(0x326e82, { roughness: 0.08, metalness: 0.3, texture: 'water' });
  const lawn = makeMat(0x4b7040, { roughness: 0.95, texture: 'grass' });
  const bronze = makeMat(0x6e5d40, { roughness: 0.28, metalness: 0.85 });
  const dark = makeMat(0x28221e, { roughness: 1.0 });

  addBox(g, 16.8, 0.22, 16.2, lawn, 0, 0, 0);
  addBox(g, 2.9, 0.09, 4.5, water, 0, 0.22, 5.25);
  [-1.85, 1.85].forEach((cx) => addCypressTree(g, cx, 0.22, 5.2, 0.72));
  addMouldedPlinth(g, 11.6, 0.86, 7.8, trim, marble, 0, 0.22, -0.6);
  addBeveledBox(g, 10.65, 2.82, 6.25, 0.04, marble, 0, 1.08, -0.6);
  // Classical arched bays along south facade
  [-3.8, -2.3, 2.3, 3.8].forEach((wx) => {
    addWindowBay(g, 0.92, 1.65, 0.2, trim, dark, 'round', 1, wx, 1.55, 2.52);
  });
  // Central pedimented entrance portico with columns
  [-1.1, -0.35, 0.35, 1.1].forEach((px) => addClusteredPillar(g, 2.7, 0.1, marble, trim, px, 1.08, 2.95));
  addGableRoof(g, 3.05, 0.92, 0.78, marble, 0, 3.78, 2.95, 'z');
  addCorniceBand(g, 10.85, 0.24, 6.45, trim, 0, 3.76, -0.6);

  addCyl(g, 1.92, 2.02, 2.22, 28, marble, 0, 3.9, -0.6);
  const dome = makeRibbedDome(2.02, 2.72, 20, marble, trim, false);
  dome.position.set(0, 6.12, -0.6);
  g.add(dome);
  addCyl(g, 0.04, 0.16, 1.25, 10, bronze, 0, 8.82, -0.6);
  [
    [-4.3, -3.1],
    [4.3, -3.1],
    [-4.3, 1.9],
    [4.3, 1.9],
  ].forEach(([cx, cz]) => {
    const ch = makeChhatri(0.76, 0.84, marble, trim);
    ch.position.set(cx, 3.9, cz);
    g.add(ch);
  });
  return g;
}

// 29. Santiniketan (West Bengal)
function buildSantiniketan(): THREE.Group {
  const g = new THREE.Group();
  const cream = makeMat(0xf0e6d4, { roughness: 0.76, texture: 'limePlaster', normalScale: 0.38 });
  const terracotta = makeMat(0xbe603f, { roughness: 0.84, texture: 'terracottaTile', normalScale: 0.82 });
  const glass = makeMat(0x7aa4b8, { roughness: 0.14, metalness: 0.32, transparent: true, opacity: 0.8, texture: 'stainedGlass' });
  const lawn = makeMat(0x526e41, { roughness: 0.95, texture: 'grass' });

  addBox(g, 15.8, 0.24, 13.2, lawn, 0, 0, 0);
  addMouldedPlinth(g, 5.45, 0.56, 3.85, terracotta, cream, -2.6, 0.24, -1.2);
  addBox(g, 4.85, 2.22, 3.25, glass, -2.6, 0.8, -1.2);
  addHipRoof(g, 5.55, 1.38, 3.95, terracotta, -2.6, 3.02, -1.2);
  addBeveledBox(g, 4.65, 2.12, 3.25, 0.03, cream, 3.4, 0.24, 1.6);
  addCorniceBand(g, 5.05, 0.24, 3.65, terracotta, 3.4, 2.36, 1.6);
  addCedarTree(g, -5.8, 0.24, 3.4, 0.95);
  addCedarTree(g, 5.4, 0.24, -3.2, 0.9);
  addCedarTree(g, 0.6, 0.24, -4.0, 0.82);
  return g;
}

// 30. Sri Harmandir Sahib / Golden Temple (Punjab)
function buildHarmandirSahib(): THREE.Group {
  const g = new THREE.Group();
  const marble = makeMat(0xf8f4ec, { roughness: 0.34, texture: 'marble', normalScale: 0.36 });
  const gold = makeMat(0xebb93c, { roughness: 0.16, metalness: 0.92, texture: 'goldLeaf' });
  const water = makeMat(0x266d82, { roughness: 0.08, metalness: 0.32, texture: 'water' });

  addBeveledBox(g, 15.8, 0.26, 15.8, 0.03, marble, 0, 0, 0);
  addBox(g, 11.45, 0.29, 11.45, water, 0, 0.02, 0);
  addBeveledBox(g, 1.48, 0.26, 5.65, 0.02, marble, 0, 0.18, 3.8);
  const darshani = makePointedArchPanel(3.25, 2.85, 1.5, 1.38, 2.05, marble, 'cusped');
  darshani.position.set(0, 0.26, 6.9);
  g.add(darshani);
  addBeveledBox(g, 3.85, 1.48, 3.85, 0.03, marble, 0, 0.3, -0.4);
  addBeveledBox(g, 3.85, 1.58, 3.85, 0.03, gold, 0, 1.78, -0.4);
  const dome = makeRibbedDome(1.26, 1.72, 18, gold, gold, true);
  dome.position.set(0, 3.36, -0.4);
  g.add(dome);
  [
    [-1.42, -1.82],
    [1.42, -1.82],
    [-1.42, 1.02],
    [1.42, 1.02],
  ].forEach(([cx, cz]) => {
    const ch = makeChhatri(0.38, 0.46, gold, gold);
    ch.position.set(cx, 3.36, cz);
    g.add(ch);
  });
  return g;
}

// 31. Se Cathedral (Goa)
function buildSeCathedral(): THREE.Group {
  const g = new THREE.Group();
  const white = makeMat(0xf5f0e7, { roughness: 0.68, texture: 'limePlaster', normalScale: 0.38 });
  const tile = makeMat(0xa54e30, { roughness: 0.82, texture: 'terracottaTile', normalScale: 0.85 });
  const trim = makeMat(0xcfbca5, { roughness: 0.8, texture: 'buffSandstone', normalScale: 0.65 });
  const darkOpen = makeMat(0x211813, { roughness: 1 });
  const bellBronze = makeMat(0xc49848, { roughness: 0.28, metalness: 0.84 });

  addBox(g, 15.2, 0.24, 17.8, makeMat(0x5a7345, { texture: 'grass' }), 0, 0, 0);
  addBeveledBox(g, 8.85, 4.65, 12.25, 0.04, white, 0, 0.24, -1.0);
  addGableRoof(g, 9.25, 1.98, 12.45, tile, 0, 4.89, -1.0, 'z');
  addCorniceBand(g, 9.0, 0.3, 0.68, trim, 0, 4.66, 5.05);
  [-4.0, -1.4, 1.4, 4.0].forEach((px) => addBeveledBox(g, 0.36, 4.65, 0.42, 0.02, trim, px, 0.24, 5.18));
  addRoseWindow(g, 0.64, trim, darkOpen, 8, 0, 5.6, 5.14);
  addBox(g, 0.14, 0.96, 0.14, trim, 0, 6.78, 5.08);
  addBox(g, 0.56, 0.14, 0.14, trim, 0, 7.34, 5.08);
  // Southern Golden Bell Tower
  addBeveledBox(g, 2.85, 7.65, 2.85, 0.04, white, -3.5, 0.24, 4.2);
  addCorniceBand(g, 3.08, 0.26, 3.08, trim, -3.5, 7.65, 4.2);
  addCorniceBand(g, 3.08, 0.22, 3.08, trim, -3.5, 4.85, 4.2);
  addBox(g, 1.16, 1.56, 2.92, darkOpen, -3.5, 5.5, 4.2);
  addCone(g, 0.38, 0.6, 12, bellBronze, -3.5, 5.78, 4.2);
  [-4.7, -2.3].forEach((fx) => {
    [3.0, 5.4].forEach((fz) => addCone(g, 0.18, 0.66, 8, trim, fx, 7.91, fz));
  });
  [-2.0, 0, 2.0].forEach((px) => addWindowBay(g, 1.05, 2.05, 0.24, trim, darkOpen, 'round', 0, px, 0.24, 5.14));
  return g;
}

// 32. Bekal Fort (Kerala) — Contoured Arabian Sea Headland!
function buildBekalFort(): THREE.Group {
  const g = new THREE.Group();
  const sea = makeMat(0x216880, { roughness: 0.1, metalness: 0.28, texture: 'water' });
  const laterite = makeMat(0x944230, { roughness: 0.92, texture: 'laterite', normalScale: 0.92 });
  const darkLat = makeMat(0x682c20, { roughness: 0.95, texture: 'laterite', normalScale: 0.92 });
  const grass = makeMat(0x4b723f, { roughness: 0.95, texture: 'grass' });

  addBox(g, 16.8, 0.22, 14.8, sea, 0, 0, 0);
  const prom = makeContouredMesa(
    [
      [-6.8, -2.8],
      [-0.8, -6.6],
      [6.4, -3.2],
      [6.2, 3.8],
      [0.4, 6.2],
      [-6.2, 3.8],
    ],
    0.85,
    2,
    darkLat,
    grass
  );
  prom.position.y = 0.22;
  g.add(prom);

  addFortPerimeterRing(
    g,
    [
      [-5.2, -3.2],
      [0, -5.2],
      [5.2, -2.4],
      [5.0, 2.8],
      [0, 5.0],
      [-4.8, 3.0],
    ],
    1.07,
    1.92,
    0.72,
    laterite,
    darkLat,
    0.88,
    true
  );
  addCyl(g, 1.46, 1.66, 4.65, 28, laterite, 1.6, 1.07, 0.4);
  addCyl(g, 1.66, 1.66, 0.28, 28, darkLat, 1.6, 5.47, 0.4);
  addPalmTree(g, -3.2, 1.07, 1.4, 2.45);
  addPalmTree(g, -2.0, 1.07, -2.2, 2.75);
  return g;
}

// 33. Hidimba Devi Temple (Himachal Pradesh)
function buildHidimbaDevi(): THREE.Group {
  const g = new THREE.Group();
  const stone = makeMat(0x887f74, { roughness: 0.9, texture: 'granite', normalScale: 0.78 });
  const timber = makeMat(0x5a3a24, { roughness: 0.86, texture: 'timber', normalScale: 0.78 });
  const shingle = makeMat(0x3a2c22, { roughness: 0.92, texture: 'slateRoof', normalScale: 0.82 });
  const brass = makeMat(0x8a6d3f, { roughness: 0.34, metalness: 0.72, texture: 'goldLeaf' });

  addBox(g, 14.2, 0.28, 14.2, makeMat(0x3d5532, { roughness: 0.96, texture: 'grass' }), 0, 0, 0);
  addMouldedPlinth(g, 4.7, 1.18, 4.7, stone, timber, 0, 0.28, 0);
  addBeveledBox(g, 3.85, 2.38, 3.85, 0.04, timber, 0, 1.46, 0);
  addWindowBay(g, 1.24, 1.72, 0.22, timber, makeMat(0x1f140e), 'rect', 0, 0, 1.46, 1.94);
  let y = 3.6;
  [5.5, 4.1, 2.7].forEach((rw) => {
    addHipRoof(g, rw, 1.44, rw, shingle, 0, y, 0);
    y += 1.26;
  });
  addCone(g, 1.14, 1.88, 18, brass, 0, y, 0);
  addCedarTree(g, -4.8, 0.28, -2.6, 1.22);
  addCedarTree(g, 4.8, 0.28, -2.4, 1.16);
  addCedarTree(g, -4.2, 0.28, 3.2, 0.96);
  addCedarTree(g, 4.4, 0.28, 2.8, 1.02);
  return g;
}

// 34. Hemis Monastery (Ladakh) — Contoured Gorge Cliff!
function buildHemis(): THREE.Group {
  const g = new THREE.Group();
  const cliff = makeMat(0x907c64, { roughness: 0.96, texture: 'basalt', normalScale: 0.95 });
  const white = makeMat(0xf4ede2, { roughness: 0.8, texture: 'limePlaster', normalScale: 0.38 });
  const crimson = makeMat(0x882620, { roughness: 0.84, texture: 'redSandstone' });
  const gold = makeMat(0xe2b240, { roughness: 0.24, metalness: 0.86, texture: 'goldLeaf' });
  const timber = makeMat(0x3b2a20, { roughness: 0.9, texture: 'timber' });

  const shelf = makeContouredMesa(
    [
      [-7.6, 5.8],
      [-7.2, -6.2],
      [7.4, -6.0],
      [7.8, 5.6],
    ],
    1.1,
    2,
    cliff,
    cliff
  );
  g.add(shelf);
  const backWall = makeContouredMesa(
    [
      [-7.4, -2.6],
      [-7.0, -6.2],
      [7.2, -6.0],
      [7.6, -2.4],
    ],
    4.8,
    5,
    cliff,
    cliff
  );
  backWall.position.y = 1.1;
  g.add(backWall);

  addBeveledBox(g, 8.65, 3.65, 3.45, 0.03, white, 0, 1.1, -1.6);
  addCorniceBand(g, 8.9, 0.44, 3.68, crimson, 0, 4.44, -1.6);
  for (let wx = -3.4; wx <= 3.4; wx += 1.12) {
    addWindowBay(g, 0.48, 0.54, 0.16, timber, makeMat(0x1f1610), 'rect', 1, wx, 2.38, 0.14);
    addWindowBay(g, 0.48, 0.54, 0.16, timber, makeMat(0x1f1610), 'rect', 1, wx, 3.48, 0.14);
  }
  addBeveledBox(g, 2.45, 2.42, 5.25, 0.03, white, -3.4, 1.1, 2.0);
  addCorniceBand(g, 2.58, 0.3, 5.38, crimson, -3.4, 3.38, 2.0);
  addBeveledBox(g, 2.45, 2.42, 5.25, 0.03, white, 3.4, 1.1, 2.0);
  addCorniceBand(g, 2.58, 0.3, 5.38, crimson, 3.4, 3.38, 2.0);
  [-1.6, 1.6].forEach((cx) => {
    const ch = makeChorten(0.54, white, gold);
    ch.position.set(cx, 1.1, 4.2);
    g.add(ch);
  });
  addCyl(g, 0.14, 0.22, 1.02, 8, gold, 0, 4.88, -1.6);
  [-1.6, 1.6].forEach((fx) => addCyl(g, 0.08, 0.12, 0.72, 8, gold, fx, 4.88, -1.6));
  addCyl(g, 0.05, 0.07, 4.65, 8, makeMat(0x6e4a2d, { texture: 'timber' }), 0, 1.1, 2.6);
  return g;
}

// 35. Pari Mahal (Jammu & Kashmir)
function buildPariMahal(): THREE.Group {
  const g = new THREE.Group();
  const hill = makeMat(0x526b42, { roughness: 0.95, texture: 'grass' });
  const stone = makeMat(0xa5927c, { roughness: 0.88, texture: 'granite', normalScale: 0.75 });
  const water = makeMat(0x2f7084, { roughness: 0.1, metalness: 0.28, texture: 'water' });
  const white = makeMat(0xf0e7da, { roughness: 0.7, texture: 'limePlaster' });

  for (let i = 0; i < 6; i++) {
    const zPos = -4.8 + i * 2.0;
    const h = 4.6 - i * 0.72;
    addBeveledBox(g, 11.45, h, 2.22, 0.03, hill, 0, 0, zPos);
    addArcadeRow(g, 5, 2.2, 0.72, 0.42, 0.95, 0.55, stone, 0, h, zPos + 0.9, 0, 'mughal');
  }
  addBeveledBox(g, 3.25, 1.82, 2.25, 0.03, stone, 0, 4.6, -4.8);
  const d = makeOnionDome(0.88, 1.18, white);
  d.position.set(0, 6.42, -4.8);
  g.add(d);
  addBox(g, 11.7, 0.18, 2.45, water, 0, 0.05, 7.2);
  addCypressTree(g, -4.6, 4.6, -4.8, 0.65);
  addCypressTree(g, 4.6, 4.6, -4.8, 0.65);
  return g;
}

// 36. Bhoramdeo Temple (Chhattisgarh)
function buildBhoramdeo(): THREE.Group {
  const g = new THREE.Group();
  const sand = makeMat(0xc49464, { roughness: 0.84, texture: 'carvedStone', normalScale: 0.88 });
  const darkSand = makeMat(0x946b42, { roughness: 0.9, texture: 'buffSandstone', normalScale: 0.78 });
  const lawn = makeMat(0x4e6c41, { roughness: 0.95, texture: 'grass' });

  addBox(g, 13.2, 0.24, 13.2, lawn, 0, 0, 0);
  addMouldedPlinth(g, 6.5, 1.08, 8.3, darkSand, sand, 0, 0.24, 0);
  addBeveledBox(g, 3.65, 2.12, 3.45, 0.03, sand, 0, 1.32, 1.4);
  addHipRoof(g, 4.02, 1.7, 3.78, darkSand, 0, 3.44, 1.4);
  addBeveledBox(g, 3.65, 2.48, 3.65, 0.04, sand, 0, 1.32, -2.0);
  const spire = makeNagaraSpire(3.38, 5.28, sand, darkSand);
  spire.position.set(0, 3.8, -2.0);
  g.add(spire);
  return g;
}

export const EXPANDED_36_BUILDERS = {
  'elephanta-caves': buildElephanta,
  'csmt-mumbai': buildCSMT,
  'bhimbetka-rock-shelters': buildBhimbetka,
  'gwalior-fort': buildGwaliorFort,
  'agra-fort': buildAgraFort,
  'fatehpur-sikri': buildFatehpurSikri,
  'sarnath-dhamek-stupa': buildDhamekStupa,
  'humayuns-tomb': buildHumayunsTomb,
  'qutb-minar': buildQutbMinar,
  'mehrangarh-fort': buildMehrangarh,
  'chittorgarh-fort': buildChittorgarh,
  'jaisalmer-fort': buildJaisalmerFort,
  'jantar-mantar-jaipur': buildJantarMantar,
  'hawa-mahal': buildHawaMahal,
  'dholavira-harappan-city': buildDholavira,
  'sun-temple-modhera': buildModhera,
  'pattadakal-monuments': buildPattadakal,
  'hoysaleswara-temple-halebidu': buildHoysaleswara,
  'mysore-palace': buildMysorePalace,
  'shore-temple-mamallapuram': buildShoreTemple,
  'meenakshi-amman-temple': buildMeenakshi,
  'golconda-fort': buildGolconda,
  'charminar': buildCharminar,
  'nalanda-mahavihara': buildNalanda,
  'jagannath-temple-puri': buildJagannathPuri,
  'moidams-charaideo': buildMoidams,
  'kamakhya-temple': buildKamakhya,
  'victoria-memorial': buildVictoriaMemorial,
  'santiniketan': buildSantiniketan,
  'harmandir-sahib': buildHarmandirSahib,
  'se-cathedral-goa': buildSeCathedral,
  'bekal-fort': buildBekalFort,
  'hidimba-devi-temple': buildHidimbaDevi,
  'hemis-monastery': buildHemis,
  'pari-mahal': buildPariMahal,
  'bhoramdeo-temple': buildBhoramdeo,
};
