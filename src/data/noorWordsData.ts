export interface WordTarget {
  word: string;
  indices: number[];
  orientationAr: string;
  orientationEn: string;
  meaningAr: string;
  meaningEn: string;
}

export interface WordLevel {
  id: number;
  packId: 'wisdom' | 'nature' | 'astronomy' | 'calligraphy';
  packAr: string;
  packEn: string;
  titleAr: string;
  titleEn: string;
  medallionWord: string;
  grid: string[];
  words: WordTarget[];
  xpReward: number;
}

export interface MedallionItem {
  id: number;
  word: string;
  titleAr: string;
  titleEn: string;
  level: number;
  packAr: string;
  packEn: string;
  descAr: string;
  descEn: string;
}

const ARABIC_FILL = ['أ', 'ب', 'ت', 'ح', 'د', 'ر', 'س', 'ش', 'ص', 'ع', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'];

interface RawWord {
  word: string;
  row: number;
  col: number;
  dr: number;
  dc: number;
  meaningAr: string;
  meaningEn: string;
}

function buildVerifiedGrid(seed: number, rawWords: RawWord[]): { grid: string[]; targets: WordTarget[] } {
  const grid: (string | null)[] = Array(64).fill(null);
  const targets: WordTarget[] = [];

  for (const rw of rawWords) {
    const chars = Array.from(rw.word);
    const indices: number[] = [];
    chars.forEach((ch, step) => {
      const r = rw.row + rw.dr * step;
      const c = rw.col + rw.dc * step;
      const idx = Math.max(0, Math.min(7, r)) * 8 + Math.max(0, Math.min(7, c));
      grid[idx] = ch;
      indices.push(idx);
    });
    const orientationAr =
      rw.dr === 0 ? 'أفقي' : rw.dc === 0 ? 'عمودي' : 'قطري';
    const orientationEn =
      rw.dr === 0 ? 'Horizontal' : rw.dc === 0 ? 'Vertical' : 'Diagonal';
    targets.push({
      word: rw.word,
      indices,
      orientationAr,
      orientationEn,
      meaningAr: rw.meaningAr,
      meaningEn: rw.meaningEn,
    });
  }

  let s = seed * 9301 + 49297;
  const finalGrid = grid.map((cell) => {
    if (cell !== null) return cell;
    s = (s * 9301 + 49297) % 233280;
    return ARABIC_FILL[s % ARABIC_FILL.length];
  });

  return { grid: finalGrid, targets };
}

const PACK_META = {
  wisdom: { packAr: 'رياض الحكمة', packEn: 'Gardens of Wisdom' },
  nature: { packAr: 'آيات الطبيعة', packEn: 'Wonders of Nature' },
  astronomy: { packAr: 'منازل النجوم', packEn: 'Celestial Skies' },
  calligraphy: { packAr: 'فنون القلم', packEn: 'Calligraphy Arts' },
} as const;

const RAW_LEVEL_SPECS: Array<{
  id: number;
  packId: WordLevel['packId'];
  titleAr: string;
  titleEn: string;
  medallionWord: string;
  xpReward: number;
  words: RawWord[];
}> = [
  {
    id: 1, packId: 'wisdom', titleAr: 'بداية النور', titleEn: 'First Light', medallionWord: 'علم', xpReward: 120,
    words: [
      { word: 'علم', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'المعرفة والإدراك والفهم', meaningEn: 'Knowledge and understanding' },
      { word: 'نور', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'الضياء الذي يبدد الظلمة', meaningEn: 'Radiance that clears darkness' },
      { word: 'حق', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'الصدق والثابت من الأمر', meaningEn: 'Truth and justice' },
      { word: 'أمل', row: 6, col: 3, dr: 0, dc: 1, meaningAr: 'الرجاء والتفاؤل بالخير', meaningEn: 'Hope and bright expectation' },
    ],
  },
  {
    id: 2, packId: 'wisdom', titleAr: 'مجلس الأدب', titleEn: 'Court of Adab', medallionWord: 'أدب', xpReward: 120,
    words: [
      { word: 'أدب', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'حسن الخلق وجمال البيان', meaningEn: 'Refined character and eloquence' },
      { word: 'صدق', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'مطابقة القول للواقع', meaningEn: 'Honesty and sincerity' },
      { word: 'كرم', row: 4, col: 3, dr: 0, dc: 1, meaningAr: 'الجود والعطاء بسخاء', meaningEn: 'Generosity and noble spirit' },
      { word: 'حلم', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'الأناة وضبط النفس', meaningEn: 'Forbearance and calm restraint' },
    ],
  },
  {
    id: 3, packId: 'wisdom', titleAr: 'دار الكتب', titleEn: 'House of Books', medallionWord: 'كتاب', xpReward: 130,
    words: [
      { word: 'كتاب', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'وعاء المعرفة المدونة', meaningEn: 'Book preserving wisdom' },
      { word: 'فكر', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'إعمال العقل والتأمل', meaningEn: 'Thought and reflection' },
      { word: 'بيان', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'الفصاحة والإيضاح', meaningEn: 'Clarity and eloquence' },
      { word: 'حوار', row: 6, col: 3, dr: 0, dc: 1, meaningAr: 'تبادل الآراء باحترام', meaningEn: 'Constructive dialogue' },
    ],
  },
  {
    id: 4, packId: 'wisdom', titleAr: 'طريق الصبر', titleEn: 'Path of Patience', medallionWord: 'صبر', xpReward: 140,
    words: [
      { word: 'صبر', row: 1, col: 0, dr: 0, dc: 1, meaningAr: 'الثبات عند التحديات', meaningEn: 'Steadfast perseverance' },
      { word: 'عزم', row: 3, col: 2, dr: 0, dc: 1, meaningAr: 'الإرادة القوية على المضي', meaningEn: 'Firm determination' },
      { word: 'وفاء', row: 5, col: 0, dr: 0, dc: 1, meaningAr: 'حفظ العهد والمودة', meaningEn: 'Loyalty and faithfulness' },
      { word: 'رشد', row: 7, col: 4, dr: 0, dc: 1, meaningAr: 'الهداية وصواب التدبير', meaningEn: 'Sound guidance and maturity' },
    ],
  },
  {
    id: 5, packId: 'nature', titleAr: 'واحة النخيل', titleEn: 'Palm Oasis', medallionWord: 'نخل', xpReward: 140,
    words: [
      { word: 'نخل', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'شجر الصحراء المبارك', meaningEn: 'Graceful desert palm tree' },
      { word: 'ماء', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'سر الحياة والنماء', meaningEn: 'Water, source of life' },
      { word: 'واحة', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'خضرة وماء في قلب الرمال', meaningEn: 'Verdant desert oasis' },
      { word: 'نسيم', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'هواء عليل لطيف', meaningEn: 'Gentle cooling breeze' },
    ],
  },
  {
    id: 6, packId: 'nature', titleAr: 'البحر والساحل', titleEn: 'Sea & Shore', medallionWord: 'بحر', xpReward: 140,
    words: [
      { word: 'بحر', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'الماء الواسع الممتد', meaningEn: 'Open sea and ocean' },
      { word: 'موج', row: 1, col: 4, dr: 1, dc: 0, meaningAr: 'حركة الماء على السطح', meaningEn: 'Rolling ocean wave' },
      { word: 'مرجان', row: 3, col: 0, dr: 0, dc: 1, meaningAr: 'شعاب بحرية زاهية', meaningEn: 'Vibrant marine coral' },
      { word: 'شراع', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'ما يدفع المركب بالريح', meaningEn: 'Canvas sail catching wind' },
    ],
  },
  {
    id: 7, packId: 'nature', titleAr: 'حديقة الورد', titleEn: 'Rose Garden', medallionWord: 'ورد', xpReward: 150,
    words: [
      { word: 'ورد', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'زهر عطر بديع الألوان', meaningEn: 'Fragrant garden rose' },
      { word: 'مطر', row: 2, col: 3, dr: 1, dc: 0, meaningAr: 'غيث السماء للأرض', meaningEn: 'Refreshing rain from the sky' },
      { word: 'غصن', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'فرع الشجرة المورق', meaningEn: 'Leafy bough or branch' },
      { word: 'ريحان', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'نبت طيب الرائحة', meaningEn: 'Sweet basil herb' },
    ],
  },
  {
    id: 8, packId: 'nature', titleAr: 'جبال السحاب', titleEn: 'Cloud Peaks', medallionWord: 'جبل', xpReward: 150,
    words: [
      { word: 'جبل', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'مرتفع شامخ في الأرض', meaningEn: 'Towering mountain peak' },
      { word: 'سحاب', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'غيم يظلل السماء', meaningEn: 'Drifting clouds above' },
      { word: 'نهر', row: 4, col: 1, dr: 1, dc: 0, meaningAr: 'مجرى ماء عذب جارٍ', meaningEn: 'Flowing freshwater river' },
      { word: 'وادي', row: 5, col: 3, dr: 0, dc: 1, meaningAr: 'أرض منخفضة بين الجبال', meaningEn: 'Sheltered canyon valley' },
      { word: 'صحراء', row: 7, col: 0, dr: 0, dc: 1, meaningAr: 'كثبان ذهبية واسعة', meaningEn: 'Expansive golden desert' },
    ],
  },
  {
    id: 9, packId: 'astronomy', titleAr: 'سماء الليل', titleEn: 'Night Sky', medallionWord: 'قمر', xpReward: 150,
    words: [
      { word: 'قمر', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'منير الليالي ومقياس الشهور', meaningEn: 'Moon guiding lunar months' },
      { word: 'نجم', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'جرم مضيء في الفضاء', meaningEn: 'Shining star above' },
      { word: 'فلك', row: 4, col: 3, dr: 0, dc: 1, meaningAr: 'مدار الكواكب والنجوم', meaningEn: 'Celestial orbit & astronomy' },
      { word: 'سماء', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'الفضاء الرحب فوقنا', meaningEn: 'The vast canopy of sky' },
    ],
  },
  {
    id: 10, packId: 'astronomy', titleAr: 'أدوات الرصد', titleEn: 'Observatory Tools', medallionWord: 'فجر', xpReward: 160,
    words: [
      { word: 'مرصد', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'مكان مراقبة النجوم', meaningEn: 'Astronomical observatory' },
      { word: 'شمس', row: 2, col: 4, dr: 0, dc: 1, meaningAr: 'نجم النهار والدفء', meaningEn: 'Sun giving daylight' },
      { word: 'فجر', row: 3, col: 1, dr: 1, dc: 0, meaningAr: 'بزوغ أول خيوط الصباح', meaningEn: 'First break of dawn' },
      { word: 'بوصلة', row: 5, col: 2, dr: 0, dc: 1, meaningAr: 'أداة تحديد الاتجاهات', meaningEn: 'Directional compass' },
      { word: 'مدار', row: 7, col: 0, dr: 0, dc: 1, meaningAr: 'مسار حركة الجرم', meaningEn: 'Orbital trajectory' },
    ],
  },
  {
    id: 11, packId: 'astronomy', titleAr: 'بروج السماء', titleEn: 'Constellations', medallionWord: 'هلال', xpReward: 160,
    words: [
      { word: 'هلال', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'القمر في أول الشهر', meaningEn: 'Slender crescent moon' },
      { word: 'مجرة', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'تجمع هائل للنجوم', meaningEn: 'Spiral galaxy of stars' },
      { word: 'شفق', row: 4, col: 3, dr: 0, dc: 1, meaningAr: 'حمرة الأفق عند الغروب', meaningEn: 'Warm twilight glow' },
      { word: 'أفق', row: 5, col: 1, dr: 1, dc: 0, meaningAr: 'خط التقاء السماء بالأرض', meaningEn: 'Distant horizon line' },
      { word: 'كوكب', row: 7, col: 3, dr: 0, dc: 1, meaningAr: 'جرم يدور حول نجم', meaningEn: 'Orbiting planet' },
    ],
  },
  {
    id: 12, packId: 'astronomy', titleAr: 'رحلة الملاحين', titleEn: 'Star Navigators', medallionWord: 'ضياء', xpReward: 170,
    words: [
      { word: 'ضياء', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'إشراق ساطع ومتوهج', meaningEn: 'Luminous radiance' },
      { word: 'قطب', row: 2, col: 3, dr: 0, dc: 1, meaningAr: 'النجم الثابت شمالاً', meaningEn: 'Guiding pole star' },
      { word: 'مسار', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'الطريق والاتجاه المرسوم', meaningEn: 'Charted navigation course' },
      { word: 'زمن', row: 5, col: 5, dr: 1, dc: 0, meaningAr: 'الوقت المتتابع', meaningEn: 'Passage of time' },
      { word: 'شمال', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'جهة النجم القطبي', meaningEn: 'True north direction' },
    ],
  },
  {
    id: 13, packId: 'calligraphy', titleAr: 'أدوات الخطاط', titleEn: 'Calligrapher Desk', medallionWord: 'حبر', xpReward: 170,
    words: [
      { word: 'حبر', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'مداد الكتابة والزخرفة', meaningEn: 'Rich ink for writing' },
      { word: 'قصبة', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'قلم الخط التقليدي', meaningEn: 'Reed calligraphy pen' },
      { word: 'ورق', row: 4, col: 4, dr: 0, dc: 1, meaningAr: 'صحائف التدوين والنسخ', meaningEn: 'Paper and parchment' },
      { word: 'نقطة', row: 5, col: 0, dr: 0, dc: 1, meaningAr: 'مقياس تناسب الحروف', meaningEn: 'Nuqta proportion dot' },
      { word: 'سطر', row: 7, col: 3, dr: 0, dc: 1, meaningAr: 'خط استقامة الكتابة', meaningEn: 'Calligraphic baseline' },
    ],
  },
  {
    id: 14, packId: 'calligraphy', titleAr: 'كلمات النور', titleEn: 'Words of Light', medallionWord: 'نور', xpReward: 180,
    words: [
      { word: 'كتاب', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'مصدر العلم والمعرفة المدونة', meaningEn: 'Book — vessel of preserved knowledge' },
      { word: 'حكمة', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'صواب القول والعمل والفهم العميق', meaningEn: 'Wisdom — sound judgment and insight' },
      { word: 'صبر', row: 3, col: 3, dr: 0, dc: 1, meaningAr: 'الثبات والهدوء عند التحديات', meaningEn: 'Patience — steadfast calm in adversity' },
      { word: 'نور', row: 1, col: 6, dr: 1, dc: 0, meaningAr: 'الضياء الذي يبدد الظلمة ويهتدي به القلب', meaningEn: 'Light — radiance that guides the way' },
      { word: 'قلم', row: 5, col: 1, dr: 0, dc: 1, meaningAr: 'أداة التدوين والإبداع والخط العربي', meaningEn: 'Reed Pen — instrument of calligraphy' },
      { word: 'سلام', row: 7, col: 0, dr: 0, dc: 1, meaningAr: 'الأمان والطمأنينة والوئام', meaningEn: 'Peace — harmony and tranquility' },
      { word: 'إيمان', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'اليقين الراسخ والثقة بالنفس والخير', meaningEn: 'Faith — deep conviction and trust' },
    ],
  },
  {
    id: 15, packId: 'calligraphy', titleAr: 'ميزان الخطوط', titleEn: 'Classic Scripts', medallionWord: 'قلم', xpReward: 190,
    words: [
      { word: 'ثلث', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'سيد الخطوط العربية', meaningEn: 'Majestic Thuluth script' },
      { word: 'نسخ', row: 2, col: 3, dr: 0, dc: 1, meaningAr: 'خط الكتب والمصاحف الواضح', meaningEn: 'Clear book Naskh script' },
      { word: 'رقعة', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'خط يومي سريع ومتوازن', meaningEn: 'Compact everyday Ruqah' },
      { word: 'قلم', row: 5, col: 5, dr: 1, dc: 0, meaningAr: 'آلة الإبداع والكتابة', meaningEn: 'The artist’s reed pen' },
      { word: 'كوفي', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'أقدم الخطوط الهندسية', meaningEn: 'Geometric Kufic style' },
    ],
  },
  {
    id: 16, packId: 'calligraphy', titleAr: 'تحفة المحراب', titleEn: 'Grand Mihrab', medallionWord: 'سلام', xpReward: 220,
    words: [
      { word: 'سلام', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'الوئام والسكينة التامة', meaningEn: 'Serene peace and harmony' },
      { word: 'زخرفة', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'فن التوريق والهندسة', meaningEn: 'Ornamental arabesque art' },
      { word: 'إتقان', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'بلوغ الغاية في الجودة', meaningEn: 'Craft mastery & precision' },
      { word: 'محراب', row: 5, col: 2, dr: 0, dc: 1, meaningAr: 'قوس معماري بديع التزيين', meaningEn: 'Ornate pointed arch niche' },
      { word: 'ذهب', row: 7, col: 0, dr: 0, dc: 1, meaningAr: 'ماء الذهب لتزيين اللوحات', meaningEn: 'Gold leaf illumination' },
    ],
  },
];

export const NOOR_WORDS_LEVELS: WordLevel[] = RAW_LEVEL_SPECS.map((spec) => {
  const { grid, targets } = buildVerifiedGrid(spec.id * 17 + 3, spec.words);
  return {
    id: spec.id,
    packId: spec.packId,
    packAr: PACK_META[spec.packId].packAr,
    packEn: PACK_META[spec.packId].packEn,
    titleAr: spec.titleAr,
    titleEn: spec.titleEn,
    medallionWord: spec.medallionWord,
    grid,
    words: targets,
    xpReward: spec.xpReward,
  };
});

export const MEDALLIONS_CATALOG: MedallionItem[] = [
  { id: 1, word: 'نور', titleAr: 'ميدالية النور', titleEn: 'Light Medallion', level: 14, packAr: 'فنون القلم', packEn: 'Calligraphy Arts', descAr: 'الضياء الذي يهدي القلوب والعقول إلى المعرفة واليقين.', descEn: 'The radiance guiding hearts and minds toward clarity and knowledge.' },
  { id: 2, word: 'حكمة', titleAr: 'ميدالية الحكمة', titleEn: 'Wisdom Medallion', level: 12, packAr: 'منازل النجوم', packEn: 'Celestial Skies', descAr: 'إصابة الحق بالعلم والعمل المتزن في كل شأن.', descEn: 'Sound judgment grounded in knowledge and mindful action.' },
  { id: 3, word: 'كتاب', titleAr: 'ميدالية الكتاب', titleEn: 'Book Medallion', level: 3, packAr: 'رياض الحكمة', packEn: 'Gardens of Wisdom', descAr: 'خير جليس يحفظ علوم الحضارات عبر الأجيال.', descEn: 'The enduring companion preserving wisdom across generations.' },
  { id: 4, word: 'صبر', titleAr: 'ميدالية الصبر', titleEn: 'Patience Medallion', level: 4, packAr: 'رياض الحكمة', packEn: 'Gardens of Wisdom', descAr: 'مفتاح الثبات وإتقان المهارات الصعبة بهدوء وعزيمة.', descEn: 'Steadfast calm and perseverance through every challenge.' },
  { id: 5, word: 'واحة', titleAr: 'ميدالية الواحة', titleEn: 'Oasis Medallion', level: 5, packAr: 'آيات الطبيعة', packEn: 'Wonders of Nature', descAr: 'رمز العطاء والنماء وسط رمال الصحراء الشاسعة.', descEn: 'A sanctuary of greenery and spring water amidst golden sands.' },
  { id: 6, word: 'قمر', titleAr: 'ميدالية القمر', titleEn: 'Moon Medallion', level: 9, packAr: 'منازل النجوم', packEn: 'Celestial Skies', descAr: 'دليل الملاحين والشعراء في ليالي الصحراء الصافية.', descEn: 'A gentle beacon guiding travelers across clear desert nights.' },
  { id: 7, word: 'قلم', titleAr: 'ميدالية القلم', titleEn: 'Qalam Medallion', level: 15, packAr: 'فنون القلم', packEn: 'Calligraphy Arts', descAr: 'تُفتح عند إتمام المرحلة 15 من رحلة كلمات النور.', descEn: 'Unlocked by completing Level 15 in Noor Words.' },
  { id: 8, word: 'سلام', titleAr: 'ميدالية السلام', titleEn: 'Peace Medallion', level: 16, packAr: 'فنون القلم', packEn: 'Calligraphy Arts', descAr: 'تُفتح عند إتمام المرحلة 16 الختامية في الرحلة.', descEn: 'Unlocked by completing the final Level 16 challenge.' },
];
