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
