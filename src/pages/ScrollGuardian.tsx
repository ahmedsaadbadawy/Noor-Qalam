import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useCompactLandscape, useGameFullscreen, usePhoneLandscape } from '../utils/deviceGameHelpers';
import { FullscreenButton } from '../components/FullscreenButton';
import { Icon } from '../components/Icon';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { JoystickOutput } from '../utils/mobileControls';
import { playSound } from '../utils/sound';

type GamePhase = 'idle' | 'playing' | 'paused' | 'gameover';
type DropKind = 'triple' | 'haste' | 'mana' | 'heal';

interface Bolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ang: number;
}

interface Enemy {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  r: number;
  speed: number;
  kind: 'golem' | 'wisp';
  spin: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface DropItem {
  x: number;
  y: number;
  kind: DropKind;
  life: number;
}

interface HudSnapshot {
  score: number;
  defeated: number;
  lives: number;
  maxLives: number;
  combo: number;
  mana: number;
  wave: number;
  tripleSec: number;
  hasteSec: number;
  freezeSec: number;
}

const LOGICAL_W = 1120;
const LOGICAL_H = 440;
const CX = LOGICAL_W / 2;
const CY = LOGICAL_H / 2;
const MAX_LIVES = 5;
const BEST_KEY = 'dome_defender_best';

function readBestScore(): number {
  try {
    const val = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

export const ScrollGuardian: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp } = useApp();
  const isCompactLandscape = useCompactLandscape();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();
  const isAr = lang === 'ar';
  const langRef = useRef(lang);
  langRef.current = lang;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const viewTransformRef = useRef<{ scale: number; ox: number; oy: number }>({
    scale: 1,
    ox: 0,
    oy: 0,
  });
  const keysRef = useRef<Record<string, boolean>>({});
  const joyRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 });
  const touchFireHeldRef = useRef(false);
  const pointerDownRef = useRef(false);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: CX, y: CY - 90 });

  const [phase, setPhase] = useState<GamePhase>('idle');
  const phaseRef = useRef<GamePhase>('idle');
  phaseRef.current = phase;

  const [bestScore, setBestScore] = useState<number>(readBestScore);
  const bestScoreRef = useRef<number>(bestScore);
  bestScoreRef.current = bestScore;

  const [hud, setHud] = useState<HudSnapshot>({
    score: 0,
    defeated: 0,
    lives: MAX_LIVES,
    maxLives: MAX_LIVES,
    combo: 1,
    mana: 100,
    wave: 1,
    tripleSec: 0,
    hasteSec: 0,
    freezeSec: 0,
  });

  const [lastXpAward, setLastXpAward] = useState<number>(0);

  // Mutable simulation state (no React re-renders inside hot loop)
  const simRef = useRef({
    score: 0,
    defeated: 0,
    lives: MAX_LIVES,
    combo: 1,
    mana: 100,
    wave: 1,
    frame: 0,
    freezeTimer: 0,
    pulseRadius: 0,
    autoFireCooldown: 0,
    player: { x: CX, y: CY + 68, angle: -Math.PI / 2, speed: 3.2 },
    bolts: [] as Bolt[],
    enemies: [] as Enemy[],
    particles: [] as Particle[],
    drops: [] as DropItem[],
    buffs: { triple: 0, haste: 0 },
  });

  const syncHud = useCallback(() => {
    const s = simRef.current;
    setHud({
      score: Math.floor(s.score),
      defeated: s.defeated,
      lives: s.lives,
      maxLives: MAX_LIVES,
      combo: s.combo,
      mana: Math.floor(s.mana),
      wave: s.wave,
      tripleSec: Math.ceil(s.buffs.triple / 60),
      hasteSec: Math.ceil(s.buffs.haste / 60),
      freezeSec: Math.ceil(s.freezeTimer / 60),
    });
  }, []);

  const spawnBurst = (x: number, y: number, color: string, count = 10) => {
    const s = simRef.current;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.5 + Math.random() * 4;
      s.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 22,
        color,
      });
    }
  };

  const spawnDrop = (x: number, y: number, forceKind?: DropKind) => {
    const s = simRef.current;
    const kinds: DropKind[] = ['triple', 'haste', 'mana'];
    if (s.lives < MAX_LIVES) kinds.push('heal');
    const kind = forceKind ?? kinds[Math.floor(Math.random() * kinds.length)];
    s.drops.push({
      x: Math.max(40, Math.min(LOGICAL_W - 40, x)),
      y: Math.max(40, Math.min(LOGICAL_H - 40, y)),
      kind,
      life: 620,
    });
  };

  const spawnEnemy = () => {
    const s = simRef.current;
    const edge = Math.floor(Math.random() * 4);
    let x = 0;
    let y = 0;
    if (edge === 0) {
      x = Math.random() * LOGICAL_W;
      y = -20;
    } else if (edge === 1) {
      x = LOGICAL_W + 20;
      y = Math.random() * LOGICAL_H;
    } else if (edge === 2) {
      x = Math.random() * LOGICAL_W;
      y = LOGICAL_H + 20;
    } else {
      x = -20;
      y = Math.random() * LOGICAL_H;
    }

    const isArmored = s.wave >= 2 && Math.random() < Math.min(0.38, (s.wave - 1) * 0.09);
    const baseSpd = (0.78 + Math.min(1.1, s.wave * 0.09)) * (isArmored ? 0.72 : 1.08);
    const hp = isArmored ? 3 : s.wave >= 3 ? 2 : 1;
    s.enemies.push({
      x,
      y,
      hp,
      maxHp: hp,
      r: isArmored ? 19 : 14,
      speed: baseSpd,
      kind: isArmored ? 'golem' : 'wisp',
      spin: Math.random() * Math.PI * 2,
    });
  };

  const autoAimNearestIfTouch = () => {
    const s = simRef.current;
    if (s.enemies.length === 0) return;
    let best = s.enemies[0];
    let bestDist = Infinity;
    for (const e of s.enemies) {
      const dx = e.x - s.player.x;
      const dy = e.y - s.player.y;
      const d = dx * dx + dy * dy;
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    pointerPosRef.current = { x: best.x, y: best.y };
  };

  const fireBolt = useCallback(() => {
    const s = simRef.current;
    if (phaseRef.current !== 'playing' || s.autoFireCooldown > 0) return;
    s.autoFireCooldown = s.buffs.haste > 0 ? 6 : 14;
    const ang = Math.atan2(
      pointerPosRef.current.y - s.player.y,
      pointerPosRef.current.x - s.player.x
    );
    s.player.angle = ang;
    const angles = s.buffs.triple > 0 ? [ang - 0.16, ang, ang + 0.16] : [ang];
    for (const a of angles) {
      s.bolts.push({
        x: s.player.x + Math.cos(a) * 20,
        y: s.player.y + Math.sin(a) * 20,
        vx: Math.cos(a) * 13.5,
        vy: Math.sin(a) * 13.5,
        ang: a,
      });
    }
    playSound('click');
  }, []);

  const castSolarPulse = useCallback(() => {
    const s = simRef.current;
    if (phaseRef.current !== 'playing' || s.mana < 25) return;
    s.mana -= 25;
    s.pulseRadius = 20;
    spawnBurst(CX, CY, '#FCCA66', 20);
    playSound('chime');
    for (let i = s.enemies.length - 1; i >= 0; i--) {
      const e = s.enemies[i];
      const dx = e.x - CX;
      const dy = e.y - CY;
      if (Math.hypot(dx, dy) < 290) {
        spawnBurst(e.x, e.y, '#D2A444', 8);
        if (Math.random() < 0.35) spawnDrop(e.x, e.y);
        s.enemies.splice(i, 1);
        s.defeated++;
        s.score += 40 * s.combo;
      }
    }
    syncHud();
  }, [syncHud]);

  const castTimeFreeze = useCallback(() => {
    const s = simRef.current;
    if (phaseRef.current !== 'playing' || s.mana < 35) return;
    s.mana -= 35;
    s.freezeTimer = 280;
    spawnBurst(CX, CY, '#92D1D4', 18);
    playSound('dash');
    syncHud();
  }, [syncHud]);

  const castDomeHeal = useCallback(() => {
    const s = simRef.current;
    if (phaseRef.current !== 'playing' || s.mana < 45 || s.lives >= MAX_LIVES) return;
    s.mana -= 45;
    s.lives++;
    spawnBurst(CX, CY, '#4ADE80', 18);
    playSound('save');
    syncHud();
  }, [syncHud]);

  const startGame = useCallback(() => {
    playSound('click');
    simRef.current = {
      score: 0,
      defeated: 0,
      lives: MAX_LIVES,
      combo: 1,
      mana: 100,
      wave: 1,
      frame: 0,
      freezeTimer: 0,
      pulseRadius: 0,
      autoFireCooldown: 0,
      player: { x: CX, y: CY + 68, angle: -Math.PI / 2, speed: 3.2 },
      bolts: [],
      enemies: [],
      particles: [],
      drops: [],
      buffs: { triple: 0, haste: 0 },
    };
    setLastXpAward(0);
    setPhase('playing');
    syncHud();
  }, [syncHud]);

  const togglePause = useCallback(() => {
    playSound('click');
    setPhase((prev) => (prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev));
  }, []);

  const endGame = useCallback(() => {
    const s = simRef.current;
    const finalScore = Math.floor(s.score);
    let isRecord = false;
    if (finalScore > bestScoreRef.current) {
      bestScoreRef.current = finalScore;
      setBestScore(finalScore);
      isRecord = true;
      try {
        localStorage.setItem(BEST_KEY, String(finalScore));
      } catch {
        // ignore storage errors
      }
    }
    const xpGain = s.defeated > 0 ? Math.min(200, Math.max(10, Math.round(finalScore / 25))) : 0;
    if (xpGain > 0) {
      addXp(xpGain);
      setLastXpAward(xpGain);
    }
    playSound(isRecord ? 'success' : 'error');
    setPhase('gameover');
    syncHud();
  }, [addXp, syncHud]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (e.code === 'Space') {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          fireBolt();
        }
      } else if (e.code === 'KeyQ') {
        castSolarPulse();
      } else if (e.code === 'KeyE') {
        castTimeFreeze();
      } else if (e.code === 'KeyR') {
        castDomeHeal();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          togglePause();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [castDomeHeal, castSolarPulse, castTimeFreeze, fireBolt, togglePause]);

  // Main Game Loop (runs rAF actively only while playing; renders static frame on idle/paused/gameover)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cachedGlow = ctx.createRadialGradient(CX, CY, 20, CX, CY, 340);
    cachedGlow.addColorStop(0, 'rgba(210, 164, 68, 0.18)');
    cachedGlow.addColorStop(1, 'rgba(0, 64, 67, 0)');

    const resizeCanvas = () => {
      const cw = Math.max(1, Math.round(canvas.clientWidth || LOGICAL_W));
      const ch = Math.max(1, Math.round(canvas.clientHeight || LOGICAL_H));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const scale = Math.min(cw / LOGICAL_W, ch / LOGICAL_H);
      viewTransformRef.current = {
        scale,
        ox: (cw - LOGICAL_W * scale) / 2,
        oy: (ch - LOGICAL_H * scale) / 2,
      };
    };
    resizeCanvas();

    const drawStarPolygon = (
      x: number,
      y: number,
      points: number,
      outerR: number,
      innerR: number,
      rot: number
    ) => {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = rot + (i * Math.PI) / points;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const update = () => {
      const s = simRef.current;
      if (phaseRef.current !== 'playing') return;

      s.frame++;
      if (s.autoFireCooldown > 0) s.autoFireCooldown--;
      if (s.freezeTimer > 0) s.freezeTimer--;
      if (s.buffs.triple > 0) s.buffs.triple--;
      if (s.buffs.haste > 0) s.buffs.haste--;
      if (s.pulseRadius > 0) {
        s.pulseRadius += 15;
        if (s.pulseRadius > 300) s.pulseRadius = 0;
      }
      s.mana = Math.min(100, s.mana + 0.1);
      s.wave = 1 + Math.floor(s.defeated / 10);

      // Periodic relic drop every ~10s
      if (s.frame % 600 === 0) {
        const angDrop = Math.random() * Math.PI * 2;
        const distDrop = 105 + Math.random() * 85;
        spawnDrop(CX + Math.cos(angDrop) * distDrop, CY + Math.sin(angDrop) * distDrop);
      }

      // Movement from keyboard or virtual joystick
      const curSpeed = s.buffs.haste > 0 ? 5.2 : s.player.speed;
      const k = keysRef.current;
      let mx = joyRef.current.nx;
      let my = joyRef.current.ny;
      if (k.KeyW || k.ArrowUp) my -= 1;
      if (k.KeyS || k.ArrowDown) my += 1;
      if (k.KeyA || k.ArrowLeft) mx -= 1;
      if (k.KeyD || k.ArrowRight) mx += 1;

      const mLen = Math.hypot(mx, my);
      if (mLen > 0.01) {
        const clampScale = Math.min(1, mLen) / mLen;
        s.player.x = Math.max(26, Math.min(LOGICAL_W - 26, s.player.x + mx * clampScale * curSpeed));
        s.player.y = Math.max(26, Math.min(LOGICAL_H - 26, s.player.y + my * clampScale * curSpeed));
      }

      // If firing via touch Fire button without canvas dragging, auto-aim nearest threat
      if (touchFireHeldRef.current && !pointerDownRef.current) {
        autoAimNearestIfTouch();
      }
      s.player.angle = Math.atan2(
        pointerPosRef.current.y - s.player.y,
        pointerPosRef.current.x - s.player.x
      );
      if (pointerDownRef.current || touchFireHeldRef.current) {
        fireBolt();
      }

      // Relic pickups
      for (let d = s.drops.length - 1; d >= 0; d--) {
        const dr = s.drops[d];
        dr.life--;
        if (dr.life <= 0) {
          s.drops.splice(d, 1);
          continue;
        }
        if (Math.hypot(dr.x - s.player.x, dr.y - s.player.y) < 28) {
          if (dr.kind === 'triple') s.buffs.triple = 720;
          else if (dr.kind === 'haste') s.buffs.haste = 720;
          else if (dr.kind === 'mana') s.mana = Math.min(100, s.mana + 35);
          else if (dr.kind === 'heal' && s.lives < MAX_LIVES) s.lives++;
          spawnBurst(dr.x, dr.y, '#FCCA66', 14);
          playSound('coin');
          s.score += 50;
          s.drops.splice(d, 1);
          syncHud();
        }
      }

      // Enemy spawning
      const spawnInterval = Math.max(36, 88 - s.wave * 5);
      if (s.frame % spawnInterval === 0) spawnEnemy();

      // Update bolts
      for (let b = s.bolts.length - 1; b >= 0; b--) {
        const bolt = s.bolts[b];
        bolt.x += bolt.vx;
        bolt.y += bolt.vy;
        if (bolt.x < -12 || bolt.x > LOGICAL_W + 12 || bolt.y < -12 || bolt.y > LOGICAL_H + 12) {
          s.bolts.splice(b, 1);
        }
      }

      // Update enemies
      for (let i = s.enemies.length - 1; i >= 0; i--) {
        const e = s.enemies[i];
        if (s.freezeTimer <= 0) {
          const ang = Math.atan2(CY - e.y, CX - e.x);
          e.x += Math.cos(ang) * e.speed;
          e.y += Math.sin(ang) * e.speed;
          e.spin += e.kind === 'golem' ? 0.03 : 0.06;
        }

        let defeatedNow = false;
        for (let b = s.bolts.length - 1; b >= 0; b--) {
          const bolt = s.bolts[b];
          if (Math.hypot(bolt.x - e.x, bolt.y - e.y) < e.r + 11) {
            s.bolts.splice(b, 1);
            e.hp--;
            spawnBurst(e.x, e.y, '#FCCA66', 7);
            if (e.hp <= 0) {
              if (e.kind === 'golem' || Math.random() < 0.38) {
                spawnDrop(e.x, e.y);
              }
              s.enemies.splice(i, 1);
              s.defeated++;
              s.combo = Math.min(6, s.combo + 1);
              s.score += (e.kind === 'golem' ? 80 : 40) * s.combo;
              s.mana = Math.min(100, s.mana + 4);
              playSound('match');
              defeatedNow = true;
            }
            break;
          }
        }
        if (defeatedNow) continue;

        if (Math.hypot(e.x - CX, e.y - CY) < 38 + e.r) {
          s.enemies.splice(i, 1);
          s.lives--;
          s.combo = 1;
          spawnBurst(CX, CY, '#BA1A1A', 16);
          playSound('hit');
          if (s.lives <= 0) {
            endGame();
            return;
          }
        }
      }

      // Particles
      for (let p = s.particles.length - 1; p >= 0; p--) {
        const pt = s.particles[p];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        if (pt.life <= 0) s.particles.splice(p, 1);
      }

      if (s.frame % 4 === 0) syncHud();
    };

    const draw = () => {
      const s = simRef.current;
      const ar = langRef.current === 'ar';
      const cw = canvas.width;
      const ch = canvas.height;
      const { scale, ox, oy } = viewTransformRef.current;

      // Full-bleed sanctuary courtyard background
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#004043';
      ctx.fillRect(0, 0, cw, ch);

      // Uniform aspect-preserving arena transform (prevents oval stretching on phones/tablets)
      ctx.setTransform(scale, 0, 0, scale, ox, oy);

      ctx.fillStyle = cachedGlow;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

      // Geometric compass rays & star rings
      ctx.strokeStyle =
        s.freezeTimer > 0 ? 'rgba(146, 209, 212, 0.45)' : 'rgba(210, 164, 68, 0.15)';
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 8; k++) {
        const rayAng = (k * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(CX + Math.cos(rayAng) * 44, CY + Math.sin(rayAng) * 44);
        ctx.lineTo(CX + Math.cos(rayAng) * 340, CY + Math.sin(rayAng) * 340);
        ctx.stroke();
      }
      [95, 175, 260].forEach((r) => {
        ctx.beginPath();
        ctx.arc(CX, CY, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Solar pulse wave
      if (s.pulseRadius > 0) {
        ctx.strokeStyle = '#FCCA66';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(CX, CY, s.pulseRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Central Manuscript Sanctuary Dome (clean golden ornamental lines only)
      const auraR = 44 + Math.sin(s.frame * 0.06) * 3;
      ctx.strokeStyle = 'rgba(252, 202, 102, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CX, CY, auraR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#FDF9F1';
      drawStarPolygon(CX, CY, 8, 38, 32, Math.PI / 8);
      ctx.fill();
      ctx.strokeStyle = '#D2A444';
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.fillStyle = '#0F595C';
      ctx.beginPath();
      ctx.roundRect(CX - 14, CY - 11, 13, 22, 2);
      ctx.roundRect(CX + 1, CY - 11, 13, 22, 2);
      ctx.fill();
      ctx.fillStyle = '#FCCA66';
      ctx.fillRect(CX - 10, CY - 6, 6, 2);
      ctx.fillRect(CX - 10, CY - 1, 6, 2);
      ctx.fillRect(CX - 10, CY + 4, 6, 2);
      ctx.fillRect(CX + 4, CY - 6, 6, 2);
      ctx.fillRect(CX + 4, CY - 1, 6, 2);
      ctx.fillRect(CX + 4, CY + 4, 6, 2);

      // Aiming guide line & reticle
      if (phaseRef.current === 'playing') {
        ctx.save();
        ctx.setLineDash([5, 7]);
        ctx.strokeStyle = 'rgba(252, 202, 102, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.player.x, s.player.y);
        ctx.lineTo(pointerPosRef.current.x, pointerPosRef.current.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = '#FCCA66';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(pointerPosRef.current.x, pointerPosRef.current.y, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(pointerPosRef.current.x, pointerPosRef.current.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FDF9F1';
        ctx.fill();
        ctx.restore();
      }

      // Relic drops
      for (const dr of s.drops) {
        if (dr.life < 120 && Math.floor(dr.life / 8) % 2 === 1) continue;
        const color =
          dr.kind === 'triple'
            ? '#FCCA66'
            : dr.kind === 'haste'
              ? '#4ADE80'
              : dr.kind === 'heal'
                ? '#FB7185'
                : '#7DD3FC';
        const tag =
          dr.kind === 'triple'
            ? ar ? 'شعاع×3' : 'x3 Beam'
            : dr.kind === 'haste'
              ? ar ? 'سرعة' : 'Haste'
              : dr.kind === 'heal'
                ? ar ? 'درع+' : '+Shield'
                : ar ? 'طاقة+' : '+Energy';

        ctx.save();
        ctx.translate(dr.x, dr.y + Math.sin(s.frame * 0.1 + dr.x) * 3);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = color;
        drawStarPolygon(0, 0, 4, 10, 5, s.frame * 0.05);
        ctx.fill();
        ctx.fillStyle = '#FDF9F1';
        ctx.font = 'bold 12px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tag, 0, -18);
        ctx.restore();
      }

      // Bolts
      for (const b of s.bolts) {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.ang);
        ctx.fillStyle = '#FCCA66';
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDF9F1';
        ctx.beginPath();
        ctx.arc(3, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Enemies
      for (const e of s.enemies) {
        ctx.save();
        ctx.translate(e.x, e.y);
        if (e.kind === 'golem') {
          ctx.fillStyle = '#2A395A';
          drawStarPolygon(0, 0, 8, e.r, e.r * 0.78, e.spin);
          ctx.fill();
          ctx.strokeStyle = s.freezeTimer > 0 ? '#92D1D4' : '#D2A444';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = '#FCCA66';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
          const startX = -(e.maxHp * 9 - 3) / 2;
          for (let h = 0; h < e.maxHp; h++) {
            ctx.fillStyle = h < e.hp ? '#FCCA66' : 'rgba(253, 249, 241, 0.25)';
            ctx.fillRect(startX + h * 9, -e.r - 8, 6, 3);
          }
        } else {
          ctx.fillStyle = '#BA1A1A';
          drawStarPolygon(0, 0, 4, e.r + 2, e.r * 0.55, e.spin);
          ctx.fill();
          ctx.strokeStyle = s.freezeTimer > 0 ? '#92D1D4' : '#FFDAD6';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#FDF9F1';
          ctx.beginPath();
          ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        if (s.freezeTimer > 0) {
          ctx.strokeStyle = 'rgba(146, 209, 212, 0.85)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, e.r + 5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Player Astrolabe Guardian
      ctx.save();
      ctx.translate(s.player.x, s.player.y);
      if (s.buffs.haste > 0 || s.buffs.triple > 0) {
        ctx.strokeStyle = s.buffs.triple > 0 ? '#FCCA66' : '#4ADE80';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 23, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.rotate(s.player.angle);
      ctx.fillStyle = '#D2A444';
      drawStarPolygon(0, 0, 8, 18, 11, 0);
      ctx.fill();
      ctx.strokeStyle = '#FDF9F1';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#FDF9F1';
      ctx.beginPath();
      ctx.moveTo(10, -5);
      ctx.lineTo(24, 0);
      ctx.lineTo(10, 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0F595C';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Active Buffs banner inside arena
      if (phaseRef.current === 'playing' && (s.buffs.triple > 0 || s.buffs.haste > 0 || s.freezeTimer > 0)) {
        let bx = 16;
        ctx.font = 'bold 12px Cairo, sans-serif';
        ctx.textAlign = 'left';
        if (s.buffs.triple > 0) {
          ctx.fillStyle = 'rgba(252, 202, 102, 0.94)';
          ctx.beginPath();
          ctx.roundRect(bx, 14, 134, 26, 8);
          ctx.fill();
          ctx.fillStyle = '#271900';
          ctx.fillText(
            `${ar ? 'شعاع ثلاثي: ' : 'Triple Beam: '}${Math.ceil(s.buffs.triple / 60)}s`,
            bx + 10,
            31
          );
          bx += 144;
        }
        if (s.buffs.haste > 0) {
          ctx.fillStyle = 'rgba(74, 222, 128, 0.94)';
          ctx.beginPath();
          ctx.roundRect(bx, 14, 128, 26, 8);
          ctx.fill();
          ctx.fillStyle = '#004043';
          ctx.fillText(
            `${ar ? 'سرعة فائقة: ' : 'Swift Haste: '}${Math.ceil(s.buffs.haste / 60)}s`,
            bx + 10,
            31
          );
          bx += 138;
        }
        if (s.freezeTimer > 0) {
          ctx.fillStyle = 'rgba(146, 209, 212, 0.94)';
          ctx.beginPath();
          ctx.roundRect(bx, 14, 122, 26, 8);
          ctx.fill();
          ctx.fillStyle = '#003739';
          ctx.fillText(
            `${ar ? 'تجميد: ' : 'Freeze: '}${Math.ceil(s.freezeTimer / 60)}s`,
            bx + 10,
            31
          );
        }
      }

      // Particles
      for (const pt of s.particles) {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Paused scrim
      if (phaseRef.current === 'paused') {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = 'rgba(0, 64, 67, 0.65)';
        ctx.fillRect(0, 0, cw, ch);
        ctx.setTransform(scale, 0, 0, scale, ox, oy);
        ctx.fillStyle = '#FDF9F1';
        ctx.font = 'bold 28px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ar ? 'اللعبة متوقفة مؤقتاً' : 'Game Paused', CX, CY);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    const ro = new ResizeObserver(() => {
      resizeCanvas();
      draw();
    });
    ro.observe(canvas);

    draw();

    const tick = () => {
      if (phaseRef.current !== 'playing') {
        rafRef.current = null;
        return;
      }
      update();
      draw();
      if (phaseRef.current === 'playing') {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    if (phase === 'playing') {
      rafRef.current = requestAnimationFrame(tick);
    }

    return () => {
      ro.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [endGame, fireBolt, lang, phase, syncHud]);

  const canvasRectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    const clearRect = () => {
      canvasRectRef.current = null;
    };
    window.addEventListener('resize', clearRect);
    return () => window.removeEventListener('resize', clearRect);
  }, []);

  const updatePointerPos = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvasRectRef.current || canvas.getBoundingClientRect();
    const { scale, ox, oy } = viewTransformRef.current;
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    pointerPosRef.current = {
      x: Math.max(0, Math.min(LOGICAL_W, (localX - ox) / scale)),
      y: Math.max(0, Math.min(LOGICAL_H, (localY - oy) / scale)),
    };
  };

  const handleJoystick = useCallback((state: JoystickOutput) => {
    joyRef.current = { nx: state.nx, ny: state.ny };
  }, []);

  return (
    <div ref={fsRef} dir={isAr ? 'rtl' : 'ltr'} className="action-game-shell min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      {/* Top Action Game Header */}
      <header className="action-game-header sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => {
              playSound('click');
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-label text-xs font-bold hover:border-accent transition-colors cursor-pointer shrink-0"
          >
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
          </button>
          <div className="w-9 h-9 rounded-xl bg-light-primary text-light-secondary-container flex items-center justify-center border border-accent shadow-sm shrink-0">
            <Icon name="flare" size={19} />
          </div>
          <div className="flex flex-col leading-tight min-w-0">
            <h1 className="font-display font-bold text-base sm:text-lg text-light-primary truncate">
              {isAr ? 'حارس القرية — ساحة النور' : 'Village Guardian — Arena of Light'}
            </h1>
            <span className="hidden md:block text-xs text-light-on-surface-variant truncate">
              {isAr
                ? 'لعبة أكشن وحماية 360°: وجّه الشعاع وصد موجات المهاجمين عن القرية'
                : '360° Village Action Defense: aim your beam and repel waves of attackers'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-xs font-bold tabular-nums">
            <Icon name="emoji_events" size={15} />
            <span>
              {isAr ? 'الأعلى: ' : 'Best: '}
              {bestScore.toLocaleString()}
            </span>
          </div>

          <button
            onClick={togglePause}
            disabled={phase !== 'playing' && phase !== 'paused'}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-xs font-bold text-light-on-surface hover:border-accent disabled:opacity-40 cursor-pointer"
          >
            <Icon name={phase === 'paused' ? 'play_arrow' : 'pause'} size={15} />
            <span>{phase === 'paused' ? (isAr ? 'استمرار' : 'Resume') : isAr ? 'إيقاف' : 'Pause'}</span>
          </button>

          <button
            onClick={toggleSound}
            aria-label={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute') : isAr ? 'تشغيل الصوت' : 'Unmute'}
            className="hidden sm:flex w-9 h-9 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-primary items-center justify-center hover:border-accent cursor-pointer"
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
          </button>

          <FullscreenButton
            isFullscreen={isFullscreen}
            onClick={toggleFullscreen}
            isAr={isAr}
            size={17}
            className="w-9 h-9 rounded-lg bg-light-surface-container-low border-light-outline-variant text-light-primary hover:border-accent"
          />

          <button
            onClick={() => {
              playSound('click');
              toggleLang();
            }}
            className="px-2.5 h-9 rounded-lg bg-light-primary text-white font-bold text-xs cursor-pointer"
          >
            {isAr ? 'EN' : 'عربي'}
          </button>

          <MobileMenuDropdown
            dir={isAr ? 'rtl' : 'ltr'}
            ariaLabel={isAr ? 'إعدادات اللعبة' : 'Game Settings'}
            buttonClassName="bg-light-surface-container-low border-light-outline-variant text-light-primary"
            panelClassName="bg-light-surface border-light-outline-variant text-light-on-surface"
          >
            {(close) => (
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-light-surface-container">
                  <span className="font-bold">{isAr ? 'أعلى نتيجة' : 'Best Score'}</span>
                  <span className="font-mono font-bold tabular-nums text-light-primary">
                    {bestScore.toLocaleString()}
                  </span>
                </div>
                <button
                  onClick={() => {
                    togglePause();
                    close();
                  }}
                  disabled={phase !== 'playing' && phase !== 'paused'}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-light-outline-variant bg-white font-bold disabled:opacity-40"
                >
                  <span>{phase === 'paused' ? (isAr ? 'استمرار اللعب' : 'Resume') : isAr ? 'إيقاف مؤقت' : 'Pause'}</span>
                  <Icon name={phase === 'paused' ? 'play_arrow' : 'pause'} size={15} />
                </button>
                <button
                  onClick={() => {
                    toggleSound();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-light-outline-variant bg-white font-bold"
                >
                  <span>{isAr ? 'الصوت' : 'Audio'}</span>
                  <span>{soundEnabled ? (isAr ? 'مفعّل' : 'On') : isAr ? 'مكتوم' : 'Off'}</span>
                </button>
                <button
                  onClick={() => {
                    startGame();
                    close();
                  }}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-light-primary text-white font-bold"
                >
                  <Icon name="restart_alt" size={15} />
                  {isAr ? 'إعادة الجولة' : 'Restart'}
                </button>
              </div>
            )}
          </MobileMenuDropdown>
        </div>
      </header>

      {/* Main Arena Workspace — mobile vertical top-aligned */}
      <main className="action-game-main flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-5 flex flex-col justify-start md:justify-center gap-3 sm:gap-4 min-h-0">
        {/* Live Tactical HUD */}
        <section className={`action-game-hud-compact grid ${isPhoneLandscape ? 'grid-cols-4 gap-1.5' : 'grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4'} items-stretch shrink-0`}>
          <div className={`rounded-xl bg-light-surface-container-lowest border border-light-outline-variant ${isPhoneLandscape ? 'px-2 py-1' : 'px-3.5 py-2.5 sm:p-3.5'} flex items-center justify-between shadow-sm`}>
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] font-semibold text-light-on-surface-variant">
                {isAr ? 'النقاط' : 'Score'}
              </span>
              <span className={`font-mono ${isPhoneLandscape ? 'text-sm' : 'text-xl sm:text-2xl'} text-light-primary font-bold tabular-nums`}>
                {hud.score.toLocaleString()}
              </span>
            </div>
            <span className="px-1.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-[10px] sm:text-xs font-bold tabular-nums">
              x{hud.combo}
            </span>
          </div>

          <div className={`rounded-xl bg-light-surface-container-lowest border border-light-outline-variant ${isPhoneLandscape ? 'px-2 py-1' : 'px-3.5 py-2.5 sm:p-3.5'} flex items-center justify-between shadow-sm`}>
            <div className="flex flex-col gap-0.5">
              <span className={`${isPhoneLandscape ? 'hidden' : ''} text-[11px] font-semibold text-light-on-surface-variant`}>
                {isAr ? 'سلامة القرية' : 'Village Integrity'}
              </span>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: hud.maxLives }).map((_, i) => (
                  <Icon
                    key={i}
                    name="shield"
                    size={isPhoneLandscape ? 14 : 17}
                    className={i < hud.lives ? 'text-light-error' : 'text-light-outline-variant'}
                    filled={i < hud.lives}
                  />
                ))}
              </div>
            </div>
            <span className="px-1.5 py-0.5 rounded-full bg-light-primary/10 text-light-primary text-[10px] sm:text-[11px] font-bold whitespace-nowrap">
              {isAr ? `موجة ${hud.wave}` : `W${hud.wave}`}
            </span>
          </div>

          <div className={`rounded-xl bg-light-surface-container-lowest border border-light-outline-variant ${isPhoneLandscape ? 'px-2 py-1' : 'px-3.5 py-2.5 sm:p-3.5'} flex flex-col justify-center gap-1 shadow-sm`}>
            <div className="flex items-center justify-between text-[10px] sm:text-[11px]">
              <span className="font-semibold text-light-on-surface-variant truncate">
                {isAr ? 'الطاقة' : 'Energy'}
              </span>
              <span className="font-mono text-light-primary font-bold tabular-nums">{hud.mana}%</span>
            </div>
            <div className="h-1.5 sm:h-2 rounded-full bg-light-surface-container overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-150"
                style={{ width: `${hud.mana}%` }}
              />
            </div>
          </div>

          <div className={`rounded-xl bg-light-surface-container-lowest border border-light-outline-variant ${isPhoneLandscape ? 'px-2 py-1' : 'px-3.5 py-2.5 sm:p-3.5'} flex items-center justify-between shadow-sm`}>
            <div className="flex flex-col leading-tight">
              <span className="text-[11px] font-semibold text-light-on-surface-variant truncate">
                {isAr ? 'المصدودون' : 'Repelled'}
              </span>
              <span className={`font-mono ${isPhoneLandscape ? 'text-sm' : 'text-xl sm:text-2xl'} text-light-secondary font-bold tabular-nums`}>
                {hud.defeated}
              </span>
            </div>
            {!isPhoneLandscape && (
              <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-light-secondary-container/50 text-light-secondary flex items-center justify-center shrink-0">
                <Icon name="auto_awesome" size={18} />
              </span>
            )}
          </div>
        </section>

        {/* 360° Arena Canvas */}
        <section className={`${isCompactLandscape ? 'flex-1 min-h-0' : ''} relative rounded-2xl border-2 border-light-on-surface bg-light-primary overflow-hidden shadow-lg`}>
          <canvas
            ref={canvasRef}
            width={LOGICAL_W}
            height={LOGICAL_H}
            onPointerMove={(e) => updatePointerPos(e.clientX, e.clientY)}
            onPointerDown={(e) => {
              const canvas = canvasRef.current;
              if (canvas) canvasRectRef.current = canvas.getBoundingClientRect();
              updatePointerPos(e.clientX, e.clientY);
              pointerDownRef.current = true;
              fireBolt();
            }}
            onPointerUp={() => {
              canvasRectRef.current = null;
              pointerDownRef.current = false;
            }}
            onPointerCancel={() => {
              canvasRectRef.current = null;
              pointerDownRef.current = false;
            }}
            onPointerLeave={() => {
              pointerDownRef.current = false;
            }}
            className={`w-full ${isCompactLandscape ? 'h-full' : 'h-[290px] sm:h-[360px] lg:h-[440px]'} block bg-light-primary cursor-crosshair touch-none`}
          />

          {/* Start / Game Over Overlay */}
          {(phase === 'idle' || phase === 'gameover') && (
            <div className="absolute inset-0 bg-light-primary/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
              <div className="max-w-xl w-full rounded-2xl bg-light-surface border-2 border-accent p-4 sm:p-6 text-center flex flex-col items-center gap-2.5 sm:gap-4 shadow-2xl">
                <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-light-primary text-light-secondary-container flex items-center justify-center border border-accent">
                  <Icon name="explore" size={24} />
                </div>

                <div className="space-y-1">
                  <h2 className="font-display font-bold text-xl sm:text-3xl text-light-primary">
                    {phase === 'gameover'
                      ? isAr ? 'سقطت القرية!' : 'Village Breached!'
                      : isAr ? 'احمِ القرية!' : 'Defend the Village!'}
                  </h2>
                  <p className="text-xs sm:text-sm text-light-on-surface-variant leading-relaxed">
                    {phase === 'gameover'
                      ? isAr
                        ? `النتيجة: ${hud.score.toLocaleString()} · المهاجمون المصدودون: ${hud.defeated}${lastXpAward > 0 ? ` · +${lastXpAward} نقطة خبرة` : ''}`
                        : `Score: ${hud.score.toLocaleString()} · Attackers Repelled: ${hud.defeated}${lastXpAward > 0 ? ` · +${lastXpAward} XP` : ''}`
                      : isAr
                        ? 'الحارس يبدأ بطيئاً؛ اجمع الجواهر الساقطة من المهاجمين لتقوية سرعتك وإطلاق أشعة ثلاثية واستعادة الطاقة!'
                        : 'The Guardian starts steady; gather glowing relics dropped by attackers for speed, triple beams, and energy!'}
                  </p>
                </div>

                <div className="hidden sm:grid grid-cols-4 gap-2 w-full text-center">
                  <div className="p-2.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-mono text-[11px] font-bold text-light-primary block">WASD / MOUSE</span>
                    <span className="text-[11px] text-light-on-surface-variant">
                      {isAr ? 'حركة وتصويب 360°' : '360° Move & Aim'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-mono text-[11px] font-bold text-light-primary block">Q</span>
                    <span className="text-[11px] text-light-on-surface-variant">
                      {isAr ? 'موجة النور' : 'Solar Pulse'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-mono text-[11px] font-bold text-light-primary block">E</span>
                    <span className="text-[11px] text-light-on-surface-variant">
                      {isAr ? 'تجميد الزمن' : 'Time Freeze'}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant">
                    <span className="font-mono text-[11px] font-bold text-light-primary block">R</span>
                    <span className="text-[11px] text-light-on-surface-variant">
                      {isAr ? 'ترميم القرية' : 'Village Repair'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={startGame}
                  className="w-full py-2.5 sm:py-3 rounded-xl bg-light-primary text-white text-sm font-bold hover:opacity-95 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Icon name="play_arrow" size={18} />
                  <span>
                    {phase === 'gameover'
                      ? isAr ? 'دافع مجدداً' : 'Defend Again'
                      : isAr ? 'ابدأ الدفاع الآن' : 'Start Defense'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Desktop Special Abilities Bar */}
        <section className="hidden lg:grid grid-cols-12 gap-4 items-center shrink-0">
          <div className="col-span-8 grid grid-cols-4 gap-3">
            <button
              onClick={fireBolt}
              className="py-3 px-3 rounded-xl bg-light-primary text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-95 transition-transform cursor-pointer"
            >
              <Icon name="flare" size={17} />
              <span>{isAr ? 'شعاع (Space)' : 'Beam (Space)'}</span>
            </button>
            <button
              onClick={castSolarPulse}
              disabled={hud.mana < 25 || phase !== 'playing'}
              className="py-3 px-3 rounded-xl bg-light-secondary-container text-light-on-secondary-container border border-accent text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition-transform disabled:opacity-45 cursor-pointer"
            >
              <Icon name="auto_awesome" size={17} />
              <span>{isAr ? 'موجة (Q • 25)' : 'Pulse (Q • 25)'}</span>
            </button>
            <button
              onClick={castTimeFreeze}
              disabled={hud.mana < 35 || phase !== 'playing'}
              className="py-3 px-3 rounded-xl bg-light-tertiary text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:opacity-90 active:scale-95 transition-transform disabled:opacity-45 cursor-pointer"
            >
              <Icon name="schedule" size={17} />
              <span>{isAr ? 'تجميد (E • 35)' : 'Freeze (E • 35)'}</span>
            </button>
            <button
              onClick={castDomeHeal}
              disabled={hud.mana < 45 || hud.lives >= hud.maxLives || phase !== 'playing'}
              className="py-3 px-3 rounded-xl bg-light-surface-container-lowest border-2 border-light-outline-variant text-light-on-surface text-xs font-bold flex items-center justify-center gap-1.5 hover:border-accent active:scale-95 transition-transform disabled:opacity-45 cursor-pointer"
            >
              <Icon name="shield" size={17} />
              <span>{isAr ? 'ترميم (R • 45)' : 'Repair (R • 45)'}</span>
            </button>
          </div>

          <div className="col-span-4 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center gap-2.5 text-xs text-light-on-surface-variant">
            <Icon name="info" size={18} className="text-light-primary shrink-0" />
            <span>
              {isAr
                ? 'التقط الجواهر الساقطة من المهاجمين لتقوية الحارس!'
                : 'Pick up glowing relics dropped by attackers to power up!'}
            </span>
          </div>
        </section>

        {/* Mobile & Tablet Touch Controls with VirtualJoystick */}
        {!(isPhoneLandscape && (phase === 'idle' || phase === 'gameover')) && (
          <section
            className={`lg:hidden ${isPhoneLandscape ? 'action-game-dock-float items-end' : 'px-1 pt-2 shrink-0 items-center'} flex justify-between gap-3`}
            dir="ltr"
          >
            <VirtualJoystick
              onChange={handleJoystick}
              accent="amber"
              size={isPhoneLandscape ? 92 : isCompactLandscape ? 104 : 114}
              ariaLabel={isAr ? 'عصا التحكم بحركة الحارس' : 'Guardian movement joystick'}
            />

            <div className={`${isPhoneLandscape ? 'max-w-[230px] gap-1.5' : 'flex-1 gap-2'} grid grid-cols-2`} dir={isAr ? 'rtl' : 'ltr'}>
              <button
                onPointerDown={() => {
                  touchFireHeldRef.current = true;
                  autoAimNearestIfTouch();
                  fireBolt();
                }}
                onPointerUp={() => {
                  touchFireHeldRef.current = false;
                }}
                onPointerCancel={() => {
                  touchFireHeldRef.current = false;
                }}
                className={`${isPhoneLandscape ? 'h-10 px-2.5 text-[11px] opacity-92' : 'h-12 text-xs'} rounded-xl bg-light-primary text-white font-bold flex items-center justify-center gap-1 active:scale-95 touch-none select-none cursor-pointer`}
              >
                <Icon name="flare" size={isPhoneLandscape ? 14 : 16} />
                <span>{isAr ? 'إطلاق' : 'Fire'}</span>
              </button>
              <button
                onClick={castSolarPulse}
                disabled={hud.mana < 25 || phase !== 'playing'}
                className={`${isPhoneLandscape ? 'h-10 px-2.5 text-[11px] opacity-92' : 'h-12 text-xs'} rounded-xl bg-light-secondary-container text-light-on-secondary-container border border-accent font-bold flex items-center justify-center gap-1 disabled:opacity-45 active:scale-95 cursor-pointer`}
              >
                <Icon name="auto_awesome" size={isPhoneLandscape ? 14 : 15} />
                <span>{isAr ? 'موجة' : 'Pulse'}</span>
              </button>
              <button
                onClick={castTimeFreeze}
                disabled={hud.mana < 35 || phase !== 'playing'}
                className={`${isPhoneLandscape ? 'h-10 px-2.5 text-[11px] opacity-92' : 'h-12 text-xs'} rounded-xl bg-light-tertiary text-white font-bold flex items-center justify-center gap-1 disabled:opacity-45 active:scale-95 cursor-pointer`}
              >
                <Icon name="schedule" size={isPhoneLandscape ? 14 : 15} />
                <span>{isAr ? 'تجميد' : 'Freeze'}</span>
              </button>
              <button
                onClick={castDomeHeal}
                disabled={hud.mana < 45 || hud.lives >= hud.maxLives || phase !== 'playing'}
                className={`${isPhoneLandscape ? 'h-10 px-2.5 text-[11px] opacity-92' : 'h-12 text-xs'} rounded-xl bg-white border-2 border-light-outline-variant text-light-on-surface font-bold flex items-center justify-center gap-1 disabled:opacity-45 active:scale-95 cursor-pointer`}
              >
                <Icon name="shield" size={isPhoneLandscape ? 14 : 15} />
                <span>{isAr ? 'ترميم' : 'Repair'}</span>
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
