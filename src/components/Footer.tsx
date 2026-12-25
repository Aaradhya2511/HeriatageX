import React, { useState } from 'react';
import { HERITAGE_LOGO } from '../data/heritageData.ts';
import { useLanguage } from '../context/LanguageContext.tsx';
import { ScrollReveal } from './ScrollAnimations.tsx';

interface FooterProps {
  onNavigateToTab: (tabId: string) => void;
  onOpenStateDossier: (stateName: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateToTab, onOpenStateDossier }) => {
  const { t, translateState } = useLanguage();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 5000);
      setEmail('');
    }
  };

  return (
    <footer className="w-full bg-[#f9f2ed] dark:bg-[#15110f] text-[#1d1b18] dark:text-[#f6efe9] pt-12 pb-8 shadow-[0_-2px_12px_rgba(78,51,37,0.03)] border-t border-[#dec0b7]/40 dark:border-[#43352f]/60">
      <ScrollReveal className="max-w-[1440px] mx-auto px-5 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 pb-10 border-b border-[#dec0b7]/40 dark:border-[#43352f]/40">
          {/* Col 1 & 2: Brand & Dispatch Subscription */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <div className="flex items-center">
              <img
                alt="HeritageX Logo"
                className="h-14 sm:h-16 w-auto max-w-[240px] object-contain"
                src={HERITAGE_LOGO}
              />
            </div>
            <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] max-w-sm leading-relaxed mt-1">
              {t('footer.brandDesc')}
            </p>

            <div className="mt-3 flex flex-col gap-2 max-w-sm">
              <span className="text-[11px] text-[#1d1b18] dark:text-[#f6efe9] uppercase tracking-wider font-bold">
                {t('footer.subscribe')}
              </span>
              <p className="text-[12px] text-[#57423b] dark:text-[#c9b7ae]">
                {t('footer.subscribeDesc')}
              </p>

              {subscribed ? (
                <div className="p-2.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-200 text-[12px] font-semibold">
                  ✓ {t('footer.subscribeBtn')}
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex items-center gap-2 mt-1">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('footer.emailPlaceholder')}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#fff8f3] dark:bg-[#1e1815] text-[#1d1b18] dark:text-[#f6efe9] placeholder:text-[#8a726a] dark:placeholder:text-[#a8968d] text-[13px] focus:outline-none focus:ring-1 focus:ring-[#9f3c16] dark:focus:ring-[#ff8b66] shadow-xs border border-[#dec0b7]/50 dark:border-[#43352f]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#9f3c16] text-white text-[12px] font-bold hover:bg-[#bf542c] transition-colors shrink-0 cursor-pointer shadow-xs"
                  >
                    {t('footer.subscribeBtn')}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Col 3: Regional Directory */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] tracking-wider uppercase">
              Regional Directory
            </span>
            <ul className="flex flex-col gap-2 text-[13px] text-[#57423b] dark:text-[#c9b7ae]">
              <li>
                <button onClick={() => onOpenStateDossier('Jammu and Kashmir')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Northern Himalayas &amp; Plains
                </button>
              </li>
              <li>
                <button onClick={() => onOpenStateDossier('Tamil Nadu')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Southern Corridors &amp; Dravida
                </button>
              </li>
              <li>
                <button onClick={() => onOpenStateDossier('Maharashtra')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Western Marwar &amp; Konkan
                </button>
              </li>
              <li>
                <button onClick={() => onOpenStateDossier('West Bengal')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Eastern Bengal &amp; Kalinga
                </button>
              </li>
              <li>
                <button onClick={() => onOpenStateDossier('Rajasthan')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Central Malwa &amp; Bundelkhand
                </button>
              </li>
              <li>
                <button onClick={() => onOpenStateDossier('Assam')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  North-East Brahmaputra &amp; Hills
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: GI Artisan Guilds */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] tracking-wider uppercase">
              GI Artisan Guilds
            </span>
            <ul className="flex flex-col gap-2 text-[13px] text-[#57423b] dark:text-[#c9b7ae]">
              <li>
                <button onClick={() => onNavigateToTab('shop-marketplace')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Chanderi &amp; Maheshwari Weaves
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('shop-marketplace')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Bidriware Inlay Metalcraft
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('shop-marketplace')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Kutch Rogan &amp; Ajrakh Prints
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('shop-marketplace')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Tanjore Sacred Gold Leaf Art
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('shop-marketplace')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Pashmina &amp; Sozni Needlecraft
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('shop-marketplace')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Geographical Indication Registry
                </button>
              </li>
            </ul>
          </div>

          {/* Col 5: Heritage Tourism */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] tracking-wider uppercase">
              Heritage Tourism
            </span>
            <ul className="flex flex-col gap-2 text-[13px] text-[#57423b] dark:text-[#c9b7ae]">
              <li>
                <button onClick={() => onNavigateToTab('tourism')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Sacred Architecture Routes
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('heritage-and-history')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  UNESCO World Heritage Sites
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('living-culture')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Living Monasteries &amp; Ashrams
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('tourism')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Royal Forts &amp; Palace Residencies
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('tourism')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Culinary Provenance Journeys
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('tourism')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Sustainable Travel Guidelines
                </button>
              </li>
            </ul>
          </div>

          {/* Col 6: Trust & Initiative */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] font-bold text-[#1d1b18] dark:text-[#f6efe9] tracking-wider uppercase">
              Trust &amp; Initiative
            </span>
            <ul className="flex flex-col gap-2 text-[13px] text-[#57423b] dark:text-[#c9b7ae]">
              <li>
                <a href="#interactive-map" className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors">
                  About HeritageX Trust
                </a>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('heritage-and-history')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Restoration &amp; Epigraphy Fund
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('shop-marketplace')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Artisan Fair-Trade Standards
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('heritage-and-history')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Digital Epigraphy Archive
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('heritage-quiz')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Academic Research Papers
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('shop-marketplace')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer">
                  Cultural Authenticity Audit
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateToTab('login')} className="hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors text-left cursor-pointer font-semibold text-[#8b4c00] dark:text-[#ffb778] flex items-center gap-1.5">
                  <span>Scholar Citizen Sign In</span>
                  <span className="text-[10px]">→</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[12px] text-[#57423b]/80 dark:text-[#b7a59c]">
          <p className="text-center md:text-left">
            © 2025 HeritageX Cultural Foundation &amp; Preservation Trust. Dedicated to the civilizational memory of India.
          </p>
          <div className="flex items-center gap-6">
            <a href="#interactive-map" className="hover:text-[#1d1b18] dark:hover:text-[#f6efe9] transition-colors">
              Ethical Provenance Pledge
            </a>
            <a href="#interactive-map" className="hover:text-[#1d1b18] dark:hover:text-[#f6efe9] transition-colors">
              Privacy Policy
            </a>
            <a href="#interactive-map" className="hover:text-[#1d1b18] dark:hover:text-[#f6efe9] transition-colors">
              Terms of Cultural Use
            </a>
          </div>
        </div>
      </ScrollReveal>
    </footer>
  );
};
