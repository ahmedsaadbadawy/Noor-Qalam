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
  caravan: {
    icon: 'explore',
    titleAr: 'قافلة طريق الحرير',
    titleEn: 'Silk Road Caravan',
    descAr: 'تعبر قافلتك بين سمرقند وبغداد حاملةً الورق والخرائط والحرير. ما أولويتك؟',
    descEn: 'Your caravan crosses between Samarkand and Baghdad carrying paper, maps, and silk. What is your priority?',
    choices: [
      { labelAr: 'حدّث خريطة المسافات بالنجوم (+430 XP)', labelEn: 'Update Star-Distance Maps (+430 XP)', xp: 430, streak: 1 },
      { labelAr: 'احفظ المخطوطات في صناديق محكمة (+230 XP)', labelEn: 'Seal Manuscripts in Cedar Chests (+230 XP)', xp: 230, streak: 0 },
    ],
  },
  linguistics: {
    icon: 'menu_book',
    titleAr: 'مجمع المعاجم والعلوم',
    titleEn: 'Lexicon & Science Council',
    descAr: 'يجتمع اللغويون والفلكيون لتوثيق المصطلحات العربية الدقيقة في معجم شامل.',
    descEn: 'Linguists and scientists gather to standardize precise Arabic terminology in a unified lexicon.',
    choices: [
      { labelAr: 'رتّب الجذور الصوتية بوضوح (+440 XP)', labelEn: 'Organize by Phonetic Roots (+440 XP)', xp: 440, streak: 1 },
      { labelAr: 'دوّن الأمثلة الشعرية والعلمية (+240 XP)', labelEn: 'Add Poetry & Science Examples (+240 XP)', xp: 240, streak: 0 },
    ],
  },
  music: {
    icon: 'auto_awesome',
    titleAr: 'مختبر النغم والأوتار',
    titleEn: 'Oud & Acoustics Lab',
    descAr: 'يختبر الكندي أطوال أوتار العود لإثبات العلاقة الرياضية بين الطول والنغمة.',
    descEn: 'Al-Kindi measures oud string ratios to prove the mathematical basis of musical pitch.',
    choices: [
      { labelAr: 'قس التردد بالنسب الهندسية (+450 XP)', labelEn: 'Measure Harmonic Ratios (+450 XP)', xp: 450, streak: 1 },
      { labelAr: 'اكتب نوتة المقام للمعهد (+250 XP)', labelEn: 'Transcribe Maqam Notes (+250 XP)', xp: 250, streak: 0 },
    ],
  },
  crafts: {
    icon: 'palette',
    titleAr: 'دار البريق المعدني',
    titleEn: 'Lustreware Workshop',
    descAr: 'يريد الخزافون إنتاج أوانٍ تعكس بريق الذهب باستخدام أكاسيد معدنية آمنة.',
    descEn: 'Ceramicists aim to craft gleaming golden lustreware using controlled kiln firing.',
    choices: [
      { labelAr: 'تحكم بدرجة حرارة الفرن (+430 XP)', labelEn: 'Control Dual-Stage Kiln (+430 XP)', xp: 430, streak: 1 },
      { labelAr: 'ارسم النجوم باللون اللازوردي (+240 XP)', labelEn: 'Paint Lapis Star Motifs (+240 XP)', xp: 240, streak: 0 },
    ],
  },
  commerce: {
    icon: 'coins',
    titleAr: 'سوق الصكوك والأمانة',
    titleEn: 'Bazaar of Trust',
    descAr: 'يحتاج تاجر من البصرة لنقل أمواله بأمان نحو القاهرة دون حمل الذهب في الصحراء.',
    descEn: 'A Basra merchant wants to transfer wealth safely to Cairo without carrying gold across dunes.',
    choices: [
      { labelAr: 'أصدر صكاً مختوماً موثقاً (+440 XP)', labelEn: 'Issue Verified Sealed Sakk (+440 XP)', xp: 440, streak: 1 },
      { labelAr: 'قسّم البضاعة بين قافلتين (+230 XP)', labelEn: 'Split Across Two Caravans (+230 XP)', xp: 230, streak: 0 },
    ],
  },
  botany: {
    icon: 'spa',
    titleAr: 'بستان النباتات النادرة',
    titleEn: 'Royal Botanical Garden',
    descAr: 'جُمعت بذور جديدة من الأندلس والشام. كيف تنظم زراعتها وتوثيق فوائدها؟',
    descEn: 'New medicinal seeds arrive from Spain and Syria. How do you catalog and cultivate them?',
    choices: [
      { labelAr: 'صنّفها حسب المناخ والتربة (+450 XP)', labelEn: 'Classify by Soil & Climate (+450 XP)', xp: 450, streak: 1 },
      { labelAr: 'أنشئ سجلاً مصوراً للأوراق (+260 XP)', labelEn: 'Illustrate Herbal Almanac (+260 XP)', xp: 260, streak: 0 },
    ],
  },
  anatolia: {
    icon: 'mosque',
    titleAr: 'تصميم القبة المعلقة',
    titleEn: 'Hanging Dome Blueprint',
    descAr: 'يطلب المعماريون طريقة مبتكرة لتوزيع وزن قبة ضخمة على أربع دعائم رشيقة.',
    descEn: 'Architects seek a balanced blueprint resting a soaring dome on four slender piers.',
    choices: [
      { labelAr: 'استخدم أنصاف القباب الداعمة (+480 XP)', labelEn: 'Add Cascading Half-Domes (+480 XP)', xp: 480, streak: 1 },
      { labelAr: 'قوّ الأركان بأقواس مدببة (+280 XP)', labelEn: 'Reinforce Pointed Pendentives (+280 XP)', xp: 280, streak: 0 },
    ],
  },
  revival: {
    icon: 'draw',
    titleAr: 'مطبعة الحرف العربي الحديث',
    titleEn: 'Modern Arabic Press',
    descAr: 'تعمل دار نشر جديدة على طبع الكتب العلمية العربية بخط واضح يسهل على الجميع قراءته.',
    descEn: 'A publishing house prepares crisp Arabic science textbooks for a new generation of readers.',
    choices: [
      { labelAr: 'اعتمد خط النسخ الواضح والمرن (+500 XP)', labelEn: 'Craft Balanced Naskh Typeface (+500 XP)', xp: 500, streak: 1 },
      { labelAr: 'أضف شروحاً ومصورات تعليمية (+300 XP)', labelEn: 'Add Illustrated Diagrams (+300 XP)', xp: 300, streak: 0 },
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
  {
    id: 9,
    icon: 'explore',
    titleAr: 'الفصل 09: القوافل وخرائط العالم',
    titleEn: 'Ch 09: Caravans & World Maps',
    era: '900 – 1400 CE',
    markers: ['900 CE', '1000 CE', '1150 CE', '1280 CE', '1400 CE'],
    storyAr: 'من رحلة ابن فضلان شمالاً إلى خرائط الإدريسي ومؤلفات ياقوت الحموي وأسفار ابن بطوطة العالمية.',
    storyEn: 'From Ibn Fadlan’s northern embassy to Al-Idrisi’s silver world map and Yaqut’s grand encyclopedia of cities.',
    factAr: 'أنشأ المسافرون خانات (كارفان سراي) آمنة كل 30 كيلومتراً على طرق القوافل التجارية.',
    factEn: 'Caravanserais spaced a day’s march apart sheltered merchants, scholars, and horses across trade routes.',
    adv: 'caravan',
    advLabelAr: 'قافلة طريق الحرير',
    advLabelEn: 'Silk Road Caravan',
    cards: [
      { id: 901, year: 921, yearStr: '921 CE', art: 'book', prePlaced: true, ar: 'رحلة ابن فضلان', en: 'Ibn Fadlan’s Journey', subAr: 'بغداد ← الفولغا • الرحلات', subEn: 'Baghdad → Volga • Travel', loreAr: 'دوّن مشاهدات جغرافية وثقافية نادرة لشمال أوروبا وآسيا.', loreEn: 'Recorded rare ethnographic and geographic notes across northern lands.', factAr: 'تُعد رسالته من أقدم المصادر التاريخية الموثقة عن شعوب الشمال.', factEn: 'His chronicle remains one of the earliest surviving accounts of northern trade towns.' },
      { id: 902, year: 977, yearStr: '977 CE', art: 'astrolabe', prePlaced: false, ar: 'ابن حوقل: صورة الأرض', en: 'Ibn Hawqal: Shape of Earth', subAr: 'نصيبين • الخرائط', subEn: 'Nisibin • Cartography', loreAr: 'أمضى ثلاثين عاماً في رسم خرائط الأقاليم والمدن بدقة.', loreEn: 'Spent thirty years traveling to draw detailed regional maps.', factAr: 'ضم كتابه 22 خريطة ملونة توضح الطرق والموانئ والأنهار.', factEn: 'His atlas included 22 colorful regional maps tracing rivers and ports.' },
      { id: 903, year: 1154, yearStr: '1154 CE', art: 'astrolabe', prePlaced: false, ar: 'الأطلس الفضي للإدريسي', en: 'Al-Idrisi Silver Planisphere', subAr: 'باليرمو • الجغرافيا', subEn: 'Palermo • Geography', loreAr: 'رسم العالم المعروف على قرص فضي واسع بأدق التفاصيل.', loreEn: 'Compiled a sweeping world map engraved onto a silver disk.', factAr: 'قسّم الأرض إلى سبعة أقاليم مناخية وسبعين منطقة بحثية.', factEn: 'He divided the mapped globe into seven climate belts and seventy grids.' },
      { id: 904, year: 1228, yearStr: '1228 CE', art: 'wisdom', prePlaced: true, ar: 'ياقوت الحموي: معجم البلدان', en: 'Yaqut: Dictionary of Countries', subAr: 'مرو • الموسوعات', subEn: 'Merv • Geography', loreAr: 'موسوعة جغرافية شاملة رُتبت أبجدياً لآلاف المدن والقرى.', loreEn: 'Monumental alphabetical gazetteer cataloging thousands of towns.', factAr: 'جمع ياقوت مادته من مكتبات مرو الكبرى قبل أن يحفظها في عمله الخالد.', factEn: 'Yaqut worked across vast Merv libraries to preserve fading records.' },
      { id: 905, year: 1355, yearStr: '1355 CE', art: 'flight', prePlaced: false, ar: 'إملاء رحلة ابن بطوطة', en: 'Ibn Battuta Dictates Rihla', subAr: 'فاس • الرحلات', subEn: 'Fez • Exploration', loreAr: 'أتم توثيق رحلته التي شملت الأندلس وإفريقيا والهند والصين.', loreEn: 'Completed dictating his 29-year journey across three continents.', factAr: 'تعاون مع الكاتب ابن جزي لتحرير واحد من أشهر كتب الرحلات في التاريخ.', factEn: 'Partnered with scribe Ibn Juzayy to edit one of history’s greatest travelogues.' },
    ],
  },
  {
    id: 10,
    icon: 'menu_book',
    titleAr: 'الفصل 10: اللغة والمعاجم والعلوم',
    titleEn: 'Ch 10: Language, Lexicons & Science',
    era: '760 – 1300 CE',
    markers: ['760 CE', '880 CE', '1000 CE', '1150 CE', '1300 CE'],
    storyAr: 'من أول معجم عربي شامل للخليل بن أحمد إلى قواعد سيبويه وموسوعات الكيمياء والنبات واللغة.',
    storyEn: 'From Al-Khalil’s pioneering lexicon and Sibawayh’s grammar to chemistry, botany, and Lisan al-Arab.',
    factAr: 'ابتكر الخليل بن أحمد علم العروض للشعر العربي كما ضبط شكل الحركات الموجودة اليوم.',
    factEn: 'Al-Khalil invented Arabic prosody and refined the vowel markings still used in Arabic books today.',
    adv: 'linguistics',
    advLabelAr: 'مجمع المعاجم والعلوم',
    advLabelEn: 'Lexicon & Science Council',
    cards: [
      { id: 1001, year: 786, yearStr: '786 CE', art: 'book', prePlaced: true, ar: 'الخليل بن أحمد: معجم العين', en: 'Al-Khalil: Kitab al-Ayn', subAr: 'البصرة • اللغة', subEn: 'Basra • Lexicography', loreAr: 'أول معجم شامل في تاريخ اللغة العربية مرتب صوتياً.', loreEn: 'World’s first comprehensive phonetically ordered Arabic dictionary.', factAr: 'استخدم الخليل الرياضيات في حصر جميع التراكيب الممكنة للحروف العربية.', factEn: 'Al-Khalil used combinatorics to enumerate possible Arabic word roots.' },
      { id: 1002, year: 796, yearStr: '796 CE', art: 'wisdom', prePlaced: false, ar: 'سيبويه: الكتاب في النحو', en: 'Sibawayh: Al-Kitab', subAr: 'البصرة • النحو', subEn: 'Basra • Grammar', loreAr: 'المرجع المؤسس لقواعد النحو العربي والأصوات.', loreEn: 'The founding masterpiece of Arabic grammar and linguistics.', factAr: 'ظل يُعرف عبر القرون ببساطة بـ «الكتاب» لمكانته الفريدة.', factEn: 'Scholars revered it simply as "The Book" for centuries.' },
      { id: 1003, year: 815, yearStr: '815 CE', art: 'optics', prePlaced: false, ar: 'جابر بن حيان: علم الكيمياء', en: 'Jabir Ibn Hayyan: Chemistry', subAr: 'الكوفة • الكيمياء', subEn: 'Kufa • Chemistry', loreAr: 'طوّر تقنيات التقطير والتبلور والإنبيق في المختبر.', loreEn: 'Pioneered laboratory distillation, crystallization, and the alembic.', factAr: 'مشتق اسم الكيمياء وبعض المصطلحات مثل Alkali وAlcohol من العربية.', factEn: 'Words like alchemy, alkali, and alembic descend from Arabic.' },
      { id: 1004, year: 1248, yearStr: '1248 CE', art: 'surgery', prePlaced: true, ar: 'ابن البيطار: الجامع لمفردات الأدوية', en: 'Ibn al-Baytar: Botany', subAr: 'مالقة • النبات', subEn: 'Malaga • Botany', loreAr: 'أوسع موسوعة نباتية طبية وثقت 1400 نوع من الأعشاب.', loreEn: 'Greatest medieval botanical encyclopedia describing 1,400 medicinal plants.', factAr: 'سافر ابن البيطار بين إسبانيا ومصر والشام لجمع العينات النباتية بنفسه.', factEn: 'He traveled from Spain to Egypt and Syria gathering specimens firsthand.' },
      { id: 1005, year: 1290, yearStr: '1290 CE', art: 'book', prePlaced: false, ar: 'ابن منظور: لسان العرب', en: 'Ibn Manzur: Lisan al-Arab', subAr: 'القاهرة • المعاجم', subEn: 'Cairo • Lexicography', loreAr: 'أضخم معجم تراثي يجمع نحو 80,000 مادة لغوية وشعرية.', loreEn: 'Monumental 20-volume dictionary preserving 80,000 Arabic root entries.', factAr: 'جمع فيه خلاصة خمسة معاجم كبرى سبقته في عمل واحد متكامل.', factEn: 'It synthesized five major earlier lexicons into one timeless reference.' },
    ],
  },
  {
    id: 11,
    icon: 'auto_awesome',
    titleAr: 'الفصل 11: الموسيقى وعلم الصوتيات',
    titleEn: 'Ch 11: Music & Acoustics',
    era: '820 – 1260 CE',
    markers: ['820 CE', '920 CE', '1020 CE', '1140 CE', '1260 CE'],
    storyAr: 'من نظريات الكندي والفارابي الرياضية في الصوت إلى المقامات والألحان المتوازنة.',
    storyEn: 'From Al-Kindi and Al-Farabi’s mathematical acoustics to enduring classical maqam modes.',
    factAr: 'أدخل الكندي أول نظام تدوين موسيقي أبجدي في تاريخ الموسيقى العربية.',
    factEn: 'Al-Kindi introduced early letter-based musical notation in the 9th century.',
    adv: 'music',
    advLabelAr: 'مختبر النغم والأوتار',
    advLabelEn: 'Oud & Acoustics Lab',
    cards: [
      { id: 1101, year: 840, yearStr: '840 CE', art: 'wisdom', prePlaced: true, ar: 'الكندي: رسائل في النغم', en: 'Al-Kindi: Musical Treatises', subAr: 'بغداد • الصوتيات', subEn: 'Baghdad • Acoustics', loreAr: 'ربط أطوال الأوتار بالنغمات الرياضية الدقيقة.', loreEn: 'Connected musical harmony directly to mathematical ratios.', factAr: 'اقترح استخدام الموسيقى الهادئة لدعم راحة المرضى النفسية.', factEn: 'Explored calming melody as supportive therapy for recovery.' },
      { id: 1102, year: 940, yearStr: '940 CE', art: 'book', prePlaced: false, ar: 'الفارابي: كتاب الموسيقى الكبير', en: 'Al-Farabi: Great Book of Music', subAr: 'دمشق • النظرية', subEn: 'Damascus • Music Theory', loreAr: 'أشمل مرجع تاريخي في الصوتيات والآلات الموسيقية.', loreEn: 'Monumental treatise covering acoustic physics and instruments.', factAr: 'وصف كيفية اهتزاز الهواء داخل الناي والعود بدقة علمية.', factEn: 'Analyzed vibrating air columns inside flutes and strings.' },
      { id: 1103, year: 960, yearStr: '960 CE', art: 'book', prePlaced: false, ar: 'الأصفهاني: كتاب الأغاني', en: 'Al-Isfahani: Book of Songs', subAr: 'بغداد • التراث', subEn: 'Baghdad • Heritage', loreAr: 'موسوعة أدبية وثقت الشعر والألحان على مدى قرون.', loreEn: 'Massive anthology preserving centuries of verse and song.', factAr: 'استغرق تأليفه نحو خمسين عاماً من الجمع والتدقيق.', factEn: 'Compiled across roughly fifty years of meticulous research.' },
      { id: 1104, year: 1090, yearStr: '1090 CE', art: 'architecture', prePlaced: true, ar: 'القباب الصوتية في المدارس', en: 'Acoustic Courtyard Domes', subAr: 'أصفهان • العمارة', subEn: 'Isfahan • Acoustics', loreAr: 'استُخدمت التجاويف المعمارية لتوزيع الصوت بوضوح.', loreEn: 'Hollow dome shells carried speakers’ voices naturally without amplifiers.', factAr: 'تعمل جرار الفخار المدمجة في بعض القباب كمضخمات صوت طبيعية.', factEn: 'Embedded clay vessels inside domes acted as tuned acoustic resonators.' },
      { id: 1105, year: 1252, yearStr: '1252 CE', art: 'algebra', prePlaced: false, ar: 'صفي الدين الأرموي: تدوين المقامات', en: 'Al-Urmawi: Maqam Notation', subAr: 'بغداد • التدوين', subEn: 'Baghdad • Notation', loreAr: 'قنّن السلم الموسيقي السباعي عشر ونظم المقامات.', loreEn: 'Formalized precise geometric tuning scales and melodic modes.', factAr: 'اخترع آلتي النزهة والمغني الوترية الدقيقة.', factEn: 'Designed precision keyed string instruments for tuning study.' },
    ],
  },
  {
    id: 12,
    icon: 'palette',
    titleAr: 'الفصل 12: الخزف والزجاج والمنسوجات',
    titleEn: 'Ch 12: Ceramics, Glass & Textiles',
    era: '800 – 1450 CE',
    markers: ['800 CE', '950 CE', '1100 CE', '1280 CE', '1450 CE'],
    storyAr: 'ازدهرت الفنون التطبيقية من البريق المعدني في سامراء إلى زجاج دمشق وزليج المغرب.',
    storyEn: 'Applied arts thrived from Samarra lustreware to enameled Damascus glass and Moroccan zellige.',
    factAr: 'صُنعت أصبغة اللازورد والياقوت من الأحجار الطبيعية فاحتفظت بألوانها قروناً.',
    factEn: 'Natural mineral pigments like lapis and cobalt kept tiles vividly bright for centuries.',
    adv: 'crafts',
    advLabelAr: 'دار البريق المعدني',
    advLabelEn: 'Lustreware Workshop',
    cards: [
      { id: 1201, year: 836, yearStr: '836 CE', art: 'architecture', prePlaced: true, ar: 'خزف البريق المعدني بسامراء', en: 'Samarra Lustreware', subAr: 'سامراء • الخزف', subEn: 'Samarra • Ceramics', loreAr: 'تقنية تلوين خزفي تعكس بريق الذهب والنحاس.', loreEn: 'Pioneered iridescent metallic-sheen ceramic glazing.', factAr: 'صُدر هذا الخزف إلى قصور أوروبا وشرق آسيا.', factEn: 'Traded widely across both Mediterranean and Indian Ocean courts.' },
      { id: 1202, year: 980, yearStr: '980 CE', art: 'optics', prePlaced: false, ar: 'المصابيح الزجاجية المطلية بالمينا', en: 'Enameled Glass Lamps', subAr: 'القاهرة • الزجاج', subEn: 'Cairo • Glasswork', loreAr: 'قناديل مزينة بخط الثلث والزخارف النباتية المضيئة.', loreEn: 'Hand-blown mosque lamps painted with luminous gold calligraphy.', factAr: 'كان الزجاج ينفخ بدقة ليعكس ضوء الزيت بألوان دافئة.', factEn: 'Balanced translucent glass filtered candlelight into warm glows.' },
      { id: 1203, year: 1120, yearStr: '1120 CE', art: 'wisdom', prePlaced: false, ar: 'أقمشة الداماسك الدمشقية', en: 'Damascus Silk Brocade', subAr: 'دمشق • النسيج', subEn: 'Damascus • Textiles', loreAr: 'منسوجات حريرية مزدوجة الوجه بنقوش هندسية راقية.', loreEn: 'Reversible patterned silks lending the word "damask".', factAr: 'نُقلت أنوال الداماسك إلى البندقية وأوروبا عبر التجارة.', factEn: 'Damascus looms inspired luxury weaving guilds in Venice.' },
      { id: 1204, year: 1320, yearStr: '1320 CE', art: 'architecture', prePlaced: true, ar: 'فن الزليج المغربي بفاس', en: 'Moroccan Zellige Mosaics', subAr: 'فاس • الفسيفساء', subEn: 'Fez • Tilework', loreAr: 'قطع فخارية ملونة تُقص يدوياً في أشكال نجوم متشابكة.', loreEn: 'Hand-chiseled glazed clay tessellations forming 16-point stars.', factAr: 'يتم تجميع كل لوحة وجهاً لأسفل ثم تُثبت بالجص الأبيض.', factEn: 'Artisans assemble tiles face-down before setting them in gypsum.' },
      { id: 1205, year: 1420, yearStr: '1420 CE', art: 'book', prePlaced: false, ar: 'فن التجليد والتذهيب بهرات', en: 'Herat Illuminated Manuscripts', subAr: 'هرات • الفنون', subEn: 'Herat • Book Arts', loreAr: 'ذروة تذهيب الهوامش والزخرفة النباتية الدقيقة.', loreEn: 'Peak mastery of lapis-and-gold manuscript borders and binding.', factAr: 'استخدم الفنانون فرشاً برأس من شعرات معدودة لدقة الخطوط.', factEn: 'Illuminators painted micro-scrolls with ultra-fine hair brushes.' },
    ],
  },
  {
    id: 13,
    icon: 'coins',
    titleAr: 'الفصل 13: التجارة والصكوك والاقتصاد',
    titleEn: 'Ch 13: Commerce & Early Banking',
    era: '760 – 1380 CE',
    markers: ['760 CE', '900 CE', '1050 CE', '1200 CE', '1380 CE'],
    storyAr: 'من تنظيم الأسواق ونظام الحسبة إلى الصكوك المصرفية والشركات التجارية عبر البحار.',
    storyEn: 'From fair market weights to sealed sakk cheques and early trade partnerships.',
    factAr: 'حافظ «المحتسب» على دقة الموازين وجودة السلع لحماية حقوق المستهلكين.',
    factEn: 'Market inspectors (muhtasib) checked brass weights daily to ensure fair commerce.',
    adv: 'commerce',
    advLabelAr: 'سوق الصكوك والأمانة',
    advLabelEn: 'Bazaar of Trust',
    cards: [
      { id: 1301, year: 770, yearStr: '770 CE', art: 'algebra', prePlaced: true, ar: 'توحيد الدنانير والدراهم القياسية', en: 'Standardized Gold Dinars', subAr: 'بغداد • النقد', subEn: 'Baghdad • Currency', loreAr: 'عملات دقيقة الوزن والعيّار ساعدت على ازدهار التجارة.', loreEn: 'Consistent gold purity enabled trusted cross-continental commerce.', factAr: 'وصلت دنانير بغداد الفضية والذهبية حتى الدول الإسكندنافية.', factEn: 'Hoards of Abbasid silver dirhams were found as far north as Sweden.' },
      { id: 1302, year: 910, yearStr: '910 CE', art: 'book', prePlaced: false, ar: 'نظام الصكوك (الشيكات الأولى)', en: 'The Sakk Cheque System', subAr: 'البصرة • المصارف', subEn: 'Basra • Banking', loreAr: 'أوراق مالية موثقة تسمح بصرف الأموال بين المدن البعيدة.', loreEn: 'Sealed promissory notes accepted seamlessly across distant cities.', factAr: 'اشتُقت كلمة Cheque الإنجليزية من اللفظ العربي صَكّ.', factEn: 'The English word "cheque" evolved directly from Arabic "sakk".' },
      { id: 1303, year: 1060, yearStr: '1060 CE', art: 'architecture', prePlaced: false, ar: 'شبكة الخانات الكبرى', en: 'Caravanserai Highway Network', subAr: 'طريق الحرير • النقل', subEn: 'Silk Road • Logistics', loreAr: 'محطات استراحة مجانية مؤمّنة على طول الطرق التجارية.', loreEn: 'Spaced inns sheltering traders, mounts, and precious cargo.', factAr: 'ضمت الخانات حمامات ومساجد وغرفاً لتخزين البضائع بأمان.', factEn: 'Major caravanserais included courtyards, stables, and wells.' },
      { id: 1304, year: 1180, yearStr: '1180 CE', art: 'wisdom', prePlaced: true, ar: 'كتب الحسبة وضبط الأسواق', en: 'Market Quality Guilds', subAr: 'القاهرة • التجارة', subEn: 'Cairo • Standards', loreAr: 'قوانين تحمي المستهلك وتضمن سلامة الموازين والأطعمة.', loreEn: 'Written codes upholding honest measurements and food hygiene.', factAr: 'كان للخبازين والصيادلة والخطاطين قواعد جودة واضحة ومعلنة.', factEn: 'Bakers, apothecaries, and paper-makers each followed clear standards.' },
      { id: 1305, year: 1377, yearStr: '1377 CE', art: 'book', prePlaced: false, ar: 'نظرية الاقتصاد لابن خلدون', en: 'Ibn Khaldun Economic Theory', subAr: 'تونس • الاقتصاد', subEn: 'Tunis • Economics', loreAr: 'ربط بين العرض والطلب ومعدلات الضرائب وازدهار العمران.', loreEn: 'Pioneered supply-demand insight and balanced taxation analysis.', factAr: 'أكد أن عدل الدولة يحفز الإنتاج والتجارة ويعمر المدن.', factEn: 'He demonstrated how fair governance fuels trade and prosperity.' },
    ],
  },
  {
    id: 14,
    icon: 'spa',
    titleAr: 'الفصل 14: الثورة الزراعية وعلم النبات',
    titleEn: 'Ch 14: Agriculture & Botany',
    era: '820 – 1350 CE',
    markers: ['820 CE', '960 CE', '1080 CE', '1240 CE', '1350 CE'],
    storyAr: 'نقل العلماء الحمضيات والقطن والأرز والياسمين وطوّروا مواسم الري والتسميد العضوي.',
    storyEn: 'Agronomists adapted citrus, rice, sugarcane, and jasmine while perfecting seasonal irrigation.',
    factAr: 'أدخلت الأندلس أكثر من 18 نوعاً جديداً من الفواكه والخضروات إلى أوروبا.',
    factEn: 'Al-Andalus introduced citrus fruits, apricots, eggplants, and artichokes to Europe.',
    adv: 'botany',
    advLabelAr: 'بستان النباتات النادرة',
    advLabelEn: 'Royal Botanical Garden',
    cards: [
      { id: 1401, year: 840, yearStr: '840 CE', art: 'wisdom', prePlaced: true, ar: 'الدينوري: كتاب النبات', en: 'Al-Dinawari: Book of Plants', subAr: 'الدينور • النبات', subEn: 'Dinawar • Botany', loreAr: 'صنّف أكثر من 600 نبتة ووصف دورة حياتها بدقة.', loreEn: 'Cataloged over 600 plants and their complete growth cycles.', factAr: 'يُلقب الدينوري بـ «أبي علم النبات العربي».', factEn: 'Widely honored as a founding pioneer of classical botany.' },
      { id: 1402, year: 980, yearStr: '980 CE', art: 'architecture', prePlaced: false, ar: 'مدرجات الري في الأندلس', en: 'Andalusian Terraced Farming', subAr: 'إشبيلية • الزراعة', subEn: 'Seville • Agronomy', loreAr: 'حدائق متدرجة تحفظ التربة وتستفيد من كل قطرة ماء.', loreEn: 'Stepped irrigation terraces conserving soil and mountain runoff.', factAr: 'لا تزال بعض نظم الري في فالنسيا تعمل منذ ألف عام.', factEn: 'Historic Valencia irrigation tribunals still mediate water sharing.' },
      { id: 1403, year: 1080, yearStr: '1080 CE', art: 'book', prePlaced: false, ar: 'ابن بصّال: كتاب الفلاحة', en: 'Ibn Bassal: Agronomy Guide', subAr: 'طليطلة • التربة', subEn: 'Toledo • Soil Science', loreAr: 'صنّف عشرة أنواع من التربة وشرح أنسب المحاصيل لكل نوع.', loreEn: 'Classified ten distinct soil types and sustainable composting.', factAr: 'أنشأ حديقة تجارب زراعية ملكية في طليطلة وإشبيلية.', factEn: 'Directed experimental botanical gardens in Toledo and Seville.' },
      { id: 1404, year: 1185, yearStr: '1185 CE', art: 'book', prePlaced: true, ar: 'ابن العوام: موسوعة الزراعة', en: 'Ibn al-Awwam: Farming Manual', subAr: 'إشبيلية • الفلاحة', subEn: 'Seville • Agriculture', loreAr: 'شرح زراعة 585 نبتة وطرق التطعيم وحفظ البذور.', loreEn: 'Described 585 crops, fruit grafting, and water conservation.', factAr: 'تُعد من أوسع الكتب الزراعية في تاريخ العصور الوسطى.', factEn: 'Remained the most thorough medieval treatise on practical farming.' },
      { id: 1405, year: 1248, yearStr: '1248 CE', art: 'surgery', prePlaced: false, ar: 'ابن البيطار: الجامع للأدوية', en: 'Ibn al-Baytar: Herbal Encyclopedia', subAr: 'مالقة • الصيدلة النباتية', subEn: 'Malaga • Botany', loreAr: 'وثّق 1,400 عشبة دوائية جمعها برحلات ميدانية واسعة.', loreEn: 'Cataloged 1,400 medicinal plants gathered on extensive travels.', factAr: 'أضاف نحو 300 نبتة لم ترد في الكتب اليونانية السابقة.', factEn: 'Documented roughly 300 species unknown to classical Greek authors.' },
    ],
  },
  {
    id: 15,
    icon: 'mosque',
    titleAr: 'الفصل 15: القباب والعمارة الكبرى',
    titleEn: 'Ch 15: Grand Domes & Skylines',
    era: '1300 – 1660 CE',
    markers: ['1300 CE', '1400 CE', '1500 CE', '1580 CE', '1660 CE'],
    storyAr: 'من سمرقند إلى إسطنبول وأصفهان وأغرا، بلغت الهندسة الإنشائية وتناغم القباب ذروتها.',
    storyEn: 'From Samarkand to Istanbul, Isfahan, and Agra, dome engineering achieved iconic splendor.',
    factAr: 'صمّم المعمار سنان أكثر من 300 صرح هندسي متوازن ومقاوم للزلازل.',
    factEn: 'Chief architect Mimar Sinan engineered over 300 enduring, earthquake-resilient landmarks.',
    adv: 'anatolia',
    advLabelAr: 'تصميم القبة المعلقة',
    advLabelEn: 'Hanging Dome Blueprint',
    cards: [
      { id: 1501, year: 1356, yearStr: '1356 CE', art: 'architecture', prePlaced: true, ar: 'مسجد ومدرسة السلطان حسن', en: 'Sultan Hassan Mosque', subAr: 'القاهرة • العمارة', subEn: 'Cairo • Architecture', loreAr: 'أضخم مدرسة مملوكية بأربعة إيوانات مهيبة حول فناء.', loreEn: 'Monumental Mamluk four-iwan complex framed by soaring stone walls.', factAr: 'يرتفع مدخله المزخرف بنحو 38 متراً من الرخام المنحوت.', factEn: 'Its intricately carved limestone portal rises nearly 38 meters high.' },
      { id: 1502, year: 1417, yearStr: '1417 CE', art: 'architecture', prePlaced: false, ar: 'ساحة ريجستان في سمرقند', en: 'Registan Square Madrasas', subAr: 'سمرقند • التخطيط', subEn: 'Samarkand • Urban Design', loreAr: 'ثلاث مدارس متناظرة مكسوة بالخزف الفيروزي والذهبي.', loreEn: 'Three turquoise-tiled academies framing a grand public plaza.', factAr: 'تعكس القباب المضلعة أشعة الشمس بريقاً ساحراً طوال اليوم.', factEn: 'Ribbed glazed domes shimmer vibrantly across shifting desert light.' },
      { id: 1503, year: 1557, yearStr: '1557 CE', art: 'architecture', prePlaced: false, ar: 'جامع السليمانية (سنان)', en: 'Suleymaniye Mosque (Sinan)', subAr: 'إسطنبول • الهندسة', subEn: 'Istanbul • Engineering', loreAr: 'تحفة المعمار سنان بأنظمة التهوية وتنقية الهواء الذكية.', loreEn: 'Sinan’s masterpiece engineered with airflow soot-traps for ink making.', factAr: 'حُوّل دخان الشموع المتصاعد إلى حبر أسود نقي للخطاطين!', factEn: 'Air currents collected lantern soot in a chamber to make fine calligraphy ink!' },
      { id: 1504, year: 1612, yearStr: '1612 CE', art: 'architecture', prePlaced: true, ar: 'ميدان نقش جهان بأصفهان', en: 'Isfahan Naqsh-e Jahan Square', subAr: 'أصفهان • التخطيط الحضري', subEn: 'Isfahan • Plaza', loreAr: 'أحد أروع الميادين المتناسقة في تاريخ العمارة العالمية.', loreEn: 'Sweeping royal square uniting bazaar, mosque, and palace facades.', factAr: 'يتغير لون قبة الشيخ لطف الله من الوردي إلى الذهبي حسب زاوية الشمس.', factEn: 'Sheikh Lotfollah’s dome subtly shifts hue from cream to rose across the day.' },
      { id: 1505, year: 1648, yearStr: '1648 CE', art: 'architecture', prePlaced: false, ar: 'اكتمال تاج محل الرخامي', en: 'Taj Mahal Completed', subAr: 'أغرا • التناظر', subEn: 'Agra • Symmetry', loreAr: 'أيقونة التناظر المعماري وتطعيم الرخام بالأحجار الكريمة.', loreEn: 'Icon of flawless marble symmetry and pietra dura floral inlay.', factAr: 'تميل مآذنه الأربع قليلاً للخارج كإجراء أمان معماري ذكي.', factEn: 'Its four corner minarets lean slightly outward for earthquake safety.' },
    ],
  },
  {
    id: 16,
    icon: 'draw',
    titleAr: 'الفصل 16: النهضة والعلوم المعاصرة',
    titleEn: 'Ch 16: Revival & Modern Arabic Science',
    era: '1820 – 2025 CE',
    markers: ['1820 CE', '1880 CE', '1930 CE', '1980 CE', '2025 CE'],
    storyAr: 'من إحياء الطباعة العربية الحديثة إلى الجوائز العلمية العالمية واستكشاف الفضاء.',
    storyEn: 'From early Arabic printing presses to Nobel-winning chemistry and modern space exploration.',
    factAr: 'يربط الإرث العلمي العربي بين الماضي المضيء والمستقبل المبتكر في الفضاء والطب.',
    factEn: 'Arabic science bridges golden-age heritage with contemporary chemistry and space discovery.',
    adv: 'revival',
    advLabelAr: 'مطبعة الحرف العربي الحديث',
    advLabelEn: 'Modern Arabic Press',
    cards: [
      { id: 1601, year: 1821, yearStr: '1821 CE', art: 'book', prePlaced: true, ar: 'تأسيس مطبعة بولاق الكبرى', en: 'Bulaq Press Founded', subAr: 'القاهرة • النشر', subEn: 'Cairo • Printing', loreAr: 'نشرت أمهات الكتب العربية والعلمية بخط نسخ متقن.', loreEn: 'Published classic Arabic heritage and science books for wide readership.', factAr: 'أتاحت المطبعة الكتب بأسعار ميسورة لآلاف الطلاب والمعلمين.', factEn: 'Made printed Arabic literature accessible across the region.' },
      { id: 1602, year: 1932, yearStr: '1932 CE', art: 'wisdom', prePlaced: false, ar: 'مجمع اللغة العربية بالقاهرة', en: 'Arabic Language Academy', subAr: 'القاهرة • اللغة', subEn: 'Cairo • Linguistics', loreAr: 'وضع آلاف المصطلحات العلمية الحديثة بدقة عربية.', loreEn: 'Coined thousands of crisp modern Arabic scientific terms.', factAr: 'حافظ المجمع على حيوية اللغة العربية في الطب والهندسة والحاسوب.', factEn: 'Helped keep Arabic vibrant across medicine, engineering, and computing.' },
      { id: 1603, year: 1978, yearStr: '1978 CE', art: 'architecture', prePlaced: false, ar: 'تحف الهندسة العربية الحديثة', en: 'Modern Arabic Architecture', subAr: 'الخليج والعالم العربي', subEn: 'Contemporary Design', loreAr: 'دمجت الزخارف الهندسية التقليدية مع الاستدامة والتقنية.', loreEn: 'Blended classic mashrabiya shade patterns with sustainable engineering.', factAr: 'تستلهم واجهات عديدة أنماط الظل والنور لتبريد المباني طبيعياً.', factEn: 'Dynamic lattice facades cool buildings softly using passive daylight design.' },
      { id: 1604, year: 1999, yearStr: '1999 CE', art: 'optics', prePlaced: true, ar: 'أحمد زويل: كيمياء الفيمتو', en: 'Ahmed Zewail: Femtochemistry', subAr: 'مصر • الكيمياء', subEn: 'Chemistry • Nobel Prize', loreAr: 'صوّر التفاعلات الكيميائية بسرعة الفيمتو ثانية بالليزر.', loreEn: 'Used ultrafast laser pulses to observe chemical bonds forming in real time.', factAr: 'نال جائزة نوبل في الكيمياء لإنجازه العلمي الفريد.', factEn: 'Awarded the Nobel Prize in Chemistry for pioneering ultrafast spectroscopy.' },
      { id: 1605, year: 2021, yearStr: '2021 CE', art: 'astrolabe', prePlaced: false, ar: 'مسبار الأمل إلى المريخ', en: 'Hope Probe Reaches Mars', subAr: 'الفضاء العربي • الفلك', subEn: 'Arab Space Mission', loreAr: 'أول مهمة عربية تستكشف الغلاف الجوي لكوكب المريخ.', loreEn: 'First Arab interplanetary mission studying Mars’s shifting atmosphere.', factAr: 'تُشارك بيانات المسبار العلمية مجاناً مع أكثر من 200 جامعة عالمياً.', factEn: 'Its climate telemetry is shared freely with 200+ research centers worldwide.' },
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
  { chapter: 9, cat: 'knowledge', year: '1154 CE', art: 'astrolabe', ar: 'الشريف الإدريسي', en: 'Muhammad al-Idrisi', cityAr: 'صقلية', cityEn: 'Palermo', loreAr: 'جغرافي ورسام خرائط صنع أشهر خريطة فضية للعالم في العصور الوسطى.', loreEn: 'Master cartographer who crafted medieval Europe’s most accurate world map.', factAr: 'ألف كتاب «نزهة المشتاق في اختراق الآفاق» المزين بسبعين خريطة.', factEn: 'Compiled seventy detailed regional maps in his geographical atlas.' },
  { chapter: 9, cat: 'knowledge', year: '1228 CE', art: 'book', ar: 'ياقوت الحموي', en: 'Yaqut al-Hamawi', cityAr: 'مرو', cityEn: 'Merv', loreAr: 'عالم موسوعي ألّف «معجم البلدان» و«معجم الأدباء» لآلاف المدن والعلماء.', loreEn: 'Encyclopedist who authored the vast alphabetical Dictionary of Countries.', factAr: 'أنقذت أعماله معلومات عن مكتبات وعلوم كانت ستضيع إلى الأبد.', factEn: 'His gazetteer preserved descriptions of thousands of historic libraries.' },
  { chapter: 10, cat: 'medicine', year: '1248 CE', art: 'surgery', ar: 'ضياء الدين بن البيطار', en: 'Ibn al-Baytar', cityAr: 'مالقة', cityEn: 'Malaga', loreAr: 'أعظم علماء النبات والصيدلة في العصور الوسطى ومؤلف موسوعة الأدوية.', loreEn: 'Foremost botanist and pharmacist cataloging 1,400 medicinal plants.', factAr: 'ذكر نحو 300 نبات دوائي لم تصفها الكتب اليونانية القديمة.', factEn: 'He documented roughly 300 plants never recorded in classical Greek texts.' },
  { chapter: 10, cat: 'knowledge', year: '786 CE', art: 'wisdom', ar: 'الخليل بن أحمد الفراهيدي', en: 'Al-Khalil ibn Ahmad', cityAr: 'البصرة', cityEn: 'Basra', loreAr: 'مبتكر علم العروض ومؤلف أول معجم عربي شامل «كتاب العين».', loreEn: 'Creator of Arabic prosody and the world’s first phonetic lexicon.', factAr: 'اعتمد منهجاً رياضياً في استكشاف جميع جذور الكلمات العربية.', factEn: 'Applied mathematical combinatorics to analyze Arabic root structures.' },
  { chapter: 11, cat: 'knowledge', year: '940 CE', art: 'book', ar: 'أبو نصر الفارابي', en: 'Al-Farabi', cityAr: 'دمشق', cityEn: 'Damascus', loreAr: 'فيلسوف وعالم موسيقى ألّف «كتاب الموسيقى الكبير» في الصوتيات.', loreEn: 'Philosopher and acoustics pioneer behind The Great Book of Music.', factAr: 'لُقب بـ «المعلم الثاني» لدقته المنطقية والفلسفية.', factEn: 'Honored across medieval academies as the "Second Teacher".' },
  { chapter: 11, cat: 'math', year: '840 CE', art: 'algebra', ar: 'يعقوب بن إسحاق الكندي', en: 'Al-Kindi', cityAr: 'بغداد', cityEn: 'Baghdad', loreAr: 'رائد علم التشفير وفك الشيفرات ونظرية النغم الرياضي.', loreEn: 'Polymath who pioneered frequency analysis cryptography and optics.', factAr: 'ألف أكثر من 250 رسالة في الفلسفة والطب والرياضيات والموسيقى.', factEn: 'Authored over 250 treatises spanning medicine, math, and cryptanalysis.' },
  { chapter: 13, cat: 'knowledge', year: '1060 CE', art: 'architecture', ar: 'نظام الملك والحسبة', en: 'Nizam al-Mulk & Civic Schools', cityAr: 'بغداد', cityEn: 'Baghdad', loreAr: 'طوّر شبكة المدارس النظامية التي قدمت تعليماً ومسكناً مجانياً.', loreEn: 'Established the Nizamiyya academies providing tuition-free higher study.', factAr: 'أصبحت نموذجاً مبكراً للجامعات المنظمة ذات الأوقاف المستدامة.', factEn: 'Funded through permanent endowments supporting scholars and libraries.' },
  { chapter: 14, cat: 'medicine', year: '840 CE', art: 'wisdom', ar: 'أبو حنيفة الدينوري', en: 'Al-Dinawari', cityAr: 'الدينور', cityEn: 'Dinawar', loreAr: 'مؤلف كتاب النبات، وصف مئات النباتات والظواهر الزراعية والمناخية.', loreEn: 'Author of Book of Plants cataloging over 600 botanical species.', factAr: 'جمع بين علم النبات والأرصاد الجوية والفلك الزراعي.', factEn: 'Linked seasonal stars and wind cycles directly to farming calendars.' },
  { chapter: 14, cat: 'knowledge', year: '1185 CE', art: 'book', ar: 'ابن العوام الإشبيلي', en: 'Ibn al-Awwam', cityAr: 'إشبيلية', cityEn: 'Seville', loreAr: 'خبير فلاحة أندلسي وثّق أساليب الري والتطعيم وحفظ البذور.', loreEn: 'Andalusian agronomist whose farming manual detailed 585 plant species.', factAr: 'ترجمت موسوعته إلى الإسبانية والفرنسية في القرن التاسع عشر.', factEn: 'His practical gardening handbook was reprinted centuries later in Europe.' },
  { chapter: 15, cat: 'math', year: '1557 CE', art: 'architecture', ar: 'المعمار سنان', en: 'Mimar Sinan', cityAr: 'إسطنبول', cityEn: 'Istanbul', loreAr: 'أعظم مهندس معماري عثماني صمم السليمانية والسليمية بأناقة فريدة.', loreEn: 'Master architect behind Istanbul’s Suleymaniye and Edirne’s Selimiye.', factAr: 'استخدم حلولاً ذكية لتنقية الهواء وتقوية الأساسات ضد الزلازل.', factEn: 'Pioneered acoustic resonators and flexible earthquake-resistant piers.' },
  { chapter: 16, cat: 'medicine', year: '1999 CE', art: 'optics', ar: 'أحمد زويل', en: 'Ahmed Zewail', cityAr: 'دمنهور', cityEn: 'Cairo / Pasadena', loreAr: 'مبتكر كيمياء الفيمتو لتصوير التفاعلات الجزيئية بالليزر فائق السرعة.', loreEn: 'Nobel laureate who invented femtochemistry laser imaging.', factAr: 'فيمتو ثانية واحدة تعادل جزءاً من مليون مليار جزء من الثانية!', factEn: 'One femtosecond is a quadrillionth of a single second!' },
  { chapter: 16, cat: 'astronomy', year: '2021 CE', art: 'astrolabe', ar: 'فريق مسبار الأمل', en: 'Hope Probe Team', cityAr: 'دبي', cityEn: 'Dubai', loreAr: 'مهندسون وعلماء عرب أطلقوا أول مسبار عربي لدراسة مناخ المريخ.', loreEn: 'Young Arab engineers and scientists guiding Mars’s first Arab orbiter.', factAr: 'يدور المسبار حول المريخ ويرصد تغيرات الطقس طوال السنة المريخية.', factEn: 'Continuously maps global dust storms and water vapor on Mars.' },
];
