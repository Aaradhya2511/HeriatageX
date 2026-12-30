import React, { Suspense, useState, useEffect } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  MapPin,
  Calendar,
  ShieldCheck,
  Box,
  Images,
  BookOpen,
  ExternalLink,
  X,
  ZoomIn,
  Landmark,
  AlertCircle,
  CheckCircle2,
  Scale,
  ScrollText,
  Info,
  Compass,
  Clock,
  Hammer,
  Layers,
  History,
  Wrench,
  Lightbulb,
  Loader2,
} from 'lucide-react';
import {
  HeritageMonumentRecord,
  MonumentAssetEntry,
  EvidenceType,
  getSourcesByIds,
} from '../data/heritage/index.ts';
import { HeritageImage } from './HeritageImage.tsx';
import { useUserData } from '../context/UserDataContext.tsx';

const Monument3DViewer = React.lazy(() =>
  import('./Monument3DViewer.tsx').then((m) => ({ default: m.Monument3DViewer }))
);

interface MonumentDetailViewProps {
  monument: HeritageMonumentRecord;
  asset: MonumentAssetEntry;
  onBack: () => void;
  onOpenAIModal: (prompt: string) => void;
}

function getEvidenceBadge(type: EvidenceType) {
  switch (type) {
    case 'verified_history':
      return {
        label: 'Verified Historical Evidence',
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
        className:
          'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
      };
    case 'scholarly_interpretation':
      return {
        label: 'Scholarly Interpretation',
        icon: <Scale className="w-3.5 h-3.5" />,
        className:
          'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/70',
      };
    case 'local_legend':
    default:
      return {
        label: 'Local Legend / Tradition',
        icon: <ScrollText className="w-3.5 h-3.5" />,
        className:
          'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
      };
  }
}

export const MonumentDetailView: React.FC<MonumentDetailViewProps> = ({
  monument,
  asset,
  onBack,
  onOpenAIModal,
}) => {
  const [activeSection, setActiveSection] = useState<'3d' | 'gallery' | 'dossier'>('3d');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const { toggleWishlist, isWishlisted } = useUserData();

  const savedKey = `Monument: ${monument.name} (${monument.stateOrUt})`;
  const saved = isWishlisted(savedKey);

  const sources = getSourcesByIds(monument.dossier.sourceIds);

  useEffect(() => {
    setActiveSection('3d');
    setLightboxIndex(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [monument.id]);

  // Escape closes lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex]);

  const activePhoto = lightboxIndex !== null ? asset.galleryImages[lightboxIndex] : null;

  return (
    <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Back navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#f4ebe3] dark:bg-[#221b17] hover:bg-[#e9ddd2] dark:hover:bg-[#2d241e] border border-[#dec0b7] dark:border-[#43352f] text-sm font-semibold text-[#1d1b18] dark:text-[#f5ede7] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {monument.stateOrUt} Monuments</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void toggleWishlist(savedKey)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
              saved
                ? 'bg-[#9f3c16] text-white border-[#9f3c16]'
                : 'bg-[#fff8f3] dark:bg-[#1e1814] text-[#1d1b18] dark:text-[#f5ede7] border-[#dec0b7] dark:border-[#43352f] hover:border-[#9f3c16]'
            }`}
          >
            {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            <span>{saved ? 'Saved' : 'Save Monument'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenAIModal(
                `Provide verified historical facts, architectural details, and key scholarly sources for ${monument.name} in ${monument.stateOrUt}, India. Clearly distinguish verified evidence from local legends.`
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#ffdcc1]" />
            <span>Ask Scholar AI</span>
          </button>
        </div>
      </div>

      {/* Hero Header Card */}
      <section className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-2.5 py-1 rounded-md bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#7c290c] dark:text-[#ffb499] text-[11px] font-bold uppercase tracking-wider">
            {monument.category}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white dark:bg-[#261f1a] border border-[#dec0b7] dark:border-[#43352f] text-[11px] font-semibold text-[#57423b] dark:text-[#e3d2c9]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9f3c16] dark:text-[#ff8b66]" />
            {monument.protectionStatus}
            {monument.unescoId ? ` (#${monument.unescoId})` : ''}
          </span>
          {asset.modelType === 'procedural_reconstruction' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-300 text-[11px] font-semibold">
              <Box className="w-3.5 h-3.5" />
              3D Reconstruction Ready
            </span>
          )}
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1d1b18] dark:text-[#f8f1eb] leading-tight">
          {monument.name}
        </h1>
        {monument.alternateNames && monument.alternateNames.length > 0 && (
          <p className="text-sm text-[#765c52] dark:text-[#cbb6ab] mt-1">
            Also known as: {monument.alternateNames.join(' · ')}
          </p>
        )}

        <p className="text-[15px] text-[#4c3932] dark:text-[#dfd0c7] mt-4 max-w-4xl leading-relaxed">
          {monument.shortDescription}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-[#e5d2c7] dark:border-[#362b24]">
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-[#7a6157] dark:text-[#b8a298]">
                Location
              </p>
              <p className="text-sm font-medium text-[#1d1b18] dark:text-[#f2e8e0]">
                {monument.cityOrLocation}, {monument.stateOrUt}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-[#7a6157] dark:text-[#b8a298]">
                Construction Period
              </p>
              <p className="text-sm font-medium text-[#1d1b18] dark:text-[#f2e8e0]">
                {monument.constructionPeriod}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Landmark className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-[#7a6157] dark:text-[#b8a298]">
                Dynasty / Culture
              </p>
              <p className="text-sm font-medium text-[#1d1b18] dark:text-[#f2e8e0]">
                {monument.dynastyOrCulture}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Compass className="w-4 h-4 text-[#9f3c16] dark:text-[#ff8b66] mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] uppercase tracking-wider font-bold text-[#7a6157] dark:text-[#b8a298]">
                Monument ID
              </p>
              <p className="text-xs font-mono font-semibold text-[#57423b] dark:text-[#d9c7be] break-all mt-0.5">
                {monument.id}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Section Tabs */}
      <div
        className="flex flex-wrap items-center gap-2 border-b border-[#dec0b7] dark:border-[#3d3129] pb-2"
        role="tablist"
        aria-label="Monument detail sections"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === '3d'}
          onClick={() => setActiveSection('3d')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
            activeSection === '3d'
              ? 'bg-[#9f3c16] text-white shadow-sm'
              : 'bg-[#f4ebe3] dark:bg-[#221b17] text-[#4c3932] dark:text-[#dfd0c7] hover:bg-[#e8dcd0] dark:hover:bg-[#2d241e]'
          }`}
        >
          <Box className="w-4 h-4" />
          <span>3D Model & Wireframe</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'gallery'}
          onClick={() => setActiveSection('gallery')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
            activeSection === 'gallery'
              ? 'bg-[#9f3c16] text-white shadow-sm'
              : 'bg-[#f4ebe3] dark:bg-[#221b17] text-[#4c3932] dark:text-[#dfd0c7] hover:bg-[#e8dcd0] dark:hover:bg-[#2d241e]'
          }`}
        >
          <Images className="w-4 h-4" />
          <span>Photo Gallery ({asset.galleryImages.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'dossier'}
          onClick={() => setActiveSection('dossier')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
            activeSection === 'dossier'
              ? 'bg-[#9f3c16] text-white shadow-sm'
              : 'bg-[#f4ebe3] dark:bg-[#221b17] text-[#4c3932] dark:text-[#dfd0c7] hover:bg-[#e8dcd0] dark:hover:bg-[#2d241e]'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Full 15-Section History Dossier</span>
        </button>
      </div>

      {/* Section A: Interactive 3D Viewer */}
      {activeSection === '3d' && (
        <section className="space-y-4">
          <Suspense
            fallback={
              <div className="rounded-2xl overflow-hidden border border-[#dec0b7] dark:border-[#43352f] bg-[#1b1613] shadow-lg flex flex-col">
                <div className="flex items-center justify-between px-4 py-3 bg-[#241d19] border-b border-white/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#d9cbc3]">
                    <Box className="w-3.5 h-3.5 text-[#ff9c7d]" />
                    <span>Solid 3D</span>
                  </div>
                  <span className="text-[11px] text-[#cbbab0]">Preparing 3D Viewer...</span>
                </div>
                <div className="h-[360px] sm:h-[440px] lg:h-[480px] flex flex-col items-center justify-center bg-[#1b1613] text-[#f3e9e1] px-6 text-center">
                  <div className="w-full max-w-sm rounded-2xl border border-[#4a3930] bg-[#241d19] p-6 shadow-xl space-y-3">
                    <div className="flex items-center justify-center gap-2.5 text-[#ff9c7d]">
                      <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                      <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
                        Step 1 of 5
                      </span>
                    </div>
                    <h4 className="font-serif text-lg font-bold text-[#faf4ef] leading-snug">
                      {monument.name}
                    </h4>
                    <p className="text-xs font-semibold text-[#e8b49a]">
                      Initializing 3D Viewport
                    </p>
                    <p className="text-xs text-[#cbbab0]">
                      Loading Three.js engine in background...
                    </p>
                  </div>
                </div>
                <div className="px-4 py-2.5 bg-[#241d19] border-t border-white/10 text-[11px] text-[#d9cbc3]">
                  Illustrative Architectural Reconstruction — Interactive 3D Workspace
                </div>
              </div>
            }
          >
            <Monument3DViewer monumentName={monument.name} asset={asset} />
          </Suspense>
          <div className="rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-4 flex flex-col sm:flex-row sm:items-start gap-3">
            <Info className="w-5 h-5 text-[#9f3c16] dark:text-[#ff8b66] shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-bold text-[#1d1b18] dark:text-[#f5ede7]">
                Asset Verification Note
              </p>
              <p className="text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
                {asset.modelNote}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Section B: Verified Image Gallery */}
      {activeSection === 'gallery' && (
        <section className="space-y-4">
          {asset.galleryImages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {asset.galleryImages.map((img, idx) => (
                <article
                  key={`${monument.id}-img-${idx}`}
                  className="rounded-2xl overflow-hidden border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1d1714] shadow-sm flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group relative aspect-[4/3] w-full overflow-hidden bg-[#efe6de] dark:bg-[#241d19] cursor-pointer"
                    aria-label={`Open ${img.caption} in lightbox`}
                  >
                    <HeritageImage
                      src={img.url}
                      alt={img.caption}
                      fallbackTitle={monument.name}
                      fallbackSubtitle={monument.stateOrUt}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/65 text-white text-[11px] font-semibold opacity-90 group-hover:opacity-100">
                      <ZoomIn className="w-3.5 h-3.5" />
                      Expand
                    </span>
                  </button>
                  <div className="p-4 space-y-2 text-xs">
                    <p className="text-sm font-semibold text-[#1d1b18] dark:text-[#f5ede7] leading-snug">
                      {img.caption}
                    </p>
                    <p className="text-[#57423b] dark:text-[#cdb9ae]">
                      <strong>Creator:</strong> {img.creator}
                    </p>
                    <p className="text-[#57423b] dark:text-[#cdb9ae]">
                      <strong>Licence:</strong> {img.licence}
                    </p>
                    <a
                      href={img.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#9f3c16] dark:text-[#ff8b66] font-semibold hover:underline"
                    >
                      <span>Source: {img.sourceName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-8 md:p-12 text-center flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#efe4db] dark:bg-[#2a211c] flex items-center justify-center text-[#85513e] dark:text-[#e6b8a2]">
                <Images className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#1d1b18] dark:text-[#f5ede7]">
                Verified photographs pending archival curation
              </h3>
              <p className="text-sm text-[#57423b] dark:text-[#d6c6be] max-w-lg leading-relaxed">
                HeritageX strictly forbids substituting unrelated stock images or photos of other monuments. No verified, licence-attributed photograph is bundled for <strong>{monument.name}</strong> yet.
              </p>
              <div className="mt-2 px-4 py-2 rounded-lg bg-white dark:bg-[#251e1a] border border-[#dec0b7] dark:border-[#43352f] text-xs text-[#57423b] dark:text-[#d6c6be]">
                Recommended archival query:{' '}
                <span className="font-mono font-semibold text-[#9f3c16] dark:text-[#ff9c7d]">
                  {asset.imageSearchQuery}
                </span>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Always show the 15-Section Dossier cleanly when selected (or quick jump below) */}
      {activeSection === 'dossier' && (
        <section className="space-y-6">
          {/* Evidence Legend */}
          <div className="rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-4 flex flex-wrap items-center gap-3 text-xs">
            <span className="font-bold uppercase tracking-wider text-[#57423b] dark:text-[#d9c7be]">
              Evidence Key:
            </span>
            {(['verified_history', 'scholarly_interpretation', 'local_legend'] as EvidenceType[]).map(
              (type) => {
                const badge = getEvidenceBadge(type);
                return (
                  <span
                    key={type}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold ${badge.className}`}
                  >
                    {badge.icon}
                    {badge.label}
                  </span>
                );
              }
            )}
          </div>

          {/* 15 Structured Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* 1. Overview */}
            <DossierCard number="01" title="Overview" icon={<Landmark className="w-4 h-4" />}>
              <p>{monument.dossier.overview}</p>
            </DossierCard>

            {/* 2. Historical Background */}
            <DossierCard number="02" title="Historical Background" icon={<History className="w-4 h-4" />}>
              <p>{monument.dossier.historicalBackground}</p>
            </DossierCard>

            {/* 3. Who Built / Commissioned It */}
            <DossierCard number="03" title="Who Built & Commissioned It" icon={<ShieldCheck className="w-4 h-4" />}>
              <p>{monument.dossier.commissionedByAndPatron}</p>
            </DossierCard>

            {/* 4. Architect & Construction Team */}
            <DossierCard number="04" title="Architect & Construction Team" icon={<Hammer className="w-4 h-4" />}>
              <p>{monument.dossier.architectAndConstructionTeam}</p>
            </DossierCard>

            {/* 5. Construction Timeline */}
            <DossierCard number="05" title="Construction Timeline" icon={<Clock className="w-4 h-4" />}>
              <ol className="space-y-2.5 border-l-2 border-[#dec0b7] dark:border-[#4a3931] pl-4">
                {monument.dossier.constructionTimeline.map((step, idx) => (
                  <li key={idx} className="relative">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#9f3c16] dark:text-[#ff8b66]">
                      {step.period}
                    </span>
                    <span className="block text-sm text-[#3d2f29] dark:text-[#e3d4cb] mt-0.5">
                      {step.milestone}
                    </span>
                  </li>
                ))}
              </ol>
            </DossierCard>

            {/* 6. Why It Was Built (Purpose) */}
            <DossierCard number="06" title="Purpose & Function" icon={<Compass className="w-4 h-4" />}>
              <p>{monument.dossier.purposeAndFunction}</p>
            </DossierCard>

            {/* 7. Architecture & Engineering */}
            <DossierCard number="07" title="Architecture & Engineering" icon={<Layers className="w-4 h-4" />}>
              <p>{monument.dossier.architectureAndEngineering}</p>
            </DossierCard>

            {/* 8. Materials & Construction Techniques */}
            <DossierCard number="08" title="Materials & Construction Techniques" icon={<Wrench className="w-4 h-4" />}>
              <p>{monument.dossier.materialsAndTechniques}</p>
            </DossierCard>
          </div>

          {/* 9. Major Historical Events (Full Width with Evidence Tags) */}
          <DossierCard number="09" title="Major Historical Events & Evidence" icon={<History className="w-4 h-4" />}>
            <div className="space-y-3">
              {monument.dossier.majorHistoricalEvents.map((ev, idx) => {
                const badge = getEvidenceBadge(ev.type);
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-white dark:bg-[#231c18] border border-[#e5d2c7] dark:border-[#3c3029] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold text-[#1d1b18] dark:text-[#f5ede7]">{ev.title}</h4>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold ${badge.className}`}>
                        {badge.icon}
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-sm text-[#4f3d36] dark:text-[#dbcbc2] leading-relaxed">{ev.detail}</p>
                  </div>
                );
              })}
            </div>
          </DossierCard>

          {/* 10. Stories, Folklore & Legends (Explicitly Separated) */}
          <DossierCard number="10" title="Stories, Traditions & Legends (Separated from Verified Fact)" icon={<ScrollText className="w-4 h-4" />}>
            <div className="space-y-3">
              {monument.dossier.storiesAndLegends.map((st, idx) => {
                const badge = getEvidenceBadge(st.type);
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold text-[#1d1b18] dark:text-[#f5ede7]">{st.title}</h4>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold ${badge.className}`}>
                        {badge.icon}
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-sm text-[#4f3d36] dark:text-[#dbcbc2] leading-relaxed">{st.detail}</p>
                  </div>
                );
              })}
            </div>
          </DossierCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* 11. Cultural & Religious Significance */}
            <DossierCard number="11" title="Cultural & Religious Significance" icon={<Sparkles className="w-4 h-4" />}>
              <p>{monument.dossier.culturalAndReligiousSignificance}</p>
            </DossierCard>

            {/* 12. Damage, Restoration & Conservation */}
            <DossierCard number="12" title="Damage, Restoration & Conservation" icon={<AlertCircle className="w-4 h-4" />}>
              <p>{monument.dossier.damageRestorationConservation}</p>
            </DossierCard>

            {/* 13. Present-Day Status */}
            <DossierCard number="13" title="Present-Day Status & Visitor Advisory" icon={<ShieldCheck className="w-4 h-4" />}>
              <p>{monument.dossier.presentDayStatus}</p>
              <p className="mt-2.5 p-3 rounded-lg bg-[#f3e9e1] dark:bg-[#271f1a] border border-[#dec0b7] dark:border-[#43352f] text-xs text-[#57423b] dark:text-[#d8c4bc]">
                <strong>Visitor Note:</strong> {monument.dossier.visitorInfoNote}
              </p>
            </DossierCard>

            {/* 14. Interesting Verified Facts */}
            <DossierCard number="14" title="Interesting Verified Facts" icon={<Lightbulb className="w-4 h-4" />}>
              <ul className="space-y-2 list-disc list-inside">
                {monument.dossier.interestingVerifiedFacts.map((fact, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {fact}
                  </li>
                ))}
              </ul>
            </DossierCard>
          </div>

          {/* 15. References & Sources */}
          <DossierCard number="15" title="References & Institutional Sources" icon={<BookOpen className="w-4 h-4" />}>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {sources.map((src) => (
                <li
                  key={src.id}
                  className="p-3.5 rounded-xl bg-white dark:bg-[#231c18] border border-[#e5d2c7] dark:border-[#3c3029] flex flex-col gap-1"
                >
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 text-sm font-semibold text-[#9f3c16] dark:text-[#ff8b66] hover:underline"
                  >
                    <span>{src.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-1" />
                  </a>
                  <span className="text-xs text-[#57423b] dark:text-[#c7b3a8]">
                    {src.publisher}
                  </span>
                  {src.accessNote && (
                    <span className="text-[11px] italic text-[#7a6157] dark:text-[#b49f94]">
                      {src.accessNote}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </DossierCard>
        </section>
      )}

      {/* Lightbox Modal for Photo Gallery */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[1200] bg-black/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-[#1b1613] rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/70 text-white hover:bg-black cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="max-h-[72vh] overflow-hidden flex items-center justify-center bg-black">
              <img
                src={activePhoto.url}
                alt={activePhoto.caption}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 sm:p-5 text-sm text-[#e8dbd3] space-y-1.5 border-t border-white/10">
              <p className="font-semibold text-white">{activePhoto.caption}</p>
              <p className="text-xs text-[#cdb9ae]">
                Creator: {activePhoto.creator} · Licence: {activePhoto.licence}
              </p>
              <a
                href={activePhoto.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#ff9b75] hover:underline"
              >
                <span>Open original source ({activePhoto.sourceName})</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DossierCard: React.FC<{
  number: string;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ number, title, icon, children }) => (
  <article className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-5 sm:p-6 shadow-xs">
    <div className="flex items-center gap-2.5 mb-3 pb-2.5 border-b border-[#e5d2c7] dark:border-[#362b24]">
      <span className="px-2 py-0.5 rounded bg-[#ffdbcf] dark:bg-[#3d1b10] text-[#9f3c16] dark:text-[#ff9c7d] font-mono text-xs font-bold">
        {number}
      </span>
      <span className="text-[#9f3c16] dark:text-[#ff8b66]">{icon}</span>
      <h3 className="font-serif text-lg font-bold text-[#1d1b18] dark:text-[#f5ede7]">
        {title}
      </h3>
    </div>
    <div className="text-sm text-[#43332d] dark:text-[#dfd0c7] leading-relaxed">
      {children}
    </div>
  </article>
);
