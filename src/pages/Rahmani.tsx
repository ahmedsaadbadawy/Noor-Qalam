import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import {
  RAHMANI_CHAPTERS,
  RAHMANI_UPGRADES,
  RAHMANI_ALMANAC,
  Point,
} from '../data/rahmaniData';

type Tab = 'voyage' | 'charts' | 'almanac' | 'achievements';

const W = 1280;
const H = 760;

export const Rahmani: React.FC = () => {
  const {
    lang,
    toggleLang,
    soundEnabled,
    toggleSound,
    navigate,
    addXp,
    rahmaniProgress,
    updateRahmaniProgress,
  } = useApp();
  const isAr = lang === 'ar';

  const ownedUpgrades = rahmaniProgress.upgrades;
  const hasHullUpgrade = ownedUpgrades.includes('hull');
  const hasCrewUpgrade = ownedUpgrades.includes('crew');
  const hasSailsUpgrade = ownedUpgrades.includes('sails');
  const hasAstrolabeUpgrade = ownedUpgrades.includes('astrolabe');
  const computedMaxHull = hasHullUpgrade ? 140 : 100;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tab, setTab] = useState<Tab>('voyage');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
  const [logMsg, setLogMsg] = useState(
    isAr
      ? 'اختر الاتجاه أو ارسم المسار ثم أبحر.'
      : 'Steer the helm or plot waypoints, then set sail.'
  );

  const chapter = RAHMANI_CHAPTERS[chapterIdx];

  const progressRef = useRef(rahmaniProgress);
  progressRef.current = rahmaniProgress;

  const simRef = useRef({
    ship: { ...RAHMANI_CHAPTERS[0].start },
    undoPos: [] as Point[],
    storms: RAHMANI_CHAPTERS[0].storms.map((s) => ({ ...s })),
    pirates: RAHMANI_CHAPTERS[0].pirates.map((p) => ({ ...p })),
    treasures: RAHMANI_CHAPTERS[0].treasures.map((t) => ({ ...t, taken: false })),
    wake: [] as { x: number; y: number; r: number; life: number }[],
    popups: [] as { x: number; y: number; text: string; life: number }[],
    frame: 0,
    sailing: false,
    modalOpen: true,
    finished: false,
    waypoints: [] as Point[],
    cooldown: 0,
    gold: rahmaniProgress.gold,
    score: 0,
    showHint: hasAstrolabeUpgrade,
    hasSails: hasSailsUpgrade,
    chapterIdx: 0,
  });

  useEffect(() => {
    simRef.current.sailing = sailing;
    simRef.current.modalOpen = modal !== null;
    simRef.current.waypoints = waypoints;
    simRef.current.gold = gold;
    simRef.current.score = score;
    simRef.current.showHint = showHint;
    simRef.current.hasSails = hasSailsUpgrade;
    simRef.current.chapterIdx = chapterIdx;
  }, [sailing, modal, waypoints, gold, score, showHint, hasSailsUpgrade, chapterIdx]);

  const syncGold = useCallback(
    (deltaOrFn: number | ((g: number) => number)) => {
      setGold((prev) => {
        const next = Math.max(0, typeof deltaOrFn === 'function' ? deltaOrFn(prev) : deltaOrFn);
        const cur = progressRef.current;
        if (cur.gold !== next) {
          updateRahmaniProgress({ ...cur, gold: next });
        }
        return next;
      });
    },
    [updateRahmaniProgress]
  );

  const loadChapter = useCallback(
    (idx: number, openStory = true) => {
      const ch = RAHMANI_CHAPTERS[idx];
      setChapterIdx(idx);
      setWaypoints([]);
      setSailing(false);
      setPlotting(false);
      setShowHint(progressRef.current.upgrades.includes('astrolabe'));
      setHull(progressRef.current.upgrades.includes('hull') ? 140 : 100);
      setWater(100);
      setStamina(100);
      setActiveSupply(null);
      simRef.current.ship = { ...ch.start };
      simRef.current.undoPos = [];
      simRef.current.storms = ch.storms.map((s) => ({ ...s }));
      simRef.current.pirates = ch.pirates.map((p) => ({ ...p }));
      simRef.current.treasures = ch.treasures.map((t) => ({ ...t, taken: false }));
      simRef.current.cooldown = 0;
      simRef.current.finished = false;
      setModal(openStory ? 'story' : null);
      setLogMsg(isAr ? `بدأت مرحلة ${ch.nameAr}.` : `Loaded ${ch.nameEn}.`);
    },
    [isAr]
  );

  const steer = useCallback((dx: number, dy: number) => {
    const s = simRef.current;
    if (s.modalOpen || s.finished) return;
    s.undoPos.push({ ...s.ship });
    if (s.undoPos.length > 20) s.undoPos.shift();
    s.ship.x = Math.max(365, Math.min(840, s.ship.x + dx));
    s.ship.y = Math.max(60, Math.min(H - 60, s.ship.y + dy));
    setWater((w) => Math.max(0, w - 1));
    setStamina((st) => Math.max(0, st - 1));
    playSound('click');
  }, []);

  useEffect(() => {
    if (tab !== 'voyage') return;
    const onKey = (e: KeyboardEvent) => {
      if (modal !== null) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        steer(0, -28);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        steer(0, 28);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        steer(-28, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        steer(28, 0);
      } else if (e.key === ' ') {
        e.preventDefault();
        setSailing((v) => !v);
        playSound('click');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, modal, steer]);

  const handleUndo = () => {
    const prev = simRef.current.undoPos.pop();
    if (prev) {
      simRef.current.ship = prev;
      playSound('click');
    }
  };

  const handleAnchorRest = () => {
    setSailing(false);
    setStamina((st) => Math.min(100, st + 20));
    playSound('chime');
    setLogMsg(
      isAr
        ? 'تم إلقاء المرساة واستراحة البحّارة (+20 طاقة).'
        : 'Anchored and rested crew (+20 Stamina).'
    );
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!plotting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    setWaypoints((prev) => [
      ...prev,
      { x: Math.max(370, Math.min(820, x)), y: Math.max(70, Math.min(H - 70, y)) },
    ]);
    playSound('click');
  };

  const purchaseUpgrade = (upgradeId: string, cost: number) => {
    if (ownedUpgrades.includes(upgradeId) || gold < cost) return;
    const nextGold = gold - cost;
    const nextUpgrades = [...ownedUpgrades, upgradeId];
    let nextScore = score;

    if (upgradeId === 'hull') {
      setHull(140);
    } else if (upgradeId === 'crew') {
      setStamina(100);
      setWater(100);
      nextScore += 250;
      setScore(nextScore);
    } else if (upgradeId === 'astrolabe') {
      setShowHint(true);
      nextScore += 300;
      setScore(nextScore);
    } else if (upgradeId === 'compass') {
      setHull((h) => Math.min(140, h + 20));
      nextScore += 350;
      setScore(nextScore);
    } else if (upgradeId === 'lanterns') {
      setStamina(100);
      setWater(100);
      nextScore += 450;
      setScore(nextScore);
    }

    setGold(nextGold);
    updateRahmaniProgress({
      ...progressRef.current,
      gold: nextGold,
      bestScore: Math.max(progressRef.current.bestScore, nextScore),
      upgrades: nextUpgrades,
    });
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
        s.storms.forEach((st) => {
          st.x += st.vx;
          if (st.x < 395 || st.x > 790) st.vx *= -1;
        });
        s.pirates.forEach((p) => {
          p.y += p.vy;
          if (p.y < 140 || p.y > H - 140) p.vy *= -1;
        });

        if (s.sailing) {
          const target = s.waypoints.length > 0 ? s.waypoints[0] : ch.goal;
          const dx = target.x - s.ship.x;
          const dy = target.y - s.ship.y;
          const dist = Math.hypot(dx, dy);
          const sailSpeed = s.hasSails ? 3.24 : 2.4;
          if (dist < 18) {
            if (s.waypoints.length > 0) {
              setWaypoints((wp) => wp.slice(1));
            }
          } else {
            s.ship.x += (dx / dist) * sailSpeed;
            s.ship.y += (dy / dist) * sailSpeed;
          }
        }

        if (s.cooldown > 0) s.cooldown--;

        if (s.sailing && s.frame % 4 === 0) {
          s.wake.push({ x: s.ship.x, y: s.ship.y + 8, r: 5, life: 36 });
        }
        s.wake.forEach((wk) => {
          wk.r += 0.5;
          wk.life--;
        });
        s.wake = s.wake.filter((wk) => wk.life > 0);
        s.popups.forEach((pp) => {
          pp.y -= 1.0;
          pp.life--;
        });
        s.popups = s.popups.filter((pp) => pp.life > 0);

        s.treasures.forEach((t) => {
          if (!t.taken && Math.hypot(s.ship.x - t.x, s.ship.y - t.y) < 34) {
            t.taken = true;
            syncGold((g) => g + 60);
            setScore((sc) => sc + 180);
            s.popups.push({ x: t.x, y: t.y - 16, text: '+60g', life: 48 });
            playSound('coin');
            setLogMsg(isAr ? 'عثرت على صندوق كنز! (+60 ذهب)' : 'Treasure chest salvaged! (+60 Gold)');
          }
        });

        if (s.cooldown === 0) {
          const sup = ch.supplies.find((sp) => Math.hypot(s.ship.x - sp.x, s.ship.y - sp.y) < 36);
          if (sup) {
            s.cooldown = 160;
            setSailing(false);
            setActiveSupply({ nameAr: sup.nameAr, nameEn: sup.nameEn });
            playSound('chime');
            setModal('supply');
          }
        }

        if (s.cooldown === 0) {
          const hitStorm = s.storms.some((st) => Math.hypot(s.ship.x - st.x, s.ship.y - st.y) < st.r + 12);
          const hitPirate = s.pirates.some((p) => Math.hypot(s.ship.x - p.x, s.ship.y - p.y) < p.r + 14);
          const hitReef = ch.reefs.some((rf) => Math.hypot(s.ship.x - rf.x, s.ship.y - rf.y) < rf.r + 10);

          if (hitStorm) {
            s.cooldown = 120;
            setSailing(false);
            playSound('hit');
            setModal('storm');
          } else if (hitPirate) {
            s.cooldown = 120;
            setSailing(false);
            playSound('hit');
            setModal('pirate');
          } else if (hitReef) {
            s.cooldown = 80;
            setSailing(false);
            playSound('hit');
            setHull((h) => {
              const next = Math.max(0, h - 18);
              if (next <= 0) {
                s.finished = true;
                setModal('lose');
              }
              return next;
            });
            setLogMsg(isAr ? 'احتك الهيكل بالشعاب المرجانية (-18 هيكل).' : 'Scraped coral reef (-18 Hull).');
          }
        }

        if (Math.hypot(s.ship.x - ch.goal.x, s.ship.y - ch.goal.y) < 42) {
          s.finished = true;
          setSailing(false);
          const nextScore = s.score + 400;
          const nextGold = s.gold + 100;
          setScore(nextScore);
          setGold(nextGold);
          const cur = progressRef.current;
          const completed = cur.completed.includes(ch.id) ? cur.completed : [...cur.completed, ch.id];
          updateRahmaniProgress({
            ...cur,
            completed,
            gold: nextGold,
            bestScore: Math.max(cur.bestScore, nextScore),
          });
          addXp(150);
          playSound('success');
          setModal('win');
        }
      }

      // ---- Render Sea Chart Canvas ----
      const seaGrad = ctx.createLinearGradient(0, 0, W, H);
      seaGrad.addColorStop(0, '#0f3f52');
      seaGrad.addColorStop(0.5, '#155469');
      seaGrad.addColorStop(1, '#0b2d3c');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 2;
      for (let y = 40; y < H; y += 54) {
        ctx.beginPath();
        for (let x = 280; x < 920; x += 28) {
          const wy = y + Math.sin(x * 0.02 + s.frame * 0.03 + y) * 5;
          if (x === 280) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }

      // Left Coastline
      ctx.fillStyle = '#e5d5b3';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(310, 0);
      ctx.bezierCurveTo(360, 180, 290, 320, 350, 480);
      ctx.bezierCurveTo(380, 600, 330, 690, 360, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#9e7d45';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Right Coastline
      ctx.fillStyle = '#e5d5b3';
      ctx.beginPath();
      ctx.moveTo(W, 0);
      ctx.lineTo(830, 0);
      ctx.bezierCurveTo(790, 170, 860, 340, 810, 500);
      ctx.bezierCurveTo(780, 620, 870, 690, 820, H);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ornate Compass Rose
      ctx.save();
      ctx.translate(765, 165);
      ctx.strokeStyle = 'rgba(210, 164, 68, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.fillStyle = i % 2 === 0 ? '#d2a444' : 'rgba(210,164,68,0.45)';
        ctx.beginPath();
        ctx.moveTo(0, -52);
        ctx.lineTo(7, 0);
        ctx.lineTo(0, -10);
        ctx.lineTo(-7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#fcca66';
      ctx.font = 'bold 14px "Red Hat Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('N', 0, -64);
      ctx.restore();

      // Hint dashed arc
      if (s.showHint) {
        ctx.strokeStyle = 'rgba(134, 239, 172, 0.78)';
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(s.ship.x, s.ship.y);
        ctx.quadraticCurveTo(540, 360, ch.goal.x, ch.goal.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // User plotted waypoints
      if (s.waypoints.length > 0) {
        ctx.strokeStyle = '#fcca66';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(s.ship.x, s.ship.y);
        s.waypoints.forEach((wp) => ctx.lineTo(wp.x, wp.y));
        ctx.stroke();
        ctx.setLineDash([]);
        s.waypoints.forEach((wp) => {
          ctx.fillStyle = '#fcca66';
          ctx.beginPath();
          ctx.arc(wp.x, wp.y, 6, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Coral reefs
      ch.reefs.forEach((rf) => {
        ctx.fillStyle = 'rgba(196, 108, 92, 0.55)';
        ctx.beginPath();
        ctx.arc(rf.x, rf.y, rf.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f3a48b';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Supply ports
      ch.supplies.forEach((sp) => {
        ctx.fillStyle = '#1b6b46';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fcca66';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Cairo, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isAr ? sp.nameAr : sp.nameEn, sp.x, sp.y - 28);
      });

      // Goal Port
      const pulse = 1 + Math.sin(s.frame * 0.08) * 0.12;
      ctx.save();
      ctx.translate(ch.goal.x, ch.goal.y);
      ctx.fillStyle = 'rgba(252, 202, 102, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 38 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d2a444';
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241a00';
      ctx.font = 'bold 12px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isAr ? 'الوجهة' : 'GOAL', 0, 4);
      ctx.restore();

      // Treasures
      s.treasures.forEach((t) => {
        if (t.taken) return;
        ctx.fillStyle = '#fcca66';
        ctx.fillRect(t.x - 10, t.y - 8, 20, 16);
        ctx.strokeStyle = '#5c3f00';
        ctx.lineWidth = 2;
        ctx.strokeRect(t.x - 10, t.y - 8, 20, 16);
      });

      // Storms
      s.storms.forEach((st) => {
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.rotate(s.frame * 0.04);
        ctx.fillStyle = 'rgba(28, 44, 62, 0.62)';
        ctx.beginPath();
        ctx.arc(0, 0, st.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(180, 220, 240, 0.65)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, st.r * 0.65, 0, Math.PI * 1.4);
        ctx.stroke();
        ctx.restore();
      });

      // Pirates
      s.pirates.forEach((p) => {
        ctx.fillStyle = '#7c1f25';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 16);
        ctx.lineTo(p.x + 14, p.y + 12);
        ctx.lineTo(p.x - 14, p.y + 12);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Animated sea glint sparkles
      for (let i = 0; i < 14; i++) {
        const sx = 390 + ((i * 97) % 410);
        const sy = 80 + ((i * 131) % 600);
        const a = 0.15 + Math.max(0, Math.sin(s.frame * 0.06 + i * 1.4)) * 0.45;
        ctx.fillStyle = `rgba(255, 248, 220, ${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Foam wake trail behind the dhow
      s.wake.forEach((wk) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, (wk.life / 36) * 0.55);
        ctx.strokeStyle = '#e0f7fa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wk.x, wk.y, wk.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Player Wooden Dhow
      ctx.save();
      ctx.translate(s.ship.x, s.ship.y);
      ctx.fillStyle = '#6b4226';
      ctx.beginPath();
      ctx.moveTo(-22, 4);
      ctx.quadraticCurveTo(0, 22, 24, 4);
      ctx.lineTo(18, -2);
      ctx.lineTo(-18, -2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d2a444';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = s.hasSails ? '#fcca66' : '#fdf9f1';
      ctx.beginPath();
      ctx.moveTo(-2, -30);
      ctx.lineTo(20, -2);
      ctx.lineTo(-8, -2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Floating gold popups
      s.popups.forEach((pp) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, pp.life / 20);
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0a222e';
        ctx.fillText(pp.text, pp.x + 1, pp.y + 1);
        ctx.fillStyle = '#fcca66';
        ctx.fillText(pp.text, pp.x, pp.y);
        ctx.restore();
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [tab, isAr, addXp, syncGold, updateRahmaniProgress]);

  return (
    <div className="min-h-screen bg-[#0c2430] text-white flex flex-col">
      {/* Header */}
      <header className="bg-[#0e2e3d] border-b border-accent/40 px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold cursor-pointer"
          >
            <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={15} />
            {isAr ? 'البوابة' : 'Portal'}
          </button>
          <div>
            <div className="font-display font-bold text-xl text-accent leading-none">
              {isAr ? 'رحّماني' : 'Rahmani'}
            </div>
            <div className="text-[11px] text-white/65">
              {isAr
                ? `${RAHMANI_CHAPTERS.length} رحلات بحرية و${RAHMANI_CHAPTERS.length * 2} ميناءً ساحلياً`
                : `${RAHMANI_CHAPTERS.length} Voyages & ${RAHMANI_CHAPTERS.length * 2} Coastal Ports`}
            </div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1.5">
          {(
            [
              { id: 'voyage', icon: 'sailing', ar: 'الرحلة', en: 'Voyage' },
              { id: 'charts', icon: 'explore', ar: 'الخرائط', en: 'Charts' },
              { id: 'almanac', icon: 'menu_book', ar: 'المرشد', en: 'Almanac' },
              { id: 'achievements', icon: 'shield', ar: 'الترقيات', en: 'Upgrades' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => {
                playSound('click');
                setTab(t.id);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                tab === t.id ? 'bg-accent text-[#241a00]' : 'text-white/80 hover:bg-white/10'
              }`}
            >
              <Icon name={t.icon} size={14} />
              {isAr ? t.ar : t.en}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              toggleSound();
              playSound('click');
            }}
            aria-label={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute audio') : (isAr ? 'تشغيل الصوت' : 'Enable audio')}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
          </button>
          <button
            onClick={toggleLang}
            className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
          >
            {isAr ? 'EN' : 'عربي'}
          </button>
          <button
            onClick={() => {
              playSound('click');
              setMobileMenuOpen(true);
            }}
            aria-label={isAr ? 'فتح القائمة' : 'Open menu'}
            className="md:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
          >
            <Icon name="menu" size={20} />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className={`w-72 max-w-[82vw] h-full bg-[#0e2e3d] border-accent/40 shadow-2xl p-5 flex flex-col gap-4 ${
              isAr ? 'ms-auto border-s animate-fade-up' : 'me-auto border-e animate-fade-up'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="font-display font-bold text-xl text-accent">
                {isAr ? 'رحّماني' : 'Rahmani'}
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label={isAr ? 'إغلاق القائمة' : 'Close menu'}
                className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <nav className="flex flex-col gap-2">
              {(
                [
                  { id: 'voyage', icon: 'sailing', ar: 'الرحلة', en: 'Voyage' },
                  { id: 'charts', icon: 'explore', ar: 'الخرائط', en: 'Charts' },
                  { id: 'almanac', icon: 'menu_book', ar: 'المرشد', en: 'Almanac' },
                  { id: 'achievements', icon: 'shield', ar: 'الترقيات', en: 'Upgrades' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    playSound('click');
                    setTab(t.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                    tab === t.id ? 'bg-accent text-[#241a00]' : 'text-white/85 bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Icon name={t.icon} size={18} />
                  <span>{isAr ? t.ar : t.en}</span>
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Telemetry Strip */}
      <div className="bg-[#091c26] border-b border-white/10 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="text-accent font-bold">
            {isAr ? `رحلة ${chapter.id}/${RAHMANI_CHAPTERS.length}` : `CH ${chapter.id}/${RAHMANI_CHAPTERS.length}`} •{' '}
            {isAr ? chapter.routeAr : chapter.routeEn}
          </span>
          <span className="flex items-center gap-1 text-emerald-200">
            <Icon name="shield" size={14} className="text-emerald-300" />
            {hull}/{computedMaxHull}
          </span>
          <span className="flex items-center gap-1 text-amber-200">
            <Icon name="bolt" size={14} className="text-amber-300" />
            {stamina}
          </span>
          <span className="flex items-center gap-1 text-sky-200">
            <Icon name="water_drop" size={14} className="text-sky-300" />
            {water}
          </span>
          <span className="flex items-center gap-1 text-accent font-bold">
            <Icon name="coins" size={14} />
            {gold}
          </span>
        </div>
        <div className="flex items-center gap-3 font-bold text-emerald-300">
          <span className="text-white/65 hidden sm:inline">
            {isAr ? `المكتملة: ${rahmaniProgress.completed.length}/${RAHMANI_CHAPTERS.length}` : `CHARTS ${rahmaniProgress.completed.length}/${RAHMANI_CHAPTERS.length}`}
          </span>
          <span>SCORE {score.toLocaleString()}</span>
        </div>
      </div>

      {/* Main Content */}
      {tab === 'charts' ? (
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-8 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-bold text-accent">
                {isAr ? 'خرائط الإبحار التاريخية' : 'Historical Sea Charts'}
              </h1>
              <p className="text-sm text-white/75 mt-1">
                {isAr
                  ? `${RAHMANI_CHAPTERS.length} رحلات بحرية موثقة عبر البحر الأحمر وبحر العرب وهرمز وزنجبار ومليبار وملقا.`
                  : `${RAHMANI_CHAPTERS.length} authentic crossings spanning the Red Sea, Arabian Sea, Hormuz, Zanzibar, Ceylon, and Malacca.`}
              </p>
            </div>
            <div className="font-mono text-xs text-emerald-300 tabular-nums">
              {rahmaniProgress.completed.length} / {RAHMANI_CHAPTERS.length} {isAr ? 'مكتملة' : 'COMPLETED'}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {RAHMANI_CHAPTERS.map((ch, idx) => {
              const done = rahmaniProgress.completed.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`animate-fade-up rounded-2xl bg-[#123140] border p-5 space-y-3 flex flex-col justify-between transition-all hover:border-accent ${
                    done ? 'border-emerald-400/70' : 'border-accent/40'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-accent font-bold">
                        {isAr ? ch.routeAr : ch.routeEn}
                      </span>
                      {done && (
                        <span className="flex items-center gap-1 text-emerald-300 font-bold">
                          <Icon name="check_circle" size={14} />
                          {isAr ? 'مكتملة' : 'Done'}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-2xl font-bold">
                      {isAr ? ch.nameAr : ch.nameEn}
                    </h2>
                    <div className="flex flex-wrap gap-2 text-[11px] text-white/75">
                      <span className="inline-flex items-center gap-1">
                        <Icon name="cyclone" size={13} className="text-sky-300" />
                        {isAr ? ch.windAr : ch.windEn}
                      </span>
                      <span>•</span>
                      <span>{isAr ? ch.difficultyAr : ch.difficultyEn}</span>
                    </div>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {isAr ? ch.storyAr : ch.storyEn}
                    </p>
                    <div className="text-[11px] text-emerald-200/90 flex flex-wrap gap-1.5 pt-1">
                      <Icon name="anchor" size={13} className="text-accent mt-0.5" />
                      <span>
                        {ch.supplies.map((sp) => (isAr ? sp.nameAr : sp.nameEn)).join(' • ')}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      playSound('click');
                      loadChapter(idx, true);
                      setTab('voyage');
                    }}
                    className="self-start px-5 py-2 rounded-xl bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs cursor-pointer"
                  >
                    {isAr ? 'اختر هذه الرحلة' : 'Select Chart'}
                  </button>
                </div>
              );
            })}
          </div>
        </main>
      ) : tab === 'almanac' ? (
        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-8 space-y-5">
          <div>
            <h1 className="font-display text-3xl font-bold text-accent">
              {isAr ? 'مرشد الملاحة الفلكية' : 'Navigator’s Almanac'}
            </h1>
            <p className="text-sm text-white/75 mt-1">
              {isAr
                ? 'أدوات النجوم والرياح الموسمية والموانئ التي اعتمد عليها رواد المحيط الهندي.'
                : 'Instruments, star lore, winds, and ports mastered by Indian Ocean navigators.'}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {RAHMANI_ALMANAC.map((item) => (
              <div
                key={item.titleEn}
                className="animate-fade-up rounded-2xl bg-[#123140] border border-accent/40 p-6 space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/50 flex items-center justify-center text-accent">
                    <Icon name={item.icon} size={20} />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-accent">
                    {isAr ? item.titleAr : item.titleEn}
                  </h3>
                </div>
                <p className="text-sm text-white/85 leading-relaxed">
                  {isAr ? item.descAr : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </main>
      ) : tab === 'achievements' ? (
        <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-bold text-accent">
                {isAr ? 'ترسانة وتجهيزات السفينة' : 'Shipyard Upgrades'}
              </h1>
              <p className="text-sm text-white/75 mt-1">
                {isAr
                  ? 'استثمر ذهب التجارة لتطوير الهيكل والشراع والإسطرلاب.'
                  : 'Invest salvaged trade gold in permanent hull, sail, crew, and astrolabe upgrades.'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black/30 border border-accent/50 font-mono text-sm font-bold text-accent tabular-nums">
              <Icon name="coins" size={16} />
              {gold}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {RAHMANI_UPGRADES.map((up) => {
              const owned = ownedUpgrades.includes(up.id);
              const canAfford = gold >= up.cost;
              return (
                <div
                  key={up.id}
                  className={`animate-fade-up rounded-2xl bg-[#123140] border p-6 space-y-3 flex flex-col justify-between ${
                    owned ? 'border-emerald-400/70' : 'border-accent/50'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-accent/20 border border-accent/50 flex items-center justify-center text-accent">
                        <Icon name={up.icon} size={22} />
                      </div>
                      {owned && (
                        <span className="flex items-center gap-1 text-xs font-bold text-emerald-300">
                          <Icon name="check_circle" size={15} />
                          {isAr ? 'مُثبّت' : 'Installed'}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-2xl font-bold">
                      {isAr ? up.titleAr : up.titleEn}
                    </h3>
                    <p className="text-sm text-white/80 leading-relaxed">
                      {isAr ? up.descAr : up.descEn}
                    </p>
                  </div>
                  <button
                    disabled={owned || !canAfford}
                    onClick={() => purchaseUpgrade(up.id, up.cost)}
                    className="self-start px-5 py-2.5 rounded-xl bg-accent disabled:opacity-45 text-[#241a00] font-bold text-xs cursor-pointer tabular-nums"
                  >
                    {owned
                      ? isAr
                        ? 'تم التطوير'
                        : 'Upgraded'
                      : isAr
                      ? `ترقية (${up.cost} ذهب)`
                      : `Upgrade (${up.cost}g)`}
                  </button>
                </div>
              );
            })}
          </div>
          {hasCrewUpgrade && (
            <div className="rounded-xl bg-emerald-900/30 border border-emerald-500/40 px-4 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
              <Icon name="check_circle" size={16} />
              <span>
                {isAr
                  ? 'طاقمك المجهز يمنحك انطلاقة كاملة في كل رحلة!'
                  : 'Your outfitted crew begins every crossing well-supplied.'}
              </span>
            </div>
          )}
        </main>
      ) : (
        <main className="flex-1 flex flex-col items-center justify-center p-3 sm:p-5 gap-3 relative">
          <div className="relative w-full max-w-[1280px] flex flex-col lg:block gap-3">
            <div className="relative w-full aspect-[1280/760] rounded-2xl overflow-hidden border border-accent/40 shadow-2xl bg-[#0c2330]">
              <canvas
                ref={canvasRef}
                width={W}
                height={H}
                onClick={handleCanvasClick}
                className={`w-full h-full block ${plotting ? 'cursor-crosshair' : 'cursor-default'}`}
              />
            </div>

            {/* Voyage Log: stacked below chart on mobile, floating overlay on desktop */}
            <aside className="w-full lg:w-60 lg:absolute lg:top-3 lg:start-3 bg-[#0c2330]/95 backdrop-blur-md border border-accent/50 rounded-xl p-3.5 space-y-3 shadow-xl animate-fade-up">
              <div className="flex items-center justify-between text-xs font-bold text-accent">
                <span className="flex items-center gap-1.5">
                  <Icon name="explore" size={14} />
                  {isAr ? 'سجل الرحّماني' : 'Voyage Log'}
                </span>
                <button
                  onClick={() => {
                    playSound('click');
                    setPlotting((p) => !p);
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                    plotting ? 'bg-accent text-[#241a00]' : 'bg-white/10 text-white'
                  }`}
                >
                  {plotting ? (isAr ? 'إنهاء الرسم' : 'Done') : isAr ? 'رسم المسار' : 'Plot Route'}
                </button>
              </div>
              <p className="text-xs lg:text-[11px] text-white/85 leading-relaxed">{logMsg}</p>

              <button
                onClick={() => {
                  playSound('click');
                  setSailing((s) => !s);
                }}
                className="w-full min-h-[44px] lg:min-h-[36px] py-2 rounded-lg bg-accent hover:bg-[#c39535] text-[#241a00] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform"
              >
                <Icon name={sailing ? 'pause' : 'play_arrow'} size={15} />
                {sailing
                  ? isAr
                    ? 'إيقاف الشراع'
                    : 'Furl Sails'
                  : isAr
                  ? 'ارفع الشراع وأبحر'
                  : 'Set Sail'}
              </button>

              {/* 4-Way Vector Helm */}
              <div className="grid grid-cols-3 gap-2 lg:gap-1.5 max-w-[240px] mx-auto lg:max-w-none">
                <div />
                <button
                  onClick={() => steer(0, -28)}
                  aria-label={isAr ? 'شمال' : 'North'}
                  className="min-h-[44px] lg:min-h-[32px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Icon name="arrow_upward" size={16} />
                </button>
                <div />
                <button
                  onClick={() => steer(-28, 0)}
                  aria-label={isAr ? 'غرب' : 'West'}
                  className="min-h-[44px] lg:min-h-[32px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Icon name="arrow_back" size={16} />
                </button>
                <button
                  onClick={handleAnchorRest}
                  title={isAr ? 'مرساة واستراحة' : 'Anchor & Rest'}
                  aria-label={isAr ? 'مرساة' : 'Anchor'}
                  className="min-h-[44px] lg:min-h-[32px] py-1.5 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Icon name="anchor" size={16} />
                </button>
                <button
                  onClick={() => steer(28, 0)}
                  aria-label={isAr ? 'شرق' : 'East'}
                  className="min-h-[44px] lg:min-h-[32px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Icon name="arrow_forward" size={16} />
                </button>
                <div />
                <button
                  onClick={() => steer(0, 28)}
                  aria-label={isAr ? 'جنوب' : 'South'}
                  className="min-h-[44px] lg:min-h-[32px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer active:scale-95"
                >
                  <Icon name="arrow_downward" size={16} />
                </button>
                <div />
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={handleUndo}
                  className="min-h-[40px] lg:min-h-[30px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] lg:text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Icon name="undo" size={13} />
                  {isAr ? 'تراجع' : 'Undo'}
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    setShowHint((h) => !h);
                  }}
                  className="min-h-[40px] lg:min-h-[30px] py-1.5 rounded-lg bg-accent/25 hover:bg-accent/40 text-accent text-[11px] lg:text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Icon name="lightbulb" size={13} />
                  {isAr ? 'تلميح' : 'Hint'}
                </button>
                <button
                  onClick={() => {
                    playSound('click');
                    loadChapter(chapterIdx, false);
                  }}
                  className="min-h-[40px] lg:min-h-[30px] py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] lg:text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Icon name="restart_alt" size={13} />
                  {isAr ? 'إعادة' : 'Reset'}
                </button>
              </div>
            </aside>

            {/* Modals */}
            {modal && (
              <div className="fixed lg:absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-[#123140] border-2 border-accent rounded-2xl max-w-md w-full p-6 space-y-4 text-center shadow-2xl animate-modal-pop max-h-[90vh] overflow-y-auto">
                  {modal === 'story' && (
                    <>
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-accent/20 border border-accent/50 flex items-center justify-center text-accent">
                        <Icon name="sailing" size={30} />
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {isAr ? chapter.nameAr : chapter.nameEn}
                      </h2>
                      <div className="text-xs font-mono text-accent">
                        {isAr ? chapter.routeAr : chapter.routeEn} • {isAr ? chapter.windAr : chapter.windEn}
                      </div>
                      <p className="text-sm text-white/85 leading-relaxed">
                        {isAr ? chapter.storyAr : chapter.storyEn}
                      </p>
                      <button
                        onClick={() => {
                          playSound('click');
                          setModal(null);
                        }}
                        className="px-6 py-2.5 rounded-xl bg-accent text-[#241a00] font-bold text-sm cursor-pointer"
                      >
                        {isAr ? 'ابدأ الرحلة' : 'Begin Voyage'}
                      </button>
                    </>
                  )}

                  {modal === 'supply' && (
                    <>
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-300">
                        <Icon name="anchor" size={30} />
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {activeSupply
                          ? isAr
                            ? activeSupply.nameAr
                            : activeSupply.nameEn
                          : isAr
                          ? 'ميناء التموين'
                          : 'Supply Station'}
                      </h2>
                      <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
                        <button
                          onClick={() => {
                            setStamina(100);
                            playSound('chime');
                            setModal(null);
                          }}
                          className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                        >
                          {isAr ? 'استراحة مجانية' : 'Rest Crew'}
                        </button>
                        <button
                          onClick={() => {
                            if (gold >= 30) {
                              syncGold((g) => g - 30);
                              setHull(computedMaxHull);
                              playSound('success');
                            }
                            setModal(null);
                          }}
                          className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                        >
                          {isAr ? 'إصلاح الهيكل (30ذ)' : 'Repair Hull (30g)'}
                        </button>
                        <button
                          onClick={() => {
                            if (gold >= 20) {
                              syncGold((g) => g - 20);
                              setWater(100);
                              playSound('chime');
                            }
                            setModal(null);
                          }}
                          className="py-2.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                        >
                          {isAr ? 'ماء عذب (20ذ)' : 'Refill Water (20g)'}
                        </button>
                        <button
                          onClick={() => {
                            syncGold((g) => g + 45);
                            playSound('coin');
                            setModal(null);
                          }}
                          className="py-2.5 rounded-xl bg-accent text-[#241a00] cursor-pointer"
                        >
                          {isAr ? 'تجارة سريعة (+45ذ)' : 'Trade Goods (+45g)'}
                        </button>
                      </div>
                    </>
                  )}

                  {modal === 'storm' && (
                    <>
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-300">
                        <Icon name="cyclone" size={30} />
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {isAr ? 'عاصفة موسمية!' : 'Monsoon Storm!'}
                      </h2>
                      <p className="text-sm text-white/80">
                        {isAr
                          ? 'اختر قرار الملاح لمواجهة الرياح العاتية.'
                          : 'Choose how your crew weathers the gale.'}
                      </p>
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => {
                            setHull((h) => Math.max(10, h - 15));
                            setScore((sc) => sc + 120);
                            playSound('hit');
                            setModal(null);
                          }}
                          className="px-4 py-2 rounded-xl bg-accent text-[#241a00] font-bold text-xs cursor-pointer"
                        >
                          {isAr ? 'شق العاصفة (-15 هيكل)' : 'Brave It (-15 Hull)'}
                        </button>
                        <button
                          onClick={() => {
                            setWater((w) => Math.max(10, w - 15));
                            playSound('click');
                            setModal(null);
                          }}
                          className="px-4 py-2 rounded-xl bg-white/10 text-white font-bold text-xs cursor-pointer"
                        >
                          {isAr ? 'التفاف (-15 ماء)' : 'Detour (-15 Water)'}
                        </button>
                      </div>
                    </>
                  )}

                  {modal === 'pirate' && (
                    <>
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-red-500/20 border border-red-400/50 flex items-center justify-center text-red-300">
                        <Icon name="warning" size={30} />
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {isAr ? 'دورية قراصنة!' : 'Pirate Patrol!'}
                      </h2>
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => {
                            syncGold((g) => g - 35);
                            playSound('click');
                            setModal(null);
                          }}
                          className="px-4 py-2 rounded-xl bg-accent text-[#241a00] font-bold text-xs cursor-pointer"
                        >
                          {isAr ? 'دفع جزية (-35 ذهب)' : 'Pay Toll (-35g)'}
                        </button>
                        <button
                          onClick={() => {
                            setHull((h) => Math.max(10, h - 22));
                            setScore((sc) => sc + 150);
                            playSound('hit');
                            setModal(null);
                          }}
                          className="px-4 py-2 rounded-xl bg-red-600 text-white font-bold text-xs cursor-pointer"
                        >
                          {isAr ? 'مناورة سريعة (-22 هيكل)' : 'Outrun (-22 Hull)'}
                        </button>
                      </div>
                    </>
                  )}

                  {modal === 'win' && (
                    <>
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-accent/20 border border-accent flex items-center justify-center text-accent">
                        <Icon name="emoji_events" size={34} />
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {isAr ? 'وصلت إلى الميناء بسلام!' : 'Safe Arrival in Port!'}
                      </h2>
                      <div className="font-mono text-sm text-emerald-300 tabular-nums">
                        +400 SCORE • +100 GOLD • +150 XP
                      </div>
                      <button
                        onClick={() => {
                          playSound('click');
                          loadChapter((chapterIdx + 1) % RAHMANI_CHAPTERS.length, true);
                        }}
                        className="px-6 py-2.5 rounded-xl bg-accent text-[#241a00] font-bold text-sm cursor-pointer"
                      >
                        {chapterIdx + 1 < RAHMANI_CHAPTERS.length
                          ? isAr
                            ? 'الرحلة التالية'
                            : 'Next Voyage'
                          : isAr
                          ? 'إعادة من البداية'
                          : 'Sail Again'}
                      </button>
                    </>
                  )}

                  {modal === 'lose' && (
                    <>
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-red-500/20 border border-red-400 flex items-center justify-center text-red-300">
                        <Icon name="sailing" size={32} />
                      </div>
                      <h2 className="font-display text-2xl font-bold">
                        {isAr ? 'تحطم هيكل المركب' : 'Shipwrecked'}
                      </h2>
                      <button
                        onClick={() => {
                          playSound('click');
                          loadChapter(chapterIdx, false);
                        }}
                        className="px-6 py-2.5 rounded-xl bg-accent text-[#241a00] font-bold text-sm cursor-pointer"
                      >
                        {isAr ? 'إعادة المحاولة' : 'Retry Voyage'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      )}
    </div>
  );
};
