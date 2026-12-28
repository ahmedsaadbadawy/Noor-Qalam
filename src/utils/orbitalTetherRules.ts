import type { ChapterVisualTheme } from './geometricArt';

export type CargoKind = 'light' | 'heavy' | 'satellite';

export interface CargoNode {
  id: number;
  kind: CargoKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  signalTimer: number | null;
  maxSignal: number | null;
  delivered: boolean;
  flungTimer: number;
}

export interface AsteroidNode {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  smashable: boolean;
  broken: boolean;
  rot: number;
  rotSpeed: number;
}

export interface OrbitalBossDef {
  nameAr: string;
  nameEn: string;
  x: number;
  y: number;
  radius: number;
  hp: number;
  moveAmpY: number;
  moveSpeed: number;
}

export interface OrbitalStageDef {
  id: number;
  chapter: number; // 1..4
  isBoss?: boolean;
  boss?: OrbitalBossDef;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  shipSpawn: { x: number; y: number };
  station: { x: number; y: number; radius: number };
  bonusGate?: { x: number; y: number; radius: number };
  cargos: Array<{ kind: CargoKind; x: number; y: number; signalSec?: number }>;
  asteroids: Array<{ x: number; y: number; radius: number; vx?: number; vy?: number; smashable?: boolean }>;
}

export interface OrbitalOpenWorldLandmark {
  id: number;
  nameAr: string;
  nameEn: string;
  x: number;
  y: number;
  radius: number;
  quota: number;
}

export const ORBITAL_WORLD_W = 3200;
export const ORBITAL_WORLD_H = 1800;
export const TETHER_REST_LENGTH = 92;
export const TETHER_MAX_LENGTH = 152;
export const TETHER_BREAK_TENSION = 1.0;

export const ORBITAL_CHAPTER_TITLES = [
  { chapter: 1, ar: 'مدار الفجر القمري', en: 'Lunar Dawn Orbit' },
  { chapter: 2, ar: 'حزام الكويكبات العنبري', en: 'Amber Belt' },
  { chapter: 3, ar: 'سُدُم المغنطار الزمردي', en: 'Emerald Magnetar' },
  { chapter: 4, ar: 'قلعة الكسوف الكبرى', en: 'Eclipse Citadel' },
];

export const ORBITAL_CHAPTER_THEMES: ChapterVisualTheme[] = [
  {
    chapter: 1,
    nameAr: 'مدار الفجر القمري',
    nameEn: 'Lunar Dawn Orbit',
    bgTop: '#0b1636',
    bgMid: '#070f28',
    bgBottom: '#030716',
    nebulaColor: 'rgba(56, 189, 248, 0.16)',
    latticeStroke: 'rgba(125, 211, 252, 0.08)',
    accent: '#38bdf8',
    accentSoft: '#7dd3fc',
    brass: '#fbbf24',
    danger: '#fb7185',
  },
  {
    chapter: 2,
    nameAr: 'حزام الكويكبات العنبري',
    nameEn: 'Amber Belt',
    bgTop: '#24182b',
    bgMid: '#181022',
    bgBottom: '#0c0814',
    nebulaColor: 'rgba(251, 191, 36, 0.16)',
    latticeStroke: 'rgba(253, 224, 71, 0.08)',
    accent: '#f59e0b',
    accentSoft: '#fde68a',
    brass: '#f59e0b',
    danger: '#f97316',
  },
  {
    chapter: 3,
    nameAr: 'سُدُم المغنطار الزمردي',
    nameEn: 'Emerald Magnetar',
    bgTop: '#08272b',
    bgMid: '#061a20',
    bgBottom: '#030d12',
    nebulaColor: 'rgba(45, 212, 191, 0.16)',
    latticeStroke: 'rgba(94, 234, 212, 0.08)',
    accent: '#2dd4bf',
    accentSoft: '#99f6e4',
    brass: '#fcd34d',
    danger: '#f43f5e',
  },
  {
    chapter: 4,
    nameAr: 'قلعة الكسوف الكبرى',
    nameEn: 'Eclipse Citadel',
    bgTop: '#2a0f22',
    bgMid: '#190918',
    bgBottom: '#09040d',
    nebulaColor: 'rgba(244, 63, 94, 0.18)',
    latticeStroke: 'rgba(251, 113, 133, 0.09)',
    accent: '#fb7185',
    accentSoft: '#fecdd3',
    brass: '#fbbf24',
    danger: '#ef4444',
  },
];

export const ORBITAL_OPEN_WORLD_LANDMARKS: OrbitalOpenWorldLandmark[] = [
  { id: 1, nameAr: 'بوابة الهلال الشرقية', nameEn: 'Eastern Crescent Gate', x: 640, y: 420, radius: 74, quota: 2 },
  { id: 2, nameAr: 'مرصد زُحل الشمالي', nameEn: 'North Saturn Relay', x: 1620, y: 340, radius: 76, quota: 2 },
  { id: 3, nameAr: 'محطة السديم البعيد', nameEn: 'Far Nebula Dock', x: 2620, y: 470, radius: 76, quota: 2 },
  { id: 4, nameAr: 'حوض الكهرمان المداري', nameEn: 'Amber Orbit Basin', x: 2560, y: 1320, radius: 76, quota: 2 },
  { id: 5, nameAr: 'منارة القطب السماوي', nameEn: 'Celestial Pole Beacon', x: 1600, y: 1450, radius: 78, quota: 2 },
  { id: 6, nameAr: 'مرفأ الشفق الغربي', nameEn: 'West Twilight Haven', x: 610, y: 1290, radius: 74, quota: 2 },
];

export const ORBITAL_STAGES: OrbitalStageDef[] = [
  // ── Chapter 1: Lunar Dawn Orbit (1–5) ──
  {
    id: 1, chapter: 1,
    titleAr: 'المدار الهادئ', titleEn: 'Calm Lunar Orbit',
    subAr: 'صوّب بالخطاف، اسحب الصندوق، وأوصله إلى بوابة المحطة',
    subEn: 'Grapple the drifting crate and tow it safely to the orbital station',
    shipSpawn: { x: 180, y: 270 },
    station: { x: 790, y: 270, radius: 52 },
    cargos: [{ kind: 'light', x: 430, y: 270 }],
    asteroids: [],
  },
  {
    id: 2, chapter: 1,
    titleAr: 'حقل الحصى المداري', titleEn: 'Orbital Pebble Field',
    subAr: 'تجنّب الكويكبات أو اربط الصندوقين معاً في سلسلة مضاعفة!',
    subEn: 'Weave past 3 asteroids or chain both crates together for combo points!',
    shipSpawn: { x: 150, y: 270 },
    station: { x: 820, y: 270, radius: 50 },
    cargos: [{ kind: 'light', x: 350, y: 170 }, { kind: 'light', x: 520, y: 375 }],
    asteroids: [
      { x: 410, y: 270, radius: 34, smashable: true },
      { x: 615, y: 185, radius: 36, smashable: true },
      { x: 645, y: 360, radius: 32, smashable: false },
    ],
  },
  {
    id: 3, chapter: 1,
    titleAr: 'القمر المكهرب والرمي البعيد', titleEn: 'Satellite Rescue & Slingshot',
    subAr: 'أنقذ القمر قبل انقطاع إشارته! اقذفه عبر البوابة البعيدة لمضاعف ×2',
    subEn: 'Rescue the timed satellite! Fling cargo into the far bonus gate for ×2',
    shipSpawn: { x: 140, y: 420 },
    station: { x: 790, y: 150, radius: 46 },
    bonusGate: { x: 830, y: 400, radius: 48 },
    cargos: [{ kind: 'satellite', x: 340, y: 220, signalSec: 46 }, { kind: 'heavy', x: 510, y: 360 }],
    asteroids: [
      { x: 455, y: 165, radius: 30, vx: 0, vy: 58, smashable: true },
      { x: 600, y: 275, radius: 34, smashable: true },
      { x: 265, y: 330, radius: 26, smashable: false },
    ],
  },
  {
    id: 4, chapter: 1,
    titleAr: 'قافلة الوقود الثقيل', titleEn: 'Heavy Fuel Train',
    subAr: 'الحمولات الثقيلة تبطئ المركبة — استغل عزم الدوران لرميها!',
    subEn: 'Heavy fuel tanks weigh down your craft — swing momentum into throws!',
    shipSpawn: { x: 150, y: 160 },
    station: { x: 825, y: 380, radius: 46 },
    bonusGate: { x: 820, y: 135, radius: 44 },
    cargos: [{ kind: 'heavy', x: 330, y: 330 }, { kind: 'light', x: 520, y: 180 }, { kind: 'satellite', x: 630, y: 340, signalSec: 50 }],
    asteroids: [
      { x: 420, y: 245, radius: 32, vx: 42, vy: 0, smashable: true },
      { x: 605, y: 255, radius: 28, vx: 0, vy: -64, smashable: true },
      { x: 270, y: 430, radius: 36, smashable: false },
    ],
  },
  {
    id: 5, chapter: 1, isBoss: true,
    boss: { nameAr: 'زعيم: نواة الجاذبية القمرية', nameEn: 'Boss: Lunar Gravity Core', x: 620, y: 270, radius: 44, hp: 3, moveAmpY: 110, moveSpeed: 0.9 },
    titleAr: 'نواة الجاذبية القمرية', titleEn: 'Boss: Lunar Gravity Core',
    subAr: 'اقذف الصناديق على نواة الزعيم (3 ضربات) ثم وصّل الشحنة للبوابة!',
    subEn: 'Slingshot crates into the Gravity Core (3 hits) and deliver cargo to win!',
    shipSpawn: { x: 135, y: 270 },
    station: { x: 845, y: 270, radius: 48 },
    bonusGate: { x: 810, y: 110, radius: 42 },
    cargos: [
      { kind: 'heavy', x: 300, y: 180 },
      { kind: 'light', x: 330, y: 370 },
      { kind: 'light', x: 460, y: 270 },
    ],
    asteroids: [
      { x: 465, y: 120, radius: 26, vx: 0, vy: 55, smashable: true },
      { x: 465, y: 420, radius: 26, vx: 0, vy: -55, smashable: true },
    ],
  },

  // ── Chapter 2: Amber Belt (6–10) ──
  {
    id: 6, chapter: 2,
    titleAr: 'بوابة الكهرمان', titleEn: 'Amber Driftway',
    subAr: 'أول ممرّات حزام الكهرمان — احذر الكويكبات السريعة!',
    subEn: 'Enter the Amber Belt — dodge cross-drifting rock clusters!',
    shipSpawn: { x: 140, y: 270 },
    station: { x: 830, y: 270, radius: 46 },
    bonusGate: { x: 760, y: 110, radius: 42 },
    cargos: [{ kind: 'light', x: 310, y: 155 }, { kind: 'heavy', x: 430, y: 375 }, { kind: 'light', x: 590, y: 260 }],
    asteroids: [
      { x: 380, y: 270, radius: 30, vx: 0, vy: 70, smashable: true },
      { x: 560, y: 155, radius: 28, vx: 38, vy: 0, smashable: true },
      { x: 675, y: 365, radius: 34, smashable: false },
    ],
  },
  {
    id: 7, chapter: 2,
    titleAr: 'أقمار المدار المزدوج', titleEn: 'Twin Timed Beacons',
    subAr: 'قمران صناعيان بإشارة تتلاشى — اربطهما في رحلة واحدة!',
    subEn: 'Two fading satellites — lasso both into one chain haul!',
    shipSpawn: { x: 140, y: 140 },
    station: { x: 825, y: 405, radius: 46 },
    bonusGate: { x: 830, y: 120, radius: 42 },
    cargos: [
      { kind: 'satellite', x: 340, y: 205, signalSec: 48 },
      { kind: 'satellite', x: 565, y: 340, signalSec: 52 },
      { kind: 'light', x: 420, y: 410 },
    ],
    asteroids: [
      { x: 450, y: 170, radius: 28, vx: 44, vy: 0, smashable: true },
      { x: 360, y: 325, radius: 30, smashable: false },
      { x: 660, y: 255, radius: 32, vx: 0, vy: 72, smashable: true },
      { x: 700, y: 420, radius: 24, smashable: true },
    ],
  },
  {
    id: 8, chapter: 2,
    titleAr: 'معبر الشحنات الثقيلة', titleEn: 'Foundry Corridor',
    subAr: 'حمولتان ثقيلتان تحتاجان لقوة الدفع المقلاعي!',
    subEn: 'Dual heavy freighters demand wide pendulum slingshot arcs!',
    shipSpawn: { x: 140, y: 270 },
    station: { x: 835, y: 270, radius: 45 },
    bonusGate: { x: 740, y: 430, radius: 42 },
    cargos: [{ kind: 'heavy', x: 320, y: 170 }, { kind: 'heavy', x: 470, y: 375 }, { kind: 'light', x: 625, y: 175 }],
    asteroids: [
      { x: 380, y: 270, radius: 36, smashable: false },
      { x: 550, y: 250, radius: 28, vx: 0, vy: -78, smashable: true },
      { x: 690, y: 195, radius: 26, smashable: true },
      { x: 680, y: 345, radius: 26, vx: -45, vy: 0, smashable: true },
    ],
  },
  {
    id: 9, chapter: 2,
    titleAr: 'عاصفة النيازك الذهبية', titleEn: 'Golden Meteor Squall',
    subAr: 'ارمِ الصناديق لتحطيم الكويكبات البرتقالية وفتح الطريق!',
    subEn: 'Fling crates to shatter orange rocks and clear the corridor!',
    shipSpawn: { x: 135, y: 405 },
    station: { x: 830, y: 145, radius: 44 },
    bonusGate: { x: 835, y: 410, radius: 42 },
    cargos: [
      { kind: 'light', x: 275, y: 275 },
      { kind: 'satellite', x: 445, y: 150, signalSec: 46 },
      { kind: 'heavy', x: 555, y: 360 },
      { kind: 'light', x: 675, y: 255 },
    ],
    asteroids: [
      { x: 345, y: 185, radius: 28, vx: 0, vy: 82, smashable: true },
      { x: 495, y: 265, radius: 32, vx: -52, vy: 0, smashable: true },
      { x: 650, y: 150, radius: 30, smashable: false },
      { x: 700, y: 350, radius: 28, vx: 0, vy: -75, smashable: true },
    ],
  },
  {
    id: 10, chapter: 2, isBoss: true,
    boss: { nameAr: 'زعيم: حلقتا النابض العنبري', nameEn: 'Boss: Twin Pulsar Core', x: 615, y: 270, radius: 46, hp: 4, moveAmpY: 135, moveSpeed: 1.15 },
    titleAr: 'حلقتا النابض العنبري', titleEn: 'Boss: Twin Pulsar Core',
    subAr: 'حطّم درع النابض بـ 4 قذفات دقيقة بينما تتجنب الصخور العابرة!',
    subEn: 'Break the Twin Pulsar Core with 4 slingshot strikes amid rock lanes!',
    shipSpawn: { x: 130, y: 270 },
    station: { x: 850, y: 270, radius: 46 },
    bonusGate: { x: 785, y: 425, radius: 40 },
    cargos: [
      { kind: 'heavy', x: 295, y: 150 },
      { kind: 'satellite', x: 320, y: 385, signalSec: 65 },
      { kind: 'light', x: 455, y: 200 },
      { kind: 'light', x: 460, y: 345 },
    ],
    asteroids: [
      { x: 420, y: 270, radius: 28, vx: 0, vy: 90, smashable: true },
      { x: 540, y: 120, radius: 26, vx: 60, vy: 0, smashable: true },
      { x: 540, y: 425, radius: 26, vx: -60, vy: 0, smashable: true },
    ],
  },

  // ── Chapter 3: Emerald Magnetar (11–15) ──
  {
    id: 11, chapter: 3,
    titleAr: 'ساحة المغنطار', titleEn: 'Magnetar Approach',
    subAr: 'ممر ضيّق بين الكويكبات الصلبة — اضبط زاوية الخطاف بدقة!',
    subEn: 'Narrow lanes between solid rocks — thread every grapple shot cleanly!',
    shipSpawn: { x: 135, y: 270 },
    station: { x: 835, y: 150, radius: 44 },
    bonusGate: { x: 830, y: 410, radius: 42 },
    cargos: [
      { kind: 'satellite', x: 300, y: 165, signalSec: 48 },
      { kind: 'heavy', x: 430, y: 390 },
      { kind: 'light', x: 595, y: 265 },
    ],
    asteroids: [
      { x: 365, y: 265, radius: 34, smashable: false },
      { x: 515, y: 165, radius: 30, vx: 0, vy: 82, smashable: true },
      { x: 670, y: 185, radius: 32, smashable: false },
      { x: 660, y: 365, radius: 28, vx: -58, vy: 0, smashable: true },
    ],
  },
  {
    id: 12, chapter: 3,
    titleAr: 'ثلاثية الأقمار المفقودة', titleEn: 'Lost Triad Satellites',
    subAr: 'ثلاثة أقمار موقوتة! رتّب مسارك قبل نفاد إشارتها.',
    subEn: 'Three timed satellites! Plan your sweeping tow route with speed.',
    shipSpawn: { x: 130, y: 270 },
    station: { x: 840, y: 270, radius: 45 },
    bonusGate: { x: 750, y: 105, radius: 40 },
    cargos: [
      { kind: 'satellite', x: 320, y: 150, signalSec: 52 },
      { kind: 'satellite', x: 495, y: 400, signalSec: 56 },
      { kind: 'satellite', x: 650, y: 165, signalSec: 60 },
    ],
    asteroids: [
      { x: 395, y: 270, radius: 30, vx: 0, vy: 85, smashable: true },
      { x: 545, y: 260, radius: 34, smashable: false },
      { x: 705, y: 320, radius: 26, vx: -50, vy: 0, smashable: true },
    ],
  },
  {
    id: 13, chapter: 3,
    titleAr: 'مضيق الصخور المتراقصة', titleEn: 'DancingBoulder Strait',
    subAr: 'صخور متحركة في كل اتجاه — انتبه لتوتر الحبل الأحمر!',
    subEn: 'Weaving rocks across the strait — watch red high-tension arcs!',
    shipSpawn: { x: 135, y: 145 },
    station: { x: 835, y: 405, radius: 44 },
    bonusGate: { x: 825, y: 135, radius: 40 },
    cargos: [
      { kind: 'heavy', x: 290, y: 310 },
      { kind: 'light', x: 445, y: 145 },
      { kind: 'heavy', x: 580, y: 385 },
      { kind: 'light', x: 690, y: 245 },
    ],
    asteroids: [
      { x: 350, y: 175, radius: 26, vx: 0, vy: 95, smashable: true },
      { x: 475, y: 290, radius: 28, vx: 65, vy: 0, smashable: true },
      { x: 615, y: 185, radius: 30, vx: 0, vy: -88, smashable: true },
      { x: 270, y: 430, radius: 32, smashable: false },
      { x: 735, y: 335, radius: 26, smashable: false },
    ],
  },
  {
    id: 14, chapter: 3,
    titleAr: 'سلسلة الإمداد الزمردية', titleEn: 'Emerald Relay Chain',
    subAr: '4 شحنات متباعدة — اضرب الكويكبات الصالحة للتحطيم بحمولتك!',
    subEn: 'Four spread pods — weaponize heavy pods against orange rock barriers!',
    shipSpawn: { x: 130, y: 270 },
    station: { x: 840, y: 270, radius: 44 },
    bonusGate: { x: 790, y: 435, radius: 40 },
    cargos: [
      { kind: 'light', x: 270, y: 145 },
      { kind: 'heavy', x: 390, y: 395 },
      { kind: 'satellite', x: 550, y: 150, signalSec: 52 },
      { kind: 'heavy', x: 685, y: 380 },
    ],
    asteroids: [
      { x: 335, y: 270, radius: 30, vx: 0, vy: -85, smashable: true },
      { x: 480, y: 265, radius: 32, smashable: false },
      { x: 615, y: 265, radius: 28, vx: 0, vy: 92, smashable: true },
      { x: 735, y: 185, radius: 28, vx: -55, vy: 0, smashable: true },
    ],
  },
  {
    id: 15, chapter: 3, isBoss: true,
    boss: { nameAr: 'زعيم: المدمرة المغناطيسية', nameEn: 'Boss: Magnetar Dreadnought', x: 635, y: 270, radius: 50, hp: 5, moveAmpY: 148, moveSpeed: 1.35 },
    titleAr: 'المدمرة المغناطيسية', titleEn: 'Boss: Magnetar Dreadnought',
    subAr: 'واجه المدمرة بـ 5 ضربات مقلاعية مركّزة قبل أن تلتف حولها الصخور!',
    subEn: 'Strike the Magnetar Dreadnought 5 times with slingshot cargo!',
    shipSpawn: { x: 125, y: 270 },
    station: { x: 855, y: 270, radius: 46 },
    bonusGate: { x: 795, y: 105, radius: 40 },
    cargos: [
      { kind: 'heavy', x: 265, y: 145 },
      { kind: 'light', x: 265, y: 395 },
      { kind: 'satellite', x: 410, y: 175, signalSec: 72 },
      { kind: 'heavy', x: 425, y: 375 },
    ],
    asteroids: [
      { x: 370, y: 270, radius: 28, vx: 0, vy: 95, smashable: true },
      { x: 525, y: 130, radius: 26, vx: 70, vy: 0, smashable: true },
      { x: 525, y: 415, radius: 26, vx: -70, vy: 0, smashable: true },
      { x: 745, y: 270, radius: 24, smashable: false },
    ],
  },

  // ── Chapter 4: Eclipse Citadel (16–20) ──
  {
    id: 16, chapter: 4,
    titleAr: 'تخوم الكسوف', titleEn: 'Eclipse Outskirts',
    subAr: 'بداية الفصل الأخير — سرعة عالية وشحنات ثقيلة وموقوتة!',
    subEn: 'Final chapter threshold — faster rocks and mixed high-mass hauls!',
    shipSpawn: { x: 130, y: 270 },
    station: { x: 840, y: 145, radius: 42 },
    bonusGate: { x: 840, y: 415, radius: 42 },
    cargos: [
      { kind: 'light', x: 275, y: 395 },
      { kind: 'satellite', x: 400, y: 155, signalSec: 48 },
      { kind: 'heavy', x: 540, y: 350 },
      { kind: 'light', x: 695, y: 260 },
    ],
    asteroids: [
      { x: 325, y: 255, radius: 28, vx: 62, vy: 0, smashable: true },
      { x: 475, y: 265, radius: 34, smashable: false },
      { x: 625, y: 175, radius: 28, vx: 0, vy: 98, smashable: true },
      { x: 655, y: 385, radius: 26, vx: -72, vy: 0, smashable: true },
      { x: 755, y: 255, radius: 24, smashable: false },
    ],
  },
  {
    id: 17, chapter: 4,
    titleAr: 'جسر القوافل القرمزي', titleEn: 'Crimson Convoy Bridge',
    subAr: 'خمس شحنات متداخلة — استثمر بوابة ×2 لرقم قياسي ضخم!',
    subEn: 'Five interlocking payloads — thread long throws into the ×2 bonus gate!',
    shipSpawn: { x: 125, y: 270 },
    station: { x: 845, y: 270, radius: 42 },
    bonusGate: { x: 765, y: 100, radius: 40 },
    cargos: [
      { kind: 'light', x: 250, y: 140 },
      { kind: 'light', x: 260, y: 405 },
      { kind: 'heavy', x: 420, y: 270 },
      { kind: 'satellite', x: 580, y: 155, signalSec: 54 },
      { kind: 'heavy', x: 630, y: 405 },
    ],
    asteroids: [
      { x: 340, y: 185, radius: 26, vx: 0, vy: 98, smashable: true },
      { x: 350, y: 355, radius: 26, vx: 0, vy: -95, smashable: true },
      { x: 515, y: 265, radius: 32, smashable: false },
      { x: 695, y: 255, radius: 28, vx: 0, vy: 102, smashable: true },
    ],
  },
  {
    id: 18, chapter: 4,
    titleAr: 'خندق النيازك الصامت', titleEn: 'Silent Trench Gauntlet',
    subAr: 'دفاع مضاعف وحركة صخور متعاكسة — دقّة القبطان في ذروتها!',
    subEn: 'Counter-sweeping meteor lanes test every degree of your tether control!',
    shipSpawn: { x: 125, y: 135 },
    station: { x: 845, y: 410, radius: 42 },
    bonusGate: { x: 840, y: 125, radius: 38 },
    cargos: [
      { kind: 'satellite', x: 275, y: 280, signalSec: 50 },
      { kind: 'heavy', x: 425, y: 150 },
      { kind: 'satellite', x: 550, y: 390, signalSec: 56 },
      { kind: 'heavy', x: 695, y: 205 },
    ],
    asteroids: [
      { x: 355, y: 170, radius: 28, vx: 0, vy: 108, smashable: true },
      { x: 485, y: 270, radius: 30, vx: -75, vy: 0, smashable: true },
      { x: 615, y: 175, radius: 32, smashable: false },
      { x: 635, y: 345, radius: 26, vx: 0, vy: -102, smashable: true },
      { x: 305, y: 425, radius: 32, smashable: false },
    ],
  },
  {
    id: 19, chapter: 4,
    titleAr: 'حرس القلعة الأخير', titleEn: 'Citadel Vanguard',
    subAr: 'الاختبار ما قبل الأخير — حافظ على الدرع وأفرغ المدار!',
    subEn: 'Penultimate trial — guard your hull and clear all five payloads!',
    shipSpawn: { x: 125, y: 405 },
    station: { x: 845, y: 135, radius: 42 },
    bonusGate: { x: 840, y: 410, radius: 40 },
    cargos: [
      { kind: 'light', x: 255, y: 145 },
      { kind: 'heavy', x: 345, y: 330 },
      { kind: 'satellite', x: 500, y: 150, signalSec: 52 },
      { kind: 'satellite', x: 625, y: 385, signalSec: 58 },
      { kind: 'light', x: 705, y: 245 },
    ],
    asteroids: [
      { x: 305, y: 240, radius: 28, vx: 78, vy: 0, smashable: true },
      { x: 445, y: 275, radius: 30, vx: 0, vy: 108, smashable: true },
      { x: 575, y: 255, radius: 34, smashable: false },
      { x: 725, y: 165, radius: 26, vx: -72, vy: 0, smashable: true },
      { x: 735, y: 345, radius: 26, smashable: true },
    ],
  },
  {
    id: 20, chapter: 4, isBoss: true,
    boss: { nameAr: 'زعيم أخير: قلعة الكسوف العظمى', nameEn: 'Final Boss: Eclipse Leviathan', x: 640, y: 270, radius: 54, hp: 6, moveAmpY: 152, moveSpeed: 1.5 },
    titleAr: 'قلعة الكسوف العظمى', titleEn: 'Final Boss: Eclipse Leviathan',
    subAr: 'انتصر على الزعيم الأخير بـ 6 قذفات لفتح العالم المفتوح الكامل!',
    subEn: 'Defeat the Eclipse Leviathan with 6 slingshot strikes to unlock Open World!',
    shipSpawn: { x: 120, y: 270 },
    station: { x: 855, y: 270, radius: 46 },
    bonusGate: { x: 780, y: 95, radius: 40 },
    cargos: [
      { kind: 'heavy', x: 245, y: 135 },
      { kind: 'heavy', x: 245, y: 405 },
      { kind: 'satellite', x: 385, y: 165, signalSec: 80 },
      { kind: 'satellite', x: 385, y: 380, signalSec: 80 },
      { kind: 'light', x: 495, y: 270 },
    ],
    asteroids: [
      { x: 340, y: 270, radius: 26, vx: 0, vy: 112, smashable: true },
      { x: 505, y: 120, radius: 26, vx: 82, vy: 0, smashable: true },
      { x: 505, y: 425, radius: 26, vx: -82, vy: 0, smashable: true },
      { x: 750, y: 195, radius: 24, smashable: false },
      { x: 750, y: 350, radius: 24, smashable: false },
    ],
  },
];

export function createCargoNode(
  id: number,
  kind: CargoKind,
  x: number,
  y: number,
  signalSec?: number,
): CargoNode {
  const mass = kind === 'heavy' ? 2.4 : kind === 'satellite' ? 1.7 : 1.0;
  const radius = kind === 'heavy' ? 21 : kind === 'satellite' ? 18 : 16;
  const sig = kind === 'satellite' ? (signalSec ?? 44) : null;
  return {
    id,
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    radius,
    mass,
    signalTimer: sig,
    maxSignal: sig,
    delivered: false,
    flungTimer: 0,
  };
}

export function computeRopeTension(distance: number): number {
  if (distance <= TETHER_REST_LENGTH) return 0;
  return Math.max(0, (distance - TETHER_REST_LENGTH) / (TETHER_MAX_LENGTH - TETHER_REST_LENGTH));
}

export function computeTowedThrustMultiplier(towedCargos: readonly CargoNode[]): number {
  const totalMass = towedCargos.reduce((acc, c) => acc + c.mass, 0);
  return Math.max(0.45, 1 / (1 + totalMass * 0.14));
}

export function stepPendulumTetherLink(
  anchor: { x: number; y: number; vx: number; vy: number },
  cargo: CargoNode,
  dt: number,
  worldW = 960,
  worldH = 540,
): { snapped: boolean; tension: number } {
  const damp = Math.pow(0.985, dt * 60);
  cargo.vx *= damp;
  cargo.vy *= damp;

  const dx = cargo.x - anchor.x;
  const dy = cargo.y - anchor.y;
  const dist = Math.hypot(dx, dy) || 0.001;
  const tension = computeRopeTension(dist);

  if (tension >= TETHER_BREAK_TENSION) {
    return { snapped: true, tension };
  }

  if (dist > TETHER_REST_LENGTH) {
    const nx = dx / dist;
    const ny = dy / dist;
    const stretch = dist - TETHER_REST_LENGTH;
    const pullAccel = (stretch * 14.5) / cargo.mass;
    cargo.vx -= nx * pullAccel * dt * 60 * 0.14;
    cargo.vy -= ny * pullAccel * dt * 60 * 0.14;
  }

  cargo.x = Math.max(cargo.radius + 8, Math.min(worldW - cargo.radius - 8, cargo.x + cargo.vx * dt));
  cargo.y = Math.max(cargo.radius + 8, Math.min(worldH - cargo.radius - 8, cargo.y + cargo.vy * dt));

  return { snapped: false, tension };
}

export function computeSlingshotImpulse(
  ship: { x: number; y: number; vx: number; vy: number },
  cargo: CargoNode,
  aimAngleRad: number,
  launchSpeed = 430,
): { vx: number; vy: number } {
  const tangX = Math.cos(aimAngleRad);
  const tangY = Math.sin(aimAngleRad);
  const speedScale = cargo.kind === 'heavy' ? 0.85 : cargo.kind === 'light' ? 1.15 : 1.0;
  return {
    vx: ship.vx * 0.65 + tangX * launchSpeed * speedScale,
    vy: ship.vy * 0.65 + tangY * launchSpeed * speedScale,
  };
}

export function scoreCargoDelivery(
  kind: CargoKind,
  chainCount: number,
  wasFlungLongShot: boolean,
  usedBonusGate: boolean,
): number {
  const base = kind === 'satellite' ? 250 : kind === 'heavy' ? 140 : 100;
  const chainMult = 1 + Math.max(0, chainCount - 1) * 0.5;
  const throwMult = usedBonusGate ? 2.0 : wasFlungLongShot ? 1.5 : 1.0;
  return Math.round(base * chainMult * throwMult);
}
