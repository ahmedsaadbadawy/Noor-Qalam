export interface RockEntity {
  x: number;
  w: number;
  h: number;
  kind: 'rock' | 'stele';
}

/**
 * Computes the minimum fair horizontal clearance between consecutive
 * ground obstacles in Desert Run, scaled to current world speed so the
 * player always has enough landing + reaction time after a single jump.
 */
export function computeMinObstacleGap(moveSpeed: number): number {
  const safeSpeed = Number.isFinite(moveSpeed) ? Math.max(0, moveSpeed) : 6.2;
  return Math.max(480, Math.round(safeSpeed * 62));
}

/**
 * Picks the next spawn X position for a recycled obstacle so it is always
 * offscreen to the right AND at least `minGap` pixels past every other obstacle.
 */
export function computeNextRockSpawnX(
  otherXs: number[],
  viewportWidth: number,
  moveSpeed: number,
  randomUnit = Math.random()
): number {
  const minGap = computeMinObstacleGap(moveSpeed);
  const clampedRand = Math.max(0, Math.min(1, Number.isFinite(randomUnit) ? randomUnit : 0));
  const activeOthers = otherXs.filter((x) => Number.isFinite(x) && x > -80);
  const farthestOther = activeOthers.length > 0 ? Math.max(...activeOthers) : -Infinity;
  const base = Math.max(viewportWidth + 220, farthestOther + minGap);
  return Math.round(base + clampedRand * 280);
}
