import React, { useCallback, useEffect, useRef } from 'react';
import { resolveNamedControl } from '../utils/mobileControls';

export interface SlideButtonItem<T extends string> {
  id: T;
  ariaLabel: string;
  content: React.ReactNode;
  className: string;
  activeClassName?: string;
}

interface SlideButtonGroupProps<T extends string> {
  items: SlideButtonItem<T>[];
  onActiveChange: (activeId: T | null) => void;
  containerClassName?: string;
  dir?: 'ltr' | 'rtl';
}

/**
 * Multi-button directional strip that tracks continuous pointer sliding across buttons.
 * Sliding from one button to another immediately switches active state; sliding outside clears it.
 */
export function SlideButtonGroup<T extends string>({
  items,
  onActiveChange,
  containerClassName = 'flex items-center gap-1.5',
  dir = 'ltr',
}: SlideButtonGroupProps<T>) {
  const btnRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({});
  const pointersRef = useRef<Map<number, T | null>>(new Map());
  const activeIdRef = useRef<T | null>(null);
  const callbackRef = useRef(onActiveChange);
  callbackRef.current = onActiveChange;

  const hitTest = useCallback(
    (clientX: number, clientY: number): T | null => {
      const elUnder =
        typeof document.elementFromPoint === 'function'
          ? document.elementFromPoint(clientX, clientY)
          : null;
      if (elUnder) {
        for (const item of items) {
          const btn = btnRefs.current[item.id];
          if (btn && (elUnder === btn || btn.contains(elUnder))) {
            return item.id;
          }
        }
      }
      return resolveNamedControl(
        clientX,
        clientY,
        items.map((item) => {
          const btn = btnRefs.current[item.id];
          return {
            id: item.id,
            rect: btn ? btn.getBoundingClientRect() : null,
          };
        })
      );
    },
    [items]
  );

  const sync = useCallback(() => {
    let next: T | null = null;
    for (const id of pointersRef.current.values()) {
      if (id !== null) next = id;
    }

    for (const item of items) {
      const btn = btnRefs.current[item.id];
      if (!btn) continue;
      const pressed = next === item.id;
      btn.dataset.pressed = pressed ? 'true' : 'false';
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      btn.classList.toggle(item.activeClassName || 'is-slide-active', pressed);
    }

    if (activeIdRef.current !== next) {
      activeIdRef.current = next;
      callbackRef.current(next);
    }
  }, [items]);

  const clearAll = useCallback(() => {
    if (pointersRef.current.size === 0 && activeIdRef.current === null) return;
    pointersRef.current.clear();
    sync();
  }, [sync]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const hit = hitTest(e.clientX, e.clientY);
    if (hit === null) return;
    e.preventDefault();
    pointersRef.current.set(e.pointerId, hit);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    sync();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    e.preventDefault();
    const hit = hitTest(e.clientX, e.clientY);
    if (pointersRef.current.get(e.pointerId) !== hit) {
      pointersRef.current.set(e.pointerId, hit);
      sync();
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
    sync();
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
      if (activeIdRef.current !== null) {
        activeIdRef.current = null;
        callbackRef.current(null);
      }
    };
  }, [clearAll]);

  return (
    <div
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
      {items.map((item) => (
        <button
          key={item.id}
          ref={(el) => {
            btnRefs.current[item.id] = el;
          }}
          type="button"
          data-dir={item.id}
          data-pressed="false"
          aria-pressed="false"
          aria-label={item.ariaLabel}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          style={{ WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
          className={`${item.className} touch-none select-none`}
        >
          {item.content}
        </button>
      ))}
    </div>
  );
}
