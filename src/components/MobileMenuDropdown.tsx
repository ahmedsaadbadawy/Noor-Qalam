import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { playSound } from '../utils/sound';

interface MobileMenuDropdownProps {
  children: (close: () => void) => React.ReactNode;
  ariaLabel?: string;
  buttonClassName?: string;
  panelClassName?: string;
  dir?: 'rtl' | 'ltr';
  alwaysVisible?: boolean;
  icon?: string;
  label?: string;
}

/**
 * Compact anchored dropdown panel for secondary game controls & settings.
 * By default shows on mobile (< md); set `alwaysVisible` to use it as a
 * unified Settings menu on both mobile and desktop.
 */
export const MobileMenuDropdown: React.FC<MobileMenuDropdownProps> = ({
  children,
  ariaLabel = 'Menu',
  buttonClassName = 'bg-white/10 hover:bg-white/20 border-white/15 text-white',
  panelClassName = 'bg-[#0f1f2d]/95 border-[#fcca66]/45 text-white',
  dir,
  alwaysVisible = false,
  icon = 'menu',
  label,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div
      ref={rootRef}
      className={`relative shrink-0 ${alwaysVisible ? '' : 'md:hidden'}`}
      dir={dir}
    >
      <button
        type="button"
        onClick={() => {
          playSound('click');
          setOpen((v) => !v);
        }}
        aria-label={ariaLabel}
        aria-expanded={open}
        className={`h-9 rounded-xl border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
          label ? 'px-2.5 sm:px-3 text-xs font-bold whitespace-nowrap' : 'w-9'
        } ${buttonClassName}`}
      >
        <Icon name={open ? 'close' : icon} size={17} />
        {label && <span className="hidden sm:inline">{label}</span>}
      </button>

      {open && (
        <div
          className={`absolute top-full mt-2 end-0 w-72 max-w-[86vw] max-h-[76vh] overflow-y-auto rounded-2xl border p-3.5 shadow-2xl backdrop-blur-md z-50 space-y-2.5 animate-modal-pop ${panelClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
};
