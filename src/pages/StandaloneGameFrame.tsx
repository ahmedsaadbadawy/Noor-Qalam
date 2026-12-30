import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';

export interface StandaloneGameFrameProps {
  src: string;
  titleAr: string;
  titleEn: string;
}

/**
 * Seamless portal wrapper for standalone HTML5 games so they integrate directly
 * inside the Interactive Library with language sync, back navigation, and
 * full-viewport responsive play across desktop, tablet, and mobile.
 */
export const StandaloneGameFrame: React.FC<StandaloneGameFrameProps> = ({
  src,
  titleAr,
  titleEn,
}) => {
  const { lang, navigate } = useApp();

  // Keep standalone game language preference synchronized with the portal
  useEffect(() => {
    try {
      localStorage.setItem('nq_lang_pref_v1', lang);
    } catch {
      // ignore storage restrictions
    }
  }, [lang]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data && typeof event.data === 'object' && event.data.type === 'nq-exit-game') {
        navigate('/');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [navigate]);

  const title = lang === 'ar' ? titleAr : titleEn;

  return (
    <div className="fixed inset-0 w-full h-[100dvh] bg-[#0b1021] overflow-hidden">
      <iframe
        src={src}
        title={title}
        allow="fullscreen; autoplay"
        className="w-full h-full border-0 block"
      />
    </div>
  );
};
