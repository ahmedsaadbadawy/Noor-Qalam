export type KhilafaBranchId =
  | 'rashidun'
  | 'golden_age'
  | 'companions'
  | 'milestones'
  | 'material_proofs'
  | 'encyclopedia';

export interface PanelAnnotation {
  key: string; // `${chapterId}:${panelIndex}`
  chapterId: string;
  panelIndex: number;
  note: string;
  updatedAt: string;
}

export type SwipeDirection = 'next' | 'prev' | null;

export function makeAnnotationKey(chapterId: string, panelIndex: number): string {
  return `${chapterId}:${panelIndex}`;
}

/**
 * Determines horizontal swipe intent between comic pages.
 * Respects RTL vs LTR reading direction cleanly.
 */
export function resolveSwipeDirection(
  deltaX: number,
  deltaY: number,
  isRtl: boolean,
  threshold = 45
): SwipeDirection {
  if (Math.abs(deltaX) < threshold) return null;
  if (Math.abs(deltaY) > Math.abs(deltaX) * 0.9) return null;

  const swipedLeft = deltaX < 0;
  if (isRtl) {
    // In Arabic RTL reading flow, dragging right advances to next page, dragging left goes back.
    return swipedLeft ? 'prev' : 'next';
  }
  return swipedLeft ? 'next' : 'prev';
}

export function clampIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, index));
}

export function upsertAnnotation(
  list: Record<string, PanelAnnotation>,
  chapterId: string,
  panelIndex: number,
  note: string,
  nowIso = new Date().toISOString()
): Record<string, PanelAnnotation> {
  const trimmed = note.trim();
  const key = makeAnnotationKey(chapterId, panelIndex);
  if (!trimmed) {
    if (!(key in list)) return list;
    const copy = { ...list };
    delete copy[key];
    return copy;
  }
  return {
    ...list,
    [key]: {
      key,
      chapterId,
      panelIndex,
      note: trimmed,
      updatedAt: nowIso,
    },
  };
}

export function removeAnnotation(
  list: Record<string, PanelAnnotation>,
  chapterId: string,
  panelIndex: number
): Record<string, PanelAnnotation> {
  const key = makeAnnotationKey(chapterId, panelIndex);
  if (!(key in list)) return list;
  const copy = { ...list };
  delete copy[key];
  return copy;
}

export function countAnnotationsForChapter(
  list: Record<string, PanelAnnotation>,
  chapterId: string
): number {
  return Object.values(list).filter(
    (entry) => entry.chapterId === chapterId && entry.note.trim().length > 0
  ).length;
}
