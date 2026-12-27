export type SkimmerHazardKind = 'boulder' | 'spike' | 'whirl' | 'crest';

export interface SkimmerHazard {
  x: number;
  y: number;
  r: number;
  range: number;
  speed: number;
  kind?: SkimmerHazardKind;
  yAmp?: number;
}

export function getSkimmerHazardPosition(
  h: SkimmerHazard,
  time: number
): { x: number; y: number; dashBreakable: boolean; kind: SkimmerHazardKind } {
  const kind: SkimmerHazardKind = h.kind ?? 'boulder';
  if (kind === 'spike' || kind === 'crest') {
    return { x: h.x, y: h.y, dashBreakable: false, kind };
  }
  const hx = h.x + Math.sin(time * h.speed) * h.range;
  const hy = kind === 'whirl' ? h.y + Math.cos(time * (h.speed * 0.85)) * (h.yAmp ?? 24) : h.y;
  return { x: hx, y: hy, dashBreakable: true, kind };
}
