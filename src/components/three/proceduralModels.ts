import * as THREE from 'three';
import { ProceduralModelId } from '../../data/heritage/types.ts';
import {
  makeMat,
  applyWorldBoxUVs,
  addBox,
  addBeveledBox,
  addCyl,
  addMouldedPlinth,
  addCorniceBand,
  makeChamferedOctagon,
  makeOnionDome,
  makeRibbedDome,
  makeChhatri,
  makeMughalMinaret,
  makePointedArchPanel,
  addArcadeRow,
  addWindowBay,
  addClusteredPillar,
  makeSpokedWheel,
  addMerlonRow,
  addJharokhaBay,
  addSculptedRock,
  addCurvedBanglaRoof,
  addCypressTree,
  addToranaGate,
  makeDravidianVimana,
  makeGopuram,
  addFortPerimeterRing,
  makeHemisphere,
  makeContinuousCliffArc,
  makeContouredMesa,
  makeSculptedElephant,
  makeSculptedHorse,
  makeSculptedNandi,
} from './helpers.ts';
import { SEED_27_BUILDERS } from './modelsSeed27.ts';
import { EXPANDED_36_BUILDERS } from './modelsExpanded36.ts';
import { buildAjantaMonument } from './ajantaModel.ts';

// ============================================================================
// 1. TAJ MAHAL — True Chamfered-Octagon Hasht-Bihisht, Double-Depth Iwans
// ============================================================================
function buildTajMahal(): THREE.Group {
  const root = new THREE.Group();
  const marble = makeMat(0xf8f4ec, { roughness: 0.34, metalness: 0.05, texture: 'marble', normalScale: 0.38 });
  const marbleTrim = makeMat(0xe2dad0, { roughness: 0.46, texture: 'marble', normalScale: 0.45 });
  const inlayDark = makeMat(0x463d37, { roughness: 0.55 });
  const redSandstone = makeMat(0xbb624b, { roughness: 0.84, texture: 'redSandstone', normalScale: 0.72 });
  const darkRecess = makeMat(0x1b130f, { roughness: 1.0 });
  const gold = makeMat(0xe6b84a, { roughness: 0.22, metalness: 0.88, texture: 'goldLeaf' });
  const water = makeMat(0x2f7488, { roughness: 0.08, metalness: 0.32, texture: 'water', normalScale: 0.45 });
  const lawn = makeMat(0x4d7042, { roughness: 0.94, texture: 'grass', normalScale: 0.55 });
  const gardenWalk = makeMat(0xd5c4ae, { roughness: 0.86, texture: 'buffSandstone', normalScale: 0.4 });

  // Charbagh foregarden terrace extending south (+Z) with 4 sunken lawn quadrants
  addBeveledBox(root, 19.8, 0.32, 18.4, 0.03, gardenWalk, 0, 0, 3.2);
  [-4.6, 4.6].forEach((qx) => {
    [5.85, 9.2].forEach((qz) => {
      addBeveledBox(root, 7.1, 0.07, 2.6, 0.02, marbleTrim, qx, 0.32, qz);
      addBox(root, 6.75, 0.08, 2.28, lawn, qx, 0.32, qz);
    });
  });

  // Axial reflecting pool + cross channel + central marble Al-Hawz tank
  addBeveledBox(root, 1.72, 0.11, 8.5, 0.02, marble, 0, 0.32, 7.35);
  addBox(root, 1.18, 0.13, 8.1, water, 0, 0.32, 7.35);
  addBeveledBox(root, 16.5, 0.09, 0.82, 0.02, marble, 0, 0.32, 7.45);
  addBox(root, 16.3, 0.115, 0.48, water, 0, 0.32, 7.45);
  addBeveledBox(root, 2.55, 0.22, 2.55, 0.03, marble, 0, 0.32, 7.45);
  addBox(root, 1.82, 0.245, 1.82, water, 0, 0.32, 7.45);

  [4.45, 5.75, 8.95, 10.25].forEach((cz) => {
    addCypressTree(root, -1.28, 0.4, cz, 0.72);
    addCypressTree(root, 1.28, 0.4, cz, 0.72);
  });

  // Full-width red Agra sandstone riverfront terrace plinth
  addMouldedPlinth(root, 19.2, 0.72, 9.0, redSandstone, marbleTrim, 0, 0.32, -1.6);

  // Flanking Mosque (west, -X) & Jawab (east, +X) with real cusped/mughal arches & cornice
  [-7.25, 7.25].forEach((sideX) => {
    const wing = new THREE.Group();
    wing.position.set(sideX, 1.04, -1.6);
    addBeveledBox(wing, 2.75, 2.2, 5.55, 0.03, redSandstone, 0, 0, 0);
    const faceSign = sideX < 0 ? 1 : -1;
    addBox(wing, 0.26, 1.92, 4.95, darkRecess, faceSign * 1.28, 0, 0);
    addArcadeRow(wing, 3, 1.8, 2.2, 0.36, 1.22, 1.72, redSandstone, faceSign * 1.44, 0, 0, Math.PI / 2, 'mughal');
    addCorniceBand(wing, 3.02, 0.18, 5.7, marble, 0, 2.16, 0);
    // 3 marble ribbed onion domes
    const md = makeRibbedDome(0.86, 1.4, 16, marble, marbleTrim, true);
    md.position.set(0, 2.34, 0);
    wing.add(md);
    addCyl(wing, 0.02, 0.06, 0.4, 8, gold, 0, 3.74, 0);
    [-1.7, 1.7].forEach((dz) => {
      const sd = makeOnionDome(0.54, 0.88, marble, gold);
      sd.position.set(0, 2.34, dz);
      wing.add(sd);
    });
    [-1.32, 1.32].forEach((dx) => {
      [-2.62, 2.62].forEach((dz) => {
        addCyl(wing, 0.075, 0.105, 2.82, 10, marble, dx, 0, dz);
        addCyl(wing, 0.014, 0.06, 0.3, 8, gold, dx, 2.82, dz);
      });
    });
    root.add(wing);
  });

  // Elevated white Makrana marble mausoleum plinth with recessed blind arch dado frieze
  addMouldedPlinth(root, 8.35, 1.06, 8.35, marble, marbleTrim, 0, 1.04, -1.6);
  for (let nx = -3.0; nx <= 3.0; nx += 1.2) {
    addBox(root, 0.56, 0.5, 0.08, marbleTrim, nx, 1.26, 2.66);
    addBox(root, 0.56, 0.5, 0.08, marbleTrim, nx, 1.26, -5.86);
  }
  // Central south entry stair landing
  addBeveledBox(root, 1.62, 1.02, 0.85, 0.02, marbleTrim, 0, 1.04, 2.88);
  addBeveledBox(root, 1.48, 0.52, 0.56, 0.02, marble, 0, 1.04, 3.38);

  // 4 tapered corner minarets on square marble pedestals, leaning slightly outward
  const minaretOffsets: [number, number][] = [
    [-3.74, -5.34],
    [3.74, -5.34],
    [-3.74, 2.14],
    [3.74, 2.14],
  ];
  minaretOffsets.forEach(([mx, mz]) => {
    const min = makeMughalMinaret(0.32, 5.1, marble, marbleTrim, gold);
    min.position.set(mx, 2.1, mz);
    min.rotation.z = -Math.sign(mx) * 0.032;
    min.rotation.x = Math.sign(mz + 1.6) * 0.032;
    root.add(min);
  });

  // True single bevelled chamfered-octagon Hasht-Bihisht mausoleum core
  const tomb = new THREE.Group();
  tomb.position.set(0, 2.1, -1.6);
  const bodySize = 4.78;
  const bodyH = 3.24;
  const core = makeChamferedOctagon(bodySize, bodyH, marble, 0.21, 0.045);
  tomb.add(core);
  addCorniceBand(tomb, bodySize * 0.98, 0.2, bodySize * 0.98, marbleTrim, 0, bodyH - 0.06, 0);

  // 4 monumental double-depth recessed pishtaq portals with pietra dura frame lines
  for (let i = 0; i < 4; i++) {
    const face = new THREE.Group();
    face.rotation.y = (i * Math.PI) / 2;
    // Deep recessed chamber
    addBox(face, 1.98, 3.08, 0.22, darkRecess, 0, 0, bodySize / 2 + 0.02);
    // Inner secondary arch depth ring
    const innerArch = makePointedArchPanel(2.14, 3.28, 0.24, 1.38, 2.48, marbleTrim, 'mughal', 0.014);
    innerArch.position.set(0, 0, bodySize / 2 + 0.14);
    face.add(innerArch);
    // Projecting outer white marble pishtaq frame with inlaid border
    const pishtaq = makePointedArchPanel(2.5, 3.98, 0.36, 1.62, 2.94, marble, 'mughal', 0.02);
    pishtaq.position.set(0, 0, bodySize / 2 + 0.32);
    face.add(pishtaq);
    addBox(face, 2.52, 0.06, 0.4, inlayDark, 0, 3.94, bodySize / 2 + 0.32);
    addCorniceBand(face, 2.56, 0.18, 0.42, marbleTrim, 0, 3.98, bodySize / 2 + 0.32);

    // Double-tiered flanking chamfered niche windows
    [-1.66, 1.66].forEach((nx) => {
      [0.24, 1.72].forEach((ny) => {
        addWindowBay(face, 0.72, 1.12, 0.18, marble, darkRecess, 'mughal', 0, nx, ny, bodySize / 2 + 0.02);
      });
    });
    // Flanking guldasta spirelets
    [-1.26, 1.26].forEach((gx) => {
      addCyl(face, 0.055, 0.075, 4.56, 10, marble, gx, 0, bodySize / 2 + 0.34);
      addCyl(face, 0.012, 0.064, 0.3, 8, gold, gx, 4.56, bodySize / 2 + 0.34);
    });
    tomb.add(face);
  }

  // High cylindrical drum with inlaid marble moulding bands
  addCyl(tomb, 1.46, 1.5, 1.36, 36, marble, 0, bodyH, 0);
  addCyl(tomb, 1.54, 1.54, 0.14, 36, marbleTrim, 0, bodyH + 0.12, 0);
  addCyl(tomb, 1.51, 1.51, 0.12, 36, inlayDark, 0, bodyH + 1.18, 0);

  // Monumental ribbed double onion dome
  const mainDome = makeRibbedDome(1.58, 2.98, 24, marble, marbleTrim, true);
  mainDome.position.y = bodyH + 1.24;
  tomb.add(mainDome);

  // Inverted lotus padmakosha collar & golden kalasha finial
  addCyl(tomb, 0.1, 0.38, 0.28, 16, marble, 0, bodyH + 4.1, 0);
  addCyl(tomb, 0.025, 0.088, 1.26, 10, gold, 0, bodyH + 4.3, 0);
  [0.24, 0.48, 0.72].forEach((oy, idx) => {
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.165 - idx * 0.032, 14, 12), gold);
    sphere.position.y = bodyH + 4.36 + oy;
    tomb.add(sphere);
  });

  [
    [-1.48, -1.48],
    [1.48, -1.48],
    [-1.48, 1.48],
    [1.48, 1.48],
  ].forEach(([cx, cz]) => {
    const ch = makeChhatri(0.56, 0.7, marble, gold);
    ch.position.set(cx, bodyH + 0.04, cz);
    tomb.add(ch);
  });

  root.add(tomb);
  return root;
}

// (Ajanta Caves reconstruction moved to modular ./ajantaModel.ts)

// ============================================================================
// 3. ELLORA CAVES — KAILASA (Monolithic Excavated Trench, Cloisters & Elephants)
// ============================================================================
function buildElloraKailasa(): THREE.Group {
  const root = new THREE.Group();
  const basalt = makeMat(0x7c6858, { roughness: 0.9, texture: 'basalt', normalScale: 0.85 });
  const darkRock = makeMat(0x4a3f36, { roughness: 0.96, texture: 'basalt', normalScale: 0.95 });
  const carved = makeMat(0xa28b73, { roughness: 0.82, texture: 'carvedStone', normalScale: 0.88 });
  const gold = makeMat(0xdcb045, { roughness: 0.28, metalness: 0.8, texture: 'goldLeaf' });
  const cavity = makeMat(0x16110e, { roughness: 1.0 });

  // Outer sculpted U-shaped volcanic cliff trench extruded from irregular contour polygon
  const trenchRim = makeContouredMesa(
    [
      [-7.2, 7.6],
      [-7.6, -7.2],
      [7.6, -7.2],
      [7.2, 7.6],
    ],
    0.45,
    1,
    darkRock,
    basalt
  );
  root.add(trenchRim);

  // Carved double-storey rock-cut gallery cloisters lining West, East & North cliff walls
  const addCloisterWall = (x: number, z: number, len: number, rotY: number) => {
    const wall = new THREE.Group();
    wall.position.set(x, 0.45, z);
    wall.rotation.y = rotY;
    addBeveledBox(wall, len, 5.4, 2.0, 0.06, darkRock, 0, 0, -0.8);
    // Double recessed dark gallery chambers + monolithic piers
    addBox(wall, len - 1.2, 1.5, 0.65, cavity, 0, 0.4, 0.12);
    addBox(wall, len - 1.2, 1.4, 0.65, cavity, 0, 2.4, 0.12);
    const cols = Math.floor(len / 1.8);
    for (let i = 0; i <= cols; i++) {
      const px = -len / 2 + 0.8 + (i / cols) * (len - 1.6);
      addClusteredPillar(wall, 1.55, 0.1, carved, basalt, px, 0.35, 0.36);
      addClusteredPillar(wall, 1.45, 0.1, carved, basalt, px, 2.38, 0.36);
    }
    addCorniceBand(wall, len, 0.34, 1.1, carved, 0, 1.92, 0.05);
    addCorniceBand(wall, len, 0.38, 1.2, carved, 0, 3.85, 0.05);
    root.add(wall);
  };
  addCloisterWall(-5.85, -0.2, 13.8, Math.PI / 2);
  addCloisterWall(5.85, -0.2, 13.8, -Math.PI / 2);
  addCloisterWall(0, -6.25, 13.8, 0);

  // Sculpted natural basalt rim rocks crowning excavated cliff edge
  [-5.2, -2.5, 0.4, 3.2, 5.5].forEach((rx, idx) => {
    addSculptedRock(root, 1.45, 1.25, 0.58, 0.95, idx * 4.2 + 2, darkRock, rx, 6.0, -6.6);
  });

  // Entrance gopura screen wall (south / +Z) with pierced arch passage
  const gatePanel = makePointedArchPanel(3.2, 4.25, 1.45, 1.42, 2.45, basalt, 'round');
  gatePanel.position.set(0, 0.45, 5.85);
  root.add(gatePanel);
  addBeveledBox(root, 3.3, 2.95, 1.05, 0.04, carved, -3.25, 0.45, 5.85);
  addBeveledBox(root, 3.3, 2.95, 1.05, 0.04, carved, 3.25, 0.45, 5.85);

  // Twin monolithic Dhvajastambha victory pillars
  [-2.45, 2.45].forEach((px) => {
    addMouldedPlinth(root, 0.82, 0.85, 0.82, carved, basalt, px, 0.45, 3.15);
    addClusteredPillar(root, 3.95, 0.18, basalt, carved, px, 1.3, 3.15);
    addBeveledBox(root, 0.58, 0.28, 0.58, 0.03, carved, px, 5.25, 3.15);
  });

  // Twin life-sized MULTI-PART SCULPTED ELEPHANTS flanking courtyard
  [-2.35, 2.35].forEach((ex) => {
    const el = makeSculptedElephant(1.15, basalt);
    el.position.set(ex, 0.45, 1.55);
    root.add(el);
  });

  // Elevated Nandi mandapa pavilion + carved stone bridge to Sabhamandapa
  addMouldedPlinth(root, 2.45, 1.48, 2.45, carved, basalt, 0, 0.45, 2.6);
  addClusteredPillar(root, 1.38, 0.1, basalt, carved, -0.78, 1.93, 1.82);
  addClusteredPillar(root, 1.38, 0.1, basalt, carved, 0.78, 1.93, 1.82);
  addClusteredPillar(root, 1.38, 0.1, basalt, carved, -0.78, 1.93, 3.38);
  addClusteredPillar(root, 1.38, 0.1, basalt, carved, 0.78, 1.93, 3.38);
  const nandi = makeSculptedNandi(0.7, darkRock);
  nandi.position.set(0, 1.93, 2.6);
  nandi.rotation.y = Math.PI;
  root.add(nandi);
  addCorniceBand(root, 2.18, 0.3, 2.18, carved, 0, 3.3, 2.6);
  addBeveledBox(root, 1.1, 0.34, 1.85, 0.03, carved, 0, 2.1, 1.55);

  // Massive carved monolithic plinth supporting main Kailasa temple + elephant frieze silhouettes!
  addMouldedPlinth(root, 5.85, 1.62, 7.45, carved, basalt, 0, 0.45, -1.65);
  [-2.0, -0.65, 0.65, 2.0].forEach((ez) => {
    [-2.95, 2.95].forEach((ex) => {
      const miniEl = makeSculptedElephant(0.45, carved);
      miniEl.position.set(ex, 0.72, -1.65 + ez);
      miniEl.rotation.y = ex < 0 ? -Math.PI / 2 : Math.PI / 2;
      root.add(miniEl);
    });
  });

  // Sabhamandapa hall with ratha bays & projecting lotus cornice
  addBeveledBox(root, 4.45, 2.28, 3.5, 0.04, basalt, 0, 2.07, -0.1);
  addCorniceBand(root, 4.65, 0.34, 3.7, carved, 0, 4.35, -0.1);
  addBeveledBox(root, 3.55, 0.48, 2.7, 0.03, carved, 0, 4.69, -0.1);

  // Articulated 4-tier Dravidian Kailasa Vimana with corner kutas & barrel sala roofs
  const vimana = makeDravidianVimana(3.55, 4, 1.1, basalt, carved, gold);
  vimana.position.set(0, 2.07, -3.25);
  root.add(vimana);
  return root;
}

// ============================================================================
// 4. RAIGAD FORT — Irregular Sahyadri Basalt Mesa & Maratha Coronation Court
// ============================================================================
function buildRaigadFort(): THREE.Group {
  const root = new THREE.Group();
  const plateau = makeMat(0x5e5347, { roughness: 0.96, texture: 'basalt', normalScale: 0.95 });
  const grass = makeMat(0x4b6839, { roughness: 0.95, texture: 'grass', normalScale: 0.6 });
  const wallMat = makeMat(0x887866, { roughness: 0.88, texture: 'granite', normalScale: 0.75 });
  const accent = makeMat(0xa55e36, { roughness: 0.78, texture: 'redSandstone', normalScale: 0.65 });
  const water = makeMat(0x306a7a, { roughness: 0.12, metalness: 0.25, texture: 'water' });

  // Irregular elongated Sahyadri escarpment mesa (ZERO wedding-cake cylinders!)
  const mesaPts: [number, number][] = [
    [-8.8, -2.4],
    [-6.6, -5.8],
    [1.8, -6.4],
    [7.4, -3.8],
    [9.2, 0.8],
    [6.4, 5.2],
    [-1.4, 6.1],
    [-7.8, 3.4],
  ];
  const mesa = makeContouredMesa(mesaPts, 2.85, 5, plateau, grass);
  root.add(mesa);

  // Octagonal Maratha bastion ring hugging the irregular mesa rim
  const rimPts: [number, number][] = [
    [-6.4, -1.8],
    [-4.8, -4.3],
    [1.3, -4.7],
    [5.4, -2.8],
    [6.6, 0.6],
    [4.6, 3.8],
    [-1.0, 4.4],
    [-5.6, 2.4],
  ];
  addFortPerimeterRing(root, rimPts, 2.82, 1.28, 0.48, wallMat, wallMat, 0.68, true);

  // Maha Darwaza twin-bastion fortified gate approach (south-east cliff slope)
  const gate = makePointedArchPanel(2.95, 2.48, 1.2, 1.2, 1.62, wallMat, 'mughal');
  gate.position.set(0.8, 2.85, 4.35);
  root.add(gate);
  addCyl(root, 0.68, 0.78, 2.82, 14, wallMat, -0.82, 2.85, 4.45);
  addCyl(root, 0.68, 0.78, 2.82, 14, wallMat, 2.42, 2.85, 4.45);
  addCorniceBand(root, 3.1, 0.24, 1.38, accent, 0.8, 5.33, 4.35);

  // Raj Sabha royal coronation court platform & articulated Simhasana throne canopy
  addMouldedPlinth(root, 5.4, 0.58, 3.7, wallMat, accent, 0, 2.85, -0.35);
  addBeveledBox(root, 1.22, 0.62, 0.94, 0.03, accent, 0, 3.43, -0.8);
  [-0.5, 0.5].forEach((cx) => {
    [-1.2, -0.4].forEach((cz) => {
      addClusteredPillar(root, 1.44, 0.06, wallMat, accent, cx, 3.43, cz);
    });
  });
  addCurvedBanglaRoof(root, 1.56, 1.25, 0.48, accent, 0, 4.86, -0.8);

  // Jagdishwar shrine terrace (east) with Nandi
  addMouldedPlinth(root, 2.05, 0.38, 2.05, wallMat, accent, 2.9, 2.85, -2.55);
  addBeveledBox(root, 1.88, 1.24, 1.88, 0.03, wallMat, 2.9, 3.23, -2.55);
  const sDome = makeOnionDome(0.68, 0.95, wallMat, accent);
  sDome.position.set(2.9, 4.47, -2.55);
  root.add(sDome);

  // Contoured Ganga Sagar lake cistern (west)
  addBeveledBox(root, 2.6, 0.22, 2.1, 0.03, wallMat, -2.85, 2.82, -1.65);
  addBox(root, 2.15, 0.25, 1.68, water, -2.85, 2.82, -1.65);
  return root;
}

// ============================================================================
// 5. AMBER FORT — Contoured Aravalli Ridge, Maota Lake & Cusped Diwan-i-Aam
// ============================================================================
function buildAmberFort(): THREE.Group {
  const root = new THREE.Group();
  const buff = makeMat(0xdaa976, { roughness: 0.82, texture: 'buffSandstone', normalScale: 0.72 });
  const terracotta = makeMat(0xbe7254, { roughness: 0.84, texture: 'pinkSandstone', normalScale: 0.65 });
  const marble = makeMat(0xf4eee3, { roughness: 0.38, texture: 'marble', normalScale: 0.4 });
  const hill = makeMat(0x7a6c57, { roughness: 0.96, texture: 'basalt', normalScale: 0.9 });
  const scrub = makeMat(0x526b3f, { roughness: 0.95, texture: 'grass', normalScale: 0.55 });
  const lake = makeMat(0x306a7c, { roughness: 0.1, metalness: 0.28, texture: 'water' });
  const gold = makeMat(0xdca83f, { roughness: 0.26, metalness: 0.84, texture: 'goldLeaf' });
  const jali = makeMat(0xcf725a, { roughness: 0.84, texture: 'jaliScreen' });

  // Maota Lake base & Kesar Kyari geometric saffron garden island
  addBox(root, 16.4, 0.22, 13.4, lake, 0, 0, 2.2);
  addMouldedPlinth(root, 5.1, 0.3, 2.45, buff, terracotta, 0, 0.08, 5.2);
  addBox(root, 4.45, 0.12, 1.85, scrub, 0, 0.38, 5.2);
  [-1.65, 1.65].forEach((cx) => addCypressTree(root, cx, 0.48, 5.2, 0.58));

  // Contoured Aravalli hill slope supporting Amber citadel
  const ridge = makeContouredMesa(
    [
      [-7.8, 1.6],
      [-7.2, -5.8],
      [-2.0, -7.2],
      [6.4, -6.2],
      [8.2, -1.0],
      [6.2, 1.8],
    ],
    1.7,
    3,
    hill,
    scrub
  );
  root.add(ridge);

  addMouldedPlinth(root, 11.4, 1.44, 6.2, buff, terracotta, 0, 1.7, -2.1);
  addMerlonRow(root, -5.0, 0.92, 5.0, 0.92, 3.14, 14, 0.36, 0.32, 0.24, buff);

  [-5.65, 5.65].forEach((bx) => {
    addCyl(root, 0.88, 1.0, 3.14, 14, buff, bx, 1.7, 0.88);
    const ch = makeChhatri(0.58, 0.68, marble, gold);
    ch.position.set(bx, 4.84, 0.88);
    root.add(ch);
  });

  // Open CUSPED-ARCH Diwan-i-Aam courtyard gallery
  addBeveledBox(root, 6.9, 0.36, 3.25, 0.02, terracotta, -1.4, 3.14, -0.8);
  addArcadeRow(root, 5, 0.94, 1.48, 0.3, 0.64, 1.08, marble, -1.4, 3.5, 0.05, 0, 'cusped');
  addBeveledBox(root, 4.7, 1.48, 0.45, 0.02, marble, -1.4, 3.5, -1.7);
  addCorniceBand(root, 4.95, 0.22, 2.55, buff, -1.4, 4.96, -0.8);

  // Upper palace level — Ganesh Pol cusped gateway & Sheesh Mahal with curved bangla roofs
  addBeveledBox(root, 8.9, 1.82, 3.85, 0.03, terracotta, 0.6, 3.14, -3.35);
  const ganeshPol = makePointedArchPanel(2.35, 2.48, 0.56, 1.18, 1.82, marble, 'cusped');
  ganeshPol.position.set(0.6, 3.14, -1.35);
  root.add(ganeshPol);

  // Sheesh Mahal white marble facade + projecting octagonal jharokhas
  addBeveledBox(root, 5.7, 1.62, 2.25, 0.03, marble, 0.8, 4.96, -3.55);
  [-1.3, 0.8, 2.9].forEach((jx) => {
    addJharokhaBay(root, jx, 5.2, -2.4, 0.64, 0.88, 0.34, marble, terracotta, jali, 0, false, true);
  });
  addCurvedBanglaRoof(root, 6.2, 2.75, 0.86, marble, 0.8, 6.52, -3.55);
  [-1.1, 0.8, 2.7].forEach((px) => {
    const d = makeOnionDome(0.46, 0.8, marble, gold);
    d.position.set(px, 6.72, -3.55);
    root.add(d);
  });
  return root;
}

// ============================================================================
// 6. HAMPI GROUP OF MONUMENTS — Vittala Stone Chariot & Musical Pillars
// ============================================================================
function buildHampi(): THREE.Group {
  const root = new THREE.Group();
  const granite = makeMat(0xa5927c, { roughness: 0.9, texture: 'granite', normalScale: 0.82 });
  const graniteLight = makeMat(0xc5b29a, { roughness: 0.82, texture: 'carvedStone', normalScale: 0.85 });
  const darkRecess = makeMat(0x221b17, { roughness: 1.0 });

  addBeveledBox(root, 14.4, 0.28, 12.0, 0.03, makeMat(0x8e7e68, { roughness: 0.95, texture: 'sand' }), 0, 0, 0);

  // Iconic scattered Tungabhadra granite boulder hills
  const boulders: [number, number, number, number, number][] = [
    [-5.4, -3.4, 1.5, 0.82, 1],
    [-4.3, -4.1, 1.1, 0.78, 3],
    [5.1, -3.8, 1.62, 0.85, 5],
    [5.8, -2.0, 0.98, 0.76, 7],
    [-5.6, 2.4, 1.2, 0.72, 9],
  ];
  boulders.forEach(([x, z, r, sy, seed]) => {
    addSculptedRock(root, r, 1.12, sy, 1.0, seed, granite, x, r * sy * 0.55 + 0.22, z);
  });

  // Vittala Stone Chariot with moulded lotus plinth, sculpted elephants & 4 spoked wheels
  const chariot = new THREE.Group();
  chariot.position.set(0, 0.28, 2.45);
  addMouldedPlinth(chariot, 2.28, 0.82, 2.68, graniteLight, granite, 0, 0.32, 0);
  [-0.72, 0.72].forEach((ex) => {
    const el = makeSculptedElephant(0.54, granite);
    el.position.set(ex, 0.02, 1.68);
    chariot.add(el);
  });
  [
    [-1.2, -0.78],
    [1.2, -0.78],
    [-1.2, 0.78],
    [1.2, 0.78],
  ].forEach(([wx, wz]) => {
    const wheel = makeSpokedWheel(0.58, 0.14, 10, granite, graniteLight);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.58, wz);
    chariot.add(wheel);
  });
  addBeveledBox(chariot, 1.8, 1.72, 1.94, 0.03, graniteLight, 0, 1.14, 0);
  addWindowBay(chariot, 0.92, 1.22, 0.22, granite, darkRecess, 'rect', 0, 0, 1.14, 0.95);
  const miniTower = makeDravidianVimana(1.94, 3, 0.4, graniteLight, granite);
  miniTower.position.set(0, 2.86, 0);
  chariot.add(miniTower);
  root.add(chariot);

  // Open musical-pillar Maha-Mandapa with clustered Vijayanagara columns & sloping eaves
  const hall = new THREE.Group();
  hall.position.set(0, 0.28, -2.0);
  addMouldedPlinth(hall, 6.8, 0.98, 3.9, granite, graniteLight, 0, 0, 0);
  for (let ix = -2.4; ix <= 2.4; ix += 1.2) {
    [-1.45, 1.45].forEach((iz) => {
      addClusteredPillar(hall, 2.12, 0.13, graniteLight, granite, ix, 0.98, iz);
    });
  }
  addCorniceBand(hall, 7.15, 0.42, 4.28, graniteLight, 0, 3.1, 0);
  addBeveledBox(hall, 5.25, 0.38, 2.9, 0.03, granite, 0, 3.52, 0);
  root.add(hall);
  return root;
}

// ============================================================================
// 7. KONARK SUN TEMPLE — 24 Spoked Wheels & 6 Sculpted Rearing Chariot Horses
// ============================================================================
function buildKonarkSunTemple(): THREE.Group {
  const root = new THREE.Group();
  const khondalite = makeMat(0xa58462, { roughness: 0.88, texture: 'carvedStone', normalScale: 0.9 });
  const darkStone = makeMat(0x6b523d, { roughness: 0.94, texture: 'ashlarDark', normalScale: 0.82 });
  const rim = makeMat(0xc5a076, { roughness: 0.82, texture: 'buffSandstone', normalScale: 0.65 });

  addBeveledBox(root, 15.8, 0.26, 11.0, 0.03, makeMat(0x7c6a57, { roughness: 0.96, texture: 'sand' }), 0, 0, 0);

  // High sculpted chariot jagati plinth with moulded upper/lower friezes
  addMouldedPlinth(root, 10.3, 1.66, 5.3, khondalite, rim, -0.35, 0.26, 0);

  // 12 pairs (24) genuine spoked stone chariot wheels arrayed along north & south plinth flanks
  [-4.2, -2.55, -0.9, 0.75, 2.4, 3.95].forEach((wx) => {
    [-2.82, 2.82].forEach((wz) => {
      const wheel = makeSpokedWheel(0.72, 0.14, 10, darkStone, rim);
      wheel.position.set(wx, 1.0, wz);
      root.add(wheel);
    });
  });

  // Eastern grand staircase pulled by 6 sculpted rearing war-chariot horses (3 per flank!)
  addBeveledBox(root, 2.4, 0.85, 1.85, 0.03, khondalite, 5.55, 0.26, 0);
  addBeveledBox(root, 1.3, 0.48, 1.65, 0.03, rim, 6.75, 0.26, 0);
  [-1.35, 1.35].forEach((hz) => {
    [0, 0.45, -0.45].forEach((offset, i) => {
      const horse = makeSculptedHorse(0.78, i === 0 ? rim : darkStone);
      horse.position.set(6.05 + i * 0.28, 0.3, hz + offset * 0.52);
      root.add(horse);
    });
  });

  // Surviving stepped Pidha Jagamohana hall with recessed horizontal band tiers
  const jagaX = 0.8;
  addBeveledBox(root, 4.48, 2.35, 4.48, 0.04, khondalite, jagaX, 1.92, 0);
  addWindowBay(root, 1.6, 1.75, 0.24, darkStone, makeMat(0x1b1410), 'rect', 0, jagaX + 2.24, 1.92, 0, Math.PI / 2);
  const tierWidths = [4.95, 4.05, 3.18, 2.35, 1.6];
  let py = 4.27;
  tierWidths.forEach((w, idx) => {
    const th = 0.58 - idx * 0.05;
    addBeveledBox(root, w, th, w, 0.03, idx % 2 === 0 ? darkStone : khondalite, jagaX, py, 0);
    py += th;
  });
  const amalaka = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.2, 12, 24), rim);
  amalaka.rotation.x = Math.PI / 2;
  amalaka.position.set(jagaX, py + 0.18, 0);
  amalaka.castShadow = true;
  root.add(amalaka);
  addCyl(root, 0.2, 0.38, 0.52, 12, khondalite, jagaX, py + 0.36, 0);

  // Collapsed base of the historic Rekha Deula sanctum (west)
  addMouldedPlinth(root, 3.2, 1.5, 3.2, darkStone, khondalite, -3.45, 1.92, 0);
  addBeveledBox(root, 2.5, 0.68, 2.5, 0.04, khondalite, -3.45, 3.42, 0);
  return root;
}

// ============================================================================
// 8. RAMAPPA TEMPLE — True 16-Point Stellate Platform & Dolerite Colonade
// ============================================================================
function buildRamappaTemple(): THREE.Group {
  const root = new THREE.Group();
  const sandstone = makeMat(0xb27656, { roughness: 0.84, texture: 'carvedStone', normalScale: 0.88 });
  const darkDolerite = makeMat(0x3a3634, { roughness: 0.42, metalness: 0.2, texture: 'ashlarDark', normalScale: 0.72 });
  const brickVimana = makeMat(0xc06346, { roughness: 0.88, texture: 'brick', normalScale: 0.8 });
  const lawn = makeMat(0x526b42, { roughness: 0.95, texture: 'grass' });

  addBox(root, 13.0, 0.24, 13.0, lawn, 0, 0, 0);

  // True 16-point stellate star-plan Kakatiya jagati extrusion!
  const starShape = new THREE.Shape();
  const pts = 32;
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const r = i % 2 === 0 ? 4.35 : 3.55;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.96,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 2,
  });
  starGeo.rotateX(-Math.PI / 2);
  const starMesh = new THREE.Mesh(starGeo, darkDolerite);
  starMesh.position.y = 0.24;
  starMesh.castShadow = true;
  starMesh.receiveShadow = true;
  root.add(starMesh);

  // Triple projecting entrance porches
  [
    [0, 3.35],
    [3.35, 0],
    [-3.35, 0],
  ].forEach(([px, pz]) => {
    addMouldedPlinth(root, 1.88, 0.98, 1.88, darkDolerite, sandstone, px, 0.24, pz);
    addCorniceBand(root, 1.78, 0.26, 1.78, sandstone, px, 3.0, pz);
  });

  // Main colonnaded mandapa hall with sculpted black dolerite pillars
  addBeveledBox(root, 4.18, 1.84, 4.18, 0.03, sandstone, 0, 1.2, 0);
  for (let i = -2; i <= 2; i++) {
    [-2.08, 2.08].forEach((edge) => {
      addClusteredPillar(root, 1.84, 0.1, darkDolerite, sandstone, i * 0.88, 1.2, edge);
      addClusteredPillar(root, 1.84, 0.1, darkDolerite, sandstone, edge, 1.2, i * 0.88);
    });
  }
  addCorniceBand(root, 4.58, 0.36, 4.58, sandstone, 0, 3.04, 0);

  // Stepped lightweight porous brick pyramidal vimana above sanctum
  const vimana = makeDravidianVimana(2.78, 4, 0.58, brickVimana, sandstone);
  vimana.position.set(0, 3.4, -0.45);
  root.add(vimana);

  // Detached Nandi mandapa with sculpted Nandi bull
  addMouldedPlinth(root, 2.1, 0.68, 2.1, darkDolerite, sandstone, 0, 0.24, 5.25);
  [-0.68, 0.68].forEach((px) => {
    [-0.68, 0.68].forEach((pz) => addClusteredPillar(root, 1.28, 0.09, sandstone, darkDolerite, px, 0.92, 5.25 + pz));
  });
  const nandi = makeSculptedNandi(0.68, darkDolerite);
  nandi.position.set(0, 0.92, 5.25);
  nandi.rotation.y = Math.PI;
  root.add(nandi);
  addCorniceBand(root, 1.84, 0.24, 1.84, darkDolerite, 0, 2.2, 5.25);
  return root;
}

// ============================================================================
// 9. BRIHADISVARA TEMPLE — 13-Tier Chola Srivimana & Prakara Cloisters
// ============================================================================
function buildBrihadisvara(): THREE.Group {
  const root = new THREE.Group();
  const granite = makeMat(0xc59a6e, { roughness: 0.84, texture: 'granite', normalScale: 0.78 });
  const darkTrim = makeMat(0x916945, { roughness: 0.9, texture: 'carvedStone', normalScale: 0.88 });
  const gold = makeMat(0xe0b042, { roughness: 0.24, metalness: 0.86, texture: 'goldLeaf' });

  addBeveledBox(root, 10.8, 0.28, 16.6, 0.03, makeMat(0xa58b6e, { roughness: 0.94, texture: 'sand' }), 0, 0, 0);

  // Prakara perimeter walls with cornice coping
  addBeveledBox(root, 10.2, 1.18, 0.44, 0.03, darkTrim, 0, 0.28, -7.85);
  addBeveledBox(root, 0.44, 1.18, 15.8, 0.03, darkTrim, -4.9, 0.28, 0);
  addBeveledBox(root, 0.44, 1.18, 15.8, 0.03, darkTrim, 4.9, 0.28, 0);

  const gop = makeGopuram(4.1, 2.05, 5.2, 5, granite, darkTrim, granite);
  gop.position.set(0, 0.28, 7.15);
  root.add(gop);

  // Open Nandi mandapa pavilion with sculpted monolithic Nandi bull
  addMouldedPlinth(root, 2.28, 0.58, 2.28, darkTrim, granite, 0, 0.28, 3.6);
  [-0.78, 0.78].forEach((px) => {
    [-0.78, 0.78].forEach((pz) => addClusteredPillar(root, 1.25, 0.1, granite, darkTrim, px, 0.86, 3.6 + pz));
  });
  addCorniceBand(root, 2.05, 0.26, 2.05, darkTrim, 0, 2.11, 3.6);
  const nandi = makeSculptedNandi(0.75, makeMat(0x2d2825, { roughness: 0.62 }));
  nandi.position.set(0, 0.86, 3.6);
  nandi.rotation.y = Math.PI;
  root.add(nandi);

  // Long axial mandapa halls
  addBeveledBox(root, 3.95, 2.28, 4.9, 0.04, granite, 0, 0.28, -0.3);
  addCorniceBand(root, 4.18, 0.28, 5.15, darkTrim, 0, 2.56, -0.3);

  // Monumental 13-tier pyramidal Srivimana tower with full kuta/sala roof-edge rhythm
  const vz = -4.3;
  addMouldedPlinth(root, 4.82, 2.68, 4.82, granite, darkTrim, 0, 0.28, vz);
  const sriVimana = makeDravidianVimana(4.5, 11, 0.48, granite, darkTrim, gold);
  sriVimana.position.set(0, 2.96, vz);
  root.add(sriVimana);
  return root;
}

// ============================================================================
// 10. GREAT STUPA AT SANCHI — Anda Dome, Sopana Stairs & Carved Torana Gates
// ============================================================================
function buildSanchiStupa(): THREE.Group {
  const root = new THREE.Group();
  const stone = makeMat(0xd1a778, { roughness: 0.86, texture: 'buffSandstone', normalScale: 0.72 });
  const darkStone = makeMat(0xa37c52, { roughness: 0.9, texture: 'carvedStone', normalScale: 0.88 });
  const ground = makeMat(0x6e6a4f, { roughness: 0.95, texture: 'grass' });

  addCyl(root, 8.4, 8.8, 0.28, 40, ground, 0, 0, 0);

  // Outer vedika stone enclosure railing with instanced posts & triple crossbars
  [0.52, 0.82, 1.12].forEach((ry, idx) => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(4.85, idx === 2 ? 0.16 : 0.08, 8, 52), idx === 2 ? darkStone : stone);
    rail.rotation.x = Math.PI / 2;
    rail.position.y = ry;
    root.add(rail);
  });
  const postGeo = new THREE.BoxGeometry(0.16, 1.12, 0.16);
  const postInst = new THREE.InstancedMesh(postGeo, stone, 36);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 4.85, 0.84, Math.sin(a) * 4.85);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);
  }
  postInst.instanceMatrix.needsUpdate = true;
  postInst.castShadow = true;
  root.add(postInst);

  // Elevated circular medhi circumambulatory terrace + double south sopana staircase
  addCyl(root, 4.2, 4.3, 0.98, 44, darkStone, 0, 0.28, 0);
  addBeveledBox(root, 2.35, 0.96, 0.92, 0.03, stone, 0, 0.28, 4.48);

  const anda = makeHemisphere(3.58, 3.08, stone, 48);
  anda.position.y = 1.24;
  root.add(anda);

  addBeveledBox(root, 1.32, 0.46, 1.32, 0.02, darkStone, 0, 4.18, 0);
  addCyl(root, 0.08, 0.08, 1.4, 10, darkStone, 0, 4.52, 0);
  [0.72, 0.56, 0.42].forEach((r, idx) => {
    addCyl(root, r, r, 0.08, 24, stone, 0, 5.02 + idx * 0.28, 0);
  });

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    addToranaGate(root, stone, darkStone, Math.sin(ang) * 5.28, 0.28, Math.cos(ang) * 5.28, ang);
  }
  return root;
}

// ============================================================================
// 11. RED FORT COMPLEX — Lahori Gate Arch, Merlon Ramparts & Cusped Diwan-i-Aam
// ============================================================================
function buildRedFort(): THREE.Group {
  const root = new THREE.Group();
  const redSandstone = makeMat(0xb24a36, { roughness: 0.84, texture: 'redSandstone', normalScale: 0.78 });
  const darkRed = makeMat(0x823224, { roughness: 0.9, texture: 'redSandstone', normalScale: 0.82 });
  const marble = makeMat(0xf5f0e6, { roughness: 0.38, texture: 'marble', normalScale: 0.4 });
  const gold = makeMat(0xdfb042, { roughness: 0.26, metalness: 0.84, texture: 'goldLeaf' });
  const lawn = makeMat(0x4c6e42, { roughness: 0.95, texture: 'grass' });
  const water = makeMat(0x2e6474, { roughness: 0.12, metalness: 0.26, texture: 'water' });

  addBox(root, 17.0, 0.22, 12.4, lawn, 0, 0, 0);
  addBox(root, 16.8, 0.24, 1.9, water, 0, 0, 5.0);
  // Stone causeway bridge across moat leading to Lahori Gate
  addBeveledBox(root, 2.6, 0.32, 2.3, 0.03, redSandstone, 0, 0.04, 5.0);

  addBeveledBox(root, 14.4, 3.3, 1.4, 0.04, redSandstone, 0, 0.22, 2.2);
  addCorniceBand(root, 14.5, 0.2, 1.5, darkRed, 0, 3.36, 2.2);
  addMerlonRow(root, -6.6, 2.78, 6.6, 2.78, 3.52, 22, 0.38, 0.4, 0.34, darkRed);

  [-7.2, 7.2].forEach((bx) => {
    addCyl(root, 1.06, 1.2, 3.92, 8, redSandstone, bx, 0.22, 2.2);
    const ch = makeChhatri(0.72, 0.76, marble, gold);
    ch.position.set(bx, 4.14, 2.2);
    root.add(ch);
  });

  // Double-depth monumental Lahori Gate barbican
  const gateDark = makeMat(0x1b110d, { roughness: 1.0 });
  addBeveledBox(root, 4.2, 4.42, 1.28, 0.04, redSandstone, 0, 0.22, 1.88);
  addBox(root, 1.95, 2.75, 0.38, gateDark, 0, 0.22, 2.55);
  const lahoriArch = makePointedArchPanel(4.25, 4.42, 1.08, 1.74, 2.68, redSandstone, 'mughal');
  lahoriArch.position.set(0, 0.22, 2.92);
  root.add(lahoriArch);

  [-1.38, 1.38].forEach((tx) => {
    addCyl(root, 0.44, 0.5, 5.18, 8, redSandstone, tx, 0.22, 3.22);
    const ch = makeChhatri(0.46, 0.52, marble, gold);
    ch.position.set(tx, 5.4, 3.22);
    root.add(ch);
  });
  [-1.1, 0, 1.1].forEach((cx) => {
    const ch = makeChhatri(0.36, 0.42, marble, gold);
    ch.position.set(cx, 4.64, 2.35);
    root.add(ch);
  });

  addCyl(root, 0.03, 0.045, 2.3, 8, makeMat(0xdcdcdc, { metalness: 0.75, roughness: 0.3 }), 0, 6.0, 2.35);
  addBox(root, 0.85, 0.16, 0.03, makeMat(0xe87c24), 0.43, 7.98, 2.35);
  addBox(root, 0.85, 0.16, 0.03, makeMat(0xf5f5f5), 0.43, 7.82, 2.35);
  addBox(root, 0.85, 0.16, 0.03, makeMat(0x28783a), 0.43, 7.66, 2.35);

  // Inner cusped-arch Diwan-i-Aam audience hall
  addBeveledBox(root, 5.75, 1.72, 0.65, 0.03, redSandstone, 0, 0.22, -3.65);
  addArcadeRow(root, 5, 1.12, 1.72, 0.28, 0.8, 1.26, redSandstone, 0, 0.22, -1.25, 0, 'cusped');
  addCorniceBand(root, 6.0, 0.26, 3.32, marble, 0, 1.94, -2.5);
  addBeveledBox(root, 1.48, 0.94, 0.92, 0.03, marble, 0, 0.22, -3.05);
  return root;
}

// ============================================================================
// 12. RANI KI VAV — Open-Top 7-Level Descending Inverted-Temple Stepwell
// ============================================================================
function buildRaniKiVav(): THREE.Group {
  const root = new THREE.Group();
  const stone = makeMat(0xd2aa7a, { roughness: 0.84, texture: 'carvedStone', normalScale: 0.9 });
  const darkStone = makeMat(0x9a754c, { roughness: 0.9, texture: 'buffSandstone', normalScale: 0.78 });
  const water = makeMat(0x286272, { roughness: 0.09, metalness: 0.3, texture: 'water' });
  const rimMat = makeMat(0x887962, { roughness: 0.94, texture: 'sand' });

  // Open-top perimeter rim collar framing descending stepwell cavity (never covered!)
  addBeveledBox(root, 1.45, 0.36, 15.5, 0.03, rimMat, -4.14, 3.85, 0);
  addBeveledBox(root, 1.45, 0.36, 15.5, 0.03, rimMat, 4.14, 3.85, 0);
  addBeveledBox(root, 9.72, 0.36, 1.28, 0.03, rimMat, 0, 3.85, -7.26);
  addBeveledBox(root, 9.72, 0.36, 1.08, 0.03, rimMat, 0, 3.85, 7.16);

  // Sculpted retaining walls with recessed carved niche pilasters
  addBeveledBox(root, 0.68, 4.2, 14.5, 0.03, darkStone, -3.55, 0, 0);
  addBeveledBox(root, 0.68, 4.2, 14.5, 0.03, darkStone, 3.55, 0, 0);
  addBeveledBox(root, 7.78, 4.2, 0.68, 0.03, darkStone, 0, 0, -6.95);
  addBox(root, 6.85, 0.16, 13.8, darkStone, 0, 0, 0);

  for (let nz = -4.5; nz <= 5.5; nz += 2.0) {
    [-3.18, 3.18].forEach((nx) => {
      addBox(root, 0.18, 3.4, 0.42, stone, nx, 0.4, nz);
    });
  }

  for (let i = 0; i < 6; i++) {
    const zPos = 5.45 - i * 1.68;
    const floorY = 3.2 - i * 0.52;
    const w = 6.45 - i * 0.14;
    addBeveledBox(root, w, 0.44, 1.38, 0.02, i % 2 === 0 ? stone : darkStone, 0, floorY, zPos);
    addBeveledBox(root, 0.72, 0.24, 0.52, 0.015, stone, -w / 2 + 0.4, floorY + 0.22, zPos - 0.85);
    addBeveledBox(root, 0.72, 0.24, 0.52, 0.015, stone, w / 2 - 0.4, floorY + 0.22, zPos - 0.85);
    if (i === 1 || i === 3 || i === 4) {
      [-2.1, -0.7, 0.7, 2.1].forEach((px) => {
        addClusteredPillar(root, 1.35, 0.1, stone, darkStone, px, floorY + 0.44, zPos);
      });
      addCorniceBand(root, w * 0.92, 0.2, 0.95, darkStone, 0, floorY + 1.79, zPos);
    }
  }

  addCyl(root, 2.2, 2.2, 0.34, 36, water, 0, 0.16, -4.85);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.26, 12, 36), stone);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 0.5, -4.85);
  root.add(rim);
  addJharokhaBay(root, 0, 2.8, -6.62, 1.45, 0.9, 0.32, stone, darkStone, darkStone, 0, false);
  return root;
}

const BUILDERS: Record<ProceduralModelId, () => THREE.Group> = {
  'taj-mahal': buildTajMahal,
  'ajanta-caves': buildAjantaMonument,
  'ellora-caves-kailasa': buildElloraKailasa,
  'raigad-fort': buildRaigadFort,
  'amber-fort': buildAmberFort,
  'hampi-group-of-monuments': buildHampi,
  'konark-sun-temple': buildKonarkSunTemple,
  'ramappa-temple': buildRamappaTemple,
  'brihadisvara-temple': buildBrihadisvara,
  'great-stupa-sanchi': buildSanchiStupa,
  'red-fort-complex': buildRedFort,
  'rani-ki-vav': buildRaniKiVav,
  ...SEED_27_BUILDERS,
  ...EXPANDED_36_BUILDERS,
};

export const PROCEDURAL_MODEL_IDS = Object.keys(BUILDERS) as ProceduralModelId[];
export const PROCEDURAL_MODEL_COUNT = PROCEDURAL_MODEL_IDS.length;

/**
 * Build a monument-specific grounded THREE.Group centered on XZ=(0,0) with min.y = 0.
 * Automatically normalizes box/extrude UVs to consistent physical masonry scale so textures
 * never stretch across large plinths or extrusions.
 */
export function buildProceduralMonument(modelId: ProceduralModelId): THREE.Group {
  const builder = BUILDERS[modelId];
  const group = builder();
  group.name = `monument-${modelId}`;

  // Apply consistent real-world masonry UV scaling across BoxGeometry & ExtrudeGeometry meshes
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      if (mesh.userData.skipAutoUV) return;
      const geo = mesh.geometry;
      if (!geo) return;
      const gType = geo.type;
      if (gType === 'BoxGeometry' || gType === 'ExtrudeGeometry') {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.map) {
          applyWorldBoxUVs(geo, 2.8);
        }
      }
    }
  });

  // Normalize bottom-center pivot cleanly to world origin
  const box = new THREE.Box3().setFromObject(group);
  const center = new THREE.Vector3();
  box.getCenter(center);
  group.position.x -= center.x;
  group.position.z -= center.z;
  group.position.y -= box.min.y;

  // Snapshot original PBR material properties (including normalMap!) for seamless view switching
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat && mat.color) {
        mesh.userData.origColor = mat.color.getHex();
        mesh.userData.origRoughness = mat.roughness;
        mesh.userData.origMetalness = mat.metalness;
        mesh.userData.origMap = mat.map ?? null;
        mesh.userData.origBumpMap = mat.bumpMap ?? null;
        mesh.userData.origNormalMap = mat.normalMap ?? null;
      }
    }
  });

  return group;
}

export function disposeObject3D(obj: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry) geometries.add(mesh.geometry);
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      list.forEach((m) => {
        if (m) materials.add(m);
      });
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => {
    const std = m as THREE.MeshStandardMaterial;
    if (std.map && !std.map.userData?.sharedTexture) std.map.dispose();
    if (std.bumpMap && !std.bumpMap.userData?.sharedTexture) std.bumpMap.dispose();
    if (std.normalMap && !std.normalMap.userData?.sharedTexture) std.normalMap.dispose();
    m.dispose();
  });
}
