import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import {
  ArchType,
  QALAM_PHRASES,
  QALAM_ACCENTS,
  QALAM_THEMES,
  QALAM_TEMPLATES,
} from '../data/qalamData';

type ToolTab = 'words' | 'tashkeel' | 'frames' | 'colors';

interface PosterState {
  phrase: string;
  accent: string;
  arch: ArchType;
  bg: string;
  textColor: string;
  frameColor: string;
  scale: number;
  rotate: number;
  opacity: number;
  offsetX: number;
  offsetY: number;
  align: 'center' | 'start' | 'end';
  script: 'Amiri' | 'Cairo';
}

const INITIAL_POSTER: PosterState = {
  phrase: 'نور على نور',
  accent: '۞',
  arch: 'mihrab',
  bg: '#004043',
  textColor: '#fcca66',
  frameColor: '#d2a444',
  scale: 1,
  rotate: 0,
  opacity: 1,
  offsetX: 0,
  offsetY: 0,
  align: 'center',
  script: 'Amiri',
};

export const QalamStudio: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, qalamDesigns, saveQalamDesign, addXp } = useApp();
  const isAr = lang === 'ar';

  const [tool, setTool] = useState<ToolTab>('words');
  const [poster, setPoster] = useState<PosterState>(INITIAL_POSTER);
  const [history, setHistory] = useState<PosterState[]>([]);
  const [future, setFuture] = useState<PosterState[]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [previewMode, setPreviewMode] = useState(false);
  const [modal, setModal] = useState<'none' | 'templates' | 'designs'>('none');
  const [toast, setToast] = useState<string | null>(null);

  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const commit = (patch: Partial<PosterState>) => {
    setHistory((h) => [...h.slice(-19), poster]);
    setFuture([]);
    setPoster((p) => ({ ...p, ...patch }));
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setFuture((f) => [poster, ...f]);
    setHistory((h) => h.slice(0, -1));
    setPoster(prev);
    playSound('click');
  };

  const redo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h, poster]);
    setFuture((f) => f.slice(1));
    setPoster(next);
    playSound('click');
  };

  const handleSave = () => {
    saveQalamDesign({
      phrase: poster.phrase,
      bg: poster.bg,
      arch: poster.arch,
      fill: poster.textColor,
      accent: poster.accent,
      script: poster.script,
      date: new Date().toLocaleDateString(isAr ? 'ar-SA' : 'en-US'),
    });
    addXp(40);
    playSound('save');
    flash(isAr ? 'تم حفظ اللوحة في تصاميمي (+40 XP)' : 'Poster saved to My Designs (+40 XP)');
  };

  const handleDownloadPng = () => {
    const W = 740;
    const H = 980;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath();
    if (poster.arch === 'mihrab') {
      ctx.roundRect(40, 40, W - 80, H - 80, [330, 330, 32, 32]);
    } else if (poster.arch === 'oval') {
      ctx.ellipse(W / 2, H / 2, W / 2 - 40, H / 2 - 40, 0, 0, Math.PI * 2);
    } else {
      ctx.roundRect(40, 40, W - 80, H - 80, 48);
    }
    ctx.fillStyle = poster.bg;
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = poster.frameColor;
    ctx.stroke();
    ctx.clip();

    // Inner dashed gold frame
    ctx.strokeStyle = poster.frameColor;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.strokeRect(72, 72, W - 144, H - 144);
    ctx.setLineDash([]);
    ctx.globalAlpha = poster.opacity;

    ctx.translate(W / 2 + poster.offsetX * 2, H / 2 + poster.offsetY * 2);
    ctx.rotate((poster.rotate * Math.PI) / 180);
    ctx.scale(poster.scale, poster.scale);
    ctx.fillStyle = poster.textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (poster.accent) {
      ctx.font = 'bold 58px Amiri, serif';
      ctx.fillText(poster.accent, 0, -135);
      ctx.font = 'bold 46px Amiri, serif';
      ctx.fillText(poster.accent, 0, 140);
    }

    ctx.font = `bold 88px ${poster.script === 'Amiri' ? 'Amiri, serif' : 'Cairo, sans-serif'}`;
    ctx.fillText(poster.phrase || 'نور', 0, 0);
    ctx.restore();

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `noor-qalam-poster-${Date.now()}.png`;
    a.click();
    playSound('success');
    flash(isAr ? 'تم تصدير اللوحة بصيغة PNG' : 'Poster exported as PNG');
  };

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { x: e.clientX, y: e.clientY, ox: poster.offsetX, oy: poster.offsetY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    setPoster((p) => ({ ...p, offsetX: dragRef.current!.ox + dx, offsetY: dragRef.current!.oy + dy }));
  };

  const onCanvasPointerUp = () => {
    dragRef.current = null;
  };

  const getArchRadius = (arch: ArchType) => {
    if (arch === 'mihrab') return '185px 185px 18px 18px';
    if (arch === 'oval') return '50% / 44%';
    return '28px';
  };

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-[#1c1c17] flex flex-col">
      <header className="bg-[#004043] text-white border-b border-accent/50 px-4 h-15 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
          </button>
          <span className="font-display font-bold text-lg text-accent whitespace-nowrap">
            {isAr ? 'استوديو قلم' : 'Qalam Studio'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={undo} disabled={history.length === 0} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center cursor-pointer" title={isAr ? 'تراجع' : 'Undo'}>
            <Icon name="undo" size={16} />
          </button>
          <button onClick={redo} disabled={future.length === 0} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center cursor-pointer" title={isAr ? 'إعادة' : 'Redo'}>
            <Icon name="redo" size={16} />
          </button>
          <button
            onClick={() => {
              playSound('click');
              setModal('templates');
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Icon name="dashboard" size={14} />
            {isAr ? `القوالب (${QALAM_TEMPLATES.length})` : `Templates (${QALAM_TEMPLATES.length})`}
          </button>
          <button
            onClick={() => {
              playSound('click');
              setModal('designs');
            }}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Icon name="folder" size={14} />
            {isAr ? `تصاميمي (${qalamDesigns.length})` : `Saved (${qalamDesigns.length})`}
          </button>
          <button
            onClick={() => {
              playSound('click');
              setPreviewMode((p) => !p);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
              previewMode ? 'bg-accent text-[#241a00]' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            {previewMode ? (isAr ? 'تحرير' : 'Edit') : isAr ? 'معاينة' : 'Preview'}
          </button>
          <button
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute' : 'Unmute'}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
          </button>
          <button
            onClick={() => {
              playSound('click');
              toggleLang();
            }}
            className="px-2.5 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            {isAr ? 'EN' : 'عربي'}
          </button>
        </div>
      </header>

      {/* Mobile Quick Access Strip for Templates & Saved */}
      <div className="sm:hidden bg-[#0b3133] border-b border-accent/25 px-3 py-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar text-white">
        <button
          onClick={() => {
            playSound('click');
            setModal('templates');
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Icon name="dashboard" size={14} className="text-accent" />
          {isAr ? `القوالب (${QALAM_TEMPLATES.length})` : `Templates (${QALAM_TEMPLATES.length})`}
        </button>
        <button
          onClick={() => {
            playSound('click');
            setModal('designs');
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Icon name="folder" size={14} className="text-accent" />
          {isAr ? `تصاميمي (${qalamDesigns.length})` : `Saved (${qalamDesigns.length})`}
        </button>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {!previewMode && (
          <aside className="lg:w-20 bg-[#0d3336] text-white flex lg:flex-col items-center justify-center lg:justify-start gap-2 p-2 border-b lg:border-b-0 lg:border-e border-accent/30 shrink-0">
            {(
              [
                { id: 'words', icon: 'text_fields', ar: 'عبارات', en: 'Words' },
                { id: 'tashkeel', icon: 'auto_awesome', ar: 'زخارف', en: 'Accents' },
                { id: 'frames', icon: 'crop_portrait', ar: 'إطارات', en: 'Frames' },
                { id: 'colors', icon: 'palette', ar: 'ألوان', en: 'Themes' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  playSound('click');
                  setTool(t.id);
                }}
                className={`flex flex-col items-center justify-center gap-1 w-16 h-16 rounded-xl text-[10px] font-bold transition-colors cursor-pointer ${
                  tool === t.id ? 'bg-accent text-[#241a00]' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <Icon name={t.icon} size={20} />
                <span>{isAr ? t.ar : t.en}</span>
              </button>
            ))}
          </aside>
        )}

        {!previewMode && (
          <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-e border-light-outline-variant p-4 space-y-4 overflow-y-auto shrink-0 max-h-[calc(100vh-60px)]">
            {tool === 'words' && (
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-light-primary">
                  {isAr ? `اختر العبارة (${QALAM_PHRASES.length})` : `Choose Phrase (${QALAM_PHRASES.length})`}
                </h3>
                <input
                  value={poster.phrase}
                  onChange={(e) => commit({ phrase: e.target.value })}
                  dir="rtl"
                  placeholder={isAr ? 'اكتب عبارتك...' : 'Custom Arabic text...'}
                  className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-[#fdf9f1] font-display text-lg focus:outline-none focus:border-accent"
                />
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 max-h-[420px] overflow-y-auto pe-1">
                  {QALAM_PHRASES.map((ph) => (
                    <button
                      key={ph}
                      onClick={() => {
                        commit({ phrase: ph });
                        playSound('click');
                      }}
                      className={`px-3 py-2 rounded-xl border text-center font-display text-base transition-colors cursor-pointer ${
                        poster.phrase === ph
                          ? 'bg-light-primary text-accent border-light-primary'
                          : 'bg-[#fdf9f1] border-light-outline-variant hover:border-accent'
                      }`}
                    >
                      {ph}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tool === 'tashkeel' && (
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-light-primary">
                  {isAr ? `الزخارف والتشكيل (${QALAM_ACCENTS.length})` : `Rosettes & Accents (${QALAM_ACCENTS.length})`}
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {QALAM_ACCENTS.map((ac) => (
                    <button
                      key={ac}
                      onClick={() => {
                        commit({ accent: ac });
                        playSound('click');
                      }}
                      className={`aspect-square rounded-xl border text-2xl font-display flex items-center justify-center cursor-pointer ${
                        poster.accent === ac
                          ? 'bg-light-primary text-accent border-light-primary'
                          : 'bg-[#fdf9f1] border-light-outline-variant hover:border-accent'
                      }`}
                    >
                      {ac}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => commit({ accent: '' })}
                  className="w-full py-2 rounded-lg border border-light-outline-variant text-xs font-semibold hover:bg-light-surface-container cursor-pointer"
                >
                  {isAr ? 'إزالة الزخرفة' : 'Clear Accent'}
                </button>
              </div>
            )}

            {tool === 'frames' && (
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-light-primary">
                  {isAr ? 'شكل الإطار الإسلامي' : 'Islamic Arch Frame'}
                </h3>
                {(
                  [
                    { id: 'mihrab', ar: 'محراب مدبب', en: 'Mihrab Arch' },
                    { id: 'rounded', ar: 'قوس ناعم', en: 'Rounded Frame' },
                    { id: 'oval', ar: 'بيضاوي مذهّب', en: 'Gilded Oval' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      commit({ arch: f.id });
                      playSound('click');
                    }}
                    className={`w-full px-4 py-3 rounded-xl border text-start text-sm font-bold flex items-center justify-between cursor-pointer ${
                      poster.arch === f.id
                        ? 'bg-light-primary text-accent border-light-primary'
                        : 'bg-[#fdf9f1] border-light-outline-variant hover:border-accent'
                    }`}
                  >
                    <span>{isAr ? f.ar : f.en}</span>
                    <Icon name="crop_portrait" size={18} />
                  </button>
                ))}
              </div>
            )}

            {tool === 'colors' && (
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-light-primary">
                  {isAr ? `لوحات الألوان (${QALAM_THEMES.length})` : `Color Themes (${QALAM_THEMES.length})`}
                </h3>
                <div className="space-y-2">
                  {QALAM_THEMES.map((th) => (
                    <button
                      key={th.id}
                      onClick={() => {
                        commit({ bg: th.bg, textColor: th.textColor, frameColor: th.frameColor });
                        playSound('click');
                      }}
                      className={`w-full p-2.5 rounded-xl border flex items-center gap-3 cursor-pointer ${
                        poster.bg === th.bg
                          ? 'border-accent ring-2 ring-accent/30 bg-[#fdf9f1]'
                          : 'border-light-outline-variant hover:border-accent'
                      }`}
                    >
                      <span
                        className="w-9 h-9 rounded-lg border border-black/15 shrink-0 flex items-center justify-center font-display font-bold"
                        style={{ backgroundColor: th.bg, color: th.textColor }}
                      >
                        ن
                      </span>
                      <span className="text-sm font-bold">{isAr ? th.labelAr : th.labelEn}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}

        <main className={`flex-1 flex flex-col items-center justify-center p-6 relative overflow-auto ${showGrid ? 'studio-grid-bg' : 'bg-[#eae4d6]'}`}>
          <div className="mb-4 flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur border border-light-outline-variant rounded-xl px-3 py-1.5 shadow-sm text-xs font-semibold">
            <button onClick={() => commit({ offsetX: 0, offsetY: 0 })} className="px-2.5 py-1 rounded hover:bg-light-surface-container cursor-pointer">
              {isAr ? 'توسيط' : 'Center'}
            </button>
            <button onClick={() => commit({ rotate: 0 })} className="px-2.5 py-1 rounded hover:bg-light-surface-container font-mono cursor-pointer">
              0°
            </button>
            <button
              onClick={() => setShowGrid((g) => !g)}
              className={`px-2.5 py-1 rounded cursor-pointer ${showGrid ? 'bg-light-primary text-white' : 'hover:bg-light-surface-container'}`}
            >
              {isAr ? 'الشبكة' : 'Grid'}
            </button>
            <div className="flex items-center gap-1.5 ps-2 border-s border-light-outline-variant">
              <button onClick={() => setZoom((z) => Math.max(70, z - 10))} className="w-6 h-6 rounded hover:bg-light-surface-container cursor-pointer">-</button>
              <span className="font-mono w-10 text-center tabular-nums">{zoom}%</span>
              <button onClick={() => setZoom((z) => Math.min(120, z + 10))} className="w-6 h-6 rounded hover:bg-light-surface-container cursor-pointer">+</button>
            </div>
          </div>

          <div
            style={{
              transform: `scale(${zoom / 100})`,
              backgroundColor: poster.bg,
              borderColor: poster.frameColor,
              borderRadius: getArchRadius(poster.arch),
            }}
            className="relative w-full max-w-[360px] h-[420px] sm:h-[490px] border-[5px] shadow-2xl overflow-hidden flex items-center justify-center transition-all duration-200 select-none animate-fade-up"
          >
            <div
              className="absolute inset-3 border-2 border-dashed pointer-events-none opacity-65"
              style={{ borderColor: poster.frameColor, borderRadius: getArchRadius(poster.arch) }}
            />
            <svg className="absolute inset-0 w-full h-full opacity-[0.09] pointer-events-none" viewBox="0 0 200 200">
              <pattern id="qalamLattice" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M20 0 L40 20 L20 40 L0 20 Z" fill="none" stroke={poster.frameColor} strokeWidth="1" />
                <circle cx="20" cy="20" r="6" fill="none" stroke={poster.frameColor} strokeWidth="0.8" />
              </pattern>
              <rect width="200" height="200" fill="url(#qalamLattice)" />
            </svg>

            <div
              onPointerDown={onCanvasPointerDown}
              onPointerMove={onCanvasPointerMove}
              onPointerUp={onCanvasPointerUp}
              onPointerCancel={onCanvasPointerUp}
              style={{
                transform: `translate(${poster.offsetX}px, ${poster.offsetY}px) scale(${poster.scale}) rotate(${poster.rotate}deg)`,
                opacity: poster.opacity,
                color: poster.textColor,
                fontFamily: poster.script === 'Amiri' ? 'Amiri, serif' : 'Cairo, sans-serif',
                textAlign: poster.align === 'start' ? 'right' : poster.align === 'end' ? 'left' : 'center',
              }}
              className={`relative z-10 px-6 py-8 cursor-move ${!previewMode ? 'border border-dashed border-white/30 rounded-xl' : ''}`}
            >
              {poster.accent && <div className="text-3xl mb-3 opacity-90 text-center">{poster.accent}</div>}
              <div className="text-4xl sm:text-5xl font-bold leading-relaxed whitespace-pre-wrap">
                {poster.phrase || 'نور'}
              </div>
              {poster.accent && <div className="text-2xl mt-3 opacity-75 text-center">{poster.accent}</div>}
            </div>
          </div>

          {toast && (
            <div className="mt-4 px-4 py-2 rounded-xl bg-success text-white text-xs font-bold shadow-md">
              {toast}
            </div>
          )}
        </main>

        {!previewMode && (
          <aside className="lg:w-72 bg-white border-t lg:border-t-0 lg:border-s border-light-outline-variant p-4 space-y-4 overflow-y-auto shrink-0">
            <h3 className="font-display font-bold text-lg text-light-primary border-b border-light-outline-variant pb-2">
              {isAr ? 'خصائص اللوحة' : 'Inspector'}
            </h3>

            <div className="space-y-1.5 text-xs">
              <div className="font-semibold text-light-on-surface-variant">{isAr ? 'الطبقات' : 'Layers'}</div>
              <div className="px-3 py-2 rounded-lg bg-light-primary/10 text-light-primary font-bold flex items-center gap-2">
                <Icon name="title" size={15} />
                <span className="truncate">{poster.phrase}</span>
              </div>
              <div className="px-3 py-2 rounded-lg bg-[#fdf9f1] text-light-on-surface-variant flex items-center gap-2">
                <Icon name="crop_portrait" size={15} />
                <span>{isAr ? 'الإطار الهندسي' : 'Arch Frame'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-semibold text-light-on-surface-variant">{isAr ? 'الخط' : 'Script'}</span>
                <select
                  value={poster.script}
                  onChange={(e) => commit({ script: e.target.value as 'Amiri' | 'Cairo' })}
                  className="w-full px-2 py-1.5 rounded-lg border border-light-outline-variant bg-[#fdf9f1]"
                >
                  <option value="Amiri">{isAr ? 'أميري' : 'Amiri'}</option>
                  <option value="Cairo">{isAr ? 'كايرو' : 'Cairo'}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold text-light-on-surface-variant">{isAr ? 'المحاذاة' : 'Align'}</span>
                <select
                  value={poster.align}
                  onChange={(e) => commit({ align: e.target.value as PosterState['align'] })}
                  className="w-full px-2 py-1.5 rounded-lg border border-light-outline-variant bg-[#fdf9f1]"
                >
                  <option value="center">{isAr ? 'وسط' : 'Center'}</option>
                  <option value="start">{isAr ? 'يمين' : 'Right'}</option>
                  <option value="end">{isAr ? 'يسار' : 'Left'}</option>
                </select>
              </label>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{isAr ? 'الحجم' : 'Scale'}</span>
                  <span className="font-mono tabular-nums">{poster.scale.toFixed(2)}×</span>
                </div>
                <input type="range" min={0.6} max={1.5} step={0.05} value={poster.scale} onChange={(e) => commit({ scale: Number(e.target.value) })} className="w-full accent-[#004043]" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{isAr ? 'التدوير' : 'Rotate'}</span>
                  <span className="font-mono tabular-nums">{poster.rotate}°</span>
                </div>
                <input type="range" min={-30} max={30} step={1} value={poster.rotate} onChange={(e) => commit({ rotate: Number(e.target.value) })} className="w-full accent-[#004043]" />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{isAr ? 'الشفافية' : 'Opacity'}</span>
                  <span className="font-mono tabular-nums">{Math.round(poster.opacity * 100)}%</span>
                </div>
                <input type="range" min={0.3} max={1} step={0.05} value={poster.opacity} onChange={(e) => commit({ opacity: Number(e.target.value) })} className="w-full accent-[#004043]" />
              </label>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-light-on-surface-variant">{isAr ? 'خلفية سريعة' : 'Quick Backdrop'}</div>
              <div className="flex flex-wrap items-center gap-2">
                {QALAM_THEMES.map((th) => (
                  <button
                    key={th.id}
                    title={isAr ? th.labelAr : th.labelEn}
                    onClick={() => commit({ bg: th.bg, textColor: th.textColor, frameColor: th.frameColor })}
                    style={{ backgroundColor: th.bg }}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer ${poster.bg === th.bg ? 'border-accent scale-110' : 'border-black/20'}`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleSave}
                className="w-full py-2.5 rounded-xl bg-light-primary hover:bg-light-primary-container text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Icon name="save" size={16} className="text-accent" />
                {isAr ? 'حفظ في تصاميمي' : 'Save to My Designs'}
              </button>
              <button
                onClick={handleDownloadPng}
                className="w-full py-2.5 rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Icon name="download" size={16} />
                {isAr ? 'تنزيل صورة PNG' : 'Download PNG Poster'}
              </button>
            </div>
          </aside>
        )}
      </div>

      {modal !== 'none' && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModal('none')}
        >
          <div
            className="bg-white rounded-2xl border border-accent/60 max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-light-primary">
                {modal === 'templates'
                  ? isAr ? 'قوالب اللوحات الجاهزة' : 'Ready Poster Templates'
                  : isAr ? 'تصاميمي المحفوظة' : 'My Saved Designs'}
              </h2>
              <button onClick={() => setModal('none')} className="cursor-pointer p-1">
                <Icon name="close" size={20} />
              </button>
            </div>

            {modal === 'templates' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-80 overflow-y-auto">
                {QALAM_TEMPLATES.map((tpl) => {
                  const th = QALAM_THEMES.find((t) => t.id === tpl.themeId) || QALAM_THEMES[0];
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => {
                        commit({
                          phrase: tpl.phrase,
                          accent: tpl.accent,
                          arch: tpl.arch,
                          bg: th.bg,
                          textColor: th.textColor,
                          frameColor: th.frameColor,
                          script: tpl.script,
                        });
                        playSound('click');
                        setModal('none');
                      }}
                      style={{ backgroundColor: th.bg, color: th.textColor }}
                      className="rounded-xl p-4 border-2 border-accent/60 text-center cursor-pointer hover:scale-[1.03] transition-transform flex flex-col items-center justify-center gap-1 min-h-[110px]"
                    >
                      <span className="font-display text-lg font-bold leading-snug">{tpl.phrase}</span>
                      <span className="text-[10px] opacity-80">{isAr ? tpl.titleAr : tpl.titleEn}</span>
                    </button>
                  );
                })}
              </div>
            ) : qalamDesigns.length === 0 ? (
              <p className="text-sm text-light-on-surface-variant py-6 text-center">
                {isAr
                  ? 'لم تحفظ أي لوحة بعد. اضغط على «حفظ في تصاميمي» لتظهر هنا.'
                  : 'No saved posters yet. Click "Save to My Designs" to store your work here.'}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto">
                {qalamDesigns.map((d, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      commit({
                        phrase: d.phrase,
                        bg: d.bg,
                        arch: d.arch,
                        textColor: d.fill || '#fcca66',
                        accent: d.accent ?? poster.accent,
                        script: d.script ?? 'Amiri',
                      });
                      setModal('none');
                    }}
                    style={{ backgroundColor: d.bg, color: d.fill || '#fcca66' }}
                    className="rounded-xl p-4 border-2 border-accent/50 text-center cursor-pointer"
                  >
                    <div className="font-display text-lg font-bold truncate">{d.phrase}</div>
                    <div className="text-[10px] opacity-80 font-mono mt-1">{d.date}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
