import React, { useRef, useState, useCallback } from 'react';
import { computeJoystickState, JoystickOutput } from '../utils/mobileControls';

interface VirtualJoystickProps {
  onChange: (state: JoystickOutput) => void;
  accent?: 'amber' | 'teal';
  size?: number;
  ariaLabel?: string;
  /** When true, upward deflection keeps raw dy/ny axes intact but suppresses the digital `up` jump trigger. */
  hasDedicatedJumpButton?: boolean;
}

const NEUTRAL: JoystickOutput = {
  dx: 0,
  dy: 0,
  nx: 0,
  ny: 0,
  left: false,
  right: false,
  up: false,
  down: false,
};

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  onChange,
  accent = 'teal',
  size = 124,
  ariaLabel = 'Joystick',
  hasDedicatedJumpButton = false,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const centerRef = useRef<{ cx: number; cy: number } | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [active, setActive] = useState(false);

  const maxRadius = Math.round(size * 0.34);

  const applyKnobTransform = useCallback((x: number, y: number) => {
    const el = knobRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }, []);

  const updateFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      let center = centerRef.current;
      if (!center) {
        const el = baseRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        center = { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2 };
        centerRef.current = center;
      }
      const computed = computeJoystickState(clientX - center.cx, clientY - center.cy, maxRadius, 0.26);
      const next = hasDedicatedJumpButton ? { ...computed, up: false } : computed;
      applyKnobTransform(next.dx, next.dy);
      onChange(next);
    },
    [applyKnobTransform, hasDedicatedJumpButton, maxRadius, onChange]
  );

  const reset = useCallback(() => {
    pointerIdRef.current = null;
    centerRef.current = null;
    applyKnobTransform(0, 0);
    setActive(false);
    onChange(NEUTRAL);
  }, [applyKnobTransform, onChange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    pointerIdRef.current = e.pointerId;
    const el = baseRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      centerRef.current = { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2 };
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if pointer capture is unavailable
    }
    setActive(true);
    updateFromEvent(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateFromEvent(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    reset();
  };

  const ringClass =
    accent === 'amber'
      ? 'border-[#fde047]/45 bg-[#12202c]/88'
      : 'border-[#5eead4]/45 bg-[#041925]/88';
  const knobClass =
    accent === 'amber'
      ? active
        ? 'bg-gradient-to-br from-[#fef08a] to-[#f59e0b] shadow-[0_0_20px_rgba(253,224,71,0.65)] border-white'
        : 'bg-gradient-to-br from-[#fde047]/90 to-[#d97706]/90 border-[#fef08a]/80'
      : active
        ? 'bg-gradient-to-br from-[#99f6e4] to-[#0d9488] shadow-[0_0_20px_rgba(94,234,212,0.65)] border-white'
        : 'bg-gradient-to-br from-[#5eead4]/90 to-[#0f766e]/90 border-[#99f6e4]/80';

  return (
    <div
      ref={baseRef}
      dir="ltr"
      role="application"
      aria-label={ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
      draggable={false}
      style={{ width: size, height: size, WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
      className={`pointer-events-auto relative rounded-full border-2 shadow-inner flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing shrink-0 ${ringClass}`}
    >
      {/* Crosshair tick hints */}
      <span className="absolute top-1.5 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
      <span className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
      <span className="absolute left-1.5 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
      <span className="absolute right-1.5 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />

      {/* Movable thumb knob */}
      <div
        ref={knobRef}
        style={{
          width: Math.round(size * 0.42),
          height: Math.round(size * 0.42),
          transform: 'translate3d(0px, 0px, 0)',
        }}
        className={`rounded-full border-2 will-change-transform pointer-events-none ${knobClass}`}
      />
    </div>
  );
};
