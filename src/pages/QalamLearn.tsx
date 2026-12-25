import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { QALAM_LESSONS, LETTER_GROUPS, LetterGroup } from '../data/qalamData';
import { playSound } from '../utils/sound';

export const QalamLearn: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate } = useApp();
  const isAr = lang === 'ar';

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [group, setGroup] = useState<LetterGroup>('all');
  const [script, setScript] = useState<'thuluth' | 'naskh'>('thuluth');
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const stripRef = useRef<HTMLDivElement | null>(null);
  const lesson = QALAM_LESSONS[selectedIdx];
  const steps = isAr ? lesson.stepsAr : lesson.stepsEn;

  const visibleLessons = QALAM_LESSONS.map((l, idx) => ({ ...l, origIdx: idx })).filter(
    (l) => group === 'all' || l.group === group
  );

  useEffect(() => {
    setActiveStep(0);
    setPlaying(false);
    // Smoothly scroll active letter pill into view on mobile strip
    const el = stripRef.current?.querySelector(`[data-letter-idx="${selectedIdx}"]`);
    if (el && 'scrollIntoView' in el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [selectedIdx]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setActiveStep((s) => {
        if (s + 1 >= steps.length) {
          setPlaying(false);
          return s;
        }
        playSound('click');
        return s + 1;
      });
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing, steps.length]);

  const effectiveNuqtas = script === 'naskh' ? lesson.nuqtasNaskh : lesson.nuqtasThuluth;

  const goPrev = () => {
    playSound('click');
    setSelectedIdx((i) => (i - 1 + QALAM_LESSONS.length) % QALAM_LESSONS.length);
  };
  const goNext = () => {
    playSound('click');
    setSelectedIdx((i) => (i + 1) % QALAM_LESSONS.length);
  };

  return (
    <div className="min-h-screen bg-[#f4ecda] text-[#2c1e16] flex flex-col">
      <header className="sticky top-0 z-40 bg-[#2c1e16] text-[#f8f0dc] border-b border-accent/50 px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
            className="flex items-center gap-1 px-2.5 h-9 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
          </button>
          <span className="font-display font-bold text-lg sm:text-xl text-accent truncate">
            {isAr ? 'تعلّم قلم' : 'Qalam Learn'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => {
              playSound('click');
              navigate(`/qalam-trace?letter=${encodeURIComponent(lesson.glyph)}`);
            }}
            className="px-3 h-9 rounded-lg bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 transition-transform"
          >
            <Icon name="draw" size={15} />
            <span className="hidden sm:inline">{isAr ? 'انتقل للتتبع' : 'Open Trace Lab'}</span>
            <span className="sm:hidden">{isAr ? 'تتبع' : 'Trace'}</span>
          </button>
          <button
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute' : 'Unmute'}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
          </button>
          <button
            onClick={() => {
              playSound('click');
              toggleLang();
            }}
            className="px-2.5 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            {isAr ? 'EN' : 'عربي'}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-5 sm:py-8 space-y-5">
        {/* Alphabet Groups + Script Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 animate-fade-up">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {LETTER_GROUPS.map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  playSound('click');
                  setGroup(g.id);
                }}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  group === g.id
                    ? 'bg-[#2c1e16] text-accent border-[#2c1e16]'
                    : 'bg-white text-[#2c1e16] border-light-outline-variant hover:border-accent'
                }`}
              >
                {isAr ? g.ar : g.en}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-2">
            <span className="text-xs font-mono text-[#7b5900] tabular-nums">
              {selectedIdx + 1} / {QALAM_LESSONS.length}
            </span>
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-light-outline-variant shrink-0">
              <button
                onClick={() => {
                  playSound('click');
                  setScript('thuluth');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  script === 'thuluth' ? 'bg-accent text-[#241a00]' : 'text-[#2c1e16]'
                }`}
              >
                {isAr ? 'خط الثلث' : 'Thuluth'}
              </button>
              <button
                onClick={() => {
                  playSound('click');
                  setScript('naskh');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  script === 'naskh' ? 'bg-accent text-[#241a00]' : 'text-[#2c1e16]'
                }`}
              >
                {isAr ? 'خط النسخ' : 'Naskh'}
              </button>
            </div>
          </div>
        </div>

        {/* Smooth Horizontal 28-Letter Strip (great on both mobile & desktop) */}
        <div
          ref={stripRef}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x py-1 animate-fade-up"
          style={{ animationDelay: '60ms' }}
        >
          {visibleLessons.map((l) => {
            const active = l.origIdx === selectedIdx;
            return (
              <button
                key={l.glyph}
                data-letter-idx={l.origIdx}
                onClick={() => {
                  playSound('click');
                  setSelectedIdx(l.origIdx);
                }}
                className={`snap-center min-w-[54px] sm:min-w-[64px] px-2.5 py-2 rounded-xl border-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all shrink-0 active:scale-95 ${
                  active
                    ? 'bg-[#2c1e16] text-accent border-accent shadow-md -translate-y-0.5'
                    : 'bg-white text-[#2c1e16] border-light-outline-variant hover:border-accent'
                }`}
              >
                <span className="font-display text-2xl sm:text-3xl font-bold leading-none">{l.glyph}</span>
                <span className="text-[10px] font-semibold opacity-80 whitespace-nowrap">
                  {isAr ? l.nameAr.replace(/^ال/, '') : l.nameEn.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Split: Animated Specimen + Stroke Guide */}
        <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          <section className="lg:col-span-6 rounded-2xl bg-[#f9f1de] border-2 border-[#c9a24b] p-6 sm:p-8 relative flex flex-col items-center justify-center min-h-[290px] sm:min-h-[390px] shadow-md overflow-hidden">
            <div className="absolute top-3.5 start-3.5 font-mono text-[11px] sm:text-xs font-bold text-[#7b5900] tabular-nums">
              {isAr
                ? `${effectiveNuqtas} نقط · ${lesson.difficultyAr}`
                : `${effectiveNuqtas} nuqtas · ${lesson.difficultyEn}`}
            </div>
            <div className="absolute top-3.5 end-3.5 font-mono text-[11px] sm:text-xs font-bold text-[#7b5900]">
              45° {isAr ? 'القصبة' : 'nib'} · /{lesson.sound}/
            </div>

            <div className="flex items-center justify-center gap-6 sm:gap-10 mt-6">
              {/* Animated Nuqta Measure Bar */}
              <div className="flex flex-col items-center gap-1.5 sm:gap-2">
                {Array.from({ length: effectiveNuqtas }).map((_, idx) => (
                  <div
                    key={`${lesson.glyph}-${idx}`}
                    style={{ animationDelay: `${idx * 45}ms` }}
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rotate-45 border border-[#7b5900] transition-all duration-300 animate-fade-up ${
                      idx <= activeStep ? 'bg-accent scale-110 shadow-sm' : 'bg-accent/20'
                    }`}
                  />
                ))}
              </div>

              {/* Animated Big Letter Specimen */}
              <div
                key={`${lesson.glyph}-${script}`}
                className="font-display font-bold leading-none select-none animate-letter-reveal"
                style={{
                  fontSize: script === 'naskh' ? 'clamp(132px, 28vw, 195px)' : 'clamp(150px, 31vw, 225px)',
                  color: '#2c1e16',
                }}
              >
                {lesson.glyph}
              </div>
            </div>

            <div className="w-full h-px border-b border-dashed border-[#7b5900]/40 mt-6" />

            {/* Prev / Next quick buttons inside specimen */}
            <div className="w-full flex items-center justify-between mt-3">
              <button
                onClick={goPrev}
                className="px-3.5 py-2 min-h-[40px] rounded-lg bg-white/80 hover:bg-white border border-accent/40 text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
              >
                <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={14} />
                {isAr ? 'السابق' : 'Prev'}
              </button>
              <span className="font-display font-bold text-base text-[#2c1e16]">
                {isAr ? lesson.nameAr : lesson.nameEn}
              </span>
              <button
                onClick={goNext}
                className="px-3.5 py-2 min-h-[40px] rounded-lg bg-white/80 hover:bg-white border border-accent/40 text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
              >
                {isAr ? 'التالي' : 'Next'}
                <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={14} />
              </button>
            </div>
          </section>

          {/* Stroke-by-Stroke Guide */}
          <section className="lg:col-span-6 bg-white rounded-2xl border border-light-outline-variant p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-sm animate-fade-up">
            <div className="space-y-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2c1e16]">
                  {isAr ? `درس حرف ${lesson.nameAr}` : `Lesson: Letter ${lesson.nameEn}`}
                </h1>
                <p className="text-sm text-light-on-surface-variant mt-1 leading-relaxed">
                  {isAr ? lesson.descAr : lesson.descEn}
                </p>
              </div>

              <div className="space-y-2">
                {steps.map((st, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      playSound('click');
                      setActiveStep(idx);
                    }}
                    className={`w-full text-start p-3 sm:p-3.5 rounded-xl border flex items-start gap-3 transition-all duration-200 cursor-pointer active:scale-[0.99] ${
                      activeStep === idx
                        ? 'bg-[#2c1e16] text-[#f8f0dc] border-accent shadow-sm'
                        : 'bg-[#fdf9f1] border-light-outline-variant hover:border-accent'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-full bg-accent text-[#241a00] font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="text-sm leading-relaxed">{st}</span>
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-[#f9f1de] border border-accent/40 p-3 flex items-start gap-2.5 text-xs text-[#5c3f00]">
                <Icon name="lightbulb" size={16} className="text-[#7b5900] mt-0.5" />
                <span>{isAr ? lesson.tipAr : lesson.tipEn}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-4 border-t border-light-outline-variant/60">
              <button
                onClick={() => {
                  if (playing) {
                    setPlaying(false);
                  } else {
                    setActiveStep(0);
                    setPlaying(true);
                  }
                  playSound('click');
                }}
                className="px-4 min-h-[44px] rounded-xl bg-light-surface-container hover:bg-light-surface-container-high border border-light-outline-variant text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
              >
                <Icon name={playing ? 'pause' : 'play_arrow'} size={15} className="text-[#7b5900]" />
                {playing
                  ? isAr ? 'إيقاف الخطوات' : 'Stop Playback'
                  : isAr ? 'تشغيل الخطوات' : 'Play Steps'}
              </button>

              <button
                onClick={() => {
                  playSound('click');
                  navigate(`/qalam-trace?letter=${encodeURIComponent(lesson.glyph)}`);
                }}
                className="px-6 min-h-[44px] rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-sm flex items-center justify-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap active:scale-95 transition-transform"
              >
                <Icon name="draw" size={16} />
                {isAr ? 'تدرّب على هذا الحرف' : 'Practice in Qalam Trace'}
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
