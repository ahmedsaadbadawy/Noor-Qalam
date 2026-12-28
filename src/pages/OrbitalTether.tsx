/**
 * Integration Guide (نور وقلم / Games Portal):
 * 1. Register RoutePath `'/orbital-tether'` in `src/context/AppContext.tsx`.
 * 2. Map `case '/orbital-tether': return <OrbitalTether />;` inside `src/App.tsx`.
 * 3. Add a portal card in `HUB_CARDS` (`src/pages/PortalHub.tsx`) pointing to `route: '/orbital-tether'`.
 * Standalone embed: Render `<OrbitalTether />` inside `<AppProvider>` (supports `?autostart=1`).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { VirtualJoystick } from '../components/VirtualJoystick';
import type { JoystickOutput } from '../utils/mobileControls';
import {
  createProceduralAudio,
  getCanvas2D,
  observeElementResize,
  readBestScore,
  useTouchDevice,
  writeBestScore,
} from '../utils/deviceGameHelpers';
import {
  AsteroidNode,
  CargoNode,
  ORBITAL_STAGES,
  computeSlingshotImpulse,
  computeTowedThrustMultiplier,
  createCargoNode,
  scoreCargoDelivery,
  stepPendulumTetherLink,
} from '../utils/orbitalTetherRules';

type Phase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

interface SpaceParticle {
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
const BEST_KEY = 'noor_orbital_tether_best_v1';
const COVER_ART = '/src/assets/images/orbital_tether_card_1798403437802.jpg';

export const OrbitalTether: React.FC = () => {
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
    shield: 100,
    delivered: 0,
    totalCargo: 1,
    chainCount: 0,
    tensionPct: 0,
    noHitBonus: true,
  });
  const [bannerText, setBannerText] = useState('');

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const simRef = useRef({
    ship: { x: 180, y: 270, vx: 0, vy: 0, angle: 0, shield: 100, radius: 18, invuln: 0 },
    aimAngle: 0,
    hook: { active: false, returning: false, x: 180, y: 270, vx: 0, vy: 0 },
    cargos: [] as CargoNode[],
    towedIds: [] as number[],
    asteroids: [] as AsteroidNode[],
    score: 0,
    collisions: 0,
    hitstop: 0,
    shake: 0,
    maxTension: 0,
    keys: new Set<string>(),
    joyMove: { nx: 0, ny: 0 },
    joyAim: { active: false, nx: 0, ny: 0 },
    reeling: false,
    stars: Array.from({ length: 70 }, (_, i) => ({
      x: ((i * 7919 + i * i * 137) % LOGICAL_W),
      y: ((i * 3571 + i * i * 251) % LOGICAL_H),
      r: 0.9 + (i % 3) * 0.65,
      a: 0.35 + ((i * 19) % 50) * 0.01,
    })),
    particles: Array.from({ length: 140 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2.5,
      color: '#38bdf8',
    })) as SpaceParticle[],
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
    const cap = typeof window !== 'undefined' && window.innerWidth < 640 ? Math.min(7, count) : count;
    const s = simRef.current;
    for (let i = 0; i < cap; i++) {
      const p = s.particles[s.pCursor % s.particles.length];
      s.pCursor++;
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd;
      p.maxLife = 0.35 + Math.random() * 0.35;
      p.life = p.maxLife;
      p.size = 2 + Math.random() * 3;
      p.color = color;
    }
  }, []);

  const loadStage = useCallback(
    (idx: number, resetScore = false) => {
      const def = ORBITAL_STAGES[idx % ORBITAL_STAGES.length];
      const s = simRef.current;
      s.ship = {
        x: def.shipSpawn.x,
        y: def.shipSpawn.y,
        vx: 0,
        vy: 0,
        angle: 0,
        shield: 100,
        radius: 18,
        invuln: 0,
      };
      s.aimAngle = 0;
      s.hook = { active: false, returning: false, x: def.shipSpawn.x, y: def.shipSpawn.y, vx: 0, vy: 0 };
      s.cargos = def.cargos.map((c, k) => createCargoNode(k + 1, c.kind, c.x, c.y, c.signalSec));
      s.towedIds = [];
      s.asteroids = def.asteroids.map((a, k) => ({
        id: k + 1,
        x: a.x,
        y: a.y,
        vx: a.vx ?? 0,
        vy: a.vy ?? 0,
        radius: a.radius,
        smashable: Boolean(a.smashable),
        broken: false,
        rot: k * 0.8,
        rotSpeed: (k % 2 === 0 ? 1 : -1) * 0.7,
      }));
      if (resetScore) s.score = 0;
      s.collisions = 0;
      s.hitstop = 0;
      s.shake = 0;
      s.maxTension = 0;
      s.keys.clear();

      stageIdxRef.current = idx;
      setStageIdx(idx);
      setBannerText(isAr ? `${def.titleAr} — ${def.subAr}` : `${def.titleEn} — ${def.subEn}`);
      setHud((prev) => ({
        ...prev,
        score: s.score,
        shield: 100,
        delivered: 0,
        totalCargo: s.cargos.length,
        chainCount: 0,
        tensionPct: 0,
        noHitBonus: true,
      }));
      setPhase('playing');
      audioRef.current.tone(isMutedRef.current, 420, 0.14, 'triangle', 0.06, 0, 680);
    },
    [isAr],
  );

  // Sync stage initialization when autostart is enabled
  useEffect(() => {
    if (autostart) {
      loadStage(0, true);
    }
  }, [autostart, loadStage]);

  const fireOrReelHook = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const s = simRef.current;
    if (!s.hook.active) {
      s.hook.active = true;
      s.hook.returning = false;
      s.hook.x = s.ship.x + Math.cos(s.aimAngle) * 20;
      s.hook.y = s.ship.y + Math.sin(s.aimAngle) * 20;
      s.hook.vx = Math.cos(s.aimAngle) * 680 + s.ship.vx * 0.4;
      s.hook.vy = Math.sin(s.aimAngle) * 680 + s.ship.vy * 0.4;
      audioRef.current.tone(isMutedRef.current, 620, 0.09, 'triangle', 0.05, 0, 920);
    }
    s.reeling = true;
  }, []);

  const triggerSlingshot = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const s = simRef.current;
    if (s.towedIds.length === 0) return;

    // Release & fling all towed cargo sequentially in aimed sling direction!
    const flungCount = s.towedIds.length;
    for (let i = 0; i < s.towedIds.length; i++) {
      const id = s.towedIds[i];
      const cargo = s.cargos.find((c) => c.id === id);
      if (!cargo) continue;
      const spread = (i - (flungCount - 1) / 2) * 0.12;
      const imp = computeSlingshotImpulse(s.ship, cargo, s.aimAngle + spread, 470);
      cargo.vx = imp.vx;
      cargo.vy = imp.vy;
      cargo.flungTimer = 2.4;
      spawnBurst(cargo.x, cargo.y, '#fbbf24', 10);
    }
    s.towedIds = [];
    s.shake = 0.22;
    audioRef.current.tone(isMutedRef.current, 320, 0.16, 'sawtooth', 0.05, 0, 720);
  }, [spawnBurst]);

  // Keyboard & Blur Listeners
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
        triggerSlingshot();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        fireOrReelHook();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.code);
      if (e.code === 'KeyF') {
        simRef.current.reeling = false;
      }
    };
    const onBlur = () => {
      simRef.current.keys.clear();
      simRef.current.reeling = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [fireOrReelHook, loadStage, triggerSlingshot]);

  // 60 FPS Simulation & High-DPI Render Loop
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
      const def = ORBITAL_STAGES[stageIdxRef.current % ORBITAL_STAGES.length];

      // Simulation update ONLY when active & outside hitstop freeze
      if (phaseRef.current === 'playing') {
        if (s.hitstop > 0) {
          s.hitstop = Math.max(0, s.hitstop - dt);
        } else {
          // 1. Ship thrust with physics-mass slowdown from towed cargo
          let ix = s.joyMove.nx;
          let iy = s.joyMove.ny;
          if (s.keys.has('ArrowLeft') || s.keys.has('KeyA')) ix -= 1;
          if (s.keys.has('ArrowRight') || s.keys.has('KeyD')) ix += 1;
          if (s.keys.has('ArrowUp') || s.keys.has('KeyW')) iy -= 1;
          if (s.keys.has('ArrowDown') || s.keys.has('KeyS')) iy += 1;

          const mag = Math.hypot(ix, iy);
          if (mag > 1) {
            ix /= mag;
            iy /= mag;
          }

          const towedCargos = s.towedIds
            .map((id) => s.cargos.find((c) => c.id === id))
            .filter((c): c is CargoNode => Boolean(c));
          const massMult = computeTowedThrustMultiplier(towedCargos);
          const accel = 460 * massMult;

          s.ship.vx += ix * accel * dt;
          s.ship.vy += iy * accel * dt;
          const drag = Math.pow(0.96, dt * 60);
          s.ship.vx *= drag;
          s.ship.vy *= drag;
          s.ship.x = Math.max(24, Math.min(LOGICAL_W - 24, s.ship.x + s.ship.vx * dt));
          s.ship.y = Math.max(24, Math.min(LOGICAL_H - 24, s.ship.y + s.ship.vy * dt));
          if (Math.hypot(s.ship.vx, s.ship.vy) > 12) {
            s.ship.angle = Math.atan2(s.ship.vy, s.ship.vx);
          }
          if (s.ship.invuln > 0) s.ship.invuln = Math.max(0, s.ship.invuln - dt);

          if (s.joyAim.active && Math.hypot(s.joyAim.nx, s.joyAim.ny) > 0.25) {
            s.aimAngle = Math.atan2(s.joyAim.ny, s.joyAim.nx);
          }

          // 2. Hook projectile & grapple capture
          if (s.hook.active) {
            if (!s.hook.returning) {
              s.hook.x += s.hook.vx * dt;
              s.hook.y += s.hook.vy * dt;
              const hookDist = Math.hypot(s.hook.x - s.ship.x, s.hook.y - s.ship.y);
              if (
                hookDist > 260 ||
                s.hook.x < 10 ||
                s.hook.x > LOGICAL_W - 10 ||
                s.hook.y < 10 ||
                s.hook.y > LOGICAL_H - 10
              ) {
                s.hook.returning = true;
              }
              for (const cargo of s.cargos) {
                if (cargo.delivered || s.towedIds.includes(cargo.id)) continue;
                if (Math.hypot(s.hook.x - cargo.x, s.hook.y - cargo.y) <= cargo.radius + 14) {
                  s.towedIds.push(cargo.id);
                  cargo.flungTimer = 0;
                  s.hook.returning = true;
                  spawnBurst(cargo.x, cargo.y, '#38bdf8', 12);
                  audioRef.current.tone(isMutedRef.current, 740, 0.12, 'sine', 0.06, 0, 1080);
                  break;
                }
              }
            } else {
              const rx = s.ship.x - s.hook.x;
              const ry = s.ship.y - s.hook.y;
              const d = Math.hypot(rx, ry);
              if (d < 22) {
                s.hook.active = false;
              } else {
                s.hook.x += (rx / d) * 780 * dt;
                s.hook.y += (ry / d) * 780 * dt;
              }
            }
          }

          // Optional inward reeling when holding Hook button
          if (s.reeling && s.towedIds.length > 0) {
            const lead = s.cargos.find((c) => c.id === s.towedIds[0]);
            if (lead) {
              const dx = s.ship.x - lead.x;
              const dy = s.ship.y - lead.y;
              const d = Math.hypot(dx, dy) || 1;
              if (d > 48) {
                lead.vx += (dx / d) * (240 / lead.mass) * dt;
                lead.vy += (dy / d) * (240 / lead.mass) * dt;
              }
            }
          }

          // 3. Chained Pendulum Physics + Tension Snaps + Satellite Shield Recharge & Timer
          let anchor: { x: number; y: number; vx: number; vy: number } = s.ship;
          let highestTension = 0;
          const remainingChain: number[] = [];

          for (const id of s.towedIds) {
            const cargo = s.cargos.find((c) => c.id === id);
            if (!cargo || cargo.delivered) continue;
            const res = stepPendulumTetherLink(anchor, cargo, dt, LOGICAL_W, LOGICAL_H);
            highestTension = Math.max(highestTension, res.tension);
            if (res.snapped) {
              spawnBurst(cargo.x, cargo.y, '#ef4444', 14);
              audioRef.current.tone(isMutedRef.current, 210, 0.14, 'sawtooth', 0.05, 0, 120);
              setBannerText(isAr ? 'انقطع الحبل بسبب الشد الزائد!' : 'Tether snapped under max tension!');
              break;
            }
            if (cargo.kind === 'satellite' && s.ship.shield < 100) {
              s.ship.shield = Math.min(100, s.ship.shield + 9 * dt);
            }
            remainingChain.push(id);
            anchor = cargo;
          }
          s.towedIds = remainingChain;
          s.maxTension = highestTension;

          // 4. Untethered & flung cargo motion + delivery checks + satellite timers
          for (const cargo of s.cargos) {
            if (cargo.delivered) continue;

            if (cargo.signalTimer !== null) {
              cargo.signalTimer -= dt;
              if (cargo.signalTimer <= 0) {
                s.ship.shield = 0;
                writeBestScore(BEST_KEY, s.score);
                setPhase('gameover');
                setBannerText(isAr ? 'انقطعت إشارة القمر الصناعي!' : 'Satellite signal lost!');
                audioRef.current.tone(isMutedRef.current, 180, 0.35, 'sawtooth', 0.06, 0, 90);
                break;
              }
            }

            if (!s.towedIds.includes(cargo.id)) {
              cargo.vx *= Math.pow(0.99, dt * 60);
              cargo.vy *= Math.pow(0.99, dt * 60);
              cargo.x = Math.max(cargo.radius + 8, Math.min(LOGICAL_W - cargo.radius - 8, cargo.x + cargo.vx * dt));
              cargo.y = Math.max(cargo.radius + 8, Math.min(LOGICAL_H - cargo.radius - 8, cargo.y + cargo.vy * dt));
              if (cargo.flungTimer > 0) cargo.flungTimer = Math.max(0, cargo.flungTimer - dt);
            }

            // Delivery check: Station OR Bonus Far Gate
            const inMainStation =
              Math.hypot(cargo.x - def.station.x, cargo.y - def.station.y) <= def.station.radius + cargo.radius * 0.4;
            const inBonusGate =
              def.bonusGate !== undefined &&
              Math.hypot(cargo.x - def.bonusGate.x, cargo.y - def.bonusGate.y) <= def.bonusGate.radius + cargo.radius * 0.4;

            if (inMainStation || inBonusGate) {
              cargo.delivered = true;
              const chainSize = Math.max(1, s.towedIds.includes(cargo.id) ? s.towedIds.length : 1);
              s.towedIds = s.towedIds.filter((id) => id !== cargo.id);
              const pts = scoreCargoDelivery(
                cargo.kind,
                chainSize,
                cargo.flungTimer > 0,
                inBonusGate,
              );
              s.score += pts;
              writeBestScore(BEST_KEY, s.score);
              spawnBurst(cargo.x, cargo.y, '#fde047', 18);
              audioRef.current.tone(isMutedRef.current, 660, 0.12, 'sine', 0.07, 0, 1040);
              setBannerText(
                inBonusGate
                  ? isAr ? `رمية بوابة إضافية ×2! +${pts}` : `Bonus Gate Slingshot ×2! +${pts}`
                  : isAr ? `تم تسليم الحمولة! +${pts}` : `Cargo Delivered! +${pts}`,
              );
            }
          }

          // 5. Asteroids motion, smashing by flung cargo, & ship collisions
          for (const ast of s.asteroids) {
            if (ast.broken) continue;
            ast.rot += ast.rotSpeed * dt;
            ast.x += ast.vx * dt;
            ast.y += ast.vy * dt;
            if (ast.x < ast.radius + 20 || ast.x > LOGICAL_W - ast.radius - 20) ast.vx *= -1;
            if (ast.y < ast.radius + 20 || ast.y > LOGICAL_H - ast.radius - 20) ast.vy *= -1;

            // Flung high-speed cargo smashes smashable asteroids!
            for (const cargo of s.cargos) {
              if (cargo.delivered) continue;
              const speed = Math.hypot(cargo.vx, cargo.vy);
              const hitDist = Math.hypot(cargo.x - ast.x, cargo.y - ast.y);
              if (hitDist <= ast.radius + cargo.radius) {
                if (ast.smashable && (cargo.flungTimer > 0 || speed > 185)) {
                  ast.broken = true;
                  s.hitstop = 0.05;
                  s.shake = 0.3;
                  s.score += 75;
                  spawnBurst(ast.x, ast.y, '#fb923c', 22);
                  audioRef.current.tone(isMutedRef.current, 150, 0.2, 'triangle', 0.08, 0, 60);
                  cargo.vx *= -0.45;
                  cargo.vy *= -0.45;
                  break;
                } else {
                  const nx = (cargo.x - ast.x) / (hitDist || 1);
                  const ny = (cargo.y - ast.y) / (hitDist || 1);
                  cargo.vx = nx * Math.max(90, speed * 0.65);
                  cargo.vy = ny * Math.max(90, speed * 0.65);
                }
              }
            }

            if (ast.broken) continue;
            const shipDist = Math.hypot(s.ship.x - ast.x, s.ship.y - ast.y);
            if (shipDist <= s.ship.radius + ast.radius && s.ship.invuln <= 0) {
              s.collisions++;
              s.ship.invuln = 0.9;
              s.ship.shield = Math.max(0, s.ship.shield - 34);
              s.hitstop = 0.05;
              s.shake = 0.35;
              const nx = (s.ship.x - ast.x) / (shipDist || 1);
              const ny = (s.ship.y - ast.y) / (shipDist || 1);
              s.ship.vx = nx * 240;
              s.ship.vy = ny * 240;
              spawnBurst(s.ship.x, s.ship.y, '#f87171', 16);
              audioRef.current.tone(isMutedRef.current, 160, 0.24, 'sawtooth', 0.07, 0, 75);

              if (s.ship.shield <= 0) {
                writeBestScore(BEST_KEY, s.score);
                setPhase('gameover');
                break;
              }
            }
          }

          // 6. Stage completion check
          const deliveredCount = s.cargos.filter((c) => c.delivered).length;
          if (deliveredCount === s.cargos.length && phaseRef.current === 'playing') {
            const noHit = s.collisions === 0 ? 200 : 0;
            s.score += noHit;
            writeBestScore(BEST_KEY, s.score);
            addXp(Math.max(40, Math.round(s.score / 12)));
            setPhase('victory');
            audioRef.current.tone(isMutedRef.current, 523.25, 0.14, 'triangle', 0.08, 0);
            audioRef.current.tone(isMutedRef.current, 783.99, 0.18, 'triangle', 0.08, 0.12);
            audioRef.current.tone(isMutedRef.current, 1046.5, 0.28, 'sine', 0.09, 0.24);
          }
        }
      }

      // Render Arena
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;
      const scale = Math.min(cw / LOGICAL_W, ch / LOGICAL_H);
      const ox = (cw - LOGICAL_W * scale) / 2;
      const oy = (ch - LOGICAL_H * scale) / 2;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bg = ctx.createRadialGradient(cw * 0.65, ch * 0.35, 30, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.75);
      bg.addColorStop(0, '#121d42');
      bg.addColorStop(1, '#050a1b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      if (s.shake > 0) {
        s.shake = Math.max(0, s.shake - dt);
        ctx.translate((Math.random() - 0.5) * s.shake * 20, (Math.random() - 0.5) * s.shake * 20);
      }

      // Subtle arena perimeter ring marks navigable orbital zone
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, LOGICAL_W - 8, LOGICAL_H - 8);

      for (const st of s.stars) {
        ctx.fillStyle = `rgba(226, 232, 240, ${st.a})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Delivery Station Gate + Bonus Gate
      const drawGate = (gx: number, gy: number, rad: number, isBonus: boolean) => {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(now * (isBonus ? -0.0012 : 0.0008));
        ctx.strokeStyle = isBonus ? '#38bdf8' : '#fbbf24';
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isBonus ? 'rgba(56, 189, 248, 0.14)' : 'rgba(251, 191, 36, 0.16)';
        ctx.beginPath();
        ctx.arc(0, 0, rad - 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isBonus ? '#bae6fd' : '#fef08a';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.rotate(-now * (isBonus ? -0.0012 : 0.0008));
        ctx.fillText(isBonus ? '×2' : 'GATE', 0, 0);
        ctx.restore();
      };
      drawGate(def.station.x, def.station.y, def.station.radius, false);
      if (def.bonusGate) {
        drawGate(def.bonusGate.x, def.bonusGate.y, def.bonusGate.radius, true);
      }

      // Asteroids
      for (const ast of s.asteroids) {
        if (ast.broken) continue;
        ctx.save();
        ctx.translate(ast.x, ast.y);
        ctx.rotate(ast.rot);
        ctx.fillStyle = ast.smashable ? '#78716c' : '#475569';
        ctx.strokeStyle = ast.smashable ? '#fb923c' : '#94a3b8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let p = 0; p < 7; p++) {
          const ang = (p * Math.PI * 2) / 7;
          const rOff = ast.radius * (p % 2 === 0 ? 1 : 0.82);
          if (p === 0) ctx.moveTo(Math.cos(ang) * rOff, Math.sin(ang) * rOff);
          else ctx.lineTo(Math.cos(ang) * rOff, Math.sin(ang) * rOff);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Tether Chains & Live Tension Color Shift (Blue -> Amber -> Vibrating Red!)
      let prevPt = { x: s.ship.x, y: s.ship.y };
      for (const id of s.towedIds) {
        const cargo = s.cargos.find((c) => c.id === id);
        if (!cargo) continue;
        const dist = Math.hypot(cargo.x - prevPt.x, cargo.y - prevPt.y);
        const tension = Math.max(0, Math.min(1, (dist - 92) / (152 - 92)));
        const vibX = tension > 0.65 ? (Math.random() - 0.5) * 3.5 : 0;
        const vibY = tension > 0.65 ? (Math.random() - 0.5) * 3.5 : 0;

        ctx.strokeStyle =
          tension > 0.72 ? '#ef4444' : tension > 0.4 ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 3 + tension * 2;
        ctx.beginPath();
        ctx.moveTo(prevPt.x, prevPt.y);
        ctx.lineTo(cargo.x + vibX, cargo.y + vibY);
        ctx.stroke();
        prevPt = cargo;
      }

      // Active fired hook beam
      if (s.hook.active) {
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(s.ship.x, s.ship.y);
        ctx.lineTo(s.hook.x, s.hook.y);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(s.hook.x, s.hook.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cargos (Light, Heavy Fuel, Electrified Satellite)
      for (const cargo of s.cargos) {
        if (cargo.delivered) continue;
        ctx.save();
        ctx.translate(cargo.x, cargo.y);
        if (cargo.kind === 'satellite') {
          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2;
          ctx.fillRect(-cargo.radius - 8, -5, cargo.radius * 2 + 16, 10);
          ctx.beginPath();
          ctx.arc(0, 0, cargo.radius * 0.75, 0, Math.PI * 2);
          ctx.fillStyle = '#fde047';
          ctx.fill();
          ctx.stroke();
          if (cargo.signalTimer !== null) {
            ctx.fillStyle = cargo.signalTimer < 10 ? '#f87171' : '#e0f2fe';
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.ceil(cargo.signalTimer)}s`, 0, -cargo.radius - 8);
          }
        } else if (cargo.kind === 'heavy') {
          ctx.fillStyle = '#b45309';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(-cargo.radius, -cargo.radius * 0.8, cargo.radius * 2, cargo.radius * 1.6, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef3c7';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('2.4T', 0, 1);
        } else {
          ctx.fillStyle = '#0f766e';
          ctx.strokeStyle = '#5eead4';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-cargo.radius, -cargo.radius, cargo.radius * 2, cargo.radius * 2, 4);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Aim guide line from Craft
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(s.ship.x, s.ship.y);
      ctx.lineTo(s.ship.x + Math.cos(s.aimAngle) * 115, s.ship.y + Math.sin(s.aimAngle) * 115);
      ctx.stroke();
      ctx.setLineDash([]);

      // Craft sprite
      ctx.save();
      ctx.translate(s.ship.x, s.ship.y);
      ctx.rotate(s.ship.angle);
      if (s.ship.invuln > 0 && Math.floor(now / 60) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(-14, -12);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-14, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(4, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;

      // Particle updates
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

      // Throttle HUD React updates
      hudAccum += dt;
      if (hudAccum >= 0.14) {
        hudAccum = 0;
        const deliveredNow = s.cargos.filter((c) => c.delivered).length;
        setHud({
          score: s.score,
          best: readBestScore(BEST_KEY),
          shield: Math.round(s.ship.shield),
          delivered: deliveredNow,
          totalCargo: s.cargos.length,
          chainCount: s.towedIds.length,
          tensionPct: Math.round(Math.min(100, s.maxTension * 100)),
          noHitBonus: s.collisions === 0,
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
    if (e.pointerType === 'touch') return;
    const pt = screenToLogical(e.clientX, e.clientY);
    const ship = simRef.current.ship;
    simRef.current.aimAngle = Math.atan2(pt.y - ship.y, pt.x - ship.x);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    if (e.pointerType !== 'touch') {
      const pt = screenToLogical(e.clientX, e.clientY);
      const ship = simRef.current.ship;
      simRef.current.aimAngle = Math.atan2(pt.y - ship.y, pt.x - ship.x);
    }
    if (e.button === 2) {
      e.preventDefault();
      triggerSlingshot();
    } else {
      fireOrReelHook();
    }
  };

  const handlePointerUp = () => {
    simRef.current.reeling = false;
  };

  const onMoveJoy = useCallback((j: JoystickOutput) => {
    simRef.current.joyMove = { nx: j.nx, ny: j.ny };
  }, []);

  const onAimJoy = useCallback((j: JoystickOutput) => {
    const active = Math.hypot(j.nx, j.ny) > 0.2;
    simRef.current.joyAim = { active, nx: j.nx, ny: j.ny };
  }, []);

  const currentStage = ORBITAL_STAGES[stageIdx % ORBITAL_STAGES.length];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#040818] text-[#f8fafc] flex flex-col select-none overflow-x-hidden"
    >
      {/* TITLE SCREEN */}
      {phase === 'title' && (
        <div className="relative min-h-screen flex items-center justify-center p-5 overflow-hidden">
          <img
            src={COVER_ART}
            alt={isAr ? 'صيّاد المناطيد والخطاف الضوئي' : 'Orbital Tether Hunter'}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030614] via-[#030614]/75 to-[#030614]/45" />

          <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center gap-5 px-4 py-8">
            <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-xl" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="#091536" stroke="#38bdf8" strokeWidth="4" />
              <path d="M26 78 Q55 34 86 48" fill="none" stroke="#67e8f9" strokeWidth="4" strokeDasharray="6 4" />
              <polygon points="84,48 68,40 73,54" fill="#fbbf24" />
              <rect x="20" y="70" width="22" height="18" rx="4" fill="#d97706" stroke="#fde047" strokeWidth="2.5" />
            </svg>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {isAr ? 'صيّاد الخطاف المداري' : 'Orbital Tether Hunter'}
            </h1>
            <p className="text-base sm:text-lg text-[#bae6fd] max-w-md leading-relaxed">
              {isAr
                ? 'أطلق الخطاف المغناطيسي، اسحب الصناديق والأقمار بفيزياء البندول، واقذفها لتحطيم الكويكبات نحو البوابة!'
                : 'Grapple drifting cargo crates and timed satellites with pendulum tether physics, then slingshot them through rocks or into distant gates!'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                data-start="true"
                onClick={() => loadStage(0, true)}
                className="min-h-[52px] px-9 py-3 rounded-2xl bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#041428] font-extrabold text-lg shadow-lg cursor-pointer active:scale-95 transition-transform"
              >
                {isAr ? 'أطلق مهمة الإنقاذ' : 'Launch Rescue'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[52px] min-w-[48px] px-5 py-3 rounded-2xl bg-[#0e1a3a] hover:bg-[#162756] border border-white/15 text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'العودة للبوابة' : 'Back to Hub'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[52px] min-w-[52px] px-4 py-3 rounded-2xl bg-[#0e1a3a] hover:bg-[#162756] border border-white/15 text-[#fde68a] font-bold text-sm cursor-pointer"
              >
                {isAr ? 'EN' : 'AR'}
              </button>
            </div>

            <p className="text-xs text-[#94a3b8] pt-3">
              {isAr
                ? 'WASD/الأسهم للتحليق · الفأرة للتصويب والخطاف · Space/كليك يمين لقذف الحمولة · Esc إيقاف'
                : 'WASD/Arrows Fly · Left-Click Hook/Reel · Space/Right-Click Slingshot · Esc Pause'}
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
                className="min-w-[48px] min-h-[48px] px-3 rounded-xl bg-[#0b1533] border border-white/10 text-[#bae6fd] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={18} />
                <span className="hidden sm:inline text-xs font-bold">{isAr ? 'البوابة' : 'Hub'}</span>
              </button>
              <div>
                <div className="text-xs text-[#94a3b8] font-semibold">
                  {isAr ? `المرحلة ${currentStage.id}/5 · ${currentStage.titleAr}` : `Stage ${currentStage.id}/5 · ${currentStage.titleEn}`}
                </div>
                <div className="flex items-center gap-3 tabular-nums font-bold text-sm">
                  <span className="text-[#fde047]">{isAr ? `النقاط: ${hud.score}` : `Score: ${hud.score}`}</span>
                  <span className="text-[#94a3b8] text-xs">{isAr ? `الأعلى: ${hud.best}` : `Best: ${hud.best}`}</span>
                </div>
              </div>
            </div>

            {/* Tension Gauge & Chain Telemetry */}
            <div className="flex items-center gap-2 sm:gap-3 tabular-nums text-xs font-bold">
              <div className="px-3 py-1.5 rounded-xl bg-[#0b1533] border border-[#38bdf8]/30 flex items-center gap-2">
                <span className="text-[#bae6fd]">{isAr ? `الشحنات ${hud.delivered}/${hud.totalCargo}` : `Cargo ${hud.delivered}/${hud.totalCargo}`}</span>
                {hud.chainCount > 1 && <span className="text-[#fde047]">×{(1 + (hud.chainCount - 1) * 0.5).toFixed(1)}</span>}
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#0b1533] border border-white/15 flex items-center gap-2">
                <span className={hud.tensionPct > 70 ? 'text-[#f87171]' : 'text-[#67e8f9]'}>
                  {isAr ? `شد الحبل: ${hud.tensionPct}%` : `Tension: ${hud.tensionPct}%`}
                </span>
                <span>·</span>
                <span className="text-[#34d399]">{isAr ? `الدرع ${hud.shield}%` : `Shield ${hud.shield}%`}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={isAr ? 'كتم الصوت' : 'Toggle Mute'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0b1533] border border-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={20} />
              </button>
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
                aria-label={isAr ? 'إيقاف مؤقت' : 'Pause'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0b1533] border border-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name={phase === 'paused' ? 'play_arrow' : 'pause'} size={20} />
              </button>
              <button
                type="button"
                onClick={() => loadStage(stageIdx, false)}
                aria-label={isAr ? 'إعادة المرحلة' : 'Restart Stage'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0b1533] border border-white/10 text-[#fde047] flex items-center justify-center cursor-pointer"
              >
                <Icon name="restart_alt" size={20} />
              </button>
            </div>
          </header>

          <div className="w-full max-w-6xl mx-auto px-3 pb-1 text-xs text-[#94a3b8]">
            {bannerText}
          </div>

          <main className="flex-1 w-full max-w-6xl mx-auto px-3 pb-3 flex flex-col gap-2 min-h-0">
            <div
              ref={canvasWrapRef}
              className="flex-1 min-h-[260px] sm:min-h-[360px] lg:min-h-[480px] rounded-2xl border border-white/15 bg-[#040818] overflow-hidden relative shadow-xl"
            >
              <canvas
                ref={canvasRef}
                data-testid="orbital-canvas"
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onContextMenu={(e) => e.preventDefault()}
                style={{ touchAction: 'none' }}
                className="absolute inset-0 w-full h-full block cursor-crosshair touch-none"
              />
            </div>

            {/* Dual Virtual Joysticks + Tactile Action Buttons on Touch Devices Only */}
            {isTouch && (
              <div className="flex items-center justify-between gap-3 pt-1 px-1" dir="ltr">
                <VirtualJoystick
                  onChange={onMoveJoy}
                  accent="teal"
                  size={104}
                  ariaLabel={isAr ? 'عصا الدفع والحركة' : 'Thrust Joystick'}
                />

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onPointerDown={fireOrReelHook}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="min-w-[64px] min-h-[64px] px-4 rounded-2xl bg-[#0e7490] border-2 border-[#67e8f9] text-white font-extrabold text-xs shadow-lg active:scale-95 touch-none cursor-pointer"
                  >
                    {isAr ? 'خطاف / سحب' : 'Hook'}
                  </button>
                  <button
                    type="button"
                    onPointerDown={triggerSlingshot}
                    className="min-w-[64px] min-h-[64px] px-4 rounded-2xl bg-[#b45309] border-2 border-[#fde047] text-white font-extrabold text-xs shadow-lg active:scale-95 touch-none cursor-pointer"
                  >
                    {isAr ? 'قذف!' : 'Fling!'}
                  </button>
                </div>

                <VirtualJoystick
                  onChange={onAimJoy}
                  accent="amber"
                  size={104}
                  ariaLabel={isAr ? 'عصا تصويب الخطاف' : 'Hook Aim Joystick'}
                />
              </div>
            )}
          </main>
        </>
      )}

      {/* PAUSE MODAL */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-50 bg-[#030614]/90 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-[#0b1533] border-2 border-[#38bdf8] p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-2xl font-extrabold text-white">
              {isAr ? 'إيقاف مؤقت' : 'Paused'}
            </h2>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('playing')}
                className="min-h-[48px] w-full rounded-xl bg-[#38bdf8] text-[#041428] font-extrabold text-sm cursor-pointer"
              >
                {isAr ? 'متابعة المهمة' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={() => loadStage(stageIdx, false)}
                className="min-h-[48px] w-full rounded-xl bg-[#162756] text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'إعادة المرحلة' : 'Restart Stage'}
              </button>
              <button
                type="button"
                onClick={() => setPhase('title')}
                className="min-h-[48px] w-full rounded-xl bg-[#070f26] border border-white/15 text-[#cbd5e1] font-bold text-sm cursor-pointer"
              >
                {isAr ? 'القائمة الرئيسية' : 'Title Screen'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER MODAL */}
      {(phase === 'victory' || phase === 'gameover') && (
        <div className="fixed inset-0 z-50 bg-[#030614]/90 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-[#0b1533] border-2 border-[#38bdf8] p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {phase === 'victory'
                ? isAr ? 'مهمة مدارية ناجحة!' : 'Orbit Cleared!'
                : isAr ? 'انتهت المهمة!' : 'Mission Lost'}
            </h2>
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              <div className="rounded-xl bg-[#060d24] border border-white/10 p-3">
                <span className="block text-[11px] text-[#94a3b8]">{isAr ? 'النقاط' : 'Score'}</span>
                <span className="text-lg font-extrabold text-[#fde047]">{hud.score}</span>
              </div>
              <div className="rounded-xl bg-[#060d24] border border-white/10 p-3">
                <span className="block text-[11px] text-[#94a3b8]">{isAr ? 'الشحنات' : 'Cargo'}</span>
                <span className="text-lg font-extrabold text-[#38bdf8]">{hud.delivered}/{hud.totalCargo}</span>
              </div>
              <div className="rounded-xl bg-[#060d24] border border-white/10 p-3">
                <span className="block text-[11px] text-[#94a3b8]">{isAr ? 'سلامة' : 'Clean'}</span>
                <span className="text-lg font-extrabold text-[#34d399]">{hud.noHitBonus ? '+200' : '0'}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {phase === 'victory' && stageIdx + 1 < ORBITAL_STAGES.length ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => loadStage(stageIdx + 1, false)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#38bdf8] text-[#041428] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'المدار التالي' : 'Next Orbit'}
                </button>
              ) : (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => loadStage(0, true)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#38bdf8] text-[#041428] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'العب مجدداً' : 'Play Again'}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] px-5 rounded-xl bg-[#162756] text-white font-bold text-sm cursor-pointer"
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
