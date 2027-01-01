import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OPEN_PLAY_MILESTONE_STEP,
  isCaravanOpenPlayUnlocked,
  computeOpenPlayMilestone,
  countCrossedMilestones,
  computeCaravanDragStep,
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

test('computeCaravanDragStep locks axis smoothly, clamps offsets, and handles edges', () => {
  // Below 8px deadzone stays unlocked with zero offset
  const tiny = computeCaravanDragStep({
    rawDx: 4,
    rawDy: 3,
    prevAxis: 'none',
    row: 3,
    col: 3,
    cellSize: 60,
  });
  assert.equal(tiny.axis, 'none');
  assert.equal(tiny.shouldSwap, false);

  // Horizontal drag locks x, nudges neighbor opposite direction
  const mid = computeCaravanDragStep({
    rawDx: 14,
    rawDy: 5,
    prevAxis: 'none',
    row: 3,
    col: 3,
    cellSize: 60,
  });
  assert.equal(mid.axis, 'x');
  assert.equal(mid.neighborRow, 3);
  assert.equal(mid.neighborCol, 4);
  assert.equal(mid.dx, 14);
  assert.equal(mid.dy, 0);
  assert.ok(mid.neighborDx < 0);
  assert.equal(mid.shouldSwap, false);

  // Crossing threshold triggers swap
  const swap = computeCaravanDragStep({
    rawDx: 28,
    rawDy: 10,
    prevAxis: 'x',
    row: 3,
    col: 3,
    cellSize: 60,
  });
  assert.equal(swap.shouldSwap, true);
  assert.equal(swap.neighborRow, 3);
  assert.equal(swap.neighborCol, 4);

  // Dragging off the board edge gives damped rubber-band feedback with no neighbor
  const edge = computeCaravanDragStep({
    rawDx: -30,
    rawDy: 0,
    prevAxis: 'x',
    row: 2,
    col: 0,
    cellSize: 60,
  });
  assert.equal(edge.isEdgeBounce, true);
  assert.equal(edge.neighborRow, null);
  assert.equal(edge.shouldSwap, false);
  assert.ok(edge.dx < 0 && Math.abs(edge.dx) < 15);
});

