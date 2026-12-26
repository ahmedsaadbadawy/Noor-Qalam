export interface ConsumableFlag {
  cleared?: boolean;
  used?: boolean;
  taken?: boolean;
}

/**
 * Returns true if an encounter (storm, pirate, reef) is still active and
 * has not already been passed/resolved in the current stage.
 */
export function isObstacleActive(item: { cleared?: boolean }): boolean {
  return !item.cleared;
}

/**
 * Returns true if a supply station is still available to be visited once.
 */
export function isSupplyAvailable(item: { used?: boolean }): boolean {
  return !item.used;
}

/**
 * Marks a single-use stage item (obstacle or pickup) as passed/consumed
 * in-place or returning an updated shallow copy.
 */
export function markCleared<T extends { cleared?: boolean }>(item: T): T {
  return { ...item, cleared: true };
}

export function markUsed<T extends { used?: boolean }>(item: T): T {
  return { ...item, used: true };
}

export function markTaken<T extends { taken?: boolean }>(item: T): T {
  return { ...item, taken: true };
}

export const RAHMANI_BALANCE = {
  moveWaterCost: 3,
  moveStaminaCost: 3,
  owMoveWaterCost: 2,
  owMoveStaminaCost: 2,
  sailDrainIntervalFrames: 14,
  sailWaterDrain: 3,
  sailStaminaDrain: 3,
  owSailDrainIntervalFrames: 28,
  owSailWaterDrain: 2,
  owSailStaminaDrain: 2,
  anchorStaminaGain: 12,
  anchorWaterCost: 3,
  reefHullDamage: 26,
  stormHullDamage: 25,
  stormDetourWater: 28,
  stormDetourStamina: 12,
  pirateTollGold: 50,
  pirateHullDamage: 32,
  pirateStaminaCost: 15,
  supplyRepairCost: 45,
  supplyWaterCost: 30,
  supplyRestGain: 55,
  supplyTradeGold: 35,
} as const;

export type LoseReason = 'hull' | 'water' | 'stamina';

/**
 * Scales storm & pirate patrol speeds smoothly so later voyages demand tighter timing.
 */
export function computePatrolSpeedMultiplier(chapterIdx: number): number {
  const safeIdx = Math.max(0, chapterIdx);
  return 1.3 + Math.min(0.45, safeIdx * 0.04);
}

/**
 * Returns the failure reason when any vital voyage resource reaches zero.
 */
export function checkVoyageDepletion(vitals: {
  hull: number;
  water: number;
  stamina: number;
}): LoseReason | null {
  if (vitals.hull <= 0) return 'hull';
  if (vitals.water <= 0) return 'water';
  if (vitals.stamina <= 0) return 'stamina';
  return null;
}

