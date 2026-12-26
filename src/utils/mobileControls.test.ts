import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESERT_FACT_COOLDOWN_MS,
  canShowDesertFact,
  quantizeElapsedSeconds,
  formatSteppedTimer,
  computeJoystickState,
} from './mobileControls';

test('Desert Run fact popup respects 60-second cooldown', () => {
  assert.equal(canShowDesertFact(0, 1000), true);
  assert.equal(canShowDesertFact(10_000, 10_000 + DESERT_FACT_COOLDOWN_MS - 1), false);
  assert.equal(canShowDesertFact(10_000, 10_000 + DESERT_FACT_COOLDOWN_MS), true);
  assert.equal(canShowDesertFact(10_000, 10_000 + DESERT_FACT_COOLDOWN_MS + 5000), true);
});

test('Desert Run elapsed timer updates strictly in 5-second steps', () => {
  assert.equal(quantizeElapsedSeconds(0), 0);
  assert.equal(quantizeElapsedSeconds(4.9), 0);
  assert.equal(quantizeElapsedSeconds(5), 5);
  assert.equal(quantizeElapsedSeconds(9.8), 5);
  assert.equal(quantizeElapsedSeconds(14), 10);
  assert.equal(formatSteppedTimer(0), '00:00');
  assert.equal(formatSteppedTimer(4.7), '00:00');
  assert.equal(formatSteppedTimer(65), '01:05');
  assert.equal(formatSteppedTimer(69), '01:05');
});

test('computeJoystickState clamps radius and applies deadzone cleanly', () => {
  const idle = computeJoystickState(2, -3, 36, 0.28);
  assert.equal(idle.left, false);
  assert.equal(idle.right, false);
  assert.equal(idle.up, false);
  assert.equal(idle.down, false);

  const farRight = computeJoystickState(100, 0, 36, 0.28);
  assert.equal(farRight.dx, 36);
  assert.equal(farRight.dy, 0);
  assert.equal(farRight.right, true);
  assert.equal(farRight.left, false);

  const diag = computeJoystickState(-50, -50, 36, 0.28);
  assert.ok(Math.hypot(diag.dx, diag.dy) <= 36.001);
  assert.equal(diag.left, true);
  assert.equal(diag.up, true);
  assert.equal(diag.right, false);
  assert.equal(diag.down, false);
});
