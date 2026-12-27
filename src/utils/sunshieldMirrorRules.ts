export interface SunShaft {
  id: number;
  x: number;
  baseX: number;
  driftAmp: number;
  driftSpeed: number;
  width: number;
  angleRad: number; // Direction of incoming sunray downward (PI/2 = straight down)
  occluded: boolean;
}

export interface ValleyLantern {
  id: number;
  x: number;
  y: number;
  radius: number;
  kind: 'standard' | 'relay';
  lit: boolean;
  charge: number; // 0..1
  relayTargets?: number[]; // IDs of smaller lanterns this relay illuminates automatically when lit
}

export interface FogOrb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  melted: boolean;
}

export interface OccludingCloud {
  id: number;
  x: number;
  y: number;
  vx: number;
  width: number;
}

export interface SunshieldStageDef {
  id: number;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  timeLimit: number;
  spawn: { x: number; y: number };
  shafts: Array<{ x: number; driftAmp?: number; driftSpeed?: number; width: number; angleDeg?: number }>;
  lanterns: Array<{ id: number; x: number; y: number; kind?: 'standard' | 'relay'; relayTargets?: number[] }>;
  fogOrbs: Array<{ x: number; y: number; vx?: number; vy?: number; radius?: number; maxHp?: number }>;
  clouds: Array<{ x: number; y: number; vx: number; width: number }>;
}

export const SUNSHIELD_STAGES: SunshieldStageDef[] = [
  {
    id: 1,
    titleAr: 'شعاع الفجر',
    titleEn: 'Morning Ray',
    subAr: 'قف في حزمة الشمس ووجّه درعك النحاسي لإضاءة الفانوس!',
    subEn: 'Intercept the morning sun shaft and angle your copper shield at the lantern!',
    timeLimit: 45,
    spawn: { x: 240, y: 290 },
    shafts: [{ x: 380, width: 110, angleDeg: 85 }],
    lanterns: [{ id: 1, x: 740, y: 290, kind: 'standard' }],
    fogOrbs: [],
    clouds: [],
  },
  {
    id: 2,
    titleAr: 'بوابة الضباب',
    titleEn: 'Fog Gate',
    subAr: 'أذب كرة الضباب المتحركة بالشعاع وأضئ الفانوسين!',
    subEn: 'Melt the drifting fog orb with your beam and ignite both lanterns!',
    timeLimit: 55,
    spawn: { x: 180, y: 280 },
    shafts: [{ x: 320, width: 105, angleDeg: 90 }],
    lanterns: [
      { id: 1, x: 720, y: 180, kind: 'standard' },
      { id: 2, x: 740, y: 380, kind: 'standard' },
    ],
    fogOrbs: [{ x: 540, y: 270, vx: 0, vy: 65, radius: 30, maxHp: 1.2 }],
    clouds: [],
  },
  {
    id: 3,
    titleAr: 'سلسلة المرايا',
    titleEn: 'Mirror Chain',
    subAr: 'أضئ الفانوس الكبير ليرتدّ الضوء تلقائياً نحو الفانوسين الصغيرين!',
    subEn: 'Ignite the large Relay Lantern to automatically bounce light to two more!',
    timeLimit: 60,
    spawn: { x: 220, y: 310 },
    shafts: [{ x: 310, driftAmp: 65, driftSpeed: 0.7, width: 98, angleDeg: 86 }],
    lanterns: [
      { id: 1, x: 570, y: 210, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 800, y: 140, kind: 'standard' },
      { id: 3, x: 790, y: 365, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 690, y: 280, vx: 0, vy: -50, radius: 28, maxHp: 1.4 },
    ],
    clouds: [{ x: 180, y: 78, vx: 42, width: 120 }],
  },
  {
    id: 4,
    titleAr: 'ممر الغيوم المتحركة',
    titleEn: 'Cloudfront Ridge',
    subAr: 'الغيوم تغلق فتحات الشمس — انتقل بين الحزم واستخدم الليزر المركّز!',
    subEn: 'Clouds seal shafts — dart between rays and hold Focus Beam on heavy fog!',
    timeLimit: 65,
    spawn: { x: 160, y: 290 },
    shafts: [
      { x: 270, width: 95, angleDeg: 84 },
      { x: 520, width: 95, angleDeg: 95 },
    ],
    lanterns: [
      { id: 1, x: 420, y: 410, kind: 'relay', relayTargets: [2] },
      { id: 2, x: 795, y: 410, kind: 'standard' },
      { id: 3, x: 795, y: 170, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 645, y: 225, vx: 38, vy: 45, radius: 34, maxHp: 2.2 },
      { x: 620, y: 390, vx: 0, vy: -55, radius: 26, maxHp: 1.2 },
    ],
    clouds: [
      { x: 260, y: 72, vx: 78, width: 135 },
      { x: 640, y: 102, vx: -62, width: 125 },
    ],
  },
  {
    id: 5,
    titleAr: 'وادي الانقلاب الشمسي',
    titleEn: 'Solstice Sanctuary',
    subAr: 'سلسلة انعكاس ثلاثية ×3! أذب الضباب الكثيف بالتركيز الذهبي.',
    subEn: 'Triple bounce chain ×3! Condense golden Focus Lasers to melt dense fog!',
    timeLimit: 70,
    spawn: { x: 150, y: 260 },
    shafts: [
      { x: 245, driftAmp: 40, driftSpeed: 0.85, width: 90, angleDeg: 82 },
      { x: 500, driftAmp: 50, driftSpeed: -0.75, width: 92, angleDeg: 94 },
    ],
    lanterns: [
      { id: 1, x: 380, y: 155, kind: 'relay', relayTargets: [2, 3] },
      { id: 2, x: 640, y: 150, kind: 'relay', relayTargets: [4] },
      { id: 3, x: 660, y: 395, kind: 'standard' },
      { id: 4, x: 830, y: 260, kind: 'standard' },
    ],
    fogOrbs: [
      { x: 525, y: 270, vx: 0, vy: 62, radius: 36, maxHp: 2.4 },
      { x: 750, y: 205, vx: 25, vy: -45, radius: 32, maxHp: 2.0 },
    ],
    clouds: [
      { x: 180, y: 68, vx: 88, width: 145 },
      { x: 580, y: 98, vx: -72, width: 135 },
    ],
  },
];

/**
 * Computes exact specular reflection direction vector when incoming beam (inX, inY)
 * strikes shield with outward normal facing shieldNormalAngleRad.
 */
export function computeReflectedRayDirection(
  inDirX: number,
  inDirY: number,
  shieldNormalAngleRad: number,
): { dx: number; dy: number } {
  const inLen = Math.hypot(inDirX, inDirY) || 1;
  const ix = inDirX / inLen;
  const iy = inDirY / inLen;
  const nx = Math.cos(shieldNormalAngleRad);
  const ny = Math.sin(shieldNormalAngleRad);
  // Make sure normal faces against incoming ray
  const dot = ix * nx + iy * ny;
  const adjNx = dot > 0 ? -nx : nx;
  const adjNy = dot > 0 ? -ny : ny;
  const adjDot = ix * adjNx + iy * adjNy;
  const rx = ix - 2 * adjDot * adjNx;
  const ry = iy - 2 * adjDot * adjNy;
  const rLen = Math.hypot(rx, ry) || 1;
  return { dx: rx / rLen, dy: ry / rLen };
}

/**
 * Returns closest point-to-segment distance and whether circle hits ray segment (ax,ay)->(bx,by).
 */
export function segmentHitsCircle(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  radius: number,
): { hit: boolean; t: number; dist: number } {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) {
    const dist = Math.hypot(cx - ax, cy - ay);
    return { hit: dist <= radius, t: 0, dist };
  }
  const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / lenSq));
  const px = ax + t * dx;
  const py = ay + t * dy;
  const dist = Math.hypot(cx - px, cy - py);
  return { hit: dist <= radius, t, dist };
}

export function isPlayerInsideSunShaft(playerX: number, playerY: number, shaft: SunShaft): boolean {
  if (shaft.occluded) return false;
  // Shaft origin is at y = 0, centered at shaft.x, tilting along shaft.angleRad
  const dy = Math.max(0, playerY);
  const centerXAtY = shaft.x + Math.cos(shaft.angleRad) * (dy / Math.max(0.2, Math.sin(shaft.angleRad)));
  return Math.abs(playerX - centerXAtY) <= shaft.width * 0.55;
}

export function scoreLanternIgnite(chainDepth: number): number {
  const mult = chainDepth >= 2 ? 3 : chainDepth === 1 ? 2 : 1;
  return 150 * mult;
}

export function scoreFogMelt(isFocusLaser: boolean): number {
  return isFocusLaser ? 200 : 100;
}
