import type { ChapterVisualTheme } from './geometricArt';

export interface SunShaft {
  id: number;
  x: number;
  baseX: number;
  driftAmp: number;
  driftSpeed: number;
  width: number;
  angleRad: number;
  occluded: boolean;
}

export interface ValleyLantern {
  id: number;
  x: number;
  y: number;
  radius: number;
  kind: 'standard' | 'relay';
  lit: boolean;
  charge: number;
  relayTargets?: number[];
}

export interface FogOrb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  melted: boolean;
  isBoss?: boolean;
  bossNameAr?: string;
  bossNameEn?: string;
  hitFlash?: number;
}

export interface OccludingCloud {
  id: number;
  x: number;
  y: number;
  vx: number;
  width: number;
}

export interface SunshieldBossDef {
  nameAr: string;
  nameEn: string;
  x: number;
  y: number;
  vy: number;
  radius: number;
  maxHp: number;
}

export interface SunshieldStageDef {
  id: number;
  chapter: number; // 1..4
  isBoss?: boolean;
  boss?: SunshieldBossDef;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  timeLimit: number;
  spawn: { x: number; y: number };
  shafts: Array<{ x: number; driftAmp?: number; driftSpeed?: number; width: number; angleDeg?: number }>;
  lanterns: Array<{ id: number; x: number; y: number; kind?: 'standard' | 'relay'; relayTargets?: number[] }>;
  fogOrbs: Array<{ x: number; y: number; vx?: number; vy?: number; radius?: number; maxHp?: number }>;
  clouds: Array<{ x: number; y: number; vx: number; width: number }>;
}

export interface SunshieldOpenWorldLandmark {
  id: number;
  nameAr: string;
  nameEn: string;
  x: number;
  y: number;
  radius: number;
}

export const SUNSHIELD_WORLD_W = 3200;
export const SUNSHIELD_WORLD_H = 1800;

export const SUNSHIELD_CHAPTER_TITLES = [
  { chapter: 1, ar: 'ضباب الفجر الأول', en: 'Morning Mist' },
  { chapter: 2, ar: 'قمم المرجان والحجر', en: 'Terracotta Ridge' },
  { chapter: 3, ar: 'قبة الياقوت العالية', en: 'Sapphire Canopy' },
  { chapter: 4, ar: 'ذروة الانقلاب الشمسي', en: 'Solstice Zenith' },
];

export const SUNSHIELD_CHAPTER_THEMES: ChapterVisualTheme[] = [
  {
    chapter: 1,
    nameAr: 'ضباب الفجر الأول',
    nameEn: 'Morning Mist',
    bgTop: '#103238',
    bgMid: '#0b2528',
    bgBottom: '#061618',
    nebulaColor: 'rgba(254, 240, 138, 0.14)',
    latticeStroke: 'rgba(153, 246, 228, 0.08)',
    accent: '#fbbf24',
    accentSoft: '#fef08a',
    brass: '#d97706',
    danger: '#94a3b8',
  },
  {
    chapter: 2,
    nameAr: 'قمم المرجان والحجر',
    nameEn: 'Terracotta Ridge',
    bgTop: '#2c1f24',
    bgMid: '#1f171c',
    bgBottom: '#0f0c11',
    nebulaColor: 'rgba(251, 146, 60, 0.16)',
    latticeStroke: 'rgba(253, 186, 116, 0.08)',
    accent: '#f59e0b',
    accentSoft: '#fed7aa',
    brass: '#f59e0b',
    danger: '#cbd5e1',
  },
  {
    chapter: 3,
    nameAr: 'قبة الياقوت العالية',
    nameEn: 'Sapphire Canopy',
    bgTop: '#0d223f',
    bgMid: '#091930',
    bgBottom: '#050c1b',
    nebulaColor: 'rgba(56, 189, 248, 0.16)',
    latticeStroke: 'rgba(125, 211, 252, 0.08)',
    accent: '#38bdf8',
    accentSoft: '#fde047',
    brass: '#fbbf24',
    danger: '#a78bfa',
  },
  {
    chapter: 4,
    nameAr: 'ذروة الانقلاب الشمسي',
    nameEn: 'Solstice Zenith',
    bgTop: '#2d1c2e',
    bgMid: '#1b1d2e',
    bgBottom: '#0b0e18',
    nebulaColor: 'rgba(250, 204, 21, 0.18)',
    latticeStroke: 'rgba(253, 224, 71, 0.09)',
    accent: '#fde047',
    accentSoft: '#fef9c3',
    brass: '#f59e0b',
    danger: '#fb7185',
  },
];

export const SUNSHIELD_OPEN_WORLD_LANDMARKS: SunshieldOpenWorldLandmark[] = [
  { id: 1, nameAr: 'عمود الشروق الغربي', nameEn: 'West Dawn Pillar', x: 640, y: 460, radius: 34 },
  { id: 2, nameAr: 'قبة المرايا الشمالية', nameEn: 'North Mirror Dome', x: 1600, y: 380, radius: 36 },
  { id: 3, nameAr: 'مرصد الشرق العالي', nameEn: 'East Peak Observatory', x: 2560, y: 480, radius: 36 },
  { id: 4, nameAr: 'منارة الجبل الذهبي', nameEn: 'Golden Ridge Beacon', x: 2540, y: 1300, radius: 36 },
  { id: 5, nameAr: 'محراب الوادي الجنوبي', nameEn: 'South Valley Shrine', x: 1600, y: 1420, radius: 38 },
  { id: 6, nameAr: 'فانوس النسيم الغربي', nameEn: 'West Breeze Lantern', x: 620, y: 1280, radius: 34 },
];

export const SUNSHIELD_STAGES: SunshieldStageDef[] = [
  // ── Chapter 1: Morning Mist (1–5) ──
  {
    id: 1, chapter: 1,
    titleAr: 'شعاع الفجر', titleEn: 'Morning Ray',
    subAr: 'قف في حزمة الشمس ووجّه درعك النحاسي لإضاءة الفانوس!',
    subEn: 'Intercept the morning sun shaft and angle your copper shield at the lantern!',
    timeLimit: 48,
    spawn: { x: 240, y: 290 },
    shafts: [{ x: 380, width: 112, angleDeg: 85 }],
    lanterns: [{ id: 1, x: 740, y: 290, kind: 'standard' }],
    fogOrbs: [],
    clouds: [],
  },
  {
    id: 2, chapter: 1,
    titleAr: 'بوابة الوحوش', titleEn: 'Monster Gate',
    subAr: 'اقضِ على الوحش الأحمر بشعاعك وأضئ الفانوسين لإتمام المرحلة!',
    subEn: 'Defeat the red monster with your beam and ignite both lanterns!',
    timeLimit: 55,
    spawn: { x: 180, y: 280 },
    shafts: [{ x: 320, width: 105, angleDeg: 90 }],
    lanterns: [{ id: 1, x: 720, y: 180, kind: 'standard' }, { id: 2, x: 740, y: 380, kind: 'standard' }],
    fogOrbs: [{ x: 540, y: 270, vx: 0, vy: 65, radius: 30, maxHp: 1.2 }],
    clouds: [],
  },
  {
    id: 3, chapter: 1,
    titleAr: 'سلسلة المرايا', titleEn: 'Mirror Chain',
    subAr: 'أضئ الفانوس الكبير ليرتدّ الضوء تلقائياً نحو الفانوسين الصغيرين!',
    subEn: 'Ignite the large Relay Lantern to automatically bounce light to two more!',
    timeLimit: 60,
    spawn: { x: 220, y: 310 },
    shafts: [{ x: 310, driftAmp: 65, driftSpeed: 0.7, width: 98, angleDeg: 86 }],
    lanterns: [
      { id: 1, x: 570, y: 210, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 800, y: 140, kind: 'standard' },
      { id: 3, x: 790, y: 365, kind: 'standard' },
    ],
    fogOrbs: [{ x: 690, y: 280, vx: 0, vy: -50, radius: 28, maxHp: 1.4 }],
    clouds: [{ x: 180, y: 78, vx: 42, width: 120 }],
  },
  {
    id: 4, chapter: 1,
    titleAr: 'ممر الغيوم المتحركة', titleEn: 'Cloudfront Ridge',
    subAr: 'الغيوم تغلق فتحات الشمس — انتقل بين الحزم واستخدم الليزر المركّز!',
    subEn: 'Clouds seal shafts — dart between rays and hold Focus Beam on heavy fog!',
    timeLimit: 65,
    spawn: { x: 160, y: 290 },
    shafts: [{ x: 270, width: 95, angleDeg: 84 }, { x: 520, width: 95, angleDeg: 95 }],
    lanterns: [
      { id: 1, x: 420, y: 410, kind: 'relay', relayTargets: [2] },
      { id: 2, x: 795, y: 410, kind: 'standard' },
      { id: 3, x: 795, y: 170, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 645, y: 225, vx: 38, vy: 45, radius: 34, maxHp: 2.0 },
      { x: 620, y: 390, vx: 0, vy: -55, radius: 26, maxHp: 1.2 },
    ],
    clouds: [{ x: 260, y: 72, vx: 78, width: 135 }, { x: 640, y: 102, vx: -62, width: 125 }],
  },
  {
    id: 5, chapter: 1, isBoss: true,
    boss: { nameAr: 'زعيم: وحش الجمر العملاق', nameEn: 'Boss: Crimson Ember Colossus', x: 600, y: 265, vy: 58, radius: 44, maxHp: 4.5 },
    titleAr: 'وحش الجمر العملاق', titleEn: 'Boss: Crimson Ember Colossus',
    subAr: 'اقضِ على الزعيم والوحش الأحمر بالليزر المركّز ثم أضئ الفوانيس!',
    subEn: 'Defeat the Boss and red monster with Focus Beam and light all lanterns!',
    timeLimit: 72,
    spawn: { x: 155, y: 270 },
    shafts: [{ x: 265, driftAmp: 40, driftSpeed: 0.7, width: 100, angleDeg: 85 }, { x: 450, width: 95, angleDeg: 92 }],
    lanterns: [
      { id: 1, x: 760, y: 165, kind: 'relay', relayTargets: [2] },
      { id: 2, x: 825, y: 390, kind: 'standard' },
    ],
    fogOrbs: [{ x: 495, y: 175, vx: 0, vy: 52, radius: 26, maxHp: 1.4 }],
    clouds: [{ x: 220, y: 74, vx: 68, width: 120 }],
  },

  // ── Chapter 2: Terracotta Ridge (6–10) ──
  {
    id: 6, chapter: 2,
    titleAr: 'ممر الحجر الأحمر', titleEn: 'Redstone Arch',
    subAr: 'حزم شمس مائلة! وجّه الدرع بدقة لإضاءة الفوانيس المرتفعة.',
    subEn: 'Slanted shafts demand sharper mirror angles across high cliffs!',
    timeLimit: 66,
    spawn: { x: 150, y: 290 },
    shafts: [{ x: 260, driftAmp: 48, driftSpeed: 0.85, width: 95, angleDeg: 80 }, { x: 520, width: 92, angleDeg: 98 }],
    lanterns: [
      { id: 1, x: 405, y: 155, kind: 'relay', relayTargets: [2] },
      { id: 2, x: 765, y: 155, kind: 'standard' },
      { id: 3, x: 785, y: 390, kind: 'standard' },
    ],
    fogOrbs: [{ x: 640, y: 260, vx: 28, vy: 62, radius: 32, maxHp: 2.0 }, { x: 470, y: 395, vx: 0, vy: -50, radius: 28, maxHp: 1.6 }],
    clouds: [{ x: 300, y: 74, vx: 82, width: 130 }],
  },
  {
    id: 7, chapter: 2,
    titleAr: 'فوانيس الانعكاس المزدوج', titleEn: 'Twin Relay Ridge',
    subAr: 'فانوسا تتابع يغذّيان 4 فوانيس — اختر الأقرب للضوء أولاً!',
    subEn: 'Two Relay Lanterns power four lights — chain them for huge bonuses!',
    timeLimit: 68,
    spawn: { x: 155, y: 260 },
    shafts: [{ x: 255, driftAmp: 50, driftSpeed: 0.8, width: 92, angleDeg: 84 }, { x: 505, driftAmp: 42, driftSpeed: -0.7, width: 90, angleDeg: 94 }],
    lanterns: [
      { id: 1, x: 390, y: 155, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 655, y: 145, kind: 'relay', relayTargets: [4] },
      { id: 3, x: 655, y: 400, kind: 'standard' },
      { id: 4, x: 830, y: 270, kind: 'standard' },
    ],
    fogOrbs: [{ x: 530, y: 260, vx: 0, vy: 68, radius: 34, maxHp: 2.2 }, { x: 745, y: 205, vx: 25, vy: -52, radius: 30, maxHp: 1.8 }],
    clouds: [{ x: 200, y: 70, vx: 88, width: 138 }, { x: 600, y: 100, vx: -74, width: 128 }],
  },
  {
    id: 8, chapter: 2,
    titleAr: 'رياح الغبار المظلم', titleEn: 'Dustwind Canopy',
    subAr: 'غيوم سريعة تمر فوق الحزم — استخدم الليزر الذهبي في اللحظة المناسبة.',
    subEn: 'Fast canopy clouds flicker the shafts — seize every golden window!',
    timeLimit: 70,
    spawn: { x: 150, y: 310 },
    shafts: [{ x: 245, width: 88, angleDeg: 82 }, { x: 465, width: 92, angleDeg: 90 }, { x: 660, width: 86, angleDeg: 96 }],
    lanterns: [
      { id: 1, x: 365, y: 410, kind: 'standard' },
      { id: 2, x: 580, y: 165, kind: 'relay', relayTargets: [3] },
      { id: 3, x: 815, y: 165, kind: 'standard' },
      { id: 4, x: 815, y: 395, kind: 'standard' },
    ],
    fogOrbs: [{ x: 515, y: 335, vx: 44, vy: -48, radius: 32, maxHp: 2.1 }, { x: 735, y: 295, vx: 0, vy: 70, radius: 30, maxHp: 1.9 }],
    clouds: [{ x: 160, y: 68, vx: 98, width: 130 }, { x: 560, y: 98, vx: -92, width: 130 }],
  },
  {
    id: 9, chapter: 2,
    titleAr: 'ممر الشعلات الثلاث', titleEn: 'Triad Torch Pass',
    subAr: 'اقضِ على الوحوش الحمراء الثلاثة وأضئ فوانيس الممر!',
    subEn: 'Defeat three patrolling red monsters and light the torch canyon!',
    timeLimit: 72,
    spawn: { x: 150, y: 260 },
    shafts: [{ x: 270, driftAmp: 60, driftSpeed: 0.9, width: 94, angleDeg: 85 }, { x: 530, driftAmp: 55, driftSpeed: -0.8, width: 90, angleDeg: 94 }],
    lanterns: [
      { id: 1, x: 415, y: 150, kind: 'relay', relayTargets: [2] },
      { id: 2, x: 690, y: 150, kind: 'standard' },
      { id: 3, x: 425, y: 405, kind: 'standard' },
      { id: 4, x: 815, y: 365, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 555, y: 185, vx: 0, vy: 72, radius: 28, maxHp: 1.8 },
      { x: 650, y: 330, vx: -36, vy: 58, radius: 30, maxHp: 2.0 },
      { x: 755, y: 255, vx: 0, vy: -64, radius: 26, maxHp: 1.6 },
    ],
    clouds: [{ x: 280, y: 74, vx: 94, width: 135 }, { x: 700, y: 102, vx: -86, width: 135 }],
  },
  {
    id: 10, chapter: 2, isBoss: true,
    boss: { nameAr: 'زعيم: منشور النار القرمزي', nameEn: 'Boss: Crimson Prism Beast', x: 615, y: 265, vy: 78, radius: 48, maxHp: 6.0 },
    titleAr: 'منشور النار القرمزي', titleEn: 'Boss: Crimson Prism Beast',
    subAr: 'اقضِ على الوحوش الحمراء وزعيمها ثم أشعل كل الفوانيس!',
    subEn: 'Shatter the Crimson Prism Beast and ignite all lanterns!',
    timeLimit: 78,
    spawn: { x: 145, y: 270 },
    shafts: [{ x: 250, driftAmp: 52, driftSpeed: 0.9, width: 92, angleDeg: 83 }, { x: 465, driftAmp: 46, driftSpeed: -0.85, width: 90, angleDeg: 95 }],
    lanterns: [
      { id: 1, x: 760, y: 155, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 835, y: 280, kind: 'standard' },
      { id: 3, x: 785, y: 405, kind: 'standard' },
    ],
    fogOrbs: [{ x: 525, y: 385, vx: 42, vy: -52, radius: 28, maxHp: 1.8 }],
    clouds: [{ x: 220, y: 72, vx: 96, width: 132 }, { x: 640, y: 102, vx: -88, width: 125 }],
  },

  // ── Chapter 3: Sapphire Canopy (11–15) ──
  {
    id: 11, chapter: 3,
    titleAr: 'شرفة الياقوت الأزرق', titleEn: 'Sapphire Overlook',
    subAr: '3 حزم متباعدة تمنحك زوايا انعكاس هندسية واسعة!',
    subEn: 'Three drifting beams reward clever repositioning and clean bounces!',
    timeLimit: 72,
    spawn: { x: 145, y: 280 },
    shafts: [{ x: 240, width: 88, angleDeg: 82 }, { x: 470, driftAmp: 40, driftSpeed: 0.85, width: 86, angleDeg: 90 }, { x: 695, width: 88, angleDeg: 96 }],
    lanterns: [
      { id: 1, x: 360, y: 155, kind: 'relay', relayTargets: [2] },
      { id: 2, x: 615, y: 155, kind: 'standard' },
      { id: 3, x: 585, y: 405, kind: 'relay', relayTargets: [4] },
      { id: 4, x: 830, y: 385, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 495, y: 255, vx: 38, vy: 64, radius: 32, maxHp: 2.2 },
      { x: 735, y: 270, vx: 0, vy: -76, radius: 30, maxHp: 2.0 },
    ],
    clouds: [{ x: 220, y: 70, vx: 102, width: 138 }, { x: 660, y: 98, vx: -96, width: 135 }],
  },
  {
    id: 12, chapter: 3,
    titleAr: 'سلسلة الارتداد الثلاثية', titleEn: 'Triple Bounce Vault',
    subAr: 'فانوس واحد يبدأ سلسلة ثلاثية مذهلة ×3!',
    subEn: 'One master relay sparks a cascading triple-tier chain reaction!',
    timeLimit: 74,
    spawn: { x: 145, y: 270 },
    shafts: [{ x: 255, driftAmp: 62, driftSpeed: 0.95, width: 88, angleDeg: 84 }, { x: 515, width: 86, angleDeg: 94 }],
    lanterns: [
      { id: 1, x: 395, y: 270, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 640, y: 150, kind: 'relay', relayTargets: [4] },
      { id: 3, x: 650, y: 400, kind: 'relay', relayTargets: [5] },
      { id: 4, x: 835, y: 150, kind: 'standard' },
      { id: 5, x: 835, y: 395, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 530, y: 195, vx: 0, vy: 78, radius: 30, maxHp: 2.2 },
      { x: 745, y: 265, vx: -32, vy: 62, radius: 32, maxHp: 2.4 },
    ],
    clouds: [{ x: 240, y: 68, vx: 108, width: 140 }, { x: 620, y: 96, vx: -102, width: 135 }],
  },
  {
    id: 13, chapter: 3,
    titleAr: 'وكر الوحوش القرمزية', titleEn: 'Crimson Beast Den',
    subAr: 'ارفع دقة التصويب للقضاء على 3 وحوش حمراء قوية!',
    subEn: 'Condense your Focus Laser to defeat 3 fierce red monsters!',
    timeLimit: 76,
    spawn: { x: 140, y: 260 },
    shafts: [{ x: 250, driftAmp: 46, driftSpeed: 0.9, width: 86, angleDeg: 82 }, { x: 495, driftAmp: 50, driftSpeed: -0.9, width: 86, angleDeg: 92 }],
    lanterns: [
      { id: 1, x: 375, y: 405, kind: 'standard' },
      { id: 2, x: 640, y: 265, kind: 'relay', relayTargets: [3, 4] },
      { id: 3, x: 825, y: 145, kind: 'standard' },
      { id: 4, x: 825, y: 400, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 495, y: 190, vx: 40, vy: 72, radius: 32, maxHp: 2.4 },
      { x: 560, y: 375, vx: -42, vy: -52, radius: 30, maxHp: 2.2 },
      { x: 750, y: 265, vx: 0, vy: 82, radius: 32, maxHp: 2.4 },
    ],
    clouds: [{ x: 200, y: 72, vx: 112, width: 142 }, { x: 680, y: 100, vx: -104, width: 138 }],
  },
  {
    id: 14, chapter: 3,
    titleAr: 'سقف السماء العالي', titleEn: 'High Canopy Prism',
    subAr: 'غيوم متقاطعة فوق 3 حزم — سرعة التنقل هي مفتاح النصر.',
    subEn: 'Overlapping clouds sweep across 3 shafts — glide fast between beams!',
    timeLimit: 76,
    spawn: { x: 140, y: 300 },
    shafts: [{ x: 235, width: 84, angleDeg: 83 }, { x: 465, width: 84, angleDeg: 91 }, { x: 690, width: 84, angleDeg: 97 }],
    lanterns: [
      { id: 1, x: 355, y: 145, kind: 'standard' },
      { id: 2, x: 575, y: 150, kind: 'relay', relayTargets: [3] },
      { id: 3, x: 825, y: 150, kind: 'standard' },
      { id: 4, x: 580, y: 405, kind: 'relay', relayTargets: [5] },
      { id: 5, x: 825, y: 400, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 470, y: 270, vx: 45, vy: 78, radius: 34, maxHp: 2.6 },
      { x: 725, y: 280, vx: 0, vy: -80, radius: 32, maxHp: 2.4 },
    ],
    clouds: [
      { x: 180, y: 68, vx: 116, width: 145 },
      { x: 580, y: 96, vx: -112, width: 140 },
      { x: 380, y: 118, vx: 86, width: 118 },
    ],
  },
  {
    id: 15, chapter: 3, isBoss: true,
    boss: { nameAr: 'زعيم: وحش عاصفة الجمر', nameEn: 'Boss: Crimson Storm Leviathan', x: 620, y: 270, vy: 95, radius: 52, maxHp: 7.5 },
    titleAr: 'وحش عاصفة الجمر', titleEn: 'Boss: Crimson Storm Leviathan',
    subAr: 'اهزم الزعيم وحرّاسه الحمر بتركيز ذهبي متواصل!',
    subEn: 'Defeat the Storm Leviathan and its red guards with Focus Beams!',
    timeLimit: 84,
    spawn: { x: 140, y: 270 },
    shafts: [{ x: 245, driftAmp: 50, driftSpeed: 0.95, width: 90, angleDeg: 84 }, { x: 465, driftAmp: 55, driftSpeed: -0.9, width: 88, angleDeg: 94 }],
    lanterns: [
      { id: 1, x: 775, y: 150, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 835, y: 275, kind: 'standard' },
      { id: 3, x: 785, y: 405, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 510, y: 170, vx: 38, vy: 76, radius: 28, maxHp: 2.0 },
      { x: 510, y: 380, vx: -38, vy: -76, radius: 28, maxHp: 2.0 },
    ],
    clouds: [{ x: 200, y: 68, vx: 118, width: 140 }, { x: 640, y: 98, vx: -110, width: 138 }],
  },

  // ── Chapter 4: Solstice Zenith (16–20) ──
  {
    id: 16, chapter: 4,
    titleAr: 'بوابة الانقلاب الذهبي', titleEn: 'Solstice Portal',
    subAr: 'الفصل الرابع — اضبط زاوية كل شعاع بين ضباب كثيف وغيوم خاطفة!',
    subEn: 'Chapter 4 begins — dart through flickering golden beams under heavy fog!',
    timeLimit: 78,
    spawn: { x: 140, y: 270 },
    shafts: [{ x: 240, driftAmp: 56, driftSpeed: 1.0, width: 86, angleDeg: 82 }, { x: 495, driftAmp: 60, driftSpeed: -0.95, width: 84, angleDeg: 95 }],
    lanterns: [
      { id: 1, x: 375, y: 155, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 645, y: 145, kind: 'relay', relayTargets: [4] },
      { id: 3, x: 650, y: 395, kind: 'standard' },
      { id: 4, x: 835, y: 265, kind: 'standard' },
      { id: 5, x: 820, y: 410, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 510, y: 270, vx: 0, vy: 88, radius: 36, maxHp: 2.8 },
      { x: 740, y: 200, vx: 38, vy: -76, radius: 32, maxHp: 2.5 },
    ],
    clouds: [{ x: 220, y: 68, vx: 122, width: 145 }, { x: 620, y: 98, vx: -115, width: 140 }],
  },
  {
    id: 17, chapter: 4,
    titleAr: 'شلالات الضوء السبع', titleEn: 'Radiant Cascade',
    subAr: 'شبكة فوانيس مزدوجة من 6 نقاط ضوء — أطلق الشرارة الكبرى!',
    subEn: 'A 6-lantern optical web erupts once both master relays catch fire!',
    timeLimit: 80,
    spawn: { x: 135, y: 270 },
    shafts: [{ x: 245, width: 84, angleDeg: 83 }, { x: 465, driftAmp: 48, driftSpeed: 1.0, width: 82, angleDeg: 90 }, { x: 680, width: 84, angleDeg: 96 }],
    lanterns: [
      { id: 1, x: 360, y: 150, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 590, y: 140, kind: 'standard' },
      { id: 3, x: 595, y: 270, kind: 'standard' },
      { id: 4, x: 365, y: 405, kind: 'relay', relayTargets: [5, 6] },
      { id: 5, x: 615, y: 410, kind: 'standard' },
      { id: 6, x: 835, y: 270, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 495, y: 195, vx: 42, vy: 82, radius: 32, maxHp: 2.6 },
      { x: 720, y: 345, vx: -42, vy: -76, radius: 32, maxHp: 2.6 },
    ],
    clouds: [{ x: 180, y: 66, vx: 124, width: 148 }, { x: 650, y: 96, vx: -118, width: 142 }],
  },
  {
    id: 18, chapter: 4,
    titleAr: 'سرادق العتمة الأخيرة', titleEn: 'Penultimate Veil',
    subAr: 'ثلاثة وحوش حمراء تحرس الفوانيس الخمسة — اقضِ عليها جميعاً!',
    subEn: 'Three synchronized red monsters guard the five lanterns — defeat them all!',
    timeLimit: 82,
    spawn: { x: 135, y: 300 },
    shafts: [{ x: 240, driftAmp: 46, driftSpeed: 1.05, width: 84, angleDeg: 81 }, { x: 510, driftAmp: 58, driftSpeed: -1.0, width: 84, angleDeg: 95 }],
    lanterns: [
      { id: 1, x: 375, y: 410, kind: 'relay', relayTargets: [2] },
      { id: 2, x: 660, y: 410, kind: 'standard' },
      { id: 3, x: 380, y: 145, kind: 'relay', relayTargets: [4] },
      { id: 4, x: 660, y: 145, kind: 'standard' },
      { id: 5, x: 835, y: 270, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 490, y: 190, vx: 46, vy: 84, radius: 34, maxHp: 2.8 },
      { x: 610, y: 330, vx: -44, vy: -78, radius: 34, maxHp: 2.8 },
      { x: 755, y: 265, vx: 0, vy: 94, radius: 32, maxHp: 2.6 },
    ],
    clouds: [{ x: 200, y: 66, vx: 126, width: 146 }, { x: 580, y: 96, vx: -120, width: 142 }],
  },
  {
    id: 19, chapter: 4,
    titleAr: 'مرصد القمة المشتعل', titleEn: 'Zenith Observatory',
    subAr: 'سرعة القصوى للغيوم — انقل النور عبر الممرات الذهبية!',
    subEn: 'Maximum canopy speed — weave light across the golden summit!',
    timeLimit: 84,
    spawn: { x: 135, y: 270 },
    shafts: [{ x: 245, driftAmp: 50, driftSpeed: 1.1, width: 84, angleDeg: 82 }, { x: 475, driftAmp: 46, driftSpeed: -1.05, width: 82, angleDeg: 91 }, { x: 695, width: 82, angleDeg: 97 }],
    lanterns: [
      { id: 1, x: 355, y: 145, kind: 'relay', relayTargets: [2] },
      { id: 2, x: 590, y: 145, kind: 'relay', relayTargets: [3] },
      { id: 3, x: 835, y: 150, kind: 'standard' },
      { id: 4, x: 585, y: 405, kind: 'relay', relayTargets: [5] },
      { id: 5, x: 835, y: 400, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 465, y: 270, vx: 48, vy: 86, radius: 36, maxHp: 3.0 },
      { x: 690, y: 270, vx: -36, vy: -88, radius: 34, maxHp: 2.8 },
    ],
    clouds: [
      { x: 180, y: 66, vx: 130, width: 150 },
      { x: 540, y: 94, vx: -124, width: 145 },
      { x: 360, y: 118, vx: 98, width: 120 },
    ],
  },
  {
    id: 20, chapter: 4, isBoss: true,
    boss: { nameAr: 'زعيم أخير: إمبراطور الجمر الأعظم', nameEn: 'Final Boss: Grand Crimson Overlord', x: 625, y: 268, vy: 112, radius: 56, maxHp: 9.0 },
    titleAr: 'إمبراطور الجمر الأعظم', titleEn: 'Final Boss: Grand Crimson Overlord',
    subAr: 'اقضِ على كل الوحوش الحمراء وزعيمها وأضئ القمة لفتح العالم المفتوح!',
    subEn: 'Defeat every red monster and the Overlord, then light the peak!',
    timeLimit: 92,
    spawn: { x: 135, y: 270 },
    shafts: [
      { x: 240, driftAmp: 54, driftSpeed: 1.05, width: 88, angleDeg: 83 },
      { x: 460, driftAmp: 56, driftSpeed: -1.0, width: 86, angleDeg: 93 },
    ],
    lanterns: [
      { id: 1, x: 775, y: 145, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 835, y: 270, kind: 'standard' },
      { id: 3, x: 775, y: 405, kind: 'relay', relayTargets: [4] },
      { id: 4, x: 460, y: 415, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 515, y: 165, vx: 42, vy: 82, radius: 30, maxHp: 2.4 },
      { x: 515, y: 380, vx: -42, vy: -82, radius: 30, maxHp: 2.4 },
    ],
    clouds: [
      { x: 180, y: 66, vx: 130, width: 148 },
      { x: 620, y: 94, vx: -124, width: 142 },
    ],
  },
];

export function computeReflectedRayDirection(
  inDirX: number,
  inDirY: number,
  shieldNormalAngleRad: number,
): { dx: number; dy: number } {
  const inLen = Math.hypot(inDirX, inDirY) || 1;
  const ix = inDirX / inLen;
  const iy = inDirY / inLen;
  const nx = Math.cos(shieldNormalAngleRad);
  const ny = Math.sin(shieldNormalAngleRad);
  const dot = ix * nx + iy * ny;
  const adjNx = dot > 0 ? -nx : nx;
  const adjNy = dot > 0 ? -ny : ny;
  const adjDot = ix * adjNx + iy * adjNy;
  const rx = ix - 2 * adjDot * adjNx;
  const ry = iy - 2 * adjDot * adjNy;
  const rLen = Math.hypot(rx, ry) || 1;
  return { dx: rx / rLen, dy: ry / rLen };
}

export function segmentHitsCircle(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  radius: number,
): { hit: boolean; t: number; dist: number } {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) {
    const dist = Math.hypot(cx - ax, cy - ay);
    return { hit: dist <= radius, t: 0, dist };
  }
  const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / lenSq));
  const px = ax + t * dx;
  const py = ay + t * dy;
  const dist = Math.hypot(cx - px, cy - py);
  return { hit: dist <= radius, t, dist };
}

export function isPlayerInsideSunShaft(playerX: number, playerY: number, shaft: SunShaft): boolean {
  if (shaft.occluded) return false;
  const dy = Math.max(0, playerY);
  const centerXAtY = shaft.x + Math.cos(shaft.angleRad) * (dy / Math.max(0.2, Math.sin(shaft.angleRad)));
  return Math.abs(playerX - centerXAtY) <= shaft.width * 0.55;
}

export function scoreLanternIgnite(chainDepth: number): number {
  const mult = chainDepth >= 2 ? 3 : chainDepth === 1 ? 2 : 1;
  return 150 * mult;
}

export function scoreFogMelt(isFocusLaser: boolean): number {
  return isFocusLaser ? 200 : 100;
}
