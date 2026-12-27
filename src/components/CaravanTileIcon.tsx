import React from 'react';
import { CCTileType } from '../utils/caravanCommanderRules';

interface CaravanTileIconProps {
  type: CCTileType;
  connected?: boolean;
  adjacent?: boolean;
  className?: string;
}

export const CaravanTileIcon: React.FC<CaravanTileIconProps> = ({
  type,
  connected = false,
  adjacent = false,
  className = 'w-8 h-8 sm:w-10 sm:h-10',
}) => {
  if (type === 'gate') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="17" ry="3.5" fill="#1F1604" fillOpacity="0.3" />
        <path d="M8 38V20L16 14L24 9L32 14L40 20V38H8Z" fill="#FDF9F1" stroke="#D2A444" strokeWidth="2" strokeLinejoin="round" />
        <path d="M18 38V26C18 22.5 20.7 20 24 20C27.3 20 30 22.5 30 26V38H18Z" fill="#004043" stroke="#D2A444" strokeWidth="1.6" />
        <circle cx="24" cy="14" r="2.2" fill="#FCCA66" />
      </svg>
    );
  }
  if (type === 'bazaar') {
    const trim = connected ? '#004043' : '#7B5900';
    const canopy = connected ? '#D2A444' : '#F3EDE2';
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="41" rx="17" ry="3.5" fill="#7B5900" fillOpacity="0.2" />
        <path d="M8 21L13 11H35L40 21H8Z" fill={canopy} stroke={trim} strokeWidth="2" strokeLinejoin="round" />
        <path d="M15 11L14 21M24 11V21M33 11L34 21" stroke={trim} strokeWidth="1.5" />
        <rect x="11" y="21" width="26" height="17" fill="#FDF9F1" stroke={trim} strokeWidth="2" />
        <path d="M19 38V28C19 25.2 21.2 23 24 23C26.8 23 29 25.2 29 28V38H19Z" fill="#0F595C" />
        <circle cx="24" cy="7" r="2.5" fill="#FCCA66" />
      </svg>
    );
  }
  if (type === 'caravanserai') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="16" ry="3.5" fill="#002B2D" fillOpacity="0.25" />
        <rect x="9" y="17" width="30" height="21" rx="2" fill="#FDF9F1" stroke="#D2A444" strokeWidth="2" />
        <path d="M12 17L24 9L36 17" stroke="#FCCA66" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="19" y="25" width="10" height="13" rx="2" fill="#004043" />
        <rect x="12" y="23" width="4" height="5" rx="1" fill="#D2A444" />
        <rect x="32" y="23" width="4" height="5" rx="1" fill="#D2A444" />
      </svg>
    );
  }
  if (type === 'cavalry') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="15" ry="3.5" fill="#1B253B" fillOpacity="0.25" />
        <path d="M24 7L35 12V24C35 31 29.8 36.2 24 38.5C18.2 36.2 13 31 13 24V12L24 7Z" fill="#0F595C" stroke="#FCCA66" strokeWidth="2" />
        <path d="M17 17L31 31M31 17L17 31" stroke="#FDF9F1" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3.5" fill="#FCCA66" />
      </svg>
    );
  }
  if (type === 'fountain' || type === 'oasis') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="36" rx="16" ry="5.5" fill="#0F595C" stroke="#004043" strokeWidth="1.6" />
        <ellipse cx="24" cy="35" rx="10" ry="3" fill="#7DD3FC" />
        <path d="M24 12C20 18 17 21 17 25C17 28.8 20.1 32 24 32C27.9 32 31 28.8 31 25C31 21 28 18 24 12Z" fill="#38BDF8" stroke="#004043" strokeWidth="1.8" />
        <circle cx="22" cy="24" r="2" fill="#E0F2FE" />
      </svg>
    );
  }
  if (type === 'beacon') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="41" rx="14" ry="3.5" fill="#1B253B" fillOpacity="0.3" />
        <path d="M16 39L19 19H29L32 39H16Z" fill="#FDF9F1" stroke="#D2A444" strokeWidth="2" />
        <circle cx="24" cy="13" r="6" fill="#FCCA66" stroke="#7B5900" strokeWidth="1.8" />
        <path d="M12 13H7M41 13H36M24 4V6M15 7L12 4M33 7L36 4" stroke="#FCCA66" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'mosque' || type === 'mosque_active') {
    const pTrim = connected ? '#FDF9F1' : '#004043';
    const pDome = connected ? '#D2A444' : '#0F595C';
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="40" rx="16" ry="3.5" fill="#004043" fillOpacity="0.2" />
        <path d="M13 24C13 17 18 12 24 12C30 12 35 17 35 24H13Z" fill={pDome} stroke={pTrim} strokeWidth="1.8" />
        <rect x="10" y="24" width="28" height="14" rx="2" fill="#FDF9F1" stroke={pTrim} strokeWidth="1.8" />
        <path d="M20 38V30C20 27.8 21.8 26 24 26C26.2 26 28 27.8 28 30V38H20Z" fill="#004043" />
        <path d="M8 38V17M40 38V17" stroke="#D2A444" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'mountain') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M4 38L16 14L25 29L32 17L44 38H4Z" fill="#8C7E6A" fillOpacity="0.45" stroke="#6E6659" strokeWidth="2" strokeLinejoin="round" />
        <path d="M12.5 21L16 14L19.5 21L16 19.5L12.5 21Z" fill="#FDF9F1" />
        <path d="M29 23L32 17L35 23L32 21.5L29 23Z" fill="#FDF9F1" />
      </svg>
    );
  }
  if (type === 'tollbar') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <rect x="8" y="21" width="32" height="6" rx="2" fill="#D2A444" stroke="#7B5900" strokeWidth="1.8" />
        <path d="M12 14V37M36 14V37" stroke="#7B5900" strokeWidth="3" strokeLinecap="round" />
        <circle cx="24" cy="24" r="3" fill="#BA1A1A" />
      </svg>
    );
  }
  if (type === 'storm') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M10 16C15 10 31 10 36 17C39 22 31 27 23 26C17 25 16 20 21 18" stroke="#BA1A1A" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M13 31C19 35 31 34 35 28" stroke="#BA1A1A" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="22" r="2.8" fill="#BA1A1A" />
      </svg>
    );
  }
  if (type === 'trap') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M10 35L15 19L20 35M20 35L24 16L28 35M28 35L33 19L38 35" stroke="#BA1A1A" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M7 36H41" stroke="#7B5900" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'surprise') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <rect x="11" y="15" width="26" height="22" rx="4" fill="#FCCA66" stroke="#7B5900" strokeWidth="2" />
        <path d="M11 23H37M24 15V37" stroke="#7B5900" strokeWidth="1.8" />
        <circle cx="24" cy="23" r="3" fill="#FDF9F1" />
      </svg>
    );
  }
  if (type === 'bandit') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M12 36L36 12M36 12L28 14M36 12L34 20" stroke="#BA1A1A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 12L36 36" stroke="#7B5900" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="24" r="4.5" fill="#FDF9F1" stroke="#BA1A1A" strokeWidth="2" />
      </svg>
    );
  }
  if (type === 'toll') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M24 9L34 14V24C34 30 29 35 24 37C19 35 14 30 14 24V14L24 9Z" fill="#FDF9F1" stroke="#BA1A1A" strokeWidth="2.2" />
        <path d="M19 24H29M24 19V29" stroke="#BA1A1A" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'beast') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M13 11C8 17 8 25 14 30L24 38L34 30C40 25 40 17 35 11C32 16 28 17 24 15C20 17 16 16 13 11Z" fill="#2A395A" stroke="#BA1A1A" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M17 22L21 24.5L17 26Z" fill="#FCCA66" />
        <path d="M31 22L27 24.5L31 26Z" fill="#FCCA66" />
      </svg>
    );
  }
  if (type === 'liberated') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M24 9V37" stroke="#FCCA66" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M24 10L38 15.5L24 21Z" fill="#D2A444" stroke="#FDF9F1" strokeWidth="1.4" />
        <path d="M17 37H31" stroke="#FDF9F1" strokeWidth="2.4" strokeLinecap="round" />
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
    </svg>
  );
};
