import React, { useState } from 'react';
import { STATES_DATA, HERO_BG, FIELD_DISPATCHES } from '../data/heritageData.ts';
import { ALL_STATE_NAMES, getStateProfile, normalizeStateName } from '../data/allStatesData.ts';
import { LeafletIndiaMap } from './LeafletIndiaMap.tsx';
import { HeritageImage } from './HeritageImage.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { ScrollReveal, ScrollStagger, scrollStaggerItem } from './ScrollAnimations.tsx';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Search, 
  Compass, 
  ArrowRight, 
  ShieldCheck, 
  Lightbulb, 
  Landmark, 
  Award,
  MapPin
} from 'lucide-react';

interface ExploreMapScreenProps {
  onOpenStateDossier: (stateName: string, monumentName?: string) => void;
  onOpenAIModal: (prefillPrompt?: string) => void;
  onNavigateToTab: (tabId: string) => void;
  onToggleWishlist: (itemTitle: string) => void;
  isWishlisted: (itemTitle: string) => boolean;
  onOpenSearch?: (initialQuery?: string) => void;
}

export const ExploreMapScreen: React.FC<ExploreMapScreenProps> = ({
  onOpenStateDossier,
  onOpenAIModal,
  onNavigateToTab,
  onOpenSearch,
}) => {
  const { t, translateState } = useLanguage();
  const [activeStateKey, setActiveStateKey] = useState<string>('Maharashtra');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [activeFilterCategory, setActiveFilterCategory] = useState<string>('All');

  const canonicalKey = normalizeStateName(activeStateKey);
  const stateProfile = getStateProfile(canonicalKey);
  const dossierOverlay = STATES_DATA[canonicalKey] || (canonicalKey === 'Jammu and Kashmir' ? STATES_DATA['Kashmir'] : undefined);
  const previewImage = dossierOverlay?.featuredMonuments[0]?.image || stateProfile.images[0]?.url || '';
  const previewHighlights =
    stateProfile.heritageHighlights.length > 0
      ? stateProfile.heritageHighlights.slice(0, 4)
      : dossierOverlay?.featuredMonuments.map((m) => m.name).slice(0, 3) || [];

  const statePills = [
    { key: 'Maharashtra', label: 'Maharashtra' },
    { key: 'Rajasthan', label: 'Rajasthan' },
    { key: 'Kerala', label: 'Kerala' },
    { key: 'Tamil Nadu', label: 'Tamil Nadu' },
    { key: 'West Bengal', label: 'West Bengal' },
    { key: 'Jammu and Kashmir', label: 'Jammu and Kashmir' },
    { key: 'Gujarat', label: 'Gujarat' },
    { key: 'Odisha', label: 'Odisha' },
    { key: 'Assam', label: 'Assam' },
    { key: 'Uttar Pradesh', label: 'Uttar Pradesh' },
    { key: 'Karnataka', label: 'Karnataka' },
    { key: 'Punjab', label: 'Punjab' }
  ];

  const filterChips = [
    { id: 'All', label: t('filter.all') },
    { id: 'UNESCO Sites', label: t('filter.unesco') },
    { id: 'GI Crafts', label: t('filter.giCrafts') },
    { id: 'Festivals', label: t('filter.festivals') },
    { id: 'Temple Architecture', label: t('filter.temples') },
    { id: 'Artisan Guilds', label: t('filter.guilds') },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchFilter.trim()) {
      onOpenSearch?.('');
      return;
    }
    const q = searchFilter.toLowerCase().trim();
    
    const matchedState = Object.keys(STATES_DATA).find(s => 
      s.toLowerCase() === q || 
      STATES_DATA[s]?.code?.toLowerCase() === q ||
      s.toLowerCase().includes(q)
    );

    if (matchedState && STATES_DATA[matchedState]) {
      onOpenStateDossier(matchedState);
      return;
    }

    if (onOpenSearch) {
      onOpenSearch(searchFilter);
    } else {
      onOpenAIModal(`Tell me about ${searchFilter} in Indian cultural heritage`);
    }
  };

  return (
    <div className="w-full flex flex-col">
      {/* 1. Atmospheric Scrim & Hero Section */}
      <section className="relative w-full pt-10 lg:pt-16 pb-16 lg:pb-24 overflow-hidden bg-[#f9f2ed] dark:bg-[#140f0d]">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div
            className="w-full h-full bg-cover bg-center transition-all duration-1000 scale-105 opacity-95 dark:opacity-35"
            style={{ backgroundImage: `url(${HERO_BG})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#fff8f3]/98 via-[#f9f2ed]/92 to-[#f9f2ed]/40 dark:from-[#120e0c]/96 dark:via-[#16110e]/88 dark:to-[#16110e]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#f9f2ed] via-transparent to-[#fff8f3]/40 dark:from-[#140f0d] dark:via-transparent dark:to-[#120e0c]/60" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-5 lg:px-10">
          <div className="max-w-3xl flex flex-col gap-5 pt-2 lg:pt-6">
            {/* Unboxed Editorial Kicker */}
            <div className="flex items-center gap-2 text-[11px] tracking-widest uppercase font-bold text-[#8b4c00] dark:text-[#ffb778]">
              <span>{t('hero.badge')}</span>
              <span aria-hidden="true" className="text-[#8a726a] dark:text-[#b8a59b]">·</span>
              <span className="text-[#57423b] dark:text-[#e6d7cf] font-semibold">{t('hero.epigraphy')}</span>
            </div>

            {/* Headline */}
            <h1 className="text-display-lg-mobile lg:text-display-lg text-[#1d1b18] dark:text-[#faf3ed] font-serif font-semibold tracking-tight">
              {t('hero.title1')} <br className="hidden sm:inline" />
              <span className="text-[#9f3c16] dark:text-[#ff8b66] italic font-normal">{t('hero.title2')}</span>
            </h1>

            <p className="text-[16px] lg:text-[17px] text-[#57423b] dark:text-[#dfd0c7] max-w-2xl leading-relaxed font-normal">
              {t('hero.subtitle')}
            </p>

            {/* CTA Action Row */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#interactive-map"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#9f3c16] text-white text-[14px] font-semibold shadow-xs hover:bg-[#bf542c] transition-all"
              >
                <Compass className="w-4 h-4" />
                <span>{t('hero.ctaMap')}</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenAIModal()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#fff8f3] dark:bg-[#231b17] text-[#1d1b18] dark:text-[#f6efe9] text-[14px] font-semibold border border-[#dec0b7]/60 dark:border-[#4d3d35] hover:bg-[#f3ede7] dark:hover:bg-[#312620] transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#8b4c00] dark:text-[#ffb778]" />
                <span>{t('hero.ctaAI')}</span>
              </button>
            </div>

            {/* Clean Integrated Search Console & Category Filter Bar */}
            <div className="mt-4 w-full max-w-2xl rounded-xl bg-[#fff8f3]/95 dark:bg-[#1a1412]/95 backdrop-blur-md shadow-sm border border-[#dec0b7]/60 dark:border-[#43352f]/60 p-2.5">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 px-2.5 py-1">
                <Search className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder={t('hero.searchPlaceholder')}
                  className="w-full bg-transparent text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a] dark:placeholder:text-[#a8978e] text-[14px] focus:outline-none"
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="submit"
                    className="text-[12px] font-semibold text-white bg-[#9f3c16] hover:bg-[#bf542c] px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSearch?.(searchFilter)}
                    title="Open Command Palette Search (Cmd+K)"
                    className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-[#57423b] dark:text-[#d6c6be] bg-[#f3ede7] dark:bg-[#281f1a] hover:bg-[#ede7e2] px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>Directory</span>
                    <kbd className="text-[10px] opacity-75">⌘K</kbd>
                  </button>
                </div>
              </form>

              <div className="flex items-center gap-1 overflow-x-auto pt-2.5 mt-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 px-1 scrollbar-none">
                {filterChips.map((chip) => (
                  <button
                    key={chip.id}
                    onClick={() => {
                      setActiveFilterCategory(chip.id);
                      if (chip.id === 'UNESCO Sites') onNavigateToTab('heritage-and-history');
                      else if (chip.id === 'GI Crafts') onNavigateToTab('shop-marketplace');
                      else if (chip.id === 'Festivals') onNavigateToTab('living-culture');
                    }}
                    className={`px-3 py-1 rounded-md text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      activeFilterCategory === chip.id
                        ? 'bg-[#9f3c16] text-white font-semibold'
                        : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-white hover:bg-[#f3ede7] dark:hover:bg-[#2b211c]'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Architectural Metrics Strip */}
          <ScrollReveal delay={0.12}>
            <div className="mt-14 grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#dec0b7]/40 dark:divide-[#43352f]/50 rounded-xl bg-[#fff8f3]/90 dark:bg-[#1a1412]/90 backdrop-blur-md border border-[#dec0b7]/45 dark:border-[#43352f]/60">
              <div className="flex flex-col gap-0.5 p-5 lg:p-6">
                <span className="text-[#9f3c16] dark:text-[#ff8b66] font-serif text-[26px] font-bold leading-tight">
                  28 + 8
                </span>
                <p className="text-[13px] text-[#1d1b18] dark:text-[#f6efe9] font-semibold mt-1">{t('metric.states')}</p>
                <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">{t('metric.statesDesc')}</p>
              </div>

              <div className="flex flex-col gap-0.5 p-5 lg:p-6">
                <span className="text-[#9f3c16] dark:text-[#ff8b66] font-serif text-[26px] font-bold leading-tight">
                  3,500+
                </span>
                <p className="text-[13px] text-[#1d1b18] dark:text-[#f6efe9] font-semibold mt-1">{t('metric.monuments')}</p>
                <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">{t('metric.monumentsDesc')}</p>
              </div>

              <div className="flex flex-col gap-0.5 p-5 lg:p-6">
                <span className="text-[#9f3c16] dark:text-[#ff8b66] font-serif text-[26px] font-bold leading-tight">
                  450+
                </span>
                <p className="text-[13px] text-[#1d1b18] dark:text-[#f6efe9] font-semibold mt-1">{t('metric.crafts')}</p>
                <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">{t('metric.craftsDesc')}</p>
              </div>

              <div className="flex flex-col gap-0.5 p-5 lg:p-6">
                <span className="text-[#9f3c16] dark:text-[#ff8b66] font-serif text-[26px] font-bold leading-tight">
                  12,000+
                </span>
                <p className="text-[13px] text-[#1d1b18] dark:text-[#f6efe9] font-semibold mt-1">{t('metric.artisans')}</p>
                <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">{t('metric.artisansDesc')}</p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 2. Interactive Map Section */}
      <section className="w-full py-16 lg:py-24 bg-[#fff8f3] dark:bg-[#15110f]" id="interactive-map">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10">
          {/* Section Header */}
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="text-[11px] uppercase tracking-widest text-[#9f3c16] dark:text-[#ff8b66] font-bold">
                {t('map.archiveTag')}
              </span>
              <h2 className="text-headline-xl-mobile lg:text-headline-xl text-[#1d1b18] dark:text-[#f6efe9] font-serif font-semibold">
                {t('map.heading1')} <span className="text-[#8b4c00] dark:text-[#ffb778] italic font-normal">{t('map.heading2')}</span>
              </h2>
              <p className="text-[15px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                Select any of India’s 28 States or 8 Union Territories on the map or below to preview its profile, then press Explore State to open its full dossier.
              </p>
            </div>

            {/* Accessible Keyboard / Mobile State & UT Selector (All 36) */}
            <div className="flex flex-col gap-1 min-w-[230px]">
              <label htmlFor="state-ut-selector" className="text-[11px] font-bold uppercase tracking-wider text-[#8a726a] dark:text-[#beada4]">
                All 28 States &amp; 8 UTs
              </label>
              <select
                id="state-ut-selector"
                value={canonicalKey}
                onChange={(e) => setActiveStateKey(normalizeStateName(e.target.value))}
                className="px-3 py-2 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/70 dark:border-[#43352f] text-[13px] font-semibold text-[#1d1b18] dark:text-[#f6efe9] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]"
              >
                {ALL_STATE_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {translateState(name)}
                  </option>
                ))}
              </select>
            </div>
          </ScrollReveal>

          {/* Interactive Region Selector Tabs (select-only — never navigates) */}
          <ScrollReveal delay={0.06} className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-6 scrollbar-none border-b border-[#dec0b7]/30 dark:border-[#43352f]/40">
            {statePills.map((pill) => {
              const isActive = canonicalKey === normalizeStateName(pill.key);
              return (
                <button
                  key={pill.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveStateKey(normalizeStateName(pill.key))}
                  className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#9f3c16] text-white font-semibold'
                      : 'bg-[#f3ede7]/70 dark:bg-[#221a16] text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] hover:bg-[#ede7e2] dark:hover:bg-[#312620]'
                  }`}
                >
                  <span>{translateState(pill.label)}</span>
                </button>
              );
            })}
          </ScrollReveal>

          {/* Map & Live Dossier Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Leaflet Interactive Map View (Click ONLY selects state) */}
            <ScrollReveal direction="left" className="lg:col-span-8 flex flex-col gap-3">
              <LeafletIndiaMap
                activeStateName={canonicalKey}
                onSelectState={(selectedState) => {
                  setActiveStateKey(normalizeStateName(selectedState));
                }}
              />
            </ScrollReveal>

            {/* Right: Selected State / UT Preview Card */}
            <ScrollReveal direction="right" className="lg:col-span-4 flex flex-col gap-4">
              <div className="rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] p-6 border border-[#dec0b7]/50 dark:border-[#43352f] flex flex-col gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778] font-bold">
                      {stateProfile.region}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#ede7e2] dark:bg-[#2d231d] text-[#57423b] dark:text-[#e6d7cf] shrink-0">
                      {stateProfile.type}
                    </span>
                  </div>
                  <h3 className="font-serif text-[26px] text-[#1d1b18] dark:text-[#f6efe9] font-bold mt-1 leading-tight">
                    {translateState(stateProfile.name)}
                  </h3>
                  <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] mt-1.5 leading-relaxed line-clamp-3">
                    {dossierOverlay?.epigraph || stateProfile.historyShort}
                  </p>
                </div>

                <div className="h-44 rounded-lg overflow-hidden relative border border-[#dec0b7]/40 dark:border-[#43352f]">
                  <HeritageImage
                    src={previewImage}
                    alt={`${stateProfile.name} heritage overview`}
                    fallbackTitle={stateProfile.name}
                    fallbackSubtitle={stateProfile.heritageHighlights[0] || stateProfile.capital}
                    fallbackCategory={`${stateProfile.type} · ${stateProfile.code}`}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                  {previewImage && (
                    <div className="absolute inset-x-0 bottom-0 px-3 py-2 bg-gradient-to-t from-black/75 via-black/30 to-transparent text-white text-[11px] font-medium truncate">
                      {dossierOverlay?.featuredMonuments[0]?.name || stateProfile.images[0]?.caption || stateProfile.name}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#dec0b7]/35 dark:border-[#43352f]/50 text-[12px]">
                  <div>
                    <span className="text-[10px] text-[#8a726a] dark:text-[#beada4] uppercase font-bold block">{t('state.capital')}</span>
                    <strong className="text-[#1d1b18] dark:text-[#f6efe9]">{stateProfile.capital}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#8a726a] dark:text-[#beada4] uppercase font-bold block">Population ({stateProfile.populationYear})</span>
                    <strong className="text-[#9f3c16] dark:text-[#ff8b66]">{stateProfile.population.split(' (')[0]}</strong>
                  </div>
                </div>

                {previewHighlights.length > 0 && (
                  <div className="pt-2 border-t border-[#dec0b7]/35 dark:border-[#43352f]/50">
                    <span className="text-[10px] text-[#8a726a] dark:text-[#beada4] uppercase font-bold flex items-center gap-1 mb-2">
                      <MapPin className="w-3 h-3 text-[#9f3c16] dark:text-[#ff8b66]" />
                      Heritage Highlights
                    </span>
                    <ul className="space-y-1 text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                      {previewHighlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-[#9f3c16] dark:text-[#ff8b66] mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onOpenStateDossier(stateProfile.name)}
                  className="w-full py-3 px-4 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-semibold transition-colors flex items-center justify-between cursor-pointer shadow-xs"
                >
                  <span>Explore {translateState(stateProfile.name)}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Curator / Data Note */}
              <div className="p-4 rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/45 dark:border-[#43352f] flex items-start gap-3">
                <Lightbulb className="w-4 h-4 text-[#8b4c00] dark:text-[#ffb778] shrink-0 mt-0.5" />
                <div className="text-[#57423b] dark:text-[#d6c6be] text-[12px] leading-relaxed">
                  <strong className="text-[#1d1b18] dark:text-[#f6efe9]">
                    {dossierOverlay?.curatorNote ? 'Curator Note:' : 'Data Note:'}
                  </strong>{' '}
                  {dossierOverlay?.curatorNote || stateProfile.dataNote}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 3. The HeritageX Ecosystem */}
      <section className="w-full py-16 lg:py-24 bg-[#f9f2ed] dark:bg-[#1a1411] border-y border-[#dec0b7]/30 dark:border-[#43352f]/40">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10">
          <ScrollReveal direction="up" className="max-w-2xl mb-12 flex flex-col gap-2.5">
            <span className="text-[11px] uppercase tracking-widest text-[#9f3c16] dark:text-[#ff8b66] font-bold">
              The HeritageX Ecosystem
            </span>
            <h2 className="text-headline-xl-mobile lg:text-headline-xl text-[#1d1b18] dark:text-[#f6efe9] font-serif font-semibold">
              From Exploration <span className="italic text-[#9f3c16] dark:text-[#ff8b66] font-normal">to Living Preservation</span>
            </h2>
            <p className="text-[15px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
              A unified cultural repository connecting cartographic exploration, deep scholarship, and direct patronage for authentic GI artisan guilds.
            </p>
          </ScrollReveal>

          <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div 
              variants={scrollStaggerItem}
              onClick={() => onNavigateToTab('heritage-and-history')}
              className="flex flex-col rounded-xl bg-[#fff8f3] dark:bg-[#201815] p-6 transition-all border border-[#dec0b7]/45 dark:border-[#43352f]/60 cursor-pointer group hover:border-[#9f3c16]/60"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase tracking-widest text-[#8b4c00] dark:text-[#ffb778] font-bold">01 · Monuments</span>
                <Landmark className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
              </div>
              <h3 className="font-serif text-[19px] text-[#1d1b18] dark:text-[#f6efe9] font-semibold mb-2 group-hover:text-[#9f3c16] transition-colors">
                Explore History &amp; Forts
              </h3>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                Explore major monuments through curated historical timelines, architectural records, and interactive 3D massing reconstructions.
              </p>
            </motion.div>

            <motion.div 
              variants={scrollStaggerItem}
              onClick={() => onNavigateToTab('living-culture')}
              className="flex flex-col rounded-xl bg-[#fff8f3] dark:bg-[#201815] p-6 transition-all border border-[#dec0b7]/45 dark:border-[#43352f]/60 cursor-pointer group hover:border-[#9f3c16]/60"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase tracking-widest text-[#8b4c00] dark:text-[#ffb778] font-bold">02 · Intangible</span>
                <Sparkles className="w-4 h-4 text-[#8b4c00] dark:text-[#ffb778]" />
              </div>
              <h3 className="font-serif text-[19px] text-[#1d1b18] dark:text-[#f6efe9] font-semibold mb-2 group-hover:text-[#9f3c16] transition-colors">
                Understand Living Culture
              </h3>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                Decode intangible cultural heritage — including classical dances like Kathakali, Varkari saint-poets, and sacred rituals.
              </p>
            </motion.div>

            <motion.div 
              variants={scrollStaggerItem}
              onClick={() => onNavigateToTab('shop-marketplace')}
              className="flex flex-col rounded-xl bg-[#fff8f3] dark:bg-[#201815] p-6 transition-all border border-[#dec0b7]/45 dark:border-[#43352f]/60 cursor-pointer group hover:border-[#9f3c16]/60"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase tracking-widest text-[#8b4c00] dark:text-[#ffb778] font-bold">03 · Craftsmanship</span>
                <Award className="w-4 h-4 text-[#a53934] dark:text-[#ff8a82]" />
              </div>
              <h3 className="font-serif text-[19px] text-[#1d1b18] dark:text-[#f6efe9] font-semibold mb-2 group-hover:text-[#9f3c16] transition-colors">
                Discover Ancient Crafts
              </h3>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                Unravel indigenous master techniques — from 2,500-year-old Warli rice-paste murals to Paithani gold zari.
              </p>
            </motion.div>

            <motion.div 
              variants={scrollStaggerItem}
              onClick={() => onNavigateToTab('shop-marketplace')}
              className="flex flex-col rounded-xl bg-[#fff8f3] dark:bg-[#201815] p-6 transition-all border border-[#dec0b7]/45 dark:border-[#43352f]/60 cursor-pointer group hover:border-[#9f3c16]/60"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase tracking-widest text-[#8b4c00] dark:text-[#ffb778] font-bold">04 · Direct Guilds</span>
                <ShieldCheck className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
              </div>
              <h3 className="font-serif text-[19px] text-[#1d1b18] dark:text-[#f6efe9] font-semibold mb-2 group-hover:text-[#9f3c16] transition-colors">
                Support Master Artisans
              </h3>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                Acquire directly from certified master artisans with verifiable GI provenance seals, ensuring 100% fair pay.
              </p>
            </motion.div>
          </ScrollStagger>
        </div>
      </section>

      {/* 4. Curated Field Dispatches */}
      <section className="w-full py-16 bg-[#fff8f3] dark:bg-[#161210]">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-10">
          <ScrollReveal direction="up" className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#9f3c16] dark:text-[#ff8b66] font-bold">
                Epigraphy &amp; Guild Dispatch
              </span>
              <h3 className="font-serif text-[26px] text-[#1d1b18] dark:text-[#f6efe9] font-bold mt-0.5">
                Recent Field Discoveries &amp; Artisan Releases
              </h3>
            </div>
            <span className="text-[12px] font-medium text-[#8a726a] dark:text-[#beada4]">
              Verified ASI &amp; GI Registry Dispatches
            </span>
          </ScrollReveal>

          <ScrollStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FIELD_DISPATCHES.map((d) => (
              <motion.div
                key={d.id}
                variants={scrollStaggerItem}
                className="p-6 rounded-xl bg-[#f9f2ed] dark:bg-[#201815] border border-[#dec0b7]/45 dark:border-[#43352f]/60 flex flex-col gap-2.5"
              >
                <div className="flex items-center gap-2 text-[11px] text-[#8b4c00] dark:text-[#ffb778] font-bold uppercase tracking-wider">
                  <span>{d.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{d.region}</span>
                </div>
                <h4 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9] leading-snug">
                  {d.title}
                </h4>
                <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                  {d.content}
                </p>
                <div className="text-[#8a726a] dark:text-[#beada4] text-[11px] font-medium mt-auto pt-3 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40">
                  {d.time} · {d.source}
                </div>
              </motion.div>
            ))}
          </ScrollStagger>
        </div>
      </section>
    </div>
  );
};
