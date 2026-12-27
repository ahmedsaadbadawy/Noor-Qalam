import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from '../components/Icon';
import { MobileMenuDropdown } from '../components/MobileMenuDropdown';
import { KhilafaComicPlate } from '../components/KhilafaComicPlate';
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

type EncFilter = 'all' | KhilafaEncyclopediaItem['category'];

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

function loadCompleted(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_COMPLETED_KEY);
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
  const [bioTabId, setBioTabId] = useState<string>(KHILAFA_CHAPTERS[0].bioTabs[0].id);
  const [viewMode, setViewMode] = useState<'grid' | 'reader'>('reader');
  const [panelIndex, setPanelIndex] = useState<number>(0);
  const [readingMode, setReadingMode] = useState<boolean>(false);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [zoomed, setZoomed] = useState<boolean>(false);

  // Annotations persisted in localStorage
  const [annotations, setAnnotations] = useState<Record<string, PanelAnnotation>>(loadAnnotations);
  const [noteDraft, setNoteDraft] = useState<string>('');
  const [noteEditorOpen, setNoteEditorOpen] = useState<boolean>(false);
  const [notesDrawerOpen, setNotesDrawerOpen] = useState<boolean>(false);

  // Completed chapters & Quiz state
  const [completedIds, setCompletedIds] = useState<string[]>(loadCompleted);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  // Encyclopedia search & filter
  const [encSearch, setEncSearch] = useState<string>('');
  const [encFilter, setEncFilter] = useState<EncFilter>('all');

  // Pointer/Touch swipe tracking
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const [dragOffset, setDragOffset] = useState<number>(0);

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

  const activePanel = activeChapter.panels[clampIndex(panelIndex, activeChapter.panels.length)];
  const activeAnnKey = makeAnnotationKey(activeChapter.id, panelIndex);
  const activeSavedNote = annotations[activeAnnKey]?.note ?? '';
  const totalNotesCount = Object.values(annotations).filter((a) => a.note.trim().length > 0).length;

  // Keep localStorage synced
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ANNOTATIONS_KEY, JSON.stringify(annotations));
    } catch {
      // ignore storage errors
    }
  }, [annotations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(completedIds));
    } catch {
      // ignore
    }
  }, [completedIds]);

  // Reset bioTab, panelIndex, quiz selection when chapter changes
  const selectChapter = useCallback((nextId: string) => {
    const target = KHILAFA_CHAPTERS.find((c) => c.id === nextId);
    if (!target) return;
    playSound('click');
    setBranchId(target.branchId);
    setChapterId(target.id);
    setBioTabId(target.bioTabs[0].id);
    setPanelIndex(0);
    setSelectedAnswer(null);
    setZoomed(false);
    setNoteEditorOpen(false);
  }, []);

  const selectBranch = useCallback((nextBranch: KhilafaBranchId) => {
    playSound('click');
    setBranchId(nextBranch);
    if (nextBranch !== 'encyclopedia') {
      const first = KHILAFA_CHAPTERS.find((c) => c.branchId === nextBranch);
      if (first) {
        setChapterId(first.id);
        setBioTabId(first.bioTabs[0].id);
        setPanelIndex(0);
        setSelectedAnswer(null);
        setNoteEditorOpen(false);
      }
    }
  }, []);

  // Sync draft when switching panel/chapter
  useEffect(() => {
    setNoteDraft(activeSavedNote);
  }, [activeAnnKey, activeSavedNote]);

  const stepPanel = useCallback(
    (delta: number) => {
      setPanelIndex((prev) => {
        const next = clampIndex(prev + delta, activeChapter.panels.length);
        if (next !== prev) playSound('click');
        return next;
      });
      setZoomed(false);
    },
    [activeChapter.panels.length]
  );

  // Keyboard navigation in reader/lightbox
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
      if (viewMode === 'reader' || lightboxOpen) {
        if (e.key === 'ArrowLeft') {
          stepPanel(isAr ? 1 : -1);
        } else if (e.key === 'ArrowRight') {
          stepPanel(isAr ? -1 : 1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [branchId, isAr, lightboxOpen, notesDrawerOpen, stepPanel, viewMode]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoomed) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    setDragOffset(0);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!swipeStartRef.current || zoomed) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    if (Math.abs(dx) > Math.abs(dy)) {
      setDragOffset(Math.max(-90, Math.min(90, dx * 0.45)));
    }
  };

  const handlePointerEnd = (e: React.PointerEvent) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    const dir = resolveSwipeDirection(dx, dy, isAr, 42);
    swipeStartRef.current = null;
    setDragOffset(0);
    if (dir === 'next') stepPanel(1);
    if (dir === 'prev') stepPanel(-1);
  };

  const saveCurrentNote = () => {
    playSound('save');
    setAnnotations((prev) => upsertAnnotation(prev, activeChapter.id, panelIndex, noteDraft));
    setNoteEditorOpen(false);
  };

  const deleteCurrentNote = () => {
    playSound('click');
    setAnnotations((prev) => removeAnnotation(prev, activeChapter.id, panelIndex));
    setNoteDraft('');
    setNoteEditorOpen(false);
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

  // Prev / Next chapter across entire chronicle
  const globalChapterIdx = KHILAFA_CHAPTERS.findIndex((c) => c.id === activeChapter.id);
  const prevChapter = globalChapterIdx > 0 ? KHILAFA_CHAPTERS[globalChapterIdx - 1] : null;
  const nextChapter =
    globalChapterIdx < KHILAFA_CHAPTERS.length - 1 ? KHILAFA_CHAPTERS[globalChapterIdx + 1] : null;

  // Filtered Encyclopedia entries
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

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        readingMode
          ? 'bg-[#F2E9D5] text-[#241B0F]'
          : 'bg-[#FBF9F5] text-[#1C2420]'
      }`}
    >
      {/* Top Editorial Header */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-stone-300/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left: Back & Wordmark */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              onClick={() => {
                playSound('click');
                navigate('/');
              }}
              aria-label={isAr ? 'العودة للرئيسية' : 'Back to portal'}
              className="w-9 h-9 rounded-lg border border-stone-300 bg-white hover:border-[#C99A3B] text-[#0E3F2D] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={17} />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0E3F2D] flex items-center justify-center shrink-0">
                <Icon name="menu_book" size={16} className="text-[#E6C26F]" />
              </div>
              <div className="leading-tight truncate">
                <span className="font-display font-bold text-base sm:text-lg text-[#0E3F2D] block truncate">
                  {isAr ? 'سجل الخلافة والعصور الذهبية' : 'Khilafa & Golden Age'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1 text-xs font-mono font-bold text-[#7A5915] tabular-nums me-1">
              <Icon name="stars" size={14} className="text-[#C99A3B]" />
              {globalXp.toLocaleString()} {isAr ? 'نقطة' : 'XP'}
            </span>

            <button
              onClick={() => {
                playSound('click');
                setNotesDrawerOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-stone-300 bg-white hover:border-[#C99A3B] text-[#0E3F2D] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Icon name="history_edu" size={15} className="text-[#B58325]" />
              <span>{isAr ? 'ملاحظاتي' : 'Notes'}</span>
              {totalNotesCount > 0 && (
                <span className="font-mono text-[#7A5915] tabular-nums">({totalNotesCount})</span>
              )}
            </button>

            <button
              onClick={() => {
                playSound('click');
                setReadingMode((v) => !v);
              }}
              title={isAr ? 'وضع القراءة الدافئ' : 'Warm reading mode'}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                readingMode
                  ? 'bg-[#0E3F2D] text-white border-[#0E3F2D]'
                  : 'bg-white text-[#0E3F2D] border-stone-300 hover:border-[#C99A3B]'
              }`}
            >
              <Icon name="visibility" size={15} />
              <span>{isAr ? 'وضع القراءة' : 'Reading Mode'}</span>
            </button>

            <button
              onClick={toggleSound}
              aria-label={soundEnabled ? (isAr ? 'كتم الصوت' : 'Mute') : isAr ? 'تشغيل الصوت' : 'Unmute'}
              className="hidden sm:flex w-9 h-9 rounded-lg border border-stone-300 bg-white hover:border-[#C99A3B] text-[#0E3F2D] items-center justify-center cursor-pointer"
            >
              <Icon name={soundEnabled ? 'volume_up' : 'volume_off'} size={16} />
            </button>

            <button
              onClick={() => {
                playSound('click');
                toggleLang();
              }}
              className="px-2.5 h-9 rounded-lg border border-stone-300 bg-white hover:border-[#C99A3B] text-[#0E3F2D] font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              {isAr ? 'EN' : 'عربي'}
            </button>

            <MobileMenuDropdown
              dir={isAr ? 'rtl' : 'ltr'}
              ariaLabel={isAr ? 'إعدادات السجل' : 'Chronicle settings'}
              buttonClassName="bg-white border-stone-300 text-[#0E3F2D]"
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
                    <span className="text-[#B58325]">{readingMode ? (isAr ? 'مفعّل' : 'On') : (isAr ? 'متوقف' : 'Off')}</span>
                  </button>
                  <button
                    onClick={() => {
                      setNotesDrawerOpen(true);
                      close();
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg border border-stone-300 bg-white font-bold text-[#0E3F2D]"
                  >
                    <span className="flex items-center gap-2">
                      <Icon name="history_edu" size={15} />
                      {isAr ? 'كل ملاحظاتي المحفوظة' : 'All Saved Notes'}
                    </span>
                    <span className="font-mono tabular-nums text-[#B58325]">{totalNotesCount}</span>
                  </button>
                  <button
                    onClick={() => {
                      toggleSound();
                    }}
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

        {/* Branch Navigation Strip */}
        <div className="border-t border-stone-200/90 bg-[#F5EFE2]/75">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {KHILAFA_BRANCHES.map((branch) => {
              const active = branchId === branch.id;
              return (
                <button
                  key={branch.id}
                  onClick={() => selectBranch(branch.id)}
                  className={`flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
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
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Strict Verification & Visual Ethics Note */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-300/70 pb-3 text-xs text-stone-600">
          <div className="flex items-center gap-2">
            <Icon name="check_circle" size={15} className="text-[#0E3F2D]" />
            <span>
              {isAr
                ? 'جميع الأحاديث النبوية موثّقة حصراً من صحيح البخاري وصحيح مسلم · الرسومات ملتزمة بعدم تصوير الوجوه أو الرؤوس'
                : 'Every prophetic narration is verified strictly from Sahih al-Bukhari or Sahih Muslim · Illustrations depict objects, architecture, or headless hands/sleeves only'}
            </span>
          </div>
          <span className="font-mono tabular-nums text-[#0E3F2D] font-bold">
            <span dir="ltr" className="inline-block">{completedIds.length}/{KHILAFA_CHAPTERS.length}</span>{' '}
            {isAr ? 'فصول مكتملة' : 'completed'}
          </span>
        </div>

        {/* ─────────────── BRANCH VIEW: ENCYCLOPEDIA ─────────────── */}
        {branchId === 'encyclopedia' ? (
          <section className="space-y-6">
            <div className="bg-[#0E3F2D] text-[#FBF9F5] rounded-2xl p-6 sm:p-8 border border-[#C99A3B]/45">
              <div className="text-xs font-semibold text-[#E8C87A] tracking-wide">
                {isAr ? 'الفهرس المرجعي الموثّق' : 'VERIFIED ARCHIVAL INDEX'}
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold mt-2">
                {isAr ? 'الموسوعة المصورة والمصادر المعتمدة' : 'Illustrated Encyclopedia & Sources'}
              </h1>
              <p className="text-sm sm:text-base text-stone-200 mt-2 max-w-2xl leading-relaxed">
                {isAr
                  ? 'ابحث في الأحاديث الصحيحة من البخاري ومسلم، وأعلام العصر الذهبي، والمؤسسات، والمراجع التاريخية المعتمدة.'
                  : 'Search verified narrations from Bukhari & Muslim, Golden Age scholars, civic institutions, and primary sources.'}
              </p>

              {/* Search & Category Controls */}
              <div className="mt-6 flex flex-col md:flex-row gap-3">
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
                    placeholder={isAr ? 'ابحث باسم خليفة، حديث، عالم، أو مصدر...' : 'Search by caliph, hadith, scholar, or source...'}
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
                    className="bg-white rounded-2xl border border-stone-300/80 overflow-hidden flex flex-col hover:border-[#C99A3B] transition-colors"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#102e23]">
                      <KhilafaComicPlate
                        artKind={item.artKind}
                        alt={isAr ? item.titleAr : item.titleEn}
                        isQuran={item.artKind === 'mushaf_golden'}
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col space-y-2.5">
                      <div className="text-[11px] font-semibold text-[#8A631A]">
                        {isAr ? item.eraAr : item.eraEn}
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#0E3F2D]">
                        {isAr ? item.titleAr : item.titleEn}
                      </h3>
                      {item.quoteAr && (
                        <blockquote className="text-sm font-display leading-relaxed text-[#2C2416] bg-[#F5EFE2] p-3 rounded-lg border border-stone-200">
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
                            {isAr ? 'فتح الفصل' : 'Open Chapter'}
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
            {/* Chapter Selector Strip within Active Branch */}
            <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {branchChapters.map((ch) => {
                const active = ch.id === activeChapter.id;
                const done = completedIds.includes(ch.id);
                const annCount = countAnnotationsForChapter(annotations, ch.id);
                return (
                  <button
                    key={ch.id}
                    onClick={() => selectChapter(ch.id)}
                    className={`min-w-[205px] sm:min-w-[225px] text-start p-3.5 rounded-xl border transition-all cursor-pointer shrink-0 flex flex-col justify-between gap-2 ${
                      active
                        ? 'bg-[#0E3F2D] text-[#FBF9F5] border-[#0E3F2D]'
                        : 'bg-white text-[#1C2420] border-stone-300/80 hover:border-[#C99A3B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          active ? 'text-[#E8C87A]' : 'text-[#8A631A]'
                        }`}
                      >
                        {isAr ? ch.reignOrEraAr : ch.reignOrEraEn}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {annCount > 0 && (
                          <span
                            className={`text-[10px] font-mono tabular-nums ${
                              active ? 'text-stone-200' : 'text-stone-500'
                            }`}
                          >
                            {annCount}✎
                          </span>
                        )}
                        {done && (
                          <Icon
                            name="check_circle"
                            size={14}
                            className={active ? 'text-[#E8C87A]' : 'text-[#0E3F2D]'}
                          />
                        )}
                      </div>
                    </div>
                    <div className="font-display font-bold text-sm sm:text-base leading-snug">
                      {isAr ? ch.titleAr : ch.titleEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Hero Archival Banner */}
            <section className="rounded-2xl overflow-hidden bg-[#0E3F2D] text-[#FBF9F5] border border-[#C99A3B]/45">
              <div className="grid lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[#E8C87A]">
                      {isAr ? activeChapter.epithetAr : activeChapter.epithetEn}
                    </div>
                    <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-white">
                      {isAr ? activeChapter.titleAr : activeChapter.titleEn}
                    </h1>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-stone-200 font-mono">
                      <span>{isAr ? activeChapter.lifespanAr : activeChapter.lifespanEn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{isAr ? activeChapter.capitalAr : activeChapter.capitalEn}</span>
                    </div>
                    <p className="text-sm sm:text-base text-stone-100/95 leading-relaxed max-w-2xl pt-1">
                      {isAr ? activeChapter.summaryAr : activeChapter.summaryEn}
                    </p>
                  </div>

                  {/* Clean unboxed archival metrics */}
                  <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/15">
                    {(isAr ? activeChapter.keyStatsAr : activeChapter.keyStatsEn).map((stat) => (
                      <div key={stat.label}>
                        <div className="text-[11px] text-[#E8C87A]">{stat.label}</div>
                        <div className="font-display font-bold text-sm sm:text-base text-white mt-0.5">
                          {stat.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full border-t lg:border-t-0 lg:border-s border-[#C99A3B]/35">
                  <KhilafaComicPlate
                    artKind={activeChapter.heroArt}
                    crop={activeChapter.heroCrop}
                    alt={isAr ? activeChapter.titleAr : activeChapter.titleEn}
                    isQuran={activeChapter.heroArt === 'mushaf_golden'}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#082419]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3.5 start-4 end-4 flex items-center justify-between text-xs text-stone-200">
                    <span className="font-mono tabular-nums">
                      {isAr
                        ? `${activeChapter.panels.length} لوحات مصوّرة`
                        : `${activeChapter.panels.length} Comic Plates`}
                    </span>
                    {chapterNotesCount > 0 && (
                      <button
                        onClick={() => setNotesDrawerOpen(true)}
                        className="text-[#E8C87A] font-bold hover:underline cursor-pointer"
                      >
                        {isAr ? `${chapterNotesCount} ملاحظات` : `${chapterNotesCount} notes`}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 1: Biography & Verified Method */}
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-300/70 pb-3">
                <div>
                  <span className="text-[11px] font-bold text-[#8A631A] uppercase tracking-wider">
                    {isAr ? 'القسم الأول' : 'SECTION ONE'}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0E3F2D]">
                    {isAr ? 'السيرة والمنهج' : 'Biography & Historical Record'}
                  </h2>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                  {activeChapter.bioTabs.map((tab) => {
                    const active = tab.id === activeBioTab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          playSound('click');
                          setBioTabId(tab.id);
                        }}
                        className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0 ${
                          active
                            ? 'bg-[#0E3F2D] text-white'
                            : 'text-stone-600 hover:text-[#0E3F2D] hover:bg-[#EFE7D6]'
                        }`}
                      >
                        {isAr ? tab.labelAr : tab.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-300/80 p-6 sm:p-8 space-y-5">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0E3F2D]">
                  {isAr ? activeBioTab.headingAr : activeBioTab.headingEn}
                </h3>
                <p className="text-sm sm:text-base text-stone-700 leading-8 max-w-4xl">
                  {isAr ? activeBioTab.bodyAr : activeBioTab.bodyEn}
                </p>

                {activeBioTab.quoteAr && (
                  <blockquote className="bg-[#F5EFE2] border border-[#C99A3B]/45 rounded-xl p-5 font-display text-base sm:text-lg text-[#1F170B] leading-relaxed">
                    {isAr ? activeBioTab.quoteAr : activeBioTab.quoteEn}
                  </blockquote>
                )}

                <ul className="space-y-2.5 text-sm text-stone-700">
                  {(isAr ? activeBioTab.pointsAr : activeBioTab.pointsEn).map((pt, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C99A3B] shrink-0" />
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-stone-200 flex items-center gap-2 text-xs text-stone-500">
                  <Icon name="auto_stories" size={14} className="text-[#8A631A]" />
                  <span>
                    {isAr ? 'المرجع: ' : 'Reference: '}
                    {isAr ? activeBioTab.sourceAr : activeBioTab.sourceEn}
                  </span>
                </div>
              </div>
            </section>

            {/* Section 2: Swipeable Comic Pages + Annotations */}
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-300/70 pb-3">
                <div>
                  <span className="text-[11px] font-bold text-[#8A631A] uppercase tracking-wider">
                    {isAr ? 'القسم الثاني' : 'SECTION TWO'}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0E3F2D]">
                    {isAr ? 'صفحات القصة المصورة' : 'Illustrated Comic Pages'}
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex bg-[#EFE7D6] p-1 rounded-lg">
                    <button
                      onClick={() => {
                        playSound('click');
                        setViewMode('reader');
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        viewMode === 'reader' ? 'bg-[#0E3F2D] text-white' : 'text-stone-700'
                      }`}
                    >
                      <Icon name="menu_book" size={14} />
                      {isAr ? 'قارئ بالسحب' : 'Swipe Reader'}
                    </button>
                    <button
                      onClick={() => {
                        playSound('click');
                        setViewMode('grid');
                      }}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        viewMode === 'grid' ? 'bg-[#0E3F2D] text-white' : 'text-stone-700'
                      }`}
                    >
                      <Icon name="grid_view" size={14} />
                      {isAr ? 'عرض الشبكة' : 'Grid View'}
                    </button>
                  </div>
                </div>
              </div>

              {viewMode === 'reader' ? (
                <div className="bg-white rounded-2xl border border-stone-300/80 overflow-hidden">
                  {/* Swipeable Stage */}
                  <div className="grid lg:grid-cols-12">
                    <div
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerEnd}
                      onPointerCancel={() => {
                        swipeStartRef.current = null;
                        setDragOffset(0);
                      }}
                      className="lg:col-span-7 relative aspect-[16/10] bg-[#102e23] overflow-hidden touch-pan-y select-none cursor-grab active:cursor-grabbing"
                    >
                      <div
                        style={{
                          transform: dragOffset ? `translateX(${dragOffset}px)` : undefined,
                          transition: dragOffset ? 'none' : 'transform 220ms ease-out',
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

                      {/* Subtle top controls */}
                      <div className="absolute top-3 start-3 end-3 flex items-center justify-between gap-2 pointer-events-none">
                        <span dir="ltr" className="font-mono text-xs font-bold text-[#FBF9F5] bg-[#082419]/80 px-2.5 py-1 rounded-md tabular-nums">
                          {panelIndex + 1} / {activeChapter.panels.length}
                        </span>
                        <button
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => {
                            playSound('click');
                            setLightboxOpen(true);
                          }}
                          aria-label={isAr ? 'تكبير اللوحة' : 'Expand panel'}
                          className="pointer-events-auto w-8 h-8 rounded-md bg-[#082419]/80 hover:bg-[#0E3F2D] text-[#FBF9F5] flex items-center justify-center cursor-pointer"
                        >
                          <Icon name="maximize" size={15} />
                        </button>
                      </div>

                      {/* Touch-friendly swipe hint at bottom */}
                      <div className="absolute bottom-3 start-3 end-3 flex items-center justify-between text-[11px] text-white/90 pointer-events-none">
                        <span className="bg-[#082419]/75 px-2.5 py-1 rounded-md">
                          {isAr ? activePanel.eraLabelAr : activePanel.eraLabelEn}
                        </span>
                        <span className="bg-[#082419]/75 px-2.5 py-1 rounded-md hidden sm:inline">
                          {isAr ? 'اسحب لتقليب الصفحات' : 'Swipe to turn pages'}
                        </span>
                      </div>
                    </div>

                    {/* Narrative & Annotation Side */}
                    <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-s border-stone-200">
                      <div className="space-y-3">
                        <div className="text-xs font-bold text-[#8A631A]">
                          {isAr ? `اللوحة ${panelIndex + 1}` : `Panel ${panelIndex + 1}`}
                          {' · '}
                          {isAr ? activePanel.eraLabelAr : activePanel.eraLabelEn}
                        </div>
                        <h3 className="font-display text-2xl font-bold text-[#0E3F2D]">
                          {isAr ? activePanel.titleAr : activePanel.titleEn}
                        </h3>
                        <p className="text-sm font-medium text-[#524632] leading-relaxed">
                          {isAr ? activePanel.captionAr : activePanel.captionEn}
                        </p>
                        <p className="text-sm text-stone-700 leading-7 pt-1">
                          {isAr ? activePanel.detailAr : activePanel.detailEn}
                        </p>
                        <div className="pt-2 text-xs text-stone-500 flex items-center gap-1.5">
                          <Icon name="auto_stories" size={13} className="text-[#8A631A]" />
                          <span>{isAr ? activePanel.sourceAr : activePanel.sourceEn}</span>
                        </div>
                      </div>

                      {/* Inline Annotation Module */}
                      <div className="pt-4 border-t border-stone-200 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0E3F2D] flex items-center gap-1.5">
                            <Icon name="history_edu" size={14} className="text-[#B58325]" />
                            {isAr ? 'ملاحظاتي على هذه اللوحة' : 'My Panel Notes'}
                          </span>
                          <button
                            onClick={() => {
                              playSound('click');
                              setNoteEditorOpen((v) => !v);
                            }}
                            className="text-xs font-bold text-[#8A631A] hover:underline cursor-pointer"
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
                              placeholder={
                                isAr
                                  ? 'دوّن تأملك أو فائدتك التاريخية هنا...'
                                  : 'Write your reflection or study note for this panel...'
                              }
                              className="w-full rounded-lg border border-stone-300 bg-[#FBF9F5] p-2.5 text-sm text-[#1C2420] focus:outline-none focus:ring-2 focus:ring-[#C99A3B]"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <button
                                onClick={saveCurrentNote}
                                className="px-3.5 py-2 rounded-lg bg-[#0E3F2D] text-white text-xs font-bold cursor-pointer hover:bg-[#0b3324]"
                              >
                                {isAr ? 'حفظ الملاحظة' : 'Save Note'}
                              </button>
                              {activeSavedNote && (
                                <button
                                  onClick={deleteCurrentNote}
                                  className="px-3 py-2 rounded-lg text-red-700 hover:bg-red-50 text-xs font-bold cursor-pointer"
                                >
                                  {isAr ? 'حذف' : 'Delete'}
                                </button>
                              )}
                            </div>
                          </div>
                        ) : activeSavedNote ? (
                          <p className="text-xs sm:text-sm text-[#2C2416] bg-[#F5EFE2] p-3 rounded-lg border border-[#C99A3B]/35 leading-relaxed whitespace-pre-wrap">
                            {activeSavedNote}
                          </p>
                        ) : (
                          <p className="text-xs text-stone-500">
                            {isAr
                              ? 'لم تُدوّن ملاحظة لهذه اللوحة بعد. تُحفظ ملاحظاتك تلقائياً في متصفحك.'
                              : 'No note yet for this panel. Annotations are saved locally in your browser.'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Reader Navigation Footer */}
                  <div className="px-4 sm:px-6 py-3.5 border-t border-stone-200 bg-[#F5EFE2]/65 flex items-center justify-between gap-3">
                    <button
                      onClick={() => stepPanel(-1)}
                      disabled={panelIndex === 0}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-[#0E3F2D] text-xs font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      <Icon name={isAr ? 'chevron_right' : 'chevron_left'} size={15} />
                      {isAr ? 'الصفحة السابقة' : 'Previous'}
                    </button>

                    <div className="flex items-center gap-1.5">
                      {activeChapter.panels.map((p, idx) => {
                        const hasNote = Boolean(annotations[makeAnnotationKey(activeChapter.id, idx)]?.note);
                        return (
                          <button
                            key={p.id}
                            onClick={() => {
                              playSound('click');
                              setPanelIndex(idx);
                            }}
                            aria-label={`${isAr ? 'لوحة' : 'Panel'} ${idx + 1}`}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              idx === panelIndex
                                ? 'w-7 bg-[#0E3F2D]'
                                : hasNote
                                  ? 'w-2.5 bg-[#C99A3B]'
                                  : 'w-2 bg-stone-300 hover:bg-stone-400'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <button
                      onClick={() => stepPanel(1)}
                      disabled={panelIndex === activeChapter.panels.length - 1}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-[#0E3F2D] text-xs font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {isAr ? 'الصفحة التالية' : 'Next'}
                      <Icon name={isAr ? 'chevron_left' : 'chevron_right'} size={15} />
                    </button>
                  </div>
                </div>
              ) : (
                /* Grid View */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
                        className="group bg-white rounded-xl border border-stone-300/80 hover:border-[#C99A3B] overflow-hidden cursor-pointer transition-colors flex flex-col"
                      >
                        <div className="aspect-[16/10] relative overflow-hidden bg-[#102e23]">
                          <KhilafaComicPlate
                            artKind={panel.artKind}
                            crop={panel.crop}
                            isQuran={panel.isQuran}
                            alt={isAr ? panel.titleAr : panel.titleEn}
                            className="group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <div className="absolute top-2.5 start-2.5 font-mono text-[11px] font-bold bg-[#082419]/80 text-white px-2 py-0.5 rounded tabular-nums">
                            {idx + 1}
                          </div>
                          {pNote && (
                            <div className="absolute top-2.5 end-2.5 text-[11px] font-bold bg-[#C99A3B] text-[#1F1604] px-2 py-0.5 rounded inline-flex items-center gap-1">
                              <Icon name="history_edu" size={11} />
                              {isAr ? 'ملاحظة' : 'Note'}
                            </div>
                          )}
                        </div>
                        <div className="p-4 flex-1 flex flex-col gap-1.5">
                          <div className="text-[11px] font-semibold text-[#8A631A]">
                            {isAr ? panel.eraLabelAr : panel.eraLabelEn}
                          </div>
                          <h3 className="font-display font-bold text-base text-[#0E3F2D]">
                            {isAr ? panel.titleAr : panel.titleEn}
                          </h3>
                          <p className="text-xs text-stone-600 leading-relaxed flex-1">
                            {isAr ? panel.captionAr : panel.captionEn}
                          </p>
                          <div className="pt-2 border-t border-stone-200 text-[11px] text-stone-500 truncate">
                            {isAr ? panel.sourceAr : panel.sourceEn}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 3: Birth-to-Death Chronological Timeline */}
            <section className="space-y-5">
              <div className="border-b border-stone-300/70 pb-3">
                <span className="text-[11px] font-bold text-[#8A631A] uppercase tracking-wider">
                  {isAr ? 'القسم الثالث' : 'SECTION THREE'}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0E3F2D]">
                  {isAr ? 'المحطات والأحداث المفصلية' : 'Chronological Milestones'}
                </h2>
              </div>

              <div className="overflow-x-auto pb-2 no-scrollbar">
                <div className="flex items-stretch gap-4 min-w-max">
                  {activeChapter.timeline.map((evt, idx) => (
                    <div
                      key={`${evt.yearEn}-${idx}`}
                      className="w-[245px] bg-white rounded-xl border border-stone-300/80 p-4 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-mono font-bold text-[#8A631A] tabular-nums">
                          <span>{isAr ? evt.yearAr : evt.yearEn}</span>
                          <span className="w-2 h-2 rounded-full bg-[#0E3F2D]" />
                        </div>
                        <h3 className="font-display font-bold text-base text-[#0E3F2D]">
                          {isAr ? evt.titleAr : evt.titleEn}
                        </h3>
                        <p className="text-xs text-stone-600 leading-relaxed">
                          {isAr ? evt.descAr : evt.descEn}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-stone-200 text-[10px] text-stone-500">
                        {isAr ? evt.sourceAr : evt.sourceEn}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 4: Verified Quick Quiz */}
            <section className="bg-white rounded-2xl border border-stone-300/80 p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold text-[#8A631A] uppercase tracking-wider">
                    {isAr ? 'القسم الرابع · تحقّق من فهمك' : 'SECTION FOUR · CHECKPOINT'}
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0E3F2D] mt-0.5">
                    {isAr ? 'سؤال سريع من الفصل' : 'Quick Chapter Question'}
                  </h2>
                </div>
                {completedIds.includes(activeChapter.id) && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3F2D]">
                    <Icon name="check_circle" size={16} className="text-[#C99A3B]" />
                    {isAr ? 'مكتمل (+50 نقطة)' : 'Completed (+50 XP)'}
                  </span>
                )}
              </div>

              <p className="font-display text-lg text-[#1C2420] leading-relaxed">
                {isAr ? activeChapter.quiz.questionAr : activeChapter.quiz.questionEn}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(isAr ? activeChapter.quiz.optionsAr : activeChapter.quiz.optionsEn).map((opt, idx) => {
                  const isSelected = selectedAnswer === idx;
                  const isCorrect = idx === activeChapter.quiz.answerIndex;
                  const answered = selectedAnswer !== null;
                  let btnStyle = 'bg-[#FBF9F5] border-stone-300 text-[#1C2420] hover:border-[#C99A3B]';
                  if (answered) {
                    if (isCorrect) {
                      btnStyle = 'bg-[#0E3F2D] border-[#0E3F2D] text-white';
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
                      className={`text-start px-4 py-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <div className="bg-[#F5EFE2] rounded-xl border border-[#C99A3B]/45 p-4 space-y-1.5 text-sm">
                  <div className="font-bold text-[#0E3F2D]">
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
            </section>

            {/* Bottom Prev / Next Chapter Navigator */}
            <nav className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              {prevChapter ? (
                <button
                  onClick={() => selectChapter(prevChapter.id)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl border border-stone-300 bg-white hover:border-[#C99A3B] text-start cursor-pointer"
                >
                  <Icon name={isAr ? 'arrow_forward' : 'arrow_back'} size={18} className="text-[#0E3F2D]" />
                  <div>
                    <div className="text-[11px] text-stone-500">{isAr ? 'الفصل السابق' : 'Previous Chapter'}</div>
                    <div className="font-display font-bold text-sm text-[#0E3F2D]">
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
                  className="flex items-center justify-end gap-3 px-4 py-3 rounded-xl border border-[#0E3F2D] bg-[#0E3F2D] hover:bg-[#0b3324] text-end text-white cursor-pointer"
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

      {/* ─────────────── Full-Screen Comic Lightbox ─────────────── */}
      {lightboxOpen && branchId !== 'encyclopedia' && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/88 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[94vh] overflow-y-auto rounded-2xl bg-[#FBF9F5] text-[#1C2420] border border-[#C99A3B]/50 flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-stone-200 flex items-center justify-between gap-2 bg-[#F5EFE2]">
              <div className="text-xs sm:text-sm font-bold text-[#0E3F2D] truncate">
                {isAr ? activeChapter.titleAr : activeChapter.titleEn}
                {' · '}
                <span dir="ltr" className="font-mono tabular-nums text-[#8A631A] inline-block">
                  {panelIndex + 1}/{activeChapter.panels.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setZoomed((z) => !z)}
                  className="px-2.5 h-8 rounded-lg border border-stone-300 bg-white text-xs font-bold text-[#0E3F2D] cursor-pointer"
                >
                  {zoomed ? (isAr ? 'تصغير' : 'Reset') : isAr ? 'تكبير' : 'Zoom'}
                </button>
                <button
                  onClick={() => {
                    setLightboxOpen(false);
                    setZoomed(false);
                  }}
                  aria-label={isAr ? 'إغلاق' : 'Close'}
                  className="w-8 h-8 rounded-lg border border-stone-300 bg-white text-[#0E3F2D] flex items-center justify-center cursor-pointer"
                >
                  <Icon name="close" size={16} />
                </button>
              </div>
            </div>

            {/* Image stage */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              className={`relative bg-[#102e23] overflow-hidden touch-pan-y select-none ${
                zoomed ? 'cursor-zoom-out' : 'cursor-grab'
              } aspect-[16/10] w-full max-h-[58vh]`}
            >
              <div
                style={{
                  transform: zoomed
                    ? 'scale(1.45)'
                    : dragOffset
                      ? `translateX(${dragOffset}px)`
                      : undefined,
                  transition: dragOffset ? 'none' : 'transform 220ms ease-out',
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

            {/* Caption + Controls + Annotation */}
            <div className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-[#8A631A]">
                    {isAr ? activePanel.eraLabelAr : activePanel.eraLabelEn}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0E3F2D]">
                    {isAr ? activePanel.titleAr : activePanel.titleEn}
                  </h3>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    {isAr ? activePanel.detailAr : activePanel.detailEn}
                  </p>
                  <div className="text-xs text-stone-500 pt-1">
                    {isAr ? activePanel.sourceAr : activePanel.sourceEn}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => stepPanel(-1)}
                    disabled={panelIndex === 0}
                    className="px-3 h-9 rounded-lg border border-stone-300 bg-white text-[#0E3F2D] text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    {isAr ? 'السابق' : 'Prev'}
                  </button>
                  <button
                    onClick={() => stepPanel(1)}
                    disabled={panelIndex === activeChapter.panels.length - 1}
                    className="px-3 h-9 rounded-lg bg-[#0E3F2D] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    {isAr ? 'التالي' : 'Next'}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200 space-y-2">
                <label className="block text-xs font-bold text-[#0E3F2D]">
                  {isAr ? 'تدوين ملاحظتك على هذه الصفحة' : 'Annotate this panel'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={isAr ? 'اكتب ملاحظة سريعة...' : 'Write a concise note...'}
                    className="flex-1 h-10 rounded-lg border border-stone-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C99A3B]"
                  />
                  <button
                    onClick={saveCurrentNote}
                    className="h-10 px-4 rounded-lg bg-[#0E3F2D] text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    {isAr ? 'حفظ' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────── All Saved Notes Slide-Over Drawer ─────────────── */}
      {notesDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
          onClick={() => setNotesDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-[#FBF9F5] border-s border-stone-300 flex flex-col shadow-2xl"
          >
            <div className="h-16 px-5 border-b border-stone-200 flex items-center justify-between bg-[#F5EFE2]">
              <div className="font-display font-bold text-lg text-[#0E3F2D] flex items-center gap-2">
                <Icon name="history_edu" size={18} className="text-[#B58325]" />
                {isAr ? `ملاحظاتي المحفوظة (${savedNotesList.length})` : `Saved Notes (${savedNotesList.length})`}
              </div>
              <button
                onClick={() => setNotesDrawerOpen(false)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
                className="w-8 h-8 rounded-lg border border-stone-300 bg-white text-[#0E3F2D] flex items-center justify-center cursor-pointer"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {savedNotesList.length === 0 ? (
                <div className="py-12 text-center text-sm text-stone-500">
                  {isAr
                    ? 'لم تُدوّن أي ملاحظة بعد. افتح أي لوحة وأضف تأمّلاتك لتظهر هنا.'
                    : 'No annotations saved yet. Add a note on any comic panel to see it here.'}
                </div>
              ) : (
                savedNotesList.map((entry) => {
                  const ch = KHILAFA_CHAPTERS.find((c) => c.id === entry.chapterId);
                  const pn = ch?.panels[entry.panelIndex];
                  return (
                    <div
                      key={entry.key}
                      className="bg-white rounded-xl border border-stone-300/80 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#0E3F2D] truncate">
                          {ch ? (isAr ? ch.titleAr : ch.titleEn) : entry.chapterId}
                        </span>
                        <span className="font-mono text-[#8A631A] shrink-0">
                          {isAr ? `لوحة ${entry.panelIndex + 1}` : `Panel ${entry.panelIndex + 1}`}
                        </span>
                      </div>
                      {pn && (
                        <div className="text-[11px] text-stone-500">
                          {isAr ? pn.titleAr : pn.titleEn}
                        </div>
                      )}
                      <p className="text-xs sm:text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">
                        {entry.note}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-stone-200 text-[11px]">
                        <button
                          onClick={() => {
                            if (ch) {
                              selectChapter(ch.id);
                              setPanelIndex(entry.panelIndex);
                              setViewMode('reader');
                              setNotesDrawerOpen(false);
                            }
                          }}
                          className="font-bold text-[#0E3F2D] hover:underline cursor-pointer"
                        >
                          {isAr ? 'انتقل للوحة' : 'Jump to panel'}
                        </button>
                        <button
                          onClick={() => {
                            setAnnotations((prev) =>
                              removeAnnotation(prev, entry.chapterId, entry.panelIndex)
                            );
                          }}
                          className="text-red-700 hover:underline font-bold cursor-pointer"
                        >
                          {isAr ? 'حذف' : 'Delete'}
                        </button>
                      </div>
                    </div>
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
