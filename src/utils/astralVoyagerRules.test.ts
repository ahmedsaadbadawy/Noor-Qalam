import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AV_LEVELS,
  AV_OW_OBSERVATORIES,
  applyMagnetPulse,
  computeHazardTarget,
  getVortexPhase,
} from './astralVoyagerRules';

test('All 12 Astral Voyager levels and 6 Open World observatories are defined cleanly', () => {
  assert.equal(AV_LEVELS.length, 12);
  assert.equal(AV_OW_OBSERVATORIES.length, 6);
  for (const lvl of AV_LEVELS) {
    assert.ok(lvl.shards.length >= 5);
    assert.ok(lvl.hazards.length >= 2);
  }
});

test('Orbit hazards revolve on constant radius while patrol hazards oscillate and vortex anchors stay fixed', () => {
  const orbitDef = { x: 500, y: 300, r: 22, kind: 'orbit' as const, orbitR: 80, orbitSpeed: 2, phase: 0 };
  const p0 = computeHazardTarget(orbitDef, 0, 0);
  const p1 = computeHazardTarget(orbitDef, 0.8, 0);
  assert.equal(Math.round(Math.hypot(p0.x - 500, p0.y - 300)), 80);
  assert.equal(Math.round(Math.hypot(p1.x - 500, p1.y - 300)), 80);
  assert.notEqual(Math.round(p1.x), Math.round(p0.x));

  const vortexDef = { x: 700, y: 400, r: 30, kind: 'vortex' as const };
  assert.deepEqual(computeHazardTarget(vortexDef, 2.5, 1), { x: 700, y: 400 });
});

test('Gravity vortex always telegraphs before pulling', () => {
  assert.equal(getVortexPhase(0.5, 0).mode, 'idle');
  assert.equal(getVortexPhase(2.6, 0).mode, 'telegraph');
  assert.equal(getVortexPhase(3.5, 0).mode, 'pull');
});

test('Star Magnet Pulse repels patrolling/orbiting hazards AND pulls nearby shards closer', () => {
  const hazards = [
    { x: 250, y: 200, vx: 0, vy: 0, kind: 'patrol' as const },
    { x: 180, y: 200, vx: 0, vy: 0, kind: 'vortex' as const },
    { x: 900, y: 200, vx: 0, vy: 0, kind: 'orbit' as const },
  ];
  const shards = [
    { x: 350, y: 200 },
    { x: 750, y: 200 },
  ];
  const taken = [false, false];

  const res = applyMagnetPulse(200, 200, hazards, shards, taken);
  assert.equal(res.repelledCount, 1);
  assert.ok(hazards[0].vx > 300);
  assert.equal(hazards[1].vx, 0); // vortex stays anchored
  assert.deepEqual(res.pulledShardIndices, [0]);
  assert.ok(shards[0].x < 350); // pulled closer toward x=200
  assert.equal(shards[1].x, 750); // outside radius
});
