import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SUNSHIELD_STAGES,
  computeReflectedRayDirection,
  isPlayerInsideSunShaft,
  scoreFogMelt,
  scoreLanternIgnite,
  segmentHitsCircle,
} from './sunshieldMirrorRules';

test('Sunshield Mirror early stages follow Morning Ray -> Fog Gate -> Mirror Chain progression', () => {
  assert.equal(SUNSHIELD_STAGES[0].shafts.length, 1);
  assert.equal(SUNSHIELD_STAGES[0].lanterns.length, 1);
  assert.equal(SUNSHIELD_STAGES[0].fogOrbs.length, 0);

  assert.equal(SUNSHIELD_STAGES[1].lanterns.length, 2);
  assert.equal(SUNSHIELD_STAGES[1].fogOrbs.length, 1);

  assert.ok(SUNSHIELD_STAGES[2].lanterns.some((l) => l.kind === 'relay' && (l.relayTargets?.length ?? 0) === 2));
});

test('Specular shield reflection obeys angle of incidence = angle of reflection', () => {
  // Incoming straight down (0, +1), shield tilted 45 deg up-right (-PI/4 normal) -> bounces straight right (+1, 0)
  const r = computeReflectedRayDirection(0, 1, -Math.PI / 4);
  assert.ok(r.dx > 0.99);
  assert.ok(Math.abs(r.dy) < 0.05);
});

test('Sun shaft detection respects cloud occlusion and beam width', () => {
  const shaft = {
    id: 1,
    x: 400,
    baseX: 400,
    driftAmp: 0,
    driftSpeed: 0,
    width: 100,
    angleRad: Math.PI / 2,
    occluded: false,
  };
  assert.equal(isPlayerInsideSunShaft(410, 260, shaft), true);
  assert.equal(isPlayerInsideSunShaft(520, 260, shaft), false);
  shaft.occluded = true;
  assert.equal(isPlayerInsideSunShaft(410, 260, shaft), false);
});

test('Segment hit test & scoring multipliers calculate relay chains and Focus Laser bonuses', () => {
  const hit = segmentHitsCircle(100, 200, 500, 200, 300, 210, 25);
  assert.equal(hit.hit, true);
  assert.equal(scoreLanternIgnite(0), 150);
  assert.equal(scoreLanternIgnite(1), 300);
  assert.equal(scoreLanternIgnite(2), 450);
  assert.equal(scoreFogMelt(false), 100);
  assert.equal(scoreFogMelt(true), 200);
});

test('Sunshield Mirror has 20 stages across 4 chapters, Bosses at 5/10/15/20, and 6 Open World landmarks', async () => {
  const { SUNSHIELD_CHAPTER_THEMES, SUNSHIELD_OPEN_WORLD_LANDMARKS } = await import('./sunshieldMirrorRules');
  assert.equal(SUNSHIELD_STAGES.length, 20);
  assert.equal(SUNSHIELD_CHAPTER_THEMES.length, 4);
  assert.equal(SUNSHIELD_OPEN_WORLD_LANDMARKS.length, 6);
  const bossIds = SUNSHIELD_STAGES.filter((s) => s.isBoss && s.boss).map((s) => s.id);
  assert.deepEqual(bossIds, [5, 10, 15, 20]);
  for (let ch = 1; ch <= 4; ch++) {
    assert.equal(SUNSHIELD_STAGES.filter((s) => s.chapter === ch).length, 5);
  }
});

