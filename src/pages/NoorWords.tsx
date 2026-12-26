import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { NoorWordsHeader } from '../components/NoorWordsHeader';
import { Icon } from '../components/Icon';
import { NOOR_WORDS_LEVELS } from '../data/noorWordsData';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';

const ARABIC_FILL = ['أ', 'ب', 'ت', 'ح', 'د', 'ر', 'س', 'ش', 'ع', 'ق', 'ك', 'ل', 'م', 'ن', 'و', 'ي'];

function isAdjacent(a: number, b: number, size: number): boolean {
  const ra = Math.floor(a / size);
  const ca = a % size;
  const rb = Math.floor(b / size);
  const cb = b % size;
  return Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1 && a !== b;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface BurstDot {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  color: string;
}

export const NoorWords: React.FC = () => {
  const { lang, routeParams, navigate, noorWordsProgress, updateNoorWordsProgress, addXp } = useApp();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const isAr = lang === 'ar';

  const reqLevel = Number(routeParams.get('level'));
  const initialLevelId =
    reqLevel >= 1 && reqLevel <= NOOR_WORDS_LEVELS.length
      ? reqLevel
      : Math.min(NOOR_WORDS_LEVELS.length, noorWordsProgress.currentLevel || 14);

  const levelObj = NOOR_WORDS_LEVELS.find((l) => l.id === initialLevelId) || NOOR_WORDS_LEVELS[0];
  const size = levelObj.gridSize || 8;

  const [grid, setGrid] = useState<string[]>(levelObj.grid);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [activePath, setActivePath] = useState<number[]>([]);
  const [hintLevel, setHintLevel] = useState(0);
  const [hintCells, setHintCells] = useState<number[]>([]);
  const [showDefs, setShowDefs] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [completedSaved, setCompletedSaved] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastMatchAt, setLastMatchAt] = useState<number>(0);
  const [bursts, setBursts] = useState<BurstDot[]>([]);
  const [confetti, setConfetti] = useState(false);

  const draggingRef = useRef(false);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setGrid(levelObj.grid);
    setFoundWords([]);
    setActivePath([]);
    setHintLevel(0);
    setHintCells([]);
    setCompletedSaved(false);
    setElapsed(0);
    setStreak(0);
    setLastMatchAt(0);
    setConfetti(false);
  }, [levelObj.id, levelObj.grid]);

  const allFound = foundWords.length === levelObj.words.length;

  useEffect(() => {
    if (allFound) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [allFound, levelObj.id]);

  const foundCellSet = new Set<number>();
  levelObj.words.forEach((w) => {
    if (foundWords.includes(w.word)) {
      w.indices.forEach((idx) => foundCellSet.add(idx));
    }
  });

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const triggerSparkBurst = (indices: number[]) => {
    const colors = ['#fcca66', '#d2a444', '#10b981', '#ffffff', '#6ee7b7'];
    const dots: BurstDot[] = [];
    const mid = indices[Math.floor(indices.length / 2)] ?? 0;
    const row = Math.floor(mid / size);
    const col = mid % size;
    // RTL grid visual X percentage
    const cx = ((size - 1 - col + 0.5) / size) * 100;
    const cy = ((row + 0.5) / size) * 100;
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
      const dist = 30 + Math.random() * 55;
      dots.push({
        id: Date.now() + i,
        x: cx,
        y: cy,
        dx: Math.cos(ang) * dist,
        dy: Math.sin(ang) * dist,
        color: colors[i % colors.length],
      });
    }
    setBursts(dots);
    window.setTimeout(() => setBursts([]), 750);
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
      const now = Date.now();
      const nextStreak = lastMatchAt > 0 && now - lastMatchAt <= 14000 ? streak + 1 : 1;
      setStreak(nextStreak);
      setLastMatchAt(now);

      const mult = Math.min(3, nextStreak);
      const wordXp = 40 + mult * 15;
      const nextFound = [...foundWords, match.word];
      setFoundWords(nextFound);
      setHintCells([]);
      setHintLevel(0);
      playSound('match');
      triggerSparkBurst(match.indices);
      addXp(wordXp);

      const isAllFound = nextFound.length === levelObj.words.length;
      const bonus = isAllFound ? levelObj.xpReward + (mult > 1 ? 40 : 0) : wordXp;
      const nextStars = { ...noorWordsProgress.stars };
      if (isAllFound) {
        const earnedStars = elapsed <= 90 ? 3 : elapsed <= 180 ? 2 : 2;
        nextStars[levelObj.id] = Math.max(nextStars[levelObj.id] || 0, earnedStars);
        playSound('success');
        setCompletedSaved(true);
        setConfetti(true);
        window.setTimeout(() => setConfetti(false), 3000);
        triggerFact();
      }
      updateNoorWordsProgress({
        score: noorWordsProgress.score + bonus,
        currentLevel: isAllFound
          ? Math.min(NOOR_WORDS_LEVELS.length, Math.max(noorWordsProgress.currentLevel, levelObj.id + 1))
          : noorWordsProgress.currentLevel,
        stars: nextStars,
      });

      flashToast(
        isAllFound
          ? isAr
            ? `ممتاز! اكتملت المرحلة ${levelObj.id} (+${bonus} XP)`
            : `Level ${levelObj.id} Complete! (+${bonus} XP)`
          : isAr
          ? `أحسنت! «${match.word}» ${mult > 1 ? `×${mult}` : ''} (+${wordXp})`
          : `Found "${match.word}" ${mult > 1 ? `×${mult}` : ''} (+${wordXp} XP)`
      );
    }
    setActivePath([]);
  };

  const handleCellDown = (idx: number) => {
    draggingRef.current = true;
    setActivePath([idx]);
    playSound('click');
  };

  const handleCellEnter = (idx: number) => {
    if (!draggingRef.current) return;
    setActivePath((prev) => {
      if (prev.length === 0) return [idx];
      if (prev.length >= 2 && prev[prev.length - 2] === idx) {
        return prev.slice(0, -1);
      }
      if (prev.includes(idx)) return prev;
      if (!isAdjacent(prev[prev.length - 1], idx, size)) return prev;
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

  const handleHint = () => {
    const next = levelObj.words.find((w) => !foundWords.includes(w.word));
    if (!next) return;
    playSound('chime');
    if (hintLevel === 0) {
      setHintLevel(1);
      flashToast(
        isAr
          ? `تلميح الاتجاه: «${next.word}» (${next.orientationAr})`
          : `Hint: "${next.word}" is ${next.orientationEn}`
      );
    } else if (hintLevel === 1) {
      setHintLevel(2);
      setHintCells([next.indices[0]]);
      const row = Math.floor(next.indices[0] / size) + 1;
      flashToast(
        isAr ? `تلميح الموقع: تبدأ في الصف ${row}` : `Hint: Starts on row ${row}`
      );
    } else {
      const nextFound = [...foundWords, next.word];
      setFoundWords(nextFound);
      setHintCells([]);
      setHintLevel(0);
      triggerSparkBurst(next.indices);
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
    setElapsed(0);
    setStreak(0);
    setConfetti(false);
    playSound('click');
  };

  // Compute SVG beam polyline points (RTL grid)
  const pathPoints = activePath
    .map((idx) => {
      const row = Math.floor(idx / size);
      const col = idx % size;
      const x = ((size - 1 - col + 0.5) / size) * 100;
      const y = ((row + 0.5) / size) * 100;
      return `${x},${y}`;
    })
    .join(' ');

  const previewText = activePath.map((i) => grid[i]).join('');

  return (
    <div
      className="min-h-screen bg-[#f5efe2] text-[#1c1c17] flex flex-col select-none relative overflow-x-hidden"
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <NoorWordsHeader active="play" />

      {/* Celebratory Confetti Overlay */}
      {confetti && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {Array.from({ length: 32 }).map((_, i) => (
            <span
              key={i}
              className="absolute top-0 rounded-sm"
              style={{
                left: `${(i * 3.1 + 2) % 98}%`,
                width: i % 2 === 0 ? '9px' : '6px',
                height: i % 3 === 0 ? '14px' : '8px',
                backgroundColor: ['#d2a444', '#fcca66', '#10b981', '#1a243d', '#38bdf8'][i % 5],
                animation: `confettiFall ${1.8 + (i % 5) * 0.25}s ease-in forwards`,
                animationDelay: `${(i % 7) * 0.08}s`,
              }}
            />
          ))}
        </div>
      )}

      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(95vh) rotate(680deg); opacity: 0; }
        }
        @keyframes sparkPop {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          100% { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0); opacity: 0; }
        }
      `}</style>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 grid lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <section className="lg:col-span-7 flex flex-col items-center gap-3.5 animate-fade-up">
          {/* Status Header */}
          <div className="w-full max-w-[560px] flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[#1a243d] text-white border border-accent/50 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Icon name="auto_awesome" size={16} className="text-accent" />
              <span>
                {isAr
                  ? `المرحلة ${levelObj.id} · ${levelObj.titleAr}`
                  : `Level ${levelObj.id} · ${levelObj.titleEn}`}
              </span>
              <span className="text-[10px] font-mono bg-white/10 text-accent px-1.5 py-0.5 rounded">
                {size}×{size}
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="text-white/75 flex items-center gap-1">
                <Icon name="schedule" size={13} className="text-accent" />
                {formatTime(elapsed)}
              </span>
              {streak >= 2 && (
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-400/40 animate-match-pop">
                  ×{Math.min(3, streak)}
                </span>
              )}
              <span className="text-accent font-bold">
                {foundWords.length} / {levelObj.words.length}
              </span>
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
                  ? `${levelObj.packAr} — اسحب أفقياً أو عمودياً أو قطرياً لتكوين الكلمة`
                  : `${levelObj.packEn} — Drag horizontally, vertically, or diagonally`}
              </span>
            )}
          </div>

          {/* Dynamic 8x8 or 9x9 Grid with SVG Beam Overlay */}
          <div className="w-full max-w-[560px] p-2.5 sm:p-4 rounded-2xl bg-[#1a243d] border-2 border-accent shadow-xl relative">
            <div
              ref={boardRef}
              className={`grid touch-none relative ${size === 9 ? 'gap-1 sm:gap-1.5' : 'gap-1.5 sm:gap-2'}`}
              style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
              dir="rtl"
              onPointerMove={handleGridPointerMove}
            >
              {/* Live golden beam connecting selected letters */}
              {activePath.length >= 2 && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full z-20"
                >
                  <polyline
                    points={pathPoints}
                    fill="none"
                    stroke="#fcca66"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.85"
                  />
                  <polyline
                    points={pathPoints}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.9"
                  />
                </svg>
              )}

              {/* Sparkle burst on word match */}
              {bursts.map((b) => (
                <span
                  key={b.id}
                  className="pointer-events-none absolute z-30 w-2.5 h-2.5 rounded-full"
                  style={
                    {
                      left: `${b.x}%`,
                      top: `${b.y}%`,
                      backgroundColor: b.color,
                      '--dx': `${b.dx}px`,
                      '--dy': `${b.dy}px`,
                      animation: 'sparkPop 0.7s ease-out forwards',
                    } as React.CSSProperties
                  }
                />
              ))}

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
                    className={`aspect-square ${
                      size === 9
                        ? 'min-h-[34px] sm:min-h-[42px] text-base sm:text-xl'
                        : 'min-h-[38px] sm:min-h-[46px] text-lg sm:text-2xl'
                    } rounded-lg font-display font-bold flex items-center justify-center transition-all border cursor-pointer touch-none relative z-10 ${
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

          {/* Cultural Fact Strip */}
          <div className="w-full max-w-[560px] px-4 py-2.5 rounded-xl bg-white border border-accent/35 text-xs text-[#1a243d] flex items-start gap-2.5 shadow-sm">
            <Icon name="menu_book" size={16} className="text-accent shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isAr ? levelObj.factAr : levelObj.factEn}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="w-full max-w-[560px] flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={handleHint}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-transform active:scale-95"
            >
              <Icon name="lightbulb" size={15} />
              {isAr ? 'تلميح ذكي' : 'Smart Hint'}
            </button>
            <button
              onClick={handleShuffle}
              className="px-4 py-2 rounded-xl bg-[#1a243d] hover:bg-[#2a395a] text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
            >
              <Icon name="shuffle" size={15} />
              {isAr ? 'تبديل' : 'Shuffle'}
            </button>
            <button
              onClick={() => setShowDefs((d) => !d)}
              className="px-4 py-2 rounded-xl bg-white border border-light-outline-variant hover:border-accent text-[#1a243d] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Icon name="menu_book" size={15} />
              {isAr ? 'المعاني' : 'Meanings'}
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl bg-white border border-light-outline-variant hover:border-accent text-[#1a243d] font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Icon name="restart_alt" size={15} />
              {isAr ? 'إعادة' : 'Reset'}
            </button>
          </div>
        </section>

        {/* Right Sidebar */}
        <aside className="lg:col-span-5 space-y-5 animate-fade-up" style={{ animationDelay: '90ms' }}>
          {/* Medallion Reveal */}
          <div className={`rounded-2xl bg-[#1a243d] text-white border p-5 flex items-center gap-4 shadow-lg transition-all ${allFound ? 'border-emerald-400 ring-2 ring-emerald-400/30' : 'border-accent/60'}`}>
            <svg viewBox="0 0 120 120" className="w-24 h-24 shrink-0 animate-float-soft">
              <defs>
                <radialGradient id="medGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fcca66" />
                  <stop offset="100%" stopColor="#8b6513" />
                </radialGradient>
              </defs>
              <circle cx="60" cy="60" r="54" fill="none" stroke="url(#medGlow)" strokeWidth="4" />
              <circle cx="60" cy="60" r="46" fill="#0f172a" stroke="#d2a444" strokeWidth="1.5" strokeDasharray="4 4" />
              <text
                x="60"
                y="70"
                textAnchor="middle"
                fill="#fcca66"
                fontFamily="Amiri, serif"
                fontSize={levelObj.medallionWord.length > 5 ? '22' : '32'}
                fontWeight="bold"
              >
                {levelObj.medallionWord}
              </text>
            </svg>
            <div className="space-y-1 flex-1 min-w-0">
              <div className="text-xs font-semibold text-accent">
                {allFound
                  ? isAr ? 'اكتملت المرحلة!' : 'Level Complete!'
                  : isAr ? 'الميدالية المكشوفة' : 'Reveal Medallion'}
              </div>
              <div className="font-display text-2xl font-bold truncate">
                {isAr ? `لوحة «${levelObj.medallionWord}»` : `"${levelObj.medallionWord}" Plate`}
              </div>
              <div className="text-xs text-white/75 font-mono tabular-nums">
                +{levelObj.xpReward} XP · {noorWordsProgress.score.toLocaleString()} {isAr ? 'نقطة' : 'PTS'}
              </div>
              {allFound && completedSaved && (
                <button
                  onClick={() =>
                    navigate(`/noor-words?level=${levelObj.id < NOOR_WORDS_LEVELS.length ? levelObj.id + 1 : 1}`)
                  }
                  className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs cursor-pointer"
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

            <div className="space-y-2 max-h-[420px] overflow-y-auto pe-1">
              {levelObj.words.map((t) => {
                const done = foundWords.includes(t.word);
                return (
                  <div
                    key={t.word}
                    className={`rounded-xl px-3.5 py-2.5 border transition-all ${
                      done
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900 animate-match-pop'
                        : 'bg-[#fdf9f1] border-light-outline-variant/70 text-[#1c1c17]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`font-display text-xl font-bold ${done ? 'line-through opacity-80' : ''}`}>
                          {t.word}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1a243d]/8 text-[#1a243d]/70">
                          {isAr ? t.orientationAr : t.orientationEn}
                        </span>
                      </div>
                      <Icon
                        name={done ? 'check_circle' : 'radio_button_unchecked'}
                        size={18}
                        className={done ? 'text-emerald-600' : 'text-light-outline'}
                      />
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
      {factModal}
    </div>
  );
};
