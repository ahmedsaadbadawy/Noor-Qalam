import React from 'react';
import { OGEnemyRole, OGTileType } from '../utils/oasisGuardiansRules';

interface OasisTileIconProps {
  type: OGTileType;
  connected?: boolean;
  adjacent?: boolean;
  role?: OGEnemyRole | null;
  className?: string;
}

export const OasisTileIcon: React.FC<OasisTileIconProps> = ({
  type,
  connected = false,
  adjacent = false,
  role = null,
  className = 'w-8 h-8 sm:w-10 sm:h-10',
}) => {
  if (type === 'citadel') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="18" ry="4" fill="#002B2D" fillOpacity="0.35" />
        <path d="M24 4V14" stroke="#FCCA66" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 4L35 8.5L24 13Z" fill="#D2A444" />
        <path d="M7 38L13 18L24 12L35 18L41 38H7Z" fill="#FDF9F1" stroke="#D2A444" strokeWidth="2" strokeLinejoin="round" />
        <path d="M13 18L24 22L35 18" stroke="#D2A444" strokeWidth="1.6" />
        <path d="M24 12V22" stroke="#D2A444" strokeWidth="1.6" />
        <path d="M19 38V28C19 25.2 21.2 23 24 23C26.8 23 29 25.2 29 28V38H19Z" fill="#004043" />
        <path d="M10 38L13 28M38 38L35 28" stroke="#0F595C" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'fortress') {
    const trim = connected ? '#004043' : '#7B5900';
    const wall = connected ? '#FDF9F1' : '#F3EDE2';
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="41" rx="17" ry="3.5" fill="#7B5900" fillOpacity="0.22" />
        <path d="M24 5V12" stroke={trim} strokeWidth="2" strokeLinecap="round" />
        <path d="M24 5L33 8L24 11Z" fill="#D2A444" />
        <rect x="7" y="14" width="9" height="25" rx="1" fill={wall} stroke={trim} strokeWidth="2" />
        <rect x="32" y="14" width="9" height="25" rx="1" fill={wall} stroke={trim} strokeWidth="2" />
        <rect x="15" y="18" width="18" height="21" fill={wall} stroke={trim} strokeWidth="2" />
        <path d="M7 14H10V11H13V14H16M32 14H35V11H38V14H41M17 18H20V15H23V18H26V15H29V18H31" stroke={trim} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M19 39V28C19 25.2 21.2 23 24 23C26.8 23 29 25.2 29 28V39H19Z" fill="#D2A444" stroke={trim} strokeWidth="1.5" />
        <path d="M24 23V39M19 31H29" stroke={trim} strokeWidth="1.4" />
      </svg>
    );
  }
  if (type === 'prayer' || type === 'prayer_active') {
    const pTrim = connected ? '#FDF9F1' : '#004043';
    const pDome = connected ? '#D2A444' : '#0F595C';
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="16" ry="3.5" fill="#004043" fillOpacity="0.2" />
        <path d="M24 6C22 7.5 22 9.5 24 11C25.5 10 25.5 7.5 24 6Z" fill="#FCCA66" />
        <path d="M13 24C13 17 18 12 24 12C30 12 35 17 35 24H13Z" fill={pDome} stroke={pTrim} strokeWidth="1.8" />
        <rect x="10" y="24" width="28" height="14" rx="2" fill="#FDF9F1" stroke={pTrim} strokeWidth="1.8" />
        <path d="M20 38V30C20 27.8 21.8 26 24 26C26.2 26 28 27.8 28 30V38H20Z" fill="#004043" />
        <path d="M8 38V17M40 38V17" stroke="#D2A444" strokeWidth="2" strokeLinecap="round" />
        <circle cx="8" cy="15" r="2" fill="#FCCA66" />
        <circle cx="40" cy="15" r="2" fill="#FCCA66" />
      </svg>
    );
  }
  if (type === 'surprise') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="14" ry="3.5" fill="#7B5900" fillOpacity="0.22" />
        <path d="M24 7V11" stroke="#7B5900" strokeWidth="2" strokeLinecap="round" />
        <path d="M17 14H31L34 22L24 37L14 22L17 14Z" fill="#FCCA66" stroke="#7B5900" strokeWidth="2" strokeLinejoin="round" />
        <path d="M24 14V37M14 22H34" stroke="#7B5900" strokeWidth="1.5" />
        <circle cx="24" cy="22" r="3" fill="#FDF9F1" />
      </svg>
    );
  }
  if (type === 'trap') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="39" rx="16" ry="4" fill="#BA1A1A" fillOpacity="0.18" />
        <path d="M10 35L15 19L20 35M20 35L24 16L28 35M28 35L33 19L38 35" stroke="#BA1A1A" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M7 36H41" stroke="#7B5900" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'outpost') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="39" rx="16" ry="3.5" fill="#002B2D" fillOpacity="0.28" />
        <path d="M24 7V13" stroke="#FCCA66" strokeWidth="2" strokeLinecap="round" />
        <path d="M24 7L32 10L24 13Z" fill="#D2A444" />
        <path d="M8 37L24 13L40 37H8Z" fill="#FDF9F1" stroke="#D2A444" strokeWidth="2" strokeLinejoin="round" />
        <path d="M18 37L24 25L30 37H18Z" fill="#004043" />
        <rect x="9" y="31" width="6" height="6" rx="1" fill="#D2A444" stroke="#004043" strokeWidth="1.2" />
        <circle cx="36" cy="34" r="3" fill="#7B5900" stroke="#FCCA66" strokeWidth="1.2" />
      </svg>
    );
  }
  if (type === 'guard') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="41" rx="14" ry="3.5" fill="#1B253B" fillOpacity="0.35" />
        <path d="M24 5C21.5 8 21.5 11 24 13C26.5 11 26.5 8 24 5Z" fill="#FCCA66" />
        <path d="M13 13H17V17H21V13H27V17H31V13H35V21L32 24V40H16V24L13 21V13Z" fill="#FDF9F1" stroke="#D2A444" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M24 23L30 25.5V30.5C30 34.2 27.4 37 24 38.2C20.6 37 18 34.2 18 30.5V25.5L24 23Z" fill="#D2A444" stroke="#2A395A" strokeWidth="1.5" />
        <path d="M24 25V36M20 29.5H28" stroke="#2A395A" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'well') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="15" ry="3.5" fill="#004043" fillOpacity="0.18" />
        <path d="M13 25V12L24 7L35 12V25" stroke="#7B5900" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 7V21" stroke="#7B5900" strokeWidth="1.8" strokeDasharray="2 2" />
        <rect x="10" y="25" width="28" height="14" rx="3" fill="#0F595C" stroke="#004043" strokeWidth="1.8" />
        <ellipse cx="24" cy="25" rx="14" ry="4" fill="#7DD3FC" stroke="#004043" strokeWidth="1.5" />
        <path d="M15 32H33M19 36H29" stroke="#FCCA66" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'oasis') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="36" rx="17" ry="6.5" fill="#0F595C" stroke="#004043" strokeWidth="1.6" />
        <ellipse cx="22" cy="35" rx="11" ry="3.5" fill="#7DD3FC" fillOpacity="0.75" />
        <path d="M20 34C20 26 22 19 25 13" stroke="#7B5900" strokeWidth="3" strokeLinecap="round" />
        <path d="M28 33C29 27 31 22 34 18" stroke="#7B5900" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M25 13C19 10 14 12 11 16M25 13C30 9 35 11 37 15M25 13C22 7 26 5 30 6" stroke="#004043" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M34 18C30 16 27 17 25 20M34 18C38 16 41 18 42 21" stroke="#0F595C" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="15" r="1.5" fill="#D2A444" />
        <circle cx="27" cy="15" r="1.5" fill="#D2A444" />
      </svg>
    );
  }
  if (type === 'mountain') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M4 38L16 14L25 29L32 17L44 38H4Z" fill="#8C7E6A" fillOpacity="0.45" stroke="#6E6659" strokeWidth="2" strokeLinejoin="round" />
        <path d="M16 14L21 29L25 29L16 14Z" fill="#6E6659" fillOpacity="0.35" />
        <path d="M32 17L38 38H44L32 17Z" fill="#6E6659" fillOpacity="0.35" />
        <path d="M12.5 21L16 14L19.5 21L16 19.5L12.5 21Z" fill="#FDF9F1" />
        <path d="M29 23L32 17L35 23L32 21.5L29 23Z" fill="#FDF9F1" />
      </svg>
    );
  }
  if (type === 'barricade') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="39" rx="17" ry="3.5" fill="#7B5900" fillOpacity="0.22" />
        <path d="M8 36L16 13M16 36L8 13M20 36L28 13M28 36L20 13M32 36L40 13M40 36L32 13" stroke="#7B5900" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="6" y="22" width="36" height="5" rx="2" fill="#D2A444" stroke="#7B5900" strokeWidth="1.6" />
        <circle cx="15" cy="34" r="4.5" fill="#8C7E6A" stroke="#6E6659" strokeWidth="1.5" />
        <circle cx="31" cy="34" r="4.5" fill="#8C7E6A" stroke="#6E6659" strokeWidth="1.5" />
      </svg>
    );
  }
  if (type === 'army') {
    if (role === 'skirmisher') {
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <ellipse cx="24" cy="40" rx="15" ry="3.5" fill="#BA1A1A" fillOpacity="0.18" />
          <path d="M16 10C26 14 26 34 16 38" stroke="#7B5900" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M16 10V38" stroke="#BA1A1A" strokeWidth="1.5" />
          <path d="M12 24H37M32 19L37 24L32 29" stroke="#BA1A1A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (role === 'raider') {
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <ellipse cx="24" cy="40" rx="16" ry="3.5" fill="#BA1A1A" fillOpacity="0.2" />
          <path d="M10 34C18 30 28 20 36 10M36 10L29 12M36 10L34 17" stroke="#BA1A1A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14 14L34 34M12 32L18 26" stroke="#7B5900" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="16" ry="3.5" fill="#BA1A1A" fillOpacity="0.2" />
        <path d="M11 36C15 24 22 16 35 10M37 36C33 24 26 16 13 10" stroke="#BA1A1A" strokeWidth="3" strokeLinecap="round" />
        <path d="M24 9L34 13.5V23.5C34 30 29.5 34.5 24 36.5C18.5 34.5 14 30 14 23.5V13.5L24 9Z" fill="#FDF9F1" stroke="#BA1A1A" strokeWidth="2.2" />
        <path d="M24 13L30 16V23C30 27.5 27.5 30.8 24 32.2C20.5 30.8 18 27.5 18 23V16L24 13Z" fill="#BA1A1A" fillOpacity="0.85" />
        <path d="M24 17V28M20 22H28" stroke="#FCCA66" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'monster') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="16" ry="3.5" fill="#2A395A" fillOpacity="0.25" />
        <path d="M13 10C8 16 8 24 14 29L24 38L34 29C40 24 40 16 35 10C32 15 28 17 24 15C20 17 16 15 13 10Z" fill="#2A395A" stroke="#BA1A1A" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M17 21L21 23.5L17 25Z" fill="#FCCA66" />
        <path d="M31 21L27 23.5L31 25Z" fill="#FCCA66" />
        <path d="M19 30L21.5 27L24 30L26.5 27L29 30" stroke="#FDF9F1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M10 19L5 15M38 19L43 15" stroke="#BA1A1A" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'liberated') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="39" rx="13" ry="3.5" fill="#002B2D" fillOpacity="0.25" />
        <path d="M24 9V37" stroke="#FCCA66" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M24 10L38 15.5L24 21Z" fill="#D2A444" stroke="#FDF9F1" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M17 37H31" stroke="#FDF9F1" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'storm') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M10 16C15 10 31 10 36 17C39 22 31 27 23 26C17 25 16 20 21 18" stroke="#BA1A1A" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M13 31C19 35 31 34 35 28" stroke="#BA1A1A" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M17 38C22 40 29 39 32 36" stroke="#7B5900" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="22" r="2.8" fill="#BA1A1A" />
      </svg>
    );
  }
  if (adjacent) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="15" stroke="#0F595C" strokeWidth="2" strokeDasharray="4 3" />
        <path d="M24 16V32M16 24H32" stroke="#004043" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={`${className} opacity-45`} fill="none" aria-hidden="true">
      <path d="M8 29C15 24 22 24 29 29C34 32 38 31 41 27" stroke="#8C7E6A" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M14 19C19 16 25 16 30 19" stroke="#8C7E6A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};
