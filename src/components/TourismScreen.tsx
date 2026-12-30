import React, { useState, useEffect, useMemo } from 'react';
import { TOUR_ROUTES } from '../data/heritageData.ts';
import { ALL_STATE_NAMES, normalizeStateName } from '../data/allStatesData.ts';
import { FAIR_PRICE_GUIDES } from '../data/stateCulturalDatabase.ts';
import {
  buildStateItinerary,
  TOURISM_INTEREST_OPTIONS,
} from '../data/tourismItineraries.ts';
import { HeritageImage } from './HeritageImage.tsx';
import { ScrollReveal, ScrollStagger, scrollStaggerItem } from './ScrollAnimations.tsx';
import { motion } from 'motion/react';
import {
  Compass,
  Clock,
  MapPin,
  CheckCircle,
  ShieldCheck,
  Sparkles,
  Car,
  Hotel,
  Utensils,
  Ticket,
  Bookmark,
  Trash2,
  Loader2,
  AlertCircle,
  RefreshCw,
  Calendar,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useUserData } from '../context/UserDataContext.tsx';
import { formatFirestoreDate } from '../services/firestoreService.ts';

interface TourismScreenProps {
  onOpenAIModal: (query: string) => void;
  onNavigateToAuth?: (mode?: 'signin' | 'signup' | 'forgot') => void;
  selectedState?: string | null;
}

export const TourismScreen: React.FC<TourismScreenProps> = ({
  onOpenAIModal,
  onNavigateToAuth,
  selectedState,
}) => {
  const { isAuthenticated } = useAuth();
  const { savedTrips, tripsLoading, tripsError, saveTrip, deleteTrip } = useUserData();
  const [activeTab, setActiveTab] = useState<'planner' | 'trails' | 'saved'>('planner');
  const [selectedTourId, setSelectedTourId] = useState<string>(TOUR_ROUTES[0].id);
  const [bookingStatus, setBookingStatus] = useState<string | null>(null);
  const [savingTrip, setSavingTrip] = useState<boolean>(false);
  const [tripFeedback, setTripFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Planner form states
  const [destState, setDestState] = useState<string>(
    selectedState ? normalizeStateName(selectedState) : 'Maharashtra'
  );
  const [days, setDays] = useState<number>(3);
  const [people, setPeople] = useState<number>(2);
  const [budgetTier, setBudgetTier] = useState<'budget' | 'moderate' | 'premium'>('moderate');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'History',
    'Forts',
    'Architecture',
  ]);
  const [variationSeed, setVariationSeed] = useState<number>(0);

  useEffect(() => {
    if (selectedState) {
      setDestState(normalizeStateName(selectedState));
      setVariationSeed(0);
    }
  }, [selectedState]);

  const toggleInterest = (int: string) => {
    setSelectedInterests((prev) =>
      prev.includes(int) ? prev.filter((i) => i !== int) : [...prev, int]
    );
  };

  // Cost calculation (explicitly labeled as illustrative planning estimate)
  const tierMultipliers = {
    budget: { hotelPerNight: 1200, foodPerPersonDay: 450, localTransitPerDay: 500, entryPerPerson: 150 },
    moderate: { hotelPerNight: 3200, foodPerPersonDay: 950, localTransitPerDay: 1600, entryPerPerson: 350 },
    premium: { hotelPerNight: 8500, foodPerPersonDay: 2200, localTransitPerDay: 3800, entryPerPerson: 750 },
  };

  const currentTier = tierMultipliers[budgetTier];
  const roomsNeeded = Math.ceil(people / 2);
  const accommodationTotal = currentTier.hotelPerNight * roomsNeeded * Math.max(1, days - 1);
  const foodTotal = currentTier.foodPerPersonDay * people * days;
  const transitTotal = currentTier.localTransitPerDay * days;
  const entryTotal = currentTier.entryPerPerson * people * Math.min(days * 2, 8);
  const guideTotal = budgetTier === 'budget' ? 0 : days * 1200;

  const totalEstimatedCost = accommodationTotal + foodTotal + transitTotal + entryTotal + guideTotal;
  const perPersonEstimate = Math.round(totalEstimatedCost / people);

  // Never fall back to Maharashtra's fair-price benchmarks for another state!
  const fairPriceAdvice =
    FAIR_PRICE_GUIDES[destState] ||
    FAIR_PRICE_GUIDES[normalizeStateName(destState)] ||
    [];

  // Build geographically clustered multi-stop itinerary
  const generatedItinerary = useMemo(
    () => buildStateItinerary(destState, days, selectedInterests, variationSeed),
    [destState, days, selectedInterests, variationSeed]
  );

  const handleBookGuideDemo = () => {
    setBookingStatus(
      `Demo guide inquiry recorded for "${destState}" (${days} day${days > 1 ? 's' : ''}). No live guide has been booked or charged—confirm accredited guides directly via official ASI or state tourism portals.`
    );
    setTimeout(() => setBookingStatus(null), 6500);
  };

  const handleSaveCustomTrip = async () => {
    setTripFeedback(null);
    if (!isAuthenticated) {
      setTripFeedback({
        type: 'error',
        text: 'Please sign in to save this trip to Cloud Firestore.',
      });
      return;
    }
    setSavingTrip(true);
    try {
      const res = await saveTrip({
        title: `${destState} ${days}-Day ${budgetTier.charAt(0).toUpperCase() + budgetTier.slice(1)} Circuit`,
        tripType: 'custom',
        destState,
        days,
        people,
        budgetTier,
        interests: selectedInterests,
        estimatedTotal: totalEstimatedCost,
        perPersonEstimate,
        notes: generatedItinerary.days
          .map((d) => `Day ${d.dayNum} (${d.baseCity}): ${d.theme}`)
          .join(' | ')
          .slice(0, 480),
      });
      if (res.success) {
        setTripFeedback({
          type: 'success',
          text: `Saved "${destState} ${days}-Day Circuit" to your account.`,
        });
      } else {
        setTripFeedback({ type: 'error', text: res.error || 'Could not save trip.' });
      }
    } finally {
      setSavingTrip(false);
    }
  };

  const handleSaveCuratedTrip = async (tourId: string) => {
    setTripFeedback(null);
    if (!isAuthenticated) {
      setTripFeedback({
        type: 'error',
        text: 'Please sign in to bookmark curated circuits to Cloud Firestore.',
      });
      return;
    }
    const tour = TOUR_ROUTES.find((t) => t.id === tourId) || TOUR_ROUTES[0];
    const parsedDays = parseInt(tour.duration, 10) || 4;
    setSavingTrip(true);
    try {
      const res = await saveTrip({
        title: tour.title,
        tripType: 'curated',
        destState: tour.statesCovered[0] || tour.region,
        days: parsedDays,
        people,
        budgetTier,
        interests: [tour.theme],
        estimatedTotal: totalEstimatedCost,
        perPersonEstimate,
        routeId: tour.id,
        notes: tour.description.slice(0, 480),
      });
      if (res.success) {
        setTripFeedback({
          type: 'success',
          text: `Bookmarked "${tour.title}" to Saved Trips.`,
        });
      } else {
        setTripFeedback({ type: 'error', text: res.error || 'Could not save curated circuit.' });
      }
    } finally {
      setSavingTrip(false);
    }
  };

  const handleRegenerateAlternate = () => {
    setVariationSeed((prev) => prev + 1);
  };

  const slotAccent = (slot: string) => {
    switch (slot) {
      case 'Morning':
        return 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300/70 dark:border-amber-800';
      case 'Late Morning':
        return 'bg-orange-100 dark:bg-orange-950/60 text-orange-900 dark:text-orange-300 border-orange-300/70 dark:border-orange-800';
      case 'Lunch':
        return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-300/70 dark:border-emerald-800';
      case 'Afternoon':
        return 'bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#7c2a0c] dark:text-[#ffb59c] border-[#9f3c16]/30';
      default:
        return 'bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border-stone-300 dark:border-stone-700';
    }
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-5 lg:px-12 py-10 flex flex-col gap-10">
      {/* Header */}
      <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#dec0b7]/40 dark:border-[#43352f]/60 pb-6">
        <div className="max-w-3xl flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-widest text-[#9f3c16] dark:text-[#ff8b66] font-bold">
            Heritage Travel Corridors &amp; Planning Estimator
          </span>
          <h1 className="font-serif text-headline-xl-mobile lg:text-headline-xl text-[#1d1b18] dark:text-[#f6efe9] font-bold">
            Plan Your Journey{' '}
            <span className="italic text-[#8b4c00] dark:text-[#ffb778] font-normal">
              Across Bharat
            </span>
          </h1>
          <p className="text-[15px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
            Build geographically clustered day-wise itineraries tailored to your interests, estimate planning costs, and sync saved trips with Cloud Firestore.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-1 bg-[#f3ede7] dark:bg-[#1a1412] p-1.5 rounded-2xl border border-[#dec0b7]/50 dark:border-[#43352f] self-start md:self-auto">
          <button
            onClick={() => setActiveTab('planner')}
            className={`px-4 py-2 rounded-xl text-[13px] font-bold transition-all cursor-pointer ${
              activeTab === 'planner'
                ? 'bg-[#9f3c16] text-white shadow-sm'
                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f6efe9]'
            }`}
          >
            Custom Trip Planner
          </button>
          <button
            onClick={() => setActiveTab('trails')}
            className={`px-4 py-2 rounded-xl text-[13px] font-bold transition-all cursor-pointer ${
              activeTab === 'trails'
                ? 'bg-[#9f3c16] text-white shadow-sm'
                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f6efe9]'
            }`}
          >
            Curated Circuits
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`px-4 py-2 rounded-xl text-[13px] font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'saved'
                ? 'bg-[#9f3c16] text-white shadow-sm'
                : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-[#f6efe9]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({savedTrips.length})</span>
          </button>
        </div>
      </ScrollReveal>

      {bookingStatus && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200 text-[13px] font-medium flex items-start gap-3 animate-in fade-in">
          <Info className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>{bookingStatus}</span>
        </div>
      )}

      {tripFeedback && (
        <div
          className={`p-3.5 rounded-xl border text-[13px] font-medium flex items-center gap-2.5 animate-in fade-in ${
            tripFeedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200'
          }`}
        >
          {tripFeedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{tripFeedback.text}</span>
        </div>
      )}

      {activeTab === 'planner' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Inputs */}
          <ScrollReveal
            direction="left"
            className="lg:col-span-5 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-md p-6 flex flex-col gap-6"
          >
            <h3 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#9f3c16] dark:text-[#ff8b66]" />
              <span>Trip Parameters</span>
            </h3>

            {/* Destination State (all 36 States & UTs) */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="planner-state-select"
                className="text-[12px] font-bold text-[#8a726a] dark:text-[#beada4] uppercase"
              >
                Destination State / Union Territory (36)
              </label>
              <select
                id="planner-state-select"
                value={destState}
                onChange={(e) => {
                  setDestState(e.target.value);
                  setVariationSeed(0);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7] dark:border-[#43352f] text-[13px] font-bold text-[#1d1b18] dark:text-[#f6efe9] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/30"
              >
                {ALL_STATE_NAMES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Number of Days */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-bold text-[#8a726a] dark:text-[#beada4] uppercase">
                Duration: {days} {days === 1 ? 'Day' : 'Days'}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 5, 7].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDays(d)}
                    className={`py-2 rounded-xl text-[12px] font-bold transition-colors cursor-pointer border ${
                      days === d
                        ? 'bg-[#9f3c16] text-white border-[#9f3c16]'
                        : 'bg-[#f9f2ed] dark:bg-[#221a16] text-[#57423b] dark:text-[#d6c6be] border-[#dec0b7]/40 dark:border-[#43352f]/40 hover:bg-[#ede7e2] dark:hover:bg-[#2c211c]'
                    }`}
                  >
                    {d} {d === 1 ? 'Day' : 'Days'}
                  </button>
                ))}
              </div>
            </div>

            {/* Number of People */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-bold text-[#8a726a] dark:text-[#beada4] uppercase">
                Travelers: {people} Person(s)
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 6].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPeople(p)}
                    className={`py-2 rounded-xl text-[12px] font-bold transition-colors cursor-pointer border ${
                      people === p
                        ? 'bg-[#9f3c16] text-white border-[#9f3c16]'
                        : 'bg-[#f9f2ed] dark:bg-[#221a16] text-[#57423b] dark:text-[#d6c6be] border-[#dec0b7]/40 dark:border-[#43352f]/40 hover:bg-[#ede7e2] dark:hover:bg-[#2c211c]'
                    }`}
                  >
                    {p === 6 ? '6' : p}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget Tier */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-bold text-[#8a726a] dark:text-[#beada4] uppercase">
                Budget Tier
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['budget', 'moderate', 'premium'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBudgetTier(tier)}
                    className={`py-2 rounded-xl text-[12px] font-bold capitalize transition-colors cursor-pointer border ${
                      budgetTier === tier
                        ? 'bg-[#9f3c16] text-white border-[#9f3c16]'
                        : 'bg-[#f9f2ed] dark:bg-[#221a16] text-[#57423b] dark:text-[#d6c6be] border-[#dec0b7]/40 dark:border-[#43352f]/40 hover:bg-[#ede7e2] dark:hover:bg-[#2c211c]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Interests */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-bold text-[#8a726a] dark:text-[#beada4] uppercase">
                Key Interests
              </label>
              <div className="flex flex-wrap gap-1.5">
                {TOURISM_INTEREST_OPTIONS.map((int) => (
                  <button
                    key={int}
                    type="button"
                    onClick={() => toggleInterest(int)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer border ${
                      selectedInterests.includes(int)
                        ? 'bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#390c00] dark:text-[#ffb59c] border-[#9f3c16] dark:border-[#ff8b66]'
                        : 'bg-[#f9f2ed] dark:bg-[#221a16] text-[#57423b] dark:text-[#d6c6be] border-[#dec0b7]/40 dark:border-[#43352f]/40 hover:bg-[#ede7e2] dark:hover:bg-[#2c211c]'
                    }`}
                  >
                    {selectedInterests.includes(int) ? '✓ ' : '+ '}
                    {int}
                  </button>
                ))}
              </div>
            </div>

            {/* Season & Practical Advisory */}
            <div className="p-3.5 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/60 flex flex-col gap-2 text-[12px]">
              <div className="flex items-start gap-2 text-[#1d1b18] dark:text-[#f6efe9]">
                <Calendar className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Best Season Window</span>
                  <span className="text-[#57423b] dark:text-[#d6c6be]">
                    {generatedItinerary.bestSeason}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2 pt-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 text-[#57423b] dark:text-[#d6c6be]">
                <Info className="w-4 h-4 text-[#8b4c00] dark:text-[#ffb778] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{generatedItinerary.advisory}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleRegenerateAlternate}
                className="w-full py-2.5 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] hover:bg-[#ede7e2] dark:hover:bg-[#2e231e] border border-[#dec0b7] dark:border-[#43352f] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
                <span>
                  Regenerate / Alternate Focus
                  {variationSeed > 0 ? ` (Option #${variationSeed + 1})` : ''}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenAIModal(
                    `Generate a realistic ${days}-day ${budgetTier} heritage itinerary for ${people} traveler(s) in ${destState}, clustered by city so travel stays practical. Interests: ${selectedInterests.join(', ') || 'General Heritage'}. Flag weekly monument closure days to verify.`
                  )
                }
                className="w-full py-2.5 rounded-xl bg-[#ede7e2] dark:bg-[#281e1a] hover:bg-[#dec0b7]/50 dark:hover:bg-[#382b25] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#8b4c00] dark:text-[#ffb778]" />
                <span>Ask AI for Tailored Advice</span>
              </button>
            </div>
          </ScrollReveal>

          {/* Right Column: Budget Estimate & Multi-Stop Clustered Itinerary */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Cost Estimate Box */}
            <ScrollReveal direction="right">
              <div className="rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/60 dark:border-[#43352f] shadow-sm p-6 flex flex-col gap-5">
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#8b4c00] dark:text-[#ffb778] tracking-wider">
                      Illustrative Planning Estimate
                    </span>
                    <h3 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                      Estimated Trip Expense: {destState}
                    </h3>
                    <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                      {days} {days === 1 ? 'Day' : 'Days'} • {people} Travelers •{' '}
                      {budgetTier.toUpperCase()} Tier
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-[#8a726a] dark:text-[#beada4] uppercase font-bold">
                      Approx. Total
                    </span>
                    <div className="font-serif text-[28px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                      ₹{totalEstimatedCost.toLocaleString('en-IN')}
                    </div>
                    <span className="text-[12px] text-[#8b4c00] dark:text-[#ffb778] font-bold">
                      (₹{perPersonEstimate.toLocaleString('en-IN')} per person)
                    </span>
                  </div>
                </div>

                {/* Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
                  <div className="p-3 rounded-xl bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col gap-0.5">
                    <div className="flex items-center gap-1 text-[#8a726a] dark:text-[#beada4] font-bold text-[10px] uppercase">
                      <Car className="w-3.5 h-3.5" /> Local Transit
                    </div>
                    <strong className="text-[#1d1b18] dark:text-[#f6efe9]">
                      ₹{transitTotal.toLocaleString('en-IN')}
                    </strong>
                    <span className="text-[10px] text-[#57423b] dark:text-[#d6c6be]">
                      Cab / Auto estimate
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col gap-0.5">
                    <div className="flex items-center gap-1 text-[#8a726a] dark:text-[#beada4] font-bold text-[10px] uppercase">
                      <Hotel className="w-3.5 h-3.5" /> Stay ({roomsNeeded} rm)
                    </div>
                    <strong className="text-[#1d1b18] dark:text-[#f6efe9]">
                      ₹{accommodationTotal.toLocaleString('en-IN')}
                    </strong>
                    <span className="text-[10px] text-[#57423b] dark:text-[#d6c6be]">
                      {Math.max(1, days - 1)} night(s)
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col gap-0.5">
                    <div className="flex items-center gap-1 text-[#8a726a] dark:text-[#beada4] font-bold text-[10px] uppercase">
                      <Utensils className="w-3.5 h-3.5" /> Food
                    </div>
                    <strong className="text-[#1d1b18] dark:text-[#f6efe9]">
                      ₹{foodTotal.toLocaleString('en-IN')}
                    </strong>
                    <span className="text-[10px] text-[#57423b] dark:text-[#d6c6be]">
                      Daily meal estimate
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-col gap-0.5">
                    <div className="flex items-center gap-1 text-[#8a726a] dark:text-[#beada4] font-bold text-[10px] uppercase">
                      <Ticket className="w-3.5 h-3.5" /> Entry &amp; Guide
                    </div>
                    <strong className="text-[#1d1b18] dark:text-[#f6efe9]">
                      ₹{(entryTotal + guideTotal).toLocaleString('en-IN')}
                    </strong>
                    <span className="text-[10px] text-[#57423b] dark:text-[#d6c6be]">
                      Indicative tickets
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-[#8a726a] dark:text-[#beada4]">
                  Figures above are indicative planning estimates (not live quotes). Confirm official ASI ticket tariffs, seasonal hotel rates, and long-distance rail/flight fares independently.
                </p>
              </div>
            </ScrollReveal>

            {/* Day-by-Day Multi-Stop Clustered Itinerary */}
            <ScrollReveal direction="up">
              <div className="rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-sm p-6 flex flex-col gap-5">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <h3 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                      Day-by-Day Clustered Itinerary
                    </h3>
                    <span className="text-[11px] text-[#8a726a] dark:text-[#beada4]">
                      {generatedItinerary.isDetailed
                        ? `Geographically clustered multi-stop schedule for ${destState}`
                        : `Structured regional framework using verified ${destState} highlights`}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                      generatedItinerary.isDetailed
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300/70 dark:border-emerald-800'
                        : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-800'
                    }`}
                  >
                    {generatedItinerary.isDetailed ? 'Detailed Route' : 'Planning Template'}
                  </span>
                </div>

                <ScrollStagger className="flex flex-col gap-5">
                  {generatedItinerary.days.map((plan) => (
                    <motion.div
                      key={`${destState}-${plan.dayNum}-${variationSeed}`}
                      variants={scrollStaggerItem}
                      className="p-4 sm:p-5 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/50 dark:border-[#43352f]/60 flex flex-col gap-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded bg-[#9f3c16] text-white text-[11px] font-bold">
                            Day {plan.dayNum}
                          </span>
                          <span className="text-[11px] font-bold text-[#8b4c00] dark:text-[#ffb778] flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" /> Base: {plan.baseCity}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#8a726a] dark:text-[#beada4] font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {plan.totalHours}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-serif text-[17px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                          {plan.theme}
                        </h4>
                        <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] mt-0.5">
                          {plan.summary}
                        </p>
                      </div>

                      {/* Multi-Stop Timeline */}
                      <div className="flex flex-col gap-2.5 pt-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/50">
                        {plan.stops.map((stop, sIdx) => (
                          <div
                            key={`${stop.slot}-${sIdx}`}
                            className="p-3 rounded-lg bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/40 dark:border-[#43352f]/50 flex flex-col gap-1"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${slotAccent(stop.slot)}`}
                                >
                                  {stop.slot}
                                </span>
                                <strong className="text-[13px] text-[#1d1b18] dark:text-[#f6efe9]">
                                  {stop.title}
                                </strong>
                              </div>
                              <span className="text-[11px] text-[#8a726a] dark:text-[#beada4] font-medium">
                                {stop.duration}
                              </span>
                            </div>
                            <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                              {stop.details}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1">
                              <span className="text-[#8a726a] dark:text-[#beada4]">
                                <strong>Transit:</strong> {stop.transit}
                              </span>
                              {stop.closureNote && (
                                <span className="text-amber-800 dark:text-amber-300 font-semibold">
                                  Note: {stop.closureNote}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 flex flex-wrap justify-between items-center gap-2 text-[11px]">
                        <span className="text-[#57423b] dark:text-[#d6c6be]">
                          <strong>Next leg:</strong> {plan.nextLeg}
                        </span>
                        {plan.matchedInterests.length > 0 && (
                          <span className="text-[#8b4c00] dark:text-[#ffb778] font-semibold">
                            Matches: {plan.matchedInterests.slice(0, 3).join(', ')}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </ScrollStagger>

                <div className="pt-2 flex flex-wrap justify-between items-center gap-3 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleBookGuideDemo}
                      className="px-5 py-2.5 rounded-xl bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Request Guide (Demo)
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSaveCustomTrip()}
                      disabled={savingTrip}
                      className="px-4 py-2.5 rounded-xl bg-[#f3ede7] dark:bg-[#281e1a] border border-[#dec0b7] dark:border-[#43352f] hover:bg-[#ede7e2] dark:hover:bg-[#332621] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {savingTrip ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#9f3c16]" />
                      ) : (
                        <Bookmark className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
                      )}
                      <span>Save Trip</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAIModal(
                        `Give me a practical packing checklist, seasonal weather overview, and etiquette tips for traveling in ${destState}.`
                      )
                    }
                    className="text-[12px] font-bold text-[#9f3c16] dark:text-[#ff8b66] hover:underline cursor-pointer"
                  >
                    Weather &amp; Packing Advisory →
                  </button>
                </div>
              </div>
            </ScrollReveal>

            {/* Tourist Protection / Fair Fare Benchmark Card (Strictly state-specific) */}
            <ScrollReveal direction="up">
              <div className="p-5 rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] flex flex-col gap-3">
                <div className="flex items-center gap-2 text-[#9f3c16] dark:text-[#ff8b66]">
                  <ShieldCheck className="w-5 h-5" />
                  <h4 className="font-serif text-[16px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                    Tourist Protection &amp; Local Transport Guidance
                  </h4>
                </div>
                {fairPriceAdvice.length > 0 ? (
                  <>
                    <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                      Indicative benchmarks for {destState} (always insist on meters or official prepaid booths):
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                      {fairPriceAdvice.slice(0, 2).map((adv, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-lg bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/40"
                        >
                          <strong className="text-[#1d1b18] dark:text-[#f6efe9] block">
                            {adv.service}
                          </strong>
                          <span className="text-[#9f3c16] dark:text-[#ff8b66] font-semibold">
                            {adv.typicalRange}
                          </span>
                          <p className="text-[#57423b] dark:text-[#d6c6be] mt-1">{adv.advice}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                    State-specific local fare benchmarks for {destState} have not been added yet. Use official prepaid taxi/auto counters at airports and railway stations, confirm fares upfront, and check {destState} Tourism advisories.
                  </p>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      ) : activeTab === 'trails' ? (
        /* Curated Grand Circuits Tab */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#8a726a] dark:text-[#beada4]">
              National Master Trails
            </span>
            <ScrollStagger className="flex flex-col gap-3">
              {TOUR_ROUTES.map((tour) => {
                const isSelected = tour.id === selectedTourId;
                return (
                  <motion.div
                    key={tour.id}
                    variants={scrollStaggerItem}
                    onClick={() => setSelectedTourId(tour.id)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-[#f3ede7] dark:bg-[#241c18] border-[#9f3c16] dark:border-[#ff8b66] shadow-md ring-1 ring-[#9f3c16]/30'
                        : 'bg-[#fff8f3] dark:bg-[#1a1412] border-[#dec0b7]/40 dark:border-[#43352f]/40 hover:bg-[#f9f2ed] dark:hover:bg-[#201814]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778]">
                        {tour.region}
                      </span>
                      <span className="text-[12px] font-semibold text-[#57423b] dark:text-[#d6c6be] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {tour.duration}
                      </span>
                    </div>
                    <h3 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                      {tour.title}
                    </h3>
                    <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] line-clamp-2">
                      {tour.description}
                    </p>
                  </motion.div>
                );
              })}
            </ScrollStagger>
          </div>

          <ScrollReveal
            direction="right"
            className="lg:col-span-7 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] shadow-md p-6 lg:p-8 flex flex-col gap-6"
          >
            {(() => {
              const selectedTour = TOUR_ROUTES.find((t) => t.id === selectedTourId) || TOUR_ROUTES[0];
              return (
                <>
                  <div className="relative h-72 rounded-xl overflow-hidden shadow-xs">
                    <HeritageImage
                      src={selectedTour.image}
                      alt={selectedTour.title}
                      fallbackTitle={selectedTour.title}
                      fallbackSubtitle={selectedTour.region}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <span className="px-2.5 py-1 rounded bg-[#9f3c16] text-white text-[10px] font-bold uppercase tracking-wider">
                        {selectedTour.theme}
                      </span>
                      <h2 className="font-serif text-[24px] font-bold text-white mt-1">
                        {selectedTour.title}
                      </h2>
                      <p className="text-[12px] text-white/85 flex items-center gap-2 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#ffdcc1]" />
                        {selectedTour.region} • {selectedTour.duration}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <h4 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                      Trail Dossier
                    </h4>
                    <p className="text-[14px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                      {selectedTour.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <span className="text-[11px] uppercase tracking-wider font-bold text-[#8a726a] dark:text-[#beada4]">
                      Key Heritage Waypoints &amp; Experiences
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedTour.highlights.map((h, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/40 flex items-center gap-2.5 text-[13px] text-[#1d1b18] dark:text-[#f6efe9] font-medium"
                        >
                          <CheckCircle className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#dec0b7]/40 dark:border-[#43352f]/40 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenAIModal(`Give me historical context and seasonal tips on ${selectedTour.title}`)
                      }
                      className="px-4 py-2.5 rounded-lg bg-[#ede7e2] dark:bg-[#281e1a] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold hover:bg-[#dec0b7]/50 dark:hover:bg-[#342621] cursor-pointer"
                    >
                      Ask AI about Route
                    </button>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleSaveCuratedTrip(selectedTour.id)}
                        disabled={savingTrip}
                        className="px-4 py-2.5 rounded-lg border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#221a16] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Bookmark className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66]" />
                        <span>Save Circuit</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBookGuideDemo}
                        className="px-6 py-2.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-bold shadow-sm cursor-pointer"
                      >
                        Request Guide (Demo)
                      </button>
                    </div>
                  </div>
                </>
              );
            })()}
          </ScrollReveal>
        </div>
      ) : (
        /* Saved Trips Tab (Cloud Firestore) */
        <ScrollReveal className="flex flex-col gap-5">
          {!isAuthenticated ? (
            <div className="p-10 rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] text-center flex flex-col items-center gap-3">
              <Bookmark className="w-10 h-10 text-[#dec0b7]" />
              <h3 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                Sign In to Access Saved Trips
              </h3>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] max-w-md">
                Your custom itineraries and bookmarked circuits are stored privately in Cloud Firestore under your account.
              </p>
              {onNavigateToAuth && (
                <div className="flex items-center gap-2.5 mt-1">
                  <button
                    type="button"
                    onClick={() => onNavigateToAuth('signin')}
                    className="px-4 py-2 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[12px] font-bold cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToAuth('signup')}
                    className="px-4 py-2 rounded-lg border border-[#dec0b7] dark:border-[#43352f] text-[#1d1b18] dark:text-[#f6efe9] text-[12px] font-bold cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              )}
            </div>
          ) : tripsLoading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-[#8a726a]">
              <Loader2 className="w-5 h-5 animate-spin text-[#9f3c16]" />
              <span className="text-[13px]">Loading saved trips from Cloud Firestore...</span>
            </div>
          ) : tripsError ? (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-800 dark:text-red-200 text-[13px]">
              {tripsError}
            </div>
          ) : savedTrips.length === 0 ? (
            <div className="p-10 rounded-2xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] text-center flex flex-col items-center gap-3">
              <Compass className="w-10 h-10 text-[#dec0b7]" />
              <h3 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                No Saved Trips Yet
              </h3>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] max-w-md">
                Plan a custom itinerary or pick a Curated Circuit and click &ldquo;Save Trip&rdquo; to keep it synced across sessions.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedTrips.map((trip) => (
                <div
                  key={trip.tripId}
                  className="p-5 rounded-2xl bg-[#fff8f3] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778]">
                        {trip.tripType === 'curated' ? 'Curated Circuit' : 'Custom Planner'} · {trip.destState}
                      </span>
                      <h4 className="font-serif text-[17px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mt-0.5">
                        {trip.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteTrip(trip.tripId)}
                      className="p-1.5 rounded-lg text-[#8a726a] hover:text-rose-600 hover:bg-[#ede7e2] dark:hover:bg-[#2a201b] cursor-pointer"
                      title="Delete saved trip"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#57423b] dark:text-[#d6c6be]">
                    <span>{trip.days} Day(s)</span>
                    <span>{trip.people} Traveler(s)</span>
                    <span className="capitalize">{trip.budgetTier}</span>
                  </div>
                  {trip.notes && (
                    <p className="text-[11px] text-[#57423b] dark:text-[#beada4] line-clamp-2">
                      {trip.notes}
                    </p>
                  )}
                  {trip.interests.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {trip.interests.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded bg-[#f3ede7] dark:bg-[#241c18] text-[10px] font-semibold text-[#57423b] dark:text-[#d6c6be]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto pt-3 border-t border-[#dec0b7]/30 flex items-center justify-between text-[12px]">
                    <span className="font-serif text-[18px] font-bold text-[#9f3c16] dark:text-[#ff8b66]">
                      ₹{trip.estimatedTotal.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#8a726a] dark:text-[#a8978e]">
                      {formatFirestoreDate(trip.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollReveal>
      )}
    </div>
  );
};
