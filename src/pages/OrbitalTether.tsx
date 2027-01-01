/**
 * Integration Guide (نور وقلم / Games Portal):
 * 1. Register RoutePath `'/orbital-tether'` in `src/context/AppContext.tsx`.
 * 2. Map `case '/orbital-tether': return <OrbitalTether />;` inside `src/App.tsx`.
 * 3. Add a portal card in `HUB_CARDS` (`src/data/hubCards.ts`) pointing to `route: '/orbital-tether'`.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { StageDrawerModal } from '../components/StageDrawerModal';
import { FullscreenButton } from '../components/FullscreenButton';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import type { JoystickOutput } from '../utils/mobileControls';
import { CARD_OPTIMIZED_WIDTHS, optimizedWebpSrcSet } from '../utils/responsiveImages';
import {
  computeViewportTransform,
  createProceduralAudio,
  getCanvas2D,
  observeElementResize,
  spreadLogicalY,
  unspreadLogicalY,
  useCompactLandscape,
  useGameFullscreen,
  usePhoneLandscape,
  useTouchDevice,
} from '../utils/deviceGameHelpers';
import {
  type GameCampaignProgress,
  drawAstrolabeRing,
  drawCanvasBossBar,
  drawGeometricLattice,
  drawKhatamStar,
  drawRadialGlow,
  drawWorldMinimap,
  loadCampaignProgress,
  saveCampaignProgress,
} from '../utils/geometricArt';
import {
  type AsteroidNode,
  type CargoNode,
  ORBITAL_CHAPTER_THEMES,
  ORBITAL_CHAPTER_TITLES,
  ORBITAL_OPEN_WORLD_LANDMARKS,
  ORBITAL_STAGES,
  ORBITAL_WORLD_H,
  ORBITAL_WORLD_W,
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

interface BossState {
  nameAr: string;
  nameEn: string;
  baseY: number;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  moveAmpY: number;
  moveSpeed: number;
  flash: number;
  defeated: boolean;
}

const LOGICAL_W = 960;
const LOGICAL_H = 540;
const PROGRESS_KEY = 'noor_orbital_tether_progress_v2';
const COVER_ART = '/src/assets/images/orbital_tether_card_1798403437802.jpg';
const COVER_WEBP_SRCSET = optimizedWebpSrcSet(COVER_ART, CARD_OPTIMIZED_WIDTHS);

export const OrbitalTether: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, routeParams, navigate, addXp } = useApp();
  const isAr = lang === 'ar';
  const { triggerFact, factModal } = useIslamicFactPopup(lang);
  const triggerFactRef = useRef(triggerFact);
  triggerFactRef.current = triggerFact;
  const autostart = routeParams.get('autostart') === '1';
  const isTouch = useTouchDevice();
  const isCompactLandscape = useCompactLandscape();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();

  const audioRef = useRef(createProceduralAudio());
  const isMutedRef = useRef(!soundEnabled);
  isMutedRef.current = !soundEnabled;

  const [progress, setProgress] = useState<GameCampaignProgress>(() => loadCampaignProgress(PROGRESS_KEY));
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const [phase, setPhase] = useState<Phase>(() => (autostart ? 'playing' : 'title'));
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;

  const [isOpenWorld, setIsOpenWorld] = useState(false);
  const openWorldRef = useRef(false);
  openWorldRef.current = isOpenWorld;

  const [stageIdx, setStageIdx] = useState(0);
  const stageIdxRef = useRef(0);

  const [stagePickerOpen, setStagePickerOpen] = useState(false);
  const isCanvasVisible = phase !== 'title';

  const [hud, setHud] = useState({
    score: 0,
    best: progress.bestScore,
    shield: 100,
    delivered: 0,
    totalCargo: 1,
    chainCount: 0,
    tensionPct: 0,
    noHitBonus: true,
    owDone: progress.openWorldLandmarks.length,
    bossHp: 0,
    bossMaxHp: 0,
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
    boss: null as BossState | null,
    station: { x: 790, y: 270, radius: 52 },
    bonusGate: null as { x: number; y: number; radius: number } | null,
    owDelivered: {} as Record<number, number>,
    owCompleted: new Set<number>(),
    cam: { x: 0, y: 0 },
    score: 0,
    collisions: 0,
    hitstop: 0,
    shake: 0,
    maxTension: 0,
    nextCargoId: 100,
    keys: new Set<string>(),
    joyMove: { nx: 0, ny: 0 },
    joyAim: { active: false, nx: 0, ny: 0 },
    reeling: false,
    stars: Array.from({ length: 85 }, (_, i) => ({
      x: (i * 7919 + i * i * 137) % ORBITAL_WORLD_W,
      y: (i * 3571 + i * 293) % ORBITAL_WORLD_H,
      r: (i % 3) * 0.7 + 0.9,
      alpha: 0.25 + (i % 5) * 0.14,
      layer: i % 3 === 0 ? 0.45 : i % 2 === 0 ? 0.7 : 0.95,
    })),
    particles: Array.from({ length: 90 }, (): SpaceParticle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#38bdf8',
    })),
    lastHudSync: 0,
  });

  const persistProgress = useCallback((updater: (prev: GameCampaignProgress) => GameCampaignProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveCampaignProgress(PROGRESS_KEY, next);
      progressRef.current = next;
      return next;
    });
  }, []);

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 12, speed = 150) => {
    const pool = simRef.current.particles;
    let spawned = 0;
    for (let i = 0; i < pool.length && spawned < count; i++) {
      const p = pool[i];
      if (!p.active) {
        const a = Math.random() * Math.PI * 2;
        const sp = 35 + Math.random() * speed;
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(a) * sp;
        p.vy = Math.sin(a) * sp;
        p.life = 0;
        p.maxLife = 0.28 + Math.random() * 0.36;
        p.size = 2 + Math.random() * 3.4;
        p.color = color;
        spawned++;
      }
    }
  }, []);

  const loadStage = useCallback(
    (idx: number, resetScore = false) => {
      const safeIdx = ((idx % ORBITAL_STAGES.length) + ORBITAL_STAGES.length) % ORBITAL_STAGES.length;
      const def = ORBITAL_STAGES[safeIdx];
      setIsOpenWorld(false);
      openWorldRef.current = false;
      setStageIdx(safeIdx);
      stageIdxRef.current = safeIdx;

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
      s.cargos = def.cargos.map((c, i) => createCargoNode(i + 1, c.kind, c.x, c.y, c.signalSec));
      s.towedIds = [];
      s.asteroids = def.asteroids.map((a, i) => ({
        id: i + 1,
        x: a.x,
        y: a.y,
        vx: a.vx ?? 0,
        vy: a.vy ?? 0,
        radius: a.radius,
        smashable: a.smashable !== false,
        broken: false,
        rot: i * 1.1,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.4 + (i % 3) * 0.25),
      }));
      s.boss = def.boss
        ? {
            nameAr: def.boss.nameAr,
            nameEn: def.boss.nameEn,
            baseY: def.boss.y,
            x: def.boss.x,
            y: def.boss.y,
            radius: def.boss.radius,
            hp: def.boss.hp,
            maxHp: def.boss.hp,
            moveAmpY: def.boss.moveAmpY,
            moveSpeed: def.boss.moveSpeed,
            flash: 0,
            defeated: false,
          }
        : null;
      s.station = { ...def.station };
      s.bonusGate = def.bonusGate ? { ...def.bonusGate } : null;
      s.cam = { x: 0, y: 0 };
      if (resetScore) s.score = 0;
      s.collisions = 0;
      s.hitstop = 0;
      s.shake = 0;
      s.maxTension = 0;
      s.reeling = false;

      setBannerText(
        safeIdx === 0
          ? isAr
            ? `${def.titleAr} — ${def.subAr}`
            : `${def.titleEn} — ${def.subEn}`
          : '',
      );
      setHud({
        score: s.score,
        best: progressRef.current.bestScore,
        shield: 100,
        delivered: 0,
        totalCargo: s.cargos.length,
        chainCount: 0,
        tensionPct: 0,
        noHitBonus: true,
        owDone: progressRef.current.openWorldLandmarks.length,
        bossHp: s.boss ? s.boss.hp : 0,
        bossMaxHp: s.boss ? s.boss.maxHp : 0,
      });
      setPhase('playing');
      phaseRef.current = 'playing';
    },
    [isAr],
  );

  const enterOpenWorld = useCallback(() => {
    setIsOpenWorld(true);
    openWorldRef.current = true;
    const s = simRef.current;
    s.ship = {
      x: ORBITAL_WORLD_W / 2,
      y: ORBITAL_WORLD_H / 2,
      vx: 0,
      vy: 0,
      angle: 0,
      shield: 100,
      radius: 18,
      invuln: 0,
    };
    s.aimAngle = 0;
    s.hook = { active: false, returning: false, x: s.ship.x, y: s.ship.y, vx: 0, vy: 0 };
    s.towedIds = [];
    s.boss = null;
    s.bonusGate = null;
    s.owDelivered = {};
    s.owCompleted = new Set(progressRef.current.openWorldLandmarks);
    s.collisions = 0;
    s.score = 0;
    s.maxTension = 0;
    s.reeling = false;

    const cargos: CargoNode[] = [];
    let cid = 1;
    ORBITAL_OPEN_WORLD_LANDMARKS.forEach((lm, idx) => {
      const angles = [idx * 0.7, idx * 0.7 + 2.1, idx * 0.7 + 4.1];
      angles.forEach((a, k) => {
        const dist = 220 + k * 75;
        const kind = k === 0 ? 'light' : k === 1 ? 'heavy' : 'satellite';
        cargos.push(
          createCargoNode(
            cid++,
            kind,
            Math.max(120, Math.min(ORBITAL_WORLD_W - 120, lm.x + Math.cos(a) * dist)),
            Math.max(120, Math.min(ORBITAL_WORLD_H - 120, lm.y + Math.sin(a) * dist)),
            undefined,
          ),
        );
      });
    });
    s.cargos = cargos;
    s.nextCargoId = cid + 10;

    s.asteroids = Array.from({ length: 18 }, (_, i) => ({
      id: i + 1,
      x: 260 + ((i * 521) % (ORBITAL_WORLD_W - 520)),
      y: 220 + ((i * 383) % (ORBITAL_WORLD_H - 440)),
      vx: i % 3 === 0 ? (i % 2 === 0 ? 38 : -38) : 0,
      vy: i % 3 === 1 ? (i % 2 === 0 ? 40 : -40) : 0,
      radius: 24 + (i % 4) * 7,
      smashable: i % 3 !== 0,
      broken: false,
      rot: i * 0.9,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.3 + (i % 3) * 0.18),
    }));

    s.cam = {
      x: s.ship.x - LOGICAL_W / 2,
      y: s.ship.y - LOGICAL_H / 2,
    };

    setBannerText(
      isAr
        ? 'العالم المداري المفتوح — استكشف المحطات الست ووصّل الشحنات بحرية!'
        : 'Open World Sector — Explore all 6 waystations and deliver cargo freely!',
    );
    setHud({
      score: 0,
      best: progressRef.current.openWorldBest,
      shield: 100,
      delivered: 0,
      totalCargo: cargos.length,
      chainCount: 0,
      tensionPct: 0,
      noHitBonus: true,
      owDone: s.owCompleted.size,
      bossHp: 0,
      bossMaxHp: 0,
    });
    setPhase('playing');
    phaseRef.current = 'playing';
  }, [isAr]);

  const fireOrReelHook = useCallback(() => {
    const s = simRef.current;
    if (phaseRef.current !== 'playing') return;
    if (s.towedIds.length > 0) s.reeling = true;
    if (!s.hook.active && !s.hook.returning) {
      if (!s.joyAim.active) {
        let bestDist = 340;
        let bestCargo: CargoNode | null = null;
        for (const c of s.cargos) {
          if (c.delivered || s.towedIds.includes(c.id)) continue;
          const d = Math.hypot(c.x - s.ship.x, c.y - s.ship.y);
          if (d < bestDist) {
            bestDist = d;
            bestCargo = c;
          }
        }
        if (bestCargo) {
          s.aimAngle = Math.atan2(bestCargo.y - s.ship.y, bestCargo.x - s.ship.x);
        }
      }
      s.hook.active = true;
      s.hook.returning = false;
      s.hook.x = s.ship.x + Math.cos(s.aimAngle) * 20;
      s.hook.y = s.ship.y + Math.sin(s.aimAngle) * 20;
      s.hook.vx = Math.cos(s.aimAngle) * 690;
      s.hook.vy = Math.sin(s.aimAngle) * 690;
      audioRef.current.tone(isMutedRef.current, 520, 0.08, 'triangle', 0.07);
    }
  }, []);

  const triggerSlingshot = useCallback(() => {
    const s = simRef.current;
    if (phaseRef.current !== 'playing' || s.towedIds.length === 0) return;
    for (const id of s.towedIds) {
      const cargo = s.cargos.find((c) => c.id === id && !c.delivered);
      if (cargo) {
        const imp = computeSlingshotImpulse(s.ship, cargo, s.aimAngle);
        cargo.vx = imp.vx;
        cargo.vy = imp.vy;
        cargo.flungTimer = 2.6;
        spawnBurst(cargo.x, cargo.y, '#fbbf24', 10, 130);
      }
    }
    s.towedIds = [];
    s.reeling = false;
    s.shake = Math.max(s.shake, 5);
    audioRef.current.tone(isMutedRef.current, 760, 0.14, 'sawtooth', 0.06);
  }, [spawnBurst]);

  useEffect(() => {
    if (autostart) loadStage(0, true);
  }, [autostart, loadStage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      simRef.current.keys.add(e.code);

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (phaseRef.current === 'playing') setPhase('paused');
        else if (phaseRef.current === 'paused') setPhase('playing');
      }
      if (e.code === 'KeyR' && (phaseRef.current === 'playing' || phaseRef.current === 'gameover')) {
        if (openWorldRef.current) enterOpenWorld();
        else loadStage(stageIdxRef.current, false);
      }
      if (e.code === 'Space' || e.code === 'KeyE') {
        if (simRef.current.towedIds.length > 0) triggerSlingshot();
        else fireOrReelHook();
      }
      if (e.code === 'KeyF') fireOrReelHook();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.code);
      if (e.code === 'KeyF') simRef.current.reeling = false;
    };
    const onBlur = () => {
      simRef.current.keys.clear();
      simRef.current.reeling = false;
    };
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [enterOpenWorld, fireOrReelHook, loadStage, triggerSlingshot]);

  // Canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = canvasWrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = getCanvas2D(canvas);
    if (!ctx) return;

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    const stopObservingResize = observeElementResize(wrap, syncSize);
    syncSize();

    let rafId = 0;
    let lastTime = performance.now();

    const deliverCargo = (cargo: CargoNode, isBonusGate: boolean, landmarkId?: number) => {
      if (cargo.delivered) return;
      const s = simRef.current;
      const openWorld = openWorldRef.current;
      cargo.delivered = true;
      const idx = s.towedIds.indexOf(cargo.id);
      if (idx !== -1) s.towedIds.splice(idx, 1);

      const chainLen = Math.max(1, s.towedIds.length + 1);
      const pts = scoreCargoDelivery(cargo.kind, chainLen, cargo.flungTimer > 0, isBonusGate);
      s.score += pts;
      spawnBurst(cargo.x, cargo.y, isBonusGate ? '#fde047' : '#34d399', 18, 200);
      audioRef.current.tone(isMutedRef.current, isBonusGate ? 880 : 620, 0.14, 'triangle', 0.08);

      if (openWorld && landmarkId) {
        s.owDelivered[landmarkId] = (s.owDelivered[landmarkId] ?? 0) + 1;
        const lm = ORBITAL_OPEN_WORLD_LANDMARKS.find((item) => item.id === landmarkId);
        if (lm && s.owDelivered[landmarkId] >= lm.quota && !s.owCompleted.has(lm.id)) {
          s.owCompleted.add(lm.id);
          s.score += 350;
          audioRef.current.tone(isMutedRef.current, 980, 0.24, 'triangle', 0.1);
          spawnBurst(lm.x, lm.y, '#fbbf24', 28, 240);
          persistProgress((prev) => ({
            ...prev,
            openWorldLandmarks: Array.from(new Set([...prev.openWorldLandmarks, lm.id])),
            openWorldBest: Math.max(prev.openWorldBest, s.score),
          }));
          triggerFactRef.current();
        } else {
          persistProgress((prev) => ({
            ...prev,
            openWorldBest: Math.max(prev.openWorldBest, s.score),
          }));
        }
        // Respawn a drifting cargo pod nearby so Open World never runs empty
        setTimeout(() => {
          if (!openWorldRef.current) return;
          const ang = Math.random() * Math.PI * 2;
          const rx = Math.max(140, Math.min(ORBITAL_WORLD_W - 140, cargo.x + Math.cos(ang) * 280));
          const ry = Math.max(140, Math.min(ORBITAL_WORLD_H - 140, cargo.y + Math.sin(ang) * 280));
          simRef.current.cargos.push(
            createCargoNode(simRef.current.nextCargoId++, cargo.kind, rx, ry, undefined),
          );
        }, 1200);
      }
    };

    const tick = (now: number) => {
      syncSize();
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const tSec = now * 0.001;
      const s = simRef.current;
      const openWorld = openWorldRef.current;
      const worldW = openWorld ? ORBITAL_WORLD_W : LOGICAL_W;
      const worldH = openWorld ? ORBITAL_WORLD_H : LOGICAL_H;
      const stageDef = ORBITAL_STAGES[stageIdxRef.current % ORBITAL_STAGES.length];
      const theme = openWorld
        ? ORBITAL_CHAPTER_THEMES[2]
        : ORBITAL_CHAPTER_THEMES[(stageDef.chapter - 1) % ORBITAL_CHAPTER_THEMES.length];

      if (phaseRef.current === 'playing') {
        if (s.hitstop > 0) {
          s.hitstop = Math.max(0, s.hitstop - rawDt);
        } else {
          const dt = rawDt;

          // 1. Ship thrust & controls
          let ix = s.joyMove.nx;
          let iy = s.joyMove.ny;
          if (s.keys.has('KeyW') || s.keys.has('ArrowUp')) iy -= 1;
          if (s.keys.has('KeyS') || s.keys.has('ArrowDown')) iy += 1;
          if (s.keys.has('KeyA') || s.keys.has('ArrowLeft')) ix -= 1;
          if (s.keys.has('KeyD') || s.keys.has('ArrowRight')) ix += 1;
          const im = Math.hypot(ix, iy);
          if (im > 1) {
            ix /= im;
            iy /= im;
          }

          if (s.joyAim.active && Math.hypot(s.joyAim.nx, s.joyAim.ny) > 0.2) {
            s.aimAngle = Math.atan2(s.joyAim.ny, s.joyAim.nx);
          }

          const towedCargos = s.towedIds
            .map((id) => s.cargos.find((c) => c.id === id && !c.delivered))
            .filter((c): c is CargoNode => Boolean(c));
          const thrustMult = computeTowedThrustMultiplier(towedCargos);
          const accel = 580 * thrustMult;
          s.ship.vx += ix * accel * dt;
          s.ship.vy += iy * accel * dt;
          s.ship.vx *= Math.pow(0.28, dt);
          s.ship.vy *= Math.pow(0.28, dt);
          s.ship.x += s.ship.vx * dt;
          s.ship.y += s.ship.vy * dt;
          s.ship.x = Math.max(28, Math.min(worldW - 28, s.ship.x));
          s.ship.y = Math.max(28, Math.min(worldH - 28, s.ship.y));
          if (Math.hypot(s.ship.vx, s.ship.vy) > 16) {
            s.ship.angle = Math.atan2(s.ship.vy, s.ship.vx);
          }
          if (s.ship.invuln > 0) s.ship.invuln = Math.max(0, s.ship.invuln - dt);

          // 2. Smooth camera in Open World
          if (openWorld) {
            const tx = Math.max(0, Math.min(ORBITAL_WORLD_W - LOGICAL_W, s.ship.x - LOGICAL_W / 2));
            const ty = Math.max(0, Math.min(ORBITAL_WORLD_H - LOGICAL_H, s.ship.y - LOGICAL_H / 2));
            s.cam.x += (tx - s.cam.x) * Math.min(1, dt * 6);
            s.cam.y += (ty - s.cam.y) * Math.min(1, dt * 6);
          } else {
            s.cam.x = 0;
            s.cam.y = 0;
          }

          // 3. Hook projectile
          if (s.hook.active) {
            s.hook.x += s.hook.vx * dt;
            s.hook.y += s.hook.vy * dt;
            if (Math.hypot(s.hook.x - s.ship.x, s.hook.y - s.ship.y) > 265) {
              s.hook.active = false;
              s.hook.returning = true;
            }
            for (const c of s.cargos) {
              if (c.delivered || s.towedIds.includes(c.id)) continue;
              if (Math.hypot(s.hook.x - c.x, s.hook.y - c.y) <= c.radius + 16) {
                s.towedIds.push(c.id);
                s.hook.active = false;
                s.hook.returning = false;
                spawnBurst(c.x, c.y, '#67e8f9', 10, 90);
                audioRef.current.tone(isMutedRef.current, 420, 0.08, 'sine', 0.08);
                break;
              }
            }
          } else if (s.hook.returning) {
            const dx = s.ship.x - s.hook.x;
            const dy = s.ship.y - s.hook.y;
            const d = Math.hypot(dx, dy);
            if (d < 24) s.hook.returning = false;
            else {
              s.hook.x += (dx / d) * 780 * dt;
              s.hook.y += (dy / d) * 780 * dt;
            }
          }

          // 4. Boss motion
          if (s.boss && !s.boss.defeated) {
            s.boss.y = s.boss.baseY + Math.sin(tSec * s.boss.moveSpeed) * s.boss.moveAmpY;
            if (s.boss.flash > 0) s.boss.flash = Math.max(0, s.boss.flash - dt);
            if (
              s.ship.invuln <= 0 &&
              Math.hypot(s.ship.x - s.boss.x, s.ship.y - s.boss.y) < s.ship.radius + s.boss.radius
            ) {
              s.ship.shield = Math.max(0, s.ship.shield - 25);
              s.ship.invuln = 1.2;
              s.collisions++;
              s.shake = 9;
              const dx = s.ship.x - s.boss.x;
              const dy = s.ship.y - s.boss.y;
              const d = Math.max(1, Math.hypot(dx, dy));
              s.ship.vx = (dx / d) * 280;
              s.ship.vy = (dy / d) * 280;
              spawnBurst(s.ship.x, s.ship.y, '#fb7185', 14, 150);
              audioRef.current.tone(isMutedRef.current, 150, 0.16, 'sawtooth', 0.09);
            }
          }

          // 5. Pendulum tether links
          let peakTension = 0;
          let anchor = { x: s.ship.x, y: s.ship.y, vx: s.ship.vx, vy: s.ship.vy };
          const keepIds: number[] = [];
          for (const id of s.towedIds) {
            const cargo = s.cargos.find((c) => c.id === id && !c.delivered);
            if (!cargo) continue;
            const res = stepPendulumTetherLink(anchor, cargo, dt, worldW, worldH);
            if (s.reeling) {
              const rx = anchor.x - cargo.x;
              const ry = anchor.y - cargo.y;
              const rd = Math.max(1, Math.hypot(rx, ry));
              cargo.vx += (rx / rd) * 260 * dt;
              cargo.vy += (ry / rd) * 260 * dt;
            }
            peakTension = Math.max(peakTension, res.tension);
            if (res.snapped) {
              spawnBurst(cargo.x, cargo.y, '#fb7185', 12, 120);
              audioRef.current.tone(isMutedRef.current, 210, 0.14, 'square', 0.07);
              continue;
            }
            if (cargo.kind === 'satellite' && Math.hypot(cargo.x - s.ship.x, cargo.y - s.ship.y) < 130) {
              s.ship.shield = Math.min(100, s.ship.shield + 6 * dt);
            }
            anchor = { x: cargo.x, y: cargo.y, vx: cargo.vx, vy: cargo.vy };
            keepIds.push(id);
          }
          s.towedIds = keepIds;
          s.maxTension = peakTension;

          // 6. Cargo drift, boss hits, asteroid smashing, and station delivery
          for (const c of s.cargos) {
            if (c.delivered) continue;
            if (!s.towedIds.includes(c.id)) {
              c.x += c.vx * dt;
              c.y += c.vy * dt;
              c.vx *= Math.pow(0.45, dt);
              c.vy *= Math.pow(0.45, dt);
            }
            if (c.x < c.radius + 14) {
              c.x = c.radius + 14;
              c.vx = Math.abs(c.vx) * 0.7;
            } else if (c.x > worldW - c.radius - 14) {
              c.x = worldW - c.radius - 14;
              c.vx = -Math.abs(c.vx) * 0.7;
            }
            if (c.y < c.radius + 14) {
              c.y = c.radius + 14;
              c.vy = Math.abs(c.vy) * 0.7;
            } else if (c.y > worldH - c.radius - 14) {
              c.y = worldH - c.radius - 14;
              c.vy = -Math.abs(c.vy) * 0.7;
            }

            if (c.flungTimer > 0) c.flungTimer = Math.max(0, c.flungTimer - dt);
            if (c.kind === 'satellite' && c.signalTimer !== null && !openWorld) {
              c.signalTimer = Math.max(0, c.signalTimer - dt);
              if (c.signalTimer <= 0) {
                setPhase('gameover');
                phaseRef.current = 'gameover';
              }
            }

            // Damage Boss with flung cargo!
            if (s.boss && !s.boss.defeated && c.flungTimer > 0) {
              if (Math.hypot(c.x - s.boss.x, c.y - s.boss.y) < c.radius + s.boss.radius + 6) {
                s.boss.hp -= 1;
                s.boss.flash = 0.25;
                s.hitstop = 0.08;
                s.shake = 12;
                c.vx = -c.vx * 0.6;
                c.vy = -c.vy * 0.6;
                c.flungTimer = 0;
                s.score += 250;
                spawnBurst(s.boss.x, s.boss.y, '#fde047', 24, 240);
                audioRef.current.tone(isMutedRef.current, 260, 0.2, 'sawtooth', 0.1);
                if (s.boss.hp <= 0) {
                  s.boss.defeated = true;
                  s.score += 600;
                  spawnBurst(s.boss.x, s.boss.y, '#38bdf8', 36, 280);
                  audioRef.current.tone(isMutedRef.current, 740, 0.3, 'triangle', 0.12);
                }
              }
            }

            // Station / Open World landmark delivery
            if (openWorld) {
              for (const lm of ORBITAL_OPEN_WORLD_LANDMARKS) {
                if (Math.hypot(c.x - lm.x, c.y - lm.y) < lm.radius + c.radius * 0.5) {
                  deliverCargo(c, false, lm.id);
                  break;
                }
              }
            } else {
              if (Math.hypot(c.x - s.station.x, c.y - s.station.y) < s.station.radius + c.radius * 0.5) {
                deliverCargo(c, false);
              } else if (
                s.bonusGate &&
                Math.hypot(c.x - s.bonusGate.x, c.y - s.bonusGate.y) < s.bonusGate.radius + c.radius * 0.5
              ) {
                deliverCargo(c, true);
              }
            }
          }

          // 7. Asteroids
          for (const ast of s.asteroids) {
            if (ast.broken) continue;
            ast.x += ast.vx * dt;
            ast.y += ast.vy * dt;
            ast.rot += ast.rotSpeed * dt;
            if (ast.x < ast.radius + 16 || ast.x > worldW - ast.radius - 16) ast.vx *= -1;
            if (ast.y < ast.radius + 16 || ast.y > worldH - ast.radius - 16) ast.vy *= -1;

            // Flung cargo smashes smashable asteroids
            for (const c of s.cargos) {
              if (c.delivered || c.flungTimer <= 0) continue;
              if (Math.hypot(c.x - ast.x, c.y - ast.y) < c.radius + ast.radius) {
                if (ast.smashable) {
                  ast.broken = true;
                  s.score += 120;
                  s.hitstop = 0.05;
                  s.shake = 8;
                  spawnBurst(ast.x, ast.y, '#fcd34d', 20, 210);
                  audioRef.current.tone(isMutedRef.current, 200, 0.16, 'sawtooth', 0.09);
                } else {
                  const dx = c.x - ast.x;
                  const dy = c.y - ast.y;
                  const d = Math.max(1, Math.hypot(dx, dy));
                  c.vx = (dx / d) * Math.max(120, Math.hypot(c.vx, c.vy) * 0.65);
                  c.vy = (dy / d) * Math.max(120, Math.hypot(c.vx, c.vy) * 0.65);
                }
                break;
              }
            }
            if (ast.broken) continue;

            if (
              s.ship.invuln <= 0 &&
              Math.hypot(s.ship.x - ast.x, s.ship.y - ast.y) < s.ship.radius + ast.radius
            ) {
              s.ship.shield = Math.max(0, s.ship.shield - 22);
              s.ship.invuln = 1.05;
              s.collisions++;
              s.shake = 8;
              const dx = s.ship.x - ast.x;
              const dy = s.ship.y - ast.y;
              const d = Math.max(1, Math.hypot(dx, dy));
              s.ship.vx = (dx / d) * 240;
              s.ship.vy = (dy / d) * 240;
              spawnBurst(s.ship.x, s.ship.y, '#fb7185', 14, 140);
              audioRef.current.tone(isMutedRef.current, 150, 0.16, 'sawtooth', 0.09);
            }
          }

          if (s.ship.shield <= 0) {
            if (openWorld) {
              s.ship.shield = 100;
              s.ship.x = ORBITAL_WORLD_W / 2;
              s.ship.y = ORBITAL_WORLD_H / 2;
            } else {
              setPhase('gameover');
              phaseRef.current = 'gameover';
            }
          }

          // 8. Check stage victory
          if (!openWorld && phaseRef.current === 'playing') {
            const deliveredCount = s.cargos.filter((c) => c.delivered).length;
            const bossClear = !s.boss || s.boss.defeated;
            if (s.cargos.length > 0 && deliveredCount >= s.cargos.length && bossClear) {
              const noHit = s.collisions === 0;
              if (noHit) s.score += 200;
              const stars = noHit ? 3 : s.ship.shield >= 50 ? 2 : 1;
              const stId = stageDef.id;
              const isFinal = stId >= ORBITAL_STAGES.length;
              persistProgress((prev) => ({
                ...prev,
                highestStage: Math.max(prev.highestStage, Math.min(ORBITAL_STAGES.length, stId + 1)),
                stars: { ...prev.stars, [stId]: Math.max(prev.stars[stId] ?? 0, stars) },
                bestScore: Math.max(prev.bestScore, s.score),
                openWorldUnlocked: prev.openWorldUnlocked || isFinal,
              }));
              addXp(stId % 5 === 0 ? 120 : 45);
              audioRef.current.tone(isMutedRef.current, 740, 0.25, 'triangle', 0.12);
              phaseRef.current = 'victory';
              setPhase('victory');
              triggerFactRef.current();
            }
          }
        }
      }

      // Particles update
      for (const p of s.particles) {
        if (!p.active) continue;
        p.life += rawDt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx * rawDt;
        p.y += p.vy * rawDt;
      }
      if (s.shake > 0) s.shake = Math.max(0, s.shake - rawDt * 24);

      // ─── RENDER ───
      const W = canvas.width;
      const H = canvas.height;
      const vt = computeViewportTransform(W, H, LOGICAL_W, LOGICAL_H);
      const { scale, ox, oy } = vt;
      const ys = openWorld ? 1 : vt.yStretch;
      const ss = openWorld ? 1 : vt.spriteScale;
      const dy = (y: number) => spreadLogicalY(y, LOGICAL_H, ys);

      const padX = ox / Math.max(0.1, scale) + 16;
      const padY = oy / Math.max(0.1, scale) + 16;
      const fullH = LOGICAL_H + padY * 2;

      ctx.save();
      // Rich Chapter Sky Gradient across the full canvas
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, theme.bgTop);
      bgGrad.addColorStop(0.55, theme.bgMid);
      bgGrad.addColorStop(1, theme.bgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      if (s.shake > 0) {
        ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
      }

      // Geometric Khatam Star Lattice background edge-to-edge
      drawGeometricLattice(
        ctx,
        s.cam.x * 0.25 - padX,
        s.cam.y * 0.25 - padY,
        LOGICAL_W + padX * 2,
        fullH,
        128,
        theme.latticeStroke,
        1,
      );

      // Ambient Nebula Blooms
      drawRadialGlow(ctx, 210 - (s.cam.x * 0.12) % 280, dy(140), 260, theme.nebulaColor);
      drawRadialGlow(ctx, 780 - (s.cam.x * 0.08) % 260, dy(410), 290, theme.nebulaColor);

      // Parallax Stars
      for (const st of s.stars) {
        const sx = ((st.x - s.cam.x * st.layer) % LOGICAL_W + LOGICAL_W) % LOGICAL_W;
        const sy = ((((st.y / LOGICAL_H) * fullH - s.cam.y * st.layer) % fullH) + fullH) % fullH - padY;
        const twinkle = st.alpha * (0.7 + 0.3 * Math.sin(tSec * 2 + st.x));
        ctx.fillStyle = `rgba(255, 255, 255, ${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(-s.cam.x, -s.cam.y);

      // Soft World Border (skip inner box on portrait phones)
      if (openWorld || ys <= 1.01) {
        ctx.strokeStyle = `${theme.brass}55`;
        ctx.lineWidth = 2;
        ctx.strokeRect(12, 12, worldW - 24, worldH - 24);
      }

      // Stations / Landmarks
      if (openWorld) {
        for (const lm of ORBITAL_OPEN_WORLD_LANDMARKS) {
          const done = s.owCompleted.has(lm.id);
          const count = s.owDelivered[lm.id] ?? 0;
          drawRadialGlow(ctx, lm.x, lm.y, lm.radius * 1.9, done ? 'rgba(52,211,153,0.28)' : 'rgba(251,191,36,0.22)');
          drawAstrolabeRing(ctx, lm.x, lm.y, lm.radius, tSec * 0.35, done ? '#34d399' : theme.brass, theme.accentSoft, 12, 2.6);
          drawKhatamStar(ctx, lm.x, lm.y, lm.radius * 0.56, 8, 0.55, -tSec * 0.25, done ? 'rgba(16,185,129,0.22)' : 'rgba(251,191,36,0.16)', done ? '#6ee7b7' : theme.brass, 1.8);
          ctx.fillStyle = done ? '#a7f3d0' : '#fef3c7';
          ctx.font = 'bold 12px Cairo, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(done ? '★' : `${count}/${lm.quota}`, lm.x, lm.y);
          ctx.font = '600 11px Cairo, sans-serif';
          ctx.fillText(isAr ? lm.nameAr : lm.nameEn, lm.x, lm.y + lm.radius + 14);
        }
      } else {
        // Primary Orbital Station Gate
        const st = s.station;
        ctx.save();
        ctx.translate(st.x, dy(st.y));
        ctx.scale(ss, ss);
        drawRadialGlow(ctx, 0, 0, st.radius * 2.1, 'rgba(251,191,36,0.24)');
        drawAstrolabeRing(ctx, 0, 0, st.radius, tSec * 0.4, theme.brass, theme.accentSoft, 16, 3);
        drawKhatamStar(ctx, 0, 0, st.radius * 0.62, 8, 0.5, -tSec * 0.3, 'rgba(251,191,36,0.16)', '#fde68a', 2);
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 12px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isAr ? 'بوابة' : 'GATE', 0, 0);
        ctx.restore();

        if (s.bonusGate) {
          const bg = s.bonusGate;
          ctx.save();
          ctx.translate(bg.x, dy(bg.y));
          ctx.scale(ss, ss);
          drawRadialGlow(ctx, 0, 0, bg.radius * 1.9, 'rgba(56,189,248,0.24)');
          drawAstrolabeRing(ctx, 0, 0, bg.radius, -tSec * 0.6, '#38bdf8', '#fde047', 12, 2.5);
          ctx.fillStyle = '#bae6fd';
          ctx.font = 'bold 12px Cairo, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('×2', 0, 0);
          ctx.restore();
        }
      }

      // Faceted Shaded Asteroids
      for (const ast of s.asteroids) {
        if (ast.broken) continue;
        ctx.save();
        ctx.translate(ast.x, dy(ast.y));
        ctx.scale(ss, ss);
        ctx.rotate(ast.rot);
        ctx.fillStyle = ast.smashable ? '#475569' : '#1e293b';
        ctx.strokeStyle = ast.smashable ? '#fcd34d' : '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const rr = ast.radius * (i % 2 === 0 ? 1.0 : 0.8);
          if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Top-left facet highlight
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(-ast.radius * 0.25, -ast.radius * 0.25, ast.radius * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Boss Encounter Entity
      if (s.boss && !s.boss.defeated) {
        const b = s.boss;
        ctx.save();
        ctx.translate(b.x, dy(b.y));
        ctx.scale(ss, ss);
        drawRadialGlow(ctx, 0, 0, b.radius * 2.2, b.flash > 0 ? 'rgba(255,255,255,0.55)' : 'rgba(251,113,133,0.34)');
        drawAstrolabeRing(ctx, 0, 0, b.radius + 8, -tSec * 1.1, '#fb7185', '#fde047', 16, 3);
        drawKhatamStar(
          ctx,
          0,
          0,
          b.radius,
          10,
          0.6,
          tSec * 0.65,
          b.flash > 0 ? '#ffffff' : '#4c0519',
          '#fde047',
          2.6,
        );
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Tether Rope Links
      if (s.towedIds.length > 0) {
        let ax = s.ship.x;
        let ay = dy(s.ship.y);
        const tensionColor =
          s.maxTension > 0.78 ? '#fb7185' : s.maxTension > 0.48 ? '#fbbf24' : '#67e8f9';
        for (const id of s.towedIds) {
          const c = s.cargos.find((item) => item.id === id && !item.delivered);
          if (!c) continue;
          const cy = dy(c.y);
          ctx.strokeStyle = tensionColor;
          ctx.lineWidth = 3.2 * ss;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(c.x, cy);
          ctx.stroke();
          ax = c.x;
          ay = cy;
        }
      }

      // Hook line & head
      if (s.hook.active || s.hook.returning) {
        const hy = dy(s.hook.y);
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 2.4 * ss;
        ctx.beginPath();
        ctx.moveTo(s.ship.x, dy(s.ship.y));
        ctx.lineTo(s.hook.x, hy);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(s.hook.x, hy, 6 * ss, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cargo Crates & Solar-Winged Satellites
      for (const c of s.cargos) {
        if (c.delivered) continue;
        ctx.save();
        ctx.translate(c.x, dy(c.y));
        ctx.scale(ss, ss);
        if (c.flungTimer > 0) {
          drawRadialGlow(ctx, 0, 0, c.radius * 2.1, 'rgba(251,191,36,0.45)');
        }
        if (c.kind === 'satellite') {
          drawRadialGlow(ctx, 0, 0, c.radius * 1.9, 'rgba(56,189,248,0.28)');
          // Solar panels
          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = '#bae6fd';
          ctx.lineWidth = 1.5;
          ctx.fillRect(-c.radius * 1.45, -6, c.radius * 0.85, 12);
          ctx.strokeRect(-c.radius * 1.45, -6, c.radius * 0.85, 12);
          ctx.fillRect(c.radius * 0.6, -6, c.radius * 0.85, 12);
          ctx.strokeRect(c.radius * 0.6, -6, c.radius * 0.85, 12);
          drawKhatamStar(ctx, 0, 0, c.radius * 0.88, 6, 0.65, tSec * 0.5, '#0f172a', '#fde047', 2);
          if (c.signalTimer !== null && !openWorld) {
            ctx.fillStyle = c.signalTimer < 12 ? '#fb7185' : '#bae6fd';
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.ceil(c.signalTimer)}s`, 0, -c.radius - 9);
          }
        } else if (c.kind === 'heavy') {
          drawRadialGlow(ctx, 0, 0, c.radius * 1.6, 'rgba(245,158,11,0.2)');
          ctx.fillStyle = '#78350f';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-c.radius * 0.9, -c.radius * 0.9, c.radius * 1.8, c.radius * 1.8, 6);
          ctx.fill();
          ctx.stroke();
          drawKhatamStar(ctx, 0, 0, c.radius * 0.52, 8, 0.5, 0, '#fbbf24');
        } else {
          drawRadialGlow(ctx, 0, 0, c.radius * 1.5, 'rgba(52,211,153,0.2)');
          ctx.fillStyle = '#065f46';
          ctx.strokeStyle = '#6ee7b7';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-c.radius * 0.82, -c.radius * 0.82, c.radius * 1.64, c.radius * 1.64, 5);
          ctx.fill();
          ctx.stroke();
          drawKhatamStar(ctx, 0, 0, c.radius * 0.48, 8, 0.45, Math.PI / 8, '#fde047');
        }
        ctx.restore();
      }

      // Aim reticle dashed guide
      if (phaseRef.current === 'playing' && !s.hook.active) {
        ctx.save();
        ctx.strokeStyle = `${theme.accentSoft}66`;
        ctx.setLineDash([7 * ss, 7 * ss]);
        ctx.lineWidth = 2.0 * ss;
        ctx.beginPath();
        ctx.moveTo(s.ship.x + Math.cos(s.aimAngle) * 28, dy(s.ship.y + Math.sin(s.aimAngle) * 28));
        ctx.lineTo(s.ship.x + Math.cos(s.aimAngle) * 125, dy(s.ship.y + Math.sin(s.aimAngle) * 125));
        ctx.stroke();
        ctx.restore();
      }

      // Articulated Lunar Rescue Craft
      ctx.save();
      ctx.translate(s.ship.x, dy(s.ship.y));
      ctx.scale(ss, ss);
      ctx.rotate(s.ship.angle);
      if (s.ship.invuln > 0 && Math.floor(now / 65) % 2 === 0) ctx.globalAlpha = 0.45;
      drawRadialGlow(ctx, 0, 0, 34, 'rgba(56,189,248,0.32)');
      // Thruster flame when accelerating
      const spd = Math.hypot(s.ship.vx, s.ship.vy);
      if (spd > 28) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-16, -6);
        ctx.lineTo(-24 - Math.min(20, spd * 0.08) - Math.random() * 5, 0);
        ctx.lineTo(-16, 6);
        ctx.closePath();
        ctx.fill();
      }
      // Craft hull
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = theme.brass;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-14, -14);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-14, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Canopy gem
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.ellipse(2, 0, 7.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Particles
      for (const p of s.particles) {
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, dy(p.y), p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore(); // end camera transform

      // Boss HP Bar
      if (s.boss && !s.boss.defeated && !openWorld) {
        drawCanvasBossBar(
          ctx,
          LOGICAL_W / 2,
          Math.max(-oy / Math.max(0.1, scale) + 34, 36 - oy / Math.max(0.1, scale) * 0.72),
          280,
          isAr ? s.boss.nameAr : s.boss.nameEn,
          s.boss.hp,
          s.boss.maxHp,
          '#fb7185',
        );
      }

      // Open World Corner Minimap
      if (openWorld) {
        drawWorldMinimap(
          ctx,
          LOGICAL_W - 144,
          LOGICAL_H + oy / Math.max(0.1, scale) - 92,
          132,
          80,
          ORBITAL_WORLD_W,
          ORBITAL_WORLD_H,
          s.ship.x,
          s.ship.y,
          ORBITAL_OPEN_WORLD_LANDMARKS.map((lm) => ({
            x: lm.x,
            y: lm.y,
            color: s.owCompleted.has(lm.id) ? '#34d399' : '#fbbf24',
            active: s.owCompleted.has(lm.id),
            size: 4.5,
          })),
          s.cargos
            .filter((c) => !c.delivered)
            .map((c) => ({ x: c.x, y: c.y, color: '#38bdf8', size: 2 })),
          theme.brass,
        );
      }

      ctx.restore();

      // Throttled HUD sync
      if (now - s.lastHudSync > 110) {
        s.lastHudSync = now;
        const delivered = s.cargos.filter((c) => c.delivered).length;
        setHud({
          score: s.score,
          best: openWorld
            ? Math.max(progressRef.current.openWorldBest, s.score)
            : Math.max(progressRef.current.bestScore, s.score),
          shield: Math.round(s.ship.shield),
          delivered,
          totalCargo: s.cargos.length,
          chainCount: s.towedIds.length,
          tensionPct: Math.round(s.maxTension * 100),
          noHitBonus: s.collisions === 0,
          owDone: s.owCompleted.size,
          bossHp: s.boss && !s.boss.defeated ? s.boss.hp : 0,
          bossMaxHp: s.boss ? s.boss.maxHp : 0,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      stopObservingResize();
    };
  }, [isCanvasVisible, addXp, isAr, persistProgress, spawnBurst]);

  const canvasRectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const clearRect = () => {
      canvasRectRef.current = null;
    };
    window.addEventListener('resize', clearRect);
    return () => window.removeEventListener('resize', clearRect);
  }, []);

  const screenToLogical = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: LOGICAL_W / 2, y: LOGICAL_H / 2 };
    const rect = canvasRectRef.current || canvas.getBoundingClientRect();
    const vt = computeViewportTransform(rect.width, rect.height, LOGICAL_W, LOGICAL_H);
    const ys = openWorldRef.current ? 1 : vt.yStretch;
    const rawY = (clientY - rect.top - vt.oy) / vt.scale;
    return {
      x: (clientX - rect.left - vt.ox) / vt.scale + simRef.current.cam.x,
      y: unspreadLogicalY(rawY, LOGICAL_H, ys) + simRef.current.cam.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const pt = screenToLogical(e.clientX, e.clientY);
    simRef.current.aimAngle = Math.atan2(pt.y - simRef.current.ship.y, pt.x - simRef.current.ship.x);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (canvas) canvasRectRef.current = canvas.getBoundingClientRect();
    if (e.button === 2) {
      e.preventDefault();
      triggerSlingshot();
      return;
    }
    const pt = screenToLogical(e.clientX, e.clientY);
    simRef.current.aimAngle = Math.atan2(pt.y - simRef.current.ship.y, pt.x - simRef.current.ship.x);
    fireOrReelHook();
  };

  const handlePointerUp = () => {
    canvasRectRef.current = null;
    simRef.current.reeling = false;
  };

  const onMoveJoy = useCallback((out: JoystickOutput) => {
    simRef.current.joyMove = { nx: out.nx, ny: out.ny };
  }, []);

  const onAimJoy = useCallback((out: JoystickOutput) => {
    simRef.current.joyAim = { active: Math.hypot(out.nx, out.ny) > 0.15, nx: out.nx, ny: out.ny };
  }, []);

  const currentStage = ORBITAL_STAGES[stageIdx % ORBITAL_STAGES.length];

  return (
    <div
      ref={fsRef}
      dir={isAr ? 'rtl' : 'ltr'}
      className={`${phase === 'title' ? 'min-h-screen overflow-x-hidden' : 'action-game-shell h-[100dvh] max-h-[100dvh] overflow-hidden'} bg-[#040818] text-[#f8fafc] flex flex-col select-none`}
    >
      {/* TITLE SCREEN */}
      {phase === 'title' && (
        <div className="relative min-h-screen flex items-center justify-center p-5 overflow-hidden">
          <picture className="absolute inset-0 w-full h-full">
            {COVER_WEBP_SRCSET && (
              <source type="image/webp" srcSet={COVER_WEBP_SRCSET} sizes="100vw" />
            )}
            <img
              src={COVER_ART}
              alt={isAr ? 'صيّاد الخطاف المداري' : 'Orbital Tether Hunter'}
              width={1376}
              height={768}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-50"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-t from-[#030614] via-[#030614]/75 to-[#030614]/45" />

          <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center gap-5 px-4 py-8">
            <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-xl" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="#091536" stroke="#fbbf24" strokeWidth="3.5" />
              <circle cx="60" cy="60" r="42" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 4" />
              <path d="M26 78 Q55 34 86 48" fill="none" stroke="#67e8f9" strokeWidth="4" strokeDasharray="6 4" />
              <polygon points="84,48 68,40 73,54" fill="#fbbf24" />
              <rect x="20" y="70" width="22" height="18" rx="4" fill="#d97706" stroke="#fde047" strokeWidth="2.5" />
            </svg>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {isAr ? 'صيّاد الخطاف المداري' : 'Orbital Tether Hunter'}
            </h1>
            <p className="text-sm sm:text-base text-[#cbd5e1] max-w-md leading-relaxed">
              {isAr
                ? '20 مرحلة عبر 4 فصول مع 4 زعماء مداريين، وعالم مفتوح بـ 6 محطات إنقاذ!'
                : '20 stages across 4 chapters with 4 Orbital Bosses and a 6-waystation Open World!'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                data-start="true"
                onClick={() => loadStage(0, true)}
                className="min-h-[52px] px-7 rounded-xl bg-[#0ea5e9] hover:bg-[#38bdf8] text-[#041022] font-extrabold text-base flex items-center gap-2 cursor-pointer shadow-lg transition-colors"
              >
                <Icon name="rocket_launch" size={22} />
                {isAr ? 'ابدأ المهمة' : 'Start Mission'}
              </button>
              <button
                type="button"
                onClick={enterOpenWorld}
                className="min-h-[52px] px-6 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1c1102] font-extrabold text-base flex items-center gap-2 cursor-pointer shadow-lg transition-colors"
              >
                <Icon name="explore" size={22} />
                {isAr ? 'العالم المفتوح مباشرة' : 'Open World Now'}
              </button>
              <button
                type="button"
                onClick={() => setStagePickerOpen(true)}
                className="min-h-[52px] px-5 rounded-xl bg-[#11204a] hover:bg-[#1a2f69] text-[#fde68a] border border-[#fbbf24]/40 font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                <Icon name="map" size={20} />
                {isAr ? 'خريطة المراحل (20)' : 'Stages Map (20)'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] px-5 rounded-xl bg-[#0e1c40] hover:bg-[#172c61] text-white border border-white/15 font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                <Icon name="arrow_back" size={18} />
                {isAr ? 'البوابة' : 'Portal'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[48px] px-4 rounded-xl bg-[#0e1c40] border border-white/15 text-xs font-bold cursor-pointer"
              >
                {isAr ? 'EN' : 'عربي'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE HUD + CANVAS */}
      {phase !== 'title' && (
        <div className="flex flex-col flex-1 min-h-0">
          <header className="action-game-header w-full max-w-6xl mx-auto px-3 pt-2 pb-1 flex items-center justify-between gap-2 z-20 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label={isAr ? 'العودة إلى البوابة' : 'Go Back'}
              className={`shrink-0 ${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} rounded-xl bg-[#0d1a3d] hover:bg-[#16295c] border border-white/15 text-white flex items-center justify-center cursor-pointer shadow-sm`}
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={20} />
            </button>

            <div className="min-w-0 flex-1 text-xs sm:text-sm font-bold leading-tight tabular-nums">
              <div className="text-[#94a3b8] truncate">
                {isOpenWorld
                  ? isAr
                    ? `العالم المفتوح · المحطات ${hud.owDone}/6`
                    : `Open World · Stations ${hud.owDone}/6`
                  : isAr
                    ? `فصل ${currentStage.chapter} · مرحلة ${currentStage.id}/20 · ${currentStage.titleAr}`
                    : `Ch ${currentStage.chapter} · Stage ${currentStage.id}/20 · ${currentStage.titleEn}`}
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-white">
                <span>
                  {isAr ? 'النقاط:' : 'Score:'} <strong className="text-[#fde047]">{hud.score}</strong>
                </span>
                <span className="text-[#94a3b8] text-[11px]">
                  {isAr ? 'الأعلى:' : 'Best:'} {hud.best}
                </span>
                <span className={`text-[11px] ${hud.shield < 40 ? 'text-[#fb7185]' : 'text-[#34d399]'}`}>
                  {isAr ? `الدرع ${hud.shield}%` : `Shield ${hud.shield}%`}
                </span>
                <span className={`text-[11px] ${hud.tensionPct > 75 ? 'text-[#fb7185]' : 'text-[#38bdf8]'}`}>
                  {isAr ? `الشد ${hud.tensionPct}%` : `Tension ${hud.tensionPct}%`}
                </span>
                <span className="text-[11px] text-white/90">
                  {isAr ? `الشحنات ${hud.delivered}/${hud.totalCargo}` : `Cargo ${hud.delivered}/${hud.totalCargo}`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <FullscreenButton
                isFullscreen={isFullscreen}
                onClick={toggleFullscreen}
                isAr={isAr}
                size={isPhoneLandscape ? 18 : 20}
                className={`${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} bg-[#0d1a3d] hover:bg-[#16295c] border-white/20 text-[#bae6fd] shadow-sm`}
              />
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
                aria-label={isAr ? 'القائمة والإعدادات' : 'Game Menu'}
                className={`shrink-0 ${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} rounded-xl bg-[#0d1a3d] hover:bg-[#16295c] border border-[#38bdf8]/40 text-[#38bdf8] flex items-center justify-center cursor-pointer shadow-sm`}
              >
                <Icon name={phase === 'paused' ? 'close' : 'menu'} size={22} />
              </button>
            </div>
          </header>

          {bannerText && !isPhoneLandscape && (
            <div className="w-full max-w-6xl mx-auto px-3 pb-1 text-xs text-[#bae6fd] truncate shrink-0">
              {bannerText}
            </div>
          )}

          <main className="action-game-main flex-1 w-full max-w-6xl mx-auto px-3 pb-2 flex flex-col gap-1.5 min-h-0">
            <div
              ref={canvasWrapRef}
              className="flex-1 min-h-0 rounded-2xl overflow-hidden border border-[#38bdf8]/25 bg-[#030716] shadow-2xl relative"
            >
              <canvas
                ref={canvasRef}
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onContextMenu={(e) => e.preventDefault()}
                className="absolute inset-0 w-full h-full block touch-none cursor-crosshair"
                style={{ touchAction: 'none' }}
              />
            </div>

            <div
              className={`${isTouch ? 'flex' : 'flex xl:hidden'} ${isPhoneLandscape ? 'action-game-dock-float' : 'shrink-0 pt-1 px-1'} items-center justify-between gap-2`}
              dir="ltr"
            >
              <VirtualJoystick
                onChange={onMoveJoy}
                accent="teal"
                size={isPhoneLandscape ? 96 : isCompactLandscape ? 108 : 126}
                ariaLabel={isAr ? 'حركة المركبة' : 'Move Ship'}
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    fireOrReelHook();
                  }}
                  onPointerUp={() => {
                    simRef.current.reeling = false;
                  }}
                  onPointerLeave={() => {
                    simRef.current.reeling = false;
                  }}
                  onPointerCancel={() => {
                    simRef.current.reeling = false;
                  }}
                  className={`${isPhoneLandscape ? 'min-w-[60px] min-h-[50px] px-2.5 opacity-90' : 'min-w-[68px] min-h-[64px] px-3'} rounded-2xl bg-[#0ea5e9] border-2 border-[#bae6fd] text-[#041022] font-extrabold text-xs shadow-lg active:scale-95 touch-none cursor-pointer`}
                >
                  {isAr ? 'خطاف' : 'HOOK'}
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    triggerSlingshot();
                  }}
                  className={`${isPhoneLandscape ? 'min-w-[60px] min-h-[50px] px-2.5 opacity-90' : 'min-w-[68px] min-h-[64px] px-3'} rounded-2xl bg-[#f59e0b] border-2 border-[#fde047] text-[#1c1102] font-extrabold text-xs shadow-lg active:scale-95 touch-none cursor-pointer`}
                >
                  {isAr ? 'قذف' : 'FLING'}
                </button>
              </div>
              <VirtualJoystick
                onChange={onAimJoy}
                accent="amber"
                size={isPhoneLandscape ? 96 : isCompactLandscape ? 108 : 126}
                ariaLabel={isAr ? 'تصويب الخطاف' : 'Aim Hook'}
              />
            </div>
          </main>
        </div>
      )}

      {/* GAME MENU MODAL */}
      {phase === 'paused' && (
        <div
          className="fixed inset-0 z-40 bg-[#020612]/85 flex items-center justify-center p-4"
          onClick={() => setPhase('playing')}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0d1c42] border border-[#38bdf8]/45 p-5 text-center flex flex-col gap-2.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-1">
              <h2 className="font-display text-xl font-extrabold text-white">
                {isAr ? 'القائمة والإعدادات' : 'Game Menu'}
              </h2>
              <button
                type="button"
                onClick={() => setPhase('playing')}
                aria-label={isAr ? 'إغلاق القائمة' : 'Close Menu'}
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#132657] border border-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPhase('playing')}
              className="min-h-[48px] w-full rounded-xl bg-[#0ea5e9] text-[#041022] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Icon name="play_arrow" size={20} />
              {isAr ? 'متابعة اللعب' : 'Resume'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => (isOpenWorld ? enterOpenWorld() : loadStage(stageIdx, false))}
                className="min-h-[48px] rounded-xl bg-[#132657] border border-white/15 text-[#fde047] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="restart_alt" size={18} />
                {isAr ? 'إعادة' : 'Restart'}
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="min-h-[48px] rounded-xl bg-[#132657] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={18} />
                {soundEnabled ? (isAr ? 'الصوت: مفعّل' : 'Sound: On') : isAr ? 'الصوت: مكتوم' : 'Sound: Off'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase('playing');
                  setStagePickerOpen(true);
                }}
                className="min-h-[48px] rounded-xl bg-[#132657] border border-[#fbbf24]/35 text-[#fde68a] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="map" size={18} />
                {isAr ? 'المراحل (20)' : 'Stages (20)'}
              </button>
              <button
                type="button"
                onClick={enterOpenWorld}
                className="min-h-[48px] rounded-xl bg-[#f59e0b] text-[#1c1102] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="explore" size={18} />
                {isAr ? 'العالم المفتوح' : 'Open World'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[48px] rounded-xl bg-[#172c61] border border-white/15 text-[#bae6fd] font-bold text-xs flex items-center justify-center cursor-pointer"
              >
                {isAr ? 'Language: EN' : 'اللغة: عربي'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] rounded-xl bg-[#172c61] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="arrow_back" size={16} />
                {isAr ? 'البوابة' : 'Portal Hub'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPhase('title')}
              className="min-h-[48px] w-full rounded-xl bg-[#040818] border border-white/15 text-[#cbd5e1] font-bold text-xs cursor-pointer"
            >
              {isAr ? 'القائمة الرئيسية' : 'Title Screen'}
            </button>
          </div>
        </div>
      )}

      {/* VICTORY / GAMEOVER */}
      {(phase === 'victory' || phase === 'gameover') && (
        <div className="fixed inset-0 z-40 bg-[#020612]/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0d1c42] border border-[#fbbf24]/50 p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-3xl font-extrabold text-[#fde047]">
              {phase === 'victory'
                ? stageIdx >= ORBITAL_STAGES.length - 1
                  ? isAr
                    ? 'فتحت العالم المداري المفتوح!'
                    : 'Open World Unlocked!'
                  : isAr
                    ? 'تم الإنقاذ!'
                    : 'Rescue Complete!'
                : isAr
                  ? 'انقطع الخطاف!'
                  : 'Mission Lost'}
            </h2>
            <p className="text-sm text-[#cbd5e1] tabular-nums">
              {isAr
                ? `النقاط: ${hud.score} · الأعلى: ${hud.best}`
                : `Score: ${hud.score} · Best: ${hud.best}`}
            </p>
            <div className="flex flex-wrap gap-2">
              {phase === 'victory' && stageIdx < ORBITAL_STAGES.length - 1 ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => loadStage(stageIdx + 1, false)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#0ea5e9] text-[#041022] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'المرحلة التالية' : 'Next Stage'}
                </button>
              ) : phase === 'victory' ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={enterOpenWorld}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#f59e0b] text-[#1c1102] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'انطلق للعالم المفتوح' : 'Enter Open World'}
                </button>
              ) : (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => (isOpenWorld ? enterOpenWorld() : loadStage(stageIdx, false))}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#f59e0b] text-[#1c1102] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'إعادة المحاولة' : 'Try Again'}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] px-5 rounded-xl bg-[#172c61] text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'البوابة' : 'Portal Hub'}
              </button>
            </div>
          </div>
        </div>
      )}

      <StageDrawerModal
        open={stagePickerOpen}
        onClose={() => setStagePickerOpen(false)}
        isAr={isAr}
        accentColor="#0ea5e9"
        surfaceClass="bg-[#0a1636]"
        borderClass="border-[#38bdf8]/40"
        gameTitleAr="صيّاد الخطاف المداري"
        gameTitleEn="Orbital Tether Hunter"
        stages={ORBITAL_STAGES}
        currentStageIdx={stageIdx}
        isOpenWorldActive={isOpenWorld}
        progress={progress}
        chapterTitles={ORBITAL_CHAPTER_TITLES}
        onSelectStage={(idx) => loadStage(idx, false)}
        onEnterOpenWorld={enterOpenWorld}
      />
      {factModal}
    </div>
  );
};
