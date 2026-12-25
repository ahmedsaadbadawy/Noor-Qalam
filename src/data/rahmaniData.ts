export interface Point {
  x: number;
  y: number;
}

export interface RahmaniChapter {
  id: number;
  nameAr: string;
  nameEn: string;
  routeAr: string;
  routeEn: string;
  storyAr: string;
  storyEn: string;
  windAr: string;
  windEn: string;
  difficultyAr: string;
  difficultyEn: string;
  start: Point;
  goal: Point;
  reefs: { x: number; y: number; r: number }[];
  storms: { x: number; y: number; vx: number; r: number }[];
  pirates: { x: number; y: number; vy: number; r: number }[];
  treasures: { x: number; y: number; taken?: boolean }[];
  supplies: { x: number; y: number; nameAr: string; nameEn: string }[];
}

export interface RahmaniUpgrade {
  id: 'hull' | 'crew' | 'sails' | 'astrolabe';
  icon: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  cost: number;
}

export const RAHMANI_CHAPTERS: RahmaniChapter[] = [
  {
    id: 1,
    nameAr: 'ممر البحر الأحمر',
    nameEn: 'Red Sea Passage',
    routeAr: 'جدة ← عدن',
    routeEn: 'Jeddah → Aden',
    windAr: 'شمالية لطيفة',
    windEn: 'Gentle North Wind',
    difficultyAr: 'سهل',
    difficultyEn: 'Calm',
    storyAr: 'ابدأ رحلتك على خطى الملاح أحمد بن ماجد. تجنّب الشعاب المرجانية وتزود بالماء من موانئ الساحل قبل الوصول إلى عدن.',
    storyEn: 'Sail in the wake of Ahmad Ibn Majid. Dodge coral reefs, gather trade gold, and call at coastal havens toward Aden.',
    start: { x: 430, y: 120 },
    goal: { x: 640, y: 650 },
    reefs: [{ x: 520, y: 260, r: 34 }, { x: 430, y: 420, r: 30 }, { x: 610, y: 470, r: 28 }],
    storms: [{ x: 540, y: 360, vx: 1.4, r: 42 }],
    pirates: [{ x: 650, y: 270, vy: 1.1, r: 24 }],
    treasures: [{ x: 590, y: 190 }, { x: 485, y: 530 }],
    supplies: [
      { x: 480, y: 340, nameAr: 'ميناء القنفذة', nameEn: 'Al-Qunfudhah Port' },
      { x: 695, y: 520, nameAr: 'مرسى الحديدة', nameEn: 'Hudaydah Haven' },
    ],
  },
  {
    id: 2,
    nameAr: 'باب المندب',
    nameEn: 'Bab-el-Mandeb Strait',
    routeAr: 'عدن ← صلالة',
    routeEn: 'Aden → Salalah',
    windAr: 'موسمية متقلبة',
    windEn: 'Shifting Monsoon',
    difficultyAr: 'متوسط',
    difficultyEn: 'Moderate',
    storyAr: 'الرياح الموسمية تشتد عند المضيق. احرص على متانة الهيكل واغتنم كنوز التجارة على امتداد ساحل حضرموت.',
    storyEn: 'Monsoon gusts tighten across the strait. Keep your hull sturdy and chart past the Hadhramaut trade ports.',
    start: { x: 410, y: 150 },
    goal: { x: 700, y: 620 },
    reefs: [{ x: 530, y: 230, r: 32 }, { x: 620, y: 380, r: 34 }, { x: 460, y: 510, r: 32 }],
    storms: [{ x: 490, y: 310, vx: 1.8, r: 44 }, { x: 630, y: 510, vx: -1.6, r: 40 }],
    pirates: [{ x: 560, y: 420, vy: 1.5, r: 24 }],
    treasures: [{ x: 640, y: 220 }, { x: 520, y: 590 }],
    supplies: [
      { x: 455, y: 410, nameAr: 'مرسى المخا', nameEn: 'Mocha Anchorage' },
      { x: 675, y: 295, nameAr: 'ميناء المكلا', nameEn: 'Mukalla Port' },
    ],
  },
  {
    id: 3,
    nameAr: 'بحر العرب',
    nameEn: 'Arabian Sea',
    routeAr: 'صلالة ← مسقط',
    routeEn: 'Salalah → Muscat',
    windAr: 'جنوبية غربية قوية',
    windEn: 'Strong SW Monsoon',
    difficultyAr: 'متوسط',
    difficultyEn: 'Moderate',
    storyAr: 'في عرض بحر العرب المفتوح، يحدد النجم القطبي وبوصلة الرحّماني مسارك بين العواصف نحو موانئ عُمان.',
    storyEn: 'Across the open Arabian Sea, the Kamal star sight and compass guide your voyage toward Omani harbors.',
    start: { x: 390, y: 130 },
    goal: { x: 730, y: 640 },
    reefs: [{ x: 510, y: 290, r: 30 }, { x: 670, y: 410, r: 36 }, { x: 450, y: 490, r: 28 }],
    storms: [{ x: 580, y: 240, vx: 2.1, r: 46 }, { x: 500, y: 560, vx: 1.9, r: 42 }],
    pirates: [{ x: 470, y: 340, vy: 1.4, r: 24 }, { x: 660, y: 520, vy: -1.5, r: 24 }],
    treasures: [{ x: 680, y: 190 }, { x: 570, y: 450 }, { x: 460, y: 620 }],
    supplies: [
      { x: 540, y: 340, nameAr: 'ميناء صور', nameEn: 'Sur Haven' },
      { x: 445, y: 580, nameAr: 'مرسى مصيرة', nameEn: 'Masirah Stop' },
    ],
  },
  {
    id: 4,
    nameAr: 'مضيق هرمز',
    nameEn: 'Hormuz Passage',
    routeAr: 'مسقط ← صحار ← هرمز',
    routeEn: 'Muscat → Sohar → Hormuz',
    windAr: 'تيارات خليجية سريعة',
    windEn: 'Swift Gulf Currents',
    difficultyAr: 'متقدم',
    difficultyEn: 'Challenging',
    storyAr: 'تعبر قوافل اللؤلؤ والحرير مضيق هرمز الضيق. حافظ على هدوئك بين الدوريات والشعاب المتقاربة.',
    storyEn: 'Pearl and silk dhows thread the narrow Strait of Hormuz. Navigate tightly between patrols and shallow reefs.',
    start: { x: 420, y: 115 },
    goal: { x: 745, y: 635 },
    reefs: [{ x: 500, y: 225, r: 30 }, { x: 625, y: 290, r: 34 }, { x: 495, y: 430, r: 34 }, { x: 640, y: 545, r: 30 }],
    storms: [{ x: 560, y: 365, vx: 2.3, r: 44 }, { x: 675, y: 210, vx: -1.9, r: 38 }],
    pirates: [{ x: 460, y: 300, vy: 1.8, r: 24 }, { x: 695, y: 485, vy: -1.7, r: 24 }],
    treasures: [{ x: 690, y: 170 }, { x: 565, y: 490 }, { x: 440, y: 585 }],
    supplies: [
      { x: 550, y: 280, nameAr: 'ميناء صحار', nameEn: 'Sohar Port' },
      { x: 690, y: 390, nameAr: 'جلفار (رأس الخيمة)', nameEn: 'Julfar Port' },
    ],
  },
  {
    id: 5,
    nameAr: 'طريق التوابل الكبير',
    nameEn: 'Grand Spice Route',
    routeAr: 'مسقط ← كاليكوت',
    routeEn: 'Muscat → Calicut',
    windAr: 'رياح موسمية عاتية',
    windEn: 'Gale Monsoon',
    difficultyAr: 'متقدم',
    difficultyEn: 'Challenging',
    storyAr: 'العبور الشهير نحو سواحل الهند وموانئ الفلفل والقرفة النادرة. قد أسطولك بحكمة إلى النصر!',
    storyEn: 'The legendary crossing to India’s pepper and cinnamon ports. Lead your vessel through open-ocean gales!',
    start: { x: 390, y: 120 },
    goal: { x: 760, y: 650 },
    reefs: [{ x: 480, y: 230, r: 32 }, { x: 640, y: 300, r: 32 }, { x: 520, y: 440, r: 36 }, { x: 670, y: 540, r: 30 }],
    storms: [{ x: 550, y: 210, vx: 2.2, r: 45 }, { x: 600, y: 420, vx: -2.1, r: 45 }],
    pirates: [{ x: 450, y: 380, vy: 1.7, r: 24 }, { x: 710, y: 350, vy: 1.6, r: 24 }],
    treasures: [{ x: 600, y: 160 }, { x: 430, y: 560 }, { x: 720, y: 490 }],
    supplies: [
      { x: 580, y: 360, nameAr: 'جزيرة سقطرى', nameEn: 'Socotra Supply' },
      { x: 715, y: 245, nameAr: 'ميناء ديو', nameEn: 'Diu Haven' },
    ],
  },
  {
    id: 6,
    nameAr: 'رحلة زنجبار الموسمية',
    nameEn: 'Zanzibar Monsoon Run',
    routeAr: 'عدن ← مقديشو ← زنجبار',
    routeEn: 'Aden → Mogadishu → Zanzibar',
    windAr: 'رياح الشمال (الكازي)',
    windEn: 'Kaskazi Trade Wind',
    difficultyAr: 'خبير',
    difficultyEn: 'Master',
    storyAr: 'أطول رحلات المحيط الهندي نحو سواحل شرق إفريقيا الغنية بالقرنفل والعنبر والخشب الفاخر.',
    storyEn: 'The grand East African crossing toward clove and amber ports along the Swahili coast.',
    start: { x: 405, y: 110 },
    goal: { x: 690, y: 660 },
    reefs: [{ x: 495, y: 210, r: 32 }, { x: 650, y: 265, r: 34 }, { x: 445, y: 380, r: 32 }, { x: 615, y: 465, r: 34 }, { x: 510, y: 575, r: 28 }],
    storms: [{ x: 575, y: 195, vx: 2.3, r: 44 }, { x: 530, y: 345, vx: -2.4, r: 46 }, { x: 665, y: 545, vx: -2.0, r: 42 }],
    pirates: [{ x: 480, y: 465, vy: 1.9, r: 24 }, { x: 705, y: 390, vy: -1.8, r: 24 }],
    treasures: [{ x: 610, y: 155 }, { x: 705, y: 315 }, { x: 425, y: 515 }, { x: 635, y: 615 }],
    supplies: [
      { x: 585, y: 295, nameAr: 'ميناء مقديشو', nameEn: 'Mogadishu Port' },
      { x: 460, y: 615, nameAr: 'جزيرة لامو', nameEn: 'Lamu Haven' },
    ],
  },
];

export const RAHMANI_UPGRADES: RahmaniUpgrade[] = [
  { id: 'hull', icon: 'shield', titleAr: 'هيكل خشبي مقوّى', titleEn: 'Reinforced Hull', descAr: 'يزيد أقصى متانة للسفينة إلى 140 ويرمم الأضرار.', descEn: 'Raises maximum ship hull durability to 140 and repairs damage.', cost: 80 },
  { id: 'crew', icon: 'water_drop', titleAr: 'مقصورة الطاقم والماء', titleEn: 'Crew Quarters', descAr: 'تستعيد كامل الطاقة والمياه وتمنحك +250 نقطة.', descEn: 'Restores full crew stamina, water reserves, and grants +250 score.', cost: 70 },
  { id: 'sails', icon: 'cyclone', titleAr: 'شراع مثلث سريع', titleEn: 'Lateen Racing Sail', descAr: 'يرفع سرعة الإبحار الآلي بنسبة 35%.', descEn: 'Boosts automated sailing speed along plotted routes by 35%.', cost: 110 },
  { id: 'astrolabe', icon: 'explore', titleAr: 'إسطرلاب نحاسي دقيق', titleEn: 'Brass Astrolabe', descAr: 'يُظهر مسار التلميح الآمن تلقائياً ويمنحك +300 نقطة.', descEn: 'Reveals safe navigation hints automatically and awards +300 score.', cost: 130 },
];

export const RAHMANI_ALMANAC = [
  { icon: 'nights_stay', titleAr: 'النجم القطبي (الجاه)', titleEn: 'Polaris (Al-Jah)', descAr: 'اعتمد عليه ملاحو العرب لتحديد خط العرض في شمال المحيط الهندي.', descEn: 'Primary celestial anchor used to measure latitude across northern seas.' },
  { icon: 'explore', titleAr: 'الكمال الخشبي', titleEn: 'The Kamal', descAr: 'أداة قياس بسيطة من الخشب والخيط لضبط ارتفاع النجوم فوق الأفق.', descEn: 'Wooden sighting plate and knotted cord measuring star altitude.' },
  { icon: 'cyclone', titleAr: 'الرياح الموسمية (الموسم)', titleEn: 'Monsoon Winds', descAr: 'رياح جنوبية غربية صيفاً وشمالية شرقية شتاءً تنظّم مواسم الإبحار.', descEn: 'Predictable seasonal wind reversals enabling ocean crossings.' },
  { icon: 'menu_book', titleAr: 'كتاب الفوائد', titleEn: 'Kitab al-Fawaid', descAr: 'موسوعة ابن ماجد الملاحية التي جمعت أصول البحار ومسارات النجوم.', descEn: 'Ahmad Ibn Majid’s master navigation compendium codified in 1490.' },
  { icon: 'anchor', titleAr: 'موانئ البخور والتوابل', titleEn: 'Incense & Spice Ports', descAr: 'صلالة وعدن وجلفار وسقطرى شكلت جسوراً حيوية للتجارة الدولية.', descEn: 'Salalah, Aden, Julfar, and Socotra anchored flourishing ocean trade.' },
  { icon: 'sailing', titleAr: 'الشراع المثلث (اللاتيني)', titleEn: 'The Lateen Sail', descAr: 'مكّن السفن العربية من المناورة عكس اتجاه الرياح بمرونة عالية.', descEn: 'Allowed dhows to tack cleanly into headwinds across shifting seas.' },
];
