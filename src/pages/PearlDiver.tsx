import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useCompactLandscape, useGameFullscreen, usePhoneLandscape } from '../utils/deviceGameHelpers';
import { FullscreenButton } from '../components/FullscreenButton';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { SlideButtonGroup } from '../components/SlideButtonGroup';
import type { JoystickOutput } from '../utils/mobileControls';

const CW = 960;
const CH = 540;
const OW_W = 2400;
const OW_H = 1400;
const STORAGE_KEY = 'noor_pearl_diver_v1';

type ReefBiome = 'lagoon' | 'reef' | 'grotto';

const REEF_PALETTES: Record<ReefBiome, { nameAr: string; nameEn: string; top: string; mid: string; deep: string; ray: string; coral: string }> = {
  lagoon: {
    nameAr: 'بحيرة المرجان',
    nameEn: 'Turquoise Lagoon',
    top: '#0f766e',
    mid: '#0c4f5a',
    deep: '#072a36',
    ray: 'rgba(153,246,228,0.18)',
    coral: '#f59e0b',
  },
  reef: {
    nameAr: 'شعب العنبر',
    nameEn: 'Amber Reef',
    top: '#1e4e68',
    mid: '#15324e',
    deep: '#0b1d33',
    ray: 'rgba(253,224,71,0.14)',
    coral: '#fb7185',
  },
  grotto: {
    nameAr: 'كهف الأعماق',
    nameEn: 'Abyssal Grotto',
    top: '#0f274a',
    mid: '#0a1b36',
    deep: '#050d1e',
    ray: 'rgba(56,189,248,0.16)',
    coral: '#2dd4bf',
  },
};

interface MineDef {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

interface ReefLevel {
  id: number;
  titleAr: string;
  titleEn: string;
  biome: ReefBiome;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  exit: { x: number; y: number };
  pearls: Array<{ x: number; y: number }>;
  mines: Array<{ x: number; y: number; dx: number; dy: number; r: number }>;
  xp: number;
}

function makeReefLevel(
  id: number,
  titleAr: string,
  titleEn: string,
  biome: ReefBiome,
  pearls: Array<{ x: number; y: number }>,
  mines: Array<{ x: number; y: number; dx: number; dy: number; r: number }>
): ReefLevel {
  const width = 1280 + (id % 3) * 160;
  const height = 740;
  return {
    id,
    titleAr,
    titleEn,
    biome,
    width,
    height,
    spawn: { x: 110, y: height / 2 },
    exit: { x: width - 110, y: height / 2 },
    pearls,
    mines,
    xp: 90 + id * 20,
  };
}

const DIVER_LEVELS: ReefLevel[] = [
  makeReefLevel(1, 'بوابة الزبد', 'Foam Gate', 'lagoon',
    [{ x: 300, y: 240 }, { x: 520, y: 420 }, { x: 760, y: 260 }, { x: 960, y: 460 }, { x: 1100, y: 310 }],
    [{ x: 430, y: 320, dx: 0, dy: 80, r: 22 }, { x: 850, y: 360, dx: 55, dy: 0, r: 22 }]
  ),
  makeReefLevel(2, 'حديقة اللؤلؤ', 'Pearl Garden', 'lagoon',
    [{ x: 280, y: 190 }, { x: 490, y: 500 }, { x: 720, y: 200 }, { x: 930, y: 490 }, { x: 1150, y: 240 }, { x: 1260, y: 450 }],
    [{ x: 400, y: 340, dx: 0, dy: 110, r: 22 }, { x: 640, y: 360, dx: 60, dy: 50, r: 24 }, { x: 1020, y: 340, dx: 0, dy: 120, r: 22 }]
  ),
  makeReefLevel(3, 'ممر الشعاب', 'Coral Channel', 'lagoon',
    [{ x: 260, y: 520 }, { x: 510, y: 210 }, { x: 770, y: 510 }, { x: 1020, y: 200 }, { x: 1260, y: 490 }, { x: 1420, y: 260 }],
    [{ x: 390, y: 350, dx: 70, dy: 70, r: 23 }, { x: 890, y: 360, dx: 0, dy: 130, r: 24 }, { x: 1180, y: 340, dx: 80, dy: 0, r: 23 }]
  ),
  makeReefLevel(4, 'أقواس الماء', 'Sunken Arches', 'lagoon',
    [{ x: 260, y: 230 }, { x: 460, y: 480 }, { x: 680, y: 210 }, { x: 880, y: 520 }, { x: 1060, y: 250 }, { x: 1190, y: 440 }],
    [{ x: 360, y: 360, dx: 0, dy: 120, r: 23 }, { x: 590, y: 360, dx: 80, dy: 60, r: 23 }, { x: 960, y: 360, dx: 0, dy: 140, r: 24 }]
  ),
  makeReefLevel(5, 'شعاب العنبر', 'Amber Shoals', 'reef',
    [{ x: 280, y: 220 }, { x: 500, y: 520 }, { x: 720, y: 260 }, { x: 940, y: 500 }, { x: 1160, y: 220 }, { x: 1300, y: 430 }],
    [{ x: 400, y: 360, dx: 75, dy: 90, r: 24 }, { x: 820, y: 360, dx: 85, dy: 60, r: 24 }, { x: 1060, y: 360, dx: 0, dy: 140, r: 24 }, { x: 1240, y: 340, dx: 55, dy: 90, r: 22 }]
  ),
  makeReefLevel(6, 'خزانة البحّار', 'Mariner Vault', 'reef',
    [{ x: 290, y: 530 }, { x: 480, y: 180 }, { x: 700, y: 490 }, { x: 920, y: 180 }, { x: 1160, y: 510 }, { x: 1380, y: 220 }, { x: 1480, y: 420 }],
    [{ x: 390, y: 360, dx: 60, dy: 120, r: 24 }, { x: 610, y: 330, dx: 90, dy: 0, r: 24 }, { x: 1040, y: 360, dx: 70, dy: 100, r: 25 }, { x: 1310, y: 360, dx: 0, dy: 145, r: 24 }]
  ),
  makeReefLevel(7, 'قبة المرجان', 'Coral Dome', 'reef',
    [{ x: 260, y: 200 }, { x: 470, y: 480 }, { x: 660, y: 220 }, { x: 840, y: 520 }, { x: 1030, y: 210 }, { x: 1180, y: 480 }],
    [{ x: 370, y: 340, dx: 85, dy: 80, r: 24 }, { x: 580, y: 370, dx: 0, dy: 150, r: 25 }, { x: 760, y: 340, dx: 80, dy: 60, r: 24 }, { x: 1100, y: 350, dx: 60, dy: 120, r: 24 }]
  ),
  makeReefLevel(8, 'أمواج الذهب', 'Golden Tides', 'reef',
    [{ x: 260, y: 520 }, { x: 470, y: 200 }, { x: 710, y: 510 }, { x: 920, y: 200 }, { x: 1120, y: 520 }, { x: 1310, y: 240 }],
    [{ x: 360, y: 360, dx: 90, dy: 90, r: 24 }, { x: 600, y: 350, dx: 0, dy: 150, r: 25 }, { x: 820, y: 360, dx: 80, dy: 80, r: 24 }, { x: 1020, y: 360, dx: 0, dy: 140, r: 25 }, { x: 1240, y: 380, dx: 50, dy: 90, r: 23 }]
  ),
  makeReefLevel(9, 'كهف اللازورد', 'Lapis Grotto', 'grotto',
    [{ x: 280, y: 200 }, { x: 520, y: 520 }, { x: 760, y: 200 }, { x: 1020, y: 510 }, { x: 1240, y: 210 }, { x: 1440, y: 490 }],
    [{ x: 400, y: 350, dx: 90, dy: 100, r: 25 }, { x: 650, y: 360, dx: 0, dy: 160, r: 25 }, { x: 900, y: 350, dx: 95, dy: 80, r: 25 }, { x: 1140, y: 370, dx: 0, dy: 150, r: 24 }, { x: 1360, y: 350, dx: 70, dy: 100, r: 24 }]
  ),
  makeReefLevel(10, 'أعماق النور', 'Luminous Deep', 'grotto',
    [{ x: 270, y: 530 }, { x: 490, y: 190 }, { x: 690, y: 490 }, { x: 890, y: 190 }, { x: 1090, y: 520 }, { x: 1200, y: 240 }],
    [{ x: 380, y: 360, dx: 85, dy: 120, r: 25 }, { x: 590, y: 350, dx: 80, dy: 90, r: 25 }, { x: 790, y: 350, dx: 0, dy: 155, r: 25 }, { x: 990, y: 350, dx: 80, dy: 80, r: 25 }, { x: 1160, y: 380, dx: 40, dy: 110, r: 24 }]
  ),
  makeReefLevel(11, 'معبد القمر الغارق', 'Sunken Moon', 'grotto',
    [{ x: 280, y: 190 }, { x: 510, y: 530 }, { x: 750, y: 210 }, { x: 980, y: 520 }, { x: 1180, y: 220 }, { x: 1350, y: 470 }],
    [{ x: 390, y: 360, dx: 95, dy: 100, r: 25 }, { x: 630, y: 360, dx: 90, dy: 110, r: 26 }, { x: 870, y: 360, dx: 0, dy: 165, r: 26 }, { x: 1090, y: 360, dx: 90, dy: 85, r: 25 }, { x: 1280, y: 360, dx: 55, dy: 120, r: 25 }]
  ),
  makeReefLevel(12, 'عرش المحيط', 'Ocean Sanctuary', 'grotto',
    [{ x: 280, y: 530 }, { x: 490, y: 190 }, { x: 720, y: 520 }, { x: 950, y: 190 }, { x: 1180, y: 510 }, { x: 1390, y: 200 }, { x: 1500, y: 430 }],
    [{ x: 390, y: 360, dx: 95, dy: 115, r: 26 }, { x: 610, y: 360, dx: 90, dy: 110, r: 26 }, { x: 840, y: 360, dx: 0, dy: 170, r: 26 }, { x: 1070, y: 360, dx: 95, dy: 110, r: 26 }, { x: 1290, y: 360, dx: 90, dy: 110, r: 25 }, { x: 1450, y: 360, dx: 0, dy: 120, r: 24 }]
  ),
];

const OW_SHRINES = [
  { x: 420, y: 360, biome: 'lagoon' as ReefBiome },
  { x: 960, y: 980, biome: 'lagoon' as ReefBiome },
  { x: 1320, y: 320, biome: 'reef' as ReefBiome },
  { x: 1850, y: 920, biome: 'reef' as ReefBiome },
  { x: 2120, y: 360, biome: 'grotto' as ReefBiome },
  { x: 620, y: 1120, biome: 'grotto' as ReefBiome },
];

const OW_PEARLS = Array.from({ length: 20 }, (_, i) => ({
  x: 180 + ((i * 290) % (OW_W - 260)),
  y: 160 + ((i * 310) % (OW_H - 280)),
}));

const OW_MINES: Array<{ x: number; y: number; dx: number; dy: number; r: number }> = [
  { x: 600, y: 500, dx: 80, dy: 60, r: 25 },
  { x: 1100, y: 720, dx: 0, dy: 110, r: 25 },
  { x: 1550, y: 460, dx: 95, dy: 0, r: 26 },
  { x: 1750, y: 1040, dx: 70, dy: 70, r: 25 },
  { x: 820, y: 1100, dx: 90, dy: 0, r: 24 },
  { x: 2080, y: 650, dx: 0, dy: 120, r: 26 },
  { x: 420, y: 820, dx: 65, dy: 65, r: 24 },
  { x: 1450, y: 920, dx: 90, dy: 45, r: 25 },
];

interface DiverProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
  openWorldUnlocked: boolean;
  shrinesLit: number;
}

function loadProgress(): DiverProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DiverProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch { /* ignore */ }
  return { stars: {}, bestScore: {}, openWorldUnlocked: false, shrinesLit: 0 };
}

function saveProgress(p: DiverProgress) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch { /* ignore */ }
}

function drawBathysphere(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  facing: number,
  time: number,
  sonarActive: boolean
) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3.5) * 3);

  // Soft headlamp beam cone
  ctx.save();
  ctx.rotate(Math.atan2(vy * 0.25, facing * 120));
  const beam = ctx.createRadialGradient(facing * 20, 0, 8, facing * 140, 0, 150);
  beam.addColorStop(0, 'rgba(110,231,183,0.28)');
  beam.addColorStop(1, 'rgba(110,231,183,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(facing * 14, -12);
  ctx.lineTo(facing * 185, -62);
  ctx.lineTo(facing * 185, 62);
  ctx.lineTo(facing * 14, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Rear bubble nozzle
  ctx.fillStyle = '#92400e';
  ctx.beginPath();
  ctx.roundRect(facing * -30, -8, 14, 16, 4);
  ctx.fill();

  // Top brass bail handle
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, -24, 11, Math.PI, 0);
  ctx.stroke();

  // Main riveted golden brass sphere
  const sphereGrad = ctx.createRadialGradient(-9, -10, 4, 0, 0, 28);
  sphereGrad.addColorStop(0, '#fef08a');
  sphereGrad.addColorStop(0.5, '#d97706');
  sphereGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = sphereGrad;
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Brass equatorial trim band
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(24, 0);
  ctx.stroke();

  // Glowing emerald viewport porthole
  const px = facing * 7;
  const glass = ctx.createRadialGradient(px - 3, -3, 2, px, 0, 12);
  glass.addColorStop(0, '#d1fae5');
  glass.addColorStop(0.5, '#10b981');
  glass.addColorStop(1, '#064e3b');
  ctx.fillStyle = glass;
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(px, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glass specular glint
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(px - 3, -4, 3, 0, Math.PI * 2);
  ctx.fill();

  // Small bottom glowing lantern window
  ctx.fillStyle = sonarActive ? '#fef08a' : '#5eead4';
  ctx.beginPath();
  ctx.arc(0, 20, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export const PearlDiver: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isCompactLandscape = useCompactLandscape();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const triggerFactRef = useRef(triggerFact);
  triggerFactRef.current = triggerFact;
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<DiverProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState(0);
  const [isOpenWorld, setIsOpenWorld] = useState(false);
  const [mode, setMode] = useState<'playing' | 'won' | 'lost' | 'levels'>('playing');
  const [earnedStars, setEarnedStars] = useState(0);
  const [worldBanner, setWorldBanner] = useState('');
  const [hud, setHud] = useState({
    score: 0, hp: 3, pearls: 0, totalPearls: 5, sonarReady: 1, shrines: 0, totalShrines: OW_SHRINES.length, biome: 'lagoon' as ReefBiome,
  });

  const bannerTimerRef = useRef<number>(0);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const openWorldRef = useRef(isOpenWorld);
  openWorldRef.current = isOpenWorld;
  const levelIdxRef = useRef(levelIdx);
  levelIdxRef.current = levelIdx;
  const awardedRef = useRef(false);

  const inputRef = useRef({ left: false, right: false, up: false, down: false, sonar: false });
  const keyDirRef = useRef({ left: false, right: false, up: false, down: false });
  const joyDirRef = useRef({ left: false, right: false, up: false, down: false });
  const padDirRef = useRef<'left' | 'right' | 'up' | 'down' | null>(null);
  const syncDirectionInput = useCallback(() => {
    const p = padDirRef.current;
    inputRef.current.left = keyDirRef.current.left || joyDirRef.current.left || p === 'left';
    inputRef.current.right = keyDirRef.current.right || joyDirRef.current.right || p === 'right';
    inputRef.current.up = keyDirRef.current.up || joyDirRef.current.up || p === 'up';
    inputRef.current.down = keyDirRef.current.down || joyDirRef.current.down || p === 'down';
  }, []);
  const handleJoystick = useCallback((st: JoystickOutput) => {
    joyDirRef.current.left = st.left;
    joyDirRef.current.right = st.right;
    joyDirRef.current.up = st.up;
    joyDirRef.current.down = st.down;
    syncDirectionInput();
  }, [syncDirectionInput]);
  const simRef = useRef({
    px: 110, py: 360, vx: 0, vy: 0, facing: 1,
    hp: 3, invuln: 0, sonarCd: 0, sonarWave: 0,
    camX: 0, camY: 0, score: 0, time: 0, shake: 0,
    pearlsTaken: [] as boolean[],
    shrinesLit: [] as boolean[],
    mines: [] as MineDef[],
    bubbles: [] as Array<{ x: number; y: number; r: number; vy: number; life: number }>,
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
  });

  const showBanner = useCallback((msg: string, ms = 2400) => {
    window.clearTimeout(bannerTimerRef.current);
    setWorldBanner(msg);
    bannerTimerRef.current = window.setTimeout(() => setWorldBanner(''), ms);
  }, []);

  const resetStage = useCallback((idx: number, openWorld = false) => {
    const lvl = DIVER_LEVELS[idx];
    setIsOpenWorld(openWorld);
    openWorldRef.current = openWorld;
    setLevelIdx(idx);
    levelIdxRef.current = idx;
    setMode('playing');
    modeRef.current = 'playing';
    awardedRef.current = false;
    const mineDefs = openWorld ? OW_MINES : lvl.mines;
    simRef.current = {
      px: openWorld ? 200 : lvl.spawn.x,
      py: openWorld ? 300 : lvl.spawn.y,
      vx: 0, vy: 0, facing: 1,
      hp: 3, invuln: 0, sonarCd: 0, sonarWave: 0,
      camX: 0, camY: 0, score: 0, time: 0, shake: 0,
      pearlsTaken: new Array(openWorld ? OW_PEARLS.length : lvl.pearls.length).fill(false),
      shrinesLit: new Array(OW_SHRINES.length).fill(false),
      mines: mineDefs.map((m) => ({ x: m.x, y: m.y, vx: 0, vy: 0, r: m.r })),
      bubbles: [],
      particles: [],
    };
    if (openWorld) {
      showBanner(isAr ? 'مرحباً في محمية الشعاب المفتوحة!' : 'Welcome to the Open World Coral Sanctuary!', 2800);
    }
  }, [isAr, showBanner]);

  const spawnBurst = (x: number, y: number, color: string, count = 14) => {
    const s = simRef.current;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 170;
      s.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4 + Math.random() * 0.3, color });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keyDirRef.current.left = true; syncDirectionInput(); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { keyDirRef.current.right = true; syncDirectionInput(); }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { keyDirRef.current.up = true; syncDirectionInput(); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { keyDirRef.current.down = true; syncDirectionInput(); }
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'KeyE') inputRef.current.sonar = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keyDirRef.current.left = false; syncDirectionInput(); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { keyDirRef.current.right = false; syncDirectionInput(); }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { keyDirRef.current.up = false; syncDirectionInput(); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { keyDirRef.current.down = false; syncDirectionInput(); }
    };
    const onBlur = () => {
      keyDirRef.current = { left: false, right: false, up: false, down: false };
      syncDirectionInput();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [syncDirectionInput]);

  useEffect(() => { resetStage(0, false); }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const tick = (ts: number) => {
      const dt = Math.min(0.04, (ts - lastTs) / 1000);
      lastTs = ts;
      const s = simRef.current;
      const openWorld = openWorldRef.current;
      const lvl = DIVER_LEVELS[levelIdxRef.current];
      const worldW = openWorld ? OW_W : lvl.width;
      const worldH = openWorld ? OW_H : lvl.height;
      const pearls = openWorld ? OW_PEARLS : lvl.pearls;
      const mineDefs = openWorld ? OW_MINES : lvl.mines;

      const curBiome: ReefBiome = openWorld
        ? (s.px < OW_W * 0.36 ? 'lagoon' : s.px < OW_W * 0.72 ? 'reef' : 'grotto')
        : lvl.biome;
      const pal = REEF_PALETTES[curBiome];

      if (modeRef.current === 'playing') {
        s.time += dt;
        if (s.invuln > 0) s.invuln -= dt;
        if (s.sonarCd > 0) s.sonarCd -= dt;
        if (s.sonarWave > 0) s.sonarWave = Math.max(0, s.sonarWave - dt * 1.9);
        if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 18);

        const ax = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        const ay = (inputRef.current.down ? 1 : 0) - (inputRef.current.up ? 1 : 0);
        if (ax !== 0) s.facing = ax;
        s.vx += ax * 1050 * dt;
        s.vy += ay * 1050 * dt;
        s.vx *= Math.pow(0.055, dt);
        s.vy *= Math.pow(0.055, dt);
        const spd = Math.hypot(s.vx, s.vy);
        if (spd > 315) { s.vx = (s.vx / spd) * 315; s.vy = (s.vy / spd) * 315; }

        if (inputRef.current.sonar && s.sonarCd <= 0) {
          inputRef.current.sonar = false;
          s.sonarCd = 1.15;
          s.sonarWave = 1.0;
          s.shake = 3.5;
          playSound('chime');
          // Repel nearby mines!
          s.mines.forEach((m) => {
            const dx = m.x - s.px;
            const dy = m.y - s.py;
            const dist = Math.hypot(dx, dy);
            if (dist < 220 && dist > 1) {
              m.vx += (dx / dist) * 360;
              m.vy += (dy / dist) * 360;
              spawnBurst(m.x, m.y, '#5eead4', 8);
            }
          });
        } else {
          inputRef.current.sonar = false;
        }

        s.px = Math.max(38, Math.min(worldW - 38, s.px + s.vx * dt));
        s.py = Math.max(46, Math.min(worldH - 46, s.py + s.vy * dt));

        // Ambient trailing bubbles
        if (Math.random() < (spd > 40 ? 0.5 : 0.16)) {
          s.bubbles.push({
            x: s.px - s.facing * 24 + (Math.random() - 0.5) * 10,
            y: s.py + (Math.random() - 0.5) * 10,
            r: 2 + Math.random() * 4,
            vy: -38 - Math.random() * 40,
            life: 1.0 + Math.random() * 0.7,
          });
        }
        s.bubbles = s.bubbles.filter((b) => {
          b.life -= dt;
          b.y += b.vy * dt;
          b.x += Math.sin(s.time * 4 + b.r) * 14 * dt;
          return b.life > 0;
        });

        // Pearls
        pearls.forEach((p, i) => {
          if (!s.pearlsTaken[i] && Math.hypot(s.px - p.x, s.py - p.y) < 38) {
            s.pearlsTaken[i] = true;
            s.score += 140;
            playSound('coin');
            spawnBurst(p.x, p.y, '#f8fafc', 12);
          }
        });

        // Mines (oscillate + react to Sonar push)
        s.mines.forEach((m, i) => {
          const def = mineDefs[i];
          const tx = def.x + Math.sin(s.time * 1.4 + i) * def.dx;
          const ty = def.y + Math.cos(s.time * 1.3 + i) * def.dy;
          m.vx *= Math.pow(0.08, dt);
          m.vy *= Math.pow(0.08, dt);
          m.x += (tx - m.x) * Math.min(1, dt * 1.8) + m.vx * dt;
          m.y += (ty - m.y) * Math.min(1, dt * 1.8) + m.vy * dt;

          if (s.invuln <= 0 && Math.hypot(s.px - m.x, s.py - m.y) < m.r + 22) {
            s.hp -= 1;
            s.invuln = 1.4;
            s.shake = 8;
            const ang = Math.atan2(s.py - m.y, s.px - m.x);
            s.vx = Math.cos(ang) * 290;
            s.vy = Math.sin(ang) * 290;
            playSound('hit');
            spawnBurst(s.px, s.py, '#fb7185', 14);
            if (s.hp <= 0) {
              if (openWorld) {
                s.hp = 3;
                s.px = 200;
                s.py = 300;
                s.invuln = 1.8;
                showBanner(isAr ? 'أعدت شحن الغوّاصة في البحيرة!' : 'Bathysphere Restored at Lagoon!', 1800);
              } else {
                setMode('lost');
              }
            }
          }
        });

        // Open World Shrines
        if (openWorld) {
          OW_SHRINES.forEach((sh, i) => {
            if (!s.shrinesLit[i] && Math.hypot(s.px - sh.x, s.py - sh.y) < 56) {
              s.shrinesLit[i] = true;
              s.hp = 3;
              s.score += 320;
              playSound('success');
              spawnBurst(sh.x, sh.y, '#5eead4', 24);
              const litCount = s.shrinesLit.filter(Boolean).length;
              setProgress((prev) => {
                const next = { ...prev, shrinesLit: Math.max(prev.shrinesLit, litCount) };
                saveProgress(next);
                return next;
              });
              triggerFactRef.current();
              if (litCount === OW_SHRINES.length && !awardedRef.current) {
                awardedRef.current = true;
                addXp(1000);
                showBanner(isAr ? 'أضأت جميع محاريب اللؤلؤ المفتوحة! +1000 XP!' : 'All 6 Sunken Pearl Shrines Lit! +1000 XP!', 3500);
              }
            }
          });
        } else if (Math.hypot(s.px - lvl.exit.x, s.py - lvl.exit.y) < 56) {
          const got = s.pearlsTaken.filter(Boolean).length;
          const total = lvl.pearls.length;
          const stars = got === total && s.hp >= 2 ? 3 : got >= Math.ceil(total * 0.6) ? 2 : 1;
          const isFinal = lvl.id === DIVER_LEVELS.length;
          setEarnedStars(stars);
          playSound('success');
          addXp(lvl.xp);
          setProgress((prev) => {
            const next: DiverProgress = {
              ...prev,
              stars: { ...prev.stars, [lvl.id]: Math.max(prev.stars[lvl.id] || 0, stars) },
              bestScore: { ...prev.bestScore, [lvl.id]: Math.max(prev.bestScore[lvl.id] || 0, s.score) },
              openWorldUnlocked: prev.openWorldUnlocked || isFinal,
            };
            saveProgress(next);
            return next;
          });
          triggerFactRef.current();
          if (isFinal) {
            resetStage(levelIdxRef.current, true);
            return;
          } else {
            setMode('won');
          }
        }

        s.particles = s.particles.filter((pt) => {
          pt.life -= dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          return pt.life > 0;
        });

        const tcx = Math.max(0, Math.min(worldW - CW, s.px - CW / 2));
        const tcy = Math.max(0, Math.min(worldH - CH, s.py - CH / 2));
        s.camX += (tcx - s.camX) * Math.min(1, dt * 6);
        s.camY += (tcy - s.camY) * Math.min(1, dt * 6);

        hudTimer += dt;
        if (hudTimer > 0.08) {
          hudTimer = 0;
          setHud({
            score: s.score,
            hp: s.hp,
            pearls: s.pearlsTaken.filter(Boolean).length,
            totalPearls: pearls.length,
            sonarReady: s.sonarCd <= 0 ? 1 : 1 - s.sonarCd / 1.15,
            shrines: s.shrinesLit.filter(Boolean).length,
            totalShrines: OW_SHRINES.length,
            biome: curBiome,
          });
        }
      }

      // --- DRAW ---
      const shx = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
      const shy = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
      ctx.save();
      ctx.translate(shx, shy);

      // Deep ocean gradient
      const bg = ctx.createLinearGradient(0, 0, 0, CH);
      bg.addColorStop(0, pal.top);
      bg.addColorStop(0.55, pal.mid);
      bg.addColorStop(1, pal.deep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CW, CH);

      // Animated caustic sun rays
      ctx.fillStyle = pal.ray;
      for (let i = 0; i < 6; i++) {
        const rx = 80 + i * 175 + Math.sin(s.time * 0.8 + i) * 35;
        ctx.beginPath();
        ctx.moveTo(rx - 30, 0);
        ctx.lineTo(rx + 45, 0);
        ctx.lineTo(rx + 125, CH);
        ctx.lineTo(rx - 75, CH);
        ctx.closePath();
        ctx.fill();
      }

      ctx.save();
      ctx.translate(-s.camX, -s.camY);

      // Swaying kelp ribbons along seabed (flora only!)
      ctx.strokeStyle = 'rgba(16,185,129,0.45)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let x = 50; x < worldW; x += 115) {
        const h = 95 + (x % 60);
        const sway = Math.sin(s.time * 1.6 + x * 0.02) * 18;
        ctx.beginPath();
        ctx.moveTo(x, worldH);
        ctx.quadraticCurveTo(x + sway, worldH - h * 0.5, x - sway * 0.5, worldH - h);
        ctx.stroke();
      }

      // Open World Sunken Shrines or Level Exit Gate
      if (openWorld) {
        OW_SHRINES.forEach((sh, i) => {
          const lit = s.shrinesLit[i];
          ctx.save();
          ctx.translate(sh.x, sh.y);
          ctx.strokeStyle = lit ? '#fde047' : '#94a3b8';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 0, 34, Math.PI, 0);
          ctx.stroke();
          ctx.fillStyle = lit ? '#5eead4' : '#334155';
          ctx.beginPath();
          ctx.arc(0, 4, 15, 0, Math.PI * 2);
          ctx.fill();
          if (lit) {
            const sg = ctx.createRadialGradient(0, 4, 6, 0, 4, 68);
            sg.addColorStop(0, 'rgba(94,234,212,0.7)');
            sg.addColorStop(1, 'rgba(94,234,212,0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(0, 4, 68, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
      } else {
        ctx.save();
        ctx.translate(lvl.exit.x, lvl.exit.y);
        const eg = ctx.createRadialGradient(0, 0, 10, 0, 0, 66);
        eg.addColorStop(0, 'rgba(253,224,71,0.75)');
        eg.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(0, 0, 66, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fcca66';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Iridescent pearls
      pearls.forEach((p, i) => {
        if (s.pearlsTaken[i]) return;
        const py = p.y + Math.sin(s.time * 3 + i) * 5;
        ctx.save();
        ctx.translate(p.x, py);
        const pg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
        pg.addColorStop(0, 'rgba(248,250,252,0.85)');
        pg.addColorStop(1, 'rgba(186,230,253,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        const orb = ctx.createRadialGradient(-3, -4, 1, 0, 0, 11);
        orb.addColorStop(0, '#ffffff');
        orb.addColorStop(0.6, '#e0f2fe');
        orb.addColorStop(1, '#7dd3fc');
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Spiked drifting sea-mines
      s.mines.forEach((m) => {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(s.time * 0.6);
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 3;
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (m.r - 4), Math.sin(a) * (m.r - 4));
          ctx.lineTo(Math.cos(a) * (m.r + 7), Math.sin(a) * (m.r + 7));
          ctx.stroke();
        }
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#fda4af';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, m.r - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Sonar pulse ring
      if (s.sonarWave > 0) {
        const radius = (1 - s.sonarWave) * 230;
        ctx.strokeStyle = `rgba(94,234,212,${s.sonarWave})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(s.px, s.py, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Bubbles
      ctx.strokeStyle = 'rgba(224,242,254,0.75)';
      ctx.lineWidth = 1.3;
      for (const b of s.bubbles) {
        ctx.globalAlpha = Math.max(0, b.life * 0.8);
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Hero: Golden Brass Bathysphere
      if (s.invuln <= 0 || Math.floor(s.time * 16) % 2 === 0) {
        drawBathysphere(ctx, s.px, s.py, s.vx, s.vy, s.facing, s.time, s.sonarWave > 0.2);
      }

      // Particles
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life * 2);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      ctx.restore();

      // Open World Minimap
      if (openWorld) {
        const mw = 132;
        const mh = 76;
        const mx = CW - mw - 16;
        const my = 16;
        ctx.fillStyle = 'rgba(5,16,30,0.75)';
        ctx.strokeStyle = 'rgba(94,234,212,0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(mx, my, mw, mh, 8);
        ctx.fill();
        ctx.stroke();
        OW_SHRINES.forEach((sh, i) => {
          ctx.fillStyle = s.shrinesLit[i] ? '#fde047' : '#64748b';
          ctx.beginPath();
          ctx.arc(mx + (sh.x / OW_W) * mw, my + (sh.y / OW_H) * mh, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#5eead4';
        ctx.beginPath();
        ctx.arc(mx + (s.px / OW_W) * mw, my + (s.py / OW_H) * mh, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAr, addXp, resetStage, showBanner]);

  const lvl = DIVER_LEVELS[levelIdx];
  const clearedCount = Object.keys(progress.stars).length;

  return (
    <div ref={fsRef} className="action-game-shell min-h-screen bg-[#061826] text-white flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="action-game-header relative z-30 border-b border-[#5eead4]/25 bg-[#04111d]/90 backdrop-blur-md shrink-0">
        <div className={`max-w-6xl mx-auto px-3 sm:px-4 ${isPhoneLandscape ? 'py-1' : 'py-2 sm:py-2.5'} flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => { playSound('click'); navigate('/'); }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer shrink-0"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={16} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#2dd4bf] to-[#0d9488] text-[#042322] flex items-center justify-center shadow-lg shrink-0">
                <Icon name="water_drop" size={18} />
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-extrabold text-sm sm:text-base leading-none text-[#5eead4] truncate">
                  {isAr ? 'غوّاص اللؤلؤ' : 'Pearl Diver'}
                </h1>
                <p className="text-[10px] sm:text-[11px] text-white/70 mt-0.5 truncate">
                  {isOpenWorld
                    ? isAr ? `العالم المفتوح · ${REEF_PALETTES[hud.biome].nameAr}` : `Open World · ${REEF_PALETTES[hud.biome].nameEn}`
                    : isAr ? `المرحلة ${lvl.id} · ${lvl.titleAr}` : `Stage ${lvl.id} · ${lvl.titleEn}`}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 flex-wrap">
            {progress.openWorldUnlocked && (
              <button
                onClick={() => { playSound('click'); resetStage(levelIdx, !isOpenWorld); }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#5eead4] to-[#fcca66] text-[#042322] text-xs font-extrabold cursor-pointer"
              >
                {isOpenWorld ? (isAr ? 'المراحل' : 'Stages') : (isAr ? 'العالم المفتوح' : 'Open World')}
              </button>
            )}
            <button
              onClick={() => { playSound('click'); setMode('levels'); }}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
            >
              {isAr ? `المراحل (${clearedCount}/12)` : `Stages (${clearedCount}/12)`}
            </button>
            <button onClick={toggleSound} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer">
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button onClick={toggleLang} className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer">
              {isAr ? 'EN' : 'عربي'}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <FullscreenButton
              isFullscreen={isFullscreen}
              onClick={toggleFullscreen}
              isAr={isAr}
              size={17}
              className="w-9 h-9 bg-white/10 hover:bg-white/20 border-[#5eead4]/35 text-[#5eead4]"
            />
            <MobileMenuDropdown
              ariaLabel={isAr ? 'قائمة الخيارات' : 'Options Menu'}
              buttonClassName="bg-white/10 hover:bg-white/20 border-[#5eead4]/35 text-[#5eead4]"
              panelClassName="bg-[#071f30]/95 border-[#5eead4]/45 text-white"
            >
            {(close) => (
              <div className="space-y-2">
                {progress.openWorldUnlocked && (
                  <button
                    onClick={() => { playSound('click'); resetStage(levelIdx, !isOpenWorld); close(); }}
                    className="w-full px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#5eead4] to-[#fcca66] text-[#042322] text-xs font-extrabold cursor-pointer"
                  >
                    {isOpenWorld ? (isAr ? 'المراحل' : 'Stages') : (isAr ? 'العالم المفتوح' : 'Open World')}
                  </button>
                )}
                <button
                  onClick={() => { playSound('click'); setMode('levels'); close(); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#5eead4]/20 border border-[#5eead4]/40 text-[#5eead4] text-xs font-bold cursor-pointer"
                >
                  <Icon name="layers" size={16} />
                  <span>{isAr ? `المراحل (${clearedCount}/12)` : `Stages (${clearedCount}/12)`}</span>
                </button>
                <button
                  onClick={() => { playSound('click'); resetStage(levelIdx, isOpenWorld); close(); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
                >
                  <Icon name="restart_alt" size={16} />
                  <span>{isAr ? 'إعادة المرحلة' : 'Reset Stage'}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { toggleSound(); playSound('click'); }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
                    <span>{soundEnabled ? (isAr ? 'الصوت' : 'Sound') : (isAr ? 'مكتوم' : 'Muted')}</span>
                  </button>
                  <button
                    onClick={() => { toggleLang(); close(); }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    <span>{isAr ? 'EN' : 'عربي'}</span>
                  </button>
                </div>
              </div>
            )}
          </MobileMenuDropdown>
          </div>
        </div>
      </header>

      <main className="action-game-main flex-1 flex flex-col items-center justify-start md:justify-center p-2.5 sm:p-5 gap-2.5 sm:gap-3 min-h-0">
        <div className="action-game-hud-compact w-full max-w-[960px] flex items-center justify-between gap-2 text-xs font-bold flex-wrap shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              {Array.from({ length: 3 }, (_, i) => (
                <Icon key={i} name="favorite" size={16} filled={i < hud.hp} className={i < hud.hp ? 'text-rose-400' : 'text-white/20'} />
              ))}
            </span>
            <span className="text-sky-200 font-mono">
              {isAr ? 'اللؤلؤ' : 'Pearls'}: {hud.pearls}/{hud.totalPearls}
            </span>
            {isOpenWorld && (
              <span className="text-[#fde047] font-mono">
                {isAr ? 'المحاريب' : 'Shrines'}: {hud.shrines}/{hud.totalShrines}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white/80 font-mono">{hud.score} PTS</span>
            <span className={`font-mono ${hud.sonarReady >= 1 ? 'text-[#5eead4]' : 'text-white/40'}`}>
              {isAr ? 'سونار Space' : 'Sonar Space'}
            </span>
          </div>
        </div>

        <div className="action-game-stage">
          <div className="action-game-canvas-16-9 relative w-full max-w-[960px] aspect-[16/9] rounded-2xl overflow-hidden border-2 border-[#5eead4]/35 shadow-2xl bg-[#05101e]">
            <canvas ref={canvasRef} width={CW} height={CH} className="w-full h-full block" />
          {worldBanner && (
            <div className="pointer-events-none absolute top-4 inset-x-0 flex justify-center z-20 px-4">
              <div className="px-4 py-1.5 rounded-xl bg-[#04111d]/85 border border-[#5eead4]/55 text-[#5eead4] text-xs sm:text-sm font-extrabold shadow-lg backdrop-blur-sm">
                {worldBanner}
              </div>
            </div>
          )}

          {mode === 'won' && (
            <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-30">
              <div className="bg-[#092133] border-2 border-[#5eead4]/65 rounded-3xl p-6 text-center max-w-sm w-full space-y-3 shadow-2xl">
                <h2 className="font-display text-2xl font-extrabold text-[#5eead4]">
                  {isAr ? 'اكتمل الغوص بنجاح!' : 'Dive Complete!'}
                </h2>
                <div className="flex justify-center gap-1.5">
                  {[1, 2, 3].map((st) => (
                    <Icon key={st} name="star" size={28} filled={st <= earnedStars} className={st <= earnedStars ? 'text-[#fbbf24]' : 'text-white/20'} />
                  ))}
                </div>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    onClick={() => resetStage(levelIdx, false)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                  >
                    {isAr ? 'إعادة' : 'Replay'}
                  </button>
                  <button
                    onClick={() => resetStage(Math.min(DIVER_LEVELS.length - 1, levelIdx + 1), false)}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#5eead4] to-[#fcca66] text-[#042322] text-xs font-extrabold cursor-pointer"
                  >
                    {isAr ? 'المرحلة التالية' : 'Next Stage'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === 'lost' && (
            <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-30">
              <div className="bg-[#1b1224] border-2 border-rose-400/50 rounded-3xl p-6 text-center max-w-sm w-full space-y-3 shadow-2xl">
                <h2 className="font-display text-2xl font-extrabold text-rose-300">
                  {isAr ? 'تضرّرت الغوّاصة!' : 'Hull Breached!'}
                </h2>
                <button
                  onClick={() => resetStage(levelIdx, false)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#5eead4] to-[#fcca66] text-[#042322] text-sm font-extrabold cursor-pointer"
                >
                  {isAr ? 'حاول مجدداً' : 'Try Again'}
                </button>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Phone & Tablet Joystick + Sonar Row */}
        <div
          className={`flex lg:hidden ${isPhoneLandscape ? 'action-game-dock-float' : 'w-full max-w-[960px] pt-1 px-2 shrink-0'} items-center justify-between gap-4`}
          dir="ltr"
        >
          <VirtualJoystick
            onChange={handleJoystick}
            accent="teal"
            size={isPhoneLandscape ? 96 : isCompactLandscape ? 108 : 130}
            ariaLabel={isAr ? 'عصا التحكم بالغوص' : 'Dive Joystick'}
          />
          <button
            onPointerDown={() => { inputRef.current.sonar = true; }}
            className={`${isPhoneLandscape ? 'w-16 h-16 text-xs opacity-90' : 'w-24 h-24 text-sm'} rounded-full bg-gradient-to-br from-[#5eead4]/35 to-[#0d9488]/60 border-2 border-[#5eead4] text-[#ccfbf1] font-extrabold flex flex-col items-center justify-center gap-0.5 shadow-[0_0_24px_rgba(94,234,212,0.35)] active:scale-95 cursor-pointer touch-none select-none shrink-0`}
          >
            <Icon name="explore" size={isPhoneLandscape ? 20 : 26} />
            <span>{isAr ? 'سونار' : 'Sonar'}</span>
          </button>
        </div>

        {/* Desktop controls (always LTR) */}
        <div className="hidden lg:flex w-full max-w-[960px] items-center justify-between gap-2 shrink-0" dir="ltr">
          <SlideButtonGroup<'left' | 'up' | 'down' | 'right'>
            dir="ltr"
            containerClassName="flex items-center gap-1.5"
            onActiveChange={(active) => {
              padDirRef.current = active;
              syncDirectionInput();
            }}
            items={[
              { id: 'left', ariaLabel: isAr ? 'يسار' : 'Left', content: <Icon name="arrow_back" size={20} />, className: 'w-11 h-11 rounded-xl bg-white/10 active:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer transition-transform', activeClassName: 'is-slide-active-teal' },
              { id: 'up', ariaLabel: isAr ? 'أعلى' : 'Up', content: <Icon name="arrow_upward" size={18} />, className: 'w-11 h-11 rounded-xl bg-white/10 active:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer transition-transform', activeClassName: 'is-slide-active-teal' },
              { id: 'down', ariaLabel: isAr ? 'أسفل' : 'Down', content: <Icon name="arrow_downward" size={18} />, className: 'w-11 h-11 rounded-xl bg-white/10 active:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer transition-transform', activeClassName: 'is-slide-active-teal' },
              { id: 'right', ariaLabel: isAr ? 'يمين' : 'Right', content: <Icon name="arrow_forward" size={20} />, className: 'w-11 h-11 rounded-xl bg-white/10 active:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer transition-transform', activeClassName: 'is-slide-active-teal' },
            ]}
          />
          {levelIdx === 0 && !isOpenWorld && (
            <p className="text-xs text-white/60">
              {isAr ? 'الأسهم / WASD للغوص الحر · Space نبضة سونار لإبعاد الألغام' : 'Arrows / WASD Free Swim · Space Sonar Pulse to Repel Mines'}
            </p>
          )}
          <button
            onPointerDown={() => { inputRef.current.sonar = true; }}
            className="px-5 h-12 rounded-xl bg-[#5eead4]/20 border border-[#5eead4]/55 text-[#5eead4] text-xs font-extrabold cursor-pointer"
          >
            {isAr ? 'سونار' : 'Sonar'}
          </button>
        </div>
      </main>

      {mode === 'levels' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#092133] border border-[#5eead4]/35 rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-[#5eead4]">
                {isAr ? 'مراحل غوّاص اللؤلؤ (12)' : 'Pearl Diver Stages (12)'}
              </h2>
              <button onClick={() => setMode('playing')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {DIVER_LEVELS.map((l, idx) => {
                const st = progress.stars[l.id] || 0;
                return (
                  <button
                    key={l.id}
                    onClick={() => { playSound('click'); resetStage(idx, false); }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all hover:scale-105 ${
                      idx === levelIdx && !isOpenWorld ? 'bg-[#5eead4]/25 border-[#5eead4] text-[#5eead4]' : st > 0 ? 'bg-[#fcca66]/15 border-[#fcca66]/40' : 'bg-white/5 border-white/15'
                    }`}
                  >
                    <div className="text-lg font-extrabold">{l.id}</div>
                    <div className="text-[10px] opacity-75 truncate">{isAr ? l.titleAr : l.titleEn}</div>
                    <div className="flex justify-center gap-0.5 mt-1">
                      {[1, 2, 3].map((s) => (
                        <Icon key={s} name="star" size={12} filled={s <= st} className={s <= st ? 'text-[#fbbf24]' : 'text-white/20'} />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs text-white/75">
                {progress.openWorldUnlocked
                  ? isAr ? 'محمية الشعاب المفتوحة مفتوحة الآن!' : 'Open World Coral Sanctuary is unlocked!'
                  : isAr ? 'أنهِ المرحلة 12 لفتح محمية الشعاب المفتوحة!' : 'Clear Stage 12 to unlock the Open World Coral Sanctuary!'}
              </p>
              {progress.openWorldUnlocked && (
                <button
                  onClick={() => { playSound('click'); resetStage(levelIdx, true); }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#5eead4] to-[#fcca66] text-[#042322] text-xs font-extrabold cursor-pointer"
                >
                  {isAr ? 'دخول العالم المفتوح' : 'Enter Open World'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {factModal}
    </div>
  );
};
