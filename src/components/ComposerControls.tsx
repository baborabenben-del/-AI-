import {
  ArrowUp,
  Check,
  ChevronDown,
  Lightbulb,
  Loader2,
  Repeat,
  Shuffle,
  TrendingUp,
  Wand2,
  X,
} from 'lucide-react';
import {
  BASE_MOODS,
  GENERATION_MODES,
  INSTRUMENT_CATEGORY_TABS,
  INSTRUMENT_LIST,
  INSTRUMENT_METADATA,
  LANGUAGES_LIST,
  MASTERING_PROFILES,
  MUSIC_STYLES,
  SINGERS_LIST,
  SMART_ENSEMBLE_PRESETS,
  SMART_TOPIC_CATEGORIES,
  SMART_TOPIC_PRESETS,
  SONG_DURATIONS,
  TEMPOS,
  VOCAL_SPEEDS,
} from '../data/musicCatalog';
import type { GenerationModeId, TitleSuggestion } from '../data/musicCatalog';
import {
  getLanguageProfile,
  resolveSmartDurationConfig,
  resolveSmartVocalPaceConfig,
} from '../utils/promptHelpers';

interface ComposerControlsProps {
  language: string;
  onLanguageChange: (lang: string) => void;
  languageSyncedNote: boolean;
  title: string;
  onTitleChange: (val: string) => void;
  titleSuggestions: TitleSuggestion[];
  onPickTitleSuggestion: (rawTitle: string) => void;
  onGenerateTitle: () => void;
  isGeneratingTitle: boolean;
  onRandomTitle: () => void;
  onFindTrending: () => void;
  isFetchingTrend: boolean;
  topicIdea: string;
  onTopicChange: (val: string, catOverride?: string | null) => void;
  onPickTopicPreset: (text: string, cat: string) => void;
  activeTopicCategory: string;
  onTopicCategoryChange: (cat: string) => void;
  autoMatchedNote: boolean;

  style: string;
  onStyleChange: (val: string) => void;
  subStyle: string;
  onSubStyleChange: (val: string) => void;

  instruments: string[];
  onToggleInstrument: (inst: string) => void;
  onPromoteInstrument: (inst: string) => void;
  onApplyPresetInstruments: (list: string[]) => void;
  onMatchStyleInstruments: () => void;
  onShuffleInstruments: () => void;
  onAiSmartInstruments: () => void;
  isOptimizingInstruments: boolean;
  aiInstrumentReason: string;
  onDismissInstrumentReason: () => void;
  isAutoSmartInstruments: boolean;
  onToggleAutoSmartInstruments: (val: boolean) => void;
  activeInstCategory: string;
  onInstCategoryChange: (cat: string) => void;
  isInstrumentOpen: boolean;
  onToggleInstrumentOpen: () => void;

  singer: string;
  onSingerChange: (val: string) => void;
  isInstrumentalOnly: boolean;
  vocalSpeed: string;
  onVocalSpeedChange: (val: string) => void;
  onSmartVocalSpeed: () => void;
  isOptimizingVocalSpeed: boolean;
  hasLyrics: boolean;
  onSyncVocalPaceToLyrics: () => void;
  mood: string;
  onMoodChange: (val: string) => void;
  tempo: string;
  onTempoChange: (val: string) => void;
  duration: string;
  onDurationChange: (val: string) => void;

  generationMode: GenerationModeId;
  onGenerationModeChange: (mode: GenerationModeId) => void;
  masteringId: string;
  onMasteringChange: (id: string) => void;
  enableMicroTags: boolean;
  onToggleMicroTags: (val: boolean) => void;
  isAutoSmartEdit: boolean;
  onToggleAutoSmartEdit: (val: boolean) => void;
  isAdvancedOpen: boolean;
  onToggleAdvancedOpen: () => void;

  isAnyAiLoading: boolean;
  hideCoreSections?: boolean;
}

const inputBaseClass =
  'w-full bg-st-surface border border-st-line-2 rounded-lg px-3.5 py-2.5 text-[15px] text-st-hi placeholder-st-dim transition-colors duration-150 hover:border-st-strong focus:outline-none focus:border-st-accent';

const selectBaseClass =
  'w-full bg-st-surface border border-st-line-2 rounded-lg px-3 py-2.5 text-[15px] text-st-hi transition-colors duration-150 hover:border-st-strong focus:outline-none focus:border-st-accent cursor-pointer';

const secondaryBtnClass =
  'btn-2027-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0';

export function ComposerControls({
  language,
  onLanguageChange,
  languageSyncedNote,
  title,
  onTitleChange,
  titleSuggestions,
  onPickTitleSuggestion,
  onGenerateTitle,
  isGeneratingTitle,
  onRandomTitle,
  onFindTrending,
  isFetchingTrend,
  topicIdea,
  onTopicChange,
  onPickTopicPreset,
  activeTopicCategory,
  onTopicCategoryChange,
  autoMatchedNote,
  style,
  onStyleChange,
  subStyle,
  onSubStyleChange,
  instruments,
  onToggleInstrument,
  onPromoteInstrument,
  onApplyPresetInstruments,
  onMatchStyleInstruments,
  onShuffleInstruments,
  onAiSmartInstruments,
  isOptimizingInstruments,
  aiInstrumentReason,
  onDismissInstrumentReason,
  isAutoSmartInstruments,
  onToggleAutoSmartInstruments,
  activeInstCategory,
  onInstCategoryChange,
  isInstrumentOpen,
  onToggleInstrumentOpen,
  singer,
  onSingerChange,
  isInstrumentalOnly,
  vocalSpeed,
  onVocalSpeedChange,
  onSmartVocalSpeed,
  isOptimizingVocalSpeed,
  hasLyrics,
  onSyncVocalPaceToLyrics,
  mood,
  onMoodChange,
  tempo,
  onTempoChange,
  duration,
  onDurationChange,
  generationMode,
  onGenerationModeChange,
  masteringId,
  onMasteringChange,
  enableMicroTags,
  onToggleMicroTags,
  isAutoSmartEdit,
  onToggleAutoSmartEdit,
  isAdvancedOpen,
  onToggleAdvancedOpen,
  isAnyAiLoading,
  hideCoreSections = false,
}: ComposerControlsProps) {
  const filteredTopics =
    activeTopicCategory === 'all'
      ? SMART_TOPIC_PRESETS
      : SMART_TOPIC_PRESETS.filter((p) => p.cat === activeTopicCategory);

  const subStyles = MUSIC_STYLES[style] ?? [];
  const filteredInstruments =
    activeInstCategory === 'all'
      ? INSTRUMENT_LIST
      : INSTRUMENT_LIST.filter((inst) => INSTRUMENT_METADATA[inst]?.cat === activeInstCategory);

  const activePace = resolveSmartVocalPaceConfig(
    vocalSpeed,
    style,
    subStyle,
    tempo,
    mood,
    singer,
  );
  const activeDuration = resolveSmartDurationConfig(
    duration,
    style,
    subStyle,
    tempo,
    mood,
  );
  const activeMode =
    GENERATION_MODES.find((m) => m.id === generationMode) ?? GENERATION_MODES[1];
  const activeLangProfile = getLanguageProfile(language);
  const matchedTopicMood = SMART_TOPIC_PRESETS.find((p) => p.text === mood);

  return (
    <div className="bg-st-panel border border-st-line rounded-xl divide-y divide-st-line">
      {!hideCoreSections && (
        <>
          {/* Section 1: Topic, Language & Title */}
      <section id="section-topic" className="p-5 space-y-4 scroll-mt-28 lg:scroll-mt-20">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-st-hi">
            01. ប្រធានបទ និងចំណងជើង
          </h2>
          <span className="text-[13px] text-st-muted truncate">
            {activeLangProfile.enName}
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="song-language" className="text-[13px] font-medium text-st-sub">
              ភាសាបទចម្រៀង
            </label>
            {languageSyncedNote && (
              <span className="text-[13px] text-st-ok inline-flex items-center gap-1">
                <Check size={12} aria-hidden="true" />
                <span>បានកំណត់ទៅ {language}</span>
              </span>
            )}
          </div>
          <select
            id="song-language"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className={selectBaseClass}
          >
            {LANGUAGES_LIST.map((lang) => (
              <option key={lang} value={lang}>
                {lang} — {getLanguageProfile(lang).enName}
              </option>
            ))}
          </select>
          <p className="text-[13px] text-st-muted">
            ប្តូរភាសានឹងកំណត់ស្ទីលប្រទេស ឧបករណ៍ភ្លេង និងចំណងជើងដោយស្វ័យប្រវត្តិ។
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="song-title" className="block text-[13px] font-medium text-st-sub">
            ចំណងជើងបទចម្រៀង
          </label>
          <input
            id="song-title"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="ឧ. អនុស្សាវរីយ៍ស្ទឹងសង្កែ..."
            className={inputBaseClass}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onGenerateTitle}
              disabled={isGeneratingTitle || isAnyAiLoading}
              className={`btn-2027-ai inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${
                isGeneratingTitle ? 'btn-neon-generating' : ''
              }`}
            >
              {isGeneratingTitle ? (
                <Loader2 size={14} className="animate-spin btn-neon-icon" aria-hidden="true" />
              ) : (
                <Lightbulb size={14} aria-hidden="true" />
              )}
              <span>AI គិតចំណងជើង</span>
            </button>
            <button
              type="button"
              onClick={onRandomTitle}
              className={secondaryBtnClass}
            >
              <Shuffle size={13} aria-hidden="true" />
              <span>ចៃដន្យ</span>
            </button>
            <button
              type="button"
              onClick={onFindTrending}
              disabled={isFetchingTrend || isAnyAiLoading}
              className={`${secondaryBtnClass} ${isFetchingTrend ? 'btn-neon-generating' : ''}`}
            >
              {isFetchingTrend ? (
                <Loader2 size={13} className="animate-spin btn-neon-icon" aria-hidden="true" />
              ) : (
                <TrendingUp size={13} aria-hidden="true" />
              )}
              <span>គំនិតពេញនិយម</span>
            </button>
          </div>
        </div>

        {titleSuggestions.length > 0 && (
          <div className="pt-2 border-t border-st-line space-y-2">
            <div className="flex items-center justify-between text-xs text-st-muted">
              <span>ជម្រើសចំណងជើង ({titleSuggestions.length})</span>
              <span>ចុចដើម្បីជ្រើស</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {titleSuggestions.map((item, idx) => (
                <button
                  key={`${item.title}-${idx}`}
                  type="button"
                  onClick={() => onPickTitleSuggestion(item.title)}
                  className="text-left px-3 py-2 rounded-lg bg-st-surface border border-st-line transition-colors duration-150 hover:border-st-accent/60 hover:bg-st-surface-2 cursor-pointer"
                >
                  <span className="block text-[11px] text-st-muted truncate">
                    {item.styleName}
                  </span>
                  <span className="block text-sm font-medium text-st-main truncate mt-0.5">
                    {item.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="topic-idea" className="text-xs font-medium text-st-muted">
              គំនិត ឬ សាច់រឿងសង្ខេប
            </label>
            {autoMatchedNote && (
              <span className="text-xs text-st-ok truncate">
                បានភ្ជាប់អារម្មណ៍ និងឧបករណ៍ 6/6
              </span>
            )}
          </div>
          <input
            id="topic-idea"
            type="text"
            value={topicIdea}
            onChange={(e) => onTopicChange(e.target.value)}
            placeholder="ឧ. បែកគ្នាទាំងនៅស្រលាញ់, នឹកស្រុកកំណើត..."
            className={inputBaseClass}
          />

          <div className="flex items-center gap-1 overflow-x-auto pb-1 studio-scroll" role="tablist" aria-label="ក្រុមប្រធានបទ">
            {SMART_TOPIC_CATEGORIES.map((cat) => {
              const active = activeTopicCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTopicCategoryChange(cat.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-st-hover text-st-hi'
                      : 'text-st-muted hover:text-st-sub hover:bg-st-surface'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1 studio-scroll">
            {filteredTopics.map((preset) => {
              const isSelected = topicIdea === preset.text;
              return (
                <button
                  key={preset.text}
                  type="button"
                  onClick={() => onPickTopicPreset(preset.text, preset.cat)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium text-left transition-colors duration-150 border cursor-pointer ${
                    isSelected
                      ? 'bg-st-accent/15 border-st-accent/55 text-st-accent-soft'
                      : 'bg-st-surface border-st-line text-st-sub hover:border-st-strong hover:text-st-hi'
                  }`}
                >
                  {preset.text}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-st-dim tabular-nums">
            បង្ហាញ {filteredTopics.length} ប្រធានបទ
          </p>
        </div>
      </section>

      {/* Section 2: Genre & Sub-Style */}
      <section id="section-style" className="p-5 space-y-4 scroll-mt-28 lg:scroll-mt-20">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-st-hi">
            02. ប្រភេទតន្ត្រី និងរចនាប័ទ្ម
          </h2>
          <span className="text-[13px] text-st-muted tabular-nums">
            {subStyles.length} ស្ទីលរង
          </span>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="music-genre" className="block text-[13px] font-medium text-st-sub">
            ប្រភេទតន្ត្រីចម្បង
          </label>
          <select
            id="music-genre"
            value={style}
            onChange={(e) => onStyleChange(e.target.value)}
            className={selectBaseClass}
          >
            {Object.keys(MUSIC_STYLES).map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <span className="block text-[13px] font-medium text-st-sub">
            រចនាប័ទ្មលម្អិត
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1 studio-scroll">
            {subStyles.map((item) => {
              const active = subStyle === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSubStyleChange(item)}
                  className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 border cursor-pointer text-left ${
                    active
                      ? 'btn-2027-ai text-st-hi'
                      : 'bg-st-surface border-st-line text-st-sub hover:border-st-strong hover:text-st-hi'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Instruments */}
      <section id="section-instruments" className="p-5 space-y-4 scroll-mt-28 lg:scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleInstrumentOpen}
            aria-expanded={isInstrumentOpen}
            className="inline-flex items-center gap-2 text-base font-semibold text-st-hi hover:text-st-accent-soft cursor-pointer"
          >
            <span>03. ឧបករណ៍តន្ត្រី</span>
            <span className="text-[13px] font-mono font-normal text-st-muted tabular-nums">
              {instruments.length}/6
            </span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className={`text-st-muted transition-transform duration-150 ${
                isInstrumentOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onAiSmartInstruments}
              disabled={isOptimizingInstruments || isAnyAiLoading}
              className={`btn-2027-ai inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${
                isOptimizingInstruments ? 'btn-neon-generating' : ''
              }`}
            >
              {isOptimizingInstruments ? (
                <Loader2 size={13} className="animate-spin btn-neon-icon" aria-hidden="true" />
              ) : (
                <Wand2 size={13} aria-hidden="true" />
              )}
              <span>AI រៀបចំ</span>
            </button>
            <button
              type="button"
              onClick={onMatchStyleInstruments}
              className="btn-2027-secondary px-3 py-1.5 text-[13px] font-medium rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              តាមស្ទីល
            </button>
            <button
              type="button"
              onClick={onShuffleInstruments}
              aria-label="ចៃដន្យឧបករណ៍ភ្លេង"
              title="ចៃដន្យឧបករណ៍ភ្លេង"
              className="btn-2027-secondary p-2 rounded-lg cursor-pointer shrink-0"
            >
              <Shuffle size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-st-muted cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isAutoSmartInstruments}
            onChange={(e) => onToggleAutoSmartInstruments(e.target.checked)}
            className="w-4 h-4 rounded border-st-strong bg-st-surface accent-st-accent cursor-pointer"
          />
          <span>ប្តូរឧបករណ៍ភ្លេងស្វ័យប្រវត្តិពេលប្តូរស្ទីល</span>
        </label>

        {aiInstrumentReason && (
          <div className="flex items-start justify-between gap-2 px-3 py-2.5 rounded-lg bg-st-surface border border-st-line-2 text-xs text-st-sub">
            <p className="leading-relaxed">{aiInstrumentReason}</p>
            <button
              type="button"
              onClick={onDismissInstrumentReason}
              aria-label="បិទការពន្យល់"
              className="text-st-muted hover:text-st-hi cursor-pointer shrink-0 p-0.5"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        )}

        {instruments.length > 0 ? (
          <div className="space-y-1.5">
            <p className="text-xs text-st-dim">
              លេខ 1 និង 2 ជាឧបករណ៍សូឡូនាំមុខ · ចុចសញ្ញាព្រួញដើម្បីដំឡើងទៅទី 1
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {instruments.map((inst, idx) => {
                const isLead = idx < 2;
                const meta = INSTRUMENT_METADATA[inst];
                return (
                  <div
                    key={inst}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border ${
                      isLead
                        ? 'bg-st-accent/10 border-st-accent/40'
                        : 'bg-st-surface border-st-line'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono text-xs tabular-nums w-5 text-center shrink-0 ${
                          isLead ? 'text-st-accent-soft font-semibold' : 'text-st-dim'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-st-main truncate">
                          {inst}
                        </div>
                        <div className="text-[11px] text-st-muted truncate">
                          {isLead ? 'សូឡូឯក (Lead)' : meta?.roleLabel ?? 'ឧបករណ៍ភ្លេង'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {!isLead && (
                        <button
                          type="button"
                          onClick={() => onPromoteInstrument(inst)}
                          aria-label={`ដំឡើង ${inst} ជាសូឡូទី 1`}
                          title="ដំឡើងជាសូឡូទី 1"
                          className="p-1 rounded text-st-muted hover:text-st-accent-soft hover:bg-st-hover transition-colors cursor-pointer"
                        >
                          <ArrowUp size={13} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleInstrument(inst)}
                        aria-label={`ដក ${inst} ចេញ`}
                        title="ដកចេញ"
                        className="p-1 rounded text-st-muted hover:text-st-err hover:bg-st-hover transition-colors cursor-pointer"
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-xs text-st-muted">
            មិនទាន់បានជ្រើសឧបករណ៍ទេ។ ចុចបើកបញ្ជីខាងក្រោមដើម្បីជ្រើសរើសរហូតដល់ 6 ឧបករណ៍។
          </p>
        )}

        <button
          type="button"
          onClick={onToggleInstrumentOpen}
          className="text-xs font-medium text-st-accent-soft hover:text-st-accent-soft transition-colors cursor-pointer"
        >
          {isInstrumentOpen ? 'បង្រួមបញ្ជីឧបករណ៍' : 'ជ្រើសរើសពីបញ្ជីឧបករណ៍ និងវង់ភ្លេងគំរូ (41)'}
        </button>

        {isInstrumentOpen && (
          <div className="space-y-4 pt-3 border-t border-st-line">
            <div className="space-y-2">
              <span className="block text-xs font-medium text-st-muted">
                វង់ភ្លេងគំរូរហ័ស (6 ឧបករណ៍)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {SMART_ENSEMBLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPresetInstruments(preset.instruments)}
                    className="text-left px-3 py-2 rounded-lg bg-st-surface border border-st-line hover:border-st-accent/50 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-medium text-st-main truncate">
                      {preset.label}
                    </div>
                    <div className="text-[11px] text-st-dim truncate mt-0.5">
                      {preset.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1 overflow-x-auto pb-1 studio-scroll">
                {INSTRUMENT_CATEGORY_TABS.map((tab) => {
                  const active = activeInstCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onInstCategoryChange(tab.id)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-st-hover text-st-hi'
                          : 'text-st-muted hover:text-st-sub hover:bg-st-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1 studio-scroll">
                {filteredInstruments.map((inst) => {
                  const isSelected = instruments.includes(inst);
                  const disabled = !isSelected && instruments.length >= 6;
                  return (
                    <button
                      key={inst}
                      type="button"
                      disabled={disabled}
                      onClick={() => onToggleInstrument(inst)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-st-accent/15 border-st-accent/55 text-st-accent-soft'
                          : 'bg-st-surface border-st-line text-st-sub hover:border-st-strong hover:text-st-hi'
                      }`}
                    >
                      <span>{inst}</span>
                      {isSelected && <Check size={11} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Section 4: Vocals, Mood, Tempo & Duration */}
      <section id="section-vocals" className="p-5 space-y-4 scroll-mt-28 lg:scroll-mt-20">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-st-hi">
            04. សំឡេង អារម្មណ៍ ចង្វាក់ និងរយៈពេល
          </h2>
          {isInstrumentalOnly && (
            <span className="text-[13px] text-st-ok font-medium">ភ្លេងសុទ្ធ</span>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="singer-select" className="block text-[13px] font-medium text-st-sub">
            អ្នកច្រៀង និងប្រភេទសំឡេង
          </label>
          <select
            id="singer-select"
            value={singer}
            onChange={(e) => onSingerChange(e.target.value)}
            className={selectBaseClass}
          >
            {SINGERS_LIST.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {!isInstrumentalOnly && (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="vocal-pace" className="text-[13px] font-medium text-st-sub">
                ល្បឿនច្រៀង (Vocal Pace)
              </label>
              <div className="flex items-center gap-1.5">
                {hasLyrics && (
                  <button
                    type="button"
                    onClick={onSyncVocalPaceToLyrics}
                    className="btn-2027-secondary inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Repeat size={12} aria-hidden="true" />
                    <span>បង្កប់ក្នុងទំនុក</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onSmartVocalSpeed}
                  disabled={isOptimizingVocalSpeed || isAnyAiLoading}
                  className={`btn-2027-ai inline-flex items-center gap-1 px-2.5 py-1 text-[13px] font-semibold rounded-md cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 ${
                    isOptimizingVocalSpeed ? 'btn-neon-generating' : ''
                  }`}
                >
                  {isOptimizingVocalSpeed ? (
                    <Loader2 size={12} className="animate-spin btn-neon-icon" aria-hidden="true" />
                  ) : (
                    <Wand2 size={12} aria-hidden="true" />
                  )}
                  <span>AI វិភាគ</span>
                </button>
              </div>
            </div>
            <select
              id="vocal-pace"
              value={vocalSpeed}
              onChange={(e) => onVocalSpeedChange(e.target.value)}
              className={selectBaseClass}
            >
              {VOCAL_SPEEDS.map((sp) => (
                <option key={sp.id} value={sp.label}>
                  {sp.label}
                </option>
              ))}
            </select>
            <div className="text-xs font-mono text-st-muted space-y-0.5 leading-relaxed">
              <p className="truncate">Verse: [{activePace.verseTag}]</p>
              <p className="truncate">
                Exclude: {activePace.excludeNeg || 'none (natural)'}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="mood-select" className="block text-[13px] font-medium text-st-sub">
              អារម្មណ៍ (Mood)
            </label>
            <select
              id="mood-select"
              value={mood}
              onChange={(e) => onMoodChange(e.target.value)}
              className={selectBaseClass}
            >
              <optgroup label="អារម្មណ៍មូលដ្ឋាន">
                {BASE_MOODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </optgroup>
              <optgroup label="អារម្មណ៍តាមប្រធានបទ">
                {SMART_TOPIC_PRESETS.map((p) => (
                  <option key={p.text} value={p.text}>
                    {p.text} ({p.baseMood})
                  </option>
                ))}
              </optgroup>
            </select>
            {matchedTopicMood && (
              <p className="text-[11px] text-st-dim truncate">
                អារម្មណ៍គោល៖ {matchedTopicMood.baseMood}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tempo-select" className="block text-xs font-medium text-st-muted">
              ល្បឿនភ្លេង (Tempo)
            </label>
            <select
              id="tempo-select"
              value={tempo}
              onChange={(e) => onTempoChange(e.target.value)}
              className={selectBaseClass}
            >
              {TEMPOS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="duration-select" className="block text-xs font-medium text-st-muted">
            រយៈពេលបទ (Duration)
          </label>
          <select
            id="duration-select"
            value={duration}
            onChange={(e) => onDurationChange(e.target.value)}
            className={selectBaseClass}
          >
            {SONG_DURATIONS.map((d) => (
              <option key={d.id} value={d.label}>
                {d.label}
              </option>
            ))}
          </select>
          <p className="text-[11px] font-mono text-st-dim leading-relaxed break-words">
            {activeDuration.structure}
          </p>
        </div>
      </section>
        </>
      )}

      {/* Section 5: Quality & Mastering */}
      <section className="p-5 space-y-4">
        <button
          type="button"
          onClick={onToggleAdvancedOpen}
          aria-expanded={isAdvancedOpen}
          className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div>
            <h2 className="text-base font-semibold text-st-hi">
              {hideCoreSections ? 'គុណភាពបង្កើត និង Mastering' : '05. គុណភាពបង្កើត និង Mastering'}
            </h2>
            <p className="text-[13px] text-st-muted mt-0.5">
              {activeMode.shortLabel} ·{' '}
              {(MASTERING_PROFILES.find((m) => m.id === masteringId) ?? MASTERING_PROFILES[0])
                .shortLabel}
            </p>
          </div>
          <ChevronDown
            size={17}
            aria-hidden="true"
            className={`text-st-muted transition-transform duration-150 shrink-0 ${
              isAdvancedOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {isAdvancedOpen && (
          <div className="space-y-4 pt-1">
            <div className="space-y-2">
              <span className="block text-[13px] font-medium text-st-sub">
                កម្រិតវិភាគទំនុកច្រៀង
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-st-canvas border border-st-line rounded-lg">
                {GENERATION_MODES.map((mode) => {
                  const active = generationMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onGenerationModeChange(mode.id)}
                      className={`px-2 py-2 text-[13px] font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'btn-2027-ai text-st-hi font-semibold'
                          : 'text-st-muted hover:text-st-hi'
                      }`}
                    >
                      {mode.shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="text-[13px] text-st-muted">{activeMode.desc}</p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mastering-profile" className="block text-xs font-medium text-st-muted">
                ទម្រង់សំឡេង Mastering
              </label>
              <select
                id="mastering-profile"
                value={masteringId}
                onChange={(e) => onMasteringChange(e.target.value)}
                className={selectBaseClass}
              >
                {MASTERING_PROFILES.map((prof) => (
                  <option key={prof.id} value={prof.id}>
                    {prof.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              <label className="flex items-start gap-2.5 text-[13px] text-st-sub cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={enableMicroTags}
                  onChange={(e) => onToggleMicroTags(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-st-strong bg-st-surface accent-st-accent cursor-pointer shrink-0"
                />
                <span>បង្កប់សញ្ញាអារម្មណ៍សំឡេង (ឧ. [Soft Breath], [Gentle Vibrato])</span>
              </label>

              <label className="flex items-start gap-2.5 text-[13px] text-st-sub cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAutoSmartEdit}
                  onChange={(e) => onToggleAutoSmartEdit(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-st-strong bg-st-surface accent-st-accent cursor-pointer shrink-0"
                />
                <span>កែសម្រួលចុងចួនដោយស្វ័យប្រវត្តិ (Auto Rhyme Fix)</span>
              </label>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
