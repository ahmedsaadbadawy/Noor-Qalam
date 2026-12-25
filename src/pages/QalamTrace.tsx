import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { QALAM_LESSONS, LETTER_GROUPS, LetterGroup } from '../data/qalamData';
import { playSound } from '../utils/sound';

type TraceMode = 'daily' | 'practice' | 'freehand' | 'history';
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

export const QalamTrace: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, routeParams, navigate, addXp, qalamTraces, saveQalamTrace } = useApp();
  const isAr = lang === 'ar';

  const reqGlyph = routeParams.get('letter');
  const startIdx = reqGlyph ? Math.max(0, QALAM_LESSONS.findIndex((l) => l.glyph === reqGlyph)) : 0;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<TraceMode>('daily');
  const [group, setGroup] = useState<LetterGroup>('all');
  const [script, setScript] = useState<ScriptType>('thuluth');
  const [letterIdx, setLetterIdx] = useState(startIdx);
  const [inkColor, setInkColor] = useState('#2c1e16');
  const [nibSize, setNibSize] = useState(16);
  const [showGuide, setShowGuide] = useState(true);
  const [metronome, setMetronome] = useState(false);
  const [pulsePhase, setPulsePhase] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const undoStackRef = useRef<string[]>([]);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (reqGlyph) {
      const idx = QALAM_LESSONS.findIndex((l) => l.glyph === reqGlyph);
      if (idx >= 0) setLetterIdx(idx);
    }
  }, [reqGlyph]);

  useEffect(() => {
    const el = stripRef.current?.querySelector(`[data-trace-idx="${letterIdx}"]`);
    if (el && 'scrollIntoView' in el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [letterIdx]);

  const activeLetter = QALAM_LESSONS[letterIdx];
  const visibleLetters = QALAM_LESSONS.map((l, i) => ({ ...l, origIdx: i })).filter(
    (l) => group === 'all' || l.group === group
  );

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

      if (showGuide && mode !== 'freehand') {
        const nuqtas = script === 'naskh' ? activeLetter.nuqtasNaskh : activeLetter.nuqtasThuluth;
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
        ctx.fillText(activeLetter.glyph, W / 2, H / 2 + 10);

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
    [activeLetter, script, showGuide, mode]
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
    if (mode !== 'history') {
      resetCanvas();
    }
  }, [letterIdx, script, showGuide, mode, resetCanvas]);

  useEffect(() => {
    if (!metronome) return;
    const id = window.setInterval(() => setPulsePhase((p) => (p + 1) % 2), 900);
    return () => window.clearInterval(id);
  }, [metronome]);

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
    const steps = Math.max(1, Math.ceil(dist / 2));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      stampNib(ctx, prev.x + (pt.x - prev.x) * t, prev.y + (pt.y - prev.y) * t);
    }
    lastPtRef.current = pt;
  };

  const onPointerUp = () => {
    if (drawingRef.current) {
      setStrokeCount((c) => c + 1);
    }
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
        glyph: activeLetter.glyph,
        dataUrl,
        script,
        date: new Date().toLocaleDateString(isAr ? 'ar-SA' : 'en-US'),
      });
    }
    addXp(25);
    playSound('save');
    setToast(isAr ? 'تم حفظ التمرين وإضافة +25 نقطة' : 'Saved practice plate (+25 XP)');
    window.setTimeout(() => setToast(null), 2200);
    setLetterIdx((i) => (i + 1) % QALAM_LESSONS.length);
  };

  const tabs = [
    { id: 'daily', ar: 'تمرين اليوم', en: 'Daily' },
    { id: 'practice', ar: 'التدريب', en: 'Practice' },
    { id: 'freehand', ar: 'كتابة حرة', en: 'Freehand' },
    { id: 'history', ar: `السجل (${qalamTraces.length})`, en: `History (${qalamTraces.length})` },
  ] as const;

  return (
    <div className="min-h-screen bg-[#f2ead8] text-[#2c1e16] flex flex-col">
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
            {isAr ? 'تتبّع قلم' : 'Qalam Trace'}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                playSound('click');
                setMode(t.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                mode === t.id ? 'bg-accent text-[#241a00]' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => {
              playSound('click');
              navigate('/qalam-learn');
            }}
            className="px-2.5 sm:px-3 h-9 rounded-lg bg-accent/20 border border-accent/50 text-accent text-xs font-semibold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Icon name="menu_book" size={15} />
            <span className="hidden sm:inline">{isAr ? 'الدروس' : 'Lessons'}</span>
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

      {/* Mobile Tab Bar */}
      <div className="md:hidden bg-[#231811] border-b border-accent/25 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              playSound('click');
              setMode(t.id);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              mode === t.id ? 'bg-accent text-[#241a00]' : 'text-white/80 bg-white/5'
            }`}
          >
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 py-5 sm:py-6 space-y-5">
        {mode === 'history' ? (
          <div className="space-y-5 animate-fade-up">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2c1e16]">
              {isAr ? 'سجل اللوحات المتدرَّب عليها' : 'Saved Practice Plates'}
            </h2>
            {qalamTraces.length === 0 ? (
              <div className="rounded-2xl bg-white border border-light-outline-variant p-10 text-center space-y-3">
                <Icon name="history_edu" size={44} className="text-accent mx-auto" />
                <p className="text-sm text-light-on-surface-variant">
                  {isAr ? 'لم تُحفظ أي تمارين بعد. ارسم حرفاً واضغط «حفظ والحرف التالي».' : 'No saved plates yet. Trace a letter and press "Save & Next Letter".'}
                </p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {qalamTraces.map((item, i) => (
                  <div key={i} className="rounded-2xl bg-white border border-accent/40 overflow-hidden shadow-sm">
                    <img src={item.dataUrl} alt={item.glyph} className="w-full h-auto block" />
                    <div className="px-4 py-2 flex items-center justify-between text-xs border-t border-light-outline-variant/60">
                      <span className="font-display font-bold text-lg">{item.glyph} · {item.script}</span>
                      <span className="font-mono text-light-outline tabular-nums">{item.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <section className="lg:col-span-8 space-y-3.5 animate-fade-up">
              {/* Group filter + counter */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {LETTER_GROUPS.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => {
                        playSound('click');
                        setGroup(g.id);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                        group === g.id
                          ? 'bg-[#2c1e16] text-accent border-[#2c1e16]'
                          : 'bg-white text-[#2c1e16] border-light-outline-variant hover:border-accent'
                      }`}
                    >
                      {isAr ? g.ar : g.en}
                    </button>
                  ))}
                </div>
                <div className="text-xs font-mono text-light-secondary font-semibold tabular-nums">
                  {isAr
                    ? `حرف ${activeLetter.nameAr} (${letterIdx + 1}/28) · ${strokeCount}/${activeLetter.strokes}`
                    : `${activeLetter.nameEn} (${letterIdx + 1}/28) · ${strokeCount}/${activeLetter.strokes}`}
                </div>
              </div>

              {/* Smooth Scrollable 28-Letter Strip */}
              <div ref={stripRef} className="flex items-center gap-1.5 overflow-x-auto no-scrollbar snap-x pb-1">
                {visibleLetters.map((l) => (
                  <button
                    key={l.glyph}
                    data-trace-idx={l.origIdx}
                    onClick={() => {
                      playSound('click');
                      setLetterIdx(l.origIdx);
                    }}
                    className={`snap-center min-w-[44px] h-11 rounded-xl font-display text-2xl font-bold border transition-all cursor-pointer shrink-0 active:scale-95 ${
                      l.origIdx === letterIdx
                        ? 'bg-[#2c1e16] text-accent border-accent shadow-sm'
                        : 'bg-white text-[#2c1e16] border-light-outline-variant hover:border-accent'
                    }`}
                  >
                    {l.glyph}
                  </button>
                ))}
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
                  <button onClick={handleUndo} className="px-4 min-h-[42px] rounded-xl bg-white border border-light-outline-variant hover:border-accent text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95">
                    <Icon name="undo" size={15} />
                    {isAr ? 'تراجع' : 'Undo'}
                  </button>
                  <button onClick={resetCanvas} className="px-4 min-h-[42px] rounded-xl bg-white border border-light-outline-variant hover:border-accent text-xs font-bold flex items-center gap-1.5 cursor-pointer active:scale-95">
                    <Icon name="delete" size={15} />
                    {isAr ? 'مسح' : 'Clear'}
                  </button>
                </div>

                {toast && <span className="px-3.5 py-1.5 rounded-full bg-success text-white text-xs font-bold animate-modal-pop">{toast}</span>}

                <button onClick={saveAndNext} className="px-5 min-h-[44px] rounded-xl bg-[#2c1e16] hover:bg-[#3f2c20] text-accent font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95 transition-transform">
                  <Icon name="check" size={15} />
                  {isAr ? 'حفظ والحرف التالي' : 'Save & Next Letter'}
                </button>
              </div>
            </section>

            <aside className="lg:col-span-4 bg-white rounded-2xl border border-light-outline-variant p-5 space-y-5 shadow-sm">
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
                      className={`min-h-[40px] py-2 rounded-lg text-xs font-bold border cursor-pointer active:scale-95 ${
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
                <div className="flex flex-wrap items-center gap-2.5">
                  {INKS.map((ink) => (
                    <button
                      key={ink.id}
                      title={isAr ? ink.ar : ink.en}
                      onClick={() => {
                        playSound('click');
                        setInkColor(ink.hex);
                      }}
                      style={{ backgroundColor: ink.hex }}
                      className={`w-10 h-10 rounded-full border-2 cursor-pointer transition-transform ${
                        inkColor === ink.hex ? 'border-accent scale-110 ring-2 ring-accent/40' : 'border-black/20'
                      }`}
                    />
                  ))}
                  <input type="color" value={inkColor} onChange={(e) => setInkColor(e.target.value)} title={isAr ? 'لون مخصص' : 'Custom Color'} className="w-10 h-10 rounded-full cursor-pointer border border-light-outline-variant p-0.5" />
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
                      className={`min-h-[40px] py-2 rounded-lg font-mono text-xs font-bold border cursor-pointer active:scale-95 ${
                        nibSize === n.value ? 'bg-accent text-[#241a00] border-accent' : 'bg-[#fdf9f1] border-light-outline-variant hover:border-accent'
                      }`}
                    >
                      {n.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-light-outline-variant/60 text-xs font-semibold">
                <label className="flex items-center justify-between min-h-[36px] cursor-pointer">
                  <span>{isAr ? 'إظهار الحرف الإرشادي والنقط' : 'Ghost Guide & Nuqtas'}</span>
                  <input type="checkbox" checked={showGuide} onChange={(e) => setShowGuide(e.target.checked)} className="accent-[#7b5900] w-4 h-4" />
                </label>
                <label className="flex items-center justify-between min-h-[36px] cursor-pointer">
                  <span>{isAr ? 'إيقاع النبض الهادئ' : 'Metronome Pulse Ring'}</span>
                  <input type="checkbox" checked={metronome} onChange={(e) => setMetronome(e.target.checked)} className="accent-[#7b5900] w-4 h-4" />
                </label>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};
