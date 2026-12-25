import { StateDossier, GICraftItem, MonumentRecord, LivingCultureRecord, TourRoute, QuizQuestion } from '../types.ts';

export const HERITAGE_LOGO = "/logo.svg";
export const USER_AVATAR = "https://lh3.googleusercontent.com/aida-public/AB6AXuCmWmP2b3_BUfuy02Z48vlNB5hhdwi0keRRABaA3vWbVz8_WxNnllDW_FZU1wOO-5PVLjgCJmuFj0gjv4J7N4dwfl3pcv7bvCvC9avhDQ2iqesV72kxCBR67Hz2nDfU67ckMoESCNZuCWdyiSBjRiBQRvoY5Sel0DFmCvt1CwjXbF5wj_kgWcBr1kVyHGttSPfODDw8xImrgwdHm-aldAyrAC058qYjLCosPKZRavSRNOgbUhbQBZDVbA";
export const HERO_BG = "https://lh3.googleusercontent.com/aida-public/AB6AXuA0ydwRZAhLRtIn_S03myt8PXz3KSYplAjM4PChvOVDf7SQcNQGGOpuPxh-uy4SB60hno3wehDsUzJiuFR82VTBRPYcR4zH2u6Lys4W5YbS4HBT7NdQsZM0axbXt3nlBQFvYx9pVgfIXJEVqfAqNATfzuEg6R01TDns_5sMMpl9MB8uq7odj_cRHE40w9HwjK7aXnmNhgvENnLCd1PaNlo9ludKJKjhpB8HIIttwTi0PtBrB5bsoRLKTQ";

export const STATES_DATA: Record<string, StateDossier> = {
  'Maharashtra': {
    id: 'maharashtra',
    name: 'Maharashtra',
    code: 'MH',
    region: 'Western Deccan Corridor',
    epigraph: '"Land of Saints, Impregnable Forts, and Living Handlooms"',
    capital: 'Mumbai • Pune',
    monumentsCount: '350+ Fortresses',
    unescoSites: '4 UNESCO Sites',
    giCraftsCount: 34,
    coordinates: { lat: '19.7515° N', lng: '75.7139° E' },
    svgId: 'svg-Maharashtra',
    featuredMonuments: [
      {
        name: 'Ellora & Ajanta Rock-Cut Caves',
        era: '2nd c. BCE – 10th c. CE (Rashtrakuta & Vakataka)',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA78FyNLHdJHWadIKDTvfUwOCN6S1xXdQ7iLWXWhAkpWzdRwMokxsBkJthrlRPOhwfWazz3zDjbFrnrdp6LcSmQAn_TiMIV150BileKUCt4LdwmmrI9XnsD5BRjgF69cZinmSNYA9xHlNAEkNZLiva-b3w0_0ye09iUilLQGihTrs4n6xJ0DCGsw8yd4TCKPWgZzzJMIFErWThyQZ87d3cOkF_2_99jOkouS1gCF3juX5_HzoYhrnzBLQ',
        description: 'Monolithic Kailasa temple chiseled top-down from a single basalt escarpment, alongside world-renowned Buddhist frescoes.',
        architecture: 'Monolithic Basalt Excavation'
      },
      {
        name: 'Raigad Fort Citadel',
        era: '17th Century (Chhatrapati Shivaji Maharaj)',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHQQi7Jy19X7t_NnwGTGgMnpdfFdTj3_MN9oFDOiWq5F7pxa5hOPRDfjTjTsnUvCmBfcLwNL6sfUBeEQ2J9YEoh_8NWsVXJHhshdnv42xBhI1CMLB02aA08RLGYRq8-p62u6RcMGKsM6YPlSpHtNMvGsc5L5JrZ-WUdL8DrweBaQgD6_p-mR6qO2SR1XgTG3GQEdpaj3v04YcvK8KzAI5mJCkf1tGs5CXW-euJTqk_5z0A0VvIbURPLw',
        description: 'The sovereign capital citadel of the Maratha Empire nestled amidst sheer cliffs of the Western Ghats.',
        architecture: 'Maratha Hill Defense Architecture'
      }
    ],
    featuredCrafts: [
      {
        name: 'Paithani Zari Craft',
        type: 'verified',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAojPHhqog7a4JFVA_Diptpyx30dXK7VcNBctbpHFZsAK_j_nzIKWGWGxaLq4jz_sWD9R42UBiFw0cknG0f28QByjY0GBJTnR_r9qpzt19xoS-QZ3uJCrni6m3S_ol_jpvAo05HTZrvJaZGOvFFGhRfLoCBplCoPJPgb2n8j1-8jVdZ9Q9_ZYIuyqwJHDZ3GuhgexMOJlfvE66kp0xRc0caTW1sHcg4qlcQmZDh7CU4NXLpa2AaVcO80Q',
        description: 'Pure silk woven with hand-drawn gold zari featuring peacock motifs, practiced since the Satavahana dynasty.',
        artisanCommunity: 'Yeola Handloom Guilds',
        giTag: 'GI-MH-0034'
      },
      {
        name: 'Warli Tribal Painting',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
        description: '2,500-year-old geometric ritual art painted with rice flour paste and tree gum on mud-ochre grounds.',
        artisanCommunity: 'Palghar Warli Artist Collective',
        giTag: 'GI-MH-0112'
      },
      {
        name: 'Kolhapuri Chappals',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
        description: 'Vegetable-tanned buffalo leather footwear hand-braided with babool bark extracts, dating to 12th century King Bijjala.',
        artisanCommunity: 'Kolhapur Cobbler Guilds',
        giTag: 'GI-MH-0045'
      },
      {
        name: 'Ganesh Utsav Traditions',
        type: 'festival',
        image: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80',
        description: 'Community-scale cultural mobilization initiated by Lokmanya Tilak in 1893 with Dhol-Tasha rhythmic processions.',
        artisanCommunity: 'Pen Clay Idol Sculptors',
        giTag: 'Intangible Living Heritage'
      }
    ],
    livingTraditions: ['Lavani & Powada Balladry', 'Pandharpur Varkari Wari Pilgrimage', 'Dhol Tasha Troupe Acoustics'],
    curatorNote: 'Did you know? The Maratha Military Landscapes (12 hill, coastal, and island forts) are formally inscribed on UNESCO’s tentative docket for world defense architecture.',
  },

  'Rajasthan': {
    id: 'rajasthan',
    name: 'Rajasthan',
    code: 'RJ',
    region: 'Marwar & Thar Corridor',
    epigraph: '"The Realm of Sandstone Citadels, Stepwells, and Royal Color"',
    capital: 'Jaipur',
    monumentsCount: '180+ Palaces & Forts',
    unescoSites: '6 UNESCO Hill Forts',
    giCraftsCount: 21,
    coordinates: { lat: '26.9124° N', lng: '75.7873° E' },
    svgId: 'svg-Rajasthan',
    featuredMonuments: [
      {
        name: 'Mehrangarh Fort of Jodhpur',
        era: '15th Century (Rao Jodha)',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9DDRhwmHz8XRGShujM_nkK_kOK_7pzPcvWXUVatdmSsKkMOyPyhc_q7t1xIrr5U0dOFQGlLF6RVL3jlEyOUGcQT7-p56S3OfIjqNZVgg0azRzKH7WlIpqLoM_aGPOjyKMgumIrMo7vsaaz4JkEZRDnrtjFTKi4W6hPrSfer8k4OU5MkbgueKT7N_OnP7PoqTkZCxEB4hJ7bEaBR6msobEDq8X-xO0Qa_0m4UBjeT4JpPS-Ob8_zPrfg',
        description: 'Perched 400 feet above the blue city with invincible sandstone walls, latticed jharokhas, and palatial courtyards.',
        architecture: 'Rajput Citadel & Jali Craft'
      }
    ],
    featuredCrafts: [
      {
        name: 'Jaipur Blue Pottery',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80',
        description: 'Turquoise-glazed quartz pottery fired at low temperatures without clay, introduced by Maharaja Sawai Ram Singh II.',
        artisanCommunity: 'Kot Jewar Master Potters',
        giTag: 'GI-RJ-0028'
      },
      {
        name: 'Bagru Hand Block Print',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80',
        description: 'Natural vegetable dyes with harda mordant and hand-carved teak blocks using centuries-old dabu mud-resist printing.',
        artisanCommunity: 'Chhipa Artisan Community',
        giTag: 'GI-RJ-0019'
      },
      {
        name: 'Kathputli Puppetry',
        type: 'verified',
        image: '',
        description: 'String marionettes carved from mango wood and dressed in bright Rajasthani bandhej fabrics.',
        artisanCommunity: 'Bhat Nomad Troupe',
        giTag: 'GI-RJ-0077'
      },
      {
        name: 'Pushkar Sacred Fair',
        type: 'festival',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Centuries-old Kartik Purnima camel fair and ritual dip in Pushkar lake with desert musicians.',
        artisanCommunity: 'Thar Folk Musicians',
        giTag: 'Intangible Living Heritage'
      }
    ],
    livingTraditions: ['Kalbelia Desert Dance', 'Manganiyar & Langa Oral Bardic Ballads', 'Shekhawati Fresco Murals'],
    curatorNote: 'The 6 Hill Forts of Rajasthan (Chittorgarh, Kumbhalgarh, Ranthambore, Gagron, Amber, Jaisalmer) represent an organic synthesis of defense topography and water-harvesting civil engineering.',
  },

  'Kerala': {
    id: 'kerala',
    name: 'Kerala',
    code: 'KL',
    region: 'Malabar & Spice Coast',
    epigraph: '"God’s Own Country: Sacred Groves, Kathakali, and Living Martial Arts"',
    capital: 'Thiruvananthapuram',
    monumentsCount: '120+ Heritage Shrines',
    unescoSites: '2 UNESCO Intangibles',
    giCraftsCount: 28,
    coordinates: { lat: '10.8505° N', lng: '76.2711° E' },
    svgId: 'svg-Kerala',
    featuredMonuments: [
      {
        name: 'Padmanabhaswamy Temple & Gopuram',
        era: '8th c. Chera & 18th c. Travancore Kingdom',
        image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=600&q=80',
        description: 'Dravidian monumental granite gopuram enclosing the deity reclining on the serpent Anantha.',
        architecture: 'Kerala-Dravidian Synthesis'
      }
    ],
    featuredCrafts: [
      {
        name: 'Aranmula Kannadi Metal Mirror',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
        description: 'Front-surface reflecting mirror cast from secret copper-tin bronze alloy without silvered glass.',
        artisanCommunity: 'Viswakarma Guild of Aranmula',
        giTag: 'GI-KL-0001'
      },
      {
        name: 'Kathakali Classical Dance Mask',
        type: 'verified',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKedschh_mtrheuAMpUScWC8pzPLHVthcPzcQWEbRq6JR3ZDzU5EUPc6nh-20pwA6QoFeB2KQYqAlQnf5waCNLvPStkw07MJv_jhULoB7byHVsQH048-GTLBF0WDZFjJ2XylLeHyy3ZrA5DCmMs2yC4qKjJZKjaDIrbCj_HdA_Ry659keJmmnCMESArIzedvrE0nCPPxVcPTN30_Y96khhNUZAWezwKGwpWkgol2ZfVTNG5zERi-mjRQ',
        description: 'Epic narrative drama featuring paccha (divine green) makeup, mudras, and wooden chutti headdresses.',
        artisanCommunity: 'Kalamandalam Performers',
        giTag: 'UNESCO Intangible Heritage'
      },
      {
        name: 'Theyyam Living Rituals',
        type: 'festival',
        image: '',
        description: 'Ancient nocturnal ritual invocation where folk dancers channel local ancestral deities through elaborate body paint.',
        artisanCommunity: 'North Malabar Sacred Groves',
        giTag: 'Intangible Living Heritage'
      },
      {
        name: 'Balaramapuram Fine Weaves',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
        description: 'Natural unbleached cotton kasavu sarees edged in pure zari borders woven on pit-looms.',
        artisanCommunity: 'Shaliyar Weavers Guild',
        giTag: 'GI-KL-0044'
      }
    ],
    livingTraditions: ['Kalaripayattu Martial Science', 'Koodiyattam Sanskrit Theatre (UNESCO)', 'Chenda Melam Percussion Symphony'],
    curatorNote: 'Aranmula metal mirrors eliminate the secondary reflection found in standard glass mirrors, a metallurgical secret preserved by fewer than 20 master craftsmen families today.',
  },

  'Tamil Nadu': {
    id: 'tamilnadu',
    name: 'Tamil Nadu',
    code: 'TN',
    region: 'Dravidian Kaveri Basin',
    epigraph: '"Monumental Gopurams, Sangam Literature, and Sacred Bronzes"',
    capital: 'Chennai',
    monumentsCount: '33,000+ Ancient Temples',
    unescoSites: '5 UNESCO Sites',
    giCraftsCount: 48,
    coordinates: { lat: '13.0827° N', lng: '80.2707° E' },
    svgId: 'svg-TamilNadu',
    featuredMonuments: [
      {
        name: 'Brihadisvara Great Living Chola Temple',
        era: '1010 CE (Rajaraja Chola I)',
        image: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=600&q=80',
        description: 'Soaring 216-foot granite vimana crowned with an 80-tonne monolithic cupola, a pinnacle of Dravidian engineering.',
        architecture: 'Great Living Chola Dravidian'
      }
    ],
    featuredCrafts: [
      {
        name: 'Kanchipuram Silk Weaves',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
        description: 'Three-ply mulberry silk interlocked with heavy pure silver zari using the korvai technique.',
        artisanCommunity: 'Kanchipuram Weaving Co-op',
        giTag: 'GI-TN-0002'
      },
      {
        name: 'Swamimalai Bronze Casts',
        type: 'verified',
        image: '',
        description: 'Lost-wax (cire-perdue) panchloha sacred bronze icons sculpted per the Shilpa Shastras.',
        artisanCommunity: 'Sthapati Metal Guild',
        giTag: 'GI-TN-0023'
      },
      {
        name: 'Thanjavur Art Plates',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
        description: 'Silver and brass filigree embossed on copper discs depicting sacred iconography.',
        artisanCommunity: 'Thanjavur Metallurgists',
        giTag: 'GI-TN-0031'
      },
      {
        name: 'Margazhi Music Season',
        type: 'festival',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'World’s largest classical Carnatic music & Bharatanatyam festival held across 200+ sabhas.',
        artisanCommunity: 'Chennai Sabha Academy',
        giTag: 'UNESCO Creative City of Music'
      }
    ],
    livingTraditions: ['Bharatanatyam Natya Shastra', 'Veda Recitation at Madurai & Chidambaram', 'Nadaswaram Temple Acoustics'],
    curatorNote: 'The monolithic 80-ton granite capstone atop Thanjavur Brihadisvara was rolled up an earthen incline spanning 4 miles in the 11th century.',
  },

  'West Bengal': {
    id: 'westbengal',
    name: 'West Bengal',
    code: 'WB',
    region: 'Eastern Rarh & Delta',
    epigraph: '"Cradle of Renaissance, Terracotta Temples, and Kantha Stitch"',
    capital: 'Kolkata',
    monumentsCount: '210+ Heritage Enclaves',
    unescoSites: '3 UNESCO Sites',
    giCraftsCount: 27,
    coordinates: { lat: '22.5726° N', lng: '88.3639° E' },
    svgId: 'svg-WestBengal',
    featuredMonuments: [
      {
        name: 'Bishnupur Terracotta Temples',
        era: '17th Century (Malla Kings)',
        image: '',
        description: 'Curved Bengali-chala roof shrines sculpted entirely of burnt earthen brick and terracotta friezes.',
        architecture: 'Bengal Chala Terracotta'
      }
    ],
    featuredCrafts: [
      {
        name: 'Nakshi Kantha Embroidery',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80',
        description: 'Layered antique saris hand-stitched with folklore narrative threads by rural women artists.',
        artisanCommunity: 'Bolpur Rural Guilds',
        giTag: 'GI-WB-0012'
      },
      {
        name: 'Baluchari Silk Weaving',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
        description: 'Pallu borders woven with intricate scenes from the Ramayana, Mahabharata, and court chronicles.',
        artisanCommunity: 'Bishnupur Jacquard Guild',
        giTag: 'GI-WB-0045'
      },
      {
        name: 'Santiniketan Embossed Leather',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
        description: 'Vegetable-tanned leather dyed with batik motifs conceptualized during Rabindranath Tagore’s Bauhaus movement.',
        artisanCommunity: 'Visva-Bharati Artisans',
        giTag: 'GI-WB-0008'
      },
      {
        name: 'Durga Puja Festival',
        type: 'festival',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Living public art installation festival inscribed on UNESCO Representative List of Intangible Cultural Heritage.',
        artisanCommunity: 'Kumartuli Clay Potters',
        giTag: 'UNESCO Intangible Cultural Heritage'
      }
    ],
    livingTraditions: ['Baul Mystic Folk Baithaks', 'Chhau Mask Dance of Purulia', 'Dhak Rhythmic Ceremonies'],
    curatorNote: 'Kumartuli artisans on the Hooghly riverbank harvest holy clay sediment mixed with river silt and rice husk to craft over 4,000 sanctified idols every autumn.',
  },

  'Kashmir': {
    id: 'kashmir',
    name: 'Jammu & Kashmir',
    code: 'JK',
    region: 'Northern Himalayan Vale',
    epigraph: '"Sovereign Valley of Pashmina, Wood Carving, and Sufiana Kalam"',
    capital: 'Srinagar • Jammu',
    monumentsCount: '90+ Ancient Monoliths',
    unescoSites: 'UNESCO Creative City',
    giCraftsCount: 19,
    coordinates: { lat: '34.0837° N', lng: '74.7973° E' },
    svgId: 'svg-Kashmir',
    featuredMonuments: [
      {
        name: 'Martand Sun Temple Ruins',
        era: '8th Century CE (King Lalitaditya Muktapida)',
        image: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=600&q=80',
        description: 'Colonnaded Greco-Kashmiri limestone sanctuary commanding panoramic vistas of the Pir Panjal range.',
        architecture: 'Classical Kashmiri Temple'
      }
    ],
    featuredCrafts: [
      {
        name: 'Kashmir Pashmina GI',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80',
        description: 'Undercoat fibers of Changthangi mountain goats hand-spun on traditional wooden charkhas and woven on handlooms.',
        artisanCommunity: 'Srinagar Pashmina Craft Clusters',
        giTag: 'GI-JK-0046'
      },
      {
        name: 'Sozni Needlework',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80',
        description: 'Ultra-fine silk needlepoint embroidery featuring paisley, chinar leaf, and badam motifs on wool.',
        artisanCommunity: 'Downtown Srinagar Rafugars',
        giTag: 'GI-JK-0067'
      },
      {
        name: 'Walnut Wood Carving',
        type: 'verified',
        image: '',
        description: 'Carved out of seasoned root wood of Juglans regia with deep relief vines and lattices.',
        artisanCommunity: 'Safakadal Woodcarver Guild',
        giTag: 'GI-JK-0082'
      },
      {
        name: 'Paper Mâché Art',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
        description: 'Moulded waste paper pulp layered with gypsum, painted with squirrel-hair brushes and 24k gold leaf.',
        artisanCommunity: 'Zadibal Master Artisans',
        giTag: 'GI-JK-0051'
      }
    ],
    livingTraditions: ['Sufiana Kalam Musical Ensemble', 'Rouf Springtime Dance', 'Bhand Pather Folk Satire'],
    curatorNote: 'Pure Changthangi Pashmina fiber diameter ranges from 12 to 15 microns — roughly six times finer than a human hair.',
  },

  'Gujarat': {
    id: 'gujarat',
    name: 'Gujarat',
    code: 'GJ',
    region: 'Western Saurashtra & Kutch',
    epigraph: '"Salt Plains of Kutch, Stepwells, and Harappan Maritime Ports"',
    capital: 'Gandhinagar',
    monumentsCount: '240+ Stepwells & Sites',
    unescoSites: '4 UNESCO Sites',
    giCraftsCount: 31,
    coordinates: { lat: '23.0225° N', lng: '72.5714° E' },
    svgId: 'svg-Gujarat',
    featuredMonuments: [
      {
        name: 'Rani ki Vav (Queen’s Stepwell)',
        era: '11th Century (Solanki Dynasty)',
        image: '',
        description: 'Subterranean seven-tiered inverted temple adorned with over 500 principal sculptures celebrating water sanctity.',
        architecture: 'Maru-Gurjara Subterranean'
      }
    ],
    featuredCrafts: [
      {
        name: 'Rogan Art of Nirona',
        type: 'verified',
        image: '',
        description: 'Boiled castor oil paste hand-kneaded with mineral pigments and drawn onto silk using a metal stylus.',
        artisanCommunity: 'Khatri Abdul Gafur Family',
        giTag: 'GI-GJ-0089'
      },
      {
        name: 'Patan Patola Double Ikkat',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
        description: 'Both warp and weft threads resist-dyed before weaving, creating identical front and back geometric motifs.',
        artisanCommunity: 'Salvi Master Weavers',
        giTag: 'GI-GJ-0021'
      },
      {
        name: 'Ajrakh Block Prints',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80',
        description: '16-step natural indigo, pomegranate, and iron printing reflecting Islamic celestial geometry.',
        artisanCommunity: 'Ajrakhpur Craft Cooperative',
        giTag: 'GI-GJ-0047'
      },
      {
        name: 'Navratri Garba Circle',
        type: 'festival',
        image: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80',
        description: 'Nine-night devotional circular dance honoring Goddess Durga, inscribed on UNESCO Intangible Heritage List.',
        artisanCommunity: 'Vadodara Heritage Trust',
        giTag: 'UNESCO Intangible Cultural Heritage'
      }
    ],
    livingTraditions: ['Garba & Dandiya Raas (UNESCO)', 'Siddi Goma African-Sufi Drumming', 'Kutchi Mud-Mirror Lipan Kaam'],
    curatorNote: 'Patan Patola sarees can take up to six months to weave, using over 20,000 pre-dyed individual silk ties that never bleed for over 300 years.',
  },

  'Odisha': {
    id: 'odisha',
    name: 'Odisha',
    code: 'OD',
    region: 'Kalinga Sacred Coast',
    epigraph: '"Land of Sun Temples, Pattachitra Scrolls, and Jagannath Ratha"',
    capital: 'Bhubaneswar',
    monumentsCount: '400+ Kalinga Shrines',
    unescoSites: '2 UNESCO Sites',
    giCraftsCount: 24,
    coordinates: { lat: '20.9517° N', lng: '85.0985° E' },
    svgId: 'svg-Odisha',
    featuredMonuments: [
      {
        name: 'Konark Sun Temple',
        era: '13th Century (King Narasimhadeva I)',
        image: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=600&q=80',
        description: 'Colossal stone chariot of Surya with 24 carved wheels functioning as exact sundials, pulled by seven stallions.',
        architecture: 'Kalinga Rekha Deula'
      }
    ],
    featuredCrafts: [
      {
        name: 'Raghurajpur Pattachitra',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
        description: 'Cloth scrolls coated with chalk and tamarind glue, painted with natural sea-shell and river stone colors.',
        artisanCommunity: 'Chitrakar Guild of Raghurajpur',
        giTag: 'GI-OD-0010'
      },
      {
        name: 'Silver Filigree (Tarakasi)',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
        description: 'Hair-thin silver wires coiled and soldered into gossamer jewelry and Durga tableaus in Cuttack.',
        artisanCommunity: 'Cuttack Tarakasi Guild',
        giTag: 'GI-OD-0038'
      },
      {
        name: 'Sambalpuri Bandha Weave',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
        description: 'Tie-dye ikkat woven on pit-looms with conch shell, wheel, and floral border narratives.',
        artisanCommunity: 'Bargarh Weavers Union',
        giTag: 'GI-OD-0022'
      },
      {
        name: 'Puri Rath Yatra',
        type: 'festival',
        image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80',
        description: 'Grand chariot festival where deities travel on hand-carved neem-wood rathas pulled by a million pilgrims.',
        artisanCommunity: 'Puri Maharana Carpenters',
        giTag: 'Living Ancient Ritual'
      }
    ],
    livingTraditions: ['Odissi Classical Dance & Abhinaya', 'Gotipua Acrobatic Devotional Dance', 'Chhau Dance of Mayurbhanj'],
    curatorNote: 'The 24 wheels of Konark Sun Temple are not just ornamental; their spokes cast precise shadows that tell solar time accurate to within 3 minutes.',
  },

  'Assam': {
    id: 'assam',
    name: 'Assam',
    code: 'AS',
    region: 'Northeast Brahmaputra Basin',
    epigraph: '"Ahom Dynasty Amphitheatres, Golden Muga Silk, and River Islands"',
    capital: 'Dispur',
    monumentsCount: '75+ Ahom Citadels',
    unescoSites: '2 UNESCO Sites',
    giCraftsCount: 16,
    coordinates: { lat: '26.2006° N', lng: '92.9376° E' },
    svgId: 'svg-Assam',
    featuredMonuments: [
      {
        name: 'Rang Ghar Amphitheatre & Talatal Ghar',
        era: '18th Century (Ahom Dynasty)',
        image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=600&q=80',
        description: 'Two-storied royal pavilion built with indigenous sticky rice brick mortar for traditional games.',
        architecture: 'Ahom Indigenous Masonry'
      }
    ],
    featuredCrafts: [
      {
        name: 'Assam Muga Golden Silk',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
        description: 'Endemic wild silk known for its natural shimmering golden luster that grows brighter with every hand wash.',
        artisanCommunity: 'Sualkuchi Weaving Village',
        giTag: 'GI-AS-0001'
      },
      {
        name: 'Majuli Mask Making',
        type: 'verified',
        image: '',
        description: 'Bamboo, cane, and clay theatrical masks used in Bhaona Vaishnavite monastery performances.',
        artisanCommunity: 'Samaguri Satra Monks',
        giTag: 'GI-AS-0056'
      },
      {
        name: 'Sarthebari Bell Metal',
        type: 'verified',
        image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
        description: 'Beaten brass and bell-metal (kansa) vessels crafted with acoustic properties and ceremonial plates (Xorai).',
        artisanCommunity: 'Sarthebari Artisan Guild',
        giTag: 'GI-AS-0033'
      },
      {
        name: 'Bihu Harvest Rhythms',
        type: 'festival',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        description: 'Spring agricultural celebration characterized by rapid hand movements and pepa horn acoustics.',
        artisanCommunity: 'Brahmaputra Valley Guilds',
        giTag: 'Intangible Living Heritage'
      }
    ],
    livingTraditions: ['Sattriya Classical Monastic Dance (Srimanta Sankardev)', 'Tokari Geet Ballads', 'Ojapali Choral Storytelling'],
    curatorNote: 'Muga silk is found nowhere else on earth outside the Brahmaputra valley due to the specific som tree feeding habit of Antheraea assamensis caterpillars.',
  }
};

export const MARKETPLACE_ITEMS: GICraftItem[] = [
  {
    id: 'craft-paithani-01',
    name: 'Yeola Pure Zari Paithani Silk Saree',
    state: 'Maharashtra',
    region: 'Yeola, Nashik',
    category: 'Textiles & Handloom',
    price: 34500,
    artisanName: 'Balkrishna Sonawane',
    cooperative: 'Yeola Master Weavers Guild',
    giTagNumber: 'GI/MH/TEX/0034',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAojPHhqog7a4JFVA_Diptpyx30dXK7VcNBctbpHFZsAK_j_nzIKWGWGxaLq4jz_sWD9R42UBiFw0cknG0f28QByjY0GBJTnR_r9qpzt19xoS-QZ3uJCrni6m3S_ol_jpvAo05HTZrvJaZGOvFFGhRfLoCBplCoPJPgb2n8j1-8jVdZ9Q9_ZYIuyqwJHDZ3GuhgexMOJlfvE66kp0xRc0caTW1sHcg4qlcQmZDh7CU4NXLpa2AaVcO80Q',
    description: 'Interlocked mor-bangadi (peacock in bangle) pallu motif with 100% certified silver-gold dipped zari on natural silk.',
    provenanceDetails: {
      material: 'Mulberry Silk & Gold-Silver dipped Zari',
      technique: 'Tapestry interlocking on wooden pit-loom',
      timeToCreate: '42 days of continuous weaving',
      blockchainHash: '0x8b32..4ef9'
    },
    inStock: true,
    featured: true
  },
  {
    id: 'craft-warli-02',
    name: 'Tarpa Dance Sacred Rice-Paste Mural',
    state: 'Maharashtra',
    region: 'Dahanu, Palghar',
    category: 'Folk Painting',
    price: 8900,
    artisanName: 'Jivya Soma Mashe Guild',
    cooperative: 'Palghar Adivasi Sahakari Sanstha',
    giTagNumber: 'GI/MH/ART/0112',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
    description: 'Authentic canvas treated with cow dung and red mud wash, painted using chewing bamboo twig brushes and rice paste.',
    provenanceDetails: {
      material: 'Rice paste, gum arabica, hand-treated canvas',
      technique: 'Tribal sacred geometry without preliminary sketch',
      timeToCreate: '14 days',
      blockchainHash: '0x7c91..31a2'
    },
    inStock: true,
    featured: true
  },
  {
    id: 'craft-pottery-03',
    name: 'Jaipur Turquoise Quartz Blue Pottery Urn',
    state: 'Rajasthan',
    region: 'Kot Jewar, Jaipur',
    category: 'Pottery & Ceramics',
    price: 6400,
    artisanName: 'Kripal Kumbh Studio',
    cooperative: 'Rajasthan Shilp Kendra',
    giTagNumber: 'GI/RJ/CER/0028',
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80',
    description: 'Clay-free dough of quartz powder, powdered glass, and Katira gum, brush-painted with Persian motifs and natural copper glaze.',
    provenanceDetails: {
      material: 'Crushed quartz, glass, multani mitti, copper oxide',
      technique: 'Hand-moulded and low-temperature kiln fired',
      timeToCreate: '18 days',
      blockchainHash: '0x4f12..99bb'
    },
    inStock: true,
    featured: true
  },
  {
    id: 'craft-mirror-04',
    name: 'Aranmula Sacred Metal Mirror (Val-Kannadi)',
    state: 'Kerala',
    region: 'Aranmula, Pathanamthitta',
    category: 'Metalcraft & Filigree',
    price: 18200,
    artisanName: 'Shree Krishna Viswakarma',
    cooperative: 'Aranmula Metal Mirror Heritage Trust',
    giTagNumber: 'GI/KL/MET/0001',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
    description: 'World-renowned front-surface reflective bronze mirror cast using hereditary mud-mould formulas, set in brass filigree frame.',
    provenanceDetails: {
      material: 'Proprietary tin-copper alloy (Panchaloha basis)',
      technique: 'Lost-wax casting and manual jute-powder polishing',
      timeToCreate: '24 days polishing',
      blockchainHash: '0x1a77..3c4d'
    },
    inStock: true,
    featured: true
  },
  {
    id: 'craft-kolhapuri-07',
    name: 'Kolhapuri Vegetable-Tanned Leather Chappals',
    state: 'Maharashtra',
    region: 'Kolhapur & Sangli',
    category: 'Leather & Footwear',
    price: 2800,
    artisanName: 'Kolhapur Artisans Collective',
    cooperative: 'GI-Registered Leather Cluster (Illustrative)',
    giTagNumber: 'GI/MH/FTW/0045',
    image: '',
    description: 'Traditional hand-stitched, vegetable-tanned leather footwear braided using bark extracts without metal nails (demo catalog entry; verify exact sizing & pricing before purchase).',
    provenanceDetails: {
      material: 'Vegetable-tanned leather, natural cord stitching',
      technique: 'Hand cutting, braiding, and sole stitching',
      timeToCreate: '5–7 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-bandhani-08',
    name: 'Bandhani & Bagru Natural-Dye Textile Stole',
    state: 'Rajasthan',
    region: 'Jaipur & Sikar',
    category: 'Textiles & Handloom',
    price: 4200,
    artisanName: 'Rajasthani Textile Guild',
    cooperative: 'Chhipa & Bandhej Craft Cluster (Illustrative)',
    giTagNumber: 'GI/RJ/TEX/0019',
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80',
    description: 'Hand-blocked and resist-dyed cotton-silk stole colored with natural indigo, pomegranate rind, and iron mordants (demo catalog item).',
    provenanceDetails: {
      material: 'Handspun cotton-silk, vegetable dyes',
      technique: 'Dabu mud-resist / carved teak block printing',
      timeToCreate: '10–14 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-kantha-09',
    name: 'Nakshi Kantha Hand-Stitched Heritage Stole',
    state: 'West Bengal',
    region: 'Bolpur, Birbhum',
    category: 'Textiles & Handloom',
    price: 5400,
    artisanName: 'Birbhum Women’s Stitch Collective',
    cooperative: 'Shantiniketan Rural Craft Guild (Illustrative)',
    giTagNumber: 'GI/WB/TEX/0012',
    image: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80',
    description: 'Fine running-stitch narrative embroidery depicting floral, lotus, and pastoral motifs associated with rural Bengal (demo catalog item).',
    provenanceDetails: {
      material: 'Tussar/cotton base, cotton embroidery threads',
      technique: 'Hand-done Nakshi Kantha running stitch',
      timeToCreate: '20–30 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: true
  },
  {
    id: 'craft-terracotta-10',
    name: 'Bishnupur Terracotta Decorative Relief Panel',
    state: 'West Bengal',
    region: 'Bishnupur, Bankura',
    category: 'Pottery & Ceramics',
    price: 3600,
    artisanName: 'Bankura Terracotta Artisans',
    cooperative: 'Panchmura Craft Cluster (Illustrative)',
    giTagNumber: 'GI/WB/TER/0078',
    image: '',
    description: 'Kiln-fired clay decorative plaque inspired by the 17th-century Malla temple friezes of Bishnupur (demo catalog item).',
    provenanceDetails: {
      material: 'Alluvial river clay, natural red ochre slip',
      technique: 'Hand-carved wet clay and kiln firing',
      timeToCreate: '10 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-kanchipuram-11',
    name: 'Kanchipuram Korvai Mulberry Silk Saree',
    state: 'Tamil Nadu',
    region: 'Kanchipuram',
    category: 'Textiles & Handloom',
    price: 28500,
    artisanName: 'Kanchipuram Weavers Cluster',
    cooperative: 'Kanchipuram Silk Cooperative (Illustrative)',
    giTagNumber: 'GI/TN/TEX/0002',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
    description: 'Three-ply mulberry silk saree featuring contrast korvai interlocking border inspired by Pallava and Chola temple motifs (demo catalog item).',
    provenanceDetails: {
      material: 'Mulberry silk, zari border threads',
      technique: 'Two-weaver pit-loom korvai interlocking',
      timeToCreate: '25–40 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: true
  },
  {
    id: 'craft-swamimalai-12',
    name: 'Swamimalai Lost-Wax Bronze Lamp Icon',
    state: 'Tamil Nadu',
    region: 'Swamimalai, Thanjavur',
    category: 'Metalcraft & Filigree',
    price: 12400,
    artisanName: 'Swamimalai Sthapati Guild',
    cooperative: 'Kaveri Bronze Artisans (Illustrative)',
    giTagNumber: 'GI/TN/MET/0023',
    image: '',
    description: 'Traditional cire-perdue bronze craft sculpted in the proportion canons of the Shilpa Shastras (demo catalog item).',
    provenanceDetails: {
      material: 'Traditional brass/bronze alloy',
      technique: 'Madhuchista Vidhana (lost-wax casting)',
      timeToCreate: '18 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-ajrakh-13',
    name: 'Ajrakhpur Natural Indigo Block-Print Dupatta',
    state: 'Gujarat',
    region: 'Ajrakhpur, Kutch',
    category: 'Textiles & Handloom',
    price: 5800,
    artisanName: 'Kutch Ajrakh Printmakers',
    cooperative: 'Ajrakhpur Artisans Cluster (Illustrative)',
    giTagNumber: 'GI/GJ/TEX/0047',
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80',
    description: 'Geometric block-printed modal silk using multi-stage natural indigo, madder, and mineral resist processes (demo catalog item).',
    provenanceDetails: {
      material: 'Modal silk, indigo & madder natural dyes',
      technique: '16-step Ajrakh resist block printing',
      timeToCreate: '14–21 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-muga-14',
    name: 'Sualkuchi Assam Muga Silk Mekhela Stole',
    state: 'Assam',
    region: 'Sualkuchi, Kamrup',
    category: 'Textiles & Handloom',
    price: 16800,
    artisanName: 'Sualkuchi Weaving Cluster',
    cooperative: 'Brahmaputra Silk Collective (Illustrative)',
    giTagNumber: 'GI/AS/TEX/0001',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
    description: 'Natural golden-sheen Muga wild silk handwoven with traditional Assamese floral motifs (demo catalog item).',
    provenanceDetails: {
      material: 'Endemic Assam Muga silk (Antheraea assamensis)',
      technique: 'Traditional throw-shuttle handloom',
      timeToCreate: '20–30 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-bidri-15',
    name: 'Bidar Silver-Inlay Bidriware Tabletop Box',
    state: 'Karnataka',
    region: 'Bidar',
    category: 'Metalcraft & Filigree',
    price: 9200,
    artisanName: 'Bidar Metalwork Artisans',
    cooperative: 'Bidriware Craft Guild (Illustrative)',
    giTagNumber: 'GI/KA/MET/0015',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
    description: 'Blackened zinc-copper alloy box inlaid with fine silver geometric and floral motifs using Bidar fort soil oxidation (demo catalog item).',
    provenanceDetails: {
      material: 'Zinc-copper alloy, fine silver wire inlay',
      technique: 'Casting, engraving, inlay & soil oxidation',
      timeToCreate: '12–16 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-pattachitra-16',
    name: 'Raghurajpur Pattachitra Narrative Scroll',
    state: 'Odisha',
    region: 'Raghurajpur, Puri',
    category: 'Folk Painting',
    price: 6800,
    artisanName: 'Chitrakar Painting Collective',
    cooperative: 'Raghurajpur Heritage Cluster (Illustrative)',
    giTagNumber: 'GI/OD/ART/0010',
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80',
    description: 'Chalk-and-tamarind coated cloth scroll depicting classical Odia iconography in mineral and lampblack pigments (demo catalog item).',
    provenanceDetails: {
      material: 'Cotton cloth, tamarind gum, mineral pigments',
      technique: 'Fine brushwork Pattachitra scroll painting',
      timeToCreate: '14–20 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-pashmina-05',
    name: 'Ladakh-Kashmir Hand-Spun Pashmina Stole',
    state: 'Jammu and Kashmir',
    region: 'Downtown Srinagar',
    category: 'Textiles & Handloom',
    price: 24800,
    artisanName: 'Srinagar Pashmina Cluster',
    cooperative: 'Kashmir Artisan Cluster (Illustrative)',
    giTagNumber: 'GI/JK/TEX/0046',
    image: 'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&q=80',
    description: 'Hand-spun Changthangi mountain fleece woven on traditional wooden handlooms (demo catalog item; GI verification applies to certified retail lots).',
    provenanceDetails: {
      material: 'Changthangi Cashmere wool',
      technique: 'Hand charkha spinning & handloom weaving',
      timeToCreate: '35 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  },
  {
    id: 'craft-tarakasi-06',
    name: 'Cuttack Silver Filigree Peacock Vessel',
    state: 'Odisha',
    region: 'Naya Sadak, Cuttack',
    category: 'Metalcraft & Filigree',
    price: 15600,
    artisanName: 'Cuttack Tarakasi Artisans',
    cooperative: 'Cuttack Tarakasi Cluster (Illustrative)',
    giTagNumber: 'GI/OD/MET/0038',
    image: '',
    description: 'Fine silver wires drawn, crimped, and soldered into decorative motifs preserving Odia Tarakasi metalwork (demo catalog item).',
    provenanceDetails: {
      material: 'Fine silver wire',
      technique: 'Tarakasi wire drawing and hand flame soldering',
      timeToCreate: '21 days',
      blockchainHash: 'Demo Catalog Entry'
    },
    inStock: true,
    featured: false
  }
];

export const HISTORICAL_DYNASTIES = [
  {
    name: 'Chola Dynasty',
    period: '848 – 1279 CE',
    capital: 'Thanjavur & Gangaikonda Cholapuram',
    legacy: 'Monumental Dravidian granite vimanas, lost-wax sacred bronze Nataraja sculptures, and maritime trade reaching Southeast Asia.',
    keyMonuments: ['Brihadisvara Temple (Thanjavur)', 'Airavatesvara (Darasuram)']
  },
  {
    name: 'Maratha Empire',
    period: '1674 – 1818 CE',
    capital: 'Raigad & Satara',
    legacy: 'Guerrilla hill defense architecture, rock-hewn sea fortresses with underwater bastions, naval admiralty under Kanhoji Angre.',
    keyMonuments: ['Raigad Fort', 'Sindhudurg Sea Fort', 'Shivneri']
  },
  {
    name: 'Rashtrakuta & Vakataka',
    period: '250 – 982 CE',
    capital: 'Manyakheta & Vatsagulma',
    legacy: 'Peak of monolithic rock carving in basalt. Carved the world’s largest monolithic temple (Kailasa Cave 16) out of a cliff face.',
    keyMonuments: ['Kailasa Temple (Ellora)', 'Ajanta Viharas']
  },
  {
    name: 'Vijayanagara Empire',
    period: '1336 – 1646 CE',
    capital: 'Hampi (Vijayanagara)',
    legacy: 'Musical pillar mandapas, stone chariots, immense stepped tanks, and multi-faith civil architecture.',
    keyMonuments: ['Virupaksha Temple', 'Vitthala Stone Chariot', 'Lotus Mahal']
  },
  {
    name: 'Mughal & Rajput Dynasties',
    period: '1526 – 1857 CE',
    capital: 'Agra, Delhi, Jaipur, Jodhpur',
    legacy: 'Symmetric Persian charbagh gardens, red sandstone-white marble inlay, jali fretwork screens, and royal desert citadels.',
    keyMonuments: ['Mehrangarh Fort', 'Taj Mahal', 'Amber Palace', 'Fatehpur Sikri']
  }
];

export const TOUR_ROUTES: TourRoute[] = [
  {
    id: 'tour-maratha-forts',
    title: 'The Great Maratha Fortress Trail',
    region: 'Western Ghats, Maharashtra',
    duration: '7 Days • 6 Nights',
    statesCovered: ['Maharashtra'],
    highlights: ['Raigad Citadel Cable Car', 'Sindhudurg Under-Sea Coral Bastions', 'Shivneri Birthplace Cave', 'Pratapgad Battle Ramparts'],
    theme: 'Military Landscape & High-Altitude Trekking',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHQQi7Jy19X7t_NnwGTGgMnpdfFdTj3_MN9oFDOiWq5F7pxa5hOPRDfjTjTsnUvCmBfcLwNL6sfUBeEQ2J9YEoh_8NWsVXJHhshdnv42xBhI1CMLB02aA08RLGYRq8-p62u6RcMGKsM6YPlSpHtNMvGsc5L5JrZ-WUdL8DrweBaQgD6_p-mR6qO2SR1XgTG3GQEdpaj3v04YcvK8KzAI5mJCkf1tGs5CXW-euJTqk_5z0A0VvIbURPLw',
    description: 'Scale the sheer basalt escarpments where Chhatrapati Shivaji built self-sustaining mountain citadels with rain reservoirs.'
  },
  {
    id: 'tour-chola-dravida',
    title: 'Great Living Chola & Sangam Circuit',
    region: 'Kaveri Delta, Tamil Nadu',
    duration: '8 Days • 7 Nights',
    statesCovered: ['Tamil Nadu'],
    highlights: ['Thanjavur 216ft Granite Vimana', 'Swamimalai Lost-Wax Bronze Foundry', 'Kanchipuram Silk Pits', 'Madurai Meenakshi Night Ceremony'],
    theme: 'Sacred Architecture & Living Epigraphy',
    image: 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=600&q=80',
    description: 'Immerse in the thousand-year-old living Shaivite temples where Sanskrit-Tamil chants have continued uninterrupted since 1010 CE.'
  },
  {
    id: 'tour-thar-royal',
    title: 'Thar Desert Citadels & Artisan Oasis',
    region: 'Marwar & Mewar, Rajasthan',
    duration: '9 Days • 8 Nights',
    statesCovered: ['Rajasthan'],
    highlights: ['Mehrangarh Sunset Jharokhas', 'Jaisalmer Living Yellow Sandstone Fort', 'Bagru Dabu Indigo Vats', 'Bundi Chand Baori Stepwell'],
    theme: 'Desert Forts, Water Engineering & Block Printing',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC9DDRhwmHz8XRGShujM_nkK_kOK_7pzPcvWXUVatdmSsKkMOyPyhc_q7t1xIrr5U0dOFQGlLF6RVL3jlEyOUGcQT7-p56S3OfIjqNZVgg0azRzKH7WlIpqLoM_aGPOjyKMgumIrMo7vsaaz4JkEZRDnrtjFTKi4W6hPrSfer8k4OU5MkbgueKT7N_OnP7PoqTkZCxEB4hJ7bEaBR6msobEDq8X-xO0Qa_0m4UBjeT4JpPS-Ob8_zPrfg',
    description: 'Traverse the ancient caravan silk routes from Jaipur through the royal blue lanes of Jodhpur into the golden sands of Jaisalmer.'
  },
  {
    id: 'tour-kerala-sanctuary',
    title: 'Malabar Sacred Groves & Classical Arts',
    region: 'Malabar Coast & Ghats, Kerala',
    duration: '6 Days • 5 Nights',
    statesCovered: ['Kerala'],
    highlights: ['Kannur Nocturnal Theyyam Ritual', 'Aranmula Mirror Metallurgy Studio', 'Kalamandalam Kathakali Gurukulam', 'Wayanad Edakkal Prehistoric Petroglyphs'],
    theme: 'Intangible Living Heritage & Ancient Healing',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKedschh_mtrheuAMpUScWC8pzPLHVthcPzcQWEbRq6JR3ZDzU5EUPc6nh-20pwA6QoFeB2KQYqAlQnf5waCNLvPStkw07MJv_jhULoB7byHVsQH048-GTLBF0WDZFjJ2XylLeHyy3ZrA5DCmMs2yC4qKjJZKjaDIrbCj_HdA_Ry659keJmmnCMESArIzedvrE0nCPPxVcPTN30_Y96khhNUZAWezwKGwpWkgol2ZfVTNG5zERi-mjRQ',
    description: 'Experience nocturnal oracle trances in sacred groves, master Kalaripayattu defense posture, and backwater temple acoustics.'
  }
];

export const HERITAGE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Which monolithic rock-cut marvel at Ellora Caves was carved top-down from a single volcanic basalt cliff?",
    options: [
      "Cave 10 (Visvakarma Chaitya)",
      "Cave 16 (Kailasa Temple)",
      "Cave 29 (Dhumar Lena)",
      "Cave 32 (Indra Sabha)"
    ],
    correctAnswer: 1,
    explanation: "Kailasa Temple (Cave 16) was excavated top-down during the Rashtrakuta Dynasty under King Krishna I. Archaeologists estimate that over 200,000 tonnes of basalt rock were manually chiseled away without modern scaffolding.",
    curatorInsight: "It is the largest monolithic rock excavation on Earth, designed to replicate Mount Kailash in the Himalayas."
  },
  {
    id: 2,
    question: "What unique metallurgical feature distinguishes the sacred Aranmula Kannadi mirror of Kerala from conventional mirrors?",
    options: [
      "It uses optical crystal silica from the Arabian sea",
      "It reflects from the front surface of a copper-tin bronze alloy without secondary glass refraction",
      "It is plated in silver leaf with botanical lacquers",
      "It was designed using concave gold leaf from Travancore vaults"
    ],
    correctAnswer: 1,
    explanation: "Conventional mirrors are second-surface mirrors where light travels through glass to hit a silvered back layer, creating a slight double reflection. Aranmula Kannadi is cast from a secret bronze alloy and polished until the metal front itself reflects light directly without distortion.",
    curatorInsight: "The metallurgical secret is safeguarded within the Viswakarma family guild in Aranmula."
  },
  {
    id: 3,
    question: "Which 11th-century Chola monarch commissioned the monumental Brihadisvara Temple at Thanjavur?",
    options: [
      "Rajendra Chola I",
      "Rajaraja Chola I",
      "Kulothunga Chola I",
      "Parantaka Chola I"
    ],
    correctAnswer: 1,
    explanation: "Rajaraja Chola I commissioned the Brihadisvara Temple (Peruvudaiyar Kovil), consecrated in 1010 CE to celebrate his sovereign imperial hegemony across the Kaveri basin and beyond.",
    curatorInsight: "The temple's shadow never falls completely outside its plinth at noon during certain solstices due to its tapered architectural geometry."
  },
  {
    id: 4,
    question: "The ancient mud-resist indigo hand-block printing technique of Rajasthan using harda fruit mordant is called:",
    options: [
      "Kalamkari",
      "Dabu / Bagru Print",
      "Bandhani Tie",
      "Ajrakh Sanganeri"
    ],
    correctAnswer: 1,
    explanation: "Dabu is a mud-resist printing technique practiced by the Chhipa community in Bagru, where a paste of clay, lime, and gum is pressed with wooden blocks before dipping in deep natural indigo vats.",
    curatorInsight: "The clay cracks naturally during sun-drying, creating delicate vein-like veins of dye known as kankari."
  },
  {
    id: 5,
    question: "How many hill fortresses of Rajasthan are collectively inscribed as a single serial UNESCO World Heritage site?",
    options: [
      "4 Forts",
      "6 Forts",
      "9 Forts",
      "12 Forts"
    ],
    correctAnswer: 1,
    explanation: "The 6 Hill Forts of Rajasthan are Chittorgarh, Kumbhalgarh, Ranthambore, Gagron, Amber (Amer), and Jaisalmer, representing the architectural zenith of Rajput military landscape architecture.",
    curatorInsight: "Kumbhalgarh features the second-longest continuous fortification wall in the world after the Great Wall of China, stretching over 36 kilometers."
  },
  {
    id: 6,
    question: "In Warli tribal painting from Maharashtra, what elemental materials are traditionally used to create the white pigment?",
    options: [
      "Crushed marble dust and water",
      "Finely ground rice paste mixed with water and natural gum",
      "Gypsum plaster and lime",
      "Chalk mixed with goat milk"
    ],
    correctAnswer: 1,
    explanation: "Warli artists use a paste of ground rice flour blended with water and tree gum as binding agent, applied onto mud-and-cowdung washed walls using a chewed bamboo stick.",
    curatorInsight: "The central motif is typically the Tarpa dance, where dancers clasp hands and spiral outwards to symbolize the circle of cosmic life."
  }
];

export const FIELD_DISPATCHES = [
  {
    id: 'dispatch-1',
    region: 'Maharashtra',
    category: 'Conservation Update',
    title: 'Maratha Military Landscapes Serial UNESCO Nomination',
    content: 'Twelve historic hill, forest, and coastal forts — including Raigad, Rajgad, Pratapgad, and Sindhudurg — represent India’s serial defense architecture nomination.',
    time: 'Archival Note',
    source: 'UNESCO / ASI Reference'
  },
  {
    id: 'dispatch-2',
    region: 'Rajasthan',
    category: 'Artisan Guild Note',
    title: 'Natural Indigo & Dabu Mud-Resist Hand-Block Traditions',
    content: 'Chhipa artisan families in Bagru preserve vegetable-dye mud-resist printing processes recognized under India’s Geographical Indication registry.',
    time: 'Cultural Archive',
    source: 'GI Registry Reference'
  },
  {
    id: 'dispatch-3',
    region: 'Odisha',
    category: 'Living Intangibles',
    title: 'Raghurajpur Pattachitra Heritage Village Guilds',
    content: 'Every household in the heritage village now onboarded with individual digital certificates of origin on palm leaf scrolls, ensuring zero fake replicas.',
    time: '3 days ago',
    source: 'Ethical Provenance Pledge'
  }
];
