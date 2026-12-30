export const USER_SELECTABLE_ROLES = [
  {
    value: 'Heritage Traveler & Citizen Scholar',
    label: 'Heritage Traveler & Citizen Scholar',
    description: 'Explore Indian monuments, cultural circuits, and living traditions.',
  },
  {
    value: 'Archaeologist & Epigraphist',
    label: 'Archaeologist & Epigraphist',
    description: 'Study rock-cut architecture, inscriptions, and archaeological sites.',
  },
  {
    value: 'GI Artisan & Master Weaver',
    label: 'GI Artisan & Master Weaver',
    description: 'Represent Geographical Indication crafts, handlooms, and regional guilds.',
  },
  {
    value: 'Museum Curator & Historian',
    label: 'Museum Curator & Historian',
    description: 'Document archival collections, iconography, and dynastic chronologies.',
  },
  {
    value: 'University Research Fellow',
    label: 'University Research Fellow',
    description: 'Conduct academic fieldwork, heritage conservation, and comparative research.',
  },
] as const;

export type UserSelectableRole = (typeof USER_SELECTABLE_ROLES)[number]['value'];

export const DEFAULT_USER_ROLE: UserSelectableRole = 'Heritage Traveler & Citizen Scholar';

const PRIVILEGED_ROLE_NAMES = new Set([
  'admin',
  'administrator',
  'superadmin',
  'super_admin',
  'super-admin',
  'moderator',
  'mod',
  'staff',
  'system',
  'owner',
  'root',
]);

export function isPrivilegedRole(role?: string | null): boolean {
  const normalized = (role || '').trim().toLowerCase();
  return PRIVILEGED_ROLE_NAMES.has(normalized);
}

export function isSelectableUserRole(role?: string | null): role is UserSelectableRole {
  const trimmed = (role || '').trim();
  return USER_SELECTABLE_ROLES.some((entry) => entry.value === trimmed);
}

export function getRoleDescription(role?: string | null): string {
  const trimmed = (role || '').trim();
  const match = USER_SELECTABLE_ROLES.find((entry) => entry.value === trimmed);
  if (match) return match.description;
  if (isPrivilegedRole(trimmed)) {
    return 'System-managed privileged role (cannot be modified from self-service settings).';
  }
  return 'Personal HeritageX community role.';
}
