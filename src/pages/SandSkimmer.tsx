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
import { SkimmerHazard, SkimmerHazardKind, getSkimmerHazardPosition } from '../utils/sandSkimmerRules';

const CW = 960;
const CH = 540;
const FLOOR_Y = 468;
const WORLD_WIDTH = 3600;
const ZONE_WIDTH = 1200;
const STORAGE_KEY = 'noor_sand_skimmer_v1';

type BiomeKey = 'dunes' | 'canyon' | 'erg';

interface BiomePalette {
  nameAr: string;
  nameEn: string;
  skyTop: string;
  skyMid: string;
  skyLow: string;
  sunColor: string;
  sunGlow: string;
  duneFar: string;
  duneMid: string;
  duneNear: string;
  groundTop: string;
  groundBody: string;
  accent: string;
  isNight: boolean;
}

const BIOMES: Record<BiomeKey, BiomePalette> = {
  dunes: {
    nameAr: 'كثبان الشمس',
    nameEn: 'Sunlit Dunes',
    skyTop: '#1c3b64',
    skyMid: '#5a7090',
    skyLow: '#f6c278',
    sunColor: '#fff3c4',
    sunGlow: 'rgba(255,214,122,0.45)',
    duneFar: '#9c6c46',
    duneMid: '#c48342',
    duneNear: '#dfa056',
    groundTop: '#f3cb85',
    groundBody: '#8a5228',
    accent: '#2dd4bf',
    isNight: false,
  },
  canyon: {
    nameAr: 'أخدود الكهرمان',
    nameEn: 'Amber Canyon',
    skyTop: '#241838',
    skyMid: '#7d3a4b',
    skyLow: '#ef9255',
    sunColor: '#ffe0a3',
    sunGlow: 'rgba(251,146,60,0.4)',
    duneFar: '#592935',
    duneMid: '#8a3e38',
    duneNear: '#b5563c',
    groundTop: '#eab073',
    groundBody: '#632c24',
    accent: '#fcca66',
    isNight: false,
  },
  erg: {
    nameAr: 'بحر الرمال الليلي',
    nameEn: 'Twilight Erg',
    skyTop: '#071429',
    skyMid: '#122c52',
    skyLow: '#2b5578',
    sunColor: '#f8efcd',
    sunGlow: 'rgba(186,230,253,0.3)',
    duneFar: '#162944',
    duneMid: '#243c5e',
    duneNear: '#325175',
    groundTop: '#5b82a8',
    groundBody: '#162942',
    accent: '#38bdf8',
    isNight: true,
  },
};

interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  boost?: boolean;
}

interface CrateDef {
  x: number;
  y: number;
}

type HazardDef = SkimmerHazard & { kind?: SkimmerHazardKind };

interface LevelDef {
  id: number;
  titleAr: string;
  titleEn: string;
  biome: BiomeKey;
  length: number;
  spawn: { x: number; y: number };
  exit: { x: number; y: number };
  platforms: PlatformDef[];
  gems: Array<{ x: number; y: number }>;
  crates: CrateDef[];
  hazards: HazardDef[];
  xp: number;
}

function makeLevel(
  id: number,
  titleAr: string,
  titleEn: string,
  biome: BiomeKey,
  length: number,
  platforms: PlatformDef[],
  gems: Array<{ x: number; y: number }>,
  crates: CrateDef[],
  hazards: HazardDef[]
): LevelDef {
  return {
    id,
    titleAr,
    titleEn,
    biome,
    length,
    spawn: { x: 110, y: FLOOR_Y - 36 },
    exit: { x: length - 120, y: FLOOR_Y - 62 },
    platforms,
    gems,
    crates,
    hazards,
    xp: 90 + id * 20,
  };
}

const SKIMMER_LEVELS: LevelDef[] = [
  makeLevel(1, 'بوابة الرياح', 'Wind Gate', 'dunes', 1550,
    [
      { x: 320, y: 392, w: 160, h: 20, boost: true },
      { x: 640, y: 345, w: 190, h: 20 },
      { x: 980, y: 385, w: 180, h: 20 },
    ],
    [{ x: 390, y: 345 }, { x: 700, y: 298 }, { x: 770, y: 298 }, { x: 1070, y: 338 }, { x: 1280, y: 410 }],
    [{ x: 540, y: FLOOR_Y - 26 }, { x: 1190, y: FLOOR_Y - 26 }],
    [
      { x: 430, y: FLOOR_Y - 20, r: 19, range: 0, speed: 0, kind: 'spike' },
      { x: 560, y: 290, r: 21, range: 70, speed: 2.0, kind: 'whirl', yAmp: 22 },
      { x: 760, y: FLOOR_Y - 22, r: 22, range: 95, speed: 2.0 },
      { x: 1070, y: 369, r: 16, range: 0, speed: 0, kind: 'crest' },
      { x: 1320, y: FLOOR_Y - 22, r: 21, range: 85, speed: 2.1 },
    ]
  ),
  makeLevel(2, 'مسار الكهرمان', 'Amber Trail', 'dunes', 1650,
    [
      { x: 260, y: 385, w: 140, h: 20, boost: true },
      { x: 540, y: 320, w: 180, h: 20 },
      { x: 850, y: 360, w: 160, h: 20, boost: true },
      { x: 1140, y: 300, w: 170, h: 20 },
    ],
    [{ x: 330, y: 338 }, { x: 630, y: 270 }, { x: 930, y: 312 }, { x: 1220, y: 252 }, { x: 1410, y: 415 }],
    [{ x: 460, y: FLOOR_Y - 26 }, { x: 760, y: FLOOR_Y - 26 }, { x: 1040, y: FLOOR_Y - 26 }],
    [
      { x: 360, y: FLOOR_Y - 20, r: 19, range: 0, speed: 0, kind: 'spike' },
      { x: 630, y: 304, r: 16, range: 0, speed: 0, kind: 'crest' },
      { x: 650, y: FLOOR_Y - 22, r: 22, range: 110, speed: 2.3 },
      { x: 920, y: 255, r: 22, range: 80, speed: 2.3, kind: 'whirl', yAmp: 26 },
      { x: 1225, y: 284, r: 16, range: 0, speed: 0, kind: 'crest' },
      { x: 1390, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
    ]
  ),
  makeLevel(3, 'قنطرة السراب', 'Mirage Arch', 'dunes', 1750,
    [
      { x: 300, y: 390, w: 150, h: 20 },
      { x: 580, y: 310, w: 160, h: 20, boost: true },
      { x: 890, y: 250, w: 170, h: 20 },
      { x: 1210, y: 345, w: 180, h: 20, boost: true },
    ],
    [{ x: 375, y: 345 }, { x: 660, y: 262 }, { x: 975, y: 200 }, { x: 1040, y: 200 }, { x: 1300, y: 298 }, { x: 1490, y: 412 }],
    [{ x: 500, y: FLOOR_Y - 26 }, { x: 980, y: FLOOR_Y - 26 }],
    [
      { x: 400, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
      { x: 495, y: 285, r: 22, range: 75, speed: 2.4, kind: 'whirl', yAmp: 28 },
      { x: 640, y: FLOOR_Y - 22, r: 22, range: 115, speed: 2.5 },
      { x: 975, y: 234, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1130, y: 225, r: 22, range: 85, speed: 2.5, kind: 'whirl', yAmp: 24 },
      { x: 1300, y: 329, r: 16, range: 0, speed: 0, kind: 'crest' },
      { x: 1520, y: FLOOR_Y - 22, r: 21, range: 80, speed: 2.5 },
    ]
  ),
  makeLevel(4, 'تلال الزمرد', 'Emerald Ridges', 'dunes', 1800,
    [
      { x: 250, y: 395, w: 135, h: 20, boost: true },
      { x: 500, y: 335, w: 145, h: 20 },
      { x: 780, y: 280, w: 155, h: 20, boost: true },
      { x: 1080, y: 330, w: 155, h: 20 },
      { x: 1370, y: 390, w: 150, h: 20 },
    ],
    [{ x: 320, y: 345 }, { x: 572, y: 288 }, { x: 855, y: 230 }, { x: 1155, y: 280 }, { x: 1445, y: 340 }, { x: 1580, y: 410 }],
    [{ x: 420, y: FLOOR_Y - 26 }, { x: 700, y: FLOOR_Y - 26 }, { x: 980, y: FLOOR_Y - 26 }, { x: 1290, y: FLOOR_Y - 26 }],
    [
      { x: 350, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
      { x: 572, y: 319, r: 16, range: 0, speed: 0, kind: 'crest' },
      { x: 700, y: 255, r: 22, range: 85, speed: 2.6, kind: 'whirl', yAmp: 28 },
      { x: 1090, y: FLOOR_Y - 22, r: 22, range: 110, speed: 2.7 },
      { x: 1158, y: 314, r: 16, range: 0, speed: 0, kind: 'crest' },
      { x: 1320, y: 270, r: 22, range: 80, speed: 2.7, kind: 'whirl', yAmp: 26 },
      { x: 1560, y: FLOOR_Y - 22, r: 22, range: 80, speed: 2.7 },
    ]
  ),
  makeLevel(5, 'مدخل الأخدود', 'Canyon Approach', 'canyon', 1800,
    [
      { x: 290, y: 382, w: 150, h: 20, boost: true },
      { x: 590, y: 320, w: 150, h: 20 },
      { x: 860, y: 378, w: 160, h: 20, boost: true },
      { x: 1160, y: 295, w: 180, h: 20 },
      { x: 1440, y: 375, w: 130, h: 20 },
    ],
    [{ x: 365, y: 334 }, { x: 665, y: 270 }, { x: 940, y: 330 }, { x: 1250, y: 245 }, { x: 1505, y: 326 }, { x: 1595, y: 410 }],
    [{ x: 480, y: FLOOR_Y - 26 }, { x: 760, y: FLOOR_Y - 26 }, { x: 1090, y: FLOOR_Y - 26 }],
    [
      { x: 340, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
      { x: 495, y: 285, r: 23, range: 85, speed: 2.7, kind: 'whirl', yAmp: 30 },
      { x: 665, y: 304, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 980, y: FLOOR_Y - 22, r: 23, range: 125, speed: 2.9 },
      { x: 1060, y: 245, r: 23, range: 90, speed: 2.8, kind: 'whirl', yAmp: 32 },
      { x: 1250, y: 279, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1410, y: FLOOR_Y - 22, r: 22, range: 95, speed: 2.8 },
      { x: 1560, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
    ]
  ),
  makeLevel(6, 'شرفات النحاس', 'Brass Terraces', 'canyon', 1900,
    [
      { x: 260, y: 375, w: 140, h: 20, boost: true },
      { x: 510, y: 295, w: 160, h: 20 },
      { x: 790, y: 245, w: 150, h: 20, boost: true },
      { x: 1060, y: 315, w: 165, h: 20 },
      { x: 1340, y: 275, w: 165, h: 20, boost: true },
      { x: 1600, y: 365, w: 130, h: 20 },
    ],
    [{ x: 330, y: 325 }, { x: 590, y: 245 }, { x: 865, y: 195 }, { x: 1140, y: 265 }, { x: 1420, y: 225 }, { x: 1665, y: 318 }],
    [{ x: 430, y: FLOOR_Y - 26 }, { x: 920, y: FLOOR_Y - 26 }, { x: 1270, y: FLOOR_Y - 26 }],
    [
      { x: 330, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
      { x: 590, y: 279, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 710, y: 225, r: 23, range: 90, speed: 2.9, kind: 'whirl', yAmp: 30 },
      { x: 1140, y: 299, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1275, y: 235, r: 23, range: 95, speed: 3.0, kind: 'whirl', yAmp: 32 },
      { x: 1520, y: FLOOR_Y - 22, r: 23, range: 100, speed: 3.0 },
      { x: 1670, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
    ]
  ),
  makeLevel(7, 'منعطف الصخور', 'Redrock Bend', 'canyon', 1950,
    [
      { x: 280, y: 390, w: 135, h: 20, boost: true },
      { x: 540, y: 315, w: 140, h: 20, boost: true },
      { x: 810, y: 375, w: 150, h: 20 },
      { x: 1080, y: 280, w: 160, h: 20, boost: true },
      { x: 1370, y: 350, w: 155, h: 20 },
    ],
    [{ x: 345, y: 340 }, { x: 610, y: 265 }, { x: 885, y: 325 }, { x: 1160, y: 230 }, { x: 1445, y: 300 }, { x: 1710, y: 405 }],
    [{ x: 460, y: FLOOR_Y - 26 }, { x: 720, y: FLOOR_Y - 26 }, { x: 990, y: FLOOR_Y - 26 }, { x: 1290, y: FLOOR_Y - 26 }, { x: 1600, y: FLOOR_Y - 26 }],
    [
      { x: 360, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
      { x: 470, y: 280, r: 23, range: 85, speed: 3.0, kind: 'whirl', yAmp: 34 },
      { x: 885, y: 359, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1010, y: 235, r: 24, range: 95, speed: 3.1, kind: 'whirl', yAmp: 30 },
      { x: 1160, y: FLOOR_Y - 22, r: 23, range: 130, speed: 3.1 },
      { x: 1445, y: 334, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1580, y: FLOOR_Y - 22, r: 23, range: 105, speed: 3.1 },
      { x: 1740, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
    ]
  ),
  makeLevel(8, 'مضيق الشفق', 'Sunset Narrows', 'canyon', 2000,
    [
      { x: 260, y: 380, w: 145, h: 20, boost: true },
      { x: 530, y: 295, w: 145, h: 20 },
      { x: 800, y: 245, w: 155, h: 20, boost: true },
      { x: 1100, y: 325, w: 155, h: 20, boost: true },
      { x: 1390, y: 265, w: 155, h: 20 },
      { x: 1660, y: 355, w: 140, h: 20 },
    ],
    [{ x: 332, y: 330 }, { x: 602, y: 245 }, { x: 877, y: 195 }, { x: 1177, y: 275 }, { x: 1467, y: 215 }, { x: 1730, y: 305 }, { x: 1830, y: 405 }],
    [{ x: 450, y: FLOOR_Y - 26 }, { x: 720, y: FLOOR_Y - 26 }, { x: 1020, y: FLOOR_Y - 26 }, { x: 1300, y: FLOOR_Y - 26 }],
    [
      { x: 340, y: FLOOR_Y - 20, r: 21, range: 0, speed: 0, kind: 'spike' },
      { x: 602, y: 279, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 720, y: 215, r: 24, range: 95, speed: 3.1, kind: 'whirl', yAmp: 34 },
      { x: 960, y: FLOOR_Y - 22, r: 24, range: 135, speed: 3.2 },
      { x: 1180, y: 309, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1310, y: 220, r: 24, range: 100, speed: 3.2, kind: 'whirl', yAmp: 34 },
      { x: 1467, y: 249, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1640, y: FLOOR_Y - 20, r: 21, range: 0, speed: 0, kind: 'spike' },
      { x: 1780, y: FLOOR_Y - 22, r: 22, range: 85, speed: 3.0 },
    ]
  ),
  makeLevel(9, 'صحراء الهلال', 'Crescent Erg', 'erg', 2000,
    [
      { x: 270, y: 385, w: 145, h: 20, boost: true },
      { x: 550, y: 305, w: 155, h: 20, boost: true },
      { x: 860, y: 250, w: 160, h: 20 },
      { x: 1170, y: 330, w: 155, h: 20, boost: true },
      { x: 1470, y: 275, w: 160, h: 20 },
    ],
    [{ x: 342, y: 335 }, { x: 627, y: 255 }, { x: 940, y: 200 }, { x: 1247, y: 280 }, { x: 1550, y: 225 }, { x: 1760, y: 405 }],
    [{ x: 460, y: FLOOR_Y - 26 }, { x: 770, y: FLOOR_Y - 26 }, { x: 1070, y: FLOOR_Y - 26 }, { x: 1370, y: FLOOR_Y - 26 }],
    [
      { x: 350, y: FLOOR_Y - 20, r: 21, range: 0, speed: 0, kind: 'spike' },
      { x: 480, y: 275, r: 24, range: 90, speed: 3.2, kind: 'whirl', yAmp: 34 },
      { x: 940, y: 234, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1030, y: FLOOR_Y - 23, r: 24, range: 140, speed: 3.3 },
      { x: 1120, y: 225, r: 24, range: 105, speed: 3.3, kind: 'whirl', yAmp: 36 },
      { x: 1550, y: 259, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1510, y: FLOOR_Y - 23, r: 24, range: 130, speed: 3.2 },
      { x: 1710, y: FLOOR_Y - 20, r: 21, range: 0, speed: 0, kind: 'spike' },
    ]
  ),
  makeLevel(10, 'أبراج النجوم', 'Starlight Towers', 'erg', 2050,
    [
      { x: 260, y: 380, w: 135, h: 20, boost: true },
      { x: 510, y: 290, w: 145, h: 20 },
      { x: 770, y: 360, w: 145, h: 20, boost: true },
      { x: 1040, y: 265, w: 160, h: 20, boost: true },
      { x: 1340, y: 335, w: 155, h: 20 },
      { x: 1630, y: 270, w: 165, h: 20 },
    ],
    [{ x: 328, y: 330 }, { x: 582, y: 240 }, { x: 842, y: 310 }, { x: 1120, y: 215 }, { x: 1418, y: 285 }, { x: 1712, y: 220 }, { x: 1850, y: 405 }],
    [{ x: 430, y: FLOOR_Y - 26 }, { x: 920, y: FLOOR_Y - 26 }, { x: 1240, y: FLOOR_Y - 26 }, { x: 1550, y: FLOOR_Y - 26 }],
    [
      { x: 330, y: FLOOR_Y - 20, r: 21, range: 0, speed: 0, kind: 'spike' },
      { x: 582, y: 274, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 710, y: 240, r: 24, range: 95, speed: 3.3, kind: 'whirl', yAmp: 36 },
      { x: 1140, y: FLOOR_Y - 23, r: 25, range: 140, speed: 3.4 },
      { x: 1265, y: 215, r: 24, range: 105, speed: 3.4, kind: 'whirl', yAmp: 34 },
      { x: 1418, y: 319, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1712, y: 254, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1800, y: FLOOR_Y - 20, r: 21, range: 0, speed: 0, kind: 'spike' },
    ]
  ),
  makeLevel(11, 'عاصفة الليل', 'Night Squall', 'erg', 2100,
    [
      { x: 250, y: 382, w: 135, h: 20, boost: true },
      { x: 510, y: 300, w: 145, h: 20, boost: true },
      { x: 780, y: 238, w: 155, h: 20 },
      { x: 1060, y: 322, w: 150, h: 20, boost: true },
      { x: 1350, y: 255, w: 160, h: 20, boost: true },
      { x: 1650, y: 345, w: 155, h: 20 },
    ],
    [{ x: 318, y: 332 }, { x: 582, y: 250 }, { x: 858, y: 188 }, { x: 1135, y: 272 }, { x: 1430, y: 205 }, { x: 1728, y: 295 }, { x: 1890, y: 405 }],
    [{ x: 420, y: FLOOR_Y - 26 }, { x: 700, y: FLOOR_Y - 26 }, { x: 960, y: FLOOR_Y - 26 }, { x: 1260, y: FLOOR_Y - 26 }, { x: 1570, y: FLOOR_Y - 26 }],
    [
      { x: 320, y: FLOOR_Y - 20, r: 21, range: 0, speed: 0, kind: 'spike' },
      { x: 455, y: 265, r: 24, range: 95, speed: 3.4, kind: 'whirl', yAmp: 38 },
      { x: 858, y: 222, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 990, y: FLOOR_Y - 24, r: 25, range: 140, speed: 3.5 },
      { x: 1080, y: 210, r: 25, range: 110, speed: 3.4, kind: 'whirl', yAmp: 36 },
      { x: 1430, y: FLOOR_Y - 24, r: 25, range: 140, speed: 3.4 },
      { x: 1560, y: 235, r: 24, range: 95, speed: 3.4, kind: 'whirl', yAmp: 34 },
      { x: 1728, y: 329, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1790, y: FLOOR_Y - 22, r: 23, range: 95, speed: 3.3 },
    ]
  ),
  makeLevel(12, 'عرش الكثبان', 'Throne of Dunes', 'erg', 2200,
    [
      { x: 260, y: 380, w: 140, h: 20, boost: true },
      { x: 530, y: 295, w: 145, h: 20, boost: true },
      { x: 810, y: 230, w: 155, h: 20, boost: true },
      { x: 1110, y: 300, w: 155, h: 20, boost: true },
      { x: 1410, y: 235, w: 165, h: 20, boost: true },
      { x: 1720, y: 325, w: 165, h: 20 },
    ],
    [{ x: 330, y: 330 }, { x: 602, y: 245 }, { x: 887, y: 180 }, { x: 1187, y: 250 }, { x: 1492, y: 185 }, { x: 1802, y: 275 }, { x: 1960, y: 405 }],
    [{ x: 440, y: FLOOR_Y - 26 }, { x: 720, y: FLOOR_Y - 26 }, { x: 1000, y: FLOOR_Y - 26 }, { x: 1300, y: FLOOR_Y - 26 }, { x: 1610, y: FLOOR_Y - 26 }],
    [
      { x: 340, y: FLOOR_Y - 20, r: 21, range: 0, speed: 0, kind: 'spike' },
      { x: 480, y: 250, r: 25, range: 100, speed: 3.5, kind: 'whirl', yAmp: 38 },
      { x: 602, y: 279, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 887, y: 214, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1060, y: FLOOR_Y - 24, r: 25, range: 145, speed: 3.6 },
      { x: 1210, y: 200, r: 25, range: 110, speed: 3.5, kind: 'whirl', yAmp: 38 },
      { x: 1492, y: 219, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1630, y: 225, r: 25, range: 105, speed: 3.5, kind: 'whirl', yAmp: 36 },
      { x: 1802, y: 309, r: 17, range: 0, speed: 0, kind: 'crest' },
      { x: 1880, y: FLOOR_Y - 23, r: 24, range: 105, speed: 3.4 },
    ]
  ),
];

const OW_PLATFORMS: PlatformDef[] = [
  { x: 260, y: 385, w: 160, h: 20, boost: true },
  { x: 560, y: 320, w: 180, h: 20 },
  { x: 890, y: 375, w: 170, h: 20, boost: true },
  { x: 1320, y: 365, w: 180, h: 20, boost: true },
  { x: 1640, y: 280, w: 190, h: 20 },
  { x: 1980, y: 355, w: 180, h: 20, boost: true },
  { x: 2520, y: 375, w: 170, h: 20, boost: true },
  { x: 2840, y: 290, w: 190, h: 20 },
  { x: 3180, y: 350, w: 180, h: 20, boost: true },
];

const OW_TOWERS = [
  { x: 420, y: FLOOR_Y - 64 },
  { x: 970, y: 315 },
  { x: 1730, y: 220 },
  { x: 2240, y: FLOOR_Y - 64 },
  { x: 2930, y: 230 },
  { x: 3420, y: FLOOR_Y - 64 },
];

const OW_GEMS = Array.from({ length: 18 }, (_, i) => ({
  x: 200 + i * 185,
  y: i % 3 === 0 ? 290 : i % 3 === 1 ? 355 : FLOOR_Y - 62,
}));

const OW_CRATES: CrateDef[] = [500, 810, 1490, 1890, 2660, 3080].map((x) => ({ x, y: FLOOR_Y - 26 }));
const OW_HAZARDS: HazardDef[] = [
  { x: 650, y: 304, r: 16, range: 0, speed: 0, kind: 'crest' },
  { x: 760, y: FLOOR_Y - 22, r: 22, range: 110, speed: 2.2 },
  { x: 1180, y: 265, r: 23, range: 95, speed: 2.4, kind: 'whirl', yAmp: 30 },
  { x: 1450, y: FLOOR_Y - 20, r: 20, range: 0, speed: 0, kind: 'spike' },
  { x: 1735, y: 264, r: 17, range: 0, speed: 0, kind: 'crest' },
  { x: 2120, y: 250, r: 24, range: 105, speed: 2.7, kind: 'whirl', yAmp: 34 },
  { x: 2740, y: FLOOR_Y - 22, r: 23, range: 120, speed: 2.9 },
  { x: 2935, y: 274, r: 17, range: 0, speed: 0, kind: 'crest' },
  { x: 3260, y: 240, r: 24, range: 105, speed: 3.0, kind: 'whirl', yAmp: 32 },
];

interface SkimmerProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
  openWorldUnlocked: boolean;
  towersLit: number;
}

function loadProgress(): SkimmerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkimmerProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestScore: {}, openWorldUnlocked: false, towersLit: 0 };
}

function saveProgress(p: SkimmerProgress) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch { /* ignore */ }
}

function drawSandSled(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  facing: number,
  dashing: boolean,
  time: number
) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 8) * 2.5);
  const tilt = Math.max(-0.28, Math.min(0.28, vy * 0.0005 + (vx / 480) * 0.08));
  ctx.scale(facing, 1);
  ctx.rotate(tilt);

  // Turquoise hover cushion glow beneath the sled
  const hoverGrad = ctx.createRadialGradient(-4, 18, 2, -4, 18, dashing ? 44 : 28);
  hoverGrad.addColorStop(0, dashing ? 'rgba(45,212,191,0.9)' : 'rgba(56,189,248,0.65)');
  hoverGrad.addColorStop(1, 'rgba(45,212,191,0)');
  ctx.fillStyle = hoverGrad;
  ctx.beginPath();
  ctx.ellipse(-4, 18, dashing ? 46 : 30, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sweeping rear jet plume
  const jetLen = dashing ? 62 : 24 + Math.min(20, Math.abs(vx) * 0.05) + Math.sin(time * 32) * 5;
  const jetGrad = ctx.createLinearGradient(-22, 2, -22 - jetLen, 2);
  jetGrad.addColorStop(0, '#a5f3fc');
  jetGrad.addColorStop(0.45, '#2dd4bf');
  jetGrad.addColorStop(1, 'rgba(45,212,191,0)');
  ctx.fillStyle = jetGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.quadraticCurveTo(-24 - jetLen * 0.6, -12, -22 - jetLen, 2);
  ctx.quadraticCurveTo(-24 - jetLen * 0.6, 14, -22, 10);
  ctx.closePath();
  ctx.fill();

  // Ornate brass crescent outer hull
  const hullGrad = ctx.createLinearGradient(-28, -22, 34, 16);
  hullGrad.addColorStop(0, '#fde68a');
  hullGrad.addColorStop(0.45, '#d97706');
  hullGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-28, -14);
  ctx.quadraticCurveTo(-20, 16, 8, 16);
  ctx.quadraticCurveTo(30, 16, 38, -12);
  ctx.quadraticCurveTo(28, 2, 6, 4);
  ctx.quadraticCurveTo(-14, 4, -20, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Decorative recessed turquoise energy ribs
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-12, 8);
  ctx.quadraticCurveTo(8, 12, 25, 2);
  ctx.stroke();

  // Forward brass fin & glowing core crystal
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.arc(0, 2, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dashing ? '#fef08a' : '#5eead4';
  ctx.beginPath();
  ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Side gear wheel (hover gyro)
  ctx.save();
  ctx.translate(-14, 7);
  ctx.rotate(time * 5);
  ctx.strokeStyle = '#fcca66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3);
    ctx.lineTo(Math.cos(a) * 7, Math.sin(a) * 7);
    ctx.stroke();
  }
  ctx.restore();

  // Whirl-dash crescent shield arc
  if (dashing) {
    ctx.strokeStyle = 'rgba(254,240,138,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(6, 0, 42, -0.9, 0.9);
    ctx.stroke();
  }

  ctx.restore();
}

export const SandSkimmer: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const triggerFactRef = useRef(triggerFact);
  triggerFactRef.current = triggerFact;
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<SkimmerProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState(0);
  const [isOpenWorld, setIsOpenWorld] = useState(false);
  const [mode, setMode] = useState<'playing' | 'won' | 'lost' | 'levels'>('playing');
  const [earnedStars, setEarnedStars] = useState(0);
  const [worldBanner, setWorldBanner] = useState('');
  const [hud, setHud] = useState({
    score: 0, hp: 3, gems: 0, totalGems: 5, dashReady: 1, towers: 0, totalTowers: OW_TOWERS.length, zone: 'dunes' as BiomeKey,
  });

  const bannerTimerRef = useRef<number>(0);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const openWorldRef = useRef(isOpenWorld);
  openWorldRef.current = isOpenWorld;
  const levelIdxRef = useRef(levelIdx);
  levelIdxRef.current = levelIdx;
  const lastZoneRef = useRef<number>(-1);
  const awardedRef = useRef(false);

  const inputRef = useRef({ left: false, right: false, jump: false, dash: false });
  const keyDirRef = useRef({ left: false, right: false });
  const touchDirRef = useRef<SlideDirection>(null);
  const syncHorizontalInput = useCallback(() => {
    const merged = mergeHorizontalInput(keyDirRef.current.left, keyDirRef.current.right, touchDirRef.current);
    inputRef.current.left = merged.left;
    inputRef.current.right = merged.right;
  }, []);
  const simRef = useRef({
    px: 110, py: FLOOR_Y - 36, vx: 0, vy: 0, facing: 1,
    onGround: true, jumps: 2, hp: 3, invuln: 0,
    dashTimer: 0, dashCd: 0, camX: 0, score: 0, time: 0, shake: 0,
    gemsTaken: [] as boolean[],
    cratesBroken: [] as boolean[],
    towersLit: [] as boolean[],
    ribbon: Array.from({ length: 14 }, () => ({ x: 110, y: FLOOR_Y - 36 })),
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
  });

  const showBanner = useCallback((msg: string, ms = 2400) => {
    window.clearTimeout(bannerTimerRef.current);
    setWorldBanner(msg);
    bannerTimerRef.current = window.setTimeout(() => setWorldBanner(''), ms);
  }, []);

  const resetStage = useCallback((idx: number, openWorld = false) => {
    const lvl = SKIMMER_LEVELS[idx];
    setIsOpenWorld(openWorld);
    openWorldRef.current = openWorld;
    setLevelIdx(idx);
    levelIdxRef.current = idx;
    setMode('playing');
    modeRef.current = 'playing';
    lastZoneRef.current = -1;
    awardedRef.current = false;
    simRef.current = {
      px: openWorld ? 110 : lvl.spawn.x,
      py: openWorld ? FLOOR_Y - 36 : lvl.spawn.y,
      vx: 0, vy: 0, facing: 1,
      onGround: true, jumps: 2, hp: 3, invuln: 0,
      dashTimer: 0, dashCd: 0, camX: 0, score: 0, time: 0, shake: 0,
      gemsTaken: new Array(openWorld ? OW_GEMS.length : lvl.gems.length).fill(false),
      cratesBroken: new Array(openWorld ? OW_CRATES.length : lvl.crates.length).fill(false),
      towersLit: new Array(OW_TOWERS.length).fill(false),
      ribbon: Array.from({ length: 14 }, () => ({ x: 110, y: FLOOR_Y - 36 })),
      particles: [],
    };
    if (openWorld) {
      showBanner(isAr ? 'مرحباً في بحر الكثبان المفتوح!' : 'Welcome to the Open World Dune Sea!', 2800);
    }
  }, [isAr, showBanner]);

  const spawnBurst = (x: number, y: number, color: string, count = 14) => {
    const s = simRef.current;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 210;
      s.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.35 + Math.random() * 0.3, color });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keyDirRef.current.left = true; syncHorizontalInput(); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { keyDirRef.current.right = true; syncHorizontalInput(); }
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') inputRef.current.jump = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyE') inputRef.current.dash = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keyDirRef.current.left = false; syncHorizontalInput(); }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { keyDirRef.current.right = false; syncHorizontalInput(); }
    };
    const onBlur = () => {
      keyDirRef.current.left = false;
      keyDirRef.current.right = false;
      syncHorizontalInput();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [syncHorizontalInput]);

  useEffect(() => {
    resetStage(0, false);
  }, []);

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
      const lvl = SKIMMER_LEVELS[levelIdxRef.current];
      const platforms = openWorld ? OW_PLATFORMS : lvl.platforms;
      const gems = openWorld ? OW_GEMS : lvl.gems;
      const crates = openWorld ? OW_CRATES : lvl.crates;
      const hazards = openWorld ? OW_HAZARDS : lvl.hazards;
      const worldLen = openWorld ? WORLD_WIDTH : lvl.length;

      const zoneIdx = openWorld ? Math.min(2, Math.floor(s.px / ZONE_WIDTH)) : (['dunes', 'canyon', 'erg'].indexOf(lvl.biome));
      const zoneKey: BiomeKey = openWorld ? (['dunes', 'canyon', 'erg'][zoneIdx] as BiomeKey) : lvl.biome;
      const pal = BIOMES[zoneKey];

      if (modeRef.current === 'playing') {
        s.time += dt;
        if (s.invuln > 0) s.invuln -= dt;
        if (s.dashCd > 0) s.dashCd -= dt;
        if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 18);

        if (openWorld && zoneIdx !== lastZoneRef.current) {
          lastZoneRef.current = zoneIdx;
          showBanner(isAr ? `إقليم: ${BIOMES[zoneKey].nameAr}` : `Biome: ${BIOMES[zoneKey].nameEn}`, 2100);
        }

        const dir = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        if (dir !== 0) s.facing = dir;

        if (inputRef.current.dash && s.dashCd <= 0) {
          inputRef.current.dash = false;
          s.dashTimer = 0.26;
          s.dashCd = 0.85;
          s.vx = s.facing * 720;
          s.vy = -80;
          s.shake = 4;
          playSound('dash');
          spawnBurst(s.px, s.py, '#2dd4bf', 12);
        } else {
          inputRef.current.dash = false;
        }

        if (s.dashTimer > 0) {
          s.dashTimer -= dt;
        } else {
          if (dir !== 0) {
            s.vx += dir * 2100 * dt;
            s.vx = Math.max(-410, Math.min(410, s.vx));
          } else {
            s.vx *= Math.pow(0.04, dt);
          }
        }

        if (inputRef.current.jump) {
          inputRef.current.jump = false;
          if (s.onGround || s.jumps > 0) {
            s.vy = s.onGround ? -590 : -540;
            s.onGround = false;
            s.jumps = Math.max(0, s.jumps - 1);
            playSound('jump');
            spawnBurst(s.px, s.py + 16, pal.accent, 8);
          }
        }

        s.vy += 1420 * dt;
        const prevY = s.py;
        s.px += s.vx * dt;
        s.py += s.vy * dt;
        s.px = Math.max(36, Math.min(worldLen - 36, s.px));

        s.onGround = false;
        if (s.py >= FLOOR_Y - 18) {
          s.py = FLOOR_Y - 18;
          s.vy = 0;
          s.onGround = true;
          s.jumps = 2;
        }

        for (const p of platforms) {
          if (s.px > p.x - 18 && s.px < p.x + p.w + 18 && s.vy >= 0 && prevY + 18 <= p.y + 8 && s.py + 18 >= p.y) {
            s.py = p.y - 18;
            if (p.boost) {
              s.vy = -710;
              s.vx = s.facing * Math.max(Math.abs(s.vx), 460);
              s.jumps = 2;
              playSound('chime');
              spawnBurst(s.px, p.y, '#2dd4bf', 14);
            } else {
              s.vy = 0;
              s.onGround = true;
              s.jumps = 2;
            }
          }
        }

        // Gems
        gems.forEach((g, i) => {
          if (!s.gemsTaken[i] && Math.hypot(s.px - g.x, s.py - g.y) < 38) {
            s.gemsTaken[i] = true;
            s.score += 120;
            playSound('coin');
            spawnBurst(g.x, g.y, '#fde047', 12);
          }
        });

        // Smashable sandstone crates
        crates.forEach((c, i) => {
          if (s.cratesBroken[i]) return;
          if (Math.hypot(s.px - c.x, s.py - c.y) < 38) {
            if (s.dashTimer > 0) {
              s.cratesBroken[i] = true;
              s.score += 180;
              s.shake = 5;
              playSound('match');
              spawnBurst(c.x, c.y, '#f59e0b', 18);
            } else {
              s.vx = (s.px < c.x ? -1 : 1) * 260;
              s.vy = -220;
            }
          }
        });

        // Ground boulders/spikes, platform crystal crests, and aerial wind-whirlwind orbs
        hazards.forEach((h) => {
          const { x: hx, y: hy, dashBreakable, kind } = getSkimmerHazardPosition(h, s.time);
          const hitRadius = h.r + (kind === 'spike' || kind === 'crest' ? 13 : 18);
          if (Math.hypot(s.px - hx, s.py - hy) < hitRadius) {
            if (dashBreakable && s.dashTimer > 0) {
              s.score += kind === 'whirl' ? 120 : 100;
              s.shake = 4;
              spawnBurst(hx, hy, kind === 'whirl' ? '#2dd4bf' : '#fca5a5', 10);
            } else if (s.invuln <= 0) {
              s.hp -= 1;
              s.invuln = 1.25;
              s.vy = s.py < hy ? -380 : 210;
              s.vx = (s.px < hx ? -1 : 1) * 290;
              s.shake = 8;
              playSound('hit');
              spawnBurst(s.px, s.py, '#fb7185', 14);
              if (s.hp <= 0) {
                if (openWorld) {
                  s.hp = 3;
                  s.px = zoneIdx * ZONE_WIDTH + 90;
                  s.py = FLOOR_Y - 36;
                  s.invuln = 1.6;
                  showBanner(isAr ? 'أعدت شحن المتزلّج في بداية الإقليم!' : 'Skimmer Recharged at Biome Entry!', 1800);
                } else {
                  setMode('lost');
                }
              }
            }
          }
        });

        // Open World Watchtowers
        if (openWorld) {
          OW_TOWERS.forEach((tw, i) => {
            if (!s.towersLit[i] && Math.hypot(s.px - tw.x, s.py - tw.y) < 52) {
              s.towersLit[i] = true;
              s.hp = 3;
              s.score += 300;
              playSound('success');
              spawnBurst(tw.x, tw.y, '#fde047', 24);
              const litCount = s.towersLit.filter(Boolean).length;
              setProgress((prev) => {
                const next = { ...prev, towersLit: Math.max(prev.towersLit, litCount) };
                saveProgress(next);
                return next;
              });
              triggerFactRef.current();
              if (litCount === OW_TOWERS.length && !awardedRef.current) {
                awardedRef.current = true;
                addXp(1000);
                showBanner(isAr ? 'أضأت جميع أبراج الكثبان المفتوحة! +1000 XP!' : 'All 6 Dune Watchtowers Lit! +1000 XP!', 3500);
              }
            }
          });
        } else if (Math.hypot(s.px - lvl.exit.x, s.py - lvl.exit.y) < 56) {
          const got = s.gemsTaken.filter(Boolean).length;
          const total = lvl.gems.length;
          const stars = got === total && s.hp >= 2 ? 3 : got >= Math.ceil(total * 0.6) ? 2 : 1;
          const isFinal = lvl.id === SKIMMER_LEVELS.length;
          setEarnedStars(stars);
          playSound('success');
          addXp(lvl.xp);
          setProgress((prev) => {
            const next: SkimmerProgress = {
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

        // Ribbon trail
        s.ribbon[0].x = s.px - s.facing * 22;
        s.ribbon[0].y = s.py + 2;
        for (let i = 1; i < s.ribbon.length; i++) {
          s.ribbon[i].x += (s.ribbon[i - 1].x - s.facing * 9 - s.ribbon[i].x) * Math.min(1, dt * 18);
          s.ribbon[i].y += (s.ribbon[i - 1].y + Math.sin(s.time * 12 + i * 0.5) * 2.4 - s.ribbon[i].y) * Math.min(1, dt * 14);
        }

        s.particles = s.particles.filter((pt) => {
          pt.life -= dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 420 * dt;
          return pt.life > 0;
        });

        const targetCam = Math.max(0, Math.min(worldLen - CW, s.px - CW * 0.38));
        s.camX += (targetCam - s.camX) * Math.min(1, dt * 7);

        hudTimer += dt;
        if (hudTimer > 0.08) {
          hudTimer = 0;
          setHud({
            score: s.score,
            hp: s.hp,
            gems: s.gemsTaken.filter(Boolean).length,
            totalGems: gems.length,
            dashReady: s.dashCd <= 0 ? 1 : 1 - s.dashCd / 0.85,
            towers: s.towersLit.filter(Boolean).length,
            totalTowers: OW_TOWERS.length,
            zone: zoneKey,
          });
        }
      }

      // --- DRAW ---
      const shx = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
      const shy = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
      ctx.save();
      ctx.translate(shx, shy);

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, CH);
      sky.addColorStop(0, pal.skyTop);
      sky.addColorStop(0.55, pal.skyMid);
      sky.addColorStop(1, pal.skyLow);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, CW, CH);

      // Stars if twilight
      if (pal.isNight) {
        for (let i = 0; i < 48; i++) {
          const sx = ((i * 197 + 40) % CW);
          const sy = ((i * 79 + 22) % 240);
          const twinkle = 0.45 + 0.55 * Math.sin(s.time * 2.5 + i);
          ctx.fillStyle = `rgba(255,248,220,${twinkle})`;
          ctx.beginPath();
          ctx.arc(sx, sy, i % 5 === 0 ? 2 : 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sun / Crescent moon
      const sunX = 720;
      const sunY = 128;
      const sg = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 120);
      sg.addColorStop(0, pal.sunGlow);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.sunColor;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
      ctx.fill();
      if (pal.isNight) {
        ctx.fillStyle = pal.skyTop;
        ctx.beginPath();
        ctx.arc(sunX + 12, sunY - 6, 28, 0, Math.PI * 2);
        ctx.fill();
      }

      // Parallax dunes
      const drawDuneLayer = (parallax: number, baseY: number, amp: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, CH);
        for (let x = -20; x <= CW + 20; x += 40) {
          const wx = x + s.camX * parallax;
          const y = baseY + Math.sin(wx * 0.0045) * amp + Math.cos(wx * 0.009) * (amp * 0.45);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(CW, CH);
        ctx.closePath();
        ctx.fill();
      };
      drawDuneLayer(0.18, 330, 36, pal.duneFar);
      drawDuneLayer(0.38, 385, 28, pal.duneMid);
      drawDuneLayer(0.62, 430, 18, pal.duneNear);

      ctx.save();
      ctx.translate(-s.camX, 0);

      // Floor
      ctx.fillStyle = pal.groundBody;
      ctx.fillRect(0, FLOOR_Y, worldLen, CH - FLOOR_Y);
      ctx.fillStyle = pal.groundTop;
      ctx.fillRect(0, FLOOR_Y, worldLen, 10);

      // Platforms (sandstone with turquoise boost strips)
      for (const p of platforms) {
        ctx.fillStyle = '#4a2b18';
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, 8);
        ctx.fill();
        ctx.fillStyle = p.boost ? '#2dd4bf' : '#fcca66';
        ctx.fillRect(p.x + 4, p.y, p.w - 8, 5);
        if (p.boost) {
          ctx.strokeStyle = 'rgba(94,234,212,0.6)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(p.x + 12, p.y - 6 - Math.sin(s.time * 8) * 3);
          ctx.lineTo(p.x + p.w - 12, p.y - 6 - Math.sin(s.time * 8) * 3);
          ctx.stroke();
        }
      }

      // Smashable sandstone crates
      crates.forEach((c, i) => {
        if (s.cratesBroken[i]) return;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.fillStyle = '#b45309';
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-22, -24, 44, 48, 6);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#78350f';
        ctx.beginPath();
        ctx.moveTo(-14, -14); ctx.lineTo(14, 14);
        ctx.moveTo(14, -14); ctx.lineTo(-14, 14);
        ctx.stroke();
        ctx.restore();
      });

      // Ground boulders/spikes, elevated platform crystal crests, and aerial wind-whirl orbs
      hazards.forEach((h) => {
        const { x: hx, y: hy, kind } = getSkimmerHazardPosition(h, s.time);
        if (kind === 'spike' || kind === 'crest') {
          ctx.save();
          ctx.translate(hx, kind === 'crest' ? hy + 16 : FLOOR_Y);
          const spikeGrad = ctx.createLinearGradient(0, -44, 0, 0);
          spikeGrad.addColorStop(0, kind === 'crest' ? '#fb923c' : '#f43f5e');
          spikeGrad.addColorStop(0.35, kind === 'crest' ? '#be123c' : '#9f1239');
          spikeGrad.addColorStop(1, '#1e293b');
          ctx.fillStyle = spikeGrad;
          ctx.strokeStyle = kind === 'crest' ? '#fed7aa' : '#fecdd3';
          ctx.lineWidth = 1.6;
          const offsets = kind === 'crest' ? [-13, 0, 13] : [-16, 0, 16];
          offsets.forEach((ox, idx) => {
            const sh = kind === 'crest' ? (idx === 1 ? 34 : 24) : (idx === 1 ? 42 : 30);
            ctx.beginPath();
            ctx.moveTo(ox - 9, 0);
            ctx.lineTo(ox, -sh);
            ctx.lineTo(ox + 9, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          });
          ctx.restore();
        } else if (kind === 'whirl') {
          ctx.save();
          ctx.translate(hx, hy);
          const wg = ctx.createRadialGradient(0, 0, 4, 0, 0, h.r + 12);
          wg.addColorStop(0, 'rgba(251,146,60,0.85)');
          wg.addColorStop(0.55, 'rgba(244,63,94,0.45)');
          wg.addColorStop(1, 'rgba(244,63,94,0)');
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.arc(0, 0, h.r + 12, 0, Math.PI * 2);
          ctx.fill();

          ctx.rotate(s.time * 5.2);
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 2.6;
          for (let arm = 0; arm < 3; arm++) {
            const a0 = (arm * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.arc(0, 0, h.r - 3, a0, a0 + 1.35);
            ctx.stroke();
          }
          ctx.fillStyle = '#881337';
          ctx.strokeStyle = '#fda4af';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, h.r * 0.56, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(hx * 0.055);
          ctx.fillStyle = '#334155';
          ctx.strokeStyle = '#f87171';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, h.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-h.r + 4, 0); ctx.lineTo(h.r - 4, 0);
          ctx.moveTo(0, -h.r + 4); ctx.lineTo(0, h.r - 4);
          ctx.stroke();
          ctx.restore();
        }
      });

      // Floating amber gems
      gems.forEach((g, i) => {
        if (s.gemsTaken[i]) return;
        const gy = g.y + Math.sin(s.time * 4 + i) * 5;
        ctx.save();
        ctx.translate(g.x, gy);
        const gg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
        gg.addColorStop(0, 'rgba(253,224,71,0.75)');
        gg.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = gg;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -13); ctx.lineTo(10, 0); ctx.lineTo(0, 13); ctx.lineTo(-10, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // Open World Watchtowers or Level Exit Arch
      if (openWorld) {
        OW_TOWERS.forEach((tw, i) => {
          const lit = s.towersLit[i];
          ctx.save();
          ctx.translate(tw.x, tw.y);
          ctx.fillStyle = '#5c3d22';
          ctx.fillRect(-16, -24, 32, 88);
          ctx.fillStyle = lit ? '#fde047' : '#334155';
          ctx.beginPath();
          ctx.arc(0, -34, 18, 0, Math.PI * 2);
          ctx.fill();
          if (lit) {
            const bg = ctx.createRadialGradient(0, -34, 6, 0, -34, 62);
            bg.addColorStop(0, 'rgba(253,224,71,0.85)');
            bg.addColorStop(1, 'rgba(253,224,71,0)');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(0, -34, 62, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
      } else {
        ctx.save();
        ctx.translate(lvl.exit.x, lvl.exit.y);
        const pg = ctx.createRadialGradient(0, 0, 8, 0, 0, 62);
        pg.addColorStop(0, 'rgba(45,212,191,0.85)');
        pg.addColorStop(1, 'rgba(45,212,191,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fcca66';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 8, 34, Math.PI, 0);
        ctx.lineTo(34, 62); ctx.moveTo(-34, 8); ctx.lineTo(-34, 62);
        ctx.stroke();
        ctx.restore();
      }

      // Wind ribbon trail behind sled
      if (s.ribbon.length > 1) {
        ctx.strokeStyle = 'rgba(45,212,191,0.65)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.ribbon[0].x, s.ribbon[0].y);
        for (let i = 1; i < s.ribbon.length; i++) ctx.lineTo(s.ribbon[i].x, s.ribbon[i].y);
        ctx.stroke();
      }

      // Hero: Golden Brass Crescent Sand-Sled
      if (s.invuln <= 0 || Math.floor(s.time * 16) % 2 === 0) {
        drawSandSled(ctx, s.px, s.py, s.vx, s.vy, s.facing, s.dashTimer > 0, s.time);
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

      // Top-right Open World Minimap
      if (openWorld) {
        const mw = 152;
        const mh = 22;
        const mx = CW - mw - 16;
        const my = 16;
        ctx.fillStyle = 'rgba(8,18,32,0.72)';
        ctx.strokeStyle = 'rgba(252,202,102,0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(mx, my, mw, mh, 8);
        ctx.fill();
        ctx.stroke();
        OW_TOWERS.forEach((tw, i) => {
          ctx.fillStyle = s.towersLit[i] ? '#fde047' : '#64748b';
          ctx.beginPath();
          ctx.arc(mx + (tw.x / WORLD_WIDTH) * mw, my + mh / 2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath();
        ctx.arc(mx + (s.px / WORLD_WIDTH) * mw, my + mh / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAr, addXp, resetStage, showBanner]);

  const lvl = SKIMMER_LEVELS[levelIdx];
  const clearedCount = Object.keys(progress.stars).length;

  return (
    <div ref={fsRef} className="action-game-shell min-h-screen bg-[#0b1929] text-white flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="action-game-header relative z-30 border-b border-[#fcca66]/20 bg-[#081320]/90 backdrop-blur-md shrink-0">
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
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#fcca66] to-[#d97706] text-[#1c1404] flex items-center justify-center shadow-lg shrink-0">
                <Icon name="sailing" size={18} />
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-extrabold text-sm sm:text-base leading-none text-[#fcca66] truncate">
                  {isAr ? 'متزلّج الكثبان' : 'Sand Skimmer'}
                </h1>
                <p className="text-[10px] sm:text-[11px] text-white/70 mt-0.5 truncate">
                  {isOpenWorld
                    ? isAr ? `العالم المفتوح · ${BIOMES[hud.zone].nameAr}` : `Open World · ${BIOMES[hud.zone].nameEn}`
                    : isAr ? `المرحلة ${lvl.id} · ${lvl.titleAr}` : `Stage ${lvl.id} · ${lvl.titleEn}`}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 flex-wrap">
            {progress.openWorldUnlocked && (
              <button
                onClick={() => { playSound('click'); resetStage(levelIdx, !isOpenWorld); }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#2dd4bf] to-[#fcca66] text-[#08222a] text-xs font-extrabold cursor-pointer"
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
              className="w-9 h-9 bg-white/10 hover:bg-white/20 border-[#fcca66]/35 text-[#fcca66]"
            />
            <MobileMenuDropdown
              ariaLabel={isAr ? 'قائمة الخيارات' : 'Options Menu'}
              buttonClassName="bg-white/10 hover:bg-white/20 border-[#fcca66]/35 text-[#fcca66]"
              panelClassName="bg-[#0e2236]/95 border-[#fcca66]/45 text-white"
            >
            {(close) => (
              <div className="space-y-2">
                {progress.openWorldUnlocked && (
                  <button
                    onClick={() => { playSound('click'); resetStage(levelIdx, !isOpenWorld); close(); }}
                    className="w-full px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#2dd4bf] to-[#fcca66] text-[#08222a] text-xs font-extrabold cursor-pointer"
                  >
                    {isOpenWorld ? (isAr ? 'المراحل' : 'Stages') : (isAr ? 'العالم المفتوح' : 'Open World')}
                  </button>
                )}
                <button
                  onClick={() => { playSound('click'); setMode('levels'); close(); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#fcca66]/20 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold cursor-pointer"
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
            <span className="flex items-center gap-1 text-rose-400">
              {Array.from({ length: 3 }, (_, i) => (
                <Icon key={i} name="favorite" size={16} filled={i < hud.hp} className={i < hud.hp ? 'text-rose-400' : 'text-white/20'} />
              ))}
            </span>
            <span className="text-[#fde047] font-mono">
              {isAr ? 'الجواهر' : 'Gems'}: {hud.gems}/{hud.totalGems}
            </span>
            {isOpenWorld && (
              <span className="text-[#2dd4bf] font-mono">
                {isAr ? 'الأبراج' : 'Towers'}: {hud.towers}/{hud.totalTowers}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white/80 font-mono">{hud.score} PTS</span>
            <span className={`font-mono ${hud.dashReady >= 1 ? 'text-[#2dd4bf]' : 'text-white/40'}`}>
              {isAr ? 'اندفاع Shift' : 'Dash Shift'}
            </span>
          </div>
        </div>

        <div className="action-game-stage">
          <div className="action-game-canvas-16-9 relative w-full max-w-[960px] aspect-[16/9] rounded-2xl overflow-hidden border-2 border-[#fcca66]/35 shadow-2xl bg-[#071429]">
            <canvas ref={canvasRef} width={CW} height={CH} className="w-full h-full block" />
          {worldBanner && (
            <div className="pointer-events-none absolute top-4 inset-x-0 flex justify-center z-20 px-4">
              <div className="px-4 py-1.5 rounded-xl bg-[#081320]/85 border border-[#fcca66]/55 text-[#fde047] text-xs sm:text-sm font-extrabold shadow-lg backdrop-blur-sm">
                {worldBanner}
              </div>
            </div>
          )}

          {mode === 'won' && (
            <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-30">
              <div className="bg-[#0e2236] border-2 border-[#fcca66]/65 rounded-3xl p-6 text-center max-w-sm w-full space-y-3 shadow-2xl">
                <h2 className="font-display text-2xl font-extrabold text-[#fcca66]">
                  {isAr ? 'أحسنت العبور!' : 'Stage Cleared!'}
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
                    onClick={() => resetStage(Math.min(SKIMMER_LEVELS.length - 1, levelIdx + 1), false)}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f59e0b] text-[#1c1404] text-xs font-extrabold cursor-pointer"
                  >
                    {isAr ? 'المرحلة التالية' : 'Next Stage'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === 'lost' && (
            <div className="absolute inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-30">
              <div className="bg-[#1f121e] border-2 border-rose-400/50 rounded-3xl p-6 text-center max-w-sm w-full space-y-3 shadow-2xl">
                <h2 className="font-display text-2xl font-extrabold text-rose-300">
                  {isAr ? 'توقّف المتزلّج!' : 'Skimmer Halted!'}
                </h2>
                <button
                  onClick={() => resetStage(levelIdx, false)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#2dd4bf] to-[#fcca66] text-[#08222a] text-sm font-extrabold cursor-pointer"
                >
                  {isAr ? 'حاول مجدداً' : 'Try Again'}
                </button>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Touch controls (single horizontal row, always LTR) */}
        <div
          className={`${isPhoneLandscape ? 'action-game-dock-float' : 'w-full max-w-[960px] shrink-0'} flex items-center justify-between gap-2`}
          dir="ltr"
        >
          <SlideDirectionPad
            dir="ltr"
            containerClassName="flex items-center gap-2"
            onDirectionChange={(dir) => {
              touchDirRef.current = dir;
              syncHorizontalInput();
            }}
            leftAriaLabel={isAr ? 'يسار' : 'Move Left'}
            rightAriaLabel={isAr ? 'يمين' : 'Move Right'}
            leftButtonClassName="w-13 h-12 rounded-2xl bg-white/15 active:bg-white/25 border border-white/20 flex items-center justify-center cursor-pointer transition-transform"
            rightButtonClassName="w-13 h-12 rounded-2xl bg-white/15 active:bg-white/25 border border-white/20 flex items-center justify-center cursor-pointer transition-transform"
            leftContent={<Icon name="arrow_back" size={22} />}
            rightContent={<Icon name="arrow_forward" size={22} />}
          />
          {levelIdx === 0 && !isOpenWorld && (
            <p className={isPhoneLandscape ? 'hidden' : 'hidden md:block text-xs text-white/60'} dir={isAr ? 'rtl' : 'ltr'}>
              {isAr ? '← / → للحركة · Space قفز مزدوج · Shift اندفاع وتحطيم الصناديق' : '← / → Move · Space Double Jump · Shift Whirl-Dash & Smash'}
            </p>
          )}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onPointerDown={() => { inputRef.current.dash = true; }}
              className="px-4 sm:px-5 h-12 rounded-2xl bg-[#2dd4bf]/20 border border-[#2dd4bf]/50 text-[#5eead4] text-xs sm:text-sm font-extrabold flex items-center gap-1 cursor-pointer touch-none select-none"
            >
              <Icon name="bolt" size={17} />
              <span>{isAr ? 'اندفاع' : 'Dash'}</span>
            </button>
            <button
              onPointerDown={() => { inputRef.current.jump = true; }}
              className="px-4 sm:px-5 h-12 rounded-2xl bg-[#fcca66]/20 border border-[#fcca66]/55 text-[#fde047] text-xs sm:text-sm font-extrabold flex items-center gap-1 cursor-pointer touch-none select-none"
            >
              <Icon name="arrow_upward" size={17} />
              <span>{isAr ? 'قفز' : 'Jump'}</span>
            </button>
          </div>
        </div>
      </main>

      {mode === 'levels' && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e2236] border border-[#fcca66]/35 rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-[#fcca66]">
                {isAr ? 'مراحل متزلّج الكثبان (12)' : 'Sand Skimmer Stages (12)'}
              </h2>
              <button onClick={() => setMode('playing')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {SKIMMER_LEVELS.map((l, idx) => {
                const st = progress.stars[l.id] || 0;
                return (
                  <button
                    key={l.id}
                    onClick={() => { playSound('click'); resetStage(idx, false); }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all hover:scale-105 ${
                      idx === levelIdx && !isOpenWorld ? 'bg-[#fcca66]/25 border-[#fcca66] text-[#fcca66]' : st > 0 ? 'bg-[#2dd4bf]/15 border-[#2dd4bf]/40' : 'bg-white/5 border-white/15'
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
                  ? isAr ? 'العالم المفتوح مفتوح الآن!' : 'Open World Dune Sea is unlocked!'
                  : isAr ? 'أنهِ المرحلة 12 لفتح بحر الكثبان المفتوح!' : 'Clear Stage 12 to unlock the Open World Dune Sea!'}
              </p>
              {progress.openWorldUnlocked && (
                <button
                  onClick={() => { playSound('click'); resetStage(levelIdx, true); }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2dd4bf] to-[#fcca66] text-[#08222a] text-xs font-extrabold cursor-pointer"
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
