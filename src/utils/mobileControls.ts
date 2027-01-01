export const DESERT_FACT_COOLDOWN_MS = 180_000;
export const DESERT_TIMER_STEP_SECONDS = 5;

/**
 * Returns true if enough time (at least 180s / 3 min) has elapsed since the previous fact popup.
 */
export function canShowDesertFact(lastShownAtMs: number, nowMs: number): boolean {
  if (lastShownAtMs <= 0) return true;
  return nowMs - lastShownAtMs >= DESERT_FACT_COOLDOWN_MS;
}

/**
 * Quantizes elapsed run time to 5-second increments (0, 5, 10, 15, ...).
 */
export function quantizeElapsedSeconds(elapsedSeconds: number): number {
  const safe = Math.max(0, Math.floor(elapsedSeconds));
  return Math.floor(safe / DESERT_TIMER_STEP_SECONDS) * DESERT_TIMER_STEP_SECONDS;
}

/**
 * Formats a quantized second count as MM:SS for compact telemetry.
 */
export function formatSteppedTimer(elapsedSeconds: number): string {
  const stepped = quantizeElapsedSeconds(elapsedSeconds);
  const mm = String(Math.floor(stepped / 60)).padStart(2, '0');
  const ss = String(stepped % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export interface JoystickOutput {
  dx: number;
  dy: number;
  nx: number;
  ny: number;
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
}

/**
 * Clamps pointer delta inside maxRadius and converts it into normalized axes and boolean directions.
 */
export function computeJoystickState(
  rawDx: number,
  rawDy: number,
  maxRadius = 36,
  deadzone = 0.28
): JoystickOutput {
  const dist = Math.hypot(rawDx, rawDy);
  const clampedDist = Math.min(maxRadius, dist);
  const angle = dist > 0 ? Math.atan2(rawDy, rawDx) : 0;
  const dx = dist > 0 ? Math.cos(angle) * clampedDist : 0;
  const dy = dist > 0 ? Math.sin(angle) * clampedDist : 0;
  const nx = maxRadius > 0 ? dx / maxRadius : 0;
  const ny = maxRadius > 0 ? dy / maxRadius : 0;
  return {
    dx,
    dy,
    nx,
    ny,
    left: nx < -deadzone,
    right: nx > deadzone,
    up: ny < -deadzone,
    down: ny > deadzone,
  };
}

export type SlideDirection = 'left' | 'right' | null;

export interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Checks whether a client-space pointer point lies inside a bounding rect.
 */
export function pointInRect(x: number, y: number, rect: RectLike): boolean {
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

/**
 * Resolves which horizontal control button ('left' | 'right') is currently under the pointer.
 * Returns null as soon as the pointer moves outside both button rects.
 */
export function resolveSlideDirection(
  x: number,
  y: number,
  leftRect: RectLike | null,
  rightRect: RectLike | null
): SlideDirection {
  if (leftRect && pointInRect(x, y, leftRect)) return 'left';
  if (rightRect && pointInRect(x, y, rightRect)) return 'right';
  return null;
}

/**
 * Resolves any named directional control under the pointer, returning null when outside all controls.
 */
export function resolveNamedControl<T extends string>(
  x: number,
  y: number,
  targets: Array<{ id: T; rect: RectLike | null }>
): T | null {
  for (const target of targets) {
    if (target.rect && pointInRect(x, y, target.rect)) {
      return target.id;
    }
  }
  return null;
}

/**
 * Merges keyboard flags, slide-pad touch direction, and optional joystick flags without letting one source erase another.
 */
export function mergeHorizontalInput(
  keyLeft: boolean,
  keyRight: boolean,
  touchDir: SlideDirection,
  joyLeft = false,
  joyRight = false
): { left: boolean; right: boolean; axis: -1 | 0 | 1 } {
  const left = Boolean(keyLeft || touchDir === 'left' || joyLeft);
  const right = Boolean(keyRight || touchDir === 'right' || joyRight);
  const axis: -1 | 0 | 1 = left === right ? 0 : right ? 1 : -1;
  return { left, right, axis };
}

/**
 * Determines whether upward joystick deflection should trigger a jump.
 * Disabled whenever a dedicated Jump button exists in the game's controls.
 */
export function shouldTriggerJoystickJump(
  normalizedY: number,
  hasDedicatedJumpButton: boolean,
  threshold = 0.7
): boolean {
  if (hasDedicatedJumpButton) return false;
  return normalizedY < -threshold;
}

