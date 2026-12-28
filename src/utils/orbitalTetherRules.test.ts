import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ORBITAL_STAGES,
  TETHER_MAX_LENGTH,
  TETHER_REST_LENGTH,
  computeRopeTension,
  computeSlingshotImpulse,
  computeTowedThrustMultiplier,
  createCargoNode,
  scoreCargoDelivery,
  stepPendulumTetherLink,
} from './orbitalTetherRules';

test('Orbital Tether Hunter early levels follow calm orbit -> pebble field -> timed satellite progression', () => {
  assert.equal(ORBITAL_STAGES[0].cargos.length, 1);
  assert.equal(ORBITAL_STAGES[0].asteroids.length, 0);
  assert.equal(ORBITAL_STAGES[1].asteroids.length, 3);
  assert.equal(ORBITAL_STAGES[1].cargos.length, 2);
  assert.ok(ORBITAL_STAGES[2].cargos.some((c) => c.kind === 'satellite' && (c.signalSec ?? 0) > 0));
  assert.ok(ORBITAL_STAGES[2].bonusGate !== undefined);
});

test('Distinct physics weights slow craft thrust accurately', () => {
  const light = createCargoNode(1, 'light', 100, 100);
  const heavy = createCargoNode(2, 'heavy', 100, 100);
  assert.ok(computeTowedThrustMultiplier([heavy]) < computeTowedThrustMultiplier([light]));
});

test('Pendulum tether pulls cargo toward rest length and snaps at max tension', () => {
  const anchor = { x: 200, y: 200, vx: 0, vy: 0 };
  const c1 = createCargoNode(1, 'light', 200 + TETHER_REST_LENGTH + 25, 200);
  const res1 = stepPendulumTetherLink(anchor, c1, 0.016);
  assert.equal(res1.snapped, false);
  assert.ok(res1.tension > 0 && res1.tension < 1);
  assert.ok(c1.vx < 0);

  const c2 = createCargoNode(2, 'light', 200 + TETHER_MAX_LENGTH + 10, 200);
  const res2 = stepPendulumTetherLink(anchor, c2, 0.016);
  assert.equal(res2.snapped, true);
  assert.ok(computeRopeTension(TETHER_MAX_LENGTH + 5) >= 1);
});

test('Slingshot throw & delivery multipliers score crate, satellite, chains, and bonus throws', () => {
  const c = createCargoNode(1, 'heavy', 200, 200);
  const impulse = computeSlingshotImpulse({ x: 150, y: 200, vx: 20, vy: 0 }, c, 0, 400);
  assert.ok(impulse.vx > 300);

  assert.equal(scoreCargoDelivery('light', 1, false, false), 100);
  assert.equal(scoreCargoDelivery('satellite', 1, false, false), 250);
  assert.equal(scoreCargoDelivery('light', 2, false, false), 150);
  assert.equal(scoreCargoDelivery('satellite', 2, false, true), 750);
});

test('Orbital Tether has 20 stages across 4 chapters, Bosses at 5/10/15/20, and 6 Open World landmarks', async () => {
  const { ORBITAL_CHAPTER_THEMES, ORBITAL_OPEN_WORLD_LANDMARKS } = await import('./orbitalTetherRules');
  assert.equal(ORBITAL_STAGES.length, 20);
  assert.equal(ORBITAL_CHAPTER_THEMES.length, 4);
  assert.equal(ORBITAL_OPEN_WORLD_LANDMARKS.length, 6);
  const bossIds = ORBITAL_STAGES.filter((s) => s.isBoss && s.boss).map((s) => s.id);
  assert.deepEqual(bossIds, [5, 10, 15, 20]);
  for (let ch = 1; ch <= 4; ch++) {
    assert.equal(ORBITAL_STAGES.filter((s) => s.chapter === ch).length, 5);
  }
});

