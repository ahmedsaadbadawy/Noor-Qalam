import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';

const CW = 960;
const CH = 540;
const GRAVITY = 1520;
const MOVE_ACCEL = 2400;
const MAX_SPEED = 330;
const JUMP_VEL = 595;
const SLAM_VEL = 880;
const DASH_SPEED = 640;
const DASH_DURATION = 0.18;
const DASH_COOLDOWN = 0.85;

type OasisBiomeKey = 'terrace' | 'well' | 'court';

interface BiomeTheme {
  nameAr: string;
  nameEn: string;
  skyTop: string;
  skyBottom: string;
  hill: string;
  platBody: string;
  platTop: string;
}

const BIOMES: Record<OasisBiomeKey, BiomeTheme> = {
  terrace: {
    nameAr: 'شرفة الواحة',
    nameEn: 'Oasis Terrace',
    skyTop: '#064e3b',
    skyBottom: '#115e59',
    hill: '#042f2e',
    platBody: '#134e4a',
    platTop: '#5eead4',
  },
  well: {
    nameAr: 'بئر الياقوت',
    nameEn: 'Sapphire Well',
    skyTop: '#0c2340',
    skyBottom: '#1d4e89',
    hill: '#08182e',
    platBody: '#1e3a5f',
    platTop: '#7dd3fc',
  },
  court: {
    nameAr: 'الصحن الذهبي',
    nameEn: 'Golden Court',
    skyTop: '#3b1c32',
    skyBottom: '#9a3412',
    hill: '#271221',
    platBody: '#5b2140',
    platTop: '#fde047',
  },
};

interface PlatformDef { x: number; y: number; w: number; h: number; bounce?: boolean; moveX?: number; speed?: number }
interface SparkDef { x: number; y: number; range: number; speed: number }

interface BouncerLevel {
  id: number;
  biome: OasisBiomeKey;
  titleAr: string;
  titleEn: string;
  spawn: { x: number; y: number };
  crown: { x: number; y: number };
  platforms: PlatformDef[];
  beacons: Array<{ x: number; y: number }>;
  gems: Array<{ x: number; y: number }>;
  sparks: SparkDef[];
  xp: number;
}

const BOUNCER_LEVELS: BouncerLevel[] = [
  {
    id: 1, biome: 'terrace', titleAr: 'فوانيس الفناء', titleEn: 'Courtyard Beacons',
    spawn: { x: 90, y: 410 }, crown: { x: 480, y: 120 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 140, y: 345, w: 200, h: 24 },
      { x: 620, y: 345, w: 200, h: 24 },
      { x: 370, y: 215, w: 220, h: 24 },
    ],
    beacons: [{ x: 240, y: 315 }, { x: 720, y: 315 }, { x: 480, y: 440 }],
    gems: [{ x: 190, y: 300 }, { x: 770, y: 300 }, { x: 420, y: 170 }, { x: 540, y: 170 }],
    sparks: [{ x: 330, y: 444, range: 110, speed: 80 }],
    xp: 80,
  },
  {
    id: 2, biome: 'terrace', titleAr: 'الوثبة الأرضية', titleEn: 'Shockwave Slam',
    spawn: { x: 480, y: 410 }, crown: { x: 480, y: 110 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 80, y: 365, w: 120, h: 22, bounce: true },
      { x: 760, y: 365, w: 120, h: 22, bounce: true },
      { x: 270, y: 240, w: 420, h: 24 },
    ],
    beacons: [{ x: 140, y: 440 }, { x: 820, y: 440 }, { x: 340, y: 210 }, { x: 620, y: 210 }],
    gems: [{ x: 140, y: 220 }, { x: 820, y: 220 }, { x: 480, y: 195 }, { x: 310, y: 420 }, { x: 650, y: 420 }],
    sparks: [{ x: 480, y: 214, range: 140, speed: 95 }, { x: 290, y: 444, range: 95, speed: 85 }],
    xp: 95,
  },
  {
    id: 3, biome: 'terrace', titleAr: 'الأروقة المزدوجة', titleEn: 'Twin Arcades',
    spawn: { x: 75, y: 410 }, crown: { x: 870, y: 110 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 170, y: 365, w: 160, h: 22, moveX: 60, speed: 1.6 },
      { x: 440, y: 275, w: 160, h: 22, bounce: true },
      { x: 740, y: 195, w: 200, h: 24 },
      { x: 40, y: 210, w: 190, h: 24 },
    ],
    beacons: [{ x: 135, y: 180 }, { x: 320, y: 440 }, { x: 650, y: 440 }, { x: 800, y: 165 }],
    gems: [{ x: 250, y: 320 }, { x: 520, y: 160 }, { x: 480, y: 420 }, { x: 80, y: 160 }],
    sparks: [{ x: 480, y: 444, range: 180, speed: 105 }, { x: 840, y: 169, range: 65, speed: 80 }],
    xp: 115,
  },
  {
    id: 4, biome: 'terrace', titleAr: 'برج النبع', titleEn: 'Spring Spire',
    spawn: { x: 480, y: 160 }, crown: { x: 480, y: 400 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 390, y: 210, w: 180, h: 24 },
      { x: 110, y: 325, w: 170, h: 24 },
      { x: 680, y: 325, w: 170, h: 24 },
      { x: 295, y: 410, w: 95, h: 22, bounce: true },
      { x: 570, y: 410, w: 95, h: 22, bounce: true },
    ],
    beacons: [{ x: 195, y: 295 }, { x: 765, y: 295 }, { x: 120, y: 440 }, { x: 840, y: 440 }],
    gems: [{ x: 195, y: 245 }, { x: 765, y: 245 }, { x: 342, y: 280 }, { x: 618, y: 280 }],
    sparks: [{ x: 200, y: 444, range: 90, speed: 100 }, { x: 760, y: 444, range: 90, speed: 100 }],
    xp: 135,
  },
  {
    id: 5, biome: 'terrace', titleAr: 'حديقة المرجان', titleEn: 'Garden of Sparks',
    spawn: { x: 80, y: 410 }, crown: { x: 480, y: 95 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 200, y: 380, w: 100, h: 22, bounce: true },
      { x: 660, y: 380, w: 100, h: 22, bounce: true },
      { x: 340, y: 285, w: 280, h: 24 },
      { x: 50, y: 190, w: 170, h: 24 },
      { x: 740, y: 190, w: 170, h: 24 },
      { x: 390, y: 155, w: 180, h: 24 },
    ],
    beacons: [{ x: 135, y: 160 }, { x: 825, y: 160 }, { x: 480, y: 255 }, { x: 260, y: 440 }, { x: 700, y: 440 }],
    gems: [{ x: 250, y: 260 }, { x: 710, y: 260 }, { x: 480, y: 420 }, { x: 135, y: 120 }, { x: 825, y: 120 }],
    sparks: [{ x: 480, y: 444, range: 175, speed: 115 }, { x: 480, y: 259, range: 95, speed: 105 }],
    xp: 160,
  },
  {
    id: 6, biome: 'well', titleAr: 'قاعات اللازورد', titleEn: 'Azure Halls',
    spawn: { x: 85, y: 410 }, crown: { x: 870, y: 120 },
    platforms: [
      { x: 0, y: 470, w: 290, h: 70 },
      { x: 370, y: 470, w: 220, h: 70 },
      { x: 670, y: 470, w: 290, h: 70 },
      { x: 270, y: 345, w: 110, h: 22, bounce: true },
      { x: 580, y: 345, w: 110, h: 22, bounce: true },
      { x: 380, y: 215, w: 200, h: 22, moveX: 80, speed: 1.9 },
      { x: 760, y: 185, w: 180, h: 24 },
      { x: 20, y: 205, w: 170, h: 24 },
    ],
    beacons: [{ x: 105, y: 175 }, { x: 480, y: 440 }, { x: 810, y: 440 }, { x: 820, y: 155 }],
    gems: [{ x: 325, y: 230 }, { x: 635, y: 230 }, { x: 480, y: 170 }, { x: 170, y: 425 }],
    sparks: [{ x: 480, y: 444, range: 80, speed: 115 }, { x: 810, y: 444, range: 95, speed: 120 }],
    xp: 185,
  },
  {
    id: 7, biome: 'well', titleAr: 'الجسر المتحرك', titleEn: 'Shifting Bridges',
    spawn: { x: 80, y: 410 }, crown: { x: 480, y: 95 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 150, y: 350, w: 150, h: 22, moveX: 70, speed: 2.0 },
      { x: 660, y: 350, w: 150, h: 22, moveX: -70, speed: 2.0 },
      { x: 415, y: 300, w: 130, h: 22, bounce: true },
      { x: 40, y: 190, w: 165, h: 24 },
      { x: 755, y: 190, w: 165, h: 24 },
      { x: 390, y: 155, w: 180, h: 24 },
    ],
    beacons: [{ x: 120, y: 160 }, { x: 840, y: 160 }, { x: 210, y: 440 }, { x: 480, y: 440 }, { x: 750, y: 440 }],
    gems: [{ x: 225, y: 305 }, { x: 735, y: 305 }, { x: 480, y: 205 }, { x: 120, y: 120 }, { x: 840, y: 120 }],
    sparks: [{ x: 300, y: 444, range: 130, speed: 125 }, { x: 660, y: 444, range: 130, speed: 125 }],
    xp: 210,
  },
  {
    id: 8, biome: 'well', titleAr: 'ساحة الياقوت', titleEn: 'Sapphire Arena',
    spawn: { x: 480, y: 410 }, crown: { x: 480, y: 95 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 70, y: 385, w: 100, h: 22, bounce: true },
      { x: 790, y: 385, w: 100, h: 22, bounce: true },
      { x: 220, y: 265, w: 180, h: 24 },
      { x: 560, y: 265, w: 180, h: 24 },
      { x: 390, y: 155, w: 180, h: 24 },
    ],
    beacons: [{ x: 120, y: 440 }, { x: 840, y: 440 }, { x: 310, y: 235 }, { x: 650, y: 235 }, { x: 480, y: 440 }],
    gems: [{ x: 120, y: 235 }, { x: 840, y: 235 }, { x: 310, y: 195 }, { x: 650, y: 195 }, { x: 480, y: 110 }],
    sparks: [{ x: 290, y: 444, range: 110, speed: 130 }, { x: 670, y: 444, range: 110, speed: 130 }, { x: 310, y: 239, range: 65, speed: 105 }, { x: 650, y: 239, range: 65, speed: 105 }],
    xp: 235,
  },
  {
    id: 9, biome: 'well', titleAr: 'قنوات الصدى', titleEn: 'Echo Aqueduct',
    spawn: { x: 70, y: 140 }, crown: { x: 870, y: 115 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 15, y: 205, w: 155, h: 24 },
      { x: 790, y: 185, w: 155, h: 24 },
      { x: 240, y: 315, w: 140, h: 22, moveX: 75, speed: 2.2 },
      { x: 580, y: 315, w: 140, h: 22, moveX: -75, speed: 2.2 },
      { x: 425, y: 405, w: 110, h: 22, bounce: true },
    ],
    beacons: [{ x: 155, y: 440 }, { x: 805, y: 440 }, { x: 480, y: 205 }, { x: 85, y: 175 }, { x: 840, y: 155 }],
    gems: [{ x: 310, y: 270 }, { x: 650, y: 270 }, { x: 480, y: 130 }, { x: 330, y: 420 }, { x: 630, y: 420 }],
    sparks: [{ x: 250, y: 444, range: 115, speed: 135 }, { x: 710, y: 444, range: 115, speed: 135 }],
    xp: 265,
  },
  {
    id: 10, biome: 'well', titleAr: 'أعماق الفيروز', titleEn: 'Turquoise Vault',
    spawn: { x: 480, y: 220 }, crown: { x: 480, y: 90 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 375, y: 275, w: 210, h: 24 },
      { x: 110, y: 385, w: 110, h: 22, bounce: true },
      { x: 740, y: 385, w: 110, h: 22, bounce: true },
      { x: 25, y: 200, w: 165, h: 24 },
      { x: 770, y: 200, w: 165, h: 24 },
      { x: 390, y: 145, w: 180, h: 24 },
    ],
    beacons: [{ x: 105, y: 170 }, { x: 855, y: 170 }, { x: 290, y: 440 }, { x: 670, y: 440 }, { x: 480, y: 440 }],
    gems: [{ x: 165, y: 270 }, { x: 795, y: 270 }, { x: 480, y: 230 }, { x: 105, y: 120 }, { x: 855, y: 120 }],
    sparks: [{ x: 300, y: 444, range: 140, speed: 140 }, { x: 660, y: 444, range: 140, speed: 140 }, { x: 480, y: 249, range: 75, speed: 125 }],
    xp: 295,
  },
  {
    id: 11, biome: 'court', titleAr: 'شرفات الذهب', titleEn: 'Gilded Terraces',
    spawn: { x: 75, y: 410 }, crown: { x: 870, y: 105 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 170, y: 390, w: 100, h: 22, bounce: true },
      { x: 430, y: 315, w: 100, h: 22, bounce: true },
      { x: 690, y: 390, w: 100, h: 22, bounce: true },
      { x: 20, y: 195, w: 175, h: 24 },
      { x: 365, y: 165, w: 230, h: 22, moveX: 70, speed: 2.3 },
      { x: 765, y: 175, w: 175, h: 24 },
    ],
    beacons: [{ x: 105, y: 165 }, { x: 480, y: 440 }, { x: 840, y: 145 }, { x: 295, y: 440 }, { x: 665, y: 440 }],
    gems: [{ x: 220, y: 255 }, { x: 480, y: 120 }, { x: 740, y: 255 }, { x: 105, y: 125 }, { x: 840, y: 110 }],
    sparks: [{ x: 330, y: 444, range: 110, speed: 145 }, { x: 630, y: 444, range: 110, speed: 145 }, { x: 480, y: 139, range: 70, speed: 120 }],
    xp: 330,
  },
  {
    id: 12, biome: 'court', titleAr: 'قصر الشهب', titleEn: 'Meteor Court',
    spawn: { x: 480, y: 410 }, crown: { x: 480, y: 88 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 140, y: 375, w: 160, h: 22, moveX: 55, speed: 2.4 },
      { x: 660, y: 375, w: 160, h: 22, moveX: -55, speed: 2.4 },
      { x: 420, y: 350, w: 120, h: 22, bounce: true },
      { x: 20, y: 205, w: 170, h: 24 },
      { x: 770, y: 205, w: 170, h: 24 },
      { x: 390, y: 150, w: 180, h: 24 },
    ],
    beacons: [{ x: 105, y: 175 }, { x: 855, y: 175 }, { x: 100, y: 440 }, { x: 860, y: 440 }, { x: 480, y: 440 }, { x: 480, y: 120 }],
    gems: [{ x: 220, y: 310 }, { x: 740, y: 310 }, { x: 480, y: 230 }, { x: 105, y: 130 }, { x: 855, y: 130 }],
    sparks: [{ x: 260, y: 444, range: 130, speed: 150 }, { x: 700, y: 444, range: 130, speed: 150 }, { x: 105, y: 179, range: 60, speed: 125 }, { x: 855, y: 179, range: 60, speed: 125 }],
    xp: 370,
  },
  {
    id: 13, biome: 'court', titleAr: 'ميدان الصاعقة', titleEn: 'Thunderground',
    spawn: { x: 85, y: 410 }, crown: { x: 875, y: 405 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 130, y: 390, w: 95, h: 22, bounce: true },
      { x: 330, y: 390, w: 95, h: 22, bounce: true },
      { x: 535, y: 390, w: 95, h: 22, bounce: true },
      { x: 735, y: 390, w: 95, h: 22, bounce: true },
      { x: 190, y: 215, w: 190, h: 24 },
      { x: 580, y: 215, w: 190, h: 24 },
      { x: 390, y: 125, w: 180, h: 24 },
    ],
    beacons: [{ x: 285, y: 185 }, { x: 675, y: 185 }, { x: 480, y: 95 }, { x: 260, y: 440 }, { x: 480, y: 440 }, { x: 700, y: 440 }],
    gems: [{ x: 175, y: 290 }, { x: 375, y: 290 }, { x: 580, y: 290 }, { x: 780, y: 290 }, { x: 480, y: 210 }],
    sparks: [{ x: 285, y: 189, range: 65, speed: 135 }, { x: 675, y: 189, range: 65, speed: 135 }, { x: 480, y: 444, range: 210, speed: 155 }],
    xp: 410,
  },
  {
    id: 14, biome: 'court', titleAr: 'قبة الفوانيس الستة', titleEn: 'Six Lantern Dome',
    spawn: { x: 480, y: 410 }, crown: { x: 480, y: 95 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 75, y: 375, w: 105, h: 22, bounce: true },
      { x: 780, y: 375, w: 105, h: 22, bounce: true },
      { x: 250, y: 315, w: 150, h: 22, moveX: 55, speed: 2.5 },
      { x: 560, y: 315, w: 150, h: 22, moveX: -55, speed: 2.5 },
      { x: 35, y: 185, w: 165, h: 24 },
      { x: 760, y: 185, w: 165, h: 24 },
      { x: 385, y: 160, w: 190, h: 24 },
    ],
    beacons: [{ x: 115, y: 155 }, { x: 845, y: 155 }, { x: 245, y: 440 }, { x: 715, y: 440 }, { x: 480, y: 440 }, { x: 480, y: 130 }],
    gems: [{ x: 125, y: 245 }, { x: 835, y: 245 }, { x: 325, y: 265 }, { x: 635, y: 265 }, { x: 480, y: 225 }],
    sparks: [{ x: 240, y: 444, range: 130, speed: 155 }, { x: 720, y: 444, range: 130, speed: 155 }, { x: 480, y: 134, range: 65, speed: 135 }],
    xp: 455,
  },
  {
    id: 15, biome: 'court', titleAr: 'عرش الجوهرة الكبرى', titleEn: 'Crown of the Oasis',
    spawn: { x: 80, y: 410 }, crown: { x: 480, y: 85 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 155, y: 390, w: 95, h: 22, bounce: true },
      { x: 710, y: 390, w: 95, h: 22, bounce: true },
      { x: 365, y: 340, w: 230, h: 22, moveX: 85, speed: 2.6 },
      { x: 25, y: 205, w: 165, h: 24 },
      { x: 770, y: 205, w: 165, h: 24 },
      { x: 385, y: 145, w: 190, h: 24 },
      { x: 245, y: 255, w: 95, h: 22, bounce: true },
      { x: 620, y: 255, w: 95, h: 22, bounce: true },
    ],
    beacons: [{ x: 105, y: 175 }, { x: 855, y: 175 }, { x: 280, y: 440 }, { x: 680, y: 440 }, { x: 480, y: 440 }, { x: 480, y: 115 }],
    gems: [{ x: 202, y: 270 }, { x: 758, y: 270 }, { x: 292, y: 150 }, { x: 668, y: 150 }, { x: 480, y: 280 }, { x: 105, y: 120 }],
    sparks: [
      { x: 280, y: 444, range: 130, speed: 160 },
      { x: 680, y: 444, range: 130, speed: 160 },
      { x: 480, y: 314, range: 85, speed: 140 },
      { x: 480, y: 119, range: 65, speed: 140 },
    ],
    xp: 600,
  },
];

interface Particle { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number }
interface Wave { x: number; y: number; r: number; maxR: number; life: number; color: string }
interface FloatingText { x: number; y: number; text: string; life: number; color: string }

const STORAGE_KEY = 'noor_oasis_bouncer_v1';

interface BouncerProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
}

function loadProgress(): BouncerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BouncerProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestScore: {} };
}

export const OasisBouncer: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<BouncerProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState(0);
  const [mode, setMode] = useState<'playing' | 'won' | 'lost' | 'levels'>('playing');
  const [hud, setHud] = useState({ score: 0, hp: 3, beacons: 0, totalBeacons: 3, dashReady: 1, crownReady: false });
  const [earnedStars, setEarnedStars] = useState(0);

  const inputRef = useRef({ left: false, right: false, jumpQueued: false, slamQueued: false, dashQueued: false });
  const levelRef = useRef<BouncerLevel>(BOUNCER_LEVELS[0]);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const gameRef = useRef({
    px: 90, py: 410, vx: 0, vy: 0,
    facing: 1,
    onGround: false,
    jumpsLeft: 2,
    slamming: false,
    hp: 3,
    invuln: 0,
    dashTimer: 0,
    dashCooldown: 0,
    squashX: 1, squashY: 1,
    smileTimer: 0,
    blinkTimer: 2.2,
    time: 0,
    shake: 0,
    score: 0,
    lit: [] as boolean[],
    gemsCollected: [] as boolean[],
    sparks: [] as Array<{ x: number; y: number; baseX: number; dir: number; range: number; speed: number; alive: boolean; respawn: number }>,
    ribbon: [] as Array<{ x: number; y: number }>,
    particles: [] as Particle[],
    waves: [] as Wave[],
    popups: [] as FloatingText[],
  });

  const spawnBurst = (x: number, y: number, color: string, count = 14) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 210;
      g.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 60,
        life: 0.45 + Math.random() * 0.35, maxLife: 0.8, color, size: 3 + Math.random() * 4,
      });
    }
  };

  const resetLevel = useCallback((idx: number) => {
    const lvl = BOUNCER_LEVELS[idx];
    levelRef.current = lvl;
    setLevelIdx(idx);
    const g = gameRef.current;
    g.px = lvl.spawn.x;
    g.py = lvl.spawn.y;
    g.vx = 0;
    g.vy = 0;
    g.facing = 1;
    g.onGround = false;
    g.jumpsLeft = 2;
    g.slamming = false;
    g.hp = 3;
    g.invuln = 0.6;
    g.dashTimer = 0;
    g.dashCooldown = 0;
    g.squashX = 1;
    g.squashY = 1;
    g.smileTimer = 0;
    g.time = 0;
    g.shake = 0;
    g.score = 0;
    g.lit = lvl.beacons.map(() => false);
    g.gemsCollected = lvl.gems.map(() => false);
    g.sparks = lvl.sparks.map((s) => ({
      x: s.x, y: s.y, baseX: s.x, dir: 1, range: s.range, speed: s.speed, alive: true, respawn: 0,
    }));
    g.ribbon = Array.from({ length: 7 }, () => ({ x: lvl.spawn.x, y: lvl.spawn.y }));
    g.particles = [];
    g.waves = [];
    g.popups = [];
    setHud({ score: 0, hp: 3, beacons: 0, totalBeacons: lvl.beacons.length, dashReady: 1, crownReady: false });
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
      if (k === 'arrowup' || k === 'w' || k === ' ') inputRef.current.jumpQueued = true;
      if (k === 'arrowdown' || k === 's') inputRef.current.slamQueued = true;
      if (k === 'shift' || k === 'k' || k === 'x') inputRef.current.dashQueued = true;
      if (k === 'r') resetLevel(levelIdx);
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') inputRef.current.left = false;
      if (k === 'arrowright' || k === 'd') inputRef.current.right = false;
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

    const getPlat = (p: PlatformDef, t: number) => ({
      x: p.x + (p.moveX ? Math.sin(t * (p.speed || 1.6)) * p.moveX : 0),
      y: p.y,
      w: p.w,
      h: p.h,
      bounce: p.bounce,
    });

    const tick = (now: number) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;
      const g = gameRef.current;
      const lvl = levelRef.current;
      const biome = BIOMES[lvl.biome];

      if (modeRef.current === 'playing') {
        g.time += dt;
        g.invuln = Math.max(0, g.invuln - dt);
        g.dashCooldown = Math.max(0, g.dashCooldown - dt);
        g.smileTimer = Math.max(0, g.smileTimer - dt);
        g.shake = Math.max(0, g.shake - dt * 20);
        g.blinkTimer -= dt;
        if (g.blinkTimer < -0.14) g.blinkTimer = 2.4 + Math.random() * 2;
        g.squashX += (1 - g.squashX) * Math.min(1, dt * 13);
        g.squashY += (1 - g.squashY) * Math.min(1, dt * 13);

        // Dash
        if (inputRef.current.dashQueued) {
          inputRef.current.dashQueued = false;
          if (g.dashCooldown <= 0 && g.dashTimer <= 0) {
            g.dashTimer = DASH_DURATION;
            g.dashCooldown = DASH_COOLDOWN;
            g.slamming = false;
            g.vx = g.facing * DASH_SPEED;
            g.vy = 0;
            g.squashX = 1.4;
            g.squashY = 0.7;
            playSound('dash');
            spawnBurst(g.px, g.py, '#5eead4', 12);
          }
        }

        // Ground-Slam!
        if (inputRef.current.slamQueued) {
          inputRef.current.slamQueued = false;
          if (!g.onGround && !g.slamming) {
            g.slamming = true;
            g.dashTimer = 0;
            g.vx *= 0.2;
            g.vy = SLAM_VEL;
            g.squashX = 0.65;
            g.squashY = 1.45;
            playSound('dash');
          }
        }

        if (g.dashTimer > 0) {
          g.dashTimer -= dt;
        } else {
          const dir = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
          if (dir !== 0) {
            g.facing = dir;
            g.vx += dir * MOVE_ACCEL * dt;
            g.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, g.vx));
          } else {
            g.vx *= Math.pow(0.001, dt);
            if (Math.abs(g.vx) < 8) g.vx = 0;
          }
          g.vy += GRAVITY * dt;
          g.vy = Math.min(920, g.vy);
        }

        if (inputRef.current.jumpQueued) {
          inputRef.current.jumpQueued = false;
          if (g.jumpsLeft > 0) {
            const isDouble = !g.onGround;
            g.vy = isDouble ? -JUMP_VEL * 0.94 : -JUMP_VEL;
            g.jumpsLeft -= 1;
            g.onGround = false;
            g.slamming = false;
            g.dashTimer = 0;
            g.squashX = 0.76;
            g.squashY = 1.3;
            playSound('jump');
            spawnBurst(g.px, g.py + 22, isDouble ? '#fde047' : '#5eead4', 8);
          }
        }

        const prevY = g.py;
        g.px += g.vx * dt;
        g.py += g.vy * dt;
        if (g.px < 26) { g.px = 26; g.vx = Math.max(0, g.vx); }
        if (g.px > CW - 26) { g.px = CW - 26; g.vx = Math.min(0, g.vx); }
        if (g.py < 26) { g.py = 26; g.vy = Math.max(0, g.vy); }

        const radius = 22;
        let landed = false;
        for (const pDef of lvl.platforms) {
          const p = getPlat(pDef, g.time);
          if (
            g.vy >= 0 &&
            g.px + radius * 0.75 > p.x &&
            g.px - radius * 0.75 < p.x + p.w &&
            prevY + radius <= p.y + 20 &&
            g.py + radius >= p.y
          ) {
            g.py = p.y - radius;
            const wasSlam = g.slamming;
            g.slamming = false;

            if (wasSlam) {
              // Massive shockwave blast on slam landing!
              g.shake = 9;
              g.squashX = 1.5;
              g.squashY = 0.58;
              playSound('match');
              g.waves.push({ x: g.px, y: p.y, r: 16, maxR: 155, life: 0.42, color: '#fde047' });
              spawnBurst(g.px, p.y, '#5eead4', 20);

              // Shockwave defeats nearby sparks & lights nearby beacons!
              g.sparks.forEach((sp) => {
                if (sp.alive && Math.hypot(sp.x - g.px, sp.y - p.y) < 155) {
                  sp.alive = false;
                  sp.respawn = 5.5;
                  g.score += 200;
                  g.smileTimer = 0.85;
                  spawnBurst(sp.x, sp.y, '#e879f9', 18);
                  g.popups.push({ x: sp.x, y: sp.y - 18, text: 'SLAM +200!', life: 0.9, color: '#fde047' });
                }
              });
              lvl.beacons.forEach((b, i) => {
                if (!g.lit[i] && Math.hypot(b.x - g.px, b.y - p.y) < 135) {
                  g.lit[i] = true;
                  g.score += 180;
                  g.smileTimer = 1.0;
                  spawnBurst(b.x, b.y, '#fde047', 18);
                  g.popups.push({ x: b.x, y: b.y - 24, text: isAr ? 'أُضيء!' : 'LIT!', life: 0.9, color: '#fde047' });
                }
              });
            }

            if (p.bounce) {
              g.vy = -JUMP_VEL * (wasSlam ? 1.55 : 1.38);
              g.jumpsLeft = 2;
              g.squashX = 0.65;
              g.squashY = 1.44;
              g.shake = Math.max(g.shake, 4);
              playSound('jump');
              spawnBurst(g.px, p.y, '#5eead4', 14);
            } else {
              if (!g.onGround && !wasSlam && g.vy > 180) {
                g.squashX = 1.25;
                g.squashY = 0.78;
              }
              g.vy = 0;
              g.onGround = true;
              g.jumpsLeft = 2;
              landed = true;
            }
          }
        }
        if (!landed && g.vy !== 0) g.onGround = false;

        if (g.py > CH + 60) {
          g.hp -= 1;
          g.shake = 7;
          playSound('hit');
          if (g.hp <= 0) setMode('lost');
          else {
            g.px = lvl.spawn.x;
            g.py = lvl.spawn.y;
            g.vx = 0;
            g.vy = 0;
            g.invuln = 1.2;
          }
        }

        // Light up Lantern Beacons
        lvl.beacons.forEach((b, i) => {
          if (!g.lit[i] && Math.hypot(g.px - b.x, g.py - b.y) < 46) {
            g.lit[i] = true;
            g.score += 180;
            g.smileTimer = 0.95;
            g.shake = 3;
            playSound('match');
            g.waves.push({ x: b.x, y: b.y, r: 10, maxR: 75, life: 0.38, color: '#fde047' });
            spawnBurst(b.x, b.y, '#fde047', 18);
            g.popups.push({ x: b.x, y: b.y - 24, text: isAr ? 'نور! +180' : 'LIT! +180', life: 0.9, color: '#fde047' });
          }
        });

        // Collect bonus Star Gems
        lvl.gems.forEach((gm, i) => {
          if (g.gemsCollected[i]) return;
          if (Math.hypot(g.px - gm.x, g.py - gm.y) < 36) {
            g.gemsCollected[i] = true;
            g.score += 100;
            g.smileTimer = 0.7;
            playSound('coin');
            spawnBurst(gm.x, gm.y, '#5eead4', 12);
            g.popups.push({ x: gm.x, y: gm.y - 12, text: '+100', life: 0.75, color: '#5eead4' });
          }
        });

        // Shadow Sparks
        for (const sp of g.sparks) {
          if (!sp.alive) {
            sp.respawn -= dt;
            if (sp.respawn <= 0) sp.alive = true;
            continue;
          }
          sp.x += sp.dir * sp.speed * dt;
          if (sp.x > sp.baseX + sp.range) sp.dir = -1;
          if (sp.x < sp.baseX - sp.range) sp.dir = 1;

          if (Math.hypot(g.px - sp.x, g.py - sp.y) < 38) {
            if (g.dashTimer > 0 || g.slamming || (g.vy > 120 && g.py < sp.y - 6)) {
              sp.alive = false;
              sp.respawn = 5.5;
              g.vy = g.dashTimer > 0 ? g.vy : -JUMP_VEL * 0.78;
              g.score += 160;
              g.smileTimer = 0.85;
              g.shake = 5;
              playSound('match');
              spawnBurst(sp.x, sp.y, '#e879f9', 18);
              g.popups.push({ x: sp.x, y: sp.y - 16, text: '+160!', life: 0.85, color: '#f0abfc' });
            } else if (g.invuln <= 0) {
              g.hp -= 1;
              g.invuln = 1.4;
              g.vy = -340;
              g.vx = (g.px < sp.x ? -1 : 1) * 260;
              g.shake = 8;
              playSound('hit');
              spawnBurst(g.px, g.py, '#fb7185', 14);
              if (g.hp <= 0) setMode('lost');
            }
          }
        }

        // Star Crown Goal
        const crownReady = g.lit.every(Boolean);
        if (crownReady && Math.hypot(g.px - lvl.crown.x, g.py - lvl.crown.y) < 48) {
          const allGems = g.gemsCollected.every(Boolean);
          const stars = allGems && g.hp >= 2 ? 3 : g.hp >= 2 ? 2 : 1;
          setEarnedStars(stars);
          setMode('won');
          playSound('success');
          spawnBurst(lvl.crown.x, lvl.crown.y, '#fde047', 30);
          setProgress((prev) => {
            const next: BouncerProgress = {
              stars: { ...prev.stars, [lvl.id]: Math.max(prev.stars[lvl.id] || 0, stars) },
              bestScore: { ...prev.bestScore, [lvl.id]: Math.max(prev.bestScore[lvl.id] || 0, g.score) },
            };
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
            return next;
          });
          addXp(lvl.xp);
        }

        // Silk ribbon
        g.ribbon[0].x = g.px - g.facing * 12;
        g.ribbon[0].y = g.py + 2;
        for (let i = 1; i < g.ribbon.length; i++) {
          const prev = g.ribbon[i - 1];
          const cur = g.ribbon[i];
          cur.x += (prev.x - g.facing * 6 - cur.x) * Math.min(1, dt * 16);
          cur.y += (prev.y + Math.sin(g.time * 10 + i) * 3 - cur.y) * Math.min(1, dt * 14);
        }

        g.particles = g.particles.filter((p) => {
          p.life -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 350 * dt;
          return p.life > 0;
        });
        g.waves = g.waves.filter((w) => {
          w.life -= dt;
          w.r += (w.maxR - w.r) * Math.min(1, dt * 11);
          return w.life > 0;
        });
        g.popups = g.popups.filter((f) => {
          f.life -= dt;
          f.y -= 48 * dt;
          return f.life > 0;
        });

        hudTimer += dt;
        if (hudTimer > 0.08) {
          hudTimer = 0;
          setHud({
            score: g.score,
            hp: g.hp,
            beacons: g.lit.filter(Boolean).length,
            totalBeacons: lvl.beacons.length,
            dashReady: Math.max(0, 1 - g.dashCooldown / DASH_COOLDOWN),
            crownReady,
          });
        }
      }

      // === RENDER ===
      ctx.save();
      if (g.shake > 0.2) ctx.translate((Math.random() - 0.5) * g.shake * 1.4, (Math.random() - 0.5) * g.shake * 1.4);

      const sky = ctx.createLinearGradient(0, 0, 0, CH);
      sky.addColorStop(0, biome.skyTop);
      sky.addColorStop(1, biome.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CW, CH);

      // Decorative Islamic arch hills
      ctx.fillStyle = biome.hill;
      ctx.beginPath();
      ctx.moveTo(0, CH);
      ctx.lineTo(0, 385);
      for (let x = 0; x <= CW; x += 120) ctx.quadraticCurveTo(x + 60, 315, x + 120, 385);
      ctx.lineTo(CW, CH);
      ctx.closePath();
      ctx.fill();

      // Twinkling stars
      for (let i = 0; i < 24; i++) {
        const sx = (i * 197 + 29) % CW;
        const sy = (i * 83 + 21) % 240;
        ctx.fillStyle = `rgba(254,243,199,${0.2 + 0.55 * Math.abs(Math.sin(g.time * 1.8 + i))})`;
        ctx.beginPath(); ctx.arc(sx, sy, i % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
      }

      // Platforms
      for (const pDef of lvl.platforms) {
        const p = getPlat(pDef, g.time);
        ctx.fillStyle = p.bounce ? '#0f766e' : biome.platBody;
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 10); ctx.fill();
        ctx.fillStyle = p.bounce ? '#2dd4bf' : biome.platTop;
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, 8, [10, 10, 2, 2]); ctx.fill();
        if (p.bounce) {
          ctx.strokeStyle = '#99f6e4';
          ctx.lineWidth = 2.5;
          const pulse = Math.sin(g.time * 6) * 3;
          ctx.beginPath();
          ctx.moveTo(p.x + 16, p.y - 4 + pulse);
          ctx.quadraticCurveTo(p.x + p.w / 2, p.y - 13 + pulse, p.x + p.w - 16, p.y - 4 + pulse);
          ctx.stroke();
        }
      }

      // Lantern Beacons
      lvl.beacons.forEach((b, i) => {
        const lit = g.lit[i];
        ctx.save();
        ctx.translate(b.x, b.y);
        if (lit) {
          const glow = ctx.createRadialGradient(0, -10, 5, 0, -10, 58);
          glow.addColorStop(0, 'rgba(253,224,71,0.65)');
          glow.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -10, 58, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#475569';
        ctx.fillRect(-5, 0, 10, 30);
        ctx.fillStyle = lit ? '#fde047' : '#334155';
        ctx.strokeStyle = lit ? '#fef9c3' : '#64748b';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-14, -24, 28, 28, 9); ctx.fill(); ctx.stroke();
        if (lit) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(0, -10 + Math.sin(g.time * 8 + i) * 2, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      // Bonus Gems
      lvl.gems.forEach((gm, i) => {
        if (g.gemsCollected[i]) return;
        const gy = gm.y + Math.sin(g.time * 4.5 + i) * 5;
        ctx.save();
        ctx.translate(gm.x, gy);
        ctx.fillStyle = '#5eead4';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(10, 0); ctx.lineTo(0, 13); ctx.lineTo(-10, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      // Star Crown Exit
      const crownReady = g.lit.every(Boolean);
      ctx.save();
      ctx.translate(lvl.crown.x, lvl.crown.y + Math.sin(g.time * 3.5) * 6);
      if (crownReady) {
        const cg = ctx.createRadialGradient(0, 0, 8, 0, 0, 62);
        cg.addColorStop(0, 'rgba(253,224,71,0.72)');
        cg.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.globalAlpha = 0.28;
      }
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, 14); ctx.lineTo(-26, -12); ctx.lineTo(-10, 0);
      ctx.lineTo(0, -20); ctx.lineTo(10, 0); ctx.lineTo(26, -12); ctx.lineTo(22, 14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Shadow Sparks
      for (const sp of g.sparks) {
        if (!sp.alive) continue;
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.rotate(-g.time * 6);
        ctx.fillStyle = '#581c87';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 === 0 ? 22 : 11;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Shockwave rings
      for (const w of g.waves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, w.life * 2.2);
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Ribbon trail
      if (g.ribbon.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(g.ribbon[0].x, g.ribbon[0].y);
        for (let i = 1; i < g.ribbon.length; i++) ctx.lineTo(g.ribbon[i].x, g.ribbon[i].y);
        ctx.stroke();
        ctx.restore();
      }

      // === ANIMATED EMERALD ASTROLABE ORB HERO ===
      if (!(g.invuln > 0 && Math.floor(g.time * 16) % 2 === 0)) {
        ctx.save();
        ctx.translate(g.px, g.py);
        ctx.scale(g.squashX, g.squashY);

        const hg = ctx.createRadialGradient(0, 0, 8, 0, 0, g.slamming ? 70 : 50);
        hg.addColorStop(0, g.slamming ? 'rgba(253,224,71,0.85)' : 'rgba(94,234,212,0.52)');
        hg.addColorStop(1, 'rgba(94,234,212,0)');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI * 2); ctx.fill();

        // Spinning golden astrolabe ring
        ctx.save();
        ctx.rotate(g.time * 2.5);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 29, 12, 0.35, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();

        // Jewel core orb
        const og = ctx.createRadialGradient(-6, -8, 3, 0, 0, 22);
        og.addColorStop(0, '#ecfdf5');
        og.addColorStop(0.45, '#2dd4bf');
        og.addColorStop(1, '#047857');
        ctx.fillStyle = og;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Expressive eyes
        const ox = g.facing * 4;
        if (g.smileTimer > 0) {
          ctx.strokeStyle = '#064e3b';
          ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.arc(ox - 6, 0, 4, Math.PI, 0); ctx.stroke();
          ctx.beginPath(); ctx.arc(ox + 6, 0, 4, Math.PI, 0); ctx.stroke();
        } else if (g.blinkTimer < 0) {
          ctx.strokeStyle = '#064e3b';
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(ox - 9, 0); ctx.lineTo(ox - 3, 0); ctx.moveTo(ox + 3, 0); ctx.lineTo(ox + 9, 0); ctx.stroke();
        } else {
          ctx.fillStyle = '#064e3b';
          ctx.beginPath(); ctx.ellipse(ox - 6, -1, 3.2, 4.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(ox + 6, -1, 3.2, 4.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ox - 5, -2.5, 1.3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ox + 7, -2.5, 1.3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      for (const p of g.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      ctx.font = 'bold 19px Cairo, sans-serif';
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
  }, [isAr, addXp]);

  const lvl = BOUNCER_LEVELS[levelIdx];
  const totalStarsEarned = Object.values(progress.stars).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#06241d] via-[#0b3838] to-[#081d22] text-[#f8f3e6] flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="border-b border-[#5eead4]/25 bg-black/30 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <button onClick={() => { playSound('click'); navigate('/'); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer">
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2dd4bf] to-[#059669] text-[#042f2e] flex items-center justify-center shadow-lg">
                <Icon name="stars" size={20} />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold text-[#5eead4] leading-tight">
                  {isAr ? 'وثبة الجوهرة' : 'Oasis Bouncer'}
                </h1>
                <p className="text-[11px] text-white/70">
                  {isAr ? `مرحلة ${lvl.id}/${BOUNCER_LEVELS.length} · ${totalStarsEarned} نجمة` : `Stage ${lvl.id}/${BOUNCER_LEVELS.length} · ${totalStarsEarned} stars`}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { playSound('click'); setMode('levels'); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#5eead4]/20 hover:bg-[#5eead4]/30 border border-[#5eead4]/40 text-[#5eead4] text-xs font-bold cursor-pointer">
              <Icon name="layers" size={15} />
              <span>{isAr ? `المراحل (${BOUNCER_LEVELS.length})` : `Levels (${BOUNCER_LEVELS.length})`}</span>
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
        <div className="w-full rounded-2xl bg-black/35 border border-[#5eead4]/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="font-extrabold text-white flex items-center gap-2">
            <span className="text-[#5eead4]">{isAr ? lvl.titleAr : lvl.titleEn}</span>
            <span className="text-white/45">·</span>
            <span className="text-[#fde047] text-xs">{isAr ? BIOMES[lvl.biome].nameAr : BIOMES[lvl.biome].nameEn}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`w-3.5 h-3.5 rounded-full ${i < hud.hp ? 'bg-rose-400 shadow-[0_0_8px_#fb7185]' : 'bg-white/20'}`} />
              ))}
            </div>
            <span className="flex items-center gap-1 font-bold text-[#fde047]">
              <Icon name="wb_sunny" size={15} />
              {hud.beacons}/{hud.totalBeacons}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${hud.crownReady ? 'bg-[#fde047]/25 border-[#fde047] text-[#fde047]' : 'bg-white/10 border-white/20 text-white/60'}`}>
              {hud.crownReady ? (isAr ? 'التاج جاهز!' : 'Crown Ready!') : isAr ? 'أضئ الفوانيس' : 'Light Beacons'}
            </span>
            <span className="font-mono font-extrabold text-white">{hud.score}</span>
          </div>
        </div>

        <div className="w-full rounded-3xl overflow-hidden border-2 border-[#5eead4]/45 shadow-2xl bg-black relative">
          <canvas ref={canvasRef} width={CW} height={CH} className="w-full h-auto block select-none" />
        </div>

        {/* Touch & Keyboard Controls */}
        <div className="w-full flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2" dir="ltr">
            <button
              onPointerDown={() => { inputRef.current.left = true; }}
              onPointerUp={() => { inputRef.current.left = false; }}
              onPointerLeave={() => { inputRef.current.left = false; }}
              className="w-13 h-12 rounded-2xl bg-white/15 active:bg-[#5eead4] active:text-[#042f2e] border border-white/20 flex items-center justify-center cursor-pointer touch-none"
            ><Icon name="arrow_back" size={22} /></button>
            <button
              onPointerDown={() => { inputRef.current.right = true; }}
              onPointerUp={() => { inputRef.current.right = false; }}
              onPointerLeave={() => { inputRef.current.right = false; }}
              className="w-13 h-12 rounded-2xl bg-white/15 active:bg-[#5eead4] active:text-[#042f2e] border border-white/20 flex items-center justify-center cursor-pointer touch-none"
            ><Icon name="arrow_forward" size={22} /></button>
          </div>

          <p className="hidden md:block text-xs text-white/65">
            {isAr ? 'A/D للحركة · Space قفز مزدوج · S/أسفل بالهواء للضربة الأرضية الصادمة · Shift اندفاع!' : 'A/D move · Space double-jump · S/Down midair to Ground-Slam · Shift dash!'}
          </p>

          <div className="flex items-center gap-2">
            <button onPointerDown={() => { inputRef.current.jumpQueued = true; }} className="px-4 h-12 rounded-2xl bg-[#5eead4]/25 border border-[#5eead4]/60 text-[#99f6e4] font-extrabold text-xs sm:text-sm flex items-center gap-1 cursor-pointer touch-none">
              <Icon name="arrow_upward" size={17} />
              <span>{isAr ? 'قفز' : 'Jump'}</span>
            </button>
            <button onPointerDown={() => { inputRef.current.slamQueued = true; }} className="px-4 h-12 rounded-2xl bg-[#fde047]/25 border border-[#fde047]/60 text-[#fef08a] font-extrabold text-xs sm:text-sm flex items-center gap-1 cursor-pointer touch-none">
              <Icon name="arrow_downward" size={17} />
              <span>{isAr ? 'ضربة' : 'Slam'}</span>
            </button>
            <button
              onPointerDown={() => { inputRef.current.dashQueued = true; }}
              className={`px-4 h-12 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center gap-1 border cursor-pointer touch-none ${
                hud.dashReady >= 1 ? 'bg-[#5eead4] text-[#042f2e] border-white shadow-lg' : 'bg-white/10 text-white/40 border-white/15'
              }`}
            >
              <Icon name="bolt" size={17} />
              <span>{isAr ? 'اندفاع' : 'Dash'}</span>
            </button>
            <button onClick={() => resetLevel(levelIdx)} className="w-11 h-12 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer">
              <Icon name="restart_alt" size={19} />
            </button>
          </div>
        </div>
      </main>

      {(mode === 'won' || mode === 'lost') && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#0e3f38] to-[#061e1c] border-2 border-[#5eead4]/60 p-6 text-center shadow-2xl">
            <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-xl mb-3 ${
              mode === 'won' ? 'bg-[#fde047] text-[#1c1404] animate-bounce' : 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
            }`}>
              <Icon name={mode === 'won' ? 'emoji_events' : 'refresh'} size={34} />
            </div>
            <h2 className="text-2xl font-extrabold text-[#5eead4]">
              {mode === 'won' ? (isAr ? 'حصدت تاج النور!' : 'Crown Claimed!') : isAr ? 'حاول مرة أخرى!' : 'Try Again!'}
            </h2>
            <p className="text-sm text-white/75 mt-1">{isAr ? `النتيجة: ${hud.score}` : `Score: ${hud.score}`}</p>
            {mode === 'won' && (
              <>
                <div className="flex justify-center gap-2 my-4">
                  {[1, 2, 3].map((s) => (
                    <Icon key={s} name="star" size={34} filled={s <= earnedStars} className={s <= earnedStars ? 'text-[#fbbf24]' : 'text-white/20'} />
                  ))}
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fde047]/20 text-[#fde047] text-sm font-bold mb-5">
                  <Icon name="auto_awesome" size={16} />
                  <span>+{lvl.xp} XP</span>
                </div>
              </>
            )}
            <div className="flex items-center justify-center gap-3 mt-4">
              <button onClick={() => resetLevel(levelIdx)} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm cursor-pointer">
                {isAr ? 'إعادة' : 'Replay'}
              </button>
              {mode === 'won' && levelIdx < BOUNCER_LEVELS.length - 1 && (
                <button onClick={() => resetLevel(levelIdx + 1)} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#5eead4] to-[#fde047] text-[#042f2e] font-extrabold text-sm shadow-lg cursor-pointer">
                  {isAr ? 'المرحلة التالية' : 'Next Stage'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === 'levels' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[82vh] overflow-y-auto rounded-3xl bg-[#072b28] border border-[#5eead4]/45 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#5eead4]">
                {isAr ? `مراحل وثبة الجوهرة (${BOUNCER_LEVELS.length})` : `Oasis Bouncer Stages (${BOUNCER_LEVELS.length})`}
              </h2>
              <button onClick={() => setMode('playing')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {BOUNCER_LEVELS.map((l, idx) => {
                const st = progress.stars[l.id] || 0;
                return (
                  <button
                    key={l.id}
                    onClick={() => { playSound('click'); resetLevel(idx); }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all hover:scale-105 ${
                      idx === levelIdx ? 'bg-[#5eead4]/25 border-[#5eead4] text-[#5eead4]' : st > 0 ? 'bg-[#fde047]/15 border-[#fde047]/40' : 'bg-white/5 border-white/15'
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
