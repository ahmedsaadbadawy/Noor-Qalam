/**
 * Integration Guide (نور وقلم / Games Portal):
 * 1. Register RoutePath `'/dawn-bee'` in `src/context/AppContext.tsx`.
 * 2. Map `case '/dawn-bee': return <DawnBee />;` inside `src/App.tsx`.
 * 3. Add a portal card in `HUB_CARDS` (`src/pages/PortalHub.tsx`) pointing to `route: '/dawn-bee'`.
 * Standalone embed: Render `<DawnBee />` inside `<AppProvider>` (supports `?autostart=1`).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import {
  createProceduralAudio,
  getCanvas2D,
  observeElementResize,
  readBestScore,
  useTouchDevice,
  writeBestScore,
} from '../utils/deviceGameHelpers';
import {
  DAWN_STAGES,
  OrchardFlower,
  StormCloud,
  TrailPoint,
  computeDawnLoopScore,
  extractClosedTrailLoop,
  isPointInPolygon,
} from '../utils/dawnBeeRules';

type Phase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

interface RainDrop {
  x: number;
  y: number;
  vy: number;
  active: boolean;
}

interface ShockWave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  alpha: number;
}

interface PollenParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const LOGICAL_W = 960;
const LOGICAL_H = 540;
const BEST_KEY = 'noor_dawn_bee_best_v1';
const COVER_ART = '/src/assets/images/dawn_bee_faceless_1798404858659.jpg';

export const DawnBee: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, routeParams, navigate, addXp } = useApp();
  const isAr = lang === 'ar';
  const autostart = routeParams.get('autostart') === '1';
  const isTouch = useTouchDevice();

  const audioRef = useRef(createProceduralAudio());
  const isMutedRef = useRef(!soundEnabled);
  isMutedRef.current = !soundEnabled;

  const [phase, setPhase] = useState<Phase>(() => (autostart ? 'playing' : 'title'));
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;
  const isCanvasVisible = phase !== 'title';

  const [stageIdx, setStageIdx] = useState(0);
  const stageIdxRef = useRef(0);

  const [hud, setHud] = useState({
    score: 0,
    best: readBestScore(BEST_KEY),
    bloomed: 0,
    totalFlowers: 3,
    lives: 3,
    streak: 0,
    trailShortened: false,
    dashReady: true,
  });
  const [banner, setBanner] = useState('');

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const simRef = useRef({
    bee: { x: 180, y: 270, vx: 0, vy: 0, angle: 0, radius: 14, dashTimer: 0, dashCd: 0, invuln: 0 },
    target: { active: false, x: 180, y: 270 },
    keys: new Set<string>(),
    trail: [] as TrailPoint[],
    trailStepDist: 0,
    wetTimer: 0,
    lives: 3,
    score: 0,
    streakCount: 0,
    streakWindow: 0,
    slowMoTimer: 0,
    shake: 0,
    lastTapAt: 0,
    flowers: [] as OrchardFlower[],
    clouds: [] as StormCloud[],
    raindrops: Array.from({ length: 30 }, () => ({ x: 0, y: 0, vy: 190, active: false })) as RainDrop[],
    waves: [] as ShockWave[],
    particles: Array.from({ length: 140 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 3,
      color: '#fde047',
    })) as PollenParticle[],
    pCursor: 0,
  });

  useEffect(() => {
    const mapped =
      phase === 'victory' || phase === 'gameover'
        ? 'gameover'
        : phase === 'paused'
          ? 'paused'
          : phase === 'playing'
            ? 'playing'
            : 'title';
    document.body.dataset.state = mapped;
    return () => {
      delete document.body.dataset.state;
    };
  }, [phase]);

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 12) => {
    const cap = typeof window !== 'undefined' && window.innerWidth < 640 ? Math.min(8, count) : count;
    const s = simRef.current;
    for (let i = 0; i < cap; i++) {
      const p = s.particles[s.pCursor % s.particles.length];
      s.pCursor++;
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd;
      p.maxLife = 0.4 + Math.random() * 0.35;
      p.life = p.maxLife;
      p.size = 2.5 + Math.random() * 3.5;
      p.color = color;
    }
  }, []);

  const loadStage = useCallback(
    (idx: number, resetScore = false) => {
      const def = DAWN_STAGES[idx % DAWN_STAGES.length];
      const s = simRef.current;
      s.bee = {
        x: def.spawn.x,
        y: def.spawn.y,
        vx: 0,
        vy: 0,
        angle: 0,
        radius: 14,
        dashTimer: 0,
        dashCd: 0,
        invuln: 0,
      };
      s.target = { active: false, x: def.spawn.x, y: def.spawn.y };
      s.trail = [{ x: def.spawn.x, y: def.spawn.y }];
      s.wetTimer = 0;
      s.lives = 3;
      if (resetScore) s.score = 0;
      s.streakCount = 0;
      s.streakWindow = 0;
      s.slowMoTimer = 0;
      s.shake = 0;
      s.keys.clear();
      s.flowers = def.flowers.map((f, k) => ({
        id: k + 1,
        x: f.x,
        y: f.y,
        kind: f.kind ?? 'normal',
        bloomed: false,
        bloomAnim: 0,
      }));
      s.clouds = def.clouds.map((c, k) => ({
        id: k + 1,
        kind: c.kind,
        x: c.x,
        y: c.y,
        vx: c.vx ?? 35,
        vy: c.vy ?? 20,
        radius: c.radius ?? 34,
        pushVx: 0,
        pushVy: 0,
        rainCooldown: 0.9 + k * 0.4,
      }));
      s.raindrops.forEach((r) => {
        r.active = false;
      });
      s.waves = [];

      stageIdxRef.current = idx;
      setStageIdx(idx);
      setBanner(isAr ? `${def.titleAr} — ${def.subAr}` : `${def.titleEn} — ${def.subEn}`);
      setHud((prev) => ({
        ...prev,
        score: s.score,
        bloomed: 0,
        totalFlowers: s.flowers.length,
        lives: 3,
        streak: 0,
        trailShortened: false,
        dashReady: true,
      }));
      setPhase('playing');
      audioRef.current.tone(isMutedRef.current, 540, 0.14, 'sine', 0.06, 0, 780);
    },
    [isAr],
  );

  useEffect(() => {
    if (autostart) loadStage(0, true);
  }, [autostart, loadStage]);

  const triggerDash = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const s = simRef.current;
    if (s.bee.dashCd > 0) return;
    s.bee.dashTimer = 0.22;
    s.bee.dashCd = 0.85;
    s.bee.vx = Math.cos(s.bee.angle) * 520;
    s.bee.vy = Math.sin(s.bee.angle) * 520;
    spawnBurst(s.bee.x, s.bee.y, '#fef08a', 10);
    audioRef.current.tone(isMutedRef.current, 420, 0.12, 'triangle', 0.06, 0, 880);
  }, [spawnBurst]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phaseRef.current === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        loadStage(0, true);
        return;
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          setPhase('paused');
        } else if (phaseRef.current === 'paused') {
          e.preventDefault();
          setPhase('playing');
        }
        return;
      }
      if (phaseRef.current !== 'playing') return;
      simRef.current.keys.add(e.code);
      if (e.code === 'Space') {
        e.preventDefault();
        triggerDash();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.code);
    };
    const onBlur = () => {
      simRef.current.keys.clear();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [loadStage, triggerDash]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = canvasWrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = getCanvas2D(canvas);
    if (!ctx) return;

    const syncSize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(280, wrap.clientWidth || Math.floor(wrap.getBoundingClientRect().width));
      const h = Math.max(220, wrap.clientHeight || Math.floor(wrap.getBoundingClientRect().height));
      const nextW = Math.floor(w * dpr);
      const nextH = Math.floor(h * dpr);
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };
    const stopObservingResize = observeElementResize(wrap, syncSize);
    syncSize();

    let animId = 0;
    let lastTime = performance.now();
    let hudAccum = 0;

    const frame = (now: number) => {
      syncSize();
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      lastTime = now;
      const s = simRef.current;

      if (phaseRef.current === 'playing') {
        const simScale = s.slowMoTimer > 0 ? 0.28 : 1.0;
        if (s.slowMoTimer > 0) s.slowMoTimer = Math.max(0, s.slowMoTimer - dt);
        const simDt = dt * simScale;

        if (s.wetTimer > 0) s.wetTimer = Math.max(0, s.wetTimer - dt);
        if (s.streakWindow > 0) {
          s.streakWindow = Math.max(0, s.streakWindow - dt);
          if (s.streakWindow === 0) s.streakCount = 0;
        }
        if (s.bee.dashCd > 0) s.bee.dashCd = Math.max(0, s.bee.dashCd - dt);
        if (s.bee.invuln > 0) s.bee.invuln = Math.max(0, s.bee.invuln - dt);

        // Steering: WASD/Arrows OR Smooth Mouse/Touch follow
        let kx = 0;
        let ky = 0;
        if (s.keys.has('ArrowLeft') || s.keys.has('KeyA')) kx -= 1;
        if (s.keys.has('ArrowRight') || s.keys.has('KeyD')) kx += 1;
        if (s.keys.has('ArrowUp') || s.keys.has('KeyW')) ky -= 1;
        if (s.keys.has('ArrowDown') || s.keys.has('KeyS')) ky += 1;

        if (s.bee.dashTimer > 0) {
          s.bee.dashTimer = Math.max(0, s.bee.dashTimer - simDt);
        } else if (kx !== 0 || ky !== 0) {
          const m = Math.hypot(kx, ky);
          const spd = 280;
          s.bee.vx += ((kx / m) * spd - s.bee.vx) * Math.min(1, simDt * 12);
          s.bee.vy += ((ky / m) * spd - s.bee.vy) * Math.min(1, simDt * 12);
          s.target.active = false;
        } else if (s.target.active) {
          const dx = s.target.x - s.bee.x;
          const dy = s.target.y - s.bee.y;
          const d = Math.hypot(dx, dy);
          if (d > 8) {
            const desiredSpd = Math.min(300, d * 5.2);
            s.bee.vx += ((dx / d) * desiredSpd - s.bee.vx) * Math.min(1, simDt * 11);
            s.bee.vy += ((dy / d) * desiredSpd - s.bee.vy) * Math.min(1, simDt * 11);
          } else {
            s.bee.vx *= 0.85;
            s.bee.vy *= 0.85;
          }
        } else {
          s.bee.vx *= Math.pow(0.9, simDt * 60);
          s.bee.vy *= Math.pow(0.9, simDt * 60);
        }

        s.bee.x = Math.max(20, Math.min(LOGICAL_W - 20, s.bee.x + s.bee.vx * simDt));
        s.bee.y = Math.max(20, Math.min(LOGICAL_H - 20, s.bee.y + s.bee.vy * simDt));
        if (Math.hypot(s.bee.vx, s.bee.vy) > 14) {
          s.bee.angle = Math.atan2(s.bee.vy, s.bee.vx);
        }

        // Trail ribbon sampling + max length limit (shrunk when wet!)
        const maxTrailPts = s.wetTimer > 0 ? 28 : 58;
        const lastPt = s.trail[s.trail.length - 1];
        if (!lastPt || Math.hypot(s.bee.x - lastPt.x, s.bee.y - lastPt.y) >= 16) {
          s.trail.push({ x: s.bee.x, y: s.bee.y });
          if (s.trail.length > maxTrailPts) {
            s.trail.shift();
          }

          // Check closed loop self-intersection!
          const closedPoly = extractClosedTrailLoop(s.trail);
          if (closedPoly) {
            const newlyBloomed: OrchardFlower[] = [];
            for (const fl of s.flowers) {
              if (!fl.bloomed && isPointInPolygon(fl.x, fl.y, closedPoly)) {
                fl.bloomed = true;
                fl.bloomAnim = 1;
                newlyBloomed.push(fl);
              }
            }

            // Chain Reaction Blooms for Sunflower & Volcanic flowers!
            const chainQueue = newlyBloomed.filter((f) => f.kind === 'sunflower' || f.kind === 'volcanic');
            for (const source of chainQueue) {
              s.waves.push({
                x: source.x,
                y: source.y,
                r: 12,
                maxR: 155,
                color: source.kind === 'volcanic' ? '#fb7185' : '#fde047',
                alpha: 1,
              });
              for (const other of s.flowers) {
                if (!other.bloomed && Math.hypot(other.x - source.x, other.y - source.y) <= 150) {
                  other.bloomed = true;
                  other.bloomAnim = 1;
                  newlyBloomed.push(other);
                  spawnBurst(other.x, other.y, '#fde047', 12);
                }
              }
            }

            // Centroid shockwave pushes clouds away!
            let cx = 0;
            let cy = 0;
            for (const pt of closedPoly) {
              cx += pt.x;
              cy += pt.y;
            }
            cx /= closedPoly.length;
            cy /= closedPoly.length;

            const waveRadius = 150 + newlyBloomed.length * 24;
            let repelledCount = 0;
            for (const cl of s.clouds) {
              const dist = Math.hypot(cl.x - cx, cl.y - cy) || 1;
              if (dist <= waveRadius || isPointInPolygon(cl.x, cl.y, closedPoly)) {
                cl.pushVx = ((cl.x - cx) / dist) * 320;
                cl.pushVy = ((cl.y - cy) / dist) * 320;
                repelledCount++;
                spawnBurst(cl.x, cl.y, '#cbd5e1', 10);
              }
            }

            s.waves.push({
              x: cx,
              y: cy,
              r: 16,
              maxR: waveRadius,
              color: '#fde047',
              alpha: 1,
            });

            if (newlyBloomed.length > 0 || repelledCount > 0) {
              s.streakCount = s.streakWindow > 0 ? s.streakCount + 1 : 1;
              s.streakWindow = 3.0;
              const pts = computeDawnLoopScore(newlyBloomed.length, repelledCount, s.streakCount);
              s.score += pts;
              writeBestScore(BEST_KEY, s.score);
              s.slowMoTimer = 0.15; // Crisp 150ms slow-mo loop snap juice!
              s.shake = 0.22;
              for (const b of newlyBloomed) {
                spawnBurst(b.x, b.y, b.kind === 'volcanic' ? '#fb7185' : '#34d399', 14);
              }
              audioRef.current.tone(isMutedRef.current, 587.33, 0.12, 'sine', 0.07, 0);
              audioRef.current.tone(isMutedRef.current, 880, 0.2, 'triangle', 0.07, 0.08);
              setBanner(
                isAr
                  ? `تفتّح ${newlyBloomed.length} زهرة! +${pts}${s.streakCount > 1 ? ` · سلسلة ×${s.streakCount}` : ''}`
                  : `Bloomed ${newlyBloomed.length} flowers! +${pts}${s.streakCount > 1 ? ` · Streak ×${s.streakCount}` : ''}`,
              );
            }
            s.trail = [{ x: s.bee.x, y: s.bee.y }];
          }
        }

        // Clouds AI + Raindrops + Trail Severing
        for (const cl of s.clouds) {
          if (cl.kind === 'gray') {
            const dx = s.bee.x - cl.x;
            const dy = s.bee.y - cl.y;
            const d = Math.hypot(dx, dy) || 1;
            const chaseSpd = 52;
            cl.x += ((dx / d) * chaseSpd + cl.pushVx) * simDt;
            cl.y += ((dy / d) * chaseSpd + cl.pushVy) * simDt;
          } else {
            cl.x += (cl.vx + cl.pushVx) * simDt;
            cl.y += (cl.vy + cl.pushVy) * simDt;
            if (cl.x < 50 || cl.x > LOGICAL_W - 50) cl.vx *= -1;
            if (cl.y < 50 || cl.y > 260) cl.vy *= -1;

            cl.rainCooldown -= simDt;
            if (cl.rainCooldown <= 0) {
              cl.rainCooldown = 1.25;
              const drop = s.raindrops.find((r) => !r.active);
              if (drop) {
                drop.active = true;
                drop.x = cl.x + (Math.random() - 0.5) * 32;
                drop.y = cl.y + 18;
                drop.vy = 185;
              }
            }
          }

          cl.pushVx *= Math.pow(0.9, simDt * 60);
          cl.pushVy *= Math.pow(0.9, simDt * 60);
          cl.x = Math.max(cl.radius, Math.min(LOGICAL_W - cl.radius, cl.x));
          cl.y = Math.max(cl.radius, Math.min(LOGICAL_H - cl.radius, cl.y));

          // Check severing active trail OR stinging bee
          let severed = false;
          for (let i = 0; i < s.trail.length - 1; i++) {
            if (Math.hypot(s.trail[i].x - cl.x, s.trail[i].y - cl.y) < cl.radius * 0.72) {
              severed = true;
              break;
            }
          }
          const hitBee = Math.hypot(s.bee.x - cl.x, s.bee.y - cl.y) < cl.radius + s.bee.radius - 4;
          if ((severed || hitBee) && s.bee.invuln <= 0) {
            s.trail = [{ x: s.bee.x, y: s.bee.y }];
            s.lives = Math.max(0, s.lives - 1);
            s.bee.invuln = 1.2;
            s.shake = 0.28;
            spawnBurst(s.bee.x, s.bee.y, '#94a3b8', 14);
            audioRef.current.tone(isMutedRef.current, 190, 0.22, 'sawtooth', 0.06, 0, 95);
            setBanner(isAr ? 'قطعت السحابة خيط النور!' : 'Storm cloud severed your ribbon!');
            if (s.lives <= 0) {
              writeBestScore(BEST_KEY, s.score);
              setPhase('gameover');
              break;
            }
          }
        }

        // Update Cold Raindrops
        for (const dr of s.raindrops) {
          if (!dr.active) continue;
          dr.y += dr.vy * simDt;
          if (dr.y > LOGICAL_H) {
            dr.active = false;
            continue;
          }
          if (Math.hypot(dr.x - s.bee.x, dr.y - s.bee.y) <= s.bee.radius + 7) {
            dr.active = false;
            s.wetTimer = 4.2;
            while (s.trail.length > 26) s.trail.shift();
            spawnBurst(dr.x, dr.y, '#60a5fa', 8);
            audioRef.current.tone(isMutedRef.current, 340, 0.1, 'sine', 0.05, 0, 220);
            setBanner(isAr ? 'قطرة مطر! قصر طول خيط النور مؤقتاً.' : 'Cold raindrop! Trail length shortened briefly.');
          }
        }

        // Victory Check
        if (s.flowers.length > 0 && s.flowers.every((f) => f.bloomed) && phaseRef.current === 'playing') {
          writeBestScore(BEST_KEY, s.score);
          addXp(Math.max(40, Math.round(s.score / 10)));
          setPhase('victory');
          audioRef.current.tone(isMutedRef.current, 523.25, 0.14, 'sine', 0.08, 0);
          audioRef.current.tone(isMutedRef.current, 783.99, 0.16, 'sine', 0.08, 0.12);
          audioRef.current.tone(isMutedRef.current, 1046.5, 0.28, 'triangle', 0.09, 0.24);
        }
      }

      // Render Orchard Scene
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;
      const scale = Math.min(cw / LOGICAL_W, ch / LOGICAL_H);
      const ox = (cw - LOGICAL_W * scale) / 2;
      const oy = (ch - LOGICAL_H * scale) / 2;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const meadow = ctx.createLinearGradient(0, 0, cw, ch);
      meadow.addColorStop(0, '#0f3a2e');
      meadow.addColorStop(0.55, '#134e3a');
      meadow.addColorStop(1, '#1e3a1f');
      ctx.fillStyle = meadow;
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      if (s.shake > 0) {
        s.shake = Math.max(0, s.shake - dt);
        ctx.translate((Math.random() - 0.5) * s.shake * 16, (Math.random() - 0.5) * s.shake * 16);
      }

      // Orchard field perimeter & warm sun glow
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, LOGICAL_W - 8, LOGICAL_H - 8);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.07)';
      ctx.beginPath();
      ctx.arc(820, 95, 190, 0, Math.PI * 2);
      ctx.fill();

      // Shockwaves
      for (let i = s.waves.length - 1; i >= 0; i--) {
        const w = s.waves[i];
        w.r += (w.maxR - w.r) * Math.min(1, dt * 8);
        w.alpha -= dt * 1.9;
        if (w.alpha <= 0) {
          s.waves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = w.color;
        ctx.globalAlpha = w.alpha;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Flowers (sleeping bud vs radiant bloom + Sunflower/Volcanic visual cues)
      for (const fl of s.flowers) {
        if (fl.bloomAnim > 0) fl.bloomAnim = Math.max(0, fl.bloomAnim - dt * 2.5);
        ctx.save();
        ctx.translate(fl.x, fl.y);
        const petalCount = fl.kind === 'sunflower' ? 8 : 6;
        const baseR = fl.bloomed ? 20 + fl.bloomAnim * 6 : 12;

        if (!fl.bloomed) {
          ctx.fillStyle =
            fl.kind === 'sunflower'
              ? '#ca8a04'
              : fl.kind === 'volcanic'
                ? '#be123c'
                : '#475569';
          ctx.strokeStyle = fl.kind === 'normal' ? '#94a3b8' : '#fde047';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, baseR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle =
            fl.kind === 'sunflower'
              ? '#fbbf24'
              : fl.kind === 'volcanic'
                ? '#fb7185'
                : '#f472b6';
          for (let p = 0; p < petalCount; p++) {
            const ang = (p * Math.PI * 2) / petalCount + now * 0.0005;
            ctx.beginPath();
            ctx.ellipse(
              Math.cos(ang) * 11,
              Math.sin(ang) * 11,
              9,
              5.5,
              ang,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(0, 0, 7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Glowing Light Ribbon Trail
      if (s.trail.length >= 2) {
        ctx.strokeStyle = s.wetTimer > 0 ? '#60a5fa' : '#fde047';
        ctx.lineWidth = s.wetTimer > 0 ? 4 : 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(s.trail[0].x, s.trail[0].y);
        for (let i = 1; i < s.trail.length; i++) {
          ctx.lineTo(s.trail[i].x, s.trail[i].y);
        }
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Storm & Rain Clouds
      for (const cl of s.clouds) {
        ctx.save();
        ctx.translate(cl.x, cl.y);
        ctx.fillStyle = cl.kind === 'rain' ? '#334155' : '#64748b';
        ctx.strokeStyle = cl.kind === 'rain' ? '#60a5fa' : '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, cl.radius * 0.68, 0, Math.PI * 2);
        ctx.arc(-cl.radius * 0.45, 5, cl.radius * 0.5, 0, Math.PI * 2);
        ctx.arc(cl.radius * 0.45, 5, cl.radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Raindrops
      ctx.fillStyle = '#7dd3fc';
      for (const dr of s.raindrops) {
        if (!dr.active) continue;
        ctx.beginPath();
        ctx.ellipse(dr.x, dr.y, 3, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Golden Dawn Bee Hero
      ctx.save();
      ctx.translate(s.bee.x, s.bee.y);
      ctx.rotate(s.bee.angle);
      if (s.bee.invuln > 0 && Math.floor(now / 60) % 2 === 0) ctx.globalAlpha = 0.45;
      // Wing flutter
      const wingSpread = Math.sin(now * 0.04) * 5;
      ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.beginPath();
      ctx.ellipse(-2, -10 - wingSpread * 0.4, 8, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(-2, 10 + wingSpread * 0.4, 8, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      // Striped luminous body
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-5, -8, 3.5, 16);
      ctx.fillRect(2, -8, 3.5, 16);
      ctx.restore();
      ctx.globalAlpha = 1;

      // Particles
      for (const p of s.particles) {
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      hudAccum += dt;
      if (hudAccum >= 0.14) {
        hudAccum = 0;
        const bloomedCount = s.flowers.filter((f) => f.bloomed).length;
        setHud({
          score: s.score,
          best: readBestScore(BEST_KEY),
          bloomed: bloomedCount,
          totalFlowers: s.flowers.length,
          lives: s.lives,
          streak: s.streakCount,
          trailShortened: s.wetTimer > 0,
          dashReady: s.bee.dashCd <= 0,
        });
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(animId);
      stopObservingResize();
    };
  }, [isCanvasVisible, addXp, isAr, spawnBurst]);

  const screenToLogical = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: LOGICAL_W / 2, y: LOGICAL_H / 2 };
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
    const ox = (rect.width - LOGICAL_W * scale) / 2;
    const oy = (rect.height - LOGICAL_H * scale) / 2;
    return {
      x: (clientX - rect.left - ox) / scale,
      y: (clientY - rect.top - oy) / scale,
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const pt = screenToLogical(e.clientX, e.clientY);
    // Touch offset so thumb never covers the bee!
    const yOffset = e.pointerType === 'touch' ? -42 : 0;
    simRef.current.target = {
      active: true,
      x: Math.max(20, Math.min(LOGICAL_W - 20, pt.x)),
      y: Math.max(20, Math.min(LOGICAL_H - 20, pt.y + yOffset)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    e.preventDefault();
    if (e.pointerType === 'touch') {
      const now = performance.now();
      if (now - simRef.current.lastTapAt < 280) {
        triggerDash();
      }
      simRef.current.lastTapAt = now;
      handlePointerMove(e);
    } else if (e.button === 0) {
      triggerDash();
    }
  };

  const currentStage = DAWN_STAGES[stageIdx % DAWN_STAGES.length];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#09241d] text-[#f8fafc] flex flex-col select-none overflow-x-hidden"
    >
      {/* TITLE SCREEN */}
      {phase === 'title' && (
        <div className="relative min-h-screen flex items-center justify-center p-5 overflow-hidden">
          <img
            src={COVER_ART}
            alt={isAr ? 'نحلة الفجر وتطويق البساتين' : 'Dawn Bee: Orchard Loop'}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061813] via-[#061813]/70 to-[#061813]/40" />

          <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center gap-5 px-4 py-8">
            <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-xl" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="#0d352a" stroke="#fde047" strokeWidth="4" />
              <path d="M34 72 C24 36, 92 28, 86 64 C80 94, 30 92, 46 58" fill="none" stroke="#fde047" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="60" cy="60" r="9" fill="#fb7185" />
            </svg>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {isAr ? 'نحلة الفجر: تطويق البستان' : 'Dawn Bee: Orchard Loop'}
            </h1>
            <p className="text-base sm:text-lg text-[#dcfce7] max-w-md leading-relaxed">
              {isAr
                ? 'ارسم حلقاتٍ من الضوء حول البراعم النائمة لتزهر دفعةً واحدة، وادفع الغيوم الرمادية بموجات النور!'
                : 'Draw luminous closed ribbons around sleeping buds to burst whole clusters into bloom and push back gray storm clouds!'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                data-start="true"
                onClick={() => loadStage(0, true)}
                className="min-h-[52px] px-9 py-3 rounded-2xl bg-[#fde047] hover:bg-[#fef08a] text-[#1c1402] font-extrabold text-lg shadow-lg cursor-pointer active:scale-95 transition-transform"
              >
                {isAr ? 'حلّق في البستان' : 'Enter Orchard'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[52px] min-w-[48px] px-5 py-3 rounded-2xl bg-[#0e3529] hover:bg-[#144b3a] border border-white/15 text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'العودة للبوابة' : 'Back to Hub'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[52px] min-w-[52px] px-4 py-3 rounded-2xl bg-[#0e3529] hover:bg-[#144b3a] border border-white/15 text-[#fde68a] font-bold text-sm cursor-pointer"
              >
                {isAr ? 'EN' : 'AR'}
              </button>
            </div>

            <p className="text-xs text-[#bbf7d0] pt-3">
              {isAr
                ? 'حرّك الفأرة أو WASD للطيران · كليك يسار/Space للاندفاع · Esc إيقاف'
                : 'Mouse or WASD Steer · Left-Click/Space Dash · Esc Pause'}
            </p>
          </div>
        </div>
      )}

      {/* GAMEPLAY SHELL */}
      {phase !== 'title' && (
        <>
          <header className="w-full max-w-6xl mx-auto px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/')}
                aria-label={isAr ? 'البوابة' : 'Hub'}
                className="min-w-[48px] min-h-[48px] px-3 rounded-xl bg-[#0e3529] border border-white/10 text-[#bbf7d0] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={18} />
                <span className="hidden sm:inline text-xs font-bold">{isAr ? 'البوابة' : 'Hub'}</span>
              </button>
              <div>
                <div className="text-xs text-[#bbf7d0]/80 font-semibold">
                  {isAr ? `المرحلة ${currentStage.id}/5 · ${currentStage.titleAr}` : `Stage ${currentStage.id}/5 · ${currentStage.titleEn}`}
                </div>
                <div className="flex items-center gap-3 tabular-nums font-bold text-sm">
                  <span className="text-[#fde047]">{isAr ? `النقاط: ${hud.score}` : `Score: ${hud.score}`}</span>
                  <span className="text-[#94a3b8] text-xs">{isAr ? `الأعلى: ${hud.best}` : `Best: ${hud.best}`}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 tabular-nums text-xs font-bold">
              <div className="px-3 py-1.5 rounded-xl bg-[#0e3529] border border-[#fde047]/35 text-[#fef08a]">
                {isAr ? `الأزهار ${hud.bloomed}/${hud.totalFlowers}` : `Blooms ${hud.bloomed}/${hud.totalFlowers}`}
              </div>
              {hud.streak > 1 && (
                <div className="px-3 py-1.5 rounded-xl bg-[#713f12] border border-[#fde047] text-[#fef08a]">
                  ×{hud.streak}
                </div>
              )}
              <div className="px-3 py-1.5 rounded-xl bg-[#0e3529] border border-white/10 text-[#fda4af]">
                {'♥ '.repeat(hud.lives).trim() || '0 ♥'}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={isAr ? 'كتم الصوت' : 'Toggle Mute'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0e3529] border border-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={20} />
              </button>
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
                aria-label={isAr ? 'إيقاف مؤقت' : 'Pause'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0e3529] border border-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name={phase === 'paused' ? 'play_arrow' : 'pause'} size={20} />
              </button>
              <button
                type="button"
                onClick={() => loadStage(stageIdx, false)}
                aria-label={isAr ? 'إعادة المرحلة' : 'Restart Stage'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0e3529] border border-white/10 text-[#fde047] flex items-center justify-center cursor-pointer"
              >
                <Icon name="restart_alt" size={20} />
              </button>
            </div>
          </header>

          <div className="w-full max-w-6xl mx-auto px-3 pb-1 flex items-center justify-between text-xs text-[#bbf7d0]">
            <span>{banner}</span>
            {hud.trailShortened && (
              <span className="text-[#7dd3fc] font-bold">
                {isAr ? '💧 مطر: خيط قصير!' : '💧 Wet: Short Trail!'}
              </span>
            )}
          </div>

          <main className="flex-1 w-full max-w-6xl mx-auto px-3 pb-3 flex flex-col relative min-h-0">
            <div
              ref={canvasWrapRef}
              className="flex-1 min-h-[300px] sm:min-h-[380px] lg:min-h-[480px] rounded-2xl border border-white/15 bg-[#09241d] overflow-hidden relative shadow-xl"
            >
              <canvas
                ref={canvasRef}
                data-testid="dawnbee-canvas"
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerDown}
                style={{ touchAction: 'none' }}
                className="absolute inset-0 w-full h-full block cursor-pointer touch-none"
              />

              {/* Dedicated Translucent Touch Dash Button on Touch Devices */}
              {isTouch && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    triggerDash();
                  }}
                  className={`absolute bottom-4 end-4 min-w-[68px] min-h-[68px] px-4 rounded-full border-2 font-extrabold text-xs shadow-lg touch-none cursor-pointer transition-transform active:scale-95 ${
                    hud.dashReady
                      ? 'bg-[#fde047]/80 border-white text-[#1c1402]'
                      : 'bg-[#0e3529]/70 border-white/30 text-white/60'
                  }`}
                >
                  {isAr ? 'اندفاع' : 'DASH'}
                </button>
              )}
            </div>
          </main>
        </>
      )}

      {/* PAUSE MODAL */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-50 bg-[#061813]/90 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-[#0e3529] border-2 border-[#fde047] p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-2xl font-extrabold text-white">
              {isAr ? 'إيقاف مؤقت' : 'Paused'}
            </h2>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('playing')}
                className="min-h-[48px] w-full rounded-xl bg-[#fde047] text-[#1c1402] font-extrabold text-sm cursor-pointer"
              >
                {isAr ? 'متابعة التحليق' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={() => loadStage(stageIdx, false)}
                className="min-h-[48px] w-full rounded-xl bg-[#144b3a] text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'إعادة المرحلة' : 'Restart Stage'}
              </button>
              <button
                type="button"
                onClick={() => setPhase('title')}
                className="min-h-[48px] w-full rounded-xl bg-[#09241d] border border-white/15 text-[#cbd5e1] font-bold text-sm cursor-pointer"
              >
                {isAr ? 'القائمة الرئيسية' : 'Title Screen'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER MODAL */}
      {(phase === 'victory' || phase === 'gameover') && (
        <div className="fixed inset-0 z-50 bg-[#061813]/90 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-[#0e3529] border-2 border-[#fde047] p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {phase === 'victory'
                ? isAr ? 'أزهر البستان بالكامل!' : 'Orchard in Full Bloom!'
                : isAr ? 'غطّت الغيوم البستان' : 'Storm Overtook the Orchard'}
            </h2>
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              <div className="rounded-xl bg-[#071f18] border border-white/10 p-3">
                <span className="block text-[11px] text-[#bbf7d0]">{isAr ? 'النقاط' : 'Score'}</span>
                <span className="text-lg font-extrabold text-[#fde047]">{hud.score}</span>
              </div>
              <div className="rounded-xl bg-[#071f18] border border-white/10 p-3">
                <span className="block text-[11px] text-[#bbf7d0]">{isAr ? 'الأزهار' : 'Flowers'}</span>
                <span className="text-lg font-extrabold text-[#34d399]">{hud.bloomed}/{hud.totalFlowers}</span>
              </div>
              <div className="rounded-xl bg-[#071f18] border border-white/10 p-3">
                <span className="block text-[11px] text-[#bbf7d0]">{isAr ? 'الأعلى' : 'Best'}</span>
                <span className="text-lg font-extrabold text-[#7dd3fc]">{hud.best}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {phase === 'victory' && stageIdx + 1 < DAWN_STAGES.length ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => loadStage(stageIdx + 1, false)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#fde047] text-[#1c1402] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'البستان التالي' : 'Next Orchard'}
                </button>
              ) : (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => loadStage(0, true)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#fde047] text-[#1c1402] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'العب مجدداً' : 'Play Again'}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] px-5 rounded-xl bg-[#144b3a] text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'البوابة' : 'Portal Hub'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
