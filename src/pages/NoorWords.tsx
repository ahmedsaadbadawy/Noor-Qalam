import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { NoorWordsHeader } from '../components/NoorWordsHeader';
import { Icon } from '../components/Icon';
import { NOOR_WORDS_LEVELS } from '../data/noorWordsData';
import { playSound } from '../utils/sound';

const ARABIC_FILL = ['أ', 'ب', 'ت', 'ح', 'د', 'ر', 'س', 'ش', 'ع', 'ق', 'ك', 'ل', 'م', 'ن', 'و', 'ي'];

function isAdjacent(a: number, b: number): boolean {
  const ra = Math.floor(a / 8);
  const ca = a % 8;
  const rb = Math.floor(b / 8);
  const cb = b % 8;
  return Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1 && a !== b;
}

export const NoorWords: React.FC = () => {
  const { lang, routeParams, navigate, noorWordsProgress, updateNoorWordsProgress, addXp } = useApp();
  const isAr = lang === 'ar';

  const reqLevel = Number(routeParams.get('level'));
  const initialLevelId =
    reqLevel >= 1 && reqLevel <= NOOR_WORDS_LEVELS.length ? reqLevel : noorWordsProgress.currentLevel || 14;

  const levelObj = NOOR_WORDS_LEVELS.find((l) => l.id === initialLevelId) || NOOR_WORDS_LEVELS[0];

  const [grid, setGrid] = useState<string[]>(levelObj.grid);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [activePath, setActivePath] = useState<number[]>([]);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintCells, setHintCells] = useState<number[]>([]);
  const [showDefs, setShowDefs] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [completedSaved, setCompletedSaved] = useState(false);
  const draggingRef = useRef(false);

  useEffect(() => {
    setGrid(levelObj.grid);
    setFoundWords([]);
    setActivePath([]);
    setHintLevel(0);
    setHintCells([]);
    setCompletedSaved(false);
  }, [levelObj.id, levelObj.grid]);

  const foundCellSet = new Set<number>();
  levelObj.words.forEach((w) => {
    if (foundWords.includes(w.word)) {
      w.indices.forEach((idx) => foundCellSet.add(idx));
    }
  });

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const commitPath = (path: number[]) => {
    if (path.length < 2) {
      setActivePath([]);
      return;
    }
    const candidate = path.map((i) => grid[i]).join('');
    const reversed = [...path].reverse().map((i) => grid[i]).join('');
    const match = levelObj.words.find(
      (t) =>
        !foundWords.includes(t.word) &&
        (t.word === candidate || t.word === reversed)
    );
    if (match) {
      const nextFound = [...foundWords, match.word];
      setFoundWords(nextFound);
      setHintCells([]);
      setHintLevel(0);
      playSound('match');
      addXp(50);

      const isAllFound = nextFound.length === levelObj.words.length;
      const bonus = isAllFound ? levelObj.xpReward : 50;
      const nextStars = { ...noorWordsProgress.stars };
      if (isAllFound) {
        nextStars[levelObj.id] = Math.max(nextStars[levelObj.id] || 0, 3);
        playSound('success');
        setCompletedSaved(true);
      }
      updateNoorWordsProgress({
        score: noorWordsProgress.score + bonus,
        currentLevel: isAllFound ? Math.min(NOOR_WORDS_LEVELS.length, Math.max(noorWordsProgress.currentLevel, levelObj.id + 1)) : noorWordsProgress.currentLevel,
        stars: nextStars,
      });

      flashToast(
        isAllFound
          ? isAr ? `ممتاز! اكتملت المرحلة ${levelObj.id} (+${bonus})` : `Level ${levelObj.id} Complete! (+${bonus})`
          : isAr ? `أحسنت! وجدت «${match.word}» (+50)` : `Found "${match.word}" (+50 XP)`
      );
    }
    setActivePath([]);
  };

  const handleCellDown = (idx: number) => {
    draggingRef.current = true;
    setActivePath([idx]);
  };

  const handleCellEnter = (idx: number) => {
    if (!draggingRef.current) return;
    setActivePath((prev) => {
      if (prev.length === 0) return [idx];
      if (prev.length >= 2 && prev[prev.length - 2] === idx) {
        return prev.slice(0, -1);
      }
      if (prev.includes(idx)) return prev;
      if (!isAdjacent(prev[prev.length - 1], idx)) return prev;
      return [...prev, idx];
    });
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const cellEl = el?.closest?.('[data-cell-idx]') as HTMLElement | null;
    if (!cellEl) return;
    const idx = Number(cellEl.getAttribute('data-cell-idx'));
    if (!Number.isNaN(idx)) {
      handleCellEnter(idx);
    }
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    commitPath(activePath);
  };

  // Multi-tier hint: 1 = Orientation clue, 2 = First cell highlight, 3 = Reveal word
  const handleHint = () => {
    const next = levelObj.words.find((w) => !foundWords.includes(w.word));
    if (!next) return;
    playSound('chime');
    if (hintLevel === 0) {
      setHintLevel(1);
      flashToast(
        isAr
          ? `تلميح الاتجاه: كلمة «${next.word}» (${next.orientationAr})`
          : `Hint: "${next.word}" is ${next.orientationEn}`
      );
    } else if (hintLevel === 1) {
      setHintLevel(2);
      setHintCells([next.indices[0]]);
      const row = Math.floor(next.indices[0] / 8) + 1;
      flashToast(
        isAr ? `تلميح الموقع: تبدأ في الصف ${row}` : `Hint: Starts on row ${row}`
      );
    } else {
      const nextFound = [...foundWords, next.word];
      setFoundWords(nextFound);
      setHintCells([]);
      setHintLevel(0);
      addXp(25);
      updateNoorWordsProgress({
        ...noorWordsProgress,
        score: noorWordsProgress.score + 25,
      });
      flashToast(isAr ? `تم كشف «${next.word}» (+25)` : `Revealed "${next.word}" (+25 XP)`);
    }
  };

  const handleShuffle = () => {
    const locked = new Set<number>();
    levelObj.words.forEach((w) => w.indices.forEach((idx) => locked.add(idx)));
    setGrid((prev) =>
      prev.map((ch, i) =>
        locked.has(i) ? ch : ARABIC_FILL[Math.floor(Math.random() * ARABIC_FILL.length)]
      )
    );
    playSound('click');
    flashToast(isAr ? 'تم تبديل الحروف المبعثرة' : 'Shuffled distractor tiles');
  };

  const handleReset = () => {
    setGrid(levelObj.grid);
    setFoundWords([]);
    setActivePath([]);
    setHintLevel(0);
    setHintCells([]);
    setCompletedSaved(false);
    playSound('click');
  };

  const previewText = activePath.map((i) => grid[i]).join('');
  const allFound = foundWords.length === levelObj.words.length;

  return (
    <div
      className="min-h-screen bg-[#f5efe2] text-[#1c1c17] flex flex-col select-none"
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <NoorWordsHeader active="play" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-6 grid lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <section className="lg:col-span-7 flex flex-col items-center gap-4 animate-fade-up">
          {/* Status Header */}
          <div className="w-full max-w-[540px] flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#1a243d] text-white border border-accent/50 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Icon name="auto_awesome" size={16} className="text-accent" />
              <span>
                {isAr
                  ? `المرحلة ${levelObj.id} · ${levelObj.titleAr}`
                  : `Level ${levelObj.id} · ${levelObj.titleEn}`}
              </span>
            </div>
            <div className="font-mono text-xs text-accent font-bold tabular-nums">
              {foundWords.length} / {levelObj.words.length}
            </div>
          </div>

          {/* Live Preview / Toast */}
          <div className="h-9 flex items-center justify-center">
            {previewText ? (
              <div className="px-5 py-1 rounded-full bg-accent text-[#241a00] font-display text-xl font-bold shadow-sm animate-modal-pop">
                {previewText}
              </div>
            ) : toast ? (
              <div className="px-4 py-1 rounded-full bg-success text-white text-xs font-bold shadow-sm animate-modal-pop">
                {toast}
              </div>
            ) : (
              <span className="text-xs text-light-on-surface-variant text-center">
                {isAr
                  ? `${levelObj.packAr} — اسحب فوق الحروف المتجاورة لتكوين الكلمة`
                  : `${levelObj.packEn} — Drag across adjacent letters to form words`}
              </span>
            )}
          </div>

          {/* 8x8 Grid */}
          <div className="w-full max-w-[540px] p-2.5 sm:p-4 rounded-2xl bg-[#1a243d] border-2 border-accent shadow-xl">
            <div
              className="grid grid-cols-8 gap-1 sm:gap-2 touch-none"
              dir="rtl"
              onPointerMove={handleGridPointerMove}
            >
              {grid.map((letter, idx) => {
                const isActive = activePath.includes(idx);
                const isFound = foundCellSet.has(idx);
                const isHinted = hintCells.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    data-cell-idx={idx}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handleCellDown(idx);
                    }}
                    className={`aspect-square min-h-[38px] sm:min-h-[44px] rounded-lg font-display text-lg sm:text-2xl font-bold flex items-center justify-center transition-all border cursor-pointer touch-none ${
                      isActive
                        ? 'bg-accent text-[#1c1300] border-white scale-105 shadow-md'
                        : isFound
                        ? 'bg-[#d2a444]/25 text-[#ffe39c] border-accent/70 animate-match-pop'
                        : isHinted
                        ? 'bg-emerald-300 text-[#0c2618] border-emerald-500 scale-105 animate-glow-pulse'
                        : 'bg-[#fdf9f1] text-[#1a243d] border-[#d8cfb8] hover:bg-[#f4e8c9]'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="w-full max-w-[540px] flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={handleHint}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Icon name="lightbulb" size={15} />
              {isAr ? 'تلميح ذكي' : 'Smart Hint'}
            </button>
            <button
              onClick={handleShuffle}
              className="px-4 py-2 rounded-xl bg-[#1a243d] hover:bg-[#2a395a] text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Icon name="shuffle" size={15} />
              {isAr ? 'تبديل' : 'Shuffle'}
            </button>
            <button
              onClick={() => setShowDefs((d) => !d)}
              className="px-4 py-2 rounded-xl bg-white border border-light-outline-variant hover:border-accent text-[#1a243d] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Icon name="menu_book" size={15} />
              {isAr ? 'المعاني' : 'Meanings'}
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-white border border-light-outline-variant hover:border-accent text-[#1a243d] font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Icon name="restart_alt" size={15} />
              {isAr ? 'إعادة' : 'Reset'}
            </button>
          </div>
        </section>

        {/* Right Sidebar */}
        <aside className="lg:col-span-5 space-y-5 animate-fade-up" style={{ animationDelay: '90ms' }}>
          {/* Medallion Reveal */}
          <div className="rounded-2xl bg-[#1a243d] text-white border border-accent/60 p-5 flex items-center gap-4 shadow-lg">
            <svg viewBox="0 0 120 120" className="w-24 h-24 shrink-0 animate-float-soft">
              <defs>
                <radialGradient id="medGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fcca66" />
                  <stop offset="100%" stopColor="#8b6513" />
                </radialGradient>
              </defs>
              <circle cx="60" cy="60" r="54" fill="none" stroke="url(#medGlow)" strokeWidth="4" />
              <circle cx="60" cy="60" r="46" fill="#0f172a" stroke="#d2a444" strokeWidth="1.5" strokeDasharray="4 4" />
              <text x="60" y="72" textAnchor="middle" fill="#fcca66" fontFamily="Amiri, serif" fontSize="38" fontWeight="bold">
                {levelObj.medallionWord}
              </text>
            </svg>
            <div className="space-y-1 flex-1">
              <div className="text-xs font-semibold text-accent">
                {allFound ? (isAr ? 'اكتملت المرحلة!' : 'Level Complete!') : isAr ? 'الميدالية المكشوفة' : 'Reveal Medallion'}
              </div>
              <div className="font-display text-2xl font-bold">
                {isAr ? `لوحة «${levelObj.medallionWord}»` : `"${levelObj.medallionWord}" Plate`}
              </div>
              <div className="text-xs text-white/75 font-mono tabular-nums">
                +{levelObj.xpReward} XP · {noorWordsProgress.score.toLocaleString()} {isAr ? 'نقطة' : 'PTS'}
              </div>
              {allFound && completedSaved && (
                <button
                  onClick={() => navigate(`/noor-words?level=${levelObj.id < 16 ? levelObj.id + 1 : 1}`)}
                  className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent text-[#241a00] font-bold text-xs cursor-pointer"
                >
                  {isAr ? 'المرحلة التالية' : 'Next Level'}
                  <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Word Target List */}
          <div className="rounded-2xl bg-white border border-light-outline-variant p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-3">
              <h2 className="font-display font-bold text-xl text-[#1a243d]">
                {isAr ? 'الكلمات المطلوبة' : 'Words to Find'}
              </h2>
              <span className="text-xs font-mono font-bold text-light-secondary tabular-nums">
                {foundWords.length} / {levelObj.words.length}
              </span>
            </div>

            <div className="space-y-2">
              {levelObj.words.map((t) => {
                const done = foundWords.includes(t.word);
                return (
                  <div
                    key={t.word}
                    className={`rounded-xl px-3.5 py-2.5 border transition-colors ${
                      done ? 'bg-emerald-50 border-emerald-300 text-emerald-900 animate-match-pop' : 'bg-[#fdf9f1] border-light-outline-variant/70 text-[#1c1c17]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-display text-xl font-bold ${done ? 'line-through opacity-80' : ''}`}>
                        {t.word}
                      </span>
                      <Icon name={done ? 'check_circle' : 'radio_button_unchecked'} size={18} className={done ? 'text-emerald-600' : 'text-light-outline'} />
                    </div>
                    {showDefs && (
                      <p className="text-xs text-light-on-surface-variant mt-1">
                        {isAr ? t.meaningAr : t.meaningEn}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};
