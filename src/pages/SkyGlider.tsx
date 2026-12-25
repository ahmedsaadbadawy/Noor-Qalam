import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';

const CW = 960;
const CH = 540;
const MOVE_ACCEL = 1550;
const MAX_SPD = 340;
const DRAG = 0.045;
const FIRE_COOLDOWN = 0.28;

type SkyBiomeKey = 'sunrise' | 'cloud' | 'aurora';

interface SkyBiomeStyle {
  nameAr: string;
  nameEn: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  cloud: string;
  accent: string;
}

const SKY_BIOMES: Record<SkyBiomeKey, SkyBiomeStyle> = {
  sunrise: {
    nameAr: 'كثبان الفجر',
    nameEn: 'Sunrise Dunes',
    skyTop: '#1e1b4b',
    skyMid: '#9a3412',
    skyBottom: '#fbbf24',
    cloud: 'rgba(254, 243, 199, 0.24)',
    accent: '#fde047',
  },
  cloud: {
    nameAr: 'مرصد الغيوم',
    nameEn: 'Cloud Observatory',
    skyTop: '#082f49',
    skyMid: '#0e7490',
    skyBottom: '#7dd3fc',
    cloud: 'rgba(240, 249, 255, 0.28)',
    accent: '#fcca66',
  },
  aurora: {
    nameAr: 'قبة الشفق',
    nameEn: 'Aurora Dome',
    skyTop: '#0b1026',
    skyMid: '#1e1b4b',
    skyBottom: '#065f46',
    cloud: 'rgba(94, 234, 212, 0.16)',
    accent: '#5eead4',
  },
};

interface RingDef { x: number; y: number; boostX: number; boostY: number }
interface OrbDef { x: number; y: number; moveX?: number; moveY?: number; speed?: number }
interface PendulumDef { cx: number; cy: number; len: number; amp: number; speed: number; phase?: number }

interface SkyLevel {
  id: number;
  biome: SkyBiomeKey;
  titleAr: string;
  titleEn: string;
  spawn: { x: number; y: number };
  gate: { x: number; y: number };
  stars: Array<{ x: number; y: number }>;
  rings: RingDef[];
  orbs: OrbDef[];
  hazards: PendulumDef[];
  xp: number;
}

const SKY_LEVELS: SkyLevel[] = [
  {
    id: 1, biome: 'sunrise', titleAr: 'نسيم الشروق', titleEn: 'Dawn Breeze',
    spawn: { x: 90, y: 270 }, gate: { x: 870, y: 270 },
    stars: [{ x: 250, y: 230 }, { x: 420, y: 180 }, { x: 560, y: 310 }, { x: 700, y: 220 }, { x: 760, y: 330 }],
    rings: [{ x: 320, y: 280, boostX: 430, boostY: -40 }],
    orbs: [{ x: 520, y: 200, moveY: 50, speed: 1.5 }],
    hazards: [],
    xp: 80,
  },
  {
    id: 2, biome: 'sunrise', titleAr: 'حلقات الرياح', titleEn: 'Wind Rings',
    spawn: { x: 80, y: 400 }, gate: { x: 870, y: 130 },
    stars: [{ x: 220, y: 340 }, { x: 390, y: 220 }, { x: 520, y: 130 }, { x: 650, y: 260 }, { x: 780, y: 160 }],
    rings: [{ x: 270, y: 360, boostX: 340, boostY: -220 }, { x: 600, y: 310, boostX: 320, boostY: -240 }],
    orbs: [{ x: 440, y: 290, moveY: 75, speed: 1.8 }, { x: 710, y: 190, moveX: 45, speed: 1.6 }],
    hazards: [],
    xp: 95,
  },
  {
    id: 3, biome: 'sunrise', titleAr: 'رقصة البندول', titleEn: 'Brass Pendulum',
    spawn: { x: 80, y: 260 }, gate: { x: 875, y: 260 },
    stars: [{ x: 230, y: 140 }, { x: 440, y: 410 }, { x: 480, y: 130 }, { x: 680, y: 380 }, { x: 740, y: 150 }],
    rings: [{ x: 280, y: 260, boostX: 450, boostY: 0 }],
    orbs: [{ x: 360, y: 260, moveY: 85, speed: 1.9 }, { x: 640, y: 260, moveY: -85, speed: 2.0 }],
    hazards: [{ cx: 480, cy: 90, len: 220, amp: 0.72, speed: 1.8 }],
    xp: 115,
  },
  {
    id: 4, biome: 'sunrise', titleAr: 'بوابة الكثبان', titleEn: 'Dune Archway',
    spawn: { x: 80, y: 120 }, gate: { x: 870, y: 420 },
    stars: [{ x: 250, y: 140 }, { x: 280, y: 370 }, { x: 510, y: 240 }, { x: 700, y: 140 }, { x: 740, y: 400 }],
    rings: [{ x: 210, y: 240, boostX: 300, boostY: 220 }, { x: 600, y: 170, boostX: 340, boostY: 160 }],
    orbs: [{ x: 380, y: 280, moveX: 65, speed: 2.0 }, { x: 580, y: 360, moveY: 60, speed: 2.1 }, { x: 760, y: 250, moveY: 70, speed: 2.2 }],
    hazards: [{ cx: 480, cy: 60, len: 200, amp: 0.65, speed: 2.0 }],
    xp: 135,
  },
  {
    id: 5, biome: 'sunrise', titleAr: 'تاج الشمس الذهبي', titleEn: 'Golden Crown Run',
    spawn: { x: 90, y: 270 }, gate: { x: 870, y: 270 },
    stars: [{ x: 260, y: 120 }, { x: 260, y: 420 }, { x: 480, y: 270 }, { x: 700, y: 120 }, { x: 700, y: 420 }, { x: 560, y: 120 }],
    rings: [{ x: 190, y: 180, boostX: 390, boostY: -40 }, { x: 190, y: 360, boostX: 390, boostY: 40 }],
    orbs: [{ x: 380, y: 190, moveY: 50, speed: 2.1 }, { x: 380, y: 350, moveY: -50, speed: 2.1 }, { x: 630, y: 270, moveX: 60, speed: 2.3 }],
    hazards: [{ cx: 360, cy: 70, len: 180, amp: 0.7, speed: 2.1 }, { cx: 610, cy: 70, len: 180, amp: 0.7, speed: 2.1, phase: Math.PI }],
    xp: 160,
  },
  {
    id: 6, biome: 'cloud', titleAr: 'غيوم اللازورد', titleEn: 'Azure Clouds',
    spawn: { x: 85, y: 270 }, gate: { x: 870, y: 130 },
    stars: [{ x: 220, y: 180 }, { x: 360, y: 380 }, { x: 500, y: 180 }, { x: 650, y: 360 }, { x: 780, y: 220 }],
    rings: [{ x: 300, y: 260, boostX: 360, boostY: -120 }, { x: 580, y: 320, boostX: 360, boostY: -140 }],
    orbs: [{ x: 310, y: 160, moveX: 65, speed: 2.0 }, { x: 560, y: 230, moveY: 80, speed: 2.2 }, { x: 730, y: 310, moveX: 55, speed: 2.0 }],
    hazards: [{ cx: 480, cy: 40, len: 240, amp: 0.65, speed: 2.0 }],
    xp: 180,
  },
  {
    id: 7, biome: 'cloud', titleAr: 'ممر البوصلة', titleEn: 'Compass Corridor',
    spawn: { x: 80, y: 420 }, gate: { x: 870, y: 420 },
    stars: [{ x: 200, y: 160 }, { x: 380, y: 130 }, { x: 480, y: 280 }, { x: 590, y: 130 }, { x: 780, y: 160 }],
    rings: [{ x: 160, y: 290, boostX: 180, boostY: -360 }, { x: 780, y: 270, boostX: 160, boostY: 320 }],
    orbs: [{ x: 300, y: 340, moveY: 90, speed: 2.1 }, { x: 480, y: 380, moveX: 80, speed: 2.2 }, { x: 660, y: 340, moveY: -90, speed: 2.1 }],
    hazards: [{ cx: 480, cy: 60, len: 210, amp: 0.78, speed: 2.2 }],
    xp: 205,
  },
  {
    id: 8, biome: 'cloud', titleAr: 'أعمدة النسيم', titleEn: 'Wind Pillars',
    spawn: { x: 80, y: 270 }, gate: { x: 875, y: 270 },
    stars: [{ x: 230, y: 120 }, { x: 230, y: 420 }, { x: 480, y: 110 }, { x: 480, y: 430 }, { x: 720, y: 120 }, { x: 720, y: 420 }],
    rings: [{ x: 360, y: 270, boostX: 460, boostY: 0 }, { x: 600, y: 270, boostX: 460, boostY: 0 }],
    orbs: [{ x: 300, y: 270, moveY: 110, speed: 2.2 }, { x: 500, y: 270, moveY: -110, speed: 2.3 }, { x: 700, y: 270, moveY: 110, speed: 2.4 }],
    hazards: [{ cx: 340, cy: 50, len: 190, amp: 0.62, speed: 2.3 }, { cx: 620, cy: 50, len: 190, amp: 0.62, speed: 2.3, phase: 1.8 }],
    xp: 230,
  },
  {
    id: 9, biome: 'cloud', titleAr: 'دوامة السحب', titleEn: 'Cloud Spiral',
    spawn: { x: 480, y: 270 }, gate: { x: 870, y: 110 },
    stars: [{ x: 160, y: 110 }, { x: 160, y: 420 }, { x: 800, y: 420 }, { x: 480, y: 90 }, { x: 480, y: 450 }, { x: 700, y: 200 }],
    rings: [{ x: 290, y: 180, boostX: -320, boostY: -100 }, { x: 670, y: 360, boostX: 300, boostY: -180 }],
    orbs: [{ x: 250, y: 300, moveX: 70, speed: 2.2 }, { x: 710, y: 260, moveX: -70, speed: 2.2 }, { x: 480, y: 160, moveX: 90, speed: 2.4 }, { x: 480, y: 380, moveX: -90, speed: 2.4 }],
    hazards: [],
    xp: 255,
  },
  {
    id: 10, biome: 'cloud', titleAr: 'مرصد الرياح العالي', titleEn: 'High Gale Observatory',
    spawn: { x: 85, y: 130 }, gate: { x: 870, y: 410 },
    stars: [{ x: 240, y: 110 }, { x: 320, y: 400 }, { x: 480, y: 260 }, { x: 640, y: 110 }, { x: 720, y: 420 }, { x: 820, y: 150 }],
    rings: [{ x: 210, y: 270, boostX: 360, boostY: 180 }, { x: 520, y: 360, boostX: 350, boostY: -250 }],
    orbs: [{ x: 270, y: 240, moveY: 95, speed: 2.4 }, { x: 480, y: 160, moveX: 80, speed: 2.4 }, { x: 660, y: 300, moveY: -95, speed: 2.5 }, { x: 780, y: 250, moveX: 50, speed: 2.3 }],
    hazards: [{ cx: 390, cy: 50, len: 220, amp: 0.68, speed: 2.4 }, { cx: 690, cy: 50, len: 220, amp: 0.68, speed: 2.4, phase: Math.PI }],
    xp: 280,
  },
  {
    id: 11, biome: 'aurora', titleAr: 'أضواء القطب', titleEn: 'Polar Shimmer',
    spawn: { x: 80, y: 270 }, gate: { x: 875, y: 270 },
    stars: [{ x: 230, y: 140 }, { x: 390, y: 380 }, { x: 560, y: 140 }, { x: 720, y: 380 }, { x: 480, y: 260 }],
    rings: [{ x: 300, y: 260, boostX: 400, boostY: 100 }, { x: 640, y: 260, boostX: 400, boostY: -100 }],
    orbs: [{ x: 300, y: 160, moveX: 60, speed: 2.5 }, { x: 480, y: 390, moveX: 90, speed: 2.5 }, { x: 660, y: 160, moveX: -60, speed: 2.5 }, { x: 780, y: 300, moveY: 85, speed: 2.5 }],
    hazards: [{ cx: 480, cy: 40, len: 230, amp: 0.75, speed: 2.5 }],
    xp: 310,
  },
  {
    id: 12, biome: 'aurora', titleAr: 'ممر الشفق الأخضر', titleEn: 'Emerald Ribbon',
    spawn: { x: 80, y: 420 }, gate: { x: 875, y: 115 },
    stars: [{ x: 180, y: 130 }, { x: 340, y: 260 }, { x: 480, y: 410 }, { x: 620, y: 140 }, { x: 760, y: 320 }, { x: 850, y: 220 }],
    rings: [{ x: 220, y: 330, boostX: 250, boostY: -280 }, { x: 500, y: 290, boostX: 360, boostY: -190 }],
    orbs: [{ x: 280, y: 200, moveY: 100, speed: 2.6 }, { x: 450, y: 190, moveX: 85, speed: 2.6 }, { x: 650, y: 290, moveY: 95, speed: 2.7 }, { x: 760, y: 190, moveX: 60, speed: 2.5 }],
    hazards: [{ cx: 340, cy: 45, len: 215, amp: 0.7, speed: 2.6 }, { cx: 690, cy: 45, len: 215, amp: 0.7, speed: 2.6, phase: 2.1 }],
    xp: 345,
  },
  {
    id: 13, biome: 'aurora', titleAr: 'عاصفة النجوم', titleEn: 'Starlight Tempest',
    spawn: { x: 85, y: 270 }, gate: { x: 875, y: 270 },
    stars: [{ x: 240, y: 110 }, { x: 240, y: 430 }, { x: 480, y: 110 }, { x: 480, y: 430 }, { x: 720, y: 110 }, { x: 720, y: 430 }],
    rings: [{ x: 200, y: 270, boostX: 460, boostY: 0 }, { x: 760, y: 270, boostX: 350, boostY: 0 }],
    orbs: [
      { x: 320, y: 220, moveY: 110, speed: 2.7 },
      { x: 420, y: 320, moveY: -110, speed: 2.7 },
      { x: 560, y: 220, moveY: 110, speed: 2.8 },
      { x: 660, y: 320, moveY: -110, speed: 2.8 },
      { x: 780, y: 200, moveY: 100, speed: 2.6 },
    ],
    hazards: [{ cx: 480, cy: 50, len: 210, amp: 0.85, speed: 2.7 }],
    xp: 380,
  },
  {
    id: 14, biome: 'aurora', titleAr: 'بوابات الزمرّد الثلاث', titleEn: 'Triple Emerald Gates',
    spawn: { x: 85, y: 120 }, gate: { x: 875, y: 120 },
    stars: [{ x: 180, y: 410 }, { x: 360, y: 130 }, { x: 480, y: 420 }, { x: 600, y: 130 }, { x: 780, y: 410 }, { x: 480, y: 220 }],
    rings: [{ x: 280, y: 360, boostX: 250, boostY: -310 }, { x: 480, y: 330, boostX: 260, boostY: -290 }, { x: 680, y: 360, boostX: 260, boostY: -310 }],
    orbs: [{ x: 250, y: 250, moveX: 70, speed: 2.7 }, { x: 480, y: 150, moveX: 110, speed: 2.8 }, { x: 710, y: 250, moveX: -70, speed: 2.7 }, { x: 360, y: 390, moveX: 70, speed: 2.6 }, { x: 620, y: 390, moveX: -70, speed: 2.6 }],
    hazards: [{ cx: 310, cy: 40, len: 190, amp: 0.72, speed: 2.7 }, { cx: 650, cy: 40, len: 190, amp: 0.72, speed: 2.7, phase: Math.PI }],
    xp: 420,
  },
  {
    id: 15, biome: 'aurora', titleAr: 'قبة الفجر الأبدي', titleEn: 'Grand Aurora Dome',
    spawn: { x: 80, y: 270 }, gate: { x: 880, y: 270 },
    stars: [{ x: 220, y: 110 }, { x: 220, y: 430 }, { x: 480, y: 100 }, { x: 480, y: 270 }, { x: 480, y: 440 }, { x: 740, y: 110 }, { x: 740, y: 430 }],
    rings: [{ x: 185, y: 180, boostX: 440, boostY: -40 }, { x: 185, y: 360, boostX: 440, boostY: 40 }, { x: 610, y: 270, boostX: 450, boostY: 0 }],
    orbs: [
      { x: 320, y: 200, moveY: 95, speed: 2.9 },
      { x: 320, y: 340, moveY: -95, speed: 2.9 },
      { x: 560, y: 170, moveX: 85, speed: 2.9 },
      { x: 560, y: 370, moveX: -85, speed: 2.9 },
      { x: 780, y: 270, moveY: 120, speed: 3.0 },
    ],
    hazards: [
      { cx: 340, cy: 45, len: 200, amp: 0.75, speed: 2.8 },
      { cx: 620, cy: 45, len: 200, amp: 0.75, speed: 2.8, phase: Math.PI },
    ],
    xp: 550,
  },
];

interface Particle { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number }
interface Shot { x: number; y: number; vx: number; vy: number; life: number }
interface FloatingText { x: number; y: number; text: string; life: number; color: string }

const STORAGE_KEY = 'noor_sky_glider_v1';

interface SkyProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
}

function loadProgress(): SkyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkyProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestScore: {} };
}

export const SkyGlider: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<SkyProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState(0);
  const [mode, setMode] = useState<'playing' | 'won' | 'lost' | 'levels'>('playing');
  const [hud, setHud] = useState({ score: 0, hp: 3, stars: 0, totalStars: 5, gateOpen: false });
  const [earnedStars, setEarnedStars] = useState(0);

  const inputRef = useRef({ left: false, right: false, up: false, down: false, fireQueued: false });
  const levelRef = useRef<SkyLevel>(SKY_LEVELS[0]);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const gameRef = useRef({
    px: 90, py: 270, vx: 0, vy: 0,
    facing: 1,
    hp: 3,
    invuln: 0,
    fireCd: 0,
    smileTimer: 0,
    blinkTimer: 2.2,
    time: 0,
    shake: 0,
    score: 0,
    starsCollected: [] as boolean[],
    ringCd: [] as number[],
    orbs: [] as Array<{ x: number; y: number; baseX: number; baseY: number; moveX: number; moveY: number; speed: number; alive: boolean }>,
    shots: [] as Shot[],
    trail: [] as Array<{ x: number; y: number }>,
    particles: [] as Particle[],
    popups: [] as FloatingText[],
  });

  const spawnBurst = (x: number, y: number, color: string, count = 14) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 65 + Math.random() * 195;
      g.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.35, maxLife: 0.8, color, size: 3 + Math.random() * 4,
      });
    }
  };

  const resetLevel = useCallback((idx: number) => {
    const lvl = SKY_LEVELS[idx];
    levelRef.current = lvl;
    setLevelIdx(idx);
    const g = gameRef.current;
    g.px = lvl.spawn.x;
    g.py = lvl.spawn.y;
    g.vx = 0;
    g.vy = 0;
    g.facing = 1;
    g.hp = 3;
    g.invuln = 0.6;
    g.fireCd = 0;
    g.smileTimer = 0;
    g.time = 0;
    g.shake = 0;
    g.score = 0;
    g.starsCollected = lvl.stars.map(() => false);
    g.ringCd = lvl.rings.map(() => 0);
    g.orbs = lvl.orbs.map((o) => ({
      x: o.x, y: o.y, baseX: o.x, baseY: o.y,
      moveX: o.moveX || 0, moveY: o.moveY || 0, speed: o.speed || 1.6, alive: true,
    }));
    g.shots = [];
    g.trail = Array.from({ length: 10 }, () => ({ x: lvl.spawn.x, y: lvl.spawn.y }));
    g.particles = [];
    g.popups = [];
    setHud({ score: 0, hp: 3, stars: 0, totalStars: lvl.stars.length, gateOpen: false });
    setEarnedStars(0);
    setMode('playing');
  }, []);

  useEffect(() => {
    resetLevel(0);
  }, [resetLevel]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') inputRef.current.left = true;
      if (k === 'arrowright' || k === 'd') inputRef.current.right = true;
      if (k === 'arrowup' || k === 'w') inputRef.current.up = true;
      if (k === 'arrowdown' || k === 's') inputRef.current.down = true;
      if (k === ' ' || k === 'shift' || k === 'z' || k === 'k') inputRef.current.fireQueued = true;
      if (k === 'r') resetLevel(levelIdx);
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') inputRef.current.left = false;
      if (k === 'arrowright' || k === 'd') inputRef.current.right = false;
      if (k === 'arrowup' || k === 'w') inputRef.current.up = false;
      if (k === 'arrowdown' || k === 's') inputRef.current.down = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [levelIdx, resetLevel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;
      const g = gameRef.current;
      const lvl = levelRef.current;
      const biome = SKY_BIOMES[lvl.biome];

      if (modeRef.current === 'playing') {
        g.time += dt;
        g.invuln = Math.max(0, g.invuln - dt);
        g.fireCd = Math.max(0, g.fireCd - dt);
        g.smileTimer = Math.max(0, g.smileTimer - dt);
        g.shake = Math.max(0, g.shake - dt * 18);
        g.blinkTimer -= dt;
        if (g.blinkTimer < -0.14) g.blinkTimer = 2.4 + Math.random() * 2;
        g.ringCd = g.ringCd.map((c) => Math.max(0, c - dt));

        // 8-way aerial control
        const ax = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        const ay = (inputRef.current.down ? 1 : 0) - (inputRef.current.up ? 1 : 0);
        if (ax !== 0) g.facing = ax;
        g.vx += ax * MOVE_ACCEL * dt;
        g.vy += ay * MOVE_ACCEL * dt;
        g.vx *= Math.pow(DRAG, dt);
        g.vy *= Math.pow(DRAG, dt);
        const spd = Math.hypot(g.vx, g.vy);
        if (spd > MAX_SPD && spd > 0) {
          g.vx = (g.vx / spd) * MAX_SPD;
          g.vy = (g.vy / spd) * MAX_SPD;
        }

        // Fire Light Pulse
        if (inputRef.current.fireQueued) {
          inputRef.current.fireQueued = false;
          if (g.fireCd <= 0) {
            g.fireCd = FIRE_COOLDOWN;
            const aimX = ax !== 0 || ay !== 0 ? ax / (Math.hypot(ax, ay) || 1) : g.facing;
            const aimY = ax !== 0 || ay !== 0 ? ay / (Math.hypot(ax, ay) || 1) : 0;
            g.shots.push({
              x: g.px + aimX * 22, y: g.py + aimY * 22,
              vx: aimX * 640, vy: aimY * 640, life: 1.3,
            });
            playSound('dash');
            spawnBurst(g.px + aimX * 18, g.py + aimY * 18, '#fef08a', 5);
          }
        }

        g.px += g.vx * dt;
        g.py += g.vy * dt;
        if (g.px < 28) { g.px = 28; g.vx = Math.abs(g.vx) * 0.4; }
        if (g.px > CW - 28) { g.px = CW - 28; g.vx = -Math.abs(g.vx) * 0.4; }
        if (g.py < 28) { g.py = 28; g.vy = Math.abs(g.vy) * 0.4; }
        if (g.py > CH - 28) { g.py = CH - 28; g.vy = -Math.abs(g.vy) * 0.4; }

        // Wind boost rings
        lvl.rings.forEach((ring, i) => {
          if (g.ringCd[i] <= 0 && Math.hypot(g.px - ring.x, g.py - ring.y) < 42) {
            g.ringCd[i] = 0.65;
            g.vx = ring.boostX;
            g.vy = ring.boostY;
            g.smileTimer = 0.7;
            g.score += 60;
            g.shake = 2.5;
            playSound('jump');
            spawnBurst(ring.x, ring.y, '#7dd3fc', 16);
          }
        });

        // Collect star shards
        lvl.stars.forEach((st, i) => {
          if (g.starsCollected[i]) return;
          if (Math.hypot(g.px - st.x, g.py - st.y) < 38) {
            g.starsCollected[i] = true;
            g.score += 120;
            g.smileTimer = 0.85;
            playSound('coin');
            spawnBurst(st.x, st.y, '#fde047', 16);
            g.popups.push({ x: st.x, y: st.y - 12, text: '+120', life: 0.8, color: '#fde047' });
          }
        });

        // Update shots
        g.shots = g.shots.filter((sh) => {
          sh.life -= dt;
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;
          if (sh.x < -20 || sh.x > CW + 20 || sh.y < -20 || sh.y > CH + 20) return false;
          for (const orb of g.orbs) {
            if (orb.alive && Math.hypot(sh.x - orb.x, sh.y - orb.y) < 30) {
              orb.alive = false;
              g.score += 180;
              g.smileTimer = 0.8;
              g.shake = 4;
              playSound('match');
              spawnBurst(orb.x, orb.y, '#e879f9', 20);
              g.popups.push({ x: orb.x, y: orb.y - 16, text: '+180!', life: 0.85, color: '#f0abfc' });
              return false;
            }
          }
          return sh.life > 0;
        });

        // Update Storm Orbs
        for (const orb of g.orbs) {
          if (!orb.alive) continue;
          orb.x = orb.baseX + Math.sin(g.time * orb.speed) * orb.moveX;
          orb.y = orb.baseY + Math.cos(g.time * orb.speed) * orb.moveY;
          if (g.invuln <= 0 && Math.hypot(g.px - orb.x, g.py - orb.y) < 36) {
            g.hp -= 1;
            g.invuln = 1.4;
            g.shake = 8;
            g.vx = (g.px - orb.x) * 8;
            g.vy = (g.py - orb.y) * 8;
            playSound('hit');
            spawnBurst(g.px, g.py, '#fb7185', 16);
            if (g.hp <= 0) setMode('lost');
          }
        }

        // Brass Pendulum hazards
        for (const hz of lvl.hazards) {
          const ang = Math.sin(g.time * hz.speed + (hz.phase || 0)) * hz.amp;
          const bx = hz.cx + Math.sin(ang) * hz.len;
          const by = hz.cy + Math.cos(ang) * hz.len;
          if (g.invuln <= 0 && Math.hypot(g.px - bx, g.py - by) < 36) {
            g.hp -= 1;
            g.invuln = 1.4;
            g.shake = 8;
            g.vx = (g.px - bx) * 9;
            g.vy = (g.py - by) * 9;
            playSound('hit');
            spawnBurst(g.px, g.py, '#fb923c', 16);
            if (g.hp <= 0) setMode('lost');
          }
        }

        // Check Sun Gate exit
        const allStars = g.starsCollected.every(Boolean);
        if (allStars && Math.hypot(g.px - lvl.gate.x, g.py - lvl.gate.y) < 52) {
          const stars = g.hp === 3 ? 3 : g.hp === 2 ? 2 : 1;
          setEarnedStars(stars);
          setMode('won');
          playSound('success');
          spawnBurst(lvl.gate.x, lvl.gate.y, '#fde047', 30);
          setProgress((prev) => {
            const next: SkyProgress = {
              stars: { ...prev.stars, [lvl.id]: Math.max(prev.stars[lvl.id] || 0, stars) },
              bestScore: { ...prev.bestScore, [lvl.id]: Math.max(prev.bestScore[lvl.id] || 0, g.score) },
            };
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
            return next;
          });
          addXp(lvl.xp);
        }

        // Ribbon trail
        g.trail[0].x = g.px - g.facing * 16;
        g.trail[0].y = g.py;
        for (let i = 1; i < g.trail.length; i++) {
          const p = g.trail[i - 1];
          const cur = g.trail[i];
          cur.x += (p.x - g.facing * 5 - cur.x) * Math.min(1, dt * 18);
          cur.y += (p.y + Math.sin(g.time * 10 + i) * 2 - cur.y) * Math.min(1, dt * 18);
        }

        g.particles = g.particles.filter((p) => {
          p.life -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          return p.life > 0;
        });
        g.popups = g.popups.filter((f) => {
          f.life -= dt;
          f.y -= 45 * dt;
          return f.life > 0;
        });

        hudTimer += dt;
        if (hudTimer > 0.08) {
          hudTimer = 0;
          setHud({
            score: g.score,
            hp: g.hp,
            stars: g.starsCollected.filter(Boolean).length,
            totalStars: lvl.stars.length,
            gateOpen: allStars,
          });
        }
      }

      // === RENDER ===
      ctx.save();
      if (g.shake > 0.2) ctx.translate((Math.random() - 0.5) * g.shake * 1.4, (Math.random() - 0.5) * g.shake * 1.4);

      const sky = ctx.createLinearGradient(0, 0, 0, CH);
      sky.addColorStop(0, biome.skyTop);
      sky.addColorStop(0.55, biome.skyMid);
      sky.addColorStop(1, biome.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CW, CH);

      // Soft drifting clouds
      ctx.fillStyle = biome.cloud;
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 220 + g.time * (16 + (i % 3) * 8)) % (CW + 220)) - 110;
        const cy = 90 + (i % 4) * 105;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 88, 24, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 42, cy + 8, 52, 18, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 42, cy + 8, 54, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Background twinkle stars
      for (let i = 0; i < 28; i++) {
        const sx = (i * 179 + 33) % CW;
        const sy = (i * 91 + 19) % 260;
        ctx.fillStyle = `rgba(255,251,235,${0.25 + 0.55 * Math.abs(Math.sin(g.time * 2 + i))})`;
        ctx.beginPath(); ctx.arc(sx, sy, i % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
      }

      // Wind Boost Rings
      for (const ring of lvl.rings) {
        ctx.save();
        ctx.translate(ring.x, ring.y);
        const angle = Math.atan2(ring.boostY, ring.boostX);
        ctx.rotate(angle);
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 34, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 34, 0, 0, Math.PI * 2); ctx.stroke();
        // Animated chevron inside
        const ox = Math.sin(g.time * 8) * 5;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-6 + ox, -10); ctx.lineTo(6 + ox, 0); ctx.lineTo(-6 + ox, 10); ctx.stroke();
        ctx.restore();
      }

      // Sun Gate
      const allCollected = g.starsCollected.every(Boolean);
      ctx.save();
      ctx.translate(lvl.gate.x, lvl.gate.y);
      const gg = ctx.createRadialGradient(0, 0, 10, 0, 0, 68);
      gg.addColorStop(0, allCollected ? 'rgba(253,224,71,0.7)' : 'rgba(255,255,255,0.16)');
      gg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 68, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(g.time * (allCollected ? 1.8 : 0.3));
      ctx.strokeStyle = allCollected ? '#fde047' : '#94a3b8';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 6]);
      ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = allCollected ? '#fef9c3' : '#334155';
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Star Shards
      lvl.stars.forEach((st, i) => {
        if (g.starsCollected[i]) return;
        const sy = st.y + Math.sin(g.time * 4 + i) * 6;
        ctx.save();
        ctx.translate(st.x, sy);
        ctx.rotate(g.time * 1.5 + i);
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 === 0 ? 17 : 7;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      // Brass Pendulums
      for (const hz of lvl.hazards) {
        const ang = Math.sin(g.time * hz.speed + (hz.phase || 0)) * hz.amp;
        const bx = hz.cx + Math.sin(ang) * hz.len;
        const by = hz.cy + Math.cos(ang) * hz.len;
        ctx.save();
        ctx.strokeStyle = '#fcca66';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(hz.cx, hz.cy); ctx.lineTo(bx, by); ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.arc(hz.cx, hz.cy, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b45309';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(bx, by, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Shadow Storm Orbs
      for (const orb of g.orbs) {
        if (!orb.alive) continue;
        ctx.save();
        ctx.translate(orb.x, orb.y);
        ctx.rotate(-g.time * 4.5);
        ctx.fillStyle = '#4c1d95';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 === 0 ? 22 : 12;
          const a = (k * Math.PI) / 5;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Light Pulse Shots
      for (const sh of g.shots) {
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(Math.atan2(sh.vy, sh.vx));
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Comet Ribbon Trail
      if (g.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(g.trail[0].x, g.trail[0].y);
        for (let i = 1; i < g.trail.length; i++) ctx.lineTo(g.trail[i].x, g.trail[i].y);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // === ANIMATED CRESCENT-SAIL GLIDER HERO ===
      if (!(g.invuln > 0 && Math.floor(g.time * 16) % 2 === 0)) {
        ctx.save();
        ctx.translate(g.px, g.py);
        const tilt = Math.max(-0.35, Math.min(0.35, g.vy / 800));
        ctx.rotate(tilt * g.facing);
        ctx.scale(g.facing, 1);

        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 56);
        glow.addColorStop(0, 'rgba(253,224,71,0.55)');
        glow.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill();

        // Flapping Golden Silk Wings
        const flap = Math.sin(g.time * 12) * 9;
        ctx.fillStyle = '#2dd4bf';
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-8, -4);
        ctx.quadraticCurveTo(-24, -26 + flap, -4, -30 + flap * 0.7);
        ctx.quadraticCurveTo(10, -20, 6, -4);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-8, 6);
        ctx.quadraticCurveTo(-24, 24 - flap, -4, 28 - flap * 0.7);
        ctx.quadraticCurveTo(10, 18, 6, 6);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // Crescent-Sail Vessel Body
        const bodyGrad = ctx.createLinearGradient(0, -16, 0, 16);
        bodyGrad.addColorStop(0, '#fffbeb');
        bodyGrad.addColorStop(0.5, '#fde047');
        bodyGrad.addColorStop(1, '#d97706');
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Expressive eyes
        if (g.smileTimer > 0) {
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(6, -1, 4, Math.PI, 0); ctx.stroke();
          ctx.beginPath(); ctx.arc(14, -1, 3.4, Math.PI, 0); ctx.stroke();
        } else if (g.blinkTimer < 0) {
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(3, -1); ctx.lineTo(9, -1); ctx.moveTo(11, -1); ctx.lineTo(16, -1); ctx.stroke();
        } else {
          ctx.fillStyle = '#451a03';
          ctx.beginPath(); ctx.ellipse(6, -1, 3, 4.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(14, -1, 2.6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(7, -2.5, 1.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(15, -2.5, 1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Particles
      for (const p of g.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Popups
      ctx.font = 'bold 20px Cairo, sans-serif';
      ctx.textAlign = 'center';
      for (const f of g.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [addXp]);

  const lvl = SKY_LEVELS[levelIdx];
  const totalStarsEarned = Object.values(progress.stars).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#081b2e] via-[#102c46] to-[#1e1b4b] text-[#f8f3e6] flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Header */}
      <header className="border-b border-[#fde047]/25 bg-black/30 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => { playSound('click'); navigate('/'); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#0284c7] text-white flex items-center justify-center shadow-lg">
                <Icon name="cyclone" size={20} />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold text-[#fde047] leading-tight">
                  {isAr ? 'محلّق النجوم' : 'Sky Glider'}
                </h1>
                <p className="text-[11px] text-white/70">
                  {isAr ? `مرحلة ${lvl.id}/${SKY_LEVELS.length} · ${totalStarsEarned} نجمة` : `Stage ${lvl.id}/${SKY_LEVELS.length} · ${totalStarsEarned} stars`}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { playSound('click'); setMode('levels'); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fde047]/20 hover:bg-[#fde047]/30 border border-[#fde047]/40 text-[#fde047] text-xs font-bold cursor-pointer"
            >
              <Icon name="layers" size={15} />
              <span>{isAr ? `المراحل (${SKY_LEVELS.length})` : `Levels (${SKY_LEVELS.length})`}</span>
            </button>
            <button onClick={toggleSound} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer">
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button onClick={toggleLang} className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer">
              {isAr ? 'EN' : 'AR'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-4 flex flex-col items-center gap-3">
        <div className="w-full rounded-2xl bg-black/35 border border-[#fde047]/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="font-extrabold text-white flex items-center gap-2">
            <span className="text-[#fde047]">{isAr ? lvl.titleAr : lvl.titleEn}</span>
            <span className="text-white/45">·</span>
            <span className="text-[#7dd3fc] text-xs">{isAr ? SKY_BIOMES[lvl.biome].nameAr : SKY_BIOMES[lvl.biome].nameEn}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`w-3.5 h-3.5 rounded-full ${i < hud.hp ? 'bg-rose-400 shadow-[0_0_8px_#fb7185]' : 'bg-white/20'}`} />
              ))}
            </div>
            <span className="flex items-center gap-1 font-bold text-[#fde047]">
              <Icon name="star" size={15} filled />
              {hud.stars}/{hud.totalStars}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${hud.gateOpen ? 'bg-[#fde047]/25 border-[#fde047] text-[#fde047]' : 'bg-white/10 border-white/20 text-white/60'}`}>
              {hud.gateOpen ? (isAr ? 'البوابة مفتوحة!' : 'Gate Open!') : isAr ? 'اجمع النجوم' : 'Collect Stars'}
            </span>
            <span className="font-mono font-extrabold text-white">{hud.score}</span>
          </div>
        </div>

        <div className="w-full rounded-3xl overflow-hidden border-2 border-[#fde047]/45 shadow-2xl bg-black relative">
          <canvas ref={canvasRef} width={CW} height={CH} className="w-full h-auto block select-none" />
        </div>

        {/* Touch & Keyboard Controls */}
        <div className="w-full flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5" dir="ltr">
            <button
              onPointerDown={() => { inputRef.current.left = true; }}
              onPointerUp={() => { inputRef.current.left = false; }}
              onPointerLeave={() => { inputRef.current.left = false; }}
              className="w-12 h-11 rounded-xl bg-white/15 active:bg-[#fde047] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer touch-none"
            ><Icon name="arrow_back" size={20} /></button>
            <button
              onPointerDown={() => { inputRef.current.up = true; }}
              onPointerUp={() => { inputRef.current.up = false; }}
              onPointerLeave={() => { inputRef.current.up = false; }}
              className="w-12 h-11 rounded-xl bg-white/15 active:bg-[#fde047] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer touch-none"
            ><Icon name="arrow_upward" size={20} /></button>
            <button
              onPointerDown={() => { inputRef.current.down = true; }}
              onPointerUp={() => { inputRef.current.down = false; }}
              onPointerLeave={() => { inputRef.current.down = false; }}
              className="w-12 h-11 rounded-xl bg-white/15 active:bg-[#fde047] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer touch-none"
            ><Icon name="arrow_downward" size={20} /></button>
            <button
              onPointerDown={() => { inputRef.current.right = true; }}
              onPointerUp={() => { inputRef.current.right = false; }}
              onPointerLeave={() => { inputRef.current.right = false; }}
              className="w-12 h-11 rounded-xl bg-white/15 active:bg-[#fde047] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer touch-none"
            ><Icon name="arrow_forward" size={20} /></button>
          </div>

          <p className="hidden md:block text-xs text-white/65">
            {isAr ? 'الأسهم أو WASD للتحليق الحر · المسافة أو Shift لإطلاق نبضة النور وتفجير كرات الظلام!' : 'Arrows/WASD to glide freely · Space/Shift to fire Light Pulse & pop Storm Orbs!'}
          </p>

          <div className="flex items-center gap-2">
            <button
              onPointerDown={() => { inputRef.current.fireQueued = true; }}
              className="px-5 h-11 rounded-2xl bg-gradient-to-r from-[#fde047] to-[#f59e0b] text-[#1c1404] font-extrabold text-sm flex items-center gap-1.5 shadow-lg active:scale-95 cursor-pointer touch-none"
            >
              <Icon name="bolt" size={18} />
              <span>{isAr ? 'نبضة نور' : 'Pulse'}</span>
            </button>
            <button onClick={() => resetLevel(levelIdx)} className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer">
              <Icon name="restart_alt" size={19} />
            </button>
          </div>
        </div>
      </main>

      {(mode === 'won' || mode === 'lost') && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#0e2d4a] to-[#08172b] border-2 border-[#fde047]/60 p-6 text-center shadow-2xl">
            <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-xl mb-3 ${
              mode === 'won' ? 'bg-[#fde047] text-[#1c1404] animate-bounce' : 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
            }`}>
              <Icon name={mode === 'won' ? 'emoji_events' : 'refresh'} size={34} />
            </div>
            <h2 className="text-2xl font-extrabold text-[#fde047]">
              {mode === 'won' ? (isAr ? 'حلّقت إلى بوابة الشمس!' : 'Gate Reached!') : isAr ? 'حاول التحليق مجدداً!' : 'Try Again!'}
            </h2>
            <p className="text-sm text-white/75 mt-1">{isAr ? `النتيجة: ${hud.score}` : `Score: ${hud.score}`}</p>
            {mode === 'won' && (
              <>
                <div className="flex justify-center gap-2 my-4">
                  {[1, 2, 3].map((s) => (
                    <Icon key={s} name="star" size={34} filled={s <= earnedStars} className={s <= earnedStars ? 'text-[#fbbf24]' : 'text-white/20'} />
                  ))}
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38bdf8]/20 text-[#7dd3fc] text-sm font-bold mb-5">
                  <Icon name="auto_awesome" size={16} />
                  <span>+{lvl.xp} XP</span>
                </div>
              </>
            )}
            <div className="flex items-center justify-center gap-3 mt-4">
              <button onClick={() => resetLevel(levelIdx)} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm cursor-pointer">
                {isAr ? 'إعادة' : 'Replay'}
              </button>
              {mode === 'won' && levelIdx < SKY_LEVELS.length - 1 && (
                <button onClick={() => resetLevel(levelIdx + 1)} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f59e0b] text-[#1c1404] font-extrabold text-sm shadow-lg cursor-pointer">
                  {isAr ? 'المرحلة التالية' : 'Next Stage'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === 'levels' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[82vh] overflow-y-auto rounded-3xl bg-[#0b233d] border border-[#fde047]/45 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#fde047]">
                {isAr ? `مراحل محلّق النجوم (${SKY_LEVELS.length})` : `Sky Glider Stages (${SKY_LEVELS.length})`}
              </h2>
              <button onClick={() => setMode('playing')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {SKY_LEVELS.map((l, idx) => {
                const st = progress.stars[l.id] || 0;
                return (
                  <button
                    key={l.id}
                    onClick={() => { playSound('click'); resetLevel(idx); }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all hover:scale-105 ${
                      idx === levelIdx ? 'bg-[#fde047]/25 border-[#fde047] text-[#fde047]' : st > 0 ? 'bg-[#38bdf8]/15 border-[#38bdf8]/40' : 'bg-white/5 border-white/15'
                    }`}
                  >
                    <div className="text-lg font-extrabold">{l.id}</div>
                    <div className="text-[10px] opacity-75 truncate">{isAr ? l.titleAr : l.titleEn}</div>
                    <div className="flex justify-center gap-0.5 mt-1.5">
                      {[1, 2, 3].map((s) => (
                        <Icon key={s} name="star" size={12} filled={s <= st} className={s <= st ? 'text-[#fbbf24]' : 'text-white/20'} />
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
