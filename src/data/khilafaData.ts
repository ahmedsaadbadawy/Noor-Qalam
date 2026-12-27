import type { KhilafaBranchId } from '../utils/khilafaRules';

export type ComicArtKind =
  | 'bayah_hands'
  | 'mushaf_golden'
  | 'scribe_scroll'
  | 'seal_lamp'
  | 'golden_observatory'
  | 'andalus_arch'
  | 'caravan_horizon'
  | 'justice_scales'
  | 'noria_wheel'
  | 'bimaristan_vials'
  | 'red_sea_dhow'
  | 'cedar_chest'
  | 'carved_minbar'
  | 'dome_minaret'
  | 'proof_first_tree'
  | 'proof_fruits_earth'
  | 'proof_cosmos_orbits'
  | 'proof_self_heart'
  | 'proof_earth_cycles'
  | 'proof_golden_printing'
  | 'proof_wood_craft'
  | 'proof_fruit_shells'
  | 'proof_inner_pulse';

export interface KhilafaBranchMeta {
  id: KhilafaBranchId;
  labelAr: string;
  labelEn: string;
  shortAr: string;
  shortEn: string;
  descAr: string;
  descEn: string;
  icon: string;
}

export interface KhilafaBioTab {
  id: string;
  labelAr: string;
  labelEn: string;
  headingAr: string;
  headingEn: string;
  bodyAr: string;
  bodyEn: string;
  pointsAr: string[];
  pointsEn: string[];
  quoteAr?: string;
  quoteEn?: string;
  sourceAr: string;
  sourceEn: string;
}

export interface KhilafaComicPanel {
  id: string;
  artKind: ComicArtKind;
  crop?: string;
  isQuran?: boolean;
  eraLabelAr: string;
  eraLabelEn: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
  detailAr: string;
  detailEn: string;
  sourceAr: string;
  sourceEn: string;
}

export interface KhilafaTimelineEvent {
  yearAr: string;
  yearEn: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  sourceAr: string;
  sourceEn: string;
}

export interface KhilafaQuiz {
  questionAr: string;
  questionEn: string;
  optionsAr: string[];
  optionsEn: string[];
  answerIndex: number;
  explanationAr: string;
  explanationEn: string;
  sourceAr: string;
  sourceEn: string;
}

export interface KhilafaChapter {
  id: string;
  branchId: KhilafaBranchId;
  order: number;
  titleAr: string;
  titleEn: string;
  epithetAr: string;
  epithetEn: string;
  lifespanAr: string;
  lifespanEn: string;
  reignOrEraAr: string;
  reignOrEraEn: string;
  capitalAr: string;
  capitalEn: string;
  summaryAr: string;
  summaryEn: string;
  heroArt: ComicArtKind;
  heroCrop?: string;
  keyStatsAr: { label: string; value: string }[];
  keyStatsEn: { label: string; value: string }[];
  bioTabs: KhilafaBioTab[];
  panels: KhilafaComicPanel[];
  timeline: KhilafaTimelineEvent[];
  quiz: KhilafaQuiz;
}

export interface KhilafaEncyclopediaItem {
  id: string;
  category: 'hadith' | 'scholar' | 'institution' | 'milestone' | 'source';
  titleAr: string;
  titleEn: string;
  eraAr: string;
  eraEn: string;
  summaryAr: string;
  summaryEn: string;
  quoteAr?: string;
  quoteEn?: string;
  sourceAr: string;
  sourceEn: string;
  relatedChapterId?: string;
  artKind: ComicArtKind;
}

export const KHILAFA_BRANCHES: KhilafaBranchMeta[] = [
  {
    id: 'rashidun',
    labelAr: 'الخلفاء الراشدون',
    labelEn: 'Rightly Guided Caliphs',
    shortAr: 'الراشدون',
    shortEn: 'Rashidun',
    descAr: 'مسيرة الخلفاء الأربعة من المولد إلى الوفاة وفق المرويات الصحيحة والمصادر المعتمدة.',
    descEn: 'Birth-to-death journeys of the four Rightly Guided Caliphs grounded in verified sources.',
    icon: 'account_balance',
  },
  {
    id: 'golden_age',
    labelAr: 'العصر الذهبي',
    labelEn: 'Golden Age',
    shortAr: 'العصر الذهبي',
    shortEn: 'Golden Age',
    descAr: 'حواضر العلم والمراصد والطب والعمارة من بغداد إلى قرطبة والقيروان.',
    descEn: 'Centers of translation, astronomy, optics, medicine, and architecture from Baghdad to Cordoba.',
    icon: 'auto_awesome',
  },
  {
    id: 'companions',
    labelAr: 'الصحابة المؤثرون',
    labelEn: 'Influential Companions',
    shortAr: 'الصحابة',
    shortEn: 'Companions',
    descAr: 'أعلام التدوين والقيادة والثبات في صدر الإسلام ممن صحت فضائلهم في الصحيحين.',
    descEn: 'Key companions in Quranic preservation, stewardship, and devotion attested in the Sahihayn.',
    icon: 'shield',
  },
  {
    id: 'milestones',
    labelAr: 'بطولات خالدة',
    labelEn: 'Enduring Achievements',
    shortAr: 'بطولات خالدة',
    shortEn: 'Achievements',
    descAr: 'مؤسسات ومنجزات كبرى حفظت النص القرآني ونظّمت شؤون الدولة والمال والعدل.',
    descEn: 'Foundational milestones preserving the Quran and organizing public stewardship and justice.',
    icon: 'auto_stories',
  },
  {
    id: 'material_proofs',
    labelAr: 'الأدلة المادية على وجود الله',
    labelEn: 'Material Proofs of Allah',
    shortAr: 'أدلة الشعراوي',
    shortEn: 'Proofs',
    descAr: 'قصص مصوّرة مشوّقة من كتاب الإمام الشيخ محمد متولي الشعراوي: من الشجرة الأولى وتنوّع الثمار إلى دقة الكون وآيات الأنفس.',
    descEn: 'Illustrated reflections inspired by Sheikh Muhammad Metwalli al-Shaarawi’s book: from the First Tree and Earth’s fruits to cosmic order and human wonder.',
    icon: 'lightbulb',
  },
  {
    id: 'encyclopedia',
    labelAr: 'الموسوعة المصورة',
    labelEn: 'Illustrated Reference',
    shortAr: 'الموسوعة',
    shortEn: 'Reference',
    descAr: 'فهرس بحثي يضم الأحاديث الصحيحة من البخاري ومسلم والمراجع التاريخية المعتمدة.',
    descEn: 'Searchable archive of Sahih al-Bukhari & Sahih Muslim narrations, scholars, and primary sources.',
    icon: 'menu_book',
  },
];

export const KHILAFA_CHAPTERS: KhilafaChapter[] = [
  // ─────────────────── 1. ABU BAKR AL-SIDDIQ ───────────────────
  {
    id: 'abu-bakr',
    branchId: 'rashidun',
    order: 1,
    titleAr: 'أبو بكر الصدّيق رضي الله عنه',
    titleEn: 'Abu Bakr al-Siddiq (may Allah be pleased with him)',
    epithetAr: 'أول الخلفاء الراشدين · الصدّيق وصاحب الغار',
    epithetEn: 'First Rightly Guided Caliph · Companion of the Cave',
    lifespanAr: '51 ق.هـ – 13 هـ / 573 – 634 م',
    lifespanEn: '51 BH – 13 AH / 573 – 634 CE',
    reignOrEraAr: '11 – 13 هـ (632 – 634 م)',
    reignOrEraEn: '11 – 13 AH (632 – 634 CE)',
    capitalAr: 'المدينة المنورة',
    capitalEn: 'Al-Madinah al-Munawwarah',
    summaryAr:
      'عبد الله بن أبي قحافة عثمان التيمي القرشي، أول من آمن من الرجال، ورفيق الهجرة، وخليفة رسول الله ﷺ الأول الذي ثبّت كيان الأمة ووجّه بجمع القرآن الكريم في صحف موثقة.',
    summaryEn:
      'Abdullah ibn Abi Quhafa al-Taymi al-Qurashi: the first adult man to embrace Islam, companion of the Hijrah, and first Caliph who steadied the community and commissioned the first compilation of the Quran.',
    heroArt: 'bayah_hands',
    heroCrop: 'object-center',
    keyStatsAr: [
      { label: 'مدة الخلافة', value: 'سنتان و3 أشهر' },
      { label: 'المقر', value: 'المدينة المنورة' },
      { label: 'أبرز منجز', value: 'جمع القرآن الأول' },
    ],
    keyStatsEn: [
      { label: 'Caliphate', value: '2 yrs, 3 mos' },
      { label: 'Capital', value: 'Al-Madinah' },
      { label: 'Key Legacy', value: 'First Quran Compilation' },
    ],
    bioTabs: [
      {
        id: 'lineage',
        labelAr: 'النشأة والنسب',
        labelEn: 'Birth & Lineage',
        headingAr: 'نشأة مكية في كنف العفاف والأمانة',
        headingEn: 'A Makkan upbringing known for integrity',
        bodyAr:
          'وُلد بمكة المكرمة بعد عام الفيل بنحو سنتين وستة أشهر، وعُرف في الجاهلية بصدقه وحسن خلقه ودرايته بأنساب العرب وتجارته العفيفة. وكان من أوائل السابقين إلى الإسلام حين بُعث النبي ﷺ.',
        bodyEn:
          'Born in Makkah roughly two years and six months after the Year of the Elephant, he was esteemed before Islam for honesty, trade ethics, and knowledge of Arab genealogy. He answered the call of Islam immediately.',
        pointsAr: [
          'اسمه الكامل: عبد الله بن عثمان بن عامر التيمي القرشي.',
          'أُمّه: سلمى بنت صخر (أم الخير) رضي الله عنها.',
          'أسلم على يديه عدد من كبار الصحابة السابقين إلى الإسلام.',
        ],
        pointsEn: [
          'Full name: Abdullah ibn Uthman ibn Amir al-Taymi al-Qurashi.',
          'Mother: Salma bint Sakhr (Umm al-Khayr), may Allah be pleased with her.',
          'Many early Companions embraced Islam through his invitation.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · الطبقات الكبرى لابن سعد',
        sourceEn: 'Sahih al-Bukhari (Fada’il Ashab al-Nabi) · Tabaqat Ibn Sa’d',
      },
      {
        id: 'leadership',
        labelAr: 'القيادة والشورى',
        labelEn: 'Leadership & Shura',
        headingAr: 'بيعة السقيفة وثبات الساعة الفارقة',
        headingEn: 'Pledge at Saqifah and calm resolve',
        bodyAr:
          'عقب وفاة النبي ﷺ سنة 11 هـ، خطب في الناس خطبته الشهيرة فثبّت القلوب، ثم اجتمع المهاجرون والأنصار في سقيفة بني ساعدة فبايعوه على السمع والطاعة، وأرسى منهج المسؤولية والمشورة.',
        bodyEn:
          'After the passing of the Prophet ﷺ in 11 AH, he steadied the grieving community with his historic address. The Muhajirun and Ansar then pledged allegiance at Saqifah, establishing principled consultation.',
        pointsAr: [
          'أنفذ بعث أسامة بن زيد رضي الله عنهما وفاءً بأمر النبي ﷺ.',
          'واجه حركة الردة وما نجم عن منع الزكاة بحزم وعلم.',
          'بدا منهج المساءلة في خطبته الأولى: «أطيعوني ما أطعت الله ورسوله».',
        ],
        pointsEn: [
          'Dispatched the expedition of Usama ibn Zayd in fulfillment of the Prophet’s ﷺ command.',
          'Addressed the apostasy crisis with clarity, firmness, and adherence to scripture.',
          'Opened his leadership with accountability: “Obey me so long as I obey Allah and His Messenger.”',
        ],
        quoteAr: '«مَنْ كَانَ يَعْبُدُ مُحَمَّدًا صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ فَإِنَّ مُحَمَّدًا قَدْ مَاتَ، وَمَنْ كَانَ يَعْبُدُ اللَّهَ فَإِنَّ اللَّهَ حَيٌّ لَا يَمُوتُ.»',
        quoteEn: '“Whoever worshipped Muhammad ﷺ, then Muhammad has passed away; whoever worships Allah, then Allah is Ever-Living and never dies.”',
        sourceAr: 'صحيح البخاري (كتاب المغازي)',
        sourceEn: 'Sahih al-Bukhari (Kitab al-Maghazi)',
      },
      {
        id: 'humility',
        labelAr: 'التواضع والزهد',
        labelEn: 'Humility & Restraint',
        headingAr: 'تورّع في المال وعطف على الضعفاء',
        headingEn: 'Restraint with public funds and care for the weak',
        bodyAr:
          'اشتهر أبو بكر بإنفاق ماله الخاص في عتق المستضعفين بمكة قبل الهجرة، وبقي في خلافته قليل الكُلفة، يتقاضى من بيت المال كفاية عياله فقط بعد أن منعه الصحابة من الانشغال بالتجارة.',
        bodyEn:
          'Renowned for spending his wealth freeing the oppressed in Makkah, he lived modestly as Caliph, accepting only a basic household stipend once Companions asked him to dedicate full time to public trust.',
        pointsAr: [
          'كان يُسارع إلى أعمال البر: الصيام والصدقة وعيادة المريض واتباع الجنازة.',
          'حرص على صيانة بيت المال وإرجاع ما زاد عن كفايته عند وفاته.',
          'أوصى الجيوش بآداب الحرب: عدم قتل النساء والصبيان والرهبان وعدم إفساد الشجر المثمر.',
        ],
        pointsEn: [
          'Consistently practiced fasting, charity, visiting the sick, and attending funerals.',
          'Returned surplus wealth from his household stipend to the treasury at the end of his life.',
          'Issued ethical rules of conduct protecting non-combatants and orchards.',
        ],
        sourceAr: 'صحيح مسلم (كتاب فضائل الصحابة) · تاريخ الطبري',
        sourceEn: 'Sahih Muslim (Fada’il al-Sahaba) · Tarikh al-Tabari',
      },
      {
        id: 'hadith',
        labelAr: 'المرويات الصحيحة',
        labelEn: 'Verified Hadiths',
        headingAr: 'مناقب ثابتة في الصحيحين',
        headingEn: 'Merits attested in Bukhari & Muslim',
        bodyAr:
          'وردت في صحيح البخاري وصحيح مسلم نصوص صريحة في فضل أبي بكر الصديق وصحبته الخاصة للنبي ﷺ ومكانته في الأمة بعده، مما يجعله قدوة في الصدق والمؤازرة.',
        bodyEn:
          'Sahih al-Bukhari and Sahih Muslim preserve explicit narrations regarding Abu Bakr’s closeness to the Prophet ﷺ, his companionship during the Hijrah, and his unmatched devotion.',
        pointsAr: [
          'حديث الخُلة والصحبة: رواه البخاري ومسلم.',
          'حديث الغار: «ما ظنك باثنين الله ثالثهما» — متفق عليه.',
          'تكليف زيد بن ثابت بجمع القرآن الكريم — صحيح البخاري.',
        ],
        pointsEn: [
          'Hadith of companionship and brotherhood — Sahih al-Bukhari & Muslim.',
          'Narration of the Cave of Thawr: “What do you think of two when Allah is the third?” — Agreed upon.',
          'Commissioning Zayd ibn Thabit to compile the Quran — Sahih al-Bukhari.',
        ],
        quoteAr: '«لَوْ كُنْتُ مُتَّخِذًا مِنْ أُمَّتِي خَلِيلًا لَاتَّخَذْتُ أَبَا بَكْرٍ، وَلَكِنْ أَخِي وَصَاحِبِي.»',
        quoteEn: '“Had I taken a khalil (closest friend) from my Ummah, I would have taken Abu Bakr; rather, he is my brother and companion.”',
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · صحيح مسلم (كتاب فضائل الصحابة)',
        sourceEn: 'Sahih al-Bukhari (Fada’il Ashab al-Nabi) · Sahih Muslim (Fada’il al-Sahaba)',
      },
      {
        id: 'legacy',
        labelAr: 'الوفاة والإرث',
        labelEn: 'Passing & Legacy',
        headingAr: 'وفاة هادئة بعد حفظ وحدة الأمة والقرآن',
        headingEn: 'A peaceful passing after safeguarding scripture',
        bodyAr:
          'توفي رضي الله عنه في جمادى الآخرة سنة 13 هـ وهو ابن ثلاث وستين سنة، ودُفن إلى جوار النبي ﷺ في حجرة عائشة رضي الله عنها، بعد أن استشار كبار الصحابة فعهد بالخلافة إلى عمر بن الخطاب.',
        bodyEn:
          'He passed away in Jumada al-Akhirah 13 AH at the age of sixty-three and was laid to rest beside the Prophet ﷺ. Before his passing, he consulted senior Companions and nominated Umar ibn al-Khattab.',
        pointsAr: [
          'حفظ الصحف القرآنية المجموعة عنده ثم انتقلت إلى عمر فحفصة رضي الله عنها.',
          'ثبّت دعائم الدولة الإسلامية وهيأها لمرحلة التوسع والعدل.',
          'أرسى سابقة الشورى في انتقال المسؤولية العامة بسلاسة.',
        ],
        pointsEn: [
          'Safeguarded the first compiled Quranic sheets, later entrusted to Umar and Hafsah.',
          'Consolidated the nascent state and preserved cohesion across Arabia.',
          'Established a dignified, consultative transition of leadership.',
        ],
        sourceAr: 'صحيح البخاري (كتاب الجنائز وفضائل القرآن) · البداية والنهاية لابن كثير',
        sourceEn: 'Sahih al-Bukhari (Jana’iz & Fada’il al-Quran) · Al-Bidaya wa’l-Nihaya',
      },
    ],
    panels: [
      {
        id: 'ab-1',
        artKind: 'caravan_horizon',
        eraLabelAr: 'مكة · 51 ق.هـ',
        eraLabelEn: 'Makkah · 51 BH',
        titleAr: 'نشأة الصدق والأمانة',
        titleEn: 'Origins of Trustworthiness',
        captionAr: 'قافلة تجارية تعبر مشارف مكة في فجر هادئ.',
        captionEn: 'A merchant caravan approaching Makkah at dawn.',
        detailAr: 'وُلد أبو بكر في مكة واشتهر بين قومه بالتجارة النزيهة وحسن المعشر قبل البعثة النبوية.',
        detailEn: 'Born in Makkah, Abu Bakr was respected across Quraysh for honest trade and upright character prior to revelation.',
        sourceAr: 'الطبقات الكبرى لابن سعد',
        sourceEn: 'Tabaqat Ibn Sa’d',
      },
      {
        id: 'ab-2',
        artKind: 'seal_lamp',
        crop: 'object-center',
        eraLabelAr: 'البعثة والهجرة · 1 هـ',
        eraLabelEn: 'Mission & Hijrah · 1 AH',
        titleAr: 'مصباح الصحبة في الغار',
        titleEn: 'The Lantern of Companionship',
        captionAr: 'سكون الليل في طريق الهجرة إلى المدينة المنورة.',
        captionEn: 'Quiet nightfall along the road of Hijrah to Madinah.',
        detailAr: 'رافق النبي ﷺ في رحلة الهجرة، فأنزل الله السكينة عليهما كما ورد في القرآن وصحيح البخاري ومسلم.',
        detailEn: 'He accompanied the Prophet ﷺ during the Hijrah; Allah sent serenity upon them both as recorded in the Quran and the Sahihayn.',
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · صحيح مسلم (كتاب فضائل الصحابة)',
        sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
      },
      {
        id: 'ab-3',
        artKind: 'bayah_hands',
        crop: 'object-center',
        eraLabelAr: '11 هـ / 632 م',
        eraLabelEn: '11 AH / 632 CE',
        titleAr: 'البيعة وثبات الأمة',
        titleEn: 'The Pledge of Allegiance',
        captionAr: 'تآلف الأيدي في بيعة السقيفة على السمع والطاعة.',
        captionEn: 'Clasped hands renewing unity at Saqifah.',
        detailAr: 'بعد خطبة الثبات يوم وفاة النبي ﷺ، انعقدت البيعة العامة لأبي بكر رضي الله عنه في المسجد النبوي.',
        detailEn: 'Following his calming address after the Prophet’s passing, the public pledge of allegiance united the community in the Prophet’s Mosque.',
        sourceAr: 'صحيح البخاري (كتاب المغازي)',
        sourceEn: 'Sahih al-Bukhari (Kitab al-Maghazi)',
      },
      {
        id: 'ab-4',
        artKind: 'mushaf_golden',
        isQuran: true,
        eraLabelAr: '12 هـ / 633 م',
        eraLabelEn: '12 AH / 633 CE',
        titleAr: 'قرار جمع القرآن الكريم',
        titleEn: 'Commissioning the Quran Compilation',
        captionAr: 'صحف نورانية محفوظة بسطور ذهبية منقوشة.',
        captionEn: 'Illuminated Quranic folios rendered with luminous golden ornamental lines.',
        detailAr: 'عقب استشهاد عدد من حفاظ القرآن في اليمامة، شرح الله صدر أبي بكر لاقتراح عمر بجمع القرآن الكريم.',
        detailEn: 'After many reciters fell at Yamamah, Abu Bakr embraced Umar’s proposal to gather the Quran into verified sheets.',
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari (Kitab Fada’il al-Quran)',
      },
      {
        id: 'ab-5',
        artKind: 'scribe_scroll',
        eraLabelAr: '12 – 13 هـ',
        eraLabelEn: '12 – 13 AH',
        titleAr: 'توثيق الصحف بيد زيد',
        titleEn: 'Verification by Zayd ibn Thabit',
        captionAr: 'قلم القصب يتتبع الرقاع بشهادة وحفظ دقيق.',
        captionEn: 'A reed pen checking manuscripts against memorized recitation and witness.',
        detailAr: 'كلّف أبو بكر زيد بن ثابت رضي الله عنه بتتبع الآيات من الرقاع واللخاف والعسب وصدور الرجال بتحقق صارم.',
        detailEn: 'Abu Bakr tasked Zayd ibn Thabit with verifying every verse from written fragments and living memory under strict corroboration.',
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari (Kitab Fada’il al-Quran)',
      },
      {
        id: 'ab-6',
        artKind: 'cedar_chest',
        eraLabelAr: '13 هـ / 634 م',
        eraLabelEn: '13 AH / 634 CE',
        titleAr: 'إرث الصحف وعهد الشورى',
        titleEn: 'Safeguarded Folios & Transition',
        captionAr: 'صندوق أرز محفوظ يضم الأمانة التاريخية بعد وفاته.',
        captionEn: 'A cedar chest guarding the archival trust upon his passing.',
        detailAr: 'توفي في جمادى الآخرة سنة 13 هـ ودُفن بجانب النبي ﷺ، وبقيت الصحف أمانةً مصونة انتقلت إلى عمر ثم حفصة.',
        detailEn: 'He passed away in 13 AH and was buried beside the Prophet ﷺ; the compiled sheets remained preserved under Umar and then Hafsah.',
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari (Kitab Fada’il al-Quran)',
      },
    ],
    timeline: [
      { yearAr: '51 ق.هـ', yearEn: '51 BH', titleAr: 'المولد في مكة', titleEn: 'Birth in Makkah', descAr: 'وُلد بعد عام الفيل بنحو عامين ونصف.', descEn: 'Born roughly 2.5 years after the Year of the Elephant.', sourceAr: 'الطبقات لابن سعد', sourceEn: 'Tabaqat Ibn Sa’d' },
      { yearAr: '13 ق.هـ', yearEn: '13 BH', titleAr: 'السبق إلى الإسلام', titleEn: 'Early Acceptance of Islam', descAr: 'أول من آمن من الرجال وناصر الدعوة بماله.', descEn: 'First adult man to accept Islam and support the call.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '1 هـ', yearEn: '1 AH', titleAr: 'رفقة الهجرة والغار', titleEn: 'Hijrah & Cave of Thawr', descAr: 'صحب النبي ﷺ في الهجرة إلى المدينة المنورة.', descEn: 'Accompanied the Prophet ﷺ on the migration to Madinah.', sourceAr: 'صحيح البخاري ومسلم', sourceEn: 'Bukhari & Muslim' },
      { yearAr: '11 هـ', yearEn: '11 AH', titleAr: 'تولي الخلافة وإنفاذ بعث أسامة', titleEn: 'Accession & Usama’s Expedition', descAr: 'خطب خطبة الثبات وتولى الخلافة بإجماع السقيفة والمسجد.', descEn: 'Took office with calm unity and honored the Prophet’s directive.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '12 هـ', yearEn: '12 AH', titleAr: 'بدء جمع القرآن الكريم', titleEn: 'Quran Compilation Initiated', descAr: 'كلّف زيد بن ثابت بجمع القرآن في صحف موثقة.', descEn: 'Commissioned Zayd ibn Thabit to gather the Quran into sheets.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '13 هـ', yearEn: '13 AH', titleAr: 'الوفاة والدفن', titleEn: 'Passing & Burial', descAr: 'توفي عن 63 عاماً ودُفن إلى جوار النبي ﷺ.', descEn: 'Passed away at 63 and was buried beside the Prophet ﷺ.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
    ],
    quiz: {
      questionAr: 'من الصحابي الذي كلّفه أبو بكر الصديق رضي الله عنه بمهمة جمع القرآن الكريم في صحف موثقة؟',
      questionEn: 'Which Companion did Abu Bakr commission to compile the Quran into verified sheets?',
      optionsAr: ['زيد بن ثابت', 'سلمان الفارسي', 'معاذ بن جبل', 'أبو هريرة'],
      optionsEn: ['Zayd ibn Thabit', 'Salman al-Farisi', 'Mu’adh ibn Jabal', 'Abu Hurayrah'],
      answerIndex: 0,
      explanationAr: 'ورد في صحيح البخاري (كتاب فضائل القرآن) أن أبا بكر الصديق قال لزيد بن ثابت: «إنك رجل شاب عاقل لا نتهمك... فتتبع القرآن فاجمعه».',
      explanationEn: 'Sahih al-Bukhari (Kitab Fada’il al-Quran) records that Abu Bakr chose Zayd ibn Thabit for his youth, wisdom, integrity, and prior service writing the revelation.',
      sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
      sourceEn: 'Sahih al-Bukhari (Kitab Fada’il al-Quran)',
    },
  },

  // ─────────────────── 2. UMAR IBN AL-KHATTAB ───────────────────
  {
    id: 'umar',
    branchId: 'rashidun',
    order: 2,
    titleAr: 'عمر بن الخطاب رضي الله عنه',
    titleEn: 'Umar ibn al-Khattab (may Allah be pleased with him)',
    epithetAr: 'ثاني الخلفاء الراشدين · الفاروق ومؤسس الدواوين',
    epithetEn: 'Second Rightly Guided Caliph · Al-Faruq & Founder of Diwans',
    lifespanAr: '40 ق.هـ – 23 هـ / 584 – 644 م',
    lifespanEn: '40 BH – 23 AH / 584 – 644 CE',
    reignOrEraAr: '13 – 23 هـ (634 – 644 م)',
    reignOrEraEn: '13 – 23 AH (634 – 644 CE)',
    capitalAr: 'المدينة المنورة',
    capitalEn: 'Al-Madinah al-Munawwarah',
    summaryAr:
      'أبو حفص عمر بن الخطاب العدوي القرشي، أعزّ الله به الإسلام، وفي عهده تأسست الدواوين والتقويم الهجري وتوسّع العدل والعمران إلى الشام والعراق ومصر وبيت المقدس.',
    summaryEn:
      'Abu Hafs Umar ibn al-Khattab al-Adawi: strengthened the early community, established public registries (diwans) and the Hijri calendar, and oversaw disciplined governance across the Levant, Iraq, Egypt, and Jerusalem.',
    heroArt: 'justice_scales',
    keyStatsAr: [
      { label: 'مدة الخلافة', value: '10 سنوات ونصف' },
      { label: 'التقويم', value: 'تأسيس الهجري' },
      { label: 'الإدارة', value: 'إنشاء الدواوين' },
    ],
    keyStatsEn: [
      { label: 'Caliphate', value: '10.5 years' },
      { label: 'Calendar', value: 'Hijri Era' },
      { label: 'Administration', value: 'Public Diwans' },
    ],
    bioTabs: [
      {
        id: 'lineage',
        labelAr: 'النشأة والنسب',
        labelEn: 'Birth & Lineage',
        headingAr: 'نشأة مكية وإسلام أعزّ الله به المسلمين',
        headingEn: 'Makkan roots and a turning point for Islam',
        bodyAr:
          'وُلد بمكة بعد عام الفيل بنحو ثلاث عشرة سنة، ونشأ فصيحاً ذا رأي وحزم، فكان سفيراً لقريش قبل الإسلام. وأسلم في السنة السادسة للبعثة فكان إسلامه فتحاً وعزّاً للمسلمين.',
        bodyEn:
          'Born in Makkah roughly thirteen years after the Year of the Elephant, Umar was known for eloquence and discernment. His acceptance of Islam in the sixth year of the mission fortified the early community.',
        pointsAr: [
          'اسمه الكامل: عمر بن الخطاب بن نفيل العدوي القرشي.',
          'أُمّه: حنتمة بنت هاشم المخزومية.',
          'جهر بهجرته إلى المدينة المنورة ثقةً بالله وثباتاً.',
        ],
        pointsEn: [
          'Full name: Umar ibn al-Khattab ibn Nufayl al-Adawi al-Qurashi.',
          'Mother: Hantamah bint Hashim.',
          'Migrated openly to Madinah with steadfast resolve.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · الطبقات الكبرى لابن سعد',
        sourceEn: 'Sahih al-Bukhari (Fada’il Ashab al-Nabi) · Tabaqat Ibn Sa’d',
      },
      {
        id: 'leadership',
        labelAr: 'القيادة والشورى',
        labelEn: 'Leadership & Shura',
        headingAr: 'مؤسسات الدولة والعدل النافذ',
        headingEn: 'Institutions of justice and accountability',
        bodyAr:
          'أرسى عمر قواعد الإدارة المدنية الرشيدة؛ فأنشأ ديوان الجند والعطاء، وأقرّ التقويم الهجري سنة 17 هـ بمشورة الصحابة، وفصل بين القضاء والولاية، وتفقد أحوال الرعية ليلاً ونهاراً.',
        bodyEn:
          'Umar institutionalized civic governance: founding the treasury and military registers, adopting the Hijri calendar in 17 AH after consultation, separating judicial authority, and personally inspecting public welfare.',
        pointsAr: [
          'بناء الأمصار الجديدة مثل الكوفة والبصرة والفسطاط.',
          'تنظيم البريد وحماية الطرق وضبط المكاييل والموازين.',
          'اعتماد مبدأ الرقابة الصارمة على الولاة ومحاسبتهم في موسم الحج.',
        ],
        pointsEn: [
          'Founded planned garrison cities including Kufa, Basra, and Fustat.',
          'Standardized road security, correspondence, and fair weights and measures.',
          'Reviewed governors annually during Hajj to protect citizens’ rights.',
        ],
        sourceAr: 'تاريخ الطبري · البداية والنهاية لابن كثير',
        sourceEn: 'Tarikh al-Tabari · Al-Bidaya wa’l-Nihaya',
      },
      {
        id: 'humility',
        labelAr: 'التواضع والزهد',
        labelEn: 'Humility & Restraint',
        headingAr: 'هيبة في الحق وتواضع عند بيت المقدس',
        headingEn: 'Dignity in truth and humility at Jerusalem',
        bodyAr:
          'رحل عمر إلى بيت المقدس لتسليم المدينة بنفسه وتوقيع العهدة العمرية التي كفلت لأهلها أمنهم وأماكن عبادتهم. وعام الرمادة آثر عامة الناس على نفسه فكان يقتصر على أبسط الطعام.',
        bodyEn:
          'He traveled modestly to Jerusalem to receive the city and issue the Assurance safeguarding its residents and sanctuaries. During the Year of Drought (al-Ramadah), he shared the austerity of ordinary citizens.',
        pointsAr: [
          'حرصه على إنصاف المظلومين وإعانة الفقراء والأرامل في المدينة.',
          'عدم محاباة أقاربه في المناصب أو العطاء.',
          'رفضه للترف وبقاؤه قريباً من عامة الناس في المسجد والسوق.',
        ],
        pointsEn: [
          'Prioritized relief for widows, orphans, and the destitute.',
          'Refused nepotism in appointments or public stipends.',
          'Lived austerely and remained accessible in the mosque and marketplace.',
        ],
        sourceAr: 'تاريخ الطبري · كتاب الخراج لأبي يوسف',
        sourceEn: 'Tarikh al-Tabari · Kitab al-Kharaj (Abu Yusuf)',
      },
      {
        id: 'hadith',
        labelAr: 'المرويات الصحيحة',
        labelEn: 'Verified Hadiths',
        headingAr: 'البصيرة والعلم في صحيح البخاري ومسلم',
        headingEn: 'Insight and knowledge in the Sahihayn',
        bodyAr:
          'روى الشيخان مناقب جليلة لعمر رضي الله عنه، منها رؤيا النبي ﷺ للّبن الذي أوله بالعلم، ورؤيا القصر في الجنة، وحديث الملهمين المحدثين في الأمم السابقة وهذه الأمة.',
        bodyEn:
          'Both Bukhari and Muslim record towering merits for Umar: the Prophet’s ﷺ dream of milk interpreted as knowledge, the palace in Paradise, and the narration of inspired counsel.',
        pointsAr: [
          'رؤيا اللبن وتأويله بالعلم — متفق عليه.',
          'حديث «محدثون... عمر» — صحيح البخاري وصحيح مسلم.',
          'مشاركته في المشورة لجمع القرآن الكريم في عهد أبي بكر — صحيح البخاري.',
        ],
        pointsEn: [
          'Vision of milk interpreted as knowledge — Agreed upon.',
          '“Indeed among nations before you were inspired ones... Umar” — Bukhari & Muslim.',
          'His pivotal counsel to compile the Quran under Abu Bakr — Sahih al-Bukhari.',
        ],
        quoteAr: '«لَقَدْ كَانَ فِيمَا قَبْلَكُمْ مِنَ الْأُمَمِ مُحَدَّثُونَ، فَإِنْ يَكُ فِي أُمَّتِي أَحَدٌ فَإِنَّهُ عُمَرُ.»',
        quoteEn: '“Among the nations before you there were inspired persons; if there is one in my Ummah, it is Umar.”',
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · صحيح مسلم (كتاب فضائل الصحابة)',
        sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
      },
      {
        id: 'legacy',
        labelAr: 'الوفاة والإرث',
        labelEn: 'Passing & Legacy',
        headingAr: 'الاستشهاد في المحراب وشورى الستة',
        headingEn: 'Martyrdom in prayer and the council of six',
        bodyAr:
          'طُعن غيلةً وهو يؤم الناس في صلاة الفجر أواخر ذي الحجة سنة 23 هـ، فجعل الأمر شورى بين ستة من كبار الصحابة، ودُفن إلى جوار النبي ﷺ وأبي بكر رضي الله عنه.',
        bodyEn:
          'Struck down while leading dawn prayer at the end of Dhu al-Hijjah 23 AH, he entrusted succession to a consultative council of six senior Companions and was buried beside the Prophet ﷺ and Abu Bakr.',
        pointsAr: [
          'سُجّل اسمه نموذجاً للعدل الإداري وحفظ الحقوق العامة.',
          'انتقلت الصحف القرآنية إلى رعاية ابنته حفصة أم المؤمنين رضي الله عنها.',
          'استمر العمل بالتقويم الهجري والدواوين قروناً بعده.',
        ],
        pointsEn: [
          'Enduring benchmark for accountable public administration.',
          'The compiled Quran sheets passed into the safekeeping of his daughter Hafsah.',
          'His Hijri calendar and registry institutions shaped centuries of civic life.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي)',
        sourceEn: 'Sahih al-Bukhari (Fada’il Ashab al-Nabi)',
      },
    ],
    panels: [
      {
        id: 'um-1',
        artKind: 'carved_minbar',
        eraLabelAr: 'المدينة · 13 هـ',
        eraLabelEn: 'Madinah · 13 AH',
        titleAr: 'منبر العدل والمساءلة',
        titleEn: 'Pulpit of Justice',
        captionAr: 'منبر المسجد النبوي حيث أرسى خطب الشورى.',
        captionEn: 'The carved pulpit anchoring open consultation.',
        detailAr: 'باشر عمر رضي الله عنه خلافته بتواضع وشفافية، فاتحاً باب النصح والمساءلة أمام كل فرد من الأمة.',
        detailEn: 'Umar opened his stewardship by welcoming honest counsel and accountability from every member of the community.',
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي)',
        sourceEn: 'Sahih al-Bukhari',
      },
      {
        id: 'um-2',
        artKind: 'scribe_scroll',
        crop: 'object-bottom',
        eraLabelAr: '17 هـ / 638 م',
        eraLabelEn: '17 AH / 638 CE',
        titleAr: 'تأسيس الدواوين والتقويم',
        titleEn: 'Diwans & Hijri Calendar',
        captionAr: 'سجلات إدارية منظمة بخطوط حبر أفقية نظيفة.',
        captionEn: 'Organized archival ledgers drawn with clean horizontal ink lines.',
        detailAr: 'بمشورة الصحابة اعتمد الهجرة النبوية مبدأً للتأريخ الإسلامي، ودوّن سجلات العطاء والخراج بدقة.',
        detailEn: 'In consultation with senior Companions, Umar established the Hijrah as Year 1 and formalized public treasury ledgers.',
        sourceAr: 'تاريخ الطبري · البداية والنهاية',
        sourceEn: 'Tarikh al-Tabari',
      },
      {
        id: 'um-3',
        artKind: 'justice_scales',
        eraLabelAr: '13 – 23 هـ',
        eraLabelEn: '13 – 23 AH',
        titleAr: 'ميزان الحق والقضاء',
        titleEn: 'Scales of Impartial Law',
        captionAr: 'ميزان نحاسي يستوي فيه القوي والضعيف.',
        captionEn: 'Balanced brass scales upholding impartial judgment.',
        detailAr: 'عزل القضاء عن الولاية التنفيذية لضمان استقلال الحكم ورفع المظالم عن الرعية في كل الأمصار.',
        detailEn: 'He separated judicial appointments from executive governorship to ensure fair rulings across every province.',
        sourceAr: 'تاريخ الطبري',
        sourceEn: 'Tarikh al-Tabari',
      },
      {
        id: 'um-4',
        artKind: 'dome_minaret',
        eraLabelAr: '15 هـ / 636 م',
        eraLabelEn: '15 AH / 636 CE',
        titleAr: 'العهدة العمرية في بيت المقدس',
        titleEn: 'The Assurance of Jerusalem',
        captionAr: 'قباب ومآذن بيت المقدس في سكينة الفجر.',
        captionEn: 'Domes and arches of Jerusalem under calm morning light.',
        detailAr: 'تسلّم عمر مفاتيح بيت المقدس وكتب لأهله عهداً يكفل أمانهم وممتلكاتهم ودور عبادتهم.',
        detailEn: 'Umar received Jerusalem peacefully and issued a written covenant safeguarding its people, homes, and houses of worship.',
        sourceAr: 'تاريخ الطبري',
        sourceEn: 'Tarikh al-Tabari',
      },
      {
        id: 'um-5',
        artKind: 'caravan_horizon',
        eraLabelAr: '18 هـ · عام الرمادة',
        eraLabelEn: '18 AH · Year of Drought',
        titleAr: 'إغاثة الناس عام الرمادة',
        titleEn: 'Relief in the Year of Drought',
        captionAr: 'قوافل مؤن متتابعة تتجه نحو المدينة المنورة.',
        captionEn: 'Relief caravans arriving from Egypt and the Levant toward Madinah.',
        detailAr: 'أرسل عمر إلى ولاة الأمصار فسيّروا قوافل الطعام إلى المدينة، وأشرف على توزيعها بالعدل.',
        detailEn: 'Umar summoned emergency grain convoys from neighboring provinces and oversaw equitable distribution until the famine passed.',
        sourceAr: 'البداية والنهاية لابن كثير · الطبقات لابن سعد',
        sourceEn: 'Al-Bidaya wa’l-Nihaya · Ibn Sa’d',
      },
      {
        id: 'um-6',
        artKind: 'seal_lamp',
        eraLabelAr: '23 هـ / 644 م',
        eraLabelEn: '23 AH / 644 CE',
        titleAr: 'الشورى وخاتم الخلافة',
        titleEn: 'The Council of Six',
        captionAr: 'مصباح هادئ وختم أمانة يشهدان على عهد الشورى.',
        captionEn: 'A quiet oil lamp and signet ring beside the council document.',
        detailAr: 'اختار ستة من كبار الصحابة لانتخاب الخليفة بعده، فغادر الدنيا وقد أسّس دولة عدلٍ ونظام.',
        detailEn: 'Wounded during Fajr prayer, he entrusted succession to a six-member council, leaving behind a well-ordered civic commonwealth.',
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي)',
        sourceEn: 'Sahih al-Bukhari',
      },
    ],
    timeline: [
      { yearAr: '40 ق.هـ', yearEn: '40 BH', titleAr: 'المولد في مكة', titleEn: 'Birth in Makkah', descAr: 'وُلد بعد عام الفيل بنحو 13 سنة.', descEn: 'Born ~13 years after the Year of the Elephant.', sourceAr: 'الطبقات لابن سعد', sourceEn: 'Ibn Sa’d' },
      { yearAr: '7 ق.هـ', yearEn: '7 BH', titleAr: 'إسلام الفاروق', titleEn: 'Acceptance of Islam', descAr: 'قوّى الله به صف المسلمين في مكة.', descEn: 'Marked a turning point of strength for early believers.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '13 هـ', yearEn: '13 AH', titleAr: 'تولي الخلافة', titleEn: 'Succession as Caliph', descAr: 'خلف أبا بكر الصديق ووسّع نظام الشورى.', descEn: 'Succeeded Abu Bakr and broadened consultative governance.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '15 هـ', yearEn: '15 AH', titleAr: 'العهدة العمرية', titleEn: 'Assurance of Jerusalem', descAr: 'تسليم بيت المقدس وكتابة ميثاق الأمان.', descEn: 'Peaceful reception of Jerusalem and written covenant.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { yearAr: '17 هـ', yearEn: '17 AH', titleAr: 'التقويم الهجري والدواوين', titleEn: 'Hijri Calendar & Diwans', descAr: 'تنظيم التأريخ وسجلات الدولة والعطاء.', descEn: 'Standardized Islamic dating and civic registries.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { yearAr: '23 هـ', yearEn: '23 AH', titleAr: 'الاستشهاد وشورى الستة', titleEn: 'Martyrdom & Council', descAr: 'استُشهد في محراب صلاة الفجر ودُفن بجوار صاحبيه.', descEn: 'Martyred during dawn prayer; buried beside the Prophet ﷺ and Abu Bakr.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
    ],
    quiz: {
      questionAr: 'في أي حدث أسّس عمر بن الخطاب رضي الله عنه مبدأ التأريخ الإسلامي (التقويم الهجري)؟',
      questionEn: 'Which milestone did Umar ibn al-Khattab designate as the start of the Islamic calendar?',
      optionsAr: ['عام الفيل', 'الهجرة النبوية', 'صلح الحديبية', 'فتح مكة'],
      optionsEn: ['Year of the Elephant', 'The Hijrah to Madinah', 'Treaty of Hudaybiyyah', 'Conquest of Makkah'],
      answerIndex: 1,
      explanationAr: 'بمشورة الصحابة اعتمد عمر رضي الله عنه عام الهجرة النبوية إلى المدينة مبدأً للتأريخ لأنها فرّقت بين الحق والباطل.',
      explanationEn: 'Consulting senior Companions, Umar anchored the calendar in the Hijrah because it marked the founding of the community in Madinah.',
      sourceAr: 'البداية والنهاية لابن كثير · تاريخ الطبري',
      sourceEn: 'Al-Bidaya wa’l-Nihaya · Tarikh al-Tabari',
    },
  },

  // ─────────────────── 3. UTHMAN IBN AFFAN ───────────────────
  {
    id: 'uthman',
    branchId: 'rashidun',
    order: 3,
    titleAr: 'عثمان بن عفان رضي الله عنه',
    titleEn: 'Uthman ibn Affan (may Allah be pleased with him)',
    epithetAr: 'ثالث الخلفاء الراشدين · ذو النورين وجامع المصاحف',
    epithetEn: 'Third Rightly Guided Caliph · Dhu al-Nurayn',
    lifespanAr: '47 ق.هـ – 35 هـ / 576 – 656 م',
    lifespanEn: '47 BH – 35 AH / 576 – 656 CE',
    reignOrEraAr: '23 – 35 هـ (644 – 656 م)',
    reignOrEraEn: '23 – 35 AH (644 – 656 CE)',
    capitalAr: 'المدينة المنورة',
    capitalEn: 'Al-Madinah al-Munawwarah',
    summaryAr:
      'أبو عبد الله عثمان بن عفان الأموي القرشي، عُرف بالحياء والبذل السخي؛ جهّز جيش العسرة واشترى بئر رومة وقفاً للمسلمين، ووحّد الأمة على المصحف الإمام في خلافته.',
    summaryEn:
      'Abu Abdullah Uthman ibn Affan: celebrated for modesty and generosity, he endowed the Well of Rumah, supported the Expedition of Tabuk, and united the Muslim world upon standardized copies of the Quran.',
    heroArt: 'mushaf_golden',
    keyStatsAr: [
      { label: 'مدة الخلافة', value: '12 عاماً' },
      { label: 'أبرز منجز', value: 'نسخ المصحف الإمام' },
      { label: 'الوقف الخالد', value: 'بئر رومة' },
    ],
    keyStatsEn: [
      { label: 'Caliphate', value: '12 years' },
      { label: 'Key Legacy', value: 'Standardized Mushaf' },
      { label: 'Endowment', value: 'Well of Rumah' },
    ],
    bioTabs: [
      {
        id: 'lineage',
        labelAr: 'النشأة والنسب',
        labelEn: 'Birth & Lineage',
        headingAr: 'حياء وعلم وتجارة مباركة',
        headingEn: 'Modesty, lineage, and generous trade',
        bodyAr:
          'وُلد في مكة أو الطائف بعد عام الفيل بنحو ست سنوات، وكان من أوائل السابقين إلى الإسلام على يد أبي بكر الصديق. وتزوج ابنتي النبي ﷺ رقية ثم أم كلثوم فلقّب بذي النورين.',
        bodyEn:
          'Born roughly six years after the Year of the Elephant, Uthman accepted Islam early at Abu Bakr’s invitation. Honored by marrying two daughters of the Prophet ﷺ successively, he became known as Dhu al-Nurayn.',
        pointsAr: [
          'اسمه الكامل: عثمان بن عفان بن أبي العاص الأموي القرشي.',
          'هاجر الهجرتين: إلى الحبشة ثم إلى المدينة المنورة.',
          'كان من كتّاب الوحي ومن أغزر الصحابة حياءً وعفّة.',
        ],
        pointsEn: [
          'Full name: Uthman ibn Affan ibn Abi al-As al-Umawi al-Qurashi.',
          'Performed both migrations: to Abyssinia and to Madinah.',
          'Served as a scribe of revelation and stood out for profound modesty.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · الإصابة لابن حجر',
        sourceEn: 'Sahih al-Bukhari · Al-Isaba (Ibn Hajar)',
      },
      {
        id: 'leadership',
        labelAr: 'القيادة والشورى',
        labelEn: 'Leadership & Shura',
        headingAr: 'توحيد المصحف وبناء أول أسطول بحري',
        headingEn: 'Unifying the Mushaf & early naval stewardship',
        bodyAr:
          'بمشورة كبار الصحابة نسخ عثمان المصحف الإمام انطلاقاً من صحف حفصة وأرسله إلى الأمصار، فحفظ القراءة الموحدة. كما وسّع المسجد النبوي وأقرّ إنشاء أول أسطول بحري لحماية ثغور الشام ومصر.',
        bodyEn:
          'Consulting senior Companions, Uthman commissioned uniform copies of the Quran from Hafsah’s manuscript and dispatched them to major centers. He also expanded the Prophet’s Mosque and authorized the earliest Muslim fleet.',
        pointsAr: [
          'لجنة النسخ ضمّت: زيد بن ثابت، عبد الله بن الزبير، سعيد بن العاص، عبد الرحمن بن الحارث.',
          'إصدار نسخة إمام أُرسلت إلى مكة والكوفة والبصرة والشام.',
          'اتساع الرقعة إلى أرمينيا وخرسان وشمال إفريقيا.',
        ],
        pointsEn: [
          'Editorial committee: Zayd ibn Thabit, Abdullah ibn al-Zubayr, Sa’id ibn al-As, Abd al-Rahman ibn al-Harith.',
          'Authorized copies sent to Makkah, Kufa, Basra, and Damascus.',
          'Civic administration extended across Khurasan, Armenia, and North Africa.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن) · تاريخ الطبري',
        sourceEn: 'Sahih al-Bukhari (Fada’il al-Quran) · Tarikh al-Tabari',
      },
      {
        id: 'humility',
        labelAr: 'التواضع والزهد',
        labelEn: 'Humility & Restraint',
        headingAr: 'سخاء لا ينقطع وحلم عند الفتنة',
        headingEn: 'Unceasing charity and restraint in trial',
        bodyAr:
          'اشترى عثمان بئر رومة للمسلمين حين شحّ الماء بالمدينة، ووسّع المسجد النبوي، وفي آخر حياته آثر الصبر وحقن دماء المسلمين فامتنع عن القتال دفاعاً عن نفسه.',
        bodyEn:
          'He purchased the Well of Rumah as a permanent endowment when water was scarce in Madinah. During the turmoil of his final days, he chose forbearance rather than shedding blood within the sacred city.',
        pointsAr: [
          'وقف بئر رومة ما زال من أشهر أوقاف الصدقة الجارية في التاريخ.',
          'أوصى المدافعين عنه بعدم إشهار السيف في وجه المسلمين.',
          'كان يُكثر تلاوة القرآن وقيام الليل.',
        ],
        pointsEn: [
          'The Well of Rumah remains one of history’s celebrated endowments.',
          'Forbade his defenders from drawing swords inside Madinah.',
          'Devoted to nocturnal prayer and constant Quranic recitation.',
        ],
        sourceAr: 'صحيح البخاري (كتاب المساقاة وفضائل أصحاب النبي)',
        sourceEn: 'Sahih al-Bukhari (Kitab al-Musaqah)',
      },
      {
        id: 'hadith',
        labelAr: 'المرويات الصحيحة',
        labelEn: 'Verified Hadiths',
        headingAr: 'شهادة النبي ﷺ بحياء عثمان',
        headingEn: 'The Prophet’s ﷺ testimony to Uthman’s modesty',
        bodyAr:
          'ثبت في صحيح مسلم قول النبي ﷺ عن حياء عثمان العظيم، وفي صحيح البخاري بشارته بالجنة على حفر بئر رومة وتوحيده الأمة على المصحف المعتمد.',
        bodyEn:
          'Sahih Muslim preserves the Prophet’s ﷺ remarkable statement about Uthman’s modesty, while Sahih al-Bukhari records the glad tidings regarding the Well of Rumah and the Mushaf compilation.',
        pointsAr: [
          '«ألا أستحي من رجل تستحي منه الملائكة» — صحيح مسلم.',
          'حفر بئر رومة وتبشير النبي ﷺ — صحيح البخاري.',
          'جمع الناس على مصحف واحد — صحيح البخاري (كتاب فضائل القرآن).',
        ],
        pointsEn: [
          '“Should I not feel shy before a man before whom the angels feel shy?” — Sahih Muslim.',
          'Well of Rumah endowment — Sahih al-Bukhari.',
          'Unifying recitation upon the Mushaf — Sahih al-Bukhari (Fada’il al-Quran).',
        ],
        quoteAr: '«أَلَا أَسْتَحِي مِنْ رَجُلٍ تَسْتَحِي مِنْهُ الْمَلَائِكَةُ.»',
        quoteEn: '“Should I not feel modesty before a man before whom even the angels feel modesty?”',
        sourceAr: 'صحيح مسلم (كتاب فضائل الصحابة)',
        sourceEn: 'Sahih Muslim (Fada’il al-Sahaba)',
      },
      {
        id: 'legacy',
        labelAr: 'الوفاة والإرث',
        labelEn: 'Passing & Legacy',
        headingAr: 'استشهاد الصابر وبقاء المصحف الإمام',
        headingEn: 'Enduring peace and the preserved Mushaf',
        bodyAr:
          'استُشهد رضي الله عنه في ذي الحجة سنة 35 هـ وهو صائم يتلو القرآن في بيته بالمدينة المنورة، وبقي المصحف الإمام الموحّد أعظم هدية حفظت نص الوحي للأمة جيلاً بعد جيل.',
        bodyEn:
          'He was martyred in Dhu al-Hijjah 35 AH while fasting and reciting the Quran in Madinah. His standardized Mushaf remains the cornerstone preserving the sacred text across every generation.',
        pointsAr: [
          'دُفن في حُشّ كوكب الذي ضُمّ لاحقاً إلى بقيع الغرقد.',
          'بقي رسم المصحف العثماني مرجعاً للمسلمين في أرجاء العالم.',
          'استمرت مشاريع التوسعة البحرية والعمرانية في العصور اللاحقة.',
        ],
        pointsEn: [
          'Buried in Hashsh Kawkab, later incorporated into al-Baqi cemetery.',
          'The Uthmanic orthography remains the universal Quranic standard.',
          'His naval and civic endowments laid durable foundations.',
        ],
        sourceAr: 'البداية والنهاية لابن كثير · تاريخ الطبري',
        sourceEn: 'Al-Bidaya wa’l-Nihaya · Tarikh al-Tabari',
      },
    ],
    panels: [
      {
        id: 'ut-1',
        artKind: 'noria_wheel',
        eraLabelAr: 'المدينة المنورة',
        eraLabelEn: 'Al-Madinah',
        titleAr: 'وقف بئر رومة المبارك',
        titleEn: 'Endowment of the Well of Rumah',
        captionAr: 'عجلة سقي خشبية تفيض ماءً عذباً صدقةً جارية.',
        captionEn: 'A wooden water wheel supplying clean water as ongoing charity.',
        detailAr: 'اشترى عثمان بئر رومة وجعلها وقفاً للغني والفقير والمسافر، فبقيت رمزاً للبذل المستدام.',
        detailEn: 'Uthman acquired the Well of Rumah so residents and travelers alike could draw water freely.',
        sourceAr: 'صحيح البخاري (كتاب المساقاة)',
        sourceEn: 'Sahih al-Bukhari (Kitab al-Musaqah)',
      },
      {
        id: 'ut-2',
        artKind: 'bayah_hands',
        crop: 'object-top',
        eraLabelAr: '23 هـ / 644 م',
        eraLabelEn: '23 AH / 644 CE',
        titleAr: 'اجتماع الشورى والبيعة',
        titleEn: 'Consultation & Allegiance',
        captionAr: 'أيدٍ متآلفة تجدد العهد بعد شورى الستة.',
        captionEn: 'Hands uniting after the six-member consultative council.',
        detailAr: 'بايع الصحابة عثمان رضي الله عنه بعد مشورة واسعة أجراها عبد الرحمن بن عوف في المدينة المنورة.',
        detailEn: 'Following broad consultation led by Abd al-Rahman ibn Awf, the community pledged allegiance to Uthman.',
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي)',
        sourceEn: 'Sahih al-Bukhari',
      },
      {
        id: 'ut-3',
        artKind: 'mushaf_golden',
        isQuran: true,
        eraLabelAr: '25 – 30 هـ',
        eraLabelEn: '25 – 30 AH',
        titleAr: 'لجنة نسخ المصحف الإمام',
        titleEn: 'Copying the Standard Mushaf',
        captionAr: 'مصحف مفتوح تتألق صفحاته بسطور ذهبية منقوشة.',
        captionEn: 'An open Mushaf illuminated with horizontal golden ornamental lines.',
        detailAr: 'استُنسخت المصاحف من صحف حفصة أم المؤمنين بدقة وأُمر بكتابتها بلسان قريش عند الاختلاف.',
        detailEn: 'The committee transcribed uniform codices from Hafsah’s manuscript, harmonizing orthography in the Quraysh dialect.',
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari (Fada’il al-Quran)',
      },
      {
        id: 'ut-4',
        artKind: 'scribe_scroll',
        eraLabelAr: 'الأمصار · 30 هـ',
        eraLabelEn: 'Provinces · 30 AH',
        titleAr: 'إرسال المصاحف للأمصار',
        titleEn: 'Dispatching Codices Across Lands',
        captionAr: 'لفائف ونسخ مضبوطة متجهة إلى مكة والكوفة والبصرة والشام.',
        captionEn: 'Carefully checked manuscripts prepared for Makkah, Kufa, Basra, and Damascus.',
        detailAr: 'أرسل عثمان مع كل مصحف قارئاً متقناً ليُوحّد تلاوة الأمة ويحفظها من التفرق.',
        detailEn: 'Uthman dispatched an accomplished reciter alongside each codex to safeguard unified recitation.',
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari',
      },
      {
        id: 'ut-5',
        artKind: 'red_sea_dhow',
        eraLabelAr: '28 – 34 هـ',
        eraLabelEn: '28 – 34 AH',
        titleAr: 'نشأة الأسطول البحري',
        titleEn: 'Founding the First Fleet',
        captionAr: 'سفينة شراعية تشق عباب المتوسط لحماية الثغور.',
        captionEn: 'A wooden sailing vessel protecting the eastern Mediterranean coasts.',
        detailAr: 'أذن عثمان لمعاوية بن أبي سفيان ببناء أول أسطول بحري منظم لحماية سواحل الشام ومصر.',
        detailEn: 'Uthman authorized the construction of the earliest organized Muslim navy to defend coastal harbors.',
        sourceAr: 'تاريخ الطبري · البداية والنهاية',
        sourceEn: 'Tarikh al-Tabari',
      },
      {
        id: 'ut-6',
        artKind: 'cedar_chest',
        eraLabelAr: '35 هـ / 656 م',
        eraLabelEn: '35 AH / 656 CE',
        titleAr: 'صبر ذي النورين وإرثه',
        titleEn: 'Forbearance & Enduring Legacy',
        captionAr: 'صفحات المصحف المحفوظة أمانةً باقية للأمة.',
        captionEn: 'The preserved archival chest symbolizing a lasting sacred trust.',
        detailAr: 'آثر عثمان السكينة وحقن الدماء حتى استُشهد وهو يتلو القرآن في ذي الحجة سنة 35 هـ.',
        detailEn: 'He refused to initiate bloodshed in Madinah and was martyred while reciting the Quran in 35 AH.',
        sourceAr: 'البداية والنهاية لابن كثير',
        sourceEn: 'Al-Bidaya wa’l-Nihaya',
      },
    ],
    timeline: [
      { yearAr: '47 ق.هـ', yearEn: '47 BH', titleAr: 'المولد', titleEn: 'Birth', descAr: 'وُلد بعد عام الفيل بنحو ست سنوات.', descEn: 'Born ~6 years after the Year of the Elephant.', sourceAr: 'الطبقات لابن سعد', sourceEn: 'Ibn Sa’d' },
      { yearAr: '8 هـ / 2 هـ', yearEn: '2 AH', titleAr: 'وقف بئر رومة', titleEn: 'Well of Rumah Endowment', descAr: 'اشترى البئر وجعلها صدقة للمسلمين.', descEn: 'Purchased the well for public use in Madinah.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '23 هـ', yearEn: '23 AH', titleAr: 'تولي الخلافة', titleEn: 'Accession as Caliph', descAr: 'بويع بعد شورى الستة التي أوصى بها عمر.', descEn: 'Chosen through the consultative council of six.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '25 – 30 هـ', yearEn: '25–30 AH', titleAr: 'نسخ المصحف الإمام', titleEn: 'Standardized Mushaf', descAr: 'جمع الأمة على نسخة موثقة أُرسلت إلى الأمصار.', descEn: 'Unified codices dispatched across major cities.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '29 هـ', yearEn: '29 AH', titleAr: 'توسعة المسجد النبوي', titleEn: 'Expansion of the Mosque', descAr: 'أعاد بناء المسجد النبوي بالحجارة المنقوشة.', descEn: 'Expanded and reinforced the Prophet’s Mosque in stone.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '35 هـ', yearEn: '35 AH', titleAr: 'الاستشهاد', titleEn: 'Martyrdom', descAr: 'استُشهد صائماً وهو يتلو القرآن الكريم.', descEn: 'Martyred while fasting and reading the Quran.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
    ],
    quiz: {
      questionAr: 'من الصحابية الجليلة التي استُنسخ المصحف الإمام من الصحف المحفوظة عندها في عهد عثمان؟',
      questionEn: 'From whose safekeeping were the original compiled sheets borrowed to produce the Uthmanic Mushaf?',
      optionsAr: ['حفصة بنت عمر رضي الله عنها', 'أسماء بنت أبي بكر رضي الله عنها', 'أم سلمة رضي الله عنها', 'ميمونة بنت الحارث رضي الله عنها'],
      optionsEn: ['Hafsah bint Umar', 'Asma bint Abi Bakr', 'Umm Salamah', 'Maymunah bint al-Harith'],
      answerIndex: 0,
      explanationAr: 'ورد في صحيح البخاري (كتاب فضائل القرآن) أن عثمان أرسل إلى حفصة رضي الله عنها أن أرسلي إلينا بالصحف ننسخها في المصاحف ثم نردها إليك.',
      explanationEn: 'Sahih al-Bukhari states that Uthman requested the sheets from Hafsah bint Umar, copied them into uniform codices, and returned the original sheets to her.',
      sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
      sourceEn: 'Sahih al-Bukhari (Fada’il al-Quran)',
    },
  },

  // ─────────────────── 4. ALI IBN ABI TALIB ───────────────────
  {
    id: 'ali',
    branchId: 'rashidun',
    order: 4,
    titleAr: 'علي بن أبي طالب رضي الله عنه',
    titleEn: 'Ali ibn Abi Talib (may Allah be pleased with him)',
    epithetAr: 'رابع الخلفاء الراشدين · ابن عم النبي ﷺ وباب العلم',
    epithetEn: 'Fourth Rightly Guided Caliph · Cousin of the Prophet ﷺ',
    lifespanAr: '23 ق.هـ – 40 هـ / 600 – 661 م',
    lifespanEn: '23 BH – 40 AH / 600 – 661 CE',
    reignOrEraAr: '35 – 40 هـ (656 – 661 م)',
    reignOrEraEn: '35 – 40 AH (656 – 661 CE)',
    capitalAr: 'الكوفة (انتقالاً من المدينة)',
    capitalEn: 'Kufa (moved from Madinah)',
    summaryAr:
      'أبو الحسن علي بن أبي طالب الهاشمي القرشي، ابن عم رسول الله ﷺ وزوج ابنته فاطمة، وأول من آمن من الفتيان، عُرف بالشجاعة الفائقة والقضاء البصير والبلاغة والزهد.',
    summaryEn:
      'Abu al-Hasan Ali ibn Abi Talib al-Hashimi: cousin and son-in-law of the Prophet ﷺ, the first youth to embrace Islam, remembered for courage, perceptive judgment, eloquence, and humility.',
    heroArt: 'dome_minaret',
    keyStatsAr: [
      { label: 'مدة الخلافة', value: 'نحو 5 سنوات' },
      { label: 'المقر', value: 'الكوفة' },
      { label: 'المكانة', value: 'أقضى الصحابة' },
    ],
    keyStatsEn: [
      { label: 'Caliphate', value: '~5 years' },
      { label: 'Capital', value: 'Kufa' },
      { label: 'Renown', value: 'Insightful Judge' },
    ],
    bioTabs: [
      {
        id: 'lineage',
        labelAr: 'النشأة والنسب',
        labelEn: 'Birth & Lineage',
        headingAr: 'نشأة في بيت النبوة ومبكّر الإيمان',
        headingEn: 'Raised in the prophetic household',
        bodyAr:
          'وُلد بمكة قبل الهجرة بنحو ثلاث وعشرين سنة، وتربى في كنف النبي ﷺ منذ طفولته، فكان أول من أسلم من الفتيان. وبات في فراش النبي ﷺ ليلة الهجرة ليرد الودائع لأهلها.',
        bodyEn:
          'Born in Makkah about 23 years before the Hijrah, Ali grew up under the care of the Prophet ﷺ and became the first youth to embrace Islam. On the night of Hijrah, he stayed to return entrusted goods to their owners.',
        pointsAr: [
          'اسمه الكامل: علي بن أبي طالب بن عبد المطلب الهاشمي القرشي.',
          'أُمّه: فاطمة بنت أسد رضي الله عنها.',
          'زواجه بفاطمة بنت النبي ﷺ وأبوة الحسن والحسين رضي الله عنهما.',
        ],
        pointsEn: [
          'Full name: Ali ibn Abi Talib ibn Abd al-Muttalib al-Hashimi.',
          'Mother: Fatimah bint Asad.',
          'Married Fatimah bint Muhammad ﷺ; father of al-Hasan and al-Husayn.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · سيرة ابن هشام',
        sourceEn: 'Sahih al-Bukhari · Sirat Ibn Hisham',
      },
      {
        id: 'leadership',
        labelAr: 'القيادة والشورى',
        labelEn: 'Leadership & Shura',
        headingAr: 'سياسة العدل والورع في الكوفة',
        headingEn: 'Principled stewardship in Kufa',
        bodyAr:
          'تولى الخلافة سنة 35 هـ في ظرف عصيب، وانتقل إلى الكوفة لتقارب الأمصار ومراقبة الثغور، وظلّ متمسكاً بالعدل في القسمة من بيت المال وإرشاد الولاة إلى الرفق بالرعية.',
        bodyEn:
          'Assuming leadership during profound upheaval in 35 AH, Ali relocated his administrative center to Kufa to remain close to the provinces while maintaining equitable treasury distribution and fair governance.',
        pointsAr: [
          'حفظ توازن بيت المال ورفض التفريق غير العادل في الأعطيات.',
          'إصدار التوجيهات القضائية الدقيقة للولاة والقضاة.',
          'الحرص على حقن الدماء والسعي للصلح والتفاهم.',
        ],
        pointsEn: [
          'Upheld impartial public stipends from the treasury.',
          'Issued detailed guidance to governors regarding fairness and restraint.',
          'Consistently sought reconciliation and preservation of life.',
        ],
        sourceAr: 'تاريخ الطبري · البداية والنهاية لابن كثير',
        sourceEn: 'Tarikh al-Tabari · Al-Bidaya wa’l-Nihaya',
      },
      {
        id: 'humility',
        labelAr: 'التواضع والزهد',
        labelEn: 'Humility & Restraint',
        headingAr: 'زهد الخليفة وتواضعه في القضاء',
        headingEn: 'Simplicity in life and fairness in court',
        bodyAr:
          'كان علي رضي الله عنه قليل المتاع، خشن الثياب، يمشي في الأسواق متفقداً أصحاب الحاجات، ولا يرى لنفسه فضلاً على سائر الناس أمام ميزان الشريعة والقضاء.',
        bodyEn:
          'Ali wore simple garments, walked through the market checking on fair prices, and submitted himself wholly to the same judicial standards as every ordinary citizen.',
        pointsAr: [
          'حُفظ عنه إنصافه وتقديمه الحجة القانونية حتى أمام خصمه في القضاء.',
          'عُرف بعمق علمه بالقرآن والقضاء والفرائض.',
          'بلاغة عالية في الخطب والوصايا الأخلاقية.',
        ],
        pointsEn: [
          'Renowned for accepting impartial court rulings even against himself.',
          'Mastery of Quranic interpretation, jurisprudence, and inheritance law.',
          'Celebrated eloquence and moral counsel.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · الطبقات لابن سعد',
        sourceEn: 'Sahih al-Bukhari · Tabaqat Ibn Sa’d',
      },
      {
        id: 'hadith',
        labelAr: 'المرويات الصحيحة',
        labelEn: 'Verified Hadiths',
        headingAr: 'فضائل علي بن أبي طالب في الصحيحين',
        headingEn: 'Merits preserved in Bukhari & Muslim',
        bodyAr:
          'جاءت في صحيح البخاري ومسلم أحاديث متواترة الشهرة في فضل علي رضي الله عنه: منزلته في غزوة تبوك، وراية خيبر، ومودة المؤمنين له.',
        bodyEn:
          'Sahih al-Bukhari and Sahih Muslim record widely attested narrations honoring Ali: the statement before Tabuk, the banner of Khaybar, and the sign of faith in loving him.',
        pointsAr: [
          '«بمنزلة هارون من موسى إلا أنه ليس نبي بعدي» — متفق عليه.',
          'حديث راية خيبر: «لأعطين الراية غداً رجلاً يفتح على يديه...» — متفق عليه.',
          '«لا يحبك إلا مؤمن» — صحيح مسلم (كتاب الإيمان).',
        ],
        pointsEn: [
          '“Like Harun to Musa, except there is no prophet after me” — Agreed upon.',
          'The banner of Khaybar — Sahih al-Bukhari & Sahih Muslim.',
          '“None loves you except a believer” — Sahih Muslim (Kitab al-Iman).',
        ],
        quoteAr: '«أَمَا تَرْضَى أَنْ تَكُونَ مِنِّي بِمَنْزِلَةِ هَارُونَ مِنْ مُوسَى إِلَّا أَنَّهُ لَيْسَ نَبِيٌّ بَعْدِي.»',
        quoteEn: '“Are you not pleased to be to me as Harun was to Musa, except that there is no prophet after me?”',
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · صحيح مسلم (كتاب فضائل الصحابة)',
        sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
      },
      {
        id: 'legacy',
        labelAr: 'الوفاة والإرث',
        labelEn: 'Passing & Legacy',
        headingAr: 'استشهاد في رمضان ونهاية الخلافة الراشدة',
        headingEn: 'Martyrdom in Ramadan & close of the Rashidun era',
        bodyAr:
          'طُعن رضي الله عنه غيلةً أثناء خروجه لصلاة الفجر في رمضان سنة 40 هـ بالكوفة، وأوصى بنيه بالرفق والعدل وعدم التجاوز، وبوفاته اكتملت حقبة الخلافة الراشدة التي دامت نحو ثلاثين عاماً.',
        bodyEn:
          'Struck while heading to Fajr prayer in Ramadan 40 AH in Kufa, he urged justice and restraint in his final testament. His passing closed the nearly thirty-year chapter of the Rightly Guided Caliphate.',
        pointsAr: [
          'أرسى معايير القضاء المستنير والتفريق بين الحجة والهوى.',
          'نُقلت عنه مئات المرويات الفقهية والتفسيرية المعتمدة.',
          'شكّل عهده وعهد الخلفاء قبله مرجعيةً أخلاقية للأمة.',
        ],
        pointsEn: [
          'Bequeathed enduring principles of discerning judgment.',
          'Source of hundreds of verified legal and exegetical rulings.',
          'Completed the exemplary moral era of the four Rashidun Caliphs.',
        ],
        sourceAr: 'تاريخ الطبري · البداية والنهاية لابن كثير',
        sourceEn: 'Tarikh al-Tabari · Al-Bidaya wa’l-Nihaya',
      },
    ],
    panels: [
      {
        id: 'al-1',
        artKind: 'seal_lamp',
        crop: 'object-top',
        eraLabelAr: 'مكة · 1 هـ',
        eraLabelEn: 'Makkah · 1 AH',
        titleAr: 'رد الودائع ليلة الهجرة',
        titleEn: 'Safeguarding Trusts on Hijrah Night',
        captionAr: 'مصباح الأمانة يشهد على أداء الحقوق لأصحابها.',
        captionEn: 'An oil lamp honoring the return of entrusted deposits.',
        detailAr: 'كلّفه النبي ﷺ برد أمانات أهل مكة بعد خروجه إلى المدينة، مثالاً للأمانة في أحلك اللحظات.',
        detailEn: 'The Prophet ﷺ entrusted Ali with returning Makkan deposits safely after departing on the Hijrah.',
        sourceAr: 'سيرة ابن هشام · البداية والنهاية',
        sourceEn: 'Sirat Ibn Hisham',
      },
      {
        id: 'al-2',
        artKind: 'carved_minbar',
        eraLabelAr: '7 هـ · خيبر',
        eraLabelEn: '7 AH · Khaybar',
        titleAr: 'راية الصدق في خيبر',
        titleEn: 'Banner of Khaybar',
        captionAr: 'رمز الثبات والقيادة المبشرة بالفتح في الصحيحين.',
        captionEn: 'An emblem of steadfast courage praised in both Sahih collections.',
        detailAr: 'أعطاه النبي ﷺ الراية يوم خيبر ففتح الله على يديه، وتواترت القصة في البخاري ومسلم.',
        detailEn: 'The Prophet ﷺ entrusted the banner to Ali at Khaybar as attested in both Sahih al-Bukhari and Sahih Muslim.',
        sourceAr: 'صحيح البخاري · صحيح مسلم',
        sourceEn: 'Bukhari & Muslim',
      },
      {
        id: 'al-3',
        artKind: 'justice_scales',
        eraLabelAr: 'العهد المدني',
        eraLabelEn: 'Madinan Era',
        titleAr: 'القضاء والفصل بالبصيرة',
        titleEn: 'Discerning Judgment',
        captionAr: 'ميزان العدل يضبط القضاء بين الناس بالحجة.',
        captionEn: 'Scales representing evidence-based, impartial rulings.',
        detailAr: 'عرف الصحابة لعلي رضي الله عنه رجاحة عقله وبصره في حلّ القضايا المعضلة.',
        detailEn: 'Companions consistently sought Ali’s insight in complex disputes and questions of law.',
        sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي)',
        sourceEn: 'Sahih al-Bukhari',
      },
      {
        id: 'al-4',
        artKind: 'bayah_hands',
        eraLabelAr: '35 هـ / 656 م',
        eraLabelEn: '35 AH / 656 CE',
        titleAr: 'بيعة الكوفة والمدينة',
        titleEn: 'Stewardship in Turbulent Times',
        captionAr: 'تجديد العهد على إقامة الحق وصون الأمانة.',
        captionEn: 'Clasped hands renewing commitment to law and restraint.',
        detailAr: 'قبل علي الخلافة صوناً لوحدة الأمة واستقرارها وسط ظروف بالغة الصعوبة.',
        detailEn: 'Ali accepted responsibility in 35 AH to steady the community during a time of severe crisis.',
        sourceAr: 'تاريخ الطبري',
        sourceEn: 'Tarikh al-Tabari',
      },
      {
        id: 'al-5',
        artKind: 'dome_minaret',
        eraLabelAr: '36 – 40 هـ · الكوفة',
        eraLabelEn: '36 – 40 AH · Kufa',
        titleAr: 'حاضرة الكوفة ومدرسة الفقه',
        titleEn: 'Kufa & Center of Jurisprudence',
        captionAr: 'أقواس ومساجد الكوفة مهد حلقات العلم والقضاء.',
        captionEn: 'Arches and courtyards of Kufa, heart of early legal learning.',
        detailAr: 'ازدهرت الكوفة بحلقات القراءات والفقه التي أسست لمدارس علمية كبرى لاحقاً.',
        detailEn: 'Kufa matured into a celebrated center of Quranic recitation and jurisprudence.',
        sourceAr: 'تاريخ الطبري · البداية والنهاية',
        sourceEn: 'Tarikh al-Tabari',
      },
      {
        id: 'al-6',
        artKind: 'mushaf_golden',
        isQuran: true,
        crop: 'object-center',
        eraLabelAr: '40 هـ / 661 م',
        eraLabelEn: '40 AH / 661 CE',
        titleAr: 'ختام العهد الراشدي',
        titleEn: 'Close of the Rashidun Era',
        captionAr: 'سطور ذهبية منقوشة تجسّد بقاء المنهج والرسالة.',
        captionEn: 'Luminous golden lines symbolizing the enduring scriptural legacy.',
        detailAr: 'استُشهد في رمضان سنة 40 هـ، فاختتمت بوفاته حقبة الخلافة الراشدة النموذجية.',
        detailEn: 'Martyred in Ramadan 40 AH, his passing closed the exemplary Rashidun era.',
        sourceAr: 'البداية والنهاية لابن كثير',
        sourceEn: 'Al-Bidaya wa’l-Nihaya',
      },
    ],
    timeline: [
      { yearAr: '23 ق.هـ', yearEn: '23 BH', titleAr: 'المولد في مكة', titleEn: 'Birth in Makkah', descAr: 'تربّى في بيت النبوة صغيراً.', descEn: 'Raised in the prophetic household.', sourceAr: 'سيرة ابن هشام', sourceEn: 'Ibn Hisham' },
      { yearAr: '1 هـ', yearEn: '1 AH', titleAr: 'أداء الأمانات والهجرة', titleEn: 'Returning Trusts & Hijrah', descAr: 'ردّ ودائع أهل مكة ثم لحق بالنبي ﷺ.', descEn: 'Returned Makkan trusts and followed to Madinah.', sourceAr: 'سيرة ابن هشام', sourceEn: 'Ibn Hisham' },
      { yearAr: '7 هـ', yearEn: '7 AH', titleAr: 'فتح خيبر', titleEn: 'Khaybar', descAr: 'حمل الراية وفتح الله على يديه.', descEn: 'Carried the banner at Khaybar.', sourceAr: 'صحيح البخاري ومسلم', sourceEn: 'Bukhari & Muslim' },
      { yearAr: '9 هـ', yearEn: '9 AH', titleAr: 'حديث المنزلة بتبوك', titleEn: 'Tabuk Narration', descAr: 'خلف النبي ﷺ على أهله بالمدينة.', descEn: 'Remained as steward in Madinah during Tabuk.', sourceAr: 'صحيح البخاري ومسلم', sourceEn: 'Bukhari & Muslim' },
      { yearAr: '35 هـ', yearEn: '35 AH', titleAr: 'تولي الخلافة والانتقال للكوفة', titleEn: 'Caliphate & Move to Kufa', descAr: 'رابع الخلفاء الراشدين ومقرّه الكوفة.', descEn: 'Became fourth Caliph; centered governance in Kufa.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { yearAr: '40 هـ', yearEn: '40 AH', titleAr: 'الاستشهاد في رمضان', titleEn: 'Martyrdom in Ramadan', descAr: 'طُعن وهو خارج إلى صلاة الفجر بالكوفة.', descEn: 'Martyred en route to dawn prayer in Kufa.', sourceAr: 'البداية والنهاية', sourceEn: 'Al-Bidaya wa’l-Nihaya' },
    ],
    quiz: {
      questionAr: 'ما المدينة التي اتخذها علي بن أبي طالب رضي الله عنه مقراً لإدارة الخلافة؟',
      questionEn: 'Which city did Ali ibn Abi Talib choose as his administrative capital?',
      optionsAr: ['دمشق', 'الكوفة', 'الفسطاط', 'البصرة'],
      optionsEn: ['Damascus', 'Kufa', 'Fustat', 'Basra'],
      answerIndex: 1,
      explanationAr: 'انتقل علي رضي الله عنه إلى الكوفة سنة 36 هـ لتوسط موقعها بين الأقاليم الشرقية والشامية.',
      explanationEn: 'Ali moved his administrative center to Kufa in 36 AH due to its central location across the eastern and Levantine provinces.',
      sourceAr: 'تاريخ الطبري · البداية والنهاية',
      sourceEn: 'Tarikh al-Tabari',
    },
  },

  // ─────────────────── 5. HOUSE OF WISDOM (BAGHDAD) ───────────────────
  {
    id: 'house-of-wisdom',
    branchId: 'golden_age',
    order: 5,
    titleAr: 'بيت الحكمة وبغداد',
    titleEn: 'House of Wisdom & Baghdad',
    epithetAr: 'العصر الذهبي · حركة الترجمة والجبر والفلك',
    epithetEn: 'Golden Age · Translation, Algebra & Astronomy',
    lifespanAr: '145 – 656 هـ / 762 – 1258 م',
    lifespanEn: '145 – 656 AH / 762 – 1258 CE',
    reignOrEraAr: 'ذروتها 198 – 218 هـ (813 – 833 م)',
    reignOrEraEn: 'Peak 198 – 218 AH (813 – 833 CE)',
    capitalAr: 'بغداد · دار السلام',
    capitalEn: 'Baghdad · City of Peace',
    summaryAr:
      'مركز علمي ومكتبة كبرى ازدهرت في بغداد العباسية، جمعت المخطوطات من اليونانية والفارسية والسريانية والهندية، وأنجبت علوم الجبر والخوارزميات والترجمة الدقيقة.',
    summaryEn:
      'A premier library and scholarly institute in Abbasid Baghdad that gathered manuscripts across Greek, Persian, Syriac, and Indian traditions, nurturing algebra, algorithms, and precision astronomy.',
    heroArt: 'golden_observatory',
    keyStatsAr: [
      { label: 'التأسيس', value: 'القرن الثاني هـ' },
      { label: 'أبرز علم', value: 'الجبر والمقابلة' },
      { label: 'المرجع', value: 'الفهرست لابن النديم' },
    ],
    keyStatsEn: [
      { label: 'Founded', value: '2nd c. AH / 8th c. CE' },
      { label: 'Landmark', value: 'Algebra & Astronomy' },
      { label: 'Source', value: 'Al-Fihrist (Ibn al-Nadim)' },
    ],
    bioTabs: [
      {
        id: 'origins',
        labelAr: 'النشأة والتأسيس',
        labelEn: 'Origins & Founding',
        headingAr: 'من مدينة المنصور المدورة إلى خزانة الحكمة',
        headingEn: 'From the Round City to the treasury of wisdom',
        bodyAr:
          'أسس أبو جعفر المنصور بغداد سنة 145 هـ على دجلة، ثم ازدهرت خزانة الحكمة في عهد هارون الرشيد وتوسعت في عهد المأمون لتغدو مركزاً عالمياً للترجمة والبحث والتأليف.',
        bodyEn:
          'Founded by al-Mansur in 145 AH along the Tigris, Baghdad’s scholarly archive expanded under Harun al-Rashid and flourished under al-Ma’mun into a cosmopolitan center of research and translation.',
        pointsAr: [
          'صناعة الورق في بغداد يسّرت نسخ آلاف المخطوطات.',
          'اجتماع علماء من لغات وديانات متعددة لخدمة المعرفة.',
          'إنشاء مرصد الشماسية لقياس محيط الأرض والميل الكلي.',
        ],
        pointsEn: [
          'Paper manufacturing transformed book production and preservation.',
          'Scholars across linguistic and cultural backgrounds collaborated freely.',
          'The Shammasiyyah observatory measured astronomical parameters.',
        ],
        sourceAr: 'الفهرست لابن النديم · تاريخ بغداد للخطيب البغدادي',
        sourceEn: 'Al-Fihrist (Ibn al-Nadim) · Tarikh Baghdad',
      },
      {
        id: 'scholars',
        labelAr: 'أبرز العلماء',
        labelEn: 'Key Scholars',
        headingAr: 'الخوارزمي وبنو موسى وحنين بن إسحاق',
        headingEn: 'Al-Khwarizmi, Banu Musa & Hunayn',
        bodyAr:
          'برع محمد بن موسى الخوارزمي في وضع علم الجبر والمقابلة والزيج الهندي، وقاد حنين بن إسحاق مدرسة الترجمة الطبية، وصمم بنو موسى آلات ميكانيكية بديعة.',
        bodyEn:
          'Muhammad ibn Musa al-Khwarizmi formalized algebra and planetary tables; Hunayn ibn Ishaq elevated medical translation; and the Banu Musa brothers engineered ingenious mechanical devices.',
        pointsAr: [
          'كتاب المختصر في حساب الجبر والمقابلة للخوارزمي.',
          'كتاب الحيل لبني موسى بن شاكر.',
          'ترجمة أصول إقليدس وجالينوس إلى العربية الفصيحة.',
        ],
        pointsEn: [
          'Al-Khwarizmi’s foundational treatise on Algebra.',
          'The Banu Musa Book of Ingenious Devices.',
          'Accurate Arabic editions of Euclid, Ptolemy, and Galen.',
        ],
        sourceAr: 'الفهرست لابن النديم · عيون الأنباء لابن أبي أصيبعة',
        sourceEn: 'Al-Fihrist · Uyun al-Anba’',
      },
      {
        id: 'hadith',
        labelAr: 'فضل العلم',
        labelEn: 'Virtue of Knowledge',
        headingAr: 'الدافع النبوي لطلب العلم النافع',
        headingEn: 'Prophetic inspiration for beneficial knowledge',
        bodyAr:
          'استمد علماء الحضارة الإسلامية شغفهم بالتدوين والتحقيق من النصوص الشرعية الصحيحة التي تحضّ على طلب العلم النافع وتيسّر طريقه.',
        bodyEn:
          'Scholars drew enduring motivation from verified prophetic teachings honoring the pursuit of beneficial knowledge.',
        pointsAr: [
          'حديث «من سلك طريقاً يلتمس فيه علماً...» — صحيح مسلم.',
          'حديث «علم يُنتفع به» — صحيح مسلم.',
        ],
        pointsEn: [
          '“Whoever treads a path seeking knowledge...” — Sahih Muslim.',
          '“Beneficial knowledge” as an enduring charity — Sahih Muslim.',
        ],
        quoteAr: '«مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ.»',
        quoteEn: '“Whoever takes a path in search of knowledge, Allah makes easy for him a path to Paradise.”',
        sourceAr: 'صحيح مسلم (كتاب الذكر والدعاء · كتاب الوصية)',
        sourceEn: 'Sahih Muslim (Kitab al-Dhikr & Kitab al-Wasiyya)',
      },
      {
        id: 'method',
        labelAr: 'المنهج العلمي',
        labelEn: 'Scholarly Method',
        headingAr: 'المقابلة والتحقق والتجربة',
        headingEn: 'Collation, critique & observation',
        bodyAr:
          'لم يكتفِ علماء بغداد بنقل النصوص، بل قارنوها بالمشاهدة والرصد الدقيق، واستبدلوا الأخطاء الموروثة بحسابات مصححة وجداول موثقة.',
        bodyEn:
          'Rather than merely copying older manuscripts, Baghdadi scholars compared claims against fresh observations, refining mathematical tables and correcting inherited errors.',
        pointsAr: [
          'مقارنة أكثر من نسخة يونانية قبل اعتماد الترجمة.',
          'رصد طول درجة خط الزوال في سهل سنجار.',
          'تحويل الحساب إلى نظام عشري واضح بالأرقام الهندية-العربية.',
        ],
        pointsEn: [
          'Cross-checking multiple source manuscripts prior to translation.',
          'Field measurements of a terrestrial degree across the Sinjar plain.',
          'Spreading the decimal positional system and zero.',
        ],
        sourceAr: 'وفيات الأعيان لابن خلكان · الفهرست',
        sourceEn: 'Wafayat al-A’yan · Al-Fihrist',
      },
      {
        id: 'legacy',
        labelAr: 'الإرث العالمي',
        labelEn: 'Global Legacy',
        headingAr: 'من بغداد إلى العلوم الحديثة',
        headingEn: 'From Baghdad to modern science',
        bodyAr:
          'أعطى اسم الخوارزمي للعالم مصطلح «الخوارزمية» (Algorithm)، ومصطلح «الجبر» (Algebra)، وانتقلت المؤلفات العلمية لاحقاً عبر الأندلس وصقلية إلى جامعات أوروبا.',
        bodyEn:
          'From Baghdad came terms still used worldwide—algebra and algorithm—while translated scholarly works later moved via Al-Andalus and Sicily into European universities.',
        pointsAr: [
          'انتقال العلوم الفلكية والطبية عبر قرطبة وطليطلة.',
          'حفظ نصوص كلاسيكية نادرة من الضياع.',
          'تأسيس تقاليد المكتبات العامة والوقف التعليمي.',
        ],
        pointsEn: [
          'Transmission through Cordoba and Toledo.',
          'Preservation of classical treatises for humanity.',
          'Pioneering public library endowments.',
        ],
        sourceAr: 'الفهرست لابن النديم · تاريخ العلوم عند العرب',
        sourceEn: 'Al-Fihrist (Ibn al-Nadim)',
      },
    ],
    panels: [
      {
        id: 'hw-1',
        artKind: 'dome_minaret',
        eraLabelAr: '145 هـ / 762 م',
        eraLabelEn: '145 AH / 762 CE',
        titleAr: 'بغداد · مدينة السلام',
        titleEn: 'Baghdad · City of Peace',
        captionAr: 'قباب ومآذن تشرف على ضفاف نهر دجلة.',
        captionEn: 'Vaulted domes rising beside the banks of the Tigris.',
        detailAr: 'اختير موقع بغداد على تقاطع طرق القوافل والممرات النهرية لتكون حاضرة للعلم والتجارة.',
        detailEn: 'Baghdad’s strategic placement along river and caravan routes nurtured scholarly exchange.',
        sourceAr: 'تاريخ بغداد للخطيب البغدادي',
        sourceEn: 'Tarikh Baghdad',
      },
      {
        id: 'hw-2',
        artKind: 'golden_observatory',
        eraLabelAr: '200 هـ / 815 م',
        eraLabelEn: '200 AH / 815 CE',
        titleAr: 'قاعة الأرصاد والفلك',
        titleEn: 'The Observatory Hall',
        captionAr: 'ذات الحلق والإسطرلاب النحاسي تحت قبة بيت الحكمة.',
        captionEn: 'Brass armillary sphere and astrolabe beneath the vaulted observatory.',
        detailAr: 'استُخدمت الأجهزة النحاسية الدقيقة لرصد حركة الشمس والقمر وحساب أوقات الصلاة والمواسم.',
        detailEn: 'Precision brass instruments tracked solar and lunar motion for astronomical tables.',
        sourceAr: 'الفهرست لابن النديم',
        sourceEn: 'Al-Fihrist',
      },
      {
        id: 'hw-3',
        artKind: 'scribe_scroll',
        eraLabelAr: 'القرن الثالث هـ',
        eraLabelEn: '3rd c. AH / 9th c. CE',
        titleAr: 'الترجمة وصناعة الورق',
        titleEn: 'Translation & Paper Crafts',
        captionAr: 'رقاع ومجلدات مرصوفة بخطوط حبر أفقية نظيفة.',
        captionEn: 'Manuscript scrolls lined cleanly with horizontal ink lines.',
        detailAr: 'أسهمت مصانع الورق البغدادية في توسيع المكتبات العامة وإتاحة المؤلفات لطلبة العلم.',
        detailEn: 'Paper mills lowered manuscript costs and fueled thriving libraries and book markets.',
        sourceAr: 'الفهرست لابن النديم',
        sourceEn: 'Al-Fihrist',
      },
      {
        id: 'hw-4',
        artKind: 'justice_scales',
        eraLabelAr: 'حساب الجبر',
        eraLabelEn: 'Founding Algebra',
        titleAr: 'معادلات الموازنة والمقابلة',
        titleEn: 'Equations of Balance',
        captionAr: 'الميزان يرمز لتكافؤ طرفي المعادلة في علم الجبر.',
        captionEn: 'Balanced scales symbolizing algebraic equilibrium.',
        detailAr: 'قدّم الخوارزمي حلولاً منهجية للمعادلات الخطية والتربيعية بلغة واضحة تطبيقية.',
        detailEn: 'Al-Khwarizmi laid out systematic rules for solving linear and quadratic equations.',
        sourceAr: 'المختصر في حساب الجبر والمقابلة',
        sourceEn: 'Compendious Book on Algebra',
      },
      {
        id: 'hw-5',
        artKind: 'bimaristan_vials',
        eraLabelAr: 'الطب والصيدلة',
        eraLabelEn: 'Medicine & Pharmacy',
        titleAr: 'بيمارستانات بغداد',
        titleEn: 'Hospitals & Apothecary',
        captionAr: 'قوارير زجاجية ونباتات طبية في أجنحة العلاج المجاني.',
        captionEn: 'Glassware and botanical remedies inside public teaching hospitals.',
        detailAr: 'أسس الأطباء أقساماً متخصصة للتعليم السريري والصيدلة وخدمة المرضى مجاناً.',
        detailEn: 'Teaching hospitals united clinical care, pharmacy compounding, and student instruction.',
        sourceAr: 'عيون الأنباء لابن أبي أصيبعة',
        sourceEn: 'Uyun al-Anba’',
      },
      {
        id: 'hw-6',
        artKind: 'seal_lamp',
        eraLabelAr: 'الإرث الباقي',
        eraLabelEn: 'Enduring Legacy',
        titleAr: 'نور الكتب المنسوخة',
        titleEn: 'Light of Preserved Books',
        captionAr: 'مصباح مضيء ومخطوطات عبرت القارات والعصور.',
        captionEn: 'Oil lamp shining beside preserved scholarly codices.',
        detailAr: 'أسهمت مؤلفات بغداد في إرساء قواعد الرياضيات والفلك والطب الحديث.',
        detailEn: 'Baghdadi treatises helped inspire modern mathematics, optics, and astronomy.',
        sourceAr: 'الفهرست لابن النديم',
        sourceEn: 'Al-Fihrist',
      },
    ],
    timeline: [
      { yearAr: '145 هـ', yearEn: '145 AH', titleAr: 'بناء بغداد', titleEn: 'Founding of Baghdad', descAr: 'وضع الخليفة المنصور حجر الأساس للمدينة المدورة.', descEn: 'Al-Mansur founded the Round City on the Tigris.', sourceAr: 'تاريخ بغداد', sourceEn: 'Tarikh Baghdad' },
      { yearAr: '170 – 193 هـ', yearEn: '786–809 CE', titleAr: 'توسيع خزانة الحكمة', titleEn: 'Library Expansion', descAr: 'ازدهرت الترجمة وجمع المخطوطات في عهد الرشيد.', descEn: 'Expansion of archival collection under Harun al-Rashid.', sourceAr: 'الفهرست', sourceEn: 'Al-Fihrist' },
      { yearAr: '205 هـ', yearEn: '820 CE', titleAr: 'كتاب الجبر والمقابلة', titleEn: 'Treatise on Algebra', descAr: 'تأليف الخوارزمي لأول كتاب منهجي في الجبر.', descEn: 'Al-Khwarizmi completes his landmark book on algebra.', sourceAr: 'الفهرست', sourceEn: 'Al-Fihrist' },
      { yearAr: '215 هـ', yearEn: '830 CE', titleAr: 'رصد سهل سنجار', titleEn: 'Sinjar Arc Measurement', descAr: 'قياس طول درجة جغرافية بدقة فائقة.', descEn: 'Field measurement of a meridian degree.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { yearAr: '377 هـ', yearEn: '987 CE', titleAr: 'الفهرست لابن النديم', titleEn: 'Ibn al-Nadim’s Al-Fihrist', descAr: 'توثيق شامل للكتب والعلماء والترجمات.', descEn: 'Encyclopedic catalog of scholars and books.', sourceAr: 'الفهرست', sourceEn: 'Al-Fihrist' },
      { yearAr: '656 هـ', yearEn: '1258 CE', titleAr: 'نهاية الخلافة العباسية ببغداد', titleEn: 'Fall of Baghdad', descAr: 'بقي إرث العلم حياً في حواضر الأندلس والشام ومصر.', descEn: 'Scholarly traditions lived on in Cairo, Damascus, and Al-Andalus.', sourceAr: 'البداية والنهاية', sourceEn: 'Al-Bidaya wa’l-Nihaya' },
    ],
    quiz: {
      questionAr: 'من العالم الذي وضع كتاب «المختصر في حساب الجبر والمقابلة» في بغداد؟',
      questionEn: 'Which scholar authored the foundational treatise on Algebra in Baghdad?',
      optionsAr: ['ابن الهيثم', 'محمد بن موسى الخوارزمي', 'أبو القاسم الزهراوي', 'الإدريسي'],
      optionsEn: ['Ibn al-Haytham', 'Muhammad ibn Musa al-Khwarizmi', 'Al-Zahrawi', 'Al-Idrisi'],
      answerIndex: 1,
      explanationAr: 'ألّف الخوارزمي كتابه في الجبر في القرن الثالث الهجري ببغداد، ومن اسمه اشتُق مصطلح الخوارزمية (Algorithm).',
      explanationEn: 'Al-Khwarizmi authored his Algebra in 9th-century Baghdad; his name is the origin of the modern term algorithm.',
      sourceAr: 'الفهرست لابن النديم',
      sourceEn: 'Al-Fihrist (Ibn al-Nadim)',
    },
  },

  // ─────────────────── 6. CORDOBA & AL-ANDALUS ───────────────────
  {
    id: 'cordoba',
    branchId: 'golden_age',
    order: 6,
    titleAr: 'قرطبة والأندلس',
    titleEn: 'Cordoba & Al-Andalus',
    epithetAr: 'العصر الذهبي · العمارة والطب والمكتبات',
    epithetEn: 'Golden Age · Architecture, Surgery & Libraries',
    lifespanAr: '138 – 422 هـ / 756 – 1031 م',
    lifespanEn: '138 – 422 AH / 756 – 1031 CE',
    reignOrEraAr: 'ذروتها القرن الرابع هـ / العاشر م',
    reignOrEraEn: 'Peak 4th c. AH / 10th c. CE',
    capitalAr: 'قرطبة · الأندلس',
    capitalEn: 'Cordoba · Al-Andalus',
    summaryAr:
      'حاضرة أندلسية تلاقت فيها الهندسة المعمارية الفريدة مع الطب والجراحة والمكتبات الكبرى، فبرز منها أبو القاسم الزهراوي وابن حزم وعباس بن فرناس.',
    summaryEn:
      'An Andalusian capital where soaring horseshoe arches met pioneering surgical medicine, sprawling libraries, and scholars such as al-Zahrawi and Abbas ibn Firnas.',
    heroArt: 'andalus_arch',
    keyStatsAr: [
      { label: 'المعلم', value: 'جامع قرطبة الكبير' },
      { label: 'الطب', value: 'التصريف للزهراوي' },
      { label: 'المكتبة', value: 'خزانة الحكم المستنصر' },
    ],
    keyStatsEn: [
      { label: 'Landmark', value: 'Great Mosque of Cordoba' },
      { label: 'Medicine', value: 'Al-Tasrif (Al-Zahrawi)' },
      { label: 'Library', value: 'Royal Library of al-Hakam' },
    ],
    bioTabs: [
      {
        id: 'origins',
        labelAr: 'النشأة والعمران',
        labelEn: 'Urban Flowering',
        headingAr: 'عقود مزدوجة وممرات مضاءة وقنوات ماء',
        headingEn: 'Double arches, lanterns & aqueducts',
        bodyAr:
          'تألقت قرطبة بشوارعها المرصوفة وإنارتها الليلية، وبني جامعها الكبير بالأقواس المتناوبة من الحجر الأبيض والطوب الأحمر ليصبح تحفة معمارية خالدة.',
        bodyEn:
          'Cordoba flourished with paved streets, night lanterns, public baths, and its Great Mosque distinguished by rhythmic alternating stone-and-brick horseshoe arches.',
        pointsAr: [
          'قنوات مائية تغذي النوافير والحدائق والبساتين.',
          'مدينة الزهراء نموذجاً للتخطيط الهندسي المتدرج.',
          'ورش الخزف والعاج والخط الأندلسي الرفيع.',
        ],
        pointsEn: [
          'Gravity-fed aqueducts nourishing courtyards and gardens.',
          'Terraced urban geometry at Madinat al-Zahra.',
          'Mastery in ceramics, ivory carving, and Maghribi calligraphy.',
        ],
        sourceAr: 'نفح الطيب للمقري · البيان المغرب لابن عذاري',
        sourceEn: 'Nafh al-Tib (al-Maqqari) · Al-Bayan al-Mughrib',
      },
      {
        id: 'medicine',
        labelAr: 'الطب والجراحة',
        labelEn: 'Medicine & Surgery',
        headingAr: 'أبو القاسم الزهراوي وكتاب التصريف',
        headingEn: 'Al-Zahrawi & Kitab al-Tasrif',
        bodyAr:
          'جمع الزهراوي في موسوعته الطبية ثلاثين مقالة، وشرح فيها أدوات الجراحة والخيوط الطبية والتجبير الدقيق، وبقي مرجعاً يُدرّس قروناً في الشرق وأوروبا.',
        bodyEn:
          'Al-Zahrawi’s thirty-volume Al-Tasrif detailed surgical instruments, suturing methods, and orthopedic setting, serving as a medical reference across continents for centuries.',
        pointsAr: [
          'رسم وشرح مئات الأدوات الجراحية الدقيقة.',
          'التنبيه على أهمية التشريح والتعقيم والرفق بالمريض.',
          'ترجمة كتاب التصريف إلى اللاتينية في طليطلة.',
        ],
        pointsEn: [
          'Illustrated descriptions of hundreds of surgical tools.',
          'Emphasis on anatomy, gentle technique, and patient care.',
          'Translated into Latin at Toledo and taught in European universities.',
        ],
        sourceAr: 'التصريف لمن عجز عن التأليف · عيون الأنباء',
        sourceEn: 'Kitab al-Tasrif · Uyun al-Anba’',
      },
      {
        id: 'libraries',
        labelAr: 'المكتبات والعلم',
        labelEn: 'Libraries & Learning',
        headingAr: 'سوق الكتب والنسّاخات في قرطبة',
        headingEn: 'Vibrant scriptoria & book markets',
        bodyAr:
          'حرص أهل قرطبة على اقتناء الكتب والمخطوطات، وعملت عشرات الكاتبات والنساخات في نسخ المصاحف وكتب الأدب والعلم بدقة وجمال.',
        bodyEn:
          'Cordoba fostered an extraordinary book culture where skilled scribes—including accomplished women copyists—preserved Quranic manuscripts and scholarly texts.',
        pointsAr: [
          'توثيق لبنى القرطبية كاتبةً وأديبةً مرموقة.',
          'فهارس منظمة لمقتنيات مكتبة قصر قرطبة.',
          'رحلات علمية منتظمة بين الأندلس والقاهرة ودمشق وبغداد.',
        ],
        pointsEn: [
          'Lubna of Cordoba remembered for scholarship and copying.',
          'Systematic cataloging inside the palace library.',
          'Regular scholarly travel linking Cordoba with Cairo, Damascus, and Baghdad.',
        ],
        sourceAr: 'الصلة لابن بشكوال · نفح الطيب للمقري',
        sourceEn: 'Al-Silah (Ibn Bashkuwal) · Nafh al-Tib',
      },
      {
        id: 'hadith',
        labelAr: 'الآداب والعلم',
        labelEn: 'Ethics & Learning',
        headingAr: 'العلم النافع والصدقة الجارية',
        headingEn: 'Beneficial knowledge & lasting charity',
        bodyAr:
          'ارتبطت الأوقاف المعمارية والعلمية في الأندلس بسُنة الصدقة الجارية والعلم الذي يُنتفع به بعد رحيل صاحبه، كما ثبت في صحيح مسلم.',
        bodyEn:
          'Public libraries, schools, and water endowments in Al-Andalus drew on the prophetic ethos of enduring charity and beneficial knowledge recorded in Sahih Muslim.',
        pointsAr: [
          'حديث انقطاع العمل إلا من ثلاث — صحيح مسلم (كتاب الوصية).',
        ],
        pointsEn: [
          'Hadith of the three lasting deeds — Sahih Muslim (Kitab al-Wasiyya).',
        ],
        quoteAr: '«إِذَا مَاتَ الْإِنْسَانُ انْقَطَعَ عَمَلُهُ إِلَّا مِنْ ثَلَاثَةٍ: إِلَّا مِنْ صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ.»',
        quoteEn: '“When a person dies, their deeds cease except for three: ongoing charity, beneficial knowledge, or a righteous child who prays for them.”',
        sourceAr: 'صحيح مسلم (كتاب الوصية)',
        sourceEn: 'Sahih Muslim (Kitab al-Wasiyya)',
      },
      {
        id: 'legacy',
        labelAr: 'الأثر التاريخي',
        labelEn: 'Enduring Legacy',
        headingAr: 'جسر المعرفة بين المشرق وأوروبا',
        headingEn: 'Bridge of learning between East & Europe',
        bodyAr:
          'قدّمت الأندلس نموذجاً ملهماً في التخطيط العمراني والفنون الهندسية والزراعة المروية، وانتقلت من خلال مراكز الترجمة فيها علوم الطب والفلك والفلسفة إلى القارة الأوروبية.',
        bodyEn:
          'Al-Andalus pioneered irrigated gardens, hydraulic engineering, and geometric design, bridging classical and Islamic science into medieval Europe.',
        pointsAr: [
          'نظم الري والنواعير وتطوير الزراعة الأندلسية.',
          'أثر الأقواس والزخارف الأندلسية في العمارة اللاحقة.',
          'استمرار ذكرى قرطبة كحاضرة منيرة للعلم والكتاب.',
        ],
        pointsEn: [
          'Hydraulic water wheels and botanical agronomy.',
          'Architectural resonance across Mediterranean heritage.',
          'Lasting legacy of libraries and public beauty.',
        ],
        sourceAr: 'نفح الطيب للمقري',
        sourceEn: 'Nafh al-Tib (al-Maqqari)',
      },
    ],
    panels: [
      {
        id: 'co-1',
        artKind: 'andalus_arch',
        eraLabelAr: 'قرطبة · القرن 4 هـ',
        eraLabelEn: 'Cordoba · 10th c. CE',
        titleAr: 'عقود الفناء الأندلسي',
        titleEn: 'Courtyard of Alternating Arches',
        captionAr: 'أقواس حدوة الفرس المتناوبة وفوانيس المساء.',
        captionEn: 'Alternating horseshoe arches and hanging brass lanterns at dusk.',
        detailAr: 'يجسّد فناء قرطبة إيقاع الهندسة والنور والماء في العمارة الأندلسية.',
        detailEn: 'The courtyard reflects the harmony of proportion, filtered light, and reflective water.',
        sourceAr: 'نفح الطيب للمقري',
        sourceEn: 'Nafh al-Tib',
      },
      {
        id: 'co-2',
        artKind: 'noria_wheel',
        eraLabelAr: 'وادي الكبير',
        eraLabelEn: 'Guadalquivir',
        titleAr: 'النواعير وهندسة المياه',
        titleEn: 'Water Wheels & Hydraulics',
        captionAr: 'ناعورة خشبية ترفع المياه إلى البساتين المروية.',
        captionEn: 'Timber noria lifting river water to terraced orchards.',
        detailAr: 'ابتكر مهندسو الأندلس نظم ري دقيقة أحالت السهول إلى حدائق غنّاء.',
        detailEn: 'Andalusian engineers built aqueducts and norias sustaining fertile gardens year-round.',
        sourceAr: 'نفح الطيب للمقري',
        sourceEn: 'Nafh al-Tib',
      },
      {
        id: 'co-3',
        artKind: 'bimaristan_vials',
        eraLabelAr: 'الزهراوي · 404 هـ',
        eraLabelEn: 'Al-Zahrawi · 1013 CE',
        titleAr: 'موسوعة التصريف الطبية',
        titleEn: 'Al-Tasrif & Surgical Craft',
        captionAr: 'قوارير ومواد طبية دقيقة في مشافي قرطبة.',
        captionEn: 'Prepared apothecary vessels reflecting clinical care in Cordoba.',
        detailAr: 'قدّم الزهراوي منهجاً جراحياً متقدماً وأدوات مرسومة بإتقان.',
        detailEn: 'Al-Zahrawi compiled thirty medical volumes detailing surgical tools and healing methods.',
        sourceAr: 'كتاب التصريف للزهراوي',
        sourceEn: 'Kitab al-Tasrif',
      },
      {
        id: 'co-4',
        artKind: 'scribe_scroll',
        crop: 'object-center',
        eraLabelAr: 'خزانة الكتب',
        eraLabelEn: 'Royal Scriptoria',
        titleAr: 'مهارة النسخ والتجليد',
        titleEn: 'Copyists & Bookbinding',
        captionAr: 'صفحات مرقّمة بخطوط أفقية نظيفة ومجلدات متقنة.',
        captionEn: 'Parchment sheets drafted with clean horizontal ink lines.',
        detailAr: 'ازدهرت في قرطبة دور النسخ التي حافظت على التراث العلمي والأدبي.',
        detailEn: 'Thriving scriptoria safeguarded classical and Andalusian texts across generations.',
        sourceAr: 'الصلة لابن بشكوال',
        sourceEn: 'Al-Silah',
      },
      {
        id: 'co-5',
        artKind: 'golden_observatory',
        crop: 'object-bottom',
        eraLabelAr: 'الإسطرلاب والخرائط',
        eraLabelEn: 'Astrolabes & Charts',
        titleAr: 'دقة الفلك والمساحة',
        titleEn: 'Astronomy & Cartography',
        captionAr: 'أدوات نحاسية تحدد المواقيت والاتجاهات بدقة.',
        captionEn: 'Brass instruments calculating coordinates and celestial paths.',
        detailAr: 'تقدّمت صناعة الإسطرلابات الأندلسية فانتشرت في حواضر المتوسط.',
        detailEn: 'Andalusian astrolabe makers crafted instruments prized throughout the Mediterranean.',
        sourceAr: 'نزهة المشتاق للإدريسي',
        sourceEn: 'Nuzhat al-Mushtaq',
      },
      {
        id: 'co-6',
        artKind: 'andalus_arch',
        crop: 'object-bottom',
        eraLabelAr: 'إرث المتوسط',
        eraLabelEn: 'Mediterranean Legacy',
        titleAr: 'النافورة وسكون الليل',
        titleEn: 'Lanterns Over Marble Water',
        captionAr: 'انعاكس الفوانيس على بركة الرخام في فناء قرطبة.',
        captionEn: 'Lantern light mirrored in the quiet marble basin.',
        detailAr: 'خلّدت قرطبة ذكراها كإحدى أرقى مدن العلم والعمارة في التاريخ.',
        detailEn: 'Cordoba endures as a luminous milestone of scholarship and architectural harmony.',
        sourceAr: 'نفح الطيب للمقري',
        sourceEn: 'Nafh al-Tib',
      },
    ],
    timeline: [
      { yearAr: '169 هـ', yearEn: '785 CE', titleAr: 'تأسيس جامع قرطبة', titleEn: 'Great Mosque Begun', descAr: 'بداية تشييد العقود المزدوجة المميزة.', descEn: 'Construction started on the iconic double-arched hall.', sourceAr: 'البيان المغرب', sourceEn: 'Al-Bayan al-Mughrib' },
      { yearAr: '262 هـ', yearEn: '875 CE', titleAr: 'تجربة عباس بن فرناس', titleEn: 'Ibn Firnas Gliding Attempt', descAr: 'رائد الهندسة والمخترعات في قرطبة.', descEn: 'Celebrated polymath and early aviation experimenter.', sourceAr: 'نفح الطيب', sourceEn: 'Nafh al-Tib' },
      { yearAr: '325 هـ', yearEn: '936 CE', titleAr: 'بناء مدينة الزهراء', titleEn: 'Madinat al-Zahra', descAr: 'مجمع قصور وحدائق متدرجة غرب قرطبة.', descEn: 'Terraced architectural estate outside Cordoba.', sourceAr: 'نفح الطيب', sourceEn: 'Nafh al-Tib' },
      { yearAr: '350 – 366 هـ', yearEn: '961–976 CE', titleAr: 'ازدهار مكتبة الحكم', titleEn: 'Library of al-Hakam II', descAr: 'جمع مئات الآلاف من المجلدات والفهارس.', descEn: 'Royal collection cataloged by dedicated scribes.', sourceAr: 'نفح الطيب', sourceEn: 'Nafh al-Tib' },
      { yearAr: '390 هـ', yearEn: '1000 CE', titleAr: 'كتاب التصريف للزهراوي', titleEn: 'Al-Tasrif Completed', descAr: 'موسوعة طبية وجراحية مؤثرة عالمياً.', descEn: 'Thirty-volume surgical and medical encyclopedia.', sourceAr: 'كتاب التصريف', sourceEn: 'Kitab al-Tasrif' },
      { yearAr: '548 هـ', yearEn: '1154 CE', titleAr: 'نزهة المشتاق للإدريسي', titleEn: 'Al-Idrisi’s World Atlas', descAr: 'أشهر خريطة جغرافية في العصر الوسيط.', descEn: 'Landmark geographic atlas produced in Palermo.', sourceAr: 'نزهة المشتاق', sourceEn: 'Nuzhat al-Mushtaq' },
    ],
    quiz: {
      questionAr: 'ما اسم الموسوعة الطبية الجراحية الشهيرة التي ألّفها أبو القاسم الزهراوي في الأندلس؟',
      questionEn: 'What is the title of the renowned surgical encyclopedia written by al-Zahrawi?',
      optionsAr: ['المناظر', 'التصريف لمن عجز عن التأليف', 'الفهرست', 'الخراج'],
      optionsEn: ['Kitab al-Manazir', 'Kitab al-Tasrif', 'Al-Fihrist', 'Kitab al-Kharaj'],
      answerIndex: 1,
      explanationAr: 'جمع الزهراوي خبرته الطبية والجراحية في كتاب «التصريف لمن عجز عن التأليف» المكوّن من ثلاثين مقالة.',
      explanationEn: 'Al-Zahrawi compiled his clinical and surgical knowledge in the thirty-volume Kitab al-Tasrif.',
      sourceAr: 'عيون الأنباء في طبقات الأطباء',
      sourceEn: 'Uyun al-Anba’',
    },
  },

  // ─────────────────── 7. OPTICS & OBSERVATORIES ───────────────────
  {
    id: 'optics-observatories',
    branchId: 'golden_age',
    order: 7,
    titleAr: 'البصريات والمراصد',
    titleEn: 'Optics & Observatories',
    epithetAr: 'العصر الذهبي · ابن الهيثم والتجربة العلمية',
    epithetEn: 'Golden Age · Ibn al-Haytham & Experimental Optics',
    lifespanAr: '354 – 430 هـ / 965 – 1040 م',
    lifespanEn: '354 – 430 AH / 965 – 1040 CE',
    reignOrEraAr: 'القرن الخامس هـ / الحادي عشر م',
    reignOrEraEn: '5th c. AH / 11th c. CE',
    capitalAr: 'البصرة والقاهرة',
    capitalEn: 'Basra & Cairo',
    summaryAr:
      'ثورة معرفية قادها الحسن بن الهيثم في كتابه «المناظر»، أثبت فيها بالتجربة المظلمة (القُمرة) أن الإبصار يحدث بدخول الضوء المنعكس إلى العين، ووضع أُسس المنهج التجريبي.',
    summaryEn:
      'Led by al-Hasan ibn al-Haytham’s Book of Optics, this movement demonstrated via the camera obscura that vision occurs when light enters the eye, pioneering controlled experimental verification.',
    heroArt: 'golden_observatory',
    heroCrop: 'object-top',
    keyStatsAr: [
      { label: 'الكتاب المؤسس', value: 'كتاب المناظر' },
      { label: 'الابتكار', value: 'البيت المظلم (القُمرة)' },
      { label: 'المنهج', value: 'الملاحظة والتجربة' },
    ],
    keyStatsEn: [
      { label: 'Treatise', value: 'Book of Optics' },
      { label: 'Experiment', value: 'Camera Obscura' },
      { label: 'Method', value: 'Empirical Testing' },
    ],
    bioTabs: [
      {
        id: 'origins',
        labelAr: 'النشأة والمنهج',
        labelEn: 'Origins & Method',
        headingAr: 'من البصرة إلى القاهرة في طلب الحقيقة',
        headingEn: 'From Basra to Cairo in pursuit of proof',
        bodyAr:
          'وُلد الحسن بن الهيثم في البصرة وعاش طويلاً في القاهرة قريباً من الجامع الأزهر، مكرساً حياته للرياضيات والهندسة والبصريات وتصحيح الفرضيات القديمة بالتجربة المنضبطة.',
        bodyEn:
          'Born in Basra and working extensively in Cairo near al-Azhar, Ibn al-Haytham dedicated his life to geometry, astronomy, and testing inherited claims through rigorous experiments.',
        pointsAr: [
          'أثبت أن الضوء يسير في خطوط مستقيمة.',
          'شرح انعكاس الضوء وانكساره باستخدام العدسات والمرايا.',
          'دعا إلى نقد المسلّمات بالبرهان الرياضي والتجربة.',
        ],
        pointsEn: [
          'Demonstrated rectilinear propagation of light.',
          'Analyzed reflection and refraction through mirrors and lenses.',
          'Advocated questioning assumptions via reproducible tests.',
        ],
        sourceAr: 'كتاب المناظر لابن الهيثم · عيون الأنباء',
        sourceEn: 'Kitab al-Manazir · Uyun al-Anba’',
      },
      {
        id: 'camera',
        labelAr: 'القُمرة والعدسات',
        labelEn: 'Camera Obscura',
        headingAr: 'اختراع البيت المظلم وتصحيح نظرية الإبصار',
        headingEn: 'The darkened chamber & theory of vision',
        bodyAr:
          'برهن ابن الهيثم عبر ثقب صغير في جدار حجرة مظلمة أن الأشعة الضوئية تدخل من الأجسام فتكوّن صورة مقلوبة، مصححاً الفكرة القديمة القائلة بانبعاث الضوء من العين.',
        bodyEn:
          'Using a pinhole in a darkened room (al-bayt al-muzlim / qamara), he showed light entering from external objects produces an inverted image, overturning ancient emission theories.',
        pointsAr: [
          'وصف أجزاء العين وتشريح القرنية والعدسة.',
          'تفسير ظاهرة السراب والشفق الجوي.',
          'مقدمة عملية لتطور الكاميرا والتلسكوب لاحقاً.',
        ],
        pointsEn: [
          'Detailed ocular anatomy including cornea and lens.',
          'Explained atmospheric refraction and twilight duration.',
          'Laid conceptual groundwork for modern cameras and optics.',
        ],
        sourceAr: 'كتاب المناظر لابن الهيثم',
        sourceEn: 'Kitab al-Manazir (Ibn al-Haytham)',
      },
      {
        id: 'observatories',
        labelAr: 'المراصد الكبرى',
        labelEn: 'Major Observatories',
        headingAr: 'من مراغة إلى سمرقند',
        headingEn: 'From Maragheh to Samarkand',
        bodyAr:
          'استمر الشغف بالرصد الفلكي في مراصد متقدمة كمرصد مراغة ومكتبته، ثم مرصد أولغ بك في سمرقند حيث رُصدت آلاف النجوم وحُسب طول السنة الشمسية بدقة مذهلة.',
        bodyEn:
          'Astronomical craftsmanship reached towering precision at the Maragheh observatory and later Ulugh Beg’s observatory in Samarkand, refining planetary tables and star catalogs.',
        pointsAr: [
          'استخدام الإسطرلاب والربعيّات الجدارية الضخمة.',
          'إعداد الأزياج الفلكية الدقيقة.',
        ],
        pointsEn: [
          'Monumental mural sextants and brass astrolabes.',
          'Comprehensive star catalogs and solar year calculations.',
        ],
        sourceAr: 'البداية والنهاية · وفيات الأعيان',
        sourceEn: 'Al-Bidaya wa’l-Nihaya · Wafayat al-A’yan',
      },
      {
        id: 'hadith',
        labelAr: 'الأمانة العلمية',
        labelEn: 'Integrity in Inquiry',
        headingAr: 'التثبّت وطلب العلم النافع',
        headingEn: 'Verification & beneficial knowledge',
        bodyAr:
          'تأسس التحري العلمي على قيمة الأمانة والصدق وطلب العلم النافع الذي حثت عليه السنة الصحيحة في صحيح مسلم.',
        bodyEn:
          'Careful verification reflected the ethical discipline of truthfulness and seeking beneficial knowledge praised in Sahih Muslim.',
        pointsAr: [
          'حديث «من سلك طريقاً يلتمس فيه علماً» — صحيح مسلم.',
        ],
        pointsEn: [
          'Hadith on seeking beneficial knowledge — Sahih Muslim.',
        ],
        quoteAr: '«مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ.»',
        quoteEn: '“Whoever follows a path seeking knowledge, Allah eases for him a path to Paradise.”',
        sourceAr: 'صحيح مسلم (كتاب الذكر والدعاء)',
        sourceEn: 'Sahih Muslim',
      },
      {
        id: 'legacy',
        labelAr: 'الإرث العالمي',
        labelEn: 'Global Legacy',
        headingAr: 'مئذنة البصريات الحديثة',
        headingEn: 'Beacon of modern optics',
        bodyAr:
          'تُرجم كتاب المناظر إلى اللاتينية فكان مرجعاً أساسياً لعلماء النهضة في البصريات والفلك والتصوير الضوئي.',
        bodyEn:
          'Translated into Latin as De Aspectibus, Ibn al-Haytham’s treatise shaped centuries of optical, astronomical, and imaging science.',
        pointsAr: [
          'ترسيخ التجربة القابلة للتكرار معياراً للتحقق العلمي.',
          'تأسيس فهم الضوء والعدسات والمرايا.',
        ],
        pointsEn: [
          'Established repeatable experiments as the benchmark of verification.',
          'Guided later discoveries in lenses, telescopes, and photography.',
        ],
        sourceAr: 'كتاب المناظر · عيون الأنباء',
        sourceEn: 'Kitab al-Manazir · Uyun al-Anba’',
      },
    ],
    panels: [
      { id: 'op-1', artKind: 'golden_observatory', eraLabelAr: 'القاهرة · 411 هـ', eraLabelEn: 'Cairo · 1021 CE', titleAr: 'قاعة البصريات والرصد', titleEn: 'Chamber of Light', captionAr: 'إسطرلاب وذات حلق تحت قبة مضاءة.', captionEn: 'Astrolabe and armillary sphere under warm skylight.', detailAr: 'أجرى ابن الهيثم أبحاثه المنهجية في القاهرة لبيان طبيعة الضوء والإبصار.', detailEn: 'In Cairo, Ibn al-Haytham systematically tested light beams, angles, and shadow geometry.', sourceAr: 'كتاب المناظر', sourceEn: 'Kitab al-Manazir' },
      { id: 'op-2', artKind: 'seal_lamp', eraLabelAr: 'القُمرة', eraLabelEn: 'Camera Obscura', titleAr: 'تجربة البيت المظلم', titleEn: 'The Darkened Chamber', captionAr: 'مصباح زيت يُرسل شعاعاً مستقيماً نحو الجدار المقابل.', captionEn: 'Oil flame projecting straight beams inside a darkened room.', detailAr: 'برهن بالتجربة على أن الضوء ينتقل في خطوط مستقيمة ويدخل العين منعكساً من الأجسام.', detailEn: 'Demonstrated rectilinear light travel, overturning ancient emission theories.', sourceAr: 'كتاب المناظر', sourceEn: 'Kitab al-Manazir' },
      { id: 'op-3', artKind: 'scribe_scroll', eraLabelAr: 'التدوين الهندسي', eraLabelEn: 'Geometric Proofs', titleAr: 'تسجيل المشاهدات والتصحيح', titleEn: 'Recording Proofs', captionAr: 'صحائف ومخطوطات بخطوط حبر أفقية نظيفة.', captionEn: 'Scientific sheets arranged with clean horizontal ink lines.', detailAr: 'جمع ابن الهيثم تجاربه في سبع مقالات منظمة في كتاب المناظر.', detailEn: 'Compiled his observations across seven organized volumes of the Book of Optics.', sourceAr: 'كتاب المناظر', sourceEn: 'Kitab al-Manazir' },
      { id: 'op-4', artKind: 'justice_scales', eraLabelAr: 'الميزان العلمي', eraLabelEn: 'Empirical Balance', titleAr: 'اختبار الفرضية بالبرهان', titleEn: 'Testing Claims', captionAr: 'الميزان يرمز للإنصاف في الحكم العلمي.', captionEn: 'Scales representing objective verification.', detailAr: 'أكد أن طالب الحق يراجع الأدلة ويمتحن الأقوال بالتجربة والرياضيات.', detailEn: 'Urged scholars to examine claims critically through math and reproducible trials.', sourceAr: 'كتاب المناظر', sourceEn: 'Kitab al-Manazir' },
      { id: 'op-5', artKind: 'dome_minaret', eraLabelAr: 'المراصد الكبرى', eraLabelEn: 'Great Observatories', titleAr: 'قباب الرصد الفلكي', titleEn: 'Astronomical Domes', captionAr: 'قباب ومآذن شهدت أدق أرصاد النجوم.', captionEn: 'Observatory domes charting constellations and solar cycles.', detailAr: 'ازدهرت مراصد بغداد ومراغة وسمرقند لإعداد أدق الجداول الفلكية.', detailEn: 'Observatories from Baghdad to Samarkand produced enduring celestial catalogs.', sourceAr: 'وفيات الأعيان', sourceEn: 'Wafayat al-A’yan' },
      { id: 'op-6', artKind: 'andalus_arch', eraLabelAr: 'انتقال المعرفة', eraLabelEn: 'Transmission', titleAr: 'أثر البصريات في العالم', titleEn: 'Global Optical Heritage', captionAr: 'مصابيح المعرفة تضيء مسارات العلم جيلاً بعد جيل.', captionEn: 'Courtyard lamps echoing the enduring illumination of discovery.', detailAr: 'مهدت أعمال ابن الهيثم لاكتشافات العدسات والتصوير الحديث.', detailEn: 'His optical treatises helped inspire lenses, telescopes, and modern imaging.', sourceAr: 'كتاب المناظر', sourceEn: 'Kitab al-Manazir' },
    ],
    timeline: [
      { yearAr: '354 هـ', yearEn: '965 CE', titleAr: 'مولد ابن الهيثم', titleEn: 'Birth in Basra', descAr: 'وُلد في البصرة وتعلّم الهندسة والفلك.', descEn: 'Born in Basra; mastered geometry and astronomy.', sourceAr: 'عيون الأنباء', sourceEn: 'Uyun al-Anba’' },
      { yearAr: '411 هـ', yearEn: '1021 CE', titleAr: 'إتمام كتاب المناظر', titleEn: 'Book of Optics', descAr: 'أهم مرجع علمي قديم في الضوء والإبصار.', descEn: 'Seven-volume treatise revolutionizing optics.', sourceAr: 'كتاب المناظر', sourceEn: 'Kitab al-Manazir' },
      { yearAr: '430 هـ', yearEn: '1040 CE', titleAr: 'وفاته في القاهرة', titleEn: 'Passing in Cairo', descAr: 'ترك عشرات الرسائل في البصريات والهندسة.', descEn: 'Passed in Cairo leaving dozens of treatises.', sourceAr: 'عيون الأنباء', sourceEn: 'Uyun al-Anba’' },
      { yearAr: '657 هـ', yearEn: '1259 CE', titleAr: 'إنشاء مرصد مراغة', titleEn: 'Maragheh Observatory', descAr: 'مركز متقدم للأرصاد وجداول النجوم.', descEn: 'Major collaborative astronomical institute.', sourceAr: 'البداية والنهاية', sourceEn: 'Al-Bidaya' },
    ],
    quiz: {
      questionAr: 'ما الاسم الذي عُرفت به تجربة الحسن بن الهيثم لإثبات انتقال الضوء في خطوط مستقيمة؟',
      questionEn: 'Which device did Ibn al-Haytham use to demonstrate that light travels in straight lines?',
      optionsAr: ['البوصلة المائية', 'البيت المظلم (القُمرة)', 'الناعورة الخشبية', 'الميزان المائي'],
      optionsEn: ['Water compass', 'Camera obscura (darkened chamber)', 'Wooden noria', 'Hydrostatic balance'],
      answerIndex: 1,
      explanationAr: 'استخدم ابن الهيثم حجرة مظلمة بثقب صغير (القُمرة) لإثبات تكون الصورة المقلوبة بالأشعة المستقيمة الداخلة من الخارج.',
      explanationEn: 'Ibn al-Haytham utilized the darkened pinhole chamber (qamara / camera obscura) to prove straight-line propagation of light.',
      sourceAr: 'كتاب المناظر لابن الهيثم',
      sourceEn: 'Kitab al-Manazir',
    },
  },

  // ─────────────────── 8. ZAYD IBN THABIT ───────────────────
  {
    id: 'zayd-ibn-thabit',
    branchId: 'companions',
    order: 8,
    titleAr: 'زيد بن ثابت رضي الله عنه',
    titleEn: 'Zayd ibn Thabit (may Allah be pleased with him)',
    epithetAr: 'كاتب الوحي · رئيس لجنتي جمع ونسخ القرآن',
    epithetEn: 'Scribe of Revelation · Lead Compiler of the Quran',
    lifespanAr: '11 ق.هـ – 45 هـ / 611 – 665 م',
    lifespanEn: '11 BH – 45 AH / 611 – 665 CE',
    reignOrEraAr: 'العهد النبوي والخلافة الراشدة',
    reignOrEraEn: 'Prophetic & Rashidun Eras',
    capitalAr: 'المدينة المنورة',
    capitalEn: 'Al-Madinah al-Munawwarah',
    summaryAr:
      'الأنصاري الخزرجي، أتقن الكتابة واللغات، فائتمنه النبي ﷺ على كتابة الوحي والرسائل، وائتمنه أبو بكر ثم عثمان على جمع القرآن الكريم ونسخه بدقة تاريخية نادرة.',
    summaryEn:
      'An Ansari Companion of remarkable intellect and linguistic gift, entrusted by the Prophet ﷺ to transcribe revelation, and later appointed by Abu Bakr and Uthman to lead both compilations of the Quran.',
    heroArt: 'scribe_scroll',
    keyStatsAr: [
      { label: 'الأمانة الكبرى', value: 'جمع القرآن الكريم' },
      { label: 'العلم', value: 'كاتب الوحي والفرائض' },
      { label: 'المصدر', value: 'صحيح البخاري' },
    ],
    keyStatsEn: [
      { label: 'Mission', value: 'Quran Compilation' },
      { label: 'Expertise', value: 'Scribe & Inheritance Law' },
      { label: 'Source', value: 'Sahih al-Bukhari' },
    ],
    bioTabs: [
      {
        id: 'lineage',
        labelAr: 'النشأة والعلم',
        labelEn: 'Youth & Learning',
        headingAr: 'فتىً ذكي حفظ القرآن وتعلّم الكتابة',
        headingEn: 'A gifted youth entrusted with writing',
        bodyAr:
          'وُلد بالمدينة المنورة قبل الهجرة بنحو أحد عشر عاماً، وأتقن في شبابه الكتابة والقرآن الكريم فاستكتبه النبي ﷺ الوحيَ ورسائله.',
        bodyEn:
          'Born in Madinah around eleven years before the Hijrah, Zayd distinguished himself in memorization, literacy, and languages, becoming a trusted scribe of the Prophet ﷺ.',
        pointsAr: [
          'أشهد له أبو بكر بقوله: «إنك رجل شاب عاقل لا نتهمك».',
          'برز في علم الفرائض والقضاء في المدينة.',
        ],
        pointsEn: [
          'Praised by Abu Bakr as young, wise, and beyond reproach.',
          'Renowned authority on inheritance jurisprudence.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari (Fada’il al-Quran)',
      },
      {
        id: 'compilation',
        labelAr: 'جمع القرآن',
        labelEn: 'Quran Compilation',
        headingAr: 'منهج التوثيق المزدوج في عهد أبي بكر وعثمان',
        headingEn: 'Rigorous verification across two caliphates',
        bodyAr:
          'وصف زيد ثقل المهمة بقوله إن نقل جبل لم يكن أثقل عليه من جمع القرآن، فلم يقبل آيةً إلا بتحقق دقيق من الحفظ والرقاع والشهادة.',
        bodyEn:
          'Zayd described the task as heavier than moving a mountain, corroborating every verse through written fragments and living memorization.',
        pointsAr: [
          'رأس الجمع الأول في عهد أبي بكر سنة 12 هـ.',
          'رأس لجنة النسخ الموحّد في عهد عثمان سنة 25–30 هـ.',
        ],
        pointsEn: [
          'Led the first compilation under Abu Bakr (12 AH).',
          'Chaired the Uthmanic codex committee (25–30 AH).',
        ],
        quoteAr: '«فَوَاللَّهِ لَوْ كَلَّفُونِي نَقْلَ جَبَلٍ مِنَ الْجِبَالِ مَا كَانَ أَثْقَلَ عَلَيَّ مِمَّا أَمَرَنِي بِهِ مِنْ جَمْعِ الْقُرْآنِ.»',
        quoteEn: '“By Allah, had they charged me with moving a mountain, it would not have weighed heavier upon me than compiling the Quran.”',
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari (Fada’il al-Quran)',
      },
      {
        id: 'legacy',
        labelAr: 'الوفاة والإرث',
        labelEn: 'Passing & Legacy',
        headingAr: 'حفظ كلام الله للأجيال',
        headingEn: 'Safeguarding the sacred text',
        bodyAr:
          'توفي رضي الله عنه بالمدينة المنورة نحو سنة 45 هـ، بعد أن أدّى أعظم أمانة توثيقية في تاريخ الأمة الإسلامية.',
        bodyEn:
          'Passing in Madinah around 45 AH, Zayd left behind the single greatest archival service in Islamic history.',
        pointsAr: [
          'تتلمذ عليه أئمة القراءات والفقه بالمدينة.',
          'بقي رسمه الموثّق مرجع المصاحف حتى اليوم.',
        ],
        pointsEn: [
          'Mentored leading reciters and jurists of Madinah.',
          'His meticulous orthography underpins Mushafs today.',
        ],
        sourceAr: 'صحيح البخاري · الإصابة لابن حجر',
        sourceEn: 'Sahih al-Bukhari · Al-Isaba',
      },
    ],
    panels: [
      { id: 'zt-1', artKind: 'scribe_scroll', eraLabelAr: 'المدينة', eraLabelEn: 'Madinah', titleAr: 'قلم كاتب الوحي', titleEn: 'Reed Pen of the Scribe', captionAr: 'أدوات تدوين بسيطة حفظت أعظم رسالة.', captionEn: 'A reed pen and tied scrolls lined with clean ink strokes.', detailAr: 'اختاره النبي ﷺ لكتابة الوحي لأمانته وفطنته وإتقانه.', detailEn: 'Chosen by the Prophet ﷺ for intelligence, accuracy, and integrity.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'zt-2', artKind: 'bayah_hands', eraLabelAr: '12 هـ', eraLabelEn: '12 AH', titleAr: 'التكليف الأول من الصديق', titleEn: 'First Commission', captionAr: 'عهد الأمانة بتتبع الآيات وجمعها.', captionEn: 'A solemn mandate from Abu Bakr to gather the Quran.', detailAr: 'قال له أبو بكر: «إنك رجل شاب عاقل لا نتهمك».', detailEn: 'Abu Bakr affirmed Zayd’s youth, wisdom, and trustworthiness.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'zt-3', artKind: 'mushaf_golden', isQuran: true, eraLabelAr: '12 هـ', eraLabelEn: '12 AH', titleAr: 'إشراق الصحف الأولى', titleEn: 'First Compiled Folios', captionAr: 'سطور ذهبية منقوشة تجسّد قدسية النص.', captionEn: 'Luminous golden ornamental lines honoring the Quran.', detailAr: 'جُمعت الصحف وحُفظت لدى أبي بكر ثم عمر ثم حفصة.', detailEn: 'Preserved under Abu Bakr, then Umar, then Hafsah.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'zt-4', artKind: 'cedar_chest', eraLabelAr: '25 هـ', eraLabelEn: '25 AH', titleAr: 'رد الصحف إلى حفصة', titleEn: 'Archival Custody', captionAr: 'صندوق أرز يصون الأمانة عبر الخليفتين.', captionEn: 'Cedar chest guarding the first sheets.', detailAr: 'استُنسخت المصاحف العثمانية من الصحف الأصلية وأُعيدت إليها.', detailEn: 'Uthman’s committee copied from Hafsah’s sheets and returned them intact.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'zt-5', artKind: 'justice_scales', eraLabelAr: 'الفرائض', eraLabelEn: 'Inheritance Law', titleAr: 'دقة الفرائض والمواريث', titleEn: 'Precision in Law', captionAr: 'ميزان الحق في تقسيم الفرائض والقضاء.', captionEn: 'Balanced scales symbolizing equitable estate rulings.', detailAr: 'كان زيد المرجع الأول في حساب المواريث وتنظيم القضاء.', detailEn: 'Zayd guided generations of jurists in inheritance arithmetic.', sourceAr: 'الطبقات لابن سعد', sourceEn: 'Ibn Sa’d' },
      { id: 'zt-6', artKind: 'dome_minaret', eraLabelAr: '45 هـ', eraLabelEn: '45 AH', titleAr: 'أثر باقٍ في المدينة', titleEn: 'Legacy in Madinah', captionAr: 'مسجد المدينة الذي احتضن حلقاته العلمية.', captionEn: 'Archways of Madinah honoring his service.', detailAr: 'توفي نحو سنة 45 هـ تاركاً إرثاً خالداً للمسلمين كافة.', detailEn: 'Passed around 45 AH, remembered wherever the Quran is read.', sourceAr: 'الإصابة لابن حجر', sourceEn: 'Al-Isaba' },
    ],
    timeline: [
      { yearAr: '11 ق.هـ', yearEn: '11 BH', titleAr: 'المولد بالمدينة', titleEn: 'Birth in Madinah', descAr: 'من الأنصار من بني النجار.', descEn: 'Born among the Ansar of Banu al-Najjar.', sourceAr: 'الإصابة', sourceEn: 'Al-Isaba' },
      { yearAr: '12 هـ', yearEn: '12 AH', titleAr: 'الجمع الأول للقرآن', titleEn: 'First Compilation', descAr: 'بتكليف من أبي بكر الصديق.', descEn: 'Directed by Abu Bakr al-Siddiq.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '25 – 30 هـ', yearEn: '25–30 AH', titleAr: 'رئاسة نسخ المصاحف', titleEn: 'Standard Codex Committee', descAr: 'بتكليف من عثمان بن عفان.', descEn: 'Commissioned by Uthman ibn Affan.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '45 هـ', yearEn: '45 AH', titleAr: 'الوفاة بالمدينة', titleEn: 'Passing in Madinah', descAr: 'دُفن بالبقيع بعد عمر في خدمة الوحي.', descEn: 'Laid to rest in al-Baqi.', sourceAr: 'الإصابة', sourceEn: 'Al-Isaba' },
    ],
    quiz: {
      questionAr: 'كم مرة ترأس زيد بن ثابت رضي الله عنه مهمة توثيق وجمع القرآن الكريم في عهد الخلفاء الراشدين؟',
      questionEn: 'How many major Quran compilation efforts did Zayd ibn Thabit lead under the Rashidun Caliphs?',
      optionsAr: ['مرة واحدة', 'مرتين (في عهد أبي بكر وعثمان)', 'ثلاث مرات', 'أربع مرات'],
      optionsEn: ['Once', 'Twice (under Abu Bakr and Uthman)', 'Three times', 'Four times'],
      answerIndex: 1,
      explanationAr: 'قاد زيد بن ثابت الجمع الأول في عهد أبي بكر ثم رئاسة لجنة النسخ الموحّد في عهد عثمان كما ثبت في صحيح البخاري.',
      explanationEn: 'Sahih al-Bukhari confirms he led both the initial compilation under Abu Bakr and the standard copying under Uthman.',
      sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
      sourceEn: 'Sahih al-Bukhari',
    },
  },

  // ─────────────────── 9. KHALID IBN AL-WALID ───────────────────
  {
    id: 'khalid-ibn-al-walid',
    branchId: 'companions',
    order: 9,
    titleAr: 'خالد بن الوليد رضي الله عنه',
    titleEn: 'Khalid ibn al-Walid (may Allah be pleased with him)',
    epithetAr: 'سيف الله المسلول · عبقري التخطيط العسكري',
    epithetEn: 'Sword of Allah · Renowned Strategist',
    lifespanAr: '30 ق.هـ – 21 هـ / 592 – 642 م',
    lifespanEn: '30 BH – 21 AH / 592 – 642 CE',
    reignOrEraAr: '8 – 21 هـ (629 – 642 م)',
    reignOrEraEn: '8 – 21 AH (629 – 642 CE)',
    capitalAr: 'المدينة ثم حمص',
    capitalEn: 'Madinah & Homs',
    summaryAr:
      'الصحابي القرشي المخزومي الذي سمّاه النبي ﷺ «سيفاً من سيوف الله» يوم مؤتة، وقاد مسارات الفتح في العراق والشام ثم امتثل لأمر الخليفة عمر في تواضع وانضباط نادر.',
    summaryEn:
      'Named “a Sword among the Swords of Allah” by the Prophet ﷺ at Mu’tah, Khalid demonstrated remarkable discipline both on campaign and in obeying Caliph Umar’s reassignment without hesitation.',
    heroArt: 'caravan_horizon',
    keyStatsAr: [
      { label: 'اللقب النبوي', value: 'سيف الله' },
      { label: 'الواقعة', value: 'مؤتة واليرموك' },
      { label: 'المصدر', value: 'صحيح البخاري' },
    ],
    keyStatsEn: [
      { label: 'Prophetic Title', value: 'Sword of Allah' },
      { label: 'Turning Points', value: 'Mu’tah & Yarmouk' },
      { label: 'Source', value: 'Sahih al-Bukhari' },
    ],
    bioTabs: [
      {
        id: 'lineage',
        labelAr: 'الإسلام ومؤتة',
        labelEn: 'Islam & Mu’tah',
        headingAr: 'انحياز بصير إلى الحق ويوم مؤتة',
        headingEn: 'Acceptance of Islam and Mu’tah',
        bodyAr:
          'أسلم خالد رضي الله عنه قبيل فتح مكة سنة 8 هـ، وفي غزوة مؤتة استلم الراية بعد استشهاد القادة الثلاثة فأنقذ الجيش ببراعة وتكسر في يده تسعة أسياف.',
        bodyEn:
          'Embracing Islam shortly before the Conquest of Makkah, Khalid took command at Mu’tah after three commanders fell, safely extricating the army while nine swords broke in his hand.',
        pointsAr: [
          'قال عنه النبي ﷺ: «حتى أخذ الراية سيف من سيوف الله».',
          'أنقذ الجيش بخطة انسحاب تكتيكي محكمة.',
        ],
        pointsEn: [
          'Honored by the Prophet ﷺ as “a Sword from the Swords of Allah.”',
          'Saved the army via disciplined tactical withdrawal.',
        ],
        quoteAr: '«حَتَّى أَخَذَ الرَّايَةَ سَيْفٌ مِنْ سُيُوفِ اللَّهِ، حَتَّى فَتَحَ اللَّهُ عَلَيْهِمْ.»',
        quoteEn: '“Until the banner was taken by a Sword from the Swords of Allah, until Allah granted them victory.”',
        sourceAr: 'صحيح البخاري (كتاب المغازي وفضائل أصحاب النبي)',
        sourceEn: 'Sahih al-Bukhari (Maghazi & Fada’il Ashab al-Nabi)',
      },
      {
        id: 'discipline',
        labelAr: 'الطاعة والانضباط',
        labelEn: 'Humility & Duty',
        headingAr: 'الجندية الصادقة بعد العزل',
        headingEn: 'Serving faithfully under new command',
        bodyAr:
          'حين قرر عمر بن الخطاب تولية أبي عبيدة بن الجراح قيادة الشام، امتثل خالد للأمر دون تردد وقال إنما يقاتل لله لا لعمر، وبقي ناصحاً ومؤازراً لأبي عبيدة.',
        bodyEn:
          'When Caliph Umar transferred overall Levantine command to Abu Ubaydah ibn al-Jarrah, Khalid accepted calmly, affirming he served Allah alone, and continued advising steadfastly.',
        pointsAr: [
          'مثال رفيع على تغليب المصلحة العامة على المنصب.',
          'تناغم قيادي كامل مع أبي عبيدة رضي الله عنه.',
        ],
        pointsEn: [
          'Enduring lesson in placing principle above personal rank.',
          'Seamless cooperation with Abu Ubaydah.',
        ],
        sourceAr: 'تاريخ الطبري · البداية والنهاية',
        sourceEn: 'Tarikh al-Tabari',
      },
      {
        id: 'legacy',
        labelAr: 'الوفاة والإرث',
        labelEn: 'Passing & Legacy',
        headingAr: 'وفاة الفارس على فراشه بحمص',
        headingEn: 'Final rest in Homs',
        bodyAr:
          'توفي خالد بن الوليد سنة 21 هـ بحمص على فراشه وهو راضٍ بقدر الله، ولم يترك بعده إلا فرسه وسلاحه، شاهداً على عفته وتجرده.',
        bodyEn:
          'Khalid passed peacefully in Homs in 21 AH, leaving behind only his steed and simple gear—testimony to restraint and devotion.',
        pointsAr: [
          'خُلد اسمه في كتب التاريخ نموذجاً للشجاعة والطاعة.',
        ],
        pointsEn: [
          'Remembered across histories for both courage and humility.',
        ],
        sourceAr: 'البداية والنهاية · الإصابة لابن حجر',
        sourceEn: 'Al-Bidaya wa’l-Nihaya · Al-Isaba',
      },
    ],
    panels: [
      { id: 'kh-1', artKind: 'caravan_horizon', eraLabelAr: '8 هـ · مؤتة', eraLabelEn: '8 AH · Mu’tah', titleAr: 'عبور البادية إلى مؤتة', titleEn: 'Road to Mu’tah', captionAr: 'أفق صحراوي مهيب في مشارف الشام.', captionEn: 'Desert horizon stretching toward southern Levant.', detailAr: 'هنا برزت حنكة خالد حين تسلم الراية وأنقذ الصفوف.', detailEn: 'Here Khalid assumed command and protected the army.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'kh-2', artKind: 'seal_lamp', eraLabelAr: '8 هـ', eraLabelEn: '8 AH', titleAr: 'تسعة أسياف في يده', titleEn: 'Report in Madinah', captionAr: 'بشارة النبي ﷺ ولقب سيف الله في المسجد.', captionEn: 'Lamp symbolizing news of Mu’tah reaching Madinah.', detailAr: 'أخبر النبي ﷺ الصحابة بالخبر ولقّبه سيفاً من سيوف الله.', detailEn: 'The Prophet ﷺ relayed the event and bestowed the title “Sword of Allah.”', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'kh-3', artKind: 'red_sea_dhow', eraLabelAr: '12 هـ', eraLabelEn: '12 AH', titleAr: 'مسارات العراق والشام', titleEn: 'Campaign Routes', captionAr: 'عبور المسافات والصحاري بسرعة وحزم.', captionEn: 'Crossing challenging terrain with precision logistics.', detailAr: 'قاد المسير السريع عبر البادية لإسناد جبهة الشام.', detailEn: 'Led a rapid crossing across the desert to reinforce Levantine lines.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { id: 'kh-4', artKind: 'bayah_hands', eraLabelAr: '13 هـ', eraLabelEn: '13 AH', titleAr: 'طاعة القرار وتوحيد الصف', titleEn: 'Obedience to Command', captionAr: 'أيدٍ متآلفة تجسّد تسليم الراية لأبي عبيدة.', captionEn: 'Hands symbolizing graceful transfer of command to Abu Ubaydah.', detailAr: 'امتثل لقرار عمر بن الخطاب دون أن تتأثر عزيمته.', detailEn: 'Accepted Caliph Umar’s reassignment gracefully and selflessly.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { id: 'kh-5', artKind: 'dome_minaret', eraLabelAr: '15 هـ · الشام', eraLabelEn: '15 AH · Levant', titleAr: 'حفظ أمن دمشق وحمص', titleEn: 'Security of Damascus & Homs', captionAr: 'مدائن الشام في ظل الاستقرار والأمان.', captionEn: 'Syrian domes standing under calm administration.', detailAr: 'كفلت العهود المكتوبة أمان السكان وحقوقهم.', detailEn: 'Written covenants guaranteed civilian safety and rights.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { id: 'kh-6', artKind: 'cedar_chest', eraLabelAr: '21 هـ · حمص', eraLabelEn: '21 AH · Homs', titleAr: 'رحيل الفارس المتجرد', titleEn: 'A Modest Legacy', captionAr: 'صندوق بسيط يضم متاع زاهد متجرد.', captionEn: 'A modest chest reflecting a life free of luxury.', detailAr: 'توفي على فراشه في حمص سنة 21 هـ.', detailEn: 'Passed peacefully in Homs in 21 AH.', sourceAr: 'الإصابة لابن حجر', sourceEn: 'Al-Isaba' },
    ],
    timeline: [
      { yearAr: '8 هـ', yearEn: '629 CE', titleAr: 'غزوة مؤتة', titleEn: 'Battle of Mu’tah', descAr: 'حمل الراية ولقّبه النبي ﷺ سيف الله.', descEn: 'Bestowed the title “Sword of Allah.”', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '12 هـ', yearEn: '633 CE', titleAr: 'مسيرة العراق', titleEn: 'Iraq Campaigns', descAr: 'أرسل لقيادة الجبهة الشرقية.', descEn: 'Directed the eastern expedition.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { yearAr: '15 هـ', yearEn: '636 CE', titleAr: 'اليرموك وفتح دمشق', titleEn: 'Yarmouk & Damascus', descAr: 'إسناد حاسم لتأمين بلاد الشام.', descEn: 'Decisive reinforcement of the Levant.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { yearAr: '21 هـ', yearEn: '642 CE', titleAr: 'الوفاة بحمص', titleEn: 'Passing in Homs', descAr: 'رحل زاهداً راضياً على فراشه.', descEn: 'Passed peacefully with modest belongings.', sourceAr: 'الإصابة', sourceEn: 'Al-Isaba' },
    ],
    quiz: {
      questionAr: 'في أي غزوة أطلق النبي ﷺ على خالد بن الوليد لقب «سيف من سيوف الله»؟',
      questionEn: 'At which event did the Prophet ﷺ call Khalid ibn al-Walid “a Sword from the Swords of Allah”?',
      optionsAr: ['بدر', 'أحد', 'مؤتة', 'حنين'],
      optionsEn: ['Badr', 'Uhud', 'Mu’tah', 'Hunayn'],
      answerIndex: 2,
      explanationAr: 'ثبت في صحيح البخاري (كتاب المغازي) أن النبي ﷺ قال ذلك يوم مؤتة حين أخذ خالد الراية بعد استشهاد القادة الثلاثة.',
      explanationEn: 'Sahih al-Bukhari (Kitab al-Maghazi) records this title being spoken regarding Khalid’s leadership at Mu’tah.',
      sourceAr: 'صحيح البخاري (كتاب المغازي)',
      sourceEn: 'Sahih al-Bukhari',
    },
  },

  // ─────────────────── 10. BILAL IBN RABAH ───────────────────
  {
    id: 'bilal-ibn-rabah',
    branchId: 'companions',
    order: 10,
    titleAr: 'بلال بن رباح رضي الله عنه',
    titleEn: 'Bilal ibn Rabah (may Allah be pleased with him)',
    epithetAr: 'مؤذن رسول الله ﷺ · رمز الثبات والأخوة',
    epithetEn: 'Muezzin of the Prophet ﷺ · Symbol of Steadfastness',
    lifespanAr: '43 ق.هـ – 20 هـ / 580 – 641 م',
    lifespanEn: '43 BH – 20 AH / 580 – 641 CE',
    reignOrEraAr: 'العهد النبوي والخلافة الأولى',
    reignOrEraEn: 'Prophetic & Early Caliphate',
    capitalAr: 'المدينة ثم دمشق',
    capitalEn: 'Madinah & Damascus',
    summaryAr:
      'أبو عبد الله بلال بن رباح الحبشي القرشي ولاءً، أول من صدح بالأذان في الإسلام، اشتراه أبو بكر الصديق وأعتقه في مكة، وظل مثلاً أعلى للصبر والمساواة والطهارة.',
    summaryEn:
      'The first muezzin in Islam, freed by Abu Bakr in Makkah after enduring severe persecution with unshakable dignity—remembered for purity, devotion, and human equality.',
    heroArt: 'dome_minaret',
    keyStatsAr: [
      { label: 'الشرف', value: 'أول مؤذن في الإسلام' },
      { label: 'الفضل', value: 'دَفّ نعليك في الجنة' },
      { label: 'المصدر', value: 'صحيح البخاري ومسلم' },
    ],
    keyStatsEn: [
      { label: 'Honor', value: 'First Muezzin' },
      { label: 'Merit', value: 'Heard in Paradise' },
      { label: 'Source', value: 'Bukhari & Muslim' },
    ],
    bioTabs: [
      {
        id: 'patience',
        labelAr: 'الصبر والعتق',
        labelEn: 'Steadfastness & Freedom',
        headingAr: 'كلمة التوحيد تحت وهج الرمضاء',
        headingEn: 'Unbending faith in Makkah',
        bodyAr:
          'تعرّض بلال لتعذيب شديد في مكة فلم يتراجع عن التوحيد، فاشتراه أبو بكر الصديق رضي الله عنه وأعتقه لوجه الله فغدا من أقرب الصحابة.',
        bodyEn:
          'After enduring brutal persecution in Makkah with steadfast faith, Bilal was purchased and emancipated by Abu Bakr for the sake of Allah.',
        pointsAr: [
          'أرسى الإسلام بعتقه مبدأ الكرامة الإنسانية والمساواة.',
          'أول مؤذن في المسجد النبوي بالمدينة المنورة.',
        ],
        pointsEn: [
          'Embodied Islam’s foundational dignity and equality of all people.',
          'Became the first muezzin of the Prophet’s Mosque.',
        ],
        sourceAr: 'صحيح البخاري · سيرة ابن هشام',
        sourceEn: 'Sahih al-Bukhari · Sirat Ibn Hisham',
      },
      {
        id: 'hadith',
        labelAr: 'البشارة الصحيحة',
        labelEn: 'Verified Merit',
        headingAr: 'أرجى عمل في الإسلام',
        headingEn: 'His most hopeful deed',
        bodyAr:
          'سأله النبي ﷺ عن أرجى عمل عمله في الإسلام لأنه سمع دفّ نعليه في الجنة، فأجاب بلال إنه ما توضأ وضوءاً إلا صلى بعده ما كُتب له.',
        bodyEn:
          'The Prophet ﷺ asked Bilal for his most hopeful deed because he heard the sound of his footsteps in Paradise. Bilal answered that he always prayed after performing ablution.',
        pointsAr: [
          'ثابت في صحيح البخاري (كتاب التهجد) وصحيح مسلم (كتاب فضائل الصحابة).',
        ],
        pointsEn: [
          'Recorded in Sahih al-Bukhari (Kitab al-Tahajjud) & Sahih Muslim (Fada’il al-Sahaba).',
        ],
        quoteAr: '«يَا بِلَالُ حَدِّثْنِي بِأَرْجَى عَمَلٍ عَمِلْتَهُ فِي الْإِسْلَامِ، فَإِنِّي سَمِعْتُ دَفَّ نَعْلَيْكَ بَيْنَ يَدَيَّ فِي الْجَنَّةِ.»',
        quoteEn: '“O Bilal, tell me of the most hopeful deed you have done in Islam, for I heard the sound of your sandals ahead of me in Paradise.”',
        sourceAr: 'صحيح البخاري (كتاب التهجد) · صحيح مسلم (كتاب فضائل الصحابة)',
        sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
      },
      {
        id: 'legacy',
        labelAr: 'الوفاة والإرث',
        labelEn: 'Passing & Legacy',
        headingAr: 'نداؤه الخالد في الشام',
        headingEn: 'A voice remembered forever',
        bodyAr:
          'انتقل بلال بعد وفاة النبي ﷺ إلى الشام وتوفي في دمشق نحو سنة 20 هـ، ويبقى اسمه مقترناً بنداء التوحيد خمس مرات كل يوم في أنحاء الأرض.',
        bodyEn:
          'Bilal later settled in the Levant and passed away in Damascus around 20 AH. His name remains woven into the daily call to prayer across the world.',
        pointsAr: [
          'دُفن بدمشق في مقبرة باب الصغير.',
        ],
        pointsEn: [
          'Laid to rest in Damascus.',
        ],
        sourceAr: 'الإصابة لابن حجر · البداية والنهاية',
        sourceEn: 'Al-Isaba · Al-Bidaya wa’l-Nihaya',
      },
    ],
    panels: [
      { id: 'bi-1', artKind: 'caravan_horizon', eraLabelAr: 'مكة', eraLabelEn: 'Makkah', titleAr: 'ثبات في وهج الصحراء', titleEn: 'Steadfast Under Sun', captionAr: 'كثبان مكة تشهد على صبر التوحيد.', captionEn: 'Desert horizons echoing unwavering patience.', detailAr: 'أثبت بلال أن الإيمان يسمو على كل ظلم ومشقة.', detailEn: 'Bilal stood resolute against hardship in early Makkah.', sourceAr: 'سيرة ابن هشام', sourceEn: 'Ibn Hisham' },
      { id: 'bi-2', artKind: 'bayah_hands', eraLabelAr: 'مكة', eraLabelEn: 'Makkah', titleAr: 'الحرية والأخوة', titleEn: 'Freedom & Brotherhood', captionAr: 'أيدٍ متآلفة تجسد عتق الصديق لبلال.', captionEn: 'Clasped hands marking emancipation and equality.', detailAr: 'أعتقه أبو بكر الصديق لوجه الله تعالى.', detailEn: 'Freed by Abu Bakr as an act of faith and dignity.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'bi-3', artKind: 'dome_minaret', eraLabelAr: 'المدينة · 1 هـ', eraLabelEn: 'Madinah · 1 AH', titleAr: 'أول نداء للأذان', titleEn: 'First Call to Prayer', captionAr: 'مئذنة وسكينة فجر المدينة المنورة.', captionEn: 'Minaret rising calmly into the dawn sky.', detailAr: 'علّم الأجيال نداء التوحيد والسكينة عند كل صلاة.', detailEn: 'His resonant call summoned the community to prayer five times daily.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'bi-4', artKind: 'noria_wheel', eraLabelAr: 'الطهارة والصلاة', eraLabelEn: 'Ablution & Prayer', titleAr: 'مداومة الوضوء والصلاة', titleEn: 'Constant Ablution & Prayer', captionAr: 'ماء صافٍ يرمز لعمله الأرجى الذي ذُكر بالصحيحين.', captionEn: 'Clear flowing water recalling his devotion to ablution and prayer.', detailAr: 'كان لا يتطهر إلا صلى بعده ما كُتب له.', detailEn: 'He prayed following every ablution day and night.', sourceAr: 'صحيح البخاري ومسلم', sourceEn: 'Bukhari & Muslim' },
      { id: 'bi-5', artKind: 'carved_minbar', eraLabelAr: '8 هـ · فتح مكة', eraLabelEn: '8 AH · Makkah', titleAr: 'الأذان عند الكعبة', titleEn: 'Call at the Conquest of Makkah', captionAr: 'شرف الأذان بعد أن أُخرج من مكة.', captionEn: 'Honored with calling prayer upon returning to Makkah.', detailAr: 'عاد إلى مكة مكرّماً ليؤذن بالحق والتوحيد.', detailEn: 'Returned with dignity to proclaim the adhan in Makkah.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'bi-6', artKind: 'seal_lamp', eraLabelAr: '20 هـ · دمشق', eraLabelEn: '20 AH · Damascus', titleAr: 'وفاة المؤذن الأول', titleEn: 'Legacy in Damascus', captionAr: 'سكون المساء وصوت الأذان المتجدد.', captionEn: 'Warm dusk lamp symbolizing a voice heard worldwide.', detailAr: 'توفي نحو سنة 20 هـ بدمشق.', detailEn: 'Passed around 20 AH in Damascus.', sourceAr: 'الإصابة', sourceEn: 'Al-Isaba' },
    ],
    timeline: [
      { yearAr: '1 هـ', yearEn: '1 AH', titleAr: 'الأذان الأول بالمدينة', titleEn: 'First Adhan', descAr: 'أول مؤذن في الإسلام بالمسجد النبوي.', descEn: 'First muezzin of Islam in Madinah.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '8 هـ', yearEn: '8 AH', titleAr: 'الأذان يوم فتح مكة', titleEn: 'Makkah Adhan', descAr: 'صدح بالأذان فوق الكعبة المشرفة.', descEn: 'Proclaimed the call to prayer at Makkah.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '20 هـ', yearEn: '20 AH', titleAr: 'الوفاة بدمشق', titleEn: 'Passing in Damascus', descAr: 'دُفن بدمشق بعد سيرة حافلة بالوفاء.', descEn: 'Laid to rest in Damascus.', sourceAr: 'الإصابة', sourceEn: 'Al-Isaba' },
    ],
    quiz: {
      questionAr: 'ما العمل الذي أخبر بلال رضي الله عنه أنه أرجى عمل عمله في الإسلام؟',
      questionEn: 'Which deed did Bilal describe as his most hopeful practice in Islam?',
      optionsAr: ['التجارة في السوق', 'أنه ما توضأ إلا صلى ما كُتب له', 'كتابة العقود', 'تربية الخيل'],
      optionsEn: ['Trading in the market', 'Praying after every ablution', 'Drafting contracts', 'Raising horses'],
      answerIndex: 1,
      explanationAr: 'ورد في صحيح البخاري ومسلم أن بلالاً قال للنبي ﷺ: «ما تطهرت طهوراً في ساعة من ليل أو نهار إلا صليت بذلك الطهور ما كُتب لي أن أصلي».',
      explanationEn: 'Bukhari and Muslim record Bilal answering that whenever he performed ablution, day or night, he prayed what was decreed for him.',
      sourceAr: 'صحيح البخاري (كتاب التهجد) · صحيح مسلم',
      sourceEn: 'Bukhari & Muslim',
    },
  },

  // ─────────────────── 11. COMPILATION OF THE QURAN ───────────────────
  {
    id: 'quran-compilation',
    branchId: 'milestones',
    order: 11,
    titleAr: 'مسيرة جمع القرآن الكريم',
    titleEn: 'Compilation of the Quran',
    epithetAr: 'بطولات خالدة · التوثيق عبر عهد أبي بكر وعثمان',
    epithetEn: 'Enduring Achievement · Preservation Across Two Eras',
    lifespanAr: '12 – 30 هـ / 633 – 651 م',
    lifespanEn: '12 – 30 AH / 633 – 651 CE',
    reignOrEraAr: 'الخلافة الراشدة',
    reignOrEraEn: 'Rashidun Caliphate',
    capitalAr: 'المدينة المنورة والأمصار',
    capitalEn: 'Madinah & Provincial Centers',
    summaryAr:
      'أعظم مشروع توثيقي في التاريخ الإنساني: بدأ في العهد النبوي كتابةً وحفظاً، ثم جُمع في صحف موثقة بعهد أبي بكر، ثم نُسخ في مصاحف إمام بعهد عثمان رضي الله عنهما.',
    summaryEn:
      'An unprecedented preservation effort: written and memorized during the Prophet’s ﷺ lifetime, gathered into single verified sheets under Abu Bakr, and copied into uniform codices under Uthman.',
    heroArt: 'mushaf_golden',
    keyStatsAr: [
      { label: 'المرحلة الأولى', value: 'الجمع الأول (12 هـ)' },
      { label: 'المرحلة الثانية', value: 'المصحف الإمام (25 هـ)' },
      { label: 'المرجع', value: 'صحيح البخاري' },
    ],
    keyStatsEn: [
      { label: 'Stage One', value: 'First Sheets (12 AH)' },
      { label: 'Stage Two', value: 'Standard Mushaf (25 AH)' },
      { label: 'Source', value: 'Sahih al-Bukhari' },
    ],
    bioTabs: [
      {
        id: 'stage1',
        labelAr: 'الجمع الأول',
        labelEn: 'First Compilation',
        headingAr: 'عهد أبي بكر الصديق سنة 12 هـ',
        headingEn: 'Under Abu Bakr in 12 AH',
        bodyAr:
          'أشار عمر بن الخطاب على أبي بكر الصديق بجمع القرآن بعد مقتل كثير من القراء باليمامة، فتولى زيد بن ثابت المهمة بتحقيق صارم بين الحفظ والرقاع.',
        bodyEn:
          'Following the Battle of Yamamah, Umar advised Abu Bakr to gather the Quran; Zayd ibn Thabit corroborated every verse from memorized recitation and written materials.',
        pointsAr: [
          'موافقة الحفظ المكتوب والشهادة الموثقة.',
          'حفظ الصحف عند أبي بكر ثم عمر ثم حفصة.',
        ],
        pointsEn: [
          'Strict dual verification: written fragment + living testimony.',
          'Custody passed from Abu Bakr to Umar to Hafsah.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari (Fada’il al-Quran)',
      },
      {
        id: 'stage2',
        labelAr: 'المصحف الإمام',
        labelEn: 'Standard Mushaf',
        headingAr: 'عهد عثمان بن عفان سنة 25–30 هـ',
        headingEn: 'Under Uthman in 25–30 AH',
        bodyAr:
          'حين نصح حذيفة بن اليمان عثمان بإدراك الأمة قبل الاختلاف في القراءة، شُكّلت لجنة رباعية برئاسة زيد بن ثابت لنسخ المصاحف وإرسالها إلى الأمصار.',
        bodyEn:
          'Alerted by Hudhayfah ibn al-Yaman to emerging regional differences in recitation, Uthman commissioned a four-member committee to copy uniform codices for major cities.',
        pointsAr: [
          'رد الصحف الأصلية إلى أم المؤمنين حفصة بعد النسخ.',
          'إرسال قارئ متقن مع كل مصحف.',
        ],
        pointsEn: [
          'Original sheets faithfully returned to Hafsah.',
          'An accomplished teacher accompanied each dispatched codex.',
        ],
        sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
        sourceEn: 'Sahih al-Bukhari (Fada’il al-Quran)',
      },
    ],
    panels: [
      { id: 'qc-1', artKind: 'mushaf_golden', isQuran: true, eraLabelAr: 'المرحلة النبوية', eraLabelEn: 'Prophetic Era', titleAr: 'حفظ الصدور والرقاع', titleEn: 'Memory & Written Sheets', captionAr: 'سطور ذهبية منقوشة تجسد نور الوحي المحفوظ.', captionEn: 'Luminous golden lines honoring the sacred revelation.', detailAr: 'كُتب الوحي فور نزوله في المدينة ومكة.', detailEn: 'Verses were transcribed as revealed alongside living memorization.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'qc-2', artKind: 'bayah_hands', eraLabelAr: '12 هـ', eraLabelEn: '12 AH', titleAr: 'مشورة عمر وأبي بكر', titleEn: 'Abu Bakr & Umar’s Counsel', captionAr: 'اتفاق الصاحبين على صيانة كلام الله.', captionEn: 'Mutual resolve to safeguard the entire text.', detailAr: 'شرح الله صدر أبي بكر لاقتراح عمر رضي الله عنهما.', detailEn: 'Abu Bakr embraced Umar’s proposal after careful reflection.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'qc-3', artKind: 'scribe_scroll', eraLabelAr: '12 هـ', eraLabelEn: '12 AH', titleAr: 'تحري زيد بن ثابت', titleEn: 'Zayd’s Verification', captionAr: 'مراجعة دقيقة لكل آية بشهود وحفظ.', captionEn: 'Corroborating written lines with witness testimony.', detailAr: 'فُحصت كل آية حتى لا تزيد أو تنقص حرفاً.', detailEn: 'Every single verse passed rigorous dual verification.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'qc-4', artKind: 'cedar_chest', eraLabelAr: '13 – 25 هـ', eraLabelEn: '13–25 AH', titleAr: 'أمانة حفصة بنت عمر', titleEn: 'Custody of Hafsah', captionAr: 'الصحف مصونة بعناية تامة.', captionEn: 'Cedar archival chest preserving the original folios.', detailAr: 'بقيت الصحف أمانةً مصونة لدى أم المؤمنين حفصة.', detailEn: 'The sheets remained undisturbed in Hafsah’s care.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'qc-5', artKind: 'mushaf_golden', isQuran: true, crop: 'object-bottom', eraLabelAr: '25 – 30 هـ', eraLabelEn: '25–30 AH', titleAr: 'نسخ المصاحف الإمام', titleEn: 'Uniform Codices', captionAr: 'إطار مذهب وسطور ذهبية خالصة.', captionEn: 'Gilded ornamental borders and golden lines.', detailAr: 'وُحّدت القراءة بلسان قريش في كافة الأمصار.', detailEn: 'Standardized orthography united recitation everywhere.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { id: 'qc-6', artKind: 'caravan_horizon', eraLabelAr: 'الأمصار', eraLabelEn: 'All Provinces', titleAr: 'إرسال المصاحف شرقاً وغرباً', titleEn: 'Dispatched Across Lands', captionAr: 'قوافل تحمل النور الموثق إلى مكة والكوفة والبصرة والشام.', captionEn: 'Convoys delivering copies to Makkah, Kufa, Basra, and Damascus.', detailAr: 'انتشرت النسخ المعتمدة فحُفظ القرآن عبر القرون.', detailEn: 'Copies reached major centers, preserving textual unity for millennia.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
    ],
    timeline: [
      { yearAr: '12 هـ', yearEn: '12 AH', titleAr: 'الجمع الأول', titleEn: 'First Sheets', descAr: 'أمر به أبو بكر ونفّذه زيد بن ثابت.', descEn: 'Ordered by Abu Bakr, led by Zayd.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '13 هـ', yearEn: '13 AH', titleAr: 'حفظ الصحف لدى عمر ثم حفصة', titleEn: 'Archival Transfer', descAr: 'انتقلت الصحف لحفظها بأمانة.', descEn: 'Kept securely with Umar and then Hafsah.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
      { yearAr: '25 هـ', yearEn: '25 AH', titleAr: 'نسخ المصحف الإمام', titleEn: 'Standard Codex Copy', descAr: 'توحيد القراءة في عهد عثمان بن عفان.', descEn: 'Unified copies created under Uthman.', sourceAr: 'صحيح البخاري', sourceEn: 'Sahih al-Bukhari' },
    ],
    quiz: {
      questionAr: 'من الصحابي الذي أشار على عثمان بن عفان بتوحيد المصحف خوفاً من اختلاف القراءة في الأمصار؟',
      questionEn: 'Which Companion alerted Uthman to unify the Mushaf after observing regional differences?',
      optionsAr: ['حذيفة بن اليمان', 'أنس بن مالك', 'سعد بن أبي وقاص', 'جعفر بن أبي طالب'],
      optionsEn: ['Hudhayfah ibn al-Yaman', 'Anas ibn Malik', 'Sa’d ibn Abi Waqqas', 'Ja’far ibn Abi Talib'],
      answerIndex: 0,
      explanationAr: 'ورد في صحيح البخاري (كتاب فضائل القرآن) أن حذيفة بن اليمان قَدِم على عثمان فقال: «أدرك هذه الأمة قبل أن يختلفوا في الكتاب».',
      explanationEn: 'Sahih al-Bukhari records Hudhayfah returning from campaign and urging Uthman to preserve unity in Quranic recitation.',
      sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
      sourceEn: 'Sahih al-Bukhari',
    },
  },

  // ─────────────────── 12. DIWANS & BAYT AL-MAL ───────────────────
  {
    id: 'diwans-treasury',
    branchId: 'milestones',
    order: 12,
    titleAr: 'الدواوين وبيت المال',
    titleEn: 'Diwans & Public Treasury',
    epithetAr: 'بطولات خالدة · الحوكمة والعدل الاجتماعي',
    epithetEn: 'Enduring Achievement · Civic Stewardship & Welfare',
    lifespanAr: '15 – 40 هـ / 636 – 661 م',
    lifespanEn: '15 – 40 AH / 636 – 661 CE',
    reignOrEraAr: 'تأسيسها في عهد عمر بن الخطاب',
    reignOrEraEn: 'Established under Umar ibn al-Khattab',
    capitalAr: 'المدينة والكوفة والبصرة',
    capitalEn: 'Madinah, Kufa & Basra',
    summaryAr:
      'نقطة تحول في الإدارة المدنية: تدوين سجلات العطاء والخراج وتنظيم بيت المال لضمان حقوق الفقراء والأيتام والموظفين والولاة وفق مبدأ الرعاية والمساءلة.',
    summaryEn:
      'A milestone in civil administration: structured stipends, land registries, and accountable public funds supporting orphans, travelers, soldiers, and civil infrastructure.',
    heroArt: 'justice_scales',
    keyStatsAr: [
      { label: 'التأسيس', value: 'عهد عمر بن الخطاب' },
      { label: 'الوظيفة', value: 'حفظ الأموال والعطاء' },
      { label: 'المرجع', value: 'كتاب الخراج لأبي يوسف' },
    ],
    keyStatsEn: [
      { label: 'Founded', value: 'Caliphate of Umar' },
      { label: 'Purpose', value: 'Fair Public Allocation' },
      { label: 'Source', value: 'Kitab al-Kharaj' },
    ],
    bioTabs: [
      {
        id: 'principles',
        labelAr: 'مبدأ المسؤولية',
        labelEn: 'Accountability',
        headingAr: 'كلكم راعٍ وكلكم مسؤول عن رعيته',
        headingEn: 'Every steward is accountable',
        bodyAr:
          'ارتكز نظام بيت المال على المسؤولية الشرعية والشفافية المطلقة، فالمال مال الله ثم مال الأمة يُحفظ لحقوق المحتاجين والمصلحة العامة.',
        bodyEn:
          'Treasury stewardship rested on prophetic accountability: public wealth belonged to the community and was guarded for welfare and civic needs.',
        pointsAr: [
          'حديث المسؤولية الجماعية في صحيح البخاري ومسلم.',
          'توثيق الوارد والصادر في دفاتر منظمة.',
        ],
        pointsEn: [
          'Grounded in the Hadith of stewardship (Bukhari & Muslim).',
          'Revenues and allocations recorded in auditable ledgers.',
        ],
        quoteAr: '«كُلُّكُمْ رَاعٍ وَكُلُّكُمْ مَسْؤُولٌ عَنْ رَعِيَّتِهِ.»',
        quoteEn: '“Every one of you is a shepherd, and every one of you is responsible for those under his care.”',
        sourceAr: 'صحيح البخاري (كتاب الجمعة) · صحيح مسلم (كتاب الإمارة)',
        sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
      },
      {
        id: 'legacy',
        labelAr: 'الأثر الإداري',
        labelEn: 'Administrative Legacy',
        headingAr: 'من ديوان المدينة إلى إدارة الدولة الحديثة',
        headingEn: 'From early registries to civic institutions',
        bodyAr:
          'تطورت الدواوين لاحقاً لتشمل ديوان البريد، وديوان المظالم، وديوان الحسبة، وديوان الخراج، فشكّلت العمود الفقري للمدن الإسلامية الكبرى.',
        bodyEn:
          'Early diwans evolved into specialized departments of post, grievances, market fairness, and agriculture serving thriving cities for centuries.',
        pointsAr: [
          'تنظيم مخصصات الرعاية الاجتماعية للأطفال والأيتام.',
          'صيانة الطرق والقنوات والجسور من فائض الموارد.',
        ],
        pointsEn: [
          'Social stipends protecting children and orphans.',
          'Infrastructure upkeep for roads, canals, and bridges.',
        ],
        sourceAr: 'كتاب الخراج لأبي يوسف · تاريخ الطبري',
        sourceEn: 'Kitab al-Kharaj · Tarikh al-Tabari',
      },
    ],
    panels: [
      { id: 'dw-1', artKind: 'justice_scales', eraLabelAr: '15 هـ', eraLabelEn: '15 AH', titleAr: 'أساس العدل في القسمة', titleEn: 'Fair Distribution', captionAr: 'ميزان الحق أساس كل سجل مالي.', captionEn: 'Impartial scales guiding every stipend ledger.', detailAr: 'ضبط الموازين والمكاييل في الأسواق والمدن.', detailEn: 'Standardized weights and honest allocation.', sourceAr: 'صحيح البخاري ومسلم', sourceEn: 'Bukhari & Muslim' },
      { id: 'dw-2', artKind: 'scribe_scroll', eraLabelAr: '17 هـ', eraLabelEn: '17 AH', titleAr: 'دفاتر الديوان المنظمة', titleEn: 'Public Registers', captionAr: 'لفائف وسجلات بخطوط حبر أفقية نظيفة.', captionEn: 'Ledgers filled with clean horizontal ink lines.', detailAr: 'تدوين أسماء المستحقين والمخصصات بدقة.', detailEn: 'Recorded every stipend recipient systematically.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { id: 'dw-3', artKind: 'cedar_chest', eraLabelAr: 'بيت المال', eraLabelEn: 'Bayt al-Mal', titleAr: 'صيانة المال العام', titleEn: 'Safeguarded Treasury', captionAr: 'صندوق مؤمّن لحفظ حقوق الأمة.', captionEn: 'Locked cedar chest symbolizing public trust.', detailAr: 'عدم التصرف بالمال العام إلا في وجوهه المشروعة.', detailEn: 'Funds disbursed strictly for legitimate public purposes.', sourceAr: 'كتاب الخراج', sourceEn: 'Kitab al-Kharaj' },
      { id: 'dw-4', artKind: 'noria_wheel', eraLabelAr: 'المرافق العامة', eraLabelEn: 'Civic Works', titleAr: 'تمويل المياه والقنوات', titleEn: 'Funding Waterworks', captionAr: 'قنوات ونواعير تخدم المزارعين والأهالي.', captionEn: 'Aqueducts and water wheels funded for public use.', detailAr: 'إنشاء الجسور والآبار لتسهيل حياة المسافرين والمزارعين.', detailEn: 'Public investment supported irrigation, wells, and bridges.', sourceAr: 'كتاب الخراج', sourceEn: 'Kitab al-Kharaj' },
      { id: 'dw-5', artKind: 'caravan_horizon', eraLabelAr: 'طرق القوافل', eraLabelEn: 'Trade Corridors', titleAr: 'أمن الطرق والبريد', titleEn: 'Road Security & Post', captionAr: 'قوافل آمنة بين الأمصار.', captionEn: 'Secure caravan corridors uniting distant provinces.', detailAr: 'نظام البريد وحراسة الطرق لدعم التجارة والعلم.', detailEn: 'Organized postal relays accelerated news and fair trade.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { id: 'dw-6', artKind: 'seal_lamp', eraLabelAr: 'المساءلة', eraLabelEn: 'Oversight', titleAr: 'مراجعة الولاة سنوياً', titleEn: 'Annual Review', captionAr: 'خاتم الأمانة والمراجعة في موسم الحج.', captionEn: 'Seal of accountability reviewed annually during Hajj.', detailAr: 'اجتماع سنوي لمحاسبة الولاة وسماع شكاوى الرعية.', detailEn: 'Governors answered citizens’ concerns every year at Hajj.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
    ],
    timeline: [
      { yearAr: '15 هـ', yearEn: '636 CE', titleAr: 'بداية تنظيم الدواوين', titleEn: 'Early Diwan Registries', descAr: 'إنشاء ديوان العطاء والجند بالمدينة.', descEn: 'Military and stipend registries launched.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { yearAr: '17 هـ', yearEn: '638 CE', titleAr: 'توحيد السجلات المالية', titleEn: 'Standardized Accounting', descAr: 'إقرار التقويم الهجري لتاريخ المعاملات.', descEn: 'Hijri dating anchored administrative ledgers.', sourceAr: 'تاريخ الطبري', sourceEn: 'Tarikh al-Tabari' },
      { yearAr: '170 هـ', yearEn: '786 CE', titleAr: 'كتاب الخراج لأبي يوسف', titleEn: 'Abu Yusuf’s Kitab al-Kharaj', descAr: 'تأصيل فقه المال العام والضرائب العادلة.', descEn: 'Landmark manual on fair public finance.', sourceAr: 'كتاب الخراج', sourceEn: 'Kitab al-Kharaj' },
    ],
    quiz: {
      questionAr: 'ما الغرض الرئيس من إنشاء الدواوين في عهد عمر بن الخطاب رضي الله عنه؟',
      questionEn: 'What was the primary purpose of founding diwans during Umar’s caliphate?',
      optionsAr: ['تنظيم سجلات العطاء وبيت المال', 'منع التجارة بين المدن', 'إلغاء القضاء', 'تقليل عدد المكتبات'],
      optionsEn: ['Organizing stipends & public treasury', 'Blocking inter-city trade', 'Removing courts', 'Reducing libraries'],
      answerIndex: 0,
      explanationAr: 'أُنشئت الدواوين لضبط الوارد والصادر في بيت المال وحفظ حقوق الجند والفقراء وأبناء السبيل بعد اتساع الدولة.',
      explanationEn: 'Diwans were founded to record revenues, stipends, and welfare rights fairly across the growing commonwealth.',
      sourceAr: 'تاريخ الطبري · كتاب الخراج لأبي يوسف',
      sourceEn: 'Tarikh al-Tabari · Kitab al-Kharaj',
    },
  },
  // ───────── 13. AL-SHAARAWI: ORIGIN OF EXISTENCE & EARTH'S SIGNS ─────────
  {
    id: 'shaarawi-origin-earth',
    branchId: 'material_proofs',
    order: 13,
    titleAr: 'رحلة السؤال الأول: من الشجرة إلى الثمار',
    titleEn: 'The First Question: From Tree to Fruit',
    epithetAr: 'كتاب «الأدلة المادية على وجود الله» · الشيخ محمد متولي الشعراوي',
    epithetEn: 'Material Proofs of Allah · Sheikh Muhammad Metwalli al-Shaarawi',
    lifespanAr: 'أسباب الوجود · وفي الأرض آيات',
    lifespanEn: 'Origins of Existence · Signs on Earth',
    reignOrEraAr: 'سلسلة التأمل العقلي المصوّرة (1 / 2)',
    reignOrEraEn: 'Illustrated Rational Reflections (1 / 2)',
    capitalAr: 'من الطبيعة والحس إلى الإيمان',
    capitalEn: 'From Observable Reality to Faith',
    summaryAr: 'قصة بصرية مشوّقة تتبّع سؤال الشيخ الشعراوي الشهير حول «الشجرة الأولى» وتنوّع الثمار الخارجة من تربة واحدة وماء واحد، وكيف يقود العقل المنصف إلى الخالق سبحانه.',
    summaryEn: 'A vivid visual journey tracing Sheikh al-Shaarawi’s famous argument of the “First Tree” and the diversity of fruits grown from one soil and one water.',
    heroArt: 'proof_first_tree',
    keyStatsAr: [
      { label: 'الأصل', value: 'الشجرة الأولى' },
      { label: 'الآية', value: 'الطور: 35' },
      { label: 'اللوحات', value: '6 مشاهد' },
    ],
    keyStatsEn: [
      { label: 'Core Proof', value: 'First Tree' },
      { label: 'Quranic Ref', value: '52:35' },
      { label: 'Panels', value: '6 Scenes' },
    ],
    bioTabs: [
      {
        id: 'tree-proof',
        labelAr: 'دليل الشجرة الأولى',
        labelEn: 'First Tree Proof',
        headingAr: 'كيف يهدم سؤال واحد فكرة الخلق الذاتي؟',
        headingEn: 'How One Simple Question Traces Back to Creation',
        bodyAr: 'يبدأ الشيخ محمد متولي الشعراوي رحلته العقلية من شيء مادي بسيط بين أيدينا: قطعة الخشب. كلما سألنا من أين أتت، عدنا خطوةً إلى الوراء: من المتجر إلى الغابة، ومن الغابة إلى الشتلة، ومن الشتلة إلى شجرة سابقة، حتى يقف العقل أمام حقيقة حتمية لا مفر منها: لا بد من «أصلٍ أوّل» أُوجد من عدم.',
        bodyEn: 'Sheikh al-Shaarawi starts with something tangible: a piece of wood. Tracing it backward—from workshop to forest, sapling, and parent tree—inevitably leads the honest mind to one inescapable conclusion: there must be a First Origin brought into being from nothing.',
        pointsAr: [
          'الإنسان لا يخلق المادة من عدم، بل يصنع ويُشكّل من مادةٍ موجودةٍ أصلاً.',
          'التسلسل إلى ما لا نهاية بلا بداية أمرٌ يرفضه العقل السليم.',
          'قال تعالى: ﴿أَمْ خُلِقُوا مِنْ غَيْرِ شَيْءٍ أَمْ هُمُ الْخَالِقُونَ﴾ (الطور: 35).',
        ],
        pointsEn: [
          'Humans transform existing matter; they never bring raw existence out of nothing.',
          'An infinite chain with no starting cause collapses under sound reason.',
          '“Were they created by nothing, or were they the creators [of themselves]?” (52:35).',
        ],
        quoteAr: 'كل صانعٍ بشري يستعير مادتَه مما خلقه الله؛ فمن أوجد المادة الأولى قبل كل صانع؟',
        quoteEn: 'Every human maker borrows material already created—so who originated the very first material?',
        sourceAr: 'الأدلة المادية على وجود الله (الفصل الأول: أسباب الوجود) · سورة الطور: 35',
        sourceEn: 'Material Proofs of Allah (Ch. 1) · Surah At-Tur 52:35',
      },
      {
        id: 'fruits-proof',
        labelAr: 'تنوع الثمار والماء الواحد',
        labelEn: 'Fruits & One Water',
        headingAr: 'مصنعٌ واحد ينتج آلاف الألوان والطعوم والأغلفة',
        headingEn: 'One Soil, One Water, Countless Designed Forms',
        bodyAr: 'في فصل «وفي الأرض آيات»، يلفت الشيخ الشعراوي النظر إلى مشهدٍ نراه كل يوم دون أن نُطيل التأمل فيه: الأرض واحدة، والماء واحد، والشمس واحدة، ومع ذلك تخرج ثمارٌ متباينة في الطعم واللون والرائحة والغلاف وطريقة الحفظ.',
        bodyEn: 'In “Signs on Earth,” al-Shaarawi invites us to pause before an everyday miracle: identical soil, rain, and sunlight yield completely different tastes, scents, textures, and protective shells.',
        pointsAr: [
          'ثمارٌ نأكل ظاهرها ونترك نواتها مثل الخوخ والمشمش.',
          'ثمارٌ نقشر غلافها الخارجي اللين مثل البرتقال والموز والبطيخ.',
          'ثمارٌ محفوظةٌ في قشرةٍ صلبة تحفظها زمناً طويلاً كالجوز واللوز والبندق.',
          'قال تعالى: ﴿يُسْقَىٰ بِمَاءٍ وَاحِدٍ وَنُفَضِّلُ بَعْضَهَا عَلَىٰ بَعْضٍ فِي الْأُكُلِ﴾ (الرعد: 4).',
        ],
        pointsEn: [
          'Fruits eaten from the outside with a hard pit inside (peaches, apricots).',
          'Fruits sealed in a soft peel to be removed (oranges, melons).',
          'Nuts armored in hard shells built for long storage (walnuts, almonds, hazelnuts).',
          '“…watered with one water, yet We make some excel others in taste” (13:4).',
        ],
        sourceAr: 'الأدلة المادية على وجود الله (وفي الأرض آيات) · سورة الرعد: 4',
        sourceEn: 'Material Proofs of Allah (Signs on Earth) · Surah Ar-Ra’d 13:4',
      },
    ],
    panels: [
      {
        id: 'sh1-1',
        artKind: 'proof_wood_craft',
        eraLabelAr: 'المشهد 1 · بداية التحقيق',
        eraLabelEn: 'Scene 1 · The Inquiry',
        titleAr: 'سؤال الخشب: من أين بدأ كل شيء؟',
        titleEn: 'The Wood Question: Where Did It Begin?',
        captionAr: 'امسك قطعة خشب وتتبّع قصتها خطوةً بخطوة… ستصل إلى سرّ يوقف كل مكابر.',
        captionEn: 'Trace a piece of timber backward step by step—until you stand before the first spark of creation.',
        detailAr: 'يضرب الشيخ الشعراوي مثلاً مألوفاً: لو سألتَ التاجر من أين جاء الخشب؟ قال: من الغابة. ومن أين نبتت الغابة؟ من شتلاتٍ سبقتها. وهكذا يعود بك العقل عبر الأجيال حتى لا يبقى إلا سؤالٌ واحد يهزّ القلب: مَن أوجد الشجرة الأولى حين لم يكن هناك خشبٌ ولا بذرة؟',
        detailEn: 'Al-Shaarawi asks a simple detective question: the merchant points to the forest, the forest to earlier saplings—until reason reaches the unavoidable start: who brought the very first tree into existence when no seed existed?',
        sourceAr: 'الأدلة المادية على وجود الله · الفصل الأول (أسباب الوجود)',
        sourceEn: 'Material Proofs of Allah · Ch. 1 (Origins of Existence)',
      },
      {
        id: 'sh1-2',
        artKind: 'proof_first_tree',
        eraLabelAr: 'المشهد 2 · لحظة الحقيقة',
        eraLabelEn: 'Scene 2 · Moment of Truth',
        titleAr: 'الشجرة الأولى والخلق من العدم',
        titleEn: 'The First Tree & Creation Ex Nihilo',
        captionAr: 'كل ما يصنعه البشر تحويلٌ لموجود… أما إيجاد الأصل من عدم فصفة الله وحده.',
        captionEn: 'Human craft rearranges existing matter; originating existence from nothing belongs to Allah alone.',
        detailAr: 'حتى لو طوّر الإنسان البذور أو صنع الأثاث والآلات، فهو يعمل دائماً داخل خامات لم يصنعها. وهنا تتجلى الآية الكريمة: ﴿أَمْ خُلِقُوا مِنْ غَيْرِ شَيْءٍ أَمْ هُمُ الْخَالِقُونَ﴾ (الطور: 35)؛ فلا يُعقل أن يوجد شيء من لا شيء، ولا أن يخلق المخلوق نفسه قبل أن يوجد.',
        detailEn: 'Even advanced engineering borrows matter already made. Surah At-Tur (52:35) frames the clear logical choice: nothing cannot produce something, and a creature cannot create itself before existing.',
        sourceAr: 'سورة الطور: 35 · الأدلة المادية على وجود الله',
        sourceEn: 'Surah At-Tur 52:35 · Material Proofs of Allah',
      },
      {
        id: 'sh1-3',
        artKind: 'proof_fruits_earth',
        eraLabelAr: 'المشهد 3 · مختبر الطبيعة',
        eraLabelEn: 'Scene 3 · Nature’s Lab',
        titleAr: 'تربةٌ واحدة وماءٌ واحد… ومع ذلك تختلف الثمار!',
        titleEn: 'One Soil, One Water — Yet Endless Variety!',
        captionAr: 'لو كان الأمر مصادفةً، فكيف يخرج من الطين الواحد حُلو وحامض وعَذب ومُرّ؟',
        captionEn: 'From identical soil and water emerge sweetness, citrus tang, rich oils, and distinct fragrances.',
        detailAr: 'يتوقف الشيخ الشعراوي عند عجائب البستان: هذه الشجرة تمتص نفس الماء وهذه التي بجانبها تشرب من نفس المطر وتنمو في نفس التربة؛ ثم تعطينا هذه برتقالةً عطرةً مقسّمةً بفصوص، وتعطينا تلك خوخةً ناعمةً، وأخرى تيناً مملوءاً بالبذور الدقيقة.',
        detailEn: 'Two trees standing side by side drink the same rain and draw from the same earth—yet one produces segmented citrus, another soft peaches, and another intricate figs.',
        sourceAr: 'سورة الرعد: 4 · الأدلة المادية على وجود الله',
        sourceEn: 'Surah Ar-Ra’d 13:4 · Material Proofs of Allah',
      },
      {
        id: 'sh1-4',
        artKind: 'proof_fruit_shells',
        eraLabelAr: 'المشهد 4 · هندسة التغليف',
        eraLabelEn: 'Scene 4 · Packaging Wisdom',
        titleAr: 'أسرار القشور الصلبة واللينة والتخزين الطبيعي',
        titleEn: 'Shells, Peels & Built-In Preservation',
        captionAr: 'كل ثمرةٍ وصلتك مُغلّفةً بعبوةٍ تناسب زمنها وطريقة أكلها!',
        captionEn: 'Every fruit arrives wrapped in natural packaging tailored to its season and shelf life.',
        detailAr: 'يلفت الكتاب النظر إلى براعة «التعبئة الإلهية»: ثمرة سريعة النضج كالتين والكرز يسهل تناولها مباشرة، وثمرة كالبرتقال تَحمي عصيرها بقشرةٍ عازلة، وأخرى كالجوز واللوز تُحفظ داخل درعٍ خشبي صلب لتدوم شهوراً دون أن تفسد!',
        detailEn: 'Soft summer fruits invite immediate eating; citrus fruits seal in their juice with aromatic rinds; walnuts and almonds wear wooden armor that keeps them fresh for months.',
        sourceAr: 'الأدلة المادية على وجود الله · وفي الأرض آيات',
        sourceEn: 'Material Proofs of Allah · Signs on Earth',
      },
      {
        id: 'sh1-5',
        artKind: 'proof_earth_cycles',
        eraLabelAr: 'المشهد 5 · إحياء الأرض',
        eraLabelEn: 'Scene 5 · Resurrection of Earth',
        titleAr: 'المطر: كيف تنبض الحياة في أرضٍ ميتة؟',
        titleEn: 'Rain: Life Awakening in Barren Earth',
        captionAr: 'ترابٌ جافّ ساكن… تهطل عليه قطرات المطر فينفجر خُضرةً وسنابل وحياة!',
        captionEn: 'Dry silent dust receives measured rain—and bursts forth in green wheat, palms, and blossoms.',
        detailAr: 'تتكامل دورة الماء بدقةٍ مذهلة: شمسٌ تُبخّر ماء البحر المالح فتجعله بخاراً عذباً، ورياحٌ تسوقه سحاباً ثقيلاً، ومطرٌ ينزل بقدرٍ محسوبٍ فيوقظ البذور الكامنة في التربة، لتُشير كل سنبلةٍ إلى الخالق القدير.',
        detailEn: 'Solar heat lifts pure vapor from salty seas, winds carry heavy clouds over mountains, and measured rain awakens dormant seeds—an unmistakable cycle of care and design.',
        sourceAr: 'سورة البقرة: 164 · سورة فصلت: 39',
        sourceEn: 'Surah Al-Baqarah 2:164 · Surah Fussilat 41:39',
      },
      {
        id: 'sh1-6',
        artKind: 'proof_golden_printing',
        isQuran: true,
        eraLabelAr: 'المشهد 6 · خلاصة الفصل',
        eraLabelEn: 'Scene 6 · Chapter Reflection',
        titleAr: 'آياتٌ مكتوبة في الأرض قبل السطور',
        titleEn: 'Signs Written Across Earth & Revelation',
        captionAr: 'كما أُنزل القرآن كتاباً مقروءاً، نُشرت في الكون آياتٌ تُرى بالبصر والبصيرة.',
        captionEn: 'Just as revelation is read with the eye, creation is a living book read with heart and reason.',
        detailAr: 'في سورة الذاريات يقول الله تعالى: ﴿وَفِي الْأَرْضِ آيَاتٌ لِّلْمُوقِنِينَ﴾ (الذاريات: 20). كلما تأمّل الإنسان بصدقٍ وتواضع، أدرك أن العالم ليس ركاماً أعمى، بل لوحةٌ متقنةٌ تدلّ على مبدعها جلّ جلاله.',
        detailEn: '“And on the earth are signs for the certain [in faith]” (51:20). Honest observation transforms everyday nature into clear testimony of a Wise Creator.',
        sourceAr: 'سورة الذاريات: 20 · الأدلة المادية على وجود الله',
        sourceEn: 'Surah Adh-Dhariyat 51:20 · Material Proofs of Allah',
      },
    ],
    timeline: [
      { yearAr: 'الخطوة 1', yearEn: 'Step 1', titleAr: 'رصد الموجودات', titleEn: 'Observe the Tangible', descAr: 'البدء بشيء محسوس كالخشب أو الثمرة أو قطرة الماء.', descEn: 'Start with ordinary physical objects like wood, fruit, or rain.', sourceAr: 'الأدلة المادية', sourceEn: 'Material Proofs' },
      { yearAr: 'الخطوة 2', yearEn: 'Step 2', titleAr: 'البحث عن الأصل الأول', titleEn: 'Trace the First Cause', descAr: 'الرجوع في السلسلة السببية حتى الوصول إلى لحظة الإيجاد من عدم.', descEn: 'Follow the causal chain back to creation ex nihilo.', sourceAr: 'سورة الطور: 35', sourceEn: '52:35' },
      { yearAr: 'الخطوة 3', yearEn: 'Step 3', titleAr: 'تدبّر تنوّع الثمار', titleEn: 'Reflect on Diversity', descAr: 'ملاحظة اختلاف الطعوم والأغلفة رغم وحدة التربة والماء.', descEn: 'Notice vastly different forms emerging from one soil and water.', sourceAr: 'سورة الرعد: 4', sourceEn: '13:4' },
    ],
    quiz: {
      questionAr: 'ما الفكرة المحورية في مثال «الشجرة الأولى» للشيخ الشعراوي؟',
      questionEn: 'What is the core point of Sheikh al-Shaarawi’s “First Tree” example?',
      optionsAr: [
        'أن كل سلسلةٍ من الموجودات لا بد أن تنتهي إلى خالقٍ أوجد الأصل من عدم',
        'أن الإنسان قادر على خلق الشجرة من لا شيء',
        'أن الغابات لا تحتاج إلى ماء أو تربة',
        'أن جميع الثمار لها نفس الطعم والقشرة',
      ],
      optionsEn: [
        'Every chain of existing things must begin with a Creator who originated the first from nothing',
        'Humans can create trees from nothingness',
        'Forests need neither water nor soil',
        'All fruits share the same peel and flavor',
      ],
      answerIndex: 0,
      explanationAr: 'يبين المثال أن البشر يصنعون مما هو موجود أصلاً، أما إيجاد الأصل الأول من عدم فلا يقدر عليه إلا الله سبحانه.',
      explanationEn: 'Humans only craft from existing materials; originating existence from nothing belongs solely to Allah.',
      sourceAr: 'الأدلة المادية على وجود الله · سورة الطور: 35',
      sourceEn: 'Material Proofs of Allah · Surah At-Tur 52:35',
    },
  },
  // ───────── 14. AL-SHAARAWI: COSMIC ORDER, CHANCE & HUMAN WONDER ─────────
  {
    id: 'shaarawi-cosmos-self',
    branchId: 'material_proofs',
    order: 14,
    titleAr: 'دقة الكون وبطلان المصادفة وآيات الأنفس',
    titleEn: 'Cosmic Precision, Chance & Signs Within',
    epithetAr: 'كتاب «الأدلة المادية على وجود الله» · الشيخ محمد متولي الشعراوي',
    epithetEn: 'Material Proofs of Allah · Sheikh Muhammad Metwalli al-Shaarawi',
    lifespanAr: 'الكون المحكم · وفي أنفسكم أفلا تبصرون',
    lifespanEn: 'Cosmic Order · Signs Within Yourselves',
    reignOrEraAr: 'سلسلة التأمل العقلي المصوّرة (2 / 2)',
    reignOrEraEn: 'Illustrated Rational Reflections (2 / 2)',
    capitalAr: 'الحساب الفلكي · هندسة الحياة · بطلان الصدفة',
    capitalEn: 'Celestial Order · Design in Life · Refuting Blind Chance',
    summaryAr: 'مغامرة معرفية مثيرة تكشف استحالة نشوء النظام الكوني بالصدفة عبر مثال «الحروف المبعثرة»، ودوران الأفلاك بدقة، والإعجاز المذهل في خلق الإنسان وتوازن الكون.',
    summaryEn: 'An exciting illustrated exploration refuting blind chance through the famous scattered-blocks analogy, harmonic planetary orbits, and the breathtaking design of human life.',
    heroArt: 'proof_cosmos_orbits',
    keyStatsAr: [
      { label: 'الحجة', value: 'استحالة الصدفة' },
      { label: 'الآية', value: 'فصلت: 53' },
      { label: 'اللوحات', value: '6 مشاهد' },
    ],
    keyStatsEn: [
      { label: 'Core Proof', value: 'Design vs Chance' },
      { label: 'Quranic Ref', value: '41:53' },
      { label: 'Panels', value: '6 Scenes' },
    ],
    bioTabs: [
      {
        id: 'chance-refuted',
        labelAr: 'دحض المصادفة',
        labelEn: 'Refuting Chance',
        headingAr: 'هل تصنع الحروف المبعثرة قصيدةً موزونة؟',
        headingEn: 'Can Scattered Blocks Ever Compose a Poem?',
        bodyAr: 'يوضح منهج الكتاب والمناظرات العقلية الردَّ على فكرة «المصادفة العمياء»: إذا كان العقل يرفض تماماً أن تتناثر قوالب مطبعة عشوائياً فتصطف وحدها لتكتب قصيدة شعر بليغة أو كتاباً علمياً دقيقاً، فكيف يُعقل أن تنشأ مليارات المجرات والقوانين الفيزيائية والخلايا الحية بلا صانعٍ عليم حكيم؟',
        bodyEn: 'If no rational person believes scattered metal blocks could spontaneously fall into a flawless poem or textbook, how could billions of finely tuned galaxies, physical constants, and living cells arise without an All-Knowing Maker?',
        pointsAr: [
          'الصدفة لا تنتج قانوناً ثابتاً يتكرر بدقة عبر مليارات السنين.',
          'كل نظام دقيق يشهد تلقائياً على علم وإرادة وحكمة من أبدعه.',
          'قال تعالى: ﴿سَنُرِيهِمْ آيَاتِنَا فِي الْآفَاقِ وَفِي أَنفُسِهِمْ حَتَّىٰ يَتَبَيَّنَ لَهُمْ أَنَّهُ الْحَقُّ﴾ (فصلت: 53).',
        ],
        pointsEn: [
          'Blind randomness cannot produce stable laws that hold reliably across eons.',
          'Every complex, purposeful system points directly to knowledge, will, and wisdom.',
          '“We will show them Our signs in the horizons and within themselves…” (41:53).',
        ],
        sourceAr: 'الأدلة المادية على وجود الله · سورة فصلت: 53',
        sourceEn: 'Material Proofs of Allah · Surah Fussilat 41:53',
      },
      {
        id: 'within-selves',
        labelAr: 'وفي أنفسكم',
        labelEn: 'Within Yourselves',
        headingAr: 'أعظم دليلٍ تحمله بين ضلوعك',
        headingEn: 'The Closest Evidence Lives Inside You',
        bodyAr: 'في فصل «وفي أنفسكم أفلا تبصرون»، يوجّه الشيخ الشعراوي الأنظار إلى داخل الإنسان نفسه: القلب الذي ينبض بلا انقطاع دون أمرٍ منك، وتآلف أجهزة الجسم، ودقة العين والأذن، وحيرة العلم البشري أمام سرّ الروح والحياة.',
        bodyEn: 'Turning inward, al-Shaarawi reflects on the miracles we carry effortlessly: a heart beating without our conscious command, synchronized organs, calibrated sight and hearing, and the mystery of life itself.',
        pointsAr: [
          'القلب يعمل ليل نهار وأنت نائم وغافل بتدبيرٍ لا يتوقف.',
          'العين تلتقط الضوء وتفرز الألوان وتكيّف البؤرة في جزءٍ من الثانية.',
          'القرآن يدعونا للنظر في أنفسنا: ﴿وَفِي أَنفُسِكُمْ ۚ أَفَلَا تُبْصِرُونَ﴾ (الذاريات: 21).',
        ],
        pointsEn: [
          'Your heart pumps faithfully day and night even while you sleep.',
          'The eye balances light, color, and focus in fractions of a second.',
          '“And within yourselves—will you not then see?” (51:21).',
        ],
        sourceAr: 'الأدلة المادية على وجود الله (وفي أنفسكم) · الذاريات: 21',
        sourceEn: 'Material Proofs of Allah · Surah Adh-Dhariyat 51:21',
      },
    ],
    panels: [
      {
        id: 'sh2-1',
        artKind: 'proof_golden_printing',
        isQuran: true,
        eraLabelAr: 'المشهد 1 · التحدي العقلي',
        eraLabelEn: 'Scene 1 · Thought Experiment',
        titleAr: 'قوالب مبعثرة أم كتابٌ محكم السطور؟',
        titleEn: 'Scattered Blocks or an Ordered Book?',
        captionAr: 'لو ألقيتَ مكعباتٍ عشوائياً على الطاولة… هل ستصطف يوماً لتُشكّل كتاباً متقناً؟',
        captionEn: 'Toss blank blocks across a table—would random falls ever arrange themselves into a masterwork?',
        detailAr: 'كلما زاد النظام وتعقّدت التفاصيل، استحال القول بالصدفة. هذا المثال المشهور في الرد على المادية يجعل الحقيقة قريبة من ذهن كل قارئ: النظام والإتقان والانسجام لا يصدر إلا عن عليمٍ حكيم.',
        detailEn: 'The more intricate and harmonious a structure is, the more impossible blind chance becomes. Every ordered work testifies to intention, knowledge, and mastery.',
        sourceAr: 'الأدلة المادية على وجود الله · دحض المصادفة',
        sourceEn: 'Material Proofs of Allah · Refuting Blind Chance',
      },
      {
        id: 'sh2-2',
        artKind: 'proof_cosmos_orbits',
        eraLabelAr: 'المشهد 2 · سماءٌ بحساب',
        eraLabelEn: 'Scene 2 · Calculated Skies',
        titleAr: 'أفلاكٌ تجري في مداراتها بلا تصادم',
        titleEn: 'Orbits Gliding in Harmonic Precision',
        captionAr: 'شمسٌ وقمر وكواكب تسبح بسرعاتٍ هائلة في مساراتها دون أن يضطرب الميزان!',
        captionEn: 'Sun, moon, and planets sweep along exact paths—never drifting into chaos.',
        detailAr: 'يتجلى هذا النظام الفلكي المهيب في قوله تعالى: ﴿لَا الشَّمْسُ يَنبَغِي لَهَا أَن تُدْرِكَ الْقَمَرَ وَلَا اللَّيْلُ سَابِقُ النَّهَارِ ۚ وَكُلٌّ فِي فَلَكٍ يَسْبَحُونَ﴾ (يس: 40). دقة المدارات تعاقب الليل والنهار والفصول لحفظ الحياة على الأرض.',
        detailEn: '“Each is swimming in its orbit” (36:40). Balanced gravitational paths sustain day, night, seasons, and the delicate climate that allows life to flourish.',
        sourceAr: 'سورة يس: 38–40 · الأدلة المادية على وجود الله',
        sourceEn: 'Surah Ya-Sin 36:38–40 · Material Proofs of Allah',
      },
      {
        id: 'sh2-3',
        artKind: 'proof_self_heart',
        eraLabelAr: 'المشهد 3 · هندسة الجمال والإتقان',
        eraLabelEn: 'Scene 3 · Precision & Beauty',
        titleAr: 'من خلية النحل إلى انكسار الضوء!',
        titleEn: 'From Honeycombs to Refracted Light!',
        captionAr: 'الشكل السداسي في الشمع، ولولب الأصداف، وتحليل الضوء الأبيض إلى ألوان… لغةٌ واحدة للإتقان.',
        captionEn: 'Hexagonal honeycombs, spiral shells, and light split through a prism all speak one language of design.',
        detailAr: 'لماذا تبني النحلة بيوتها سداسية الأضلاع؟ لأنها أمتن شكلٍ هندسي وأوفره للشمع وأكمله مساحةً! ولماذا ينكسر الضوء وفق قوانين ثابتة؟ لأن كل ذرةٍ في الوجود خُضِعت لـ﴿صُنْعَ اللَّهِ الَّذِي أَتْقَنَ كُلَّ شَيْءٍ﴾ (النمل: 88).',
        detailEn: 'Bees build optimal hexagons without geometry textbooks; prisms divide light by unwavering laws. Every pattern reflects “the work of Allah, who perfected all things” (27:88).',
        sourceAr: 'سورة النمل: 88 · الأدلة المادية على وجود الله',
        sourceEn: 'Surah An-Naml 27:88 · Material Proofs of Allah',
      },
      {
        id: 'sh2-4',
        artKind: 'proof_inner_pulse',
        eraLabelAr: 'المشهد 4 · المعجزة القريبة',
        eraLabelEn: 'Scene 4 · The Miracle Within',
        titleAr: 'وفي أنفسكم أفلا تبصرون؟',
        titleEn: 'Within Yourselves — Will You Not See?',
        captionAr: 'لا تحتاج لسفرٍ بعيد إلى المجرات… أعظم مختبرٍ معجزٍ يسكن في جسمك الآن!',
        captionEn: 'You need not voyage to distant galaxies—one of the most intricate wonders lives inside your own body.',
        detailAr: 'يتساءل الشيخ الشعراوي: من الذي يضخّ الدم في عروقك أثناء نومك؟ ومن الذي يأمر الرئتين بالتنفس؟ ومن الذي يصوّن العين من الجفاف برمشةٍ غير إرادية؟ كلها دلائل حية على القيّوم الذي لا تأخذه سنةٌ ولا نوم.',
        detailEn: 'Who directs your heartbeat while you sleep, guides every breath, and protects your eyes with automatic blinks? Every involuntary system testifies to the Ever-Sustaining Lord.',
        sourceAr: 'سورة الذاريات: 21 · الأدلة المادية على وجود الله',
        sourceEn: 'Surah Adh-Dhariyat 51:21 · Material Proofs of Allah',
      },
      {
        id: 'sh2-5',
        artKind: 'proof_earth_cycles',
        eraLabelAr: 'المشهد 5 · حدود العلم البشري',
        eraLabelEn: 'Scene 5 · Humility of Knowledge',
        titleAr: 'فرقٌ هائل بين الصنعة البشرية والخلق الإلهي',
        titleEn: 'Human Invention vs Divine Creation',
        captionAr: 'الآلة البشرية تستهلك الطاقة وتصدأ وتتوقف… أما الحياة فتحمل تجدّدها وتوازنها داخلها.',
        captionEn: 'Machines wear down and require outside repairs; living ecosystems renew, adapt, and heal from within.',
        detailAr: 'مهما بلغ تقدم الحضارات والتقنيات، يظل الإنسان يكتشف قوانين وضعها الله أصلاً ولا يضع قوانين للكون من عنده. فاكتشاف القانون ليس خلقاً له، بل قراءةٌ متواضعة في كتاب الصانع الأعظم.',
        detailEn: 'No matter how far science advances, humans discover laws already written into the universe rather than inventing them from scratch.',
        sourceAr: 'الأدلة المادية على وجود الله · فصل الدليل الغيبي والكوني',
        sourceEn: 'Material Proofs of Allah · Cosmic Reflections',
      },
      {
        id: 'sh2-6',
        artKind: 'proof_cosmos_orbits',
        eraLabelAr: 'المشهد 6 · الختام المشع',
        eraLabelEn: 'Scene 6 · Final Reflection',
        titleAr: 'وفي كل شيء له آيةٌ تدلّ على أنه واحد',
        titleEn: 'In Everything There Is a Clear Sign',
        captionAr: 'من الشجرة الأولى، إلى قطرة المطر، إلى مدار القمر… كلها تشير إلى خالقٍ واحدٍ عظيم.',
        captionEn: 'From the first tree and raindrop to the moon’s orbit—every layer points to One Wise Creator.',
        detailAr: 'بهذا الأسلوب السلس المشوّق، يختتم الإمام الشعراوي دعوته بأن يتأمل العقل المفتوح بصفاء، ليهتدي بالإدراك المادي والحجة العقلية إلى طمأنينة الإيمان ومعرفة الله الخالق الودود المهيمن.',
        detailEn: 'With clarity and warmth, al-Shaarawi concludes that an open, honest mind moves naturally from tangible observation to calm, confident faith in the One Creator.',
        sourceAr: 'سورة فصلت: 53 · الأدلة المادية على وجود الله',
        sourceEn: 'Surah Fussilat 41:53 · Material Proofs of Allah',
      },
    ],
    timeline: [
      { yearAr: 'الآفاق', yearEn: 'Horizons', titleAr: 'نظام الأفلاك والمدارات', titleEn: 'Harmonic Orbits', descAr: 'حساب دقيق لحركة الشمس والقمر والكواكب وتعاقب الليل والنهار.', descEn: 'Balanced orbits governing day, night, and seasons.', sourceAr: 'سورة يس: 40', sourceEn: '36:40' },
      { yearAr: 'البرهان', yearEn: 'Argument', titleAr: 'بطلان الصدفة العمياء', titleEn: 'Design vs Randomness', descAr: 'مثال قوالب الحروف المبعثرة يثبت استحالة نشوء النظام عشوائياً.', descEn: 'Scattered blocks illustrate why complex order requires intention.', sourceAr: 'الأدلة المادية', sourceEn: 'Material Proofs' },
      { yearAr: 'الأنفس', yearEn: 'Within', titleAr: 'آيات خلق الإنسان', titleEn: 'Wonders of the Self', descAr: 'تآلف القلب والعين والأعصاب في منظومة حيوية متكاملة.', descEn: 'Heart, sight, and breathing working harmoniously day and night.', sourceAr: 'سورة الذاريات: 21', sourceEn: '51:21' },
    ],
    quiz: {
      questionAr: 'ما الدلالة الرئيسة لمثال «قوالب الحروف المبعثرة» في الرد على فكرة المصادفة؟',
      questionEn: 'What does the “scattered blocks” thought experiment demonstrate against blind chance?',
      optionsAr: [
        'أن النظام المعقد المتقن يستحيل أن ينشأ عشوائياً دون عليمٍ حكيم',
        'أن الرياح تستطيع تأليف كتب علمية بمفردها',
        'أن الكواكب تتحرك بلا أي قوانين ثابتة',
        'أن التأمل العقلي غير مفيد',
      ],
      optionsEn: [
        'Intricate, purposeful order cannot emerge randomly without a knowing, wise Maker',
        'Random wind alone can author complex science books',
        'Planets move without any consistent physical laws',
        'Rational reflection has no place in faith',
      ],
      answerIndex: 0,
      explanationAr: 'كما لا يمكن أن تتناثر الحروف عشوائياً لتصنع قصيدة محكمة، يستحيل أن ينشأ هذا الكون المنظّم وقوانينه الدقيقة بالمصادفة العمياء.',
      explanationEn: 'Just as random scattered blocks do not spontaneously form a poem, a finely tuned cosmos cannot arise from blind chance.',
      sourceAr: 'الأدلة المادية على وجود الله · سورة فصلت: 53',
      sourceEn: 'Material Proofs of Allah · Surah Fussilat 41:53',
    },
  },
];

export const KHILAFA_ENCYCLOPEDIA: KhilafaEncyclopediaItem[] = [
  {
    id: 'enc-1',
    category: 'hadith',
    titleAr: 'حديث الصحبة والخُلة (أبو بكر)',
    titleEn: 'Hadith of Brotherhood (Abu Bakr)',
    eraAr: 'صحيح البخاري ومسلم',
    eraEn: 'Bukhari & Muslim',
    summaryAr: 'من أصح ما ورد في مكانة أبي بكر الصديق وصحبته الخاصة للنبي ﷺ.',
    summaryEn: 'Among the most authentic narrations attesting Abu Bakr’s singular companionship.',
    quoteAr: '«لَوْ كُنْتُ مُتَّخِذًا مِنْ أُمَّتِي خَلِيلًا لَاتَّخَذْتُ أَبَا بَكْرٍ، وَلَكِنْ أَخِي وَصَاحِبِي.»',
    quoteEn: '“Had I taken a khalil from my Ummah, I would have taken Abu Bakr; rather, he is my brother and companion.”',
    sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · صحيح مسلم (كتاب فضائل الصحابة)',
    sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
    relatedChapterId: 'abu-bakr',
    artKind: 'bayah_hands',
  },
  {
    id: 'enc-2',
    category: 'hadith',
    titleAr: 'حديث الملهمين المحدثين (عمر)',
    titleEn: 'Hadith of Inspired Counsel (Umar)',
    eraAr: 'صحيح البخاري ومسلم',
    eraEn: 'Bukhari & Muslim',
    summaryAr: 'تأكيد البصيرة الإيمانية والسداد الذي عُرف به الفاروق عمر بن الخطاب.',
    summaryEn: 'Affirming Umar’s keen discernment and guided counsel.',
    quoteAr: '«لَقَدْ كَانَ فِيمَا قَبْلَكُمْ مِنَ الْأُمَمِ مُحَدَّثُونَ، فَإِنْ يَكُ فِي أُمَّتِي أَحَدٌ فَإِنَّهُ عُمَرُ.»',
    quoteEn: '“Among the nations before you were inspired persons; if there is one in my Ummah, it is Umar.”',
    sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · صحيح مسلم (كتاب فضائل الصحابة)',
    sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
    relatedChapterId: 'umar',
    artKind: 'justice_scales',
  },
  {
    id: 'enc-3',
    category: 'hadith',
    titleAr: 'حديث الحياء (عثمان بن عفان)',
    titleEn: 'Hadith of Modesty (Uthman)',
    eraAr: 'صحيح مسلم',
    eraEn: 'Sahih Muslim',
    summaryAr: 'شهادة نبوية فريدة بحياء عثمان وعفة خلقه.',
    summaryEn: 'The Prophet’s ﷺ enduring testimony to Uthman’s modesty.',
    quoteAr: '«أَلَا أَسْتَحِي مِنْ رَجُلٍ تَسْتَحِي مِنْهُ الْمَلَائِكَةُ.»',
    quoteEn: '“Should I not feel modesty before a man before whom the angels feel modesty?”',
    sourceAr: 'صحيح مسلم (كتاب فضائل الصحابة)',
    sourceEn: 'Sahih Muslim (Fada’il al-Sahaba)',
    relatedChapterId: 'uthman',
    artKind: 'mushaf_golden',
  },
  {
    id: 'enc-4',
    category: 'hadith',
    titleAr: 'حديث المنزلة (علي بن أبي طالب)',
    titleEn: 'Hadith of Station (Ali)',
    eraAr: 'صحيح البخاري ومسلم',
    eraEn: 'Bukhari & Muslim',
    summaryAr: 'تشبيه منزلة علي عند النبي ﷺ بمنزلة هارون من موسى دون نبوة بعده.',
    summaryEn: 'Comparing Ali’s supportive role to Harun with Musa, with no prophet after Muhammad ﷺ.',
    quoteAr: '«أَمَا تَرْضَى أَنْ تَكُونَ مِنِّي بِمَنْزِلَةِ هَارُونَ مِنْ مُوسَى إِلَّا أَنَّهُ لَيْسَ نَبِيٌّ بَعْدِي.»',
    quoteEn: '“Are you not pleased to be to me as Harun was to Musa, except there is no prophet after me?”',
    sourceAr: 'صحيح البخاري (كتاب فضائل أصحاب النبي) · صحيح مسلم (كتاب فضائل الصحابة)',
    sourceEn: 'Sahih al-Bukhari & Sahih Muslim',
    relatedChapterId: 'ali',
    artKind: 'carved_minbar',
  },
  {
    id: 'enc-5',
    category: 'hadith',
    titleAr: 'حديث فضل طلب العلم',
    titleEn: 'Hadith on Seeking Knowledge',
    eraAr: 'صحيح مسلم',
    eraEn: 'Sahih Muslim',
    summaryAr: 'الأساس النبوي لحركة العلم والمكتبات في العصور الإسلامية.',
    summaryEn: 'Prophetic motivation underlying libraries, study, and discovery.',
    quoteAr: '«مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا، سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ.»',
    quoteEn: '“Whoever takes a path in search of knowledge, Allah makes easy for him a path to Paradise.”',
    sourceAr: 'صحيح مسلم (كتاب الذكر والدعاء)',
    sourceEn: 'Sahih Muslim',
    relatedChapterId: 'house-of-wisdom',
    artKind: 'golden_observatory',
  },
  {
    id: 'enc-6',
    category: 'scholar',
    titleAr: 'محمد بن موسى الخوارزمي',
    titleEn: 'Muhammad ibn Musa al-Khwarizmi',
    eraAr: 'نحو 164 – 235 هـ / 780 – 850 م',
    eraEn: 'c. 780 – 850 CE',
    summaryAr: 'عالم رياضيات وفلك في بيت الحكمة ببغداد، واضع علم الجبر وصاحب الفضل في انتشار الأرقام العشرية.',
    summaryEn: 'Mathematician and astronomer at the House of Wisdom; pioneered algebra and decimal computation.',
    sourceAr: 'الفهرست لابن النديم',
    sourceEn: 'Al-Fihrist (Ibn al-Nadim)',
    relatedChapterId: 'house-of-wisdom',
    artKind: 'golden_observatory',
  },
  {
    id: 'enc-7',
    category: 'scholar',
    titleAr: 'الحسن بن الهيثم',
    titleEn: 'Al-Hasan ibn al-Haytham',
    eraAr: '354 – 430 هـ / 965 – 1040 م',
    eraEn: '965 – 1040 CE',
    summaryAr: 'رائد علم البصريات والمنهج التجريبي، مؤلف «كتاب المناظر».',
    summaryEn: 'Pioneer of experimental optics and author of the Book of Optics (Kitab al-Manazir).',
    sourceAr: 'عيون الأنباء · كتاب المناظر',
    sourceEn: 'Uyun al-Anba’ · Kitab al-Manazir',
    relatedChapterId: 'optics-observatories',
    artKind: 'seal_lamp',
  },
  {
    id: 'enc-8',
    category: 'scholar',
    titleAr: 'أبو القاسم الزهراوي',
    titleEn: 'Abu al-Qasim al-Zahrawi',
    eraAr: '325 – 404 هـ / 936 – 1013 م',
    eraEn: '936 – 1013 CE',
    summaryAr: 'طبيب وجرّاح قرطبة الأشهر، ومؤلف موسوعة «التصريف لمن عجز عن التأليف».',
    summaryEn: 'Celebrated physician and surgeon of Cordoba, author of Kitab al-Tasrif.',
    sourceAr: 'كتاب التصريف · عيون الأنباء',
    sourceEn: 'Kitab al-Tasrif · Uyun al-Anba’',
    relatedChapterId: 'cordoba',
    artKind: 'bimaristan_vials',
  },
  {
    id: 'enc-9',
    category: 'institution',
    titleAr: 'بيت الحكمة ببغداد',
    titleEn: 'House of Wisdom (Baghdad)',
    eraAr: 'القرن الثاني – السابع هـ',
    eraEn: '8th – 13th c. CE',
    summaryAr: 'مكتبة ودار ترجمة وبحث علمي جمعت المخطوطات وأثمرت نهضة الرياضيات والفلك والطب.',
    summaryEn: 'Premier Abbasid archive and translation center advancing math, astronomy, and medicine.',
    sourceAr: 'الفهرست لابن النديم · تاريخ بغداد',
    sourceEn: 'Al-Fihrist · Tarikh Baghdad',
    relatedChapterId: 'house-of-wisdom',
    artKind: 'golden_observatory',
  },
  {
    id: 'enc-10',
    category: 'institution',
    titleAr: 'بيت المال والدواوين',
    titleEn: 'Bayt al-Mal & Public Diwans',
    eraAr: 'تأسست 15 – 17 هـ',
    eraEn: 'Founded 636–638 CE',
    summaryAr: 'نظم مالية وإدارية أسسها عمر بن الخطاب لحفظ الحقوق وصون المال العام.',
    summaryEn: 'Accountable public finance and welfare registries initiated by Umar.',
    sourceAr: 'كتاب الخراج لأبي يوسف · تاريخ الطبري',
    sourceEn: 'Kitab al-Kharaj · Tarikh al-Tabari',
    relatedChapterId: 'diwans-treasury',
    artKind: 'justice_scales',
  },
  {
    id: 'enc-11',
    category: 'milestone',
    titleAr: 'وقف بئر رومة',
    titleEn: 'Well of Rumah Endowment',
    eraAr: 'العهد المدني',
    eraEn: 'Madinan Era',
    summaryAr: 'بئر اشتراها عثمان بن عفان رضي الله عنه وجعل ماءها وقفاً عاماً للمسلمين.',
    summaryEn: 'A historic perpetual charity endowment purchased by Uthman for public water access.',
    sourceAr: 'صحيح البخاري (كتاب المساقاة)',
    sourceEn: 'Sahih al-Bukhari (Kitab al-Musaqah)',
    relatedChapterId: 'uthman',
    artKind: 'noria_wheel',
  },
  {
    id: 'enc-12',
    category: 'milestone',
    titleAr: 'نسخ المصحف الإمام',
    titleEn: 'Standardized Uthmanic Mushaf',
    eraAr: '25 – 30 هـ',
    eraEn: '25 – 30 AH',
    summaryAr: 'استنساخ الصحف المحفوظة لدى حفصة رضي الله عنها في مصاحف موحدة أُرسلت إلى الأمصار.',
    summaryEn: 'Transcribed from Hafsah’s manuscript into unified codices dispatched across regions.',
    sourceAr: 'صحيح البخاري (كتاب فضائل القرآن)',
    sourceEn: 'Sahih al-Bukhari (Kitab Fada’il al-Quran)',
    relatedChapterId: 'quran-compilation',
    artKind: 'mushaf_golden',
  },
  {
    id: 'enc-13',
    category: 'source',
    titleAr: 'صحيح البخاري وصحيح مسلم',
    titleEn: 'Sahih al-Bukhari & Sahih Muslim',
    eraAr: 'القرن الثالث هـ',
    eraEn: '3rd c. AH / 9th c. CE',
    summaryAr: 'أصح الكتب المصنّفة في الحديث النبوي الشريف، وجميع المرويات الحديثية في هذا السجل مقتصرة عليهما.',
    summaryEn: 'The two most authoritative Hadith collections; every prophetic narration in this chronicle is drawn strictly from them.',
    sourceAr: 'الجامع الصحيح للبخاري · المسند الصحيح لمسلم',
    sourceEn: 'Sahih al-Bukhari · Sahih Muslim',
    artKind: 'cedar_chest',
  },
  {
    id: 'enc-14',
    category: 'source',
    titleAr: 'تاريخ الطبري والفهرست ونفح الطيب',
    titleEn: 'Classical Historical Sources',
    eraAr: 'القرن الرابع – الحادي عشر هـ',
    eraEn: '10th – 17th c. CE',
    summaryAr: 'مصادر تاريخية وعلمية معتمدة لتوثيق أحداث الخلافة الراشدة وحواضر العصر الذهبي.',
    summaryEn: 'Primary historical chronicles and catalogs referenced for caliphate events and Golden Age science.',
    sourceAr: 'تاريخ الطبري · البداية والنهاية · الفهرست · نفح الطيب',
    sourceEn: 'Tarikh al-Tabari · Al-Bidaya wa’l-Nihaya · Al-Fihrist · Nafh al-Tib',
    artKind: 'scribe_scroll',
  },
  {
    id: 'enc-15',
    category: 'source',
    titleAr: 'الأدلة المادية على وجود الله — الشيخ الشعراوي',
    titleEn: 'Material Proofs of Allah — Sheikh al-Shaarawi',
    eraAr: 'القرن الخامس عشر هـ / العشرين م',
    eraEn: '20th c. CE',
    summaryAr: 'كتاب للشيخ محمد متولي الشعراوي يعرض أدلة عقلية وحسية مبسّطة على وجود الخالق سبحانه، مثل الشجرة الأولى، وتنوّع الثمار، وبطلان المصادفة.',
    summaryEn: 'Work by Sheikh Muhammad Metwalli al-Shaarawi presenting clear rational and observable proofs of the Creator, including the First Tree, diversity of fruits, and refutation of blind chance.',
    sourceAr: 'كتاب الأدلة المادية على وجود الله · الشيخ محمد متولي الشعراوي',
    sourceEn: 'Material Proofs of Allah · Sheikh Muhammad Metwalli al-Shaarawi',
    relatedChapterId: 'shaarawi-origin-earth',
    artKind: 'proof_first_tree',
  },
  {
    id: 'enc-16',
    category: 'milestone',
    titleAr: 'آيات الآفاق والأنفس في القرآن الكريم',
    titleEn: 'Signs in the Horizons & Within Ourselves',
    eraAr: 'الوحي القرآني',
    eraEn: 'Quranic Guidance',
    summaryAr: 'دعوة قرآنية متجددة للتفكر في السماوات والأرض والماء والنبات وخلق الإنسان؛ قال تعالى: ﴿سَنُرِيهِمْ آيَاتِنَا فِي الْآفَاقِ وَفِي أَنفُسِهِمْ﴾ (فصلت: 53).',
    summaryEn: 'An enduring Quranic invitation to reflect on the skies, earth, rain, plants, and human design (Surah Fussilat 41:53).',
    sourceAr: 'القرآن الكريم (فصلت: 53 · الذاريات: 20–21 · الرعد: 4)',
    sourceEn: 'Holy Quran (41:53 · 51:20–21 · 13:4)',
    relatedChapterId: 'shaarawi-cosmos-self',
    artKind: 'proof_cosmos_orbits',
  },
];
