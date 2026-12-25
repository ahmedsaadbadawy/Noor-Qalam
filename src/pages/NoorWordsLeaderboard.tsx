import React from 'react';
import { useApp } from '../context/AppContext';
import { NoorWordsHeader } from '../components/NoorWordsHeader';
import { Icon } from '../components/Icon';

export const NoorWordsLeaderboard: React.FC = () => {
  const { lang, noorWordsProgress } = useApp();
  const isAr = lang === 'ar';

  const userStars = Object.values(noorWordsProgress.stars).reduce((a, b) => a + b, 0);

  const rows = [
    { nameAr: 'سلمى القاسمي', nameEn: 'Salma Al-Qasimi', score: 2450, level: 16, stars: 48, isUser: false },
    { nameAr: 'عمر المنصور', nameEn: 'Omar Al-Mansoor', score: 2120, level: 15, stars: 44, isUser: false },
    { nameAr: 'ليلى الحسن', nameEn: 'Layla Al-Hassan', score: 1890, level: 15, stars: 42, isUser: false },
    { nameAr: 'أنت (مكتشف النور)', nameEn: 'You (Light Seeker)', score: noorWordsProgress.score, level: noorWordsProgress.currentLevel, stars: userStars, isUser: true },
    { nameAr: 'طارق الزهراني', nameEn: 'Tariq Al-Zahrani', score: 1140, level: 12, stars: 35, isUser: false },
    { nameAr: 'نورة العتيبي', nameEn: 'Noura Al-Otaibi', score: 980, level: 11, stars: 31, isUser: false },
  ].sort((a, b) => b.score - a.score);

  const podium = rows.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#f5efe2] text-[#1c1c17] flex flex-col">
      <NoorWordsHeader active="leaderboard" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="text-center space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1a243d]">
            {isAr ? 'لوحة متصدري كلمات النور' : 'Noor Words Leaderboard'}
          </h1>
          <p className="text-sm text-light-on-surface-variant">
            {isAr ? 'ترتيبك يتحدث مباشرة مع كل كلمة تكتشفها.' : 'Your rank updates live with every discovered word.'}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-5 items-end">
          {[podium[1], podium[0], podium[2]].map((p, idx) => {
            const rank = idx === 1 ? 1 : idx === 0 ? 2 : 3;
            const heights = ['h-36', 'h-44', 'h-32'];
            return (
              <div
                key={p.nameEn}
                className={`rounded-t-2xl bg-[#1a243d] text-white border-2 ${
                  rank === 1 ? 'border-accent' : 'border-white/20'
                } p-4 flex flex-col items-center justify-end text-center shadow-lg ${heights[idx]}`}
              >
                <Icon name={rank === 1 ? 'workspace_premium' : 'military_tech'} size={24} className="text-accent mb-1" />
                <div className="font-display font-bold text-base sm:text-lg truncate w-full">
                  {isAr ? p.nameAr : p.nameEn}
                </div>
                <div className="font-mono text-sm font-bold text-accent mt-1 tabular-nums">
                  {p.score.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white border border-light-outline-variant overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-[#1a243d] text-white">
              <tr>
                <th className="py-3 px-4 text-start">#</th>
                <th className="py-3 px-4 text-start">{isAr ? 'اللاعب' : 'Player'}</th>
                <th className="py-3 px-4 text-center">{isAr ? 'المرحلة' : 'Level'}</th>
                <th className="py-3 px-4 text-center">{isAr ? 'النجوم' : 'Stars'}</th>
                <th className="py-3 px-4 text-end">{isAr ? 'النقاط' : 'Score'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/60">
              {rows.map((r, i) => (
                <tr key={r.nameEn} className={r.isUser ? 'bg-accent/15 font-bold text-[#1a243d]' : ''}>
                  <td className="py-3 px-4 font-mono tabular-nums">{i + 1}</td>
                  <td className="py-3 px-4">{isAr ? r.nameAr : r.nameEn}</td>
                  <td className="py-3 px-4 text-center font-mono tabular-nums">{r.level}</td>
                  <td className="py-3 px-4 text-center font-mono text-light-secondary tabular-nums">{r.stars} ★</td>
                  <td className="py-3 px-4 text-end font-mono font-bold tabular-nums">{r.score.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};
