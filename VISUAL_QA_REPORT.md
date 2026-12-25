# HeritageX — Architectural Geometry Reconstruction & 75-Monument QA Report

**Date:** 2026-12-23  
**Scope:** Fundamental architectural geometry, proportion, silhouette, world-scale UV normalization, and Sobel normal-map reconstruction across all 75 monument-specific procedural Three.js models (`src/components/three/textures.ts`, `helpers.ts`, `proceduralModels.ts`, `modelsSeed27.ts`, `modelsExpanded36.ts`, and `Monument3DViewer.tsx`).

> **Honest Inspection Disclosure:** Live WebGL browser screenshot capture was **not** performed because no Chromium/Playwright browser binary is installed in this container (`/root/.cache/ms-playwright` contains only `b` and `daemon`). All findings below are **engineering geometry, material, UV, and runtime audits** verified via `vite build`, `tsc --noEmit`, and headless `npx tsx` inspection across all 75 models. All 75 models remain explicitly labeled **"Illustrative Architectural Reconstruction"** (never LiDAR or photogrammetry scans).

---

## Platform-Wide Architectural Upgrades Verified

1. **512×512 Procedural PBR + Tangent-Space Normal Map Engine (`src/components/three/textures.ts`)**:
   - Upgraded **24** seamless SSR/Node-safe procedural textures (`map` in `SRGBColorSpace`, linear `bumpMap`, and Sobel **tangent-space `normalMap`** generated from height canvas), adding `stainedGlass` and `verdigris`.
   - `repeat` normalized to `[1, 1]` so `applyWorldBoxUVs()` maintains consistent physical masonry block scale across every wall, plinth, bastion, and extrusion.
   - Mipmaps (`LinearMipmapLinearFilter`) and max anisotropy applied across `map`, `bumpMap`, and `normalMap`.
   - Shared textures tagged `userData.sharedTexture = true` and protected from accidental disposal.
2. **Architectural Geometry & Sculpting Primitives (`src/components/three/helpers.ts`)**:
   - `applyWorldBoxUVs(geo, 2.8)` auto-applied to textured `BoxGeometry` and `ExtrudeGeometry` meshes (honoring `mesh.userData.skipAutoUV === true` on clock dials).
   - Bevelled wall blocks (`addBeveledBox`), stepped moulded plinths (`addMouldedPlinth`), cornice bands (`addCorniceBand`), chamfered octagons (`makeChamferedOctagon`), 5-foil `'cusped'` Mughal/Rajput arches, recessed mullioned window bays (`addWindowBay`), rose tracery windows (`addRoseWindow`), clustered Gothic/temple columns (`addClusteredPillar`), star-fluted shafts (`makeStarFlutedShaft`), semi-octagonal jharokhas (`addJharokhaBay`).
   - Continuous sculpted horseshoe cliff arc (`makeContinuousCliffArc`) and irregular contoured mesas (`makeContouredMesa`).
   - Ribbed glazed vaulted train sheds (`makeVaultedTrainShed`) and sculpted silhouettes for elephants (`makeSculptedElephant`), horses (`makeSculptedHorse`), and Nandi bulls (`makeSculptedNandi`).
   - Upgraded `makeNagaraSpire` (13 bevelled ratha layers), `makeDravidianVimana` (bevelled tiers, cornices, corner kutas, mid-edge barrel salas, onion kumbham), `makeGopuram` (pilaster reliefs), `makeMughalMinaret` (bevelled square plinth), and `addFortPerimeterRing` (battered tapered bastions + collars + bevelled curtain walls).
3. **Viewer Render-Mode & Lighting Sync (`src/components/Monument3DViewer.tsx`)**:
   - `applyRenderMode()` snapshots, clears, and restores `mat.normalMap` (`mesh.userData.origNormalMap`) alongside `origMap` and `origBumpMap` across **Solid 3D**, **Wireframe**, and **Massing** modes with camera locked in sync.
   - Tuned `RoomEnvironment` IBL `environmentIntensity = 0.76` and `sun.shadow.normalBias = 0.025` to highlight bevelled masonry edges and Sobel relief without shadow acne.
4. **Automated Build, Lint & Headless Runtime Verification**:
   - `vite build`: **PASS**
   - `tsc --noEmit`: **PASS**
   - Headless `npx tsx` 75-monument audit: **`ok: 75, bad: 0, total: 75, nanIssues: 0, groundingIssues: 0, warnCount: 0, errors: []`**
   - Total geometry complexity: **`7,498` meshes / `636,230` triangles** (avg **`8,483` tris**, range **`538` – `59,672`** — nearly 2× the previous `4,402` avg tris).
   - Architectural invariants:
     - `rani-ki-vav` open pit top: **`rkvBlockingTop: 0`**
     - `charminar` open 4-way center crossing: **`chCenterBlock: 0`**
     - `csmt-mumbai` clock dials preserving UV mapping: **`csmtSkipUV: 4`**
     - `ajanta-caves` continuous horseshoe cliff `BufferGeometry`: **`ajantaCustomCliff: 1`** (`BufferGeometry: 2`)
     - `qutb-minar` bevelled star-fluted `ExtrudeGeometry` tiers: **`ExtrudeGeometry: 3`**
     - `taj-mahal` (`ExtrudeGeometry: 74, LatheGeometry: 15`) & `humayuns-tomb` (`ExtrudeGeometry: 7, LatheGeometry: 5`) chamfered-octagon extrusions confirmed
     - `hawa-mahal` faceted curved jharokha composition: **`ExtrudeGeometry: 71, LatheGeometry: 5`**
     - `hoysaleswara-temple-halebidu` twin stellate platforms: **`ExtrudeGeometry: 11`**
   - `disposeObject3D()` executed cleanly across all 75 models without errors or shared-texture disposal.
   - Strict 1:1 `MONUMENT_ASSETS` mapping: **`75 / 75`** (`4` verified repo photos, `71` strictly `Photos Pending`).

---

## Measured Geometry & Key Upgrade Notes — All 75 Monuments

| # | Monument ID | Meshes | Tris | Delta vs Baseline Tris | Key Reconstructed Features |
|---|---|---:|---:|---:|---|
| 1 | `taj-mahal` | 366 | 59,672 | +19,408 | Chamfered-octagon Makrana marble body, extruded ogee pishtaqs, ribbed onion dome, cypress charbagh |
| 2 | `ajanta-caves` | 235 | 12,724 | +3,718 | Continuous sculpted horseshoe cliff arc, chaitya sun-windows, recessed stupas, Sahyadri canopy |
| 3 | `ellora-caves-kailasa` | 479 | 20,388 | +18,852 | Sculpted monolithic elephants, rock-cut trench cliffs, bridged Nandi hall, kuta vimana |
| 4 | `raigad-fort` | 76 | 6,268 | +3,332 | Irregular contoured mesa, battered bastion ring, cutout Nagarkhana arch, coronation Raj Sabha |
| 5 | `amber-fort` | 78 | 15,572 | +5,424 | Contoured Aravalli hill, Maota Lake & Kesar Kyari island, arched Diwan-i-Aam, Ganesh Pol |
| 6 | `hampi-group-of-monuments` | 141 | 11,672 | +5,456 | Sculpted granite boulders, 4 spoked chariot wheels, sculpted elephants, musical mandapa |
| 7 | `konark-sun-temple` | 113 | 17,188 | +2,340 | 12 spoked chariot wheels, sculpted rearing horses, bevelled jagamohana & amalaka |
| 8 | `ramappa-temple` | 210 | 8,368 | +7,256 | Stellate star plinth, polished dolerite clustered pillars, porous brick Dravidian vimana |
| 9 | `brihadisvara-temple` | 255 | 9,316 | +7,912 | Sculpted entrance gopuram, Nandi bull pavilion, 11-tier bevelled Srivimana w/ kutas & salas |
| 10 | `great-stupa-sanchi` | 89 | 10,688 | +2,536 | 4 triple-architrave Toranas w/ volutes, double sopana stairs, instanced vedika posts |
| 11 | `red-fort-complex` | 120 | 19,196 | +5,056 | Battered merlon curtain walls, moat, cutout Lahori Gate arch, arched Diwan-i-Aam |
| 12 | `rani-ki-vav` | 113 | 4,340 | +2,648 | Open-top 7-level descending galleries, bevelled retainers, circular rippling well shaft |
| 13 | `lepakshi-veerabhadra-temple` | 207 | 8,068 | +7,208 | Hanging pillar gap, clustered Kalyana mandapa colonnade, sculpted monolithic Nandi |
| 14 | `ita-fort` | 49 | 3,216 | +1,664 | Contoured brick ridge mesa, battered bastions, 3 cutout arched brick gates |
| 15 | `rang-ghar` | 42 | 12,904 | +9,696 | Dual-storey open Ahom arcades, upright inverted-boat roof, finials |
| 16 | `mahabodhi-temple-complex` | 293 | 8,600 | +3,576 | Pyramidal spire + 4 replica Nagara spires, ribbed amalaka, Bodhi tree canopy |
| 17 | `lakshmana-temple` | 94 | 2,516 | +1,364 | Moulded jagati, 13-layer bevelled pancharatha Nagara shikhara, sculpted portal |
| 18 | `basilica-of-bom-jesus` | 43 | 3,752 | +3,024 | Porous red laterite + dark basalt facade, rose tracery window, recessed round portals |
| 19 | `rakhigarhi-archaeological-site` | 33 | 1,316 | +828 | Contoured mound mesa, excavated hollow brick room enclosures, baked-brick drains |
| 20 | `kangra-fort` | 74 | 3,032 | +1,564 | Contoured river-spur mesa, ascending cutout arched gate sequence, hilltop Nagara shrine |
| 21 | `navratangarh-fort` | 37 | 8,796 | +2,032 | Battered bastion ring, multi-storey palace, onion-domed turrets, stepped tank |
| 22 | `mattancherry-palace` | 71 | 992 | +760 | Moulded nalukettu wings, mullioned recessed window bays, Mangalore-tile hip roofs |
| 23 | `khajuraho-group-of-monuments` | 580 | 15,172 | +6,624 | Moulded jagati, ascending mandapas, clustered bevelled urushringa spires |
| 24 | `kangla-fort` | 34 | 5,792 | +1,892 | Moat, merlon brick walls, arched white gate, Kangla Sha twin pillars, gold-domed shrine |
| 25 | `nartiang-durga-temple` | 15 | 640 | +464 | Contoured ridge mesa, terracotta hip roof, lime-plaster sanctum, Jaintia menhirs |
| 26 | `vangchhia-archaeological-site` | 31 | 1,364 | +1,028 | Contoured highland terraced mesa, carved sandstone menhir rows |
| 27 | `kachari-ruins` | 24 | 4,896 | +972 | Signature mushroom pillars, V-bifurcated monoliths, cutout arch gate |
| 28 | `gobindgarh-fort` | 75 | 10,620 | +2,292 | Moat, battered brick fort, golden-finial corner chhatris, arched Nalwa Gate |
| 29 | `rabdentse-ruins` | 35 | 1,212 | +536 | Contoured ridge mesa, stone palace ruins, 3 white-and-gold Namgyal chortens |
| 30 | `neermahal` | 32 | 16,648 | +5,388 | Rudrasagar Lake, cusped arched gallery facade, ribbed central dome, jetty |
| 31 | `kedarnath-temple` | 72 | 2,144 | +956 | Contoured snow-fringed mesa, Garhwal-Nagara ashlar spire, Bhim Shila boulder |
| 32 | `bishnupur-terracotta-temples` | 28 | 8,556 | +6,016 | 4-sided triple-arched terracotta facades, drooping curved bangla roof, pancharatna turrets |
| 33 | `martand-sun-temple` | 135 | 4,628 | +3,876 | Peristyle colonnade, extruded Kashmiri trefoil arch sanctuary & gate |
| 34 | `leh-palace` | 224 | 3,120 | +2,580 | Contoured cliff mesa, tapered 9-storey Tibetan body, recessed window grid, crimson frieze |
| 35 | `arikamedu-archaeological-site` | 27 | 1,380 | +336 | Hollow brick port warehouses, riverfront dyeing tanks, curved coconut palm |
| 36 | `diu-fort` | 29 | 1,780 | +740 | Contoured headland mesa, battered sea ramparts, red-white lighthouse, chapel |
| 37 | `cellular-jail` | 335 | 36,500 | +35,484 | Cylindrical panopticon tower, 3 radiating wings with recessed arched cell bays |
| 38 | `minicoy-lighthouse` | 33 | 2,228 | +16 | Contoured coral-atoll mesa, turquoise lagoon, glowing lantern tower, palms |
| 39 | `capitol-complex-chandigarh` | 23 | 1,000 | +592 | Board-formed béton brut concrete, brise-soleil louvers, High Court baffles, Open Hand |
| 40 | `elephanta-caves` | 38 | 1,424 | +612 | Contoured basalt headland mesa, recessed colonnaded hall, Trimurti triad relief |
| 41 | `csmt-mumbai` | 208 | 23,436 | +16,248 | Gable porch, rose tracery window, drum arcade, spirelets, 4 `skipAutoUV` clock dials, twin ribbed glazed train sheds |
| 42 | `bhimbetka-rock-shelters` | 22 | 908 | +64 | Contoured quartzite massif overhang, ochre/chalk rock-art panels, winding trail |
| 43 | `gwalior-fort` | 34 | 19,916 | +2,988 | Contoured sandstone cliff mesa, glazed turquoise `blueTile` friezes, ribbed golden domes |
| 44 | `agra-fort` | 32 | 3,768 | +1,136 | Crescent red-sandstone battered ring, cutout Amar Singh Gate, marble Musamman Burj |
| 45 | `fatehpur-sikri` | 206 | 14,980 | +5,708 | Monumental Buland Darwaza arch, 5-storey Panch Mahal, white Salim Chishti tomb |
| 46 | `sarnath-dhamek-stupa` | 13 | 2,268 | +592 | Carved sandstone lower drum w/ 8 Gupta niches, upper brick cylinder & dome |
| 47 | `humayuns-tomb` | 88 | 16,660 | +3,112 | Chamfered-octagon red/marble body, extruded pishtaqs, ribbed double dome, charbagh |
| 48 | `qutb-minar` | 16 | 3,172 | +1,988 | 5-storey star-fluted extruded red/buff/marble tapered shaft, balconies, Iron Pillar |
| 49 | `mehrangarh-fort` | 66 | 13,012 | +7,132 | Contoured sheer cliff mesa, cantilevered octagonal jharokhas, bastion chhatris |
| 50 | `chittorgarh-fort` | 27 | 2,728 | +760 | Contoured plateau mesa, 9-storey carved Vijay Stambha w/ chhatri, Gaumukh pool |
| 51 | `jaisalmer-fort` | 91 | 3,272 | +1,108 | Contoured Trikuta hill mesa, golden limestone double bastion apron, living-fort cluster |
| 52 | `jantar-mantar-jaipur` | 22 | 3,292 | +820 | Stepped marble Samrat Yantra gnomon, curved quadrants, sunken Jai Prakash bowls |
| 53 | `hawa-mahal` | 186 | 14,952 | +8,196 | 5-storey curved faceted pink honeycomb, octagonal `jali` jharokha bays, bangla crests |
| 54 | `dholavira-harappan-city` | 26 | 1,016 | +704 | Hollow fortified citadel enclosure, North Gateway piers, stepped reservoirs |
| 55 | `sun-temple-modhera` | 59 | 1,792 | +1,400 | Hollow stepped Surya Kund water tank, Kirti Torana pillars, pillared Sabhamandapa |
| 56 | `pattadakal-monuments` | 124 | 5,192 | +3,912 | Bevelled Virupaksha Dravidian vimana & Galaganatha Nagara spire side-by-side |
| 57 | `hoysaleswara-temple-halebidu` | 16 | 3,328 | +3,136 | Twin stellate extruded soapstone jagati platforms, connecting corridor, Nandi halls |
| 58 | `mysore-palace` | 41 | 23,244 | +10,444 | Dual-storey cusped Durbar colonnades, ribbed gilded central dome, pink marble domes |
| 59 | `shore-temple-mamallapuram` | 130 | 7,296 | +6,544 | Moulded seafront granite platform, twin bevelled pyramidal Pallava vimanas |
| 60 | `meenakshi-amman-temple` | 316 | 11,144 | +8,928 | 4 polychrome pilastered gopurams w/ sala crests, twin golden vimanas, Lotus tank |
| 61 | `golconda-fort` | 42 | 2,544 | +1,256 | Contoured granite hill mesa, 3 concentric rampart tiers, summit Bala Hissar Baradari |
| 62 | `charminar` | 55 | 22,052 | +11,744 | Open 4-way crossing arches, upper arched mosque gallery, 4 lotus-domed minarets |
| 63 | `nalanda-mahavihara` | 22 | 856 | +496 | Stepped Great Stupa Site 3 w/ votive stupas, hollow vihara quadrangles |
| 64 | `jagannath-temple-puri` | 73 | 2,340 | +1,024 | Meghanada wall, axial Kalinga halls, soaring whitewashed Rekha Deula & Nilachakra |
| 65 | `moidams-charaideo` | 31 | 5,520 | +1,728 | 3 vaulted grass-clad Tai-Ahom mounds, octagonal brick enclosures, chao-chali finials |
| 66 | `kamakhya-temple` | 19 | 6,468 | +1,296 | Axial Nilachal domes, red-ribbed curved beehive sanctum dome & gold finials |
| 67 | `victoria-memorial` | 109 | 17,172 | +4,008 | Moulded Makrana marble body, ribbed dome w/ bronze Angel finial, 4 chhatris, pool |
| 68 | `santiniketan` | 25 | 538 | +176 | Translucent stained-glass Upasana Griha w/ terracotta hip roof, Uttarayana pavilion |
| 69 | `harmandir-sahib` | 61 | 14,776 | +2,932 | Hammered `goldLeaf` sanctuary & ribbed lotus dome in rippling Amrit Sarovar |
| 70 | `se-cathedral-goa` | 38 | 2,752 | +2,392 | Wide whitewashed Tuscan basilica, mullioned bays, terracotta gable, Golden Bell Tower |
| 71 | `bekal-fort` | 45 | 2,856 | +752 | Contoured coastal mesa, red laterite keyhole sea fort, Kothalam tower, palms |
| 72 | `hidimba-devi-temple` | 34 | 668 | +172 | 3-tier slate-shingle deodar pagoda roofs, brass apex cone, tall cedar grove |
| 73 | `hemis-monastery` | 119 | 2,204 | +1,540 | Contoured gorge mesa, Drukpa gompa, crimson friezes, recessed Tibetan window grid |
| 74 | `pari-mahal` | 45 | 5,828 | +0 | 6 descending Mughal arched terrace arcades, summit pavilion, Dal Lake pool |
| 75 | `bhoramdeo-temple` | 69 | 1,844 | +848 | High moulded jagati plinth, hipped mandapa roof, bevelled pancharatha Nagara shikhara |

---

## Aggregate Summary & Recommended Live Browser Check
- **Models Verified (Headless Runtime):** `75 / 75` (`100%`)
- **Total Meshes / Triangles:** `7,498` meshes · `636,230` triangles · avg `8,483` tris (range `538` – `59,672`)
- **Build / TypeScript / Geometry / Runtime Warnings:** Zero (`vite build` PASS, `tsc --noEmit` PASS, `nanIssues: 0`, `groundingIssues: 0`, `warnCount: 0`)
- **Recommended Manual Visual Check:** Open the live HeritageX preview in a WebGL-capable browser and inspect **CSMT Mumbai**, **Ajanta Caves**, **Taj Mahal**, **Humayun's Tomb**, **Hawa Mahal**, **Qutb Minar**, **Ellora Kailasa**, **Raigad Fort**, **Konark Sun Temple**, **Ramappa**, **Hoysaleswara**, **Cellular Jail**, and **Charminar** across **Solid 3D**, **Wireframe**, and **Massing** modes to verify normal-map relief strength, masonry tiling scale, shadow bias, and camera framing.
