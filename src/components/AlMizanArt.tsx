import React, { useState } from 'react';
import type { MizanArtKind } from '../data/alMizanData';
import { Icon } from './Icon';

const ART_IMAGES: Partial<Record<MizanArtKind, { src: string; alt: string; gradient: string; icon: string }>> = {
  wisdom: {
    src: '/src/assets/images/mizan_wisdom_library_v2_1798212594114.jpg',
    alt: 'House of Wisdom grand library interior with scrolls, astrolabe, and golden lanterns',
    gradient: 'from-[#0e3f2d] via-[#1b6b46] to-[#d2a444]',
    icon: 'account_balance',
  },
  algebra: {
    src: '/src/assets/images/mizan_algebra_scholar_v2_1798212596270.jpg',
    alt: 'Half-body portrait of a Golden Age mathematician drawing a geometric star at his desk',
    gradient: 'from-[#16344a] via-[#1d5f66] to-[#d2a444]',
    icon: 'calculate',
  },
  flight: {
    src: '/src/assets/images/mizan_flight_glider_v2_1798212594750.jpg',
    alt: 'Half-body view of Abbas Ibn Firnas soaring with feathered glider wings above Cordoba',
    gradient: 'from-[#334e68] via-[#b86d3b] to-[#fcca66]',
    icon: 'explore',
  },
  surgery: {
    src: '/src/assets/images/mizan_medicine_apothecary_v2_1798212595332.jpg',
    alt: 'Sunlit Cordoba apothecary courtyard with herbal glass bottles and brass mortar',
    gradient: 'from-[#1e4d3b] via-[#3c7a57] to-[#e3c382]',
    icon: 'medical_services',
  },
  optics: {
    src: '/src/assets/images/mizan_optics_lightbeam_v2_1798212596230.jpg',
    alt: 'Optics observatory chamber with crystal prism rainbow light beam and Arabic manuscript',
    gradient: 'from-[#18223d] via-[#2b426b] to-[#d2a444]',
    icon: 'visibility',
  },
  astrolabe: {
    src: '/src/assets/images/mizan_brass_astrolabe_1798212230130.jpg',
    alt: 'Ornate golden brass astrolabe held under a starry night sky',
    gradient: 'from-[#0b1b33] via-[#1c3861] to-[#d2a444]',
    icon: 'nights_stay',
  },
};

export const AlMizanArt: React.FC<{ kind: MizanArtKind; compact?: boolean; className?: string }> = ({
  kind,
  compact,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photo = ART_IMAGES[kind];

  if (photo && !imgFailed) {
    return (
      <div className={`w-full h-full relative overflow-hidden bg-gradient-to-br ${photo.gradient} ${className}`}>
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
      </div>
    );
  }

  if (photo && imgFailed) {
    return (
      <div className={`w-full h-full bg-gradient-to-br ${photo.gradient} flex items-center justify-center ${className}`}>
        <Icon name={photo.icon} size={compact ? 28 : 42} className="text-white/90" />
      </div>
    );
  }

  // Bespoke rich museum illustrations for remaining 2 slots (architecture & book)
  if (kind === 'architecture') {
    return (
      <svg
        viewBox="0 0 200 200"
        preserveAspectRatio="xMidYMid slice"
        className={`w-full h-full block ${className}`}
        role="img"
        aria-label="Islamic courtyard arches and fountain"
      >
        <defs>
          <linearGradient id="archSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b4d5e" />
            <stop offset="65%" stopColor="#3c8287" />
            <stop offset="100%" stopColor="#f3d69b" />
          </linearGradient>
          <linearGradient id="archStone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fdf6e7" />
            <stop offset="100%" stopColor="#dcc79b" />
          </linearGradient>
          <linearGradient id="archPool" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f8c8f" />
            <stop offset="100%" stopColor="#0e424c" />
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#archSky)" />
        <circle cx="155" cy="40" r="18" fill="#ffe8a8" opacity="0.9" />
        <path d="M18 156 V92 Q60 36 100 92 Q140 36 182 92 V156 Z" fill="url(#archStone)" stroke="#7a5922" strokeWidth="2.5" />
        <path d="M62 156 V108 Q100 60 138 108 V156 Z" fill="#0f3c42" />
        <path d="M72 156 V112 Q100 72 128 112 V156 Z" fill="#185a60" opacity="0.8" />
        <path d="M36 156 V112 Q47 94 58 112 V156 Z" fill="#134247" />
        <path d="M142 156 V112 Q153 94 164 112 V156 Z" fill="#134247" />
        <rect x="0" y="156" width="200" height="44" fill="#d8c39b" />
        <polygon points="48,156 152,156 176,200 24,200" fill="url(#archPool)" stroke="#d2a444" strokeWidth="3" />
        <ellipse cx="100" cy="176" rx="18" ry="6" fill="none" stroke="#b6f0f0" strokeWidth="1.5" opacity="0.7" />
        <circle cx="100" cy="173" r="4" fill="#fdf6e7" />
        <path d="M100 171 Q94 152 88 164 M100 171 Q106 152 112 164" stroke="#d8f8fa" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="100" cy="52" r="7" fill="#d2a444" />
        <rect x="98.5" y="34" width="3" height="14" fill="#d2a444" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
      className={`w-full h-full block ${className}`}
      role="img"
      aria-label="Illuminated antique Arabic manuscript"
    >
      <defs>
        <linearGradient id="bookBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#143a35" />
          <stop offset="100%" stopColor="#082026" />
        </linearGradient>
        <linearGradient id="bookGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe39c" />
          <stop offset="100%" stopColor="#b58122" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#bookBg)" />
      <circle cx="100" cy="100" r="82" fill="none" stroke="#d2a444" strokeWidth="1.5" opacity="0.35" strokeDasharray="4 4" />
      <rect x="42" y="28" width="116" height="144" rx="8" fill="#5e2a1e" stroke="url(#bookGold)" strokeWidth="4" />
      <rect x="52" y="38" width="96" height="124" rx="4" fill="#0d4a44" stroke="#d2a444" strokeWidth="1.5" />
      <g transform="translate(100,100)">
        <circle r="30" fill="none" stroke="url(#bookGold)" strokeWidth="2.5" />
        <polygon points="0,-24 7,-7 24,0 7,7 0,24 -7,7 -24,0 -7,-7" fill="url(#bookGold)" />
        <circle r="7" fill="#0d4a44" />
        <circle r="3.5" fill="#ffe39c" />
      </g>
      <path d="M58 46 H74 M58 46 V62 M142 46 H126 M142 46 V62 M58 154 H74 M58 154 V138 M142 154 H126 M142 154 V138" stroke="#fcca66" strokeWidth="2" />
      <circle cx="152" cy="40" r="2.5" fill="#ffe8a8" />
      <circle cx="38" cy="158" r="2" fill="#ffe8a8" />
      <circle cx="164" cy="130" r="1.8" fill="#ffe8a8" />
    </svg>
  );
};
