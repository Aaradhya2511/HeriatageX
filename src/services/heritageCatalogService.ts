import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../lib/firebase.ts';
import {
  HeritageMonumentRecord,
  getMonumentsByState,
  getMonumentById,
  toStateId,
} from '../data/heritage/index.ts';

export interface StateCatalogResult {
  stateId: string;
  monuments: HeritageMonumentRecord[];
  source: 'firestore' | 'bundled_seed';
  notice?: string;
}

const stateCache = new Map<string, StateCatalogResult>();

/**
 * Fetch heritage monuments strictly scoped to ONE State/UT.
 * Queries Firestore `/heritageStates/{stateId}/monuments` (max 100 docs per state).
 * If unseeded, offline, or denied by rules, falls back cleanly to the verified bundled seed.
 * Never loads monuments across all states at once.
 */
export async function fetchMonumentsForState(
  stateNameOrId: string,
  options: { skipFirestore?: boolean } = {}
): Promise<StateCatalogResult> {
  const stateId = toStateId(stateNameOrId);
  const cached = stateCache.get(stateId);
  if (cached) return cached;

  const bundled = getMonumentsByState(stateId);

  if (options.skipFirestore) {
    const result: StateCatalogResult = {
      stateId,
      monuments: bundled,
      source: 'bundled_seed',
    };
    stateCache.set(stateId, result);
    return result;
  }

  try {
    const colRef = collection(db, 'heritageStates', stateId, 'monuments');
    const q = query(colRef, limit(100));
    const snap = await getDocs(q);

    if (!snap.empty) {
      const firestoreItems: HeritageMonumentRecord[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as HeritageMonumentRecord;
        if (data && data.id && data.name) {
          firestoreItems.push({ ...data, stateId });
        }
      });

      if (firestoreItems.length > 0) {
        const result: StateCatalogResult = {
          stateId,
          monuments: firestoreItems,
          source: 'firestore',
        };
        stateCache.set(stateId, result);
        return result;
      }
    }

    const fallback: StateCatalogResult = {
      stateId,
      monuments: bundled,
      source: 'bundled_seed',
      notice: 'Showing verified bundled HeritageX catalogue for this state.',
    };
    stateCache.set(stateId, fallback);
    return fallback;
  } catch {
    const fallback: StateCatalogResult = {
      stateId,
      monuments: bundled,
      source: 'bundled_seed',
      notice: 'Offline or unseeded cloud catalogue — showing verified bundled HeritageX records.',
    };
    stateCache.set(stateId, fallback);
    return fallback;
  }
}

export function resolveMonumentForState(
  stateNameOrId: string,
  monumentId: string
): HeritageMonumentRecord | undefined {
  const stateId = toStateId(stateNameOrId);
  const found = getMonumentById(monumentId);
  if (found && found.stateId === stateId) return found;
  // Also allow resolving from cached Firestore results
  const cached = stateCache.get(stateId);
  return cached?.monuments.find((m) => m.id === monumentId);
}

export function clearHeritageCatalogCache() {
  stateCache.clear();
}
