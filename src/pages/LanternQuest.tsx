import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useGameFullscreen, usePhoneLandscape } from '../utils/deviceGameHelpers';
import { FullscreenButton } from '../components/FullscreenButton';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { SlideDirectionPad } from '../components/SlideDirectionPad';
import { mergeHorizontalInput, SlideDirection } from '../utils/mobileControls';

const CW = 960;
const CH = 540;
const GRAVITY = 1480;
const MOVE_ACCEL = 2300;
const MAX_SPEED = 320;
const JUMP_VEL = 590;
const DASH_SPEED = 660;
const DASH_DURATION = 0.2;
const DASH_COOLDOWN = 0.9;

interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  moveX?: number;
  moveY?: number;
  speed?: number;
  bounce?: boolean;
}

interface StarDef {
  x: number;
  y: number;
}

interface EnemyDef {
  x: number;
  y: number;
  range: number;
  speed: number;
}

interface BiomeStyle {
  nameAr: string;
  nameEn: string;
  skyTop: string;
  skyBottom: string;
  hill1: string;
  hill2: string;
  platTop: string;
  platBody: string;
  accent: string;
}

type BiomeKey = 'courtyard' | 'observatory' | 'oasis' | 'harbor' | 'citadel';

const BIOMES: Record<BiomeKey, BiomeStyle> = {
  courtyard: {
    nameAr: 'فناء الأندلس',
    nameEn: 'Andalusian Court',
    skyTop: '#0d3b3e',
    skyBottom: '#2d5a4e',
    hill1: '#092c2f',
    hill2: '#0f3c3e',
    platTop: '#fcca66',
    platBody: '#164547',
    accent: '#2dd4bf',
  },
  observatory: {
    nameAr: 'مرصد النجوم',
    nameEn: 'Star Observatory',
    skyTop: '#08132d',
    skyBottom: '#1c2f5e',
    hill1: '#091124',
    hill2: '#111f3f',
    platTop: '#7dd3fc',
    platBody: '#1b2d56',
    accent: '#fcca66',
  },
  oasis: {
    nameAr: 'أسطح الواحة',
    nameEn: 'Golden Oasis',
    skyTop: '#311a3b',
    skyBottom: '#7c3f42',
    hill1: '#231329',
    hill2: '#3f2035',
    platTop: '#fbbf24',
    platBody: '#4a2534',
    accent: '#f472b6',
  },
  harbor: {
    nameAr: 'مرفأ اللؤلؤ',
    nameEn: 'Pearl Harbor',
    skyTop: '#072a3c',
    skyBottom: '#10626f',
    hill1: '#06202e',
    hill2: '#0b3a4b',
    platTop: '#5eead4',
    platBody: '#114252',
    accent: '#fde047',
  },
  citadel: {
    nameAr: 'قلعة السماء',
    nameEn: 'Sky Citadel',
    skyTop: '#241038',
    skyBottom: '#8c2d52',
    hill1: '#1a0b2a',
    hill2: '#3d163c',
    platTop: '#fef3c7',
    platBody: '#471a38',
    accent: '#fcca66',
  },
};

interface LevelDef {
  id: number;
  biome: BiomeKey;
  titleAr: string;
  titleEn: string;
  spawn: { x: number; y: number };
  key: { x: number; y: number };
  exit: { x: number; y: number };
  platforms: PlatformDef[];
  stars: StarDef[];
  enemies: EnemyDef[];
  xp: number;
}

const LANTERN_LEVELS: LevelDef[] = [
  {
    id: 1, biome: 'courtyard', titleAr: 'بوابة النور الأولى', titleEn: 'First Gate of Light',
    spawn: { x: 80, y: 400 }, key: { x: 760, y: 185 }, exit: { x: 860, y: 410 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 190, y: 380, w: 160, h: 24 },
      { x: 400, y: 300, w: 160, h: 24 },
      { x: 650, y: 240, w: 180, h: 24 },
    ],
    stars: [
      { x: 240, y: 340 }, { x: 300, y: 340 }, { x: 480, y: 255 },
      { x: 690, y: 195 }, { x: 810, y: 195 }, { x: 560, y: 425 },
    ],
    enemies: [{ x: 460, y: 444, range: 130, speed: 75 }],
    xp: 80,
  },
  {
    id: 2, biome: 'courtyard', titleAr: 'وسائد اللوتس', titleEn: 'Lotus Bounce Pads',
    spawn: { x: 70, y: 400 }, key: { x: 480, y: 115 }, exit: { x: 870, y: 210 },
    platforms: [
      { x: 0, y: 470, w: 300, h: 70 },
      { x: 330, y: 445, w: 110, h: 22, bounce: true },
      { x: 500, y: 470, w: 460, h: 70 },
      { x: 380, y: 180, w: 200, h: 24 },
      { x: 720, y: 270, w: 220, h: 24 },
      { x: 110, y: 290, w: 150, h: 24 },
    ],
    stars: [
      { x: 185, y: 245 }, { x: 385, y: 320 }, { x: 435, y: 135 },
      { x: 530, y: 135 }, { x: 660, y: 420 }, { x: 790, y: 225 },
    ],
    enemies: [
      { x: 650, y: 444, range: 120, speed: 95 },
    ],
    xp: 95,
  },
  {
    id: 3, biome: 'courtyard', titleAr: 'جسور الهواء', titleEn: 'Drifting Bridges',
    spawn: { x: 70, y: 390 }, key: { x: 830, y: 145 }, exit: { x: 80, y: 120 },
    platforms: [
      { x: 0, y: 465, w: 250, h: 75 },
      { x: 310, y: 395, w: 130, h: 22, moveX: 90, speed: 1.4 },
      { x: 580, y: 300, w: 140, h: 22, moveY: 60, speed: 1.3 },
      { x: 760, y: 205, w: 150, h: 24 },
      { x: 330, y: 195, w: 180, h: 22, moveX: 70, speed: 1.6 },
      { x: 20, y: 180, w: 160, h: 24 },
    ],
    stars: [
      { x: 375, y: 350 }, { x: 650, y: 225 }, { x: 800, y: 160 },
      { x: 870, y: 160 }, { x: 420, y: 150 }, { x: 140, y: 390 },
    ],
    enemies: [
      { x: 410, y: 169, range: 60, speed: 80 },
    ],
    xp: 110,
  },
  {
    id: 4, biome: 'courtyard', titleAr: 'رواق الحرس', titleEn: 'Sentinel Arcade',
    spawn: { x: 60, y: 400 }, key: { x: 120, y: 115 }, exit: { x: 870, y: 410 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 220, y: 375, w: 180, h: 24 },
      { x: 520, y: 355, w: 190, h: 24 },
      { x: 760, y: 265, w: 120, h: 22, bounce: true },
      { x: 390, y: 195, w: 200, h: 24 },
      { x: 40, y: 175, w: 180, h: 24 },
    ],
    stars: [
      { x: 310, y: 330 }, { x: 615, y: 310 }, { x: 820, y: 205 },
      { x: 490, y: 150 }, { x: 210, y: 130 }, { x: 680, y: 425 },
    ],
    enemies: [
      { x: 460, y: 444, range: 170, speed: 110 },
      { x: 490, y: 169, range: 80, speed: 85 },
    ],
    xp: 130,
  },
  {
    id: 5, biome: 'observatory', titleAr: 'قبة النجوم الأولى', titleEn: 'Starlight Dome',
    spawn: { x: 75, y: 400 }, key: { x: 480, y: 110 }, exit: { x: 865, y: 145 },
    platforms: [
      { x: 0, y: 470, w: 240, h: 70 },
      { x: 280, y: 410, w: 120, h: 22, bounce: true },
      { x: 470, y: 380, w: 140, h: 22, moveX: 85, speed: 1.5 },
      { x: 720, y: 470, w: 240, h: 70 },
      { x: 390, y: 170, w: 180, h: 24 },
      { x: 110, y: 245, w: 140, h: 24 },
      { x: 760, y: 205, w: 170, h: 24 },
    ],
    stars: [
      { x: 180, y: 200 }, { x: 340, y: 280 }, { x: 540, y: 330 },
      { x: 430, y: 125 }, { x: 530, y: 125 }, { x: 810, y: 425 },
    ],
    enemies: [
      { x: 820, y: 444, range: 85, speed: 105 },
      { x: 180, y: 219, range: 50, speed: 70 },
    ],
    xp: 150,
  },
  {
    id: 6, biome: 'observatory', titleAr: 'مدار الهلال', titleEn: 'Crescent Orbit',
    spawn: { x: 460, y: 400 }, key: { x: 85, y: 120 }, exit: { x: 865, y: 120 },
    platforms: [
      { x: 360, y: 460, w: 240, h: 80 },
      { x: 170, y: 375, w: 130, h: 22, moveY: 55, speed: 1.7 },
      { x: 660, y: 375, w: 130, h: 22, moveY: -55, speed: 1.7 },
      { x: 20, y: 185, w: 150, h: 24 },
      { x: 790, y: 185, w: 150, h: 24 },
      { x: 390, y: 235, w: 180, h: 22, bounce: true },
    ],
    stars: [
      { x: 235, y: 310 }, { x: 725, y: 310 }, { x: 440, y: 145 },
      { x: 520, y: 145 }, { x: 125, y: 140 }, { x: 825, y: 140 },
    ],
    enemies: [
      { x: 480, y: 434, range: 90, speed: 100 },
    ],
    xp: 165,
  },
  {
    id: 7, biome: 'observatory', titleAr: 'درج الكواكب', titleEn: 'Planetary Steps',
    spawn: { x: 70, y: 400 }, key: { x: 860, y: 110 }, exit: { x: 480, y: 105 },
    platforms: [
      { x: 0, y: 470, w: 210, h: 70 },
      { x: 250, y: 390, w: 120, h: 22, moveX: 50, speed: 1.8 },
      { x: 470, y: 330, w: 120, h: 22, moveX: -55, speed: 1.9 },
      { x: 670, y: 260, w: 110, h: 22, bounce: true },
      { x: 790, y: 170, w: 140, h: 24 },
      { x: 390, y: 165, w: 180, h: 24 },
      { x: 120, y: 220, w: 150, h: 24 },
    ],
    stars: [
      { x: 195, y: 175 }, { x: 310, y: 345 }, { x: 530, y: 285 },
      { x: 725, y: 195 }, { x: 830, y: 125 }, { x: 520, y: 120 },
    ],
    enemies: [
      { x: 195, y: 194, range: 55, speed: 85 },
      { x: 480, y: 139, range: 70, speed: 105 },
    ],
    xp: 185,
  },
  {
    id: 8, biome: 'oasis', titleAr: 'أسطح الشفق', titleEn: 'Twilight Rooftops',
    spawn: { x: 70, y: 400 }, key: { x: 840, y: 410 }, exit: { x: 870, y: 135 },
    platforms: [
      { x: 0, y: 470, w: 220, h: 70 },
      { x: 290, y: 470, w: 310, h: 70 },
      { x: 680, y: 470, w: 280, h: 70 },
      { x: 210, y: 330, w: 130, h: 22, bounce: true },
      { x: 430, y: 245, w: 160, h: 22, moveX: 80, speed: 2.0 },
      { x: 760, y: 195, w: 180, h: 24 },
    ],
    stars: [
      { x: 275, y: 255 }, { x: 510, y: 195 }, { x: 440, y: 425 },
      { x: 760, y: 425 }, { x: 800, y: 150 }, { x: 900, y: 150 },
    ],
    enemies: [
      { x: 445, y: 444, range: 120, speed: 120 },
      { x: 790, y: 444, range: 85, speed: 115 },
    ],
    xp: 205,
  },
  {
    id: 9, biome: 'oasis', titleAr: 'أبراج الرياح', titleEn: 'Wind Towers',
    spawn: { x: 70, y: 400 }, key: { x: 480, y: 95 }, exit: { x: 865, y: 410 },
    platforms: [
      { x: 0, y: 470, w: 200, h: 70 },
      { x: 240, y: 420, w: 95, h: 22, bounce: true },
      { x: 625, y: 420, w: 95, h: 22, bounce: true },
      { x: 760, y: 470, w: 200, h: 70 },
      { x: 370, y: 325, w: 220, h: 24 },
      { x: 110, y: 230, w: 150, h: 22, moveY: 50, speed: 2.0 },
      { x: 700, y: 230, w: 150, h: 22, moveY: -50, speed: 2.0 },
      { x: 390, y: 155, w: 180, h: 24 },
    ],
    stars: [
      { x: 185, y: 175 }, { x: 775, y: 175 }, { x: 430, y: 280 },
      { x: 530, y: 280 }, { x: 425, y: 110 }, { x: 535, y: 110 },
    ],
    enemies: [
      { x: 480, y: 299, range: 85, speed: 120 },
      { x: 480, y: 129, range: 70, speed: 110 },
    ],
    xp: 230,
  },
  {
    id: 10, biome: 'oasis', titleAr: 'قصر الفوانيس الكبير', titleEn: 'Grand Lantern Citadel',
    spawn: { x: 70, y: 400 }, key: { x: 85, y: 110 }, exit: { x: 870, y: 115 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 170, y: 380, w: 100, h: 22, bounce: true },
      { x: 690, y: 380, w: 100, h: 22, bounce: true },
      { x: 370, y: 330, w: 220, h: 22, moveX: 70, speed: 2.2 },
      { x: 20, y: 175, w: 160, h: 24 },
      { x: 780, y: 175, w: 160, h: 24 },
      { x: 390, y: 195, w: 180, h: 22, moveY: 45, speed: 1.9 },
    ],
    stars: [
      { x: 220, y: 270 }, { x: 740, y: 270 }, { x: 480, y: 285 },
      { x: 480, y: 140 }, { x: 150, y: 130 }, { x: 810, y: 130 },
    ],
    enemies: [
      { x: 310, y: 444, range: 130, speed: 130 },
      { x: 650, y: 444, range: 130, speed: 135 },
      { x: 480, y: 304, range: 85, speed: 115 },
    ],
    xp: 320,
  },
  {
    id: 11, biome: 'harbor', titleAr: 'رصيف المرجان', titleEn: 'Coral Pier',
    spawn: { x: 65, y: 400 }, key: { x: 860, y: 120 }, exit: { x: 100, y: 130 },
    platforms: [
      { x: 0, y: 470, w: 230, h: 70 },
      { x: 280, y: 415, w: 120, h: 22, moveX: 60, speed: 1.8 },
      { x: 520, y: 360, w: 120, h: 22, bounce: true },
      { x: 740, y: 470, w: 220, h: 70 },
      { x: 760, y: 190, w: 180, h: 24 },
      { x: 400, y: 210, w: 170, h: 22, moveX: -65, speed: 1.9 },
      { x: 20, y: 195, w: 180, h: 24 },
    ],
    stars: [
      { x: 340, y: 370 }, { x: 580, y: 250 }, { x: 820, y: 420 },
      { x: 810, y: 145 }, { x: 485, y: 165 }, { x: 155, y: 150 },
    ],
    enemies: [
      { x: 830, y: 444, range: 70, speed: 115 },
      { x: 110, y: 169, range: 60, speed: 95 },
    ],
    xp: 340,
  },
  {
    id: 12, biome: 'harbor', titleAr: 'أمواج اللؤلؤ', titleEn: 'Pearl Waves',
    spawn: { x: 70, y: 400 }, key: { x: 480, y: 105 }, exit: { x: 870, y: 405 },
    platforms: [
      { x: 0, y: 470, w: 200, h: 70 },
      { x: 240, y: 390, w: 110, h: 22, moveY: 60, speed: 2.0 },
      { x: 420, y: 420, w: 120, h: 22, bounce: true },
      { x: 610, y: 390, w: 110, h: 22, moveY: -60, speed: 2.0 },
      { x: 760, y: 470, w: 200, h: 70 },
      { x: 380, y: 165, w: 200, h: 24 },
    ],
    stars: [
      { x: 295, y: 310 }, { x: 665, y: 310 }, { x: 420, y: 120 },
      { x: 540, y: 120 }, { x: 130, y: 425 }, { x: 820, y: 425 },
    ],
    enemies: [
      { x: 480, y: 139, range: 80, speed: 120 },
      { x: 840, y: 444, range: 60, speed: 120 },
    ],
    xp: 360,
  },
  {
    id: 13, biome: 'harbor', titleAr: 'منارة الشرق', titleEn: 'Eastern Lighthouse',
    spawn: { x: 80, y: 400 }, key: { x: 110, y: 95 }, exit: { x: 865, y: 120 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 140, y: 385, w: 100, h: 22, bounce: true },
      { x: 360, y: 310, w: 180, h: 22, moveX: 90, speed: 2.2 },
      { x: 680, y: 240, w: 100, h: 22, bounce: true },
      { x: 20, y: 155, w: 180, h: 24 },
      { x: 340, y: 170, w: 190, h: 24 },
      { x: 780, y: 185, w: 160, h: 24 },
    ],
    stars: [
      { x: 190, y: 270 }, { x: 450, y: 265 }, { x: 730, y: 160 },
      { x: 435, y: 125 }, { x: 160, y: 110 }, { x: 620, y: 425 },
    ],
    enemies: [
      { x: 330, y: 444, range: 130, speed: 135 },
      { x: 680, y: 444, range: 140, speed: 140 },
      { x: 435, y: 144, range: 70, speed: 110 },
    ],
    xp: 380,
  },
  {
    id: 14, biome: 'harbor', titleAr: 'قناطر الملح', titleEn: 'Saltwater Arches',
    spawn: { x: 480, y: 400 }, key: { x: 860, y: 135 }, exit: { x: 85, y: 135 },
    platforms: [
      { x: 360, y: 470, w: 240, h: 70 },
      { x: 150, y: 405, w: 105, h: 22, bounce: true },
      { x: 705, y: 405, w: 105, h: 22, bounce: true },
      { x: 280, y: 295, w: 140, h: 22, moveY: 50, speed: 2.1 },
      { x: 540, y: 295, w: 140, h: 22, moveY: -50, speed: 2.1 },
      { x: 15, y: 200, w: 150, h: 24 },
      { x: 795, y: 200, w: 150, h: 24 },
      { x: 390, y: 185, w: 180, h: 22, moveX: 65, speed: 1.9 },
    ],
    stars: [
      { x: 202, y: 310 }, { x: 758, y: 310 }, { x: 350, y: 235 },
      { x: 610, y: 235 }, { x: 480, y: 135 }, { x: 480, y: 425 },
    ],
    enemies: [
      { x: 480, y: 444, range: 95, speed: 125 },
      { x: 480, y: 159, range: 65, speed: 105 },
    ],
    xp: 400,
  },
  {
    id: 15, biome: 'harbor', titleAr: 'خليج الفجر', titleEn: 'Dawn Cove',
    spawn: { x: 70, y: 380 }, key: { x: 480, y: 380 }, exit: { x: 870, y: 120 },
    platforms: [
      { x: 0, y: 465, w: 190, h: 75 },
      { x: 360, y: 455, w: 240, h: 85 },
      { x: 760, y: 465, w: 200, h: 75 },
      { x: 220, y: 340, w: 100, h: 22, bounce: true },
      { x: 635, y: 340, w: 100, h: 22, bounce: true },
      { x: 400, y: 245, w: 160, h: 22, moveX: 90, speed: 2.4 },
      { x: 785, y: 185, w: 160, h: 24 },
      { x: 25, y: 185, w: 160, h: 24 },
    ],
    stars: [
      { x: 105, y: 140 }, { x: 270, y: 235 }, { x: 480, y: 195 },
      { x: 685, y: 235 }, { x: 840, y: 420 }, { x: 810, y: 135 },
    ],
    enemies: [
      { x: 480, y: 429, range: 95, speed: 135 },
      { x: 860, y: 439, range: 70, speed: 130 },
      { x: 105, y: 159, range: 55, speed: 100 },
    ],
    xp: 430,
  },
  {
    id: 16, biome: 'citadel', titleAr: 'بوابة الغيوم', titleEn: 'Cloud Gate',
    spawn: { x: 70, y: 400 }, key: { x: 860, y: 110 }, exit: { x: 865, y: 410 },
    platforms: [
      { x: 0, y: 470, w: 220, h: 70 },
      { x: 270, y: 405, w: 115, h: 22, moveX: 70, speed: 2.3 },
      { x: 500, y: 335, w: 115, h: 22, moveY: 60, speed: 2.3 },
      { x: 720, y: 470, w: 240, h: 70 },
      { x: 760, y: 175, w: 170, h: 24 },
      { x: 380, y: 180, w: 190, h: 22, bounce: true },
      { x: 40, y: 215, w: 160, h: 24 },
    ],
    stars: [
      { x: 120, y: 170 }, { x: 330, y: 360 }, { x: 555, y: 255 },
      { x: 475, y: 110 }, { x: 805, y: 130 }, { x: 810, y: 420 },
    ],
    enemies: [
      { x: 830, y: 444, range: 85, speed: 145 },
      { x: 120, y: 189, range: 55, speed: 120 },
    ],
    xp: 460,
  },
  {
    id: 17, biome: 'citadel', titleAr: 'شرفة الشفق', titleEn: 'Crimson Balcony',
    spawn: { x: 80, y: 400 }, key: { x: 85, y: 105 }, exit: { x: 870, y: 105 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 200, y: 390, w: 100, h: 22, bounce: true },
      { x: 660, y: 390, w: 100, h: 22, bounce: true },
      { x: 375, y: 300, w: 210, h: 24 },
      { x: 18, y: 165, w: 165, h: 24 },
      { x: 777, y: 165, w: 165, h: 24 },
      { x: 385, y: 175, w: 190, h: 22, moveX: 85, speed: 2.5 },
    ],
    stars: [
      { x: 250, y: 265 }, { x: 710, y: 265 }, { x: 480, y: 255 },
      { x: 480, y: 130 }, { x: 155, y: 120 }, { x: 805, y: 120 },
    ],
    enemies: [
      { x: 290, y: 444, range: 130, speed: 145 },
      { x: 670, y: 444, range: 130, speed: 150 },
      { x: 480, y: 274, range: 80, speed: 130 },
    ],
    xp: 490,
  },
  {
    id: 18, biome: 'citadel', titleAr: 'جسر المعلقات', titleEn: 'Hanging Skyway',
    spawn: { x: 70, y: 400 }, key: { x: 480, y: 88 }, exit: { x: 870, y: 140 },
    platforms: [
      { x: 0, y: 470, w: 180, h: 70 },
      { x: 210, y: 405, w: 100, h: 22, moveY: 55, speed: 2.4 },
      { x: 370, y: 365, w: 110, h: 22, bounce: true },
      { x: 540, y: 365, w: 110, h: 22, bounce: true },
      { x: 700, y: 405, w: 100, h: 22, moveY: -55, speed: 2.4 },
      { x: 790, y: 205, w: 155, h: 24 },
      { x: 385, y: 150, w: 190, h: 24 },
      { x: 35, y: 205, w: 155, h: 24 },
    ],
    stars: [
      { x: 112, y: 160 }, { x: 260, y: 315 }, { x: 425, y: 230 },
      { x: 595, y: 230 }, { x: 750, y: 315 }, { x: 525, y: 105 },
    ],
    enemies: [
      { x: 480, y: 124, range: 75, speed: 135 },
      { x: 110, y: 179, range: 55, speed: 125 },
      { x: 865, y: 179, range: 55, speed: 125 },
    ],
    xp: 520,
  },
  {
    id: 19, biome: 'citadel', titleAr: 'برج العاصفة', titleEn: 'Gale Spire',
    spawn: { x: 480, y: 410 }, key: { x: 865, y: 105 }, exit: { x: 90, y: 105 },
    platforms: [
      { x: 360, y: 470, w: 240, h: 70 },
      { x: 135, y: 415, w: 95, h: 22, bounce: true },
      { x: 730, y: 415, w: 95, h: 22, bounce: true },
      { x: 265, y: 300, w: 130, h: 22, moveX: -65, speed: 2.6 },
      { x: 565, y: 300, w: 130, h: 22, moveX: 65, speed: 2.6 },
      { x: 385, y: 215, w: 190, h: 22, moveY: 45, speed: 2.2 },
      { x: 18, y: 170, w: 155, h: 24 },
      { x: 787, y: 170, w: 155, h: 24 },
    ],
    stars: [
      { x: 182, y: 270 }, { x: 778, y: 270 }, { x: 330, y: 255 },
      { x: 630, y: 255 }, { x: 480, y: 145 }, { x: 480, y: 425 },
    ],
    enemies: [
      { x: 480, y: 444, range: 95, speed: 150 },
      { x: 480, y: 189, range: 75, speed: 130 },
    ],
    xp: 560,
  },
  {
    id: 20, biome: 'citadel', titleAr: 'عرش النور الأعلى', titleEn: 'Crown of Starlight',
    spawn: { x: 70, y: 400 }, key: { x: 865, y: 100 }, exit: { x: 480, y: 92 },
    platforms: [
      { x: 0, y: 470, w: 960, h: 70 },
      { x: 140, y: 390, w: 95, h: 22, bounce: true },
      { x: 725, y: 390, w: 95, h: 22, bounce: true },
      { x: 365, y: 345, w: 230, h: 22, moveX: 85, speed: 2.6 },
      { x: 20, y: 220, w: 155, h: 22, moveY: 45, speed: 2.3 },
      { x: 785, y: 165, w: 155, h: 24 },
      { x: 385, y: 155, w: 190, h: 24 },
      { x: 225, y: 205, w: 110, h: 22, bounce: true },
    ],
    stars: [
      { x: 185, y: 280 }, { x: 775, y: 280 }, { x: 480, y: 295 },
      { x: 95, y: 160 }, { x: 825, y: 120 }, { x: 525, y: 110 },
    ],
    enemies: [
      { x: 260, y: 444, range: 125, speed: 155 },
      { x: 700, y: 444, range: 125, speed: 155 },
      { x: 480, y: 319, range: 90, speed: 140 },
      { x: 480, y: 129, range: 65, speed: 130 },
    ],
    xp: 750,
  },
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

interface Afterimage {
  x: number;
  y: number;
  life: number;
  facing: number;
}

interface ShrineDef {
  x: number;
  y: number;
  biome: BiomeKey;
  nameAr: string;
  nameEn: string;
}

interface WorldWave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  color: string;
}

const WORLD_W = 4800;
const WORLD_H = 680;
const WORLD_FLOOR_Y = 610;
const ZONE_WIDTH = 960;
const ZONE_BIOMES: BiomeKey[] = ['courtyard', 'observatory', 'oasis', 'harbor', 'citadel'];

const OPEN_WORLD_PLATFORMS: PlatformDef[] = [
  // Continuous scenic valley floor across all 5 realms
  { x: 0, y: WORLD_FLOOR_Y, w: WORLD_W, h: 90 },

  // Realm 1: Andalusian Court (0 - 960)
  { x: 180, y: 500, w: 170, h: 24 },
  { x: 430, y: 405, w: 190, h: 24 },
  { x: 690, y: 495, w: 120, h: 22, bounce: true },
  { x: 520, y: 270, w: 200, h: 24 },
  { x: 240, y: 295, w: 150, h: 22, moveX: 55, speed: 1.5 },

  // Realm 2: Star Observatory (960 - 1920)
  { x: 1020, y: 500, w: 160, h: 24 },
  { x: 1230, y: 410, w: 130, h: 22, bounce: true },
  { x: 1410, y: 315, w: 200, h: 24 },
  { x: 1650, y: 440, w: 180, h: 22, moveY: 50, speed: 1.7 },
  { x: 1120, y: 220, w: 190, h: 24 },
  { x: 1530, y: 175, w: 190, h: 24 },

  // Realm 3: Golden Oasis (1920 - 2880)
  { x: 1980, y: 505, w: 150, h: 22, bounce: true },
  { x: 2170, y: 390, w: 210, h: 24 },
  { x: 2460, y: 320, w: 160, h: 22, moveX: 70, speed: 1.9 },
  { x: 2670, y: 465, w: 160, h: 24 },
  { x: 2050, y: 235, w: 180, h: 24 },
  { x: 2340, y: 185, w: 180, h: 24 },

  // Realm 4: Pearl Harbor (2880 - 3840)
  { x: 2940, y: 500, w: 190, h: 24 },
  { x: 3190, y: 440, w: 115, h: 22, bounce: true },
  { x: 3360, y: 330, w: 220, h: 24 },
  { x: 3630, y: 465, w: 160, h: 22, bounce: true },
  { x: 3110, y: 210, w: 180, h: 22, moveX: 60, speed: 1.8 },
  { x: 3560, y: 225, w: 200, h: 24 },

  // Realm 5: Sky Citadel (3840 - 4800)
  { x: 3920, y: 495, w: 120, h: 22, bounce: true },
  { x: 4090, y: 365, w: 200, h: 24 },
  { x: 4350, y: 285, w: 150, h: 22, moveY: 45, speed: 2.0 },
  { x: 4530, y: 425, w: 180, h: 24 },
  { x: 4160, y: 175, w: 220, h: 24 },
  { x: 4520, y: 155, w: 220, h: 24 },
];

const OPEN_WORLD_SHRINES: ShrineDef[] = [
  { x: 525, y: 365, biome: 'courtyard', nameAr: 'منارة الفناء', nameEn: 'Court Shrine' },
  { x: 1510, y: 275, biome: 'observatory', nameAr: 'منارة المرصد', nameEn: 'Observatory Shrine' },
  { x: 2275, y: 350, biome: 'oasis', nameAr: 'منارة الواحة', nameEn: 'Oasis Shrine' },
  { x: 3470, y: 290, biome: 'harbor', nameAr: 'منارة المرفأ', nameEn: 'Harbor Shrine' },
  { x: 4630, y: 115, biome: 'citadel', nameAr: 'منارة السماء الكبرى', nameEn: 'Grand Citadel Shrine' },
];

const OPEN_WORLD_STARS: StarDef[] = [
  // Courtyard
  { x: 265, y: 455 }, { x: 485, y: 360 }, { x: 620, y: 225 }, { x: 315, y: 250 }, { x: 750, y: 340 },
  // Observatory
  { x: 1100, y: 455 }, { x: 1295, y: 265 }, { x: 1215, y: 175 }, { x: 1625, y: 130 }, { x: 1740, y: 360 },
  // Oasis
  { x: 2055, y: 335 }, { x: 2140, y: 190 }, { x: 2430, y: 140 }, { x: 2540, y: 275 }, { x: 2750, y: 420 },
  // Harbor
  { x: 3035, y: 455 }, { x: 3245, y: 295 }, { x: 3200, y: 165 }, { x: 3660, y: 180 }, { x: 3710, y: 330 },
  // Citadel
  { x: 3980, y: 325 }, { x: 4190, y: 320 }, { x: 4270, y: 130 }, { x: 4425, y: 210 }, { x: 4620, y: 380 },
];

const OPEN_WORLD_KEYS: StarDef[] = [
  { x: 620, y: 185 },
  { x: 2430, y: 100 },
  { x: 4270, y: 90 },
];

const OPEN_WORLD_ENEMIES: EnemyDef[] = [
  { x: 420, y: WORLD_FLOOR_Y - 26, range: 160, speed: 95 },
  { x: 820, y: WORLD_FLOOR_Y - 26, range: 130, speed: 105 },
  { x: 1350, y: WORLD_FLOOR_Y - 26, range: 180, speed: 115 },
  { x: 1780, y: WORLD_FLOOR_Y - 26, range: 130, speed: 120 },
  { x: 2300, y: WORLD_FLOOR_Y - 26, range: 190, speed: 125 },
  { x: 2700, y: WORLD_FLOOR_Y - 26, range: 140, speed: 130 },
  { x: 3250, y: WORLD_FLOOR_Y - 26, range: 185, speed: 135 },
  { x: 3680, y: WORLD_FLOOR_Y - 26, range: 140, speed: 140 },
  { x: 4250, y: WORLD_FLOOR_Y - 26, range: 200, speed: 145 },
  { x: 4610, y: WORLD_FLOOR_Y - 26, range: 140, speed: 150 },
];

const STORAGE_KEY = 'noor_lantern_quest_v1';

interface QuestProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
  openWorldUnlocked?: boolean;
  openWorldShrines?: number;
  openWorldStars?: number;
}

function loadProgress(): QuestProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as QuestProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestScore: {} };
}

export const LanternQuest: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const triggerFactRef = useRef(triggerFact);
  triggerFactRef.current = triggerFact;
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<QuestProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState(0);
  const [isOpenWorld, setIsOpenWorld] = useState(false);
  const [mode, setMode] = useState<'playing' | 'won' | 'lost' | 'levels'>('playing');
  const [hud, setHud] = useState({
    score: 0, hp: 3, stars: 0, totalStars: 6, hasKey: false, dashReady: 1,
    shrines: 0, totalShrines: OPEN_WORLD_SHRINES.length, secretKeys: 0, totalKeys: OPEN_WORLD_KEYS.length,
    zoneBiome: 'courtyard' as BiomeKey,
  });
  const [earnedStars, setEarnedStars] = useState(0);
  const [worldBanner, setWorldBanner] = useState<string>('');
  const bannerTimerRef = useRef<number>(0);

  const inputRef = useRef({ left: false, right: false, jumpQueued: false, dashQueued: false });
  const keyDirRef = useRef({ left: false, right: false });
  const touchDirRef = useRef<SlideDirection>(null);
  const syncHorizontalInput = useCallback(() => {
    const merged = mergeHorizontalInput(keyDirRef.current.left, keyDirRef.current.right, touchDirRef.current);
    inputRef.current.left = merged.left;
    inputRef.current.right = merged.right;
  }, []);
  const levelRef = useRef<LevelDef>(LANTERN_LEVELS[0]);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const isOpenWorldRef = useRef(isOpenWorld);
  isOpenWorldRef.current = isOpenWorld;
  const lastZoneRef = useRef<number>(-1);
  const worldAwardedRef = useRef<boolean>(false);

  const showWorldBanner = useCallback((msg: string, ms = 2200) => {
    window.clearTimeout(bannerTimerRef.current);
    setWorldBanner(msg);
    bannerTimerRef.current = window.setTimeout(() => setWorldBanner(''), ms);
  }, []);

  const gameRef = useRef({
    px: 80, py: 400, vx: 0, vy: 0,
    camX: 0, camY: 0,
    facing: 1,
    onGround: false,
    jumpsLeft: 2,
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
    hasKey: false,
    starsCollected: [] as boolean[],
    shrinesLit: [] as boolean[],
    secretKeysCollected: [] as boolean[],
    enemies: [] as Array<{ x: number; y: number; baseX: number; dir: number; range: number; speed: number; alive: boolean; respawn: number }>,
    ribbon: [] as Array<{ x: number; y: number }>,
    particles: [] as Particle[],
    waves: [] as WorldWave[],
    popups: [] as FloatingText[],
    afterimages: [] as Afterimage[],
  });

  const spawnBurst = (x: number, y: number, color: string, count = 14) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 190;
      g.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  };

  const resetLevel = useCallback((idx: number) => {
    const lvl = LANTERN_LEVELS[idx];
    levelRef.current = lvl;
    setLevelIdx(idx);
    setIsOpenWorld(false);
    isOpenWorldRef.current = false;
    setWorldBanner('');
    const g = gameRef.current;
    g.px = lvl.spawn.x;
    g.py = lvl.spawn.y;
    g.camX = 0;
    g.camY = 0;
    g.vx = 0;
    g.vy = 0;
    g.facing = 1;
    g.onGround = false;
    g.jumpsLeft = 2;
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
    g.hasKey = false;
    g.starsCollected = lvl.stars.map(() => false);
    g.shrinesLit = OPEN_WORLD_SHRINES.map(() => false);
    g.secretKeysCollected = OPEN_WORLD_KEYS.map(() => false);
    g.enemies = lvl.enemies.map((e) => ({
      x: e.x, y: e.y, baseX: e.x, dir: 1, range: e.range, speed: e.speed, alive: true, respawn: 0,
    }));
    g.ribbon = Array.from({ length: 7 }, () => ({ x: lvl.spawn.x, y: lvl.spawn.y }));
    g.particles = [];
    g.waves = [];
    g.popups = [];
    g.afterimages = [];
    setHud({
      score: 0, hp: 3, stars: 0, totalStars: lvl.stars.length, hasKey: false, dashReady: 1,
      shrines: 0, totalShrines: OPEN_WORLD_SHRINES.length, secretKeys: 0, totalKeys: OPEN_WORLD_KEYS.length,
      zoneBiome: lvl.biome,
    });
    setEarnedStars(0);
    setMode('playing');
  }, []);

  const startOpenWorld = useCallback((fromVictory = false) => {
    setIsOpenWorld(true);
    isOpenWorldRef.current = true;
    lastZoneRef.current = 0;
    worldAwardedRef.current = false;
    const g = gameRef.current;
    g.px = 110;
    g.py = WORLD_FLOOR_Y - 50;
    g.camX = 0;
    g.camY = WORLD_H - CH;
    g.vx = 0;
    g.vy = 0;
    g.facing = 1;
    g.onGround = false;
    g.jumpsLeft = 2;
    g.hp = 3;
    g.invuln = 0.8;
    g.dashTimer = 0;
    g.dashCooldown = 0;
    g.squashX = 1;
    g.squashY = 1;
    g.smileTimer = 1.4;
    g.time = 0;
    g.shake = fromVictory ? 6 : 0;
    g.score = 0;
    g.hasKey = true;
    g.starsCollected = OPEN_WORLD_STARS.map(() => false);
    g.shrinesLit = OPEN_WORLD_SHRINES.map(() => false);
    g.secretKeysCollected = OPEN_WORLD_KEYS.map(() => false);
    g.enemies = OPEN_WORLD_ENEMIES.map((e) => ({
      x: e.x, y: e.y, baseX: e.x, dir: 1, range: e.range, speed: e.speed, alive: true, respawn: 0,
    }));
    g.ribbon = Array.from({ length: 7 }, () => ({ x: g.px, y: g.py }));
    g.particles = [];
    g.waves = [];
    g.popups = [];
    g.afterimages = [];
    if (fromVictory) {
      g.waves.push({ x: g.px, y: g.py, r: 20, maxR: 260, life: 0.7, color: '#fcca66' });
      spawnBurst(g.px + 60, g.py - 40, '#fcca66', 28);
      spawnBurst(g.px + 140, g.py - 80, '#2dd4bf', 22);
    }
    setHud({
      score: 0, hp: 3, stars: 0, totalStars: OPEN_WORLD_STARS.length, hasKey: true, dashReady: 1,
      shrines: 0, totalShrines: OPEN_WORLD_SHRINES.length, secretKeys: 0, totalKeys: OPEN_WORLD_KEYS.length,
      zoneBiome: 'courtyard',
    });
    setMode('playing');
    showWorldBanner(
      fromVictory
        ? isAr ? '🎉 فُتح العالم المفتوح! استكشف العوالم الـ 5 وأضئ المنارات!' : 'Open World Unlocked! Explore all 5 realms & light the Shrines!'
        : isAr ? 'العالم المفتوح — فناء الأندلس' : 'Open World — Andalusian Court',
      3000
    );
  }, [isAr, showWorldBanner]);

  useEffect(() => {
    resetLevel(0);
  }, [resetLevel]);

  // Keyboard bindings
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
        e.preventDefault();
      }
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') { keyDirRef.current.left = true; syncHorizontalInput(); }
      if (k === 'arrowright' || k === 'd') { keyDirRef.current.right = true; syncHorizontalInput(); }
      if (k === 'arrowup' || k === 'w' || k === ' ') inputRef.current.jumpQueued = true;
      if (k === 'shift' || k === 'k' || k === 'x') inputRef.current.dashQueued = true;
      if (k === 'r') {
        if (isOpenWorldRef.current) startOpenWorld(false);
        else resetLevel(levelIdx);
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') { keyDirRef.current.left = false; syncHorizontalInput(); }
      if (k === 'arrowright' || k === 'd') { keyDirRef.current.right = false; syncHorizontalInput(); }
    };
    const onBlur = () => {
      keyDirRef.current.left = false;
      keyDirRef.current.right = false;
      syncHorizontalInput();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', onBlur);
    };
  }, [levelIdx, resetLevel, startOpenWorld, syncHorizontalInput]);

  // Main 60 FPS canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const getPlatformPos = (p: PlatformDef, t: number) => ({
      x: p.x + (p.moveX ? Math.sin(t * (p.speed || 1.5)) * p.moveX : 0),
      y: p.y + (p.moveY ? Math.sin(t * (p.speed || 1.5)) * p.moveY : 0),
      w: p.w,
      h: p.h,
      bounce: p.bounce,
    });

    const tick = (now: number) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;
      const g = gameRef.current;
      const lvl = levelRef.current;
      const openWorld = isOpenWorldRef.current;
      const zoneIdx = openWorld ? Math.max(0, Math.min(4, Math.floor(g.px / ZONE_WIDTH))) : 0;
      const activeBiomeKey: BiomeKey = openWorld ? ZONE_BIOMES[zoneIdx] : lvl.biome;
      const biome = BIOMES[activeBiomeKey];
      const activePlatforms = openWorld ? OPEN_WORLD_PLATFORMS : lvl.platforms;
      const activeStars = openWorld ? OPEN_WORLD_STARS : lvl.stars;
      const worldW = openWorld ? WORLD_W : CW;
      const worldH = openWorld ? WORLD_H : CH;

      if (modeRef.current === 'playing') {
        g.time += dt;
        g.invuln = Math.max(0, g.invuln - dt);
        g.dashCooldown = Math.max(0, g.dashCooldown - dt);
        g.smileTimer = Math.max(0, g.smileTimer - dt);
        g.shake = Math.max(0, g.shake - dt * 18);
        g.blinkTimer -= dt;
        if (g.blinkTimer < -0.14) g.blinkTimer = 2.4 + Math.random() * 2;

        // Zone transition banner in Open World
        if (openWorld && zoneIdx !== lastZoneRef.current) {
          lastZoneRef.current = zoneIdx;
          const b = BIOMES[ZONE_BIOMES[zoneIdx]];
          showWorldBanner(isAr ? `${b.nameAr}` : `${b.nameEn}`, 1800);
        }

        // Smooth squash recovery
        g.squashX += (1 - g.squashX) * Math.min(1, dt * 12);
        g.squashY += (1 - g.squashY) * Math.min(1, dt * 12);

        // Dash trigger
        if (inputRef.current.dashQueued) {
          inputRef.current.dashQueued = false;
          if (g.dashCooldown <= 0 && g.dashTimer <= 0) {
            g.dashTimer = DASH_DURATION;
            g.dashCooldown = DASH_COOLDOWN;
            g.vx = g.facing * DASH_SPEED;
            g.vy = 0;
            g.squashX = 1.38;
            g.squashY = 0.72;
            playSound('dash');
            spawnBurst(g.px, g.py, '#fcca66', 10);
          }
        }

        // Horizontal movement
        if (g.dashTimer > 0) {
          g.dashTimer -= dt;
          g.afterimages.push({ x: g.px, y: g.py, life: 0.25, facing: g.facing });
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
          g.vy = Math.min(820, g.vy);
        }

        // Jump + Double jump
        if (inputRef.current.jumpQueued) {
          inputRef.current.jumpQueued = false;
          if (g.jumpsLeft > 0) {
            const isDouble = !g.onGround;
            g.vy = isDouble ? -JUMP_VEL * 0.92 : -JUMP_VEL;
            g.jumpsLeft -= 1;
            g.onGround = false;
            g.dashTimer = 0;
            g.squashX = 0.78;
            g.squashY = 1.28;
            playSound('jump');
            spawnBurst(g.px, g.py + 22, isDouble ? '#2dd4bf' : '#fef3c7', isDouble ? 10 : 6);
          }
        }

        // Move & platform collisions
        const prevY = g.py;
        g.px += g.vx * dt;
        g.py += g.vy * dt;

        // World bounds
        if (g.px < 26) { g.px = 26; g.vx = Math.max(0, g.vx); }
        if (g.px > worldW - 26) { g.px = worldW - 26; g.vx = Math.min(0, g.vx); }
        if (g.py < 28) { g.py = 28; g.vy = Math.max(0, g.vy); }

        const radius = 22;
        let landed = false;
        for (const pDef of activePlatforms) {
          const p = getPlatformPos(pDef, g.time);
          if (
            g.vy >= 0 &&
            g.px + radius * 0.75 > p.x &&
            g.px - radius * 0.75 < p.x + p.w &&
            prevY + radius <= p.y + 16 &&
            g.py + radius >= p.y
          ) {
            g.py = p.y - radius;
            if (p.bounce) {
              g.vy = -JUMP_VEL * 1.38;
              g.jumpsLeft = 2;
              g.squashX = 0.68;
              g.squashY = 1.42;
              g.shake = 3.5;
              playSound('jump');
              spawnBurst(g.px, p.y, '#2dd4bf', 12);
            } else {
              if (!g.onGround && g.vy > 180) {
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

        // Pit fall (stages only; open world has a full valley floor)
        if (!openWorld && g.py > worldH + 60) {
          g.hp -= 1;
          g.shake = 7;
          playSound('hit');
          if (g.hp <= 0) {
            setMode('lost');
          } else {
            g.px = lvl.spawn.x;
            g.py = lvl.spawn.y;
            g.vx = 0;
            g.vy = 0;
            g.invuln = 1.2;
          }
        }

        // Smooth camera tracking
        if (openWorld) {
          const targetCamX = Math.max(0, Math.min(WORLD_W - CW, g.px - CW / 2 + g.facing * 60));
          const targetCamY = Math.max(0, Math.min(WORLD_H - CH, g.py - CH / 2));
          g.camX += (targetCamX - g.camX) * Math.min(1, dt * 6.5);
          g.camY += (targetCamY - g.camY) * Math.min(1, dt * 5.5);
        } else {
          g.camX = 0;
          g.camY = 0;
        }

        // Collect stars
        activeStars.forEach((st, i) => {
          if (g.starsCollected[i]) return;
          if (Math.hypot(g.px - st.x, g.py - st.y) < 38) {
            g.starsCollected[i] = true;
            g.score += 100;
            g.smileTimer = 0.8;
            playSound('coin');
            spawnBurst(st.x, st.y, '#fcca66', 14);
            g.popups.push({ x: st.x, y: st.y - 12, text: '+100', life: 0.75, color: '#fcca66' });
            if (openWorld) {
              const starTotal = g.starsCollected.filter(Boolean).length;
              setProgress((prev) => {
                const next: QuestProgress = {
                  ...prev,
                  openWorldStars: Math.max(prev.openWorldStars || 0, starTotal),
                };
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                return next;
              });
            }
          }
        });

        // Open World Shrines & Secret Keys
        if (openWorld) {
          OPEN_WORLD_SHRINES.forEach((sh, i) => {
            if (g.shrinesLit[i]) return;
            if (Math.hypot(g.px - sh.x, g.py - sh.y) < 52) {
              g.shrinesLit[i] = true;
              g.hp = 3;
              g.score += 300;
              g.smileTimer = 1.25;
              g.shake = 5;
              playSound('success');
              g.waves.push({ x: sh.x, y: sh.y, r: 16, maxR: 185, life: 0.58, color: '#fde047' });
              spawnBurst(sh.x, sh.y, '#fde047', 24);
              g.popups.push({ x: sh.x, y: sh.y - 34, text: isAr ? 'منارة مضاءة! +300' : 'SHRINE LIT! +300', life: 1.2, color: '#fde047' });
              const litCount = g.shrinesLit.filter(Boolean).length;
              setProgress((prev) => {
                const next: QuestProgress = {
                  ...prev,
                  openWorldShrines: Math.max(prev.openWorldShrines || 0, litCount),
                };
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                return next;
              });
              if (litCount === OPEN_WORLD_SHRINES.length && !worldAwardedRef.current) {
                worldAwardedRef.current = true;
                addXp(1000);
                showWorldBanner(
                  isAr ? 'أضأت جميع منارات العالم المفتوح! +1000 XP!' : 'All 5 World Shrines Lit! +1000 XP!',
                  3400
                );
              }
              triggerFactRef.current();
            }
          });

          OPEN_WORLD_KEYS.forEach((sk, i) => {
            if (g.secretKeysCollected[i]) return;
            if (Math.hypot(g.px - sk.x, g.py - sk.y) < 42) {
              g.secretKeysCollected[i] = true;
              g.score += 400;
              g.smileTimer = 1.2;
              g.shake = 4;
              playSound('match');
              spawnBurst(sk.x, sk.y, '#2dd4bf', 22);
              g.popups.push({ x: sk.x, y: sk.y - 20, text: isAr ? 'مفتاح سري +400!' : 'SECRET KEY +400!', life: 1.15, color: '#2dd4bf' });
            }
          });
        } else if (!g.hasKey && Math.hypot(g.px - lvl.key.x, g.py - lvl.key.y) < 42) {
          g.hasKey = true;
          g.score += 200;
          g.smileTimer = 1.1;
          g.shake = 3;
          playSound('match');
          spawnBurst(lvl.key.x, lvl.key.y, '#2dd4bf', 20);
          g.popups.push({ x: lvl.key.x, y: lvl.key.y - 18, text: isAr ? 'المفتاح!' : 'KEY!', life: 1.0, color: '#2dd4bf' });
        }

        // Update patrolling enemies
        for (const en of g.enemies) {
          if (!en.alive) {
            en.respawn -= dt;
            if (en.respawn <= 0) en.alive = true;
            continue;
          }
          en.x += en.dir * en.speed * dt;
          if (en.x > en.baseX + en.range) en.dir = -1;
          if (en.x < en.baseX - en.range) en.dir = 1;

          const dist = Math.hypot(g.px - en.x, g.py - en.y);
          if (dist < 40) {
            if (g.dashTimer > 0) {
              en.alive = false;
              en.respawn = 5.5;
              g.score += 150;
              g.shake = 5;
              g.smileTimer = 0.8;
              playSound('match');
              spawnBurst(en.x, en.y, '#c084fc', 18);
              g.popups.push({ x: en.x, y: en.y - 18, text: '+150!', life: 0.9, color: '#e879f9' });
            } else if (g.invuln <= 0) {
              g.hp -= 1;
              g.invuln = 1.4;
              g.vy = -340;
              g.vx = (g.px < en.x ? -1 : 1) * 260;
              g.shake = 8;
              playSound('hit');
              spawnBurst(g.px, g.py, '#fb7185', 14);
              if (g.hp <= 0) {
                if (openWorld) {
                  // Friendly respawn at nearest biome start in Open World
                  g.hp = 3;
                  g.px = zoneIdx * ZONE_WIDTH + 90;
                  g.py = WORLD_FLOOR_Y - 50;
                  g.vx = 0;
                  g.vy = 0;
                  g.invuln = 1.8;
                  showWorldBanner(isAr ? 'أعدت التوهّج في بداية الإقليم!' : 'Lantern Rekindled at Realm Entry!', 1800);
                } else {
                  setMode('lost');
                }
              }
            }
          }
        }

        // Check Portal Exit (Campaign levels only)
        if (!openWorld && g.hasKey && Math.hypot(g.px - lvl.exit.x, g.py - lvl.exit.y) < 52) {
          const collected = g.starsCollected.filter(Boolean).length;
          const total = lvl.stars.length;
          const stars = collected === total && g.hp >= 2 ? 3 : collected >= Math.ceil(total * 0.6) ? 2 : 1;
          const isFinalLevel = lvl.id === LANTERN_LEVELS.length;
          setEarnedStars(stars);
          playSound('success');
          spawnBurst(lvl.exit.x, lvl.exit.y, '#fcca66', 28);
          setProgress((prev) => {
            const next: QuestProgress = {
              ...prev,
              stars: { ...prev.stars, [lvl.id]: Math.max(prev.stars[lvl.id] || 0, stars) },
              bestScore: { ...prev.bestScore, [lvl.id]: Math.max(prev.bestScore[lvl.id] || 0, g.score) },
              openWorldUnlocked: prev.openWorldUnlocked || isFinalLevel,
            };
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
            return next;
          });
          addXp(lvl.xp);
          triggerFactRef.current();

          if (isFinalLevel) {
            // Convert directly into seamless Open World Mode!
            startOpenWorld(true);
            return;
          } else {
            setMode('won');
          }
        }

        // Trailing silk ribbon physics
        if (g.ribbon.length > 0) {
          g.ribbon[0].x = g.px - g.facing * 10;
          g.ribbon[0].y = g.py + 2;
          for (let i = 1; i < g.ribbon.length; i++) {
            const prev = g.ribbon[i - 1];
            const cur = g.ribbon[i];
            cur.x += (prev.x - g.facing * 7 - cur.x) * Math.min(1, dt * 16);
            cur.y += (prev.y + Math.sin(g.time * 9 + i) * 3 - cur.y) * Math.min(1, dt * 14);
          }
        }

        // Particles, waves & afterimages
        g.particles = g.particles.filter((p) => {
          p.life -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 320 * dt;
          return p.life > 0;
        });
        g.waves = g.waves.filter((w) => {
          w.life -= dt;
          w.r += (w.maxR - w.r) * Math.min(1, dt * 8);
          return w.life > 0;
        });
        g.popups = g.popups.filter((f) => {
          f.life -= dt;
          f.y -= 48 * dt;
          return f.life > 0;
        });
        g.afterimages = g.afterimages.filter((a) => {
          a.life -= dt;
          return a.life > 0;
        });

        hudTimer += dt;
        if (hudTimer > 0.08) {
          hudTimer = 0;
          setHud({
            score: g.score,
            hp: g.hp,
            stars: g.starsCollected.filter(Boolean).length,
            totalStars: activeStars.length,
            hasKey: g.hasKey,
            dashReady: Math.max(0, 1 - g.dashCooldown / DASH_COOLDOWN),
            shrines: g.shrinesLit.filter(Boolean).length,
            totalShrines: OPEN_WORLD_SHRINES.length,
            secretKeys: g.secretKeysCollected.filter(Boolean).length,
            totalKeys: OPEN_WORLD_KEYS.length,
            zoneBiome: activeBiomeKey,
          });
        }
      }

      // === RENDER ===
      ctx.save();
      if (g.shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * g.shake * 1.4, (Math.random() - 0.5) * g.shake * 1.4);
      }

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, CH);
      sky.addColorStop(0, biome.skyTop);
      sky.addColorStop(1, biome.skyBottom);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CW, CH);

      // Twinkling background stars (parallax)
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 173 + 41 - g.camX * 0.15) % CW + CW) % CW;
        const sy = (i * 97 + 23) % 280;
        const alpha = 0.25 + 0.55 * Math.abs(Math.sin(g.time * (1.2 + (i % 3) * 0.4) + i));
        ctx.fillStyle = `rgba(254, 243, 199, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0 ? 2.2 : 1.3), 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing Moon Crescent
      ctx.save();
      ctx.translate(820 - (openWorld ? g.camX * 0.04 : 0), 92);
      const mGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 88);
      mGlow.addColorStop(0, 'rgba(252,202,102,0.38)');
      mGlow.addColorStop(1, 'rgba(252,202,102,0)');
      ctx.fillStyle = mGlow;
      ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = biome.skyTop;
      ctx.beginPath(); ctx.arc(10, -6, 24, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Parallax Domes & Arches silhouette
      ctx.fillStyle = biome.hill1;
      ctx.beginPath();
      ctx.moveTo(0, CH);
      ctx.lineTo(0, 390);
      const hillShift = (g.camX * 0.28) % 120;
      for (let x = -120; x <= CW + 120; x += 120) {
        ctx.quadraticCurveTo(x + 60 - hillShift, 330, x + 120 - hillShift, 390);
      }
      ctx.lineTo(CW, CH);
      ctx.closePath();
      ctx.fill();

      // Apply camera transform for world-space entities
      ctx.save();
      ctx.translate(-g.camX, -g.camY);

      // Realm boundary pillars in Open World
      if (openWorld) {
        for (let z = 1; z < 5; z++) {
          const bx = z * ZONE_WIDTH;
          ctx.save();
          ctx.strokeStyle = 'rgba(252,202,102,0.32)';
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 10]);
          ctx.beginPath(); ctx.moveTo(bx, 60); ctx.lineTo(bx, WORLD_FLOOR_Y); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(252,202,102,0.65)';
          ctx.font = 'bold 14px Cairo, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(isAr ? BIOMES[ZONE_BIOMES[z]].nameAr : BIOMES[ZONE_BIOMES[z]].nameEn, bx, WORLD_FLOOR_Y - 12);
          ctx.restore();
        }
      }

      // Platforms
      for (const pDef of activePlatforms) {
        const p = getPlatformPos(pDef, g.time);
        if (p.x + p.w < g.camX - 40 || p.x > g.camX + CW + 40) continue;
        ctx.save();
        ctx.fillStyle = p.bounce ? '#0f766e' : biome.platBody;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, 10);
        ctx.fill();
        ctx.fillStyle = p.bounce ? '#2dd4bf' : biome.platTop;
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, 8, [10, 10, 2, 2]);
        ctx.fill();
        if (p.bounce) {
          ctx.strokeStyle = '#99f6e4';
          ctx.lineWidth = 2;
          const pulse = Math.sin(g.time * 6) * 3;
          ctx.beginPath();
          ctx.moveTo(p.x + 18, p.y - 4 + pulse);
          ctx.quadraticCurveTo(p.x + p.w / 2, p.y - 12 + pulse, p.x + p.w - 18, p.y - 4 + pulse);
          ctx.stroke();
        }
        ctx.restore();
      }

      if (openWorld) {
        // 5 Grand Shrine Lanterns
        OPEN_WORLD_SHRINES.forEach((sh, i) => {
          const lit = g.shrinesLit[i];
          ctx.save();
          ctx.translate(sh.x, sh.y);
          const sg = ctx.createRadialGradient(0, -14, 6, 0, -14, lit ? 90 : 48);
          sg.addColorStop(0, lit ? 'rgba(253,224,71,0.7)' : 'rgba(255,255,255,0.16)');
          sg.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, -14, lit ? 90 : 48, 0, Math.PI * 2); ctx.fill();
          // Pedestal
          ctx.fillStyle = '#334155';
          ctx.fillRect(-10, 6, 20, 34);
          // Lantern dome
          ctx.fillStyle = lit ? '#fde047' : '#475569';
          ctx.strokeStyle = lit ? '#fffbeb' : '#94a3b8';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(-20, -34, 40, 42, [20, 20, 8, 8]); ctx.fill(); ctx.stroke();
          if (lit) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(0, -13 + Math.sin(g.time * 6 + i) * 3, 7, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        });

        // 3 Secret Sky Keys
        OPEN_WORLD_KEYS.forEach((sk, i) => {
          if (g.secretKeysCollected[i]) return;
          const ky = sk.y + Math.sin(g.time * 4 + i) * 7;
          ctx.save();
          ctx.translate(sk.x, ky);
          const kg = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
          kg.addColorStop(0, 'rgba(45,212,191,0.55)');
          kg.addColorStop(1, 'rgba(45,212,191,0)');
          ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fcca66'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(0, -8, 9, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, 20); ctx.moveTo(0, 14); ctx.lineTo(8, 14); ctx.moveTo(0, 20); ctx.lineTo(6, 20); ctx.stroke();
          ctx.restore();
        });
      } else {
        // Grand Portal Exit Arch
        ctx.save();
        ctx.translate(lvl.exit.x, lvl.exit.y);
        const portalGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, 62);
        portalGlow.addColorStop(0, g.hasKey ? 'rgba(45,212,191,0.55)' : 'rgba(255,255,255,0.12)');
        portalGlow.addColorStop(1, 'rgba(45,212,191,0)');
        ctx.fillStyle = portalGlow;
        ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = g.hasKey ? '#14b8a6' : '#334155';
        ctx.strokeStyle = g.hasKey ? '#fef3c7' : '#64748b';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-28, -42, 56, 84, [28, 28, 6, 6]);
        ctx.fill();
        ctx.stroke();
        if (g.hasKey) {
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath();
          ctx.arc(0, -4 + Math.sin(g.time * 5) * 4, 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(-7, -6, 14, 14);
        }
        ctx.restore();

        // Golden Key
        if (!g.hasKey) {
          const ky = lvl.key.y + Math.sin(g.time * 4) * 7;
          ctx.save();
          ctx.translate(lvl.key.x, ky);
          const kg = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
          kg.addColorStop(0, 'rgba(45,212,191,0.55)');
          kg.addColorStop(1, 'rgba(45,212,191,0)');
          ctx.fillStyle = kg;
          ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fcca66';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(0, -8, 9, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, 20); ctx.moveTo(0, 14); ctx.lineTo(8, 14); ctx.moveTo(0, 20); ctx.lineTo(6, 20); ctx.stroke();
          ctx.restore();
        }
      }

      // Star Relics
      activeStars.forEach((st, i) => {
        if (g.starsCollected[i]) return;
        const sy = st.y + Math.sin(g.time * 4.5 + i) * 5;
        ctx.save();
        ctx.translate(st.x, sy);
        ctx.rotate(g.time * 1.4 + i);
        ctx.fillStyle = '#fcca66';
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 === 0 ? 15 : 7;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Enemies (Shadow Whirls)
      for (const en of g.enemies) {
        if (!en.alive) continue;
        ctx.save();
        ctx.translate(en.x, en.y);
        ctx.rotate(-g.time * 5);
        ctx.fillStyle = '#581c87';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const r = k % 2 === 0 ? 22 : 13;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Shockwave rings
      for (const w of g.waves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, w.life * 1.6);
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Dash Afterimages
      for (const a of g.afterimages) {
        ctx.save();
        ctx.globalAlpha = a.life * 1.4;
        ctx.translate(a.x, a.y);
        ctx.fillStyle = '#fcca66';
        ctx.beginPath(); ctx.roundRect(-16, -20, 32, 38, 12); ctx.fill();
        ctx.restore();
      }

      // Flowing emerald silk ribbon tail
      if (g.ribbon.length > 1) {
        ctx.save();
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(g.ribbon[0].x, g.ribbon[0].y);
        for (let i = 1; i < g.ribbon.length; i++) ctx.lineTo(g.ribbon[i].x, g.ribbon[i].y);
        ctx.stroke();
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // === ANIMATED LANTERN HERO ===
      if (!(g.invuln > 0 && Math.floor(g.time * 16) % 2 === 0)) {
        ctx.save();
        ctx.translate(g.px, g.py);
        const tilt = Math.max(-0.22, Math.min(0.22, g.vx / 1300));
        ctx.rotate(tilt);
        ctx.scale(g.squashX, g.squashY);

        const hGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, g.dashTimer > 0 ? 78 : 54);
        hGlow.addColorStop(0, g.dashTimer > 0 ? 'rgba(252,202,102,0.75)' : 'rgba(252,202,102,0.42)');
        hGlow.addColorStop(1, 'rgba(252,202,102,0)');
        ctx.fillStyle = hGlow;
        ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill();

        ctx.strokeStyle = '#fcca66';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, -24, 8, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.roundRect(-14, -22, 28, 8, 4);
        ctx.fill();

        const lGrad = ctx.createLinearGradient(0, -16, 0, 18);
        lGrad.addColorStop(0, '#fffbeb');
        lGrad.addColorStop(0.55, '#fde68a');
        lGrad.addColorStop(1, '#f59e0b');
        ctx.fillStyle = lGrad;
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-17, -15, 34, 34, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.roundRect(-13, 17, 26, 6, 3);
        ctx.fill();

        const eyeOffX = g.facing * 4;
        if (g.smileTimer > 0) {
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 2.8;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(eyeOffX - 6, 1, 4, Math.PI, 0); ctx.stroke();
          ctx.beginPath(); ctx.arc(eyeOffX + 6, 1, 4, Math.PI, 0); ctx.stroke();
        } else if (g.blinkTimer < 0) {
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(eyeOffX - 9, 1); ctx.lineTo(eyeOffX - 3, 1);
          ctx.moveTo(eyeOffX + 3, 1); ctx.lineTo(eyeOffX + 9, 1);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#451a03';
          ctx.beginPath(); ctx.ellipse(eyeOffX - 6, 0, 3.2, 4.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(eyeOffX + 6, 0, 3.2, 4.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(eyeOffX - 5, -1.5, 1.3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(eyeOffX + 7, -1.5, 1.3, 0, Math.PI * 2); ctx.fill();
        }

        if (g.dashCooldown <= 0) {
          const sx = Math.cos(g.time * 4) * 28;
          const sy = Math.sin(g.time * 4) * 10 - 20;
          ctx.fillStyle = '#2dd4bf';
          ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Particles
      for (const p of g.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating score popups
      ctx.font = 'bold 20px Cairo, sans-serif';
      ctx.textAlign = 'center';
      for (const f of g.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, f.life);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }

      ctx.restore(); // end camera transform

      // === OPEN WORLD MINIMAP (Screen Space) ===
      if (openWorld) {
        const mmW = 210;
        const mmH = 34;
        const mmX = CW - mmW - 14;
        const mmY = 14;
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
        ctx.strokeStyle = 'rgba(252, 202, 102, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(mmX, mmY, mmW, mmH, 8); ctx.fill(); ctx.stroke();

        // 5 colored biome bands
        ZONE_BIOMES.forEach((bk, z) => {
          ctx.fillStyle = BIOMES[bk].skyBottom;
          ctx.globalAlpha = 0.55;
          ctx.fillRect(mmX + 4 + (z * (mmW - 8)) / 5, mmY + 4, (mmW - 8) / 5, mmH - 8);
        });
        ctx.globalAlpha = 1;

        // Uncollected stars
        OPEN_WORLD_STARS.forEach((st, i) => {
          if (g.starsCollected[i]) return;
          ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
          ctx.fillRect(mmX + 4 + (st.x / WORLD_W) * (mmW - 8), mmY + 4 + (st.y / WORLD_H) * (mmH - 8), 2, 2);
        });

        // 5 Shrines
        OPEN_WORLD_SHRINES.forEach((sh, i) => {
          const sx = mmX + 4 + (sh.x / WORLD_W) * (mmW - 8);
          const sy = mmY + 4 + (sh.y / WORLD_H) * (mmH - 8);
          ctx.fillStyle = g.shrinesLit[i] ? '#fde047' : '#94a3b8';
          ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
        });

        // Hero glowing dot
        const hx = mmX + 4 + (g.px / WORLD_W) * (mmW - 8);
        const hy = mmY + 4 + (g.py / WORLD_H) * (mmH - 8);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(hx, hy, 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAr, addXp, showWorldBanner, startOpenWorld]);

  const lvl = LANTERN_LEVELS[levelIdx];
  const totalStarsEarned = Object.values(progress.stars).reduce((a, b) => a + b, 0);

  return (
    <div
      ref={fsRef}
      className="action-game-shell min-h-screen bg-gradient-to-br from-[#081d22] via-[#102d38] to-[#0a1628] text-[#f8f3e6] flex flex-col"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      <header className="action-game-header relative z-30 border-b border-[#fcca66]/25 bg-black/30 backdrop-blur-md shrink-0">
        <div className={`max-w-5xl mx-auto px-3 sm:px-4 ${isPhoneLandscape ? 'py-1' : 'py-2 sm:py-3'} flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => { playSound('click'); navigate('/'); }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer shrink-0"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#fcca66] to-[#d97706] text-[#1c1404] flex items-center justify-center shadow-lg shrink-0">
                <Icon name="wb_sunny" size={18} />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-lg font-extrabold text-[#fcca66] leading-tight truncate">
                  {isAr ? 'مغامرة الفانوس' : 'Lantern Quest'}
                </h1>
                <p className="text-[10px] sm:text-[11px] text-white/70 truncate">
                  {isOpenWorld
                    ? isAr ? `العالم المفتوح · ${hud.shrines}/${hud.totalShrines} منارات` : `Open World · ${hud.shrines}/${hud.totalShrines} Shrines`
                    : isAr ? `مرحلة ${lvl.id}/${LANTERN_LEVELS.length} · ${totalStarsEarned} نجمة` : `Stage ${lvl.id}/${LANTERN_LEVELS.length} · ${totalStarsEarned} stars`}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {(progress.openWorldUnlocked || isOpenWorld) && (
              <button
                onClick={() => {
                  playSound('click');
                  if (isOpenWorld) resetLevel(0);
                  else startOpenWorld(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                  isOpenWorld
                    ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                    : 'bg-gradient-to-r from-[#2dd4bf]/25 to-[#fcca66]/25 border-[#fcca66]/60 text-[#fde047] shadow'
                }`}
              >
                <Icon name="explore" size={15} />
                <span>{isOpenWorld ? (isAr ? 'العودة للمراحل' : 'Campaign') : isAr ? 'العالم المفتوح' : 'Open World'}</span>
              </button>
            )}
            <button
              onClick={() => { playSound('click'); setMode('levels'); }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fcca66]/20 hover:bg-[#fcca66]/30 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold cursor-pointer"
            >
              <Icon name="layers" size={15} />
              <span>{isAr ? `المراحل (${LANTERN_LEVELS.length})` : `Levels (${LANTERN_LEVELS.length})`}</span>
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
              className="w-9 h-9 bg-white/10 hover:bg-white/20 border-[#fcca66]/35 text-[#fcca66]"
            />
            <MobileMenuDropdown
              ariaLabel={isAr ? 'قائمة الخيارات' : 'Options Menu'}
              buttonClassName="bg-white/10 hover:bg-white/20 border-[#fcca66]/35 text-[#fcca66]"
              panelClassName="bg-[#0d2830]/95 border-[#fcca66]/45 text-white"
            >
            {(close) => (
              <div className="space-y-2">
                {(progress.openWorldUnlocked || isOpenWorld) && (
                  <button
                    onClick={() => {
                      playSound('click');
                      if (isOpenWorld) resetLevel(0);
                      else startOpenWorld(false);
                      close();
                    }}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      isOpenWorld
                        ? 'bg-white/10 border-white/20 text-white'
                        : 'bg-gradient-to-r from-[#2dd4bf]/25 to-[#fcca66]/25 border-[#fcca66]/60 text-[#fde047]'
                    }`}
                  >
                    <Icon name="explore" size={16} />
                    <span>{isOpenWorld ? (isAr ? 'العودة للمراحل' : 'Campaign') : isAr ? 'العالم المفتوح' : 'Open World'}</span>
                  </button>
                )}
                <button
                  onClick={() => { playSound('click'); setMode('levels'); close(); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#fcca66]/20 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold cursor-pointer"
                >
                  <Icon name="layers" size={16} />
                  <span>{isAr ? `المراحل (${LANTERN_LEVELS.length})` : `Levels (${LANTERN_LEVELS.length})`}</span>
                </button>
                <button
                  onClick={() => { playSound('click'); if (isOpenWorld) startOpenWorld(false); else resetLevel(levelIdx); close(); }}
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
        {/* Live HUD */}
        <div className="action-game-hud-compact w-full rounded-2xl bg-black/35 border border-[#fcca66]/25 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm shrink-0">
          <div className="font-extrabold text-white flex items-center gap-2">
            <span className="text-[#fcca66]">
              {isOpenWorld ? (isAr ? 'العالم المفتوح' : 'Open World') : isAr ? lvl.titleAr : lvl.titleEn}
            </span>
            <span className="text-white/50">·</span>
            <span className="text-[#2dd4bf] text-xs">
              {isAr ? BIOMES[isOpenWorld ? hud.zoneBiome : lvl.biome].nameAr : BIOMES[isOpenWorld ? hud.zoneBiome : lvl.biome].nameEn}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1" title="HP">
              {[0, 1, 2].map((i) => (
                <span key={i} className={`w-3.5 h-3.5 rounded-full ${i < hud.hp ? 'bg-rose-400 shadow-[0_0_8px_#fb7185]' : 'bg-white/20'}`} />
              ))}
            </div>
            <span className="flex items-center gap-1 font-bold text-[#fcca66]">
              <Icon name="star" size={15} filled />
              {hud.stars}/{hud.totalStars}
            </span>
            {isOpenWorld ? (
              <>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold border bg-[#fde047]/20 border-[#fde047]/50 text-[#fde047]">
                  {isAr ? `منارات ${hud.shrines}/${hud.totalShrines}` : `Shrines ${hud.shrines}/${hud.totalShrines}`}
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border bg-[#2dd4bf]/20 border-[#2dd4bf]/45 text-[#99f6e4]">
                  {isAr ? `مفاتيح ${hud.secretKeys}/${hud.totalKeys}` : `Keys ${hud.secretKeys}/${hud.totalKeys}`}
                </span>
              </>
            ) : (
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${hud.hasKey ? 'bg-[#2dd4bf]/25 border-[#2dd4bf] text-[#2dd4bf]' : 'bg-white/10 border-white/20 text-white/60'}`}>
                {hud.hasKey ? (isAr ? 'البوابة مفتوحة!' : 'Gate Open!') : isAr ? 'ابحث عن المفتاح' : 'Find Key'}
              </span>
            )}
            <span className="font-mono font-extrabold text-white">{hud.score}</span>
          </div>
        </div>

        {/* Game Canvas */}
        <div className="action-game-stage">
          <div className="action-game-canvas-16-9 w-full rounded-3xl overflow-hidden border-2 border-[#fcca66]/45 shadow-2xl bg-black relative">
            <canvas ref={canvasRef} width={CW} height={CH} className="w-full h-full block select-none" />
            {worldBanner && (
              <div className="pointer-events-none absolute top-4 inset-x-0 flex justify-center z-20 px-3">
                <div className="px-4 py-1.5 rounded-full bg-black/75 border border-[#fcca66]/65 text-[#fde047] font-extrabold text-xs sm:text-sm shadow-xl backdrop-blur-sm animate-fade-up text-center">
                  {worldBanner}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls Bar (single horizontal row on mobile, always LTR) */}
        <div
          className={`${isPhoneLandscape ? 'action-game-dock-float' : 'w-full pt-1 shrink-0'} flex items-center justify-between gap-2`}
          dir="ltr"
        >
          <SlideDirectionPad
            dir="ltr"
            containerClassName="flex items-center gap-2"
            onDirectionChange={(dir) => {
              touchDirRef.current = dir;
              syncHorizontalInput();
            }}
            leftAriaLabel={isAr ? 'تحرك لليسار' : 'Move Left'}
            rightAriaLabel={isAr ? 'تحرك لليمين' : 'Move Right'}
            leftButtonClassName="w-13 h-12 sm:w-14 rounded-2xl bg-white/15 hover:bg-white/25 active:bg-[#fcca66] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer transition-transform"
            rightButtonClassName="w-13 h-12 sm:w-14 rounded-2xl bg-white/15 hover:bg-white/25 active:bg-[#fcca66] active:text-[#1c1404] border border-white/20 flex items-center justify-center cursor-pointer transition-transform"
            leftContent={<Icon name="arrow_back" size={22} />}
            rightContent={<Icon name="arrow_forward" size={22} />}
          />

          {levelIdx === 0 && !isOpenWorld && (
            <p className={isPhoneLandscape ? 'hidden' : 'hidden md:block text-xs text-white/65'} dir={isAr ? 'rtl' : 'ltr'}>
              {isAr
                ? 'الأسهم أو A/D للحركة · المسافة للقفز المزدوج · Shift للاندفاع الضوئي وسحق الأعداء!'
                : 'Arrows / A-D to move · Space to double-jump · Shift to Light Dash & smash enemies!'}
            </p>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => (isOpenWorld ? startOpenWorld(false) : resetLevel(levelIdx))}
              className={isPhoneLandscape ? 'hidden' : 'hidden md:flex w-12 h-12 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 items-center justify-center cursor-pointer'}
              title="Restart"
            >
              <Icon name="restart_alt" size={19} />
            </button>
            <button
              onPointerDown={() => { inputRef.current.dashQueued = true; }}
              className={`px-3.5 sm:px-5 h-12 rounded-2xl font-extrabold text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 border cursor-pointer select-none touch-none transition-all active:scale-95 ${
                hud.dashReady >= 1
                  ? 'bg-[#fcca66] text-[#1c1404] border-[#fef3c7] shadow-lg'
                  : 'bg-white/10 text-white/40 border-white/15'
              }`}
            >
              <Icon name="bolt" size={17} />
              <span>{isAr ? 'اندفاع' : 'Dash'}</span>
            </button>
            <button
              onPointerDown={() => { inputRef.current.jumpQueued = true; }}
              className="px-3.5 sm:px-5 h-12 rounded-2xl bg-[#2dd4bf]/25 hover:bg-[#2dd4bf]/40 active:scale-95 border border-[#2dd4bf]/60 text-[#99f6e4] font-extrabold text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 cursor-pointer select-none touch-none"
            >
              <Icon name="arrow_upward" size={17} />
              <span>{isAr ? 'قفز' : 'Jump'}</span>
            </button>
          </div>
        </div>
      </main>

      {/* Win / Lost Overlay */}
      {(mode === 'won' || mode === 'lost') && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#0e343c] to-[#081d22] border-2 border-[#fcca66]/60 p-6 text-center shadow-2xl">
            <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-xl mb-3 ${
              mode === 'won' ? 'bg-[#fcca66] text-[#1c1404] animate-bounce' : 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
            }`}>
              <Icon name={mode === 'won' ? 'emoji_events' : 'refresh'} size={34} />
            </div>
            <h2 className="text-2xl font-extrabold text-[#fcca66]">
              {mode === 'won'
                ? isAr ? 'عبرت البوابة بنجاح!' : 'Portal Cleared!'
                : isAr ? 'حاول مرة أخرى!' : 'Try Again!'}
            </h2>
            <p className="text-sm text-white/75 mt-1">
              {isAr ? `النتيجة: ${hud.score} · النجوم: ${hud.stars}/${hud.totalStars}` : `Score: ${hud.score} · Stars: ${hud.stars}/${hud.totalStars}`}
            </p>
            {mode === 'won' && (
              <>
                <div className="flex justify-center gap-2 my-4">
                  {[1, 2, 3].map((s) => (
                    <Icon key={s} name="star" size={34} filled={s <= earnedStars} className={s <= earnedStars ? 'text-[#fbbf24]' : 'text-white/20'} />
                  ))}
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2dd4bf]/20 text-[#2dd4bf] text-sm font-bold mb-5">
                  <Icon name="auto_awesome" size={16} />
                  <span>+{lvl.xp} XP</span>
                </div>
              </>
            )}
            <div className="flex items-center justify-center gap-3 mt-4">
              <button onClick={() => resetLevel(levelIdx)} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm cursor-pointer">
                {isAr ? 'إعادة' : 'Replay'}
              </button>
              {mode === 'won' && levelIdx < LANTERN_LEVELS.length - 1 && (
                <button onClick={() => resetLevel(levelIdx + 1)} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#1c1404] font-extrabold text-sm shadow-lg cursor-pointer">
                  {isAr ? 'المرحلة التالية' : 'Next Stage'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Levels Modal */}
      {mode === 'levels' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[82vh] overflow-y-auto rounded-3xl bg-[#0b272e] border border-[#fcca66]/45 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#fcca66]">
                {isAr ? `مراحل مغامرة الفانوس (${LANTERN_LEVELS.length})` : `Lantern Quest Stages (${LANTERN_LEVELS.length})`}
              </h2>
              <button onClick={() => setMode('playing')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>

            {/* Open World Portal Banner inside Levels Modal */}
            <div className="mb-4 rounded-2xl p-3.5 border flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-[#0f595c]/60 via-[#1c2f5e]/60 to-[#471a38]/60 border-[#fcca66]/45">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${progress.openWorldUnlocked ? 'bg-[#fcca66] text-[#1c1404]' : 'bg-white/10 text-white/50'}`}>
                  <Icon name={progress.openWorldUnlocked ? 'explore' : 'lock'} size={20} />
                </div>
                <div>
                  <div className="font-extrabold text-sm text-[#fde047]">
                    {isAr ? 'العالم المفتوح (5 عوالم متصلة)' : 'Open World Mode (5 Connected Realms)'}
                  </div>
                  <div className="text-[11px] text-white/75">
                    {progress.openWorldUnlocked
                      ? isAr
                        ? `منارات مضاءة: ${progress.openWorldShrines || 0}/5 · نجوم: ${progress.openWorldStars || 0}/${OPEN_WORLD_STARS.length}`
                        : `Shrines: ${progress.openWorldShrines || 0}/5 · Stars: ${progress.openWorldStars || 0}/${OPEN_WORLD_STARS.length}`
                      : isAr
                      ? 'أنهِ المرحلة 20 لتتحوّل اللعبة تلقائياً إلى العالم المفتوح!'
                      : 'Complete Stage 20 to automatically convert the game into Open World mode!'}
                  </div>
                </div>
              </div>
              {progress.openWorldUnlocked && (
                <button
                  onClick={() => { playSound('click'); startOpenWorld(false); }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#2dd4bf] text-[#081d22] font-extrabold text-xs shadow-lg cursor-pointer"
                >
                  {isAr ? 'دخول العالم المفتوح' : 'Enter Open World'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {LANTERN_LEVELS.map((l, idx) => {
                const st = progress.stars[l.id] || 0;
                return (
                  <button
                    key={l.id}
                    onClick={() => { playSound('click'); resetLevel(idx); }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all hover:scale-105 ${
                      idx === levelIdx ? 'bg-[#fcca66]/25 border-[#fcca66] text-[#fcca66]' : st > 0 ? 'bg-[#2dd4bf]/15 border-[#2dd4bf]/40' : 'bg-white/5 border-white/15'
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
