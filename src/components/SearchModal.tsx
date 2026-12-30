import React, { useState, useEffect, useMemo, useRef } from 'react';
import { STATES_DATA, MARKETPLACE_ITEMS, HISTORICAL_DYNASTIES } from '../data/heritageData.ts';
import { 
  Search, 
  X, 
  MapPin, 
  ShieldCheck, 
  Landmark, 
  ArrowRight, 
  Sparkles, 
  BookOpen, 
  Layers, 
  History,
  CornerDownLeft
} from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectState: (stateName: string, monumentName?: string) => void;
  onSelectTab: (tabId: string) => void;
  onOpenAIModal?: (prompt?: string) => void;
  initialQuery?: string;
}

type SearchCategory = 'all' | 'monuments' | 'states' | 'crafts' | 'dynasties';

interface MonumentResult {
  type: 'monument';
  id: string;
  name: string;
  state: string;
  category: string;
  era: string;
  description?: string;
}

interface StateResult {
  type: 'state';
  id: string;
  name: string;
  region: string;
  unescoSites: string;
  capital: string;
  epigraph: string;
}

interface CraftResult {
  type: 'craft';
  id: string;
  name: string;
  state: string;
  category: string;
  price: number;
  artisan: string;
  giTag: string;
  image?: string;
}

interface DynastyResult {
  type: 'dynasty';
  id: string;
  name: string;
  period: string;
  capital: string;
  legacy: string;
}

type SearchItem = MonumentResult | StateResult | CraftResult | DynastyResult;

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectState,
  onSelectTab,
  onOpenAIModal,
  initialQuery = '',
}) => {
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync initial query when opened or changed
  useEffect(() => {
    if (isOpen) {
      if (initialQuery) {
        setSearchTerm(initialQuery);
      }
      setSelectedIndex(0);
      document.body.style.overflow = 'hidden';
      const timer = setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 60);
      return () => {
        document.body.style.overflow = '';
        clearTimeout(timer);
      };
    } else {
      document.body.style.overflow = '';
      setSearchTerm('');
      setSelectedIndex(0);
      setActiveCategory('all');
    }
  }, [isOpen, initialQuery]);

  // Handle escape & keyboard listeners
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const cleanTerm = (searchTerm || '').trim().toLowerCase();

  // Search results computed unconditionally to strictly follow Rules of Hooks
  const searchResults = useMemo(() => {
    if (!cleanTerm) {
      return {
        monuments: [] as MonumentResult[],
        states: [] as StateResult[],
        crafts: [] as CraftResult[],
        dynasties: [] as DynastyResult[],
        filteredList: [] as SearchItem[],
        totalCount: 0,
      };
    }

    // 1. Search Monuments & Architectural Landmarks
    const monuments: MonumentResult[] = [];
    const knownCuratedMonuments = [
      { name: 'Ajanta Caves', state: 'Maharashtra', category: 'Rock-Cut Buddhist Monasteries (UNESCO)', era: '2nd c. BCE – 5th c. CE' },
      { name: 'Ellora Caves (Kailasa Temple)', state: 'Maharashtra', category: 'Monolithic Basalt Temple (UNESCO)', era: '6th – 10th c. CE' },
      { name: 'Raigad Fort Citadel', state: 'Maharashtra', category: 'Sovereign Mountain Fortress', era: '17th c. CE' },
      { name: 'Amber Fort & Palace', state: 'Rajasthan', category: 'Rajput Citadel & Mirror Palace', era: '16th c. CE' },
      { name: 'Hawa Mahal', state: 'Rajasthan', category: 'Palace of Winds', era: '1799 CE' },
      { name: 'Mehrangarh Fort', state: 'Rajasthan', category: 'Invincible Sandstone Citadel', era: '15th c. CE' },
      { name: 'Brihadisvara Temple', state: 'Tamil Nadu', category: 'Great Living Chola Temple (UNESCO)', era: '1010 CE' },
      { name: 'Shore Temple (Mamallapuram)', state: 'Tamil Nadu', category: 'Pallava Structural Temple (UNESCO)', era: '8th c. CE' },
      { name: 'Sun Temple Konark', state: 'Odisha', category: 'Black Pagoda Chariot Temple (UNESCO)', era: '13th c. CE' },
      { name: 'Khajuraho Group of Monuments', state: 'Madhya Pradesh', category: 'Chandela Nagara Temples (UNESCO)', era: '950 – 1050 CE' },
      { name: 'Hampi Virupaksha Temple & Ruins', state: 'Karnataka', category: 'Vijayanagara Capital (UNESCO)', era: '14th c. CE' },
      { name: 'Padmanabhaswamy Temple', state: 'Kerala', category: 'Travancore Dravidian Granite Sanctum', era: '8th – 18th c. CE' },
      { name: 'Bishnupur Terracotta Temples', state: 'West Bengal', category: 'Bengal Chala Terracotta Shrines', era: '17th c. CE' },
      { name: 'Martand Sun Temple', state: 'Jammu and Kashmir', category: 'Classical Kashmiri Limestone Colonnade', era: '8th c. CE' },
      { name: 'Rani ki Vav Stepwell', state: 'Gujarat', category: 'Subterranean Inverted Temple (UNESCO)', era: '11th c. CE' },
    ];

    knownCuratedMonuments.forEach((m, idx) => {
      const match = m.name.toLowerCase().includes(cleanTerm) ||
        m.state.toLowerCase().includes(cleanTerm) ||
        m.category.toLowerCase().includes(cleanTerm) ||
        m.era.toLowerCase().includes(cleanTerm);
      if (match) {
        monuments.push({
          type: 'monument',
          id: `curated-mon-${idx}`,
          name: m.name,
          state: m.state,
          category: m.category,
          era: m.era,
        });
      }
    });

    // Also search state featured monuments
    Object.values(STATES_DATA).forEach((s) => {
      if (s?.featuredMonuments && Array.isArray(s.featuredMonuments)) {
        s.featuredMonuments.forEach((fm, fIdx) => {
          const alreadyAdded = monuments.some(
            (existing) => existing.name.toLowerCase() === (fm?.name || '').toLowerCase()
          );
          if (!alreadyAdded) {
            const match = (fm?.name || '').toLowerCase().includes(cleanTerm) ||
              (fm?.description || '').toLowerCase().includes(cleanTerm) ||
              (fm?.architecture || '').toLowerCase().includes(cleanTerm) ||
              s.name.toLowerCase().includes(cleanTerm);
            if (match) {
              monuments.push({
                type: 'monument',
                id: `state-mon-${s.id}-${fIdx}`,
                name: fm.name,
                state: s.name,
                category: fm.architecture || 'Heritage Landmark',
                era: fm.era || 'Classical Heritage',
                description: fm.description,
              });
            }
          }
        });
      }
    });

    // 2. Search States & Territories
    const states: StateResult[] = [];
    Object.values(STATES_DATA).forEach((s) => {
      if (!s) return;
      const match = (s.name || '').toLowerCase().includes(cleanTerm) ||
        (s.region || '').toLowerCase().includes(cleanTerm) ||
        (s.epigraph || '').toLowerCase().includes(cleanTerm) ||
        (s.capital || '').toLowerCase().includes(cleanTerm);
      if (match) {
        states.push({
          type: 'state',
          id: `state-${s.id}`,
          name: s.name,
          region: s.region || 'Heritage Region',
          unescoSites: s.unescoSites || 'Key Heritage Sites',
          capital: s.capital || '',
          epigraph: s.epigraph || '',
        });
      }
    });

    // 3. Search GI Registered Crafts
    const crafts: CraftResult[] = [];
    (MARKETPLACE_ITEMS || []).forEach((c) => {
      if (!c) return;
      const match = (c.name || '').toLowerCase().includes(cleanTerm) ||
        (c.state || '').toLowerCase().includes(cleanTerm) ||
        (c.category || '').toLowerCase().includes(cleanTerm) ||
        (c.artisanName || '').toLowerCase().includes(cleanTerm) ||
        (c.description || '').toLowerCase().includes(cleanTerm);
      if (match) {
        crafts.push({
          type: 'craft',
          id: c.id,
          name: c.name,
          state: c.state,
          category: c.category,
          price: c.price,
          artisan: c.artisanName,
          giTag: c.giTagNumber,
          image: c.image,
        });
      }
    });

    // 4. Search Dynasties
    const dynasties: DynastyResult[] = [];
    (HISTORICAL_DYNASTIES || []).forEach((d, dIdx) => {
      if (!d) return;
      const match = (d.name || '').toLowerCase().includes(cleanTerm) ||
        (d.capital || '').toLowerCase().includes(cleanTerm) ||
        (d.legacy || '').toLowerCase().includes(cleanTerm);
      if (match) {
        dynasties.push({
          type: 'dynasty',
          id: `dynasty-${dIdx}`,
          name: d.name,
          period: d.period,
          capital: d.capital,
          legacy: d.legacy,
        });
      }
    });

    // Combine list according to activeCategory
    let filteredList: SearchItem[] = [];
    if (activeCategory === 'monuments') filteredList = [...monuments];
    else if (activeCategory === 'states') filteredList = [...states];
    else if (activeCategory === 'crafts') filteredList = [...crafts];
    else if (activeCategory === 'dynasties') filteredList = [...dynasties];
    else filteredList = [...monuments, ...states, ...crafts, ...dynasties];

    const totalCount = monuments.length + states.length + crafts.length + dynasties.length;

    return {
      monuments,
      states,
      crafts,
      dynasties,
      filteredList,
      totalCount,
    };
  }, [cleanTerm, activeCategory]);

  // Safe early exit AFTER hooks
  if (!isOpen) {
    return null;
  }

  const handleItemSelect = (item: SearchItem) => {
    if (item.type === 'monument') {
      onSelectState(item.state, item.name);
      onClose();
    } else if (item.type === 'state') {
      onSelectState(item.name);
      onClose();
    } else if (item.type === 'craft') {
      onSelectTab('shop-marketplace');
      onClose();
    } else if (item.type === 'dynasty') {
      onSelectTab('heritage-and-history');
      onClose();
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchResults.filteredList.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => 
        prev < searchResults.filteredList.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => 
        prev > 0 ? prev - 1 : searchResults.filteredList.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const currentItem = searchResults.filteredList[selectedIndex] || searchResults.filteredList[0];
      if (currentItem) {
        handleItemSelect(currentItem);
      }
    }
  };

  const curatedTags = [
    'Ajanta Caves',
    'Kailasa Temple',
    'Raigad Fort',
    'Brihadisvara',
    'Paithani Silk',
    'Hampi Ruins',
    'Aranmula Mirror',
    'Chola Bronzes',
    'Sun Temple Konark',
    'Mehrangarh'
  ];

  return (
    <div 
      className="fixed inset-0 z-[1200] flex items-start justify-center pt-14 sm:pt-20 px-3 sm:px-4 bg-black/60 dark:bg-black/80 backdrop-blur-md animate-in fade-in transition-all duration-200"
      onClick={(e) => {
        // Clicking backdrop directly closes the search modal
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Heritage Search Console"
    >
      <div 
        className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-[#fff8f3] dark:bg-[#181210] border border-[#dec0b7] dark:border-[#43352f] shadow-2xl overflow-hidden flex flex-col text-[#1d1b18] dark:text-[#f6efe9] transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-3.5 sm:p-4 border-b border-[#dec0b7]/40 dark:border-[#43352f]/50 flex items-center gap-3 bg-[#f9f2ed] dark:bg-[#201815]">
          <Search className="w-5 h-5 text-[#9f3c16] dark:text-[#ff8b66] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search monuments, caves, GI crafts, dynasties, states..."
            className="flex-1 bg-transparent text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a] dark:placeholder:text-[#a8978e] text-[15px] sm:text-[16px] focus:outline-none"
          />

          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                inputRef.current?.focus();
              }}
              title="Clear search"
              className="p-1 rounded-full text-[#8a726a] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] hover:bg-[#ede7e2] dark:hover:bg-[#2e231e] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <div className="hidden sm:flex items-center gap-1.5 shrink-0 pl-1">
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#ede7e2] dark:bg-[#2b211c] text-[#8a726a] dark:text-[#beada4] border border-[#dec0b7]/50 dark:border-[#43352f]/60">
              ESC
            </kbd>
          </div>

          <button
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2e231e] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Tabs (when searching) */}
        {cleanTerm && (
          <div className="px-4 py-2 border-b border-[#dec0b7]/30 dark:border-[#43352f]/40 bg-[#fbf5f0] dark:bg-[#1c1513] flex items-center gap-1.5 overflow-x-auto text-[12px]">
            <button
              onClick={() => {
                setActiveCategory('all');
                setSelectedIndex(0);
              }}
              className={`px-3 py-1 rounded-full font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeCategory === 'all'
                  ? 'bg-[#9f3c16] text-white shadow-xs'
                  : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2a201c]'
              }`}
            >
              All ({searchResults.totalCount})
            </button>
            <button
              onClick={() => {
                setActiveCategory('monuments');
                setSelectedIndex(0);
              }}
              className={`px-3 py-1 rounded-full font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeCategory === 'monuments'
                  ? 'bg-[#9f3c16] text-white shadow-xs'
                  : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2a201c]'
              }`}
            >
              Monuments ({searchResults.monuments.length})
            </button>
            <button
              onClick={() => {
                setActiveCategory('states');
                setSelectedIndex(0);
              }}
              className={`px-3 py-1 rounded-full font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeCategory === 'states'
                  ? 'bg-[#9f3c16] text-white shadow-xs'
                  : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2a201c]'
              }`}
            >
              States ({searchResults.states.length})
            </button>
            <button
              onClick={() => {
                setActiveCategory('crafts');
                setSelectedIndex(0);
              }}
              className={`px-3 py-1 rounded-full font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeCategory === 'crafts'
                  ? 'bg-[#9f3c16] text-white shadow-xs'
                  : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2a201c]'
              }`}
            >
              GI Crafts ({searchResults.crafts.length})
            </button>
            <button
              onClick={() => {
                setActiveCategory('dynasties');
                setSelectedIndex(0);
              }}
              className={`px-3 py-1 rounded-full font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeCategory === 'dynasties'
                  ? 'bg-[#9f3c16] text-white shadow-xs'
                  : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2a201c]'
              }`}
            >
              Dynasties ({searchResults.dynasties.length})
            </button>
          </div>
        )}

        {/* Results / Content Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 max-h-[60vh]">
          {/* Zero-State: Show curated popular tags & hints when empty */}
          {!cleanTerm ? (
            <div className="flex flex-col gap-5 py-2">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-[#9f3c16] dark:text-[#ff8b66] font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Curated Historical Explorations
                  </span>
                  <span className="text-[11px] text-[#8a726a] dark:text-[#a8978e]">Click to query</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {curatedTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSearchTerm(tag);
                        inputRef.current?.focus();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] hover:bg-[#f2e6dc] dark:hover:bg-[#2e231e] text-[#1d1b18] dark:text-[#f6efe9] text-[12px] font-medium transition-colors cursor-pointer border border-[#dec0b7]/40 dark:border-[#43352f]/50 hover:border-[#9f3c16]/30 flex items-center gap-1.5"
                    >
                      <span>{tag}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Navigation Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40">
                <button
                  onClick={() => {
                    onSelectTab('explore-map');
                    onClose();
                  }}
                  className="p-3 rounded-xl bg-[#f9f2ed]/60 dark:bg-[#201815]/60 hover:bg-[#f9f2ed] dark:hover:bg-[#201815] border border-[#dec0b7]/30 dark:border-[#43352f]/40 text-left transition-all cursor-pointer flex flex-col gap-1"
                >
                  <div className="flex items-center gap-2 text-[#9f3c16] dark:text-[#ff8b66]">
                    <MapPin className="w-4 h-4" />
                    <span className="font-serif text-[13px] font-bold">Interactive Map</span>
                  </div>
                  <span className="text-[11px] text-[#57423b] dark:text-[#d6c6be]">Explore all 36 Indian states & union territories</span>
                </button>

                <button
                  onClick={() => {
                    onSelectTab('shop-marketplace');
                    onClose();
                  }}
                  className="p-3 rounded-xl bg-[#f9f2ed]/60 dark:bg-[#201815]/60 hover:bg-[#f9f2ed] dark:hover:bg-[#201815] border border-[#dec0b7]/30 dark:border-[#43352f]/40 text-left transition-all cursor-pointer flex flex-col gap-1"
                >
                  <div className="flex items-center gap-2 text-[#9f3c16] dark:text-[#ff8b66]">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="font-serif text-[13px] font-bold">GI Marketplace</span>
                  </div>
                  <span className="text-[11px] text-[#57423b] dark:text-[#d6c6be]">Discover verified artisan weaves and crafts</span>
                </button>

                <button
                  onClick={() => {
                    onSelectTab('heritage-and-history');
                    onClose();
                  }}
                  className="p-3 rounded-xl bg-[#f9f2ed]/60 dark:bg-[#201815]/60 hover:bg-[#f9f2ed] dark:hover:bg-[#201815] border border-[#dec0b7]/30 dark:border-[#43352f]/40 text-left transition-all cursor-pointer flex flex-col gap-1"
                >
                  <div className="flex items-center gap-2 text-[#9f3c16] dark:text-[#ff8b66]">
                    <Landmark className="w-4 h-4" />
                    <span className="font-serif text-[13px] font-bold">Dynasty Treatises</span>
                  </div>
                  <span className="text-[11px] text-[#57423b] dark:text-[#d6c6be]">Epigraphy, rock excavations and timelines</span>
                </button>
              </div>

              {/* Scholar AI Shortcut */}
              <div className="p-3 rounded-xl bg-[#ffdbcf]/40 dark:bg-[#3d1b10]/40 border border-[#9f3c16]/20 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0" />
                  <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                    Need deep excavation or ASI records? Talk directly to our Scholar AI.
                  </span>
                </div>
                <button
                  onClick={() => {
                    onClose();
                    onOpenAIModal?.();
                  }}
                  className="px-3 py-1 rounded-lg bg-[#9f3c16] text-white text-[11px] font-bold hover:bg-[#bf542c] shrink-0 cursor-pointer shadow-2xs"
                >
                  Open Scholar AI
                </button>
              </div>
            </div>
          ) : searchResults.filteredList.length === 0 ? (
            /* Empty Search Results */
            <div className="text-center py-12 px-4 flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#f3ede7] dark:bg-[#241c18] flex items-center justify-center text-[#8a726a] dark:text-[#a8978e]">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-serif text-[17px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                No direct archival records found for "{searchTerm}"
              </h4>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] max-w-md">
                Try searching by state (e.g. <em>Maharashtra</em>, <em>Tamil Nadu</em>), monument (e.g. <em>Ajanta</em>, <em>Brihadisvara</em>), or craft (e.g. <em>Paithani</em>, <em>Pashmina</em>).
              </p>
              {onOpenAIModal && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenAIModal(`Analyze and detail the cultural heritage aspects of "${searchTerm}" in Indian history`);
                  }}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-[#9f3c16] text-white text-[13px] font-bold hover:bg-[#bf542c] transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ask Heritage Scholar AI about "{searchTerm}" →</span>
                </button>
              )}
            </div>
          ) : (
            /* Results List */
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px] text-[#8a726a] dark:text-[#a8978e] px-1 pb-1">
                <span>Showing {searchResults.filteredList.length} matching records</span>
                <span className="hidden sm:inline">Use ↑↓ and ↵ to select</span>
              </div>

              {searchResults.filteredList.map((item, index) => {
                const isSelected = index === selectedIndex;

                if (item.type === 'monument') {
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemSelect(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between cursor-pointer border ${
                        isSelected
                          ? 'bg-[#f5e9df] dark:bg-[#281d18] border-[#9f3c16]/50 dark:border-[#ff8b66]/50 shadow-xs'
                          : 'bg-[#f9f2ed] dark:bg-[#201815] border-transparent hover:border-[#dec0b7]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66] flex items-center justify-center shrink-0">
                          <Landmark className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-serif text-[15px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                            {item.name}
                          </h4>
                          <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] truncate">
                            <span className="font-semibold text-[#8b4c00] dark:text-[#ffb778]">{item.state}</span>
                            <span className="mx-1.5">•</span>
                            <span>{item.category}</span>
                            {item.era && (
                              <>
                                <span className="mx-1.5">•</span>
                                <span className="text-[#8a726a] dark:text-[#a8978e]">{item.era}</span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-[#9f3c16] dark:text-[#ff8b66] font-semibold shrink-0 pl-2">
                        <span className="hidden sm:inline">View Dossier</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                }

                if (item.type === 'state') {
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemSelect(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between cursor-pointer border ${
                        isSelected
                          ? 'bg-[#f5e9df] dark:bg-[#281d18] border-[#9f3c16]/50 dark:border-[#ff8b66]/50 shadow-xs'
                          : 'bg-[#f9f2ed] dark:bg-[#201815] border-transparent hover:border-[#dec0b7]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#f0e4d7] dark:bg-[#31251f] text-[#8b4c00] dark:text-[#ffb778] flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif text-[15px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                              {item.name}
                            </h4>
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold uppercase bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66]">
                              State
                            </span>
                          </div>
                          <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] truncate">
                            <span>{item.region}</span>
                            {item.capital && (
                              <>
                                <span className="mx-1.5">•</span>
                                <span>Capitals: {item.capital}</span>
                              </>
                            )}
                            <span className="mx-1.5">•</span>
                            <span className="text-[#8a726a] dark:text-[#a8978e]">{item.unescoSites}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-[#8b4c00] dark:text-[#ffb778] font-semibold shrink-0 pl-2">
                        <span className="hidden sm:inline">Explore State</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                }

                if (item.type === 'craft') {
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemSelect(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between cursor-pointer border ${
                        isSelected
                          ? 'bg-[#f5e9df] dark:bg-[#281d18] border-[#9f3c16]/50 dark:border-[#ff8b66]/50 shadow-xs'
                          : 'bg-[#f9f2ed] dark:bg-[#201815] border-transparent hover:border-[#dec0b7]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff8b66] flex items-center justify-center shrink-0">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif text-[15px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                              {item.name}
                            </h4>
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[#ede7e2] dark:bg-[#2a201c] text-[#8a726a] dark:text-[#beada4]">
                              GI Certified
                            </span>
                          </div>
                          <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] truncate">
                            <span className="font-semibold text-[#8b4c00] dark:text-[#ffb778]">{item.state}</span>
                            <span className="mx-1.5">•</span>
                            <span>{item.category}</span>
                            <span className="mx-1.5">•</span>
                            <span className="text-[#8a726a] dark:text-[#a8978e]">{item.artisan}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0 pl-2">
                        <span className="text-[13px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[10px] text-[#8a726a] dark:text-[#a8978e]">In Marketplace</span>
                      </div>
                    </button>
                  );
                }

                if (item.type === 'dynasty') {
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemSelect(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between cursor-pointer border ${
                        isSelected
                          ? 'bg-[#f5e9df] dark:bg-[#281d18] border-[#9f3c16]/50 dark:border-[#ff8b66]/50 shadow-xs'
                          : 'bg-[#f9f2ed] dark:bg-[#201815] border-transparent hover:border-[#dec0b7]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#a53934] dark:text-[#ff8a82] flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-serif text-[15px] font-bold text-[#1d1b18] dark:text-[#f6efe9] truncate">
                            {item.name}
                          </h4>
                          <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] truncate">
                            <span>{item.period}</span>
                            <span className="mx-1.5">•</span>
                            <span>Capital: {item.capital}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-[#a53934] dark:text-[#ff8a82] font-semibold shrink-0 pl-2">
                        <span className="hidden sm:inline">Timeline</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                }

                return null;
              })}
            </div>
          )}
        </div>

        {/* Footer info bar */}
        <div className="p-3 bg-[#fbf5f0] dark:bg-[#1a1412] border-t border-[#dec0b7]/40 dark:border-[#43352f]/50 flex items-center justify-between text-[11px] text-[#8a726a] dark:text-[#a8978e]">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3 text-[#9f3c16] dark:text-[#ff8b66]" />
              <strong className="text-[#57423b] dark:text-[#d6c6be]">Enter</strong> to open
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:flex items-center gap-1">
              <strong className="text-[#57423b] dark:text-[#d6c6be]">Esc</strong> to close
            </span>
          </div>

          {onOpenAIModal && (
            <button
              onClick={() => {
                onClose();
                onOpenAIModal(cleanTerm ? `Tell me about ${cleanTerm} in Indian cultural heritage` : undefined);
              }}
              className="text-[#9f3c16] dark:text-[#ff8b66] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Ask Scholar AI</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
