import React, { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { KhilafaComicPlate } from './KhilafaComicPlate';
import { SCIENTIFIC_PROOF_CARDS } from '../data/khilafaData';
import { playSound } from '../utils/sound';

const DISCOVERY_STORAGE_KEY = 'khilafaSciReviewed_v1';

interface ScientificDiscoveryLabProps {
  lang: 'ar' | 'en';
  onOpenComicChapter?: () => void;
  onGainXp?: (amount: number) => void;
}

function loadReviewed(): string[] {
  try {
    const raw = localStorage.getItem(DISCOVERY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const ScientificDiscoveryLab: React.FC<ScientificDiscoveryLabProps> = ({
  lang,
  onOpenComicChapter,
  onGainXp,
}) => {
  const isAr = lang === 'ar';
  const [activeIdx, setActiveIdx] = useState<number>(0);
  // 0 = 7th century context, 100 = modern scientific confirmation
  const [timeLens, setTimeLens] = useState<number>(100);
  const [showShaarawi, setShowShaarawi] = useState<boolean>(true);
  const [reviewedIds, setReviewedIds] = useState<string[]>(loadReviewed);

  const active = SCIENTIFIC_PROOF_CARDS[activeIdx];
  const isModern = timeLens >= 50;
  const isReviewed = reviewedIds.includes(active.id);

  useEffect(() => {
    try {
      localStorage.setItem(DISCOVERY_STORAGE_KEY, JSON.stringify(reviewedIds));
    } catch {
      // ignore storage errors
    }
  }, [reviewedIds]);

  const selectCard = (idx: number) => {
    playSound('click');
    setActiveIdx(idx);
    setTimeLens(100);
    setShowShaarawi(true);
  };

  const toggleReviewed = () => {
    if (isReviewed) {
      playSound('click');
      setReviewedIds((prev) => prev.filter((id) => id !== active.id));
    } else {
      playSound('success');
      setReviewedIds((prev) => [...prev, active.id]);
      onGainXp?.(20);
    }
  };

  const stepCard = (delta: number) => {
    const next = (activeIdx + delta + SCIENTIFIC_PROOF_CARDS.length) % SCIENTIFIC_PROOF_CARDS.length;
    selectCard(next);
  };

  const reviewedPct = Math.round((reviewedIds.length / SCIENTIFIC_PROOF_CARDS.length) * 100);

  return (
    <div className="space-y-4">
      {/* Lab Top Control Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-[11px] font-semibold text-[#C99A3B]">
            {isAr
              ? 'مختبر تفاعلي · من خواطر وكتاب «الأدلة المادية على وجود الله»'
              : 'Interactive Lab · Material Proofs of Allah'}
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0E3F2D] leading-snug">
            {isAr
              ? 'قارن الآية القرآنية بما كشفه العلم بعد قرون'
              : 'Compare the Quranic Verse & Modern Discovery'}
          </h2>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-end">
            <div className="text-[11px] text-stone-500">
              {isAr ? 'آيات تم تأمّلها' : 'Signs Explored'}
            </div>
            <div dir="ltr" className="font-mono font-bold text-sm text-[#0E3F2D] tabular-nums">
              {reviewedIds.length} / {SCIENTIFIC_PROOF_CARDS.length} ({reviewedPct}%)
            </div>
          </div>
          {onOpenComicChapter && (
            <button
              onClick={() => {
                playSound('click');
                onOpenComicChapter();
              }}
              className="px-4 py-2 rounded-lg bg-[#0E3F2D] hover:bg-[#0a3123] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Icon name="menu_book" size={14} />
              <span>{isAr ? 'اقرأها كقصة مصوّرة' : 'Read as Comic'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Sign Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {SCIENTIFIC_PROOF_CARDS.map((item, idx) => {
          const selected = idx === activeIdx;
          const done = reviewedIds.includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => selectCard(idx)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2 border ${
                selected
                  ? 'bg-[#0E3F2D] text-[#FBF9F5] border-[#0E3F2D]'
                  : 'bg-white text-[#1C2420] border-stone-300/80 hover:border-[#C99A3B]'
              }`}
            >
              <span className="font-mono tabular-nums opacity-75">{idx + 1}.</span>
              <span>{isAr ? item.shortAr : item.shortEn}</span>
              {done && (
                <Icon
                  name="check_circle"
                  size={13}
                  className={selected ? 'text-[#E8C87A]' : 'text-[#0E3F2D]'}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Interactive Sandbox Stage */}
      <div className="grid lg:grid-cols-12 gap-5 items-stretch">
        {/* Left/Top: Visual Stage + Time-Lens Scrubber (7 cols) */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl overflow-hidden bg-[#072018] text-white">
          <div className="relative aspect-[16/10] lg:max-h-[390px] w-full overflow-hidden">
            <div
              className="w-full h-full transition-transform duration-500 ease-out"
              style={{
                filter: isModern
                  ? 'saturate(1.08) contrast(1.04)'
                  : 'sepia(0.32) saturate(0.78) brightness(0.9)',
                transform: `scale(${1 + (timeLens / 100) * 0.04})`,
              }}
            >
              <KhilafaComicPlate
                artKind={active.artKind}
                alt={isAr ? active.titleAr : active.titleEn}
              />
            </div>

            {/* Measured bottom contrast scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#04140f]/95 via-[#04140f]/35 to-transparent pointer-events-none" />

            {/* Top quiet state text */}
            <div className="absolute top-3 start-3 end-3 flex items-start justify-between gap-2">
              <span className="text-[10.5px] sm:text-xs font-bold text-[#F5D98E] bg-[#061c15]/85 px-2.5 py-1 rounded-md leading-snug max-w-[78%]">
                {isModern
                  ? isAr
                    ? `عدسة العلم الحديث · ${active.modernEraLabelAr}`
                    : `Modern Lens · ${active.modernEraLabelEn}`
                  : isAr
                    ? 'عدسة زمن النزول · القرن السابع الميلادي'
                    : '7th Century Context'}
              </span>
              <span
                dir="ltr"
                className="text-[11px] sm:text-xs font-mono text-white/95 bg-[#061c15]/85 px-2.5 py-1 rounded-md tabular-nums whitespace-nowrap shrink-0 leading-none"
              >
                {activeIdx + 1} / {SCIENTIFIC_PROOF_CARDS.length}
              </span>
            </div>

            {/* Dynamic Verse & Discovery Overlay */}
            <div className="absolute bottom-4 start-4 end-4 space-y-2">
              <div className="text-[11px] font-bold text-[#E8C87A]">
                {isAr ? active.surahAr : active.surahEn}
              </div>
              <p className="font-display text-lg sm:text-2xl font-bold leading-relaxed text-white text-balance">
                {isAr ? active.verseAr : active.verseEn}
              </p>
            </div>
          </div>

          {/* Interactive Time-Lens Scrubber */}
          <div className="p-3.5 sm:p-4 bg-[#0a2a20] border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
              <button
                onClick={() => {
                  playSound('click');
                  setTimeLens(0);
                }}
                className={`font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  !isModern ? 'text-[#F5D98E]' : 'text-stone-300 hover:text-white'
                }`}
              >
                <span className="sm:hidden">{isAr ? 'القرن 7 م' : '7th c.'}</span>
                <span className="hidden sm:inline">{isAr ? 'القرن السابع م (قبل المختبرات)' : '7th Century Context'}</span>
              </button>
              <span dir="ltr" className="font-mono text-[11px] text-[#E8C87A] tabular-nums whitespace-nowrap shrink-0">
                {timeLens}%
              </span>
              <button
                onClick={() => {
                  playSound('click');
                  setTimeLens(100);
                }}
                className={`font-bold cursor-pointer transition-colors whitespace-nowrap ${
                  isModern ? 'text-[#F5D98E]' : 'text-stone-300 hover:text-white'
                }`}
              >
                <span className="sm:hidden">{isAr ? 'العصر الحديث' : 'Modern'}</span>
                <span className="hidden sm:inline">{isAr ? 'العصر الحديث (بعد قرون)' : 'Modern Discovery'}</span>
              </button>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={timeLens}
              onChange={(e) => setTimeLens(Number(e.target.value))}
              aria-label={isAr ? 'مقياس مقارنة الزمن بين النزول والاكتشاف الحديث' : 'Time comparison lens slider'}
              className="w-full accent-[#E8C87A] cursor-pointer h-2 rounded-lg"
            />

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                onClick={() => stepCard(-1)}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Icon name={isAr ? 'chevron_right' : 'chevron_left'} size={14} />
                {isAr ? 'الآية السابقة' : 'Previous'}
              </button>
              <button
                onClick={() => stepCard(1)}
                className="px-3 py-1.5 rounded-lg bg-[#C99A3B] hover:bg-[#d6a847] text-[#1c1303] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {isAr ? 'الآية التالية' : 'Next Sign'}
                <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Right/Bottom: Evidence & Reflection Deck (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
          <div className="rounded-2xl bg-white p-5 sm:p-6 space-y-4 border border-stone-200/90 flex-1 flex flex-col">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-[#8A631A]">
                {isAr ? active.surahAr : active.surahEn}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0E3F2D] leading-snug">
                {isAr ? active.titleAr : active.titleEn}
              </h3>
            </div>

            {/* Active Lens Reveal Panel */}
            <div
              className={`rounded-xl p-4 transition-colors duration-200 space-y-1.5 ${
                isModern
                  ? 'bg-[#eef6f2] text-[#0b2f21]'
                  : 'bg-[#f6efe2] text-[#2e2310]'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Icon
                  name={isModern ? 'lightbulb' : 'schedule'}
                  size={15}
                  className={isModern ? 'text-[#0E3F2D]' : 'text-[#8A631A]'}
                />
                <span>
                  {isModern
                    ? isAr
                      ? 'ماذا أثبت العلم الحديث؟'
                      : 'What Modern Science Observed'
                    : isAr
                      ? 'كيف كان الواقع عند نزول الآية؟'
                      : 'Context at Revelation'}
                </span>
              </div>
              <p className="text-sm leading-7">
                {isModern
                  ? isAr
                    ? active.modernScienceAr
                    : active.modernScienceEn
                  : isAr
                    ? active.century7Ar
                    : active.century7En}
              </p>
            </div>

            {/* Interactive Sheikh Al-Shaarawi Insight Accordion */}
            <div className="border-t border-stone-200 pt-3 space-y-2">
              <button
                onClick={() => {
                  playSound('click');
                  setShowShaarawi((s) => !s);
                }}
                aria-expanded={showShaarawi}
                className="w-full flex items-center justify-between text-xs font-bold text-[#0E3F2D] cursor-pointer py-1"
              >
                <span className="flex items-center gap-1.5">
                  <Icon name="auto_stories" size={15} className="text-[#C99A3B]" />
                  {isAr ? 'تأمّل الشيخ الشعراوي' : 'Sheikh al-Shaarawi’s Insight'}
                </span>
                <Icon name={showShaarawi ? 'chevron_left' : 'chevron_right'} size={14} className="rotate-90" />
              </button>
              {showShaarawi && (
                <p className="text-sm text-stone-700 leading-7">
                  {isAr ? active.shaarawiAr : active.shaarawiEn}
                </p>
              )}
            </div>

            {/* Honest Scholarly Note (e.g., Surah An-Naml 27:88) */}
            {active.noteAr && (
              <div className="text-xs text-stone-600 bg-[#FBF6EA] rounded-lg p-3 leading-relaxed">
                {isAr ? active.noteAr : active.noteEn}
              </div>
            )}

            <div className="mt-auto pt-3 border-t border-stone-200 flex items-center justify-between gap-3">
              <span className="text-[11px] text-stone-500 truncate">
                {isAr ? active.sourceAr : active.sourceEn}
              </span>
              <button
                onClick={toggleReviewed}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                  isReviewed
                    ? 'bg-[#0E3F2D] text-[#E8C87A]'
                    : 'bg-[#F0E7D4] text-[#0E3F2D] hover:bg-[#e7d9bc]'
                }`}
              >
                <Icon name="check_circle" size={14} />
                <span>
                  {isReviewed
                    ? isAr
                      ? 'تم التأمّل'
                      : 'Reviewed'
                    : isAr
                      ? 'علّم كمُراجَع (+20)'
                      : 'Mark Reviewed (+20)'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
