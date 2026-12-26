import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isObstacleActive,
  isSupplyAvailable,
  markCleared,
  markUsed,
  markTaken,
  RAHMANI_BALANCE,
  computePatrolSpeedMultiplier,
  checkVoyageDepletion,
} from './rahmaniRules';

test('obstacles start active and become inactive once cleared', () => {
  const storm = { x: 500, y: 300, vx: 1, r: 40, cleared: false };
  assert.equal(isObstacleActive(storm), true);
  const after = markCleared(storm);
  assert.equal(isObstacleActive(after), false);
  assert.equal(after.cleared, true);
  assert.equal(storm.cleared, false);
});

test('supply ports start available and disappear once used', () => {
  const supply = { x: 480, y: 340, nameAr: 'ميناء', nameEn: 'Port', used: false };
  assert.equal(isSupplyAvailable(supply), true);
  const after = markUsed(supply);
  assert.equal(isSupplyAvailable(after), false);
  assert.equal(after.used, true);
});

test('treasure chests mark taken cleanly', () => {
  const chest = { x: 590, y: 190, taken: false };
  const after = markTaken(chest);
  assert.equal(after.taken, true);
  assert.equal(chest.taken, false);
});

test('movement and sailing consume noticeably more water and stamina', () => {
  assert.ok(RAHMANI_BALANCE.moveWaterCost >= 3);
  assert.ok(RAHMANI_BALANCE.moveStaminaCost >= 3);
  assert.ok(RAHMANI_BALANCE.sailWaterDrain >= 2);
  assert.ok(RAHMANI_BALANCE.sailStaminaDrain >= 2);
  assert.ok(RAHMANI_BALANCE.reefHullDamage > 18);
  assert.ok(RAHMANI_BALANCE.stormDetourWater > 15);
  assert.ok(RAHMANI_BALANCE.pirateTollGold > 35);
});

test('patrol speed scales upward across chapters with a cap', () => {
  const ch0 = computePatrolSpeedMultiplier(0);
  const ch5 = computePatrolSpeedMultiplier(5);
  const ch30 = computePatrolSpeedMultiplier(30);
  assert.ok(ch0 > 1.2);
  assert.ok(ch5 > ch0);
  assert.equal(ch30, 1.75);
});

test('checkVoyageDepletion detects hull, water, and stamina exhaustion accurately', () => {
  assert.equal(checkVoyageDepletion({ hull: 40, water: 20, stamina: 10 }), null);
  assert.equal(checkVoyageDepletion({ hull: 0, water: 50, stamina: 50 }), 'hull');
  assert.equal(checkVoyageDepletion({ hull: 40, water: 0, stamina: 50 }), 'water');
  assert.equal(checkVoyageDepletion({ hull: 40, water: 20, stamina: 0 }), 'stamina');
  assert.equal(checkVoyageDepletion({ hull: 0, water: 0, stamina: 0 }), 'hull');
});

