import React, { useRef, useState, useCallback } from 'react';
import { computeJoystickState, JoystickOutput } from '../utils/mobileControls';

interface VirtualJoystickProps {
  onChange: (state: JoystickOutput) => void;
  accent?: 'amber' | 'teal';
  size?: number;
  ariaLabel?: string;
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
  size = 104,
  ariaLabel = 'Joystick',
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const maxRadius = Math.round(size * 0.34);

  const updateFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const next = computeJoystickState(clientX - cx, clientY - cy, maxRadius, 0.26);
      setKnob({ x: next.dx, y: next.dy, active: true });
      onChange(next);
    },
    [maxRadius, onChange]
  );

  const reset = useCallback(() => {
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0, active: false });
    onChange(NEUTRAL);
  }, [onChange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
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
      ? 'border-[#fde047]/45 bg-[#12202c]/70'
      : 'border-[#5eead4]/45 bg-[#041925]/70';
  const knobClass =
    accent === 'amber'
      ? knob.active
        ? 'bg-gradient-to-br from-[#fef08a] to-[#f59e0b] shadow-[0_0_20px_rgba(253,224,71,0.7)] border-white'
        : 'bg-gradient-to-br from-[#fde047]/85 to-[#d97706]/85 border-[#fef08a]/80'
      : knob.active
        ? 'bg-gradient-to-br from-[#99f6e4] to-[#0d9488] shadow-[0_0_20px_rgba(94,234,212,0.7)] border-white'
        : 'bg-gradient-to-br from-[#5eead4]/85 to-[#0f766e]/85 border-[#99f6e4]/80';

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
      style={{ width: size, height: size }}
      className={`pointer-events-auto relative rounded-full border-2 shadow-inner backdrop-blur-md flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing shrink-0 ${ringClass}`}
    >
      {/* Crosshair tick hints */}
      <span className="absolute top-1.5 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
      <span className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
      <span className="absolute left-1.5 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />
      <span className="absolute right-1.5 w-1.5 h-1.5 rounded-full bg-white/35 pointer-events-none" />

      {/* Movable thumb knob */}
      <div
        style={{
          width: Math.round(size * 0.42),
          height: Math.round(size * 0.42),
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
        className={`rounded-full border-2 transition-shadow duration-100 pointer-events-none ${knobClass}`}
      />
    </div>
  );
};
