import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext.tsx';
import { 
  Home, 
  ChevronRight, 
  ArrowLeft, 
  Share2,
  Check,
  X
} from 'lucide-react';

interface BreadcrumbNavProps {
  currentTab: string;
  selectedState: string | null;
  selectedSubItem: string | null;
  onNavigateHome: () => void;
  onNavigateTab: (tabId: string) => void;
  onNavigateState: (stateName: string) => void;
  onClearSubItem: () => void;
  onBackStep: () => void;
  onSelectState?: (stateName: string) => void;
}

const ALL_REGIONS = [
  "Maharashtra", "Rajasthan", "Kerala", "Tamil Nadu", "Gujarat", 
  "West Bengal", "Jammu and Kashmir", "Odisha", "Assam", "Uttar Pradesh",
  "Karnataka", "Madhya Pradesh", "Punjab", "Andhra Pradesh", "Bihar",
  "Goa", "Haryana", "Himachal Pradesh", "Jharkhand", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Sikkim", "Telangana", "Tripura",
  "Uttarakhand", "Chhattisgarh", "Delhi", "Ladakh", "Puducherry"
];

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  currentTab,
  selectedState,
  selectedSubItem,
  onNavigateHome,
  onNavigateTab,
  onNavigateState,
  onClearSubItem,
  onBackStep,
  onSelectState,
}) => {
  const { t, translateState } = useLanguage();
  const [copied, setCopied] = useState(false);

  const getTabLabel = (tabId: string) => {
    switch (tabId) {
      case 'explore-map': return t('nav.exploreMap');
      case 'heritage-and-history': return t('nav.heritageHistory');
      case 'living-culture': return t('nav.livingCulture');
      case 'tourism': return t('nav.tourism');
      case 'shop-marketplace': return t('nav.shopMarketplace');
      case 'heritage-quiz': return t('nav.heritageQuiz');
      case 'login': return 'Scholar Gateway & Credentials';
      default: return tabId;
    }
  };

  const isHomeOnly = !selectedState && currentTab === 'explore-map' && !selectedSubItem;

  if (isHomeOnly) {
    return null;
  }

  const getCurrentPathString = () => {
    const parts = [t('breadcrumb.home')];
    if (selectedState) {
      parts.push(translateState(selectedState));
      if (selectedSubItem) parts.push(selectedSubItem);
    } else {
      parts.push(getTabLabel(currentTab));
      if (selectedSubItem) parts.push(selectedSubItem);
    }
    return parts.join(' / ');
  };

  const handleCopyPath = () => {
    const path = getCurrentPathString();
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(path).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <nav 
      aria-label="Breadcrumb Navigation"
      className="fixed top-16 lg:top-24 xl:top-16 left-0 right-0 z-[1050] w-full h-9 bg-[#f9f2ed]/95 dark:bg-[#16110f]/95 backdrop-blur-md border-b border-[#dec0b7]/30 dark:border-[#382b24]/40 transition-colors duration-200"
    >
      <div className="max-w-[1440px] h-full mx-auto px-3 sm:px-6 lg:px-10 flex items-center justify-between gap-2 sm:gap-3 text-[12px]">
        {/* Left: Clean Editorial Breadcrumb Trail */}
        <ol className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
          <li className="flex items-center">
            <button
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-[#57423b] dark:text-[#d6c6be] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors cursor-pointer font-medium"
              title="Return to National Map"
            >
              <Home className="w-3.5 h-3.5 shrink-0" />
              <span>{t('breadcrumb.home')}</span>
            </button>
          </li>

          {selectedState ? (
            <>
              <li className="text-[#8a726a]/60 dark:text-[#beada4]/60 shrink-0" aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5" />
              </li>
              <li className="flex items-center">
                <button
                  onClick={() => onNavigateState(selectedState)}
                  className={`transition-colors cursor-pointer ${
                    !selectedSubItem
                      ? 'text-[#9f3c16] dark:text-[#ff8b66] font-semibold'
                      : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] font-medium'
                  }`}
                >
                  <span>{translateState(selectedState)}</span>
                </button>
              </li>

              {selectedSubItem && (
                <>
                  <li className="text-[#8a726a]/60 dark:text-[#beada4]/60 shrink-0" aria-hidden="true">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </li>
                  <li className="flex items-center gap-1.5 text-[#1d1b18] dark:text-[#f6efe9] font-semibold" aria-current="page">
                    <span className="truncate max-w-[200px] sm:max-w-[320px]">{selectedSubItem}</span>
                    <button
                      type="button"
                      onClick={onClearSubItem}
                      className="p-0.5 rounded hover:bg-[#dec0b7]/30 text-[#8a726a] hover:text-[#1d1b18] transition-colors cursor-pointer"
                      title="Clear selection"
                      aria-label="Clear monument filter"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </li>
                </>
              )}
            </>
          ) : (
            <>
              {currentTab !== 'explore-map' && (
                <>
                  <li className="text-[#8a726a]/60 dark:text-[#beada4]/60 shrink-0" aria-hidden="true">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </li>
                  <li className="flex items-center">
                    <button
                      onClick={() => onNavigateTab(currentTab)}
                      className={`transition-colors cursor-pointer ${
                        !selectedSubItem
                          ? 'text-[#9f3c16] dark:text-[#ff8b66] font-semibold'
                          : 'text-[#57423b] dark:text-[#d6c6be] hover:text-[#9f3c16] font-medium'
                      }`}
                    >
                      <span>{getTabLabel(currentTab)}</span>
                    </button>
                  </li>
                </>
              )}
            </>
          )}
        </ol>

        {/* Right: Quick State Switcher & Back Action */}
        <div className="flex items-center gap-3 shrink-0">
          {selectedState && onSelectState && (
            <div className="hidden sm:flex items-center gap-1.5 text-[11px]">
              <span className="text-[#8a726a] dark:text-[#beada4]">Region:</span>
              <select
                value={selectedState}
                onChange={(e) => onSelectState(e.target.value)}
                aria-label="Switch Region"
                className="px-2 py-0.5 rounded bg-[#fff8f3] dark:bg-[#1e1714] border border-[#dec0b7]/60 dark:border-[#43352f] text-[11px] font-semibold text-[#1d1b18] dark:text-[#f6efe9] focus:outline-none cursor-pointer"
              >
                {ALL_REGIONS.map((r) => (
                  <option key={r} value={r}>{translateState(r)}</option>
                ))}
              </select>
            </div>
          )}

          <button
            onClick={handleCopyPath}
            title="Copy path"
            type="button"
            className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium text-[#8a726a] dark:text-[#beada4] hover:text-[#1d1b18] dark:hover:text-[#f6efe9] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3 h-3" />
                <span className="hidden lg:inline">Share</span>
              </>
            )}
          </button>

          <button
            onClick={onBackStep}
            className="inline-flex items-center gap-1 text-[#9f3c16] dark:text-[#ff8b66] hover:underline text-[12px] font-semibold transition-all cursor-pointer"
            title="Go back"
            type="button"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('breadcrumb.back')}</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
