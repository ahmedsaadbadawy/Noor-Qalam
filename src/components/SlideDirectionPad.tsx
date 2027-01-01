import React, { useCallback, useEffect, useRef } from 'react';
import {
  resolveSlideDirection,
  SlideDirection,
} from '../utils/mobileControls';

interface SlideDirectionPadProps {
  onDirectionChange: (dir: SlideDirection) => void;
  leftContent: React.ReactNode;
  rightContent: React.ReactNode;
  leftAriaLabel: string;
  rightAriaLabel: string;
  containerClassName?: string;
  leftButtonClassName: string;
  rightButtonClassName: string;
  activeClassName?: string;
  dir?: 'ltr' | 'rtl';
}

/**
 * Dedicated Left/Right touch button pair that supports smooth slide-across transitions:
 * sliding a pressed finger from Right to Left immediately releases Right and activates Left,
 * and sliding outside both buttons clears the active direction until re-entry or release.
 */
export const SlideDirectionPad: React.FC<SlideDirectionPadProps> = ({
  onDirectionChange,
  leftContent,
  rightContent,
  leftAriaLabel,
  rightAriaLabel,
  containerClassName = 'flex items-center gap-2',
  leftButtonClassName,
  rightButtonClassName,
  activeClassName = 'is-slide-active',
  dir = 'ltr',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftBtnRef = useRef<HTMLButtonElement | null>(null);
  const rightBtnRef = useRef<HTMLButtonElement | null>(null);
  const pointersRef = useRef<Map<number, SlideDirection>>(new Map());
  const activeDirRef = useRef<SlideDirection>(null);
  const callbackRef = useRef(onDirectionChange);
  callbackRef.current = onDirectionChange;

  const hitTestDirection = useCallback((clientX: number, clientY: number): SlideDirection => {
    const leftEl = leftBtnRef.current;
    const rightEl = rightBtnRef.current;
    const elUnder =
      typeof document.elementFromPoint === 'function'
        ? document.elementFromPoint(clientX, clientY)
        : null;
    if (elUnder) {
      if (leftEl && (elUnder === leftEl || leftEl.contains(elUnder))) return 'left';
      if (rightEl && (elUnder === rightEl || rightEl.contains(elUnder))) return 'right';
    }
    return resolveSlideDirection(
      clientX,
      clientY,
      leftEl ? leftEl.getBoundingClientRect() : null,
      rightEl ? rightEl.getBoundingClientRect() : null
    );
  }, []);

  const syncDirection = useCallback(() => {
    let hasLeft = false;
    let hasRight = false;
    for (const d of pointersRef.current.values()) {
      if (d === 'left') hasLeft = true;
      else if (d === 'right') hasRight = true;
    }
    // If two simultaneous fingers hold opposite sides, cancel safely; otherwise emit active side
    const next: SlideDirection = hasLeft === hasRight ? null : hasLeft ? 'left' : 'right';

    const leftEl = leftBtnRef.current;
    const rightEl = rightBtnRef.current;
    if (leftEl) {
      const pressed = next === 'left';
      leftEl.dataset.pressed = pressed ? 'true' : 'false';
      leftEl.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      if (activeClassName) leftEl.classList.toggle(activeClassName, pressed);
    }
    if (rightEl) {
      const pressed = next === 'right';
      rightEl.dataset.pressed = pressed ? 'true' : 'false';
      rightEl.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      if (activeClassName) rightEl.classList.toggle(activeClassName, pressed);
    }

    if (activeDirRef.current !== next) {
      activeDirRef.current = next;
      callbackRef.current(next);
    }
  }, [activeClassName]);

  const clearAll = useCallback(() => {
    if (pointersRef.current.size === 0 && activeDirRef.current === null) return;
    pointersRef.current.clear();
    syncDirection();
  }, [syncDirection]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const dirHit = hitTestDirection(e.clientX, e.clientY);
    if (!dirHit) return;
    e.preventDefault();
    pointersRef.current.set(e.pointerId, dirHit);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if pointer capture unavailable
    }
    syncDirection();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    e.preventDefault();
    const dirHit = hitTestDirection(e.clientX, e.clientY);
    if (pointersRef.current.get(e.pointerId) !== dirHit) {
      pointersRef.current.set(e.pointerId, dirHit);
      syncDirection();
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.delete(e.pointerId);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    syncDirection();
  };

  useEffect(() => {
    const onBlur = () => clearAll();
    const onVisChange = () => {
      if (document.hidden) clearAll();
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisChange);
      if (activeDirRef.current !== null) {
        activeDirRef.current = null;
        callbackRef.current(null);
      }
    };
  }, [clearAll]);

  return (
    <div
      ref={containerRef}
      dir={dir}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onContextMenu={(e) => e.preventDefault()}
      style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
      className={`${containerClassName} touch-none select-none`}
    >
      <button
        ref={leftBtnRef}
        type="button"
        data-dir="left"
        data-pressed="false"
        aria-pressed="false"
        aria-label={leftAriaLabel}
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
        className={`${leftButtonClassName} touch-none select-none`}
      >
        {leftContent}
      </button>
      <button
        ref={rightBtnRef}
        type="button"
        data-dir="right"
        data-pressed="false"
        aria-pressed="false"
        aria-label={rightAriaLabel}
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
        className={`${rightButtonClassName} touch-none select-none`}
      >
        {rightContent}
      </button>
    </div>
  );
};
