import React from 'react';
import { Icon } from './Icon';

interface FullscreenButtonProps {
  isFullscreen: boolean;
  onClick: () => void;
  isAr: boolean;
  className?: string;
  size?: number;
}

export const FullscreenButton: React.FC<FullscreenButtonProps> = ({
  isFullscreen,
  onClick,
  isAr,
  className = '',
  size = 18,
}) => {
  const label = isFullscreen
    ? isAr
      ? 'الخروج من ملء الشاشة'
      : 'Exit Fullscreen'
    : isAr
      ? 'وضع ملء الشاشة'
      : 'Fullscreen';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={isFullscreen}
      title={label}
      data-testid="fullscreen-toggle"
      className={`btn-spring inline-flex items-center justify-center rounded-xl border cursor-pointer transition-colors shrink-0 touch-none ${className}`}
    >
      <Icon name={isFullscreen ? 'fullscreen_exit' : 'fullscreen'} size={size} />
    </button>
  );
};
