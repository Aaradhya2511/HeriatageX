import { ALL_STATE_NAMES, getStateProfile, normalizeStateName } from '../allStatesData.ts';
import { SEED_MONUMENTS } from './monumentsSeed.ts';
import { EXPANDED_MONUMENTS } from './monumentsExpanded.ts';
import { MONUMENT_ASSETS, getMonumentAsset, getAssetCoverageStats } from './monumentAssets.ts';
import { HERITAGE_SOURCES, getSourceById, getSourcesByIds } from './sources.ts';
import { toStateId, slugifyId } from './helpers.ts';
import {
  HeritageMonumentRecord,
  HeritageStateSummary,
  MonumentCategory,
} from './types.ts';

export * from './types.ts';
export {
  HERITAGE_SOURCES,
  getSourceById,
  getSourcesByIds,
  MONUMENT_ASSETS,
  getMonumentAsset,
  getAssetCoverageStats,
  toStateId,
  slugifyId,
};

/**
 * Combined verified catalogue:
 * 36 exact anchor seed records (1 per State/UT) + 39 expanded monuments = 75 total.
 */
export const ALL_HERITAGE_MONUMENTS: HeritageMonumentRecord[] = [
  ...SEED_MONUMENTS,
  ...EXPANDED_MONUMENTS,
];

const BY_ID_MAP = new Map<string, HeritageMonumentRecord>();
const BY_STATE_ID_MAP = new Map<string, HeritageMonumentRecord[]>();

for (const record of ALL_HERITAGE_MONUMENTS) {
  if (BY_ID_MAP.has(record.id)) {
    console.warn(`[HeritageX] Duplicate monument ID detected: ${record.id}`);
    continue;
  }
  BY_ID_MAP.set(record.id, record);

  const list = BY_STATE_ID_MAP.get(record.stateId) || [];
  list.push(record);
  BY_STATE_ID_MAP.set(record.stateId, list);
}

/** Strict state-scoped lookup: returns ONLY monuments belonging to the requested State/UT. */
export function getMonumentsByState(stateNameOrId: string): HeritageMonumentRecord[] {
  const canonical = normalizeStateName(stateNameOrId);
  const stateId = toStateId(canonical);
  return BY_STATE_ID_MAP.get(stateId) || BY_STATE_ID_MAP.get(stateNameOrId.toLowerCase()) || [];
}

/** Strict ID lookup: returns exact monument or undefined (never substitutes another monument). */
export function getMonumentById(monumentId: string): HeritageMonumentRecord | undefined {
  return BY_ID_MAP.get(monumentId);
}

/** Returns all 36 States & UTs with live monument, UNESCO, and 3D-ready counts. */
export function getStatesWithHeritageCounts(): HeritageStateSummary[] {
  return ALL_STATE_NAMES.map((name) => {
    const profile = getStateProfile(name);
    const stateId = toStateId(name);
    const monuments = getMonumentsByState(stateId);
    return {
      stateId,
      name,
      region: profile.region,
      type: profile.type,
      monumentCount: monuments.length,
      unescoCount: monuments.filter((m) => m.protectionStatus.includes('UNESCO')).length,
      modelReadyCount: monuments.filter((m) => getMonumentAsset(m.id).modelType !== 'unavailable').length,
    };
  });
}

export const ALL_MONUMENT_CATEGORIES: MonumentCategory[] = [
  'Forts & Citadels',
  'Palaces & Royal Residences',
  'Temples & Religious Complexes',
  'Mosques, Churches & Monasteries',
  'Caves & Rock-Cut Architecture',
  'Tombs & Memorials',
  'Ancient Cities & Archaeological Sites',
  'Stepwells, Observatories & Water Structures',
  'Colonial & Historic Railway',
  'Modernist Civic Architecture',
  'Living Cultural Heritage',
];

export function getKnowledgeBaseStats() {
  const assetStats = getAssetCoverageStats();
  const statesCovered = new Set(ALL_HERITAGE_MONUMENTS.map((m) => m.stateId)).size;
  return {
    totalMonuments: ALL_HERITAGE_MONUMENTS.length,
    anchorRecords: SEED_MONUMENTS.length,
    expandedRecords: EXPANDED_MONUMENTS.length,
    statesAndUtsCovered: statesCovered,
    unescoSites: ALL_HERITAGE_MONUMENTS.filter((m) => m.protectionStatus.includes('UNESCO')).length,
    ...assetStats,
    monumentsMissing3D: ALL_HERITAGE_MONUMENTS.length - (assetStats.gltfModels + assetStats.proceduralReconstructions),
    monumentsMissingPhotos: ALL_HERITAGE_MONUMENTS.length - assetStats.monumentsWithPhotos,
  };
}
