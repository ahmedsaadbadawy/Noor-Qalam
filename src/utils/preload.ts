/**
 * Route-aware asset & chunk preloader for Noor & Qalam.
 * Ensures images displayed on the home page or inside a selected game are
 * downloaded and decoded while the animated loading screen is shown.
 */

import type { RoutePath } from '../context/AppContext';
import { HUB_CARDS } from '../data/hubCards';
import { OG_IMAGES } from './oasisGuardiansRules';
import { HERO_IMAGE_SRC } from './responsiveImages';

const SOURCE_IMAGE_PREFIX = '/src/assets/images/';

function toOptimizedWebp(src: string, width: number): string {
  if (!src.startsWith(SOURCE_IMAGE_PREFIX) || !/\.jpe?g$/i.test(src)) return src;
  const name = src.slice(SOURCE_IMAGE_PREFIX.length).replace(/\.jpe?g$/i, '');
  return `/optimized/${name}-${width}.webp`;
}

/**
 * Exact above-the-fold images shown on the home portal (hero + first 8 cards).
 */
export function getHomePreloadUrls(viewportWidth?: number): string[] {
  const isWide = (viewportWidth ?? (typeof window !== 'undefined' ? window.innerWidth : 1280)) >= 768;
  const heroWidth = isWide ? 768 : 480;
  const cardWidth = 480;

  const urls = new Set<string>();
  urls.add(toOptimizedWebp(HERO_IMAGE_SRC, heroWidth));

  for (const card of HUB_CARDS.slice(0, 8)) {
    if (card.img) {
      urls.add(toOptimizedWebp(card.img, cardWidth));
    }
  }
  return Array.from(urls);
}

/**
 * Images associated with a specific game or studio route.
 */
export function getRoutePreloadUrls(route: RoutePath, viewportWidth?: number): string[] {
  if (route === '/') return getHomePreloadUrls(viewportWidth);

  const urls = new Set<string>();
  const card = HUB_CARDS.find((c) => c.route === route || route.startsWith(`${c.route}/`));
  if (card?.img) {
    urls.add(toOptimizedWebp(card.img, 768));
  }

  if (route === '/oasis-guardians') {
    for (const src of Object.values(OG_IMAGES)) {
      if (src.endsWith('.webp')) {
        urls.add(src);
      }
    }
  }

  return Array.from(urls);
}

/**
 * Human-readable bilingual metadata shown on the animated loading screen.
 */
export function getRouteLoaderMeta(route: RoutePath): {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  accentColor: string;
  isHome: boolean;
} {
  if (route === '/') {
    return {
      titleAr: 'نور وقلم',
      titleEn: 'Noor & Qalam',
      subtitleAr: 'جارٍ تجهيز المكتبة والصور…',
      subtitleEn: 'Preparing the library & artwork…',
      accentColor: '#D2A444',
      isHome: true,
    };
  }

  const card = HUB_CARDS.find((c) => c.route === route || route.startsWith(`${c.route}/`));
  if (card) {
    return {
      titleAr: card.titleAr,
      titleEn: card.titleEn,
      subtitleAr: 'جارٍ تحميل بيانات اللعبة والصور…',
      subtitleEn: 'Loading game data & artwork…',
      accentColor: card.accentColor || '#D2A444',
      isHome: false,
    };
  }

  return {
    titleAr: 'نور وقلم',
    titleEn: 'Noor & Qalam',
    subtitleAr: 'جارٍ التحميل…',
    subtitleEn: 'Loading…',
    accentColor: '#D2A444',
    isHome: false,
  };
}

/**
 * Dynamic chunk warmers matching the lazy imports in App.tsx so the selected
 * game's JavaScript bundle loads concurrently under the animated loading curtain.
 */
export function preloadRouteChunk(route: RoutePath): Promise<unknown> {
  switch (route) {
    case '/desert-run':
      return import('../pages/DesertRun');
    case '/noor-light':
      return import('../pages/NoorLight');
    case '/noor-words':
      return import('../pages/NoorWords');
    case '/noor-words/gallery':
      return import('../pages/NoorWordsGallery');
    case '/noor-words/levels':
      return import('../pages/NoorWordsLevels');
    case '/noor-words/leaderboard':
      return import('../pages/NoorWordsLeaderboard');
    case '/qalam-studio':
      return import('../pages/QalamStudio');
    case '/qalam-learn':
      return import('../pages/QalamLearn');
    case '/qalam-trace':
      return import('../pages/QalamTrace');
    case '/rahmani':
      return import('../pages/Rahmani');
    case '/al-mizan':
      return import('../pages/AlMizan');
    case '/al-mizan/chapters':
      return import('../pages/AlMizanChapters');
    case '/al-mizan/encyclopedia':
      return import('../pages/AlMizanEncyclopedia');
    case '/al-mizan/leaderboard':
      return import('../pages/AlMizanLeaderboard');
    case '/mosaic-tiles':
      return import('../pages/MosaicTiles');
    case '/astrolabe-quiz':
      return import('../pages/AstrolabeQuiz');
    case '/oasis-memory':
      return import('../pages/OasisMemory');
    case '/caravan-match':
      return import('../pages/CaravanMatch');
    case '/lantern-quest':
      return import('../pages/LanternQuest');
    case '/sky-glider':
      return import('../pages/SkyGlider');
    case '/oasis-bouncer':
      return import('../pages/OasisBouncer');
    case '/sand-skimmer':
      return import('../pages/SandSkimmer');
    case '/pearl-diver':
      return import('../pages/PearlDiver');
    case '/khilafa':
      return import('../pages/KhilafaChronicle');
    case '/scroll-guardian':
      return import('../pages/ScrollGuardian');
    case '/oasis-guardians':
      return import('../pages/OasisGuardians');
    case '/orbital-tether':
      return import('../pages/OrbitalTether');
    case '/dawn-bee':
      return import('../pages/DawnBee');
    case '/sunshield-mirror':
      return import('../pages/SunshieldMirror');
    case '/cloud-courier':
      return Promise.all([
        import('../pages/StandaloneGameFrame'),
        fetch('/games/cloud-courier.html', { cache: 'force-cache' }).catch(() => undefined),
      ]);
    case '/echo-lighthouse':
      return Promise.all([
        import('../pages/StandaloneGameFrame'),
        fetch('/games/echo-lighthouse.html', { cache: 'force-cache' }).catch(() => undefined),
      ]);
    case '/neon-drift-escape':
      return Promise.all([
        import('../pages/StandaloneGameFrame'),
        fetch('/games/neon-drift-escape.html', { cache: 'force-cache' }).catch(() => undefined),
      ]);
    case '/':
    default:
      return Promise.resolve();
  }
}

/**
 * Preloads a list of image URLs with incremental progress reporting and a
 * safety timeout so slow or unreachable assets never block navigation forever.
 */
export function preloadImages(
  urls: string[],
  onProgress?: (ratio: number) => void,
  timeoutMs = 3200
): Promise<void> {
  if (typeof window === 'undefined' || urls.length === 0) {
    onProgress?.(1);
    return Promise.resolve();
  }

  const total = urls.length;
  let settledCount = 0;
  let resolved = false;

  return new Promise<void>((resolve) => {
    const finish = () => {
      if (resolved) return;
      resolved = true;
      window.clearTimeout(timer);
      onProgress?.(1);
      resolve();
    };

    const timer = window.setTimeout(finish, timeoutMs);

    const tick = () => {
      settledCount += 1;
      onProgress?.(Math.min(1, settledCount / total));
      if (settledCount >= total) finish();
    };

    for (const url of urls) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = tick;
      img.onerror = tick;
      img.src = url;
      if (img.complete) {
        // Defer so all items register cleanly before checking completion
        queueMicrotask(() => {
          if (img.onload) {
            img.onload = null;
            img.onerror = null;
            tick();
          }
        });
      }
    }
  });
}

/**
 * Pure helper to compute weighted combined progress (0..100 integer).
 */
export function computeLoaderPercent(chunkReady: boolean, imageRatio: number, floor = 8): number {
  const clampedImg = Math.max(0, Math.min(1, Number.isFinite(imageRatio) ? imageRatio : 0));
  const weighted = (chunkReady ? 0.35 : 0.08) + clampedImg * 0.65;
  return Math.max(floor, Math.min(100, Math.round(weighted * 100)));
}
