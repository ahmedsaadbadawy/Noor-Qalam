export type AstralBiome = 'nebula' | 'orbit' | 'cosmos';

export type AVHazardKind = 'patrol' | 'orbit' | 'vortex';

export interface AVHazardDef {
  x: number;
  y: number;
  r: number;
  kind: AVHazardKind;
  dx?: number;
  dy?: number;
  orbitR?: number;
  orbitSpeed?: number;
  phase?: number;
}

export interface AVLevelDef {
  id: number;
  titleAr: string;
  titleEn: string;
  biome: AstralBiome;
  width: number;
  height: number;
  spawn: { x: number; y: number };
  exit: { x: number; y: number };
  shards: Array<{ x: number; y: number }>;
  hazards: AVHazardDef[];
  xp: number;
}

export const AV_OW_W = 2400;
export const AV_OW_H = 1400;

export const ASTRAL_BIOMES: Record<
  AstralBiome,
  { nameAr: string; nameEn: string; top: string; mid: string; deep: string; glow: string; accent: string }
> = {
  nebula: {
    nameAr: 'قبة الشفق',
    nameEn: 'Twilight Nebula',
    top: '#17103b',
    mid: '#142b52',
    deep: '#071229',
    glow: 'rgba(94,234,212,0.18)',
    accent: '#2dd4bf',
  },
  orbit: {
    nameAr: 'مدار العنبر',
    nameEn: 'Amber Orbit',
    top: '#2e1636',
    mid: '#241b4b',
    deep: '#0b0d24',
    glow: 'rgba(251,191,36,0.18)',
    accent: '#fbbf24',
  },
  cosmos: {
    nameAr: 'أعماق المجرة',
    nameEn: 'Galactic Deep',
    top: '#091b3b',
    mid: '#0c1638',
    deep: '#030816',
    glow: 'rgba(56,189,248,0.2)',
    accent: '#38bdf8',
  },
};

function makeAstralLevel(
  id: number,
  titleAr: string,
  titleEn: string,
  biome: AstralBiome,
  shards: Array<{ x: number; y: number }>,
  hazards: AVHazardDef[]
): AVLevelDef {
  const width = 1280 + (id % 3) * 160;
  const height = 740;
  return {
    id,
    titleAr,
    titleEn,
    biome,
    width,
    height,
    spawn: { x: 110, y: height / 2 },
    exit: { x: width - 110, y: height / 2 },
    shards,
    hazards,
    xp: 95 + id * 20,
  };
}

export const AV_LEVELS: AVLevelDef[] = [
  makeAstralLevel(1, 'مرسى الشفق', 'Dawn Mooring', 'nebula',
    [{ x: 310, y: 230 }, { x: 520, y: 460 }, { x: 760, y: 240 }, { x: 970, y: 470 }, { x: 1110, y: 310 }],
    [
      { x: 430, y: 340, dx: 0, dy: 85, r: 22, kind: 'patrol' },
      { x: 840, y: 350, orbitR: 75, orbitSpeed: 1.4, r: 20, kind: 'orbit', phase: 0.4 },
    ]
  ),
  makeAstralLevel(2, 'حديقة الشهب', 'Meteor Garden', 'nebula',
    [{ x: 280, y: 195 }, { x: 495, y: 510 }, { x: 730, y: 210 }, { x: 950, y: 490 }, { x: 1160, y: 230 }, { x: 1270, y: 445 }],
    [
      { x: 400, y: 350, dx: 0, dy: 115, r: 22, kind: 'patrol' },
      { x: 640, y: 360, r: 28, kind: 'vortex', phase: 0.2 },
      { x: 1030, y: 350, orbitR: 90, orbitSpeed: 1.6, r: 21, kind: 'orbit', phase: 1.2 },
    ]
  ),
  makeAstralLevel(3, 'أفلاك السديم', 'Nebula Orbits', 'nebula',
    [{ x: 270, y: 520 }, { x: 515, y: 210 }, { x: 780, y: 510 }, { x: 1020, y: 200 }, { x: 1270, y: 495 }, { x: 1430, y: 260 }],
    [
      { x: 390, y: 350, orbitR: 85, orbitSpeed: 1.7, r: 22, kind: 'orbit' },
      { x: 890, y: 360, dx: 0, dy: 135, r: 23, kind: 'patrol' },
      { x: 1180, y: 345, r: 29, kind: 'vortex', phase: 1.1 },
    ]
  ),
  makeAstralLevel(4, 'بوابة المجرة', 'Galaxy Arch', 'nebula',
    [{ x: 260, y: 220 }, { x: 470, y: 490 }, { x: 690, y: 205 }, { x: 890, y: 520 }, { x: 1060, y: 240 }, { x: 1190, y: 450 }],
    [
      { x: 365, y: 360, dx: 0, dy: 125, r: 23, kind: 'patrol' },
      { x: 590, y: 360, orbitR: 95, orbitSpeed: -1.8, r: 22, kind: 'orbit' },
      { x: 960, y: 360, r: 30, kind: 'vortex', phase: 0.7 },
    ]
  ),
  makeAstralLevel(5, 'مدار الكهرمان', 'Amber Ring', 'orbit',
    [{ x: 280, y: 220 }, { x: 500, y: 520 }, { x: 730, y: 255 }, { x: 950, y: 500 }, { x: 1160, y: 220 }, { x: 1300, y: 430 }],
    [
      { x: 400, y: 360, dx: 75, dy: 90, r: 24, kind: 'patrol' },
      { x: 820, y: 360, orbitR: 105, orbitSpeed: 1.9, r: 23, kind: 'orbit' },
      { x: 1060, y: 360, r: 30, kind: 'vortex', phase: 1.6 },
      { x: 1245, y: 340, dx: 55, dy: 90, r: 22, kind: 'patrol' },
    ]
  ),
  makeAstralLevel(6, 'خزانة الفلكي', 'Astronomer Vault', 'orbit',
    [{ x: 290, y: 530 }, { x: 485, y: 185 }, { x: 710, y: 495 }, { x: 925, y: 185 }, { x: 1165, y: 515 }, { x: 1390, y: 220 }, { x: 1485, y: 420 }],
    [
      { x: 390, y: 360, orbitR: 105, orbitSpeed: 1.9, r: 23, kind: 'orbit' },
      { x: 610, y: 340, r: 30, kind: 'vortex', phase: 0.3 },
      { x: 1040, y: 360, dx: 75, dy: 105, r: 24, kind: 'patrol' },
      { x: 1310, y: 360, orbitR: 110, orbitSpeed: -2.0, r: 23, kind: 'orbit' },
    ]
  ),
  makeAstralLevel(7, 'قبة البروج', 'Zodiac Dome', 'orbit',
    [{ x: 260, y: 200 }, { x: 470, y: 485 }, { x: 665, y: 220 }, { x: 845, y: 520 }, { x: 1030, y: 210 }, { x: 1185, y: 480 }],
    [
      { x: 375, y: 345, dx: 85, dy: 80, r: 24, kind: 'patrol' },
      { x: 585, y: 370, r: 31, kind: 'vortex', phase: 2.0 },
      { x: 765, y: 345, orbitR: 100, orbitSpeed: 2.1, r: 23, kind: 'orbit' },
      { x: 1100, y: 350, dx: 60, dy: 120, r: 24, kind: 'patrol' },
    ]
  ),
  makeAstralLevel(8, 'أمواج النيازك', 'Meteor Tides', 'orbit',
    [{ x: 260, y: 520 }, { x: 470, y: 200 }, { x: 710, y: 510 }, { x: 920, y: 200 }, { x: 1120, y: 520 }, { x: 1310, y: 240 }],
    [
      { x: 360, y: 360, orbitR: 100, orbitSpeed: 2.0, r: 23, kind: 'orbit' },
      { x: 600, y: 350, dx: 0, dy: 150, r: 24, kind: 'patrol' },
      { x: 820, y: 360, r: 31, kind: 'vortex', phase: 0.9 },
      { x: 1020, y: 360, orbitR: 115, orbitSpeed: -2.1, r: 24, kind: 'orbit' },
      { x: 1240, y: 380, dx: 55, dy: 90, r: 23, kind: 'patrol' },
    ]
  ),
  makeAstralLevel(9, 'سديم اللازورد', 'Lapis Cosmos', 'cosmos',
    [{ x: 280, y: 200 }, { x: 520, y: 520 }, { x: 760, y: 200 }, { x: 1020, y: 510 }, { x: 1240, y: 210 }, { x: 1440, y: 490 }],
    [
      { x: 400, y: 350, orbitR: 110, orbitSpeed: 2.1, r: 24, kind: 'orbit' },
      { x: 650, y: 360, r: 32, kind: 'vortex', phase: 0.4 },
      { x: 900, y: 350, dx: 95, dy: 85, r: 24, kind: 'patrol' },
      { x: 1140, y: 370, orbitR: 115, orbitSpeed: -2.2, r: 24, kind: 'orbit' },
      { x: 1360, y: 350, dx: 70, dy: 100, r: 24, kind: 'patrol' },
    ]
  ),
  makeAstralLevel(10, 'أعماق الثريا', 'Pleiades Deep', 'cosmos',
    [{ x: 270, y: 530 }, { x: 490, y: 190 }, { x: 690, y: 490 }, { x: 890, y: 190 }, { x: 1090, y: 520 }, { x: 1200, y: 240 }],
    [
      { x: 380, y: 360, dx: 85, dy: 120, r: 24, kind: 'patrol' },
      { x: 590, y: 350, orbitR: 105, orbitSpeed: 2.2, r: 24, kind: 'orbit' },
      { x: 790, y: 350, r: 32, kind: 'vortex', phase: 1.5 },
      { x: 990, y: 350, dx: 80, dy: 85, r: 24, kind: 'patrol' },
      { x: 1160, y: 380, orbitR: 95, orbitSpeed: -2.1, r: 23, kind: 'orbit' },
    ]
  ),
  makeAstralLevel(11, 'معبد القمر الفضي', 'Silver Moon Spire', 'cosmos',
    [{ x: 280, y: 190 }, { x: 510, y: 530 }, { x: 750, y: 210 }, { x: 980, y: 520 }, { x: 1180, y: 220 }, { x: 1350, y: 470 }],
    [
      { x: 390, y: 360, orbitR: 115, orbitSpeed: 2.2, r: 24, kind: 'orbit' },
      { x: 630, y: 360, r: 33, kind: 'vortex', phase: 0.2 },
      { x: 870, y: 360, dx: 0, dy: 160, r: 25, kind: 'patrol' },
      { x: 1090, y: 360, orbitR: 105, orbitSpeed: -2.3, r: 24, kind: 'orbit' },
      { x: 1280, y: 360, dx: 60, dy: 120, r: 24, kind: 'patrol' },
    ]
  ),
  makeAstralLevel(12, 'عرش المجرة', 'Galaxy Sanctuary', 'cosmos',
    [{ x: 280, y: 530 }, { x: 490, y: 190 }, { x: 720, y: 520 }, { x: 950, y: 190 }, { x: 1180, y: 510 }, { x: 1390, y: 200 }, { x: 1500, y: 430 }],
    [
      { x: 390, y: 360, orbitR: 120, orbitSpeed: 2.3, r: 25, kind: 'orbit' },
      { x: 610, y: 360, r: 34, kind: 'vortex', phase: 0.8 },
      { x: 840, y: 360, dx: 0, dy: 165, r: 25, kind: 'patrol' },
      { x: 1070, y: 360, orbitR: 115, orbitSpeed: -2.3, r: 25, kind: 'orbit' },
      { x: 1290, y: 360, r: 32, kind: 'vortex', phase: 2.4 },
      { x: 1450, y: 360, dx: 0, dy: 125, r: 24, kind: 'patrol' },
    ]
  ),
];

export const AV_OW_OBSERVATORIES: Array<{ x: number; y: number; biome: AstralBiome }> = [
  { x: 420, y: 340, biome: 'nebula' },
  { x: 940, y: 1020, biome: 'nebula' },
  { x: 1340, y: 340, biome: 'orbit' },
  { x: 1840, y: 940, biome: 'orbit' },
  { x: 2120, y: 360, biome: 'cosmos' },
  { x: 620, y: 1120, biome: 'cosmos' },
];

export const AV_OW_SHARDS = Array.from({ length: 20 }, (_, i) => ({
  x: 190 + ((i * 290) % (AV_OW_W - 260)),
  y: 160 + ((i * 310) % (AV_OW_H - 280)),
}));

export const AV_OW_HAZARDS: AVHazardDef[] = [
  { x: 600, y: 500, dx: 80, dy: 60, r: 25, kind: 'patrol' },
  { x: 1100, y: 720, orbitR: 105, orbitSpeed: 1.8, r: 24, kind: 'orbit' },
  { x: 1550, y: 460, r: 33, kind: 'vortex', phase: 0.4 },
  { x: 1750, y: 1040, dx: 70, dy: 70, r: 25, kind: 'patrol' },
  { x: 820, y: 1100, orbitR: 95, orbitSpeed: -1.9, r: 24, kind: 'orbit' },
  { x: 2080, y: 650, dx: 0, dy: 120, r: 25, kind: 'patrol' },
  { x: 420, y: 820, r: 32, kind: 'vortex', phase: 1.8 },
  { x: 1450, y: 920, dx: 90, dy: 45, r: 25, kind: 'patrol' },
];

export function getVortexPhase(
  time: number,
  phaseOffset = 0
): { mode: 'idle' | 'telegraph' | 'pull'; strength: number } {
  const cycle = 4.2;
  const t = (((time + phaseOffset) % cycle) + cycle) % cycle;
  if (t < 2.1) return { mode: 'idle', strength: 0 };
  if (t < 3.1) return { mode: 'telegraph', strength: (t - 2.1) / 1.0 };
  if (t < 4.0) return { mode: 'pull', strength: 1.0 };
  return { mode: 'idle', strength: 0 };
}

export function computeHazardTarget(
  def: AVHazardDef,
  time: number,
  idx: number
): { x: number; y: number } {
  if (def.kind === 'vortex') {
    return { x: def.x, y: def.y };
  }
  if (def.kind === 'orbit') {
    const rad = def.orbitR ?? 80;
    const spd = def.orbitSpeed ?? 1.6;
    const ph = def.phase ?? idx * 0.7;
    return {
      x: def.x + Math.cos(time * spd + ph) * rad,
      y: def.y + Math.sin(time * spd + ph) * rad,
    };
  }
  const dx = def.dx ?? 0;
  const dy = def.dy ?? 0;
  return {
    x: def.x + Math.sin(time * 1.45 + idx) * dx,
    y: def.y + Math.cos(time * 1.35 + idx) * dy,
  };
}

export function applyMagnetPulse(
  shipX: number,
  shipY: number,
  hazards: Array<{ x: number; y: number; vx: number; vy: number; kind: AVHazardKind }>,
  shards: Array<{ x: number; y: number }>,
  taken: boolean[]
): { repelledCount: number; pulledShardIndices: number[] } {
  let repelledCount = 0;
  for (const h of hazards) {
    if (h.kind === 'vortex') continue;
    const dx = h.x - shipX;
    const dy = h.y - shipY;
    const dist = Math.hypot(dx, dy);
    if (dist < 230 && dist > 1) {
      h.vx += (dx / dist) * 380;
      h.vy += (dy / dist) * 380;
      repelledCount++;
    }
  }

  const pulledShardIndices: number[] = [];
  for (let i = 0; i < shards.length; i++) {
    if (taken[i]) continue;
    const s = shards[i];
    const dx = shipX - s.x;
    const dy = shipY - s.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 280) {
      s.x += dx * 0.65;
      s.y += dy * 0.65;
      pulledShardIndices.push(i);
    }
  }

  return { repelledCount, pulledShardIndices };
}
