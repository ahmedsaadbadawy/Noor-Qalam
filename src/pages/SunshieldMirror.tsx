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
  drawAstrolabeRing,
  drawCanvasBossBar,
  drawGeometricLattice,
  drawKhatamStar,
  drawRadialGlow,
  drawWorldMinimap,
  loadCampaignProgress,
  saveCampaignProgress,
  type GameCampaignProgress,
} from '../utils/geometricArt';
import {
  FogOrb,
  OccludingCloud,
  SUNSHIELD_CHAPTER_THEMES,
  SUNSHIELD_CHAPTER_TITLES,
  SUNSHIELD_OPEN_WORLD_LANDMARKS,
  SUNSHIELD_STAGES,
  SUNSHIELD_WORLD_H,
  SUNSHIELD_WORLD_W,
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
const PROGRESS_KEY = 'noor_sunshield_mirror_progress_v2';
const COVER_ART = '/src/assets/images/sunshield_mirror_faceless_1798404858573.jpg';
const COVER_WEBP_SRCSET = optimizedWebpSrcSet(COVER_ART, CARD_OPTIMIZED_WIDTHS);

export const SunshieldMirror: React.FC = () => {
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

  const [progress, setProgress] = useState<GameCampaignProgress>(() =>
    loadCampaignProgress(PROGRESS_KEY, SUNSHIELD_STAGES.length),
  );
  const progressRef = useRef(progress);
  progressRef.current = progress;

  const [stagePickerOpen, setStagePickerOpen] = useState(false);
  const [isOpenWorld, setIsOpenWorld] = useState(false);
  const openWorldRef = useRef(false);
  openWorldRef.current = isOpenWorld;

  const [phase, setPhase] = useState<Phase>(() => (autostart ? 'playing' : 'title'));
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;
  const isCanvasVisible = phase !== 'title';

  const [stageIdx, setStageIdx] = useState(() =>
    Math.max(0, Math.min(SUNSHIELD_STAGES.length - 1, loadCampaignProgress(PROGRESS_KEY, SUNSHIELD_STAGES.length).highestStage - 1)),
  );
  const stageIdxRef = useRef(stageIdx);

  const [hud, setHud] = useState({
    score: 0,
    best: progress.bestScore,
    litCount: 0,
    totalLanterns: 1,
    monstersDefeated: 0,
    totalMonsters: 0,
    timeLeft: 48,
    focusPct: 0,
    inSun: false,
    bossHp: 0,
    bossMaxHp: 0,
    owLit: progress.openWorldLandmarks.length,
    owTotal: SUNSHIELD_OPEN_WORLD_LANDMARKS.length,
  });
  const [banner, setBanner] = useState('');

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const simRef = useRef({
    player: { x: 240, y: 290, vx: 0, vy: 0, shieldNormalAngle: -Math.PI / 4, radius: 18 },
    cam: { x: 0, y: 0 },
    aimWorld: { x: 520, y: 290 },
    focusHeld: false,
    steadyTime: 0,
    lastAngle: -Math.PI / 4,
    timeLeft: 48,
    score: 0,
    shake: 0,
    keys: new Set<string>(),
    joyMove: { nx: 0, ny: 0 },
    joyAim: { active: false, nx: 0, ny: 0 },
    lastPointerType: 'mouse' as 'mouse' | 'touch',
    shafts: [] as SunShaft[],
    lanterns: [] as ValleyLantern[],
    fogOrbs: [] as FogOrb[],
    clouds: [] as OccludingCloud[],
    activeBeam: null as null | { x1: number; y1: number; x2: number; y2: number; focused: boolean },
    guideRay: null as null | { x1: number; y1: number; x2: number; y2: number },
    relayBeams: [] as Array<{ x1: number; y1: number; x2: number; y2: number }>,
    particles: Array.from({ length: 180 }, () => ({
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

  const persistProgress = useCallback((mutator: (prev: GameCampaignProgress) => GameCampaignProgress) => {
    setProgress((prev) => {
      const next = mutator(prev);
      saveCampaignProgress(PROGRESS_KEY, next);
      progressRef.current = next;
      return next;
    });
  }, []);

  const spawnBurst = useCallback((x: number, y: number, color: string, count = 12) => {
    const cap = typeof window !== 'undefined' && window.innerWidth < 640 ? Math.min(8, count) : count;
    const s = simRef.current;
    for (let i = 0; i < cap; i++) {
      const p = s.particles[s.pCursor % s.particles.length];
      s.pCursor++;
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 145;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd;
      p.maxLife = 0.35 + Math.random() * 0.4;
      p.life = p.maxLife;
      p.size = 2 + Math.random() * 3.5;
      p.color = color;
    }
  }, []);

  const loadStage = useCallback(
    (idx: number, resetScore = false) => {
      const safeIdx = Math.max(0, Math.min(SUNSHIELD_STAGES.length - 1, idx));
      const def = SUNSHIELD_STAGES[safeIdx];
      const s = simRef.current;
      s.player = {
        x: def.spawn.x,
        y: def.spawn.y,
        vx: 0,
        vy: 0,
        shieldNormalAngle: -Math.PI / 4,
        radius: 18,
      };
      s.cam = { x: 0, y: 0 };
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
        radius: l.kind === 'relay' ? 28 : 21,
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
      if (def.boss) {
        s.fogOrbs.push({
          id: 99,
          x: def.boss.x,
          y: def.boss.y,
          vx: 0,
          vy: def.boss.vy,
          radius: def.boss.radius,
          hp: def.boss.maxHp,
          maxHp: def.boss.maxHp,
          melted: false,
          isBoss: true,
          bossNameAr: def.boss.nameAr,
          bossNameEn: def.boss.nameEn,
        });
      }
      s.clouds = def.clouds.map((c, k) => ({
        id: k + 1,
        x: c.x,
        y: c.y,
        vx: c.vx,
        width: c.width,
      }));

      setIsOpenWorld(false);
      openWorldRef.current = false;
      stageIdxRef.current = safeIdx;
      setStageIdx(safeIdx);
      setBanner(
        safeIdx === 0
          ? isAr
            ? `${def.titleAr} — ${def.subAr}`
            : `${def.titleEn} — ${def.subEn}`
          : '',
      );
      setHud((prev) => ({
        ...prev,
        score: s.score,
        best: Math.max(prev.best, progressRef.current.bestScore),
        litCount: 0,
        totalLanterns: s.lanterns.length,
        monstersDefeated: 0,
        totalMonsters: s.fogOrbs.length,
        timeLeft: def.timeLimit,
        focusPct: 0,
        inSun: false,
        bossHp: def.boss ? def.boss.maxHp : 0,
        bossMaxHp: def.boss ? def.boss.maxHp : 0,
      }));
      setPhase('playing');
      audioRef.current.tone(isMutedRef.current, 500, 0.14, 'triangle', 0.06, 0, 760);
    },
    [isAr],
  );

  const enterOpenWorld = useCallback(() => {
    const s = simRef.current;
    const savedLit = new Set(progressRef.current.openWorldLandmarks);
    s.player = {
      x: 1600,
      y: 900,
      vx: 0,
      vy: 0,
      shieldNormalAngle: -Math.PI / 4,
      radius: 18,
    };
    s.cam = { x: 1600 - LOGICAL_W / 2, y: 900 - LOGICAL_H / 2 };
    s.aimWorld = { x: 1820, y: 840 };
    s.focusHeld = false;
    s.steadyTime = 0;
    s.timeLeft = 999;
    s.score = 0;
    s.shake = 0;
    s.keys.clear();
    s.activeBeam = null;
    s.guideRay = null;
    s.relayBeams = [];

    // Wide array of sun shafts across the valley
    s.shafts = SUNSHIELD_OPEN_WORLD_LANDMARKS.map((lm, k) => ({
      id: k + 1,
      x: lm.x - 190,
      baseX: lm.x - 190,
      driftAmp: 55,
      driftSpeed: k % 2 === 0 ? 0.55 : -0.5,
      width: 112,
      angleRad: ((85 + (k % 3) * 4) * Math.PI) / 180,
      occluded: false,
    }));
    s.shafts.push({
      id: 99,
      x: 1580,
      baseX: 1580,
      driftAmp: 70,
      driftSpeed: 0.45,
      width: 120,
      angleRad: Math.PI / 2,
      occluded: false,
    });

    s.lanterns = SUNSHIELD_OPEN_WORLD_LANDMARKS.map((lm) => ({
      id: lm.id,
      x: lm.x,
      y: lm.y,
      radius: lm.radius,
      kind: 'relay',
      lit: savedLit.has(lm.id),
      charge: savedLit.has(lm.id) ? 1 : 0,
    }));

    s.fogOrbs = SUNSHIELD_OPEN_WORLD_LANDMARKS.map((lm, k) => ({
      id: k + 1,
      x: lm.x + (k % 2 === 0 ? -90 : 90),
      y: lm.y + 60,
      vx: 0,
      vy: 42,
      radius: 30,
      hp: 1.8,
      maxHp: 1.8,
      melted: false,
    }));

    s.clouds = [
      { id: 1, x: 600, y: 120, vx: 72, width: 140 },
      { id: 2, x: 1800, y: 180, vx: -68, width: 145 },
      { id: 3, x: 2600, y: 920, vx: -76, width: 140 },
    ];

    setIsOpenWorld(true);
    openWorldRef.current = true;
    setBanner(
      isAr
        ? 'وادي النور المفتوح — اعترض الحزم وأضئ الأعمدة الشمسية الستة!'
        : 'Open World Valley — Catch drifting sun shafts and ignite all 6 Solar Pillars!',
    );
    setHud((prev) => ({
      ...prev,
      score: 0,
      best: progressRef.current.openWorldBest,
      litCount: savedLit.size,
      totalLanterns: SUNSHIELD_OPEN_WORLD_LANDMARKS.length,
      monstersDefeated: 0,
      totalMonsters: s.fogOrbs.length,
      timeLeft: 999,
      focusPct: 0,
      inSun: false,
      bossHp: 0,
      bossMaxHp: 0,
      owLit: savedLit.size,
      owTotal: SUNSHIELD_OPEN_WORLD_LANDMARKS.length,
    }));
    setPhase('playing');
    audioRef.current.tone(isMutedRef.current, 560, 0.16, 'triangle', 0.06, 0, 920);
  }, [isAr]);

  useEffect(() => {
    if (autostart) loadStage(0, true);
  }, [autostart, loadStage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (phaseRef.current === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        loadStage(stageIdxRef.current, true);
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        setPhase((p) => (p === 'playing' ? 'paused' : p === 'paused' ? 'playing' : p));
        return;
      }
      if (e.code === 'KeyR' && (phaseRef.current === 'playing' || phaseRef.current === 'paused')) {
        if (openWorldRef.current) enterOpenWorld();
        else loadStage(stageIdxRef.current, false);
        return;
      }
      if (e.code === 'Space') simRef.current.focusHeld = true;
      simRef.current.keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') simRef.current.focusHeld = false;
      simRef.current.keys.delete(e.code);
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
  }, [enterOpenWorld, loadStage]);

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
      simRef.current.shake = Math.max(simRef.current.shake, 0.18);
      spawnBurst(lantern.x, lantern.y, '#fde047', 20);
      audioRef.current.tone(isMutedRef.current, 660 + depth * 140, 0.16, 'triangle', 0.07, 0, 1020);

      if (openWorldRef.current) {
        simRef.current.score += 350;
        persistProgress((prev) => ({
          ...prev,
          openWorldBest: Math.max(prev.openWorldBest, simRef.current.score),
          openWorldLandmarks: Array.from(new Set([...prev.openWorldLandmarks, lantern.id])),
        }));
        const lm = SUNSHIELD_OPEN_WORLD_LANDMARKS.find((l) => l.id === lantern.id);
        setBanner(
          isAr
            ? `أُضيء ${lm?.nameAr ?? 'العمود الشمسي'}! (+${pts + 350})`
            : `${lm?.nameEn ?? 'Solar Pillar'} Lit! (+${pts + 350})`,
        );
        triggerFactRef.current();
      } else {
        const monstersLeft = simRef.current.fogOrbs.filter((o) => !o.melted).length;
        const allLanternsLit = simRef.current.lanterns.every((l) => l.lit);
        if (allLanternsLit && monstersLeft > 0) {
          setBanner(
            isAr
              ? `أضئت كل الفوانيس! اقضِ على الوحوش الحمراء المتبقية (${monstersLeft})!`
              : `All lanterns lit! Defeat remaining red monsters (${monstersLeft})!`,
          );
        } else {
          setBanner(
            depth > 0
              ? isAr ? `ارتداد السلسلة ×${depth >= 2 ? 3 : 2}! +${pts}` : `Relay Chain ×${depth >= 2 ? 3 : 2}! +${pts}`
              : isAr ? `أُضيء الفانوس! +${pts}` : `Lantern Lit! +${pts}`,
          );
        }
      }
    };

    const frame = (now: number) => {
      syncSize();
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      lastTime = now;
      const tSec = now * 0.001;
      const s = simRef.current;
      const openWorld = openWorldRef.current;
      const worldW = openWorld ? SUNSHIELD_WORLD_W : LOGICAL_W;
      const worldH = openWorld ? SUNSHIELD_WORLD_H : LOGICAL_H;
      const def = SUNSHIELD_STAGES[stageIdxRef.current % SUNSHIELD_STAGES.length];
      const theme = openWorld
        ? SUNSHIELD_CHAPTER_THEMES[3]
        : SUNSHIELD_CHAPTER_THEMES[(def.chapter - 1) % SUNSHIELD_CHAPTER_THEMES.length];

      let insideSunNow = false;

      if (phaseRef.current === 'playing') {
        if (!openWorld) {
          s.timeLeft = Math.max(0, s.timeLeft - dt);
          if (s.timeLeft <= 0) {
            persistProgress((prev) => ({
              ...prev,
              bestScore: Math.max(prev.bestScore, s.score),
            }));
            phaseRef.current = 'gameover';
            setPhase('gameover');
            audioRef.current.tone(isMutedRef.current, 190, 0.35, 'sawtooth', 0.06, 0, 90);
          }
        }

        // 1. Explorer flight movement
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
        const flySpeed = s.focusHeld ? 165 : 285;
        s.player.vx += (ix * flySpeed - s.player.vx) * Math.min(1, dt * 10);
        s.player.vy += (iy * flySpeed - s.player.vy) * Math.min(1, dt * 10);
        s.player.x = Math.max(30, Math.min(worldW - 30, s.player.x + s.player.vx * dt));
        s.player.y = Math.max(40, Math.min(worldH - 30, s.player.y + s.player.vy * dt));

        if (openWorld) {
          const targetCamX = Math.max(0, Math.min(worldW - LOGICAL_W, s.player.x - LOGICAL_W / 2));
          const targetCamY = Math.max(0, Math.min(worldH - LOGICAL_H, s.player.y - LOGICAL_H / 2));
          s.cam.x += (targetCamX - s.cam.x) * Math.min(1, dt * 6);
          s.cam.y += (targetCamY - s.cam.y) * Math.min(1, dt * 6);
        } else {
          s.cam.x = 0;
          s.cam.y = 0;
        }

        // 2. Rotate copper shield normal so the reflected ray points toward the mouse cursor (or joystick aim)
        if (s.joyAim.active && Math.hypot(s.joyAim.nx, s.joyAim.ny) > 0.18) {
          s.player.shieldNormalAngle = Math.atan2(s.joyAim.ny, s.joyAim.nx);
        } else if (!isTouch || s.lastPointerType === 'mouse') {
          const rx = s.aimWorld.x - s.player.x;
          const ry = s.aimWorld.y - s.player.y;
          const rLen = Math.hypot(rx, ry);
          if (rLen > 4) {
            const rux = rx / rLen;
            const ruy = ry / rLen;
            const refShaft =
              s.shafts.find((sh) => isPlayerInsideSunShaft(s.player.x, s.player.y, sh)) ??
              s.shafts.reduce<SunShaft | null>((best, sh) => {
                if (!best) return sh;
                return Math.abs(sh.x - s.player.x) < Math.abs(best.x - s.player.x) ? sh : best;
              }, null);
            if (refShaft) {
              const inX = Math.cos(refShaft.angleRad);
              const inY = Math.sin(refShaft.angleRad);
              // Specular reflection normal bisects -inDir and desired outgoing ray r
              const nx = rux - inX;
              const ny = ruy - inY;
              const nLen = Math.hypot(nx, ny);
              s.player.shieldNormalAngle =
                nLen > 0.08 ? Math.atan2(ny / nLen, nx / nLen) : Math.atan2(ruy, rux);
            } else {
              s.player.shieldNormalAngle = Math.atan2(ruy, rux);
            }
          }
        }

        if (Math.abs(s.player.shieldNormalAngle - s.lastAngle) < 0.04) {
          s.steadyTime = Math.min(1.5, s.steadyTime + dt);
        } else {
          s.steadyTime = Math.max(0, s.steadyTime - dt * 2.5);
        }
        s.lastAngle = s.player.shieldNormalAngle;

        // 3. Clouds & sun shaft occlusion
        for (const cl of s.clouds) {
          cl.x += cl.vx * dt;
          if (cl.x < 80 || cl.x > worldW - 80) cl.vx *= -1;
        }
        for (const sh of s.shafts) {
          sh.x = sh.baseX + Math.sin(tSec * sh.driftSpeed) * sh.driftAmp;
          sh.occluded = s.clouds.some((cl) => Math.abs(cl.x - sh.x) < cl.width * 0.42 && !openWorld);
        }

        // 4. Red monsters patrol & cool hit flash
        for (const orb of s.fogOrbs) {
          if (orb.melted) continue;
          if (orb.hitFlash && orb.hitFlash > 0) orb.hitFlash = Math.max(0, orb.hitFlash - dt * 6);
          orb.x += orb.vx * dt;
          orb.y += orb.vy * dt;
          if (orb.x < 60 || orb.x > worldW - 60) orb.vx *= -1;
          if (orb.y < 80 || orb.y > worldH - 60) orb.vy *= -1;
        }

        // 5. Real Specular Reflection & Relay Chain Resolution
        const activeShaft = s.shafts.find((sh) => isPlayerInsideSunShaft(s.player.x, s.player.y, sh));
        insideSunNow = Boolean(activeShaft);
        s.relayBeams = [];

        if (activeShaft) {
          const inX = Math.cos(activeShaft.angleRad);
          const inY = Math.sin(activeShaft.angleRad);
          const refDir = computeReflectedRayDirection(inX, inY, s.player.shieldNormalAngle);
          const beamLen = 960;
          const x1 = s.player.x;
          const y1 = s.player.y;
          let x2 = x1 + refDir.dx * beamLen;
          let y2 = y1 + refDir.dy * beamLen;

          const focused = s.focusHeld || s.steadyTime > 0.72;
          const dmgMult = focused ? 2.4 : 1.0;

          let closestT = 1.0;
          let blockedFog: FogOrb | null = null;
          for (const orb of s.fogOrbs) {
            if (orb.melted) continue;
            const res = segmentHitsCircle(x1, y1, x2, y2, orb.x, orb.y, orb.radius);
            if (res.hit && res.t < closestT) {
              closestT = res.t;
              blockedFog = orb;
            }
          }
          if (blockedFog) {
            x2 = x1 + (x2 - x1) * closestT;
            y2 = y1 + (y2 - y1) * closestT;
            blockedFog.hp -= dt * dmgMult;
            blockedFog.hitFlash = 1;
            if (Math.random() < 0.45) spawnBurst(x2, y2, Math.random() < 0.5 ? '#f87171' : '#fde047', 2);
            if (blockedFog.hp <= 0) {
              blockedFog.melted = true;
              const pts = blockedFog.isBoss ? 700 : scoreFogMelt(focused);
              s.score += pts;
              s.shake = Math.max(s.shake, blockedFog.isBoss ? 0.35 : 0.24);
              spawnBurst(blockedFog.x, blockedFog.y, focused ? '#fef08a' : '#ef4444', blockedFog.isBoss ? 34 : 22);
              spawnBurst(blockedFog.x, blockedFog.y, '#fca5a5', blockedFog.isBoss ? 14 : 8);
              audioRef.current.tone(isMutedRef.current, 720, 0.16, 'triangle', 0.075, 0, 1180);
              const unlitLeft = s.lanterns.filter((l) => !l.lit).length;
              const monstersLeft = s.fogOrbs.filter((o) => !o.melted).length;
              if (!openWorld && monstersLeft === 0 && unlitLeft > 0) {
                setBanner(
                  isAr
                    ? `قضيت على كل الوحوش! أضئ الفوانيس المتبقية (${unlitLeft})! +${pts}`
                    : `All monsters defeated! Light remaining lanterns (${unlitLeft})! +${pts}`,
                );
              } else {
                setBanner(
                  blockedFog.isBoss
                    ? isAr ? `هزمت زعيم الوحوش! +${pts}` : `Boss defeated! +${pts}`
                    : focused
                      ? isAr ? `قضيت على وحش أحمر بالتركيز! +${pts}` : `Focus Takedown! +${pts}`
                      : isAr ? `قضيت على وحش أحمر! +${pts}` : `Monster Defeated! +${pts}`,
                );
              }
            }
          }

          s.activeBeam = { x1, y1, x2, y2, focused };
          s.guideRay = null;

          for (const lantern of s.lanterns) {
            const hit = segmentHitsCircle(x1, y1, x2, y2, lantern.x, lantern.y, lantern.radius + 6);
            if (hit.hit) {
              lantern.charge = Math.min(1, lantern.charge + dt * (focused ? 2.6 : 1.7));
              if (!lantern.lit && lantern.charge >= 1) igniteLantern(lantern, 0);
            }
          }
        } else {
          s.activeBeam = null;
          if (!s.joyAim.active && (!isTouch || s.lastPointerType === 'mouse')) {
            s.guideRay = null;
          } else {
            const nearestShaft = s.shafts.reduce<SunShaft | null>((best, sh) => {
              if (!best) return sh;
              return Math.abs(sh.x - s.player.x) < Math.abs(best.x - s.player.x) ? sh : best;
            }, null);
            const inX = nearestShaft ? Math.cos(nearestShaft.angleRad) : 0;
            const inY = nearestShaft ? Math.sin(nearestShaft.angleRad) : 1;
            const previewDir = computeReflectedRayDirection(inX, inY, s.player.shieldNormalAngle);
            s.guideRay = {
              x1: s.player.x,
              y1: s.player.y,
              x2: s.player.x + previewDir.dx * 210,
              y2: s.player.y + previewDir.dy * 210,
            };
          }
        }

        // Propagate Relay Chains
        const queue: Array<{ l: ValleyLantern; depth: number }> = s.lanterns
          .filter((l) => l.lit && l.kind === 'relay' && l.relayTargets?.length)
          .map((l) => ({ l, depth: 0 }));
        const visited = new Set<number>();
        while (queue.length > 0) {
          const { l, depth } = queue.shift()!;
          if (visited.has(l.id)) continue;
          visited.add(l.id);
          for (const targetId of l.relayTargets ?? []) {
            const target = s.lanterns.find((x) => x.id === targetId);
            if (!target) continue;
            s.relayBeams.push({ x1: l.x, y1: l.y, x2: target.x, y2: target.y });
            if (!target.lit) {
              target.charge = Math.min(1, target.charge + dt * 2.2);
              if (target.charge >= 1) igniteLantern(target, depth + 1);
            }
            if (target.lit && target.kind === 'relay') {
              queue.push({ l: target, depth: depth + 1 });
            }
          }
        }

        if (!openWorld) {
          const monstersAlive = s.fogOrbs.filter((o) => !o.melted).length;
          if (s.lanterns.length > 0 && s.lanterns.every((l) => l.lit) && monstersAlive === 0 && phaseRef.current === 'playing') {
            const timeBonus = Math.round(s.timeLeft) * 10;
            s.score += timeBonus;
            const stars = s.timeLeft > def.timeLimit * 0.45 ? 3 : s.timeLeft > def.timeLimit * 0.2 ? 2 : 1;
            const clearedId = def.id;
            const isFinal = clearedId === SUNSHIELD_STAGES.length;
            persistProgress((prev) => ({
              ...prev,
              highestStage: Math.max(prev.highestStage, Math.min(SUNSHIELD_STAGES.length, clearedId + 1)),
              stars: { ...prev.stars, [clearedId]: Math.max(prev.stars[clearedId] ?? 0, stars) },
              bestScore: Math.max(prev.bestScore, s.score),
              openWorldUnlocked: prev.openWorldUnlocked || isFinal,
            }));
            addXp(Math.max(45, Math.round(s.score / 12)));
            phaseRef.current = 'victory';
            setPhase('victory');
            triggerFactRef.current();
            setBanner(isAr ? `مكافأة السرعة +${timeBonus}` : `Speed Bonus +${timeBonus}`);
            audioRef.current.tone(isMutedRef.current, 523.25, 0.14, 'triangle', 0.08, 0);
            audioRef.current.tone(isMutedRef.current, 783.99, 0.16, 'triangle', 0.08, 0.12);
            audioRef.current.tone(isMutedRef.current, 1046.5, 0.28, 'sine', 0.09, 0.24);
          }
        }
      }

      // ── RENDER ──
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;
      const vt = computeViewportTransform(cw, ch, LOGICAL_W, LOGICAL_H);
      const { scale, ox, oy } = vt;
      const ys = openWorld ? 1 : vt.yStretch;
      const ss = openWorld ? 1 : vt.spriteScale;
      const dy = (y: number) => spreadLogicalY(y, LOGICAL_H, ys);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const valley = ctx.createLinearGradient(0, 0, 0, ch);
      valley.addColorStop(0, theme.bgTop);
      valley.addColorStop(0.65, theme.bgMid);
      valley.addColorStop(1, theme.bgBottom);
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
      const ridgeDrop = ys > 1.01 ? Math.min(260, (oy / Math.max(0.1, scale)) * 0.55) : 0;

      // Subtle sky geometric lattice
      drawGeometricLattice(
        ctx,
        -(s.cam.x % 120),
        -padTop - (s.cam.y % 120),
        LOGICAL_W + 160,
        padTop + padBottom + 160,
        120,
        theme.latticeStroke,
        1,
        tSec * 0.12,
      );

      // Far parallax mountain ridge silhouette
      ctx.fillStyle = 'rgba(7, 22, 26, 0.72)';
      ctx.beginPath();
      ctx.moveTo(0, padBottom);
      for (let mx = -60; mx <= LOGICAL_W + 100; mx += 120) {
        const shift = (s.cam.x * 0.18) % 120;
        const peak = 270 + ridgeDrop + Math.sin((mx + shift) * 0.015) * 80;
        ctx.lineTo(mx - shift, peak);
      }
      ctx.lineTo(LOGICAL_W + 60, padBottom);
      ctx.closePath();
      ctx.fill();

      // Near mountain silhouette
      ctx.fillStyle = 'rgba(5, 16, 18, 0.9)';
      ctx.beginPath();
      ctx.moveTo(0, padBottom);
      for (let mx = -80; mx <= LOGICAL_W + 140; mx += 140) {
        const shift = (s.cam.x * 0.35) % 140;
        const peak = 345 + ridgeDrop + Math.cos((mx + shift) * 0.02) * 68;
        ctx.lineTo(mx - shift, peak);
      }
      ctx.lineTo(LOGICAL_W + 80, padBottom);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.translate(-s.cam.x, -s.cam.y);

      // Volumetric Golden Sun Shafts
      for (const sh of s.shafts) {
        if (sh.occluded) continue;
        const cot = Math.cos(sh.angleRad) / Math.max(0.2, Math.sin(sh.angleRad));
        const topY = s.cam.y - padTop;
        const botY = s.cam.y + padBottom;
        const dxTop = topY * cot;
        const dxBottom = botY * cot;
        const grad = ctx.createLinearGradient(sh.x + dxTop, topY, sh.x + dxBottom, botY);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.4)');
        grad.addColorStop(0.5, 'rgba(253, 224, 71, 0.16)');
        grad.addColorStop(1, 'rgba(251, 191, 36, 0.04)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(sh.x + dxTop - sh.width * 0.44, topY);
        ctx.lineTo(sh.x + dxTop + sh.width * 0.44, topY);
        ctx.lineTo(sh.x + dxBottom + sh.width * 0.72, botY);
        ctx.lineTo(sh.x + dxBottom - sh.width * 0.72, botY);
        ctx.closePath();
        ctx.fill();
      }

      // Smart Dotted Aim Guide
      if (s.guideRay) {
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.52)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(s.guideRay.x1, dy(s.guideRay.y1));
        ctx.lineTo(s.guideRay.x2, dy(s.guideRay.y2));
        ctx.stroke();
        ctx.restore();
      }

      // Relay Bounce Beams
      for (const rb of s.relayBeams) {
        ctx.strokeStyle = 'rgba(251,191,36,0.38)';
        ctx.lineWidth = 10 * ss;
        ctx.beginPath();
        ctx.moveTo(rb.x1, dy(rb.y1));
        ctx.lineTo(rb.x2, dy(rb.y2));
        ctx.stroke();
        ctx.strokeStyle = '#fef9c3';
        ctx.lineWidth = 2.6 * ss;
        ctx.stroke();
      }

      // Active Reflected Laser Beam
      if (s.activeBeam) {
        ctx.strokeStyle = s.activeBeam.focused ? 'rgba(254,240,138,0.45)' : 'rgba(245,158,11,0.38)';
        ctx.lineWidth = (s.activeBeam.focused ? 16 : 20) * ss;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.activeBeam.x1, dy(s.activeBeam.y1));
        ctx.lineTo(s.activeBeam.x2, dy(s.activeBeam.y2));
        ctx.stroke();
        ctx.strokeStyle = s.activeBeam.focused ? '#fde047' : '#f59e0b';
        ctx.lineWidth = (s.activeBeam.focused ? 6.5 : 9) * ss;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = (s.activeBeam.focused ? 3 : 1.8) * ss;
        ctx.stroke();
      }

      // Ornate Stained-Glass Dome Lanterns
      for (const l of s.lanterns) {
        ctx.save();
        ctx.translate(l.x, dy(l.y));
        ctx.scale(ss, ss);
        if (l.lit) {
          drawRadialGlow(ctx, 0, 0, l.radius * 2.4, 'rgba(253,224,71,0.34)');
        }
        drawAstrolabeRing(
          ctx,
          0,
          0,
          l.radius + 5,
          tSec * (l.kind === 'relay' ? 0.65 : 0.25),
          l.kind === 'relay' ? '#67e8f9' : theme.brass,
          l.lit ? '#fef08a' : '#94a3b8',
          l.kind === 'relay' ? 16 : 8,
          1.8,
        );
        ctx.fillStyle = l.lit ? '#fbbf24' : '#0f2529';
        ctx.strokeStyle = l.kind === 'relay' ? '#67e8f9' : '#fde047';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, l.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Khatam stained-glass star inside
        drawKhatamStar(
          ctx,
          0,
          0,
          l.radius * 0.62,
          l.kind === 'relay' ? 8 : 6,
          0.5,
          tSec * 0.3,
          l.lit ? '#fffbeb' : '#1e3a3e',
          l.lit ? '#b45309' : '#64748b',
          1,
        );

        if (!l.lit && l.charge > 0) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(0, 0, l.radius + 9, -Math.PI / 2, -Math.PI / 2 + l.charge * Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Crimson Shadow Monsters & Eclipse Boss Beast
      let activeBoss: FogOrb | null = null;
      for (const orb of s.fogOrbs) {
        if (orb.melted) continue;
        if (orb.isBoss) activeBoss = orb;
        const pct = Math.max(0, Math.min(1, orb.hp / orb.maxHp));
        const flash = orb.hitFlash ?? 0;
        const bob = Math.sin(tSec * (orb.isBoss ? 3.2 : 4.6) + orb.id * 1.7) * (orb.isBoss ? 4 : 2.8);
        const pulse = 1 + Math.sin(tSec * (orb.isBoss ? 4.5 : 6.0) + orb.id) * 0.055;
        const rr = orb.radius * (0.78 + pct * 0.22) * pulse;
        ctx.save();
        ctx.translate(orb.x, dy(orb.y) + bob);
        ctx.scale(ss, ss);

        if (orb.isBoss) {
          // Fiery crimson boss aura & rotating astrolabe seal
          drawRadialGlow(ctx, 0, 0, rr * 2.25, flash > 0.2 ? 'rgba(254,240,138,0.42)' : 'rgba(239,68,68,0.38)');
          drawAstrolabeRing(ctx, 0, 0, rr + 11, -tSec * 1.0, '#ef4444', '#fde047', 16, 2.8);

          // Flaring jagged spikes around boss body
          const spikeCount = 10;
          ctx.fillStyle = flash > 0.25 ? '#fef08a' : '#7f1d1d';
          ctx.strokeStyle = flash > 0.25 ? '#ffffff' : '#f87171';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < spikeCount * 2; i++) {
            const a = (i / (spikeCount * 2)) * Math.PI * 2 + tSec * 0.55;
            const rad = i % 2 === 0 ? rr * 1.24 + Math.sin(tSec * 7 + i) * 3.5 : rr * 0.78;
            if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Curved crown horns
          ctx.fillStyle = flash > 0.25 ? '#fef3c7' : '#450a0a';
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 2.2;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(side * rr * 0.34, -rr * 0.56);
            ctx.quadraticCurveTo(side * rr * 0.92, -rr * 1.08, side * rr * 0.62, -rr * 1.38);
            ctx.quadraticCurveTo(side * rr * 0.42, -rr * 0.95, side * rr * 0.14, -rr * 0.68);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }

          // Molten crimson armored core
          const bossGrad = ctx.createRadialGradient(-rr * 0.18, -rr * 0.2, rr * 0.1, 0, 0, rr * 0.85);
          bossGrad.addColorStop(0, flash > 0.25 ? '#fef08a' : '#ff4d4d');
          bossGrad.addColorStop(0.55, flash > 0.25 ? '#f97316' : '#b91c1c');
          bossGrad.addColorStop(1, '#3b0707');
          ctx.fillStyle = bossGrad;
          ctx.beginPath();
          ctx.arc(0, 0, rr * 0.78, 0, Math.PI * 2);
          ctx.fill();

          // Glowing fierce slanted eye-slits
          ctx.fillStyle = flash > 0.2 ? '#ffffff' : '#fef08a';
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(side * rr * 0.14, -rr * 0.04);
            ctx.lineTo(side * rr * 0.48, -rr * 0.24);
            ctx.lineTo(side * rr * 0.38, rr * 0.06);
            ctx.closePath();
            ctx.fill();
          }

          // Jagged glowing maw slit
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(-rr * 0.34, rr * 0.26);
          ctx.lineTo(-rr * 0.16, rr * 0.18);
          ctx.lineTo(0, rr * 0.31);
          ctx.lineTo(rr * 0.16, rr * 0.18);
          ctx.lineTo(rr * 0.34, rr * 0.26);
          ctx.stroke();
        } else {
          // Red monster aura
          drawRadialGlow(ctx, 0, 0, rr * 1.9, flash > 0.2 ? 'rgba(254,240,138,0.4)' : 'rgba(239,68,68,0.34)');

          // Oscillating ember claw/spikes
          const clawCount = 6;
          ctx.fillStyle = flash > 0.25 ? '#fde68a' : '#7f1d1d';
          for (let i = 0; i < clawCount; i++) {
            const a = (i / clawCount) * Math.PI * 2 + Math.sin(tSec * 3.8 + orb.id) * 0.18;
            const tipR = rr * 1.28;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a - 0.22) * rr * 0.65, Math.sin(a - 0.22) * rr * 0.65);
            ctx.lineTo(Math.cos(a) * tipR, Math.sin(a) * tipR);
            ctx.lineTo(Math.cos(a + 0.22) * rr * 0.65, Math.sin(a + 0.22) * rr * 0.65);
            ctx.closePath();
            ctx.fill();
          }

          // Two curved crimson horns
          ctx.fillStyle = flash > 0.25 ? '#fef3c7' : '#450a0a';
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 1.6;
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(side * rr * 0.35, -rr * 0.55);
            ctx.quadraticCurveTo(side * rr * 0.9, -rr * 1.02, side * rr * 0.56, -rr * 1.32);
            ctx.quadraticCurveTo(side * rr * 0.36, -rr * 0.88, side * rr * 0.12, -rr * 0.68);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }

          // Fiery red monster body
          const mGrad = ctx.createRadialGradient(-rr * 0.22, -rr * 0.22, rr * 0.1, 0, 0, rr);
          mGrad.addColorStop(0, flash > 0.25 ? '#fef08a' : '#ff5555');
          mGrad.addColorStop(0.58, flash > 0.25 ? '#fb923c' : '#dc2626');
          mGrad.addColorStop(1, '#580b0b');
          ctx.fillStyle = mGrad;
          ctx.strokeStyle = flash > 0.25 ? '#ffffff' : '#fca5a5';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, rr * 0.88, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Glowing menacing eyes
          ctx.fillStyle = flash > 0.2 ? '#ffffff' : '#fef08a';
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(side * rr * 0.12, -rr * 0.02);
            ctx.lineTo(side * rr * 0.44, -rr * 0.22);
            ctx.lineTo(side * rr * 0.36, rr * 0.09);
            ctx.closePath();
            ctx.fill();
          }

          // Jagged mouth grin
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-rr * 0.32, rr * 0.28);
          ctx.lineTo(-rr * 0.14, rr * 0.2);
          ctx.lineTo(0, rr * 0.32);
          ctx.lineTo(rr * 0.14, rr * 0.2);
          ctx.lineTo(rr * 0.32, rr * 0.28);
          ctx.stroke();

          // Compact HP arc under wounded red monsters
          if (pct < 0.99) {
            ctx.strokeStyle = 'rgba(0,0,0,0.45)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, rr + 7, Math.PI * 0.2, Math.PI * 0.8);
            ctx.stroke();
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, rr + 7, Math.PI * 0.2, Math.PI * (0.2 + 0.6 * pct));
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Canopy Occluding Clouds
      for (const cl of s.clouds) {
        const cly = dy(cl.y);
        ctx.save();
        ctx.translate(cl.x, cly);
        ctx.scale(ss, ss);
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-cl.width / 2, -18, cl.width, 36, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(-cl.width * 0.22, -10, 18, 0, Math.PI * 2);
        ctx.arc(cl.width * 0.18, -8, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Faceless Explorer + Flowing Scarf + Engraved Copper Mirror Shield
      ctx.save();
      ctx.translate(s.player.x, dy(s.player.y));
      ctx.scale(ss, ss);
      drawRadialGlow(ctx, 0, 0, 32, insideSunNow ? 'rgba(254,240,138,0.34)' : 'rgba(20,184,166,0.18)');
      // Flowing scarf ribbon
      const scarfWave = Math.sin(tSec * 8) * 6;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 6);
      ctx.quadraticCurveTo(-18, 12 + scarfWave, -30, 6 - scarfWave * 0.6);
      ctx.stroke();
      // Cloaked shoulders & featureless amber visor helmet (NO eyes/nose/mouth)
      ctx.fillStyle = '#0f766e';
      ctx.strokeStyle = '#99f6e4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -1, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Engraved curved copper mirror shield
      ctx.rotate(s.player.shieldNormalAngle);
      ctx.strokeStyle = insideSunNow ? '#fef08a' : '#d97706';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(-8, 0, 26, -0.78, 0.78);
      ctx.stroke();
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(-8, 0, 28, -0.68, 0.68);
      ctx.stroke();
      ctx.restore();

      // Subtle mouse aim guide line on desktop so players see reflection targeting immediately
      if (phaseRef.current === 'playing' && !s.joyAim.active && (!isTouch || s.lastPointerType === 'mouse')) {
        ctx.save();
        ctx.strokeStyle = insideSunNow ? 'rgba(254, 240, 138, 0.25)' : 'rgba(253, 224, 71, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(s.player.x, dy(s.player.y));
        ctx.lineTo(s.aimWorld.x, dy(s.aimWorld.y));
        ctx.stroke();
        ctx.restore();
      }

      // Pooled Particles
      for (const p of s.particles) {
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, dy(p.y), p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore(); // end camera translate

      if (activeBoss && !openWorld) {
        drawCanvasBossBar(
          ctx,
          LOGICAL_W / 2,
          Math.max(-oy / Math.max(0.1, scale) + 32, 28 - oy / Math.max(0.1, scale) * 0.72),
          300,
          isAr ? activeBoss.bossNameAr ?? 'زعيم الوحوش' : activeBoss.bossNameEn ?? 'Crimson Boss',
          activeBoss.hp,
          activeBoss.maxHp,
          '#ef4444',
          theme.brass,
        );
      }

      if (openWorld) {
        drawWorldMinimap(
          ctx,
          LOGICAL_W - 148,
          LOGICAL_H + oy / Math.max(0.1, scale) - 94,
          136,
          82,
          worldW,
          worldH,
          s.player.x,
          s.player.y,
          s.lanterns.map((l) => ({
            x: l.x,
            y: l.y,
            color: l.lit ? '#fde047' : '#38bdf8',
            active: l.lit,
          })),
          s.fogOrbs
            .filter((o) => !o.melted)
            .map((o) => ({ x: o.x, y: o.y, color: '#ef4444', size: 2.6 })),
          theme.brass,
        );
      }

      ctx.restore();

      hudAccum += dt;
      if (hudAccum >= 0.11) {
        hudAccum = 0;
        const litCount = s.lanterns.filter((l) => l.lit).length;
        const monstersDefeated = s.fogOrbs.filter((o) => o.melted).length;
        const focusPct = Math.min(100, Math.round(s.focusHeld ? 100 : (s.steadyTime / 0.72) * 100));
        setHud({
          score: s.score,
          best: openWorld
            ? Math.max(progressRef.current.openWorldBest, s.score)
            : Math.max(progressRef.current.bestScore, s.score),
          litCount,
          totalLanterns: s.lanterns.length,
          monstersDefeated,
          totalMonsters: s.fogOrbs.length,
          timeLeft: Math.ceil(s.timeLeft),
          focusPct,
          inSun: insideSunNow,
          bossHp: activeBoss ? activeBoss.hp : 0,
          bossMaxHp: activeBoss ? activeBoss.maxHp : 0,
          owLit: litCount,
          owTotal: SUNSHIELD_OPEN_WORLD_LANDMARKS.length,
        });
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(animId);
      stopObservingResize();
    };
  }, [isCanvasVisible, addXp, isAr, isTouch, persistProgress, spawnBurst]);

  const canvasRectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const clearRect = () => {
      canvasRectRef.current = null;
    };
    window.addEventListener('resize', clearRect);
    return () => window.removeEventListener('resize', clearRect);
  }, []);

  const screenToLogical = useCallback((clientX: number, clientY: number) => {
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
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    simRef.current.lastPointerType = e.pointerType === 'mouse' ? 'mouse' : 'touch';
    simRef.current.aimWorld = screenToLogical(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (canvas) canvasRectRef.current = canvas.getBoundingClientRect();
    simRef.current.lastPointerType = e.pointerType === 'mouse' ? 'mouse' : 'touch';
    simRef.current.aimWorld = screenToLogical(e.clientX, e.clientY);
    simRef.current.focusHeld = true;
  };

  const handlePointerUp = () => {
    canvasRectRef.current = null;
    simRef.current.focusHeld = false;
  };

  const onMoveJoy = useCallback((out: JoystickOutput) => {
    simRef.current.joyMove = { nx: out.nx, ny: out.ny };
  }, []);

  const onAimJoy = useCallback((out: JoystickOutput) => {
    simRef.current.joyAim = { active: Math.hypot(out.nx, out.ny) > 0.15, nx: out.nx, ny: out.ny };
  }, []);

  const currentStage = SUNSHIELD_STAGES[stageIdx % SUNSHIELD_STAGES.length];

  return (
    <div
      ref={fsRef}
      dir={isAr ? 'rtl' : 'ltr'}
      className={`${phase === 'title' ? 'min-h-screen overflow-x-hidden' : 'action-game-shell h-[100dvh] max-h-[100dvh] overflow-hidden'} bg-[#061618] text-[#f8fafc] flex flex-col select-none`}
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
              alt={isAr ? 'حامل الدرع العاكس' : 'Sunshield Mirror'}
              width={1376}
              height={768}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover opacity-55"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-t from-[#051415] via-[#051415]/75 to-[#051415]/40" />

          <div className="relative z-10 max-w-xl w-full flex flex-col items-center text-center gap-5 px-4 py-8">
            <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-xl" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="#0d2e32" stroke="#f59e0b" strokeWidth="3.5" />
              <line x1="26" y1="22" x2="60" y2="62" stroke="#fef08a" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
              <line x1="60" y1="62" x2="96" y2="34" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
              <path d="M40 72 Q60 56 80 72" fill="none" stroke="#d97706" strokeWidth="7" strokeLinecap="round" />
            </svg>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              {isAr ? 'حامل الدرع العاكس' : 'Sunshield Mirror'}
            </h1>
            <p className="text-sm sm:text-base text-[#ccfbf1] max-w-md leading-relaxed">
              {isAr
                ? '20 وادياً عبر 4 فصول مع 4 زعماء كسوف، ووادي نور مفتوح بـ 6 أعمدة شمسية!'
                : '20 valleys across 4 chapters with 4 Eclipse Bosses and a 6-pillar Open World!'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                data-start="true"
                onClick={() => loadStage(stageIdx, true)}
                className="min-h-[52px] px-8 py-3 rounded-2xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#1c1102] font-extrabold text-base sm:text-lg shadow-lg cursor-pointer active:scale-95 transition-transform"
              >
                {isAr
                  ? stageIdx > 0 ? `تابع المرحلة ${stageIdx + 1}` : 'اعكس الشعاع'
                  : stageIdx > 0 ? `Continue Stage ${stageIdx + 1}` : 'Reflect Light'}
              </button>
              <button
                type="button"
                onClick={enterOpenWorld}
                className="min-h-[52px] px-5 py-3 rounded-2xl bg-[#0e7490] hover:bg-[#0891b2] text-white font-extrabold text-sm sm:text-base shadow-lg cursor-pointer"
              >
                {isAr ? 'العالم المفتوح مباشرة' : 'Open World Now'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setStagePickerOpen(true)}
                className="min-h-[48px] px-4 rounded-xl bg-[#0e3236] hover:bg-[#14474d] border border-white/15 text-[#ccfbf1] font-bold text-sm cursor-pointer"
              >
                {isAr ? 'خريطة المراحل (20)' : 'Stages Map (20)'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] px-4 rounded-xl bg-[#0e3236] hover:bg-[#14474d] border border-white/15 text-white font-bold text-sm cursor-pointer"
              >
                {isAr ? 'البوابة' : 'Hub'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[48px] min-w-[48px] px-3 rounded-xl bg-[#0e3236] hover:bg-[#14474d] border border-white/15 text-[#fde68a] font-bold text-sm cursor-pointer"
              >
                {isAr ? 'EN' : 'AR'}
              </button>
            </div>

            <p className="text-xs text-[#5eead4] pt-2">
              {isAr
                ? 'WASD/الأسهم للتحليق · الفأرة لتدوير الدرع · اضغط مطوّلاً أو Space لليزر التركيز · Esc إيقاف'
                : 'WASD/Arrows Fly · Pointer Angles Shield · Hold Click/Space Focus Beam · Esc Pause'}
            </p>
          </div>
        </div>
      )}

      {/* GAMEPLAY SHELL */}
      {phase !== 'title' && (
        <>
          <header className="action-game-header w-full max-w-6xl mx-auto px-3 pt-2 pb-1 flex items-center justify-between gap-2 z-20 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              aria-label={isAr ? 'العودة إلى البوابة' : 'Go Back'}
              className={`shrink-0 ${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} rounded-xl bg-[#0d2d30] hover:bg-[#14474d] border border-white/15 text-white flex items-center justify-center cursor-pointer shadow-sm`}
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={20} />
            </button>

            <div className="min-w-0 flex-1 text-xs sm:text-sm font-bold leading-tight tabular-nums">
              <div className="text-[#5eead4] font-semibold truncate">
                {isOpenWorld
                  ? isAr
                    ? `العالم المفتوح · الأعمدة ${hud.owLit}/${hud.owTotal}`
                    : `Open World · Pillars ${hud.owLit}/${hud.owTotal}`
                  : isAr
                    ? `فصل ${currentStage.chapter} · مرحلة ${currentStage.id}/20 · ${currentStage.titleAr}`
                    : `Ch.${currentStage.chapter} · Stage ${currentStage.id}/20 · ${currentStage.titleEn}`}
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs">
                <span className="text-[#fde047]">{isAr ? `النقاط: ${hud.score}` : `Score: ${hud.score}`}</span>
                <span className="text-[#99f6e4] text-[11px]">{isAr ? `الأعلى: ${hud.best}` : `Best: ${hud.best}`}</span>
                <span className="text-[#fef08a] text-[11px]">
                  {isAr ? `الفوانيس ${hud.litCount}/${hud.totalLanterns}` : `Lanterns ${hud.litCount}/${hud.totalLanterns}`}
                </span>
                {hud.totalMonsters > 0 && (
                  <span className={`text-[11px] ${hud.monstersDefeated < hud.totalMonsters ? 'text-[#f87171]' : 'text-[#34d399]'}`}>
                    {isAr ? `الوحوش ${hud.monstersDefeated}/${hud.totalMonsters}` : `Monsters ${hud.monstersDefeated}/${hud.totalMonsters}`}
                  </span>
                )}
                {!isOpenWorld && (
                  <span className={`text-[11px] ${hud.timeLeft < 10 ? 'text-[#f87171]' : 'text-[#fde68a]'}`}>
                    {hud.timeLeft}s
                  </span>
                )}
                <span className={`text-[11px] ${hud.inSun ? 'text-[#fde047]' : 'text-[#94a3b8]'}`}>
                  {isAr ? `تركيز ${hud.focusPct}%` : `Focus ${hud.focusPct}%`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <FullscreenButton
                isFullscreen={isFullscreen}
                onClick={toggleFullscreen}
                isAr={isAr}
                size={isPhoneLandscape ? 18 : 20}
                className={`${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} bg-[#0d2d30] hover:bg-[#14474d] border-white/20 text-[#99f6e4] shadow-sm`}
              />
              <button
                type="button"
                onClick={() => setPhase((p) => (p === 'paused' ? 'playing' : 'paused'))}
                aria-label={isAr ? 'القائمة والإعدادات' : 'Game Menu'}
                className={`shrink-0 ${isPhoneLandscape ? 'min-w-[40px] min-h-[40px]' : 'min-w-[48px] min-h-[48px]'} rounded-xl bg-[#0d2d30] hover:bg-[#14474d] border border-[#fbbf24]/45 text-[#fde047] flex items-center justify-center cursor-pointer shadow-sm`}
              >
                <Icon name={phase === 'paused' ? 'close' : 'menu'} size={22} />
              </button>
            </div>
          </header>

          {banner && !isPhoneLandscape && (
            <div className="w-full max-w-6xl mx-auto px-3 pb-1 text-xs text-[#99f6e4] truncate shrink-0">
              {banner}
            </div>
          )}

          <main className="action-game-main flex-1 w-full max-w-6xl mx-auto px-3 pb-2 flex flex-col gap-1.5 min-h-0">
            <div
              ref={canvasWrapRef}
              className="flex-1 min-h-0 rounded-2xl border border-white/15 bg-[#071b1c] overflow-hidden relative shadow-xl"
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

            <div
              className={`${isTouch ? 'flex' : 'flex xl:hidden'} ${isPhoneLandscape ? 'action-game-dock-float' : 'shrink-0 pt-1 px-1'} items-center justify-between gap-3`}
              dir="ltr"
            >
              <VirtualJoystick
                onChange={onMoveJoy}
                accent="teal"
                size={isPhoneLandscape ? 96 : isCompactLandscape ? 108 : 126}
                ariaLabel={isAr ? 'عصا الطيران' : 'Flight Joystick'}
              />
              <button
                type="button"
                onPointerDown={() => { simRef.current.focusHeld = true; }}
                onPointerUp={() => { simRef.current.focusHeld = false; }}
                onPointerLeave={() => { simRef.current.focusHeld = false; }}
                onPointerCancel={() => { simRef.current.focusHeld = false; }}
                className={`${isPhoneLandscape ? 'min-w-[68px] min-h-[52px] px-3 opacity-90' : 'min-w-[78px] min-h-[68px] px-4'} rounded-2xl bg-[#b45309] border-2 border-[#fde047] text-white font-extrabold text-xs shadow-lg active:scale-95 touch-none cursor-pointer`}
              >
                {isAr ? 'ليزر' : 'Focus'}
              </button>
              <VirtualJoystick
                onChange={onAimJoy}
                accent="amber"
                size={isPhoneLandscape ? 96 : isCompactLandscape ? 108 : 126}
                ariaLabel={isAr ? 'عصا تدوير الدرع' : 'Shield Aim Joystick'}
              />
            </div>
          </main>
        </>
      )}

      {/* GAME MENU MODAL */}
      {phase === 'paused' && (
        <div
          className="fixed inset-0 z-50 bg-[#051415]/90 flex items-center justify-center p-4"
          onClick={() => setPhase('playing')}
        >
          <div
            className="max-w-sm w-full rounded-2xl bg-[#0d2d30] border border-[#f59e0b]/60 p-5 text-center flex flex-col gap-2.5 shadow-2xl"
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
                className="min-w-[48px] min-h-[48px] rounded-xl bg-[#14474d] border border-white/15 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPhase('playing')}
              className="min-h-[48px] w-full rounded-xl bg-[#f59e0b] text-[#1c1102] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Icon name="play_arrow" size={20} />
              {isAr ? 'متابعة اللعب' : 'Resume'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => (isOpenWorld ? enterOpenWorld() : loadStage(stageIdx, false))}
                className="min-h-[48px] rounded-xl bg-[#14474d] border border-white/15 text-[#fde047] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="restart_alt" size={18} />
                {isAr ? 'إعادة' : 'Restart'}
              </button>
              <button
                type="button"
                onClick={toggleSound}
                className="min-h-[48px] rounded-xl bg-[#14474d] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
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
                className="min-h-[48px] rounded-xl bg-[#14474d] border border-[#fbbf24]/35 text-[#fef08a] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="map" size={18} />
                {isAr ? 'المراحل (20)' : 'Stages (20)'}
              </button>
              <button
                type="button"
                onClick={enterOpenWorld}
                className="min-h-[48px] rounded-xl bg-[#0e7490] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="explore" size={18} />
                {isAr ? 'العالم المفتوح' : 'Open World'}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="min-h-[48px] rounded-xl bg-[#0b2a2d] border border-white/15 text-[#99f6e4] font-bold text-xs flex items-center justify-center cursor-pointer"
              >
                {isAr ? 'Language: EN' : 'اللغة: عربي'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="min-h-[48px] rounded-xl bg-[#0b2a2d] border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={16} />
                {isAr ? 'البوابة' : 'Portal Hub'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPhase('title')}
              className="min-h-[48px] w-full rounded-xl bg-[#071b1c] border border-white/15 text-[#cbd5e1] font-bold text-xs cursor-pointer"
            >
              {isAr ? 'القائمة الرئيسية' : 'Title Screen'}
            </button>
          </div>
        </div>
      )}

      {/* VICTORY / GAME OVER MODAL */}
      {(phase === 'victory' || phase === 'gameover') && (
        <div className="fixed inset-0 z-50 bg-[#051415]/90 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-[#0d2d30] border-2 border-[#f59e0b] p-6 text-center flex flex-col gap-4 shadow-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {phase === 'victory'
                ? stageIdx + 1 === SUNSHIELD_STAGES.length
                  ? isAr ? 'أكملت 20 وادياً! فُتح العالم المفتوح!' : 'All 20 Valleys Cleared! Open World Unlocked!'
                  : hud.totalMonsters > 0
                    ? isAr ? 'أشرق الوادي وهُزمت الوحوش!' : 'Valley Lit & Monsters Cleared!'
                    : isAr ? 'أشرق الوادي بالنور!' : 'Valley Illuminated!'
                : isAr ? 'صمدت الوحوش وانتهى الوقت!' : 'Monsters Held the Valley'}
            </h2>
            <div className={`grid gap-2 tabular-nums ${hud.totalMonsters > 0 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
              <div className="rounded-xl bg-[#071b1c] border border-white/10 p-3">
                <span className="block text-[11px] text-[#99f6e4]">{isAr ? 'النقاط' : 'Score'}</span>
                <span className="text-lg font-extrabold text-[#fde047]">{hud.score}</span>
              </div>
              <div className="rounded-xl bg-[#071b1c] border border-white/10 p-3">
                <span className="block text-[11px] text-[#99f6e4]">{isAr ? 'الفوانيس' : 'Lanterns'}</span>
                <span className="text-lg font-extrabold text-[#34d399]">{hud.litCount}/{hud.totalLanterns}</span>
              </div>
              {hud.totalMonsters > 0 && (
                <div className="rounded-xl bg-[#071b1c] border border-white/10 p-3">
                  <span className="block text-[11px] text-[#99f6e4]">{isAr ? 'الوحوش' : 'Monsters'}</span>
                  <span className={`text-lg font-extrabold ${hud.monstersDefeated < hud.totalMonsters ? 'text-[#f87171]' : 'text-[#34d399]'}`}>
                    {hud.monstersDefeated}/{hud.totalMonsters}
                  </span>
                </div>
              )}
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
                  {isAr ? `المرحلة ${stageIdx + 2}` : `Stage ${stageIdx + 2}`}
                </button>
              ) : phase === 'victory' ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={enterOpenWorld}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#0e7490] text-white font-extrabold text-sm cursor-pointer"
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
                className="min-h-[48px] px-5 rounded-xl bg-[#14474d] text-white font-bold text-sm cursor-pointer"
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
        accentColor="#f59e0b"
        surfaceClass="bg-[#0d2d30]"
        borderClass="border-[#f59e0b]/40"
        gameTitleAr="حامل الدرع العاكس"
        gameTitleEn="Sunshield Mirror"
        stages={SUNSHIELD_STAGES}
        currentStageIdx={stageIdx}
        isOpenWorldActive={isOpenWorld}
        progress={progress}
        chapterTitles={SUNSHIELD_CHAPTER_TITLES}
        onSelectStage={(idx) => loadStage(idx, false)}
        onEnterOpenWorld={enterOpenWorld}
      />
      {factModal}
    </div>
  );
};
