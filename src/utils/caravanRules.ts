export const OPEN_PLAY_MILESTONE_STEP = 2000;
export const OPEN_PLAY_MILESTONE_XP = 100;

export interface CaravanOpenPlayCheckInput {
  openPlayUnlocked?: boolean;
  stars: Record<number, number>;
}

/**
 * Open Play is unlocked once explicitly flagged or when the final campaign level has at least 1 star.
 */
export function isCaravanOpenPlayUnlocked(
  progress: CaravanOpenPlayCheckInput,
  finalLevelId: number
): boolean {
  return Boolean(progress.openPlayUnlocked || (progress.stars[finalLevelId] || 0) > 0);
}

/**
 * Computes the current endless milestone rank and progress bar percentage from the Open Play score.
 */
export function computeOpenPlayMilestone(score: number): {
  milestone: number;
  prevTarget: number;
  nextTarget: number;
  progressPct: number;
} {
  const safe = Math.max(0, score);
  const completed = Math.floor(safe / OPEN_PLAY_MILESTONE_STEP);
  const prevTarget = completed * OPEN_PLAY_MILESTONE_STEP;
  const nextTarget = prevTarget + OPEN_PLAY_MILESTONE_STEP;
  const progressPct = Math.min(100, Math.round(((safe - prevTarget) / OPEN_PLAY_MILESTONE_STEP) * 100));
  return {
    milestone: completed + 1,
    prevTarget,
    nextTarget,
    progressPct,
  };
}

/**
 * Returns how many new milestone thresholds were crossed between prevScore and nextScore.
 */
export function countCrossedMilestones(prevScore: number, nextScore: number): number {
  const before = Math.floor(Math.max(0, prevScore) / OPEN_PLAY_MILESTONE_STEP);
  const after = Math.floor(Math.max(0, nextScore) / OPEN_PLAY_MILESTONE_STEP);
  return Math.max(0, after - before);
}

export interface CaravanDragResult {
  axis: 'none' | 'x' | 'y';
  dx: number;
  dy: number;
  neighborRow: number | null;
  neighborCol: number | null;
  neighborDx: number;
  neighborDy: number;
  shouldSwap: boolean;
  isEdgeBounce: boolean;
}

/**
 * Pure calculation for a single drag frame on the Caravan Match board.
 * Uses a comfortable axis-lock threshold and clamps displacement to GPU-friendly offsets.
 */
export function computeCaravanDragStep(params: {
  rawDx: number;
  rawDy: number;
  prevAxis: 'none' | 'x' | 'y';
  row: number;
  col: number;
  cellSize: number;
  boardSize?: number;
}): CaravanDragResult {
  const { rawDx, rawDy, prevAxis, row, col, cellSize, boardSize = 8 } = params;
  const dist = Math.hypot(rawDx, rawDy);
  const lockThreshold = 8;

  if (prevAxis === 'none' && dist < lockThreshold) {
    return {
      axis: 'none',
      dx: 0,
      dy: 0,
      neighborRow: null,
      neighborCol: null,
      neighborDx: 0,
      neighborDy: 0,
      shouldSwap: false,
      isEdgeBounce: false,
    };
  }

  const axis: 'x' | 'y' =
    prevAxis !== 'none'
      ? prevAxis
      : Math.abs(rawDx) >= Math.abs(rawDy)
      ? 'x'
      : 'y';

  const maxShift = cellSize * 0.72;
  const dx = axis === 'x' ? Math.max(-maxShift, Math.min(maxShift, rawDx)) : 0;
  const dy = axis === 'y' ? Math.max(-maxShift, Math.min(maxShift, rawDy)) : 0;

  const dr = axis === 'y' ? (dy > 0 ? 1 : dy < 0 ? -1 : 0) : 0;
  const dc = axis === 'x' ? (dx > 0 ? 1 : dx < 0 ? -1 : 0) : 0;
  const nr = row + dr;
  const nc = col + dc;
  const hasNeighbor =
    (dr !== 0 || dc !== 0) &&
    nr >= 0 &&
    nr < boardSize &&
    nc >= 0 &&
    nc < boardSize;

  if (!hasNeighbor) {
    return {
      axis,
      dx: dx * 0.24,
      dy: dy * 0.24,
      neighborRow: null,
      neighborCol: null,
      neighborDx: 0,
      neighborDy: 0,
      shouldSwap: false,
      isEdgeBounce: true,
    };
  }

  const swapThreshold = Math.max(18, cellSize * 0.36);
  const primaryDisplacement = Math.abs(axis === 'x' ? rawDx : rawDy);
  return {
    axis,
    dx,
    dy,
    neighborRow: nr,
    neighborCol: nc,
    neighborDx: -dx * 0.48,
    neighborDy: -dy * 0.48,
    shouldSwap: primaryDisplacement >= swapThreshold,
    isEdgeBounce: false,
  };
}

