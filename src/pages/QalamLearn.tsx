import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { QALAM_LESSONS, LETTER_GROUPS, LetterGroup } from '../data/qalamData';
import { playSound } from '../utils/sound';

export type QalamView = 'learn' | 'trace' | 'history';
type ScriptType = 'thuluth' | 'naskh' | 'diwani' | 'ruqah';

const INKS = [
  { id: 'walnut', hex: '#2c1e16', ar: 'حبر الجوز', en: 'Walnut' },
  { id: 'midnight', hex: '#14233d', ar: 'حبر الليل', en: 'Indigo' },
  { id: 'emerald', hex: '#0f4a3c', ar: 'حبر الزمرد', en: 'Emerald' },
  { id: 'crimson', hex: '#7c1f25', ar: 'حبر القرمز', en: 'Crimson' },
  { id: 'gold', hex: '#b5872f', ar: 'ماء الذهب', en: 'Gold Leaf' },
];

const NIB_SIZES = [
  { value: 10, label: '4mm' },
  { value: 16, label: '6mm' },
  { value: 22, label: '9mm' },
];

const W = 800;
const H = 500;

interface QalamLearnProps {
  initialView?: QalamView;
}

export const QalamLearn: React.FC<QalamLearnProps> = ({ initialView = 'learn' }) => {
  const {
    lang,
    toggleLang,
    soundEnabled,
    toggleSound,
    routeParams,
    navigate,
    addXp,
    qalamTraces,
    saveQalamTrace,
  } = useApp();
  const isAr = lang === 'ar';

  const reqGlyph = routeParams.get('letter');
  const startIdx = reqGlyph ? Math.max(0, QALAM_LESSONS.findIndex((l) => l.glyph === reqGlyph)) : 0;

  const [view, setView] = useState<QalamView>(initialView);
  const [selectedIdx, setSelectedIdx] = useState(startIdx);
  const [group, setGroup] = useState<LetterGroup>('all');
  const [script, setScript] = useState<ScriptType>('thuluth');
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Trace Lab states
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [inkColor, setInkColor] = useState('#2c1e16');
  const [nibSize, setNibSize] = useState(16);
  const [showGuide, setShowGuide] = useState(true);
  const [freehand, setFreehand] = useState(false);
  const [metronome, setMetronome] = useState(false);
  const [pulsePhase, setPulsePhase] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const undoStackRef = useRef<string[]>([]);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const lesson = QALAM_LESSONS[selectedIdx];
  const steps = isAr ? lesson.stepsAr : lesson.stepsEn;

  const visibleLessons = QALAM_LESSONS.map((l, idx) => ({ ...l, origIdx: idx })).filter(
    (l) => group === 'all' || l.group === group
  );

  useEffect(() => {
    if (reqGlyph) {
      const idx = QALAM_LESSONS.findIndex((l) => l.glyph === reqGlyph);
      if (idx >= 0) setSelectedIdx(idx);
    }
  }, [reqGlyph]);

  useEffect(() => {
    setActiveStep(0);
    setPlaying(false);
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

  useEffect(() => {
    if (!metronome) return;
    const id = window.setInterval(() => setPulsePhase((p) => (p + 1) % 2), 900);
    return () => window.clearInterval(id);
  }, [metronome]);

  const drawParchmentBase = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#f8f0dc');
      grad.addColorStop(0.5, '#f2e6ca');
      grad.addColorStop(1, '#e8d7b2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = '#c9a24b';
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, W - 32, H - 32);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(24, 24, W - 48, H - 48);

      const corners = [[16, 16], [W - 28, 16], [16, H - 28], [W - 28, H - 28]];
      ctx.fillStyle = '#c9a24b';
      corners.forEach(([x, y]) => ctx.fillRect(x, y, 12, 12));

      ctx.strokeStyle = 'rgba(139, 101, 19, 0.22)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(48, 320);
      ctx.lineTo(W - 48, 320);
      ctx.stroke();
      ctx.setLineDash([]);

      if (showGuide && !freehand) {
        const nuqtas = script === 'naskh' ? lesson.nuqtasNaskh : lesson.nuqtasThuluth;
        const startY = 120;
        ctx.fillStyle = 'rgba(139, 101, 19, 0.35)';
        for (let i = 0; i < nuqtas; i++) {
          const cy = startY + i * 32;
          ctx.save();
          ctx.translate(92, cy);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-7, -7, 14, 14);
          ctx.restore();
        }
        ctx.font = 'bold 12px "Red Hat Mono", monospace';
        ctx.fillStyle = 'rgba(123, 89, 0, 0.7)';
        ctx.textAlign = 'center';
        ctx.fillText(`${nuqtas} pts`, 92, startY + nuqtas * 32 + 12);

        ctx.fillStyle = 'rgba(123, 89, 0, 0.14)';
        ctx.font = `bold 290px ${script === 'ruqah' ? 'Cairo' : 'Amiri'}, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lesson.glyph, W / 2, H / 2 + 10);

        ctx.strokeStyle = 'rgba(123, 89, 0, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W - 110, 88);
        ctx.lineTo(W - 76, 54);
        ctx.stroke();
        ctx.font = 'bold 12px "Red Hat Mono", monospace';
        ctx.fillStyle = 'rgba(123, 89, 0, 0.75)';
        ctx.fillText('45°', W - 92, 104);
      }
    },
    [lesson, script, showGuide, freehand]
  );

  const resetCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawParchmentBase(ctx);
    undoStackRef.current = [];
    setStrokeCount(0);
  }, [drawParchmentBase]);

  useEffect(() => {
    if (view === 'trace') {
      resetCanvas();
    }
  }, [selectedIdx, script, showGuide, freehand, view, resetCanvas]);

  const stampNib = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    const half = nibSize / 2;
    const dx = half * 0.707;
    const dy = -half * 0.707;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - dx, y - dy);
    ctx.lineTo(x + dx, y + dy);
    ctx.stroke();

    if (inkColor === '#b5872f') {
      ctx.strokeStyle = 'rgba(255, 240, 175, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - dx * 0.6, y - dy * 0.6);
      ctx.lineTo(x + dx * 0.6, y + dy * 0.6);
      ctx.stroke();
    }
  };

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    undoStackRef.current.push(canvas.toDataURL());
    if (undoStackRef.current.length > 15) undoStackRef.current.shift();

    drawingRef.current = true;
    const pt = getPt(e);
    lastPtRef.current = pt;
    stampNib(ctx, pt.x, pt.y);
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPtRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPt(e);
    const prev = lastPtRef.current;
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    const stepsN = Math.max(1, Math.ceil(dist / 2));
    for (let i = 1; i <= stepsN; i++) {
      const t = i / stepsN;
      stampNib(ctx, prev.x + (pt.x - prev.x) * t, prev.y + (pt.y - prev.y) * t);
    }
    lastPtRef.current = pt;
  };

  const onPointerUp = () => {
    if (drawingRef.current) setStrokeCount((c) => c + 1);
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || undoStackRef.current.length === 0) return;
    const prevData = undoStackRef.current.pop()!;
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(img, 0, 0);
      }
    };
    img.src = prevData;
    setStrokeCount((c) => Math.max(0, c - 1));
    playSound('click');
  };

  const saveAndNext = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
      saveQalamTrace({
        glyph: lesson.glyph,
        dataUrl,
        script,
        date: new Date().toLocaleDateString(isAr ? 'ar-SA' : 'en-US'),
      });
    }
    addXp(25);
    playSound('save');
    setToast(isAr ? 'تم حفظ التمرين وإضافة +25 نقطة' : 'Saved practice plate (+25 XP)');
    window.setTimeout(() => setToast(null), 2200);
    setSelectedIdx((i) => (i + 1) % QALAM_LESSONS.length);
  };

  const effectiveNuqtas = script === 'naskh' ? lesson.nuqtasNaskh : lesson.nuqtasThuluth;

  const goPrev = () => {
    playSound('click');
    setSelectedIdx((i) => (i - 1 + QALAM_LESSONS.length) % QALAM_LESSONS.length);
  };
  const goNext = () => {
    playSound('click');
    setSelectedIdx((i) => (i + 1) % QALAM_LESSONS.length);
  };

  const tabs: Array<{ id: QalamView; icon: string; ar: string; en: string }> = [
    { id: 'learn', icon: 'menu_book', ar: 'الشرح والميزان', en: 'Learn' },
    { id: 'trace', icon: 'draw', ar: 'مختبر التتبع', en: 'Trace Lab' },
    { id: 'history', icon: 'collections', ar: `السجل (${qalamTraces.length})`, en: `Saved (${qalamTraces.length})` },
  ];

  return (
    <div className="min-h-screen bg-[#f4ecda] text-[#2c1e16] flex flex-col">
      {/* Unified Header */}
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
            {isAr ? 'تعلّم وتتبّع قلم' : 'Qalam Learn & Trace'}
          </span>
        </div>

        {/* Desktop Integrated Tabs */}
        <nav className="hidden md:flex items-center gap-1.5 bg-black/25 p-1 rounded-xl border border-white/10">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                playSound('click');
                setView(t.id);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                view === t.id ? 'bg-accent text-[#241a00]' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              <Icon name={t.icon} size={14} />
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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

      {/* Mobile Wrapped Tab Switcher (no horizontal scrollbar) */}
      <div className="md:hidden bg-[#231811] border-b border-accent/25 px-3 py-2 grid grid-cols-3 gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              playSound('click');
              setView(t.id);
            }}
            className={`px-2 py-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${
              view === t.id ? 'bg-accent text-[#241a00]' : 'text-white/80 bg-white/5'
            }`}
          >
            <Icon name={t.icon} size={13} />
            <span className="truncate">{isAr ? t.ar : t.en}</span>
          </button>
        ))}
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* Shared 28-Letter Picker (visible in Learn & Trace modes) */}
        {view !== 'history' && (
          <div className="space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {LETTER_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      playSound('click');
                      setGroup(g.id);
                    }}
                    className={`px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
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
                <span className="text-xs font-mono text-[#7b5900] font-bold tabular-nums">
                  {isAr
                    ? `${lesson.nameAr} (${selectedIdx + 1}/28)`
                    : `${lesson.nameEn} (${selectedIdx + 1}/28)`}
                </span>
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-light-outline-variant shrink-0">
                  <button
                    onClick={() => {
                      playSound('click');
                      setScript('thuluth');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      script === 'thuluth' ? 'bg-accent text-[#241a00]' : 'text-[#2c1e16]'
                    }`}
                  >
                    {isAr ? 'الثلث' : 'Thuluth'}
                  </button>
                  <button
                    onClick={() => {
                      playSound('click');
                      setScript('naskh');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      script === 'naskh' ? 'bg-accent text-[#241a00]' : 'text-[#2c1e16]'
                    }`}
                  >
                    {isAr ? 'النسخ' : 'Naskh'}
                  </button>
                </div>
              </div>
            </div>

            <div
              ref={stripRef}
              className="flex flex-wrap items-center gap-1.5 py-1"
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
                    className={`min-w-[44px] sm:min-w-[52px] px-2 py-1.5 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all active:scale-95 ${
                      active
                        ? 'bg-[#2c1e16] text-accent border-accent shadow-md -translate-y-0.5'
                        : 'bg-white text-[#2c1e16] border-light-outline-variant hover:border-accent'
                    }`}
                  >
                    <span className="font-display text-xl sm:text-2xl font-bold leading-none">{l.glyph}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* LEARN VIEW */}
        {view === 'learn' && (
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
                <div className="flex flex-col items-center gap-1.5 sm:gap-2">
                  {Array.from({ length: effectiveNuqtas }).map((_, idx) => (
                    <div
                      key={`${lesson.glyph}-${idx}`}
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rotate-45 border border-[#7b5900] transition-all duration-300 ${
                        idx <= activeStep ? 'bg-accent scale-110 shadow-sm' : 'bg-accent/20'
                      }`}
                    />
                  ))}
                </div>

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

              <div className="w-full flex items-center justify-between mt-3">
                <button
                  onClick={goPrev}
                  className="px-3.5 py-2 rounded-lg bg-white/80 hover:bg-white border border-accent/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={14} />
                  {isAr ? 'السابق' : 'Prev'}
                </button>
                <span className="font-display font-bold text-base text-[#2c1e16]">
                  {isAr ? lesson.nameAr : lesson.nameEn}
                </span>
                <button
                  onClick={goNext}
                  className="px-3.5 py-2 rounded-lg bg-white/80 hover:bg-white border border-accent/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {isAr ? 'التالي' : 'Next'}
                  <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={14} />
                </button>
              </div>
            </section>

            <section className="lg:col-span-6 bg-white rounded-2xl border border-light-outline-variant p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-sm">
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
                      className={`w-full text-start p-3 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${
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
                    if (playing) setPlaying(false);
                    else {
                      setActiveStep(0);
                      setPlaying(true);
                    }
                    playSound('click');
                  }}
                  className="px-4 min-h-[44px] rounded-xl bg-light-surface-container hover:bg-light-surface-container-high border border-light-outline-variant text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Icon name={playing ? 'pause' : 'play_arrow'} size={15} className="text-[#7b5900]" />
                  {playing ? (isAr ? 'إيقاف الخطوات' : 'Stop') : isAr ? 'تشغيل الخطوات' : 'Play Steps'}
                </button>

                <button
                  onClick={() => {
                    playSound('click');
                    setView('trace');
                  }}
                  className="px-6 min-h-[44px] rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-sm flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Icon name="draw" size={16} />
                  {isAr ? 'تدرّب على كتابة الحرف' : 'Practice Tracing This Letter'}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* TRACE VIEW */}
        {view === 'trace' && (
          <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <section className="lg:col-span-8 space-y-3.5">
              <div className="flex items-center justify-between text-xs font-mono text-light-secondary font-semibold tabular-nums">
                <span>
                  {isAr
                    ? `ضربات القلم: ${strokeCount} / ${lesson.strokes}`
                    : `Strokes: ${strokeCount} / ${lesson.strokes}`}
                </span>
                <button
                  onClick={() => setView('learn')}
                  className="text-[#7b5900] hover:underline font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Icon name="menu_book" size={14} />
                  {isAr ? 'عرض خطوات الشرح' : 'View Lesson Guide'}
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden border-2 border-[#c9a24b] shadow-xl bg-[#f2e6ca]">
                <canvas
                  ref={canvasRef}
                  width={W}
                  height={H}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  className="w-full h-auto block cursor-crosshair touch-none"
                />
                {metronome && (
                  <div
                    className={`absolute top-5 start-5 w-8 h-8 rounded-full border-2 border-accent transition-transform duration-700 pointer-events-none ${
                      pulsePhase === 1 ? 'scale-150 opacity-30' : 'scale-100 opacity-90'
                    }`}
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button onClick={handleUndo} className="px-4 min-h-[42px] rounded-xl bg-white border border-light-outline-variant hover:border-accent text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Icon name="undo" size={15} />
                    {isAr ? 'تراجع' : 'Undo'}
                  </button>
                  <button onClick={resetCanvas} className="px-4 min-h-[42px] rounded-xl bg-white border border-light-outline-variant hover:border-accent text-xs font-bold flex items-center gap-1.5 cursor-pointer">
                    <Icon name="delete" size={15} />
                    {isAr ? 'مسح' : 'Clear'}
                  </button>
                </div>

                {toast && <span className="px-3.5 py-1.5 rounded-full bg-success text-white text-xs font-bold">{toast}</span>}

                <button onClick={saveAndNext} className="px-5 min-h-[44px] rounded-xl bg-[#2c1e16] hover:bg-[#3f2c20] text-accent font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer">
                  <Icon name="check" size={15} />
                  {isAr ? 'حفظ والحرف التالي' : 'Save & Next Letter'}
                </button>
              </div>
            </section>

            <aside className="lg:col-span-4 bg-white rounded-2xl border border-light-outline-variant p-5 space-y-4 shadow-sm">
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-light-on-surface-variant">{isAr ? 'نوع الخط' : 'Calligraphy Script'}</h3>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'thuluth', ar: 'الثلث', en: 'Thuluth' },
                      { id: 'naskh', ar: 'النسخ', en: 'Naskh' },
                      { id: 'diwani', ar: 'الديواني', en: 'Diwani' },
                      { id: 'ruqah', ar: 'الرقعة', en: 'Ruqah' },
                    ] as const
                  ).map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => {
                        playSound('click');
                        setScript(sc.id);
                      }}
                      className={`min-h-[38px] py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        script === sc.id ? 'bg-[#2c1e16] text-accent border-[#2c1e16]' : 'bg-[#fdf9f1] border-light-outline-variant hover:border-accent'
                      }`}
                    >
                      {isAr ? sc.ar : sc.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-light-on-surface-variant">{isAr ? 'لون الحبر' : 'Inkwell Palette'}</h3>
                <div className="flex flex-wrap items-center gap-2">
                  {INKS.map((ink) => (
                    <button
                      key={ink.id}
                      title={isAr ? ink.ar : ink.en}
                      onClick={() => {
                        playSound('click');
                        setInkColor(ink.hex);
                      }}
                      style={{ backgroundColor: ink.hex }}
                      className={`w-9 h-9 rounded-full border-2 cursor-pointer ${
                        inkColor === ink.hex ? 'border-accent scale-110 ring-2 ring-accent/40' : 'border-black/20'
                      }`}
                    />
                  ))}
                  <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} className="w-9 h-9 rounded-full cursor-pointer border border-light-outline-variant p-0.5" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-light-on-surface-variant">{isAr ? 'سُمك القصبة' : 'Reed Nib Width'}</h3>
                <div className="grid grid-cols-3 gap-2">
                  {NIB_SIZES.map((n) => (
                    <button
                      key={n.value}
                      onClick={() => {
                        playSound('click');
                        setNibSize(n.value);
                      }}
                      className={`min-h-[38px] py-1.5 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                        nibSize === n.value ? 'bg-accent text-[#241a00] border-accent' : 'bg-[#fdf9f1] border-light-outline-variant hover:border-accent'
                      }`}
                    >
                      {n.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-light-outline-variant/60 text-xs font-semibold">
                <label className="flex items-center justify-between cursor-pointer">
                  <span>{isAr ? 'إظهار الحرف الإرشادي والنقط' : 'Ghost Guide & Nuqtas'}</span>
                  <input type="checkbox" checked={showGuide} onChange={(e) => setShowGuide(e.target.checked)} className="accent-[#7b5900] w-4 h-4" />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>{isAr ? 'وضع الكتابة الحرة' : 'Freehand Blank Sheet'}</span>
                  <input type="checkbox" checked={freehand} onChange={(e) => setFreehand(e.target.checked)} className="accent-[#7b5900] w-4 h-4" />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>{isAr ? 'إيقاع النبض الهادئ' : 'Metronome Pulse Ring'}</span>
                  <input type="checkbox" checked={metronome} onChange={(e) => setMetronome(e.target.checked)} className="accent-[#7b5900] w-4 h-4" />
                </label>
              </div>
            </aside>
          </div>
        )}

        {/* HISTORY VIEW */}
        {view === 'history' && (
          <div className="space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2c1e16]">
              {isAr ? 'سجل اللوحات المتدرَّب عليها' : 'Saved Practice Plates'}
            </h2>
            {qalamTraces.length === 0 ? (
              <div className="rounded-2xl bg-white border border-light-outline-variant p-10 text-center space-y-3">
                <Icon name="history_edu" size={44} className="text-accent mx-auto" />
                <p className="text-sm text-light-on-surface-variant">
                  {isAr ? 'لم تُحفظ أي تمارين بعد. انتقل إلى «مختبر التتبع» وارسم حرفاً.' : 'No saved plates yet. Switch to Trace Lab to practice.'}
                </p>
                <button
                  onClick={() => setView('trace')}
                  className="px-5 py-2.5 rounded-xl bg-accent text-[#241a00] font-bold text-xs cursor-pointer"
                >
                  {isAr ? 'افتح مختبر التتبع' : 'Open Trace Lab'}
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {qalamTraces.map((item, i) => (
                  <div key={i} className="rounded-2xl bg-white border border-accent/40 overflow-hidden shadow-sm">
                    <img
                      src={item.dataUrl}
                      alt={item.glyph}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto block"
                    />
                    <div className="px-4 py-2 flex items-center justify-between text-xs border-t border-light-outline-variant/60">
                      <span className="font-display font-bold text-lg">{item.glyph} · {item.script}</span>
                      <span className="font-mono text-light-outline tabular-nums">{item.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
