export type CargoKind = 'light' | 'heavy' | 'satellite';

export interface CargoNode {
  id: number;
  kind: CargoKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  signalTimer: number | null;
  maxSignal: number | null;
  delivered: boolean;
  flungTimer: number;
}

export interface AsteroidNode {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  smashable: boolean;
  broken: boolean;
  rot: number;
  rotSpeed: number;
}

export interface OrbitalStageDef {
  id: number;
  titleAr: string;
  titleEn: string;
  subAr: string;
  subEn: string;
  shipSpawn: { x: number; y: number };
  station: { x: number; y: number; radius: number };
  bonusGate?: { x: number; y: number; radius: number };
  cargos: Array<{ kind: CargoKind; x: number; y: number; signalSec?: number }>;
  asteroids: Array<{ x: number; y: number; radius: number; vx?: number; vy?: number; smashable?: boolean }>;
}

export const TETHER_REST_LENGTH = 92;
export const TETHER_MAX_LENGTH = 152;
export const TETHER_BREAK_TENSION = 1.0;

export const ORBITAL_STAGES: OrbitalStageDef[] = [
  {
    id: 1,
    titleAr: 'المدار الهادئ',
    titleEn: 'Calm Lunar Orbit',
    subAr: 'صوّب بالخطاف، اسحب الصندوق، وأوصله إلى بوابة المحطة',
    subEn: 'Grapple the drifting crate and tow it safely to the orbital station',
    shipSpawn: { x: 180, y: 270 },
    station: { x: 790, y: 270, radius: 52 },
    cargos: [{ kind: 'light', x: 430, y: 270 }],
    asteroids: [],
  },
  {
    id: 2,
    titleAr: 'حقل الحصى المداري',
    titleEn: 'Orbital Pebble Field',
    subAr: 'تجنّب الكويكبات أو اربط الصندوقين معاً في سلسلة مضاعفة!',
    subEn: 'Weave past 3 asteroids or chain both crates together for combo points!',
    shipSpawn: { x: 150, y: 270 },
    station: { x: 820, y: 270, radius: 50 },
    cargos: [
      { kind: 'light', x: 350, y: 170 },
      { kind: 'light', x: 520, y: 375 },
    ],
    asteroids: [
      { x: 410, y: 270, radius: 34, smashable: true },
      { x: 615, y: 185, radius: 36, smashable: true },
      { x: 645, y: 360, radius: 32, smashable: false },
    ],
  },
  {
    id: 3,
    titleAr: 'القمر المكهرب والرمي البعيد',
    titleEn: 'Satellite Rescue & Slingshot',
    subAr: 'أنقذ القمر قبل انقطاع إشارته! اقذفه عبر البوابة البعيدة لمضاعف ×2',
    subEn: 'Rescue the timed satellite! Fling cargo into the far bonus gate for ×2',
    shipSpawn: { x: 140, y: 420 },
    station: { x: 790, y: 150, radius: 46 },
    bonusGate: { x: 830, y: 400, radius: 48 },
    cargos: [
      { kind: 'satellite', x: 340, y: 220, signalSec: 42 },
      { kind: 'heavy', x: 510, y: 360 },
    ],
    asteroids: [
      { x: 455, y: 165, radius: 30, vx: 0, vy: 58, smashable: true },
      { x: 600, y: 275, radius: 34, smashable: true },
      { x: 265, y: 330, radius: 26, smashable: false },
    ],
  },
  {
    id: 4,
    titleAr: 'قافلة الوقود الثقيل',
    titleEn: 'Heavy Fuel Train',
    subAr: 'الحمولات الثقيلة تبطئ المركبة — استغل عزم الدوران لرميها!',
    subEn: 'Heavy fuel tanks weigh down your craft — swing momentum into throws!',
    shipSpawn: { x: 150, y: 160 },
    station: { x: 825, y: 380, radius: 46 },
    bonusGate: { x: 820, y: 135, radius: 44 },
    cargos: [
      { kind: 'heavy', x: 330, y: 330 },
      { kind: 'light', x: 520, y: 180 },
      { kind: 'satellite', x: 630, y: 340, signalSec: 48 },
    ],
    asteroids: [
      { x: 420, y: 245, radius: 32, vx: 42, vy: 0, smashable: true },
      { x: 605, y: 255, radius: 28, vx: 0, vy: -64, smashable: true },
      { x: 270, y: 430, radius: 36, smashable: false },
    ],
  },
  {
    id: 5,
    titleAr: 'عاصفة الإنقاذ الكبرى',
    titleEn: 'Grand Orbital Salvage',
    subAr: 'اربط السلسلة الكاملة واقذف الكويكبات الصغيرة بالصناديق!',
    subEn: 'Link multi-pod chains and weaponize heavy debris to clear small rocks!',
    shipSpawn: { x: 150, y: 270 },
    station: { x: 830, y: 270, radius: 46 },
    bonusGate: { x: 750, y: 105, radius: 44 },
    cargos: [
      { kind: 'light', x: 310, y: 150 },
      { kind: 'heavy', x: 430, y: 375 },
      { kind: 'satellite', x: 575, y: 175, signalSec: 45 },
      { kind: 'light', x: 620, y: 390 },
    ],
    asteroids: [
      { x: 385, y: 265, radius: 30, vx: 0, vy: 70, smashable: true },
      { x: 540, y: 280, radius: 34, vx: -52, vy: 0, smashable: false },
      { x: 705, y: 225, radius: 28, vx: 0, vy: -60, smashable: true },
      { x: 705, y: 350, radius: 28, smashable: true },
    ],
  },
];

export function createCargoNode(
  id: number,
  kind: CargoKind,
  x: number,
  y: number,
  signalSec?: number,
): CargoNode {
  const mass = kind === 'heavy' ? 2.4 : kind === 'satellite' ? 1.7 : 1.0;
  const radius = kind === 'heavy' ? 21 : kind === 'satellite' ? 18 : 16;
  const sig = kind === 'satellite' ? (signalSec ?? 44) : null;
  return {
    id,
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    radius,
    mass,
    signalTimer: sig,
    maxSignal: sig,
    delivered: false,
    flungTimer: 0,
  };
}

export function computeRopeTension(distance: number): number {
  if (distance <= TETHER_REST_LENGTH) return 0;
  return Math.max(0, (distance - TETHER_REST_LENGTH) / (TETHER_MAX_LENGTH - TETHER_REST_LENGTH));
}

export function computeTowedThrustMultiplier(towedCargos: readonly CargoNode[]): number {
  const totalMass = towedCargos.reduce((acc, c) => acc + c.mass, 0);
  // Heavy cargo meaningfully slows craft thrust without freezing movement
  return Math.max(0.45, 1 / (1 + totalMass * 0.14));
}

export function stepPendulumTetherLink(
  anchor: { x: number; y: number; vx: number; vy: number },
  cargo: CargoNode,
  dt: number,
  worldW = 960,
  worldH = 540,
): { snapped: boolean; tension: number } {
  // Integrate velocity damping in zero-gravity drag
  const damp = Math.pow(0.985, dt * 60);
  cargo.vx *= damp;
  cargo.vy *= damp;

  const dx = cargo.x - anchor.x;
  const dy = cargo.y - anchor.y;
  const dist = Math.hypot(dx, dy) || 0.001;
  const tension = computeRopeTension(dist);

  if (tension >= TETHER_BREAK_TENSION) {
    return { snapped: true, tension };
  }

  // Elastic spring + angular pendulum constraint when taut
  if (dist > TETHER_REST_LENGTH) {
    const nx = dx / dist;
    const ny = dy / dist;
    const stretch = dist - TETHER_REST_LENGTH;
    const pullAccel = (stretch * 14.5) / cargo.mass;
    cargo.vx -= nx * pullAccel * dt * 60 * 0.14;
    cargo.vy -= ny * pullAccel * dt * 60 * 0.14;
  }

  cargo.x = Math.max(cargo.radius + 8, Math.min(worldW - cargo.radius - 8, cargo.x + cargo.vx * dt));
  cargo.y = Math.max(cargo.radius + 8, Math.min(worldH - cargo.radius - 8, cargo.y + cargo.vy * dt));

  return { snapped: false, tension };
}

export function computeSlingshotImpulse(
  ship: { x: number; y: number; vx: number; vy: number },
  cargo: CargoNode,
  aimAngleRad: number,
  launchSpeed = 430,
): { vx: number; vy: number } {
  const tangX = Math.cos(aimAngleRad);
  const tangY = Math.sin(aimAngleRad);
  const speedScale = cargo.kind === 'heavy' ? 0.85 : cargo.kind === 'light' ? 1.15 : 1.0;
  return {
    vx: ship.vx * 0.65 + tangX * launchSpeed * speedScale,
    vy: ship.vy * 0.65 + tangY * launchSpeed * speedScale,
  };
}

export function scoreCargoDelivery(
  kind: CargoKind,
  chainCount: number,
  wasFlungLongShot: boolean,
  usedBonusGate: boolean,
): number {
  const base = kind === 'satellite' ? 250 : kind === 'heavy' ? 140 : 100;
  const chainMult = 1 + Math.max(0, chainCount - 1) * 0.5;
  const throwMult = usedBonusGate ? 2.0 : wasFlungLongShot ? 1.5 : 1.0;
  return Math.round(base * chainMult * throwMult);
}
