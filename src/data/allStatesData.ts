export interface StateFullProfile {
  name: string;
  officialName: string;
  type: 'State' | 'Union Territory';
  code: string;
  capital: string;
  largestCity: string;
  population: string;
  populationYear: string;
  area: string;
  density: string;
  officialLanguage: string;
  literacyRate: string;
  literacyYear: string;
  established: string;
  region: string;
  districtsCount?: number;
  majorRegions: string[];
  dynasties: string[];
  heritageHighlights: string[];
  historyShort: string;
  cultureShort: string;
  festivalsShort: string;
  dataNote: string;
  images: { url: string; caption: string }[];
  wikiUrl: string;
  reports: { title: string; agency: string; year: string; highlight: string }[];
  economicSectors: { label: string; percentage: number; color: string }[];
  landUse: { label: string; percentage: number; color: string }[];
  center: [number, number];
}

// Verified canonical names for all 28 Indian States and 8 Union Territories (36 total)
const STATE_ALIAS_MAP: Record<string, string> = {
  'orissa': 'Odisha',
  'uttaranchal': 'Uttarakhand',
  'pondicherry': 'Puducherry',
  'nct of delhi': 'Delhi',
  'delhi (nct)': 'Delhi',
  'jammu & kashmir': 'Jammu and Kashmir',
  'kashmir': 'Jammu and Kashmir',
  'j&k': 'Jammu and Kashmir',
  'andaman & nicobar island': 'Andaman and Nicobar Islands',
  'andaman & nicobar islands': 'Andaman and Nicobar Islands',
  'andaman and nicobar': 'Andaman and Nicobar Islands',
  'dadara & nagar havelli': 'Dadra and Nagar Haveli and Daman and Diu',
  'dadra & nagar haveli': 'Dadra and Nagar Haveli and Daman and Diu',
  'daman & diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'daman and diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'dadra and nagar haveli': 'Dadra and Nagar Haveli and Daman and Diu',
  'dadra & nagar haveli and daman & diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'arunanchal pradesh': 'Arunachal Pradesh',
  'chhatisgarh': 'Chhattisgarh',
  'telengana': 'Telangana',
};

export function normalizeStateName(rawName: string): string {
  const trimmed = (rawName || '').trim();
  if (!trimmed) return 'Maharashtra';
  const lower = trimmed.toLowerCase();
  if (STATE_ALIAS_MAP[lower]) return STATE_ALIAS_MAP[lower];
  if (ALL_STATES_DATABASE[trimmed]) return trimmed;
  const exact = Object.keys(ALL_STATES_DATABASE).find((k) => k.toLowerCase() === lower);
  return exact || trimmed;
}

const CENSUS_NOTE =
  'Population, density, and literacy figures reflect the official Census of India 2011 (the most recently completed decennial census). Post-2011 reorganizations (e.g., Telangana, J&K, Ladakh, DNH&DD) reflect official Government of India notifications.';

export const ALL_STATES_DATABASE: Record<string, StateFullProfile> = {
  // ======================= 28 STATES =======================
  'Andhra Pradesh': {
    name: 'Andhra Pradesh',
    officialName: 'State of Andhra Pradesh',
    type: 'State',
    code: 'AP',
    capital: 'Amaravati (official capital notified; administrative transition ongoing)',
    largestCity: 'Visakhapatnam',
    population: '49,577,103 (2011 Census, post-2014 bifurcated boundary)',
    populationYear: '2011 Census',
    area: '162,975 km²',
    density: '304/km² (derived from 2011 Census population & post-2014 area)',
    officialLanguage: 'Telugu',
    literacyRate: '67.41% (2011 Census, bifurcated state estimate)',
    literacyYear: '2011 Census',
    established: '1 October 1953 (Andhra State); 1 November 1956 (reorganized); 2 June 2014 (bifurcated)',
    region: 'Southern India (Coromandel Coast & Rayalaseema)',
    districtsCount: 26,
    majorRegions: ['Coastal Andhra', 'Rayalaseema', 'Uttarandhra'],
    dynasties: ['Satavahanas', 'Ikshvakus', 'Eastern Chalukyas', 'Kakatiyas', 'Vijayanagara Empire', 'Qutb Shahis'],
    heritageHighlights: ['Tirumala Venkateswara Temple (Tirupati)', 'Lepakshi Veerabhadra Temple', 'Amaravati Stupa Ruins', 'Undavalli Rock-Cut Caves', 'Gandikota Gorge Fort'],
    historyShort: 'Ancient home of the Satavahanas and Buddhist centers at Amaravati and Nagarjunakonda. Later shaped by the Eastern Chalukyas, Kakatiyas, and the Vijayanagara Empire (Chandragiri, Lepakshi, Penukonda). Following the Andhra Pradesh Reorganisation Act, 2014, Telangana was carved out as a separate state.',
    cultureShort: 'Birthplace of Kuchipudi classical dance, Carnatic lyric tradition (Annamacharya, Tyagaraja links), Kalamkari painted textiles (Srikalahasti & Machilipatnam), Kondapalli wooden toys, and Mangalagiri & Venkatagiri handlooms.',
    festivalsShort: 'Sankranti, Ugadi (Telugu New Year), Brahmotsavam at Tirupati, and Deccan/Lumbini cultural festivals.',
    dataNote: 'Figures reflect post-2 June 2014 bifurcated boundaries using official Census of India 2011 district totals. Check Government of Andhra Pradesh portals for current capital-district status.',
    images: [
      { url: '', caption: 'Lepakshi Veerabhadra Temple — Vijayanagara Architecture, Anantapur' },
      { url: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=600&q=80', caption: 'Dravidian Temple Gopuram Tradition, Andhra & Coromandel Coast' },
      { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', caption: 'Handloom Silk & Cotton Weaving Tradition' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Andhra_Pradesh',
    reports: [
      { title: 'Amaravati Mahachaitya Conservation Docket', agency: 'Archaeological Survey of India', year: '2023', highlight: 'Preservation of limestone stupa reliefs and Satavahana-era inscriptions.' }
    ],
    economicSectors: [
      { label: 'Services & Logistics', percentage: 44, color: '#9f3c16' },
      { label: 'Agriculture & Aquaculture', percentage: 34, color: '#ae6100' },
      { label: 'Industry & Pharma', percentage: 22, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Agricultural Land', percentage: 48, color: '#8b4c00' },
      { label: 'Forest & Eastern Ghats', percentage: 23, color: '#2e7d32' },
      { label: 'Coastline & Settlements', percentage: 29, color: '#57423b' }
    ],
    center: [15.9129, 79.7400]
  },

  'Arunachal Pradesh': {
    name: 'Arunachal Pradesh',
    officialName: 'State of Arunachal Pradesh',
    type: 'State',
    code: 'AR',
    capital: 'Itanagar',
    largestCity: 'Itanagar',
    population: '1,383,727',
    populationYear: '2011 Census',
    area: '83,743 km²',
    density: '17/km² (2011 Census — lowest in India)',
    officialLanguage: 'English',
    literacyRate: '65.38%',
    literacyYear: '2011 Census',
    established: '20 February 1987 (Statehood; UT from 1972)',
    region: 'Northeast India (Eastern Himalayas)',
    districtsCount: 26,
    majorRegions: ['Tawang & Kameng', 'Subansiri Valley', 'Siang Basin', 'Lohit & Tirap'],
    dynasties: ['Chutia Kingdom', 'Ahom-Frontier Chiefdoms', 'Monpa Tibetan Buddhist Monastic Lineage'],
    heritageHighlights: ['Tawang Monastery (17th c.)', 'Ziro Valley Apatani Cultural Landscape', 'Ita Fort (14th–15th c.)', 'Bhishmaknagar Ruins', 'Malinithan Archaeological Site'],
    historyShort: 'Known historically through frontier trade corridors linking Assam, Tibet, and Bhutan. Home to the 17th-century Tawang Monastery (India’s largest Buddhist monastery) and ancient brick fortresses like Ita Fort and Bhishmaknagar.',
    cultureShort: 'Home to 26 major tribes and over 100 sub-tribes including Monpa, Apatani, Nyishi, Adi, Galo, and Mishmi, known for cane-bamboo craft, handwoven shawls, and masked monastic Cham dances.',
    festivalsShort: 'Losar (Monpa New Year), Dree (Apatani), Solung (Adi), Nyokum (Nyishi), and Ziro Festival of Music.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Tawang Monastery — 17th-Century Gelugpa Buddhist Complex' },
      { url: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=600&q=80', caption: 'Eastern Himalayan Valley & Landscape' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Arunachal_Pradesh',
    reports: [
      { title: 'Apatani Cultural Landscape Tentative Listing', agency: 'UNESCO / ASI', year: '2023', highlight: 'Wet-rice cultivation integrated with indigenous forest conservation.' }
    ],
    economicSectors: [
      { label: 'Services & Administration', percentage: 46, color: '#9f3c16' },
      { label: 'Agriculture & Horticulture', percentage: 30, color: '#ae6100' },
      { label: 'Hydropower & Industry', percentage: 24, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Forest Cover (FSI)', percentage: 79, color: '#2e7d32' },
      { label: 'Agriculture & Jhum', percentage: 10, color: '#8b4c00' },
      { label: 'Alpine & Snow', percentage: 11, color: '#8a726a' }
    ],
    center: [28.2180, 94.7278]
  },

  'Assam': {
    name: 'Assam',
    officialName: 'State of Assam',
    type: 'State',
    code: 'AS',
    capital: 'Dispur',
    largestCity: 'Guwahati',
    population: '31,205,576',
    populationYear: '2011 Census',
    area: '78,438 km²',
    density: '398/km² (2011 Census)',
    officialLanguage: 'Assamese, Bodo (and Bengali in Barak Valley)',
    literacyRate: '72.19%',
    literacyYear: '2011 Census',
    established: '26 January 1950',
    region: 'Northeast India (Brahmaputra & Barak Valleys)',
    districtsCount: 35,
    majorRegions: ['Upper Assam', 'Lower Assam', 'Central Assam', 'Barak Valley', 'Hill Districts'],
    dynasties: ['Varman Dynasty', 'Pala Dynasty of Kamarupa', 'Ahom Kingdom (1228–1826)', 'Koch Kingdom'],
    heritageHighlights: ['Moidams of Charaideo (UNESCO 2024)', 'Kamakhya Temple (Guwahati)', 'Rang Ghar & Talatal Ghar (Sivasagar)', 'Majuli River Island Satras', 'Kaziranga National Park (UNESCO)'],
    historyShort: 'Ancient Kamarupa/Pragjyotisha, later governed for six unbroken centuries (1228–1826) by the Ahom Dynasty who famously resisted Mughal expansion, including the Battle of Saraighat (1671) under Lachit Borphukan.',
    cultureShort: 'Sattriya classical dance (founded by Srimanta Sankardev), Assam Muga golden silk (GI), Pat & Eri silks, Majuli mask-making, Sarthebari bell metal, and Bihu folk traditions.',
    festivalsShort: 'Rongali (Bohag), Kongali (Kati), and Bhogali (Magh) Bihu, Ambubachi Mela at Kamakhya, and Majuli Raas Mahotsav.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Kamakhya Temple & Ahom Mound Heritage — Assam' },
      { url: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=600&q=80', caption: 'Brahmaputra Valley Landscape' },
      { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', caption: 'Handloom Silk Weaving Tradition (Sualkuchi)' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Assam',
    reports: [
      { title: 'Moidams — Mound-Burial System of the Ahom Dynasty', agency: 'UNESCO World Heritage Committee', year: '2024', highlight: 'Inscribed as India’s 43rd World Heritage Site.' }
    ],
    economicSectors: [
      { label: 'Services & Logistics', percentage: 48, color: '#9f3c16' },
      { label: 'Industry, Oil & Tea', percentage: 32, color: '#bf542c' },
      { label: 'Agriculture & Agro', percentage: 20, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Brahmaputra Farmland', percentage: 42, color: '#8b4c00' },
      { label: 'Forest & Kaziranga', percentage: 36, color: '#2e7d32' },
      { label: 'Rivers & Settlements', percentage: 22, color: '#57423b' }
    ],
    center: [26.2006, 92.9376]
  },

  'Bihar': {
    name: 'Bihar',
    officialName: 'State of Bihar',
    type: 'State',
    code: 'BR',
    capital: 'Patna',
    largestCity: 'Patna',
    population: '104,099,452',
    populationYear: '2011 Census',
    area: '94,163 km²',
    density: '1,106/km² (2011 Census — highest among states)',
    officialLanguage: 'Hindi, Urdu',
    literacyRate: '61.80%',
    literacyYear: '2011 Census',
    established: '22 March 1912 (Province); 26 January 1950 (State)',
    region: 'Eastern India (Middle Gangetic Plain)',
    districtsCount: 38,
    majorRegions: ['Magadh', 'Mithila', 'Bhojpur', 'Anga', 'Tirhut'],
    dynasties: ['Haryanka & Shishunaga', 'Nanda Empire', 'Mauryan Empire', 'Gupta Empire', 'Pala Empire', 'Sher Shah Suri'],
    heritageHighlights: ['Mahabodhi Temple Complex, Bodh Gaya (UNESCO)', 'Nalanda Mahavihara Ruins (UNESCO)', 'Vikramshila University Site', 'Ashokan Pillar at Vaishali', 'Tomb of Sher Shah Suri (Sasaram)'],
    historyShort: 'Heartland of ancient Magadha and seat of the Mauryan and Gupta empires at Pataliputra (modern Patna). Land where Gautama Buddha attained enlightenment (Bodh Gaya) and Vardhamana Mahavira preached.',
    cultureShort: 'Madhubani (Mithila) painting (GI), Bhagalpuri tussar silk, Sujni embroidery, Sikki grass craft, and classical Dhrupad & folk Bidesia traditions.',
    festivalsShort: 'Chhath Puja, Sonepur Cattle Fair, Makar Sankranti, Sama Chakeva, and Pitru Paksha Mela (Gaya).',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Mahabodhi Temple Complex & Nalanda Mahavihara, Bihar' },
      { url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', caption: 'Folk Pigment Painting Tradition (Madhubani Heritage)' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Bihar',
    reports: [
      { title: 'Nalanda Mahavihara World Heritage Conservation', agency: 'UNESCO / ASI', year: '2023', highlight: 'Preservation of baked-brick monasteries and stupas dating from 5th–12th c. CE.' }
    ],
    economicSectors: [
      { label: 'Services & Trade', percentage: 58, color: '#9f3c16' },
      { label: 'Agriculture & Allied', percentage: 24, color: '#ae6100' },
      { label: 'Industry & Construction', percentage: 18, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Alluvial Farmland', percentage: 70, color: '#8b4c00' },
      { label: 'Settlement & Infrastructure', percentage: 22, color: '#57423b' },
      { label: 'Forest & Wetlands', percentage: 8, color: '#2e7d32' }
    ],
    center: [25.0961, 85.3131]
  },

  'Chhattisgarh': {
    name: 'Chhattisgarh',
    officialName: 'State of Chhattisgarh',
    type: 'State',
    code: 'CG',
    capital: 'Raipur (new administrative hub: Nava Raipur Atal Nagar)',
    largestCity: 'Raipur',
    population: '25,545,198',
    populationYear: '2011 Census',
    area: '135,192 km²',
    density: '189/km² (2011 Census)',
    officialLanguage: 'Hindi, Chhattisgarhi',
    literacyRate: '70.28%',
    literacyYear: '2011 Census',
    established: '1 November 2000',
    region: 'Central India',
    districtsCount: 33,
    majorRegions: ['Chhattisgarh Plains', 'Bastar Plateau', 'Surguja Highlands'],
    dynasties: ['South Kosala (Sharabhapuriya & Somavamshi)', 'Kalachuris of Ratanpur', 'Kakatiyas of Bastar'],
    heritageHighlights: ['Sirpur Buddhist & Hindu Complex', 'Bhoramdeo Temple (Kawardha)', 'Chitrakote Waterfalls', 'Laxman Temple (Brick, 7th c. CE)', 'Ratanpur Mahamaya Temple'],
    historyShort: 'Historically known as Dakshina Kosala. Sirpur flourished between the 5th and 8th centuries CE as a multi-faith urban and monastic center with brick temples, Buddha viharas, and Jain shrines.',
    cultureShort: 'Bastar Dhokra (lost-wax bell metal craft, GI), Kosa silk weaving (Champa/Raigarh), Pandavani storytelling, Panthi & Raut Nacha dances, and Gond/Muria tribal arts.',
    festivalsShort: 'Bastar Dussehra (75-day unique tribal celebration), Hareli, Teeja, Madai fairs, and Sirpur National Dance Festival.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Bhoramdeo Temple & Sirpur Brick Complex, Chhattisgarh' },
      { url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80', caption: 'Handcrafted Bell Metal & Tribal Decor Tradition' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Chhattisgarh',
    reports: [
      { title: 'Sirpur Archaeological Site Excavation Archive', agency: 'ASI Raipur Circle', year: '2023', highlight: 'Documented 6th–8th century brick shrines and Buddhist viharas.' }
    ],
    economicSectors: [
      { label: 'Industry, Steel & Power', percentage: 46, color: '#bf542c' },
      { label: 'Services', percentage: 37, color: '#9f3c16' },
      { label: 'Agriculture & Forest Produce', percentage: 17, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Forest & Bastar Canopy', percentage: 44, color: '#2e7d32' },
      { label: 'Rice Plains & Farmland', percentage: 42, color: '#8b4c00' },
      { label: 'Mining & Urban', percentage: 14, color: '#57423b' }
    ],
    center: [21.2787, 81.8661]
  },

  'Goa': {
    name: 'Goa',
    officialName: 'State of Goa',
    type: 'State',
    code: 'GA',
    capital: 'Panaji',
    largestCity: 'Vasco da Gama',
    population: '1,458,545',
    populationYear: '2011 Census',
    area: '3,702 km² (smallest state by area)',
    density: '394/km² (2011 Census)',
    officialLanguage: 'Konkani',
    literacyRate: '88.70%',
    literacyYear: '2011 Census',
    established: '30 May 1987 (Statehood; liberated 19 December 1961)',
    region: 'Western India (Konkan Coast)',
    districtsCount: 2,
    majorRegions: ['North Goa', 'South Goa', 'Old Goa (Velha Goa)'],
    dynasties: ['Kadambas of Goa', 'Vijayanagara Empire', 'Adil Shahi Sultanate', 'Portuguese Estado da Índia (1510–1961)'],
    heritageHighlights: ['Churches & Convents of Old Goa (UNESCO)', 'Basilica of Bom Jesus', 'Mahadev Temple, Tambdi Surla (12th c. Kadamba)', 'Fort Aguada', 'Fontainhas Latin Quarter'],
    historyShort: 'A vital Konkan maritime emporium ruled by the Kadambas, Vijayanagara, and Adil Shahi Sultanate before Portuguese rule from 1510 to 1961, resulting in a distinct Indo-Portuguese and Konkani heritage.',
    cultureShort: 'Konkani Tiátr theater, Mando music, Fugdi & Dekhni folk dances, Kunbi handloom sarees (GI), azulejo tilework, and Kaavi ochre mural art in temples.',
    festivalsShort: 'Shigmo, Goa Carnival, Sao Joao, Ganesh Chaturthi (Chavoth), and Feast of St. Francis Xavier.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80', caption: 'Konkan Coastline & Maritime Heritage, Goa' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Goa',
    reports: [
      { title: 'Churches and Convents of Goa Conservation', agency: 'UNESCO / ASI', year: '2023', highlight: 'Preservation of laterite-and-lime Baroque facades and frescoes.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 52, color: '#9f3c16' },
      { label: 'Industry & Pharma', percentage: 40, color: '#bf542c' },
      { label: 'Agriculture & Fisheries', percentage: 8, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Forest & Western Ghats', percentage: 60, color: '#2e7d32' },
      { label: 'Orchards & Agriculture', percentage: 27, color: '#8b4c00' },
      { label: 'Coastal & Urban', percentage: 13, color: '#57423b' }
    ],
    center: [15.2993, 74.1240]
  },

  'Gujarat': {
    name: 'Gujarat',
    officialName: 'State of Gujarat',
    type: 'State',
    code: 'GJ',
    capital: 'Gandhinagar',
    largestCity: 'Ahmedabad',
    population: '60,439,692',
    populationYear: '2011 Census',
    area: '196,024 km²',
    density: '308/km² (2011 Census)',
    officialLanguage: 'Gujarati',
    literacyRate: '78.03%',
    literacyYear: '2011 Census',
    established: '1 May 1960',
    region: 'Western India (Saurashtra, Kutch & Mainland)',
    districtsCount: 33,
    majorRegions: ['Kutch', 'Saurashtra (Kathiawar)', 'North Gujarat', 'Central Gujarat', 'South Gujarat'],
    dynasties: ['Harappan Civilization (Lothal, Dholavira)', 'Maitraka', 'Solanki (Chaulukya)', 'Gujarat Sultanate', 'Maratha Gaekwads'],
    heritageHighlights: ['Dholavira (UNESCO)', 'Rani ki Vav, Patan (UNESCO)', 'Historic City of Ahmedabad (UNESCO)', 'Champaner-Pavagadh (UNESCO)', 'Modhera Sun Temple', 'Lothal Dockyard'],
    historyShort: 'Major center of the Indus Valley Civilization (Dholavira, Lothal). Later shaped by Solanki temple builders, the Gujarat Sultanate (Ahmedabad pols & stepwells), and India’s independence movement via Mahatma Gandhi’s Sabarmati Ashram.',
    cultureShort: 'Garba (UNESCO Intangible Heritage 2023), Patan Patola double-ikat, Kutch Ajrakh block print, Rogan art, Bandhani tie-dye, and Bhavai folk theater.',
    festivalsShort: 'Navratri (Garba), Uttarayan (Kite Festival), Rann Utsav, Modhera Dance Festival, and Janmashtami (Dwarka).',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Rani ki Vav (Patan) & Modhera Sun Temple, Gujarat' },
      { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', caption: 'Double-Ikat Patan Patola Silk Weaving Tradition' },
      { url: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80', caption: 'Hand-Block Textile Print Tradition (Ajrakh/Kutch)' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Gujarat',
    reports: [
      { title: 'Dholavira Harappan Water System Audit', agency: 'UNESCO / ASI', year: '2023', highlight: 'Preserved Bronze Age rock-cut reservoirs and citadel layout.' }
    ],
    economicSectors: [
      { label: 'Manufacturing & Petrochem', percentage: 45, color: '#bf542c' },
      { label: 'Services & Trade', percentage: 38, color: '#9f3c16' },
      { label: 'Agriculture & Dairy', percentage: 17, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Net Sown Area', percentage: 52, color: '#8b4c00' },
      { label: 'Rann Salt Flats & Arid', percentage: 24, color: '#d6c5b3' },
      { label: 'Forest & Gir Sanctuary', percentage: 11, color: '#2e7d32' },
      { label: 'Urban & Industrial', percentage: 13, color: '#57423b' }
    ],
    center: [22.2587, 71.1924]
  },

  'Haryana': {
    name: 'Haryana',
    officialName: 'State of Haryana',
    type: 'State',
    code: 'HR',
    capital: 'Chandigarh (shared capital)',
    largestCity: 'Faridabad',
    population: '25,351,462',
    populationYear: '2011 Census',
    area: '44,212 km²',
    density: '573/km² (2011 Census)',
    officialLanguage: 'Hindi (Punjabi second official language)',
    literacyRate: '75.55%',
    literacyYear: '2011 Census',
    established: '1 November 1966',
    region: 'Northern India',
    districtsCount: 22,
    majorRegions: ['Kurukshetra & Doab', 'Mewat', 'Ahirwal', 'Bangru Plains'],
    dynasties: ['Harappan (Rakhigarhi)', 'Kuru Kingdom', 'Vardhana Dynasty (Thanesar)', 'Tomaras', 'Mughals'],
    heritageHighlights: ['Rakhigarhi Harappan Site', 'Sheikh Chilli’s Tomb (Thanesar)', 'Brahma Sarovar (Kurukshetra)', 'Surajkund Step-Reservoir (10th c.)', 'Pinjore Yadavindra Gardens'],
    historyShort: 'Contains Rakhigarhi, one of the largest known Indus Valley Civilization sites. Historically anchored Kurukshetra, King Harshavardhana’s Thanesar, and the three decisive battles of Panipat.',
    cultureShort: 'Haryanvi Saang folk theater, Ragini ballads, Phulkari & Panipat handloom weaves, Surajkund International Crafts Mela, and rustic brass/clay pottery.',
    festivalsShort: 'Surajkund Crafts Mela, International Gita Mahotsav (Kurukshetra), Teej, Gugga Naumi, and Baisakhi.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Rakhigarhi Archaeological Site & Surajkund, Haryana' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Haryana',
    reports: [
      { title: 'Rakhigarhi Excavation & Site Museum Plan', agency: 'ASI', year: '2024', highlight: 'Ongoing conservation of mature Harappan urban mounds.' }
    ],
    economicSectors: [
      { label: 'Services & NCR Hub', percentage: 52, color: '#9f3c16' },
      { label: 'Industry & Auto', percentage: 30, color: '#bf542c' },
      { label: 'Agriculture & Dairy', percentage: 18, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Agricultural Plains', percentage: 80, color: '#8b4c00' },
      { label: 'Urban & Industrial', percentage: 16, color: '#57423b' },
      { label: 'Forest & Aravalli', percentage: 4, color: '#2e7d32' }
    ],
    center: [29.0588, 76.0856]
  },

  'Himachal Pradesh': {
    name: 'Himachal Pradesh',
    officialName: 'State of Himachal Pradesh',
    type: 'State',
    code: 'HP',
    capital: 'Shimla (Winter legislative session: Dharamshala)',
    largestCity: 'Shimla',
    population: '6,864,602',
    populationYear: '2011 Census',
    area: '55,673 km²',
    density: '123/km² (2011 Census)',
    officialLanguage: 'Hindi (Sanskrit second official language)',
    literacyRate: '82.80%',
    literacyYear: '2011 Census',
    established: '25 January 1971 (Statehood; Chief Commissioner’s Province 1948)',
    region: 'Northern India (Western Himalayas)',
    districtsCount: 12,
    majorRegions: ['Kangra Valley', 'Kullu-Manali', 'Chamba & Lahaul-Spiti', 'Shimla Hills', 'Kinnaur'],
    dynasties: ['Trigarta (Kangra)', 'Chamba State', 'Kullu & Mandi Kingdoms', 'Guge/Tibetan Monastic Links'],
    heritageHighlights: ['Tabo Monastery (996 CE, Spiti)', 'Masrur Rock-Cut Temples (8th c.)', 'Kangra Fort', 'Hidimba Devi Temple (Manali)', 'Kalka-Shimla Mountain Railway (UNESCO)'],
    historyShort: 'Preserves continuous Himalayan temple wood-carving (Kath-Kuni), 10th-century Indo-Tibetan earthen monasteries (Tabo, Key), and the ancient Katoch dynasty citadel at Kangra.',
    cultureShort: 'Kangra & Chamba miniature painting schools, Chamba Rumal embroidered handkerchiefs (GI), Kullu & Kinnauri wool shawls (GI), and Nati folk dance.',
    festivalsShort: 'Kullu Dussehra, Minjar Fair (Chamba), Losar (Lahaul-Spiti), Lavi Fair (Rampur), and Mandi Shivaratri.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=600&q=80', caption: 'Western Himalayan Landscape & Valleys' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Himachal_Pradesh',
    reports: [
      { title: 'Tabo & Spiti Murals Conservation', agency: 'ASI Shimla Circle', year: '2023', highlight: 'Humidity and seismic stabilization of 10th-century clay stucco paintings.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 44, color: '#9f3c16' },
      { label: 'Industry & Hydro', percentage: 42, color: '#bf542c' },
      { label: 'Horticulture & Agro', percentage: 14, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Alpine & Forest', percentage: 66, color: '#2e7d32' },
      { label: 'Snow/Glacier & Pasture', percentage: 22, color: '#8a726a' },
      { label: 'Orchards & Terraces', percentage: 12, color: '#8b4c00' }
    ],
    center: [31.1048, 77.1734]
  },

  'Jharkhand': {
    name: 'Jharkhand',
    officialName: 'State of Jharkhand',
    type: 'State',
    code: 'JH',
    capital: 'Ranchi',
    largestCity: 'Jamshedpur',
    population: '32,988,134',
    populationYear: '2011 Census',
    area: '79,716 km²',
    density: '414/km² (2011 Census)',
    officialLanguage: 'Hindi',
    literacyRate: '66.41%',
    literacyYear: '2011 Census',
    established: '15 November 2000',
    region: 'Eastern India (Chota Nagpur Plateau)',
    districtsCount: 24,
    majorRegions: ['Chota Nagpur', 'Santhal Pargana', 'Kolhan', 'Palamu'],
    dynasties: ['Nagavanshi Dynasty', 'Chero Dynasty (Palamu)', 'Ramgarh Raj'],
    heritageHighlights: ['Baidyanath Dham (Deoghar)', 'Maluti Terracotta Temples (Dumka)', 'Parasnath (Shikharji) Jain Pilgrimage', 'Palamu Forts', 'Hazaribagh Isco Rock Art'],
    historyShort: 'Carved from southern Bihar in 2000 (on the birth anniversary of Birsa Munda). Rich in prehistoric rock art, Nagavanshi forts, sacred Jain pilgrimage hills, and late-medieval Maluti brick temples.',
    cultureShort: 'Sohrai & Khovar mural art (GI — Hazaribagh), Seraikela Chhau mask dance, Dokra metal craft, Paitkar scroll painting, and Santhal/Mundari/Kurukh literary traditions.',
    festivalsShort: 'Sarhul, Karma, Sohrai, Tusu Parab, and Shravani Mela at Deoghar.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Maluti Terracotta Temples & Shikharji Heritage, Jharkhand' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Jharkhand',
    reports: [
      { title: 'Maluti Temples Conservation Project', agency: 'ASI / State Archaeology', year: '2023', highlight: 'Restoration of over 60 surviving 17th–19th century terracotta shrines.' }
    ],
    economicSectors: [
      { label: 'Services', percentage: 44, color: '#9f3c16' },
      { label: 'Mining & Industry', percentage: 41, color: '#bf542c' },
      { label: 'Agriculture & Forest', percentage: 15, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Forest & Plateau', percentage: 30, color: '#2e7d32' },
      { label: 'Agriculture', percentage: 43, color: '#8b4c00' },
      { label: 'Mining & Urban', percentage: 27, color: '#57423b' }
    ],
    center: [23.6102, 85.2799]
  },

  'Karnataka': {
    name: 'Karnataka',
    officialName: 'State of Karnataka',
    type: 'State',
    code: 'KA',
    capital: 'Bengaluru',
    largestCity: 'Bengaluru',
    population: '61,095,297',
    populationYear: '2011 Census',
    area: '191,791 km²',
    density: '319/km² (2011 Census)',
    officialLanguage: 'Kannada',
    literacyRate: '75.36%',
    literacyYear: '2011 Census',
    established: '1 November 1956 (Mysore State); renamed Karnataka 1 November 1973',
    region: 'Southern India (Deccan & Karavali Coast)',
    districtsCount: 31,
    majorRegions: ['Old Mysore', 'Kalyana-Karnataka', 'Kittur-Karnataka', 'Malnad', 'Karavali'],
    dynasties: ['Kadambas', 'Badami Chalukyas', 'Rashtrakutas', 'Hoysalas', 'Vijayanagara Empire', 'Wodeyars of Mysore'],
    heritageHighlights: ['Group of Monuments at Hampi (UNESCO)', 'Sacred Ensembles of the Hoysalas — Belur, Halebidu, Somanathapura (UNESCO 2023)', 'Pattadakal (UNESCO)', 'Badami & Aihole Cave Temples', 'Mysore Palace & Gol Gumbaz (Vijayapura)'],
    historyShort: 'Cradle of Vesara temple experimentation (Aihole, Badami, Pattadakal), intricate soapstone Hoysala shrines, the vast Vijayanagara metropolis at Hampi, Adil Shahi domes at Vijayapura, and the Wodeyar court of Mysore.',
    cultureShort: 'Yakshagana dance-drama, Carnatic & Hindustani music traditions, Mysore Silk (GI), Bidriware silver inlay (GI), Channapatna lacquer toys (GI), and Ilkal/Kasuti embroidery.',
    festivalsShort: 'Mysuru Dasara (Nada Habba), Ugadi, Hampi Utsav, Karaga, and coastal Kambala.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Hampi (Virupaksha & Vitthala) & Hoysala Temples, Karnataka' },
      { url: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=600&q=80', caption: 'South Indian Stone Temple Architecture' },
      { url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80', caption: 'Handcrafted Decor & Bidriware Inlay Heritage' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Karnataka',
    reports: [
      { title: 'Sacred Ensembles of the Hoysalas Inscription', agency: 'UNESCO World Heritage Committee', year: '2023', highlight: 'Belur, Halebidu, and Somanathapura inscribed as India’s 42nd World Heritage Site.' }
    ],
    economicSectors: [
      { label: 'IT & Services', percentage: 64, color: '#9f3c16' },
      { label: 'Industry & Aerospace', percentage: 22, color: '#bf542c' },
      { label: 'Agriculture & Coffee', percentage: 14, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Net Sown Area', percentage: 55, color: '#8b4c00' },
      { label: 'Forest & Western Ghats', percentage: 20, color: '#2e7d32' },
      { label: 'Urban & Settlement', percentage: 14, color: '#57423b' },
      { label: 'Fallow & Rock', percentage: 11, color: '#8a726a' }
    ],
    center: [15.3173, 75.7139]
  },

  'Kerala': {
    name: 'Kerala',
    officialName: 'State of Kerala',
    type: 'State',
    code: 'KL',
    capital: 'Thiruvananthapuram',
    largestCity: 'Thiruvananthapuram (city limits) / Kochi (urban agglomeration)',
    population: '33,406,061',
    populationYear: '2011 Census',
    area: '38,863 km²',
    density: '860/km² (2011 Census)',
    officialLanguage: 'Malayalam',
    literacyRate: '94.00% (highest in India)',
    literacyYear: '2011 Census',
    established: '1 November 1956',
    region: 'Southern India (Malabar Coast)',
    districtsCount: 14,
    majorRegions: ['North Malabar', 'Central Kerala (Kochi/Thrissur)', 'South Travancore'],
    dynasties: ['Chera Dynasty', 'Zamorins of Kozhikode', 'Kingdom of Cochin', 'Kingdom of Travancore'],
    heritageHighlights: ['Padmanabhaswamy Temple (Thiruvananthapuram)', 'Fort Kochi & Mattancherry Palace', 'Edakkal Prehistoric Petroglyphs (Wayanad)', 'Bekal Fort (Kasaragod)', 'Padmanabhapuram Palace (historic Travancore seat)'],
    historyShort: 'Historic Indian Ocean spice-trade gateway linked to Muziris. Shaped by Chera kings, the Zamorins of Kozhikode, Travancore rulers, and millennia-old maritime exchanges with Arab, Jewish, Chinese, and European merchants.',
    cultureShort: 'Kathakali, Mohiniyattam, Koodiyattam (UNESCO), Theyyam ritual arts, Kalaripayattu martial discipline, Aranmula Kannadi bronze mirror (GI), and Kasavu handloom.',
    festivalsShort: 'Onam, Thrissur Pooram, Vishu, Theyyam season (North Malabar), and Nehru Trophy Boat Race.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKedschh_mtrheuAMpUScWC8pzPLHVthcPzcQWEbRq6JR3ZDzU5EUPc6nh-20pwA6QoFeB2KQYqAlQnf5waCNLvPStkw07MJv_jhULoB7byHVsQH048-GTLBF0WDZFjJ2XylLeHyy3ZrA5DCmMs2yC4qKjJZKjaDIrbCj_HdA_Ry659keJmmnCMESArIzedvrE0nCPPxVcPTN30_Y96khhNUZAWezwKGwpWkgol2ZfVTNG5zERi-mjRQ', caption: 'Kathakali Classical Dance-Drama, Kerala' },
      { url: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=600&q=80', caption: 'Malabar Backwaters & Coastal Landscape' },
      { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', caption: 'Kasavu Handloom Cotton & Zari Tradition' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Kerala',
    reports: [
      { title: 'Koodiyattam & Mudiyettu Safeguarding', agency: 'UNESCO ICH / Sangeet Natak Akademi', year: '2023', highlight: 'Archival documentation of Sanskrit theater and sacred grove rituals.' }
    ],
    economicSectors: [
      { label: 'Services & Healthcare', percentage: 63, color: '#9f3c16' },
      { label: 'Manufacturing & Construction', percentage: 25, color: '#bf542c' },
      { label: 'Plantations & Fisheries', percentage: 12, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Plantations & Agriculture', percentage: 53, color: '#8b4c00' },
      { label: 'Western Ghats Forests', percentage: 29, color: '#2e7d32' },
      { label: 'Backwaters & Urban', percentage: 18, color: '#57423b' }
    ],
    center: [10.8505, 76.2711]
  },

  'Madhya Pradesh': {
    name: 'Madhya Pradesh',
    officialName: 'State of Madhya Pradesh',
    type: 'State',
    code: 'MP',
    capital: 'Bhopal',
    largestCity: 'Indore',
    population: '72,626,809',
    populationYear: '2011 Census',
    area: '308,245 km²',
    density: '236/km² (2011 Census)',
    officialLanguage: 'Hindi',
    literacyRate: '69.32%',
    literacyYear: '2011 Census',
    established: '1 November 1956 (reorganized 1 November 2000)',
    region: 'Central India',
    districtsCount: 55,
    majorRegions: ['Malwa', 'Bundelkhand', 'Baghelkhand', 'Mahakoshal', 'Nimar', 'Gird'],
    dynasties: ['Mauryas', 'Shungas', 'Guptas', 'Paramaras', 'Chandelas', 'Malwa Sultanate', 'Holkar & Scindia Marathas'],
    heritageHighlights: ['Khajuraho Group of Monuments (UNESCO)', 'Buddhist Monuments at Sanchi (UNESCO)', 'Rock Shelters of Bhimbetka (UNESCO)', 'Mandu Fort Complex', 'Gwalior Fort & Orchha'],
    historyShort: 'Preserves Paleolithic rock paintings at Bhimbetka, Ashokan stone architecture at Sanchi, Chandela Nagara temples at Khajuraho, Afghan-Malwa stone palaces at Mandu, and Maratha-era Gwalior and Maheshwar.',
    cultureShort: 'Gond painting (GI), Chanderi & Maheshwari handloom silks (GI), Bagh natural block prints, classical Hindustani music (Gwalior & Maihar gharanas), and Bundeli folk arts.',
    festivalsShort: 'Khajuraho Dance Festival, Tansen Samaroh (Gwalior), Lokrang (Bhopal), Bhagoria, and Ujjain Simhastha Kumbh.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Khajuraho Temples, Sanchi Stupa & Bhimbetka Rock Shelters, MP' },
      { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', caption: 'Chanderi & Maheshwari Handloom Silk Tradition' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Madhya_Pradesh',
    reports: [
      { title: 'Bhimbetka & Sanchi Conservation Status', agency: 'ASI Central Circle', year: '2024', highlight: 'Ongoing sandstone and rock-shelter pigment monitoring.' }
    ],
    economicSectors: [
      { label: 'Agriculture & Soy/Wheat', percentage: 41, color: '#ae6100' },
      { label: 'Services & Tourism', percentage: 36, color: '#9f3c16' },
      { label: 'Industry & Mining', percentage: 23, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Agricultural Plains', percentage: 49, color: '#8b4c00' },
      { label: 'Forest Reserves', percentage: 25, color: '#2e7d32' },
      { label: 'Fallow & Settlements', percentage: 26, color: '#57423b' }
    ],
    center: [22.9734, 78.6569]
  },

  'Maharashtra': {
    name: 'Maharashtra',
    officialName: 'State of Maharashtra',
    type: 'State',
    code: 'MH',
    capital: 'Mumbai (Winter legislative session: Nagpur)',
    largestCity: 'Mumbai',
    population: '112,374,333',
    populationYear: '2011 Census',
    area: '307,713 km²',
    density: '365/km² (2011 Census)',
    officialLanguage: 'Marathi',
    literacyRate: '82.34%',
    literacyYear: '2011 Census',
    established: '1 May 1960',
    region: 'Western & Central Deccan Corridor',
    districtsCount: 36,
    majorRegions: ['Konkan', 'Desh (Western Maharashtra)', 'Marathwada', 'Vidarbha', 'Khandesh'],
    dynasties: ['Satavahanas', 'Vakatakas', 'Rashtrakutas', 'Seuna Yadavas', 'Maratha Empire'],
    heritageHighlights: ['Ellora Caves — Kailasa Temple (UNESCO)', 'Ajanta Caves (UNESCO)', 'Elephanta Caves (UNESCO)', 'Chhatrapati Shivaji Maharaj Terminus (UNESCO)', 'Victorian Gothic & Art Deco Mumbai (UNESCO)', 'Raigad & Maratha Military Landscapes'],
    historyShort: 'Home to Satavahana, Vakataka, and Rashtrakuta rock-cut cave masterpieces at Ajanta and Ellora, and the 17th-century Maratha Empire founded by Chhatrapati Shivaji Maharaj across hundreds of hill and coastal forts.',
    cultureShort: 'Varkari saint-poet tradition (Dnyaneshwar, Tukaram), Lavani & Powada folk forms, Warli tribal painting (GI), Paithani gold-silk sarees (GI), Kolhapuri chappals (GI), and Himroo weaves.',
    festivalsShort: 'Ganesh Chaturthi, Gudi Padwa, Pandharpur Wari, Narali Purnima, and Diwali.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA78FyNLHdJHWadIKDTvfUwOCN6S1xXdQ7iLWXWhAkpWzdRwMokxsBkJthrlRPOhwfWazz3zDjbFrnrdp6LcSmQAn_TiMIV150BileKUCt4LdwmmrI9XnsD5BRjgF69cZinmSNYA9xHlNAEkNZLiva-b3w0_0ye09iUilLQGihTrs4n6xJ0DCGsw8yd4TCKPWgZzzJMIFErWThyQZ87d3cOkF_2_99jOkouS1gCF3juX5_HzoYhrnzBLQ', caption: 'Kailasa Monolithic Temple, Ellora Caves (UNESCO)' },
      { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHQQi7Jy19X7t_NnwGTGgMnpdfFdTj3_MN9oFDOiWq5F7pxa5hOPRDfjTjTsnUvCmBfcLwNL6sfUBeEQ2J9YEoh_8NWsVXJHhshdnv42xBhI1CMLB02aA08RLGYRq8-p62u6RcMGKsM6YPlSpHtNMvGsc5L5JrZ-WUdL8DrweBaQgD6_p-mR6qO2SR1XgTG3GQEdpaj3v04YcvK8KzAI5mJCkf1tGs5CXW-euJTqk_5z0A0VvIbURPLw', caption: 'Raigad Fort Citadel, Western Ghats' },
      { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAojPHhqog7a4JFVA_Diptpyx30dXK7VcNBctbpHFZsAK_j_nzIKWGWGxaLq4jz_sWD9R42UBiFw0cknG0f28QByjY0GBJTnR_r9qpzt19xoS-QZ3uJCrni6m3S_ol_jpvAo05HTZrvJaZGOvFFGhRfLoCBplCoPJPgb2n8j1-8jVdZ9Q9_ZYIuyqwJHDZ3GuhgexMOJlfvE66kp0xRc0caTW1sHcg4qlcQmZDh7CU4NXLpa2AaVcO80Q', caption: 'Paithani Zari Handloom Weaving, Yeola' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Maharashtra',
    reports: [
      { title: 'Maratha Military Landscapes Nomination', agency: 'UNESCO / ASI', year: '2024', highlight: 'India’s serial nomination covering 12 historic hill and coastal forts.' }
    ],
    economicSectors: [
      { label: 'Services & Financial', percentage: 58, color: '#9f3c16' },
      { label: 'Manufacturing & Industry', percentage: 28, color: '#bf542c' },
      { label: 'Agriculture & Agro', percentage: 14, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Cultivated Farmland', percentage: 57, color: '#8b4c00' },
      { label: 'Forest & Sahyadri Reserve', percentage: 20, color: '#2e7d32' },
      { label: 'Urban & Industrial', percentage: 12, color: '#57423b' },
      { label: 'Water & Plateau', percentage: 11, color: '#8a726a' }
    ],
    center: [19.7515, 75.7139]
  },

  'Manipur': {
    name: 'Manipur',
    officialName: 'State of Manipur',
    type: 'State',
    code: 'MN',
    capital: 'Imphal',
    largestCity: 'Imphal',
    population: '2,855,794',
    populationYear: '2011 Census',
    area: '22,327 km²',
    density: '128/km² (2011 Census)',
    officialLanguage: 'Meitei (Manipuri)',
    literacyRate: '76.94%',
    literacyYear: '2011 Census',
    established: '21 January 1972 (Statehood)',
    region: 'Northeast India',
    districtsCount: 16,
    majorRegions: ['Imphal Valley', 'Ukhrul & Senapati Hills', 'Loktak Basin'],
    dynasties: ['Ningthouja Dynasty (Kangla Palace, 33 CE–1891)'],
    heritageHighlights: ['Kangla Fort (Imphal)', 'Loktak Lake & Keibul Lamjao (phumdis)', 'Shree Govindajee Temple', 'INA Memorial (Moirang)'],
    historyShort: 'Historical kingdom of Kangleipak anchored by Kangla Fort in Imphal and documented in the royal chronicle Cheitharon Kumpapa. Site of the historic 1944 Battle of Imphal and Moirang INA flag hoisting.',
    cultureShort: 'Manipuri Raas Leela classical dance, Sankirtana (UNESCO ICH), Thang-Ta martial art, Sagol Kangjei (origins of modern polo), and Wangkhei Phee / Moirang Phee handlooms (GI).',
    festivalsShort: 'Yaoshang, Lai Haraoba, Ningol Chakouba, Kut, and Sangai Festival.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Kangla Fort & Loktak Lake Heritage, Manipur' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Manipur',
    reports: [
      { title: 'Sankirtana Ritual Singing & Drumming', agency: 'UNESCO ICH', year: '2023', highlight: 'Living Vaishnava ritual performance tradition of the Imphal valley.' }
    ],
    economicSectors: [
      { label: 'Services & Trade', percentage: 52, color: '#9f3c16' },
      { label: 'Agriculture & Handloom', percentage: 29, color: '#ae6100' },
      { label: 'Industry', percentage: 19, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Forest Cover', percentage: 74, color: '#2e7d32' },
      { label: 'Valley Farmland', percentage: 16, color: '#8b4c00' },
      { label: 'Loktak & Settlements', percentage: 10, color: '#57423b' }
    ],
    center: [24.6637, 93.9063]
  },

  'Meghalaya': {
    name: 'Meghalaya',
    officialName: 'State of Meghalaya',
    type: 'State',
    code: 'ML',
    capital: 'Shillong',
    largestCity: 'Shillong',
    population: '2,966,889',
    populationYear: '2011 Census',
    area: '22,429 km²',
    density: '132/km² (2011 Census)',
    officialLanguage: 'English (Khasi & Garo associate official)',
    literacyRate: '74.43%',
    literacyYear: '2011 Census',
    established: '21 January 1972',
    region: 'Northeast India (Shillong Plateau)',
    districtsCount: 12,
    majorRegions: ['Khasi Hills', 'Jaintia Hills', 'Garo Hills'],
    dynasties: ['Khasi Syiemships', 'Jaintia Kingdom', 'Garo Nokma Lineage'],
    heritageHighlights: ['Living Root Bridges (Jingkieng Jri — UNESCO Tentative)', 'Nartiang Monoliths (Jaintia Hills)', 'Mawphlang Sacred Grove', 'Cherrapunji/Sohra & Mawsynram'],
    historyShort: 'Known for its centuries-old matrilineal Khasi, Jaintia, and Garo social systems, sacred forest groves, megalithic upright stones at Nartiang, and bio-engineered Ficus elastica living root bridges.',
    cultureShort: 'Ryndia (Eri) silk weaving, bamboo & cane basketry, Wangala hundred-drum dance, Shad Suk Mynsiem, and Khasi oral folklore.',
    festivalsShort: 'Wangala (Garo), Nongkrem Dance & Shad Suk Mynsiem (Khasi), and Behdeinkhlam (Jaintia).',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Living Root Bridges & Nartiang Monoliths, Meghalaya' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Meghalaya',
    reports: [
      { title: 'Jingkieng Jri Living Root Bridge Cultural Landscape', agency: 'UNESCO Tentative List', year: '2023', highlight: 'Over 70 indigenous bio-engineered root bridges documented in Khasi & Jaintia Hills.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 52, color: '#9f3c16' },
      { label: 'Industry & Mining', percentage: 27, color: '#bf542c' },
      { label: 'Agriculture & Horticulture', percentage: 21, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Subtropical Forest', percentage: 76, color: '#2e7d32' },
      { label: 'Agriculture & Plantations', percentage: 16, color: '#8b4c00' },
      { label: 'Settlement & Hills', percentage: 8, color: '#57423b' }
    ],
    center: [25.4670, 91.3662]
  },

  'Mizoram': {
    name: 'Mizoram',
    officialName: 'State of Mizoram',
    type: 'State',
    code: 'MZ',
    capital: 'Aizawl',
    largestCity: 'Aizawl',
    population: '1,097,206',
    populationYear: '2011 Census',
    area: '21,081 km²',
    density: '52/km² (2011 Census)',
    officialLanguage: 'Mizo, English',
    literacyRate: '91.33% (2nd highest state in India)',
    literacyYear: '2011 Census',
    established: '20 February 1987 (Statehood; UT from 1972)',
    region: 'Northeast India (Lushai Hills)',
    districtsCount: 11,
    majorRegions: ['Aizawl Highlands', 'Champhai', 'Lunglei', 'Phawngpui'],
    dynasties: ['Mizo (Sailo) Chieftainships'],
    heritageHighlights: ['Vangchhia Megalithic Menhirs (Kawtchhuah Ropui)', 'Phawngpui Blue Mountain', 'Reiek Heritage Village', 'Solomon’s Temple (Aizawl)'],
    historyShort: 'Land of the Lushai Hills preserving the prehistoric Vangchhia carved stone menhirs (ASI-protected) and the strong Mizo community ethos of Tlawmngaihna (selfless service).',
    cultureShort: 'Mizo Puan handloom textiles (Puanchei, Ngotekherh, Pawndum — GI), Cheraw bamboo dance, Khuallam, and intricate bamboo/cane craft.',
    festivalsShort: 'Chapchar Kut (Spring), Mim Kut, and Pawl Kut.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Vangchhia Megaliths & Lushai Hills, Mizoram' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Mizoram',
    reports: [
      { title: 'Vangchhia Archaeological Heritage Survey', agency: 'ASI Aizawl Circle', year: '2023', highlight: 'Preservation of over 170 engraved sandstone menhirs.' }
    ],
    economicSectors: [
      { label: 'Services & Administration', percentage: 56, color: '#9f3c16' },
      { label: 'Agriculture & Bamboo', percentage: 26, color: '#ae6100' },
      { label: 'Industry', percentage: 18, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Forest Cover (FSI)', percentage: 84, color: '#2e7d32' },
      { label: 'Agriculture', percentage: 11, color: '#8b4c00' },
      { label: 'Settlement', percentage: 5, color: '#57423b' }
    ],
    center: [23.1645, 92.9376]
  },

  'Nagaland': {
    name: 'Nagaland',
    officialName: 'State of Nagaland',
    type: 'State',
    code: 'NL',
    capital: 'Kohima',
    largestCity: 'Dimapur',
    population: '1,978,502',
    populationYear: '2011 Census',
    area: '16,579 km²',
    density: '119/km² (2011 Census)',
    officialLanguage: 'English',
    literacyRate: '79.55%',
    literacyYear: '2011 Census',
    established: '1 December 1963',
    region: 'Northeast India (Naga Hills)',
    districtsCount: 16,
    majorRegions: ['Kohima & Angami Hills', 'Dimapur Plains', 'Mokokchung (Ao)', 'Mon (Konyak)', 'Dzükou Valley'],
    dynasties: ['Kachari Kingdom (Dimapur monoliths)', 'Naga Village Republics'],
    heritageHighlights: ['Kachari Ruins (Dimapur, 10th–16th c.)', 'Kisama Heritage Village', 'Kohima War Cemetery (1944)', 'Khonoma Green Village'],
    historyShort: 'Home to 16 major Naga tribes organized historically in self-governing hilltop village republics, alongside the medieval Kachari monolith ruins of Dimapur and the 1944 Battle of Kohima.',
    cultureShort: 'Chakhesang & Ao Naga warrior shawls (GI), wood carving (log drums), beadwork, cane crafts, and polyphonic folk singing.',
    festivalsShort: 'Hornbill Festival (December), Moatsu (Ao), Sekrenyi (Angami), and Aoling (Konyak).',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Kachari Ruins & Kisama Heritage Village, Nagaland' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Nagaland',
    reports: [
      { title: 'Dimapur Kachari Monoliths Documentation', agency: 'ASI', year: '2023', highlight: 'Conservation of carved sandstone mushroom-shaped monoliths.' }
    ],
    economicSectors: [
      { label: 'Services', percentage: 58, color: '#9f3c16' },
      { label: 'Agriculture & Forestry', percentage: 29, color: '#ae6100' },
      { label: 'Industry', percentage: 13, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Forest Cover', percentage: 73, color: '#2e7d32' },
      { label: 'Terrace & Jhum Farming', percentage: 20, color: '#8b4c00' },
      { label: 'Settlement', percentage: 7, color: '#57423b' }
    ],
    center: [26.1584, 94.5624]
  },

  'Odisha': {
    name: 'Odisha',
    officialName: 'State of Odisha',
    type: 'State',
    code: 'OD',
    capital: 'Bhubaneswar',
    largestCity: 'Bhubaneswar',
    population: '41,974,218',
    populationYear: '2011 Census',
    area: '155,707 km²',
    density: '270/km² (2011 Census)',
    officialLanguage: 'Odia (classical language)',
    literacyRate: '72.87%',
    literacyYear: '2011 Census',
    established: '1 April 1936 (Utkala Dibasa)',
    region: 'Eastern India (Kalinga Coast)',
    districtsCount: 30,
    majorRegions: ['Coastal Kalinga', 'Western Sambalpur', 'Northern Mayurbhanj', 'Southern Koraput'],
    dynasties: ['Kalinga Empire', 'Mahameghavahana (Kharavela)', 'Bhaumakara', 'Somavamshi', 'Eastern Ganga', 'Gajapati'],
    heritageHighlights: ['Konark Sun Temple (UNESCO)', 'Jagannath Temple (Puri)', 'Lingaraja Temple (Bhubaneswar)', 'Udayagiri & Khandagiri Caves', 'Ratnagiri-Lalitgiri Buddhist Triangle'],
    historyShort: 'Ancient Kalinga whose 261 BCE war reshaped Emperor Ashoka’s imperial policy toward Dhamma. Reached an architectural zenith under Eastern Ganga and Gajapati monarchs in Kalinga-style Rekha Deula temples.',
    cultureShort: 'Odissi classical dance, Pattachitra palm-leaf scrolls (GI — Raghurajpur), Cuttack Tarakasi silver filigree (GI), Sambalpuri Ikat (GI), and Mayurbhanj Chhau.',
    festivalsShort: 'Rath Yatra (Puri), Konark Dance Festival, Raja Parba, Nuakhai, and Boita Bandana.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Konark Sun Temple (UNESCO) & Lingaraja Temple, Odisha' },
      { url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', caption: 'Scroll Painting Pigment Tradition (Pattachitra)' },
      { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', caption: 'Sambalpuri Ikat Handloom Weaving' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Odisha',
    reports: [
      { title: 'Konark Sun Temple Structural Monitoring', agency: 'ASI Conservation Branch', year: '2024', highlight: 'Ongoing structural evaluation of the Jagamohana sand-filled core.' }
    ],
    economicSectors: [
      { label: 'Services', percentage: 44, color: '#9f3c16' },
      { label: 'Mining & Metals', percentage: 34, color: '#bf542c' },
      { label: 'Agriculture & Coastal', percentage: 22, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Coastal Farmland', percentage: 39, color: '#8b4c00' },
      { label: 'Forest & Similipal', percentage: 34, color: '#2e7d32' },
      { label: 'Chilika & Urban', percentage: 27, color: '#57423b' }
    ],
    center: [20.9517, 85.0985]
  },

  'Punjab': {
    name: 'Punjab',
    officialName: 'State of Punjab',
    type: 'State',
    code: 'PB',
    capital: 'Chandigarh (shared capital)',
    largestCity: 'Ludhiana',
    population: '27,743,338',
    populationYear: '2011 Census',
    area: '50,362 km²',
    density: '551/km² (2011 Census)',
    officialLanguage: 'Punjabi',
    literacyRate: '75.84%',
    literacyYear: '2011 Census',
    established: '1 November 1966 (linguistic reorganization)',
    region: 'Northern India (Doab, Majha, Malwa)',
    districtsCount: 23,
    majorRegions: ['Majha', 'Doaba', 'Malwa'],
    dynasties: ['Harappan (Ropar)', 'Kushan & Gupta', 'Sikh Misls & Empire (Maharaja Ranjit Singh)'],
    heritageHighlights: ['Sri Harmandir Sahib (Golden Temple), Amritsar', 'Qila Mubarak (Patiala & Bathinda)', 'Jallianwala Bagh', 'Takht Sri Kesgarh Sahib (Anandpur Sahib)', 'Ropar Archaeological Site'],
    historyShort: 'The ancient land of five rivers associated with the Harappan civilization, Rigvedic hymns, and the founding of Sikhism by Guru Nanak Dev Ji, unified politically under Maharaja Ranjit Singh in 1799.',
    cultureShort: 'Bhangra & Giddha folk dances, Phulkari geometric embroidery (GI), Patiala paranda & jutti craft, Gurbani Kirtan, and Sufi poetry (Bulleh Shah, Waris Shah).',
    festivalsShort: 'Vaisakhi, Lohri, Gurpurab, Bandi Chhor Divas, and Hola Mohalla.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Sri Harmandir Sahib (Golden Temple) & Qila Mubarak, Punjab' },
      { url: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80', caption: 'Embroidered Textile Craft Tradition (Phulkari)' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Punjab,_India',
    reports: [
      { title: 'Amritsar Heritage Street & Bathinda Qila Mubarak', agency: 'ASI / Punjab Cultural Affairs', year: '2023', highlight: 'Brick fortification stabilization at the 10th-century Bathinda citadel.' }
    ],
    economicSectors: [
      { label: 'Services', percentage: 46, color: '#9f3c16' },
      { label: 'Agriculture', percentage: 29, color: '#ae6100' },
      { label: 'Industry & Textiles', percentage: 25, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Intensive Farmland', percentage: 82, color: '#8b4c00' },
      { label: 'Urban & Industrial', percentage: 12, color: '#57423b' },
      { label: 'Forest & Scrub', percentage: 6, color: '#2e7d32' }
    ],
    center: [31.1471, 75.3412]
  },

  'Rajasthan': {
    name: 'Rajasthan',
    officialName: 'State of Rajasthan',
    type: 'State',
    code: 'RJ',
    capital: 'Jaipur',
    largestCity: 'Jaipur',
    population: '68,548,437',
    populationYear: '2011 Census',
    area: '342,239 km² (largest state by area)',
    density: '200/km² (2011 Census)',
    officialLanguage: 'Hindi',
    literacyRate: '66.11%',
    literacyYear: '2011 Census',
    established: '30 March 1949 (Rajasthan Day); 1 November 1956 (final integration)',
    region: 'Northwestern India (Thar & Aravalli)',
    districtsCount: 41,
    majorRegions: ['Mewar', 'Marwar', 'Dhundhar', 'Hadoti', 'Shekhawati', 'Vagad'],
    dynasties: ['Harappan (Kalibangan)', 'Gurjara-Pratiharas', 'Sisodia/Guhila', 'Rathore', 'Kachwaha', 'Chauhan'],
    heritageHighlights: ['Six Hill Forts of Rajasthan (UNESCO)', 'Jaipur Walled City & Jantar Mantar (UNESCO)', 'Mehrangarh Fort (Jodhpur)', 'Chand Baori Stepwell (Abhaneri)', 'Ranakpur Jain Temple'],
    historyShort: 'Land of historic Rajput kingdoms (Mewar, Marwar, Amber, Bundi, Bikaner, Jaisalmer) celebrated for arid-climate stepwell engineering, monumental hill citadels, astronomical observatories, and painted havelis.',
    cultureShort: 'Kalbelia dance (UNESCO ICH), Ghoomar, Manganiyar & Langa music, Jaipur Blue Pottery (GI), Bagru/Sanganeri block printing (GI), Bandhani, and Kathputli puppetry.',
    festivalsShort: 'Pushkar Fair, Gangaur, Teej, Desert Festival (Jaisalmer), and Mewar Festival (Udaipur).',
    dataNote: CENSUS_NOTE,
    images: [
      { url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9DDRhwmHz8XRGShujM_nkK_kOK_7pzPcvWXUVatdmSsKkMOyPyhc_q7t1xIrr5U0dOFQGlLF6RVL3jlEyOUGcQT7-p56S3OfIjqNZVgg0azRzKH7WlIpqLoM_aGPOjyKMgumIrMo7vsaaz4JkEZRDnrtjFTKi4W6hPrSfer8k4OU5MkbgueKT7N_OnP7PoqTkZCxEB4hJ7bEaBR6msobEDq8X-xO0Qa_0m4UBjeT4JpPS-Ob8_zPrfg', caption: 'Amer Fort & Rajput Jali Architecture, Jaipur' },
      { url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80', caption: 'Ceramic & Glazed Pottery Craft (Blue Pottery Tradition)' },
      { url: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80', caption: 'Hand-Block Printed Textile Tradition (Bagru/Sanganeri)' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Rajasthan',
    reports: [
      { title: 'Six Hill Forts Conservation Review', agency: 'UNESCO / ASI', year: '2023', highlight: 'Chittorgarh, Kumbhalgarh, Ranthambore, Gagron, Amber, and Jaisalmer monitored.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 46, color: '#9f3c16' },
      { label: 'Agriculture & Livestock', percentage: 29, color: '#ae6100' },
      { label: 'Mining & Textiles', percentage: 25, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Arid & Thar Desert', percentage: 48, color: '#e0a96d' },
      { label: 'Agricultural Land', percentage: 42, color: '#8b4c00' },
      { label: 'Forest & Aravalli', percentage: 10, color: '#2e7d32' }
    ],
    center: [26.9124, 75.7873]
  },

  'Sikkim': {
    name: 'Sikkim',
    officialName: 'State of Sikkim',
    type: 'State',
    code: 'SK',
    capital: 'Gangtok',
    largestCity: 'Gangtok',
    population: '610,577 (smallest state by population)',
    populationYear: '2011 Census',
    area: '7,096 km²',
    density: '86/km² (2011 Census)',
    officialLanguage: 'English, Nepali, Sikkimese (Bhutia), Lepcha',
    literacyRate: '81.42%',
    literacyYear: '2011 Census',
    established: '16 May 1975 (22nd State of India)',
    region: 'Northeast India (Eastern Himalayas)',
    districtsCount: 6,
    majorRegions: ['East (Gangtok)', 'West (Pelling/Yuksom)', 'North (Lachung/Lachen)', 'South (Namchi)'],
    dynasties: ['Namgyal Chogyal Dynasty (1642–1975)'],
    heritageHighlights: ['Khangchendzonga National Park (UNESCO Mixed)', 'Rumtek Monastery', 'Pemayangtse Monastery (1705)', 'Dubdi Monastery (Yuksom, 1701)', 'Rabdentse Palace Ruins'],
    historyShort: 'Former Himalayan kingdom consecrated at Yuksom in 1642 under the Namgyal dynasty. Integrated as India’s 22nd state in 1975 following a public referendum.',
    cultureShort: 'Lepcha, Bhutia, and Nepali traditions, Thangka scroll painting, Lepcha woven textiles, wooden mask carving, and monastic Cham dances.',
    festivalsShort: 'Losoong, Losar, Pang Lhabsol, Saga Dawa, and Bumchu.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Pemayangtse Monastery & Rabdentse Ruins, Sikkim' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Sikkim',
    reports: [
      { title: 'Khangchendzonga Mixed Heritage Conservation', agency: 'UNESCO', year: '2023', highlight: 'Integrates alpine biodiversity with sacred Buddhist-Lepcha beyul landscape.' }
    ],
    economicSectors: [
      { label: 'Services & Eco-Tourism', percentage: 45, color: '#9f3c16' },
      { label: 'Pharma & Hydropower', percentage: 44, color: '#bf542c' },
      { label: 'Organic Agriculture', percentage: 11, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Forest & Alpine Sanctuary', percentage: 47, color: '#2e7d32' },
      { label: 'Snow & Glaciers', percentage: 38, color: '#8a726a' },
      { label: 'Terrace Farming', percentage: 15, color: '#8b4c00' }
    ],
    center: [27.5330, 88.5122]
  },

  'Tamil Nadu': {
    name: 'Tamil Nadu',
    officialName: 'State of Tamil Nadu',
    type: 'State',
    code: 'TN',
    capital: 'Chennai',
    largestCity: 'Chennai',
    population: '72,147,030',
    populationYear: '2011 Census',
    area: '130,058 km²',
    density: '555/km² (2011 Census)',
    officialLanguage: 'Tamil (classical language)',
    literacyRate: '80.09%',
    literacyYear: '2011 Census',
    established: '26 January 1950 (Madras State); renamed Tamil Nadu 14 January 1969',
    region: 'Southern India (Coromandel Coast & Kaveri Delta)',
    districtsCount: 38,
    majorRegions: ['Chola Nadu (Kaveri)', 'Pandya Nadu (Madurai)', 'Kongu Nadu', 'Tondai Nadu (Chennai/Kanchi)'],
    dynasties: ['Chera, Chola & Pandya (Sangam Era)', 'Pallavas', 'Imperial Cholas', 'Vijayanagara & Nayaks', 'Marathas of Thanjavur'],
    heritageHighlights: ['Great Living Chola Temples — Thanjavur, Gangaikonda Cholapuram, Darasuram (UNESCO)', 'Group of Monuments at Mahabalipuram (UNESCO)', 'Nilgiri Mountain Railway (UNESCO)', 'Meenakshi Amman Temple (Madurai)', 'Ramanathaswamy Temple (Rameswaram)'],
    historyShort: 'Continuous literary and architectural heritage reaching back over 2,000 years to the Sangam era. Shaped by Pallava shore monuments, Imperial Chola bronze metallurgy and soaring vimanas, and Pandya-Nayak temple cities.',
    cultureShort: 'Bharatanatyam, Carnatic music (Margazhi season), Kanchipuram silk (GI), Swamimalai bronze casting (GI), Tanjore gold-leaf painting (GI), and Chettinad architecture.',
    festivalsShort: 'Pongal, Puthandu, Chithirai Festival (Madurai), Karthigai Deepam, and Natyanjali.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=600&q=80', caption: 'Dravidian Temple Gopuram Architecture, Tamil Nadu' },
      { url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80', caption: 'Kanchipuram Silk Weaving Tradition' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Tamil_Nadu',
    reports: [
      { title: 'Great Living Chola Temples Conservation', agency: 'ASI Chennai Circle', year: '2023', highlight: 'Periodic granite vimana conservation across Thanjavur and Darasuram.' }
    ],
    economicSectors: [
      { label: 'Services & IT', percentage: 54, color: '#9f3c16' },
      { label: 'Manufacturing & Auto', percentage: 33, color: '#bf542c' },
      { label: 'Agriculture & Delta', percentage: 13, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Cropped Area', percentage: 46, color: '#8b4c00' },
      { label: 'Forest & Hills', percentage: 20, color: '#2e7d32' },
      { label: 'Urban & Industrial', percentage: 34, color: '#57423b' }
    ],
    center: [11.1271, 78.6569]
  },

  'Telangana': {
    name: 'Telangana',
    officialName: 'State of Telangana',
    type: 'State',
    code: 'TS',
    capital: 'Hyderabad',
    largestCity: 'Hyderabad',
    population: '35,003,674 (2011 Census, post-2014 boundary)',
    populationYear: '2011 Census',
    area: '112,077 km²',
    density: '312/km² (derived from 2011 Census population & post-2014 area)',
    officialLanguage: 'Telugu, Urdu',
    literacyRate: '66.54% (2011 Census, Telangana districts)',
    literacyYear: '2011 Census',
    established: '2 June 2014 (29th state created; now 28 states)',
    region: 'Southern India (Deccan Plateau)',
    districtsCount: 33,
    majorRegions: ['Hyderabad-Secunderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar'],
    dynasties: ['Satavahanas', 'Kakatiya Dynasty (Warangal)', 'Qutb Shahi Sultanate (Golconda)', 'Asaf Jahi Nizams'],
    heritageHighlights: ['Kakatiya Rudreshwara (Ramappa) Temple (UNESCO 2021)', 'Charminar & Golconda Fort (Hyderabad)', 'Warangal Fort & Kakatiya Kala Thoranam', 'Thousand Pillar Temple (Hanamkonda)', 'Chowmahalla Palace'],
    historyShort: 'Carved from Andhra Pradesh on 2 June 2014. Anchored by the Kakatiya dynasty’s floating-brick engineering at Ramappa Temple, the Qutb Shahi citadel of Golconda, and the Asaf Jahi legacy of Hyderabad.',
    cultureShort: 'Perini Shivatandavam dance, Oggu Katha storytelling, Pochampally Ikat (GI), Cheriyal scroll painting (GI), Nirmal toys (GI), Pembarthi brassware, and Hyderabadi Bidri/Deccani cuisine.',
    festivalsShort: 'Bathukamma, Bonalu, Medaram Sammakka Saralamma Jatara, Ugadi, and Eid-ul-Fitr.',
    dataNote: 'Figures reflect post-2 June 2014 boundaries using official 2011 Census district totals.',
    images: [
      { url: '', caption: 'Ramappa Temple (UNESCO), Charminar & Golconda Fort, Telangana' },
      { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', caption: 'Pochampally Ikat Handloom Silk Tradition' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Telangana',
    reports: [
      { title: 'Kakatiya Rudreshwara (Ramappa) Temple Inscription', agency: 'UNESCO / ASI', year: '2021', highlight: 'Inscribed for sandbox earthquake foundations and lightweight floating bricks.' }
    ],
    economicSectors: [
      { label: 'Services, IT & Pharma', percentage: 64, color: '#9f3c16' },
      { label: 'Industry', percentage: 19, color: '#bf542c' },
      { label: 'Agriculture', percentage: 17, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Agricultural Land', percentage: 47, color: '#8b4c00' },
      { label: 'Forest Cover', percentage: 24, color: '#2e7d32' },
      { label: 'Deccan Urban & Lakes', percentage: 29, color: '#57423b' }
    ],
    center: [18.1124, 79.0193]
  },

  'Tripura': {
    name: 'Tripura',
    officialName: 'State of Tripura',
    type: 'State',
    code: 'TR',
    capital: 'Agartala',
    largestCity: 'Agartala',
    population: '3,673,917',
    populationYear: '2011 Census',
    area: '10,491.69 km²',
    density: '350/km² (2011 Census)',
    officialLanguage: 'Bengali, Kokborok, English',
    literacyRate: '87.22%',
    literacyYear: '2011 Census',
    established: '21 January 1972 (Statehood)',
    region: 'Northeast India',
    districtsCount: 8,
    majorRegions: ['West Tripura (Agartala)', 'Unakoti', 'Gomati (Udaipur)', 'Dhalai'],
    dynasties: ['Manikya Dynasty of Twipra Kingdom'],
    heritageHighlights: ['Unakoti Rock-Cut Shaiva Bas-Reliefs (7th–9th c.)', 'Ujjayanta Palace (Agartala)', 'Neermahal Water Palace', 'Tripura Sundari Temple (Udaipur)'],
    historyShort: 'One of the oldest princely kingdoms of the northeast ruled by the Manikya dynasty (chronicled in the Rajmala), known for monumental hillside bas-reliefs at Unakoti and Indo-Saracenic palaces.',
    cultureShort: 'Risa/Rignai/Rikutu Tripuri handloom (GI), bamboo & cane architecture, Hojagiri balancing dance, and Garia folk rituals.',
    festivalsShort: 'Kharchi Puja, Garia Puja, Ker Puja, Durga Puja, and Unakoti Festival.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Unakoti Rock-Cut Reliefs & Neermahal, Tripura' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Tripura',
    reports: [
      { title: 'Unakoti Rock-Cut Reliefs Tentative Listing', agency: 'UNESCO / ASI', year: '2023', highlight: 'Conservation of colossal weathered sandstone reliefs.' }
    ],
    economicSectors: [
      { label: 'Services', percentage: 46, color: '#9f3c16' },
      { label: 'Agriculture & Rubber', percentage: 30, color: '#ae6100' },
      { label: 'Gas, Handloom & Industry', percentage: 24, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Forest Cover', percentage: 73, color: '#2e7d32' },
      { label: 'Agriculture & Plantations', percentage: 21, color: '#8b4c00' },
      { label: 'Settlement', percentage: 6, color: '#57423b' }
    ],
    center: [23.9408, 91.9882]
  },

  'Uttar Pradesh': {
    name: 'Uttar Pradesh',
    officialName: 'State of Uttar Pradesh',
    type: 'State',
    code: 'UP',
    capital: 'Lucknow',
    largestCity: 'Lucknow (municipal) / Kanpur (historically industrial metro)',
    population: '199,812,341 (most populous state in India)',
    populationYear: '2011 Census',
    area: '240,928 km²',
    density: '829/km² (2011 Census)',
    officialLanguage: 'Hindi, Urdu',
    literacyRate: '67.68%',
    literacyYear: '2011 Census',
    established: '24 January 1950 (United Provinces renamed UP)',
    region: 'Northern India (Gangetic Plain)',
    districtsCount: 75,
    majorRegions: ['Awadh', 'Braj', 'Bundelkhand', 'Purvanchal', 'Rohilkhand', 'Doab'],
    dynasties: ['Kosala & Kashi Mahajanapadas', 'Mauryas', 'Kushans (Mathura)', 'Guptas', 'Sharqis (Jaunpur)', 'Mughals', 'Nawabs of Awadh'],
    heritageHighlights: ['Taj Mahal, Agra (UNESCO)', 'Agra Fort (UNESCO)', 'Fatehpur Sikri (UNESCO)', 'Sarnath (Dhamek Stupa)', 'Varanasi Ghats & Kashi Vishwanath', 'Bara Imambara (Lucknow)'],
    historyShort: 'Central theater of Gangetic history encompassing Ayodhya, Mathura, Sarnath (Buddha’s first sermon), Varanasi, imperial Mughal capitals at Agra and Fatehpur Sikri, and the Nawabi culture of Lucknow.',
    cultureShort: 'Kathak classical dance (Lucknow & Banaras gharanas), Banarasi brocade silk (GI), Lucknow Chikankari (GI), Moradabad brassware, Khurja pottery, and Awadhi cuisine.',
    festivalsShort: 'Kumbh / Maha Kumbh Mela (Prayagraj), Dev Deepawali (Varanasi), Lathmar Holi (Barsana), and Taj Mahotsav.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=600&q=80', caption: 'Taj Mahal, Agra (UNESCO World Heritage Site)' },
      { url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80', caption: 'Banarasi Zari Brocade Silk Tradition' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Uttar_Pradesh',
    reports: [
      { title: 'Taj Trapezium Zone Air & Marble Audit', agency: 'ASI Agra Circle', year: '2023', highlight: 'Periodic mud-pack cleaning and environmental monitoring.' }
    ],
    economicSectors: [
      { label: 'Services', percentage: 48, color: '#9f3c16' },
      { label: 'Agriculture', percentage: 26, color: '#ae6100' },
      { label: 'Industry & Handlooms', percentage: 26, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Gangetic Farmland', percentage: 69, color: '#8b4c00' },
      { label: 'Settlement & Urban', percentage: 22, color: '#57423b' },
      { label: 'Forest & Terai', percentage: 9, color: '#2e7d32' }
    ],
    center: [26.8467, 80.9462]
  },

  'Uttarakhand': {
    name: 'Uttarakhand',
    officialName: 'State of Uttarakhand',
    type: 'State',
    code: 'UK',
    capital: 'Dehradun (Winter); Bhararisain, Gairsain (Summer)',
    largestCity: 'Dehradun',
    population: '10,086,292',
    populationYear: '2011 Census',
    area: '53,483 km²',
    density: '189/km² (2011 Census)',
    officialLanguage: 'Hindi (Sanskrit second official language)',
    literacyRate: '78.82%',
    literacyYear: '2011 Census',
    established: '9 November 2000 (as Uttaranchal; renamed Uttarakhand 2007)',
    region: 'Northern India (Garhwal & Kumaon Himalayas)',
    districtsCount: 13,
    majorRegions: ['Garhwal', 'Kumaon'],
    dynasties: ['Katyuri Dynasty', 'Chand Dynasty (Kumaon)', 'Garhwal Kingdom (Panwar/Shah)'],
    heritageHighlights: ['Nanda Devi & Valley of Flowers (UNESCO)', 'Kedarnath & Badrinath Shrines', 'Jageshwar Temple Complex (Almora)', 'Haridwar Har Ki Pauri', 'Rishikesh & Katarmal Sun Temple'],
    historyShort: 'Historic Himalayan region of Garhwal and Kumaon preserving Katyuri and Chand stone temples (Jageshwar, Baijnath, Katarmal) and the Char Dham pilgrimage sites along the Alaknanda and Bhagirathi headwaters.',
    cultureShort: 'Aipan geometric folk art (GI — Kumaon), Ringaal bamboo craft, Garhwali & Kumaoni wood carving, Jagar spiritual ballads, and Bhotiya wool weaves.',
    festivalsShort: 'Kumbh Mela (Haridwar), Nanda Devi Raj Jat, Harela, Phool Dei, and Kumaoni Holi.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Jageshwar Temple Complex & Kedarnath Shrine, Uttarakhand' },
      { url: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=600&q=80', caption: 'Himalayan Mountain Valley Landscape' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Uttarakhand',
    reports: [
      { title: 'Jageshwar Group of Temples Conservation', agency: 'ASI Dehradun Circle', year: '2023', highlight: 'Preservation of over 124 Nagara-style stone shrines amid deodar forests.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 43, color: '#9f3c16' },
      { label: 'Industry & Hydro', percentage: 45, color: '#bf542c' },
      { label: 'Agriculture & Forestry', percentage: 12, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Forest & Alpine', percentage: 65, color: '#2e7d32' },
      { label: 'Glaciers & Peaks', percentage: 20, color: '#8a726a' },
      { label: 'Terrace Farming & Towns', percentage: 15, color: '#8b4c00' }
    ],
    center: [30.0668, 79.0193]
  },

  'West Bengal': {
    name: 'West Bengal',
    officialName: 'State of West Bengal',
    type: 'State',
    code: 'WB',
    capital: 'Kolkata',
    largestCity: 'Kolkata',
    population: '91,276,115',
    populationYear: '2011 Census',
    area: '88,752 km²',
    density: '1,028/km² (2011 Census)',
    officialLanguage: 'Bengali, English (regional: Nepali, Hindi, Urdu, Santhali, etc.)',
    literacyRate: '76.26%',
    literacyYear: '2011 Census',
    established: '26 January 1950 (West Bengal province from 1947)',
    region: 'Eastern India (Bengal Delta & Darjeeling Himalayas)',
    districtsCount: 23,
    majorRegions: ['Rarh Bengal', 'Gangetic Delta & Sundarbans', 'North Bengal & Dooars', 'Darjeeling Hills'],
    dynasties: ['Pala Empire', 'Sena Dynasty', 'Bengal Sultanate (Gaur/Pandua)', 'Malla Kings (Bishnupur)', 'Nawabs of Bengal'],
    heritageHighlights: ['Santiniketan (UNESCO 2023)', 'Sundarbans National Park (UNESCO)', 'Darjeeling Himalayan Railway (UNESCO)', 'Bishnupur Terracotta Temples', 'Victoria Memorial & Hazarduari Palace', 'Gaur & Pandua'],
    historyShort: 'Anchored by Pala Buddhist art, medieval Gaur and Pandua Sultanate brickwork, Malla terracotta shrines of Bishnupur, and the 19th–20th century Bengal Renaissance including Rabindranath Tagore’s Santiniketan.',
    cultureShort: 'Durga Puja in Kolkata (UNESCO ICH 2021), Baul mystic music, Nakshi Kantha embroidery (GI), Baluchari & Jamdani silk weaves (GI), Bankura terracotta horses (GI), and Purulia Chhau.',
    festivalsShort: 'Durga Puja, Poila Boishakh, Poush Mela (Santiniketan), Kali Puja, and Gangasagar Mela.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Bishnupur Terracotta Temples & Victoria Memorial, West Bengal' },
      { url: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80', caption: 'Embroidered Hand-Stitch Textile (Kantha Tradition)' },
      { url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80', caption: 'Baluchari & Handloom Silk Tradition' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/West_Bengal',
    reports: [
      { title: 'Santiniketan World Heritage Inscription', agency: 'UNESCO World Heritage Committee', year: '2023', highlight: 'Visva-Bharati campus recognized as India’s 41st World Heritage Site.' }
    ],
    economicSectors: [
      { label: 'Services & Creative', percentage: 56, color: '#9f3c16' },
      { label: 'Industry, Jute & Tea', percentage: 24, color: '#bf542c' },
      { label: 'Agriculture & Rice', percentage: 20, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Fertile Delta Farmland', percentage: 61, color: '#8b4c00' },
      { label: 'Sundarbans & Hill Forests', percentage: 19, color: '#2e7d32' },
      { label: 'Urban & Wetlands', percentage: 20, color: '#57423b' }
    ],
    center: [22.9868, 87.8550]
  },

  // ======================= 8 UNION TERRITORIES =======================
  'Andaman and Nicobar Islands': {
    name: 'Andaman and Nicobar Islands',
    officialName: 'Union Territory of Andaman and Nicobar Islands',
    type: 'Union Territory',
    code: 'AN',
    capital: 'Sri Vijaya Puram (formerly Port Blair, renamed September 2024)',
    largestCity: 'Sri Vijaya Puram (Port Blair)',
    population: '380,581',
    populationYear: '2011 Census',
    area: '8,249 km²',
    density: '46/km² (2011 Census)',
    officialLanguage: 'Hindi, English',
    literacyRate: '86.63%',
    literacyYear: '2011 Census',
    established: '1 November 1956 (Union Territory)',
    region: 'Bay of Bengal Archipelago',
    districtsCount: 3,
    majorRegions: ['North & Middle Andaman', 'South Andaman', 'Nicobar Islands'],
    dynasties: ['Chola Naval Expeditions (11th c.)', 'Indigenous Andamanese & Nicobarese Heritage', 'British Penal Settlement (1858–1947)'],
    heritageHighlights: ['Cellular Jail National Memorial (Kala Pani)', 'Netaji Subhas Chandra Bose Island (Ross Island) Ruins', 'Viper Island', 'Baratang Limestone Caves'],
    historyShort: 'Over 570 islands spanning the Bay of Bengal, inhabited for millennia by indigenous Andamanese and Nicobarese communities. Central to India’s freedom struggle through the Cellular Jail in Sri Vijaya Puram.',
    cultureShort: 'Shell craft, padauk wood carving, bamboo basketry, and rich multicultural island traditions.',
    festivalsShort: 'Island Tourism Festival, Subhash Mela, and Vivekananda Mela.',
    dataNote: CENSUS_NOTE + ' Capital city Port Blair was officially renamed Sri Vijaya Puram in September 2024.',
    images: [
      { url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80', caption: 'Coastal Island Landscape' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Andaman_and_Nicobar_Islands',
    reports: [
      { title: 'Cellular Jail National Memorial Preservation', agency: 'Ministry of Culture / ASI', year: '2023', highlight: 'Structural upkeep of the seven-wing brick memorial complex.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 68, color: '#9f3c16' },
      { label: 'Fisheries & Agro', percentage: 18, color: '#ae6100' },
      { label: 'Construction & Small Ind.', percentage: 14, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Tropical Forest Cover', percentage: 81, color: '#2e7d32' },
      { label: 'Plantations & Coast', percentage: 19, color: '#8b4c00' }
    ],
    center: [11.7401, 92.6586]
  },

  'Chandigarh': {
    name: 'Chandigarh',
    officialName: 'Union Territory of Chandigarh',
    type: 'Union Territory',
    code: 'CH',
    capital: 'Chandigarh',
    largestCity: 'Chandigarh',
    population: '1,055,450',
    populationYear: '2011 Census',
    area: '114 km²',
    density: '9,258/km² (2011 Census)',
    officialLanguage: 'English',
    literacyRate: '86.05%',
    literacyYear: '2011 Census',
    established: '1 November 1966 (UT; designed 1951–1965)',
    region: 'Northern India (Shared capital of Punjab & Haryana)',
    districtsCount: 1,
    majorRegions: ['Capitol Complex (Sector 1)', 'Sector 17 Plaza', 'Sukhna Lake'],
    dynasties: ['Post-Independence Modernist Urban Planning (Le Corbusier)'],
    heritageHighlights: ['Chandigarh Capitol Complex (UNESCO 2016)', 'Rock Garden of Nek Chand', 'Open Hand Monument', 'Government Museum and Art Gallery (Gandhara Collection)'],
    historyShort: 'Commissioned after the 1947 Partition as the planned modernist capital of Punjab, conceived by Le Corbusier alongside Pierre Jeanneret, Jane Drew, and Maxwell Fry.',
    cultureShort: 'Modernist architectural heritage, Gandhara sculptures and Pahari miniature collections at the Government Museum, and Nek Chand’s recycled-material Rock Garden.',
    festivalsShort: 'Rose Festival, Chandigarh Carnival, and Chrysanthemum Show.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Chandigarh Capitol Complex (UNESCO Modernist Heritage)' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Chandigarh',
    reports: [
      { title: 'Capitol Complex Architectural Work of Le Corbusier', agency: 'UNESCO', year: '2023', highlight: 'Serial World Heritage site covering Secretariat, High Court, and Legislative Assembly.' }
    ],
    economicSectors: [
      { label: 'Services & Administration', percentage: 86, color: '#9f3c16' },
      { label: 'Industry', percentage: 13, color: '#bf542c' },
      { label: 'Agriculture', percentage: 1, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Planned Urban Grid', percentage: 78, color: '#57423b' },
      { label: 'Green Belts & Sukhna', percentage: 22, color: '#2e7d32' }
    ],
    center: [30.7333, 76.7794]
  },

  'Dadra and Nagar Haveli and Daman and Diu': {
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    officialName: 'Union Territory of Dadra and Nagar Haveli and Daman and Diu',
    type: 'Union Territory',
    code: 'DN',
    capital: 'Daman',
    largestCity: 'Silvassa',
    population: '586,956 (combined 2011 Census: DNH 343,709 + Daman & Diu 243,247)',
    populationYear: '2011 Census',
    area: '603 km² (DNH 491 km² + Daman 72 km² + Diu 40 km²)',
    density: '973/km² (derived from combined 2011 Census & area)',
    officialLanguage: 'Gujarati, Konkani, Hindi, English',
    literacyRate: '80.5% (approx. weighted 2011 Census)',
    literacyYear: '2011 Census',
    established: '26 January 2020 (merger of the two former UTs)',
    region: 'Western India (Coastal Enclaves & Inland Sahyadri Foothills)',
    districtsCount: 3,
    majorRegions: ['Daman', 'Diu', 'Dadra and Nagar Haveli (Silvassa)'],
    dynasties: ['Western Kshatrapas', 'Gujarat Sultanate', 'Portuguese Administration (until 1954/1961)'],
    heritageHighlights: ['Diu Fort (1535)', 'St. Paul’s Church (Diu)', 'Moti Daman Fort (St. Jerome Fort)', 'Warli & Kokna Tribal Villages (Silvassa)'],
    historyShort: 'Formed in January 2020 by merging Dadra and Nagar Haveli (liberated 1954) and Daman and Diu (liberated 1961). Blends coastal Portuguese fortresses with inland Warli and Kokna tribal heritage.',
    cultureShort: 'Warli murals, Tarpa dance, bamboo craft, coastal Indo-Portuguese architecture, and Gujarati-Konkani culinary traditions.',
    festivalsShort: 'Nariyal Purnima, Tarpa Festival, Diu Festival, and Gangaji Fair.',
    dataNote: 'Population, density, and literacy combine official 2011 Census totals of the two formerly separate UTs merged on 26 January 2020.',
    images: [
      { url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80', caption: 'Western Coastal Fort & Maritime Enclave Heritage' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Dadra_and_Nagar_Haveli_and_Daman_and_Diu',
    reports: [
      { title: 'Diu & Moti Daman Fort Conservation', agency: 'ASI Vadodara Circle', year: '2023', highlight: 'Preservation of coastal sea-bastions and baroque church facades.' }
    ],
    economicSectors: [
      { label: 'Manufacturing & Textiles', percentage: 64, color: '#bf542c' },
      { label: 'Services & Tourism', percentage: 33, color: '#9f3c16' },
      { label: 'Agriculture & Fishing', percentage: 3, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Forest & Inland Hills', percentage: 35, color: '#2e7d32' },
      { label: 'Urban & Industrial', percentage: 45, color: '#57423b' },
      { label: 'Agriculture & Coast', percentage: 20, color: '#8b4c00' }
    ],
    center: [20.3974, 72.8328]
  },

  'Delhi': {
    name: 'Delhi',
    officialName: 'National Capital Territory of Delhi',
    type: 'Union Territory',
    code: 'DL',
    capital: 'New Delhi',
    largestCity: 'Delhi',
    population: '16,787,941',
    populationYear: '2011 Census',
    area: '1,484 km²',
    density: '11,320/km² (2011 Census — highest in India)',
    officialLanguage: 'Hindi, English (Urdu & Punjabi additional official)',
    literacyRate: '86.21%',
    literacyYear: '2011 Census',
    established: '1 November 1956 (UT); 1 February 1992 (NCT status)',
    region: 'Northern India (Yamuna Basin)',
    districtsCount: 11,
    majorRegions: ['Shahjahanabad (Old Delhi)', 'Lutyens’ New Delhi', 'Mehrauli', 'Nizamuddin'],
    dynasties: ['Tomaras (Lal Kot)', 'Chauhans', 'Delhi Sultanate (5 dynasties)', 'Mughals', 'British Raj (New Delhi, 1931)'],
    heritageHighlights: ['Qutb Minar & Complex (UNESCO)', 'Humayun’s Tomb (UNESCO)', 'Red Fort Complex (UNESCO)', 'Jama Masjid & Chandni Chowk', 'India Gate & Rashtrapati Bhavan', 'Lodhi Gardens'],
    historyShort: 'Layered historic urban landscape spanning over a millennium across the cities of Lal Kot, Siri, Tughlaqabad, Jahanpanah, Firozabad, Dinpanah (Purana Qila), Shahjahanabad, and New Delhi.',
    cultureShort: 'Hindustani classical music, Qawwali at Nizamuddin Dargah, Urdu poetry (Mushaira), Zardozi embroidery, and centuries-old culinary traditions.',
    festivalsShort: 'Diwali, Eid-ul-Fitr, Republic Day Parade, Phool Walon Ki Sair, and Qutub Festival.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Qutb Minar, Humayun’s Tomb & Red Fort Complex (UNESCO), Delhi' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Delhi',
    reports: [
      { title: 'Humayun’s Tomb & Red Fort Conservation', agency: 'ASI Delhi Circle', year: '2023', highlight: 'Ongoing sandstone and marble inlay conservation across UNESCO precincts.' }
    ],
    economicSectors: [
      { label: 'Services & Finance', percentage: 85, color: '#9f3c16' },
      { label: 'Industry', percentage: 13, color: '#bf542c' },
      { label: 'Agriculture', percentage: 2, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Urban & Built-Up', percentage: 75, color: '#57423b' },
      { label: 'Ridge Forest & Parks', percentage: 13, color: '#2e7d32' },
      { label: 'Yamuna Floodplain & Agro', percentage: 12, color: '#8b4c00' }
    ],
    center: [28.7041, 77.1025]
  },

  'Jammu and Kashmir': {
    name: 'Jammu and Kashmir',
    officialName: 'Union Territory of Jammu and Kashmir',
    type: 'Union Territory',
    code: 'JK',
    capital: 'Srinagar (Summer), Jammu (Winter)',
    largestCity: 'Srinagar',
    population: '12,267,013 (2011 Census, former J&K excl. Leh & Kargil districts)',
    populationYear: '2011 Census',
    area: '42,241 km² (administered area under UT boundary; official maps include full region)',
    density: '290/km² (approx. derived from 2011 Census excl. Ladakh districts)',
    officialLanguage: 'Kashmiri, Dogri, Urdu, Hindi, English',
    literacyRate: '67.16% (2011 Census, undivided state figure)',
    literacyYear: '2011 Census',
    established: '31 October 2019 (Jammu and Kashmir Reorganisation Act, 2019)',
    region: 'Northern India (Kashmir Valley & Jammu Hills)',
    districtsCount: 20,
    majorRegions: ['Kashmir Valley', 'Jammu Region', 'Pir Panjal'],
    dynasties: ['Karkota Dynasty', 'Utpala & Lohara', 'Shah Mir Dynasty', 'Mughals', 'Dogra Dynasty (1846–1947)'],
    heritageHighlights: ['Martand Sun Temple Ruins (8th c.)', 'Shalimar & Nishat Mughal Gardens (Srinagar)', 'Bahu Fort & Raghunath Temple (Jammu)', 'Jamia Masjid (Srinagar)', 'Awantipora Ruins'],
    historyShort: 'Chronicled in Kalhana’s 12th-century Rajatarangini. Flourished as a center of Sanskrit scholarship, Shaivism, Buddhism, and Sufism under the Karkotas, Utpalas, Shah Mir sultans, Mughals, and Dogras.',
    cultureShort: 'Srinagar is a UNESCO Creative City of Crafts & Folk Art. Renowned for Pashmina & Kani shawls (GI), Sozni embroidery, walnut wood carving (GI), papier-mâché, Basohli painting (GI), and Sufiana Kalam.',
    festivalsShort: 'Navreh, Eid-ul-Fitr, Tulip Festival, Lohri (Jammu), and Herath (Maha Shivaratri).',
    dataNote: 'Reorganized as a UT on 31 October 2019 (separating Ladakh). Literacy reflects the 2011 Census undivided state report; population excludes Leh and Kargil districts.',
    images: [
      { url: '', caption: 'Dal Lake, Shalimar Gardens & Martand Sun Temple, J&K' },
      { url: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=600&q=80', caption: 'Himalayan Valley & Lake Landscape' },
      { url: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80', caption: 'Fine Embroidered Textile Tradition (Sozni/Pashmina)' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Jammu_and_Kashmir_(union_territory)',
    reports: [
      { title: 'Srinagar UNESCO Creative City of Crafts', agency: 'UNESCO', year: '2023', highlight: 'Global recognition for Pashmina, Kani weaving, and papier-mâché craft clusters.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 56, color: '#9f3c16' },
      { label: 'Horticulture & Agro', percentage: 26, color: '#ae6100' },
      { label: 'Handicrafts & Industry', percentage: 18, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Forest & Alpine Mountains', percentage: 55, color: '#2e7d32' },
      { label: 'Orchards & Terraces', percentage: 33, color: '#8b4c00' },
      { label: 'Lakes & Urban', percentage: 12, color: '#57423b' }
    ],
    center: [33.7782, 76.5762]
  },

  'Ladakh': {
    name: 'Ladakh',
    officialName: 'Union Territory of Ladakh',
    type: 'Union Territory',
    code: 'LA',
    capital: 'Leh (administrative center; Kargil serves as joint division HQ)',
    largestCity: 'Leh',
    population: '274,289 (2011 Census: Leh 133,487 + Kargil 140,802)',
    populationYear: '2011 Census',
    area: '59,146 km² (administered area under UT)',
    density: '4.6/km² (2011 Census district totals)',
    officialLanguage: 'Hindi, English (Ladakhi/Bhoti, Purgi & Balti widely spoken)',
    literacyRate: '74.3% (approx. combined 2011 Census Leh/Kargil)',
    literacyYear: '2011 Census',
    established: '31 October 2019 (Jammu and Kashmir Reorganisation Act, 2019)',
    region: 'Trans-Himalayan High-Altitude Desert',
    districtsCount: 2,
    majorRegions: ['Leh (Indus Valley, Nubra, Changthang)', 'Kargil (Suru & Zanskar Valleys)'],
    dynasties: ['Namgyal Dynasty of Ladakh (15th–19th c.)', 'Dogra Dynasty (1834–1947)'],
    heritageHighlights: ['Leh Palace (17th c.)', 'Hemis Monastery', 'Alchi Choskor Murals (11th c.)', 'Thiksey & Lamayuru Monasteries', 'Zanskar Valley (Phugtal Monastery)'],
    historyShort: 'Crossroads of trans-Himalayan Silk Route trade linking Kashmir, Tibet, and Central Asia. Preserves rare 11th-century Indo-Kashmiri Buddhist murals at Alchi and towering fortress-monasteries of the Namgyal kingdom.',
    cultureShort: 'Changthangi Pashmina wool source (GI), Thangka painting, ladakhi Raktsey Karpo apricot (GI), wood carving (GI), and masked Cham monastic dances.',
    festivalsShort: 'Hemis Tsechu, Losar, Ladakh Festival, Dosmoche, and Sindhu Darshan.',
    dataNote: 'Carved out as a separate UT on 31 October 2019. Population reflects 2011 Census totals for Leh and Kargil districts.',
    images: [
      { url: '', caption: 'Leh Palace, Alchi Murals & Hemis Monastery, Ladakh' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Ladakh',
    reports: [
      { title: 'Alchi & Leh Old Town Conservation', agency: 'ASI / Heritage Trusts', year: '2023', highlight: 'Mud-brick seismic stabilization and mural preservation.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 64, color: '#9f3c16' },
      { label: 'Livestock & Agro', percentage: 24, color: '#ae6100' },
      { label: 'Solar & Crafts', percentage: 12, color: '#bf542c' }
    ],
    landUse: [
      { label: 'High-Altitude Cold Desert', percentage: 92, color: '#8a726a' },
      { label: 'Valleys & Settlements', percentage: 8, color: '#8b4c00' }
    ],
    center: [34.1526, 77.5771]
  },

  'Lakshadweep': {
    name: 'Lakshadweep',
    officialName: 'Union Territory of Lakshadweep',
    type: 'Union Territory',
    code: 'LD',
    capital: 'Kavaratti',
    largestCity: 'Kavaratti',
    population: '64,473 (smallest UT by population)',
    populationYear: '2011 Census',
    area: '32 km² (smallest UT by area)',
    density: '2,149/km² (2011 Census)',
    officialLanguage: 'Malayalam, English (Mahl in Minicoy)',
    literacyRate: '91.85%',
    literacyYear: '2011 Census',
    established: '1 November 1956 (Laccadive, Minicoy & Amindivi; renamed Lakshadweep 1973)',
    region: 'Arabian Sea Coral Archipelago',
    districtsCount: 1,
    majorRegions: ['Kavaratti', 'Agatti', 'Amini', 'Minicoy', 'Bangaram'],
    dynasties: ['Chera & Arakkal Maritime Lineage'],
    heritageHighlights: ['Ujra Mosque (Kavaratti — driftwood carving)', 'Minicoy Lighthouse (1885)', 'Coral Atolls & Lagoon Reefs'],
    historyShort: 'India’s smallest Union Territory comprising 36 coral islands and atolls in the Arabian Sea along ancient Malabar-Arabia maritime sailing routes.',
    cultureShort: 'Kolkali and Parichakali folk dances, Lava dance (Minicoy), coir weaving, and traditional coral-stone & driftwood carpentry.',
    festivalsShort: 'Eid-ul-Fitr, Milad-un-Nabi, and Lakshadweep Island Festival.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80', caption: 'Coral Coast & Island Horizon' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Lakshadweep',
    reports: [
      { title: 'Coral Atoll Coastal Resilience Survey', agency: 'UT Administration / MoEFCC', year: '2023', highlight: 'Ecological monitoring across inhabited coral lagoons.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 60, color: '#9f3c16' },
      { label: 'Fisheries & Coconut', percentage: 35, color: '#ae6100' },
      { label: 'Coir & Crafts', percentage: 5, color: '#bf542c' }
    ],
    landUse: [
      { label: 'Coconut Groves & Coastal Flora', percentage: 78, color: '#2e7d32' },
      { label: 'Island Settlements', percentage: 22, color: '#57423b' }
    ],
    center: [10.5667, 72.6417]
  },

  'Puducherry': {
    name: 'Puducherry',
    officialName: 'Union Territory of Puducherry',
    type: 'Union Territory',
    code: 'PY',
    capital: 'Puducherry',
    largestCity: 'Puducherry',
    population: '1,247,953',
    populationYear: '2011 Census',
    area: '490 km²',
    density: '2,547/km² (2011 Census)',
    officialLanguage: 'Tamil, French, English (Malayalam in Mahe; Telugu in Yanam)',
    literacyRate: '85.85%',
    literacyYear: '2011 Census',
    established: '1 November 1954 (de facto); 16 August 1962 (de jure transfer); renamed Puducherry 2006',
    region: 'Coastal Enclaves (Coromandel, Malabar & Godavari Delta)',
    districtsCount: 4,
    majorRegions: ['Puducherry', 'Karaikal', 'Mahe', 'Yanam'],
    dynasties: ['Cholas & Pallavas (Arikamedu Roman trade)', 'French East India Company (1673–1954)'],
    heritageHighlights: ['Arikamedu Roman-Era Port Site', 'White Town (French Quarter)', 'Sri Aurobindo Ashram & Auroville', 'Basilica of the Sacred Heart of Jesus'],
    historyShort: 'Ancient Arikamedu near Puducherry traded beads and textiles with the Roman Empire. Later shaped by French colonial urbanism (White Town) and Sri Aurobindo’s 20th-century philosophical movement.',
    cultureShort: 'Indo-French architectural synthesis, Tamil Sangam & Carnatic traditions, terracotta crafts, handmade paper, and Villianur GI terracotta.',
    festivalsShort: 'Bastille Day (heritage commemoration), Pongal, Karaikal Carnival, and Masi Magam.',
    dataNote: CENSUS_NOTE,
    images: [
      { url: '', caption: 'Arikamedu Archaeological Site & White Town, Puducherry' }
    ],
    wikiUrl: 'https://en.wikipedia.org/wiki/Puducherry_(union_territory)',
    reports: [
      { title: 'Arikamedu Indo-Roman Site Preservation', agency: 'ASI Chennai Circle', year: '2023', highlight: 'Coastal port remains dating between 2nd c. BCE and 2nd c. CE.' }
    ],
    economicSectors: [
      { label: 'Services & Tourism', percentage: 52, color: '#9f3c16' },
      { label: 'Manufacturing', percentage: 44, color: '#bf542c' },
      { label: 'Agriculture & Fishing', percentage: 4, color: '#ae6100' }
    ],
    landUse: [
      { label: 'Urban & Heritage Towns', percentage: 58, color: '#57423b' },
      { label: 'Coastal Farmland', percentage: 36, color: '#8b4c00' },
      { label: 'Mangroves & Lagoons', percentage: 6, color: '#2e7d32' }
    ],
    center: [11.9416, 79.8083]
  },
};

export const ALL_STATE_NAMES: string[] = Object.keys(ALL_STATES_DATABASE).sort();

export function getStateProfile(rawName: string): StateFullProfile {
  const canonical = normalizeStateName(rawName);
  if (ALL_STATES_DATABASE[canonical]) {
    return ALL_STATES_DATABASE[canonical];
  }
  // Honest minimal placeholder ONLY if an unrecognized key is ever passed
  return {
    name: rawName,
    officialName: rawName,
    type: 'State',
    code: rawName.slice(0, 2).toUpperCase(),
    capital: 'Official administrative data unavailable',
    largestCity: 'Official data unavailable',
    population: 'Not listed in current dataset',
    populationYear: 'N/A',
    area: 'Not listed in current dataset',
    density: 'Not listed in current dataset',
    officialLanguage: 'Not listed in current dataset',
    literacyRate: 'Not listed in current dataset',
    literacyYear: 'N/A',
    established: 'Not listed in current dataset',
    region: 'India',
    majorRegions: [],
    dynasties: [],
    heritageHighlights: [],
    historyShort: 'Verified regional dossier entries for this territory are currently being compiled.',
    cultureShort: 'Regional craft and cultural details are pending archival verification.',
    festivalsShort: 'Pending verification.',
    dataNote: 'No verified dataset entry matched this key.',
    images: [{ url: '', caption: `${rawName} — Archival entry pending` }],
    wikiUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(rawName)}`,
    reports: [],
    economicSectors: [],
    landUse: [],
    center: [22.5, 79.0]
  };
}
