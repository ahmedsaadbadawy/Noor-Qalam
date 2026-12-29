import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';

// Direction bitmask: N=1, E=2, S=4, W=8
const N = 1;
const E = 2;
const S = 4;
const W = 8;

const DIRS: Array<{ bit: number; opp: number; dr: number; dc: number }> = [
  { bit: N, opp: S, dr: -1, dc: 0 },
  { bit: E, opp: W, dr: 0, dc: 1 },
  { bit: S, opp: N, dr: 1, dc: 0 },
  { bit: W, opp: E, dr: 0, dc: -1 },
];

function rotateMask(mask: number, steps: number): number {
  let m = mask;
  const s = ((steps % 4) + 4) % 4;
  for (let i = 0; i < s; i++) {
    let next = 0;
    if (m & N) next |= E;
    if (m & E) next |= S;
    if (m & S) next |= W;
    if (m & W) next |= N;
    m = next;
  }
  return m;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface TileState {
  id: number;
  r: number;
  c: number;
  baseMask: number;
  solvedTurns: number;
  turns: number; // current rotation index (can grow smoothly for CSS transition)
  locked: boolean;
  isSource: boolean;
}

interface LevelMeta {
  id: number;
  size: number;
  titleAr: string;
  titleEn: string;
  theme: {
    nameAr: string;
    nameEn: string;
    bg: string;
    tile: string;
    dryPipe: string;
    wetPipe: string;
    wetGlow: string;
    accent: string;
  };
  parMoves: number;
  xp: number;
  extraLoops: number;
}

const THEMES = [
  {
    nameAr: 'زليج فاس',
    nameEn: 'Fez Zellige',
    bg: 'from-[#07262d] via-[#0c3a42] to-[#082228]',
    tile: '#103c45',
    dryPipe: '#385b63',
    wetPipe: '#fcca66',
    wetGlow: '#f59e0b',
    accent: '#2dd4bf',
  },
  {
    nameAr: 'قصر الحمراء',
    nameEn: 'Alhambra Court',
    bg: 'from-[#23192d] via-[#341f35] to-[#1a1220]',
    tile: '#2e1f32',
    dryPipe: '#5c4660',
    wetPipe: '#fbbf24',
    wetGlow: '#f97316',
    accent: '#f472b6',
  },
  {
    nameAr: 'رخام قرطبة',
    nameEn: 'Cordoba Marble',
    bg: 'from-[#10261d] via-[#173c2e] to-[#0b1b14]',
    tile: '#15392a',
    dryPipe: '#3e6253',
    wetPipe: '#6ee7b7',
    wetGlow: '#10b981',
    accent: '#fbbf24',
  },
  {
    nameAr: 'خزف إزنيق',
    nameEn: 'Iznik Ceramic',
    bg: 'from-[#0d1f3c] via-[#12305c] to-[#09172d]',
    tile: '#112a4f',
    dryPipe: '#3a5782',
    wetPipe: '#7dd3fc',
    wetGlow: '#38bdf8',
    accent: '#fcca66',
  },
];

const LEVEL_NAMES: Array<[string, string]> = [
  ['فناء البداية', 'First Courtyard'],
  ['نافورة النرجس', 'Narcissus Fountain'],
  ['رواق الياسمين', 'Jasmine Arcade'],
  ['قنطرة الماء', 'Water Arch'],
  ['مقصورة الزمرّد', 'Emerald Alcove'],
  ['حوض النور', 'Pool of Light'],
  ['نجمة الصباح', 'Morning Star'],
  ['بوابة الفسيفساء', 'Mosaic Gate'],
  ['قبة المرايا', 'Mirror Dome'],
  ['شلال الرخام', 'Marble Cascade'],
  ['مفترق القناطر', 'Crossed Arches'],
  ['حديقة الرمان', 'Pomegranate Garden'],
  ['بركة اللازورد', 'Lapis Basin'],
  ['ساحة النحاس', 'Brass Plaza'],
  ['زخرفة الشفق', 'Dusk Tessellation'],
  ['متاهة الزليج', 'Zellige Labyrinth'],
  ['ديوان السلاطين', 'Grand Diwan'],
  ['فناء النجوم', 'Starlight Court'],
  ['قاعة السرو', 'Cypress Hall'],
  ['ساقية الأندلس', 'Andalusian Channel'],
  ['مرآة الفجر', 'Dawn Reflection'],
  ['عرش السيراميك', 'Ceramic Sanctuary'],
  ['جوهرة إزنيق', 'Iznik Jewel'],
  ['تاج الفسيفساء', 'Crown Mosaic'],
];

const MOSAIC_LEVELS: LevelMeta[] = LEVEL_NAMES.map(([titleAr, titleEn], i) => {
  const id = i + 1;
  const size = id <= 8 ? 4 : id <= 16 ? 5 : 6;
  const theme = THEMES[Math.floor(i / 6) % THEMES.length];
  const extraLoops = id <= 6 ? 0 : id <= 14 ? 1 : id <= 20 ? 2 : 3;
  const parMoves = Math.round(size * size * (size === 4 ? 1.55 : size === 5 ? 1.7 : 1.85));
  const xp = 60 + id * 15;
  return { id, size, titleAr, titleEn, theme, parMoves, xp, extraLoops };
});

function buildLevelTiles(level: LevelMeta): { tiles: TileState[]; sourceIdx: number } {
  const { size, id, extraLoops } = level;
  const rng = createRng(id * 9733 + size * 313 + 71);
  const total = size * size;
  const masks = new Array<number>(total).fill(0);
  const visited = new Array<boolean>(total).fill(false);

  const sr = Math.floor(size / 2);
  const sc = Math.floor(size / 2);
  const sourceIdx = sr * size + sc;

  // Randomized DFS spanning tree so every single tile is reachable from source
  const stack: number[] = [sourceIdx];
  visited[sourceIdx] = true;

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const r = Math.floor(cur / size);
    const c = cur % size;
    const candidates = DIRS.filter((d) => {
      const nr = r + d.dr;
      const nc = c + d.dc;
      return nr >= 0 && nr < size && nc >= 0 && nc < size && !visited[nr * size + nc];
    });
    if (candidates.length === 0) {
      stack.pop();
      continue;
    }
    const pick = candidates[Math.floor(rng() * candidates.length)];
    const nxt = (r + pick.dr) * size + (c + pick.dc);
    masks[cur] |= pick.bit;
    masks[nxt] |= pick.opp;
    visited[nxt] = true;
    stack.push(nxt);
  }

  // Optional extra loops for richer higher-tier geometry
  for (let l = 0; l < extraLoops; l++) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const r = Math.floor(rng() * size);
      const c = Math.floor(rng() * size);
      const d = DIRS[Math.floor(rng() * DIRS.length)];
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const a = r * size + c;
      const b = nr * size + nc;
      if ((masks[a] & d.bit) === 0 && masks[a] !== 15 && masks[b] !== 15) {
        masks[a] |= d.bit;
        masks[b] |= d.opp;
        break;
      }
    }
  }

  // Scramble tiles deterministically, ensuring not already solved
  const tiles: TileState[] = masks.map((baseMask, idx) => {
    const r = Math.floor(idx / size);
    const c = idx % size;
    const isSource = idx === sourceIdx;
    // Skip cross tiles (15) which look identical under rotation
    const isSymCross = baseMask === 15;
    let initialTurns = 0;
    if (!isSymCross) {
      // Straight tiles (5 or 10) only have 2 orientations
      const isStraight = baseMask === (N | S) || baseMask === (E | W);
      if (isSource && id <= 4) {
        initialTurns = 0; // keep source friendly on early levels
      } else if (isStraight) {
        initialTurns = rng() < 0.7 ? 1 : 0;
      } else {
        const roll = Math.floor(rng() * 4);
        initialTurns = roll === 0 && rng() < 0.65 ? 1 + Math.floor(rng() * 3) : roll;
      }
    }
    return {
      id: idx,
      r,
      c,
      baseMask,
      solvedTurns: 0,
      turns: initialTurns,
      locked: false,
      isSource,
    };
  });

  // Guarantee at least half the non-cross tiles start rotated
  const rotatable = tiles.filter((t) => t.baseMask !== 15 && !(t.isSource && id <= 4));
  const rotatedCount = rotatable.filter((t) => rotateMask(t.baseMask, t.turns) !== t.baseMask).length;
  if (rotatedCount < Math.max(3, Math.floor(rotatable.length * 0.45))) {
    for (let i = 0; i < rotatable.length; i += 2) {
      rotatable[i].turns = (rotatable[i].turns + 1) % 4;
    }
  }

  return { tiles, sourceIdx };
}

function computeConnected(tiles: TileState[], size: number, sourceIdx: number): Set<number> {
  const connected = new Set<number>();
  if (tiles.length === 0) return connected;
  const queue: number[] = [sourceIdx];
  connected.add(sourceIdx);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const tile = tiles[cur];
    const curMask = rotateMask(tile.baseMask, tile.turns);
    for (const d of DIRS) {
      if ((curMask & d.bit) === 0) continue;
      const nr = tile.r + d.dr;
      const nc = tile.c + d.dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
      const nxtIdx = nr * size + nc;
      if (connected.has(nxtIdx)) continue;
      const nxtMask = rotateMask(tiles[nxtIdx].baseMask, tiles[nxtIdx].turns);
      if (nxtMask & d.opp) {
        connected.add(nxtIdx);
        queue.push(nxtIdx);
      }
    }
  }
  return connected;
}

const STORAGE_KEY = 'noor_mosaic_progress_v1';

interface MosaicProgress {
  stars: Record<number, number>;
  bestMoves: Record<number, number>;
}

function loadProgress(): MosaicProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MosaicProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestMoves: {} };
}

export const MosaicTiles: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const [progress, setProgress] = useState<MosaicProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const level = MOSAIC_LEVELS[levelIdx];

  const [tiles, setTiles] = useState<TileState[]>(() => buildLevelTiles(MOSAIC_LEVELS[0]).tiles);
  const [sourceIdx, setSourceIdx] = useState<number>(() => buildLevelTiles(MOSAIC_LEVELS[0]).sourceIdx);
  const [moves, setMoves] = useState<number>(0);
  const [history, setHistory] = useState<number[]>([]);
  const [won, setWon] = useState<boolean>(false);
  const [earnedStars, setEarnedStars] = useState<number>(0);
  const [hintsUsed, setHintsUsed] = useState<number>(0);
  const [showLevels, setShowLevels] = useState<boolean>(false);
  const [confetti, setConfetti] = useState<Array<{ id: number; left: number; color: string; delay: number }>>([]);
  const [elapsed, setElapsed] = useState<number>(0);

  const initLevel = useCallback((idx: number) => {
    const lvl = MOSAIC_LEVELS[idx];
    const built = buildLevelTiles(lvl);
    setLevelIdx(idx);
    setTiles(built.tiles);
    setSourceIdx(built.sourceIdx);
    setMoves(0);
    setHistory([]);
    setWon(false);
    setEarnedStars(0);
    setHintsUsed(0);
    setConfetti([]);
    setElapsed(0);
    setShowLevels(false);
  }, []);

  useEffect(() => {
    if (won) return;
    const t = window.setInterval(() => setElapsed((prev) => prev + 1), 1000);
    return () => window.clearInterval(t);
  }, [won, levelIdx]);

  const connected = useMemo(
    () => computeConnected(tiles, level.size, sourceIdx),
    [tiles, level.size, sourceIdx]
  );

  const totalStars = useMemo(
    () => Object.values(progress.stars).reduce((acc, s) => acc + s, 0),
    [progress.stars]
  );
  const clearedCount = Object.keys(progress.stars).length;

  const triggerWin = useCallback(
    (finalMoves: number) => {
      setWon(true);
      const stars =
        finalMoves <= level.parMoves && hintsUsed === 0
          ? 3
          : finalMoves <= Math.round(level.parMoves * 1.45)
          ? 2
          : 1;
      setEarnedStars(stars);
      playSound('success');
      setConfetti(
        Array.from({ length: 28 }, (_, i) => ({
          id: i,
          left: Math.random() * 100,
          color: ['#fcca66', '#2dd4bf', '#fbbf24', '#34d399', '#f472b6'][i % 5],
          delay: Math.random() * 0.45,
        }))
      );

      setProgress((prev) => {
        const prevStars = prev.stars[level.id] || 0;
        const prevBest = prev.bestMoves[level.id];
        const next: MosaicProgress = {
          stars: { ...prev.stars, [level.id]: Math.max(prevStars, stars) },
          bestMoves: {
            ...prev.bestMoves,
            [level.id]: prevBest ? Math.min(prevBest, finalMoves) : finalMoves,
          },
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      addXp(level.xp);
      triggerFact();
    },
    [level, hintsUsed, addXp, triggerFact]
  );

  const handleRotate = useCallback(
    (idx: number) => {
      if (won) return;
      const target = tiles[idx];
      if (!target || target.locked || target.baseMask === 15) return;

      playSound('click');
      const nextTiles = tiles.map((t, i) =>
        i === idx ? { ...t, turns: t.turns + 1 } : t
      );
      const nextMoves = moves + 1;
      setTiles(nextTiles);
      setMoves(nextMoves);
      setHistory((prev) => [...prev.slice(-40), idx]);

      const nextConn = computeConnected(nextTiles, level.size, sourceIdx);
      if (nextConn.size > connected.size) {
        playSound('chime');
      }
      if (nextConn.size === nextTiles.length) {
        window.setTimeout(() => triggerWin(nextMoves), 220);
      }
    },
    [won, tiles, moves, level.size, sourceIdx, connected.size, triggerWin]
  );

  const handleUndo = useCallback(() => {
    if (won || history.length === 0) return;
    const lastIdx = history[history.length - 1];
    playSound('click');
    setTiles((prev) =>
      prev.map((t, i) => (i === lastIdx ? { ...t, turns: t.turns - 1 } : t))
    );
    setHistory((prev) => prev.slice(0, -1));
    setMoves((prev) => Math.max(0, prev - 1));
  }, [won, history]);

  const handleHint = useCallback(() => {
    if (won) return;
    const wrong = tiles.filter(
      (t) =>
        !t.locked &&
        t.baseMask !== 15 &&
        rotateMask(t.baseMask, t.turns) !== t.baseMask
    );
    if (wrong.length === 0) return;
    const pick = wrong[0];
    playSound('chime');
    const currentMod = ((pick.turns % 4) + 4) % 4;
    const delta = (4 - currentMod) % 4;
    const nextTiles = tiles.map((t) =>
      t.id === pick.id ? { ...t, turns: t.turns + delta, locked: true } : t
    );
    setTiles(nextTiles);
    setHintsUsed((h) => h + 1);
    const nextConn = computeConnected(nextTiles, level.size, sourceIdx);
    if (nextConn.size === nextTiles.length) {
      window.setTimeout(() => triggerWin(moves), 260);
    }
  }, [won, tiles, level.size, sourceIdx, moves, triggerWin]);

  const pct = Math.round((connected.size / tiles.length) * 100);
  const mins = Math.floor(elapsed / 60);
  const secs = String(elapsed % 60).padStart(2, '0');

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${level.theme.bg} text-[#f8f3e6] flex flex-col relative overflow-x-hidden`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Subtle geometric background stars */}
      <div className="pointer-events-none fixed inset-0 opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="zellige-bg" width="64" height="64" patternUnits="userSpaceOnUse">
              <path
                d="M32 0 L42 22 L64 32 L42 42 L32 64 L22 42 L0 32 L22 22 Z"
                fill="none"
                stroke="#fcca66"
                strokeWidth="1"
              />
              <circle cx="32" cy="32" r="6" fill="none" stroke="#2dd4bf" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#zellige-bg)" />
        </svg>
      </div>

      {/* Confetti overlay */}
      {confetti.length > 0 && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {confetti.map((c) => (
            <span
              key={c.id}
              className="absolute top-0 w-2.5 h-4 rounded-sm animate-bounce"
              style={{
                left: `${c.left}%`,
                backgroundColor: c.color,
                animationDuration: `${0.9 + c.delay}s`,
                animationDelay: `${c.delay}s`,
                transform: `translateY(${Math.min(80, c.id * 4)}vh) rotate(${c.id * 29}deg)`,
                opacity: 0.9,
              }}
            />
          ))}
        </div>
      )}

      {/* Header */}
      <header className="relative z-30 border-b border-[#fcca66]/20 bg-black/25 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playSound('click');
                navigate('/');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold transition-all active:scale-95"
            >
              <Icon name={lang === 'ar' ? 'arrow_forward' : 'arrow_back'} size={16} />
              <span className="hidden sm:inline">{lang === 'ar' ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#fcca66] to-[#d97706] text-[#1c1404] flex items-center justify-center shadow-lg">
                <Icon name="grid_view" size={20} />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold leading-tight text-[#fcca66]">
                  {lang === 'ar' ? 'فسيفساء الزليج' : 'Zellige Mosaic'}
                </h1>
                <p className="text-[11px] text-[#f8f3e6]/70">
                  {lang === 'ar' ? `${clearedCount}/${MOSAIC_LEVELS.length} مرحلة · ${totalStars} نجمة` : `${clearedCount}/${MOSAIC_LEVELS.length} levels · ${totalStars} stars`}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => {
                playSound('click');
                setShowLevels(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fcca66]/20 hover:bg-[#fcca66]/30 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold transition-all active:scale-95"
            >
              <Icon name="layers" size={15} />
              <span>{lang === 'ar' ? `المراحل (${MOSAIC_LEVELS.length})` : `Levels (${MOSAIC_LEVELS.length})`}</span>
            </button>
            <button
              onClick={toggleSound}
              aria-label="Toggle sound"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 transition-all active:scale-95"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button
              onClick={toggleLang}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold transition-all active:scale-95"
            >
              {lang === 'ar' ? 'EN' : 'AR'}
            </button>
          </div>

          <MobileMenuDropdown
            ariaLabel={lang === 'ar' ? 'قائمة الخيارات' : 'Options Menu'}
            buttonClassName="bg-white/10 hover:bg-white/20 border-[#fcca66]/35 text-[#fcca66]"
            panelClassName="bg-[#112432]/95 border-[#fcca66]/45 text-white"
          >
            {(close) => (
              <div className="space-y-2">
                <button
                  onClick={() => {
                    playSound('click');
                    setShowLevels(true);
                    close();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#fcca66]/20 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold cursor-pointer"
                >
                  <Icon name="layers" size={16} />
                  <span>{lang === 'ar' ? `المراحل (${MOSAIC_LEVELS.length})` : `Levels (${MOSAIC_LEVELS.length})`}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      toggleSound();
                      playSound('click');
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
                    <span>{soundEnabled ? (lang === 'ar' ? 'الصوت' : 'Sound') : (lang === 'ar' ? 'مكتوم' : 'Muted')}</span>
                  </button>
                  <button
                    onClick={() => {
                      toggleLang();
                      close();
                    }}
                    className="flex items-center justify-center px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    {lang === 'ar' ? 'EN' : 'AR'}
                  </button>
                </div>
              </div>
            )}
          </MobileMenuDropdown>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col items-center gap-5">
        {/* Level banner & stats */}
        <div className="w-full rounded-2xl bg-black/30 border border-[#fcca66]/25 backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#2dd4bf] font-bold">
              <span>{lang === 'ar' ? `المرحلة ${level.id}` : `Level ${level.id}`}</span>
              <span>·</span>
              <span>{lang === 'ar' ? level.theme.nameAr : level.theme.nameEn}</span>
              <span>·</span>
              <span>{level.size}×{level.size}</span>
            </div>
            <h2 className="text-xl font-extrabold text-[#f8f3e6] mt-0.5">
              {lang === 'ar' ? level.titleAr : level.titleEn}
            </h2>
          </div>

          <div className="flex items-center gap-3 text-center">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
              <div className="text-[10px] uppercase tracking-wider text-white/60">
                {lang === 'ar' ? 'الحركات' : 'Moves'}
              </div>
              <div className="text-base font-extrabold text-[#fcca66]">
                {moves} <span className="text-xs text-white/50">/ {level.parMoves}</span>
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
              <div className="text-[10px] uppercase tracking-wider text-white/60">
                {lang === 'ar' ? 'الإنارة' : 'Flow'}
              </div>
              <div className="text-base font-extrabold text-[#2dd4bf]">{pct}%</div>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10">
              <div className="text-[10px] uppercase tracking-wider text-white/60">
                {lang === 'ar' ? 'الوقت' : 'Time'}
              </div>
              <div className="text-base font-extrabold text-white">
                {mins}:{secs}
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-black/40 border border-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2dd4bf] via-[#fbbf24] to-[#f59e0b] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Board */}
        <div className="w-full max-w-[490px] aspect-square p-3 sm:p-4 rounded-3xl bg-[#071f24]/92 border-2 border-[#fcca66]/40 shadow-2xl">
          <div
            dir="ltr"
            className="w-full h-full grid gap-1.5 sm:gap-2"
            style={{
              gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${level.size}, minmax(0, 1fr))`,
            }}
          >
            {tiles.map((tile) => {
              const isLit = connected.has(tile.id);
              const pipeColor = isLit ? level.theme.wetPipe : level.theme.dryPipe;
              const isCross = tile.baseMask === 15;
              const deg = tile.turns * 90;

              return (
                <button
                  key={tile.id}
                  onClick={() => handleRotate(tile.id)}
                  disabled={won || tile.locked || isCross}
                  aria-label={`Tile ${tile.r + 1}-${tile.c + 1}`}
                  className={`relative rounded-xl border overflow-hidden transition-[transform,border-color,box-shadow] duration-150 select-none ${
                    isLit
                      ? 'border-[#fcca66]/70 shadow-[0_0_18px_rgba(252,202,102,0.28)]'
                      : 'border-white/10 hover:border-[#fcca66]/40'
                  } ${tile.locked ? 'ring-2 ring-[#2dd4bf]/70' : ''} ${
                    !won && !tile.locked && !isCross ? 'cursor-pointer active:scale-95' : 'cursor-default'
                  }`}
                  style={{ backgroundColor: level.theme.tile }}
                >
                  {/* Subtle ceramic inner frame */}
                  <div className="absolute inset-1 rounded-lg border border-white/5 pointer-events-none" />

                  <svg
                    viewBox="0 0 100 100"
                    className="w-full h-full transition-transform duration-300 ease-out"
                    style={{
                      transform: `rotate(${deg}deg)`,
                      filter: isLit ? `drop-shadow(0 0 6px ${level.theme.wetGlow})` : undefined,
                    }}
                  >
                    {/* Pipe arms from center */}
                    {Boolean(tile.baseMask & N) && (
                      <rect x="38" y="0" width="24" height="56" rx="4" fill={pipeColor} />
                    )}
                    {Boolean(tile.baseMask & E) && (
                      <rect x="44" y="38" width="56" height="24" rx="4" fill={pipeColor} />
                    )}
                    {Boolean(tile.baseMask & S) && (
                      <rect x="38" y="44" width="24" height="56" rx="4" fill={pipeColor} />
                    )}
                    {Boolean(tile.baseMask & W) && (
                      <rect x="0" y="38" width="56" height="24" rx="4" fill={pipeColor} />
                    )}

                    {/* Inner bright flow core when lit */}
                    {isLit && (
                      <>
                        {Boolean(tile.baseMask & N) && (
                          <rect x="46" y="0" width="8" height="52" fill="#fffbeb" opacity="0.7" />
                        )}
                        {Boolean(tile.baseMask & E) && (
                          <rect x="48" y="46" width="52" height="8" fill="#fffbeb" opacity="0.7" />
                        )}
                        {Boolean(tile.baseMask & S) && (
                          <rect x="46" y="48" width="8" height="52" fill="#fffbeb" opacity="0.7" />
                        )}
                        {Boolean(tile.baseMask & W) && (
                          <rect x="0" y="46" width="52" height="8" fill="#fffbeb" opacity="0.7" />
                        )}
                      </>
                    )}

                    {/* Center ornament */}
                    {tile.isSource ? (
                      <g>
                        <circle cx="50" cy="50" r="26" fill="#f59e0b" stroke="#fffbeb" strokeWidth="4" />
                        <path
                          d="M50 30 L56 44 L70 50 L56 56 L50 70 L44 56 L30 50 L44 44 Z"
                          fill="#fffbeb"
                        />
                      </g>
                    ) : (
                      <circle
                        cx="50"
                        cy="50"
                        r={tile.baseMask === N || tile.baseMask === E || tile.baseMask === S || tile.baseMask === W ? 16 : 14}
                        fill={isLit ? '#fef3c7' : '#23474f'}
                        stroke={pipeColor}
                        strokeWidth="4"
                      />
                    )}
                  </svg>

                  {/* Hint lock indicator */}
                  {tile.locked && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#2dd4bf] text-[#07262d] flex items-center justify-center shadow">
                      <Icon name="lock" size={10} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            onClick={handleUndo}
            disabled={won || history.length === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 border border-white/15 text-sm font-bold transition-all active:scale-95"
          >
            <Icon name="undo" size={16} />
            <span>{lang === 'ar' ? 'تراجع' : 'Undo'}</span>
          </button>
          <button
            onClick={handleHint}
            disabled={won}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#fcca66]/20 hover:bg-[#fcca66]/30 disabled:opacity-40 border border-[#fcca66]/45 text-[#fcca66] text-sm font-bold transition-all active:scale-95"
          >
            <Icon name="lightbulb" size={16} />
            <span>{lang === 'ar' ? 'تلميح' : 'Hint'}</span>
          </button>
          <button
            onClick={() => {
              playSound('click');
              initLevel(levelIdx);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold transition-all active:scale-95"
          >
            <Icon name="restart_alt" size={16} />
            <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
          </button>
          {levelIdx < MOSAIC_LEVELS.length - 1 && (
            <button
              onClick={() => {
                playSound('click');
                initLevel(levelIdx + 1);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2dd4bf]/20 hover:bg-[#2dd4bf]/30 border border-[#2dd4bf]/45 text-[#2dd4bf] text-sm font-bold transition-all active:scale-95"
            >
              <span>{lang === 'ar' ? 'المرحلة التالية' : 'Next'}</span>
              <Icon name={lang === 'ar' ? 'arrow_back' : 'arrow_forward'} size={16} />
            </button>
          )}
        </div>

        {levelIdx === 0 && (
          <p className="text-center text-xs sm:text-sm text-white/70 max-w-md">
            {lang === 'ar'
              ? 'اضغط على أي بلاطة خزفية لتدويرها وتوصيل نور النافورة الذهبية إلى جميع أنحاء الفناء.'
              : 'Tap any ceramic tile to rotate it and carry the golden fountain glow to every tile in the courtyard.'}
          </p>
        )}

        {/* Win banner */}
        {won && (
          <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#0e343c] to-[#081d22] border-2 border-[#fcca66]/60 p-6 text-center shadow-2xl">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#fcca66] text-[#1c1404] flex items-center justify-center shadow-xl mb-3 animate-bounce">
                <Icon name="emoji_events" size={34} />
              </div>
              <h3 className="text-2xl font-extrabold text-[#fcca66]">
                {lang === 'ar' ? 'أضاءت الفسيفساء بالكامل!' : 'Courtyard Illuminated!'}
              </h3>
              <p className="text-sm text-white/75 mt-1">
                {lang === 'ar'
                  ? `أكملت ${level.titleAr} في ${moves} حركة`
                  : `Completed ${level.titleEn} in ${moves} moves`}
              </p>

              <div className="flex justify-center gap-2 my-4">
                {[1, 2, 3].map((s) => (
                  <Icon
                    key={s}
                    name="star"
                    size={34}
                    filled={s <= earnedStars}
                    className={s <= earnedStars ? 'text-[#fbbf24] scale-110 transition-transform' : 'text-white/20'}
                  />
                ))}
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2dd4bf]/20 border border-[#2dd4bf]/40 text-[#2dd4bf] text-sm font-bold mb-5">
                <Icon name="auto_awesome" size={16} />
                <span>+{level.xp} XP</span>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => initLevel(levelIdx)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm transition-all"
                >
                  {lang === 'ar' ? 'إعادة اللعب' : 'Replay'}
                </button>
                {levelIdx < MOSAIC_LEVELS.length - 1 ? (
                  <button
                    onClick={() => initLevel(levelIdx + 1)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#1c1404] font-extrabold text-sm shadow-lg transition-all hover:scale-105 active:scale-95"
                  >
                    {lang === 'ar' ? 'المرحلة التالية' : 'Next Level'}
                  </button>
                ) : (
                  <button
                    onClick={() => setShowLevels(true)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#1c1404] font-extrabold text-sm shadow-lg transition-all"
                  >
                    {lang === 'ar' ? 'كل المراحل' : 'All Levels'}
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
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-3xl bg-[#0b272e] border border-[#fcca66]/40 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#fcca66]">
                  {lang === 'ar' ? `اختر مرحلة (${MOSAIC_LEVELS.length})` : `Select Level (${MOSAIC_LEVELS.length})`}
                </h2>
                <p className="text-xs text-white/65">
                  {lang === 'ar' ? '4×4 للبداية · 5×5 للمتوسط · 6×6 للاحتراف' : '4×4 Starter · 5×5 Intermediate · 6×6 Master'}
                </p>
              </div>
              <button
                onClick={() => setShowLevels(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              {MOSAIC_LEVELS.map((lvl, idx) => {
                const st = progress.stars[lvl.id] || 0;
                const active = idx === levelIdx;
                return (
                  <button
                    key={lvl.id}
                    onClick={() => {
                      playSound('click');
                      initLevel(idx);
                    }}
                    className={`p-3 rounded-2xl border text-center transition-all hover:scale-105 active:scale-95 ${
                      active
                        ? 'bg-[#fcca66]/25 border-[#fcca66] text-[#fcca66]'
                        : st > 0
                        ? 'bg-[#2dd4bf]/15 border-[#2dd4bf]/40 text-white'
                        : 'bg-white/5 border-white/15 text-white/85 hover:bg-white/10'
                    }`}
                  >
                    <div className="text-lg font-extrabold">{lvl.id}</div>
                    <div className="text-[10px] opacity-70">{lvl.size}×{lvl.size}</div>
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
      {factModal}
    </div>
  );
};
