import test from 'node:test';
import assert from 'node:assert/strict';
import { getSkimmerHazardPosition } from './sandSkimmerRules';

test('Sand Skimmer stationary spike and platform crest do not move and are not dash-breakable', () => {
  const spike = { x: 430, y: 448, r: 19, range: 0, speed: 0, kind: 'spike' as const };
  const crest = { x: 1070, y: 369, r: 16, range: 0, speed: 0, kind: 'crest' as const };

  const s0 = getSkimmerHazardPosition(spike, 0);
  const s3 = getSkimmerHazardPosition(spike, 3.2);
  assert.deepEqual(s0, { x: 430, y: 448, dashBreakable: false, kind: 'spike' });
  assert.deepEqual(s3, { x: 430, y: 448, dashBreakable: false, kind: 'spike' });

  const c0 = getSkimmerHazardPosition(crest, 0);
  const c4 = getSkimmerHazardPosition(crest, 4.7);
  assert.deepEqual(c0, { x: 1070, y: 369, dashBreakable: false, kind: 'crest' });
  assert.deepEqual(c4, { x: 1070, y: 369, dashBreakable: false, kind: 'crest' });
});

test('Sand Skimmer aerial whirl oscillates in both x and y and is dash-breakable', () => {
  const whirl = { x: 560, y: 290, r: 21, range: 70, speed: 2.0, kind: 'whirl' as const, yAmp: 24 };
  const w0 = getSkimmerHazardPosition(whirl, 0);
  const w1 = getSkimmerHazardPosition(whirl, Math.PI / 4);

  assert.equal(w0.dashBreakable, true);
  assert.equal(w0.kind, 'whirl');
  assert.equal(w0.x, 560);
  assert.equal(w0.y, 314);
  assert.notEqual(Math.round(w1.x), 560);
  assert.notEqual(Math.round(w1.y), 314);
});

test('Sand Skimmer rolling ground boulder oscillates along x only and is dash-breakable', () => {
  const boulder = { x: 760, y: 446, r: 22, range: 95, speed: 2.0 };
  const b0 = getSkimmerHazardPosition(boulder, 0);
  const b1 = getSkimmerHazardPosition(boulder, Math.PI / 4);

  assert.equal(b0.kind, 'boulder');
  assert.equal(b0.dashBreakable, true);
  assert.equal(b0.y, 446);
  assert.equal(b1.y, 446);
  assert.ok(b1.x > 760);
});
