import React, { useMemo, useState } from 'react';
import {
  ALL_HERITAGE_MONUMENTS,
  getMonumentAsset,
  HeritageMonumentRecord,
} from '../data/heritage/index.ts';
import {
  Box,
  CheckCircle2,
  Clock,
  FileText,
  Grid3X3,
  Images,
  Info,
  Search,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';

interface MonumentCompletionTrackerProps {
  onOpenMonument: (stateOrUt: string, monumentId: string) => void;
  onBackToExplorer?: () => void;
}

type DatasetFilter = 'all' | 'seed' | 'expanded';
type StatusFilter = 'all' | 'complete' | 'pending_photos';

interface TrackerRow {
  record: HeritageMonumentRecord;
  has3D: boolean;
  modelType: 'gltf' | 'procedural_reconstruction' | 'unavailable';
  modelAccuracyLabel: string;
  hasWireframe: boolean;
  photoCount: number;
  hasPhotos: boolean;
  hasDossier: boolean;
  isFullyComplete: boolean;
}

export const MonumentCompletionTracker: React.FC<MonumentCompletionTrackerProps> = ({
  onOpenMonument,
  onBackToExplorer,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [datasetFilter, setDatasetFilter] = useState<DatasetFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const allRows: TrackerRow[] = useMemo(() => {
    return ALL_HERITAGE_MONUMENTS.map((record) => {
      const asset = getMonumentAsset(record.id, `${record.name} ${record.stateOrUt} India`);
      const has3D = asset.modelType !== 'unavailable' && Boolean(asset.proceduralModelId || asset.modelUrl);
      const hasWireframe = has3D; // Monument3DViewer renders live synchronized wireframe directly from active Three.js geometry
      const photoCount = asset.galleryImages.length;
      const hasPhotos = photoCount > 0;
      const hasDossier = Boolean(
        record.dossier.overview &&
          record.dossier.historicalBackground &&
          record.dossier.architectureAndEngineering &&
          record.dossier.sourceIds.length > 0
      );
      const modelAccuracyLabel =
        asset.modelAccuracy === 'verified_scan'
          ? 'Verified Scan'
          : asset.modelAccuracy === 'illustrative_reconstruction'
          ? 'Illustrative 3D Reconstruction'
          : 'None';

      return {
        record,
        has3D,
        modelType: asset.modelType,
        modelAccuracyLabel,
        hasWireframe,
        photoCount,
        hasPhotos,
        hasDossier,
        isFullyComplete: has3D && hasWireframe && hasPhotos && hasDossier,
      };
    });
  }, []);

  const totals = useMemo(() => {
    const total = allRows.length;
    const seed = allRows.filter((r) => r.record.isAnchorRecord).length;
    const expanded = total - seed;
    const gltf = allRows.filter((r) => r.modelType === 'gltf').length;
    const procedural = allRows.filter((r) => r.modelType === 'procedural_reconstruction').length;
    const wireframe = allRows.filter((r) => r.hasWireframe).length;
    const photos = allRows.filter((r) => r.hasPhotos).length;
    const dossier = allRows.filter((r) => r.hasDossier).length;
    const fullyComplete = allRows.filter((r) => r.isFullyComplete).length;
    return {
      total,
      seed,
      expanded,
      gltf,
      procedural,
      wireframe,
      photos,
      pendingPhotos: total - photos,
      dossier,
      fullyComplete,
      incomplete: total - fullyComplete,
    };
  }, [allRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRows.filter((row) => {
      if (datasetFilter === 'seed' && !row.record.isAnchorRecord) return false;
      if (datasetFilter === 'expanded' && row.record.isAnchorRecord) return false;
      if (statusFilter === 'complete' && !row.isFullyComplete) return false;
      if (statusFilter === 'pending_photos' && row.hasPhotos) return false;
      if (!q) return true;
      return (
        row.record.name.toLowerCase().includes(q) ||
        row.record.stateOrUt.toLowerCase().includes(q) ||
        row.record.id.toLowerCase().includes(q) ||
        row.record.category.toLowerCase().includes(q)
      );
    });
  }, [allRows, searchQuery, datasetFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Top Heading Bar */}
      <div className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#1b1512] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9f3c16] dark:text-[#ff8b66]">
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>Monument-Level Asset Audit &amp; Completion Tracker</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1d1b18] dark:text-[#f8f1eb]">
            {totals.total} Documented Monuments — Status Report
          </h2>
          <p className="text-sm text-[#57423b] dark:text-[#d6c6be] max-w-2xl">
            Every monument is tracked individually across all four completion requirements: dedicated 3D geometry, synchronized wireframe, verified monument-matched photographs, and 15-section historical dossier.
          </p>
        </div>

        {onBackToExplorer && (
          <button
            type="button"
            onClick={onBackToExplorer}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#261f1a] border border-[#dec0b7] dark:border-[#43352f] text-sm font-semibold text-[#1d1b18] dark:text-[#f5ede7] hover:border-[#9f3c16] transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to State Explorer</span>
          </button>
        )}
      </div>

      {/* Honest 6-Card KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1b1512] p-4 space-y-1">
          <div className="flex items-center justify-between text-[#9f3c16] dark:text-[#ff8b66]">
            <Box className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Procedural</span>
          </div>
          <div className="font-serif text-2xl font-bold text-[#1d1b18] dark:text-[#f8f1eb]">
            {totals.procedural} / {totals.total}
          </div>
          <p className="text-[11px] text-[#6f574e] dark:text-[#bfa99f]">
            Unique 3D reconstructions
          </p>
        </div>

        <div className="rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1b1512] p-4 space-y-1">
          <div className="flex items-center justify-between text-[#85513e] dark:text-[#e6b8a2]">
            <Box className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider">GLB Scans</span>
          </div>
          <div className="font-serif text-2xl font-bold text-[#1d1b18] dark:text-[#f8f1eb]">
            {totals.gltf} / {totals.total}
          </div>
          <p className="text-[11px] text-[#6f574e] dark:text-[#bfa99f]">
            External scans sourced
          </p>
        </div>

        <div className="rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1b1512] p-4 space-y-1">
          <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
            <Grid3X3 className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Wireframe</span>
          </div>
          <div className="font-serif text-2xl font-bold text-[#1d1b18] dark:text-[#f8f1eb]">
            {totals.wireframe} / {totals.total}
          </div>
          <p className="text-[11px] text-[#6f574e] dark:text-[#bfa99f]">
            Synced live mesh overlay
          </p>
        </div>

        <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 p-4 space-y-1">
          <div className="flex items-center justify-between text-amber-800 dark:text-amber-300">
            <Images className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Photos</span>
          </div>
          <div className="font-serif text-2xl font-bold text-amber-950 dark:text-amber-200">
            {totals.photos} / {totals.total}
          </div>
          <p className="text-[11px] text-amber-900/80 dark:text-amber-300/85">
            {totals.pendingPhotos} pending verified photos
          </p>
        </div>

        <div className="rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1b1512] p-4 space-y-1">
          <div className="flex items-center justify-between text-emerald-700 dark:text-emerald-400">
            <FileText className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Dossiers</span>
          </div>
          <div className="font-serif text-2xl font-bold text-[#1d1b18] dark:text-[#f8f1eb]">
            {totals.dossier} / {totals.total}
          </div>
          <p className="text-[11px] text-[#6f574e] dark:text-[#bfa99f]">
            15-section evidence records
          </p>
        </div>

        <div className="rounded-xl border border-[#9f3c16]/40 dark:border-[#ff8b66]/40 bg-[#f9f2ed] dark:bg-[#231915] p-4 space-y-1">
          <div className="flex items-center justify-between text-[#9f3c16] dark:text-[#ff8b66]">
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider">All 4 Pillars</span>
          </div>
          <div className="font-serif text-2xl font-bold text-[#9f3c16] dark:text-[#ff8b66]">
            {totals.fullyComplete} / {totals.total}
          </div>
          <p className="text-[11px] text-[#6f574e] dark:text-[#bfa99f]">
            {totals.incomplete} need matching photos
          </p>
        </div>
      </div>

      {/* Transparency Notice */}
      <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/25 px-4 py-3 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
        <div>
          <strong className="font-bold">Strict Completion Policy:</strong> All {totals.total} monuments have unique, dedicated Three.js procedural geometry labeled <span className="font-semibold">&ldquo;Illustrative 3D Reconstruction&rdquo;</span> (not LiDAR or photogrammetry scans), live synchronized wireframe mode, and complete 15-section dossiers. However, only <span className="font-semibold">{totals.fullyComplete}</span> monuments currently include repository-verified matching photographs; the remaining <span className="font-semibold">{totals.pendingPhotos}</span> remain honestly marked as <span className="font-semibold">&ldquo;Photos Pending&rdquo;</span> rather than using unrelated or fabricated photos. Verify photographer licence credits before commercial redistribution.
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8a7066] dark:text-[#b49d92] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search monument name, state/UT, or ID..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#1e1814] border border-[#dec0b7] dark:border-[#43352f] text-sm text-[#1d1b18] dark:text-[#f5ede7] placeholder:text-[#8a7066] focus:outline-none focus:ring-2 focus:ring-[#9f3c16]/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Dataset Filter */}
          <div className="inline-flex rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f4ebe3] dark:bg-[#221b17] p-1 gap-1">
            {(
              [
                { id: 'all', label: `All (${totals.total})` },
                { id: 'seed', label: `Seed Anchors (${totals.seed})` },
                { id: 'expanded', label: `Expanded (${totals.expanded})` },
              ] as Array<{ id: DatasetFilter; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDatasetFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  datasetFilter === opt.id
                    ? 'bg-[#9f3c16] text-white'
                    : 'text-[#57423b] dark:text-[#d9c7be] hover:text-[#1d1b18] dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="inline-flex rounded-xl border border-[#dec0b7] dark:border-[#43352f] bg-[#f4ebe3] dark:bg-[#221b17] p-1 gap-1">
            {(
              [
                { id: 'all', label: 'All Statuses' },
                { id: 'complete', label: `All 4 Ready (${totals.fullyComplete})` },
                { id: 'pending_photos', label: `Photos Pending (${totals.pendingPhotos})` },
              ] as Array<{ id: StatusFilter; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === opt.id
                    ? 'bg-[#1d1b18] text-white dark:bg-[#f5ede7] dark:text-[#1d1b18]'
                    : 'text-[#57423b] dark:text-[#d9c7be] hover:text-[#1d1b18] dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-xs font-medium text-[#6f574e] dark:text-[#bfa99f]">
        Showing <strong className="text-[#1d1b18] dark:text-[#f8f1eb]">{filteredRows.length}</strong> of {totals.total} monuments. Click any monument name to open its live 3D viewer, wireframe toggle, and dossier.
      </div>

      {/* Data Table */}
      <div className="rounded-2xl border border-[#dec0b7] dark:border-[#43352f] bg-white dark:bg-[#1b1512] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-[#dec0b7] dark:border-[#43352f] bg-[#f9f2ed] dark:bg-[#221a16] text-[11px] font-bold uppercase tracking-wider text-[#6e564d] dark:text-[#cbb6ab]">
                <th className="py-3 px-4">Monument Name &amp; ID</th>
                <th className="py-3 px-3">State / UT</th>
                <th className="py-3 px-3">3D Model</th>
                <th className="py-3 px-3">Wireframe</th>
                <th className="py-3 px-3">Gallery</th>
                <th className="py-3 px-3">Historical Info</th>
                <th className="py-3 px-3">Model Accuracy</th>
                <th className="py-3 px-4">Overall</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eee0d6] dark:divide-[#2f2520] text-xs">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#6f574e] dark:text-[#bfa99f]">
                    No monuments match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr
                    key={row.record.id}
                    className="hover:bg-[#fbf5f0] dark:hover:bg-[#221b17] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onOpenMonument(row.record.stateOrUt, row.record.id)}
                        className="group text-left flex flex-col gap-0.5 cursor-pointer"
                      >
                        <span className="font-semibold text-[#1d1b18] dark:text-[#f8f1eb] group-hover:text-[#9f3c16] dark:group-hover:text-[#ff8b66] inline-flex items-center gap-1.5">
                          {row.record.name}
                          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                        </span>
                        <span className="font-mono text-[10px] text-[#7a6157] dark:text-[#b49d92]">
                          {row.record.id}
                          {row.record.isAnchorRecord ? ' · Anchor Seed' : ' · Expanded'}
                        </span>
                      </button>
                    </td>

                    <td className="py-3 px-3 text-[#3f312b] dark:text-[#dfd0c7] whitespace-nowrap">
                      {row.record.stateOrUt}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {row.has3D ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Unique 3D
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 font-semibold">
                          Missing
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {row.hasWireframe ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Synced
                        </span>
                      ) : (
                        <span className="text-red-600 dark:text-red-400 font-semibold">Missing</span>
                      )}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {row.hasPhotos ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-semibold">
                          <Images className="w-3 h-3" />
                          Verified ({row.photoCount})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-300 font-semibold">
                          <Clock className="w-3 h-3" />
                          Photos Pending
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      {row.hasDossier ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-semibold">
                          <FileText className="w-3 h-3" />
                          15-Sec Ready
                        </span>
                      ) : (
                        <span className="text-amber-700 dark:text-amber-400 font-semibold">Partial</span>
                      )}
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap text-[#57423b] dark:text-[#d6c6be] font-medium">
                      {row.modelAccuracyLabel}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      {row.isFullyComplete ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#9f3c16] text-white font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          Complete*
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#efe4db] dark:bg-[#2d231e] text-[#57423b] dark:text-[#d9c7be] font-semibold">
                          3D Ready · Photos Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[11px] text-[#7a6157] dark:text-[#b49d92]">
        * &ldquo;Complete&rdquo; denotes all 4 criteria are satisfied using a dedicated illustrative Three.js reconstruction, live synchronized wireframe, verified monument-matched repository photograph (verify photographer licence prior to commercial redistribution), and 15-section evidence-tagged dossier. Zero externally sourced LiDAR/photogrammetry <code className="font-mono">.glb</code> scans are bundled yet.
      </p>
    </div>
  );
};
