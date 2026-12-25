import React, { useState, useEffect, useMemo } from 'react';
import { HISTORICAL_DYNASTIES } from '../data/heritageData.ts';
import { normalizeStateName } from '../data/allStatesData.ts';
import {
  HeritageMonumentRecord,
  getStatesWithHeritageCounts,
  getMonumentAsset,
  getKnowledgeBaseStats,
  toStateId,
} from '../data/heritage/index.ts';
import { fetchMonumentsForState } from '../services/heritageCatalogService.ts';
import { HeritageImage } from './HeritageImage.tsx';
import { MonumentDetailView } from './MonumentDetailView.tsx';
import { MonumentCompletionTracker } from './MonumentCompletionTracker.tsx';
import { ScrollReveal } from './ScrollAnimations.tsx';
import {
  Search,
  MapPin,
  Box,
  Images,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Loader2,
  Landmark,
  AlertTriangle,
  Database,
  Compass,
  ClipboardCheck,
} from 'lucide-react';

interface HeritageHistoryScreenProps {
  initialState?: string | null;
  initialMonumentId?: string | null;
  onRouteChange?: (stateName: string, monumentId: string | null) => void;
  onOpenAIModal: (prompt: string) => void;
}

type SortOption = 'model_first' | 'name_asc' | 'period_asc';

const VALIDATION_QUICK_STATES = [
  'Maharashtra',
  'Uttar Pradesh',
  'Rajasthan',
  'Karnataka',
  'Odisha',
  'Telangana',
];

export const HeritageHistoryScreen: React.FC<HeritageHistoryScreenProps> = ({
  initialState,
  initialMonumentId,
  onRouteChange,
  onOpenAIModal,
}) => {
  const statesSummary = useMemo(() => getStatesWithHeritageCounts(), []);
  const kbStats = useMemo(() => getKnowledgeBaseStats(), []);

  const [selectedState, setSelectedState] = useState<string>(() =>
    normalizeStateName(initialState || 'Maharashtra')
  );
  const [selectedMonumentId, setSelectedMonumentId] = useState<string | null>(
    initialMonumentId || null
  );

  const [stateMonuments, setStateMonuments] = useState<HeritageMonumentRecord[]>([]);
  const [dataSource, setDataSource] = useState<'firestore' | 'bundled_seed'>('bundled_seed');
  const [loadingState, setLoadingState] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Filters scoped strictly to the selected state
  const [stateSearchQuery, setStateSearchQuery] = useState<string>('');
  const [monumentSearch, setMonumentSearch] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('model_first');

  // Dynastic Legacies Timeline state (preserved from original screen)
  const [selectedDynastyIndex, setSelectedDynastyIndex] = useState<number>(0);

  // Monument Completion Tracker view toggle
  const [showTracker, setShowTracker] = useState<boolean>(false);

  // Sync when parent deep-link URL props change
  useEffect(() => {
    if (initialState) {
      const normalized = normalizeStateName(initialState);
      setSelectedState(normalized);
      setSelectedMonumentId(initialMonumentId || null);
    }
  }, [initialState, initialMonumentId]);

  // Load ONLY the currently selected state's monuments
  useEffect(() => {
    let active = true;
    setLoadingState(true);
    setLoadError(null);

    fetchMonumentsForState(selectedState)
      .then((res) => {
        if (!active) return;
        setStateMonuments(res.monuments);
        setDataSource(res.source);
        // Safety guard: ensure any active monument ID truly belongs to this state
        setSelectedMonumentId((currId) => {
          if (!currId) return null;
          return res.monuments.some((m) => m.id === currId) ? currId : null;
        });
        setLoadingState(false);
      })
      .catch(() => {
        if (!active) return;
        setLoadError(`Could not load heritage monuments for ${selectedState}.`);
        setLoadingState(false);
      });

    return () => {
      active = false;
    };
  }, [selectedState]);

  // Handler ensuring changing state ALWAYS resets monument selection & filters
  const handleSelectState = (nextStateRaw: string) => {
    const nextState = normalizeStateName(nextStateRaw);
    if (nextState === selectedState && !selectedMonumentId) return;
    setSelectedState(nextState);
    setSelectedMonumentId(null);
    setMonumentSearch('');
    setCategoryFilter('ALL');
    setSortBy('model_first');
    onRouteChange?.(nextState, null);
  };

  const handleOpenMonument = (monumentId: string) => {
    setShowTracker(false);
    setSelectedMonumentId(monumentId);
    onRouteChange?.(selectedState, monumentId);
  };

  const handleOpenMonumentFromTracker = (stateOrUt: string, monumentId: string) => {
    const nextState = normalizeStateName(stateOrUt);
    setShowTracker(false);
    setSelectedState(nextState);
    setSelectedMonumentId(monumentId);
    setMonumentSearch('');
    setCategoryFilter('ALL');
    onRouteChange?.(nextState, monumentId);
  };

  const handleBackToStateList = () => {
    setSelectedMonumentId(null);
    onRouteChange?.(selectedState, null);
  };

  // Filtered state picker options for quick searching among 36 States/UTs
  const filteredStatesList = useMemo(() => {
    const q = stateSearchQuery.trim().toLowerCase();
    if (!q) return statesSummary;
    return statesSummary.filter(
      (s) => s.name.toLowerCase().includes(q) || s.region.toLowerCase().includes(q)
    );
  }, [statesSummary, stateSearchQuery]);

  // Dynamic category list strictly for the selected state's monuments
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    stateMonuments.forEach((m) => set.add(m.category));
    return Array.from(set).sort();
  }, [stateMonuments]);

  // Apply search, category filter & sort strictly within the active state's monuments
  const visibleMonuments = useMemo(() => {
    const q = monumentSearch.trim().toLowerCase();
    let list = stateMonuments.filter((m) => {
      if (categoryFilter !== 'ALL' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.cityOrLocation.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.dynastyOrCulture.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    list = [...list].sort((a, b) => {
      if (sortBy === 'model_first') {
        const aReady = getMonumentAsset(a.id).modelType !== 'unavailable' ? 1 : 0;
        const bReady = getMonumentAsset(b.id).modelType !== 'unavailable' ? 1 : 0;
        if (bReady !== aReady) return bReady - aReady;
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'period_asc') {
        return a.sortYear - b.sortYear;
      }
      return a.name.localeCompare(b.name);
    });

    return list;
  }, [stateMonuments, monumentSearch, categoryFilter, sortBy]);

  // If a monument is opened, render its dedicated Monument Detail Page!
  const activeMonument = useMemo(
    () => (selectedMonumentId ? stateMonuments.find((m) => m.id === selectedMonumentId) : undefined),
    [selectedMonumentId, stateMonuments]
  );

  if (activeMonument) {
    return (
      <MonumentDetailView
        monument={activeMonument}
        asset={getMonumentAsset(activeMonument.id, `${activeMonument.name} ${activeMonument.cityOrLocation} India`)}
        onBack={handleBackToStateList}
        onOpenAIModal={onOpenAIModal}
      />
    );
  }

  const currentSummary = statesSummary.find((s) => s.stateId === toStateId(selectedState));

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 flex flex-col gap-10">
      {/* Header Banner */}
      <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#dec0b7] dark:border-[#3d3129]">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#9f3c16] dark:text-[#ff8b66]">
            <Compass className="w-3.5 h-3.5" />
            <span>State-Wise Heritage Explorer & 3D Monument Archive</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1d1b18] dark:text-[#f8f1eb] leading-tight">
            Explore India&apos;s Documented Monuments by State &amp; UT
          </h1>
          <p className="text-[15px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
            Select any of India&apos;s 28 States or 8 Union Territories to inspect strictly state-matched monuments, architectural dossiers, and monument-specific 3D reconstructions. HeritageX never substitutes another state&apos;s model or photograph.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 shrink-0">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="px-3.5 py-2.5 rounded-xl bg-[#f9f2ed] dark:bg-[#1b1512] border border-[#dec0b7] dark:border-[#43352f] text-center">
              <div className="font-serif text-xl font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                {kbStats.statesAndUtsCovered}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6e564d] dark:text-[#bfa89d]">
                States &amp; UTs
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#f9f2ed] dark:bg-[#1b1512] border border-[#dec0b7] dark:border-[#43352f] text-center">
              <div className="font-serif text-xl font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                {kbStats.totalMonuments}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6e564d] dark:text-[#bfa89d]">
                Monuments
              </div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#f9f2ed] dark:bg-[#1b1512] border border-[#dec0b7] dark:border-[#43352f] text-center">
              <div className="font-serif text-xl font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                {kbStats.proceduralReconstructions + kbStats.gltfModels}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6e564d] dark:text-[#bfa89d]">
                3D Ready
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowTracker((prev) => !prev)}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              showTracker
                ? 'bg-[#1d1b18] text-white border-[#1d1b18] dark:bg-[#f5ede7] dark:text-[#1d1b18] dark:border-[#f5ede7]'
                : 'bg-white dark:bg-[#241c18] text-[#9f3c16] dark:text-[#ff8b66] border-[#9f3c16]/40 hover:bg-[#9f3c16] hover:text-white'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>
              {showTracker
                ? 'Back to State Explorer'
                : `View ${kbStats.totalMonuments}-Monument Completion Tracker`}
            </span>
          </button>
        </div>
      </ScrollReveal>

      {showTracker ? (
        <MonumentCompletionTracker
          onOpenMonument={handleOpenMonumentFromTracker}
          onBackToExplorer={() => setShowTracker(false)}
        />
      ) : (
      <>
      {/* Main Layout: State Sidebar Selector + State Monument Collection */}
      <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
        {/* Left: Searchable 36 State / UT Selector */}
        <aside className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-4 shadow-sm lg:sticky lg:top-[116px] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-bold text-[#1d1b18] dark:text-[#f5ede7]">
              Select State / UT
            </h2>
            <span className="text-[11px] font-semibold text-[#7a6157] dark:text-[#bfa89d]">
              36 Total
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8a7066] dark:text-[#b49d92] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={stateSearchQuery}
              onChange={(e) => setStateSearchQuery(e.target.value)}
              placeholder="Filter states or UTs..."
              className="w-full pl-8 pr-3 py-2 rounded-lg bg-white dark:bg-[#251e19] border border-[#dec0b7] dark:border-[#43352f] text-xs text-[#1d1b18] dark:text-[#f5ede7] placeholder:text-[#8a7066] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/40"
            />
          </div>

          {/* Mobile dropdown fallback for quick access on small screens */}
          <div className="lg:hidden">
            <select
              aria-label="Choose Indian State or Union Territory"
              value={selectedState}
              onChange={(e) => handleSelectState(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white dark:bg-[#251e19] border border-[#dec0b7] dark:border-[#43352f] text-sm font-semibold text-[#1d1b18] dark:text-[#f5ede7]"
            >
              {statesSummary.map((st) => (
                <option key={st.stateId} value={st.name}>
                  {st.name} ({st.monumentCount})
                </option>
              ))}
            </select>
          </div>

          {/* Desktop scrollable state list */}
          <nav
            aria-label="States and Union Territories"
            className="hidden lg:flex flex-col gap-1 max-h-[460px] overflow-y-auto pr-1"
          >
            {filteredStatesList.map((st) => {
              const isSelected = toStateId(selectedState) === st.stateId;
              return (
                <button
                  key={st.stateId}
                  type="button"
                  onClick={() => handleSelectState(st.name)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#9f3c16] text-white font-semibold shadow-xs'
                      : 'text-[#3f312b] dark:text-[#dfd0c7] hover:bg-[#efe4db] dark:hover:bg-[#271f1a]'
                  }`}
                >
                  <span className="truncate">{st.name}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    {st.modelReadyCount > 0 && (
                      <Box
                        className={`w-3 h-3 ${
                          isSelected ? 'text-[#ffdcc1]' : 'text-[#9f3c16] dark:text-[#ff8b66]'
                        }`}
                      />
                    )}
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[#e9dcd2] dark:bg-[#2f2620] text-[#57423b] dark:text-[#cbb6ab]'
                      }`}
                    >
                      {st.monumentCount}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right: Active State Monuments Browser */}
        <div className="space-y-5 min-w-0">
          {/* Quick validation jump chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7a6157] dark:text-[#bfa89d] mr-1">
              Featured 3D States:
            </span>
            {VALIDATION_QUICK_STATES.map((stName) => {
              const active = toStateId(selectedState) === toStateId(stName);
              return (
                <button
                  key={stName}
                  type="button"
                  onClick={() => handleSelectState(stName)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#9f3c16] text-white border-[#9f3c16]'
                      : 'bg-white dark:bg-[#1e1814] text-[#4c3932] dark:text-[#dfd0c7] border-[#dec0b7] dark:border-[#43352f] hover:border-[#9f3c16]'
                  }`}
                >
                  {stName}
                </button>
              );
            })}
          </div>

          {/* Active State Header */}
          <div className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#7a6157] dark:text-[#bfa89d]">
                <MapPin className="w-3.5 h-3.5 text-[#9f3c16] dark:text-[#ff8b66]" />
                <span>{currentSummary?.type || 'State / UT'}</span>
                <span>·</span>
                <span>{currentSummary?.region || 'India'}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Database className="w-3 h-3" />
                  {dataSource === 'firestore' ? 'Cloud Firestore' : 'Verified Bundled Catalogue'}
                </span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1d1b18] dark:text-[#f8f1eb]">
                {selectedState}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#261f1a] border border-[#dec0b7] dark:border-[#43352f] font-semibold text-[#1d1b18] dark:text-[#f5ede7]">
                {stateMonuments.length} Site{stateMonuments.length === 1 ? '' : 's'}
              </span>
              {(currentSummary?.unescoCount || 0) > 0 && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 font-semibold text-emerald-800 dark:text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {currentSummary?.unescoCount} UNESCO
                </span>
              )}
              {(currentSummary?.modelReadyCount || 0) > 0 && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 font-semibold text-amber-900 dark:text-amber-300">
                  <Box className="w-3.5 h-3.5" />
                  {currentSummary?.modelReadyCount} 3D Model{currentSummary?.modelReadyCount === 1 ? '' : 's'}
                </span>
              )}
            </div>
          </div>

          {/* Search, Category Filter & Sort Toolbar */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8a7066] dark:text-[#b49d92] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={monumentSearch}
                onChange={(e) => setMonumentSearch(e.target.value)}
                placeholder={`Search monuments inside ${selectedState}...`}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#1e1814] border border-[#dec0b7] dark:border-[#43352f] text-sm text-[#1d1b18] dark:text-[#f5ede7] placeholder:text-[#8a7066] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/40"
              />
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#7a6157] dark:text-[#bfa89d] shrink-0" />
              <select
                aria-label="Sort monuments"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2.5 rounded-xl bg-white dark:bg-[#1e1814] border border-[#dec0b7] dark:border-[#43352f] text-sm font-medium text-[#1d1b18] dark:text-[#f5ede7]"
              >
                <option value="model_first">3D Ready First</option>
                <option value="name_asc">Name (A–Z)</option>
                <option value="period_asc">Historical Period</option>
              </select>
            </div>
          </div>

          {/* Category Filter Chips */}
          {availableCategories.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  categoryFilter === 'ALL'
                    ? 'bg-[#1d1b18] text-white dark:bg-[#f5ede7] dark:text-[#1d1b18]'
                    : 'bg-[#f4ebe3] dark:bg-[#221b17] text-[#57423b] dark:text-[#d9c7be] hover:bg-[#e8dcd0]'
                }`}
              >
                All ({stateMonuments.length})
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#1d1b18] text-white dark:bg-[#f5ede7] dark:text-[#1d1b18]'
                      : 'bg-[#f4ebe3] dark:bg-[#221b17] text-[#57423b] dark:text-[#d9c7be] hover:bg-[#e8dcd0]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* Loading State */}
          {loadingState && (
            <div className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-12 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-[#9f3c16] dark:text-[#ff8b66]" />
              <p className="text-sm font-medium text-[#57423b] dark:text-[#d6c6be]">
                Loading monuments strictly for {selectedState}...
              </p>
            </div>
          )}

          {/* Error State */}
          {!loadingState && loadError && (
            <div className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-8 text-center flex flex-col items-center gap-2">
              <AlertTriangle className="w-7 h-7 text-red-600 dark:text-red-400" />
              <p className="text-sm font-semibold text-red-900 dark:text-red-200">{loadError}</p>
            </div>
          )}

          {/* Empty State */}
          {!loadingState && !loadError && visibleMonuments.length === 0 && (
            <div className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-12 text-center flex flex-col items-center gap-3">
              <Landmark className="w-8 h-8 text-[#85513e] dark:text-[#e6b8a2]" />
              <h3 className="font-serif text-xl font-bold text-[#1d1b18] dark:text-[#f5ede7]">
                No matching monuments in {selectedState}
              </h3>
              <p className="text-sm text-[#57423b] dark:text-[#d6c6be] max-w-md">
                Try clearing your search query or switching category filters to browse all documented records for {selectedState}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setMonumentSearch('');
                  setCategoryFilter('ALL');
                }}
                className="px-4 py-2 rounded-lg bg-[#9f3c16] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Monument Cards Grid */}
          {!loadingState && !loadError && visibleMonuments.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {visibleMonuments.map((monument) => {
                const asset = getMonumentAsset(monument.id, `${monument.name} ${monument.stateOrUt} India`);
                const has3D = asset.modelType !== 'unavailable';
                const hasPhotos = asset.galleryImages.length > 0;
                return (
                  <article
                    key={monument.id}
                    className="group rounded-2xl overflow-hidden border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1b1512] shadow-xs hover:shadow-md hover:border-[#9f3c16]/60 transition-all flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenMonument(monument.id)}
                      className="text-left flex flex-col h-full w-full cursor-pointer"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#efe6de] dark:bg-[#241d19]">
                        <HeritageImage
                          src={asset.thumbnail}
                          alt={`${monument.name} in ${monument.stateOrUt}`}
                          fallbackTitle={monument.name}
                          fallbackSubtitle={`${monument.cityOrLocation}, ${monument.stateOrUt}`}
                          fallbackCategory={monument.category}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                          {has3D ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#9f3c16] text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                              <Box className="w-3 h-3" />
                              3D Reconstruction
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/65 text-[#f0e4dc] text-[10px] font-semibold">
                              3D Pending
                            </span>
                          )}
                          {hasPhotos && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/65 text-white text-[10px] font-semibold">
                              <Images className="w-3 h-3" />
                              {asset.galleryImages.length}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 flex flex-col flex-1 gap-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#85513e] dark:text-[#e6b8a2]">
                          <span className="truncate">{monument.category}</span>
                          {monument.protectionStatus.includes('UNESCO') && (
                            <span className="inline-flex items-center gap-0.5 text-emerald-700 dark:text-emerald-400 shrink-0">
                              <ShieldCheck className="w-3 h-3" />
                              UNESCO
                            </span>
                          )}
                        </div>

                        <h3 className="font-serif text-lg font-bold text-[#1d1b18] dark:text-[#f8f1eb] group-hover:text-[#9f3c16] dark:group-hover:text-[#ff8b66] transition-colors leading-snug">
                          {monument.name}
                        </h3>

                        <p className="text-xs text-[#6f574e] dark:text-[#bfa99f]">
                          {monument.cityOrLocation} · {monument.constructionPeriod}
                        </p>

                        <p className="text-[13px] text-[#4e3b34] dark:text-[#d8c8bf] line-clamp-3 leading-relaxed mt-1">
                          {monument.shortDescription}
                        </p>

                        <div className="mt-auto pt-3 border-t border-[#eee0d6] dark:border-[#332922] flex items-center justify-between text-xs font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                          <span>Open Monument Dossier &amp; 3D</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Preserved Sovereign Dynasties Timeline */}
      <ScrollReveal className="flex flex-col gap-5 pt-6 border-t border-[#dec0b7] dark:border-[#3d3129]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#9f3c16] dark:text-[#ff8b66] font-bold">
              Imperial Chronologies
            </span>
            <h2 className="font-serif text-[28px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
              Dynastic Legacies of Bharat
            </h2>
          </div>
          <span className="text-[13px] text-[#8a726a] dark:text-[#beada4]">
            From Sangam to the Maratha Zenith
          </span>
        </div>

        {/* Dynasty Selector Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-[#dec0b7]/30 dark:border-[#43352f]/40 scrollbar-none">
          {HISTORICAL_DYNASTIES.map((dynasty, index) => (
            <button
              key={dynasty.name}
              type="button"
              onClick={() => setSelectedDynastyIndex(index)}
              className={`px-3.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedDynastyIndex === index
                  ? 'bg-[#9f3c16] text-white font-semibold'
                  : 'bg-[#f3ede7]/70 dark:bg-[#201815] text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2c211c] hover:text-[#1d1b18] dark:hover:text-white'
              }`}
            >
              {dynasty.name}
            </button>
          ))}
        </div>

        {/* Selected Dynasty Feature Card */}
        {(() => {
          const d = HISTORICAL_DYNASTIES[selectedDynastyIndex];
          return (
            <div className="rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] p-6 lg:p-8 border border-[#dec0b7]/45 dark:border-[#43352f] flex flex-col md:flex-row gap-8 items-start">
              <div className="flex-1 flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider font-bold text-[#8b4c00] dark:text-[#ffb778]">
                  <span>{d.period}</span>
                  <span aria-hidden="true">·</span>
                  <span>Seat of Power: {d.capital}</span>
                </div>
                <h3 className="font-serif text-[26px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                  {d.name}
                </h3>
                <p className="text-[15px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed mt-1">
                  {d.legacy}
                </p>

                <div className="mt-4 pt-4 border-t border-[#dec0b7]/35 dark:border-[#43352f]/40 flex flex-col gap-1.5">
                  <span className="text-[11px] uppercase tracking-wider text-[#8a726a] dark:text-[#beada4] font-bold">
                    Key Monuments Documented
                  </span>
                  <p className="text-[13px] font-medium text-[#1d1b18] dark:text-[#f6efe9]">
                    {d.keyMonuments.join('  ·  ')}
                  </p>
                </div>
              </div>

              <div className="w-full md:w-72 flex flex-col gap-3 shrink-0">
                <div className="p-5 rounded-xl bg-[#fff8f3] dark:bg-[#241c18] border border-[#dec0b7]/45 dark:border-[#43352f] flex flex-col gap-2.5">
                  <span className="text-[11px] text-[#9f3c16] dark:text-[#ff8b66] font-bold uppercase tracking-wider">
                    Scholarly Inquiry
                  </span>
                  <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                    Consult the HeritageX Scholar AI for architectural treatises, administrative records, or trade networks of the {d.name}.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAIModal(
                        `Give me a detailed architectural and historical analysis of the ${d.name}`
                      )
                    }
                    className="w-full mt-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[12px] font-semibold transition-colors cursor-pointer text-center"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Query Dynasty Inscriptions</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </ScrollReveal>
      </>
      )}
    </div>
  );
};
