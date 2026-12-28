import type { ChapterVisualTheme } from './geometricArt';

export type FlowerKind = 'normal' | 'sunflower' | 'volcanic';
export type CloudKind = 'gray' | 'rain';

export interface OrchardFlower {
  id: number;
  x: number;
  y: number;
  kind: FlowerKind;
  bloomed: boolean;
  bloomAnim: number;
}

export interface StormCloud {
  id: number;
  kind: CloudKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pushVx: number;
  pushVy: number;
  rainCooldown: number;
}

export interface TrailPoint {
  x: number;
  y: number;
}

export interface DawnBossDef {
  nameAr: string;
  nameEn: string;
  x: number;
  y: number;
  radius: number;
  hp: number;
  speed: number;
}

export interface DawnStageDef {
  id: number;
  chapter: number; // 1..4
  isBoss?: boolean;
  boss?: DawnBossDef;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  spawn: { x: number; y: number };
  flowers: Array<{ x: number; y: number; kind?: FlowerKind }>;
  clouds: Array<{ kind: CloudKind; x: number; y: number; vx?: number; vy?: number; radius?: number }>;
}

export interface DawnOpenWorldLandmark {
  id: number;
  nameAr: string;
  nameEn: string;
  x: number;
  y: number;
  radius: number;
}

export const DAWN_WORLD_W = 3200;
export const DAWN_WORLD_H = 1800;

export const DAWN_CHAPTER_TITLES = [
  { chapter: 1, ar: 'ندى الصباح الأول', en: 'Morning Dew' },
  { chapter: 2, ar: 'مروج الزعفران', en: 'Saffron Meadow' },
  { chapter: 3, ar: 'حدائق اللوتس الغسقي', en: 'Twilight Lotus' },
  { chapter: 4, ar: 'عرش الفجر الذهبي', en: 'Golden Solstice' },
];

export const DAWN_CHAPTER_THEMES: ChapterVisualTheme[] = [
  {
    chapter: 1,
    nameAr: 'ندى الصباح الأول',
    nameEn: 'Morning Dew',
    bgTop: '#0d3629',
    bgMid: '#134c3a',
    bgBottom: '#1a3520',
    nebulaColor: 'rgba(253, 224, 71, 0.14)',
    latticeStroke: 'rgba(167, 243, 208, 0.08)',
    accent: '#fde047',
    accentSoft: '#fef08a',
    brass: '#fbbf24',
    danger: '#fb7185',
  },
  {
    chapter: 2,
    nameAr: 'مروج الزعفران',
    nameEn: 'Saffron Meadow',
    bgTop: '#243a1f',
    bgMid: '#31441b',
    bgBottom: '#1a2815',
    nebulaColor: 'rgba(251, 146, 60, 0.16)',
    latticeStroke: 'rgba(253, 230, 138, 0.08)',
    accent: '#f59e0b',
    accentSoft: '#fde68a',
    brass: '#fcd34d',
    danger: '#f43f5e',
  },
  {
    chapter: 3,
    nameAr: 'حدائق اللوتس الغسقي',
    nameEn: 'Twilight Lotus',
    bgTop: '#162b3d',
    bgMid: '#1e3547',
    bgBottom: '#0e242a',
    nebulaColor: 'rgba(244, 114, 182, 0.16)',
    latticeStroke: 'rgba(249, 168, 212, 0.08)',
    accent: '#f472b6',
    accentSoft: '#fbcfe8',
    brass: '#fbbf24',
    danger: '#60a5fa',
  },
  {
    chapter: 4,
    nameAr: 'عرش الفجر الذهبي',
    nameEn: 'Golden Solstice',
    bgTop: '#2f1c2e',
    bgMid: '#24332a',
    bgBottom: '#131d19',
    nebulaColor: 'rgba(250, 204, 21, 0.18)',
    latticeStroke: 'rgba(254, 240, 138, 0.09)',
    accent: '#fbbf24',
    accentSoft: '#fef9c3',
    brass: '#f59e0b',
    danger: '#fb7185',
  },
];

export const DAWN_OPEN_WORLD_LANDMARKS: DawnOpenWorldLandmark[] = [
  { id: 1, nameAr: 'محراب النرجس', nameEn: 'Narcissus Shrine', x: 650, y: 420, radius: 66 },
  { id: 2, nameAr: 'بستان دوار الشمس', nameEn: 'Sunflower Grove', x: 1620, y: 360, radius: 70 },
  { id: 3, nameAr: 'واحة الياسمين', nameEn: 'Jasmine Sanctuary', x: 2560, y: 450, radius: 68 },
  { id: 4, nameAr: 'مدرج الريحان الشرقي', nameEn: 'Basil Terrace', x: 2540, y: 1320, radius: 68 },
  { id: 5, nameAr: 'نافورة اللوتس', nameEn: 'Lotus Fountain', x: 1600, y: 1450, radius: 70 },
  { id: 6, nameAr: 'حديقة العنبر الغربية', nameEn: 'Amber Garden', x: 620, y: 1310, radius: 68 },
];

export const DAWN_STAGES: DawnStageDef[] = [
  // ── Chapter 1: Morning Dew (1–5) ──
  {
    id: 1, chapter: 1,
    titleAr: 'البرعم الأول', titleEn: 'First Bud',
    subAr: 'حلّق وأغلق دائرةً من النور حول البراعم الثلاثة لتتفتح معاً!',
    subEn: 'Draw a closed glowing loop around the 3 sleeping flower clusters!',
    spawn: { x: 180, y: 270 },
    flowers: [{ x: 430, y: 210 }, { x: 520, y: 280 }, { x: 425, y: 345 }],
    clouds: [],
  },
  {
    id: 2, chapter: 1,
    titleAr: 'السحابة العابرة', titleEn: 'Passing Cloud',
    subAr: 'سحابة رمادية تلاحقك — أغلق الحلقات لدفعها بعيداً بموجة الضوء!',
    subEn: '1 slow gray cloud chases you — close loops to repel it with light waves!',
    spawn: { x: 150, y: 270 },
    flowers: [{ x: 340, y: 180 }, { x: 420, y: 165 }, { x: 495, y: 265 }, { x: 405, y: 375 }, { x: 645, y: 270 }],
    clouds: [{ kind: 'gray', x: 740, y: 210, vx: -42, vy: 28, radius: 34 }],
  },
  {
    id: 3, chapter: 1,
    titleAr: 'دوار الشمس الذهبي', titleEn: 'Sunflower',
    subAr: 'طوّق زهرة الشمس في المنتصف لتطلق موجة تفتح كل البراعم حولها!',
    subEn: 'Loop around the central Sunflower to ignite a radiant bloom chain reaction!',
    spawn: { x: 140, y: 270 },
    flowers: [
      { x: 480, y: 270, kind: 'sunflower' },
      { x: 410, y: 205 }, { x: 555, y: 205 },
      { x: 410, y: 340 }, { x: 555, y: 340 },
      { x: 720, y: 155 }, { x: 730, y: 385 },
    ],
    clouds: [
      { kind: 'gray', x: 620, y: 130, vx: -55, vy: 42, radius: 34 },
      { kind: 'gray', x: 310, y: 415, vx: 48, vy: -38, radius: 32 },
    ],
  },
  {
    id: 4, chapter: 1,
    titleAr: 'ندى السحب الممطرة', titleEn: 'Raincloud Terrace',
    subAr: 'احذر قطرات المطر الباردة فإنها تقصّر طول خيط النور مؤقتاً!',
    subEn: 'Dodge cold raindrops from rain clouds — they temporarily shorten your trail!',
    spawn: { x: 140, y: 270 },
    flowers: [
      { x: 330, y: 170 }, { x: 390, y: 225, kind: 'volcanic' }, { x: 330, y: 320 },
      { x: 540, y: 165 }, { x: 615, y: 255, kind: 'sunflower' }, { x: 540, y: 365 },
      { x: 745, y: 215 }, { x: 745, y: 350 },
    ],
    clouds: [
      { kind: 'rain', x: 470, y: 110, vx: 65, vy: 10, radius: 36 },
      { kind: 'gray', x: 680, y: 400, vx: -52, vy: -45, radius: 34 },
    ],
  },
  {
    id: 5, chapter: 1, isBoss: true,
    boss: { nameAr: 'زعيم: دوامة العاصفة التوأم', nameEn: 'Boss: Monsoon Vortex', x: 620, y: 270, radius: 46, hp: 3, speed: 62 },
    titleAr: 'دوامة العاصفة التوأم', titleEn: 'Boss: Monsoon Vortex',
    subAr: 'أغلق حلقات حول الأزهار لإطلاق موجات نور تصيب الزعيم (3 ضربات)!',
    subEn: 'Close glowing flower loops to fire purifying shockwaves at the Boss (3 hits)!',
    spawn: { x: 125, y: 270 },
    flowers: [
      { x: 320, y: 160 }, { x: 380, y: 270, kind: 'sunflower' }, { x: 320, y: 385 },
      { x: 520, y: 170, kind: 'volcanic' }, { x: 520, y: 375 },
      { x: 720, y: 180 }, { x: 740, y: 355 },
    ],
    clouds: [
      { kind: 'rain', x: 450, y: 105, vx: 68, vy: 0, radius: 34 },
      { kind: 'gray', x: 690, y: 410, vx: -55, vy: -42, radius: 32 },
    ],
  },

  // ── Chapter 2: Saffron Meadow (6–10) ──
  {
    id: 6, chapter: 2,
    titleAr: 'سفوح الزعفران', titleEn: 'Saffron Ridge',
    subAr: 'سلسلة أزهار بركانية تتوهج سريعاً عند تطويقها!',
    subEn: 'Volcanic buds burst wider flames when lassoed in pairs!',
    spawn: { x: 130, y: 270 },
    flowers: [
      { x: 310, y: 165 }, { x: 380, y: 230, kind: 'volcanic' }, { x: 310, y: 365 },
      { x: 495, y: 205 }, { x: 515, y: 340, kind: 'sunflower' },
      { x: 685, y: 160 }, { x: 735, y: 265, kind: 'volcanic' }, { x: 685, y: 385 },
    ],
    clouds: [
      { kind: 'gray', x: 580, y: 120, vx: -62, vy: 45, radius: 34 },
      { kind: 'gray', x: 420, y: 420, vx: 55, vy: -44, radius: 34 },
    ],
  },
  {
    id: 7, chapter: 2,
    titleAr: 'حلقة الشمس الكبرى', titleEn: 'Solar Ring Terrace',
    subAr: 'حاول تطويق 6 أزهار في حلقة واحدة لمضاعف ×2!',
    subEn: 'Lasso 6 buds in one sweep to trigger the ×2 bloom multiplier!',
    spawn: { x: 125, y: 270 },
    flowers: [
      { x: 480, y: 270, kind: 'sunflower' },
      { x: 400, y: 185 }, { x: 560, y: 185 },
      { x: 365, y: 270 }, { x: 595, y: 270 },
      { x: 400, y: 355 }, { x: 560, y: 355 },
      { x: 765, y: 155 }, { x: 765, y: 390 },
    ],
    clouds: [
      { kind: 'rain', x: 380, y: 95, vx: 78, vy: 0, radius: 35 },
      { kind: 'gray', x: 710, y: 270, vx: -58, vy: 52, radius: 34 },
    ],
  },
  {
    id: 8, chapter: 2,
    titleAr: 'مطر الغسق البرتقالي', titleEn: 'Amber Squall',
    subAr: 'سحابتان ممطرتان في السماء — استخدم الاندفاع (Space) للإفلات!',
    subEn: 'Twin rain clouds patrol above — dash with Space through clean lanes!',
    spawn: { x: 130, y: 390 },
    flowers: [
      { x: 295, y: 180 }, { x: 375, y: 145 }, { x: 355, y: 315, kind: 'volcanic' },
      { x: 515, y: 215, kind: 'sunflower' }, { x: 525, y: 375 },
      { x: 665, y: 165 }, { x: 740, y: 265 }, { x: 675, y: 380, kind: 'volcanic' },
      { x: 795, y: 360 },
    ],
    clouds: [
      { kind: 'rain', x: 320, y: 90, vx: 82, vy: 0, radius: 34 },
      { kind: 'rain', x: 680, y: 118, vx: -74, vy: 0, radius: 34 },
      { kind: 'gray', x: 590, y: 425, vx: 48, vy: -52, radius: 32 },
    ],
  },
  {
    id: 9, chapter: 2,
    titleAr: 'ربيع الشرار الذهبي', titleEn: 'Spark Blossom Field',
    subAr: 'زهرتا شمس متقابلتان! طوّق إحداهما لتنثر الحياة في البستان.',
    subEn: 'Twin Sunflowers flank the meadow — chain them for radiant clears!',
    spawn: { x: 120, y: 270 },
    flowers: [
      { x: 335, y: 180, kind: 'sunflower' }, { x: 270, y: 275 }, { x: 345, y: 375 },
      { x: 470, y: 150, kind: 'volcanic' }, { x: 475, y: 395, kind: 'volcanic' },
      { x: 635, y: 270, kind: 'sunflower' },
      { x: 745, y: 175 }, { x: 775, y: 270 }, { x: 745, y: 370 },
      { x: 545, y: 240 },
    ],
    clouds: [
      { kind: 'gray', x: 465, y: 270, vx: 65, vy: 58, radius: 34 },
      { kind: 'gray', x: 690, y: 145, vx: -62, vy: 42, radius: 32 },
      { kind: 'rain', x: 510, y: 92, vx: 74, vy: 0, radius: 34 },
    ],
  },
  {
    id: 10, chapter: 2, isBoss: true,
    boss: { nameAr: 'زعيم: عملاق البَرَد الأسود', nameEn: 'Boss: Obsidian Hail Giant', x: 610, y: 265, radius: 50, hp: 4, speed: 78 },
    titleAr: 'عملاق البَرَد الأسود', titleEn: 'Boss: Obsidian Hail Giant',
    subAr: 'حطّم الزعيم بـ 4 حلقات نور متتابعة وسط هطول المطر!',
    subEn: 'Shatter the Hail Giant with 4 radiant loop shockwaves!',
    spawn: { x: 120, y: 270 },
    flowers: [
      { x: 295, y: 155, kind: 'volcanic' }, { x: 340, y: 270, kind: 'sunflower' }, { x: 295, y: 390 },
      { x: 485, y: 145 }, { x: 495, y: 395, kind: 'volcanic' },
      { x: 675, y: 150, kind: 'sunflower' }, { x: 730, y: 280 }, { x: 685, y: 395 },
    ],
    clouds: [
      { kind: 'rain', x: 400, y: 88, vx: 86, vy: 0, radius: 34 },
      { kind: 'gray', x: 670, y: 425, vx: -68, vy: -52, radius: 34 },
    ],
  },

  // ── Chapter 3: Twilight Lotus (11–15) ──
  {
    id: 11, chapter: 3,
    titleAr: 'بركة اللوتس الهادئة', titleEn: 'Lotus Basin',
    subAr: 'غسق اللوتس — تحرّك بمرونة بين أربع مجموعات من البراعم.',
    subEn: 'Twilight Lotus awakens — weave across four glowing bud islands!',
    spawn: { x: 125, y: 270 },
    flowers: [
      { x: 300, y: 150 }, { x: 350, y: 195 }, { x: 295, y: 385 }, { x: 355, y: 340 },
      { x: 485, y: 270, kind: 'sunflower' },
      { x: 625, y: 165, kind: 'volcanic' }, { x: 685, y: 205 },
      { x: 625, y: 380, kind: 'volcanic' }, { x: 695, y: 335 }, { x: 790, y: 270 },
    ],
    clouds: [
      { kind: 'gray', x: 480, y: 135, vx: 72, vy: 48, radius: 34 },
      { kind: 'gray', x: 520, y: 410, vx: -68, vy: -45, radius: 34 },
      { kind: 'rain', x: 730, y: 95, vx: -80, vy: 0, radius: 35 },
    ],
  },
  {
    id: 12, chapter: 3,
    titleAr: 'عناقيد الفجر المتوهجة', titleEn: 'Lantern Petals',
    subAr: 'أزهار كثيفة تدعوك لرسم حلقة واحدة عملاقة لمضاعف ×4!',
    subEn: 'Dense clusters invite daring giant loops for the ×4 score burst!',
    spawn: { x: 120, y: 270 },
    flowers: [
      { x: 350, y: 165 }, { x: 425, y: 145 }, { x: 505, y: 160, kind: 'volcanic' },
      { x: 335, y: 265 }, { x: 430, y: 270, kind: 'sunflower' }, { x: 525, y: 270 },
      { x: 350, y: 375 }, { x: 435, y: 390, kind: 'volcanic' }, { x: 515, y: 370 },
      { x: 715, y: 215 }, { x: 750, y: 325 },
    ],
    clouds: [
      { kind: 'rain', x: 360, y: 92, vx: 90, vy: 0, radius: 34 },
      { kind: 'gray', x: 690, y: 145, vx: -72, vy: 58, radius: 34 },
      { kind: 'gray', x: 650, y: 405, vx: -64, vy: -58, radius: 34 },
    ],
  },
  {
    id: 13, chapter: 3,
    titleAr: 'مطر الليل العاصف', titleEn: 'Nightfall Drizzle',
    subAr: 'حافظ على ذيلك جافّاً بعيداً عن قطرات الغيوم الثلاث!',
    subEn: 'Protect your trail length from three sweeping storm clouds!',
    spawn: { x: 130, y: 150 },
    flowers: [
      { x: 295, y: 245, kind: 'volcanic' }, { x: 320, y: 380 },
      { x: 455, y: 165 }, { x: 465, y: 280, kind: 'sunflower' }, { x: 460, y: 405 },
      { x: 615, y: 145 }, { x: 625, y: 280 }, { x: 615, y: 395, kind: 'volcanic' },
      { x: 765, y: 195 }, { x: 770, y: 355, kind: 'sunflower' },
    ],
    clouds: [
      { kind: 'rain', x: 280, y: 88, vx: 92, vy: 0, radius: 34 },
      { kind: 'rain', x: 620, y: 112, vx: -88, vy: 0, radius: 34 },
      { kind: 'gray', x: 740, y: 430, vx: -74, vy: -55, radius: 34 },
    ],
  },
  {
    id: 14, chapter: 3,
    titleAr: 'دائرة النجوم الزهرية', titleEn: 'Starburst Meadow',
    subAr: '12 برعماً موزعاً على شكل نجمة هندسية!',
    subEn: 'Twelve sleeping blossoms arranged in a grand geometric star!',
    spawn: { x: 120, y: 270 },
    flowers: [
      { x: 480, y: 270, kind: 'sunflower' },
      { x: 480, y: 140, kind: 'volcanic' }, { x: 480, y: 405, kind: 'volcanic' },
      { x: 350, y: 270 }, { x: 615, y: 270 },
      { x: 385, y: 175 }, { x: 575, y: 175 },
      { x: 385, y: 365 }, { x: 575, y: 365 },
      { x: 275, y: 185 }, { x: 745, y: 185 }, { x: 745, y: 360 },
    ],
    clouds: [
      { kind: 'gray', x: 320, y: 120, vx: 78, vy: 62, radius: 34 },
      { kind: 'gray', x: 695, y: 415, vx: -74, vy: -60, radius: 34 },
      { kind: 'rain', x: 520, y: 85, vx: -92, vy: 0, radius: 34 },
    ],
  },
  {
    id: 15, chapter: 3, isBoss: true,
    boss: { nameAr: 'زعيم: هيدرا السحب الغسقية', nameEn: 'Boss: Eclipse Cloud Hydra', x: 625, y: 270, radius: 52, hp: 5, speed: 90 },
    titleAr: 'هيدرا السحب الغسقية', titleEn: 'Boss: Eclipse Cloud Hydra',
    subAr: 'خمس حلقات ضوء مطهّرة لإخضاع هيدرا السحب!',
    subEn: 'Weave 5 purifying flower loops to banish the Cloud Hydra!',
    spawn: { x: 118, y: 270 },
    flowers: [
      { x: 280, y: 150 }, { x: 310, y: 270, kind: 'sunflower' }, { x: 280, y: 395, kind: 'volcanic' },
      { x: 470, y: 145, kind: 'volcanic' }, { x: 470, y: 395 },
      { x: 645, y: 150, kind: 'sunflower' }, { x: 645, y: 395, kind: 'sunflower' },
      { x: 785, y: 215 }, { x: 785, y: 330 },
    ],
    clouds: [
      { kind: 'rain', x: 390, y: 86, vx: 98, vy: 0, radius: 34 },
      { kind: 'gray', x: 710, y: 135, vx: -80, vy: 58, radius: 34 },
      { kind: 'gray', x: 555, y: 425, vx: 72, vy: -60, radius: 34 },
    ],
  },

  // ── Chapter 4: Golden Solstice (16–20) ──
  {
    id: 16, chapter: 4,
    titleAr: 'حديقة الذهب الأبدي', titleEn: 'Gilded Solstice Garden',
    subAr: 'سرعة سحب مضاعفة في الفصل الرابع — حافظ على تتابع السلسلة!',
    subEn: 'Chapter 4 storms swirl faster — chain quick loops to push them back!',
    spawn: { x: 120, y: 270 },
    flowers: [
      { x: 285, y: 155, kind: 'volcanic' }, { x: 340, y: 255 }, { x: 285, y: 385 },
      { x: 450, y: 145 }, { x: 470, y: 270, kind: 'sunflower' }, { x: 455, y: 405 },
      { x: 615, y: 160, kind: 'sunflower' }, { x: 625, y: 375, kind: 'volcanic' },
      { x: 755, y: 170 }, { x: 790, y: 275 }, { x: 755, y: 380 },
    ],
    clouds: [
      { kind: 'rain', x: 350, y: 84, vx: 102, vy: 0, radius: 35 },
      { kind: 'rain', x: 670, y: 108, vx: -96, vy: 0, radius: 35 },
      { kind: 'gray', x: 600, y: 425, vx: -78, vy: -68, radius: 34 },
    ],
  },
  {
    id: 17, chapter: 4,
    titleAr: 'دوامة الشمس والبركان', titleEn: 'Sun & Ember Vortex',
    subAr: 'أربع زهرات بركانية وثلاث زهرات شمس متداخلة!',
    subEn: 'Four volcanic blooms and three Sunflowers spark monumental chains!',
    spawn: { x: 120, y: 390 },
    flowers: [
      { x: 285, y: 155, kind: 'sunflower' }, { x: 355, y: 230, kind: 'volcanic' },
      { x: 295, y: 335 }, { x: 410, y: 395, kind: 'volcanic' },
      { x: 515, y: 160, kind: 'volcanic' }, { x: 525, y: 275, kind: 'sunflower' },
      { x: 635, y: 385 }, { x: 695, y: 175, kind: 'volcanic' },
      { x: 765, y: 285, kind: 'sunflower' }, { x: 760, y: 395 },
      { x: 410, y: 160 }, { x: 635, y: 205 },
    ],
    clouds: [
      { kind: 'gray', x: 430, y: 130, vx: 86, vy: 70, radius: 34 },
      { kind: 'gray', x: 695, y: 415, vx: -84, vy: -65, radius: 34 },
      { kind: 'rain', x: 565, y: 84, vx: -104, vy: 0, radius: 35 },
    ],
  },
  {
    id: 18, chapter: 4,
    titleAr: 'عاصفة النجوم الهادرة', titleEn: 'Roaring Starlight Squall',
    subAr: 'تفادَ المطر الكثيف مع 4 غيوم منقضة!',
    subEn: 'Navigate dense droplets and 4 relentless storm clouds!',
    spawn: { x: 118, y: 270 },
    flowers: [
      { x: 270, y: 150 }, { x: 270, y: 395, kind: 'volcanic' },
      { x: 390, y: 210, kind: 'sunflower' }, { x: 390, y: 340 },
      { x: 520, y: 145 }, { x: 520, y: 270, kind: 'volcanic' }, { x: 520, y: 400 },
      { x: 660, y: 195 }, { x: 660, y: 355, kind: 'sunflower' },
      { x: 790, y: 160, kind: 'volcanic' }, { x: 795, y: 275 }, { x: 790, y: 390 },
    ],
    clouds: [
      { kind: 'rain', x: 290, y: 84, vx: 108, vy: 0, radius: 34 },
      { kind: 'rain', x: 640, y: 106, vx: -105, vy: 0, radius: 34 },
      { kind: 'gray', x: 485, y: 420, vx: 82, vy: -70, radius: 34 },
      { kind: 'gray', x: 745, y: 415, vx: -84, vy: -64, radius: 34 },
    ],
  },
  {
    id: 19, chapter: 4,
    titleAr: 'عتبة بستان الخلود', titleEn: 'Threshold of Dawn',
    subAr: '14 برعماً في لوحة هندسية كبرى قبل المعركة النهائية!',
    subEn: 'Fourteen sacred buds bloom together before the final storm sovereign!',
    spawn: { x: 115, y: 270 },
    flowers: [
      { x: 265, y: 155, kind: 'sunflower' }, { x: 345, y: 145 }, { x: 265, y: 385, kind: 'volcanic' }, { x: 345, y: 395 },
      { x: 420, y: 235 }, { x: 420, y: 315 },
      { x: 525, y: 270, kind: 'sunflower' },
      { x: 625, y: 155, kind: 'volcanic' }, { x: 625, y: 390, kind: 'volcanic' },
      { x: 675, y: 235 }, { x: 675, y: 315 },
      { x: 780, y: 155 }, { x: 805, y: 270, kind: 'sunflower' }, { x: 780, y: 390 },
    ],
    clouds: [
      { kind: 'rain', x: 360, y: 84, vx: 112, vy: 0, radius: 35 },
      { kind: 'rain', x: 720, y: 108, vx: -108, vy: 0, radius: 35 },
      { kind: 'gray', x: 560, y: 430, vx: -88, vy: -72, radius: 34 },
      { kind: 'gray', x: 390, y: 145, vx: 86, vy: 72, radius: 32 },
    ],
  },
  {
    id: 20, chapter: 4, isBoss: true,
    boss: { nameAr: 'زعيم أخير: تاج العاصفة الكبرى', nameEn: 'Final Boss: Tempest Crown', x: 630, y: 270, radius: 56, hp: 6, speed: 104 },
    titleAr: 'تاج العاصفة الكبرى', titleEn: 'Final Boss: Tempest Crown',
    subAr: 'انتصر بـ 6 موجات نور مطهّرة لفتح بستان العالم المفتوح!',
    subEn: 'Strike the Tempest Crown 6 times with radiant loops to unlock Open World!',
    spawn: { x: 115, y: 270 },
    flowers: [
      { x: 265, y: 145, kind: 'sunflower' }, { x: 295, y: 270 }, { x: 265, y: 395, kind: 'volcanic' },
      { x: 435, y: 145, kind: 'volcanic' }, { x: 435, y: 270, kind: 'sunflower' }, { x: 435, y: 395 },
      { x: 615, y: 145 }, { x: 615, y: 395, kind: 'volcanic' },
      { x: 775, y: 165, kind: 'sunflower' }, { x: 790, y: 275 }, { x: 775, y: 385 },
    ],
    clouds: [
      { kind: 'rain', x: 340, y: 82, vx: 115, vy: 0, radius: 35 },
      { kind: 'rain', x: 685, y: 106, vx: -112, vy: 0, radius: 35 },
      { kind: 'gray', x: 530, y: 428, vx: 90, vy: -76, radius: 34 },
    ],
  },
];

function orient(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

export function segmentsIntersect(
  p1: TrailPoint,
  p2: TrailPoint,
  q1: TrailPoint,
  q2: TrailPoint,
): boolean {
  const o1 = orient(p1.x, p1.y, p2.x, p2.y, q1.x, q1.y);
  const o2 = orient(p1.x, p1.y, p2.x, p2.y, q2.x, q2.y);
  const o3 = orient(q1.x, q1.y, q2.x, q2.y, p1.x, p1.y);
  const o4 = orient(q1.x, q1.y, q2.x, q2.y, p2.x, p2.y);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

export function extractClosedTrailLoop(trail: readonly TrailPoint[]): TrailPoint[] | null {
  if (trail.length < 7) return null;
  const n = trail.length;
  const headA = trail[n - 2];
  const headB = trail[n - 1];

  for (let i = n - 6; i >= 0; i--) {
    const segA = trail[i];
    const segB = trail[i + 1];
    if (segmentsIntersect(headA, headB, segA, segB)) {
      return trail.slice(i + 1, n);
    }
    if (Math.hypot(headB.x - segA.x, headB.y - segA.y) <= 18) {
      return trail.slice(i, n);
    }
  }
  return null;
}

export function isPointInPolygon(px: number, py: number, poly: readonly TrailPoint[]): boolean {
  if (poly.length < 3) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function getLoopSizeMultiplier(bloomCount: number): number {
  if (bloomCount >= 10) return 4;
  if (bloomCount >= 6) return 2;
  return 1;
}

export function computeDawnLoopScore(
  bloomedCount: number,
  cloudsRepelled: number,
  streakCount: number,
): number {
  const mult = getLoopSizeMultiplier(bloomedCount);
  const flowerPts = bloomedCount * 25 * mult;
  const cloudPts = cloudsRepelled * 150;
  const streakPts = streakCount > 1 ? 50 * (streakCount - 1) : 0;
  return flowerPts + cloudPts + streakPts;
}
