import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { AlMizanHeader } from '../components/AlMizanHeader';
import { AlMizanArt } from '../components/AlMizanArt';
import { Icon } from '../components/Icon';
import { playSound } from '../utils/sound';
import {
  AL_MIZAN_CHAPTERS,
  AL_MIZAN_ADVENTURES,
  MizanCard,
} from '../data/alMizanData';
import {
  AdventureOutcome,
  PreparedAdventureChoice,
  applyAdventureOutcome,
  resolveAdventureChoices,
} from '../utils/alMizanRules';

export const AlMizan: React.FC = () => {
  const { lang, routeParams, alMizanProgress, updateAlMizanProgress, addXp } = useApp();
  const isAr = lang === 'ar';

  const paramCh = Number(routeParams.get('chapter'));
  const initialIdx =
    paramCh >= 1 && paramCh <= AL_MIZAN_CHAPTERS.length ? paramCh - 1 : 0;

  const [chapterIdx, setChapterIdx] = useState(initialIdx);
  const chapter = AL_MIZAN_CHAPTERS[chapterIdx];

  const [slots, setSlots] = useState<(MizanCard | null)[]>([null, null, null, null, null]);
  const [hand, setHand] = useState<MizanCard[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null);
  const [historianMode, setHistorianMode] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [streak, setStreak] = useState(alMizanProgress.streak || 0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [advTriggered, setAdvTriggered] = useState(false);
  const [advSeed, setAdvSeed] = useState(0);
  const [advOutcome, setAdvOutcome] = useState<AdventureOutcome | null>(null);
  const [modal, setModal] = useState<'story' | 'adventure' | 'lore' | 'win' | null>('story');
  const [loreCard, setLoreCard] = useState<MizanCard | null>(null);
  const [lastEarned, setLastEarned] = useState({ xp: 300, stars: 2 });

  const loadChapter = useCallback((idx: number, showStory = true) => {
    const ch = AL_MIZAN_CHAPTERS[idx];
    const sorted = [...ch.cards].sort((a, b) => a.year - b.year);
    const nextSlots: (MizanCard | null)[] = sorted.map((c) => (c.prePlaced ? c : null));
    const nextHand = ch.cards.filter((c) => !c.prePlaced);
    setChapterIdx(idx);
    setSlots(nextSlots);
    setHand(nextHand);
    setSelectedCardId(nextHand[0]?.id ?? null);
    setElapsed(0);
    setChecked(false);
    setAdvTriggered(false);
    setAdvOutcome(null);
    setFeedback(null);
    setModal(showStory ? 'story' : null);
  }, []);

  useEffect(() => {
    const p = Number(routeParams.get('chapter'));
    const idx = p >= 1 && p <= AL_MIZAN_CHAPTERS.length ? p - 1 : chapterIdx;
    loadChapter(idx, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeParams.toString()]);

  useEffect(() => {
    if (modal === 'win') return;
    const id = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [modal]);

  const sortedYears = [...chapter.cards].sort((a, b) => a.year - b.year).map((c) => c.id);
  const placedCount = slots.filter(Boolean).length;

  const placeCardIntoSlot = (cardId: number, slotIdx: number) => {
    const existing = slots[slotIdx];
    if (existing?.prePlaced) return;

    const fromHand = hand.find((c) => c.id === cardId);
    const fromSlotIdx = slots.findIndex((c) => c?.id === cardId);
    if (!fromHand && fromSlotIdx === -1) return;

    const cardObj = fromHand || slots[fromSlotIdx]!;
    const nextSlots = [...slots];
    let nextHand = [...hand];

    if (fromHand) {
      nextHand = nextHand.filter((c) => c.id !== cardId);
      if (existing) nextHand.push(existing);
      nextSlots[slotIdx] = cardObj;
    } else if (fromSlotIdx !== -1 && fromSlotIdx !== slotIdx) {
      nextSlots[slotIdx] = cardObj;
      nextSlots[fromSlotIdx] = existing || null;
    }

    setSlots(nextSlots);
    setHand(nextHand);
    setSelectedCardId(nextHand[0]?.id ?? null);
    setChecked(false);
    setFeedback(null);
    playSound('click');

    const newPlaced = nextSlots.filter(Boolean).length;
    if (newPlaced >= 4 && !advTriggered) {
      setAdvTriggered(true);
      setAdvOutcome(null);
      setAdvSeed(Math.floor(Math.random() * 1000));
      playSound('chime');
      setModal('adventure');
    }
  };

  const removeFromSlot = (slotIdx: number) => {
    const card = slots[slotIdx];
    if (!card || card.prePlaced) return;
    const nextSlots = [...slots];
    nextSlots[slotIdx] = null;
    setSlots(nextSlots);
    setHand((h) => [...h, card]);
    setSelectedCardId(card.id);
    setChecked(false);
  };

  const checkTimeline = useCallback(() => {
    if (slots.some((s) => !s)) {
      setFeedback(isAr ? 'ضع جميع البطاقات الخمس في خط الزمن أولاً.' : 'Place all 5 cards onto the timeline first.');
      return;
    }
    setChecked(true);
    const allCorrect = slots.every((s, idx) => s && s.id === sortedYears[idx]);
    if (allCorrect) {
      const nextStreak = streak + 1;
      const mult = historianMode ? 1.5 : 1;
      const bonus = historianMode ? 250 : 0;
      const earned = Math.round((300 + bonus) * mult);
      setStreak(nextStreak);
      const starsEarned = historianMode ? 3 : 2;
      setLastEarned({ xp: earned, stars: starsEarned });
      const nextStars = {
        ...alMizanProgress.stars,
        [chapter.id]: Math.max(alMizanProgress.stars[chapter.id] || 0, starsEarned),
      };
      updateAlMizanProgress({
        score: alMizanProgress.score + earned,
        streak: nextStreak,
        stars: nextStars,
      });
      addXp(earned);
      playSound('success');
      setModal('win');
    } else {
      setStreak(0);
      playSound('error');
      setFeedback(
        isAr
          ? 'بعض البطاقات في غير موضعها الزمني. انقر لإزالتها وأعد الترتيب!'
          : 'Some cards are out of order. Click misplaced cards to return and reorder.'
      );
    }
  }, [slots, sortedYears, streak, historianMode, alMizanProgress, chapter.id, updateAlMizanProgress, addXp, isAr]);

  const handleHint = () => {
    if (historianMode) {
      setFeedback(isAr ? 'التلميحات معطلة في وضع المؤرخ (+50% نقاط).' : 'Hints are disabled in Historian Mode (+50% XP).');
      return;
    }
    const wrongIdx = slots.findIndex((s, i) => !s || s.id !== sortedYears[i]);
    if (wrongIdx === -1) return;
    const neededId = sortedYears[wrongIdx];
    placeCardIntoSlot(neededId, wrongIdx);
    setFeedback(isAr ? 'تم وضع إحدى البطاقات في مكانها التاريخي الصحيح!' : 'Placed one milestone in its correct historical slot!');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modal) return;
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        if (hand[idx]) setSelectedCardId(hand[idx].id);
      } else if (e.key === 'Enter') {
        checkTimeline();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hand, modal, checkTimeline]);

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');
  const adv = AL_MIZAN_ADVENTURES[chapter.adv];
  const advChoices: PreparedAdventureChoice[] = resolveAdventureChoices(adv.choices, advSeed);

  const handleAdventureChoice = (choice: PreparedAdventureChoice) => {
    const outcome = applyAdventureOutcome({ score: alMizanProgress.score, streak }, choice);
    updateAlMizanProgress({
      ...alMizanProgress,
      score: outcome.nextScore,
      streak: outcome.nextStreak,
    });
    setStreak(outcome.nextStreak);
    addXp(outcome.xpDelta);
    setAdvOutcome(outcome);
    playSound(outcome.isCorrect ? 'success' : 'error');
  };

  return (
    <div className="min-h-screen bg-[#f4efe3] text-[#1c1c17] flex flex-col">
      <AlMizanHeader
        active="play"
        extraSettings={() => (
          <button
            onClick={() => {
              playSound('click');
              setHistorianMode((m) => !m);
            }}
            className={`w-full px-3 py-2 rounded-xl text-xs font-bold border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
              historianMode
                ? 'bg-accent text-[#241a00] border-accent'
                : 'bg-white/10 text-emerald-50 border-white/20 hover:bg-white/15'
            }`}
          >
            <span>{isAr ? 'وضع المؤرخ (+50%)' : 'Historian Mode (+50%)'}</span>
            <Icon name={historianMode ? 'check_circle' : 'radio_button_unchecked'} size={16} />
          </button>
        )}
      />

      {/* Sub-header Telemetry */}
      <div className="bg-[#124d38] text-white border-b border-accent/30 px-4 sm:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setModal('story')}
              className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Icon name="auto_stories" size={14} className="text-accent" />
              {isAr ? chapter.titleAr : chapter.titleEn}
            </button>
            <span className="font-mono text-emerald-200 tabular-nums">{chapter.era}</span>
            {historianMode && (
              <span className="px-2 py-0.5 rounded-md bg-accent/20 text-accent font-bold border border-accent/40">
                {isAr ? 'وضع المؤرخ' : 'Historian'}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums max-w-full">
            <span className="inline-flex items-center gap-1 text-amber-200">
              <Icon name="flame" size={14} className="text-accent" />×{Math.min(3, Math.max(1, streak))}
            </span>
            <span>{placedCount} / 5</span>
            <span className="text-accent font-bold">
              {mm}:{ss}
            </span>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Rotating Did You Know Fact Strip */}
        <div className="rounded-xl bg-[#0e3f2d]/10 border border-[#0e3f2d]/25 px-4 py-3 flex items-center gap-3 text-sm animate-fade-up">
          <Icon name="lightbulb" size={18} className="text-[#0e3f2d] shrink-0" />
          <p>
            <strong className="text-[#0e3f2d] me-1.5">
              {isAr ? 'هل تعلم؟' : 'Did you know?'}
            </strong>
            {isAr ? chapter.factAr : chapter.factEn}
          </p>
        </div>

        {/* Hand Cards Grid */}
        <section className="space-y-3 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-[#0e3f2d]">
              {isAr ? 'بطاقات الاكتشافات (اسحب أو انقر لاختيار البطاقة)' : 'Discovery Cards (Drag or Click to Place)'}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleHint}
                className="px-3.5 py-2 rounded-xl bg-white border border-light-outline-variant hover:border-accent text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Icon name="tips_and_updates" size={15} className="text-light-secondary" />
                {isAr ? 'تلميح' : 'Hint'}
              </button>
              <button
                onClick={checkTimeline}
                className="px-5 py-2 rounded-xl bg-[#0e3f2d] hover:bg-[#155a41] text-accent font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Icon name="check_circle" size={15} />
                {isAr ? 'تحقق من الترتيب' : 'Check Timeline'}
              </button>
            </div>
          </div>

          {feedback && (
            <div className="rounded-xl bg-amber-50 border border-accent px-4 py-2 text-xs font-bold text-[#5c3f00]">
              {feedback}
            </div>
          )}

          {hand.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#0e3f2d]/25 bg-white/50 p-6 text-center text-sm text-[#0e3f2d] font-semibold">
              {isAr
                ? 'تم وضع جميع البطاقات على خط الزمن! اضغط «تحقق من الترتيب».'
                : 'All cards placed on the timeline! Click "Check Timeline" to verify.'}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {hand.map((card) => {
                const isSelected = selectedCardId === card.id;
                return (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', String(card.id))}
                    onClick={() => setSelectedCardId(card.id)}
                    className={`group rounded-2xl p-3.5 sm:p-4 border-2 bg-white flex items-center gap-3.5 cursor-pointer transition-all duration-200 active:scale-[0.98] shadow-sm hover:shadow-md ${
                      isSelected
                        ? 'border-accent ring-2 ring-accent/35 -translate-y-0.5 shadow-md'
                        : 'border-light-outline-variant hover:border-accent'
                    }`}
                  >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-accent/40 bg-[#123140]">
                      <AlMizanArt kind={card.art} compact />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display font-bold text-lg text-[#0e3f2d] truncate">
                        {isAr ? card.ar : card.en}
                      </div>
                      <div className="text-xs text-light-on-surface-variant truncate">
                        {isAr ? card.subAr : card.subEn}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLoreCard(card);
                          setModal('lore');
                        }}
                        className="mt-1.5 text-[11px] font-bold text-light-secondary hover:underline cursor-pointer"
                      >
                        {isAr ? 'قصة البطاقة' : 'Read Lore'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Timeline Axis & 5 Drop Slots */}
        <section className="rounded-2xl bg-white border-2 border-[#0e3f2d]/20 p-4 sm:p-6 shadow-md space-y-5 animate-fade-up" style={{ animationDelay: '120ms' }}>
          {/* Era Marker Rail */}
          <div className="hidden sm:grid grid-cols-5 gap-3 text-center">
            {chapter.markers.map((mk) => (
              <div key={mk} className="font-mono text-xs font-bold text-[#0e3f2d]/70">
                {mk}
              </div>
            ))}
          </div>

          <div className="relative">
            <div className="hidden sm:block h-1 bg-gradient-to-r from-[#0e3f2d] via-accent to-[#0e3f2d] rounded-full mb-5" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {slots.map((card, idx) => {
                const isCorrect = checked && card && card.id === sortedYears[idx];
                const isWrong = checked && card && card.id !== sortedYears[idx];
                return (
                  <div
                    key={idx}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const cid = Number(e.dataTransfer.getData('text/plain'));
                      if (cid) placeCardIntoSlot(cid, idx);
                    }}
                    onClick={() => {
                      if (!card && selectedCardId !== null) {
                        placeCardIntoSlot(selectedCardId, idx);
                      } else if (card && !card.prePlaced) {
                        removeFromSlot(idx);
                      } else if (card?.prePlaced) {
                        setLoreCard(card);
                        setModal('lore');
                      }
                    }}
                    className={`group min-h-[210px] rounded-2xl border-2 p-3 flex flex-col justify-between transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                      isCorrect
                        ? 'border-emerald-500 bg-emerald-50 animate-match-pop'
                        : isWrong
                        ? 'border-red-500 bg-red-50'
                        : card?.prePlaced
                        ? 'border-[#0e3f2d] bg-[#eef5f1]'
                        : card
                        ? 'border-accent bg-[#fdf9f1]'
                        : 'border-dashed border-light-outline hover:border-accent bg-[#f8f5ed]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono font-bold">
                      <span className="w-6 h-6 rounded-full bg-[#0e3f2d] text-accent flex items-center justify-center">
                        {idx + 1}
                      </span>
                      {card?.prePlaced && (
                        <span className="text-[#0e3f2d]">{card.yearStr}</span>
                      )}
                      {isCorrect && (
                        <Icon name="check_circle" size={18} className="text-emerald-600" />
                      )}
                      {isWrong && (
                        <Icon name="error" size={18} className="text-red-600" />
                      )}
                    </div>

                    {card ? (
                      <div className="my-2 flex-1 flex flex-col items-center justify-center text-center gap-2 animate-match-pop">
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border border-accent/40 shadow-sm bg-[#123140]">
                          <AlMizanArt kind={card.art} compact />
                        </div>
                        <div className="font-display font-bold text-base leading-snug text-[#0e3f2d]">
                          {isAr ? card.ar : card.en}
                        </div>
                        <div className="text-[11px] text-light-on-surface-variant">
                          {card.prePlaced
                            ? isAr
                              ? 'نقطة ارتكاز ثابتة'
                              : 'Anchor Card'
                            : isAr
                            ? 'انقر للإرجاع'
                            : 'Click to return'}
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-light-outline gap-1.5">
                        <Icon name="add_circle_outline" size={28} className="opacity-55" />
                        <span>{isAr ? 'أسقط البطاقة هنا' : 'Drop or Click to Place'}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Modals */}
      {modal && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden"
          onClick={() => modal === 'lore' && setModal(null)}
        >
          {modal === 'win' && (
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
              {Array.from({ length: 28 }).map((_, i) => (
                <span
                  key={i}
                  className="absolute top-0 rounded-sm"
                  style={{
                    left: `${(i * 3.6 + 2) % 98}%`,
                    width: i % 2 === 0 ? '9px' : '6px',
                    height: i % 3 === 0 ? '14px' : '8px',
                    backgroundColor: ['#d2a444', '#fcca66', '#10b981', '#0e3f2d', '#38bdf8'][i % 5],
                    animation: `mizanConfetti ${1.9 + (i % 5) * 0.25}s ease-in infinite`,
                    animationDelay: `${(i % 7) * 0.14}s`,
                  }}
                />
              ))}
              <style>{`@keyframes mizanConfetti { 0% { transform: translateY(-20px) rotate(0deg); opacity: 1; } 100% { transform: translateY(100vh) rotate(680deg); opacity: 0; } }`}</style>
            </div>
          )}
          <div
            className="relative z-10 bg-white rounded-2xl border-2 border-accent max-w-md w-full p-6 space-y-4 text-center shadow-2xl animate-modal-pop max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {modal === 'story' && (
              <>
                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0e3f2d]/10 border border-[#0e3f2d]/20 flex items-center justify-center text-[#0e3f2d]">
                  <Icon name={chapter.icon} size={32} />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0e3f2d]">
                  {isAr ? chapter.titleAr : chapter.titleEn}
                </h2>
                <p className="text-sm text-light-on-surface-variant leading-relaxed">
                  {isAr ? chapter.storyAr : chapter.storyEn}
                </p>
                <button
                  onClick={() => {
                    playSound('click');
                    setModal(null);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#0e3f2d] text-accent font-bold text-sm cursor-pointer"
                >
                  {isAr ? 'ابدأ الترتيب' : 'Begin Chapter'}
                </button>
              </>
            )}

            {modal === 'adventure' && (
              <>
                <div
                  className={`w-16 h-16 mx-auto rounded-2xl border flex items-center justify-center ${
                    advOutcome
                      ? advOutcome.isCorrect
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-600'
                        : 'bg-red-50 border-red-400 text-red-600'
                      : 'bg-accent/15 border-accent/40 text-accent'
                  }`}
                >
                  <Icon
                    name={advOutcome ? (advOutcome.isCorrect ? 'check_circle' : 'error') : adv.icon}
                    size={32}
                  />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0e3f2d]">
                  {advOutcome
                    ? advOutcome.isCorrect
                      ? isAr
                        ? 'قرار صائب!'
                        : 'Wise Decision!'
                      : isAr
                      ? 'قرار خاطئ!'
                      : 'Costly Mistake!'
                    : isAr
                    ? adv.titleAr
                    : adv.titleEn}
                </h2>
                {!advOutcome ? (
                  <>
                    <p className="text-sm text-light-on-surface-variant">
                      {isAr ? adv.descAr : adv.descEn}
                    </p>
                    <p className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
                      {isAr
                        ? 'اختر بحذر — القرار الخاطئ قد يكلّفك نقاطاً ويكسر السلسلة!'
                        : 'Choose carefully — a wrong decision costs XP and resets your streak!'}
                    </p>
                    <div className="space-y-2">
                      {advChoices.map((ch) => (
                        <button
                          key={ch.id}
                          onClick={() => handleAdventureChoice(ch)}
                          className="w-full py-3 px-4 rounded-xl bg-[#0e3f2d] hover:bg-[#155a41] text-white font-bold text-xs cursor-pointer transition-colors"
                        >
                          {isAr ? ch.labelAr : ch.labelEn}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <div
                      className={`rounded-xl border p-4 space-y-1.5 ${
                        advOutcome.isCorrect
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border-red-200 text-red-800'
                      }`}
                    >
                      <div className="font-mono text-2xl font-extrabold tabular-nums">
                        {advOutcome.xpDelta > 0 ? `+${advOutcome.xpDelta}` : advOutcome.xpDelta} XP
                      </div>
                      <div className="text-xs font-bold">
                        {advOutcome.isCorrect
                          ? isAr
                            ? `أحسنت! ارتفعت سلسلتك (+${advOutcome.streakGain}).`
                            : `Well judged! Your streak increased (+${advOutcome.streakGain}).`
                          : isAr
                          ? 'خسرت نقاطاً وانقطعت سلسلتك بسبب هذا القرار.'
                          : 'You lost XP and your streak was reset by this decision.'}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        playSound('click');
                        setAdvOutcome(null);
                        setModal(null);
                      }}
                      className="px-6 py-2.5 rounded-xl bg-[#0e3f2d] text-accent font-bold text-sm cursor-pointer"
                    >
                      {isAr ? 'متابعة' : 'Continue'}
                    </button>
                  </>
                )}
              </>
            )}

            {modal === 'lore' && loreCard && (
              <>
                <div className="w-44 h-44 sm:w-52 sm:h-52 mx-auto rounded-2xl overflow-hidden border-2 border-accent shadow-md bg-[#123140]">
                  <AlMizanArt kind={loreCard.art} />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#0e3f2d]">
                  {isAr ? loreCard.ar : loreCard.en}
                </h2>
                <p className="text-sm text-light-on-surface-variant leading-relaxed">
                  {isAr ? loreCard.loreAr : loreCard.loreEn}
                </p>
                <div className="rounded-xl bg-[#eef5f1] p-3 text-xs text-[#0e3f2d] font-semibold">
                  {isAr ? loreCard.factAr : loreCard.factEn}
                </div>
                <button
                  onClick={() => setModal(null)}
                  className="px-6 py-2 rounded-xl bg-[#0e3f2d] text-accent font-bold text-xs cursor-pointer"
                >
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
              </>
            )}

            {modal === 'win' && (
              <>
                <div className="w-16 h-16 mx-auto rounded-2xl bg-accent/15 border border-accent flex items-center justify-center text-accent">
                  <Icon name="emoji_events" size={34} />
                </div>
                <h2 className="font-display text-3xl font-bold text-[#0e3f2d]">
                  {isAr ? 'ترتيب تاريخي متقن!' : 'Timeline Mastered!'}
                </h2>
                <div className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
                  {lastEarned.stars} ★ • +{lastEarned.xp} XP
                </div>
                <button
                  onClick={() => {
                    playSound('click');
                    loadChapter((chapterIdx + 1) % AL_MIZAN_CHAPTERS.length, true);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#0e3f2d] text-accent font-bold text-sm cursor-pointer"
                >
                  {chapterIdx + 1 < AL_MIZAN_CHAPTERS.length
                    ? isAr
                      ? 'الفصل التالي'
                      : 'Next Chapter'
                    : isAr
                    ? 'إعادة الرحلة'
                    : 'Play Again'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
