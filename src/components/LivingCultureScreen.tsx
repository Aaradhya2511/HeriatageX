import React, { useState } from 'react';
import { Sparkles, Music, Volume2, Play, Pause } from 'lucide-react';
import { ScrollReveal, ScrollStagger, scrollStaggerItem } from './ScrollAnimations.tsx';
import { HeritageImage } from './HeritageImage.tsx';
import { motion } from 'motion/react';

export const LivingCultureScreen: React.FC<{
  onOpenAIModal: (query: string) => void;
}> = ({ onOpenAIModal }) => {
  const [activeCategory, setActiveCategory] = useState<'All' | 'Classical Dance' | 'Ritual Theater' | 'Martial Art' | 'Folk Music'>('All');
  const [playingRhythm, setPlayingRhythm] = useState<string | null>(null);

  const traditions = [
    {
      id: 'trad-kathakali',
      name: 'Kathakali Ritual Theater',
      category: 'Ritual Theater',
      state: 'Kerala',
      origin: '17th Century Malabar',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDKedschh_mtrheuAMpUScWC8pzPLHVthcPzcQWEbRq6JR3ZDzU5EUPc6nh-20pwA6QoFeB2KQYqAlQnf5waCNLvPStkw07MJv_jhULoB7byHVsQH048-GTLBF0WDZFjJ2XylLeHyy3ZrA5DCmMs2yC4qKjJZKjaDIrbCj_HdA_Ry659keJmmnCMESArIzedvrE0nCPPxVcPTN30_Y96khhNUZAWezwKGwpWkgol2ZfVTNG5zERi-mjRQ',
      description: 'Total theater combining facial gestures (Navarasas), intricate paccha makeup made of rice paste and coconut oil, and Chenda drum rhythms.',
      unesco: true,
      soundSample: 'Chenda Melam Rhythm (Triputa Tala)'
    },
    {
      id: 'trad-theyyam',
      name: 'Theyyam: The Dance of the Gods',
      category: 'Ritual Theater',
      state: 'North Kerala & Tulunadu',
      origin: 'Over 1,500 years old (Sangam Era)',
      image: '',
      description: 'Living nocturnal trance ritual where performers channel primal deities and ancestral spirits in sacred grove shrines (Kavus).',
      unesco: false,
      soundSample: 'Kavu Bell Chime & Thudi Percussion'
    },
    {
      id: 'trad-kalari',
      name: 'Kalaripayattu: Mother of Martial Arts',
      category: 'Martial Art',
      state: 'Kerala & Tamil Nadu',
      origin: '3rd Century BCE',
      image: '',
      description: 'Combines dynamic animal postures, marmam (108 vital points), Urumi flexible swordplay, and traditional oil therapy.',
      unesco: false,
      soundSample: 'Kalari Rhythm Sequence'
    },
    {
      id: 'trad-wari',
      name: 'Pandharpur Wari Pilgrimage & Abhangs',
      category: 'Folk Music',
      state: 'Maharashtra',
      origin: '800-year unbroken tradition',
      image: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80',
      description: 'Over 1.5 million pilgrims walk 250 kilometers chanting the poetic verses of Saint Dnyaneshwar and Tukaram to the shrine of Lord Vitthala.',
      unesco: false,
      soundSample: 'Taal, Chipli & Pakhawaj Abhang Rhythms'
    },
    {
      id: 'trad-bharatanatyam',
      name: 'Bharatanatyam & Natya Shastra',
      category: 'Classical Dance',
      state: 'Tamil Nadu',
      origin: 'Ancient Temple Traditions',
      image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      description: 'Geometric body lines, complex rhythmic footwork (Jathis) dictated by the Nattuvanar, and expressive abhinaya of Tamil poetry.',
      unesco: false,
      soundSample: 'Adi Tala Nattuvangam Beats'
    },
    {
      id: 'trad-garba',
      name: 'Navratri Garba of Gujarat',
      category: 'Folk Music',
      state: 'Gujarat',
      origin: 'Shakti Veneration',
      image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      description: 'Circular devotional dancing revolving around an earthen lamp (Garbha Deep) honoring feminine energy across 9 autumn nights.',
      unesco: true,
      soundSample: 'Dhol & Sanedo Rhythmic Claps'
    }
  ];

  const filteredTraditions = activeCategory === 'All' 
    ? traditions 
    : traditions.filter(t => t.category === activeCategory);

  const toggleSound = (sound: string) => {
    setPlayingRhythm(prev => (prev === sound ? null : sound));
  };

  return (
    <div className="w-full max-w-[1440px] mx-auto px-5 lg:px-10 py-10 flex flex-col gap-10">
      {/* Header */}
      <ScrollReveal className="max-w-3xl flex flex-col gap-2.5">
        <span className="text-[11px] uppercase tracking-widest text-[#9f3c16] dark:text-[#ff8b66] font-bold">
          Intangible Cultural Repository
        </span>
        <h1 className="font-serif text-headline-xl-mobile lg:text-headline-xl text-[#1d1b18] dark:text-[#f6efe9] font-bold">
          Living Culture <span className="italic text-[#8b4c00] dark:text-[#ffb778] font-normal">&amp; Sacred Rhythms</span>
        </h1>
        <p className="text-[15px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed">
          From ancient trance dances in sacred groves to eight-century unbroken pilgrimage marches and classical percussion systems.
        </p>
      </ScrollReveal>

      {/* Clean Acoustic Archive Console */}
      <ScrollReveal delay={0.08}>
        <div className="p-5 lg:p-6 rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] border border-[#dec0b7]/50 dark:border-[#43352f] flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg bg-[#9f3c16] text-white flex items-center justify-center shrink-0">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#8b4c00] dark:text-[#ffb778] tracking-wider">Acoustic Archive</span>
              <h3 className="font-serif text-[18px] font-bold text-[#1d1b18] dark:text-[#f6efe9]">
                {playingRhythm ? `Listening: ${playingRhythm}` : "Auditory Archive of Classical Taals"}
              </h3>
              <p className="text-[12px] text-[#57423b] dark:text-[#d6c6be]">Experience authentic temple bell harmonics, pakhawaj resonance, and vocal solkattu.</p>
            </div>
          </div>

          <button
            onClick={() => toggleSound('Chenda Melam Rhythm (Triputa Tala)')}
            className="px-4 py-2.5 rounded-lg bg-[#9f3c16] text-white text-[13px] font-semibold hover:bg-[#bf542c] transition-colors flex items-center gap-2 cursor-pointer shrink-0"
          >
            {playingRhythm ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playingRhythm ? 'Pause Audio' : 'Play Acoustic Sample'}</span>
          </button>
        </div>
      </ScrollReveal>

      {/* Clean Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-[#dec0b7]/30 dark:border-[#43352f]/40 scrollbar-none">
        {(['All', 'Ritual Theater', 'Classical Dance', 'Martial Art', 'Folk Music'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeCategory === cat
                ? 'bg-[#9f3c16] text-white font-semibold'
                : 'bg-[#f3ede7]/70 dark:bg-[#201815] text-[#57423b] dark:text-[#d6c6be] hover:bg-[#ede7e2] dark:hover:bg-[#2c211c] hover:text-[#1d1b18]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Living Traditions */}
      <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filteredTraditions.map((t) => (
          <motion.article
            key={t.id}
            variants={scrollStaggerItem}
            className="flex flex-col rounded-xl bg-[#f9f2ed] dark:bg-[#1a1412] overflow-hidden transition-all border border-[#dec0b7]/45 dark:border-[#43352f] group hover:border-[#9f3c16]/50"
          >
            {/* Uncluttered Photo Frame */}
            <div className="relative h-56 overflow-hidden bg-[#ede7e2] dark:bg-[#221a16]">
              <HeritageImage
                src={t.image}
                alt={`${t.name} living cultural tradition from ${t.state}`}
                fallbackTitle={t.name}
                fallbackSubtitle={`${t.category} · ${t.state}`}
                fallbackCategory="Intangible Heritage Archive"
                containerClassName="w-full h-full"
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
              />
            </div>

            <div className="p-6 flex flex-col gap-2.5 flex-1">
              {/* Unboxed Editorial Metadata Kicker */}
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8b4c00] dark:text-[#ffb778] flex-wrap">
                <span>{t.category}</span>
                <span aria-hidden="true">·</span>
                <span>{t.state}</span>
                {t.unesco && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#9f3c16] dark:text-[#ff8b66]">UNESCO Heritage</span>
                  </>
                )}
              </div>

              <h3 className="font-serif text-[20px] font-bold text-[#1d1b18] dark:text-[#f6efe9] group-hover:text-[#9f3c16] dark:group-hover:text-[#ff8b66] transition-colors">
                {t.name}
              </h3>
              <p className="text-[12px] text-[#8a726a] dark:text-[#beada4] font-medium">
                Lineage: {t.origin}
              </p>
              <p className="text-[13px] text-[#57423b] dark:text-[#d6c6be] leading-relaxed line-clamp-3">
                {t.description}
              </p>

              <div className="pt-4 mt-auto border-t border-[#dec0b7]/30 dark:border-[#43352f]/40 flex items-center justify-between">
                <button
                  onClick={() => toggleSound(t.soundSample)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#8b4c00] dark:text-[#ffb778] hover:text-[#9f3c16] dark:hover:text-[#ff8b66] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{playingRhythm === t.soundSample ? 'Mute Sample' : 'Listen Sample'}</span>
                </button>

                <button
                  onClick={() => onOpenAIModal(`Explain the origin, Mudras, and philosophical significance of ${t.name}`)}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#9f3c16] dark:text-[#ff8b66] hover:underline cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask Scholar</span>
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </ScrollStagger>
    </div>
  );
};
