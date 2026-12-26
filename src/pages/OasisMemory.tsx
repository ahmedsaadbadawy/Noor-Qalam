import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';

type MemoryThemeId = 'letters' | 'celestial' | 'tools' | 'motifs';

interface PairDef {
  id: string;
  aLabel: string;
  bLabel: string;
  aSub?: string;
  bSub?: string;
  icon?: string;
  color: string;
}

const THEME_POOLS: Record<
  MemoryThemeId,
  { nameAr: string; nameEn: string; accent: string; bg: string; pairs: PairDef[] }
> = {
  letters: {
    nameAr: 'الحروف العربية',
    nameEn: 'Arabic Letters',
    accent: '#fcca66',
    bg: 'from-[#0b2f24] via-[#124535] to-[#08221a]',
    pairs: [
      { id: 'alif', aLabel: 'أ', bLabel: 'ألف', bSub: 'Alif', color: '#fcca66' },
      { id: 'ba', aLabel: 'ب', bLabel: 'باء', bSub: 'Ba', color: '#34d399' },
      { id: 'ta', aLabel: 'ت', bLabel: 'تاء', bSub: 'Ta', color: '#38bdf8' },
      { id: 'jim', aLabel: 'ج', bLabel: 'جيم', bSub: 'Jim', color: '#f472b6' },
      { id: 'ha', aLabel: 'ح', bLabel: 'حاء', bSub: 'Ha', color: '#fb923c' },
      { id: 'dal', aLabel: 'د', bLabel: 'دال', bSub: 'Dal', color: '#a78bfa' },
      { id: 'ra', aLabel: 'ر', bLabel: 'راء', bSub: 'Ra', color: '#2dd4bf' },
      { id: 'sin', aLabel: 'س', bLabel: 'سين', bSub: 'Sin', color: '#fbbf24' },
      { id: 'sad', aLabel: 'ص', bLabel: 'صاد', bSub: 'Sad', color: '#60a5fa' },
      { id: 'ayn', aLabel: 'ع', bLabel: 'عين', bSub: 'Ayn', color: '#4ade80' },
      { id: 'fa', aLabel: 'ف', bLabel: 'فاء', bSub: 'Fa', color: '#fb7185' },
      { id: 'qaf', aLabel: 'ق', bLabel: 'قاف', bSub: 'Qaf', color: '#c084fc' },
      { id: 'kaf', aLabel: 'ك', bLabel: 'كاف', bSub: 'Kaf', color: '#38bdf8' },
      { id: 'lam', aLabel: 'ل', bLabel: 'لام', bSub: 'Lam', color: '#facc15' },
      { id: 'mim', aLabel: 'م', bLabel: 'ميم', bSub: 'Mim', color: '#2dd4bf' },
    ],
  },
  celestial: {
    nameAr: 'قبة السماء',
    nameEn: 'Celestial Sky',
    accent: '#38bdf8',
    bg: 'from-[#091c34] via-[#102d54] to-[#071528]',
    pairs: [
      { id: 'sun', aLabel: 'شمس', aSub: 'Sun', bLabel: 'شمس', bSub: 'Sun', icon: 'wb_sunny', color: '#fbbf24' },
      { id: 'moon', aLabel: 'قمر', aSub: 'Moon', bLabel: 'قمر', bSub: 'Moon', icon: 'nights_stay', color: '#7dd3fc' },
      { id: 'star', aLabel: 'نجم', aSub: 'Star', bLabel: 'نجم', bSub: 'Star', icon: 'star', color: '#fcca66' },
      { id: 'spark', aLabel: 'مجرة', aSub: 'Galaxy', bLabel: 'مجرة', bSub: 'Galaxy', icon: 'auto_awesome', color: '#c084fc' },
      { id: 'wind', aLabel: 'رياح', aSub: 'Wind', bLabel: 'رياح', bSub: 'Wind', icon: 'cyclone', color: '#2dd4bf' },
      { id: 'bolt', aLabel: 'برق', aSub: 'Spark', bLabel: 'برق', bSub: 'Spark', icon: 'bolt', color: '#fde047' },
      { id: 'flame', aLabel: 'شهاب', aSub: 'Meteor', bLabel: 'شهاب', bSub: 'Meteor', icon: 'flame', color: '#fb923c' },
      { id: 'drop', aLabel: 'مطر', aSub: 'Rain', bLabel: 'مطر', bSub: 'Rain', icon: 'water_drop', color: '#38bdf8' },
      { id: 'eye', aLabel: 'رصد', aSub: 'Observe', bLabel: 'رصد', bSub: 'Observe', icon: 'visibility', color: '#34d399' },
      { id: 'clock', aLabel: 'فلك', aSub: 'Orbit', bLabel: 'فلك', bSub: 'Orbit', icon: 'schedule', color: '#f472b6' },
      { id: 'compass', aLabel: 'قطب', aSub: 'North', bLabel: 'قطب', bSub: 'North', icon: 'explore', color: '#fbbf24' },
      { id: 'leaf', aLabel: 'ربيع', aSub: 'Equinox', bLabel: 'ربيع', bSub: 'Equinox', icon: 'spa', color: '#4ade80' },
      { id: 'light', aLabel: 'نور', aSub: 'Light', bLabel: 'نور', bSub: 'Light', icon: 'lightbulb', color: '#fde68a' },
      { id: 'land', aLabel: 'أفق', aSub: 'Horizon', bLabel: 'أفق', bSub: 'Horizon', icon: 'landscape', color: '#60a5fa' },
      { id: 'shield', aLabel: 'مدار', aSub: 'Aura', bLabel: 'مدار', bSub: 'Aura', icon: 'shield', color: '#a78bfa' },
    ],
  },
  tools: {
    nameAr: 'كنوز العلماء',
    nameEn: 'Scholar Treasures',
    accent: '#fbbf24',
    bg: 'from-[#22190c] via-[#382911] to-[#191208]',
    pairs: [
      { id: 'pen', aLabel: 'قلم', aSub: 'Qalam', bLabel: 'قلم', bSub: 'Qalam', icon: 'draw', color: '#fcca66' },
      { id: 'book', aLabel: 'كتاب', aSub: 'Book', bLabel: 'كتاب', bSub: 'Book', icon: 'menu_book', color: '#38bdf8' },
      { id: 'scale', aLabel: 'ميزان', aSub: 'Balance', bLabel: 'ميزان', bSub: 'Balance', icon: 'balance', color: '#34d399' },
      { id: 'calc', aLabel: 'جبر', aSub: 'Algebra', bLabel: 'جبر', bSub: 'Algebra', icon: 'calculate', color: '#c084fc' },
      { id: 'ship', aLabel: 'سفينة', aSub: 'Dhow', bLabel: 'سفينة', bSub: 'Dhow', icon: 'sailing', color: '#2dd4bf' },
      { id: 'anchor', aLabel: 'مرساة', aSub: 'Anchor', bLabel: 'مرساة', bSub: 'Anchor', icon: 'anchor', color: '#60a5fa' },
      { id: 'coins', aLabel: 'دينار', aSub: 'Dinar', bLabel: 'دينار', bSub: 'Dinar', icon: 'coins', color: '#fbbf24' },
      { id: 'med', aLabel: 'طب', aSub: 'Medicine', bLabel: 'طب', bSub: 'Medicine', icon: 'medical_services', color: '#fb7185' },
      { id: 'palette', aLabel: 'حبر', aSub: 'Pigment', bLabel: 'حبر', bSub: 'Pigment', icon: 'palette', color: '#f472b6' },
      { id: 'trophy', aLabel: 'وسام', aSub: 'Medal', bLabel: 'وسام', bSub: 'Medal', icon: 'workspace_premium', color: '#fde047' },
      { id: 'scroll', aLabel: 'مخطوط', aSub: 'Scroll', bLabel: 'مخطوط', bSub: 'Scroll', icon: 'history_edu', color: '#fb923c' },
      { id: 'bulb', aLabel: 'بصريات', aSub: 'Optics', bLabel: 'بصريات', bSub: 'Optics', icon: 'lightbulb', color: '#fef08a' },
      { id: 'explore', aLabel: 'إسطرلاب', aSub: 'Astrolabe', bLabel: 'إسطرلاب', bSub: 'Astrolabe', icon: 'explore', color: '#2dd4bf' },
      { id: 'shield', aLabel: 'درع', aSub: 'Shield', bLabel: 'درع', bSub: 'Shield', icon: 'shield', color: '#a78bfa' },
      { id: 'bank', aLabel: 'خزانة', aSub: 'Vault', bLabel: 'خزانة', bSub: 'Vault', icon: 'account_balance', color: '#fbbf24' },
    ],
  },
  motifs: {
    nameAr: 'زخارف الواحة',
    nameEn: 'Oasis Motifs',
    accent: '#2dd4bf',
    bg: 'from-[#0d2829] via-[#123d3e] to-[#081b1c]',
    pairs: [
      { id: 'm1', aLabel: 'قبة', aSub: 'Dome', bLabel: 'قبة', bSub: 'Dome', icon: 'mosque', color: '#fcca66' },
      { id: 'm2', aLabel: 'زليج', aSub: 'Zellige', bLabel: 'زليج', bSub: 'Zellige', icon: 'grid_view', color: '#2dd4bf' },
      { id: 'm3', aLabel: 'نخيل', aSub: 'Oasis', bLabel: 'نخيل', bSub: 'Oasis', icon: 'spa', color: '#34d399' },
      { id: 'm4', aLabel: 'صحن', aSub: 'Court', bLabel: 'صحن', bSub: 'Court', icon: 'crop_portrait', color: '#38bdf8' },
      { id: 'm5', aLabel: 'نجمة', aSub: 'Star', bLabel: 'نجمة', bSub: 'Star', icon: 'stars', color: '#fbbf24' },
      { id: 'm6', aLabel: 'ماء', aSub: 'Fountain', bLabel: 'ماء', bSub: 'Fountain', icon: 'water_drop', color: '#7dd3fc' },
      { id: 'm7', aLabel: 'قوس', aSub: 'Arch', bLabel: 'قوس', bSub: 'Arch', icon: 'account_balance', color: '#fb923c' },
      { id: 'm8', aLabel: 'فانوس', aSub: 'Lantern', bLabel: 'فانوس', bSub: 'Lantern', icon: 'flare', color: '#fde047' },
      { id: 'm9', aLabel: 'توريق', aSub: 'Arabesque', bLabel: 'توريق', bSub: 'Arabesque', icon: 'palette', color: '#f472b6' },
      { id: 'm10', aLabel: 'لوح', aSub: 'Panel', bLabel: 'لوح', bSub: 'Panel', icon: 'layers', color: '#a78bfa' },
      { id: 'm11', aLabel: 'شرفة', aSub: 'Gallery', bLabel: 'شرفة', bSub: 'Gallery', icon: 'collections', color: '#4ade80' },
      { id: 'm12', aLabel: 'باب', aSub: 'Portal', bLabel: 'باب', bSub: 'Portal', icon: 'dashboard', color: '#60a5fa' },
      { id: 'm13', aLabel: 'تاج', aSub: 'Crown', bLabel: 'تاج', bSub: 'Crown', icon: 'emoji_events', color: '#fbbf24' },
      { id: 'm14', aLabel: 'شمس', aSub: 'Sunburst', bLabel: 'شمس', bSub: 'Sunburst', icon: 'wb_sunny', color: '#fb923c' },
      { id: 'm15', aLabel: 'جبل', aSub: 'Dune', bLabel: 'جبل', bSub: 'Dune', icon: 'landscape', color: '#facc15' },
    ],
  },
};

interface MemoryLevel {
  id: number;
  cols: number;
  rows: number;
  theme: MemoryThemeId;
  matchByName: boolean;
  peekSeconds: number;
  parMoves: number;
  xp: number;
  titleAr: string;
  titleEn: string;
}

const MEMORY_LEVELS: MemoryLevel[] = [
  { id: 1, cols: 4, rows: 3, theme: 'celestial', matchByName: false, peekSeconds: 3, parMoves: 10, xp: 60, titleAr: 'فجر النجوم', titleEn: 'Dawn Stars' },
  { id: 2, cols: 4, rows: 3, theme: 'letters', matchByName: true, peekSeconds: 3, parMoves: 11, xp: 75, titleAr: 'بستان الحروف', titleEn: 'Letter Garden' },
  { id: 3, cols: 4, rows: 3, theme: 'tools', matchByName: false, peekSeconds: 2.5, parMoves: 10, xp: 80, titleAr: 'مكتب الحكمة', titleEn: 'Wisdom Desk' },
  { id: 4, cols: 4, rows: 3, theme: 'motifs', matchByName: false, peekSeconds: 2.5, parMoves: 10, xp: 85, titleAr: 'فسحة الزخارف', titleEn: 'Motif Terrace' },
  { id: 5, cols: 4, rows: 4, theme: 'celestial', matchByName: false, peekSeconds: 3, parMoves: 14, xp: 100, titleAr: 'ليالي المراصد', titleEn: 'Observatory Night' },
  { id: 6, cols: 4, rows: 4, theme: 'letters', matchByName: true, peekSeconds: 3, parMoves: 15, xp: 110, titleAr: 'حرف واسم', titleEn: 'Letter & Name' },
  { id: 7, cols: 4, rows: 4, theme: 'tools', matchByName: false, peekSeconds: 2.5, parMoves: 14, xp: 120, titleAr: 'أدوات الرحالة', titleEn: 'Voyager Tools' },
  { id: 8, cols: 4, rows: 4, theme: 'motifs', matchByName: false, peekSeconds: 2, parMoves: 14, xp: 130, titleAr: 'فناء المرايا', titleEn: 'Mirror Court' },
  { id: 9, cols: 4, rows: 4, theme: 'letters', matchByName: true, peekSeconds: 2, parMoves: 14, xp: 140, titleAr: 'سر الأبجدية', titleEn: 'Alphabet Secret' },
  { id: 10, cols: 5, rows: 4, theme: 'celestial', matchByName: false, peekSeconds: 3, parMoves: 19, xp: 160, titleAr: 'أبراج السماء', titleEn: 'Constellations' },
  { id: 11, cols: 5, rows: 4, theme: 'tools', matchByName: false, peekSeconds: 2.5, parMoves: 19, xp: 175, titleAr: 'كنوز بغداد', titleEn: 'Baghdad Vault' },
  { id: 12, cols: 5, rows: 4, theme: 'motifs', matchByName: false, peekSeconds: 2.5, parMoves: 18, xp: 190, titleAr: 'رواق النخيل', titleEn: 'Palm Arcade' },
  { id: 13, cols: 6, rows: 5, theme: 'celestial', matchByName: false, peekSeconds: 3.5, parMoves: 30, xp: 240, titleAr: 'القبة الكبرى', titleEn: 'Grand Dome' },
  { id: 14, cols: 6, rows: 5, theme: 'letters', matchByName: true, peekSeconds: 3.5, parMoves: 32, xp: 270, titleAr: 'تحدي الخطاطين', titleEn: 'Calligrapher Test' },
  { id: 15, cols: 6, rows: 5, theme: 'motifs', matchByName: false, peekSeconds: 3, parMoves: 28, xp: 320, titleAr: 'تاج الواحة', titleEn: 'Oasis Crown' },
];

interface CardItem {
  uid: string;
  pairId: string;
  label: string;
  sub?: string;
  icon?: string;
  color: string;
  isBigGlyph: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(level: MemoryLevel): CardItem[] {
  const pool = THEME_POOLS[level.theme].pairs;
  const pairCount = (level.cols * level.rows) / 2;
  const chosen = shuffle(pool).slice(0, pairCount);
  const deck: CardItem[] = [];
  chosen.forEach((p) => {
    deck.push({
      uid: `${p.id}-a`,
      pairId: p.id,
      label: p.aLabel,
      sub: p.aSub,
      icon: p.icon,
      color: p.color,
      isBigGlyph: level.theme === 'letters',
    });
    deck.push({
      uid: `${p.id}-b`,
      pairId: p.id,
      label: level.matchByName ? p.bLabel : p.aLabel,
      sub: level.matchByName ? p.bSub : p.aSub,
      icon: p.icon,
      color: p.color,
      isBigGlyph: false,
    });
  });
  return shuffle(deck);
}

const STORAGE_KEY = 'noor_memory_progress_v1';

interface MemoryProgress {
  stars: Record<number, number>;
  bestMoves: Record<number, number>;
}

function loadProgress(): MemoryProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MemoryProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestMoves: {} };
}

export const OasisMemory: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const [progress, setProgress] = useState<MemoryProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState<number>(0);
  const level = MEMORY_LEVELS[levelIdx];
  const theme = THEME_POOLS[level.theme];

  const [deck, setDeck] = useState<CardItem[]>(() => buildDeck(MEMORY_LEVELS[0]));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [peeking, setPeeking] = useState<boolean>(true);
  const [moves, setMoves] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [elapsed, setElapsed] = useState<number>(0);
  const [won, setWon] = useState<boolean>(false);
  const [earnedStars, setEarnedStars] = useState<number>(0);
  const [showLevels, setShowLevels] = useState<boolean>(false);
  const [lockInput, setLockInput] = useState<boolean>(false);

  const startLevel = useCallback((idx: number) => {
    const lvl = MEMORY_LEVELS[idx];
    setLevelIdx(idx);
    setDeck(buildDeck(lvl));
    setFlipped([]);
    setMatched(new Set());
    setPeeking(true);
    setMoves(0);
    setStreak(0);
    setElapsed(0);
    setWon(false);
    setEarnedStars(0);
    setLockInput(true);
    setShowLevels(false);
  }, []);

  // Initial peek preview timer
  useEffect(() => {
    if (!peeking) return;
    const t = window.setTimeout(() => {
      setPeeking(false);
      setLockInput(false);
    }, level.peekSeconds * 1000);
    return () => window.clearTimeout(t);
  }, [peeking, level.peekSeconds, levelIdx]);

  // Game clock
  useEffect(() => {
    if (peeking || won) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [peeking, won, levelIdx]);

  const handleCardClick = (idx: number) => {
    if (lockInput || peeking || won) return;
    if (flipped.includes(idx)) return;
    const card = deck[idx];
    if (matched.has(card.pairId)) return;

    playSound('click');
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setLockInput(true);
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [i1, i2] = nextFlipped;
      const c1 = deck[i1];
      const c2 = deck[i2];

      if (c1.pairId === c2.pairId) {
        playSound('match');
        const nextMatched = new Set(matched);
        nextMatched.add(c1.pairId);
        setMatched(nextMatched);
        setStreak((s) => s + 1);
        setFlipped([]);
        setLockInput(false);

        if (nextMatched.size === deck.length / 2) {
          const stars =
            nextMoves <= level.parMoves
              ? 3
              : nextMoves <= Math.round(level.parMoves * 1.4)
              ? 2
              : 1;
          setEarnedStars(stars);
          setWon(true);
          playSound('success');
          setProgress((prev) => {
            const next: MemoryProgress = {
              stars: { ...prev.stars, [level.id]: Math.max(prev.stars[level.id] || 0, stars) },
              bestMoves: {
                ...prev.bestMoves,
                [level.id]: prev.bestMoves[level.id]
                  ? Math.min(prev.bestMoves[level.id], nextMoves)
                  : nextMoves,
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
        }
      } else {
        setStreak(0);
        window.setTimeout(() => {
          setFlipped([]);
          setLockInput(false);
        }, 720);
      }
    }
  };

  const totalStars = useMemo(
    () => Object.values(progress.stars).reduce((a, b) => a + b, 0),
    [progress.stars]
  );

  const mins = Math.floor(elapsed / 60);
  const secs = String(elapsed % 60).padStart(2, '0');

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${theme.bg} text-[#f8f3e6] flex flex-col relative overflow-x-hidden`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <header className="relative z-30 border-b border-[#fcca66]/20 bg-black/25 backdrop-blur-md">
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
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#34d399] to-[#059669] text-[#052319] flex items-center justify-center shadow-lg">
                <Icon name="spa" size={20} />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold leading-tight text-[#fcca66]">
                  {lang === 'ar' ? 'ذاكرة الواحة' : 'Oasis Memory'}
                </h1>
                <p className="text-[11px] text-white/70">
                  {lang === 'ar'
                    ? `${Object.keys(progress.stars).length}/${MEMORY_LEVELS.length} مرحلة · ${totalStars} نجمة`
                    : `${Object.keys(progress.stars).length}/${MEMORY_LEVELS.length} levels · ${totalStars} stars`}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => {
                playSound('click');
                setShowLevels(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fcca66]/20 hover:bg-[#fcca66]/30 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold"
            >
              <Icon name="layers" size={15} />
              <span>{lang === 'ar' ? `المراحل (${MEMORY_LEVELS.length})` : `Levels (${MEMORY_LEVELS.length})`}</span>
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

          <MobileMenuDropdown
            ariaLabel={lang === 'ar' ? 'قائمة الخيارات' : 'Options Menu'}
            buttonClassName="bg-white/10 hover:bg-white/20 border-[#fcca66]/35 text-[#fcca66]"
            panelClassName="bg-[#08241d]/95 border-[#fcca66]/45 text-white"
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
                  <span>{lang === 'ar' ? `المراحل (${MEMORY_LEVELS.length})` : `Levels (${MEMORY_LEVELS.length})`}</span>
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

      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col items-center gap-5">
        {/* Level banner */}
        <div className="w-full rounded-2xl bg-black/30 border border-[#fcca66]/25 backdrop-blur-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold" style={{ color: theme.accent }}>
              <span>{lang === 'ar' ? `المرحلة ${level.id}` : `Level ${level.id}`}</span>
              <span>·</span>
              <span>{lang === 'ar' ? theme.nameAr : theme.nameEn}</span>
              <span>·</span>
              <span>{level.cols}×{level.rows}</span>
            </div>
            <h2 className="text-xl font-extrabold text-white mt-0.5">
              {lang === 'ar' ? level.titleAr : level.titleEn}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 text-center">
            {streak >= 2 && (
              <div className="px-2.5 py-1.5 rounded-xl bg-[#fb923c]/25 border border-[#fb923c]/40 text-[#fb923c] text-xs font-extrabold flex items-center gap-1 animate-pulse">
                <Icon name="flame" size={14} />
                <span>×{streak}</span>
              </div>
            )}
            <div className="px-3 py-1.5 rounded-xl bg-white/10">
              <div className="text-[10px] text-white/60">{lang === 'ar' ? 'الأزواج' : 'Pairs'}</div>
              <div className="text-base font-extrabold text-[#34d399]">
                {matched.size}/{deck.length / 2}
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10">
              <div className="text-[10px] text-white/60">{lang === 'ar' ? 'المحاولات' : 'Moves'}</div>
              <div className="text-base font-extrabold text-[#fcca66]">
                {moves}<span className="text-xs text-white/50">/{level.parMoves}</span>
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10">
              <div className="text-[10px] text-white/60">{lang === 'ar' ? 'الوقت' : 'Time'}</div>
              <div className="text-base font-extrabold text-white">{mins}:{secs}</div>
            </div>
          </div>
        </div>

        {peeking && (
          <div className="px-4 py-1.5 rounded-full bg-[#fcca66]/20 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold animate-pulse">
            {lang === 'ar' ? 'احفظ مواقع البطاقات...' : 'Memorize the cards...'}
          </div>
        )}

        {/* 3D Flip Card Grid */}
        <div
          className="w-full max-w-[660px] grid gap-2 sm:gap-3"
          style={{
            gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
          }}
        >
          {deck.map((card, idx) => {
            const isMatched = matched.has(card.pairId);
            const isOpen = peeking || flipped.includes(idx) || isMatched;
            return (
              <button
                key={card.uid}
                onClick={() => handleCardClick(idx)}
                className="relative aspect-[4/5] w-full cursor-pointer select-none focus:outline-none"
                style={{ perspective: '900px' }}
                aria-label="Memory card"
              >
                <div
                  className="relative w-full h-full transition-transform duration-500 ease-out"
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isOpen ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Card Back */}
                  <div
                    className="absolute inset-0 rounded-2xl border-2 border-[#fcca66]/40 bg-gradient-to-br from-[#134237] to-[#0a241e] flex items-center justify-center shadow-lg hover:border-[#fcca66] transition-colors"
                    style={{ backfaceVisibility: 'hidden' }}
                  >
                    <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full border border-[#fcca66]/35 flex items-center justify-center">
                      <Icon name="stars" size={20} className="text-[#fcca66]/70" />
                    </div>
                  </div>

                  {/* Card Front */}
                  <div
                    className={`absolute inset-0 rounded-2xl border-2 flex flex-col items-center justify-center p-1.5 text-center shadow-xl ${
                      isMatched
                        ? 'border-emerald-400 bg-emerald-950/90 ring-2 ring-emerald-400/50'
                        : 'border-[#fcca66]/65 bg-[#0f2228]'
                    }`}
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                  >
                    {card.icon && (
                      <div
                        className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center mb-1"
                        style={{ backgroundColor: `${card.color}22`, color: card.color }}
                      >
                        <Icon name={card.icon} size={24} />
                      </div>
                    )}
                    <span
                      className={`font-extrabold leading-tight ${
                        card.isBigGlyph ? 'text-3xl sm:text-5xl' : 'text-xs sm:text-base'
                      }`}
                      style={{ color: card.color }}
                    >
                      {card.label}
                    </span>
                    {card.sub && (
                      <span className="text-[9px] sm:text-[11px] text-white/60 mt-0.5">{card.sub}</span>
                    )}
                    {isMatched && (
                      <span className="absolute top-1.5 right-1.5 text-emerald-300">
                        <Icon name="check_circle" size={14} />
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 flex-wrap justify-center">
          <button
            onClick={() => {
              playSound('click');
              startLevel(levelIdx);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-bold"
          >
            <Icon name="restart_alt" size={16} />
            <span>{lang === 'ar' ? 'إعادة' : 'Reset'}</span>
          </button>
          {levelIdx < MEMORY_LEVELS.length - 1 && (
            <button
              onClick={() => {
                playSound('click');
                startLevel(levelIdx + 1);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#34d399]/20 hover:bg-[#34d399]/30 border border-[#34d399]/40 text-[#34d399] text-sm font-bold"
            >
              <span>{lang === 'ar' ? 'المرحلة التالية' : 'Next'}</span>
              <Icon name={lang === 'ar' ? 'arrow_back' : 'arrow_forward'} size={16} />
            </button>
          )}
        </div>

        {/* Win Modal */}
        {won && (
          <div className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#0e3528] to-[#081d17] border-2 border-[#fcca66]/60 p-6 text-center shadow-2xl">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#fcca66] text-[#052319] flex items-center justify-center shadow-xl mb-3 animate-bounce">
                <Icon name="emoji_events" size={34} />
              </div>
              <h3 className="text-2xl font-extrabold text-[#fcca66]">
                {lang === 'ar' ? 'ذاكرة ذهبية!' : 'Brilliant Memory!'}
              </h3>
              <p className="text-sm text-white/75 mt-1">
                {lang === 'ar'
                  ? `أكملت ${level.titleAr} في ${moves} محاولة و${mins}:${secs}`
                  : `Cleared ${level.titleEn} in ${moves} moves (${mins}:${secs})`}
              </p>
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
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#34d399]/20 text-[#34d399] text-sm font-bold mb-5">
                <Icon name="auto_awesome" size={16} />
                <span>+{level.xp} XP</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => startLevel(levelIdx)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm"
                >
                  {lang === 'ar' ? 'إعادة' : 'Replay'}
                </button>
                {levelIdx < MEMORY_LEVELS.length - 1 ? (
                  <button
                    onClick={() => startLevel(levelIdx + 1)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#052319] font-extrabold text-sm shadow-lg"
                  >
                    {lang === 'ar' ? 'المرحلة التالية' : 'Next Level'}
                  </button>
                ) : (
                  <button
                    onClick={() => setShowLevels(true)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#052319] font-extrabold text-sm shadow-lg"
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
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-3xl bg-[#0a261f] border border-[#fcca66]/40 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#fcca66]">
                {lang === 'ar' ? `مراحل ذاكرة الواحة (${MEMORY_LEVELS.length})` : `Oasis Memory Levels (${MEMORY_LEVELS.length})`}
              </h2>
              <button onClick={() => setShowLevels(false)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {MEMORY_LEVELS.map((lvl, idx) => {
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
                        ? 'bg-[#34d399]/15 border-[#34d399]/40 text-white'
                        : 'bg-white/5 border-white/15 text-white/85'
                    }`}
                  >
                    <div className="text-lg font-extrabold">{lvl.id}</div>
                    <div className="text-[10px] opacity-75">{lvl.cols}×{lvl.rows}</div>
                    <div className="text-[10px] opacity-60 truncate mt-0.5">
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
      {factModal}
    </div>
  );
};
