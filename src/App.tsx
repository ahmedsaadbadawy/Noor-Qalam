/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AppProvider, useApp, type RoutePath } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageLoader } from './components/PageLoader';
import { PortalHub } from './pages/PortalHub';
import {
  computeLoaderPercent,
  getRouteLoaderMeta,
  getRoutePreloadUrls,
  preloadImages,
  preloadRouteChunk,
} from './utils/preload';

const DesertRun = lazy(() => import('./pages/DesertRun').then((m) => ({ default: m.DesertRun })));
const NoorLight = lazy(() => import('./pages/NoorLight').then((m) => ({ default: m.NoorLight })));
const NoorWords = lazy(() => import('./pages/NoorWords').then((m) => ({ default: m.NoorWords })));
const NoorWordsGallery = lazy(() =>
  import('./pages/NoorWordsGallery').then((m) => ({ default: m.NoorWordsGallery }))
);
const NoorWordsLevels = lazy(() =>
  import('./pages/NoorWordsLevels').then((m) => ({ default: m.NoorWordsLevels }))
);
const NoorWordsLeaderboard = lazy(() =>
  import('./pages/NoorWordsLeaderboard').then((m) => ({ default: m.NoorWordsLeaderboard }))
);
const QalamStudio = lazy(() => import('./pages/QalamStudio').then((m) => ({ default: m.QalamStudio })));
const QalamLearn = lazy(() => import('./pages/QalamLearn').then((m) => ({ default: m.QalamLearn })));
const QalamTrace = lazy(() => import('./pages/QalamTrace').then((m) => ({ default: m.QalamTrace })));
const Rahmani = lazy(() => import('./pages/Rahmani').then((m) => ({ default: m.Rahmani })));
const AlMizan = lazy(() => import('./pages/AlMizan').then((m) => ({ default: m.AlMizan })));
const AlMizanChapters = lazy(() =>
  import('./pages/AlMizanChapters').then((m) => ({ default: m.AlMizanChapters }))
);
const AlMizanEncyclopedia = lazy(() =>
  import('./pages/AlMizanEncyclopedia').then((m) => ({ default: m.AlMizanEncyclopedia }))
);
const AlMizanLeaderboard = lazy(() =>
  import('./pages/AlMizanLeaderboard').then((m) => ({ default: m.AlMizanLeaderboard }))
);
const MosaicTiles = lazy(() => import('./pages/MosaicTiles').then((m) => ({ default: m.MosaicTiles })));
const AstrolabeQuiz = lazy(() =>
  import('./pages/AstrolabeQuiz').then((m) => ({ default: m.AstrolabeQuiz }))
);
const OasisMemory = lazy(() => import('./pages/OasisMemory').then((m) => ({ default: m.OasisMemory })));
const CaravanMatch = lazy(() =>
  import('./pages/CaravanMatch').then((m) => ({ default: m.CaravanMatch }))
);
const LanternQuest = lazy(() =>
  import('./pages/LanternQuest').then((m) => ({ default: m.LanternQuest }))
);
const SkyGlider = lazy(() => import('./pages/SkyGlider').then((m) => ({ default: m.SkyGlider })));
const OasisBouncer = lazy(() =>
  import('./pages/OasisBouncer').then((m) => ({ default: m.OasisBouncer }))
);
const SandSkimmer = lazy(() => import('./pages/SandSkimmer').then((m) => ({ default: m.SandSkimmer })));
const PearlDiver = lazy(() => import('./pages/PearlDiver').then((m) => ({ default: m.PearlDiver })));
const KhilafaChronicle = lazy(() =>
  import('./pages/KhilafaChronicle').then((m) => ({ default: m.KhilafaChronicle }))
);
const ScrollGuardian = lazy(() =>
  import('./pages/ScrollGuardian').then((m) => ({ default: m.ScrollGuardian }))
);
const OasisGuardians = lazy(() =>
  import('./pages/OasisGuardians').then((m) => ({ default: m.OasisGuardians }))
);
const OrbitalTether = lazy(() =>
  import('./pages/OrbitalTether').then((m) => ({ default: m.OrbitalTether }))
);
const DawnBee = lazy(() => import('./pages/DawnBee').then((m) => ({ default: m.DawnBee })));
const SunshieldMirror = lazy(() =>
  import('./pages/SunshieldMirror').then((m) => ({ default: m.SunshieldMirror }))
);

const StandaloneGameFrame = lazy(() =>
  import('./pages/StandaloneGameFrame').then((m) => ({ default: m.StandaloneGameFrame }))
);

const RouteFallback: React.FC<{ route: RoutePath }> = ({ route }) => {
  const { lang } = useApp();
  const meta = getRouteLoaderMeta(route);
  return (
    <PageLoader
      lang={lang}
      titleAr={meta.titleAr}
      titleEn={meta.titleEn}
      subtitleAr={meta.subtitleAr}
      subtitleEn={meta.subtitleEn}
      progress={65}
      isHome={meta.isHome}
    />
  );
};

const AppRouter: React.FC = () => {
  const { route, lang } = useApp();
  const [displayedRoute, setDisplayedRoute] = useState<RoutePath>(route);
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [loaderExiting, setLoaderExiting] = useState(false);
  const [loaderProgress, setLoaderProgress] = useState(12);
  const [loaderRoute, setLoaderRoute] = useState<RoutePath>(route);
  const isFirstLoadRef = useRef(true);
  const loadSeqRef = useRef(0);

  // Prevent browser long-press Copy/Paste callouts & text selection on game controls
  useEffect(() => {
    const CONTROL_SELECTOR =
      '.action-game-shell button, .action-game-dock-float, .touch-none, .cm-board-shell, [role="application"], canvas';
    const EDITABLE_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

    const shouldBlock = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      if (target.closest(EDITABLE_SELECTOR)) return false;
      return Boolean(target.closest(CONTROL_SELECTOR));
    };

    const onContextMenu = (e: MouseEvent) => {
      if (shouldBlock(e.target)) {
        e.preventDefault();
      }
    };
    const onSelectStart = (e: Event) => {
      if (shouldBlock(e.target)) {
        e.preventDefault();
      }
    };
    const onDragStart = (e: DragEvent) => {
      if (shouldBlock(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', onContextMenu, { capture: true });
    document.addEventListener('selectstart', onSelectStart, { capture: true });
    document.addEventListener('dragstart', onDragStart, { capture: true });
    return () => {
      document.removeEventListener('contextmenu', onContextMenu, { capture: true });
      document.removeEventListener('selectstart', onSelectStart, { capture: true });
      document.removeEventListener('dragstart', onDragStart, { capture: true });
    };
  }, []);

  useEffect(() => {
    const seq = ++loadSeqRef.current;
    const isInitial = isFirstLoadRef.current;
    isFirstLoadRef.current = false;

    const targetRoute = route;
    const minDuration = isInitial ? 420 : 380;
    const maxImgTimeout = isInitial ? 2400 : 3200;
    const startTs = performance.now();

    let chunkReady = targetRoute === '/';
    let imageRatio = 0;

    setLoaderRoute(targetRoute);
    setLoaderExiting(false);
    setLoaderVisible(true);
    setLoaderProgress(12);

    const updateProgress = () => {
      if (seq !== loadSeqRef.current) return;
      setLoaderProgress(computeLoaderPercent(chunkReady, imageRatio, 12));
    };

    const chunkPromise = preloadRouteChunk(targetRoute)
      .catch(() => undefined)
      .then(() => {
        chunkReady = true;
        updateProgress();
      });

    const urls = getRoutePreloadUrls(targetRoute);
    const imagesPromise = preloadImages(
      urls,
      (ratio) => {
        imageRatio = ratio;
        updateProgress();
      },
      maxImgTimeout
    );

    const fontsPromise =
      isInitial && typeof document !== 'undefined' && 'fonts' in document
        ? Promise.race([
            document.fonts.ready.catch(() => undefined),
            new Promise((r) => window.setTimeout(r, 900)),
          ])
        : Promise.resolve();

    let exitTimer: number | undefined;

    Promise.all([chunkPromise, imagesPromise, fontsPromise]).then(() => {
      if (seq !== loadSeqRef.current) return;
      setDisplayedRoute(targetRoute);
      setLoaderProgress(100);
      const elapsed = performance.now() - startTs;
      const waitMs = Math.max(0, minDuration - elapsed);

      exitTimer = window.setTimeout(() => {
        if (seq !== loadSeqRef.current) return;
        setLoaderExiting(true);
        exitTimer = window.setTimeout(() => {
          if (seq !== loadSeqRef.current) return;
          setLoaderVisible(false);
        }, 320);
      }, waitMs);
    });

    return () => {
      if (exitTimer !== undefined) {
        window.clearTimeout(exitTimer);
      }
    };
  }, [route]);

  let page: React.ReactNode;
  switch (displayedRoute) {
    case '/desert-run':
      page = <DesertRun />;
      break;
    case '/noor-light':
      page = <NoorLight />;
      break;
    case '/noor-words':
      page = <NoorWords />;
      break;
    case '/noor-words/gallery':
      page = <NoorWordsGallery />;
      break;
    case '/noor-words/levels':
      page = <NoorWordsLevels />;
      break;
    case '/noor-words/leaderboard':
      page = <NoorWordsLeaderboard />;
      break;
    case '/qalam-studio':
      page = <QalamStudio />;
      break;
    case '/qalam-learn':
      page = <QalamLearn />;
      break;
    case '/qalam-trace':
      page = <QalamTrace />;
      break;
    case '/rahmani':
      page = <Rahmani />;
      break;
    case '/al-mizan':
      page = <AlMizan />;
      break;
    case '/al-mizan/chapters':
      page = <AlMizanChapters />;
      break;
    case '/al-mizan/encyclopedia':
      page = <AlMizanEncyclopedia />;
      break;
    case '/al-mizan/leaderboard':
      page = <AlMizanLeaderboard />;
      break;
    case '/mosaic-tiles':
      page = <MosaicTiles />;
      break;
    case '/astrolabe-quiz':
      page = <AstrolabeQuiz />;
      break;
    case '/oasis-memory':
      page = <OasisMemory />;
      break;
    case '/caravan-match':
      page = <CaravanMatch />;
      break;
    case '/lantern-quest':
      page = <LanternQuest />;
      break;
    case '/sky-glider':
      page = <SkyGlider />;
      break;
    case '/oasis-bouncer':
      page = <OasisBouncer />;
      break;
    case '/sand-skimmer':
      page = <SandSkimmer />;
      break;
    case '/pearl-diver':
      page = <PearlDiver />;
      break;
    case '/khilafa':
      page = <KhilafaChronicle />;
      break;
    case '/scroll-guardian':
      page = <ScrollGuardian />;
      break;
    case '/oasis-guardians':
      page = <OasisGuardians />;
      break;
    case '/orbital-tether':
      page = <OrbitalTether />;
      break;
    case '/dawn-bee':
      page = <DawnBee />;
      break;
    case '/sunshield-mirror':
      page = <SunshieldMirror />;
      break;
    case '/cloud-courier':
      page = (
        <StandaloneGameFrame
          src="/games/cloud-courier.html"
          titleAr="ساعي السحاب والطائرة الورقية"
          titleEn="Cloud Courier"
        />
      );
      break;
    case '/echo-lighthouse':
      page = (
        <StandaloneGameFrame
          src="/games/echo-lighthouse.html"
          titleAr="حارس المنارة وموجات الصوت"
          titleEn="Echo Lighthouse"
        />
      );
      break;
    case '/neon-drift-escape':
      page = (
        <StandaloneGameFrame
          src="/games/neon-drift-escape.html"
          titleAr="هروب الدريفت في شوارع النيون"
          titleEn="Neon Drift Escape"
        />
      );
      break;
    case '/':
    default:
      page = <PortalHub />;
      break;
  }

  const loaderMeta = getRouteLoaderMeta(loaderRoute);

  return (
    <>
      <Suspense fallback={<RouteFallback route={displayedRoute} />}>
        <div key={displayedRoute} className="route-enter">
          {page}
        </div>
      </Suspense>
      {loaderVisible && (
        <PageLoader
          lang={lang}
          titleAr={loaderMeta.titleAr}
          titleEn={loaderMeta.titleEn}
          subtitleAr={loaderMeta.subtitleAr}
          subtitleEn={loaderMeta.subtitleEn}
          progress={loaderProgress}
          exiting={loaderExiting}
          isHome={loaderMeta.isHome}
        />
      )}
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
