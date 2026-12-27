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

export type RahmaniObstacleKind = 'coral' | 'seastack' | 'wreck' | 'whirlpool' | 'buoys';

const CHAPTER_OBSTACLE_MIX: RahmaniObstacleKind[][] = [
  ['coral', 'buoys', 'coral'],
  ['seastack', 'whirlpool', 'coral'],
  ['wreck', 'whirlpool', 'seastack'],
  ['buoys', 'seastack', 'wreck'],
  ['whirlpool', 'coral', 'wreck'],
  ['seastack', 'buoys', 'whirlpool'],
  ['coral', 'wreck', 'whirlpool'],
  ['wreck', 'seastack', 'buoys'],
];

/**
 * Returns a distinct maritime obstacle archetype for a given chapter and index,
 * ensuring voyages look and feel meaningfully different rather than identical coral rings.
 */
export function getObstacleKindForChapter(chapterIdx: number, itemIdx: number): RahmaniObstacleKind {
  const safeCh = Math.max(0, chapterIdx);
  const mix = CHAPTER_OBSTACLE_MIX[safeCh % CHAPTER_OBSTACLE_MIX.length];
  return mix[Math.abs(itemIdx) % mix.length];
}

export interface ChapterSeaPalette {
  top: string;
  mid: string;
  low: string;
  shoal: string;
  coastA: string;
  coastB: string;
  coastC: string;
}

const SEA_PALETTES: ChapterSeaPalette[] = [
  { top: '#072a3b', mid: '#0f4c63', low: '#083042', shoal: 'rgba(45, 212, 191, 0.22)', coastA: '#c8a368', coastB: '#e8d09e', coastC: '#f5e6c5' },
  { top: '#082638', mid: '#125060', low: '#0c3645', shoal: 'rgba(56, 189, 248, 0.2)', coastA: '#a37b4f', coastB: '#d2af7b', coastC: '#ebd0a4' },
  { top: '#091f38', mid: '#163d63', low: '#0a2540', shoal: 'rgba(94, 234, 212, 0.18)', coastA: '#8b6343', coastB: '#bc9065', coastC: '#e0ba8f' },
  { top: '#072c2f', mid: '#0d5758', low: '#073437', shoal: 'rgba(52, 211, 153, 0.2)', coastA: '#b58d52', coastB: '#ddc18b', coastC: '#f2dfb8' },
  { top: '#11223a', mid: '#214568', low: '#10273e', shoal: 'rgba(125, 211, 252, 0.19)', coastA: '#7a5942', coastB: '#ad8462', coastC: '#d6b08c' },
];

export function getChapterSeaPalette(chapterIdx: number): ChapterSeaPalette {
  return SEA_PALETTES[Math.max(0, chapterIdx) % SEA_PALETTES.length];
}

/**
 * Applies a deterministic spatial formation shift per chapter (mirroring, wave-stagger,
 * crescent bow, or twin-channel offset) while clamping safely inside the navigable channel.
 */
export function applyChapterFormation<T extends { x: number; y: number }>(
  items: T[],
  chapterIdx: number,
  extra: { minX?: number; maxX?: number; minY?: number; maxY?: number } = {}
): T[] {
  const minX = extra.minX ?? 410;
  const maxX = extra.maxX ?? 755;
  const minY = extra.minY ?? 150;
  const maxY = extra.maxY ?? 620;
  const mode = Math.max(0, chapterIdx) % 5;
  const centerX = (minX + maxX) / 2;

  return items.map((item, idx) => {
    let x = item.x;
    let y = item.y;
    if (mode === 1) {
      // Mirrored strait formation
      x = centerX - (item.x - centerX);
    } else if (mode === 2) {
      // Staggered slalom zigzag
      x += idx % 2 === 0 ? -58 : 62;
      y += idx % 2 === 0 ? -24 : 28;
    } else if (mode === 3) {
      // Sweeping crescent arc
      const t = (idx / Math.max(1, items.length - 1)) - 0.5;
      x += Math.round(Math.cos(t * Math.PI) * 72 - 36);
      y += Math.round(Math.sin(t * Math.PI) * 42);
    } else if (mode === 4) {
      // Diagonal reef wall
      x += (idx - (items.length - 1) / 2) * 38;
      y += (idx % 2 === 0 ? 32 : -26);
    }
    return {
      ...item,
      x: Math.max(minX, Math.min(maxX, Math.round(x))),
      y: Math.max(minY, Math.min(maxY, Math.round(y))),
    };
  });
}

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

