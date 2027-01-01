/**
 * Integration Guide (نور وقلم / Games Portal):
 * 1. Register RoutePath `'/dawn-bee'` in `src/context/AppContext.tsx`.
 * 2. Map `case '/dawn-bee': return <DawnBee />;` inside `src/App.tsx`.
 * 3. Add a portal card in `HUB_CARDS` (`src/data/hubCards.ts`) pointing to `route: '/dawn-bee'`.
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
  DAWN_CHAPTER_THEMES,
  DAWN_CHAPTER_TITLES,
  DAWN_OPEN_WORLD_LANDMARKS,
  DAWN_STAGES,
  DAWN_WORLD_H,
  DAWN_WORLD_W,
  type OrchardFlower,
  type StormCloud,
  type TrailPoint,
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

interface BossState {
  nameAr: string;
  nameEn: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  flash: number;
  defeated: boolean;
}

const LOGICAL_W = 960;
const LOGICAL_H = 540;
const PROGRESS_KEY = 'noor_dawn_bee_progress_v2';
const COVER_ART = '/src/assets/images/dawn_bee_faceless_1798404858659.jpg';
const COVER_WEBP_SRCSET = optimizedWebpSrcSet(COVER_ART, CARD_OPTIMIZED_WIDTHS);

export const DawnBee: React.FC = () => {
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
    bloomed: 0,
    totalFlowers: 3,
    lives: 3,
    streak: 0,
    trailShortened: false,
    dashReady: true,
    owDone: progress.openWorldLandmarks.length,
    bossHp: 0,
    bossMaxHp: 0,
  });
  const [banner, setBanner] = useState('');

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const simRef = useRef({
    bee: { x: 180, y: 270, vx: 0, vy: 0, angle: 0, radius: 14, dashTimer: 0, dashCd: 0, invuln: 0 },
    target: { active: false, x: 180, y: 270 },
    joyMove: { nx: 0, ny: 0 },
    keys: new Set<string>(),
    trail: [] as TrailPoint[],
    flowers: [] as OrchardFlower[],
    clouds: [] as StormCloud[],
    raindrops: [] as RainDrop[],
    waves: [] as ShockWave[],
    boss: null as BossState | null,
    owCompleted: new Set<number>(),
    cam: { x: 0, y: 0 },
    motes: Array.from({ length: 42 }, (_, i) => ({
      x: (i * 547) % DAWN_WORLD_W,
      y: (i * 397) % DAWN_WORLD_H,
      r: 1.4 + (i % 3) * 0.9,
      sp: 10 + (i % 5) * 6,
      ph: i * 0.7,
    })),
    particles: Array.from({ length: 90 }, (): PollenParticle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#fde047',
    })),
    score: 0,
    lives: 3,
    streak: 0,
    wetTimer: 0,
    slowMoTimer: 0,
    shake: 0,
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

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 14, speed = 150) => {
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
        p.maxLife = 0.35 + Math.random() * 0.35;
        p.size = 2 + Math.random() * 3;
        p.color = color;
        spawned++;
      }
    }
  }, []);

  const loadStage = useCallback(
    (idx: number, resetScore = false) => {
      const safeIdx = ((idx % DAWN_STAGES.length) + DAWN_STAGES.length) % DAWN_STAGES.length;
      const def = DAWN_STAGES[safeIdx];
      setIsOpenWorld(false);
      openWorldRef.current = false;
      setStageIdx(safeIdx);
      stageIdxRef.current = safeIdx;

      const s = simRef.current;
      s.bee = { x: def.spawn.x, y: def.spawn.y, vx: 0, vy: 0, angle: 0, radius: 14, dashTimer: 0, dashCd: 0, invuln: 0 };
      s.target = { active: false, x: def.spawn.x, y: def.spawn.y };
      s.trail = [];
      s.flowers = def.flowers.map((f, i) => ({
        id: i + 1,
        x: f.x,
        y: f.y,
        kind: f.kind ?? 'normal',
        bloomed: false,
        bloomAnim: 0,
      }));
      s.clouds = def.clouds.map((c, i) => ({
        id: i + 1,
        kind: c.kind,
        x: c.x,
        y: c.y,
        vx: c.vx ?? -45,
        vy: c.vy ?? 30,
        radius: c.radius ?? 34,
        pushVx: 0,
        pushVy: 0,
        rainCooldown: 1.5 + i * 0.8,
      }));
      s.raindrops = [];
      s.waves = [];
      s.boss = def.boss
        ? {
            nameAr: def.boss.nameAr,
            nameEn: def.boss.nameEn,
            x: def.boss.x,
            y: def.boss.y,
            vx: -def.boss.speed * 0.65,
            vy: def.boss.speed * 0.55,
            radius: def.boss.radius,
            hp: def.boss.hp,
            maxHp: def.boss.hp,
            speed: def.boss.speed,
            flash: 0,
            defeated: false,
          }
        : null;
      s.cam = { x: 0, y: 0 };
      if (resetScore) s.score = 0;
      s.lives = 3;
      s.streak = 0;
      s.wetTimer = 0;
      s.slowMoTimer = 0;
      s.shake = 0;

      setBanner(
        safeIdx === 0
          ? isAr
            ? `${def.titleAr} — ${def.subAr}`
            : `${def.titleEn} — ${def.subEn}`
          : '',
      );
      setHud({
        score: s.score,
        best: progressRef.current.bestScore,
        bloomed: 0,
        totalFlowers: s.flowers.length,
        lives: 3,
        streak: 0,
        trailShortened: false,
        dashReady: true,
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
    s.bee = {
      x: DAWN_WORLD_W / 2,
      y: DAWN_WORLD_H / 2,
      vx: 0,
      vy: 0,
      angle: 0,
      radius: 14,
      dashTimer: 0,
      dashCd: 0,
      invuln: 0,
    };
    s.target = { active: false, x: s.bee.x, y: s.bee.y };
    s.trail = [];
    s.raindrops = [];
    s.waves = [];
    s.boss = null;
    s.score = 0;
    s.lives = 4;
    s.streak = 0;
    s.wetTimer = 0;
    s.slowMoTimer = 0;
    s.shake = 0;
    s.owCompleted = new Set(progressRef.current.openWorldLandmarks);

    // 40 flowers clustered around the 6 sanctuaries + wildflower meadows
    const flowers: OrchardFlower[] = [];
    let fid = 1;
    DAWN_OPEN_WORLD_LANDMARKS.forEach((lm, idx) => {
      flowers.push({ id: fid++, x: lm.x, y: lm.y, kind: idx % 2 === 0 ? 'sunflower' : 'volcanic', bloomed: false, bloomAnim: 0 });
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + idx * 0.4;
        const dist = 75 + (k % 2) * 38;
        flowers.push({
          id: fid++,
          x: lm.x + Math.cos(a) * dist,
          y: lm.y + Math.sin(a) * dist,
          kind: 'normal',
          bloomed: false,
          bloomAnim: 0,
        });
      }
    });
    for (let k = 0; k < 4; k++) {
      flowers.push({
        id: fid++,
        x: DAWN_WORLD_W / 2 + Math.cos(k * 1.57) * 260,
        y: DAWN_WORLD_H / 2 + Math.sin(k * 1.57) * 210,
        kind: k % 2 === 0 ? 'sunflower' : 'volcanic',
        bloomed: false,
        bloomAnim: 0,
      });
    }
    s.flowers = flowers;

    s.clouds = Array.from({ length: 10 }, (_, k) => ({
      id: k + 1,
      kind: k % 3 === 0 ? 'rain' : 'gray',
      x: 340 + ((k * 613) % (DAWN_WORLD_W - 680)),
      y: 260 + ((k * 439) % (DAWN_WORLD_H - 520)),
      vx: (k % 2 === 0 ? 1 : -1) * (42 + (k % 3) * 10),
      vy: (k % 3 === 0 ? -1 : 1) * (32 + (k % 2) * 12),
      radius: 34,
      pushVx: 0,
      pushVy: 0,
      rainCooldown: 2 + (k % 4),
    }));

    s.cam = {
      x: s.bee.x - LOGICAL_W / 2,
      y: s.bee.y - LOGICAL_H / 2,
    };

    setBanner(
      isAr
        ? 'البستان المفتوح — طوّق الأزهار حول المحاريب الستة لتزهر وتُضاء!'
        : 'Open Orchard — Loop flowers around all 6 sanctuaries to bloom the valley!',
    );
    setHud({
      score: 0,
      best: progressRef.current.openWorldBest,
      bloomed: 0,
      totalFlowers: flowers.length,
      lives: 4,
      streak: 0,
      trailShortened: false,
      dashReady: true,
      owDone: s.owCompleted.size,
      bossHp: 0,
      bossMaxHp: 0,
    });
    setPhase('playing');
    phaseRef.current = 'playing';
  }, [isAr]);

  const triggerDash = useCallback(() => {
    const s = simRef.current;
    if (phaseRef.current !== 'playing' || s.bee.dashCd > 0) return;
    s.bee.dashTimer = 0.22;
    s.bee.dashCd = 1.6;
    spawnBurst(s.bee.x, s.bee.y, '#fef08a', 12, 140);
    audioRef.current.tone(isMutedRef.current, 680, 0.1, 'triangle', 0.08);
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
      if (e.code === 'Space') triggerDash();
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (phaseRef.current === 'playing') setPhase('paused');
        else if (phaseRef.current === 'paused') setPhase('playing');
      }
      if (e.code === 'KeyR' && (phaseRef.current === 'playing' || phaseRef.current === 'gameover')) {
        if (openWorldRef.current) enterOpenWorld();
        else loadStage(stageIdxRef.current, false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current.keys.delete(e.code);
    };
    const onBlur = () => {
      simRef.current.keys.clear();
    };
    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [enterOpenWorld, loadStage, triggerDash]);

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

    const tick = (now: number) => {
      syncSize();
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const tSec = now * 0.001;
      const s = simRef.current;
      const openWorld = openWorldRef.current;
      const worldW = openWorld ? DAWN_WORLD_W : LOGICAL_W;
      const worldH = openWorld ? DAWN_WORLD_H : LOGICAL_H;
      const stageDef = DAWN_STAGES[stageIdxRef.current % DAWN_STAGES.length];
      const theme = openWorld
        ? DAWN_CHAPTER_THEMES[3]
        : DAWN_CHAPTER_THEMES[(stageDef.chapter - 1) % DAWN_CHAPTER_THEMES.length];

      const dt = s.slowMoTimer > 0 ? rawDt * 0.35 : rawDt;
      if (s.slowMoTimer > 0) s.slowMoTimer = Math.max(0, s.slowMoTimer - rawDt);

      if (phaseRef.current === 'playing') {
        // 1. Bee steering
        let dx = s.joyMove.nx;
        let dy = s.joyMove.ny;
        if (s.keys.has('KeyW') || s.keys.has('ArrowUp')) dy -= 1;
        if (s.keys.has('KeyS') || s.keys.has('ArrowDown')) dy += 1;
        if (s.keys.has('KeyA') || s.keys.has('ArrowLeft')) dx -= 1;
        if (s.keys.has('KeyD') || s.keys.has('ArrowRight')) dx += 1;
        if (Math.hypot(dx, dy) > 0.05) {
          s.target.active = false;
        } else if (s.target.active) {
          const tx = s.target.x - s.bee.x;
          const ty = s.target.y - s.bee.y;
          const td = Math.hypot(tx, ty);
          if (td > 12) {
            dx = tx / td;
            dy = ty / td;
          } else {
            s.target.active = false;
          }
        }
        const m = Math.hypot(dx, dy);
        if (m > 0) {
          dx /= m;
          dy /= m;
        }

        const speed = s.bee.dashTimer > 0 ? 520 : 255;
        s.bee.vx += (dx * speed - s.bee.vx) * Math.min(1, dt * 9);
        s.bee.vy += (dy * speed - s.bee.vy) * Math.min(1, dt * 9);
        s.bee.x = Math.max(22, Math.min(worldW - 22, s.bee.x + s.bee.vx * dt));
        s.bee.y = Math.max(22, Math.min(worldH - 22, s.bee.y + s.bee.vy * dt));
        if (Math.hypot(s.bee.vx, s.bee.vy) > 18) {
          s.bee.angle = Math.atan2(s.bee.vy, s.bee.vx);
        }
        if (s.bee.dashTimer > 0) s.bee.dashTimer = Math.max(0, s.bee.dashTimer - rawDt);
        if (s.bee.dashCd > 0) s.bee.dashCd = Math.max(0, s.bee.dashCd - rawDt);
        if (s.bee.invuln > 0) s.bee.invuln = Math.max(0, s.bee.invuln - rawDt);
        if (s.wetTimer > 0) s.wetTimer = Math.max(0, s.wetTimer - rawDt);

        if (openWorld) {
          const cx = Math.max(0, Math.min(DAWN_WORLD_W - LOGICAL_W, s.bee.x - LOGICAL_W / 2));
          const cy = Math.max(0, Math.min(DAWN_WORLD_H - LOGICAL_H, s.bee.y - LOGICAL_H / 2));
          s.cam.x += (cx - s.cam.x) * Math.min(1, dt * 6);
          s.cam.y += (cy - s.cam.y) * Math.min(1, dt * 6);
        } else {
          s.cam.x = 0;
          s.cam.y = 0;
        }

        // 2. Trail recording & loop detection
        const maxLen = s.wetTimer > 0 ? 34 : 68;
        const lastPt = s.trail[s.trail.length - 1];
        if (!lastPt || Math.hypot(s.bee.x - lastPt.x, s.bee.y - lastPt.y) > 13) {
          s.trail.push({ x: s.bee.x, y: s.bee.y });
          if (s.trail.length > maxLen) s.trail.shift();

          const loop = extractClosedTrailLoop(s.trail);
          if (loop && loop.length >= 6) {
            let cx = 0;
            let cy = 0;
            for (const pt of loop) {
              cx += pt.x;
              cy += pt.y;
            }
            cx /= loop.length;
            cy /= loop.length;

            let newlyBloomed = 0;
            const chainQueue: OrchardFlower[] = [];
            for (const fl of s.flowers) {
              if (!fl.bloomed && isPointInPolygon(fl.x, fl.y, loop)) {
                fl.bloomed = true;
                fl.bloomAnim = 1;
                newlyBloomed++;
                spawnBurst(fl.x, fl.y, fl.kind === 'volcanic' ? '#fb923c' : '#fde047', 16, 170);
                if (fl.kind === 'sunflower' || fl.kind === 'volcanic') chainQueue.push(fl);
              }
            }

            // Chain reactions from Sunflowers & Volcanic flowers
            while (chainQueue.length > 0) {
              const src = chainQueue.pop()!;
              const rad = src.kind === 'volcanic' ? 165 : 135;
              s.waves.push({
                x: src.x,
                y: src.y,
                r: 12,
                maxR: rad,
                color: src.kind === 'volcanic' ? '#fb923c' : '#fde047',
                alpha: 0.9,
              });
              for (const fl of s.flowers) {
                if (!fl.bloomed && Math.hypot(fl.x - src.x, fl.y - src.y) <= rad) {
                  fl.bloomed = true;
                  fl.bloomAnim = 1;
                  newlyBloomed++;
                  spawnBurst(fl.x, fl.y, '#fef08a', 12, 130);
                  if (fl.kind === 'sunflower' || fl.kind === 'volcanic') chainQueue.push(fl);
                }
              }
            }

            // Radiant light shockwave
            s.waves.push({
              x: cx,
              y: cy,
              r: 14,
              maxR: 150 + newlyBloomed * 28,
              color: theme.accent,
              alpha: 0.85,
            });
            s.slowMoTimer = newlyBloomed > 0 ? 0.14 : 0.06;
            s.shake = Math.max(s.shake, newlyBloomed > 0 ? 6 : 2);
            audioRef.current.tone(isMutedRef.current, newlyBloomed > 0 ? 660 : 420, 0.16, 'triangle', 0.09);

            // Repel nearby clouds
            let cloudsRepelled = 0;
            for (const cl of s.clouds) {
              const dxC = cl.x - cx;
              const dyC = cl.y - cy;
              const dC = Math.max(1, Math.hypot(dxC, dyC));
              if (dC < 260) {
                cl.pushVx = (dxC / dC) * 240;
                cl.pushVy = (dyC / dC) * 240;
                cloudsRepelled++;
              }
            }

            if (newlyBloomed > 0) {
              s.streak += 1;
              s.score += computeDawnLoopScore(newlyBloomed, cloudsRepelled, s.streak);
            }

            // Damage Boss if loop encloses or passes near Boss
            if (s.boss && !s.boss.defeated) {
              const hitByLoop =
                newlyBloomed > 0 ||
                isPointInPolygon(s.boss.x, s.boss.y, loop) ||
                Math.hypot(s.boss.x - cx, s.boss.y - cy) < 175 + s.boss.radius;
              if (hitByLoop) {
                s.boss.hp -= 1;
                s.boss.flash = 0.28;
                s.score += 300;
                s.shake = 12;
                spawnBurst(s.boss.x, s.boss.y, '#7dd3fc', 24, 240);
                audioRef.current.tone(isMutedRef.current, 290, 0.22, 'sawtooth', 0.1);
                if (s.boss.hp <= 0) {
                  s.boss.defeated = true;
                  s.score += 700;
                  spawnBurst(s.boss.x, s.boss.y, '#fde047', 38, 280);
                  audioRef.current.tone(isMutedRef.current, 820, 0.3, 'triangle', 0.12);
                }
              }
            }

            // Open World sanctuary discovery check
            if (openWorld) {
              for (const lm of DAWN_OPEN_WORLD_LANDMARKS) {
                if (s.owCompleted.has(lm.id)) continue;
                const nearby = s.flowers.filter((f) => Math.hypot(f.x - lm.x, f.y - lm.y) < 150);
                if (nearby.length > 0 && nearby.every((f) => f.bloomed)) {
                  s.owCompleted.add(lm.id);
                  s.score += 400;
                  spawnBurst(lm.x, lm.y, '#fde047', 28, 240);
                  persistProgress((prev) => ({
                    ...prev,
                    openWorldLandmarks: Array.from(new Set([...prev.openWorldLandmarks, lm.id])),
                    openWorldBest: Math.max(prev.openWorldBest, s.score),
                  }));
                  triggerFactRef.current();
                }
              }
            }

            s.trail = [];
          }
        }

        // 3. Boss motion
        if (s.boss && !s.boss.defeated) {
          const b = s.boss;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x < b.radius + 36 || b.x > worldW - b.radius - 36) b.vx *= -1;
          if (b.y < b.radius + 36 || b.y > worldH - b.radius - 36) b.vy *= -1;
          if (b.flash > 0) b.flash = Math.max(0, b.flash - rawDt);
          if (s.bee.invuln <= 0 && Math.hypot(s.bee.x - b.x, s.bee.y - b.y) < s.bee.radius + b.radius) {
            s.lives -= 1;
            s.bee.invuln = 1.4;
            s.trail = [];
            s.shake = 10;
            spawnBurst(s.bee.x, s.bee.y, '#fb7185', 16, 150);
            audioRef.current.tone(isMutedRef.current, 170, 0.2, 'sawtooth', 0.09);
          }
        }

        // 4. Storm clouds & raindrops
        for (const cl of s.clouds) {
          if (cl.kind === 'gray') {
            const dxC = s.bee.x - cl.x;
            const dyC = s.bee.y - cl.y;
            const dC = Math.max(1, Math.hypot(dxC, dyC));
            if (dC < 460) {
              cl.vx += ((dxC / dC) * 68 - cl.vx) * Math.min(1, dt * 1.4);
              cl.vy += ((dyC / dC) * 68 - cl.vy) * Math.min(1, dt * 1.4);
            }
          }
          cl.x += (cl.vx + cl.pushVx) * dt;
          cl.y += (cl.vy + cl.pushVy) * dt;
          cl.pushVx *= Math.pow(0.08, dt);
          cl.pushVy *= Math.pow(0.08, dt);
          if (cl.x < cl.radius + 16 || cl.x > worldW - cl.radius - 16) cl.vx *= -1;
          if (cl.y < cl.radius + 16 || cl.y > worldH - cl.radius - 16) cl.vy *= -1;

          if (cl.kind === 'rain') {
            cl.rainCooldown -= dt;
            if (cl.rainCooldown <= 0) {
              cl.rainCooldown = 1.65;
              s.raindrops.push({ x: cl.x + (Math.random() - 0.5) * 28, y: cl.y + 18, vy: 195, active: true });
            }
          }

          if (s.bee.invuln <= 0 && Math.hypot(s.bee.x - cl.x, s.bee.y - cl.y) < s.bee.radius + cl.radius * 0.72) {
            s.lives -= 1;
            s.bee.invuln = 1.3;
            s.trail = [];
            s.streak = 0;
            s.shake = 8;
            spawnBurst(s.bee.x, s.bee.y, '#fb7185', 14, 140);
            audioRef.current.tone(isMutedRef.current, 170, 0.16, 'sawtooth', 0.08);
          }
        }

        for (const dr of s.raindrops) {
          if (!dr.active) continue;
          dr.y += dr.vy * dt;
          if (dr.y > worldH + 20) {
            dr.active = false;
            continue;
          }
          if (Math.hypot(dr.x - s.bee.x, dr.y - s.bee.y) < 18) {
            dr.active = false;
            s.wetTimer = 4.2;
            audioRef.current.tone(isMutedRef.current, 320, 0.08, 'sine', 0.07);
          }
        }

        if (s.lives <= 0) {
          if (openWorld) {
            s.lives = 4;
            s.bee.x = DAWN_WORLD_W / 2;
            s.bee.y = DAWN_WORLD_H / 2;
          } else {
            setPhase('gameover');
            phaseRef.current = 'gameover';
          }
        }

        // 5. Victory check
        if (!openWorld) {
          const bloomedCount = s.flowers.filter((f) => f.bloomed).length;
          const bossClear = !s.boss || s.boss.defeated;
          if (s.flowers.length > 0 && bloomedCount >= s.flowers.length && bossClear && phaseRef.current === 'playing') {
            const stars = s.lives >= 3 ? 3 : s.lives === 2 ? 2 : 1;
            const stId = stageDef.id;
            const isFinal = stId >= DAWN_STAGES.length;
            persistProgress((prev) => ({
              ...prev,
              highestStage: Math.max(prev.highestStage, Math.min(DAWN_STAGES.length, stId + 1)),
              stars: { ...prev.stars, [stId]: Math.max(prev.stars[stId] ?? 0, stars) },
              bestScore: Math.max(prev.bestScore, s.score),
              openWorldUnlocked: prev.openWorldUnlocked || isFinal,
            }));
            addXp(stId % 5 === 0 ? 120 : 45);
            audioRef.current.tone(isMutedRef.current, 760, 0.25, 'triangle', 0.12);
            phaseRef.current = 'victory';
            setPhase('victory');
            triggerFactRef.current();
          }
        }
      }

      // Shockwaves & particles
      for (let i = s.waves.length - 1; i >= 0; i--) {
        const w = s.waves[i];
        w.r += (w.maxR - w.r) * Math.min(1, rawDt * 7.5);
        w.alpha -= rawDt * 1.45;
        if (w.alpha <= 0) s.waves.splice(i, 1);
      }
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
      if (s.shake > 0) s.shake = Math.max(0, s.shake - rawDt * 22);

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

      drawGeometricLattice(
        ctx,
        s.cam.x * 0.25 - padX,
        s.cam.y * 0.25 - padY,
        LOGICAL_W + padX * 2,
        fullH,
        122,
        theme.latticeStroke,
        1,
      );
      drawRadialGlow(ctx, 760, dy(110), 260, theme.nebulaColor);
      drawRadialGlow(ctx, 180, dy(420), 240, theme.nebulaColor);

      if (!openWorld && ys <= 1.01) {
        ctx.strokeStyle = `${theme.brass}44`;
        ctx.lineWidth = 2;
        ctx.strokeRect(4, 4, LOGICAL_W - 8, LOGICAL_H - 8);
      }

      // Floating Pollen Motes
      for (const mt of s.motes) {
        const mx = (((mt.x - s.cam.x * 0.4 + Math.sin(tSec + mt.ph) * 18) % LOGICAL_W) + LOGICAL_W) % LOGICAL_W;
        const my = ((((mt.y / LOGICAL_H) * fullH - s.cam.y * 0.4 + Math.cos(tSec * 0.8 + mt.ph) * 14) % fullH) + fullH) % fullH - padY;
        ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
        ctx.beginPath();
        ctx.arc(mx, my, mt.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(-s.cam.x, -s.cam.y);

      // Open World Sanctuary Rings
      if (openWorld) {
        for (const lm of DAWN_OPEN_WORLD_LANDMARKS) {
          const done = s.owCompleted.has(lm.id);
          drawRadialGlow(ctx, lm.x, lm.y, lm.radius * 2.1, done ? 'rgba(253,224,71,0.3)' : 'rgba(110,231,183,0.16)');
          drawAstrolabeRing(ctx, lm.x, lm.y, lm.radius, tSec * 0.3, done ? '#fde047' : '#6ee7b7', '#fef08a', 12, 2.2);
          ctx.fillStyle = done ? '#fef08a' : '#d1fae5';
          ctx.font = '600 12px Cairo, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(isAr ? lm.nameAr : lm.nameEn, lm.x, lm.y + lm.radius + 16);
        }
      }

      // Shockwaves
      for (const w of s.waves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, w.alpha);
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(w.x, dy(w.y), w.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Multi-petal Geometric Flowers
      for (const fl of s.flowers) {
        if (fl.bloomAnim > 0) fl.bloomAnim = Math.max(0, fl.bloomAnim - rawDt * 1.8);
        ctx.save();
        ctx.translate(fl.x, dy(fl.y));
        const pop = (fl.bloomed ? 1 + Math.sin(fl.bloomAnim * Math.PI) * 0.3 : 1) * ss;
        ctx.scale(pop, pop);
        if (fl.kind === 'sunflower') {
          drawRadialGlow(ctx, 0, 0, fl.bloomed ? 42 : 26, 'rgba(253,224,71,0.28)');
          drawKhatamStar(ctx, 0, 0, fl.bloomed ? 22 : 16, 12, 0.56, tSec * 0.3, fl.bloomed ? '#fde047' : '#ca8a04', '#fef9c3', 1.8);
          ctx.fillStyle = fl.bloomed ? '#78350f' : '#451a03';
          ctx.beginPath();
          ctx.arc(0, 0, 7, 0, Math.PI * 2);
          ctx.fill();
        } else if (fl.kind === 'volcanic') {
          drawRadialGlow(ctx, 0, 0, fl.bloomed ? 42 : 26, 'rgba(251,146,60,0.3)');
          drawKhatamStar(ctx, 0, 0, fl.bloomed ? 21 : 15, 6, 0.52, -tSec * 0.5, fl.bloomed ? '#fb923c' : '#be123c', '#fde047', 1.8);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawRadialGlow(ctx, 0, 0, fl.bloomed ? 30 : 18, fl.bloomed ? 'rgba(244,114,182,0.28)' : 'rgba(148,163,184,0.12)');
          drawKhatamStar(ctx, 0, 0, fl.bloomed ? 16 : 11, 6, 0.55, 0, fl.bloomed ? '#f472b6' : '#475569', fl.bloomed ? '#fef08a' : '#cbd5e1', 1.6);
          ctx.fillStyle = fl.bloomed ? '#fef08a' : '#cbd5e1';
          ctx.beginPath();
          ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Glowing Light Trail
      if (s.trail.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = s.wetTimer > 0 ? 'rgba(96,165,250,0.38)' : 'rgba(253,224,71,0.34)';
        ctx.lineWidth = 10 * ss;
        ctx.beginPath();
        ctx.moveTo(s.trail[0].x, dy(s.trail[0].y));
        for (let i = 1; i < s.trail.length; i++) ctx.lineTo(s.trail[i].x, dy(s.trail[i].y));
        ctx.stroke();

        ctx.strokeStyle = s.wetTimer > 0 ? '#93c5fd' : '#fde047';
        ctx.lineWidth = 4.5 * ss;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6 * ss;
        ctx.stroke();
      }

      // Storm Sovereign Boss
      if (s.boss && !s.boss.defeated) {
        const b = s.boss;
        ctx.save();
        ctx.translate(b.x, dy(b.y));
        ctx.scale(ss, ss);
        drawRadialGlow(ctx, 0, 0, b.radius * 2.2, b.flash > 0 ? 'rgba(255,255,255,0.55)' : 'rgba(96,165,250,0.3)');
        drawAstrolabeRing(ctx, 0, 0, b.radius + 8, -tSec * 1.1, '#60a5fa', '#fde047', 16, 2.8);
        drawKhatamStar(
          ctx,
          0,
          0,
          b.radius,
          10,
          0.62,
          tSec * 0.6,
          b.flash > 0 ? '#ffffff' : '#1e293b',
          '#7dd3fc',
          2.6,
        );
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Sculpted Storm & Rain Clouds (seamless per-lobe union silhouette)
      for (const cl of s.clouds) {
        ctx.save();
        ctx.translate(cl.x, dy(cl.y));
        ctx.scale(ss, ss);
        const rTop = cl.radius * 0.68;
        const rSide = cl.radius * 0.5;
        const xOff = cl.radius * 0.48;
        const drawLobes = (pad: number) => {
          ctx.beginPath();
          ctx.arc(0, -3, rTop + pad, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(-xOff, 5, rSide + pad, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(xOff, 5, rSide + pad, 0, Math.PI * 2);
          ctx.fill();
        };
        drawRadialGlow(ctx, 0, 0, cl.radius * 1.45, cl.kind === 'rain' ? 'rgba(56,189,248,0.18)' : 'rgba(148,163,184,0.14)');
        ctx.fillStyle = cl.kind === 'rain' ? '#60a5fa' : '#cbd5e1';
        drawLobes(2.2);
        const grad = ctx.createLinearGradient(0, -cl.radius * 0.72, 0, cl.radius * 0.65);
        if (cl.kind === 'rain') {
          grad.addColorStop(0, '#334155');
          grad.addColorStop(1, '#0f172a');
        } else {
          grad.addColorStop(0, '#64748b');
          grad.addColorStop(1, '#334155');
        }
        ctx.fillStyle = grad;
        drawLobes(0);
        ctx.fillStyle = cl.kind === 'rain' ? 'rgba(125,211,252,0.18)' : 'rgba(241,245,249,0.18)';
        ctx.beginPath();
        ctx.ellipse(-cl.radius * 0.12, -cl.radius * 0.28, rTop * 0.58, rTop * 0.26, -0.18, 0, Math.PI * 2);
        ctx.fill();
        if (cl.kind === 'rain') {
          drawKhatamStar(ctx, 0, -2, 8, 4, 0.4, Math.PI / 4, '#38bdf8');
        }
        ctx.restore();
      }

      // Faceted Raindrops
      ctx.fillStyle = '#7dd3fc';
      for (const dr of s.raindrops) {
        if (!dr.active) continue;
        const dry = dy(dr.y);
        ctx.beginPath();
        ctx.moveTo(dr.x, dry - 7 * ss);
        ctx.lineTo(dr.x + 3.5 * ss, dry + 1 * ss);
        ctx.lineTo(dr.x, dry + 7 * ss);
        ctx.lineTo(dr.x - 3.5 * ss, dry + 1 * ss);
        ctx.closePath();
        ctx.fill();
      }

      // Faceless Emerald-and-Gold Jeweled Dawn Bee
      ctx.save();
      ctx.translate(s.bee.x, dy(s.bee.y));
      ctx.scale(ss, ss);
      ctx.rotate(s.bee.angle);
      if (s.bee.invuln > 0 && Math.floor(now / 60) % 2 === 0) ctx.globalAlpha = 0.45;
      drawRadialGlow(ctx, 0, 0, 28, 'rgba(253,224,71,0.28)');
      const wingSpread = Math.sin(now * 0.045) * 4.5;
      ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-2, -11 - wingSpread * 0.4, 9.5, 5.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-2, 11 + wingSpread * 0.4, 9.5, 5.2, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Jeweled striped body
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#0f3a2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-2, 0, 12.5, 8.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f3a2e';
      ctx.fillRect(-8, -8, 3.5, 16);
      ctx.fillRect(-1.5, -8.5, 3.5, 17);
      // Faceless emerald crest head (NO eyes/mouth)
      ctx.fillStyle = '#15803d';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(10, 0, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Gold antennae
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(14, -3);
      ctx.lineTo(19, -7);
      ctx.moveTo(14, 3);
      ctx.lineTo(19, 7);
      ctx.stroke();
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

      ctx.restore();

      if (s.boss && !s.boss.defeated && !openWorld) {
        drawCanvasBossBar(
          ctx,
          LOGICAL_W / 2,
          Math.max(-oy / Math.max(0.1, scale) + 34, 36 - oy / Math.max(0.1, scale) * 0.72),
          280,
          isAr ? s.boss.nameAr : s.boss.nameEn,
          s.boss.hp,
          s.boss.maxHp,
          '#60a5fa',
        );
      }

      if (openWorld) {
        drawWorldMinimap(
          ctx,
          LOGICAL_W - 144,
          LOGICAL_H + oy / Math.max(0.1, scale) - 92,
          132,
          80,
          DAWN_WORLD_W,
          DAWN_WORLD_H,
          s.bee.x,
          s.bee.y,
          DAWN_OPEN_WORLD_LANDMARKS.map((lm) => ({
            x: lm.x,
            y: lm.y,
            color: s.owCompleted.has(lm.id) ? '#fde047' : '#6ee7b7',
            active: s.owCompleted.has(lm.id),
            size: 4.5,
          })),
          s.flowers
            .filter((f) => !f.bloomed)
            .map((f) => ({ x: f.x, y: f.y, color: '#f472b6', size: 1.8 })),
          '#fde047',
        );
      }

      ctx.restore();

      if (now - s.lastHudSync > 110) {
        s.lastHudSync = now;
        const bloomed = s.flowers.filter((f) => f.bloomed).length;
        setHud({
          score: s.score,
          best: openWorld
            ? Math.max(progressRef.current.openWorldBest, s.score)
            : Math.max(progressRef.current.bestScore, s.score),
          bloomed,
          totalFlowers: s.flowers.length,
          lives: s.lives,
          streak: s.streak,
          trailShortened: s.wetTimer > 0,
          dashReady: s.bee.dashCd <= 0,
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
    simRef.current.target = { active: true, x: pt.x, y: pt.y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (canvas) canvasRectRef.current = canvas.getBoundingClientRect();
    const pt = screenToLogical(e.clientX, e.clientY);
    simRef.current.target = { active: true, x: pt.x, y: pt.y };
  };

  const onMoveJoy = useCallback((out: JoystickOutput) => {
    simRef.current.joyMove = { nx: out.nx, ny: out.ny };
    if (Math.hypot(out.nx, out.ny) > 0.15) {
      simRef.current.target.active = false;
    }
  }, []);

  const currentStage = DAWN_STAGES[stageIdx % DAWN_STAGES.length];

  return (
    <div
      ref={fsRef}
      dir={isAr ? 'rtl' : 'ltr'}
      className={`${phase === 'title' ? 'min-h-screen overflow-x-hidden' : 'action-game-shell h-[100dvh] max-h-[100dvh] overflow-hidden'} bg-[#071d18] text-[#f8fafc] flex flex-col select-none`}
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
              alt={isAr ? 'نحلة الفجر: تطويق البستان' : 'Dawn Bee: Orchard Loop'}
              width={1376}
              height={768}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-55"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-t from-[#051a14] via-[#051a14]/75 to-[#051a14]/40" />

          <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center gap-5 px-4 py-8">
            <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-xl" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="#0f3a2e" stroke="#fde047" strokeWidth="3.5" />
              <ellipse cx="44" cy="40" rx="16" ry="9" fill="#e0f2fe" opacity="0.82" transform="rotate(-24 44 40)" />
              <ellipse cx="76" cy="40" rx="16" ry="9" fill="#e0f2fe" opacity="0.82" transform="rotate(24 76 40)" />
              <ellipse cx="60" cy="64" rx="22" ry="15" fill="#fbbf24" stroke="#0f3a2e" strokeWidth="3" />
              <rect x="46" y="51" width="7" height="26" rx="2" fill="#0f3a2e" />
              <rect x="61" y="50" width="7" height="28" rx="2" fill="#0f3a2e" />
              <circle cx="80" cy="64" r="9" fill="#15803d" stroke="#fde047" strokeWidth="2.5" />
            </svg>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {isAr ? 'نحلة الفجر: تطويق البستان' : 'Dawn Bee: Orchard Loop'}
            </h1>
            <p className="text-sm sm:text-base text-[#d1fae5] max-w-md leading-relaxed">
              {isAr
                ? '20 مرحلة عبر 4 فصول مع 4 زعماء عواصف، وبستان مفتوح بـ 6 محاريب!'
                : '20 stages across 4 chapters with 4 Storm Bosses and a 6-sanctuary Open Orchard!'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                data-start="true"
                onClick={() => loadStage(0, true)}
                className="min-h-[52px] px-7 rounded-xl bg-[#fde047] hover:bg-[#fef08a] text-[#142a1d] font-extrabold text-base flex items-center gap-2 cursor-pointer shadow-lg transition-colors"
              >
                <Icon name="spa" size={22} />
                {isAr ? 'ابدأ الرحلة' : 'Start Orchard'}
              </button>
              <button
                type="button"
                onClick={enterOpenWorld}
                className="min-h-[52px] px-6 rounded-xl bg-[#10b981] hover:bg-[#34d399] text-[#052e22] font-extrabold text-base flex items-center gap-2 cursor-pointer shadow-lg transition-colors"
              >
                <Icon name="explore" size={22} />
                {isAr ? 'العالم المفتوح مباشرة' : 'Open World Now'}
              </button>
              <button
                type="button"
                onClick={() => setStagePickerOpen(true)}
                className="min-h-[52px] px-5 rounded-xl bg-[#0e3f2d] hover:bg-[#155a41] text-[#fef08a] border border-[#fde047]/40 font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                <Icon name="map" size={20} />
                {isAr ? 'خريطة المراحل (20)' : 'Stages Map (20)'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] px-5 rounded-xl bg-[#0b3124] hover:bg-[#124a37] text-white border border-white/15 font-bold text-sm flex items-center gap-2 cursor-pointer"
              >
                <Icon name="arrow_back" size={18} />
                {isAr ? 'البوابة' : 'Portal'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[48px] px-4 rounded-xl bg-[#0b3124] border border-white/15 text-xs font-bold cursor-pointer"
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
              className={`shrink-0 ${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} rounded-xl bg-[#0b3124] hover:bg-[#124a37] border border-white/15 text-white flex items-center justify-center cursor-pointer shadow-sm`}
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={20} />
            </button>

            <div className="min-w-0 flex-1 text-xs sm:text-sm font-bold leading-tight tabular-nums">
              <div className="text-[#a7f3d0] truncate">
                {isOpenWorld
                  ? isAr
                    ? `العالم المفتوح · المحاريب ${hud.owDone}/6`
                    : `Open World · Shrines ${hud.owDone}/6`
                  : isAr
                    ? `فصل ${currentStage.chapter} · مرحلة ${currentStage.id}/20 · ${currentStage.titleAr}`
                    : `Ch ${currentStage.chapter} · Stage ${currentStage.id}/20 · ${currentStage.titleEn}`}
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-white">
                <span>
                  {isAr ? 'النقاط:' : 'Score:'} <strong className="text-[#fde047]">{hud.score}</strong>
                </span>
                <span className="text-[#a7f3d0] text-[11px]">
                  {isAr ? 'الأعلى:' : 'Best:'} {hud.best}
                </span>
                <span className="text-[11px] text-white/90">
                  {isAr ? `الأزهار ${hud.bloomed}/${hud.totalFlowers}` : `Blooms ${hud.bloomed}/${hud.totalFlowers}`}
                </span>
                <span className="text-[#fda4af] text-[11px]">{'♥'.repeat(Math.max(0, hud.lives))}</span>
                {hud.trailShortened && (
                  <span className="text-[#7dd3fc] text-[11px]">{isAr ? 'ذيل قصير!' : 'Wet trail!'}</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <FullscreenButton
                isFullscreen={isFullscreen}
                onClick={toggleFullscreen}
                isAr={isAr}
                size={isPhoneLandscape ? 18 : 20}
                className={`${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} bg-[#0b3124] hover:bg-[#124a37] border-white/20 text-[#a7f3d0] shadow-sm`}
              />
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
                aria-label={isAr ? 'القائمة والإعدادات' : 'Game Menu'}
                className={`shrink-0 ${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} rounded-xl bg-[#0b3124] hover:bg-[#124a37] border border-[#fde047]/40 text-[#fde047] flex items-center justify-center cursor-pointer shadow-sm`}
              >
                <Icon name={phase === 'paused' ? 'close' : 'menu'} size={22} />
              </button>
            </div>
          </header>

          {banner && !isPhoneLandscape && (
            <div className="w-full max-w-6xl mx-auto px-3 pb-1 text-xs text-[#d1fae5] truncate shrink-0">
              {banner}
            </div>
          )}

          <main className="action-game-main flex-1 w-full max-w-6xl mx-auto px-3 pb-2 flex flex-col gap-1.5 min-h-0">
            <div
              ref={canvasWrapRef}
              className="flex-1 min-h-0 rounded-2xl overflow-hidden border border-[#fde047]/25 bg-[#051a14] shadow-2xl relative"
            >
              <canvas
                ref={canvasRef}
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerDown}
                className="absolute inset-0 w-full h-full block touch-none"
                style={{ touchAction: 'none' }}
              />
            </div>

            <div
              className={`${isTouch ? 'flex' : 'flex xl:hidden'} ${isPhoneLandscape ? 'action-game-dock-float' : 'shrink-0 pt-1 px-1'} items-center justify-between gap-3`}
              dir="ltr"
            >
              <VirtualJoystick
                onChange={onMoveJoy}
                accent="teal"
                size={isPhoneLandscape ? 96 : isCompactLandscape ? 108 : 126}
                ariaLabel={isAr ? 'عصا طيران النحلة' : 'Bee Flight Joystick'}
              />
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  triggerDash();
                }}
                className={`${isPhoneLandscape ? 'min-w-[74px] min-h-[54px] px-4 opacity-90' : 'min-w-[88px] min-h-[68px] px-5'} rounded-2xl border-2 font-extrabold text-sm shadow-lg active:scale-95 touch-none cursor-pointer ${
                  hud.dashReady
                    ? 'bg-[#fde047] border-[#fef9c3] text-[#142a1d]'
                    : 'bg-[#0e3f2d] border-white/15 text-[#94a3b8]'
                }`}
              >
                {isAr ? 'اندفاع' : 'DASH'}
              </button>
            </div>
          </main>
        </div>
      )}

      {/* GAME MENU MODAL */}
      {phase === 'paused' && (
        <div
          className="fixed inset-0 z-40 bg-[#020e0a]/85 flex items-center justify-center p-4"
          onClick={() => setPhase('playing')}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0b3124] border border-[#fde047]/45 p-5 text-center flex flex-col gap-2.5 shadow-2xl"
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
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#0e3f2d] border border-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPhase('playing')}
              className="min-h-[48px] w-full rounded-xl bg-[#fde047] text-[#142a1d] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Icon name="play_arrow" size={20} />
              {isAr ? 'متابعة اللعب' : 'Resume'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => (isOpenWorld ? enterOpenWorld() : loadStage(stageIdx, false))}
                className="min-h-[48px] rounded-xl bg-[#0e3f2d] border border-white/15 text-[#fde047] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="restart_alt" size={18} />
                {isAr ? 'إعادة' : 'Restart'}
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="min-h-[48px] rounded-xl bg-[#0e3f2d] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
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
                className="min-h-[48px] rounded-xl bg-[#0e3f2d] border border-[#fde047]/35 text-[#fef08a] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="map" size={18} />
                {isAr ? 'المراحل (20)' : 'Stages (20)'}
              </button>
              <button
                type="button"
                onClick={enterOpenWorld}
                className="min-h-[48px] rounded-xl bg-[#10b981] text-[#052e22] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="explore" size={18} />
                {isAr ? 'العالم المفتوح' : 'Open World'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[48px] rounded-xl bg-[#144736] border border-white/15 text-[#d1fae5] font-bold text-xs flex items-center justify-center cursor-pointer"
              >
                {isAr ? 'Language: EN' : 'اللغة: عربي'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] rounded-xl bg-[#144736] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="arrow_back" size={16} />
                {isAr ? 'البوابة' : 'Portal Hub'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPhase('title')}
              className="min-h-[48px] w-full rounded-xl bg-[#051a14] border border-white/15 text-[#cbd5e1] font-bold text-xs cursor-pointer"
            >
              {isAr ? 'القائمة الرئيسية' : 'Title Screen'}
            </button>
          </div>
        </div>
      )}

      {/* VICTORY / GAMEOVER */}
      {(phase === 'victory' || phase === 'gameover') && (
        <div className="fixed inset-0 z-40 bg-[#020e0a]/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#0b3124] border border-[#fde047]/50 p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-3xl font-extrabold text-[#fde047]">
              {phase === 'victory'
                ? stageIdx >= DAWN_STAGES.length - 1
                  ? isAr
                    ? 'فتحت البستان المفتوح!'
                    : 'Open Orchard Unlocked!'
                  : isAr
                    ? 'تفتّحت الأزهار كلها!'
                    : 'Orchard Bloomed!'
                : isAr
                  ? 'انقطع خيط النور!'
                  : 'Trail Severed'}
            </h2>
            <p className="text-sm text-[#d1fae5] tabular-nums">
              {isAr
                ? `النقاط: ${hud.score} · الأعلى: ${hud.best}`
                : `Score: ${hud.score} · Best: ${hud.best}`}
            </p>
            <div className="flex flex-wrap gap-2">
              {phase === 'victory' && stageIdx < DAWN_STAGES.length - 1 ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => loadStage(stageIdx + 1, false)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#fde047] text-[#142a1d] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'المرحلة التالية' : 'Next Stage'}
                </button>
              ) : phase === 'victory' ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={enterOpenWorld}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#10b981] text-[#052e22] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'انطلق للعالم المفتوح' : 'Enter Open World'}
                </button>
              ) : (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => (isOpenWorld ? enterOpenWorld() : loadStage(stageIdx, false))}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#fde047] text-[#142a1d] font-extrabold text-sm cursor-pointer"
                >
                  {isAr ? 'إعادة المحاولة' : 'Try Again'}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] px-5 rounded-xl bg-[#144736] text-white font-bold text-sm cursor-pointer"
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
        accentColor="#10b981"
        surfaceClass="bg-[#0b3124]"
        borderClass="border-[#fde047]/40"
        gameTitleAr="نحلة الفجر: تطويق البستان"
        gameTitleEn="Dawn Bee: Orchard Loop"
        stages={DAWN_STAGES}
        currentStageIdx={stageIdx}
        isOpenWorldActive={isOpenWorld}
        progress={progress}
        chapterTitles={DAWN_CHAPTER_TITLES}
        onSelectStage={(idx) => loadStage(idx, false)}
        onEnterOpenWorld={enterOpenWorld}
      />
      {factModal}
    </div>
  );
};
