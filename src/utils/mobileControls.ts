export const DESERT_FACT_COOLDOWN_MS = 60_000;
export const DESERT_TIMER_STEP_SECONDS = 5;

/**
 * Returns true if enough time (at least 60s) has elapsed since the previous fact popup.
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
