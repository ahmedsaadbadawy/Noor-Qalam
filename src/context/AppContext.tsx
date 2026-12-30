import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { setSoundEnabled as setAudioEngineEnabled } from '../utils/sound';
import { applyRouteMeta } from '../seo/applyMeta';
import { ArchType } from '../data/qalamData';

export type Lang = 'ar' | 'en';

export type RoutePath =
  | '/'
  | '/desert-run'
  | '/noor-light'
  | '/noor-words'
  | '/noor-words/gallery'
  | '/noor-words/levels'
  | '/noor-words/leaderboard'
  | '/qalam-studio'
  | '/qalam-learn'
  | '/qalam-trace'
  | '/rahmani'
  | '/al-mizan'
  | '/al-mizan/chapters'
  | '/al-mizan/encyclopedia'
  | '/al-mizan/leaderboard'
  | '/mosaic-tiles'
  | '/astrolabe-quiz'
  | '/oasis-memory'
  | '/caravan-match'
  | '/lantern-quest'
  | '/sky-glider'
  | '/oasis-bouncer'
  | '/sand-skimmer'
  | '/pearl-diver'
  | '/khilafa'
  | '/scroll-guardian'
  | '/oasis-guardians'
  | '/orbital-tether'
  | '/dawn-bee'
  | '/sunshield-mirror'
  | '/cloud-courier'
  | '/echo-lighthouse'
  | '/neon-drift-escape';

export interface AlMizanProgress {
  score: number;
  streak: number;
  stars: Record<number, number>;
}

export interface SavedQalamDesign {
  phrase: string;
  bg: string;
  arch: ArchType;
  fill?: string;
  accent?: string;
  script?: 'Amiri' | 'Cairo';
  date: string;
}

export interface SavedTracePlate {
  glyph: string;
  dataUrl: string;
  script: string;
  date: string;
}

export interface NoorWordsProgress {
  score: number;
  currentLevel: number;
  stars: Record<number, number>;
}

export interface RahmaniProgress {
  completed: number[];
  gold: number;
  bestScore: number;
  upgrades: string[];
}

interface PersistedSnapshot {
  version: number;
  lang: Lang;
  soundEnabled: boolean;
  globalXp: number;
  desertBest: number;
  desertSpeed: number;
  desertAutoRamp: boolean;
  alMizanProgress: AlMizanProgress;
  noorWordsProgress: NoorWordsProgress;
  qalamDesigns: SavedQalamDesign[];
  qalamTraces: SavedTracePlate[];
  rahmaniProgress: RahmaniProgress;
}

interface AppContextValue {
  lang: Lang;
  toggleLang: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  route: RoutePath;
  routeParams: URLSearchParams;
  navigate: (to: RoutePath | string) => void;
  globalXp: number;
  addXp: (amount: number) => void;
  desertBest: number;
  setDesertBest: (val: number) => void;
  desertSpeed: number;
  setDesertSpeed: (val: number) => void;
  desertAutoRamp: boolean;
  setDesertAutoRamp: (val: boolean) => void;
  alMizanProgress: AlMizanProgress;
  updateAlMizanProgress: (next: AlMizanProgress) => void;
  noorWordsScore: number;
  addNoorWordsScore: (delta: number) => void;
  noorWordsProgress: NoorWordsProgress;
  updateNoorWordsProgress: (next: NoorWordsProgress) => void;
  qalamDesigns: SavedQalamDesign[];
  saveQalamDesign: (design: SavedQalamDesign) => void;
  qalamTraces: SavedTracePlate[];
  saveQalamTrace: (plate: SavedTracePlate) => void;
  rahmaniProgress: RahmaniProgress;
  updateRahmaniProgress: (next: RahmaniProgress) => void;
  exportStateJson: () => string;
  importStateJson: (jsonText: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const VALID_ROUTES = new Set<string>([
  '/',
  '/desert-run',
  '/noor-light',
  '/noor-words',
  '/noor-words/gallery',
  '/noor-words/levels',
  '/noor-words/leaderboard',
  '/qalam-studio',
  '/qalam-learn',
  '/qalam-trace',
  '/rahmani',
  '/al-mizan',
  '/al-mizan/chapters',
  '/al-mizan/encyclopedia',
  '/al-mizan/leaderboard',
  '/mosaic-tiles',
  '/astrolabe-quiz',
  '/oasis-memory',
  '/caravan-match',
  '/lantern-quest',
  '/sky-glider',
  '/oasis-bouncer',
  '/sand-skimmer',
  '/pearl-diver',
  '/khilafa',
  '/scroll-guardian',
  '/oasis-guardians',
  '/orbital-tether',
  '/dawn-bee',
  '/sunshield-mirror',
  '/cloud-courier',
  '/echo-lighthouse',
  '/neon-drift-escape',
]);

const DEFAULT_NOOR_WORDS_STARS: Record<number, number> = {
  1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 3, 13: 2, 14: 2,
};

function normalizePathname(pathname: string): string {
  let path = pathname || '/';
  if (!path.startsWith('/')) path = `/${path}`;
  if (path.length > 1) path = path.replace(/\/+$/, '') || '/';
  return path;
}

function toRoutePath(pathname: string): RoutePath {
  const normalized = normalizePathname(pathname);
  return VALID_ROUTES.has(normalized) ? (normalized as RoutePath) : '/';
}

/** Converts legacy hash URLs (/#/desert-run?x=1) to clean paths (/desert-run?x=1). */
function redirectLegacyHash(): void {
  const hash = window.location.hash;
  if (!hash.startsWith('#/')) return;
  const raw = hash.slice(1);
  const [pathPart, queryPart] = raw.split('?');
  const path = toRoutePath(pathPart);
  const search = queryPart ? `?${queryPart}` : '';
  window.history.replaceState(null, '', `${path}${search}`);
}

function parseLocation(): { path: RoutePath; params: URLSearchParams } {
  return {
    path: toRoutePath(window.location.pathname),
    params: new URLSearchParams(window.location.search),
  };
}

function getInitialLocation(): { path: RoutePath; params: URLSearchParams } {
  redirectLegacyHash();
  return parseLocation();
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('noorQalamLang') === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => readJson<boolean>('noorQalamSound', true));
  const [locationState, setLocationState] = useState<{ path: RoutePath; params: URLSearchParams }>(getInitialLocation);
  const [globalXp, setGlobalXp] = useState<number>(() => readJson<number>('noorQalamXp', 2450));
  const [desertBest, setDesertBestState] = useState<number>(() => readJson<number>('desertRunBest', 24150));
  const [desertSpeed, setDesertSpeedState] = useState<number>(() => {
    const saved = readJson<number>('desertRunSpeed', 1.0);
    return Number.isFinite(saved) ? Math.max(0.4, Math.min(2.2, saved)) : 1.0;
  });
  const [desertAutoRamp, setDesertAutoRampState] = useState<boolean>(() => readJson<boolean>('desertRunAutoRamp', true));

  const [alMizanProgress, setAlMizanProgress] = useState<AlMizanProgress>(() =>
    readJson<AlMizanProgress>('alMizanProgress', { score: 2450, streak: 4, stars: { 1: 2 } })
  );

  const [noorWordsProgress, setNoorWordsProgress] = useState<NoorWordsProgress>(() => {
    const existing = readJson<NoorWordsProgress | null>('noorWordsProgress', null);
    if (existing && typeof existing.score === 'number') return existing;
    const legacyScore = readJson<number>('noorWordsScore', 1280);
    return {
      score: legacyScore,
      currentLevel: 14,
      stars: { ...DEFAULT_NOOR_WORDS_STARS },
    };
  });

  const [qalamDesigns, setQalamDesigns] = useState<SavedQalamDesign[]>(() =>
    readJson<SavedQalamDesign[]>('qalamDesigns', [])
  );

  const [qalamTraces, setQalamTraces] = useState<SavedTracePlate[]>(() =>
    readJson<SavedTracePlate[]>('qalamTraces', [])
  );

  const [rahmaniProgress, setRahmaniProgress] = useState<RahmaniProgress>(() =>
    readJson<RahmaniProgress>('rahmaniProgress', {
      completed: [],
      gold: 120,
      bestScore: 0,
      upgrades: [],
    })
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('noorQalamLang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    setAudioEngineEnabled(soundEnabled);
    writeJson('noorQalamSound', soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    applyRouteMeta(locationState.path, lang);
  }, [locationState.path, lang]);

  useEffect(() => {
    const onPopState = () => setLocationState(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    const [pathPart, queryPart] = normalized.split('?');
    const path = toRoutePath(pathPart);
    const search = queryPart ? `?${queryPart}` : '';
    const target = `${path}${search}`;
    const current = `${normalizePathname(window.location.pathname)}${window.location.search}`;
    if (current !== target) {
      window.history.pushState(null, '', target);
    }
    setLocationState(parseLocation());
    window.scrollTo({ top: 0 });
  }, []);

  const addXp = useCallback((amount: number) => {
    setGlobalXp((prev) => {
      const next = Math.max(0, prev + amount);
      writeJson('noorQalamXp', next);
      return next;
    });
  }, []);

  const setDesertBest = useCallback((val: number) => {
    setDesertBestState((prev) => {
      const next = Math.max(prev, val);
      writeJson('desertRunBest', next);
      return next;
    });
  }, []);

  const setDesertSpeed = useCallback((val: number) => {
    const clamped = Math.max(0.4, Math.min(2.2, Number(val.toFixed(2))));
    setDesertSpeedState(clamped);
    writeJson('desertRunSpeed', clamped);
  }, []);

  const setDesertAutoRamp = useCallback((val: boolean) => {
    setDesertAutoRampState(val);
    writeJson('desertRunAutoRamp', val);
  }, []);

  const updateAlMizanProgress = useCallback((next: AlMizanProgress) => {
    setAlMizanProgress(next);
    writeJson('alMizanProgress', next);
  }, []);

  const updateNoorWordsProgress = useCallback((next: NoorWordsProgress) => {
    setNoorWordsProgress(next);
    writeJson('noorWordsProgress', next);
    writeJson('noorWordsScore', next.score);
  }, []);

  const addNoorWordsScore = useCallback((delta: number) => {
    setNoorWordsProgress((prev) => {
      const next = { ...prev, score: prev.score + delta };
      writeJson('noorWordsProgress', next);
      writeJson('noorWordsScore', next.score);
      return next;
    });
  }, []);

  const saveQalamDesign = useCallback((design: SavedQalamDesign) => {
    setQalamDesigns((prev) => {
      const next = [design, ...prev].slice(0, 12);
      writeJson('qalamDesigns', next);
      return next;
    });
  }, []);

  const saveQalamTrace = useCallback((plate: SavedTracePlate) => {
    setQalamTraces((prev) => {
      const next = [plate, ...prev].slice(0, 9);
      writeJson('qalamTraces', next);
      return next;
    });
  }, []);

  const updateRahmaniProgress = useCallback((next: RahmaniProgress) => {
    setRahmaniProgress(next);
    writeJson('rahmaniProgress', next);
  }, []);

  const exportStateJson = useCallback((): string => {
    const snapshot: PersistedSnapshot = {
      version: 2,
      lang,
      soundEnabled,
      globalXp,
      desertBest,
      desertSpeed,
      desertAutoRamp,
      alMizanProgress,
      noorWordsProgress,
      qalamDesigns,
      qalamTraces,
      rahmaniProgress,
    };
    return JSON.stringify(snapshot, null, 2);
  }, [
    lang,
    soundEnabled,
    globalXp,
    desertBest,
    desertSpeed,
    desertAutoRamp,
    alMizanProgress,
    noorWordsProgress,
    qalamDesigns,
    qalamTraces,
    rahmaniProgress,
  ]);

  const importStateJson = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<PersistedSnapshot>;
      if (!parsed || typeof parsed !== 'object' || typeof parsed.globalXp !== 'number') {
        return { ok: false, error: 'Invalid backup schema.' };
      }
      if (parsed.lang === 'ar' || parsed.lang === 'en') setLang(parsed.lang);
      if (typeof parsed.soundEnabled === 'boolean') setSoundEnabled(parsed.soundEnabled);
      setGlobalXp(parsed.globalXp);
      writeJson('noorQalamXp', parsed.globalXp);
      if (typeof parsed.desertBest === 'number') {
        setDesertBestState(parsed.desertBest);
        writeJson('desertRunBest', parsed.desertBest);
      }
      if (typeof parsed.desertSpeed === 'number') {
        const clamped = Math.max(0.4, Math.min(2.2, parsed.desertSpeed));
        setDesertSpeedState(clamped);
        writeJson('desertRunSpeed', clamped);
      }
      if (typeof parsed.desertAutoRamp === 'boolean') {
        setDesertAutoRampState(parsed.desertAutoRamp);
        writeJson('desertRunAutoRamp', parsed.desertAutoRamp);
      }
      if (parsed.alMizanProgress && typeof parsed.alMizanProgress.score === 'number') {
        updateAlMizanProgress(parsed.alMizanProgress);
      }
      if (parsed.noorWordsProgress && typeof parsed.noorWordsProgress.score === 'number') {
        updateNoorWordsProgress(parsed.noorWordsProgress);
      }
      if (Array.isArray(parsed.qalamDesigns)) {
        const trimmed = parsed.qalamDesigns.slice(0, 12);
        setQalamDesigns(trimmed);
        writeJson('qalamDesigns', trimmed);
      }
      if (Array.isArray(parsed.qalamTraces)) {
        const trimmed = parsed.qalamTraces.slice(0, 9);
        setQalamTraces(trimmed);
        writeJson('qalamTraces', trimmed);
      }
      if (parsed.rahmaniProgress && typeof parsed.rahmaniProgress.gold === 'number') {
        updateRahmaniProgress(parsed.rahmaniProgress);
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON backup file.' };
    }
  }, [updateAlMizanProgress, updateNoorWordsProgress, updateRahmaniProgress]);

  const resetAllProgress = useCallback(() => {
    setGlobalXp(0);
    setDesertBestState(0);
    setDesertSpeedState(1.0);
    setDesertAutoRampState(true);
    setAlMizanProgress({ score: 0, streak: 0, stars: {} });
    setNoorWordsProgress({ score: 0, currentLevel: 1, stars: {} });
    setQalamDesigns([]);
    setQalamTraces([]);
    setRahmaniProgress({ completed: [], gold: 120, bestScore: 0, upgrades: [] });
    [
      'noorQalamXp',
      'desertRunBest',
      'desertRunSpeed',
      'desertRunAutoRamp',
      'alMizanProgress',
      'noorWordsProgress',
      'noorWordsScore',
      'qalamDesigns',
      'qalamTraces',
      'rahmaniProgress',
    ].forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        lang,
        toggleLang,
        soundEnabled,
        toggleSound,
        route: locationState.path,
        routeParams: locationState.params,
        navigate,
        globalXp,
        addXp,
        desertBest,
        setDesertBest,
        desertSpeed,
        setDesertSpeed,
        desertAutoRamp,
        setDesertAutoRamp,
        alMizanProgress,
        updateAlMizanProgress,
        noorWordsScore: noorWordsProgress.score,
        addNoorWordsScore,
        noorWordsProgress,
        updateNoorWordsProgress,
        qalamDesigns,
        saveQalamDesign,
        qalamTraces,
        saveQalamTrace,
        rahmaniProgress,
        updateRahmaniProgress,
        exportStateJson,
        importStateJson,
        resetAllProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
