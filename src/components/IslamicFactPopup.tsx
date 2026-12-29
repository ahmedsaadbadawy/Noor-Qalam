import React, { useCallback, useState } from 'react';
import { Icon } from './Icon';
import { IslamicFact, getNextIslamicFact } from '../data/islamicFacts';
import { playSound } from '../utils/sound';

interface IslamicFactPopupProps {
  fact: IslamicFact | null;
  lang: 'ar' | 'en';
  onClose: () => void;
}

export const IslamicFactPopup: React.FC<IslamicFactPopupProps> = ({ fact, lang, onClose }) => {
  if (!fact) return null;
  const isAr = lang === 'ar';
  const isPillar = fact.category === 'pillar';
  const isDhikr = fact.category === 'dhikr';
  const isName = fact.category === 'name';
  const bgClass = isPillar
    ? 'bg-gradient-to-br from-[#06322b] via-[#0a443a] to-[#05231e] border-[#fcca66]/70'
    : isDhikr
      ? 'bg-gradient-to-br from-[#0b3b36] via-[#0f5149] to-[#072623] border-[#f5c45e]/80'
      : isName
        ? 'bg-gradient-to-br from-[#1b2248] via-[#273264] to-[#111530] border-[#fcd37d]/80'
        : 'bg-gradient-to-br from-[#102542] via-[#153154] to-[#0a192e] border-[#fcca66]/70';

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      dir={isAr ? 'rtl' : 'ltr'}
      onClick={() => {
        playSound('click');
        onClose();
      }}
    >
      <div
        className={`relative w-full max-w-md rounded-3xl border-2 p-6 sm:p-7 text-center shadow-2xl animate-modal-pop overflow-hidden ${bgClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle geometric corner accents */}
        <div
          className="absolute inset-0 pointer-events-none opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 18%, #fcca66 1.5px, transparent 1.5px), radial-gradient(circle at 82% 82%, #fcca66 1.5px, transparent 1.5px)',
            backgroundSize: '30px 30px',
          }}
        />

        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="animate-float-soft w-14 h-14 rounded-2xl bg-gradient-to-br from-[#fde047] to-[#d97706] text-[#1c1404] flex items-center justify-center shadow-lg">
            <Icon name={fact.icon} size={28} />
          </div>

          <p className="text-xs font-bold text-[#fcca66]/90 tracking-wide">
            {isAr ? fact.badgeAr : fact.badgeEn}
          </p>

          <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">
            {isAr ? fact.topicAr : fact.topicEn}
          </h3>

          <p className="text-sm sm:text-base text-[#fef9e7]/95 leading-relaxed max-w-sm py-1">
            {isAr ? fact.factAr : fact.factEn}
          </p>

          <button
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="mt-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f59e0b] hover:from-[#fef08a] hover:to-[#fbbf24] text-[#1c1404] font-extrabold text-sm shadow-md active:scale-95 transition-transform cursor-pointer"
          >
            {isAr ? 'معلومة جميلة · متابعة' : 'Great Fact · Continue'}
          </button>
        </div>
      </div>
    </div>
  );
};

export function useIslamicFactPopup(lang: 'ar' | 'en') {
  const [activeFact, setActiveFact] = useState<IslamicFact | null>(null);
  const triggerFact = useCallback(() => {
    setActiveFact(getNextIslamicFact());
  }, []);
  const closeFact = useCallback(() => {
    setActiveFact(null);
  }, []);

  const factModal = (
    <IslamicFactPopup fact={activeFact} lang={lang} onClose={closeFact} />
  );

  return { activeFact, triggerFact, closeFact, factModal };
}
