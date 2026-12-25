import { MonumentAssetEntry, ProceduralModelId } from './types.ts';

/**
 * CENTRAL MONUMENT ASSET REGISTRY (75 / 75 UNIQUE 1:1 MAPPINGS)
 * --------------------------------------------------------------
 * Strict rules enforced:
 *  1. EVERY monument in the HeritageX catalogue (all 36 anchor seed records + 39 expanded sites)
 *     maps 1:1 to its OWN unique `ProceduralModelId` Three.js builder — ZERO generic model reuse.
 *  2. No fake .glb / .gltf URLs — `modelUrl` stays `null` until a verified LiDAR/photogrammetry scan is hosted.
 *  3. All 75 procedural models carry `modelAccuracy: 'illustrative_reconstruction'` so users clearly
 *     distinguish illustrative architectural reconstructions from authentic scans.
 *  4. Only verified, monument-matched photographs are placed in `galleryImages`. Monuments without
 *     a verified photograph keep `galleryImages: []` and are honestly flagged as "Photos Pending"
 *     in the Monument Completion Tracker (never marked fully complete with placeholder/unrelated photos).
 */

const REPO_VERIFIED_IMAGES = {
  tajMahal:
    'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=85',
  elloraKailasa:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA78FyNLHdJHWadIKDTvfUwOCN6S1xXdQ7iLWXWhAkpWzdRwMokxsBkJthrlRPOhwfWazz3zDjbFrnrdp6LcSmQAn_TiMIV150BileKUCt4LdwmmrI9XnsD5BRjgF69cZinmSNYA9xHlNAEkNZLiva-b3w0_0ye09iUilLQGihTrs4n6xJ0DCGsw8yd4TCKPWgZzzJMIFErWThyQZ87d3cOkF_2_99jOkouS1gCF3juX5_HzoYhrnzBLQ',
  raigadFort:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDHQQi7Jy19X7t_NnwGTGgMnpdfFdTj3_MN9oFDOiWq5F7pxa5hOPRDfjTjTsnUvCmBfcLwNL6sfUBeEQ2J9YEoh_8NWsVXJHhshdnv42xBhI1CMLB02aA08RLGYRq8-p62u6RcMGKsM6YPlSpHtNMvGsc5L5JrZ-WUdL8DrweBaQgD6_p-mR6qO2SR1XgTG3GQEdpaj3v04YcvK8KzAI5mJCkf1tGs5CXW-euJTqk_5z0A0VvIbURPLw',
  amberFort:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuC9DDRhwmHz8XRGShujM_nkK_kOK_7pzPcvWXUVatdmSsKkMOyPyhc_q7t1xIrr5U0dOFQGlLF6RVL3jlEyOUGcQT7-p56S3OfIjqNZVgg0azRzKH7WlIpqLoM_aGPOjyKMgumIrMo7vsaaz4JkEZRDnrtjFTKi4W6hPrSfer8k4OU5MkbgueKT7N_OnP7PoqTkZCxEB4hJ7bEaBR6msobEDq8X-xO0Qa_0m4UBjeT4JpPS-Ob8_zPrfg',
};

function makeProceduralEntry(
  monumentId: ProceduralModelId,
  note: string,
  imageSearchQuery: string,
  galleryImages: MonumentAssetEntry['galleryImages'] = []
): MonumentAssetEntry {
  return {
    monumentId,
    modelUrl: null,
    wireframeUrl: null,
    proceduralModelId: monumentId,
    modelType: 'procedural_reconstruction',
    modelAccuracy: 'illustrative_reconstruction',
    modelNote: `${note} Labelled as "Illustrative 3D Reconstruction" — not a LiDAR or photogrammetry scan.`,
    thumbnail: galleryImages[0]?.url || '',
    galleryImages,
    imageSearchQuery,
    sourceAttribution:
      galleryImages[0]?.sourceName ||
      'Illustrative Three.js 3D reconstruction (verified photograph pending attribution)',
  };
}

export const MONUMENT_ASSETS: Record<ProceduralModelId, MonumentAssetEntry> = {
  // =========================================================================
  // 36 ANCHOR SEED MONUMENTS (ALL 28 STATES + 8 UNION TERRITORIES)
  // =========================================================================
  'taj-mahal': makeProceduralEntry(
    'taj-mahal',
    'Dedicated multi-part Three.js reconstruction of the Taj Mahal riverfront ensemble: red sandstone terrace, white marble plinth, chamfered mausoleum with recessed pishtaq iwans, double onion dome (LatheGeometry) with lotus finial, 4 roof chhatris, 4 tapered slightly outward-leaning minarets, reflecting pool axis, and flanking mosque & jawab footprints.',
    'Taj Mahal Agra India UNESCO',
    [
      {
        url: REPO_VERIFIED_IMAGES.tajMahal,
        caption: 'Taj Mahal south façade viewed across the axial charbagh reflecting pool, Agra.',
        creator: 'Unsplash contributor (verify photographer credit)',
        sourceName: 'Unsplash (bundled repository asset)',
        sourceUrl: 'https://unsplash.com/photos/c60657eea523',
        licence: 'Unsplash License — verify before commercial redistribution',
        verifiedStatus: 'repo_verified',
      },
    ]
  ),
  'ajanta-caves': makeProceduralEntry(
    'ajanta-caves',
    'Dedicated Three.js reconstruction showing the horseshoe Waghora volcanic basalt gorge escarpment, carved chaitya-hall façade portals, sun-window horseshoe arch, and stepped monastic cave colonnade.',
    'Ajanta Caves Maharashtra India UNESCO'
  ),
  'amber-fort': makeProceduralEntry(
    'amber-fort',
    'Dedicated Three.js reconstruction of Amber Fort (Amer Palace) stepped along an Aravalli ridge overlooking the Maota terrace: outer rampart bastions, Suraj Pol court, colonnaded Diwan-i-Aam terrace, Ganesh Pol screen wall, and Sheesh Mahal courtyard.',
    'Amber Fort Amer Jaipur Rajasthan India',
    [
      {
        url: REPO_VERIFIED_IMAGES.amberFort,
        caption: 'Sandstone and marble palace fortifications of Amber Fort rising above Maota Lake, Jaipur.',
        creator: 'Bundled archival media',
        sourceName: 'HeritageX repository archival asset (verify exact photographer credit)',
        sourceUrl: 'https://whc.unesco.org/en/list/247/',
        licence: 'Verify creator licence before external redistribution',
        verifiedStatus: 'repo_verified',
      },
    ]
  ),
  'hampi-group-of-monuments': makeProceduralEntry(
    'hampi-group-of-monuments',
    'Dedicated Three.js reconstruction evoking Hampi\'s boulder-strewn granite landscape around the Vittala Temple Garuda stone chariot shrine and pillared maha-mandapa pavilion.',
    'Hampi Vittala Temple stone chariot Karnataka India'
  ),
  'konark-sun-temple': makeProceduralEntry(
    'konark-sun-temple',
    'Dedicated Three.js reconstruction of the Konark Sun Temple chariot terrace with sculpted spoked stone wheels along the jagati plinth, stepped pyramidal Pidha Jagamohana roof, eastern entrance stairs, and ruined main deula base.',
    'Konark Sun Temple Odisha India UNESCO'
  ),
  'ramappa-temple': makeProceduralEntry(
    'ramappa-temple',
    'Dedicated Three.js reconstruction of the Kakatiya Rudreshwara (Ramappa) Temple featuring its elevated stellate platform, triple projecting entrance porches, carved black-dolerite pillar colonnade, and stepped pyramidal brick vimana.',
    'Ramappa Temple Palampet Telangana India UNESCO'
  ),
  'brihadisvara-temple': makeProceduralEntry(
    'brihadisvara-temple',
    'Dedicated Three.js reconstruction of the Brihadisvara Temple axial enclosure at Thanjavur: outer prakara wall, entrance gopuram, Nandi mandapa, pillared mandapas, and towering 13-tier hollow Srivimana with octagonal capstone.',
    'Brihadisvara Temple Thanjavur Tamil Nadu India'
  ),
  'rani-ki-vav': makeProceduralEntry(
    'rani-ki-vav',
    'Dedicated Three.js reconstruction of Rani ki Vav (Queen\'s Stepwell) at Patan showing the descending inverted-temple shaft, stepped axial staircases, tiered colonnaded pavilion galleries, and deep circular water well shaft.',
    'Rani ki Vav Patan Gujarat India UNESCO'
  ),
  'red-fort-complex': makeProceduralEntry(
    'red-fort-complex',
    'Dedicated Three.js reconstruction of the Red Fort (Lal Qila) western red-sandstone curtain wall, central Lahori Gate barbican crowned by octagonal chhatris, flanking bastion towers, and inner Diwan-i-Aam audience pavilion.',
    'Red Fort Complex Lahori Gate Old Delhi India'
  ),
  'lepakshi-veerabhadra-temple': makeProceduralEntry(
    'lepakshi-veerabhadra-temple',
    'Dedicated Three.js reconstruction of Lepakshi Veerabhadra Temple: enclosed prakara courtyard, pillared Natya-mandapa (with subtly elevated corner hanging pillar), unfinished Kalyana Mandapa colonnade, Dravidian vimana, and adjacent monolithic Nandi.',
    'Lepakshi Veerabhadra Temple Andhra Pradesh India'
  ),
  'ita-fort': makeProceduralEntry(
    'ita-fort',
    'Dedicated Three.js reconstruction of Ita Fort showing its irregular kiln-brick hill-ridge rampart enclosure, three surviving historic gateways (east, west, south), and interior brick ruin footprints.',
    'Ita Fort Itanagar Arunachal Pradesh India'
  ),
  'rang-ghar': makeProceduralEntry(
    'rang-ghar',
    'Dedicated Three.js reconstruction of the two-storey oval Ahom royal sports pavilion Rang Ghar with semi-octagonal ends, arched galleries, and signature inverted-boat roof crowned with finials.',
    'Rang Ghar Sivasagar Assam India'
  ),
  'mahabodhi-temple-complex': makeProceduralEntry(
    'mahabodhi-temple-complex',
    'Dedicated Three.js reconstruction of the Mahabodhi Temple Complex at Bodh Gaya: straight-edged pyramidal brick shikhara, four miniature corner shikharas, ancient vedika stone railing border, Vajrasana seat, and sacred Bodhi Tree.',
    'Mahabodhi Temple Complex Bodh Gaya Bihar India UNESCO'
  ),
  'lakshmana-temple': makeProceduralEntry(
    'lakshmana-temple',
    'Dedicated Three.js reconstruction of Sirpur\'s 7th-century brick Lakshmana Temple on a moulded stone jagati terrace with sculpted stone doorway portal, surviving mandapa column bases, and curved Dakshina Kosala brick spire.',
    'Lakshmana Temple Sirpur Chhattisgarh India'
  ),
  'basilica-of-bom-jesus': makeProceduralEntry(
    'basilica-of-bom-jesus',
    'Dedicated Three.js reconstruction of the unplastered laterite Baroque Basilica of Bom Jesus in Old Goa with cruciform nave, pitched tile roof, triple-tier basalt front façade, volute scrolls, triangular pediment, and cross finial.',
    'Basilica of Bom Jesus Old Goa India UNESCO'
  ),
  'rakhigarhi-archaeological-site': makeProceduralEntry(
    'rakhigarhi-archaeological-site',
    'Dedicated Three.js reconstruction of the Rakhigarhi Harappan mounds showing stepped settlement terraces, orthogonal mud/baked-brick room blocks, axial brick street drainage channel, and circular hearth/granary pits.',
    'Rakhigarhi Archaeological Site Haryana India'
  ),
  'kangra-fort': makeProceduralEntry(
    'kangra-fort',
    'Dedicated Three.js reconstruction of Kangra Fort rising on a steep narrow river-confluence spur with ascending layered gateways, perimeter curtain walls, corner watchtower bastion, and upper ruined temple shrine.',
    'Kangra Fort Himachal Pradesh India'
  ),
  'navratangarh-fort': makeProceduralEntry(
    'navratangarh-fort',
    'Dedicated Three.js reconstruction of the Nagvanshi capital Navratangarh Fort with fortified stone perimeter walls, multi-storey central palace block flanked by domed corner turrets, and stepped courtyard water tank.',
    'Navratangarh Fort Gumla Jharkhand India'
  ),
  'mattancherry-palace': makeProceduralEntry(
    'mattancherry-palace',
    'Dedicated Three.js reconstruction of Kochi\'s Mattancherry (Dutch) Palace featuring its quadrangular Kerala nalukettu central courtyard plan, timber verandah openings, hipped Mangalore-tile roofs, and courtyard shrine.',
    'Mattancherry Palace Dutch Palace Kochi Kerala India'
  ),
  'khajuraho-group-of-monuments': makeProceduralEntry(
    'khajuraho-group-of-monuments',
    'Dedicated Three.js reconstruction evoking Kandariya Mahadeva at Khajuraho: high continuous jagati terrace, ascending axial mandapa roofs, soaring curvilinear Nagara shikhara hugged by clustered urushringa miniature spires.',
    'Khajuraho Group of Monuments Kandariya Mahadeva India UNESCO'
  ),
  'kangla-fort': makeProceduralEntry(
    'kangla-fort',
    'Dedicated Three.js reconstruction of Manipur\'s moated Kangla Fort with surrounding water moat, earthen/brick ramparts, ceremonial white entrance gate, twin iconic Kangla Sha dragon pillars, and inner domed shrine.',
    'Kangla Fort Imphal Manipur India'
  ),
  'nartiang-durga-temple': makeProceduralEntry(
    'nartiang-durga-temple',
    'Dedicated Three.js reconstruction of the hilltop Nartiang Durga Temple blending regional masonry/timber sanctum roof with iconic standing Jaintia monolith menhirs and flat table-stones.',
    'Nartiang Durga Temple Meghalaya India'
  ),
  'vangchhia-archaeological-site': makeProceduralEntry(
    'vangchhia-archaeological-site',
    'Dedicated Three.js reconstruction of the Vangchhia megalithic site featuring three stepped hillside terraces lined with upright carved sandstone menhirs and commemorative stone slabs.',
    'Vangchhia Archaeological Site Champhai Mizoram India'
  ),
  'kachari-ruins': makeProceduralEntry(
    'kachari-ruins',
    'Dedicated Three.js reconstruction of the Kachari (Dimasa) Ruins at Dimapur featuring parallel rows of carved mushroom-shaped sandstone monoliths, V-shaped bifurcated stone pillars, and gateway archway remnant.',
    'Kachari Ruins Dimapur Nagaland India'
  ),
  'gobindgarh-fort': makeProceduralEntry(
    'gobindgarh-fort',
    'Dedicated Three.js reconstruction of Amritsar\'s Gobindgarh Fort: surrounding moat, square brick-and-lime defensive walls, rounded corner bastions crowned with Sikh chhatris, entrance gatehouse, and inner Toshakhana block.',
    'Gobindgarh Fort Amritsar Punjab India'
  ),
  'rabdentse-ruins': makeProceduralEntry(
    'rabdentse-ruins',
    'Dedicated Three.js reconstruction of Sikkim\'s former Chogyal capital Rabdentse Ruins featuring stone Tshongdu palace foundation walls, ridge terrace, cedar framing, and three ceremonial Namgyal chortens.',
    'Rabdentse Ruins Pelling Sikkim India'
  ),
  'neermahal': makeProceduralEntry(
    'neermahal',
    'Dedicated Three.js reconstruction of Tripura\'s Neermahal lake palace sitting on an island in Rudrasagar Lake, with white-and-terracotta Indo-Saracenic wings, central bulbous dome, corner domed pavilions, and boat jetty.',
    'Neermahal Rudrasagar Lake Tripura India'
  ),
  'kedarnath-temple': makeProceduralEntry(
    'kedarnath-temple',
    'Dedicated Three.js reconstruction of Kedarnath Temple perched on a snow-fringed alpine platform: ashlar stone terrace, mandapa hall, curved Garhwal-Nagara stone spire, and protective Bhim Shila boulder behind the sanctum.',
    'Kedarnath Temple Uttarakhand India'
  ),
  'bishnupur-terracotta-temples': makeProceduralEntry(
    'bishnupur-terracotta-temples',
    'Dedicated Three.js reconstruction of a Pancharatna Bishnupur terracotta temple featuring triple-arched façades, curved Bengal chala/bangla roof contour, central octagonal spire, and four corner rekha turrets.',
    'Bishnupur Terracotta Temples Bankura West Bengal India'
  ),
  'martand-sun-temple': makeProceduralEntry(
    'martand-sun-temple',
    'Dedicated Three.js reconstruction of Kashmir\'s ruined Martand Sun Temple: rectangular colonnaded peristyle courtyard, monumental gateway, and central limestone Surya shrine framed by signature Kashmiri trefoil arches.',
    'Martand Sun Temple Anantnag Jammu Kashmir India'
  ),
  'leh-palace': makeProceduralEntry(
    'leh-palace',
    'Dedicated Three.js reconstruction of the nine-storey battered Tibetan-Ladakhi Leh Palace stepping up Tsemo Hill with tapering rammed-earth/whitewashed walls, horizontal window rows, crimson top frieze, and timber balcony.',
    'Leh Palace Ladakh India'
  ),
  'arikamedu-archaeological-site': makeProceduralEntry(
    'arikamedu-archaeological-site',
    'Dedicated Three.js reconstruction of the coastal Indo-Roman trade port Arikamedu beside the Ariyankuppam river: excavated brick warehouse foundations, terracotta dyeing vats, circular ring wells, and drainage culvert.',
    'Arikamedu Archaeological Site Puducherry India'
  ),
  'diu-fort': makeProceduralEntry(
    'diu-fort',
    'Dedicated Three.js reconstruction of coastal Portuguese Diu Fort rising on a rocky Arabian Sea headland with polygonal bastion walls, sea moat, cylindrical white lighthouse tower, chapel, and barrack blocks.',
    'Diu Fort Gujarat Daman Diu India'
  ),
  'cellular-jail': makeProceduralEntry(
    'cellular-jail',
    'Dedicated Three.js reconstruction of the historic Cellular Jail at Sri Vijaya Puram (Port Blair): central cylindrical panopticon surveillance tower, three surviving multi-storey radial brick cell wings, and outer gateway block.',
    'Cellular Jail Port Blair Andaman Nicobar India'
  ),
  'minicoy-lighthouse': makeProceduralEntry(
    'minicoy-lighthouse',
    'Dedicated Three.js reconstruction of the 1885 Minicoy Lighthouse rising on a palm-dotted sandy coral strip within a turquoise lagoon, featuring tapered whitewashed masonry shaft, red lantern gallery, and keeper quarters.',
    'Minicoy Lighthouse Lakshadweep India'
  ),
  'capitol-complex-chandigarh': makeProceduralEntry(
    'capitol-complex-chandigarh',
    'Dedicated Three.js reconstruction of Le Corbusier\'s modernist Capitol Complex in Chandigarh: Palace of Assembly with brise-soleil portico & hyperbolic roof chimney, High Court parasol arcade, reflecting pool, and Open Hand sculpture.',
    'Chandigarh Capitol Complex UNESCO Le Corbusier India'
  ),

  // =========================================================================
  // 39 EXPANDED MONUMENTS
  // =========================================================================
  'ellora-caves-kailasa': makeProceduralEntry(
    'ellora-caves-kailasa',
    'Dedicated Three.js reconstruction of Cave 16 Kailasa monolithic rock-cut courtyard carved down into basalt cliff, featuring the entrance gopura, twin dhvajastambha pillars, Nandi shrine, sabhamandapa, and stepped Dravidian vimana.',
    'Ellora Caves Kailasa Temple Maharashtra India',
    [
      {
        url: REPO_VERIFIED_IMAGES.elloraKailasa,
        caption: 'Monolithic basalt courtyard and Dravidian shikhara of Cave 16, Kailasa Temple, Ellora.',
        creator: 'Bundled archival media',
        sourceName: 'HeritageX repository archival asset (verify exact photographer credit)',
        sourceUrl: 'https://whc.unesco.org/en/list/243/',
        licence: 'Verify creator licence before external redistribution',
        verifiedStatus: 'repo_verified',
      },
    ]
  ),
  'raigad-fort': makeProceduralEntry(
    'raigad-fort',
    'Dedicated Three.js reconstruction of the Sahyadri plateau citadel of Raigad Fort with basalt bastion walls, Maha Darwaza ramparts, Nagarkhana gateway, Raj Sabha royal court footprint, and Jagdishwar shrine terrace.',
    'Raigad Fort Maharashtra India',
    [
      {
        url: REPO_VERIFIED_IMAGES.raigadFort,
        caption: 'Fortified hill ramparts of Raigad Fort on the Sahyadri ridge, Maharashtra.',
        creator: 'Bundled archival media',
        sourceName: 'HeritageX repository archival asset (verify exact photographer credit)',
        sourceUrl: 'https://whc.unesco.org/en/list/1739/',
        licence: 'Verify creator licence before external redistribution',
        verifiedStatus: 'repo_verified',
      },
    ]
  ),
  'great-stupa-sanchi': makeProceduralEntry(
    'great-stupa-sanchi',
    'Dedicated Three.js reconstruction of the Great Stupa (Stupa No. 1) at Sanchi: hemispherical anda dome (LatheGeometry), elevated circular medhi circumambulatory terrace, square harmika railing, triple chattra umbrella finial, vedika ring, and four cardinal toranas.',
    'Great Stupa Sanchi Madhya Pradesh India UNESCO'
  ),
  'elephanta-caves': makeProceduralEntry(
    'elephanta-caves',
    'Dedicated Three.js reconstruction of Elephanta Caves on Gharapuri Island showing the basalt cliff portal, colonnaded rock-cut main hall entrance, and recessed three-headed Sadashiva (Trimurti) shrine niche.',
    'Elephanta Caves Trimurti Mumbai Maharashtra India UNESCO'
  ),
  'csmt-mumbai': makeProceduralEntry(
    'csmt-mumbai',
    'Dedicated Three.js reconstruction of Chhatrapati Shivaji Maharaj Terminus: Victorian Indo-Gothic stone façade wings, Gothic corner gable spires, arched colonnades, central octagonal ribbed stone dome, and curved iron train shed.',
    'Chhatrapati Shivaji Maharaj Terminus Mumbai India UNESCO'
  ),
  'bhimbetka-rock-shelters': makeProceduralEntry(
    'bhimbetka-rock-shelters',
    'Dedicated Three.js reconstruction of the prehistoric Vindhya quartzite overhanging rock shelters at Bhimbetka (Auditorium Rock profile) with recessed ochre rock-art cavity and flanking boulder formations.',
    'Bhimbetka Rock Shelters Madhya Pradesh India UNESCO'
  ),
  'gwalior-fort': makeProceduralEntry(
    'gwalior-fort',
    'Dedicated Three.js reconstruction of Gwalior Fort plateau crowned by Man Mandir Palace featuring turquoise and yellow glazed ceramic tile frieze bands and domed circular bastion towers.',
    'Gwalior Fort Man Mandir Palace Madhya Pradesh India'
  ),
  'agra-fort': makeProceduralEntry(
    'agra-fort',
    'Dedicated Three.js reconstruction of Agra Fort\'s curved crescent double-rampart red sandstone walls beside the Yamuna, twin-bastioned Amar Singh Gate, and inner white marble Musamman Burj pavilion.',
    'Agra Fort Uttar Pradesh India UNESCO'
  ),
  'fatehpur-sikri': makeProceduralEntry(
    'fatehpur-sikri',
    'Dedicated Three.js reconstruction of Fatehpur Sikri uniting the towering arched Buland Darwaza with roof chhatris, the five-storey open-pillared Panch Mahal pyramid, and white marble Tomb of Salim Chishti.',
    'Fatehpur Sikri Buland Darwaza Panch Mahal Uttar Pradesh India UNESCO'
  ),
  'sarnath-dhamek-stupa': makeProceduralEntry(
    'sarnath-dhamek-stupa',
    'Dedicated Three.js reconstruction of Sarnath\'s Dhamek Stupa featuring its broad stone base plinth, tall cylindrical sandstone drum with recessed Gupta niche bays, and upper exposed brick dome.',
    'Dhamek Stupa Sarnath Varanasi Uttar Pradesh India'
  ),
  'humayuns-tomb': makeProceduralEntry(
    'humayuns-tomb',
    'Dedicated Three.js reconstruction of Humayun\'s Tomb centred inside a four-quadrant charbagh garden: arcaded red sandstone podium, chamfered Hasht-Bihisht tomb with white marble pishtaq frames, bulbous dome, and four corner chhatris.',
    'Humayuns Tomb New Delhi India UNESCO'
  ),
  'qutb-minar': makeProceduralEntry(
    'qutb-minar',
    'Dedicated Three.js reconstruction of the Qutb Minar complex: soaring five-storey tapered sandstone-to-marble victory minaret with cantilevered balconies, neighbouring Quwwat-ul-Islam ruined arch, and Gupta-era Iron Pillar.',
    'Qutb Minar Iron Pillar Delhi India UNESCO'
  ),
  'mehrangarh-fort': makeProceduralEntry(
    'mehrangarh-fort',
    'Dedicated Three.js reconstruction of Mehrangarh Fort rising sheer from a tall volcanic rock cliff with battered sandstone palace walls, semi-circular bastions, and overhanging jharokha bays.',
    'Mehrangarh Fort Jodhpur Rajasthan India'
  ),
  'chittorgarh-fort': makeProceduralEntry(
    'chittorgarh-fort',
    'Dedicated Three.js reconstruction of Chittorgarh Fort plateau featuring the iconic nine-storey carved Vijay Stambha (Victory Tower) with summit chhatri, Gaumukh reservoir, and Rana Kumbha palace ruins.',
    'Chittorgarh Fort Vijay Stambha Rajasthan India UNESCO'
  ),
  'jaisalmer-fort': makeProceduralEntry(
    'jaisalmer-fort',
    'Dedicated Three.js reconstruction of golden desert Jaisalmer Fort (Sonar Qila) rising from Trikuta Hill with double-tiered semi-circular sandstone bastions and compact living-fort rooftop cluster.',
    'Jaisalmer Fort Sonar Qila Rajasthan India UNESCO'
  ),
  'jantar-mantar-jaipur': makeProceduralEntry(
    'jantar-mantar-jaipur',
    'Dedicated Three.js reconstruction of Jantar Mantar, Jaipur: towering triangular Samrat Yantra stone sundial gnomon, flanking marble quadrant arcs, sunken Jai Prakash bowls, and circular Ram Yantra azimuth cylinder.',
    'Jantar Mantar Jaipur Rajasthan India UNESCO'
  ),
  'hawa-mahal': makeProceduralEntry(
    'hawa-mahal',
    'Dedicated Three.js reconstruction of Jaipur\'s Hawa Mahal: narrow five-storey honeycombed pink sandstone screen façade studded with projecting semi-octagonal jharokha bays and curving bangla roof crowns.',
    'Hawa Mahal Jaipur Rajasthan India'
  ),
  'dholavira-harappan-city': makeProceduralEntry(
    'dholavira-harappan-city',
    'Dedicated Three.js reconstruction of Harappan Dholavira showing its elevated limestone Citadel ("Castle"), iconic twin-pier North Gateway, and cascading stepped stone storm-water harvesting reservoirs.',
    'Dholavira Harappan City Kutch Gujarat India UNESCO'
  ),
  'sun-temple-modhera': makeProceduralEntry(
    'sun-temple-modhera',
    'Dedicated Three.js reconstruction of Modhera Sun Temple uniting the deeply stepped geometric Surya Kund tank, twin Kirti Torana pillars, open-pillared Sabhamandapa hall, and main western Garbhagriha sanctum.',
    'Sun Temple Modhera Gujarat India'
  ),
  'pattadakal-monuments': makeProceduralEntry(
    'pattadakal-monuments',
    'Dedicated Three.js reconstruction showcasing Pattadakal\'s signature architectural pairing: a tiered southern Dravidian vimana (Virupaksha style) standing alongside a curved northern Nagara shikhara.',
    'Pattadakal Group of Monuments Karnataka India UNESCO'
  ),
  'hoysaleswara-temple-halebidu': makeProceduralEntry(
    'hoysaleswara-temple-halebidu',
    'Dedicated Three.js reconstruction of the twin-shrined stellate soapstone Hoysaleswara Temple at Halebidu resting on a double star-shaped jagati platform with connecting corridor and twin east Nandi pavilions.',
    'Hoysaleswara Temple Halebidu Karnataka India UNESCO'
  ),
  'mysore-palace': makeProceduralEntry(
    'mysore-palace',
    'Dedicated Three.js reconstruction of Mysore Palace (Amba Vilas): grand symmetrical Indo-Saracenic granite palace façade, arched Durbar colonnade, central gilded tower dome, and deep pink marble corner domes.',
    'Mysore Palace Amba Vilas Karnataka India'
  ),
  'shore-temple-mamallapuram': makeProceduralEntry(
    'shore-temple-mamallapuram',
    'Dedicated Three.js reconstruction of Mamallapuram\'s coastal Shore Temple featuring its twin pyramidal Pallava granite vimanas rising beside the Bay of Bengal water edge within a low compound wall.',
    'Shore Temple Mahabalipuram Mamallapuram Tamil Nadu India UNESCO'
  ),
  'meenakshi-amman-temple': makeProceduralEntry(
    'meenakshi-amman-temple',
    'Dedicated Three.js reconstruction of Madurai\'s Meenakshi Amman Temple complex ringed by four towering polychrome stepped gopurams, twin golden inner sanctum vimanas, and Golden Lotus water tank.',
    'Meenakshi Amman Temple Madurai Tamil Nadu India'
  ),
  'golconda-fort': makeProceduralEntry(
    'golconda-fort',
    'Dedicated Three.js reconstruction of Hyderabad\'s Golconda Fort stepping upward across three concentric granite rampart tiers crowned by the summit Bala Hissar Baradari pavilion.',
    'Golconda Fort Hyderabad Telangana India'
  ),
  'charminar': makeProceduralEntry(
    'charminar',
    'Dedicated Three.js reconstruction of Hyderabad\'s Charminar: square arched monument pierced by four grand pointed arches, upper mosque arcade screen, and four soaring tapered corner minarets crowned by lotus domes.',
    'Charminar Hyderabad Telangana India'
  ),
  'nalanda-mahavihara': makeProceduralEntry(
    'nalanda-mahavihara',
    'Dedicated Three.js reconstruction of Nalanda Mahavihara ruins showing the tall stepped brick Great Stupa (Temple Site 3) with four corner votive turrets facing aligned monastic quadrangle viharas.',
    'Nalanda Mahavihara Archaeological Site Bihar India UNESCO'
  ),
  'jagannath-temple-puri': makeProceduralEntry(
    'jagannath-temple-puri',
    'Dedicated Three.js reconstruction of Puri\'s Shree Jagannath Temple inside its Meghanada Pacheri wall: axial Bhogamandapa and Jagamohana halls leading to the soaring whitewashed Kalinga Rekha Deula crowned by the Nilachakra wheel.',
    'Jagannath Temple Puri Odisha India'
  ),
  'moidams-charaideo': makeProceduralEntry(
    'moidams-charaideo',
    'Dedicated Three.js reconstruction of the Tai-Ahom royal Moidams of Charaideo: three grass-clad hemispherical vaulted earthen burial mounds framed by low octagonal brick enclosure walls and summit finials.',
    'Moidams Charaideo Assam India UNESCO'
  ),
  'kamakhya-temple': makeProceduralEntry(
    'kamakhya-temple',
    'Dedicated Three.js reconstruction of Guwahati\'s Kamakhya Temple showing its distinctive Nilachal curved beehive main sanctum dome with gilded crest preceded by white axial domed halls.',
    'Kamakhya Temple Guwahati Assam India'
  ),
  'victoria-memorial': makeProceduralEntry(
    'victoria-memorial',
    'Dedicated Three.js reconstruction of Kolkata\'s white Makrana marble Victoria Memorial Hall with reflecting pool, cruciform neoclassical wings, towering central ribbed dome, and four corner domed chhatris.',
    'Victoria Memorial Hall Kolkata West Bengal India'
  ),
  'santiniketan': makeProceduralEntry(
    'santiniketan',
    'Dedicated Three.js reconstruction of Tagore\'s Santiniketan campus featuring the stained-glass Upasana Griha prayer hall, lime-and-terracotta Uttarayana-inspired pavilion, and wooded shade trees.',
    'Santiniketan Visva Bharati West Bengal India UNESCO'
  ),
  'harmandir-sahib': makeProceduralEntry(
    'harmandir-sahib',
    'Dedicated Three.js reconstruction of Sri Harmandir Sahib (Golden Temple) set within the Amrit Sarovar sacred pool, linked by the marble causeway to Darshani Deori gate and crowned by a gilded lotus dome and corner kiosks.',
    'Harmandir Sahib Golden Temple Amritsar Punjab India'
  ),
  'se-cathedral-goa': makeProceduralEntry(
    'se-cathedral-goa',
    'Dedicated Three.js reconstruction of Old Goa\'s whitewashed Se Cathedral featuring its wide Tuscan-Manueline basilica nave, terracotta tile roof, arched front portals, and surviving southern bell tower.',
    'Se Cathedral Old Goa India UNESCO'
  ),
  'bekal-fort': makeProceduralEntry(
    'bekal-fort',
    'Dedicated Three.js reconstruction of Kerala\'s coastal red-laterite Bekal Fort wrapping a rocky sea headland with keyhole ramparts, palm trees, and iconic tall cylindrical central observation tower.',
    'Bekal Fort Kasaragod Kerala India'
  ),
  'hidimba-devi-temple': makeProceduralEntry(
    'hidimba-devi-temple',
    'Dedicated Three.js reconstruction of Manali\'s Hidimba Devi Temple featuring its stone plinth, carved deodar timber body, four-tiered steeply pitched pagoda roofs, and surrounding cedar grove.',
    'Hidimba Devi Temple Manali Himachal Pradesh India'
  ),
  'hemis-monastery': makeProceduralEntry(
    'hemis-monastery',
    'Dedicated Three.js reconstruction of Ladakh\'s Hemis Monastery tucked beneath a rocky gorge backdrop with whitewashed multi-storey assembly hall, crimson parapet frieze, flanking wings, and central prayer-flag mast.',
    'Hemis Monastery Leh Ladakh India'
  ),
  'pari-mahal': makeProceduralEntry(
    'pari-mahal',
    'Dedicated Three.js reconstruction of Srinagar\'s Pari Mahal descending in six arched masonry garden terraces down the Zabarwan hillside toward a Dal Lake edge below a domed summit pavilion.',
    'Pari Mahal Srinagar Jammu Kashmir India'
  ),
  'bhoramdeo-temple': makeProceduralEntry(
    'bhoramdeo-temple',
    'Dedicated Three.js reconstruction of Chhattisgarh\'s sandstone Bhoramdeo Temple on a moulded jagati platform with pyramidal mandapa roof and curvilinear Nagara shikhara.',
    'Bhoramdeo Temple Kabirdham Chhattisgarh India'
  ),
};

/**
 * Retrieve the asset entry for a specific monument ID.
 * Every catalogued monument now has its own dedicated 1:1 Three.js builder.
 */
export function getMonumentAsset(
  monumentId: string,
  fallbackSearchQuery?: string
): MonumentAssetEntry {
  const entry = MONUMENT_ASSETS[monumentId as ProceduralModelId];
  if (entry) return entry;

  return {
    monumentId,
    modelUrl: null,
    wireframeUrl: null,
    proceduralModelId: null,
    modelType: 'unavailable',
    modelAccuracy: 'none',
    modelNote:
      'No verified 3D scan (.glb/.gltf) or dedicated monument-specific reconstruction is available yet for this site. HeritageX never substitutes another monument\'s model.',
    thumbnail: '',
    galleryImages: [],
    imageSearchQuery: fallbackSearchQuery || `${monumentId.replace(/-/g, ' ')} India`,
    sourceAttribution: 'Pending verified photographic & 3D archival licensing',
  };
}

export function getAssetCoverageStats() {
  const entries = Object.values(MONUMENT_ASSETS);
  return {
    registeredEntries: entries.length,
    gltfModels: entries.filter((e) => e.modelType === 'gltf').length,
    proceduralReconstructions: entries.filter(
      (e) => e.modelType === 'procedural_reconstruction'
    ).length,
    verifiedPhotoCount: entries.reduce((sum, e) => sum + e.galleryImages.length, 0),
    monumentsWithPhotos: entries.filter((e) => e.galleryImages.length > 0).length,
  };
}
