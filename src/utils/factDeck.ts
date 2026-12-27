export interface DeckState {
  remaining: string[];
  lastId: string | null;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

function getDefaultSessionStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
  } catch {
    // Ignore restricted storage environments
  }
  return null;
}

function readDeckState(
  allIds: readonly string[],
  storageKey: string,
  memoryFallback: DeckState,
  storage: StorageLike | null,
): DeckState {
  const validSet = new Set(allIds);
  let state: DeckState = {
    remaining: memoryFallback.remaining.filter((id) => validSet.has(id)),
    lastId: memoryFallback.lastId && validSet.has(memoryFallback.lastId) ? memoryFallback.lastId : null,
  };

  if (storage) {
    try {
      const raw = storage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DeckState>;
        if (Array.isArray(parsed.remaining)) {
          const seen = new Set<string>();
          const filtered = parsed.remaining.filter(
            (id): id is string => typeof id === 'string' && validSet.has(id) && !seen.has(id) && (seen.add(id), true),
          );
          state = {
            remaining: filtered,
            lastId: typeof parsed.lastId === 'string' && validSet.has(parsed.lastId) ? parsed.lastId : state.lastId,
          };
        }
      }
    } catch {
      // Ignore corrupt sessionStorage entries and fall back safely
    }
  }

  return state;
}

function writeDeckState(
  storageKey: string,
  state: DeckState,
  memoryFallback: DeckState,
  storage: StorageLike | null,
): void {
  memoryFallback.remaining = [...state.remaining];
  memoryFallback.lastId = state.lastId;
  if (storage) {
    try {
      storage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }
}

/**
 * Picks a random ID from the unshown pool for the current session and pops it out
 * so it cannot be drawn a second time during the same session (until all items have been shown).
 */
export function popRandomDeckId(
  allIds: readonly string[],
  storageKey: string,
  memoryFallback: DeckState,
  storage: StorageLike | null = getDefaultSessionStorage(),
  rng: () => number = Math.random,
): string {
  if (allIds.length === 0) {
    throw new Error('Cannot draw from an empty deck');
  }

  const state = readDeckState(allIds, storageKey, memoryFallback, storage);
  let remaining = state.remaining;
  let justRefilled = false;

  if (remaining.length === 0) {
    remaining = [...allIds];
    justRefilled = true;
  }

  // On a fresh refill with >1 item, avoid immediately repeating the very last shown item.
  const candidateIndices: number[] = [];
  for (let i = 0; i < remaining.length; i++) {
    if (!(justRefilled && remaining.length > 1 && state.lastId && remaining[i] === state.lastId)) {
      candidateIndices.push(i);
    }
  }

  const poolIndices = candidateIndices.length > 0 ? candidateIndices : remaining.map((_, idx) => idx);
  const clampedRng = Math.min(0.999999999999, Math.max(0, rng()));
  const chosenPoolPos = Math.floor(clampedRng * poolIndices.length);
  const chosenRemainingIdx = poolIndices[chosenPoolPos];
  const [chosenId] = remaining.splice(chosenRemainingIdx, 1);

  writeDeckState(
    storageKey,
    { remaining, lastId: chosenId },
    memoryFallback,
    storage,
  );

  return chosenId;
}
