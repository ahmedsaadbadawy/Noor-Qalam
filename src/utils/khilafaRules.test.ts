import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampIndex,
  countAnnotationsForChapter,
  makeAnnotationKey,
  removeAnnotation,
  resolveSwipeDirection,
  upsertAnnotation,
} from './khilafaRules.ts';

describe('khilafaRules', () => {
  it('resolves horizontal swipes accurately in LTR and RTL modes', () => {
    assert.equal(resolveSwipeDirection(-80, 10, false), 'next');
    assert.equal(resolveSwipeDirection(80, 10, false), 'prev');
    assert.equal(resolveSwipeDirection(80, 10, true), 'next');
    assert.equal(resolveSwipeDirection(-80, 10, true), 'prev');
    // Ignore tiny taps and vertical scrolls
    assert.equal(resolveSwipeDirection(-20, 5, false), null);
    assert.equal(resolveSwipeDirection(-60, 90, false), null);
  });

  it('clamps panel indexes within bounds safely', () => {
    assert.equal(clampIndex(-2, 6), 0);
    assert.equal(clampIndex(3, 6), 3);
    assert.equal(clampIndex(99, 6), 5);
    assert.equal(clampIndex(4, 0), 0);
  });

  it('adds, updates, counts, and deletes panel annotations cleanly', () => {
    const key = makeAnnotationKey('abu-bakr', 2);
    let store = upsertAnnotation({}, 'abu-bakr', 2, '  ملاحظة عن جمع القرآن  ', '2026-12-27T10:00:00Z');
    assert.equal(store[key].note, 'ملاحظة عن جمع القرآن');
    assert.equal(countAnnotationsForChapter(store, 'abu-bakr'), 1);

    store = upsertAnnotation(store, 'abu-bakr', 4, 'مرجع البخاري', '2026-12-27T10:01:00Z');
    assert.equal(countAnnotationsForChapter(store, 'abu-bakr'), 2);
    assert.equal(countAnnotationsForChapter(store, 'umar'), 0);

    // Blank upsert deletes entry
    store = upsertAnnotation(store, 'abu-bakr', 2, '   ', '2026-12-27T10:02:00Z');
    assert.equal(key in store, false);
    assert.equal(countAnnotationsForChapter(store, 'abu-bakr'), 1);

    store = removeAnnotation(store, 'abu-bakr', 4);
    assert.equal(countAnnotationsForChapter(store, 'abu-bakr'), 0);
  });
});
