export type FlowerKind = 'normal' | 'sunflower' | 'volcanic';
export type CloudKind = 'gray' | 'rain';

export interface OrchardFlower {
  id: number;
  x: number;
  y: number;
  kind: FlowerKind;
  bloomed: boolean;
  bloomAnim: number;
}

export interface StormCloud {
  id: number;
  kind: CloudKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pushVx: number;
  pushVy: number;
  rainCooldown: number;
}

export interface TrailPoint {
  x: number;
  y: number;
}

export interface DawnStageDef {
  id: number;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  spawn: { x: number; y: number };
  flowers: Array<{ x: number; y: number; kind?: FlowerKind }>;
  clouds: Array<{ kind: CloudKind; x: number; y: number; vx?: number; vy?: number; radius?: number }>;
}

export const DAWN_STAGES: DawnStageDef[] = [
  {
    id: 1,
    titleAr: 'البرعم الأول',
    titleEn: 'First Bud',
    subAr: 'حلّق وأغلق دائرةً من النور حول البراعم الثلاثة لتتفتح معاً!',
    subEn: 'Draw a closed glowing loop around the 3 sleeping flower clusters!',
    spawn: { x: 180, y: 270 },
    flowers: [
      { x: 430, y: 210 },
      { x: 520, y: 280 },
      { x: 425, y: 345 },
    ],
    clouds: [],
  },
  {
    id: 2,
    titleAr: 'السحابة العابرة',
    titleEn: 'Passing Cloud',
    subAr: 'سحابة رمادية تلاحقك — أغلق الحلقات لدفعها بعيداً بموجة الضوء!',
    subEn: '1 slow gray cloud chases you — close loops to repel it with light waves!',
    spawn: { x: 150, y: 270 },
    flowers: [
      { x: 340, y: 180 },
      { x: 420, y: 165 },
      { x: 495, y: 265 },
      { x: 405, y: 375 },
      { x: 645, y: 270 },
    ],
    clouds: [{ kind: 'gray', x: 740, y: 210, vx: -42, vy: 28, radius: 34 }],
  },
  {
    id: 3,
    titleAr: 'دوار الشمس الذهبي',
    titleEn: 'Sunflower',
    subAr: 'طوّق زهرة الشمس في المنتصف لتطلق موجة تفتح كل البراعم حولها!',
    subEn: 'Loop around the central Sunflower to ignite a radiant bloom chain reaction!',
    spawn: { x: 140, y: 270 },
    flowers: [
      { x: 480, y: 270, kind: 'sunflower' },
      { x: 410, y: 205 },
      { x: 555, y: 205 },
      { x: 410, y: 340 },
      { x: 555, y: 340 },
      { x: 720, y: 155 },
      { x: 730, y: 385 },
    ],
    clouds: [
      { kind: 'gray', x: 620, y: 130, vx: -55, vy: 42, radius: 34 },
      { kind: 'gray', x: 310, y: 415, vx: 48, vy: -38, radius: 32 },
    ],
  },
  {
    id: 4,
    titleAr: 'ندى السحب الممطرة',
    titleEn: 'Raincloud Terrace',
    subAr: 'احذر قطرات المطر الباردة فإنها تقصّر طول خيط النور مؤقتاً!',
    subEn: 'Dodge cold raindrops from rain clouds — they temporarily shorten your trail!',
    spawn: { x: 140, y: 270 },
    flowers: [
      { x: 330, y: 170 },
      { x: 390, y: 225, kind: 'volcanic' },
      { x: 330, y: 320 },
      { x: 540, y: 165 },
      { x: 615, y: 255, kind: 'sunflower' },
      { x: 540, y: 365 },
      { x: 745, y: 215 },
      { x: 745, y: 350 },
    ],
    clouds: [
      { kind: 'rain', x: 470, y: 110, vx: 65, vy: 10, radius: 36 },
      { kind: 'gray', x: 680, y: 400, vx: -52, vy: -45, radius: 34 },
    ],
  },
  {
    id: 5,
    titleAr: 'بستان الفجر العظيم',
    titleEn: 'Grand Dawn Orchard',
    subAr: 'اصنع حلقات كبيرة لمضاعف ×4 واحمِ البستان من العاصفة!',
    subEn: 'Weave massive 10+ flower loops for ×4 multipliers and clear the storm!',
    spawn: { x: 120, y: 270 },
    flowers: [
      { x: 290, y: 155 },
      { x: 365, y: 190 },
      { x: 295, y: 355 },
      { x: 375, y: 320 },
      { x: 485, y: 255, kind: 'volcanic' },
      { x: 560, y: 165 },
      { x: 635, y: 220 },
      { x: 645, y: 330, kind: 'sunflower' },
      { x: 565, y: 390 },
      { x: 785, y: 175 },
      { x: 795, y: 345 },
    ],
    clouds: [
      { kind: 'rain', x: 420, y: 95, vx: 72, vy: 0, radius: 36 },
      { kind: 'gray', x: 680, y: 150, vx: -58, vy: 45, radius: 34 },
      { kind: 'gray', x: 520, y: 440, vx: 45, vy: -52, radius: 34 },
    ],
  },
];

function orient(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

export function segmentsIntersect(
  p1: TrailPoint,
  p2: TrailPoint,
  q1: TrailPoint,
  q2: TrailPoint,
): boolean {
  const o1 = orient(p1.x, p1.y, p2.x, p2.y, q1.x, q1.y);
  const o2 = orient(p1.x, p1.y, p2.x, p2.y, q2.x, q2.y);
  const o3 = orient(q1.x, q1.y, q2.x, q2.y, p1.x, p1.y);
  const o4 = orient(q1.x, q1.y, q2.x, q2.y, p2.x, p2.y);
  return o1 * o2 < 0 && o3 * o4 < 0;
}

/**
 * Checks if newest trail segment (last two points) intersects an earlier segment,
 * returning the closed loop polygon if intersection is found.
 */
export function extractClosedTrailLoop(trail: readonly TrailPoint[]): TrailPoint[] | null {
  if (trail.length < 7) return null;
  const n = trail.length;
  const headA = trail[n - 2];
  const headB = trail[n - 1];

  // Skip immediate adjacent segments to prevent trivial false positives
  for (let i = n - 6; i >= 0; i--) {
    const segA = trail[i];
    const segB = trail[i + 1];
    if (segmentsIntersect(headA, headB, segA, segB)) {
      return trail.slice(i + 1, n);
    }
    // Also snap shut cleanly if head returns very close to an earlier vertex >= 6 pts back
    if (Math.hypot(headB.x - segA.x, headB.y - segA.y) <= 18) {
      return trail.slice(i, n);
    }
  }
  return null;
}

export function isPointInPolygon(px: number, py: number, poly: readonly TrailPoint[]): boolean {
  if (poly.length < 3) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function getLoopSizeMultiplier(bloomCount: number): number {
  if (bloomCount >= 10) return 4;
  if (bloomCount >= 6) return 2;
  return 1;
}

export function computeDawnLoopScore(
  bloomedCount: number,
  cloudsRepelled: number,
  streakCount: number,
): number {
  const mult = getLoopSizeMultiplier(bloomedCount);
  const flowerPts = bloomedCount * 25 * mult;
  const cloudPts = cloudsRepelled * 150;
  const streakPts = streakCount > 1 ? 50 * (streakCount - 1) : 0;
  return flowerPts + cloudPts + streakPts;
}
