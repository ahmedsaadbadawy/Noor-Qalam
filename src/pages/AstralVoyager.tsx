import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { VirtualJoystick } from '../components/VirtualJoystick';
import type { JoystickOutput } from '../utils/mobileControls';
import {
  ASTRAL_BIOMES,
  AV_LEVELS,
  AV_OW_H,
  AV_OW_HAZARDS,
  AV_OW_OBSERVATORIES,
  AV_OW_SHARDS,
  AV_OW_W,
  AVHazardKind,
  AstralBiome,
  applyMagnetPulse,
  computeHazardTarget,
  getVortexPhase,
} from '../utils/astralVoyagerRules';

const CW = 960;
const CH = 540;
const STORAGE_KEY = 'noor_astral_voyager_v1';

interface HazardSim {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: AVHazardKind;
}

interface VoyagerProgress {
  stars: Record<number, number>;
  bestScore: Record<number, number>;
  openWorldUnlocked: boolean;
  observatoriesLit: number;
}

function loadProgress(): VoyagerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as VoyagerProgress;
      if (parsed && typeof parsed.stars === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return { stars: {}, bestScore: {}, openWorldUnlocked: false, observatoriesLit: 0 };
}

function saveProgress(p: VoyagerProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

function drawAstrolabeCraft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  facing: number,
  time: number,
  pulseActive: boolean
) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3.2) * 3);

  const tilt = Math.atan2(vy * 0.25, facing * 130);
  ctx.rotate(tilt);

  // Soft forward starlight cone
  const cone = ctx.createRadialGradient(facing * 20, 0, 6, facing * 150, 0, 150);
  cone.addColorStop(0, 'rgba(56,189,248,0.28)');
  cone.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(facing * 12, -10);
  ctx.lineTo(facing * 175, -52);
  ctx.lineTo(facing * 175, 52);
  ctx.lineTo(facing * 12, 10);
  ctx.closePath();
  ctx.fill();

  // Rear thruster flame
  const flameLen = 14 + Math.hypot(vx, vy) * 0.045 + Math.sin(time * 24) * 3;
  ctx.fillStyle = pulseActive ? '#fde047' : '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-facing * 22, -7);
  ctx.lineTo(-facing * (22 + flameLen), 0);
  ctx.lineTo(-facing * 22, 7);
  ctx.closePath();
  ctx.fill();

  // Outer rotating astrolabe gimbal ring
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();

  // Golden hull ellipse
  const hullGrad = ctx.createRadialGradient(-8, -8, 4, 0, 0, 24);
  hullGrad.addColorStop(0, '#fef08a');
  hullGrad.addColorStop(0.55, '#d97706');
  hullGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing sapphire cockpit crystal
  const cx = facing * 6;
  const gem = ctx.createRadialGradient(cx - 2, -2, 2, cx, 0, 10);
  gem.addColorStop(0, '#e0f2fe');
  gem.addColorStop(0.5, '#0ea5e9');
  gem.addColorStop(1, '#082f49');
  ctx.fillStyle = gem;
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Compass finial
  ctx.fillStyle = pulseActive ? '#5eead4' : '#fde047';
  ctx.beginPath();
  ctx.arc(0, -26, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export const AstralVoyager: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp, routeParams } = useApp();
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const triggerFactRef = useRef(triggerFact);
  triggerFactRef.current = triggerFact;
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState<VoyagerProgress>(loadProgress);
  const [levelIdx, setLevelIdx] = useState(0);
  const [isOpenWorld, setIsOpenWorld] = useState(false);
  const [mode, setMode] = useState<'playing' | 'won' | 'lost' | 'levels'>('playing');
  const [earnedStars, setEarnedStars] = useState(0);
  const [worldBanner, setWorldBanner] = useState('');
  const [hud, setHud] = useState({
    score: 0,
    hp: 3,
    shards: 0,
    totalShards: 5,
    pulseReady: 1,
    observatories: 0,
    totalObservatories: AV_OW_OBSERVATORIES.length,
    biome: 'nebula' as AstralBiome,
  });

  const bannerTimerRef = useRef<number>(0);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const openWorldRef = useRef(isOpenWorld);
  openWorldRef.current = isOpenWorld;
  const levelIdxRef = useRef(levelIdx);
  levelIdxRef.current = levelIdx;
  const awardedRef = useRef(false);

  const inputRef = useRef({ left: false, right: false, up: false, down: false, pulse: false });
  const handleJoystick = useCallback((st: JoystickOutput) => {
    inputRef.current.left = st.left;
    inputRef.current.right = st.right;
    inputRef.current.up = st.up;
    inputRef.current.down = st.down;
  }, []);

  const simRef = useRef({
    px: 110,
    py: 360,
    vx: 0,
    vy: 0,
    facing: 1,
    hp: 3,
    invuln: 0,
    pulseCd: 0,
    pulseWave: 0,
    camX: 0,
    camY: 0,
    score: 0,
    time: 0,
    shake: 0,
    shardsLive: [] as Array<{ x: number; y: number }>,
    shardsTaken: [] as boolean[],
    obsLit: [] as boolean[],
    hazards: [] as HazardSim[],
    sparkles: [] as Array<{ x: number; y: number; r: number; life: number }>,
    particles: [] as Array<{ x: number; y: number; vx: number; vy: number; life: number; color: string }>,
  });

  // Expose semantic game state attribute on body for browser checks
  useEffect(() => {
    document.body.dataset.state = mode;
    return () => {
      delete document.body.dataset.state;
    };
  }, [mode]);

  const showBanner = useCallback((msg: string, ms = 2400) => {
    window.clearTimeout(bannerTimerRef.current);
    setWorldBanner(msg);
    bannerTimerRef.current = window.setTimeout(() => setWorldBanner(''), ms);
  }, []);

  const resetStage = useCallback(
    (idx: number, openWorld = false) => {
      const lvl = AV_LEVELS[idx];
      setIsOpenWorld(openWorld);
      openWorldRef.current = openWorld;
      setLevelIdx(idx);
      levelIdxRef.current = idx;
      setMode('playing');
      modeRef.current = 'playing';
      awardedRef.current = false;
      const sourceShards = openWorld ? AV_OW_SHARDS : lvl.shards;
      const sourceHazards = openWorld ? AV_OW_HAZARDS : lvl.hazards;
      simRef.current = {
        px: openWorld ? 200 : lvl.spawn.x,
        py: openWorld ? 300 : lvl.spawn.y,
        vx: 0,
        vy: 0,
        facing: 1,
        hp: 3,
        invuln: 0,
        pulseCd: 0,
        pulseWave: 0,
        camX: 0,
        camY: 0,
        score: 0,
        time: 0,
        shake: 0,
        shardsLive: sourceShards.map((sh) => ({ x: sh.x, y: sh.y })),
        shardsTaken: new Array(sourceShards.length).fill(false),
        obsLit: new Array(AV_OW_OBSERVATORIES.length).fill(false),
        hazards: sourceHazards.map((h) => ({ x: h.x, y: h.y, vx: 0, vy: 0, r: h.r, kind: h.kind })),
        sparkles: [],
        particles: [],
      };
      if (openWorld) {
        showBanner(isAr ? 'مرحباً في المجرة المفتوحة! أنِر المراصد الستة!' : 'Welcome to the Open World Cosmos! Light all 6 Observatories!', 2800);
      }
    },
    [isAr, showBanner]
  );

  useEffect(() => {
    const startIdx = routeParams.get('autostart') === '1' ? 0 : 0;
    resetStage(startIdx, false);
  }, []);

  const spawnBurst = (x: number, y: number, color: string, count = 14) => {
    const s = simRef.current;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 175;
      s.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.4 + Math.random() * 0.3, color });
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') inputRef.current.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') inputRef.current.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') inputRef.current.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') inputRef.current.down = true;
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'KeyE') inputRef.current.pulse = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') inputRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') inputRef.current.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') inputRef.current.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') inputRef.current.down = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const tick = (ts: number) => {
      const dt = Math.min(0.04, (ts - lastTs) / 1000);
      lastTs = ts;
      const s = simRef.current;
      const openWorld = openWorldRef.current;
      const lvl = AV_LEVELS[levelIdxRef.current];
      const worldW = openWorld ? AV_OW_W : lvl.width;
      const worldH = openWorld ? AV_OW_H : lvl.height;
      const hazardDefs = openWorld ? AV_OW_HAZARDS : lvl.hazards;

      const curBiome: AstralBiome = openWorld
        ? s.px < AV_OW_W * 0.36
          ? 'nebula'
          : s.px < AV_OW_W * 0.72
            ? 'orbit'
            : 'cosmos'
        : lvl.biome;
      const pal = ASTRAL_BIOMES[curBiome];

      if (modeRef.current === 'playing') {
        s.time += dt;
        if (s.invuln > 0) s.invuln -= dt;
        if (s.pulseCd > 0) s.pulseCd -= dt;
        if (s.pulseWave > 0) s.pulseWave = Math.max(0, s.pulseWave - dt * 1.9);
        if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 18);

        const ax = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
        const ay = (inputRef.current.down ? 1 : 0) - (inputRef.current.up ? 1 : 0);
        if (ax !== 0) s.facing = ax;
        s.vx += ax * 1080 * dt;
        s.vy += ay * 1080 * dt;
        s.vx *= Math.pow(0.055, dt);
        s.vy *= Math.pow(0.055, dt);
        const spd = Math.hypot(s.vx, s.vy);
        if (spd > 325) {
          s.vx = (s.vx / spd) * 325;
          s.vy = (s.vy / spd) * 325;
        }

        // Signature Dual Star Magnet Pulse
        if (inputRef.current.pulse && s.pulseCd <= 0) {
          inputRef.current.pulse = false;
          s.pulseCd = 1.15;
          s.pulseWave = 1.0;
          s.shake = 3.5;
          playSound('chime');
          const { pulledShardIndices } = applyMagnetPulse(s.px, s.py, s.hazards, s.shardsLive, s.shardsTaken);
          for (const idx of pulledShardIndices) {
            spawnBurst(s.shardsLive[idx].x, s.shardsLive[idx].y, '#fde047', 6);
          }
        } else {
          inputRef.current.pulse = false;
        }

        s.px = Math.max(38, Math.min(worldW - 38, s.px + s.vx * dt));
        s.py = Math.max(44, Math.min(worldH - 44, s.py + s.vy * dt));

        // Exhaust starlight dust
        if (Math.random() < (spd > 45 ? 0.5 : 0.14)) {
          s.sparkles.push({
            x: s.px - s.facing * 24 + (Math.random() - 0.5) * 8,
            y: s.py + (Math.random() - 0.5) * 8,
            r: 1.8 + Math.random() * 2.5,
            life: 0.7 + Math.random() * 0.4,
          });
        }
        s.sparkles = s.sparkles.filter((sp) => {
          sp.life -= dt;
          return sp.life > 0;
        });

        // Collect Star Shards
        s.shardsLive.forEach((sh, i) => {
          if (!s.shardsTaken[i] && Math.hypot(s.px - sh.x, s.py - sh.y) < 38) {
            s.shardsTaken[i] = true;
            s.score += 150;
            playSound('coin');
            spawnBurst(sh.x, sh.y, '#fde047', 12);
          }
        });

        // Update 3-policy hazards
        s.hazards.forEach((h, i) => {
          const def = hazardDefs[i];
          const target = computeHazardTarget(def, s.time, i);
          h.vx *= Math.pow(0.08, dt);
          h.vy *= Math.pow(0.08, dt);
          h.x += (target.x - h.x) * Math.min(1, dt * 2.2) + h.vx * dt;
          h.y += (target.y - h.y) * Math.min(1, dt * 2.2) + h.vy * dt;

          if (def.kind === 'vortex') {
            const vPhase = getVortexPhase(s.time, def.phase ?? 0);
            if (vPhase.mode === 'pull') {
              const dx = h.x - s.px;
              const dy = h.y - s.py;
              const dist = Math.hypot(dx, dy);
              if (dist < 220 && dist > 18) {
                s.vx += (dx / dist) * 520 * dt;
                s.vy += (dy / dist) * 520 * dt;
              }
            }
          }

          if (s.invuln <= 0 && Math.hypot(s.px - h.x, s.py - h.y) < h.r + 20) {
            s.hp -= 1;
            s.invuln = 1.4;
            s.shake = 8;
            const ang = Math.atan2(s.py - h.y, s.px - h.x);
            s.vx = Math.cos(ang) * 300;
            s.vy = Math.sin(ang) * 300;
            playSound('hit');
            spawnBurst(s.px, s.py, '#fb7185', 14);
            if (s.hp <= 0) {
              if (openWorld) {
                s.hp = 3;
                s.px = 200;
                s.py = 300;
                s.invuln = 1.8;
                showBanner(isAr ? 'أُعيد شحن الإسطرلاب في قبة الشفق!' : 'Astrolabe Ship Restored at Dawn Nebula!', 1800);
              } else {
                setMode('lost');
              }
            }
          }
        });

        // Open World Observatories or Stage Portal
        if (openWorld) {
          AV_OW_OBSERVATORIES.forEach((obs, i) => {
            if (!s.obsLit[i] && Math.hypot(s.px - obs.x, s.py - obs.y) < 56) {
              s.obsLit[i] = true;
              s.hp = 3;
              s.score += 340;
              playSound('success');
              spawnBurst(obs.x, obs.y, '#5eead4', 24);
              const litCount = s.obsLit.filter(Boolean).length;
              setProgress((prev) => {
                const next = { ...prev, observatoriesLit: Math.max(prev.observatoriesLit, litCount) };
                saveProgress(next);
                return next;
              });
              triggerFactRef.current();
              if (litCount === AV_OW_OBSERVATORIES.length && !awardedRef.current) {
                awardedRef.current = true;
                addXp(1000);
                showBanner(isAr ? 'أضأت جميع المراصد الفلكية الستة! +1000 XP!' : 'All 6 Cosmic Observatories Lit! +1000 XP!', 3500);
              }
            }
          });
        } else if (Math.hypot(s.px - lvl.exit.x, s.py - lvl.exit.y) < 56) {
          const got = s.shardsTaken.filter(Boolean).length;
          const total = s.shardsLive.length;
          const stars = got === total && s.hp >= 2 ? 3 : got >= Math.ceil(total * 0.6) ? 2 : 1;
          const isFinal = lvl.id === AV_LEVELS.length;
          setEarnedStars(stars);
          playSound('success');
          addXp(lvl.xp);
          setProgress((prev) => {
            const next: VoyagerProgress = {
              ...prev,
              stars: { ...prev.stars, [lvl.id]: Math.max(prev.stars[lvl.id] || 0, stars) },
              bestScore: { ...prev.bestScore, [lvl.id]: Math.max(prev.bestScore[lvl.id] || 0, s.score) },
              openWorldUnlocked: prev.openWorldUnlocked || isFinal,
            };
            saveProgress(next);
            return next;
          });
          triggerFactRef.current();
          if (isFinal) {
            resetStage(levelIdxRef.current, true);
            return;
          } else {
            setMode('won');
          }
        }

        s.particles = s.particles.filter((pt) => {
          pt.life -= dt;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          return pt.life > 0;
        });

        const tcx = Math.max(0, Math.min(worldW - CW, s.px - CW / 2));
        const tcy = Math.max(0, Math.min(worldH - CH, s.py - CH / 2));
        s.camX += (tcx - s.camX) * Math.min(1, dt * 6);
        s.camY += (tcy - s.camY) * Math.min(1, dt * 6);

        hudTimer += dt;
        if (hudTimer > 0.18) {
          hudTimer = 0;
          setHud({
            score: s.score,
            hp: s.hp,
            shards: s.shardsTaken.filter(Boolean).length,
            totalShards: s.shardsLive.length,
            pulseReady: s.pulseCd <= 0 ? 1 : 1 - s.pulseCd / 1.15,
            observatories: s.obsLit.filter(Boolean).length,
            totalObservatories: AV_OW_OBSERVATORIES.length,
            biome: curBiome,
          });
        }
      }

      // --- DRAW ---
      const shx = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
      const shy = s.shake > 0 ? (Math.random() - 0.5) * s.shake : 0;
      ctx.save();
      ctx.translate(shx, shy);

      // Deep cosmos gradient
      const bg = ctx.createLinearGradient(0, 0, 0, CH);
      bg.addColorStop(0, pal.top);
      bg.addColorStop(0.55, pal.mid);
      bg.addColorStop(1, pal.deep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CW, CH);

      // Parallax background starfield (non-linear prime scatter across sky)
      for (let i = 0; i < 72; i++) {
        const baseX = (i * 7919 + i * i * 137) % CW;
        const sx = ((baseX - s.camX * (0.14 + (i % 3) * 0.08)) % CW + CW) % CW;
        const sy = (i * 3571 + i * i * 251) % CH;
        ctx.fillStyle = i % 5 === 0 ? 'rgba(253,224,71,0.82)' : 'rgba(226,232,240,0.65)';
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) * 0.7 + 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cosmic nebula ribbons
      ctx.fillStyle = pal.glow;
      for (let i = 0; i < 4; i++) {
        const rx = 180 + i * 240 + Math.sin(s.time * 0.6 + i) * 35;
        ctx.beginPath();
        ctx.ellipse(rx, 260 + Math.cos(i) * 90, 140, 75, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(-s.camX, -s.camY);

      // Open World Observatories or Level Portal
      if (openWorld) {
        AV_OW_OBSERVATORIES.forEach((obs, i) => {
          const lit = s.obsLit[i];
          ctx.save();
          ctx.translate(obs.x, obs.y);
          ctx.strokeStyle = lit ? '#fde047' : '#94a3b8';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, 34, Math.PI, 0);
          ctx.stroke();
          ctx.fillStyle = lit ? '#38bdf8' : '#334155';
          ctx.beginPath();
          ctx.arc(0, 4, 15, 0, Math.PI * 2);
          ctx.fill();
          if (lit) {
            const sg = ctx.createRadialGradient(0, 4, 6, 0, 4, 70);
            sg.addColorStop(0, 'rgba(56,189,248,0.65)');
            sg.addColorStop(1, 'rgba(56,189,248,0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(0, 4, 70, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        });
      } else {
        ctx.save();
        ctx.translate(lvl.exit.x, lvl.exit.y);
        const eg = ctx.createRadialGradient(0, 0, 8, 0, 0, 68);
        eg.addColorStop(0, 'rgba(253,224,71,0.8)');
        eg.addColorStop(1, 'rgba(253,224,71,0)');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw orbit dashed paths for orbiting mines so players read trajectory
      hazardDefs.forEach((def) => {
        if (def.kind === 'orbit') {
          ctx.save();
          ctx.strokeStyle = 'rgba(251,191,36,0.22)';
          ctx.setLineDash([6, 6]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(def.x, def.y, def.orbitR ?? 80, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(253,224,71,0.45)';
          ctx.beginPath();
          ctx.arc(def.x, def.y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Starlight Shards
      s.shardsLive.forEach((sh, i) => {
        if (s.shardsTaken[i]) return;
        const sy = sh.y + Math.sin(s.time * 3 + i) * 5;
        ctx.save();
        ctx.translate(sh.x, sy);
        const pg = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
        pg.addColorStop(0, 'rgba(254,240,138,0.9)');
        pg.addColorStop(1, 'rgba(254,240,138,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        // 4-point star diamond
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(4.5, -4.5);
        ctx.lineTo(13, 0);
        ctx.lineTo(4.5, 4.5);
        ctx.lineTo(0, 13);
        ctx.lineTo(-4.5, 4.5);
        ctx.lineTo(-13, 0);
        ctx.lineTo(-4.5, -4.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // 3-Mode Cosmic Hazards
      s.hazards.forEach((h, i) => {
        const def = hazardDefs[i];
        ctx.save();
        ctx.translate(h.x, h.y);
        if (def.kind === 'vortex') {
          const vp = getVortexPhase(s.time, def.phase ?? 0);
          const ringColor = vp.mode === 'pull' ? 'rgba(244,63,94,0.85)' : vp.mode === 'telegraph' ? 'rgba(251,191,36,0.85)' : 'rgba(148,163,184,0.45)';
          const pullRad = vp.mode === 'pull' ? 140 : vp.mode === 'telegraph' ? 88 : 50;
          ctx.strokeStyle = ringColor;
          ctx.lineWidth = vp.mode === 'pull' ? 3 : 2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, pullRad, s.time * 2, s.time * 2 + Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.rotate(s.time * (vp.mode === 'pull' ? 4.5 : 1.5));
          ctx.fillStyle = vp.mode === 'pull' ? '#be123c' : '#312e81';
          ctx.strokeStyle = ringColor;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, h.r - 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.rotate(s.time * (def.kind === 'orbit' ? 1.8 : 0.7));
          ctx.strokeStyle = def.kind === 'orbit' ? '#fbbf24' : '#fb7185';
          ctx.lineWidth = 3;
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (h.r - 4), Math.sin(a) * (h.r - 4));
            ctx.lineTo(Math.cos(a) * (h.r + 7), Math.sin(a) * (h.r + 7));
            ctx.stroke();
          }
          ctx.fillStyle = '#1e293b';
          ctx.strokeStyle = def.kind === 'orbit' ? '#fde68a' : '#fda4af';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, h.r - 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = def.kind === 'orbit' ? '#fbbf24' : '#fb7185';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // Dual Star Magnet Pulse Wave
      if (s.pulseWave > 0) {
        const radius = (1 - s.pulseWave) * 260;
        ctx.strokeStyle = `rgba(94,234,212,${s.pulseWave})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(s.px, s.py, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(253,224,71,${s.pulseWave * 0.75})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(s.px, s.py, radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sparkles
      for (const sp of s.sparkles) {
        ctx.globalAlpha = Math.max(0, sp.life);
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Astrolabe Ship
      if (s.invuln <= 0 || Math.floor(s.time * 16) % 2 === 0) {
        drawAstrolabeCraft(ctx, s.px, s.py, s.vx, s.vy, s.facing, s.time, s.pulseWave > 0.2);
      }

      // Burst particles
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life * 2);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      ctx.restore();

      // Open World Minimap
      if (openWorld) {
        const mw = 132;
        const mh = 76;
        const mx = CW - mw - 16;
        const my = 16;
        ctx.fillStyle = 'rgba(5,16,30,0.75)';
        ctx.strokeStyle = 'rgba(56,189,248,0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(mx, my, mw, mh, 8);
        ctx.fill();
        ctx.stroke();
        AV_OW_OBSERVATORIES.forEach((obs, i) => {
          ctx.fillStyle = s.obsLit[i] ? '#fde047' : '#64748b';
          ctx.beginPath();
          ctx.arc(mx + (obs.x / AV_OW_W) * mw, my + (obs.y / AV_OW_H) * mh, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(mx + (s.px / AV_OW_W) * mw, my + (s.py / AV_OW_H) * mh, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAr, addXp, resetStage, showBanner]);

  const lvl = AV_LEVELS[levelIdx];
  const clearedCount = Object.keys(progress.stars).length;

  return (
    <div className="min-h-screen bg-[#060d24] text-white flex flex-col" dir={isAr ? 'rtl' : 'ltr'}>
      <header className="relative z-30 border-b border-sky-400/25 bg-[#04091b]/95">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => { playSound('click'); navigate('/'); }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer shrink-0"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={16} />
              <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#f59e0b] text-[#051026] flex items-center justify-center shadow-lg shrink-0">
                <Icon name="explore" size={18} />
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-extrabold text-sm sm:text-base leading-none text-sky-300 truncate">
                  {isAr ? 'ربّان المجرة' : 'Astral Voyager'}
                </h1>
                <p className="text-[10px] sm:text-[11px] text-white/70 mt-0.5 truncate">
                  {isOpenWorld
                    ? isAr ? `العالم المفتوح · ${ASTRAL_BIOMES[hud.biome].nameAr}` : `Open World · ${ASTRAL_BIOMES[hud.biome].nameEn}`
                    : isAr ? `المرحلة ${lvl.id} · ${lvl.titleAr}` : `Stage ${lvl.id} · ${lvl.titleEn}`}
                </p>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 flex-wrap">
            {progress.openWorldUnlocked && (
              <button
                type="button"
                onClick={() => { playSound('click'); resetStage(levelIdx, !isOpenWorld); }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#fbbf24] text-[#051026] text-xs font-extrabold cursor-pointer"
              >
                {isOpenWorld ? (isAr ? 'المراحل' : 'Stages') : (isAr ? 'المجرة المفتوحة' : 'Open Cosmos')}
              </button>
            )}
            <button
              type="button"
              onClick={() => { playSound('click'); setMode('levels'); }}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
            >
              {isAr ? `المراحل (${clearedCount}/12)` : `Stages (${clearedCount}/12)`}
            </button>
            <button type="button" onClick={toggleSound} aria-label={soundEnabled ? (isAr ? 'كتم' : 'Mute') : (isAr ? 'صوت' : 'Sound')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer">
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={17} />
            </button>
            <button type="button" onClick={toggleLang} className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer">
              {isAr ? 'EN' : 'عربي'}
            </button>
          </div>

          <MobileMenuDropdown
            ariaLabel={isAr ? 'قائمة الخيارات' : 'Options Menu'}
            buttonClassName="bg-white/10 hover:bg-white/20 border-sky-400/35 text-sky-300"
            panelClassName="bg-[#091536]/95 border-sky-400/45 text-white"
          >
            {(close) => (
              <div className="space-y-2">
                {progress.openWorldUnlocked && (
                  <button
                    type="button"
                    onClick={() => { playSound('click'); resetStage(levelIdx, !isOpenWorld); close(); }}
                    className="w-full px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#fbbf24] text-[#051026] text-xs font-extrabold cursor-pointer"
                  >
                    {isOpenWorld ? (isAr ? 'المراحل' : 'Stages') : (isAr ? 'المجرة المفتوحة' : 'Open Cosmos')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { playSound('click'); setMode('levels'); close(); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-sky-400/20 border border-sky-400/40 text-sky-300 text-xs font-bold cursor-pointer"
                >
                  <Icon name="layers" size={16} />
                  <span>{isAr ? `المراحل (${clearedCount}/12)` : `Stages (${clearedCount}/12)`}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { playSound('click'); resetStage(levelIdx, isOpenWorld); close(); }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
                >
                  <Icon name="restart_alt" size={16} />
                  <span>{isAr ? 'إعادة المرحلة' : 'Reset Stage'}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { toggleSound(); playSound('click'); }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
                    <span>{soundEnabled ? (isAr ? 'الصوت' : 'Sound') : (isAr ? 'مكتوم' : 'Muted')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { toggleLang(); close(); }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold cursor-pointer"
                  >
                    <span>{isAr ? 'EN' : 'عربي'}</span>
                  </button>
                </div>
              </div>
            )}
          </MobileMenuDropdown>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-start md:justify-center p-2.5 sm:p-5 gap-2.5 sm:gap-3">
        <div className="w-full max-w-[960px] flex items-center justify-between gap-2 text-xs font-bold flex-wrap">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              {Array.from({ length: 3 }, (_, i) => (
                <Icon key={i} name="favorite" size={16} filled={i < hud.hp} className={i < hud.hp ? 'text-rose-400' : 'text-white/20'} />
              ))}
            </span>
            <span className="text-amber-200 font-mono">
              {isAr ? 'الشظايا' : 'Shards'}: {hud.shards}/{hud.totalShards}
            </span>
            {isOpenWorld && (
              <span className="text-sky-300 font-mono">
                {isAr ? 'المراصد' : 'Observatories'}: {hud.observatories}/{hud.totalObservatories}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white/80 font-mono">{hud.score} PTS</span>
            <span className={`font-mono ${hud.pulseReady >= 1 ? 'text-sky-300' : 'text-white/40'}`}>
              {isAr ? 'جذب Space' : 'Magnet Space'}
            </span>
          </div>
        </div>

        <div className="relative w-full max-w-[960px] aspect-[16/9] rounded-2xl overflow-hidden border-2 border-sky-400/35 shadow-2xl bg-[#04091b]">
          <canvas ref={canvasRef} data-testid="astral-canvas" width={CW} height={CH} className="w-full h-full block" />
          {worldBanner && (
            <div className="pointer-events-none absolute top-4 inset-x-0 flex justify-center z-20 px-4">
              <div className="px-4 py-1.5 rounded-xl bg-[#04091b]/90 border border-sky-400/55 text-sky-300 text-xs sm:text-sm font-extrabold shadow-lg">
                {worldBanner}
              </div>
            </div>
          )}

          {mode === 'won' && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-4 z-30">
              <div className="bg-[#091536] border-2 border-sky-400/65 rounded-3xl p-6 text-center max-w-sm w-full space-y-3 shadow-2xl">
                <h2 className="font-display text-2xl font-extrabold text-sky-300">
                  {isAr ? 'تم عبور المدار بنجاح!' : 'Orbit Cleared!'}
                </h2>
                <div className="flex justify-center gap-1.5">
                  {[1, 2, 3].map((st) => (
                    <Icon key={st} name="star" size={28} filled={st <= earnedStars} className={st <= earnedStars ? 'text-[#fbbf24]' : 'text-white/20'} />
                  ))}
                </div>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => resetStage(levelIdx, false)}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                  >
                    {isAr ? 'إعادة' : 'Replay'}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetStage(Math.min(AV_LEVELS.length - 1, levelIdx + 1), false)}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#fbbf24] text-[#051026] text-xs font-extrabold cursor-pointer"
                  >
                    {isAr ? 'المرحلة التالية' : 'Next Stage'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {mode === 'lost' && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center p-4 z-30">
              <div className="bg-[#1b1224] border-2 border-rose-400/50 rounded-3xl p-6 text-center max-w-sm w-full space-y-3 shadow-2xl">
                <h2 className="font-display text-2xl font-extrabold text-rose-300">
                  {isAr ? 'تضرّر درع السفينة!' : 'Hull Shield Breached!'}
                </h2>
                <button
                  type="button"
                  onClick={() => resetStage(levelIdx, false)}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#38bdf8] to-[#fbbf24] text-[#051026] text-sm font-extrabold cursor-pointer"
                >
                  {isAr ? 'أعد الرحلة' : 'Retry Voyage'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Phone & Tablet Joystick + Star Magnet Pulse */}
        <div className="flex lg:hidden w-full max-w-[960px] items-center justify-between gap-4 pt-1 px-2" dir="ltr">
          <VirtualJoystick
            onChange={handleJoystick}
            accent="teal"
            size={112}
            ariaLabel={isAr ? 'عصا توجيه السفينة' : 'Ship Joystick'}
          />
          <button
            type="button"
            onPointerDown={() => { inputRef.current.pulse = true; }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-sky-400/35 to-amber-500/45 border-2 border-sky-300 text-sky-100 font-extrabold text-xs flex flex-col items-center justify-center gap-1 shadow-[0_0_24px_rgba(56,189,248,0.35)] active:scale-95 cursor-pointer touch-none select-none shrink-0"
          >
            <Icon name="auto_awesome" size={24} />
            <span>{isAr ? 'نبضة الجذب' : 'Magnet'}</span>
          </button>
        </div>

        {/* Desktop Controls */}
        <div className="hidden lg:flex w-full max-w-[960px] items-center justify-between gap-2" dir="ltr">
          <div className="flex items-center gap-1.5">
            <button type="button" aria-label="Left" onPointerDown={() => { inputRef.current.left = true; }} onPointerUp={() => { inputRef.current.left = false; }} onPointerLeave={() => { inputRef.current.left = false; }} onPointerCancel={() => { inputRef.current.left = false; }} className="w-11 h-11 rounded-xl bg-white/10 active:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer">
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex flex-col gap-1">
              <button type="button" aria-label="Up" onPointerDown={() => { inputRef.current.up = true; }} onPointerUp={() => { inputRef.current.up = false; }} onPointerLeave={() => { inputRef.current.up = false; }} onPointerCancel={() => { inputRef.current.up = false; }} className="w-11 h-9 rounded-lg bg-white/10 active:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer">
                <Icon name="arrow_upward" size={18} />
              </button>
              <button type="button" aria-label="Down" onPointerDown={() => { inputRef.current.down = true; }} onPointerUp={() => { inputRef.current.down = false; }} onPointerLeave={() => { inputRef.current.down = false; }} onPointerCancel={() => { inputRef.current.down = false; }} className="w-11 h-9 rounded-lg bg-white/10 active:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer">
                <Icon name="arrow_downward" size={18} />
              </button>
            </div>
            <button type="button" aria-label="Right" onPointerDown={() => { inputRef.current.right = true; }} onPointerUp={() => { inputRef.current.right = false; }} onPointerLeave={() => { inputRef.current.right = false; }} onPointerCancel={() => { inputRef.current.right = false; }} className="w-11 h-11 rounded-xl bg-white/10 active:bg-white/25 border border-white/15 flex items-center justify-center cursor-pointer">
              <Icon name="arrow_forward" size={20} />
            </button>
          </div>
          <p className="text-xs text-white/65">
            {isAr
              ? 'الأسهم / WASD للتحليق الحر · Space نبضة جذب للنجوم ودفع الألغام'
              : 'Arrows / WASD Free Flight · Space Star Magnet Pull & Repel'}
          </p>
          <button
            type="button"
            onPointerDown={() => { inputRef.current.pulse = true; }}
            className="px-5 h-12 rounded-xl bg-sky-400/20 border border-sky-400/55 text-sky-300 text-xs font-extrabold cursor-pointer"
          >
            {isAr ? 'نبضة الجذب' : 'Magnet'}
          </button>
        </div>
      </main>

      {mode === 'levels' && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#091536] border border-sky-400/35 rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-sky-300">
                {isAr ? 'مراحل ربّان المجرة (12)' : 'Astral Voyager Stages (12)'}
              </h2>
              <button type="button" onClick={() => setMode('playing')} aria-label={isAr ? 'إغلاق' : 'Close'} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {AV_LEVELS.map((l, idx) => {
                const st = progress.stars[l.id] || 0;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => { playSound('click'); resetStage(idx, false); }}
                    className={`p-3 rounded-2xl border text-center cursor-pointer transition-all hover:scale-105 ${
                      idx === levelIdx && !isOpenWorld ? 'bg-sky-400/25 border-sky-400 text-sky-300' : st > 0 ? 'bg-amber-400/15 border-amber-400/40' : 'bg-white/5 border-white/15'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{isAr ? `مرحلة ${l.id}` : `Stage ${l.id}`}</div>
                    <div className="text-[11px] opacity-80 truncate">{isAr ? l.titleAr : l.titleEn}</div>
                    <div className="flex justify-center gap-0.5 mt-1">
                      {[1, 2, 3].map((k) => (
                        <Icon key={k} name="star" size={13} filled={k <= st} className={k <= st ? 'text-[#fbbf24]' : 'text-white/20'} />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {factModal}
    </div>
  );
};
