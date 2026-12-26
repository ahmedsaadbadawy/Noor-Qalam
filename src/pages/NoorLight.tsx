import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import {
  NOOR_LIGHT_LEVELS,
  NOOR_THEMES,
  CourtyardTheme,
  NoorLightLevel,
  Vec2,
  Blocker,
  getDailyPuzzle,
} from '../data/noorLightData';

type ModeTab = 'levels' | 'daily' | 'meditation' | 'gallery';

interface MirrorState {
  id: number;
  x: number;
  y: number;
  angle: number;
  solutionAngle: number;
  r: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

const W = 1280;
const H = 680;
const MAX_BOUNCES = 8;
const MAX_DIST = 1800;
const STORAGE_KEY = 'noor_light_progress_v2';

interface LightProgress {
  stars: Record<number, number>;
  dailyDoneDate: string | null;
  dailyStreak: number;
}

function loadLightProgress(): LightProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return { stars: {}, dailyDoneDate: null, dailyStreak: 0 };
}

function saveLightProgress(p: LightProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

function rayCircleDist(ox: number, oy: number, dx: number, dy: number, cx: number, cy: number, r: number): number | null {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;
  const sqrt = Math.sqrt(disc);
  const t1 = (-b - sqrt) / 2;
  if (t1 > 2) return t1;
  return null;
}

function raySegmentDist(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number | null {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const denom = dx * vy - dy * vx;
  if (Math.abs(denom) < 1e-6) return null;
  const wx = x1 - ox;
  const wy = y1 - oy;
  const t = (wx * vy - wy * vx) / denom;
  const u = (wx * dy - wy * dx) / denom;
  if (t > 4 && u >= 0 && u <= 1) return t;
  return null;
}

function rayRectDist(ox: number, oy: number, dx: number, dy: number, b: Blocker): number | null {
  const edges: [number, number, number, number][] = [
    [b.x, b.y, b.x + b.w, b.y],
    [b.x + b.w, b.y, b.x + b.w, b.y + b.h],
    [b.x + b.w, b.y + b.h, b.x, b.y + b.h],
    [b.x, b.y + b.h, b.x, b.y],
  ];
  let best: number | null = null;
  for (const [x1, y1, x2, y2] of edges) {
    const t = raySegmentDist(ox, oy, dx, dy, x1, y1, x2, y2);
    if (t !== null && (best === null || t < best)) best = t;
  }
  return best;
}

function traceBeam(
  source: { x: number; y: number; angleDeg: number },
  mirrors: MirrorState[],
  target: { x: number; y: number; r: number },
  blockers: Blocker[]
): { segments: { x1: number; y1: number; x2: number; y2: number }[]; hitTarget: boolean; hitMirrors: number[] } {
  const segments: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const hitMirrors: number[] = [];
  let ox = source.x;
  let oy = source.y;
  const rad0 = (source.angleDeg * Math.PI) / 180;
  let dx = Math.cos(rad0);
  let dy = Math.sin(rad0);
  let lastMirrorId = -1;
  let hitTarget = false;

  for (let bounce = 0; bounce < MAX_BOUNCES; bounce++) {
    let bestT = MAX_DIST;
    let hitType: 'none' | 'mirror' | 'target' | 'blocker' = 'none';
    let hitMirror: MirrorState | null = null;

    // Target lantern
    const tTarget = rayCircleDist(ox, oy, dx, dy, target.x, target.y, target.r + 4);
    if (tTarget !== null && tTarget < bestT) {
      bestT = tTarget;
      hitType = 'target';
    }

    // Blocker pillars
    for (const b of blockers) {
      const tb = rayRectDist(ox, oy, dx, dy, b);
      if (tb !== null && tb < bestT) {
        bestT = tb;
        hitType = 'blocker';
      }
    }

    // Mirror segments
    for (const m of mirrors) {
      if (m.id === lastMirrorId) continue;
      const rad = (m.angle * Math.PI) / 180;
      const tx = Math.cos(rad) * (m.r + 8);
      const ty = Math.sin(rad) * (m.r + 8);
      const tm = raySegmentDist(ox, oy, dx, dy, m.x - tx, m.y - ty, m.x + tx, m.y + ty);
      if (tm !== null && tm < bestT) {
        bestT = tm;
        hitType = 'mirror';
        hitMirror = m;
      }
    }

    const ex = ox + dx * bestT;
    const ey = oy + dy * bestT;
    segments.push({ x1: ox, y1: oy, x2: ex, y2: ey });

    if (hitType === 'target') {
      hitTarget = true;
      break;
    }
    if (hitType === 'mirror' && hitMirror) {
      hitMirrors.push(hitMirror.id);
      const rad = (hitMirror.angle * Math.PI) / 180;
      // Normal perpendicular to mirror surface
      const nx = -Math.sin(rad);
      const ny = Math.cos(rad);
      const dot = dx * nx + dy * ny;
      dx = dx - 2 * dot * nx;
      dy = dy - 2 * dot * ny;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
      ox = ex + dx * 2;
      oy = ey + dy * 2;
      lastMirrorId = hitMirror.id;
    } else {
      break;
    }
  }

  return { segments, hitTarget, hitMirrors };
}

export const NoorLight: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<ModeTab>('levels');
  const [levelIdx, setLevelIdx] = useState(0);
  const [dailyData] = useState(() => getDailyPuzzle());
  const [sandboxTheme, setSandboxTheme] = useState<CourtyardTheme>('emerald');
  const [firefliesOn, setFirefliesOn] = useState(true);
  const [progress, setProgress] = useState<LightProgress>(() => loadLightProgress());
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragMoveMode, setDragMoveMode] = useState(false);

  const activeLevel: NoorLightLevel =
    mode === 'daily'
      ? dailyData.level
      : mode === 'meditation'
      ? {
          id: 0,
          titleAr: 'فناء التأمل الحر',
          titleEn: 'Meditation Sandbox',
          theme: sandboxTheme,
          source: { x: 200, y: 200, angleDeg: 10 },
          target: { x: 1060, y: 460, r: 34 },
          blockers: [],
          mirrors: [],
          parMoves: 99,
          factAr: 'أضف مرايا جديدة وحرّكها بحرية لصناعة أنماط ضوئية متناسقة في الفناء الهادئ.',
          factEn: 'Add, drag, and rotate brass mirrors freely to sculpt serene golden reflections.',
          xpReward: 0,
        }
      : NOOR_LIGHT_LEVELS[levelIdx];

  const makeMirrorsFromLevel = useCallback((lvl: NoorLightLevel): MirrorState[] => {
    if (lvl.id === 0) {
      return [
        { id: 1, x: 520, y: 260, angle: 120, solutionAngle: 120, r: 34 },
        { id: 2, x: 520, y: 460, angle: 45, solutionAngle: 45, r: 34 },
        { id: 3, x: 860, y: 460, angle: 145, solutionAngle: 145, r: 34 },
      ];
    }
    return lvl.mirrors.map((m) => ({
      id: m.id,
      x: m.x,
      y: m.y,
      angle: m.startAngle,
      solutionAngle: m.solutionAngle,
      r: m.r,
    }));
  }, []);

  const [mirrors, setMirrors] = useState<MirrorState[]>(() => makeMirrorsFromLevel(NOOR_LIGHT_LEVELS[0]));
  const [history, setHistory] = useState<MirrorState[][]>([]);
  const [selectedId, setSelectedId] = useState<number>(1);
  const [moves, setMoves] = useState(0);
  const [hintMirrorId, setHintMirrorId] = useState<number | null>(null);
  const [aligned, setAligned] = useState(false);

  const traceRef = useRef(traceBeam(activeLevel.source, mirrors, activeLevel.target, activeLevel.blockers));
  const sparksRef = useRef<Spark[]>([]);
  const dustRef = useRef<DustMote[]>(
    Array.from({ length: 34 }, (_, i) => ({
      x: (i * 97) % W,
      y: 60 + ((i * 53) % (H - 120)),
      r: 1.2 + (i % 3) * 0.9,
      vx: ((i % 2) * 2 - 1) * (0.15 + (i % 4) * 0.06),
      vy: -0.08 - (i % 3) * 0.05,
      phase: i * 0.8,
    }))
  );
  const simRef = useRef({
    mirrors,
    selectedId,
    level: activeLevel,
    mode,
    aligned: false,
    firefliesOn,
    hintMirrorId: null as number | null,
    frame: 0,
  });

  useEffect(() => {
    simRef.current.mirrors = mirrors;
    simRef.current.selectedId = selectedId;
    simRef.current.level = activeLevel;
    simRef.current.mode = mode;
    simRef.current.firefliesOn = firefliesOn;
    simRef.current.hintMirrorId = hintMirrorId;
  }, [mirrors, selectedId, activeLevel, mode, firefliesOn, hintMirrorId]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const spawnBurst = useCallback((cx: number, cy: number, color: string, count = 26) => {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const spd = 1.6 + Math.random() * 4.2;
      sparksRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 36 + Math.random() * 24,
        color: i % 2 === 0 ? color : '#ffffff',
      });
    }
  }, []);

  const prevAlignedRef = useRef(false);
  useEffect(() => {
    const res = traceBeam(activeLevel.source, mirrors, activeLevel.target, activeLevel.blockers);
    traceRef.current = res;
    simRef.current.aligned = res.hitTarget;
    setAligned(res.hitTarget);

    if (res.hitTarget && !prevAlignedRef.current && mode !== 'gallery') {
      playSound('success');
      spawnBurst(activeLevel.target.x, activeLevel.target.y, NOOR_THEMES[activeLevel.theme].accent, 34);
      if (mode === 'levels') {
        const earnedStars = moves <= activeLevel.parMoves ? 3 : moves <= activeLevel.parMoves + 6 ? 2 : 1;
        setProgress((prev) => {
          const next: LightProgress = {
            ...prev,
            stars: { ...prev.stars, [activeLevel.id]: Math.max(prev.stars[activeLevel.id] || 0, earnedStars) },
          };
          saveLightProgress(next);
          return next;
        });
        addXp(activeLevel.xpReward);
        triggerFact();
      } else if (mode === 'daily' && progress.dailyDoneDate !== dailyData.dateKey) {
        setProgress((prev) => {
          const next: LightProgress = {
            ...prev,
            dailyDoneDate: dailyData.dateKey,
            dailyStreak: prev.dailyStreak + 1,
          };
          saveLightProgress(next);
          return next;
        });
        addXp(activeLevel.xpReward);
        triggerFact();
      }
    }
    prevAlignedRef.current = res.hitTarget;
  }, [mirrors, activeLevel, mode, moves, addXp, spawnBurst, dailyData.dateKey, progress.dailyDoneDate, triggerFact]);

  const loadLevel = useCallback(
    (idx: number) => {
      const clamped = ((idx % NOOR_LIGHT_LEVELS.length) + NOOR_LIGHT_LEVELS.length) % NOOR_LIGHT_LEVELS.length;
      const lvl = NOOR_LIGHT_LEVELS[clamped];
      setMode('levels');
      setLevelIdx(clamped);
      const nextMirrors = makeMirrorsFromLevel(lvl);
      setMirrors(nextMirrors);
      setSelectedId(nextMirrors[0]?.id ?? 1);
      setMoves(0);
      setHistory([]);
      setHintMirrorId(null);
      prevAlignedRef.current = false;
      setAligned(false);
      playSound('click');
    },
    [makeMirrorsFromLevel]
  );

  const switchMode = useCallback(
    (nextMode: ModeTab) => {
      playSound('click');
      setMenuOpen(false);
      setMode(nextMode);
      prevAlignedRef.current = false;
      setHintMirrorId(null);
      setHistory([]);
      setMoves(0);
      if (nextMode === 'daily') {
        const nextMirrors = makeMirrorsFromLevel(dailyData.level);
        setMirrors(nextMirrors);
        setSelectedId(nextMirrors[0]?.id ?? 1);
      } else if (nextMode === 'meditation') {
        setMirrors([
          { id: 1, x: 520, y: 260, angle: 120, solutionAngle: 120, r: 34 },
          { id: 2, x: 520, y: 460, angle: 45, solutionAngle: 45, r: 34 },
          { id: 3, x: 860, y: 460, angle: 145, solutionAngle: 145, r: 34 },
        ]);
        setSelectedId(1);
        setDragMoveMode(true);
      } else if (nextMode === 'levels') {
        const nextMirrors = makeMirrorsFromLevel(NOOR_LIGHT_LEVELS[levelIdx]);
        setMirrors(nextMirrors);
        setSelectedId(nextMirrors[0]?.id ?? 1);
        setDragMoveMode(false);
      }
    },
    [dailyData.level, levelIdx, makeMirrorsFromLevel]
  );

  const rotateSelected = (delta: number) => {
    setHistory((h) => [...h.slice(-20), mirrors.map((m) => ({ ...m }))]);
    setMirrors((prev) =>
      prev.map((m) =>
        m.id === selectedId
          ? { ...m, angle: Math.round(((m.angle + delta) % 180 + 180) % 180) }
          : m
      )
    );
    setMoves((mv) => mv + 1);
    playSound('chime');
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    setMirrors(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setMoves((mv) => Math.max(0, mv - 1));
    playSound('click');
  };

  const handleHint = () => {
    if (mode === 'meditation') return;
    const unaligned = mirrors.find((m) => {
      const diff = Math.abs(m.angle - m.solutionAngle);
      return Math.min(diff, 180 - diff) > 2;
    });
    if (!unaligned) return;
    setHistory((h) => [...h.slice(-20), mirrors.map((m) => ({ ...m }))]);
    setMirrors((prev) =>
      prev.map((m) => (m.id === unaligned.id ? { ...m, angle: m.solutionAngle } : m))
    );
    setSelectedId(unaligned.id);
    setHintMirrorId(unaligned.id);
    setMoves((mv) => mv + 1);
    spawnBurst(unaligned.x, unaligned.y, '#fcca66', 14);
    playSound('chime');
  };

  const handleReset = () => {
    const nextMirrors = makeMirrorsFromLevel(activeLevel);
    setMirrors(nextMirrors);
    setSelectedId(nextMirrors[0]?.id ?? 1);
    setMoves(0);
    setHistory([]);
    setHintMirrorId(null);
    prevAlignedRef.current = false;
    playSound('click');
  };

  const addSandboxMirror = () => {
    if (mirrors.length >= 6) return;
    const nextId = Math.max(0, ...mirrors.map((m) => m.id)) + 1;
    const nx = 360 + ((nextId * 110) % 580);
    const ny = 180 + ((nextId * 90) % 340);
    setMirrors((prev) => [...prev, { id: nextId, x: nx, y: ny, angle: 45, solutionAngle: 45, r: 34 }]);
    setSelectedId(nextId);
    spawnBurst(nx, ny, '#fcca66', 12);
    playSound('chime');
  };

  const removeSandboxMirror = () => {
    if (mirrors.length <= 1) return;
    const remaining = mirrors.filter((m) => m.id !== selectedId);
    setMirrors(remaining);
    setSelectedId(remaining[0].id);
    playSound('click');
  };

  const dragRef = useRef<{ id: number; mode: 'rotate' | 'move'; startY: number; startAngle: number; dx: number; dy: number } | null>(null);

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
    const hit = mirrors.find((m) => Math.hypot(pt.x - m.x, pt.y - m.y) <= m.r + 24);
    if (hit) {
      setSelectedId(hit.id);
      setHistory((h) => [...h.slice(-20), mirrors.map((m) => ({ ...m }))]);
      dragRef.current = {
        id: hit.id,
        mode: mode === 'meditation' && dragMoveMode ? 'move' : 'rotate',
        startY: pt.y,
        startAngle: hit.angle,
        dx: hit.x - pt.x,
        dy: hit.y - pt.y,
      };
      (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const pt = getCanvasPoint(e);
    const d = dragRef.current;
    if (d.mode === 'move') {
      const nx = Math.max(120, Math.min(W - 120, pt.x + d.dx));
      const ny = Math.max(95, Math.min(H - 95, pt.y + d.dy));
      setMirrors((prev) => prev.map((m) => (m.id === d.id ? { ...m, x: nx, y: ny } : m)));
    } else {
      const dy = pt.y - d.startY;
      const nextAngle = Math.round(((d.startAngle + dy * 0.55) % 180 + 180) % 180);
      setMirrors((prev) => prev.map((m) => (m.id === d.id ? { ...m, angle: nextAngle } : m)));
    }
  };

  const onPointerUp = () => {
    if (dragRef.current) {
      setMoves((mv) => mv + 1);
      playSound('chime');
      dragRef.current = null;
    }
  };

  // Continuous animation loop — keyed on `mode` so canvas ALWAYS repaints immediately when returning from Gallery!
  useEffect(() => {
    if (mode === 'gallery') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const render = () => {
      const s = simRef.current;
      const theme = NOOR_THEMES[s.level.theme];
      const trace = traceRef.current;
      s.frame++;

      // Sky gradient
      const bg = ctx.createLinearGradient(0, 0, 0, 360);
      bg.addColorStop(0, theme.skyTop);
      bg.addColorStop(0.55, theme.skyMid);
      bg.addColorStop(1, theme.skyLow);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Twinkling stars
      for (let i = 0; i < 42; i++) {
        const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(s.frame * 0.025 + i * 1.1));
        ctx.fillStyle = `rgba(255,244,210,${0.7 * twinkle})`;
        ctx.beginPath();
        ctx.arc((i * 113) % W, 18 + ((i * 37) % 128), i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Courtyard Back Wall & Arches
      ctx.fillStyle = theme.wall;
      ctx.fillRect(140, 74, W - 280, 296);

      ctx.fillStyle = theme.accent;
      for (let x = 160; x < W - 160; x += 42) {
        ctx.beginPath();
        ctx.moveTo(x, 82);
        ctx.lineTo(x + 8, 90);
        ctx.lineTo(x, 98);
        ctx.lineTo(x - 8, 90);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = theme.tile;
      ctx.fillRect(140, 290, W - 280, 80);

      const archStart = 175;
      const archW = (W - 350) / 5;
      for (let i = 0; i < 5; i++) {
        const ax = archStart + i * archW + 12;
        const aw = archW - 24;
        ctx.fillStyle = theme.skyTop;
        ctx.beginPath();
        ctx.moveTo(ax, 368);
        ctx.lineTo(ax, 206);
        ctx.quadraticCurveTo(ax + aw / 2, 128, ax + aw, 206);
        ctx.lineTo(ax + aw, 368);
        ctx.closePath();
        ctx.fill();
      }

      for (let i = 1; i < 5; i++) {
        const cx = archStart + i * archW;
        ctx.fillStyle = '#d6cfc2';
        ctx.fillRect(cx - 7, 194, 14, 174);
        ctx.fillStyle = theme.accent;
        ctx.fillRect(cx - 11, 190, 22, 8);
        ctx.fillRect(cx - 10, 362, 20, 8);
      }

      // Courtyard Perspective Floor
      const floorGrad = ctx.createLinearGradient(0, 368, 0, H);
      floorGrad.addColorStop(0, '#323842');
      floorGrad.addColorStop(1, '#182028');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, 368, W, H - 368);

      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1.5;
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath();
        ctx.moveTo(W / 2 + i * 95, 368);
        ctx.lineTo(W / 2 + i * 240, H);
        ctx.stroke();
      }
      for (let y = 408; y < H; y += 54) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Reflecting Pool with gentle animated ripples
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.moveTo(470, 412);
      ctx.lineTo(810, 412);
      ctx.lineTo(930, 610);
      ctx.lineTo(350, 610);
      ctx.closePath();
      ctx.fill();

      const poolGrad = ctx.createLinearGradient(0, 420, 0, 600);
      poolGrad.addColorStop(0, theme.poolTop);
      poolGrad.addColorStop(1, s.aligned ? '#2c7e74' : theme.poolBot);
      ctx.fillStyle = poolGrad;
      ctx.beginPath();
      ctx.moveTo(478, 420);
      ctx.lineTo(802, 420);
      ctx.lineTo(914, 600);
      ctx.lineTo(366, 600);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = s.aligned ? 'rgba(252,202,102,0.35)' : 'rgba(180,235,235,0.18)';
      ctx.lineWidth = 1.5;
      for (let y = 448; y < 590; y += 28) {
        const wave = Math.sin(s.frame * 0.04 + y * 0.1) * 14;
        ctx.beginPath();
        ctx.moveTo(445 - (y - 440) * 0.32 + wave, y);
        ctx.lineTo(835 + (y - 440) * 0.32 + wave, y);
        ctx.stroke();
      }

      // Stone blocker pillars
      s.level.blockers.forEach((b) => {
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(b.x + 6, b.y + 8, b.w, b.h);
        ctx.fillStyle = '#38414e';
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 8);
        ctx.fill();
        ctx.stroke();
        // geometric carving lines
        ctx.strokeStyle = 'rgba(210,164,68,0.38)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16);
      });

      // Beam segments with animated traveling light pulses
      trace.segments.forEach((seg, idx) => {
        const segLen = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
        ctx.save();
        ctx.lineCap = 'round';
        // outer glow
        ctx.strokeStyle = theme.beamGlow;
        ctx.lineWidth = s.aligned ? 26 : 18;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
        // core beam
        ctx.strokeStyle = s.aligned ? '#fff8c4' : theme.beam;
        ctx.lineWidth = s.aligned ? 6 : 4;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
        // traveling sparkle dot
        const t = ((s.frame * 0.018 + idx * 0.35) % 1);
        const px = seg.x1 + (seg.x2 - seg.x1) * t;
        const py = seg.y1 + (seg.y2 - seg.y1) * t;
        if (segLen > 30) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px, py, s.aligned ? 5 : 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // Emitter Light Source
      const src = s.level.source;
      const pulse = 1 + Math.sin(s.frame * 0.07) * 0.1;
      const eGlow = ctx.createRadialGradient(src.x, src.y, 6, src.x, src.y, 58 * pulse);
      eGlow.addColorStop(0, '#fff7cc');
      eGlow.addColorStop(0.5, 'rgba(252,202,102,0.6)');
      eGlow.addColorStop(1, 'rgba(252,202,102,0)');
      ctx.fillStyle = eGlow;
      ctx.beginPath();
      ctx.arc(src.x, src.y, 58 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7b5900';
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(src.x, src.y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff9d6';
      ctx.beginPath();
      ctx.arc(src.x, src.y, 9, 0, Math.PI * 2);
      ctx.fill();

      // Target Lantern
      const tgt = s.level.target;
      if (s.aligned) {
        const tGlow = ctx.createRadialGradient(tgt.x, tgt.y, 10, tgt.x, tgt.y, 128 * pulse);
        tGlow.addColorStop(0, 'rgba(255, 244, 175, 0.95)');
        tGlow.addColorStop(0.45, 'rgba(252, 202, 102, 0.48)');
        tGlow.addColorStop(1, 'rgba(252, 202, 102, 0)');
        ctx.fillStyle = tGlow;
        ctx.beginPath();
        ctx.arc(tgt.x, tgt.y, 128 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5c4119';
      ctx.fillRect(tgt.x - 16, tgt.y + 22, 32, 34);
      ctx.fillStyle = '#8b6513';
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(tgt.x - 24, tgt.y - 26, 48, 52, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = s.aligned ? '#fff8d1' : '#2a3642';
      ctx.beginPath();
      ctx.roundRect(tgt.x - 14, tgt.y - 16, 28, 32, 6);
      ctx.fill();

      // Mirrors
      s.mirrors.forEach((m) => {
        const isSelected = m.id === s.selectedId;
        const isHit = trace.hitMirrors.includes(m.id);
        const isHinted = s.hintMirrorId === m.id;
        ctx.save();
        ctx.translate(m.x, m.y);
        // shadow
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath();
        ctx.ellipse(0, m.r + 10, 24, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected || isHinted) {
          ctx.strokeStyle = isHinted ? '#6ee7b7' : theme.accent;
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, m.r + 11, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // brass mount
        ctx.fillStyle = isHit ? '#9c7212' : '#6c4d09';
        ctx.beginPath();
        ctx.arc(0, 0, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isHit ? '#fff0a8' : theme.accent;
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // reflective glass blade
        ctx.rotate((m.angle * Math.PI) / 180);
        ctx.fillStyle = isHit ? '#e0f7fa' : '#9cc8d4';
        ctx.fillRect(-m.r + 5, -5, (m.r - 5) * 2, 10);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-m.r + 8, -2, (m.r - 8) * 2, 3.5);
        ctx.restore();

        // angle badge
        ctx.fillStyle = 'rgba(8,18,28,0.82)';
        ctx.beginPath();
        ctx.roundRect(m.x - 24, m.y + m.r + 14, 48, 20, 6);
        ctx.fill();
        ctx.fillStyle = isHit ? '#fff0a8' : theme.accent;
        ctx.font = 'bold 11px "Red Hat Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${m.angle}°`, m.x, m.y + m.r + 28);
      });

      // Floating fireflies / dust motes
      if (s.firefliesOn) {
        dustRef.current.forEach((d) => {
          d.x += d.vx;
          d.y += d.vy;
          if (d.x < 0) d.x = W;
          if (d.x > W) d.x = 0;
          if (d.y < 30) d.y = H - 30;
          const alpha = 0.25 + 0.55 * Math.abs(Math.sin(s.frame * 0.03 + d.phase));
          ctx.fillStyle = `rgba(255, 232, 150, ${alpha})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Celebratory sparks
      sparksRef.current.forEach((sp) => {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.08;
        sp.life--;
        ctx.globalAlpha = Math.max(0, sp.life / 48);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      sparksRef.current = sparksRef.current.filter((sp) => sp.life > 0);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  const selectedMirror = mirrors.find((m) => m.id === selectedId) || mirrors[0];
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const modes: { id: ModeTab; ar: string; en: string; icon: string }[] = [
    { id: 'levels', ar: 'المراحل (12)', en: 'Levels (12)', icon: 'layers' },
    { id: 'daily', ar: 'تحدي اليوم', en: 'Daily', icon: 'today' },
    { id: 'meditation', ar: 'تأمل حر', en: 'Sandbox', icon: 'spa' },
    { id: 'gallery', ar: 'المعرض', en: 'Gallery', icon: 'collections' },
  ];

  return (
    <div className="min-h-screen bg-[#0c1a24] text-white flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0e2330] border-b border-accent/40 px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
            aria-label={isAr ? 'العودة إلى البوابة' : 'Back to portal'}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
          </button>
          <span className="font-display font-bold text-lg sm:text-xl text-accent whitespace-nowrap truncate">
            {isAr ? 'نور الضياء' : 'Noor Light'}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1.5">
          {modes.map((t) => (
            <button
              key={t.id}
              onClick={() => switchMode(t.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                mode === t.id ? 'bg-accent text-[#241a00]' : 'text-white/75 hover:bg-white/10'
              }`}
            >
              <Icon name={t.icon} size={15} />
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-xs tabular-nums shrink-0">
          <span className="hidden sm:inline text-white/80">
            {mode === 'daily'
              ? isAr
                ? 'اليومي'
                : 'DAILY'
              : mode === 'meditation'
              ? isAr
                ? 'حر'
                : 'FREE'
              : `${levelIdx + 1}/${NOOR_LIGHT_LEVELS.length}`}{' '}
            · {totalStars}/36★
          </span>
          <button
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute' : 'Unmute'}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
          </button>
          <button
            onClick={() => {
              playSound('click');
              toggleLang();
            }}
            className="px-2.5 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            {isAr ? 'EN' : 'عربي'}
          </button>
          <button
            onClick={() => {
              playSound('click');
              setMenuOpen(true);
            }}
            aria-label={isAr ? 'فتح القائمة الجانبية' : 'Open menu'}
            className="md:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer"
          >
            <Icon name="menu" size={19} />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Sidebar */}
      <div
        className={`md:hidden fixed inset-0 z-50 transition-opacity duration-200 ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMenuOpen(false)} />
        <aside
          role="dialog"
          aria-modal="true"
          className={`absolute top-0 bottom-0 start-0 w-[80%] max-w-xs bg-[#0b1c27] border-e border-accent/40 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            menuOpen ? 'translate-x-0' : isAr ? 'translate-x-full' : '-translate-x-full'
          }`}
        >
          <div className="h-16 px-4 flex items-center justify-between border-b border-accent/30">
            <span className="font-display font-bold text-lg text-accent">{isAr ? 'نور الضياء' : 'Noor Light'}</span>
            <button
              onClick={() => setMenuOpen(false)}
              className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="px-4 py-3 bg-black/20 border-b border-white/10 flex items-center justify-between text-xs font-mono">
            <span className="text-white/75">{isAr ? 'النجوم المجموعة' : 'Stars'}</span>
            <span className="text-accent font-bold">{totalStars} / 36 ★</span>
          </div>
          <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
            {modes.map((t) => (
              <button
                key={t.id}
                onClick={() => switchMode(t.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold cursor-pointer ${
                  mode === t.id ? 'bg-accent text-[#241a00]' : 'text-white/85 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon name={t.icon} size={18} />
                  {isAr ? t.ar : t.en}
                </span>
                <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={16} />
              </button>
            ))}
          </nav>
          <div className="p-3.5 border-t border-white/10">
            <button
              onClick={() => {
                setMenuOpen(false);
                navigate('/');
              }}
              className="w-full py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
              {isAr ? 'البوابة الرئيسية' : 'Main Portal'}
            </button>
          </div>
        </aside>
      </div>

      {/* Mode Content */}
      {mode === 'gallery' ? (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3 animate-fade-up">
            <div>
              <h2 className="font-display text-3xl font-bold text-accent">
                {isAr ? 'معرض القاعات الضوئية الـ 12' : '12-Chamber Light Gallery'}
              </h2>
              <p className="text-sm text-white/75 mt-1">
                {isAr
                  ? 'كل قاعة تحمل توزيعاً مختلفاً للمرايا والمصادر والعوائق الحجرية وحقيقة علمية من علم المناظر.'
                  : 'Every chamber features unique mirror counts, beam origins, blockers, and an optics fact.'}
              </p>
            </div>
            <div className="font-mono text-sm font-bold text-accent tabular-nums">{totalStars} / 36 ★</div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {NOOR_LIGHT_LEVELS.map((lvl, idx) => {
              const th = NOOR_THEMES[lvl.theme];
              const stars = progress.stars[lvl.id] || 0;
              return (
                <div
                  key={lvl.id}
                  style={{ animationDelay: `${Math.min(idx * 35, 280)}ms` }}
                  className="animate-fade-up rounded-2xl border border-accent/40 bg-[#122b3a] p-4 space-y-3 flex flex-col justify-between hover:border-accent transition-all"
                >
                  <div className="space-y-2.5">
                    <div
                      className="h-28 rounded-xl border border-white/15 relative overflow-hidden flex items-center justify-center"
                      style={{ background: `linear-gradient(135deg, ${th.skyTop}, ${th.skyMid}, ${th.skyLow})` }}
                    >
                      <Icon name="wb_incandescent" size={34} className={stars > 0 ? 'text-accent' : 'text-white/55'} />
                      <span className="absolute top-2 start-2 font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-black/45 text-accent">
                        #{lvl.id} · {lvl.mirrors.length} {isAr ? 'مرايا' : 'mirrors'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-lg text-white">
                        {isAr ? lvl.titleAr : lvl.titleEn}
                      </h3>
                      <div className="flex gap-0.5">
                        {[1, 2, 3].map((st) => (
                          <Icon
                            key={st}
                            name="star"
                            size={15}
                            filled={st <= stars}
                            className={st <= stars ? 'text-accent' : 'text-white/25'}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-white/75 leading-relaxed">
                      {isAr ? lvl.factAr : lvl.factEn}
                    </p>
                  </div>
                  <button
                    onClick={() => loadLevel(idx)}
                    className="w-full py-2 rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs cursor-pointer"
                  >
                    {isAr ? 'افتح القاعة' : 'Play Chamber'}
                  </button>
                </div>
              );
            })}
          </div>
        </main>
      ) : (
        <main className="flex-1 relative flex flex-col items-center justify-center p-3 sm:p-5 gap-3">
          {/* Active Mode & Fact Strip */}
          <div className="w-full max-w-[1280px] rounded-xl bg-[#102634] border border-accent/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Icon name={mode === 'daily' ? 'today' : mode === 'meditation' ? 'spa' : 'lightbulb'} size={16} className="text-accent shrink-0" />
              <span className="font-bold text-accent">
                {isAr ? activeLevel.titleAr : activeLevel.titleEn}
                {mode === 'daily' ? ` (${dailyData.dateKey})` : ''}
              </span>
              <span className="text-white/40 hidden sm:inline">•</span>
              <span className="text-white/80 hidden sm:inline">
                {isAr ? `${mirrors.length} مرايا` : `${mirrors.length} Mirrors`}
                {activeLevel.blockers.length > 0
                  ? isAr
                    ? ` · ${activeLevel.blockers.length} عوائق`
                    : ` · ${activeLevel.blockers.length} Blockers`
                  : ''}
              </span>
            </div>
            <div className="text-white/75 font-mono tabular-nums">
              {mode === 'daily' && (
                <span className="text-emerald-300 font-bold me-3">
                  {isAr ? `السلسلة: ${progress.dailyStreak}` : `Streak: ${progress.dailyStreak}`}
                </span>
              )}
              {isAr ? 'الحركات' : 'Moves'}: {moves}
              {mode !== 'meditation' ? ` / ${activeLevel.parMoves}` : ''}
            </div>
          </div>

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

            {aligned && mode !== 'meditation' && (
              <div className="w-full lg:w-auto lg:absolute lg:bottom-5 lg:start-5 bg-emerald-900/95 backdrop-blur-md border border-accent/60 rounded-xl px-4 py-3 flex items-center justify-between lg:justify-start gap-3 shadow-xl animate-modal-pop">
                <div className="flex items-center gap-3">
                  <Icon name="auto_awesome" size={24} className="text-accent shrink-0" />
                  <div>
                    <div className="font-bold text-sm text-white">
                      {isAr ? 'أضاء الفانوس بنجاح!' : 'Lantern Illuminated!'}
                    </div>
                    <div className="text-xs text-emerald-200 font-mono">
                      +{activeLevel.xpReward} XP ·{' '}
                      {moves <= activeLevel.parMoves ? '★★★' : moves <= activeLevel.parMoves + 6 ? '★★☆' : '★☆☆'}
                    </div>
                  </div>
                </div>
                {mode === 'levels' && (
                  <button
                    onClick={() => loadLevel(levelIdx + 1)}
                    className="ms-2 px-3.5 py-2 rounded-lg bg-accent text-[#241a00] font-bold text-xs cursor-pointer whitespace-nowrap"
                  >
                    {isAr ? 'القاعة التالية' : 'Next Chamber'}
                  </button>
                )}
              </div>
            )}

            {/* Controls Panel */}
            <aside className="w-full lg:w-60 lg:absolute lg:top-4 lg:end-4 bg-[#0e202c]/95 backdrop-blur-md border border-accent/45 rounded-xl p-3.5 space-y-3 shadow-xl animate-fade-up">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-white/70">{isAr ? 'حالة الشعاع' : 'Beam'}</span>
                <span
                  className={
                    aligned ? 'text-emerald-400 font-mono font-bold' : 'text-accent font-mono font-bold'
                  }
                >
                  {aligned
                    ? isAr
                      ? 'متصل!'
                      : 'LIT!'
                    : `${traceRef.current.hitMirrors.length} / ${mirrors.length}`}
                </span>
              </div>

              <div className="text-xs lg:text-[11px] leading-relaxed text-white/80">
                {isAr ? activeLevel.factAr : activeLevel.factEn}
              </div>

              {/* Quick mirror selector pills */}
              <div className="flex flex-wrap gap-1 pt-1 border-t border-white/10">
                {mirrors.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      playSound('click');
                      setSelectedId(m.id);
                    }}
                    className={`px-2 py-1 rounded text-[11px] font-mono font-bold cursor-pointer ${
                      m.id === selectedId
                        ? 'bg-accent text-[#241a00]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    M{m.id}
                  </button>
                ))}
              </div>

              {/* Rotate controls */}
              <div className="flex items-center justify-between gap-1.5">
                <button
                  onClick={() => rotateSelected(-5)}
                  className="flex-1 min-h-[42px] lg:min-h-[32px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer active:scale-95"
                >
                  -5°
                </button>
                <span className="font-mono text-xs text-accent w-12 text-center tabular-nums">
                  {selectedMirror?.angle ?? 0}°
                </span>
                <button
                  onClick={() => rotateSelected(5)}
                  className="flex-1 min-h-[42px] lg:min-h-[32px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer active:scale-95"
                >
                  +5°
                </button>
              </div>

              {/* Fine 1° nudge */}
              <div className="flex items-center justify-between gap-1.5">
                <button
                  onClick={() => rotateSelected(-1)}
                  className="flex-1 min-h-[36px] lg:min-h-[28px] py-1 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-mono cursor-pointer"
                >
                  -1°
                </button>
                <button
                  onClick={() => rotateSelected(1)}
                  className="flex-1 min-h-[36px] lg:min-h-[28px] py-1 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-mono cursor-pointer"
                >
                  +1°
                </button>
              </div>

              {/* Sandbox controls */}
              {mode === 'meditation' && (
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => setDragMoveMode((v) => !v)}
                      className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        dragMoveMode ? 'bg-accent text-[#241a00]' : 'bg-white/10 text-white'
                      }`}
                    >
                      {dragMoveMode ? (isAr ? 'وضع التحريك' : 'Move Mode') : isAr ? 'وضع التدوير' : 'Rotate Mode'}
                    </button>
                    <button
                      onClick={() => setFirefliesOn((f) => !f)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 text-[11px] font-bold cursor-pointer"
                    >
                      <Icon name="auto_awesome" size={14} className={firefliesOn ? 'text-accent' : 'text-white/40'} />
                    </button>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={addSandboxMirror}
                      disabled={mirrors.length >= 6}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-700/80 disabled:opacity-40 text-[11px] font-bold cursor-pointer"
                    >
                      + {isAr ? 'مرآة' : 'Mirror'}
                    </button>
                    <button
                      onClick={removeSandboxMirror}
                      disabled={mirrors.length <= 1}
                      className="flex-1 py-1.5 rounded-lg bg-red-900/60 disabled:opacity-40 text-[11px] font-bold cursor-pointer"
                    >
                      − {isAr ? 'إزالة' : 'Remove'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(Object.keys(NOOR_THEMES) as CourtyardTheme[]).map((tk) => (
                      <button
                        key={tk}
                        onClick={() => setSandboxTheme(tk)}
                        className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                          sandboxTheme === tk ? 'border-accent scale-110' : 'border-white/25'
                        }`}
                        style={{ backgroundColor: NOOR_THEMES[tk].skyMid }}
                        title={isAr ? NOOR_THEMES[tk].nameAr : NOOR_THEMES[tk].nameEn}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={handleReset}
                  title={isAr ? 'إعادة' : 'Reset'}
                  className="min-h-[42px] lg:min-h-[34px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Icon name="restart_alt" size={16} />
                </button>
                <button
                  onClick={handleUndo}
                  title={isAr ? 'تراجع' : 'Undo'}
                  className="min-h-[42px] lg:min-h-[34px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Icon name="undo" size={16} />
                </button>
                <button
                  onClick={handleHint}
                  disabled={mode === 'meditation'}
                  title={isAr ? 'تلميح' : 'Hint'}
                  className={`min-h-[42px] lg:min-h-[34px] py-1.5 rounded-lg flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-35 ${
                    hintMirrorId ? 'bg-emerald-400 text-[#052e16]' : 'bg-accent/25 hover:bg-accent/40 text-accent'
                  }`}
                >
                  <Icon name="lightbulb" size={16} />
                </button>
              </div>
            </aside>
          </div>
        </main>
      )}

      {/* Footer Chamber Selector */}
      <footer className="bg-[#0e2330] border-t border-white/10 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span className="text-white/60">{isAr ? 'المرآة' : 'Mirror'} #{selectedId}:</span>
          <span className="text-accent font-bold">{selectedMirror?.angle ?? 0}°</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {NOOR_LIGHT_LEVELS.map((lvl, idx) => {
            const isCur = mode === 'levels' && idx === levelIdx;
            const won = (progress.stars[lvl.id] || 0) > 0;
            return (
              <button
                key={lvl.id}
                onClick={() => loadLevel(idx)}
                className={`w-7 h-7 rounded-full text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  isCur
                    ? 'bg-accent text-[#241a00]'
                    : won
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/10 text-white/75 hover:bg-white/20'
                }`}
              >
                {lvl.id}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => loadLevel(levelIdx + 1)}
          className="px-4 py-1.5 rounded-lg bg-accent text-[#241a00] font-bold cursor-pointer whitespace-nowrap"
        >
          {isAr ? 'التالي' : 'Next'}
        </button>
      </footer>
      {factModal}
    </div>
  );
};
