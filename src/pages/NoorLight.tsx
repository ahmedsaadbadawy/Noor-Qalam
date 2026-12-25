import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';

type ModeTab = 'levels' | 'daily' | 'meditation' | 'gallery';

interface MirrorState {
  id: number;
  x: number;
  y: number;
  angle: number;
  targetAngle: number;
  r: number;
}

const W = 1280;
const H = 680;

const INITIAL_MIRRORS: MirrorState[] = [
  { id: 1, x: 645, y: 170, angle: 45, targetAngle: 45, r: 34 },
  { id: 2, x: 405, y: 410, angle: 130, targetAngle: 130, r: 34 },
  { id: 3, x: 675, y: 445, angle: 18, targetAngle: 18, r: 32 },
];

const LEVEL_PRESETS: number[][] = [
  [12, 102, 55],
  [25, 160, 0],
  [80, 95, 42],
  [15, 145, 78],
  [65, 110, 30],
  [45, 130, 18],
];

const GALLERY_ITEMS = [
  { id: 1, titleAr: 'قوس الغسق', titleEn: 'Twilight Arch', stars: 3, unlocked: true },
  { id: 2, titleAr: 'حوض المرآة', titleEn: 'Mirror Pool', stars: 3, unlocked: true },
  { id: 3, titleAr: 'نور الفناء', titleEn: 'Courtyard Glow', stars: 2, unlocked: true },
  { id: 4, titleAr: 'زليج النور', titleEn: 'Zellige Beam', stars: 0, unlocked: false },
];

export const NoorLight: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<ModeTab>('levels');
  const [level, setLevel] = useState(1);
  const [mirrors, setMirrors] = useState<MirrorState[]>(() => [
    { ...INITIAL_MIRRORS[0], angle: 28 },
    { ...INITIAL_MIRRORS[1], angle: 108 },
    { ...INITIAL_MIRRORS[2], angle: 18 },
  ]);
  const [history, setHistory] = useState<MirrorState[][]>([]);
  const [selectedId, setSelectedId] = useState<number>(1);
  const [moves, setMoves] = useState(0);
  const [hintActive, setHintActive] = useState(false);

  const dragRef = useRef<{ id: number; startY: number; startAngle: number } | null>(null);

  const aligned =
    Math.abs(mirrors[0].angle - 45) <= 22 && Math.abs(mirrors[1].angle - 130) <= 25;

  const prevAlignedRef = useRef(false);
  useEffect(() => {
    if (aligned && !prevAlignedRef.current) {
      playSound('success');
      addXp(100);
    }
    prevAlignedRef.current = aligned;
  }, [aligned, addXp]);

  const loadLevel = useCallback((lvl: number) => {
    const preset = LEVEL_PRESETS[(lvl - 1) % LEVEL_PRESETS.length];
    setLevel(lvl);
    setMirrors(INITIAL_MIRRORS.map((m, idx) => ({ ...m, angle: preset[idx] })));
    setMoves(0);
    setHistory([]);
    setHintActive(false);
    playSound('click');
  }, []);

  const rotateSelected = (delta: number) => {
    setHistory((h) => [...h.slice(-15), mirrors.map((m) => ({ ...m }))]);
    setMirrors((prev) =>
      prev.map((m) =>
        m.id === selectedId
          ? { ...m, angle: ((m.angle + delta) % 180 + 180) % 180 }
          : m
      )
    );
    setMoves((mv) => mv + 1);
    playSound('chime');
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setMirrors(prev);
    setHistory((h) => h.slice(0, -1));
    setMoves((mv) => Math.max(0, mv - 1));
    playSound('click');
  };

  const handleHint = () => {
    setHistory((h) => [...h.slice(-15), mirrors.map((m) => ({ ...m }))]);
    setMirrors((prev) => prev.map((m) => ({ ...m, angle: m.targetAngle })));
    setHintActive(true);
    setMoves((mv) => mv + 1);
    playSound('chime');
  };

  const handleReset = () => {
    loadLevel(level);
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    const hit = mirrors.find((m) => Math.hypot(pt.x - m.x, pt.y - m.y) <= m.r + 22);
    if (hit) {
      setSelectedId(hit.id);
      setHistory((h) => [...h.slice(-15), mirrors.map((m) => ({ ...m }))]);
      dragRef.current = { id: hit.id, startY: pt.y, startAngle: hit.angle };
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const pt = getCanvasPoint(e);
    const dy = pt.y - dragRef.current.startY;
    const nextAngle = Math.round(((dragRef.current.startAngle + dy * 0.65) % 180 + 180) % 180);
    const targetId = dragRef.current.id;
    setMirrors((prev) => prev.map((m) => (m.id === targetId ? { ...m, angle: nextAngle } : m)));
  };

  const onPointerUp = () => {
    if (dragRef.current) {
      setMoves((mv) => mv + 1);
      playSound('chime');
      dragRef.current = null;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, 0, 340);
    bg.addColorStop(0, '#071324');
    bg.addColorStop(0.6, '#102d42');
    bg.addColorStop(1, '#1c4452');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,244,210,0.65)';
    for (let i = 0; i < 36; i++) {
      ctx.beginPath();
      ctx.arc((i * 113) % W, 18 + ((i * 37) % 120), i % 3 === 0 ? 1.6 : 1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#182b3a';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(190, 90); ctx.lineTo(190, 390); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 0); ctx.lineTo(W - 190, 90); ctx.lineTo(W - 190, 390); ctx.lineTo(W, 560); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#243642';
    ctx.fillRect(190, 80, W - 380, 290);

    ctx.fillStyle = '#2f4552';
    ctx.fillRect(190, 80, W - 380, 26);
    ctx.fillStyle = '#d2a444';
    for (let x = 210; x < W - 200; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 86); ctx.lineTo(x + 8, 93); ctx.lineTo(x, 100); ctx.lineTo(x - 8, 93); ctx.closePath(); ctx.fill();
    }

    ctx.fillStyle = '#0e4d54';
    ctx.fillRect(190, 285, W - 380, 85);
    ctx.strokeStyle = 'rgba(210,164,68,0.35)';
    ctx.lineWidth = 1.5;
    for (let x = 190; x < W - 190; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 285); ctx.lineTo(x + 14, 327); ctx.lineTo(x, 370); ctx.stroke();
    }

    const archStart = 210;
    const archW = (W - 420) / 5;
    for (let i = 0; i < 5; i++) {
      const ax = archStart + i * archW + 10;
      const aw = archW - 20;
      ctx.fillStyle = '#0b1824';
      ctx.beginPath();
      ctx.moveTo(ax, 368); ctx.lineTo(ax, 210);
      ctx.quadraticCurveTo(ax + aw / 2, 130, ax + aw, 210);
      ctx.lineTo(ax + aw, 368); ctx.closePath(); ctx.fill();
    }
    for (let i = 1; i < 5; i++) {
      const cx = archStart + i * archW;
      ctx.fillStyle = '#d6cfc2'; ctx.fillRect(cx - 8, 195, 16, 175);
      ctx.fillStyle = '#d2a444'; ctx.fillRect(cx - 12, 192, 24, 8); ctx.fillRect(cx - 11, 362, 22, 8);
    }

    const floorGrad = ctx.createLinearGradient(0, 368, 0, H);
    floorGrad.addColorStop(0, '#363b42');
    floorGrad.addColorStop(1, '#1e242c');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 368, W, H - 368);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5;
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 95, 368); ctx.lineTo(W / 2 + i * 240, H); ctx.stroke();
    }
    for (let y = 405; y < H; y += 52) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    ctx.fillStyle = '#d2a444';
    ctx.beginPath();
    ctx.moveTo(460, 412); ctx.lineTo(820, 412); ctx.lineTo(940, 610); ctx.lineTo(340, 610); ctx.closePath(); ctx.fill();

    const poolGrad = ctx.createLinearGradient(0, 420, 0, 600);
    poolGrad.addColorStop(0, '#0a3a44');
    poolGrad.addColorStop(1, aligned ? '#256c69' : '#082630');
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    ctx.moveTo(470, 420); ctx.lineTo(810, 420); ctx.lineTo(924, 600); ctx.lineTo(356, 600); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = aligned ? 'rgba(252,202,102,0.35)' : 'rgba(146,209,212,0.18)';
    ctx.lineWidth = 1.5;
    for (let y = 445; y < 585; y += 26) {
      ctx.beginPath();
      ctx.moveTo(440 - (y - 440) * 0.35, y); ctx.lineTo(840 + (y - 440) * 0.35, y); ctx.stroke();
    }

    const srcX = 240;
    const srcY = 170;
    const emitterGlow = ctx.createRadialGradient(srcX, srcY, 6, srcX, srcY, 55);
    emitterGlow.addColorStop(0, '#fff5cc');
    emitterGlow.addColorStop(0.5, 'rgba(252,202,102,0.65)');
    emitterGlow.addColorStop(1, 'rgba(252,202,102,0)');
    ctx.fillStyle = emitterGlow;
    ctx.beginPath(); ctx.arc(srcX, srcY, 55, 0, Math.PI * 2); ctx.fill();

    const drawBeam = (x1: number, y1: number, x2: number, y2: number, bright: boolean) => {
      ctx.save();
      ctx.strokeStyle = bright ? 'rgba(255, 226, 130, 0.25)' : 'rgba(255, 226, 130, 0.14)';
      ctx.lineWidth = bright ? 26 : 16;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = bright ? '#fff0a8' : '#fcca66';
      ctx.lineWidth = bright ? 5 : 3.5;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.restore();
    };

    const m1 = mirrors[0];
    const m2 = mirrors[1];
    const m3 = mirrors[2];

    drawBeam(srcX, srcY, m1.x, m1.y, true);
    const m1Aligned = Math.abs(m1.angle - 45) <= 22;
    if (m1Aligned) {
      drawBeam(m1.x, m1.y, m2.x, m2.y, true);
    } else {
      const rad = ((m1.angle * 2) * Math.PI) / 180;
      drawBeam(m1.x, m1.y, m1.x + Math.cos(rad) * 320, m1.y + Math.sin(rad) * 320, false);
    }

    const targetX = 965;
    const targetY = 475;
    const m2Aligned = Math.abs(m2.angle - 130) <= 25;
    if (m1Aligned && m2Aligned) {
      drawBeam(m2.x, m2.y, m3.x, m3.y, true);
      drawBeam(m3.x, m3.y, targetX, targetY - 22, true);
    } else if (m1Aligned) {
      const rad2 = ((m2.angle - 130) * 1.4 * Math.PI) / 180;
      drawBeam(m2.x, m2.y, m2.x + Math.cos(rad2) * 280, m2.y + Math.sin(rad2) * 280, false);
    }

    [320, 520, 760, 960].forEach((lx) => {
      ctx.strokeStyle = '#d2a444'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx, 108); ctx.lineTo(lx, 195); ctx.stroke();
      ctx.fillStyle = '#7b5900'; ctx.beginPath(); ctx.roundRect(lx - 11, 195, 22, 30, 6); ctx.fill();
      ctx.fillStyle = aligned ? '#fff3b0' : '#fcca66'; ctx.beginPath(); ctx.arc(lx, 210, 7, 0, Math.PI * 2); ctx.fill();
    });

    if (aligned) {
      const tGlow = ctx.createRadialGradient(targetX, targetY - 20, 8, targetX, targetY - 20, 120);
      tGlow.addColorStop(0, 'rgba(255, 240, 170, 0.95)');
      tGlow.addColorStop(0.5, 'rgba(252, 202, 102, 0.45)');
      tGlow.addColorStop(1, 'rgba(252, 202, 102, 0)');
      ctx.fillStyle = tGlow;
      ctx.beginPath(); ctx.arc(targetX, targetY - 20, 120, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#5c4119'; ctx.fillRect(targetX - 18, targetY + 12, 36, 48);
    ctx.fillStyle = '#d2a444'; ctx.fillRect(targetX - 24, targetY + 6, 48, 8);
    ctx.fillStyle = '#8b6513'; ctx.beginPath(); ctx.roundRect(targetX - 22, targetY - 48, 44, 54, 10); ctx.fill();
    ctx.fillStyle = aligned ? '#fff8d1' : '#2a3642';
    ctx.beginPath(); ctx.roundRect(targetX - 14, targetY - 38, 28, 34, 6); ctx.fill();

    mirrors.forEach((m) => {
      const isSelected = m.id === selectedId;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(0, m.r + 12, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
      if (isSelected) {
        ctx.strokeStyle = '#fcca66'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(0, 0, m.r + 11, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = '#7b5900'; ctx.beginPath(); ctx.arc(0, 0, m.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d2a444'; ctx.lineWidth = 4; ctx.stroke();
      ctx.rotate((m.angle * Math.PI) / 180);
      ctx.fillStyle = '#bfe3ea'; ctx.fillRect(-m.r + 6, -5, (m.r - 6) * 2, 10);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-m.r + 10, -2, (m.r - 10) * 2, 3);
      ctx.restore();

      ctx.fillStyle = 'rgba(10,20,30,0.75)';
      ctx.beginPath(); ctx.roundRect(m.x - 24, m.y + m.r + 16, 48, 20, 6); ctx.fill();
      ctx.fillStyle = '#fcca66'; ctx.font = 'bold 11px "Red Hat Mono", monospace';
      ctx.textAlign = 'center'; ctx.fillText(`${m.angle}°`, m.x, m.y + m.r + 30);
    });
  }, [mirrors, selectedId, aligned]);

  const selectedMirror = mirrors.find((m) => m.id === selectedId) || mirrors[0];

  return (
    <div className="min-h-screen bg-[#0c1a24] text-white flex flex-col">
      <header className="bg-[#0e2330] border-b border-accent/40 px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            {isAr ? 'البوابة' : 'Portal'}
          </button>
          <span className="font-display font-bold text-xl text-accent whitespace-nowrap">
            {isAr ? 'نور الضياء' : 'Noor Light'}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1.5">
          {(
            [
              { id: 'levels', ar: 'المراحل', en: 'Levels', icon: 'layers' },
              { id: 'daily', ar: 'تحدي اليوم', en: 'Daily', icon: 'today' },
              { id: 'meditation', ar: 'تأمل حر', en: 'Meditation', icon: 'spa' },
              { id: 'gallery', ar: 'المعرض', en: 'Gallery', icon: 'collections' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                playSound('click');
                setMode(t.id);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                mode === t.id ? 'bg-accent text-[#241a00]' : 'text-white/75 hover:bg-white/10'
              }`}
            >
              <Icon name={t.icon} size={15} />
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
          <span className="hidden sm:inline text-white/80">
            {isAr ? 'مرحلة' : 'LVL'} {level}/6 · {isAr ? 'حركات' : 'MOVES'} {moves}
          </span>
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
            className="px-2.5 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'EN' : 'عربي'}
          </button>
        </div>
      </header>

      {/* Mobile Mode Tab Bar */}
      <div className="md:hidden bg-[#0a1b26] border-b border-white/10 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {(
          [
            { id: 'levels', ar: 'المراحل', en: 'Levels', icon: 'layers' },
            { id: 'daily', ar: 'تحدي اليوم', en: 'Daily', icon: 'today' },
            { id: 'meditation', ar: 'تأمل حر', en: 'Meditation', icon: 'spa' },
            { id: 'gallery', ar: 'المعرض', en: 'Gallery', icon: 'collections' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => {
              playSound('click');
              setMode(t.id);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
              mode === t.id ? 'bg-accent text-[#241a00]' : 'text-white/80 bg-white/5'
            }`}
          >
            <Icon name={t.icon} size={14} />
            {isAr ? t.ar : t.en}
          </button>
        ))}
      </div>

      {mode === 'gallery' ? (
        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-8 space-y-6">
          <h2 className="font-display text-3xl font-bold text-accent animate-fade-up">
            {isAr ? 'معرض الفناء المضاء' : 'Illuminated Courtyard Gallery'}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GALLERY_ITEMS.map((item, idx) => (
              <div
                key={item.id}
                style={{ animationDelay: `${idx * 55}ms` }}
                className={`animate-fade-up rounded-2xl border p-5 space-y-3 ${
                  item.unlocked ? 'bg-[#122b3a] border-accent/50' : 'bg-white/5 border-white/10 opacity-60'
                }`}
              >
                <div className="aspect-square rounded-xl bg-gradient-to-br from-[#0e3945] to-[#1e5459] flex items-center justify-center border border-accent/30">
                  <Icon name={item.unlocked ? 'wb_incandescent' : 'lock'} size={44} className="text-accent" />
                </div>
                <div className="font-display font-bold text-lg">
                  {isAr ? item.titleAr : item.titleEn}
                </div>
                <div className="flex gap-1 text-accent">
                  {[1, 2, 3].map((s) => (
                    <Icon key={s} name="star" size={18} filled={s <= item.stars} className={s <= item.stars ? 'text-accent' : 'text-white/30'} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </main>
      ) : (
        <main className="flex-1 relative flex flex-col items-center justify-center p-3 sm:p-5 gap-3">
          <div className="relative w-full max-w-[1280px] flex flex-col lg:block gap-3">
            <div className="relative w-full aspect-[1280/680] rounded-2xl overflow-hidden border border-accent/40 shadow-2xl bg-[#071324]">
              <canvas
                ref={canvasRef}
                width={W}
                height={H}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
              />
            </div>

            {aligned && (
              <div className="w-full lg:w-auto lg:absolute lg:bottom-5 lg:start-5 bg-emerald-900/95 backdrop-blur-md border border-accent/60 rounded-xl px-4 py-3 flex items-center justify-between lg:justify-start gap-3 shadow-xl animate-modal-pop">
                <div className="flex items-center gap-3">
                  <Icon name="auto_awesome" size={24} className="text-accent shrink-0" />
                  <div>
                    <div className="font-bold text-sm text-white">
                      {isAr ? 'أضاء الفانوس بنجاح!' : 'Lantern Illuminated!'}
                    </div>
                    <div className="text-xs text-emerald-200 font-mono">+100 XP</div>
                  </div>
                </div>
                <button
                  onClick={() => loadLevel(level < 6 ? level + 1 : 1)}
                  className="ms-2 px-3.5 py-2 rounded-lg bg-accent text-[#241a00] font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  {isAr ? 'المرحلة التالية' : 'Next Stage'}
                </button>
              </div>
            )}

            <aside className="w-full lg:w-56 lg:absolute lg:top-4 lg:end-4 bg-[#0e202c]/95 backdrop-blur-md border border-accent/45 rounded-xl p-3.5 space-y-3 shadow-xl animate-fade-up">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-white/70">{isAr ? 'الهدف الضوئي' : 'Goal'}</span>
                <span className={aligned ? 'text-emerald-400 font-mono font-bold tabular-nums' : 'text-accent font-mono font-bold tabular-nums'}>
                  {aligned ? '4 / 4' : '3 / 4'}
                </span>
              </div>

              <div className="text-xs lg:text-[11px] leading-relaxed text-white/80">
                {aligned
                  ? isAr ? 'اكتمل المسار الذهبي وأضاء الفانوس!' : 'Light beam connected! Lantern illuminated!'
                  : isAr ? 'اسحب المرآة أو استخدم أزرار التدوير لضبط الشعاع.' : 'Drag any brass mirror or use rotate controls to connect the beam.'}
              </div>

              <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/10">
                <button
                  onClick={() => rotateSelected(-5)}
                  className="flex-1 min-h-[42px] lg:min-h-[32px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer active:scale-95"
                >
                  -5°
                </button>
                <span className="font-mono text-xs text-accent w-12 text-center tabular-nums">
                  {selectedMirror.angle}°
                </span>
                <button
                  onClick={() => rotateSelected(5)}
                  className="flex-1 min-h-[42px] lg:min-h-[32px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer active:scale-95"
                >
                  +5°
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button onClick={handleReset} title={isAr ? 'إعادة' : 'Reset'} className="min-h-[42px] lg:min-h-[34px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-95">
                  <Icon name="restart_alt" size={16} />
                </button>
                <button onClick={handleUndo} title={isAr ? 'تراجع' : 'Undo'} className="min-h-[42px] lg:min-h-[34px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-95">
                  <Icon name="undo" size={16} />
                </button>
                <button
                  onClick={handleHint}
                  title={isAr ? 'تلميح' : 'Hint'}
                  className={`min-h-[42px] lg:min-h-[34px] py-1.5 rounded-lg flex items-center justify-center cursor-pointer active:scale-95 ${
                    hintActive ? 'bg-accent text-[#241a00]' : 'bg-accent/25 hover:bg-accent/40 text-accent'
                  }`}
                >
                  <Icon name="lightbulb" size={16} />
                </button>
              </div>
            </aside>
          </div>
        </main>
      )}

      <footer className="bg-[#0e2330] border-t border-white/10 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span className="text-white/60">{isAr ? 'المرآة' : 'Mirror'} #{selectedId}:</span>
          <span className="text-accent font-bold">{selectedMirror.angle}°</span>
        </div>

        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button
              key={n}
              onClick={() => loadLevel(n)}
              className={`w-7 h-7 rounded-full text-xs font-mono font-bold transition-colors cursor-pointer ${
                n === level ? 'bg-accent text-[#241a00]' : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
            >
              {n}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleSound}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center gap-1 cursor-pointer"
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
          </button>
          <button
            onClick={() => loadLevel(level < 6 ? level + 1 : 1)}
            className="px-4 py-1.5 rounded-lg bg-accent text-[#241a00] font-bold cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'التالي' : 'Next Level'}
          </button>
        </div>
      </footer>
    </div>
  );
};
