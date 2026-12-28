/**
 * Shared geometric ornamentation, chapter palettes, Open World minimap,
 * and localStorage campaign progress helpers for Orbital Tether Hunter,
 * Dawn Bee: Orchard Loop, and Sunshield Mirror.
 */

export interface GameCampaignProgress {
  highestStage: number; // 1..20 (1-indexed)
  stars: Record<number, number>; // stageId -> 1..3
  bestScore: number;
  openWorldUnlocked: boolean;
  openWorldLandmarks: number[];
  openWorldBest: number;
}

export function createDefaultProgress(): GameCampaignProgress {
  return {
    highestStage: 1,
    stars: {},
    bestScore: 0,
    openWorldUnlocked: false,
    openWorldLandmarks: [],
    openWorldBest: 0,
  };
}

export function loadCampaignProgress(key: string, maxStages = 20): GameCampaignProgress {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<GameCampaignProgress>;
    const highest =
      typeof parsed.highestStage === 'number' && Number.isFinite(parsed.highestStage)
        ? Math.max(1, Math.min(maxStages, Math.floor(parsed.highestStage)))
        : 1;
    return {
      highestStage: highest,
      stars: parsed.stars && typeof parsed.stars === 'object' ? parsed.stars : {},
      bestScore: typeof parsed.bestScore === 'number' ? Math.max(0, Math.round(parsed.bestScore)) : 0,
      openWorldUnlocked: Boolean(parsed.openWorldUnlocked),
      openWorldLandmarks: Array.isArray(parsed.openWorldLandmarks)
        ? parsed.openWorldLandmarks.filter((n): n is number => typeof n === 'number')
        : [],
      openWorldBest:
        typeof parsed.openWorldBest === 'number' ? Math.max(0, Math.round(parsed.openWorldBest)) : 0,
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveCampaignProgress(key: string, progress: GameCampaignProgress): void {
  try {
    localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export interface ChapterVisualTheme {
  chapter: number;
  nameAr: string;
  nameEn: string;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  nebulaColor: string;
  latticeStroke: string;
  accent: string;
  accentSoft: string;
  brass: string;
  danger: string;
}

export function drawRadialGlow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  innerColor: string,
  outerColor = 'rgba(0,0,0,0)',
): void {
  if (radius <= 0) return;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws an Islamic geometric Khatam star (Rub el Hizb / 8, 10, 12, or 16-pointed).
 */
export function drawKhatamStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  points = 8,
  innerRatio = 0.48,
  rotation = 0,
  fillStyle?: string,
  strokeStyle?: string,
  lineWidth = 1.5,
): void {
  const totalVerts = points * 2;
  ctx.beginPath();
  for (let i = 0; i < totalVerts; i++) {
    const ang = rotation + (i * Math.PI) / points;
    const r = i % 2 === 0 ? outerR : outerR * innerRatio;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/**
 * Subtle repeating geometric star-and-octagon architectural background lattice.
 * Keeps stroke low-opacity so active gameplay entities always pop cleanly.
 */
export function drawGeometricLattice(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  width: number,
  height: number,
  cellSize: number,
  strokeStyle: string,
  lineWidth = 1,
  driftPhase = 0,
): void {
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;

  const startCol = Math.floor(originX / cellSize) - 1;
  const endCol = Math.ceil((originX + width) / cellSize) + 1;
  const startRow = Math.floor(originY / cellSize) - 1;
  const endRow = Math.ceil((originY + height) / cellSize) + 1;
  const r = cellSize * 0.36;

  ctx.beginPath();
  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      const cx = col * cellSize + (row % 2 === 0 ? 0 : cellSize * 0.5);
      const cy = row * cellSize;
      const rot = Math.PI / 8 + driftPhase * 0.04;
      for (let i = 0; i < 8; i++) {
        const a0 = rot + (i * Math.PI) / 4;
        const a1 = a0 + Math.PI / 4;
        const innerA = a0 + Math.PI / 8;
        ctx.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
        ctx.lineTo(cx + Math.cos(innerA) * r * 0.68, cy + Math.sin(innerA) * r * 0.68);
        ctx.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
      }
    }
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws an etched brass astrolabe framing ring with tick marks and cardinal diamonds.
 */
export function drawAstrolabeRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rotation: number,
  outerColor: string,
  accentColor: string,
  tickCount = 24,
  lineWidth = 2,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  // Outer brass ring
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Inner subtle concentric arc
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = Math.max(1, lineWidth * 0.65);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Vernier ticks
  ctx.beginPath();
  for (let i = 0; i < tickCount; i++) {
    const a = (i * Math.PI * 2) / tickCount;
    const isMajor = i % (tickCount / 4) === 0;
    const inner = radius * (isMajor ? 0.82 : 0.91);
    const outer = radius * (isMajor ? 1.07 : 1.0);
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
  }
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = Math.max(1, lineWidth * 0.7);
  ctx.stroke();

  // Four cardinal diamond studs
  ctx.fillStyle = accentColor;
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const dx = Math.cos(a) * radius;
    const dy = Math.sin(a) * radius;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.lineTo(0, 3.2);
    ctx.lineTo(-5, 0);
    ctx.lineTo(0, -3.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export interface MinimapMarker {
  x: number;
  y: number;
  color: string;
  active?: boolean;
  size?: number;
}

/**
 * Renders a crisp brass-rimmed corner minimap for Open World exploration.
 */
export function drawWorldMinimap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  worldW: number,
  worldH: number,
  playerX: number,
  playerY: number,
  landmarks: readonly MinimapMarker[],
  entities: readonly MinimapMarker[],
  borderColor: string,
  bgColor = 'rgba(5, 14, 24, 0.78)',
): void {
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  // Subtle quadrant gridlines
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 4);
  ctx.lineTo(x + w / 2, y + h - 4);
  ctx.moveTo(x + 4, y + h / 2);
  ctx.lineTo(x + w - 4, y + h / 2);
  ctx.stroke();

  const sx = (wx: number) => x + Math.max(4, Math.min(w - 4, (wx / worldW) * w));
  const sy = (wy: number) => y + Math.max(4, Math.min(h - 4, (wy / worldH) * h));

  // Small entities (cargos / flowers / lanterns)
  for (const e of entities) {
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(sx(e.x), sy(e.y), e.size ?? 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Regional landmarks / beacons
  for (const lm of landmarks) {
    const mx = sx(lm.x);
    const my = sy(lm.y);
    drawKhatamStar(
      ctx,
      mx,
      my,
      lm.size ?? (lm.active ? 5 : 4),
      4,
      0.5,
      Math.PI / 4,
      lm.color,
      '#ffffff',
      0.6,
    );
  }

  // Player dot
  const px = sx(playerX);
  const py = sy(playerY);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(px, py, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws an ornamental boss HP bar directly inside the top center of the canvas.
 */
export function drawCanvasBossBar(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  topY: number,
  width: number,
  label: string,
  hp: number,
  maxHp: number,
  accentColor: string,
  brassColor = '#f59e0b',
): void {
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  const h = 11;
  const x = centerX - width / 2;

  ctx.save();
  // Backing strip
  ctx.fillStyle = 'rgba(4, 10, 18, 0.78)';
  ctx.strokeStyle = brassColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x - 4, topY - 4, width + 8, h + 8, 8);
  ctx.fill();
  ctx.stroke();

  // Fill
  if (ratio > 0) {
    const grad = ctx.createLinearGradient(x, topY, x + width, topY);
    grad.addColorStop(0, accentColor);
    grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, topY, Math.max(6, width * ratio), h, 5);
    ctx.fill();
  }

  // Ornate flanking stars
  drawKhatamStar(ctx, x - 12, topY + h / 2, 7, 8, 0.5, 0, brassColor);
  drawKhatamStar(ctx, x + width + 12, topY + h / 2, 7, 8, 0.5, 0, brassColor);

  // Label above bar
  ctx.font = 'bold 12px Cairo, sans-serif';
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(label, centerX, topY - 7);
  ctx.restore();
}
