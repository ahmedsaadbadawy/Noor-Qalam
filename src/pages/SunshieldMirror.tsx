/**
 * Integration Guide (نور وقلم / Games Portal):
 * 1. Register RoutePath `'/sunshield-mirror'` in `src/context/AppContext.tsx`.
 * 2. Map `case '/sunshield-mirror': return <SunshieldMirror />;` inside `src/App.tsx`.
 * 3. Add a portal card in `HUB_CARDS` (`src/pages/PortalHub.tsx`) pointing to `route: '/sunshield-mirror'`.
 * Standalone embed: Render `<SunshieldMirror />` inside `<AppProvider>` (supports `?autostart=1`).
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
  FogOrb,
  OccludingCloud,
  SUNSHIELD_STAGES,
  SunShaft,
  ValleyLantern,
  computeReflectedRayDirection,
  isPlayerInsideSunShaft,
  scoreFogMelt,
  scoreLanternIgnite,
  segmentHitsCircle,
} from '../utils/sunshieldMirrorRules';

type Phase = 'title' | 'playing' | 'paused' | 'victory' | 'gameover';

interface BeamParticle {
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
const BEST_KEY = 'noor_sunshield_mirror_best_v1';
const COVER_ART = '/src/assets/images/sunshield_mirror_faceless_1798404858573.jpg';

export const SunshieldMirror: React.FC = () => {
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
    litCount: 0,
    totalLanterns: 1,
    timeLeft: 45,
    focusPct: 0,
    inSun: false,
  });
  const [banner, setBanner] = useState('');

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const simRef = useRef({
    player: { x: 240, y: 290, vx: 0, vy: 0, shieldNormalAngle: -Math.PI / 4, radius: 18 },
    aimWorld: { x: 520, y: 290 },
    focusHeld: false,
    steadyTime: 0,
    lastAngle: -Math.PI / 4,
    timeLeft: 45,
    score: 0,
    shake: 0,
    keys: new Set<string>(),
    joyMove: { nx: 0, ny: 0 },
    joyAim: { active: false, nx: 0, ny: 0 },
    shafts: [] as SunShaft[],
    lanterns: [] as ValleyLantern[],
    fogOrbs: [] as FogOrb[],
    clouds: [] as OccludingCloud[],
    activeBeam: null as null | { x1: number; y1: number; x2: number; y2: number; focused: boolean },
    guideRay: null as null | { x1: number; y1: number; x2: number; y2: number },
    relayBeams: [] as Array<{ x1: number; y1: number; x2: number; y2: number }>,
    particles: Array.from({ length: 140 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2.5,
      color: '#fde047',
    })) as BeamParticle[],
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
      const spd = 40 + Math.random() * 140;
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
      const def = SUNSHIELD_STAGES[idx % SUNSHIELD_STAGES.length];
      const s = simRef.current;
      s.player = {
        x: def.spawn.x,
        y: def.spawn.y,
        vx: 0,
        vy: 0,
        shieldNormalAngle: -Math.PI / 4,
        radius: 18,
      };
      s.aimWorld = { x: def.spawn.x + 220, y: def.spawn.y - 60 };
      s.focusHeld = false;
      s.steadyTime = 0;
      s.timeLeft = def.timeLimit;
      if (resetScore) s.score = 0;
      s.shake = 0;
      s.keys.clear();
      s.activeBeam = null;
      s.guideRay = null;
      s.relayBeams = [];

      s.shafts = def.shafts.map((sh, k) => ({
        id: k + 1,
        x: sh.x,
        baseX: sh.x,
        driftAmp: sh.driftAmp ?? 0,
        driftSpeed: sh.driftSpeed ?? 0,
        width: sh.width,
        angleRad: ((sh.angleDeg ?? 90) * Math.PI) / 180,
        occluded: false,
      }));
      s.lanterns = def.lanterns.map((l) => ({
        id: l.id,
        x: l.x,
        y: l.y,
        radius: l.kind === 'relay' ? 28 : 20,
        kind: l.kind ?? 'standard',
        lit: false,
        charge: 0,
        relayTargets: l.relayTargets,
      }));
      s.fogOrbs = def.fogOrbs.map((f, k) => ({
        id: k + 1,
        x: f.x,
        y: f.y,
        vx: f.vx ?? 0,
        vy: f.vy ?? 0,
        radius: f.radius ?? 28,
        hp: f.maxHp ?? 1.5,
        maxHp: f.maxHp ?? 1.5,
        melted: false,
      }));
      s.clouds = def.clouds.map((c, k) => ({
        id: k + 1,
        x: c.x,
        y: c.y,
        vx: c.vx,
        width: c.width,
      }));

      stageIdxRef.current = idx;
      setStageIdx(idx);
      setBanner(isAr ? `${def.titleAr} — ${def.subAr}` : `${def.titleEn} — ${def.subEn}`);
      setHud((prev) => ({
        ...prev,
        score: s.score,
        litCount: 0,
        totalLanterns: s.lanterns.length,
        timeLeft: def.timeLimit,
        focusPct: 0,
        inSun: false,
      }));
      setPhase('playing');
      audioRef.current.tone(isMutedRef.current, 500, 0.14, 'triangle', 0.06, 0, 760);
    },
    [isAr],
  );

  useEffect(() => {
    if (autostart) loadStage(0, true);
  }, [autostart, loadStage]);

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
        simRef.current.focusHeld = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.code);
      if (e.code === 'Space') {
        simRef.current.focusHeld = false;
      }
    };
    const onBlur = () => {
      simRef.current.keys.clear();
      simRef.current.focusHeld = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [loadStage]);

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

    const igniteLantern = (lantern: ValleyLantern, depth: number) => {
      if (lantern.lit) return;
      lantern.lit = true;
      lantern.charge = 1;
      const pts = scoreLanternIgnite(depth);
      simRef.current.score += pts;
      writeBestScore(BEST_KEY, simRef.current.score);
      simRef.current.shake = Math.max(simRef.current.shake, 0.18);
      spawnBurst(lantern.x, lantern.y, '#fde047', 18);
      audioRef.current.tone(isMutedRef.current, 660 + depth * 140, 0.16, 'triangle', 0.07, 0, 1020);
      setBanner(
        depth > 0
          ? isAr ? `ارتداد السلسلة ×${depth >= 2 ? 3 : 2}! +${pts}` : `Relay Chain ×${depth >= 2 ? 3 : 2}! +${pts}`
          : isAr ? `أُضيء الفانوس! +${pts}` : `Lantern Lit! +${pts}`,
      );
    };

    const frame = (now: number) => {
      syncSize();
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      lastTime = now;
      const tSec = now * 0.001;
      const s = simRef.current;

      let insideSunNow = false;

      if (phaseRef.current === 'playing') {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        if (s.timeLeft <= 0) {
          writeBestScore(BEST_KEY, s.score);
          setPhase('gameover');
          audioRef.current.tone(isMutedRef.current, 190, 0.35, 'sawtooth', 0.06, 0, 90);
        }

        // 1. Flight movement (slower when Focus Beam is active for surgical precision)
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
        const flySpeed = s.focusHeld ? 165 : 275;
        s.player.vx += (ix * flySpeed - s.player.vx) * Math.min(1, dt * 10);
        s.player.vy += (iy * flySpeed - s.player.vy) * Math.min(1, dt * 10);
        s.player.x = Math.max(30, Math.min(LOGICAL_W - 30, s.player.x + s.player.vx * dt));
        s.player.y = Math.max(40, Math.min(LOGICAL_H - 30, s.player.y + s.player.vy * dt));

        // 2. Rotate copper shield normal angle toward mouse OR right joystick
        if (s.joyAim.active && Math.hypot(s.joyAim.nx, s.joyAim.ny) > 0.18) {
          s.player.shieldNormalAngle = Math.atan2(s.joyAim.ny, s.joyAim.nx);
        } else if (!isTouch) {
          s.player.shieldNormalAngle = Math.atan2(
            s.aimWorld.y - s.player.y,
            s.aimWorld.x - s.player.x,
          );
        }

        // 3. Update drifting clouds & sun shaft occlusion
        for (const cl of s.clouds) {
          cl.x += cl.vx * dt;
          if (cl.x < 60 || cl.x > LOGICAL_W - 60) cl.vx *= -1;
        }
        for (const sh of s.shafts) {
          sh.x = sh.baseX + Math.sin(tSec * sh.driftSpeed) * sh.driftAmp;
          sh.occluded = s.clouds.some((cl) => Math.abs(cl.x - sh.x) <= (cl.width + sh.width) * 0.42);
        }

        // 4. Move Fog Orbs
        for (const orb of s.fogOrbs) {
          if (orb.melted) continue;
          orb.x += orb.vx * dt;
          orb.y += orb.vy * dt;
          if (orb.x < 120 || orb.x > LOGICAL_W - 40) orb.vx *= -1;
          if (orb.y < 70 || orb.y > LOGICAL_H - 50) orb.vy *= -1;
        }

        // 5. Intercept sunbeam & trace reflection + Focus Beam condensation
        const activeShaft = s.shafts.find((sh) => isPlayerInsideSunShaft(s.player.x, s.player.y, sh));
        insideSunNow = Boolean(activeShaft);

        const angleDelta = Math.abs(s.player.shieldNormalAngle - s.lastAngle);
        s.lastAngle = s.player.shieldNormalAngle;

        if (activeShaft) {
          if (s.focusHeld || angleDelta < 0.015) {
            s.steadyTime = Math.min(1.0, s.steadyTime + dt * (s.focusHeld ? 1.8 : 0.75));
          } else {
            s.steadyTime = Math.max(0, s.steadyTime - dt * 1.4);
          }

          const inX = Math.cos(activeShaft.angleRad);
          const inY = Math.sin(activeShaft.angleRad);
          const refl = computeReflectedRayDirection(inX, inY, s.player.shieldNormalAngle);
          const maxLen = 900;
          const beamEndX = s.player.x + refl.dx * maxLen;
          const beamEndY = s.player.y + refl.dy * maxLen;
          const isFocused = s.focusHeld || s.steadyTime >= 0.78;

          // Always show Smart Angle Aim Guide while catching sunlight!
          s.guideRay = { x1: s.player.x, y1: s.player.y, x2: beamEndX, y2: beamEndY };

          // Check ray blocking against closest unmelted Fog Orb first!
          let blockT = 1.0;
          let hitOrb: FogOrb | null = null;
          for (const orb of s.fogOrbs) {
            if (orb.melted) continue;
            const res = segmentHitsCircle(s.player.x, s.player.y, beamEndX, beamEndY, orb.x, orb.y, orb.radius);
            if (res.hit && res.t < blockT) {
              blockT = res.t;
              hitOrb = orb;
            }
          }

          // Or lantern
          let hitLantern: ValleyLantern | null = null;
          for (const l of s.lanterns) {
            const res = segmentHitsCircle(s.player.x, s.player.y, beamEndX, beamEndY, l.x, l.y, l.radius + 4);
            if (res.hit && res.t < blockT) {
              blockT = res.t;
              hitLantern = l;
              hitOrb = null;
            }
          }

          const actualX2 = s.player.x + refl.dx * maxLen * blockT;
          const actualY2 = s.player.y + refl.dy * maxLen * blockT;
          s.activeBeam = { x1: s.player.x, y1: s.player.y, x2: actualX2, y2: actualY2, focused: isFocused };

          if (hitOrb) {
            const meltRate = isFocused ? 2.1 : 0.85;
            hitOrb.hp -= meltRate * dt;
            if (Math.random() < 0.35) spawnBurst(actualX2, actualY2, isFocused ? '#fde047' : '#cbd5e1', 2);
            if (hitOrb.hp <= 0) {
              hitOrb.melted = true;
              const pts = scoreFogMelt(isFocused);
              s.score += pts;
              writeBestScore(BEST_KEY, s.score);
              spawnBurst(hitOrb.x, hitOrb.y, '#fef08a', 18);
              audioRef.current.tone(isMutedRef.current, isFocused ? 880 : 620, 0.16, 'sine', 0.07, 0, 420);
              setBanner(
                isFocused
                  ? isAr ? `تبخّر الضباب بليزر التركيز! +${pts}` : `Focus Laser Melted Fog! +${pts}`
                  : isAr ? `تبدّدت كرة الضباب! +${pts}` : `Fog Orb Melted! +${pts}`,
              );
            }
          } else if (hitLantern && !hitLantern.lit) {
            hitLantern.charge = Math.min(1, hitLantern.charge + dt * (isFocused ? 2.4 : 1.5));
            if (Math.random() < 0.3) spawnBurst(hitLantern.x, hitLantern.y, '#fde047', 2);
            if (hitLantern.charge >= 1) {
              igniteLantern(hitLantern, 0);
            }
          }
        } else {
          s.steadyTime = Math.max(0, s.steadyTime - dt * 2.0);
          s.activeBeam = null;
          s.guideRay = null;
        }

        // 6. Relay Lantern-to-Lantern Bounce Chains!
        const relaySegments: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
        const processRelayDepth = (source: ValleyLantern, depth: number) => {
          if (!source.lit || !source.relayTargets) return;
          for (const targetId of source.relayTargets) {
            const target = s.lanterns.find((l) => l.id === targetId);
            if (!target) continue;
            // Check if any unmelted fog orb blocks relay ray
            let blockedByFog = false;
            for (const orb of s.fogOrbs) {
              if (orb.melted) continue;
              const hit = segmentHitsCircle(source.x, source.y, target.x, target.y, orb.x, orb.y, orb.radius);
              if (hit.hit) {
                blockedByFog = true;
                orb.hp -= dt * 1.1;
                if (orb.hp <= 0) {
                  orb.melted = true;
                  const pts = scoreFogMelt(true);
                  s.score += pts;
                  spawnBurst(orb.x, orb.y, '#fde047', 16);
                }
                break;
              }
            }
            relaySegments.push({ x1: source.x, y1: source.y, x2: target.x, y2: target.y });
            if (!blockedByFog && !target.lit) {
              target.charge = Math.min(1, target.charge + dt * 1.6);
              if (target.charge >= 1) {
                igniteLantern(target, depth + 1);
              }
            }
          }
        };
        for (const l of s.lanterns) {
          if (l.kind === 'relay' && l.lit) {
            processRelayDepth(l, 0);
          }
        }
        s.relayBeams = relaySegments;

        // 7. Victory check + Remaining Time Bonus (+50 per remaining second!)
        if (s.lanterns.length > 0 && s.lanterns.every((l) => l.lit) && phaseRef.current === 'playing') {
          const timeBonus = Math.round(s.timeLeft) * 50;
          s.score += timeBonus;
          writeBestScore(BEST_KEY, s.score);
          addXp(Math.max(45, Math.round(s.score / 12)));
          setPhase('victory');
          setBanner(isAr ? `مكافأة السرعة +${timeBonus}` : `Speed Bonus +${timeBonus}`);
          audioRef.current.tone(isMutedRef.current, 523.25, 0.14, 'triangle', 0.08, 0);
          audioRef.current.tone(isMutedRef.current, 783.99, 0.16, 'triangle', 0.08, 0.12);
          audioRef.current.tone(isMutedRef.current, 1046.5, 0.28, 'sine', 0.09, 0.24);
        }
      }

      // Render Misty Emerald Mountain Valley
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;
      const scale = Math.min(cw / LOGICAL_W, ch / LOGICAL_H);
      const ox = (cw - LOGICAL_W * scale) / 2;
      const oy = (ch - LOGICAL_H * scale) / 2;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const valley = ctx.createLinearGradient(0, 0, 0, ch);
      valley.addColorStop(0, '#102e32');
      valley.addColorStop(0.65, '#0b2528');
      valley.addColorStop(1, '#061618');
      ctx.fillStyle = valley;
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      if (s.shake > 0) {
        s.shake = Math.max(0, s.shake - dt);
        ctx.translate((Math.random() - 0.5) * s.shake * 14, (Math.random() - 0.5) * s.shake * 14);
      }

      const padTop = oy / Math.max(0.1, scale) + 12;
      const padBottom = LOGICAL_H + oy / Math.max(0.1, scale) + 12;

      // Mountain silhouettes extended down to full viewport bottom
      ctx.fillStyle = '#081b1d';
      ctx.beginPath();
      ctx.moveTo(0, padBottom);
      ctx.lineTo(140, 320);
      ctx.lineTo(310, 410);
      ctx.lineTo(520, 290);
      ctx.lineTo(740, 390);
      ctx.lineTo(LOGICAL_W, 270);
      ctx.lineTo(LOGICAL_W, padBottom);
      ctx.closePath();
      ctx.fill();

      // Sun Shafts extending smoothly from sky canopy down to valley floor
      for (const sh of s.shafts) {
        if (sh.occluded) continue;
        const cot = Math.cos(sh.angleRad) / Math.max(0.2, Math.sin(sh.angleRad));
        const dxTop = -padTop * cot;
        const dxBottom = padBottom * cot;
        const grad = ctx.createLinearGradient(sh.x + dxTop, -padTop, sh.x + dxBottom, padBottom);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
        grad.addColorStop(1, 'rgba(251, 191, 36, 0.08)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sh.x + dxTop - sh.width * 0.42, -padTop);
        ctx.lineTo(sh.x + dxTop + sh.width * 0.42, -padTop);
        ctx.lineTo(sh.x + dxBottom + sh.width * 0.72, padBottom);
        ctx.lineTo(sh.x + dxBottom - sh.width * 0.72, padBottom);
        ctx.closePath();
        ctx.fill();
      }

      // Smart Dotted Reflection Aim Guide
      if (s.guideRay) {
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.52)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(s.guideRay.x1, s.guideRay.y1);
        ctx.lineTo(s.guideRay.x2, s.guideRay.y2);
        ctx.stroke();
        ctx.restore();
      }

      // Relay Lantern Bounce Rays
      for (const rb of s.relayBeams) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(rb.x1, rb.y1);
        ctx.lineTo(rb.x2, rb.y2);
        ctx.stroke();
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Reflected Player Beam (wider amber vs scorching narrow Focus Laser)
      if (s.activeBeam) {
        ctx.strokeStyle = s.activeBeam.focused ? '#fde047' : '#f59e0b';
        ctx.lineWidth = s.activeBeam.focused ? 7 : 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.activeBeam.x1, s.activeBeam.y1);
        ctx.lineTo(s.activeBeam.x2, s.activeBeam.y2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = s.activeBeam.focused ? 3.5 : 2;
        ctx.stroke();
      }

      // Lanterns
      for (const l of s.lanterns) {
        ctx.save();
        ctx.translate(l.x, l.y);
        if (l.lit) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
          ctx.beginPath();
          ctx.arc(0, 0, l.radius + 16, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = l.lit ? '#fbbf24' : '#1e293b';
        ctx.strokeStyle = l.kind === 'relay' ? '#67e8f9' : '#fde047';
        ctx.lineWidth = l.kind === 'relay' ? 3.5 : 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, l.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Charge arc when heating up
        if (!l.lit && l.charge > 0) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, l.radius + 6, -Math.PI / 2, -Math.PI / 2 + l.charge * Math.PI * 2);
          ctx.stroke();
        }
        if (l.kind === 'relay') {
          ctx.fillStyle = l.lit ? '#1c1402' : '#bae6fd';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✦', 0, 1);
        }
        ctx.restore();
      }

      // Translucent Fog Orbs
      for (const orb of s.fogOrbs) {
        if (orb.melted) continue;
        const pct = Math.max(0.25, orb.hp / orb.maxHp);
        ctx.save();
        ctx.translate(orb.x, orb.y);
        ctx.fillStyle = `rgba(148, 163, 184, ${0.42 + pct * 0.35})`;
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, orb.radius * (0.65 + pct * 0.35), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Occluding Clouds at Canopy
      for (const cl of s.clouds) {
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cl.x - cl.width / 2, cl.y - 20, cl.width, 36, 18);
        ctx.fill();
        ctx.stroke();
      }

      // Explorer + Rotating Copper Mirror Shield
      ctx.save();
      ctx.translate(s.player.x, s.player.y);
      ctx.fillStyle = '#0f766e';
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating shield plate perpendicular to shieldNormalAngle
      ctx.rotate(s.player.shieldNormalAngle);
      ctx.strokeStyle = insideSunNow ? '#fef08a' : '#d97706';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(14, -22);
      ctx.lineTo(14, 22);
      ctx.stroke();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -20);
      ctx.lineTo(14, 20);
      ctx.stroke();
      ctx.restore();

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
        const lit = s.lanterns.filter((l) => l.lit).length;
        setHud({
          score: s.score,
          best: readBestScore(BEST_KEY),
          litCount: lit,
          totalLanterns: s.lanterns.length,
          timeLeft: Math.ceil(s.timeLeft),
          focusPct: Math.round(s.steadyTime * 100),
          inSun: insideSunNow,
        });
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(animId);
      stopObservingResize();
    };
  }, [isCanvasVisible, addXp, isAr, isTouch, spawnBurst]);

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
    simRef.current.aimWorld = screenToLogical(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    if (e.pointerType !== 'touch') {
      simRef.current.aimWorld = screenToLogical(e.clientX, e.clientY);
      if (e.button === 0) simRef.current.focusHeld = true;
    }
  };

  const handlePointerUp = () => {
    simRef.current.focusHeld = false;
  };

  const onMoveJoy = useCallback((j: JoystickOutput) => {
    simRef.current.joyMove = { nx: j.nx, ny: j.ny };
  }, []);

  const onAimJoy = useCallback((j: JoystickOutput) => {
    const active = Math.hypot(j.nx, j.ny) > 0.18;
    simRef.current.joyAim = { active, nx: j.nx, ny: j.ny };
  }, []);

  const currentStage = SUNSHIELD_STAGES[stageIdx % SUNSHIELD_STAGES.length];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#071b1c] text-[#f8fafc] flex flex-col select-none overflow-x-hidden"
    >
      {/* TITLE SCREEN */}
      {phase === 'title' && (
        <div className="relative min-h-screen flex items-center justify-center p-5 overflow-hidden">
          <img
            src={COVER_ART}
            alt={isAr ? 'حامل الدرع العاكس' : 'Sunshield Mirror'}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#051415] via-[#051415]/75 to-[#051415]/40" />

          <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center gap-5 px-4 py-8">
            <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-xl" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="#0d2e32" stroke="#f59e0b" strokeWidth="4" />
              <line x1="26" y1="22" x2="60" y2="62" stroke="#fef08a" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
              <line x1="60" y1="62" x2="96" y2="34" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
              <path d="M40 72 Q60 56 80 72" fill="none" stroke="#d97706" strokeWidth="7" strokeLinecap="round" />
            </svg>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {isAr ? 'حامل الدرع العاكس' : 'Sunshield Mirror'}
            </h1>
            <p className="text-base sm:text-lg text-[#ccfbf1] max-w-md leading-relaxed">
              {isAr
                ? 'اعترض حزم الشمس بدرعك النحاسي واعكسها نحو الفوانيس لتشتعل سلاسل النور وتُذيب الضباب قبل نفاد الوقت!'
                : 'Intercept shifting sunlight shafts with your copper shield, bounce relay lantern chains, and condense Focus Lasers to melt fog orbs!'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                data-start="true"
                onClick={() => loadStage(0, true)}
                className="min-h-[52px] px-9 py-3 rounded-2xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1c1102] font-extrabold text-lg shadow-lg cursor-pointer active:scale-95 transition-transform"
              >
                {isAr ? 'اعكس الشعاع' : 'Reflect Light'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[52px] min-w-[48px] px-5 py-3 rounded-2xl bg-[#0e3236] hover:bg-[#14474d] border border-white/15 text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'العودة للبوابة' : 'Back to Hub'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[52px] min-w-[52px] px-4 py-3 rounded-2xl bg-[#0e3236] hover:bg-[#14474d] border border-white/15 text-[#fde68a] font-bold text-sm cursor-pointer"
              >
                {isAr ? 'EN' : 'AR'}
              </button>
            </div>

            <p className="text-xs text-[#99f6e4] pt-3">
              {isAr
                ? 'WASD/الأسهم للتحليق · الفأرة لتدوير الدرع · اضغط/Space لليزر التركيز · Esc إيقاف'
                : 'WASD/Arrows Fly · Mouse Angle Shield · Hold Click/Space Focus Beam · Esc Pause'}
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
                className="min-w-[48px] min-h-[48px] px-3 rounded-xl bg-[#0d2d30] border border-white/10 text-[#99f6e4] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={18} />
                <span className="hidden sm:inline text-xs font-bold">{isAr ? 'البوابة' : 'Hub'}</span>
              </button>
              <div>
                <div className="text-xs text-[#99f6e4]/80 font-semibold">
                  {isAr ? `المرحلة ${currentStage.id}/5 · ${currentStage.titleAr}` : `Stage ${currentStage.id}/5 · ${currentStage.titleEn}`}
                </div>
                <div className="flex items-center gap-3 tabular-nums font-bold text-sm">
                  <span className="text-[#fde047]">{isAr ? `النقاط: ${hud.score}` : `Score: ${hud.score}`}</span>
                  <span className="text-[#94a3b8] text-xs">{isAr ? `الأعلى: ${hud.best}` : `Best: ${hud.best}`}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 tabular-nums text-xs font-bold">
              <div className="px-3 py-1.5 rounded-xl bg-[#0d2d30] border border-[#fde047]/35 text-[#fef08a]">
                {isAr ? `الفوانيس ${hud.litCount}/${hud.totalLanterns}` : `Lanterns ${hud.litCount}/${hud.totalLanterns}`}
              </div>
              <div
                className={`px-3 py-1.5 rounded-xl border ${
                  hud.timeLeft <= 12
                    ? 'bg-[#7f1d1d] border-[#f87171] text-white'
                    : 'bg-[#0d2d30] border-white/15 text-[#99f6e4]'
                }`}
              >
                {hud.timeLeft}s
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#0d2d30] border border-[#f59e0b]/40 text-[#fcd34d]">
                {isAr ? `تركيز ${hud.focusPct}%` : `Focus ${hud.focusPct}%`}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSound}
                aria-label={isAr ? 'كتم الصوت' : 'Toggle Mute'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0d2d30] border border-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={20} />
              </button>
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
                aria-label={isAr ? 'إيقاف مؤقت' : 'Pause'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0d2d30] border border-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name={phase === 'paused' ? 'play_arrow' : 'pause'} size={20} />
              </button>
              <button
                type="button"
                onClick={() => loadStage(stageIdx, false)}
                aria-label={isAr ? 'إعادة المرحلة' : 'Restart Stage'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0d2d30] border border-white/10 text-[#fde047] flex items-center justify-center cursor-pointer"
              >
                <Icon name="restart_alt" size={20} />
              </button>
            </div>
          </header>

          <div className="w-full max-w-6xl mx-auto px-3 pb-1 text-xs text-[#99f6e4]">
            {banner}
          </div>

          <main className="flex-1 w-full max-w-6xl mx-auto px-3 pb-3 flex flex-col gap-2 min-h-0">
            <div
              ref={canvasWrapRef}
              className="flex-1 min-h-[260px] sm:min-h-[360px] lg:min-h-[480px] rounded-2xl border border-white/15 bg-[#071b1c] overflow-hidden relative shadow-xl"
            >
              <canvas
                ref={canvasRef}
                data-testid="sunshield-canvas"
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ touchAction: 'none' }}
                className="absolute inset-0 w-full h-full block cursor-crosshair touch-none"
              />
            </div>

            {/* Dual Joysticks + Focus Laser Button on Touch Devices Only */}
            {isTouch && (
              <div className="flex items-center justify-between gap-3 pt-1 px-1" dir="ltr">
                <VirtualJoystick
                  onChange={onMoveJoy}
                  accent="teal"
                  size={104}
                  ariaLabel={isAr ? 'عصا الطيران' : 'Flight Joystick'}
                />

                <button
                  type="button"
                  onPointerDown={() => { simRef.current.focusHeld = true; }}
                  onPointerUp={() => { simRef.current.focusHeld = false; }}
                  onPointerCancel={() => { simRef.current.focusHeld = false; }}
                  className="min-w-[74px] min-h-[64px] px-4 rounded-2xl bg-[#b45309] border-2 border-[#fde047] text-white font-extrabold text-xs shadow-lg active:scale-95 touch-none cursor-pointer"
                >
                  {isAr ? 'ليزر التركيز' : 'Focus Beam'}
                </button>

                <VirtualJoystick
                  onChange={onAimJoy}
                  accent="amber"
                  size={104}
                  ariaLabel={isAr ? 'عصا تدوير الدرع' : 'Shield Aim Joystick'}
                />
              </div>
            )}
          </main>
        </>
      )}

      {/* PAUSE MODAL */}
      {phase === 'paused' && (
        <div className="fixed inset-0 z-50 bg-[#051415]/90 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-[#0d2d30] border-2 border-[#f59e0b] p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-2xl font-extrabold text-white">
              {isAr ? 'إيقاف مؤقت' : 'Paused'}
            </h2>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPhase('playing')}
                className="min-h-[48px] w-full rounded-xl bg-[#f59e0b] text-[#1c1102] font-extrabold text-sm cursor-pointer"
              >
                {isAr ? 'متابعة اللعب' : 'Resume'}
              </button>
              <button
                type="button"
                onClick={() => loadStage(stageIdx, false)}
                className="min-h-[48px] w-full rounded-xl bg-[#14474d] text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'إعادة المرحلة' : 'Restart Stage'}
              </button>
              <button
                type="button"
                onClick={() => setPhase('title')}
                className="min-h-[48px] w-full rounded-xl bg-[#071b1c] border border-white/15 text-[#cbd5e1] font-bold text-sm cursor-pointer"
              >
                {isAr ? 'القائمة الرئيسية' : 'Title Screen'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER MODAL */}
      {(phase === 'victory' || phase === 'gameover') && (
        <div className="fixed inset-0 z-50 bg-[#051415]/90 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-[#0d2d30] border-2 border-[#f59e0b] p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {phase === 'victory'
                ? isAr ? 'أشرق الوادي بالنور!' : 'Valley Illuminated!'
                : isAr ? 'ابتلع الضباب الوادي!' : 'Fog Claimed the Valley'}
            </h2>
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              <div className="rounded-xl bg-[#071b1c] border border-white/10 p-3">
                <span className="block text-[11px] text-[#99f6e4]">{isAr ? 'النقاط' : 'Score'}</span>
                <span className="text-lg font-extrabold text-[#fde047]">{hud.score}</span>
              </div>
              <div className="rounded-xl bg-[#071b1c] border border-white/10 p-3">
                <span className="block text-[11px] text-[#99f6e4]">{isAr ? 'الفوانيس' : 'Lanterns'}</span>
                <span className="text-lg font-extrabold text-[#34d399]">{hud.litCount}/{hud.totalLanterns}</span>
              </div>
              <div className="rounded-xl bg-[#071b1c] border border-white/10 p-3">
                <span className="block text-[11px] text-[#99f6e4]">{isAr ? 'الأعلى' : 'Best'}</span>
                <span className="text-lg font-extrabold text-[#7dd3fc]">{hud.best}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {phase === 'victory' && stageIdx + 1 < SUNSHIELD_STAGES.length ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => loadStage(stageIdx + 1, false)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#f59e0b] text-[#1c1102] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'الوادي التالي' : 'Next Valley'}
                </button>
              ) : (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => loadStage(0, true)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#f59e0b] text-[#1c1102] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'العب مجدداً' : 'Play Again'}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] px-5 rounded-xl bg-[#14474d] text-white font-bold text-sm cursor-pointer"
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
