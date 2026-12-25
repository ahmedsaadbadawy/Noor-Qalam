import React from 'react';
import { useApp } from '../context/AppContext';
import { AlMizanHeader } from '../components/AlMizanHeader';
import { Icon } from '../components/Icon';
import { AL_MIZAN_CHAPTERS } from '../data/alMizanData';

export const AlMizanLeaderboard: React.FC = () => {
  const { lang, alMizanProgress } = useApp();
  const isAr = lang === 'ar';

  const totalStars = Object.values(alMizanProgress.stars).reduce((acc, s) => acc + s, 0);
  const completedCount = AL_MIZAN_CHAPTERS.filter(
    (c) => (alMizanProgress.stars[c.id] || 0) > 0
  ).length;
  const maxStars = AL_MIZAN_CHAPTERS.length * 3;

  const badges = [
    { icon: 'account_balance', ar: 'حافظ الحكمة', en: 'Wisdom Keeper', unlocked: completedCount >= 1 },
    { icon: 'calculate', ar: 'رائد الجبر', en: 'Algebra Pioneer', unlocked: alMizanProgress.score >= 1000 },
    { icon: 'nights_stay', ar: 'راصد النجوم', en: 'Star Observer', unlocked: totalStars >= 6 },
    { icon: 'medical_services', ar: 'أمين الطب', en: 'Medical Scholar', unlocked: (alMizanProgress.stars[7] || 0) > 0 || completedCount >= 5 },
    { icon: 'explore', ar: 'مؤرخ العصور', en: 'Grand Historian', unlocked: completedCount >= AL_MIZAN_CHAPTERS.length },
  ];

  const entries = [
    { nameAr: 'زياد البغدادي', nameEn: 'Ziyad Al-Baghdadi', xp: 4820, stars: 22, isUser: false },
    { nameAr: 'مريم القرطبية', nameEn: 'Mariam Al-Qurtubiya', xp: 3940, stars: 19, isUser: false },
    { nameAr: 'أنت (مؤرخ الميزان)', nameEn: 'You (Chronicle Keeper)', xp: alMizanProgress.score, stars: totalStars, isUser: true },
    { nameAr: 'يوسف الرازي', nameEn: 'Yusuf Al-Razi', xp: 2150, stars: 11, isUser: false },
    { nameAr: 'سارة السمرقندي', nameEn: 'Sarah Samarkandi', xp: 1740, stars: 9, isUser: false },
  ].sort((a, b) => b.xp - a.xp);

  const userRank = entries.findIndex((e) => e.isUser) + 1;
  const nextMilestone = alMizanProgress.score < 4000 ? 4000 : 6000;

  return (
    <div className="min-h-screen bg-[#f4efe3] text-[#1c1c17] flex flex-col">
      <AlMizanHeader active="leaderboard" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Historian Summary Card */}
        <section className="rounded-2xl bg-[#0e3f2d] text-white border border-accent/60 p-6 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono text-accent">
                {isAr ? 'ملخص المؤرخ' : 'HISTORIAN SUMMARY'}
              </div>
              <h1 className="font-display text-3xl font-bold mt-0.5 tabular-nums">
                {isAr ? `المرتبة #${userRank}` : `Rank #${userRank}`}
              </h1>
            </div>
            <div className="flex items-center gap-5 font-mono tabular-nums">
              <div className="text-center">
                <div className="text-2xl font-bold text-accent">
                  {alMizanProgress.score.toLocaleString()}
                </div>
                <div className="text-[10px] text-emerald-100/75">XP</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{totalStars} / {maxStars} ★</div>
                <div className="text-[10px] text-emerald-100/75">{isAr ? 'نجوم' : 'STARS'}</div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-emerald-100/80 font-mono tabular-nums">
              <span>
                {isAr
                  ? `الهدف القادم: ${nextMilestone.toLocaleString()} XP`
                  : `Next Milestone: ${nextMilestone.toLocaleString()} XP`}
              </span>
              <span>{Math.min(100, Math.round((alMizanProgress.score / nextMilestone) * 100))}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-black/25 overflow-hidden">
              <div
                className="h-full bg-accent transition-all"
                style={{ width: `${Math.min(100, (alMizanProgress.score / nextMilestone) * 100)}%` }}
              />
            </div>
          </div>
        </section>

        {/* Leaderboard Table */}
        <div className="rounded-2xl bg-white border border-light-outline-variant overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-[#0e3f2d] text-white">
              <tr>
                <th className="py-3 px-4 text-start">#</th>
                <th className="py-3 px-4 text-start">{isAr ? 'المؤرخ' : 'Historian'}</th>
                <th className="py-3 px-4 text-center">{isAr ? 'النجوم' : 'Stars'}</th>
                <th className="py-3 px-4 text-end">XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/60 tabular-nums">
              {entries.map((e, i) => (
                <tr key={e.nameEn} className={e.isUser ? 'bg-accent/15 font-bold text-[#0e3f2d]' : ''}>
                  <td className="py-3 px-4 font-mono">{i + 1}</td>
                  <td className="py-3 px-4">{isAr ? e.nameAr : e.nameEn}</td>
                  <td className="py-3 px-4 text-center font-mono text-light-secondary">{e.stars} ★</td>
                  <td className="py-3 px-4 text-end font-mono font-bold">{e.xp.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Historian Badges */}
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#0e3f2d]">
            {isAr ? 'أوسمة المؤرخين' : 'Historian Badges'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {badges.map((b) => (
              <div
                key={b.en}
                className={`rounded-2xl p-4 border text-center flex flex-col items-center gap-2 ${
                  b.unlocked
                    ? 'bg-white border-accent/60 text-[#0e3f2d] shadow-sm'
                    : 'bg-[#e9e3d5] border-light-outline-variant text-light-outline opacity-65'
                }`}
              >
                <Icon
                  name={b.unlocked ? b.icon : 'lock'}
                  size={28}
                  className={b.unlocked ? 'text-accent' : 'text-light-outline'}
                />
                <span className="text-xs font-bold">{isAr ? b.ar : b.en}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
