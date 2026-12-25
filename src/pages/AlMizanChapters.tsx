import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AlMizanHeader } from '../components/AlMizanHeader';
import { Icon } from '../components/Icon';
import { AL_MIZAN_CHAPTERS } from '../data/alMizanData';

export const AlMizanChapters: React.FC = () => {
  const { lang, navigate, alMizanProgress } = useApp();
  const isAr = lang === 'ar';
  const [filter, setFilter] = useState<'all' | 'done' | 'remaining'>('all');

  const maxStars = AL_MIZAN_CHAPTERS.length * 3;
  const totalStars = Object.values(alMizanProgress.stars).reduce((acc, s) => acc + s, 0);
  const completedCount = AL_MIZAN_CHAPTERS.filter(
    (c) => (alMizanProgress.stars[c.id] || 0) > 0
  ).length;

  const list = AL_MIZAN_CHAPTERS.filter((c) => {
    const done = (alMizanProgress.stars[c.id] || 0) > 0;
    if (filter === 'done') return done;
    if (filter === 'remaining') return !done;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#f4efe3] text-[#1c1c17] flex flex-col">
      <AlMizanHeader active="chapters" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Summary Banner */}
        <section className="rounded-2xl bg-[#0e3f2d] text-white border border-accent/60 p-6 space-y-4 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold text-accent">
                {isAr ? 'فصول العصر الذهبي' : 'Golden Age Chapters'}
              </h1>
              <p className="text-sm text-emerald-100/80 mt-1">
                {isAr
                  ? `${AL_MIZAN_CHAPTERS.length} محطات تاريخية من بغداد وقرطبة إلى سمرقند ودمشق.`
                  : `${AL_MIZAN_CHAPTERS.length} historical journeys spanning Baghdad, Cordoba, Cairo, Damascus, and Samarkand.`}
              </p>
            </div>
            <div className="flex items-center gap-4 font-mono tabular-nums">
              <div className="text-center">
                <div className="text-2xl font-bold text-accent">{totalStars} / {maxStars} ★</div>
                <div className="text-[11px] text-emerald-100/70">{isAr ? 'النجوم' : 'STARS'}</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{alMizanProgress.score.toLocaleString()}</div>
                <div className="text-[11px] text-emerald-100/70">XP</div>
              </div>
            </div>
          </div>

          <div className="h-2.5 rounded-full bg-black/25 overflow-hidden">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${Math.max(6, (completedCount / AL_MIZAN_CHAPTERS.length) * 100)}%` }}
            />
          </div>
        </section>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', ar: `الكل (${AL_MIZAN_CHAPTERS.length})`, en: `All (${AL_MIZAN_CHAPTERS.length})` },
              { id: 'done', ar: `مكتملة (${completedCount})`, en: `Completed (${completedCount})` },
              { id: 'remaining', ar: `متبقية (${AL_MIZAN_CHAPTERS.length - completedCount})`, en: `Remaining (${AL_MIZAN_CHAPTERS.length - completedCount})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold border cursor-pointer tabular-nums ${
                filter === f.id
                  ? 'bg-[#0e3f2d] text-accent border-[#0e3f2d]'
                  : 'bg-white text-[#0e3f2d] border-light-outline-variant hover:border-accent'
              }`}
            >
              {isAr ? f.ar : f.en}
            </button>
          ))}
        </div>

        {/* Chapter Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {list.map((ch) => {
            const stars = alMizanProgress.stars[ch.id] || 0;
            return (
              <article
                key={ch.id}
                onClick={() => navigate(`/al-mizan?chapter=${ch.id}`)}
                className="rounded-2xl bg-white border border-light-outline-variant hover:border-accent p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-xl bg-[#0e3f2d] text-accent flex items-center justify-center">
                      <Icon name={ch.icon} size={20} />
                    </span>
                    <div className="flex gap-0.5 text-accent">
                      {[1, 2, 3].map((s) => (
                        <Icon
                          key={s}
                          name="star"
                          size={16}
                          filled={s <= stars}
                          className={s <= stars ? 'text-accent' : 'text-light-outline-variant'}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="font-mono text-xs text-light-secondary font-bold tabular-nums">{ch.era}</div>
                  <h2 className="font-display text-lg font-bold text-[#0e3f2d] leading-snug">
                    {isAr ? ch.titleAr : ch.titleEn}
                  </h2>
                  <p className="text-xs text-light-on-surface-variant leading-relaxed">
                    {isAr ? ch.storyAr : ch.storyEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-light-outline-variant/60 flex items-center justify-between text-xs font-bold text-[#0e3f2d]">
                  <span className="truncate">{isAr ? ch.advLabelAr : ch.advLabelEn}</span>
                  <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={15} />
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
};
