import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAWN_STAGES,
  computeDawnLoopScore,
  extractClosedTrailLoop,
  getLoopSizeMultiplier,
  isPointInPolygon,
} from './dawnBeeRules';

test('Dawn Bee early stages progress from 3 buds (no clouds) -> 1 gray cloud -> central sunflower', () => {
  assert.equal(DAWN_STAGES[0].flowers.length, 3);
  assert.equal(DAWN_STAGES[0].clouds.length, 0);
  assert.equal(DAWN_STAGES[1].clouds.length, 1);
  assert.equal(DAWN_STAGES[1].flowers.length, 5);
  assert.ok(DAWN_STAGES[2].flowers.some((f) => f.kind === 'sunflower'));
  assert.equal(DAWN_STAGES[2].clouds.length, 2);
});

test('extractClosedTrailLoop detects closed trails and encloses interior flowers accurately', () => {
  const squareLoop = [
    { x: 100, y: 100 },
    { x: 160, y: 100 },
    { x: 220, y: 100 },
    { x: 220, y: 160 },
    { x: 220, y: 220 },
    { x: 160, y: 220 },
    { x: 100, y: 220 },
    { x: 100, y: 150 },
    { x: 112, y: 92 }, // Crosses first segment (100,100)-(160,100)
  ];
  const poly = extractClosedTrailLoop(squareLoop);
  assert.ok(poly !== null && poly.length >= 4);
  assert.equal(isPointInPolygon(160, 160, poly!), true);
  assert.equal(isPointInPolygon(40, 40, poly!), false);
});

test('Loop multiplier and flow streak scoring match specification', () => {
  assert.equal(getLoopSizeMultiplier(3), 1);
  assert.equal(getLoopSizeMultiplier(6), 2);
  assert.equal(getLoopSizeMultiplier(10), 4);
  // 3 flowers (x1 = 75) + 1 cloud repelled (150) + streak 2 (+50) = 275
  assert.equal(computeDawnLoopScore(3, 1, 2), 275);
  // 6 flowers (6*25*2 = 300) + 0 clouds + no streak = 300
  assert.equal(computeDawnLoopScore(6, 0, 1), 300);
});

test('Dawn Bee has 20 stages across 4 chapters, Bosses at 5/10/15/20, and 6 Open World landmarks', async () => {
  const { DAWN_CHAPTER_THEMES, DAWN_OPEN_WORLD_LANDMARKS } = await import('./dawnBeeRules');
  assert.equal(DAWN_STAGES.length, 20);
  assert.equal(DAWN_CHAPTER_THEMES.length, 4);
  assert.equal(DAWN_OPEN_WORLD_LANDMARKS.length, 6);
  const bossIds = DAWN_STAGES.filter((s) => s.isBoss && s.boss).map((s) => s.id);
  assert.deepEqual(bossIds, [5, 10, 15, 20]);
  for (let ch = 1; ch <= 4; ch++) {
    assert.equal(DAWN_STAGES.filter((s) => s.chapter === ch).length, 5);
  }
});

