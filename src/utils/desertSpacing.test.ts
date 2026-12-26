import test from 'node:test';
import assert from 'node:assert/strict';
import { computeMinObstacleGap, computeNextRockSpawnX } from './desertSpacing';

test('minimum obstacle gap stays fair at base speed and scales up with high speed', () => {
  const baseGap = computeMinObstacleGap(6.2);
  const fastGap = computeMinObstacleGap(12.4);
  const turboGap = computeMinObstacleGap(17.36);
  assert.equal(baseGap, 480);
  assert.ok(fastGap > baseGap);
  assert.ok(turboGap > fastGap);
  assert.ok(turboGap >= 1000);
});

test('next rock spawns past the viewport even when no other rocks are active', () => {
  const x = computeNextRockSpawnX([], 1280, 6.2, 0);
  assert.equal(x, 1500);
});

test('next rock never spawns closer than minGap behind an existing obstacle', () => {
  const moveSpeed = 12.4;
  const minGap = computeMinObstacleGap(moveSpeed);
  const x = computeNextRockSpawnX([1200, 1400], 1280, moveSpeed, 0);
  assert.ok(x - 1400 >= minGap);
});

test('random jitter adds positive spacing and never reduces gap below minGap', () => {
  const moveSpeed = 10;
  const minGap = computeMinObstacleGap(moveSpeed);
  const xMin = computeNextRockSpawnX([1350], 1280, moveSpeed, 0);
  const xMax = computeNextRockSpawnX([1350], 1280, moveSpeed, 1);
  assert.ok(xMin - 1350 >= minGap);
  assert.ok(xMax > xMin);
  assert.equal(xMax - xMin, 280);
});
