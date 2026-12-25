import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import {
  ArchType,
  BorderStyleType,
  PatternType,
  QALAM_ARCH_FRAMES,
  QALAM_PATTERNS,
  QALAM_SHAPES,
  QALAM_PHRASES,
  QALAM_ACCENTS,
  QALAM_THEMES,
  QALAM_TEMPLATES,
} from '../data/qalamData';

type ToolTab = 'words' | 'shapes' | 'tashkeel' | 'frames' | 'colors';

type ElementKind = 'text' | 'shape' | 'accent';

interface CanvasElement {
  id: string;
  kind: ElementKind;
  x: number; // offset from center in px
  y: number;
  scale: number;
  rotate: number;
  opacity: number;
  color: string;
  flipX: boolean;
  flipY: boolean;
  shadow: boolean;
  locked: boolean;
  visible: boolean;
  // Text
  text?: string;
  script?: 'Amiri' | 'Cairo';
  align?: 'center' | 'right' | 'left';
  lineHeight?: number;
  // Shape
  shapeId?: string;
  filled?: boolean;
  strokeWidth?: number;
  // Accent
  glyph?: string;
}

interface PosterState {
  arch: ArchType;
  bg: string;
  frameColor: string;
  frameWidth: number;
  borderStyle: BorderStyleType;
  pattern: PatternType;
  patternOpacity: number;
  elements: CanvasElement[];
}

let elUid = 100;
const nextElId = () => `el-${Date.now()}-${elUid++}`;

function createInitialPoster(): PosterState {
  return {
    arch: 'mihrab',
    bg: '#004043',
    frameColor: '#d2a444',
    frameWidth: 5,
    borderStyle: 'dashed',
    pattern: 'lattice',
    patternOpacity: 0.11,
    elements: [
      {
        id: 'el-top-accent',
        kind: 'accent',
        glyph: '۞',
        x: 0,
        y: -118,
        scale: 1,
        rotate: 0,
        opacity: 0.92,
        color: '#fcca66',
        flipX: false,
        flipY: false,
        shadow: false,
        locked: false,
        visible: true,
      },
      {
        id: 'el-main-text',
        kind: 'text',
        text: 'نور على نور',
        script: 'Amiri',
        align: 'center',
        lineHeight: 1.45,
        x: 0,
        y: 0,
        scale: 1,
        rotate: 0,
        opacity: 1,
        color: '#fcca66',
        flipX: false,
        flipY: false,
        shadow: true,
        locked: false,
        visible: true,
      },
      {
        id: 'el-bottom-shape',
        kind: 'shape',
        shapeId: 'divider',
        filled: false,
        strokeWidth: 4,
        x: 0,
        y: 108,
        scale: 1.15,
        rotate: 0,
        opacity: 0.85,
        color: '#d2a444',
        flipX: false,
        flipY: false,
        shadow: false,
        locked: false,
        visible: true,
      },
    ],
  };
}

function getFrameClipPath(arch: ArchType): string | undefined {
  switch (arch) {
    case 'octagon':
      return 'polygon(29% 0%, 71% 0%, 100% 29%, 100% 71%, 71% 100%, 29% 100%, 0% 71%, 0% 29%)';
    case 'hexagon':
      return 'polygon(50% 0%, 98% 25%, 98% 75%, 50% 100%, 2% 75%, 2% 25%)';
    case 'diamond':
      return 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';
    default:
      return undefined;
  }
}

function getArchRadius(arch: ArchType): string {
  switch (arch) {
    case 'mihrab':
      return '185px 185px 18px 18px';
    case 'horseshoe':
      return '50% 50% 18% 18% / 44% 44% 12% 12%';
    case 'oval':
      return '50% / 44%';
    case 'circle':
      return '50%';
    case 'rounded':
      return '28px';
    default:
      return '0px';
  }
}

const PatternSvg: React.FC<{ pattern: PatternType; color: string; opacity: number }> = ({
  pattern,
  color,
  opacity,
}) => {
  if (pattern === 'none') return null;
  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity }}
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        {pattern === 'lattice' && (
          <pattern id="qPatLattice" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M20 0 L40 20 L20 40 L0 20 Z" fill="none" stroke={color} strokeWidth="1" />
            <circle cx="20" cy="20" r="5" fill="none" stroke={color} strokeWidth="0.8" />
          </pattern>
        )}
        {pattern === 'stars' && (
          <pattern id="qPatStars" width="48" height="48" patternUnits="userSpaceOnUse">
            <path
              d="M24 4 L29 17 L42 12 L34 24 L42 36 L29 31 L24 44 L19 31 L6 36 L14 24 L6 12 L19 17 Z"
              fill="none"
              stroke={color}
              strokeWidth="0.9"
            />
          </pattern>
        )}
        {pattern === 'honeycomb' && (
          <pattern id="qPatHex" width="44" height="38" patternUnits="userSpaceOnUse">
            <path
              d="M11 0 L33 0 L44 19 L33 38 L11 38 L0 19 Z"
              fill="none"
              stroke={color}
              strokeWidth="0.9"
            />
          </pattern>
        )}
        {pattern === 'waves' && (
          <pattern id="qPatWaves" width="48" height="24" patternUnits="userSpaceOnUse">
            <path d="M0 12 Q12 0 24 12 T48 12" fill="none" stroke={color} strokeWidth="1" />
            <path d="M0 24 Q12 12 24 24 T48 24" fill="none" stroke={color} strokeWidth="0.8" />
          </pattern>
        )}
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={
          pattern === 'lattice'
            ? 'url(#qPatLattice)'
            : pattern === 'stars'
            ? 'url(#qPatStars)'
            : pattern === 'honeycomb'
            ? 'url(#qPatHex)'
            : 'url(#qPatWaves)'
        }
      />
    </svg>
  );
};

export const QalamStudio: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, qalamDesigns, saveQalamDesign, addXp } = useApp();
  const isAr = lang === 'ar';

  const [tool, setTool] = useState<ToolTab>('words');
  const [poster, setPoster] = useState<PosterState>(createInitialPoster);
  const [selectedId, setSelectedId] = useState<string>('el-main-text');
  const [history, setHistory] = useState<PosterState[]>([]);
  const [future, setFuture] = useState<PosterState[]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [previewMode, setPreviewMode] = useState(false);
  const [modal, setModal] = useState<'none' | 'templates' | 'designs'>('none');
  const [toast, setToast] = useState<string | null>(null);

  const dragRef = useRef<{ id: string; x: number; y: number; ox: number; oy: number } | null>(null);
  const snapshotBeforeDragRef = useRef<PosterState | null>(null);

  const selectedEl = poster.elements.find((e) => e.id === selectedId) || null;

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  }, []);

  const commit = useCallback(
    (updater: (prev: PosterState) => PosterState) => {
      setPoster((prev) => {
        setHistory((h) => [...h.slice(-24), prev]);
        setFuture([]);
        return updater(prev);
      });
    },
    []
  );

  const updateSelected = useCallback(
    (patch: Partial<CanvasElement>) => {
      if (!selectedId) return;
      commit((p) => ({
        ...p,
        elements: p.elements.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)),
      }));
    },
    [selectedId, commit]
  );

  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setFuture((f) => [poster, ...f]);
      setPoster(prev);
      playSound('click');
      return h.slice(0, -1);
    });
  }, [poster]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h, poster]);
      setPoster(next);
      playSound('click');
      return f.slice(1);
    });
  }, [poster]);

  // Keyboard shortcuts for fine element control
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
        return;
      }
      if (!selectedEl || selectedEl.locked) return;
      const step = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updateSelected({ x: selectedEl.x - step });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updateSelected({ x: selectedEl.x + step });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateSelected({ y: selectedEl.y - step });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateSelected({ y: selectedEl.y + step });
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        commit((p) => ({ ...p, elements: p.elements.filter((el) => el.id !== selectedEl.id) }));
        setSelectedId('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEl, updateSelected, commit, undo]);

  // Element manipulation helpers
  const addTextElement = (text: string) => {
    const id = nextElId();
    const newEl: CanvasElement = {
      id,
      kind: 'text',
      text,
      script: 'Amiri',
      align: 'center',
      lineHeight: 1.4,
      x: 0,
      y: Math.min(120, Math.max(-120, (poster.elements.length % 5 - 2) * 35)),
      scale: 0.85,
      rotate: 0,
      opacity: 1,
      color: poster.elements.find((e) => e.kind === 'text')?.color || '#fcca66',
      flipX: false,
      flipY: false,
      shadow: true,
      locked: false,
      visible: true,
    };
    commit((p) => ({ ...p, elements: [...p.elements, newEl] }));
    setSelectedId(id);
    playSound('chime');
  };

  const addShapeElement = (shapeId: string) => {
    const id = nextElId();
    const newEl: CanvasElement = {
      id,
      kind: 'shape',
      shapeId,
      filled: shapeId !== 'divider' && shapeId !== 'ring' && shapeId !== 'arch-ornament',
      strokeWidth: 4,
      x: 0,
      y: 0,
      scale: 1,
      rotate: 0,
      opacity: 0.92,
      color: poster.frameColor,
      flipX: false,
      flipY: false,
      shadow: false,
      locked: false,
      visible: true,
    };
    commit((p) => ({ ...p, elements: [...p.elements, newEl] }));
    setSelectedId(id);
    playSound('chime');
  };

  const addAccentElement = (glyph: string) => {
    const id = nextElId();
    const newEl: CanvasElement = {
      id,
      kind: 'accent',
      glyph,
      x: 0,
      y: -70,
      scale: 1,
      rotate: 0,
      opacity: 0.95,
      color: poster.frameColor,
      flipX: false,
      flipY: false,
      shadow: false,
      locked: false,
      visible: true,
    };
    commit((p) => ({ ...p, elements: [...p.elements, newEl] }));
    setSelectedId(id);
    playSound('chime');
  };

  const duplicateSelected = () => {
    if (!selectedEl) return;
    const id = nextElId();
    const clone: CanvasElement = { ...selectedEl, id, x: selectedEl.x + 18, y: selectedEl.y + 18, locked: false };
    commit((p) => ({ ...p, elements: [...p.elements, clone] }));
    setSelectedId(id);
    playSound('click');
  };

  const deleteElement = (id: string) => {
    commit((p) => ({ ...p, elements: p.elements.filter((e) => e.id !== id) }));
    if (selectedId === id) setSelectedId('');
    playSound('click');
  };

  const moveLayer = (id: string, dir: 'up' | 'down') => {
    commit((p) => {
      const idx = p.elements.findIndex((e) => e.id === id);
      if (idx === -1) return p;
      const target = dir === 'up' ? idx + 1 : idx - 1;
      if (target < 0 || target >= p.elements.length) return p;
      const copy = [...p.elements];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return { ...p, elements: copy };
    });
    playSound('click');
  };

  const toggleElFlag = (id: string, key: 'locked' | 'visible') => {
    commit((p) => ({
      ...p,
      elements: p.elements.map((e) => (e.id === id ? { ...e, [key]: !e[key] } : e)),
    }));
    playSound('click');
  };

  const handleSave = () => {
    const primaryText = poster.elements.find((e) => e.kind === 'text');
    const primaryAccent = poster.elements.find((e) => e.kind === 'accent');
    saveQalamDesign({
      phrase: primaryText?.text || 'نور',
      bg: poster.bg,
      arch: poster.arch,
      fill: primaryText?.color || '#fcca66',
      accent: primaryAccent?.glyph || '',
      script: primaryText?.script || 'Amiri',
      date: new Date().toLocaleDateString(isAr ? 'ar-SA' : 'en-US'),
    });
    addXp(45);
    playSound('save');
    flash(isAr ? 'تم حفظ اللوحة في تصاميمي (+45 XP)' : 'Poster saved to My Designs (+45 XP)');
  };

  const handleDownloadPng = () => {
    const W = 720;
    const H = 960;
    const sx = W / 360;
    const sy = H / 480;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(0, 0, W, H);

    const traceFrame = (pad: number) => {
      const x = pad;
      const y = pad;
      const w = W - pad * 2;
      const h = H - pad * 2;
      ctx.beginPath();
      if (poster.arch === 'mihrab') {
        ctx.roundRect(x, y, w, h, [w / 2, w / 2, 34, 34]);
      } else if (poster.arch === 'horseshoe') {
        ctx.roundRect(x, y, w, h, [w * 0.5, w * 0.5, 90, 90]);
      } else if (poster.arch === 'oval') {
        ctx.ellipse(W / 2, H / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      } else if (poster.arch === 'circle') {
        const r = Math.min(w, h) / 2;
        ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
      } else if (poster.arch === 'octagon') {
        const pts: Array<[number, number]> = [
          [x + w * 0.29, y], [x + w * 0.71, y],
          [x + w, y + h * 0.29], [x + w, y + h * 0.71],
          [x + w * 0.71, y + h], [x + w * 0.29, y + h],
          [x, y + h * 0.71], [x, y + h * 0.29],
        ];
        pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
      } else if (poster.arch === 'hexagon') {
        const pts: Array<[number, number]> = [
          [x + w * 0.5, y], [x + w * 0.98, y + h * 0.25],
          [x + w * 0.98, y + h * 0.75], [x + w * 0.5, y + h],
          [x + w * 0.02, y + h * 0.75], [x + w * 0.02, y + h * 0.25],
        ];
        pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
      } else if (poster.arch === 'diamond') {
        ctx.moveTo(W / 2, y);
        ctx.lineTo(x + w, H / 2);
        ctx.lineTo(W / 2, y + h);
        ctx.lineTo(x, H / 2);
        ctx.closePath();
      } else {
        ctx.roundRect(x, y, w, h, 52);
      }
    };

    ctx.save();
    traceFrame(36);
    ctx.fillStyle = poster.bg;
    ctx.fill();
    ctx.lineWidth = poster.frameWidth * 2;
    ctx.strokeStyle = poster.frameColor;
    ctx.stroke();
    ctx.clip();

    // Inner border
    if (poster.borderStyle !== 'none') {
      ctx.save();
      traceFrame(60);
      ctx.strokeStyle = poster.frameColor;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = poster.borderStyle === 'double' ? 6 : 3;
      if (poster.borderStyle === 'dashed') ctx.setLineDash([12, 10]);
      ctx.stroke();
      if (poster.borderStyle === 'double') {
        traceFrame(72);
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle pattern overlay
    if (poster.pattern !== 'none') {
      ctx.save();
      ctx.strokeStyle = poster.frameColor;
      ctx.globalAlpha = poster.patternOpacity;
      ctx.lineWidth = 1.6;
      const step = 76;
      for (let py = 0; py < H + step; py += step) {
        for (let px = 0; px < W + step; px += step) {
          ctx.beginPath();
          if (poster.pattern === 'lattice') {
            ctx.moveTo(px + step / 2, py);
            ctx.lineTo(px + step, py + step / 2);
            ctx.lineTo(px + step / 2, py + step);
            ctx.lineTo(px, py + step / 2);
            ctx.closePath();
          } else if (poster.pattern === 'stars') {
            ctx.arc(px + step / 2, py + step / 2, step * 0.28, 0, Math.PI * 2);
          } else if (poster.pattern === 'honeycomb') {
            ctx.rect(px + 8, py + 8, step - 16, step - 16);
          } else {
            ctx.arc(px + step / 2, py + step / 2, step * 0.45, Math.PI, 0);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Draw all visible elements in z-order
    poster.elements.forEach((el) => {
      if (!el.visible) return;
      ctx.save();
      ctx.globalAlpha = el.opacity;
      ctx.translate(W / 2 + el.x * sx, H / 2 + el.y * sy);
      ctx.rotate((el.rotate * Math.PI) / 180);
      ctx.scale(el.scale * (el.flipX ? -1 : 1), el.scale * (el.flipY ? -1 : 1));
      if (el.shadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
      }

      if (el.kind === 'text') {
        ctx.fillStyle = el.color;
        ctx.textAlign = el.align === 'left' ? 'left' : el.align === 'right' ? 'right' : 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `bold 86px ${el.script === 'Cairo' ? 'Cairo, sans-serif' : 'Amiri, serif'}`;
        const lines = (el.text || 'نور').split('\n');
        const lh = 96 * (el.lineHeight || 1.4);
        lines.forEach((line, i) => {
          ctx.fillText(line, 0, (i - (lines.length - 1) / 2) * lh);
        });
      } else if (el.kind === 'accent') {
        ctx.fillStyle = el.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 72px Amiri, serif';
        ctx.fillText(el.glyph || '۞', 0, 0);
      } else if (el.kind === 'shape') {
        const def = QALAM_SHAPES.find((s) => s.id === el.shapeId);
        if (def) {
          ctx.scale(1.6, 1.6);
          ctx.translate(-50, -50);
          const p1 = new Path2D(def.path);
          if (el.filled) {
            ctx.fillStyle = el.color;
            ctx.fill(p1);
            if (def.extraPath) ctx.fill(new Path2D(def.extraPath));
          } else {
            ctx.strokeStyle = el.color;
            ctx.lineWidth = el.strokeWidth || 4;
            ctx.stroke(p1);
            if (def.extraPath) ctx.stroke(new Path2D(def.extraPath));
          }
        }
      }
      ctx.restore();
    });

    ctx.restore();

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `noor-qalam-poster-${Date.now()}.png`;
    a.click();
    playSound('success');
    flash(isAr ? 'تم تصدير اللوحة بصيغة PNG' : 'Poster exported as PNG');
  };

  const onElementPointerDown = (e: React.PointerEvent<HTMLDivElement>, el: CanvasElement) => {
    e.stopPropagation();
    setSelectedId(el.id);
    if (el.locked || previewMode) return;
    snapshotBeforeDragRef.current = poster;
    dragRef.current = { id: el.id, x: e.clientX, y: e.clientY, ox: el.x, oy: el.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onElementPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const scaleFactor = zoom / 100 || 1;
    const dx = (e.clientX - dragRef.current.x) / scaleFactor;
    const dy = (e.clientY - dragRef.current.y) / scaleFactor;
    const targetId = dragRef.current.id;
    const nx = Math.round(dragRef.current.ox + dx);
    const ny = Math.round(dragRef.current.oy + dy);
    setPoster((p) => ({
      ...p,
      elements: p.elements.map((el) => (el.id === targetId ? { ...el, x: nx, y: ny } : el)),
    }));
  };

  const onElementPointerUp = () => {
    if (dragRef.current && snapshotBeforeDragRef.current) {
      setHistory((h) => [...h.slice(-24), snapshotBeforeDragRef.current!]);
      setFuture([]);
    }
    dragRef.current = null;
    snapshotBeforeDragRef.current = null;
  };

  const clipPath = getFrameClipPath(poster.arch);
  const archRadius = getArchRadius(poster.arch);
  const showRectFrame = !clipPath;

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-[#1c1c17] flex flex-col">
      {/* Header */}
      <header className="bg-[#004043] text-white border-b border-accent/50 px-3 sm:px-4 h-15 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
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
          <span className="font-display font-bold text-base sm:text-lg text-accent whitespace-nowrap">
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

      {/* Mobile quick actions */}
      <div className="sm:hidden bg-[#0b3133] border-b border-accent/25 px-3 py-1.5 flex items-center justify-between gap-2 text-white">
        <button
          onClick={() => {
            playSound('click');
            setModal('templates');
          }}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold cursor-pointer"
        >
          <Icon name="dashboard" size={14} className="text-accent" />
          {isAr ? `القوالب (${QALAM_TEMPLATES.length})` : `Templates (${QALAM_TEMPLATES.length})`}
        </button>
        <button
          onClick={() => {
            playSound('click');
            setModal('designs');
          }}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold cursor-pointer"
        >
          <Icon name="folder" size={14} className="text-accent" />
          {isAr ? `تصاميمي (${qalamDesigns.length})` : `Saved (${qalamDesigns.length})`}
        </button>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Tool Rail */}
        {!previewMode && (
          <aside className="lg:w-20 bg-[#0d3336] text-white flex flex-wrap lg:flex-col items-center justify-center lg:justify-start gap-1.5 p-2 border-b lg:border-b-0 lg:border-e border-accent/30 shrink-0">
            {(
              [
                { id: 'words', icon: 'text_fields', ar: 'عبارات', en: 'Words' },
                { id: 'shapes', icon: 'stars', ar: 'أشكال', en: 'Shapes' },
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
                className={`flex flex-col items-center justify-center gap-1 w-14 h-14 sm:w-16 sm:h-16 rounded-xl text-[10px] font-bold transition-colors cursor-pointer ${
                  tool === t.id ? 'bg-accent text-[#241a00]' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <Icon name={t.icon} size={19} />
                <span>{isAr ? t.ar : t.en}</span>
              </button>
            ))}
          </aside>
        )}

        {/* Tool Drawer */}
        {!previewMode && (
          <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-e border-light-outline-variant p-4 space-y-4 overflow-y-auto shrink-0 max-h-[340px] lg:max-h-[calc(100vh-60px)]">
            {tool === 'words' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-light-primary">
                    {isAr ? `العبارات (${QALAM_PHRASES.length})` : `Phrases (${QALAM_PHRASES.length})`}
                  </h3>
                  <button
                    onClick={() => addTextElement(isAr ? 'عبارة جديدة' : 'نور')}
                    className="px-2.5 py-1 rounded-lg bg-light-primary text-accent text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Icon name="add_circle" size={13} />
                    {isAr ? 'طبقة نص' : 'Add Text'}
                  </button>
                </div>
                {selectedEl?.kind === 'text' && (
                  <textarea
                    rows={2}
                    value={selectedEl.text || ''}
                    onChange={(e) => updateSelected({ text: e.target.value })}
                    dir="rtl"
                    placeholder={isAr ? 'اكتب عبارتك (يمكنك إضافة سطر جديد)...' : 'Type Arabic text...'}
                    className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-[#fdf9f1] font-display text-base focus:outline-none focus:border-accent"
                  />
                )}
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 max-h-[380px] overflow-y-auto pe-1">
                  {QALAM_PHRASES.map((ph) => (
                    <button
                      key={ph}
                      onClick={() => {
                        if (selectedEl?.kind === 'text') {
                          updateSelected({ text: ph });
                          playSound('click');
                        } else {
                          addTextElement(ph);
                        }
                      }}
                      className={`px-3 py-2 rounded-xl border text-center font-display text-base transition-colors cursor-pointer ${
                        selectedEl?.kind === 'text' && selectedEl.text === ph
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

            {tool === 'shapes' && (
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-light-primary">
                  {isAr ? `الأشكال الهندسية (${QALAM_SHAPES.length})` : `Vector Shapes (${QALAM_SHAPES.length})`}
                </h3>
                <p className="text-[11px] text-light-on-surface-variant">
                  {isAr ? 'اضغط لإضافة أي شكل على اللوحة وتحريكه بحرية.' : 'Tap any shape to add it as a draggable layer.'}
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-2 gap-2">
                  {QALAM_SHAPES.map((sh) => (
                    <button
                      key={sh.id}
                      onClick={() => addShapeElement(sh.id)}
                      className="p-2.5 rounded-xl border border-light-outline-variant bg-[#fdf9f1] hover:border-accent hover:bg-[#f6ecd6] flex flex-col items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                    >
                      <svg viewBox={sh.viewBox} className="w-9 h-9 text-light-primary">
                        <path
                          d={sh.path}
                          fill={sh.id === 'divider' || sh.id === 'ring' ? 'none' : 'currentColor'}
                          stroke="currentColor"
                          strokeWidth={sh.id === 'divider' || sh.id === 'ring' ? 5 : 2}
                          fillRule="evenodd"
                        />
                        {sh.extraPath && (
                          <path
                            d={sh.extraPath}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={3}
                          />
                        )}
                      </svg>
                      <span className="text-[10px] font-bold text-center leading-tight">
                        {isAr ? sh.nameAr : sh.nameEn}
                      </span>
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
                <p className="text-[11px] text-light-on-surface-variant">
                  {isAr ? 'اضغط لإضافة الزخرفة كعنصر مستقل قابل للسحب.' : 'Tap to drop as an independent draggable layer.'}
                </p>
                <div className="grid grid-cols-4 lg:grid-cols-3 gap-2">
                  {QALAM_ACCENTS.map((ac) => (
                    <button
                      key={ac}
                      onClick={() => addAccentElement(ac)}
                      className="aspect-square rounded-xl border border-light-outline-variant bg-[#fdf9f1] hover:border-accent hover:bg-[#f6ecd6] text-2xl font-display flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      {ac}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tool === 'frames' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <h3 className="font-bold text-sm text-light-primary">
                    {isAr ? `شكل الإطار (${QALAM_ARCH_FRAMES.length})` : `Frame Shape (${QALAM_ARCH_FRAMES.length})`}
                  </h3>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                    {QALAM_ARCH_FRAMES.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => {
                          commit((p) => ({ ...p, arch: f.id }));
                          playSound('click');
                        }}
                        className={`w-full px-3 py-2 rounded-xl border text-start text-xs font-bold flex items-center justify-between cursor-pointer ${
                          poster.arch === f.id
                            ? 'bg-light-primary text-accent border-light-primary'
                            : 'bg-[#fdf9f1] border-light-outline-variant hover:border-accent'
                        }`}
                      >
                        <span>{isAr ? f.ar : f.en}</span>
                        <Icon name="crop_portrait" size={16} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="block space-y-1">
                    <div className="flex justify-between font-bold text-light-primary">
                      <span>{isAr ? 'سمك الإطار' : 'Frame Width'}</span>
                      <span className="font-mono">{poster.frameWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={14}
                      value={poster.frameWidth}
                      onChange={(e) => commit((p) => ({ ...p, frameWidth: Number(e.target.value) }))}
                      className="w-full accent-[#004043]"
                    />
                  </label>

                  <div className="font-bold text-light-primary pt-1">{isAr ? 'نمط الحد الداخلي' : 'Inner Border'}</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'dashed', ar: 'متقطع', en: 'Dashed' },
                        { id: 'double', ar: 'مزدوج', en: 'Double' },
                        { id: 'solid', ar: 'متصل', en: 'Solid' },
                        { id: 'none', ar: 'بدون', en: 'None' },
                      ] as const
                    ).map((b) => (
                      <button
                        key={b.id}
                        onClick={() => commit((p) => ({ ...p, borderStyle: b.id }))}
                        className={`py-1.5 rounded-lg border font-bold cursor-pointer ${
                          poster.borderStyle === b.id
                            ? 'bg-light-primary text-white border-light-primary'
                            : 'bg-[#fdf9f1] border-light-outline-variant'
                        }`}
                      >
                        {isAr ? b.ar : b.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="font-bold text-light-primary">{isAr ? 'نقش الخلفية' : 'Background Pattern'}</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {QALAM_PATTERNS.map((pt) => (
                      <button
                        key={pt.id}
                        onClick={() => commit((p) => ({ ...p, pattern: pt.id }))}
                        className={`py-1.5 px-2 rounded-lg border font-bold cursor-pointer ${
                          poster.pattern === pt.id
                            ? 'bg-light-primary text-white border-light-primary'
                            : 'bg-[#fdf9f1] border-light-outline-variant'
                        }`}
                      >
                        {isAr ? pt.ar : pt.en}
                      </button>
                    ))}
                  </div>
                  <label className="block space-y-1 pt-1">
                    <div className="flex justify-between font-semibold">
                      <span>{isAr ? 'وضوح النقش' : 'Pattern Opacity'}</span>
                      <span className="font-mono">{Math.round(poster.patternOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.4}
                      step={0.01}
                      value={poster.patternOpacity}
                      onChange={(e) => commit((p) => ({ ...p, patternOpacity: Number(e.target.value) }))}
                      className="w-full accent-[#004043]"
                    />
                  </label>
                </div>
              </div>
            )}

            {tool === 'colors' && (
              <div className="space-y-4">
                <div className="space-y-2 text-xs">
                  <h3 className="font-bold text-sm text-light-primary">
                    {isAr ? 'ألوان مخصّصة' : 'Custom Colors'}
                  </h3>
                  <label className="flex items-center justify-between gap-2 p-2 rounded-xl border border-light-outline-variant bg-[#fdf9f1]">
                    <span className="font-bold">{isAr ? 'الخلفية' : 'Background'}</span>
                    <input
                      type="color"
                      value={poster.bg}
                      onChange={(e) => commit((p) => ({ ...p, bg: e.target.value }))}
                      className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 p-2 rounded-xl border border-light-outline-variant bg-[#fdf9f1]">
                    <span className="font-bold">{isAr ? 'الإطار' : 'Frame Border'}</span>
                    <input
                      type="color"
                      value={poster.frameColor}
                      onChange={(e) => commit((p) => ({ ...p, frameColor: e.target.value }))}
                      className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
                    />
                  </label>
                  {selectedEl && (
                    <label className="flex items-center justify-between gap-2 p-2 rounded-xl border border-accent bg-[#fff9eb]">
                      <span className="font-bold">{isAr ? 'لون العنصر المحدد' : 'Selected Color'}</span>
                      <input
                        type="color"
                        value={selectedEl.color}
                        onChange={(e) => updateSelected({ color: e.target.value })}
                        className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
                      />
                    </label>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-sm text-light-primary">
                    {isAr ? `لوحات جاهزة (${QALAM_THEMES.length})` : `Color Themes (${QALAM_THEMES.length})`}
                  </h3>
                  <div className="space-y-1.5">
                    {QALAM_THEMES.map((th) => (
                      <button
                        key={th.id}
                        onClick={() => {
                          commit((p) => ({
                            ...p,
                            bg: th.bg,
                            frameColor: th.frameColor,
                            elements: p.elements.map((el) =>
                              el.kind === 'text' ? { ...el, color: th.textColor } : el
                            ),
                          }));
                          playSound('click');
                        }}
                        className={`w-full p-2 rounded-xl border flex items-center gap-2.5 cursor-pointer ${
                          poster.bg === th.bg
                            ? 'border-accent ring-2 ring-accent/30 bg-[#fdf9f1]'
                            : 'border-light-outline-variant hover:border-accent'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg border border-black/15 shrink-0 flex items-center justify-center font-display font-bold"
                          style={{ backgroundColor: th.bg, color: th.textColor }}
                        >
                          ن
                        </span>
                        <span className="text-xs font-bold">{isAr ? th.labelAr : th.labelEn}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Main Canvas Stage */}
        <main
          onClick={() => setSelectedId('')}
          className={`flex-1 flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-auto ${
            showGrid ? 'studio-grid-bg' : 'bg-[#eae4d6]'
          }`}
        >
          {/* Canvas Toolbar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur border border-light-outline-variant rounded-xl px-2.5 py-1.5 shadow-sm text-xs font-semibold"
          >
            <button
              onClick={() => selectedEl && updateSelected({ x: 0, y: 0 })}
              disabled={!selectedEl}
              className="px-2.5 py-1 rounded hover:bg-light-surface-container disabled:opacity-40 cursor-pointer"
            >
              {isAr ? 'توسيط العنصر' : 'Center El'}
            </button>
            <button
              onClick={() => selectedEl && updateSelected({ rotate: 0 })}
              disabled={!selectedEl}
              className="px-2 py-1 rounded hover:bg-light-surface-container disabled:opacity-40 font-mono cursor-pointer"
            >
              0°
            </button>
            <button
              onClick={() => setShowGrid((g) => !g)}
              className={`px-2.5 py-1 rounded cursor-pointer ${showGrid ? 'bg-light-primary text-white' : 'hover:bg-light-surface-container'}`}
            >
              {isAr ? 'الشبكة' : 'Grid'}
            </button>
            <div className="flex items-center gap-1 ps-2 border-s border-light-outline-variant">
              <button onClick={() => setZoom((z) => Math.max(65, z - 10))} className="w-6 h-6 rounded hover:bg-light-surface-container cursor-pointer">-</button>
              <span className="font-mono w-10 text-center tabular-nums">{zoom}%</span>
              <button onClick={() => setZoom((z) => Math.min(125, z + 10))} className="w-6 h-6 rounded hover:bg-light-surface-container cursor-pointer">+</button>
            </div>
          </div>

          {/* Poster Canvas */}
          <div
            style={{
              transform: `scale(${zoom / 100})`,
              backgroundColor: poster.bg,
              borderColor: poster.frameColor,
              borderWidth: showRectFrame ? `${poster.frameWidth}px` : 0,
              borderStyle: 'solid',
              borderRadius: archRadius,
              clipPath,
              boxShadow: clipPath ? `0 20px 50px -12px rgba(0,0,0,0.45), inset 0 0 0 ${poster.frameWidth}px ${poster.frameColor}` : undefined,
            }}
            className="relative w-full max-w-[360px] h-[440px] sm:h-[480px] shadow-2xl overflow-hidden flex items-center justify-center transition-all duration-200 select-none touch-none"
          >
            {/* Geometric border outline overlay for clipped polygon frames */}
            {clipPath && poster.frameWidth > 0 && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polygon
                  points={
                    poster.arch === 'octagon'
                      ? '29,0 71,0 100,29 100,71 71,100 29,100 0,71 0,29'
                      : poster.arch === 'hexagon'
                      ? '50,0 98,25 98,75 50,100 2,75 2,25'
                      : '50,0 100,50 50,100 0,50'
                  }
                  fill="none"
                  stroke={poster.frameColor}
                  strokeWidth={poster.frameWidth * 0.65}
                />
              </svg>
            )}

            {/* Inner decorative frame */}
            {showRectFrame && poster.borderStyle !== 'none' && (
              <div
                className="absolute inset-3 pointer-events-none opacity-65"
                style={{
                  borderColor: poster.frameColor,
                  borderRadius: archRadius,
                  borderWidth: poster.borderStyle === 'double' ? '4px' : '2px',
                  borderStyle: poster.borderStyle,
                }}
              />
            )}

            {/* Background pattern */}
            <PatternSvg pattern={poster.pattern} color={poster.frameColor} opacity={poster.patternOpacity} />

            {/* Draggable Elements */}
            {poster.elements.map((el) => {
              if (!el.visible) return null;
              const isSelected = el.id === selectedId && !previewMode;
              const shapeDef = el.kind === 'shape' ? QALAM_SHAPES.find((s) => s.id === el.shapeId) : undefined;
              return (
                <div
                  key={el.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(el.id);
                  }}
                  onPointerDown={(e) => onElementPointerDown(e, el)}
                  onPointerMove={onElementPointerMove}
                  onPointerUp={onElementPointerUp}
                  onPointerCancel={onElementPointerUp}
                  style={{
                    transform: `translate(${el.x}px, ${el.y}px) rotate(${el.rotate}deg) scale(${el.scale * (el.flipX ? -1 : 1)}, ${el.scale * (el.flipY ? -1 : 1)})`,
                    opacity: el.opacity,
                    color: el.color,
                    filter: el.shadow ? 'drop-shadow(0 6px 12px rgba(0,0,0,0.45))' : undefined,
                  }}
                  className={`absolute z-10 flex items-center justify-center ${
                    !previewMode && !el.locked ? 'cursor-move' : 'cursor-pointer'
                  } ${
                    isSelected
                      ? 'outline-2 outline-dashed outline-[#fcca66] outline-offset-4 rounded-xl bg-white/5'
                      : ''
                  }`}
                >
                  {el.kind === 'text' && (
                    <div
                      style={{
                        fontFamily: el.script === 'Cairo' ? 'Cairo, sans-serif' : 'Amiri, serif',
                        textAlign: el.align || 'center',
                        lineHeight: el.lineHeight || 1.4,
                      }}
                      className="text-4xl sm:text-5xl font-bold whitespace-pre-wrap px-2 py-1"
                    >
                      {el.text || 'نور'}
                    </div>
                  )}

                  {el.kind === 'accent' && (
                    <div className="text-4xl font-display leading-none px-2 py-1">{el.glyph}</div>
                  )}

                  {el.kind === 'shape' && shapeDef && (
                    <svg viewBox={shapeDef.viewBox} className="w-24 h-24 overflow-visible">
                      <path
                        d={shapeDef.path}
                        fill={el.filled ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth={el.filled ? 0 : el.strokeWidth || 4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fillRule="evenodd"
                      />
                      {shapeDef.extraPath && (
                        <path
                          d={shapeDef.extraPath}
                          fill={el.filled ? 'currentColor' : 'none'}
                          stroke="currentColor"
                          strokeWidth={el.filled ? 0 : el.strokeWidth || 4}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}
                    </svg>
                  )}

                  {isSelected && el.locked && (
                    <span className="absolute -top-3 -end-3 w-5 h-5 rounded-full bg-amber-400 text-[#1c1404] flex items-center justify-center shadow">
                      <Icon name="lock" size={11} />
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {toast && (
            <div className="mt-4 px-4 py-2 rounded-xl bg-success text-white text-xs font-bold shadow-md">
              {toast}
            </div>
          )}
        </main>

        {/* Right Inspector & Layers Panel */}
        {!previewMode && (
          <aside className="lg:w-76 bg-white border-t lg:border-t-0 lg:border-s border-light-outline-variant p-4 space-y-4 overflow-y-auto shrink-0 max-h-[calc(100vh-60px)]">
            <h3 className="font-display font-bold text-lg text-light-primary border-b border-light-outline-variant pb-2 flex items-center justify-between">
              <span>{isAr ? 'التحكم بالعناصر' : 'Element Inspector'}</span>
              <span className="text-[11px] font-mono text-light-outline">{poster.elements.length} {isAr ? 'طبقة' : 'layers'}</span>
            </h3>

            {/* Selected Element Controls */}
            {selectedEl ? (
              <div className="space-y-3 p-3 rounded-2xl bg-[#fdf9f1] border border-accent/45 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-light-primary truncate">
                    {selectedEl.kind === 'text'
                      ? selectedEl.text || (isAr ? 'نص' : 'Text')
                      : selectedEl.kind === 'accent'
                      ? `${isAr ? 'زخرفة' : 'Accent'} ${selectedEl.glyph}`
                      : QALAM_SHAPES.find((s) => s.id === selectedEl.shapeId)?.[isAr ? 'nameAr' : 'nameEn'] || (isAr ? 'شكل' : 'Shape')}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={duplicateSelected} title={isAr ? 'نسخ' : 'Duplicate'} className="p-1.5 rounded-lg bg-white border border-light-outline-variant hover:border-accent cursor-pointer">
                      <Icon name="layers" size={13} />
                    </button>
                    <button onClick={() => toggleElFlag(selectedEl.id, 'locked')} title={isAr ? 'قفل' : 'Lock'} className={`p-1.5 rounded-lg border cursor-pointer ${selectedEl.locked ? 'bg-amber-200 border-amber-400' : 'bg-white border-light-outline-variant'}`}>
                      <Icon name={selectedEl.locked ? 'lock' : 'unlock'} size={13} />
                    </button>
                    <button onClick={() => deleteElement(selectedEl.id)} title={isAr ? 'حذف' : 'Delete'} className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 cursor-pointer">
                      <Icon name="delete" size={13} />
                    </button>
                  </div>
                </div>

                {/* Color + Quick Alignment */}
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedEl.color}
                    onChange={(e) => updateSelected({ color: e.target.value })}
                    className="w-8 h-7 rounded cursor-pointer border border-black/15"
                    title={isAr ? 'لون العنصر' : 'Element color'}
                  />
                  <button
                    onClick={() => updateSelected({ flipX: !selectedEl.flipX })}
                    className={`flex-1 py-1 rounded-lg border font-bold cursor-pointer ${selectedEl.flipX ? 'bg-light-primary text-white border-light-primary' : 'bg-white border-light-outline-variant'}`}
                  >
                    {isAr ? 'قلب ↔' : 'Flip ↔'}
                  </button>
                  <button
                    onClick={() => updateSelected({ flipY: !selectedEl.flipY })}
                    className={`flex-1 py-1 rounded-lg border font-bold cursor-pointer ${selectedEl.flipY ? 'bg-light-primary text-white border-light-primary' : 'bg-white border-light-outline-variant'}`}
                  >
                    {isAr ? 'قلب ↕' : 'Flip ↕'}
                  </button>
                  <button
                    onClick={() => updateSelected({ shadow: !selectedEl.shadow })}
                    className={`flex-1 py-1 rounded-lg border font-bold cursor-pointer ${selectedEl.shadow ? 'bg-light-primary text-white border-light-primary' : 'bg-white border-light-outline-variant'}`}
                  >
                    {isAr ? 'ظل' : 'Glow'}
                  </button>
                </div>

                {/* Text-specific */}
                {selectedEl.kind === 'text' && (
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={selectedEl.script || 'Amiri'}
                      onChange={(e) => updateSelected({ script: e.target.value as 'Amiri' | 'Cairo' })}
                      className="px-2 py-1.5 rounded-lg border border-light-outline-variant bg-white font-semibold"
                    >
                      <option value="Amiri">{isAr ? 'أميري' : 'Amiri'}</option>
                      <option value="Cairo">{isAr ? 'كايرو' : 'Cairo'}</option>
                    </select>
                    <select
                      value={selectedEl.align || 'center'}
                      onChange={(e) => updateSelected({ align: e.target.value as 'center' | 'right' | 'left' })}
                      className="px-2 py-1.5 rounded-lg border border-light-outline-variant bg-white font-semibold"
                    >
                      <option value="center">{isAr ? 'وسط' : 'Center'}</option>
                      <option value="right">{isAr ? 'يمين' : 'Right'}</option>
                      <option value="left">{isAr ? 'يسار' : 'Left'}</option>
                    </select>
                  </div>
                )}

                {/* Shape-specific */}
                {selectedEl.kind === 'shape' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateSelected({ filled: true })}
                      className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${selectedEl.filled ? 'bg-light-primary text-white border-light-primary' : 'bg-white border-light-outline-variant'}`}
                    >
                      {isAr ? 'ممتلئ' : 'Filled'}
                    </button>
                    <button
                      onClick={() => updateSelected({ filled: false })}
                      className={`flex-1 py-1.5 rounded-lg border font-bold cursor-pointer ${!selectedEl.filled ? 'bg-light-primary text-white border-light-primary' : 'bg-white border-light-outline-variant'}`}
                    >
                      {isAr ? 'مفرّغ' : 'Outline'}
                    </button>
                  </div>
                )}

                {selectedEl.kind === 'shape' && !selectedEl.filled && (
                  <label className="block space-y-1">
                    <div className="flex justify-between font-semibold">
                      <span>{isAr ? 'سُمك الخط' : 'Stroke Width'}</span>
                      <span className="font-mono">{selectedEl.strokeWidth || 4}</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={0.5}
                      value={selectedEl.strokeWidth || 4}
                      onChange={(e) => updateSelected({ strokeWidth: Number(e.target.value) })}
                      className="w-full accent-[#004043]"
                    />
                  </label>
                )}

                {/* Transform sliders */}
                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{isAr ? 'الحجم' : 'Scale'}</span>
                    <span className="font-mono tabular-nums">{selectedEl.scale.toFixed(2)}×</span>
                  </div>
                  <input type="range" min={0.25} max={2.4} step={0.05} value={selectedEl.scale} onChange={(e) => updateSelected({ scale: Number(e.target.value) })} className="w-full accent-[#004043]" />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{isAr ? 'التدوير' : 'Rotate'}</span>
                    <span className="font-mono tabular-nums">{selectedEl.rotate}°</span>
                  </div>
                  <input type="range" min={-180} max={180} step={1} value={selectedEl.rotate} onChange={(e) => updateSelected({ rotate: Number(e.target.value) })} className="w-full accent-[#004043]" />
                  <div className="flex gap-1 pt-0.5">
                    {[-45, 0, 45, 90].map((deg) => (
                      <button
                        key={deg}
                        onClick={() => updateSelected({ rotate: deg })}
                        className="flex-1 py-0.5 rounded bg-white border border-light-outline-variant hover:border-accent font-mono text-[10px] cursor-pointer"
                      >
                        {deg}°
                      </button>
                    ))}
                  </div>
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>{isAr ? 'الشفافية' : 'Opacity'}</span>
                    <span className="font-mono tabular-nums">{Math.round(selectedEl.opacity * 100)}%</span>
                  </div>
                  <input type="range" min={0.1} max={1} step={0.05} value={selectedEl.opacity} onChange={(e) => updateSelected({ opacity: Number(e.target.value) })} className="w-full accent-[#004043]" />
                </label>

                {/* Quick position buttons */}
                <div className="grid grid-cols-5 gap-1 pt-1">
                  <button onClick={() => updateSelected({ x: 0 })} className="py-1 rounded bg-white border border-light-outline-variant text-[10px] font-bold cursor-pointer" title="Center X">X=0</button>
                  <button onClick={() => updateSelected({ y: -120 })} className="py-1 rounded bg-white border border-light-outline-variant text-[10px] font-bold cursor-pointer">{isAr ? 'أعلى' : 'Top'}</button>
                  <button onClick={() => updateSelected({ y: 0 })} className="py-1 rounded bg-white border border-light-outline-variant text-[10px] font-bold cursor-pointer">{isAr ? 'وسط' : 'Mid'}</button>
                  <button onClick={() => updateSelected({ y: 120 })} className="py-1 rounded bg-white border border-light-outline-variant text-[10px] font-bold cursor-pointer">{isAr ? 'أسفل' : 'Bot'}</button>
                  <button onClick={() => updateSelected({ x: 0, y: 0, rotate: 0, scale: 1 })} className="py-1 rounded bg-white border border-light-outline-variant text-[10px] font-bold cursor-pointer" title="Reset">↺</button>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-2xl bg-[#fdf9f1] border border-dashed border-light-outline-variant text-center text-xs text-light-on-surface-variant">
                {isAr ? 'اضغط على أي عنصر في اللوحة أو قائمة الطبقات للتحكم فيه.' : 'Click any element on the canvas or layer list to edit it.'}
              </div>
            )}

            {/* Layers List */}
            <div className="space-y-1.5 text-xs">
              <div className="font-bold text-light-primary">{isAr ? 'ترتيب الطبقات' : 'Layers'}</div>
              <div className="space-y-1 max-h-40 overflow-y-auto pe-1">
                {[...poster.elements].reverse().map((el) => {
                  const isSel = el.id === selectedId;
                  const label =
                    el.kind === 'text'
                      ? el.text || (isAr ? 'نص' : 'Text')
                      : el.kind === 'accent'
                      ? `${isAr ? 'زخرفة' : 'Accent'} ${el.glyph}`
                      : QALAM_SHAPES.find((s) => s.id === el.shapeId)?.[isAr ? 'nameAr' : 'nameEn'] || (isAr ? 'شكل' : 'Shape');
                  return (
                    <div
                      key={el.id}
                      onClick={() => setSelectedId(el.id)}
                      className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-1 cursor-pointer ${
                        isSel ? 'bg-light-primary/10 border-accent text-light-primary font-bold' : 'bg-[#fdf9f1] border-light-outline-variant'
                      } ${!el.visible ? 'opacity-50' : ''}`}
                    >
                      <span className="truncate flex items-center gap-1.5">
                        <Icon name={el.kind === 'text' ? 'title' : el.kind === 'accent' ? 'auto_awesome' : 'stars'} size={13} />
                        <span className="truncate">{label}</span>
                      </span>
                      <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => moveLayer(el.id, 'up')} className="p-1 hover:bg-black/10 rounded cursor-pointer" title="Bring forward">
                          <Icon name="arrow_upward" size={11} />
                        </button>
                        <button onClick={() => moveLayer(el.id, 'down')} className="p-1 hover:bg-black/10 rounded cursor-pointer" title="Send backward">
                          <Icon name="arrow_downward" size={11} />
                        </button>
                        <button onClick={() => toggleElFlag(el.id, 'visible')} className="p-1 hover:bg-black/10 rounded cursor-pointer" title="Toggle visibility">
                          <Icon name="visibility" size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Save & Export */}
            <div className="space-y-2 pt-2 border-t border-light-outline-variant">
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

      {/* Templates & Saved Designs Modal */}
      {modal !== 'none' && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModal('none')}
        >
          <div
            className="bg-white rounded-2xl border border-accent/60 max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-light-primary">
                {modal === 'templates'
                  ? isAr ? `قوالب اللوحات الجاهزة (${QALAM_TEMPLATES.length})` : `Ready Poster Templates (${QALAM_TEMPLATES.length})`
                  : isAr ? 'تصاميمي المحفوظة' : 'My Saved Designs'}
              </h2>
              <button onClick={() => setModal('none')} className="cursor-pointer p-1">
                <Icon name="close" size={20} />
              </button>
            </div>

            {modal === 'templates' ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-96 overflow-y-auto">
                {QALAM_TEMPLATES.map((tpl) => {
                  const th = QALAM_THEMES.find((t) => t.id === tpl.themeId) || QALAM_THEMES[0];
                  return (
                    <button
                      key={tpl.id}
                      onClick={() => {
                        const mainId = nextElId();
                        commit(() => ({
                          arch: tpl.arch,
                          bg: th.bg,
                          frameColor: th.frameColor,
                          frameWidth: 5,
                          borderStyle: 'dashed',
                          pattern: tpl.pattern || 'lattice',
                          patternOpacity: 0.12,
                          elements: [
                            ...(tpl.shapeId
                              ? [
                                  {
                                    id: nextElId(),
                                    kind: 'shape' as const,
                                    shapeId: tpl.shapeId,
                                    filled: tpl.shapeId !== 'divider' && tpl.shapeId !== 'ring',
                                    strokeWidth: 4,
                                    x: 0,
                                    y: 112,
                                    scale: 1.0,
                                    rotate: 0,
                                    opacity: 0.78,
                                    color: th.frameColor,
                                    flipX: false,
                                    flipY: false,
                                    shadow: false,
                                    locked: false,
                                    visible: true,
                                  },
                                ]
                              : []),
                            ...(tpl.accent
                              ? [
                                  {
                                    id: nextElId(),
                                    kind: 'accent' as const,
                                    glyph: tpl.accent,
                                    x: 0,
                                    y: -118,
                                    scale: 1,
                                    rotate: 0,
                                    opacity: 0.92,
                                    color: th.textColor,
                                    flipX: false,
                                    flipY: false,
                                    shadow: false,
                                    locked: false,
                                    visible: true,
                                  },
                                ]
                              : []),
                            {
                              id: mainId,
                              kind: 'text',
                              text: tpl.phrase,
                              script: tpl.script,
                              align: 'center',
                              lineHeight: 1.4,
                              x: 0,
                              y: 0,
                              scale: 1,
                              rotate: 0,
                              opacity: 1,
                              color: th.textColor,
                              flipX: false,
                              flipY: false,
                              shadow: true,
                              locked: false,
                              visible: true,
                            },
                          ],
                        }));
                        setSelectedId(mainId);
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
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto">
                {qalamDesigns.map((d, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const mainId = nextElId();
                      commit(() => ({
                        arch: d.arch,
                        bg: d.bg,
                        frameColor: '#d2a444',
                        frameWidth: 5,
                        borderStyle: 'dashed',
                        pattern: 'lattice',
                        patternOpacity: 0.11,
                        elements: [
                          ...(d.accent
                            ? [
                                {
                                  id: nextElId(),
                                  kind: 'accent' as const,
                                  glyph: d.accent,
                                  x: 0,
                                  y: -115,
                                  scale: 1,
                                  rotate: 0,
                                  opacity: 0.9,
                                  color: d.fill || '#fcca66',
                                  flipX: false,
                                  flipY: false,
                                  shadow: false,
                                  locked: false,
                                  visible: true,
                                },
                              ]
                            : []),
                          {
                            id: mainId,
                            kind: 'text',
                            text: d.phrase,
                            script: d.script ?? 'Amiri',
                            align: 'center',
                            lineHeight: 1.45,
                            x: 0,
                            y: 0,
                            scale: 1,
                            rotate: 0,
                            opacity: 1,
                            color: d.fill || '#fcca66',
                            flipX: false,
                            flipY: false,
                            shadow: true,
                            locked: false,
                            visible: true,
                          },
                        ],
                      }));
                      setSelectedId(mainId);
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
