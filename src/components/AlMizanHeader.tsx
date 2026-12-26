import React from 'react';
import { useApp, RoutePath } from '../context/AppContext';
import { Icon } from './Icon';
import { playSound } from '../utils/sound';
import { MobileMenuDropdown } from './MobileMenuDropdown';

interface AlMizanHeaderProps {
  active: 'play' | 'chapters' | 'encyclopedia' | 'leaderboard';
  extraSettings?: (close: () => void) => React.ReactNode;
}

export const AlMizanHeader: React.FC<AlMizanHeaderProps> = ({ active, extraSettings }) => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, alMizanProgress } = useApp();
  const isAr = lang === 'ar';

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
              className="hidden md:flex w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 items-center justify-center cursor-pointer"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
            </button>
            <button
              onClick={() => {
                playSound('click');
                toggleLang();
              }}
              className="hidden md:flex items-center justify-center px-2.5 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>
            <MobileMenuDropdown
              ariaLabel={extraSettings ? (isAr ? 'الإعدادات' : 'Settings') : isAr ? 'قائمة الميزان' : 'Al-Mizan Menu'}
              label={extraSettings ? (isAr ? 'الإعدادات' : 'Settings') : undefined}
              icon={extraSettings ? 'settings' : 'menu'}
              alwaysVisible={Boolean(extraSettings)}
              buttonClassName="bg-white/10 hover:bg-white/20 border-accent/35 text-accent"
              panelClassName="bg-[#0b3324]/95 border-accent/45 text-white"
            >
              {(close) => (
                <div className="space-y-2">
                  <div className="px-3 py-2 rounded-xl bg-black/25 border border-white/10 flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-100/80">{isAr ? 'مجموع النقاط' : 'Score'}</span>
                    <span className="text-accent font-bold tabular-nums">{alMizanProgress.score.toLocaleString()}</span>
                  </div>
                  <div className="space-y-1.5 md:hidden">
                    {tabs.map((t) => {
                      const isActive = active === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => {
                            playSound('click');
                            close();
                            navigate(t.route);
                          }}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                            isActive ? 'bg-accent text-[#241a00]' : 'bg-white/5 text-emerald-50 hover:bg-white/10'
                          }`}
                        >
                          <Icon name={t.icon} size={16} />
                          <span>{isAr ? t.ar : t.en}</span>
                        </button>
                      );
                    })}
                  </div>
                  {extraSettings && (
                    <div className="pt-1.5 border-t border-white/10 space-y-2">
                      <div className="text-[11px] font-bold text-accent flex items-center gap-1">
                        <Icon name="settings" size={14} />
                        <span>{isAr ? 'إعدادات اللعبة' : 'Game Settings'}</span>
                      </div>
                      {extraSettings(close)}
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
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
                        playSound('click');
                        toggleLang();
                        close();
                      }}
                      className="flex items-center justify-center px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                    >
                      {isAr ? 'EN' : 'عربي'}
                    </button>
                  </div>
                </div>
              )}
            </MobileMenuDropdown>
          </div>
        </div>
      </header>
    </>
  );
};
