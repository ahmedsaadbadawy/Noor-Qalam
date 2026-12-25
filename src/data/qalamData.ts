export type ArchType =
  | 'mihrab'
  | 'rounded'
  | 'oval'
  | 'horseshoe'
  | 'circle'
  | 'octagon'
  | 'hexagon'
  | 'diamond';

export type BorderStyleType = 'dashed' | 'double' | 'solid' | 'none';
export type PatternType = 'lattice' | 'stars' | 'honeycomb' | 'waves' | 'none';

export interface QalamShapeDef {
  id: string;
  nameAr: string;
  nameEn: string;
  viewBox: string;
  path: string;
  extraPath?: string;
}

export interface QalamTheme {
  id: string;
  labelAr: string;
  labelEn: string;
  bg: string;
  textColor: string;
  frameColor: string;
}

export interface QalamTemplate {
  id: string;
  titleAr: string;
  titleEn: string;
  phrase: string;
  accent: string;
  arch: ArchType;
  themeId: string;
  script: 'Amiri' | 'Cairo';
  pattern?: PatternType;
  shapeId?: string;
}

export type LetterGroup = 'all' | 'g1' | 'g2' | 'g3' | 'g4';

export interface QalamLesson {
  glyph: string;
  nameAr: string;
  nameEn: string;
  sound: string;
  group: Exclude<LetterGroup, 'all'>;
  nuqtasThuluth: number;
  nuqtasNaskh: number;
  strokes: number;
  difficultyAr: string;
  difficultyEn: string;
  descAr: string;
  descEn: string;
  stepsAr: string[];
  stepsEn: string[];
  tipAr: string;
  tipEn: string;
}

export const QALAM_ARCH_FRAMES: Array<{ id: ArchType; ar: string; en: string }> = [
  { id: 'mihrab', ar: 'محراب مدبب', en: 'Mihrab Arch' },
  { id: 'horseshoe', ar: 'قوس أندلسي', en: 'Andalusian Arch' },
  { id: 'rounded', ar: 'قوس ناعم', en: 'Rounded Frame' },
  { id: 'oval', ar: 'بيضاوي مذهّب', en: 'Gilded Oval' },
  { id: 'circle', ar: 'شمسة دائرية', en: 'Shamsa Circle' },
  { id: 'octagon', ar: 'مثمّن هندسي', en: 'Octagon Seal' },
  { id: 'hexagon', ar: 'سداسي إسلامي', en: 'Hexagon Frame' },
  { id: 'diamond', ar: 'معيّن ملكي', en: 'Royal Diamond' },
];

export const QALAM_PATTERNS: Array<{ id: PatternType; ar: string; en: string }> = [
  { id: 'lattice', ar: 'معينات', en: 'Lattice' },
  { id: 'stars', ar: 'نجوم ثمانية', en: '8-Point Stars' },
  { id: 'honeycomb', ar: 'خلايا سداسية', en: 'Honeycomb' },
  { id: 'waves', ar: 'أمواج أندلسية', en: 'Waves' },
  { id: 'none', ar: 'بدون نقش', en: 'Solid' },
];

export const QALAM_SHAPES: QalamShapeDef[] = [
  {
    id: 'star8',
    nameAr: 'نجمة ثمانية',
    nameEn: '8-Point Star',
    viewBox: '0 0 100 100',
    path: 'M50 4 L63 24 L86 14 L76 37 L96 50 L76 63 L86 86 L63 76 L50 96 L37 76 L14 86 L24 63 L4 50 L24 37 L14 14 L37 24 Z',
  },
  {
    id: 'rub-el-hizb',
    nameAr: 'ربع الحزب',
    nameEn: 'Rub el Hizb',
    viewBox: '0 0 100 100',
    path: 'M20 20 H80 V80 H20 Z',
    extraPath: 'M50 8 L92 50 L50 92 L8 50 Z',
  },
  {
    id: 'crescent',
    nameAr: 'هلال',
    nameEn: 'Crescent',
    viewBox: '0 0 100 100',
    path: 'M65 14 A38 38 0 1 0 65 86 A29 29 0 1 1 65 14 Z',
  },
  {
    id: 'star5',
    nameAr: 'نجمة خماسية',
    nameEn: 'Star',
    viewBox: '0 0 100 100',
    path: 'M50 8 L62 36 L93 38 L69 58 L77 88 L50 72 L23 88 L31 58 L7 38 L38 36 Z',
  },
  {
    id: 'diamond',
    nameAr: 'ماسة',
    nameEn: 'Diamond',
    viewBox: '0 0 100 100',
    path: 'M50 6 L88 50 L50 94 L12 50 Z',
    extraPath: 'M50 22 L72 50 L50 78 L28 50 Z',
  },
  {
    id: 'lotus',
    nameAr: 'زهرة أندلسية',
    nameEn: 'Lotus Rosette',
    viewBox: '0 0 100 100',
    path: 'M50 10 C62 24 62 42 50 56 C38 42 38 24 50 10 Z M20 34 C36 32 50 42 50 58 C34 58 22 48 20 34 Z M80 34 C64 32 50 42 50 58 C66 58 78 48 80 34 Z',
    extraPath: 'M32 76 C44 66 56 66 68 76 C58 88 42 88 32 76 Z',
  },
  {
    id: 'lantern',
    nameAr: 'فانوس',
    nameEn: 'Lantern',
    viewBox: '0 0 100 100',
    path: 'M42 8 H58 V16 H42 Z M32 22 H68 L76 46 L62 84 H38 L24 46 Z M34 90 H66',
  },
  {
    id: 'dome',
    nameAr: 'قبة',
    nameEn: 'Dome',
    viewBox: '0 0 100 100',
    path: 'M50 10 C55 24 82 32 82 64 V86 H18 V64 C18 32 45 24 50 10 Z',
  },
  {
    id: 'arch-ornament',
    nameAr: 'قوس زخرفي',
    nameEn: 'Arch Scroll',
    viewBox: '0 0 100 100',
    path: 'M12 78 C22 26 42 18 50 10 C58 18 78 26 88 78 L78 82 C69 40 56 30 50 24 C44 30 31 40 22 82 Z',
  },
  {
    id: 'divider',
    nameAr: 'فاصل هندسي',
    nameEn: 'Divider Line',
    viewBox: '0 0 100 100',
    path: 'M4 50 H36 L50 36 L64 50 H96 M64 50 L50 64 L36 50',
  },
  {
    id: 'ring',
    nameAr: 'هالة شمسية',
    nameEn: 'Sun Ring',
    viewBox: '0 0 100 100',
    path: 'M50 12 A38 38 0 1 0 50 88 A38 38 0 1 0 50 12 Z',
    extraPath: 'M50 24 A26 26 0 1 0 50 76 A26 26 0 1 0 50 24 Z',
  },
  {
    id: 'droplet',
    nameAr: 'قطرة نور',
    nameEn: 'Drop',
    viewBox: '0 0 100 100',
    path: 'M50 8 C66 36 82 50 82 66 A32 32 0 1 1 18 66 C18 50 34 36 50 8 Z',
  },
  {
    id: 'crown',
    nameAr: 'تاج',
    nameEn: 'Crown',
    viewBox: '0 0 100 100',
    path: 'M12 76 L18 30 L38 50 L50 22 L62 50 L82 30 L88 76 Z',
  },
  {
    id: 'qalam-nib',
    nameAr: 'سن قلم',
    nameEn: 'Reed Nib',
    viewBox: '0 0 100 100',
    path: 'M50 8 L78 58 L62 90 H38 L22 58 Z M50 10 V54',
  },
  {
    id: 'hexagon-badge',
    nameAr: 'وسام سداسي',
    nameEn: 'Hex Badge',
    viewBox: '0 0 100 100',
    path: 'M50 6 L88 28 V72 L50 94 L12 72 V28 Z',
  },
  {
    id: 'heart-leaf',
    nameAr: 'ورقة توريق',
    nameEn: 'Arabesque Leaf',
    viewBox: '0 0 100 100',
    path: 'M50 88 C14 64 12 34 32 22 C44 14 50 26 50 26 C50 26 56 14 68 22 C88 34 86 64 50 88 Z',
  },
];

export const LETTER_GROUPS: { id: LetterGroup; ar: string; en: string }[] = [
  { id: 'all', ar: 'الكل (28)', en: 'All (28)' },
  { id: 'g1', ar: 'أ – خ', en: 'ا – خ' },
  { id: 'g2', ar: 'د – ض', en: 'د – ض' },
  { id: 'g3', ar: 'ط – ق', en: 'ط – ق' },
  { id: 'g4', ar: 'ك – ي', en: 'ك – ي' },
];

export const QALAM_PHRASES: string[] = [
  'نور على نور',
  'سبحان الله',
  'الحمد لله',
  'بسم الله',
  'العلم نور',
  'السلام عليكم',
  'إقرأ باسم ربك',
  'الحكمة ضالة المؤمن',
  'من جدّ وجد',
  'الصبر مفتاح الفرج',
  'رفقاً بالقلوب',
  'بالعزيمة نرتقي',
  'خير جليس كتاب',
  'جمال الخط أدب',
  'اطلبوا العلم',
  'اللهم بارك',
  'السلام والوئام',
  'على قدر أهل العزم',
  'الإحسان نور',
  'يا حي يا قيوم',
  'وما توفيقي إلا بالله',
  'فصبر جميل',
];

export const QALAM_ACCENTS: string[] = [
  '✦', '۞', '❖', '❀', '✧', '❋', '❂', '❈', '✤', '✺', '✵', '❁',
  '❧', '❦', '◈', '◇', '☾', '☼', 'ـَ', 'ـُ', 'ـِ', 'ـّ', 'ـْ', 'ـً',
];

export const QALAM_THEMES: QalamTheme[] = [
  { id: 'emerald', labelAr: 'زمردي أندلسي', labelEn: 'Emerald', bg: '#004043', textColor: '#fcca66', frameColor: '#d2a444' },
  { id: 'indigo', labelAr: 'نيلي سماوي', labelEn: 'Indigo', bg: '#1e2c4a', textColor: '#f8e3a8', frameColor: '#c9a24b' },
  { id: 'gold', labelAr: 'عاجي مذهّب', labelEn: 'Ivory Gold', bg: '#f7f1e1', textColor: '#5c3f00', frameColor: '#b5872f' },
  { id: 'saffron', labelAr: 'زعفراني قرمزي', labelEn: 'Saffron', bg: '#5a221c', textColor: '#ffe09b', frameColor: '#d2a444' },
  { id: 'obsidian', labelAr: 'فحمي ملكي', labelEn: 'Obsidian', bg: '#161b22', textColor: '#e8c468', frameColor: '#c49b3e' },
  { id: 'olive', labelAr: 'زيتوني قرطبي', labelEn: 'Cordoba Olive', bg: '#2c3a27', textColor: '#f5e1a4', frameColor: '#cba24d' },
  { id: 'turquoise', labelAr: 'فيروزي إزنيق', labelEn: 'Iznik Teal', bg: '#0c4a5e', textColor: '#fef3c7', frameColor: '#7dd3fc' },
  { id: 'plum', labelAr: 'أرجواني دمشقي', labelEn: 'Damask Plum', bg: '#3b1c47', textColor: '#fcca66', frameColor: '#e879f9' },
  { id: 'midnight', labelAr: 'كحلي ليلي', labelEn: 'Midnight', bg: '#0b1630', textColor: '#fde68a', frameColor: '#fbbf24' },
  { id: 'sand', labelAr: 'رملي دافئ', labelEn: 'Desert Sand', bg: '#efe2c6', textColor: '#3b240b', frameColor: '#926625' },
];

export const QALAM_TEMPLATES: QalamTemplate[] = [
  { id: 't1', titleAr: 'محراب النور', titleEn: 'Mihrab of Light', phrase: 'نور على نور', accent: '۞', arch: 'mihrab', themeId: 'emerald', script: 'Amiri', pattern: 'lattice', shapeId: 'star8' },
  { id: 't2', titleAr: 'حكمة العلم', titleEn: 'Light of Knowledge', phrase: 'العلم نور', accent: '✦', arch: 'rounded', themeId: 'indigo', script: 'Amiri', pattern: 'stars', shapeId: 'crescent' },
  { id: 't3', titleAr: 'بوابة السلام', titleEn: 'Gate of Peace', phrase: 'السلام عليكم', accent: '❖', arch: 'oval', themeId: 'gold', script: 'Amiri', pattern: 'lattice', shapeId: 'divider' },
  { id: 't4', titleAr: 'لوحة الصبر', titleEn: 'Patience Plate', phrase: 'الصبر مفتاح الفرج', accent: '❀', arch: 'horseshoe', themeId: 'saffron', script: 'Amiri', pattern: 'waves', shapeId: 'lotus' },
  { id: 't5', titleAr: 'تأمل القمر', titleEn: 'Midnight Study', phrase: 'سبحان الله', accent: '✧', arch: 'circle', themeId: 'obsidian', script: 'Amiri', pattern: 'stars', shapeId: 'ring' },
  { id: 't6', titleAr: 'مكتبة قرطبة', titleEn: 'Cordoba Library', phrase: 'خير جليس كتاب', accent: '❋', arch: 'octagon', themeId: 'olive', script: 'Amiri', pattern: 'honeycomb', shapeId: 'rub-el-hizb' },
  { id: 't7', titleAr: 'عزيمة البدايات', titleEn: 'Resolve Motto', phrase: 'من جدّ وجد', accent: '✦', arch: 'rounded', themeId: 'emerald', script: 'Cairo', pattern: 'lattice', shapeId: 'qalam-nib' },
  { id: 't8', titleAr: 'الخط والأدب', titleEn: 'Art of Script', phrase: 'جمال الخط أدب', accent: '۞', arch: 'hexagon', themeId: 'gold', script: 'Amiri', pattern: 'honeycomb', shapeId: 'diamond' },
  { id: 't9', titleAr: 'ليالي إزنيق', titleEn: 'Iznik Nights', phrase: 'الحمد لله', accent: '❂', arch: 'horseshoe', themeId: 'turquoise', script: 'Amiri', pattern: 'stars', shapeId: 'lantern' },
  { id: 't10', titleAr: 'ختم دمشق', titleEn: 'Damask Seal', phrase: 'رفقاً بالقلوب', accent: '✤', arch: 'diamond', themeId: 'plum', script: 'Amiri', pattern: 'lattice', shapeId: 'heart-leaf' },
  { id: 't11', titleAr: 'إشراقة السماء', titleEn: 'Celestial Verse', phrase: 'الإحسان نور', accent: '✵', arch: 'circle', themeId: 'midnight', script: 'Amiri', pattern: 'stars', shapeId: 'dome' },
  { id: 't12', titleAr: 'رمال الحكمة', titleEn: 'Dunes of Wisdom', phrase: 'فصبر جميل', accent: '❖', arch: 'mihrab', themeId: 'sand', script: 'Amiri', pattern: 'waves', shapeId: 'arch-ornament' },
];

// All 28 standard Arabic letters in traditional Abjad/Hijai order
export const QALAM_LESSONS: QalamLesson[] = [
  {
    glyph: 'ا', nameAr: 'الألف', nameEn: 'Alif', sound: 'ā', group: 'g1', nuqtasThuluth: 7, nuqtasNaskh: 5, strokes: 2,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'عمود الميزان الأول في الخط العربي، يُقاس بارتفاع سبع نقط في الثلث وخمس في النسخ.',
    descEn: 'The primary vertical measure in Arabic calligraphy, standing 7 nuqtas tall in Thuluth and 5 in Naskh.',
    stepsAr: ['ابدأ بترويس علوي صغير بزاوية 45°.', 'انزل بسحبة مستقيمة رشيقة مع ميل يسير نحو اليسار.', 'اختم بنهاية مستدقة رفيعة على سطر الأساس.'],
    stepsEn: ['Start with a delicate serif crown at a 45° nib angle.', 'Pull downward smoothly with a subtle organic curve.', 'Taper the tail gently onto the baseline.'],
    tipAr: 'حافظ على استقامة معصمك واسحب القصبة بسلاسة من الكتف.', tipEn: 'Keep your wrist steady and pull smoothly from the shoulder.',
  },
  {
    glyph: 'ب', nameAr: 'الباء', nameEn: 'Ba', sound: 'b', group: 'g1', nuqtasThuluth: 5, nuqtasNaskh: 4, strokes: 3,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'حرف أفقي هادئ يشكّل قاعدة لعائلة الباء والتاء والثاء بنقطة واحدة أسفل الوسط.',
    descEn: 'A calm horizontal vessel anchoring the Ba family with one diamond dot centered below.',
    stepsAr: ['ضع رأس القصبة لسن البداية بنزول قصير.', 'ارسم قاع الحرف بانحناءة لطيفة بطول خمس نقاط.', 'اصعد بالطرف الأيسر قليلاً مع وضع النقطة أسفل الوسط.'],
    stepsEn: ['Place the nib for a crisp downward starting stroke.', 'Sweep across a gentle shallow base roughly five nuqtas wide.', 'Lift the left edge softly and center the diamond dot below.'],
    tipAr: 'احرص أن يكون طرفها الأيسر مرفوعاً وأقل سمكاً.', tipEn: 'Let the left tip curve slightly upward and thinner.',
  },
  {
    glyph: 'ت', nameAr: 'التاء', nameEn: 'Ta', sound: 't', group: 'g1', nuqtasThuluth: 5, nuqtasNaskh: 4, strokes: 4,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'يشترك مع الباء في جسم الصحن الممدود وتعلوه نقطتان متوازنتان في المنتصف.',
    descEn: 'Shares the balanced boat body of Ba, crowned by two paired diamond dots above the center.',
    stepsAr: ['ارسم سن البداية بنزول قصير نحو اليمين.', 'امضِ في قاع الحرف بسحبة أفقية لينة.', 'ارفع الطرف الأيسر بدقة وتوازن.', 'ضع نقطتين متجاورتين بارتفاع نقطة واحدة فوق القاع.'],
    stepsEn: ['Draw the short right entry notch at 45°.', 'Glide smoothly across the shallow curved vessel.', 'Taper the left horn gently upward.', 'Place two side-by-side diamond dots above the center.'],
    tipAr: 'حافظ على استقامة النقطتين بمحاذاة واحدة مائلة قليلاً.', tipEn: 'Keep the pair of dots aligned evenly over the boat’s belly.',
  },
  {
    glyph: 'ث', nameAr: 'الثاء', nameEn: 'Tha', sound: 'th', group: 'g1', nuqtasThuluth: 5, nuqtasNaskh: 4, strokes: 5,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'العضو الثالث من عائلة الباء، تميّزه ثلاث نقاط مرتبة في مثلث متناظر أعلى الصحن.',
    descEn: 'Completes the Ba trio, distinguished by a graceful triangle of three dots hovering above.',
    stepsAr: ['ابدأ بسنة البداية الصغيرة فوق السطر.', 'اسحب جسم الصحن بانسياب هادئ بطول خمس نقط.', 'أغلق الطرف الأيسر مرفوعاً قليلاً.', 'ارسم النقطتين السفليتين ثم الثالثة أعلى المنتصف.'],
    stepsEn: ['Open with the short right entry tick.', 'Extend the gentle sweeping base across the baseline.', 'Lift the left tip with lighter pressure.', 'Crown with two base dots and one apex dot centered above.'],
    tipAr: 'اجعل المثلث العلوي متساوياً دون تلامس النقاط.', tipEn: 'Space the three dots delicately so they breathe cleanly.',
  },
  {
    glyph: 'ج', nameAr: 'الجيم', nameEn: 'Jeem', sound: 'j', group: 'g1', nuqtasThuluth: 6, nuqtasNaskh: 5, strokes: 4,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'تبدأ بموجة حاجبية رشيقة وتنفتح في بطن بيضاوي عميق يتوسطه نقطة مفردة.',
    descEn: 'Begins with a poised arched brow sweeping into a spacious bowl holding a single dot inside.',
    stepsAr: ['ارسم موجة الحاجب العلوية مائلة قليلاً نحو الأعلى.', 'ارجع يميناً لتحديد سقف البطن المقوس.', 'انحدر بنصف دائرة واسعة عميقاً تحت السطر.', 'ضع النقطة الواحدة في مركز الفراغ الداخلي.'],
    stepsEn: ['Shape the undulating upper brow ascending rightward.', 'Return right along the smooth curved ridge.', 'Sweep into a deep generous belly below the baseline.', 'Place one crisp diamond dot inside the hollow center.'],
    tipAr: 'تجنب إغلاق البطن كثيراً ليظهر جمال النقطة في المنتصف.', tipEn: 'Leave ample white space inside so the centered dot gleams.',
  },
  {
    glyph: 'ح', nameAr: 'الحاء', nameEn: 'Ha', sound: 'ḥ', group: 'g1', nuqtasThuluth: 6, nuqtasNaskh: 5, strokes: 3,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'أم الحروف القوسية، خالية من النقط وتجمع بين موجة علوية متزنة وبطن بيضاوي واسع.',
    descEn: 'The pure undotted archetype of the Jeem family, showcasing pure wave-and-bowl balance.',
    stepsAr: ['ارسم حاجب الحاء بموجة صغيرة مائلة للأعلى.', 'عُد بالقصبة يميناً بتقوس رقيق.', 'انحدر بالبطن النصف دائري عميقاً تحت السطر واختم برقة.'],
    stepsEn: ['Sketch the brow with a compact ascending wave.', 'Draw back toward the right with a delicate arch.', 'Sweep deep below the baseline and curl the tail gracefully.'],
    tipAr: 'اجعل المسافة الداخلية للبطن تتسع لنحو خمس نقاط.', tipEn: 'Aim for an interior bowl accommodating roughly five nuqtas.',
  },
  {
    glyph: 'خ', nameAr: 'الخاء', nameEn: 'Kha', sound: 'kh', group: 'g1', nuqtasThuluth: 6, nuqtasNaskh: 5, strokes: 4,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'تحاكي الحاء والجيم في قوسها الرشيق لكنها تتوج بنقطة واحدة عالية فوق الحاجب.',
    descEn: 'Matches Ha’s flowing bowl and adds a single poised dot floating cleanly above the brow.',
    stepsAr: ['شكّل الحاجب العلوي بتوازن ورشاقة.', 'انحنِ يميناً لتشكيل الكتف الأعلى للحرف.', 'أتمّ نصف الدائرة العميقة أسفل السطر.', 'ضع نقطة واحدة أعلى منتصف الحاجب.'],
    stepsEn: ['Draw the poised brow wave upward.', 'Turn smoothly right to form the neck ridge.', 'Swing through the deep lower crescent bowl.', 'Balance a single diamond dot centered above the brow.'],
    tipAr: 'وازن بين ارتفاع النقطة واتساع البطن السفلي.', tipEn: 'Keep the top dot aligned vertically above the inner bowl.',
  },
  {
    glyph: 'د', nameAr: 'الدال', nameEn: 'Dal', sound: 'd', group: 'g2', nuqtasThuluth: 4, nuqtasNaskh: 3, strokes: 2,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'حرف مدمج رشيق يتكون من جزأين متعانقين يرتكزان بثبات على السطر.',
    descEn: 'A compact, balanced letter composed of two harmonious strokes resting on the line.',
    stepsAr: ['ابدأ بقوس منحدر من الأعلى إلى اليمين والأسفل.', 'تابع بحركة أفقية لطيفة تستقر فوق سطر الأساس.'],
    stepsEn: ['Start with a sloping arc sweeping down and right.', 'Continue into a subtle horizontal stroke resting on the baseline.'],
    tipAr: 'لا تجعل زاوية الدال حادة جداً؛ الانسيابية أجمل.', tipEn: 'Avoid a sharp rigid corner; soften the turn gently.',
  },
  {
    glyph: 'ذ', nameAr: 'الذال', nameEn: 'Dhal', sound: 'dh', group: 'g2', nuqtasThuluth: 4, nuqtasNaskh: 3, strokes: 3,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'توأم الدال المتقن، تعلوها نقطة مفردة تزيد الحرف اتزاناً وإشراقاً.',
    descEn: 'Mirrors Dal’s intimate angle with one crisp diamond dot poised above its curve.',
    stepsAr: ['انزل بالقوس الأول مائلاً لليمين بقدر نقطتين.', 'اسحب القاعدة الأفقية مستوية على السطر.', 'ضع النقطة المفردة أعلى منتصف الانحناءة.'],
    stepsEn: ['Arc downward and right for about two nuqtas.', 'Glide horizontally along the baseline.', 'Hover one diamond dot delicately above the bend.'],
    tipAr: 'لا تُلصق النقطة برأس الذال واترك فراغاً أنيقاً.', tipEn: 'Give the floating dot breathing room above the crest.',
  },
  {
    glyph: 'ر', nameAr: 'الراء', nameEn: 'Ra', sound: 'r', group: 'g2', nuqtasThuluth: 4, nuqtasNaskh: 3, strokes: 2,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'تشبه الهلال المائل أو طرف السيف، خفيفة الحركة وسلسة النهاية.',
    descEn: 'Shaped like a sweeping crescent, light in momentum with a razor-fine tip.',
    stepsAr: ['ابدأ بسنة صغيرة مرتفعة عن السطر بنقطة.', 'اهبط في قوس رشيق ينتهي بدقة تحت خط الكتابة.'],
    stepsEn: ['Open with a short notch slightly above the baseline.', 'Sweep downward in an elegant crescent ending in a fine taper.'],
    tipAr: 'حرّر القصبة في نهاية الذيل لترقيق الطرف.', tipEn: 'Gradually lift the nib near the tail to feather the tip.',
  },
  {
    glyph: 'ز', nameAr: 'الزاي', nameEn: 'Zay', sound: 'z', group: 'g2', nuqtasThuluth: 4, nuqtasNaskh: 3, strokes: 3,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'هلال انسيابي كالراء تتوجه نقطة واحدة فوق قمته اليسرى المائلة.',
    descEn: 'A light crescent blade matching Ra, marked with a single dot suspended overhead.',
    stepsAr: ['ضع رأس القصبة للسنة العلوية القصيرة.', 'اسحب الهلال المنحدر بتخفيف تدريجي للضغط.', 'أضف نقطة واحدة أعلى منتصف الانحدار.'],
    stepsEn: ['Place the short starting tick just above the line.', 'Pull into a tapered sweeping crescent below.', 'Add one balanced diamond dot above the upper slope.'],
    tipAr: 'اجعل النقطة تساير ميل القوس العلوي للحرف.', tipEn: 'Echo the crescent’s rhythm when positioning the dot.',
  },
  {
    glyph: 'س', nameAr: 'السين', nameEn: 'Seen', sound: 's', group: 'g2', nuqtasThuluth: 7, nuqtasNaskh: 5, strokes: 5,
    difficultyAr: 'متقدم', difficultyEn: 'Advanced',
    descAr: 'تتتابع فيه الأسنان الثلاثة بتدرج رقيق قبل الانفتاح في كأس النون الواسع.',
    descEn: 'Three rhythmic teeth crescendo into an expansive rounded bowl.',
    stepsAr: ['ارسم السن الأولى حادة وقصيرة بميل بسيط.', 'تبعها بالسن الثانية أوسع قليلاً لاستقرار الإيقاع.', 'تهيأ للنزول إلى الكأس بسحب القصبة للأسفل.', 'أتمّ الكأس بانحناءة متزنة تحت سطر الكتابة.'],
    stepsEn: ['Draw the first crisp tooth at a slight tilt.', 'Widen the second gap slightly for rhythmic flow.', 'Drop into the final bowl with smooth momentum.', 'Close the sweeping curve gracefully under the line.'],
    tipAr: 'يجب أن يكون اتساع السن الثانية أوسع من الأولى.', tipEn: 'Keep the spacing between teeth subtly widening left to right.',
  },
  {
    glyph: 'ش', nameAr: 'الشين', nameEn: 'Sheen', sound: 'sh', group: 'g2', nuqtasThuluth: 7, nuqtasNaskh: 5, strokes: 6,
    difficultyAr: 'متقدم', difficultyEn: 'Advanced',
    descAr: 'كالسين في أسنانه الثلاثة وكأسه العميق، وتعلوه ثلاث نقاط متناغمة كالتاج.',
    descEn: 'Shares Seen’s rhythmic teeth and bowl, crowned by a delicate triangle of three dots.',
    stepsAr: ['رتّب الأسنان الثلاثة بتدرج أفقي متزن.', 'انحدر بسلاسة نحو كأس النون العميق.', 'اصعد بالطرف الأيسر أقل قليلاً من بداية الكأس.', 'ضع مثلث النقاط الثلاث متمركزاً فوق الأسنان.'],
    stepsEn: ['Step the three fine teeth with widening rhythm.', 'Descend smoothly into the deep rounded crescent bowl.', 'Raise the finishing tip gently above the baseline.', 'Center the triangle of three dots directly above the teeth.'],
    tipAr: 'لا تجعل النقاط متزاحمة ولا مرتفعة أكثر من اللازم.', tipEn: 'Anchor the dot triangle neatly over the middle tooth.',
  },
  {
    glyph: 'ص', nameAr: 'الصاد', nameEn: 'Sad', sound: 'ṣ', group: 'g2', nuqtasThuluth: 7, nuqtasNaskh: 6, strokes: 4,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'يمتاز برأس بيضاوي مشدود يشبه حبة اللوز يتصل بكأس عميق.',
    descEn: 'Defined by a taut almond-shaped loop flowing into a balanced deep bowl.',
    stepsAr: ['اصعد برأس الصاد المقوس من اليسار نحو اليمين.', 'أغلق الرأس بخط أفقي هادئ يلتصق بالسطر.', 'انزل بالكأس الدائري العميق أسفل السطر.', 'أنهِ الطرف الأيسر مرتفعاً برقة.'],
    stepsEn: ['Sweep the oval head smoothly upward and right.', 'Close the loop horizontally onto the baseline.', 'Descend beneath the line into a deep rounded bowl.', 'Lift the finishing left tip cleanly upward.'],
    tipAr: 'حافظ على بياض العين الداخلية بمقدار نقطة واحدة.', tipEn: 'Preserve an inner eye opening roughly one nuqta wide.',
  },
  {
    glyph: 'ض', nameAr: 'الضاد', nameEn: 'Dad', sound: 'ḍ', group: 'g2', nuqtasThuluth: 7, nuqtasNaskh: 6, strokes: 5,
    difficultyAr: 'متقدم', difficultyEn: 'Advanced',
    descAr: 'حرف اللغة العربية المميز؛ رأس لوزي أنيق وكأس عميق ونقطة توازن علوية.',
    descEn: 'Iconic emblem of Arabic script: a poised almond loop, sweeping bowl, and top dot.',
    stepsAr: ['شكّل القوس العلوي لرأس الضاد برشاقة.', 'أغلق الرأس بمحاذاة السطر بدقة.', 'انزل في كأس دائري واسع أسفل السطر.', 'توّج الحرف بنقطة مفردة فوق وسط الرأس.'],
    stepsEn: ['Curve the crisp almond loop upward and right.', 'Seal the base stroke neatly against the line.', 'Sweep gracefully through the deep crescent bowl.', 'Place one gleaming diamond dot above the loop crest.'],
    tipAr: 'حافظ على توازن عرض الرأس مع اتساع الكأس السفلي.', tipEn: 'Balance the tight almond head with a generous open bowl.',
  },
  {
    glyph: 'ط', nameAr: 'الطاء', nameEn: 'Ta (emphatic)', sound: 'ṭ', group: 'g3', nuqtasThuluth: 7, nuqtasNaskh: 5, strokes: 4,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'يجمع بين رأس الصاد المشدود وعمود الألف الشامخ الذي يستقر عليه بثقة.',
    descEn: 'Unites Sad’s almond loop with a tall regal Alif shaft descending firmly onto its ridge.',
    stepsAr: ['ارسم الرأس اللوزي مائلاً قليلاً على السطر.', 'أغلق قاعدته الأفقية الممتدة يميناً.', 'انزل بألف مستقيمة محلاة بترويس علوي.', 'اثبت التقاء الألف بقوس الطاء بدقة.'],
    stepsEn: ['Sweep the taut almond loop along the baseline.', 'Close the horizontal base extending gently right.', 'Drop a vertical Alif shaft with a slight serif crown.', 'Seat the shaft cleanly onto the upper shoulder of the loop.'],
    tipAr: 'تُشبه ألف الطاء في طولها حرف الألف المفرد.', tipEn: 'Keep the rising shaft proud and balanced with standalone Alif.',
  },
  {
    glyph: 'ظ', nameAr: 'الظاء', nameEn: 'Dha (emphatic)', sound: 'ẓ', group: 'g3', nuqtasThuluth: 7, nuqtasNaskh: 5, strokes: 5,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'يماثل الطاء في هيبته وشموخه وترافقه نقطة مفردة على يمين عمود الألف.',
    descEn: 'Echoes Ta’s regal stature, distinguished by one crisp dot resting beside the tall shaft.',
    stepsAr: ['ارسم جسم الطاء اللوزي متزناً فوق السطر.', 'أكمل القاعدة المستقيمة بنعومة.', 'اسحب عمود الألف العمودي برأس مزخرف.', 'ضع النقطة المفردة قرب كتف القوس الأيمن.'],
    stepsEn: ['Form the crisp almond loop body above the line.', 'Smoothly extend the horizontal baseline stroke.', 'Pull the tall vertical shaft with a delicate serif.', 'Place a single diamond dot cleanly to the right of the shaft.'],
    tipAr: 'لا تُلصق النقطة بالعمود واترك مسافة متناغمة.', tipEn: 'Give a crisp half-nuqta gap between shaft and dot.',
  },
  {
    glyph: 'ع', nameAr: 'العين', nameEn: 'Ayn', sound: 'ʿ', group: 'g3', nuqtasThuluth: 6, nuqtasNaskh: 5, strokes: 4,
    difficultyAr: 'متقدم', difficultyEn: 'Advanced',
    descAr: 'يتكون من حاجب رشيق وعنق مقوس ثم حوض نصف دائري عميق.',
    descEn: 'Pairs an expressive arched brow with a deep semicircular body.',
    stepsAr: ['ابدأ بحاجب صغير مقوس لأعلى من اليسار لليمين.', 'عُد بحافة القصبة نحو اليمين لتشكيل التاج.', 'انحدر بجسم العين في قوس واسع نصف دائري.', 'اجعل ذيلها متجهاً قليلاً إلى الأعلى واليمين.'],
    stepsEn: ['Open with a delicate upward brow arc.', 'Sweep back to the right to shape the crown.', 'Descend into a wide semicircular cradle.', 'Turn the tail softly upward at the finish.'],
    tipAr: 'لا تضغط بقوة عند العنق حتى لا يفقد الحرف رشاقته.', tipEn: 'Ease pressure at the neck to keep the transition graceful.',
  },
  {
    glyph: 'غ', nameAr: 'الغين', nameEn: 'Ghayn', sound: 'gh', group: 'g3', nuqtasThuluth: 6, nuqtasNaskh: 5, strokes: 5,
    difficultyAr: 'متقدم', difficultyEn: 'Advanced',
    descAr: 'تحاكي العين في قوسها العميق وتزدان بنقطة مفردة تطفو فوق تاج الحاجب.',
    descEn: 'Mirrors Ayn’s sculptural grace with a single diamond dot suspended above the crown.',
    stepsAr: ['ارسم حاجب الغين المقوس بلمسة خفيفة.', 'شكّل التاج الأيمن المتوازن للرأس.', 'انحدر بالبطن النصف دائري عميقاً أسفل السطر.', 'ضع نقطة واحدة أعلى منتصف الحاجب.'],
    stepsEn: ['Trace the gentle upward arched brow.', 'Turn right to sculpt the narrow upper crown.', 'Sweep deep below the baseline into an open arc.', 'Float one diamond dot centered above the crown.'],
    tipAr: 'اتساع البطن السفلي يتطابق مع حرفي الحاء والعين.', tipEn: 'Match the lower sweep curvature with Ha and Ayn.',
  },
  {
    glyph: 'ف', nameAr: 'الفاء', nameEn: 'Fa', sound: 'f', group: 'g3', nuqtasThuluth: 6, nuqtasNaskh: 5, strokes: 4,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'تجمع بين رأس الواو المستدير وصحن الباء الممدود فوق السطر مع نقطة واحدة.',
    descEn: 'Combines a crisp circular loop head with Ba’s elongated flat boat resting on the line.',
    stepsAr: ['شكّل حلقة الرأس المفرغة بطرف القصبة.', 'انزل بعنق قصير جداً نحو سطر الكتابة.', 'اسحب جسم الصحن أفقياً بمرونة على السطر.', 'ضع النقطة المفردة أعلى الرأس مباشرة.'],
    stepsEn: ['Draw the compact circular loop with the nib tip.', 'Drop a very brief neck to reach the baseline.', 'Extend a gentle shallow horizontal boat across the line.', 'Crown the loop directly with one diamond dot.'],
    tipAr: 'جسم الفاء يجلس فوق السطر بعكس القاف التي تهبط تحته.', tipEn: 'Unlike Qaf, Fa’s boat rests gracefully right on the baseline.',
  },
  {
    glyph: 'ق', nameAr: 'القاف', nameEn: 'Qaf', sound: 'q', group: 'g3', nuqtasThuluth: 6, nuqtasNaskh: 4, strokes: 4,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'يجمع بين رأس الواو المستدير وكأس النون العميق مع نقطتين فوق الرأس.',
    descEn: 'Merges a crisp rounded loop head with a generous Nun bowl crowned by two dots.',
    stepsAr: ['شكّل حلقة الرأس المفرغة بطرف القصبة.', 'انزل بعنق قصير مائل يمهد للكأس.', 'ارسم الكأس الدائري المتسع نحو اليسار.', 'ضع النقطتين متوازنتين أعلى الرأس.'],
    stepsEn: ['Loop the compact hollow head with the nib edge.', 'Drop a short neck preparing for the curve.', 'Trace a rounded crescent bowl leftward.', 'Crown the head evenly with two diamond dots.'],
    tipAr: 'اجعل اتساع الكأس أوسع قليلاً من رأس القاف.', tipEn: 'Let the bowl breathe slightly wider than the head.',
  },
  {
    glyph: 'ك', nameAr: 'الكاف', nameEn: 'Kaf', sound: 'k', group: 'g4', nuqtasThuluth: 7, nuqtasNaskh: 5, strokes: 4,
    difficultyAr: 'متقدم', difficultyEn: 'Advanced',
    descAr: 'ألف شامخة تتصل بصحن الباء الممدود وتحتضن في وسطها «كافاً صغيرة» أنيقة.',
    descEn: 'Pairs a tall Alif upright with a sweeping horizontal tray holding a dainty inner miniature.',
    stepsAr: ['ابدأ بألف طويلة مزينة بترويس لطيف.', 'انحنِ بمرونة إلى اليسار لبسط القاعدة على السطر.', 'ارفع الطرف الأيسر بدقة وتدرج.', 'ارسم الشارة الصغيرة (الكاف المصغرة) وسط الصحن.'],
    stepsEn: ['Start with a tall regal upright with serif crown.', 'Bend smoothly leftward onto a sweeping baseline tray.', 'Lift the finishing left horn softly.', 'Tuck the calligraphic miniature mark inside the center.'],
    tipAr: 'تُكتب الشارة الداخلية برقة وخفة دون ثقل.', tipEn: 'Keep the inner flourish lighter than the outer frame.',
  },
  {
    glyph: 'ل', nameAr: 'اللام', nameEn: 'Lam', sound: 'l', group: 'g4', nuqtasThuluth: 7, nuqtasNaskh: 5, strokes: 3,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'تتحد فيها رشاقة الألف العمودية مع عذوبة كأس النون المنساب أسفل السطر.',
    descEn: 'Fuses Alif’s vertical poise with Nun’s flowing deep bowl beneath the baseline.',
    stepsAr: ['ارسم عمود الألف المستقيم مع ترويس علوي رقيق.', 'قبل الوصول للسطر ابدأ بالانحناء نحو اليسار.', 'أتمّ الكأس الدائري برفع الطرف الأيسر برقة.'],
    stepsEn: ['Pull a tall crisp vertical shaft crowned with a serif.', 'Begin curving left gracefully just before the baseline.', 'Complete a deep circular bowl rising softly on the left.'],
    tipAr: 'اجعل اتساع كأس اللام أضيق قليلاً من كأس النون.', tipEn: 'Keep Lam’s bowl slightly tighter and taller than Nun’s.',
  },
  {
    glyph: 'م', nameAr: 'الميم', nameEn: 'Meem', sound: 'm', group: 'g4', nuqtasThuluth: 5, nuqtasNaskh: 4, strokes: 3,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'حرف جامع للرقة والقوة، برأس مثلثي مصمت وذيل مستقيم مائل.',
    descEn: 'Compact yet authoritative, blending a sculpted triangular head with a poised tail.',
    stepsAr: ['شكّل رأس الميم المثلثي الصغير بزاوية القصبة.', 'اسحب العنق أفقياً لمسافة نقطة ونصف.', 'انزل بسحبة حاسمة مستدقة أسفل السطر.'],
    stepsEn: ['Sculpt the small triangular head with the full nib.', 'Extend a brief neck roughly 1.5 nuqtas wide.', 'Pull a decisive tapered stroke below the baseline.'],
    tipAr: 'حافظ على زاوية القصبة ثابتة عند تشكيل المثلث.', tipEn: 'Hold the nib angle firm while shaping the triangular head.',
  },
  {
    glyph: 'ن', nameAr: 'النون', nameEn: 'Nun', sound: 'n', group: 'g4', nuqtasThuluth: 5, nuqtasNaskh: 4, strokes: 3,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'رمز التوازن والانسياب، يتسع داخله لثلاث نقاط أفقية تقريباً في خط الثلث.',
    descEn: 'A study in symmetry whose bowl holds roughly three diamond dots across.',
    stepsAr: ['ابدأ من الأعلى بنزول عمودي قصير بعمق نقطتين.', 'اعبر نحو اليسار بانحناءة عميقة مستديرة.', 'اصعد بطرف الكأس إلى أعلى وتوقف قبل محاذاة البداية مع وضع النقطة وسطه.'],
    stepsEn: ['Descend vertically from the top by two nuqtas.', 'Curve gracefully through a deep rounded bowl.', 'Lift the left tip slightly lower than the start and center the dot.'],
    tipAr: 'ضع نقطة النون في منتصف الكأس تماماً.', tipEn: 'Center the floating diamond dot precisely above the lowest dip.',
  },
  {
    glyph: 'ه', nameAr: 'الهاء', nameEn: 'Ha (soft)', sound: 'h', group: 'g4', nuqtasThuluth: 5, nuqtasNaskh: 4, strokes: 3,
    difficultyAr: 'متوسط', difficultyEn: 'Intermediate',
    descAr: 'تبدأ بقوس داليّ فخم يلتف برشاقة ليحتضن عقدة بيضاوية صغيرة في القلب.',
    descEn: 'Wraps a grand Dal-like curve around a graceful small inner loop resting on the line.',
    stepsAr: ['ارسم القوس الخارجي مائلاً يميناً ثم أفقياً فوق السطر.', 'التف للأعلى من الطرف الأيمن بحركة دائرية ناعمة.', 'أغلق العقدة الداخلية المتزنة داخل التجويف.'],
    stepsEn: ['Sweep the outer curve down and across the baseline.', 'Coil softly upward from the right tip.', 'Close the delicate inner eye nested cleanly inside.'],
    tipAr: 'حافظ على بياض الفاصل داخل العقدة الصغيرة.', tipEn: 'Preserve crisp negative space inside the cozy inner loop.',
  },
  {
    glyph: 'و', nameAr: 'الواو', nameEn: 'Waw', sound: 'w / ū', group: 'g4', nuqtasThuluth: 5, nuqtasNaskh: 4, strokes: 3,
    difficultyAr: 'مبتدئ', difficultyEn: 'Beginner',
    descAr: 'يجمع بين رأس مستدير متوازن وكأس منساب يشبه حرف الراء.',
    descEn: 'Balances a compact teardrop head with a sweeping crescent tail.',
    stepsAr: ['ارسم القوس العلوي الصغير للرأس بحافة القصبة.', 'أغلق حلقة الرأس بعنق دقيق نحو اليمين.', 'انطلق بجسم الواو في انحناءة لطيفة تحت السطر.'],
    stepsEn: ['Shape the upper brow of the loop with the nib edge.', 'Close the head with a tapered neck to the right.', 'Sweep the crescent body smoothly beneath the baseline.'],
    tipAr: 'اتساع ذيل الواو يماثل جسم الراء تقريباً.', tipEn: 'Match the sweeping crescent tail closely to letter Ra.',
  },
  {
    glyph: 'ي', nameAr: 'الياء', nameEn: 'Ya', sound: 'y / ī', group: 'g4', nuqtasThuluth: 6, nuqtasNaskh: 5, strokes: 4,
    difficultyAr: 'متقدم', difficultyEn: 'Advanced',
    descAr: 'تاج الختام في الأبجدية العربية؛ عنق متموج يشبه البجعة يتدفق في كأس واسع بنقطتين.',
    descEn: 'The grand finale of the Arabic alphabet: a swan-necked entry sweeping into a wide bowl.',
    stepsAr: ['ابدأ برأس منحنٍ لطيف يشبه عنق البجعة.', 'ارجع يميناً لتشكيل الاستقرار العلوي فوق السطر.', 'انحدر في كأس واسع يرتفع طرفه الأيسر برقة.', 'ضع نقطتين متوازنتين أسفل القوس.'],
    stepsEn: ['Open with a gentle swan-necked descending curl.', 'Curve back smoothly right just above the baseline.', 'Swing through a broad bowl rising gracefully on the left.', 'Ground the letter with two paired diamond dots below.'],
    tipAr: 'اترك انسيابية الياء تقود حركة معصمك بحرية كاملة.', tipEn: 'Let your whole wrist glide effortlessly through the swan curve.',
  },
];
