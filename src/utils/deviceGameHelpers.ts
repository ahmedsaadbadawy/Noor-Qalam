import { useEffect, useState } from 'react';

export function detectTouchCapability(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const anyCoarse = window.matchMedia?.('(any-pointer: coarse)').matches ?? false;
  const noHover = window.matchMedia?.('(hover: none)').matches ?? false;
  const touchPts = (navigator.maxTouchPoints ?? 0) > 0;
  return coarse || noHover || (anyCoarse && touchPts) || (touchPts && window.innerWidth <= 1400) || window.innerWidth <= 1024;
}

export function useTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(detectTouchCapability);

  useEffect(() => {
    const refresh = () => {
      setIsTouch((prev) => prev || detectTouchCapability());
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') {
        setIsTouch(true);
      }
    };
    const onResize = () => {
      setIsTouch(detectTouchCapability());
    };
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    refresh();
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return isTouch;
}

function readMediaMatch(query: string): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(query).matches;
}

/** True on phones rotated to landscape (landscape and height <= 540px). */
export function usePhoneLandscape(): boolean {
  const query = '(orientation: landscape) and (max-height: 540px)';
  const [matches, setMatches] = useState<boolean>(() => readMediaMatch(query));

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return matches;
}

/** True on landscape phones and short landscape tablets (height <= 640px). */
export function useCompactLandscape(): boolean {
  const query = '(orientation: landscape) and (max-height: 640px)';
  const [matches, setMatches] = useState<boolean>(() => readMediaMatch(query));

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return matches;
}

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function getNativeFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

/**
 * Universal fullscreen hook for action games (desktop, tablet, mobile, portrait & landscape).
 * Uses native Fullscreen API when supported and permitted, falling back cleanly to a
 * fixed 100vw x 100dvh viewport-locked mode on iOS Safari / restricted iframes.
 */
export function useGameFullscreen<T extends HTMLElement = HTMLDivElement>() {
  const fsRef = { current: null as T | null };
  // Use a stable ref object via state initializer so callers can attach ref={fsRef}
  const [refObj] = useState<{ current: T | null }>(() => fsRef);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCssFullscreen, setIsCssFullscreen] = useState(false);

  const exitFullscreen = () => {
    setIsCssFullscreen(false);
    setIsFullscreen(false);
    const nativeEl = getNativeFullscreenElement();
    if (nativeEl) {
      const doc = document as FullscreenDocument;
      try {
        const res = doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.();
        if (res && typeof (res as Promise<void>).catch === 'function') {
          (res as Promise<void>).catch(() => {});
        }
      } catch {
        // Ignore exit errors
      }
    }
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  };

  const toggleFullscreen = () => {
    if (isFullscreen) {
      exitFullscreen();
      return;
    }

    const el = refObj.current as FullscreenElement | null;
    if (!el) return;

    const enterFallback = () => {
      setIsCssFullscreen(true);
      setIsFullscreen(true);
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    };

    const requestFn = el.requestFullscreen ?? el.webkitRequestFullscreen;
    if (typeof requestFn === 'function') {
      try {
        const res = requestFn.call(el);
        if (res && typeof (res as Promise<void>).then === 'function') {
          (res as Promise<void>)
            .then(() => {
              setIsCssFullscreen(false);
              setIsFullscreen(true);
              requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
            })
            .catch(() => enterFallback());
        } else {
          // Some older WebKit browsers don't return a promise
          setTimeout(() => {
            if (getNativeFullscreenElement()) {
              setIsCssFullscreen(false);
              setIsFullscreen(true);
            } else {
              enterFallback();
            }
            window.dispatchEvent(new Event('resize'));
          }, 80);
        }
      } catch {
        enterFallback();
      }
    } else {
      enterFallback();
    }
  };

  useEffect(() => {
    const onNativeChange = () => {
      const active = Boolean(getNativeFullscreenElement());
      if (active) {
        setIsCssFullscreen(false);
        setIsFullscreen(true);
      } else {
        setIsFullscreen((prev) => (isCssFullscreen ? prev : false));
      }
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCssFullscreen) {
        setIsCssFullscreen(false);
        setIsFullscreen(false);
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
      }
    };
    document.addEventListener('fullscreenchange', onNativeChange);
    document.addEventListener('webkitfullscreenchange', onNativeChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onNativeChange);
      document.removeEventListener('webkitfullscreenchange', onNativeChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCssFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    const el = refObj.current;
    el?.classList.add('game-fullscreen-active');
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
      el?.classList.remove('game-fullscreen-active');
    };
  }, [isFullscreen, refObj]);

  useEffect(() => {
    return () => {
      if (getNativeFullscreenElement()) {
        const doc = document as FullscreenDocument;
        try {
          const res = doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.();
          if (res && typeof (res as Promise<void>).catch === 'function') {
            (res as Promise<void>).catch(() => {});
          }
        } catch {
          // Ignore unmount exit errors
        }
      }
    };
  }, []);

  return { fsRef: refObj, isFullscreen, isCssFullscreen, toggleFullscreen, exitFullscreen };
}

export function getCanvas2D(canvas: HTMLCanvasElement): CanvasRenderingContext2D | null {
  return canvas.getContext('2d');
}

export function observeElementResize(el: HTMLElement, onResize: () => void): () => void {
  let rafId = 0;
  let disposed = false;
  const ro = new ResizeObserver(() => {
    if (disposed || rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (!disposed) onResize();
    });
  });
  ro.observe(el);
  return () => {
    disposed = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    ro.disconnect();
  };
}

export function createProceduralAudio() {
  let ctx: AudioContext | null = null;

  const ensureCtx = (muted: boolean): AudioContext | null => {
    if (muted || typeof window === 'undefined') return null;
    if (!ctx && typeof navigator !== 'undefined' && navigator.userActivation && !navigator.userActivation.hasBeenActive) {
      return null;
    }
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtor();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  return {
    tone(
      muted: boolean,
      freq: number,
      duration: number,
      type: OscillatorType = 'sine',
      gainPeak = 0.06,
      delay = 0,
      endFreq?: number,
    ) {
      const audio = ensureCtx(muted);
      if (!audio) return;
      try {
        const now = audio.currentTime + delay;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(40, freq), now);
        if (endFreq !== undefined) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // Ignore audio scheduling errors
      }
    },
  };
}

export function readBestScore(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    const val = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

export function writeBestScore(key: string, score: number): number {
  const best = Math.max(readBestScore(key), Math.round(score));
  try {
    localStorage.setItem(key, String(best));
  } catch {
    // Ignore storage quota errors
  }
  return best;
}

export interface ViewportTransform {
  scale: number;
  ox: number;
  oy: number;
  yStretch: number;
  spriteScale: number;
}

export function computeViewportTransform(
  viewW: number,
  viewH: number,
  logicalW = 960,
  logicalH = 540,
): ViewportTransform {
  const scale = Math.min(viewW / logicalW, viewH / logicalH);
  const ox = (viewW - logicalW * scale) / 2;
  const oy = (viewH - logicalH * scale) / 2;
  const isPortrait = viewH > viewW * 0.92;
  const rawAspect = (viewH / Math.max(1, viewW)) / (logicalH / logicalW);
  const yStretch = isPortrait ? Math.min(1.85, Math.max(1, rawAspect * 0.85)) : 1;
  const spriteScale = isPortrait ? Math.min(1.65, 1 + (yStretch - 1) * 0.72) : 1;
  return { scale, ox, oy, yStretch, spriteScale };
}

export function spreadLogicalY(y: number, logicalH: number, yStretch: number): number {
  if (yStretch <= 1.001) return y;
  const mid = logicalH * 0.5;
  return mid + (y - mid) * yStretch;
}

export function unspreadLogicalY(displayY: number, logicalH: number, yStretch: number): number {
  if (yStretch <= 1.001) return displayY;
  const mid = logicalH * 0.5;
  return mid + (displayY - mid) / yStretch;
}

