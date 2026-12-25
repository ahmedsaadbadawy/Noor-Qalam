import React, { useState, useEffect } from 'react';
import { useApp, RoutePath } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { ProgressModal } from '../components/ProgressModal';
import { playSound } from '../utils/sound';

type CategoryFilter = 'all' | 'games' | 'studio';

interface HubCard {
  id: string;
  route: RoutePath;
  category: 'games' | 'studio';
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
    id: 'desert-run',
    route: '/desert-run',
    category: 'games',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrDzoAoXV-5b2OiP24qnmid63OJAoh5BKzSDGF-FJXB6Cp2aUIXZFsm8CjhmY13TZZUudP4f9tvNZqbAMNGozTcbSn6Zf0k-KaBRe9ZpQ2IMibxSd1XvG_3TxddpQC4CmKn06Set-f-qLGjZxd-HUVWxtvu6DrXEEXMR_6mq78v5-SGpoX-bBAxmfhGqvmF6dwKpjjE2jC1H78S2GvQZECZxtsnlUbkc1AtBvQoHLZzzFKvwqqVamONdwmE',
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
    id: 'noor-light',
    route: '/noor-light',
    category: 'games',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrCSLWucHAh5Mj_fm9WzA_qlw_vysov9wGFyqyChahMN9kC8pJKUh2KDmI7YJwWbGouwaM9v2Q987oiUdr1C_wiXVxeeh1x14ye6kAqmn30mVGz8r8YQ-ZbxsEo-VZQhQVe6oT0cV9omAb1pN47-W0uTMf9p8XpkYlOdYqjlKjSb2Hy_riaTjl4aIqO8cA-_tpnxVEy9iSEiTZJsgMxicm35Ihkp14W_3VWrQPudbDNEy08vOWTNB2uCu6E',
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
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBH9p-QEH4zQ-kl2Che_FGyzeYWVYdYrXRo4gQOQgdLzgoXxY6oRqH5EiRAFjDnbhpCdAiB2iQpfCipQMBJWQ6Quv1j0KWO7GjNuKa1R6GYi4S8iYs0cBL_38IVw96z5wmymrVSCtusEKiTtmXhruljRaoRSh_QeeM1-Q8YkwxqDeQowjKm-PHNjgVau_dJAR4siV0gQkpe03GJyApuKZjGgA9YKm23dWQtdq8goEoU3c_Zhku5HDDiJO4',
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
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrAnNRyuYeLA6KhqC28v8IbMnpCqk2Zs77Jie2piOsoKBEhLE4XDCIBAv8PCHkeOPafjhQ7R68qhsqPoicsDLZa3SB1opcvNmNzLHWwJK9TnXgarAF8ep-AK_1TYm25qNJ0B4B5ZjUPYm7V27Yu8e9gsjB294jPRlfQkYSITXAjPTA-9WOp9gaKysLCwFg4EHWceHATR4cyRVBilTwiwgR09OtuDezCWsFVxQbUJQoFVwWpDeJ6DrZ6gZp1QA',
    icon: 'palette',
    fallbackBg: 'from-[#003739] via-[#0f595c] to-[#d2a444]',
    titleAr: 'استوديو قلم',
    titleEn: 'Qalam Studio',
    subtitleAr: 'تصميم اللوحات الخطّية',
    subtitleEn: 'Calligraphy Poster Designer',
    descAr: 'صمّم لوحات عربية بـ 18 عبارة مختارة و12 زخرفة و8 قوالب جاهزة مع تصدير حقيقي بصيغة PNG.',
    descEn: 'Compose framed posters using 18 curated phrases, 12 ornaments, 8 templates, and real PNG export.',
    tagAr: 'استوديو تصميم',
    tagEn: 'Design Studio',
    metaAr: '18 عبارة · 8 قوالب · PNG',
    metaEn: '18 Phrases · 8 Templates',
    ctaAr: 'افتح الاستوديو',
    ctaEn: 'Open Studio',
    accentColor: '#0F595C',
  },
  {
    id: 'qalam-learn',
    route: '/qalam-learn',
    category: 'studio',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBiDkYAbYWU5sQIj6_fHsnsNFqaHinCQz4ZJX5sZNF3r4KyApsu5IyUUshOc9mEJvutykQzpI8zjcqf3tsVzGXi7AbvJvT7yAp7_zh9pdjNexEUeUZhYouIprZo-Uf_IyymiSS0QARkVCpx5gWyKSz-2K0Lt9YwDaCXN-mphrk4gGUN3-jA3h1hs-Pc4vcmv-YTR8hMiH9G1L_q7hMGcg_t54I3936ptbKLgTdkfZG4FZd-pkvSEfyJgC3t',
    icon: 'menu_book',
    fallbackBg: 'from-[#4d350f] via-[#7b5900] to-[#d2a444]',
    titleAr: 'تعلّم قلم',
    titleEn: 'Qalam Learn',
    subtitleAr: 'مبادئ النقطة والحروف',
    subtitleEn: 'Letterform & Nuqta Guide',
    descAr: 'تعلّم ميزان النقطة في خطَّي الثلث والنسخ عبر جميع الحروف العربية (28 حرفاً) مع تشغيل الخطوات والانتقال المباشر للتتبع.',
    descEn: 'Master Thuluth and Naskh nuqta proportions across all 28 Arabic letters with step playback and trace handoff.',
    tagAr: 'مسار تعليمي',
    tagEn: 'Learning',
    metaAr: '28 حرفاً · الثلث والنسخ',
    metaEn: '28 Letters · Stroke Steps',
    ctaAr: 'ابدأ الدرس',
    ctaEn: 'Start Lesson',
    accentColor: '#7B5900',
  },
  {
    id: 'qalam-trace',
    route: '/qalam-trace',
    category: 'studio',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrDRSiR5hfuUA83L-glLb1fodZprM4WS8WOUt8Xd3kpPIu9Vo_rpC3-ISoVJiXGgmQqNrja_unOiLCx4of8iYNKRgdEvBchpk2Jkeu4HD9FK7s9axf-7ULAtoy5A_c8ou04uzUkbGuEeX_gLnrleuHGk3jXzq3Y7v4s667ERMWG6rQEQvyMNTnH7Bcr3qrytBwSTcq9uu7v2RwR0pN3gbW0t-H_e8WHS5zT602Edhj4QALJIOl2sNPmH25xf',
    icon: 'draw',
    fallbackBg: 'from-[#3b2914] via-[#7b5900] to-[#fcca66]',
    titleAr: 'تتبّع قلم',
    titleEn: 'Qalam Trace',
    subtitleAr: 'مختبر القصبة والمحاكاة',
    subtitleEn: 'Chisel-Nib Tracing Lab',
    descAr: 'ارسم بقصبة مشطوفة بزاوية 45° على ورق الرقّ الفاخر مع جميع الحروف العربية (28 حرفاً) وحفظ دائم لسجل تمارينك.',
    descEn: 'Write with a 45° reed nib on parchment across all 28 Arabic letters with persistent saved practice plates.',
    tagAr: 'تطبيق عملي',
    tagEn: 'Practice Lab',
    metaAr: '28 حرفاً · حفظ دائم',
    metaEn: '28 Letters · Saved History',
    ctaAr: 'جرّب القصبة',
    ctaEn: 'Trace Letters',
    accentColor: '#7B5900',
  },
  {
    id: 'rahmani',
    route: '/rahmani',
    category: 'games',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrAny3tIFuPf6AJuv5mwoehHX_Ew_DTZWiVtPGoaBzmIeUX_jjZLTkzEcSVtzNCsuL555aVST9o7INGrTPXTupO0L4zbzK-hlUgISoVTurlPzYMc11iJK4niYUKFsgcjy4XPc7s26LOhO4dZZMsubf7QoP9LW-MprKrKM7jTGPKwXKIvICJU7p9lSGjxpP046jpSqhlmDkHLyy4s1IdEN--8cswJtdjeiOPLKo9fVkqpwczOM3YHCw',
    icon: 'sailing',
    fallbackBg: 'from-[#0d3345] via-[#004043] to-[#b5872f]',
    titleAr: 'رحّماني',
    titleEn: 'Rahmani',
    subtitleAr: 'ملاحة البحر الأحمر والمحيط',
    subtitleEn: 'Red Sea & Monsoon Voyages',
    descAr: 'قد مركبك الشراعي عبر 16 رحلة بحرية و32 ميناءً ساحلياً مع أثر أمواج متحرك و6 ترقيات.',
    descEn: 'Captain your dhow across 16 voyages, 32 coastal ports, animated wake trails, and 6 ship upgrades.',
    tagAr: 'استراتيجية بحرية',
    tagEn: 'Strategy',
    metaAr: '16 رحلة · 32 ميناءً · 6 ترقيات',
    metaEn: '16 Voyages · 32 Ports · 6 Upgrades',
    ctaAr: 'أبحر الآن',
    ctaEn: 'Set Sail',
    accentColor: '#004043',
  },
  {
    id: 'al-mizan',
    route: '/al-mizan',
    category: 'games',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrDBgnDmixoYxfemw0K5yNtxe68fw6mXtgnnhcn_LvfhAzOTSQc6jcuVZRd2PeoiW0_CcqB5BEBZwgHkvpozy4I1-cCM49lIgS1KV11KJGukRSq1EZ73S4ENrP5ujXS5zz0I5pOTFNJ7G-wzNeUB5CTw66YNHRtEpV3vSrB8nBq4v81ZSrM5gLVZlhDUNZEmhdiwIijMke-BEhthGSWpNmoxl11715EuZTW0EPIxQ-mPT-KOT0koxrqk',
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
    img: '',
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
    img: '',
    icon: 'explore',
    fallbackBg: 'from-[#071127] via-[#132a5c] to-[#f59e0b]',
    titleAr: 'تحدي الإسطرلاب',
    titleEn: 'Astrolabe Quiz',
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
    img: '',
    icon: 'auto_awesome',
    fallbackBg: 'from-[#1f1635] via-[#6d2875] to-[#f59e0b]',
    titleAr: 'دروب القافلة',
    titleEn: 'Caravan Match',
    subtitleAr: 'مطابقة الجواهر والكنوز',
    subtitleEn: 'Treasure Match-3 Adventure',
    descAr: 'اجمع كنوز القافلة عبر 20 مرحلة بأهداف متنوعة مع سلاسل انفجار ونجمة القافلة والأشعة الخاصة.',
    descEn: 'Collect caravan treasures across 20 goal levels with cascades, row blasts, and starburst gems.',
    tagAr: 'لعبة جديدة',
    tagEn: 'New Game',
    metaAr: '20 مرحلة · قدرات خاصة · 8×8',
    metaEn: '20 Levels · Power-Ups · 8×8',
    ctaAr: 'اجمع الكنوز',
    ctaEn: 'Play Match-3',
    accentColor: '#6D2875',
  },
];

const MediaImage: React.FC<{
  src: string;
  alt: string;
  icon: string;
  fallbackBg: string;
  className?: string;
}> = ({ src, alt, icon, fallbackBg, className = '' }) => {
  const [failed, setFailed] = useState(false);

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
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, globalXp, desertBest } = useApp();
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
  const filteredCards =
    filter === 'all' ? HUB_CARDS : HUB_CARDS.filter((c) => c.category === filter);

  const heroCard = HUB_CARDS[0];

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
                navigate('/desert-run');
              }}
              className="text-light-on-surface-variant hover:text-light-primary transition-colors pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'عدّاء الصحراء' : 'Desert Run'}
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
              {HUB_CARDS.filter((c) => c.category === 'studio').map((card) => (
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
        {/* Hero Spotlight */}
        <section className="relative rounded-2xl overflow-hidden border border-accent/40 shadow-lg bg-light-primary text-white animate-fade-up">
          <div className="grid lg:grid-cols-12 items-stretch min-h-[340px]">
            {/* Text Side */}
            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between relative z-10 bg-gradient-to-b from-light-primary via-light-primary to-[#002f32]">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-light-secondary-container flex items-center gap-2">
                  <Icon name="workspace_premium" size={16} />
                  <span>{isAr ? 'بوابة الألعاب والتعلّم التفاعلي' : 'Interactive Games & Calligraphy Portal'}</span>
                </p>

                <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
                  {isAr ? 'اختر لعبتك أو رحلة التعلّم' : 'Choose Your Game or Learning Journey'}
                </h1>

                <p className="text-light-on-primary-container text-sm sm:text-base leading-relaxed max-w-xl">
                  {isAr
                    ? 'اثنتا عشرة تجربة عربية تفاعلية تضم 30 قاعة ضوئية، و40 مرحلة كلمات، و16 رحلة بحرية، و16 فصل تاريخي بـ 80 محطة، و4 ألعاب جديدة كلياً بـ 71 مرحلة إضافية!'
                    : 'Twelve interactive experiences featuring 30 optical light chambers, 40 word-search levels, 16 voyages, 16 history chapters (80 milestones), and 4 brand-new games with 71 extra stages!'}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <button
                  onClick={() => {
                    playSound('click');
                    navigate('/desert-run');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent hover:bg-[#c39535] text-[#281b00] font-bold text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Icon name="play_arrow" size={18} />
                  {isAr ? 'العب عدّاء الصحراء' : 'Play Desert Run'}
                </button>

                <div className="flex items-center gap-2.5 text-white">
                  <Icon name="emoji_events" size={20} className="text-accent" />
                  <div className="leading-tight">
                    <div className="text-[11px] text-light-on-primary-container">
                      {isAr ? 'أعلى نتيجة' : 'Best Score'}
                    </div>
                    <div className="font-mono font-bold text-base tabular-nums">
                      {desertBest.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Side */}
            <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full overflow-hidden">
              <MediaImage
                src={heroCard.img}
                alt={isAr ? heroCard.titleAr : heroCard.titleEn}
                icon={heroCard.icon}
                fallbackBg={heroCard.fallbackBg}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-4 start-4 end-4 flex items-center justify-between gap-2 text-white text-xs font-semibold">
                <span>{isAr ? 'عدّاء الصحراء · سرعة قابلة للتخصيص' : 'Desert Run · Custom Speed Control'}</span>
                <span className="font-mono text-accent tabular-nums">12 / 12</span>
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
                  { id: 'all', ar: 'الكل (12)', en: 'All (12)' },
                  { id: 'games', ar: 'الألعاب (9)', en: 'Games (9)' },
                  { id: 'studio', ar: 'التعلّم والاستوديو (3)', en: 'Learning & Studio (3)' },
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
