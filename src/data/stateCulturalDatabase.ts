import { 
  PilgrimageSite, 
  FoodCuisineItem, 
  HeritageTimelineEvent, 
  DestinationStatusItem, 
  FairPriceEstimate, 
  QuizQuestion 
} from '../types.ts';

export const PILGRIMAGE_DATABASE: PilgrimageSite[] = [
  {
    id: 'pilg-trimbak',
    name: 'Trimbakeshwar Shiva Jyotirlinga',
    state: 'Maharashtra',
    district: 'Nashik',
    deity: 'Lord Shiva (Trimbakeshwar)',
    period: 'Peshwa Era (rebuilt by Balaji Baji Rao, 1755 CE)',
    history: 'Mentioned in ancient Puranas as the sacred source of the Godavari river. The temple was reconstructed out of black basalt stone by the third Peshwa, featuring an extraordinary three-faced linga representing Brahma, Vishnu, and Shiva.',
    traditionalBeliefs: 'According to regional sacred lore, Sage Gautama performed penance on Brahmagiri hill, leading to the descent of the holy river Ganga as Gautami/Godavari to absolve the sin of inadvertently injuring a sacred cow.',
    architecture: 'Nagara Hemadpanthi style in deep basalt with intricate sculptures of deities, Yakshas, and apsaras, surrounded by massive stone ramparts and Kushavarta sacred kund.',
    significance: 'One of the 12 venerated Jyotirlingas of Bharat and the venue of the sacred Nashik-Trimbak Kumbh Mela held once every 12 years.',
    travelInfo: {
      nearestCity: 'Nashik (28 km)',
      howToReach: 'Regular state buses, private taxis from Nashik Road railway station (36 km) or Mumbai (170 km).',
      accommodation: 'Bhakta Niwas run by Sansthan, local heritage dharamsalas and hotels in Trimbak town.',
      timings: '5:30 AM – 9:00 PM daily. Special Rudrabhishek: 7:00 AM – 9:00 AM.'
    },
    image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=600&q=80',
    status: 'Open'
  },
  {
    id: 'pilg-pandharpur',
    name: 'Vithoba Temple of Pandharpur',
    state: 'Maharashtra',
    district: 'Solapur',
    deity: 'Lord Vitthala (Vithoba) & Rakhumai',
    period: '12th – 13th Century (Hoysala & Yadava patronage)',
    history: 'The principal spiritual epicenter of the Varkari Bhakti movement in Maharashtra. Chanted and sung by saints Dnyaneshwar, Namdev, Eknath, and Tukaram across seven centuries.',
    traditionalBeliefs: 'Devotional legend recounts that Lord Krishna came to visit his dedicated devotee Pundalik. Pundalik, busy serving his aged parents, threw a brick (vit) for the Lord to stand upon until he was free, giving the deity the stance on a brick (Vitthala).',
    architecture: 'Solapur black stone structure with pillared mandapas and a tiered shikhara; contains the samadhis of Namdev and Chokhamela at the threshold.',
    significance: 'Destination of the world-famous Pandharpur Wari, where over 1.5 million devotees march on foot for 250 kilometers.',
    travelInfo: {
      nearestCity: 'Solapur (72 km), Pune (210 km)',
      howToReach: 'Direct trains to Pandharpur station; extensive MSRTC bus connectivity from Pune, Mumbai, Kolhapur.',
      accommodation: 'Shree Vitthal-Rukmini Mandir Samiti guest houses and private lodges.',
      timings: '4:00 AM – 11:00 PM (Kakad Aarti to Shej Aarti).'
    },
    image: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80',
    status: 'Open'
  },
  {
    id: 'pilg-bhimashankar',
    name: 'Bhimashankar Jyotirlinga',
    state: 'Maharashtra',
    district: 'Pune',
    deity: 'Lord Shiva',
    period: '13th c. Yadava origins; 18th c. Nana Fadnavis renovations',
    history: 'Perched in the dense Sahyadri rainforests where the river Bhima originates. Nana Fadnavis built the soaring shikhara and Chimaji Appa installed a Roman-Catholic Portuguese bell captured from Vasai Fort.',
    traditionalBeliefs: 'Ancient legends relate that Lord Shiva manifested here as a pillar of fire to vanquish the demon Bhima, son of Kumbhakarna, after the demon persecuted king Priyadharman.',
    architecture: 'Hemadpanthi stone masonry seamlessly integrated into lush Western Ghats forest topography.',
    significance: 'One of the 12 Jyotirlingas and home to the Bhimashankar Wildlife Sanctuary, habitat of the giant squirrel (Shekru).',
    travelInfo: {
      nearestCity: 'Pune (110 km), Mumbai (220 km)',
      howToReach: 'Ghat roads via Manchar/Ghodegaon; direct buses from Pune Swargate & Shivaji Nagar.',
      accommodation: 'Temple trust dharamsalas and forest eco-resorts.',
      timings: '4:30 AM – 9:30 PM.'
    },
    image: '',
    status: 'Open'
  },
  {
    id: 'pilg-shirdi',
    name: 'Shirdi Sai Baba Sansthan',
    state: 'Maharashtra',
    district: 'Ahmednagar',
    deity: 'Shri Sai Baba of Shirdi',
    period: 'Late 19th – Early 20th Century (1918 CE)',
    history: 'The humble village where the 19th-century saint Sai Baba lived in the dilapidated Dwarkamai mosque, preaching universal brotherhood (Sabka Malik Ek).',
    traditionalBeliefs: 'Devotees believe that sincere prayers at Baba’s Samadhi alleviate physical suffering and awaken inner spiritual tranquility.',
    architecture: 'Sprawling contemporary marble shrine housing the life-sized Italian marble murti sculpted by Balaji Vasant Talim.',
    significance: 'One of the most visited pilgrimage centers in Asia with daily multi-faith langar serving tens of thousands.',
    travelInfo: {
      nearestCity: 'Nashik (85 km), Aurangabad (110 km)',
      howToReach: 'Direct flights to Shirdi International Airport (SAG); Sainagar Shirdi railway terminal.',
      accommodation: 'Shree Sai Baba Sansthan Trust operates 5 major complexes with over 3,000 rooms.',
      timings: '4:00 AM – 11:15 PM.'
    },
    image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=600&q=80',
    status: 'Open'
  },
  {
    id: 'pilg-pushkar',
    name: 'Brahma Temple of Pushkar',
    state: 'Rajasthan',
    district: 'Ajmer',
    deity: 'Lord Brahma & Gayatri',
    period: '14th Century CE (Current structure on 8th c. foundations)',
    history: 'One of the exceptionally few temples in the world dedicated to Brahma, built of stone slabs and marble blocks on the banks of holy Pushkar lake.',
    traditionalBeliefs: 'Mythology states that Lord Brahma dropped a lotus petal (pushpa) to earth to vanquish the demon Vajranabha; the lake sprang from where the petals fell.',
    architecture: 'Red painted pinnacle spire (shikhara) with a sacred silver coin inlaid floor and a marble statue of four-faced Brahma.',
    significance: 'Focal point of the sacred Kartik Purnima pilgrimage dip.',
    travelInfo: {
      nearestCity: 'Ajmer (15 km), Jaipur (145 km)',
      howToReach: 'Ajmer Junction is the nearest major railway hub; Jaipur International Airport (150 km).',
      accommodation: 'Abundant heritage havelis, luxury desert tent camps, and budget guest houses.',
      timings: '6:30 AM – 8:30 PM.'
    },
    image: '',
    status: 'Open'
  },
  {
    id: 'pilg-kedarnath',
    name: 'Kedarnath Jyotirlinga Shrine',
    state: 'Uttarakhand',
    district: 'Rudraprayag',
    deity: 'Lord Shiva (Sadashiva)',
    period: '8th Century CE (Adi Shankaracharya consecrated)',
    history: 'Perched at 3,583 meters above sea level near the Chorabari glacier. Built with massive grey granite interlocking blocks that withstood centuries of blizzards and flash floods.',
    traditionalBeliefs: 'According to the Mahabharata, the Pandavas sought forgiveness from Shiva after Kurukshetra. Shiva took the form of a bull; when recognized, he dived into the earth, leaving his hump at Kedarnath.',
    architecture: 'Himalayan Nagara stone masonry without lime mortar, designed to endure severe glacial thrust.',
    significance: 'Supreme of the Panch Kedar and Char Dham Himalayan pilgrimage circuit.',
    travelInfo: {
      nearestCity: 'Rishikesh (220 km road head to Gaurikund) + 16 km trek',
      howToReach: 'Drive till Gaurikund, then 16 km trek, pony, or helicopter service from Guptkashi/Phata.',
      accommodation: 'GMVN cottages, tents, and dharamsalas at Kedarnath township.',
      timings: '5:00 AM – 9:00 PM (Temple opens Akshaya Tritiya in May and closes on Bhai Dooj in November).'
    },
    image: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=600&q=80',
    status: 'Seasonal'
  }
];

export const FOOD_CUISINE_DATABASE: FoodCuisineItem[] = [
  {
    id: 'food-puran-poli',
    name: 'Puran Poli & Katachi Amti',
    state: 'Maharashtra',
    category: 'Festival Delicacy',
    ingredients: 'Chana dal, jaggery, nutmeg, cardamom, whole wheat flour, ghee.',
    description: 'A delicate, paper-thin sweet flatbread stuffed with spiced sweet lentil paste, served with pure desi ghee and a spicy, tangy strained dal broth (Katachi Amti).',
    culturalSignificance: 'The soul dish of Holi, Gudi Padwa, and celebratory family feasts across Maharashtra for centuries.',
    whereToExperience: 'Traditional bhojanalayas in Pune, Kolhapur, and home kitchens across the Deccan.',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'food-misal-pav',
    name: 'Puneri & Kolhapuri Misal Pav',
    state: 'Maharashtra',
    category: 'Street Food',
    ingredients: 'Sprouted moth beans (matki), spicy fiery tarri broth, farsan, chopped onions, lemon, pav bread.',
    description: 'A fiery, multi-textured sprout curry topped with crispy namkeen and coriander, accompanied by freshly baked pav and cooling yogurt.',
    culturalSignificance: 'Born in Maharashtra’s agricultural and textile mill heartlands as an energetic breakfast for laborers.',
    whereToExperience: 'Famous outlets in Nashik, Pune (Kata Kirr, Bedekar), and Kolhapur (Phadtare).',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'food-modak',
    name: 'Ukadiche Modak',
    state: 'Maharashtra',
    category: 'Festival Delicacy',
    ingredients: 'Freshly milled rice flour, freshly grated coconut, jaggery, cardamom, saffron, nutmeg.',
    description: 'Steamed rice dumplings shaped like lotus flower buds filled with fragrant jaggery-coconut stuffing, served hot with a drizzle of pure ghee.',
    culturalSignificance: 'Sacred prasad prepared with 21 folds during Ganesh Chaturthi to honor the remover of obstacles.',
    whereToExperience: 'Konkan coastal villages, Girgaon Mumbai, and Pune during Bhadrapada month.',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'food-dal-baati',
    name: 'Dal Baati Churma',
    state: 'Rajasthan',
    category: 'Traditional',
    ingredients: 'Panchmel dal (5 lentils), whole wheat baked balls, pure ghee, powdered jaggery.',
    description: 'Hard wheat balls slow-baked over cow-dung ember pits, crushed and soaked in pure ghee, served with five-lentil spicy dal and sweet crumbly churma.',
    culturalSignificance: 'Originated with Rajput desert warriors who needed non-perishable high-energy food that could be baked beneath desert sands during wartime.',
    whereToExperience: 'Chokhi Dhani Jaipur, heritage havelis in Udaipur and Jodhpur.',
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'food-kerala-sadya',
    name: 'Traditional Onam Sadya',
    state: 'Kerala',
    category: 'Traditional',
    ingredients: 'Red matta rice, avial, sambar, rasam, olan, thoran, payasam, served on plantain leaf.',
    description: 'A vegetarian feast of 26 harmonious dishes balanced across sweet, salty, sour, pungent, bitter, and astringent tastes, served sequentially on fresh banana leaves.',
    culturalSignificance: 'Symbol of egalitarian abundance during the homecoming of legendary benevolent king Mahabali during Onam.',
    whereToExperience: 'Temple dining halls, heritage homestays across Alleppey and Palakkad.',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80'
  }
];

export const HERITAGE_TIMELINES: Record<string, HeritageTimelineEvent[]> = {
  'Maharashtra': [
    {
      era: 'Ancient',
      year: '230 BCE – 220 CE',
      title: 'Satavahana Dynasty & Trade Ports',
      dynasty: 'Satavahana Dynasty',
      description: 'First sovereign Deccan empire with capitals at Pratishthana (Paithan) and Junnar. Developed rock-cut caves and international maritime trade with Rome.',
      significance: 'Initiated the cave architecture at Karla, Bhaja, and Ajanta.'
    },
    {
      era: 'Ancient',
      year: '250 – 500 CE',
      title: 'Vakataka Golden Age & Ajanta Frescoes',
      dynasty: 'Vakataka Dynasty (Harishena)',
      description: 'Golden era of classical art in Vidarbha and Khandesh. Emperor Harishena sponsored cave temples at Ajanta adorned with masterpieces of world painting.',
      significance: 'Apex of Buddhist narrative tempera painting in India.'
    },
    {
      era: 'Medieval',
      year: '753 – 982 CE',
      title: 'Rashtrakutas & Kailasa Monolith',
      dynasty: 'Rashtrakuta Dynasty (Krishna I)',
      description: 'Sovereign rulers of Manyakheta. Excavated Cave 16 (Kailasa Temple) at Ellora top-down from single basalt mountain without scaffolding.',
      significance: 'Largest monolithic rock excavation on Earth.'
    },
    {
      era: 'Medieval',
      year: '1187 – 1317 CE',
      title: 'Seuna Yadavas & Hemadpanthi Architecture',
      dynasty: 'Yadava Dynasty of Devagiri',
      description: 'Prime Minister Hemadri developed interlocking dry-stone masonry. Built Daulatabad Fort and thousands of stepwells.',
      significance: 'Saint Dnyaneshwar wrote the Dnyaneshwari in Marathi in 1290 CE.'
    },
    {
      era: 'Medieval',
      year: '1674 – 1680 CE',
      title: 'Coronation of Chhatrapati Shivaji Maharaj',
      dynasty: 'Maratha Empire',
      description: 'Shivaji Maharaj was crowned Chhatrapati at Raigad Fort, establishing Hindavi Swarajya, sovereign navy, and mountain guerrilla defense doctrine.',
      significance: 'Created 12 iconic hill, coastal, and island forts nominated for UNESCO.'
    },
    {
      era: 'Modern',
      year: '1893 – 1960 CE',
      title: 'Nationalist Renaissance & State Formation',
      dynasty: 'Modern Maharashtra',
      description: 'Lokmanya Tilak popularized public Ganesh festival; Dr. B.R. Ambedkar launched social equality movements. Maharashtra state formed on 1 May 1960.',
      significance: 'Industrial and economic engine of modern India.'
    }
  ],
  'Rajasthan': [
    {
      era: 'Ancient',
      year: '3000 – 1500 BCE',
      title: 'Indus-Sarasvati Civilization & Kalibangan',
      dynasty: 'Harappan Civilisation',
      description: 'Major pre-historic urban center along the dry Sarasvati riverbed with evidence of earliest plowed agricultural fields and fire altars.',
      significance: 'Pioneered early urban grid planning in Rajasthan.'
    },
    {
      era: 'Medieval',
      year: '734 – 1568 CE',
      title: 'Mewar Resistance & Chittorgarh',
      dynasty: 'Guhila & Sisodia Rajputs',
      description: 'Bappa Rawal, Rana Kumbha, and Maharana Pratap maintained sovereign pride from Chittorgarh and Kumbhalgarh fortresses against Delhi sultanates.',
      significance: 'Kumbhalgarh fort has world’s second-longest continuous wall (36 km).'
    },
    {
      era: 'Colonial',
      year: '1727 CE',
      title: 'Founding of Planned City Jaipur',
      dynasty: 'Kachwaha Dynasty (Sawai Jai Singh II)',
      description: 'Maharaja Sawai Jai Singh II founded Jaipur based on Vastu Shastra and Shilpa Shastra grid planning with royal stone observatories (Jantar Mantar).',
      significance: 'UNESCO World Heritage City.'
    }
  ],
  'Kerala': [
    {
      era: 'Ancient',
      year: '300 BCE – 300 CE',
      title: 'Sangam Period & Muziris Global Port',
      dynasty: 'Early Chera Dynasty',
      description: 'Ancient port of Muziris handled black pepper, cardamom, and ivory trade with Egypt, Greece, Rome, and Phoenicia.',
      significance: 'Recorded extensively in Greco-Roman records of Pliny and Periplus.'
    },
    {
      era: 'Medieval',
      year: '800 – 1124 CE',
      title: 'Later Cheras & Temple Architecture',
      dynasty: 'Cheras of Mahodayapuram',
      description: 'Consolidated Malayalam script, wooden gable temple architecture, and Kalaripayattu martial traditions.',
      significance: 'Flourishing of classical Sanskrit theater Koodiyattam.'
    },
    {
      era: 'Colonial',
      year: '1741 CE',
      title: 'Battle of Colachel & Travancore',
      dynasty: 'Travancore (Marthanda Varma)',
      description: 'King Marthanda Varma decisively defeated the Dutch East India Company at Colachel, the first time an Asian kingdom crushed a European naval power.',
      significance: 'Surrendered his sovereign kingdom to Lord Padmanabhaswamy.'
    }
  ]
};

export const DESTINATION_STATUSES: DestinationStatusItem[] = [
  {
    id: 'stat-kedarnath',
    name: 'Kedarnath Temple',
    state: 'Uttarakhand',
    category: 'Pilgrimage',
    status: 'Seasonal',
    visitingHours: '5:00 AM – 9:00 PM (Summer)',
    seasonalNotice: 'Shrine opens May (Akshaya Tritiya) and closes early November due to severe winter snow.',
    roadStatus: 'Helicopter and trek route operating under daily weather clearance.',
    officialSource: 'Badri-Kedar Temple Committee (BKTC)',
    lastUpdated: 'October 2026',
    similarDestinationsIfClosed: ['Trimbakeshwar Temple (Maharashtra)', 'Kashi Vishwanath (Varanasi)', 'Omkareshwar (MP)']
  },
  {
    id: 'stat-badrinath',
    name: 'Badrinath Temple',
    state: 'Uttarakhand',
    category: 'Pilgrimage',
    status: 'Seasonal',
    visitingHours: '4:30 AM – 9:00 PM (Summer)',
    seasonalNotice: 'Seasonal winter closure from late November to April.',
    roadStatus: 'Joshimath-Badrinath highway open during operational months.',
    officialSource: 'BKTC Official Portal',
    lastUpdated: 'October 2026',
    similarDestinationsIfClosed: ['Jagannath Temple (Puri)', 'Dwarkadhish Temple (Gujarat)']
  },
  {
    id: 'stat-ajanta',
    name: 'Ajanta Caves',
    state: 'Maharashtra',
    category: 'Cave',
    status: 'Open',
    visitingHours: '9:00 AM – 5:00 PM (Closed on Mondays)',
    seasonalNotice: 'Open year-round. Monsoon (July-September) reveals spectacular gorge waterfalls.',
    roadStatus: 'Smooth 4-lane access from Aurangabad / Chhatrapati Sambhajinagar (105 km).',
    officialSource: 'Archaeological Survey of India (ASI)',
    lastUpdated: 'Live Feed Synchronized'
  },
  {
    id: 'stat-ellora',
    name: 'Ellora Caves & Kailasa Temple',
    state: 'Maharashtra',
    category: 'Cave',
    status: 'Open',
    visitingHours: 'Sunrise to Sunset (Closed on Tuesdays)',
    seasonalNotice: 'Fully open. Electric golf carts available for elderly visitors.',
    roadStatus: 'Excellent 30 km highway from Aurangabad.',
    officialSource: 'ASI Aurangabad Circle',
    lastUpdated: 'Live Feed Synchronized'
  },
  {
    id: 'stat-raigad',
    name: 'Raigad Fort Citadel',
    state: 'Maharashtra',
    category: 'Fort',
    status: 'Open',
    visitingHours: '6:00 AM – 6:00 PM daily',
    seasonalNotice: 'Cable ropeway operational from 8:00 AM to 5:30 PM (subject to high wind gusts).',
    roadStatus: 'Access via Mahad-Raigad road fully paved.',
    officialSource: 'Raigad Development Authority',
    lastUpdated: 'Daily ASI Rampart Check'
  },
  {
    id: 'stat-valley-flowers',
    name: 'Valley of Flowers National Park',
    state: 'Uttarakhand',
    category: 'Nature',
    status: 'Seasonal',
    visitingHours: '7:00 AM – 2:00 PM entry cutoff',
    seasonalNotice: 'Open only from June 1 to October 31 each year to preserve rare alpine meadows.',
    roadStatus: 'Trek from Ghangaria open during season.',
    officialSource: 'Uttarakhand Forest Department',
    lastUpdated: 'October 2026',
    similarDestinationsIfClosed: ['Kaas Plateau UNESCO Biodiversity Reserve (Satara, Maharashtra)']
  }
];

export const FAIR_PRICE_GUIDES: Record<string, FairPriceEstimate[]> = {
  'Maharashtra': [
    {
      service: 'Auto-Rickshaw (Local Travel)',
      typicalRange: '₹25 base (first 1.5 km) + ₹17 per subsequent km (metred)',
      alertThreshold: 'Any fixed quote exceeding ₹200 for short rides under 4 km without meter',
      advice: 'Always insist on official meter in Mumbai and Pune, or check prepaid counters at stations.'
    },
    {
      service: 'Private Taxi / Cab (Full Day 8 hrs / 80 km)',
      typicalRange: '₹1,800 – ₹2,500 (Sedan), ₹2,800 – ₹3,800 (SUV)',
      alertThreshold: 'Quotes above ₹4,500 for standard city tours',
      advice: 'Check whether highway toll and parking are included before booking.'
    },
    {
      service: 'ASI Monument Entry Ticket (Ajanta, Ellora, Elephanta)',
      typicalRange: '₹40 – ₹50 (Indian citizen), ₹600 (Foreign visitor), ₹25 (Video camera)',
      alertThreshold: 'Anyone selling tickets outside official ASI counters or QR portals for more',
      advice: 'Always book through official ASI e-ticket portal or counter to avoid scalpers.'
    },
    {
      service: 'Licensed ASI Heritage Scholar Guide',
      typicalRange: '₹1,200 – ₹1,800 per group (half day)',
      alertThreshold: 'Unbadged touts quoting above ₹3,000 without ASI license badge',
      advice: 'Ensure the guide carries a genuine ministry-issued identity card with emblem.'
    }
  ],
  'Rajasthan': [
    {
      service: 'Auto-Rickshaw / E-Rickshaw',
      typicalRange: '₹80 – ₹150 for 3 to 5 km city stretches',
      alertThreshold: 'Quotes above ₹400 for short Old City hops',
      advice: 'Pre-negotiate clearly or use city prepaid stands outside Jaipur Junction.'
    },
    {
      service: 'Palace Entry Tickets (City Palace, Amber Fort)',
      typicalRange: '₹200 – ₹300 (Indian), ₹500 – ₹1,000 (Foreign)',
      alertThreshold: 'Unofficial agents claiming to provide "VIP bypass" for extra cash',
      advice: 'Buy combined composite monument tickets from government counters.'
    },
    {
      service: 'Authorized City Guide (Amber / Mehrangarh)',
      typicalRange: '₹600 – ₹1,200 depending on group size (audio guides are ₹200)',
      alertThreshold: 'High commissions in gem or carpet shops visited during tours',
      advice: 'Audio guides at Mehrangarh and Amber are world-class and unbiased.'
    }
  ]
};

export const STATE_SPECIFIC_QUIZZES: Record<string, QuizQuestion[]> = {
  'Maharashtra': [
    {
      id: 101,
      state: 'Maharashtra',
      question: 'Which fortress was crowned as the sovereign capital citadel of Chhatrapati Shivaji Maharaj in 1674 CE?',
      options: ['Shivneri Fort', 'Sinhagad Fort', 'Raigad Fort', 'Pratapgad Fort'],
      correctAnswer: 2,
      explanation: 'Raigad Fort was chosen by Shivaji Maharaj for his coronation due to its inaccessible natural cliffs in the Sahyadris.',
      curatorInsight: 'The fort features an acoustic council hall (Nagarkhana) where whisper from the gate reaches the royal throne.'
    },
    {
      id: 102,
      state: 'Maharashtra',
      question: 'What is the world-renowned monolithic rock-cut Shiva temple excavated top-down at Ellora Cave 16?',
      options: ['Airavatesvara', 'Kailasa Temple', 'Brihadisvara', 'Lepakshi'],
      correctAnswer: 1,
      explanation: 'Kailasa Temple (Cave 16) was excavated top-down during the Rashtrakuta Dynasty under King Krishna I, removing over 200,000 tons of rock.',
      curatorInsight: 'It was intentionally painted with white plaster to simulate the snow-covered Mount Kailash.'
    },
    {
      id: 103,
      state: 'Maharashtra',
      question: 'Which GI certified silk handloom of Maharashtra is famous for pure gold zari and peacock (mor-bangadi) motifs?',
      options: ['Chanderi Saree', 'Kanchipuram Silk', 'Yeola Paithani', 'Baluchari'],
      correctAnswer: 2,
      explanation: 'Paithani has been woven since the Satavahana era in Paithan and Yeola using pure mulberry silk and hand-interlocked zari.',
      curatorInsight: 'An authentic six-yard Paithani can take anywhere between 40 days to a year to weave on pitlooms.'
    }
  ],
  'Rajasthan': [
    {
      id: 201,
      state: 'Rajasthan',
      question: 'Which fort in Rajasthan is famous for having the second-longest continuous defensive wall in the world after the Great Wall of China?',
      options: ['Mehrangarh Fort', 'Kumbhalgarh Fort', 'Jaisalmer Fort', 'Chittorgarh Fort'],
      correctAnswer: 1,
      explanation: 'Kumbhalgarh Fort’s perimeter wall stretches over 36 kilometers along the Aravalli hills, wide enough for eight horses to gallop abreast.',
      curatorInsight: 'Built by Rana Kumbha in the 15th century, it was breached only once in history due to a poisoned water supply.'
    },
    {
      id: 202,
      state: 'Rajasthan',
      question: 'What unique mineral composition distinguishes Jaipur Blue Pottery from ordinary terracotta earthenware?',
      options: ['River silt and porcelain clay', 'Crushed quartz stone, powdered glass, and gum with zero clay', 'Gypsum plaster and white marble', 'Granite dust and kaolin'],
      correctAnswer: 1,
      explanation: 'Jaipur Blue Pottery is clay-free, using a dough of ground quartz, glass powder, Katira gum, and Multani mitti, glazed with cobalt and copper oxide.',
      curatorInsight: 'Introduced to Jaipur under the patronage of Maharaja Sawai Ram Singh II in the 19th century.'
    }
  ]
};
