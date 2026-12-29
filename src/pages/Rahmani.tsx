import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useCompactLandscape, useGameFullscreen, usePhoneLandscape } from '../utils/deviceGameHelpers';
import { FullscreenButton } from '../components/FullscreenButton';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import { useIslamicFactPopup } from '../components/IslamicFactPopup';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { JoystickOutput } from '../utils/mobileControls';
import {
  isObstacleActive,
  isSupplyAvailable,
  RAHMANI_BALANCE,
  computePatrolSpeedMultiplier,
  checkVoyageDepletion,
  getObstacleKindForChapter,
  getChapterSeaPalette,
  applyChapterFormation,
  RahmaniObstacleKind,
  LoseReason,
} from '../utils/rahmaniRules';
import {
  RAHMANI_CHAPTERS,
  RAHMANI_UPGRADES,
  RAHMANI_ALMANAC,
  Point,
} from '../data/rahmaniData';

type Tab = 'voyage' | 'charts' | 'almanac' | 'achievements';

const W = 1280;
const H = 760;
const MOBILE_VIEW_X = 280;
const MOBILE_VIEW_W = 600;

// Open World Indian Ocean dimensions
const OW_W = 2400;
const OW_H = 1400;

const OW_PORTS = [
  { id: 'jeddah', x: 340, y: 310, ar: 'ميناء جدة', en: 'Jeddah Port' },
  { id: 'aden', x: 640, y: 1090, ar: 'ثغر عدن', en: 'Aden Haven' },
  { id: 'muscat', x: 1180, y: 310, ar: 'مرسى مسقط', en: 'Muscat Bay' },
  { id: 'zanzibar', x: 1480, y: 1120, ar: 'ساحل زنجبار', en: 'Zanzibar Coast' },
  { id: 'calicut', x: 1960, y: 420, ar: 'ميناء كاليكوت', en: 'Calicut Harbor' },
  { id: 'malacca', x: 2140, y: 1040, ar: 'مضيق ملقا', en: 'Malacca Strait' },
];

const OW_CHESTS: Point[] = [
  { x: 520, y: 580 }, { x: 840, y: 740 }, { x: 1020, y: 480 }, { x: 1260, y: 880 },
  { x: 1620, y: 640 }, { x: 1780, y: 920 }, { x: 1920, y: 700 }, { x: 860, y: 280 },
];

const OW_STORMS = [
  { x: 760, y: 600, r: 58, vx: 1.0, vy: 0.5 },
  { x: 1420, y: 520, r: 64, vx: -0.9, vy: 0.7 },
  { x: 1750, y: 840, r: 56, vx: 1.1, vy: -0.6 },
];

const OW_KEY = 'noor_rahmani_openworld_v1';

interface RahmaniOWState {
  unlocked: boolean;
  visited: string[];
}

function loadOW(): RahmaniOWState {
  try {
    const raw = localStorage.getItem(OW_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as RahmaniOWState;
      if (parsed && typeof parsed.unlocked === 'boolean') return parsed;
    }
  } catch { /* ignore */ }
  return { unlocked: false, visited: [] };
}

// High-craft animated Arabian Dhow ship (unmanned vessel, rotates with heading!)
function drawDhow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  frame: number,
  hasGoldSails: boolean,
  isPirate = false
) {
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(frame * 0.08 + x * 0.02) * 2.2;
  ctx.translate(0, bob);
  // Subtle tilt according to movement direction
  const facing = Math.cos(angle) >= 0 ? 1 : -1;
  ctx.scale(facing, 1);

  // Soft water drop shadow
  ctx.fillStyle = 'rgba(2, 18, 28, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 30, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ornate carved wooden hull
  const hullGrad = ctx.createLinearGradient(0, -4, 0, 16);
  if (isPirate) {
    hullGrad.addColorStop(0, '#4a1d1f');
    hullGrad.addColorStop(1, '#240b0d');
  } else {
    hullGrad.addColorStop(0, '#9c5c2e');
    hullGrad.addColorStop(0.55, '#6b3a19');
    hullGrad.addColorStop(1, '#3d1f0b');
  }
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = isPirate ? '#f87171' : '#fcca66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-29, -1);
  ctx.quadraticCurveTo(-22, 17, 10, 15);
  ctx.quadraticCurveTo(28, 12, 34, -5); // tall curved prow
  ctx.quadraticCurveTo(20, 2, 10, 0);
  ctx.lineTo(-22, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hull gold stripe
  ctx.strokeStyle = isPirate ? 'rgba(248,113,113,0.55)' : 'rgba(252,202,102,0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-24, 5);
  ctx.quadraticCurveTo(0, 10, 24, 4);
  ctx.stroke();

  // Mast & angled lateen yard spar
  ctx.strokeStyle = isPirate ? '#5c2b2e' : '#4a2511';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(-2, -44);
  ctx.moveTo(-22, -24);
  ctx.lineTo(22, -48);
  ctx.stroke();

  // Main billowing lateen sail
  const billow = Math.sin(frame * 0.1 + y * 0.03) * 3.5;
  const sailGrad = ctx.createLinearGradient(-16, -42, 22, -2);
  if (isPirate) {
    sailGrad.addColorStop(0, '#991b1b');
    sailGrad.addColorStop(0.5, '#7f1d1d');
    sailGrad.addColorStop(1, '#450a0a');
  } else if (hasGoldSails) {
    sailGrad.addColorStop(0, '#fef9c3');
    sailGrad.addColorStop(0.55, '#fcca66');
    sailGrad.addColorStop(1, '#d97706');
  } else {
    sailGrad.addColorStop(0, '#fffdf7');
    sailGrad.addColorStop(0.6, '#f3e7ce');
    sailGrad.addColorStop(1, '#d7c29c');
  }
  ctx.fillStyle = sailGrad;
  ctx.strokeStyle = isPirate ? '#fecaca' : '#92400e';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(20, -46);
  ctx.quadraticCurveTo(18 + billow, -20, 16, -3);
  ctx.quadraticCurveTo(-4 + billow * 0.5, -5, -18, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stripes on pirate sail for instant readability
  if (isPirate) {
    ctx.strokeStyle = 'rgba(254, 202, 202, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -18); ctx.lineTo(14, -22);
    ctx.moveTo(4, -32); ctx.lineTo(16, -34);
    ctx.stroke();
  }

  // Secondary jib sail (player dhow)
  if (!isPirate) {
    ctx.fillStyle = hasGoldSails ? '#fef08a' : '#fffbeb';
    ctx.beginPath();
    ctx.moveTo(-12, -32);
    ctx.quadraticCurveTo(-24 - billow * 0.4, -14, -22, -3);
    ctx.lineTo(-8, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Pennant flag fluttering on masthead
  ctx.fillStyle = isPirate ? '#ef4444' : '#0f766e';
  ctx.beginPath();
  ctx.moveTo(-2, -44);
  ctx.lineTo(-14, -40 + Math.sin(frame * 0.25) * 2.5);
  ctx.lineTo(-2, -36);
  ctx.closePath();
  ctx.fill();

  // Glowing stern & bow brass lanterns
  ctx.fillStyle = isPirate ? '#fb7185' : '#fef08a';
  ctx.beginPath();
  ctx.arc(27, -2, 3.2, 0, Math.PI * 2);
  ctx.arc(-25, -2, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawLighthousePort(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  frame: number,
  isGoal: boolean,
  visited = false
) {
  ctx.save();
  ctx.translate(x, y);

  // Sweeping light halo
  const pulse = 1 + Math.sin(frame * 0.08) * 0.14;
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, (isGoal ? 58 : 42) * pulse);
  g.addColorStop(0, visited || isGoal ? 'rgba(253,224,71,0.55)' : 'rgba(52,211,153,0.42)');
  g.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, (isGoal ? 58 : 42) * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Stone harbor quay ring
  ctx.fillStyle = '#d6c39c';
  ctx.strokeStyle = '#785a2c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 6, isGoal ? 22 : 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Miniature sandstone lighthouse tower
  ctx.fillStyle = isGoal || visited ? '#f59e0b' : '#0f766e';
  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.lineTo(-5, -18);
  ctx.lineTo(5, -18);
  ctx.lineTo(8, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dome cap
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(0, -18, 6, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -21, 3, 0, Math.PI * 2);
  ctx.fill();

  // Readable label plate
  ctx.font = 'bold 13px Cairo, sans-serif';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(7, 25, 36, 0.85)';
  ctx.strokeStyle = isGoal || visited ? '#fcca66' : '#5eead4';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-tw / 2 - 8, -48, tw + 16, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isGoal || visited ? '#fef08a' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, -34);

  ctx.restore();
}

function drawTreasureChest(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
  ctx.save();
  ctx.translate(x, y + Math.sin(frame * 0.08 + x) * 2.5);
  const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
  halo.addColorStop(0, 'rgba(253,224,71,0.55)');
  halo.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#fcca66';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-12, -9, 24, 18, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fcca66';
  ctx.fillRect(-12, -2, 24, 4);
  ctx.fillStyle = '#fef08a';
  ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCoralReef(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, frame: number) {
  ctx.save();
  ctx.translate(x, y);
  // Outer surf foam ring
  ctx.strokeStyle = `rgba(224, 247, 250, ${0.32 + 0.16 * Math.sin(frame * 0.07 + x)})`;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, Math.PI * 2); ctx.stroke();

  // Submerged turquoise reef shelf
  ctx.fillStyle = 'rgba(20, 184, 166, 0.25)';
  ctx.beginPath(); ctx.arc(0, 0, r + 2, 0, Math.PI * 2); ctx.fill();

  // Layered branching coral lobes
  ctx.fillStyle = '#b44c47';
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.3;
    const cx = Math.cos(a) * r * 0.42;
    const cy = Math.sin(a) * r * 0.42;
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawObstacleByKind(
  ctx: CanvasRenderingContext2D,
  kind: RahmaniObstacleKind,
  x: number,
  y: number,
  r: number,
  frame: number
) {
  if (kind === 'coral') {
    drawCoralReef(ctx, x, y, r, frame);
    return;
  }
  ctx.save();
  ctx.translate(x, y);

  if (kind === 'seastack') {
    // Jagged basalt sea stack spires with white foam ring
    ctx.strokeStyle = `rgba(226, 232, 240, ${0.35 + 0.14 * Math.sin(frame * 0.08 + x)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, 6, r + 5, r * 0.72, 0, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, r * 0.42);
    ctx.lineTo(-r * 0.55, -r * 0.65);
    ctx.lineTo(-r * 0.05, -r * 0.35);
    ctx.lineTo(r * 0.25, -r * 0.9);
    ctx.lineTo(r * 0.82, r * 0.32);
    ctx.lineTo(r * 0.3, r * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sunlit ridge highlight
    ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
    ctx.beginPath();
    ctx.moveTo(r * 0.25, -r * 0.9);
    ctx.lineTo(r * 0.52, r * 0.22);
    ctx.lineTo(r * 0.05, -r * 0.22);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'wreck') {
    // Floating shipwreck timber barrier & broken mast
    ctx.rotate(Math.sin(frame * 0.03 + x) * 0.08);
    ctx.fillStyle = 'rgba(2, 18, 28, 0.35)';
    ctx.beginPath(); ctx.ellipse(0, 8, r * 0.95, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#5c3a21';
    ctx.strokeStyle = '#d6b08c';
    ctx.lineWidth = 1.5;
    [-0.25, 0.12].forEach((oy, idx) => {
      ctx.save();
      ctx.rotate(idx === 0 ? -0.32 : 0.26);
      ctx.beginPath();
      ctx.roundRect(-r * 0.85, oy * r - 7, r * 1.7, 13, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    // Broken mast & tattered rag
    ctx.strokeStyle = '#3b200e';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(8, -r * 0.72); ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath(); ctx.moveTo(8, -r * 0.72); ctx.lineTo(r * 0.58, -r * 0.4); ctx.lineTo(4, -r * 0.3); ctx.closePath(); ctx.fill();
  } else if (kind === 'whirlpool') {
    // Swirling ocean vortex current
    const vg = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 1.05);
    vg.addColorStop(0, 'rgba(3, 12, 24, 0.92)');
    vg.addColorStop(0.55, 'rgba(14, 116, 144, 0.55)');
    vg.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = vg;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2); ctx.fill();

    ctx.rotate(-frame * 0.085);
    for (let arm = 0; arm < 4; arm++) {
      ctx.save();
      ctx.rotate((arm * Math.PI) / 2);
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(153, 246, 228, 0.82)' : 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(r * 0.14, 0, r * 0.58, 0, Math.PI * 0.85);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Chained hazard buoys & wooden barrels
    ctx.strokeStyle = 'rgba(252, 202, 102, 0.65)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + frame * 0.015;
      const bx = Math.cos(a) * r * 0.55;
      const by = Math.sin(a) * r * 0.55;
      ctx.fillStyle = i === 0 ? '#dc2626' : '#d97706';
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(bx, by, Math.max(7, r * 0.28), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  ctx.restore();
}

function drawStorm(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, frame: number) {
  ctx.save();
  ctx.translate(x, y);
  const sg = ctx.createRadialGradient(0, 0, 6, 0, 0, r * 1.15);
  sg.addColorStop(0, 'rgba(15, 23, 42, 0.85)');
  sg.addColorStop(0.65, 'rgba(30, 58, 95, 0.55)');
  sg.addColorStop(1, 'rgba(30, 58, 95, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2); ctx.fill();

  ctx.rotate(frame * 0.05);
  for (let arm = 0; arm < 3; arm++) {
    ctx.save();
    ctx.rotate((arm * Math.PI * 2) / 3);
    ctx.strokeStyle = arm === 0 ? 'rgba(224,242,254,0.72)' : 'rgba(125,211,252,0.48)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(r * 0.14, 0, r * 0.55, 0, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  // Occasional subtle lightning flash in core
  if (Math.sin(frame * 0.23 + x) > 0.88) {
    ctx.fillStyle = 'rgba(224,242,254,0.85)';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export const Rahmani: React.FC = () => {
  const {
    lang, toggleLang, soundEnabled, toggleSound, navigate, addXp,
    rahmaniProgress, updateRahmaniProgress,
  } = useApp();
  const isCompactLandscape = useCompactLandscape();
  const isPhoneLandscape = usePhoneLandscape();
  const { fsRef, isFullscreen, toggleFullscreen } = useGameFullscreen<HTMLDivElement>();
  const isAr = lang === 'ar';
  const { triggerFact, factModal } = useIslamicFactPopup(lang);

  const ownedUpgrades = rahmaniProgress.upgrades;
  const hasHullUpgrade = ownedUpgrades.includes('hull');
  const hasCrewUpgrade = ownedUpgrades.includes('crew');
  const hasSailsUpgrade = ownedUpgrades.includes('sails');
  const hasAstrolabeUpgrade = ownedUpgrades.includes('astrolabe');
  const computedMaxHull = hasHullUpgrade ? 140 : 100;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tab, setTab] = useState<Tab>('voyage');
  const [openWorld, setOpenWorld] = useState(false);
  const [owState, setOwState] = useState<RahmaniOWState>(loadOW);
  const [worldBanner, setWorldBanner] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobilePortrait, setIsMobilePortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [chapterIdx, setChapterIdx] = useState(0);
  const [hull, setHull] = useState(computedMaxHull);
  const [stamina, setStamina] = useState(100);
  const [water, setWater] = useState(100);
  const [gold, setGold] = useState(rahmaniProgress.gold);
  const [score, setScore] = useState(0);
  const [sailing, setSailing] = useState(false);
  const [plotting, setPlotting] = useState(false);
  const [waypoints, setWaypoints] = useState<Point[]>([]);
  const [showHint, setShowHint] = useState(hasAstrolabeUpgrade);
  const [activeSupply, setActiveSupply] = useState<{ nameAr: string; nameEn: string } | null>(null);
  const [modal, setModal] = useState<'story' | 'supply' | 'storm' | 'pirate' | 'win' | 'lose' | null>('story');
  const [loseReason, setLoseReason] = useState<LoseReason>('hull');
  const [logMsg, setLogMsg] = useState(
    isAr ? 'اختر الاتجاه أو ارسم المسار ثم أبحر.' : 'Steer the helm or plot waypoints, then set sail.'
  );

  const chapter = RAHMANI_CHAPTERS[chapterIdx];
  const progressRef = useRef(rahmaniProgress);
  progressRef.current = rahmaniProgress;
  const triggerFactRef = useRef(triggerFact);
  triggerFactRef.current = triggerFact;
  const owStateRef = useRef(owState);
  owStateRef.current = owState;

  const simRef = useRef({
    ship: { ...RAHMANI_CHAPTERS[0].start },
    heading: 0,
    camX: 0,
    camY: 0,
    undoPos: [] as Point[],
    storms: applyChapterFormation(RAHMANI_CHAPTERS[0].storms.map((s) => ({ ...s, cleared: false })), 0),
    owStorms: OW_STORMS.map((s) => ({ ...s, cleared: false })),
    pirates: applyChapterFormation(RAHMANI_CHAPTERS[0].pirates.map((p) => ({ ...p, cleared: false })), 0),
    reefs: applyChapterFormation(RAHMANI_CHAPTERS[0].reefs.map((rf, i) => ({ ...rf, cleared: false, kind: getObstacleKindForChapter(0, i) })), 0),
    supplies: applyChapterFormation(RAHMANI_CHAPTERS[0].supplies.map((sp) => ({ ...sp, used: false })), 0),
    treasures: applyChapterFormation(RAHMANI_CHAPTERS[0].treasures.map((t) => ({ ...t, taken: false })), 0),
    owChests: OW_CHESTS.map((t) => ({ ...t, taken: false })),
    wake: [] as { x: number; y: number; r: number; life: number }[],
    popups: [] as { x: number; y: number; text: string; life: number }[],
    frame: 0,
    sailing: false,
    openWorld: false,
    modalOpen: true,
    finished: false,
    waypoints: [] as Point[],
    cooldown: 0,
    gold: rahmaniProgress.gold,
    hull: computedMaxHull,
    water: 100,
    stamina: 100,
    score: 0,
    showHint: hasAstrolabeUpgrade,
    hasSails: hasSailsUpgrade,
    chapterIdx: 0,
    mobilePortrait: typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  });

  useEffect(() => {
    const onResize = () => {
      const mp = window.innerWidth < 768;
      setIsMobilePortrait(mp);
      simRef.current.mobilePortrait = mp;
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    simRef.current.sailing = sailing;
    simRef.current.openWorld = openWorld;
    simRef.current.modalOpen = modal !== null;
    simRef.current.waypoints = waypoints;
    simRef.current.gold = gold;
    simRef.current.hull = hull;
    simRef.current.water = water;
    simRef.current.stamina = stamina;
    simRef.current.score = score;
    simRef.current.showHint = showHint;
    simRef.current.hasSails = hasSailsUpgrade;
    simRef.current.chapterIdx = chapterIdx;
  }, [sailing, openWorld, modal, waypoints, gold, hull, water, stamina, score, showHint, hasSailsUpgrade, chapterIdx]);

  const applyVitals = useCallback(
    (next: { hull?: number; water?: number; stamina?: number }) => {
      const s = simRef.current;
      const maxH = progressRef.current.upgrades.includes('hull') ? 140 : 100;
      if (typeof next.hull === 'number') {
        const clamped = Math.max(0, Math.min(maxH, next.hull));
        s.hull = clamped;
        setHull(clamped);
      }
      if (typeof next.water === 'number') {
        const clamped = Math.max(0, Math.min(100, next.water));
        s.water = clamped;
        setWater(clamped);
      }
      if (typeof next.stamina === 'number') {
        const clamped = Math.max(0, Math.min(100, next.stamina));
        s.stamina = clamped;
        setStamina(clamped);
      }
      const failed = checkVoyageDepletion({ hull: s.hull, water: s.water, stamina: s.stamina });
      if (failed && !s.finished) {
        s.finished = true;
        s.sailing = false;
        setSailing(false);
        setLoseReason(failed);
        setModal('lose');
      }
      return failed;
    },
    []
  );

  const syncGold = useCallback(
    (deltaOrFn: number | ((g: number) => number)) => {
      const prev = simRef.current.gold;
      const next = Math.max(0, typeof deltaOrFn === 'function' ? deltaOrFn(prev) : deltaOrFn);
      simRef.current.gold = next;
      setGold(next);
      const cur = progressRef.current;
      if (cur.gold !== next) {
        const updated = { ...cur, gold: next };
        progressRef.current = updated;
        updateRahmaniProgress(updated);
      }
    },
    [updateRahmaniProgress]
  );

  const startOpenWorld = useCallback((justUnlocked = false) => {
    setOpenWorld(true);
    setTab('voyage');
    setModal(null);
    setWaypoints([]);
    setSailing(false);
    setPlotting(false);
    simRef.current.ship = { x: 420, y: 380 };
    simRef.current.heading = 0;
    simRef.current.camX = 0;
    simRef.current.camY = 0;
    const startHull = progressRef.current.upgrades.includes('hull') ? 140 : 100;
    simRef.current.hull = startHull;
    simRef.current.water = 100;
    simRef.current.stamina = 100;
    setHull(startHull);
    setWater(100);
    setStamina(100);
    setLoseReason('hull');
    simRef.current.finished = false;
    simRef.current.cooldown = 0;
    simRef.current.owStorms = OW_STORMS.map((s) => ({ ...s, cleared: false }));
    simRef.current.owChests = OW_CHESTS.map((t) => ({ ...t, taken: false }));
    simRef.current.wake = [];
    setLogMsg(isAr ? 'أبحر بحرية في المحيط المفتوح وزر الموانئ الستة!' : 'Sail freely across the open ocean and visit all 6 historic ports!');
    setWorldBanner(
      justUnlocked
        ? (isAr ? 'مبروك! انفتح بحر الهند المفتوح للاستكشاف الحر!' : 'Unlocked! Open Indian Ocean Sea!')
        : (isAr ? 'وضع الإبحار المفتوح · 6 موانئ تاريخية' : 'Open World Sailing · 6 Historic Ports')
    );
    window.setTimeout(() => setWorldBanner(null), 3400);
  }, [isAr]);

  const loadChapter = useCallback(
    (idx: number, openStory = true) => {
      const ch = RAHMANI_CHAPTERS[idx];
      setOpenWorld(false);
      setChapterIdx(idx);
      setWaypoints([]);
      setSailing(false);
      setPlotting(false);
      setShowHint(progressRef.current.upgrades.includes('astrolabe'));
      const startHull = progressRef.current.upgrades.includes('hull') ? 140 : 100;
      simRef.current.hull = startHull;
      simRef.current.water = 100;
      simRef.current.stamina = 100;
      setHull(startHull);
      setWater(100);
      setStamina(100);
      setLoseReason('hull');
      setActiveSupply(null);
      simRef.current.ship = { ...ch.start };
      simRef.current.heading = 0;
      simRef.current.camX = 0;
      simRef.current.camY = 0;
      simRef.current.undoPos = [];
      simRef.current.storms = applyChapterFormation(ch.storms.map((s) => ({ ...s, cleared: false })), idx);
      simRef.current.pirates = applyChapterFormation(ch.pirates.map((p) => ({ ...p, cleared: false })), idx);
      simRef.current.reefs = applyChapterFormation(
        ch.reefs.map((rf, i) => ({ ...rf, cleared: false, kind: getObstacleKindForChapter(idx, i) })),
        idx
      );
      simRef.current.supplies = applyChapterFormation(ch.supplies.map((sp) => ({ ...sp, used: false })), idx);
      simRef.current.treasures = applyChapterFormation(ch.treasures.map((t) => ({ ...t, taken: false })), idx);
      simRef.current.cooldown = 0;
      simRef.current.finished = false;
      setModal(openStory ? 'story' : null);
      setLogMsg(isAr ? `بدأت مرحلة ${ch.nameAr}.` : `Loaded ${ch.nameEn}.`);
    },
    [isAr]
  );

  const steer = useCallback((dx: number, dy: number, silent = false) => {
    const s = simRef.current;
    if (s.modalOpen || s.finished) return;
    if (!silent) {
      s.undoPos.push({ ...s.ship });
      if (s.undoPos.length > 20) s.undoPos.shift();
    }
    if (s.openWorld) {
      s.ship.x = Math.max(60, Math.min(OW_W - 60, s.ship.x + dx * 1.4));
      s.ship.y = Math.max(60, Math.min(OW_H - 60, s.ship.y + dy * 1.4));
      applyVitals({
        water: s.water - RAHMANI_BALANCE.owMoveWaterCost * (silent ? 0.55 : 1),
        stamina: s.stamina - RAHMANI_BALANCE.owMoveStaminaCost * (silent ? 0.55 : 1),
      });
    } else {
      s.ship.x = Math.max(365, Math.min(840, s.ship.x + dx));
      s.ship.y = Math.max(60, Math.min(H - 60, s.ship.y + dy));
      applyVitals({
        water: s.water - RAHMANI_BALANCE.moveWaterCost * (silent ? 0.55 : 1),
        stamina: s.stamina - RAHMANI_BALANCE.moveStaminaCost * (silent ? 0.55 : 1),
      });
    }
    s.heading = Math.atan2(dy, dx);
    if (!silent) playSound('click');
  }, [applyVitals]);

  const joyVecRef = useRef<{ nx: number; ny: number }>({ nx: 0, ny: 0 });
  const handleJoystick = useCallback((st: JoystickOutput) => {
    joyVecRef.current = { nx: st.nx, ny: st.ny };
  }, []);

  useEffect(() => {
    if (tab !== 'voyage') return;
    const id = window.setInterval(() => {
      const { nx, ny } = joyVecRef.current;
      if (Math.abs(nx) < 0.15 && Math.abs(ny) < 0.15) return;
      steer(nx * 20, ny * 20, true);
    }, 110);
    return () => window.clearInterval(id);
  }, [tab, steer]);

  useEffect(() => {
    if (tab !== 'voyage') return;
    const onKey = (e: KeyboardEvent) => {
      if (modal !== null) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); steer(0, -28); }
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); steer(0, 28); }
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); steer(-28, 0); }
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); steer(28, 0); }
      else if (e.key === ' ') { e.preventDefault(); setSailing((v) => !v); playSound('click'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, modal, steer]);

  const handleUndo = () => {
    const prev = simRef.current.undoPos.pop();
    if (prev) { simRef.current.ship = prev; playSound('click'); }
  };

  const handleAnchorRest = () => {
    setSailing(false);
    const s = simRef.current;
    if (s.water <= RAHMANI_BALANCE.anchorWaterCost) {
      playSound('hit');
      setLogMsg(isAr ? 'الماء قليل جداً للاستراحة! ابحث عن ميناء تموين.' : 'Too little water to rest! Reach a supply port.');
      return;
    }
    applyVitals({
      stamina: s.stamina + RAHMANI_BALANCE.anchorStaminaGain,
      water: s.water - RAHMANI_BALANCE.anchorWaterCost,
    });
    playSound('chime');
    setLogMsg(
      isAr
        ? `تم إلقاء المرساة واستراحة البحّارة (+${RAHMANI_BALANCE.anchorStaminaGain} طاقة، -${RAHMANI_BALANCE.anchorWaterCost} ماء).`
        : `Anchored to rest crew (+${RAHMANI_BALANCE.anchorStaminaGain} Stamina, -${RAHMANI_BALANCE.anchorWaterCost} Water).`
    );
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!plotting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mp = simRef.current.mobilePortrait;
    const viewW = mp ? MOBILE_VIEW_W : W;
    const offsetX = simRef.current.openWorld ? simRef.current.camX : (mp ? MOBILE_VIEW_X : 0);
    const x = ((e.clientX - rect.left) / rect.width) * viewW + offsetX;
    const y = ((e.clientY - rect.top) / rect.height) * H + (simRef.current.openWorld ? simRef.current.camY : 0);
    if (simRef.current.openWorld) {
      setWaypoints((prev) => [...prev, { x: Math.max(80, Math.min(OW_W - 80, x)), y: Math.max(80, Math.min(OW_H - 80, y)) }]);
    } else {
      setWaypoints((prev) => [...prev, { x: Math.max(370, Math.min(820, x)), y: Math.max(70, Math.min(H - 70, y)) }]);
    }
    playSound('click');
  };

  const purchaseUpgrade = (upgradeId: string, cost: number) => {
    if (ownedUpgrades.includes(upgradeId) || gold < cost) return;
    const nextGold = gold - cost;
    const nextUpgrades = [...ownedUpgrades, upgradeId];
    let nextScore = score;
    if (upgradeId === 'hull') {
      simRef.current.hull = 140;
      setHull(140);
    } else if (upgradeId === 'crew') {
      simRef.current.stamina = 100;
      simRef.current.water = 100;
      setStamina(100);
      setWater(100);
      nextScore += 250;
      setScore(nextScore);
    } else if (upgradeId === 'astrolabe') {
      setShowHint(true);
      nextScore += 300;
      setScore(nextScore);
    } else if (upgradeId === 'compass') {
      const nextH = Math.min(140, simRef.current.hull + 20);
      simRef.current.hull = nextH;
      setHull(nextH);
      nextScore += 350;
      setScore(nextScore);
    } else if (upgradeId === 'lanterns') {
      simRef.current.stamina = 100;
      simRef.current.water = 100;
      setStamina(100);
      setWater(100);
      nextScore += 450;
      setScore(nextScore);
    }
    simRef.current.gold = nextGold;
    setGold(nextGold);
    updateRahmaniProgress({ ...progressRef.current, gold: nextGold, bestScore: Math.max(progressRef.current.bestScore, nextScore), upgrades: nextUpgrades });
    playSound('success');
  };

  useEffect(() => {
    if (tab !== 'voyage') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const loop = () => {
      const s = simRef.current;
      const ch = RAHMANI_CHAPTERS[s.chapterIdx];
      s.frame++;

      if (!s.modalOpen && !s.finished) {
        if (s.openWorld) {
          s.owStorms.forEach((st) => {
            if (!isObstacleActive(st)) return;
            st.x += st.vx; st.y += st.vy;
            if (st.x < 240 || st.x > OW_W - 240) st.vx *= -1;
            if (st.y < 200 || st.y > OW_H - 200) st.vy *= -1;
          });
          if (s.sailing && s.waypoints.length > 0) {
            const target = s.waypoints[0];
            const dx = target.x - s.ship.x;
            const dy = target.y - s.ship.y;
            const dist = Math.hypot(dx, dy);
            const sailSpeed = s.hasSails ? 4.4 : 3.2;
            if (dist < 18) setWaypoints((wp) => wp.slice(1));
            else {
              s.ship.x += (dx / dist) * sailSpeed;
              s.ship.y += (dy / dist) * sailSpeed;
              s.heading = Math.atan2(dy, dx);
              if (s.frame % RAHMANI_BALANCE.owSailDrainIntervalFrames === 0) {
                applyVitals({
                  water: s.water - RAHMANI_BALANCE.owSailWaterDrain,
                  stamina: s.stamina - RAHMANI_BALANCE.owSailStaminaDrain,
                });
              }
            }
          }
          // Smooth camera
          const owViewW = s.mobilePortrait ? MOBILE_VIEW_W : W;
          const tx = Math.max(0, Math.min(OW_W - owViewW, s.ship.x - owViewW / 2));
          const ty = Math.max(0, Math.min(OW_H - H, s.ship.y - H / 2));
          s.camX += (tx - s.camX) * 0.1;
          s.camY += (ty - s.camY) * 0.1;

          // Collect open-world chests
          s.owChests.forEach((t) => {
            if (!t.taken && Math.hypot(s.ship.x - t.x, s.ship.y - t.y) < 42) {
              t.taken = true;
              syncGold((g) => g + 75);
              setScore((sc) => sc + 200);
              s.popups.push({ x: t.x, y: t.y - 18, text: '+75g', life: 54 });
              playSound('coin');
            }
          });

          // Open-world storms clear once encountered & resolved
          if (s.cooldown === 0) {
            const hitOWStorm = s.owStorms.find(
              (st) => isObstacleActive(st) && Math.hypot(s.ship.x - st.x, s.ship.y - st.y) < st.r + 12
            );
            if (hitOWStorm) {
              hitOWStorm.cleared = true;
              s.cooldown = 35;
              setSailing(false);
              playSound('hit');
              setModal('storm');
            }
          }

          // Visit historic ports (refills water & stamina in Open World)
          OW_PORTS.forEach((pt) => {
            if (Math.hypot(s.ship.x - pt.x, s.ship.y - pt.y) < 56) {
              if (s.water < 100 || s.stamina < 100) {
                applyVitals({ water: 100, stamina: 100 });
              }
            }
            if (!owStateRef.current.visited.includes(pt.id) && Math.hypot(s.ship.x - pt.x, s.ship.y - pt.y) < 56) {
              const nextVisited = [...owStateRef.current.visited, pt.id];
              const nextOW: RahmaniOWState = { unlocked: true, visited: nextVisited };
              setOwState(nextOW);
              try { localStorage.setItem(OW_KEY, JSON.stringify(nextOW)); } catch { /* ignore */ }
              syncGold((g) => g + 120);
              setScore((sc) => sc + 350);
              addXp(180);
              playSound('success');
              triggerFactRef.current();
              s.popups.push({ x: pt.x, y: pt.y - 42, text: isAr ? `وصلت ${pt.ar}!` : `Reached ${pt.en}!`, life: 85 });
              if (nextVisited.length === OW_PORTS.length) {
                addXp(1000);
                setWorldBanner(isAr ? 'زرت جميع موانئ المحيط الستة! +1000 XP' : 'Visited All 6 Ocean Ports! +1000 XP');
                window.setTimeout(() => setWorldBanner(null), 4000);
              }
            }
          });
        } else {
          const patrolSpeed = computePatrolSpeedMultiplier(s.chapterIdx);
          s.storms.forEach((st) => {
            if (!isObstacleActive(st)) return;
            st.x += st.vx * patrolSpeed;
            if (st.x < 395 || st.x > 790) st.vx *= -1;
          });
          s.pirates.forEach((p) => {
            if (!isObstacleActive(p)) return;
            p.y += p.vy * patrolSpeed;
            if (p.y < 140 || p.y > H - 140) p.vy *= -1;
          });
          if (s.sailing) {
            const target = s.waypoints.length > 0 ? s.waypoints[0] : ch.goal;
            const dx = target.x - s.ship.x;
            const dy = target.y - s.ship.y;
            const dist = Math.hypot(dx, dy);
            const sailSpeed = s.hasSails ? 3.3 : 2.5;
            if (dist < 18) {
              if (s.waypoints.length > 0) setWaypoints((wp) => wp.slice(1));
            } else {
              s.ship.x += (dx / dist) * sailSpeed;
              s.ship.y += (dy / dist) * sailSpeed;
              s.heading = Math.atan2(dy, dx);
              if (s.frame % RAHMANI_BALANCE.sailDrainIntervalFrames === 0) {
                applyVitals({
                  water: s.water - RAHMANI_BALANCE.sailWaterDrain,
                  stamina: s.stamina - RAHMANI_BALANCE.sailStaminaDrain,
                });
              }
            }
          }
          s.treasures.forEach((t) => {
            if (!t.taken && Math.hypot(s.ship.x - t.x, s.ship.y - t.y) < 36) {
              t.taken = true; syncGold((g) => g + 60); setScore((sc) => sc + 180);
              s.popups.push({ x: t.x, y: t.y - 16, text: '+60g', life: 48 }); playSound('coin');
              setLogMsg(isAr ? 'عثرت على صندوق كنز! (+60 ذهب)' : 'Treasure chest salvaged! (+60 Gold)');
            }
          });
          if (s.cooldown === 0) {
            const sup = s.supplies.find((sp) => isSupplyAvailable(sp) && Math.hypot(s.ship.x - sp.x, s.ship.y - sp.y) < 36);
            if (sup) {
              sup.used = true;
              s.cooldown = 35; setSailing(false);
              setActiveSupply({ nameAr: sup.nameAr, nameEn: sup.nameEn });
              s.popups.push({ x: sup.x, y: sup.y - 18, text: isAr ? 'تمت الزيارة' : 'Visited', life: 52 });
              playSound('chime'); setModal('supply');
            }
          }
          if (s.cooldown === 0) {
            const hitStorm = s.storms.find((st) => isObstacleActive(st) && Math.hypot(s.ship.x - st.x, s.ship.y - st.y) < st.r + 12);
            const hitPirate = s.pirates.find((p) => isObstacleActive(p) && Math.hypot(s.ship.x - p.x, s.ship.y - p.y) < p.r + 14);
            const hitReef = s.reefs.find((rf) => isObstacleActive(rf) && Math.hypot(s.ship.x - rf.x, s.ship.y - rf.y) < rf.r + 10);
            if (hitStorm) {
              hitStorm.cleared = true;
              s.cooldown = 35; setSailing(false); playSound('hit'); setModal('storm');
            } else if (hitPirate) {
              hitPirate.cleared = true;
              s.cooldown = 35; setSailing(false); playSound('hit'); setModal('pirate');
            } else if (hitReef) {
              hitReef.cleared = true;
              s.cooldown = 35; setSailing(false); playSound('hit');
              s.popups.push({ x: hitReef.x, y: hitReef.y - 18, text: `-${RAHMANI_BALANCE.reefHullDamage}`, life: 52 });
              applyVitals({ hull: s.hull - RAHMANI_BALANCE.reefHullDamage });
              setLogMsg(
                isAr
                  ? `تجاوزت الشعاب المرجانية (-${RAHMANI_BALANCE.reefHullDamage} هيكل).`
                  : `Passed coral reef (-${RAHMANI_BALANCE.reefHullDamage} Hull).`
              );
            }
          }
          if (Math.hypot(s.ship.x - ch.goal.x, s.ship.y - ch.goal.y) < 46) {
            s.finished = true; setSailing(false);
            const nextScore = s.score + 400; const nextGold = s.gold + 100;
            setScore(nextScore); setGold(nextGold);
            const cur = progressRef.current;
            const completed = cur.completed.includes(ch.id) ? cur.completed : [...cur.completed, ch.id];
            updateRahmaniProgress({ ...cur, completed, gold: nextGold, bestScore: Math.max(cur.bestScore, nextScore) });
            addXp(150);
            playSound('success');
            triggerFactRef.current();
            if (s.chapterIdx === RAHMANI_CHAPTERS.length - 1) {
              const nextOW: RahmaniOWState = { unlocked: true, visited: owStateRef.current.visited };
              setOwState(nextOW);
              try { localStorage.setItem(OW_KEY, JSON.stringify(nextOW)); } catch { /* ignore */ }
              startOpenWorld(true);
            } else {
              setModal('win');
            }
          }
        }

        if (s.cooldown > 0) s.cooldown--;
        if (s.sailing && s.frame % 4 === 0) s.wake.push({ x: s.ship.x, y: s.ship.y + 10, r: 6, life: 42 });
        s.wake.forEach((wk) => { wk.r += 0.55; wk.life--; });
        s.wake = s.wake.filter((wk) => wk.life > 0);
        s.popups.forEach((pp) => { pp.y -= 1.0; pp.life--; });
        s.popups = s.popups.filter((pp) => pp.life > 0);
      }

      // ==== RENDER RICH MARITIME CANVAS ====
      const viewW = s.mobilePortrait ? MOBILE_VIEW_W : W;
      const chapterOffsetX = s.mobilePortrait ? MOBILE_VIEW_X : 0;
      const activeCamX = s.openWorld ? s.camX : chapterOffsetX;
      const activeCamY = s.openWorld ? s.camY : 0;

      const seaPal = getChapterSeaPalette(s.openWorld ? 0 : s.chapterIdx);
      const seaGrad = ctx.createLinearGradient(0, 0, viewW, H);
      seaGrad.addColorStop(0, seaPal.top);
      seaGrad.addColorStop(0.5, seaPal.mid);
      seaGrad.addColorStop(1, seaPal.low);
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, 0, viewW, H);

      // Subtle antique latitude/longitude rhumb lines
      ctx.strokeStyle = 'rgba(252, 202, 102, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < viewW; gx += 128) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += 128) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(viewW, gy); ctx.stroke(); }

      // Shimmering animated wave crests
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.14)';
      ctx.lineWidth = 2;
      for (let y = 38; y < H; y += 52) {
        ctx.beginPath();
        for (let x = 0; x <= viewW; x += 32) {
          const wy = y + Math.sin((x + activeCamX) * 0.018 + s.frame * 0.035 + y) * 5;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(-activeCamX, -activeCamY);

      if (!s.openWorld) {
        const cShift = ((s.chapterIdx % 4) - 1.5) * 26;
        // Layered turquoise shoal glow around coastlines
        ctx.fillStyle = seaPal.shoal;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(340, 0);
        ctx.bezierCurveTo(395 + cShift, 180, 320 - cShift, 320, 380 + cShift * 0.5, 480); ctx.bezierCurveTo(410 - cShift, 600, 360 + cShift, 690, 390, H);
        ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(800, 0);
        ctx.bezierCurveTo(760 + cShift, 170, 830 - cShift, 340, 780 + cShift * 0.5, 500); ctx.bezierCurveTo(750 - cShift, 620, 840 + cShift, 690, 790, H);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

        // Warm sculpted sandstone coastlines
        const sandL = ctx.createLinearGradient(0, 0, 360, 0);
        sandL.addColorStop(0, seaPal.coastA); sandL.addColorStop(0.75, seaPal.coastB); sandL.addColorStop(1, seaPal.coastC);
        ctx.fillStyle = sandL;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(310, 0);
        ctx.bezierCurveTo(360 + cShift, 180, 290 - cShift, 320, 350 + cShift * 0.5, 480); ctx.bezierCurveTo(380 - cShift, 600, 330 + cShift, 690, 360, H);
        ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#9e7d45'; ctx.lineWidth = 4; ctx.stroke();

        const sandR = ctx.createLinearGradient(W, 0, 810, 0);
        sandR.addColorStop(0, seaPal.coastA); sandR.addColorStop(0.75, seaPal.coastB); sandR.addColorStop(1, seaPal.coastC);
        ctx.fillStyle = sandR;
        ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(830, 0);
        ctx.bezierCurveTo(790 + cShift, 170, 860 - cShift, 340, 810 + cShift * 0.5, 500); ctx.bezierCurveTo(780 - cShift, 620, 870 + cShift, 690, 820, H);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.stroke();

        // Ornamental coastal palms & fort turrets (architecture/flora only)
        [[250, 190], [215, 420], [920, 260], [980, 540]].forEach(([px, py]) => {
          ctx.fillStyle = '#14532d';
          ctx.beginPath(); ctx.arc(px, py + ((s.chapterIdx % 3) - 1) * 18, 10, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#166534';
          ctx.beginPath(); ctx.arc(px + 9, py - 5 + ((s.chapterIdx % 3) - 1) * 18, 7, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        // Soft sandy island halos under each historic Open World port
        OW_PORTS.forEach((pt) => {
          ctx.fillStyle = 'rgba(45,212,191,0.2)';
          ctx.beginPath(); ctx.arc(pt.x, pt.y + 10, 66, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#d9bc86';
          ctx.beginPath(); ctx.arc(pt.x, pt.y + 10, 38, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Ornate Golden Compass Rose
      ctx.save();
      ctx.translate(s.openWorld ? 1180 : 1070, s.openWorld ? 700 : 155);
      ctx.rotate(Math.sin(s.frame * 0.008) * 0.03);
      ctx.strokeStyle = 'rgba(252, 202, 102, 0.72)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.rotate((i * Math.PI) / 4);
        ctx.fillStyle = i % 2 === 0 ? '#fcca66' : 'rgba(252,202,102,0.45)';
        ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(7, 0); ctx.lineTo(0, -9); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fef08a'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center'; ctx.fillText('N', 0, -64);
      ctx.restore();

      // Hint arc
      if (!s.openWorld && s.showHint) {
        ctx.strokeStyle = 'rgba(134, 239, 172, 0.78)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(s.ship.x, s.ship.y); ctx.quadraticCurveTo(560, 360, ch.goal.x, ch.goal.y); ctx.stroke();
        ctx.setLineDash([]);
      }

      // User plotted waypoints
      if (s.waypoints.length > 0) {
        ctx.strokeStyle = '#fcca66'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(s.ship.x, s.ship.y); s.waypoints.forEach((wp) => ctx.lineTo(wp.x, wp.y)); ctx.stroke();
        ctx.setLineDash([]);
        s.waypoints.forEach((wp) => {
          ctx.fillStyle = '#fcca66'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(wp.x, wp.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      }

      if (s.openWorld) {
        OW_PORTS.forEach((pt) => drawLighthousePort(ctx, pt.x, pt.y, isAr ? pt.ar : pt.en, s.frame, false, owStateRef.current.visited.includes(pt.id)));
        s.owChests.forEach((t) => { if (!t.taken) drawTreasureChest(ctx, t.x, t.y, s.frame); });
        s.owStorms.forEach((st) => { if (isObstacleActive(st)) drawStorm(ctx, st.x, st.y, st.r, s.frame); });
      } else {
        s.reefs.forEach((rf, i) => {
          if (isObstacleActive(rf)) {
            drawObstacleByKind(ctx, (rf as { kind?: RahmaniObstacleKind }).kind ?? getObstacleKindForChapter(s.chapterIdx, i), rf.x, rf.y, rf.r, s.frame);
          }
        });
        s.supplies.forEach((sp) => { if (isSupplyAvailable(sp)) drawLighthousePort(ctx, sp.x, sp.y, isAr ? sp.nameAr : sp.nameEn, s.frame, false); });
        drawLighthousePort(ctx, ch.goal.x, ch.goal.y, isAr ? 'الوجهة' : 'GOAL', s.frame, true);
        s.treasures.forEach((t) => { if (!t.taken) drawTreasureChest(ctx, t.x, t.y, s.frame); });
        s.storms.forEach((st) => { if (isObstacleActive(st)) drawStorm(ctx, st.x, st.y, st.r, s.frame); });
        s.pirates.forEach((p) => { if (isObstacleActive(p)) drawDhow(ctx, p.x, p.y, Math.PI, s.frame, false, true); });
      }

      // Shimmering wake trail behind player dhow
      s.wake.forEach((wk) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, (wk.life / 42) * 0.65);
        ctx.strokeStyle = '#e0f7fa';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(wk.x, wk.y, wk.r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      });

      // Player Wooden Arabian Dhow
      drawDhow(ctx, s.ship.x, s.ship.y, s.heading, s.frame, s.hasSails, false);

      s.popups.forEach((pp) => {
        ctx.save(); ctx.globalAlpha = Math.min(1, pp.life / 20);
        ctx.font = 'bold 20px Cairo, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#071a24'; ctx.fillText(pp.text, pp.x + 1, pp.y + 1);
        ctx.fillStyle = '#fde047'; ctx.fillText(pp.text, pp.x, pp.y);
        ctx.restore();
      });

      ctx.restore(); // camera

      // Open World live minimap
      if (s.openWorld) {
        const mw = s.mobilePortrait ? 132 : 176;
        const mh = s.mobilePortrait ? 78 : 104;
        const mx = viewW - mw - 14;
        const my = 14;
        ctx.save();
        ctx.fillStyle = 'rgba(7, 25, 36, 0.84)';
        ctx.strokeStyle = 'rgba(252, 202, 102, 0.72)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 10); ctx.fill(); ctx.stroke();
        OW_PORTS.forEach((pt) => {
          ctx.fillStyle = owStateRef.current.visited.includes(pt.id) ? '#fde047' : '#5eead4';
          ctx.beginPath(); ctx.arc(mx + (pt.x / OW_W) * mw, my + (pt.y / OW_H) * mh, 4, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(mx + (s.ship.x / OW_W) * mw, my + (s.ship.y / OW_H) * mh, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [tab, isAr, addXp, syncGold, applyVitals, updateRahmaniProgress, startOpenWorld]);

  return (
    <div ref={fsRef} className={`${tab === 'voyage' ? 'action-game-shell' : ''} min-h-screen bg-[#0c2430] text-white flex flex-col`}>
      <header className="action-game-header bg-[#0e2e3d] border-b border-accent/40 px-2.5 sm:px-6 h-12 sm:h-16 flex items-center justify-between gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button onClick={() => navigate('/')} className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer shrink-0">
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            <span className="hidden sm:inline">{isAr ? 'البوابة' : 'Portal'}</span>
          </button>
          <div className="min-w-0">
            <div className="font-display font-bold text-lg sm:text-xl text-accent leading-none truncate">{isAr ? 'رحّماني' : 'Rahmani'}</div>
            <div className="hidden sm:block text-[11px] text-white/65 truncate">
              {openWorld
                ? (isAr ? `البحر المفتوح · ${owState.visited.length}/${OW_PORTS.length} موانئ` : `Open Ocean · ${owState.visited.length}/${OW_PORTS.length} Ports`)
                : (isAr ? `${RAHMANI_CHAPTERS.length} رحلات بحرية و${RAHMANI_CHAPTERS.length * 2} ميناءً ساحلياً` : `${RAHMANI_CHAPTERS.length} Voyages & ${RAHMANI_CHAPTERS.length * 2} Coastal Ports`)}
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1.5">
          {owState.unlocked && (
            <button
              onClick={() => { playSound('click'); if (openWorld) loadChapter(chapterIdx, false); else startOpenWorld(false); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                openWorld ? 'bg-[#5eead4] text-[#042f2e] border-[#99f6e4]' : 'bg-[#5eead4]/20 text-[#5eead4] border-[#5eead4]/50'
              }`}
            >
              <Icon name="explore" size={14} />
              {isAr ? 'البحر المفتوح' : 'Open Sea'}
            </button>
          )}
          {([
            { id: 'voyage', icon: 'sailing', ar: 'الرحلة', en: 'Voyage' },
            { id: 'charts', icon: 'explore', ar: 'الخرائط', en: 'Charts' },
            { id: 'almanac', icon: 'menu_book', ar: 'المرشد', en: 'Almanac' },
            { id: 'achievements', icon: 'shield', ar: 'الترقيات', en: 'Upgrades' },
          ] as const).map((t) => (
            <button
              key={t.id}
              onClick={() => { playSound('click'); setTab(t.id); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${tab === t.id && !openWorld ? 'bg-accent text-[#241a00]' : 'text-white/80 hover:bg-white/10'}`}
            >
              <Icon name={t.icon} size={14} />{isAr ? t.ar : t.en}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <FullscreenButton
            isFullscreen={isFullscreen}
            onClick={toggleFullscreen}
            isAr={isAr}
            size={17}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 border-white/15 text-accent"
          />
          <button onClick={() => { toggleSound(); playSound('click'); }} className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer">
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
          </button>
          <button onClick={toggleLang} className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer">
            {isAr ? 'EN' : 'عربي'}
          </button>
          <button onClick={() => { playSound('click'); setMobileMenuOpen(true); }} className="md:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer">
            <Icon name="menu" size={20} />
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex" onClick={() => setMobileMenuOpen(false)}>
          <aside className={`w-72 max-w-[82vw] h-full bg-[#0e2e3d] border-accent/40 shadow-2xl p-5 flex flex-col gap-4 ${isAr ? 'ms-auto border-s' : 'me-auto border-e'}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="font-display font-bold text-xl text-accent">{isAr ? 'رحّماني' : 'Rahmani'}</div>
              <button onClick={() => setMobileMenuOpen(false)} className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"><Icon name="close" size={18} /></button>
            </div>
            <nav className="flex flex-col gap-2">
              {owState.unlocked && (
                <button onClick={() => { playSound('click'); startOpenWorld(false); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold bg-[#5eead4] text-[#042f2e] cursor-pointer">
                  <Icon name="explore" size={18} /><span>{isAr ? 'البحر المفتوح' : 'Open Sea'}</span>
                </button>
              )}
              {([
                { id: 'voyage', icon: 'sailing', ar: 'الرحلة', en: 'Voyage' },
                { id: 'charts', icon: 'explore', ar: 'الخرائط', en: 'Charts' },
                { id: 'almanac', icon: 'menu_book', ar: 'المرشد', en: 'Almanac' },
                { id: 'achievements', icon: 'shield', ar: 'الترقيات', en: 'Upgrades' },
              ] as const).map((t) => (
                <button key={t.id} onClick={() => { playSound('click'); setTab(t.id); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold cursor-pointer ${tab === t.id ? 'bg-accent text-[#241a00]' : 'text-white/85 bg-white/5 hover:bg-white/10'}`}>
                  <Icon name={t.icon} size={18} /><span>{isAr ? t.ar : t.en}</span>
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

      <div className="bg-[#091c26] border-b border-white/10 px-2.5 sm:px-6 py-1.5 sm:py-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-mono tabular-nums overflow-x-auto whitespace-nowrap">
        <div className="flex items-center gap-2.5 sm:gap-3.5">
          <span className="text-accent font-bold">
            {openWorld
              ? (isAr ? `المفتوح · ${owState.visited.length}/${OW_PORTS.length}` : `SEA · ${owState.visited.length}/${OW_PORTS.length}`)
              : (isAr ? `رحلة ${chapter.id}/${RAHMANI_CHAPTERS.length}` : `CH ${chapter.id}/${RAHMANI_CHAPTERS.length}`)}
            <span className="hidden sm:inline">
              {openWorld ? '' : (isAr ? ` • ${chapter.routeAr}` : ` • ${chapter.routeEn}`)}
            </span>
          </span>
          <span className="flex items-center gap-0.5 sm:gap-1 text-emerald-200"><Icon name="shield" size={13} className="text-emerald-300" />{Math.ceil(hull)}/{computedMaxHull}</span>
          <span className="flex items-center gap-0.5 sm:gap-1 text-amber-200"><Icon name="bolt" size={13} className="text-amber-300" />{Math.ceil(stamina)}</span>
          <span className="flex items-center gap-0.5 sm:gap-1 text-sky-200"><Icon name="water_drop" size={13} className="text-sky-300" />{Math.ceil(water)}</span>
          <span className="flex items-center gap-0.5 sm:gap-1 text-accent font-bold"><Icon name="coins" size={13} />{Math.round(gold)}</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 font-bold text-emerald-300 shrink-0">
          <span className="text-white/65 hidden sm:inline">{rahmaniProgress.completed.length}/{RAHMANI_CHAPTERS.length}</span>
          <span>{Math.round(score).toLocaleString()}</span>
        </div>
      </div>

      {tab === 'charts' ? (
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-8 space-y-5">
          {owState.unlocked && (
            <button onClick={() => startOpenWorld(false)} className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#0e7490] to-[#0f766e] border border-accent/60 font-extrabold text-white flex items-center justify-center gap-2 cursor-pointer">
              <Icon name="explore" size={20} />
              <span>{isAr ? 'دخول وضع البحر المفتوح (استكشاف حر عبر 6 موانئ)' : 'Enter Open Sea Mode (6 Historic Ports)'}</span>
            </button>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {RAHMANI_CHAPTERS.map((ch, idx) => {
              const done = rahmaniProgress.completed.includes(ch.id);
              return (
                <div key={ch.id} className={`rounded-2xl bg-[#123140] border p-5 space-y-3 flex flex-col justify-between ${done ? 'border-emerald-400/70' : 'border-accent/40'}`}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-accent font-bold">{isAr ? ch.routeAr : ch.routeEn}</span>
                      {done && <span className="flex items-center gap-1 text-emerald-300 font-bold"><Icon name="check_circle" size={14} />{isAr ? 'مكتملة' : 'Done'}</span>}
                    </div>
                    <h2 className="font-display text-2xl font-bold">{isAr ? ch.nameAr : ch.nameEn}</h2>
                    <p className="text-xs text-white/80 leading-relaxed">{isAr ? ch.storyAr : ch.storyEn}</p>
                  </div>
                  <button onClick={() => { playSound('click'); loadChapter(idx, true); setTab('voyage'); }} className="self-start px-5 py-2 rounded-xl bg-accent text-[#241a00] font-bold text-xs cursor-pointer">
                    {isAr ? 'اختر هذه الرحلة' : 'Select Chart'}
                  </button>
                </div>
              );
            })}
          </div>
        </main>
      ) : tab === 'almanac' ? (
        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-8 space-y-5">
          <h1 className="font-display text-3xl font-bold text-accent">{isAr ? 'مرشد الملاحة الفلكية' : 'Navigator’s Almanac'}</h1>
          <div className="grid sm:grid-cols-2 gap-5">
            {RAHMANI_ALMANAC.map((item) => (
              <div key={item.titleEn} className="rounded-2xl bg-[#123140] border border-accent/40 p-6 space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/50 flex items-center justify-center text-accent"><Icon name={item.icon} size={20} /></div>
                  <h3 className="font-display text-2xl font-bold text-accent">{isAr ? item.titleAr : item.titleEn}</h3>
                </div>
                <p className="text-sm text-white/85 leading-relaxed">{isAr ? item.descAr : item.descEn}</p>
              </div>
            ))}
          </div>
        </main>
      ) : tab === 'achievements' ? (
        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-3xl font-bold text-accent">{isAr ? 'ترسانة وتجهيزات السفينة' : 'Shipyard Upgrades'}</h1>
            <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black/30 border border-accent/50 font-mono text-sm font-bold text-accent tabular-nums"><Icon name="coins" size={16} />{gold}</div>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {RAHMANI_UPGRADES.map((up) => {
              const owned = ownedUpgrades.includes(up.id);
              return (
                <div key={up.id} className={`rounded-2xl bg-[#123140] border p-6 space-y-3 flex flex-col justify-between ${owned ? 'border-emerald-400/70' : 'border-accent/50'}`}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-accent/20 border border-accent/50 flex items-center justify-center text-accent"><Icon name={up.icon} size={22} /></div>
                      {owned && <span className="flex items-center gap-1 text-xs font-bold text-emerald-300"><Icon name="check_circle" size={15} />{isAr ? 'مُثبّت' : 'Installed'}</span>}
                    </div>
                    <h3 className="font-display text-2xl font-bold">{isAr ? up.titleAr : up.titleEn}</h3>
                    <p className="text-sm text-white/80 leading-relaxed">{isAr ? up.descAr : up.descEn}</p>
                  </div>
                  <button disabled={owned || gold < up.cost} onClick={() => purchaseUpgrade(up.id, up.cost)} className="self-start px-5 py-2.5 rounded-xl bg-accent disabled:opacity-45 text-[#241a00] font-bold text-xs cursor-pointer tabular-nums">
                    {owned ? (isAr ? 'تم التطوير' : 'Upgraded') : (isAr ? `ترقية (${up.cost} ذهب)` : `Upgrade (${up.cost}g)`)}
                  </button>
                </div>
              );
            })}
          </div>
          {hasCrewUpgrade && <div className="text-xs text-emerald-300">{isAr ? 'طاقمك المجهز يمنحك انطلاقة كاملة!' : 'Outfitted crew active.'}</div>}
        </main>
      ) : (
        <main className="action-game-main flex-1 flex flex-col items-center justify-start md:justify-center p-1.5 sm:p-5 gap-2 sm:gap-3 relative min-h-0">
          <div className={`${isCompactLandscape ? 'flex-1 min-h-0 flex items-center justify-center' : ''} relative w-full max-w-[1280px] flex flex-col lg:block gap-2 sm:gap-3`}>
            <div className={`relative w-full ${isMobilePortrait ? 'aspect-[600/760] max-h-[60vh]' : isCompactLandscape ? 'action-game-canvas-frame aspect-[1280/760]' : 'aspect-[1280/760]'} rounded-xl sm:rounded-2xl overflow-hidden border border-accent/40 shadow-2xl bg-[#0c2330]`}>
              <canvas
                ref={canvasRef}
                width={isMobilePortrait ? MOBILE_VIEW_W : W}
                height={H}
                onClick={handleCanvasClick}
                className={`w-full h-full block ${plotting ? 'cursor-crosshair' : 'cursor-default'}`}
              />
              {worldBanner && (
                <div className="absolute top-3 sm:top-5 inset-x-0 flex justify-center pointer-events-none px-3">
                  <div className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-2xl bg-[#07202e]/90 border border-accent text-accent font-extrabold text-xs sm:text-sm shadow-xl animate-modal-pop text-center">
                    {worldBanner}
                  </div>
                </div>
              )}
            </div>

            <aside className={`${isPhoneLandscape && !modal ? 'action-game-dock-float lg:!static lg:!w-60 lg:!bg-[#0c2330]/95 lg:!border lg:!border-accent/50 lg:!p-3.5 lg:!pointer-events-auto' : isPhoneLandscape && modal ? 'hidden lg:block lg:w-60 lg:absolute lg:top-3 lg:start-3 bg-[#0c2330]/95 border border-accent/50 p-3.5' : 'w-full shrink-0 lg:w-60 lg:absolute lg:top-3 lg:start-3 bg-[#0c2330]/95 backdrop-blur-md border border-accent/50 rounded-xl p-2 sm:p-3.5'} space-y-2 sm:space-y-3 shadow-xl`}>
              <div className="hidden lg:flex items-center justify-between text-xs font-bold text-accent">
                <span className="flex items-center gap-1.5"><Icon name="explore" size={14} />{isAr ? 'سجل الرحّماني' : 'Voyage Log'}</span>
                <button onClick={() => { playSound('click'); setPlotting((p) => !p); }} className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${plotting ? 'bg-accent text-[#241a00]' : 'bg-white/10 text-white'}`}>
                  {plotting ? (isAr ? 'إنهاء الرسم' : 'Done') : isAr ? 'رسم المسار' : 'Plot Route'}
                </button>
              </div>
              <p className="hidden lg:block text-[11px] text-white/85 leading-relaxed">{logMsg}</p>

              {/* Phone & Tablet compact controls: VirtualJoystick + action stack */}
              <div className={`flex lg:hidden ${isPhoneLandscape ? 'items-end justify-between w-full gap-2 pointer-events-none' : 'items-center gap-3'}`}>
                <div className={`${isPhoneLandscape ? 'pointer-events-auto bg-[#0c2330]/90 backdrop-blur-md border border-accent/45 rounded-xl p-1.5 max-w-[230px]' : 'flex-1 min-w-0'} flex flex-col gap-1.5`}>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => { playSound('click'); setSailing((s) => !s); }} className={`flex-1 ${isPhoneLandscape ? 'min-h-[36px] px-2.5 py-1' : 'min-h-[42px] py-2'} rounded-lg bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap`}>
                      <Icon name={sailing ? 'pause' : 'play_arrow'} size={15} />
                      <span>{sailing ? (isAr ? 'إيقاف' : 'Stop') : (isAr ? 'أبحر' : 'Sail')}</span>
                    </button>
                    {isPhoneLandscape && (
                      <button onClick={() => { playSound('click'); setPlotting((p) => !p); }} className={`min-h-[36px] px-2 rounded-lg text-[11px] font-bold cursor-pointer border flex items-center justify-center gap-1 whitespace-nowrap ${plotting ? 'bg-accent text-[#241a00] border-accent' : 'bg-white/10 text-white border-white/15'}`}>
                        <Icon name="route" size={14} />
                        <span>{plotting ? (isAr ? 'تم' : 'Done') : (isAr ? 'مسار' : 'Route')}</span>
                      </button>
                    )}
                  </div>
                  {!isPhoneLandscape && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button onClick={() => { playSound('click'); setPlotting((p) => !p); }} className={`min-h-[38px] px-2 rounded-lg text-[11px] font-bold cursor-pointer border flex items-center justify-center gap-1 ${plotting ? 'bg-accent text-[#241a00] border-accent' : 'bg-white/10 text-white border-white/15'}`}>
                        <Icon name="route" size={14} />
                        <span>{plotting ? (isAr ? 'تم' : 'Done') : (isAr ? 'مسار' : 'Route')}</span>
                      </button>
                      <button onClick={handleAnchorRest} className="min-h-[38px] px-2 rounded-lg bg-emerald-700/85 active:bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer touch-none">
                        <Icon name="anchor" size={14} />
                        <span>{isAr ? 'مرساة' : 'Anchor'}</span>
                      </button>
                    </div>
                  )}
                  <div className={`grid ${isPhoneLandscape ? 'grid-cols-4' : 'grid-cols-3'} gap-1`}>
                    {isPhoneLandscape && (
                      <button onClick={handleAnchorRest} aria-label={isAr ? 'مرساة' : 'Anchor'} className="h-8 rounded-lg bg-emerald-700/90 active:bg-emerald-600 text-white flex items-center justify-center cursor-pointer touch-none"><Icon name="anchor" size={15} /></button>
                    )}
                    <button onClick={handleUndo} aria-label={isAr ? 'تراجع' : 'Undo'} className={`${isPhoneLandscape ? 'h-8' : 'h-9'} rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer`}><Icon name="undo" size={15} /></button>
                    <button onClick={() => { playSound('click'); setShowHint((h) => !h); }} aria-label={isAr ? 'تلميح' : 'Hint'} className={`${isPhoneLandscape ? 'h-8' : 'h-9'} rounded-lg bg-accent/25 hover:bg-accent/40 text-accent flex items-center justify-center cursor-pointer`}><Icon name="lightbulb" size={15} /></button>
                    <button onClick={() => { playSound('click'); if (openWorld) startOpenWorld(false); else loadChapter(chapterIdx, false); }} aria-label={isAr ? 'إعادة' : 'Reset'} className={`${isPhoneLandscape ? 'h-8' : 'h-9'} rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer`}><Icon name="restart_alt" size={15} /></button>
                  </div>
                </div>

                {/* Virtual Steering Joystick */}
                <VirtualJoystick
                  onChange={handleJoystick}
                  accent="amber"
                  size={isPhoneLandscape ? 82 : isCompactLandscape ? 92 : 112}
                  ariaLabel={isAr ? 'عصا توجيه السفينة' : 'Ship Steering Joystick'}
                />
              </div>

              {/* Desktop full Sail button */}
              <button onClick={() => { playSound('click'); setSailing((s) => !s); }} className="hidden lg:flex w-full min-h-[42px] py-2 rounded-lg bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs items-center justify-center gap-1.5 cursor-pointer">
                <Icon name={sailing ? 'pause' : 'play_arrow'} size={15} />
                {sailing ? (isAr ? 'إيقاف الشراع' : 'Furl Sails') : (isAr ? 'ارفع الشراع وأبحر' : 'Set Sail')}
              </button>

              {/* Desktop 3x3 D-pad */}
              <div className="hidden lg:grid grid-cols-3 gap-1.5" dir="ltr">
                <div />
                <button onClick={() => steer(0, -28)} className="min-h-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"><Icon name="arrow_upward" size={16} /></button>
                <div />
                <button onClick={() => steer(-28, 0)} className="min-h-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"><Icon name="arrow_back" size={16} /></button>
                <button onClick={handleAnchorRest} className="min-h-[38px] rounded-lg bg-emerald-700/80 hover:bg-emerald-600 flex items-center justify-center cursor-pointer"><Icon name="anchor" size={16} /></button>
                <button onClick={() => steer(28, 0)} className="min-h-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"><Icon name="arrow_forward" size={16} /></button>
                <div />
                <button onClick={() => steer(0, 28)} className="min-h-[38px] rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"><Icon name="arrow_downward" size={16} /></button>
                <div />
              </div>

              <div className="hidden lg:grid grid-cols-3 gap-1.5">
                <button onClick={handleUndo} className="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"><Icon name="undo" size={13} />{isAr ? 'تراجع' : 'Undo'}</button>
                <button onClick={() => { playSound('click'); setShowHint((h) => !h); }} className="py-1.5 rounded-lg bg-accent/25 hover:bg-accent/40 text-accent text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"><Icon name="lightbulb" size={13} />{isAr ? 'تلميح' : 'Hint'}</button>
                <button onClick={() => { playSound('click'); if (openWorld) startOpenWorld(false); else loadChapter(chapterIdx, false); }} className="py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"><Icon name="restart_alt" size={13} />{isAr ? 'إعادة' : 'Reset'}</button>
              </div>
            </aside>

            {modal && (
              <div className="fixed lg:absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-[#123140] border-2 border-accent rounded-2xl max-w-md w-full p-6 space-y-4 text-center shadow-2xl animate-modal-pop">
                  {modal === 'story' && (
                    <>
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-accent/20 border border-accent/50 flex items-center justify-center text-accent"><Icon name="sailing" size={30} /></div>
                      <h2 className="font-display text-2xl font-bold">{isAr ? chapter.nameAr : chapter.nameEn}</h2>
                      <p className="text-sm text-white/85 leading-relaxed">{isAr ? chapter.storyAr : chapter.storyEn}</p>
                      <button onClick={() => { playSound('click'); setModal(null); }} className="px-6 py-2.5 rounded-xl bg-accent text-[#241a00] font-bold text-sm cursor-pointer">{isAr ? 'ابدأ الرحلة' : 'Begin Voyage'}</button>
                    </>
                  )}
                  {modal === 'supply' && (
                    <>
                      <h2 className="font-display text-2xl font-bold">{activeSupply ? (isAr ? activeSupply.nameAr : activeSupply.nameEn) : (isAr ? 'ميناء التموين' : 'Supply Station')}</h2>
                      <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
                        <button onClick={() => { applyVitals({ stamina: simRef.current.stamina + RAHMANI_BALANCE.supplyRestGain }); playSound('chime'); setModal(null); }} className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer">
                          {isAr ? `استراحة (+${RAHMANI_BALANCE.supplyRestGain} طاقة)` : `Rest Crew (+${RAHMANI_BALANCE.supplyRestGain})`}
                        </button>
                        <button
                          disabled={gold < RAHMANI_BALANCE.supplyRepairCost}
                          onClick={() => {
                            if (simRef.current.gold >= RAHMANI_BALANCE.supplyRepairCost) {
                              syncGold((g) => g - RAHMANI_BALANCE.supplyRepairCost);
                              applyVitals({ hull: computedMaxHull });
                              playSound('success');
                            }
                            setModal(null);
                          }}
                          className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 cursor-pointer"
                        >
                          {isAr ? `إصلاح الهيكل (${RAHMANI_BALANCE.supplyRepairCost}ذ)` : `Repair Hull (${RAHMANI_BALANCE.supplyRepairCost}g)`}
                        </button>
                        <button
                          disabled={gold < RAHMANI_BALANCE.supplyWaterCost}
                          onClick={() => {
                            if (simRef.current.gold >= RAHMANI_BALANCE.supplyWaterCost) {
                              syncGold((g) => g - RAHMANI_BALANCE.supplyWaterCost);
                              applyVitals({ water: 100 });
                              playSound('chime');
                            }
                            setModal(null);
                          }}
                          className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 cursor-pointer"
                        >
                          {isAr ? `ماء عذب (${RAHMANI_BALANCE.supplyWaterCost}ذ)` : `Refill Water (${RAHMANI_BALANCE.supplyWaterCost}g)`}
                        </button>
                        <button onClick={() => { syncGold((g) => g + RAHMANI_BALANCE.supplyTradeGold); playSound('coin'); setModal(null); }} className="py-2.5 rounded-xl bg-accent text-[#241a00] cursor-pointer">
                          {isAr ? `تجارة سريعة (+${RAHMANI_BALANCE.supplyTradeGold}ذ)` : `Trade Goods (+${RAHMANI_BALANCE.supplyTradeGold}g)`}
                        </button>
                      </div>
                    </>
                  )}
                  {modal === 'storm' && (
                    <>
                      <h2 className="font-display text-2xl font-bold">{isAr ? 'عاصفة موسمية!' : 'Monsoon Storm!'}</h2>
                      <div className="flex flex-wrap gap-2 justify-center">
                        <button
                          onClick={() => {
                            setScore((sc) => sc + 120);
                            playSound('hit');
                            const failed = applyVitals({ hull: simRef.current.hull - RAHMANI_BALANCE.stormHullDamage });
                            if (!failed) setModal(null);
                          }}
                          className="px-4 py-2 rounded-xl bg-accent text-[#241a00] font-bold text-xs cursor-pointer"
                        >
                          {isAr ? `شق العاصفة (-${RAHMANI_BALANCE.stormHullDamage} هيكل)` : `Brave It (-${RAHMANI_BALANCE.stormHullDamage} Hull)`}
                        </button>
                        <button
                          onClick={() => {
                            playSound('click');
                            const failed = applyVitals({
                              water: simRef.current.water - RAHMANI_BALANCE.stormDetourWater,
                              stamina: simRef.current.stamina - RAHMANI_BALANCE.stormDetourStamina,
                            });
                            if (!failed) setModal(null);
                          }}
                          className="px-4 py-2 rounded-xl bg-white/10 text-white font-bold text-xs cursor-pointer"
                        >
                          {isAr
                            ? `التفاف (-${RAHMANI_BALANCE.stormDetourWater} ماء، -${RAHMANI_BALANCE.stormDetourStamina} طاقة)`
                            : `Detour (-${RAHMANI_BALANCE.stormDetourWater}W, -${RAHMANI_BALANCE.stormDetourStamina}E)`}
                        </button>
                      </div>
                    </>
                  )}
                  {modal === 'pirate' && (
                    <>
                      <h2 className="font-display text-2xl font-bold">{isAr ? 'دورية قراصنة!' : 'Pirate Patrol!'}</h2>
                      <div className="flex flex-wrap gap-2 justify-center">
                        <button
                          disabled={gold < RAHMANI_BALANCE.pirateTollGold}
                          onClick={() => {
                            syncGold((g) => g - RAHMANI_BALANCE.pirateTollGold);
                            playSound('click');
                            setModal(null);
                          }}
                          className="px-4 py-2 rounded-xl bg-accent disabled:opacity-40 text-[#241a00] font-bold text-xs cursor-pointer"
                        >
                          {isAr ? `دفع جزية (-${RAHMANI_BALANCE.pirateTollGold} ذهب)` : `Pay Toll (-${RAHMANI_BALANCE.pirateTollGold}g)`}
                        </button>
                        <button
                          onClick={() => {
                            setScore((sc) => sc + 150);
                            playSound('hit');
                            const failed = applyVitals({
                              hull: simRef.current.hull - RAHMANI_BALANCE.pirateHullDamage,
                              stamina: simRef.current.stamina - RAHMANI_BALANCE.pirateStaminaCost,
                            });
                            if (!failed) setModal(null);
                          }}
                          className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-xs cursor-pointer"
                        >
                          {isAr
                            ? `مناورة (-${RAHMANI_BALANCE.pirateHullDamage} هيكل، -${RAHMANI_BALANCE.pirateStaminaCost} طاقة)`
                            : `Outrun (-${RAHMANI_BALANCE.pirateHullDamage} Hull, -${RAHMANI_BALANCE.pirateStaminaCost}E)`}
                        </button>
                      </div>
                    </>
                  )}
                  {modal === 'win' && (
                    <>
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-accent/20 border border-accent flex items-center justify-center text-accent"><Icon name="emoji_events" size={34} /></div>
                      <h2 className="font-display text-2xl font-bold">{isAr ? 'وصلت إلى الميناء بسلام!' : 'Safe Arrival in Port!'}</h2>
                      <div className="font-mono text-sm text-emerald-300">+400 SCORE • +100 GOLD • +150 XP</div>
                      <button onClick={() => { playSound('click'); loadChapter((chapterIdx + 1) % RAHMANI_CHAPTERS.length, true); }} className="px-6 py-2.5 rounded-xl bg-accent text-[#241a00] font-bold text-sm cursor-pointer">
                        {isAr ? 'الرحلة التالية' : 'Next Voyage'}
                      </button>
                    </>
                  )}
                  {modal === 'lose' && (
                    <>
                      <h2 className="font-display text-2xl font-bold">
                        {loseReason === 'water'
                          ? (isAr ? 'نفد الماء العذب!' : 'Out of Fresh Water!')
                          : loseReason === 'stamina'
                            ? (isAr ? 'أُنهك البحّارة بالكامل!' : 'Crew Exhausted!')
                            : (isAr ? 'تحطم هيكل المركب' : 'Shipwrecked')}
                      </h2>
                      <p className="text-xs text-white/80">
                        {loseReason === 'water'
                          ? (isAr ? 'حافظ على الماء العذب بالمرور على موانئ التموين وتقليل الالتفاف.' : 'Conserve water by plotting direct routes and visiting supply ports.')
                          : loseReason === 'stamina'
                            ? (isAr ? 'استرح عند المرساة أو الموانئ قبل نفاد طاقة الطاقم.' : 'Anchor or rest at ports before crew stamina runs out.')
                            : (isAr ? 'تجنب الشعاب والعواصف أو أصلح الهيكل في الموانئ.' : 'Avoid reefs and storms or repair your hull at ports.')}
                      </p>
                      <button onClick={() => { playSound('click'); if (openWorld) startOpenWorld(false); else loadChapter(chapterIdx, false); }} className="px-6 py-2.5 rounded-xl bg-accent text-[#241a00] font-bold text-sm cursor-pointer">{isAr ? 'إعادة المحاولة' : 'Retry Voyage'}</button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {factModal}
    </div>
  );
};
