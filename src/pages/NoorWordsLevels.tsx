import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { NoorWordsHeader } from '../components/NoorWordsHeader';
import { Icon } from '../components/Icon';
import { NOOR_WORDS_LEVELS, WordLevel } from '../data/noorWordsData';
import { playSound } from '../utils/sound';

type PackFilter = 'all' | WordLevel['packId'];

export const NoorWordsLevels: React.FC = () => {
  const { lang, navigate, noorWordsProgress } = useApp();
  const isAr = lang === 'ar';
  const [pack, setPack] = useState<PackFilter>('all');

  const totalStars = Object.values(noorWordsProgress.stars).reduce((a, b) => a + b, 0);
  const filtered = pack === 'all' ? NOOR_WORDS_LEVELS : NOOR_WORDS_LEVELS.filter((l) => l.packId === pack);

  return (
    <div className="min-h-screen bg-[#f5efe2] text-[#1c1c17] flex flex-col">
      <NoorWordsHeader active="levels" />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="rounded-2xl bg-[#1a243d] text-white border border-accent/60 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1 text-center sm:text-start">
            <div className="text-xs font-semibold text-accent">
              {isAr ? '4 حزم موضوعية · 16 مرحلة متكاملة' : '4 Themed Word Packs · 16 Playable Levels'}
            </div>
            <h1 className="font-display text-3xl font-bold">
              {isAr ? 'رحلة المراحل الـ 16' : '16-Stage Progression'}
            </h1>
            <div className="text-sm text-white/80 font-mono tabular-nums">{totalStars} / 48 ★</div>
          </div>
          <button
            onClick={() => {
              playSound('click');
              navigate(`/noor-words?level=${noorWordsProgress.currentLevel}`);
            }}
            className="px-6 py-3 rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Icon name="play_arrow" size={18} />
            {isAr ? `استأنف المرحلة ${noorWordsProgress.currentLevel}` : `Resume Level ${noorWordsProgress.currentLevel}`}
          </button>
        </section>

        {/* Word Pack Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', ar: 'جميع الحزم (16)', en: 'All Packs (16)' },
              { id: 'wisdom', ar: 'رياض الحكمة', en: 'Wisdom' },
              { id: 'nature', ar: 'آيات الطبيعة', en: 'Nature' },
              { id: 'astronomy', ar: 'منازل النجوم', en: 'Astronomy' },
              { id: 'calligraphy', ar: 'فنون القلم', en: 'Calligraphy' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => {
                playSound('click');
                setPack(f.id);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap ${
                pack === f.id
                  ? 'bg-[#1a243d] text-accent border-[#1a243d]'
                  : 'bg-white text-[#1a243d] border-light-outline-variant hover:border-accent'
              }`}
            >
              {isAr ? f.ar : f.en}
            </button>
          ))}
        </div>

        {/* 16-Level Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {filtered.map((lvl) => {
            const stars = noorWordsProgress.stars[lvl.id] || 0;
            const current = lvl.id === noorWordsProgress.currentLevel;
            return (
              <button
                key={lvl.id}
                onClick={() => {
                  playSound('click');
                  navigate(`/noor-words?level=${lvl.id}`);
                }}
                className={`rounded-2xl p-5 border-2 flex flex-col items-center gap-2 transition-all cursor-pointer ${
                  current
                    ? 'bg-[#1a243d] text-white border-accent shadow-lg scale-[1.02]'
                    : 'bg-white text-[#1a243d] border-light-outline-variant hover:border-accent'
                }`}
              >
                <div className="font-mono text-2xl font-bold tabular-nums">{lvl.id}</div>
                <div className="font-display font-bold text-base text-center leading-tight">
                  {isAr ? lvl.titleAr : lvl.titleEn}
                </div>
                <div className="flex gap-0.5 text-accent">
                  {[1, 2, 3].map((s) => (
                    <Icon
                      key={s}
                      name="star"
                      size={16}
                      filled={s <= stars}
                      className={s <= stars ? 'text-accent' : current ? 'text-white/25' : 'text-slate-300'}
                    />
                  ))}
                </div>
                <span className="text-[11px] opacity-75">
                  {isAr ? lvl.packAr : lvl.packEn}
                </span>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
