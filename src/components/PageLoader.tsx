import React from 'react';
import type { Lang } from '../context/AppContext';

export interface PageLoaderProps {
  lang: Lang;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  progress: number;
  exiting?: boolean;
  isHome?: boolean;
}

/**
 * Branded animated loading screen styled with Noor & Qalam's emerald-teal,
 * parchment cream, and antique brass geometric Rub el Hizb motif.
 * Uses strictly GPU compositor animations (transform & opacity).
 */
export const PageLoader: React.FC<PageLoaderProps> = ({
  lang,
  titleAr,
  titleEn,
  subtitleAr,
  subtitleEn,
  progress,
  exiting = false,
  isHome = false,
}) => {
  const isAr = lang === 'ar';
  const safeProgress = Math.max(0, Math.min(100, Math.round(progress)));
  const scaleX = safeProgress / 100;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={isAr ? subtitleAr : subtitleEn}
      data-testid="page-loader"
      data-state={exiting ? 'exiting' : 'loading'}
      className={`nq-loader-overlay fixed inset-0 z-[9995] flex flex-col items-center justify-center px-6 select-none ${
        exiting ? 'nq-loader-exit pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle rotating geometric halo behind emblem */}
      <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44 mb-7">
        <div className="nq-loader-halo absolute inset-0 rounded-full" aria-hidden="true" />

        {/* Outer dashed brass compass ring */}
        <svg
          viewBox="0 0 160 160"
          className="nq-loader-ring-cw absolute inset-0 w-full h-full text-accent/55"
          aria-hidden="true"
        >
          <circle
            cx="80"
            cy="80"
            r="72"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray="6 6"
          />
          <circle
            cx="80"
            cy="80"
            r="64"
            fill="none"
            stroke="#FCCA66"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="96 320"
          />
        </svg>

        {/* Counter-rotating 8-point Rub el Hizb geometric star */}
        <svg
          viewBox="0 0 120 120"
          className="nq-loader-ring-ccw absolute w-24 h-24 sm:w-28 sm:h-28 text-accent"
          aria-hidden="true"
        >
          <rect
            x="28"
            y="28"
            width="64"
            height="64"
            rx="4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect
            x="28"
            y="28"
            width="64"
            height="64"
            rx="4"
            fill="none"
            stroke="#FCCA66"
            strokeWidth="1.8"
            transform="rotate(45 60 60)"
          />
        </svg>

        {/* Center warm lantern core */}
        <div
          className="nq-loader-core relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border border-accent/60 bg-[#0A312F]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 40 40" className="w-8 h-8 sm:w-9 sm:h-9">
            <path
              d="M20 4 L23.5 14.5 L34 14.5 L25.5 21 L28.5 32 L20 25.5 L11.5 32 L14.5 21 L6 14.5 L16.5 14.5 Z"
              fill="#FCCA66"
              opacity="0.95"
            />
            <circle cx="20" cy="19" r="3.4" fill="#004043" />
          </svg>
        </div>
      </div>

      {/* Brand kicker when loading a game */}
      {!isHome && (
        <p className="text-xs font-semibold tracking-wider text-accent/85 mb-2 font-body">
          {isAr ? 'نور وقلم' : 'Noor & Qalam'}
        </p>
      )}

      {/* Main animated display title */}
      <h2 className="nq-loader-title font-display font-bold text-3xl sm:text-4xl text-[#FDF9F1] text-center text-balance leading-snug mb-2">
        {isAr ? titleAr : titleEn}
      </h2>

      {/* Subtitle */}
      <p className="text-sm sm:text-base text-[#CBE3E1]/90 text-center max-w-sm mb-7 font-body">
        {isAr ? subtitleAr : subtitleEn}
      </p>

      {/* Smooth GPU progress bar */}
      <div className="w-full max-w-[260px] sm:max-w-[300px] flex flex-col gap-2.5">
        <div
          className="relative h-2 w-full rounded-full bg-white/12 overflow-hidden border border-accent/25"
          aria-hidden="true"
        >
          <div
            className="nq-loader-bar-fill absolute inset-0 rounded-full"
            style={{
              transform: `scaleX(${scaleX})`,
              transformOrigin: isAr ? 'right center' : 'left center',
            }}
          />
          <div className="nq-loader-bar-sheen absolute inset-0" />
        </div>

        <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#FCCA66]/90">
          <span>{isAr ? 'جاهزية التجربة' : 'Loading'}</span>
          <span data-testid="page-loader-pct">{safeProgress}%</span>
        </div>
      </div>
    </div>
  );
};
