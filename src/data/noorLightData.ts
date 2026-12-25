export type CourtyardTheme = 'twilight' | 'oasis' | 'sunset' | 'emerald' | 'sapphire' | 'royal';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Blocker {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MirrorConfig {
  id: number;
  x: number;
  y: number;
  startAngle: number;
  solutionAngle: number;
  r: number;
  locked?: boolean;
}

export interface NoorLightLevel {
  id: number;
  titleAr: string;
  titleEn: string;
  theme: CourtyardTheme;
  source: { x: number; y: number; angleDeg: number };
  target: { x: number; y: number; r: number };
  blockers: Blocker[];
  mirrors: MirrorConfig[];
  parMoves: number;
  factAr: string;
  factEn: string;
  xpReward: number;
}

export const NOOR_THEMES: Record<
  CourtyardTheme,
  {
    nameAr: string;
    nameEn: string;
    skyTop: string;
    skyMid: string;
    skyLow: string;
    wall: string;
    tile: string;
    poolTop: string;
    poolBot: string;
    beam: string;
    beamGlow: string;
    accent: string;
  }
> = {
  twilight: {
    nameAr: 'غسق الأندلس',
    nameEn: 'Andalusian Twilight',
    skyTop: '#071324',
    skyMid: '#102d42',
    skyLow: '#1c4452',
    wall: '#243642',
    tile: '#0e4d54',
    poolTop: '#0a3a44',
    poolBot: '#082630',
    beam: '#fff0a8',
    beamGlow: 'rgba(255, 226, 130, 0.28)',
    accent: '#fcca66',
  },
  oasis: {
    nameAr: 'واحة النخيل',
    nameEn: 'Palm Oasis',
    skyTop: '#0b2226',
    skyMid: '#144447',
    skyLow: '#2b6a61',
    wall: '#26423d',
    tile: '#135a4c',
    poolTop: '#0d4a48',
    poolBot: '#072b2a',
    beam: '#fff6be',
    beamGlow: 'rgba(134, 239, 172, 0.28)',
    accent: '#fcca66',
  },
  sunset: {
    nameAr: 'شفق قرطبة',
    nameEn: 'Cordoba Dusk',
    skyTop: '#1d1838',
    skyMid: '#5d2d45',
    skyLow: '#b35c44',
    wall: '#3c2b35',
    tile: '#66343d',
    poolTop: '#3e233b',
    poolBot: '#1d1428',
    beam: '#ffe0a3',
    beamGlow: 'rgba(251, 146, 60, 0.30)',
    accent: '#ffd27d',
  },
  emerald: {
    nameAr: 'قباب الزمرد',
    nameEn: 'Emerald Domes',
    skyTop: '#061c17',
    skyMid: '#0e3c30',
    skyLow: '#195a46',
    wall: '#1d3b32',
    tile: '#0f5c43',
    poolTop: '#0d4435',
    poolBot: '#05221a',
    beam: '#e8ffe0',
    beamGlow: 'rgba(110, 231, 183, 0.28)',
    accent: '#fcca66',
  },
  sapphire: {
    nameAr: 'سماء الفيروز',
    nameEn: 'Sapphire Dome',
    skyTop: '#08122b',
    skyMid: '#142a59',
    skyLow: '#24477f',
    wall: '#1f2f4e',
    tile: '#1a3f72',
    poolTop: '#102d56',
    poolBot: '#081833',
    beam: '#d9f4ff',
    beamGlow: 'rgba(125, 211, 252, 0.30)',
    accent: '#fde08a',
  },
  royal: {
    nameAr: 'قصر الحمراء',
    nameEn: 'Royal Alhambra',
    skyTop: '#1c0f1d',
    skyMid: '#3f1e36',
    skyLow: '#6e343c',
    wall: '#3b242c',
    tile: '#5e2f24',
    poolTop: '#2e1d2e',
    poolBot: '#150d17',
    beam: '#fff3c4',
    beamGlow: 'rgba(252, 202, 102, 0.32)',
    accent: '#fcca66',
  },
};

function norm180(deg: number): number {
  return ((deg % 180) + 180) % 180;
}

/**
 * Computes exact mirror tangent angle (0..180 deg) that reflects ray from `prev` through `curr` toward `next`.
 */
function exactMirrorAngle(prev: Vec2, curr: Vec2, next: Vec2): number {
  const dx1 = curr.x - prev.x;
  const dy1 = curr.y - prev.y;
  const l1 = Math.hypot(dx1, dy1) || 1;
  const dinX = dx1 / l1;
  const dinY = dy1 / l1;

  const dx2 = next.x - curr.x;
  const dy2 = next.y - curr.y;
  const l2 = Math.hypot(dx2, dy2) || 1;
  const doutX = dx2 / l2;
  const doutY = dy2 / l2;

  // Normal bisects -din and dout => dout - din
  let nx = doutX - dinX;
  let ny = doutY - dinY;
  const nl = Math.hypot(nx, ny);
  if (nl < 1e-6) {
    // Straight through — impossible for mirror, fallback perpendicular
    nx = -dinY;
    ny = dinX;
  } else {
    nx /= nl;
    ny /= nl;
  }
  // Tangent is perpendicular to normal: (-ny, nx)
  const tx = -ny;
  const ty = nx;
  return Math.round(norm180((Math.atan2(ty, tx) * 180) / Math.PI));
}

function makeLevel(spec: {
  id: number;
  titleAr: string;
  titleEn: string;
  theme: CourtyardTheme;
  source: Vec2;
  target: Vec2;
  mirrorPts: Vec2[];
  scrambles: number[];
  blockers?: Blocker[];
  parMoves: number;
  factAr: string;
  factEn: string;
  xpReward: number;
}): NoorLightLevel {
  const chain: Vec2[] = [spec.source, ...spec.mirrorPts, spec.target];
  const sDx = chain[1].x - chain[0].x;
  const sDy = chain[1].y - chain[0].y;
  const sourceAngle = (Math.atan2(sDy, sDx) * 180) / Math.PI;

  const mirrors: MirrorConfig[] = spec.mirrorPts.map((pt, i) => {
    const sol = exactMirrorAngle(chain[i], pt, chain[i + 2]);
    const offset = spec.scrambles[i] ?? (i % 2 === 0 ? 25 : -30);
    return {
      id: i + 1,
      x: pt.x,
      y: pt.y,
      solutionAngle: sol,
      startAngle: Math.round(norm180(sol + offset)),
      r: spec.mirrorPts.length >= 5 ? 30 : 34,
    };
  });

  return {
    id: spec.id,
    titleAr: spec.titleAr,
    titleEn: spec.titleEn,
    theme: spec.theme,
    source: { x: spec.source.x, y: spec.source.y, angleDeg: sourceAngle },
    target: { x: spec.target.x, y: spec.target.y, r: 34 },
    blockers: spec.blockers || [],
    mirrors,
    parMoves: spec.parMoves,
    factAr: spec.factAr,
    factEn: spec.factEn,
    xpReward: spec.xpReward,
  };
}

/**
 * 12 physically distinct optical chambers — varying mirror counts (2..5),
 * light origins, target lantern positions, blockers, and courtyard themes.
 */
export const NOOR_LIGHT_LEVELS: NoorLightLevel[] = [
  makeLevel({
    id: 1,
    titleAr: 'القوس الأول',
    titleEn: 'First Arch',
    theme: 'twilight',
    source: { x: 200, y: 170 },
    mirrorPts: [{ x: 630, y: 170 }, { x: 630, y: 470 }],
    target: { x: 1030, y: 470 },
    scrambles: [25, -20],
    parMoves: 6,
    xpReward: 100,
    factAr: 'أثبت ابن الهيثم أن الضوء يسير في خطوط مستقيمة وينعكس بزاوية مساوية لزاوية السقوط.',
    factEn: 'Ibn al-Haytham proved light travels in straight lines and reflects at equal angles.',
  }),
  makeLevel({
    id: 2,
    titleAr: 'حوض المرآة',
    titleEn: 'Mirror Pool',
    theme: 'oasis',
    source: { x: 180, y: 490 },
    mirrorPts: [{ x: 460, y: 210 }, { x: 860, y: 210 }],
    target: { x: 1060, y: 470 },
    scrambles: [-30, 35],
    blockers: [{ x: 620, y: 360, w: 64, h: 170 }],
    parMoves: 8,
    xpReward: 120,
    factAr: 'استُخدمت المرايا النحاسية المصقولة في القصور الأندلسية لتوجيه ضوء النهار إلى الممرات الداخلية.',
    factEn: 'Polished brass mirrors guided sunlight deep into shaded Andalusian courtyard arcades.',
  }),
  makeLevel({
    id: 3,
    titleAr: 'شرفة الغروب',
    titleEn: 'Sunset Balcony',
    theme: 'sunset',
    source: { x: 1080, y: 150 },
    mirrorPts: [{ x: 640, y: 150 }, { x: 420, y: 430 }, { x: 760, y: 490 }],
    target: { x: 1040, y: 330 },
    scrambles: [20, -35, 30],
    parMoves: 10,
    xpReward: 140,
    factAr: 'ينعكس الشعاع الضوئي في اتجاه متناظر حول العمود المقام على سطح المرآة.',
    factEn: 'Every reflected ray forms symmetric incidence and reflection angles around the normal.',
  }),
  makeLevel({
    id: 4,
    titleAr: 'ممر الأعمدة',
    titleEn: 'Colonnade Path',
    theme: 'emerald',
    source: { x: 180, y: 140 },
    mirrorPts: [{ x: 440, y: 140 }, { x: 440, y: 500 }, { x: 860, y: 500 }],
    target: { x: 860, y: 180 },
    scrambles: [-25, 30, -25],
    blockers: [{ x: 615, y: 160, w: 62, h: 240 }],
    parMoves: 11,
    xpReward: 150,
    factAr: 'صمّم معماريو المساجد النوافذ الملونة بحيث تتسلل أشعة الشمس إلى المحراب عند الظهيرة.',
    factEn: 'Mosque architects angled colored clerestory glass so sunlight met the mihrab precisely.',
  }),
  makeLevel({
    id: 5,
    titleAr: 'قبة الفيروز',
    titleEn: 'Sapphire Dome',
    theme: 'sapphire',
    source: { x: 640, y: 100 },
    mirrorPts: [{ x: 340, y: 240 }, { x: 340, y: 500 }, { x: 930, y: 500 }],
    target: { x: 930, y: 210 },
    scrambles: [35, -30, 25],
    blockers: [{ x: 590, y: 280, w: 96, h: 120 }],
    parMoves: 12,
    xpReward: 160,
    factAr: 'وصف ابن الهيثم «الغرفة المظلمة» التي تُسقط صورة معكوسة للعالم عبر فتحة صغيرة.',
    factEn: 'The camera obscura projects an inverted courtyard image through a tiny pinhole.',
  }),
  makeLevel({
    id: 6,
    titleAr: 'زاوية المحراب',
    titleEn: 'Mihrab Zigzag',
    theme: 'royal',
    source: { x: 180, y: 340 },
    mirrorPts: [{ x: 380, y: 140 }, { x: 640, y: 470 }, { x: 880, y: 170 }],
    target: { x: 1080, y: 440 },
    scrambles: [-30, 25, -35],
    parMoves: 12,
    xpReward: 170,
    factAr: 'تميّزت مرايا الفضة المصقولة بقدرة عالية على عكس الضوء بأقل قدر من التشتت.',
    factEn: 'Burnished metal mirrors in medieval optics labs minimized scatter and preserved brightness.',
  }),
  makeLevel({
    id: 7,
    titleAr: 'رباعية الفناء',
    titleEn: 'Four-Mirror Court',
    theme: 'twilight',
    source: { x: 180, y: 150 },
    mirrorPts: [
      { x: 420, y: 150 },
      { x: 420, y: 490 },
      { x: 760, y: 490 },
      { x: 760, y: 200 },
    ],
    target: { x: 1060, y: 200 },
    scrambles: [30, -25, 35, -20],
    blockers: [{ x: 560, y: 250, w: 58, h: 170 }],
    parMoves: 14,
    xpReward: 190,
    factAr: 'بأربع مرايا فقط يمكنك بناء مسار متعرج يلف حول أي حاجز معماري بدقة متناهية.',
    factEn: 'With four angled mirrors, a single beam can weave around solid stone obstacles.',
  }),
  makeLevel({
    id: 8,
    titleAr: 'نجمة سمرقند',
    titleEn: 'Samarkand Star',
    theme: 'sapphire',
    source: { x: 220, y: 500 },
    mirrorPts: [
      { x: 520, y: 500 },
      { x: 340, y: 170 },
      { x: 840, y: 170 },
      { x: 690, y: 480 },
    ],
    target: { x: 1060, y: 480 },
    scrambles: [-35, 30, -25, 30],
    parMoves: 15,
    xpReward: 200,
    factAr: 'اعتمد مرصد سمرقند على فتحات ضوئية موجهة لحساب ميل محور الأرض بدقة الثانية القوسية.',
    factEn: 'Samarkand Observatory used precisely aimed light apertures to measure Earth’s axial tilt.',
  }),
  makeLevel({
    id: 9,
    titleAr: 'نور الواحة',
    titleEn: 'Oasis Crossing',
    theme: 'oasis',
    source: { x: 1080, y: 500 },
    mirrorPts: [
      { x: 840, y: 210 },
      { x: 560, y: 210 },
      { x: 560, y: 470 },
      { x: 300, y: 470 },
    ],
    target: { x: 220, y: 170 },
    scrambles: [25, -35, 25, -30],
    blockers: [{ x: 690, y: 310, w: 72, h: 160 }],
    parMoves: 16,
    xpReward: 210,
    factAr: 'تُضاعف برك الماء الهادئة إضاءة الأفنية ليلاً عبر الانعكاس السطحي للفوانيس.',
    factEn: 'Still courtyard reflection pools amplify lantern glow softly across surrounding arches.',
  }),
  makeLevel({
    id: 10,
    titleAr: 'برج المراقبة',
    titleEn: 'Watchtower Beam',
    theme: 'sunset',
    source: { x: 180, y: 220 },
    mirrorPts: [
      { x: 460, y: 220 },
      { x: 460, y: 500 },
      { x: 700, y: 320 },
      { x: 960, y: 500 },
    ],
    target: { x: 960, y: 160 },
    scrambles: [-30, 35, -25, 35],
    blockers: [{ x: 260, y: 380, w: 120, h: 52 }, { x: 780, y: 190, w: 68, h: 120 }],
    parMoves: 16,
    xpReward: 220,
    factAr: 'أُقيمت منارات السواحل الإسلامية بتصاميم عاكسة تنقل إشارات النور إلى السفن البعيدة.',
    factEn: 'Historic coastal lighthouses used angled reflectors to project guiding signals seaward.',
  }),
  makeLevel({
    id: 11,
    titleAr: 'موشور الزمرد',
    titleEn: 'Emerald Prism',
    theme: 'emerald',
    source: { x: 640, y: 540 },
    mirrorPts: [
      { x: 300, y: 400 },
      { x: 300, y: 140 },
      { x: 640, y: 260 },
      { x: 980, y: 140 },
    ],
    target: { x: 980, y: 490 },
    scrambles: [30, -35, 30, -25],
    blockers: [{ x: 455, y: 260, w: 56, h: 140 }, { x: 765, y: 260, w: 56, h: 140 }],
    parMoves: 18,
    xpReward: 240,
    factAr: 'يُعد «كتاب المناظر» لابن الهيثم المرجع الأول في تفسير الانعكاس والانكسار وظاهرة قوس قزح.',
    factEn: 'Ibn al-Haytham’s Book of Optics explained reflection, refraction, and rainbow arcs.',
  }),
  makeLevel({
    id: 12,
    titleAr: 'تحفة الأنوار الخماسية',
    titleEn: 'Five-Mirror Masterpiece',
    theme: 'royal',
    source: { x: 170, y: 470 },
    mirrorPts: [
      { x: 310, y: 180 },
      { x: 540, y: 180 },
      { x: 540, y: 490 },
      { x: 820, y: 490 },
      { x: 820, y: 165 },
    ],
    target: { x: 1085, y: 310 },
    scrambles: [-30, 35, -30, 25, -35],
    blockers: [{ x: 395, y: 290, w: 56, h: 200 }, { x: 655, y: 145, w: 58, h: 200 }],
    parMoves: 20,
    xpReward: 300,
    factAr: 'تحتاج شبكة المرايا الخماسية إلى ضبط زاوية كل مرآة لأن أي انحراف بسيط يتضاعف عبر المسار!',
    factEn: 'In a five-mirror maze, a tiny 2° tilt compounds dramatically across every subsequent bounce.',
  }),
  makeLevel({
    id: 13,
    titleAr: 'نافورة الشمال',
    titleEn: 'Northern Fountain',
    theme: 'oasis',
    source: { x: 640, y: 110 },
    mirrorPts: [{ x: 420, y: 260 }, { x: 860, y: 260 }, { x: 640, y: 490 }],
    target: { x: 240, y: 490 },
    scrambles: [28, -32, 24],
    blockers: [{ x: 610, y: 315, w: 60, h: 110 }],
    parMoves: 11,
    xpReward: 160,
    factAr: 'ينتقل الشعاع الضوئي عبر أقصر مسار هندسي بين نقطتي البداية والنهاية (مبدأ فيرما).',
    factEn: 'Light follows the shortest optical path between reflection points (principle of least time).',
  }),
  makeLevel({
    id: 14,
    titleAr: 'مئذنة الفجر',
    titleEn: 'Dawn Minaret',
    theme: 'sunset',
    source: { x: 170, y: 500 },
    mirrorPts: [{ x: 170, y: 160 }, { x: 540, y: 160 }, { x: 540, y: 420 }],
    target: { x: 1050, y: 420 },
    scrambles: [-24, 30, -28],
    blockers: [{ x: 320, y: 250, w: 72, h: 190 }],
    parMoves: 11,
    xpReward: 170,
    factAr: 'زاوية الانعكاس ثابتة بغض النظر عن لون الضوء، لكن الانكسار يختلف باختلاف الطول الموجي.',
    factEn: 'Mirror reflection angles stay identical for every color of light.',
  }),
  makeLevel({
    id: 15,
    titleAr: 'رواق النجوم',
    titleEn: 'Starlight Arcade',
    theme: 'sapphire',
    source: { x: 1090, y: 480 },
    mirrorPts: [{ x: 1090, y: 150 }, { x: 740, y: 150 }, { x: 520, y: 470 }, { x: 240, y: 470 }],
    target: { x: 240, y: 180 },
    scrambles: [32, -26, 28, -32],
    blockers: [{ x: 840, y: 260, w: 70, h: 170 }],
    parMoves: 14,
    xpReward: 190,
    factAr: 'صمّم الفلكيون المرايا المقعرة لتركيز ضوء النجوم البعيدة في بؤرة واحدة واضحة.',
    factEn: 'Curved mirrors focus distant starlight neatly into a single luminous focal point.',
  }),
  makeLevel({
    id: 16,
    titleAr: 'بهو الريحان',
    titleEn: 'Basil Court',
    theme: 'emerald',
    source: { x: 190, y: 200 },
    mirrorPts: [{ x: 500, y: 480 }, { x: 780, y: 170 }, { x: 1030, y: 460 }],
    target: { x: 640, y: 460 },
    scrambles: [-30, 35, -24],
    blockers: [{ x: 470, y: 170, w: 66, h: 120 }],
    parMoves: 12,
    xpReward: 180,
    factAr: 'كلما كان سطح المرآة أنعم وأكثر استواءً، قلّ تشتت الضوء وزادت حدة الصورة المنعكسة.',
    factEn: 'Smoother polished surfaces minimize scattering and produce razor-sharp reflections.',
  }),
  makeLevel({
    id: 17,
    titleAr: 'بوابة قرطبة',
    titleEn: 'Cordoba Gate',
    theme: 'royal',
    source: { x: 1060, y: 220 },
    mirrorPts: [{ x: 780, y: 220 }, { x: 780, y: 490 }, { x: 460, y: 490 }, { x: 460, y: 190 }],
    target: { x: 190, y: 190 },
    scrambles: [25, -35, 30, -25],
    blockers: [{ x: 590, y: 260, w: 64, h: 150 }],
    parMoves: 15,
    xpReward: 210,
    factAr: 'تسمح المرايا المتوازية بإنشاء انعكاسات متكررة لا نهائية داخل القاعات المزخرفة.',
    factEn: 'Facing parallel mirrors create shimmering infinite corridors of repeated light.',
  }),
  makeLevel({
    id: 18,
    titleAr: 'انعكاس السحاب',
    titleEn: 'Cloud Reflection',
    theme: 'twilight',
    source: { x: 200, y: 140 },
    mirrorPts: [{ x: 480, y: 140 }, { x: 300, y: 470 }, { x: 700, y: 470 }, { x: 960, y: 180 }],
    target: { x: 1080, y: 480 },
    scrambles: [-28, 32, -26, 30],
    blockers: [{ x: 565, y: 220, w: 80, h: 110 }],
    parMoves: 16,
    xpReward: 220,
    factAr: 'استخدم البحارة المرايا في آلة السدس لقياس ارتفاع الشمس فوق الأفق وتحديد الموقع.',
    factEn: 'Mariners used paired mirrors in sextants to measure the sun’s angle above the horizon.',
  }),
  makeLevel({
    id: 19,
    titleAr: 'الدرج المضيء',
    titleEn: 'Luminous Stairway',
    theme: 'oasis',
    source: { x: 180, y: 500 },
    mirrorPts: [
      { x: 340, y: 500 },
      { x: 340, y: 340 },
      { x: 580, y: 340 },
      { x: 580, y: 180 },
      { x: 900, y: 180 },
    ],
    target: { x: 900, y: 490 },
    scrambles: [25, -30, 28, -24, 32],
    parMoves: 18,
    xpReward: 250,
    factAr: 'تعمل الألياف البصرية الحديثة بنفس مبدأ الارتداد المتكرر للضوء داخل ممر ضيق.',
    factEn: 'Modern fiber-optic cables guide light using continuous internal bounces like a mirror maze.',
  }),
  makeLevel({
    id: 20,
    titleAr: 'شراع النور',
    titleEn: 'Sail of Light',
    theme: 'sapphire',
    source: { x: 640, y: 520 },
    mirrorPts: [{ x: 260, y: 330 }, { x: 640, y: 140 }, { x: 1020, y: 330 }, { x: 840, y: 500 }],
    target: { x: 460, y: 500 },
    scrambles: [-32, 26, -34, 24],
    blockers: [{ x: 590, y: 270, w: 100, h: 110 }],
    parMoves: 16,
    xpReward: 240,
    factAr: 'إن تناسق الشكل المعيّن يسمح للضوء بالدوران حول الفناء بأربع مرايا متناظرة.',
    factEn: 'Symmetric diamond geometries bounce rays harmoniously around a central stone pillar.',
  }),
  makeLevel({
    id: 21,
    titleAr: 'مقصورة السفير',
    titleEn: 'Ambassador Chamber',
    theme: 'sunset',
    source: { x: 170, y: 330 },
    mirrorPts: [
      { x: 350, y: 140 },
      { x: 350, y: 490 },
      { x: 640, y: 490 },
      { x: 640, y: 150 },
      { x: 960, y: 150 },
    ],
    target: { x: 960, y: 480 },
    scrambles: [30, -28, 34, -30, 26],
    blockers: [{ x: 470, y: 240, w: 62, h: 180 }, { x: 760, y: 270, w: 62, h: 180 }],
    parMoves: 19,
    xpReward: 270,
    factAr: 'في قاعة السفراء بغرناطة، تنسج النوافذ العليا إضاءة هندسية متغيرة طوال النهار.',
    factEn: 'Clerestory lattices in Granada cast shifting geometric daylight across stucco halls.',
  }),
  makeLevel({
    id: 22,
    titleAr: 'مرآة القمر',
    titleEn: 'Moonlit Mirror',
    theme: 'emerald',
    source: { x: 1090, y: 150 },
    mirrorPts: [
      { x: 900, y: 490 },
      { x: 650, y: 210 },
      { x: 420, y: 490 },
      { x: 200, y: 190 },
    ],
    target: { x: 440, y: 150 },
    scrambles: [-30, 32, -26, 30],
    blockers: [{ x: 745, y: 130, w: 50, h: 120 }, { x: 510, y: 380, w: 56, h: 140 }],
    parMoves: 17,
    xpReward: 250,
    factAr: 'ضوء القمر ليس سوى ضوء شمس منعكس عن سطحه المغبر نحو الأرض ليلاً.',
    factEn: 'Moonlight is actually sunlight gently reflected back toward Earth from lunar dust.',
  }),
  makeLevel({
    id: 23,
    titleAr: 'عقد اللؤلؤ',
    titleEn: 'Pearl Necklace',
    theme: 'royal',
    source: { x: 180, y: 160 },
    mirrorPts: [
      { x: 420, y: 160 },
      { x: 640, y: 490 },
      { x: 860, y: 160 },
      { x: 1060, y: 320 },
      { x: 920, y: 510 },
    ],
    target: { x: 240, y: 510 },
    scrambles: [28, -32, 24, -30, 26],
    parMoves: 19,
    xpReward: 280,
    factAr: 'عند كل انعكاس، تنقسم زاوية الشعاعين الساقط والمنعكس تماماً بواسطة العمود القائم على المرآة.',
    factEn: 'The mirror normal always cleanly bisects the angle between incoming and outgoing rays.',
  }),
  makeLevel({
    id: 24,
    titleAr: 'متاهة الزمرد',
    titleEn: 'Emerald Labyrinth',
    theme: 'emerald',
    source: { x: 180, y: 490 },
    mirrorPts: [
      { x: 300, y: 150 },
      { x: 520, y: 150 },
      { x: 520, y: 470 },
      { x: 760, y: 470 },
      { x: 760, y: 150 },
    ],
    target: { x: 1080, y: 150 },
    scrambles: [-26, 30, -34, 28, -24],
    blockers: [{ x: 380, y: 260, w: 62, h: 210 }, { x: 615, y: 160, w: 62, h: 210 }, { x: 880, y: 260, w: 62, h: 190 }],
    parMoves: 20,
    xpReward: 300,
    factAr: 'استعمل المهندسون فتحات الضوء المتتابعة لإضاءة الدهاليز الحجرية دون مصابيح.',
    factEn: 'Stepped reflector shafts carried natural daylight deep into stone passageways.',
  }),
  makeLevel({
    id: 25,
    titleAr: 'شروق سقطرى',
    titleEn: 'Socotra Sunrise',
    theme: 'sunset',
    source: { x: 1080, y: 490 },
    mirrorPts: [
      { x: 860, y: 490 },
      { x: 860, y: 180 },
      { x: 560, y: 180 },
      { x: 560, y: 470 },
      { x: 260, y: 470 },
    ],
    target: { x: 260, y: 150 },
    scrambles: [32, -26, 30, -32, 24],
    blockers: [{ x: 685, y: 280, w: 72, h: 190 }, { x: 375, y: 200, w: 72, h: 190 }],
    parMoves: 20,
    xpReward: 310,
    factAr: 'عند شروق الشمس بزاوية منخفضة، تصبح انعكاسات سطح البحر أكثر إشراقاً وامتداداً.',
    factEn: 'At low sunrise angles, grazing water reflections grow brilliantly intense.',
  }),
  makeLevel({
    id: 26,
    titleAr: 'مرصد مراغة',
    titleEn: 'Maragha Sightline',
    theme: 'sapphire',
    source: { x: 640, y: 100 },
    mirrorPts: [
      { x: 260, y: 180 },
      { x: 260, y: 490 },
      { x: 640, y: 360 },
      { x: 1020, y: 490 },
      { x: 1020, y: 180 },
    ],
    target: { x: 820, y: 110 },
    scrambles: [-30, 26, -30, 32, -28],
    blockers: [{ x: 420, y: 230, w: 68, h: 110 }, { x: 785, y: 230, w: 68, h: 110 }],
    parMoves: 21,
    xpReward: 320,
    factAr: 'سجّلت مراصد مراغة مسارات القمر والكواكب على مدى اثني عشر عاماً متواصلة.',
    factEn: 'Maragha Observatory kept unbroken lunar and planetary logs for twelve years.',
  }),
  makeLevel({
    id: 27,
    titleAr: 'النور السداسي',
    titleEn: 'Six-Mirror Sanctuary',
    theme: 'twilight',
    source: { x: 160, y: 150 },
    mirrorPts: [
      { x: 320, y: 150 },
      { x: 320, y: 490 },
      { x: 520, y: 490 },
      { x: 520, y: 160 },
      { x: 760, y: 160 },
      { x: 760, y: 490 },
    ],
    target: { x: 1080, y: 490 },
    scrambles: [26, -30, 28, -26, 32, -28],
    blockers: [{ x: 400, y: 250, w: 50, h: 190 }, { x: 615, y: 250, w: 50, h: 190 }, { x: 860, y: 220, w: 64, h: 190 }],
    parMoves: 24,
    xpReward: 350,
    factAr: 'تختبر القاعات السداسية الدقة المتناهية في محاذاة كل زاوية دون أي هامش خطأ.',
    factEn: 'Six-mirror chains reward patient, exact alignment from the very first bounce.',
  }),
  makeLevel({
    id: 28,
    titleAr: 'عقد الحمراء',
    titleEn: 'Alhambra Archway',
    theme: 'royal',
    source: { x: 1090, y: 310 },
    mirrorPts: [
      { x: 910, y: 145 },
      { x: 640, y: 145 },
      { x: 640, y: 490 },
      { x: 410, y: 490 },
      { x: 220, y: 310 },
      { x: 410, y: 150 },
    ],
    target: { x: 540, y: 320 },
    scrambles: [-28, 34, -26, 30, -32, 24],
    parMoves: 24,
    xpReward: 360,
    factAr: 'تتناغم الأقواس الدائرية والمدببة في عمارة الحمراء مع انعكاس الماء الساكن.',
    factEn: 'Harmonious arches in the Alhambra double visually across mirror-still pools.',
  }),
  makeLevel({
    id: 29,
    titleAr: 'تقاطع القوافل',
    titleEn: 'Caravan Crossroads',
    theme: 'oasis',
    source: { x: 180, y: 320 },
    mirrorPts: [
      { x: 350, y: 490 },
      { x: 640, y: 490 },
      { x: 920, y: 490 },
      { x: 920, y: 160 },
      { x: 640, y: 160 },
      { x: 350, y: 160 },
    ],
    target: { x: 640, y: 330 },
    scrambles: [30, -24, 32, -28, 26, -34],
    blockers: [{ x: 470, y: 270, w: 72, h: 120 }],
    parMoves: 25,
    xpReward: 380,
    factAr: 'يعبر الشعاع في هذه القاعة محيط الفناء كاملاً ليصل إلى الفانوس في القلب!',
    factEn: 'The golden beam circles the entire courtyard perimeter before striking the heart lantern!',
  }),
  makeLevel({
    id: 30,
    titleAr: 'التاج الأعظم للضياء',
    titleEn: 'Grand Crown of Light',
    theme: 'royal',
    source: { x: 640, y: 530 },
    mirrorPts: [
      { x: 240, y: 460 },
      { x: 180, y: 180 },
      { x: 470, y: 140 },
      { x: 640, y: 320 },
      { x: 840, y: 140 },
      { x: 1080, y: 240 },
    ],
    target: { x: 960, y: 495 },
    scrambles: [-32, 28, -34, 30, -26, 32],
    blockers: [{ x: 365, y: 265, w: 62, h: 145 }, { x: 785, y: 295, w: 62, h: 145 }],
    parMoves: 26,
    xpReward: 450,
    factAr: 'أتممت أعظم قاعات نور الضياء — تحفة هندسية من ست مرايا متكاملة!',
    factEn: 'The crowning six-mirror sanctuary celebrating pure geometric optics mastery!',
  }),
];

/**
 * Deterministic daily puzzle based on today's date (YYYY-MM-DD).
 */
export function getDailyPuzzle(): { dateKey: string; level: NoorLightLevel } {
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const hash = dateKey.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const base = NOOR_LIGHT_LEVELS[Math.abs(hash) % NOOR_LIGHT_LEVELS.length];
  const themes: CourtyardTheme[] = ['twilight', 'oasis', 'sunset', 'emerald', 'sapphire', 'royal'];
  const theme = themes[Math.abs(hash + 3) % themes.length];
  return {
    dateKey,
    level: {
      ...base,
      id: 99,
      theme,
      titleAr: 'تحدي اليوم الفلكي',
      titleEn: 'Daily Star Challenge',
      xpReward: 250,
      mirrors: base.mirrors.map((m, idx) => ({
        ...m,
        startAngle: Math.round(norm180(m.solutionAngle + (idx % 2 === 0 ? 40 : -35))),
      })),
    },
  };
}
