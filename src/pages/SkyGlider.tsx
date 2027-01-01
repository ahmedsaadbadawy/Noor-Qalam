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
const MOVE_ACCEL = 1650;
const MAX_SPD = 365;
const DRAG = 0.045;
const FIRE_COOLDOWN = 0.24;

// Seamless Open World dimensions connecting all 3 sky realms
const WORLD_W = 3900;
const WORLD_H = 1100;

type SkyBiomeKey = 'sunrise' | 'cloud' | 'aurora';

interface SkyBiomeStyle {
  nameAr: string;
  nameEn: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  cloudLight: string;
  cloudShade: string;
  spireColor: string;
  domeColor: string;
  accent: string;
}

const SKY_BIOMES: Record<SkyBiomeKey, SkyBiomeStyle> = {
  sunrise: {
    nameAr: 'كثبان الفجر',
    nameEn: 'Sunrise Dunes',
    skyTop: '#19143d',
    skyMid: '#8a3521',
    skyBottom: '#f3b154',
    cloudLight: 'rgba(255, 244, 214, 0.5)',
    cloudShade: 'rgba(138, 63, 41, 0.28)',
    spireColor: '#5c2419',
    domeColor: '#f59e0b',
    accent: '#fde047',
  },
  cloud: {
    nameAr: 'مرصد الغيوم',
    nameEn: 'Cloud Observatory',
    skyTop: '#072a44',
    skyMid: '#0e6d92',
    skyBottom: '#78ccf0',
    cloudLight: 'rgba(248, 252, 255, 0.65)',
    cloudShade: 'rgba(14, 90, 128, 0.25)',
    spireColor: '#0e4764',
    domeColor: '#14b8a6',
    accent: '#fcca66',
  },
  aurora: {
    nameAr: 'قبة الشفق',
    nameEn: 'Aurora Dome',
    skyTop: '#070b1e',
    skyMid: '#181847',
    skyBottom: '#065744',
    cloudLight: 'rgba(153, 246, 228, 0.28)',
    cloudShade: 'rgba(24, 24, 71, 0.35)',
    spireColor: '#0a2b2c',
    domeColor: '#2dd4bf',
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
    rings: [{ x: 320, y: 280, boostX: 440, boostY: -40 }],
    orbs: [{ x: 520, y: 200, moveY: 50, speed: 1.5 }],
    hazards: [],
    xp: 80,
  },
  {
    id: 2, biome: 'sunrise', titleAr: 'حلقات الرياح', titleEn: 'Wind Rings',
    spawn: { x: 80, y: 400 }, gate: { x: 870, y: 130 },
    stars: [{ x: 220, y: 340 }, { x: 390, y: 220 }, { x: 520, y: 130 }, { x: 650, y: 260 }, { x: 780, y: 160 }],
    rings: [{ x: 270, y: 360, boostX: 350, boostY: -220 }, { x: 600, y: 310, boostX: 330, boostY: -240 }],
    orbs: [{ x: 440, y: 290, moveY: 75, speed: 1.8 }, { x: 710, y: 190, moveX: 45, speed: 1.6 }],
    hazards: [],
    xp: 95,
  },
  {
    id: 3, biome: 'sunrise', titleAr: 'رقصة البندول', titleEn: 'Brass Pendulum',
    spawn: { x: 80, y: 260 }, gate: { x: 875, y: 260 },
    stars: [{ x: 230, y: 140 }, { x: 440, y: 410 }, { x: 480, y: 130 }, { x: 680, y: 380 }, { x: 740, y: 150 }],
    rings: [{ x: 280, y: 260, boostX: 460, boostY: 0 }],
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

// Open World data across 3 seamless realms (Sunrise 0..1300, Cloud 1300..2600, Aurora 2600..3900)
const OW_BEACONS: Array<{ x: number; y: number; nameAr: string; nameEn: string; biome: SkyBiomeKey }> = [
  { x: 420, y: 360, nameAr: 'منارة الفجر', nameEn: 'Dawn Beacon', biome: 'sunrise' },
  { x: 1050, y: 690, nameAr: 'برج الكثبان', nameEn: 'Dune Spire', biome: 'sunrise' },
  { x: 1750, y: 300, nameAr: 'مرصد الغيوم', nameEn: 'Cloud Observatory', biome: 'cloud' },
  { x: 2300, y: 760, nameAr: 'قوس البوصلة', nameEn: 'Compass Arch', biome: 'cloud' },
  { x: 3050, y: 330, nameAr: 'منارة الشفق', nameEn: 'Aurora Beacon', biome: 'aurora' },
  { x: 3640, y: 540, nameAr: 'عرش النجوم', nameEn: 'Crown of Skies', biome: 'aurora' },
];

const OW_RINGS: RingDef[] = [
  { x: 300, y: 560, boostX: 520, boostY: -120 },
  { x: 790, y: 420, boostX: 480, boostY: 160 },
  { x: 1240, y: 550, boostX: 560, boostY: -40 },
  { x: 1580, y: 680, boostX: 420, boostY: -260 },
  { x: 2040, y: 380, boostX: 520, boostY: 180 },
  { x: 2560, y: 540, boostX: 560, boostY: -60 },
  { x: 2880, y: 720, boostX: 460, boostY: -240 },
  { x: 3360, y: 400, boostX: 480, boostY: 120 },
];

const OW_STARS: Array<{ x: number; y: number }> = [
  { x: 260, y: 400 }, { x: 560, y: 270 }, { x: 680, y: 620 }, { x: 920, y: 310 }, { x: 1120, y: 470 },
  { x: 1220, y: 800 }, { x: 1460, y: 330 }, { x: 1640, y: 520 }, { x: 1880, y: 680 }, { x: 2000, y: 250 },
  { x: 2180, y: 540 }, { x: 2420, y: 310 }, { x: 2500, y: 810 }, { x: 2750, y: 380 }, { x: 2920, y: 560 },
  { x: 3200, y: 250 }, { x: 3300, y: 780 }, { x: 3480, y: 620 }, { x: 3560, y: 310 }, { x: 3740, y: 420 },
];

const OW_ORBS: OrbDef[] = [
  { x: 640, y: 460, moveY: 140, speed: 1.5 },
  { x: 980, y: 520, moveX: 110, speed: 1.7 },
  { x: 1520, y: 410, moveY: 150, speed: 1.8 },
  { x: 1940, y: 600, moveX: 130, speed: 1.9 },
  { x: 2240, y: 450, moveY: 140, speed: 2.0 },
  { x: 2800, y: 480, moveY: 170, speed: 2.1 },
  { x: 3180, y: 560, moveX: 140, speed: 2.1 },
  { x: 3500, y: 460, moveY: 140, speed: 2.3 },
];

interface Particle { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number }
interface Shot { x: number; y: number; vx: number; vy: number; life: number }
interface FloatingText { x: number; y: number; text: string; life: number; color: string }

const STORAGE_KEY = 'noor_sky_glider_v1';

interface SkyProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
  openWorldUnlocked?: boolean;
  owBeacons?: number[];
  owStars?: number[];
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
  return { stars: {}, bestScore: {}, openWorldUnlocked: false, owBeacons: [], owStars: [] };
}

function getWorldBiome(x: number): SkyBiomeKey {
  if (x < 1300) return 'sunrise';
  if (x < 2600) return 'cloud';
  return 'aurora';
}

// High-craft floating citadel / mountain skyline renderer
function drawSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  biome: SkyBiomeStyle,
  biomeKey: SkyBiomeKey,
  camX: number,
  t: number
) {
  const sky = ctx.createLinearGradient(0, 0, 0, CH);
  sky.addColorStop(0, biome.skyTop);
  sky.addColorStop(0.55, biome.skyMid);
  sky.addColorStop(1, biome.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CW, CH);

  // Atmospheric sun / moon halo
  const celestialX = biomeKey === 'sunrise' ? 760 : biomeKey === 'cloud' ? 220 : 680;
  const celestialY = biomeKey === 'sunrise' ? 310 : biomeKey === 'cloud' ? 120 : 125;
  const sunGrad = ctx.createRadialGradient(celestialX, celestialY, 10, celestialX, celestialY, 180);
  sunGrad.addColorStop(0, biomeKey === 'aurora' ? 'rgba(204,251,241,0.72)' : 'rgba(255,247,205,0.85)');
  sunGrad.addColorStop(0.32, biomeKey === 'aurora' ? 'rgba(45,212,191,0.2)' : 'rgba(253,186,116,0.32)');
  sunGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(celestialX, celestialY, 180, 0, Math.PI * 2);
  ctx.fill();

  if (biomeKey === 'aurora') {
    // Undulating emerald/cyan Aurora ribbons
    ctx.save();
    for (let b = 0; b < 3; b++) {
      const aGrad = ctx.createLinearGradient(0, 40 + b * 40, 0, 260 + b * 25);
      aGrad.addColorStop(0, 'rgba(45,212,191,0)');
      aGrad.addColorStop(0.5, b === 1 ? 'rgba(125,211,252,0.16)' : 'rgba(52,211,153,0.22)');
      aGrad.addColorStop(1, 'rgba(16,185,129,0)');
      ctx.fillStyle = aGrad;
      ctx.beginPath();
      ctx.moveTo(0, 260);
      for (let x = 0; x <= CW; x += 40) {
        const y = 95 + b * 44 + Math.sin(x * 0.008 + t * (0.9 + b * 0.25) + b * 2) * 38;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(CW, 280);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (biomeKey === 'sunrise') {
    // Sun disc
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(celestialX, celestialY, 44, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Crescent moon glint
    ctx.fillStyle = '#f0f9ff';
    ctx.beginPath();
    ctx.arc(celestialX, celestialY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = biome.skyTop;
    ctx.beginPath();
    ctx.arc(celestialX + 10, celestialY - 6, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Twinkling 4-point cross stars
  for (let i = 0; i < 36; i++) {
    const sx = (((i * 179 + 33) - camX * 0.06) % CW + CW) % CW;
    const sy = (i * 89 + 17) % 245;
    const pulse = 0.22 + 0.72 * Math.abs(Math.sin(t * 2.1 + i * 1.3));
    ctx.fillStyle = `rgba(255,251,235,${pulse})`;
    const sz = i % 5 === 0 ? 3.2 : 1.5;
    ctx.beginPath();
    ctx.arc(sx, sy, sz * 0.65, 0, Math.PI * 2);
    ctx.fill();
    if (i % 5 === 0) {
      ctx.fillRect(sx - sz * 1.8, sy - 0.5, sz * 3.6, 1);
      ctx.fillRect(sx - 0.5, sy - sz * 1.8, 1, sz * 3.6);
    }
  }

  // Distant floating citadel silhouettes with turquoise/gold domes
  const islandOffset = (camX * 0.18) % 620;
  for (let i = -1; i <= 2; i++) {
    const ix = i * 620 - islandOffset + 210;
    const iy = 385 + Math.sin(i * 2.3 + t * 0.6) * 8;
    ctx.save();
    ctx.translate(ix, iy);
    ctx.globalAlpha = 0.55;
    // Floating rock base
    ctx.fillStyle = biome.spireColor;
    ctx.beginPath();
    ctx.moveTo(-78, 0);
    ctx.lineTo(78, 0);
    ctx.lineTo(52, 34);
    ctx.lineTo(14, 58);
    ctx.lineTo(-18, 42);
    ctx.lineTo(-54, 30);
    ctx.closePath();
    ctx.fill();
    // Palace arches & minarets
    ctx.fillRect(-52, -32, 104, 34);
    ctx.fillRect(-62, -56, 14, 58);
    ctx.fillRect(48, -52, 14, 54);
    // Domes
    ctx.fillStyle = biome.domeColor;
    ctx.beginPath();
    ctx.arc(0, -32, 24, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-55, -56, 8, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(55, -52, 8, Math.PI, 0);
    ctx.fill();
    // Finials
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(0, -70);
    ctx.stroke();
    // Warm lit window slits
    ctx.fillStyle = '#fef08a';
    for (let w = -34; w <= 34; w += 17) {
      ctx.fillRect(w - 2.5, -18, 5, 11);
    }
    ctx.restore();
  }

  // Layered shaded drifting cumulus clouds
  for (let i = 0; i < 7; i++) {
    const cx = (((i * 210 + t * (16 + (i % 3) * 7) - camX * 0.3) % (CW + 280)) + (CW + 280)) % (CW + 280) - 140;
    const cy = 445 + (i % 3) * 38;
    ctx.fillStyle = biome.cloudShade;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 115, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = biome.cloudLight;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 98, 28, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 52, cy + 8, 58, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 52, cy + 8, 62, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Stunning unmanned Crescent-Sail Sky Skiff hero (no human/animal body!)
function drawGliderHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  facing: number,
  t: number,
  boosting: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  const tilt = Math.max(-0.34, Math.min(0.34, vy / 780));
  ctx.rotate(tilt * facing);
  ctx.scale(facing, 1);

  const speed = Math.hypot(vx, vy);
  const glowR = boosting ? 76 : 56;
  const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, glowR);
  aura.addColorStop(0, boosting ? 'rgba(125,211,252,0.75)' : 'rgba(253,224,71,0.48)');
  aura.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Rear starlight thruster plume
  const plumeLen = 16 + Math.min(26, speed * 0.06) + Math.sin(t * 28) * 5;
  const plume = ctx.createLinearGradient(-22, 4, -22 - plumeLen, 4);
  plume.addColorStop(0, '#fef9c3');
  plume.addColorStop(0.45, '#38bdf8');
  plume.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = plume;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-22 - plumeLen, 4);
  ctx.lineTo(-22, 10);
  ctx.closePath();
  ctx.fill();

  // Rear billowing turquoise pennant sail
  const billow = Math.sin(t * 10) * 3.5;
  const backSail = ctx.createLinearGradient(-18, -32, 4, 2);
  backSail.addColorStop(0, '#0d9488');
  backSail.addColorStop(0.65, '#5eead4');
  backSail.addColorStop(1, '#ccfbf1');
  ctx.fillStyle = backSail;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.quadraticCurveTo(-24 + billow, -24, -6, -34 + billow * 0.6);
  ctx.quadraticCurveTo(-2, -14, -4, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main towering crescent ivory & gold lateen sail
  const mainSail = ctx.createLinearGradient(-4, -42, 22, 4);
  mainSail.addColorStop(0, '#fffbeb');
  mainSail.addColorStop(0.55, '#fef3c7');
  mainSail.addColorStop(1, '#fcd34d');
  ctx.fillStyle = mainSail;
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-4, 2);
  ctx.quadraticCurveTo(10 + billow, -24, 18, -40 + billow * 0.4);
  ctx.quadraticCurveTo(22, -16, 12, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden rib lines inside main sail
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-2, -8);
  ctx.quadraticCurveTo(9 + billow * 0.6, -18, 16, -24);
  ctx.moveTo(-1, -18);
  ctx.quadraticCurveTo(8 + billow * 0.6, -26, 17, -32);
  ctx.stroke();

  // Golden wooden hull (sleek curved crescent skiff)
  const hullGrad = ctx.createLinearGradient(0, -2, 0, 18);
  hullGrad.addColorStop(0, '#d97706');
  hullGrad.addColorStop(0.45, '#92400e');
  hullGrad.addColorStop(1, '#451a03');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-18, 16, 8, 14);
  ctx.quadraticCurveTo(26, 12, 34, -4); // upturned crescent prow
  ctx.quadraticCurveTo(20, 4, 8, 2);
  ctx.lineTo(-18, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Side gliding brass stabilizer winglet
  ctx.fillStyle = '#0f766e';
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.lineTo(-18, 20 + Math.sin(t * 14) * 2);
  ctx.lineTo(8, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Spinning bow star-compass lantern glow
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(30, -1, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(30, -1, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Decorative gold diamond on hull flank
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(4, 5);
  ctx.lineTo(9, 8);
  ctx.lineTo(4, 11);
  ctx.lineTo(-1, 8);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export const SkyGlider: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isCompactLandscape = useCompactLandscape();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();
  const isAr = lang === 'ar';
  const { triggerFact, factModal } = useIslamicFactPopup(lang);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<SkyProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState(0);
  const [mode, setMode] = useState<'playing' | 'won' | 'lost' | 'levels' | 'openworld'>('playing');
  const [hud, setHud] = useState({ score: 0, hp: 3, stars: 0, totalStars: 5, gateOpen: false, owBeacons: 0, owStars: 0 });
  const [earnedStars, setEarnedStars] = useState(0);
  const [worldBanner, setWorldBanner] = useState<string | null>(null);

  const inputRef = useRef({ left: false, right: false, up: false, down: false, fireQueued: false });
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
  const levelRef = useRef<SkyLevel>(SKY_LEVELS[0]);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const lastBiomeRef = useRef<SkyBiomeKey>('sunrise');
  const triggerFactRef = useRef(triggerFact);
  triggerFactRef.current = triggerFact;

  const gameRef = useRef({
    px: 90, py: 270, vx: 0, vy: 0,
    camX: 0, camY: 0,
    facing: 1,
    hp: 3,
    invuln: 0,
    fireCd: 0,
    boostTimer: 0,
    time: 0,
    shake: 0,
    score: 0,
    starsCollected: [] as boolean[],
    ringCd: [] as number[],
    orbs: [] as Array<{ x: number; y: number; baseX: number; baseY: number; moveX: number; moveY: number; speed: number; alive: boolean; respawn: number }>,
    shots: [] as Shot[],
    trail: [] as Array<{ x: number; y: number }>,
    particles: [] as Particle[],
    popups: [] as FloatingText[],
    owBeaconsLit: [] as boolean[],
    owStarsTaken: [] as boolean[],
    owCompletedBonus: false,
  });

  const spawnBurst = (x: number, y: number, color: string, count = 16) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 210;
      g.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.35, maxLife: 0.8, color, size: 3 + Math.random() * 4.5,
      });
    }
  };

  const resetLevel = useCallback((idx: number) => {
    const lvl = SKY_LEVELS[idx];
    levelRef.current = lvl;
    setLevelIdx(idx);
    const g = gameRef.current;
    g.px = lvl.spawn.x; g.py = lvl.spawn.y;
    g.camX = 0; g.camY = 0;
    g.vx = 0; g.vy = 0; g.facing = 1;
    g.hp = 3; g.invuln = 0.6; g.fireCd = 0; g.boostTimer = 0;
    g.time = 0; g.shake = 0; g.score = 0;
    g.starsCollected = lvl.stars.map(() => false);
    g.ringCd = lvl.rings.map(() => 0);
    g.orbs = lvl.orbs.map((o) => ({
      x: o.x, y: o.y, baseX: o.x, baseY: o.y,
      moveX: o.moveX || 0, moveY: o.moveY || 0, speed: o.speed || 1.6, alive: true, respawn: 0,
    }));
    g.shots = [];
    g.trail = Array.from({ length: 14 }, () => ({ x: lvl.spawn.x, y: lvl.spawn.y }));
    g.particles = [];
    g.popups = [];
    setHud({ score: 0, hp: 3, stars: 0, totalStars: lvl.stars.length, gateOpen: false, owBeacons: 0, owStars: 0 });
    setEarnedStars(0);
    setWorldBanner(null);
    setMode('playing');
  }, []);

  const startOpenWorld = useCallback((justUnlocked = false) => {
    const p = loadProgress();
    const g = gameRef.current;
    g.px = 200; g.py = 520;
    g.vx = 0; g.vy = 0; g.facing = 1;
    g.camX = 0; g.camY = Math.max(0, 520 - CH / 2);
    g.hp = 5; g.invuln = 1.0; g.fireCd = 0; g.boostTimer = 0;
    g.time = 0; g.shake = 0; g.score = 0;
    g.ringCd = OW_RINGS.map(() => 0);
    g.orbs = OW_ORBS.map((o) => ({
      x: o.x, y: o.y, baseX: o.x, baseY: o.y,
      moveX: o.moveX || 0, moveY: o.moveY || 0, speed: o.speed || 1.8, alive: true, respawn: 0,
    }));
    g.shots = [];
    g.trail = Array.from({ length: 14 }, () => ({ x: 200, y: 520 }));
    g.particles = [];
    g.popups = [];
    g.owBeaconsLit = OW_BEACONS.map((_, i) => (p.owBeacons || []).includes(i));
    g.owStarsTaken = OW_STARS.map((_, i) => (p.owStars || []).includes(i));
    g.owCompletedBonus = g.owBeaconsLit.every(Boolean);
    lastBiomeRef.current = 'sunrise';
    setMode('openworld');
    setHud({
      score: 0, hp: 5, stars: 0, totalStars: 0, gateOpen: false,
      owBeacons: g.owBeaconsLit.filter(Boolean).length,
      owStars: g.owStarsTaken.filter(Boolean).length,
    });
    const msg = justUnlocked
      ? (isAr ? 'مبروك! انفتح العالم المفتوح عبر العوالم الثلاثة!' : 'Unlocked! Open World Sky Sea!')
      : (isAr ? 'العالم المفتوح: كثبان الفجر' : 'Open World: Sunrise Dunes');
    setWorldBanner(msg);
    window.setTimeout(() => setWorldBanner(null), 3200);
  }, [isAr]);

  useEffect(() => {
    resetLevel(0);
  }, [resetLevel]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') { keyDirRef.current.left = true; syncDirectionInput(); }
      if (k === 'arrowright' || k === 'd') { keyDirRef.current.right = true; syncDirectionInput(); }
      if (k === 'arrowup' || k === 'w') { keyDirRef.current.up = true; syncDirectionInput(); }
      if (k === 'arrowdown' || k === 's') { keyDirRef.current.down = true; syncDirectionInput(); }
      if (k === ' ' || k === 'shift' || k === 'z' || k === 'k') inputRef.current.fireQueued = true;
      if (k === 'r') {
        if (modeRef.current === 'openworld') startOpenWorld(false);
        else resetLevel(levelIdx);
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') { keyDirRef.current.left = false; syncDirectionInput(); }
      if (k === 'arrowright' || k === 'd') { keyDirRef.current.right = false; syncDirectionInput(); }
      if (k === 'arrowup' || k === 'w') { keyDirRef.current.up = false; syncDirectionInput(); }
      if (k === 'arrowdown' || k === 's') { keyDirRef.current.down = false; syncDirectionInput(); }
    };
    const onBlur = () => {
      keyDirRef.current = { left: false, right: false, up: false, down: false };
      syncDirectionInput();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', onBlur);
    };
  }, [levelIdx, resetLevel, startOpenWorld, syncDirectionInput]);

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
      const isOW = modeRef.current === 'openworld';
      const active = modeRef.current === 'playing' || isOW;
      const lvl = levelRef.current;
      const biomeKey: SkyBiomeKey = isOW ? getWorldBiome(g.px) : lvl.biome;
      const biome = SKY_BIOMES[biomeKey];

      if (active) {
        g.time += dt;
        g.invuln = Math.max(0, g.invuln - dt);
        g.fireCd = Math.max(0, g.fireCd - dt);
        g.boostTimer = Math.max(0, g.boostTimer - dt);
        g.shake = Math.max(0, g.shake - dt * 18);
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
        const maxS = g.boostTimer > 0 ? MAX_SPD * 1.45 : MAX_SPD;
        if (spd > maxS && spd > 0) {
          g.vx = (g.vx / spd) * maxS;
          g.vy = (g.vy / spd) * maxS;
        }

        // Light Pulse Shot
        if (inputRef.current.fireQueued) {
          inputRef.current.fireQueued = false;
          if (g.fireCd <= 0) {
            g.fireCd = FIRE_COOLDOWN;
            const aimX = ax !== 0 || ay !== 0 ? ax / (Math.hypot(ax, ay) || 1) : g.facing;
            const aimY = ax !== 0 || ay !== 0 ? ay / (Math.hypot(ax, ay) || 1) : 0;
            g.shots.push({
              x: g.px + aimX * 28, y: g.py + aimY * 20,
              vx: aimX * 700, vy: aimY * 700, life: 1.3,
            });
            playSound('dash');
            spawnBurst(g.px + aimX * 24, g.py + aimY * 14, '#fef08a', 6);
          }
        }

        g.px += g.vx * dt;
        g.py += g.vy * dt;
        const maxW = isOW ? WORLD_W : CW;
        const maxH = isOW ? WORLD_H : CH;
        if (g.px < 36) { g.px = 36; g.vx = Math.abs(g.vx) * 0.4; }
        if (g.px > maxW - 36) { g.px = maxW - 36; g.vx = -Math.abs(g.vx) * 0.4; }
        if (g.py < 36) { g.py = 36; g.vy = Math.abs(g.vy) * 0.4; }
        if (g.py > maxH - 36) { g.py = maxH - 36; g.vy = -Math.abs(g.vy) * 0.4; }

        // Smooth camera tracking in Open World
        if (isOW) {
          const targetCamX = Math.max(0, Math.min(WORLD_W - CW, g.px - CW / 2));
          const targetCamY = Math.max(0, Math.min(WORLD_H - CH, g.py - CH / 2));
          g.camX += (targetCamX - g.camX) * Math.min(1, dt * 6);
          g.camY += (targetCamY - g.camY) * Math.min(1, dt * 6);
          if (biomeKey !== lastBiomeRef.current) {
            lastBiomeRef.current = biomeKey;
            setWorldBanner(isAr ? `دخلت: ${SKY_BIOMES[biomeKey].nameAr}` : `Entering: ${SKY_BIOMES[biomeKey].nameEn}`);
            window.setTimeout(() => setWorldBanner(null), 2400);
          }
        } else {
          g.camX = 0; g.camY = 0;
        }

        // Rings
        const rings = isOW ? OW_RINGS : lvl.rings;
        rings.forEach((ring, i) => {
          if (g.ringCd[i] <= 0 && Math.hypot(g.px - ring.x, g.py - ring.y) < 48) {
            g.ringCd[i] = 0.65;
            g.vx = ring.boostX;
            g.vy = ring.boostY;
            g.boostTimer = 0.6;
            g.score += 60;
            g.shake = 3;
            playSound('jump');
            spawnBurst(ring.x, ring.y, '#7dd3fc', 18);
          }
        });

        // Stars
        if (isOW) {
          OW_STARS.forEach((st, i) => {
            if (g.owStarsTaken[i]) return;
            if (Math.hypot(g.px - st.x, g.py - st.y) < 42) {
              g.owStarsTaken[i] = true;
              g.score += 120;
              playSound('coin');
              spawnBurst(st.x, st.y, '#fde047', 16);
              g.popups.push({ x: st.x, y: st.y - 16, text: '+120', life: 0.85, color: '#fde047' });
              const saved = g.owStarsTaken.map((v, idx) => (v ? idx : -1)).filter((v) => v >= 0);
              setProgress((prev) => {
                const next = { ...prev, owStars: saved };
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                return next;
              });
            }
          });
          OW_BEACONS.forEach((b, i) => {
            if (g.owBeaconsLit[i]) return;
            if (Math.hypot(g.px - b.x, g.py - b.y) < 58) {
              g.owBeaconsLit[i] = true;
              g.score += 300;
              g.shake = 6;
              playSound('success');
              spawnBurst(b.x, b.y, '#fde047', 30);
              g.popups.push({ x: b.x, y: b.y - 24, text: isAr ? 'منارة مضاءة!' : 'Beacon Lit!', life: 1.3, color: '#fde047' });
              addXp(180);
              triggerFactRef.current();
              const saved = g.owBeaconsLit.map((v, idx) => (v ? idx : -1)).filter((v) => v >= 0);
              setProgress((prev) => {
                const next = { ...prev, owBeacons: saved };
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                return next;
              });
              if (!g.owCompletedBonus && g.owBeaconsLit.every(Boolean)) {
                g.owCompletedBonus = true;
                addXp(1000);
                setWorldBanner(isAr ? 'أضأت جميع منارات السماء! +1000 XP' : 'All Sky Beacons Awakened! +1000 XP');
                window.setTimeout(() => setWorldBanner(null), 4000);
              }
            }
          });
        } else {
          lvl.stars.forEach((st, i) => {
            if (g.starsCollected[i]) return;
            if (Math.hypot(g.px - st.x, g.py - st.y) < 40) {
              g.starsCollected[i] = true;
              g.score += 120;
              playSound('coin');
              spawnBurst(st.x, st.y, '#fde047', 16);
              g.popups.push({ x: st.x, y: st.y - 12, text: '+120', life: 0.8, color: '#fde047' });
            }
          });
        }

        // Shots
        g.shots = g.shots.filter((sh) => {
          sh.life -= dt;
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;
          if (sh.x < -30 || sh.x > maxW + 30 || sh.y < -30 || sh.y > maxH + 30) return false;
          for (const orb of g.orbs) {
            if (orb.alive && Math.hypot(sh.x - orb.x, sh.y - orb.y) < 34) {
              orb.alive = false;
              orb.respawn = isOW ? 10 : 999;
              g.score += 180;
              g.shake = 4.5;
              playSound('match');
              spawnBurst(orb.x, orb.y, '#c084fc', 22);
              g.popups.push({ x: orb.x, y: orb.y - 16, text: '+180!', life: 0.85, color: '#e9d5ff' });
              return false;
            }
          }
          return sh.life > 0;
        });

        // Orbs
        for (const orb of g.orbs) {
          if (!orb.alive) {
            if (isOW) {
              orb.respawn -= dt;
              if (orb.respawn <= 0) orb.alive = true;
            }
            continue;
          }
          orb.x = orb.baseX + Math.sin(g.time * orb.speed) * orb.moveX;
          orb.y = orb.baseY + Math.cos(g.time * orb.speed) * orb.moveY;
          if (g.invuln <= 0 && Math.hypot(g.px - orb.x, g.py - orb.y) < 38) {
            g.hp = isOW ? Math.max(1, g.hp - 1) : g.hp - 1;
            g.invuln = 1.4;
            g.shake = 8;
            g.vx = (g.px - orb.x) * 8;
            g.vy = (g.py - orb.y) * 8;
            playSound('hit');
            spawnBurst(g.px, g.py, '#fb7185', 16);
            if (!isOW && g.hp <= 0) setMode('lost');
          }
        }

        // Level hazards & Sun Gate exit
        if (!isOW) {
          for (const hz of lvl.hazards) {
            const ang = Math.sin(g.time * hz.speed + (hz.phase || 0)) * hz.amp;
            const bx = hz.cx + Math.sin(ang) * hz.len;
            const by = hz.cy + Math.cos(ang) * hz.len;
            if (g.invuln <= 0 && Math.hypot(g.px - bx, g.py - by) < 38) {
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

          const allStars = g.starsCollected.every(Boolean);
          if (allStars && Math.hypot(g.px - lvl.gate.x, g.py - lvl.gate.y) < 54) {
            const stars = g.hp === 3 ? 3 : g.hp === 2 ? 2 : 1;
            const isFinal = lvl.id === SKY_LEVELS.length;
            setEarnedStars(stars);
            playSound('success');
            spawnBurst(lvl.gate.x, lvl.gate.y, '#fde047', 34);
            setProgress((prev) => {
              const next: SkyProgress = {
                ...prev,
                stars: { ...prev.stars, [lvl.id]: Math.max(prev.stars[lvl.id] || 0, stars) },
                bestScore: { ...prev.bestScore, [lvl.id]: Math.max(prev.bestScore[lvl.id] || 0, g.score) },
                openWorldUnlocked: prev.openWorldUnlocked || isFinal,
              };
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
              return next;
            });
            addXp(lvl.xp);
            triggerFactRef.current();
            if (isFinal) {
              startOpenWorld(true);
            } else {
              setMode('won');
            }
          }
        }

        // Twin ribbon trail
        g.trail[0].x = g.px - g.facing * 24;
        g.trail[0].y = g.py + 4;
        for (let i = 1; i < g.trail.length; i++) {
          const p = g.trail[i - 1];
          const cur = g.trail[i];
          cur.x += (p.x - g.facing * 5 - cur.x) * Math.min(1, dt * 18);
          cur.y += (p.y + Math.sin(g.time * 10 + i) * 2 - cur.y) * Math.min(1, dt * 18);
        }

        g.particles = g.particles.filter((p) => {
          p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
          return p.life > 0;
        });
        g.popups = g.popups.filter((f) => {
          f.life -= dt; f.y -= 44 * dt;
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
            gateOpen: g.starsCollected.every(Boolean),
            owBeacons: g.owBeaconsLit.filter(Boolean).length,
            owStars: g.owStarsTaken.filter(Boolean).length,
          });
        }
      }

      // === RENDER ===
      ctx.save();
      if (g.shake > 0.2) ctx.translate((Math.random() - 0.5) * g.shake * 1.4, (Math.random() - 0.5) * g.shake * 1.4);

      drawSkyBackdrop(ctx, biome, biomeKey, g.camX, g.time);

      ctx.save();
      ctx.translate(-g.camX, -g.camY);

      // Realm boundary arches in Open World
      if (isOW) {
        [1300, 2600].forEach((bx) => {
          const rg = ctx.createLinearGradient(bx - 16, 0, bx + 16, 0);
          rg.addColorStop(0, 'rgba(253,224,71,0)');
          rg.addColorStop(0.5, 'rgba(253,224,71,0.32)');
          rg.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = rg;
          ctx.fillRect(bx - 16, 0, 32, WORLD_H);
        });
      }

      // Ornate Wind Boost Rings
      const rings = isOW ? OW_RINGS : lvl.rings;
      for (const ring of rings) {
        ctx.save();
        ctx.translate(ring.x, ring.y);
        ctx.rotate(Math.atan2(ring.boostY, ring.boostX));
        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 48);
        glow.addColorStop(0, 'rgba(125,211,252,0.35)');
        glow.addColorStop(1, 'rgba(125,211,252,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 38, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 38, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.ellipse(0, 0, 19, 44, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);

        const ox = Math.sin(g.time * 8) * 6;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-6 + ox, -12); ctx.lineTo(7 + ox, 0); ctx.lineTo(-6 + ox, 12); ctx.stroke();
        ctx.restore();
      }

      // Beacons (OW) or Sun Gate (Levels)
      if (isOW) {
        OW_BEACONS.forEach((b, i) => {
          const lit = g.owBeaconsLit[i];
          ctx.save();
          ctx.translate(b.x, b.y);
          const gg = ctx.createRadialGradient(0, 0, 8, 0, 0, 74);
          gg.addColorStop(0, lit ? 'rgba(253,224,71,0.75)' : 'rgba(94,234,212,0.32)');
          gg.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
          ctx.rotate(g.time * (lit ? 1.8 : 0.45));
          ctx.strokeStyle = lit ? '#fde047' : '#99f6e4';
          ctx.lineWidth = 4;
          ctx.setLineDash([12, 6]);
          ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
          ctx.rotate(-g.time * 1.4);
          ctx.fillStyle = lit ? '#fde047' : '#0f766e';
          ctx.strokeStyle = '#fffbeb';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let k = 0; k < 8; k++) {
            const r = k % 2 === 0 ? 22 : 10;
            const a = (k * Math.PI) / 4;
            if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();

          ctx.fillStyle = '#fef9c3';
          ctx.font = 'bold 14px Cairo, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(isAr ? b.nameAr : b.nameEn, b.x, b.y - 52);
        });
      } else {
        const allCollected = g.starsCollected.every(Boolean);
        ctx.save();
        ctx.translate(lvl.gate.x, lvl.gate.y);
        const gg = ctx.createRadialGradient(0, 0, 8, 0, 0, 78);
        gg.addColorStop(0, allCollected ? 'rgba(253,224,71,0.8)' : 'rgba(255,255,255,0.14)');
        gg.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill();

        ctx.rotate(g.time * (allCollected ? 1.8 : 0.35));
        ctx.strokeStyle = allCollected ? '#fde047' : '#64748b';
        ctx.lineWidth = 6;
        ctx.setLineDash([14, 7]);
        ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.rotate(-g.time * 2.2);
        ctx.strokeStyle = allCollected ? '#7dd3fc' : '#475569';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.stroke();
        const core = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
        core.addColorStop(0, allCollected ? '#ffffff' : '#64748b');
        core.addColorStop(1, allCollected ? '#f59e0b' : '#1e293b');
        ctx.fillStyle = core;
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Faceted 8-point Star Shards
      const starsList = isOW ? OW_STARS : lvl.stars;
      starsList.forEach((st, i) => {
        if (isOW ? g.owStarsTaken[i] : g.starsCollected[i]) return;
        const sy = st.y + Math.sin(g.time * 4 + i) * 6;
        ctx.save();
        ctx.translate(st.x, sy);
        const sg = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
        sg.addColorStop(0, 'rgba(253,224,71,0.55)');
        sg.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(g.time * 1.4 + i);
        const starGrad = ctx.createLinearGradient(-16, -16, 16, 16);
        starGrad.addColorStop(0, '#fffbeb');
        starGrad.addColorStop(0.5, '#fde047');
        starGrad.addColorStop(1, '#d97706');
        ctx.fillStyle = starGrad;
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.6;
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

      // Ornate Brass Pendulums (Levels)
      if (!isOW) {
        for (const hz of lvl.hazards) {
          const ang = Math.sin(g.time * hz.speed + (hz.phase || 0)) * hz.amp;
          const bx = hz.cx + Math.sin(ang) * hz.len;
          const by = hz.cy + Math.cos(ang) * hz.len;
          ctx.save();
          // Brass chain rod
          ctx.strokeStyle = '#92400e';
          ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(hz.cx, hz.cy); ctx.lineTo(bx, by); ctx.stroke();
          ctx.strokeStyle = '#fcca66';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(hz.cx, hz.cy); ctx.lineTo(bx, by); ctx.stroke();
          // Pivot ring
          ctx.fillStyle = '#78350f';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(hz.cx, hz.cy, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Ornate bob disc
          ctx.translate(bx, by);
          ctx.rotate(ang + g.time * 2);
          ctx.fillStyle = '#78350f';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let k = 0; k < 12; k++) {
            const r = k % 2 === 0 ? 26 : 19;
            const a = (k * Math.PI) / 6;
            if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffe4e6';
          ctx.beginPath(); ctx.arc(-2, -2, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      // Dramatic Swirling Storm Vortex Orbs
      for (const orb of g.orbs) {
        if (!orb.alive) continue;
        ctx.save();
        ctx.translate(orb.x, orb.y);
        const og = ctx.createRadialGradient(0, 0, 4, 0, 0, 36);
        og.addColorStop(0, 'rgba(192,132,252,0.55)');
        og.addColorStop(1, 'rgba(88,28,135,0)');
        ctx.fillStyle = og; ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(-g.time * 3.8);
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 1.45);
        ctx.stroke();
        ctx.rotate(g.time * 6.5);
        ctx.fillStyle = '#3b0764';
        ctx.strokeStyle = '#f0abfc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 === 0 ? 18 : 11;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Light Pulse Shots
      for (const sh of g.shots) {
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(Math.atan2(sh.vy, sh.vx));
        const sg = ctx.createLinearGradient(-18, 0, 14, 0);
        sg.addColorStop(0, 'rgba(56,189,248,0)');
        sg.addColorStop(0.6, '#fde047');
        sg.addColorStop(1, '#ffffff');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Shimmering Starlight Comet Ribbon Trail
      if (g.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(g.trail[0].x, g.trail[0].y);
        for (let i = 1; i < g.trail.length; i++) ctx.lineTo(g.trail[i].x, g.trail[i].y);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(254, 249, 195, 0.85)';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
      }

      // Glider Hero
      if (!(g.invuln > 0 && Math.floor(g.time * 16) % 2 === 0)) {
        drawGliderHero(ctx, g.px, g.py, g.vx, g.vy, g.facing, g.time, g.boostTimer > 0);
      }

      // Particles
      for (const p of g.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      ctx.font = 'bold 20px Cairo, sans-serif';
      ctx.textAlign = 'center';
      for (const f of g.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      ctx.restore(); // camera

      // Open World top-right screen-space minimap
      if (isOW) {
        const mw = 156;
        const mh = 48;
        const mx = CW - mw - 14;
        const my = 14;
        ctx.save();
        ctx.fillStyle = 'rgba(6, 19, 34, 0.78)';
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(245,158,11,0.22)'; ctx.fillRect(mx + 2, my + 2, (mw - 4) / 3, mh - 4);
        ctx.fillStyle = 'rgba(56,189,248,0.22)'; ctx.fillRect(mx + 2 + (mw - 4) / 3, my + 2, (mw - 4) / 3, mh - 4);
        ctx.fillStyle = 'rgba(45,212,191,0.22)'; ctx.fillRect(mx + 2 + (2 * (mw - 4)) / 3, my + 2, (mw - 4) / 3, mh - 4);
        OW_BEACONS.forEach((b, i) => {
          ctx.fillStyle = g.owBeaconsLit[i] ? '#fde047' : '#94a3b8';
          ctx.beginPath(); ctx.arc(mx + (b.x / WORLD_W) * mw, my + (b.y / WORLD_H) * mh, 3.2, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#5eead4';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(mx + (g.px / WORLD_W) * mw, my + (g.py / WORLD_H) * mh, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [addXp, isAr, startOpenWorld]);

  const lvl = SKY_LEVELS[levelIdx];
  const totalStarsEarned = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const isOW = mode === 'openworld';

  return (
    <div ref={fsRef} className="action-game-shell min-h-screen bg-gradient-to-br from-[#081b2e] via-[#102c46] to-[#1e1b4b] text-[#f8f3e6] flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="action-game-header relative z-30 border-b border-[#fde047]/25 bg-black/30 backdrop-blur-md shrink-0">
        <div className={`max-w-5xl mx-auto px-3 sm:px-4 ${isPhoneLandscape ? 'py-1' : 'py-2 sm:py-3'} flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <button onClick={() => { playSound('click'); navigate('/'); }} className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer shrink-0">
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#0284c7] text-white flex items-center justify-center shadow-lg shrink-0">
                <Icon name="cyclone" size={18} />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-lg font-extrabold text-[#fde047] leading-tight truncate">
                  {isAr ? 'محلّق النجوم' : 'Sky Glider'}
                </h1>
                <p className="text-[10px] sm:text-[11px] text-white/70 truncate">
                  {isOW
                    ? (isAr ? `العالم المفتوح · ${hud.owBeacons}/6 منارات` : `Open World · ${hud.owBeacons}/6 Beacons`)
                    : (isAr ? `مرحلة ${lvl.id}/${SKY_LEVELS.length} · ${totalStarsEarned} نجمة` : `Stage ${lvl.id}/${SKY_LEVELS.length} · ${totalStarsEarned} stars`)}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {progress.openWorldUnlocked && (
              <button
                onClick={() => { playSound('click'); if (isOW) resetLevel(levelIdx); else startOpenWorld(false); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  isOW ? 'bg-[#5eead4] text-[#042f2e] border-[#99f6e4]' : 'bg-[#5eead4]/20 hover:bg-[#5eead4]/30 border-[#5eead4]/50 text-[#5eead4]'
                }`}
              >
                <Icon name="explore" size={15} />
                <span>{isAr ? 'العالم المفتوح' : 'Open World'}</span>
              </button>
            )}
            <button onClick={() => { playSound('click'); setMode('levels'); }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fde047]/20 hover:bg-[#fde047]/30 border border-[#fde047]/40 text-[#fde047] text-xs font-bold cursor-pointer">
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

          <div className="flex items-center gap-1.5 shrink-0">
            <FullscreenButton
              isFullscreen={isFullscreen}
              onClick={toggleFullscreen}
              isAr={isAr}
              size={17}
              className="w-9 h-9 bg-white/10 hover:bg-white/20 border-[#fde047]/35 text-[#fde047]"
            />
            <MobileMenuDropdown
              ariaLabel={isAr ? 'قائمة الخيارات' : 'Options Menu'}
              buttonClassName="bg-white/10 hover:bg-white/20 border-[#fde047]/35 text-[#fde047]"
              panelClassName="bg-[#0b233d]/95 border-[#fde047]/45 text-white"
            >
            {(close) => (
              <div className="space-y-2">
                {progress.openWorldUnlocked && (
                  <button
                    onClick={() => { playSound('click'); if (isOW) resetLevel(levelIdx); else startOpenWorld(false); close(); }}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      isOW ? 'bg-[#5eead4] text-[#042f2e] border-[#99f6e4]' : 'bg-[#5eead4]/20 border-[#5eead4]/50 text-[#5eead4]'
                    }`}
                  >
                    <Icon name="explore" size={16} />
                    <span>{isOW ? (isAr ? 'المراحل' : 'Stages') : (isAr ? 'العالم المفتوح' : 'Open World')}</span>
                  </button>
                )}
                <button
                  onClick={() => { playSound('click'); setMode('levels'); close(); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#fde047]/20 border border-[#fde047]/40 text-[#fde047] text-xs font-bold cursor-pointer"
                >
                  <Icon name="layers" size={16} />
                  <span>{isAr ? `المراحل (${SKY_LEVELS.length})` : `Levels (${SKY_LEVELS.length})`}</span>
                </button>
                <button
                  onClick={() => { playSound('click'); if (isOW) startOpenWorld(false); else resetLevel(levelIdx); close(); }}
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

      <main className="action-game-main flex-1 max-w-5xl w-full mx-auto px-2.5 sm:px-4 py-2.5 sm:py-4 flex flex-col items-center gap-2.5 sm:gap-3 min-h-0">
        <div className={`action-game-hud-compact w-full rounded-2xl bg-black/35 border border-[#fde047]/25 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm shrink-0`}>
          <div className="font-extrabold text-white flex items-center gap-2">
            <span className="text-[#fde047]">{isOW ? (isAr ? 'بحر السماء المفتوح' : 'Open Sky Sea') : (isAr ? lvl.titleAr : lvl.titleEn)}</span>
            <span className="text-white/45">·</span>
            <span className="text-[#7dd3fc] text-xs">
              {isOW
                ? (isAr ? 'استكشف العوالم الثلاثة وأضئ المنارات الست' : 'Explore 3 realms & light 6 beacons')
                : (isAr ? SKY_BIOMES[lvl.biome].nameAr : SKY_BIOMES[lvl.biome].nameEn)}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {!isOW && (
              <div className="flex items-center gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className={`w-3.5 h-3.5 rounded-full ${i < hud.hp ? 'bg-rose-400 shadow-[0_0_8px_#fb7185]' : 'bg-white/20'}`} />
                ))}
              </div>
            )}
            <span className="flex items-center gap-1 font-bold text-[#fde047]">
              <Icon name={isOW ? 'wb_sunny' : 'star'} size={15} filled={!isOW} />
              {isOW ? `${hud.owBeacons}/6 · ${hud.owStars}/${OW_STARS.length}` : `${hud.stars}/${hud.totalStars}`}
            </span>
            <span className="font-mono font-extrabold text-white tabular-nums">{hud.score}</span>
          </div>
        </div>

        <div className="action-game-stage">
          <div className="action-game-canvas-16-9 w-full rounded-3xl overflow-hidden border-2 border-[#fde047]/45 shadow-2xl bg-black relative">
            <canvas ref={canvasRef} width={CW} height={CH} className="w-full h-full block select-none" />
            {worldBanner && (
              <div className="absolute top-5 inset-x-0 flex justify-center pointer-events-none px-4">
                <div className="px-5 py-2 rounded-2xl bg-[#071f36]/90 border border-[#fde047]/70 text-[#fde047] font-extrabold text-sm shadow-xl animate-modal-pop">
                  {worldBanner}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Phone & Tablet Joystick + Pulse Row */}
        <div
          className={`flex lg:hidden ${isPhoneLandscape ? 'action-game-dock-float' : 'w-full pt-1 px-2 shrink-0'} items-center justify-between gap-4`}
          dir="ltr"
        >
          <VirtualJoystick
            onChange={handleJoystick}
            accent="amber"
            size={isPhoneLandscape ? 96 : isCompactLandscape ? 108 : 130}
            ariaLabel={isAr ? 'عصا التحكم بالتحليق' : 'Flight Joystick'}
          />
          <button
            onPointerDown={() => { inputRef.current.fireQueued = true; }}
            className={`${isPhoneLandscape ? 'w-16 h-16 text-xs opacity-90' : 'w-24 h-24 text-sm'} rounded-full bg-gradient-to-br from-[#fde047] to-[#f59e0b] text-[#1c1404] border-2 border-[#fef9c3] font-extrabold flex flex-col items-center justify-center gap-0.5 shadow-[0_0_24px_rgba(253,224,71,0.4)] active:scale-95 cursor-pointer touch-none select-none shrink-0`}
          >
            <Icon name="bolt" size={isPhoneLandscape ? 20 : 26} />
            <span>{isAr ? 'نبضة' : 'Pulse'}</span>
          </button>
        </div>

        {/* Desktop Keyboard & Buttons Row */}
        <div className="hidden lg:flex w-full items-center justify-between gap-3 pt-1 shrink-0">
          <SlideButtonGroup<'left' | 'up' | 'down' | 'right'>
            dir="ltr"
            containerClassName="flex items-center gap-1.5"
            onActiveChange={(active) => {
              padDirRef.current = active;
              syncDirectionInput();
            }}
            items={[
              { id: 'left', ariaLabel: isAr ? 'يسار' : 'Left', content: <Icon name="arrow_back" size={20} />, className: 'w-12 h-11 rounded-xl bg-white/15 active:bg-[#fde047] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer transition-transform' },
              { id: 'up', ariaLabel: isAr ? 'أعلى' : 'Up', content: <Icon name="arrow_upward" size={20} />, className: 'w-12 h-11 rounded-xl bg-white/15 active:bg-[#fde047] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer transition-transform' },
              { id: 'down', ariaLabel: isAr ? 'أسفل' : 'Down', content: <Icon name="arrow_downward" size={20} />, className: 'w-12 h-11 rounded-xl bg-white/15 active:bg-[#fde047] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer transition-transform' },
              { id: 'right', ariaLabel: isAr ? 'يمين' : 'Right', content: <Icon name="arrow_forward" size={20} />, className: 'w-12 h-11 rounded-xl bg-white/15 active:bg-[#fde047] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer transition-transform' },
            ]}
          />

          {levelIdx === 0 && !isOW && (
            <p className="text-xs text-white/65">
              {isAr ? 'الأسهم أو WASD للتحليق · المسافة أو Shift لإطلاق نبضة النور!' : 'Arrows/WASD to glide · Space/Shift to fire Light Pulse!'}
            </p>
          )}

          <div className="flex items-center gap-2">
            <button onPointerDown={() => { inputRef.current.fireQueued = true; }} className="px-5 h-11 rounded-2xl bg-gradient-to-r from-[#fde047] to-[#f59e0b] text-[#1c1404] font-extrabold text-sm flex items-center gap-1.5 shadow-lg active:scale-95 cursor-pointer touch-none">
              <Icon name="bolt" size={18} />
              <span>{isAr ? 'نبضة نور' : 'Pulse'}</span>
            </button>
            <button onClick={() => (isOW ? startOpenWorld(false) : resetLevel(levelIdx))} className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer">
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
              <button onClick={() => setMode(isOW ? 'openworld' : 'playing')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>
            {progress.openWorldUnlocked && (
              <button
                onClick={() => { playSound('click'); startOpenWorld(false); }}
                className="w-full mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-[#0e7490] to-[#0f766e] border border-[#fde047]/60 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Icon name="explore" size={20} />
                <span>{isAr ? 'دخول وضع العالم المفتوح (3 عوالم متصلة)' : 'Enter Open World Mode (3 Realms)'}</span>
              </button>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {SKY_LEVELS.map((l, idx) => {
                const st = progress.stars[l.id] || 0;
                return (
                  <button
                    key={l.id}
                    onClick={() => { playSound('click'); resetLevel(idx); }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all hover:scale-105 ${
                      !isOW && idx === levelIdx ? 'bg-[#fde047]/25 border-[#fde047] text-[#fde047]' : st > 0 ? 'bg-[#38bdf8]/15 border-[#38bdf8]/40' : 'bg-white/5 border-white/15'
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

      {factModal}
    </div>
  );
};
