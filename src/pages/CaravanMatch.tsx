import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';

const SIZE = 8;

type GemType = 0 | 1 | 2 | 3 | 4 | 5;
type SpecialType = 'none' | 'row' | 'col' | 'star';

interface Cell {
  id: number;
  type: GemType;
  special: SpecialType;
}

const GEM_META: Array<{ nameAr: string; nameEn: string; bg: string; color: string; glow: string }> = [
  { nameAr: 'فانوس ذهبي', nameEn: 'Lantern', bg: '#78350f', color: '#fcca66', glow: '#f59e0b' },
  { nameAr: 'هلال ياقوتي', nameEn: 'Crescent', bg: '#1e3a8a', color: '#7dd3fc', glow: '#38bdf8' },
  { nameAr: 'قارورة عطر', nameEn: 'Vial', bg: '#701a75', color: '#f472b6', glow: '#ec4899' },
  { nameAr: 'زمرّد الواحة', nameEn: 'Emerald', bg: '#064e3b', color: '#34d399', glow: '#10b981' },
  { nameAr: 'عقيق القافلة', nameEn: 'Carnelian', bg: '#7f1d1d', color: '#fb7185', glow: '#ef4444' },
  { nameAr: 'بلاط إزنيق', nameEn: 'Zellige', bg: '#312e81', color: '#c084fc', glow: '#8b5cf6' },
];

const GemSvg: React.FC<{ type: GemType; special: SpecialType }> = ({ type, special }) => {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow">
      {special === 'star' ? (
        <g>
          <circle cx="32" cy="32" r="24" fill="#1e1b4b" stroke="#fcca66" strokeWidth="3" />
          <path
            d="M32 6 L39 23 L57 25 L43 37 L47 55 L32 45 L17 55 L21 37 L7 25 L25 23 Z"
            fill="#fcca66"
          />
          <circle cx="32" cy="32" r="7" fill="#fffbeb" />
        </g>
      ) : (
        <>
          {type === 0 && (
            <g>
              <path d="M24 12 H40 L46 26 L38 52 H26 L18 26 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="2.5" />
              <rect x="26" y="7" width="12" height="5" rx="2" fill="#fcca66" />
              <circle cx="32" cy="32" r="8" fill="#fef3c7" />
            </g>
          )}
          {type === 1 && (
            <g>
              <circle cx="32" cy="32" r="21" fill="#0284c7" stroke="#e0f2fe" strokeWidth="2" />
              <path d="M36 16 A16 16 0 1 0 36 48 A12 12 0 1 1 36 16 Z" fill="#fef3c7" />
            </g>
          )}
          {type === 2 && (
            <g>
              <polygon points="32,8 52,24 44,54 20,54 12,24" fill="#db2777" stroke="#fce7f3" strokeWidth="2.5" />
              <polygon points="32,16 42,26 37,46 27,46 22,26" fill="#f9a8d4" opacity="0.7" />
            </g>
          )}
          {type === 3 && (
            <g>
              <polygon points="32,8 52,22 52,42 32,56 12,42 12,22" fill="#059669" stroke="#d1fae5" strokeWidth="2.5" />
              <polygon points="32,16 43,25 43,39 32,48 21,39 21,25" fill="#6ee7b7" opacity="0.75" />
            </g>
          )}
          {type === 4 && (
            <g>
              <polygon points="32,7 54,32 32,57 10,32" fill="#dc2626" stroke="#fee2e2" strokeWidth="2.5" />
              <polygon points="32,18 43,32 32,46 21,32" fill="#fca5a5" opacity="0.7" />
            </g>
          )}
          {type === 5 && (
            <g>
              <rect x="13" y="13" width="38" height="38" rx="9" fill="#7c3aed" stroke="#ede9fe" strokeWidth="2.5" />
              <path d="M32 16 L38 26 L48 32 L38 38 L32 48 L26 38 L16 32 L26 26 Z" fill="#ddd6fe" />
            </g>
          )}
          {special === 'row' && (
            <path d="M6 32 H58 M14 25 L6 32 L14 39 M50 25 L58 32 L50 39" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" />
          )}
          {special === 'col' && (
            <path d="M32 6 V58 M25 14 L32 6 L39 14 M25 50 L32 58 L39 50" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" />
          )}
        </>
      )}
    </svg>
  );
};

interface CaravanLevel {
  id: number;
  titleAr: string;
  titleEn: string;
  moves: number;
  targetScore: number;
  targetGem: GemType;
  targetCount: number;
  secondGem?: GemType;
  secondCount?: number;
  xp: number;
}

const CARAVAN_LEVELS: CaravanLevel[] = [
  { id: 1, titleAr: 'واحة الفانوس', titleEn: 'Lantern Oasis', moves: 18, targetScore: 800, targetGem: 0, targetCount: 14, xp: 60 },
  { id: 2, titleAr: 'ميناء الهلال', titleEn: 'Crescent Harbor', moves: 18, targetScore: 1000, targetGem: 1, targetCount: 16, xp: 75 },
  { id: 3, titleAr: 'سوق العطور', titleEn: 'Perfume Souk', moves: 19, targetScore: 1200, targetGem: 2, targetCount: 18, xp: 90 },
  { id: 4, titleAr: 'درب الزمرّد', titleEn: 'Emerald Trail', moves: 20, targetScore: 1400, targetGem: 3, targetCount: 20, xp: 105 },
  { id: 5, titleAr: 'قافلة العقيق', titleEn: 'Carnelian Caravan', moves: 20, targetScore: 1600, targetGem: 4, targetCount: 18, secondGem: 0, secondCount: 14, xp: 120 },
  { id: 6, titleAr: 'بوابة إزنيق', titleEn: 'Iznik Gate', moves: 21, targetScore: 1800, targetGem: 5, targetCount: 22, xp: 135 },
  { id: 7, titleAr: 'كثبان الفجر', titleEn: 'Dawn Dunes', moves: 21, targetScore: 2000, targetGem: 0, targetCount: 20, secondGem: 1, secondCount: 18, xp: 150 },
  { id: 8, titleAr: 'نبع المساء', titleEn: 'Evening Spring', moves: 22, targetScore: 2200, targetGem: 3, targetCount: 22, secondGem: 2, secondCount: 18, xp: 165 },
  { id: 9, titleAr: 'خيمة التوابل', titleEn: 'Spice Pavilion', moves: 22, targetScore: 2400, targetGem: 4, targetCount: 24, secondGem: 5, secondCount: 18, xp: 180 },
  { id: 10, titleAr: 'محطة النجوم', titleEn: 'Starlight Stop', moves: 23, targetScore: 2700, targetGem: 1, targetCount: 24, secondGem: 0, secondCount: 22, xp: 200 },
  { id: 11, titleAr: 'جسر القوافل', titleEn: 'Caravan Bridge', moves: 23, targetScore: 2900, targetGem: 2, targetCount: 26, secondGem: 3, secondCount: 20, xp: 215 },
  { id: 12, titleAr: 'مضيق اللؤلؤ', titleEn: 'Pearl Passage', moves: 24, targetScore: 3100, targetGem: 5, targetCount: 26, secondGem: 1, secondCount: 22, xp: 230 },
  { id: 13, titleAr: 'قلعة العنبر', titleEn: 'Amber Citadel', moves: 24, targetScore: 3300, targetGem: 0, targetCount: 28, secondGem: 4, secondCount: 22, xp: 250 },
  { id: 14, titleAr: 'وادي الحرير', titleEn: 'Silk Valley', moves: 24, targetScore: 3600, targetGem: 2, targetCount: 28, secondGem: 5, secondCount: 24, xp: 270 },
  { id: 15, titleAr: 'تلال الياقوت', titleEn: 'Ruby Hills', moves: 25, targetScore: 3900, targetGem: 4, targetCount: 30, secondGem: 3, secondCount: 24, xp: 290 },
  { id: 16, titleAr: 'ساحة الفوانيس', titleEn: 'Lantern Plaza', moves: 25, targetScore: 4200, targetGem: 0, targetCount: 32, secondGem: 1, secondCount: 26, xp: 310 },
  { id: 17, titleAr: 'ديوان الكنوز', titleEn: 'Treasure Diwan', moves: 26, targetScore: 4500, targetGem: 3, targetCount: 32, secondGem: 5, secondCount: 28, xp: 330 },
  { id: 18, titleAr: 'مفازة الشفق', titleEn: 'Twilight Expanse', moves: 26, targetScore: 4800, targetGem: 2, targetCount: 34, secondGem: 4, secondCount: 28, xp: 350 },
  { id: 19, titleAr: 'خزينة السلاطين', titleEn: 'Sultan Treasury', moves: 26, targetScore: 5200, targetGem: 1, targetCount: 34, secondGem: 0, secondCount: 32, xp: 380 },
  { id: 20, titleAr: 'جوهرة القافلة', titleEn: 'Crown of Caravans', moves: 28, targetScore: 6000, targetGem: 0, targetCount: 36, secondGem: 3, secondCount: 36, xp: 450 },
];

let uidCounter = 1;
function randomGem(): GemType {
  return Math.floor(Math.random() * 6) as GemType;
}

function createInitialBoard(): Cell[][] {
  const board: Cell[][] = [];
  for (let r = 0; r < SIZE; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < SIZE; c++) {
      let type = randomGem();
      let tries = 0;
      while (
        tries < 20 &&
        ((c >= 2 && row[c - 1].type === type && row[c - 2].type === type) ||
          (r >= 2 && board[r - 1][c].type === type && board[r - 2][c].type === type))
      ) {
        type = randomGem();
        tries++;
      }
      row.push({ id: uidCounter++, type, special: 'none' });
    }
    board.push(row);
  }
  return board;
}

interface MatchGroup {
  cells: Array<[number, number]>;
  dir: 'h' | 'v';
}

function findMatches(board: Cell[][]): MatchGroup[] {
  const groups: MatchGroup[] = [];
  // Horizontal
  for (let r = 0; r < SIZE; r++) {
    let run = 1;
    for (let c = 1; c <= SIZE; c++) {
      if (c < SIZE && board[r][c].type === board[r][c - 1].type && board[r][c].special !== 'star' && board[r][c - 1].special !== 'star') {
        run++;
      } else {
        if (run >= 3) {
          const cells: Array<[number, number]> = [];
          for (let k = c - run; k < c; k++) cells.push([r, k]);
          groups.push({ cells, dir: 'h' });
        }
        run = 1;
      }
    }
  }
  // Vertical
  for (let c = 0; c < SIZE; c++) {
    let run = 1;
    for (let r = 1; r <= SIZE; r++) {
      if (r < SIZE && board[r][c].type === board[r - 1][c].type && board[r][c].special !== 'star' && board[r - 1][c].special !== 'star') {
        run++;
      } else {
        if (run >= 3) {
          const cells: Array<[number, number]> = [];
          for (let k = r - run; k < r; k++) cells.push([k, c]);
          groups.push({ cells, dir: 'v' });
        }
        run = 1;
      }
    }
  }
  return groups;
}

const STORAGE_KEY = 'noor_caravan_progress_v1';

interface CaravanProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
}

function loadProgress(): CaravanProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CaravanProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestScore: {} };
}

export const CaravanMatch: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const [progress, setProgress] = useState<CaravanProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const level = CARAVAN_LEVELS[levelIdx];

  const [board, setBoard] = useState<Cell[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [movesLeft, setMovesLeft] = useState<number>(CARAVAN_LEVELS[0].moves);
  const [score, setScore] = useState<number>(0);
  const [collected, setCollected] = useState<Record<number, number>>({});
  const [busy, setBusy] = useState<boolean>(false);
  const [comboText, setComboText] = useState<string>('');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [earnedStars, setEarnedStars] = useState<number>(0);
  const [showLevels, setShowLevels] = useState<boolean>(false);
  const dragStartRef = useRef<[number, number] | null>(null);

  const startLevel = useCallback((idx: number) => {
    const lvl = CARAVAN_LEVELS[idx];
    setLevelIdx(idx);
    setBoard(createInitialBoard());
    setSelected(null);
    setMovesLeft(lvl.moves);
    setScore(0);
    setCollected({});
    setBusy(false);
    setComboText('');
    setStatus('playing');
    setEarnedStars(0);
    setShowLevels(false);
  }, []);

  const checkOutcome = useCallback(
    (nextScore: number, nextCollected: Record<number, number>, nextMoves: number) => {
      const g1Done = (nextCollected[level.targetGem] || 0) >= level.targetCount;
      const g2Done =
        level.secondGem === undefined ||
        (nextCollected[level.secondGem] || 0) >= (level.secondCount || 0);
      if (g1Done && g2Done) {
        const bonus = nextMoves * 120;
        const total = nextScore + bonus;
        setScore(total);
        const stars =
          total >= level.targetScore * 1.4 ? 3 : total >= level.targetScore ? 2 : 1;
        setEarnedStars(stars);
        setStatus('won');
        playSound('success');
        setProgress((prev) => {
          const next: CaravanProgress = {
            stars: { ...prev.stars, [level.id]: Math.max(prev.stars[level.id] || 0, stars) },
            bestScore: { ...prev.bestScore, [level.id]: Math.max(prev.bestScore[level.id] || 0, total) },
          };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
        addXp(level.xp);
      } else if (nextMoves <= 0) {
        setStatus('lost');
        playSound('error');
      }
    },
    [level, addXp]
  );

  const resolveBoard = useCallback(
    async (
      initialBoard: Cell[][],
      initialScore: number,
      initialCollected: Record<number, number>,
      nextMoves: number
    ) => {
      let current = initialBoard.map((row) => row.map((c) => ({ ...c })));
      let totalScore = initialScore;
      const nextColl = { ...initialCollected };
      let chain = 0;

      while (true) {
        const groups = findMatches(current);
        if (groups.length === 0) break;
        chain++;
        playSound(chain >= 2 ? 'match' : 'coin');
        if (chain >= 2) {
          setComboText(`${lang === 'ar' ? 'سلسلة' : 'COMBO'} ×${chain}!`);
        }

        const toClear = new Set<string>();
        const spawns: Array<{ r: number; c: number; type: GemType; special: SpecialType }> = [];

        groups.forEach((g) => {
          g.cells.forEach(([r, c]) => toClear.add(`${r},${c}`));
          if (g.cells.length >= 5) {
            const [r, c] = g.cells[Math.floor(g.cells.length / 2)];
            spawns.push({ r, c, type: current[r][c].type, special: 'star' });
          } else if (g.cells.length === 4) {
            const [r, c] = g.cells[1];
            spawns.push({ r, c, type: current[r][c].type, special: g.dir === 'h' ? 'row' : 'col' });
          }
        });

        // Trigger row/col specials included in clear set
        const queue = Array.from(toClear);
        while (queue.length > 0) {
          const key = queue.shift()!;
          const [r, c] = key.split(',').map(Number);
          const sp = current[r][c].special;
          if (sp === 'row') {
            for (let cc = 0; cc < SIZE; cc++) {
              const nk = `${r},${cc}`;
              if (!toClear.has(nk)) {
                toClear.add(nk);
                queue.push(nk);
              }
            }
          } else if (sp === 'col') {
            for (let rr = 0; rr < SIZE; rr++) {
              const nk = `${rr},${c}`;
              if (!toClear.has(nk)) {
                toClear.add(nk);
                queue.push(nk);
              }
            }
          }
        }

        toClear.forEach((key) => {
          const [r, c] = key.split(',').map(Number);
          const t = current[r][c].type;
          nextColl[t] = (nextColl[t] || 0) + 1;
        });

        totalScore += toClear.size * 35 * chain;
        setScore(totalScore);
        setCollected({ ...nextColl });

        // Gravity collapse
        const spawnMap = new Map(spawns.map((s) => [`${s.r},${s.c}`, s]));
        for (let c = 0; c < SIZE; c++) {
          const kept: Cell[] = [];
          for (let r = SIZE - 1; r >= 0; r--) {
            const key = `${r},${c}`;
            if (!toClear.has(key)) {
              kept.push(current[r][c]);
            } else if (spawnMap.has(key)) {
              const sp = spawnMap.get(key)!;
              kept.push({ id: uidCounter++, type: sp.type, special: sp.special });
            }
          }
          while (kept.length < SIZE) {
            kept.push({ id: uidCounter++, type: randomGem(), special: 'none' });
          }
          for (let r = SIZE - 1; r >= 0; r--) {
            current[r][c] = kept[SIZE - 1 - r];
          }
        }

        setBoard(current.map((row) => row.map((c) => ({ ...c }))));
        await new Promise((res) => window.setTimeout(res, 210));
        if (chain > 12) break;
      }

      window.setTimeout(() => setComboText(''), 550);
      setBusy(false);
      checkOutcome(totalScore, nextColl, nextMoves);
    },
    [lang, checkOutcome]
  );

  const trySwap = useCallback(
    async (r1: number, c1: number, r2: number, c2: number) => {
      if (busy || status !== 'playing') return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
      setBusy(true);
      setSelected(null);

      const copy = board.map((row) => row.map((c) => ({ ...c })));
      const a = copy[r1][c1];
      const b = copy[r2][c2];

      // Starburst gem clears all gems of the swapped color!
      if (a.special === 'star' || b.special === 'star') {
        const targetType = a.special === 'star' ? b.type : a.type;
        const nextMoves = movesLeft - 1;
        setMovesLeft(nextMoves);
        playSound('success');
        setComboText(lang === 'ar' ? 'انفجار النجوم!' : 'STARBURST!');
        const nextColl = { ...collected };
        let cleared = 0;
        for (let r = 0; r < SIZE; r++) {
          for (let c = 0; c < SIZE; c++) {
            if (copy[r][c].type === targetType || (r === r1 && c === c1) || (r === r2 && c === c2)) {
              nextColl[copy[r][c].type] = (nextColl[copy[r][c].type] || 0) + 1;
              copy[r][c] = { id: uidCounter++, type: randomGem(), special: 'none' };
              cleared++;
            }
          }
        }
        const nextScore = score + cleared * 65;
        setBoard(copy);
        setScore(nextScore);
        setCollected(nextColl);
        await new Promise((res) => window.setTimeout(res, 220));
        await resolveBoard(copy, nextScore, nextColl, nextMoves);
        return;
      }

      // Normal swap
      copy[r1][c1] = b;
      copy[r2][c2] = a;
      const matches = findMatches(copy);
      if (matches.length === 0) {
        playSound('error');
        setBusy(false);
        return;
      }
      const nextMoves = movesLeft - 1;
      setMovesLeft(nextMoves);
      setBoard(copy);
      await new Promise((res) => window.setTimeout(res, 110));
      await resolveBoard(copy, score, collected, nextMoves);
    },
    [busy, status, board, movesLeft, collected, score, lang, resolveBoard]
  );

  const handleCellClick = (r: number, c: number) => {
    if (busy || status !== 'playing') return;
    if (!selected) {
      playSound('click');
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      trySwap(sr, sc, r, c);
    } else {
      playSound('click');
      setSelected([r, c]);
    }
  };

  const handlePointerDown = (r: number, c: number) => {
    dragStartRef.current = [r, c];
  };

  const handlePointerEnter = (r: number, c: number) => {
    if (!dragStartRef.current || busy || status !== 'playing') return;
    const [sr, sc] = dragStartRef.current;
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      dragStartRef.current = null;
      trySwap(sr, sc, r, c);
    }
  };

  useEffect(() => {
    const clearDrag = () => {
      dragStartRef.current = null;
    };
    window.addEventListener('pointerup', clearDrag);
    return () => window.removeEventListener('pointerup', clearDrag);
  }, []);

  const handleShuffle = () => {
    if (busy || status !== 'playing') return;
    playSound('chime');
    setBoard(createInitialBoard());
    setSelected(null);
  };

  const totalStars = useMemo(
    () => Object.values(progress.stars).reduce((a, b) => a + b, 0),
    [progress.stars]
  );

  const g1 = collected[level.targetGem] || 0;
  const g2 = level.secondGem !== undefined ? collected[level.secondGem] || 0 : 0;

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#19162d] via-[#2b1f3b] to-[#141226] text-[#f8f3e6] flex flex-col relative overflow-x-hidden"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <header className="relative z-20 border-b border-[#fcca66]/20 bg-black/25 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playSound('click');
                navigate('/');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold"
            >
              <Icon name={lang === 'ar' ? 'arrow_forward' : 'arrow_back'} size={16} />
              <span className="hidden sm:inline">{lang === 'ar' ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#f472b6] to-[#db2777] text-white flex items-center justify-center shadow-lg">
                <Icon name="auto_awesome" size={20} />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold leading-tight text-[#fcca66]">
                  {lang === 'ar' ? 'دروب القافلة' : 'Caravan Match'}
                </h1>
                <p className="text-[11px] text-white/70">
                  {lang === 'ar'
                    ? `${Object.keys(progress.stars).length}/${CARAVAN_LEVELS.length} مرحلة · ${totalStars} نجمة`
                    : `${Object.keys(progress.stars).length}/${CARAVAN_LEVELS.length} levels · ${totalStars} stars`}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playSound('click');
                setShowLevels(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fcca66]/20 hover:bg-[#fcca66]/30 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold"
            >
              <Icon name="layers" size={15} />
              <span>{lang === 'ar' ? `المراحل (${CARAVAN_LEVELS.length})` : `Levels (${CARAVAN_LEVELS.length})`}</span>
            </button>
            <button
              onClick={toggleSound}
              aria-label="Toggle sound"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button
              onClick={toggleLang}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold"
            >
              {lang === 'ar' ? 'EN' : 'AR'}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-5 flex flex-col items-center gap-4">
        {/* Goal Header */}
        <div className="w-full rounded-2xl bg-black/35 border border-[#fcca66]/25 backdrop-blur-md p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[#f472b6]">
              {lang === 'ar' ? `المرحلة ${level.id}` : `Level ${level.id}`}
            </div>
            <h2 className="text-lg font-extrabold text-white">
              {lang === 'ar' ? level.titleAr : level.titleEn}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Goal 1 */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${
                g1 >= level.targetCount
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-white/10 border-white/15'
              }`}
            >
              <div className="w-7 h-7">
                <GemSvg type={level.targetGem} special="none" />
              </div>
              <span className="text-sm font-extrabold">
                {Math.min(g1, level.targetCount)}/{level.targetCount}
              </span>
            </div>

            {/* Goal 2 */}
            {level.secondGem !== undefined && (
              <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${
                  g2 >= (level.secondCount || 0)
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-white/10 border-white/15'
                }`}
              >
                <div className="w-7 h-7">
                  <GemSvg type={level.secondGem} special="none" />
                </div>
                <span className="text-sm font-extrabold">
                  {Math.min(g2, level.secondCount || 0)}/{level.secondCount}
                </span>
              </div>
            )}

            <div className="px-3 py-1.5 rounded-xl bg-[#fcca66]/20 border border-[#fcca66]/40 text-center">
              <div className="text-[10px] text-[#fcca66]/80">{lang === 'ar' ? 'الحركات' : 'Moves'}</div>
              <div className={`text-base font-extrabold ${movesLeft <= 4 ? 'text-rose-400 animate-pulse' : 'text-[#fcca66]'}`}>
                {movesLeft}
              </div>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-white/10 text-center">
              <div className="text-[10px] text-white/60">{lang === 'ar' ? 'النقاط' : 'Score'}</div>
              <div className="text-base font-extrabold text-white">{score}</div>
            </div>
          </div>
        </div>

        {/* Combo toast */}
        <div className="h-6 flex items-center justify-center">
          {comboText && (
            <span className="px-4 py-0.5 rounded-full bg-gradient-to-r from-[#fcca66] to-[#f472b6] text-[#1c1026] text-xs font-extrabold tracking-wide animate-bounce shadow-lg">
              {comboText}
            </span>
          )}
        </div>

        {/* 8×8 Board */}
        <div className="w-full max-w-[496px] aspect-square p-2 sm:p-3 rounded-3xl bg-black/45 border-2 border-[#fcca66]/45 shadow-2xl backdrop-blur-sm touch-none">
          <div className="w-full h-full grid grid-cols-8 grid-rows-8 gap-1">
            {board.map((row, r) =>
              row.map((cell, c) => {
                const isSel = selected?.[0] === r && selected?.[1] === c;
                const gm = GEM_META[cell.type];
                return (
                  <button
                    key={cell.id}
                    onClick={() => handleCellClick(r, c)}
                    onPointerDown={() => handlePointerDown(r, c)}
                    onPointerEnter={() => handlePointerEnter(r, c)}
                    aria-label={lang === 'ar' ? gm.nameAr : gm.nameEn}
                    className={`relative rounded-xl p-1 flex items-center justify-center transition-all duration-150 select-none ${
                      isSel
                        ? 'scale-110 ring-2 ring-[#fcca66] bg-[#fcca66]/25 z-10 shadow-lg'
                        : 'bg-white/5 hover:bg-white/15 active:scale-95'
                    }`}
                  >
                    <GemSvg type={cell.type} special={cell.special} />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 flex-wrap justify-center">
          <button
            onClick={handleShuffle}
            disabled={busy || status !== 'playing'}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 border border-white/15 text-sm font-bold"
          >
            <Icon name="shuffle" size={16} />
            <span>{lang === 'ar' ? 'خلط اللوح' : 'Shuffle'}</span>
          </button>
          <button
            onClick={() => startLevel(levelIdx)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold"
          >
            <Icon name="restart_alt" size={16} />
            <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
          </button>
        </div>

        <p className="text-center text-xs text-white/65 max-w-md">
          {lang === 'ar'
            ? 'طابق 3 جواهر أو أكثر! 4 تصنع شعاعاً أفقياً أو عمودياً، و5 تصنع نجمة القافلة المضيئة.'
            : 'Match 3+ treasures! 4 creates a Row/Column Blast, and 5 creates a Starburst gem.'}
        </p>

        {/* Win / Lose Modal */}
        {status !== 'playing' && (
          <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#2d1f44] to-[#171226] border-2 border-[#fcca66]/60 p-6 text-center shadow-2xl">
              <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-xl mb-3 ${
                status === 'won' ? 'bg-[#fcca66] text-[#1c1026] animate-bounce' : 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
              }`}>
                <Icon name={status === 'won' ? 'emoji_events' : 'refresh'} size={34} />
              </div>
              <h3 className="text-2xl font-extrabold text-[#fcca66]">
                {status === 'won'
                  ? lang === 'ar' ? 'وصلت القافلة بالكنز!' : 'Caravan Complete!'
                  : lang === 'ar' ? 'نفدت الحركات' : 'Out of Moves'}
              </h3>
              <p className="text-sm text-white/75 mt-1">
                {lang === 'ar' ? `النتيجة النهائية: ${score}` : `Final score: ${score}`}
              </p>

              {status === 'won' && (
                <>
                  <div className="flex justify-center gap-2 my-4">
                    {[1, 2, 3].map((s) => (
                      <Icon
                        key={s}
                        name="star"
                        size={34}
                        filled={s <= earnedStars}
                        className={s <= earnedStars ? 'text-[#fbbf24]' : 'text-white/20'}
                      />
                    ))}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f472b6]/20 text-[#f472b6] text-sm font-bold mb-5">
                    <Icon name="auto_awesome" size={16} />
                    <span>+{level.xp} XP</span>
                  </div>
                </>
              )}

              <div className="flex items-center justify-center gap-3 mt-4">
                <button
                  onClick={() => startLevel(levelIdx)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm"
                >
                  {lang === 'ar' ? 'إعادة' : 'Retry'}
                </button>
                {status === 'won' && levelIdx < CARAVAN_LEVELS.length - 1 && (
                  <button
                    onClick={() => startLevel(levelIdx + 1)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#1c1026] font-extrabold text-sm shadow-lg"
                  >
                    {lang === 'ar' ? 'المرحلة التالية' : 'Next Level'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Level Selector Modal */}
      {showLevels && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-3xl bg-[#201633] border border-[#fcca66]/40 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#fcca66]">
                {lang === 'ar' ? `مراحل دروب القافلة (${CARAVAN_LEVELS.length})` : `Caravan Match Levels (${CARAVAN_LEVELS.length})`}
              </h2>
              <button onClick={() => setShowLevels(false)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {CARAVAN_LEVELS.map((lvl, idx) => {
                const st = progress.stars[lvl.id] || 0;
                const active = idx === levelIdx;
                return (
                  <button
                    key={lvl.id}
                    onClick={() => {
                      playSound('click');
                      startLevel(idx);
                    }}
                    className={`p-3 rounded-2xl border text-center transition-all hover:scale-105 ${
                      active
                        ? 'bg-[#fcca66]/25 border-[#fcca66] text-[#fcca66]'
                        : st > 0
                        ? 'bg-[#f472b6]/15 border-[#f472b6]/40 text-white'
                        : 'bg-white/5 border-white/15 text-white/85'
                    }`}
                  >
                    <div className="text-lg font-extrabold">{lvl.id}</div>
                    <div className="text-[10px] opacity-70 truncate mt-0.5">
                      {lang === 'ar' ? lvl.titleAr : lvl.titleEn}
                    </div>
                    <div className="flex justify-center gap-0.5 mt-1.5">
                      {[1, 2, 3].map((s) => (
                        <Icon
                          key={s}
                          name="star"
                          size={12}
                          filled={s <= st}
                          className={s <= st ? 'text-[#fbbf24]' : 'text-white/20'}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
