import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OPEN_PLAY_MILESTONE_STEP,
  isCaravanOpenPlayUnlocked,
  computeOpenPlayMilestone,
  countCrossedMilestones,
} from './caravanRules';

test('open play stays locked until final level is completed or flag is set', () => {
  assert.equal(isCaravanOpenPlayUnlocked({ stars: { 1: 3, 19: 2 } }, 20), false);
  assert.equal(isCaravanOpenPlayUnlocked({ stars: { 20: 1 } }, 20), true);
  assert.equal(isCaravanOpenPlayUnlocked({ openPlayUnlocked: true, stars: {} }, 20), true);
});

test('milestone progress calculates accurately across boundaries', () => {
  const start = computeOpenPlayMilestone(0);
  assert.equal(start.milestone, 1);
  assert.equal(start.nextTarget, OPEN_PLAY_MILESTONE_STEP);
  assert.equal(start.progressPct, 0);

  const mid = computeOpenPlayMilestone(1000);
  assert.equal(mid.milestone, 1);
  assert.equal(mid.progressPct, 50);

  const next = computeOpenPlayMilestone(4500);
  assert.equal(next.milestone, 3);
  assert.equal(next.prevTarget, 4000);
  assert.equal(next.nextTarget, 6000);
  assert.equal(next.progressPct, 25);
});

test('countCrossedMilestones handles zero, single, and multi-threshold jumps', () => {
  assert.equal(countCrossedMilestones(200, 1999), 0);
  assert.equal(countCrossedMilestones(1800, 2200), 1);
  assert.equal(countCrossedMilestones(1800, 6200), 3);
  assert.equal(countCrossedMilestones(3000, 2500), 0);
});
