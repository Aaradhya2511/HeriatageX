import React, { useState } from 'react';
import { StateFullProfile, getStateProfile, ALL_STATE_NAMES, normalizeStateName } from '../data/allStatesData.ts';
import { 
  PILGRIMAGE_DATABASE, 
  FOOD_CUISINE_DATABASE, 
  HERITAGE_TIMELINES, 
  DESTINATION_STATUSES, 
  FAIR_PRICE_GUIDES 
} from '../data/stateCulturalDatabase.ts';
import { STATES_DATA, MARKETPLACE_ITEMS } from '../data/heritageData.ts';
import { PieChartComponent } from './PieChartComponent.tsx';
import { HeritageImage } from './HeritageImage.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { ScrollReveal, ScrollStagger, scrollStaggerItem } from './ScrollAnimations.tsx';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  ExternalLink, 
  MapPin, 
  BookOpen, 
  Sparkles, 
  Award, 
  Calendar,
  Utensils,
  Heart,
  Info,
  Landmark,
  ShoppingBag
} from 'lucide-react';

interface StateDetailViewProps {
  stateName: string;
  selectedMonument?: string | null;
  onSelectMonument?: (monumentName: string | null) => void;
  onBackToMap: () => void;
  onOpenAIModal: (query: string) => void;
  onSelectState: (stateName: string) => void;
  onNavigateToTab: (tabId: string) => void;
  onOpenMarketplaceForState?: (stateName: string) => void;
  onOpenHeritageExplorer?: (stateName: string) => void;
  onToggleWishlist: (itemTitle: string) => void;
  isWishlisted: (itemTitle: string) => boolean;
}

export const StateDetailView: React.FC<StateDetailViewProps> = ({
  stateName,
  selectedMonument,
  onSelectMonument,
  onBackToMap,
  onOpenAIModal,
  onSelectState,
  onNavigateToTab,
  onOpenMarketplaceForState,
  onOpenHeritageExplorer,
  onToggleWishlist,
  isWishlisted,
}) => {
  const { t, translateState } = useLanguage();
  const canonicalState = normalizeStateName(stateName);
  const profile: StateFullProfile = getStateProfile(canonicalState);
  const legacyState = STATES_DATA[canonicalState] || (canonicalState === 'Jammu and Kashmir' ? STATES_DATA['Kashmir'] : undefined);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Reset scroll and image index on state change
  React.useEffect(() => {
    setActiveImageIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [canonicalState]);

  // Strictly state-specific records (never fall back to Maharashtra for another state!)
  const pilgrimageSites = PILGRIMAGE_DATABASE.filter(
    (p) => normalizeStateName(p.state).toLowerCase() === canonicalState.toLowerCase()
  );
  const foodItems = FOOD_CUISINE_DATABASE.filter(
    (f) => normalizeStateName(f.state).toLowerCase() === canonicalState.toLowerCase()
  );
  const timelineEvents = HERITAGE_TIMELINES[canonicalState] || [];
  const stateDestinations = DESTINATION_STATUSES.filter(
    (d) => normalizeStateName(d.state).toLowerCase() === canonicalState.toLowerCase()
  );
  const fairPrices = FAIR_PRICE_GUIDES[canonicalState] || [];
  const stateCrafts = MARKETPLACE_ITEMS.filter(
    (c) => normalizeStateName(c.state).toLowerCase() === canonicalState.toLowerCase()
  );

  // Monuments for this state
  const stateMonuments = React.useMemo(() => {
    if (canonicalState === 'Maharashtra') {
      return [
        {
          name: 'Ajanta Caves',
          period: '2nd c. BCE – 5th c. CE (Vakataka & Satavahana)',
          type: 'Rock-Cut Buddhist Monasteries & Frescoes (UNESCO)',
          image: '',
          description: '30 rock-hewn Buddhist cave temples carved into a sheer volcanic horseshoe gorge, famous worldwide for classical tempera murals depicting Jataka tales.',
          architecture: 'Basalt Escarpment Excavation • Chaityas & Viharas'
        },
        {
          name: 'Ellora Caves (Kailasa Temple)',
          period: '6th – 10th c. CE (Rashtrakuta Dynasty)',
          type: 'Monolithic Top-Down Basalt Marvel (UNESCO)',
          image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA78FyNLHdJHWadIKDTvfUwOCN6S1xXdQ7iLWXWhAkpWzdRwMokxsBkJthrlRPOhwfWazz3zDjbFrnrdp6LcSmQAn_TiMIV150BileKUCt4LdwmmrI9XnsD5BRjgF69cZinmSNYA9xHlNAEkNZLiva-b3w0_0ye09iUilLQGihTrs4n6xJ0DCGsw8yd4TCKPWgZzzJMIFErWThyQZ87d3cOkF_2_99jOkouS1gCF3juX5_HzoYhrnzBLQ',
          description: 'Cave 16 Kailasa Temple: a breathtaking monolithic masterwork carved top-down from a single basalt mountain cliff.',
          architecture: 'Monolithic Dravidian Basalt Carving'
        },
        {
          name: 'Raigad Fort Citadel',
          period: '17th Century (Chhatrapati Shivaji Maharaj)',
          type: 'Sovereign Mountain Fortress & Capital',
          image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHQQi7Jy19X7t_NnwGTGgMnpdfFdTj3_MN9oFDOiWq5F7pxa5hOPRDfjTjTsnUvCmBfcLwNL6sfUBeEQ2J9YEoh_8NWsVXJHhshdnv42xBhI1CMLB02aA08RLGYRq8-p62u6RcMGKsM6YPlSpHtNMvGsc5L5JrZ-WUdL8DrweBaQgD6_p-mR6qO2SR1XgTG3GQEdpaj3v04YcvK8KzAI5mJCkf1tGs5CXW-euJTqk_5z0A0VvIbURPLw',
          description: 'Hilltop capital of the Maratha Empire nestled amidst sheer Sahyadri ridges, featuring the Nagarkhana gateway and royal coronation site.',
          architecture: 'Maratha Hill Defense Engineering'
        }
      ];
    }

    if (legacyState?.featuredMonuments?.length) {
      return legacyState.featuredMonuments.map((m) => ({
        name: m.name,
        period: m.era || 'Historical Period',
        type: 'Heritage Monument',
        image: m.image || '',
        description: m.description,
        architecture: m.architecture || 'Regional Architecture'
      }));
    }

    if (profile.heritageHighlights.length > 0) {
      return profile.heritageHighlights.slice(0, 3).map((hl, idx) => ({
        name: hl,
        period: profile.dynasties[idx] || profile.dynasties[0] || 'Historical Heritage',
        type: `${profile.type} Highlight`,
        image: idx === 0 ? profile.images[0]?.url || '' : '',
        description: `Notable heritage landmark of ${profile.name} (${profile.region}). Verify current visiting hours via official state tourism or ASI channels.`,
        architecture: 'Regional Heritage Architecture'
      }));
    }

    return [];
  }, [canonicalState, legacyState, profile]);

  // Exploration progress tracker (Gamification)
  const [progressChecks, setProgressChecks] = useState({
    history: true,
    culture: true,
    tourism: true,
    pilgrimage: true,
    food: false,
    festivals: false,
    crafts: true,
    architecture: true
  });

  const completedCount = Object.values(progressChecks).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / 8) * 100);

  return (
    <div className="w-full max-w-[1440px] mx-auto px-5 lg:px-12 py-8 flex flex-col gap-12 animate-in fade-in duration-200">
      {/* Top Breadcrumb & Quick Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40 pb-4">
        <button
          onClick={onBackToMap}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#f3ede7] dark:bg-[#251d19] hover:bg-[#ede7e2] dark:hover:bg-[#322722] text-[#9f3c16] dark:text-[#ff8b66] text-[13px] font-bold transition-all cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('state.backToMap')}</span>
        </button>

        {/* Quick state switcher dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be] font-semibold hidden sm:inline">{t('state.switchRegion')}</span>
          <select
            value={canonicalState}
            onChange={(e) => onSelectState(normalizeStateName(e.target.value))}
            className="px-3 py-1.5 rounded-lg bg-[#fff8f3] dark:bg-[#1f1714] border border-[#dec0b7] dark:border-[#43352f] text-[13px] font-bold text-[#1d1b18] dark:text-[#f6efe9] focus:outline-none focus:ring-1 focus:ring-[#9f3c16] cursor-pointer"
          >
            {ALL_STATE_NAMES.map((s) => (
              <option key={s} value={s}>{translateState(s)}</option>
            ))}
          </select>

          <a
            href={profile.wikiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#9f3c16] text-white text-[12px] font-bold hover:bg-[#bf542c] transition-colors shadow-2xs"
          >
            <span>{t('state.wikiArchive')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Active Monument Spotlight Banner if selected */}
      {selectedMonument && (
        <div className="p-5 lg:p-6 rounded-2xl bg-[#ffdbcf]/50 dark:bg-[#3d1b10]/60 border-2 border-[#9f3c16] dark:border-[#ff8b66] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm animate-in fade-in">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-[#9f3c16] text-white rounded-xl shadow-xs">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#9f3c16] dark:text-[#ff8b66]">
                  Active Curatorial Path
                </span>
                <span className="text-[11px] text-[#57423b] dark:text-[#beada4]">
                  • {translateState(profile.name)}
                </span>
              </div>
              <h3 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                {selectedMonument}
              </h3>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              type="button"
              onClick={() => onOpenAIModal(`Analyze the architectural epigraphy, excavations, and historical significance of ${selectedMonument} in ${stateName}`)}
              className="px-4 py-2 rounded-lg bg-[#9f3c16] text-white text-[12px] font-bold hover:bg-[#bf542c] transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ask Scholar AI</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectMonument?.(null)}
              className="px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#251d19] border border-[#dec0b7] dark:border-[#43352f] text-[#57423b] dark:text-[#e4d7cf] text-[12px] font-bold hover:bg-[#f3ede7] dark:hover:bg-[#322722] transition-colors cursor-pointer"
            >
              Clear Filter
            </button>
          </div>
        </div>
      )}

      {/* State Hero Heading & Gamification Status */}
      <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-[#f9f2ed] dark:bg-[#1a1412] p-6 lg:p-8 rounded-2xl border border-[#dec0b7]/50 dark:border-[#43352f]/60 shadow-sm">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#390c00] dark:text-[#ffb59c] text-[10px] font-mono font-bold">
              STATE ID: {profile.code}
            </span>
            <span className="text-[12px] text-[#8b4c00] dark:text-[#ffb778] font-semibold flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {profile.capital}
            </span>
          </div>
          <h1 className="font-serif text-[40px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mt-1">
            {translateState(profile.name)}
          </h1>
          <p className="text-[14px] text-[#57423b] dark:text-[#d6c6be] mt-1 max-w-2xl">
            {t('hero.subtitle')}
          </p>
        </div>

        {/* State Exploration Progress Widget */}
        <div className="p-4 rounded-xl bg-[#fff8f3] dark:bg-[#201815] border border-[#dec0b7]/60 dark:border-[#43352f] shadow-2xs w-full md:w-72 flex flex-col gap-2">
          <div className="flex justify-between items-center text-[12px]">
            <span className="font-bold text-[#1d1b18] dark:text-[#f6efe9] flex items-center gap-1">
              <Award className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" /> {translateState(profile.name)} {t('state.explorer')}
            </span>
            <span className="font-mono font-bold text-[#9f3c16] dark:text-[#ff8b66]">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#ede7e2] dark:bg-[#2c221d] overflow-hidden">
            <div className="h-full bg-[#9f3c16] transition-all duration-500" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="grid grid-cols-4 gap-1 text-[10px] text-[#57423b] dark:text-[#d6c6be] font-medium pt-1">
            <span className="text-emerald-700 dark:text-emerald-400">✓ {t('state.historyShort').split(' ')[0]}</span>
            <span className="text-emerald-700 dark:text-emerald-400">✓ {t('state.cultureShort').split(' ')[0]}</span>
            <span className="text-emerald-700 dark:text-emerald-400">✓ {t('state.pilgrimageTitle').split(' ')[0]}</span>
            <span className="text-emerald-700 dark:text-emerald-400">✓ {t('filter.giCrafts')}</span>
          </div>
        </div>
      </ScrollReveal>

      {/* 1. SHORT TABLE FORMAT (Demographics & Geographic Indices) */}
      <ScrollReveal delay={0.08} className="flex flex-col gap-3">
        <span className="text-[11px] uppercase tracking-wider font-bold text-[#8b4c00] dark:text-[#ffb778]">
          {t('state.adminTable')}
        </span>
        <div className="overflow-x-auto rounded-2xl border border-[#dec0b7]/50 dark:border-[#43352f] bg-[#fff8f3] dark:bg-[#1a1412] shadow-sm">
          <table className="w-full text-left border-collapse text-[13px]">
            <tbody>
              <tr className="border-b border-[#dec0b7]/30 dark:border-[#43352f]/40">
                <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18] w-1/4">{t('state.capital')}</th>
                <td className="py-3 px-4 font-semibold text-[#1d1b18] dark:text-[#f6efe9]">{profile.capital}</td>
                <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18] w-1/4">{t('state.largestCity')}</th>
                <td className="py-3 px-4 font-semibold text-[#1d1b18] dark:text-[#f6efe9]">{profile.largestCity}</td>
              </tr>
              <tr className="border-b border-[#dec0b7]/30 dark:border-[#43352f]/40">
                <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18]">{t('state.population')}</th>
                <td className="py-3 px-4 font-semibold text-[#9f3c16] dark:text-[#ff8b66]">{profile.population}</td>
                <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18]">{t('state.area')}</th>
                <td className="py-3 px-4 font-semibold text-[#1d1b18] dark:text-[#f6efe9]">{profile.area}</td>
              </tr>
              <tr className="border-b border-[#dec0b7]/30 dark:border-[#43352f]/40">
                <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18]">{t('state.density')}</th>
                <td className="py-3 px-4 font-semibold text-[#1d1b18] dark:text-[#f6efe9]">{profile.density}</td>
                <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18]">{t('state.language')}</th>
                <td className="py-3 px-4 font-semibold text-[#1d1b18] dark:text-[#f6efe9]">{profile.officialLanguage}</td>
              </tr>
              <tr>
                <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18]">{t('state.literacy')} ({profile.literacyYear})</th>
                <td className="py-3 px-4 font-semibold text-emerald-800 dark:text-emerald-400">{profile.literacyRate}</td>
                <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18]">{t('state.formed')}</th>
                <td className="py-3 px-4 font-semibold text-[#1d1b18] dark:text-[#f6efe9]">{profile.established}</td>
              </tr>
              {(profile.districtsCount || profile.dynasties.length > 0) && (
                <tr className="border-t border-[#dec0b7]/30 dark:border-[#43352f]/40">
                  <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18]">Major Regions / Districts</th>
                  <td className="py-3 px-4 text-[#1d1b18] dark:text-[#f6efe9]">
                    {profile.districtsCount ? `${profile.districtsCount} districts` : ''}{profile.districtsCount && profile.majorRegions.length ? ' · ' : ''}{profile.majorRegions.join(', ')}
                  </td>
                  <th className="py-3 px-4 font-bold text-[#8a726a] dark:text-[#beada4] bg-[#f9f2ed]/60 dark:bg-[#241c18]">Historical Dynasties</th>
                  <td className="py-3 px-4 text-[#1d1b18] dark:text-[#f6efe9]">{profile.dynasties.join(', ') || 'See historical archive'}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-[#57423b] dark:text-[#beada4] italic px-1">
          <strong>Source &amp; Data Note:</strong> {profile.dataNote}
        </p>
      </ScrollReveal>

      {/* 2. PIE DIAGRAMS (Economic Sector Share & Land Use / Topography) */}
      <ScrollReveal delay={0.12} className="flex flex-col gap-3">
        <span className="text-[11px] uppercase tracking-wider font-bold text-[#9f3c16] dark:text-[#ff8b66]">
          {t('state.pieTitle')}
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PieChartComponent
            title={t('state.gsvaChart')}
            slices={profile.economicSectors}
            size={170}
          />
          <PieChartComponent
            title={t('state.landUseChart')}
            slices={profile.landUse}
            size={170}
          />
        </div>
      </ScrollReveal>

      {/* 2.5 ARCHAEOLOGICAL MONUMENTS & SITES */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#9f3c16] dark:text-[#ff8b66]">
              {t('metric.monuments')}
            </span>
            <h3 className="font-serif text-[24px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
              {translateState(profile.name)} Monuments &amp; Archaeological Wonders
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
              Click any monument to inspect and track path in breadcrumb
            </span>
            {onOpenHeritageExplorer && (
              <button
                type="button"
                onClick={() => onOpenHeritageExplorer(profile.name)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[12px] font-semibold transition-colors cursor-pointer"
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>Open 3D Monument Explorer</span>
              </button>
            )}
          </div>
        </div>

        <ScrollStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stateMonuments.map((m) => {
            const isSelected = selectedMonument?.toLowerCase() === m.name.toLowerCase() ||
              (selectedMonument && m.name.toLowerCase().includes(selectedMonument.toLowerCase()));

            return (
              <motion.div
                key={m.name}
                variants={scrollStaggerItem}
                onClick={() => onSelectMonument?.(isSelected ? null : m.name)}
                className={`flex flex-col rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer border hover:-translate-y-1 ${
                  isSelected
                    ? 'ring-2 ring-[#9f3c16] dark:ring-[#ff8b66] border-[#9f3c16] dark:border-[#ff8b66] bg-[#ffdbcf]/40 dark:bg-[#3d1b10]/60'
                    : 'border-[#dec0b7]/50 dark:border-[#43352f] bg-[#fff8f3] dark:bg-[#1a1412] hover:border-[#9f3c16]/50 dark:hover:border-[#ff8b66]/50'
                }`}
              >
                <div className="relative h-48 overflow-hidden bg-[#efe6de] dark:bg-[#241d19]">
                  <HeritageImage
                    src={m.image}
                    alt={`${m.name} in ${profile.name}`}
                    fallbackTitle={m.name}
                    fallbackSubtitle={m.period}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-xs text-white text-[10px] font-mono">
                    {m.period}
                  </div>
                  {isSelected && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#9f3c16] text-white text-[10px] font-bold shadow-sm">
                      ✓ Active Path
                    </div>
                  )}
                </div>

                <div className="p-5 flex flex-col gap-2.5 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#8b4c00] dark:text-[#ffb778] font-semibold">
                    <Landmark className="w-3.5 h-3.5" />
                    <span>{m.type}</span>
                  </div>
                  <h4 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                    {m.name}
                  </h4>
                  <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed line-clamp-3">
                    {m.description}
                  </p>
                  <div className="text-[11px] text-[#8a726a] dark:text-[#beada4] pt-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 mt-auto">
                    <strong>Architecture:</strong> {m.architecture}
                  </div>

                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                      {isSelected ? 'Path Selected ✓' : 'Select in Breadcrumb →'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenAIModal(`Analyze the architectural epigraphy and history of ${m.name} in ${stateName}`);
                      }}
                      className="text-[11px] font-bold text-[#8b4c00] dark:text-[#ffb778] hover:underline cursor-pointer"
                    >
                      Scholar AI
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </ScrollStagger>
      </div>

      {/* 3. MULTIPLE HIGH-RES IMAGES & ARCHITECTURAL GALLERY */}
      <ScrollReveal className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider font-bold text-[#8b4c00] dark:text-[#ffb778]">
            {t('state.visualArtifacts')}
          </span>
          <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
            {profile.images.length} {t('state.curatorialPhotos')}
          </span>
        </div>

        <div className="flex flex-col gap-4">
          <div className="h-[360px] w-full rounded-2xl overflow-hidden relative shadow-md bg-[#efe6de] dark:bg-[#241d19]">
            <HeritageImage
              src={profile.images[activeImageIndex]?.url || profile.images[0]?.url}
              alt={profile.images[activeImageIndex]?.caption || profile.name}
              fallbackTitle={profile.images[activeImageIndex]?.caption || profile.name}
              fallbackSubtitle={profile.region}
              containerClassName="w-full h-full"
              className="w-full h-full object-cover transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <span className="px-2 py-0.5 rounded bg-[#9f3c16] text-[10px] uppercase font-bold tracking-wider">
                {t('state.photoArchive')}
              </span>
              <p className="text-[16px] font-serif font-bold mt-1">
                {profile.images[activeImageIndex]?.caption}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {profile.images.map((img, idx) => (
              <div
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`h-24 rounded-xl overflow-hidden relative cursor-pointer border-2 transition-all ${
                  activeImageIndex === idx ? 'border-[#9f3c16] scale-[1.02] shadow-sm' : 'border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <HeritageImage
                  src={img.url}
                  alt={img.caption}
                  fallbackTitle={img.caption}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover"
                  iconSize={18}
                />
                <div className="absolute bottom-1 left-1 right-1 px-1.5 py-0.5 rounded bg-black/65 text-[9px] text-white truncate font-medium">
                  {img.caption}
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* 4. HISTORY, CULTURE & FESTIVALS IN SHORT */}
      <ScrollStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={scrollStaggerItem} className="p-6 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#9f3c16] dark:text-[#ff8b66]">
            <BookOpen className="w-5 h-5" />
            <h3 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">{t('state.historyShort')}</h3>
          </div>
          <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
            {profile.historyShort}
          </p>
        </motion.div>

        <motion.div variants={scrollStaggerItem} className="p-6 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#8b4c00] dark:text-[#ffb778]">
            <Award className="w-5 h-5" />
            <h3 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">{t('state.cultureShort')}</h3>
          </div>
          <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
            {profile.cultureShort}
          </p>
        </motion.div>

        <motion.div variants={scrollStaggerItem} className="p-6 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#a53934] dark:text-[#ff8a82]">
            <Calendar className="w-5 h-5" />
            <h3 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">{t('state.festivalsShort')}</h3>
          </div>
          <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
            {profile.festivalsShort}
          </p>
        </motion.div>
      </ScrollStagger>

      {/* 5. PILGRIMAGE & SPIRITUAL HERITAGE */}
      <ScrollReveal className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#8b4c00] dark:text-[#ffb778]">
              {t('state.sacredTopography')}
            </span>
            <h3 className="font-serif text-[24px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
              {t('state.pilgrimageTitle')}
            </h3>
          </div>
          <span className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">{t('state.pilgrimageSub')}</span>
        </div>

        <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pilgrimageSites.length > 0 ? (
            pilgrimageSites.map((site) => (
              <motion.div
                key={site.id}
                variants={scrollStaggerItem}
                className="p-6 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm flex flex-col gap-3"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#9f3c16] dark:text-[#ff8b66]">{site.district} • {site.period}</span>
                    <h4 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">{site.name}</h4>
                    <span className="text-[12px] text-[#8b4c00] dark:text-[#ffb778] font-medium">Deity: {site.deity}</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    site.status === 'Open' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}>
                    ● {site.status}
                  </span>
                </div>

                {/* History (Documented) */}
                <div className="p-3 bg-[#f9f2ed] dark:bg-[#221a16] rounded-xl text-[12px] text-[#1d1b18] dark:text-[#f6efe9] leading-relaxed">
                  <strong className="text-[#9f3c16] dark:text-[#ff8b66] block mb-0.5">{t('state.docHistory')}</strong>
                  {site.history}
                </div>

                {/* Traditional Belief / Legend */}
                <div className="p-3 bg-[#ede7e2] dark:bg-[#281e1a] rounded-xl text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                  <strong className="text-[#8b4c00] dark:text-[#ffb778] block mb-0.5">{t('state.tradBelief')}</strong>
                  {site.traditionalBeliefs}
                </div>

                {/* Architecture & Travel info */}
                <div className="text-[12px] text-[#57423b] dark:text-[#d6c6be] flex flex-col gap-1 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 pt-3">
                  <div><strong className="text-[#1d1b18] dark:text-[#f6efe9]">{t('state.architecture')}</strong> {site.architecture}</div>
                  <div><strong className="text-[#1d1b18] dark:text-[#f6efe9]">{t('state.visitingInfo')}</strong> {site.travelInfo.timings} • {site.travelInfo.howToReach}</div>
                </div>

                <div className="pt-2 flex justify-between items-center border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 mt-auto">
                  <button
                    onClick={() => onToggleWishlist(site.name)}
                    className="inline-flex items-center gap-1.5 text-[12px] text-[#a53934] dark:text-[#ff8a82] font-bold cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted(site.name) ? 'fill-[#a53934] dark:fill-[#ff8a82]' : ''}`} />
                    <span>{isWishlisted(site.name) ? t('state.savedSanctuary') : t('state.saveSanctuary')}</span>
                  </button>
                  <button
                    onClick={() => onOpenAIModal(`Explain the temple architecture, rituals, and legends of ${site.name}`)}
                    className="text-[12px] text-[#9f3c16] dark:text-[#ff8b66] font-bold hover:underline"
                  >
                    {t('state.askScholar')}
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="p-6 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/40 dark:border-[#43352f] col-span-2 text-center text-[#57423b] dark:text-[#d6c6be] text-[13px]">
              Sacred pilgrimage dossiers for {translateState(stateName)} are synchronized with the State Devasthan Management Board.
            </div>
          )}
        </ScrollStagger>
      </ScrollReveal>

      {/* 6. FOOD & CUISINE HERITAGE */}
      <ScrollReveal className="flex flex-col gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-bold text-[#8b4c00] dark:text-[#ffb778]">
            {t('state.gastronomicProvenance')}
          </span>
          <h3 className="font-serif text-[24px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
            {t('state.foodTitle')}
          </h3>
        </div>

        <ScrollStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {foodItems.map((item) => (
            <motion.div
              key={item.id}
              variants={scrollStaggerItem}
              className="p-5 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm flex flex-col gap-3 hover:-translate-y-1 transition-transform"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold uppercase text-[#8b4c00] dark:text-[#ffb778]">{item.category}</span>
                <Utensils className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
              </div>
              <h4 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">{item.name}</h4>
              <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">{item.description}</p>
              <div className="p-2.5 bg-[#f9f2ed] dark:bg-[#221a16] rounded-lg text-[11px] text-[#1d1b18] dark:text-[#f6efe9]">
                <strong className="text-[#9f3c16] dark:text-[#ff8b66]">{t('state.keyIngredients')}</strong> {item.ingredients}
              </div>
              <div className="text-[11px] text-[#8a726a] dark:text-[#beada4] mt-auto">
                <strong className="text-[#1d1b18] dark:text-[#f6efe9]">{t('state.whereToTry')}</strong> {item.whereToExperience}
              </div>
            </motion.div>
          ))}
        </ScrollStagger>
      </ScrollReveal>

      {/* 7. HERITAGE TIMELINE (Interactive) */}
      <ScrollReveal className="flex flex-col gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-bold text-[#9f3c16] dark:text-[#ff8b66]">
            {t('state.chronologicalHorizon')}
          </span>
          <h3 className="font-serif text-[24px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
            {translateState(profile.name)} {t('state.historicalEpochs')}
          </h3>
        </div>

        {timelineEvents.length > 0 ? (
          <div className="relative pl-6 border-l-2 border-[#9f3c16]/30 dark:border-[#ff8b66]/30 flex flex-col gap-6">
            {timelineEvents.map((evt, idx) => (
              <div key={idx} className="relative flex flex-col gap-1 group">
                <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-[#9f3c16] ring-4 ring-[#fff8f3] dark:ring-[#120f0d]" />
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#390c00] dark:text-[#ffb59c] text-[10px] font-mono font-bold">
                    {evt.year}
                  </span>
                  <span className="text-[11px] text-[#8b4c00] dark:text-[#ffb778] font-bold uppercase">{evt.era} • {evt.dynasty}</span>
                </div>
                <h4 className="font-serif text-[17px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">{evt.title}</h4>
                <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed max-w-3xl">{evt.description}</p>
                <span className="text-[12px] text-[#9f3c16] dark:text-[#ff8b66] font-medium">{t('state.impact')} {evt.significance}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5 rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/45 dark:border-[#43352f] text-[13px] text-[#57423b] dark:text-[#d6c6be]">
            A detailed chronological timeline for {translateState(profile.name)} is not yet populated. Key recorded dynasties include: <strong className="text-[#1d1b18] dark:text-[#f6efe9]">{profile.dynasties.join(', ') || 'see Historical Overview above'}</strong>.
          </div>
        )}
      </ScrollReveal>

      {/* 8. ALL-INDIA DESTINATION LIVE STATUS & ALERTS */}
      <ScrollReveal className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#8b4c00] dark:text-[#ffb778]">
              Operational Feeds
            </span>
            <h3 className="font-serif text-[24px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
              {t('state.destinationStatus')}
            </h3>
          </div>
          <span className="text-[11px] text-[#57423b] dark:text-[#d6c6be] flex items-center gap-1 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" /> {t('state.syncAuthorities')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stateDestinations.length > 0 ? (
            stateDestinations.map((dest) => (
              <div
                key={dest.id}
                className="p-5 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm flex flex-col gap-2.5"
              >
                <div className="flex justify-between items-center">
                  <h4 className="font-serif text-[17px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">{dest.name}</h4>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    dest.status === 'Open' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}>
                    {dest.status === 'Open' ? '🟢' : '🕐'} {dest.status}
                  </span>
                </div>
                <div className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                  <strong className="text-[#1d1b18] dark:text-[#f6efe9]">{t('state.visitingHours')}</strong> {dest.visitingHours}
                </div>
                <div className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                  <strong className="text-[#1d1b18] dark:text-[#f6efe9]">{t('state.accessRoad')}</strong> {dest.roadStatus}
                </div>
                {dest.seasonalNotice && (
                  <div className="p-2.5 bg-[#f9f2ed] dark:bg-[#221a16] rounded-lg text-[11px] text-[#8b4c00] dark:text-[#ffb778]">
                    <Info className="w-3.5 h-3.5 inline mr-1" />
                    <strong>{t('state.seasonalNotice')}</strong> {dest.seasonalNotice}
                  </div>
                )}
                <div className="flex justify-between items-center text-[10px] text-[#8a726a] dark:text-[#beada4] pt-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 mt-auto">
                  <span>Source: {dest.officialSource}</span>
                  <span>Updated: {dest.lastUpdated}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-5 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/40 dark:border-[#43352f] col-span-2 text-center text-[13px] text-[#57423b] dark:text-[#d6c6be]">
              Major monuments in {translateState(stateName)} operating according to normal ASI visiting schedules.
            </div>
          )}
        </div>
      </ScrollReveal>

      {/* 9. FAIR PRICE GUIDE & TOURIST PROTECTION */}
      <ScrollReveal className="p-6 rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm flex flex-col gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-bold text-[#9f3c16] dark:text-[#ff8b66]">
            {t('state.fairPriceTitle')}
          </span>
          <h3 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
            {t('state.knowBeforePay')} {translateState(profile.name)}
          </h3>
          <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be]">
            {t('state.fairPriceSubtitle')}
          </p>
        </div>

        {fairPrices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fairPrices.map((fp, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f] flex flex-col gap-1.5 text-[12px]">
                <span className="font-bold text-[#1d1b18] dark:text-[#f6efe9]">{fp.service}</span>
                <div className="text-[#9f3c16] dark:text-[#ff8b66] font-semibold">{t('state.typicalRange')} {fp.typicalRange}</div>
                <div className="text-amber-900 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 p-2 rounded text-[11px] border border-amber-200 dark:border-amber-900/60">
                  ⚠️ {t('state.alertThreshold')} {fp.alertThreshold}
                </div>
                <div className="text-[#57423b] dark:text-[#d6c6be] italic mt-0.5">{t('state.tip')} {fp.advice}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f] text-[13px] text-[#57423b] dark:text-[#d6c6be]">
            Verified local transport and entry fare estimates for {translateState(profile.name)} are not yet cataloged. Always confirm official ASI e-ticket prices and state tourism prepaid counters directly.
          </div>
        )}
      </ScrollReveal>

      {/* 10. STATE-SPECIFIC MARKETPLACE PREVIEW (Strict state match only!) */}
      <ScrollReveal className="p-6 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#8b4c00] dark:text-[#ffb778]">
              State-Specific Artisan Crafts (Demo Catalog)
            </span>
            <h3 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
              {translateState(profile.name)} Crafts in Marketplace
            </h3>
          </div>
          <button
            type="button"
            onClick={() =>
              onOpenMarketplaceForState
                ? onOpenMarketplaceForState(stateCrafts.length > 0 ? profile.name : 'All')
                : onNavigateToTab('shop-marketplace')
            }
            className="text-[13px] font-bold text-[#9f3c16] dark:text-[#ff8b66] hover:underline cursor-pointer"
          >
            {stateCrafts.length > 0
              ? `View All ${translateState(profile.name)} Crafts →`
              : 'Browse Full India Marketplace →'}
          </button>
        </div>

        {stateCrafts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {stateCrafts.map((craft) => (
              <div
                key={craft.id}
                className="p-4 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f] flex gap-3.5 items-center"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                  <HeritageImage
                    src={craft.image}
                    alt={`${craft.name} from ${craft.state}`}
                    fallbackTitle={craft.name}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                    iconSize={18}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] uppercase font-bold text-[#8b4c00] dark:text-[#ffb778]">{craft.giTagNumber}</span>
                  <h4 className="font-serif text-[14px] font-bold text-[#1d1b18] dark:text-[#f6efe9] line-clamp-1">{craft.name}</h4>
                  <p className="text-[11px] text-[#57423b] dark:text-[#d6c6be] truncate">{craft.region}</p>
                  <div className="flex items-center justify-between mt-1.5 gap-2">
                    <span className="text-[13px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">₹{craft.price.toLocaleString('en-IN')}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenMarketplaceForState
                          ? onOpenMarketplaceForState(profile.name)
                          : onNavigateToTab('shop-marketplace')
                      }
                      className="px-2.5 py-1 rounded-md bg-[#9f3c16] text-white text-[10px] font-bold hover:bg-[#bf542c] transition-colors shrink-0 cursor-pointer"
                    >
                      Open
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-[13px] text-[#57423b] dark:text-[#d6c6be]">
              <ShoppingBag className="w-5 h-5 text-[#9f3c16] dark:text-[#ff8b66] shrink-0" />
              <span>
                No verified demo marketplace listings are currently tagged for <strong className="text-[#1d1b18] dark:text-[#f6efe9]">{translateState(profile.name)}</strong>. Items from other states are intentionally hidden here.
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenMarketplaceForState
                  ? onOpenMarketplaceForState('All')
                  : onNavigateToTab('shop-marketplace')
              }
              className="px-4 py-2 rounded-lg bg-[#9f3c16] text-white text-[12px] font-bold hover:bg-[#bf542c] transition-colors shrink-0 cursor-pointer"
            >
              Open Full Marketplace
            </button>
          </div>
        )}
      </ScrollReveal>

      {/* Bottom Actions */}
      <ScrollReveal className="p-6 rounded-2xl bg-[#ede7e2] dark:bg-[#1f1714] border border-[#dec0b7]/50 dark:border-[#43352f] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-serif text-[17px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
            {t('state.planJourney')} {translateState(profile.name)}
          </h4>
          <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
            {t('state.planJourneyDesc')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateToTab('tourism')}
            className="px-5 py-2.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-bold transition-all shadow-md cursor-pointer"
          >
            {t('state.launchTourism')}
          </button>
          <button
            onClick={onBackToMap}
            className="px-4 py-2.5 rounded-lg bg-[#fff8f3] dark:bg-[#281e1a] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold hover:bg-[#f3ede7] dark:hover:bg-[#322722] transition-colors border border-[#dec0b7]/40 dark:border-[#43352f] cursor-pointer"
          >
            {t('state.returnToMap')}
          </button>
        </div>
      </ScrollReveal>
    </div>
  );
};
