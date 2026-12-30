import * as THREE from 'three';
import { ProceduralModelId } from '../../data/heritage/types.ts';

export interface CameraPresetPoint {
  position: [number, number, number];
  target: [number, number, number];
}

export interface InteriorLightSpec {
  position: [number, number, number];
  color: number;
  intensity: number;
  distance: number;
}

export interface CachedMonumentEntry {
  modelId: ProceduralModelId;
  group: THREE.Group;
  getPresets?: (shift: THREE.Vector3) => Record<string, CameraPresetPoint>;
  getInteriorLights?: (shift: THREE.Vector3) => InteriorLightSpec[];
}

export const MAX_CACHED_MONUMENTS = 3;

const lruCache = new Map<ProceduralModelId, CachedMonumentEntry>();
const cachedGroupSet = new WeakSet<THREE.Object3D>();

/**
 * Dispose all geometries, materials, and non-shared textures on a 3D Object3D hierarchy.
 * Shared procedural PBR textures marked `userData.sharedTexture = true` stay alive in the
 * texture cache across monument switches.
 */
export function forceDisposeObject3D(obj: THREE.Object3D): void {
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

/** Reset cached monument materials back to Solid PBR defaults cleanly before storing/re-attaching. */
export function resetGroupToSolidMode(group: THREE.Object3D): void {
  group.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((raw) => {
      const mat = raw as THREE.MeshStandardMaterial;
      if (!mat || typeof mat.wireframe !== 'boolean') return;
      if (mesh.userData.origColor === undefined) return;
      mat.wireframe = false;
      mat.map = (mesh.userData.origMap ?? null) as THREE.Texture | null;
      mat.bumpMap = (mesh.userData.origBumpMap ?? null) as THREE.Texture | null;
      mat.normalMap = (mesh.userData.origNormalMap ?? null) as THREE.Texture | null;
      mat.color.setHex(mesh.userData.origColor);
      mat.roughness = mesh.userData.origRoughness ?? 0.8;
      mat.metalness = mesh.userData.origMetalness ?? 0.05;
      mat.emissive?.setHex(0x000000);
      mat.emissiveIntensity = 0;
      mat.needsUpdate = true;
    });
  });
}

export function getCachedMonument(modelId: ProceduralModelId): CachedMonumentEntry | undefined {
  const hit = lruCache.get(modelId);
  if (!hit) return undefined;
  // Refresh LRU recency order
  lruCache.delete(modelId);
  lruCache.set(modelId, hit);
  return hit;
}

export function setCachedMonument(entry: CachedMonumentEntry): void {
  const existing = lruCache.get(entry.modelId);
  if (existing) {
    lruCache.delete(entry.modelId);
    if (existing.group !== entry.group) {
      cachedGroupSet.delete(existing.group);
      forceDisposeObject3D(existing.group);
    }
  }

  lruCache.set(entry.modelId, entry);
  cachedGroupSet.add(entry.group);

  while (lruCache.size > MAX_CACHED_MONUMENTS) {
    const oldestKey = lruCache.keys().next().value;
    if (!oldestKey) break;
    const oldest = lruCache.get(oldestKey);
    lruCache.delete(oldestKey);
    if (oldest) {
      cachedGroupSet.delete(oldest.group);
      forceDisposeObject3D(oldest.group);
    }
  }
}

export function isGroupInMonumentCache(obj: THREE.Object3D | null | undefined): boolean {
  if (!obj) return false;
  return cachedGroupSet.has(obj);
}

export function getMonumentCacheSize(): number {
  return lruCache.size;
}

export function getMonumentCacheKeys(): ProceduralModelId[] {
  return Array.from(lruCache.keys());
}

export function clearMonumentCache(): void {
  lruCache.forEach((entry) => {
    cachedGroupSet.delete(entry.group);
    forceDisposeObject3D(entry.group);
  });
  lruCache.clear();
}
