import React from 'react';
import { Icon } from './Icon';
import type { GameCampaignProgress } from '../utils/geometricArt';

export interface StageChoiceItem {
  id: number; // 1..20
  chapter: number; // 1..4
  titleAr: string;
  titleEn: string;
  isBoss?: boolean;
}

interface StageDrawerModalProps {
  open: boolean;
  onClose: () => void;
  isAr: boolean;
  accentColor: string;
  surfaceClass: string;
  borderClass: string;
  gameTitleAr: string;
  gameTitleEn: string;
  stages: StageChoiceItem[];
  currentStageIdx: number;
  isOpenWorldActive: boolean;
  progress: GameCampaignProgress;
  chapterTitles: Array<{ chapter: number; ar: string; en: string }>;
  onSelectStage: (stageIdx: number) => void;
  onEnterOpenWorld: () => void;
}

export const StageDrawerModal: React.FC<StageDrawerModalProps> = ({
  open,
  onClose,
  isAr,
  accentColor,
  surfaceClass,
  borderClass,
  gameTitleAr,
  gameTitleEn,
  stages,
  currentStageIdx,
  isOpenWorldActive,
  progress,
  chapterTitles,
  onSelectStage,
  onEnterOpenWorld,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#020810]/85 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'خريطة المراحل والعالم المفتوح' : 'Stages & Open World Map'}
      onClick={onClose}
    >
      <div
        className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl ${surfaceClass} border ${borderClass} p-4 sm:p-6 shadow-2xl flex flex-col gap-5`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {isAr ? gameTitleAr : gameTitleEn}
            </h2>
            <p className="text-xs sm:text-sm text-[#cbd5e1] mt-0.5 tabular-nums">
              {isAr
                ? `20 مرحلة · 4 فصول · الزعماء عند 5، 10، 15، 20 · أعلى مرحلة: ${progress.highestStage}/20`
                : `20 Stages · 4 Chapters · Bosses at 5, 10, 15, 20 · Highest: ${progress.highestStage}/20`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="min-w-[48px] min-h-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <Icon name="close" size={22} />
          </button>
        </div>

        {/* Instant Open World Entry Banner */}
        <button
          type="button"
          onClick={() => {
            onEnterOpenWorld();
            onClose();
          }}
          className="w-full min-h-[56px] px-4 py-3 rounded-xl border border-[#fbbf24]/60 bg-[#1a2234] hover:bg-[#24304a] text-start flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${accentColor}30`, color: '#fde047' }}
            >
              <Icon name="explore" size={22} />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm sm:text-base text-[#fef08a] truncate">
                {isAr ? 'الدخول إلى العالم المفتوح مباشرة' : 'Enter Open World Now'}
              </div>
              <div className="text-xs text-[#cbd5e1] truncate">
                {progress.openWorldUnlocked
                  ? isAr
                    ? `مفتوح بعد إنهاء المرحلة 20 · المعالم المكتشفة: ${progress.openWorldLandmarks.length}/6`
                    : `Unlocked · Landmarks lit: ${progress.openWorldLandmarks.length}/6`
                  : isAr
                    ? 'متاح للاستكشاف المباشر في أي وقت، ويفتح تلقائياً بعد المرحلة 20'
                    : 'Available anytime directly, and auto-unlocks after clearing Stage 20'}
              </div>
            </div>
          </div>
          <span className="shrink-0 font-bold text-xs sm:text-sm text-[#fde047]">
            {isOpenWorldActive
              ? isAr
                ? 'نشط الآن'
                : 'Active'
              : isAr
                ? 'انطلق'
                : 'Go'}
          </span>
        </button>

        {/* 4 Chapters x 5 Stages Grid */}
        <div className="flex flex-col gap-4">
          {chapterTitles.map((ch) => {
            const chapterStages = stages.filter((s) => s.chapter === ch.chapter);
            return (
              <div key={ch.chapter} className="flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-white/10 pb-1">
                  <h3 className="text-sm font-bold text-[#fde68a]">
                    {isAr ? `الفصل ${ch.chapter}: ${ch.ar}` : `Chapter ${ch.chapter}: ${ch.en}`}
                  </h3>
                  <span className="text-[11px] text-[#94a3b8] tabular-nums">
                    {chapterStages[0]?.id}–{chapterStages[chapterStages.length - 1]?.id}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {chapterStages.map((st) => {
                    const idx = st.id - 1;
                    const unlocked = st.id <= progress.highestStage || st.id === 1;
                    const stars = progress.stars[st.id] ?? 0;
                    const isActive = !isOpenWorldActive && idx === currentStageIdx;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          onSelectStage(idx);
                          onClose();
                        }}
                        title={isAr ? st.titleAr : st.titleEn}
                        className={`min-h-[60px] rounded-xl border p-1.5 flex flex-col items-center justify-center gap-0.5 tabular-nums transition-colors ${
                          isActive
                            ? 'bg-white/20 border-[#fde047] text-white'
                            : unlocked
                              ? st.isBoss
                                ? 'bg-[#3b1c26] hover:bg-[#522432] border-[#fb7185]/60 text-[#ffe4e6] cursor-pointer'
                                : 'bg-white/5 hover:bg-white/12 border-white/15 text-white cursor-pointer'
                              : 'bg-black/25 border-white/5 text-white/30 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center gap-0.5 text-sm font-extrabold">
                          {st.isBoss && <Icon name="workspace_premium" size={14} className="text-[#fbbf24]" />}
                          <span>{st.id}</span>
                        </div>
                        {unlocked ? (
                          <span className="text-[10px] tracking-tighter text-[#fbbf24]">
                            {'★'.repeat(stars)}
                            {'☆'.repeat(Math.max(0, 3 - stars))}
                          </span>
                        ) : (
                          <Icon name="lock" size={13} className="text-white/30" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
