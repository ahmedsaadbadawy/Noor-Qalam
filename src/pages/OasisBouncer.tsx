import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useCompactLandscape, useGameFullscreen, usePhoneLandscape } from '../utils/deviceGameHelpers';
import { FullscreenButton } from '../components/FullscreenButton';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { SlideDirectionPad } from '../components/SlideDirectionPad';
import {
  JoystickOutput,
  mergeHorizontalInput,
  shouldTriggerJoystickJump,
  SlideDirection,
} from '../utils/mobileControls';

const HAS_DEDICATED_JUMP_BUTTON = true;

const CW = 960;
const CH = 540;
const GRAVITY = 1520;
const MOVE_ACCEL = 2450;
const MAX_SPEED = 345;
const JUMP_VEL = 600;
const SLAM_VEL = 900;
const DASH_SPEED = 660;
const DASH_DURATION = 0.18;
const DASH_COOLDOWN = 0.8;

const WORLD_W = 3600;

type OasisBiomeKey = 'terrace' | 'well' | 'court';

interface BiomeTheme {
  nameAr: string;
  nameEn: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  dune: string;
  platBody: string;
  platRim: string;
  platTop: string;
  water: string;
}

const BIOMES: Record<OasisBiomeKey, BiomeTheme> = {
  terrace: {
    nameAr: 'شرفة الواحة',
    nameEn: 'Oasis Terrace',
    skyTop: '#052925',
    skyMid: '#0b5145',
    skyBottom: '#1c7c6d',
    dune: '#04221e',
    platBody: '#16453e',
    platRim: '#0f302b',
    platTop: '#5eead4',
    water: '#0e7490',
  },
  well: {
    nameAr: 'بئر الياقوت',
    nameEn: 'Sapphire Well',
    skyTop: '#091b36',
    skyMid: '#133e70',
    skyBottom: '#1d6f9e',
    dune: '#071429',
    platBody: '#173659',
    platRim: '#0f253d',
    platTop: '#7dd3fc',
    water: '#0369a1',
  },
  court: {
    nameAr: 'الصحن الذهبي',
    nameEn: 'Golden Court',
    skyTop: '#291026',
    skyMid: '#6e283b',
    skyBottom: '#b45309',
    dune: '#1d0b1a',
    platBody: '#521e33',
    platRim: '#33111f',
    platTop: '#fde047',
    water: '#9a3412',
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
      { x: 140, y: 345, w: 200, h: 26 },
      { x: 620, y: 345, w: 200, h: 26 },
      { x: 370, y: 215, w: 220, h: 26 },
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
      { x: 80, y: 365, w: 120, h: 24, bounce: true },
      { x: 760, y: 365, w: 120, h: 24, bounce: true },
      { x: 270, y: 240, w: 420, h: 26 },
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
      { x: 170, y: 365, w: 160, h: 24, moveX: 60, speed: 1.6 },
      { x: 440, y: 275, w: 160, h: 24, bounce: true },
      { x: 740, y: 195, w: 200, h: 26 },
      { x: 40, y: 210, w: 190, h: 26 },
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
      { x: 390, y: 210, w: 180, h: 26 },
      { x: 110, y: 325, w: 170, h: 26 },
      { x: 680, y: 325, w: 170, h: 26 },
      { x: 295, y: 410, w: 95, h: 24, bounce: true },
      { x: 570, y: 410, w: 95, h: 24, bounce: true },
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
      { x: 200, y: 380, w: 100, h: 24, bounce: true },
      { x: 660, y: 380, w: 100, h: 24, bounce: true },
      { x: 340, y: 285, w: 280, h: 26 },
      { x: 50, y: 190, w: 170, h: 26 },
      { x: 740, y: 190, w: 170, h: 26 },
      { x: 390, y: 155, w: 180, h: 26 },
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
      { x: 270, y: 345, w: 110, h: 24, bounce: true },
      { x: 580, y: 345, w: 110, h: 24, bounce: true },
      { x: 380, y: 215, w: 200, h: 24, moveX: 80, speed: 1.9 },
      { x: 760, y: 185, w: 180, h: 26 },
      { x: 20, y: 205, w: 170, h: 26 },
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
      { x: 150, y: 350, w: 150, h: 24, moveX: 70, speed: 2.0 },
      { x: 660, y: 350, w: 150, h: 24, moveX: -70, speed: 2.0 },
      { x: 415, y: 300, w: 130, h: 24, bounce: true },
      { x: 40, y: 190, w: 165, h: 26 },
      { x: 755, y: 190, w: 165, h: 26 },
      { x: 390, y: 155, w: 180, h: 26 },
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
      { x: 70, y: 385, w: 100, h: 24, bounce: true },
      { x: 790, y: 385, w: 100, h: 24, bounce: true },
      { x: 220, y: 265, w: 180, h: 26 },
      { x: 560, y: 265, w: 180, h: 26 },
      { x: 390, y: 155, w: 180, h: 26 },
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
      { x: 15, y: 205, w: 155, h: 26 },
      { x: 790, y: 185, w: 155, h: 26 },
      { x: 240, y: 315, w: 140, h: 24, moveX: 75, speed: 2.2 },
      { x: 580, y: 315, w: 140, h: 24, moveX: -75, speed: 2.2 },
      { x: 425, y: 405, w: 110, h: 24, bounce: true },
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
      { x: 375, y: 275, w: 210, h: 26 },
      { x: 110, y: 385, w: 110, h: 24, bounce: true },
      { x: 740, y: 385, w: 110, h: 24, bounce: true },
      { x: 25, y: 200, w: 165, h: 26 },
      { x: 770, y: 200, w: 165, h: 26 },
      { x: 390, y: 145, w: 180, h: 26 },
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
      { x: 170, y: 390, w: 100, h: 24, bounce: true },
      { x: 430, y: 315, w: 100, h: 24, bounce: true },
      { x: 690, y: 390, w: 100, h: 24, bounce: true },
      { x: 20, y: 195, w: 175, h: 26 },
      { x: 365, y: 165, w: 230, h: 24, moveX: 70, speed: 2.3 },
      { x: 765, y: 175, w: 175, h: 26 },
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
      { x: 140, y: 375, w: 160, h: 24, moveX: 55, speed: 2.4 },
      { x: 660, y: 375, w: 160, h: 24, moveX: -55, speed: 2.4 },
      { x: 420, y: 350, w: 120, h: 24, bounce: true },
      { x: 20, y: 205, w: 170, h: 26 },
      { x: 770, y: 205, w: 170, h: 26 },
      { x: 390, y: 150, w: 180, h: 26 },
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
      { x: 130, y: 390, w: 95, h: 24, bounce: true },
      { x: 330, y: 390, w: 95, h: 24, bounce: true },
      { x: 535, y: 390, w: 95, h: 24, bounce: true },
      { x: 735, y: 390, w: 95, h: 24, bounce: true },
      { x: 190, y: 215, w: 190, h: 26 },
      { x: 580, y: 215, w: 190, h: 26 },
      { x: 390, y: 125, w: 180, h: 26 },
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
      { x: 75, y: 375, w: 105, h: 24, bounce: true },
      { x: 780, y: 375, w: 105, h: 24, bounce: true },
      { x: 250, y: 315, w: 150, h: 24, moveX: 55, speed: 2.5 },
      { x: 560, y: 315, w: 150, h: 24, moveX: -55, speed: 2.5 },
      { x: 35, y: 185, w: 165, h: 26 },
      { x: 760, y: 185, w: 165, h: 26 },
      { x: 385, y: 160, w: 190, h: 26 },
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
      { x: 155, y: 390, w: 95, h: 24, bounce: true },
      { x: 710, y: 390, w: 95, h: 24, bounce: true },
      { x: 365, y: 340, w: 230, h: 24, moveX: 85, speed: 2.6 },
      { x: 25, y: 205, w: 165, h: 26 },
      { x: 770, y: 205, w: 165, h: 26 },
      { x: 385, y: 145, w: 190, h: 26 },
      { x: 245, y: 255, w: 95, h: 24, bounce: true },
      { x: 620, y: 255, w: 95, h: 24, bounce: true },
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

// Open World data uniting Terrace (0..1200), Well (1200..2400), Golden Court (2400..3600)
const OW_PLATFORMS: PlatformDef[] = [
  { x: 0, y: 470, w: WORLD_W, h: 70 },
  { x: 220, y: 345, w: 200, h: 26 },
  { x: 560, y: 265, w: 120, h: 24, bounce: true },
  { x: 800, y: 195, w: 220, h: 26 },
  { x: 1280, y: 340, w: 210, h: 26 },
  { x: 1620, y: 380, w: 110, h: 24, bounce: true },
  { x: 1840, y: 245, w: 230, h: 26 },
  { x: 2180, y: 330, w: 140, h: 24, moveX: 60, speed: 1.8 },
  { x: 2540, y: 350, w: 200, h: 26 },
  { x: 2860, y: 375, w: 110, h: 24, bounce: true },
  { x: 3060, y: 225, w: 240, h: 26 },
  { x: 3360, y: 340, w: 180, h: 26 },
];

const OW_BEACONS: Array<{ x: number; y: number; nameAr: string; nameEn: string }> = [
  { x: 320, y: 315, nameAr: 'منارة الشرفة', nameEn: 'Terrace Beacon' },
  { x: 910, y: 165, nameAr: 'برج النخيل', nameEn: 'Palm Spire' },
  { x: 1385, y: 310, nameAr: 'بئر الياقوت', nameEn: 'Sapphire Well' },
  { x: 1955, y: 215, nameAr: 'قوس الماء', nameEn: 'Aqueduct Arch' },
  { x: 2640, y: 320, nameAr: 'بوابة الذهب', nameEn: 'Golden Gate' },
  { x: 3180, y: 195, nameAr: 'عرش الواحة', nameEn: 'Oasis Crown' },
];

const OW_GEMS: Array<{ x: number; y: number }> = [
  { x: 180, y: 420 }, { x: 420, y: 240 }, { x: 620, y: 150 }, { x: 750, y: 420 }, { x: 1080, y: 320 },
  { x: 1190, y: 420 }, { x: 1480, y: 220 }, { x: 1675, y: 250 }, { x: 1890, y: 420 }, { x: 2040, y: 180 },
  { x: 2250, y: 260 }, { x: 2430, y: 420 }, { x: 2740, y: 210 }, { x: 2915, y: 240 }, { x: 3120, y: 420 },
  { x: 3280, y: 160 }, { x: 3450, y: 280 }, { x: 3510, y: 420 },
];

const OW_SPARKS: SparkDef[] = [
  { x: 460, y: 444, range: 130, speed: 95 },
  { x: 960, y: 444, range: 150, speed: 110 },
  { x: 1540, y: 444, range: 140, speed: 115 },
  { x: 2080, y: 444, range: 160, speed: 120 },
  { x: 2700, y: 444, range: 150, speed: 125 },
  { x: 3260, y: 444, range: 170, speed: 135 },
];

interface Particle { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number }
interface Wave { x: number; y: number; r: number; maxR: number; life: number; color: string }
interface FloatingText { x: number; y: number; text: string; life: number; color: string }

const STORAGE_KEY = 'noor_oasis_bouncer_v1';

interface BouncerProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
  openWorldUnlocked?: boolean;
  owBeacons?: number[];
  owGems?: number[];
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
  return { stars: {}, bestScore: {}, openWorldUnlocked: false, owBeacons: [], owGems: [] };
}

function getWorldBiome(x: number): OasisBiomeKey {
  if (x < 1200) return 'terrace';
  if (x < 2400) return 'well';
  return 'court';
}

// High-craft faceted Emerald Astrolabe Orb hero (no cartoon eyes, pure jeweled magic!)
function drawEmeraldHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  t: number,
  slamming: boolean,
  dashing: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);

  const glowR = slamming ? 82 : dashing ? 70 : 54;
  const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, glowR);
  aura.addColorStop(0, slamming ? 'rgba(253,224,71,0.9)' : 'rgba(52,211,153,0.62)');
  aura.addColorStop(0.55, slamming ? 'rgba(245,158,11,0.28)' : 'rgba(20,184,166,0.18)');
  aura.addColorStop(1, 'rgba(20,184,166,0)');
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.arc(0, 0, glowR, 0, Math.PI * 2); ctx.fill();

  // Outer engraved golden astrolabe ring 1
  ctx.save();
  ctx.rotate(t * 2.1);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 32, 13, 0.35, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.ellipse(0, 0, 32, 13, 0.35, 0, Math.PI * 2); ctx.stroke();
  // Orbiting diamond node
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath(); ctx.arc(30, 8, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Counter-rotating golden astrolabe ring 2
  ctx.save();
  ctx.rotate(-t * 2.9);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 29, 11, -0.55, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 29, 11, -0.55, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#5eead4';
  ctx.beginPath(); ctx.arc(-26, 9, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Faceted emerald core sphere
  const og = ctx.createRadialGradient(-7, -9, 2, 0, 0, 22);
  og.addColorStop(0, '#ecfdf5');
  og.addColorStop(0.3, '#5eead4');
  og.addColorStop(0.68, '#059669');
  og.addColorStop(1, '#022c22');
  ctx.fillStyle = og;
  ctx.strokeStyle = slamming ? '#fde047' : '#a7f3d0';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Inner crystal facet geometry
  ctx.strokeStyle = 'rgba(236,253,245,0.58)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -19); ctx.lineTo(14, -4); ctx.lineTo(0, 19); ctx.lineTo(-14, -4); ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-19, 0); ctx.lineTo(19, 0);
  ctx.moveTo(0, -19); ctx.lineTo(0, 19);
  ctx.stroke();

  // Bright core star spark
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -7); ctx.lineTo(2.4, -2.4); ctx.lineTo(7, 0); ctx.lineTo(2.4, 2.4);
  ctx.lineTo(0, 7); ctx.lineTo(-2.4, 2.4); ctx.lineTo(-7, 0); ctx.lineTo(-2.4, -2.4);
  ctx.closePath(); ctx.fill();

  ctx.restore();
}

export const OasisBouncer: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isCompactLandscape = useCompactLandscape();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();
  const isAr = lang === 'ar';
  const { triggerFact, factModal } = useIslamicFactPopup(lang);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<BouncerProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState(0);
  const [mode, setMode] = useState<'playing' | 'won' | 'lost' | 'levels' | 'openworld'>('playing');
  const [hud, setHud] = useState({ score: 0, hp: 3, beacons: 0, totalBeacons: 3, dashReady: 1, crownReady: false, owBeacons: 0, owGems: 0 });
  const [earnedStars, setEarnedStars] = useState(0);
  const [worldBanner, setWorldBanner] = useState<string | null>(null);

  const inputRef = useRef({ left: false, right: false, jumpQueued: false, slamQueued: false, dashQueued: false });
  const keyDirRef = useRef({ left: false, right: false });
  const joyDirRef = useRef({ left: false, right: false });
  const touchDirRef = useRef<SlideDirection>(null);
  const joyJumpHeldRef = useRef(false);
  const syncHorizontalInput = useCallback(() => {
    const merged = mergeHorizontalInput(
      keyDirRef.current.left,
      keyDirRef.current.right,
      touchDirRef.current,
      joyDirRef.current.left,
      joyDirRef.current.right
    );
    inputRef.current.left = merged.left;
    inputRef.current.right = merged.right;
  }, []);
  const levelRef = useRef<BouncerLevel>(BOUNCER_LEVELS[0]);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const lastBiomeRef = useRef<OasisBiomeKey>('terrace');
  const triggerFactRef = useRef(triggerFact);
  triggerFactRef.current = triggerFact;

  const gameRef = useRef({
    px: 90, py: 410, vx: 0, vy: 0, camX: 0,
    facing: 1, onGround: false, jumpsLeft: 2, slamming: false,
    hp: 3, invuln: 0, dashTimer: 0, dashCooldown: 0,
    squashX: 1, squashY: 1, time: 0, shake: 0, score: 0,
    lit: [] as boolean[],
    gemsCollected: [] as boolean[],
    sparks: [] as Array<{ x: number; y: number; baseX: number; dir: number; range: number; speed: number; alive: boolean; respawn: number }>,
    ribbon: [] as Array<{ x: number; y: number }>,
    particles: [] as Particle[],
    waves: [] as Wave[],
    popups: [] as FloatingText[],
    owBeaconsLit: [] as boolean[],
    owGemsTaken: [] as boolean[],
    owCompletedBonus: false,
  });

  const spawnBurst = (x: number, y: number, color: string, count = 16) => {
    const g = gameRef.current;
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 220;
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
    g.px = lvl.spawn.x; g.py = lvl.spawn.y; g.camX = 0;
    g.vx = 0; g.vy = 0; g.facing = 1;
    g.onGround = false; g.jumpsLeft = 2; g.slamming = false;
    g.hp = 3; g.invuln = 0.6; g.dashTimer = 0; g.dashCooldown = 0;
    g.squashX = 1; g.squashY = 1; g.time = 0; g.shake = 0; g.score = 0;
    g.lit = lvl.beacons.map(() => false);
    g.gemsCollected = lvl.gems.map(() => false);
    g.sparks = lvl.sparks.map((s) => ({
      x: s.x, y: s.y, baseX: s.x, dir: 1, range: s.range, speed: s.speed, alive: true, respawn: 0,
    }));
    g.ribbon = Array.from({ length: 10 }, () => ({ x: lvl.spawn.x, y: lvl.spawn.y }));
    g.particles = []; g.waves = []; g.popups = [];
    setHud({ score: 0, hp: 3, beacons: 0, totalBeacons: lvl.beacons.length, dashReady: 1, crownReady: false, owBeacons: 0, owGems: 0 });
    setEarnedStars(0);
    setWorldBanner(null);
    setMode('playing');
  }, []);

  const startOpenWorld = useCallback((justUnlocked = false) => {
    const p = loadProgress();
    const g = gameRef.current;
    g.px = 120; g.py = 400; g.camX = 0;
    g.vx = 0; g.vy = 0; g.facing = 1;
    g.onGround = false; g.jumpsLeft = 2; g.slamming = false;
    g.hp = 5; g.invuln = 1.0; g.dashTimer = 0; g.dashCooldown = 0;
    g.squashX = 1; g.squashY = 1; g.time = 0; g.shake = 0; g.score = 0;
    g.owBeaconsLit = OW_BEACONS.map((_, i) => (p.owBeacons || []).includes(i));
    g.owGemsTaken = OW_GEMS.map((_, i) => (p.owGems || []).includes(i));
    g.owCompletedBonus = g.owBeaconsLit.every(Boolean);
    g.sparks = OW_SPARKS.map((s) => ({
      x: s.x, y: s.y, baseX: s.x, dir: 1, range: s.range, speed: s.speed, alive: true, respawn: 0,
    }));
    g.ribbon = Array.from({ length: 10 }, () => ({ x: 120, y: 400 }));
    g.particles = []; g.waves = []; g.popups = [];
    lastBiomeRef.current = 'terrace';
    setMode('openworld');
    setHud({
      score: 0, hp: 5, beacons: 0, totalBeacons: 0, dashReady: 1, crownReady: false,
      owBeacons: g.owBeaconsLit.filter(Boolean).length,
      owGems: g.owGemsTaken.filter(Boolean).length,
    });
    const msg = justUnlocked
      ? (isAr ? 'مبروك! انفتح العالم المفتوح عبر الواحات الثلاث!' : 'Unlocked! Open World Oasis Realm!')
      : (isAr ? 'العالم المفتوح: شرفة الواحة' : 'Open World: Oasis Terrace');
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
      if (k === 'arrowleft' || k === 'a') { keyDirRef.current.left = true; syncHorizontalInput(); }
      if (k === 'arrowright' || k === 'd') { keyDirRef.current.right = true; syncHorizontalInput(); }
      if (k === 'arrowup' || k === 'w' || k === ' ') inputRef.current.jumpQueued = true;
      if (k === 'arrowdown' || k === 's') inputRef.current.slamQueued = true;
      if (k === 'shift' || k === 'k' || k === 'x') inputRef.current.dashQueued = true;
      if (k === 'r') {
        if (modeRef.current === 'openworld') startOpenWorld(false);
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
      y: p.y, w: p.w, h: p.h, bounce: p.bounce,
    });

    const tick = (now: number) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;
      const g = gameRef.current;
      const isOW = modeRef.current === 'openworld';
      const active = modeRef.current === 'playing' || isOW;
      const lvl = levelRef.current;
      const biomeKey: OasisBiomeKey = isOW ? getWorldBiome(g.px) : lvl.biome;
      const biome = BIOMES[biomeKey];

      if (active) {
        g.time += dt;
        g.invuln = Math.max(0, g.invuln - dt);
        g.dashCooldown = Math.max(0, g.dashCooldown - dt);
        g.shake = Math.max(0, g.shake - dt * 20);
        g.squashX += (1 - g.squashX) * Math.min(1, dt * 13);
        g.squashY += (1 - g.squashY) * Math.min(1, dt * 13);

        if (inputRef.current.dashQueued) {
          inputRef.current.dashQueued = false;
          if (g.dashCooldown <= 0 && g.dashTimer <= 0) {
            g.dashTimer = DASH_DURATION;
            g.dashCooldown = DASH_COOLDOWN;
            g.slamming = false;
            g.vx = g.facing * DASH_SPEED;
            g.vy = 0;
            g.squashX = 1.42;
            g.squashY = 0.68;
            playSound('dash');
            spawnBurst(g.px, g.py, '#5eead4', 14);
          }
        }

        if (inputRef.current.slamQueued) {
          inputRef.current.slamQueued = false;
          if (!g.onGround && !g.slamming) {
            g.slamming = true;
            g.dashTimer = 0;
            g.vx *= 0.2;
            g.vy = SLAM_VEL;
            g.squashX = 0.64;
            g.squashY = 1.46;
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
            g.squashX = 0.74;
            g.squashY = 1.32;
            playSound('jump');
            spawnBurst(g.px, g.py + 22, isDouble ? '#fde047' : '#5eead4', 10);
          }
        }

        const prevY = g.py;
        g.px += g.vx * dt;
        g.py += g.vy * dt;
        const maxW = isOW ? WORLD_W : CW;
        if (g.px < 28) { g.px = 28; g.vx = Math.max(0, g.vx); }
        if (g.px > maxW - 28) { g.px = maxW - 28; g.vx = Math.min(0, g.vx); }
        if (g.py < 28) { g.py = 28; g.vy = Math.max(0, g.vy); }

        if (isOW) {
          const targetCamX = Math.max(0, Math.min(WORLD_W - CW, g.px - CW / 2));
          g.camX += (targetCamX - g.camX) * Math.min(1, dt * 6);
          if (biomeKey !== lastBiomeRef.current) {
            lastBiomeRef.current = biomeKey;
            setWorldBanner(isAr ? `دخلت: ${BIOMES[biomeKey].nameAr}` : `Entering: ${BIOMES[biomeKey].nameEn}`);
            window.setTimeout(() => setWorldBanner(null), 2400);
          }
        } else {
          g.camX = 0;
        }

        const platforms = isOW ? OW_PLATFORMS : lvl.platforms;
        const beacons = isOW ? OW_BEACONS : lvl.beacons;
        const radius = 22;
        let landed = false;

        for (const pDef of platforms) {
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
              g.shake = 10;
              g.squashX = 1.52;
              g.squashY = 0.56;
              playSound('match');
              g.waves.push({ x: g.px, y: p.y, r: 16, maxR: 165, life: 0.44, color: '#fde047' });
              g.waves.push({ x: g.px, y: p.y, r: 8, maxR: 110, life: 0.34, color: '#5eead4' });
              spawnBurst(g.px, p.y, '#fde047', 22);

              g.sparks.forEach((sp) => {
                if (sp.alive && Math.hypot(sp.x - g.px, sp.y - p.y) < 165) {
                  sp.alive = false; sp.respawn = 6;
                  g.score += 200;
                  spawnBurst(sp.x, sp.y, '#e879f9', 18);
                  g.popups.push({ x: sp.x, y: sp.y - 18, text: 'SLAM +200!', life: 0.9, color: '#fde047' });
                }
              });

              if (isOW) {
                OW_BEACONS.forEach((b, i) => {
                  if (!g.owBeaconsLit[i] && Math.hypot(b.x - g.px, b.y - p.y) < 150) {
                    g.owBeaconsLit[i] = true; g.score += 260;
                    spawnBurst(b.x, b.y, '#fde047', 26);
                    addXp(180); triggerFactRef.current();
                    const saved = g.owBeaconsLit.map((v, idx) => (v ? idx : -1)).filter((v) => v >= 0);
                    setProgress((prev) => {
                      const next = { ...prev, owBeacons: saved };
                      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                      return next;
                    });
                    if (!g.owCompletedBonus && g.owBeaconsLit.every(Boolean)) {
                      g.owCompletedBonus = true; addXp(1000);
                      setWorldBanner(isAr ? 'أضأت جميع منارات الواحة! +1000 XP' : 'All Oasis Beacons Lit! +1000 XP');
                      window.setTimeout(() => setWorldBanner(null), 4000);
                    }
                  }
                });
              } else {
                lvl.beacons.forEach((b, i) => {
                  if (!g.lit[i] && Math.hypot(b.x - g.px, b.y - p.y) < 145) {
                    g.lit[i] = true; g.score += 180;
                    spawnBurst(b.x, b.y, '#fde047', 18);
                    g.popups.push({ x: b.x, y: b.y - 24, text: isAr ? 'أُضيء!' : 'LIT!', life: 0.9, color: '#fde047' });
                  }
                });
              }
            }

            if (p.bounce) {
              g.vy = -JUMP_VEL * (wasSlam ? 1.55 : 1.38);
              g.jumpsLeft = 2; g.squashX = 0.65; g.squashY = 1.44;
              g.shake = Math.max(g.shake, 4);
              playSound('jump');
              spawnBurst(g.px, p.y, '#5eead4', 14);
            } else {
              if (!g.onGround && !wasSlam && g.vy > 180) { g.squashX = 1.25; g.squashY = 0.78; }
              g.vy = 0; g.onGround = true; g.jumpsLeft = 2; landed = true;
            }
          }
        }
        if (!landed && g.vy !== 0) g.onGround = false;

        if (g.py > CH + 60) {
          if (isOW) { g.px = Math.max(120, g.px - 180); g.py = 380; g.vx = 0; g.vy = 0; }
          else {
            g.hp -= 1; g.shake = 7; playSound('hit');
            if (g.hp <= 0) setMode('lost');
            else { g.px = lvl.spawn.x; g.py = lvl.spawn.y; g.vx = 0; g.vy = 0; g.invuln = 1.2; }
          }
        }

        // Light up Beacons on touch
        beacons.forEach((b, i) => {
          const already = isOW ? g.owBeaconsLit[i] : g.lit[i];
          if (!already && Math.hypot(g.px - b.x, g.py - b.y) < 48) {
            if (isOW) {
              g.owBeaconsLit[i] = true; g.score += 260; addXp(180); triggerFactRef.current();
              const saved = g.owBeaconsLit.map((v, idx) => (v ? idx : -1)).filter((v) => v >= 0);
              setProgress((prev) => {
                const next = { ...prev, owBeacons: saved };
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                return next;
              });
              if (!g.owCompletedBonus && g.owBeaconsLit.every(Boolean)) {
                g.owCompletedBonus = true; addXp(1000);
                setWorldBanner(isAr ? 'أضأت جميع منارات الواحة! +1000 XP' : 'All Oasis Beacons Lit! +1000 XP');
                window.setTimeout(() => setWorldBanner(null), 4000);
              }
            } else {
              g.lit[i] = true; g.score += 180;
            }
            g.shake = 3.5;
            playSound('match');
            g.waves.push({ x: b.x, y: b.y, r: 10, maxR: 80, life: 0.4, color: '#fde047' });
            spawnBurst(b.x, b.y, '#fde047', 20);
            g.popups.push({ x: b.x, y: b.y - 24, text: isAr ? 'نور! +180' : 'LIT! +180', life: 0.9, color: '#fde047' });
          }
        });

        // Collect Gems
        const gems = isOW ? OW_GEMS : lvl.gems;
        gems.forEach((gm, i) => {
          if (isOW ? g.owGemsTaken[i] : g.gemsCollected[i]) return;
          if (Math.hypot(g.px - gm.x, g.py - gm.y) < 38) {
            if (isOW) {
              g.owGemsTaken[i] = true;
              const saved = g.owGemsTaken.map((v, idx) => (v ? idx : -1)).filter((v) => v >= 0);
              setProgress((prev) => {
                const next = { ...prev, owGems: saved };
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
                return next;
              });
            } else {
              g.gemsCollected[i] = true;
            }
            g.score += 100; playSound('coin');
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
              sp.alive = false; sp.respawn = 6;
              g.vy = g.dashTimer > 0 ? g.vy : -JUMP_VEL * 0.78;
              g.score += 160; g.shake = 5;
              playSound('match'); spawnBurst(sp.x, sp.y, '#e879f9', 18);
              g.popups.push({ x: sp.x, y: sp.y - 16, text: '+160!', life: 0.85, color: '#f0abfc' });
            } else if (g.invuln <= 0) {
              g.hp = isOW ? Math.max(1, g.hp - 1) : g.hp - 1;
              g.invuln = 1.4; g.vy = -340;
              g.vx = (g.px < sp.x ? -1 : 1) * 260; g.shake = 8;
              playSound('hit'); spawnBurst(g.px, g.py, '#fb7185', 14);
              if (!isOW && g.hp <= 0) setMode('lost');
            }
          }
        }

        // Level win check
        if (!isOW) {
          const crownReady = g.lit.every(Boolean);
          if (crownReady && Math.hypot(g.px - lvl.crown.x, g.py - lvl.crown.y) < 50) {
            const allGems = g.gemsCollected.every(Boolean);
            const stars = allGems && g.hp >= 2 ? 3 : g.hp >= 2 ? 2 : 1;
            const isFinal = lvl.id === BOUNCER_LEVELS.length;
            setEarnedStars(stars);
            playSound('success');
            spawnBurst(lvl.crown.x, lvl.crown.y, '#fde047', 34);
            setProgress((prev) => {
              const next: BouncerProgress = {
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
            if (isFinal) startOpenWorld(true);
            else setMode('won');
          }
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

        g.particles = g.particles.filter((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 350 * dt; return p.life > 0; });
        g.waves = g.waves.filter((w) => { w.life -= dt; w.r += (w.maxR - w.r) * Math.min(1, dt * 11); return w.life > 0; });
        g.popups = g.popups.filter((f) => { f.life -= dt; f.y -= 48 * dt; return f.life > 0; });

        hudTimer += dt;
        if (hudTimer > 0.08) {
          hudTimer = 0;
          setHud({
            score: g.score, hp: g.hp,
            beacons: g.lit.filter(Boolean).length, totalBeacons: lvl.beacons.length,
            dashReady: Math.max(0, 1 - g.dashCooldown / DASH_COOLDOWN),
            crownReady: g.lit.every(Boolean),
            owBeacons: g.owBeaconsLit.filter(Boolean).length,
            owGems: g.owGemsTaken.filter(Boolean).length,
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

      // Luminous moon & stars
      const mx = 740 - (g.camX * 0.05) % 240;
      const mg = ctx.createRadialGradient(mx, 105, 8, mx, 105, 115);
      mg.addColorStop(0, 'rgba(254,243,199,0.75)');
      mg.addColorStop(0.4, 'rgba(253,224,71,0.18)');
      mg.addColorStop(1, 'rgba(253,224,71,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, 105, 115, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath(); ctx.arc(mx, 105, 22, 0, Math.PI * 2); ctx.fill();

      for (let i = 0; i < 30; i++) {
        const sx = (((i * 197 + 29) - g.camX * 0.08) % CW + CW) % CW;
        const sy = (i * 83 + 21) % 240;
        ctx.fillStyle = `rgba(254,243,199,${0.25 + 0.65 * Math.abs(Math.sin(g.time * 1.8 + i))})`;
        ctx.beginPath(); ctx.arc(sx, sy, i % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
      }

      // Layered desert dunes & palm silhouettes (flora only)
      const duneShift = (g.camX * 0.25) % 480;
      ctx.fillStyle = biome.dune;
      ctx.beginPath();
      ctx.moveTo(0, CH);
      ctx.lineTo(0, 390);
      for (let x = -480; x <= CW + 480; x += 240) {
        ctx.quadraticCurveTo(x + 120 - duneShift, 325, x + 240 - duneShift, 390);
      }
      ctx.lineTo(CW, CH);
      ctx.closePath();
      ctx.fill();

      // Palms along distant oasis rim
      const palmStep = 310;
      const palmOff = (g.camX * 0.35) % palmStep;
      for (let px = -palmStep; px < CW + palmStep; px += palmStep) {
        const bx = px - palmOff + 140;
        ctx.save();
        ctx.translate(bx, 470);
        ctx.fillStyle = 'rgba(2, 18, 16, 0.72)';
        ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(6, -65, 10, -112); ctx.lineTo(15, -111); ctx.quadraticCurveTo(13, -64, 5, 0); ctx.closePath(); ctx.fill();
        ctx.translate(12, -110);
        [-2.3, -1.6, -0.7, 0.2, 0.9].forEach((ang) => {
          ctx.save(); ctx.rotate(ang + Math.sin(g.time * 1.2 + bx) * 0.04);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(24, -14, 46, 6); ctx.quadraticCurveTo(22, -2, 0, 0); ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      }

      // Reflecting oasis pool shimmer strip near horizon
      ctx.fillStyle = `${biome.water}44`;
      ctx.fillRect(0, 446, CW, 24);

      ctx.save();
      ctx.translate(-g.camX, 0);

      // Ornate carved sandstone & zellige platforms
      const platforms = isOW ? OW_PLATFORMS : lvl.platforms;
      for (const pDef of platforms) {
        const p = getPlat(pDef, g.time);
        ctx.fillStyle = p.bounce ? '#0f766e' : biome.platRim;
        ctx.beginPath(); ctx.roundRect(p.x, p.y + 4, p.w, p.h - 2, 10); ctx.fill();
        ctx.fillStyle = p.bounce ? '#115e59' : biome.platBody;
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h - 3, 10); ctx.fill();
        // Top highlight trim
        ctx.fillStyle = p.bounce ? '#2dd4bf' : biome.platTop;
        ctx.beginPath(); ctx.roundRect(p.x + 2, p.y, p.w - 4, 7, [9, 9, 2, 2]); ctx.fill();
        // Subtle geometric diamond frieze inside terrace platforms
        ctx.fillStyle = p.bounce ? 'rgba(153,246,228,0.45)' : 'rgba(253,224,71,0.22)';
        for (let dx = p.x + 18; dx < p.x + p.w - 18; dx += 26) {
          ctx.beginPath();
          ctx.moveTo(dx, p.y + 11); ctx.lineTo(dx + 5, p.y + 15); ctx.lineTo(dx, p.y + 19); ctx.lineTo(dx - 5, p.y + 15);
          ctx.closePath(); ctx.fill();
        }
        if (p.bounce) {
          ctx.strokeStyle = '#99f6e4';
          ctx.lineWidth = 2.5;
          const pulse = Math.sin(g.time * 6) * 3;
          ctx.beginPath();
          ctx.moveTo(p.x + 16, p.y - 4 + pulse);
          ctx.quadraticCurveTo(p.x + p.w / 2, p.y - 16 + pulse, p.x + p.w - 16, p.y - 4 + pulse);
          ctx.stroke();
        }
      }

      // Ornate Lantern Beacons
      const beacons = isOW ? OW_BEACONS : lvl.beacons;
      beacons.forEach((b, i) => {
        const lit = isOW ? g.owBeaconsLit[i] : g.lit[i];
        ctx.save();
        ctx.translate(b.x, b.y);
        if (lit) {
          const glow = ctx.createRadialGradient(0, -14, 4, 0, -14, 68);
          glow.addColorStop(0, 'rgba(253,224,71,0.72)');
          glow.addColorStop(0.5, 'rgba(45,212,191,0.25)');
          glow.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -14, 68, 0, Math.PI * 2); ctx.fill();
        }
        // Carved stone pedestal
        ctx.fillStyle = '#334155';
        ctx.fillRect(-11, 22, 22, 8);
        ctx.fillStyle = '#475569';
        ctx.fillRect(-6, 0, 12, 24);
        // Pointed lantern arch housing
        ctx.fillStyle = lit ? '#b45309' : '#1e293b';
        ctx.strokeStyle = lit ? '#fde047' : '#64748b';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-14, 0); ctx.lineTo(-14, -22); ctx.quadraticCurveTo(0, -38, 14, -22); ctx.lineTo(14, 0);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Glowing crystal window
        ctx.fillStyle = lit ? '#fef08a' : '#0f172a';
        ctx.beginPath();
        ctx.moveTo(-8, -4); ctx.lineTo(-8, -20); ctx.quadraticCurveTo(0, -30, 8, -20); ctx.lineTo(8, -4);
        ctx.closePath(); ctx.fill();
        if (lit) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(0, -13 + Math.sin(g.time * 9 + i) * 2, 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      // Faceted Turquoise Star Gems
      const gems = isOW ? OW_GEMS : lvl.gems;
      gems.forEach((gm, i) => {
        if (isOW ? g.owGemsTaken[i] : g.gemsCollected[i]) return;
        const gy = gm.y + Math.sin(g.time * 4.5 + i) * 5;
        ctx.save();
        ctx.translate(gm.x, gy);
        const gg = ctx.createLinearGradient(-10, -14, 10, 14);
        gg.addColorStop(0, '#ccfbf1');
        gg.addColorStop(0.5, '#2dd4bf');
        gg.addColorStop(1, '#0f766e');
        ctx.fillStyle = gg;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(11, 0); ctx.lineTo(0, 15); ctx.lineTo(-11, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      // Jeweled Star Crown Exit (Levels)
      if (!isOW) {
        const crownReady = g.lit.every(Boolean);
        ctx.save();
        ctx.translate(lvl.crown.x, lvl.crown.y + Math.sin(g.time * 3.5) * 6);
        if (crownReady) {
          const cg = ctx.createRadialGradient(0, 0, 8, 0, 0, 72);
          cg.addColorStop(0, 'rgba(253,224,71,0.8)');
          cg.addColorStop(1, 'rgba(253,224,71,0)');
          ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 72, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.globalAlpha = 0.28;
        }
        const crg = ctx.createLinearGradient(0, -24, 0, 16);
        crg.addColorStop(0, '#fef08a'); crg.addColorStop(0.6, '#f59e0b'); crg.addColorStop(1, '#b45309');
        ctx.fillStyle = crg; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-24, 15); ctx.lineTo(-28, -12); ctx.lineTo(-11, 0);
        ctx.lineTo(0, -24); ctx.lineTo(11, 0); ctx.lineTo(28, -12); ctx.lineTo(24, 15);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath(); ctx.arc(0, 4, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Shadow Sparks
      for (const sp of g.sparks) {
        if (!sp.alive) continue;
        ctx.save();
        ctx.translate(sp.x, sp.y);
        const sg = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
        sg.addColorStop(0, 'rgba(232,121,249,0.5)'); sg.addColorStop(1, 'rgba(88,28,135,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(-g.time * 6);
        ctx.fillStyle = '#4c1d95'; ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const r = k % 2 === 0 ? 22 : 11;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f472b6'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Expanding Shockwave Rings
      for (const w of g.waves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, w.life * 2.2);
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(w.x, w.y, w.r, w.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }

      // Golden Ribbon Trail
      if (g.ribbon.length > 1) {
        ctx.save();
        ctx.strokeStyle = 'rgba(94,234,212,0.55)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(g.ribbon[0].x, g.ribbon[0].y);
        for (let i = 1; i < g.ribbon.length; i++) ctx.lineTo(g.ribbon[i].x, g.ribbon[i].y);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
      }

      if (!(g.invuln > 0 && Math.floor(g.time * 16) % 2 === 0)) {
        drawEmeraldHero(ctx, g.px, g.py, g.squashX, g.squashY, g.time, g.slamming, g.dashTimer > 0);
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
        ctx.save(); ctx.globalAlpha = Math.max(0, f.life); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); ctx.restore();
      }

      ctx.restore(); // camera

      // Open World live minimap
      if (isOW) {
        const mw = 156, mh = 34, mapX = CW - mw - 14, mapY = 14;
        ctx.save();
        ctx.fillStyle = 'rgba(4, 24, 22, 0.8)';
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.65)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(mapX, mapY, mw, mh, 8); ctx.fill(); ctx.stroke();
        OW_BEACONS.forEach((b, i) => {
          ctx.fillStyle = g.owBeaconsLit[i] ? '#fde047' : '#94a3b8';
          ctx.beginPath(); ctx.arc(mapX + (b.x / WORLD_W) * mw, mapY + (b.y / CH) * mh, 3.2, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#5eead4'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(mapX + (g.px / WORLD_W) * mw, mapY + (g.py / CH) * mh, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAr, addXp, startOpenWorld]);

  const lvl = BOUNCER_LEVELS[levelIdx];
  const totalStarsEarned = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const isOW = mode === 'openworld';

  return (
    <div ref={fsRef} className="action-game-shell min-h-screen bg-gradient-to-br from-[#06241d] via-[#0b3838] to-[#081d22] text-[#f8f3e6] flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="action-game-header relative z-30 border-b border-[#5eead4]/25 bg-black/30 backdrop-blur-md shrink-0">
        <div className={`max-w-5xl mx-auto px-3 sm:px-4 ${isPhoneLandscape ? 'py-1' : 'py-2 sm:py-3'} flex items-center justify-between gap-2`}>
          <div className="flex items-center gap-2 min-w-0">
            <button onClick={() => { playSound('click'); navigate('/'); }} className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer shrink-0">
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#2dd4bf] to-[#059669] text-[#042f2e] flex items-center justify-center shadow-lg shrink-0">
                <Icon name="stars" size={18} />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-lg font-extrabold text-[#5eead4] leading-tight truncate">
                  {isAr ? 'وثبة الجوهرة' : 'Oasis Bouncer'}
                </h1>
                <p className="text-[10px] sm:text-[11px] text-white/70 truncate">
                  {isOW
                    ? (isAr ? `العالم المفتوح · ${hud.owBeacons}/6 منارات` : `Open World · ${hud.owBeacons}/6 Beacons`)
                    : (isAr ? `مرحلة ${lvl.id}/${BOUNCER_LEVELS.length} · ${totalStarsEarned} نجمة` : `Stage ${lvl.id}/${BOUNCER_LEVELS.length} · ${totalStarsEarned} stars`)}
                </p>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            {progress.openWorldUnlocked && (
              <button
                onClick={() => { playSound('click'); if (isOW) resetLevel(levelIdx); else startOpenWorld(false); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  isOW ? 'bg-[#fde047] text-[#1c1404] border-[#fef08a]' : 'bg-[#fde047]/20 hover:bg-[#fde047]/30 border-[#fde047]/50 text-[#fde047]'
                }`}
              >
                <Icon name="explore" size={15} />
                <span>{isAr ? 'العالم المفتوح' : 'Open World'}</span>
              </button>
            )}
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
              panelClassName="bg-[#072b28]/95 border-[#5eead4]/45 text-white"
            >
            {(close) => (
              <div className="space-y-2">
                {progress.openWorldUnlocked && (
                  <button
                    onClick={() => { playSound('click'); if (isOW) resetLevel(levelIdx); else startOpenWorld(false); close(); }}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      isOW ? 'bg-[#fde047] text-[#1c1404] border-[#fef08a]' : 'bg-[#fde047]/20 border-[#fde047]/50 text-[#fde047]'
                    }`}
                  >
                    <Icon name="explore" size={16} />
                    <span>{isOW ? (isAr ? 'المراحل' : 'Stages') : (isAr ? 'العالم المفتوح' : 'Open World')}</span>
                  </button>
                )}
                <button
                  onClick={() => { playSound('click'); setMode('levels'); close(); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#5eead4]/20 border border-[#5eead4]/40 text-[#5eead4] text-xs font-bold cursor-pointer"
                >
                  <Icon name="layers" size={16} />
                  <span>{isAr ? `المراحل (${BOUNCER_LEVELS.length})` : `Levels (${BOUNCER_LEVELS.length})`}</span>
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
        <div className="action-game-hud-compact w-full rounded-2xl bg-black/35 border border-[#5eead4]/25 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm shrink-0">
          <div className="font-extrabold text-white flex items-center gap-2">
            <span className="text-[#5eead4]">{isOW ? (isAr ? 'أرض الواحات المفتوحة' : 'Open Oasis Realm') : (isAr ? lvl.titleAr : lvl.titleEn)}</span>
            <span className="text-white/45">·</span>
            <span className="text-[#fde047] text-xs">{isOW ? (isAr ? '3 واحات متصلة · 6 منارات' : '3 Connected Oases · 6 Beacons') : (isAr ? BIOMES[lvl.biome].nameAr : BIOMES[lvl.biome].nameEn)}</span>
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
              <Icon name="wb_sunny" size={15} />
              {isOW ? `${hud.owBeacons}/6 · ${hud.owGems}/${OW_GEMS.length}` : `${hud.beacons}/${hud.totalBeacons}`}
            </span>
            <span className="font-mono font-extrabold text-white tabular-nums">{hud.score}</span>
          </div>
        </div>

        <div className="action-game-stage">
          <div className="action-game-canvas-16-9 w-full rounded-3xl overflow-hidden border-2 border-[#5eead4]/45 shadow-2xl bg-black relative">
            <canvas ref={canvasRef} width={CW} height={CH} className="w-full h-full block select-none" />
            {worldBanner && (
              <div className="absolute top-5 inset-x-0 flex justify-center pointer-events-none px-4">
                <div className="px-5 py-2 rounded-2xl bg-[#052420]/90 border border-[#5eead4]/70 text-[#fde047] font-extrabold text-sm shadow-xl animate-modal-pop">
                  {worldBanner}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Phone & Tablet Joystick + Action Buttons */}
        <div
          className={`flex lg:hidden ${isPhoneLandscape ? 'action-game-dock-float' : 'w-full pt-1 px-1 shrink-0'} items-center justify-between gap-3`}
          dir="ltr"
        >
          <VirtualJoystick
            hasDedicatedJumpButton={HAS_DEDICATED_JUMP_BUTTON}
            onChange={(st: JoystickOutput) => {
              joyDirRef.current.left = st.left;
              joyDirRef.current.right = st.right;
              syncHorizontalInput();
              // Disable upward jump when a dedicated Jump button exists in the controls
              if (shouldTriggerJoystickJump(st.ny, HAS_DEDICATED_JUMP_BUTTON, 0.7)) {
                if (!joyJumpHeldRef.current) {
                  inputRef.current.jumpQueued = true;
                  joyJumpHeldRef.current = true;
                }
              } else if (st.ny >= -0.45) {
                joyJumpHeldRef.current = false;
              }
            }}
            accent="teal"
            size={isPhoneLandscape ? 96 : isCompactLandscape ? 108 : 126}
            ariaLabel={isAr ? 'عصا التحكم بالحركة' : 'Movement Joystick'}
          />
          <div className={`flex items-center justify-end gap-1.5 sm:gap-2 ${isPhoneLandscape ? 'flex-nowrap' : 'flex-wrap'}`}>
            <button onContextMenu={(e) => e.preventDefault()} onPointerDown={() => { inputRef.current.slamQueued = true; }} style={{ WebkitTouchCallout: 'none' }} className={`${isPhoneLandscape ? 'px-3 h-10 text-xs opacity-90' : 'px-3 sm:px-4 h-12 text-xs sm:text-sm'} rounded-2xl bg-[#fde047]/25 border border-[#fde047]/60 text-[#fef08a] font-extrabold flex items-center gap-1 cursor-pointer touch-none select-none active:scale-95`}>
              <Icon name="arrow_downward" size={isPhoneLandscape ? 15 : 17} /><span>{isAr ? 'ضربة' : 'Slam'}</span>
            </button>
            <button onContextMenu={(e) => e.preventDefault()} onPointerDown={() => { inputRef.current.jumpQueued = true; }} style={{ WebkitTouchCallout: 'none' }} className={`${isPhoneLandscape ? 'px-3.5 h-10 text-xs opacity-90' : 'px-3.5 sm:px-5 h-12 text-xs sm:text-sm'} rounded-2xl bg-[#5eead4]/25 border border-[#5eead4]/60 text-[#99f6e4] font-extrabold flex items-center gap-1 cursor-pointer touch-none select-none active:scale-95`}>
              <Icon name="arrow_upward" size={isPhoneLandscape ? 15 : 17} /><span>{isAr ? 'قفز' : 'Jump'}</span>
            </button>
          </div>
        </div>

        {/* Desktop Buttons & Keyboard Hint */}
        <div className="hidden lg:flex w-full items-center justify-between gap-1.5 pt-1 shrink-0" dir="ltr">
          <SlideDirectionPad
            dir="ltr"
            containerClassName="flex items-center gap-1.5 sm:gap-2"
            onDirectionChange={(dir) => {
              touchDirRef.current = dir;
              syncHorizontalInput();
            }}
            leftAriaLabel={isAr ? 'يسار' : 'Move Left'}
            rightAriaLabel={isAr ? 'يمين' : 'Move Right'}
            activeClassName="is-slide-active-teal"
            leftButtonClassName="w-12 h-12 sm:w-14 rounded-2xl bg-white/15 active:bg-[#5eead4] active:text-[#042f2e] border border-white/20 flex items-center justify-center cursor-pointer transition-transform"
            rightButtonClassName="w-12 h-12 sm:w-14 rounded-2xl bg-white/15 active:bg-[#5eead4] active:text-[#042f2e] border border-white/20 flex items-center justify-center cursor-pointer transition-transform"
            leftContent={<Icon name="arrow_back" size={20} />}
            rightContent={<Icon name="arrow_forward" size={20} />}
          />
          {levelIdx === 0 && !isOW && (
            <p className="text-xs text-white/65" dir={isAr ? 'rtl' : 'ltr'}>
              {isAr ? 'A/D حركة · Space قفز مزدوج · S/أسفل بالهواء للضربة الصادمة!' : 'A/D move · Space double-jump · S/Down midair Ground-Slam!'}
            </p>
          )}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button onClick={() => (isOW ? startOpenWorld(false) : resetLevel(levelIdx))} className="flex w-11 h-12 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 items-center justify-center cursor-pointer">
              <Icon name="restart_alt" size={19} />
            </button>
            <button onContextMenu={(e) => e.preventDefault()} onPointerDown={() => { inputRef.current.slamQueued = true; }} style={{ WebkitTouchCallout: 'none' }} className="px-4 h-12 rounded-2xl bg-[#fde047]/25 border border-[#fde047]/60 text-[#fef08a] font-extrabold text-sm flex items-center gap-1 cursor-pointer touch-none select-none">
              <Icon name="arrow_downward" size={16} /><span>{isAr ? 'ضربة' : 'Slam'}</span>
            </button>
            <button onContextMenu={(e) => e.preventDefault()} onPointerDown={() => { inputRef.current.jumpQueued = true; }} style={{ WebkitTouchCallout: 'none' }} className="px-4 h-12 rounded-2xl bg-[#5eead4]/25 border border-[#5eead4]/60 text-[#99f6e4] font-extrabold text-sm flex items-center gap-1 cursor-pointer touch-none select-none">
              <Icon name="arrow_upward" size={16} /><span>{isAr ? 'قفز' : 'Jump'}</span>
            </button>
          </div>
        </div>
      </main>

      {(mode === 'won' || mode === 'lost') && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#0e3f38] to-[#061e1c] border-2 border-[#5eead4]/60 p-6 text-center shadow-2xl">
            <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-xl mb-3 ${mode === 'won' ? 'bg-[#fde047] text-[#1c1404] animate-bounce' : 'bg-rose-500/25 text-rose-300 border border-rose-400/50'}`}>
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
                  <Icon name="auto_awesome" size={16} /><span>+{lvl.xp} XP</span>
                </div>
              </>
            )}
            <div className="flex items-center justify-center gap-3 mt-4">
              <button onClick={() => resetLevel(levelIdx)} className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm cursor-pointer">{isAr ? 'إعادة' : 'Replay'}</button>
              {mode === 'won' && levelIdx < BOUNCER_LEVELS.length - 1 && (
                <button onClick={() => resetLevel(levelIdx + 1)} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#5eead4] to-[#fde047] text-[#042f2e] font-extrabold text-sm shadow-lg cursor-pointer">{isAr ? 'المرحلة التالية' : 'Next Stage'}</button>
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
              <button onClick={() => setMode(isOW ? 'openworld' : 'playing')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"><Icon name="close" size={18} /></button>
            </div>
            {progress.openWorldUnlocked && (
              <button onClick={() => { playSound('click'); startOpenWorld(false); }} className="w-full mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-[#0f766e] to-[#b45309] border border-[#fde047]/60 text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer">
                <Icon name="explore" size={20} />
                <span>{isAr ? 'دخول وضع العالم المفتوح (3 واحات متصلة)' : 'Enter Open World Mode (3 Connected Oases)'}</span>
              </button>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {BOUNCER_LEVELS.map((l, idx) => {
                const st = progress.stars[l.id] || 0;
                return (
                  <button
                    key={l.id}
                    onClick={() => { playSound('click'); resetLevel(idx); }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all hover:scale-105 ${
                      !isOW && idx === levelIdx ? 'bg-[#5eead4]/25 border-[#5eead4] text-[#5eead4]' : st > 0 ? 'bg-[#fde047]/15 border-[#fde047]/40' : 'bg-white/5 border-white/15'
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
