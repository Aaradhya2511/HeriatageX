import { normalizeStateName } from '../allStatesData.ts';

/**
 * Convert any Indian State/UT name or alias into a stable Firestore document slug.
 * Example: "Jammu and Kashmir" -> "jammu-and-kashmir", "Maharashtra" -> "maharashtra".
 */
export function toStateId(stateName: string): string {
  const canonical = normalizeStateName(stateName);
  return canonical
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
