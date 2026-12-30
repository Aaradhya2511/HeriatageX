import React, { useState, useEffect } from 'react';
import { MARKETPLACE_ITEMS } from '../data/heritageData.ts';
import { normalizeStateName } from '../data/allStatesData.ts';
import { fetchProductsCatalog } from '../services/firestoreService.ts';
import { GICraftItem } from '../types.ts';
import { HeritageImage } from './HeritageImage.tsx';
import { ScrollReveal, ScrollStagger, scrollStaggerItem } from './ScrollAnimations.tsx';
import { motion } from 'motion/react';
import { ShieldCheck, ShoppingBag, Heart, CheckCircle, Search, Eye, User, Loader2 } from 'lucide-react';

interface ShopMarketplaceScreenProps {
  onAddToCart: (item: GICraftItem) => void;
  onToggleWishlist: (itemTitle: string) => void;
  isWishlisted: (itemTitle: string) => boolean;
  selectedState?: string | null;
}

export const ShopMarketplaceScreen: React.FC<ShopMarketplaceScreenProps> = ({
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  selectedState,
}) => {
  const [activeStateFilter, setActiveStateFilter] = useState<string>(selectedState || 'All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'relevance' | 'low-high' | 'high-low'>('relevance');
  
  const [catalogItems, setCatalogItems] = useState<GICraftItem[]>(MARKETPLACE_ITEMS);
  const [catalogLoading, setCatalogLoading] = useState<boolean>(true);
  const [inspectItem, setInspectItem] = useState<GICraftItem | null>(null);
  const [artisanStoryItem, setArtisanStoryItem] = useState<GICraftItem | null>(null);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProductsCatalog()
      .then((items) => {
        if (!cancelled && items.length > 0) {
          setCatalogItems(items);
        }
      })
      .catch(() => {
        // Silently retain bundled MARKETPLACE_ITEMS if /products is unseeded or offline
      })
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedState) {
      setActiveStateFilter(selectedState === 'All' ? 'All' : normalizeStateName(selectedState));
    }
  }, [selectedState]);

  const categories = ['All', 'Textiles & Handloom', 'Pottery & Ceramics', 'Metalcraft & Filigree', 'Folk Painting', 'Leather & Footwear'];
  const statesList = ['All', 'Assam', 'Gujarat', 'Jammu and Kashmir', 'Karnataka', 'Kerala', 'Maharashtra', 'Odisha', 'Rajasthan', 'Tamil Nadu', 'West Bengal'];

  const filteredItems = catalogItems.filter((item) => {
    const normalizedItemState = normalizeStateName(item.state).toLowerCase();
    const normalizedFilter = activeStateFilter === 'All' ? 'all' : normalizeStateName(activeStateFilter).toLowerCase();
    const matchState = activeStateFilter === 'All' || normalizedItemState === normalizedFilter;
    const matchCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchSearch = !searchQuery.trim() || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.artisanName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.cooperative.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchState && matchCategory && matchSearch;
  });

  if (sortBy === 'low-high') {
    filteredItems.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'high-low') {
    filteredItems.sort((a, b) => b.price - a.price);
  }

  const handleAdd = (item: GICraftItem) => {
    onAddToCart(item);
    setAddedNotice(`Added "${item.name}" to your Artisan Cart.`);
    setTimeout(() => setAddedNotice(null), 3500);
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-5 lg:px-10 py-10 flex flex-col gap-8">
      {/* Header */}
      <ScrollReveal className="max-w-3xl flex flex-col gap-2.5">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#9f3c16] dark:text-[#ff8b66] font-bold">
          <span>Ethical Direct-from-Guild Marketplace</span>
          {activeStateFilter !== 'All' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8b4c00] dark:text-[#ffb778]">Region: {activeStateFilter}</span>
            </>
          )}
        </div>
        <h1 className="font-serif text-headline-xl-mobile lg:text-headline-xl text-[#1d1b18] dark:text-[#f6efe9] font-bold">
          Sovereign GI Crafts <span className="italic text-[#8b4c00] dark:text-[#ffb778] font-normal">&amp; Master Ateliers</span>
        </h1>
        <p className="text-[15px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
          Acquire genuine Geographical Indication (GI) certified weaves, hand-pressed blue pottery, and lost-wax bronzes directly from accredited master guilds.
        </p>
      </ScrollReveal>

      {addedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-[13px] font-medium flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{addedNotice}</span>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">100% Fair-Trade Ensured</span>
        </div>
      )}

      {/* Unified Filter & Search Toolbar */}
      <ScrollReveal delay={0.06} className="p-4 rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/45 dark:border-[#43352f] flex flex-col gap-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="flex items-center gap-2.5 bg-[#fff8f3] dark:bg-[#221a16] px-3.5 py-2 rounded-lg border border-[#dec0b7]/60 dark:border-[#43352f] flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8a726a] dark:text-[#beada4]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search craft, artisan, or cooperative..."
              className="w-full bg-transparent text-[13px] text-[#1d1b18] dark:text-[#f6efe9] focus:outline-none placeholder:text-[#8a726a] dark:placeholder:text-[#a8978e]"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-[11px] text-[#8a726a] hover:text-[#1d1b18] cursor-pointer">
                ✕
              </button>
            )}
          </div>

          {/* Region & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="text-[#57423b] dark:text-[#d6c6be] font-medium">Region:</span>
              <select
                value={activeStateFilter}
                onChange={(e) => setActiveStateFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/70 dark:border-[#43352f] text-[12px] font-semibold text-[#1d1b18] dark:text-[#f6efe9] focus:outline-none cursor-pointer"
              >
                {statesList.map(st => (
                  <option key={st} value={st}>{st === 'All' ? 'All India' : st}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 text-[12px]">
              <span className="text-[#57423b] dark:text-[#d6c6be] font-medium">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'relevance' | 'low-high' | 'high-low')}
                className="px-3 py-1.5 rounded-lg bg-[#fff8f3] dark:bg-[#221a16] border border-[#dec0b7]/70 dark:border-[#43352f] text-[12px] font-semibold text-[#1d1b18] dark:text-[#f6efe9] focus:outline-none cursor-pointer"
              >
                <option value="relevance">Featured</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Clean Segmented Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#9f3c16] text-white font-semibold'
                  : 'text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2c211c] hover:text-[#1d1b18]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* Grid of Authentic GI Items */}
      {catalogLoading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-[#8a726a] text-[13px]">
          <Loader2 className="w-4 h-4 animate-spin text-[#9f3c16]" />
          <span>Loading certified GI crafts catalog...</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16 p-8 rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/40 dark:border-[#43352f] flex flex-col items-center gap-3">
          <ShoppingBag className="w-10 h-10 text-[#dec0b7] dark:text-[#57423b]" />
          <h3 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">No Matching Crafts</h3>
          <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] max-w-sm">
            No certified GI crafts matched &ldquo;{searchQuery}&rdquo; in {activeStateFilter}.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setActiveStateFilter('All');
            }}
            className="px-4 py-2 rounded-lg bg-[#9f3c16] text-white text-[12px] font-semibold mt-1 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredItems.map((item) => {
            const wishlisted = isWishlisted(item.name);
            return (
              <motion.article
                key={item.id}
                variants={scrollStaggerItem}
                className="flex flex-col rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] overflow-hidden transition-all border border-[#dec0b7]/45 dark:border-[#43352f] group hover:border-[#9f3c16]/50"
              >
                {/* Clean Uncluttered Image Container */}
                <div className="relative h-60 overflow-hidden bg-[#ede7e2] dark:bg-[#221a16]">
                  <HeritageImage
                    src={item.image}
                    alt={`${item.name} traditional craft from ${item.state}`}
                    fallbackTitle={item.name}
                    fallbackSubtitle={`${item.region}, ${item.state}`}
                    fallbackCategory="GI Craft Archive"
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
                  />
                  <button
                    onClick={() => onToggleWishlist(item.name)}
                    className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-[#fff8f3]/90 dark:bg-[#181210]/90 backdrop-blur-xs text-[#57423b] dark:text-[#d6c6be] hover:text-[#a53934] transition-colors cursor-pointer"
                    title={wishlisted ? "Remove from saved" : "Save to wishlist"}
                  >
                    <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#a53934] text-[#a53934]' : ''}`} />
                  </button>
                </div>

                <div className="p-6 flex flex-col gap-2.5 flex-1">
                  {/* Unboxed Editorial Metadata Kicker */}
                  <div className="flex items-center gap-1.5 text-[11px] text-[#8b4c00] dark:text-[#ffb778] font-bold uppercase tracking-wider flex-wrap">
                    <span>{item.state}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#9f3c16] dark:text-[#ff8b66]">{item.giTagNumber}</span>
                  </div>

                  <h3 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9] leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="pt-3 mt-1 border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 flex items-center justify-between text-[12px]">
                    <button
                      onClick={() => setArtisanStoryItem(item)}
                      className="inline-flex items-center gap-1.5 font-medium text-[#57423b] dark:text-[#d6c6be] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] transition-colors cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-[#8b4c00] dark:text-[#ffb778]" />
                      <span>{item.artisanName}</span>
                    </button>
                    <button
                      onClick={() => setInspectItem(item)}
                      className="text-[#9f3c16] dark:text-[#ff8b66] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Provenance</span>
                    </button>
                  </div>

                  <div className="pt-3 mt-auto flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-[#8a726a] uppercase font-bold">Direct Guild Price</span>
                      <span className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                        ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <button
                      onClick={() => handleAdd(item)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#9f3c16] hover:bg-[#bf542c] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </ScrollStagger>
      )}

      {/* "Meet the Artisan" Educational Modal */}
      {artisanStoryItem && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in" onClick={() => setArtisanStoryItem(null)}>
          <div className="w-full max-w-lg rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] p-6 lg:p-8 shadow-xl border border-[#dec0b7] dark:border-[#43352f] flex flex-col gap-4 relative" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#8b4c00] dark:text-[#ffb778] tracking-wider">
                  Artisan Cluster Profile
                </span>
                <h3 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mt-0.5">
                  {artisanStoryItem.artisanName}
                </h3>
                <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">{artisanStoryItem.name}</p>
              </div>
              <button
                onClick={() => setArtisanStoryItem(null)}
                className="p-1.5 rounded-lg text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#2c221d] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/50 dark:border-[#43352f] flex flex-col gap-3 text-[13px] leading-relaxed text-[#1d1b18] dark:text-[#f6efe9]">
              <div>
                <strong className="text-[#9f3c16] dark:text-[#ff8b66] block">Cluster &amp; Region</strong>
                {artisanStoryItem.cooperative} · {artisanStoryItem.region}, {artisanStoryItem.state}.
              </div>
              <div>
                <strong className="text-[#8b4c00] dark:text-[#ffb778] block">Traditional Craft Technique</strong>
                {artisanStoryItem.provenanceDetails.technique}. Materials: {artisanStoryItem.provenanceDetails.material}.
              </div>
              <div>
                <strong className="text-[#57423b] dark:text-[#d6c6be] block">Indicative Creation Time</strong>
                {artisanStoryItem.provenanceDetails.timeToCreate}.
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setArtisanStoryItem(null)}
                className="px-5 py-2 rounded-lg bg-[#9f3c16] text-white text-[13px] font-semibold hover:bg-[#bf542c] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Provenance Info Modal */}
      {inspectItem && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in" onClick={() => setInspectItem(null)}>
          <div className="w-full max-w-lg rounded-xl bg-[#fff8f3] dark:bg-[#1a1412] p-6 lg:p-8 shadow-xl border border-[#dec0b7] dark:border-[#43352f] flex flex-col gap-5 relative" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#8b4c00] dark:text-[#ffb778] tracking-wider">
                  GI Reference &amp; Craft Details (Demo Catalog)
                </span>
                <h3 className="font-serif text-[22px] font-bold text-[#1d1b18] dark:text-[#f6efe9] mt-0.5">
                  {inspectItem.name}
                </h3>
              </div>
              <button
                onClick={() => setInspectItem(null)}
                className="p-1.5 rounded-lg text-[#57423b] dark:text-[#d6c6be] hover:bg-[#f3ede7] dark:hover:bg-[#2c221d] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-lg bg-[#f9f2ed] dark:bg-[#221a16] border border-[#dec0b7]/50 dark:border-[#43352f] flex flex-col gap-2.5 text-[13px]">
              <div className="flex justify-between gap-3 border-b border-[#dec0b7]/30 dark:border-[#43352f]/50 pb-2">
                <span className="text-[#8a726a] dark:text-[#beada4]">Reference GI Tag</span>
                <span className="font-mono font-bold text-[#9f3c16] dark:text-[#ff8b66] text-right">{inspectItem.giTagNumber}</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[#dec0b7]/30 dark:border-[#43352f]/50 pb-2">
                <span className="text-[#8a726a] dark:text-[#beada4]">Artisan / Collective</span>
                <span className="font-semibold text-[#1d1b18] dark:text-[#f6efe9] text-right">{inspectItem.artisanName}</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[#dec0b7]/30 dark:border-[#43352f]/50 pb-2">
                <span className="text-[#8a726a] dark:text-[#beada4]">Cluster</span>
                <span className="font-semibold text-[#1d1b18] dark:text-[#f6efe9] text-right">{inspectItem.cooperative}</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[#dec0b7]/30 dark:border-[#43352f]/50 pb-2">
                <span className="text-[#8a726a] dark:text-[#beada4]">Technique</span>
                <span className="font-semibold text-[#1d1b18] dark:text-[#f6efe9] text-right">{inspectItem.provenanceDetails.technique}</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[#dec0b7]/30 dark:border-[#43352f]/50 pb-2">
                <span className="text-[#8a726a] dark:text-[#beada4]">Raw Materials</span>
                <span className="font-semibold text-[#1d1b18] dark:text-[#f6efe9] text-right">{inspectItem.provenanceDetails.material}</span>
              </div>
              <div className="flex justify-between gap-3 pt-1">
                <span className="text-[#8a726a] dark:text-[#beada4]">Indicative Lead Time</span>
                <span className="font-semibold text-[#1d1b18] dark:text-[#f6efe9] text-right">{inspectItem.provenanceDetails.timeToCreate}</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#f3ede7] dark:bg-[#271f1a] border border-[#dec0b7]/50 dark:border-[#43352f] text-[12px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
              <ShieldCheck className="w-4 h-4 inline-block mr-1.5 text-[#9f3c16] dark:text-[#ff8b66]" />
              <strong className="text-[#1d1b18] dark:text-[#f6efe9]">Demo Catalog Notice:</strong> Listings and prices here are illustrative for the HeritageX demo checkout flow. No real payment is charged.
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                onClick={() => setInspectItem(null)}
                className="px-4 py-2 rounded-lg bg-[#ede7e2] dark:bg-[#2c221d] text-[#1d1b18] dark:text-[#f6efe9] text-[13px] font-semibold hover:bg-[#dec0b7]/50 dark:hover:bg-[#3a2d26] transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleAdd(inspectItem);
                  setInspectItem(null);
                }}
                className="px-5 py-2 rounded-lg bg-[#9f3c16] text-white text-[13px] font-semibold hover:bg-[#bf542c] transition-colors cursor-pointer"
              >
                Add to Cart (₹{inspectItem.price.toLocaleString('en-IN')})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
