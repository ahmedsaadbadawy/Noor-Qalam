import { HUB_CARDS, type HubCard } from '../data/hubCards';
import type { RoutePath } from '../context/AppContext';

export type SeoKind = 'home' | 'game' | 'studio' | 'content' | 'utility';

export interface RouteSeo {
  path: RoutePath;
  kind: SeoKind;
  /** Whether search engines may index this route (false emits noindex and excludes it from the sitemap). */
  index: boolean;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  /** Short brand/feature name used in structured data and breadcrumbs. */
  nameAr?: string;
  nameEn?: string;
  /** Root-relative share image path. */
  image: string;
  /** Parent page used for breadcrumb structured data. */
  parentPath?: RoutePath;
}

export const SITE_NAME_AR = 'نور وقلم';
export const SITE_NAME_EN = 'Noor & Qalam';
export const DEFAULT_OG_IMAGE = '/og-image.jpg';

const EXPERIENCE_COUNT = HUB_CARDS.length;

const cardsById = new Map<string, HubCard>(HUB_CARDS.map((card) => [card.id, card]));

function cardSeo(id: string): RouteSeo {
  const card = cardsById.get(id);
  if (!card) {
    throw new Error(`Missing hub card for SEO route id "${id}"`);
  }
  return {
    path: card.route,
    kind: card.category === 'studio' ? 'studio' : 'game',
    index: true,
    titleAr: `${card.titleAr} | ${card.titleEn} — ${SITE_NAME_AR}`,
    titleEn: `${card.titleEn} (${card.titleAr}) — ${SITE_NAME_EN}`,
    descriptionAr: `${card.descAr} ${card.subtitleAr} على ${SITE_NAME_AR}.`,
    descriptionEn: `${card.descEn} ${card.subtitleEn} on ${SITE_NAME_EN}.`,
    nameAr: card.titleAr,
    nameEn: card.titleEn,
    image: card.img || DEFAULT_OG_IMAGE,
  };
}

const HOME_SEO: RouteSeo = {
  path: '/',
  kind: 'home',
  index: true,
  titleAr: `${SITE_NAME_AR} | ${SITE_NAME_EN} — ألعاب تعليمية عربية واستوديو خط عربي`,
  titleEn: `${SITE_NAME_EN} — Arabic Educational Games & Calligraphy Studio`,
  descriptionAr: `بوابة تفاعلية ثنائية اللغة تضم ${EXPERIENCE_COUNT} تجربة: ألعاب حركية وألغاز تعليمية، سجل الخلافة والعصور الذهبية، وتعلّم الخط العربي وتصميمه.`,
  descriptionEn: `A bilingual interactive portal with ${EXPERIENCE_COUNT} experiences: action games, educational puzzles, the Khilafa Golden Age chronicle, and an Arabic calligraphy studio.`,
  image: DEFAULT_OG_IMAGE,
};

const NOOR_WORDS_IMAGE = '/src/assets/images/noor_words_card_1798395060424.jpg';
const QALAM_IMAGE = '/src/assets/images/qalam_learn_card_1798395060678.jpg';

export const ROUTE_SEO: Record<RoutePath, RouteSeo> = {
  '/': HOME_SEO,
  '/khilafa': cardSeo('khilafa'),
  '/desert-run': cardSeo('desert-run'),
  '/sky-glider': cardSeo('sky-glider'),
  '/lantern-quest': cardSeo('lantern-quest'),
  '/oasis-bouncer': cardSeo('oasis-bouncer'),
  '/sand-skimmer': cardSeo('sand-skimmer'),
  '/pearl-diver': cardSeo('pearl-diver'),
  '/orbital-tether': cardSeo('orbital-tether'),
  '/oasis-guardians': cardSeo('oasis-guardians'),
  '/dawn-bee': cardSeo('dawn-bee'),
  '/sunshield-mirror': cardSeo('sunshield-mirror'),
  '/noor-light': cardSeo('noor-light'),
  '/noor-words': cardSeo('noor-words'),
  '/qalam-studio': cardSeo('qalam-studio'),
  '/qalam-learn': cardSeo('qalam-learn'),
  '/rahmani': cardSeo('rahmani'),
  '/al-mizan': cardSeo('al-mizan'),
  '/mosaic-tiles': cardSeo('mosaic-tiles'),
  '/astrolabe-quiz': cardSeo('astrolabe-quiz'),
  '/oasis-memory': cardSeo('oasis-memory'),
  '/caravan-match': cardSeo('caravan-match'),
  '/scroll-guardian': cardSeo('scroll-guardian'),
  '/cloud-courier': cardSeo('cloud-courier'),
  '/echo-lighthouse': cardSeo('echo-lighthouse'),
  '/neon-drift-escape': cardSeo('neon-drift-escape'),

  '/noor-words/gallery': {
    path: '/noor-words/gallery',
    kind: 'content',
    index: true,
    parentPath: '/noor-words',
    titleAr: `معرض ميداليات كلمات النور | Noor Words Gallery — ${SITE_NAME_AR}`,
    titleEn: `Noor Words Medallions Gallery — ${SITE_NAME_EN}`,
    descriptionAr: 'استعرض ميداليات كلمات النور المفتوحة عبر مراحل البحث عن الكلمات العربية واكتشف شروط كل ميدالية.',
    descriptionEn: 'Browse the Noor Words medallions unlocked across Arabic word-search stages and discover how each one is earned.',
    nameAr: 'معرض ميداليات كلمات النور',
    nameEn: 'Noor Words Gallery',
    image: NOOR_WORDS_IMAGE,
  },
  '/noor-words/levels': {
    path: '/noor-words/levels',
    kind: 'content',
    index: true,
    parentPath: '/noor-words',
    titleAr: `مراحل كلمات النور | Noor Words Levels — ${SITE_NAME_AR}`,
    titleEn: `Noor Words Levels — ${SITE_NAME_EN}`,
    descriptionAr: 'خريطة مراحل كلمات النور عبر حزم ألواح الحروف العربية مع نجومك وتقدمك المحفوظ في متصفحك.',
    descriptionEn: 'Explore Noor Words stages across Arabic letter-grid packs with your saved stars and progress.',
    nameAr: 'مراحل كلمات النور',
    nameEn: 'Noor Words Levels',
    image: NOOR_WORDS_IMAGE,
  },
  '/noor-words/leaderboard': {
    path: '/noor-words/leaderboard',
    kind: 'utility',
    index: false,
    parentPath: '/noor-words',
    titleAr: `لوحة صدارة كلمات النور | Noor Words Leaderboard — ${SITE_NAME_AR}`,
    titleEn: `Noor Words Leaderboard — ${SITE_NAME_EN}`,
    descriptionAr: 'لوحة صدارة محلية لنتائجك في كلمات النور محفوظة داخل متصفحك.',
    descriptionEn: 'Local Noor Words score leaderboard stored in your browser.',
    nameAr: 'لوحة صدارة كلمات النور',
    nameEn: 'Noor Words Leaderboard',
    image: NOOR_WORDS_IMAGE,
  },
  '/qalam-trace': {
    path: '/qalam-trace',
    kind: 'content',
    index: true,
    parentPath: '/qalam-learn',
    titleAr: `مختبر تتبّع الحروف بقلم القصب | Qalam Trace Lab — ${SITE_NAME_AR}`,
    titleEn: `Qalam Trace Lab — Arabic Calligraphy Practice — ${SITE_NAME_EN}`,
    descriptionAr: 'تدرّب على كتابة الحروف العربية بقلم القصب المشطوف 45° مع تتبّع تفاعلي وحفظ تمارينك في المتصفح.',
    descriptionEn: 'Practice Arabic letters with a 45° angled reed nib, interactive tracing guides, and saved exercises in your browser.',
    nameAr: 'مختبر تتبّع الحروف بقلم القصب',
    nameEn: 'Qalam Trace Lab',
    image: QALAM_IMAGE,
  },
  '/al-mizan/chapters': {
    path: '/al-mizan/chapters',
    kind: 'content',
    index: true,
    parentPath: '/al-mizan',
    titleAr: `فصول خط الزمن | Al-Mizan Chapters — ${SITE_NAME_AR}`,
    titleEn: `Al-Mizan Timeline Chapters — ${SITE_NAME_EN}`,
    descriptionAr: 'تصفّح فصول خط الزمن من العصر الذهبي للحضارة الإسلامية: العلوم، الفلك، الطب، الرياضيات، والعمارة.',
    descriptionEn: 'Browse Golden Age timeline chapters covering science, astronomy, medicine, mathematics, and architecture.',
    nameAr: 'فصول خط الزمن',
    nameEn: 'Al-Mizan Chapters',
    image: '/src/assets/images/al_mizan_card_v2_1798395073499.jpg',
  },
  '/al-mizan/encyclopedia': {
    path: '/al-mizan/encyclopedia',
    kind: 'content',
    index: true,
    parentPath: '/al-mizan',
    titleAr: `موسوعة علماء العصر الذهبي | Al-Mizan Encyclopedia — ${SITE_NAME_AR}`,
    titleEn: `Al-Mizan Golden Age Encyclopedia — ${SITE_NAME_EN}`,
    descriptionAr: 'تعرّف على علماء ومبتكري العصر الذهبي من بغداد إلى غرناطة وإسهاماتهم في العلوم والفلك والطب والرياضيات.',
    descriptionEn: 'Discover Golden Age scholars and innovators from Baghdad to Granada and their contributions to science, astronomy, medicine, and mathematics.',
    nameAr: 'موسوعة علماء العصر الذهبي',
    nameEn: 'Al-Mizan Encyclopedia',
    image: '/src/assets/images/al_mizan_card_v2_1798395073499.jpg',
  },
  '/al-mizan/leaderboard': {
    path: '/al-mizan/leaderboard',
    kind: 'utility',
    index: false,
    parentPath: '/al-mizan',
    titleAr: `لوحة صدارة الميزان | Al-Mizan Leaderboard — ${SITE_NAME_AR}`,
    titleEn: `Al-Mizan Leaderboard — ${SITE_NAME_EN}`,
    descriptionAr: 'لوحة صدارة محلية لنتائجك في الميزان محفوظة داخل متصفحك.',
    descriptionEn: 'Local Al-Mizan score leaderboard stored in your browser.',
    nameAr: 'لوحة صدارة الميزان',
    nameEn: 'Al-Mizan Leaderboard',
    image: '/src/assets/images/al_mizan_card_v2_1798395073499.jpg',
  },
};

export const SEO_ROUTES: RouteSeo[] = Object.values(ROUTE_SEO);

export function getRouteSeo(path: string): RouteSeo {
  return ROUTE_SEO[path as RoutePath] ?? ROUTE_SEO['/'];
}

export function getPageTitle(seo: RouteSeo, lang: 'ar' | 'en'): string {
  return lang === 'en' ? seo.titleEn : seo.titleAr;
}

export function getPageDescription(seo: RouteSeo, lang: 'ar' | 'en'): string {
  return lang === 'en' ? seo.descriptionEn : seo.descriptionAr;
}

export function getStaticDescription(seo: RouteSeo): string {
  const combined = `${seo.descriptionAr} — ${seo.descriptionEn}`;
  return combined.length > 320 ? `${combined.slice(0, 317).trimEnd()}...` : combined;
}
