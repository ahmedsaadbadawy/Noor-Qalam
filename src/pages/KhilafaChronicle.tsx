import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { KhilafaComicPlate } from '../components/KhilafaComicPlate';
import { ScientificDiscoveryLab } from '../components/ScientificDiscoveryLab';
import {
  KHILAFA_BRANCHES,
  KHILAFA_CHAPTERS,
  KHILAFA_ENCYCLOPEDIA,
  type KhilafaEncyclopediaItem,
} from '../data/khilafaData';
import {
  type KhilafaBranchId,
  type PanelAnnotation,
  makeAnnotationKey,
  resolveSwipeDirection,
  clampIndex,
  upsertAnnotation,
  removeAnnotation,
  countAnnotationsForChapter,
} from '../utils/khilafaRules';
import { playSound } from '../utils/sound';

const STORAGE_ANNOTATIONS_KEY = 'khilafaAnnotations';
const STORAGE_COMPLETED_KEY = 'khilafaCompleted';
const STORAGE_FAVORITES_KEY = 'khilafaFavorites_v1';

type EncFilter = 'all' | KhilafaEncyclopediaItem['category'];
type WorkspaceTab = 'comic' | 'lab' | 'bio' | 'timeline' | 'quiz';
type CaptionMode = 'cinema' | 'split' | 'clean';

function loadAnnotations(): Record<string, PanelAnnotation> {
  try {
    const raw = localStorage.getItem(STORAGE_ANNOTATIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const KhilafaChronicle: React.FC = () => {
  const { lang, toggleLang, soundEnabled, toggleSound, navigate, addXp, globalXp } = useApp();
  const isAr = lang === 'ar';

  const [branchId, setBranchId] = useState<KhilafaBranchId>('rashidun');
  const [chapterId, setChapterId] = useState<string>(KHILAFA_CHAPTERS[0].id);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('comic');
  const [bioTabId, setBioTabId] = useState<string>(KHILAFA_CHAPTERS[0].bioTabs[0].id);
  const [timelineIdx, setTimelineIdx] = useState<number>(0);

  // Comic stage controls
  const [viewMode, setViewMode] = useState<'reader' | 'grid'>('reader');
  const [captionMode, setCaptionMode] = useState<CaptionMode>('split');
  const [panelIndex, setPanelIndex] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [autoProgress, setAutoProgress] = useState<number>(0);
  const [readingMode, setReadingMode] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [zoomed, setZoomed] = useState<boolean>(false);

  // Persisted notes, favorites & completed chapters
  const [annotations, setAnnotations] = useState<Record<string, PanelAnnotation>>(loadAnnotations);
  const [favorites, setFavorites] = useState<string[]>(() => loadStringArray(STORAGE_FAVORITES_KEY));
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadStringArray(STORAGE_COMPLETED_KEY));

  const [noteDraft, setNoteDraft] = useState<string>('');
  const [noteEditorOpen, setNoteEditorOpen] = useState<boolean>(false);
  const [notesDrawerOpen, setNotesDrawerOpen] = useState<boolean>(false);
  const [drawerTab, setDrawerTab] = useState<'notes' | 'favorites'>('notes');
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  // Encyclopedia search & filter
  const [encSearch, setEncSearch] = useState<string>('');
  const [encFilter, setEncFilter] = useState<EncFilter>('all');

  // Swipe tracking
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipeTrackRef = useRef<HTMLDivElement | null>(null);
  const lightboxTrackRef = useRef<HTMLDivElement | null>(null);

  const branchChapters = useMemo(
    () => KHILAFA_CHAPTERS.filter((c) => c.branchId === branchId),
    [branchId]
  );

  const activeChapter = useMemo(
    () => KHILAFA_CHAPTERS.find((c) => c.id === chapterId) ?? KHILAFA_CHAPTERS[0],
    [chapterId]
  );

  const activeBioTab = useMemo(
    () => activeChapter.bioTabs.find((t) => t.id === bioTabId) ?? activeChapter.bioTabs[0],
    [activeChapter, bioTabId]
  );

  const safePanelIdx = clampIndex(panelIndex, activeChapter.panels.length);
  const activePanel = activeChapter.panels[safePanelIdx];
  const activeAnnKey = makeAnnotationKey(activeChapter.id, safePanelIdx);
  const activeSavedNote = annotations[activeAnnKey]?.note ?? '';
  const isPanelFav = favorites.includes(activeAnnKey);
  const totalNotesCount = Object.values(annotations).filter((a) => a.note.trim().length > 0).length;
  const safeTimelineIdx = clampIndex(timelineIdx, activeChapter.timeline.length);
  const activeMilestone = activeChapter.timeline[safeTimelineIdx];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANNOTATIONS_KEY, JSON.stringify(annotations));
    } catch {
      // ignore
    }
  }, [annotations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    setNoteDraft(activeSavedNote);
  }, [activeAnnKey, activeSavedNote]);

  // Respect prefers-reduced-motion for auto-play
  useEffect(() => {
    if (!autoPlay || workspaceTab !== 'comic' || viewMode !== 'reader' || lightboxOpen || noteEditorOpen) {
      setAutoProgress(0);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setAutoPlay(false);
      return;
    }

    const durationMs = 5500;
    const tickMs = 100;
    let elapsed = 0;
    const id = window.setInterval(() => {
      elapsed += tickMs;
      setAutoProgress(Math.min(100, (elapsed / durationMs) * 100));
      if (elapsed >= durationMs) {
        elapsed = 0;
        setAutoProgress(0);
        setPanelIndex((prev) => (prev + 1) % activeChapter.panels.length);
      }
    }, tickMs);
    return () => window.clearInterval(id);
  }, [autoPlay, workspaceTab, viewMode, lightboxOpen, noteEditorOpen, activeChapter.panels.length]);

  const selectChapter = useCallback((nextId: string, nextTab?: WorkspaceTab) => {
    const target = KHILAFA_CHAPTERS.find((c) => c.id === nextId);
    if (!target) return;
    playSound('click');
    setBranchId(target.branchId);
    setChapterId(target.id);
    setBioTabId(target.bioTabs[0].id);
    setPanelIndex(0);
    setTimelineIdx(0);
    setSelectedAnswer(null);
    setZoomed(false);
    setAutoPlay(false);
    setNoteEditorOpen(false);
    setWorkspaceTab(nextTab ?? (target.id === 'shaarawi-quran-science' ? 'lab' : 'comic'));
  }, []);

  const selectBranch = useCallback((nextBranch: KhilafaBranchId) => {
    playSound('click');
    setBranchId(nextBranch);
    setAutoPlay(false);
    if (nextBranch !== 'encyclopedia') {
      const first = KHILAFA_CHAPTERS.find((c) => c.branchId === nextBranch);
      if (first) {
        setChapterId(first.id);
        setBioTabId(first.bioTabs[0].id);
        setPanelIndex(0);
        setTimelineIdx(0);
        setSelectedAnswer(null);
        setNoteEditorOpen(false);
        setWorkspaceTab('comic');
      }
    }
  }, []);

  const stepPanel = useCallback(
    (delta: number) => {
      setAutoPlay(false);
      setPanelIndex((prev) => {
        const next = clampIndex(prev + delta, activeChapter.panels.length);
        if (next !== prev) playSound('click');
        return next;
      });
      setZoomed(false);
    },
    [activeChapter.panels.length]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
          setZoomed(false);
        } else if (notesDrawerOpen) {
          setNotesDrawerOpen(false);
        }
        return;
      }
      if (branchId === 'encyclopedia') return;
      if ((workspaceTab === 'comic' && viewMode === 'reader') || lightboxOpen) {
        if (e.key === 'ArrowLeft') stepPanel(isAr ? 1 : -1);
        else if (e.key === 'ArrowRight') stepPanel(isAr ? -1 : 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [branchId, isAr, lightboxOpen, notesDrawerOpen, stepPanel, viewMode, workspaceTab]);

  const applySwipeTransform = useCallback((offset: number, instant: boolean) => {
    for (const el of [swipeTrackRef.current, lightboxTrackRef.current]) {
      if (!el) continue;
      if (instant) {
        el.style.transition = 'none';
        el.style.willChange = 'transform';
        el.style.transform = `translate3d(${offset}px, 0, 0)`;
      } else {
        el.style.transition = 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)';
        el.style.transform = zoomed ? 'scale(1.45)' : '';
        el.style.willChange = '';
      }
    }
  }, [zoomed]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoomed) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    applySwipeTransform(0, true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!swipeStartRef.current || zoomed) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      applySwipeTransform(Math.max(-95, Math.min(95, dx * 0.48)), true);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    const dir = resolveSwipeDirection(dx, dy, isAr, 42);
    swipeStartRef.current = null;
    applySwipeTransform(0, false);
    if (dir === 'next') stepPanel(1);
    if (dir === 'prev') stepPanel(-1);
  };

  const saveCurrentNote = () => {
    playSound('save');
    setAnnotations((prev) => upsertAnnotation(prev, activeChapter.id, safePanelIdx, noteDraft));
    setNoteEditorOpen(false);
  };

  const deleteCurrentNote = () => {
    playSound('click');
    setAnnotations((prev) => removeAnnotation(prev, activeChapter.id, safePanelIdx));
    setNoteDraft('');
    setNoteEditorOpen(false);
  };

  const toggleFavoritePanel = () => {
    playSound(isPanelFav ? 'click' : 'success');
    setFavorites((prev) =>
      prev.includes(activeAnnKey) ? prev.filter((k) => k !== activeAnnKey) : [activeAnnKey, ...prev]
    );
  };

  const handleQuizAnswer = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    if (idx === activeChapter.quiz.answerIndex) {
      playSound('success');
      if (!completedIds.includes(activeChapter.id)) {
        setCompletedIds((prev) => [...prev, activeChapter.id]);
        addXp(50);
      }
    } else {
      playSound('error');
    }
  };

  const globalChapterIdx = KHILAFA_CHAPTERS.findIndex((c) => c.id === activeChapter.id);
  const prevChapter = globalChapterIdx > 0 ? KHILAFA_CHAPTERS[globalChapterIdx - 1] : null;
  const nextChapter =
    globalChapterIdx < KHILAFA_CHAPTERS.length - 1 ? KHILAFA_CHAPTERS[globalChapterIdx + 1] : null;

  const filteredEncyclopedia = useMemo(() => {
    const q = encSearch.trim().toLowerCase();
    return KHILAFA_ENCYCLOPEDIA.filter((item) => {
      if (encFilter !== 'all' && item.category !== encFilter) return false;
      if (!q) return true;
      return (
        item.titleAr.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.summaryAr.toLowerCase().includes(q) ||
        item.summaryEn.toLowerCase().includes(q) ||
        item.sourceAr.toLowerCase().includes(q) ||
        item.sourceEn.toLowerCase().includes(q) ||
        (item.quoteAr?.toLowerCase().includes(q) ?? false) ||
        (item.quoteEn?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [encFilter, encSearch]);

  const savedNotesList = useMemo(
    () =>
      Object.values(annotations)
        .filter((a) => a.note.trim().length > 0)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [annotations]
  );

  const chapterNotesCount = countAnnotationsForChapter(annotations, activeChapter.id);
  const completionPct = Math.round((completedIds.length / KHILAFA_CHAPTERS.length) * 100);
  const isMaterialProofs = branchId === 'material_proofs';

  const workspaceTabs: { id: WorkspaceTab; labelAr: string; labelEn: string; icon: string }[] = [
    { id: 'comic', labelAr: 'القصة المصورة', labelEn: 'Comic Stage', icon: 'menu_book' },
    ...(isMaterialProofs
      ? [{ id: 'lab' as WorkspaceTab, labelAr: 'مختبر الأدلة العلمية', labelEn: 'Science Lab', icon: 'lightbulb' }]
      : []),
    { id: 'bio', labelAr: 'السيرة والملخص', labelEn: 'Key Dossier', icon: 'auto_stories' },
    { id: 'timeline', labelAr: 'الخط الزمني', labelEn: 'Timeline', icon: 'timeline' },
    { id: 'quiz', labelAr: 'اختبر فهمك', labelEn: 'Checkpoint', icon: 'check_circle' },
  ];

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        readingMode
          ? 'bg-[#F0E6D0] text-[#241B0F]'
          : 'bg-[#F4F2EC] text-[#17221C]'
      }`}
    >
      {/* Top 3-Zone Studio Header (compact for mobile sticky cap) */}
      <header className="sticky top-0 z-40 bg-[#08261B] text-[#FBF9F5] border-b border-[#C99A3B]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          {/* Zone 1: Back + Wordmark */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => {
                playSound('click');
                navigate('/');
              }}
              aria-label={isAr ? 'العودة للرئيسية' : 'Back to portal'}
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-[#F5D98E] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={16} />
            </button>
            <span className="font-display font-bold text-base sm:text-lg text-white whitespace-nowrap truncate">
              {isAr ? 'سجل الخلافة والعصور الذهبية' : 'Khilafa & Golden Age'}
            </span>
          </div>

          {/* Zone 2: Quiet compact utility actions */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden lg:inline-flex items-center gap-1 text-xs font-mono text-[#E8C87A] tabular-nums me-1">
              {globalXp.toLocaleString()} {isAr ? 'نقطة' : 'XP'}
            </span>

            <button
              onClick={() => {
                playSound('click');
                setDrawerTab('notes');
                setNotesDrawerOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Icon name="history_edu" size={14} className="text-[#E8C87A]" />
              <span>{isAr ? 'ملاحظاتي' : 'Notes'}</span>
              {(totalNotesCount > 0 || favorites.length > 0) && (
                <span className="font-mono text-[#E8C87A] tabular-nums">
                  {totalNotesCount + favorites.length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                playSound('click');
                setReadingMode((v) => !v);
              }}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                readingMode
                  ? 'bg-[#C99A3B] text-[#1D1504]'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <Icon name="visibility" size={14} />
              <span>{isAr ? 'ورقي دافئ' : 'Warm'}</span>
            </button>

            <button
              onClick={toggleSound}
              aria-label={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute') : isAr ? 'تشغيل الصوت' : 'Unmute'}
              className="hidden sm:flex w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white items-center justify-center cursor-pointer shrink-0"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
            </button>

            <button
              onClick={() => {
                playSound('click');
                toggleLang();
              }}
              className="px-2.5 h-8 rounded-lg bg-[#C99A3B] hover:bg-[#d7a948] text-[#1D1504] font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>

            <MobileMenuDropdown
              dir={isAr ? 'rtl' : 'ltr'}
              ariaLabel={isAr ? 'إعدادات السجل' : 'Chronicle settings'}
              buttonClassName="bg-white/10 border-white/20 text-white"
              panelClassName="bg-[#FBF9F5] border-stone-300 text-[#1C2420]"
            >
              {(close) => (
                <div className="space-y-2.5 text-xs">
                  <button
                    onClick={() => {
                      setReadingMode((v) => !v);
                      close();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-stone-300 bg-white font-bold text-[#0E3F2D]"
                  >
                    <span className="flex items-center gap-2">
                      <Icon name="visibility" size={15} />
                      {isAr ? 'وضع القراءة الدافئ' : 'Warm Reading Mode'}
                    </span>
                    <span className="text-[#8A631A]">{readingMode ? (isAr ? 'مفعّل' : 'On') : (isAr ? 'متوقف' : 'Off')}</span>
                  </button>
                  <button
                    onClick={() => {
                      setDrawerTab('notes');
                      setNotesDrawerOpen(true);
                      close();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-stone-300 bg-white font-bold text-[#0E3F2D]"
                  >
                    <span className="flex items-center gap-2">
                      <Icon name="history_edu" size={15} />
                      {isAr ? 'ملاحظاتي ومفضّلتي' : 'Notes & Favorites'}
                    </span>
                    <span className="font-mono tabular-nums text-[#8A631A]">{totalNotesCount + favorites.length}</span>
                  </button>
                  <button
                    onClick={() => toggleSound()}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-stone-300 bg-white font-bold text-[#0E3F2D]"
                  >
                    <span className="flex items-center gap-2">
                      <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={15} />
                      {isAr ? 'المؤثرات الصوتية' : 'Sound Effects'}
                    </span>
                    <span>{soundEnabled ? (isAr ? 'مفعّل' : 'On') : (isAr ? 'مكتوم' : 'Off')}</span>
                  </button>
                  <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-600 flex items-center justify-between">
                    <span>{isAr ? 'الفصول المكتملة' : 'Chapters Completed'}</span>
                    <span dir="ltr" className="font-mono font-bold tabular-nums text-[#0E3F2D]">
                      {completedIds.length} / {KHILAFA_CHAPTERS.length} ({completionPct}%)
                    </span>
                  </div>
                </div>
              )}
            </MobileMenuDropdown>
          </div>
        </div>
      </header>

      {/* Scrollable Branch Navigator (non-sticky so mobile chrome stays <15%) */}
      <nav
        aria-label={isAr ? 'فروع السجل' : 'Chronicle branches'}
        className="bg-[#EFE9DB] border-b border-stone-300/70"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {KHILAFA_BRANCHES.map((branch) => {
              const active = branchId === branch.id;
              return (
                <button
                  key={branch.id}
                  onClick={() => selectBranch(branch.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
                    active
                      ? 'border-[#0E3F2D] text-[#0E3F2D]'
                      : 'border-transparent text-stone-600 hover:text-[#0E3F2D]'
                  }`}
                >
                  <Icon name={branch.icon} size={15} className={active ? 'text-[#B58325]' : 'text-stone-500'} />
                  <span>{isAr ? branch.labelAr : branch.labelEn}</span>
                </button>
              );
            })}
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-stone-600 shrink-0 whitespace-nowrap">
            <span className="font-mono font-bold text-[#0E3F2D] tabular-nums" dir="ltr">
              {completedIds.length}/{KHILAFA_CHAPTERS.length}
            </span>
            <span>{isAr ? 'مكتمل' : 'done'}</span>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 space-y-4">
        {/* ─────────────── BRANCH VIEW: ENCYCLOPEDIA ─────────────── */}
        {branchId === 'encyclopedia' ? (
          <section className="space-y-6">
            <div className="bg-[#08261B] text-[#FBF9F5] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#E8C87A]">
                    {isAr ? 'الفهرس المرجعي الموثّق · صحيح البخاري ومسلم' : 'Verified Archival Index · Bukhari & Muslim'}
                  </div>
                  <h1 className="font-display text-2xl sm:text-4xl font-bold text-white text-balance">
                    {isAr ? 'الموسوعة المصوّرة والمصادر' : 'Illustrated Encyclopedia & Sources'}
                  </h1>
                </div>
                <span className="text-xs font-mono text-[#E8C87A] tabular-nums shrink-0" dir="ltr">
                  {filteredEncyclopedia.length} / {KHILAFA_ENCYCLOPEDIA.length}
                </span>
              </div>

              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Icon
                    name="search"
                    size={16}
                    className="absolute top-1/2 -translate-y-1/2 start-3.5 text-stone-500"
                  />
                  <input
                    type="text"
                    value={encSearch}
                    onChange={(e) => setEncSearch(e.target.value)}
                    placeholder={isAr ? 'ابحث باسم خليفة، حديث، آية، عالم، أو مصدر...' : 'Search by caliph, hadith, verse, scholar, or source...'}
                    className="w-full h-11 ps-10 pe-4 rounded-xl bg-[#FBF9F5] text-[#1C2420] placeholder:text-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#C99A3B]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', ar: 'الكل', en: 'All' },
                      { id: 'hadith', ar: 'أحاديث صحيحة', en: 'Sahih Hadiths' },
                      { id: 'scholar', ar: 'العلماء', en: 'Scholars' },
                      { id: 'institution', ar: 'المؤسسات', en: 'Institutions' },
                      { id: 'milestone', ar: 'المحطات', en: 'Milestones' },
                      { id: 'source', ar: 'المصادر', en: 'Sources' },
                    ] as const
                  ).map((cat) => {
                    const active = encFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          playSound('click');
                          setEncFilter(cat.id);
                        }}
                        className={`px-3 h-11 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#C99A3B] text-[#1F1604]'
                            : 'bg-white/10 text-stone-100 hover:bg-white/20'
                        }`}
                      >
                        {isAr ? cat.ar : cat.en}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {filteredEncyclopedia.length === 0 ? (
              <div className="py-16 text-center text-stone-500 border border-dashed border-stone-300 rounded-2xl">
                {isAr ? 'لا توجد نتائج مطابقة للبحث الحالي.' : 'No entries match your current search.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredEncyclopedia.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white rounded-2xl overflow-hidden flex flex-col border border-stone-200 hover:border-[#C99A3B] transition-colors"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#0a251c]">
                      <KhilafaComicPlate
                        artKind={item.artKind}
                        alt={isAr ? item.titleAr : item.titleEn}
                        isQuran={item.artKind === 'mushaf_golden'}
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col gap-2.5">
                      <div className="text-[11px] font-semibold text-[#8A631A]">
                        {isAr ? item.eraAr : item.eraEn}
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#0E3F2D] leading-snug">
                        {isAr ? item.titleAr : item.titleEn}
                      </h3>
                      {item.quoteAr && (
                        <blockquote className="text-sm font-display leading-relaxed text-[#2C2416] bg-[#F5EFE2] p-3 rounded-lg">
                          {isAr ? item.quoteAr : item.quoteEn}
                        </blockquote>
                      )}
                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed flex-1">
                        {isAr ? item.summaryAr : item.summaryEn}
                      </p>
                      <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-stone-500 truncate">
                          {isAr ? item.sourceAr : item.sourceEn}
                        </span>
                        {item.relatedChapterId && (
                          <button
                            onClick={() => selectChapter(item.relatedChapterId!)}
                            className="font-bold text-[#0E3F2D] hover:text-[#B58325] inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            {isAr ? 'افتح الفصل' : 'Open'}
                            <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Compact Interactive Chapter Selector Strip */}
            <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {branchChapters.map((ch) => {
                const active = ch.id === activeChapter.id;
                const done = completedIds.includes(ch.id);
                const annCount = countAnnotationsForChapter(annotations, ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() => selectChapter(ch.id)}
                    className={`min-w-[200px] sm:min-w-[225px] text-start p-2.5 rounded-xl transition-all cursor-pointer shrink-0 flex items-center gap-3 border ${
                      active
                        ? 'bg-[#08261B] text-[#FBF9F5] border-[#08261B]'
                        : 'bg-white text-[#17221C] border-stone-200/90 hover:border-[#C99A3B]'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#102e23]">
                      <KhilafaComicPlate artKind={ch.heroArt} alt="" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <span className={`truncate ${active ? 'text-[#E8C87A]' : 'text-[#8A631A]'}`}>
                          {isAr ? ch.reignOrEraAr : ch.reignOrEraEn}
                        </span>
                        <span className="flex items-center gap-1 shrink-0">
                          {annCount > 0 && (
                            <span className={`font-mono tabular-nums ${active ? 'text-stone-200' : 'text-stone-500'}`}>
                              {annCount}
                            </span>
                          )}
                          {done && (
                            <Icon
                              name="check_circle"
                              size={13}
                              className={active ? 'text-[#E8C87A]' : 'text-[#0E3F2D]'}
                            />
                          )}
                        </span>
                      </div>
                      <div className="font-display font-bold text-xs sm:text-sm leading-snug line-clamp-1">
                        {isAr ? ch.titleAr : ch.titleEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sleek Chapter Title Bar + Interactive Mode Switcher (NO newspaper bloat!) */}
            <section className="space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-stone-600 leading-relaxed">
                    <span className="font-semibold text-[#8A631A]">
                      {isAr ? activeChapter.epithetAr : activeChapter.epithetEn}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline text-stone-400">·</span>
                    <span className="font-mono text-[11px] sm:text-xs">{isAr ? activeChapter.lifespanAr : activeChapter.lifespanEn}</span>
                    <span aria-hidden="true" className="hidden sm:inline text-stone-400">·</span>
                    <span>
                      {isAr
                        ? `${activeChapter.panels.length} لوحات مصوّرة`
                        : `${activeChapter.panels.length} Panels`}
                    </span>
                  </div>
                  <h1 className="font-display text-2xl sm:text-[2.1rem] font-bold text-[#08261B] text-balance leading-[1.35] pt-0.5">
                    {isAr ? activeChapter.titleAr : activeChapter.titleEn}
                  </h1>
                </div>

                {/* Primary Interactive Workspace Tabs */}
                <div
                  role="tablist"
                  aria-label={isAr ? 'أوضاع استعراض الفصل' : 'Chapter modes'}
                  className="flex items-center gap-1 p-1 bg-[#E7E0CF] rounded-xl overflow-x-auto no-scrollbar shrink-0"
                >
                  {workspaceTabs.map((t) => {
                    const active = workspaceTab === t.id;
                    return (
                      <button
                        key={t.id}
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          playSound('click');
                          setWorkspaceTab(t.id);
                        }}
                        className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-all ${
                          active
                            ? 'bg-[#08261B] text-white shadow-sm'
                            : 'text-[#2D3832] hover:text-[#08261B] hover:bg-white/60'
                        }`}
                      >
                        <Icon
                          name={t.icon}
                          size={14}
                          className={active ? 'text-[#E8C87A]' : 'text-stone-600'}
                        />
                        <span>{isAr ? t.labelAr : t.labelEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── TAB 1: CINEMATIC INTERACTIVE COMIC STUDIO ── */}
              {workspaceTab === 'comic' && (
                <div className="space-y-4">
                  {/* Stage Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-1 p-1 bg-white rounded-lg border border-stone-200">
                      <button
                        onClick={() => {
                          playSound('click');
                          setViewMode('reader');
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          viewMode === 'reader' ? 'bg-[#08261B] text-white' : 'text-stone-700'
                        }`}
                      >
                        <Icon name="menu_book" size={13} />
                        {isAr ? 'العرض التفاعلي' : 'Stage'}
                      </button>
                      <button
                        onClick={() => {
                          playSound('click');
                          setAutoPlay(false);
                          setViewMode('grid');
                        }}
                        className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          viewMode === 'grid' ? 'bg-[#08261B] text-white' : 'text-stone-700'
                        }`}
                      >
                        <Icon name="grid_view" size={13} />
                        {isAr ? 'كل اللوحات' : 'All Panels'}
                      </button>
                    </div>

                    {viewMode === 'reader' && (
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Interactive Overlay Style Switch */}
                        <div className="hidden sm:inline-flex items-center gap-1 p-1 bg-white rounded-lg border border-stone-200">
                          {(
                            [
                              { id: 'split', ar: 'بطاقة الشرح', en: 'Split' },
                              { id: 'cinema', ar: 'سينمائي', en: 'Cinema' },
                              { id: 'clean', ar: 'صورة صافية', en: 'Pure Art' },
                            ] as const
                          ).map((mode) => (
                            <button
                              key={mode.id}
                              onClick={() => {
                                playSound('click');
                                setCaptionMode(mode.id);
                              }}
                              className={`px-2.5 py-1.5 rounded-md text-xs font-bold cursor-pointer whitespace-nowrap ${
                                captionMode === mode.id
                                  ? 'bg-[#EFE6D2] text-[#08261B]'
                                  : 'text-stone-600 hover:text-[#08261B]'
                              }`}
                            >
                              {isAr ? mode.ar : mode.en}
                            </button>
                          ))}
                        </div>

                        <button
                          onClick={() => {
                            playSound('click');
                            setAutoPlay((v) => !v);
                          }}
                          className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                            autoPlay
                              ? 'bg-[#C99A3B] text-[#1D1504]'
                              : 'bg-white border border-stone-200 text-[#08261B] hover:border-[#C99A3B]'
                          }`}
                        >
                          <Icon name={autoPlay ? 'pause' : 'play_arrow'} size={14} />
                          <span>{autoPlay ? (isAr ? 'إيقاف العرض' : 'Pause') : isAr ? 'تشغيل تلقائي' : 'Auto Play'}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {viewMode === 'reader' ? (
                    <div className="space-y-4">
                      {/* Dark-Emerald Theatre Frame */}
                      <div className="rounded-2xl overflow-hidden bg-[#072018] text-white shadow-sm">
                        {/* Auto-play subtle progress hairline */}
                        <div className="h-1 w-full bg-white/10">
                          <div
                            className="h-full bg-[#E8C87A] transition-[width] duration-100 ease-linear"
                            style={{
                              width: autoPlay
                                ? `${autoProgress}%`
                                : `${((safePanelIdx + 1) / activeChapter.panels.length) * 100}%`,
                            }}
                          />
                        </div>

                        <div
                          className={
                            captionMode === 'split'
                              ? 'grid lg:grid-cols-12 items-stretch'
                              : 'block'
                          }
                        >
                          {/* Interactive Swipeable Comic Canvas */}
                          <div
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerEnd}
                            onPointerCancel={() => {
                              swipeStartRef.current = null;
                              applySwipeTransform(0, false);
                            }}
                            className={`relative bg-[#051812] overflow-hidden touch-pan-y select-none cursor-grab active:cursor-grabbing ${
                              captionMode === 'split'
                                ? 'lg:col-span-8 aspect-[16/10] lg:max-h-[420px]'
                                : 'w-full aspect-[16/9] max-h-[62vh]'
                            }`}
                          >
                            <div
                              ref={swipeTrackRef}
                              style={{
                                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                              }}
                              className="w-full h-full"
                            >
                              <KhilafaComicPlate
                                artKind={activePanel.artKind}
                                crop={activePanel.crop}
                                isQuran={activePanel.isQuran}
                                alt={isAr ? activePanel.titleAr : activePanel.titleEn}
                              />
                            </div>

                            {/* Edge Navigation Arrows on Stage */}
                            <button
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={() => stepPanel(-1)}
                              disabled={safePanelIdx === 0}
                              aria-label={isAr ? 'اللوحة السابقة' : 'Previous panel'}
                              className="absolute top-1/2 -translate-y-1/2 start-3 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed transition-colors"
                            >
                              <Icon name={isAr ? 'chevron_right' : 'chevron_left'} size={20} />
                            </button>
                            <button
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={() => stepPanel(1)}
                              disabled={safePanelIdx === activeChapter.panels.length - 1}
                              aria-label={isAr ? 'اللوحة التالية' : 'Next panel'}
                              className="absolute top-1/2 -translate-y-1/2 end-3 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed transition-colors"
                            >
                              <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={20} />
                            </button>

                            {/* Top Stage Controls */}
                            <div className="absolute top-3 start-3 end-3 flex items-center justify-between gap-2 pointer-events-none">
                              <span
                                dir="ltr"
                                className="font-mono text-xs font-bold text-[#F5D98E] bg-black/65 px-2.5 py-1 rounded-md tabular-nums"
                              >
                                {safePanelIdx + 1} / {activeChapter.panels.length}
                              </span>
                              <div className="flex items-center gap-1.5 pointer-events-auto">
                                <button
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={toggleFavoritePanel}
                                  aria-label={isAr ? 'حفظ اللوحة في المفضّلة' : 'Bookmark panel'}
                                  className={`w-8 h-8 rounded-md flex items-center justify-center cursor-pointer transition-colors ${
                                    isPanelFav
                                      ? 'bg-[#C99A3B] text-[#1D1504]'
                                      : 'bg-black/65 hover:bg-black/85 text-white'
                                  }`}
                                >
                                  <Icon name="favorite" size={15} filled={isPanelFav} />
                                </button>
                                <button
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onClick={() => {
                                    playSound('click');
                                    setLightboxOpen(true);
                                  }}
                                  aria-label={isAr ? 'تكبير اللوحة' : 'Expand panel'}
                                  className="w-8 h-8 rounded-md bg-black/65 hover:bg-black/85 text-white flex items-center justify-center cursor-pointer"
                                >
                                  <Icon name="maximize" size={15} />
                                </button>
                              </div>
                            </div>

                            {/* Cinema Overlay Mode Caption */}
                            {captionMode === 'cinema' && (
                              <>
                                <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/55 to-transparent pointer-events-none" />
                                <div className="absolute bottom-4 start-5 end-5 space-y-1.5">
                                  <div className="text-[11px] font-bold text-[#E8C87A]">
                                    {isAr ? activePanel.eraLabelAr : activePanel.eraLabelEn}
                                  </div>
                                  <h2 className="font-display text-xl sm:text-3xl font-bold text-white leading-snug">
                                    {isAr ? activePanel.titleAr : activePanel.titleEn}
                                  </h2>
                                  <p className="text-xs sm:text-base text-stone-100 leading-relaxed max-w-3xl">
                                    {isAr ? activePanel.captionAr : activePanel.captionEn}
                                  </p>
                                </div>
                              </>
                            )}
                          </div>

                          {/* Split-Mode Narrative & Interactive Notes Column */}
                          {captionMode === 'split' && (
                            <div className="lg:col-span-4 p-4 sm:p-5 flex flex-col justify-between gap-3 bg-[#0a291e] border-t lg:border-t-0 lg:border-s border-white/10 lg:max-h-[420px] lg:overflow-y-auto">
                              <div className="space-y-2.5">
                                <div className="text-[11px] font-semibold text-[#E8C87A]">
                                  {isAr ? activePanel.eraLabelAr : activePanel.eraLabelEn}
                                </div>
                                <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-snug text-balance">
                                  {isAr ? activePanel.titleAr : activePanel.titleEn}
                                </h2>
                                <p className="text-xs sm:text-sm font-semibold text-[#F6E2A9] leading-relaxed">
                                  {isAr ? activePanel.captionAr : activePanel.captionEn}
                                </p>
                                {(isAr ? activePanel.quoteAr : activePanel.quoteEn) && (
                                  <blockquote className="rounded-xl bg-[#061c15] border border-[#C99A3B]/35 p-3 font-display text-xs sm:text-sm text-[#FBF4DF] leading-7">
                                    {isAr ? activePanel.quoteAr : activePanel.quoteEn}
                                  </blockquote>
                                )}
                                <p className="text-xs sm:text-sm text-stone-200/95 leading-6">
                                  {isAr ? activePanel.detailAr : activePanel.detailEn}
                                </p>
                                {(isAr ? activePanel.contextAr : activePanel.contextEn) && (
                                  <div className="rounded-xl bg-white/8 border border-white/10 p-3 space-y-1">
                                    <div className="text-[10.5px] font-bold text-[#E8C87A] flex items-center gap-1.5">
                                      <Icon name="check_circle" size={12} />
                                      <span>{isAr ? 'سياق تاريخي موثق' : 'Documented Historical Context'}</span>
                                    </div>
                                    <p className="text-xs text-stone-200 leading-relaxed">
                                      {isAr ? activePanel.contextAr : activePanel.contextEn}
                                    </p>
                                  </div>
                                )}
                                <div className="pt-1 text-[11px] text-stone-300 flex items-center gap-1.5">
                                  <Icon name="auto_stories" size={13} className="text-[#E8C87A] shrink-0" />
                                  <span>{isAr ? activePanel.sourceAr : activePanel.sourceEn}</span>
                                </div>
                              </div>

                              {/* Inline Note Editor */}
                              <div className="pt-3 border-t border-white/10 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-[#F5D98E] inline-flex items-center gap-1.5">
                                    <Icon name="history_edu" size={14} />
                                    {isAr ? 'ملاحظتك على اللوحة' : 'Your Panel Note'}
                                  </span>
                                  <button
                                    onClick={() => {
                                      playSound('click');
                                      setNoteEditorOpen((v) => !v);
                                    }}
                                    className="text-xs font-bold text-white/90 hover:text-[#E8C87A] cursor-pointer"
                                  >
                                    {noteEditorOpen
                                      ? isAr ? 'إلغاء' : 'Cancel'
                                      : activeSavedNote
                                        ? isAr ? 'تعديل' : 'Edit'
                                        : isAr ? '+ أضف ملاحظة' : '+ Add note'}
                                  </button>
                                </div>

                                {noteEditorOpen ? (
                                  <div className="space-y-2">
                                    <textarea
                                      value={noteDraft}
                                      onChange={(e) => setNoteDraft(e.target.value)}
                                      rows={3}
                                      placeholder={isAr ? 'دوّن تأملك أو فائدتك هنا...' : 'Write your reflection here...'}
                                      className="w-full rounded-lg border border-white/20 bg-[#051a13] p-2.5 text-sm text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E8C87A]"
                                    />
                                    <div className="flex items-center justify-between gap-2">
                                      <button
                                        onClick={saveCurrentNote}
                                        className="px-3.5 py-1.5 rounded-lg bg-[#C99A3B] text-[#1D1504] text-xs font-bold cursor-pointer hover:bg-[#d7a948]"
                                      >
                                        {isAr ? 'حفظ' : 'Save'}
                                      </button>
                                      {activeSavedNote && (
                                        <button
                                          onClick={deleteCurrentNote}
                                          className="px-2.5 py-1.5 text-red-300 hover:text-red-200 text-xs font-bold cursor-pointer"
                                        >
                                          {isAr ? 'حذف' : 'Delete'}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                ) : activeSavedNote ? (
                                  <p className="text-xs sm:text-sm text-stone-100 bg-white/10 p-3 rounded-lg leading-relaxed whitespace-pre-wrap">
                                    {activeSavedNote}
                                  </p>
                                ) : (
                                  <p className="text-xs text-stone-400">
                                    {isAr
                                      ? 'اسحب الصورة يميناً أو يساراً للتقليب، أو دوّن ملاحظتك لتُحفظ تلقائياً.'
                                      : 'Swipe left or right to turn pages, or write a note saved locally.'}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Clickable Filmstrip Thumbnail Rail */}
                      <div
                        className={`grid gap-2 ${
                          activeChapter.panels.length >= 8
                            ? 'grid-cols-4 lg:grid-cols-8'
                            : 'grid-cols-3 sm:grid-cols-6'
                        }`}
                      >
                        {activeChapter.panels.map((p, idx) => {
                          const isActive = idx === safePanelIdx;
                          const hasNote = Boolean(annotations[makeAnnotationKey(activeChapter.id, idx)]?.note);
                          const isFav = favorites.includes(makeAnnotationKey(activeChapter.id, idx));
                          return (
                            <button
                              key={p.id}
                              onClick={() => {
                                playSound('click');
                                setAutoPlay(false);
                                setPanelIndex(idx);
                              }}
                              className={`group relative aspect-[16/10] rounded-xl overflow-hidden text-start cursor-pointer transition-all ${
                                isActive
                                  ? 'ring-2 ring-[#C99A3B] ring-offset-2 ring-offset-[#F4F2EC]'
                                  : 'opacity-75 hover:opacity-100'
                              }`}
                            >
                              <KhilafaComicPlate artKind={p.artKind} alt={isAr ? p.titleAr : p.titleEn} />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                              <span
                                dir="ltr"
                                className="absolute top-1.5 start-1.5 font-mono text-[10px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded tabular-nums"
                              >
                                {idx + 1}
                              </span>
                              {(hasNote || isFav) && (
                                <span className="absolute top-1.5 end-1.5 flex items-center gap-1">
                                  {isFav && <Icon name="favorite" size={11} filled className="text-[#E8C87A]" />}
                                  {hasNote && <Icon name="history_edu" size={11} className="text-white" />}
                                </span>
                              )}
                              <span className="absolute bottom-1.5 start-2 end-2 text-[10px] font-bold text-white truncate">
                                {isAr ? p.titleAr : p.titleEn}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Quick CTA to Scientific Discovery Lab when on Al-Shaarawi branch */}
                      {isMaterialProofs && (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#EFE7D5] p-4">
                          <div className="space-y-0.5">
                            <div className="text-xs font-bold text-[#8A631A]">
                              {isAr ? 'ميزة تفاعلية خاصة بفرع الأدلة المادية' : 'Interactive Proof Explorer'}
                            </div>
                            <p className="text-sm font-semibold text-[#08261B]">
                              {isAr
                                ? 'جرّب «مختبر الأدلة العلمية» وقارن بين زمن نزول الآيات وما كشفه العلم بعد مئات السنين.'
                                : 'Open the Science Lab to scrub between 7th-century context and modern discoveries.'}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              playSound('click');
                              setWorkspaceTab('lab');
                            }}
                            className="px-4 py-2.5 rounded-lg bg-[#08261B] hover:bg-[#0d3b2b] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Icon name="lightbulb" size={15} className="text-[#E8C87A]" />
                            {isAr ? 'افتح مختبر الأدلة' : 'Open Science Lab'}
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* All Panels Gallery Grid */
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {activeChapter.panels.map((panel, idx) => {
                        const pNote = annotations[makeAnnotationKey(activeChapter.id, idx)]?.note;
                        return (
                          <article
                            key={panel.id}
                            onClick={() => {
                              playSound('click');
                              setPanelIndex(idx);
                              setLightboxOpen(true);
                            }}
                            className="group bg-white rounded-2xl border border-stone-200 hover:border-[#C99A3B] overflow-hidden cursor-pointer transition-colors flex flex-col"
                          >
                            <div className="aspect-[16/10] relative overflow-hidden bg-[#0a251c]">
                              <KhilafaComicPlate
                                artKind={panel.artKind}
                                crop={panel.crop}
                                isQuran={panel.isQuran}
                                alt={isAr ? panel.titleAr : panel.titleEn}
                                className="group-hover:scale-[1.03] transition-transform duration-300"
                              />
                              <span className="absolute top-2.5 start-2.5 font-mono text-[11px] font-bold bg-black/70 text-white px-2 py-0.5 rounded tabular-nums">
                                {idx + 1}
                              </span>
                              {pNote && (
                                <span className="absolute top-2.5 end-2.5 text-[11px] font-bold bg-[#C99A3B] text-[#1D1504] px-2 py-0.5 rounded inline-flex items-center gap-1">
                                  <Icon name="history_edu" size={11} />
                                  {isAr ? 'ملاحظة' : 'Note'}
                                </span>
                              )}
                            </div>
                            <div className="p-4 flex-1 flex flex-col gap-1.5">
                              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#8A631A]">
                                <span>{isAr ? panel.eraLabelAr : panel.eraLabelEn}</span>
                                {(panel.contextAr || panel.quoteAr) && (
                                  <span className="text-[#0E3F2D] font-bold">
                                    {isAr ? 'سياق موثّق' : 'Verified'}
                                  </span>
                                )}
                              </div>
                              <h3 className="font-display font-bold text-base text-[#08261B]">
                                {isAr ? panel.titleAr : panel.titleEn}
                              </h3>
                              {(isAr ? panel.quoteAr : panel.quoteEn) && (
                                <p className="font-display text-xs text-[#3C2F16] bg-[#F5EFE2] rounded-lg px-2.5 py-2 leading-relaxed line-clamp-2">
                                  {isAr ? panel.quoteAr : panel.quoteEn}
                                </p>
                              )}
                              <p className="text-xs text-stone-600 leading-relaxed flex-1">
                                {isAr ? panel.captionAr : panel.captionEn}
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ── TAB 2: INTERACTIVE SCIENTIFIC DISCOVERY LAB ── */}
              {workspaceTab === 'lab' && isMaterialProofs && (
                <ScientificDiscoveryLab
                  lang={lang}
                  onGainXp={addXp}
                  onOpenComicChapter={() => {
                    selectChapter('shaarawi-quran-science', 'comic');
                  }}
                />
              )}

              {/* ── TAB 3: INTERACTIVE BIOGRAPHY / SUMMARY DOSSIER ── */}
              {workspaceTab === 'bio' && (
                <div className="grid lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-4 space-y-2">
                    {activeChapter.bioTabs.map((tab, i) => {
                      const active = tab.id === activeBioTab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => {
                            playSound('click');
                            setBioTabId(tab.id);
                          }}
                          className={`w-full text-start p-4 rounded-xl transition-colors cursor-pointer flex items-center gap-3 border ${
                            active
                              ? 'bg-[#08261B] text-white border-[#08261B]'
                              : 'bg-white text-[#17221C] border-stone-200 hover:border-[#C99A3B]'
                          }`}
                        >
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              active ? 'text-[#E8C87A]' : 'text-[#8A631A]'
                            }`}
                          >
                            0{i + 1}
                          </span>
                          <span className="font-display font-bold text-sm sm:text-base">
                            {isAr ? tab.labelAr : tab.labelEn}
                          </span>
                        </button>
                      );
                    })}

                    <div className="rounded-xl bg-[#EFE7D5] p-4 grid grid-cols-1 gap-3 mt-2">
                      {(isAr ? activeChapter.keyStatsAr : activeChapter.keyStatsEn).map((stat) => (
                        <div key={stat.label} className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-stone-600">{stat.label}</span>
                          <span className="font-display font-bold text-[#08261B]">{stat.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-8 bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-5">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#08261B] leading-snug text-balance">
                      {isAr ? activeBioTab.headingAr : activeBioTab.headingEn}
                    </h2>
                    <p className="text-sm sm:text-base text-stone-700 leading-8">
                      {isAr ? activeBioTab.bodyAr : activeBioTab.bodyEn}
                    </p>
                    {activeBioTab.quoteAr && (
                      <blockquote className="bg-[#08261B] text-[#FBF9F5] rounded-xl p-5 font-display text-base sm:text-lg leading-relaxed">
                        {isAr ? activeBioTab.quoteAr : activeBioTab.quoteEn}
                      </blockquote>
                    )}
                    <div className="grid sm:grid-cols-2 gap-3">
                      {(isAr ? activeBioTab.pointsAr : activeBioTab.pointsEn).map((pt, i) => (
                        <div
                          key={i}
                          className="rounded-xl bg-[#F5F2EB] p-4 text-sm text-[#1F2B24] leading-relaxed"
                        >
                          <div className="font-mono text-[11px] font-bold text-[#8A631A] mb-1 tabular-nums">
                            0{i + 1}
                          </div>
                          {pt}
                        </div>
                      ))}
                    </div>
                    <div className="pt-3 border-t border-stone-200 text-xs text-stone-500 flex items-center gap-1.5">
                      <Icon name="auto_stories" size={14} className="text-[#8A631A]" />
                      <span>
                        {isAr ? 'المرجع: ' : 'Reference: '}
                        {isAr ? activeBioTab.sourceAr : activeBioTab.sourceEn}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 4: INTERACTIVE STEP-THROUGH TIMELINE ── */}
              {workspaceTab === 'timeline' && (
                <div className="rounded-2xl bg-[#08261B] text-[#FBF9F5] p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#E8C87A]">
                        {isAr ? 'استكشف المحطات بالضغط أو السحب' : 'Step Through Each Milestone'}
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                        {isAr ? activeMilestone.titleAr : activeMilestone.titleEn}
                      </h2>
                    </div>
                    <div dir="ltr" className="font-mono text-sm font-bold text-[#E8C87A] tabular-nums">
                      {safeTimelineIdx + 1} / {activeChapter.timeline.length}
                    </div>
                  </div>

                  {/* Active Milestone Spotlight */}
                  <div className="rounded-xl bg-white/10 p-5 sm:p-6 space-y-3">
                    <div className="text-xs font-mono font-bold text-[#F5D98E]">
                      {isAr ? activeMilestone.yearAr : activeMilestone.yearEn}
                    </div>
                    <p className="text-sm sm:text-lg text-white leading-8 max-w-3xl">
                      {isAr ? activeMilestone.descAr : activeMilestone.descEn}
                    </p>
                    <div className="text-xs text-stone-300 flex items-center gap-1.5 pt-1">
                      <Icon name="auto_stories" size={13} className="text-[#E8C87A]" />
                      <span>{isAr ? activeMilestone.sourceAr : activeMilestone.sourceEn}</span>
                    </div>
                  </div>

                  {/* Interactive Timeline Nodes */}
                  <div className="space-y-3">
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, activeChapter.timeline.length - 1)}
                      step={1}
                      value={safeTimelineIdx}
                      onChange={(e) => setTimelineIdx(Number(e.target.value))}
                      aria-label={isAr ? 'شريط المحطات الزمنية' : 'Timeline milestone slider'}
                      className="w-full accent-[#E8C87A] cursor-pointer"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                      {activeChapter.timeline.map((evt, idx) => {
                        const active = idx === safeTimelineIdx;
                        return (
                          <button
                            key={`${evt.yearEn}-${idx}`}
                            onClick={() => {
                              playSound('click');
                              setTimelineIdx(idx);
                            }}
                            className={`text-start p-3 rounded-xl transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#C99A3B] text-[#1D1504]'
                                : 'bg-white/10 text-stone-200 hover:bg-white/20'
                            }`}
                          >
                            <div className="font-mono text-[11px] font-bold tabular-nums opacity-85">
                              {isAr ? evt.yearAr : evt.yearEn}
                            </div>
                            <div className="font-display font-bold text-xs mt-1 line-clamp-1">
                              {isAr ? evt.titleAr : evt.titleEn}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 5: INTERACTIVE QUIZ CHECKPOINT ── */}
              {workspaceTab === 'quiz' && (
                <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 space-y-5 max-w-4xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#8A631A]">
                        {isAr ? 'اختبر فهمك واحصد +50 نقطة' : 'Quick Checkpoint · +50 XP'}
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#08261B] mt-1">
                        {isAr ? activeChapter.quiz.questionAr : activeChapter.quiz.questionEn}
                      </h2>
                    </div>
                    {completedIds.includes(activeChapter.id) && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3F2D]">
                        <Icon name="check_circle" size={16} className="text-[#C99A3B]" />
                        {isAr ? 'مكتمل' : 'Completed'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(isAr ? activeChapter.quiz.optionsAr : activeChapter.quiz.optionsEn).map((opt, idx) => {
                      const isSelected = selectedAnswer === idx;
                      const isCorrect = idx === activeChapter.quiz.answerIndex;
                      const answered = selectedAnswer !== null;
                      let btnStyle = 'bg-[#F7F5F0] border-stone-200 text-[#17221C] hover:border-[#C99A3B]';
                      if (answered) {
                        if (isCorrect) {
                          btnStyle = 'bg-[#08261B] border-[#08261B] text-white';
                        } else if (isSelected) {
                          btnStyle = 'bg-red-50 border-red-400 text-red-900';
                        } else {
                          btnStyle = 'bg-stone-50 border-stone-200 text-stone-400';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          onClick={() => handleQuizAnswer(idx)}
                          disabled={answered}
                          className={`text-start px-4 py-3.5 rounded-xl border text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {selectedAnswer !== null && (
                    <div className="bg-[#F3ECDD] rounded-xl p-4 space-y-1.5 text-sm">
                      <div className="font-bold text-[#08261B]">
                        {selectedAnswer === activeChapter.quiz.answerIndex
                          ? isAr ? 'إجابة صحيحة — بارك الله فيك!' : 'Correct answer!'
                          : isAr ? 'تعرّف على الإجابة الصحيحة:' : 'Verified explanation:'}
                      </div>
                      <p className="text-stone-700 leading-relaxed">
                        {isAr ? activeChapter.quiz.explanationAr : activeChapter.quiz.explanationEn}
                      </p>
                      <div className="text-xs text-stone-500 pt-1">
                        {isAr ? 'المرجع: ' : 'Reference: '}
                        {isAr ? activeChapter.quiz.sourceAr : activeChapter.quiz.sourceEn}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Bottom Prev / Next Chapter Switcher */}
            <nav className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-stone-300/60">
              {prevChapter ? (
                <button
                  onClick={() => selectChapter(prevChapter.id)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-stone-200 hover:border-[#C99A3B] text-start cursor-pointer"
                >
                  <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={18} className="text-[#08261B]" />
                  <div>
                    <div className="text-[11px] text-stone-500">{isAr ? 'الفصل السابق' : 'Previous Chapter'}</div>
                    <div className="font-display font-bold text-sm text-[#08261B]">
                      {isAr ? prevChapter.titleAr : prevChapter.titleEn}
                    </div>
                  </div>
                </button>
              ) : (
                <div />
              )}

              {nextChapter && (
                <button
                  onClick={() => selectChapter(nextChapter.id)}
                  className="flex items-center justify-end gap-3 px-4 py-3 rounded-xl bg-[#08261B] hover:bg-[#0d3b2b] text-end text-white cursor-pointer"
                >
                  <div>
                    <div className="text-[11px] text-[#E8C87A]">{isAr ? 'الفصل التالي' : 'Next Chapter'}</div>
                    <div className="font-display font-bold text-sm">
                      {isAr ? nextChapter.titleAr : nextChapter.titleEn}
                    </div>
                  </div>
                  <Icon name={isAr ? 'arrow_back' : 'arrow_forward'} size={18} className="text-[#E8C87A]" />
                </button>
              )}
            </nav>
          </>
        )}
      </main>

      {/* Full-Screen Zoomable Comic Lightbox */}
      {lightboxOpen && branchId !== 'encyclopedia' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[94vh] overflow-y-auto rounded-2xl bg-[#082419] text-white border border-[#C99A3B]/45 flex flex-col"
          >
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
              <div className="text-xs sm:text-sm font-bold text-white truncate">
                {isAr ? activeChapter.titleAr : activeChapter.titleEn}
                {' · '}
                <span dir="ltr" className="font-mono tabular-nums text-[#E8C87A] inline-block">
                  {safePanelIdx + 1}/{activeChapter.panels.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setZoomed((z) => !z)}
                  className="px-2.5 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
                >
                  {zoomed ? (isAr ? 'تصغير' : 'Reset') : isAr ? 'تكبير' : 'Zoom'}
                </button>
                <button
                  onClick={() => {
                    setLightboxOpen(false);
                    setZoomed(false);
                  }}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
            </div>

            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={() => {
                swipeStartRef.current = null;
                applySwipeTransform(0, false);
              }}
              className={`relative bg-black overflow-hidden touch-pan-y select-none ${
                zoomed ? 'cursor-zoom-out' : 'cursor-grab'
              } aspect-[16/10] w-full max-h-[60vh]`}
            >
              <div
                ref={lightboxTrackRef}
                style={{
                  transform: zoomed ? 'scale(1.45)' : undefined,
                  transition: 'transform 220ms ease-out',
                }}
                className="w-full h-full"
              >
                <KhilafaComicPlate
                  artKind={activePanel.artKind}
                  crop={activePanel.crop}
                  isQuran={activePanel.isQuran}
                  alt={isAr ? activePanel.titleAr : activePanel.titleEn}
                />
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-2 flex-1">
                  <div className="text-[11px] font-bold text-[#E8C87A]">
                    {isAr ? activePanel.eraLabelAr : activePanel.eraLabelEn}
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {isAr ? activePanel.titleAr : activePanel.titleEn}
                  </h3>
                  {(isAr ? activePanel.quoteAr : activePanel.quoteEn) && (
                    <blockquote className="rounded-xl bg-white/8 border border-[#C99A3B]/40 p-3 font-display text-sm text-[#FBF4DF] leading-7">
                      {isAr ? activePanel.quoteAr : activePanel.quoteEn}
                    </blockquote>
                  )}
                  <p className="text-sm text-stone-200 leading-relaxed">
                    {isAr ? activePanel.detailAr : activePanel.detailEn}
                  </p>
                  {(isAr ? activePanel.contextAr : activePanel.contextEn) && (
                    <div className="rounded-xl bg-[#0b2e22] border border-white/15 p-3 space-y-1">
                      <div className="text-[11px] font-bold text-[#E8C87A]">
                        {isAr ? 'سياق تاريخي موثق' : 'Documented Historical Context'}
                      </div>
                      <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                        {isAr ? activePanel.contextAr : activePanel.contextEn}
                      </p>
                    </div>
                  )}
                  <div className="text-xs text-stone-400 pt-1">
                    {isAr ? activePanel.sourceAr : activePanel.sourceEn}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => stepPanel(-1)}
                    disabled={safePanelIdx === 0}
                    className="px-3 h-9 rounded-lg bg-white/10 text-white text-xs font-bold disabled:opacity-35 cursor-pointer"
                  >
                    {isAr ? 'السابق' : 'Prev'}
                  </button>
                  <button
                    onClick={() => stepPanel(1)}
                    disabled={safePanelIdx === activeChapter.panels.length - 1}
                    className="px-3 h-9 rounded-lg bg-[#C99A3B] text-[#1D1504] text-xs font-bold disabled:opacity-35 cursor-pointer"
                  >
                    {isAr ? 'التالي' : 'Next'}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 space-y-2">
                <label className="block text-xs font-bold text-[#E8C87A]">
                  {isAr ? 'تدوين ملاحظتك على هذه اللوحة' : 'Annotate this panel'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={isAr ? 'اكتب ملاحظة سريعة...' : 'Write a concise note...'}
                    className="flex-1 h-10 rounded-lg border border-white/20 bg-black/40 px-3 text-sm text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#E8C87A]"
                  />
                  <button
                    onClick={saveCurrentNote}
                    className="h-10 px-4 rounded-lg bg-[#C99A3B] text-[#1D1504] text-xs font-bold cursor-pointer shrink-0"
                  >
                    {isAr ? 'حفظ' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Notes & Favorites Drawer */}
      {notesDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex justify-end"
          onClick={() => setNotesDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#FBF9F5] border-s border-stone-300 flex flex-col shadow-2xl"
          >
            <div className="h-14 px-5 border-b border-stone-200 flex items-center justify-between bg-[#08261B] text-white">
              <div className="font-display font-bold text-base flex items-center gap-2">
                <Icon name="history_edu" size={17} className="text-[#E8C87A]" />
                {isAr ? 'ملاحظاتي ومفضّلتي' : 'Notes & Favorites'}
              </div>
              <button
                onClick={() => setNotesDrawerOpen(false)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" size={16} />
              </button>
            </div>

            <div className="flex items-center gap-1 p-2 border-b border-stone-200 bg-[#EFE9DB]">
              <button
                onClick={() => setDrawerTab('notes')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  drawerTab === 'notes' ? 'bg-[#08261B] text-white' : 'text-stone-700'
                }`}
              >
                {isAr ? `الملاحظات (${savedNotesList.length})` : `Notes (${savedNotesList.length})`}
              </button>
              <button
                onClick={() => setDrawerTab('favorites')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  drawerTab === 'favorites' ? 'bg-[#08261B] text-white' : 'text-stone-700'
                }`}
              >
                {isAr ? `المفضّلة (${favorites.length})` : `Favorites (${favorites.length})`}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {drawerTab === 'notes' ? (
                savedNotesList.length === 0 ? (
                  <div className="py-12 text-center text-sm text-stone-500">
                    {isAr
                      ? 'لم تُدوّن أي ملاحظة بعد. افتح أي لوحة وأضف تأملك لتظهر هنا.'
                      : 'No annotations saved yet.'}
                  </div>
                ) : (
                  savedNotesList.map((entry) => {
                    const ch = KHILAFA_CHAPTERS.find((c) => c.id === entry.chapterId);
                    const pn = ch?.panels[entry.panelIndex];
                    return (
                      <div key={entry.key} className="bg-white rounded-xl border border-stone-200 p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#08261B] truncate">
                            {ch ? (isAr ? ch.titleAr : ch.titleEn) : entry.chapterId}
                          </span>
                          <span className="font-mono text-[#8A631A] shrink-0">
                            {isAr ? `لوحة ${entry.panelIndex + 1}` : `Panel ${entry.panelIndex + 1}`}
                          </span>
                        </div>
                        {pn && <div className="text-[11px] text-stone-500">{isAr ? pn.titleAr : pn.titleEn}</div>}
                        <p className="text-xs sm:text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">{entry.note}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-stone-200 text-[11px]">
                          <button
                            onClick={() => {
                              if (ch) {
                                selectChapter(ch.id, 'comic');
                                setPanelIndex(entry.panelIndex);
                                setViewMode('reader');
                                setNotesDrawerOpen(false);
                              }
                            }}
                            className="font-bold text-[#08261B] hover:underline cursor-pointer"
                          >
                            {isAr ? 'انتقل للوحة' : 'Jump to panel'}
                          </button>
                          <button
                            onClick={() => setAnnotations((prev) => removeAnnotation(prev, entry.chapterId, entry.panelIndex))}
                            className="text-red-700 hover:underline font-bold cursor-pointer"
                          >
                            {isAr ? 'حذف' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )
              ) : favorites.length === 0 ? (
                <div className="py-12 text-center text-sm text-stone-500">
                  {isAr
                    ? 'اضغط على أيقونة القلب فوق أي لوحة لإضافتها هنا.'
                    : 'Tap the heart button on any comic panel to save it here.'}
                </div>
              ) : (
                favorites.map((favKey) => {
                  const [cId, idxStr] = favKey.split(':');
                  const pIdx = Number(idxStr);
                  const ch = KHILAFA_CHAPTERS.find((c) => c.id === cId);
                  const pn = ch?.panels[pIdx];
                  if (!ch || !pn) return null;
                  return (
                    <button
                      key={favKey}
                      onClick={() => {
                        selectChapter(ch.id, 'comic');
                        setPanelIndex(pIdx);
                        setViewMode('reader');
                        setNotesDrawerOpen(false);
                      }}
                      className="w-full text-start bg-white rounded-xl border border-stone-200 hover:border-[#C99A3B] p-2.5 flex items-center gap-3 cursor-pointer"
                    >
                      <div className="w-20 aspect-[16/10] rounded-lg overflow-hidden shrink-0 bg-[#0a251c]">
                        <KhilafaComicPlate artKind={pn.artKind} alt="" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-[10px] font-semibold text-[#8A631A] truncate">
                          {isAr ? ch.titleAr : ch.titleEn}
                        </div>
                        <div className="font-display font-bold text-sm text-[#08261B] truncate">
                          {isAr ? pn.titleAr : pn.titleEn}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
