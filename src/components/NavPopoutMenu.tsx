import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Lightbulb,
  Loader2,
  Mic,
  Music2,
  Repeat,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  BASE_MOODS,
  INSTRUMENT_CATEGORY_TABS,
  INSTRUMENT_LIST,
  INSTRUMENT_METADATA,
  KHMER_POETIC_METERS,
  LANGUAGES_LIST,
  MUSIC_STYLES,
  SINGERS_LIST,
  SMART_ENSEMBLE_PRESETS,
  SMART_TOPIC_CATEGORIES,
  SMART_TOPIC_PRESETS,
  SONG_DURATIONS,
  TEMPOS,
  VOCAL_SPEEDS,
} from '../data/musicCatalog';
import type { KhmerPoeticMeterId, TitleSuggestion } from '../data/musicCatalog';
import { QUICK_NEON_COLORS, STUDIO_NEON_FX } from '../utils/theme';
import type { StudioThemeConfig } from '../utils/theme';
import { KhmerMeterPanel } from './KhmerMeterPanel';

export type NavSectionId = 'topic' | 'style' | 'instruments' | 'vocals' | 'meter' | 'neon';

export interface NavPopoutMenuProps {
  language: string;
  onLanguageChange: (lang: string) => void;
  title: string;
  onTitleChange: (val: string) => void;
  titleSuggestions: TitleSuggestion[];
  onPickTitleSuggestion: (rawTitle: string) => void;
  topicIdea: string;
  onTopicChange: (val: string) => void;
  onPickTopicPreset: (text: string, cat: string) => void;
  onGenerateTitle: () => void;
  isGeneratingTitle: boolean;
  onRandomTitle: () => void;
  onFindTrending: () => void;
  isFetchingTrend: boolean;

  style: string;
  subStyle: string;
  onSelectStyle: (genre: string, sub?: string) => void;

  instruments: string[];
  onToggleInstrument: (inst: string) => void;
  onPromoteInstrument: (inst: string) => void;
  onApplyPresetInstruments: (list: string[]) => void;
  onMatchStyleInstruments: () => void;
  onShuffleInstruments: () => void;
  onAiSmartInstruments: () => void;
  isOptimizingInstruments: boolean;
  aiInstrumentReason: string;

  singer: string;
  onSingerChange: (singer: string) => void;
  isInstrumentalOnly: boolean;
  onToggleInstrumental: (val: boolean) => void;
  vocalSpeed: string;
  onVocalSpeedChange: (speed: string) => void;
  onSmartVocalSpeed: () => void;
  isOptimizingVocalSpeed: boolean;
  hasLyrics: boolean;
  onSyncVocalPaceToLyrics: () => void;
  mood: string;
  onMoodChange: (mood: string) => void;
  tempo: string;
  onTempoChange: (tempo: string) => void;
  duration: string;
  onDurationChange: (dur: string) => void;

  khmerMeter: KhmerPoeticMeterId;
  onKhmerMeterChange: (id: KhmerPoeticMeterId) => void;
  onApplyMeterToLyrics: () => void;
  onGenerateLyrics: () => void;
  isGeneratingLyrics: boolean;
  isAnalyzingLyrics: boolean;

  studioTheme: StudioThemeConfig;
  onStudioThemeChange: (next: StudioThemeConfig) => void;

  isAnyAiLoading: boolean;
  onJumpToSection: (section: NavSectionId) => void;
  placement?: 'vertical-right' | 'horizontal-below';
}

const NAV_ITEMS: { id: NavSectionId; label: string; title: string; icon: typeof Sparkles }[] = [
  { id: 'topic', label: 'ប្រធានបទ', title: 'ភាសា ចំណងជើង និងប្រធានបទ', icon: Sparkles },
  { id: 'style', label: 'ស្ទីលភ្លេង', title: 'ប្រភេទតន្ត្រី និងរចនាប័ទ្ម', icon: Music2 },
  { id: 'instruments', label: 'ឧបករណ៍', title: 'ឧបករណ៍តន្ត្រី', icon: SlidersHorizontal },
  { id: 'vocals', label: 'សំឡេង', title: 'សំឡេង ចង្វាក់ អារម្មណ៍ និងរយៈពេល', icon: Mic },
  { id: 'meter', label: 'ទម្រង់កាព្យ', title: 'ទម្រង់កាព្យបុរាណខ្មែរ', icon: BookOpen },
  { id: 'neon', label: 'ពណ៌ Neon', title: 'ពណ៌ពន្លឺ Neon ប៊ូតុងបង្កើត', icon: Zap },
];

export function NavPopoutMenu(props: NavPopoutMenuProps) {
  const [openMenu, setOpenMenu] = useState<NavSectionId | null>(null);
  const [isPinned, setIsPinned] = useState<boolean>(false);
  const [launchNonce, setLaunchNonce] = useState<number>(0);
  const [topicCat, setTopicCat] = useState<string>('all');
  const [instCat, setInstCat] = useState<string>('all');
  const [browseGenre, setBrowseGenre] = useState<string>(props.style);
  const [neonSlot, setNeonSlot] = useState<'primary' | 'secondary'>('primary');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Partial<Record<NavSectionId, HTMLButtonElement | null>>>({});
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setBrowseGenre(props.style);
  }, [props.style]);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const closeAll = () => {
    clearCloseTimer();
    setOpenMenu(null);
    setIsPinned(false);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  const isVertical = props.placement === 'vertical-right';

  const updatePosition = useCallback(() => {
    const triggerEl = containerRef.current;
    const panelEl = panelRef.current;
    if (!triggerEl || !panelEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const activeBtn = openMenu ? buttonRefs.current[openMenu] : null;
    const btnRect = activeBtn?.getBoundingClientRect() ?? rect;
    const measuredHeight = panelEl.offsetHeight || 420;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (isVertical) {
      const left = Math.max(8, Math.round(rect.right));
      const idealTop = rect.top - 16;
      const maxTop = Math.max(72, vh - measuredHeight - 16);
      const top = Math.round(Math.max(72, Math.min(idealTop, maxTop)));
      const rawOriginY = btnRect.top + btnRect.height / 2 - top;
      const originY = Math.round(Math.max(34, Math.min(measuredHeight - 34, rawOriginY)));
      panelEl.style.setProperty('--nav-pop-left', `${left}px`);
      panelEl.style.setProperty('--nav-pop-top', `${top}px`);
      panelEl.style.setProperty('--nav-pop-origin-y', `${originY}px`);
    } else {
      const panelWidth = Math.min(vw - 24, 760);
      const left = Math.round(Math.max(12, Math.min(rect.left, vw - panelWidth - 12)));
      const maxTop = Math.max(64, vh - Math.min(measuredHeight, 400) - 12);
      const top = Math.round(Math.max(64, Math.min(rect.bottom, maxTop)));
      const rawOriginX = btnRect.left + btnRect.width / 2 - left;
      const originX = Math.round(Math.max(34, Math.min(panelWidth - 34, rawOriginX)));
      panelEl.style.setProperty('--nav-pop-left', `${left}px`);
      panelEl.style.setProperty('--nav-pop-top', `${top}px`);
      panelEl.style.setProperty('--nav-pop-origin-x', `${originX}px`);
    }
  }, [isVertical, openMenu]);

  useLayoutEffect(() => {
    if (!openMenu) return;
    updatePosition();
  }, [
    openMenu,
    isVertical,
    updatePosition,
    props.titleSuggestions.length,
    props.instruments.length,
    props.isInstrumentalOnly,
    props.khmerMeter,
    props.studioTheme.neonFx,
  ]);

  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      const inTrigger = containerRef.current?.contains(target) ?? false;
      const inPanel = panelRef.current?.contains(target) ?? false;
      if (!inTrigger && !inPanel) {
        closeAll();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAll();
      }
    };

    let rafId = 0;
    const handleViewportChange = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updatePosition();
      });
    };

    const mq = window.matchMedia('(min-width: 1024px)');
    const handleBreakpointChange = () => closeAll();

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleViewportChange, { passive: true });
    window.addEventListener('resize', handleViewportChange, { passive: true });
    mq.addEventListener('change', handleBreakpointChange);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
      mq.removeEventListener('change', handleBreakpointChange);
    };
  }, [openMenu, updatePosition]);

  const handleMouseEnterTrigger = (id: NavSectionId, pointerType: string) => {
    if (pointerType !== 'mouse') return;
    clearCloseTimer();
    setOpenMenu(id);
    if (id === 'style') {
      setBrowseGenre(props.style);
    }
  };

  const handleMouseEnterPanel = (pointerType: string) => {
    if (pointerType !== 'mouse') return;
    clearCloseTimer();
  };

  const handleMouseLeaveArea = (pointerType: string) => {
    if (pointerType !== 'mouse' || isPinned) return;
    if (
      document.activeElement instanceof HTMLElement &&
      panelRef.current?.contains(document.activeElement) &&
      (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')
    ) {
      return;
    }
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 240);
  };

  const handleTriggerClick = (id: NavSectionId) => {
    clearCloseTimer();
    if (openMenu === id && isPinned) {
      setOpenMenu(null);
      setIsPinned(false);
      return;
    }
    if (id === 'style') {
      setBrowseGenre(props.style);
    }
    setOpenMenu(id);
    setIsPinned(true);
    setLaunchNonce((n) => n + 1);
  };

  const filteredTopics = useMemo(
    () =>
      topicCat === 'all'
        ? SMART_TOPIC_PRESETS
        : SMART_TOPIC_PRESETS.filter((p) => p.cat === topicCat),
    [topicCat],
  );

  const filteredInstruments = useMemo(
    () =>
      instCat === 'all'
        ? INSTRUMENT_LIST
        : INSTRUMENT_LIST.filter((inst) => INSTRUMENT_METADATA[inst]?.cat === instCat),
    [instCat],
  );

  const genres = useMemo(() => Object.keys(MUSIC_STYLES), []);
  const activeSubStyles = MUSIC_STYLES[browseGenre] ?? MUSIC_STYLES[props.style] ?? [];

  const handleJump = (id: NavSectionId) => {
    closeAll();
    props.onJumpToSection(id);
  };

  const activeMeterInfo =
    KHMER_POETIC_METERS.find((m) => m.id === props.khmerMeter) ?? KHMER_POETIC_METERS[0];
  const activeNeonFx =
    STUDIO_NEON_FX.find((n) => n.id === props.studioTheme.neonFx) ?? STUDIO_NEON_FX[0];

  return (
    <div
      ref={containerRef}
      onPointerLeave={(e) => handleMouseLeaveArea(e.pointerType)}
      className="relative w-full"
    >
      <nav
        aria-label="ផ្នែករៀបចំ"
        className={
          isVertical
            ? 'flex flex-col gap-3.5 xl:gap-4 w-full text-sm font-medium'
            : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 lg:inline-flex lg:flex-wrap lg:w-auto gap-3 sm:gap-3.5 lg:gap-4 w-full text-[13px] sm:text-sm font-medium'
        }
      >
        {NAV_ITEMS.map(({ id, label, title, icon: Icon }) => {
          const isOpen = openMenu === id;
          const isConfigured =
            (id === 'meter' && props.khmerMeter !== 'auto') ||
            (id === 'neon' && props.studioTheme.neonFx === 'custom');
          return (
            <button
              key={id}
              ref={(el) => {
                buttonRefs.current[id] = el;
              }}
              type="button"
              title={title}
              data-push-strength="strong"
              data-sfx={isOpen && isPinned ? 'close' : 'popout'}
              aria-expanded={isOpen}
              aria-haspopup="dialog"
              onPointerEnter={(e) => handleMouseEnterTrigger(id, e.pointerType)}
              onClick={() => handleTriggerClick(id)}
              className={`inline-flex items-center justify-between gap-2 rounded-xl border transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                isVertical
                  ? 'w-full px-3.5 py-3 hover:translate-x-1'
                  : 'px-3.5 py-2.5 lg:px-4 hover:-translate-y-px'
              } ${
                isOpen
                  ? 'btn-2027-ai text-st-hi font-semibold nav-btn-active-glow'
                  : isConfigured
                    ? 'btn-2027-ai text-st-hi font-medium'
                    : 'btn-2027-secondary text-st-sub'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Icon
                  size={14}
                  aria-hidden="true"
                  className={`shrink-0 ${
                    isOpen || isConfigured ? 'text-st-accent' : 'text-st-dim'
                  }`}
                />
                <span className="truncate">{label}</span>
              </span>
              {isVertical ? (
                <ChevronRight
                  size={13}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform duration-150 ${
                    isOpen ? 'translate-x-0.5 text-st-accent' : 'text-st-dim'
                  }`}
                />
              ) : (
                <ChevronDown
                  size={13}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform duration-150 ${
                    isOpen ? 'rotate-180 text-st-accent' : 'text-st-dim'
                  }`}
                />
              )}
            </button>
          );
        })}
      </nav>

      {openMenu &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={panelRef}
            role="dialog"
            aria-label={NAV_ITEMS.find((i) => i.id === openMenu)?.label}
            onPointerEnter={(e) => handleMouseEnterPanel(e.pointerType)}
            onPointerLeave={(e) => handleMouseLeaveArea(e.pointerType)}
            className={isVertical ? 'nav-popout-right' : 'nav-popout-below'}
          >
          <div
            key={`${openMenu}-${launchNonce}`}
            className={`${
              isVertical ? 'nav-pop-in-right' : 'nav-pop-in'
            } nav-balloon-shell`}
          >
            {isVertical ? (
              <svg
                viewBox="0 0 20 38"
                aria-hidden="true"
                className="nav-nozzle-left"
              >
                <path
                  className="nav-nozzle-fill"
                  d="M 21 2 L 19 2 C 13.5 6.5, 10.5 13, 5.5 15.2 C 3.8 15.9, 2.6 15, 1.8 14.3 C 1.1 13.7, 1 15.5, 1 19 C 1 22.5, 1.1 24.3, 1.8 23.7 C 2.6 23, 3.8 22.1, 5.5 22.8 C 10.5 25, 13.5 31.5, 19 36 L 21 36 Z"
                />
                <path
                  className="nav-nozzle-stroke"
                  d="M 19.5 2.2 C 13.5 6.5, 10.5 13, 5.5 15.2 C 3.8 15.9, 2.6 15, 1.8 14.3 C 1.1 13.7, 1 15.5, 1 19 C 1 22.5, 1.1 24.3, 1.8 23.7 C 2.6 23, 3.8 22.1, 5.5 22.8 C 10.5 25, 13.5 31.5, 19.5 35.8"
                />
                <path className="nav-nozzle-tie" d="M 5.6 15.5 L 5.6 22.5" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 38 20"
                aria-hidden="true"
                className="nav-nozzle-top"
              >
                <path
                  className="nav-nozzle-fill"
                  d="M 2 21 L 2 19 C 6.5 13.5, 13 10.5, 15.2 5.5 C 15.9 3.8, 15 2.6, 14.3 1.8 C 13.7 1.1, 15.5 1, 19 1 C 22.5 1, 24.3 1.1, 23.7 1.8 C 23 2.6, 22.1 3.8, 22.8 5.5 C 25 10.5, 31.5 13.5, 36 19 L 36 21 Z"
                />
                <path
                  className="nav-nozzle-stroke"
                  d="M 2.2 19.5 C 6.5 13.5, 13 10.5, 15.2 5.5 C 15.9 3.8, 15 2.6, 14.3 1.8 C 13.7 1.1, 15.5 1, 19 1 C 22.5 1, 24.3 1.1, 23.7 1.8 C 23 2.6, 22.1 3.8, 22.8 5.5 C 25 10.5, 31.5 13.5, 35.8 19.5"
                />
                <path className="nav-nozzle-tie" d="M 15.5 5.6 L 22.5 5.6" />
              </svg>
            )}
          <div className="nav-balloon-card studio-popover-shadow flex flex-col max-h-[calc(100vh-88px)]">
            {/* Pop-out Header */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-st-line bg-st-panel shrink-0">
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold text-st-hi">
                  {openMenu === 'topic' && '01. ភាសា ចំណងជើង និងប្រធានបទ'}
                  {openMenu === 'style' && '02. ប្រភេទតន្ត្រី និងរចនាប័ទ្ម'}
                  {openMenu === 'instruments' && `03. ឧបករណ៍តន្ត្រី (${props.instruments.length}/6)`}
                  {openMenu === 'vocals' && '04. សំឡេង ចង្វាក់ អារម្មណ៍ និងរយៈពេល'}
                  {openMenu === 'meter' && '05. ទម្រង់កាព្យបុរាណខ្មែរ'}
                  {openMenu === 'neon' && '06. ពណ៌ពន្លឺ Neon ប៊ូតុងបង្កើត'}
                </h3>
                <p className="text-xs text-st-muted truncate mt-0.5">
                  {openMenu === 'topic' && (props.topicIdea || props.title || 'ជ្រើសប្រធានបទ ឬឱ្យ AI គិតចំណងជើងភ្លាមៗ')}
                  {openMenu === 'style' && `${props.style} · ${props.subStyle}`}
                  {openMenu === 'instruments' &&
                    (props.instruments.length > 0
                      ? props.instruments.join(' · ')
                      : 'ជ្រើសវង់ភ្លេងស្រាប់ ឬឧបករណ៍រហូតដល់ ៦')}
                  {openMenu === 'vocals' &&
                    `${props.isInstrumentalOnly ? 'ភ្លេងសុទ្ធ ១០០%' : props.singer} · ${props.tempo} · ${props.mood}`}
                  {openMenu === 'meter' &&
                    `${activeMeterInfo.name} · ${activeMeterInfo.syllablePattern} · ${activeMeterInfo.linesPerStanza}`}
                  {openMenu === 'neon' &&
                    (props.studioTheme.neonFx === 'custom'
                      ? `${activeNeonFx.label} (${props.studioTheme.customNeonPrimary.toUpperCase()} / ${props.studioTheme.customNeonSecondary.toUpperCase()})`
                      : `${activeNeonFx.label} · ${activeNeonFx.subtitle}`)}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {openMenu !== 'meter' && openMenu !== 'neon' && (
                  <button
                    type="button"
                    onClick={() => handleJump(openMenu)}
                    className="btn-2027-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>បើកផ្ទាំងលម្អិត</span>
                    <ArrowDownRight size={13} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeAll}
                  aria-label="បិទផ្ទាំង"
                  className="p-1.5 text-st-muted hover:text-st-hi hover:bg-st-surface rounded-md transition-colors cursor-pointer shrink-0"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Panel 1: Topic */}
            {openMenu === 'topic' && (
              <div className="p-4 space-y-3 max-h-[74vh] overflow-y-auto studio-scroll">
                <div className="flex flex-wrap items-center gap-1">
                  {LANGUAGES_LIST.map((lang) => {
                    const active = props.language === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => props.onLanguageChange(lang)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-st-accent/18 text-st-accent-soft'
                            : 'bg-st-surface text-st-muted hover:bg-st-surface-2 hover:text-st-hi'
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <label htmlFor="pop-song-title" className="block text-[11px] font-medium text-st-muted">
                      ចំណងជើងបទចម្រៀង
                    </label>
                    <input
                      id="pop-song-title"
                      type="text"
                      value={props.title}
                      onFocus={() => setIsPinned(true)}
                      onChange={(e) => props.onTitleChange(e.target.value)}
                      placeholder="ឧ. អនុស្សាវរីយ៍ស្ទឹងសង្កែ..."
                      className="w-full bg-st-canvas border border-st-line-2 rounded-lg px-3 py-2 text-xs sm:text-sm text-st-main placeholder-st-dim focus:outline-none focus:border-st-accent"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="pop-topic-idea" className="block text-[11px] font-medium text-st-muted">
                      គំនិត ឬ សាច់រឿងសង្ខេប
                    </label>
                    <input
                      id="pop-topic-idea"
                      type="text"
                      value={props.topicIdea}
                      onFocus={() => setIsPinned(true)}
                      onChange={(e) => props.onTopicChange(e.target.value)}
                      placeholder="សរសេរគំនិតបទ ឬជ្រើសខាងក្រោម..."
                      className="w-full bg-st-canvas border border-st-line-2 rounded-lg px-3 py-2 text-xs sm:text-sm text-st-main placeholder-st-dim focus:outline-none focus:border-st-accent"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={props.isGeneratingTitle || props.isAnyAiLoading}
                    onClick={() => {
                      setIsPinned(true);
                      props.onGenerateTitle();
                    }}
                    className={`btn-2027-ai inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-md cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
                      props.isGeneratingTitle ? 'btn-neon-generating' : ''
                    }`}
                  >
                    {props.isGeneratingTitle ? (
                      <Loader2 size={13} className="animate-spin btn-neon-icon" aria-hidden="true" />
                    ) : (
                      <Lightbulb size={13} aria-hidden="true" />
                    )}
                    <span>AI គិតចំណងជើង</span>
                  </button>
                  <button
                    type="button"
                    onClick={props.onRandomTitle}
                    className="btn-2027-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Shuffle size={13} aria-hidden="true" />
                    <span>ចៃដន្យ</span>
                  </button>
                  <button
                    type="button"
                    disabled={props.isFetchingTrend || props.isAnyAiLoading}
                    onClick={() => {
                      setIsPinned(true);
                      props.onFindTrending();
                    }}
                    className={`btn-2027-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
                      props.isFetchingTrend ? 'btn-neon-generating' : ''
                    }`}
                  >
                    {props.isFetchingTrend ? (
                      <Loader2 size={13} className="animate-spin btn-neon-icon" aria-hidden="true" />
                    ) : (
                      <TrendingUp size={13} aria-hidden="true" />
                    )}
                    <span>គំនិតពេញនិយម</span>
                  </button>
                </div>

                {props.titleSuggestions.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {props.titleSuggestions.map((item, idx) => (
                      <button
                        key={`${item.title}-${idx}`}
                        type="button"
                        onClick={() => props.onPickTitleSuggestion(item.title)}
                        className="text-left px-3 py-1.5 rounded-lg bg-st-surface hover:bg-st-surface-2 transition-colors cursor-pointer"
                      >
                        <span className="block text-[10px] text-st-muted truncate">
                          {item.styleName}
                        </span>
                        <span className="block text-xs font-medium text-st-main truncate">
                          {item.title}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-1 overflow-x-auto pb-0.5 studio-scroll border-t border-st-line pt-3">
                  {SMART_TOPIC_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setTopicCat(cat.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        topicCat === cat.id
                          ? 'bg-st-hover text-st-hi'
                          : 'text-st-muted hover:text-st-sub hover:bg-st-surface'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-1 studio-scroll">
                  {filteredTopics.map((preset) => {
                    const active = props.topicIdea === preset.text;
                    return (
                      <button
                        key={preset.text}
                        type="button"
                        onClick={() => {
                          props.onPickTopicPreset(preset.text, preset.cat);
                          closeAll();
                        }}
                        className={`flex items-center justify-between gap-2 text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                          active
                            ? 'bg-st-accent/15 text-st-accent-soft'
                            : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                        }`}
                      >
                        <span className="line-clamp-1">{preset.text}</span>
                        {active && <Check size={13} className="text-st-accent shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Panel 2: Style & Sub-style */}
            {openMenu === 'style' && (
              <div className="grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x divide-st-line max-h-[70vh]">
                <div className="sm:col-span-5 p-2.5 space-y-0.5 max-h-56 sm:max-h-[420px] overflow-y-auto studio-scroll">
                  <p className="px-2.5 py-1 text-[11px] font-medium text-st-dim">
                    ប្រភេទតន្ត្រីចម្បង ({genres.length})
                  </p>
                  {genres.map((genre) => {
                    const isSelected = props.style === genre;
                    const isBrowsing = browseGenre === genre;
                    return (
                      <button
                        key={genre}
                        type="button"
                        onPointerEnter={(e) => {
                          if (e.pointerType === 'mouse') setBrowseGenre(genre);
                        }}
                        onClick={() => {
                          setBrowseGenre(genre);
                          props.onSelectStyle(genre);
                        }}
                        className={`w-full flex items-center justify-between gap-2 text-left px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-st-accent/15 text-st-accent-soft'
                            : isBrowsing
                              ? 'bg-st-surface text-st-hi'
                              : 'text-st-sub hover:bg-st-surface hover:text-st-hi'
                        }`}
                      >
                        <span className="truncate">{genre}</span>
                        <span className="text-[11px] font-mono tabular-nums text-st-dim shrink-0">
                          {MUSIC_STYLES[genre].length}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="sm:col-span-7 p-3 space-y-2 max-h-64 sm:max-h-[420px] overflow-y-auto studio-scroll">
                  <p className="px-1 text-[11px] font-medium text-st-dim">
                    រចនាប័ទ្មលម្អិត · {browseGenre}
                  </p>
                  <div className="grid grid-cols-1 gap-1">
                    {activeSubStyles.map((sub) => {
                      const active = props.style === browseGenre && props.subStyle === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => {
                            props.onSelectStyle(browseGenre, sub);
                            closeAll();
                          }}
                          className={`flex items-center justify-between gap-2 text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-st-accent/18 text-st-accent-soft font-medium'
                              : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                          }`}
                        >
                          <span>{sub}</span>
                          {active && <Check size={13} className="text-st-accent shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Panel 3: Instruments */}
            {openMenu === 'instruments' && (
              <div className="p-4 space-y-3.5 max-h-[70vh] overflow-y-auto studio-scroll">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {props.instruments.length === 0 ? (
                      <span className="text-xs text-st-dim">មិនទាន់បានជ្រើសឧបករណ៍</span>
                    ) : (
                      props.instruments.map((inst, idx) => (
                        <span
                          key={inst}
                          className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-md text-xs bg-st-surface text-st-main"
                        >
                          <button
                            type="button"
                            onClick={() => props.onPromoteInstrument(inst)}
                            title="ចុចដើម្បីដាក់ជា Lead មុខគេ"
                            className="cursor-pointer hover:text-st-accent-soft whitespace-nowrap"
                          >
                            {idx === 0 && (
                              <span className="text-[10px] font-mono text-st-accent mr-1">
                                LEAD
                              </span>
                            )}
                            {inst}
                          </button>
                          <button
                            type="button"
                            onClick={() => props.onToggleInstrument(inst)}
                            aria-label={`ដក ${inst}`}
                            className="p-0.5 text-st-dim hover:text-st-err cursor-pointer"
                          >
                            <X size={11} aria-hidden="true" />
                          </button>
                        </span>
                      ))
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={props.onMatchStyleInstruments}
                      className="btn-2027-secondary px-2.5 py-1 text-[13px] font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0"
                    >
                      តាមស្ទីល
                    </button>
                    <button
                      type="button"
                      onClick={props.onShuffleInstruments}
                      className="btn-2027-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Shuffle size={12} aria-hidden="true" />
                      <span>ចៃដន្យ</span>
                    </button>
                    <button
                      type="button"
                      disabled={props.isOptimizingInstruments || props.isAnyAiLoading}
                      onClick={() => {
                        setIsPinned(true);
                        props.onAiSmartInstruments();
                      }}
                      className={`btn-2027-ai inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-semibold rounded-md cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
                        props.isOptimizingInstruments ? 'btn-neon-generating' : ''
                      }`}
                    >
                      {props.isOptimizingInstruments ? (
                        <Loader2 size={13} className="animate-spin btn-neon-icon" aria-hidden="true" />
                      ) : (
                        <Sparkles size={13} aria-hidden="true" />
                      )}
                      <span>AI រៀបចំ</span>
                    </button>
                  </div>
                </div>

                {props.aiInstrumentReason && (
                  <p className="text-xs text-st-sub bg-st-surface rounded-lg px-3 py-2 leading-relaxed">
                    {props.aiInstrumentReason}
                  </p>
                )}

                <div className="space-y-1.5 border-t border-st-line pt-3">
                  <p className="text-[11px] font-medium text-st-dim">វង់ភ្លេងស្រាប់</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {SMART_ENSEMBLE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          props.onApplyPresetInstruments(preset.instruments);
                          closeAll();
                        }}
                        className="text-left px-3 py-2 rounded-lg bg-st-surface hover:bg-st-surface-2 transition-colors cursor-pointer"
                      >
                        <span className="block text-xs font-medium text-st-main">
                          {preset.label}
                        </span>
                        <span className="block text-[11px] text-st-muted truncate mt-0.5">
                          {preset.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-st-line pt-3">
                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5 studio-scroll">
                    {INSTRUMENT_CATEGORY_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setInstCat(tab.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          instCat === tab.id
                            ? 'bg-st-hover text-st-hi'
                            : 'text-st-muted hover:text-st-sub hover:bg-st-surface'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1 studio-scroll">
                    {filteredInstruments.map((inst) => {
                      const active = props.instruments.includes(inst);
                      const disabled = !active && props.instruments.length >= 6;
                      return (
                        <button
                          key={inst}
                          type="button"
                          disabled={disabled}
                          onClick={() => props.onToggleInstrument(inst)}
                          className={`px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed whitespace-nowrap ${
                            active
                              ? 'bg-st-accent/18 text-st-accent-soft font-medium'
                              : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                          }`}
                        >
                          {inst}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Panel 4: Vocals, Tempo, Mood & Duration */}
            {openMenu === 'vocals' && (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto studio-scroll">
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-st-dim">អ្នកច្រៀង និងសំឡេង</p>
                    <div className="grid grid-cols-1 gap-1 max-h-56 overflow-y-auto pr-1 studio-scroll">
                      {SINGERS_LIST.map((s) => {
                        const active = props.singer === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => props.onSingerChange(s)}
                            className={`flex items-center justify-between gap-2 text-left px-3 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                              active
                                ? 'bg-st-accent/18 text-st-accent-soft font-medium'
                                : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                            }`}
                          >
                            <span className="truncate">{s}</span>
                            {active && <Check size={12} className="text-st-accent shrink-0" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {!props.isInstrumentalOnly && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-medium text-st-dim">ល្បឿនច្រៀង</p>
                        <div className="flex items-center gap-1">
                          {props.hasLyrics && (
                            <button
                              type="button"
                              onClick={props.onSyncVocalPaceToLyrics}
                              className="btn-2027-secondary inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Repeat size={11} aria-hidden="true" />
                              <span>បង្កប់ទំនុក</span>
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={props.isOptimizingVocalSpeed || props.isAnyAiLoading}
                            onClick={() => {
                              setIsPinned(true);
                              props.onSmartVocalSpeed();
                            }}
                            className={`btn-2027-ai inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded cursor-pointer disabled:opacity-45 whitespace-nowrap shrink-0 ${
                              props.isOptimizingVocalSpeed ? 'btn-neon-generating' : ''
                            }`}
                          >
                            {props.isOptimizingVocalSpeed ? (
                              <Loader2 size={11} className="animate-spin btn-neon-icon" aria-hidden="true" />
                            ) : (
                              <Wand2 size={11} aria-hidden="true" />
                            )}
                            <span>AI វិភាគ</span>
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {VOCAL_SPEEDS.map((sp) => {
                          const active = props.vocalSpeed === sp.label;
                          return (
                            <button
                              key={sp.id}
                              type="button"
                              onClick={() => props.onVocalSpeedChange(sp.label)}
                              className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-st-accent/18 text-st-accent-soft font-medium'
                                  : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                              }`}
                            >
                              {sp.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-st-dim">ល្បឿនភ្លេង (Tempo)</p>
                    <div className="flex flex-wrap gap-1.5">
                      {TEMPOS.map((t) => {
                        const active = props.tempo === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => props.onTempoChange(t)}
                            className={`px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-st-accent/18 text-st-accent-soft font-medium'
                                : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                            }`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-st-dim">អារម្មណ៍បទ</p>
                    <div className="flex flex-wrap gap-1.5">
                      {BASE_MOODS.map((m) => {
                        const active = props.mood === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => props.onMoodChange(m)}
                            className={`px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-st-accent/18 text-st-accent-soft font-medium'
                                : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                            }`}
                          >
                            {m}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-medium text-st-dim">រយៈពេលបទ</p>
                    <div className="flex flex-wrap gap-1.5">
                      {SONG_DURATIONS.map((d) => {
                        const active = props.duration === d.label;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => props.onDurationChange(d.label)}
                            className={`px-2.5 py-1 rounded-md text-xs transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-st-accent/18 text-st-accent-soft font-medium'
                                : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                            }`}
                          >
                            {d.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Panel 5: Classical Khmer Poetic Meter */}
            {openMenu === 'meter' && (
              <div className="p-4 space-y-3.5 max-h-[70vh] overflow-y-auto studio-scroll">
                {(props.isInstrumentalOnly || props.language !== 'កម្ពុជា') && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-st-surface px-3 py-2 text-xs text-st-sub">
                    <span>
                      {props.isInstrumentalOnly
                        ? 'កំពុងបើក «ភ្លេងសុទ្ធ» — ប្តូរទៅ «ចម្រៀង + ភ្លេង» ដើម្បីប្រើទម្រង់កាព្យក្នុងទំនុកច្រៀង។'
                        : 'ទម្រង់កាព្យបុរាណខ្មែរអនុវត្តចំពោះភាសាចម្រៀង «កម្ពុជា»។'}
                    </span>
                    {props.isInstrumentalOnly ? (
                      <button
                        type="button"
                        onClick={() => props.onToggleInstrumental(false)}
                        className="btn-2027-ai px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                      >
                        ប្តូរទៅចម្រៀង + ភ្លេង
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => props.onLanguageChange('កម្ពុជា')}
                        className="btn-2027-ai px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
                      >
                        ប្តូរទៅភាសាខ្មែរ
                      </button>
                    )}
                  </div>
                )}

                <KhmerMeterPanel
                  embedded
                  selectedMeterId={props.khmerMeter}
                  onSelectMeter={props.onKhmerMeterChange}
                  hasLyrics={props.hasLyrics}
                  isAnyAiLoading={props.isAnyAiLoading}
                  isGeneratingLyrics={props.isGeneratingLyrics}
                  isAnalyzingLyrics={props.isAnalyzingLyrics}
                  onApplyMeterToLyrics={() => {
                    setIsPinned(true);
                    props.onApplyMeterToLyrics();
                  }}
                  onGenerateLyrics={() => {
                    setIsPinned(true);
                    props.onGenerateLyrics();
                  }}
                />
              </div>
            )}

            {/* Panel 6: Neon Light Colors for All Generate Buttons */}
            {openMenu === 'neon' && (
              <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto studio-scroll">
                <div className="flex items-center justify-between gap-3 rounded-lg bg-st-surface border border-st-line px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-st-hi">
                      គំរូចលនាពន្លឺលើប៊ូតុងបង្កើតទាំងអស់
                    </p>
                    <p className="text-[11px] text-st-muted truncate mt-0.5">
                      អនុវត្តភ្លាមៗលើគ្រប់ប៊ូតុងពេលកំពុងបង្កើតតន្ត្រី និងទំនុកច្រៀង
                    </p>
                  </div>
                  <span className="btn-neon-generating inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0">
                    <Loader2 size={12} className="animate-spin btn-neon-icon" aria-hidden="true" />
                    <span>គំរូ Neon</span>
                  </span>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-st-dim">បែបបទពន្លឺ Neon</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {STUDIO_NEON_FX.map((fx) => {
                      const selected = props.studioTheme.neonFx === fx.id;
                      return (
                        <button
                          key={fx.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            setIsPinned(true);
                            props.onStudioThemeChange({ ...props.studioTheme, neonFx: fx.id });
                          }}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors duration-150 cursor-pointer ${
                            selected
                              ? 'bg-st-accent/15 ring-1 ring-inset ring-st-accent/60 text-st-hi'
                              : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            style={
                              fx.id === 'custom'
                                ? {
                                    background: `conic-gradient(from 45deg, ${props.studioTheme.customNeonPrimary}, ${props.studioTheme.customNeonSecondary}, ${props.studioTheme.customNeonPrimary})`,
                                  }
                                : undefined
                            }
                            className={`w-7 h-7 rounded-md border border-st-strong/60 shrink-0 ${fx.swatchClass}`}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold leading-tight truncate">
                              {fx.label}
                            </span>
                            <span className="block text-[11px] text-st-muted leading-tight mt-0.5 truncate">
                              {fx.subtitle}
                            </span>
                          </span>
                          {selected && (
                            <Check
                              size={13}
                              className="text-st-accent-soft shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Dual Color Picker */}
                <div className="bg-st-surface border border-st-line rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-st-hi">
                      ជ្រើសរើសពណ៌ Neon តាមចំណង់ចំណូលចិត្ត
                    </span>
                    <span className="text-[11px] text-st-muted">
                      {props.studioTheme.neonFx === 'custom'
                        ? 'កំពុងប្រើពណ៌ផ្ទាល់ខ្លួន'
                        : 'រើសពណ៌ដើម្បីបើក'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border transition-colors ${
                        neonSlot === 'primary'
                          ? 'bg-st-surface-2 border-st-accent/60'
                          : 'bg-st-canvas border-st-line'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setIsPinned(true);
                          setNeonSlot('primary');
                        }}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <span className="block text-xs font-semibold text-st-hi leading-tight">
                          ពណ៌ទី ១
                        </span>
                        <span className="block text-[11px] font-mono text-st-muted uppercase mt-0.5">
                          {props.studioTheme.customNeonPrimary}
                        </span>
                      </button>
                      <input
                        type="color"
                        aria-label="ជ្រើសរើសពណ៌ Neon ទី ១"
                        value={props.studioTheme.customNeonPrimary}
                        onFocus={() => {
                          setIsPinned(true);
                          setNeonSlot('primary');
                        }}
                        onClick={() => {
                          setIsPinned(true);
                          setNeonSlot('primary');
                        }}
                        onChange={(e) => {
                          setIsPinned(true);
                          setNeonSlot('primary');
                          props.onStudioThemeChange({
                            ...props.studioTheme,
                            neonFx: 'custom',
                            customNeonPrimary: e.target.value,
                          });
                        }}
                        className="w-8 h-8 rounded-md cursor-pointer border border-st-line-2 bg-transparent p-0 shrink-0"
                      />
                    </div>

                    <div
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border transition-colors ${
                        neonSlot === 'secondary'
                          ? 'bg-st-surface-2 border-st-accent/60'
                          : 'bg-st-canvas border-st-line'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setIsPinned(true);
                          setNeonSlot('secondary');
                        }}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <span className="block text-xs font-semibold text-st-hi leading-tight">
                          ពណ៌ទី ២
                        </span>
                        <span className="block text-[11px] font-mono text-st-muted uppercase mt-0.5">
                          {props.studioTheme.customNeonSecondary}
                        </span>
                      </button>
                      <input
                        type="color"
                        aria-label="ជ្រើសរើសពណ៌ Neon ទី ២"
                        value={props.studioTheme.customNeonSecondary}
                        onFocus={() => {
                          setIsPinned(true);
                          setNeonSlot('secondary');
                        }}
                        onClick={() => {
                          setIsPinned(true);
                          setNeonSlot('secondary');
                        }}
                        onChange={(e) => {
                          setIsPinned(true);
                          setNeonSlot('secondary');
                          props.onStudioThemeChange({
                            ...props.studioTheme,
                            neonFx: 'custom',
                            customNeonSecondary: e.target.value,
                          });
                        }}
                        className="w-8 h-8 rounded-md cursor-pointer border border-st-line-2 bg-transparent p-0 shrink-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] text-st-muted">
                      ពណ៌រហ័ស ({neonSlot === 'primary' ? 'កំពុងកំណត់ពណ៌ទី ១' : 'កំពុងកំណត់ពណ៌ទី ២'})
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {QUICK_NEON_COLORS.map((color) => {
                        const activeHex =
                          neonSlot === 'primary'
                            ? props.studioTheme.customNeonPrimary
                            : props.studioTheme.customNeonSecondary;
                        const isSelected =
                          props.studioTheme.neonFx === 'custom' &&
                          activeHex.toLowerCase() === color.hex.toLowerCase();
                        return (
                          <button
                            key={color.hex}
                            type="button"
                            title={`${color.label} (${neonSlot === 'primary' ? 'ពណ៌ទី ១' : 'ពណ៌ទី ២'})`}
                            aria-label={`ពណ៌ ${color.label}`}
                            aria-pressed={isSelected}
                            onClick={() => {
                              setIsPinned(true);
                              props.onStudioThemeChange({
                                ...props.studioTheme,
                                neonFx: 'custom',
                                ...(neonSlot === 'primary'
                                  ? { customNeonPrimary: color.hex }
                                  : { customNeonSecondary: color.hex }),
                              });
                            }}
                            style={{ backgroundColor: color.hex }}
                            className={`w-7 h-7 rounded-full cursor-pointer transition-transform duration-150 hover:scale-110 shrink-0 ${
                              isSelected
                                ? 'ring-2 ring-st-hi ring-offset-2 ring-offset-st-surface scale-105'
                                : 'ring-1 ring-st-strong/60'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
            </div>
          </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
