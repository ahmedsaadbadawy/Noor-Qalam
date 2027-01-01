import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESERT_FACT_COOLDOWN_MS,
  canShowDesertFact,
  quantizeElapsedSeconds,
  formatSteppedTimer,
  computeJoystickState,
  resolveSlideDirection,
  resolveNamedControl,
  mergeHorizontalInput,
  shouldTriggerJoystickJump,
} from './mobileControls';

test('Desert Run fact popup respects 180-second cooldown', () => {
  assert.equal(DESERT_FACT_COOLDOWN_MS, 180_000);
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

test('resolveSlideDirection switches across buttons and clears outside bounds', () => {
  const left = { left: 10, top: 20, right: 60, bottom: 70 };
  const right = { left: 70, top: 20, right: 120, bottom: 70 };

  // Start on right, slide across gap (clears), enter left (switches), exit above (clears)
  assert.equal(resolveSlideDirection(90, 45, left, right), 'right');
  assert.equal(resolveSlideDirection(65, 45, left, right), null);
  assert.equal(resolveSlideDirection(35, 45, left, right), 'left');
  assert.equal(resolveSlideDirection(35, 5, left, right), null);
  assert.equal(resolveSlideDirection(140, 45, left, right), null);
});

test('resolveNamedControl handles multi-direction strips cleanly', () => {
  const targets = [
    { id: 'left' as const, rect: { left: 0, top: 0, right: 40, bottom: 40 } },
    { id: 'up' as const, rect: { left: 48, top: 0, right: 88, bottom: 40 } },
    { id: 'right' as const, rect: { left: 96, top: 0, right: 136, bottom: 40 } },
  ];
  assert.equal(resolveNamedControl(20, 20, targets), 'left');
  assert.equal(resolveNamedControl(70, 20, targets), 'up');
  assert.equal(resolveNamedControl(120, 20, targets), 'right');
  assert.equal(resolveNamedControl(44, 20, targets), null);
});

test('mergeHorizontalInput keeps keyboard and touch slide controls cleanly synced', () => {
  // Touch lifts / slides out while keyboard Left is still held -> Left remains active
  assert.deepEqual(mergeHorizontalInput(true, false, null), { left: true, right: false, axis: -1 });
  // Keyboard Right released while touch slides onto Right -> Right remains active
  assert.deepEqual(mergeHorizontalInput(false, false, 'right'), { left: false, right: true, axis: 1 });
  // Opposite inputs cancel cleanly
  assert.deepEqual(mergeHorizontalInput(true, false, 'right'), { left: true, right: true, axis: 0 });
  // All released -> neutral
  assert.deepEqual(mergeHorizontalInput(false, false, null), { left: false, right: false, axis: 0 });
});

test('shouldTriggerJoystickJump disables up-jump when a dedicated jump button exists', () => {
  assert.equal(shouldTriggerJoystickJump(-0.95, true, 0.7), false);
  assert.equal(shouldTriggerJoystickJump(-1.0, true, 0.7), false);
  assert.equal(shouldTriggerJoystickJump(-0.95, false, 0.7), true);
  assert.equal(shouldTriggerJoystickJump(-0.5, false, 0.7), false);
  assert.equal(shouldTriggerJoystickJump(0.9, false, 0.7), false);
});

