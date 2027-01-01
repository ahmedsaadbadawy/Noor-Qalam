import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import {
  OPEN_PLAY_MILESTONE_XP,
  isCaravanOpenPlayUnlocked,
  computeOpenPlayMilestone,
  countCrossedMilestones,
  computeCaravanDragStep,
} from '../utils/caravanRules';

const SIZE = 8;

type GemType = 0 | 1 | 2 | 3 | 4 | 5;
type SpecialType = 'none' | 'row' | 'col' | 'bomb' | 'star';

interface Cell {
  id: number;
  type: GemType;
  special: SpecialType;
  isNew?: boolean;
}

interface GemMeta {
  nameAr: string;
  nameEn: string;
  color: string;
  glow: string;
  ring: string;
}

const GEM_META: GemMeta[] = [
  { nameAr: 'فانوس ذهبي', nameEn: 'Palace Lantern', color: '#fcca66', glow: '#f59e0b', ring: 'rgba(252,202,102,0.55)' },
  { nameAr: 'هلال الياقوت الأزرق', nameEn: 'Sapphire Crescent', color: '#7dd3fc', glow: '#0ea5e9', ring: 'rgba(56,189,248,0.55)' },
  { nameAr: 'قارورة عطر الورد', nameEn: 'Ruby Flacon', color: '#f9a8d4', glow: '#ec4899', ring: 'rgba(244,114,182,0.55)' },
  { nameAr: 'زمرّد الواحة', nameEn: 'Oasis Emerald', color: '#6ee7b7', glow: '#10b981', ring: 'rgba(52,211,153,0.55)' },
  { nameAr: 'عقيق الشمس', nameEn: 'Imperial Ruby', color: '#fda4af', glow: '#f43f5e', ring: 'rgba(251,113,133,0.55)' },
  { nameAr: 'نجمة إزنيق الملكية', nameEn: 'Lapis Star', color: '#c4b5fd', glow: '#8b5cf6', ring: 'rgba(167,139,250,0.55)' },
];

/** Shared SVG gradients & filters mounted once so all 64 tiles look jewel-cut with zero duplicate IDs */
const GemDefs: React.FC = () => (
  <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
    <defs>
      {/* Brass / Gold Trim */}
      <linearGradient id="cm-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="35%" stopColor="#fcca66" />
        <stop offset="75%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>

      {/* 0: Golden Lantern */}
      <radialGradient id="cm-g0-core" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="35%" stopColor="#fef08a" />
        <stop offset="75%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </radialGradient>

      {/* 1: Sapphire Crescent */}
      <radialGradient id="cm-g1-disc" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#7dd3fc" />
        <stop offset="45%" stopColor="#0284c7" />
        <stop offset="85%" stopColor="#1e3a8a" />
        <stop offset="100%" stopColor="#0f172a" />
      </radialGradient>
      <linearGradient id="cm-g1-moon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="55%" stopColor="#fef3c7" />
        <stop offset="100%" stopColor="#fde68a" />
      </linearGradient>

      {/* 2: Ruby Perfume Flacon */}
      <linearGradient id="cm-g2-body" x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0%" stopColor="#fbcfe8" />
        <stop offset="30%" stopColor="#ec4899" />
        <stop offset="75%" stopColor="#be185d" />
        <stop offset="100%" stopColor="#701a75" />
      </linearGradient>

      {/* 3: Oasis Emerald Cut */}
      <linearGradient id="cm-g3-outer" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#a7f3d0" />
        <stop offset="30%" stopColor="#10b981" />
        <stop offset="70%" stopColor="#047857" />
        <stop offset="100%" stopColor="#064e3b" />
      </linearGradient>
      <linearGradient id="cm-g3-inner" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.92" />
        <stop offset="50%" stopColor="#34d399" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#065f46" stopOpacity="0.85" />
      </linearGradient>

      {/* 4: Imperial Ruby Diamond */}
      <linearGradient id="cm-g4-top" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#ffe4e6" />
        <stop offset="35%" stopColor="#fb7185" />
        <stop offset="75%" stopColor="#e11d48" />
        <stop offset="100%" stopColor="#881337" />
      </linearGradient>

      {/* 5: Lapis Star Medallion */}
      <radialGradient id="cm-g5-bg" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#a78bfa" />
        <stop offset="45%" stopColor="#6d28d9" />
        <stop offset="85%" stopColor="#312e81" />
        <stop offset="100%" stopColor="#1e1b4b" />
      </radialGradient>

      {/* Special Starburst Supernova */}
      <radialGradient id="cm-star-aura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="30%" stopColor="#fde047" />
        <stop offset="60%" stopColor="#ec4899" />
        <stop offset="85%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#312e81" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="cm-star-ray" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="50%" stopColor="#fcca66" />
        <stop offset="100%" stopColor="#f472b6" />
      </linearGradient>

      {/* Nova Bomb */}
      <radialGradient id="cm-bomb-ring" cx="50%" cy="50%" r="50%">
        <stop offset="55%" stopColor="#f97316" stopOpacity="0" />
        <stop offset="78%" stopColor="#fb923c" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
      </radialGradient>

      {/* Specular shine */}
      <linearGradient id="cm-spec" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

const GemSvg: React.FC<{ type: GemType; special: SpecialType }> = React.memo(({ type, special }) => {
  if (special === 'star') {
    return (
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_0_10px_rgba(252,202,102,0.9)]">
        <circle cx="32" cy="32" r="30" fill="url(#cm-star-aura)" />
        <g className="origin-center animate-cm-spin-slow">
          <path
            d="M32 3 L38 22 L58 14 L43 29 L61 32 L43 35 L58 50 L38 42 L32 61 L26 42 L6 50 L21 35 L3 32 L21 29 L6 14 L26 22 Z"
            fill="url(#cm-star-ray)"
            stroke="#fffbeb"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
        <circle cx="32" cy="32" r="10.5" fill="#1e1b4b" stroke="#fde047" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="6" fill="#ffffff" />
        <circle cx="29" cy="29" r="2" fill="#fde047" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      {/* Fiery halo if bomb */}
      {special === 'bomb' && (
        <>
          <circle cx="32" cy="32" r="30" fill="url(#cm-bomb-ring)" className="animate-pulse" />
          <circle
            cx="32"
            cy="32"
            r="26"
            fill="none"
            stroke="#fb923c"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            className="origin-center animate-cm-spin-slow"
          />
        </>
      )}

      {/* 0: Ornate Golden Palace Lantern */}
      {type === 0 && (
        <g>
          {/* Handle ring */}
          <path d="M27 9 A5 5 0 0 1 37 9" fill="none" stroke="url(#cm-gold)" strokeWidth="3" strokeLinecap="round" />
          {/* Dome cap */}
          <path d="M20 18 Q32 7 44 18 Z" fill="url(#cm-gold)" stroke="#78350f" strokeWidth="1.5" />
          {/* Glowing glass chamber */}
          <path
            d="M19 19 H45 L49 32 L41 51 H23 L15 32 Z"
            fill="url(#cm-g0-core)"
            stroke="url(#cm-gold)"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Filigree vertical ribs */}
          <path d="M32 19 V50 M24 20 Q20 33 27 50 M40 20 Q44 33 37 50" fill="none" stroke="#92400e" strokeWidth="1.4" opacity="0.55" />
          {/* Inner white flame */}
          <path d="M32 25 Q38 33 32 42 Q26 33 32 25 Z" fill="#ffffff" opacity="0.88" />
          {/* Base pedestal */}
          <rect x="20" y="50" width="24" height="6" rx="3" fill="url(#cm-gold)" stroke="#78350f" strokeWidth="1.4" />
          {/* Gloss highlight */}
          <ellipse cx="24" cy="29" rx="3" ry="6.5" fill="url(#cm-spec)" transform="rotate(-12 24 29)" />
        </g>
      )}

      {/* 1: Sapphire Crescent Medallion */}
      {type === 1 && (
        <g>
          {/* Gold bezel */}
          <circle cx="32" cy="32" r="24" fill="url(#cm-gold)" stroke="#0c4a6e" strokeWidth="1.4" />
          {/* Deep sapphire disc */}
          <circle cx="32" cy="32" r="20.5" fill="url(#cm-g1-disc)" />
          {/* Faceted inner rim */}
          <circle cx="32" cy="32" r="17" fill="none" stroke="#bae6fd" strokeWidth="0.9" opacity="0.45" />
          {/* Pearly crescent moon */}
          <path
            d="M37 16 A15 15 0 1 0 43 44 A11.5 11.5 0 1 1 37 16 Z"
            fill="url(#cm-g1-moon)"
            stroke="#fffbeb"
            strokeWidth="1"
          />
          {/* Tiny companion star */}
          <path
            d="M42 22 L43.6 26 L48 26.8 L44.4 29.4 L45.3 33.6 L42 31.2 L38.7 33.6 L39.6 29.4 L36 26.8 L40.4 26 Z"
            fill="#fffbeb"
          />
          {/* Top gloss arc */}
          <path d="M18 22 A18 18 0 0 1 39 14" fill="none" stroke="url(#cm-spec)" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {/* 2: Faceted Ruby Perfume Flacon */}
      {type === 2 && (
        <g>
          {/* Stopper gem */}
          <polygon points="32,5 39,11 35,16 29,16 25,11" fill="url(#cm-gold)" stroke="#831843" strokeWidth="1.3" />
          {/* Collar */}
          <rect x="25" y="15" width="14" height="5" rx="2.5" fill="url(#cm-gold)" />
          {/* Bottle silhouette */}
          <path
            d="M25 20 H39 L52 34 L45 55 H19 L12 34 Z"
            fill="url(#cm-g2-body)"
            stroke="#fce7f3"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Inner jewel facets */}
          <polygon points="32,22 44,34 39,50 25,50 20,34" fill="#f9a8d4" opacity="0.32" />
          <polygon points="32,22 20,34 12,34 25,20" fill="#ffffff" opacity="0.38" />
          <polygon points="32,42 45,55 19,55" fill="#500724" opacity="0.35" />
          {/* Ornate star emblem inside */}
          <path d="M32 30 L35 36 L41 38 L35 40 L32 46 L29 40 L23 38 L29 36 Z" fill="#fff1f2" opacity="0.88" />
          {/* Glint */}
          <ellipse cx="22" cy="34" rx="2.8" ry="6" fill="#ffffff" opacity="0.55" transform="rotate(24 22 34)" />
        </g>
      )}

      {/* 3: Oasis Emerald Cut */}
      {type === 3 && (
        <g>
          {/* Outer octagonal cut */}
          <polygon
            points="21,8 43,8 54,19 54,45 43,56 21,56 10,45 10,19"
            fill="url(#cm-g3-outer)"
            stroke="#d1fae5"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Facet bevel triangles */}
          <polygon points="21,8 43,8 39,17 25,17" fill="#ecfdf5" opacity="0.55" />
          <polygon points="10,19 21,8 25,17 19,24" fill="#a7f3d0" opacity="0.48" />
          <polygon points="43,8 54,19 45,24 39,17" fill="#6ee7b7" opacity="0.3" />
          <polygon points="10,45 21,56 25,47 19,40" fill="#064e3b" opacity="0.45" />
          <polygon points="43,56 54,45 45,40 39,47" fill="#022c22" opacity="0.55" />
          {/* Inner glowing table */}
          <polygon
            points="25,17 39,17 45,24 45,40 39,47 25,47 19,40 19,24"
            fill="url(#cm-g3-inner)"
            stroke="#d1fae5"
            strokeWidth="1.2"
          />
          {/* Specular diagonal bar */}
          <path d="M22 21 L35 18 L23 36 Z" fill="#ffffff" opacity="0.42" />
          <circle cx="28" cy="24" r="2.2" fill="#ffffff" opacity="0.88" />
        </g>
      )}

      {/* 4: Imperial Ruby Diamond */}
      {type === 4 && (
        <g>
          {/* Outer gold bezel */}
          <polygon
            points="32,5 56,32 32,59 8,32"
            fill="url(#cm-gold)"
            stroke="#881337"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Main crimson diamond */}
          <polygon
            points="32,9 51,32 32,55 13,32"
            fill="url(#cm-g4-top)"
            stroke="#ffe4e6"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Facets */}
          <polygon points="32,9 43,32 32,32 21,32" fill="#ffffff" opacity="0.3" />
          <polygon points="32,9 21,32 13,32" fill="#fff1f2" opacity="0.48" />
          <polygon points="32,55 43,32 51,32" fill="#4c0519" opacity="0.45" />
          {/* Inner table diamond */}
          <polygon
            points="32,20 42,32 32,44 22,32"
            fill="#fecdd3"
            opacity="0.48"
            stroke="#ffffff"
            strokeWidth="1"
          />
          <circle cx="29" cy="26" r="2.5" fill="#ffffff" opacity="0.85" />
        </g>
      )}

      {/* 5: Lapis 8-Point Star Medallion */}
      {type === 5 && (
        <g>
          {/* Gold 8-point base star */}
          <path
            d="M32 6 L40 16 L53 13 L50 26 L60 32 L50 38 L53 51 L40 48 L32 58 L24 48 L11 51 L14 38 L4 32 L14 26 L11 13 L24 16 Z"
            fill="url(#cm-gold)"
            stroke="#1e1b4b"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Lapis royal inner star */}
          <path
            d="M32 11 L38.5 19 L48.5 16.5 L46 26.5 L54 32 L46 37.5 L48.5 47.5 L38.5 45 L32 53 L25.5 45 L15.5 47.5 L18 37.5 L10 32 L18 26.5 L15.5 16.5 L25.5 19 Z"
            fill="url(#cm-g5-bg)"
            stroke="#e9d5ff"
            strokeWidth="1.2"
          />
          {/* Radiant inner rosette */}
          <circle cx="32" cy="32" r="9.5" fill="#c4b5fd" stroke="#fffbeb" strokeWidth="1.6" />
          <path d="M32 24 L34.5 29.5 L40 32 L34.5 34.5 L32 40 L29.5 34.5 L24 32 L29.5 29.5 Z" fill="#ffffff" />
          <circle cx="28" cy="24" r="1.8" fill="#ffffff" opacity="0.8" />
        </g>
      )}

      {/* Row Laser Overlay */}
      {special === 'row' && (
        <g>
          <rect x="2" y="25" width="60" height="14" rx="7" fill="rgba(255,251,235,0.28)" />
          <path
            d="M5 32 H59 M15 23 L5 32 L15 41 M49 23 L59 32 L49 41"
            stroke="#ffffff"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M5 32 H59"
            stroke="#fde047"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* Column Laser Overlay */}
      {special === 'col' && (
        <g>
          <rect x="25" y="2" width="14" height="60" rx="7" fill="rgba(255,251,235,0.28)" />
          <path
            d="M32 5 V59 M23 15 L32 5 L41 15 M23 49 L32 59 L41 49"
            stroke="#ffffff"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M32 5 V59"
            stroke="#fde047"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* Bomb core badge */}
      {special === 'bomb' && (
        <g>
          <circle cx="48" cy="16" r="8" fill="#ea580c" stroke="#fef08a" strokeWidth="2" />
          <circle cx="48" cy="16" r="3" fill="#fffbeb" />
        </g>
      )}
    </svg>
  );
});

interface CaravanTileProps {
  row: number;
  col: number;
  type: GemType;
  special: SpecialType;
  isNew: boolean;
  isSel: boolean;
  isBad: boolean;
  isHint: boolean;
  activeTool: 'none' | 'hammer' | 'rowbeam';
  isChecker: boolean;
  ariaLabel: string;
  registerRef: (key: string, el: HTMLButtonElement | null, prevEl: HTMLButtonElement | null) => void;
  onTileClick: (r: number, c: number) => void;
  onTilePointerDown: (e: React.PointerEvent<HTMLButtonElement>, r: number, c: number) => void;
}

const CaravanTile: React.FC<CaravanTileProps> = React.memo(
  ({
    row,
    col,
    type,
    special,
    isNew,
    isSel,
    isBad,
    isHint,
    activeTool,
    isChecker,
    ariaLabel,
    registerRef,
    onTileClick,
    onTilePointerDown,
  }) => {
    const key = `${row},${col}`;
    const localElRef = useRef<HTMLButtonElement | null>(null);
    const refCb = useCallback(
      (el: HTMLButtonElement | null) => {
        if (el) {
          localElRef.current = el;
          registerRef(key, el, null);
        } else if (localElRef.current) {
          registerRef(key, null, localElRef.current);
          localElRef.current = null;
        }
      },
      [key, registerRef]
    );
    const handleClick = useCallback(() => onTileClick(row, col), [onTileClick, row, col]);
    const handleDown = useCallback(
      (e: React.PointerEvent<HTMLButtonElement>) => onTilePointerDown(e, row, col),
      [onTilePointerDown, row, col]
    );

    return (
      <button
        ref={refCb}
        type="button"
        onClick={handleClick}
        onPointerDown={handleDown}
        aria-label={ariaLabel}
        className={`cm-tile relative rounded-xl p-[3px] flex items-center justify-center ${
          activeTool !== 'none' ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
        } ${isNew ? 'animate-cm-drop' : ''} ${
          isBad
            ? 'animate-cm-invalid ring-2 ring-rose-400 bg-rose-500/25'
            : isSel
            ? 'scale-110 ring-2 ring-[#fcca66] bg-[#fcca66]/25 z-20 shadow-[0_0_20px_rgba(252,202,102,0.75)]'
            : isHint
            ? 'scale-105 ring-2 ring-emerald-300 bg-emerald-400/25 animate-pulse z-20 shadow-[0_0_20px_rgba(110,231,183,0.9)]'
            : activeTool === 'hammer'
            ? 'bg-white/[0.06] hover:bg-amber-400/25 hover:ring-2 hover:ring-amber-300'
            : activeTool === 'rowbeam'
            ? 'bg-white/[0.06] hover:bg-sky-400/25 hover:ring-2 hover:ring-sky-300'
            : special !== 'none'
            ? 'bg-gradient-to-br from-white/25 to-white/5 ring-1 ring-[#fcca66]/70 shadow-[0_0_12px_rgba(252,202,102,0.35)] hover:scale-105'
            : isChecker
            ? 'bg-white/[0.07] hover:bg-white/15 border border-white/[0.05]'
            : 'bg-white/[0.03] hover:bg-white/12 border border-white/[0.03]'
        }`}
      >
        <GemSvg type={type} special={special} />
      </button>
    );
  }
);

interface CaravanLevel {
  id: number;
  titleAr: string;
  titleEn: string;
  moves: number;
  targetScore: number;
  targetGem: GemType;
  targetCount: number;
  secondGem?: GemType;
  secondCount?: number;
  xp: number;
}

const CARAVAN_LEVELS: CaravanLevel[] = [
  { id: 1, titleAr: 'واحة الفانوس', titleEn: 'Lantern Oasis', moves: 18, targetScore: 800, targetGem: 0, targetCount: 14, xp: 60 },
  { id: 2, titleAr: 'ميناء الهلال', titleEn: 'Crescent Harbor', moves: 18, targetScore: 1000, targetGem: 1, targetCount: 16, xp: 75 },
  { id: 3, titleAr: 'سوق العطور', titleEn: 'Perfume Souk', moves: 19, targetScore: 1200, targetGem: 2, targetCount: 18, xp: 90 },
  { id: 4, titleAr: 'درب الزمرّد', titleEn: 'Emerald Trail', moves: 20, targetScore: 1400, targetGem: 3, targetCount: 20, xp: 105 },
  { id: 5, titleAr: 'قافلة العقيق', titleEn: 'Carnelian Caravan', moves: 20, targetScore: 1600, targetGem: 4, targetCount: 18, secondGem: 0, secondCount: 14, xp: 120 },
  { id: 6, titleAr: 'بوابة إزنيق', titleEn: 'Iznik Gate', moves: 21, targetScore: 1800, targetGem: 5, targetCount: 22, xp: 135 },
  { id: 7, titleAr: 'كثبان الفجر', titleEn: 'Dawn Dunes', moves: 21, targetScore: 2000, targetGem: 0, targetCount: 20, secondGem: 1, secondCount: 18, xp: 150 },
  { id: 8, titleAr: 'نبع المساء', titleEn: 'Evening Spring', moves: 22, targetScore: 2200, targetGem: 3, targetCount: 22, secondGem: 2, secondCount: 18, xp: 165 },
  { id: 9, titleAr: 'خيمة التوابل', titleEn: 'Spice Pavilion', moves: 22, targetScore: 2400, targetGem: 4, targetCount: 24, secondGem: 5, secondCount: 18, xp: 180 },
  { id: 10, titleAr: 'محطة النجوم', titleEn: 'Starlight Stop', moves: 23, targetScore: 2700, targetGem: 1, targetCount: 24, secondGem: 0, secondCount: 22, xp: 200 },
  { id: 11, titleAr: 'جسر القوافل', titleEn: 'Caravan Bridge', moves: 23, targetScore: 2900, targetGem: 2, targetCount: 26, secondGem: 3, secondCount: 20, xp: 215 },
  { id: 12, titleAr: 'مضيق اللؤلؤ', titleEn: 'Pearl Passage', moves: 24, targetScore: 3100, targetGem: 5, targetCount: 26, secondGem: 1, secondCount: 22, xp: 230 },
  { id: 13, titleAr: 'قلعة العنبر', titleEn: 'Amber Citadel', moves: 24, targetScore: 3300, targetGem: 0, targetCount: 28, secondGem: 4, secondCount: 22, xp: 250 },
  { id: 14, titleAr: 'وادي الحرير', titleEn: 'Silk Valley', moves: 24, targetScore: 3600, targetGem: 2, targetCount: 28, secondGem: 5, secondCount: 24, xp: 270 },
  { id: 15, titleAr: 'تلال الياقوت', titleEn: 'Ruby Hills', moves: 25, targetScore: 3900, targetGem: 4, targetCount: 30, secondGem: 3, secondCount: 24, xp: 290 },
  { id: 16, titleAr: 'ساحة الفوانيس', titleEn: 'Lantern Plaza', moves: 25, targetScore: 4200, targetGem: 0, targetCount: 32, secondGem: 1, secondCount: 26, xp: 310 },
  { id: 17, titleAr: 'ديوان الكنوز', titleEn: 'Treasure Diwan', moves: 26, targetScore: 4500, targetGem: 3, targetCount: 32, secondGem: 5, secondCount: 28, xp: 330 },
  { id: 18, titleAr: 'مفازة الشفق', titleEn: 'Twilight Expanse', moves: 26, targetScore: 4800, targetGem: 2, targetCount: 34, secondGem: 4, secondCount: 28, xp: 350 },
  { id: 19, titleAr: 'خزينة السلاطين', titleEn: 'Sultan Treasury', moves: 26, targetScore: 5200, targetGem: 1, targetCount: 34, secondGem: 0, secondCount: 32, xp: 380 },
  { id: 20, titleAr: 'جوهرة القافلة', titleEn: 'Crown of Caravans', moves: 28, targetScore: 6000, targetGem: 0, targetCount: 36, secondGem: 3, secondCount: 36, xp: 450 },
];

type VfxEffect =
  | { id: number; kind: 'spark'; r: number; c: number; color: string }
  | { id: number; kind: 'beam-h'; r: number; color: string }
  | { id: number; kind: 'beam-v'; c: number; color: string }
  | { id: number; kind: 'nova'; r: number; c: number; big?: boolean }
  | { id: number; kind: 'flash'; color: string }
  | { id: number; kind: 'lightning'; r1: number; c1: number; r2: number; c2: number; color: string }
  | { id: number; kind: 'forge'; r: number; c: number; tier: 'row' | 'col' | 'bomb' | 'star' };

let uidCounter = 1;
let vfxCounter = 1;

function randomGem(): GemType {
  return Math.floor(Math.random() * 6) as GemType;
}

function createInitialBoard(): Cell[][] {
  const board: Cell[][] = [];
  for (let r = 0; r < SIZE; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < SIZE; c++) {
      let type = randomGem();
      let tries = 0;
      while (
        tries < 24 &&
        ((c >= 2 && row[c - 1].type === type && row[c - 2].type === type) ||
          (r >= 2 && board[r - 1][c].type === type && board[r - 2][c].type === type))
      ) {
        type = randomGem();
        tries++;
      }
      row.push({ id: uidCounter++, type, special: 'none' });
    }
    board.push(row);
  }
  return board;
}

interface MatchGroup {
  cells: Array<[number, number]>;
  dir: 'h' | 'v';
  type: GemType;
}

function findMatches(board: Cell[][]): MatchGroup[] {
  const groups: MatchGroup[] = [];
  for (let r = 0; r < SIZE; r++) {
    let run = 1;
    for (let c = 1; c <= SIZE; c++) {
      if (
        c < SIZE &&
        board[r][c].type === board[r][c - 1].type &&
        board[r][c].special !== 'star' &&
        board[r][c - 1].special !== 'star'
      ) {
        run++;
      } else {
        if (run >= 3) {
          const cells: Array<[number, number]> = [];
          for (let k = c - run; k < c; k++) cells.push([r, k]);
          groups.push({ cells, dir: 'h', type: board[r][c - 1].type });
        }
        run = 1;
      }
    }
  }
  for (let c = 0; c < SIZE; c++) {
    let run = 1;
    for (let r = 1; r <= SIZE; r++) {
      if (
        r < SIZE &&
        board[r][c].type === board[r - 1][c].type &&
        board[r][c].special !== 'star' &&
        board[r - 1][c].special !== 'star'
      ) {
        run++;
      } else {
        if (run >= 3) {
          const cells: Array<[number, number]> = [];
          for (let k = r - run; k < r; k++) cells.push([k, c]);
          groups.push({ cells, dir: 'v', type: board[r - 1][c].type });
        }
        run = 1;
      }
    }
  }
  return groups;
}

function findValidMovePair(board: Cell[][]): [[number, number], [number, number]] | null {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const cur = board[r][c];
      const dirs: Array<[number, number]> = [
        [0, 1],
        [1, 0],
      ];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= SIZE || nc >= SIZE) continue;
        const nxt = board[nr][nc];
        if (cur.special === 'star' || nxt.special === 'star') {
          return [[r, c], [nr, nc]];
        }
        if (cur.special !== 'none' && nxt.special !== 'none') {
          return [[r, c], [nr, nc]];
        }
        board[r][c] = nxt;
        board[nr][nc] = cur;
        const ok = findMatches(board).length > 0;
        board[r][c] = cur;
        board[nr][nc] = nxt;
        if (ok) return [[r, c], [nr, nc]];
      }
    }
  }
  return null;
}

function hasValidMove(board: Cell[][]): boolean {
  return findValidMovePair(board) !== null;
}

function buildLightningPath(r1: number, c1: number, r2: number, c2: number): string {
  const x1 = ((c1 + 0.5) / SIZE) * 100;
  const y1 = ((r1 + 0.5) / SIZE) * 100;
  const x2 = ((c2 + 0.5) / SIZE) * 100;
  const y2 = ((r2 + 0.5) / SIZE) * 100;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const mx1 = x1 + dx * 0.32 + (Math.random() - 0.5) * 6;
  const my1 = y1 + dy * 0.32 + (Math.random() - 0.5) * 6;
  const mx2 = x1 + dx * 0.68 + (Math.random() - 0.5) * 6;
  const my2 = y1 + dy * 0.68 + (Math.random() - 0.5) * 6;
  return `M ${x1} ${y1} L ${mx1} ${my1} L ${mx2} ${my2} L ${x2} ${y2}`;
}

const STORAGE_KEY = 'noor_caravan_progress_v1';

interface CaravanProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
  openPlayUnlocked?: boolean;
  openPlayBest?: number;
  openPlayGems?: number;
}

function loadProgress(): CaravanProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CaravanProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestScore: {} };
}

export const CaravanMatch: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const isAr = lang === 'ar';
  const [progress, setProgress] = useState<CaravanProgress>(loadProgress);
  const progressRef = useRef<CaravanProgress>(progress);
  progressRef.current = progress;
  const finalLevelId = CARAVAN_LEVELS[CARAVAN_LEVELS.length - 1].id;
  const isOpenUnlocked = isCaravanOpenPlayUnlocked(progress, finalLevelId);

  const [openPlay, setOpenPlay] = useState<boolean>(false);
  const openPlayRef = useRef<boolean>(false);
  openPlayRef.current = openPlay;
  const [openGemsSession, setOpenGemsSession] = useState<number>(0);

  const [levelIdx, setLevelIdx] = useState<number>(0);
  const level = CARAVAN_LEVELS[levelIdx];

  const [board, setBoard] = useState<Cell[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [invalidPair, setInvalidPair] = useState<string[]>([]);
  const [movesLeft, setMovesLeft] = useState<number>(CARAVAN_LEVELS[0].moves);
  const [score, setScore] = useState<number>(0);
  const [collected, setCollected] = useState<Record<number, number>>({});
  const [busy, setBusy] = useState<boolean>(false);
  const [bannerText, setBannerText] = useState<{ text: string; tone: 'combo' | 'line' | 'bomb' | 'star' | 'info' } | null>(null);
  const [effects, setEffects] = useState<VfxEffect[]>([]);
  const [shakeMode, setShakeMode] = useState<'none' | 'soft' | 'hard'>('none');
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [earnedStars, setEarnedStars] = useState<number>(0);
  const [showLevels, setShowLevels] = useState<boolean>(false);
  const [activeTool, setActiveTool] = useState<'none' | 'hammer' | 'rowbeam'>('none');
  const [hammerLeft, setHammerLeft] = useState<number>(2);
  const [rowBeamLeft, setRowBeamLeft] = useState<number>(1);
  const [hintPair, setHintPair] = useState<string[]>([]);
  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const registerTileRef = useCallback(
    (key: string, el: HTMLButtonElement | null, prevEl: HTMLButtonElement | null) => {
      if (el) {
        tileRefs.current[key] = el;
      } else if (prevEl && tileRefs.current[key] === prevEl) {
        delete tileRefs.current[key];
      }
    },
    []
  );
  const activeDragElsRef = useRef<{
    primary: HTMLButtonElement | null;
    neighbor: HTMLButtonElement | null;
  }>({ primary: null, neighbor: null });
  const dragRafRef = useRef<number>(0);
  const snapTimerRef = useRef<number>(0);
  const pendingDragPointRef = useRef<{ x: number; y: number } | null>(null);
  const dragStateRef = useRef<{
    r: number;
    c: number;
    pointerId: number;
    startX: number;
    startY: number;
    cellSize: number;
    axis: 'none' | 'x' | 'y';
    moved: boolean;
    swapped: boolean;
  } | null>(null);
  const suppressClickUntilRef = useRef<number>(0);
  const boardGridRef = useRef<HTMLDivElement | null>(null);
  const bannerTimerRef = useRef<number>(0);
  const hintTimerRef = useRef<number>(0);

  const saveProgress = useCallback((next: CaravanProgress) => {
    progressRef.current = next;
    setProgress(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const pushBanner = useCallback(
    (text: string, tone: 'combo' | 'line' | 'bomb' | 'star' | 'info', ms = 850) => {
      window.clearTimeout(bannerTimerRef.current);
      setBannerText({ text, tone });
      bannerTimerRef.current = window.setTimeout(() => setBannerText(null), ms);
    },
    []
  );

  const triggerShake = useCallback((mode: 'soft' | 'hard') => {
    setShakeMode('none');
    requestAnimationFrame(() => {
      setShakeMode(mode);
      window.setTimeout(() => setShakeMode('none'), mode === 'hard' ? 460 : 360);
    });
  }, []);

  const pushEffects = useCallback((items: VfxEffect[], ttl = 520) => {
    if (items.length === 0) return;
    setEffects((prev) => [...prev, ...items]);
    const ids = new Set(items.map((i) => i.id));
    window.setTimeout(() => {
      setEffects((prev) => prev.filter((e) => !ids.has(e.id)));
    }, ttl);
  }, []);

  const startOpenPlay = useCallback(
    (justUnlocked = false) => {
      openPlayRef.current = true;
      setOpenPlay(true);
      setOpenGemsSession(0);
      setBoard(createInitialBoard());
      setSelected(null);
      setInvalidPair([]);
      setMovesLeft(999);
      setScore(0);
      setCollected({});
      setBusy(false);
      setEffects([]);
      setShakeMode('none');
      setStatus('playing');
      setEarnedStars(0);
      setShowLevels(false);
      setActiveTool('none');
      setHammerLeft(2);
      setRowBeamLeft(1);
      setHintPair([]);
      window.clearTimeout(hintTimerRef.current);
      pushBanner(
        justUnlocked
          ? (isAr ? 'مبروك! انفتح وضع اللعب المفتوح — حركات لا نهائية!' : 'Unlocked! Open Play Mode — Unlimited Moves!')
          : (isAr ? 'وضع اللعب المفتوح نشط!' : 'Open Play Mode Active!'),
        'star',
        justUnlocked ? 2800 : 1200
      );
    },
    [isAr, pushBanner]
  );

  const startLevel = useCallback((idx: number) => {
    const lvl = CARAVAN_LEVELS[idx];
    openPlayRef.current = false;
    setOpenPlay(false);
    setLevelIdx(idx);
    setBoard(createInitialBoard());
    setSelected(null);
    setInvalidPair([]);
    setMovesLeft(lvl.moves);
    setScore(0);
    setCollected({});
    setBusy(false);
    setBannerText(null);
    setEffects([]);
    setShakeMode('none');
    setStatus('playing');
    setEarnedStars(0);
    setShowLevels(false);
    setActiveTool('none');
    setHammerLeft(2);
    setRowBeamLeft(1);
    setHintPair([]);
    window.clearTimeout(hintTimerRef.current);
  }, []);

  const checkOutcome = useCallback(
    (prevScore: number, nextScore: number, nextCollected: Record<number, number>, nextMoves: number, gemsDelta = 0) => {
      if (openPlayRef.current) {
        const cur = progressRef.current;
        const nextBest = Math.max(cur.openPlayBest || 0, nextScore);
        const nextGems = (cur.openPlayGems || 0) + gemsDelta;
        if (nextBest !== (cur.openPlayBest || 0) || gemsDelta > 0) {
          saveProgress({
            ...cur,
            openPlayUnlocked: true,
            openPlayBest: nextBest,
            openPlayGems: nextGems,
          });
        }
        if (gemsDelta > 0) setOpenGemsSession((g) => g + gemsDelta);
        const crossed = countCrossedMilestones(prevScore, nextScore);
        if (crossed > 0) {
          const rewardXp = crossed * OPEN_PLAY_MILESTONE_XP;
          addXp(rewardXp);
          playSound('success');
          pushBanner(
            isAr ? `إنجاز جديد في اللعب المفتوح! +${rewardXp} XP` : `Open Play Milestone! +${rewardXp} XP`,
            'star',
            1800
          );
          triggerFact();
        }
        return;
      }

      const g1Done = (nextCollected[level.targetGem] || 0) >= level.targetCount;
      const g2Done =
        level.secondGem === undefined ||
        (nextCollected[level.secondGem] || 0) >= (level.secondCount || 0);
      if (g1Done && g2Done) {
        const bonus = nextMoves * 120;
        const total = nextScore + bonus;
        setScore(total);
        const stars =
          total >= level.targetScore * 1.4 ? 3 : total >= level.targetScore ? 2 : 1;
        setEarnedStars(stars);
        playSound('success');
        const isFinal = levelIdx === CARAVAN_LEVELS.length - 1;
        const cur = progressRef.current;
        saveProgress({
          ...cur,
          stars: { ...cur.stars, [level.id]: Math.max(cur.stars[level.id] || 0, stars) },
          bestScore: { ...cur.bestScore, [level.id]: Math.max(cur.bestScore[level.id] || 0, total) },
          openPlayUnlocked: cur.openPlayUnlocked || isFinal,
        });
        addXp(level.xp);
        triggerFact();
        if (isFinal) {
          startOpenPlay(true);
        } else {
          setStatus('won');
        }
      } else if (nextMoves <= 0) {
        setStatus('lost');
        playSound('error');
      }
    },
    [level, levelIdx, isAr, addXp, triggerFact, saveProgress, startOpenPlay, pushBanner]
  );

  const ensurePlayableBoard = useCallback(
    (current: Cell[][]) => {
      if (!hasValidMove(current)) {
        const fresh = createInitialBoard();
        setBoard(fresh);
        pushBanner(isAr ? 'خلط تلقائي للكنوز!' : 'Auto Reshuffle!', 'info', 950);
        playSound('chime');
        return fresh;
      }
      return current;
    },
    [isAr, pushBanner]
  );

  const resolveBoard = useCallback(
    async (
      initialBoard: Cell[][],
      initialScore: number,
      initialCollected: Record<number, number>,
      nextMoves: number,
      preferredSwap?: [number, number],
      preSwapScore = initialScore,
      preGemsCleared = 0
    ) => {
      let current: Cell[][] = initialBoard.map((row) => row.map((c) => ({ ...c, isNew: false })));
      let totalScore = initialScore;
      let totalGemsCleared = preGemsCleared;
      const nextColl = { ...initialCollected };
      let chain = 0;

      while (true) {
        const groups = findMatches(current);
        if (groups.length === 0) break;
        chain++;

        const toClear = new Set<string>();
        const spawns: Array<{ r: number; c: number; type: GemType; special: SpecialType }> = [];
        const spawnKeys = new Set<string>();
        const waveEffects: VfxEffect[] = [];

        // Detect T / L intersections (cell belongs to BOTH horizontal and vertical group of same type)
        const hMap = new Map<string, MatchGroup>();
        const vMap = new Map<string, MatchGroup>();
        groups.forEach((g) => {
          g.cells.forEach(([r, c]) => {
            const k = `${r},${c}`;
            if (g.dir === 'h') hMap.set(k, g);
            else vMap.set(k, g);
          });
        });

        const consumedGroups = new Set<MatchGroup>();
        for (const [key, hg] of hMap.entries()) {
          const vg = vMap.get(key);
          if (vg && hg.type === vg.type && !spawnKeys.has(key)) {
            const [r, c] = key.split(',').map(Number);
            spawns.push({ r, c, type: hg.type, special: 'bomb' });
            spawnKeys.add(key);
            consumedGroups.add(hg);
            consumedGroups.add(vg);
            waveEffects.push({ id: vfxCounter++, kind: 'forge', r, c, tier: 'bomb' });
            waveEffects.push({ id: vfxCounter++, kind: 'nova', r, c });
            pushBanner(isAr ? 'قنبلة نوفا 3×3!' : 'NOVA BOMB 3×3!', 'bomb', 950);
            triggerShake('hard');
            playSound('success');
          }
        }

        // Handle remaining groups (3 / 4 / 5+)
        let forgedStar = false;
        let forgedLine = false;
        const activePref = preferredSwap;
        groups.forEach((g) => {
          g.cells.forEach(([r, c]) => toClear.add(`${r},${c}`));
          if (consumedGroups.has(g)) return;

          if (g.cells.length >= 5) {
            const pref =
              activePref && g.cells.find(([r, c]) => r === activePref[0] && c === activePref[1]);
            const [r, c] = pref || g.cells[Math.floor(g.cells.length / 2)];
            const sk = `${r},${c}`;
            if (!spawnKeys.has(sk)) {
              spawns.push({ r, c, type: g.type, special: 'star' });
              spawnKeys.add(sk);
              forgedStar = true;
              waveEffects.push({ id: vfxCounter++, kind: 'forge', r, c, tier: 'star' });
              waveEffects.push({ id: vfxCounter++, kind: 'flash', color: 'rgba(253,224,71,0.45)' });
            }
          } else if (g.cells.length === 4) {
            const pref =
              activePref && g.cells.find(([r, c]) => r === activePref[0] && c === activePref[1]);
            const [r, c] = pref || g.cells[1];
            const sk = `${r},${c}`;
            if (!spawnKeys.has(sk)) {
              const dirSpecial: SpecialType = g.dir === 'h' ? 'row' : 'col';
              spawns.push({ r, c, type: g.type, special: dirSpecial });
              spawnKeys.add(sk);
              forgedLine = true;
              waveEffects.push({ id: vfxCounter++, kind: 'forge', r, c, tier: dirSpecial });
              if (dirSpecial === 'row') {
                waveEffects.push({ id: vfxCounter++, kind: 'beam-h', r, color: GEM_META[g.type].color });
              } else {
                waveEffects.push({ id: vfxCounter++, kind: 'beam-v', c, color: GEM_META[g.type].color });
              }
            }
          }
        });

        preferredSwap = undefined;

        if (forgedStar) {
          pushBanner(isAr ? 'نجمة القافلة الخارقة!' : 'STARBURST FORGED!', 'star', 1000);
          triggerShake('hard');
          playSound('success');
        } else if (forgedLine) {
          pushBanner(isAr ? 'شعاع ليزر!' : 'LINE BLAST!', 'line', 850);
          triggerShake('soft');
          playSound('match');
        } else if (chain >= 2) {
          pushBanner(`${isAr ? 'سلسلة' : 'COMBO'} ×${chain}!`, 'combo', 780);
          playSound('match');
        } else {
          playSound('coin');
        }

        // Trigger special chain reactions inside toClear
        const triggeredSpecials = new Set<string>();
        const queue = Array.from(toClear);
        while (queue.length > 0) {
          const key = queue.shift()!;
          if (triggeredSpecials.has(key)) continue;
          const [r, c] = key.split(',').map(Number);
          const sp = current[r][c].special;
          if (sp === 'row') {
            triggeredSpecials.add(key);
            waveEffects.push({ id: vfxCounter++, kind: 'beam-h', r, color: GEM_META[current[r][c].type].color });
            triggerShake('soft');
            for (let cc = 0; cc < SIZE; cc++) {
              const nk = `${r},${cc}`;
              if (!toClear.has(nk)) {
                toClear.add(nk);
                queue.push(nk);
              }
            }
          } else if (sp === 'col') {
            triggeredSpecials.add(key);
            waveEffects.push({ id: vfxCounter++, kind: 'beam-v', c, color: GEM_META[current[r][c].type].color });
            triggerShake('soft');
            for (let rr = 0; rr < SIZE; rr++) {
              const nk = `${rr},${c}`;
              if (!toClear.has(nk)) {
                toClear.add(nk);
                queue.push(nk);
              }
            }
          } else if (sp === 'bomb') {
            triggeredSpecials.add(key);
            waveEffects.push({ id: vfxCounter++, kind: 'nova', r, c, big: true });
            triggerShake('hard');
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                const rr = r + dr;
                const cc = c + dc;
                if (rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE) {
                  const nk = `${rr},${cc}`;
                  if (!toClear.has(nk)) {
                    toClear.add(nk);
                    queue.push(nk);
                  }
                }
              }
            }
          }
        }

        // Spark pop on every cleared gem (capped nicely so performance stays silky)
        let sparkCount = 0;
        toClear.forEach((key) => {
          const [r, c] = key.split(',').map(Number);
          const t = current[r][c].type;
          nextColl[t] = (nextColl[t] || 0) + 1;
          if (sparkCount < 24) {
            waveEffects.push({ id: vfxCounter++, kind: 'spark', r, c, color: GEM_META[t].color });
            sparkCount++;
          }
        });

        pushEffects(waveEffects, 540);
        totalGemsCleared += toClear.size;
        totalScore += toClear.size * (35 + (forgedStar ? 20 : forgedLine ? 12 : 0)) * chain;
        setScore(totalScore);
        setCollected({ ...nextColl });

        // Gravity collapse
        const spawnMap = new Map(spawns.map((s) => [`${s.r},${s.c}`, s]));
        for (let c = 0; c < SIZE; c++) {
          const kept: Cell[] = [];
          for (let r = SIZE - 1; r >= 0; r--) {
            const key = `${r},${c}`;
            if (!toClear.has(key)) {
              kept.push(current[r][c]);
            } else if (spawnMap.has(key)) {
              const sp = spawnMap.get(key)!;
              kept.push({ id: uidCounter++, type: sp.type, special: sp.special, isNew: true });
            }
          }
          while (kept.length < SIZE) {
            kept.push({ id: uidCounter++, type: randomGem(), special: 'none', isNew: true });
          }
          for (let r = SIZE - 1; r >= 0; r--) {
            current[r][c] = kept[SIZE - 1 - r];
          }
        }

        setBoard(current.map((row) => row.map((c) => ({ ...c }))));
        await new Promise((res) => window.setTimeout(res, 250));
        if (chain > 12) break;
      }

      current = ensurePlayableBoard(current);
      setBusy(false);
      checkOutcome(preSwapScore, totalScore, nextColl, nextMoves, totalGemsCleared);
    },
    [isAr, checkOutcome, ensurePlayableBoard, pushBanner, pushEffects, triggerShake]
  );

  const trySwap = useCallback(
    async (r1: number, c1: number, r2: number, c2: number) => {
      if (busy || status !== 'playing') return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
      setBusy(true);
      setSelected(null);
      setHintPair([]);
      setActiveTool('none');
      window.clearTimeout(hintTimerRef.current);

      const copy: Cell[][] = board.map((row) => row.map((c) => ({ ...c, isNew: false })));
      const a = copy[r1][c1];
      const b = copy[r2][c2];

      const isSpecialCombo = a.special !== 'none' && b.special !== 'none';

      // Case 1: Dual Starburst = Grand Supernova (clears entire 8x8 board!)
      if (a.special === 'star' && b.special === 'star') {
        const nextMoves = openPlayRef.current ? movesLeft : movesLeft - 1;
        if (!openPlayRef.current) setMovesLeft(nextMoves);
        playSound('success');
        triggerShake('hard');
        pushBanner(isAr ? 'سوبر نوفا شاملة!' : 'GRAND SUPERNOVA!', 'star', 1200);
        const fx: VfxEffect[] = [
          { id: vfxCounter++, kind: 'flash', color: 'rgba(255,255,255,0.75)' },
          { id: vfxCounter++, kind: 'nova', r: r1, c: c1, big: true },
        ];
        const nextColl = { ...collected };
        for (let r = 0; r < SIZE; r++) {
          for (let c = 0; c < SIZE; c++) {
            nextColl[copy[r][c].type] = (nextColl[copy[r][c].type] || 0) + 1;
            if ((r + c) % 3 === 0) {
              fx.push({ id: vfxCounter++, kind: 'lightning', r1, c1, r2: r, c2: c, color: '#fde047' });
            }
            copy[r][c] = { id: uidCounter++, type: randomGem(), special: 'none', isNew: true };
          }
        }
        pushEffects(fx, 620);
        const nextScore = score + 64 * 75;
        setBoard(copy);
        setScore(nextScore);
        setCollected(nextColl);
        await new Promise((res) => window.setTimeout(res, 320));
        await resolveBoard(copy, nextScore, nextColl, nextMoves, undefined, score, 64);
        return;
      }

      // Case 2: Starburst + Any Gem (Lightning Arcs to every gem of that color!)
      if (a.special === 'star' || b.special === 'star') {
        const starR = a.special === 'star' ? r1 : r2;
        const starC = a.special === 'star' ? c1 : c2;
        const other = a.special === 'star' ? b : a;
        const targetType = other.type;
        const nextMoves = openPlayRef.current ? movesLeft : movesLeft - 1;
        if (!openPlayRef.current) setMovesLeft(nextMoves);
        playSound('success');
        triggerShake('hard');
        pushBanner(isAr ? 'عاصفة النجوم!' : 'STARBURST STORM!', 'star', 1050);

        const nextColl = { ...collected };
        const fx: VfxEffect[] = [
          { id: vfxCounter++, kind: 'flash', color: GEM_META[targetType].ring },
          { id: vfxCounter++, kind: 'nova', r: starR, c: starC, big: true },
        ];
        const toWipe = new Set<string>([`${r1},${c1}`, `${r2},${c2}`]);
        for (let r = 0; r < SIZE; r++) {
          for (let c = 0; c < SIZE; c++) {
            if (copy[r][c].type === targetType) {
              toWipe.add(`${r},${c}`);
              fx.push({
                id: vfxCounter++,
                kind: 'lightning',
                r1: starR,
                c1: starC,
                r2: r,
                c2: c,
                color: GEM_META[targetType].color,
              });
              fx.push({ id: vfxCounter++, kind: 'spark', r, c, color: GEM_META[targetType].color });
              if (other.special === 'bomb') {
                fx.push({ id: vfxCounter++, kind: 'nova', r, c });
                for (let dr = -1; dr <= 1; dr++) {
                  for (let dc = -1; dc <= 1; dc++) {
                    if (r + dr >= 0 && r + dr < SIZE && c + dc >= 0 && c + dc < SIZE) {
                      toWipe.add(`${r + dr},${c + dc}`);
                    }
                  }
                }
              } else if (other.special === 'row') {
                fx.push({ id: vfxCounter++, kind: 'beam-h', r, color: GEM_META[targetType].color });
                for (let cc = 0; cc < SIZE; cc++) toWipe.add(`${r},${cc}`);
              } else if (other.special === 'col') {
                fx.push({ id: vfxCounter++, kind: 'beam-v', c, color: GEM_META[targetType].color });
                for (let rr = 0; rr < SIZE; rr++) toWipe.add(`${rr},${c}`);
              }
            }
          }
        }
        pushEffects(fx, 620);

        toWipe.forEach((k) => {
          const [rr, cc] = k.split(',').map(Number);
          nextColl[copy[rr][cc].type] = (nextColl[copy[rr][cc].type] || 0) + 1;
          copy[rr][cc] = { id: uidCounter++, type: randomGem(), special: 'none', isNew: true };
        });

        const nextScore = score + toWipe.size * 68;
        setBoard(copy);
        setScore(nextScore);
        setCollected(nextColl);
        await new Promise((res) => window.setTimeout(res, 300));
        await resolveBoard(copy, nextScore, nextColl, nextMoves, undefined, score, toWipe.size);
        return;
      }

      // Case 3: Bomb + Bomb (5×5 Mega Nova) or Bomb + Row/Col (Triple Cross!) or Row/Col + Row/Col (Cross!)
      if (isSpecialCombo) {
        const nextMoves = openPlayRef.current ? movesLeft : movesLeft - 1;
        if (!openPlayRef.current) setMovesLeft(nextMoves);
        const toWipe = new Set<string>([`${r1},${c1}`, `${r2},${c2}`]);
        const fx: VfxEffect[] = [];

        if (a.special === 'bomb' && b.special === 'bomb') {
          pushBanner(isAr ? 'انفجار 5×5 ضخم!' : 'MEGA NOVA 5×5!', 'bomb', 1100);
          triggerShake('hard');
          playSound('success');
          fx.push({ id: vfxCounter++, kind: 'nova', r: r2, c: c2, big: true });
          fx.push({ id: vfxCounter++, kind: 'flash', color: 'rgba(251,146,60,0.45)' });
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              const rr = r2 + dr;
              const cc = c2 + dc;
              if (rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE) toWipe.add(`${rr},${cc}`);
            }
          }
        } else if (a.special === 'bomb' || b.special === 'bomb') {
          pushBanner(isAr ? 'صليب النور الثلاثي!' : 'TRIPLE CROSS BLAST!', 'bomb', 1050);
          triggerShake('hard');
          playSound('success');
          for (let d = -1; d <= 1; d++) {
            const rr = r2 + d;
            const cc = c2 + d;
            if (rr >= 0 && rr < SIZE) {
              fx.push({ id: vfxCounter++, kind: 'beam-h', r: rr, color: '#fb923c' });
              for (let x = 0; x < SIZE; x++) toWipe.add(`${rr},${x}`);
            }
            if (cc >= 0 && cc < SIZE) {
              fx.push({ id: vfxCounter++, kind: 'beam-v', c: cc, color: '#fb923c' });
              for (let y = 0; y < SIZE; y++) toWipe.add(`${y},${cc}`);
            }
          }
        } else {
          pushBanner(isAr ? 'انفجار متقاطع!' : 'CROSS LASER!', 'line', 900);
          triggerShake('soft');
          playSound('match');
          fx.push({ id: vfxCounter++, kind: 'beam-h', r: r2, color: '#fde047' });
          fx.push({ id: vfxCounter++, kind: 'beam-v', c: c2, color: '#fde047' });
          for (let x = 0; x < SIZE; x++) toWipe.add(`${r2},${x}`);
          for (let y = 0; y < SIZE; y++) toWipe.add(`${y},${c2}`);
        }

        const nextColl = { ...collected };
        toWipe.forEach((k) => {
          const [rr, cc] = k.split(',').map(Number);
          nextColl[copy[rr][cc].type] = (nextColl[copy[rr][cc].type] || 0) + 1;
          fx.push({ id: vfxCounter++, kind: 'spark', r: rr, c: cc, color: GEM_META[copy[rr][cc].type].color });
        });
        pushEffects(fx, 560);

        for (let c = 0; c < SIZE; c++) {
          const kept: Cell[] = [];
          for (let r = SIZE - 1; r >= 0; r--) {
            if (!toWipe.has(`${r},${c}`)) kept.push(copy[r][c]);
          }
          while (kept.length < SIZE) kept.push({ id: uidCounter++, type: randomGem(), special: 'none', isNew: true });
          for (let r = SIZE - 1; r >= 0; r--) copy[r][c] = kept[SIZE - 1 - r];
        }

        const nextScore = score + toWipe.size * 58;
        setBoard(copy);
        setScore(nextScore);
        setCollected(nextColl);
        await new Promise((res) => window.setTimeout(res, 260));
        await resolveBoard(copy, nextScore, nextColl, nextMoves, undefined, score, toWipe.size);
        return;
      }

      // Normal swap
      copy[r1][c1] = b;
      copy[r2][c2] = a;
      const matches = findMatches(copy);
      if (matches.length === 0) {
        playSound('error');
        setInvalidPair([`${r1},${c1}`, `${r2},${c2}`]);
        window.setTimeout(() => setInvalidPair([]), 320);
        setBusy(false);
        return;
      }
      const nextMoves = openPlayRef.current ? movesLeft : movesLeft - 1;
      if (!openPlayRef.current) setMovesLeft(nextMoves);
      setBoard(copy);
      await new Promise((res) => window.setTimeout(res, 110));
      await resolveBoard(copy, score, collected, nextMoves, [r2, c2], score, 0);
    },
    [busy, status, board, movesLeft, collected, score, isAr, resolveBoard, pushBanner, pushEffects, triggerShake]
  );

  const handleCellClick = async (r: number, c: number) => {
    if (busy || status !== 'playing') return;

    // Interactive Tool 1: Light Hammer (free single-gem shatter)
    if (activeTool === 'hammer' && hammerLeft > 0) {
      setBusy(true);
      setSelected(null);
      setHintPair([]);
      setActiveTool('none');
      setHammerLeft((prev) => Math.max(0, prev - 1));

      const copy: Cell[][] = board.map((row) => row.map((cell) => ({ ...cell, isNew: false })));
      const target = copy[r][c];
      const nextColl = { ...collected };
      nextColl[target.type] = (nextColl[target.type] || 0) + 1;
      const fx: VfxEffect[] = [
        { id: vfxCounter++, kind: 'nova', r, c },
        { id: vfxCounter++, kind: 'spark', r, c, color: GEM_META[target.type].color },
        { id: vfxCounter++, kind: 'flash', color: 'rgba(252,202,102,0.28)' },
      ];
      playSound('match');
      triggerShake('soft');
      pushBanner(isAr ? 'ضربة مطرقة النور!' : 'LIGHT HAMMER STRIKE!', 'line', 900);
      pushEffects(fx, 560);

      for (let rr = r; rr > 0; rr--) {
        copy[rr][c] = copy[rr - 1][c];
      }
      copy[0][c] = { id: uidCounter++, type: randomGem(), special: 'none', isNew: true };

      const nextScore = score + 85;
      setBoard(copy);
      setScore(nextScore);
      setCollected(nextColl);
      await new Promise((res) => window.setTimeout(res, 220));
      await resolveBoard(copy, nextScore, nextColl, movesLeft, undefined, score, 1);
      return;
    }

    // Interactive Tool 2: Row Beam (free full-row laser sweep)
    if (activeTool === 'rowbeam' && rowBeamLeft > 0) {
      setBusy(true);
      setSelected(null);
      setHintPair([]);
      setActiveTool('none');
      setRowBeamLeft((prev) => Math.max(0, prev - 1));

      const copy: Cell[][] = board.map((row) => row.map((cell) => ({ ...cell, isNew: false })));
      const nextColl = { ...collected };
      const fx: VfxEffect[] = [
        { id: vfxCounter++, kind: 'beam-h', r, color: '#38bdf8' },
        { id: vfxCounter++, kind: 'flash', color: 'rgba(56,189,248,0.25)' },
      ];
      for (let cc = 0; cc < SIZE; cc++) {
        const gType = copy[r][cc].type;
        nextColl[gType] = (nextColl[gType] || 0) + 1;
        fx.push({ id: vfxCounter++, kind: 'spark', r, c: cc, color: GEM_META[gType].color });
      }
      playSound('success');
      triggerShake('hard');
      pushBanner(isAr ? 'شعاع الصف المضيء!' : 'ROW BEAM BLAST!', 'star', 1050);
      pushEffects(fx, 620);

      for (let cc = 0; cc < SIZE; cc++) {
        for (let rr = r; rr > 0; rr--) {
          copy[rr][cc] = copy[rr - 1][cc];
        }
        copy[0][cc] = { id: uidCounter++, type: randomGem(), special: 'none', isNew: true };
      }

      const nextScore = score + SIZE * 55;
      setBoard(copy);
      setScore(nextScore);
      setCollected(nextColl);
      await new Promise((res) => window.setTimeout(res, 260));
      await resolveBoard(copy, nextScore, nextColl, movesLeft, undefined, score, SIZE);
      return;
    }

    if (performance.now() < suppressClickUntilRef.current) {
      suppressClickUntilRef.current = 0;
      return;
    }

    if (!selected) {
      playSound('click');
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      trySwap(sr, sc, r, c);
    } else {
      playSound('click');
      setSelected([r, c]);
    }
  };

  const clearDragClasses = (el: HTMLButtonElement | null) => {
    if (!el) return;
    el.classList.remove('cm-tile-dragging', 'cm-tile-neighbor', 'cm-tile-snapback');
    el.style.transform = '';
  };

  const clearDragStyles = useCallback((animateSnapBack = false) => {
    window.clearTimeout(snapTimerRef.current);
    const els = activeDragElsRef.current;
    const primary = els.primary;
    const neighbor = els.neighbor;
    els.primary = null;
    els.neighbor = null;

    if (animateSnapBack && (primary || neighbor)) {
      for (const el of [primary, neighbor]) {
        if (!el) continue;
        el.classList.remove('cm-tile-dragging', 'cm-tile-neighbor');
        el.classList.add('cm-tile-snapback');
        el.style.transform = 'translate3d(0px, 0px, 0)';
      }
      snapTimerRef.current = window.setTimeout(() => {
        clearDragClasses(primary);
        clearDragClasses(neighbor);
      }, 190);
      return;
    }

    clearDragClasses(primary);
    clearDragClasses(neighbor);
  }, []);

  const resetDrag = useCallback(
    (animateSnapBack = false) => {
      if (dragRafRef.current) {
        cancelAnimationFrame(dragRafRef.current);
        dragRafRef.current = 0;
      }
      pendingDragPointRef.current = null;
      dragStateRef.current = null;
      clearDragStyles(animateSnapBack);
    },
    [clearDragStyles]
  );

  const applyDragTransform = useCallback(
    (
      r: number,
      c: number,
      dx: number,
      dy: number,
      nr: number | null,
      nc: number | null,
      ndx: number,
      ndy: number
    ) => {
      const primaryEl = tileRefs.current[`${r},${c}`] || null;
      const neighborEl = nr !== null && nc !== null ? tileRefs.current[`${nr},${nc}`] || null : null;
      const els = activeDragElsRef.current;

      if (els.neighbor && els.neighbor !== neighborEl) {
        clearDragClasses(els.neighbor);
      }
      if (els.primary && els.primary !== primaryEl) {
        clearDragClasses(els.primary);
      }

      els.primary = primaryEl;
      els.neighbor = neighborEl;

      if (primaryEl) {
        primaryEl.classList.remove('cm-tile-snapback');
        primaryEl.classList.add('cm-tile-dragging');
        primaryEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1.08)`;
      }
      if (neighborEl) {
        neighborEl.classList.remove('cm-tile-snapback');
        neighborEl.classList.add('cm-tile-neighbor');
        neighborEl.style.transform = `translate3d(${ndx.toFixed(1)}px, ${ndy.toFixed(1)}px, 0)`;
      }
    },
    []
  );

  const busyRef = useRef(busy);
  busyRef.current = busy;
  const statusRef = useRef(status);
  statusRef.current = status;
  const activeToolRef = useRef(activeTool);
  activeToolRef.current = activeTool;
  const trySwapRef = useRef(trySwap);
  trySwapRef.current = trySwap;
  const handleCellClickRef = useRef(handleCellClick);
  handleCellClickRef.current = handleCellClick;

  const stableCellClick = useCallback((r: number, c: number) => {
    void handleCellClickRef.current(r, c);
  }, []);

  const flushDragFrame = useCallback(() => {
    dragRafRef.current = 0;
    const d = dragStateRef.current;
    const pt = pendingDragPointRef.current;
    pendingDragPointRef.current = null;
    if (!d || !pt || d.swapped || busyRef.current || statusRef.current !== 'playing') return;

    const step = computeCaravanDragStep({
      rawDx: pt.x - d.startX,
      rawDy: pt.y - d.startY,
      prevAxis: d.axis,
      row: d.r,
      col: d.c,
      cellSize: d.cellSize,
      boardSize: SIZE,
    });

    if (step.axis === 'none') return;
    d.moved = true;
    d.axis = step.axis;

    if (step.shouldSwap && step.neighborRow !== null && step.neighborCol !== null) {
      d.swapped = true;
      suppressClickUntilRef.current = performance.now() + 260;
      const pointerId = d.pointerId;
      const r1 = d.r;
      const c1 = d.c;
      const nr = step.neighborRow;
      const nc = step.neighborCol;
      try {
        if (boardGridRef.current?.hasPointerCapture(pointerId)) {
          boardGridRef.current.releasePointerCapture(pointerId);
        }
      } catch {
        // ignore
      }
      resetDrag(false);
      setSelected(null);
      void trySwapRef.current(r1, c1, nr, nc);
      return;
    }

    applyDragTransform(
      d.r,
      d.c,
      step.dx,
      step.dy,
      step.neighborRow,
      step.neighborCol,
      step.neighborDx,
      step.neighborDy
    );
  }, [applyDragTransform, resetDrag]);

  const handleTilePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, r: number, c: number) => {
      if (activeToolRef.current !== 'none' || busyRef.current || statusRef.current !== 'playing') return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      suppressClickUntilRef.current = 0;
      window.clearTimeout(snapTimerRef.current);

      const gridRect = boardGridRef.current?.getBoundingClientRect();
      const cellSize = gridRect
        ? Math.max(28, gridRect.width / SIZE)
        : Math.max(28, e.currentTarget.offsetWidth || 48);

      dragStateRef.current = {
        r,
        c,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        cellSize,
        axis: 'none',
        moved: false,
        swapped: false,
      };
      try {
        boardGridRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // ignore if capture unsupported
      }
    },
    []
  );

  const handleBoardPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragStateRef.current;
      if (!d || d.pointerId !== e.pointerId || d.swapped || busyRef.current || statusRef.current !== 'playing') return;
      e.preventDefault();
      pendingDragPointRef.current = { x: e.clientX, y: e.clientY };
      if (!dragRafRef.current) {
        dragRafRef.current = requestAnimationFrame(flushDragFrame);
      }
    },
    [flushDragFrame]
  );

  const handleBoardPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragStateRef.current;
      if (!d || d.pointerId !== e.pointerId) return;
      const didMove = d.moved;
      const didSwap = d.swapped;
      const r = d.r;
      const c = d.c;
      if (didMove || didSwap) {
        suppressClickUntilRef.current = performance.now() + 260;
      }
      try {
        if (boardGridRef.current?.hasPointerCapture(e.pointerId)) {
          boardGridRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      resetDrag(didMove && !didSwap);
      // Since pointerdown called preventDefault() for silky touch drag, handle tap selection cleanly on pointerup
      if (!didMove && !didSwap && e.type === 'pointerup' && activeToolRef.current === 'none') {
        suppressClickUntilRef.current = performance.now() + 260;
        void handleCellClickRef.current(r, c);
      }
    },
    [resetDrag]
  );

  useEffect(() => {
    const clearDrag = () => resetDrag(false);
    const onVisChange = () => {
      if (document.hidden) resetDrag(false);
    };
    window.addEventListener('pointercancel', clearDrag);
    window.addEventListener('blur', clearDrag);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('pointercancel', clearDrag);
      window.removeEventListener('blur', clearDrag);
      document.removeEventListener('visibilitychange', onVisChange);
      if (dragRafRef.current) cancelAnimationFrame(dragRafRef.current);
      window.clearTimeout(snapTimerRef.current);
      window.clearTimeout(hintTimerRef.current);
    };
  }, [resetDrag]);

  const handleHint = () => {
    if (busy || status !== 'playing') return;
    setActiveTool('none');
    const pair = findValidMovePair(board.map((row) => [...row]));
    if (!pair) {
      handleShuffle();
      return;
    }
    playSound('chime');
    const [[r1, c1], [r2, c2]] = pair;
    setHintPair([`${r1},${c1}`, `${r2},${c2}`]);
    pushBanner(isAr ? 'هذا أفضل تبديل متاح!' : 'Suggested swap highlighted!', 'info', 2200);
    window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setHintPair([]), 3200);
  };

  const handleShuffle = () => {
    if (busy || status !== 'playing') return;
    playSound('chime');
    setBoard(createInitialBoard());
    setSelected(null);
    setHintPair([]);
    setActiveTool('none');
    window.clearTimeout(hintTimerRef.current);
    pushBanner(isAr ? 'تم خلط الكنوز' : 'Board Shuffled', 'info', 700);
  };

  const totalStars = useMemo(
    () => Object.values(progress.stars).reduce((a, b) => a + b, 0),
    [progress.stars]
  );

  const milestone = computeOpenPlayMilestone(score);
  const g1 = collected[level.targetGem] || 0;
  const g2 = level.secondGem !== undefined ? collected[level.secondGem] || 0 : 0;

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#140e29] via-[#261942] to-[#121024] text-[#f8f3e6] flex flex-col relative overflow-x-hidden"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <GemDefs />

      {/* Header */}
      <header className="relative z-30 border-b border-[#fcca66]/25 bg-black/30 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playSound('click');
                navigate('/');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={16} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#f472b6] via-[#c026d3] to-[#f59e0b] text-white flex items-center justify-center shadow-lg">
                <Icon name="auto_awesome" size={20} />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold leading-tight text-[#fcca66]">
                  {isAr ? 'دروب القافلة' : 'Caravan Match'}
                </h1>
                <p className="text-[11px] text-white/70">
                  {openPlay
                    ? isAr
                      ? `وضع اللعب المفتوح · أعلى نتيجة: ${(progress.openPlayBest || 0).toLocaleString()}`
                      : `Open Play Mode · Best: ${(progress.openPlayBest || 0).toLocaleString()}`
                    : isAr
                      ? `${Object.keys(progress.stars).length}/${CARAVAN_LEVELS.length} مرحلة · ${totalStars} نجمة`
                      : `${Object.keys(progress.stars).length}/${CARAVAN_LEVELS.length} levels · ${totalStars} stars`}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {isOpenUnlocked && (
              <button
                onClick={() => {
                  playSound('click');
                  if (openPlay) startLevel(levelIdx);
                  else startOpenPlay(false);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  openPlay
                    ? 'bg-[#5eead4] text-[#042f2e] border-[#99f6e4]'
                    : 'bg-[#5eead4]/20 hover:bg-[#5eead4]/30 border-[#5eead4]/50 text-[#5eead4]'
                }`}
              >
                <Icon name="explore" size={15} />
                <span>{openPlay ? (isAr ? 'العودة للمراحل' : 'Levels Mode') : (isAr ? 'اللعب المفتوح' : 'Open Play')}</span>
              </button>
            )}
            <button
              onClick={() => {
                playSound('click');
                setShowLevels(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fcca66]/20 hover:bg-[#fcca66]/30 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold cursor-pointer"
            >
              <Icon name="layers" size={15} />
              <span>{isAr ? `المراحل (${CARAVAN_LEVELS.length})` : `Levels (${CARAVAN_LEVELS.length})`}</span>
            </button>
            <button
              onClick={toggleSound}
              aria-label="Toggle sound"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button
              onClick={toggleLang}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
            >
              {isAr ? 'EN' : 'AR'}
            </button>
          </div>

          <MobileMenuDropdown
            ariaLabel={isAr ? 'قائمة الخيارات' : 'Options Menu'}
            buttonClassName="bg-white/10 hover:bg-white/20 border-[#fcca66]/35 text-[#fcca66]"
            panelClassName="bg-[#1b122c]/95 border-[#fcca66]/45 text-white"
          >
            {(close) => (
              <div className="space-y-2">
                {isOpenUnlocked && (
                  <button
                    onClick={() => {
                      playSound('click');
                      if (openPlay) startLevel(levelIdx);
                      else startOpenPlay(false);
                      close();
                    }}
                    className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      openPlay
                        ? 'bg-[#5eead4] text-[#042f2e] border-[#99f6e4]'
                        : 'bg-[#5eead4]/20 border-[#5eead4]/50 text-[#5eead4]'
                    }`}
                  >
                    <Icon name="explore" size={16} />
                    <span>{openPlay ? (isAr ? 'العودة للمراحل' : 'Levels Mode') : (isAr ? 'اللعب المفتوح' : 'Open Play')}</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    playSound('click');
                    setShowLevels(true);
                    close();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#fcca66]/20 border border-[#fcca66]/40 text-[#fcca66] text-xs font-bold cursor-pointer"
                >
                  <Icon name="layers" size={16} />
                  <span>{isAr ? `المراحل (${CARAVAN_LEVELS.length})` : `Levels (${CARAVAN_LEVELS.length})`}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      toggleSound();
                      playSound('click');
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
                    <span>{soundEnabled ? (isAr ? 'الصوت' : 'Sound') : (isAr ? 'مكتوم' : 'Muted')}</span>
                  </button>
                  <button
                    onClick={() => {
                      toggleLang();
                      close();
                    }}
                    className="flex items-center justify-center px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    {isAr ? 'EN' : 'AR'}
                  </button>
                </div>
              </div>
            )}
          </MobileMenuDropdown>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-3 sm:px-4 py-4 flex flex-col items-center gap-3">
        {/* Goal Header */}
        <div className="w-full rounded-2xl bg-black/40 border border-[#fcca66]/30 backdrop-blur-md p-3.5 flex flex-wrap items-center justify-between gap-3">
          {openPlay ? (
            <>
              <div className="min-w-[160px] flex-1">
                <div className="text-xs font-bold text-[#5eead4]">
                  {isAr ? `وضع اللعب المفتوح · المحطة ${milestone.milestone}` : `Open Play · Stage ${milestone.milestone}`}
                </div>
                <h2 className="text-lg font-extrabold text-white">
                  {isAr ? 'قافلة الكنوز المفتوحة' : 'Endless Caravan'}
                </h2>
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 max-w-[200px] h-2 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#5eead4] to-[#fcca66] transition-all duration-300"
                      style={{ width: `${milestone.progressPct}%` }}
                    />
                  </div>
                  <span dir="ltr" className="text-[10px] font-bold text-[#fcca66] tabular-nums">
                    {score.toLocaleString()}/{milestone.nextTarget.toLocaleString()} (+{OPEN_PLAY_MILESTONE_XP} XP)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="px-3 py-1.5 rounded-xl bg-[#5eead4]/15 border border-[#5eead4]/45 text-center min-w-[66px]">
                  <div className="text-[10px] text-[#99f6e4]">{isAr ? 'الحركات' : 'Moves'}</div>
                  <div className="text-base font-extrabold text-[#5eead4]">∞</div>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-white/10 text-center min-w-[70px]">
                  <div className="text-[10px] text-white/60">{isAr ? 'الجواهر' : 'Gems'}</div>
                  <div className="text-base font-extrabold text-white tabular-nums">{openGemsSession}</div>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-white/10 text-center min-w-[74px]">
                  <div className="text-[10px] text-white/60">{isAr ? 'النقاط' : 'Score'}</div>
                  <div className="text-base font-extrabold text-white tabular-nums">{score.toLocaleString()}</div>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-[#fcca66]/20 border border-[#fcca66]/45 text-center min-w-[74px]">
                  <div className="text-[10px] text-[#fcca66]/85">{isAr ? 'الأعلى' : 'Best'}</div>
                  <div className="text-base font-extrabold text-[#fcca66] tabular-nums">
                    {(progress.openPlayBest || 0).toLocaleString()}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="text-xs font-bold text-[#f472b6]">
                  {isAr ? `المرحلة ${level.id}` : `Level ${level.id}`}
                </div>
                <h2 className="text-lg font-extrabold text-white">
                  {isAr ? level.titleAr : level.titleEn}
                </h2>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Goal 1 */}
                <div
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-colors ${
                    g1 >= level.targetCount
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-white/10 border-white/15'
                  }`}
                >
                  <div className="w-8 h-8">
                    <GemSvg type={level.targetGem} special="none" />
                  </div>
                  <span className="text-sm font-extrabold tabular-nums">
                    {Math.min(g1, level.targetCount)}/{level.targetCount}
                  </span>
                </div>

                {/* Goal 2 */}
                {level.secondGem !== undefined && (
                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-colors ${
                      g2 >= (level.secondCount || 0)
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-white/10 border-white/15'
                    }`}
                  >
                    <div className="w-8 h-8">
                      <GemSvg type={level.secondGem} special="none" />
                    </div>
                    <span className="text-sm font-extrabold tabular-nums">
                      {Math.min(g2, level.secondCount || 0)}/{level.secondCount}
                    </span>
                  </div>
                )}

                <div className="px-3 py-1.5 rounded-xl bg-[#fcca66]/20 border border-[#fcca66]/45 text-center min-w-[60px]">
                  <div className="text-[10px] text-[#fcca66]/85">{isAr ? 'الحركات' : 'Moves'}</div>
                  <div className={`text-base font-extrabold tabular-nums ${movesLeft <= 4 ? 'text-rose-400 animate-pulse' : 'text-[#fcca66]'}`}>
                    {movesLeft}
                  </div>
                </div>

                <div className="px-3 py-1.5 rounded-xl bg-white/10 text-center min-w-[70px]">
                  <div className="text-[10px] text-white/60">{isAr ? 'النقاط' : 'Score'}</div>
                  <div className="text-base font-extrabold text-white tabular-nums">{score}</div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Dynamic explosion / combo banner */}
        <div className="h-7 flex items-center justify-center">
          {bannerText && (
            <span
              className={`px-4 py-1 rounded-full text-xs font-extrabold tracking-wide shadow-lg animate-bounce ${
                bannerText.tone === 'star'
                  ? 'bg-gradient-to-r from-[#fde047] via-[#f472b6] to-[#38bdf8] text-[#140e29]'
                  : bannerText.tone === 'bomb'
                  ? 'bg-gradient-to-r from-[#fb923c] to-[#ef4444] text-white'
                  : bannerText.tone === 'line'
                  ? 'bg-gradient-to-r from-[#fde047] to-[#f59e0b] text-[#1c1404]'
                  : bannerText.tone === 'info'
                  ? 'bg-[#2dd4bf]/25 border border-[#2dd4bf] text-[#99f6e4]'
                  : 'bg-gradient-to-r from-[#fcca66] to-[#f472b6] text-[#1c1026]'
              }`}
            >
              {bannerText.text}
            </span>
          )}
        </div>

        {/* 8×8 Ornate Gilded Jewel-Case Board (forced LTR so explosion beams/lightning align with exact (r, c) cells!) */}
        <div
          dir="ltr"
          className={`w-full max-w-[512px] p-[5px] rounded-[28px] bg-gradient-to-br from-[#fde047] via-[#b45309] to-[#f472b6] shadow-[0_24px_70px_rgba(0,0,0,0.72),0_0_32px_rgba(252,202,102,0.22)] relative ${
            shakeMode === 'hard' ? 'animate-cm-shake-hard' : shakeMode === 'soft' ? 'animate-cm-shake' : ''
          }`}
        >
          {/* Corner brass diamond ornaments */}
          <span className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 rotate-45 rounded-[2px] bg-gradient-to-br from-[#fffbeb] to-[#d97706] border border-[#78350f] shadow-md z-20 pointer-events-none" />
          <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rotate-45 rounded-[2px] bg-gradient-to-br from-[#fffbeb] to-[#d97706] border border-[#78350f] shadow-md z-20 pointer-events-none" />
          <span className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 rotate-45 rounded-[2px] bg-gradient-to-br from-[#fffbeb] to-[#d97706] border border-[#78350f] shadow-md z-20 pointer-events-none" />
          <span className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rotate-45 rounded-[2px] bg-gradient-to-br from-[#fffbeb] to-[#d97706] border border-[#78350f] shadow-md z-20 pointer-events-none" />

          <div
            className={`w-full aspect-square p-2 sm:p-3 rounded-[23px] bg-gradient-to-br from-[#120b26] via-[#0d081d] to-[#1a0f2e] border border-[#fde047]/30 touch-none relative overflow-hidden ${
              activeTool === 'hammer'
                ? 'ring-2 ring-amber-300/70'
                : activeTool === 'rowbeam'
                ? 'ring-2 ring-sky-300/70'
                : ''
            }`}
          >
            {/* Ambient velvet glow */}
            <div
              className="absolute inset-0 pointer-events-none opacity-35"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 18% 15%, rgba(252,202,102,0.42), transparent 46%), radial-gradient(circle at 82% 85%, rgba(236,72,153,0.34), transparent 46%), radial-gradient(circle at 50% 50%, rgba(56,189,248,0.12), transparent 60%)',
              }}
            />

            <div
              ref={boardGridRef}
              onPointerMove={handleBoardPointerMove}
              onPointerUp={handleBoardPointerUp}
              onPointerCancel={handleBoardPointerUp}
              onLostPointerCapture={handleBoardPointerUp}
              className="cm-board-shell relative z-10 w-full h-full grid grid-cols-8 grid-rows-8 gap-1 touch-none select-none"
            >
              {board.map((row, r) =>
                row.map((cell, c) => {
                  const key = `${r},${c}`;
                  const isSel = selected?.[0] === r && selected?.[1] === c;
                  const isBad = invalidPair.includes(key);
                  const isHint = hintPair.includes(key);
                  const gm = GEM_META[cell.type];
                  return (
                    <CaravanTile
                      key={cell.id}
                      row={r}
                      col={c}
                      type={cell.type}
                      special={cell.special}
                      isNew={Boolean(cell.isNew)}
                      isSel={isSel}
                      isBad={isBad}
                      isHint={isHint}
                      activeTool={activeTool}
                      isChecker={(r + c) % 2 === 0}
                      ariaLabel={isAr ? gm.nameAr : gm.nameEn}
                      registerRef={registerTileRef}
                      onTileClick={stableCellClick}
                      onTilePointerDown={handleTilePointerDown}
                    />
                  );
                })
              )}
            </div>

          {/* === EXPLOSION VFX OVERLAY LAYER === */}
          <div className="absolute inset-2 sm:inset-3 z-30 pointer-events-none overflow-hidden rounded-2xl">
            {/* Screen flashes */}
            {effects.map((fx) =>
              fx.kind === 'flash' ? (
                <div
                  key={fx.id}
                  className="absolute inset-0 animate-cm-flash"
                  style={{ background: fx.color }}
                />
              ) : null
            )}

            {/* Laser beams */}
            {effects.map((fx) => {
              if (fx.kind === 'beam-h') {
                return (
                  <div
                    key={fx.id}
                    className="absolute left-0 right-0 h-10 animate-cm-beam-h rounded-full"
                    style={{
                      top: `${((fx.r + 0.5) / SIZE) * 100}%`,
                      background: `linear-gradient(180deg, transparent, ${fx.color}, #ffffff, ${fx.color}, transparent)`,
                      boxShadow: `0 0 28px ${fx.color}, 0 0 12px #ffffff`,
                    }}
                  />
                );
              }
              if (fx.kind === 'beam-v') {
                return (
                  <div
                    key={fx.id}
                    className="absolute top-0 bottom-0 w-10 animate-cm-beam-v rounded-full"
                    style={{
                      left: `${((fx.c + 0.5) / SIZE) * 100}%`,
                      background: `linear-gradient(90deg, transparent, ${fx.color}, #ffffff, ${fx.color}, transparent)`,
                      boxShadow: `0 0 28px ${fx.color}, 0 0 12px #ffffff`,
                    }}
                  />
                );
              }
              return null;
            })}

            {/* Nova Bombs & Forge Rings & Match-3 Sparks */}
            {effects.map((fx) => {
              if (fx.kind === 'nova') {
                const sz = fx.big ? '58%' : '38%';
                return (
                  <div
                    key={fx.id}
                    className="absolute rounded-full animate-cm-ring"
                    style={{
                      left: `${((fx.c + 0.5) / SIZE) * 100}%`,
                      top: `${((fx.r + 0.5) / SIZE) * 100}%`,
                      width: sz,
                      height: sz,
                      background:
                        'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(253,224,71,0.85) 28%, rgba(249,115,22,0.75) 55%, rgba(239,68,68,0) 78%)',
                      border: '4px solid #fef08a',
                      boxShadow: '0 0 38px rgba(249,115,22,0.95)',
                    }}
                  />
                );
              }
              if (fx.kind === 'forge') {
                const borderCol =
                  fx.tier === 'star' ? '#fde047' : fx.tier === 'bomb' ? '#fb923c' : '#7dd3fc';
                return (
                  <div
                    key={fx.id}
                    className="absolute rounded-full animate-cm-ring"
                    style={{
                      left: `${((fx.c + 0.5) / SIZE) * 100}%`,
                      top: `${((fx.r + 0.5) / SIZE) * 100}%`,
                      width: '26%',
                      height: '26%',
                      border: `4px solid ${borderCol}`,
                      boxShadow: `0 0 22px ${borderCol}`,
                    }}
                  />
                );
              }
              if (fx.kind === 'spark') {
                const cx = `${((fx.c + 0.5) / SIZE) * 100}%`;
                const cy = `${((fx.r + 0.5) / SIZE) * 100}%`;
                return (
                  <React.Fragment key={fx.id}>
                    <div
                      className="absolute rounded-full animate-cm-ring"
                      style={{
                        left: cx,
                        top: cy,
                        width: '14%',
                        height: '14%',
                        border: `2.5px solid ${fx.color}`,
                        background: `radial-gradient(circle, #ffffff, ${fx.color}55, transparent)`,
                      }}
                    />
                    {[
                      { dx: -22, dy: -22 },
                      { dx: 24, dy: -16 },
                      { dx: -18, dy: 24 },
                      { dx: 22, dy: 20 },
                    ].map((d, idx) => (
                      <div
                        key={idx}
                        className="absolute w-2 h-2 rounded-full animate-cm-spark"
                        style={{
                          left: cx,
                          top: cy,
                          backgroundColor: idx % 2 === 0 ? '#ffffff' : fx.color,
                          boxShadow: `0 0 8px ${fx.color}`,
                          ['--dx' as string]: `${d.dx}px`,
                          ['--dy' as string]: `${d.dy}px`,
                        }}
                      />
                    ))}
                  </React.Fragment>
                );
              }
              return null;
            })}

            {/* Starburst Lightning Arcs */}
            {effects.some((f) => f.kind === 'lightning') && (
              <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full overflow-visible">
                {effects.map((fx) =>
                  fx.kind === 'lightning' ? (
                    <g key={fx.id}>
                      <path
                        d={buildLightningPath(fx.r1, fx.c1, fx.r2, fx.c2)}
                        fill="none"
                        stroke={fx.color}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        className="animate-cm-flash"
                        style={{ filter: `drop-shadow(0 0 3px ${fx.color})` }}
                      />
                      <path
                        d={buildLightningPath(fx.r1, fx.c1, fx.r2, fx.c2)}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="0.9"
                        strokeLinecap="round"
                        className="animate-cm-flash"
                      />
                    </g>
                  ) : null
                )}
              </svg>
            )}
          </div>
          </div>
        </div>

        {/* Interactive Booster Tools Bar */}
        <div className="w-full max-w-[512px] flex flex-col items-center gap-2">
          <div className="w-full flex items-center gap-2 flex-wrap justify-center">
            <button
              onClick={() => {
                if (busy || status !== 'playing' || hammerLeft <= 0) return;
                playSound('click');
                setSelected(null);
                setActiveTool((t) => (t === 'hammer' ? 'none' : 'hammer'));
              }}
              disabled={busy || status !== 'playing' || hammerLeft <= 0}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                activeTool === 'hammer'
                  ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-[#1c1026] border-white shadow-[0_0_18px_rgba(252,202,102,0.75)] scale-105'
                  : 'bg-[#fcca66]/15 hover:bg-[#fcca66]/25 border-[#fcca66]/45 text-[#fde68a]'
              }`}
            >
              <Icon name="hardware" size={16} />
              <span>{isAr ? 'مطرقة النور' : 'Hammer'}</span>
              <span className={`px-1.5 py-0.5 rounded-md text-[11px] font-black tabular-nums ${
                activeTool === 'hammer' ? 'bg-[#1c1026]/20 text-[#1c1026]' : 'bg-black/35 text-[#fcca66]'
              }`}>
                {hammerLeft}
              </span>
            </button>

            <button
              onClick={() => {
                if (busy || status !== 'playing' || rowBeamLeft <= 0) return;
                playSound('click');
                setSelected(null);
                setActiveTool((t) => (t === 'rowbeam' ? 'none' : 'rowbeam'));
              }}
              disabled={busy || status !== 'playing' || rowBeamLeft <= 0}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                activeTool === 'rowbeam'
                  ? 'bg-gradient-to-r from-sky-300 to-cyan-300 text-[#0c2338] border-white shadow-[0_0_18px_rgba(56,189,248,0.8)] scale-105'
                  : 'bg-sky-500/15 hover:bg-sky-500/25 border-sky-400/45 text-sky-200'
              }`}
            >
              <Icon name="bolt" size={16} />
              <span>{isAr ? 'شعاع الصف' : 'Row Beam'}</span>
              <span className={`px-1.5 py-0.5 rounded-md text-[11px] font-black tabular-nums ${
                activeTool === 'rowbeam' ? 'bg-[#0c2338]/20 text-[#0c2338]' : 'bg-black/35 text-sky-300'
              }`}>
                {rowBeamLeft}
              </span>
            </button>

            <button
              onClick={handleHint}
              disabled={busy || status !== 'playing'}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-40 border border-emerald-400/45 text-emerald-200 text-xs sm:text-sm font-extrabold transition-all cursor-pointer"
            >
              <Icon name="lightbulb" size={16} />
              <span>{isAr ? 'تلميح ذكي' : 'Hint'}</span>
            </button>

            <button
              onClick={handleShuffle}
              disabled={busy || status !== 'playing'}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 border border-white/15 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Icon name="shuffle" size={16} />
              <span>{isAr ? 'خلط اللوح' : 'Shuffle'}</span>
            </button>

            <button
              onClick={() => (openPlay ? startOpenPlay(false) : startLevel(levelIdx))}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Icon name="restart_alt" size={16} />
              <span>{isAr ? 'إعادة' : 'Reset'}</span>
            </button>
          </div>

          {activeTool !== 'none' && (
            <div
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border ${
                activeTool === 'hammer'
                  ? 'bg-amber-400/15 border-amber-300/60 text-amber-200'
                  : 'bg-sky-400/15 border-sky-300/60 text-sky-200'
              }`}
            >
              {activeTool === 'hammer'
                ? isAr
                  ? 'انقر على أي جوهرة لتحطيمها مجاناً دون خسارة حركة!'
                  : 'Tap any gem to shatter it free (0 moves used)!'
                : isAr
                ? 'انقر على أي صف لإطلاق شعاع ليزر يزيل الصف بالكامل مجاناً!'
                : 'Tap any row to sweep it with a free laser beam!'}
            </div>
          )}
        </div>

        {/* Match Tier Explosion Guide */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-white/85">
            {isAr ? '3 = شرارة ضوئية' : '3 = Spark Pop'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#fde047]/15 border border-[#fde047]/40 text-[#fde047]">
            {isAr ? '4 = شعاع ليزر صف/عمود' : '4 = Line Laser'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-[#fb923c]/20 border border-[#fb923c]/45 text-[#fdba74]">
            {isAr ? 'T/L = قنبلة نوفا 3×3' : 'T/L = 3×3 Nova Bomb'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#fde047]/20 to-[#ec4899]/20 border border-[#f472b6]/50 text-[#fbcfe8]">
            {isAr ? '5 = نجمة صواعق خارقة' : '5 = Starburst Storm'}
          </span>
        </div>

        {/* Win / Lose Modal */}
        {status !== 'playing' && (
          <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl bg-gradient-to-br from-[#2d1f44] to-[#171226] border-2 border-[#fcca66]/60 p-6 text-center shadow-2xl">
              <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center shadow-xl mb-3 ${
                status === 'won' ? 'bg-[#fcca66] text-[#1c1026] animate-bounce' : 'bg-rose-500/25 text-rose-300 border border-rose-400/50'
              }`}>
                <Icon name={status === 'won' ? 'emoji_events' : 'refresh'} size={34} />
              </div>
              <h3 className="text-2xl font-extrabold text-[#fcca66]">
                {status === 'won'
                  ? isAr ? 'وصلت القافلة بالكنز!' : 'Caravan Complete!'
                  : isAr ? 'نفدت الحركات' : 'Out of Moves'}
              </h3>
              <p className="text-sm text-white/75 mt-1">
                {isAr ? `النتيجة النهائية: ${score}` : `Final score: ${score}`}
              </p>

              {status === 'won' && (
                <>
                  <div className="flex justify-center gap-2 my-4">
                    {[1, 2, 3].map((s) => (
                      <Icon
                        key={s}
                        name="star"
                        size={34}
                        filled={s <= earnedStars}
                        className={s <= earnedStars ? 'text-[#fbbf24]' : 'text-white/20'}
                      />
                    ))}
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f472b6]/20 text-[#f472b6] text-sm font-bold mb-5">
                    <Icon name="auto_awesome" size={16} />
                    <span>+{level.xp} XP</span>
                  </div>
                </>
              )}

              <div className="flex items-center justify-center gap-3 mt-4">
                <button
                  onClick={() => startLevel(levelIdx)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-bold text-sm cursor-pointer"
                >
                  {isAr ? 'إعادة' : 'Retry'}
                </button>
                {status === 'won' && levelIdx < CARAVAN_LEVELS.length - 1 && (
                  <button
                    onClick={() => startLevel(levelIdx + 1)}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#fcca66] to-[#f59e0b] text-[#1c1026] font-extrabold text-sm shadow-lg cursor-pointer"
                  >
                    {isAr ? 'المرحلة التالية' : 'Next Level'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Level Selector Modal */}
      {showLevels && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-3xl bg-[#201633] border border-[#fcca66]/40 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-extrabold text-[#fcca66]">
                {isAr ? `مراحل دروب القافلة (${CARAVAN_LEVELS.length})` : `Caravan Match Levels (${CARAVAN_LEVELS.length})`}
              </h2>
              <button onClick={() => setShowLevels(false)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>

            <div className={`mb-4 rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
              isOpenUnlocked
                ? 'bg-gradient-to-r from-[#0e7490]/35 to-[#0f766e]/35 border-[#5eead4]/60'
                : 'bg-white/5 border-white/15'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  isOpenUnlocked ? 'bg-[#5eead4] text-[#042f2e]' : 'bg-white/10 text-white/50'
                }`}>
                  <Icon name={isOpenUnlocked ? 'explore' : 'lock'} size={20} />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-white">
                    {isAr ? 'وضع اللعب المفتوح (حركات لا نهائية)' : 'Open Play Mode (Unlimited Moves)'}
                  </div>
                  <div className="text-xs text-white/70">
                    {isOpenUnlocked
                      ? isAr
                        ? `أعلى نتيجة: ${(progress.openPlayBest || 0).toLocaleString()} · الجواهر: ${(progress.openPlayGems || 0).toLocaleString()}`
                        : `Best: ${(progress.openPlayBest || 0).toLocaleString()} · Gems: ${(progress.openPlayGems || 0).toLocaleString()}`
                      : isAr
                        ? `أنهِ المرحلة ${CARAVAN_LEVELS.length} ليبدأ وضع اللعب المفتوح تلقائياً!`
                        : `Finish level ${CARAVAN_LEVELS.length} to unlock Open Play automatically!`}
                  </div>
                </div>
              </div>
              {isOpenUnlocked && (
                <button
                  onClick={() => {
                    playSound('click');
                    startOpenPlay(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#5eead4] hover:bg-[#99f6e4] text-[#042f2e] font-extrabold text-xs cursor-pointer"
                >
                  {isAr ? 'دخول اللعب المفتوح' : 'Enter Open Play'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {CARAVAN_LEVELS.map((lvl, idx) => {
                const st = progress.stars[lvl.id] || 0;
                const active = idx === levelIdx;
                return (
                  <button
                    key={lvl.id}
                    onClick={() => {
                      playSound('click');
                      startLevel(idx);
                    }}
                    className={`p-3 rounded-2xl border text-center transition-all hover:scale-105 cursor-pointer ${
                      active
                        ? 'bg-[#fcca66]/25 border-[#fcca66] text-[#fcca66]'
                        : st > 0
                        ? 'bg-[#f472b6]/15 border-[#f472b6]/40 text-white'
                        : 'bg-white/5 border-white/15 text-white/85'
                    }`}
                  >
                    <div className="text-lg font-extrabold">{lvl.id}</div>
                    <div className="text-[10px] opacity-70 truncate mt-0.5">
                      {isAr ? lvl.titleAr : lvl.titleEn}
                    </div>
                    <div className="flex justify-center gap-0.5 mt-1.5">
                      {[1, 2, 3].map((s) => (
                        <Icon
                          key={s}
                          name="star"
                          size={12}
                          filled={s <= st}
                          className={s <= st ? 'text-[#fbbf24]' : 'text-white/20'}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {factModal}
    </div>
  );
};
