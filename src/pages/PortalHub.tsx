import React, { useState, useEffect } from 'react';
import { useApp, RoutePath } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { ProgressModal } from '../components/ProgressModal';
import { playSound } from '../utils/sound';

type CategoryFilter = 'all' | 'games' | 'action' | 'studio';

interface HubCard {
  id: string;
  route: RoutePath;
  category: 'games' | 'studio';
  inStudio?: boolean;
  isAction?: boolean;
  img: string;
  icon: string;
  fallbackBg: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descAr: string;
  descEn: string;
  tagAr: string;
  tagEn: string;
  metaAr: string;
  metaEn: string;
  ctaAr: string;
  ctaEn: string;
  accentColor: string;
}

const HUB_CARDS: HubCard[] = [
  {
    id: 'khilafa',
    route: '/khilafa',
    category: 'studio',
    img: '/src/assets/images/khilafa_golden_observatory_1798394264206.jpg',
    icon: 'menu_book',
    fallbackBg: 'from-[#0e3f2d] via-[#13533c] to-[#c99a3b]',
    titleAr: 'سجل الخلافة والعصور الذهبية',
    titleEn: 'Khilafa & Golden Age Chronicle',
    subtitleAr: 'قصص مصوّرة وموسوعة موثّقة',
    subtitleEn: 'Illustrated Comic Chronicle',
    descAr: 'رحلة تفاعلية عبر 6 فروع و20 فصلاً و122 لوحة مصوّرة، مع خطب وسياقات موثّقة ومختبر الأدلة العلمية للشيخ الشعراوي.',
    descEn: 'Interactive studio with 6 branches, 20 chapters, 122 comic panels, verified speeches, and Sheikh al-Shaarawi’s science lab.',
    tagAr: 'جديد · قصص مصوّرة',
    tagEn: 'New · Illustrated Chronicle',
    metaAr: '6 فروع · 20 فصلاً · 122 لوحة',
    metaEn: '6 Branches · 20 Chapters · 122 Panels',
    ctaAr: 'تصفّح السجل',
    ctaEn: 'Read Chronicle',
    accentColor: '#C99A3B',
  },
  {
    id: 'desert-run',
    route: '/desert-run',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/desert_run_card_1798395058737.jpg',
    icon: 'landscape',
    fallbackBg: 'from-[#1a3347] via-[#7c4d2f] to-[#d2a444]',
    titleAr: 'عدّاء الصحراء',
    titleEn: 'Desert Run',
    subtitleAr: 'مغامرة ركض لا نهائية',
    subtitleEn: 'Endless Oasis Runner',
    descAr: 'انطلق عبر 3 بيئات صحراوية مع قفز مزدوج، بوابات رياح، نجوم ×2، وتحكم كامل بالسرعة.',
    descEn: 'Sprint across 3 desert biomes with double jump, wind gates, 2× star relics, and custom speed controls.',
    tagAr: 'لعبة حركية',
    tagEn: 'Arcade',
    metaAr: '3 بيئات · قفز مزدوج · سرعة حرة',
    metaEn: '3 Biomes · Double Jump · Speed',
    ctaAr: 'ابدأ السباق',
    ctaEn: 'Play Run',
    accentColor: '#D2A444',
  },
  {
    id: 'sky-glider',
    route: '/sky-glider',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/sky_glider_card_1798217476662.jpg',
    icon: 'cyclone',
    fallbackBg: 'from-[#082f49] via-[#0e7490] to-[#fbbf24]',
    titleAr: 'محلّق النجوم',
    titleEn: 'Sky Glider',
    subtitleAr: 'مغامرة تحليق وإطلاق ضوئي',
    subtitleEn: 'Animated Sky-Soaring Action',
    descAr: 'حلّق بسفينة الهلال الذهبية المطوّرة عبر 15 مرحلة، وبعد المرحلة الأخيرة تتحوّل السماء إلى عالم مفتوح متصل!',
    descEn: 'Pilot the upgraded Golden Crescent Sky-Skiff across 15 stages—beating Stage 15 unlocks the seamless Open World Sky Sea!',
    tagAr: '15 مرحلة + عالم مفتوح',
    tagEn: 'Flight + Open World',
    metaAr: '15 مرحلة · عالم مفتوح · 6 منارات',
    metaEn: '15 Stages · Open World · 6 Beacons',
    ctaAr: 'حلّق الآن',
    ctaEn: 'Take Flight',
    accentColor: '#0E7490',
  },
  {
    id: 'lantern-quest',
    route: '/lantern-quest',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/lantern_quest_card_1798217477137.jpg',
    icon: 'wb_sunny',
    fallbackBg: 'from-[#081d22] via-[#0f595c] to-[#f59e0b]',
    titleAr: 'مغامرة الفانوس',
    titleEn: 'Lantern Quest',
    subtitleAr: 'لعبة منصات بشخصية متحركة',
    subtitleEn: 'Animated Character Platformer',
    descAr: 'تحكم بشخصية الفانوس السحري عبر 20 مرحلة بـ 5 عوالم، وبعد المرحلة الأخيرة تتحوّل اللعبة إلى عالم مفتوح متصل!',
    descEn: 'Guide an animated Lantern hero across 20 stages and 5 biomes—beating Stage 20 converts the game into an Open World!',
    tagAr: '20 مرحلة + عالم مفتوح',
    tagEn: 'Platformer',
    metaAr: '20 مرحلة · عالم مفتوح · 5 منارات',
    metaEn: '20 Stages · Open World · 5 Shrines',
    ctaAr: 'ابدأ المغامرة',
    ctaEn: 'Play Quest',
    accentColor: '#0F595C',
  },
  {
    id: 'oasis-bouncer',
    route: '/oasis-bouncer',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/oasis_bouncer_card_1798217476461.jpg',
    icon: 'stars',
    fallbackBg: 'from-[#064e3b] via-[#0f766e] to-[#fde047]',
    titleAr: 'وثبة الجوهرة',
    titleEn: 'Oasis Bouncer',
    subtitleAr: 'مغامرة قفز وضربة صادمة',
    subtitleEn: 'Animated Orb Slam Action',
    descAr: 'تحكم بجوهرة الإسطرلاب المتفاعلة عبر 15 مرحلة، وبعد المرحلة الأخيرة تتحوّل الواحة إلى عالم مفتوح متصل!',
    descEn: 'Guide the faceted Astrolabe Orb across 15 stages—beating Stage 15 opens the seamless Open World Oasis Realm!',
    tagAr: '15 مرحلة + عالم مفتوح',
    tagEn: 'Action + Open World',
    metaAr: '15 مرحلة · عالم مفتوح · 6 منارات',
    metaEn: '15 Stages · Open World · 6 Beacons',
    ctaAr: 'ابدأ الوثب',
    ctaEn: 'Play Bouncer',
    accentColor: '#0F766E',
  },
  {
    id: 'sand-skimmer',
    route: '/sand-skimmer',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/sand_skimmer_card_1798218255938.jpg',
    icon: 'sailing',
    fallbackBg: 'from-[#1c3b64] via-[#b45309] to-[#2dd4bf]',
    titleAr: 'متزلّج الكثبان',
    titleEn: 'Sand Skimmer',
    subtitleAr: 'تزلّج سريع بشخصية هلالية',
    subtitleEn: 'Hover-Sled Dune Action',
    descAr: 'تزلّج بزلاجة الهلال النحاسية فوق الكثبان عبر 12 مرحلة وحطّم الصناديق بالاندفاع، ثم افتح بحر الكثبان المفتوح!',
    descEn: 'Skim golden dunes on a brass crescent hover-sled across 12 stages, smash crates, and unlock the Open World Dune Sea!',
    tagAr: 'لعبة جديدة + عالم مفتوح',
    tagEn: 'New + Open World',
    metaAr: '12 مرحلة · عالم مفتوح · 6 أبراج',
    metaEn: '12 Stages · Open World · 6 Towers',
    ctaAr: 'تزلّج الآن',
    ctaEn: 'Skim Dunes',
    accentColor: '#D97706',
  },
  {
    id: 'pearl-diver',
    route: '/pearl-diver',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/pearl_diver_card_1798218255782.jpg',
    icon: 'water_drop',
    fallbackBg: 'from-[#062a36] via-[#0d9488] to-[#fcca66]',
    titleAr: 'غوّاص اللؤلؤ',
    titleEn: 'Pearl Diver',
    subtitleAr: 'غوص حر ونبضة سونار',
    subtitleEn: 'Underwater Bathysphere Quest',
    descAr: 'اغص بالغوّاصة النحاسية عبر 12 مرحلة مرجانية، وأبعد الألغام بنبضة السونار، ثم افتح محمية الشعاب المفتوحة!',
    descEn: 'Pilot a brass diving lantern across 12 coral reef stages with Sonar Pulse repulsion and an Open World Reef Sanctuary!',
    tagAr: 'لعبة جديدة + عالم مفتوح',
    tagEn: 'New + Open World',
    metaAr: '12 مرحلة · عالم مفتوح · 6 محاريب',
    metaEn: '12 Stages · Open World · 6 Shrines',
    ctaAr: 'اغص الآن',
    ctaEn: 'Dive Now',
    accentColor: '#0D9488',
  },
  {
    id: 'orbital-tether',
    route: '/orbital-tether',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/orbital_tether_card_1798403437802.jpg',
    icon: 'anchor',
    fallbackBg: 'from-[#091b3b] via-[#132a5c] to-[#f59e0b]',
    titleAr: 'صيّاد الخطاف المداري',
    titleEn: 'Orbital Tether Hunter',
    subtitleAr: 'فيزياء البندول والقذف الفضائي',
    subtitleEn: '360° Lunar Tether Physics',
    descAr: 'حلّق بسفينة الإنقاذ القمرية، اصطد الصناديق والأقمار المتصلة بحبل مغناطيسي يتأرجح، واقذفها لتحطيم الكويكبات أو التسديد من بعيد!',
    descEn: 'Pilot a lunar rescue craft, tow cargo with real pendulum rope physics, manage tension, and slingshot debris to smash asteroids!',
    tagAr: 'لعبة حركية جديدة',
    tagEn: 'New Physics Action',
    metaAr: '360° · قذف مقلاعي · سلاسل إمداد',
    metaEn: '360° · Slingshot Fling · Combo Chain',
    ctaAr: 'أطلق الخطاف',
    ctaEn: 'Launch Rescue',
    accentColor: '#0EA5E9',
  },
  {
    id: 'oasis-guardians',
    route: '/oasis-guardians',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/oasis_guardians_card_1798395813626.jpg',
    icon: 'shield',
    fallbackBg: 'from-[#004043] via-[#1b6b46] to-[#d2a444]',
    titleAr: 'حراس الواحة',
    titleEn: 'Oasis Guardians',
    subtitleAr: 'الحملة العسكرية التكتيكية 6×6',
    subtitleEn: 'Tactical Military Campaign',
    descAr: 'قد جيشك عبر 3 جبهات (بغداد، سمرقند، الصحراء) وحرّر الحصون الثلاثة وابنِ الثكنات والأبراج والمصليات.',
    descEn: 'Command your army across 3 fronts (Baghdad, Samarkand, Sahara), free all 3 Fortresses, and handle raids & moral choices.',
    tagAr: 'لعبة استراتيجية وحركية',
    tagEn: 'Strategy & Action',
    metaAr: '3 جبهات · معارك · أحداث وتوازنات',
    metaEn: '3 Fronts · Battles · Encounters',
    ctaAr: 'ابدأ الحملة',
    ctaEn: 'Launch Campaign',
    accentColor: '#004043',
  },
  {
    id: 'dawn-bee',
    route: '/dawn-bee',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/dawn_bee_faceless_1798404858659.jpg',
    icon: 'spa',
    fallbackBg: 'from-[#14331d] via-[#1b6b46] to-[#f59e0b]',
    titleAr: 'نحلة الفجر: تطويق البستان',
    titleEn: 'Dawn Bee: Orchard Loop',
    subtitleAr: 'رسم الحلقات وتفتيح الأزهار',
    subtitleEn: 'Loop-Tracing Flight Action',
    descAr: 'حلّق واترك ذيلاً متوهجاً لتطويق البراعم وتفجير سلاسل عباد الشمس والبركان، وتفادَ السحب المطاردة بالاندفاع السريع!',
    descEn: 'Weave glowing flight trails to lasso flower buds into golden bloom, trigger chain reactions, and dash away from storm clouds!',
    tagAr: 'لعبة حركية جديدة',
    tagEn: 'New Action Game',
    metaAr: 'تطويق بالذيل · سلاسل أزهار · اندفاع',
    metaEn: 'Trail Lasso · Bloom Chains · Dash',
    ctaAr: 'حلّق في البستان',
    ctaEn: 'Soar Orchard',
    accentColor: '#1B6B46',
  },
  {
    id: 'sunshield-mirror',
    route: '/sunshield-mirror',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/sunshield_mirror_faceless_1798404858573.jpg',
    icon: 'wb_sunny',
    fallbackBg: 'from-[#0d2230] via-[#0e7490] to-[#fbbf24]',
    titleAr: 'حامل الدرع العاكس',
    titleEn: 'Sunshield Mirror',
    subtitleAr: 'عكس الأشعة وتشتيت الضباب',
    subtitleEn: 'Aerial Optical Reflection Action',
    descAr: 'حرّك الدرع النحاسي في السماء لاصطياد أشعة الشمس وعكسها عبر فوانيس التتابع وإذابة كرات الضباب بشعاع التركيز!',
    descEn: 'Pilot a floating copper mirror to catch sun shafts, bounce beams through relay lanterns, and melt fog orbs with your Focus Beam!',
    tagAr: 'لعبة حركية جديدة',
    tagEn: 'New Optical Action',
    metaAr: 'انكسار ضوئي · فوانيس تتابع · ليزر تركيز',
    metaEn: 'Ray Bounce · Relay Lanterns · Focus Beam',
    ctaAr: 'اعكس النور',
    ctaEn: 'Reflect Light',
    accentColor: '#D97706',
  },
  {
    id: 'noor-light',
    route: '/noor-light',
    category: 'games',
    img: '/src/assets/images/noor_light_card_1798395059994.jpg',
    icon: 'wb_sunny',
    fallbackBg: 'from-[#0d2230] via-[#12454c] to-[#d2a444]',
    titleAr: 'نور الضياء',
    titleEn: 'Noor Light',
    subtitleAr: 'ألغاز المرايا والانعكاس',
    subtitleEn: 'Optical Mirror Puzzles',
    descAr: '30 قاعة أندلسية بتتبع أشعة حقيقي، 2 إلى 6 مرايا، عوائق حجرية، تحدي يومي، ووضع تأمل حر.',
    descEn: '30 real ray-traced chambers with 2–6 mirrors, stone blockers, daily star puzzle, and free sandbox.',
    tagAr: 'ألغاز ضوئية',
    tagEn: 'Puzzle',
    metaAr: '30 قاعة · تحدي يومي · تأمل حر',
    metaEn: '30 Chambers · Daily · Sandbox',
    ctaAr: 'حل الألغاز',
    ctaEn: 'Solve Puzzles',
    accentColor: '#004043',
  },
  {
    id: 'noor-words',
    route: '/noor-words',
    category: 'games',
    inStudio: true,
    img: '/src/assets/images/noor_words_card_1798395060424.jpg',
    icon: 'grid_view',
    fallbackBg: 'from-[#1a2640] via-[#2a395a] to-[#b5872f]',
    titleAr: 'كلمات النور',
    titleEn: 'Noor Words',
    subtitleAr: 'بحث الكلمات والميداليات',
    subtitleEn: 'Arabic Word Search',
    descAr: '40 مرحلة عبر 8 حزم (ألواح 8×8 و9×9)، مؤقت، مضاعفة السلسلة، شعاع سحب ذهبي، و16 ميدالية.',
    descEn: '40 stages across 8 themed packs (8×8 & 9×9), timer, combo streaks, glowing beam trace, and 16 medallions.',
    tagAr: 'ألغاز لغوية',
    tagEn: 'Word Game',
    metaAr: '40 مرحلة · 8 حزم · 16 ميدالية',
    metaEn: '40 Levels · 8 Packs · 16 Medallions',
    ctaAr: 'ابحث عن الكلمات',
    ctaEn: 'Play Words',
    accentColor: '#2A395A',
  },
  {
    id: 'qalam-studio',
    route: '/qalam-studio',
    category: 'studio',
    img: '/src/assets/images/qalam_studio_card_1798217579453.jpg',
    icon: 'palette',
    fallbackBg: 'from-[#003739] via-[#0f595c] to-[#d2a444]',
    titleAr: 'استوديو قلم',
    titleEn: 'Qalam Studio',
    subtitleAr: 'تصميم اللوحات الخطّية',
    subtitleEn: 'Calligraphy Poster Designer',
    descAr: 'صمّم لوحات عربية بـ 16 شكلاً هندسياً، و8 إطارات، و5 نقوش خلفية، وتحكم كامل بالطبقات وتصدير PNG.',
    descEn: 'Compose posters with 16 vector shapes, 8 frame silhouettes, 5 patterns, full layer controls, and PNG export.',
    tagAr: 'استوديو تصميم',
    tagEn: 'Design Studio',
    metaAr: '16 شكلاً · 8 إطارات · 12 قالباً',
    metaEn: '16 Shapes · 8 Frames · 12 Templates',
    ctaAr: 'افتح الاستوديو',
    ctaEn: 'Open Studio',
    accentColor: '#0F595C',
  },
  {
    id: 'qalam-learn',
    route: '/qalam-learn',
    category: 'studio',
    img: '/src/assets/images/qalam_learn_card_1798395060678.jpg',
    icon: 'draw',
    fallbackBg: 'from-[#4d350f] via-[#7b5900] to-[#d2a444]',
    titleAr: 'تعلّم وتتبّع قلم',
    titleEn: 'Qalam Learn & Trace',
    subtitleAr: 'شرح وميزان النقطة + مختبر القصبة',
    subtitleEn: 'Nuqta Guide & Nib Tracing Lab',
    descAr: 'تجربة واحدة متكاملة تجمع شرح جميع الحروف العربية (28 حرفاً) مع مختبر التتبع بالقصبة المشطوفة 45° وحفظ تمارينك.',
    descEn: 'One unified calligraphy studio combining all 28 Arabic letter lessons with the 45° reed-nib tracing lab and saved history.',
    tagAr: 'تعلّم وتطبيق',
    tagEn: 'Learn & Trace',
    metaAr: '28 حرفاً · شرح + تتبع + سجل',
    metaEn: '28 Letters · Guide + Trace Lab',
    ctaAr: 'ابدأ التعلّم والتتبع',
    ctaEn: 'Open Lab',
    accentColor: '#7B5900',
  },
  {
    id: 'rahmani',
    route: '/rahmani',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/rahmani_card_1798217579636.jpg',
    icon: 'sailing',
    fallbackBg: 'from-[#0d3345] via-[#004043] to-[#b5872f]',
    titleAr: 'رحّماني',
    titleEn: 'Rahmani',
    subtitleAr: 'ملاحة البحر الأحمر والمحيط',
    subtitleEn: 'Red Sea & Monsoon Voyages',
    descAr: 'قد مركبك الشراعي عبر 16 رحلة بحرية مطوّرة و32 ميناءً، وبعد المرحلة الأخيرة يتحوّل المحيط إلى عالم مفتوح متصل!',
    descEn: 'Captain your illustrated dhow across 16 voyages and 32 ports—beating Voyage 16 unlocks the seamless Open World Ocean!',
    tagAr: '16 رحلة + عالم مفتوح',
    tagEn: 'Strategy + Open World',
    metaAr: '16 رحلة · عالم مفتوح · 6 ترقيات',
    metaEn: '16 Voyages · Open World · 6 Upgrades',
    ctaAr: 'أبحر الآن',
    ctaEn: 'Set Sail',
    accentColor: '#004043',
  },
  {
    id: 'al-mizan',
    route: '/al-mizan',
    category: 'games',
    inStudio: true,
    img: '/src/assets/images/al_mizan_card_v2_1798395073499.jpg',
    icon: 'history_edu',
    fallbackBg: 'from-[#0f3827] via-[#1b6b46] to-[#d2a444]',
    titleAr: 'الميزان',
    titleEn: 'Al-Mizan',
    subtitleAr: 'خط الزمن والعلوم الإسلامية',
    subtitleEn: 'Golden Age Timeline',
    descAr: 'رتّب 80 إنجازاً تاريخياً عبر 16 فصلاً وتصفح موسوعة من 30 عالماً ومبتكراً من بغداد إلى غرناطة.',
    descEn: 'Order 80 milestones across 16 chapters and explore an encyclopedia of 30 Golden Age scholars.',
    tagAr: 'مغامرة معرفية',
    tagEn: 'Timeline',
    metaAr: '16 فصلاً · 80 محطة · 30 عالماً',
    metaEn: '16 Chapters · 80 Events · 30 Scholars',
    ctaAr: 'استكشف الزمن',
    ctaEn: 'Play Timeline',
    accentColor: '#1B6B46',
  },
  {
    id: 'mosaic-tiles',
    route: '/mosaic-tiles',
    category: 'games',
    img: '/src/assets/images/mosaic_tiles_card_1798217475797.jpg',
    icon: 'grid_view',
    fallbackBg: 'from-[#07262d] via-[#0e4e57] to-[#d97706]',
    titleAr: 'فسيفساء الزليج',
    titleEn: 'Zellige Mosaic',
    subtitleAr: 'لغز القنوات والبلاط الهندسي',
    subtitleEn: 'Ceramic Tile Flow Puzzle',
    descAr: 'أدر بلاطات الزليج لتوصيل نور النافورة عبر 24 مرحلة (4×4، 5×5، 6×6) بـ 4 طرز معمارية.',
    descEn: 'Rotate ceramic tiles to illuminate the entire courtyard across 24 solvable levels (4×4 to 6×6).',
    tagAr: 'لعبة جديدة',
    tagEn: 'New Game',
    metaAr: '24 مرحلة · 4 طرز · 4×4–6×6',
    metaEn: '24 Levels · 4 Themes · 4×4–6×6',
    ctaAr: 'رتّب الفسيفساء',
    ctaEn: 'Play Mosaic',
    accentColor: '#0E4E57',
  },
  {
    id: 'astrolabe-quiz',
    route: '/astrolabe-quiz',
    category: 'games',
    inStudio: true,
    img: '/src/assets/images/star_quiz_card_1798217475903.jpg',
    icon: 'explore',
    fallbackBg: 'from-[#071127] via-[#132a5c] to-[#f59e0b]',
    titleAr: 'تحدي النجوم',
    titleEn: 'Star Quiz',
    subtitleAr: 'مسابقة المعرفة والنجوم',
    subtitleEn: 'Golden Age Trivia Challenge',
    descAr: '12 مرحلة و60 سؤالاً في الفلك والبصريات والخط العربي والملاحة مع مؤقت ومساعدات ذكية ومضاعفة نقاط.',
    descEn: '12 stages and 60 bilingual questions in astronomy, optics, calligraphy, and navigation with 3 lifelines.',
    tagAr: 'لعبة جديدة',
    tagEn: 'New Game',
    metaAr: '12 مرحلة · 60 سؤالاً · 3 مساعدات',
    metaEn: '12 Stages · 60 Questions',
    ctaAr: 'ابدأ التحدي',
    ctaEn: 'Start Quiz',
    accentColor: '#132A5C',
  },
  {
    id: 'oasis-memory',
    route: '/oasis-memory',
    category: 'games',
    inStudio: true,
    img: '',
    icon: 'spa',
    fallbackBg: 'from-[#0b2f24] via-[#166549] to-[#fcca66]',
    titleAr: 'ذاكرة الواحة',
    titleEn: 'Oasis Memory',
    subtitleAr: 'بطاقات المطابقة ثلاثية الأبعاد',
    subtitleEn: '3D Card Memory Match',
    descAr: 'اختبر ذاكرتك عبر 15 مرحلة و4 مجموعات (الحروف العربية، قبة السماء، كنوز العلماء، زخارف الواحة).',
    descEn: 'Sharpen your memory across 15 escalating levels and 4 themed decks with crisp 3D card flips.',
    tagAr: 'لعبة جديدة',
    tagEn: 'New Game',
    metaAr: '15 مرحلة · 4 مجموعات · قلب 3D',
    metaEn: '15 Levels · 4 Themes · 3D Flip',
    ctaAr: 'طابق البطاقات',
    ctaEn: 'Play Memory',
    accentColor: '#166549',
  },
  {
    id: 'caravan-match',
    route: '/caravan-match',
    category: 'games',
    img: '/src/assets/images/caravan_match_card_1798217475073.jpg',
    icon: 'auto_awesome',
    fallbackBg: 'from-[#1f1635] via-[#6d2875] to-[#f59e0b]',
    titleAr: 'دروب القافلة',
    titleEn: 'Caravan Match',
    subtitleAr: 'مطابقة الجواهر والكنوز',
    subtitleEn: 'Treasure Match-3 Adventure',
    descAr: 'اجمع كنوز القافلة عبر 20 مرحلة بجواهر ثلاثية الأبعاد ومطرقة النور وشعاع الصف والتلميح الذكي!',
    descEn: 'Collect caravan treasures across 20 stages with jewel-cut gems, Light Hammer, Row Blast, smart hints, and starburst storms!',
    tagAr: 'أدوات مطوّرة',
    tagEn: 'Upgraded',
    metaAr: '20 مرحلة · مطرقة وشعاع · 8×8',
    metaEn: '20 Levels · Boosters · 8×8',
    ctaAr: 'اجمع الكنوز',
    ctaEn: 'Play Match-3',
    accentColor: '#6D2875',
  },
  {
    id: 'scroll-guardian',
    route: '/scroll-guardian',
    category: 'games',
    isAction: true,
    img: '/src/assets/images/village_guardian_cover_1798399802966.jpg',
    icon: 'flare',
    fallbackBg: 'from-[#004043] via-[#0f595c] to-[#d2a444]',
    titleAr: 'حارس القرية',
    titleEn: 'Village Guardian',
    subtitleAr: 'حماية القرية 360°',
    subtitleEn: '360° Village Defense',
    descAr: 'وجّه شعاع الأسطرلاب وصد موجات المهاجمين عن القرية، واجمع جواهر الشعاع الثلاثي والسرعة والطاقة.',
    descEn: 'Aim your astrolabe beam 360° to defend the village from waves of attackers and collect triple-beam and haste relics.',
    tagAr: 'لعبة حركية جديدة',
    tagEn: 'New Action Game',
    metaAr: '360° · 4 قدرات · جواهر تقوية',
    metaEn: '360° · 4 Abilities · Power Relics',
    ctaAr: 'احمِ القرية',
    ctaEn: 'Defend Village',
    accentColor: '#004043',
  },
];

const OasisMemoryArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 400 250"
    preserveAspectRatio="xMidYMid slice"
    className={`w-full h-full block ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="omSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#05211c" />
        <stop offset="55%" stopColor="#0b4638" />
        <stop offset="100%" stopColor="#126149" />
      </linearGradient>
      <radialGradient id="omGlow" cx="50%" cy="48%" r="48%">
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
        <stop offset="50%" stopColor="#34d399" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="omWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0e7490" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#042f2e" />
      </linearGradient>
      <linearGradient id="omCardBack" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0f513e" />
        <stop offset="50%" stopColor="#0b3a2e" />
        <stop offset="100%" stopColor="#06221b" />
      </linearGradient>
      <linearGradient id="omCardFace" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="55%" stopColor="#fef3c7" />
        <stop offset="100%" stopColor="#fde68a" />
      </linearGradient>
      <linearGradient id="omGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="omSand" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d99a3e" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#5b3413" />
      </linearGradient>
      <filter id="omShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#02130f" floodOpacity="0.6" />
      </filter>
    </defs>

    {/* Twilight oasis sky & ambient glow */}
    <rect width="400" height="250" fill="url(#omSky)" />
    <ellipse cx="200" cy="118" rx="185" ry="110" fill="url(#omGlow)" />

    {/* Crescent moon & subtle stars */}
    <g fill="#fef08a" opacity="0.9">
      <circle cx="48" cy="36" r="1.5" />
      <circle cx="96" cy="24" r="1.2" />
      <circle cx="312" cy="32" r="1.6" />
      <circle cx="358" cy="48" r="1.2" />
      <circle cx="248" cy="22" r="1.4" />
      <circle cx="142" cy="44" r="1" />
      <circle cx="282" cy="58" r="1.1" />
    </g>
    <path
      d="M342 26 A16 16 0 1 0 356 48 A12.5 12.5 0 1 1 342 26 Z"
      fill="url(#omGold)"
      opacity="0.92"
    />

    {/* Distant sand dunes & reflecting pool */}
    <path d="M0 176 Q105 148 200 172 T400 162 L400 250 L0 250 Z" fill="url(#omSand)" opacity="0.48" />
    <path d="M0 198 Q120 186 205 196 T400 190 L400 250 L0 250 Z" fill="url(#omWater)" />
    <ellipse cx="200" cy="214" rx="130" ry="14" fill="#fde68a" opacity="0.16" />
    <ellipse cx="200" cy="226" rx="76" ry="7" fill="#5eead4" opacity="0.18" />

    {/* Stylized palm silhouettes framing sides (flora only) */}
    <g fill="#062921" opacity="0.88">
      <path d="M18 200 Q24 140 34 86 L40 87 Q34 142 30 202 Z" />
      <path d="M36 88 Q8 78 -8 104 Q16 92 36 94 Z" />
      <path d="M36 86 Q20 52 -4 58 Q18 68 34 88 Z" />
      <path d="M38 86 Q56 54 84 62 Q58 68 40 90 Z" />
      <path d="M38 90 Q70 84 90 108 Q64 96 38 95 Z" />

      <path d="M382 204 Q376 144 366 90 L360 91 Q366 146 370 206 Z" />
      <path d="M364 92 Q392 82 408 108 Q384 96 364 98 Z" />
      <path d="M364 90 Q380 56 404 62 Q382 72 366 92 Z" />
      <path d="M362 90 Q344 58 316 66 Q342 72 360 94 Z" />
      <path d="M362 94 Q330 88 310 112 Q336 100 362 99 Z" />
    </g>

    {/* Ornamental back-left face-down card */}
    <g transform="translate(88 128) rotate(-20)" filter="url(#omShadow)">
      <rect x="-34" y="-48" width="68" height="96" rx="9" fill="url(#omCardBack)" stroke="url(#omGold)" strokeWidth="2.4" />
      <rect x="-27" y="-41" width="54" height="82" rx="6" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
      <path d="M0 -24 L8 -8 L24 0 L8 8 L0 24 L-8 8 L-24 0 L-8 -8 Z" fill="none" stroke="url(#omGold)" strokeWidth="1.6" />
      <circle cx="0" cy="0" r="6" fill="#2dd4bf" opacity="0.75" />
    </g>

    {/* Ornamental back-right face-down card */}
    <g transform="translate(312 128) rotate(20)" filter="url(#omShadow)">
      <rect x="-34" y="-48" width="68" height="96" rx="9" fill="url(#omCardBack)" stroke="url(#omGold)" strokeWidth="2.4" />
      <rect x="-27" y="-41" width="54" height="82" rx="6" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
      <path d="M0 -24 L8 -8 L24 0 L8 8 L0 24 L-8 8 L-24 0 L-8 -8 Z" fill="none" stroke="url(#omGold)" strokeWidth="1.6" />
      <circle cx="0" cy="0" r="6" fill="#f59e0b" opacity="0.75" />
    </g>

    {/* Glowing golden matching arc connecting the two flipped hero cards */}
    <path
      d="M150 62 Q200 24 250 62"
      fill="none"
      stroke="#fef08a"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeDasharray="6 4"
      opacity="0.95"
    />
    <circle cx="200" cy="43" r="10" fill="#fde68a" opacity="0.35" />
    <path d="M200 30 L203 40 L213 43 L203 46 L200 56 L197 46 L187 43 L197 40 Z" fill="#fffbeb" />

    {/* Center-left flipped glowing matching card (Golden Lantern) */}
    <g transform="translate(152 122) rotate(-8)" filter="url(#omShadow)">
      <rect x="-42" y="-58" width="84" height="116" rx="11" fill="url(#omCardFace)" stroke="url(#omGold)" strokeWidth="3.2" />
      <rect x="-34" y="-50" width="68" height="100" rx="7" fill="none" stroke="#d97706" strokeWidth="1.2" opacity="0.55" />
      <circle cx="0" cy="-2" r="24" fill="#fde68a" opacity="0.6" />
      {/* Detailed brass lantern icon */}
      <circle cx="0" cy="-24" r="4" fill="none" stroke="#92400e" strokeWidth="2.2" />
      <path d="M-12 -14 Q0 -25 12 -14 Z" fill="#b45309" />
      <rect x="-11" y="-14" width="22" height="28" rx="6" fill="#0f766e" stroke="#92400e" strokeWidth="2.2" />
      <rect x="-7" y="-9" width="14" height="18" rx="4" fill="#fef08a" />
      <circle cx="0" cy="0" r="4.5" fill="#f59e0b" />
      <path d="M-13 14 L13 14 L9 22 L-9 22 Z" fill="#b45309" />
      <rect x="-18" y="31" width="36" height="5" rx="2.5" fill="#0f766e" opacity="0.85" />
    </g>

    {/* Center-right flipped glowing matching card (Mirrored Match!) */}
    <g transform="translate(248 122) rotate(8)" filter="url(#omShadow)">
      <rect x="-42" y="-58" width="84" height="116" rx="11" fill="url(#omCardFace)" stroke="url(#omGold)" strokeWidth="3.2" />
      <rect x="-34" y="-50" width="68" height="100" rx="7" fill="none" stroke="#d97706" strokeWidth="1.2" opacity="0.55" />
      <circle cx="0" cy="-2" r="24" fill="#fde68a" opacity="0.6" />
      {/* Matching brass lantern icon */}
      <circle cx="0" cy="-24" r="4" fill="none" stroke="#92400e" strokeWidth="2.2" />
      <path d="M-12 -14 Q0 -25 12 -14 Z" fill="#b45309" />
      <rect x="-11" y="-14" width="22" height="28" rx="6" fill="#0f766e" stroke="#92400e" strokeWidth="2.2" />
      <rect x="-7" y="-9" width="14" height="18" rx="4" fill="#fef08a" />
      <circle cx="0" cy="0" r="4.5" fill="#f59e0b" />
      <path d="M-13 14 L13 14 L9 22 L-9 22 Z" fill="#b45309" />
      <rect x="-18" y="31" width="36" height="5" rx="2.5" fill="#0f766e" opacity="0.85" />
    </g>

    {/* Sparkling match burst particles */}
    <g fill="#fffbeb">
      <path d="M112 72 L114 78 L120 80 L114 82 L112 88 L110 82 L104 80 L110 78 Z" />
      <path d="M290 76 L292 81 L297 83 L292 85 L290 90 L288 85 L283 83 L288 81 Z" />
      <path d="M200 170 L203 177 L210 180 L203 183 L200 190 L197 183 L190 180 L197 177 Z" fill="#fde68a" />
      <circle cx="128" cy="186" r="2.2" fill="#5eead4" opacity="0.9" />
      <circle cx="272" cy="188" r="2.2" fill="#fde68a" opacity="0.9" />
      <circle cx="200" cy="96" r="2" opacity="0.95" />
    </g>
  </svg>
);

const MediaImage: React.FC<{
  src: string;
  alt: string;
  icon: string;
  fallbackBg: string;
  className?: string;
  cardId?: string;
}> = ({ src, alt, icon, fallbackBg, className = '', cardId }) => {
  const [failed, setFailed] = useState(false);

  if (cardId === 'oasis-memory') {
    return <OasisMemoryArt className={className} />;
  }

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${fallbackBg} flex flex-col items-center justify-center relative overflow-hidden ${className}`}
      >
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, #fff 1px, transparent 1px), radial-gradient(circle at 75% 75%, #fcca66 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <Icon name={icon} size={44} className="text-white/90 relative z-10" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};

export const PortalHub: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, globalXp } = useApp();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [showBackup, setShowBackup] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const isAr = lang === 'ar';
  const totalCount = HUB_CARDS.length;
  const gamesCount = HUB_CARDS.filter((c) => c.category === 'games').length;
  const actionCount = HUB_CARDS.filter((c) => c.isAction).length;
  const studioCount = HUB_CARDS.filter((c) => c.category === 'studio' || c.inStudio).length;
  const filteredCards =
    filter === 'all'
      ? HUB_CARDS
      : filter === 'action'
        ? HUB_CARDS.filter((c) => c.isAction)
        : filter === 'studio'
          ? HUB_CARDS.filter((c) => c.category === 'studio' || c.inStudio)
          : HUB_CARDS.filter((c) => c.category === filter);

  const heroCard = HUB_CARDS[0];
  const khilafaDoneCount = (() => {
    try {
      const raw = localStorage.getItem('khilafaCompleted');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  })();

  return (
    <div className="min-h-screen bg-light-background text-light-on-background flex flex-col">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <button
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
            className="flex items-center gap-3 cursor-pointer text-start shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-light-primary flex items-center justify-center border border-accent/60 shadow-sm shrink-0 animate-float-soft">
              <Icon name="auto_awesome" size={20} className="text-accent" />
            </div>
            <span className="font-display font-bold text-xl text-light-primary whitespace-nowrap">
              {isAr ? 'نور وقلم' : 'Noor & Qalam'}
            </span>
          </button>

          {/* Center Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            <button
              onClick={() => {
                playSound('click');
                setFilter('all');
                document.getElementById('hub-library')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-light-primary border-b-2 border-accent pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'المكتبة' : 'Library'}
            </button>
            <button
              onClick={() => {
                playSound('click');
                navigate('/khilafa');
              }}
              className="text-light-on-surface-variant hover:text-light-primary transition-colors pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'سجل الخلافة' : 'Khilafa Chronicle'}
            </button>
            <button
              onClick={() => {
                playSound('click');
                navigate('/qalam-studio');
              }}
              className="text-light-on-surface-variant hover:text-light-primary transition-colors pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'استوديو قلم' : 'Qalam Studio'}
            </button>
            <button
              onClick={() => {
                playSound('click');
                navigate('/al-mizan');
              }}
              className="text-light-on-surface-variant hover:text-light-primary transition-colors pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'الميزان' : 'Al-Mizan'}
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono font-bold text-light-secondary tabular-nums me-1">
              <Icon name="stars" size={15} className="text-accent" />
              {globalXp.toLocaleString()} {isAr ? 'نقطة' : 'XP'}
            </span>
            <button
              onClick={() => {
                toggleSound();
              }}
              title={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute Audio') : isAr ? 'تفعيل الصوت' : 'Enable Audio'}
              className="w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button
              onClick={() => {
                playSound('click');
                toggleLang();
              }}
              className="px-3 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>
            <button
              onClick={() => {
                playSound('click');
                setMobileMenuOpen(true);
              }}
              aria-label={isAr ? 'فتح القائمة الجانبية' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <Icon name="menu" size={19} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Sidebar */}
      <div
        className={`md:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'قائمة التنقل' : 'Navigation menu'}
          className={`absolute top-0 bottom-0 start-0 w-[82%] max-w-xs bg-light-surface border-e border-accent/30 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            mobileMenuOpen
              ? 'translate-x-0'
              : isAr
              ? 'translate-x-full'
              : '-translate-x-full'
          }`}
        >
          {/* Sidebar Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-light-outline-variant/60 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-light-primary flex items-center justify-center border border-accent/60">
                <Icon name="auto_awesome" size={18} className="text-accent" />
              </div>
              <span className="font-display font-bold text-lg text-light-primary">
                {isAr ? 'نور وقلم' : 'Noor & Qalam'}
              </span>
            </div>
            <button
              onClick={() => {
                playSound('click');
                setMobileMenuOpen(false);
              }}
              aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}
              className="w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary flex items-center justify-center cursor-pointer"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          {/* XP Summary */}
          <div className="px-4 py-3 bg-light-primary/5 border-b border-light-outline-variant/50 flex items-center justify-between text-xs">
            <span className="font-semibold text-light-on-surface-variant">
              {isAr ? 'إجمالي النقاط' : 'Total Progress'}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-light-secondary tabular-nums">
              <Icon name="stars" size={14} className="text-accent" />
              {globalXp.toLocaleString()} {isAr ? 'نقطة' : 'XP'}
            </span>
          </div>

          {/* Sidebar Nav Links */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            <div>
              <button
                onClick={() => {
                  playSound('click');
                  setFilter('all');
                  setMobileMenuOpen(false);
                  document.getElementById('hub-library')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl bg-light-primary text-white font-bold text-sm cursor-pointer active:scale-[0.98]"
              >
                <Icon name="grid_view" size={18} className="text-accent" />
                {isAr ? 'المكتبة الرئيسية' : 'Library Home'}
              </button>
            </div>

            <div className="space-y-1">
              <div className="px-3 text-[11px] font-bold text-light-outline uppercase tracking-wide mb-1.5">
                {isAr ? 'الألعاب التفاعلية' : 'Games'}
              </div>
              {HUB_CARDS.filter((c) => c.category === 'games').map((card) => (
                <button
                  key={card.id}
                  onClick={() => {
                    playSound('click');
                    setMobileMenuOpen(false);
                    navigate(card.route);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-start text-sm font-semibold text-light-on-surface hover:bg-light-surface-container active:scale-[0.98] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon name={card.icon} size={18} className="text-light-primary shrink-0" />
                    <span className="truncate">{isAr ? card.titleAr : card.titleEn}</span>
                  </span>
                  <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={15} className="text-light-outline shrink-0" />
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <div className="px-3 text-[11px] font-bold text-light-outline uppercase tracking-wide mb-1.5">
                {isAr ? 'التعلّم والخط العربي' : 'Learning & Studio'}
              </div>
              {HUB_CARDS.filter((c) => c.category === 'studio' || c.inStudio).map((card) => (
                <button
                  key={card.id}
                  onClick={() => {
                    playSound('click');
                    setMobileMenuOpen(false);
                    navigate(card.route);
                  }}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-start text-sm font-semibold text-light-on-surface hover:bg-light-surface-container active:scale-[0.98] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon name={card.icon} size={18} className="text-light-secondary shrink-0" />
                    <span className="truncate">{isAr ? card.titleAr : card.titleEn}</span>
                  </span>
                  <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={15} className="text-light-outline shrink-0" />
                </button>
              ))}
            </div>
          </nav>

          {/* Sidebar Footer Actions */}
          <div className="p-3.5 border-t border-light-outline-variant/60 space-y-2 shrink-0 bg-light-surface-container-low">
            <button
              onClick={() => {
                playSound('click');
                setMobileMenuOpen(false);
                setShowBackup(true);
              }}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-light-outline-variant bg-white hover:border-accent text-light-primary font-bold text-xs cursor-pointer"
            >
              <Icon name="settings" size={15} />
              {isAr ? 'إدارة البيانات والنسخ الاحتياطي' : 'Data & Backup'}
            </button>
          </div>
        </aside>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Hero Spotlight — Khilafa & Golden Age Chronicle */}
        <section className="relative rounded-2xl overflow-hidden border border-[#C99A3B]/50 shadow-lg bg-[#0E3F2D] text-white animate-fade-up">
          <div className="grid lg:grid-cols-12 items-stretch min-h-[340px]">
            {/* Text Side */}
            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between relative z-10 bg-gradient-to-b from-[#0E3F2D] via-[#0E3F2D] to-[#082419]">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#E8C87A] flex items-center gap-2">
                  <Icon name="menu_book" size={16} />
                  <span>{isAr ? 'سلسلة القصص المصوّرة الموثّقة · التعلّم والاستوديو' : 'Verified Illustrated Chronicle · Learning & Studio'}</span>
                </p>

                <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
                  {isAr ? 'سجل الخلافة والعصور الذهبية' : 'Khilafa & Golden Age Chronicle'}
                </h1>

                <p className="text-stone-200 text-sm sm:text-base leading-relaxed max-w-xl">
                  {isAr
                    ? 'اكتشف سيرة الخلفاء والصحابة وحواضر العلم، وقصص «الأدلة المادية على وجود الله» والآيات القرآنية التي وافقها العلم للشيخ الشعراوي، عبر 6 فروع و20 فصلاً و122 لوحة تفاعلية.'
                    : 'Explore the Rightly Guided Caliphs, Companions, Golden Age centers, and Sheikh al-Shaarawi’s “Material Proofs of Allah” across 6 branches, 20 chapters, and 122 interactive panels.'}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <button
                  onClick={() => {
                    playSound('click');
                    navigate('/khilafa');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C99A3B] hover:bg-[#b88b2f] text-[#1f1604] font-bold text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Icon name="menu_book" size={18} />
                  {isAr ? 'افتح سجل الخلافة' : 'Open Khilafa Chronicle'}
                </button>

                <div className="flex items-center gap-2.5 text-white">
                  <Icon name="auto_stories" size={20} className="text-[#E8C87A]" />
                  <div className="leading-tight">
                    <div className="text-[11px] text-stone-300">
                      {isAr ? 'التقدّم في الفصول' : 'Chapters Progress'}
                    </div>
                    <div dir="ltr" className="font-mono font-bold text-base tabular-nums">
                      {khilafaDoneCount} / 20
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Side */}
            <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full overflow-hidden">
              <MediaImage
                src="/src/assets/images/khilafa_mushaf_golden_1798394262383.jpg"
                alt={isAr ? heroCard.titleAr : heroCard.titleEn}
                icon={heroCard.icon}
                fallbackBg={heroCard.fallbackBg}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-4 start-4 end-4 flex items-center justify-between gap-2 text-white text-xs font-semibold">
                <span>{isAr ? '6 فروع · 122 لوحة تفاعلية · مختبر الأدلة العلمية' : '6 Branches · 122 Interactive Panels · Science Lab'}</span>
                <span dir="ltr" className="font-mono text-[#E8C87A] tabular-nums">{totalCount} / {totalCount}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Library Header & Filters */}
        <section id="hub-library" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-light-outline-variant/60 pb-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-light-primary">
                {isAr ? 'المكتبة التفاعلية' : 'Interactive Library'}
              </h2>
              <p className="text-sm text-light-on-surface-variant mt-1">
                {isAr
                  ? 'جميع الألعاب واستوديوهات الخط جاهزة للعب والتجربة فوراً مع حفظ محلي آمن.'
                  : 'All games and calligraphy studios are ready with rich bundled content and local saving.'}
              </p>
            </div>

            {/* Segmented Filter Controls */}
            <div className="flex flex-wrap items-center gap-1.5 bg-light-surface-container p-1 rounded-xl">
              {(
                [
                  { id: 'all', ar: `الكل (${totalCount})`, en: `All (${totalCount})` },
                  { id: 'games', ar: `الألعاب (${gamesCount})`, en: `Games (${gamesCount})` },
                  { id: 'action', ar: `ألعاب حركية (${actionCount})`, en: `Action Games (${actionCount})` },
                  { id: 'studio', ar: `التعلّم والاستوديو (${studioCount})`, en: `Learning & Studio (${studioCount})` },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      playSound('click');
                      setFilter(tab.id);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-white shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-primary'
                    }`}
                  >
                    {isAr ? tab.ar : tab.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8-Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {filteredCards.map((card, idx) => (
              <article
                key={card.id}
                style={{ animationDelay: `${idx * 45}ms` }}
                onClick={() => {
                  playSound('click');
                  navigate(card.route);
                }}
                className="group animate-fade-up bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant/80 hover:border-accent shadow-sm hover:shadow-md transition-all active:scale-[0.98] overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Thumbnail */}
                <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container">
                  <MediaImage
                    src={card.img}
                    alt={isAr ? card.titleAr : card.titleEn}
                    icon={card.icon}
                    fallbackBg={card.fallbackBg}
                    cardId={card.id}
                    className="group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col flex-1">
                  <div className="text-[11px] font-semibold text-light-secondary">
                    {isAr ? card.tagAr : card.tagEn} · {isAr ? card.subtitleAr : card.subtitleEn}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <h3 className="font-display font-bold text-xl text-light-on-surface group-hover:text-light-primary transition-colors">
                      {isAr ? card.titleAr : card.titleEn}
                    </h3>
                    <Icon name={card.icon} size={18} className="text-light-primary/70" />
                  </div>

                  <p className="text-xs text-light-on-surface-variant leading-relaxed mt-2.5 flex-1">
                    {isAr ? card.descAr : card.descEn}
                  </p>

                  <div className="mt-4 pt-3 border-t border-light-outline-variant/50 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-light-outline truncate">
                      {isAr ? card.metaAr : card.metaEn}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-light-primary group-hover:text-light-secondary transition-colors shrink-0 whitespace-nowrap">
                      {isAr ? card.ctaAr : card.ctaEn}
                      <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={14} />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant/60 bg-light-surface-container-low py-6 mt-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-light-on-surface-variant">
          <div className="flex items-center gap-2 font-display text-base text-light-primary font-bold">
            <Icon name="auto_awesome" size={18} className="text-accent" />
            {isAr ? 'نور وقلم' : 'Noor & Qalam'}
          </div>
          <p className="text-center">
            {isAr
              ? 'جميع الإنجازات والأرقام القياسية والتصاميم تُحفظ تلقائياً في متصفحك.'
              : 'All scores, progress, and calligraphy posters are saved locally in your browser.'}
          </p>
          <button
            onClick={() => {
              playSound('click');
              setShowBackup(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-light-outline-variant bg-white hover:border-accent text-light-primary font-bold text-xs cursor-pointer whitespace-nowrap"
          >
            <Icon name="settings" size={14} />
            {isAr ? 'إدارة البيانات والنسخ الاحتياطي' : 'Data & Backup'}
          </button>
        </div>
      </footer>

      {showBackup && <ProgressModal onClose={() => setShowBackup(false)} />}
    </div>
  );
};
