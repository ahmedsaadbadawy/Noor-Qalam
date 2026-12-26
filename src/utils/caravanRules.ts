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
