import React from 'react';
import { STATES_DATA } from '../data/heritageData.ts';
import { HeritageImage } from './HeritageImage.tsx';
import { X, ShieldCheck, MapPin, Landmark, Sparkles, ArrowRight } from 'lucide-react';

interface StateExperienceModalProps {
  stateName: string | null;
  onClose: () => void;
  onOpenAIModal: (query: string) => void;
  onNavigateToTab: (tabId: string) => void;
}

export const StateExperienceModal: React.FC<StateExperienceModalProps> = ({
  stateName,
  onClose,
  onOpenAIModal,
  onNavigateToTab,
}) => {
  if (!stateName) return null;
  const state = STATES_DATA[stateName];
  if (!state) return null;

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#fff8f3] dark:bg-[#1a1411] border border-[#dec0b7] dark:border-[#43352f] p-6 lg:p-10 shadow-2xl flex flex-col gap-8 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-6 right-6 p-2 rounded-full bg-[#f3ede7] dark:bg-[#2b211c] text-[#57423b] dark:text-[#d6c6be] hover:text-[#1d1b18] dark:hover:text-white hover:bg-[#ede7e2] dark:hover:bg-[#3a2d26] transition-colors cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {/* State Banner Header */}
        <div className="flex flex-col gap-2 pr-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#8b4c00] dark:text-[#ffb778]">
              {state.region}
            </span>
            <span className="text-[#8a726a] dark:text-[#a8968d]">•</span>
            <span className="text-[11px] font-bold text-[#9f3c16] dark:text-[#ff8b66] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {state.coordinates.lat}, {state.coordinates.lng}
            </span>
          </div>

          <h2 className="font-serif text-[32px] sm:text-[36px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
            {state.name} Cultural Dossier
          </h2>
          <p className="text-[16px] text-[#57423b] dark:text-[#d6c6be] italic">
            {state.epigraph}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <span className="px-3 py-1 rounded-full bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#390c00] dark:text-[#ffe3d2] text-[12px] font-bold">
              State ID: {state.code}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#f3ede7] dark:bg-[#2b211c] text-[#1d1b18] dark:text-[#f6efe9] text-[12px] font-semibold">
              {state.unescoSites}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#f3ede7] dark:bg-[#2b211c] text-[#1d1b18] dark:text-[#f6efe9] text-[12px] font-semibold">
              {state.monumentsCount}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#ffdcc1] dark:bg-[#3d2310] text-[#2e1500] dark:text-[#ffe3d2] text-[12px] font-semibold">
              {state.giCraftsCount} GI Registered Crafts
            </span>
          </div>
        </div>

        {/* Featured Monuments Section */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9] flex items-center gap-2">
              <Landmark className="w-5 h-5 text-[#9f3c16] dark:text-[#ff8b66]" />
              <span>Architectural Sanctuaries &amp; Fortresses</span>
            </h3>
            <button
              onClick={() => {
                onClose();
                onNavigateToTab('heritage-and-history');
              }}
              className="text-[12px] text-[#9f3c16] dark:text-[#ff8b66] font-bold hover:underline cursor-pointer"
            >
              Explore 3D Architectural Models →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.featuredMonuments.map((m, idx) => (
              <div
                key={idx}
                className="rounded-2xl overflow-hidden bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/60 flex flex-col"
              >
                <div className="h-48 overflow-hidden relative">
                  <HeritageImage
                    src={m.image}
                    alt={`${m.name} in ${state.name}`}
                    fallbackTitle={m.name}
                    fallbackSubtitle={m.era}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded bg-black/70 backdrop-blur-xs text-white text-[11px] font-mono">
                    {m.architecture}
                  </div>
                </div>
                <div className="p-4 flex flex-col gap-1.5 flex-1">
                  <span className="text-[11px] text-[#8b4c00] dark:text-[#ffb778] font-semibold">{m.era}</span>
                  <h4 className="font-serif text-[17px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">{m.name}</h4>
                  <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">{m.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Crafts Section */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#9f3c16] dark:text-[#ff8b66]" />
              <span>Living Master Ateliers &amp; GI Registries</span>
            </h3>
            <button
              onClick={() => {
                onClose();
                onNavigateToTab('shop-marketplace');
              }}
              className="text-[12px] text-[#9f3c16] dark:text-[#ff8b66] font-bold hover:underline cursor-pointer"
            >
              Browse Marketplace Items →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {state.featuredCrafts.map((craft, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/40 dark:border-[#43352f]/60 flex flex-col gap-2"
              >
                <div className="h-32 rounded-lg overflow-hidden relative">
                  <HeritageImage
                    src={craft.image}
                    alt={`${craft.name} traditional craft from ${state.name}`}
                    fallbackTitle={craft.name}
                    fallbackSubtitle={craft.giTag}
                    fallbackCategory="GI Craft Archive"
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                    iconSize={22}
                  />
                  <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-mono">
                    {craft.giTag}
                  </span>
                </div>
                <h4 className="font-serif text-[15px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mt-1">{craft.name}</h4>
                <p className="text-[11px] text-[#57423b] dark:text-[#d6c6be] line-clamp-2">{craft.description}</p>
                <span className="text-[10px] text-[#8b4c00] dark:text-[#ffb778] font-bold mt-auto">{craft.artisanCommunity}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Living Traditions List */}
        <div className="p-4 rounded-2xl bg-[#ede7e2] dark:bg-[#261d18] border border-[#dec0b7]/50 dark:border-[#43352f]/60 flex flex-col gap-2">
          <span className="text-[11px] uppercase font-bold text-[#8b4c00] dark:text-[#ffb778]">
            Intangible Performing &amp; Pilgrimage Rhythms
          </span>
          <div className="flex flex-wrap gap-2">
            {state.livingTraditions.map((trad, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-lg bg-[#fff8f3] dark:bg-[#1a1411] text-[#1d1b18] dark:text-[#f6efe9] text-[12px] font-medium border border-[#dec0b7]/40 dark:border-[#43352f]"
              >
                {trad}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#dec0b7]/50 dark:border-[#43352f]/60">
          <button
            onClick={() => {
              onClose();
              onOpenAIModal(`Give me an in-depth scholarly overview of the monuments and artisanal heritage of ${state.name}`);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#ede7e2] dark:bg-[#2b211c] hover:bg-[#dec0b7]/50 dark:hover:bg-[#3a2d26] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-bold transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#8b4c00] dark:text-[#ffb778]" />
            <span>Consult Scholar AI for {state.name}</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onNavigateToTab('tourism');
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-bold transition-all shadow-md cursor-pointer"
          >
            <span>Plan Route &amp; Travel {state.name}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
