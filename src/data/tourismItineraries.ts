import { getStateProfile, normalizeStateName } from './allStatesData.ts';

export type TourismInterest =
  | 'History'
  | 'Forts'
  | 'Temples'
  | 'Pilgrimage'
  | 'Architecture'
  | 'Museums'
  | 'Culture'
  | 'Food'
  | 'Nature'
  | 'Festivals'
  | 'Shopping';

export const TOURISM_INTEREST_OPTIONS: TourismInterest[] = [
  'History',
  'Forts',
  'Temples',
  'Pilgrimage',
  'Architecture',
  'Museums',
  'Culture',
  'Food',
  'Nature',
  'Festivals',
  'Shopping',
];

export interface ItineraryStop {
  slot: 'Morning' | 'Late Morning' | 'Lunch' | 'Afternoon' | 'Evening';
  title: string;
  duration: string;
  details: string;
  transit: string;
  tags: TourismInterest[];
  closureNote?: string;
}

export interface DayClusterTemplate {
  baseCity: string;
  theme: string;
  summary: string;
  totalHours: string;
  tags: TourismInterest[];
  stops: ItineraryStop[];
  nextLeg: string;
}

export interface StateItineraryPack {
  state: string;
  bestSeason: string;
  advisory: string;
  isDetailed: boolean;
  days: DayClusterTemplate[];
}

const DETAILED_ITINERARIES: Record<string, StateItineraryPack> = {
  Maharashtra: {
    state: 'Maharashtra',
    bestSeason: 'October to March (pleasant for fort ascents & cave complexes)',
    advisory:
      'Ajanta Caves are typically closed on Mondays; Ellora Caves on Tuesdays. Re-confirm current ASI timings and ropeway schedules before departure.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Pune',
        theme: 'Peshwa Heritage & Old City Craft Lanes',
        summary: 'A compact walking cluster in central Pune linking fortified residences, museums, and historic markets.',
        totalHours: '6–7 hrs',
        tags: ['History', 'Forts', 'Architecture', 'Museums', 'Food', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Shaniwar Wada Courtyard & Ramparts',
            duration: '2 hrs',
            details: 'Explore the surviving 18th-century stone plinths, Delhi Darwaza spiked gates, and lotus fountain traces.',
            transit: '10 min walk / auto to Raja Dinkar Kelkar Museum',
            tags: ['History', 'Forts', 'Architecture'],
            closureNote: 'Typically open daily from morning until early evening.',
          },
          {
            slot: 'Late Morning',
            title: 'Raja Dinkar Kelkar Museum',
            duration: '1.5 hrs',
            details: 'Inspect curated collections of Maratha woodwork, bronze lamps, musical instruments, and textiles.',
            transit: '10 min walk to Sadashiv Peth dining lanes',
            tags: ['Museums', 'Culture', 'Architecture'],
          },
          {
            slot: 'Lunch',
            title: 'Traditional Puneri Thali / Misal Pav',
            duration: '1 hr',
            details: 'Sample local Maharashtrian vegetarian fare or spiced misal pav in the old city quarter.',
            transit: '15 min auto to Tulsi Baug & Kasba Peth',
            tags: ['Food', 'Culture'],
          },
          {
            slot: 'Afternoon',
            title: 'Kasba Ganpati & Tulsi Baug Heritage Precinct',
            duration: '1.5 hrs',
            details: 'Historic shrine precinct flanked by traditional copperware, brass, and textile shops.',
            transit: '15 min cab to Aga Khan Palace or Parvati Hill',
            tags: ['Temples', 'Pilgrimage', 'Shopping'],
          },
          {
            slot: 'Evening',
            title: 'Parvati Hill Sunset Overlook & Temple Complex',
            duration: '1.5 hrs',
            details: 'Stone-stepped ascent offering views across Pune basin and Peshwa-era shrines.',
            transit: 'Return to Pune base hotel',
            tags: ['Temples', 'Nature', 'History'],
          },
        ],
        nextLeg: 'Overnight or early morning road drive (~4 hrs) toward Raigad foothills in the Konkan/Sahyadris.',
      },
      {
        baseCity: 'Raigad (Mahad)',
        theme: 'Maratha Capital Citadel in the Sahyadris',
        summary: 'Focused single-mountain heritage day without rushing to distant cities.',
        totalHours: '6–7 hrs',
        tags: ['Forts', 'History', 'Nature', 'Architecture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Raigad Ropeway or Historic Step Ascent',
            duration: '1.5 hrs',
            details: 'Reach the plateau early to beat mid-day sun and mist across the Sahyadri ridges.',
            transit: 'On foot inside the upper fort plateau',
            tags: ['Forts', 'Nature'],
          },
          {
            slot: 'Late Morning',
            title: 'Raj Sabha (Coronation Court) & Nagarkhana',
            duration: '2 hrs',
            details: 'Examine the acoustic gateway aligned with Chhatrapati Shivaji Maharaj’s throne plinth and royal chambers.',
            transit: '15 min walk along plateau ridge',
            tags: ['History', 'Forts', 'Architecture'],
          },
          {
            slot: 'Lunch',
            title: 'Konkani-Sahyadri Village Lunch (Pithla Bhakri)',
            duration: '1 hr',
            details: 'Simple local millet flatbread, spiced gram flour curry, and garlic chutney near the fort base.',
            transit: '10 min walk to Jagdishwar Mandir trail',
            tags: ['Food', 'Culture'],
          },
          {
            slot: 'Afternoon',
            title: 'Jagdishwar Temple, Takmak Tok & Ganga Sagar Tank',
            duration: '1.5 hrs',
            details: 'Inspect historic rainwater cisterns, cliffside watchpoint, and hilltop shrine.',
            transit: 'Descend via ropeway before dusk',
            tags: ['Temples', 'Forts', 'Nature'],
          },
          {
            slot: 'Evening',
            title: 'Foothill Rest & Transit Prep',
            duration: '1 hr',
            details: 'Unwind near Mahad before onward highway/rail transfer toward Chhatrapati Sambhajinagar.',
            transit: 'Overnight transit or stay at Mahad/Pune',
            tags: ['Nature', 'Culture'],
          },
        ],
        nextLeg: 'Travel to Chhatrapati Sambhajinagar (Aurangabad) as your base for Ellora and Ajanta.',
      },
      {
        baseCity: 'Chhatrapati Sambhajinagar',
        theme: 'Ellora Monolith & Daulatabad Fort Cluster',
        summary: 'Short 15–30 km western corridor pairing a hill fortress with rock-cut sanctuaries.',
        totalHours: '7–8 hrs',
        tags: ['Architecture', 'Temples', 'History', 'Forts', 'Pilgrimage'],
        stops: [
          {
            slot: 'Morning',
            title: 'Ellora Caves — Kailasa Temple (Cave 16)',
            duration: '2.5 hrs',
            details: 'Start early at the Rashtrakuta monolithic basalt temple before crowds peak.',
            transit: 'Short walk between cave groups',
            tags: ['Architecture', 'Temples', 'History'],
            closureNote: 'Closed Tuesdays (verify official ASI schedule).',
          },
          {
            slot: 'Late Morning',
            title: 'Buddhist & Jain Cave Groups (Caves 1–12, 30–34)',
            duration: '1.5 hrs',
            details: 'Compare Vishvakarma chaitya hall acoustics with intricate Jain Indra Sabha carvings.',
            transit: '15 min road transfer toward Khuldabad / Verul',
            tags: ['Pilgrimage', 'Architecture', 'Culture'],
          },
          {
            slot: 'Lunch',
            title: 'Marathwada Regional Lunch near Verul',
            duration: '1 hr',
            details: 'Try regional sorghum bhakri, brinjal masala, or Mughlai-Deccan dishes.',
            transit: '20 min drive east to Daulatabad',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Daulatabad (Devagiri) Fort',
            duration: '2 hrs',
            details: 'Traverse the moat, Chand Minar, and concentric defensive gates carved into volcanic rock.',
            transit: '30 min return drive to city center',
            tags: ['Forts', 'History', 'Architecture'],
          },
          {
            slot: 'Evening',
            title: 'Bibi Ka Maqbara & Himroo Weaving Quarter',
            duration: '1.5 hrs',
            details: 'View the 17th-century Mughal mausoleum in soft light and browse local handloom clusters.',
            transit: 'Return to hotel in Chhatrapati Sambhajinagar',
            tags: ['Architecture', 'Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Next morning drive ~2 hrs north along the Sahyadri pass to Ajanta Caves.',
      },
      {
        baseCity: 'Ajanta Corridor',
        theme: 'Ajanta Rock-Cut Murals & Gorge Viewpoint',
        summary: 'Dedicated full day for the horseshoe gorge Buddhist caves and interpretation center.',
        totalHours: '6–7 hrs',
        tags: ['History', 'Architecture', 'Museums', 'Pilgrimage', 'Nature'],
        stops: [
          {
            slot: 'Morning',
            title: 'Ajanta Caves Interpretation Center & Shuttle',
            duration: '1 hr',
            details: 'Review conservation context before taking the eco-shuttle to the Waghora gorge.',
            transit: '15 min eco-shuttle to cave base',
            tags: ['Museums', 'History'],
            closureNote: 'Closed Mondays (verify official ASI schedule).',
          },
          {
            slot: 'Late Morning',
            title: 'Painted Viharas (Caves 1, 2, 16 & 17)',
            duration: '2 hrs',
            details: 'View Bodhisattva Padmapani, Jataka narrative murals, and carved colonnades under low conservation lighting.',
            transit: 'Walk along connected rock-cut ledge',
            tags: ['Architecture', 'Pilgrimage', 'Culture'],
          },
          {
            slot: 'Lunch',
            title: 'Midday Rest at Fardapur Resort / Base Cafeteria',
            duration: '1 hr',
            details: 'Simple regional meal and hydration break before the viewpoint walk.',
            transit: '20 min drive to Ajanta Viewpoint ridge',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Horseshoe Gorge Panoramic Viewpoint',
            duration: '1.5 hrs',
            details: 'See all 30 cave facades curving along the forested basalt canyon.',
            transit: '2 hrs drive back to Chhatrapati Sambhajinagar',
            tags: ['Nature', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Paithani & Local Craft Showrooms (Return Hub)',
            duration: '1 hr',
            details: 'Inspect handwoven silk motifs (GI-registered Yeola/Paithani clusters) before departure.',
            transit: 'Airport / rail transfer',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Optional onward extension to Elephanta Caves & South Mumbai heritage precinct.',
      },
      {
        baseCity: 'Mumbai',
        theme: 'Elephanta Island & Kala Ghoda Precinct',
        summary: 'Coastal rock-cut Shaiva sanctuary paired with Mumbai’s walkable museum district.',
        totalHours: '7 hrs',
        tags: ['Architecture', 'Museums', 'History', 'Culture', 'Food'],
        stops: [
          {
            slot: 'Morning',
            title: 'Gateway of India & Ferry to Elephanta Caves',
            duration: '3 hrs',
            details: 'Morning ferry crossing to Gharapuri Island for the colossal Trimurti Sadashiva rock-cut relief.',
            transit: '1 hr return ferry to Apollo Bunder',
            tags: ['History', 'Architecture', 'Temples'],
            closureNote: 'Elephanta Caves typically closed on Mondays.',
          },
          {
            slot: 'Late Morning',
            title: 'Colaba Causeway Walk',
            duration: '1 hr',
            details: 'Browse historic arcades connecting the waterfront toward Fort.',
            transit: '10 min walk to Kala Ghoda',
            tags: ['Shopping', 'Culture'],
          },
          {
            slot: 'Lunch',
            title: 'Coastal Malvani or Irani Café Lunch',
            duration: '1 hr',
            details: 'Classic South Mumbai culinary heritage near Fort and Kala Ghoda.',
            transit: '5 min walk to CSMVS',
            tags: ['Food', 'Culture'],
          },
          {
            slot: 'Afternoon',
            title: 'Chhatrapati Shivaji Maharaj Vastu Sangrahalaya',
            duration: '2 hrs',
            details: 'Explore Indus Valley artifacts, miniature paintings, and Deccan sculpture galleries.',
            transit: '10 min walk to CSMT',
            tags: ['Museums', 'History', 'Architecture'],
          },
          {
            slot: 'Evening',
            title: 'CSMT & Victorian Gothic Promenade',
            duration: '1 hr',
            details: 'Admire illuminated stone tracery and Indo-Saracenic domes at dusk.',
            transit: 'Departure / city stay',
            tags: ['Architecture', 'History'],
          },
        ],
        nextLeg: 'Well-connected by rail and air for onward journeys across India.',
      },
    ],
  },
  Rajasthan: {
    state: 'Rajasthan',
    bestSeason: 'October to March (avoid peak April–June desert heat)',
    advisory:
      'Most Jaipur/Jodhpur forts operate daily from morning through late afternoon; verify Sound & Light show timings seasonally.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Jaipur (Walled City)',
        theme: 'Astronomical Heritage & Pink City Bazaars',
        summary: 'Tightly clustered walled-city loop walkable with brief auto hops.',
        totalHours: '7 hrs',
        tags: ['History', 'Architecture', 'Museums', 'Shopping', 'Food'],
        stops: [
          {
            slot: 'Morning',
            title: 'Hawa Mahal & Sireh Deori Bazaar',
            duration: '1 hr',
            details: 'See morning sun illuminate the 953 sandstone latticework windows (jharokhas).',
            transit: '10 min walk to Jantar Mantar',
            tags: ['Architecture', 'History'],
          },
          {
            slot: 'Late Morning',
            title: 'Jantar Mantar Observatory & City Palace',
            duration: '2.5 hrs',
            details: 'Examine Sawai Jai Singh II’s stone astronomical instruments and palace courtyard museums.',
            transit: '15 min walk / e-rickshaw to Bapu/Johari Bazaar',
            tags: ['Architecture', 'Museums', 'History'],
          },
          {
            slot: 'Lunch',
            title: 'Rajasthani Dal Baati Churma / Kachori',
            duration: '1 hr',
            details: 'Classic local lunch in the historic walled market quarter.',
            transit: '20 min cab to Albert Hall Museum',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Albert Hall Museum & Ram Niwas Garden',
            duration: '1.5 hrs',
            details: 'Indo-Saracenic museum displaying blue pottery, brassware, carpets, and miniature paintings.',
            transit: '15 min cab back to Johari Bazaar',
            tags: ['Museums', 'Culture'],
          },
          {
            slot: 'Evening',
            title: 'Blue Pottery & Bandhani Craft Markets',
            duration: '1.5 hrs',
            details: 'Explore Jaipur’s historic jewelry, textile block-print, and ceramic lanes.',
            transit: 'Return to Jaipur hotel',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Stay in Jaipur for the northern Amer ridge forts the next morning.',
      },
      {
        baseCity: 'Jaipur (Amer Ridge)',
        theme: 'Hill Fortresses & Stepwell Engineering',
        summary: 'Northern hill-fort cluster covering Amer, Panna Meena ka Kund, and Nahargarh.',
        totalHours: '7 hrs',
        tags: ['Forts', 'Architecture', 'History', 'Nature', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Amer (Amber) Fort & Sheesh Mahal',
            duration: '2.5 hrs',
            details: 'Explore Rajput-Mughal courtyard transitions, Ganesh Pol frescoes, and mirror mosaics.',
            transit: '10 min drive/walk to stepwell',
            tags: ['Forts', 'Architecture', 'History'],
          },
          {
            slot: 'Late Morning',
            title: 'Panna Meena ka Kund Stepwell & Anokhi Museum',
            duration: '1.5 hrs',
            details: 'Observe symmetrical stepped water geometry and traditional hand-block printing exhibits.',
            transit: '15 min drive up Jaigarh ridge',
            tags: ['Architecture', 'Museums', 'Culture'],
          },
          {
            slot: 'Lunch',
            title: 'Amer Courtyard Regional Meal',
            duration: '1 hr',
            details: 'Light vegetarian Rajasthani meal near the foot of Maota Lake.',
            transit: '20 min drive to Jaigarh Fort',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Jaigarh Fort Ramparts & Foundry',
            duration: '1.5 hrs',
            details: 'Walk the massive sandstone defense walls linking Amer and Jaigarh ridge.',
            transit: '25 min drive along ridge to Nahargarh',
            tags: ['Forts', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Nahargarh Fort Sunset Over Jaipur',
            duration: '1.5 hrs',
            details: 'Panoramic view of the Pink City grid as lanterns light up.',
            transit: '40 min return to Jaipur hotel',
            tags: ['Forts', 'Nature'],
          },
        ],
        nextLeg: 'Morning express train (~5 hrs) or highway drive west to Jodhpur.',
      },
      {
        baseCity: 'Jodhpur',
        theme: 'Mehrangarh Citadel & Blue City Lanes',
        summary: 'Single-city Jodhpur day centering on the volcanic rock citadel and stepwells.',
        totalHours: '7 hrs',
        tags: ['Forts', 'History', 'Architecture', 'Culture', 'Food'],
        stops: [
          {
            slot: 'Morning',
            title: 'Mehrangarh Fort & Museum Galleries',
            duration: '3 hrs',
            details: 'Carved sandstone palaces, armor collections, palanquins, and rampart artillery overlooks.',
            transit: '10 min drive down to Jaswant Thada',
            tags: ['Forts', 'Museums', 'History'],
          },
          {
            slot: 'Late Morning',
            title: 'Jaswant Thada Marble Cenotaph',
            duration: '1 hr',
            details: 'Delicate carved Makrana marble memorial overlooking the lake and fort.',
            transit: '15 min walk into Brahmapuri Blue City',
            tags: ['Architecture', 'History'],
          },
          {
            slot: 'Lunch',
            title: 'Old City Spice & Marwari Meal near Clock Tower',
            duration: '1 hr',
            details: 'Try regional kerb-side mirchi vada, lassi, or traditional thali.',
            transit: '5 min walk to Toorji Ka Jhalra',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Toorji Ka Jhalra Stepwell & Sardar Market',
            duration: '1.5 hrs',
            details: 'Restored 18th-century red sandstone stepwell surrounded by textile and spice stalls.',
            transit: '15 min walk / auto to Rao Jodha Park',
            tags: ['Architecture', 'Shopping', 'Culture'],
          },
          {
            slot: 'Evening',
            title: 'Rao Jodha Desert Rock Park Walk',
            duration: '1.5 hrs',
            details: 'Guided native desert flora trail beneath the towering fort cliff.',
            transit: 'Return to Jodhpur hotel',
            tags: ['Nature', 'Forts'],
          },
        ],
        nextLeg: 'Continue southwest to Udaipur (~4.5 hrs) or Jaisalmer (~5 hrs).',
      },
      {
        baseCity: 'Udaipur',
        theme: 'Mewar Palaces & Lake Pichola Heritage',
        summary: 'Lakefront architectural circuit linking palaces, temples, and miniature art.',
        totalHours: '6–7 hrs',
        tags: ['Architecture', 'Temples', 'History', 'Museums', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'City Palace Museum Complex',
            duration: '2.5 hrs',
            details: 'Granite-and-marble courtyards displaying Mewar royal chronicles and mirrored chambers.',
            transit: '5 min walk to Jagdish Temple',
            tags: ['Museums', 'Architecture', 'History'],
          },
          {
            slot: 'Late Morning',
            title: 'Jagdish Temple',
            duration: '1 hr',
            details: '17th-century Indo-Aryan carved sandstone temple rising above the old bazaar steps.',
            transit: '10 min walk to Gangaur Ghat',
            tags: ['Temples', 'Pilgrimage', 'Architecture'],
          },
          {
            slot: 'Lunch',
            title: 'Lakeside Mewari Lunch',
            duration: '1 hr',
            details: 'Seasonal vegetarian plates with views over Lake Pichola.',
            transit: '5 min walk to Bagore Ki Haveli',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Bagore Ki Haveli Museum',
            duration: '1.5 hrs',
            details: 'Restored haveli showcasing Mewar turbans, puppets, and historic glasswork.',
            transit: 'Short walk to jetty',
            tags: ['Museums', 'Culture', 'Festivals'],
          },
          {
            slot: 'Evening',
            title: 'Lake Pichola Boat Ride & Folk Dance Performance',
            duration: '2 hrs',
            details: 'Optional evening folk dance and puppet show at Bagore Ki Haveli.',
            transit: 'Return to Udaipur stay',
            tags: ['Culture', 'Nature', 'Festivals'],
          },
        ],
        nextLeg: 'Optional day trip to Kumbhalgarh Fort and Ranakpur Jain Temple.',
      },
    ],
  },
  Kerala: {
    state: 'Kerala',
    bestSeason: 'September to March (post-monsoon greenery & temple festival season)',
    advisory:
      'Many historic Kerala temples observe traditional dress codes and split morning/evening darshan hours. Confirm festival dates locally.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Kochi (Fort Kochi)',
        theme: 'Spice Port Architecture & Maritime Heritage',
        summary: 'Walkable historic waterfront mixing Dutch, Portuguese, Jewish, and Kerala traditions.',
        totalHours: '6–7 hrs',
        tags: ['History', 'Architecture', 'Museums', 'Culture', 'Food', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Chinese Fishing Nets & Fort Kochi Beach Walk',
            duration: '1.5 hrs',
            details: 'Watch cantilevered wooden fishing nets along the harbor channel.',
            transit: '10 min walk to St. Francis Church',
            tags: ['History', 'Culture', 'Nature'],
          },
          {
            slot: 'Late Morning',
            title: 'St. Francis Church & Santa Cruz Basilica',
            duration: '1 hr',
            details: 'Inspect historic coastal timber ceilings and colonial maritime memorials.',
            transit: '15 min auto to Mattancherry',
            tags: ['History', 'Architecture'],
          },
          {
            slot: 'Lunch',
            title: 'Malabar Coastal Lunch (Appam & Stew)',
            duration: '1 hr',
            details: 'Local coconut-based coastal cuisine near Princess Street or Mattancherry.',
            transit: '5 min walk to Dutch Palace',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Mattancherry (Dutch) Palace & Jew Town',
            duration: '2 hrs',
            details: 'View Ramayana murals inside the palace and walk spice-trade antique lanes.',
            transit: 'Return to Fort Kochi',
            tags: ['Museums', 'Architecture', 'Shopping'],
            closureNote: 'Mattancherry Palace typically closed on Fridays.',
          },
          {
            slot: 'Evening',
            title: 'Kathakali Classical Theatre & Kalaripayattu Demo',
            duration: '2 hrs',
            details: 'Observe traditional makeup preparation followed by live classical performance.',
            transit: 'Return to Kochi stay',
            tags: ['Culture', 'Festivals'],
          },
        ],
        nextLeg: 'Morning drive south (~1.5 hrs) to Alappuzha backwaters or north to Thrissur.',
      },
      {
        baseCity: 'Alappuzha / Kumarakom',
        theme: 'Backwater Ecosystem & Coir Craft Villages',
        summary: 'Slow-paced waterway heritage day exploring historic canoe canals and village crafts.',
        totalHours: '6 hrs',
        tags: ['Nature', 'Culture', 'Food', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Kettuvallam / Country Boat Backwater Cruise',
            duration: '3 hrs',
            details: 'Navigate narrow coconut-lined canals observing coir-spinning and paddy-dike farming.',
            transit: 'Disembark at local village jetty',
            tags: ['Nature', 'Culture'],
          },
          {
            slot: 'Late Morning',
            title: 'Coir & Handloom Village Cooperative',
            duration: '1 hr',
            details: 'See husk retting, fiber twisting, and mat weaving.',
            transit: 'Short road transfer to town center',
            tags: ['Shopping', 'Culture'],
          },
          {
            slot: 'Lunch',
            title: 'Traditional Banana-Leaf Kerala Sadya',
            duration: '1 hr',
            details: 'Seasonal vegetarian feast of rice, sambar, avial, thoran, and payasam.',
            transit: '15 min transfer to lighthouse/beach',
            tags: ['Food', 'Culture'],
          },
          {
            slot: 'Afternoon',
            title: 'Alappuzha Historic Lighthouse & Canal Bridges',
            duration: '1.5 hrs',
            details: '19th-century port beacon overlooking the Arabian Sea and merchant warehouses.',
            transit: 'Short walk to sunset shore',
            tags: ['History', 'Architecture'],
          },
          {
            slot: 'Evening',
            title: 'Backwater Sunset Promenade',
            duration: '1 hr',
            details: 'Quiet coastal evening before onward travel to Thiruvananthapuram.',
            transit: 'Stay in Alappuzha',
            tags: ['Nature'],
          },
        ],
        nextLeg: 'Train or drive south (~3.5 hrs) to Thiruvananthapuram.',
      },
      {
        baseCity: 'Thiruvananthapuram',
        theme: 'Travancore Temples & Wooden Palace Craft',
        summary: 'Architectural focus on Kerala timber joinery, bronze collections, and temple traditions.',
        totalHours: '6–7 hrs',
        tags: ['Temples', 'Pilgrimage', 'Museums', 'Architecture', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Sree Padmanabhaswamy Temple (Outer/Darshan)',
            duration: '1.5 hrs',
            details: 'Observe traditional Travancore-Dravidian gopuram and follow prescribed temple attire.',
            transit: '10 min walk to Kuthira Malika',
            tags: ['Temples', 'Pilgrimage', 'Architecture'],
          },
          {
            slot: 'Late Morning',
            title: 'Kuthira Malika (Puthen Malika) Palace Museum',
            duration: '1.5 hrs',
            details: 'Carved rosewood horse brackets and traditional Kerala sloped tiled roof carpentry.',
            transit: '15 min drive to Museum complex',
            tags: ['Museums', 'Architecture', 'History'],
            closureNote: 'Typically closed on Mondays.',
          },
          {
            slot: 'Lunch',
            title: 'Central Travancore Traditional Lunch',
            duration: '1 hr',
            details: 'Sample Kerala matta rice meals or coastal delicacies.',
            transit: '5 min walk inside Museum grounds',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Napier Museum & Sri Chitra Art Gallery',
            duration: '2 hrs',
            details: 'Indo-Saracenic architecture housing Chola bronzes and Raja Ravi Varma paintings.',
            transit: '15 min drive to handloom emporium',
            tags: ['Museums', 'Culture', 'Architecture'],
          },
          {
            slot: 'Evening',
            title: 'Kasavu Handloom & Handicrafts Cooperative',
            duration: '1 hr',
            details: 'Browse unbleached cotton and gold-bordered Kasavu weaves.',
            transit: 'Airport / rail transfer',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Optional extension south to Padmanabhapuram Palace (Tamil Nadu border).',
      },
    ],
  },
  'Tamil Nadu': {
    state: 'Tamil Nadu',
    bestSeason: 'November to February (cooler weather for temple courtyards)',
    advisory: 'Check daily temple opening breaks (commonly closed midday between ~12:30 PM and 4:00 PM). Dress modestly.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Chennai & Mamallapuram',
        theme: 'Pallava Coastal Monoliths & Bronze Heritage',
        summary: 'Southward coastal corridor from Chennai museum bronzes to Pallava rock-cut shore shrines.',
        totalHours: '7 hrs',
        tags: ['Temples', 'Architecture', 'History', 'Museums'],
        stops: [
          {
            slot: 'Morning',
            title: 'Government Museum Bronze Gallery, Chennai',
            duration: '1.5 hrs',
            details: 'Study authentic Chola-era lost-wax bronze iconography before visiting living temples.',
            transit: '1.5 hr ECR coastal drive to Mamallapuram',
            tags: ['Museums', 'History', 'Culture'],
            closureNote: 'Typically closed on Fridays.',
          },
          {
            slot: 'Late Morning',
            title: 'Descent of the Ganges Bas-Relief & Cave Temples',
            duration: '1.5 hrs',
            details: 'Examine 7th-century open-air granite relief sculptures and mandapa columns.',
            transit: '10 min drive/auto to Five Rathas',
            tags: ['Architecture', 'History', 'Temples'],
          },
          {
            slot: 'Lunch',
            title: 'Coastal Tamil Banana-Leaf Meal',
            duration: '1 hr',
            details: 'Sambar, rasam, kootu, and regional spice preparations in Mamallapuram.',
            transit: '10 min auto to Shore Temple',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Pancha Rathas (Five Monolithic Chariots)',
            duration: '1.5 hrs',
            details: 'Compare prototype Dravidian vimana roofs carved directly out of granite boulders.',
            transit: '10 min drive to Shore Temple',
            tags: ['Architecture', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Shore Temple at Sunset',
            duration: '1 hr',
            details: 'Early structural granite temple overlooking the Bay of Bengal.',
            transit: 'Overnight in Mamallapuram / Pondicherry route',
            tags: ['Temples', 'Architecture', 'Nature'],
          },
        ],
        nextLeg: 'Morning highway or rail transfer inland to Thanjavur (Kaveri Delta).',
      },
      {
        baseCity: 'Thanjavur',
        theme: 'Great Living Chola Temple & Royal Library',
        summary: 'Concentrated Kaveri-delta heritage hub centered on the Brihadisvara complex.',
        totalHours: '6–7 hrs',
        tags: ['Temples', 'Pilgrimage', 'Architecture', 'Museums', 'History', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Brihadisvara (Big) Temple Complex',
            duration: '2.5 hrs',
            details: 'Walk the cloistered granite courtyard surrounding Rajaraja I’s 11th-century vimana.',
            transit: '10 min auto to Thanjavur Palace',
            tags: ['Temples', 'Pilgrimage', 'Architecture', 'History'],
          },
          {
            slot: 'Late Morning',
            title: 'Thanjavur Maratha Palace & Art Gallery',
            duration: '1.5 hrs',
            details: 'Browse Chola bronze statues, stone sculptures, and historic Durbar Hall murals.',
            transit: 'Walk inside palace grounds',
            tags: ['Museums', 'History', 'Culture'],
          },
          {
            slot: 'Lunch',
            title: 'Kaveri Delta Vegetarian Lunch',
            duration: '1 hr',
            details: 'Traditional Tamil thali with filter coffee.',
            transit: '5 min walk to Saraswathi Mahal Library',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Saraswathi Mahal Library (Visitor Section)',
            duration: '1 hr',
            details: 'Historic palm-leaf manuscript archive dating back to the Nayaka and Maratha eras.',
            transit: '15 min auto to local craft guild',
            tags: ['Museums', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Tanjore Art & Swamimalai Bronze Craft Showrooms',
            duration: '1.5 hrs',
            details: 'See gold-foil painting panels and lost-wax alloy icons (GI craft traditions).',
            transit: 'Return to Thanjavur stay',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Train or drive southwest (~3 hrs) to Madurai.',
      },
      {
        baseCity: 'Madurai',
        theme: 'Meenakshi Amman Precinct & Nayaka Architecture',
        summary: 'Vibrant living temple city blending classical Dravidian gateways and markets.',
        totalHours: '6–7 hrs',
        tags: ['Temples', 'Pilgrimage', 'Architecture', 'Culture', 'Food', 'Festivals'],
        stops: [
          {
            slot: 'Morning',
            title: 'Meenakshi Amman Temple Complex',
            duration: '2.5 hrs',
            details: 'Explore towering polychrome gopurams, sculptured halls, and the Golden Lotus Tank.',
            transit: '10 min auto to Thirumalai Nayakkar Mahal',
            tags: ['Temples', 'Pilgrimage', 'Architecture'],
          },
          {
            slot: 'Late Morning',
            title: 'Thirumalai Nayakkar Palace',
            duration: '1 hr',
            details: '17th-century Indo-Saracenic stucco colonnades and royal courtyard.',
            transit: '15 min auto to Gandhi Museum',
            tags: ['Architecture', 'History'],
          },
          {
            slot: 'Lunch',
            title: 'Madurai Regional Lunch & Jigarthanda',
            duration: '1 hr',
            details: 'Sample classic Madurai vegetarian or Chettinad spice fare and chilled Jigarthanda.',
            transit: '10 min drive to museum',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Gandhi Memorial Museum',
            duration: '1.5 hrs',
            details: 'Housed in the historic Tamukkam Palace overlooking the Vaigai River.',
            transit: '15 min auto back to temple precinct',
            tags: ['Museums', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Temple Bazaar & Evening Aarti Ceremony',
            duration: '1.5 hrs',
            details: 'Experience the vibrant evening market lanes around the temple prakara walls.',
            transit: 'Return to Madurai stay',
            tags: ['Culture', 'Festivals', 'Shopping'],
          },
        ],
        nextLeg: 'Connect onward by air/rail via Madurai or Trichy.',
      },
    ],
  },
  'Uttar Pradesh': {
    state: 'Uttar Pradesh',
    bestSeason: 'October to March (clear sunrise light; avoid peak May–June heat)',
    advisory: 'Taj Mahal is closed every Friday for general viewing. Confirm ASI online ticketing before visiting Agra.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Agra',
        theme: 'Mughal Marble & Sandstone Masterpieces',
        summary: 'Tightly grouped Yamuna riverfront heritage loop in Agra.',
        totalHours: '7–8 hrs',
        tags: ['Architecture', 'History', 'Museums', 'Shopping', 'Food'],
        stops: [
          {
            slot: 'Morning',
            title: 'Taj Mahal (Sunrise Entry)',
            duration: '2.5 hrs',
            details: 'Enter early to observe pietra dura inlay craftsmanship and charbagh axial symmetry.',
            transit: '15 min e-rickshaw / cab to Agra Fort',
            tags: ['Architecture', 'History'],
            closureNote: 'Closed every Friday (re-confirm ASI ticket slots).',
          },
          {
            slot: 'Late Morning',
            title: 'Agra Fort (Red Fort)',
            duration: '2 hrs',
            details: 'Walk the Diwan-i-Am, Jahangiri Mahal, and Musamman Burj riverfront terrace.',
            transit: '15 min drive across Yamuna bridge',
            tags: ['Forts', 'History', 'Architecture'],
          },
          {
            slot: 'Lunch',
            title: 'Agra Old City / Mughlai & Vegetarian Meal',
            duration: '1 hr',
            details: 'Traditional North Indian meal and famous petha sweet tasting.',
            transit: '10 min drive to Itmad-ud-Daulah',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Tomb of Itmad-ud-Daulah (Baby Taj)',
            duration: '1 hr',
            details: 'Early marble mausoleum precursor showcasing delicate geometric latticework.',
            transit: '10 min drive to Mehtab Bagh',
            tags: ['Architecture', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Mehtab Bagh Riverfront Sunset',
            duration: '1 hr',
            details: 'Quiet garden directly across the Yamuna framing the north facade of the Taj Mahal.',
            transit: 'Return to Agra hotel',
            tags: ['Nature', 'Architecture'],
          },
        ],
        nextLeg: 'Morning excursion to Fatehpur Sikri (~1 hr west) or rail journey east to Varanasi.',
      },
      {
        baseCity: 'Fatehpur Sikri & Mathura',
        theme: 'Akbar’s Imperial City & Braj Culture',
        summary: 'Western Agra/Braj heritage circuit exploring red sandstone courts and sacred ghats.',
        totalHours: '7 hrs',
        tags: ['History', 'Architecture', 'Pilgrimage', 'Temples', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Fatehpur Sikri Royal Complex & Buland Darwaza',
            duration: '2.5 hrs',
            details: 'Explore Panch Mahal, Diwan-i-Khas carved pillar, and Jama Masjid courtyard.',
            transit: '1.5 hr drive north to Mathura',
            tags: ['Architecture', 'History', 'Forts'],
          },
          {
            slot: 'Lunch',
            title: 'Braj Vegetarian Meal & Lassi',
            duration: '1 hr',
            details: 'Traditional sattvic thali in Mathura.',
            transit: '10 min auto to Mathura Museum',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Government Museum Mathura',
            duration: '1.5 hrs',
            details: 'See famed Kushana and Gupta red-sandstone sculptures.',
            transit: '15 min drive to Vishram Ghat',
            tags: ['Museums', 'History'],
            closureNote: 'Typically closed on Mondays.',
          },
          {
            slot: 'Evening',
            title: 'Vishram Ghat & Yamuna Aarti',
            duration: '1.5 hrs',
            details: 'Historic bathing ghats illuminated with earthen lamps at dusk.',
            transit: 'Return to rail station / hotel',
            tags: ['Pilgrimage', 'Temples', 'Culture'],
          },
        ],
        nextLeg: 'Overnight train or flight to Varanasi.',
      },
      {
        baseCity: 'Varanasi & Sarnath',
        theme: 'Ganga Ghats, Classical Banarasi Craft & Buddhist Heritage',
        summary: 'Two tightly connected sacred zones: northern Sarnath deer park and riverfront ghats.',
        totalHours: '7–8 hrs',
        tags: ['Pilgrimage', 'Temples', 'History', 'Museums', 'Culture', 'Shopping', 'Food'],
        stops: [
          {
            slot: 'Morning',
            title: 'Dawn Boat Ride Along the River Ghats',
            duration: '1.5 hrs',
            details: 'Float past Dashashwamedh, Assi, and Manikarnika witnessing morning rituals.',
            transit: 'Walk through historic lanes',
            tags: ['Pilgrimage', 'Culture', 'Nature'],
          },
          {
            slot: 'Late Morning',
            title: 'Kashi Vishwanath Corridor & Old City Walk',
            duration: '1.5 hrs',
            details: 'Visit the revitalized temple precinct and historic Banarasi silk weaving alleys.',
            transit: '30 min drive north to Sarnath',
            tags: ['Temples', 'Pilgrimage', 'Shopping'],
          },
          {
            slot: 'Lunch',
            title: 'Banarasi Vegetarian Meal',
            duration: '1 hr',
            details: 'Local seasonal dishes and traditional sweets en route to Sarnath.',
            transit: '5 min to Dhamek Stupa',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Sarnath: Dhamek Stupa & Archaeological Museum',
            duration: '2 hrs',
            details: 'Inspect Ashoka’s Lion Capital museum exhibit and monastic brick stupa foundations.',
            transit: '35 min drive back to Dashashwamedh',
            tags: ['History', 'Museums', 'Pilgrimage'],
            closureNote: 'Sarnath Museum typically closed on Fridays.',
          },
          {
            slot: 'Evening',
            title: 'Dashashwamedh Ghat Ganga Aarti',
            duration: '1.5 hrs',
            details: 'Synchronized brass-lamp evening ritual by the river steps.',
            transit: 'Return to Varanasi stay',
            tags: ['Pilgrimage', 'Festivals', 'Culture'],
          },
        ],
        nextLeg: 'Direct rail/air links to Prayagraj, Ayodhya, Delhi, or Kolkata.',
      },
    ],
  },
  'West Bengal': {
    state: 'West Bengal',
    bestSeason: 'October to March (ideal for Durga Puja season & winter heritage walks)',
    advisory: 'Indian Museum and Victoria Memorial are typically closed on Mondays. Verify Santiniketan campus visit permissions.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Kolkata',
        theme: 'Literary Heritage, Museums & Colonial Architecture',
        summary: 'Central and North Kolkata cluster connected by metro and historic lanes.',
        totalHours: '7 hrs',
        tags: ['Museums', 'History', 'Architecture', 'Culture', 'Food'],
        stops: [
          {
            slot: 'Morning',
            title: 'Victoria Memorial Hall & Gardens',
            duration: '2 hrs',
            details: 'Explore Makrana marble domes and Bengal historical painting galleries.',
            transit: '10 min drive/walk to Indian Museum',
            tags: ['Architecture', 'Museums', 'History'],
            closureNote: 'Closed Mondays.',
          },
          {
            slot: 'Late Morning',
            title: 'Indian Museum (Jadu Ghar)',
            duration: '2 hrs',
            details: 'India’s oldest museum featuring Bharhut stupa railings, fossils, and Gandhara art.',
            transit: '15 min metro to College Street',
            tags: ['Museums', 'History'],
            closureNote: 'Closed Mondays.',
          },
          {
            slot: 'Lunch',
            title: 'Classic Bengali Bhoj (Shukto, Dal, Mishti Doi)',
            duration: '1 hr',
            details: 'Traditional regional meal near College Street or Park Street.',
            transit: '10 min walk to Jorasanko',
            tags: ['Food', 'Culture'],
          },
          {
            slot: 'Afternoon',
            title: 'Jorasanko Thakur Bari (Tagore House)',
            duration: '1.5 hrs',
            details: 'Ancestral home of Rabindranath Tagore preserving Bengal Renaissance records.',
            transit: '15 min cab to Kumartuli',
            tags: ['Museums', 'Culture', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Kumartuli Clay Artisan Quarter & Prinsep Ghat',
            duration: '1.5 hrs',
            details: 'Watch hereditary idol sculptors and walk beside the Hooghly River at sunset.',
            transit: 'Return to Kolkata stay',
            tags: ['Culture', 'Festivals', 'Nature'],
          },
        ],
        nextLeg: 'Day trip or overnight train (~3.5 hrs) to Bishnupur terracotta temples.',
      },
      {
        baseCity: 'Bishnupur',
        theme: 'Malla Terracotta Temples & Baluchari Looms',
        summary: 'Single-town architectural walk across 17th–18th century laterite and terracotta temples.',
        totalHours: '6 hrs',
        tags: ['Temples', 'Architecture', 'History', 'Shopping', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Rasmancha & Jor Bangla Temple',
            duration: '1.5 hrs',
            details: 'Unique stepped pyramid shrine and Bengal-hut curved roof terracotta reliefs.',
            transit: '10 min walk / e-rickshaw to Shyamrai',
            tags: ['Temples', 'Architecture', 'History'],
          },
          {
            slot: 'Late Morning',
            title: 'Shyamrai (Pancharatna) & Madanmohan Temples',
            duration: '1.5 hrs',
            details: 'Fine narrative terracotta panels illustrating epic scenes and daily court life.',
            transit: '10 min auto to town market',
            tags: ['Temples', 'Architecture'],
          },
          {
            slot: 'Lunch',
            title: 'Bankura Rural Bengali Meal',
            duration: '1 hr',
            details: 'Fresh seasonal produce and simple local preparation in Bishnupur.',
            transit: '10 min walk to weaver lanes',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Baluchari Silk & Terracotta Horse Craft Clusters',
            duration: '2 hrs',
            details: 'Observe handloom jacquard weavers and nearby Panchmura clay craft heritage.',
            transit: 'Return transit to Kolkata',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Optional onward trip north to Santiniketan (Bolpur).',
      },
    ],
  },
  Gujarat: {
    state: 'Gujarat',
    bestSeason: 'October to February (ideal for Rann Utsav & dry stepwell exploration)',
    advisory: 'Verify Patan/Modhera day-trip start times early to cover both monuments in daylight.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Ahmedabad',
        theme: 'Old Pol Architecture, Stepwells & Textile Museums',
        summary: 'UNESCO-listed walled city heritage walk combined with serene riverside campuses.',
        totalHours: '7 hrs',
        tags: ['Architecture', 'History', 'Museums', 'Culture', 'Food', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Ahmedabad Heritage Pol Walk & Sidi Saiyyed Mosque',
            duration: '2 hrs',
            details: 'Navigate carved wooden residences (pols), hidden shrines, and pierced stone lattice screens.',
            transit: '25 min drive to Adalaj',
            tags: ['Architecture', 'History', 'Culture'],
          },
          {
            slot: 'Late Morning',
            title: 'Adalaj Stepwell (Rudabai Vav)',
            duration: '1 hr',
            details: 'Five-storeyed Solanki/Indo-Islamic carved subterranean water monument.',
            transit: '20 min drive back to Sabarmati',
            tags: ['Architecture', 'History'],
          },
          {
            slot: 'Lunch',
            title: 'Gujarati Vegetarian Thali',
            duration: '1 hr',
            details: 'Seasonal farsan, dal, rotli, shaak, and buttermilk.',
            transit: '10 min drive to Sabarmati Ashram',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Sabarmati Ashram & Textile Heritage Museum',
            duration: '2 hrs',
            details: 'Quiet riverside archive chronicling India’s freedom movement and khadi weaving.',
            transit: '15 min drive to Law Garden',
            tags: ['Museums', 'History', 'Culture'],
          },
          {
            slot: 'Evening',
            title: 'Law Garden Craft Market & Manek Chowk',
            duration: '1.5 hrs',
            details: 'Browse Kutchi mirror-work textiles and sample evening vegetarian street fare.',
            transit: 'Return to Ahmedabad stay',
            tags: ['Shopping', 'Food'],
          },
        ],
        nextLeg: 'Full-day northern circuit to Modhera Sun Temple and Rani ki Vav (Patan).',
      },
      {
        baseCity: 'Modhera & Patan',
        theme: 'Solanki Solar Temple & UNESCO Stepwell',
        summary: 'Northern Gujarat corridor connecting two 11th-century Chaulukya masterpieces.',
        totalHours: '7–8 hrs',
        tags: ['Architecture', 'Temples', 'History', 'Shopping', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Modhera Sun Temple & Surya Kund',
            duration: '2 hrs',
            details: 'Stepped geometric water tank framed by miniature shrines aligned to equinox sun.',
            transit: '1 hr drive north to Patan',
            tags: ['Temples', 'Architecture', 'History'],
          },
          {
            slot: 'Lunch',
            title: 'North Gujarat Regional Lunch in Patan',
            duration: '1 hr',
            details: 'Simple local vegetarian meal near the heritage quarter.',
            transit: '10 min drive to Rani ki Vav',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Rani ki Vav (Queen’s Stepwell)',
            duration: '2 hrs',
            details: 'Seven-level inverted temple stepwell carved with Vishnu Dashavatara panels.',
            transit: '10 min drive to Patan Patola Heritage',
            tags: ['Architecture', 'History', 'Temples'],
          },
          {
            slot: 'Evening',
            title: 'Patan Patola Double-Ikat Loom Heritage',
            duration: '1.5 hrs',
            details: 'Learn about tie-resist silk weaving traditions requiring months of alignment.',
            transit: '2.5 hrs return drive to Ahmedabad',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Optional onward extension to Kutch (Bhuj / Dholavira) or Gir National Park.',
      },
    ],
  },
  Karnataka: {
    state: 'Karnataka',
    bestSeason: 'October to February (ideal for granite ruins and Deccan forts)',
    advisory: 'Hampi sites span both sides of the Tungabhadra; wear sturdy walking footwear and carry sun protection.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Hampi (Sacred Centre)',
        theme: 'Vijayanagara Monoliths & Tungabhadra Riverfront',
        summary: 'Concentrated northern boulder-scape linking Virupaksha, Hemakuta, and Vittala.',
        totalHours: '7 hrs',
        tags: ['Temples', 'Architecture', 'History', 'Nature', 'Pilgrimage'],
        stops: [
          {
            slot: 'Morning',
            title: 'Virupaksha Temple & Hemakuta Hill Sunrise',
            duration: '2 hrs',
            details: 'Active living temple complex flanked by early triple-shrined granite temples.',
            transit: '15 min walk / buggy along river trail',
            tags: ['Temples', 'Pilgrimage', 'Nature'],
          },
          {
            slot: 'Late Morning',
            title: 'Vittala Temple Complex & Stone Chariot',
            duration: '2 hrs',
            details: 'Iconic carved granite chariot shrine and colonnaded musical-pillar pavilion.',
            transit: '15 min buggy/auto to bazaar area',
            tags: ['Architecture', 'History', 'Temples'],
          },
          {
            slot: 'Lunch',
            title: 'North Karnataka Jolada Rotti Meal',
            duration: '1 hr',
            details: 'Traditional sorghum flatbread served with sesame-peanut chutneys.',
            transit: '15 min drive to Royal Centre',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Lotus Mahal, Elephant Stables & Hazara Rama',
            duration: '2 hrs',
            details: 'Blend of Indo-Islamic arches and sculpted Ramayana enclosure walls.',
            transit: '10 min drive to Matanga Hill trail',
            tags: ['Architecture', 'History', 'Forts'],
          },
          {
            slot: 'Evening',
            title: 'Tungabhadra Boulder Sunset Viewpoint',
            duration: '1 hr',
            details: 'Panoramas across ruined market streets and ancient water channels.',
            transit: 'Return to Hampi / Hospet stay',
            tags: ['Nature', 'History'],
          },
        ],
        nextLeg: 'Optional 3-hour drive northwest to Badami, Aihole, and Pattadakal.',
      },
      {
        baseCity: 'Mysuru',
        theme: 'Wodeyar Palace Heritage & Silk Craft Guilds',
        summary: 'Southern royal capital paired with Hoysala stone carving excursion.',
        totalHours: '6–7 hrs',
        tags: ['Architecture', 'Museums', 'History', 'Shopping', 'Culture', 'Temples'],
        stops: [
          {
            slot: 'Morning',
            title: 'Mysore Palace (Amba Vilas)',
            duration: '2 hrs',
            details: 'Inspect carved rosewood doors, stained-glass halls, and Durbar mural panels.',
            transit: '20 min drive to Chamundi Hill',
            tags: ['Architecture', 'History', 'Museums'],
          },
          {
            slot: 'Late Morning',
            title: 'Chamundeshwari Temple Hilltop',
            duration: '1.5 hrs',
            details: 'Sweeping city views and historic Dravidian gateway above Mysuru.',
            transit: '20 min drive down to market',
            tags: ['Temples', 'Pilgrimage', 'Nature'],
          },
          {
            slot: 'Lunch',
            title: 'Mysuru South Indian Leaf Meal',
            duration: '1 hr',
            details: 'Traditional banana-leaf vegetarian meal and Mysore Pak sweet tasting.',
            transit: '10 min drive to silk factory',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'KSIC Mysore Silk Weaving Unit & Devaraja Market',
            duration: '2 hrs',
            details: 'Observe zari-border weaving looms and historic flower-and-spice market.',
            transit: 'Return to palace grounds',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Optional day trip to Srirangapatna or Somnathpur Hoysala temple.',
      },
    ],
  },
  Odisha: {
    state: 'Odisha',
    bestSeason: 'October to March (pleasant along the Golden Triangle)',
    advisory: 'Confirm non-Hindu entry guidelines for Jagannath Temple (Puri) and Lingaraja Temple (Bhubaneswar) before visiting.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Bhubaneswar',
        theme: 'Kalinga Temple Evolution & Rock-Cut Caves',
        summary: 'Compact city cluster documenting 1st c. BCE caves to 11th c. CE Kalinga shikharas.',
        totalHours: '6–7 hrs',
        tags: ['Temples', 'Architecture', 'History', 'Museums', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Udayagiri & Khandagiri Jain Rock-Cut Caves',
            duration: '2 hrs',
            details: 'Early sandstone monastic caves preserving Hathigumpha inscriptions.',
            transit: '25 min drive to Old Town',
            tags: ['History', 'Architecture', 'Pilgrimage'],
          },
          {
            slot: 'Late Morning',
            title: 'Muktesvara & Rajarani Temples',
            duration: '1.5 hrs',
            details: 'Renowned arched sandstone torana gateway and sculpted Kalinga spires.',
            transit: '10 min drive to Odisha State Museum',
            tags: ['Temples', 'Architecture'],
          },
          {
            slot: 'Lunch',
            title: 'Odia Regional Thali (Dalma & Kanika)',
            duration: '1 hr',
            details: 'Traditional mild lentil-and-vegetable curry with aromatic rice.',
            transit: '10 min drive to museum',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Odisha State Museum / Tribal Arts Museum',
            duration: '2 hrs',
            details: 'Palm-leaf pattachitra manuscripts, epigraphy, and indigenous heritage displays.',
            transit: 'Return to Bhubaneswar stay',
            tags: ['Museums', 'Culture', 'History'],
            closureNote: 'Typically closed on Mondays.',
          },
        ],
        nextLeg: 'Morning coastal drive (~1.5 hrs) to Konark Sun Temple and Puri.',
      },
      {
        baseCity: 'Konark & Puri',
        theme: 'Sun Chariot Architecture & Pattachitra Village',
        summary: 'Marine-drive triangle linking Konark, Raghurajpur artisan village, and Puri beach.',
        totalHours: '7 hrs',
        tags: ['Temples', 'Architecture', 'History', 'Culture', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Konark Sun Temple',
            duration: '2 hrs',
            details: '13th-century stone chariot featuring 24 carved sundial wheels aligned with the rising sun.',
            transit: '1 hr coastal drive to Raghurajpur',
            tags: ['Temples', 'Architecture', 'History'],
          },
          {
            slot: 'Lunch',
            title: 'Coastal Odia Meal near Puri Marine Drive',
            duration: '1 hr',
            details: 'Local vegetarian or coastal lunch before visiting the artisan village.',
            transit: '20 min drive to Raghurajpur',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Raghurajpur Heritage Crafts Village',
            duration: '2 hrs',
            details: 'Meet traditional Pattachitra cloth-painters, palm-leaf etchers, and Gotipua dancers.',
            transit: '30 min drive to Puri waterfront',
            tags: ['Shopping', 'Culture', 'Festivals'],
          },
          {
            slot: 'Evening',
            title: 'Puri Heritage Precinct & Evening Shore',
            duration: '1.5 hrs',
            details: 'View the outer temple walls, historic mathas, and Bay of Bengal shoreline.',
            transit: 'Stay in Puri or return to Bhubaneswar',
            tags: ['Pilgrimage', 'Nature'],
          },
        ],
        nextLeg: 'Direct return to Bhubaneswar airport/rail hub (~1.5 hrs).',
      },
    ],
  },
  Assam: {
    state: 'Assam',
    bestSeason: 'November to April (dry season; Kaziranga reopens post-monsoon)',
    advisory: 'Check Majuli ferry timings and Kaziranga safari zone openings seasonally before booking.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Guwahati',
        theme: 'Brahmaputra Sacred Hills & Silk Weaving',
        summary: 'Riverfront temple circuit paired with Sualkuchi’s traditional silk looms.',
        totalHours: '6–7 hrs',
        tags: ['Temples', 'Pilgrimage', 'Museums', 'Culture', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Kamakhya Temple Complex (Nilachal Hill)',
            duration: '2 hrs',
            details: 'Prominent Shakti Peetha overlooking the Brahmaputra valley.',
            transit: '30 min drive to Assam State Museum',
            tags: ['Temples', 'Pilgrimage'],
          },
          {
            slot: 'Late Morning',
            title: 'Assam State Museum',
            duration: '1.5 hrs',
            details: 'Ahom royal artifacts, copper-plate inscriptions, and terracotta sculptures.',
            transit: '10 min walk to riverfront',
            tags: ['Museums', 'History'],
            closureNote: 'Typically closed on Mondays.',
          },
          {
            slot: 'Lunch',
            title: 'Assamese Thali (Khar, Tenga & Joha Rice)',
            duration: '1 hr',
            details: 'Mild, aromatic Brahmaputra valley seasonal cuisine.',
            transit: '45 min drive to Sualkuchi',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Sualkuchi Muga & Eri Silk Weaving Village',
            duration: '2 hrs',
            details: 'Watch handlooms producing Assam’s signature golden Muga silk (GI craft).',
            transit: 'Return to Guwahati riverfront',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Drive east (~4.5 hrs) to Kaziranga or fly to Jorhat for Majuli & Sivasagar.',
      },
      {
        baseCity: 'Sivasagar',
        theme: 'Ahom Dynasty Capital & Brick Monuments',
        summary: 'Upper Assam historical heartland showcasing surviving Ahom palaces and tanks.',
        totalHours: '6 hrs',
        tags: ['History', 'Architecture', 'Forts', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Rang Ghar Pavilion & Talatal Ghar',
            duration: '2.5 hrs',
            details: 'Unique double-storeyed royal amphitheatre and multi-level brick palace.',
            transit: '15 min drive to Sivasagar Tank',
            tags: ['Architecture', 'History', 'Forts'],
          },
          {
            slot: 'Lunch',
            title: 'Upper Assam Home-Style Lunch',
            duration: '1 hr',
            details: 'Local bamboo-shoot, herbs, and rice meal near town.',
            transit: '5 min walk to Sivadol',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Sivadol, Vishnudol & Devidol on Joysagar/Sivasagar Tank',
            duration: '2 hrs',
            details: '18th-century Ahom-era shikharas reflecting across expansive engineered reservoirs.',
            transit: 'Return to Sivasagar / Jorhat stay',
            tags: ['Temples', 'Architecture', 'History'],
          },
        ],
        nextLeg: 'Short transfer to Neemati Ghat for the morning ferry to Majuli island.',
      },
    ],
  },
  'Madhya Pradesh': {
    state: 'Madhya Pradesh',
    bestSeason: 'October to March (ideal for central plateau rock sites)',
    advisory: 'Bhimbetka & Sanchi are comfortable day trips from Bhopal; confirm Khajuraho museum closure days.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Bhopal & Sanchi',
        theme: 'Ancient Buddhist Stupas & Prehistoric Rock Art',
        summary: 'Central India’s UNESCO timeline spanning Paleolithic shelters to Mauryan stone.',
        totalHours: '7 hrs',
        tags: ['History', 'Architecture', 'Museums', 'Pilgrimage', 'Nature'],
        stops: [
          {
            slot: 'Morning',
            title: 'Great Stupa at Sanchi & Archaeological Museum',
            duration: '2.5 hrs',
            details: 'Walk around Mauryan-Shunga carved torana gateways depicting Jataka tales.',
            transit: '1.5 hr drive back toward Bhopal',
            tags: ['History', 'Architecture', 'Pilgrimage'],
          },
          {
            slot: 'Lunch',
            title: 'Bhopal Lakeside Lunch',
            duration: '1 hr',
            details: 'Regional vegetarian or Bhopali meal overlooking Upper Lake.',
            transit: '15 min drive to Tribal Museum',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Madhya Pradesh Tribal Museum',
            duration: '2 hrs',
            details: 'Acclaimed contemporary curation celebrating Gond, Bhil, and Baiga living art.',
            transit: 'Short drive to Upper Lake promenade',
            tags: ['Museums', 'Culture'],
            closureNote: 'Typically closed on Mondays.',
          },
          {
            slot: 'Evening',
            title: 'Upper Lake & Gauhar Mahal Craft Emporium',
            duration: '1.5 hrs',
            details: 'Historic Begum-era courtyard displaying Chanderi and Maheshwari textiles.',
            transit: 'Return to Bhopal stay',
            tags: ['Shopping', 'Nature', 'History'],
          },
        ],
        nextLeg: 'Optional train/drive to Khajuraho & Orchha.',
      },
      {
        baseCity: 'Khajuraho',
        theme: 'Chandela Sandstone Sculpture & Temples',
        summary: 'Western and Eastern temple clusters walkable or connected by short e-rickshaw hops.',
        totalHours: '6–7 hrs',
        tags: ['Temples', 'Architecture', 'History', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Western Group of Temples (Kandariya Mahadeva)',
            duration: '2.5 hrs',
            details: 'Morning light accentuates Nagara shikharas and carved narrative sandstone friezes.',
            transit: '15 min auto to Archaeological Museum',
            tags: ['Temples', 'Architecture', 'History'],
          },
          {
            slot: 'Lunch',
            title: 'Bundelkhand Local Meal',
            duration: '1 hr',
            details: 'Simple regional meal near the main temple garden.',
            transit: '10 min auto to Eastern Group',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Eastern Jain Temple Group (Parsvanatha & Adinatha)',
            duration: '2 hrs',
            details: 'Quieter carved sanctuaries reflecting shared Chandela patronage.',
            transit: 'Return to Western Group lawn',
            tags: ['Temples', 'Pilgrimage', 'Architecture'],
          },
        ],
        nextLeg: 'Optional 3.5 hr drive west to Orchha riverfront palaces.',
      },
    ],
  },
  'Jammu and Kashmir': {
    state: 'Jammu and Kashmir',
    bestSeason: 'April to October (check winter road/snow conditions before planning)',
    advisory: 'Verify local travel advisories, seasonal garden hours, and weather forecasts before departure.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Srinagar',
        theme: 'Mughal Terraced Gardens & Wooden Shrine Craft',
        summary: 'Lakefront Srinagar loop balancing historic gardens, timber architecture, and crafts.',
        totalHours: '6–7 hrs',
        tags: ['Nature', 'Architecture', 'History', 'Shopping', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Dal Lake Shikara Ride & Floating Vegetable Market',
            duration: '2 hrs',
            details: 'Calm early morning glide across mirror-still waters framed by Zabarwan hills.',
            transit: '15 min drive to Old City',
            tags: ['Nature', 'Culture'],
          },
          {
            slot: 'Late Morning',
            title: 'Shah Hamdan (Khanqah-e-Moula) & Jama Masjid Precinct',
            duration: '1.5 hrs',
            details: 'Observe intricate deodar woodcraft, papier-mâché ceilings, and 370-pillar courtyard.',
            transit: '20 min drive along Boulevard Road',
            tags: ['Architecture', 'History', 'Pilgrimage'],
          },
          {
            slot: 'Lunch',
            title: 'Traditional Kashmiri Kahwa & Regional Meal',
            duration: '1 hr',
            details: 'Local vegetarian or Wazwan-inspired dishes with saffron almond tea.',
            transit: '15 min drive to Nishat/Shalimar',
            tags: ['Food', 'Culture'],
          },
          {
            slot: 'Afternoon',
            title: 'Nishat Bagh & Shalimar Bagh Mughal Gardens',
            duration: '2 hrs',
            details: 'Chinar-shaded terraced charbagh gardens with gravity-fed water cascades.',
            transit: '20 min drive to craft emporium',
            tags: ['Nature', 'Architecture', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Government Arts Emporium (Pashmina & Papier-Mâché)',
            duration: '1 hr',
            details: 'Inspect hand-spun weaves and carved walnut woodwork.',
            transit: 'Return to Srinagar stay',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Optional day excursion to Martand Sun Temple ruins (Anantnag) or Awantipora.',
      },
    ],
  },
  Delhi: {
    state: 'Delhi',
    bestSeason: 'October to March (ideal walking weather across heritage zones)',
    advisory: 'Red Fort, Qutb-area museums, and National Museum are typically closed on Mondays.',
    isDetailed: true,
    days: [
      {
        baseCity: 'South & Central Delhi',
        theme: 'Sultanate Towers, Mughal Gardens & National Museum',
        summary: 'Metro-friendly north-south spine tracing 800 years of capital architecture.',
        totalHours: '7 hrs',
        tags: ['Architecture', 'History', 'Museums', 'Culture'],
        stops: [
          {
            slot: 'Morning',
            title: 'Qutb Minar Complex & Mehrauli Archaeological Park',
            duration: '2 hrs',
            details: 'Inspect the 73 m sandstone tower, Quwwat-ul-Islam mosque arches, and Gupta Iron Pillar.',
            transit: '25 min metro/cab to Humayun’s Tomb',
            tags: ['Architecture', 'History'],
          },
          {
            slot: 'Late Morning',
            title: 'Humayun’s Tomb & Sunder Nursery',
            duration: '2 hrs',
            details: 'Early Mughal garden-tomb prototype paired with restored heritage pavilions.',
            transit: '15 min cab to Khan Market / Janpath',
            tags: ['Architecture', 'Nature', 'History'],
          },
          {
            slot: 'Lunch',
            title: 'Central Delhi Regional Lunch',
            duration: '1 hr',
            details: 'Break near India Gate / Janpath corridor.',
            transit: '10 min walk/auto to National Museum',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'National Museum, New Delhi',
            duration: '2 hrs',
            details: 'Harappan seals, Mauryan sculptures, Ajanta copies, and miniature painting galleries.',
            transit: '15 min cab to Dilli Haat',
            tags: ['Museums', 'History', 'Culture'],
            closureNote: 'Closed Mondays.',
          },
          {
            slot: 'Evening',
            title: 'Dilli Haat Craft Bazaar (INA)',
            duration: '1.5 hrs',
            details: 'Rotating state artisan stalls and regional food pavilions from across India.',
            transit: 'Return via Delhi Metro',
            tags: ['Shopping', 'Food', 'Culture'],
          },
        ],
        nextLeg: 'Next day explore Old Delhi (Red Fort, Jama Masjid, and Chandni Chowk).',
      },
      {
        baseCity: 'Old Delhi (Shahjahanabad)',
        theme: 'Fortified Capital & Culinary Heritage Lanes',
        summary: 'Dense walkable precinct best explored on foot and e-rickshaw.',
        totalHours: '6 hrs',
        tags: ['Forts', 'History', 'Architecture', 'Food', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Red Fort (Lal Qila) & Independence Museums',
            duration: '2 hrs',
            details: 'Walk Diwan-i-Am, Rang Mahal, and curated historical galleries inside the bastion.',
            transit: '10 min walk/rickshaw to Jama Masjid',
            tags: ['Forts', 'History', 'Museums'],
            closureNote: 'Closed Mondays.',
          },
          {
            slot: 'Late Morning',
            title: 'Jama Masjid & Dariba Kalan',
            duration: '1.5 hrs',
            details: 'Expansive sandstone courtyard overlooking historic silver and spice bazaars.',
            transit: 'Walk into Chandni Chowk',
            tags: ['Architecture', 'Culture', 'Shopping'],
          },
          {
            slot: 'Lunch',
            title: 'Chandni Chowk Culinary Walk',
            duration: '1.5 hrs',
            details: 'Classic Old Delhi vegetarian lanes, paranthas, and seasonal sweets.',
            transit: '15 min auto to Agrasen ki Baoli',
            tags: ['Food', 'Culture'],
          },
          {
            slot: 'Afternoon',
            title: 'Agrasen ki Baoli & Jantar Mantar',
            duration: '1.5 hrs',
            details: 'Historic stepped stone water well and 18th-century astronomical courtyard.',
            transit: 'Return to hotel / station',
            tags: ['Architecture', 'History'],
          },
        ],
        nextLeg: 'Hub for fast rail/air connections to Agra, Jaipur, and Amritsar.',
      },
    ],
  },
  'Andhra Pradesh': {
    state: 'Andhra Pradesh',
    bestSeason: 'November to February (mild coastal & temple travel weather)',
    advisory: 'Tirumala darshan requires advance online slot verification; check Borra Caves & Undavalli timings locally.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Amaravati / Vijayawada',
        theme: 'Buddhist Relic Heritage & Rock-Cut Sanctuaries',
        summary: 'Krishna River basin cluster uniting Amaravati history, Undavalli caves, and Kondapalli toys.',
        totalHours: '6–7 hrs',
        tags: ['History', 'Temples', 'Architecture', 'Museums', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Undavalli Rock-Cut Caves',
            duration: '1.5 hrs',
            details: 'Four-storeyed monolithic sandstone caves with reclining Vishnu sculpture.',
            transit: '40 min drive to Amaravati',
            tags: ['Architecture', 'Temples', 'History'],
          },
          {
            slot: 'Late Morning',
            title: 'Amaravati Stupa Remains & Archaeological Museum',
            duration: '2 hrs',
            details: 'Explore limestone railing sculptures and Satavahana-era Buddhist inscriptions.',
            transit: 'Return toward Vijayawada',
            tags: ['Museums', 'History', 'Pilgrimage'],
            closureNote: 'Verify museum weekly closure day (commonly Fridays).',
          },
          {
            slot: 'Lunch',
            title: 'Traditional Andhra Meal',
            duration: '1 hr',
            details: 'Pappu, gongura pachadi, rice, and seasonal vegetable curries.',
            transit: '30 min drive to Kondapalli',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Kondapalli Toy Makers Village & Hill Fort',
            duration: '2 hrs',
            details: 'Traditional softwood painted toys (GI craft) beneath historic ruined bastions.',
            transit: 'Return to Vijayawada stay',
            tags: ['Shopping', 'Forts', 'Culture'],
          },
        ],
        nextLeg: 'Onward coastal rail to Visakhapatnam or south to Tirupati.',
      },
    ],
  },
  Telangana: {
    state: 'Telangana',
    bestSeason: 'October to February (cool evenings around Golconda & Old City)',
    advisory: 'Salar Jung Museum is typically closed on Fridays; confirm Sound & Light timings at Golconda Fort.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Hyderabad',
        theme: 'Qutb Shahi Forts, Charminar & Global Collections',
        summary: 'Historic Old City and Golconda twin clusters linked by city transit.',
        totalHours: '7 hrs',
        tags: ['Forts', 'Architecture', 'Museums', 'History', 'Food', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Golconda Fort & Acoustic Clapping Gate',
            duration: '2.5 hrs',
            details: 'Climb granite ramparts and explore royal reservoirs and Qutb Shahi domes nearby.',
            transit: '25 min drive to Old City',
            tags: ['Forts', 'History', 'Architecture'],
          },
          {
            slot: 'Lunch',
            title: 'Hyderabadi Culinary Stop',
            duration: '1 hr',
            details: 'Traditional Deccani rice dishes, mirchi ka salan, and Irani chai.',
            transit: '10 min walk to Charminar',
            tags: ['Food', 'Culture'],
          },
          {
            slot: 'Afternoon',
            title: 'Charminar, Laad Bazaar & Chowmahalla Palace',
            duration: '2 hrs',
            details: 'Asaf Jahi ceremonial courtyards flanked by lacquer bangle and pearl markets.',
            transit: '15 min drive to Salar Jung Museum',
            tags: ['Architecture', 'Shopping', 'History'],
          },
          {
            slot: 'Evening',
            title: 'Salar Jung Museum (Check Friday Closure)',
            duration: '1.5 hrs',
            details: 'Expansive encyclopedic museum housing manuscripts, textiles, and sculpture.',
            transit: 'Return to Hyderabad stay',
            tags: ['Museums', 'Culture'],
            closureNote: 'Closed Fridays.',
          },
        ],
        nextLeg: 'Optional day excursion east to Warangal Fort & Ramappa Temple (UNESCO).',
      },
    ],
  },
  Punjab: {
    state: 'Punjab',
    bestSeason: 'October to March (clear skies and pleasant courtyard visits)',
    advisory: 'Cover your head and follow respectful etiquette inside Sri Harmandir Sahib premises.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Amritsar',
        theme: 'Sacred Architecture, Living Langar & History',
        summary: 'Central Amritsar heritage square entirely walkable once parked.',
        totalHours: '6–7 hrs',
        tags: ['Pilgrimage', 'History', 'Museums', 'Culture', 'Food', 'Shopping'],
        stops: [
          {
            slot: 'Morning',
            title: 'Sri Harmandir Sahib (Golden Temple) & Langar',
            duration: '2.5 hrs',
            details: 'Experience reflective morning kirtan and the world’s largest community kitchen.',
            transit: '5 min walk along Heritage Street',
            tags: ['Pilgrimage', 'Architecture', 'Culture'],
          },
          {
            slot: 'Late Morning',
            title: 'Jallianwala Bagh & Partition Museum',
            duration: '2 hrs',
            details: 'Moving historical memorial and Town Hall museum documenting 1947 histories.',
            transit: '10 min walk to Hall Bazaar',
            tags: ['Museums', 'History'],
            closureNote: 'Partition Museum typically closed on Mondays.',
          },
          {
            slot: 'Lunch',
            title: 'Amritsari Kulcha & Lassi Lunch',
            duration: '1 hr',
            details: 'Traditional tandoor flatbreads near the walled city lanes.',
            transit: '10 min walk to local craft bazaar',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Phulkari Embroidery & Katra Jaimal Singh Bazaar',
            duration: '1.5 hrs',
            details: 'Browse traditional geometric silk-thread shawls and handicrafts.',
            transit: 'Return to Amritsar stay',
            tags: ['Shopping', 'Culture'],
          },
        ],
        nextLeg: 'Optional evening visit to Attari-Wagah or heritage drive to Patiala/Anandpur Sahib.',
      },
    ],
  },
  Uttarakhand: {
    state: 'Uttarakhand',
    bestSeason: 'March to June & September to November (avoid heavy monsoon landslide season)',
    advisory: 'High-altitude Char Dham portals operate seasonally (roughly May–October/November). Check road conditions daily.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Rishikesh & Haridwar',
        theme: 'Himalayan Foothill Ghats & Yoga Heritage',
        summary: 'Short 25 km Ganga valley corridor balancing sacred ghats and forested bridges.',
        totalHours: '6–7 hrs',
        tags: ['Pilgrimage', 'Nature', 'Temples', 'Culture', 'Food'],
        stops: [
          {
            slot: 'Morning',
            title: 'Rishikesh River Walk & Ashram Precinct',
            duration: '2 hrs',
            details: 'Peaceful morning walk along the emerald Ganga and historic bridge approaches.',
            transit: '15 min drive to Beatles Ashram',
            tags: ['Nature', 'Pilgrimage', 'Culture'],
          },
          {
            slot: 'Late Morning',
            title: 'Chaurasi Kutia (Eco-Heritage Site)',
            duration: '1.5 hrs',
            details: 'Stone meditation domes nestled inside Rajaji buffer forest.',
            transit: '30 min drive south to Haridwar',
            tags: ['Nature', 'History', 'Culture'],
          },
          {
            slot: 'Lunch',
            title: 'Simple Garhwali / North Indian Vegetarian Meal',
            duration: '1 hr',
            details: 'Nutritious sattvic regional fare near Har Ki Pauri.',
            transit: '10 min walk to ghats',
            tags: ['Food'],
          },
          {
            slot: 'Evening',
            title: 'Har Ki Pauri Ganga Aarti',
            duration: '1.5 hrs',
            details: 'Traditional dusk river ceremony with floating leaf lamps.',
            transit: 'Return to Haridwar/Dehradun stay',
            tags: ['Pilgrimage', 'Festivals', 'Culture'],
          },
        ],
        nextLeg: 'Gateway onward to Kumaon heritage (Almora/Jageshwar) or Garhwal shrines.',
      },
    ],
  },
  Goa: {
    state: 'Goa',
    bestSeason: 'November to February (dry coastal weather for heritage walks)',
    advisory: 'Respect active worship hours at Old Goa churches and Ponda temples; avoid flash photography indoors.',
    isDetailed: true,
    days: [
      {
        baseCity: 'Old Goa & Fontainhas (Panaji)',
        theme: 'UNESCO Churches, Latin Quarter & Coastal Heritage',
        summary: 'Compact Mandovi-bank cluster combining baroque churches and Panaji lanes.',
        totalHours: '6–7 hrs',
        tags: ['Architecture', 'History', 'Museums', 'Culture', 'Food'],
        stops: [
          {
            slot: 'Morning',
            title: 'Basilica of Bom Jesus & Se Cathedral',
            duration: '2 hrs',
            details: '16th–17th c. laterite and baroque vaulted sanctuaries in Old Goa.',
            transit: '5 min walk to ASI Museum',
            tags: ['Architecture', 'History', 'Pilgrimage'],
          },
          {
            slot: 'Late Morning',
            title: 'Archaeological Museum of Goa & Church of St. Augustine Ruins',
            duration: '1.5 hrs',
            details: 'Inspect carved stone slabs and dramatic soaring laterite bell tower ruins.',
            transit: '20 min drive west to Panaji',
            tags: ['Museums', 'History', 'Architecture'],
            closureNote: 'Museum typically closed on Fridays.',
          },
          {
            slot: 'Lunch',
            title: 'Traditional Goan Saraswat / Coastal Lunch',
            duration: '1 hr',
            details: 'Coconut-kokum coastal plates near Fontainhas.',
            transit: 'Walk directly inside Fontainhas',
            tags: ['Food'],
          },
          {
            slot: 'Afternoon',
            title: 'Fontainhas Latin Quarter & Azulejos Heritage Walk',
            duration: '2 hrs',
            details: 'Ochre-and-indigo lime-washed heritage lanes, tiled plaques, and craft studios.',
            transit: 'Return to Panaji stay',
            tags: ['Architecture', 'Culture', 'Shopping'],
          },
        ],
        nextLeg: 'Optional drive inland to Ponda temples or coastal forts (Aguada/Chapora).',
      },
    ],
  },
};

export interface GeneratedDayPlan {
  dayNum: number;
  baseCity: string;
  theme: string;
  summary: string;
  totalHours: string;
  stops: ItineraryStop[];
  nextLeg: string;
  matchedInterests: TourismInterest[];
  isTemplate: boolean;
}

export interface GeneratedItinerary {
  state: string;
  bestSeason: string;
  advisory: string;
  isDetailed: boolean;
  days: GeneratedDayPlan[];
}

function scoreStop(stop: ItineraryStop, interests: string[]): number {
  if (!interests.length) return 1;
  return stop.tags.reduce((acc, tag) => acc + (interests.includes(tag) ? 2 : 0), 0);
}

/**
 * Generates a structured, geographically clustered day-wise itinerary.
 * Never invents fake restaurants, exact opening hours, or unrelated state data.
 */
export function buildStateItinerary(
  rawState: string,
  daysCount: number,
  interests: string[],
  variationSeed = 0
): GeneratedItinerary {
  const canonical = normalizeStateName(rawState);
  const pack = DETAILED_ITINERARIES[canonical];

  if (pack) {
    // Score and optionally rotate base days when user requests alternate focus
    const scoredDays = pack.days.map((day, idx) => {
      const interestScore = day.tags.reduce(
        (acc, t) => acc + (interests.includes(t) ? 2 : 0),
        0
      );
      return { day, idx, interestScore };
    });

    const ordered = [...scoredDays].sort((a, b) => {
      if (variationSeed > 0) {
        const aAlt = (a.idx + variationSeed) % pack.days.length;
        const bAlt = (b.idx + variationSeed) % pack.days.length;
        if (b.interestScore !== a.interestScore && variationSeed % 2 === 1) {
          return b.interestScore - a.interestScore;
        }
        return aAlt - bAlt;
      }
      return a.idx - b.idx;
    });

    const resultDays: GeneratedDayPlan[] = [];
    for (let i = 0; i < daysCount; i++) {
      const dayNum = i + 1;
      if (i < ordered.length) {
        const chosen = ordered[i].day;
        // Slightly highlight matching stops; keep morning-to-evening chronological slot order intact!
        const matched = Array.from(
          new Set(
            chosen.stops
              .flatMap((s) => s.tags)
              .filter((t) => interests.includes(t))
          )
        ) as TourismInterest[];

        const orderedStops =
          variationSeed > 0
            ? chosen.stops.map((s) => ({
                ...s,
                details:
                  scoreStop(s, interests) >= 4
                    ? `${s.details} (High match for your selected interests.)`
                    : s.details,
              }))
            : chosen.stops;

        resultDays.push({
          dayNum,
          baseCity: chosen.baseCity,
          theme: chosen.theme,
          summary: chosen.summary,
          totalHours: chosen.totalHours,
          stops: orderedStops,
          nextLeg: chosen.nextLeg,
          matchedInterests: matched,
          isTemplate: false,
        });
      } else {
        // Extended regional buffer day based on verified state highlights
        const profile = getStateProfile(canonical);
        const hl =
          profile.heritageHighlights[(i + variationSeed) % Math.max(1, profile.heritageHighlights.length)] ||
          `${profile.name} regional heritage trail`;
        resultDays.push({
          dayNum,
          baseCity: `${profile.capital} / Regional Excursion`,
          theme: `Extended Exploration: ${hl}`,
          summary: `Buffer day designed for slower pacing around ${hl}, local markets, or recovery travel inside ${profile.name}.`,
          totalHours: '5–6 hrs',
          stops: [
            {
              slot: 'Morning',
              title: hl,
              duration: '2.5 hrs',
              details: `Focus on ${hl} and nearby historic precincts. Confirm official visiting hours before departure.`,
              transit: 'Local hired cab / state transit',
              tags: ['History', 'Architecture', 'Culture'],
            },
            {
              slot: 'Lunch',
              title: `Regional ${profile.name} Cuisine Break`,
              duration: '1 hr',
              details: `Allow time for a relaxed midday meal featuring local specialties.`,
              transit: 'Short local hop',
              tags: ['Food'],
            },
            {
              slot: 'Afternoon',
              title: 'Local Museum / Handloom Cooperative & Buffer Time',
              duration: '2 hrs',
              details: `Revisit favorite sites or explore verified artisan cooperatives around ${profile.largestCity}.`,
              transit: 'Return to primary hub for departure',
              tags: ['Museums', 'Shopping', 'Culture'],
            },
          ],
          nextLeg: 'Return to primary rail/air hub or connect to neighboring heritage corridor.',
          matchedInterests: interests.filter((t) =>
            ['History', 'Architecture', 'Culture', 'Food', 'Shopping'].includes(t)
          ) as TourismInterest[],
          isTemplate: true,
        });
      }
    }

    return {
      state: canonical,
      bestSeason: pack.bestSeason,
      advisory: pack.advisory,
      isDetailed: true,
      days: resultDays,
    };
  }

  // Honest structured framework for the remaining states & UTs without fabricated restaurant/timing data
  const profile = getStateProfile(canonical);
  const highlights =
    profile.heritageHighlights.length > 0
      ? profile.heritageHighlights
      : [`${profile.capital} Heritage District`, `${profile.name} State Museum`];

  const fallbackDays: GeneratedDayPlan[] = Array.from({ length: daysCount }).map((_, i) => {
    const pickA = highlights[(i * 2 + variationSeed) % highlights.length];
    const pickB = highlights[(i * 2 + 1 + variationSeed) % highlights.length];
    const samePick = pickA === pickB;

    return {
      dayNum: i + 1,
      baseCity: i === 0 ? profile.capital : `${profile.name} (${profile.region})`,
      theme: samePick ? `${pickA} & Local Heritage` : `${pickA} → ${pickB}`,
      summary: `Structured planning framework built from verified ${profile.name} highlights (${profile.region}). Always verify exact travel distances, opening hours, and permits via the official state tourism board.`,
      totalHours: '5–6 hrs (flexible)',
      stops: [
        {
          slot: 'Morning',
          title: pickA,
          duration: '2–2.5 hrs',
          details: `Primary heritage focus in ${profile.name}. Check official entry rules, seasonal road access, and camera guidelines ahead of time.`,
          transit: `Arrange local transport from ${profile.capital}`,
          tags: ['History', 'Architecture', 'Nature'],
        },
        {
          slot: 'Lunch',
          title: `Local ${profile.name} Dining Stop`,
          duration: '1 hr',
          details: `No unverified restaurant names listed—select a reputable local eatery near your day’s base.`,
          transit: 'On foot / short local transfer',
          tags: ['Food'],
        },
        {
          slot: 'Afternoon',
          title: samePick ? `${profile.capital} Cultural & Craft Quarter` : pickB,
          duration: '2 hrs',
          details: `Pair nearby cultural monuments, state museums, or craft guilds in the same geographic zone to reduce transit time.`,
          transit: 'Return to base stay before dusk',
          tags: ['Culture', 'Museums', 'Shopping'],
        },
      ],
      nextLeg: `Verify regional road/rail/air connections within ${profile.name} before confirming overnight stays.`,
      matchedInterests: interests.slice(0, 3) as TourismInterest[],
      isTemplate: true,
    };
  });

  return {
    state: canonical,
    bestSeason:
      profile.region === 'Himalayan' || profile.region === 'Northeast'
        ? 'Check seasonal road/snow/monsoon advisories (commonly spring & autumn windows)'
        : 'Typically October to March (confirm regional climate & festival dates)',
    advisory:
      `Detailed stop-by-stop local timing data for ${profile.name} is still being curated. Use this structured framework as a starting point and verify opening days, permits (if applicable in Northeast/Island UTs), and official ticket fees directly with ${profile.name} Tourism or ASI.`,
    isDetailed: false,
    days: fallbackDays,
  };
}
