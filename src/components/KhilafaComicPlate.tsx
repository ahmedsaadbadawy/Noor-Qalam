import React, { useState } from 'react';
import type { ComicArtKind } from '../data/khilafaData';

const GENERATED_PLATES: Partial<Record<ComicArtKind, string>> = {
  bayah_hands: '/src/assets/images/khilafa_bayah_hands_1798394260476.jpg',
  mushaf_golden: '/src/assets/images/khilafa_mushaf_golden_1798394262383.jpg',
  scribe_scroll: '/src/assets/images/khilafa_scribe_scroll_1798394261734.jpg',
  seal_lamp: '/src/assets/images/khilafa_seal_lamp_1798394262536.jpg',
  golden_observatory: '/src/assets/images/khilafa_golden_observatory_1798394264206.jpg',
  andalus_arch: '/src/assets/images/khilafa_andalus_arch_1798394264157.jpg',
  proof_first_tree: '/src/assets/images/proof_first_tree_1798396861009.jpg',
  proof_fruits_earth: '/src/assets/images/proof_fruits_earth_1798396861848.jpg',
  proof_cosmos_orbits: '/src/assets/images/proof_cosmos_orbits_1798396862770.jpg',
  proof_self_heart: '/src/assets/images/proof_self_heart_1798396862896.jpg',
  proof_earth_cycles: '/src/assets/images/proof_earth_cycles_1798396863338.jpg',
  proof_golden_printing: '/src/assets/images/proof_golden_printing_1798396863287.jpg',
  proof_wood_craft: '/src/assets/images/proof_wood_craft_1798397177080.jpg',
  proof_fruit_shells: '/src/assets/images/proof_fruit_shells_1798397177226.jpg',
  proof_inner_pulse: '/src/assets/images/proof_inner_pulse_1798397176887.jpg',
  sci_sky_ascent: '/src/assets/images/sci_sky_ascent_1798397872193.jpg',
  sci_two_seas: '/src/assets/images/sci_two_seas_1798397872394.jpg',
  sci_moving_mountains: '/src/assets/images/sci_moving_mountains_1798397873184.jpg',
  sci_golden_fingerprint: '/src/assets/images/sci_golden_fingerprint_1798397873935.jpg',
  sci_ant_colony: '/src/assets/images/sci_ant_colony_1798397874320.jpg',
  sci_cosmic_duality: '/src/assets/images/sci_cosmic_duality_1798397874828.jpg',
  abu_bakr_minbar_sermon: '/src/assets/images/abu_bakr_minbar_sermon_1798398695367.jpg',
  usama_banner_expedition: '/src/assets/images/usama_banner_expedition_1798398695916.jpg',
  umar_abdulaziz_treasury: '/src/assets/images/umar_abdulaziz_treasury_1798398695880.jpg',
  khwarizmi_astrolabe_geometry: '/src/assets/images/khwarizmi_astrolabe_geometry_1798398697586.jpg',
  salman_trench_lantern: '/src/assets/images/salman_trench_lantern_1798398697937.jpg',
  shaarawi_water_peg: '/src/assets/images/shaarawi_water_peg_1798398698214.jpg',
};

interface KhilafaComicPlateProps {
  artKind: ComicArtKind;
  alt: string;
  crop?: string;
  isQuran?: boolean;
  className?: string;
}

const ArchivalSvgPlate: React.FC<{ artKind: ComicArtKind; className?: string }> = ({
  artKind,
  className = '',
}) => {
  switch (artKind) {
    case 'caravan_horizon':
      return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`w-full h-full block ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="khCarSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#163a31" />
              <stop offset="48%" stopColor="#6f5a38" />
              <stop offset="100%" stopColor="#e6c88a" />
            </linearGradient>
            <linearGradient id="khDune1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#c89a4d" />
              <stop offset="100%" stopColor="#8f6327" />
            </linearGradient>
            <linearGradient id="khDune2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7a4f1f" />
              <stop offset="100%" stopColor="#3f2710" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#khCarSky)" />
          {/* Dawn halo & crescent */}
          <circle cx="320" cy="190" r="95" fill="#f7dfa0" opacity="0.28" />
          <circle cx="320" cy="190" r="46" fill="#fbecc0" opacity="0.55" />
          <path d="M510 56 A20 20 0 1 0 526 84 A16 16 0 1 1 510 56 Z" fill="#f6e3ad" opacity="0.88" />
          <g fill="#f6e3ad" opacity="0.7">
            <circle cx="118" cy="64" r="1.5" />
            <circle cx="195" cy="48" r="1.2" />
            <circle cx="445" cy="52" r="1.3" />
            <circle cx="565" cy="112" r="1.4" />
          </g>
          {/* Distant horizon ridges */}
          <path d="M0 245 Q120 205 260 232 T520 218 L640 238 L640 400 L0 400 Z" fill="#b4833e" opacity="0.6" />
          <path d="M0 278 Q180 228 360 264 T640 248 L640 400 L0 400 Z" fill="url(#khDune1)" />
          {/* Distant palm grove silhouette */}
          <g fill="#1d352a" opacity="0.55">
            <rect x="86" y="198" width="5" height="62" />
            <path d="M88 200 Q64 190 52 208 Q72 201 88 204 Z" />
            <path d="M88 199 Q76 178 60 183 Q76 189 88 200 Z" />
            <path d="M89 199 Q106 178 126 186 Q106 190 89 201 Z" />
            <path d="M89 202 Q112 195 128 214 Q108 206 89 204 Z" />
          </g>
          {/* Stylized geometric caravan packs (no human figures or faces) */}
          <g fill="#2b1a0c" opacity="0.88">
            <path d="M236 278 L244 260 L262 258 L272 268 L280 260 L290 262 L288 282 L284 300 L278 300 L276 286 L258 286 L256 300 L250 300 L248 284 Z" />
            <rect x="249" y="250" width="18" height="10" rx="3" fill="#5e3a16" />
            <path d="M312 284 L318 269 L334 267 L342 276 L350 270 L358 272 L356 287 L353 302 L348 302 L346 291 L330 291 L329 302 L324 302 L322 289 Z" />
            <rect x="323" y="261" width="15" height="8" rx="2.5" fill="#70471b" />
            <path d="M386 289 L391 277 L405 276 L412 283 L420 278 L426 280 L424 293 L421 304 L417 304 L415 296 L402 296 L400 304 L396 304 Z" />
          </g>
          {/* Foreground dune with fine engraving hatching */}
          <path d="M0 326 Q210 272 420 318 T640 298 L640 400 L0 400 Z" fill="url(#khDune2)" />
          <path d="M24 345 Q210 296 420 338" fill="none" stroke="#e4bc72" strokeWidth="1" opacity="0.32" />
          <path d="M0 370 Q240 324 520 368" fill="none" stroke="#e4bc72" strokeWidth="0.9" opacity="0.22" />
          {/* Delicate archival frame */}
          <rect x="14" y="14" width="612" height="372" fill="none" stroke="#e8c87e" strokeWidth="1.2" opacity="0.45" />
        </svg>
      );

    case 'justice_scales':
      return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`w-full h-full block ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="khScaleBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0e3b2d" />
              <stop offset="65%" stopColor="#0a2b21" />
              <stop offset="100%" stopColor="#061c15" />
            </linearGradient>
            <linearGradient id="khBrass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f5dfa0" />
              <stop offset="50%" stopColor="#c99a3b" />
              <stop offset="100%" stopColor="#7f5b18" />
            </linearGradient>
            <radialGradient id="khScaleGlow" cx="50%" cy="44%" r="42%">
              <stop offset="0%" stopColor="#e8c570" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0e3b2d" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="400" fill="url(#khScaleBg)" />
          <ellipse cx="320" cy="180" rx="260" ry="170" fill="url(#khScaleGlow)" />
          {/* Subtle geometric octagonal arch framing */}
          <path d="M180 370 L180 185 Q180 60 320 44 Q460 60 460 185 L460 370" fill="none" stroke="#c99a3b" strokeWidth="1.5" opacity="0.32" />
          <path d="M196 370 L196 190 Q196 78 320 62 Q444 78 444 190 L444 370" fill="none" stroke="#c99a3b" strokeWidth="0.9" opacity="0.2" strokeDasharray="5 4" />
          {/* Wooden desk base */}
          <rect x="0" y="330" width="640" height="70" fill="#2b1e12" />
          <line x1="0" y1="330" x2="640" y2="330" stroke="#b58932" strokeWidth="1.5" opacity="0.55" />
          {/* Pedestal & central column */}
          <path d="M250 330 L272 308 L368 308 L390 330 Z" fill="url(#khBrass)" />
          <rect x="313" y="102" width="14" height="206" rx="4" fill="url(#khBrass)" />
          <circle cx="320" cy="100" r="14" fill="url(#khBrass)" />
          <circle cx="320" cy="100" r="6" fill="#0e3b2d" />
          {/* Crossbar beam */}
          <rect x="172" y="116" width="296" height="9" rx="4.5" fill="url(#khBrass)" />
          <circle cx="176" cy="120.5" r="7" fill="url(#khBrass)" />
          <circle cx="464" cy="120.5" r="7" fill="url(#khBrass)" />
          {/* Left pan */}
          <line x1="176" y1="127" x2="132" y2="232" stroke="#dfbe72" strokeWidth="1.8" />
          <line x1="176" y1="127" x2="220" y2="232" stroke="#dfbe72" strokeWidth="1.8" />
          <path d="M124 232 Q176 266 228 232 Z" fill="url(#khBrass)" />
          {/* Right pan */}
          <line x1="464" y1="127" x2="420" y2="232" stroke="#dfbe72" strokeWidth="1.8" />
          <line x1="464" y1="127" x2="508" y2="232" stroke="#dfbe72" strokeWidth="1.8" />
          <path d="M412 232 Q464 266 516 232 Z" fill="url(#khBrass)" />
          {/* Clean parchment scroll on desk with horizontal ink lines only (zero text) */}
          <rect x="64" y="344" width="110" height="34" rx="4" fill="#efe2c2" stroke="#9e7a34" strokeWidth="1" />
          <g stroke="#5e4621" strokeWidth="1.4" opacity="0.6">
            <line x1="78" y1="354" x2="158" y2="354" />
            <line x1="78" y1="361" x2="146" y2="361" />
            <line x1="78" y1="368" x2="154" y2="368" />
          </g>
          {/* Brass calibration weights */}
          <rect x="498" y="312" width="24" height="18" rx="3" fill="url(#khBrass)" />
          <rect x="530" y="319" width="16" height="11" rx="2" fill="url(#khBrass)" />
          <rect x="14" y="14" width="612" height="372" fill="none" stroke="#c99a3b" strokeWidth="1.2" opacity="0.4" />
        </svg>
      );

    case 'noria_wheel':
      return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`w-full h-full block ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="khNorSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#163c46" />
              <stop offset="55%" stopColor="#3c6e68" />
              <stop offset="100%" stopColor="#c4b28a" />
            </linearGradient>
            <linearGradient id="khWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1f6f78" />
              <stop offset="100%" stopColor="#092f38" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#khNorSky)" />
          {/* Aqueduct stone arches */}
          <g fill="#d7c39d" opacity="0.88">
            <rect x="0" y="96" width="640" height="24" />
            <path d="M0 120 L110 120 L110 290 L86 290 L86 196 Q86 150 48 150 Q10 150 10 196 L10 290 L0 290 Z" />
            <path d="M410 120 L640 120 L640 290 L612 290 L612 194 Q612 150 562 150 Q512 150 512 194 L512 290 L476 290 L476 194 Q476 150 442 150 L410 150 Z" />
          </g>
          {/* Large timber noria waterwheel */}
          <g transform="translate(300 220)" stroke="#5b391a" fill="none">
            <circle r="118" strokeWidth="14" stroke="#6c4521" />
            <circle r="102" strokeWidth="3" stroke="#9e6d36" />
            <circle r="18" fill="#4e2e14" stroke="#c99a3b" strokeWidth="3" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <line x1="18" y1="0" x2="112" y2="0" stroke="#784e26" strokeWidth="4" />
                <rect x="116" y="-8" width="14" height="16" rx="2" fill="#8b5d2b" stroke="#472911" strokeWidth="1.5" />
              </g>
            ))}
          </g>
          {/* Flowing water basin */}
          <rect x="0" y="302" width="640" height="98" fill="url(#khWater)" />
          <g stroke="#a8e3df" strokeWidth="1.5" opacity="0.45" fill="none">
            <path d="M40 326 Q110 318 180 328 T320 324 T480 328 T620 322" />
            <path d="M20 356 Q140 348 260 358 T520 352" />
          </g>
          {/* Cascading water droplets from wheel */}
          <g fill="#c9f3ee" opacity="0.6">
            <ellipse cx="182" cy="240" rx="3" ry="9" />
            <ellipse cx="178" cy="272" rx="2.5" ry="12" />
            <ellipse cx="192" cy="292" rx="3" ry="8" />
          </g>
          <rect x="14" y="14" width="612" height="372" fill="none" stroke="#e8c87e" strokeWidth="1.2" opacity="0.42" />
        </svg>
      );

    case 'bimaristan_vials':
      return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`w-full h-full block ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="khBimBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#12312a" />
              <stop offset="100%" stopColor="#091a16" />
            </linearGradient>
            <linearGradient id="khGlassTeal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9ce5dc" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#14635c" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="khGlassAmber" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fae09f" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#a76d1f" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#khBimBg)" />
          {/* Shelving wall arches */}
          <path d="M90 320 L90 120 Q90 64 160 64 Q230 64 230 120 L230 320" fill="none" stroke="#b58d3b" strokeWidth="1.3" opacity="0.28" />
          <path d="M250 320 L250 100 Q250 48 320 48 Q390 48 390 100 L390 320" fill="none" stroke="#b58d3b" strokeWidth="1.3" opacity="0.34" />
          <path d="M410 320 L410 120 Q410 64 480 64 Q550 64 550 120 L550 320" fill="none" stroke="#b58d3b" strokeWidth="1.3" opacity="0.28" />
          {/* Apothecary timber table */}
          <rect x="0" y="308" width="640" height="92" fill="#2e1f11" />
          <line x1="0" y1="308" x2="640" y2="308" stroke="#c99a3b" strokeWidth="1.6" opacity="0.5" />
          {/* Mortar & pestle */}
          <path d="M110 270 L186 270 L174 308 L122 308 Z" fill="#c99a3b" />
          <rect x="116" y="304" width="64" height="6" rx="2" fill="#8b641e" />
          <rect x="164" y="218" width="10" height="58" rx="4" transform="rotate(28 164 218)" fill="#f2d68f" />
          {/* Tall alembic amber flask */}
          <rect x="278" y="128" width="22" height="56" rx="4" fill="url(#khGlassAmber)" stroke="#f7e2aa" strokeWidth="1.2" />
          <ellipse cx="289" cy="248" rx="56" ry="60" fill="url(#khGlassAmber)" stroke="#f7e2aa" strokeWidth="1.4" />
          <ellipse cx="268" cy="228" rx="10" ry="20" fill="#fff9e3" opacity="0.32" />
          {/* Teal apothecary bottle */}
          <rect x="386" y="182" width="18" height="38" rx="3" fill="url(#khGlassTeal)" stroke="#b5efe8" strokeWidth="1.2" />
          <path d="M362 222 Q395 206 428 222 L428 308 L362 308 Z" fill="url(#khGlassTeal)" stroke="#b5efe8" strokeWidth="1.3" />
          <ellipse cx="378" cy="256" rx="6" ry="22" fill="#e6fffc" opacity="0.3" />
          {/* Botanical branch */}
          <g stroke="#85b57c" strokeWidth="2.2" fill="#5e9158">
            <path d="M472 308 Q490 250 538 205" fill="none" />
            <ellipse cx="502" cy="258" rx="14" ry="6" transform="rotate(-35 502 258)" />
            <ellipse cx="520" cy="232" rx="13" ry="5.5" transform="rotate(22 520 232)" />
            <ellipse cx="536" cy="206" rx="11" ry="5" transform="rotate(-55 536 206)" />
          </g>
          {/* Blank archival recipe card with horizontal ink lines only */}
          <rect x="444" y="332" width="128" height="44" rx="4" fill="#efe2c4" />
          <g stroke="#644a24" strokeWidth="1.4" opacity="0.6">
            <line x1="458" y1="345" x2="556" y2="345" />
            <line x1="458" y1="354" x2="538" y2="354" />
            <line x1="458" y1="363" x2="550" y2="363" />
          </g>
          <rect x="14" y="14" width="612" height="372" fill="none" stroke="#c99a3b" strokeWidth="1.2" opacity="0.4" />
        </svg>
      );

    case 'red_sea_dhow':
      return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`w-full h-full block ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="khSeaSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f2940" />
              <stop offset="56%" stopColor="#285873" />
              <stop offset="100%" stopColor="#d9b478" />
            </linearGradient>
            <linearGradient id="khSea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#144c63" />
              <stop offset="100%" stopColor="#072230" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#khSeaSky)" />
          <circle cx="486" cy="142" r="42" fill="#f8e3a8" opacity="0.7" />
          {/* Sea waves */}
          <rect x="0" y="254" width="640" height="146" fill="url(#khSea)" />
          <g stroke="#92d4df" strokeWidth="1.5" fill="none" opacity="0.35">
            <path d="M0 282 Q90 272 180 284 T360 282 T540 284 T640 278" />
            <path d="M20 326 Q130 314 240 328 T460 324 T640 328" />
            <path d="M0 364 Q160 354 320 366 T640 362" />
          </g>
          {/* Classic wooden dhow with lateen sails (no crew silhouettes) */}
          <g transform="translate(290 250)">
            {/* Mast & yard */}
            <line x1="0" y1="0" x2="-12" y2="-156" stroke="#3b2310" strokeWidth="7" />
            <line x1="-112" y1="-22" x2="86" y2="-182" stroke="#4f3117" strokeWidth="5" />
            {/* Main billowing lateen sail */}
            <path d="M84 -178 Q-12 -106 -110 -24 Q8 -34 72 -58 Q62 -118 84 -178 Z" fill="#f3e6c7" stroke="#c7a96d" strokeWidth="1.5" />
            <path d="M72 -152 Q4 -98 -68 -36" fill="none" stroke="#c7a96d" strokeWidth="1" opacity="0.45" />
            {/* Rear smaller sail */}
            <path d="M-86 -102 Q-130 -64 -168 -18 Q-108 -22 -84 -38 Z" fill="#e6d3ad" stroke="#bfa063" strokeWidth="1.2" />
            {/* Curved hull */}
            <path d="M-168 -8 Q-144 38 -56 42 L84 42 Q158 34 198 -22 L176 -26 Q142 8 82 14 L-126 14 Q-152 6 -168 -8 Z" fill="#4f2f16" stroke="#c99a3b" strokeWidth="1.4" />
            <line x1="-118" y1="22" x2="108" y2="22" stroke="#c99a3b" strokeWidth="1" opacity="0.55" />
          </g>
          {/* Compass rose watermark */}
          <g transform="translate(88 86)" stroke="#f6e3ad" opacity="0.42" fill="none">
            <circle r="28" strokeWidth="1.2" />
            <path d="M0 -34 L5 -5 L34 0 L5 5 L0 34 L-5 5 L-34 0 L-5 -5 Z" fill="#f6e3ad" fillOpacity="0.22" strokeWidth="1" />
          </g>
          <rect x="14" y="14" width="612" height="372" fill="none" stroke="#e8c87e" strokeWidth="1.2" opacity="0.4" />
        </svg>
      );

    case 'cedar_chest':
      return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`w-full h-full block ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="khChestBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#143d2f" />
              <stop offset="100%" stopColor="#081f17" />
            </linearGradient>
            <linearGradient id="khWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7a4c25" />
              <stop offset="100%" stopColor="#3c220d" />
            </linearGradient>
            <linearGradient id="khGoldBar" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9e7420" />
              <stop offset="50%" stopColor="#f2d68b" />
              <stop offset="100%" stopColor="#8c6318" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#khChestBg)" />
          <ellipse cx="320" cy="215" rx="220" ry="110" fill="#d9ad4e" opacity="0.14" />
          {/* Marble alcove floor */}
          <rect x="0" y="308" width="640" height="92" fill="#231c15" />
          <line x1="0" y1="308" x2="640" y2="308" stroke="#c99a3b" strokeWidth="1.5" opacity="0.45" />
          {/* Cedar archival chest */}
          <rect x="148" y="182" width="344" height="142" rx="8" fill="url(#khWood)" stroke="#b38732" strokeWidth="2" />
          <path d="M138 184 Q148 118 220 118 L420 118 Q492 118 502 184 Z" fill="#633a19" stroke="#c99a3b" strokeWidth="2" />
          {/* Ornamental brass bands */}
          <rect x="208" y="118" width="18" height="206" fill="url(#khGoldBar)" />
          <rect x="414" y="118" width="18" height="206" fill="url(#khGoldBar)" />
          {/* Subtle brass clasp */}
          <rect x="298" y="176" width="44" height="52" rx="8" fill="url(#khGoldBar)" stroke="#5c3f0e" strokeWidth="2" />
          <circle cx="320" cy="198" r="6" fill="#3a230b" />
          <path d="M317 202 L323 202 L325 216 L315 216 Z" fill="#3a230b" />
          {/* Faint golden aura around lid symbolizing preserved sheets */}
          <path d="M168 156 L472 156" stroke="#f5dfa0" strokeWidth="1" opacity="0.4" />
          <rect x="14" y="14" width="612" height="372" fill="none" stroke="#c99a3b" strokeWidth="1.2" opacity="0.4" />
        </svg>
      );

    case 'carved_minbar':
      return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`w-full h-full block ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="khMinBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#163b2d" />
              <stop offset="100%" stopColor="#091d15" />
            </linearGradient>
            <linearGradient id="khLightBeam" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#f8e5ac" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#f8e5ac" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#khMinBg)" />
          {/* Soft diagonal light shaft */}
          <polygon points="220,0 440,0 520,400 120,400" fill="url(#khLightBeam)" />
          {/* Mihrab arch background */}
          <path d="M190 360 L190 156 Q190 54 320 42 Q450 54 450 156 L450 360" fill="#0d2c20" stroke="#c99a3b" strokeWidth="2.5" opacity="0.88" />
          <path d="M212 360 L212 162 Q212 78 320 68 Q428 78 428 162 L428 360" fill="none" stroke="#c99a3b" strokeWidth="1" opacity="0.45" />
          {/* Carved wooden minbar steps */}
          <g fill="#6d4320" stroke="#c99a3b" strokeWidth="1.5">
            <rect x="266" y="186" width="108" height="174" />
            <rect x="242" y="230" width="24" height="130" />
            <rect x="218" y="274" width="24" height="86" />
            <rect x="194" y="314" width="24" height="46" />
            {/* Small carved top canopy */}
            <path d="M258 186 L320 128 L382 186 Z" fill="#523015" />
          </g>
          {/* Geometric star rosette on minbar flank */}
          <circle cx="320" cy="248" r="24" fill="none" stroke="#e4c274" strokeWidth="1.4" opacity="0.65" />
          <path d="M320 226 L326 242 L342 248 L326 254 L320 270 L314 254 L298 248 L314 242 Z" fill="#e4c274" opacity="0.42" />
          {/* Hanging brass lamp */}
          <line x1="320" y1="0" x2="320" y2="86" stroke="#d4aa4d" strokeWidth="1.4" />
          <path d="M306 86 L334 86 L328 108 L312 108 Z" fill="#e8c36c" opacity="0.85" />
          <rect x="14" y="14" width="612" height="372" fill="none" stroke="#c99a3b" strokeWidth="1.2" opacity="0.4" />
        </svg>
      );

    case 'dome_minaret':
    default:
      return (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className={`w-full h-full block ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="khDomSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0e2c30" />
              <stop offset="56%" stopColor="#1e4e45" />
              <stop offset="100%" stopColor="#dfb974" />
            </linearGradient>
          </defs>
          <rect width="640" height="400" fill="url(#khDomSky)" />
          <circle cx="320" cy="238" r="140" fill="#f7e2a8" opacity="0.18" />
          <path d="M120 62 A18 18 0 1 0 134 88 A14 14 0 1 1 120 62 Z" fill="#f5dfa0" opacity="0.86" />
          {/* City skyline silhouette */}
          <path d="M0 320 L0 264 L64 264 L64 240 L106 240 L106 264 L166 264 L166 248 L212 248 L212 320 Z" fill="#0d2a22" opacity="0.7" />
          <path d="M430 320 L430 248 L480 248 L480 266 L544 266 L544 238 L586 238 L586 264 L640 264 L640 320 Z" fill="#0d2a22" opacity="0.7" />
          {/* Central dome & drum */}
          <rect x="234" y="218" width="172" height="106" fill="#0f3829" stroke="#c99a3b" strokeWidth="1.2" />
          <path d="M234 220 Q234 118 320 112 Q406 118 406 220 Z" fill="#18523d" stroke="#d9ae4e" strokeWidth="1.8" />
          {/* Finial */}
          <line x1="320" y1="84" x2="320" y2="112" stroke="#f0d386" strokeWidth="2.4" />
          <circle cx="320" cy="96" r="5" fill="#f0d386" />
          {/* Side minarets */}
          <g fill="#123f2e" stroke="#c99a3b" strokeWidth="1.3">
            <rect x="176" y="138" width="28" height="186" />
            <polygon points="172,138 190,94 208,138" fill="#1c5640" />
            <rect x="436" y="138" width="28" height="186" />
            <polygon points="432,138 450,94 468,138" fill="#1c5640" />
          </g>
          {/* Illuminated arch openings */}
          <g fill="#f5d98e" opacity="0.75">
            <path d="M270 296 L270 260 Q282 246 294 260 L294 296 Z" />
            <path d="M308 296 L308 256 Q320 242 332 256 L332 296 Z" />
            <path d="M346 296 L346 260 Q358 246 370 260 L370 296 Z" />
          </g>
          <rect x="0" y="324" width="640" height="76" fill="#091f17" />
          <rect x="14" y="14" width="612" height="372" fill="none" stroke="#e8c87e" strokeWidth="1.2" opacity="0.42" />
        </svg>
      );
  }
};

export const KhilafaComicPlate: React.FC<KhilafaComicPlateProps> = ({
  artKind,
  alt,
  crop = 'object-center',
  isQuran = false,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const imgUrl = GENERATED_PLATES[artKind];

  if (!imgUrl || failed) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-[#102e23] ${className}`}>
        <ArchivalSvgPlate artKind={isQuran && artKind === 'mushaf_golden' ? 'cedar_chest' : artKind} />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#102e23] ${className}`}>
      <img
        src={imgUrl}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${crop} select-none pointer-events-none`}
      />
      {isQuran && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-[#d2a444]/40"
        />
      )}
    </div>
  );
};
