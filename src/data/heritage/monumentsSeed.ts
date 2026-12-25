import { HeritageMonumentRecord, MonumentCategory, ProtectionStatus } from './types.ts';
import { toStateId } from './helpers.ts';

interface AnchorInput {
  id: string;
  name: string;
  alternateNames?: string[];
  stateOrUt: string;
  district: string;
  cityOrLocation: string;
  category: MonumentCategory;
  constructionPeriod: string;
  sortYear: number;
  dynastyOrCulture: string;
  protectionStatus: ProtectionStatus;
  unescoId?: string;
  shortDescription: string;
  commissionedByAndPatron: string;
  architectAndConstructionTeam?: string;
  historyAndPurpose: string;
  architectureAndMaterials: string;
  legendNote?: { title: string; detail: string };
  culturalNote?: string;
  eventNote?: { title: string; detail: string };
  sourceIds?: string[];
  tags?: string[];
}

function buildSeedRecord(input: AnchorInput): HeritageMonumentRecord {
  const sources = Array.from(new Set(['seed-kb', 'asi-monuments', ...(input.sourceIds || [])]));
  return {
    id: input.id,
    name: input.name,
    alternateNames: input.alternateNames,
    stateOrUt: input.stateOrUt,
    stateId: toStateId(input.stateOrUt),
    district: input.district,
    cityOrLocation: input.cityOrLocation,
    category: input.category,
    constructionPeriod: input.constructionPeriod,
    sortYear: input.sortYear,
    dynastyOrCulture: input.dynastyOrCulture,
    protectionStatus: input.protectionStatus,
    unescoId: input.unescoId,
    shortDescription: input.shortDescription,
    isAnchorRecord: true,
    tags: input.tags || [input.category, input.stateOrUt],
    dossier: {
      overview: `${input.name} is the anchor heritage record for ${input.stateOrUt}, located at ${input.cityOrLocation} (${input.district}). ${input.shortDescription}`,
      historicalBackground: input.historyAndPurpose,
      commissionedByAndPatron: input.commissionedByAndPatron,
      architectAndConstructionTeam:
        input.architectAndConstructionTeam ||
        'Not verified in the current seed record. Add named architects or builders only when supported by inscriptions, ASI/UNESCO dossiers, or peer-reviewed scholarship.',
      constructionTimeline: [
        { period: input.constructionPeriod, milestone: 'Primary documented phase noted in starter catalogue (exact sub-phases require institutional verification).' },
      ],
      purposeAndFunction: input.historyAndPurpose,
      architectureAndEngineering: input.architectureAndMaterials,
      materialsAndTechniques: input.architectureAndMaterials,
      majorHistoricalEvents: input.eventNote
        ? [{ title: input.eventNote.title, detail: input.eventNote.detail, type: 'verified_history', sourceIds: sources }]
        : [
            {
              title: 'Multi-phase historical documentation pending',
              detail: 'Primary dated events are recorded conservatively from ASI/UNESCO starter notes; additional archival cross-checking is recommended.',
              type: 'scholarly_interpretation',
              sourceIds: sources,
            },
          ],
      storiesAndLegends: input.legendNote
        ? [{ title: input.legendNote.title, detail: input.legendNote.detail, type: 'local_legend', sourceIds: sources }]
        : [
            {
              title: 'No verified oral legend catalogued yet',
              detail: 'HeritageX keeps folklore separate from verified historical records. Unverified stories are intentionally omitted.',
              type: 'local_legend',
            },
          ],
      culturalAndReligiousSignificance:
        input.culturalNote ||
        `Significant heritage landmark representing the historical architecture and regional culture of ${input.stateOrUt}.`,
      damageRestorationConservation:
        'Not verified in detail. Consult the Archaeological Survey of India (ASI) circle office or respective State Department of Archaeology for current conservation reports.',
      presentDayStatus: `${input.protectionStatus}. Exact active access restrictions or restoration scaffolding should be confirmed via official ASI or state tourism advisories before visiting.`,
      interestingVerifiedFacts: [
        `Preserved as the starter anchor site for ${input.stateOrUt} in the HeritageX Knowledge Base v1.0.0.`,
        `Documented category: ${input.category}.`,
      ],
      visitorInfoNote:
        'Timings, entry fees, and photography regulations are NOT verified in this offline catalogue. Check official ASI/UNESCO or state tourism portals before travelling.',
      sourceIds: sources,
    },
  };
}

/**
 * ALL 36 ANCHOR SEED RECORDS (1 per State/UT)
 * Preserving EVERY exact `id` from `HeritageX_India_Heritage_Knowledge_Base.json`.
 */
export const SEED_MONUMENTS: HeritageMonumentRecord[] = [
  // =========================================================================
  // 1. REFERENCE FLAGSHIP DOSSIER: TAJ MAHAL (Uttar Pradesh)
  // =========================================================================
  {
    id: 'taj-mahal',
    name: 'Taj Mahal',
    alternateNames: ['Rauza-i-Munawwara', 'The Illumined Tomb'],
    stateOrUt: 'Uttar Pradesh',
    stateId: 'uttar-pradesh',
    district: 'Agra',
    cityOrLocation: 'Dharmapuri, Forest Colony, Tajganj, Agra',
    category: 'Tombs & Memorials',
    constructionPeriod: '1632–1653 CE (mausoleum largely completed c. 1643; complex finished 1653)',
    sortYear: 1632,
    dynastyOrCulture: 'Mughal Empire',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '252',
    shortDescription:
      'Ivory-white Makrana marble funerary mausoleum and riverfront Mughal garden complex on the south bank of the Yamuna River, commissioned by Emperor Shah Jahan for Mumtaz Mahal.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Mughal', 'Marble', 'Pietra Dura', 'Charbagh', '3D Reconstruction'],
    coordinates: { lat: 27.1751, lng: 78.0421 },
    dossier: {
      overview:
        'Inscribed on the UNESCO World Heritage List in 1983 (Ref. #252), the Taj Mahal is an integrated riverfront funerary ensemble on the southern bank of the Yamuna River in Agra, Uttar Pradesh. Rather than an isolated tomb, it comprises five unified architectural elements along a strict north–south axis: the forecourt (jilaukhana), monumental red sandstone Great Gate (Darwaza-i-Rauza), symmetrical quadripartite Mughal garden (charbagh) with reflecting pools, raised marble mausoleum terrace framed by a red sandstone mosque (west) and symmetrical jawab (east), and the white Makrana marble tomb chamber itself.',
      historicalBackground:
        'Following the death of Arjumand Banu Begum — known by her imperial title Mumtaz Mahal ("Chosen One of the Palace") — during childbirth at Burhanpur in June 1631, her remains were temporarily interred in the Zainabad garden and subsequently transported to Agra. Contemporary Mughal court chronicles (including Abdul Hamid Lahori\'s Padshahnama and Muhammad Salih Kamboh\'s Amal-i-Salih) record that Emperor Shah Jahan acquired a riverfront estate belonging to Raja Jai Singh of Amber in exchange for four imperial mansions elsewhere in Agra, commencing the permanent funerary complex in early 1632.',
      commissionedByAndPatron:
        'Commissioned by Mughal Emperor Shah Jahan (r. 1628–1658 CE) in memory of his principal consort Mumtaz Mahal. Shah Jahan himself was later buried beside her following his death in 1666 CE, introducing the only intentional asymmetry into the subterranean and upper cenotaph chamber.',
      architectAndConstructionTeam:
        'Primary Persian sources identify Ustad Ahmad Lahori as the chief court architect (explicitly named in a contemporary poem by his son Lutfullah Muhandis). Monumental Quranic calligraphic inlays were executed by Amanat Khan Shirazi (the only craftsman permitted to sign his name inside the mausoleum). Construction drew on an imperial workforce of stonecutters, calligraphers, inlay artisans, dome specialists, hydraulic engineers, and masons drawn from the Mughal Empire, Central Asia, and Persia. The exact headcount of 20,000 artisans is cited by European travellers such as Jean-Baptiste Tavernier rather than fixed imperial muster rolls — treated as an approximate historical estimate.',
      constructionTimeline: [
        { period: '1631 CE (June)', milestone: 'Death of Mumtaz Mahal at Burhanpur; temporary burial in Zainabad garden.' },
        { period: '1632 CE', milestone: 'Acquisition of Raja Jai Singh\'s riverfront plot in Agra; deep masonry well foundations laid along the Yamuna bank.' },
        { period: '1632–1643 CE', milestone: 'Core white marble mausoleum, inner brick structural dome, outer marble onion dome, and plinth largely completed.' },
        { period: '1643–1648 CE', milestone: 'Flanking red sandstone mosque, symmetrical jawab, minarets, Great Gate, and charbagh water channels constructed.' },
        { period: '1648–1653 CE', milestone: 'Outer jilaukhana forecourt, bazaars, caravanserai wings, and final calligraphic/inlay finishes completed.' },
        { period: '1658–1666 CE', milestone: 'Shah Jahan deposed by Aurangzeb and confined at nearby Agra Fort; buried beside Mumtaz Mahal in 1666.' },
        { period: '1983 CE', milestone: 'Inscribed as a UNESCO World Heritage Site (Criteria i).' },
      ],
      purposeAndFunction:
        'Designed simultaneously as a monumental royal mausoleum (rauza), an architectural representation of Paradise (charbagh garden watered by symbolic rivers), a functioning Friday congregational mosque on the western terrace, and a dynastic statement of Mughal imperial sovereignty.',
      architectureAndEngineering:
        'The ensemble uses a strict riverfront terrace plan (unlike earlier Mughal tombs placed at the centre of their gardens, such as Humayun\'s Tomb). The tomb employs a nine-part Hasht-Bihisht ("Eight Paradises") interior plan around a central octagonal chamber, rising beneath a double-shell masonry dome (an inner lower vault harmonizing interior proportions and an outer soaring onion dome reaching ~73 m above garden level). Four freestanding minarets stand ~40 m tall at the corners of the marble plinth and tilt very slightly outward (~2 degrees) as an intentional seismic safeguard so a collapse would fall clear of the mausoleum. Optical illusion governs the main portal calligraphy: lettering increases progressively in size with height so it reads uniformly from ground level.',
      materialsAndTechniques:
        'Structural core of fired brick bonded with lime-surkhi (crushed terracotta) mortar, clad in translucent white marble quarried from Makrana (Rajasthan) for the mausoleum and red sandstone from Sikri/Fatehpur quarries for the flanking mosque, jawab, and Great Gate. Decorative surfaces feature parchin kari (pietra dura) — meticulously cut semi-precious stones including jasper, jade, lapis lazuli, carnelian, malachite, turquoise, and onyx set flush into carved marble hollows — alongside high-relief carved floral dadoes and black jasper epigraphic inlays.',
      majorHistoricalEvents: [
        {
          title: 'Founding & Imperial Patronage (1632–1653 CE)',
          detail: 'Documented in Shah Jahan\'s court chronicle Padshahnama and dated Quranic inscriptions (1046 AH / 1636–37 CE and 1048 AH / 1638–39 CE) inside the complex.',
          type: 'verified_history',
          sourceIds: ['unesco-252', 'asi-taj-note', 'koch-taj'],
        },
        {
          title: 'Shah Jahan\'s Burial (1666 CE)',
          detail: 'Following his death in Agra Fort, Shah Jahan\'s larger cenotaph was placed immediately west of Mumtaz Mahal\'s centrally positioned cenotaph inside the main chamber and lower crypt.',
          type: 'verified_history',
          sourceIds: ['unesco-252', 'asi-taj-note'],
        },
        {
          title: 'Early 20th-Century Restoration under ASI',
          detail: 'During the viceroyalty of Lord Curzon and under the newly reorganized Archaeological Survey of India, structural conservation, garden replanting (introducing the present lawn layout replacing denser historical orchards), and missing inlay repairs were executed.',
          type: 'verified_history',
          sourceIds: ['unesco-252', 'taj-official'],
        },
        {
          title: 'Symbolic Interpretation as Throne of Divine Judgment',
          detail: 'Some art historians (notably Wayne Begley) interpret the riverfront geometry and Quranic surah selections as evoking the celestial Throne of God on the Day of Resurrection alongside its primary funerary purpose.',
          type: 'scholarly_interpretation',
          sourceIds: ['asi-taj-note', 'koch-taj'],
        },
      ],
      storiesAndLegends: [
        {
          title: 'The "Black Taj" Across the Yamuna',
          detail: 'Popularised by 17th-century French traveller Jean-Baptiste Tavernier, the legend claims Shah Jahan planned a matching black marble mausoleum across the river in Mehtab Bagh. Modern archaeological excavations in Mehtab Bagh revealed octagonal pools and garden foundations belonging to the original moonlight garden — no physical evidence supports plans for a black marble tomb.',
          type: 'local_legend',
          sourceIds: ['koch-taj'],
        },
        {
          title: 'Mutilation of Craftsmen\'s Hands',
          detail: 'No contemporary Mughal chronicle, farmans, or verified historical record supports the widespread folktale that Shah Jahan ordered artisans\' hands cut off or blinded. Historical sources instead document continuous royal employment of the same master builders on later projects such as the Red Fort (Shahjahanabad).',
          type: 'local_legend',
          sourceIds: ['asi-taj-note'],
        },
        {
          title: 'European Designer Myths (Geronimo Veroneo)',
          detail: '17th-century Augustinian friar Sebastien Manrique attributed the design to Italian jeweller Geronimo Veroneo, a claim rejected by modern epigraphic and architectural scholarship which firmly anchors the design in Persian-Mughal lineage and Ustad Ahmad Lahori.',
          type: 'scholarly_interpretation',
          sourceIds: ['asi-taj-note', 'koch-taj'],
        },
      ],
      culturalAndReligiousSignificance:
        'Universally regarded as a pinnacle of Indo-Islamic and Mughal funerary architecture, uniting Persian Timurid geometry, Central Asian dome engineering, and Indian stone-carving craftsmanship. The inscriptions selected by Amanat Khan Shirazi emphasize mercy, remembrance, and paradise, giving the building enduring spiritual, artistic, and civic identity in India.',
      damageRestorationConservation:
        'Ongoing threats include atmospheric particulate pollution and sulfur dioxide causing surface yellowing ("marble cancer"), fluctuating Yamuna river water levels affecting timber-and-well foundation moisture equilibrium, and heavy footfall wear. Conservation overseen by ASI includes periodic Fuller\'s earth (multani mitti) clay-pack cleaning, strict vehicle-free buffer regulation within the Taj Trapezium Zone (TTZ), and non-invasive structural monitoring.',
      presentDayStatus:
        'UNESCO World Heritage Site and ASI Centrally Protected Monument of National Importance. Active visitor monument; exact opening hours, Friday prayer closures, full-moon viewing slots, and ticket fees must be checked directly on the official ASI portal (tajmahal.gov.in).',
      interestingVerifiedFacts: [
        'Amanat Khan Shirazi, the chief calligrapher, is the only artisan whose signed inscription appears prominently inside the mausoleum.',
        'The actual graves of Mumtaz Mahal and Shah Jahan lie in a plain lower vault directly below the ornate inlaid upper cenotaphs, facing Mecca.',
        'The four corner minarets incline outward slightly so that any seismic collapse would fall away from the central tomb dome.',
        'The mosque on the western terrace faces Mecca, while the nearly identical eastern building (the jawab, literally "answer") exists purely for architectural symmetry and is not oriented for prayer.',
      ],
      visitorInfoNote:
        'Do not rely on static cached ticket fees or timings. Verify current sunrise/sunset gates, Friday closure rules, and online ticketing exclusively via https://www.tajmahal.gov.in/ before travel.',
      sourceIds: ['unesco-252', 'taj-official', 'asi-taj-note', 'koch-taj', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // 2. AJANTA CAVES (Maharashtra) — Anchor & Test Case
  // =========================================================================
  {
    id: 'ajanta-caves',
    name: 'Ajanta Caves',
    stateOrUt: 'Maharashtra',
    stateId: 'maharashtra',
    district: 'Chhatrapati Sambhajinagar',
    cityOrLocation: 'Near Fardapur, Waghora River Gorge',
    category: 'Caves & Rock-Cut Architecture',
    constructionPeriod: '2nd century BCE – 1st century CE (Phase I); c. 460–480 CE (Phase II)',
    sortYear: -150,
    dynastyOrCulture: 'Satavahana-era (Phase I) & Vakataka Dynasty (Phase II)',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '242',
    shortDescription:
      'Approximately 30 rock-cut Buddhist chaitya prayer halls and vihara monasteries carved into a horseshoe basalt cliff, celebrated for surviving ancient tempera murals.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Buddhist', 'Rock-Cut', 'Murals', 'Jataka Tales', '3D Reconstruction'],
    coordinates: { lat: 20.5519, lng: 75.7033 },
    dossier: {
      overview:
        'Carved into a dramatic 75-metre horseshoe bend of volcanic Deccan basalt overlooking the Waghora River, the Ajanta Caves comprise approximately 30 rock-hewn Buddhist monuments executed in two distinct historical phases spanning over six centuries. Inscribed on the UNESCO World Heritage List in 1983 (Ref. #242), the site preserves some of the finest surviving classical Indian mural paintings.',
      historicalBackground:
        'The earliest excavations (Caves 9, 10, 12, 13, and 15A) belong to the Theravada/Hinayana phase during the 2nd–1st century BCE, contemporaneous with Satavahana-era trade networks traversing the Deccan. Following a centuries-long hiatus, intense Mahayana patronage resumed during the late 5th century CE under the Vakataka emperor Harishena, whose minister Varahadeva and regional feudatories sponsored richly painted and sculpted halls (such as Caves 1, 2, 16, 17, 19, and 26). After the fall of the Vakatakas, monastic activity declined and the caves were gradually enveloped by forest until British hunting officer John Smith documented Cave 10 in April 1819.',
      commissionedByAndPatron:
        'Supported by layered guilds, monks, and royal elites. Phase II donor inscriptions explicitly name Vakataka minister Varahadeva (Cave 16), local ruler Upendragupta (Caves 17–20), and the monk Buddhabhadra (Cave 26).',
      architectAndConstructionTeam:
        'Individual master architects are largely unnamed; epigraphic evidence notes organized monastic patrons and guilds of stonemasons and painters working exclusively with chisels and hammers in top-down excavation sequence.',
      constructionTimeline: [
        { period: '2nd–1st c. BCE', milestone: 'First phase chaityas (Caves 9, 10) and early viharas excavated along the lower cliff.' },
        { period: 'c. 460–480 CE', milestone: 'Second (Vakataka) Mahayana renaissance producing monumental painted halls and sculpted stupa shrines.' },
        { period: '1819 CE', milestone: 'Site entered by British cavalry officer John Smith, initiating modern archival documentation.' },
        { period: '1983 CE', milestone: 'Inscribed on the UNESCO World Heritage List.' },
      ],
      purposeAndFunction:
        'Monastic retreats (varshavasa) during the monsoon season for Buddhist sangha communities, combining worship halls (chaityagrihas containing rock-cut stupas) with residential courtyards, study cells, and shrine rooms (viharas).',
      architectureAndEngineering:
        'All caves are carved horizontally into solid volcanic basalt from ceiling downwards so scaffolding was rarely needed. Chaitya halls reproduce curved timber-ribbed vaults and sun-windows (gavakshas) faithfully in living rock, capturing low-angle morning sunlight onto the inner stupa.',
      materialsAndTechniques:
        'Basalt bedrock sculpted subtractive-style. Murals are NOT true Italian wet frescoes, but tempera paintings executed on dry layered mud-plaster (clay, cow dung, vegetable fibres, and lime wash) using mineral pigments: red/yellow ochre, kaolin white, charcoal black, green earth (terre verte), and imported lapis lazuli blue.',
      majorHistoricalEvents: [
        {
          title: 'Vakataka Patronage Inscriptions',
          detail: 'Sanskrit inscriptions in Caves 16, 17, and 26 provide exact dynastic context tying the golden phase to Harishena\'s reign.',
          type: 'verified_history',
          sourceIds: ['unesco-242'],
        },
        {
          title: '1819 Colonial Rediscovery by John Smith',
          detail: 'Cave 10 carries John Smith\'s scratched graffito recording his April 1819 visit; the site subsequently attracted artistic copying projects under Robert Gill and John Griffiths.',
          type: 'verified_history',
          sourceIds: ['unesco-242', 'asi-monuments'],
        },
      ],
      storiesAndLegends: [
        {
          title: 'Jataka Visual Narratives',
          detail: 'Many murals illustrate Buddhist Jataka stories (previous compassionate lives of the Bodhisattva) such as the Shaddanta and Vishvantara Jatakas. These are sacred religious narratives painted intentionally for monastic instruction.',
          type: 'local_legend',
          sourceIds: ['unesco-242'],
        },
      ],
      culturalAndReligiousSignificance:
        'Foundational benchmark of South Asian painting, narrative composition, naturalism, and compassionate Buddhist iconography that influenced artistic traditions across Sri Lanka, Central Asia, Tibet, and East Asia.',
      damageRestorationConservation:
        'Pigments suffered 19th-century shellac varnishing (which darkened over time), humidity fluctuations, bats, and flash photography. The Archaeological Survey of India maintains strict low-lux fibre-optic lighting, controlled visitor entry durations, and micro-environmental humidity monitoring.',
      presentDayStatus:
        'UNESCO World Heritage Site & ASI Centrally Protected Monument. Check current weekly closing day (historically Monday) and shuttle rules via official ASI channels.',
      interestingVerifiedFacts: [
        'Ajanta\'s murals use the dry-plaster tempera method rather than true wet fresco.',
        'Lapis lazuli pigment found in the paintings reflects long-distance trade networks reaching Badakhshan (present-day Afghanistan).',
        'Caves are numbered consecutively along the cliff face by location, not chronological construction order.',
      ],
      visitorInfoNote:
        'Confirm current visiting hours, Monday closure, conservation lighting limits, and online tickets through the official ASI portal.',
      sourceIds: ['unesco-242', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // 3. AMBER FORT (Rajasthan) — Anchor & Test Case
  // =========================================================================
  {
    id: 'amber-fort',
    name: 'Amber Fort',
    alternateNames: ['Amer Fort', 'Amer Palace'],
    stateOrUt: 'Rajasthan',
    stateId: 'rajasthan',
    district: 'Jaipur',
    cityOrLocation: 'Amer, Aravalli Hills',
    category: 'Forts & Citadels',
    constructionPeriod: 'Major construction from late 16th century CE (expanded through 17th–18th c.)',
    sortYear: 1592,
    dynastyOrCulture: 'Kachwaha Rajput Dynasty',
    protectionStatus: 'UNESCO Component Property',
    unescoId: '247',
    shortDescription:
      'Hilltop palace-fortress overlooking Maota Lake combining Rajput defensive ramparts with Mughal-influenced red sandstone and marble courtyards.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Rajput', 'Mughal', 'Palace-Fort', 'Sheesh Mahal', '3D Reconstruction'],
    coordinates: { lat: 26.9855, lng: 75.8513 },
    dossier: {
      overview:
        'Rising along an Aravalli ridge north of Jaipur above Maota Lake, Amber Fort (Amer Palace) served as the principal seat of the Kachwaha Rajputs prior to the founding of Jaipur in 1727. In 2013 it was inscribed as a component of the UNESCO "Hill Forts of Rajasthan" serial property (Ref. #247).',
      historicalBackground:
        'While an earlier settlement and fortress existed under the Meena community and early Kachwaha rulers, the surviving monumental palace complex was initiated in the late 16th century by Raja Man Singh I, a senior general in Emperor Akbar\'s court. Successive rulers — notably Mirza Raja Jai Singh I and Sawai Jai Singh II — added ornate courtyards, audience halls, and mirrored pavilions before shifting the administrative capital down to the planned walled city of Jaipur.',
      commissionedByAndPatron:
        'Developed primarily by Raja Man Singh I (late 16th c.), Mirza Raja Jai Singh I (17th c.), and Sawai Jai Singh II (early 18th c.).',
      architectAndConstructionTeam:
        'Not individually named in surviving primary inscriptions; constructed by Kachwaha royal engineers and Rajput-Mughal stone artisans.',
      constructionTimeline: [
        { period: '1592 CE onward', milestone: 'Raja Man Singh I begins major palace fortification over earlier Amer ridge structures.' },
        { period: '17th c. CE', milestone: 'Mirza Raja Jai Singh I adds the Diwan-i-Aam, Ganesh Pol, and Sheesh Mahal courtyard.' },
        { period: '1727 CE', milestone: 'Capital gradually shifts south to Jaipur under Sawai Jai Singh II.' },
        { period: '2013 CE', milestone: 'Inscribed under UNESCO Hill Forts of Rajasthan (#247).' },
      ],
      purposeAndFunction:
        'Fortified royal capital uniting military defence (connected via hilltop tunnels/ramparts to Jaigarh Fort above), formal administrative audience courts, religious shrines (Shila Devi temple), and climate-adapted residential zenana quarters.',
      architectureAndEngineering:
        'Four ascending courtyards step gracefully across the hillside: Jaleb Chowk (assembly square), Diwan-i-Aam (pillared public audience hall), Jai Mandir/Sheesh Mahal private royal court behind the painted Ganesh Pol gateway, and the inner Zenana palace overlooking the Kesar Kyari parterre garden below. Engineered passive cooling used water channels, perforated marble jali screens, and vaulted chambers.',
      materialsAndTechniques:
        'Local yellow/buff sandstone, pink-red sandstone, and white marble. Interiors incorporate carved stucco, mineral frescoes, stone inlay, and convex glass mosaic work (ayina-kari) in the Sheesh Mahal.',
      majorHistoricalEvents: [
        {
          title: 'Kachwaha-Mughal Alliance Phase',
          detail: 'Military and political alliances under Akbar and Jahangir financed architectural synthesis uniting Rajput chhatris and brackets with Mughal iwans and charbagh layouts.',
          type: 'verified_history',
          sourceIds: ['unesco-247'],
        },
      ],
      storiesAndLegends: [
        {
          title: 'Single Candle Illuminating Sheesh Mahal',
          detail: 'Local guides frequently recount that a single candle illuminates the entire mirrored hall. While reflective convex glass fragments produce dramatic starlight-like sparkle, modern lighting conditions and glass ageing moderate the effect.',
          type: 'local_legend',
        },
      ],
      culturalAndReligiousSignificance:
        'Exemplifies the architectural dialogue between Rajput hill-fort traditions and imperial Mughal court design, and houses the active Shila Devi shrine revered in regional Navratri traditions.',
      damageRestorationConservation:
        'Managed by the Department of Archaeology & Museums, Government of Rajasthan. Ongoing structural consolidation targets masonry retaining walls, painted plaster stabilization inside Ganesh Pol, and visitor circulation control.',
      presentDayStatus:
        'UNESCO Component Property (Hill Forts of Rajasthan) under state protection. Verify current access hours, light-and-sound timings, and vehicle policies with Rajasthan Tourism.',
      interestingVerifiedFacts: [
        'Amber Fort is linked defensively to the higher Jaigarh Fort by fortified ridge walls and a steep passage.',
        'The four major courtyards progress steadily from public military space to private royal apartments.',
      ],
      visitorInfoNote:
        'Entry fees, evening show timings, and conservation notices are NOT verified offline. Confirm via Rajasthan Tourism official channels.',
      sourceIds: ['unesco-247', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // 4. HAMPI GROUP OF MONUMENTS (Karnataka) — Anchor & Test Case
  // =========================================================================
  {
    id: 'hampi-group-of-monuments',
    name: 'Hampi Group of Monuments',
    stateOrUt: 'Karnataka',
    stateId: 'karnataka',
    district: 'Vijayanagara',
    cityOrLocation: 'Hampi, Tungabhadra River Valley',
    category: 'Ancient Cities & Archaeological Sites',
    constructionPeriod: '14th–16th century CE (earlier sacred traces pre-date empire)',
    sortYear: 1336,
    dynastyOrCulture: 'Vijayanagara Empire',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '241',
    shortDescription:
      'Vast boulder-strewn capital landscape of the Vijayanagara Empire featuring over 1,600 surviving temple complexes, royal enclosures, stepped tanks, bazaars, and fortifications.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Vijayanagara', 'Granite', 'Capital City', '3D Reconstruction'],
    coordinates: { lat: 15.335, lng: 76.46 },
    dossier: {
      overview:
        'Spread across a dramatic granite-boulder terrain beside the Tungabhadra River in Karnataka, Hampi preserves the core ruins of Vijayanagara — one of the largest and wealthiest urban capitals of the medieval world. Inscribed as a UNESCO World Heritage Site in 1986 (Ref. #241).',
      historicalBackground:
        'Founded traditionally in 1336 CE by Harihara I and Bukka Raya I of the Sangama dynasty, Vijayanagara flourished successively under the Sangama, Saluva, Tuluva (reaching its zenith under Krishnadevaraya, r. 1509–1529), and Aravidu dynasties. Following the Empire\'s military defeat at the Battle of Talikota (1565 CE), the capital was sacked and largely abandoned, leaving an extraordinary intact urban-archaeological record.',
      commissionedByAndPatron:
        'Developed by successive Vijayanagara monarchs, notably Harihara I, Bukka Raya I, Deva Raya II, and Krishnadevaraya, alongside provincial nayakas and merchant guilds.',
      architectAndConstructionTeam:
        'Names of individual royal master builders are not universally verified across the multi-century capital; stone inscriptions attest to specialized guilds of sculptors and hydraulic engineers.',
      constructionTimeline: [
        { period: '1336 CE', milestone: 'Traditional founding of Vijayanagara capital along the Tungabhadra.' },
        { period: '1509–1529 CE', milestone: 'Peak patronage under Krishnadevaraya; expansion of Virupaksha, Krishna, and Vittala complexes.' },
        { period: '1565 CE', milestone: 'Battle of Talikota leads to the sack and gradual abandonment of the imperial city.' },
        { period: '1986 CE', milestone: 'Inscribed as a UNESCO World Heritage Site.' },
      ],
      purposeAndFunction:
        'Integrated imperial capital dividing into a Sacred Centre (Virupaksha, Vittala, and riverside shrines), Royal Centre (Lotus Mahal, Elephant Stables, Mahanavami Dibba, stepped pushkarini tanks), and Urban Core/bazaars ringed by concentric granite fortifications.',
      architectureAndEngineering:
        'Distinctive Dravidian-Vijayanagara synthesis executed predominantly in local granite: towering multi-tiered gopurams, monumental monolithic colonnades (kalyana mandapas) featuring yali-rearing pillars, interlocking stone aqueducts, and the famous Vittala Garuda shrine designed as a ceremonial stone chariot.',
      materialsAndTechniques:
        'Quarried local grey-pink granite fitted using dry-masonry precision and iron clamps, complemented by brick-and-lime mortar superstructures for soaring gopuram towers and Indo-Islamic stucco vaults in selected royal pavilions.',
      majorHistoricalEvents: [
        {
          title: 'Battle of Talikota (1565 CE)',
          detail: 'Coalition of Deccan Sultanates defeated Vijayanagara forces, triggering months of looting and permanent relocation of the ruling court southward.',
          type: 'verified_history',
          sourceIds: ['unesco-241'],
        },
        {
          title: 'Accounts of Foreign Travellers',
          detail: 'Detailed descriptions by Persian envoy Abdur Razzaq (1443) and Portuguese chroniclers Domingo Paes and Fernão Nuniz document bustling gemstone markets, aqueducts, and festival parades.',
          type: 'verified_history',
          sourceIds: ['unesco-241'],
        },
      ],
      storiesAndLegends: [
        {
          title: 'Kishkindha / Ramayana Landscape Association',
          detail: 'Local tradition identifies Hampi\'s boulder hills (such as Matanga Hill and Anjaneya Hill) with Kishkindha from the Ramayana. This represents living sacred geography rather than archaeologically dated epic evidence.',
          type: 'local_legend',
        },
        {
          title: 'Musical Pillars of Vittala Temple',
          detail: 'Colonettes carved around main pillars in the Vittala maha-mandapa produce resonant notes when tapped; modern ASI conservation prohibits tapping them to prevent progressive structural wear.',
          type: 'scholarly_interpretation',
        },
      ],
      culturalAndReligiousSignificance:
        'Remains an active pilgrimage destination anchored by the continuously worshipped Virupaksha Temple alongside its global significance in South Asian urban archaeology.',
      damageRestorationConservation:
        'Previously placed on the List of World Heritage in Danger (1999–2006) due to bridge construction and encroachment pressures; removed after coordinated protection plans managed by ASI and the Hampi World Heritage Area Management Authority (HWHAMA).',
      presentDayStatus:
        'UNESCO World Heritage Site & ASI Protected Zone. Spans a huge multi-kilometre site; verify active ticketed monuments (Vittala Temple, Zenana Enclosure) via ASI.',
      interestingVerifiedFacts: [
        'The Vittala Stone Chariot is a shrine dedicated to Garuda whose stone wheels are carved in high relief and were never meant to roll freely.',
        'Hampi\'s hydraulic network combined river canals, granite aqueducts, and stepped tanks like the excavated Mahanavami Dibba pushkarini.',
      ],
      visitorInfoNote:
        'Check official ASI/Karnataka Tourism websites for current electric buggy schedules, monument hours, and ticketing.',
      sourceIds: ['unesco-241', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // 5. KONARK SUN TEMPLE (Odisha) — Anchor & Test Case
  // =========================================================================
  {
    id: 'konark-sun-temple',
    name: 'Konark Sun Temple',
    stateOrUt: 'Odisha',
    stateId: 'odisha',
    district: 'Puri',
    cityOrLocation: 'Konark, Bay of Bengal Coast',
    category: 'Temples & Religious Complexes',
    constructionPeriod: 'Mid-13th century CE (c. 1250 CE)',
    sortYear: 1250,
    dynastyOrCulture: 'Eastern Ganga Dynasty',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '246',
    shortDescription:
      'Monumental 13th-century Kalinga temple conceived as a colossal stone chariot of the Sun God Surya, featuring 24 richly carved spoked wheels and seven pulling horses.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Kalinga', 'Sun Temple', 'Chariot', '3D Reconstruction'],
    coordinates: { lat: 19.8876, lng: 86.0945 },
    dossier: {
      overview:
        'Standing near the Bay of Bengal coast in Puri district, Odisha, the Konark Sun Temple is one of the crowning achievements of Kalinga temple architecture. Designed as a giant celestial chariot pulled by seven carved stone horses on 24 massive sculpted wheels, it was inscribed as a UNESCO World Heritage Site in 1984 (Ref. #246).',
      historicalBackground:
        'Commissioned in the mid-13th century CE by Eastern Ganga monarch Narasimhadeva I (r. 1238–1264 CE), probably to commemorate military triumphs and affirm royal devotion to Surya. Over subsequent centuries, structural weakening, coastal salt weathering, and foundation shifts led to the collapse of the towering main sanctum (rekha deula), leaving the monumental audience hall (jagamohana) standing today.',
      commissionedByAndPatron:
        'Eastern Ganga King Narasimhadeva I (supported by surviving copper-plate inscriptions referencing construction of the Surya temple).',
      architectAndConstructionTeam:
        'Popular Odia tradition names Bisu Maharana as chief architect; scholarly records do not confirm an individual name from contemporary copper-plate inscriptions, so the attribution is recorded cautiously as traditional.',
      constructionTimeline: [
        { period: 'c. 1238–1264 CE', milestone: 'Temple conceived and built during Narasimhadeva I\'s reign.' },
        { period: '17th–19th c. CE', milestone: 'Progressive collapse of the main deula tower leaves the base and intact jagamohana.' },
        { period: '1901–1903 CE', milestone: 'British/ASI conservation fills the jagamohana interior with dry sand to stabilize outward wall thrust.' },
        { period: '1984 CE', milestone: 'Inscribed as a UNESCO World Heritage Site.' },
      ],
      purposeAndFunction:
        'Solar sanctuary oriented eastward so the rising sun illuminated the inner sanctum axis, accompanied by the freestanding dance pavilion (nata-mandira) and chariot courtyard.',
      architectureAndEngineering:
        'Classic Kalinga axial alignment: high moulded plinth (jagati) sculpted with 12 pairs of ~3 m diameter spoked wheels, pyramidal stepped roofed jagamohana (pidha deula) crowned with ribbed amalaka and massive iron beam reinforcements forged to bear lateral stone loads.',
      materialsAndTechniques:
        'Three principal stone types quarried and barged: khondalite (primary body, susceptible to coastal weathering), chlorite (fine carved doorframes and cult sculptures), and laterite (concealed core and compound walls), interlocked with forged wrought-iron dowels and beams.',
      majorHistoricalEvents: [
        {
          title: 'Early 20th-Century Sand-Fill Stabilization (1903)',
          detail: 'To prevent imminent collapse of the hollow jagamohana, colonial engineers sealed all doorways and filled the interior with sand. ASI continues careful structural investigations today to design safe long-term conservation.',
          type: 'verified_history',
          sourceIds: ['unesco-246', 'asi-monuments'],
        },
      ],
      storiesAndLegends: [
        {
          title: 'Legend of Dharmapada',
          detail: 'Odia folklore narrates that 12-year-old Dharmapada, son of chief architect Bisu Maharana, solved the final crowning stone placement overnight and sacrificed himself to save the artisans\' lives. This story is treasured cultural literature rather than verified inscriptional history.',
          type: 'local_legend',
        },
        {
          title: 'The "Black Pagoda" & Floating Magnet',
          detail: 'European mariners termed Konark the "Black Pagoda" as a coastal landmark (contrasted with Puri\'s whitewashed Jagannath Temple). Tales of a giant magnetic lodestone pulling passing ships off course remain unverified sailor folklore.',
          type: 'local_legend',
        },
      ],
      culturalAndReligiousSignificance:
        'Symbol of Odisha\'s classical sculpture, cosmic timekeeping (wheels functioning conceptually as sundials), and living classical dance heritage celebrated annually through the Konark Dance Festival.',
      damageRestorationConservation:
        'Severe salt-air erosion of soft khondalite stone remains a major challenge. ASI carries out selective stone replacement, micro-cracks grouting, structural radar diagnostics of the sand-filled hall, and coastal vegetation windbreaks.',
      presentDayStatus:
        'UNESCO World Heritage Site & ASI Centrally Protected Monument. Worship is no longer actively performed in the main sanctum; active heritage monument.',
      interestingVerifiedFacts: [
        'Each of the 24 chariot wheels displays 8 major thick spokes and 8 thinner intermediate spokes, often used as solar sundials to gauge time from shadow positions.',
        'Forged wrought-iron beams embedded inside the masonry show notable corrosion resistance over centuries.',
      ],
      visitorInfoNote:
        'Verify current online ASI ticket booking, visiting hours, and sound-and-light show details via official channels.',
      sourceIds: ['unesco-246', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // 6. RAMAPPA TEMPLE (Telangana) — Anchor & Test Case
  // =========================================================================
  {
    id: 'ramappa-temple',
    name: 'Ramappa Temple',
    alternateNames: ['Kakatiya Rudreshwara Temple'],
    stateOrUt: 'Telangana',
    stateId: 'telangana',
    district: 'Mulugu',
    cityOrLocation: 'Palampet Village',
    category: 'Temples & Religious Complexes',
    constructionPeriod: 'Completed 1213 CE',
    sortYear: 1213,
    dynastyOrCulture: 'Kakatiya Dynasty',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '1570',
    shortDescription:
      'UNESCO-listed Kakatiya Shiva temple famed for its sandbox foundation engineering, lustrous carved black-dolerite bracket sculptures, and porous "floating" roof bricks.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Kakatiya', 'Sandstone', 'Floating Bricks', '3D Reconstruction'],
    coordinates: { lat: 18.2593, lng: 79.9433 },
    dossier: {
      overview:
        'Located in Palampet, Mulugu district, Telangana, the Kakatiya Rudreshwara (Ramappa) Temple was inscribed on the UNESCO World Heritage List in July 2021 (Ref. #1570). It exemplifies the seismic engineering, fine stone carving, and lightweight brick construction of the Kakatiya era.',
      historicalBackground:
        'Dated by a pillar inscription to 1213 CE during the reign of Kakatiya sovereign Ganapati Deva, the temple was consecrated by his military commander Recherla Rudra (head of the Recherla clan). The site stands near the historic Ramappa Lake irrigation tank built as part of the Kakatiya chain-tank hydraulic system.',
      commissionedByAndPatron:
        'Recherla Rudra, general under Kakatiya ruler Ganapati Deva (1213 CE inscription).',
      architectAndConstructionTeam:
        'Uniquely among major Indian temples, the temple is colloquially named after its sculptor/artisan Ramappa — reflecting strong local tradition, though verify exact inscriptional spelling when quoting epigraphy.',
      constructionTimeline: [
        { period: '1213 CE', milestone: 'Main Rudreshwara temple consecrated according to pillar inscription.' },
        { period: '14th–19th c. CE', milestone: 'Periodic regional earthquakes weathered successfully due to sandbox foundations.' },
        { period: '2021 CE', milestone: 'Inscribed as Telangana\'s first UNESCO World Heritage Site (#1570).' },
      ],
      purposeAndFunction:
        'Shaiva temple dedicated to Ramalingeshwara (Rudreshwara), anchoring a walled temple complex alongside subsidiary shrines (Kateshwara, Kameshwara), Nandi pavilion, and tank waterworks.',
      architectureAndEngineering:
        'Rests upon a 6-foot-high cruciform/stellate star-shaped jagati platform supported beneath ground by a shock-absorbing "sandbox technique" — deep excavated trenches filled with rammed sand mixed with lime, jaggery, and kadukkai (myrobalan) acting as a seismic cushion. To reduce downward load on the lower granite beams, the upper pyramidal vimana utilizes ultra-lightweight porous baked bricks.',
      materialsAndTechniques:
        'Red sandstone and basalt foundation walls, intricately carved mirror-polished black dolerite inner pillars and madanika dancer bracket figures, and porous clay bricks mixed with organic material (producing density lighter than water).',
      majorHistoricalEvents: [
        {
          title: 'UNESCO Inscription (2021)',
          detail: 'Recognized globally for outstanding Kakatiya sculptural refinement and innovative structural engineering (sandbox foundation + lightweight floating bricks).',
          type: 'verified_history',
          sourceIds: ['unesco-1570'],
        },
      ],
      storiesAndLegends: [
        {
          title: 'Named After the Sculptor Ramappa',
          detail: 'Unlike most temples named after their deity or royal patron, local heritage celebrates the temple by the name of its master craftsman Ramappa. Exact archival verification of the artisan\'s biography remains ongoing.',
          type: 'scholarly_interpretation',
          sourceIds: ['unesco-1570'],
        },
      ],
      culturalAndReligiousSignificance:
        'Iconic representation of Telugu Kakatiya artistic identity; the sculpted madanika dancing brackets served as visual inspiration for classical Perini Sivatandavam dance reconstructions.',
      damageRestorationConservation:
        'Despite surviving major regional earthquakes including the 17th-century tremor, peripheral minor subsidence affected parts of the courtyard wall and Nandi pavilion. ASI executes careful stone-anastylosis conservation and moisture management.',
      presentDayStatus:
        'UNESCO World Heritage Site & ASI Centrally Protected Monument. Active place of worship alongside protected heritage viewing.',
      interestingVerifiedFacts: [
        'Its porous terracotta roof bricks float in water due to tiny trapped air pockets formed during firing.',
        'The sub-surface sandbox foundation cushions earthquake waves by slightly dissipating horizontal ground movement.',
      ],
      visitorInfoNote:
        'Verify current worship timings, visitor guidelines, and directions via official ASI / Telangana Tourism channels.',
      sourceIds: ['unesco-1570', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // 7. BRIHADISVARA TEMPLE (Tamil Nadu) — Anchor
  // =========================================================================
  {
    id: 'brihadisvara-temple',
    name: 'Brihadisvara Temple',
    alternateNames: ['Peruvudaiyar Kovil', 'Rajarajeshwaram'],
    stateOrUt: 'Tamil Nadu',
    stateId: 'tamil-nadu',
    district: 'Thanjavur',
    cityOrLocation: 'Thanjavur',
    category: 'Temples & Religious Complexes',
    constructionPeriod: 'Completed c. 1010 CE',
    sortYear: 1010,
    dynastyOrCulture: 'Imperial Chola Dynasty',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '250',
    shortDescription:
      'Monumental granite Shiva temple built by Chola Emperor Rajaraja I, crowned by a towering 13-storey hollow Srivimana and covered in rich Tamil royal inscriptions.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Chola', 'Dravidian', 'Granite', '3D Reconstruction'],
    coordinates: { lat: 10.7828, lng: 79.1318 },
    dossier: {
      overview:
        'Built by Imperial Chola monarch Rajaraja I and consecrated around 1010 CE, Brihadisvara Temple in Thanjavur anchors UNESCO\'s "Great Living Chola Temples" serial property (Ref. #250, inscribed 1987, extended 2004).',
      historicalBackground:
        'Conceived as an imperial statement of Chola sovereignty following victories across South India, Sri Lanka, and maritime trade corridors. Extensive Tamil inscriptions incised directly onto the stone base detail land grants, temple staff, musicians, dancers, bronze donations, and daily rituals — making it one of the best-documented monuments of medieval Asia.',
      commissionedByAndPatron: 'Chola Emperor Rajaraja I (r. 985–1014 CE).',
      architectAndConstructionTeam:
        'Inscriptions explicitly identify Kunjara Mallan Raja Raja Perunthachan as the chief architect (sthaapati).',
      constructionTimeline: [
        { period: 'c. 1003–1010 CE', milestone: 'Main granite temple complex and 13-tier Srivimana erected under Rajaraja I.' },
        { period: '16th–18th c. CE', milestone: 'Subsequent Nayaka and Maratha additions (including Subrahmanya shrine & inner murals).' },
        { period: '1987 CE', milestone: 'Inscribed as a UNESCO World Heritage Site (#250).' },
      ],
      purposeAndFunction:
        'Imperial Shaiva sanctuary, treasury, performing arts centre, and economic-administrative anchor for the Chola capital of Thanjavur.',
      architectureAndEngineering:
        'Towering 13-storey hollow pyramidal Srivimana (~60+ m high) constructed entirely of interlocking granite without mortar, topped by a single massive octagonal shikhara capstone weighing roughly 80 tonnes (exact haulage method debated; earthen ramp theory widely accepted).',
      materialsAndTechniques:
        'Local granite quarried outside the alluvial Cauvery delta and hauled tens of kilometres. Interior ambulatory walls preserve surviving Chola frescoes beneath later Nayaka overpaintings.',
      majorHistoricalEvents: [
        {
          title: 'Royal Copper & Stone Epigraphic Charter',
          detail: 'Inscriptions meticulously record hundreds of dancers, drummers, priests, gold ornaments, and revenue villages endowed to maintain temple operations.',
          type: 'verified_history',
          sourceIds: ['unesco-250'],
        },
      ],
      storiesAndLegends: [
        {
          title: '"Shadow Never Falls on the Ground"',
          detail: 'A popular claim states the tower casts no shadow at noon. In reality, because of the stepped broad pyramid base, the shadow often stays within the monument\'s own footprint at certain high-sun times, though it does fall onto the courtyard depending on solar season.',
          type: 'local_legend',
        },
      ],
      culturalAndReligiousSignificance:
        'Continuous living temple of immense Tamil literary, musical, bronze-casting, and Bharatanatyam sculptural heritage.',
      damageRestorationConservation:
        'Conserved by ASI in coordination with active temple administration; chemical cleaning uncovered original Chola murals beneath later Nayaka lime layers inside the circumambulatory passage.',
      presentDayStatus: 'UNESCO World Heritage Site & active temple under ASI protection.',
      interestingVerifiedFacts: [
        'Its chief architect, Kunjara Mallan Raja Raja Perunthachan, is directly named in temple inscriptions.',
        'The monument was completed in roughly 7 years around 1010 CE using interlocking granite masonry.',
      ],
      visitorInfoNote: 'Confirm active darshan hours, dress guidelines, and festival dates via official Tamil Nadu Tourism / ASI channels.',
      sourceIds: ['unesco-250', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // 8. RANI KI VAV (Gujarat) — Anchor
  // =========================================================================
  {
    id: 'rani-ki-vav',
    name: 'Rani ki Vav',
    alternateNames: ["The Queen's Stepwell"],
    stateOrUt: 'Gujarat',
    stateId: 'gujarat',
    district: 'Patan',
    cityOrLocation: 'Patan, Banks of Saraswati River',
    category: 'Stepwells, Observatories & Water Structures',
    constructionPeriod: '11th century CE (c. 1063 CE)',
    sortYear: 1063,
    dynastyOrCulture: 'Chaulukya (Solanki) Dynasty',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '922',
    shortDescription:
      'Seven-level subterranean stepwell designed as an inverted temple with more than 500 principal sculptures celebrating water divinity and Maru-Gurjara stone craftsmanship.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Stepwell', 'Maru-Gurjara', 'Water Architecture', '3D Reconstruction'],
    coordinates: { lat: 23.8589, lng: 72.1014 },
    dossier: {
      overview:
        'Located in Patan on the former banks of the Saraswati River, Rani ki Vav was inscribed on the UNESCO World Heritage List in 2014 (Ref. #922). It represents the zenith of Indian subterranean stepwell (vav/baori) engineering.',
      historicalBackground:
        'Commissioned around 1063 CE by Queen Udayamati in memory of her late husband King Bhima I of the Chaulukya (Solanki) dynasty. Following siltation and shifts in the Saraswati River course, the monument remained buried for centuries until ASI excavations between the 1960s and 1980s exposed its extraordinarily preserved sandstone sculptures.',
      commissionedByAndPatron: 'Queen Udayamati (Chaulukya dynasty), memorializing King Bhima I.',
      architectAndConstructionTeam: 'Not individually verified in surviving inscriptions; built by regional Maru-Gurjara stone guilds.',
      constructionTimeline: [
        { period: 'c. 1063 CE', milestone: 'Constructed during Chaulukya period as a royal memorial and public water source.' },
        { period: 'Later medieval era', milestone: 'Silted over by flooding of the Saraswati, unintentionally protecting sculptures from erosion.' },
        { period: '1960s–1980s', milestone: 'Excavated and conserved by the Archaeological Survey of India.' },
        { period: '2014 CE', milestone: 'Inscribed as a UNESCO World Heritage Site (#922).' },
      ],
      purposeAndFunction:
        'Dual subterranean groundwater harvesting system and sacred inverted-temple memorial housing hundreds of sculptures of Vishnu avatars (Dashavatara), devis, apsaras, and geometric carvings.',
      architectureAndEngineering:
        'Organized east–west across seven descending terraced levels separated by pillared pavilions (kutas) descending to a deep circular well shaft (~30 m). Retaining walls are braced internally by horizontal beam frames resisting lateral soil pressure.',
      materialsAndTechniques: 'Local fine-grained sandstone fitted with dry ashlar precision and iron cramps.',
      majorHistoricalEvents: [
        {
          title: 'ASI Excavation Uncovers Preserved Sculptures',
          detail: 'Centuries of fine river silt protected crisp sculptural detail across over 500 major and 1,000 minor relief figures.',
          type: 'verified_history',
          sourceIds: ['unesco-922'],
        },
      ],
      storiesAndLegends: [
        {
          title: '30-Kilometre Escape Tunnel',
          detail: 'A small blocked passage at the lowest level inspired folklore of a 30-km royal tunnel reaching Sidhpur; archaeological inspection indicates localized access/drainage functions rather than a verified highway tunnel.',
          type: 'local_legend',
        },
      ],
      culturalAndReligiousSignificance:
        'Celebrates the sacredness of water in semi-arid western India, featuring prominently on India\'s ₹100 currency note.',
      damageRestorationConservation:
        'Silted earth removed cautiously by ASI; ongoing drainage diversion and structural stabilization protect lower sandstone tiers from monsoon pooling.',
      presentDayStatus: 'UNESCO World Heritage Site & ASI Centrally Protected Monument.',
      interestingVerifiedFacts: [
        'Its sculptures remained exceptionally sharp because flooding buried them in fine silt for centuries.',
        'It descends seven architectural levels conceived deliberately as an inverted temple honoring water.',
      ],
      visitorInfoNote: 'Confirm entry hours and online ASI tickets prior to visiting Patan.',
      sourceIds: ['unesco-922', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // 9. RED FORT COMPLEX (Delhi) — Anchor
  // =========================================================================
  {
    id: 'red-fort-complex',
    name: 'Red Fort Complex',
    alternateNames: ['Lal Qila', 'Qila-i-Mubarak'],
    stateOrUt: 'Delhi',
    stateId: 'delhi',
    district: 'Central Delhi',
    cityOrLocation: 'Netaji Subhash Marg, Old Delhi (Shahjahanabad)',
    category: 'Forts & Citadels',
    constructionPeriod: '1639–1648 CE',
    sortYear: 1639,
    dynastyOrCulture: 'Mughal Empire',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '231',
    shortDescription:
      'Massive walled red sandstone imperial palace-fortress built by Emperor Shah Jahan as the seat of his new capital Shahjahanabad.',
    isAnchorRecord: true,
    tags: ['UNESCO', 'Mughal', 'Red Sandstone', 'Independence Day', '3D Reconstruction'],
    coordinates: { lat: 28.6562, lng: 77.241 },
    dossier: {
      overview:
        'Commissioned in 1639 CE by Mughal Emperor Shah Jahan as the fortified royal palace of Shahjahanabad (Old Delhi), the Red Fort Complex (Lal Qila) was inscribed on the UNESCO World Heritage List in 2007 (Ref. #231).',
      historicalBackground:
        'Completed in 1648 CE, it served as the primary imperial residence for successive Mughal emperors until the Revolt of 1857, after which the British demolished over two-thirds of inner court pavilions to erect military barracks. On 15 August 1947, Prime Minister Jawaharlal Nehru hoisted the Indian national flag above Lahori Gate, establishing an enduring civic tradition.',
      commissionedByAndPatron: 'Mughal Emperor Shah Jahan.',
      architectAndConstructionTeam:
        'Imperial architects Ustad Ahmad Lahori and Ustad Hamid are credited in contemporary accounts as principal designers.',
      constructionTimeline: [
        { period: '1639–1648 CE', milestone: 'Fortress walls, Lahori Gate, Diwan-i-Aam, Diwan-i-Khas, and Rang Mahal constructed.' },
        { period: '1857 CE', milestone: 'Revolt of 1857; Bahadur Shah II exiled; extensive British barracks alterations follow.' },
        { period: '1947 CE', milestone: 'Indian Independence flag-hoisting ceremony initiated at Lahori Gate.' },
        { period: '2007 CE', milestone: 'Inscribed as a UNESCO World Heritage Site (#231).' },
      ],
      purposeAndFunction:
        'Royal administrative seat, ceremonial audience halls, residence of the imperial household, treasury, and fortified military citadel.',
      architectureAndEngineering:
        'Irregular octagonal plan (~2.4 km perimeter curtain wall rising 18–33 m high) built in red sandstone, incorporating an inner hydraulic Stream of Paradise (Nahr-i-Behisht) channel uniting riverfront marble pavilions.',
      materialsAndTechniques: 'Red sandstone outer curtain walls; white marble, pietra dura, gilded plaster, and mirror decoration inside royal pavilions.',
      majorHistoricalEvents: [
        {
          title: 'Independence Day Address Tradition (1947–present)',
          detail: 'Every 15 August, the Prime Minister of India addresses the nation from the ramparts of Lahori Gate.',
          type: 'verified_history',
          sourceIds: ['unesco-231'],
        },
      ],
      storiesAndLegends: [
        {
          title: 'Inscribed Persian Couplet in Diwan-i-Khas',
          detail: 'The celebrated couplet ("If there is a paradise on earth, it is this, it is this, it is this") is visibly inscribed inside Diwan-i-Khas — a documented historical inscription rather than folklore.',
          type: 'verified_history',
          sourceIds: ['unesco-231'],
        },
      ],
      culturalAndReligiousSignificance:
        'Synthesizes Persian, Timurid, and Indian court architecture and stands as one of modern India\'s foremost national civic symbols.',
      damageRestorationConservation:
        'Extensive 19th-century losses occurred during British military occupation. Modern conservation by ASI addresses sandstone desalination, museum curation inside barracks buildings, and visitor management.',
      presentDayStatus: 'UNESCO World Heritage Site & ASI Centrally Protected Monument (with active museum galleries).',
      interestingVerifiedFacts: [
        'Its famous marble audience halls were originally fed by a continuous water canal (Nahr-i-Behisht) drawn from the Yamuna River.',
        'The fort includes the adjoining older Salimgarh Fort (1546 CE) within the UNESCO boundary.',
      ],
      visitorInfoNote: 'Verify Monday closures, museum tickets, and sound-and-light timings on official ASI portals.',
      sourceIds: ['unesco-231', 'asi-monuments', 'seed-kb'],
    },
  },

  // =========================================================================
  // REMAINING 27 EXACT ANCHOR RECORDS (ALL 36 STATES & UTs COVERED)
  // =========================================================================
  buildSeedRecord({
    id: 'lepakshi-veerabhadra-temple',
    name: 'Lepakshi Veerabhadra Temple',
    stateOrUt: 'Andhra Pradesh',
    district: 'Sri Sathya Sai',
    cityOrLocation: 'Lepakshi',
    category: 'Temples & Religious Complexes',
    constructionPeriod: '16th century CE (Vijayanagara period)',
    sortYear: 1530,
    dynastyOrCulture: 'Vijayanagara Empire',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Sixteenth-century Vijayanagara granite shrine celebrated for its sculpted pillared mandapas, monumental monolithic Nandi nearby, and ceiling murals.',
    commissionedByAndPatron: 'Associated with brothers/officers Virupanna and Viranna during the reign of Vijayanagara king Achyuta Deva Raya; verify exact inscriptional attribution.',
    historyAndPurpose: 'Major Veerabhadra temple complex featuring intricate Vijayanagara sculptural columns, natyamandapa dance hall, and surviving painted ceilings.',
    architectureAndMaterials: 'Vijayanagara Dravidian style executed in carved granite with painted plaster ceilings.',
    legendNote: {
      title: 'Jatayu / Ramayana Association & "Hanging Pillar"',
      detail: 'Local tradition links Lepakshi ("Rise, bird") to the fallen Jatayu in the Ramayana. The famous slightly elevated corner pillar reflects minor structural settling rather than supernatural levitation.',
    },
    tags: ['Vijayanagara', 'Murals', 'Granite', 'Temple'],
  }),
  buildSeedRecord({
    id: 'ita-fort',
    name: 'Ita Fort',
    stateOrUt: 'Arunachal Pradesh',
    district: 'Papum Pare',
    cityOrLocation: 'Itanagar',
    category: 'Forts & Citadels',
    constructionPeriod: 'Medieval (exact dating debated, often c. 14th–15th c. CE)',
    sortYear: 1400,
    dynastyOrCulture: 'Chutia / Regional Medieval Polity (attribution debated)',
    protectionStatus: 'State Protected Monument',
    shortDescription: 'Irregularly shaped brick fortification lending its name to Itanagar, with surviving eastern, western, and southern gateways.',
    commissionedByAndPatron: 'Builder and dynasty are not securely established; avoid asserting a single named patron without peer-reviewed epigraphic citation.',
    historyAndPurpose: 'Strategic fortified enclosure built of millions of kiln-fired bricks following natural ridge contours.',
    architectureAndMaterials: 'Kiln-fired brick masonry ramparts integrated with natural hillside topography.',
    tags: ['Fort', 'Brick', 'Northeast Heritage'],
  }),
  buildSeedRecord({
    id: 'rang-ghar',
    name: 'Rang Ghar',
    stateOrUt: 'Assam',
    district: 'Sivasagar',
    cityOrLocation: 'Sivasagar (Rangpur)',
    category: 'Palaces & Royal Residences',
    constructionPeriod: '1740s (c. 1744–1751 CE)',
    sortYear: 1746,
    dynastyOrCulture: 'Ahom Kingdom',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Two-storeyed octagonal-ended royal sports pavilion of the Ahom kings, distinctive for its inverted-boat roof silhouette.',
    commissionedByAndPatron: 'Commissioned under Ahom king Swargadeo Pramatta Singha.',
    historyAndPurpose: 'Royal amphitheatre pavilion used by Ahom monarchs and nobility to watch traditional buffalo fights, Bihu performances, and court festivities.',
    architectureAndMaterials: 'Ahom architecture using thin baked bricks bound with organic lime-mortar (karal including pulse paste, duck eggs, and lime).',
    tags: ['Ahom', 'Pavilion', 'Royal Heritage'],
  }),
  buildSeedRecord({
    id: 'mahabodhi-temple-complex',
    name: 'Mahabodhi Temple Complex',
    stateOrUt: 'Bihar',
    district: 'Gaya',
    cityOrLocation: 'Bodh Gaya',
    category: 'Temples & Religious Complexes',
    constructionPeriod: 'Ancient Mauryan core (3rd c. BCE); present brick tower c. 5th–6th c. CE (restored later)',
    sortYear: 500,
    dynastyOrCulture: 'Maurya / Gupta / Later Buddhist Patronage',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '1056',
    shortDescription: 'Sacred site marking the Bodhi Tree and Vajrasana where Siddhartha Gautama attained enlightenment, anchored by a towering 55 m brick shikhara.',
    commissionedByAndPatron: 'Emperor Ashoka is traditionally associated with the earliest shrine; successive patrons expanded and restored the complex over centuries.',
    historyAndPurpose: 'One of the four holiest pilgrimage sites of Buddhism, housing the descendant Bodhi Tree, Diamond Throne (Vajrasana), and sculpted ancient stone railings.',
    architectureAndMaterials: 'One of the oldest surviving brick-built temple structures in India, complemented by sandstone vedika railings.',
    sourceIds: ['unesco-1056'],
    tags: ['UNESCO', 'Buddhist', 'Pilgrimage', 'Brick'],
  }),
  buildSeedRecord({
    id: 'lakshmana-temple',
    name: 'Lakshmana Temple',
    stateOrUt: 'Chhattisgarh',
    district: 'Mahasamund',
    cityOrLocation: 'Sirpur',
    category: 'Temples & Religious Complexes',
    constructionPeriod: '7th century CE',
    sortYear: 650,
    dynastyOrCulture: 'Panduvamshi Dynasty',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'One of the finest early medieval brick-built Vaishnava temples in India, famed for its carved stone doorway and Sirpur\'s multi-religious heritage.',
    commissionedByAndPatron: 'Associated with Queen Vasata in memory of her husband King Harshagupta, supported by surviving inscriptional evidence.',
    historyAndPurpose: 'Dedicated Vaishnava shrine situated in the ancient archaeological city of Sirpur, which also holds excavated Buddhist viharas and Jain monuments.',
    architectureAndMaterials: 'Early medieval Dakshina Kosala brick superstructure on a moulded stone platform with richly sculpted stone entrance portal.',
    tags: ['Brick Temple', 'Early Medieval', 'Sirpur'],
  }),
  buildSeedRecord({
    id: 'basilica-of-bom-jesus',
    name: 'Basilica of Bom Jesus',
    stateOrUt: 'Goa',
    district: 'North Goa',
    cityOrLocation: 'Old Goa',
    category: 'Mosques, Churches & Monasteries',
    constructionPeriod: '1594–1605 CE',
    sortYear: 1594,
    dynastyOrCulture: 'Portuguese-Era Jesuit Heritage',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '234',
    shortDescription: 'Unplastered laterite Baroque basilica housing the silver-and-marble tomb of St. Francis Xavier, part of UNESCO Churches and Convents of Goa.',
    commissionedByAndPatron: 'Built by the Society of Jesus (Jesuits). No single architect should be named without primary archival source confirmation.',
    historyAndPurpose: 'Landmark Catholic church and pilgrimage centre in Old Goa exemplifying European Baroque ecclesiastical architecture adapted to coastal India.',
    architectureAndMaterials: 'Laterite masonry walls (exterior stucco intentionally removed in the mid-20th century), carved basalt façade elements, and gilded Baroque wooden altars.',
    sourceIds: ['unesco-234'],
    tags: ['UNESCO', 'Baroque', 'Church', 'Laterite'],
  }),
  buildSeedRecord({
    id: 'rakhigarhi-archaeological-site',
    name: 'Rakhigarhi Archaeological Site',
    stateOrUt: 'Haryana',
    district: 'Hisar',
    cityOrLocation: 'Rakhigarhi Village',
    category: 'Ancient Cities & Archaeological Sites',
    constructionPeriod: 'Early to Mature Harappan (c. 2600–1900 BCE mature phase)',
    sortYear: -2600,
    dynastyOrCulture: 'Indus Valley / Harappan Civilization',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'One of the largest excavated urban settlements of the Harappan Civilization spanning multiple settlement mounds along the Ghaggar-Hakra palaeo-channel.',
    commissionedByAndPatron: 'Built by urban Harappan communities; individual rulers or builders are unknown.',
    historyAndPurpose: 'Major ancient city revealing multi-tier urban planning, baked-brick drainage, craft workshops, terracotta figurines, and Harappan burials.',
    architectureAndMaterials: 'Mud-brick and standardized kiln-baked brick domestic and civic structures.',
    tags: ['Harappan', 'Indus Valley', 'Archaeology'],
  }),
  buildSeedRecord({
    id: 'kangra-fort',
    name: 'Kangra Fort',
    stateOrUt: 'Himachal Pradesh',
    district: 'Kangra',
    cityOrLocation: 'Old Kangra (Purana Kangra)',
    category: 'Forts & Citadels',
    constructionPeriod: 'Ancient origins; layered medieval rebuilds (severely damaged in 1905 earthquake)',
    sortYear: 1000,
    dynastyOrCulture: 'Katoch Dynasty (Trigarta)',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Strategic Himalayan spur fortress overlooking the confluence of the Banganga and Majhi rivers, bearing traces of sieges and the 1905 Kangra earthquake.',
    commissionedByAndPatron: 'Developed and fortified across centuries by Katoch rulers of Kangra.',
    historyAndPurpose: 'Hill citadel controlling key valley trade routes; endured successive sieges across medieval and colonial eras before suffering severe damage in the 1905 earthquake.',
    architectureAndMaterials: 'Massive dressed-stone retaining walls, steep narrow gateway sequence, and surviving temple ruins inside the upper citadel.',
    tags: ['Hill Fort', 'Himalayan', 'Katoch'],
  }),
  buildSeedRecord({
    id: 'navratangarh-fort',
    name: 'Navratangarh Fort',
    stateOrUt: 'Jharkhand',
    district: 'Gumla',
    cityOrLocation: 'Sisai Block, Gumla',
    category: 'Forts & Citadels',
    constructionPeriod: '17th century CE',
    sortYear: 1630,
    dynastyOrCulture: 'Nagvanshi Dynasty',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Ruined multi-storey stone and brick palace complex marking a former capital of the Nagvanshi rulers of Chota Nagpur.',
    commissionedByAndPatron: 'Associated with Nagvanshi rulers (traditionally Raja Durjan Sal); verify exact construction chronology.',
    historyAndPurpose: 'Fortified administrative palace seat incorporating protective walls, stepped reservoirs, and surviving multi-level pavilion ruins.',
    architectureAndMaterials: 'Stone masonry and lime-plastered brick walls.',
    tags: ['Fort', 'Nagvanshi', 'Ruins'],
  }),
  buildSeedRecord({
    id: 'mattancherry-palace',
    name: 'Mattancherry Palace',
    alternateNames: ['Dutch Palace'],
    stateOrUt: 'Kerala',
    district: 'Ernakulam',
    cityOrLocation: 'Mattancherry, Kochi',
    category: 'Palaces & Royal Residences',
    constructionPeriod: 'c. 1555 CE; renovated by Dutch in 1663 CE',
    sortYear: 1555,
    dynastyOrCulture: 'Kingdom of Kochi / Portuguese & Dutch phases',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Quadrangular nalukettu-style royal palace gifted by Portuguese traders to the Raja of Kochi, renowned for expansive Hindu epic murals.',
    commissionedByAndPatron: 'Presented by the Portuguese to Raja Veera Kerala Varma of Kochi; later renovated by the Dutch East India Company.',
    historyAndPurpose: 'Ceremonial coronation palace reflecting Kerala\'s maritime diplomacy and artistic traditions.',
    architectureAndMaterials: 'Traditional timber-and-laterite Kerala nalukettu central-courtyard design adapted with European arched windows.',
    tags: ['Palace', 'Murals', 'Kerala Architecture'],
  }),
  buildSeedRecord({
    id: 'khajuraho-group-of-monuments',
    name: 'Khajuraho Group of Monuments',
    stateOrUt: 'Madhya Pradesh',
    district: 'Chhatarpur',
    cityOrLocation: 'Khajuraho',
    category: 'Temples & Religious Complexes',
    constructionPeriod: 'c. 950–1050 CE',
    sortYear: 950,
    dynastyOrCulture: 'Chandela Dynasty',
    protectionStatus: 'UNESCO World Heritage Site',
    unescoId: '240',
    shortDescription: 'World-renowned ensemble of Hindu and Jain Nagara temples noted for soaring clustered shikharas and exquisite sculptural reliefs.',
    commissionedByAndPatron: 'Built by multiple monarchs of the Chandela dynasty (e.g. Yashovarman, Dhanga, Vidyadhara).',
    historyAndPurpose: 'Over 80 temples originally stood here; roughly 20–25 survive today celebrating Shaiva, Vaishnava, and Jain sacred traditions along with courtly and everyday sculpture.',
    architectureAndMaterials: 'Classic Nagara temple style built in buff/pink sandstone using dry ashlar mortise-and-tenon joints without mortar.',
    sourceIds: ['unesco-240'],
    tags: ['UNESCO', 'Nagara', 'Chandela', 'Sculpture'],
  }),
  buildSeedRecord({
    id: 'kangla-fort',
    name: 'Kangla Fort',
    stateOrUt: 'Manipur',
    district: 'Imphal West',
    cityOrLocation: 'Imphal (Banks of Imphal River)',
    category: 'Forts & Citadels',
    constructionPeriod: 'Ancient royal seat; multi-phase rebuilding through 19th c.',
    sortYear: 1600,
    dynastyOrCulture: 'Kingdom of Manipur (Meitei)',
    protectionStatus: 'State Protected Monument',
    shortDescription: 'Historic fortified seat of the Manipur kingdom combining sacred Meitei shrines, royal moated enclosures, and colonial-era remnants.',
    commissionedByAndPatron: 'Developed across centuries by successive Meitei kings.',
    historyAndPurpose: 'Heart of Manipur\'s political, spiritual, and ceremonial identity before becoming a British cantonment post-1891 and later returning to public stewardship.',
    architectureAndMaterials: 'Earthen ramparts, moats, brick walls, and ceremonial Kangla Sha dragon gates (modern reconstructions noted separately).',
    tags: ['Fort', 'Meitei', 'Sacred Landscape'],
  }),
  buildSeedRecord({
    id: 'nartiang-durga-temple',
    name: 'Nartiang Durga Temple',
    stateOrUt: 'Meghalaya',
    district: 'West Jaintia Hills',
    cityOrLocation: 'Nartiang',
    category: 'Living Cultural Heritage',
    constructionPeriod: 'Traditionally 16th–17th century CE',
    sortYear: 1600,
    dynastyOrCulture: 'Jaintia Kingdom',
    protectionStatus: 'Protected / Heritage Site',
    shortDescription: 'Revered Shakti shrine associated with the former summer seat of the Jaintia kings, blending regional Khasi-Jaintia forms and Hindu worship.',
    commissionedByAndPatron: 'Local tradition attributes the shrine to the Jaintia kings; treat exact founding attribution cautiously.',
    historyAndPurpose: 'Active religious site reflecting centuries of syncretic cultural exchange in the Jaintia Hills.',
    architectureAndMaterials: 'Regional stone, timber framing, and corrugated metal roofing from later renovations.',
    tags: ['Living Heritage', 'Shakti Shrine', 'Jaintia'],
  }),
  buildSeedRecord({
    id: 'vangchhia-archaeological-site',
    name: 'Vangchhia Archaeological Site',
    stateOrUt: 'Mizoram',
    district: 'Champhai',
    cityOrLocation: 'Vangchhia Village',
    category: 'Ancient Cities & Archaeological Sites',
    constructionPeriod: 'Dating under active archaeological study',
    sortYear: 1450,
    dynastyOrCulture: 'Early Local Highland Communities',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Landscape of carved sandstone menhirs, stepped terraces, and funerary/commemorative megaliths investigated by ASI.',
    commissionedByAndPatron: 'Created by earlier local communities; individual builders are unknown.',
    historyAndPurpose: 'Important archaeological landscape illuminating early highland settlement patterns in Northeast India; exact dating remains under study.',
    architectureAndMaterials: 'Carved megalithic sandstone slabs and terraced earthworks.',
    tags: ['Megalithic', 'Archaeology', 'Mizoram'],
  }),
  buildSeedRecord({
    id: 'kachari-ruins',
    name: 'Kachari Ruins',
    stateOrUt: 'Nagaland',
    district: 'Dimapur',
    cityOrLocation: 'Dimapur',
    category: 'Ancient Cities & Archaeological Sites',
    constructionPeriod: 'Medieval (chronology debated)',
    sortYear: 1300,
    dynastyOrCulture: 'Kachari (Dimasa) Polity',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Distinctive rows of carved mushroom-shaped and bifurcated stone monoliths surviving from the medieval Kachari capital at Dimapur.',
    commissionedByAndPatron: 'Associated with the Kachari/Dimasa kingdom; exact individual builders are unknown.',
    historyAndPurpose: 'Remnants of a walled medieval capital; scholarly hypotheses regarding the monoliths\' ritual, commemorative, or gaming function remain debated.',
    architectureAndMaterials: 'Monolithic carved sandstone pillars arranged in parallel lines.',
    tags: ['Monoliths', 'Kachari', 'Archaeology'],
  }),
  buildSeedRecord({
    id: 'gobindgarh-fort',
    name: 'Gobindgarh Fort',
    stateOrUt: 'Punjab',
    district: 'Amritsar',
    cityOrLocation: 'Amritsar',
    category: 'Forts & Citadels',
    constructionPeriod: '18th c.; substantially strengthened early 19th c.',
    sortYear: 1760,
    dynastyOrCulture: 'Bhangi Misl & Sikh Empire (Maharaja Ranjit Singh)',
    protectionStatus: 'State Protected Monument',
    shortDescription: 'Historic brick-and-lime fortress guarding Amritsar, reinforced under Maharaja Ranjit Singh and later used by the British Army.',
    commissionedByAndPatron: 'Initially erected by Gujjar Singh Bhangi and greatly expanded by Maharaja Ranjit Singh (naming it after Guru Gobind Singh).',
    historyAndPurpose: 'Strategic military stronghold housing treasury vaults (Toshakhana), cannon foundries, and colonial garrisons.',
    architectureAndMaterials: 'Baked brick masonry, lime mortar, bastions, and moat perimeter.',
    tags: ['Sikh Empire', 'Fort', 'Amritsar'],
  }),
  buildSeedRecord({
    id: 'rabdentse-ruins',
    name: 'Rabdentse Ruins',
    stateOrUt: 'Sikkim',
    district: 'Gyalshing (West Sikkim)',
    cityOrLocation: 'Near Pelling',
    category: 'Ancient Cities & Archaeological Sites',
    constructionPeriod: '17th–18th century CE (1670–1814)',
    sortYear: 1670,
    dynastyOrCulture: 'Namgyal Dynasty (Chogyal Kings of Sikkim)',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Forested ridge-top stone ruins of Sikkim\'s second royal capital beneath views of the Khangchendzonga range.',
    commissionedByAndPatron: 'Established as capital under Chogyal Tensung Namgyal.',
    historyAndPurpose: 'Royal palace complex, assembly courts (Tshongdu), and ceremonial chorten enclosures before the capital moved to Tumlong following Gorkha raids.',
    architectureAndMaterials: 'Local mountain stone foundations and courtyards.',
    tags: ['Royal Capital', 'Namgyal', 'Himalayan'],
  }),
  buildSeedRecord({
    id: 'neermahal',
    name: 'Neermahal',
    stateOrUt: 'Tripura',
    district: 'Sepahijala',
    cityOrLocation: 'Rudrasagar Lake, Melaghar',
    category: 'Palaces & Royal Residences',
    constructionPeriod: '1930–1938 CE',
    sortYear: 1938,
    dynastyOrCulture: 'Manikya Dynasty of Tripura',
    protectionStatus: 'State Protected Monument',
    shortDescription: 'Elegant white-and-terracotta lake palace built on an island inside Rudrasagar Lake as the royal summer retreat of Tripura.',
    commissionedByAndPatron: 'Commissioned by Maharaja Bir Bikram Kishore Manikya.',
    historyAndPurpose: 'Summer royal residence featuring divided eastern and western wings, manicured courtyard gardens, and boat-only lake access.',
    architectureAndMaterials: 'Hybrid Indo-Saracenic and regional brick-and-plaster palace architecture crowned by domes and pavilions.',
    tags: ['Lake Palace', 'Indo-Saracenic', 'Tripura'],
  }),
  buildSeedRecord({
    id: 'kedarnath-temple',
    name: 'Kedarnath Temple',
    stateOrUt: 'Uttarakhand',
    district: 'Rudraprayag',
    cityOrLocation: 'Kedarnath, Garhwal Himalayas',
    category: 'Temples & Religious Complexes',
    constructionPeriod: 'Medieval stone structure (exact construction date debated)',
    sortYear: 800,
    dynastyOrCulture: 'Himalayan Katyuri-era / Pan-Indian Shaiva Pilgrimage',
    protectionStatus: 'Protected / Heritage Site',
    shortDescription: 'High-altitude stone Shiva shrine situated at ~3,583 m elevation in the Garhwal Himalayas, revered as a Jyotirlinga and Char Dham destination.',
    commissionedByAndPatron: 'Pandava origin and Adi Shankaracharya reconstruction are sacred religious traditions rather than dated contemporary inscriptions.',
    historyAndPurpose: 'Major seasonal Himalayan pilgrimage shrine surviving extreme alpine snows and the devastating 2013 flash flood.',
    architectureAndMaterials: 'Heavy interlocking grey Himalayan stone blocks laid without mortar on an elevated ashlar platform.',
    legendNote: {
      title: 'Pandava & Bhim Shila Traditions',
      detail: 'Epic tradition associates the temple with the Pandavas seeking forgiveness after the Kurukshetra war. In the 2013 flood, a massive boulder ("Bhim Shila") lodged behind the sanctum, deflecting debris flows around the masonry.',
    },
    tags: ['Himalayan', 'Jyotirlinga', 'Pilgrimage', 'Stone'],
  }),
  buildSeedRecord({
    id: 'bishnupur-terracotta-temples',
    name: 'Bishnupur Terracotta Temples',
    stateOrUt: 'West Bengal',
    district: 'Bankura',
    cityOrLocation: 'Bishnupur',
    category: 'Temples & Religious Complexes',
    constructionPeriod: '17th–18th century CE',
    sortYear: 1643,
    dynastyOrCulture: 'Malla Dynasty (Mallabhum)',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Iconic cluster of curved-roof (bangla/chala) temples sheathed in intricate narrative terracotta relief panels depicting epics and court life.',
    commissionedByAndPatron: 'Constructed by successive Malla rulers (e.g. Bir Hambir, Raghunath Singha, Durjana Singha); individual temples carry distinct inscriptions.',
    historyAndPurpose: 'Vaishnava devotional architecture blending local Bengal thatched-hut roof profiles with brick-terracotta storytelling.',
    architectureAndMaterials: 'Brick and local laterite masonry clad in moulded, kiln-fired terracotta plaques.',
    tags: ['Terracotta', 'Bengal Architecture', 'Malla'],
  }),
  buildSeedRecord({
    id: 'martand-sun-temple',
    name: 'Martand Sun Temple',
    stateOrUt: 'Jammu and Kashmir',
    district: 'Anantnag',
    cityOrLocation: 'Mattan Plateau',
    category: 'Temples & Religious Complexes',
    constructionPeriod: '8th century CE',
    sortYear: 750,
    dynastyOrCulture: 'Karkota Dynasty',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Monumental ruined Kashmiri Surya temple commanding the Lidder Valley, famed for its trefoil arches and colonnaded rectangular courtyard.',
    commissionedByAndPatron: 'Associated with King Lalitaditya Muktapida of the Karkota dynasty (referenced in Kalhana\'s Rajatarangini).',
    historyAndPurpose: 'Dedicated to Surya (Martand), blending Kashmiri, Gandharan, and Gupta architectural idioms; later severely ruined in medieval periods.',
    architectureAndMaterials: 'Massive dressed grey limestone ashlar blocks with signature Kashmiri trefoil arches and cellular peristyle courtyard.',
    tags: ['Kashmiri', 'Sun Temple', 'Limestone', 'Ruins'],
  }),
  buildSeedRecord({
    id: 'leh-palace',
    name: 'Leh Palace',
    stateOrUt: 'Ladakh',
    district: 'Leh',
    cityOrLocation: 'Leh (Tsemo Hill)',
    category: 'Palaces & Royal Residences',
    constructionPeriod: '17th century CE (c. 1600 CE)',
    sortYear: 1600,
    dynastyOrCulture: 'Namgyal Dynasty of Ladakh',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Nine-storey former royal palace rising above Leh in battered Tibetan-Ladakhi rammed-earth and timber architecture.',
    commissionedByAndPatron: 'Built by King Sengge Namgyal.',
    historyAndPurpose: 'Served as the royal seat of Ladakh until the mid-19th century Dogra annexation, after which the royal family relocated to Stok Palace.',
    architectureAndMaterials: 'Sloping rammed earth, sun-dried mud bricks, stone masonry, and poplar-wood structural beams.',
    tags: ['Ladakh', 'Palace', 'Tibetan-Ladakhi', 'ASI'],
  }),
  buildSeedRecord({
    id: 'arikamedu-archaeological-site',
    name: 'Arikamedu Archaeological Site',
    stateOrUt: 'Puducherry',
    district: 'Puducherry',
    cityOrLocation: 'Ariyankuppam',
    category: 'Ancient Cities & Archaeological Sites',
    constructionPeriod: 'c. 2nd century BCE – 2nd century CE peak trade phase',
    sortYear: -100,
    dynastyOrCulture: 'Indo-Roman Maritime Trade Port',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Ancient coastal port town excavated for Roman amphora sherds, Arretine ware, glass beads, and dyeing vats testifying to Indian Ocean trade.',
    commissionedByAndPatron: 'Developed by local coastal communities and merchant networks; no single named royal builder.',
    historyAndPurpose: 'Active ancient manufacturing and maritime entrepôt; modern scholarship carefully distinguishes thriving local agency from older colonial exaggerations of a "Roman colony".',
    architectureAndMaterials: 'Excavated brick foundations, ring wells, bead workshops, and ceramic assemblages.',
    tags: ['Indo-Roman Trade', 'Port', 'Archaeology'],
  }),
  buildSeedRecord({
    id: 'diu-fort',
    name: 'Diu Fort',
    stateOrUt: 'Dadra and Nagar Haveli and Daman and Diu',
    district: 'Diu',
    cityOrLocation: 'Diu Island',
    category: 'Forts & Citadels',
    constructionPeriod: '1535 CE onward',
    sortYear: 1535,
    dynastyOrCulture: 'Portuguese Colonial / Gujarat Sultanate Treaty Phase',
    protectionStatus: 'ASI Centrally Protected Monument',
    shortDescription: 'Massive coastal stone fortress jutting into the Arabian Sea with double moats, bastions, lighthouse tower, and colonial cannons.',
    commissionedByAndPatron: 'Built by the Portuguese administration following a 1535 treaty with Sultan Bahadur Shah of Gujarat.',
    historyAndPurpose: 'Strategic maritime stronghold controlling Gulf of Khambhat shipping lanes until 1961.',
    architectureAndMaterials: 'Portuguese coastal military engineering executed in dressed local sandstone/limestone with deep sea-fed moats.',
    tags: ['Coastal Fort', 'Maritime', 'Portuguese Era'],
  }),
  buildSeedRecord({
    id: 'cellular-jail',
    name: 'Cellular Jail',
    alternateNames: ['Kala Pani'],
    stateOrUt: 'Andaman and Nicobar Islands',
    district: 'South Andaman',
    cityOrLocation: 'Sri Vijaya Puram (Port Blair)',
    category: 'Colonial & Historic Railway',
    constructionPeriod: '1896–1906 CE',
    sortYear: 1896,
    dynastyOrCulture: 'British Colonial Administration / Indian Freedom Movement',
    protectionStatus: 'Protected / Heritage Site',
    shortDescription: 'Radial panopticon brick colonial prison built to isolate political prisoners exiled during India\'s independence struggle.',
    commissionedByAndPatron: 'Constructed by the British colonial administration largely using convict labour.',
    historyAndPurpose: 'Infamous solitary-confinement penal institution symbolizing the hardships endured by freedom fighters. Only three of its original seven radiating wings survive today.',
    architectureAndMaterials: 'Imported fired brick radial wings designed around a central surveillance watchtower.',
    tags: ['Freedom Movement', 'Colonial History', 'Memorial'],
  }),
  buildSeedRecord({
    id: 'minicoy-lighthouse',
    name: 'Minicoy Lighthouse',
    stateOrUt: 'Lakshadweep',
    district: 'Lakshadweep',
    cityOrLocation: 'Minicoy Island',
    category: 'Colonial & Historic Railway',
    constructionPeriod: '1885 CE',
    sortYear: 1885,
    dynastyOrCulture: 'British Maritime Administration',
    protectionStatus: 'Protected / Heritage Site',
    shortDescription: 'Historic 19th-century coral-masonry navigational lighthouse guiding Indian Ocean shipping through the Nine Degree Channel.',
    commissionedByAndPatron: 'Built under British colonial maritime administration (no royal patron).',
    historyAndPurpose: 'Active maritime beacon serving the busy shipping lane between the Arabian Sea and Indian Ocean.',
    architectureAndMaterials: 'Whitewashed masonry tower rising roughly 49 m (exact current access rules require verification).',
    tags: ['Maritime', 'Lighthouse', 'Lakshadweep'],
  }),
  buildSeedRecord({
    id: 'capitol-complex-chandigarh',
    name: 'Capitol Complex',
    stateOrUt: 'Chandigarh',
    district: 'Chandigarh',
    cityOrLocation: 'Sector 1, Chandigarh',
    category: 'Modernist Civic Architecture',
    constructionPeriod: '1950s–1960s',
    sortYear: 1951,
    dynastyOrCulture: 'Post-Independence Indian Modernism',
    protectionStatus: 'UNESCO Component Property',
    unescoId: '1321',
    shortDescription: 'Monumental modernist civic ensemble designed by Le Corbusier and collaborators comprising the Secretariat, Legislative Assembly, High Court, and Open Hand.',
    commissionedByAndPatron: 'Developed by the post-independence Government of India and Punjab administration as the democratic heart of Chandigarh.',
    architectAndConstructionTeam: 'Le Corbusier with Pierre Jeanneret, Jane Drew, Maxwell Fry, and Indian project architects.',
    historyAndPurpose: 'Civic administrative centre reflecting post-independence nation-building; inscribed in 2016 as part of UNESCO\'s transnational "The Architectural Work of Le Corbusier" (#1321).',
    architectureAndMaterials: 'Brutalist modernist exposed reinforced concrete (béton brut) with dramatic brise-soleil sunshades and sculptural roof parasols.',
    sourceIds: ['unesco-1321'],
    tags: ['UNESCO', 'Modernism', 'Le Corbusier', 'Concrete'],
  }),
];
