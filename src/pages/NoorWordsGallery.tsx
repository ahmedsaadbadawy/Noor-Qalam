import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { NoorWordsHeader } from '../components/NoorWordsHeader';
import { MEDALLIONS_CATALOG, MedallionItem } from '../data/noorWordsData';
import { playSound } from '../utils/sound';

export const NoorWordsGallery: React.FC = () => {
  const { lang, navigate, noorWordsProgress } = useApp();
  const isAr = lang === 'ar';
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const items = MEDALLIONS_CATALOG.map((m) => ({
    ...m,
    unlocked: (noorWordsProgress.stars[m.level] || 0) > 0 || m.level <= 14,
  }));

  const [selectedId, setSelectedId] = useState<number>(items[0].id);
  const selected: MedallionItem & { unlocked: boolean } =
    items.find((i) => i.id === selectedId) || items[0];

  const unlockedCount = items.filter((i) => i.unlocked).length;
  const list =
    filter === 'all'
      ? items
      : items.filter((m) => (filter === 'unlocked' ? m.unlocked : !m.unlocked));

  return (
    <div className="min-h-screen bg-[#f5efe2] text-[#1c1c17] flex flex-col">
      <NoorWordsHeader active="gallery" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-light-outline-variant pb-4 animate-fade-up">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#1a243d]">
              {isAr ? 'معرض الميداليات المذهّبة' : 'Gilded Medallion Gallery'}
            </h1>
            <p className="text-sm text-light-on-surface-variant mt-1">
              {isAr
                ? `${unlockedCount} من أصل ${items.length} لوحات خطّية مذهّبة مفتوحة حتى الآن.`
                : `${unlockedCount} of ${items.length} gilded calligraphy medallions unlocked.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', ar: `الكل (${items.length})`, en: `All (${items.length})` },
                { id: 'unlocked', ar: `مفتوحة (${unlockedCount})`, en: `Unlocked (${unlockedCount})` },
                { id: 'locked', ar: `مقفلة (${items.length - unlockedCount})`, en: `Locked (${items.length - unlockedCount})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  playSound('click');
                  setFilter(f.id);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer whitespace-nowrap transition-colors ${
                  filter === f.id
                    ? 'bg-[#1a243d] text-accent border-[#1a243d]'
                    : 'bg-white text-[#1a243d] border-light-outline-variant hover:border-accent'
                }`}
              >
                {isAr ? f.ar : f.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {list.map((m, idx) => (
            <button
              key={m.id}
              onClick={() => {
                playSound('click');
                setSelectedId(m.id);
              }}
              style={{ animationDelay: `${Math.min(idx * 35, 350)}ms` }}
              className={`animate-fade-up text-start rounded-2xl p-4 sm:p-5 border-2 transition-all hover:-translate-y-1 cursor-pointer flex flex-col items-center gap-3 ${
                selected.id === m.id
                  ? 'bg-[#1a243d] text-white border-accent shadow-lg'
                  : 'bg-white text-[#1a243d] border-light-outline-variant hover:border-accent'
              } ${!m.unlocked ? 'opacity-75' : ''}`}
            >
              <svg
                viewBox="0 0 120 120"
                className={`w-20 h-20 sm:w-24 sm:h-24 ${m.unlocked ? 'animate-float-soft' : ''}`}
              >
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill={m.unlocked ? '#1a243d' : '#2e3440'}
                  stroke={m.unlocked ? '#d2a444' : '#7b8794'}
                  strokeWidth="4"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="45"
                  fill="none"
                  stroke={m.unlocked ? '#fcca66' : '#64748b'}
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <text
                  x="60"
                  y="70"
                  textAnchor="middle"
                  fill={m.unlocked ? '#fcca66' : '#94a3b8'}
                  fontFamily="Amiri, serif"
                  fontSize={m.word.length > 5 ? '20' : '30'}
                  fontWeight="bold"
                >
                  {m.unlocked ? m.word : '؟'}
                </text>
              </svg>
              <div className="text-center">
                <div className="font-display text-base sm:text-lg font-bold">
                  {isAr ? m.titleAr : m.titleEn}
                </div>
                <div className="text-xs opacity-75 font-mono mt-0.5 tabular-nums">
                  {m.unlocked
                    ? isAr ? `المرحلة ${m.level}` : `Level ${m.level}`
                    : isAr ? `تُفتح ${m.level}` : `Unlocks ${m.level}`}
                </div>
              </div>
            </button>
          ))}
        </div>

        <section className="rounded-2xl bg-[#1a243d] text-white border border-accent/60 p-6 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-md animate-fade-up">
          <div className="space-y-1.5 text-center sm:text-start">
            <div className="text-xs font-semibold text-accent font-mono">
              {isAr ? selected.packAr : selected.packEn} · {isAr ? `المرحلة ${selected.level}` : `Level ${selected.level}`}
            </div>
            <h2 className="font-display text-3xl font-bold">
              {isAr ? selected.titleAr : selected.titleEn}
            </h2>
            <p className="text-sm text-white/80 max-w-2xl">
              {isAr ? selected.descAr : selected.descEn}
            </p>
          </div>
          <button
            onClick={() => {
              playSound('click');
              navigate(`/noor-words?level=${selected.level}`);
            }}
            className="px-6 py-3 rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-sm shrink-0 cursor-pointer whitespace-nowrap"
          >
            {isAr ? `العب المرحلة ${selected.level}` : `Play Level ${selected.level}`}
          </button>
        </section>
      </main>
    </div>
  );
};
