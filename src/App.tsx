import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Pause,
  Play,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { AccountMenu } from './components/AccountMenu';
import { AuthGate } from './components/AuthGate';
import { ComposerControls } from './components/ComposerControls';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FullScreenWaterRipple } from './components/FullScreenWaterRipple';
import { NavPopoutMenu } from './components/NavPopoutMenu';
import type { NavPopoutMenuProps, NavSectionId } from './components/NavPopoutMenu';
import { StudioOutput } from './components/StudioOutput';
import { ThemeCustomizer } from './components/ThemeCustomizer';
import {
  loadStudioPreferences,
  saveStudioPreferences,
} from './services/userPreferences';
import type { SyncedStudioPreferences } from './services/userPreferences';
import { applyStudioTheme, loadStudioTheme, saveStudioTheme } from './utils/theme';
import type { StudioThemeConfig } from './utils/theme';
import {
  installGlobalButtonSounds,
  loadSoundEnabled,
  playUiSound,
  saveSoundEnabled,
} from './utils/uiSound';
import { installGlobalButtonRightPush } from './utils/buttonImpulse';
import {
  ALL_MOODS,
  INSTRUMENT_LIST,
  KHMER_POETIC_METERS,
  MASTERING_PROFILES,
  MUSIC_STYLES,
  SMART_TOPIC_PRESETS,
  TEMPOS,
  VOCAL_SPEEDS,
} from './data/musicCatalog';
import type {
  GenerationModeId,
  KhmerPoeticMeterId,
  KhmerPoeticMeterOption,
  TitleSuggestion,
} from './data/musicCatalog';
import { generateWithGemini, isAbortError, streamWithGemini } from './services/geminiClient';
import {
  SUNO_MAX_CHARS,
  appendSingerToTitle,
  buildExportText,
  buildInstrumentalStructure,
  buildSunoPrompts,
  copyTextToClipboard,
  downloadTextFile,
  enforceSunoStyleInvariants,
  extractLyricSlotsForPolish,
  formatSmartInstrumentPrompt,
  getLanguageProfile,
  getRecommendedTempoForStyle,
  getSmartInstrumentsByContext,
  getSmartInstrumentsForTopic,
  getSmartMoodForTopic,
  pickRandomTitle,
  parseNumberedPolishLines,
  reattachInlineBrackets,
  resolveSmartDurationConfig,
  resolveSmartVocalPaceConfig,
  safeJsonParse,
  toggleKhmerSpacing,
  translateTerm,
} from './utils/promptHelpers';
import type { SunoFormat } from './utils/promptHelpers';
import { downloadStudioZipPackage } from './utils/zipExporter';

const AUTO_RHYME_STORAGE_KEY = 'khmer-studio-auto-rhyme-v1';

function loadAutoRhymeEnabled(): boolean {
  try {
    const saved = window.localStorage.getItem(AUTO_RHYME_STORAGE_KEY);
    if (saved === '0' || saved === 'false') return false;
    if (saved === '1' || saved === 'true') return true;
  } catch {
    // Ignore storage read errors in restricted frames.
  }
  return true;
}

interface StudioSnapshot {
  language: string;
  style: string;
  subStyle: string;
  mood: string;
  tempo: string;
  duration: string;
  instruments: string[];
  singer: string;
  vocalSpeed: string;
  isInstrumentalOnly: boolean;
  topicIdea: string;
  masteringId: string;
  sunoFormat: SunoFormat;
  generationMode: GenerationModeId;
  enableMicroTags: boolean;
  isAutoSmartEdit: boolean;
  khmerMeter: KhmerPoeticMeterId;
}

function getActiveKhmerMeter(
  meterId: KhmerPoeticMeterId,
  lang: string,
): KhmerPoeticMeterOption | null {
  if (lang !== 'កម្ពុជា' || meterId === 'auto') return null;
  return KHMER_POETIC_METERS.find((m) => m.id === meterId) ?? null;
}

function StudioApp({ user }: { user: User }) {
  const [generationMode, setGenerationMode] = useState<GenerationModeId>('flash');
  const [masteringId, setMasteringId] = useState<string>('spatial_3d');
  const [sunoFormat, setSunoFormat] = useState<SunoFormat>('v5');
  const [customStylePrompt, setCustomStylePrompt] = useState<string | null>(null);
  const [enableMicroTags, setEnableMicroTags] = useState<boolean>(true);
  const [isAutoSmartEdit, setIsAutoSmartEdit] = useState<boolean>(() => loadAutoRhymeEnabled());
  const [khmerMeter, setKhmerMeter] = useState<KhmerPoeticMeterId>('auto');
  const [autoPolished, setAutoPolished] = useState<boolean>(false);
  const [preRhymeLyrics, setPreRhymeLyrics] = useState<string>('');

  const [style, setStyle] = useState<string>('តន្ត្រីសម័យខ្មែរ');
  const [subStyle, setSubStyle] = useState<string>('បទមនោសញ្ចេតនា (Emotional Ballad)');
  const [mood, setMood] = useState<string>('ស្រទន់ ផ្អែមល្ហែម');
  const [tempo, setTempo] = useState<string>('យឺត');
  const [duration, setDuration] = useState<string>('ឆ្លាតវ៉ៃ (Auto Smart)');
  const [instruments, setInstruments] = useState<string[]>([
    'ព្យាណូ',
    'វីយូឡុង',
    'សែលឡូ',
    'ហ្គីតាអូស្ទីក',
    'ខ្លុយ',
    'ស្គរទំនើប',
  ]);
  const [isAutoSmartInstruments, setIsAutoSmartInstruments] = useState<boolean>(true);
  const [activeInstCategory, setActiveInstCategory] = useState<string>('all');
  const [aiInstrumentReason, setAiInstrumentReason] = useState<string>('');
  const [autoMatchedNote, setAutoMatchedNote] = useState<boolean>(false);

  const [singer, setSinger] = useState<string>('ស្រី (សំឡេងស្រទន់)');
  const [language, setLanguage] = useState<string>('កម្ពុជា');
  const [vocalSpeed, setVocalSpeed] = useState<string>('ឆ្លាតវ៉ៃ (Auto Smart)');
  const [languageSyncedNote, setLanguageSyncedNote] = useState<boolean>(false);

  const [isInstrumentalOnly, setIsInstrumentalOnly] = useState<boolean>(false);
  const [title, setTitle] = useState<string>('អនុស្សាវរីយ៍ស្ទឹងសង្កែ (បទស្រី)');
  const [titleSuggestions, setTitleSuggestions] = useState<TitleSuggestion[]>([]);
  const [topicIdea, setTopicIdea] = useState<string>('');
  const [activeTopicCategory, setActiveTopicCategory] = useState<string>('all');

  const [aiLyrics, setAiLyrics] = useState<string>('');
  const [aiStory, setAiStory] = useState<string>('');
  const [aiChords, setAiChords] = useState<string>('');
  const [albumArtPrompt, setAlbumArtPrompt] = useState<string>('');
  const [isSpaced, setIsSpaced] = useState<boolean>(false);

  const [isGeneratingAll, setIsGeneratingAll] = useState<boolean>(false);
  const [isGeneratingStory, setIsGeneratingStory] = useState<boolean>(false);
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState<boolean>(false);
  const [isGeneratingArt, setIsGeneratingArt] = useState<boolean>(false);
  const [isGeneratingChords, setIsGeneratingChords] = useState<boolean>(false);
  const [isGeneratingTitle, setIsGeneratingTitle] = useState<boolean>(false);
  const [isAnalyzingLyrics, setIsAnalyzingLyrics] = useState<boolean>(false);
  const [isFetchingTrend, setIsFetchingTrend] = useState<boolean>(false);
  const [isOptimizingVocalSpeed, setIsOptimizingVocalSpeed] = useState<boolean>(false);
  const [isOptimizingInstruments, setIsOptimizingInstruments] = useState<boolean>(false);
  const [isRefiningStyle, setIsRefiningStyle] = useState<boolean>(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isExportingZip, setIsExportingZip] = useState<boolean>(false);
  const [isAutoDownload, setIsAutoDownload] = useState<boolean>(false);
  const [studioTheme, setStudioTheme] = useState<StudioThemeConfig>(() => loadStudioTheme());
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(() => loadSoundEnabled());
  const isSoundEnabledRef = useRef<boolean>(isSoundEnabled);

  useEffect(() => {
    isSoundEnabledRef.current = isSoundEnabled;
  }, [isSoundEnabled]);

  useEffect(() => {
    const uninstallSounds = installGlobalButtonSounds(() => isSoundEnabledRef.current);
    const uninstallRightPush = installGlobalButtonRightPush();
    return () => {
      uninstallSounds();
      uninstallRightPush();
    };
  }, []);

  const handleToggleSound = () => {
    const next = !isSoundEnabled;
    isSoundEnabledRef.current = next;
    setIsSoundEnabled(next);
    saveSoundEnabled(next);
    if (next) {
      playUiSound('popout');
    }
  };

  const handleStudioThemeChange = (next: StudioThemeConfig) => {
    setStudioTheme(next);
    applyStudioTheme(next);
    saveStudioTheme(next);
  };
  const [isAutoPilotActive, setIsAutoPilotActive] = useState<boolean>(false);
  const [autoPilotCount, setAutoPilotCount] = useState<number>(0);

  const [isComposerOpen, setIsComposerOpen] = useState<boolean>(false);
  const [isInstrumentOpen, setIsInstrumentOpen] = useState<boolean>(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<'creator' | 'studio'>('studio');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const autoPilotRef = useRef<boolean>(false);
  const autoPilotTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const streamAbortRef = useRef<AbortController | null>(null);
  const titleAbortRef = useRef<AbortController | null>(null);
  const titleBufferRef = useRef<{ key: string; items: TitleSuggestion[]; seen: string[] }>({
    key: '',
    items: [],
    seen: [],
  });

  const snapshot: StudioSnapshot = useMemo(
    () => ({
      language,
      style,
      subStyle,
      mood,
      tempo,
      duration,
      instruments,
      singer,
      vocalSpeed,
      isInstrumentalOnly,
      topicIdea,
      masteringId,
      sunoFormat,
      generationMode,
      enableMicroTags,
      isAutoSmartEdit,
      khmerMeter,
    }),
    [
      language,
      style,
      subStyle,
      mood,
      tempo,
      duration,
      instruments,
      singer,
      vocalSpeed,
      isInstrumentalOnly,
      topicIdea,
      masteringId,
      sunoFormat,
      generationMode,
      enableMicroTags,
      isAutoSmartEdit,
      khmerMeter,
    ],
  );

  const snapshotRef = useRef<StudioSnapshot>(snapshot);
  snapshotRef.current = snapshot;
  const autoDownloadRef = useRef<boolean>(isAutoDownload);
  autoDownloadRef.current = isAutoDownload;

  const syncedPrefs: SyncedStudioPreferences = useMemo(
    () => ({
      language,
      style,
      subStyle,
      mood,
      tempo,
      duration,
      singer,
      vocalSpeed,
      masteringId,
      sunoFormat,
      generationMode,
      enableMicroTags,
      isAutoSmartEdit,
      khmerMeter,
    }),
    [
      language,
      style,
      subStyle,
      mood,
      tempo,
      duration,
      singer,
      vocalSpeed,
      masteringId,
      sunoFormat,
      generationMode,
      enableMicroTags,
      isAutoSmartEdit,
      khmerMeter,
    ],
  );
  const prefsLoadedUidRef = useRef<string | null>(null);
  const lastSavedPrefsJsonRef = useRef<string>('');
  const prefsSaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    const uid = user.uid;
    prefsLoadedUidRef.current = null;
    loadStudioPreferences(uid)
      .then((saved) => {
        if (!active) return;
        if (saved) {
          if (saved.language) setLanguage(saved.language);
          if (saved.style) setStyle(saved.style);
          if (saved.subStyle) setSubStyle(saved.subStyle);
          if (saved.mood) setMood(saved.mood);
          if (saved.tempo) setTempo(saved.tempo);
          if (saved.duration) setDuration(saved.duration);
          if (saved.singer) setSinger(saved.singer);
          if (saved.vocalSpeed) setVocalSpeed(saved.vocalSpeed);
          if (saved.masteringId) setMasteringId(saved.masteringId);
          if (saved.sunoFormat) setSunoFormat(saved.sunoFormat);
          if (saved.generationMode) setGenerationMode(saved.generationMode);
          if (typeof saved.enableMicroTags === 'boolean') setEnableMicroTags(saved.enableMicroTags);
          if (typeof saved.isAutoSmartEdit === 'boolean') setIsAutoSmartEdit(saved.isAutoSmartEdit);
          if (saved.khmerMeter) setKhmerMeter(saved.khmerMeter);
          lastSavedPrefsJsonRef.current = JSON.stringify({
            language: saved.language ?? language,
            style: saved.style ?? style,
            subStyle: saved.subStyle ?? subStyle,
            mood: saved.mood ?? mood,
            tempo: saved.tempo ?? tempo,
            duration: saved.duration ?? duration,
            singer: saved.singer ?? singer,
            vocalSpeed: saved.vocalSpeed ?? vocalSpeed,
            masteringId: saved.masteringId ?? masteringId,
            sunoFormat: saved.sunoFormat ?? sunoFormat,
            generationMode: saved.generationMode ?? generationMode,
            enableMicroTags: saved.enableMicroTags ?? enableMicroTags,
            isAutoSmartEdit: saved.isAutoSmartEdit ?? isAutoSmartEdit,
            khmerMeter: saved.khmerMeter ?? khmerMeter,
          });
        } else {
          lastSavedPrefsJsonRef.current = JSON.stringify(syncedPrefs);
        }
        prefsLoadedUidRef.current = uid;
      })
      .catch((err) => {
        console.error('Failed to load synced preferences:', err);
        if (active) {
          prefsLoadedUidRef.current = uid;
        }
      });
    return () => {
      active = false;
      if (prefsSaveTimerRef.current !== null) {
        window.clearTimeout(prefsSaveTimerRef.current);
        prefsSaveTimerRef.current = null;
      }
    };
  }, [user.uid]);

  useEffect(() => {
    if (prefsLoadedUidRef.current !== user.uid || !user.emailVerified) return;
    const serialized = JSON.stringify(syncedPrefs);
    if (serialized === lastSavedPrefsJsonRef.current) return;

    if (prefsSaveTimerRef.current !== null) {
      window.clearTimeout(prefsSaveTimerRef.current);
    }
    prefsSaveTimerRef.current = window.setTimeout(() => {
      lastSavedPrefsJsonRef.current = serialized;
      void saveStudioPreferences(user, syncedPrefs).catch((err) => {
        console.error('Failed to save synced preferences:', err);
      });
    }, 1200);
    return () => {
      if (prefsSaveTimerRef.current !== null) {
        window.clearTimeout(prefsSaveTimerRef.current);
        prefsSaveTimerRef.current = null;
      }
    };
  }, [user, syncedPrefs]);

  const builtSuno = useMemo(() => buildSunoPrompts(snapshot), [snapshot]);
  const generatedPrompt = customStylePrompt ?? builtSuno.prompt;
  const negativePrompt = builtSuno.negative;
  const isStyleCustomized =
    customStylePrompt !== null && customStylePrompt.trim() !== builtSuno.prompt.trim();

  useEffect(() => {
    setCustomStylePrompt(null);
  }, [builtSuno.prompt]);

  useEffect(() => {
    return () => {
      autoPilotRef.current = false;
      streamAbortRef.current?.abort();
      titleAbortRef.current?.abort();
      if (autoPilotTimerRef.current !== null) {
        window.clearTimeout(autoPilotTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setTitle((prev) =>
      prev ? appendSingerToTitle(prev, singer, isInstrumentalOnly, language) : prev,
    );
  }, [singer, isInstrumentalOnly, language]);

  const showError = (err: unknown) => {
    const msg =
      err instanceof Error && err.message
        ? err.message
        : 'មានបញ្ហាក្នុងការដំណើរការ។ សូមព្យាយាមម្តងទៀត។';
    setErrorMessage(msg);
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (!ok) {
      setErrorMessage('មិនអាចចម្លងទៅ Clipboard បានទេ។ សូមជ្រើសអត្ថបទហើយចុច Ctrl+C។');
      return;
    }
    setCopiedKey(key);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleCopyBoth = () => {
    const header = title ? `[ចំណងជើង / Title]: ${title}\n\n` : '';
    const styleBlock = `[1. Suno Style of Music]:\n${generatedPrompt}`;
    const lyricsBlock = aiLyrics
      ? `\n\n========================================\n[2. ទំនុកច្រៀង / រចនាសម្ព័ន្ធ]:\n${aiLyrics}`
      : `\n\n========================================\n[2. ទំនុកច្រៀង]:\n(មិនទាន់បានបង្កើតទំនុកច្រៀង)`;
    void handleCopy('both', `${header}${styleBlock}${lyricsBlock}`);
  };

  const triggerDownload = (overrides?: {
    title?: string;
    prompt?: string;
    negative?: string;
    lyrics?: string;
    story?: string;
    chords?: string;
    albumArt?: string;
    topicIdea?: string;
    isInstrumentalOnly?: boolean;
  }) => {
    const dlTitle = overrides?.title ?? title;
    const content = buildExportText({
      title: dlTitle,
      topicIdea: overrides?.topicIdea ?? topicIdea,
      isInstrumentalOnly: overrides?.isInstrumentalOnly ?? isInstrumentalOnly,
      prompt: overrides?.prompt ?? generatedPrompt,
      negative: overrides?.negative ?? negativePrompt,
      lyrics: overrides?.lyrics ?? aiLyrics,
      story: overrides?.story ?? aiStory,
      chords: overrides?.chords ?? aiChords,
      albumArt: overrides?.albumArt ?? albumArtPrompt,
    });
    const safeName = dlTitle
      ? `${dlTitle.replace(/[/\\?%*:|"<>]/g, '_')}_Suno_AI.txt`
      : 'Khmer_Suno_Music.txt';
    downloadTextFile(safeName, content);
  };

  const handleDownloadZip = async () => {
    if (isExportingZip) return;
    setIsExportingZip(true);
    setErrorMessage('');
    try {
      await downloadStudioZipPackage({
        title,
        topicIdea,
        isInstrumentalOnly,
        sunoFormat,
        bpm: builtSuno.bpm,
        scale: builtSuno.scale,
        language,
        style,
        subStyle,
        mood,
        tempo,
        singer,
        instruments,
        prompt: generatedPrompt,
        negative: negativePrompt,
        lyrics: aiLyrics,
        story: aiStory,
        chords: aiChords,
        albumArt: albumArtPrompt,
      });
      setCopiedKey('zip');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      showError(err);
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleToggleInstrumental = (nextVal: boolean) => {
    setIsInstrumentalOnly(nextVal);
    if (nextVal) {
      setSinger('ភ្លេងសុទ្ធ (គ្មានអ្នកច្រៀង)');
    } else if (singer.includes('ភ្លេងសុទ្ធ')) {
      setSinger('ស្រី (សំឡេងស្រទន់)');
    }
  };

  const handleSingerChange = (nextSinger: string) => {
    setSinger(nextSinger);
    setIsInstrumentalOnly(nextSinger.includes('ភ្លេងសុទ្ធ'));
  };

  const handleStyleChange = (nextStyle: string) => {
    setStyle(nextStyle);
    const nextSub = MUSIC_STYLES[nextStyle]?.[0] ?? subStyle;
    setSubStyle(nextSub);
    const nextTempo = getRecommendedTempoForStyle(nextStyle, nextSub);
    setTempo(nextTempo);
    if (isAutoSmartInstruments) {
      setInstruments(
        getSmartInstrumentsByContext(nextStyle, nextSub, mood, nextTempo, topicIdea).slice(0, 6),
      );
    }
  };

  const handleSubStyleChange = (nextSub: string) => {
    setSubStyle(nextSub);
    const nextTempo = getRecommendedTempoForStyle(style, nextSub);
    setTempo(nextTempo);
    if (isAutoSmartInstruments) {
      setInstruments(
        getSmartInstrumentsByContext(style, nextSub, mood, nextTempo, topicIdea).slice(0, 6),
      );
    }
  };

  const handleSelectStyleAndSub = (nextStyle: string, nextSub?: string) => {
    const resolvedSub = nextSub ?? MUSIC_STYLES[nextStyle]?.[0] ?? subStyle;
    const nextTempo = getRecommendedTempoForStyle(nextStyle, resolvedSub);
    setStyle(nextStyle);
    setSubStyle(resolvedSub);
    setTempo(nextTempo);
    if (isAutoSmartInstruments) {
      setInstruments(
        getSmartInstrumentsByContext(nextStyle, resolvedSub, mood, nextTempo, topicIdea).slice(0, 6),
      );
    }
  };

  const handleJumpToSection = (section: NavSectionId) => {
    if (section === 'meter' || section === 'neon') return;
    setIsComposerOpen(true);
    setMobileTab('creator');
    if (section === 'instruments') {
      setIsInstrumentOpen(true);
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`section-${section}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  const handleTopicChange = (nextTopic: string, catOverride: string | null = null) => {
    setTopicIdea(nextTopic);
    if (nextTopic.trim()) {
      setInstruments(getSmartInstrumentsForTopic(nextTopic, catOverride).slice(0, 6));
      const matchedMood = getSmartMoodForTopic(nextTopic, catOverride);
      if (ALL_MOODS.includes(matchedMood)) {
        setMood(matchedMood);
      }
      setAutoMatchedNote(true);
    } else {
      setAutoMatchedNote(false);
    }
  };

  const handleMoodChange = (selectedMood: string) => {
    setMood(selectedMood);
    const matchedTopic = SMART_TOPIC_PRESETS.find((p) => p.text === selectedMood);
    if (matchedTopic) {
      setTopicIdea(matchedTopic.text);
      setInstruments(getSmartInstrumentsForTopic(matchedTopic.text, matchedTopic.cat).slice(0, 6));
      setAutoMatchedNote(true);
    }
  };

  const handleToggleInstrument = (inst: string) => {
    setAutoMatchedNote(false);
    setInstruments((prev) => {
      if (prev.includes(inst)) return prev.filter((item) => item !== inst);
      if (prev.length >= 6) return prev;
      return [...prev, inst];
    });
  };

  const handlePromoteInstrument = (inst: string) => {
    setInstruments((prev) =>
      prev.includes(inst) ? [inst, ...prev.filter((item) => item !== inst)] : prev,
    );
  };

  const generateTitles = async (override?: Partial<StudioSnapshot>): Promise<string | null> => {
    const cfg = { ...snapshotRef.current, ...override };
    const langProfile = getLanguageProfile(cfg.language);
    const isInst = cfg.isInstrumentalOnly || cfg.singer.includes('ភ្លេងសុទ្ធ');
    const contextKey = [
      cfg.language,
      cfg.style,
      cfg.subStyle,
      cfg.mood,
      cfg.topicIdea.trim(),
      isInst ? '1' : '0',
    ].join('|');

    titleAbortRef.current?.abort();
    titleAbortRef.current = null;
    setErrorMessage('');

    const buffer = titleBufferRef.current;
    if (buffer.key === contextKey && buffer.items.length >= 4) {
      const nextBatch = buffer.items.splice(0, 4);
      setTitleSuggestions(nextBatch);
      const formatted = appendSingerToTitle(
        nextBatch[0].title,
        cfg.singer,
        isInst,
        cfg.language,
      );
      setTitle(formatted);
      return formatted;
    }

    const controller = new AbortController();
    titleAbortRef.current = controller;
    setIsGeneratingTitle(true);

    const styleLabels = [
      'Poetic / កាព្យ',
      'Modern / ទាន់សម័យ',
      'Emotional / មនោសញ្ចេតនា',
      'Storyline / សាច់រឿង',
    ];

    const cleanTitleLine = (rawLine: string) =>
      rawLine
        .replace(/^\s*(?:\d+[.)]\s*|[-*•]\s*)/, '')
        .replace(
          /^\s*(?:Poetic|Modern|Emotional|Storyline|កាព្យ|ទាន់សម័យ|មនោសញ្ចេតនា|សាច់រឿង)(?:\s*\/\s*[^:]+)?\s*:\s*/i,
          '',
        )
        .replace(/\*\*/g, '')
        .replace(/^["'«“]+|["'»”]+$/g, '')
        .replace(/\s*\([^)]*(?:vocal|duet|rap|inst|បទ|ភ្លេងសុទ្ធ|ច្រៀង)[^)]*\)\s*$/i, '')
        .trim();

    const extractTitles = (raw: string, includePartialLast: boolean): TitleSuggestion[] => {
      const lines = raw.split(/\r?\n/);
      const limit = includePartialLast ? lines.length : Math.max(0, lines.length - 1);
      const seenSet = new Set<string>();
      const items: TitleSuggestion[] = [];
      for (let i = 0; i < limit; i += 1) {
        const cleaned = cleanTitleLine(lines[i]);
        if (!cleaned || cleaned.length > 90) continue;
        const key = cleaned.toLowerCase();
        if (seenSet.has(key)) continue;
        seenSet.add(key);
        items.push({
          styleName: styleLabels[items.length % styleLabels.length],
          title: cleaned,
        });
      }
      return items;
    };

    try {
      const matchedPreset = SMART_TOPIC_PRESETS.find((p) => p.text === cfg.topicIdea);
      const concept = matchedPreset ? matchedPreset.en.split(',')[0].trim() : cfg.topicIdea.trim();
      const shortSub = translateTerm(cfg.subStyle).split(',')[0].replace(/\s*\([^)]*\)/g, '').trim();
      const shortMood = translateTerm(cfg.mood).split(',')[0].trim();
      const scriptRule =
        cfg.language === 'កម្ពុជា'
          ? 'KHMER script (ភាសាខ្មែរ/អក្សរខ្មែរ ONLY, never Thai)'
          : `native ${langProfile.promptLangName} script ONLY`;

      const avoidList = buffer.key === contextKey ? buffer.seen.slice(-4) : [];
      const systemInstruction = `Write 8 unique, short creative song titles in ${scriptRule}, one per line (2-6 words each, varied: poetic, modern, emotional, storyline). Output titles only: no numbers, bullets, labels, quotes, or singer tags.`;
      const promptParts = [
        concept ? `Topic: ${concept}` : '',
        `Genre: ${shortSub || translateTerm(cfg.style)}`,
        `Mood: ${shortMood}`,
        isInst ? 'Instrumental' : `Vocal (${translateTerm(cfg.singer).split(' ').slice(0, 3).join(' ')})`,
        avoidList.length > 0 ? `Avoid: ${avoidList.join(', ')}` : '',
      ].filter(Boolean);

      let firstTitleFormatted: string | null = null;
      let shownCount = 0;

      const raw = await streamWithGemini({
        prompt: promptParts.join(' | '),
        systemInstruction,
        mode: 'flash',
        fast: true,
        skipModeDirective: true,
        maxOutputTokens: 768,
        signal: controller.signal,
        onReset: () => {
          if (controller.signal.aborted || titleAbortRef.current !== controller) return;
          firstTitleFormatted = null;
          shownCount = 0;
        },
        onDelta: (_delta, acc) => {
          if (controller.signal.aborted || titleAbortRef.current !== controller) return;
          const completed = extractTitles(acc, false);
          if (completed.length === 0) return;

          if (!firstTitleFormatted) {
            firstTitleFormatted = appendSingerToTitle(
              completed[0].title,
              cfg.singer,
              isInst,
              cfg.language,
            );
            setTitle(firstTitleFormatted);
          }

          const visible = completed.slice(0, 4);
          if (visible.length > shownCount) {
            shownCount = visible.length;
            setTitleSuggestions(visible);
            if (visible.length >= 4) {
              setIsGeneratingTitle(false);
            }
          }
        },
      });

      if (controller.signal.aborted || titleAbortRef.current !== controller) {
        return firstTitleFormatted;
      }

      const allItems = extractTitles(raw, true);
      if (allItems.length === 0) {
        throw new Error('មិនមានចំណងជើងត្រឹមត្រូវពី AI ទេ។ សូមព្យាយាមម្តងទៀត។');
      }

      const visible = allItems.slice(0, 4);
      const extras = allItems.slice(4);
      setTitleSuggestions(visible);

      const formatted =
        firstTitleFormatted ??
        appendSingerToTitle(visible[0].title, cfg.singer, isInst, cfg.language);
      setTitle(formatted);

      const prevSeen = titleBufferRef.current.key === contextKey ? titleBufferRef.current.seen : [];
      titleBufferRef.current = {
        key: contextKey,
        items: extras,
        seen: Array.from(new Set([...prevSeen, ...allItems.map((i) => i.title)])).slice(-16),
      };

      return formatted;
    } catch (err) {
      if (!isAbortError(err)) {
        showError(err);
      }
      return null;
    } finally {
      if (titleAbortRef.current === controller) {
        titleAbortRef.current = null;
        setIsGeneratingTitle(false);
      }
    }
  };

  const generateStory = async (
    activeTitle?: string,
    override?: Partial<StudioSnapshot>,
  ): Promise<string> => {
    const cfg = { ...snapshotRef.current, ...override };
    const langProfile = getLanguageProfile(cfg.language);
    setIsGeneratingStory(true);
    setErrorMessage('');

    try {
      const currentTitle = activeTitle ?? title;
      const titleContext = currentTitle ? `Song Title: "${currentTitle}". ` : '';
      const topicContext = cfg.topicIdea ? `Concept: "${cfg.topicIdea}". ` : '';
      const systemInstruction = `You are an evocative music storyteller. Write a 2-sentence poetic description of the music atmosphere and melodic emotion written 100% in ${langProfile.promptLangName} native script only. Return plain prose with no quotes or markdown.`;
      const prompt = `${titleContext}${topicContext}Genre: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)}), Mood: ${translateTerm(cfg.mood)}, Instrumental: ${cfg.isInstrumentalOnly}`;

      const result = await generateWithGemini({
        prompt,
        systemInstruction,
        mode: cfg.generationMode,
      });

      const cleaned = result.replace(/^["'«“]+|["'»”]+$/g, '').trim();
      setAiStory(cleaned);
      return cleaned;
    } catch (err) {
      showError(err);
      return '';
    } finally {
      setIsGeneratingStory(false);
    }
  };

  const analyzeLyrics = async (
    sourceInput?: string,
    override?: Partial<StudioSnapshot>,
  ): Promise<string> => {
    const source = typeof sourceInput === 'string' ? sourceInput : aiLyrics;
    if (!source.trim()) return '';

    const cfg = { ...snapshotRef.current, ...override };
    const langProfile = getLanguageProfile(cfg.language);
    const activeMeter = getActiveKhmerMeter(cfg.khmerMeter, cfg.language);
    const paceConfig = resolveSmartVocalPaceConfig(
      cfg.vocalSpeed,
      cfg.style,
      cfg.subStyle,
      cfg.tempo,
      cfg.mood,
      cfg.singer,
    );
    const paceHeaderLabel =
      cfg.language === 'កម្ពុជា' ? `${paceConfig.label} - ${paceConfig.en}` : paceConfig.en;

    const extracted = extractLyricSlotsForPolish(source, {
      verseTag: paceConfig.verseTag,
      chorusTag: paceConfig.chorusTag,
      headerLabel: paceHeaderLabel,
      poeticMeterLabel: activeMeter
        ? `${activeMeter.name} - ${activeMeter.syllablePattern}`
        : undefined,
    });

    if (extracted.slots.length === 0) {
      return source;
    }

    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    setPreRhymeLyrics(source);
    setIsAnalyzingLyrics(true);
    setErrorMessage('');

    const foreignScriptRe =
      /[\u0E00-\u0E7F\u0E80-\u0EFF\u0590-\u05FF\u1000-\u109F\u4E00-\u9FFF\u3040-\u30FF\uAC00-\uD7AF]/;

    const mergeIntoSheet = (mapped: Map<number, string>): string => {
      const merged = [...extracted.baseLines];
      for (const [idx, rawCandidate] of mapped.entries()) {
        const slot = extracted.slots[idx];
        if (!slot) continue;
        const candidate = rawCandidate.replace(/^["'«“]+|["'»”]+$/g, '').trim();
        if (!candidate) continue;
        if (cfg.language === 'កម្ពុជា' && foreignScriptRe.test(candidate)) {
          continue;
        }
        const rebuilt = reattachInlineBrackets(candidate, slot.brackets);
        if (rebuilt) {
          merged[slot.rawIndex] = rebuilt;
        }
      }
      return merged.join('\n');
    };

    try {
      const scriptRule =
        cfg.language === 'កម្ពុជា'
          ? 'Write ONLY authentic Cambodian KHMER words (អក្សរខ្មែរ Unicode U+1780-U+17FF, never Thai/Lao or English inside lyrics) with accurate Khmer spelling (អក្សរវិរុទ្ធ).'
          : `Write 100% in natural, authentic ${langProfile.promptLangName} script.`;

      const meterBlock = activeMeter ? `\n- ${activeMeter.aiInstruction}` : '';
      const rhymeInstruction =
        cfg.language === 'កម្ពុជា'
          ? `Apply authentic Cambodian poetic rhyming (ក្បួនចុងចួនកំណាព្យ និងចម្រៀងខ្មែរ):${meterBlock}
- Phonetic accuracy: Match the TRUE spoken Khmer final vowel + coda sound (សូរសំឡេងស្រៈ និងព្យញ្ជនៈប្រកបខាងចុង), respecting Series 1 (អឃោសៈ 'a') vs Series 2 (ឃោសៈ 'o') vocal registers so every rhyme sounds natural when sung (never pair mismatched sounds like កា vs គា or បង vs ដឹង).
- Stanza linking & end-rhymes: Within each stanza, harmonize each line's final syllable with the next line's linking position (ជួនឆ្លង) and/or crisp stanza end-rhymes fitting ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)}).
- Balanced singable meter: Keep syllable counts strictly accurate per line matching "${paceConfig.en}".`
          : `Improve poetic end-rhyming, internal cadence, and balanced syllable meter matching "${paceConfig.en}" and ${translateTerm(cfg.style)}.`;

      const lastSlotId = String(extracted.slots.length).padStart(2, '0');
      const systemInstruction = `You are a master ${langProfile.promptLangName} lyricist and rhyme editor.
${rhymeInstruction}
${scriptRule}
Output contract (CRITICAL):
- The input has ${extracted.slots.length} numbered lyric lines ("01| ..." through "${lastSlotId}| ...").
- Keep the exact story meaning of each line, and return EVERY SINGLE numbered line "01| ..." through "${lastSlotId}| ..." in exact numerical order.
- Do NOT add, merge, skip, or reorder lines. Output ONLY the "NN| <polished line>" lines (no chords, no [Section] headers, no markdown fences, no commentary).`;

      const polishMode = cfg.generationMode === 'flash' ? 'studio' : cfg.generationMode;
      const polishPrompt = `Song: "${title || 'Untitled'}" | Style: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)}) | Mood: ${translateTerm(cfg.mood)}${activeMeter ? ` | Required Poetic Meter: ${activeMeter.name}` : ''}\n\n${extracted.compactPrompt}`;

      // Immediately reflect updated pacing tags while keeping original lyrics visible.
      setAiLyrics(extracted.baseLines.join('\n'));
      let appliedCount = 0;

      const streamed = await streamWithGemini({
        prompt: polishPrompt,
        systemInstruction,
        mode: polishMode,
        fast: false,
        skipModeDirective: true,
        signal: controller.signal,
        onReset: () => {
          if (controller.signal.aborted || streamAbortRef.current !== controller) return;
          appliedCount = 0;
          setAiLyrics(extracted.baseLines.join('\n'));
        },
        onDelta: (_delta, acc) => {
          if (controller.signal.aborted || streamAbortRef.current !== controller) return;
          const mapped = parseNumberedPolishLines(acc, extracted.slots.length, false);
          if (mapped.size > appliedCount) {
            appliedCount = mapped.size;
            setAiLyrics(mergeIntoSheet(mapped));
          }
        },
      });

      if (controller.signal.aborted || streamAbortRef.current !== controller) {
        setAiLyrics(source);
        setPreRhymeLyrics('');
        return source;
      }

      const finalMapped = parseNumberedPolishLines(streamed, extracted.slots.length, true);
      const finalSheet =
        finalMapped.size > 0 ? mergeIntoSheet(finalMapped) : extracted.baseLines.join('\n');
      setAiLyrics(finalSheet);
      setAutoPolished(true);
      setIsSpaced(false);
      return finalSheet;
    } catch (err) {
      setAiLyrics(source);
      setPreRhymeLyrics('');
      if (!isAbortError(err)) {
        showError(err);
      }
      return source;
    } finally {
      if (streamAbortRef.current === controller) {
        streamAbortRef.current = null;
        setIsAnalyzingLyrics(false);
      }
    }
  };

  const handleToggleAutoSmartEdit = (next: boolean) => {
    setIsAutoSmartEdit(next);
    try {
      window.localStorage.setItem(AUTO_RHYME_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // Ignore storage write errors.
    }
    if (
      next &&
      aiLyrics.trim() &&
      !isInstrumentalOnly &&
      !autoPolished &&
      !isAnyAiLoading
    ) {
      void analyzeLyrics(aiLyrics);
    }
  };

  const handleRevertPreRhyme = () => {
    if (!preRhymeLyrics) return;
    setAiLyrics(preRhymeLyrics);
    setPreRhymeLyrics('');
    setAutoPolished(false);
    setIsSpaced(false);
  };

  const handlePasteMultiLineLyrics = (pastedText: string) => {
    setAiLyrics(pastedText);
    setAutoPolished(false);
    setPreRhymeLyrics('');
    setIsSpaced(false);
    if (isAutoSmartEdit && !isInstrumentalOnly && !isAnyAiLoading) {
      void analyzeLyrics(pastedText);
    }
  };

  const handleApplyKhmerMeterToLyrics = async () => {
    const source = aiLyrics.trim();
    if (!source || isInstrumentalOnly) return;

    const cfg = snapshotRef.current;
    const activeMeter = getActiveKhmerMeter(cfg.khmerMeter, cfg.language);
    if (!activeMeter) {
      await analyzeLyrics(aiLyrics, cfg);
      return;
    }

    // 4-line meters keep exact line alignment via analyzeLyrics;
    // 7-line (Kakaki) and 3-line (Bhujanga/Pomnol) restructure stanzas natively.
    const needsStanzaRestructure =
      activeMeter.id === 'kakaki' || activeMeter.id === 'bhujanga' || activeMeter.id === 'pomnol';
    if (!needsStanzaRestructure) {
      await analyzeLyrics(aiLyrics, cfg);
      return;
    }

    const paceConfig = resolveSmartVocalPaceConfig(
      cfg.vocalSpeed,
      cfg.style,
      cfg.subStyle,
      cfg.tempo,
      cfg.mood,
      cfg.singer,
    );
    const langProfile = getLanguageProfile(cfg.language);
    const mastering =
      MASTERING_PROFILES.find((m) => m.id === cfg.masteringId) ?? MASTERING_PROFILES[0];
    const paceHeader = `${paceConfig.label} - ${paceConfig.en}`;
    const sheetHeader = `${title ? `[${langProfile.titlePrefix}: ${title}]\n` : ''}[Language: ${langProfile.enName}]\n[Mastering: ${mastering.shortLabel}]\n[Vocals: ${translateTerm(cfg.singer)}]\n[Vocal Pace: ${paceHeader}]\n[Poetic Meter: ${activeMeter.name} - ${activeMeter.syllablePattern}]\n\n`;

    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    setPreRhymeLyrics(aiLyrics);
    setIsAnalyzingLyrics(true);
    setErrorMessage('');

    const stripFences = (value: string) =>
      value.replace(/^\s*```[a-z]*\s*/i, '').replace(/\s*```\s*$/, '');

    try {
      const systemInstruction = `You are a master Cambodian classical poet and Suno AI lyricist.
Rewrite the provided Khmer song lyrics so EVERY [Verse], [Pre-Chorus], [Chorus], and [Bridge] follows this EXACT classical Khmer poetic meter:
${activeMeter.aiInstruction}
Rules:
1. Keep the song's exact story, theme, emotional arc, and section structure ([Intro], [Verse], [Pre-Chorus], [Chorus], [Bridge], [Outro]).
2. 100% authentic Cambodian KHMER script (អក្សរខ្មែរ Unicode U+1780-U+17FF ONLY, never Thai/Lao or English words inside lyric lines; English allowed only inside square-bracket [Section], [Chord], and [Vocal Cue] tags).
3. Respect Khmer Series 1 vs Series 2 vowel phonetic accuracy so every rhyme rings true when sung.
4. Keep chord tags like [C] [G] [Am] [F] in brackets.
5. Output ONLY the rewritten lyrics body starting from the first [Section] tag (no top metadata header, no markdown fences, no commentary).`;

      const streamed = await streamWithGemini({
        prompt: `Title: "${title || 'Untitled'}"\nTarget Meter: ${activeMeter.name} (${activeMeter.syllablePattern})\nStyle: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)})\n\nOriginal Lyrics:\n${source}`,
        systemInstruction,
        mode: cfg.generationMode === 'flash' ? 'studio' : cfg.generationMode,
        fast: false,
        skipModeDirective: true,
        signal: controller.signal,
        onReset: () => {
          if (controller.signal.aborted || streamAbortRef.current !== controller) return;
          setAiLyrics(source);
        },
        onDelta: (_delta, acc) => {
          if (controller.signal.aborted || streamAbortRef.current !== controller) return;
          const cleaned = stripFences(acc).replace(/^\s+/, '');
          if (cleaned) {
            setAiLyrics(`${sheetHeader}${cleaned}`);
          }
        },
      });

      if (controller.signal.aborted || streamAbortRef.current !== controller) {
        setAiLyrics(aiLyrics);
        setPreRhymeLyrics('');
        return;
      }

      const finalBody = stripFences(streamed).trim();
      if (finalBody) {
        setAiLyrics(`${sheetHeader}${finalBody}`);
        setAutoPolished(true);
        setIsSpaced(false);
      }
    } catch (err) {
      setAiLyrics(aiLyrics);
      setPreRhymeLyrics('');
      if (!isAbortError(err)) {
        showError(err);
      }
    } finally {
      if (streamAbortRef.current === controller) {
        streamAbortRef.current = null;
        setIsAnalyzingLyrics(false);
      }
    }
  };

  const generateLyricsOrStructure = async (
    activeTitle?: string,
    override?: Partial<StudioSnapshot>,
  ): Promise<string> => {
    const cfg = { ...snapshotRef.current, ...override };
    const isInst = cfg.isInstrumentalOnly || cfg.singer.includes('ភ្លេងសុទ្ធ');
    const currentTitle = activeTitle ?? title;

    setAutoPolished(false);
    setPreRhymeLyrics('');
    setErrorMessage('');

    if (isInst) {
      const sheet = buildInstrumentalStructure({
        title: currentTitle,
        style: cfg.style,
        subStyle: cfg.subStyle,
        tempo: cfg.tempo,
        duration: cfg.duration,
        mood: cfg.mood,
        instruments: cfg.instruments,
      });
      setAiLyrics(sheet);
      setIsSpaced(false);
      return sheet;
    }

    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    setIsGeneratingLyrics(true);
    try {
      const langProfile = getLanguageProfile(cfg.language);
      const durationConfig = resolveSmartDurationConfig(
        cfg.duration,
        cfg.style,
        cfg.subStyle,
        cfg.tempo,
        cfg.mood,
      );
      const paceConfig = resolveSmartVocalPaceConfig(
        cfg.vocalSpeed,
        cfg.style,
        cfg.subStyle,
        cfg.tempo,
        cfg.mood,
        cfg.singer,
      );
      const mastering =
        MASTERING_PROFILES.find((m) => m.id === cfg.masteringId) ?? MASTERING_PROFILES[0];

      const matchedPreset = SMART_TOPIC_PRESETS.find((p) => p.text === cfg.topicIdea);
      const effectiveTopic = matchedPreset
        ? `${cfg.topicIdea} (${matchedPreset.en})`
        : cfg.topicIdea;
      const topicContext = effectiveTopic
        ? `Story Concept (adapt into ${langProfile.promptLangName}): "${effectiveTopic}".\n`
        : '';

      const activeMeter = getActiveKhmerMeter(cfg.khmerMeter, cfg.language);

      const scriptRule =
        cfg.language === 'កម្ពុជា'
          ? '100% authentic Cambodian KHMER script (អក្សរខ្មែរ Unicode U+1780-U+17FF ONLY). NEVER mix Thai, Lao, or English words into sung lyric lines — keep English strictly inside square-bracket [Section], [Chord], and [Vocal Cue] tags.'
          : `100% ${langProfile.promptLangName} (${langProfile.enName}). Every sung lyric line must be exclusively in ${langProfile.promptLangName}.`;

      const rhymingRule =
        cfg.language === 'កម្ពុជា'
          ? activeMeter
            ? `5. ${activeMeter.aiInstruction}\n   Also verify true spoken Khmer Series 1 vs Series 2 vowel harmony in every rhyme.`
            : '5. KHMER POETIC RHYMING (ចុងចួន): Strictly follow traditional Khmer rhyming rules so the final syllable of each line harmonizes with the 2nd, 3rd, or final syllable of the following line.'
          : `5. NATIVE POETIC RHYMING: Write 100% in natural, authentic ${langProfile.promptLangName} script and vocabulary with natural rhyming cadence. Do NOT include Khmer words or unrelated foreign scripts.`;

      const microTagRule = cfg.enableMicroTags
        ? '6. Include subtle performance cues in brackets such as [Soft Breath], [Emotional Vibrato], [Gentle Whisper], or [Dynamic Lift] at key emotional moments.'
        : '6. Keep vocal tags clean and focused on main section headers only.';

      const systemInstruction = `You are an elite music lyricist and vocal rhythm arranger writing 100% in ${langProfile.promptLangName}.
Rules for Suno AI lyrics:
1. Target Language: ${scriptRule}
2. Target Vocal Pace: "${paceConfig.en}".
3. Target Song Structure: Follow this exact sequence matching "${durationConfig.en}":
   ${durationConfig.structure.replace(/→/g, '->')}
4. Use section tags with delivery instructions:
   - [Intro | Instrumental melodic entrance]
   - [Verse | ${paceConfig.verseTag}]
   - [Pre-Chorus | Rising tension, dynamic build-up]
   - [Chorus | ${paceConfig.chorusTag}]
   - [Bridge | Emotional pivot, atmospheric breakdown]
   - [Outro | Gentle resolution, lingering fade]
   Lyrical meter: ${activeMeter ? `${activeMeter.name} (${activeMeter.syllablePattern})` : paceConfig.guidance}
${rhymingRule}
${microTagRule}
7. Wrap chords in square brackets like [C] [G] [Am] [F].
8. Output strictly formatted lyrics in ${langProfile.promptLangName}. No explanations, no markdown code blocks.`;

      const prompt = `Song Title: ${currentTitle || 'Untitled'}
Target Language: ${langProfile.promptLangName}
${topicContext}Style: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)})
Singer: ${translateTerm(cfg.singer)}
Vocal Pace: ${paceConfig.en}${activeMeter ? `\nKhmer Poetic Meter: ${activeMeter.name} (${activeMeter.syllablePattern})` : ''}
Mood: ${translateTerm(cfg.mood)}
Target Duration: ${durationConfig.en}`;

      const titleLine = currentTitle ? `[${langProfile.titlePrefix}: ${currentTitle}]\n` : '';
      const paceHeader =
        cfg.language === 'កម្ពុជា' ? `${paceConfig.label} - ${paceConfig.en}` : paceConfig.en;
      const meterHeader = activeMeter
        ? `[Poetic Meter: ${activeMeter.name} - ${activeMeter.syllablePattern}]\n`
        : '';
      const sheetHeader = `${titleLine}[Language: ${langProfile.enName}]\n[Mastering: ${mastering.shortLabel}]\n[Vocals: ${translateTerm(cfg.singer)}]\n[Vocal Pace: ${paceHeader}]\n${meterHeader}\n`;
      const stripFences = (value: string) =>
        value.replace(/^\s*```[a-z]*\s*/i, '').replace(/\s*```\s*$/, '');

      setAiLyrics('');
      setIsSpaced(false);

      const streamed = await streamWithGemini({
        prompt,
        systemInstruction,
        mode: cfg.generationMode,
        signal: controller.signal,
        onReset: () => {
          if (controller.signal.aborted || streamAbortRef.current !== controller) return;
          setAiLyrics('');
        },
        onDelta: (_delta, acc) => {
          if (controller.signal.aborted || streamAbortRef.current !== controller) return;
          const cleaned = stripFences(acc).replace(/^\s+/, '');
          if (cleaned) {
            setAiLyrics(`${sheetHeader}${cleaned}`);
          }
        },
      });

      if (controller.signal.aborted || streamAbortRef.current !== controller) {
        return '';
      }

      const fullSheet = `${sheetHeader}${stripFences(streamed).trim()}`;
      setAiLyrics(fullSheet);

      if (cfg.isAutoSmartEdit) {
        setIsGeneratingLyrics(false);
        const polished = await analyzeLyrics(fullSheet, cfg);
        return polished || fullSheet;
      }

      return fullSheet;
    } catch (err) {
      if (!isAbortError(err)) {
        showError(err);
      }
      return '';
    } finally {
      if (streamAbortRef.current === controller) {
        streamAbortRef.current = null;
        setIsGeneratingLyrics(false);
      }
    }
  };

  const generateChords = async (override?: Partial<StudioSnapshot>): Promise<void> => {
    const cfg = { ...snapshotRef.current, ...override };
    const langProfile = getLanguageProfile(cfg.language);
    setIsGeneratingChords(true);
    setErrorMessage('');

    try {
      const systemInstruction = `You are a music director. Suggest a fitting key signature, chord progression (Verse, Chorus, Bridge), and melodic scale for this track, written 100% in ${langProfile.promptLangName}. Return clean plain text without markdown fences.`;
      const prompt = `Genre: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)}), Mood: ${translateTerm(cfg.mood)}, Tempo: ${translateTerm(cfg.tempo)}`;
      const result = await generateWithGemini({
        prompt,
        systemInstruction,
        mode: cfg.generationMode,
      });
      setAiChords(result.trim());
    } catch (err) {
      showError(err);
    } finally {
      setIsGeneratingChords(false);
    }
  };

  const generateAlbumArt = async (): Promise<void> => {
    const cfg = snapshotRef.current;
    setIsGeneratingArt(true);
    setErrorMessage('');

    try {
      const systemInstruction =
        'You are a cover art prompt director for AI image generators. Generate one rich, detailed English prompt describing subject, composition, lighting, color palette, texture, and mood (square 1:1 album cover, no text overlay). Return ONLY the prompt string.';
      const prompt = `Title: "${title}", Concept: "${cfg.topicIdea || cfg.style}", Mood: ${translateTerm(cfg.mood)}, Genre: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)}), Type: ${cfg.isInstrumentalOnly ? 'Pure Instrumental' : 'Song'}`;
      const result = await generateWithGemini({
        prompt,
        systemInstruction,
        mode: cfg.generationMode,
      });
      setAlbumArtPrompt(result.replace(/^["'«“]+|["'»”]+$/g, '').trim());
    } catch (err) {
      showError(err);
    } finally {
      setIsGeneratingArt(false);
    }
  };

  const handleSmartVocalSpeed = async () => {
    const cfg = snapshotRef.current;
    setIsOptimizingVocalSpeed(true);
    setErrorMessage('');

    try {
      const allowed = VOCAL_SPEEDS.map((v) => v.label);
      const systemInstruction = `You are a vocal producer. Pick the single best vocal pace for this track from: ${JSON.stringify(allowed)}. Return JSON with key "recommendedSpeed".`;
      const prompt = `Genre: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)}), Tempo: ${translateTerm(cfg.tempo)}, Mood: ${translateTerm(cfg.mood)}, Singer: ${translateTerm(cfg.singer)}`;

      const raw = await generateWithGemini({
        prompt,
        systemInstruction,
        mode: 'flash',
        expectJson: true,
        jsonSchema: {
          type: 'object',
          properties: {
            recommendedSpeed: { type: 'string' },
          },
          required: ['recommendedSpeed'],
        },
      });

      const parsed = safeJsonParse<{ recommendedSpeed?: string }>(raw);
      if (parsed?.recommendedSpeed && allowed.includes(parsed.recommendedSpeed)) {
        setVocalSpeed(parsed.recommendedSpeed);
      } else {
        throw new Error('មិនអាចជ្រើសល្បឿនសំឡេងពីលទ្ធផល AI បានទេ។');
      }
    } catch (err) {
      showError(err);
    } finally {
      setIsOptimizingVocalSpeed(false);
    }
  };

  const handleAiSmartInstruments = async () => {
    const cfg = snapshotRef.current;
    setIsOptimizingInstruments(true);
    setAiInstrumentReason('');
    setErrorMessage('');

    try {
      const systemInstruction = `You are an acoustic orchestrator. Select the 6 most musical, authentic, balanced instruments strictly from this exact list:
${JSON.stringify(INSTRUMENT_LIST)}
Rules:
1. Index 0 and 1 must be primary melodic lead instruments.
2. Index 2 and 3 must be harmonic/counter-melody instruments.
3. Index 4 and 5 must be rhythm/percussion/bass instruments.
4. Provide 1 short sentence in Khmer explaining why this set fits the song.
Return JSON with keys "instruments" (array of 6 strings) and "reason" (string).`;

      const prompt = `Title: "${title || 'Untitled'}", Topic: "${cfg.topicIdea || 'General'}", Genre: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)}), Mood: ${translateTerm(cfg.mood)}, Tempo: ${translateTerm(cfg.tempo)}`;

      const raw = await generateWithGemini({
        prompt,
        systemInstruction,
        mode: cfg.generationMode,
        expectJson: true,
        jsonSchema: {
          type: 'object',
          properties: {
            instruments: { type: 'array', items: { type: 'string' } },
            reason: { type: 'string' },
          },
          required: ['instruments', 'reason'],
        },
      });

      const parsed = safeJsonParse<{ instruments?: string[]; reason?: string }>(raw);
      const valid = Array.isArray(parsed?.instruments)
        ? parsed.instruments.filter((i) => INSTRUMENT_LIST.includes(i))
        : [];

      if (valid.length === 0) {
        throw new Error('AI មិនបានបញ្ជូនបញ្ជីឧបករណ៍ត្រឹមត្រូវទេ។ សូមព្យាយាមម្តងទៀត។');
      }

      const deduped = Array.from(new Set(valid)).slice(0, 6);
      setInstruments(deduped);
      setAutoMatchedNote(true);
      if (parsed?.reason) {
        setAiInstrumentReason(parsed.reason.trim());
      }
    } catch (err) {
      showError(err);
    } finally {
      setIsOptimizingInstruments(false);
    }
  };

  const handleFindTrending = async () => {
    const cfg = snapshotRef.current;
    const langProfile = getLanguageProfile(cfg.language);
    setIsFetchingTrend(true);
    setErrorMessage('');

    try {
      const genres = Object.keys(MUSIC_STYLES);
      const systemInstruction = `You are a music trend researcher. Suggest one fresh, timely, viral song concept in ${langProfile.promptLangName}.
Pick "style" strictly from: ${JSON.stringify(genres)}.
Pick "tempo" strictly from: ${JSON.stringify(TEMPOS)}.
Return JSON with keys: "title", "topic", "style", "mood", "tempo".`;

      const raw = await generateWithGemini({
        prompt: `Suggest a trending music concept for ${langProfile.enName} listeners.`,
        systemInstruction,
        mode: 'flash',
        expectJson: true,
        jsonSchema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            topic: { type: 'string' },
            style: { type: 'string' },
            mood: { type: 'string' },
            tempo: { type: 'string' },
          },
          required: ['title', 'topic', 'style', 'mood', 'tempo'],
        },
      });

      const parsed = safeJsonParse<{
        title?: string;
        topic?: string;
        style?: string;
        mood?: string;
        tempo?: string;
      }>(raw);

      if (!parsed || !parsed.title) {
        throw new Error('មិនអាចទាញយកគំនិតពេញនិយមបានទេ។ សូមព្យាយាមម្តងទៀត។');
      }

      setTitle(
        appendSingerToTitle(parsed.title, cfg.singer, cfg.isInstrumentalOnly, cfg.language),
      );
      if (parsed.topic) {
        handleTopicChange(parsed.topic);
      }
      if (parsed.style && MUSIC_STYLES[parsed.style]) {
        handleStyleChange(parsed.style);
      }
      if (parsed.mood && ALL_MOODS.includes(parsed.mood)) {
        setMood(parsed.mood);
      }
      if (parsed.tempo && TEMPOS.includes(parsed.tempo)) {
        setTempo(parsed.tempo);
      }
    } catch (err) {
      showError(err);
    } finally {
      setIsFetchingTrend(false);
    }
  };

  const handleLanguageChange = async (newLang: string) => {
    const profile = getLanguageProfile(newLang);
    const nextGenre = MUSIC_STYLES[profile.defaultGenre]
      ? profile.defaultGenre
      : style;
    const nextSub = MUSIC_STYLES[nextGenre]?.[0] ?? subStyle;
    const nextTempo = getRecommendedTempoForStyle(nextGenre, nextSub);
    const nextInsts = (
      getSmartInstrumentsByContext(nextGenre, nextSub, mood, nextTempo, topicIdea) ||
      profile.defaultInstruments
    ).slice(0, 6);

    setLanguage(newLang);
    setStyle(nextGenre);
    setSubStyle(nextSub);
    setTempo(nextTempo);
    setInstruments(nextInsts);
    setTitleSuggestions([]);
    setLanguageSyncedNote(true);
    setAutoMatchedNote(true);

    const instantTitle = pickRandomTitle(newLang, singer, isInstrumentalOnly);
    setTitle(instantTitle);

    const override: Partial<StudioSnapshot> = {
      language: newLang,
      style: nextGenre,
      subStyle: nextSub,
      tempo: nextTempo,
      instruments: nextInsts,
    };

    if (aiLyrics || aiStory || aiChords) {
      const nextTitle = (await generateTitles(override)) ?? instantTitle;
      if (aiLyrics) await generateLyricsOrStructure(nextTitle, override);
      if (aiStory) await generateStory(nextTitle, override);
      if (aiChords) await generateChords(override);
    }
  };

  const handlePickTopicPreset = (text: string, cat: string) => {
    handleTopicChange(text, cat);
    const nextInsts = getSmartInstrumentsForTopic(text, cat).slice(0, 6);
    const nextMood = getSmartMoodForTopic(text, cat);
    void generateTitles({
      topicIdea: text,
      instruments: nextInsts,
      mood: ALL_MOODS.includes(nextMood) ? nextMood : mood,
    });
  };

  const handleSyncVocalPaceToLyrics = () => {
    if (!aiLyrics || isInstrumentalOnly) return;
    const paceConfig = resolveSmartVocalPaceConfig(
      vocalSpeed,
      style,
      subStyle,
      tempo,
      mood,
      singer,
    );
    let updated = aiLyrics;
    updated = updated.replace(
      /\[(Verse\s*\d*)([^\]]*)\]/gi,
      (_match, p1: string) => `[${p1} | ${paceConfig.verseTag}]`,
    );
    updated = updated.replace(
      /\[(Chorus|Final Chorus)([^\]]*)\]/gi,
      (_match, p1: string) => `[${p1} | ${paceConfig.chorusTag}]`,
    );
    const paceHeader =
      language === 'កម្ពុជា' ? `${paceConfig.label} - ${paceConfig.en}` : paceConfig.en;
    if (updated.includes('[Vocal Pace:')) {
      updated = updated.replace(/\[Vocal Pace:[^\]]+\]/g, `[Vocal Pace: ${paceHeader}]`);
    } else {
      updated = updated.replace(
        /(\[Vocals:[^\]]+\]\n)/g,
        `$1[Vocal Pace: ${paceHeader}]\n`,
      );
    }
    setAiLyrics(updated);
  };

  const handleToggleSpacing = () => {
    const res = toggleKhmerSpacing(aiLyrics, isSpaced);
    if (res.error) {
      setErrorMessage(res.error);
      return;
    }
    setAiLyrics(res.result);
    setIsSpaced(res.spaced);
  };

  const handleCancelStream = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setIsGeneratingAll(false);
    setIsGeneratingLyrics(false);
    setIsGeneratingStory(false);
    setIsAnalyzingLyrics(false);
  };

  const handleRefineStylePrompt = async () => {
    const cfg = snapshotRef.current;
    const isInst = cfg.isInstrumentalOnly || cfg.singer.includes('ភ្លេងសុទ្ធ');
    const langProfile = getLanguageProfile(cfg.language);
    const baseline = buildSunoPrompts(cfg);
    const maxChars = SUNO_MAX_CHARS[cfg.sunoFormat];
    const durationConfig = resolveSmartDurationConfig(
      cfg.duration,
      cfg.style,
      cfg.subStyle,
      cfg.tempo,
      cfg.mood,
    );
    const cleanInst = formatSmartInstrumentPrompt(cfg.instruments, cfg.sunoFormat === 'v4');

    setIsRefiningStyle(true);
    setErrorMessage('');

    try {
      const systemInstruction = `You are a Suno AI v4/v5 music style prompt engineer specializing in Khmer and Asian music.
Output EXACTLY ONE single line of comma-separated English Suno "Style of Music" tags, strictly <= ${maxChars} characters.
No quotes, no markdown, no labels like "Style of Music:", no newlines, no duplicate or contradictory tags.
Rules:
1. Keep every configured musical fact from the baseline: genre/sub-style groove, exact tempo (${baseline.bpm} BPM), ${baseline.scale ? `scale/key (${baseline.scale}), ` : ''}selected instruments (${cleanInst || 'from baseline'}), and ${isInst ? 'strictly "instrumental, no vocals"' : `vocalist "${translateTerm(cfg.singer)}" singing in ${langProfile.enName.split(' ')[0]}`}.
2. Translate the emotional atmosphere and imagery of the song title and custom topic (if given) into 2-4 crisp sonic/mood/texture tags without changing the genre, instruments, singer gender, or BPM.
3. Put the most important tags first (genre, vocals/language or instrumental, BPM, lead instruments, mood, production texture).
4. Never include fake audio specs like "24-bit 192kHz" or "Dolby Atmos".`;

      const prompt = `Baseline accurate tags: ${baseline.prompt}
Target format: Suno ${cfg.sunoFormat === 'v4' ? 'v4 (max 200 chars, ultra-concise)' : 'v4.5/v5 (max 1000 chars, rich & focused)'}
Song Title: ${title.trim() || 'Untitled'}
Topic / Concept: ${cfg.topicIdea.trim() || 'None'}
Genre: ${translateTerm(cfg.style)} — ${translateTerm(cfg.subStyle)}
Mood: ${translateTerm(cfg.mood)}
Duration: ${durationConfig.en}`;

      const raw = await generateWithGemini({
        prompt,
        systemInstruction,
        mode: 'flash',
        fast: true,
      });

      const sanitized = enforceSunoStyleInvariants(raw, {
        isInstrumentalOnly: isInst,
        maxChars,
        bpm: baseline.bpm,
        languageName: langProfile.enName,
        singer: cfg.singer,
      });

      if (!sanitized) {
        throw new Error('មិនអាចបង្កើត Style Prompt ថ្មីបានទេ។ សូមព្យាយាមម្តងទៀត។');
      }

      if (buildSunoPrompts(snapshotRef.current).prompt === baseline.prompt) {
        setCustomStylePrompt(sanitized);
      }
    } catch (err) {
      showError(err);
    } finally {
      setIsRefiningStyle(false);
    }
  };

  const handleGenerateAll = async (options?: {
    overrideTitle?: string;
    generateFreshTitle?: boolean;
  }) => {
    const cfg = snapshotRef.current;
    const isInst = cfg.isInstrumentalOnly || cfg.singer.includes('ភ្លេងសុទ្ធ');
    const langProfile = getLanguageProfile(cfg.language);
    const mastering =
      MASTERING_PROFILES.find((m) => m.id === cfg.masteringId) ?? MASTERING_PROFILES[0];
    const baselinePrompts = buildSunoPrompts(cfg);
    const maxChars = SUNO_MAX_CHARS[cfg.sunoFormat];

    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    setIsGeneratingAll(true);
    setIsGeneratingLyrics(!isInst);
    setIsGeneratingStory(true);
    setAutoPolished(false);
    setPreRhymeLyrics('');
    setErrorMessage('');
    setMobileTab('studio');

    const initialTitle = options?.generateFreshTitle
      ? ''
      : (options?.overrideTitle ?? title).trim();
    const needTitle = !initialTitle;

    const stripTrailingMarker = (value: string) =>
      value.replace(/<{1,3}[A-Z]*>{0,3}\s*$/, '').replace(/^["'«“]+|["'»”]+$/g, '').trim();

    const applyRefinedStyle = (rawStyle: string): string => {
      if (!rawStyle.trim()) return baselinePrompts.prompt;
      const sanitized = enforceSunoStyleInvariants(rawStyle, {
        isInstrumentalOnly: isInst,
        maxChars,
        bpm: baselinePrompts.bpm,
        languageName: langProfile.enName,
        singer: cfg.singer,
      });
      if (sanitized && buildSunoPrompts(snapshotRef.current).prompt === baselinePrompts.prompt) {
        setCustomStylePrompt(sanitized);
      }
      return sanitized || baselinePrompts.prompt;
    };

    let handedOffToPolish = false;
    try {
      if (isInst) {
        const instantTitle =
          initialTitle || pickRandomTitle(cfg.language, cfg.singer, true);
        if (needTitle) setTitle(instantTitle);

        const sheet = buildInstrumentalStructure({
          title: instantTitle,
          style: cfg.style,
          subStyle: cfg.subStyle,
          tempo: cfg.tempo,
          duration: cfg.duration,
          mood: cfg.mood,
          instruments: cfg.instruments,
        });
        setAiLyrics(sheet);
        setIsSpaced(false);

        const storyLangRule =
          cfg.language === 'កម្ពុជា'
            ? '100% Cambodian KHMER script (ភាសាខ្មែរ / អក្សរខ្មែរ Unicode ONLY — NEVER Thai, Lao, or English)'
            : `100% native ${langProfile.promptLangName} (${langProfile.enName}) script ONLY`;

        const instSystem = `You are a Suno AI instrumental producer and music storyteller.
Output strictly using these exact section markers and nothing else (no markdown fences):
<<<STYLE>>>
(one single line of comma-separated English Suno Style of Music tags, strictly <= ${maxChars} chars, keeping "instrumental, no vocals", ${baselinePrompts.bpm} BPM, genre, and configured instruments while weaving in mood from the title/topic)
<<<STORY>>>
(2 short evocative sentences describing the music atmosphere written in ${storyLangRule}, plain text, no quotes)`;

        const instPrompt = `Title: "${instantTitle}"
Concept: "${cfg.topicIdea || cfg.style}"
Baseline Style Tags: ${baselinePrompts.prompt}
Genre: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)})
Mood: ${translateTerm(cfg.mood)}
BPM: ${baselinePrompts.bpm}
Instrumental: true`;

        let styleApplied = false;
        const parseInstMarkers = (raw: string) => {
          const styleIdx = raw.indexOf('<<<STYLE>>>');
          const storyIdx = raw.indexOf('<<<STORY>>>');
          let parsedStyle = '';
          let parsedStory = '';
          if (styleIdx !== -1) {
            const start = styleIdx + '<<<STYLE>>>'.length;
            const end = storyIdx !== -1 ? storyIdx : raw.length;
            parsedStyle = stripTrailingMarker(raw.slice(start, end));
          }
          if (storyIdx !== -1) {
            parsedStory = stripTrailingMarker(raw.slice(storyIdx + '<<<STORY>>>'.length));
          } else if (styleIdx === -1 && raw.length > 30 && !raw.trimStart().startsWith('<')) {
            parsedStory = stripTrailingMarker(raw);
          }
          return { parsedStyle, parsedStory, styleComplete: storyIdx !== -1 };
        };

        const streamedInst = await streamWithGemini({
          prompt: instPrompt,
          systemInstruction: instSystem,
          mode: 'flash',
          fast: true,
          signal: controller.signal,
          onReset: () => {
            if (controller.signal.aborted || streamAbortRef.current !== controller) return;
            styleApplied = false;
            setAiStory('');
          },
          onDelta: (_delta, acc) => {
            if (controller.signal.aborted || streamAbortRef.current !== controller) return;
            const { parsedStyle, parsedStory, styleComplete } = parseInstMarkers(acc);
            if (!styleApplied && styleComplete && parsedStyle) {
              styleApplied = true;
              applyRefinedStyle(parsedStyle);
            }
            if (parsedStory) {
              setAiStory(parsedStory);
            }
          },
        });

        const { parsedStyle, parsedStory } = parseInstMarkers(streamedInst);
        const finalStyle = applyRefinedStyle(parsedStyle);
        const cleanStory = parsedStory;
        if (cleanStory) setAiStory(cleanStory);

        if (autoDownloadRef.current) {
          triggerDownload({
            title: instantTitle,
            prompt: finalStyle,
            negative: baselinePrompts.negative,
            lyrics: sheet,
            story: cleanStory,
            topicIdea: cfg.topicIdea,
            isInstrumentalOnly: true,
          });
        }
        return;
      }

      const durationConfig = resolveSmartDurationConfig(
        cfg.duration,
        cfg.style,
        cfg.subStyle,
        cfg.tempo,
        cfg.mood,
      );
      const paceConfig = resolveSmartVocalPaceConfig(
        cfg.vocalSpeed,
        cfg.style,
        cfg.subStyle,
        cfg.tempo,
        cfg.mood,
        cfg.singer,
      );
      const matchedPreset = SMART_TOPIC_PRESETS.find((p) => p.text === cfg.topicIdea);
      const effectiveTopic = matchedPreset
        ? `${cfg.topicIdea} (${matchedPreset.en})`
        : cfg.topicIdea;
      const activeMeter = getActiveKhmerMeter(cfg.khmerMeter, cfg.language);
      const paceHeader =
        cfg.language === 'កម្ពុជា' ? `${paceConfig.label} - ${paceConfig.en}` : paceConfig.en;
      const meterHeader = activeMeter
        ? `[Poetic Meter: ${activeMeter.name} - ${activeMeter.syllablePattern}]\n`
        : '';

      const buildHeader = (resolvedTitle: string) =>
        `${resolvedTitle ? `[${langProfile.titlePrefix}: ${resolvedTitle}]\n` : ''}[Language: ${langProfile.enName}]\n[Mastering: ${mastering.shortLabel}]\n[Vocals: ${translateTerm(cfg.singer)}]\n[Vocal Pace: ${paceHeader}]\n${meterHeader}\n`;

      const rhymingRule =
        cfg.language === 'កម្ពុជា'
          ? activeMeter
            ? `${activeMeter.aiInstruction} Ensure authentic Khmer Series 1 vs Series 2 vowel phonetic rhyming.`
            : 'Apply authentic Khmer poetic rhyming (ចុងចួន) directly on the first draft so each line end harmonizes naturally with the next line.'
          : `Write 100% in natural ${langProfile.promptLangName} script with authentic native rhyming. No Khmer or unrelated foreign words.`;

      const microTagRule = cfg.enableMicroTags
        ? 'Add subtle vocal cues like [Soft Breath] or [Gentle Vibrato] where fitting.'
        : 'Keep only main section header tags.';

      const strictScriptLabel =
        cfg.language === 'កម្ពុជា'
          ? '100% Cambodian KHMER script (អក្សរខ្មែរ Unicode U+1780-U+17FF ONLY — NEVER Thai, Lao, or English words inside story/lyrics; only [Section], [Chord], and [Vocal Cue] brackets are in English)'
          : `100% native ${langProfile.promptLangName} (${langProfile.enName}) script`;

      const styleMarkerDesc = `<<<STYLE>>>\n(one single line of comma-separated English Suno Style of Music tags, strictly <= ${maxChars} chars, preserving the baseline genre, ${baselinePrompts.bpm} BPM, ${langProfile.enName.split(' ')[0]} vocals, exact singer "${translateTerm(cfg.singer)}", and selected instruments while matching the title/topic mood; no quotes, no fake audio specs)`;

      const markerFormat = needTitle
        ? `<<<TITLE>>>\n(one creative song title in ${strictScriptLabel}, without singer tag)\n${styleMarkerDesc}\n<<<STORY>>>\n(2 short evocative sentences in ${strictScriptLabel})\n<<<LYRICS>>>\n(complete Suno-ready lyrics in ${strictScriptLabel})`
        : `${styleMarkerDesc}\n<<<STORY>>>\n(2 short evocative sentences in ${strictScriptLabel})\n<<<LYRICS>>>\n(complete Suno-ready lyrics in ${strictScriptLabel})`;

      const systemInstruction = `You are a fast, elite music lyricist, Suno style engineer, and storyteller writing song text in ${strictScriptLabel} (and <<<STYLE>>> strictly in English).
Output strictly using these exact section markers and nothing else (no markdown code fences, no extra notes):
${markerFormat}

Lyrics rules:
1. Structure: ${durationConfig.structure.replace(/→/g, '->')}
2. Use tags: [Intro | Instrumental], [Verse | ${paceConfig.verseTag}], [Chorus | ${paceConfig.chorusTag}], [Bridge], [Outro].
3. Meter: ${activeMeter ? `${activeMeter.name} (${activeMeter.syllablePattern})` : paceConfig.guidance}
4. ${rhymingRule}
5. ${microTagRule}
6. Wrap inline chords in square brackets like [C] [G] [Am] [F].`;

      const prompt = `${initialTitle ? `Title: ${initialTitle}\n` : ''}${effectiveTopic ? `Concept: ${effectiveTopic}\n` : ''}Language: ${langProfile.promptLangName}
Baseline Style Tags: ${baselinePrompts.prompt}
Style: ${translateTerm(cfg.style)} (${translateTerm(cfg.subStyle)})
Singer: ${translateTerm(cfg.singer)}
Vocal Pace: ${paceConfig.en}${activeMeter ? `\nKhmer Poetic Meter: ${activeMeter.name} (${activeMeter.syllablePattern})` : ''}
Mood: ${translateTerm(cfg.mood)}
Tempo: ${baselinePrompts.bpm} BPM (${translateTerm(cfg.tempo)})
Duration: ${durationConfig.en}`;

      let resolvedTitle = initialTitle;
      let styleApplied = false;
      setAiStory('');
      setAiLyrics('');
      setIsSpaced(false);

      const stripFences = (value: string) =>
        value
          .replace(/^\s*```[a-z]*\s*/i, '')
          .replace(/\s*```\s*$/, '');

      const findMarker = (raw: string, name: string) => {
        const re = new RegExp(`(?:\\*{2}\\s*)?<<<\\s*${name}\\s*>>>(?:\\s*\\*{2})?`, 'i');
        const match = re.exec(raw);
        return match ? { start: match.index, end: match.index + match[0].length } : null;
      };

      const parseMarkers = (raw: string) => {
        const titleM = findMarker(raw, 'TITLE');
        const styleM = findMarker(raw, 'STYLE');
        const storyM = findMarker(raw, 'STORY');
        const lyricsM = findMarker(raw, 'LYRICS');

        const nextAfter = (...markers: Array<{ start: number } | null>) => {
          const valid = markers.filter((m): m is { start: number } => m !== null).map((m) => m.start);
          return valid.length > 0 ? Math.min(...valid) : raw.length;
        };

        let parsedTitle = '';
        let parsedStyle = '';
        let parsedStory = '';
        let parsedLyrics = '';

        if (titleM) {
          parsedTitle = stripTrailingMarker(raw.slice(titleM.end, nextAfter(styleM, storyM, lyricsM)));
        }
        if (styleM) {
          parsedStyle = stripTrailingMarker(raw.slice(styleM.end, nextAfter(storyM, lyricsM)));
        }
        if (storyM) {
          parsedStory = stripTrailingMarker(raw.slice(storyM.end, nextAfter(lyricsM)));
        }
        if (lyricsM) {
          parsedLyrics = stripFences(raw.slice(lyricsM.end)).replace(/^\s+/, '');
        } else if (storyM && parsedStory) {
          // Fallback if the model skipped <<<LYRICS>>> and jumped straight into [Intro]/[Verse].
          const sectionMatch = /(?:^|\n)\s*(\[(?:Intro|Verse|Pre-Chorus|Chorus|Hook|Rap)\b[^\]]*\])/i.exec(
            parsedStory,
          );
          if (sectionMatch && sectionMatch.index !== undefined) {
            const splitAt = sectionMatch.index + (sectionMatch[0].startsWith('\n') ? 1 : 0);
            parsedLyrics = stripFences(parsedStory.slice(splitAt)).replace(/^\s+/, '');
            parsedStory = parsedStory.slice(0, splitAt).trim();
          }
        } else if (
          !titleM &&
          !styleM &&
          !storyM &&
          raw.length > 40 &&
          !raw.trimStart().startsWith('<')
        ) {
          parsedLyrics = stripFences(raw).replace(/^\s+/, '');
        }
        return {
          parsedTitle,
          parsedStyle,
          parsedStory,
          parsedLyrics,
          styleComplete: Boolean(styleM && (storyM || lyricsM)),
        };
      };

      const rawOutput = await streamWithGemini({
        prompt,
        systemInstruction,
        mode: 'flash',
        fast: true,
        signal: controller.signal,
        onReset: () => {
          if (controller.signal.aborted || streamAbortRef.current !== controller) return;
          resolvedTitle = initialTitle;
          styleApplied = false;
          setAiStory('');
          setAiLyrics('');
        },
        onDelta: (_delta, acc) => {
          if (controller.signal.aborted || streamAbortRef.current !== controller) return;
          const { parsedTitle, parsedStyle, parsedStory, parsedLyrics, styleComplete } =
            parseMarkers(acc);
          if (needTitle && parsedTitle) {
            const formatted = appendSingerToTitle(
              parsedTitle.split('\n')[0].trim(),
              cfg.singer,
              false,
              cfg.language,
            );
            if (formatted && formatted !== resolvedTitle) {
              resolvedTitle = formatted;
              setTitle(formatted);
            }
          }
          if (!styleApplied && styleComplete && parsedStyle) {
            styleApplied = true;
            applyRefinedStyle(parsedStyle);
          }
          if (parsedStory) {
            setAiStory(parsedStory);
          }
          if (parsedLyrics) {
            setAiLyrics(`${buildHeader(resolvedTitle)}${parsedLyrics}`);
          }
        },
      });

      if (controller.signal.aborted || streamAbortRef.current !== controller) {
        return;
      }

      const { parsedTitle, parsedStyle, parsedStory, parsedLyrics } = parseMarkers(rawOutput);
      if (needTitle) {
        const cleanTitle = parsedTitle.split('\n')[0].trim();
        resolvedTitle = cleanTitle
          ? appendSingerToTitle(cleanTitle, cfg.singer, false, cfg.language)
          : pickRandomTitle(cfg.language, cfg.singer, false);
        setTitle(resolvedTitle);
      }

      const finalStyle = parsedStyle ? applyRefinedStyle(parsedStyle) : baselinePrompts.prompt;
      if (parsedStory) setAiStory(parsedStory);
      let finalLyrics = parsedLyrics.trim()
        ? `${buildHeader(resolvedTitle)}${parsedLyrics.trim()}`
        : '';
      if (finalLyrics) {
        setAiLyrics(finalLyrics);
      } else {
        setErrorMessage('មិនទទួលបានទំនុកច្រៀងពេញលេញពី AI ទេ។ សូមចុចបង្កើតម្តងទៀត។');
      }

      if (cfg.isAutoSmartEdit && finalLyrics && !controller.signal.aborted) {
        handedOffToPolish = true;
        setIsGeneratingLyrics(false);
        setIsGeneratingStory(false);
        const polished = await analyzeLyrics(finalLyrics, cfg);
        finalLyrics = polished || finalLyrics;
      }

      if (autoDownloadRef.current && (finalLyrics || parsedStory)) {
        triggerDownload({
          title: resolvedTitle,
          prompt: finalStyle,
          negative: baselinePrompts.negative,
          lyrics: finalLyrics,
          story: parsedStory,
          topicIdea: cfg.topicIdea,
          isInstrumentalOnly: false,
        });
      }
    } catch (err) {
      if (!isAbortError(err)) {
        showError(err);
      }
    } finally {
      if (streamAbortRef.current === controller) {
        streamAbortRef.current = null;
        setIsGeneratingAll(false);
        setIsGeneratingLyrics(false);
        setIsGeneratingStory(false);
      } else if (handedOffToPolish && streamAbortRef.current === null) {
        setIsGeneratingAll(false);
      }
    }
  };

  const runAutoPilotCycle = async () => {
    if (!autoPilotRef.current) return;
    setAutoPilotCount((c) => c + 1);

    await handleGenerateAll({ generateFreshTitle: true });
    if (!autoPilotRef.current) return;

    autoPilotTimerRef.current = window.setTimeout(() => {
      if (autoPilotRef.current) {
        void runAutoPilotCycle();
      }
    }, 2500);
  };

  const toggleAutoPilot = () => {
    if (isAutoPilotActive) {
      autoPilotRef.current = false;
      setIsAutoPilotActive(false);
      streamAbortRef.current?.abort();
      if (autoPilotTimerRef.current !== null) {
        window.clearTimeout(autoPilotTimerRef.current);
        autoPilotTimerRef.current = null;
      }
    } else {
      autoPilotRef.current = true;
      setIsAutoPilotActive(true);
      setAutoPilotCount(0);
      void runAutoPilotCycle();
    }
  };

  const isAnyAiLoading =
    isGeneratingAll ||
    isGeneratingStory ||
    isGeneratingLyrics ||
    isGeneratingArt ||
    isGeneratingChords ||
    isGeneratingTitle ||
    isAnalyzingLyrics ||
    isFetchingTrend ||
    isOptimizingVocalSpeed ||
    isOptimizingInstruments ||
    isRefiningStyle;

  const navMenuProps: NavPopoutMenuProps = {
    language,
    onLanguageChange: (lang) => void handleLanguageChange(lang),
    title,
    onTitleChange: setTitle,
    titleSuggestions,
    onPickTitleSuggestion: (rawTitle) =>
      setTitle(appendSingerToTitle(rawTitle, singer, isInstrumentalOnly, language)),
    topicIdea,
    onTopicChange: (val) => handleTopicChange(val),
    onPickTopicPreset: handlePickTopicPreset,
    onGenerateTitle: () => void generateTitles(),
    isGeneratingTitle,
    onRandomTitle: () => setTitle(pickRandomTitle(language, singer, isInstrumentalOnly)),
    onFindTrending: () => void handleFindTrending(),
    isFetchingTrend,
    style,
    subStyle,
    onSelectStyle: handleSelectStyleAndSub,
    instruments,
    onToggleInstrument: handleToggleInstrument,
    onPromoteInstrument: handlePromoteInstrument,
    onApplyPresetInstruments: (list) => {
      setInstruments(list.slice(0, 6));
      setAutoMatchedNote(true);
    },
    onMatchStyleInstruments: () => {
      setInstruments(
        getSmartInstrumentsByContext(style, subStyle, mood, tempo, topicIdea).slice(0, 6),
      );
      setAutoMatchedNote(true);
    },
    onShuffleInstruments: () => {
      const shuffled = [...INSTRUMENT_LIST].sort(() => Math.random() - 0.5);
      setInstruments(shuffled.slice(0, 6));
      setAutoMatchedNote(false);
    },
    onAiSmartInstruments: () => void handleAiSmartInstruments(),
    isOptimizingInstruments,
    aiInstrumentReason,
    singer,
    onSingerChange: handleSingerChange,
    isInstrumentalOnly,
    onToggleInstrumental: handleToggleInstrumental,
    vocalSpeed,
    onVocalSpeedChange: setVocalSpeed,
    onSmartVocalSpeed: () => void handleSmartVocalSpeed(),
    isOptimizingVocalSpeed,
    hasLyrics: Boolean(aiLyrics.trim()),
    onSyncVocalPaceToLyrics: handleSyncVocalPaceToLyrics,
    mood,
    onMoodChange: handleMoodChange,
    tempo,
    onTempoChange: setTempo,
    duration,
    onDurationChange: setDuration,
    khmerMeter,
    onKhmerMeterChange: setKhmerMeter,
    onApplyMeterToLyrics: () => void handleApplyKhmerMeterToLyrics(),
    onGenerateLyrics: () => void generateLyricsOrStructure(),
    isGeneratingLyrics,
    isAnalyzingLyrics,
    studioTheme,
    onStudioThemeChange: handleStudioThemeChange,
    isAnyAiLoading,
    onJumpToSection: handleJumpToSection,
  };

  return (
    <div className="min-h-dvh w-full bg-st-canvas text-st-main flex flex-col overflow-x-clip">
      <FullScreenWaterRipple />
      {/* Top Bar: full-width studio header */}
      <header className="sticky top-0 z-30 w-full bg-st-canvas/95 backdrop-blur-md border-b border-st-line">
        <div className="w-full h-15 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-st-hi whitespace-nowrap shrink-0"
          >
            ភ្លេងខ្មែរ <span className="text-st-accent">Studio 2027</span>
          </a>

          {isComposerOpen && (
            <div className="flex lg:hidden items-center gap-3 sm:gap-5 text-xs sm:text-sm font-medium">
              <button
                type="button"
                onClick={() => setMobileTab('creator')}
                className={`py-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mobileTab === 'creator'
                    ? 'border-st-accent text-st-hi'
                    : 'border-transparent text-st-muted'
                }`}
              >
                រៀបចំ
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('studio')}
                className={`py-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mobileTab === 'studio'
                    ? 'border-st-accent text-st-hi'
                    : 'border-transparent text-st-muted'
                }`}
              >
                លទ្ធផល
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              data-sfx="none"
              onClick={handleToggleSound}
              aria-pressed={isSoundEnabled}
              aria-label={isSoundEnabled ? 'បិទសំឡេងប៊ូតុង' : 'បើកសំឡេងប៊ូតុង'}
              title={isSoundEnabled ? 'បិទសំឡេងប៊ូតុង' : 'បើកសំឡេងប៊ូតុង'}
              className={`inline-flex items-center justify-center p-2.5 text-[13px] font-medium rounded-lg border transition-colors duration-150 cursor-pointer shrink-0 ${
                isSoundEnabled
                  ? 'btn-2027-ai text-st-accent-soft'
                  : 'btn-2027-secondary text-st-dim'
              }`}
            >
              {isSoundEnabled ? (
                <Volume2 size={15} aria-hidden="true" />
              ) : (
                <VolumeX size={15} aria-hidden="true" />
              )}
            </button>
            <ThemeCustomizer
              theme={studioTheme}
              onChange={handleStudioThemeChange}
              compactLabel={isComposerOpen}
            />
            <button
              type="button"
              data-push-strength="strong"
              data-sfx={isComposerOpen ? 'close' : 'popout'}
              onClick={() => {
                setIsComposerOpen((prev) => {
                  const next = !prev;
                  setMobileTab(next ? 'creator' : 'studio');
                  return next;
                });
              }}
              aria-label={isComposerOpen ? 'បិទផ្ទាំងលម្អិត' : 'បើកផ្ទាំងលម្អិត'}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-[13px] font-medium rounded-lg border transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                isComposerOpen
                  ? 'btn-2027-ai text-st-hi'
                  : 'btn-2027-secondary text-st-sub'
              }`}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span className={isComposerOpen ? 'hidden sm:inline' : ''}>
                {isComposerOpen ? 'បិទផ្ទាំងលម្អិត' : 'បើកផ្ទាំងលម្អិត'}
              </span>
            </button>
            <AccountMenu user={user} compact={isComposerOpen} />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div
          className={`grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 sm:gap-x-6 lg:gap-x-9 gap-y-5 items-start`}
        >
          {/* Left-anchored Large 3D Glowing Circular Generate All Button + Dock */}
          <div
            className={`col-start-1 row-start-1 flex flex-col items-center gap-4 shrink-0 pt-0.5 ${
              isComposerOpen
                ? 'self-center lg:pt-0'
                : 'lg:row-span-2 lg:sticky lg:top-24 lg:pt-2 lg:w-[168px]'
            }`}
          >
            <div
              className={`gen-orb-wrap ${isInstrumentalOnly ? 'is-instrumental' : ''} ${
                isGeneratingAll ? 'is-generating' : ''
              }`}
            >
              <span className="gen-orb-halo" aria-hidden="true" />
              <span className="gen-orb-neon-wave" aria-hidden="true" />
              <span className="gen-orb-neon-wave gen-orb-neon-wave-2" aria-hidden="true" />
              <span className="gen-orb-ring-blur" aria-hidden="true" />
              <span className="gen-orb-ring" aria-hidden="true" />
              <div className="gen-orb-socket">
                <button
                  type="button"
                  data-sfx="generate"
                  onClick={() => void handleGenerateAll()}
                  disabled={isAnyAiLoading}
                  aria-label={
                    isGeneratingAll
                      ? 'កំពុងបង្កើតទាំងអស់'
                      : isInstrumentalOnly
                        ? 'បង្កើតភ្លេងសុទ្ធ'
                        : 'បង្កើតទាំងអស់'
                  }
                  className="gen-orb-btn w-24 h-24 sm:w-28 sm:h-28 lg:w-[124px] lg:h-[124px] flex flex-col items-center justify-center gap-1 sm:gap-1.5 px-2 text-center cursor-pointer select-none"
                >
                  {isGeneratingAll ? (
                    <Loader2
                      size={26}
                      strokeWidth={2.4}
                      className="animate-spin shrink-0 relative z-10"
                      aria-hidden="true"
                    />
                  ) : (
                    <Wand2
                      size={26}
                      strokeWidth={2.3}
                      className="shrink-0 relative z-10"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 text-xs sm:text-[13px] lg:text-sm font-extrabold leading-[1.2] tracking-tight">
                    {isGeneratingAll ? (
                      <>
                        កំពុង
                        <br />
                        បង្កើត...
                      </>
                    ) : isInstrumentalOnly ? (
                      <>
                        បង្កើត
                        <br />
                        ភ្លេងសុទ្ធ
                      </>
                    ) : (
                      <>
                        បង្កើត
                        <br />
                        ទាំងអស់
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>

            {isGeneratingAll && (
              <button
                type="button"
                data-sfx="close"
                onClick={handleCancelStream}
                className="-mt-1.5 text-xs font-medium text-st-err hover:text-st-err-soft transition-colors cursor-pointer whitespace-nowrap px-2 py-0.5"
              >
                បញ្ឈប់
              </button>
            )}

            {!isComposerOpen && (
              <div className="hidden lg:block w-full pt-8 xl:pt-10">
                <NavPopoutMenu {...navMenuProps} placement="vertical-right" />
              </div>
            )}
          </div>

          {/* Workspace Header & Toolbar */}
          <div className="col-start-2 row-start-1 self-center flex flex-wrap items-center justify-between gap-4 pb-2 lg:pb-4 lg:border-b lg:border-st-line">
            <div className="space-y-1 min-w-0">
              <h1 className="text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight text-st-hi text-balance">
                ស្ទូឌីយោនិពន្ធភ្លេងខ្មែរ AI ២០២៧
              </h1>
              <p className="text-[13px] sm:text-[15px] text-st-sub">
                បង្កើតស្ទីលភ្លេង ឧបករណ៍បុរាណ-សម័យ និងទំនុកច្រៀងកម្រិតស្ទូឌីយោ ២០២៧ សម្រាប់ Suno AI
              </p>
            </div>

            <div className="hidden lg:flex flex-wrap items-center gap-3">
              {/* Vocal / Instrumental Segmented Control */}
              <div
                role="group"
                aria-label="របៀបបង្កើតភ្លេង"
                className="inline-flex items-center p-1 bg-st-panel border border-st-line rounded-lg"
              >
                <button
                  type="button"
                  aria-pressed={!isInstrumentalOnly}
                  onClick={() => handleToggleInstrumental(false)}
                  className={`px-3.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    !isInstrumentalOnly
                      ? 'btn-2027-ai text-st-hi font-semibold'
                      : 'text-st-muted hover:text-st-hi'
                  }`}
                >
                  ចម្រៀង + ភ្លេង
                </button>
                <button
                  type="button"
                  aria-pressed={isInstrumentalOnly}
                  onClick={() => handleToggleInstrumental(true)}
                  className={`px-3.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    isInstrumentalOnly
                      ? 'bg-st-inst-bg text-st-inst font-semibold'
                      : 'text-st-muted hover:text-st-hi'
                  }`}
                >
                  ភ្លេងសុទ្ធ ១០០%
                </button>
              </div>

              <button
                type="button"
                onClick={toggleAutoPilot}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium rounded-lg border transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  isAutoPilotActive
                    ? 'btn-neon-generating bg-st-accent/15 border-st-accent/50 text-st-accent-soft'
                    : 'btn-2027-secondary'
                }`}
              >
                {isAutoPilotActive ? (
                  <Pause size={14} className="btn-neon-icon" aria-hidden="true" />
                ) : (
                  <Play size={14} aria-hidden="true" />
                )}
                <span>{isAutoPilotActive ? 'បញ្ឈប់ Auto-Pilot' : 'Auto-Pilot'}</span>
                {isAutoPilotActive && (
                  <span className="font-mono tabular-nums text-st-accent-soft">
                    ({autoPilotCount})
                  </span>
                )}
              </button>

              <label className="inline-flex items-center gap-2 text-[13px] text-st-sub cursor-pointer select-none whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={isAutoDownload}
                  onChange={(e) => setIsAutoDownload(e.target.checked)}
                  className="w-4 h-4 rounded border-st-strong bg-st-surface accent-st-accent cursor-pointer"
                />
                <span>រក្សាទុក .txt ស្វ័យប្រវត្តិ</span>
              </label>
            </div>
          </div>

          {/* Quick Pop-out Buttons (Mobile/Tablet, or Desktop when detail panel is open) + Studio Body */}
          <div
            className={`col-span-2 space-y-5 min-w-0 ${
              isComposerOpen ? '' : 'lg:col-span-1 lg:col-start-2'
            }`}
          >
            <div className={isComposerOpen ? 'block pt-3' : 'lg:hidden pt-3'}>
              <NavPopoutMenu
                key={isComposerOpen ? 'nav-h-open' : 'nav-h-closed'}
                {...navMenuProps}
                placement="horizontal-below"
              />
            </div>

            <div className="flex lg:hidden flex-wrap items-center gap-3 pb-4 border-b border-st-line">
              <div
                role="group"
                aria-label="របៀបបង្កើតភ្លេង"
                className="inline-flex items-center p-1 bg-st-panel border border-st-line rounded-lg"
              >
                <button
                  type="button"
                  aria-pressed={!isInstrumentalOnly}
                  onClick={() => handleToggleInstrumental(false)}
                  className={`px-3.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    !isInstrumentalOnly
                      ? 'btn-2027-ai text-st-hi font-semibold'
                      : 'text-st-muted hover:text-st-hi'
                  }`}
                >
                  ចម្រៀង + ភ្លេង
                </button>
                <button
                  type="button"
                  aria-pressed={isInstrumentalOnly}
                  onClick={() => handleToggleInstrumental(true)}
                  className={`px-3.5 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    isInstrumentalOnly
                      ? 'bg-st-inst-bg text-st-inst font-semibold'
                      : 'text-st-muted hover:text-st-hi'
                  }`}
                >
                  ភ្លេងសុទ្ធ ១០០%
                </button>
              </div>

              <button
                type="button"
                onClick={toggleAutoPilot}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium rounded-lg border transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  isAutoPilotActive
                    ? 'btn-neon-generating bg-st-accent/15 border-st-accent/50 text-st-accent-soft'
                    : 'btn-2027-secondary'
                }`}
              >
                {isAutoPilotActive ? (
                  <Pause size={14} className="btn-neon-icon" aria-hidden="true" />
                ) : (
                  <Play size={14} aria-hidden="true" />
                )}
                <span>{isAutoPilotActive ? 'បញ្ឈប់ Auto-Pilot' : 'Auto-Pilot'}</span>
                {isAutoPilotActive && (
                  <span className="font-mono tabular-nums text-st-accent-soft">
                    ({autoPilotCount})
                  </span>
                )}
              </button>

              <label className="inline-flex items-center gap-2 text-[13px] text-st-sub cursor-pointer select-none whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={isAutoDownload}
                  onChange={(e) => setIsAutoDownload(e.target.checked)}
                  className="w-4 h-4 rounded border-st-strong bg-st-surface accent-st-accent cursor-pointer"
                />
                <span>រក្សាទុក .txt ស្វ័យប្រវត្តិ</span>
              </label>
            </div>

            {/* Quiet Active Config Summary when lower panels are closed */}
            {!isComposerOpen && (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-st-muted">
                <span className="text-st-hi font-medium truncate max-w-full">
                  {title || 'មិនទាន់មានចំណងជើង'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-st-sub">{subStyle}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-st-sub">
                  {instruments.length > 0
                    ? `${instruments[0]}${instruments.length > 1 ? ` +${instruments.length - 1}` : ''}`
                    : '0 ឧបករណ៍'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isInstrumentalOnly ? 'ភ្លេងសុទ្ធ' : singer}</span>
                <span aria-hidden="true">·</span>
                <span>{tempo}</span>
                {!isInstrumentalOnly &&
                  language === 'កម្ពុជា' &&
                  khmerMeter !== 'auto' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-st-accent-soft">
                        {KHMER_POETIC_METERS.find((m) => m.id === khmerMeter)?.shortName}
                      </span>
                    </>
                  )}
              </div>
            )}

            {/* Error Alert */}
            {errorMessage && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl bg-st-err-bg border border-st-err-border text-sm text-st-err-soft"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle size={17} className="text-st-err mt-0.5 shrink-0" aria-hidden="true" />
                  <p className="leading-relaxed">{errorMessage}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMessage('')}
                  aria-label="បិទសារបញ្ហា"
                  className="text-st-err hover:text-st-err-soft cursor-pointer shrink-0 p-0.5"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Studio Workspace */}
            <div
              className={
                isComposerOpen
                  ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
                  : 'flex flex-col-reverse gap-5'
              }
            >
          <div
            className={
              isComposerOpen
                ? `lg:col-span-5 panel-shoot-out ${mobileTab === 'creator' ? 'block' : 'hidden lg:block'}`
                : 'w-full'
            }
          >
            <ComposerControls
              hideCoreSections={!isComposerOpen}
              language={language}
              onLanguageChange={(lang) => void handleLanguageChange(lang)}
              languageSyncedNote={languageSyncedNote}
              title={title}
              onTitleChange={setTitle}
              titleSuggestions={titleSuggestions}
              onPickTitleSuggestion={(rawTitle) =>
                setTitle(appendSingerToTitle(rawTitle, singer, isInstrumentalOnly, language))
              }
              onGenerateTitle={() => void generateTitles()}
              isGeneratingTitle={isGeneratingTitle}
              onRandomTitle={() =>
                setTitle(pickRandomTitle(language, singer, isInstrumentalOnly))
              }
              onFindTrending={() => void handleFindTrending()}
              isFetchingTrend={isFetchingTrend}
              topicIdea={topicIdea}
              onTopicChange={handleTopicChange}
              onPickTopicPreset={handlePickTopicPreset}
              activeTopicCategory={activeTopicCategory}
              onTopicCategoryChange={setActiveTopicCategory}
              autoMatchedNote={autoMatchedNote}
              style={style}
              onStyleChange={handleStyleChange}
              subStyle={subStyle}
              onSubStyleChange={handleSubStyleChange}
              instruments={instruments}
              onToggleInstrument={handleToggleInstrument}
              onPromoteInstrument={handlePromoteInstrument}
              onApplyPresetInstruments={(list) => {
                setInstruments(list.slice(0, 6));
                setAutoMatchedNote(true);
              }}
              onMatchStyleInstruments={() => {
                setInstruments(
                  getSmartInstrumentsByContext(style, subStyle, mood, tempo, topicIdea).slice(0, 6),
                );
                setAutoMatchedNote(true);
              }}
              onShuffleInstruments={() => {
                const shuffled = [...INSTRUMENT_LIST].sort(() => Math.random() - 0.5);
                setInstruments(shuffled.slice(0, 6));
                setAutoMatchedNote(false);
              }}
              onAiSmartInstruments={() => void handleAiSmartInstruments()}
              isOptimizingInstruments={isOptimizingInstruments}
              aiInstrumentReason={aiInstrumentReason}
              onDismissInstrumentReason={() => setAiInstrumentReason('')}
              isAutoSmartInstruments={isAutoSmartInstruments}
              onToggleAutoSmartInstruments={setIsAutoSmartInstruments}
              activeInstCategory={activeInstCategory}
              onInstCategoryChange={setActiveInstCategory}
              isInstrumentOpen={isInstrumentOpen}
              onToggleInstrumentOpen={() => setIsInstrumentOpen((v) => !v)}
              singer={singer}
              onSingerChange={handleSingerChange}
              isInstrumentalOnly={isInstrumentalOnly}
              vocalSpeed={vocalSpeed}
              onVocalSpeedChange={setVocalSpeed}
              onSmartVocalSpeed={() => void handleSmartVocalSpeed()}
              isOptimizingVocalSpeed={isOptimizingVocalSpeed}
              hasLyrics={Boolean(aiLyrics)}
              onSyncVocalPaceToLyrics={handleSyncVocalPaceToLyrics}
              mood={mood}
              onMoodChange={handleMoodChange}
              tempo={tempo}
              onTempoChange={setTempo}
              duration={duration}
              onDurationChange={setDuration}
              generationMode={generationMode}
              onGenerationModeChange={setGenerationMode}
              masteringId={masteringId}
              onMasteringChange={setMasteringId}
              enableMicroTags={enableMicroTags}
              onToggleMicroTags={setEnableMicroTags}
              isAutoSmartEdit={isAutoSmartEdit}
              onToggleAutoSmartEdit={handleToggleAutoSmartEdit}
              isAdvancedOpen={isAdvancedOpen}
              onToggleAdvancedOpen={() => setIsAdvancedOpen((v) => !v)}
              isAnyAiLoading={isAnyAiLoading}
            />
          </div>

          <div
            className={
              isComposerOpen
                ? `lg:col-span-7 lg:sticky lg:top-20 ${
                    mobileTab === 'studio' ? 'block' : 'hidden lg:block'
                  }`
                : 'w-full'
            }
          >
            <StudioOutput
              generatedPrompt={generatedPrompt}
              negativePrompt={negativePrompt}
              sunoFormat={sunoFormat}
              onSunoFormatChange={setSunoFormat}
              promptBpm={builtSuno.bpm}
              promptScale={builtSuno.scale}
              promptMaxChars={builtSuno.maxChars}
              isStyleCustomized={isStyleCustomized}
              onStylePromptChange={setCustomStylePrompt}
              onResetStylePrompt={() => setCustomStylePrompt(null)}
              onRefineStylePrompt={() => void handleRefineStylePrompt()}
              isRefiningStyle={isRefiningStyle}
              isInstrumentalOnly={isInstrumentalOnly}
              language={language}
              aiLyrics={aiLyrics}
              onLyricsChange={(val) => {
                setAiLyrics(val);
                setAutoPolished(false);
                if (!val.trim()) setPreRhymeLyrics('');
              }}
              onPasteMultiLineLyrics={handlePasteMultiLineLyrics}
              autoPolished={autoPolished}
              canRevertRhyme={Boolean(preRhymeLyrics) && !isAnalyzingLyrics && !isGeneratingLyrics}
              onRevertRhyme={handleRevertPreRhyme}
              isSpaced={isSpaced}
              onToggleSpacing={handleToggleSpacing}
              aiStory={aiStory}
              aiChords={aiChords}
              albumArtPrompt={albumArtPrompt}
              isAnyAiLoading={isAnyAiLoading}
              isGeneratingLyrics={isGeneratingLyrics}
              isGeneratingStory={isGeneratingStory}
              isGeneratingArt={isGeneratingArt}
              isGeneratingChords={isGeneratingChords}
              isAnalyzingLyrics={isAnalyzingLyrics}
              isAutoSmartEdit={isAutoSmartEdit}
              onToggleAutoSmartEdit={handleToggleAutoSmartEdit}
              onGenerateAll={() => void handleGenerateAll()}
              onCancelStream={handleCancelStream}
              onGenerateLyrics={() => void generateLyricsOrStructure()}
              onGenerateStory={() => void generateStory()}
              onGenerateArt={() => void generateAlbumArt()}
              onGenerateChords={() => void generateChords()}
              onAnalyzeLyrics={() => void analyzeLyrics()}
              copiedKey={copiedKey}
              onCopy={(key, text) => void handleCopy(key, text)}
              onCopyBoth={handleCopyBoth}
              onDownload={() => triggerDownload()}
              onDownloadZip={() => void handleDownloadZip()}
              isExportingZip={isExportingZip}
            />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthGate>{(user) => <StudioApp user={user} />}</AuthGate>
    </ErrorBoundary>
  );
}
