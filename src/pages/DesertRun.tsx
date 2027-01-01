import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useGameFullscreen, usePhoneLandscape } from '../utils/deviceGameHelpers';
import { FullscreenButton } from '../components/FullscreenButton';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { IslamicFactPopup } from '../components/IslamicFactPopup';
import { IslamicFact, getNextIslamicFact } from '../data/islamicFacts';
import { computeNextRockSpawnX } from '../utils/desertSpacing';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { SlideDirectionPad } from '../components/SlideDirectionPad';
import {
  canShowDesertFact,
  formatSteppedTimer,
  mergeHorizontalInput,
  quantizeElapsedSeconds,
  SlideDirection,
} from '../utils/mobileControls';

type SkyMode = 'auto' | 'dawn' | 'day' | 'sunset' | 'night';
type BiomeMode = 'auto' | 'oasis' | 'petra' | 'caravan';
type ActiveBiome = 'oasis' | 'petra' | 'caravan';

interface Star {
  x: number;
  y: number;
  r: number;
  p: number;
}
interface Cloud {
  x: number;
  y: number;
  w: number;
  s: number;
}
interface Lantern {
  x: number;
  y: number;
  bob: number;
  collected: boolean;
}
interface Relic {
  x: number;
  y: number;
  phase: number;
  collected: boolean;
}
interface WindGate {
  x: number;
  triggered: boolean;
}
interface Rock {
  x: number;
  w: number;
  h: number;
  kind: 'rock' | 'stele';
}
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}
interface Ring {
  x: number;
  y: number;
  r: number;
  life: number;
  color: string;
}
interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const W = 1280;
const H = 720;
const GROUND_Y = 540;
const BASE_WORLD_SPEED = 8.9;

const SPEED_PRESETS = [
  { value: 0.6, ar: 'بطيء', en: 'Slow' },
  { value: 1.0, ar: 'عادي', en: 'Normal' },
  { value: 1.5, ar: 'سريع', en: 'Fast' },
  { value: 2.0, ar: 'فائق', en: 'Turbo' },
];

const BIOME_META: Record<
  ActiveBiome,
  {
    ar: string;
    en: string;
    duneFar: string;
    duneMid: string;
    duneNear: string;
    accent: string;
  }
> = {
  oasis: {
    ar: 'واحة الكثبان',
    en: 'Oasis Dunes',
    duneFar: '#8e624c',
    duneMid: '#c48356',
    duneNear: '#dba168',
    accent: '#2f8a6e',
  },
  petra: {
    ar: 'أخدود البتراء الوردي',
    en: 'Petra Canyon',
    duneFar: '#5e2c2e',
    duneMid: '#94433d',
    duneNear: '#bd6955',
    accent: '#e89668',
  },
  caravan: {
    ar: 'قافلة النجوم',
    en: 'Starlight Caravan',
    duneFar: '#273049',
    duneMid: '#3a4260',
    duneNear: '#585258',
    accent: '#fcca66',
  },
};

function getEffectiveHour(mode: SkyMode): number {
  if (mode === 'dawn') return 6;
  if (mode === 'day') return 12;
  if (mode === 'sunset') return 18;
  if (mode === 'night') return 22;
  return new Date().getHours();
}

function getSkyPalette(hour: number, biome: ActiveBiome) {
  const b = BIOME_META[biome];
  if (biome === 'caravan') {
    return {
      labelAr: 'الليل',
      labelEn: 'Night',
      top: '#071020',
      mid: '#162848',
      low: '#2e3e63',
      sun: '#fae8b6',
      isNight: true,
      duneFar: b.duneFar,
      duneMid: b.duneMid,
      duneNear: b.duneNear,
    };
  }
  if (hour >= 5 && hour < 8) {
    return {
      labelAr: 'الفجر',
      labelEn: 'Dawn',
      top: '#1e2c4a',
      mid: '#7a4f62',
      low: '#f0b67f',
      sun: '#ffe3a8',
      isNight: false,
      duneFar: b.duneFar,
      duneMid: b.duneMid,
      duneNear: b.duneNear,
    };
  }
  if (hour >= 8 && hour < 16) {
    return {
      labelAr: 'النهار',
      labelEn: 'Day',
      top: '#1e5f8c',
      mid: '#5a9ec9',
      low: '#f5dfb8',
      sun: '#fff3c4',
      isNight: false,
      duneFar: b.duneFar,
      duneMid: b.duneMid,
      duneNear: b.duneNear,
    };
  }
  if (hour >= 16 && hour < 19) {
    return {
      labelAr: 'الغروب',
      labelEn: 'Sunset',
      top: '#1c2440',
      mid: biome === 'petra' ? '#8c3534' : '#9c453a',
      low: biome === 'petra' ? '#e88b5a' : '#f2a65a',
      sun: '#ffd27d',
      isNight: false,
      duneFar: b.duneFar,
      duneMid: b.duneMid,
      duneNear: b.duneNear,
    };
  }
  return {
    labelAr: 'الليل',
    labelEn: 'Night',
    top: '#081221',
    mid: '#142a46',
    low: '#2a425e',
    sun: '#f9e7b2',
    isNight: true,
    duneFar: '#27303f',
    duneMid: '#3a3b45',
    duneNear: '#514742',
  };
}

export const DesertRun: React.FC = () => {
  const {
    lang,
    soundEnabled,
    toggleSound,
    navigate,
    desertBest,
    setDesertBest,
    desertSpeed,
    setDesertSpeed,
    desertAutoRamp,
    setDesertAutoRamp,
    addXp,
  } = useApp();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();
  const isAr = lang === 'ar';

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [skyMode, setSkyMode] = useState<SkyMode>('sunset');
  const [biomeMode, setBiomeMode] = useState<BiomeMode>('auto');
  const [activeBiome, setActiveBiome] = useState<ActiveBiome>('oasis');
  const [paused, setPaused] = useState(false);
  const [hudScore, setHudScore] = useState(0);
  const [hudLanterns, setHudLanterns] = useState(0);
  const [hudLiveSpeed, setHudLiveSpeed] = useState(desertSpeed);
  const [hudDashReady, setHudDashReady] = useState(true);
  const [hudMultiplier, setHudMultiplier] = useState(1);
  const [hudStage, setHudStage] = useState(1);
  const [hudTimer, setHudTimer] = useState('00:00');
  const [stageBanner, setStageBanner] = useState<string | null>(null);
  const [activeFact, setActiveFact] = useState<IslamicFact | null>(null);

  const skyModeRef = useRef<SkyMode>(skyMode);
  const biomeModeRef = useRef<BiomeMode>(biomeMode);
  const activeBiomeRef = useRef<ActiveBiome>(activeBiome);
  const pausedRef = useRef(paused);
  const speedSettingRef = useRef(desertSpeed);
  const autoRampRef = useRef(desertAutoRamp);
  const isArRef = useRef(isAr);
  const lastFactAtRef = useRef(Date.now());
  const bannerTimerRef = useRef<number | null>(null);
  const lastSteppedSecRef = useRef(0);

  useEffect(() => { skyModeRef.current = skyMode; }, [skyMode]);
  useEffect(() => {
    biomeModeRef.current = biomeMode;
    if (biomeMode !== 'auto') {
      activeBiomeRef.current = biomeMode;
      setActiveBiome(biomeMode);
    }
  }, [biomeMode]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => {
    speedSettingRef.current = desertSpeed;
    if (!desertAutoRamp) setHudLiveSpeed(desertSpeed);
  }, [desertSpeed, desertAutoRamp]);
  useEffect(() => { autoRampRef.current = desertAutoRamp; }, [desertAutoRamp]);
  useEffect(() => { isArRef.current = isAr; }, [isAr]);

  const showBanner = useCallback((msg: string) => {
    setStageBanner(msg);
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    bannerTimerRef.current = window.setTimeout(() => {
      bannerTimerRef.current = null;
      setStageBanner(null);
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
    };
  }, []);

  const stateRef = useRef({
    score: 0,
    lanternsCount: 0,
    rampBonus: 0,
    tailwindTimer: 0,
    multiplierTimer: 0,
    shakeTimer: 0,
    lastStage: 1,
    scroll: 0,
    frame: 0,
    elapsedFrames: 0,
    player: {
      x: 320,
      y: GROUND_Y - 62,
      vy: 0,
      onGround: true,
      jumpCount: 0,
      dashTimer: 0,
      dashCooldown: 0,
    },
    keys: new Set<string>(),
    touchDir: null as SlideDirection,
    stars: Array.from({ length: 68 }, (_, i) => ({
      x: (i * 97) % W,
      y: 26 + ((i * 53) % 215),
      r: 0.9 + (i % 3) * 0.65,
      p: i * 0.7,
    })) as Star[],
    clouds: Array.from({ length: 5 }, (_, i) => ({
      x: i * 290 + 60,
      y: 75 + (i % 3) * 44,
      w: 110 + (i % 3) * 35,
      s: 0.25 + (i % 2) * 0.12,
    })) as Cloud[],
    lanterns: [
      { x: 640, y: GROUND_Y - 120, bob: 0.4, collected: false },
      { x: 910, y: GROUND_Y - 165, bob: 1.8, collected: false },
      { x: 1180, y: GROUND_Y - 110, bob: 3.1, collected: false },
    ] as Lantern[],
    relics: [
      { x: 1050, y: GROUND_Y - 245, phase: 0.2, collected: false },
    ] as Relic[],
    gates: [
      { x: 1520, triggered: false },
    ] as WindGate[],
    rocks: [
      { x: 780, w: 38, h: 34, kind: 'rock' },
      { x: 1320, w: 30, h: 48, kind: 'stele' },
    ] as Rock[],
    particles: [] as Particle[],
    rings: [] as Ring[],
    popups: [] as FloatingText[],
  });

  const bestRef = useRef(desertBest);
  useEffect(() => { bestRef.current = desertBest; }, [desertBest]);

  const triggerJump = useCallback(() => {
    const s = stateRef.current;
    const p = s.player;
    if (p.onGround || p.jumpCount < 2) {
      const isDouble = !p.onGround;
      p.vy = isDouble ? -12.6 : -13.6;
      p.onGround = false;
      p.jumpCount = isDouble ? 2 : 1;
      playSound(isDouble ? 'chime' : 'jump');

      if (isDouble) {
        s.rings.push({ x: p.x + 8, y: p.y + 54, r: 10, life: 20, color: '#fcca66' });
        for (let i = 0; i < 10; i++) {
          const ang = (Math.PI * 2 * i) / 10;
          s.particles.push({
            x: p.x + 8,
            y: p.y + 50,
            vx: Math.cos(ang) * 3.2,
            vy: Math.sin(ang) * 1.6,
            life: 22,
            maxLife: 22,
            size: 3.5,
            color: '#ffe39c',
          });
        }
      } else {
        for (let i = 0; i < 7; i++) {
          s.particles.push({
            x: p.x + 10 + (Math.random() - 0.5) * 32,
            y: GROUND_Y - 6,
            vx: -1.5 - Math.random() * 2,
            vy: -1 - Math.random() * 2.5,
            life: 24,
            maxLife: 24,
            size: 4,
            color: '#fcca66',
          });
        }
      }
    }
  }, []);

  const triggerDash = useCallback(() => {
    const s = stateRef.current;
    const p = s.player;
    if (p.dashCooldown <= 0) {
      p.dashTimer = 24;
      p.dashCooldown = 62;
      playSound('dash');
      s.rings.push({ x: p.x + 10, y: p.y + 16, r: 16, life: 18, color: '#ffd97d' });
      for (let i = 0; i < 12; i++) {
        s.particles.push({
          x: p.x - 10,
          y: p.y + 18 + (Math.random() - 0.5) * 28,
          vx: -4 - Math.random() * 3.5,
          vy: (Math.random() - 0.5) * 2.2,
          life: 22,
          maxLife: 22,
          size: 4.5,
          color: i % 2 === 0 ? '#ffd97d' : '#ffffff',
        });
      }
    }
  }, []);

  const resetRun = useCallback(() => {
    const s = stateRef.current;
    if (s.score > 0) {
      addXp(Math.min(150, Math.floor(s.score / 25)));
    }
    playSound('click');
    s.score = 0;
    s.lanternsCount = 0;
    s.rampBonus = 0;
    s.tailwindTimer = 0;
    s.multiplierTimer = 0;
    s.shakeTimer = 0;
    s.lastStage = 1;
    s.scroll = 0;
    s.elapsedFrames = 0;
    lastSteppedSecRef.current = 0;
    lastFactAtRef.current = Date.now();
    s.player = {
      x: 320,
      y: GROUND_Y - 62,
      vy: 0,
      onGround: true,
      jumpCount: 0,
      dashTimer: 0,
      dashCooldown: 0,
    };
    s.lanterns = [
      { x: 640, y: GROUND_Y - 120, bob: 0.4, collected: false },
      { x: 910, y: GROUND_Y - 165, bob: 1.8, collected: false },
      { x: 1180, y: GROUND_Y - 110, bob: 3.1, collected: false },
    ];
    s.relics = [{ x: 1050, y: GROUND_Y - 245, phase: 0.2, collected: false }];
    s.gates = [{ x: 3400, triggered: false }];
    s.rocks = [
      { x: 780, w: 38, h: 34, kind: 'rock' },
      { x: 1320, w: 30, h: 48, kind: 'stele' },
    ];
    s.particles = [];
    s.rings = [];
    s.popups = [];
    if (biomeModeRef.current === 'auto') {
      activeBiomeRef.current = 'oasis';
      setActiveBiome('oasis');
    }
    setHudScore(0);
    setHudLanterns(0);
    setHudMultiplier(1);
    setHudStage(1);
    setHudTimer('00:00');
    setHudLiveSpeed(speedSettingRef.current);
    setPaused(false);
  }, [addXp]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      stateRef.current.keys.add(e.code);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        triggerJump();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        triggerDash();
      } else if (e.code === 'KeyP') {
        setPaused((prev) => !prev);
      } else if (e.key === '[') {
        setDesertSpeed(speedSettingRef.current - 0.1);
        playSound('click');
      } else if (e.key === ']') {
        setDesertSpeed(speedSettingRef.current + 0.1);
        playSound('click');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerJump, triggerDash, setDesertSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const drawPalm = (x: number, y: number, scale: number, sway: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.strokeStyle = '#3b281c';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(sway * 0.4, -46, sway, -88);
      ctx.stroke();
      ctx.translate(sway, -88);
      [-2.5, -2.0, -1.4, -0.7, -0.15, 0.35].forEach((a) => {
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = '#1b4738';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -11, 44, 2);
        ctx.quadraticCurveTo(22, -2, 0, 0);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
    };

    const drawPetraFacade = (offset: number) => {
      const baseX = ((offset % 1500) + 1500) % 1500;
      const drawAt = (ox: number) => {
        ctx.save();
        ctx.translate(ox, GROUND_Y - 140);
        ctx.fillStyle = '#5e2426';
        ctx.fillRect(0, 0, 220, 140);
        ctx.fillStyle = '#7b3430';
        ctx.fillRect(16, 18, 188, 122);
        // Pediment
        ctx.beginPath();
        ctx.moveTo(8, 22);
        ctx.lineTo(110, -28);
        ctx.lineTo(212, 22);
        ctx.closePath();
        ctx.fillStyle = '#6d2b2a';
        ctx.fill();
        // Carved columns
        ctx.fillStyle = '#99473c';
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(30 + i * 48, 32, 16, 108);
        }
        // Dark doorway
        ctx.fillStyle = '#2b1213';
        ctx.fillRect(88, 72, 44, 68);
        ctx.fillStyle = '#fcca66';
        ctx.globalAlpha = 0.25;
        ctx.fillRect(94, 80, 32, 46);
        ctx.restore();
      };
      drawAt(baseX - 240);
      drawAt(baseX + 1260 - 240);
    };

    const drawCaravanTent = (offset: number) => {
      const baseX = ((offset % 1400) + 1400) % 1400;
      const drawAt = (ox: number) => {
        ctx.save();
        ctx.translate(ox, GROUND_Y - 68);
        ctx.fillStyle = '#1f2842';
        ctx.beginPath();
        ctx.moveTo(0, 68);
        ctx.lineTo(42, 14);
        ctx.lineTo(118, 14);
        ctx.lineTo(160, 68);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d2a444';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Warm lantern inside tent opening
        const g = ctx.createRadialGradient(80, 48, 2, 80, 48, 42);
        g.addColorStop(0, 'rgba(255, 214, 112, 0.8)');
        g.addColorStop(1, 'rgba(255, 214, 112, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(80, 48, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe59c';
        ctx.beginPath();
        ctx.moveTo(64, 68);
        ctx.lineTo(80, 40);
        ctx.lineTo(96, 68);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawAt(baseX - 180);
      drawAt(baseX + 1220 - 180);
    };

    const drawPalace = (offset: number, isNight: boolean) => {
      const baseX = ((offset % 1600) + 1600) % 1600;
      const drawAt = (ox: number) => {
        ctx.save();
        ctx.translate(ox, GROUND_Y - 122);
        ctx.fillStyle = isNight ? '#1b2638' : '#5e3d2d';
        ctx.fillRect(0, 48, 300, 74);
        ctx.fillRect(36, 16, 228, 34);
        ctx.beginPath();
        ctx.arc(150, 16, 46, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#d2a444';
        ctx.fillRect(148, -42, 4, 14);
        ctx.beginPath();
        ctx.arc(150, -44, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isNight ? '#1b2638' : '#5e3d2d';
        ctx.beginPath();
        ctx.arc(76, 48, 22, Math.PI, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(224, 48, 22, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(-16, -34, 18, 156);
        ctx.fillRect(298, -34, 18, 156);
        ctx.beginPath();
        ctx.arc(-7, -34, 9, Math.PI, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(307, -34, 9, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = isNight ? '#fcca66' : 'rgba(252,202,102,0.55)';
        for (let i = 0; i < 5; i++) {
          const wx = 34 + i * 54;
          ctx.beginPath();
          ctx.arc(wx + 12, 82, 12, Math.PI, 0);
          ctx.fillRect(wx, 82, 24, 24);
          ctx.fill();
        }
        ctx.restore();
      };
      drawAt(baseX - 200);
      drawAt(baseX + 1400 - 200);
    };

    const drawCamelAndRider = (
      x: number,
      y: number,
      frame: number,
      dashing: boolean,
      hasMult: boolean,
      speedMult: number
    ) => {
      const gallop = Math.sin(frame * 0.24 * Math.max(0.6, speedMult));
      const bob = Math.abs(gallop) * 4;
      ctx.save();
      ctx.translate(x, y - bob);

      if (dashing || hasMult) {
        const aura = ctx.createRadialGradient(0, 12, 10, 0, 12, dashing ? 78 : 66);
        aura.addColorStop(0, dashing ? 'rgba(252, 202, 102, 0.65)' : 'rgba(56, 189, 248, 0.35)');
        aura.addColorStop(1, 'rgba(252, 202, 102, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 12, dashing ? 78 : 66, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, GROUND_Y - y + bob + 2, 46, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#9c6838';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-26, 22);
      ctx.lineTo(-34 - gallop * 14, 58);
      ctx.moveTo(22, 22);
      ctx.lineTo(14 + gallop * 14, 58);
      ctx.stroke();

      ctx.fillStyle = '#c98e52';
      ctx.beginPath();
      ctx.ellipse(0, 16, 42, 21, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-4, 0, 20, 18, 0, Math.PI, 0);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(30, 8);
      ctx.quadraticCurveTo(48, -12, 56, -24);
      ctx.lineTo(66, -22);
      ctx.quadraticCurveTo(56, 2, 38, 22);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(66, -23, 12, 7, 0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#b97e43';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(-18, 24);
      ctx.lineTo(-14 + gallop * 16, 60);
      ctx.moveTo(28, 22);
      ctx.lineTo(38 - gallop * 16, 60);
      ctx.stroke();

      ctx.fillStyle = '#8b1e28';
      ctx.beginPath();
      ctx.roundRect(-24, -10, 42, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#d2a444';
      ctx.fillRect(-24, 4, 42, 4);

      ctx.fillStyle = '#0f595c';
      ctx.beginPath();
      ctx.roundRect(-14, -36, 20, 30, 6);
      ctx.fill();
      ctx.fillStyle = '#fdf9f1';
      ctx.beginPath();
      ctx.arc(-4, -44, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d2a444';
      ctx.fillRect(-13, -46, 18, 4);

      ctx.strokeStyle = '#d2a444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-10, -34);
      ctx.bezierCurveTo(
        -32,
        -32 + Math.sin(frame * 0.25) * 6,
        -52,
        -22 - Math.cos(frame * 0.22) * 8,
        -68,
        -28 + Math.sin(frame * 0.3) * 7
      );
      ctx.stroke();

      ctx.restore();
    };

    const tick = () => {
      const s = stateRef.current;
      const biomeList: ActiveBiome[] = ['oasis', 'petra', 'caravan'];

      if (!pausedRef.current) {
        s.frame++;
        s.elapsedFrames++;
        const steppedSec = quantizeElapsedSeconds(s.elapsedFrames / 60);
        if (steppedSec !== lastSteppedSecRef.current) {
          lastSteppedSecRef.current = steppedSec;
          setHudTimer(formatSteppedTimer(steppedSec));
        }
        if (s.tailwindTimer > 0) s.tailwindTimer--;
        if (s.multiplierTimer > 0) s.multiplierTimer--;
        if (s.shakeTimer > 0) s.shakeTimer--;

        const stage = 1 + Math.floor(s.score / 18000);
        if (stage > s.lastStage) {
          s.lastStage = stage;
          setHudStage(stage);
          if (biomeModeRef.current === 'auto') {
            const nextBiome = biomeList[(stage - 1) % biomeList.length];
            activeBiomeRef.current = nextBiome;
            setActiveBiome(nextBiome);
            showBanner(
              isArRef.current
                ? `المرحلة ${stage} — ${BIOME_META[nextBiome].ar}`
                : `Stage ${stage} — ${BIOME_META[nextBiome].en}`
            );
          } else {
            showBanner(
              isArRef.current ? `المرحلة ${stage}!` : `Stage ${stage}!`
            );
          }
          playSound('success');
          const now = Date.now();
          if (canShowDesertFact(lastFactAtRef.current, now)) {
            lastFactAtRef.current = now;
            pausedRef.current = true;
            setPaused(true);
            setActiveFact(getNextIslamicFact());
          }
        }

        if (autoRampRef.current) {
          s.rampBonus = Math.min(0.6, s.score * 0.00001);
        } else {
          s.rampBonus = 0;
        }

        const tailwind = s.tailwindTimer > 0 ? 0.4 : 0;
        const effectiveMultiplier = Math.min(2.8, speedSettingRef.current + s.rampBonus + tailwind);
        const baseSpeed = BASE_WORLD_SPEED * effectiveMultiplier;
        const moveSpeed = s.player.dashTimer > 0 ? baseSpeed * 1.75 : baseSpeed;
        const scoreMult = s.multiplierTimer > 0 ? 2 : 1;

        s.scroll += moveSpeed;
        s.score += moveSpeed * 0.14 * scoreMult;

        const horiz = mergeHorizontalInput(
          s.keys.has('ArrowLeft') || s.keys.has('KeyA'),
          s.keys.has('ArrowRight') || s.keys.has('KeyD'),
          s.touchDir
        );
        if (horiz.axis < 0) s.player.x = Math.max(120, s.player.x - 7.4);
        if (horiz.axis > 0) s.player.x = Math.min(900, s.player.x + 7.4);

        s.player.vy += 0.68;
        s.player.y += s.player.vy;
        if (s.player.y >= GROUND_Y - 62) {
          s.player.y = GROUND_Y - 62;
          s.player.vy = 0;
          s.player.onGround = true;
          s.player.jumpCount = 0;
          // Hoof sand dust trail
          if (s.frame % 4 === 0) {
            s.particles.push({
              x: s.player.x - 24 + (Math.random() - 0.5) * 14,
              y: GROUND_Y - 2,
              vx: -moveSpeed * 0.35 - Math.random() * 1.5,
              vy: -0.6 - Math.random() * 1.5,
              life: 18,
              maxLife: 18,
              size: 3 + Math.random() * 3,
              color: BIOME_META[activeBiomeRef.current].duneNear,
            });
          }
        }

        if (s.player.dashTimer > 0) s.player.dashTimer--;
        if (s.player.dashCooldown > 0) s.player.dashCooldown--;

        s.clouds.forEach((c) => {
          c.x -= c.s + moveSpeed * 0.04;
          if (c.x < -200) c.x = W + 160;
        });

        // Lanterns (+150 × mult)
        s.lanterns.forEach((l) => {
          l.x -= moveSpeed;
          l.bob += 0.06;
          if (l.x < -60) {
            l.x = W + 120 + Math.random() * 240;
            l.y = GROUND_Y - 105 - Math.random() * 120;
            l.collected = false;
          }
          if (!l.collected) {
            const ly = l.y + Math.sin(l.bob) * 8;
            if (Math.hypot(s.player.x + 12 - l.x, s.player.y + 8 - ly) < 58) {
              l.collected = true;
              s.lanternsCount++;
              const pts = 150 * scoreMult;
              s.score += pts;
              playSound('coin');
              s.popups.push({
                x: l.x,
                y: ly - 16,
                text: scoreMult > 1 ? `+${pts} 2×!` : `+${pts}`,
                color: scoreMult > 1 ? '#7dd3fc' : '#fcca66',
                life: 44,
              });
              for (let i = 0; i < 12; i++) {
                s.particles.push({
                  x: l.x,
                  y: ly,
                  vx: (Math.random() - 0.5) * 6,
                  vy: (Math.random() - 0.5) * 6,
                  life: 28,
                  maxLife: 28,
                  size: 4,
                  color: i % 2 === 0 ? '#fcca66' : '#ffffff',
                });
              }
            }
          }
        });

        // Star Relics (High arc reward for double jump → +250 & 6s 2× multiplier!)
        s.relics.forEach((rel) => {
          rel.x -= moveSpeed;
          rel.phase += 0.08;
          if (rel.x < -80) {
            rel.x = W + 620 + Math.random() * 480;
            rel.y = GROUND_Y - 220 - Math.random() * 60;
            rel.collected = false;
          }
          if (!rel.collected) {
            const ry = rel.y + Math.sin(rel.phase) * 9;
            if (Math.hypot(s.player.x + 12 - rel.x, s.player.y + 8 - ry) < 62) {
              rel.collected = true;
              s.multiplierTimer = 360; // 6s @ 60fps
              s.score += 250;
              playSound('success');
              s.rings.push({ x: rel.x, y: ry, r: 12, life: 24, color: '#38bdf8' });
              s.popups.push({
                x: rel.x,
                y: ry - 18,
                text: isArRef.current ? '×2 مضاعفة! +250' : '2× COMBO! +250',
                color: '#7dd3fc',
                life: 62,
              });
            }
          }
        });

        // Wind Gates (+180 & tailwind speed boost)
        s.gates.forEach((g) => {
          g.x -= moveSpeed;
          if (g.x < -120) {
            g.x = W + 2800 + Math.random() * 1400;
            g.triggered = false;
          }
          if (!g.triggered && Math.abs(s.player.x - g.x) < 36) {
            g.triggered = true;
            s.tailwindTimer = 180;
            const pts = 180 * scoreMult;
            s.score += pts;
            playSound('chime');
            s.popups.push({
              x: g.x,
              y: GROUND_Y - 190,
              text: isArRef.current ? `ريح +${pts}` : `WIND +${pts}`,
              color: '#6ee7b7',
              life: 52,
            });
          }
        });

        // Rocks & Steles (guaranteed fair, speed-scaled horizontal gap)
        const respawnRock = (rock: Rock, rockIdx: number) => {
          const otherXs = s.rocks.filter((_, i) => i !== rockIdx).map((o) => o.x);
          rock.x = computeNextRockSpawnX(otherXs, W, moveSpeed);
          rock.kind = Math.random() > 0.5 ? 'rock' : 'stele';
          rock.h = rock.kind === 'stele' ? 48 : 32;
          rock.w = rock.kind === 'stele' ? 28 : 40;
        };

        s.rocks.forEach((r, idx) => {
          r.x -= moveSpeed;
          if (r.x < -80) {
            respawnRock(r, idx);
          }
          const dx = Math.abs(s.player.x - r.x);
          const hitY = s.player.y + 52 > GROUND_Y - r.h;
          if (dx < 32 && hitY) {
            if (s.player.dashTimer > 0) {
              const pts = 80 * scoreMult;
              s.score += pts;
              respawnRock(r, idx);
              playSound('coin');
              s.popups.push({
                x: s.player.x + 30,
                y: GROUND_Y - 64,
                text: `SMASH +${pts}`,
                color: '#fcca66',
                life: 40,
              });
              for (let i = 0; i < 10; i++) {
                s.particles.push({
                  x: s.player.x + 25,
                  y: GROUND_Y - 22,
                  vx: 2 + Math.random() * 4,
                  vy: -2 - Math.random() * 4,
                  life: 24,
                  maxLife: 24,
                  size: 4,
                  color: '#dba168',
                });
              }
            } else {
              playSound('hit');
              s.shakeTimer = 14;
              s.multiplierTimer = 0;
              s.rampBonus = Math.max(0, s.rampBonus - 0.12);
              s.player.vy = -8;
              s.player.onGround = false;
              respawnRock(r, idx);
            }
          }
        });

        s.particles.forEach((pt) => {
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.life--;
        });
        s.particles = s.particles.filter((pt) => pt.life > 0);

        s.rings.forEach((rg) => {
          rg.r += 3.8;
          rg.life--;
        });
        s.rings = s.rings.filter((rg) => rg.life > 0);

        s.popups.forEach((pp) => {
          pp.y -= 1.2;
          pp.life--;
        });
        s.popups = s.popups.filter((pp) => pp.life > 0);

        if (s.frame % 6 === 0) {
          const rounded = Math.floor(s.score);
          setHudScore(rounded);
          setHudLanterns(s.lanternsCount);
          setHudLiveSpeed(Number(effectiveMultiplier.toFixed(1)));
          setHudDashReady(s.player.dashCooldown <= 0);
          setHudMultiplier(scoreMult);
          if (rounded > bestRef.current) {
            bestRef.current = rounded;
            setDesertBest(rounded);
          }
        }
      }

      // === RENDER ===
      const curBiome = activeBiomeRef.current;
      const palette = getSkyPalette(getEffectiveHour(skyModeRef.current), curBiome);
      const effectiveMultDraw = Math.min(
        2.8,
        speedSettingRef.current + (autoRampRef.current ? s.rampBonus : 0) + (s.tailwindTimer > 0 ? 0.4 : 0)
      );

      ctx.save();
      if (s.shakeTimer > 0) {
        const mag = s.shakeTimer * 0.45;
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      skyGrad.addColorStop(0, palette.top);
      skyGrad.addColorStop(0.55, palette.mid);
      skyGrad.addColorStop(1, palette.low);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      const starAlpha = palette.isNight ? 0.95 : 0.25;
      s.stars.forEach((st) => {
        const twinkle = 0.5 + Math.sin(s.frame * 0.045 + st.p) * 0.5;
        ctx.fillStyle = `rgba(255, 244, 214, ${starAlpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.save();
      if (palette.isNight) {
        ctx.fillStyle = palette.sun;
        ctx.beginPath();
        ctx.arc(980, 130, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette.top;
        ctx.beginPath();
        ctx.arc(994, 120, 34, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const glow = ctx.createRadialGradient(940, 220, 24, 940, 220, 210);
        glow.addColorStop(0, 'rgba(255, 232, 168, 0.75)');
        glow.addColorStop(1, 'rgba(255, 232, 168, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(940, 220, 210, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette.sun;
        ctx.beginPath();
        ctx.arc(940, 220, 48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = palette.isNight ? 'rgba(255,255,255,0.06)' : 'rgba(255,244,225,0.32)';
      s.clouds.forEach((c) => {
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.w * 0.5, 18, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x - 28, c.y + 6, c.w * 0.34, 14, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + 30, c.y + 6, c.w * 0.34, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Far dunes
      ctx.fillStyle = palette.duneFar;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      for (let x = 0; x <= W; x += 24) {
        ctx.lineTo(x, GROUND_Y - 84 + Math.sin((x + s.scroll * 0.14) * 0.0065) * (curBiome === 'petra' ? 46 : 32));
      }
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.fill();

      // Biome-specific horizon landmark
      if (curBiome === 'oasis') {
        drawPalace(-s.scroll * 0.22, palette.isNight);
      } else if (curBiome === 'petra') {
        drawPetraFacade(-s.scroll * 0.24);
      } else {
        drawCaravanTent(-s.scroll * 0.28);
      }

      // Mid dunes
      ctx.fillStyle = palette.duneMid;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y + 40);
      for (let x = 0; x <= W; x += 20) {
        ctx.lineTo(x, GROUND_Y - 28 + Math.sin((x + s.scroll * 0.4) * 0.009) * 22);
      }
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.fill();

      if (curBiome === 'oasis') {
        for (let i = 0; i < 4; i++) {
          const px = ((((i * 390 - s.scroll * 0.58) % 1560) + 1560) % 1560) - 120;
          drawPalm(px, GROUND_Y + 8, 0.85 + (i % 2) * 0.25, Math.sin(s.frame * 0.03 + i) * 7);
        }
      }

      const groundGrad = ctx.createLinearGradient(0, GROUND_Y - 8, 0, H);
      groundGrad.addColorStop(0, palette.duneNear);
      groundGrad.addColorStop(1, palette.duneFar);
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, GROUND_Y - 6, W, H - GROUND_Y + 6);

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        const rx = ((((i * 170 - s.scroll) % 1530) + 1530) % 1530) - 120;
        ctx.beginPath();
        ctx.moveTo(rx, GROUND_Y + 34 + (i % 3) * 32);
        ctx.quadraticCurveTo(rx + 45, GROUND_Y + 28 + (i % 3) * 32, rx + 90, GROUND_Y + 34 + (i % 3) * 32);
        ctx.stroke();
      }

      // Wind Gates
      s.gates.forEach((g) => {
        if (g.triggered) return;
        ctx.save();
        ctx.translate(g.x, GROUND_Y);
        const pulse = 0.7 + Math.sin(s.frame * 0.1) * 0.3;
        ctx.strokeStyle = `rgba(110, 231, 183, ${pulse})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, -100, 34, Math.PI, 0);
        ctx.lineTo(34, 0);
        ctx.moveTo(-34, -100);
        ctx.lineTo(-34, 0);
        ctx.stroke();
        ctx.fillStyle = 'rgba(110, 231, 183, 0.14)';
        ctx.fillRect(-31, -100, 62, 100);
        ctx.restore();
      });

      // Obstacles
      s.rocks.forEach((r) => {
        ctx.save();
        ctx.translate(r.x, GROUND_Y);
        if (r.kind === 'stele') {
          ctx.fillStyle = curBiome === 'petra' ? '#4a2122' : '#5c4132';
          ctx.beginPath();
          ctx.roundRect(-r.w / 2, -r.h, r.w, r.h, [10, 10, 2, 2]);
          ctx.fill();
          ctx.fillStyle = '#d2a444';
          ctx.fillRect(-5, -r.h + 12, 10, 3);
          ctx.fillRect(-3, -r.h + 20, 6, 12);
        } else {
          ctx.fillStyle = curBiome === 'petra' ? '#5e2c2a' : '#6c4d3a';
          ctx.beginPath();
          ctx.moveTo(-r.w / 2, 0);
          ctx.lineTo(-r.w * 0.3, -r.h);
          ctx.lineTo(r.w * 0.28, -r.h * 0.85);
          ctx.lineTo(r.w / 2, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.strokeStyle = curBiome === 'caravan' ? '#64748b' : '#335f43';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-r.w / 2 - 4, 2);
        ctx.lineTo(-r.w / 2 - 9, -11);
        ctx.moveTo(-r.w / 2, 2);
        ctx.lineTo(-r.w / 2 + 2, -13);
        ctx.stroke();
        ctx.restore();
      });

      // Lanterns
      s.lanterns.forEach((l) => {
        if (l.collected) return;
        const ly = l.y + Math.sin(l.bob) * 8;
        const glow = ctx.createRadialGradient(l.x, ly, 4, l.x, ly, 36);
        glow.addColorStop(0, 'rgba(255, 224, 130, 0.9)');
        glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(l.x, ly, 36, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#7b5900';
        ctx.beginPath();
        ctx.moveTo(l.x, ly - 18);
        ctx.lineTo(l.x + 12, ly - 8);
        ctx.lineTo(l.x + 10, ly + 12);
        ctx.lineTo(l.x, ly + 18);
        ctx.lineTo(l.x - 10, ly + 12);
        ctx.lineTo(l.x - 12, ly - 8);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(l.x, ly + 1, 7, 0, Math.PI * 2);
        ctx.fill();
      });

      // High Star Relics (8-point star)
      s.relics.forEach((rel) => {
        if (rel.collected) return;
        const ry = rel.y + Math.sin(rel.phase) * 9;
        ctx.save();
        ctx.translate(rel.x, ry);
        ctx.rotate(s.frame * 0.04);
        const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, 42);
        rg.addColorStop(0, 'rgba(125, 211, 252, 0.95)');
        rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(-13, -13, 26, 26);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-13, -13, 26, 26);
        ctx.restore();
      });

      drawCamelAndRider(
        s.player.x,
        s.player.y,
        s.frame,
        s.player.dashTimer > 0,
        s.multiplierTimer > 0,
        effectiveMultDraw
      );

      // Rings (double jump & dash bursts)
      s.rings.forEach((rg) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, rg.life / 24);
        ctx.strokeStyle = rg.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(rg.x, rg.y, rg.r * 1.35, rg.r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Particles
      s.particles.forEach((pt) => {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Floating Popups
      s.popups.forEach((pp) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, pp.life / 22);
        ctx.font = 'bold 24px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#081221';
        ctx.fillText(pp.text, pp.x + 2, pp.y + 2);
        ctx.fillStyle = pp.color;
        ctx.fillText(pp.text, pp.x, pp.y);
        ctx.restore();
      });

      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [setDesertBest, showBanner]);

  const palette = getSkyPalette(getEffectiveHour(skyMode), activeBiome);

  return (
    <div ref={fsRef} className="action-game-shell min-h-screen bg-[#0c141d] text-white flex flex-col">
      {/* Top Bar */}
      <header className="action-game-header relative z-30 bg-[#0e1a24]/95 border-b border-accent/30 px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
          </button>
          <div className="font-display font-bold text-base sm:text-lg text-accent whitespace-nowrap truncate">
            {isAr ? 'عدّاء الصحراء' : 'Desert Run'}
          </div>
        </div>

        {/* Score, 5s Timer & Unified Settings Menu */}
        <div className="flex items-center gap-2 font-mono text-xs tabular-nums shrink-0">
          <span className="text-white/90 font-bold">{hudScore.toLocaleString()}</span>
          <span className="text-white/30">·</span>
          <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
            <Icon name="schedule" size={13} />
            {hudTimer}
          </span>
          <span className="hidden sm:inline text-white/30">·</span>
          <span className="hidden sm:inline text-accent font-bold">
            BEST {desertBest.toLocaleString()}
          </span>
          <button
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute' : 'Unmute'}
            className="hidden md:flex w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 items-center justify-center cursor-pointer ms-1"
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
          </button>

          <FullscreenButton
            isFullscreen={isFullscreen}
            onClick={toggleFullscreen}
            isAr={isAr}
            size={16}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 border-white/15 text-accent"
          />

          <MobileMenuDropdown
            ariaLabel={isAr ? 'الإعدادات' : 'Settings'}
            label={isAr ? 'الإعدادات' : 'Settings'}
            icon="settings"
            alwaysVisible
            panelClassName="bg-[#101e2b]/95 border-accent/45 text-white"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {(close) => (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      playSound('click');
                      setPaused((p) => !p);
                      close();
                    }}
                    className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Icon name={paused ? 'play_arrow' : 'pause'} size={15} />
                    {paused ? (isAr ? 'متابعة' : 'Resume') : isAr ? 'إيقاف' : 'Pause'}
                  </button>
                  <button
                    onClick={() => {
                      resetRun();
                      close();
                    }}
                    className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Icon name="restart_alt" size={15} />
                    {isAr ? 'إعادة' : 'Reset'}
                  </button>
                </div>

                <div className="border-t border-white/10 pt-2 space-y-1.5">
                  <div className="text-[11px] font-bold text-accent">{isAr ? 'السرعة' : 'Speed'} ({desertSpeed.toFixed(1)}×)</div>
                  <div className="grid grid-cols-3 gap-1">
                    {SPEED_PRESETS.map((preset) => {
                      const active = Math.abs(desertSpeed - preset.value) < 0.06;
                      return (
                        <button
                          key={preset.value}
                          onClick={() => {
                            setDesertSpeed(preset.value);
                            playSound('click');
                          }}
                          className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                            active ? 'bg-accent text-[#281b00]' : 'bg-white/10 text-white/80'
                          }`}
                        >
                          {isAr ? preset.ar : preset.en}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.2}
                    step={0.1}
                    value={desertSpeed}
                    onChange={(e) => setDesertSpeed(Number(e.target.value))}
                    className="w-full accent-[#D2A444] cursor-pointer"
                    aria-label={isAr ? 'شريط سرعة اللعبة' : 'Game speed slider'}
                  />
                  <label className="inline-flex items-center gap-2 text-xs text-white/85 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={desertAutoRamp}
                      onChange={(e) => {
                        setDesertAutoRamp(e.target.checked);
                        playSound('click');
                      }}
                      className="accent-[#D2A444] w-4 h-4"
                    />
                    <span>{isAr ? 'تسارع تدريجي' : 'Auto-Ramp'}</span>
                  </label>
                </div>

                <div className="border-t border-white/10 pt-2 space-y-1.5">
                  <div className="text-[11px] font-bold text-accent">{isAr ? 'البيئة' : 'Biome'}</div>
                  <div className="grid grid-cols-2 gap-1">
                    {(
                      [
                        { id: 'auto', ar: 'تلقائي', en: 'Auto' },
                        { id: 'oasis', ar: 'واحة الكثبان', en: 'Oasis' },
                        { id: 'petra', ar: 'أخدود البتراء', en: 'Petra' },
                        { id: 'caravan', ar: 'قافلة النجوم', en: 'Caravan' },
                      ] as const
                    ).map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          playSound('click');
                          setBiomeMode(b.id);
                        }}
                        className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                          biomeMode === b.id ? 'bg-emerald-500 text-[#05241a]' : 'bg-white/10 text-white/80'
                        }`}
                      >
                        {isAr ? b.ar : b.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/10 pt-2 space-y-1.5">
                  <div className="text-[11px] font-bold text-accent">{isAr ? 'السماء' : 'Sky'}</div>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'auto', ar: 'تلقائي', en: 'Live' },
                        { id: 'dawn', ar: 'فجر', en: 'Dawn' },
                        { id: 'day', ar: 'نهار', en: 'Day' },
                        { id: 'sunset', ar: 'غروب', en: 'Sunset' },
                        { id: 'night', ar: 'ليل', en: 'Night' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          playSound('click');
                          setSkyMode(m.id);
                        }}
                        className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                          skyMode === m.id ? 'bg-accent text-[#281b00]' : 'bg-white/10 text-white/80'
                        }`}
                      >
                        {isAr ? m.ar : m.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/10 pt-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-accent font-mono">BEST {desertBest.toLocaleString()}</span>
                  <button
                    onClick={() => {
                      toggleSound();
                      playSound('click');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={14} />
                    {soundEnabled ? (isAr ? 'كتم' : 'Mute') : isAr ? 'صوت' : 'Sound'}
                  </button>
                </div>
              </>
            )}
          </MobileMenuDropdown>
        </div>
      </header>

      {/* Main Stage */}
      <main className="action-game-main flex-1 flex flex-col items-center justify-start md:justify-center p-2.5 sm:p-5 gap-3 sm:gap-3.5 min-h-0">
        <div className="action-game-stage">
          <div className="action-game-canvas-16-9 relative w-full max-w-[1280px] aspect-[16/9] rounded-2xl overflow-hidden border border-accent/40 shadow-2xl bg-black animate-fade-up">
            <canvas ref={canvasRef} width={W} height={H} className="w-full h-full block" />

          {/* Unobtrusive Top Telemetry */}
          <div className="absolute top-3 start-3 flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-lg bg-black/55 backdrop-blur-sm border border-white/15 text-xs font-mono tabular-nums pointer-events-none">
            <span className="inline-flex items-center gap-1 text-accent font-bold">
              <Icon name="flare" size={14} />
              {hudLanterns}
            </span>
            <span className="text-white/30">|</span>
            <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
              <Icon name="speed" size={14} />
              {hudLiveSpeed.toFixed(1)}×
            </span>
            <span className="text-white/30">|</span>
            <span className="text-white/85 font-body">
              {isAr ? BIOME_META[activeBiome].ar : BIOME_META[activeBiome].en}
            </span>
            <span className="text-white/30 hidden sm:inline">|</span>
            <span className="hidden sm:inline text-white/75 font-body">
              {isAr ? `المرحلة ${hudStage}` : `Stage ${hudStage}`}
            </span>
            {hudMultiplier > 1 && (
              <span className="px-1.5 py-0.5 rounded bg-sky-400/25 text-sky-200 border border-sky-300/40 font-bold animate-match-pop">
                2×
              </span>
            )}
            <span className={`hidden md:inline font-body ${hudDashReady ? 'text-emerald-300' : 'text-white/40'}`}>
              {hudDashReady
                ? isAr ? 'الاندفاع جاهز' : 'Dash ready'
                : isAr ? 'جاري الشحن' : 'Recharging'}
            </span>
          </div>

          {stageBanner && (
            <div className="pointer-events-none absolute top-14 inset-x-0 flex justify-center">
              <div className="px-5 py-2 rounded-full bg-accent text-[#241a00] font-display font-bold text-base shadow-xl animate-modal-pop">
                {stageBanner}
              </div>
            </div>
          )}

          {paused && (
            <div className="absolute inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-[#12202c] border border-accent/50 rounded-2xl p-6 text-center space-y-4 max-w-xs w-full shadow-2xl animate-modal-pop">
                <Icon name="pause_circle" size={40} className="text-accent mx-auto" />
                <h2 className="font-display text-2xl font-bold">
                  {isAr ? 'اللعبة متوقفة مؤقتاً' : 'Paused'}
                </h2>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => {
                      playSound('click');
                      setPaused(false);
                    }}
                    className="px-5 py-2 rounded-lg bg-accent text-[#281b00] font-bold text-sm cursor-pointer"
                  >
                    {isAr ? 'استئناف' : 'Resume'}
                  </button>
                  <button
                    onClick={resetRun}
                    className="px-5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-sm cursor-pointer"
                  >
                    {isAr ? 'إعادة' : 'Reset'}
                  </button>
                </div>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Touch & Action Controls — single row (direction left, Jump & Dash right) */}
        <div
          dir="ltr"
          className={`${isPhoneLandscape ? 'action-game-dock-float' : 'w-full max-w-[1280px] shrink-0'} flex items-center justify-between gap-2 sm:gap-3`}
        >
          <SlideDirectionPad
            dir="ltr"
            containerClassName="flex items-center gap-2"
            onDirectionChange={(dir) => {
              stateRef.current.touchDir = dir;
            }}
            leftAriaLabel={isAr ? 'يسار' : 'Left'}
            rightAriaLabel={isAr ? 'يمين' : 'Right'}
            leftButtonClassName="w-13 h-12 sm:w-auto sm:min-h-[44px] sm:px-4 rounded-2xl sm:rounded-xl bg-white/15 hover:bg-white/20 border border-white/20 flex items-center justify-center gap-1.5 text-sm font-semibold cursor-pointer active:scale-95 active:bg-accent active:text-[#281b00] transition-transform"
            rightButtonClassName="w-13 h-12 sm:w-auto sm:min-h-[44px] sm:px-4 rounded-2xl sm:rounded-xl bg-white/15 hover:bg-white/20 border border-white/20 flex items-center justify-center gap-1.5 text-sm font-semibold cursor-pointer active:scale-95 active:bg-accent active:text-[#281b00] transition-transform"
            leftContent={
              <>
                <Icon name="arrow_back" size={20} />
                <span className="hidden sm:inline">{isAr ? 'يسار' : 'Left'}</span>
              </>
            }
            rightContent={
              <>
                <span className="hidden sm:inline">{isAr ? 'يمين' : 'Right'}</span>
                <Icon name="arrow_forward" size={20} />
              </>
            }
          />

          <div className="flex items-center gap-2">
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                triggerDash();
              }}
              className="h-12 sm:min-h-[44px] px-3.5 sm:px-5 rounded-2xl sm:rounded-xl bg-light-primary hover:bg-light-primary-container border border-accent/40 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer active:scale-95 touch-none whitespace-nowrap"
            >
              <Icon name="bolt" size={17} className="text-accent" />
              <span className="sm:hidden">{isAr ? 'اندفاع' : 'Dash'}</span>
              <span className="hidden sm:inline">{isAr ? 'اندفاع (Shift)' : 'Dash (Shift)'}</span>
            </button>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                triggerJump();
              }}
              className="h-12 sm:min-h-[44px] px-4 sm:px-6 rounded-2xl sm:rounded-xl bg-accent hover:bg-[#c39535] text-[#281b00] font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer active:scale-95 touch-none whitespace-nowrap"
            >
              <Icon name="arrow_upward" size={18} />
              <span className="sm:hidden">{isAr ? 'قفز' : 'Jump'}</span>
              <span className="hidden sm:inline">{isAr ? 'قفز مزدوج (Space)' : 'Double Jump (Space)'}</span>
            </button>
          </div>

          <div className={isPhoneLandscape ? 'hidden' : 'hidden md:flex items-center gap-2'}>
            <button
              onClick={() => {
                playSound('click');
                setPaused((p) => !p);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center gap-1.5 text-sm font-semibold cursor-pointer"
            >
              <Icon name={paused ? 'play_arrow' : 'pause'} size={16} />
              {paused ? (isAr ? 'متابعة' : 'Resume') : isAr ? 'إيقاف' : 'Pause'}
            </button>
            <button
              onClick={resetRun}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center gap-1.5 text-sm font-semibold cursor-pointer"
            >
              <Icon name="restart_alt" size={16} />
              {isAr ? 'إعادة' : 'Reset'}
            </button>
          </div>
        </div>

        {!isPhoneLandscape && hudStage === 1 && (
          <p className="hidden md:block text-[11px] text-white/55 text-center">
            {isAr
              ? `Space للقفز المزدوج · Shift للاندفاع وتحطيم الصخور · P للإيقاف · [ / ] للسرعة · ${palette.labelAr}`
              : `Space Double Jump · Shift Dash & Smash · P Pause · [ / ] Speed · ${palette.labelEn}`}
          </p>
        )}
      </main>
      <IslamicFactPopup
        fact={activeFact}
        lang={lang}
        onClose={() => {
          lastFactAtRef.current = Date.now();
          setActiveFact(null);
          pausedRef.current = false;
          setPaused(false);
        }}
      />
    </div>
  );
};
