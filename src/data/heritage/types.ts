/**
 * Core data schema for HeritageX State-Wise Heritage Explorer & 3D Monument Registry.
 * Designed for both bundled seed records and Firestore `/heritageStates/{stateId}/monuments/{monumentId}`.
 */

export type MonumentCategory =
  | 'Forts & Citadels'
  | 'Palaces & Royal Residences'
  | 'Temples & Religious Complexes'
  | 'Mosques, Churches & Monasteries'
  | 'Caves & Rock-Cut Architecture'
  | 'Tombs & Memorials'
  | 'Ancient Cities & Archaeological Sites'
  | 'Stepwells, Observatories & Water Structures'
  | 'Colonial & Historic Railway'
  | 'Modernist Civic Architecture'
  | 'Living Cultural Heritage';

export type ProtectionStatus =
  | 'UNESCO World Heritage Site'
  | 'UNESCO Component Property'
  | 'ASI Centrally Protected Monument'
  | 'State Protected Monument'
  | 'Protected / Heritage Site'
  | 'Status Verification Pending';

export type EvidenceType =
  | 'verified_history'
  | 'scholarly_interpretation'
  | 'local_legend';

export type ProceduralModelId =
  // 36 Anchor Seed Monuments (all 28 States + 8 UTs)
  | 'taj-mahal'
  | 'ajanta-caves'
  | 'amber-fort'
  | 'hampi-group-of-monuments'
  | 'konark-sun-temple'
  | 'ramappa-temple'
  | 'brihadisvara-temple'
  | 'rani-ki-vav'
  | 'red-fort-complex'
  | 'lepakshi-veerabhadra-temple'
  | 'ita-fort'
  | 'rang-ghar'
  | 'mahabodhi-temple-complex'
  | 'lakshmana-temple'
  | 'basilica-of-bom-jesus'
  | 'rakhigarhi-archaeological-site'
  | 'kangra-fort'
  | 'navratangarh-fort'
  | 'mattancherry-palace'
  | 'khajuraho-group-of-monuments'
  | 'kangla-fort'
  | 'nartiang-durga-temple'
  | 'vangchhia-archaeological-site'
  | 'kachari-ruins'
  | 'gobindgarh-fort'
  | 'rabdentse-ruins'
  | 'neermahal'
  | 'kedarnath-temple'
  | 'bishnupur-terracotta-temples'
  | 'martand-sun-temple'
  | 'leh-palace'
  | 'arikamedu-archaeological-site'
  | 'diu-fort'
  | 'cellular-jail'
  | 'minicoy-lighthouse'
  | 'capitol-complex-chandigarh'
  // 39 Expanded Monuments
  | 'ellora-caves-kailasa'
  | 'raigad-fort'
  | 'elephanta-caves'
  | 'csmt-mumbai'
  | 'great-stupa-sanchi'
  | 'bhimbetka-rock-shelters'
  | 'gwalior-fort'
  | 'agra-fort'
  | 'fatehpur-sikri'
  | 'sarnath-dhamek-stupa'
  | 'humayuns-tomb'
  | 'qutb-minar'
  | 'mehrangarh-fort'
  | 'chittorgarh-fort'
  | 'jaisalmer-fort'
  | 'jantar-mantar-jaipur'
  | 'hawa-mahal'
  | 'dholavira-harappan-city'
  | 'sun-temple-modhera'
  | 'pattadakal-monuments'
  | 'hoysaleswara-temple-halebidu'
  | 'mysore-palace'
  | 'shore-temple-mamallapuram'
  | 'meenakshi-amman-temple'
  | 'golconda-fort'
  | 'charminar'
  | 'nalanda-mahavihara'
  | 'jagannath-temple-puri'
  | 'moidams-charaideo'
  | 'kamakhya-temple'
  | 'victoria-memorial'
  | 'santiniketan'
  | 'harmandir-sahib'
  | 'se-cathedral-goa'
  | 'bekal-fort'
  | 'hidimba-devi-temple'
  | 'hemis-monastery'
  | 'pari-mahal'
  | 'bhoramdeo-temple';

export interface HeritageSourceRef {
  id: string;
  label: string;
  url: string;
  publisher: string;
  accessNote?: string;
}

export interface HeritageImageAsset {
  url: string;
  caption: string;
  creator: string;
  sourceName: string;
  sourceUrl: string;
  licence: string;
  verifiedStatus: 'repo_verified' | 'external_reference';
}

export interface MonumentAssetEntry {
  monumentId: string;
  modelUrl: string | null;
  wireframeUrl: string | null;
  proceduralModelId: ProceduralModelId | null;
  modelType: 'gltf' | 'procedural_reconstruction' | 'unavailable';
  modelAccuracy: 'verified_scan' | 'illustrative_reconstruction' | 'none';
  modelNote: string;
  thumbnail: string;
  galleryImages: HeritageImageAsset[];
  imageSearchQuery: string;
  sourceAttribution: string;
}

export interface HeritageEvidenceItem {
  title: string;
  detail: string;
  type: EvidenceType;
  sourceIds?: string[];
}

export interface MonumentDossierSections {
  overview: string;
  historicalBackground: string;
  commissionedByAndPatron: string;
  architectAndConstructionTeam: string;
  constructionTimeline: Array<{ period: string; milestone: string }>;
  purposeAndFunction: string;
  architectureAndEngineering: string;
  materialsAndTechniques: string;
  majorHistoricalEvents: HeritageEvidenceItem[];
  storiesAndLegends: HeritageEvidenceItem[];
  culturalAndReligiousSignificance: string;
  damageRestorationConservation: string;
  presentDayStatus: string;
  interestingVerifiedFacts: string[];
  visitorInfoNote: string;
  sourceIds: string[];
}

export interface HeritageMonumentRecord {
  id: string;
  name: string;
  alternateNames?: string[];
  stateOrUt: string;
  stateId: string;
  district: string;
  cityOrLocation: string;
  category: MonumentCategory;
  constructionPeriod: string;
  sortYear: number;
  dynastyOrCulture: string;
  protectionStatus: ProtectionStatus;
  unescoId?: string;
  shortDescription: string;
  isAnchorRecord?: boolean;
  tags: string[];
  coordinates?: { lat: number; lng: number };
  dossier: MonumentDossierSections;
}

export interface HeritageStateSummary {
  stateId: string;
  name: string;
  region: string;
  type: 'State' | 'Union Territory';
  monumentCount: number;
  unescoCount: number;
  modelReadyCount: number;
}
