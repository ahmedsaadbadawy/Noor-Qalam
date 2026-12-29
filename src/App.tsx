/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PortalHub } from './pages/PortalHub';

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

const RouteFallback: React.FC = () => (
  <div className="min-h-screen bg-light-background text-light-on-background flex flex-col items-center justify-center gap-4">
    <div
      className="w-11 h-11 rounded-full border-4 border-accent border-t-light-primary animate-spin"
      aria-hidden="true"
    />
    <p className="text-sm font-semibold text-light-primary" role="status">
      جارٍ التحميل… / Loading…
    </p>
  </div>
);

const AppRouter: React.FC = () => {
  const { route } = useApp();

  let page: React.ReactNode;
  switch (route) {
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
    case '/':
    default:
      page = <PortalHub />;
      break;
  }

  return (
    <Suspense fallback={<RouteFallback />}>
      <div key={route} className="route-enter">
        {page}
      </div>
    </Suspense>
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
