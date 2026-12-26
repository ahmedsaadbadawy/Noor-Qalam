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
  {
    id: 41, packId: 'wisdom', titleAr: 'مفاتيح البصيرة', titleEn: 'Keys to Insight', medallionWord: 'بصيرة', gridSize: 9, xpReward: 360,
    factAr: 'تبدأ الحكمة بالسؤال، ويقود التأمل الجاد إلى فهم أعمق.',
    factEn: 'Wisdom begins with questions, and reflection leads to deeper understanding.',
    words: [
      { word: 'فهم', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'إدراك المعنى واستيعابه', meaningEn: 'Comprehending meaning' },
      { word: 'وعي', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'انتباه العقل لما حوله', meaningEn: 'Awareness of what surrounds us' },
      { word: 'رأي', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'وجهة نظر مبنية على التفكير', meaningEn: 'A considered point of view' },
      { word: 'دليل', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'ما يرشد إلى الحقيقة', meaningEn: 'Evidence that guides us' },
      { word: 'يقين', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'ثبات المعرفة وطمأنينة القلب', meaningEn: 'Certainty and confidence' },
    ],
  },
  {
    id: 42, packId: 'wisdom', titleAr: 'أخلاق المجالس', titleEn: 'Virtues of the Gathering', medallionWord: 'خلق', gridSize: 9, xpReward: 365,
    factAr: 'تُبنى المجالس الطيبة على الاحترام وحسن الاستماع.',
    factEn: 'Good gatherings are built on respect and attentive listening.',
    words: [
      { word: 'لطف', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'رفق في القول والتعامل', meaningEn: 'Gentleness in words and actions' },
      { word: 'عفو', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'ترك المؤاخذة عند المقدرة', meaningEn: 'Forgiveness when one can respond' },
      { word: 'حلم', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'سعة الصدر وضبط النفس', meaningEn: 'Forbearance and self-control' },
      { word: 'عدل', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'إعطاء كل ذي حق حقه', meaningEn: 'Giving everyone their due' },
      { word: 'ود', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'محبة صادقة ومودة', meaningEn: 'Sincere affection' },
    ],
  },
  {
    id: 43, packId: 'wisdom', titleAr: 'رحلة التأمل', titleEn: 'A Journey of Reflection', medallionWord: 'تأمل', gridSize: 9, xpReward: 370,
    factAr: 'يمنح التأمل الهادئ فرصة لرؤية الأمور من زوايا جديدة.',
    factEn: 'Quiet reflection helps us see matters from new perspectives.',
    words: [
      { word: 'فكر', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'إعمال العقل في المعاني', meaningEn: 'Thought applied to meaning' },
      { word: 'نظر', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'تدبر وفحص الأمر', meaningEn: 'Careful consideration' },
      { word: 'عقل', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'ملكة التمييز والاستدلال', meaningEn: 'Reason and discernment' },
      { word: 'خبر', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'معرفة تصل بالتجربة', meaningEn: 'Knowledge gained through experience' },
      { word: 'درس', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'علم يُكتسب بالتعلم', meaningEn: 'A lesson gained through learning' },
    ],
  },
  {
    id: 44, packId: 'wisdom', titleAr: 'زاد المسافر', titleEn: 'Traveler’s Provision', medallionWord: 'زاد', gridSize: 9, xpReward: 375,
    factAr: 'المعرفة والخلق زادان ينفعان الإنسان في كل طريق.',
    factEn: 'Knowledge and good character serve every traveler.',
    words: [
      { word: 'صبر', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'ثبات أمام المشقة', meaningEn: 'Patience through hardship' },
      { word: 'عزم', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'قوة الإرادة', meaningEn: 'Resolve and determination' },
      { word: 'رفق', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'لين في المعاملة', meaningEn: 'Kindness in dealing' },
      { word: 'أمل', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'تطلع إلى الخير', meaningEn: 'Hope for what is good' },
      { word: 'سعي', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'عمل متواصل لبلوغ الهدف', meaningEn: 'Steady effort toward a goal' },
    ],
  },
  {
    id: 45, packId: 'wisdom', titleAr: 'ميزان الكلمات', titleEn: 'The Measure of Words', medallionWord: 'بيان', gridSize: 9, xpReward: 380,
    factAr: 'اختيار الكلمة المناسبة يجعل المعنى أوضح وأقرب.',
    factEn: 'Choosing the right word makes meaning clearer.',
    words: [
      { word: 'قول', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'ما ينطق به اللسان', meaningEn: 'What is spoken' },
      { word: 'لفظ', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'صورة الكلمة المنطوقة', meaningEn: 'A spoken expression' },
      { word: 'معنى', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'الفكرة التي تدل عليها الكلمة', meaningEn: 'The idea a word conveys' },
      { word: 'صدق', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'مطابقة الكلام للحقيقة', meaningEn: 'Truthfulness' },
      { word: 'نصح', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'إرادة الخير للآخرين', meaningEn: 'Sincere advice' },
    ],
  },
  {
    id: 46, packId: 'nature', titleAr: 'ألوان الربيع', titleEn: 'Colors of Spring', medallionWord: 'ربيع', gridSize: 9, xpReward: 385,
    factAr: 'تتنوع ألوان الأزهار مع اختلاف الضوء والتربة والمناخ.',
    factEn: 'Flower colors vary with light, soil, and climate.',
    words: [
      { word: 'زهر', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'نبات جميل متفتح', meaningEn: 'A blossoming flower' },
      { word: 'ندى', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'قطرات ماء على النبات', meaningEn: 'Dew on plants' },
      { word: 'عشب', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'نبات أخضر قصير', meaningEn: 'Green grass' },
      { word: 'غصن', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'فرع من فروع الشجرة', meaningEn: 'A tree branch' },
      { word: 'ثمر', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'نتاج النبات بعد الإزهار', meaningEn: 'Fruit produced by a plant' },
    ],
  },
  {
    id: 47, packId: 'nature', titleAr: 'حياة الغابة', titleEn: 'Forest Life', medallionWord: 'غابة', gridSize: 9, xpReward: 390,
    factAr: 'تؤدي الأشجار دوراً مهماً في حفظ التوازن البيئي.',
    factEn: 'Trees play an important role in ecological balance.',
    words: [
      { word: 'شجر', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'نبات له ساق وفروع', meaningEn: 'Trees and woody plants' },
      { word: 'ورق', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'أجزاء خضراء تصنع الغذاء', meaningEn: 'Leaves that make food' },
      { word: 'جذر', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'جزء النبات الممتد في التربة', meaningEn: 'A plant’s root' },
      { word: 'طير', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'حيوان مكسو بالريش', meaningEn: 'A feathered animal' },
      { word: 'عش', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'مسكن الطيور', meaningEn: 'A bird’s nest' },
    ],
  },
  {
    id: 48, packId: 'nature', titleAr: 'أسرار المطر', titleEn: 'Secrets of Rain', medallionWord: 'مطر', gridSize: 9, xpReward: 395,
    factAr: 'تبدأ دورة الماء بالتبخر ثم التكاثف والهطول.',
    factEn: 'The water cycle includes evaporation, condensation, and precipitation.',
    words: [
      { word: 'غيم', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'قطرات ماء دقيقة في السماء', meaningEn: 'Clouds of tiny water droplets' },
      { word: 'قطر', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'جزء صغير من الماء', meaningEn: 'A small drop of water' },
      { word: 'رعد', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'صوت ينتج عن البرق', meaningEn: 'Thunder following lightning' },
      { word: 'برق', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'وميض كهربائي في الجو', meaningEn: 'A flash of atmospheric electricity' },
      { word: 'سيل', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'ماء جارٍ بكثرة', meaningEn: 'A rushing flow of water' },
    ],
  },
  {
    id: 49, packId: 'nature', titleAr: 'سكان البحار', titleEn: 'Ocean Neighbors', medallionWord: 'بحر', gridSize: 9, xpReward: 400,
    factAr: 'تضم البحار كائنات متنوعة تتكيف مع بيئاتها المختلفة.',
    factEn: 'Seas host diverse creatures adapted to their environments.',
    words: [
      { word: 'سمك', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'حيوان مائي يتنفس بالخياشيم', meaningEn: 'Fish breathing through gills' },
      { word: 'حوت', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'ثديي بحري ضخم', meaningEn: 'A large marine mammal' },
      { word: 'دلفين', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'ثديي بحري ذكي', meaningEn: 'An intelligent marine mammal' },
      { word: 'صدف', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'غطاء صلب لبعض الرخويات', meaningEn: 'A shell of a mollusk' },
      { word: 'موج', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'حركة سطح الماء', meaningEn: 'Movement of the water surface' },
    ],
  },
  {
    id: 50, packId: 'nature', titleAr: 'رحلة النهر', titleEn: 'River Journey', medallionWord: 'نهر', gridSize: 9, xpReward: 405,
    factAr: 'تنقل الأنهار المياه والرواسب وتدعم حياة المجتمعات.',
    factEn: 'Rivers carry water and sediment and support communities.',
    words: [
      { word: 'منبع', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'موضع بداية النهر', meaningEn: 'The source of a river' },
      { word: 'مجرى', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'المسار الذي يسلكه الماء', meaningEn: 'The channel water follows' },
      { word: 'ضفة', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'جانب النهر', meaningEn: 'A riverbank' },
      { word: 'جسر', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'منشأة تعبر فوق الماء', meaningEn: 'A bridge over water' },
      { word: 'دلتا', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'أرض تتشكل عند مصب النهر', meaningEn: 'Land formed at a river mouth' },
    ],
  },
  {
    id: 51, packId: 'astronomy', titleAr: 'منازل القمر', titleEn: 'Phases of the Moon', medallionWord: 'هلال', gridSize: 9, xpReward: 410,
    factAr: 'تتغير هيئة القمر الظاهرة خلال الشهر بسبب موضعه بالنسبة للأرض والشمس.',
    factEn: 'The Moon’s visible phases change with its position relative to Earth and the Sun.',
    words: [
      { word: 'هلال', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'طور القمر الرفيع', meaningEn: 'The crescent phase' },
      { word: 'بدر', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'اكتمال قرص القمر', meaningEn: 'The full moon' },
      { word: 'محاق', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'طور اختفاء القمر', meaningEn: 'The new moon' },
      { word: 'كسوف', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'حجب جرم سماوي لآخر', meaningEn: 'An eclipse' },
      { word: 'مدار', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'مسار جرم حول آخر', meaningEn: 'An orbit' },
    ],
  },
  {
    id: 52, packId: 'astronomy', titleAr: 'خرائط السماء', titleEn: 'Maps of the Sky', medallionWord: 'نجم', gridSize: 9, xpReward: 415,
    factAr: 'تساعد الخرائط النجمية على التعرف إلى الكوكبات ومواقع النجوم.',
    factEn: 'Star maps help identify constellations and stellar positions.',
    words: [
      { word: 'كوكب', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'جرم يدور حول نجم', meaningEn: 'A planet orbiting a star' },
      { word: 'مذنب', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'جرم جليدي ذو ذيل', meaningEn: 'An icy body with a tail' },
      { word: 'شهاب', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'وميض ناتج عن دخول جسم جوي', meaningEn: 'A meteor streak' },
      { word: 'سديم', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'سحابة من الغاز والغبار', meaningEn: 'A cloud of gas and dust' },
      { word: 'مجرة', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'تجمع هائل من النجوم', meaningEn: 'A vast collection of stars' },
    ],
  },
  {
    id: 53, packId: 'astronomy', titleAr: 'رحلة الضوء', titleEn: 'Journey of Light', medallionWord: 'ضوء', gridSize: 9, xpReward: 420,
    factAr: 'يصل ضوء الشمس إلى الأرض في نحو ثماني دقائق.',
    factEn: 'Sunlight takes about eight minutes to reach Earth.',
    words: [
      { word: 'شمس', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'النجم الذي ينير الأرض', meaningEn: 'The star that lights Earth' },
      { word: 'ظل', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'منطقة يحجب عنها الضوء', meaningEn: 'An area blocked from light' },
      { word: 'طيف', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'مجموعة ألوان الضوء', meaningEn: 'A spectrum of light' },
      { word: 'عدسة', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'جسم يغير مسار الضوء', meaningEn: 'A lens that bends light' },
      { word: 'مرصد', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'مكان لمراقبة السماء', meaningEn: 'An astronomical observatory' },
    ],
  },
  {
    id: 54, packId: 'astronomy', titleAr: 'أسرار الكواكب', titleEn: 'Planetary Secrets', medallionWord: 'مدار', gridSize: 9, xpReward: 425,
    factAr: 'تختلف الكواكب في أحجامها وتركيبها وبعدها عن الشمس.',
    factEn: 'Planets differ in size, composition, and distance from the Sun.',
    words: [
      { word: 'عطارد', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'أقرب الكواكب إلى الشمس', meaningEn: 'The closest planet to the Sun' },
      { word: 'زهرة', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'كوكب شديد السطوع', meaningEn: 'A very bright planet' },
      { word: 'أرض', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'موطن الحياة المعروف', meaningEn: 'Our home planet' },
      { word: 'مريخ', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'الكوكب الأحمر', meaningEn: 'The red planet' },
      { word: 'زحل', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'كوكب تحيط به حلقات', meaningEn: 'The ringed planet' },
    ],
  },
  {
    id: 55, packId: 'astronomy', titleAr: 'أدوات الفلك', titleEn: 'Astronomy Instruments', medallionWord: 'فلك', gridSize: 9, xpReward: 430,
    factAr: 'طوّر علماء الفلك أدوات للرصد وقياس الزوايا وتحديد المواقع.',
    factEn: 'Astronomers developed tools to observe, measure angles, and locate objects.',
    words: [
      { word: 'رصد', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'متابعة الأجرام وتسجيلها', meaningEn: 'Observing and recording objects' },
      { word: 'زيج', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'جدول فلكي للحساب', meaningEn: 'An astronomical table' },
      { word: 'ربع', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'أداة لقياس الزوايا', meaningEn: 'An instrument for measuring angles' },
      { word: 'اسطرلاب', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'آلة فلكية لتحديد المواقع', meaningEn: 'An astronomical locating instrument' },
      { word: 'قطب', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'نقطة محور دوران السماء', meaningEn: 'A celestial pole' },
    ],
  },
  {
    id: 56, packId: 'calligraphy', titleAr: 'أسرار الخط', titleEn: 'Secrets of Calligraphy', medallionWord: 'خط', gridSize: 9, xpReward: 435,
    factAr: 'يجمع الخط العربي بين تناسق الحروف وجمال التكوين.',
    factEn: 'Arabic calligraphy combines balanced letters with beautiful composition.',
    words: [
      { word: 'مداد', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'الحبر المستخدم في الكتابة', meaningEn: 'Ink used for writing' },
      { word: 'قلم', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'أداة الكتابة والخط', meaningEn: 'A writing instrument' },
      { word: 'نقط', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'علامات تميز الحروف', meaningEn: 'Dots distinguishing letters' },
      { word: 'سطر', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'خط الكتابة المستقيم', meaningEn: 'A line of writing' },
      { word: 'حرف', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'وحدة من وحدات الكتابة', meaningEn: 'A letter' },
    ],
  },
  {
    id: 57, packId: 'calligraphy', titleAr: 'مدارس الخط', titleEn: 'Calligraphic Schools', medallionWord: 'ثلث', gridSize: 9, xpReward: 440,
    factAr: 'تطورت مدارس الخط العربي لتناسب المصاحف والعمارة والمراسلات.',
    factEn: 'Arabic calligraphic styles evolved for manuscripts, architecture, and correspondence.',
    words: [
      { word: 'نسخ', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'خط واضح لنسخ الكتب', meaningEn: 'A clear manuscript script' },
      { word: 'ثلث', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'خط ذو حروف متداخلة', meaningEn: 'An ornate calligraphic style' },
      { word: 'رقعة', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'خط سريع للكتابة اليومية', meaningEn: 'A swift everyday script' },
      { word: 'ديوان', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'خط زخرفي للمراسلات', meaningEn: 'An ornate chancery script' },
      { word: 'كوف', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'خط ذو طابع هندسي', meaningEn: 'A geometric script' },
    ],
  },
  {
    id: 58, packId: 'calligraphy', titleAr: 'زخرفة الحروف', titleEn: 'Letter Ornament', medallionWord: 'زخرف', gridSize: 9, xpReward: 445,
    factAr: 'تمنح الزخارف النباتية والهندسية اللوحات الخطية توازناً بصرياً.',
    factEn: 'Floral and geometric ornaments give calligraphic panels visual balance.',
    words: [
      { word: 'زخرف', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'تحسين الشكل بالنقوش', meaningEn: 'Decoration with patterns' },
      { word: 'نقش', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'رسم أو كتابة محفورة', meaningEn: 'An engraved design' },
      { word: 'مدور', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'شكل ذو انحناء دائري', meaningEn: 'A rounded form' },
      { word: 'امتداد', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'إطالة الحرف في التكوين', meaningEn: 'An extended letter stroke' },
      { word: 'تكوين', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'ترتيب العناصر في مساحة', meaningEn: 'Composition of elements' },
    ],
  },
  {
    id: 59, packId: 'calligraphy', titleAr: 'أدوات الكاتب', titleEn: 'The Scribe’s Tools', medallionWord: 'محبرة', gridSize: 9, xpReward: 450,
    factAr: 'اعتنى الخطاط باختيار الورق والحبر والقلم قبل بدء الكتابة.',
    factEn: 'Calligraphers carefully selected paper, ink, and reed pens.',
    words: [
      { word: 'ورق', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'سطح مناسب للكتابة', meaningEn: 'A surface for writing' },
      { word: 'بردي', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'مادة كتابة من نبات النيل', meaningEn: 'Writing material from papyrus' },
      { word: 'قصب', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'نبات يصنع منه قلم الخط', meaningEn: 'Reed used for pens' },
      { word: 'محبرة', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'وعاء حفظ الحبر', meaningEn: 'An ink pot' },
      { word: 'مشق', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'تدريب على رسم الحروف', meaningEn: 'Practice in forming letters' },
    ],
  },
  {
    id: 60, packId: 'calligraphy', titleAr: 'جمال التناسب', titleEn: 'Beauty of Proportion', medallionWord: 'ميزان', gridSize: 9, xpReward: 455,
    factAr: 'تساعد النسب المدروسة على اتساق الحروف وتوازن السطور.',
    factEn: 'Careful proportions create consistent letters and balanced lines.',
    words: [
      { word: 'نسبة', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'علاقة مقدار بآخر', meaningEn: 'A relation between quantities' },
      { word: 'قياس', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'تحديد الطول أو المقدار', meaningEn: 'Measurement' },
      { word: 'نظم', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'ترتيب العناصر بانسجام', meaningEn: 'Harmonious arrangement' },
      { word: 'تناسق', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'انسجام الأجزاء', meaningEn: 'Proportion and harmony' },
      { word: 'إبداع', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'إنتاج فكرة أو شكل جديد', meaningEn: 'Creative invention' },
    ],
  },
  {
    id: 61, packId: 'architecture', titleAr: 'بيوت الحكمة', titleEn: 'Houses of Wisdom', medallionWord: 'دار', gridSize: 9, xpReward: 460,
    factAr: 'تعكس العمارة احتياجات الناس والمناخ والمواد المتاحة.',
    factEn: 'Architecture reflects people’s needs, climate, and available materials.',
    words: [
      { word: 'دار', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'مسكن أو مبنى', meaningEn: 'A house or building' },
      { word: 'باب', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'مدخل يفتح ويغلق', meaningEn: 'A door or entrance' },
      { word: 'فناء', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'مساحة مفتوحة داخل المبنى', meaningEn: 'An inner courtyard' },
      { word: 'رواق', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'ممر مسقوف بالأعمدة', meaningEn: 'A covered colonnade' },
      { word: 'سقف', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'ما يغطي البناء من أعلى', meaningEn: 'A roof' },
    ],
  },
  {
    id: 62, packId: 'architecture', titleAr: 'أقواس وعقود', titleEn: 'Arches & Vaults', medallionWord: 'قوس', gridSize: 9, xpReward: 465,
    factAr: 'توزع الأقواس الأحمال على الدعامات وتسمح بفتح مساحات واسعة.',
    factEn: 'Arches distribute loads to supports and span wide openings.',
    words: [
      { word: 'قوس', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'بناء منحني فوق فتحة', meaningEn: 'A curved structure over an opening' },
      { word: 'عقد', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'قوس معماري مكتمل', meaningEn: 'An architectural arch' },
      { word: 'دعم', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'عنصر يحمل جزءاً من البناء', meaningEn: 'A supporting element' },
      { word: 'عمود', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'دعامة رأسية', meaningEn: 'A vertical column' },
      { word: 'حجر', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'مادة بناء طبيعية', meaningEn: 'A natural building stone' },
    ],
  },
  {
    id: 63, packId: 'architecture', titleAr: 'فن القباب', titleEn: 'Art of Domes', medallionWord: 'قبة', gridSize: 9, xpReward: 470,
    factAr: 'تغطي القباب فضاءات واسعة وتمنح المباني حضوراً مميزاً.',
    factEn: 'Domes cover broad spaces and give buildings a distinctive presence.',
    words: [
      { word: 'قبة', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'غطاء معماري نصف كروي', meaningEn: 'A domed roof' },
      { word: 'محراب', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'موضع القبلة في المسجد', meaningEn: 'A prayer niche' },
      { word: 'مئذنة', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'برج المسجد', meaningEn: 'A mosque minaret' },
      { word: 'صحن', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'ساحة داخلية مكشوفة', meaningEn: 'An open courtyard' },
      { word: 'فسيفساء', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'زخرفة من قطع صغيرة', meaningEn: 'Mosaic decoration' },
    ],
  },
  {
    id: 64, packId: 'architecture', titleAr: 'هندسة الماء', titleEn: 'Water Engineering', medallionWord: 'ساقية', gridSize: 9, xpReward: 475,
    factAr: 'ابتكر البناؤون وسائل لتخزين المياه ونقلها إلى المدن والحقول.',
    factEn: 'Builders devised ways to store and transport water to towns and fields.',
    words: [
      { word: 'بئر', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'حفرة يصل منها الماء الجوفي', meaningEn: 'A well reaching groundwater' },
      { word: 'قناة', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'مجرى صناعي للماء', meaningEn: 'An artificial water channel' },
      { word: 'سد', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'حاجز لحجز المياه', meaningEn: 'A dam holding water' },
      { word: 'خزان', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'موضع لتجميع الماء', meaningEn: 'A water reservoir' },
      { word: 'ساقية', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'آلة لرفع مياه الري', meaningEn: 'A water-lifting wheel' },
    ],
  },
  {
    id: 65, packId: 'architecture', titleAr: 'مدن وأسوار', titleEn: 'Cities & Walls', medallionWord: 'سور', gridSize: 9, xpReward: 480,
    factAr: 'كانت الأسوار جزءاً من منظومة حماية المدن التاريخية.',
    factEn: 'Walls formed part of the defenses of historic cities.',
    words: [
      { word: 'سور', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'جدار يحيط بمكان', meaningEn: 'A wall around a place' },
      { word: 'برج', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'بناء مرتفع للمراقبة', meaningEn: 'A watchtower' },
      { word: 'حصن', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'مبنى دفاعي محكم', meaningEn: 'A fortified stronghold' },
      { word: 'بوابة', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'مدخل رئيسي للمدينة', meaningEn: 'A city gate' },
      { word: 'زقاق', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'طريق ضيق بين البيوت', meaningEn: 'A narrow lane' },
    ],
  },
  {
    id: 66, packId: 'science', titleAr: 'علم الحساب', titleEn: 'The Science of Numbers', medallionWord: 'حساب', gridSize: 9, xpReward: 485,
    factAr: 'أسهم علماء الحضارة الإسلامية في تطوير طرق الحساب والجبر.',
    factEn: 'Scholars in the Islamic world advanced arithmetic and algebra.',
    words: [
      { word: 'عدد', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'قيمة تستخدم في العد', meaningEn: 'A value used for counting' },
      { word: 'جمع', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'ضم كميتين أو أكثر', meaningEn: 'Addition of quantities' },
      { word: 'طرح', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'إيجاد الفرق بين مقدارين', meaningEn: 'Subtraction' },
      { word: 'ضرب', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'جمع متكرر لمقادير متساوية', meaningEn: 'Multiplication' },
      { word: 'كسر', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'جزء من كل', meaningEn: 'A fraction' },
    ],
  },
  {
    id: 67, packId: 'science', titleAr: 'رواد الطب', titleEn: 'Pioneers of Medicine', medallionWord: 'طب', gridSize: 9, xpReward: 490,
    factAr: 'اعتمد الطب على الملاحظة والتدوين والتجربة السريرية.',
    factEn: 'Medicine advanced through observation, documentation, and clinical practice.',
    words: [
      { word: 'طبيب', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'مختص بعلاج المرضى', meaningEn: 'A medical practitioner' },
      { word: 'دواء', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'مادة تستخدم للعلاج', meaningEn: 'A medicinal remedy' },
      { word: 'نبض', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'حركة الشرايين مع القلب', meaningEn: 'The pulse' },
      { word: 'جسم', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'بنية الكائن الحي', meaningEn: 'The body' },
      { word: 'علاج', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'وسيلة لاستعادة الصحة', meaningEn: 'A treatment' },
    ],
  },
  {
    id: 68, packId: 'science', titleAr: 'علم البصريات', titleEn: 'Science of Optics', medallionWord: 'بصر', gridSize: 9, xpReward: 495,
    factAr: 'بحث العلماء في الضوء والرؤية والعدسات والانعكاس.',
    factEn: 'Scholars investigated light, vision, lenses, and reflection.',
    words: [
      { word: 'بصر', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'حاسة الرؤية', meaningEn: 'The sense of sight' },
      { word: 'ضوء', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'إشعاع مرئي', meaningEn: 'Visible light' },
      { word: 'عدسة', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'جسم يكسر الأشعة', meaningEn: 'A lens refracting rays' },
      { word: 'مرآة', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'سطح يعكس الضوء', meaningEn: 'A reflective surface' },
      { word: 'ظل', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'منطقة لا يصلها الضوء', meaningEn: 'A shadow' },
    ],
  },
  {
    id: 69, packId: 'science', titleAr: 'مختبر العناصر', titleEn: 'Elements Laboratory', medallionWord: 'عنصر', gridSize: 9, xpReward: 500,
    factAr: 'ساعدت التجارب المنظمة على فهم خواص المواد وتحولاتها.',
    factEn: 'Systematic experiments helped explain material properties and changes.',
    words: [
      { word: 'مادة', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'ما له كتلة ويشغل حيزاً', meaningEn: 'Matter occupying space' },
      { word: 'ذرة', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'وحدة أساسية للعنصر', meaningEn: 'An atom' },
      { word: 'مركب', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'مادة من عناصر متحدة', meaningEn: 'A compound' },
      { word: 'مزيج', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'مواد مجتمعة دون اتحاد كيميائي', meaningEn: 'A mixture' },
      { word: 'تفاعل', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'تحول كيميائي بين مواد', meaningEn: 'A chemical reaction' },
    ],
  },
  {
    id: 70, packId: 'science', titleAr: 'آلات مبتكرة', titleEn: 'Inventive Machines', medallionWord: 'آلة', gridSize: 9, xpReward: 505,
    factAr: 'جمعت الابتكارات الميكانيكية بين الملاحظة والحساب والصنعة.',
    factEn: 'Mechanical inventions combined observation, mathematics, and craftsmanship.',
    words: [
      { word: 'ترس', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'عجلة مسننة لنقل الحركة', meaningEn: 'A toothed gear' },
      { word: 'رافعة', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'آلة بسيطة تضاعف القوة', meaningEn: 'A lever' },
      { word: 'بكرة', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'عجلة يمر عليها حبل', meaningEn: 'A pulley' },
      { word: 'ساعة', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'آلة لقياس الزمن', meaningEn: 'A clock' },
      { word: 'مضخة', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'آلة لنقل السوائل', meaningEn: 'A pump' },
    ],
  },
  {
    id: 71, packId: 'history', titleAr: 'عواصم الحضارة', titleEn: 'Capitals of Civilization', medallionWord: 'بغداد', gridSize: 9, xpReward: 510,
    factAr: 'كانت المدن الكبرى مراكز للعلم والتجارة والفنون.',
    factEn: 'Major cities became centers of learning, trade, and art.',
    words: [
      { word: 'بغداد', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'مدينة بيت الحكمة', meaningEn: 'City of the House of Wisdom' },
      { word: 'دمشق', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'مدينة تاريخية عريقة', meaningEn: 'An ancient historic city' },
      { word: 'قاهرة', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'مدينة الألف مئذنة', meaningEn: 'The city of a thousand minarets' },
      { word: 'فاس', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'مدينة القرويين العريقة', meaningEn: 'Home of historic Al-Qarawiyyin' },
      { word: 'حلب', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'مدينة الأسواق والقلعة', meaningEn: 'City of souks and citadel' },
    ],
  },
  {
    id: 72, packId: 'history', titleAr: 'رحلات العلماء', titleEn: 'Journeys of Scholars', medallionWord: 'رحلة', gridSize: 9, xpReward: 515,
    factAr: 'انتقلت المعارف عبر الرحلات والترجمة والتواصل بين المدن.',
    factEn: 'Knowledge traveled through journeys, translation, and exchange.',
    words: [
      { word: 'رحالة', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'شخص كثير السفر', meaningEn: 'A frequent traveler' },
      { word: 'ترحال', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'الانتقال من مكان لآخر', meaningEn: 'Travel from place to place' },
      { word: 'مخطوط', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'كتاب مكتوب باليد', meaningEn: 'A handwritten manuscript' },
      { word: 'ترجمة', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'نقل المعنى إلى لغة أخرى', meaningEn: 'Translation into another language' },
      { word: 'معجم', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'كتاب يشرح المفردات', meaningEn: 'A dictionary' },
    ],
  },
  {
    id: 73, packId: 'history', titleAr: 'صناعة الورق', titleEn: 'The Art of Paper', medallionWord: 'ورق', gridSize: 9, xpReward: 520,
    factAr: 'انتشرت صناعة الورق وأسهمت في ازدهار التأليف والنسخ.',
    factEn: 'Papermaking spread and supported writing, copying, and scholarship.',
    words: [
      { word: 'وراق', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'صانع الورق أو بائعه', meaningEn: 'A paper maker or seller' },
      { word: 'نسخة', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'صورة من كتاب أو نص', meaningEn: 'A copy of a text' },
      { word: 'حبر', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'سائل للكتابة', meaningEn: 'Ink for writing' },
      { word: 'جلد', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'مادة لصناعة الرق', meaningEn: 'Leather used for parchment' },
      { word: 'رف', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'موضع لترتيب الكتب', meaningEn: 'A shelf for books' },
    ],
  },
  {
    id: 74, packId: 'history', titleAr: 'تراث المدن', titleEn: 'Heritage of Cities', medallionWord: 'تراث', gridSize: 9, xpReward: 525,
    factAr: 'يحفظ التراث ذاكرة المجتمعات وتجارب الأجيال السابقة.',
    factEn: 'Heritage preserves community memory and past generations’ experience.',
    words: [
      { word: 'أثر', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'بقية تدل على الماضي', meaningEn: 'A trace of the past' },
      { word: 'قصر', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'مبنى واسع فخم', meaningEn: 'A grand palace' },
      { word: 'سوق', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'مكان البيع والشراء', meaningEn: 'A marketplace' },
      { word: 'متحف', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'مكان حفظ وعرض المقتنيات', meaningEn: 'A museum' },
      { word: 'نقش', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'كتابة أو رسم محفور', meaningEn: 'An inscription' },
    ],
  },
  {
    id: 75, packId: 'history', titleAr: 'فن الرحلات البحرية', titleEn: 'Seafaring Heritage', medallionWord: 'مركب', gridSize: 9, xpReward: 530,
    factAr: 'ساعدت المعرفة بالنجوم والرياح البحارة على عبور البحار.',
    factEn: 'Knowledge of stars and winds helped sailors cross seas.',
    words: [
      { word: 'مركب', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'وسيلة للإبحار', meaningEn: 'A sailing vessel' },
      { word: 'شراع', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'قماش تدفعه الرياح', meaningEn: 'A sail driven by wind' },
      { word: 'بحار', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'من يعمل في البحر', meaningEn: 'A sailor' },
      { word: 'مرسى', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'مكان رسو السفن', meaningEn: 'A mooring place' },
      { word: 'بوصلة', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'أداة لمعرفة الاتجاه', meaningEn: 'A compass' },
    ],
  },
  {
    id: 76, packId: 'trade', titleAr: 'أسواق الحرف', titleEn: 'Craft Markets', medallionWord: 'حرفة', gridSize: 9, xpReward: 535,
    factAr: 'ازدهرت الأسواق بتخصص الحرفيين وتبادل الخبرات والسلع.',
    factEn: 'Markets flourished through skilled crafts and exchange.',
    words: [
      { word: 'تاجر', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'من يبيع ويشتري', meaningEn: 'A merchant' },
      { word: 'صانع', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'من ينتج الأشياء بمهارة', meaningEn: 'A maker or artisan' },
      { word: 'خزف', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'أوان فخارية مزججة', meaningEn: 'Glazed pottery' },
      { word: 'نسيج', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'قماش مصنوع من الخيوط', meaningEn: 'Woven fabric' },
      { word: 'معدن', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'مادة كالحديد والنحاس', meaningEn: 'A metal' },
    ],
  },
  {
    id: 77, packId: 'trade', titleAr: 'موازين التجارة', titleEn: 'Trade & Measures', medallionWord: 'ميزان', gridSize: 9, xpReward: 540,
    factAr: 'ساعدت المقاييس الموحدة على تنظيم البيع والشراء.',
    factEn: 'Standard measures helped organize buying and selling.',
    words: [
      { word: 'وزن', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'مقدار ثقل الشيء', meaningEn: 'Weight of an object' },
      { word: 'كيل', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'قياس حجم الحبوب ونحوها', meaningEn: 'Measuring dry goods' },
      { word: 'ثمن', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'قيمة السلعة', meaningEn: 'The price of goods' },
      { word: 'ربح', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'زيادة بعد حساب التكاليف', meaningEn: 'Profit after costs' },
      { word: 'سعر', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'قيمة التبادل', meaningEn: 'An exchange price' },
    ],
  },
  {
    id: 78, packId: 'trade', titleAr: 'طرق القوافل', titleEn: 'Caravan Routes', medallionWord: 'قافلة', gridSize: 9, xpReward: 545,
    factAr: 'ربطت طرق القوافل الواحات والموانئ والمدن التجارية.',
    factEn: 'Caravan routes connected oases, ports, and trading cities.',
    words: [
      { word: 'جمل', row: 0, col: 0, dr: 0, dc: 1, meaningAr: 'وسيلة نقل في الصحراء', meaningEn: 'A desert transport camel' },
      { word: 'راحل', row: 2, col: 1, dr: 0, dc: 1, meaningAr: 'مسافر على دابة', meaningEn: 'A mounted traveler' },
      { word: 'درب', row: 4, col: 2, dr: 0, dc: 1, meaningAr: 'طريق يسلكه المسافر', meaningEn: 'A route for travelers' },
      { word: 'زاد', row: 6, col: 0, dr: 0, dc: 1, meaningAr: 'طعام وماء للسفر', meaningEn: 'Travel provisions' },
      { word: 'خان', row: 8, col: 1, dr: 0, dc: 1, meaningAr: 'نزل للقوافل', meaningEn: 'A caravanserai' },
    ],
  },
  {
    id: 79, packId: 'trade', titleAr: 'كنوز الأسواق', titleEn: 'Treasures of the Bazaar', medallionWord: 'عنبر', gridSize: 9, xpReward: 550,
    factAr: 'كانت السلع النادرة تنتقل بين القارات عبر شبكات التجارة.',
    factEn: 'Rare goods traveled between continents through trade networks.',
    words: [
      { word: 'مسك', row: 0, col: 1, dr: 0, dc: 1, meaningAr: 'طيب عطري ثمين', meaningEn: 'A prized fragrance' },
      { word: 'عنبر', row: 2, col: 2, dr: 0, dc: 1, meaningAr: 'مادة عطرية نفيسة', meaningEn: 'A precious aromatic substance' },
      { word: 'لؤلؤ', row: 4, col: 0, dr: 0, dc: 1, meaningAr: 'جوهرة بحرية', meaningEn: 'A pearl' },
      { word: 'عاج', row: 6, col: 1, dr: 0, dc: 1, meaningAr: 'مادة صلبة من أنياب الفيل', meaningEn: 'Ivory' },
      { word: 'حرير', row: 8, col: 2, dr: 0, dc: 1, meaningAr: 'نسيج ناعم فاخر', meaningEn: 'Fine silk' },
    ],
  },
  {
    id: 80, packId: 'trade', titleAr: 'فن الملاحة', titleEn: 'Art of Navigation', medallionWord: 'ملاحة', gridSize: 9, xpReward: 555,
    factAr: 'تحتاج الملاحة إلى معرفة الاتجاهات والطقس ومواقع النجوم.',
    factEn: 'Navigation requires knowledge of direction, weather, and stars.',
    words: [
      { word: 'ربان', row: 0, col: 2, dr: 0, dc: 1, meaningAr: 'قائد السفينة', meaningEn: 'A ship’s captain' },
      { word: 'ميناء', row: 2, col: 0, dr: 0, dc: 1, meaningAr: 'مكان استقبال السفن', meaningEn: 'A harbor' },
      { word: 'موج', row: 4, col: 1, dr: 0, dc: 1, meaningAr: 'حركة مياه البحر', meaningEn: 'Sea waves' },
      { word: 'ريح', row: 6, col: 2, dr: 0, dc: 1, meaningAr: 'هواء متحرك', meaningEn: 'Moving air or wind' },
      { word: 'نجم', row: 8, col: 0, dr: 0, dc: 1, meaningAr: 'جرم سماوي مضيء', meaningEn: 'A star' },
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
  { id: 17, word: 'فهم', titleAr: 'ميدالية الفهم', titleEn: 'Understanding Medallion', level: 45, packAr: 'رياض الحكمة', packEn: 'Gardens of Wisdom', descAr: 'تُمنح لإتمام مرحلة مفاتيح البصيرة.', descEn: 'Awarded for completing Keys to Insight.' },
  { id: 18, word: 'ربيع', titleAr: 'ميدالية الربيع', titleEn: 'Spring Medallion', level: 50, packAr: 'آيات الطبيعة', packEn: 'Wonders of Nature', descAr: 'رمز التجدد وجمال الطبيعة.', descEn: 'A symbol of renewal and nature’s beauty.' },
  { id: 19, word: 'هلال', titleAr: 'ميدالية الهلال', titleEn: 'Crescent Medallion', level: 55, packAr: 'منازل النجوم', packEn: 'Celestial Skies', descAr: 'تكريماً لفهم منازل القمر.', descEn: 'Honoring mastery of the Moon’s phases.' },
  { id: 20, word: 'قلم', titleAr: 'ميدالية الخط', titleEn: 'Calligraphy Medallion', level: 60, packAr: 'فنون القلم', packEn: 'Calligraphy Arts', descAr: 'وسام إتقان أدوات الخط وتناسق الحروف.', descEn: 'For mastering calligraphic tools and letterforms.' },
  { id: 21, word: 'قوس', titleAr: 'ميدالية العمارة', titleEn: 'Architecture Medallion', level: 65, packAr: 'روائع العمارة', packEn: 'Architectural Wonders', descAr: 'تكريماً لفهم عناصر العمارة التاريخية.', descEn: 'For understanding historic architectural forms.' },
  { id: 22, word: 'بصر', titleAr: 'ميدالية البصريات', titleEn: 'Optics Medallion', level: 70, packAr: 'روّاد العلوم', packEn: 'Golden Age Science', descAr: 'تكريماً لاستكشاف الضوء والرؤية.', descEn: 'For exploring light and vision.' },
  { id: 23, word: 'تراث', titleAr: 'ميدالية التراث', titleEn: 'Heritage Medallion', level: 75, packAr: 'تاريخ وحضارة', packEn: 'Heritage & History', descAr: 'رمز صون ذاكرة المدن والحضارات.', descEn: 'A symbol of preserving cultural memory.' },
  { id: 24, word: 'إتقان', titleAr: 'التاج الذهبي', titleEn: 'Golden Crown', level: 80, packAr: 'دروب التجارة', packEn: 'Silk & Spice Trade', descAr: 'أعلى أوسمة رحلة كلمات النور بعد إتمام 80 مرحلة.', descEn: 'The highest honor for completing all 80 Noor Words levels.' },
];
