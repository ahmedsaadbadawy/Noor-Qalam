/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PortalHub } from './pages/PortalHub';
import { DesertRun } from './pages/DesertRun';
import { NoorLight } from './pages/NoorLight';
import { NoorWords } from './pages/NoorWords';
import { NoorWordsGallery } from './pages/NoorWordsGallery';
import { NoorWordsLevels } from './pages/NoorWordsLevels';
import { NoorWordsLeaderboard } from './pages/NoorWordsLeaderboard';
import { QalamStudio } from './pages/QalamStudio';
import { QalamLearn } from './pages/QalamLearn';
import { QalamTrace } from './pages/QalamTrace';
import { Rahmani } from './pages/Rahmani';
import { AlMizan } from './pages/AlMizan';
import { AlMizanChapters } from './pages/AlMizanChapters';
import { AlMizanEncyclopedia } from './pages/AlMizanEncyclopedia';
import { AlMizanLeaderboard } from './pages/AlMizanLeaderboard';
import { MosaicTiles } from './pages/MosaicTiles';
import { AstrolabeQuiz } from './pages/AstrolabeQuiz';
import { OasisMemory } from './pages/OasisMemory';
import { CaravanMatch } from './pages/CaravanMatch';
import { LanternQuest } from './pages/LanternQuest';
import { SkyGlider } from './pages/SkyGlider';
import { OasisBouncer } from './pages/OasisBouncer';
import { SandSkimmer } from './pages/SandSkimmer';
import { PearlDiver } from './pages/PearlDiver';
import { KhilafaChronicle } from './pages/KhilafaChronicle';
import { ScrollGuardian } from './pages/ScrollGuardian';
import { OasisGuardians } from './pages/OasisGuardians';
import { OrbitalTether } from './pages/OrbitalTether';
import { DawnBee } from './pages/DawnBee';
import { SunshieldMirror } from './pages/SunshieldMirror';

const AppRouter: React.FC = () => {
  const { route } = useApp();

  switch (route) {
    case '/desert-run':
      return <DesertRun />;
    case '/noor-light':
      return <NoorLight />;
    case '/noor-words':
      return <NoorWords />;
    case '/noor-words/gallery':
      return <NoorWordsGallery />;
    case '/noor-words/levels':
      return <NoorWordsLevels />;
    case '/noor-words/leaderboard':
      return <NoorWordsLeaderboard />;
    case '/qalam-studio':
      return <QalamStudio />;
    case '/qalam-learn':
      return <QalamLearn />;
    case '/qalam-trace':
      return <QalamTrace />;
    case '/rahmani':
      return <Rahmani />;
    case '/al-mizan':
      return <AlMizan />;
    case '/al-mizan/chapters':
      return <AlMizanChapters />;
    case '/al-mizan/encyclopedia':
      return <AlMizanEncyclopedia />;
    case '/al-mizan/leaderboard':
      return <AlMizanLeaderboard />;
    case '/mosaic-tiles':
      return <MosaicTiles />;
    case '/astrolabe-quiz':
      return <AstrolabeQuiz />;
    case '/oasis-memory':
      return <OasisMemory />;
    case '/caravan-match':
      return <CaravanMatch />;
    case '/lantern-quest':
      return <LanternQuest />;
    case '/sky-glider':
      return <SkyGlider />;
    case '/oasis-bouncer':
      return <OasisBouncer />;
    case '/sand-skimmer':
      return <SandSkimmer />;
    case '/pearl-diver':
      return <PearlDiver />;
    case '/khilafa':
      return <KhilafaChronicle />;
    case '/scroll-guardian':
      return <ScrollGuardian />;
    case '/oasis-guardians':
      return <OasisGuardians />;
    case '/orbital-tether':
      return <OrbitalTether />;
    case '/dawn-bee':
      return <DawnBee />;
    case '/sunshield-mirror':
      return <SunshieldMirror />;
    case '/':
    default:
      return <PortalHub />;
  }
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
