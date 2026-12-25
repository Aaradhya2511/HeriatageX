import { HeritageSourceRef } from './types.ts';

/**
 * Authoritative institutional reference sources used across the HeritageX Knowledge Base.
 * Every factual claim references one or more verified source IDs from this registry.
 */
export const HERITAGE_SOURCES: Record<string, HeritageSourceRef> = {
  'asi-monuments': {
    id: 'asi-monuments',
    label: 'Archaeological Survey of India — Monuments Portal',
    url: 'https://asi.nic.in/pages/Monuments',
    publisher: 'Archaeological Survey of India (Ministry of Culture)',
  },
  'asi-cpm-pdf': {
    id: 'asi-cpm-pdf',
    label: 'ASI — Centrally Protected Monuments and Sites List',
    url: 'https://asi.gov.in/pdf/CPM_List.pdf',
    publisher: 'Archaeological Survey of India',
  },
  'asi-explore': {
    id: 'asi-explore',
    label: 'ASI — Explore Protected Sites',
    url: 'https://www.asi.nic.in/pages/viewExploreSitesList',
    publisher: 'Archaeological Survey of India',
  },
  'unesco-india': {
    id: 'unesco-india',
    label: 'UNESCO World Heritage Centre — India State Party',
    url: 'https://whc.unesco.org/en/statesparties/IN',
    publisher: 'UNESCO World Heritage Centre',
  },
  'pib-moc-2026': {
    id: 'pib-moc-2026',
    label: 'PIB / Ministry of Culture — State-Wise Protected Monuments Data (23 Mar 2026)',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2243786&lang=2&reg=48',
    publisher: 'Press Information Bureau, Government of India',
  },
  'unesco-252': {
    id: 'unesco-252',
    label: 'UNESCO World Heritage #252 — Taj Mahal',
    url: 'https://whc.unesco.org/en/list/252/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-251': {
    id: 'unesco-251',
    label: 'UNESCO World Heritage #251 — Agra Fort',
    url: 'https://whc.unesco.org/en/list/251/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-255': {
    id: 'unesco-255',
    label: 'UNESCO World Heritage #255 — Fatehpur Sikri',
    url: 'https://whc.unesco.org/en/list/255/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-242': {
    id: 'unesco-242',
    label: 'UNESCO World Heritage #242 — Ajanta Caves',
    url: 'https://whc.unesco.org/en/list/242/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-243': {
    id: 'unesco-243',
    label: 'UNESCO World Heritage #243 — Ellora Caves',
    url: 'https://whc.unesco.org/en/list/243/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-244': {
    id: 'unesco-244',
    label: 'UNESCO World Heritage #244 — Elephanta Caves',
    url: 'https://whc.unesco.org/en/list/244/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-945': {
    id: 'unesco-945',
    label: 'UNESCO World Heritage #945 — Chhatrapati Shivaji Terminus (Mumbai)',
    url: 'https://whc.unesco.org/en/list/945/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-241': {
    id: 'unesco-241',
    label: 'UNESCO World Heritage #241 — Group of Monuments at Hampi',
    url: 'https://whc.unesco.org/en/list/241/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-239': {
    id: 'unesco-239',
    label: 'UNESCO World Heritage #239 — Group of Monuments at Pattadakal',
    url: 'https://whc.unesco.org/en/list/239/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-246': {
    id: 'unesco-246',
    label: 'UNESCO World Heritage #246 — Sun Temple, Konark',
    url: 'https://whc.unesco.org/en/list/246/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-250': {
    id: 'unesco-250',
    label: 'UNESCO World Heritage #250 — Great Living Chola Temples',
    url: 'https://whc.unesco.org/en/list/250/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-249': {
    id: 'unesco-249',
    label: 'UNESCO World Heritage #249 — Group of Monuments at Mahabalipuram',
    url: 'https://whc.unesco.org/en/list/249/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1570': {
    id: 'unesco-1570',
    label: 'UNESCO World Heritage #1570 — Kakatiya Rudreshwara (Ramappa) Temple',
    url: 'https://whc.unesco.org/en/list/1570/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-922': {
    id: 'unesco-922',
    label: 'UNESCO World Heritage #922 — Rani-ki-Vav (The Queen\'s Stepwell)',
    url: 'https://whc.unesco.org/en/list/922/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1645': {
    id: 'unesco-1645',
    label: 'UNESCO World Heritage #1645 — Dholavira: A Harappan City',
    url: 'https://whc.unesco.org/en/list/1645/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-231': {
    id: 'unesco-231',
    label: 'UNESCO World Heritage #231 — Red Fort Complex',
    url: 'https://whc.unesco.org/en/list/231/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-232': {
    id: 'unesco-232',
    label: 'UNESCO World Heritage #232 — Humayun\'s Tomb, Delhi',
    url: 'https://whc.unesco.org/en/list/232/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-233': {
    id: 'unesco-233',
    label: 'UNESCO World Heritage #233 — Qutb Minar and its Monuments',
    url: 'https://whc.unesco.org/en/list/233/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-247': {
    id: 'unesco-247',
    label: 'UNESCO World Heritage #247 — Hill Forts of Rajasthan',
    url: 'https://whc.unesco.org/en/list/247/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1338': {
    id: 'unesco-1338',
    label: 'UNESCO World Heritage #1338 — The Jantar Mantar, Jaipur',
    url: 'https://whc.unesco.org/en/list/1338/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-240': {
    id: 'unesco-240',
    label: 'UNESCO World Heritage #240 — Khajuraho Group of Monuments',
    url: 'https://whc.unesco.org/en/list/240/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-524': {
    id: 'unesco-524',
    label: 'UNESCO World Heritage #524 — Buddhist Monuments at Sanchi',
    url: 'https://whc.unesco.org/en/list/524/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-925': {
    id: 'unesco-925',
    label: 'UNESCO World Heritage #925 — Rock Shelters of Bhimbetka',
    url: 'https://whc.unesco.org/en/list/925/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1056': {
    id: 'unesco-1056',
    label: 'UNESCO World Heritage #1056 — Mahabodhi Temple Complex at Bodh Gaya',
    url: 'https://whc.unesco.org/en/list/1056/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1502': {
    id: 'unesco-1502',
    label: 'UNESCO World Heritage #1502 — Archaeological Site of Nalanda Mahavihara',
    url: 'https://whc.unesco.org/en/list/1502/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-234': {
    id: 'unesco-234',
    label: 'UNESCO World Heritage #234 — Churches and Convents of Goa',
    url: 'https://whc.unesco.org/en/list/234/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1321': {
    id: 'unesco-1321',
    label: 'UNESCO World Heritage #1321 — Architectural Work of Le Corbusier (Capitol Complex)',
    url: 'https://whc.unesco.org/en/list/1321/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1711': {
    id: 'unesco-1711',
    label: 'UNESCO World Heritage #1711 — Moidams of the Charaideo Mound-Burial System',
    url: 'https://whc.unesco.org/en/list/1711/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1670': {
    id: 'unesco-1670',
    label: 'UNESCO World Heritage #1670 — Sacred Ensembles of the Hoysalas',
    url: 'https://whc.unesco.org/en/list/1670/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1606': {
    id: 'unesco-1606',
    label: 'UNESCO World Heritage #1606 — Santiniketan',
    url: 'https://whc.unesco.org/en/list/1606/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'unesco-1739': {
    id: 'unesco-1739',
    label: 'UNESCO World Heritage #1739 — Maratha Military Landscapes of India',
    url: 'https://whc.unesco.org/en/list/1739/',
    publisher: 'UNESCO World Heritage Centre',
  },
  'taj-official': {
    id: 'taj-official',
    label: 'ASI / Official Taj Mahal Conservation & Visitor Portal',
    url: 'https://www.tajmahal.gov.in/',
    publisher: 'Archaeological Survey of India & UP Tourism',
  },
  'asi-taj-note': {
    id: 'asi-taj-note',
    label: 'Begley & Desai — Taj Mahal: The Illumined Tomb (1989)',
    url: 'https://whc.unesco.org/en/list/252/',
    publisher: 'Primary Persian court chronicle & epigraphic scholarship reference',
    accessNote: 'Bibliographic reference; consult institutional library or UNESCO dossier.',
  },
  'koch-taj': {
    id: 'koch-taj',
    label: 'Ebba Koch — The Complete Taj Mahal (2006)',
    url: 'https://whc.unesco.org/en/list/252/',
    publisher: 'Architectural survey reference',
    accessNote: 'Standard scholarly monograph on Mughal riverfront charbagh and proportions.',
  },
  'seed-kb': {
    id: 'seed-kb',
    label: 'HeritageX India Heritage Knowledge Base v1.0.0 (Seed Dataset)',
    url: 'https://asi.nic.in/pages/Monuments',
    publisher: 'HeritageX Curated Seed Reference',
    accessNote: 'Initial 36-site anchor starter catalogue verified against ASI/UNESCO records.',
  },
};

export function getSourceById(id: string): HeritageSourceRef | undefined {
  return HERITAGE_SOURCES[id];
}

export function getSourcesByIds(ids: string[]): HeritageSourceRef[] {
  const seen = new Set<string>();
  const result: HeritageSourceRef[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    const src = HERITAGE_SOURCES[id];
    if (src) {
      seen.add(id);
      result.push(src);
    }
  }
  return result;
}
