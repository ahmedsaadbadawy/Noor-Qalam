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

  const totalLevels = NOOR_WORDS_LEVELS.length;
  const maxStars = totalLevels * 3;
  const totalStars = Object.values(noorWordsProgress.stars).reduce((a, b) => a + b, 0);
  const filtered = pack === 'all' ? NOOR_WORDS_LEVELS : NOOR_WORDS_LEVELS.filter((l) => l.packId === pack);

  return (
    <div className="min-h-screen bg-[#f5efe2] text-[#1c1c17] flex flex-col">
      <NoorWordsHeader active="levels" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="rounded-2xl bg-[#1a243d] text-white border border-accent/60 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg animate-fade-up">
          <div className="space-y-1 text-center sm:text-start">
            <div className="text-xs font-semibold text-accent">
              {isAr
                ? `6 حزم موضوعية · ${totalLevels} مرحلة (8×8 و 9×9)`
                : `6 Themed Word Packs · ${totalLevels} Levels (8×8 & 9×9)`}
            </div>
            <h1 className="font-display text-3xl font-bold">
              {isAr ? `رحلة المراحل الـ ${totalLevels}` : `${totalLevels}-Stage Progression`}
            </h1>
            <div className="text-sm text-white/80 font-mono tabular-nums">
              {totalStars} / {maxStars} ★
            </div>
          </div>
          <button
            onClick={() => {
              playSound('click');
              navigate(`/noor-words?level=${Math.min(totalLevels, noorWordsProgress.currentLevel || 1)}`);
            }}
            className="px-6 py-3 rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Icon name="play_arrow" size={18} />
            {isAr
              ? `استأنف المرحلة ${Math.min(totalLevels, noorWordsProgress.currentLevel || 1)}`
              : `Resume Level ${Math.min(totalLevels, noorWordsProgress.currentLevel || 1)}`}
          </button>
        </section>

        {/* Word Pack Filters */}
        <div className="flex flex-wrap items-center gap-2 animate-fade-up" style={{ animationDelay: '50ms' }}>
          {(
            [
              { id: 'all', ar: `جميع الحزم (${totalLevels})`, en: `All Packs (${totalLevels})` },
              { id: 'wisdom', ar: 'رياض الحكمة', en: 'Wisdom' },
              { id: 'nature', ar: 'آيات الطبيعة', en: 'Nature' },
              { id: 'astronomy', ar: 'منازل النجوم', en: 'Astronomy' },
              { id: 'calligraphy', ar: 'فنون القلم', en: 'Calligraphy' },
              { id: 'architecture', ar: 'روائع العمارة', en: 'Architecture' },
              { id: 'science', ar: 'روّاد العلوم', en: 'Science' },
              { id: 'history', ar: 'تاريخ وحضارة', en: 'History' },
              { id: 'trade', ar: 'دروب التجارة', en: 'Trade' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => {
                playSound('click');
                setPack(f.id);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap transition-colors ${
                pack === f.id
                  ? 'bg-[#1a243d] text-accent border-[#1a243d]'
                  : 'bg-white text-[#1a243d] border-light-outline-variant hover:border-accent'
              }`}
            >
              {isAr ? f.ar : f.en}
            </button>
          ))}
        </div>

        {/* 24-Level Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((lvl, idx) => {
            const stars = noorWordsProgress.stars[lvl.id] || 0;
            const current = lvl.id === noorWordsProgress.currentLevel;
            return (
              <button
                key={lvl.id}
                onClick={() => {
                  playSound('click');
                  navigate(`/noor-words?level=${lvl.id}`);
                }}
                style={{ animationDelay: `${Math.min(idx * 30, 360)}ms` }}
                className={`animate-fade-up rounded-2xl p-5 border-2 flex flex-col items-center gap-2 transition-all hover:-translate-y-1 cursor-pointer relative ${
                  current
                    ? 'bg-[#1a243d] text-white border-accent shadow-lg scale-[1.02]'
                    : 'bg-white text-[#1a243d] border-light-outline-variant hover:border-accent hover:shadow-md'
                }`}
              >
                <span
                  className={`absolute top-2.5 end-2.5 text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                    lvl.gridSize === 9
                      ? 'bg-accent/20 text-accent'
                      : current
                      ? 'bg-white/10 text-white/75'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {lvl.gridSize}×{lvl.gridSize}
                </span>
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
                  {isAr ? lvl.packAr : lvl.packEn} · {lvl.words.length} {isAr ? 'كلمات' : 'words'}
                </span>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
