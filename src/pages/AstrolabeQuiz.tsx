import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';

type QuizCategory =
  | 'astronomy'
  | 'optics'
  | 'calligraphy'
  | 'navigation'
  | 'architecture'
  | 'language';

interface QuizQuestion {
  id: number;
  category: QuizCategory;
  qAr: string;
  qEn: string;
  optionsAr: [string, string, string, string];
  optionsEn: [string, string, string, string];
  answer: number; // 0..3
  hintAr: string;
  hintEn: string;
  factAr: string;
  factEn: string;
}

const CATEGORY_META: Record<QuizCategory, { ar: string; en: string; icon: string; color: string }> = {
  astronomy: { ar: 'الفلك', en: 'Astronomy', icon: 'nights_stay', color: '#fbbf24' },
  optics: { ar: 'البصريات', en: 'Optics', icon: 'lightbulb', color: '#38bdf8' },
  calligraphy: { ar: 'الخط العربي', en: 'Calligraphy', icon: 'draw', color: '#f472b6' },
  navigation: { ar: 'الملاحة', en: 'Navigation', icon: 'explore', color: '#2dd4bf' },
  architecture: { ar: 'العمارة', en: 'Architecture', icon: 'mosque', color: '#fb923c' },
  language: { ar: 'اللغة والتراث', en: 'Language', icon: 'menu_book', color: '#a78bfa' },
};

const QUESTIONS: QuizQuestion[] = [
  // Stage 1 — Foundations
  {
    id: 1, category: 'astronomy',
    qAr: 'ما الأداة الفلكية التي تُستخدم لقياس ارتفاع النجوم وتحديد الوقت والقبلة؟',
    qEn: 'Which astronomical instrument measures star altitude to tell time and direction?',
    optionsAr: ['الإسطرلاب', 'السندان', 'المحراث', 'المخرطة'],
    optionsEn: ['Astrolabe', 'Anvil', 'Plow', 'Lathe'],
    answer: 0,
    hintAr: 'اسمها مشتق من كلمة يونانية تعني آخذ النجوم.',
    hintEn: 'Its name literally means "star-taker".',
    factAr: 'طوّر العلماء المسلمون الإسطرلاب ليصبح أداة شاملة للملاحة والفلك والوقت.',
    factEn: 'Golden Age scholars perfected the astrolabe for astronomy, timekeeping, and navigation.',
  },
  {
    id: 2, category: 'optics',
    qAr: 'من هو العالم الملقب بأبي البصريات ومؤلف كتاب المناظر؟',
    qEn: 'Which scholar is called the Father of Optics and wrote the Book of Optics?',
    optionsAr: ['ابن الهيثم', 'ابن خلدون', 'المتنبي', 'ابن بطوطة'],
    optionsEn: ['Ibn al-Haytham', 'Ibn Khaldun', 'Al-Mutanabbi', 'Ibn Battuta'],
    answer: 0,
    hintAr: 'أجرى تجارب الحجرة المظلمة لإثبات كيفية الإبصار.',
    hintEn: 'He experimented with the camera obscura to explain vision.',
    factAr: 'أثبت الحسن بن الهيثم أن الضوء ينتقل من الجسم إلى العين وليس العكس.',
    factEn: 'Ibn al-Haytham proved that light travels from objects into the eye.',
  },
  {
    id: 3, category: 'calligraphy',
    qAr: 'كم عدد حروف اللغة العربية؟',
    qEn: 'How many letters are in the Arabic alphabet?',
    optionsAr: ['26', '28', '30', '24'],
    optionsEn: ['26', '28', '30', '24'],
    answer: 1,
    hintAr: 'تبدأ بالألف وتنتهي بالياء.',
    hintEn: 'It starts with Alif and ends with Ya.',
    factAr: 'تضم الأبجدية العربية 28 حرفاً تُكتب من اليمين إلى اليسار.',
    factEn: 'Arabic consists of 28 letters written right to left.',
  },
  {
    id: 4, category: 'navigation',
    qAr: 'أي نجم اعتمد عليه البحّارة العرب لتحديد اتجاه الشمال؟',
    qEn: 'Which star did Arab navigators use to locate true North?',
    optionsAr: ['النجم القطبي', 'سهيل', 'الشعرى اليمانية', 'الزهرة'],
    optionsEn: ['Polaris (North Star)', 'Canopus', 'Sirius', 'Venus'],
    answer: 0,
    hintAr: 'يقع ثابتاً تقريباً فوق القطب الشمالي للأرض.',
    hintEn: 'It sits nearly stationary above the North Pole.',
    factAr: 'عُرف النجم القطبي عند البحّارة باسم الجاه وكان أساس القياس بآلة الكمال.',
    factEn: 'Known as al-Jah, Polaris anchored latitude measurement with the Kamal.',
  },
  {
    id: 5, category: 'architecture',
    qAr: 'ما اسم الفسيفساء الخزفية الملونة التي تشتهر بها عمارة المغرب والأندلس؟',
    qEn: 'What is the glazed geometric tile mosaic famous in Morocco and Andalusia?',
    optionsAr: ['الزليج', 'الإسكافي', 'البرطلة', 'الساج'],
    optionsEn: ['Zellige', 'Fresco', 'Stucco', 'Teak'],
    answer: 0,
    hintAr: 'تُقطع قطعها الهندسية يدوياً وتُرتّب في أشكال نجمية.',
    hintEn: 'Hand-chiseled tesserae arranged in intricate star geometry.',
    factAr: 'تعتمد فسيفساء الزليج على التناظر الهندسي الرياضي لإضفاء السكينة والجمال.',
    factEn: 'Zellige relies on precise mathematical symmetry for timeless architectural harmony.',
  },

  // Stage 2 — Golden Minds
  {
    id: 6, category: 'language',
    qAr: 'من الذي وضع أسس علم الجبر وسمّي باسمه الخوارزميات؟',
    qEn: 'Which scholar founded algebra and inspired the word "algorithm"?',
    optionsAr: ['الخوارزمي', 'الرازي', 'الفارابي', 'الكسائي'],
    optionsEn: ['Al-Khwarizmi', 'Al-Razi', 'Al-Farabi', 'Al-Kisa’i'],
    answer: 0,
    hintAr: 'ألف كتاب المختصر في حساب الجبر والمقابلة.',
    hintEn: 'He authored the Compendious Book on Calculation by Completion.',
    factAr: 'مؤلفات الخوارزمي في بيت الحكمة ببغداد نقلت الرياضيات إلى مرحلة جديدة.',
    factEn: 'His work at Baghdad’s House of Wisdom reshaped global mathematics.',
  },
  {
    id: 7, category: 'calligraphy',
    qAr: 'ما اسم الخط العربي الهندسي العريق ذو الزوايا الحادة؟',
    qEn: 'What is the classic angular geometric Arabic script?',
    optionsAr: ['الرقعة', 'الكوفي', 'الديواني', 'الفارسي'],
    optionsEn: ['Ruq’ah', 'Kufic', 'Diwani', 'Nasta’liq'],
    answer: 1,
    hintAr: 'سُمّي نسبةً إلى مدينة الكوفة.',
    hintEn: 'Named after the historic Iraqi city of Kufa.',
    factAr: 'يُعد الخط الكوفي من أقدم الخطوط العربية وتزيّن به المساجد والمصاحف القديمة.',
    factEn: 'Kufic is among the oldest Arabic scripts, adorning early manuscripts and architecture.',
  },
  {
    id: 8, category: 'astronomy',
    qAr: 'أين تأسست دار الحكمة العلمية الشهيرة في العصر العباسي؟',
    qEn: 'In which city was the renowned House of Wisdom established?',
    optionsAr: ['بغداد', 'قرطبة', 'القاهرة', 'دمشق'],
    optionsEn: ['Baghdad', 'Cordoba', 'Cairo', 'Damascus'],
    answer: 0,
    hintAr: 'عاصمة الدولة العباسية على نهر دجلة.',
    hintEn: 'The Abbasid capital standing on the Tigris River.',
    factAr: 'جمعت دار الحكمة في بغداد علماء الفلك والطب والرياضيات والترجمة.',
    factEn: 'Baghdad’s House of Wisdom united astronomers, physicians, mathematicians, and translators.',
  },
  {
    id: 9, category: 'navigation',
    qAr: 'من يُعرف بلقب «أسد البحار» وأشهر ملاحي المحيط الهندي؟',
    qEn: 'Who was famously known as the "Lion of the Sea" in the Indian Ocean?',
    optionsAr: ['أحمد بن ماجد', 'المسعودي', 'الطبري', 'الجاحظ'],
    optionsEn: ['Ahmad ibn Majid', 'Al-Masudi', 'Al-Tabari', 'Al-Jahiz'],
    answer: 0,
    hintAr: 'ألّف كتاب الفوائد في أصول علم البحر والقواعد.',
    hintEn: 'He wrote the comprehensive manual Kitab al-Fawa’id.',
    factAr: 'دوّن أحمد بن ماجد خرائط الرياح الموسمية ومسارات الموانئ بدقة عالية.',
    factEn: 'Ibn Majid documented monsoon winds and coastal routes with extraordinary precision.',
  },
  {
    id: 10, category: 'architecture',
    qAr: 'ما اسم الفتحات المعمارية المزخرفة التي تنقّي الهواء وتبرّد البيوت القديمة؟',
    qEn: 'What traditional latticed wooden window cools rooms while giving privacy?',
    optionsAr: ['المشربية', 'المنارة', 'الدهليز', 'الرواق'],
    optionsEn: ['Mashrabiya', 'Minaret', 'Vestibule', 'Arcade'],
    answer: 0,
    hintAr: 'تُصنع من الخشب المخروط وتكسر حدة الشمس.',
    hintEn: 'Carved wooden latticework that softens harsh sunlight.',
    factAr: 'تساعد المشربية على تمرير النسيم اللطيف وتوفير الظل الطبيعي داخل المنازل.',
    factEn: 'Mashrabiyas regulate airflow, soften glare, and cool interiors passively.',
  },

  // Stage 3 — Optics & Light
  {
    id: 11, category: 'optics',
    qAr: 'ما قانون الانعكاس الأساسي في المرايا المستوية؟',
    qEn: 'What is the fundamental law of reflection for a flat mirror?',
    optionsAr: [
      'زاوية السقوط تساوي زاوية الانعكاس',
      'الضوء يتوقف داخل المرآة',
      'زاوية الانعكاس ضعف زاوية السقوط',
      'الضوء يسير في دوائر دائماً',
    ],
    optionsEn: [
      'Angle of incidence equals angle of reflection',
      'Light stops inside the mirror',
      'Reflection angle is double incidence',
      'Light always travels in circles',
    ],
    answer: 0,
    hintAr: 'الشعاع يرتد بنفس الزاوية حول العمود المقام.',
    hintEn: 'The ray bounces symmetrically around the surface normal.',
    factAr: 'يعتمد لغز نور الضياء بالكامل على قانون الانعكاس المتماثل.',
    factEn: 'Every beam puzzle in Noor Light relies directly on symmetrical reflection.',
  },
  {
    id: 12, category: 'optics',
    qAr: 'ما اسم الجهاز الذي استخدمه ابن الهيثم لرؤية صورة مقلوبة على الجدار؟',
    qEn: 'What device did Ibn al-Haytham use to project an inverted image?',
    optionsAr: ['القمرة (الحجرة المظلمة)', 'المجهر الإلكتروني', 'المنشور المائي', 'الساعة الرملية'],
    optionsEn: ['Camera obscura (dark chamber)', 'Electron microscope', 'Water prism', 'Hourglass'],
    answer: 0,
    hintAr: 'كلمة كاميرا الحديثة مشتقة من الاسم العربي قُمرة.',
    hintEn: 'The modern word "camera" comes from this chamber.',
    factAr: 'مهدت تجربة القُمرة لظهور آلات التصوير الحديثة بعد قرون.',
    factEn: 'The camera obscura laid the groundwork for modern photography.',
  },
  {
    id: 13, category: 'astronomy',
    qAr: 'أي كوكب يُعرف باسم نجمة الصباح والمساء لشدة لمعانه؟',
    qEn: 'Which planet shines brightest as both the morning and evening star?',
    optionsAr: ['المريخ', 'الزهرة', 'عطارد', 'زحل'],
    optionsEn: ['Mars', 'Venus', 'Mercury', 'Saturn'],
    answer: 1,
    hintAr: 'هو ثاني أقرب كوكب للشمس.',
    hintEn: 'It is the second planet from the Sun.',
    factAr: 'يعكس غلاف الزهرة الكثيف ضوء الشمس فيبدو ألمع جرم بعد الشمس والقمر.',
    factEn: 'Venus’s bright cloud deck makes it the brightest night-sky object after the Moon.',
  },
  {
    id: 14, category: 'navigation',
    qAr: 'ما الآلة الخشبية البسيطة ذات الخيط لقياس ارتفاع النجم القطبي؟',
    qEn: 'What simple wooden rectangle with a knotted cord measures star altitude?',
    optionsAr: ['الكمال', 'البكرة', 'البركار', 'الساعة الشمسية'],
    optionsEn: ['Kamal', 'Pulley', 'Compass divider', 'Sundial'],
    answer: 0,
    hintAr: 'تحمل اسماً يعني التمام أو الاكتمال.',
    hintEn: 'Its Arabic name means perfection.',
    factAr: 'استخدم بحّارة الخليج والمحيط الهندي الكمال لتحديد خطوط العرض.',
    factEn: 'Sailors used the Kamal’s knotted string to gauge latitude across open waters.',
  },
  {
    id: 15, category: 'calligraphy',
    qAr: 'بمَ تُقاس نسب الحروف التقليدية في الخط العربي الكلاسيكي؟',
    qEn: 'What unit traditionally measures letter proportions in Arabic calligraphy?',
    optionsAr: ['النقطة المعينية', 'البوصة المعدنية', 'الدائرة الكاملة', 'الزاوية القائمة'],
    optionsEn: ['Diamond dot (Nuqta)', 'Metal inch', 'Full circle', 'Right angle'],
    answer: 0,
    hintAr: 'تُصنع بضغطة واحدة من سن القلم المائل.',
    hintEn: 'Formed by a single press of the slanted reed nib.',
    factAr: 'أسّس ابن مقلة نظام النقطة المعينية لضبط تناسق خط النسخ والثلث.',
    factEn: 'Ibn Muqla pioneered the Nuqta proportion system for balanced script harmony.',
  },

  // Stage 4 — Stars & Sky
  {
    id: 16, category: 'astronomy',
    qAr: 'كم نسبة تقريباً من أسماء النجوم الحديثة تحمل أصولاً عربية؟',
    qEn: 'Roughly what share of commonly named bright stars derive from Arabic?',
    optionsAr: ['أقل من 5%', 'نحو الثلثين', 'نحو 10%', 'صفر'],
    optionsEn: ['Under 5%', 'About two-thirds', 'Around 10%', 'None'],
    answer: 1,
    hintAr: 'مثل الدبران، النسر الواقع، ومنكب الجوزاء.',
    hintEn: 'Examples include Aldebaran, Vega, and Betelgeuse.',
    factAr: 'أسماء مثل Altair وDeneb وRigel مأخوذة مباشرة من الكتب الفلكية العربية.',
    factEn: 'Stars like Altair, Deneb, and Rigel come directly from classical Arabic star catalogs.',
  },
  {
    id: 17, category: 'astronomy',
    qAr: 'من مؤلف كتاب «صور الكواكب الثابتة» المزين برسوم الكوكبات النجمية؟',
    qEn: 'Who authored the illustrated star atlas "Book of Fixed Stars"?',
    optionsAr: ['عبد الرحمن الصوفي', 'الزمخشري', 'ابن سينا', 'الفرزدق'],
    optionsEn: ['Abd al-Rahman al-Sufi', 'Al-Zamakhshari', 'Ibn Sina', 'Al-Farazdaq'],
    answer: 0,
    hintAr: 'كان أول من وصف مجرة المرأة المسلسلة (أندروميدا).',
    hintEn: 'He made the earliest recorded note of the Andromeda Galaxy.',
    factAr: 'وصف الصوفي سحابة أندروميدا قبل اختراع التلسكوب بقرون عديدة.',
    factEn: 'Al-Sufi documented Andromeda centuries before the telescope existed.',
  },
  {
    id: 18, category: 'architecture',
    qAr: 'ما اسم العناصر المعمارية المقرنصة التي تملأ الزوايا تحت القباب؟',
    qEn: 'What honeycomb-like sculpted vaulting transitions arches into domes?',
    optionsAr: ['المقرنصات', 'الأفاريز', 'العتبات', 'الأوتاد'],
    optionsEn: ['Muqarnas', 'Cornices', 'Lintels', 'Pegs'],
    answer: 0,
    hintAr: 'تبدو كخلايا شمعية أو شلالات ضوء متدرجة.',
    hintEn: 'They shimmer like sculpted stone honeycombs.',
    factAr: 'تُوزّع المقرنصات الضوء برفق وتمنح القباب خفّة بصرية مدهشة.',
    factEn: 'Muqarnas scatter ambient light softly across monumental ceilings.',
  },
  {
    id: 19, category: 'language',
    qAr: 'أي مدينة عربية عُرفت قديماً بعروس الأندلس وحاضرة العلم في أوروبا؟',
    qEn: 'Which Andalusian city was famed as Europe’s glowing center of learning?',
    optionsAr: ['قرطبة', 'صنعاء', 'تونس', 'الإسكندرية'],
    optionsEn: ['Cordoba', 'Sana’a', 'Tunis', 'Alexandria'],
    answer: 0,
    hintAr: 'ضمت مكتبتها مئات الآلاف من المخطوطات في القرن العاشر.',
    hintEn: 'Its library housed hundreds of thousands of manuscripts.',
    factAr: 'اشتهرت قرطبة بشوارعها المضاءة ومكتباتها وجامعها الكبير.',
    factEn: 'Cordoba featured paved illuminated streets, public libraries, and the Great Mosque.',
  },
  {
    id: 20, category: 'navigation',
    qAr: 'ما نوع السفينة الخشبية التقليدية ذات الشراع المثلث في البحار العربية؟',
    qEn: 'What traditional wooden vessel with lateen triangular sails crossed Arab seas?',
    optionsAr: ['الداو (البوم/السفينة الشراعية)', 'الغواصة', 'الباخرة البخارية', 'الطوف الجليدي'],
    optionsEn: ['Dhow', 'Submarine', 'Steamship', 'Ice raft'],
    answer: 0,
    hintAr: 'شراعها المثلثي يمكّنها من الإبحار بعكس الرياح بذكاء.',
    hintEn: 'Its triangular lateen sail handles shifting ocean winds gracefully.',
    factAr: 'حملت سفن الداو التوابل واللؤلؤ والكتب بين عمان والهند وشرق إفريقيا.',
    factEn: 'Dhows carried spices, pearls, and scholars across Oman, India, and East Africa.',
  },

  // Stage 5 — Qalam Arts
  {
    id: 21, category: 'calligraphy',
    qAr: 'ما أكثر الخطوط استخداماً لسهولة قراءته في الكتب والصحف اليوم؟',
    qEn: 'Which script is most widely used for readability in printed books?',
    optionsAr: ['النسخ', 'الكوفي المزهر', 'الإجازة', 'الطغراء'],
    optionsEn: ['Naskh', 'Floriated Kufic', 'Ijazah', 'Tughra'],
    answer: 0,
    hintAr: 'حروفه واضحة ومتوازنة ومريحة للعين.',
    hintEn: 'Its letterforms are crisp, rounded, and comfortable to read.',
    factAr: 'يُعد خط النسخ الأساس الأول لمعظم الخطوط المطبوعة والرقمية الحديثة.',
    factEn: 'Naskh forms the backbone of modern Arabic print and digital typography.',
  },
  {
    id: 22, category: 'calligraphy',
    qAr: 'من أي نبات طبيعي يُصنع القلم التقليدي للخط العربي؟',
    qEn: 'From which natural material is the traditional calligraphy Qalam carved?',
    optionsAr: ['القصب (البامبو/الغاب)', 'الحديد المصهور', 'البلاستيك', 'الزجاج'],
    optionsEn: ['Seasoned reed', 'Cast iron', 'Plastic', 'Glass'],
    answer: 0,
    hintAr: 'يُبرى سنّه بزاوية مائلة لينساب الحبر بسلاسة.',
    hintEn: 'Its nib is cut at an angle so ink flows smoothly.',
    factAr: 'يتطلب بري القصب مهارة دقيقة تتحكم في سماكة الحروف ورقتها.',
    factEn: 'The reed cut angle determines the thin-to-thick elegance of every stroke.',
  },
  {
    id: 23, category: 'calligraphy',
    qAr: 'أي خط يُعرف باسم «ملك الخطوط» لجماله المهيب في العناوين واللوحات؟',
    qEn: 'Which script is hailed as the "King of Scripts" for monumental panels?',
    optionsAr: ['الثلث', 'الرقعة', 'الغبار', 'السياقة'],
    optionsEn: ['Thuluth', 'Ruq’ah', 'Ghubar', 'Siyaqat'],
    answer: 0,
    hintAr: 'سمي كذلك لأن ثلث كل حرف تقريباً ينحني بانسيابية.',
    hintEn: 'Named because roughly one-third of its strokes curve gracefully.',
    factAr: 'يزين خط الثلث القباب والمحاريب ولوحات التراث الكبرى.',
    factEn: 'Thuluth crowns grand arches, domes, and museum-grade panels.',
  },
  {
    id: 24, category: 'language',
    qAr: 'ماذا تعني كلمة «القلم» في التراث العربي؟',
    qEn: 'What does the Arabic word "Al-Qalam" mean?',
    optionsAr: ['أداة الكتابة', 'المصباح', 'البوصلة', 'المرساة'],
    optionsEn: ['The Pen', 'The Lantern', 'The Compass', 'The Anchor'],
    answer: 0,
    hintAr: 'رمز العلم والتدوين وحفظ المعرفة.',
    hintEn: 'The timeless emblem of writing and knowledge.',
    factAr: 'جمع موقع «نور وقلم» بين نور المعرفة وقلم الفن والإبداع.',
    factEn: 'Noor & Qalam unites the light of discovery with the pen of artistry.',
  },
  {
    id: 25, category: 'architecture',
    qAr: 'ما اسم الفناء الداخلي المفتوح على السماء في البيوت التراثية؟',
    qEn: 'What is the open-air central courtyard in traditional architecture?',
    optionsAr: ['الصحن', 'المسار', 'السطح', 'الممر'],
    optionsEn: ['Sahn', 'Corridor', 'Roof', 'Alley'],
    answer: 0,
    hintAr: 'تتوسطه غالباً نافورة ماء أو شجرة برتقال.',
    hintEn: 'Often centered around a fountain or citrus tree.',
    factAr: 'يمثل الصحن قلب الدار ويوفر هواءً معتدلاً وإضاءة طبيعية هادئة.',
    factEn: 'The Sahn anchors the home with natural light, serenity, and gentle cooling.',
  },

  // Stage 6 — Medicine & Science
  {
    id: 26, category: 'language',
    qAr: 'أي عالم ألّف الموسوعة الطبية الشهيرة «القانون في الطب»؟',
    qEn: 'Which polymath authored the famed medical encyclopedia "The Canon of Medicine"?',
    optionsAr: ['ابن سينا', 'الجاحظ', 'المعري', 'ابن زيدون'],
    optionsEn: ['Ibn Sina (Avicenna)', 'Al-Jahiz', 'Al-Ma’arri', 'Ibn Zaydun'],
    answer: 0,
    hintAr: 'دُرّس كتابه في جامعات أوروبا لعدة قرون.',
    hintEn: 'His textbook was taught in European universities for centuries.',
    factAr: 'نظّم ابن سينا المعرفة الطبية والأعشاب في منهج علمي واضح.',
    factEn: 'Ibn Sina systematized clinical medicine and pharmacology for generations.',
  },
  {
    id: 27, category: 'optics',
    qAr: 'ما الظاهرة التي تحدث عندما يمر الضوء الأبيض عبر منشور زجاجي؟',
    qEn: 'What happens when white light passes through a glass prism?',
    optionsAr: ['يتحلل إلى ألوان الطيف', 'يختفي تماماً', 'يتحول إلى صوت', 'يتجمد'],
    optionsEn: ['It splits into spectrum colors', 'It vanishes', 'It turns into sound', 'It freezes'],
    answer: 0,
    hintAr: 'مثل ألوان قوس المطر بعد المطر.',
    hintEn: 'Just like a rainbow after rainfall.',
    factAr: 'يختلف انكسار كل لون داخل الزجاج فتظهر ألوان الطيف متتابعة.',
    factEn: 'Each wavelength bends at a slightly different angle, revealing the rainbow.',
  },
  {
    id: 28, category: 'astronomy',
    qAr: 'ما اسم الوحدة الدائرية المخرّمة على وجه الإسطرلاب التي تحمل أسماء النجوم؟',
    qEn: 'What pierced rotating star-map disc sits on the front of an astrolabe?',
    optionsAr: ['العنكبوت', 'الترس', 'الحبل', 'الميزان'],
    optionsEn: ['Rete (Al-Ankabut)', 'Gear', 'Cord', 'Scale'],
    answer: 0,
    hintAr: 'سميت بذلك لأنها تشبه الشبكة الرقيقة.',
    hintEn: 'Named "spider" for its delicate openwork lattice.',
    factAr: 'يدور العنكبوت فوق صفيحة السماء ليحدد مواقع النجوم في أي ساعة.',
    factEn: 'Rotating the rete reveals exact star positions at any hour of the night.',
  },
  {
    id: 29, category: 'navigation',
    qAr: 'أي رياح موسمية ساعدت السفن في الإبحار بين الجزيرة العربية والهند؟',
    qEn: 'Which seasonal winds carried ships smoothly between Arabia and India?',
    optionsAr: ['الرياح الموسمية (المونسون)', 'رياح الشمال الجافة فقط', 'العواصف الرعدية', 'نسيم الجبل'],
    optionsEn: ['Monsoon winds', 'Only dry north winds', 'Thunderstorms', 'Mountain breeze'],
    answer: 0,
    hintAr: 'تتغير اتجاهها بانتظام بين الصيف والشتاء.',
    hintEn: 'They predictably reverse direction between summer and winter.',
    factAr: 'كلمة Monsoon مأخوذة من الكلمة العربية «موسم».',
    factEn: 'The English word "monsoon" comes directly from the Arabic "mawsim" (season).',
  },
  {
    id: 30, category: 'architecture',
    qAr: 'من الذي صمم العديد من الآلات الميكانيكية وساعة الفيل العجيبة؟',
    qEn: 'Who engineered ingenious automata including the famous Elephant Clock?',
    optionsAr: ['الجزري', 'الإدريسي', 'النووي', 'ابن رشد'],
    optionsEn: ['Al-Jazari', 'Al-Idrisi', 'Al-Nawawi', 'Ibn Rushd'],
    answer: 0,
    hintAr: 'ألف كتاب «الجامع بين العلم والعمل النافع في صناعة الحيل».',
    hintEn: 'He wrote the Book of Knowledge of Ingenious Mechanical Devices.',
    factAr: 'ابتكر الجزري العمود المرفقي والمضخات الآلية والساعات المائية الفنية.',
    factEn: 'Al-Jazari invented crankshaft mechanisms, water pumps, and musical clocks.',
  },

  // Stage 7 — Geography & Cartography
  {
    id: 31, category: 'navigation',
    qAr: 'من هو الجغرافي الذي رسم خريطة العالم الفضية الشهيرة؟',
    qEn: 'Which cartographer crafted the famous silver-engraved world map?',
    optionsAr: ['الإدريسي', 'الأصمعي', 'المقريزي', 'القزويني'],
    optionsEn: ['Al-Idrisi', 'Al-Asma’i', 'Al-Maqrizi', 'Al-Qazwini'],
    answer: 0,
    hintAr: 'ألف كتاب نزهة المشتاق في اختراق الآفاق في صقلية.',
    hintEn: 'He worked in Sicily creating the Tabula Rogeriana.',
    factAr: 'بقيت خريطة الإدريسي من أدق خرائط العالم لثلاثة قرون متواصلة.',
    factEn: 'Al-Idrisi’s atlas remained among the most accurate world maps for three centuries.',
  },
  {
    id: 32, category: 'navigation',
    qAr: 'أي رحّالة عربي قطع أكثر من مئة ألف كيلومتر عبر آسيا وإفريقيا؟',
    qEn: 'Which Moroccan traveler journeyed over 100,000 km across Africa and Asia?',
    optionsAr: ['ابن بطوطة', 'امرؤ القيس', 'زهير بن أبي سلمى', 'جرير'],
    optionsEn: ['Ibn Battuta', 'Imru’ al-Qays', 'Zuhayr', 'Jarir'],
    answer: 0,
    hintAr: 'دوّن مشاهداته في كتاب «الرحلة».',
    hintEn: 'He recorded his adventures in the Rihla.',
    factAr: 'بدأت رحلة ابن بطوطة من طنجة ووصلت حتى الهند والصين وجنوب شرق آسيا.',
    factEn: 'Starting from Tangier, Ibn Battuta explored lands as far as India and China.',
  },
  {
    id: 33, category: 'language',
    qAr: 'أي لغة كانت مصدراً لمصطلحات علمية مثل الجبر والكيمياء والتعريفة؟',
    qEn: 'Which language gave the world words like algebra, chemistry, and zenith?',
    optionsAr: ['العربية', 'الآيسلندية', 'الكورية', 'المايا'],
    optionsEn: ['Arabic', 'Icelandic', 'Korean', 'Maya'],
    answer: 0,
    hintAr: 'حفظت ونقلت علوم العصر الذهبي إلى العالم.',
    hintEn: 'It carried Golden Age scholarship across civilizations.',
    factAr: 'تنتشر مئات الكلمات ذات الجذور العربية في العلوم والبحرية والفلك اليوم.',
    factEn: 'Hundreds of scientific and nautical terms trace directly back to Arabic roots.',
  },
  {
    id: 34, category: 'architecture',
    qAr: 'ما اسم العقد المعماري المدبب الذي يوزّع ثقل الجدران ببراعة؟',
    qEn: 'Which graceful arch shape distributes structural weight efficiently?',
    optionsAr: ['القوس المدبب', 'القوس الورقي', 'الخط المتعرج', 'المستطيل المسطح'],
    optionsEn: ['Pointed arch', 'Paper arch', 'Zigzag line', 'Flat slab'],
    answer: 0,
    hintAr: 'تراه في القباب والمساجد والقصور التاريخية.',
    hintEn: 'Seen across historic mosques, palaces, and later Gothic halls.',
    factAr: 'انتقل القوس المدبب من العمارة الإسلامية ليلهم الكاتدرائيات الأوروبية.',
    factEn: 'The pointed arch later inspired Europe’s monumental Gothic architecture.',
  },
  {
    id: 35, category: 'astronomy',
    qAr: 'ما أصل كلمة «السمت» (Zenith) في الفلك الحديث؟',
    qEn: 'What does the Arabic-origin astronomical term "Zenith" mean?',
    optionsAr: ['النقطة أعلى الرأس مباشرة في السماء', 'أعمق نقطة في البحر', 'منتصف الصحراء', 'ظل الشمس عند الغروب'],
    optionsEn: ['Point directly overhead in the sky', 'Deepest ocean trench', 'Middle of desert', 'Sunset shadow'],
    answer: 0,
    hintAr: 'مأخوذة من عبارة «سمت الرأس».',
    hintEn: 'Derived from the Arabic phrase "samt al-ra’s".',
    factAr: 'يقابل السمت في الأسفل مصطلح النظير (Nadir) المشتق من العربية أيضاً.',
    factEn: 'Its opposite point directly underfoot, "nadir", is also of Arabic origin.',
  },

  // Stage 8 — Optics & Geometry
  {
    id: 36, category: 'optics',
    qAr: 'أي شكل يعكس الضوء ليجمّعه في نقطة بؤرية واحدة؟',
    qEn: 'Which mirror shape focuses parallel rays onto a single focal point?',
    optionsAr: ['المرآة المقعّرة', 'المرآة المسطحة', 'الجدار الخشبي', 'القماش المعتم'],
    optionsEn: ['Concave mirror', 'Flat mirror', 'Wooden wall', 'Dark cloth'],
    answer: 0,
    hintAr: 'تكون مقوّسة للداخل مثل طبق الاستقبال.',
    hintEn: 'Curved inward like a satellite dish.',
    factAr: 'درس ابن الهيثم المرايا المقعّرة والمكافئة لتكبير وتركيز الضوء.',
    factEn: 'Ibn al-Haytham analyzed parabolic and concave mirrors for focusing light.',
  },
  {
    id: 37, category: 'optics',
    qAr: 'ماذا نسمي انحناء الشعاع الضوئي عند انتقاله من الهواء إلى الماء؟',
    qEn: 'What do we call light bending as it enters water from air?',
    optionsAr: ['الانكسار', 'التبخر', 'الاحتكاك', 'التبلور'],
    optionsEn: ['Refraction', 'Evaporation', 'Friction', 'Crystallization'],
    answer: 0,
    hintAr: 'يجعل القشة في كوب الماء تبدو وكأنها مائلة.',
    hintEn: 'Makes a straw in a glass look bent.',
    factAr: 'يحدث الانكسار بسبب اختلاف سرعة الضوء بين الأوساط المختلفة.',
    factEn: 'Refraction occurs because light changes speed between media.',
  },
  {
    id: 38, category: 'architecture',
    qAr: 'ما اسم الفن النباتي المتشابك ذو الإيقاع الهندسي المتكرر؟',
    qEn: 'What is the flowing, interlacing floral ornament known as Arabesque?',
    optionsAr: ['التوريق (الأرابيسك)', 'النحت الحر', 'الطباعة الحجرية', 'الصباغة السريعة'],
    optionsEn: ['Tawriq (Arabesque)', 'Free carving', 'Lithography', 'Quick dye'],
    answer: 0,
    hintAr: 'تنساب فيه الأوراق والأغصان بشكل لانهائي.',
    hintEn: 'Curving vines and leaves repeat harmoniously without end.',
    factAr: 'يمتزج التوريق مع الخط العربي والهندسة النجمية في تزيين العمارة.',
    factEn: 'Tawriq blends with calligraphy and star geometry across Islamic design.',
  },
  {
    id: 39, category: 'language',
    qAr: 'أي جامعة تاريخية في فاس تُعد من أقدم الجامعات المستمرة في العالم؟',
    qEn: 'Which historic university in Fez is among the world’s oldest still operating?',
    optionsAr: ['جامعة القرويين', 'جامعة أوسلو', 'جامعة سيدني', 'جامعة بوسطن'],
    optionsEn: ['Al-Qarawiyyin University', 'University of Oslo', 'University of Sydney', 'Boston University'],
    answer: 0,
    hintAr: 'أسستها فاطمة الفهرية عام 859 ميلادية.',
    hintEn: 'Founded by Fatima al-Fihri in 859 CE.',
    factAr: 'كانت القرويين منارة للعلم والمعرفة جذبت طلاباً من شتى الأقطار.',
    factEn: 'Al-Qarawiyyin welcomed scholars from across the Mediterranean and beyond.',
  },
  {
    id: 40, category: 'calligraphy',
    qAr: 'ما اسم الورق المصقول يدوياً ليكون ناعماً ومناسباً للخط العربي؟',
    qEn: 'What traditional craft smooths handmade paper so reed ink glides cleanly?',
    optionsAr: ['التقهير (الصقل بالبيض والنشا)', 'التحريق', 'التذويب', 'التكثيف'],
    optionsEn: ['Sizing & burnishing (Ahar)', 'Scorching', 'Melting', 'Condensing'],
    answer: 0,
    hintAr: 'يُصقل بعد دهنه بحجر العقيق الأملس.',
    hintEn: 'Finished by rubbing with a smooth agate stone.',
    factAr: 'الورق المقهر يمنع تسرب الحبر ويسمح للخطاط بتعديل اللمسات بدقة.',
    factEn: 'Burnished Ahar paper keeps ink crisp and allows delicate corrections.',
  },

  // Stage 9 — Voyager Secrets
  {
    id: 41, category: 'navigation',
    qAr: 'ما الاسم الذي أطلقه البحّارة العرب على كتاب الإرشادات والخرائط البحرية؟',
    qEn: 'What Arabic name describes a navigator’s manual of ports, stars, and winds?',
    optionsAr: ['الرحماني', 'الديوان', 'المعجم', 'الكناشة'],
    optionsEn: ['Rahmani', 'Diwan', 'Lexicon', 'Notebook'],
    answer: 0,
    hintAr: 'يحمل لعبة الإبحار في منصتنا نفس هذا الاسم.',
    hintEn: 'Our platform’s sailing adventure shares this exact name.',
    factAr: 'ضمّ الرحماني مسافات الموانئ وقياسات النجوم وتحذيرات الشعاب المرجانية.',
    factEn: 'A Rahmani recorded port bearings, star heights, and coral-reef hazards.',
  },
  {
    id: 42, category: 'navigation',
    qAr: 'أي مضيق يربط البحر الأحمر بخليج عدن والمحيط الهندي؟',
    qEn: 'Which strait connects the Red Sea to the Gulf of Aden and Indian Ocean?',
    optionsAr: ['باب المندب', 'هرمز', 'جبل طارق', 'البوسفور'],
    optionsEn: ['Bab el-Mandeb', 'Hormuz', 'Gibraltar', 'Bosphorus'],
    answer: 0,
    hintAr: 'كان ممراً حيوياً لتجارة القوافل والسفن بين اليمن والقرن الإفريقي.',
    hintEn: 'Historic maritime gateway between Yemen and the Horn of Africa.',
    factAr: 'ازدهرت موانئ عدن والمخا بفضل موقعها القريب من باب المندب.',
    factEn: 'Ports like Aden and Mocha flourished right beside Bab el-Mandeb.',
  },
  {
    id: 43, category: 'astronomy',
    qAr: 'كم يوماً تقريباً تستغرق الأرض لإتمام دورة كاملة حول الشمس؟',
    qEn: 'Roughly how many days does Earth take to complete one orbit around the Sun?',
    optionsAr: ['365 يوماً', '180 يوماً', '90 يوماً', '730 يوماً'],
    optionsEn: ['365 days', '180 days', '90 days', '730 days'],
    answer: 0,
    hintAr: 'سنة شمسية كاملة.',
    hintEn: 'One full solar year.',
    factAr: 'قاس الفلكي البتاني طول السنة الشمسية بدقة أذهلت علماء عصره.',
    factEn: 'Astronomer al-Battani calculated the solar year with remarkable accuracy.',
  },
  {
    id: 44, category: 'optics',
    qAr: 'أي أداة فلكية تستخدم العدسات أو المرايا لتقريب الأجرام البعيدة؟',
    qEn: 'Which instrument uses lenses or mirrors to observe distant celestial bodies?',
    optionsAr: ['التلسكوب (المرقاب)', 'الميزان', 'السندان', 'المحراث'],
    optionsEn: ['Telescope', 'Scale', 'Anvil', 'Plow'],
    answer: 0,
    hintAr: 'يعتمد تصميمه على قوانين البصريات.',
    hintEn: 'Built directly on the principles of optics.',
    factAr: 'تطورت المراصد الحديثة بفضل فهم الانكسار والانعكاس البصري.',
    factEn: 'Modern observatories rely on both refraction and reflection optics.',
  },
  {
    id: 45, category: 'architecture',
    qAr: 'ما اسم برج مراقبة أو منارة الهداية للسفن عند السواحل؟',
    qEn: 'What coastal tower guides ships safely past harbors and reefs at night?',
    optionsAr: ['المنارة', 'الدهليز', 'القصبة', 'الدرج'],
    optionsEn: ['Lighthouse', 'Vestibule', 'Citadel', 'Staircase'],
    answer: 0,
    hintAr: 'تشتهر بها الإسكندرية منذ القدم.',
    hintEn: 'Alexandria’s ancient harbor was iconic for one.',
    factAr: 'استخدمت المرايا المعدنية والنيران في المنارات القديمة لإيصال الضوء لأميال.',
    factEn: 'Polished metal mirrors cast guiding flames miles out across the sea.',
  },

  // Stage 10 — Arabic Craft & Letters
  {
    id: 46, category: 'calligraphy',
    qAr: 'أي من هذه الحروف العربية لا يتصل بما بعده؟',
    qEn: 'Which of these Arabic letters does NOT connect to the following letter?',
    optionsAr: ['الراء (ر)', 'الباء (ب)', 'السين (س)', 'الميم (م)'],
    optionsEn: ['Ra (ر)', 'Ba (ب)', 'Sin (س)', 'Mim (م)'],
    answer: 0,
    hintAr: 'من الحروف الستة الرافضة للاتصال اليساري (ا د ذ ر ز و).',
    hintEn: 'One of the six non-connecting letters on the left side.',
    factAr: 'الحروف غير المتصلة بما بعدها ستة: أ، د، ذ، ر، ز، و.',
    factEn: 'The six right-connecting-only letters are Alif, Dal, Dhal, Ra, Zay, and Waw.',
  },
  {
    id: 47, category: 'calligraphy',
    qAr: 'ما الحروف المسماة بحروف العلة أو المد الطويل في العربية؟',
    qEn: 'Which trio forms the Arabic long vowel letters?',
    optionsAr: ['ا - و - ي', 'ب - ت - ث', 'ج - ح - خ', 'س - ش - ص'],
    optionsEn: ['Alif, Waw, Ya', 'Ba, Ta, Tha', 'Jim, Ha, Kha', 'Sin, Shin, Sad'],
    answer: 0,
    hintAr: 'تُمَد بها الأصوات داخل الكلمة.',
    hintEn: 'They extend vowel sounds inside words.',
    factAr: 'تساعد حروف المد على الإيقاع الشعري ووضوح النطق العربي.',
    factEn: 'Long vowels give Arabic poetry and speech its rhythmic clarity.',
  },
  {
    id: 48, category: 'language',
    qAr: 'ما هي أولى أركان البلاغة في تشبيه شيء بآخر جميل؟',
    qEn: 'Which literary device compares two things to create vivid imagery?',
    optionsAr: ['التشبيه', 'التقطير', 'التقسيم', 'التدوير'],
    optionsEn: ['Simile (Tashbih)', 'Distillation', 'Division', 'Rotation'],
    answer: 0,
    hintAr: 'مثل قول: نور العلم كالشمس المشرقة.',
    hintEn: 'Example: "Knowledge shines like the rising sun."',
    factAr: 'تزخر القصائد العربية بالتشبيهات المستوحاة من الصحراء والنجوم والبحار.',
    factEn: 'Classical Arabic poetry abounds in star, sea, and desert imagery.',
  },
  {
    id: 49, category: 'architecture',
    qAr: 'ما اسم نظام قنوات المياه الجوفية القديمة الذي يروي الواحات؟',
    qEn: 'What underground aqueduct network carries mountain water to arid oases?',
    optionsAr: ['الأفلاج (القنوات)', 'المداخن', 'الشرفات', 'القناطر الهوائية'],
    optionsEn: ['Falaj / Qanat', 'Chimneys', 'Balconies', 'Wind towers'],
    answer: 0,
    hintAr: 'تشتهر بها عُمان وإيران للحفاظ على الماء من التبخر.',
    hintEn: 'Famous in Oman and Persia for preventing evaporation.',
    factAr: 'بفضل جاذبية الأرض الهندسية تصل مياه الأفلاج باردة ونقية دون مضخات.',
    factEn: 'Using gentle gravity slopes, falaj channels deliver cool water without pumps.',
  },
  {
    id: 50, category: 'language',
    qAr: 'ما اسم اللغز الشعري الذي يجمع بين الكلمات والحروف بتسلية وذكاء؟',
    qEn: 'What witty Arabic wordplay tradition builds puzzles from letters and verses?',
    optionsAr: ['الأحاجي والألغاز', 'التصفيق', 'الخرز', 'التكشيف'],
    optionsEn: ['Riddles (Ahaji)', 'Clapping', 'Beads', 'Filing'],
    answer: 0,
    hintAr: 'تستخدم في المجالس لتنمية الفطنة وحفظ اللغة.',
    hintEn: 'Shared in gatherings to sharpen wit and vocabulary.',
    factAr: 'تُحيي لعبة «كلمات النور» روح الأحاجي العربية بأسلوب بصري عصري.',
    factEn: 'Noor Words revives classic Arabic riddle craft with modern play.',
  },

  // Stage 11 — Polymaths & Wonders
  {
    id: 51, category: 'astronomy',
    qAr: 'من الذي أجرى واحدة من أقدم محاولات الطيران الشراعي في قرطبة؟',
    qEn: 'Who performed one of the earliest recorded gliding attempts in Cordoba?',
    optionsAr: ['عباس بن فرناس', 'ابن حزم', 'أبو تمام', 'المبرد'],
    optionsEn: ['Abbas ibn Firnas', 'Ibn Hazm', 'Abu Tammam', 'Al-Mubarrad'],
    answer: 0,
    hintAr: 'صنع جناحين من الريش والحرير وجرّب الطيران.',
    hintEn: 'He crafted silk-and-feather wings to glide over the valley.',
    factAr: 'ابتكر ابن فرناس أيضاً قبة سماوية منزلية وتجارب لصناعة الزجاج الشفاف.',
    factEn: 'Ibn Firnas also built a mechanical planetarium and pioneered clear glassmaking.',
  },
  {
    id: 52, category: 'language',
    qAr: 'من هو العالم الذي أسس علم الاجتماع ومؤلف «المقدمة» الشهيرة؟',
    qEn: 'Which thinker founded sociology and wrote the famed "Muqaddimah"?',
    optionsAr: ['ابن خلدون', 'ابن العربي', 'ابن المقفع', 'أبو حيان'],
    optionsEn: ['Ibn Khaldun', 'Ibn Arabi', 'Ibn al-Muqaffa', 'Abu Hayyan'],
    answer: 0,
    hintAr: 'حلل نهوض العمران البشري وحركة التاريخ.',
    hintEn: 'He analyzed the rise and evolution of civilizations.',
    factAr: 'تُعد مقدمة ابن خلدون حجر الأساس لفلسفة التاريخ والاقتصاد الاجتماعي.',
    factEn: 'The Muqaddimah laid early foundations for history, economics, and sociology.',
  },
  {
    id: 53, category: 'optics',
    qAr: 'أي جزء في العين يستقبل الصورة الضوئية ويحوّلها لإشارات عصبية؟',
    qEn: 'Which part of the eye captures light and sends signals to the brain?',
    optionsAr: ['الشبكية', 'الأذن الوسطى', 'الأنف', 'الذراع'],
    optionsEn: ['Retina', 'Middle ear', 'Nose', 'Arm'],
    answer: 0,
    hintAr: 'تعمل مثل شاشة القُمرة في مؤخرة العين.',
    hintEn: 'Acts like the projection screen at the back of a camera.',
    factAr: 'أثبتت دراسات البصريات العربية دقة تشريح العين ووظيفة العدسة.',
    factEn: 'Classical optical treatises mapped eye anatomy with remarkable accuracy.',
  },
  {
    id: 54, category: 'architecture',
    qAr: 'ما اسم البرج الطيني الذي يلتقط الهواء البارد ويدخله للمنازل في الخليج؟',
    qEn: 'What traditional Gulf wind-catching tower cools homes naturally?',
    optionsAr: ['البراجيل (الملقف)', 'الرواق', 'السلم', 'السياج'],
    optionsEn: ['Barjeel (Windcatcher)', 'Arcade', 'Stairway', 'Fence'],
    answer: 0,
    hintAr: 'يفتح على أربع جهات لالتقاط النسيم من أي اتجاه.',
    hintEn: 'Open on four sides to catch breezes from every direction.',
    factAr: 'يخفض البراجيل حرارة الغرف عدة درجات دون استخدام أي كهرباء.',
    factEn: 'Barjeels passively cool interiors by several degrees without electricity.',
  },
  {
    id: 55, category: 'navigation',
    qAr: 'ما اسم آلة الإشارة البحرية التي تحدد الجهات الأربع باستخدام إبرة مغناطيسية؟',
    qEn: 'Which instrument uses a magnetized needle to reveal the four cardinal directions?',
    optionsAr: ['البوصلة (بيت الإبرة)', 'الساعة الرملية', 'القلم', 'المزولة'],
    optionsEn: ['Compass (Bayt al-Ibrah)', 'Hourglass', 'Reed pen', 'Sundial'],
    answer: 0,
    hintAr: 'تساعد الملاح حين تحجب الغيوم النجوم.',
    hintEn: 'Essential whenever clouds hide the stars.',
    factAr: 'طوّر الملاحون «حُقّة البوصلة» العائمة لتبقى ثابتة رغم أمواج البحر.',
    factEn: 'Navigators balanced floating needles inside seawater bowls to handle rough waves.',
  },

  // Stage 12 — Grand Master Finale
  {
    id: 56, category: 'astronomy',
    qAr: 'أين كان المرصد الفلكي الكبير الذي قاده نصير الدين الطوسي؟',
    qEn: 'Which famed observatory was led by astronomer Nasir al-Din al-Tusi?',
    optionsAr: ['مرصد مراغة', 'مرصد القطب الجنوبي', 'مرصد هاواي', 'مرصد طوكيو'],
    optionsEn: ['Maragheh Observatory', 'South Pole Observatory', 'Hawaii Observatory', 'Tokyo Observatory'],
    answer: 0,
    hintAr: 'جمع علماء من الشرق والغرب في القرن الثالث عشر.',
    hintEn: 'It gathered international astronomers in the 13th century.',
    factAr: 'أنتج مرصد مراغة جداول فلكية دقيقة عُرفت باسم الزيج الإيلخاني.',
    factEn: 'Maragheh produced the acclaimed Ilkhanic astronomical tables.',
  },
  {
    id: 57, category: 'calligraphy',
    qAr: 'ما اسم الخط الذي تتقارب حروفه ويشتهر بسرعة الكتابة اليومية؟',
    qEn: 'Which compact script is prized for crisp, rapid everyday handwriting?',
    optionsAr: ['الرقعة', 'الثلث الجلي', 'الكوفي المورق', 'الطغراء'],
    optionsEn: ['Ruq’ah', 'Jali Thuluth', 'Foliated Kufic', 'Tughra'],
    answer: 0,
    hintAr: 'خطوطه مستقيمة قصيرة وممتازة للملاحظات.',
    hintEn: 'Short straight strokes ideal for quick notes.',
    factAr: 'تُعلّم المدارس العربية خطي النسخ والرقعة لتعزيز جمال الخط وسرعته.',
    factEn: 'Schools pair Naskh for clarity with Ruq’ah for fluent everyday writing.',
  },
  {
    id: 58, category: 'optics',
    qAr: 'ما الأداة المعمارية التي تجمع بين الزجاج الملون ونور الشمس لرسم لوحات ضوء؟',
    qEn: 'What colored-glass lattice turns sunlight into jewel-toned floor patterns?',
    optionsAr: ['القمرية (الزجاج المعشّق)', 'الطين الخام', 'الحجر البركاني', 'القش'],
    optionsEn: ['Qamariya (stained stucco glass)', 'Raw clay', 'Basalt', 'Straw'],
    answer: 0,
    hintAr: 'تُسمى نسبةً لنور القمر اللطيف وتكثر في صنعاء ودمشق.',
    hintEn: 'Named after gentle moonlight; iconic in Sana’a and Damascus.',
    factAr: 'تمتص القمريات حدة الضوء وتنثر ألوان الياقوت والزمرد داخل القاعات.',
    factEn: 'Qamariya windows soften sunbeams into shimmering ruby and emerald mosaics.',
  },
  {
    id: 59, category: 'navigation',
    qAr: 'أي مدينة ساحلية كانت ميناءً رئيسياً لتجارة البخور واللبان العربي؟',
    qEn: 'Which southern Arabian coast was legendary for the ancient frankincense trade?',
    optionsAr: ['ظفار (عُمان)', 'دبلن', 'البندقية', 'كيوتو'],
    optionsEn: ['Dhofar (Oman)', 'Dublin', 'Venice', 'Kyoto'],
    answer: 0,
    hintAr: 'تصل منها القوافل والسفن عبر المحيط الهندي والبحر الأحمر.',
    hintEn: 'Connected by caravan and sea routes across Arabia and India.',
    factAr: 'شكّل اللبان أغلى سلعة في طرق التجارة القديمة وربط الشرق بالغرب.',
    factEn: 'Frankincense was one of history’s most prized treasures along maritime trade routes.',
  },
  {
    id: 60, category: 'language',
    qAr: 'ما الفكرة الكبرى التي يرمز إليها «الميزان» في تراث المعرفة؟',
    qEn: 'What core ideal does "Al-Mizan" (The Balance) symbolize in the heritage tradition?',
    optionsAr: [
      'العدل والتوازن والحكمة',
      'السرعة العشوائية',
      'العزلة التامة',
      'النسيان',
    ],
    optionsEn: [
      'Justice, balance, and wisdom',
      'Reckless speed',
      'Total isolation',
      'Forgetfulness',
    ],
    answer: 0,
    hintAr: 'يشير إلى الكفتين المتوازنتين بين العلم والفن والأخلاق.',
    hintEn: 'Reflects harmony between science, art, and character.',
    factAr: 'تستلهم منصة نور وقلم اسم الميزان للاحتفاء بالتوازن بين المتعة والتعلم.',
    factEn: 'Al-Mizan celebrates harmony between joyful play and deep historical discovery.',
  },
];

const QUESTIONS_PER_STAGE = 5;
const STAGE_TITLES: Array<[string, string]> = [
  ['مبادئ المعرفة', 'Foundations'],
  ['عقول ذهبية', 'Golden Minds'],
  ['أسرار الضوء', 'Secrets of Light'],
  ['نجوم السماء', 'Stars & Sky'],
  ['فنون القلم', 'Arts of Qalam'],
  ['العلوم والحيل', 'Science & Craft'],
  ['الخرائط والرحلات', 'Maps & Voyages'],
  ['الهندسة والبصر', 'Geometry & Optics'],
  ['دروب البحّارة', 'Voyager Secrets'],
  ['روائع الحرف', 'Arabic Letters'],
  ['موسوعة العلماء', 'Polymaths'],
  ['التاج الكبير', 'Grand Finale'],
];

const TOTAL_STAGES = Math.ceil(QUESTIONS.length / QUESTIONS_PER_STAGE);
const STORAGE_KEY = 'noor_astrolabe_progress_v1';

interface AstrolabeProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
}

function loadProgress(): AstrolabeProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AstrolabeProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestScore: {} };
}

export const AstrolabeQuiz: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const [progress, setProgress] = useState<AstrolabeProgress>(loadProgress);
  const [mode, setMode] = useState<'stages' | 'playing' | 'summary'>('stages');
  const [stageIdx, setStageIdx] = useState<number>(0);
  const [qIndex, setQIndex] = useState<number>(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(22);
  const [score, setScore] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [lifelines, setLifelines] = useState({ fifty: true, hint: true, time: true });
  const [earnedStars, setEarnedStars] = useState<number>(0);

  const stageQuestions = useMemo(
    () =>
      QUESTIONS.slice(
        stageIdx * QUESTIONS_PER_STAGE,
        (stageIdx + 1) * QUESTIONS_PER_STAGE
      ),
    [stageIdx]
  );

  const currentQ = stageQuestions[qIndex];
  const cat = currentQ ? CATEGORY_META[currentQ.category] : CATEGORY_META.astronomy;

  const startStage = useCallback((idx: number) => {
    playSound('click');
    setStageIdx(idx);
    setQIndex(0);
    setSelected(null);
    setTimeLeft(22);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setHiddenOptions([]);
    setShowHint(false);
    setLifelines({ fifty: true, hint: true, time: true });
    setEarnedStars(0);
    setMode('playing');
  }, []);

  const handleAnswer = useCallback(
    (optIdx: number) => {
      if (selected !== null || !currentQ) return;
      setSelected(optIdx);
      if (optIdx === currentQ.answer) {
        const nextStreak = streak + 1;
        const mult = Math.min(4, 1 + Math.floor(nextStreak / 2));
        const pts = (100 + timeLeft * 4) * mult;
        setScore((s) => s + pts);
        setCorrectCount((c) => c + 1);
        setStreak(nextStreak);
        playSound('match');
      } else {
        setStreak(0);
        playSound('error');
      }
    },
    [selected, currentQ, streak, timeLeft]
  );

  useEffect(() => {
    if (mode !== 'playing' || selected !== null) return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [mode, selected, timeLeft, handleAnswer]);

  const finishStage = useCallback(() => {
    const stars = correctCount === QUESTIONS_PER_STAGE ? 3 : correctCount >= 4 ? 2 : correctCount >= 2 ? 1 : 0;
    setEarnedStars(stars);
    playSound(stars >= 2 ? 'success' : 'chime');
    const stageId = stageIdx + 1;
    setProgress((prev) => {
      const next: AstrolabeProgress = {
        stars: { ...prev.stars, [stageId]: Math.max(prev.stars[stageId] || 0, stars) },
        bestScore: { ...prev.bestScore, [stageId]: Math.max(prev.bestScore[stageId] || 0, score) },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    addXp(40 + correctCount * 35);
    setMode('summary');
  }, [correctCount, stageIdx, score, addXp]);

  const nextQuestion = useCallback(() => {
    playSound('click');
    if (qIndex + 1 >= stageQuestions.length) {
      finishStage();
      return;
    }
    setQIndex((i) => i + 1);
    setSelected(null);
    setTimeLeft(22);
    setHiddenOptions([]);
    setShowHint(false);
  }, [qIndex, stageQuestions.length, finishStage]);

  const useFifty = () => {
    if (!lifelines.fifty || selected !== null || !currentQ) return;
    playSound('chime');
    const wrongs = [0, 1, 2, 3].filter((i) => i !== currentQ.answer);
    setHiddenOptions(wrongs.slice(0, 2));
    setLifelines((l) => ({ ...l, fifty: false }));
  };

  const useHint = () => {
    if (!lifelines.hint || selected !== null) return;
    playSound('chime');
    setShowHint(true);
    setLifelines((l) => ({ ...l, hint: false }));
  };

  const useTime = () => {
    if (!lifelines.time || selected !== null) return;
    playSound('coin');
    setTimeLeft((t) => t + 12);
    setLifelines((l) => ({ ...l, time: false }));
  };

  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const timerPct = Math.min(100, (timeLeft / 22) * 100);
  const timerCircumference = 2 * Math.PI * 22;

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#071127] via-[#102046] to-[#081229] text-[#f8f3e6] flex flex-col relative overflow-x-hidden"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Celestial stars backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-45">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#fcca66]/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#38bdf8]/10 blur-3xl" />
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            className="absolute w-1 h-1 rounded-full bg-[#fef3c7] animate-pulse"
            style={{
              top: `${(i * 37) % 100}%`,
              left: `${(i * 53 + 11) % 100}%`,
              animationDelay: `${(i % 5) * 0.4}s`,
              opacity: 0.3 + (i % 4) * 0.18,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <header className="relative z-30 border-b border-[#fcca66]/20 bg-black/25 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playSound('click');
                navigate('/');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold transition-all active:scale-95"
            >
              <Icon name={lang === 'ar' ? 'arrow_forward' : 'arrow_back'} size={16} />
              <span className="hidden sm:inline">{lang === 'ar' ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#fcca66] to-[#d97706] text-[#0c1630] flex items-center justify-center shadow-lg">
                <Icon name="explore" size={20} />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold leading-tight text-[#fcca66]">
                  {lang === 'ar' ? 'تحدي النجوم' : 'Star Quiz'}
                </h1>
                <p className="text-[11px] text-white/70">
                  {lang === 'ar' ? `${TOTAL_STAGES} مرحلة · ${QUESTIONS.length} سؤالاً · ${totalStars} نجمة` : `${TOTAL_STAGES} stages · ${QUESTIONS.length} questions · ${totalStars} stars`}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {mode !== 'stages' && (
              <button
                onClick={() => {
                  playSound('click');
                  setMode('stages');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fcca66]/20 hover:bg-[#fcca66]/30 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold"
              >
                <Icon name="layers" size={15} />
                <span>{lang === 'ar' ? 'المراحل' : 'Stages'}</span>
              </button>
            )}
            <button
              onClick={toggleSound}
              aria-label="Toggle sound"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button
              onClick={toggleLang}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold"
            >
              {lang === 'ar' ? 'EN' : 'AR'}
            </button>
          </div>

          <MobileMenuDropdown
            ariaLabel={lang === 'ar' ? 'قائمة الخيارات' : 'Options Menu'}
            buttonClassName="bg-white/10 hover:bg-white/20 border-[#fcca66]/35 text-[#fcca66]"
            panelClassName="bg-[#0e1b38]/95 border-[#fcca66]/45 text-white"
          >
            {(close) => (
              <div className="space-y-2">
                {mode !== 'stages' && (
                  <button
                    onClick={() => {
                      playSound('click');
                      setMode('stages');
                      close();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#fcca66]/20 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold cursor-pointer"
                  >
                    <Icon name="layers" size={16} />
                    <span>{lang === 'ar' ? 'المراحل' : 'Stages'}</span>
                  </button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      toggleSound();
                      playSound('click');
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
                    <span>{soundEnabled ? (lang === 'ar' ? 'الصوت' : 'Sound') : (lang === 'ar' ? 'مكتوم' : 'Muted')}</span>
                  </button>
                  <button
                    onClick={() => {
                      toggleLang();
                      close();
                    }}
                    className="flex items-center justify-center px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    {lang === 'ar' ? 'EN' : 'AR'}
                  </button>
                </div>
              </div>
            )}
          </MobileMenuDropdown>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-6">
        {/* Stage Select View */}
        {mode === 'stages' && (
          <div className="flex flex-col items-center gap-6">
            {/* Rotating Astrolabe Hero Emblem */}
            <div className="flex flex-col items-center text-center gap-3">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className="w-full h-full animate-spin"
                  style={{ animationDuration: '28s' }}
                >
                  <circle cx="60" cy="60" r="54" fill="none" stroke="#fcca66" strokeWidth="3" strokeDasharray="6 4" />
                  <circle cx="60" cy="60" r="44" fill="rgba(252,202,102,0.08)" stroke="#fcca66" strokeWidth="2" />
                  <path d="M60 8 L67 52 L112 60 L67 68 L60 112 L53 68 L8 60 L53 52 Z" fill="none" stroke="#fcca66" strokeWidth="2" />
                  <circle cx="60" cy="60" r="14" fill="none" stroke="#38bdf8" strokeWidth="2" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Icon name="stars" size={28} className="text-[#fcca66]" />
                </div>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#fcca66]">
                {lang === 'ar' ? 'اختبر معرفتك عبر النجوم' : 'Navigate Knowledge Across the Stars'}
              </h2>
              <p className="text-sm text-white/75 max-w-lg">
                {lang === 'ar'
                  ? '12 مرحلة متدرجة في الفلك والبصريات والخط العربي والملاحة والعمارة واللغة مع وسائل مساعدة ذكية.'
                  : '12 escalating stages spanning astronomy, optics, calligraphy, navigation, architecture, and language.'}
              </p>
            </div>

            <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {STAGE_TITLES.map(([titleAr, titleEn], idx) => {
                const stageId = idx + 1;
                const st = progress.stars[stageId] || 0;
                const best = progress.bestScore[stageId] || 0;
                const previewQ = QUESTIONS[idx * QUESTIONS_PER_STAGE];
                const meta = CATEGORY_META[previewQ.category];
                return (
                  <button
                    key={stageId}
                    onClick={() => startStage(idx)}
                    className="group p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-[#fcca66]/25 hover:border-[#fcca66]/70 text-start transition-all duration-200 hover:-translate-y-0.5 active:scale-95 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold"
                        style={{ backgroundColor: `${meta.color}22`, color: meta.color }}
                      >
                        <Icon name={meta.icon} size={13} />
                        {lang === 'ar' ? `مرحلة ${stageId}` : `Stage ${stageId}`}
                      </span>
                      <div className="flex gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Icon
                            key={s}
                            name="star"
                            size={14}
                            filled={s <= st}
                            className={s <= st ? 'text-[#fbbf24]' : 'text-white/20'}
                          />
                        ))}
                      </div>
                    </div>
                    <h3 className="text-lg font-extrabold text-white group-hover:text-[#fcca66] transition-colors">
                      {lang === 'ar' ? titleAr : titleEn}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-white/60 mt-auto">
                      <span>{lang === 'ar' ? '5 أسئلة' : '5 Questions'}</span>
                      {best > 0 && <span className="text-[#2dd4bf] font-bold">{best} pts</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Quiz View */}
        {mode === 'playing' && currentQ && (
          <div className="max-w-2xl mx-auto flex flex-col gap-4">
            {/* Top Status Strip */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-black/30 border border-[#fcca66]/25 p-3.5">
              <div className="flex items-center gap-3">
                {/* Radial SVG timer */}
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="5" />
                    <circle
                      cx="28"
                      cy="28"
                      r="22"
                      fill="none"
                      stroke={timeLeft <= 6 ? '#f87171' : '#fcca66'}
                      strokeWidth="5"
                      strokeDasharray={timerCircumference}
                      strokeDashoffset={timerCircumference * (1 - timerPct / 100)}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                  </svg>
                  <span className={`absolute text-sm font-extrabold ${timeLeft <= 6 ? 'text-[#f87171] animate-pulse' : 'text-white'}`}>
                    {timeLeft}
                  </span>
                </div>
                <div>
                  <div className="text-xs text-white/65">
                    {lang === 'ar'
                      ? `${STAGE_TITLES[stageIdx][0]} · سؤال ${qIndex + 1}/${stageQuestions.length}`
                      : `${STAGE_TITLES[stageIdx][1]} · Q ${qIndex + 1}/${stageQuestions.length}`}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold"
                      style={{ backgroundColor: `${cat.color}22`, color: cat.color }}
                    >
                      <Icon name={cat.icon} size={12} />
                      {lang === 'ar' ? cat.ar : cat.en}
                    </span>
                    {streak >= 2 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fb923c]/25 text-[#fb923c] text-[11px] font-extrabold animate-pulse">
                        <Icon name="flame" size={12} />
                        ×{Math.min(4, 1 + Math.floor(streak / 2))}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="text-end">
                <div className="text-[10px] uppercase text-white/60">{lang === 'ar' ? 'النقاط' : 'Score'}</div>
                <div className="text-xl font-extrabold text-[#fcca66]">{score}</div>
              </div>
            </div>

            {/* Question Card */}
            <div className="rounded-3xl bg-white/5 border border-[#fcca66]/35 backdrop-blur-md p-6 shadow-2xl">
              <h2 className="text-xl sm:text-2xl font-extrabold leading-snug text-white mb-5">
                {lang === 'ar' ? currentQ.qAr : currentQ.qEn}
              </h2>

              {showHint && (
                <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#fcca66]/15 border border-[#fcca66]/40 text-[#fef3c7] text-sm flex items-start gap-2">
                  <Icon name="lightbulb" size={18} className="text-[#fcca66] mt-0.5" />
                  <span>{lang === 'ar' ? currentQ.hintAr : currentQ.hintEn}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(lang === 'ar' ? currentQ.optionsAr : currentQ.optionsEn).map((opt, idx) => {
                  const isHidden = hiddenOptions.includes(idx);
                  const isCorrect = idx === currentQ.answer;
                  const isChosen = idx === selected;
                  let cls = 'bg-white/10 hover:bg-white/20 border-white/15 text-white';
                  if (selected !== null) {
                    if (isCorrect) cls = 'bg-emerald-500/30 border-emerald-400 text-emerald-100';
                    else if (isChosen) cls = 'bg-rose-500/30 border-rose-400 text-rose-100';
                    else cls = 'bg-white/5 border-white/10 text-white/45';
                  }
                  return (
                    <button
                      key={idx}
                      disabled={selected !== null || isHidden}
                      onClick={() => handleAnswer(idx)}
                      className={`p-4 rounded-2xl border text-start font-bold text-sm sm:text-base transition-all duration-200 ${cls} ${
                        isHidden ? 'opacity-20 line-through cursor-not-allowed' : selected === null ? 'active:scale-95 hover:border-[#fcca66]/60' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span>{opt}</span>
                        {selected !== null && isCorrect && (
                          <Icon name="check_circle" size={18} className="text-emerald-300" />
                        )}
                        {selected !== null && isChosen && !isCorrect && (
                          <Icon name="error" size={18} className="text-rose-300" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Lifelines */}
              {selected === null && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-5 pt-4 border-t border-white/10">
                  <button
                    onClick={useFifty}
                    disabled={!lifelines.fifty}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 border border-white/15 text-xs font-bold"
                  >
                    <Icon name="bolt" size={14} className="text-[#fcca66]" />
                    <span>50:50</span>
                  </button>
                  <button
                    onClick={useHint}
                    disabled={!lifelines.hint}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 border border-white/15 text-xs font-bold"
                  >
                    <Icon name="lightbulb" size={14} className="text-[#fbbf24]" />
                    <span>{lang === 'ar' ? 'تلميح العالم' : 'Hint'}</span>
                  </button>
                  <button
                    onClick={useTime}
                    disabled={!lifelines.time}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 border border-white/15 text-xs font-bold"
                  >
                    <Icon name="schedule" size={14} className="text-[#2dd4bf]" />
                    <span>+12s</span>
                  </button>
                </div>
              )}

              {/* Explanation & Next */}
              {selected !== null && (
                <div className="mt-5 p-4 rounded-2xl bg-black/35 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-sm text-white/90">
                    <span className={`font-extrabold ${selected === currentQ.answer ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {selected === currentQ.answer
                        ? lang === 'ar' ? 'إجابة صحيحة! ' : 'Correct! '
                        : lang === 'ar' ? 'معلومة جديدة! ' : 'Good to know! '}
                    </span>
                    {lang === 'ar' ? currentQ.factAr : currentQ.factEn}
                  </div>
                  <button
                    onClick={nextQuestion}
                    className="shrink-0 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#0c1630] font-extrabold text-sm shadow-lg hover:scale-105 active:scale-95 transition-transform"
                  >
                    {qIndex + 1 >= stageQuestions.length
                      ? lang === 'ar' ? 'النتيجة' : 'Results'
                      : lang === 'ar' ? 'التالي' : 'Next'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Summary View */}
        {mode === 'summary' && (
          <div className="max-w-md mx-auto rounded-3xl bg-white/5 border-2 border-[#fcca66]/50 backdrop-blur-md p-6 text-center shadow-2xl">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#fcca66] text-[#0c1630] flex items-center justify-center shadow-xl mb-3">
              <Icon name="emoji_events" size={34} />
            </div>
            <h2 className="text-2xl font-extrabold text-[#fcca66]">
              {lang === 'ar' ? 'انتهت المرحلة!' : 'Stage Complete!'}
            </h2>
            <p className="text-sm text-white/75 mt-1">
              {lang === 'ar'
                ? `أجبت إجابة صحيحة عن ${correctCount} من ${QUESTIONS_PER_STAGE}`
                : `You answered ${correctCount} of ${QUESTIONS_PER_STAGE} correctly`}
            </p>
            <div className="flex justify-center gap-2 my-4">
              {[1, 2, 3].map((s) => (
                <Icon
                  key={s}
                  name="star"
                  size={34}
                  filled={s <= earnedStars}
                  className={s <= earnedStars ? 'text-[#fbbf24]' : 'text-white/20'}
                />
              ))}
            </div>
            <div className="flex justify-center gap-3 mb-5">
              <div className="px-4 py-2 rounded-xl bg-white/10">
                <div className="text-[11px] text-white/60">{lang === 'ar' ? 'النقاط' : 'Score'}</div>
                <div className="text-lg font-extrabold text-[#fcca66]">{score}</div>
              </div>
              <div className="px-4 py-2 rounded-xl bg-[#2dd4bf]/15 border border-[#2dd4bf]/30">
                <div className="text-[11px] text-[#2dd4bf]">XP</div>
                <div className="text-lg font-extrabold text-[#2dd4bf]">+{40 + correctCount * 35}</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              <button
                onClick={() => startStage(stageIdx)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm"
              >
                {lang === 'ar' ? 'إعادة' : 'Replay'}
              </button>
              {stageIdx < TOTAL_STAGES - 1 ? (
                <button
                  onClick={() => startStage(stageIdx + 1)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#0c1630] font-extrabold text-sm shadow-lg hover:scale-105 transition-transform"
                >
                  {lang === 'ar' ? 'المرحلة التالية' : 'Next Stage'}
                </button>
              ) : (
                <button
                  onClick={() => setMode('stages')}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#0c1630] font-extrabold text-sm shadow-lg"
                >
                  {lang === 'ar' ? 'كل المراحل' : 'All Stages'}
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
