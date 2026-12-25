import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AlMizanHeader } from '../components/AlMizanHeader';
import { AlMizanArt } from '../components/AlMizanArt';
import { Icon } from '../components/Icon';
import { ENCYCLOPEDIA_ENTRIES } from '../data/alMizanData';

type CatFilter = 'all' | 'astronomy' | 'medicine' | 'math' | 'knowledge';

export const AlMizanEncyclopedia: React.FC = () => {
  const { lang, navigate } = useApp();
  const isAr = lang === 'ar';

  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<CatFilter>('all');

  const filtered = ENCYCLOPEDIA_ENTRIES.filter((entry) => {
    const matchCat = cat === 'all' || entry.cat === cat;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      entry.ar.toLowerCase().includes(q) ||
      entry.en.toLowerCase().includes(q) ||
      entry.cityAr.toLowerCase().includes(q) ||
      entry.cityEn.toLowerCase().includes(q) ||
      entry.loreAr.toLowerCase().includes(q) ||
      entry.loreEn.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  return (
    <div className="min-h-screen bg-[#f4efe3] text-[#1c1c17] flex flex-col">
      <AlMizanHeader active="encyclopedia" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-light-outline-variant pb-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#0e3f2d]">
              {isAr ? 'موسوعة العلماء والمبتكرين' : 'Scholars Encyclopedia'}
            </h1>
            <p className="text-sm text-light-on-surface-variant mt-1">
              {isAr
                ? `استكشف سير ${ENCYCLOPEDIA_ENTRIES.length} رائداً من روّاد الرياضيات والفلك والطب والعمارة.`
                : `Explore biographies of ${ENCYCLOPEDIA_ENTRIES.length} Golden Age pioneers across science and arts.`}
            </p>
          </div>
          <span className="font-mono text-xs font-bold px-3 py-1.5 rounded-lg bg-[#0e3f2d] text-accent self-start tabular-nums">
            {filtered.length} / {ENCYCLOPEDIA_ENTRIES.length}
          </span>
        </div>

        {/* Search & Category Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Icon
              name="search"
              size={16}
              className="text-light-outline absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? 'ابحث باسم العالم أو المدينة...' : 'Search scholar or city...'}
              className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-white border border-light-outline-variant focus:outline-none focus:border-accent text-sm"
            />
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap pb-1 sm:pb-0">
            {(
              [
                { id: 'all', ar: 'الكل', en: 'All' },
                { id: 'astronomy', ar: 'الفلك', en: 'Astronomy' },
                { id: 'medicine', ar: 'الطب', en: 'Medicine' },
                { id: 'math', ar: 'الرياضيات', en: 'Math' },
                { id: 'knowledge', ar: 'المعرفة', en: 'Knowledge' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setCat(f.id)}
                className={`px-3.5 py-2.5 min-h-[40px] rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  cat === f.id
                    ? 'bg-[#0e3f2d] text-accent border-[#0e3f2d]'
                    : 'bg-white text-[#0e3f2d] border-light-outline-variant hover:border-accent'
                }`}
              >
                {isAr ? f.ar : f.en}
              </button>
            ))}
          </div>
        </div>

        {/* Scholar Cards */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white border border-light-outline-variant p-10 text-center space-y-3">
            <p className="text-sm text-light-on-surface-variant">
              {isAr ? 'لا توجد نتائج مطابقة للبحث.' : 'No matching scholars found.'}
            </p>
            <button
              onClick={() => {
                setQuery('');
                setCat('all');
              }}
              className="px-4 py-2 rounded-lg bg-[#0e3f2d] text-accent text-xs font-bold cursor-pointer"
            >
              {isAr ? 'إعادة ضبط البحث' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((entry, idx) => (
              <article
                key={entry.en}
                style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
                className="group animate-fade-up rounded-2xl bg-white border border-light-outline-variant hover:border-accent overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-all"
              >
                <div>
                  <div className="w-full h-44 sm:h-48 overflow-hidden bg-[#123140] border-b border-accent/25">
                    <AlMizanArt kind={entry.art} />
                  </div>
                  <div className="p-5 space-y-3">
                    <div>
                      <div className="font-mono text-[11px] text-light-secondary font-bold tabular-nums">
                        {entry.year} • {isAr ? entry.cityAr : entry.cityEn}
                      </div>
                      <h2 className="font-display font-bold text-xl text-[#0e3f2d] leading-snug mt-0.5">
                        {isAr ? entry.ar : entry.en}
                      </h2>
                    </div>
                    <p className="text-xs text-light-on-surface-variant leading-relaxed">
                      {isAr ? entry.loreAr : entry.loreEn}
                    </p>
                    <div className="rounded-xl bg-[#eef5f1] p-3 text-xs text-[#0e3f2d] font-medium">
                      {isAr ? entry.factAr : entry.factEn}
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    onClick={() => navigate(`/al-mizan?chapter=${entry.chapter}`)}
                    className="self-start inline-flex items-center gap-1.5 min-h-[38px] text-xs font-bold text-[#0e3f2d] hover:text-light-secondary cursor-pointer"
                  >
                    {isAr ? `العب الفصل ${entry.chapter}` : `Play Chapter ${entry.chapter}`}
                    <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
