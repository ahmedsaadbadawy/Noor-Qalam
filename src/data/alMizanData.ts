export type MizanArtKind =
  | 'wisdom'
  | 'algebra'
  | 'flight'
  | 'surgery'
  | 'optics'
  | 'astrolabe'
  | 'architecture'
  | 'book';

export interface MizanCard {
  id: number;
  year: number;
  yearStr: string;
  art: MizanArtKind;
  prePlaced: boolean;
  ar: string;
  en: string;
  subAr: string;
  subEn: string;
  loreAr: string;
  loreEn: string;
  factAr: string;
  factEn: string;
}

export interface MizanChapter {
  id: number;
  icon: string;
  titleAr: string;
  titleEn: string;
  era: string;
  markers: string[];
  storyAr: string;
  storyEn: string;
  factAr: string;
  factEn: string;
  adv: keyof typeof AL_MIZAN_ADVENTURES;
  advLabelAr: string;
  advLabelEn: string;
  cards: MizanCard[];
}

export const AL_MIZAN_ADVENTURES = {
  mamun: {
    icon: 'account_balance',
    titleAr: 'مناظرة في مجلس المأمون',
    titleEn: 'Debate at Al-Ma’mun’s Court',
    descAr: 'دعاك الخليفة المأمون لتقديم برهان على قياس محيط الأرض أمام علماء بغداد.',
    descEn: 'Caliph Al-Ma’mun invites you to defend a measurement of Earth’s circumference before Baghdad scholars.',
    choices: [
      { labelAr: 'قدّم الحساب الفلكي الدقيق (+300 XP)', labelEn: 'Present Astronomical Proof (+300 XP)', xp: 300, streak: 1 },
      { labelAr: 'اطلب مراجعة المخطوطات (+150 XP)', labelEn: 'Consult Ancient Manuscripts (+150 XP)', xp: 150, streak: 0 },
    ],
  },
  manuscript: {
    icon: 'auto_stories',
    titleAr: 'إنقاذ مخطوطة نادرة',
    titleEn: 'Rescue a Rare Manuscript',
    descAr: 'عُثر على مخطوطة طبية مجهولة التاريخ في مكتبة قرطبة. كيف توثقها؟',
    descEn: 'An undated medical treatise is found in Cordoba. How will you catalog it?',
    choices: [
      { labelAr: 'قارنها بأعمال الزهراوي (+350 XP)', labelEn: 'Cross-reference Al-Zahrawi (+350 XP)', xp: 350, streak: 1 },
      { labelAr: 'أرسلها إلى بيت الحكمة (+200 XP)', labelEn: 'Send to House of Wisdom (+200 XP)', xp: 200, streak: 0 },
    ],
  },
  observatory: {
    icon: 'nights_stay',
    titleAr: 'رصد في مرصد سمرقند',
    titleEn: 'Samarkand Observatory Sighting',
    descAr: 'تتاح لك ليلة صافية لضبط الإسطرلاب وتحديث الجداول الفلكية.',
    descEn: 'A clear night lets you calibrate the brass astrolabe and update star tables.',
    choices: [
      { labelAr: 'اضبط زوايا الكواكب (+400 XP)', labelEn: 'Calibrate Star Angles (+400 XP)', xp: 400, streak: 1 },
      { labelAr: 'دوّن وقت الشروق فقط (+180 XP)', labelEn: 'Log Dawn Horizon Only (+180 XP)', xp: 180, streak: 0 },
    ],
  },
  samarkand: {
    icon: 'explore',
    titleAr: 'قوس الرصد العملاق',
    titleEn: 'The Giant Sextant',
    descAr: 'في مرصد أولغ بك، تحتاج لحساب ميل محور الأرض بدقة الثانية القوسية.',
    descEn: 'Inside Ulugh Beg’s observatory, you must measure Earth’s axial tilt to the arc-second.',
    choices: [
      { labelAr: 'استخدم القوس الرخامي (+380 XP)', labelEn: 'Use the Marble Sextant (+380 XP)', xp: 380, streak: 1 },
      { labelAr: 'سجّل قراءات الظهيرة (+200 XP)', labelEn: 'Record Noon Readings (+200 XP)', xp: 200, streak: 0 },
    ],
  },
  cordoba: {
    icon: 'mosque',
    titleAr: 'ليلة في قرطبة',
    titleEn: 'Evening in Cordoba',
    descAr: 'أضاءت شوارع قرطبة بمصابيح الزيت بينما يبحث العلماء عن مخطوطة ضائعة.',
    descEn: 'Oil lamps glow along Cordoba’s paved streets as scholars search for a missing treatise.',
    choices: [
      { labelAr: 'ابحث في مكتبة الحكم الثاني (+360 XP)', labelEn: 'Search Al-Hakam II’s Library (+360 XP)', xp: 360, streak: 1 },
      { labelAr: 'اسأل نسّاخي السوق (+190 XP)', labelEn: 'Ask the Market Scribes (+190 XP)', xp: 190, streak: 0 },
    ],
  },
  library: {
    icon: 'menu_book',
    titleAr: 'طاحونة ورق سمرقند',
    titleEn: 'Samarkand Paper Mill',
    descAr: 'ارتفع الطلب على الكتب في بغداد. كيف تضاعف إنتاج الورق المتين؟',
    descEn: 'Book demand surges in Baghdad. How will you scale durable paper production?',
    choices: [
      { labelAr: 'استخدم الطواحين المائية (+420 XP)', labelEn: 'Build Water-Powered Mills (+420 XP)', xp: 420, streak: 1 },
      { labelAr: 'استورد ورق البردي (+180 XP)', labelEn: 'Import Papyrus Rolls (+180 XP)', xp: 180, streak: 0 },
    ],
  },
  hospital: {
    icon: 'medical_services',
    titleAr: 'توسعة البيمارستان المنصوري',
    titleEn: 'Expanding Mansuri Hospital',
    descAr: 'أراد السلطان قلاوون جعل المستشفى نموذجاً في العناية والطب السريري.',
    descEn: 'Sultan Qalawun seeks to make Cairo’s hospital a model of compassionate care.',
    choices: [
      { labelAr: 'افصل أجنحة التخصصات والموسيقى (+410 XP)', labelEn: 'Add Specialized Wards & Gardens (+410 XP)', xp: 410, streak: 1 },
      { labelAr: 'أنشئ صيدلية عامة مجانية (+240 XP)', labelEn: 'Open Free Public Dispensary (+240 XP)', xp: 240, streak: 0 },
    ],
  },
  hydraulics: {
    icon: 'water_drop',
    titleAr: 'هندسة قنوات الري والنواعير',
    titleEn: 'Noria & Qanat Engineering',
    descAr: 'تحتاج بساتين حماة وقرطبة إلى توزيع مستدام للمياه دون مضخات حديثة.',
    descEn: 'Orchards in Hama and Cordoba require sustainable water flow powered solely by rivers.',
    choices: [
      { labelAr: 'ابنِ ناعورة خشبية متوازنة (+390 XP)', labelEn: 'Build Balanced River Noria (+390 XP)', xp: 390, streak: 1 },
      { labelAr: 'وسّع القنوات الجوفية (+220 XP)', labelEn: 'Extend Underground Qanats (+220 XP)', xp: 220, streak: 0 },
    ],
  },
};

export const AL_MIZAN_CHAPTERS: MizanChapter[] = [
  {
    id: 1,
    icon: 'account_balance',
    titleAr: 'الفصل 01: بيت الحكمة في بغداد',
    titleEn: 'Ch 01: House of Wisdom in Baghdad',
    era: '750 – 1050 CE',
    markers: ['700 CE', '800 CE', '900 CE', '1000 CE', '1100 CE'],
    storyAr: 'في قلب بغداد، يجتمع العلماء والنساخ لترجمة علوم الأمم وابتكار الرياضيات والطيران والطب. رتّب هذه المحطات الخمس في تسلسلها الزمني الصحيح!',
    storyEn: 'In the heart of Baghdad and Cordoba, scholars pioneer algebra, flight, and surgery. Place all 5 milestones in true chronological order!',
    factAr: 'احتوى بيت الحكمة في بغداد على أكثر من 400,000 مخطوطة مترجمة ومؤلفة باللغات العربية واليونانية والسريانية.',
    factEn: 'Baghdad’s House of Wisdom housed over 400,000 manuscripts translated across Arabic, Greek, and Syriac.',
    adv: 'mamun',
    advLabelAr: 'مناظرة في مجلس المأمون',
    advLabelEn: 'Debate at Al-Ma’mun’s Court',
    cards: [
      { id: 101, year: 800, yearStr: '800 CE', art: 'wisdom', prePlaced: true, ar: 'تأسيس بيت الحكمة', en: 'House of Wisdom Founded', subAr: 'بغداد • المعرفة', subEn: 'Baghdad • ~800 CE', loreAr: 'مركز علمي عالمي أسسه هارون الرشيد وازدهر في عهد المأمون.', loreEn: 'Major intellectual academy in Abbasid Baghdad.', factAr: 'كان الخليفة المأمون يكافئ المترجمين بوزن كتبهم ذهباً.', factEn: 'Caliph Al-Ma’mun rewarded translators with the weight of their books in gold.' },
      { id: 102, year: 820, yearStr: '820 CE', art: 'algebra', prePlaced: false, ar: 'الخوارزمي: علم الجبر', en: 'Al-Khwarizmi: Al-Jabr', subAr: 'بغداد • الرياضيات', subEn: 'Baghdad • Mathematics', loreAr: 'ألّف كتاب المختصر في حساب الجبر والمقابلة، أساس الجبر الحديث.', loreEn: 'Authored the foundational treatise on algebra and algorithms.', factAr: 'كلمة "Algorithm" (خوارزمية) مشتقة مباشرة من اسم الخوارزمي.', factEn: 'The English word "Algorithm" derives directly from Al-Khwarizmi’s name.' },
      { id: 103, year: 875, yearStr: '875 CE', art: 'flight', prePlaced: false, ar: 'عباس بن فرناس: الطيران', en: 'Abbas Ibn Firnas Flight', subAr: 'قرطبة • الهندسة', subEn: 'Cordoba • Aviation', loreAr: 'صمم أجنحة من الحرير والريش وحلّق فوق تلال قرطبة.', loreEn: 'Constructed silk-and-feather wings for a pioneering glide in Cordoba.', factAr: 'بقيت تجربته في التحليق مرجعاً لرواد الطيران بعده بألف عام، وسُميت فوهة على القمر باسمه.', factEn: 'A lunar crater is named after Ibn Firnas in honor of his 9th-century glide.' },
      { id: 104, year: 964, yearStr: '964 CE', art: 'astrolabe', prePlaced: true, ar: 'كتاب الكواكب الثابتة', en: 'Book of Fixed Stars', subAr: 'شيراز • الفلك', subEn: 'Shiraz • Astronomy', loreAr: 'رصد عبد الرحمن الصوفي النجوم والمجرات بدقة مذهلة.', loreEn: 'Abd al-Rahman al-Sufi’s masterwork charting constellations.', factAr: 'أول من رصد ووصف مجرة المرأة المسلسلة (Andromeda) باسم «سحابة صغيرة».', factEn: 'Al-Sufi was the first astronomer to record the Andromeda Galaxy.' },
      { id: 105, year: 1000, yearStr: '1000 CE', art: 'surgery', prePlaced: false, ar: 'الزهراوي: الأدوات الجراحية', en: 'Al-Zahrawi: Surgical Tools', subAr: 'قرطبة • الطب', subEn: 'Cordoba • Medicine', loreAr: 'ابتكر أكثر من 200 أداة جراحية في موسوعته «التصريف».', loreEn: 'Illustrated over 200 surgical instruments in Al-Tasrif.', factAr: 'استخدم خيوط أمعاء القطط في الجراحة لأنها تذوب تلقائياً داخل الجسم.', factEn: 'Al-Zahrawi pioneered dissolvable catgut sutures still echoed in modern surgery.' },
    ],
  },
  {
    id: 2,
    icon: 'visibility',
    titleAr: 'الفصل 02: عصر البصريات والطب',
    titleEn: 'Ch 02: Age of Optics & Medicine',
    era: '850 – 1100 CE',
    markers: ['850 CE', '920 CE', '990 CE', '1030 CE', '1100 CE'],
    storyAr: 'تألق الطب التجريبي وعلم البصريات وقياس الأرض في المشرق والمغرب الإسلامي. ضع كل اكتشاف في موضعه الزمني الدقيق.',
    storyEn: 'Experimental optics, clinical medicine, and geodesy flourish. Order these breakthroughs from earliest to latest.',
    factAr: 'أسست فاطمة الفهرية جامعة القرويين عام 859م، وهي أقدم جامعة مستمرة في العالم حتى اليوم.',
    factEn: 'Founded by Fatima al-Fihri in 859 CE, Al-Qarawiyyin is recognized as the oldest continuously operating university.',
    adv: 'manuscript',
    advLabelAr: 'إنقاذ مخطوطة نادرة',
    advLabelEn: 'Rescue a Rare Manuscript',
    cards: [
      { id: 201, year: 859, yearStr: '859 CE', art: 'wisdom', prePlaced: true, ar: 'تأسيس جامعة القرويين', en: 'Al-Qarawiyyin Founded', subAr: 'فاس • التعليم', subEn: 'Fez • Education', loreAr: 'أسستها فاطمة الفهرية كأقدم جامعة مستمرة في العالم.', loreEn: 'Founded by Fatima al-Fihri in Fez.', factAr: 'تخرج منها علماء كبار مثل ابن خلدون وابن ميمون.', factEn: 'Scholars like Ibn Khaldun studied within Al-Qarawiyyin’s halls.' },
      { id: 202, year: 900, yearStr: '900 CE', art: 'surgery', prePlaced: false, ar: 'الرازي: كتاب الحاوي', en: 'Al-Razi: Al-Hawi', subAr: 'الري • الطب', subEn: 'Rayy • Medicine', loreAr: 'ميّز بين الجدري والحصبة ووضع أسس التجارب السريرية.', loreEn: 'Distinguished smallpox from measles with clinical trials.', factAr: 'اختار موقع مستشفى بغداد بتعليق قطع لحم في أحياء المدينة واختيار الأبطأ فساداً.', factEn: 'Al-Razi chose Baghdad’s hospital site by testing where meat stayed fresh longest.' },
      { id: 203, year: 1021, yearStr: '1021 CE', art: 'optics', prePlaced: false, ar: 'ابن الهيثم: كتاب المناظر', en: 'Ibn al-Haytham: Optics', subAr: 'القاهرة • البصريات', subEn: 'Cairo • Optics', loreAr: 'أثبت أن الرؤية تحدث بانعكاس الضوء إلى العين وأسس المنهج العلمي.', loreEn: 'Proved light enters the eye and pioneered the scientific method.', factAr: 'وصف الغرفة المظلمة (Camera Obscura) التي مهدت لاختراع الكاميرا.', factEn: 'His "camera obscura" experiments laid the foundation for modern photography.' },
      { id: 204, year: 1025, yearStr: '1025 CE', art: 'book', prePlaced: true, ar: 'ابن سينا: القانون في الطب', en: 'Ibn Sina: Canon of Medicine', subAr: 'أصفهان • الطب', subEn: 'Isfahan • Medicine', loreAr: 'موسوعة طبية اعتمدتها جامعات العالم لقرون.', loreEn: 'Standard medical encyclopedia for centuries.', factAr: 'اقترح الحجر الصحي لمدة 40 يوماً للحد من انتشار الأوبئة.', factEn: 'Ibn Sina proposed 40-day isolation periods to halt contagious diseases.' },
      { id: 205, year: 1037, yearStr: '1037 CE', art: 'astrolabe', prePlaced: false, ar: 'البيروني: قياس نصف قطر الأرض', en: 'Al-Biruni: Earth Radius', subAr: 'غزنة • الفلك', subEn: 'Ghazna • Geodesy', loreAr: 'حسب نصف قطر الأرض بدقة مذهلة باستخدام الإسطرلاب من قمة جبل.', loreEn: 'Calculated Earth’s radius from a mountain peak with an astrolabe.', factAr: 'بلغت دقة حساب البيروني لمحيط الأرض أكثر من 99% مقارنة بالقياسات الحديثة.', factEn: 'Al-Biruni’s Earth radius calculation was within 1% of modern satellite values.' },
    ],
  },
  {
    id: 3,
    icon: 'explore',
    titleAr: 'الفصل 03: الآلات والملاحون',
    titleEn: 'Ch 03: Automata & Navigators',
    era: '1100 – 1500 CE',
    markers: ['1100 CE', '1200 CE', '1300 CE', '1400 CE', '1500 CE'],
    storyAr: 'من الساعة المائية للجزري إلى خرائط الإدريسي ورحلات ابن بطوطة ومرشدات ابن ماجد البحرية.',
    storyEn: 'From Al-Jazari’s mechanical clocks to Al-Idrisi’s world map and Ibn Majid’s sea guides.',
    factAr: 'اخترع الجزري عامود المرفق (Crankshaft) الذي لا يزال أساس المحركات الحديثة حتى اليوم.',
    factEn: 'Al-Jazari invented the crankshaft-connecting rod mechanism used in modern engines.',
    adv: 'observatory',
    advLabelAr: 'رصد في مرصد سمرقند',
    advLabelEn: 'Observatory Sighting',
    cards: [
      { id: 301, year: 1154, yearStr: '1154 CE', art: 'book', prePlaced: true, ar: 'الإدريسي: نزهة المشتاق', en: 'Al-Idrisi: World Map', subAr: 'صقلية • الجغرافيا', subEn: 'Sicily • Geography', loreAr: 'أدق خريطة للعالم في العصور الوسطى.', loreEn: 'Most detailed medieval world atlas.', factAr: 'نقش الإدريسي خريطته الشهيرة على قرص ضخم من الفضة الخالصة.', factEn: 'Al-Idrisi engraved his world map onto a massive silver planisphere.' },
      { id: 302, year: 1206, yearStr: '1206 CE', art: 'astrolabe', prePlaced: false, ar: 'الجزري: ساعة الفيل', en: 'Al-Jazari: Elephant Clock', subAr: 'ديار بكر • الهندسة', subEn: 'Diyarbakir • Engineering', loreAr: 'ابتكر آليات ميكانيكية وهيدروليكية متقدمة.', loreEn: 'Pioneered mechanical gears and water-powered automata.', factAr: 'جمعت ساعة الفيل رموزاً ثقافية من الهند والصين ومصر واليونان والعالم الإسلامي.', factEn: 'The Elephant Clock combined engineering motifs from five different civilizations.' },
      { id: 303, year: 1242, yearStr: '1242 CE', art: 'surgery', prePlaced: false, ar: 'ابن النفيس: الدورة الدموية', en: 'Ibn al-Nafis: Circulation', subAr: 'القاهرة • التشريح', subEn: 'Cairo • Anatomy', loreAr: 'أول من وصف الدورة الدموية الصغرى في الرئتين.', loreEn: 'First to describe pulmonary blood circulation.', factAr: 'سبق ابن النفيس الأوروبيين في اكتشاف الدورة الدموية الصغرى بنحو 300 عام.', factEn: 'Ibn al-Nafis described pulmonary circulation 300 years before European anatomists.' },
      { id: 304, year: 1355, yearStr: '1355 CE', art: 'flight', prePlaced: true, ar: 'ابن بطوطة: تحفة النظار', en: 'Ibn Battuta: Rihla', subAr: 'طنجة • الرحلات', subEn: 'Tangier • Voyages', loreAr: 'رحلة امتدت 29 عاماً عبر ثلاث قارات.', loreEn: '29-year journey spanning three continents.', factAr: 'قطع ابن بطوطة نحو 117,000 كيلومتر، أي ثلاثة أضعاف رحلة ماركو بولو.', factEn: 'Ibn Battuta traveled roughly 117,000 km—nearly three times Marco Polo’s distance.' },
      { id: 305, year: 1490, yearStr: '1490 CE', art: 'wisdom', prePlaced: false, ar: 'ابن ماجد: الفوائد في أصول البحر', en: 'Ibn Majid: Sea Navigation', subAr: 'جلفار • الملاحة', subEn: 'Julfar • Navigation', loreAr: 'جمع علوم البحار والنجوم في كتاب الفوائد.', loreEn: 'Codified Indian Ocean navigation and star lore.', factAr: 'لُقّب بـ «أسد البحر» وألّف أكثر من 40 كتاباً وأرجوزة في الملاحة.', factEn: 'Known as the "Lion of the Sea," Ibn Majid wrote over 40 navigation treatises.' },
    ],
  },
  {
    id: 4,
    icon: 'nights_stay',
    titleAr: 'الفصل 04: المراصد والنجوم',
    titleEn: 'Ch 04: Observatories & Star Charts',
    era: '880 – 1450 CE',
    markers: ['880 CE', '1020 CE', '1260 CE', '1350 CE', '1450 CE'],
    storyAr: 'تسابقت المراصد من الرقة ومراغة إلى سمرقند في حساب طول السنة الشمسية ورسم مسارات الكواكب.',
    storyEn: 'From Raqqa and Maragha to Samarkand, astronomers refined the solar year and planetary models.',
    factAr: 'أثبتت مريم الإسطرلابية براعتها في صناعة الإسطرلابات المعقدة في حلب بالقرن العاشر.',
    factEn: 'Al-Ijliya (Mariam al-Asturlabi) crafted precision astrolabes in 10th-century Aleppo.',
    adv: 'samarkand',
    advLabelAr: 'قوس الرصد العملاق',
    advLabelEn: 'The Giant Sextant',
    cards: [
      { id: 401, year: 900, yearStr: '900 CE', art: 'astrolabe', prePlaced: true, ar: 'البتاني: الزيج الصابئ', en: 'Al-Battani: Sabian Zij', subAr: 'الرقة • الفلك', subEn: 'Raqqa • Astronomy', loreAr: 'حسب طول السنة الشمسية بدقة لا تخطئ إلا بدقيقتين.', loreEn: 'Calculated the solar year within 2 minutes of modern accuracy.', factAr: 'استشهد كوبرنيكوس بأرصاد البتاني أكثر من 23 مرة في كتابه الشهير.', factEn: 'Copernicus cited Al-Battani’s astronomical tables over 23 times.' },
      { id: 402, year: 950, yearStr: '950 CE', art: 'astrolabe', prePlaced: false, ar: 'مريم الإسطرلابية', en: 'Mariam al-Asturlabi', subAr: 'حلب • الفلك', subEn: 'Aleppo • Instruments', loreAr: 'طورت صناعة الإسطرلابات الدقيقة في بلاط سيف الدولة.', loreEn: 'Mastered complex astrolabe engineering in 10th-century Aleppo.', factAr: 'كان الإسطرلاب يعمل كحاسوب فلكي محمول لتحديد الوقت والقبلة والملاحة.', factEn: 'Astrolabes functioned as handheld analog computers for time and navigation.' },
      { id: 403, year: 1261, yearStr: '1261 CE', art: 'optics', prePlaced: false, ar: 'نصير الدين الطوسي: مرصد مراغة', en: 'Al-Tusi: Maragha Observatory', subAr: 'مراغة • الهندسة الفلكية', subEn: 'Maragha • Planetary Motion', loreAr: 'ابتكر «مزدوجة الطوسي» لتحويل الحركة الدائرية إلى خطية.', loreEn: 'Invented the Tusi-couple geometric theorem for planetary orbits.', factAr: 'ضم مرصد مراغة مكتبة فلكية تحتوي على 400,000 مجلد.', factEn: 'The Maragha observatory featured a library of 400,000 scientific volumes.' },
      { id: 404, year: 1370, yearStr: '1370 CE', art: 'book', prePlaced: true, ar: 'ابن الشاطر: المزولة الشمسية', en: 'Ibn al-Shatir: Sundial', subAr: 'دمشق • التوقيت', subEn: 'Damascus • Timekeeping', loreAr: 'صمم مزولة شمسية ضخمة في الجامع الأموي بدمشق.', loreEn: 'Built a precision polar-axis sundial for Damascus’s Umayyad Mosque.', factAr: 'تطابقت نماذج ابن الشاطر القمرية والكوكبية مع نماذج عصر النهضة لاحقاً.', factEn: 'Ibn al-Shatir’s planetary geometry closely matched later Renaissance models.' },
      { id: 405, year: 1437, yearStr: '1437 CE', art: 'architecture', prePlaced: false, ar: 'أولغ بك: زيج سلطاني', en: 'Ulugh Beg: Star Catalog', subAr: 'سمرقند • الفلك', subEn: 'Samarkand • Astronomy', loreAr: 'رصد 992 نجماً في مرصد سمرقند العملاق.', loreEn: 'Cataloged 992 stars using Samarkand’s giant marble sextant.', factAr: 'بلغ ارتفاع قوس الرصد في مرصد سمرقند أكثر من 40 متراً تحت الأرض وفوقها.', factEn: 'Samarkand’s marble sextant arc spanned over 40 meters in radius.' },
    ],
  },
  {
    id: 5,
    icon: 'mosque',
    titleAr: 'الفصل 05: أنوار الأندلس وقرطبة',
    titleEn: 'Ch 05: Lights of Al-Andalus',
    era: '820 – 1200 CE',
    markers: ['820 CE', '920 CE', '1020 CE', '1120 CE', '1200 CE'],
    storyAr: 'في الأندلس، امتزجت الموسيقى والعمارة والفلسفة والطب لتصنع واحدة من أزهى الحضارات الأوروبية والمتوسطية.',
    storyEn: 'In Al-Andalus, music, urban engineering, philosophy, and clinical medicine illuminated Europe.',
    factAr: 'أدخل زرياب في قرطبة نظام الوجبات الثلاث، ومعجون الأسنان، والعود ذي الأوتار الخمسة.',
    factEn: 'Ziryab introduced three-course dining, toothpaste, and the fifth string on the oud in Cordoba.',
    adv: 'cordoba',
    advLabelAr: 'ليلة في قرطبة',
    advLabelEn: 'Evening in Cordoba',
    cards: [
      { id: 501, year: 822, yearStr: '822 CE', art: 'wisdom', prePlaced: true, ar: 'زرياب: مدرسة قرطبة للموسيقى', en: 'Ziryab: Cordoba Conservatory', subAr: 'قرطبة • الفنون', subEn: 'Cordoba • Culture', loreAr: 'أسس أول معهد موسيقي وأضاف الوتر الخامس للعود.', loreEn: 'Founded Europe’s first music conservatory and refined the oud.', factAr: 'ربط زرياب ألوان الملابس بفصول السنة الأربعة كأسلوب ثقافي في قرطبة.', factEn: 'Ziryab popularized seasonal fashion palettes across 9th-century Cordoba.' },
      { id: 502, year: 936, yearStr: '936 CE', art: 'architecture', prePlaced: false, ar: 'بناء مدينة الزهراء', en: 'Madinat al-Zahra Built', subAr: 'قرطبة • العمارة', subEn: 'Cordoba • Architecture', loreAr: 'مدينة ملكية مرصوفة ومزودة بقنوات المياه العذبة.', loreEn: 'Palatial city engineered with marble aqueducts and terraced gardens.', factAr: 'كانت شوارع قرطبة مضاءة ليلاً بالمصابيح قبل باريس ولندن بقرون.', factEn: 'Cordoba’s streets had public oil-lamp lighting centuries before London or Paris.' },
      { id: 503, year: 1080, yearStr: '1080 CE', art: 'astrolabe', prePlaced: false, ar: 'الزرقالي: الساعة المائية بطليطلة', en: 'Al-Zarqali: Water Clocks', subAr: 'طليطلة • الفلك', subEn: 'Toledo • Horology', loreAr: 'ابتكر ساعة مائية تحسب أيام الشهر القمري بدقة.', loreEn: 'Engineered Toledo’s twin water clocks tracking lunar phases.', factAr: 'أثرت «جداول طليطلة» للزرقالي في الملاحة الأوروبية لثلاثة قرون.', factEn: 'Al-Zarqali’s Toledan Tables guided European astronomers for 300 years.' },
      { id: 504, year: 1150, yearStr: '1150 CE', art: 'surgery', prePlaced: true, ar: 'ابن زهر: التيسير في المداواة', en: 'Ibn Zuhr: Experimental Medicine', subAr: 'إشبيلية • الطب', subEn: 'Seville • Medicine', loreAr: 'أول من اختبر الإجراءات الجراحية على الحيوانات قبل الإنسان.', loreEn: 'Pioneered animal testing before human surgical procedures.', factAr: 'وصف ابن زهر التهاب التامور والطفيليات الجلدية بدقة سريرية مبكرة.', factEn: 'Ibn Zuhr was the first to describe pericarditis and scabies mites clinically.' },
      { id: 505, year: 1180, yearStr: '1180 CE', art: 'book', prePlaced: false, ar: 'ابن رشد: تهافت التهافت', en: 'Ibn Rushd (Averroes)', subAr: 'قرطبة • الفلسفة', subEn: 'Cordoba • Philosophy', loreAr: 'جمع بين الفلسفة العقلانية والطب في شروحات أرسطو.', loreEn: 'Bridged rational philosophy and medicine in Cordoba.', factAr: 'أثارت شروحات ابن رشد حركة فكرية كبرى في جامعات باريس وبولونيا.', factEn: 'Averroes’s commentaries sparked major philosophical debates in medieval Paris.' },
    ],
  },
  {
    id: 6,
    icon: 'menu_book',
    titleAr: 'الفصل 06: الورق والمكتبات والعمارة',
    titleEn: 'Ch 06: Paper, Libraries & Architecture',
    era: '750 – 1400 CE',
    markers: ['750 CE', '880 CE', '1000 CE', '1230 CE', '1400 CE'],
    storyAr: 'من صناعة الورق في سمرقند إلى المكتبات والمدارس الكبرى ومقدمة ابن خلدون في علم الاجتماع.',
    storyEn: 'From Samarkand’s paper revolution to grand libraries, madrasas, and Ibn Khaldun’s sociology.',
    factAr: 'انتشر الورق من سمرقند وبغداد إلى الأندلس ومنها إلى أوروبا بديلاً أوفر من الرق والبردي.',
    factEn: 'Paper-making spread from Samarkand and Baghdad to Al-Andalus, transforming book culture.',
    adv: 'library',
    advLabelAr: 'طاحونة ورق سمرقند',
    advLabelEn: 'Samarkand Paper Mill',
    cards: [
      { id: 601, year: 751, yearStr: '751 CE', art: 'book', prePlaced: true, ar: 'صناعة الورق في سمرقند', en: 'Samarkand Paper Mills', subAr: 'سمرقند • النشر', subEn: 'Samarkand • Publishing', loreAr: 'بداية ثورة الكتب والمخطوطات في العالم الإسلامي.', loreEn: 'Sparked a massive manuscript and book-making revolution.', factAr: 'أدى توفر الورق إلى ظهور سوق الوراقين في بغداد الذي ضم أكثر من مئة دكان.', factEn: 'Affordable paper created Baghdad’s famous Bookmakers’ Street with over 100 shops.' },
      { id: 602, year: 879, yearStr: '879 CE', art: 'architecture', prePlaced: false, ar: 'جامع أحمد بن طولون', en: 'Ibn Tulun Mosque', subAr: 'القاهرة • العمارة', subEn: 'Cairo • Architecture', loreAr: 'تحفة معمارية بمئذنة ملوية فريدة وعقود مدببة.', loreEn: 'Architectural landmark featuring pointed arches and a spiral minaret.', factAr: 'تأثرت العقود المدببة في العمارة القوطية الأوروبية بنماذج العمارة الإسلامية.', factEn: 'Pointed arches in Islamic architecture later influenced European Gothic cathedrals.' },
      { id: 603, year: 1005, yearStr: '1005 CE', art: 'wisdom', prePlaced: false, ar: 'دار الحكمة في القاهرة', en: 'Cairo Dar al-Hikma', subAr: 'القاهرة • المكتبات', subEn: 'Cairo • Libraries', loreAr: 'مكتبة عامة مجانية وفرت الورق والأقلام والحبر للباحثين.', loreEn: 'Public academy offering free paper, pens, and ink to all scholars.', factAr: 'كان بإمكان أي قارئ الدخول مجاناً واستعارة المخطوطات والنسخ منها.', factEn: 'Visitors could freely borrow manuscripts and receive complimentary writing supplies.' },
      { id: 604, year: 1233, yearStr: '1233 CE', art: 'architecture', prePlaced: true, ar: 'المدرسة المستنصرية', en: 'Mustansiriya Madrasa', subAr: 'بغداد • التعليم', subEn: 'Baghdad • Education', loreAr: 'جامعة متكاملة ضمت مستشفى وساعة فلكية وسكناً للطلاب.', loreEn: 'Integrated university with a hospital, astronomical clock, and student housing.', factAr: 'قدمت المدرسة المستنصرية منحاً دراسية ووجبات يومية مجانية لطلابها.', factEn: 'Mustansiriya provided free tuition, medical care, and daily meals to students.' },
      { id: 605, year: 1377, yearStr: '1377 CE', art: 'book', prePlaced: false, ar: 'ابن خلدون: المقدمة', en: 'Ibn Khaldun: Muqaddimah', subAr: 'تونس • العمران', subEn: 'Tunis • Sociology', loreAr: 'أسس علم الاجتماع وفلسفة التاريخ والعمران البشري.', loreEn: 'Founded sociology, historiography, and economic cycle theory.', factAr: 'وصف ابن خلدون علاقة الضرائب بالإنتاج الاقتصادي في نظريته الشهيرة.', factEn: 'Ibn Khaldun analyzed how taxation rates influence economic productivity.' },
    ],
  },
  {
    id: 7,
    icon: 'medical_services',
    titleAr: 'الفصل 07: البيمارستانات والصيدلة',
    titleEn: 'Ch 07: Hospitals & Pharmacology',
    era: '707 – 1300 CE',
    markers: ['707 CE', '850 CE', '1000 CE', '1154 CE', '1300 CE'],
    storyAr: 'من أولى دور العلاج في دمشق وبغداد إلى الصيدليات المتخصصة والبيمارستان المنصوري في القاهرة.',
    storyEn: 'From early Damascus clinics to specialized pharmacies and Cairo’s grand Mansuri Hospital.',
    factAr: 'وفّرت البيمارستانات العلاج والأدوية والطعام مجاناً لجميع المرضى دون تمييز.',
    factEn: 'Islamic bimaristans provided free medical care, medicine, and meals to every patient.',
    adv: 'hospital',
    advLabelAr: 'توسعة البيمارستان المنصوري',
    advLabelEn: 'Mansuri Hospital Expansion',
    cards: [
      { id: 701, year: 707, yearStr: '707 CE', art: 'surgery', prePlaced: true, ar: 'دار رعاية المرضى بدمشق', en: 'Damascus Bimaristan', subAr: 'دمشق • الطب', subEn: 'Damascus • Healthcare', loreAr: 'أولى المؤسسات العلاجية المنظمة في العصر الأموي.', loreEn: 'One of the earliest organized public medical centers.', factAr: 'خُصص فيها أطباء براتب ثابت وعناية خاصة بالمرضى المقيمين.', factEn: 'Employed salaried physicians with dedicated inpatient nursing.' },
      { id: 702, year: 869, yearStr: '869 CE', art: 'book', prePlaced: false, ar: 'أول أقرباذين طبي لسابور', en: 'First Formulary by Sabur', subAr: 'جنديسابور • الصيدلة', subEn: 'Baghdad • Pharmacy', loreAr: 'جمع وصفات الأدوية والجرعات القياسية في مرجع واحد.', loreEn: 'Standardized compounding formulas and dosage guides for pharmacies.', factAr: 'مهد الطريق لتنظيم مهنة الصيدلة وفصلها عن الطبابة.', factEn: 'Helped establish pharmacy as an independent, licensed profession.' },
      { id: 703, year: 1015, yearStr: '1015 CE', art: 'optics', prePlaced: false, ar: 'عمار الموصلي: جراحة الساد', en: 'Al-Mawsili: Eye Surgery', subAr: 'القاهرة • طب العيون', subEn: 'Cairo • Ophthalmology', loreAr: 'ابتكر حقنة مجوفة دقيقة لعلاج المياه البيضاء في العين.', loreEn: 'Invented a hollow needle technique for cataract extraction.', factAr: 'بقيت طريقته الجراحية معتمدة في أوروبا والعالم العربي قروناً.', factEn: 'His cataract procedure remained influential across the Mediterranean for centuries.' },
      { id: 704, year: 1154, yearStr: '1154 CE', art: 'architecture', prePlaced: true, ar: 'البيمارستان النوري بدمشق', en: 'Nur al-Din Hospital', subAr: 'دمشق • التدريس الطبي', subEn: 'Damascus • Teaching Hospital', loreAr: 'مستشفى تعليمي رائد تخرج منه ابن النفيس.', loreEn: 'Leading teaching hospital that trained Ibn al-Nafis.', factAr: 'احتفظ بأول سجلات طبية مكتوبة للمرضى لمتابعة تحسنهم.', factEn: 'Kept structured patient case histories to guide clinical teaching.' },
      { id: 705, year: 1284, yearStr: '1284 CE', art: 'surgery', prePlaced: false, ar: 'البيمارستان المنصوري بالقاهرة', en: 'Al-Mansuri Hospital', subAr: 'القاهرة • الرعاية الشاملة', subEn: 'Cairo • Integrated Care', loreAr: 'اتسع لآلاف المرضى بأجنحة منفصلة ونوافير مهدئة.', loreEn: 'Treated thousands across specialized wards with tranquil courtyards.', factAr: 'عند خروج المريض سليماً، كان يُعطى مبلغاً مالياً يعينه حتى يستعيد قوته.', factEn: 'Recovering patients received a discharge stipend to support them at home.' },
    ],
  },
  {
    id: 8,
    icon: 'water_drop',
    titleAr: 'الفصل 08: هندسة المياه والحدائق',
    titleEn: 'Ch 08: Hydraulics & Gardens',
    era: '850 – 1350 CE',
    markers: ['850 CE', '980 CE', '1100 CE', '1230 CE', '1350 CE'],
    storyAr: 'من نواعير حماة العملاقة إلى قنوات قرطبة وحدائق قصر الحمراء التي تحدت الجاذبية بالهندسة الدقيقة.',
    storyEn: 'From Hama’s giant waterwheels to the precision aqueducts and fountains of the Alhambra.',
    factAr: 'حوّل بنو موسى الأوتوماتيكيات الهيدروليكية إلى علم هندسي متكامل منذ القرن التاسع الميلادي.',
    factEn: 'The Banu Musa brothers pioneered programmable hydraulic devices in 9th-century Baghdad.',
    adv: 'hydraulics',
    advLabelAr: 'هندسة قنوات الري والنواعير',
    advLabelEn: 'Noria & Qanat Engineering',
    cards: [
      { id: 801, year: 850, yearStr: '850 CE', art: 'algebra', prePlaced: true, ar: 'بنو موسى: كتاب الحيل', en: 'Banu Musa: Book of Ingenious Devices', subAr: 'بغداد • الهندسة', subEn: 'Baghdad • Mechanics', loreAr: 'وصف 100 جهاز ميكانيكي وهيدروليكي متقدم.', loreEn: 'Cataloged 100 automated valves, fountains, and control mechanisms.', factAr: 'استخدموا صمامات عائمة تشبه أنظمة التحكم الآلي الحديثة.', factEn: 'Their conical float valves anticipated modern feedback control systems.' },
      { id: 802, year: 960, yearStr: '960 CE', art: 'architecture', prePlaced: false, ar: 'قناة جبل سيرانو إلى قرطبة', en: 'Cordoba Mountain Aqueduct', subAr: 'قرطبة • المياه', subEn: 'Cordoba • Aqueducts', loreAr: 'نقلت المياه العذبة عشرات الكيلومترات إلى حدائق المدينة.', loreEn: 'Carried fresh mountain spring water into palaces and public baths.', factAr: 'موّلت المياه مئات الحمامات والحدائق العامة في الأندلس.', factEn: 'Reliable aqueducts supplied hundreds of fountains and civic baths.' },
      { id: 803, year: 1120, yearStr: '1120 CE', art: 'wisdom', prePlaced: false, ar: 'ترميم نواعير حماة الكبرى', en: 'Great Norias of Hama', subAr: 'حماة • الري', subEn: 'Hama • Waterwheels', loreAr: 'عجلات خشبية هائلة ترفع ماء نهر العاصي دون وقود.', loreEn: 'Monumental timber wheels lifting river water purely via current.', factAr: 'يبلغ قطر أكبر ناعورة في حماة أكثر من 20 متراً.', factEn: 'The largest waterwheel in Hama rises over 20 meters high.' },
      { id: 804, year: 1206, yearStr: '1206 CE', art: 'astrolabe', prePlaced: true, ar: 'مضخات الجزري المزدوجة', en: 'Al-Jazari Twin-Piston Pump', subAr: 'ديار بكر • الهيدروليك', subEn: 'Diyarbakir • Hydraulics', loreAr: 'أول مضخة ماصة كابسة تعمل بقوة تيار الماء.', loreEn: 'Engineered the first geared double-acting reciprocating pump.', factAr: 'أسس تصميمها لمبدأ المحركات البخارية والمضخات الصناعية لاحقاً.', factEn: 'Its crank-and-piston layout prefigured modern industrial pumps.' },
      { id: 805, year: 1333, yearStr: '1333 CE', art: 'architecture', prePlaced: false, ar: 'نوافير بهو السباع بقصر الحمراء', en: 'Alhambra Court of the Lions', subAr: 'غرناطة • العمارة', subEn: 'Granada • Architecture', loreAr: 'منظومة مائية متوازنة تحافظ على ارتفاع كل نافورة بدقة.', loreEn: 'Balanced gravity-fed marble channels driving harmonious fountains.', factAr: 'لا تزال قنوات الحمراء تعمل بتدفق الجاذبية الطبيعي حتى اليوم.', factEn: 'The Alhambra’s water system still flows gracefully by gravity today.' },
    ],
  },
];

export interface EncyclopediaEntry {
  chapter: number;
  cat: 'astronomy' | 'medicine' | 'math' | 'knowledge';
  year: string;
  art: MizanArtKind;
  ar: string;
  en: string;
  cityAr: string;
  cityEn: string;
  loreAr: string;
  loreEn: string;
  factAr: string;
  factEn: string;
}

export const ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  { chapter: 1, cat: 'math', year: '820 CE', art: 'algebra', ar: 'محمد بن موسى الخوارزمي', en: 'Al-Khwarizmi', cityAr: 'بغداد', cityEn: 'Baghdad', loreAr: 'ألف كتاب «المختصر في حساب الجبر والمقابلة» ووضع أسس الجبر الحديث.', loreEn: 'Authored the foundational treatise on algebra and systematic equations.', factAr: 'كلمة Algorithm (خوارزمية) مشتقة مباشرة من اسمه.', factEn: 'The word Algorithm derives directly from his name.' },
  { chapter: 2, cat: 'medicine', year: '1021 CE', art: 'optics', ar: 'الحسن بن الهيثم', en: 'Ibn al-Haytham', cityAr: 'القاهرة', cityEn: 'Cairo', loreAr: 'أثبت أن الرؤية تحدث بانعكاس الضوء إلى العين وأسس المنهج العلمي التجريبي.', loreEn: 'Proved vision occurs when light enters the eye and pioneered the scientific method.', factAr: 'وصف الغرفة المظلمة (Camera Obscura) التي مهدت لاختراع الكاميرا.', factEn: 'His camera obscura experiments laid the foundation for photography.' },
  { chapter: 1, cat: 'medicine', year: '1000 CE', art: 'surgery', ar: 'أبو القاسم الزهراوي', en: 'Al-Zahrawi', cityAr: 'قرطبة', cityEn: 'Cordoba', loreAr: 'صمم أكثر من 200 أداة جراحية في موسوعته الطبية «التصريف».', loreEn: 'Illustrated over 200 surgical instruments in his medical encyclopedia Al-Tasrif.', factAr: 'استخدم خيوط أمعاء القطط في الجراحة لأنها تذوب تلقائياً داخل الجسم.', factEn: 'Pioneered dissolvable catgut sutures in surgical operations.' },
  { chapter: 4, cat: 'astronomy', year: '950 CE', art: 'astrolabe', ar: 'مريم الإسطرلابية', en: 'Mariam al-Asturlabi', cityAr: 'حلب', cityEn: 'Aleppo', loreAr: 'برعت في صناعة الإسطرلابات المعقدة لتحديد الوقت والقبلة وحركة النجوم.', loreEn: 'Crafted precision astrolabes in 10th-century Aleppo for timekeeping and navigation.', factAr: 'كان الإسطرلاب بمثابة حاسوب فلكي محمول في العصور الوسطى.', factEn: 'Astrolabes served as handheld analog computers for the night sky.' },
  { chapter: 3, cat: 'math', year: '1206 CE', art: 'astrolabe', ar: 'بديع الزمان الجزري', en: 'Al-Jazari', cityAr: 'ديار بكر', cityEn: 'Diyarbakir', loreAr: 'ابتكر ساعة الفيل المائية وآليات ميكانيكية وهيدروليكية متقدمة.', loreEn: 'Engineered the Elephant Clock and automated water-powered machines.', factAr: 'اخترع عامود المرفق (Crankshaft) المستخدم في المحركات الحديثة.', factEn: 'Invented the crankshaft mechanism still used in modern engines.' },
  { chapter: 2, cat: 'astronomy', year: '1037 CE', art: 'astrolabe', ar: 'أبو الريحان البيروني', en: 'Al-Biruni', cityAr: 'غزنة', cityEn: 'Ghazna', loreAr: 'قاس نصف قطر الأرض بدقة مذهلة باستخدام حساب المثلثات والإسطرلاب.', loreEn: 'Calculated Earth’s radius from a mountain peak using trigonometry.', factAr: 'بلغت دقة حساب البيروني لمحيط الأرض أكثر من 99%.', factEn: 'His Earth radius calculation was within 1% of modern satellite values.' },
  { chapter: 2, cat: 'knowledge', year: '859 CE', art: 'wisdom', ar: 'فاطمة الفهرية — القرويين', en: 'Fatima al-Fihri — Al-Qarawiyyin', cityAr: 'فاس', cityEn: 'Fez', loreAr: 'أسست جامعة القرويين في فاس كمنارة للعلم والترجمة والطب والفلك.', loreEn: 'Founded Al-Qarawiyyin in Fez as a major center of higher learning.', factAr: 'تُعد القرويين أقدم جامعة مستمرة في العالم حتى اليوم.', factEn: 'Recognized as the oldest continuously operating university in the world.' },
  { chapter: 3, cat: 'astronomy', year: '1490 CE', art: 'astrolabe', ar: 'أحمد بن ماجد', en: 'Ahmad Ibn Majid', cityAr: 'جلفار', cityEn: 'Julfar', loreAr: 'جمع علوم البحار والرياح الموسمية والنجوم في كتاب «الفوائد».', loreEn: 'Codified Indian Ocean monsoons, star lore, and sea routes.', factAr: 'لُقب بـ «أسد البحر» وألف أكثر من 40 كتاباً وأرجوزة في الملاحة.', factEn: 'Known as the Lion of the Sea, he authored 40+ navigation works.' },
  { chapter: 6, cat: 'knowledge', year: '1377 CE', art: 'architecture', ar: 'عبد الرحمن بن خلدون', en: 'Ibn Khaldun', cityAr: 'تونس', cityEn: 'Tunis', loreAr: 'وضع أسس علم الاجتماع وفلسفة التاريخ والعمران البشري في «المقدمة».', loreEn: 'Founded sociology, historiography, and economic cycle theory in the Muqaddimah.', factAr: 'حلل ابن خلدون علاقة الضرائب بالإنتاج الاقتصادي في نظريته الشهيرة.', factEn: 'Analyzed how taxation rates influence economic productivity.' },
  { chapter: 1, cat: 'astronomy', year: '964 CE', art: 'astrolabe', ar: 'عبد الرحمن الصوفي', en: 'Abd al-Rahman al-Sufi', cityAr: 'شيراز', cityEn: 'Shiraz', loreAr: 'أول من رسم خريطة مفصلة للكواكب الثابتة ومجرة المرأة المسلسلة.', loreEn: 'Charted the constellations and documented the Andromeda Galaxy.', factAr: 'لا تزال عشرات النجوم تحمل أسماءً عربية من كتابه الشهير.', factEn: 'Dozens of bright stars still bear Arabic names from his catalog.' },
  { chapter: 1, cat: 'math', year: '875 CE', art: 'flight', ar: 'عباس بن فرناس', en: 'Abbas Ibn Firnas', cityAr: 'قرطبة', cityEn: 'Cordoba', loreAr: 'مهندس ومخترع أندلسي صمم أجنحة شراعية للتحليق وتطويرات في صناعة الزجاج.', loreEn: 'Andalusian polymath famed for his winged glide and glassmaking advances.', factAr: 'صمم أيضاً قبة سماوية ميكانيكية تحاكي حركة النجوم والبرق.', factEn: 'He also constructed a mechanized planetarium simulating stars and weather.' },
  { chapter: 2, cat: 'medicine', year: '900 CE', art: 'surgery', ar: 'أبو بكر الرازي', en: 'Al-Razi', cityAr: 'الري', cityEn: 'Rayy', loreAr: 'طبيب رائد فرّق بين الجدري والحصبة ووضع أسس الأخلاقيات الطبية.', loreEn: 'Pioneer clinician who distinguished smallpox from measles.', factAr: 'أُلّفت له أكثر من 200 رسالة في الطب والكيمياء والفلسفة.', factEn: 'Wrote over 200 scientific treatises spanning medicine and chemistry.' },
  { chapter: 2, cat: 'medicine', year: '1025 CE', art: 'book', ar: 'ابن سينا', en: 'Ibn Sina (Avicenna)', cityAr: 'أصفهان', cityEn: 'Isfahan', loreAr: 'مؤلف «القانون في الطب»، المرجع العالمي الأساسي لستة قرون.', loreEn: 'Author of The Canon of Medicine, taught in universities for 600 years.', factAr: 'أسس لمفهوم التجربة السريرية لاختبار فاعلية الأدوية.', factEn: 'Established systematic rules for testing the efficacy of new remedies.' },
  { chapter: 3, cat: 'medicine', year: '1242 CE', art: 'surgery', ar: 'ابن النفيس', en: 'Ibn al-Nafis', cityAr: 'القاهرة', cityEn: 'Cairo', loreAr: 'أول طبيب يصف الدورة الدموية الصغرى عبر الرئتين بدقة علمية.', loreEn: 'First physician to accurately explain pulmonary circulation.', factAr: 'ألف موسوعة «الشامل في الصناعة الطبية» من عشرات المجلدات.', factEn: 'Compiled an ambitious medical encyclopedia covering anatomy and treatment.' },
  { chapter: 4, cat: 'astronomy', year: '1261 CE', art: 'optics', ar: 'نصير الدين الطوسي', en: 'Nasir al-Din al-Tusi', cityAr: 'مراغة', cityEn: 'Maragha', loreAr: 'مؤسس مرصد مراغة ومبتكر مبرهنة مزدوجة الطوسي الهندسية.', loreEn: 'Director of Maragha Observatory and inventor of the Tusi-couple.', factAr: 'أسهم في تطوير علم المثلثات كعلم مستقل عن الفلك.', factEn: 'Elevated trigonometry into an independent mathematical discipline.' },
  { chapter: 4, cat: 'astronomy', year: '1437 CE', art: 'architecture', ar: 'أولغ بك', en: 'Ulugh Beg', cityAr: 'سمرقند', cityEn: 'Samarkand', loreAr: 'عالم وحاكم بنى أعظم مرصد فلكي في القرن الخامس عشر بسمرقند.', loreEn: 'Astronomer-ruler who built the monumental Samarkand observatory.', factAr: 'حسب طول السنة النجمية بخطأ لا يتجاوز دقيقة واحدة.', factEn: 'Measured the sidereal year within less than one minute of modern data.' },
  { chapter: 7, cat: 'medicine', year: '1015 CE', art: 'optics', ar: 'عمار بن علي الموصلي', en: 'Ammar al-Mawsili', cityAr: 'القاهرة', cityEn: 'Cairo', loreAr: 'رائد جراحة العيون ومبتكر أسلوب الحقنة المجوفة لإزالة الساد.', loreEn: 'Ophthalmology innovator famed for the hollow needle cataract surgery.', factAr: 'ترجمت رسالته في أمراض العين إلى اللاتينية والألمانية لقرون.', factEn: 'His eye surgery treatise guided physicians in Europe for centuries.' },
  { chapter: 8, cat: 'math', year: '850 CE', art: 'algebra', ar: 'بنو موسى بن شاكر', en: 'Banu Musa Brothers', cityAr: 'بغداد', cityEn: 'Baghdad', loreAr: 'ثلاثة إخوة مهندسين وضعوا كتاب «الحيل» في الآلات ذاتية الحركة.', loreEn: 'Three brothers who authored The Book of Ingenious Devices in Baghdad.', factAr: 'ابتكروا أول آلة موسيقية ميكانيكية قابلة للبرمجة.', factEn: 'Built an early water-powered programmable automatic flute player.' },
];
