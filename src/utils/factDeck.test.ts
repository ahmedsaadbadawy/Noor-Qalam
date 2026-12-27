import test from 'node:test';
import assert from 'node:assert/strict';
import { DeckState, StorageLike, popRandomDeckId } from './factDeck';

function createMockStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, val) => {
      store.set(key, val);
    },
  };
}

test('popRandomDeckId never repeats an item during a full session cycle and pops each item', () => {
  const ids = ['d_1', 'n_1', 'd_2', 'n_2', 'p_1', 'c_1', 'c_2', 'd_3'];
  const storage = createMockStorage();
  const fallback: DeckState = { remaining: [], lastId: null };
  const drawn: string[] = [];

  for (let i = 0; i < ids.length; i++) {
    const id = popRandomDeckId(ids, 'test_deck', fallback, storage);
    drawn.push(id);
    const saved = JSON.parse(storage.getItem('test_deck') || '{}');
    assert.equal(saved.remaining.length, ids.length - (i + 1));
    assert.equal(saved.remaining.includes(id), false);
  }

  assert.equal(new Set(drawn).size, ids.length);
});

test('popRandomDeckId avoids back-to-back repeats across deck refills', () => {
  const ids = ['a', 'b', 'c'];
  const storage = createMockStorage();
  const fallback: DeckState = { remaining: [], lastId: null };

  const firstCycle: string[] = [];
  for (let i = 0; i < ids.length; i++) {
    firstCycle.push(popRandomDeckId(ids, 'test_refill', fallback, storage, () => 0.99));
  }
  const lastOfFirstCycle = firstCycle[firstCycle.length - 1];
  const firstOfSecondCycle = popRandomDeckId(ids, 'test_refill', fallback, storage, () => 0);
  assert.notEqual(firstOfSecondCycle, lastOfFirstCycle);
});

test('popRandomDeckId works with in-memory fallback when sessionStorage is null', () => {
  const ids = ['x', 'y', 'z', 'w'];
  const fallback: DeckState = { remaining: [], lastId: null };
  const drawn = ids.map(() => popRandomDeckId(ids, 'mem_deck', fallback, null));
  assert.equal(new Set(drawn).size, ids.length);
  assert.equal(fallback.remaining.length, 0);
});

test('popRandomDeckId handles corrupted storage JSON gracefully', () => {
  const ids = ['one', 'two', 'three'];
  const storage = createMockStorage();
  storage.setItem('corrupt_deck', '{invalid-json');
  const fallback: DeckState = { remaining: [], lastId: null };
  const picked = popRandomDeckId(ids, 'corrupt_deck', fallback, storage);
  assert.ok(ids.includes(picked));
  assert.equal(fallback.remaining.length, 2);
});
