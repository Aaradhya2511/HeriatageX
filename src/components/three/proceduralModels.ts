import * as THREE from 'three';
import { ProceduralModelId } from '../../data/heritage/types.ts';
import { applyWorldBoxUVs, batchGroupMeshesByMaterial } from './helpers.ts';
import { prewarmTexturesAsync, TextureKey, yieldToMain } from './textures.ts';
import {
  CameraPresetPoint,
  InteriorLightSpec,
  forceDisposeObject3D,
  getCachedMonument,
  isGroupInMonumentCache,
  resetGroupToSolidMode,
  setCachedMonument,
} from './monumentCache.ts';

export type { CameraPresetPoint, InteriorLightSpec } from './monumentCache.ts';

export interface MonumentLoadProgress {
  stage: 'cache' | 'module' | 'textures' | 'geometry' | 'finalize';
  detail: string;
  completed?: number;
  total?: number;
}

export interface LoadedProceduralAsset {
  group: THREE.Group;
  getPresets?: (shift: THREE.Vector3) => Record<string, CameraPresetPoint>;
  getInteriorLights?: (shift: THREE.Vector3) => InteriorLightSpec[];
  fromCache: boolean;
}

const CORE_11_IDS: ReadonlySet<ProceduralModelId> = new Set([
  'taj-mahal',
  'raigad-fort',
  'amber-fort',
  'hampi-group-of-monuments',
  'konark-sun-temple',
  'ramappa-temple',
  'brihadisvara-temple',
  'great-stupa-sanchi',
  'red-fort-complex',
  'rani-ki-vav',
]);

const SEED_27_IDS: ReadonlySet<ProceduralModelId> = new Set([
  'lepakshi-veerabhadra-temple',
  'ita-fort',
  'rang-ghar',
  'mahabodhi-temple-complex',
  'lakshmana-temple',
  'basilica-of-bom-jesus',
  'rakhigarhi-archaeological-site',
  'kangra-fort',
  'navratangarh-fort',
  'mattancherry-palace',
  'khajuraho-group-of-monuments',
  'kangla-fort',
  'nartiang-durga-temple',
  'vangchhia-archaeological-site',
  'kachari-ruins',
  'gobindgarh-fort',
  'rabdentse-ruins',
  'neermahal',
  'kedarnath-temple',
  'bishnupur-terracotta-temples',
  'martand-sun-temple',
  'leh-palace',
  'arikamedu-archaeological-site',
  'diu-fort',
  'cellular-jail',
  'minicoy-lighthouse',
  'capitol-complex-chandigarh',
]);

const EXPANDED_34_IDS: ReadonlySet<ProceduralModelId> = new Set([
  'bhimbetka-rock-shelters',
  'gwalior-fort',
  'agra-fort',
  'fatehpur-sikri',
  'sarnath-dhamek-stupa',
  'humayuns-tomb',
  'qutb-minar',
  'mehrangarh-fort',
  'chittorgarh-fort',
  'jaisalmer-fort',
  'jantar-mantar-jaipur',
  'hawa-mahal',
  'dholavira-harappan-city',
  'sun-temple-modhera',
  'pattadakal-monuments',
  'hoysaleswara-temple-halebidu',
  'mysore-palace',
  'shore-temple-mamallapuram',
  'meenakshi-amman-temple',
  'golconda-fort',
  'charminar',
  'nalanda-mahavihara',
  'jagannath-temple-puri',
  'moidams-charaideo',
  'kamakhya-temple',
  'victoria-memorial',
  'santiniketan',
  'harmandir-sahib',
  'se-cathedral-goa',
  'bekal-fort',
  'hidimba-devi-temple',
  'hemis-monastery',
  'pari-mahal',
  'bhoramdeo-temple',
]);

export const PROCEDURAL_MODEL_IDS: ProceduralModelId[] = [
  'ajanta-caves',
  'elephanta-caves',
  'ellora-caves-kailasa',
  'csmt-mumbai',
  ...CORE_11_IDS,
  ...SEED_27_IDS,
  ...EXPANDED_34_IDS,
];
export const PROCEDURAL_MODEL_COUNT = PROCEDURAL_MODEL_IDS.length;

/**
 * Known heavy procedural PBR texture maps per monument so Canvas2D + Sobel normal generation
 * runs cooperatively one texture per frame yield before mesh construction starts.
 */
const PROCEDURAL_TEXTURE_HINTS: Partial<Record<ProceduralModelId, TextureKey[]>> = {
  'ajanta-caves': [
    'ajantaRock',
    'basalt',
    'carvedStone',
    'granite',
    'ajantaMural',
    'ajantaCeiling',
    'goldLeaf',
    'ajantaAgedPlaster',
    'ajantaPadmapani',
    'ajantaVajrapani',
    'ajantaJataka',
    'ajantaCeilingCoffer',
    'water',
  ],
  'elephanta-caves': ['elephantaBasalt', 'elephantaCarved', 'elephantaSculpt', 'water'],
  'csmt-mumbai': [
    'buffSandstone',
    'marble',
    'basalt',
    'granite',
    'redSandstone',
    'slateRoof',
    'timber',
    'grass',
    'sand',
    'clockFace',
    'stainedGlass',
  ],
  'taj-mahal': ['marble', 'redSandstone', 'goldLeaf', 'water', 'grass', 'buffSandstone'],
  'ellora-caves-kailasa': ['elloraBasalt', 'elloraCarved', 'elloraSculpt'],
  'raigad-fort': ['basalt', 'grass', 'granite', 'redSandstone', 'water'],
  'amber-fort': ['buffSandstone', 'pinkSandstone', 'marble', 'basalt', 'grass', 'water', 'goldLeaf', 'jaliScreen'],
  'hampi-group-of-monuments': ['granite', 'carvedStone', 'sand'],
  'konark-sun-temple': ['carvedStone', 'ashlarDark', 'buffSandstone', 'sand'],
  'ramappa-temple': ['carvedStone', 'ashlarDark', 'brick', 'grass'],
  'brihadisvara-temple': ['granite', 'carvedStone', 'goldLeaf', 'sand'],
  'great-stupa-sanchi': ['buffSandstone', 'carvedStone', 'grass'],
  'red-fort-complex': ['redSandstone', 'marble', 'goldLeaf', 'grass', 'water'],
  'rani-ki-vav': ['carvedStone', 'buffSandstone', 'water', 'sand'],
};

/**
 * Normalize BoxGeometry/ExtrudeGeometry UVs, optionally merge static meshes by material,
 * ground bottom-center pivot to (0, 0, 0), and snapshot PBR properties for Solid/Wireframe/Massing switching.
 */
export function finalizeProceduralGroup(rawGroup: THREE.Group, modelId: ProceduralModelId): THREE.Group {
  const group = rawGroup.userData.alreadyBatched
    ? rawGroup
    : batchGroupMeshesByMaterial(rawGroup, `monument-${modelId}`);
  group.name = `monument-${modelId}`;

  // Ensure any remaining unmerged BoxGeometry/ExtrudeGeometry meshes have world-scale UVs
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

/**
 * Dynamically load, prewarm textures cooperatively, build, finalize, and LRU-cache a procedural monument.
 * Only downloads/parses the chunk belonging to the requested monument instead of loading all 75 models upfront.
 */
export async function loadProceduralMonumentAsync(
  modelId: ProceduralModelId,
  options: {
    onProgress?: (info: MonumentLoadProgress) => void;
    isCancelled?: () => boolean;
  } = {}
): Promise<LoadedProceduralAsset | null> {
  const { onProgress, isCancelled } = options;

  // 1. Instant LRU cache hit for recently visited monuments
  const cached = getCachedMonument(modelId);
  if (cached) {
    resetGroupToSolidMode(cached.group);
    onProgress?.({ stage: 'cache', detail: 'Restoring cached 3D monument geometry...' });
    return {
      group: cached.group,
      getPresets: cached.getPresets,
      getInteriorLights: cached.getInteriorLights,
      fromCache: true,
    };
  }

  // 2. Cooperatively pre-build heavy procedural PBR textures 1 per frame yield
  const textureHints = PROCEDURAL_TEXTURE_HINTS[modelId];
  if (textureHints && textureHints.length > 0) {
    onProgress?.({
      stage: 'textures',
      detail: 'Preparing surface materials & bump maps...',
      completed: 0,
      total: textureHints.length,
    });
    await prewarmTexturesAsync(
      textureHints,
      (completed, total) => {
        onProgress?.({
          stage: 'textures',
          detail: `Preparing surface textures (${completed}/${total})...`,
          completed,
          total,
        });
      },
      isCancelled
    );
    if (isCancelled?.()) return null;
  }

  // 3. Dynamically import ONLY the required monument chunk
  onProgress?.({ stage: 'module', detail: 'Loading monument 3D module...' });
  await yieldToMain();
  if (isCancelled?.()) return null;

  let builtGroup: THREE.Group | null = null;
  let getPresets: LoadedProceduralAsset['getPresets'];
  let getInteriorLights: LoadedProceduralAsset['getInteriorLights'];

  if (modelId === 'ajanta-caves') {
    const mod = await import('./ajantaModel.ts');
    if (isCancelled?.()) return null;
    getPresets = mod.getAjantaPresets;
    getInteriorLights = mod.getAjantaInteriorLights;
    onProgress?.({ stage: 'geometry', detail: 'Carving Ajanta Caves gorge & shrines...' });
    builtGroup = await mod.buildAjantaMonumentAsync(
      (detail) => onProgress?.({ stage: 'geometry', detail }),
      isCancelled
    );
  } else if (modelId === 'elephanta-caves') {
    const mod = await import('./elephantaModel.ts');
    if (isCancelled?.()) return null;
    getPresets = mod.getElephantaPresets;
    getInteriorLights = mod.getElephantaInteriorLights;
    onProgress?.({ stage: 'geometry', detail: 'Excavating Elephanta Great Cave...' });
    builtGroup = await mod.buildElephantaMonumentAsync(
      (detail) => onProgress?.({ stage: 'geometry', detail }),
      isCancelled
    );
  } else if (modelId === 'ellora-caves-kailasa') {
    const mod = await import('./elloraModel.ts');
    if (isCancelled?.()) return null;
    getPresets = mod.getElloraPresets;
    getInteriorLights = mod.getElloraInteriorLights;
    onProgress?.({ stage: 'geometry', detail: 'Excavating Kailasa Temple monolith...' });
    builtGroup = await mod.buildElloraMonumentAsync(
      (detail) => onProgress?.({ stage: 'geometry', detail }),
      isCancelled
    );
  } else if (modelId === 'csmt-mumbai') {
    const mod = await import('./csmtModel.ts');
    if (isCancelled?.()) return null;
    onProgress?.({ stage: 'geometry', detail: 'Constructing CSMT Gothic architecture...' });
    builtGroup = await mod.buildCSMTMonumentAsync(
      (detail) => onProgress?.({ stage: 'geometry', detail }),
      isCancelled
    );
  } else if (CORE_11_IDS.has(modelId)) {
    const mod = await import('./modelsCore11.ts');
    if (isCancelled?.()) return null;
    onProgress?.({ stage: 'geometry', detail: 'Constructing architectural geometry...' });
    await yieldToMain();
    if (isCancelled?.()) return null;
    const builder = mod.CORE_11_BUILDERS[modelId as keyof typeof mod.CORE_11_BUILDERS];
    if (!builder) throw new Error(`Missing monument builder for ${modelId}`);
    builtGroup = builder();
  } else if (SEED_27_IDS.has(modelId)) {
    const mod = await import('./modelsSeed27.ts');
    if (isCancelled?.()) return null;
    onProgress?.({ stage: 'geometry', detail: 'Constructing architectural geometry...' });
    await yieldToMain();
    if (isCancelled?.()) return null;
    const builder = mod.SEED_27_BUILDERS[modelId as keyof typeof mod.SEED_27_BUILDERS];
    if (!builder) throw new Error(`Missing monument builder for ${modelId}`);
    builtGroup = builder();
  } else if (EXPANDED_34_IDS.has(modelId)) {
    const mod = await import('./modelsExpanded36.ts');
    if (isCancelled?.()) return null;
    onProgress?.({ stage: 'geometry', detail: 'Constructing architectural geometry...' });
    await yieldToMain();
    if (isCancelled?.()) return null;
    const builder = mod.EXPANDED_36_BUILDERS[modelId as keyof typeof mod.EXPANDED_36_BUILDERS];
    if (!builder) throw new Error(`Missing monument builder for ${modelId}`);
    builtGroup = builder();
  } else {
    throw new Error(`Unknown procedural monument ID: ${modelId}`);
  }

  if (!builtGroup || isCancelled?.()) {
    if (builtGroup) forceDisposeObject3D(builtGroup);
    return null;
  }

  // 4. Finalize batching, UVs, pivot & PBR snapshots
  onProgress?.({ stage: 'finalize', detail: 'Finalizing meshes & lighting surfaces...' });
  await yieldToMain();
  if (isCancelled?.()) {
    forceDisposeObject3D(builtGroup);
    return null;
  }

  const group = finalizeProceduralGroup(builtGroup, modelId);

  setCachedMonument({
    modelId,
    group,
    getPresets,
    getInteriorLights,
  });

  return {
    group,
    getPresets,
    getInteriorLights,
    fromCache: false,
  };
}

/**
 * Safely dispose WebGL resources for uncached objects while preserving cached LRU monuments
 * and shared procedural PBR textures.
 */
export function disposeObject3D(obj: THREE.Object3D): void {
  if (isGroupInMonumentCache(obj)) {
    resetGroupToSolidMode(obj);
    obj.removeFromParent();
    return;
  }
  forceDisposeObject3D(obj);
}
