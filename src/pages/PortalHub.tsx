import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { ProgressModal } from '../components/ProgressModal';
import { HUB_CARDS } from '../data/hubCards';
import {
  CARD_IMAGE_SIZES,
  CARD_OPTIMIZED_WIDTHS,
  HERO_IMAGE_SIZES,
  HERO_IMAGE_SRC,
  HERO_OPTIMIZED_WIDTHS,
  optimizedWebpSrcSet,
} from '../utils/responsiveImages';
import { playSound } from '../utils/sound';

type CategoryFilter = 'all' | 'games' | 'action' | 'studio';

const OasisMemoryArt: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 400 250"
    preserveAspectRatio="xMidYMid slice"
    className={`w-full h-full block ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="omSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#05211c" />
        <stop offset="55%" stopColor="#0b4638" />
        <stop offset="100%" stopColor="#126149" />
      </linearGradient>
      <radialGradient id="omGlow" cx="50%" cy="48%" r="48%">
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
        <stop offset="50%" stopColor="#34d399" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="omWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0e7490" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#042f2e" />
      </linearGradient>
      <linearGradient id="omCardBack" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#0f513e" />
        <stop offset="50%" stopColor="#0b3a2e" />
        <stop offset="100%" stopColor="#06221b" />
      </linearGradient>
      <linearGradient id="omCardFace" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="55%" stopColor="#fef3c7" />
        <stop offset="100%" stopColor="#fde68a" />
      </linearGradient>
      <linearGradient id="omGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="omSand" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d99a3e" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#5b3413" />
      </linearGradient>
      <filter id="omShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#02130f" floodOpacity="0.6" />
      </filter>
    </defs>

    {/* Twilight oasis sky & ambient glow */}
    <rect width="400" height="250" fill="url(#omSky)" />
    <ellipse cx="200" cy="118" rx="185" ry="110" fill="url(#omGlow)" />

    {/* Crescent moon & subtle stars */}
    <g fill="#fef08a" opacity="0.9">
      <circle cx="48" cy="36" r="1.5" />
      <circle cx="96" cy="24" r="1.2" />
      <circle cx="312" cy="32" r="1.6" />
      <circle cx="358" cy="48" r="1.2" />
      <circle cx="248" cy="22" r="1.4" />
      <circle cx="142" cy="44" r="1" />
      <circle cx="282" cy="58" r="1.1" />
    </g>
    <path
      d="M342 26 A16 16 0 1 0 356 48 A12.5 12.5 0 1 1 342 26 Z"
      fill="url(#omGold)"
      opacity="0.92"
    />

    {/* Distant sand dunes & reflecting pool */}
    <path d="M0 176 Q105 148 200 172 T400 162 L400 250 L0 250 Z" fill="url(#omSand)" opacity="0.48" />
    <path d="M0 198 Q120 186 205 196 T400 190 L400 250 L0 250 Z" fill="url(#omWater)" />
    <ellipse cx="200" cy="214" rx="130" ry="14" fill="#fde68a" opacity="0.16" />
    <ellipse cx="200" cy="226" rx="76" ry="7" fill="#5eead4" opacity="0.18" />

    {/* Stylized palm silhouettes framing sides (flora only) */}
    <g fill="#062921" opacity="0.88">
      <path d="M18 200 Q24 140 34 86 L40 87 Q34 142 30 202 Z" />
      <path d="M36 88 Q8 78 -8 104 Q16 92 36 94 Z" />
      <path d="M36 86 Q20 52 -4 58 Q18 68 34 88 Z" />
      <path d="M38 86 Q56 54 84 62 Q58 68 40 90 Z" />
      <path d="M38 90 Q70 84 90 108 Q64 96 38 95 Z" />

      <path d="M382 204 Q376 144 366 90 L360 91 Q366 146 370 206 Z" />
      <path d="M364 92 Q392 82 408 108 Q384 96 364 98 Z" />
      <path d="M364 90 Q380 56 404 62 Q382 72 366 92 Z" />
      <path d="M362 90 Q344 58 316 66 Q342 72 360 94 Z" />
      <path d="M362 94 Q330 88 310 112 Q336 100 362 99 Z" />
    </g>

    {/* Ornamental back-left face-down card */}
    <g transform="translate(88 128) rotate(-20)" filter="url(#omShadow)">
      <rect x="-34" y="-48" width="68" height="96" rx="9" fill="url(#omCardBack)" stroke="url(#omGold)" strokeWidth="2.4" />
      <rect x="-27" y="-41" width="54" height="82" rx="6" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
      <path d="M0 -24 L8 -8 L24 0 L8 8 L0 24 L-8 8 L-24 0 L-8 -8 Z" fill="none" stroke="url(#omGold)" strokeWidth="1.6" />
      <circle cx="0" cy="0" r="6" fill="#2dd4bf" opacity="0.75" />
    </g>

    {/* Ornamental back-right face-down card */}
    <g transform="translate(312 128) rotate(20)" filter="url(#omShadow)">
      <rect x="-34" y="-48" width="68" height="96" rx="9" fill="url(#omCardBack)" stroke="url(#omGold)" strokeWidth="2.4" />
      <rect x="-27" y="-41" width="54" height="82" rx="6" fill="none" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
      <path d="M0 -24 L8 -8 L24 0 L8 8 L0 24 L-8 8 L-24 0 L-8 -8 Z" fill="none" stroke="url(#omGold)" strokeWidth="1.6" />
      <circle cx="0" cy="0" r="6" fill="#f59e0b" opacity="0.75" />
    </g>

    {/* Glowing golden matching arc connecting the two flipped hero cards */}
    <path
      d="M150 62 Q200 24 250 62"
      fill="none"
      stroke="#fef08a"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeDasharray="6 4"
      opacity="0.95"
    />
    <circle cx="200" cy="43" r="10" fill="#fde68a" opacity="0.35" />
    <path d="M200 30 L203 40 L213 43 L203 46 L200 56 L197 46 L187 43 L197 40 Z" fill="#fffbeb" />

    {/* Center-left flipped glowing matching card (Golden Lantern) */}
    <g transform="translate(152 122) rotate(-8)" filter="url(#omShadow)">
      <rect x="-42" y="-58" width="84" height="116" rx="11" fill="url(#omCardFace)" stroke="url(#omGold)" strokeWidth="3.2" />
      <rect x="-34" y="-50" width="68" height="100" rx="7" fill="none" stroke="#d97706" strokeWidth="1.2" opacity="0.55" />
      <circle cx="0" cy="-2" r="24" fill="#fde68a" opacity="0.6" />
      {/* Detailed brass lantern icon */}
      <circle cx="0" cy="-24" r="4" fill="none" stroke="#92400e" strokeWidth="2.2" />
      <path d="M-12 -14 Q0 -25 12 -14 Z" fill="#b45309" />
      <rect x="-11" y="-14" width="22" height="28" rx="6" fill="#0f766e" stroke="#92400e" strokeWidth="2.2" />
      <rect x="-7" y="-9" width="14" height="18" rx="4" fill="#fef08a" />
      <circle cx="0" cy="0" r="4.5" fill="#f59e0b" />
      <path d="M-13 14 L13 14 L9 22 L-9 22 Z" fill="#b45309" />
      <rect x="-18" y="31" width="36" height="5" rx="2.5" fill="#0f766e" opacity="0.85" />
    </g>

    {/* Center-right flipped glowing matching card (Mirrored Match!) */}
    <g transform="translate(248 122) rotate(8)" filter="url(#omShadow)">
      <rect x="-42" y="-58" width="84" height="116" rx="11" fill="url(#omCardFace)" stroke="url(#omGold)" strokeWidth="3.2" />
      <rect x="-34" y="-50" width="68" height="100" rx="7" fill="none" stroke="#d97706" strokeWidth="1.2" opacity="0.55" />
      <circle cx="0" cy="-2" r="24" fill="#fde68a" opacity="0.6" />
      {/* Matching brass lantern icon */}
      <circle cx="0" cy="-24" r="4" fill="none" stroke="#92400e" strokeWidth="2.2" />
      <path d="M-12 -14 Q0 -25 12 -14 Z" fill="#b45309" />
      <rect x="-11" y="-14" width="22" height="28" rx="6" fill="#0f766e" stroke="#92400e" strokeWidth="2.2" />
      <rect x="-7" y="-9" width="14" height="18" rx="4" fill="#fef08a" />
      <circle cx="0" cy="0" r="4.5" fill="#f59e0b" />
      <path d="M-13 14 L13 14 L9 22 L-9 22 Z" fill="#b45309" />
      <rect x="-18" y="31" width="36" height="5" rx="2.5" fill="#0f766e" opacity="0.85" />
    </g>

    {/* Sparkling match burst particles */}
    <g fill="#fffbeb">
      <path d="M112 72 L114 78 L120 80 L114 82 L112 88 L110 82 L104 80 L110 78 Z" />
      <path d="M290 76 L292 81 L297 83 L292 85 L290 90 L288 85 L283 83 L288 81 Z" />
      <path d="M200 170 L203 177 L210 180 L203 183 L200 190 L197 183 L190 180 L197 177 Z" fill="#fde68a" />
      <circle cx="128" cy="186" r="2.2" fill="#5eead4" opacity="0.9" />
      <circle cx="272" cy="188" r="2.2" fill="#fde68a" opacity="0.9" />
      <circle cx="200" cy="96" r="2" opacity="0.95" />
    </g>
  </svg>
);

const MediaImage: React.FC<{
  src: string;
  alt: string;
  icon: string;
  fallbackBg: string;
  className?: string;
  cardId?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'auto' | 'low';
  sizes?: string;
  optimizedWidths?: readonly number[];
  width?: number;
  height?: number;
}> = ({
  src,
  alt,
  icon,
  fallbackBg,
  className = '',
  cardId,
  loading = 'lazy',
  fetchPriority = 'auto',
  sizes,
  optimizedWidths = CARD_OPTIMIZED_WIDTHS,
  width = 640,
  height = 400,
}) => {
  const [failed, setFailed] = useState(false);

  if (cardId === 'oasis-memory') {
    return <OasisMemoryArt className={className} />;
  }

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${fallbackBg} flex flex-col items-center justify-center relative overflow-hidden ${className}`}
      >
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, #fff 1px, transparent 1px), radial-gradient(circle at 75% 75%, #fcca66 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <Icon name={icon} size={44} className="text-white/90 relative z-10" />
      </div>
    );
  }

  const webpSrcSet = sizes ? optimizedWebpSrcSet(src, optimizedWidths) : undefined;
  const image = (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );

  if (!webpSrcSet) return image;

  return (
    <picture className="block w-full h-full">
      <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} />
      {image}
    </picture>
  );
};

export const PortalHub: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, globalXp } = useApp();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [showBackup, setShowBackup] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const isAr = lang === 'ar';
  const handleInternalLink =
    (route: string, after?: () => void) => (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      playSound('click');
      after?.();
      navigate(route);
    };
  const totalCount = HUB_CARDS.length;
  const gamesCount = HUB_CARDS.filter((c) => c.category === 'games').length;
  const actionCount = HUB_CARDS.filter((c) => c.isAction).length;
  const studioCount = HUB_CARDS.filter((c) => c.category === 'studio' || c.inStudio).length;
  const filteredCards =
    filter === 'all'
      ? HUB_CARDS
      : filter === 'action'
        ? HUB_CARDS.filter((c) => c.isAction)
        : filter === 'studio'
          ? HUB_CARDS.filter((c) => c.category === 'studio' || c.inStudio)
          : HUB_CARDS.filter((c) => c.category === filter);

  const heroCard = HUB_CARDS[0];
  const khilafaDoneCount = (() => {
    try {
      const raw = localStorage.getItem('khilafaCompleted');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  })();

  return (
    <div className="min-h-screen bg-light-background text-light-on-background flex flex-col">
      {/* Top Navigation Header */}
      <header className="sticky top-0 z-40 bg-light-surface/97 md:backdrop-blur-md border-b border-light-outline-variant/60">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          {/* Brand Wordmark */}
          <a
            href="/"
            onClick={handleInternalLink('/')}
            className="flex items-center gap-3 cursor-pointer text-start shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-light-primary flex items-center justify-center border border-accent/60 shadow-sm shrink-0 animate-float-soft">
              <Icon name="auto_awesome" size={20} className="text-accent" />
            </div>
            <span className="font-display font-bold text-xl text-light-primary whitespace-nowrap">
              {isAr ? 'نور وقلم' : 'Noor & Qalam'}
            </span>
          </a>

          {/* Center Nav */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            <button
              onClick={() => {
                playSound('click');
                setFilter('all');
                document.getElementById('hub-library')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-light-primary border-b-2 border-accent pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'المكتبة' : 'Library'}
            </button>
            <a
              href="/khilafa"
              onClick={handleInternalLink('/khilafa')}
              className="text-light-on-surface-variant hover:text-light-primary transition-colors pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'سجل الخلافة' : 'Khilafa Chronicle'}
            </a>
            <a
              href="/qalam-studio"
              onClick={handleInternalLink('/qalam-studio')}
              className="text-light-on-surface-variant hover:text-light-primary transition-colors pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'استوديو قلم' : 'Qalam Studio'}
            </a>
            <a
              href="/al-mizan"
              onClick={handleInternalLink('/al-mizan')}
              className="text-light-on-surface-variant hover:text-light-primary transition-colors pb-1 cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'الميزان' : 'Al-Mizan'}
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono font-bold text-light-secondary tabular-nums me-1">
              <Icon name="stars" size={15} className="text-accent" />
              {globalXp.toLocaleString()} {isAr ? 'نقطة' : 'XP'}
            </span>
            <button
              onClick={() => {
                toggleSound();
              }}
              title={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute Audio') : isAr ? 'تفعيل الصوت' : 'Enable Audio'}
              className="w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button
              onClick={() => {
                playSound('click');
                toggleLang();
              }}
              className="px-3 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>
            <button
              onClick={() => {
                playSound('click');
                setMobileMenuOpen(true);
              }}
              aria-label={isAr ? 'فتح القائمة الجانبية' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary flex items-center justify-center transition-colors cursor-pointer"
            >
              <Icon name="menu" size={19} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Sidebar */}
      {mobileMenuOpen && (
      <div className="mobile-drawer-overlay md:hidden fixed inset-0 z-50">
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'قائمة التنقل' : 'Navigation menu'}
          className={`mobile-drawer-panel-${isAr ? 'rtl' : 'ltr'} absolute top-0 bottom-0 start-0 w-[82%] max-w-xs bg-light-surface border-e border-accent/30 shadow-2xl flex flex-col`}
        >
          {/* Sidebar Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-light-outline-variant/60 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-light-primary flex items-center justify-center border border-accent/60">
                <Icon name="auto_awesome" size={18} className="text-accent" />
              </div>
              <span className="font-display font-bold text-lg text-light-primary">
                {isAr ? 'نور وقلم' : 'Noor & Qalam'}
              </span>
            </div>
            <button
              onClick={() => {
                playSound('click');
                setMobileMenuOpen(false);
              }}
              aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}
              className="w-9 h-9 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-primary flex items-center justify-center cursor-pointer"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          {/* XP Summary */}
          <div className="px-4 py-3 bg-light-primary/5 border-b border-light-outline-variant/50 flex items-center justify-between text-xs">
            <span className="font-semibold text-light-on-surface-variant">
              {isAr ? 'إجمالي النقاط' : 'Total Progress'}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-light-secondary tabular-nums">
              <Icon name="stars" size={14} className="text-accent" />
              {globalXp.toLocaleString()} {isAr ? 'نقطة' : 'XP'}
            </span>
          </div>

          {/* Sidebar Nav Links */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            <div>
              <button
                onClick={() => {
                  playSound('click');
                  setFilter('all');
                  setMobileMenuOpen(false);
                  document.getElementById('hub-library')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl bg-light-primary text-white font-bold text-sm cursor-pointer active:scale-[0.98]"
              >
                <Icon name="grid_view" size={18} className="text-accent" />
                {isAr ? 'المكتبة الرئيسية' : 'Library Home'}
              </button>
            </div>

            <div className="space-y-1">
              <div className="px-3 text-[11px] font-bold text-light-outline uppercase tracking-wide mb-1.5">
                {isAr ? 'الألعاب التفاعلية' : 'Games'}
              </div>
              {HUB_CARDS.filter((c) => c.category === 'games').map((card) => (
                <a
                  key={card.id}
                  href={card.route}
                  onClick={handleInternalLink(card.route, () => setMobileMenuOpen(false))}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-start text-sm font-semibold text-light-on-surface hover:bg-light-surface-container active:scale-[0.98] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon name={card.icon} size={18} className="text-light-primary shrink-0" />
                    <span className="truncate">{isAr ? card.titleAr : card.titleEn}</span>
                  </span>
                  <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={15} className="text-light-outline shrink-0" />
                </a>
              ))}
            </div>

            <div className="space-y-1">
              <div className="px-3 text-[11px] font-bold text-light-outline uppercase tracking-wide mb-1.5">
                {isAr ? 'التعلّم والخط العربي' : 'Learning & Studio'}
              </div>
              {HUB_CARDS.filter((c) => c.category === 'studio' || c.inStudio).map((card) => (
                <a
                  key={card.id}
                  href={card.route}
                  onClick={handleInternalLink(card.route, () => setMobileMenuOpen(false))}
                  className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-start text-sm font-semibold text-light-on-surface hover:bg-light-surface-container active:scale-[0.98] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon name={card.icon} size={18} className="text-light-secondary shrink-0" />
                    <span className="truncate">{isAr ? card.titleAr : card.titleEn}</span>
                  </span>
                  <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={15} className="text-light-outline shrink-0" />
                </a>
              ))}
            </div>
          </nav>

          {/* Sidebar Footer Actions */}
          <div className="p-3.5 border-t border-light-outline-variant/60 space-y-2 shrink-0 bg-light-surface-container-low">
            <button
              onClick={() => {
                playSound('click');
                setMobileMenuOpen(false);
                setShowBackup(true);
              }}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-light-outline-variant bg-white hover:border-accent text-light-primary font-bold text-xs cursor-pointer"
            >
              <Icon name="settings" size={15} />
              {isAr ? 'إدارة البيانات والنسخ الاحتياطي' : 'Data & Backup'}
            </button>
          </div>
        </aside>
      </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Hero Spotlight — Khilafa & Golden Age Chronicle */}
        <section className="relative rounded-2xl overflow-hidden border border-[#C99A3B]/50 shadow-lg bg-[#0E3F2D] text-white animate-fade-up">
          <div className="grid lg:grid-cols-12 items-stretch min-h-[340px]">
            {/* Text Side */}
            <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between relative z-10 bg-gradient-to-b from-[#0E3F2D] via-[#0E3F2D] to-[#082419]">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#E8C87A] flex items-center gap-2">
                  <Icon name="menu_book" size={16} />
                  <span>{isAr ? 'سلسلة القصص المصوّرة الموثّقة · التعلّم والاستوديو' : 'Verified Illustrated Chronicle · Learning & Studio'}</span>
                </p>

                <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
                  {isAr ? 'سجل الخلافة والعصور الذهبية' : 'Khilafa & Golden Age Chronicle'}
                </h1>

                <p className="text-stone-200 text-sm sm:text-base leading-relaxed max-w-xl">
                  {isAr
                    ? 'اكتشف سيرة الخلفاء والصحابة وحواضر العلم، وقصص «الأدلة المادية على وجود الله» والآيات القرآنية التي وافقها العلم للشيخ الشعراوي، عبر 6 فروع و20 فصلاً و122 لوحة تفاعلية.'
                    : 'Explore the Rightly Guided Caliphs, Companions, Golden Age centers, and Sheikh al-Shaarawi’s “Material Proofs of Allah” across 6 branches, 20 chapters, and 122 interactive panels.'}
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-5">
                <a
                  href="/khilafa"
                  onClick={handleInternalLink('/khilafa')}
                  className="cta-shimmer btn-spring inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C99A3B] hover:bg-[#b88b2f] text-[#1f1604] font-bold text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Icon name="menu_book" size={18} />
                  {isAr ? 'افتح سجل الخلافة' : 'Open Khilafa Chronicle'}
                </a>

                <div className="flex items-center gap-2.5 text-white">
                  <Icon name="auto_stories" size={20} className="text-[#E8C87A]" />
                  <div className="leading-tight">
                    <div className="text-[11px] text-stone-300">
                      {isAr ? 'التقدّم في الفصول' : 'Chapters Progress'}
                    </div>
                    <div dir="ltr" className="font-mono font-bold text-base tabular-nums">
                      {khilafaDoneCount} / 20
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Side */}
            <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full overflow-hidden">
              <MediaImage
                src={HERO_IMAGE_SRC}
                alt={isAr ? heroCard.titleAr : heroCard.titleEn}
                icon={heroCard.icon}
                fallbackBg={heroCard.fallbackBg}
                loading="eager"
                fetchPriority="high"
                sizes={HERO_IMAGE_SIZES}
                optimizedWidths={HERO_OPTIMIZED_WIDTHS}
                width={800}
                height={500}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-4 start-4 end-4 flex items-center justify-between gap-2 text-white text-xs font-semibold">
                <span>{isAr ? '6 فروع · 122 لوحة تفاعلية · مختبر الأدلة العلمية' : '6 Branches · 122 Interactive Panels · Science Lab'}</span>
                <span dir="ltr" className="font-mono text-[#E8C87A] tabular-nums">{totalCount} / {totalCount}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Library Header & Filters */}
        <section id="hub-library" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-light-outline-variant/60 pb-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-light-primary">
                {isAr ? 'المكتبة التفاعلية' : 'Interactive Library'}
              </h2>
              <div className="section-rule-grow h-0.5 w-16 bg-accent rounded-full mt-1.5" aria-hidden="true" />
              <p className="text-sm text-light-on-surface-variant mt-1.5">
                {isAr
                  ? 'جميع الألعاب واستوديوهات الخط جاهزة للعب والتجربة فوراً مع حفظ محلي آمن.'
                  : 'All games and calligraphy studios are ready with rich bundled content and local saving.'}
              </p>
            </div>

            {/* Segmented Filter Controls */}
            <div className="flex flex-wrap items-center gap-1.5 bg-light-surface-container p-1 rounded-xl">
              {(
                [
                  { id: 'all', ar: `الكل (${totalCount})`, en: `All (${totalCount})` },
                  { id: 'games', ar: `الألعاب (${gamesCount})`, en: `Games (${gamesCount})` },
                  { id: 'action', ar: `ألعاب حركية (${actionCount})`, en: `Action Games (${actionCount})` },
                  { id: 'studio', ar: `التعلّم والاستوديو (${studioCount})`, en: `Learning & Studio (${studioCount})` },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      playSound('click');
                      setFilter(tab.id);
                    }}
                    className={`btn-spring px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-white shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-primary'
                    }`}
                  >
                    {isAr ? tab.ar : tab.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 8-Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {filteredCards.map((card, idx) => (
              <article
                key={card.id}
                className={`hub-card-cv card-interactive card-sheen group bg-light-surface-container-lowest rounded-2xl border border-light-outline-variant/80 hover:border-accent shadow-sm hover:shadow-md overflow-hidden flex flex-col ${
                  idx >= 4 ? 'scroll-reveal-card' : ''
                }`}
              >
                <a
                  href={card.route}
                  onClick={handleInternalLink(card.route)}
                  className="flex flex-col flex-1 cursor-pointer"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container">
                    <MediaImage
                      src={card.img}
                      alt={isAr ? card.titleAr : card.titleEn}
                      icon={card.icon}
                      fallbackBg={card.fallbackBg}
                      cardId={card.id}
                      sizes={CARD_IMAGE_SIZES}
                      className="group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  </div>

                  {/* Content */}
                  <div className="p-4 flex flex-col flex-1">
                    <div className="text-[11px] font-semibold text-light-secondary">
                      {isAr ? card.tagAr : card.tagEn} · {isAr ? card.subtitleAr : card.subtitleEn}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <h3 className="font-display font-bold text-xl text-light-on-surface group-hover:text-light-primary transition-colors">
                        {isAr ? card.titleAr : card.titleEn}
                      </h3>
                      <Icon name={card.icon} size={18} className="text-light-primary/70" />
                    </div>

                    <p className="text-xs text-light-on-surface-variant leading-relaxed mt-2.5 flex-1">
                      {isAr ? card.descAr : card.descEn}
                    </p>

                    <div className="mt-4 pt-3 border-t border-light-outline-variant/50 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-light-outline truncate">
                        {isAr ? card.metaAr : card.metaEn}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-light-primary group-hover:text-light-secondary transition-colors shrink-0 whitespace-nowrap">
                        {isAr ? card.ctaAr : card.ctaEn}
                        <Icon
                          name={isAr ? 'arrow_back' : 'arrow_forward'}
                          size={14}
                          className={isAr ? 'icon-nudge-rtl' : 'icon-nudge-ltr'}
                        />
                      </span>
                    </div>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant/60 bg-light-surface-container-low mt-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-light-on-surface-variant">
          <div className="flex items-center gap-2 font-display text-base text-light-primary font-bold">
            <Icon name="auto_awesome" size={18} className="text-accent" />
            {isAr ? 'نور وقلم' : 'Noor & Qalam'}
          </div>
          <p className="text-center">
            {isAr
              ? 'جميع الإنجازات والأرقام القياسية والتصاميم تُحفظ تلقائياً في متصفحك.'
              : 'All scores, progress, and calligraphy posters are saved locally in your browser.'}
          </p>
          <button
            onClick={() => {
              playSound('click');
              setShowBackup(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-light-outline-variant bg-white hover:border-accent text-light-primary font-bold text-xs cursor-pointer whitespace-nowrap"
          >
            <Icon name="settings" size={14} />
            {isAr ? 'إدارة البيانات والنسخ الاحتياطي' : 'Data & Backup'}
          </button>
        </div>

        {/* Creator credit */}
        <div className="relative overflow-hidden border-t border-accent/40 bg-light-primary text-white">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)',
              backgroundSize: '22px 22px',
            }}
            aria-hidden="true"
          />
          <div className="relative max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center md:text-start">
              <span className="hidden sm:inline-flex w-10 h-10 rounded-xl items-center justify-center border border-accent/50 bg-white/5 shrink-0" aria-hidden="true">
                <Icon name="auto_awesome" size={18} className="text-accent" />
              </span>
              <p className="text-sm text-white/85 leading-relaxed">
                {isAr ? 'صُمّم وطُوّر بواسطة' : 'Designed & developed by'}{' '}
                <span className="block sm:inline font-display text-lg font-bold text-white" dir="ltr">
                  Ahmed Saad Badawy
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2" dir="ltr">
              <a
                href="https://github.com/ahmedsaadbadawy"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ahmed Saad Badawy on GitHub"
                className="inline-flex items-center gap-2 min-h-10 px-3.5 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 hover:border-accent/70 text-white text-xs font-semibold transition-colors"
              >
                <Icon name="github" size={15} className="text-accent" />
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/ahmed-saad-badawy"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ahmed Saad Badawy on LinkedIn"
                className="inline-flex items-center gap-2 min-h-10 px-3.5 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 hover:border-accent/70 text-white text-xs font-semibold transition-colors"
              >
                <Icon name="linkedin" size={15} className="text-accent" />
                LinkedIn
              </a>
              <a
                href="tel:+201005330397"
                aria-label="Call Ahmed Saad Badawy"
                className="inline-flex items-center gap-2 min-h-10 px-3.5 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 hover:border-accent/70 text-white text-xs font-semibold transition-colors tabular-nums"
              >
                <Icon name="phone" size={15} className="text-accent" />
                +201005330397
              </a>
            </div>
          </div>
        </div>
      </footer>

      {showBackup && <ProgressModal onClose={() => setShowBackup(false)} />}
    </div>
  );
};
