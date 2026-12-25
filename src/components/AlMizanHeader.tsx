import React, { useState, useEffect } from 'react';
import { useApp, RoutePath } from '../context/AppContext';
import { Icon } from './Icon';
import { playSound } from '../utils/sound';

interface AlMizanHeaderProps {
  active: 'play' | 'chapters' | 'encyclopedia' | 'leaderboard';
}

export const AlMizanHeader: React.FC<AlMizanHeaderProps> = ({ active }) => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, alMizanProgress } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const isAr = lang === 'ar';

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const tabs: { id: AlMizanHeaderProps['active']; route: RoutePath; icon: string; ar: string; en: string }[] = [
    { id: 'play', route: '/al-mizan', icon: 'timeline', ar: 'العب', en: 'PLAY' },
    { id: 'chapters', route: '/al-mizan/chapters', icon: 'auto_stories', ar: 'الفصول', en: 'CHAPTERS' },
    { id: 'encyclopedia', route: '/al-mizan/encyclopedia', icon: 'menu_book', ar: 'الموسوعة', en: 'ENCYCLOPEDIA' },
    { id: 'leaderboard', route: '/al-mizan/leaderboard', icon: 'leaderboard', ar: 'المتصدرون', en: 'LEADERBOARD' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0e3f2d] text-white border-b border-accent/50 shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => {
                playSound('click');
                navigate('/');
              }}
              aria-label={isAr ? 'العودة إلى البوابة' : 'Back to portal'}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer shrink-0"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>

            <button
              onClick={() => {
                playSound('click');
                navigate('/al-mizan');
              }}
              className="flex items-center gap-2 cursor-pointer min-w-0"
            >
              <div className="w-9 h-9 rounded-lg bg-accent/20 border border-accent/60 flex items-center justify-center text-accent shrink-0">
                <Icon name="balance" size={20} />
              </div>
              <div className="text-start leading-tight truncate">
                <div className="font-display font-bold text-lg text-accent leading-none truncate">
                  {isAr ? 'الميزان' : 'Al-Mizan'}
                </div>
                <div className="text-[10px] text-emerald-100/75 hidden sm:block">
                  {isAr ? 'خط الزمن والعلوم الإسلامية' : 'Golden Age Timeline'}
                </div>
              </div>
            </button>
          </div>

          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
            {tabs.map((t) => {
              const isActive = active === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    playSound('click');
                    navigate(t.route);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-accent text-[#241a00]'
                      : 'text-emerald-50/85 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon name={t.icon} size={15} />
                  <span>{isAr ? t.ar : t.en}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/25 border border-accent/40 text-accent font-mono text-xs font-bold tabular-nums">
              <Icon name="stars" size={15} />
              <span>{alMizanProgress.score.toLocaleString()}</span>
            </div>
            <button
              onClick={() => {
                toggleSound();
                playSound('click');
              }}
              aria-label={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute audio') : (isAr ? 'تشغيل الصوت' : 'Enable audio')}
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
            </button>
            <button
              onClick={() => {
                playSound('click');
                toggleLang();
              }}
              className="px-2.5 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>
            <button
              onClick={() => {
                playSound('click');
                setMenuOpen(true);
              }}
              aria-label={isAr ? 'فتح القائمة الجانبية' : 'Open menu'}
              aria-expanded={menuOpen}
              className="md:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer"
            >
              <Icon name="menu" size={19} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Sidebar */}
      <div
        className={`md:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!menuOpen}
      >
        <div
          className="absolute inset-0 bg-black/55 backdrop-blur-xs"
          onClick={() => setMenuOpen(false)}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'قائمة الميزان' : 'Al-Mizan menu'}
          className={`absolute top-0 bottom-0 start-0 w-[80%] max-w-xs bg-[#0b3324] text-white border-e border-accent/40 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            menuOpen ? 'translate-x-0' : isAr ? 'translate-x-full' : '-translate-x-full'
          }`}
        >
          <div className="h-16 px-4 flex items-center justify-between border-b border-accent/30 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-accent/20 border border-accent/60 flex items-center justify-center text-accent">
                <Icon name="balance" size={19} />
              </div>
              <span className="font-display font-bold text-lg text-accent">
                {isAr ? 'الميزان' : 'Al-Mizan'}
              </span>
            </div>
            <button
              onClick={() => {
                playSound('click');
                setMenuOpen(false);
              }}
              aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}
              className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <div className="px-4 py-3 bg-black/20 border-b border-white/10 flex items-center justify-between text-xs">
            <span className="text-emerald-100/80 font-semibold">
              {isAr ? 'مجموع النقاط' : 'Score'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-accent font-mono font-bold tabular-nums">
              <Icon name="stars" size={14} />
              {alMizanProgress.score.toLocaleString()}
            </span>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {tabs.map((t) => {
              const isActive = active === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    playSound('click');
                    setMenuOpen(false);
                    navigate(t.route);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-accent text-[#241a00]'
                      : 'text-emerald-50 hover:bg-white/10'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon name={t.icon} size={18} />
                    <span>{isAr ? t.ar : t.en}</span>
                  </span>
                  <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={16} className={isActive ? 'text-[#241a00]' : 'text-white/50'} />
                </button>
              );
            })}
          </nav>

          <div className="p-3.5 border-t border-white/10 shrink-0">
            <button
              onClick={() => {
                playSound('click');
                setMenuOpen(false);
                navigate('/');
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
              {isAr ? 'العودة إلى البوابة الرئيسية' : 'Back to Main Portal'}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
};
