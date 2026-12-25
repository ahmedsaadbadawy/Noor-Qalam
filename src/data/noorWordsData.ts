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
  packId:
    | 'wisdom'
    | 'nature'
    | 'astronomy'
    | 'calligraphy'
    | 'architecture'
    | 'science'
    | 'history'
    | 'trade';
  packAr: string;
  packEn: string;
  titleAr: string;
  titleEn: string;
  medallionWord: string;
  gridSize: number;
  grid: string[];
  words: WordTarget[];
  xpReward: number;
  factAr: string;
  factEn: string;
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

function buildVerifiedGrid(
  seed: number,
  rawWords: RawWord[],
  gridSize: number
): { grid: string[]; targets: WordTarget[] } {
  const total = gridSize * gridSize;
  const maxIdx = gridSize - 1;
  const grid: (string | null)[] = Array(total).fill(null);
  const targets: WordTarget[] = [];

  for (const rw of rawWords) {
    const chars = Array.from(rw.word);
    const indices: number[] = [];
    chars.forEach((ch, step) => {
      const r = Math.max(0, Math.min(maxIdx, rw.row + rw.dr * step));
      const c = Math.max(0, Math.min(maxIdx, rw.col + rw.dc * step));
      const idx = r * gridSize + c;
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

export const PACK_META = {
  wisdom: { packAr: 'رياض الحكمة', packEn: 'Gardens of Wisdom' },
  nature: { packAr: 'آيات الطبيعة', packEn: 'Wonders of Nature' },
  astronomy: { packAr: 'منازل النجوم', packEn: 'Celestial Skies' },
  calligraphy: { packAr: 'فنون القلم', packEn: 'Calligraphy Arts' },
  architecture: { packAr: 'روائع العمارة', packEn: 'Architectural Wonders' },
  science: { packAr: 'روّاد العلوم', packEn: 'Golden Age Science' },
  history: { packAr: 'تاريخ وحضارة', packEn: 'Heritage & History' },
  trade: { packAr: 'دروب التجارة', packEn: 'Silk & Spice Trade' },
} as const;

const RAW_LEVEL_SPECS: Array<{
  id: number;
  packId: WordLevel['packId'];
  titleAr: string;
  titleEn: string;
  medallionWord: string;
  gridSize?: number;
  xpReward: number;
  factAr: string;
  factEn: string;
  words: RawWord[];
}> = [
  {
    id: 1, packId: 'wisdom', titleAr: 'بداية النور', titleEn: 'First Light', medallionWord: 'علم', xpReward: 120,
    factAr: 'في العربية، جذر كلمة «ع ل م» يرتبط أيضاً بالعلامة والمعرفة الواضحة.',
    factEn: 'In Arabic, the root of "ilm" (knowledge) also connects to landmarks and clear signs.',
    words: [
      { word: 'علم', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'المعرفة والإدراك والفهم', meaningEn: 'Knowledge and understanding' },
      { word: 'نور', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'الضياء الذي يبدد الظلمة', meaningEn: 'Radiance that clears darkness' },
      { word: 'حق', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'الصدق والثابت من الأمر', meaningEn: 'Truth and justice' },
      { word: 'أمل', row: 6, col: 3, dr: 0, dc: 1, meaningAr: 'الرجاء والتفاؤل بالخير', meaningEn: 'Hope and bright expectation' },
    ],
  },
  {
    id: 2, packId: 'wisdom', titleAr: 'مجلس الأدب', titleEn: 'Court of Adab', medallionWord: 'أدب', xpReward: 120,
    factAr: 'كانت مجالس الأدب تجمع الشعراء والعلماء لتبادل الحكمة والشعر والمناظرات اللطيفة.',
    factEn: 'Adab salons brought poets and scholars together for eloquence, wit, and wisdom.',
    words: [
      { word: 'أدب', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'حسن الخلق وجمال البيان', meaningEn: 'Refined character and eloquence' },
      { word: 'صدق', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'مطابقة القول للواقع', meaningEn: 'Honesty and sincerity' },
      { word: 'كرم', row: 4, col: 3, dr: 0, dc: 1, meaningAr: 'الجود والعطاء بسخاء', meaningEn: 'Generosity and noble spirit' },
      { word: 'حلم', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'الأناة وضبط النفس', meaningEn: 'Forbearance and calm restraint' },
    ],
  },
  {
    id: 3, packId: 'wisdom', titleAr: 'دار الكتب', titleEn: 'House of Books', medallionWord: 'كتاب', xpReward: 130,
    factAr: 'بلغت خزائن الكتب في بغداد وقرطبة مئات الآلاف من المخطوطات المتاحة لطلاب العلم.',
    factEn: 'Libraries in Baghdad and Cordoba preserved hundreds of thousands of manuscripts for students.',
    words: [
      { word: 'كتاب', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'وعاء المعرفة المدونة', meaningEn: 'Book preserving wisdom' },
      { word: 'فكر', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'إعمال العقل والتأمل', meaningEn: 'Thought and reflection' },
      { word: 'بيان', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'الفصاحة والإيضاح', meaningEn: 'Clarity and eloquence' },
      { word: 'حوار', row: 6, col: 3, dr: 0, dc: 1, meaningAr: 'تبادل الآراء باحترام', meaningEn: 'Constructive dialogue' },
    ],
  },
  {
    id: 4, packId: 'wisdom', titleAr: 'طريق الصبر', titleEn: 'Path of Patience', medallionWord: 'صبر', xpReward: 140,
    factAr: 'الصبر والعزيمة هما رفيقا الخطاط والرحالة في كل مشروع عظيم.',
    factEn: 'Patience and resolve were prized by calligraphers and travelers on long journeys.',
    words: [
      { word: 'صبر', row: 1, col: 0, dr: 0, dc: 1, meaningAr: 'الثبات عند التحديات', meaningEn: 'Steadfast perseverance' },
      { word: 'عزم', row: 3, col: 2, dr: 0, dc: 1, meaningAr: 'الإرادة القوية على المضي', meaningEn: 'Firm determination' },
      { word: 'وفاء', row: 5, col: 0, dr: 0, dc: 1, meaningAr: 'حفظ العهد والمودة', meaningEn: 'Loyalty and faithfulness' },
      { word: 'رشد', row: 7, col: 4, dr: 0, dc: 1, meaningAr: 'الهداية وصواب التدبير', meaningEn: 'Sound guidance and maturity' },
    ],
  },
  {
    id: 5, packId: 'nature', titleAr: 'واحة النخيل', titleEn: 'Palm Oasis', medallionWord: 'نخل', xpReward: 140,
    factAr: 'استخدم المهندسون القدماء قنوات الأفلاج الجوفية لحفظ الماء من التبخر في الواحات.',
    factEn: 'Ancient engineers built underground falaj channels to guide cool spring water to oases.',
    words: [
      { word: 'نخل', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'شجر الصحراء المبارك', meaningEn: 'Graceful desert palm tree' },
      { word: 'ماء', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'سر الحياة والنماء', meaningEn: 'Water, source of life' },
      { word: 'واحة', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'خضرة وماء في قلب الرمال', meaningEn: 'Verdant desert oasis' },
      { word: 'نسيم', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'هواء عليل لطيف', meaningEn: 'Gentle cooling breeze' },
    ],
  },
  {
    id: 6, packId: 'nature', titleAr: 'البحر والساحل', titleEn: 'Sea & Shore', medallionWord: 'بحر', xpReward: 140,
    factAr: 'اعتمد البحارة العرب على الشراع المثلث للإبحار بذكاء حتى في مواجهة الرياح الجانبية.',
    factEn: 'Arab dhow captains mastered the triangular lateen sail to tack smoothly against winds.',
    words: [
      { word: 'بحر', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'الماء الواسع الممتد', meaningEn: 'Open sea and ocean' },
      { word: 'موج', row: 1, col: 4, dr: 1, dc: 0, meaningAr: 'حركة الماء على السطح', meaningEn: 'Rolling ocean wave' },
      { word: 'مرجان', row: 3, col: 0, dr: 0, dc: 1, meaningAr: 'شعاب بحرية زاهية', meaningEn: 'Vibrant marine coral' },
      { word: 'شراع', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'ما يدفع المركب بالريح', meaningEn: 'Canvas sail catching wind' },
    ],
  },
  {
    id: 7, packId: 'nature', titleAr: 'حديقة الورد', titleEn: 'Rose Garden', medallionWord: 'ورد', xpReward: 150,
    factAr: 'صُممت الحدائق الأندلسية لتجمع بين خرير الماء وعطر الريحان والياسمين.',
    factEn: 'Andalusian courtyards paired gentle fountains with fragrant basil, jasmine, and roses.',
    words: [
      { word: 'ورد', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'زهر عطر بديع الألوان', meaningEn: 'Fragrant garden rose' },
      { word: 'مطر', row: 2, col: 3, dr: 1, dc: 0, meaningAr: 'غيث السماء للأرض', meaningEn: 'Refreshing rain from the sky' },
      { word: 'غصن', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'فرع الشجرة المورق', meaningEn: 'Leafy bough or branch' },
      { word: 'ريحان', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'نبت طيب الرائحة', meaningEn: 'Sweet basil herb' },
    ],
  },
  {
    id: 8, packId: 'nature', titleAr: 'جبال السحاب', titleEn: 'Cloud Peaks', medallionWord: 'جبل', xpReward: 150,
    factAr: 'تتميز الصحراء العربية بتنوع تضاريسها بين الكثبان الذهبية والأودية الصخرية العميقة.',
    factEn: 'Arabian landscapes span sweeping golden dunes, emerald wadis, and high mountain peaks.',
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
    factAr: 'أكثر من نصف أسماء النجوم اللامعة المستخدمة عالمياً اليوم تعود إلى أصول عربية.',
    factEn: 'Many of the brightest named stars in modern astronomy trace back to Arabic star catalogs.',
    words: [
      { word: 'قمر', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'منير الليالي ومقياس الشهور', meaningEn: 'Moon guiding lunar months' },
      { word: 'نجم', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'جرم مضيء في الفضاء', meaningEn: 'Shining star above' },
      { word: 'فلك', row: 4, col: 3, dr: 0, dc: 1, meaningAr: 'مدار الكواكب والنجوم', meaningEn: 'Celestial orbit & astronomy' },
      { word: 'سماء', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'الفضاء الرحب فوقنا', meaningEn: 'The vast canopy of sky' },
    ],
  },
  {
    id: 10, packId: 'astronomy', titleAr: 'أدوات الرصد', titleEn: 'Observatory Tools', medallionWord: 'فجر', xpReward: 160,
    factAr: 'أنشأ المراصد الكبرى في بغداد ومراغة وسمرقند أدوات نحاسية دقيقة لحساب الفصول.',
    factEn: 'Observatories in Baghdad, Maragheh, and Samarkand built grand brass arcs to chart seasons.',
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
    factAr: 'وصف عبد الرحمن الصوفي مجرة أندروميدا في كتابه «صور الكواكب» قبل التلسكوب بقرون.',
    factEn: 'Al-Sufi recorded the Andromeda galaxy in his Book of Fixed Stars centuries before telescopes.',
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
    factAr: 'أُتقِن تحديد خط العرض في عرض البحر عبر قياس ارتفاع النجم القطبي بأداة الكمال.',
    factEn: 'Navigators found sea latitude by measuring the Pole Star altitude with a simple wooden kamal.',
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
    factAr: 'تُقاس نسبة كل حرف في الخط العربي بعدد النقاط التي يتركها سن القصبة المقطوط.',
    factEn: 'Classical Arabic letter proportions are measured in rhomboid dots drawn with the reed nib.',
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
    factAr: 'تجمع لوحة كلمات النور سبع قيم مضيئة في لوحة واحدة متناسقة.',
    factEn: 'Words of Light gathers seven luminous classical virtues inside one harmonious board.',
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
    factAr: 'وضع ابن مقلة قواعد هندسة الخط المنسوب في القرن العاشر لتصبح معياراً جمالياً خالداً.',
    factEn: 'Ibn Muqla formulated geometric script proportions in the 10th century still taught today.',
    words: [
      { word: 'ثلث', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'سيد الخطوط العربية', meaningEn: 'Majestic Thuluth script' },
      { word: 'نسخ', row: 2, col: 3, dr: 0, dc: 1, meaningAr: 'خط الكتب والمصاحف الواضح', meaningEn: 'Clear book Naskh script' },
      { word: 'رقعة', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'خط يومي سريع ومتوازن', meaningEn: 'Compact everyday Ruqah' },
      { word: 'قلم', row: 5, col: 5, dr: 1, dc: 0, meaningAr: 'آلة الإبداع والكتابة', meaningEn: 'The artist’s reed pen' },
      { word: 'كوفي', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'أقدم الخطوط الهندسية', meaningEn: 'Geometric Kufic style' },
    ],
  },
  {
    id: 16, packId: 'calligraphy', titleAr: 'تحفة المحراب', titleEn: 'Grand Mihrab', medallionWord: 'سلام', xpReward: 210,
    factAr: 'تُزخرف الهوامش بماء الذهب والأزرق اللازوردي المصنوع من حجر اللازورد الثمين.',
    factEn: 'Master illuminators gilded borders with real gold leaf and vibrant lapis lazuli blue.',
    words: [
      { word: 'سلام', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'الوئام والسكينة التامة', meaningEn: 'Serene peace and harmony' },
      { word: 'زخرفة', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'فن التوريق والهندسة', meaningEn: 'Ornamental arabesque art' },
      { word: 'إتقان', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'بلوغ الغاية في الجودة', meaningEn: 'Craft mastery & precision' },
      { word: 'محراب', row: 5, col: 2, dr: 0, dc: 1, meaningAr: 'قوس معماري بديع التزيين', meaningEn: 'Ornate pointed arch niche' },
      { word: 'ذهب', row: 7, col: 0, dr: 0, dc: 1, meaningAr: 'ماء الذهب لتزيين اللوحات', meaningEn: 'Gold leaf illumination' },
    ],
  },
  // === 9×9 MASTER LEVELS (17–24) ===
  {
    id: 17, packId: 'architecture', titleAr: 'القباب والمآذن', titleEn: 'Domes & Minarets', medallionWord: 'قبة', gridSize: 9, xpReward: 240,
    factAr: 'ابتكر المعماريون القباب المزدوجة لتمنح المساجد ارتفاعاً مهيباً وصدى صوتياً صافياً.',
    factEn: 'Double-shell domes created soaring skylines while perfecting courtyard acoustics.',
    words: [
      { word: 'قبة', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'سقف مقوس يعلو القاعات والمنابر', meaningEn: 'Graceful rounded architectural dome' },
      { word: 'مئذنة', row: 0, col: 4, dr: 0, dc: 1, meaningAr: 'برج شامخ يرتفع منه النداء', meaningEn: 'Tall slender minaret tower' },
      { word: 'إيوان', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'قاعة مفتوحة على الفناء الواسع', meaningEn: 'Vaulted hall open to a courtyard' },
      { word: 'رواق', row: 4, col: 2, dr: 1, dc: 1, meaningAr: 'ممر مسقوف تحمله الأعمدة', meaningEn: 'Shaded colonnaded gallery arcade' },
      { word: 'قنطرة', row: 3, col: 7, dr: 1, dc: 0, meaningAr: 'جسر مقوس يعبر الماء أو الطريق', meaningEn: 'Arched stone bridge or aqueduct' },
      { word: 'رخام', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'حجر مصقول فاخر للبناء', meaningEn: 'Polished marble stone inlay' },
    ],
  },
  {
    id: 18, packId: 'architecture', titleAr: 'سحر الفسيفساء', titleEn: 'Mosaic Courtyards', medallionWord: 'فسيفساء', gridSize: 9, xpReward: 250,
    factAr: 'تتكون المقرنصات من مئات الأوجه الهندسية الصغيرة التي توزع الضوء بنعومة مذهلة.',
    factEn: 'Muqarnas honeycomb vaults scatter daylight softly across arches and alcoves.',
    words: [
      { word: 'صحن', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'الفناء الداخلي المفتوح للسماء', meaningEn: 'Open sunlit inner courtyard' },
      { word: 'نافورة', row: 1, col: 0, dr: 1, dc: 1, meaningAr: 'فوارة ماء تبرد الأجواء', meaningEn: 'Cooling carved stone fountain' },
      { word: 'فسيفساء', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'لوحات من مكعبات الزجاج والحجر', meaningEn: 'Glazed geometric mosaic tilework' },
      { word: 'مقرنص', row: 2, col: 4, dr: 0, dc: 1, meaningAr: 'زخرفة هندسية تشبه خلايا النحل', meaningEn: 'Tiered honeycomb vault carving' },
      { word: 'عمود', row: 4, col: 8, dr: 1, dc: 0, meaningAr: 'دعامة أسطوانية تحمل العقود', meaningEn: 'Slender carved stone column' },
      { word: 'شرفة', row: 5, col: 0, dr: 1, dc: 0, meaningAr: 'مكان مرتفع مطل على الحديقة', meaningEn: 'Overlooking latticework balcony' },
    ],
  },
  {
    id: 19, packId: 'architecture', titleAr: 'قصور الأندلس', titleEn: 'Al-Andalus Palaces', medallionWord: 'قصر', gridSize: 9, xpReward: 260,
    factAr: 'نُحتت جدران قصر الحمراء بتوازن دقيق بين العمارة والخط والشعر والماء الجاري.',
    factEn: 'The Alhambra balances geometry, carved poetry, filtered light, and flowing water.',
    words: [
      { word: 'قصر', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'صرح معماري واسع وفخم', meaningEn: 'Grand fortified palace complex' },
      { word: 'حديقة', row: 1, col: 3, dr: 0, dc: 1, meaningAr: 'بستان منسق بالأشجار والماء', meaningEn: 'Terraced courtyard garden' },
      { word: 'باب', row: 2, col: 1, dr: 1, dc: 0, meaningAr: 'مدخل منقوش بالخشب والنحاس', meaningEn: 'Ornate brass-studded doorway' },
      { word: 'حصن', row: 3, col: 4, dr: 1, dc: 1, meaningAr: 'بناء منيع يحمي المدينة', meaningEn: 'High stone citadel fortress' },
      { word: 'جسر', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'معبر حجري يربط الضفتين', meaningEn: 'Stone river crossing bridge' },
      { word: 'بلاط', row: 8, col: 4, dr: 0, dc: 1, meaningAr: 'خزف مزجج يكسو الجدران', meaningEn: 'Glazed ceramic floor tile' },
    ],
  },
  {
    id: 20, packId: 'architecture', titleAr: 'منارة المتوسط', titleEn: 'Coastal Beacons', medallionWord: 'منارة', gridSize: 9, xpReward: 270,
    factAr: 'كانت منارة الإسكندرية إحدى عجائب الدنيا القديمة وهدت السفن لقرون طويلة.',
    factEn: 'The Lighthouse of Alexandria guided Mediterranean mariners for centuries.',
    words: [
      { word: 'منارة', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'برج مضيء يهدي السفن ليلاً', meaningEn: 'Coastal lighthouse beacon' },
      { word: 'زليج', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'فسيفساء مغربية ملونة باليد', meaningEn: 'Hand-cut zellige mosaic tile' },
      { word: 'مصباح', row: 2, col: 8, dr: 1, dc: 0, meaningAr: 'قنديل زجاجي ينير الأرجاء', meaningEn: 'Suspended brass glass lantern' },
      { word: 'تاج', row: 3, col: 4, dr: 1, dc: 1, meaningAr: 'أعلى العمود المزخرف بالنبات', meaningEn: 'Carved floral column capital' },
      { word: 'قوس', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'عقد حجري يجمع الجمال والمتانة', meaningEn: 'Pointed architectural arch' },
      { word: 'صرح', row: 8, col: 5, dr: 0, dc: 1, meaningAr: 'بناء مرتفع عظيم البنيان', meaningEn: 'Monumental soaring edifice' },
    ],
  },
  {
    id: 21, packId: 'science', titleAr: 'ديوان الجبر', titleEn: 'House of Algebra', medallionWord: 'جبر', gridSize: 9, xpReward: 280,
    factAr: 'من اسم العالم محمد بن موسى الخوارزمي اشتقت كلمة «Algorithm» المستخدمة في الحاسوب اليوم.',
    factEn: 'The modern word "algorithm" comes directly from the name of mathematician Al-Khwarizmi.',
    words: [
      { word: 'جبر', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'علم المعادلات وإعادة التوازن', meaningEn: 'Algebra — science of equations' },
      { word: 'هندسة', row: 0, col: 4, dr: 0, dc: 1, meaningAr: 'علم الأشكال والمساحات والأبعاد', meaningEn: 'Geometry & architectural design' },
      { word: 'منطق', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'قواعد الاستدلال العقلي السليم', meaningEn: 'Logic and sound reasoning' },
      { word: 'خوارزم', row: 2, col: 8, dr: 1, dc: 0, meaningAr: 'نسبة لرائد الخوارزميات والجبر', meaningEn: 'Root of algorithms & calculation' },
      { word: 'رقم', row: 4, col: 2, dr: 1, dc: 1, meaningAr: 'رمز عددي لحساب المقادير', meaningEn: 'Numeral symbol in arithmetic' },
      { word: 'برهان', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'دليل قاطع يثبت صحة النظرية', meaningEn: 'Rigorous mathematical proof' },
    ],
  },
  {
    id: 22, packId: 'science', titleAr: 'مختبر البصريات', titleEn: 'Optics Chamber', medallionWord: 'مناظر', gridSize: 9, xpReward: 290,
    factAr: 'أثبت ابن الهيثم أن العين ترى الأشياء لأن الضوء ينعكس منها ويدخل إلى البؤبؤ.',
    factEn: 'Ibn al-Haytham proved vision happens when light reflects off objects into the eye.',
    words: [
      { word: 'مناظر', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'علم الضوء والرؤية والانعكاس', meaningEn: 'Classical science of optics' },
      { word: 'عدسة', row: 2, col: 3, dr: 0, dc: 1, meaningAr: 'زجاج مقوس يجمع أشعة الضوء', meaningEn: 'Curved focusing glass lens' },
      { word: 'مرآة', row: 1, col: 8, dr: 1, dc: 0, meaningAr: 'سطح مصقول يعكس الصورة', meaningEn: 'Polished reflective mirror' },
      { word: 'شعاع', row: 3, col: 0, dr: 1, dc: 1, meaningAr: 'خط الضوء الساري في الفضاء', meaningEn: 'Straight traveling ray of light' },
      { word: 'طيف', row: 5, col: 5, dr: 0, dc: 1, meaningAr: 'ألوان الضوء المتحلل في المنشور', meaningEn: 'Color spectrum of refracted light' },
      { word: 'بصر', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'حاسة الرؤية وإدراك الأشكال', meaningEn: 'Sight and visual perception' },
    ],
  },
  {
    id: 23, packId: 'science', titleAr: 'دار الشفاء', titleEn: 'House of Healing', medallionWord: 'بيمارستان', gridSize: 9, xpReward: 300,
    factAr: 'ضمت البيمارستانات الكبرى أجنحة مجانية وقاعات تعليم وصيدليات مجهزة بالأعشاب.',
    factEn: 'Historic bimaristan hospitals featured free wards, pharmacies, and medical libraries.',
    words: [
      { word: 'طب', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'علم حفظ الصحة وعلاج المرض', meaningEn: 'Medicine and healing arts' },
      { word: 'دواء', row: 0, col: 5, dr: 0, dc: 1, meaningAr: 'مستحضر طبي نافع للعلاج', meaningEn: 'Remedy prepared for healing' },
      { word: 'شفا', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'استرداد العافية والصحة التامة', meaningEn: 'Recovery and restored health' },
      { word: 'عطار', row: 2, col: 4, dr: 1, dc: 1, meaningAr: 'خبير الأعشاب والتركيبات الطبيعية', meaningEn: 'Apothecary & herbalist scholar' },
      { word: 'نبض', row: 4, col: 1, dr: 1, dc: 0, meaningAr: 'دقات القلب في المعصم', meaningEn: 'Steady diagnostic heartbeat pulse' },
      { word: 'بيمارستان', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'مستشفى تعليمي متكامل تاريخياً', meaningEn: 'Historic teaching hospital center' },
    ],
  },
  {
    id: 24, packId: 'science', titleAr: 'قمة الإبداع', titleEn: 'Summit of Discovery', medallionWord: 'إبداع', gridSize: 9, xpReward: 350,
    factAr: 'جمع العلماء بين التجربة الدقيقة والميزان الحساس والكتابة المنهجية لنقل العلم.',
    factEn: 'Scholars paired careful experiments, brass balances, and clear journals to advance discovery.',
    words: [
      { word: 'إبداع', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'إتيان الفكرة الأصيلة والجميلة', meaningEn: 'Original creativity and insight' },
      { word: 'ابتكار', row: 2, col: 3, dr: 0, dc: 1, meaningAr: 'اختراع حلول جديدة ومفيدة', meaningEn: 'Inventive problem-solving' },
      { word: 'كيمياء', row: 3, col: 0, dr: 1, dc: 0, meaningAr: 'علم المواد والتقطير والتفاعل', meaningEn: 'Chemistry and distillation' },
      { word: 'مختبر', row: 3, col: 2, dr: 1, dc: 1, meaningAr: 'مكان التجربة العلمية الدقيقة', meaningEn: 'Experimental research laboratory' },
      { word: 'ميزان', row: 8, col: 4, dr: 0, dc: 1, meaningAr: 'أداة قياس الوزن والعدل الدقيق', meaningEn: 'Precision balance scale' },
    ],
  },
  // === PACK 7: HERITAGE & HISTORY (Levels 25-32, 9×9) ===
  {
    id: 25, packId: 'history', titleAr: 'مدن النور', titleEn: 'Cities of Light', medallionWord: 'بغداد', gridSize: 9, xpReward: 260,
    factAr: 'كانت بغداد وقرطبة ودمشق والقاهرة مراكز إشعاع علمي وفني عالمي.',
    factEn: 'Baghdad, Cordoba, Damascus, and Cairo led medieval science, libraries, and design.',
    words: [
      { word: 'بغداد', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'حاضرة العلم وبيت الحكمة', meaningEn: 'Baghdad — city of the House of Wisdom' },
      { word: 'قرطبة', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'جوهرة الأندلس والمكتبات', meaningEn: 'Cordoba — jewel of Al-Andalus' },
      { word: 'دمشق', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'أقدم عاصمة مأهولة في التاريخ', meaningEn: 'Damascus — ancient city of jasmines' },
      { word: 'القاهرة', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'مدينة الألف مئذنة والعلم', meaningEn: 'Cairo — city of libraries & arches' },
      { word: 'فاس', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'موطن أقدم جامعة مستمرة', meaningEn: 'Fez — home of Al-Qarawiyyin' },
    ],
  },
  {
    id: 26, packId: 'history', titleAr: 'ديوان المخطوطات', titleEn: 'Hall of Scrolls', medallionWord: 'مخطوط', gridSize: 9, xpReward: 270,
    factAr: 'استخدم الوراقون الحبر المصنوع من السناج والصمغ العربي ليبقى واضحاً قروناً طويلة.',
    factEn: 'Carbon ink blended with gum arabic stayed crisp on paper for over a thousand years.',
    words: [
      { word: 'مخطوط', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'كتاب نُسخ بخط اليد بعناية', meaningEn: 'Hand-copied manuscript book' },
      { word: 'فهرس', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'دليل منظم لكتب المكتبة', meaningEn: 'Organized library catalog' },
      { word: 'ترجمة', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'نقل العلوم بين اللغات', meaningEn: 'Translation preserving knowledge' },
      { word: 'مجلد', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'كتاب ضخم مغلف بالجلد', meaningEn: 'Bound leather-cover volume' },
      { word: 'تراث', row: 8, col: 3, dr: 0, dc: 1, meaningAr: 'إرث الأجيال العلمي والثقافي', meaningEn: 'Cultural & scientific heritage' },
    ],
  },
  {
    id: 27, packId: 'history', titleAr: 'رواد الحضارة', titleEn: 'Great Scholars', medallionWord: 'حضارة', gridSize: 9, xpReward: 280,
    factAr: 'تُظهر أسماء العلماء العرب على خرائط القمر تقدير العالم لإسهاماتهم الخالدة.',
    factEn: 'Over twenty lunar craters bear the names of Golden Age astronomers and physicians.',
    words: [
      { word: 'حضارة', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'ازدهار الفكر والعلوم والفنون', meaningEn: 'Flourishing civilization' },
      { word: 'موسوعة', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'كتاب جامع لشتى المعارف', meaningEn: 'Comprehensive encyclopedia' },
      { word: 'جامعة', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'صرح تعليمي لطلبة العلم', meaningEn: 'Historic university institution' },
      { word: 'إجازة', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'شهادة إتقان يمنحها المعلم', meaningEn: 'Scholarly mastery license' },
      { word: 'تاريخ', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'توثيق أحداث الأمم وعبرها', meaningEn: 'Recorded human history' },
    ],
  },
  {
    id: 28, packId: 'history', titleAr: 'سمرقند وبخارى', titleEn: 'Silk Road Capitals', medallionWord: 'سمرقند', gridSize: 9, xpReward: 290,
    factAr: 'ازدهرت صناعة الورق المتين في سمرقند منذ القرن الثامن الميلادي.',
    factEn: 'Samarkand became renowned for durable rag paper prized across Baghdad and Europe.',
    words: [
      { word: 'سمرقند', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'مدينة المراصد والورق الفاخر', meaningEn: 'Samarkand — observatory jewel' },
      { word: 'بخارى', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'موطن العلماء والكتب النادرة', meaningEn: 'Bukhara — cradle of scholars' },
      { word: 'خراسان', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'إقليم العلم والفلك القديم', meaningEn: 'Khorasan — center of learning' },
      { word: 'مرو', row: 6, col: 3, dr: 0, dc: 1, meaningAr: 'مدينة المكتبات الكبرى', meaningEn: 'Merv — famed library oasis' },
      { word: 'نيسابور', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'مركز الأدب والرياضيات', meaningEn: 'Nishapur — poets & mathematicians' },
    ],
  },
  {
    id: 29, packId: 'history', titleAr: 'موانئ المتوسط', titleEn: 'Mediterranean Lore', medallionWord: 'صقلية', gridSize: 9, xpReward: 290,
    factAr: 'التقت الثقافات العربية والإيطالية في صقلية لتُنتج أطالس وخرائط مدهشة.',
    factEn: 'Medieval Sicily bridged Arabic cartography and Mediterranean maritime traditions.',
    words: [
      { word: 'صقلية', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'جزيرة التقاء الحضارات', meaningEn: 'Sicily — crossroads island' },
      { word: 'باليرمو', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'مدينة الخريطة الفضية', meaningEn: 'Palermo — Al-Idrisi’s city' },
      { word: 'تونس', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'بوابة شمال إفريقيا الثقافية', meaningEn: 'Tunis — Maghreb capital' },
      { word: 'طليطلة', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'عاصمة الترجمة والساعات المائية', meaningEn: 'Toledo — translation hub' },
      { word: 'غرناطة', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'موطن الحمراء والحدائق المعلقة', meaningEn: 'Granada — Alhambra jewel' },
    ],
  },
  {
    id: 30, packId: 'history', titleAr: 'فنون النظم', titleEn: 'Classical Poetry', medallionWord: 'شعر', gridSize: 9, xpReward: 300,
    factAr: 'نُقشت أبيات الشعر الأندلسي على جدران القصور لتُقرأ كزخرفة فنية.',
    factEn: 'Poems were sculpted into Alhambra plasterwork so guests literally walked inside verses.',
    words: [
      { word: 'قصيدة', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'عمل شعري موزون ومقفّى', meaningEn: 'Classical metered Arabic poem' },
      { word: 'قافية', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'نغمة ختام الأبيات الشعرية', meaningEn: 'Harmonious poetic rhyme' },
      { word: 'مطلع', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'البيت الأول الافتتاحي', meaningEn: 'Opening verse of a poem' },
      { word: 'بلاغة', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'جمال التعبير ودقة المعنى', meaningEn: 'Eloquence & literary art' },
      { word: 'ديوان', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'مجموعة قصائد الشاعر', meaningEn: 'Collected book of poetry' },
    ],
  },
  {
    id: 31, packId: 'history', titleAr: 'الموسيقى والعود', titleEn: 'Music & Acoustics', medallionWord: 'عود', gridSize: 9, xpReward: 310,
    factAr: 'درس الكندي والفارابي نسب الأوتار الرياضية وعلاقتها بجمال النغمات.',
    factEn: 'Al-Kindi and Al-Farabi analyzed string ratios mathematically in treatises on acoustics.',
    words: [
      { word: 'مقام', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'سلم موسيقي عربي متميز', meaningEn: 'Classical Arabic melodic mode' },
      { word: 'إيقاع', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'تنظيم الزمن والنبض الموسيقي', meaningEn: 'Measured rhythmic cycle' },
      { word: 'وتر', row: 4, col: 3, dr: 0, dc: 1, meaningAr: 'خيط العود المشدود للنغم', meaningEn: 'Resonant lute string' },
      { word: 'قانون', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'آلة وترية رنانة بديعة', meaningEn: 'Ornate plucked qanun zither' },
      { word: 'نغم', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'صوت موسيقي عذب متوازن', meaningEn: 'Sweet musical melody' },
    ],
  },
  {
    id: 32, packId: 'history', titleAr: 'إرث الزمن', titleEn: 'Timeless Legacy', medallionWord: 'خلود', gridSize: 9, xpReward: 320,
    factAr: 'ما زالت مفاهيم الخوارزميات والجبر والمستشفيات العامة تخدم البشرية يومياً.',
    factEn: 'Algorithms, algebra, optics, and public hospitals remain pillars of daily modern life.',
    words: [
      { word: 'خلود', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'بقاء الأثر العلمي الجميل', meaningEn: 'Enduring timeless legacy' },
      { word: 'أصالة', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'التمسك بالجذور والإتقان', meaningEn: 'Authentic rooted craft' },
      { word: 'إرث', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'ما يتركه الرواد للأجيال', meaningEn: 'Inherited wisdom & gifts' },
      { word: 'نهضة', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'انطلاقة متجددة نحو العلم', meaningEn: 'Renaissance of learning' },
      { word: 'ريادة', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'سبق إلى الخير والابتكار', meaningEn: 'Pioneering leadership' },
    ],
  },
  // === PACK 8: SILK & SPICE TRADE (Levels 33-40, 9×9) ===
  {
    id: 33, packId: 'trade', titleAr: 'قوافل الصحراء', titleEn: 'Desert Caravans', medallionWord: 'قافلة', gridSize: 9, xpReward: 300,
    factAr: 'وفرت الخانات على طرق التجارة مبيتاً آمناً ومياه عذبة للمسافرين.',
    factEn: 'Fortified caravanserais welcomed merchants with cool courtyards and fresh wells.',
    words: [
      { word: 'قافلة', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'جماعة مسافرين عبر الصحراء', meaningEn: 'Desert merchant caravan' },
      { word: 'خان', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'نُزل آمن على طريق القوافل', meaningEn: 'Caravanserai resting inn' },
      { word: 'هودج', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'مقعد مظلل فوق ظهر الجمل', meaningEn: 'Shaded camel saddle canopy' },
      { word: 'دليل', row: 6, col: 3, dr: 0, dc: 1, meaningAr: 'خبير مسالك النجوم والرمال', meaningEn: 'Expert star-path guide' },
      { word: 'مئونة', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'زاد الرحلة من تمر وماء', meaningEn: 'Provisions of dates & water' },
    ],
  },
  {
    id: 34, packId: 'trade', titleAr: 'سوق التوابل', titleEn: 'Spice Bazaar', medallionWord: 'زعفران', gridSize: 9, xpReward: 310,
    factAr: 'كان الزعفران والقرنفل والقرفة أغلى وزناً من الفضة في أسواق أوروبا القديمة.',
    factEn: 'Saffron, cloves, and cinnamon were once treasured as richly as silver.',
    words: [
      { word: 'زعفران', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'أثمن التوابل الذهبية العطرة', meaningEn: 'Golden saffron spice threads' },
      { word: 'قرنفل', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'توابل زكية من جزر الشرق', meaningEn: 'Aromatic eastern clove buds' },
      { word: 'قرفة', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'لحاء عطري دافئ من سيلان', meaningEn: 'Warm Ceylon cinnamon bark' },
      { word: 'هيل', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'ملك البهارات في القهوة العربية', meaningEn: 'Fragrant green cardamom' },
      { word: 'زنجبيل', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'جذر عطري نافع وشهي', meaningEn: 'Warm aromatic ginger root' },
    ],
  },
  {
    id: 35, packId: 'trade', titleAr: 'كنوز اللؤلؤ', titleEn: 'Pearl Markets', medallionWord: 'لؤلؤ', gridSize: 9, xpReward: 320,
    factAr: 'اشتهر الخليج العربي بأجود أنواع اللؤلؤ الطبيعي على مستوى العالم.',
    factEn: 'Gulf pearl divers supplied renowned jewelers from Baghdad to Venice.',
    words: [
      { word: 'لؤلؤ', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'جوهرة البحر الطبيعية البيضاء', meaningEn: 'Natural lustrous ocean pearl' },
      { word: 'مرجان', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'حجر بحري أحمر جميل', meaningEn: 'Polished deep-sea red coral' },
      { word: 'عنبر', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'عطر بحري ثمين نادر', meaningEn: 'Rare ambergris fragrance' },
      { word: 'مسك', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'طيب عريق فاخر الرائحة', meaningEn: 'Timeless prized musk scent' },
      { word: 'بخور', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'دخان عطر للضيافة والترحيب', meaningEn: 'Welcoming fragrant incense' },
    ],
  },
  {
    id: 36, packId: 'trade', titleAr: 'طريق الحرير', titleEn: 'Silk & Looms', medallionWord: 'حرير', gridSize: 9, xpReward: 330,
    factAr: 'أُخذت كلمة Damask للأقمشة المنسوجة مباشرة من اسم مدينة دمشق.',
    factEn: 'The English textile word "damask" comes directly from Damascus weavers.',
    words: [
      { word: 'حرير', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'نسيج فاخر ناعم ولامع', meaningEn: 'Lustrous woven silk fabric' },
      { word: 'ديباج', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'قماش مزركش بخيوط الذهب', meaningEn: 'Gold-threaded brocade cloth' },
      { word: 'نول', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'آلة النسج الخشبية الدقيقة', meaningEn: 'Wooden hand-weaving loom' },
      { word: 'قطن', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'ألياف طبيعية بيضاء باردة', meaningEn: 'Soft breathable white cotton' },
      { word: 'سجاد', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'بساط فني بنقوش هندسية', meaningEn: 'Geometric hand-knotted carpet' },
    ],
  },
  {
    id: 37, packId: 'trade', titleAr: 'صكوك الصرافين', titleEn: 'Early Commerce', medallionWord: 'صك', gridSize: 9, xpReward: 340,
    factAr: 'تُشتق كلمة "Cheque" المصرفية من الكلمة العربية «صك» التي سهلّت سفر التجار.',
    factEn: 'The modern banking word "cheque" descends directly from the Arabic "sakk".',
    words: [
      { word: 'دينار', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'عملة ذهبية دقيقة الوزن', meaningEn: 'Precision gold dinar coin' },
      { word: 'درهم', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'عملة فضية للتجارة اليومية', meaningEn: 'Classic silver dirham coin' },
      { word: 'مكيال', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'أداة قياس الحبوب بالعدل', meaningEn: 'Standard fair grain measure' },
      { word: 'أمانة', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'الصدق في حفظ حقوق الناس', meaningEn: 'Trustworthiness in trade' },
      { word: 'سوق', row: 8, col: 3, dr: 0, dc: 1, meaningAr: 'ملتقى التجار والحرفيين', meaningEn: 'Bustling artisan bazaar' },
    ],
  },
  {
    id: 38, packId: 'trade', titleAr: 'فنون الزجاج والخزف', titleEn: 'Glass & Ceramics', medallionWord: 'خزف', gridSize: 9, xpReward: 340,
    factAr: 'ابتكر الخزّافون في العراق ومصر تقنية البريق المعدني اللامع على الأواني.',
    factEn: 'Golden Age potters invented iridescent lustreware glazes admired worldwide.',
    words: [
      { word: 'خزف', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'أوانٍ فخارية مطلية ومزخرفة', meaningEn: 'Glazed artistic ceramic ware' },
      { word: 'بلور', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'زجاج نقي شفاف كالماء', meaningEn: 'Pure clear cut crystal glass' },
      { word: 'نحاس', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'معدن دافئ منقوش يدوياً', meaningEn: 'Hand-engraved warm brass' },
      { word: 'فضة', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'معدن أبيض براق للتطعيم', meaningEn: 'Silver filigree & inlay' },
      { word: 'بريق', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'لمعان ذهبي يزين الخزف', meaningEn: 'Metallic lustre glaze sheen' },
    ],
  },
  {
    id: 39, packId: 'trade', titleAr: 'موانئ العالم', titleEn: 'Grand Harbors', medallionWord: 'ميناء', gridSize: 9, xpReward: 350,
    factAr: 'ساهمت السفن التجارية في تبادل الورق والعلوم والكتب إلى جانب البضائع.',
    factEn: 'Trade ships carried manuscripts, lenses, and star tables alongside silk and spices.',
    words: [
      { word: 'ميناء', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'مرسى آمن للسفن والتجارة', meaningEn: 'Sheltered coastal harbor' },
      { word: 'بضاعة', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'سلع نافعة يتبادلها التجار', meaningEn: 'Valued merchant goods' },
      { word: 'جمرك', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'مكتب تنظيم الواردات بالميناء', meaningEn: 'Historic harbor customs hall' },
      { word: 'ربان', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'قائد السفينة الحكيم', meaningEn: 'Experienced ship captain' },
      { word: 'مرساة', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'ثقل حديدي يثبت السفينة', meaningEn: 'Sturdy forged iron anchor' },
    ],
  },
  {
    id: 40, packId: 'trade', titleAr: 'خاتمة الدروب', titleEn: 'Grand Master Board', medallionWord: 'إتقان', gridSize: 9, xpReward: 500,
    factAr: 'أتممت جميع مراحل كلمات النور الأربعين — أنت خطّاط وباحث لغوي بارع!',
    factEn: 'You have conquered all 40 Noor Words stages—master of Arabic vocabulary and craft!',
    words: [
      { word: 'إتقان', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'بلوغ أعلى درجات الجودة', meaningEn: 'Supreme craft perfection' },
      { word: 'بصيرة', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'فهم عميق ونور في العقل', meaningEn: 'Clear inner insight' },
      { word: 'سخاء', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'كرم العطاء للعلم والناس', meaningEn: 'Noble generosity of spirit' },
      { word: 'وقار', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'هدوء وهيبة واتزان', meaningEn: 'Dignified serene poise' },
      { word: 'ضياء', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'النور الذي يملأ الأفق', meaningEn: 'Luminous guiding radiance' },
    ],
  },
];

export const NOOR_WORDS_LEVELS: WordLevel[] = RAW_LEVEL_SPECS.map((spec) => {
  const gridSize = spec.gridSize || 8;
  const { grid, targets } = buildVerifiedGrid(spec.id * 17 + 3, spec.words, gridSize);
  return {
    id: spec.id,
    packId: spec.packId,
    packAr: PACK_META[spec.packId].packAr,
    packEn: PACK_META[spec.packId].packEn,
    titleAr: spec.titleAr,
    titleEn: spec.titleEn,
    medallionWord: spec.medallionWord,
    gridSize,
    grid,
    words: targets,
    xpReward: spec.xpReward,
    factAr: spec.factAr,
    factEn: spec.factEn,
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
  { id: 8, word: 'سلام', titleAr: 'ميدالية السلام', titleEn: 'Peace Medallion', level: 16, packAr: 'فنون القلم', packEn: 'Calligraphy Arts', descAr: 'تُفتح عند إتمام المرحلة 16 في باقة فنون القلم.', descEn: 'Unlocked by completing Level 16 in Calligraphy Arts.' },
  { id: 9, word: 'قبة', titleAr: 'ميدالية القبة', titleEn: 'Dome Medallion', level: 17, packAr: 'روائع العمارة', packEn: 'Architectural Wonders', descAr: 'أولى ميداليات ألواح 9×9 الاحترافية في العمارة.', descEn: 'First 9×9 master medallion celebrating historic domes.' },
  { id: 10, word: 'منارة', titleAr: 'ميدالية المنارة', titleEn: 'Beacon Medallion', level: 20, packAr: 'روائع العمارة', packEn: 'Architectural Wonders', descAr: 'تُفتح بإتمام منارة المتوسط ذات الألواح المتشابكة.', descEn: 'Unlocked upon finishing the Coastal Beacons 9×9 board.' },
  { id: 11, word: 'مناظر', titleAr: 'ميدالية البصريات', titleEn: 'Optics Medallion', level: 22, packAr: 'روّاد العلوم', packEn: 'Golden Age Science', descAr: 'تكريماً لإنجازات علم الضوء والعدسات والمرايا.', descEn: 'Honoring the pioneers of optics, lenses, and mirrors.' },
  { id: 12, word: 'إبداع', titleAr: 'ميدالية الإبداع', titleEn: 'Discovery Medallion', level: 24, packAr: 'روّاد العلوم', packEn: 'Golden Age Science', descAr: 'الوسام الأعلى لإتمام جميع مراحل رواد العلوم الـ 24.', descEn: 'Grand emblem for completing all 24 science & arts levels.' },
  { id: 13, word: 'بغداد', titleAr: 'ميدالية بغداد', titleEn: 'Baghdad Medallion', level: 25, packAr: 'تاريخ وحضارة', packEn: 'Heritage & History', descAr: 'تكريماً لبيت الحكمة وبداية باقة التاريخ والحضارة.', descEn: 'Honoring Baghdad and the Heritage & History pack.' },
  { id: 14, word: 'سمرقند', titleAr: 'ميدالية سمرقند', titleEn: 'Samarkand Medallion', level: 28, packAr: 'تاريخ وحضارة', packEn: 'Heritage & History', descAr: 'تُفتح بإتمام لوحة عواصم طريق الحرير.', descEn: 'Earned by solving the Silk Road Capitals 9×9 board.' },
  { id: 15, word: 'قافلة', titleAr: 'ميدالية القافلة', titleEn: 'Caravan Medallion', level: 33, packAr: 'دروب التجارة', packEn: 'Silk & Spice Trade', descAr: 'أولى ميداليات دروب التجارة والتوابل الشرقية.', descEn: 'First emblem of the Silk & Spice Trade pack.' },
  { id: 16, word: 'إتقان', titleAr: 'التاج الأعظم', titleEn: 'Grand Crown Medallion', level: 40, packAr: 'دروب التجارة', packEn: 'Silk & Spice Trade', descAr: 'أسمى وسام لإتمام جميع المراحل الأربعين!', descEn: 'Highest honor for conquering all 40 Noor Words levels!' },
];
