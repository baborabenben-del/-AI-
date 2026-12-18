import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Archive,
  BookOpen,
  Check,
  Copy,
  Download,
  ExternalLink,
  Layers,
  ListMusic,
  Loader2,
  Mic,
  Palette,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Square,
  Wand2,
} from 'lucide-react';
import type { SunoFormat } from '../utils/promptHelpers';
import { MidnightBurstText, MidnightStreamText } from './MidnightFlyText';

interface StudioOutputProps {
  generatedPrompt: string;
  negativePrompt: string;
  sunoFormat: SunoFormat;
  onSunoFormatChange: (fmt: SunoFormat) => void;
  promptBpm: number;
  promptScale: string;
  promptMaxChars: number;
  isStyleCustomized: boolean;
  onStylePromptChange: (val: string) => void;
  onResetStylePrompt: () => void;
  onRefineStylePrompt: () => void;
  isRefiningStyle: boolean;
  isInstrumentalOnly: boolean;
  language: string;
  aiLyrics: string;
  onLyricsChange: (val: string) => void;
  onPasteMultiLineLyrics?: (val: string) => void;
  autoPolished: boolean;
  canRevertRhyme?: boolean;
  onRevertRhyme?: () => void;
  isSpaced: boolean;
  onToggleSpacing: () => void;
  aiStory: string;
  aiChords: string;
  albumArtPrompt: string;

  isAnyAiLoading: boolean;
  isGeneratingLyrics: boolean;
  isGeneratingStory: boolean;
  isGeneratingArt: boolean;
  isGeneratingChords: boolean;
  isAnalyzingLyrics: boolean;
  isAutoSmartEdit: boolean;
  onToggleAutoSmartEdit: (val: boolean) => void;

  onGenerateAll: () => void;
  onCancelStream: () => void;
  onGenerateLyrics: () => void;
  onGenerateStory: () => void;
  onGenerateArt: () => void;
  onGenerateChords: () => void;
  onAnalyzeLyrics: () => void;

  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
  onCopyBoth: () => void;
  onDownload: () => void;
  onDownloadZip: () => void;
  isExportingZip?: boolean;
}

const toolBtnClass =
  'btn-2027-tool flex flex-col items-center justify-center gap-1.5 px-3 py-3.5 rounded-xl text-[13px] font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed min-h-[72px]';

const copyBtnClass =
  'btn-2027-secondary inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-lg cursor-pointer whitespace-nowrap shrink-0';

export function StudioOutput({
  generatedPrompt,
  negativePrompt,
  sunoFormat,
  onSunoFormatChange,
  promptBpm,
  promptScale,
  promptMaxChars,
  isStyleCustomized,
  onStylePromptChange,
  onResetStylePrompt,
  onRefineStylePrompt,
  isRefiningStyle,
  isInstrumentalOnly,
  language,
  aiLyrics,
  onLyricsChange,
  onPasteMultiLineLyrics,
  autoPolished,
  canRevertRhyme = false,
  onRevertRhyme,
  isSpaced,
  onToggleSpacing,
  aiStory,
  aiChords,
  albumArtPrompt,
  isAnyAiLoading,
  isGeneratingLyrics,
  isGeneratingStory,
  isGeneratingArt,
  isGeneratingChords,
  isAnalyzingLyrics,
  isAutoSmartEdit,
  onToggleAutoSmartEdit,
  onGenerateAll,
  onCancelStream,
  onGenerateLyrics,
  onGenerateStory,
  onGenerateArt,
  onGenerateChords,
  onAnalyzeLyrics,
  copiedKey,
  onCopy,
  onCopyBoth,
  onDownload,
  onDownloadZip,
  isExportingZip = false,
}: StudioOutputProps) {
  const hasSecondaryContent = Boolean(aiStory || aiChords || albumArtPrompt);
  const hasAnyContent = Boolean(aiLyrics || hasSecondaryContent);
  const isOverLimit = generatedPrompt.length > promptMaxChars;

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Style prompt midnight-blue fly-in ---
  const styleTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevPromptRef = useRef<string>(generatedPrompt);
  const isUserEditingStyleRef = useRef<boolean>(false);
  const [styleBurstKey, setStyleBurstKey] = useState<number>(0);
  const [isStyleAnimating, setIsStyleAnimating] = useState<boolean>(false);

  useEffect(() => {
    if (generatedPrompt === prevPromptRef.current) return;
    prevPromptRef.current = generatedPrompt;
    if (isUserEditingStyleRef.current) {
      isUserEditingStyleRef.current = false;
      return;
    }
    if (!generatedPrompt.trim() || prefersReducedMotion()) return;
    setStyleBurstKey((k) => k + 1);
    setIsStyleAnimating(true);
  }, [generatedPrompt]);

  // --- Negative prompt subtle midnight-blue flash ---
  const prevNegativeRef = useRef<string>(negativePrompt);
  const [negativeFlashKey, setNegativeFlashKey] = useState<number>(0);

  useEffect(() => {
    if (negativePrompt === prevNegativeRef.current) return;
    prevNegativeRef.current = negativePrompt;
    if (!negativePrompt.trim() || prefersReducedMotion()) return;
    setNegativeFlashKey((k) => k + 1);
  }, [negativePrompt]);

  // --- Lyrics incremental midnight-blue stream fly-in ---
  const lyricsTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevLyricsRef = useRef<string>(aiLyrics);
  const isUserEditingLyricsRef = useRef<boolean>(false);
  const userDismissedLyricsRef = useRef<boolean>(false);
  const isLyricsStreaming = isGeneratingLyrics || isAnalyzingLyrics;
  const [isLyricsAnimating, setIsLyricsAnimating] = useState<boolean>(false);
  const [lyricsSession, setLyricsSession] = useState<{ key: number; initialText: string }>({
    key: 0,
    initialText: '',
  });

  const wasLyricsStreamingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isLyricsStreaming) {
      userDismissedLyricsRef.current = false;
    }
  }, [isLyricsStreaming]);

  useEffect(() => {
    const prev = prevLyricsRef.current;
    const changed = aiLyrics !== prev;
    const wasEmpty = !prev;
    const justStartedStreaming = isLyricsStreaming && !wasLyricsStreamingRef.current;
    const sharplyReset = !isAnalyzingLyrics && prev.length > 0 && aiLyrics.length < prev.length * 0.5;
    prevLyricsRef.current = aiLyrics;
    wasLyricsStreamingRef.current = isLyricsStreaming;

    if (!aiLyrics) {
      setIsLyricsAnimating(false);
      return;
    }
    if (isUserEditingLyricsRef.current) {
      isUserEditingLyricsRef.current = false;
      return;
    }
    if (userDismissedLyricsRef.current || prefersReducedMotion()) return;

    if (changed && (isLyricsStreaming || wasEmpty)) {
      if (!isLyricsAnimating || justStartedStreaming || sharplyReset) {
        setLyricsSession((s) => ({
          key: s.key + 1,
          initialText: isAnalyzingLyrics ? prev : '',
        }));
      }
      setIsLyricsAnimating(true);
    }
  }, [aiLyrics, isLyricsStreaming, isAnalyzingLyrics, isLyricsAnimating]);

  const lyricsRows = Math.min(26, Math.max(16, aiLyrics.split('\n').length + 1));

  const lyricsStats = useMemo(() => {
    const chars = aiLyrics.length;
    const lines = aiLyrics
      ? aiLyrics.split(/\r?\n/).filter((line) => line.trim().length > 0).length
      : 0;
    let words = 0;
    if (aiLyrics.trim()) {
      if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        const locale = language === 'កម្ពុជា' ? 'km' : undefined;
        const segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
        for (const seg of segmenter.segment(aiLyrics)) {
          if (seg.isWordLike) words += 1;
        }
      } else {
        words = aiLyrics.trim().split(/\s+/).filter(Boolean).length;
      }
    }
    return { chars, words, lines };
  }, [aiLyrics, language]);

  return (
    <div className="space-y-4">
      {/* Primary Prompts Panel */}
      <section className="bg-st-panel border border-st-line rounded-xl divide-y divide-st-line">
        {/* Style of Music Prompt */}
        <div className="p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <h2 className="text-base sm:text-[17px] font-semibold text-st-hi">
                Suno Style of Music
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-st-muted">
                <span className="font-mono tabular-nums text-st-hi">
                  {promptBpm} BPM
                </span>
                {promptScale && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-st-sub">{promptScale}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className={isInstrumentalOnly ? 'text-st-ok font-medium' : 'text-st-sub'}>
                  {isInstrumentalOnly ? 'ភ្លេងសុទ្ធ ១០០%' : 'ចម្រៀង និងភ្លេង'}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className={`font-mono tabular-nums ${
                    isOverLimit ? 'text-st-err font-semibold' : ''
                  }`}
                >
                  {generatedPrompt.length}/{promptMaxChars} តួអក្សរ
                </span>
                {isStyleCustomized && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-st-accent-soft">បានកែសម្រួល</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="កំណែ Suno AI"
                className="inline-flex items-center p-0.5 bg-st-canvas rounded-lg shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={sunoFormat === 'v4'}
                  onClick={() => onSunoFormatChange('v4')}
                  className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    sunoFormat === 'v4'
                      ? 'bg-st-surface-2 text-st-hi'
                      : 'text-st-muted hover:text-st-sub'
                  }`}
                >
                  v4 (200)
                </button>
                <button
                  type="button"
                  aria-pressed={sunoFormat === 'v5'}
                  onClick={() => onSunoFormatChange('v5')}
                  className={`px-2.5 py-1 text-[11px] font-mono font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    sunoFormat === 'v5'
                      ? 'bg-st-surface-2 text-st-hi'
                      : 'text-st-muted hover:text-st-sub'
                  }`}
                >
                  v4.5/v5 (1000)
                </button>
              </div>

              <button
                type="button"
                onClick={onCopyBoth}
                className="btn-2027-ai inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-[13px] font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedKey === 'both' ? (
                  <Check size={14} className="text-st-ok" aria-hidden="true" />
                ) : (
                  <Layers size={14} aria-hidden="true" />
                )}
                <span>{copiedKey === 'both' ? 'បានចម្លងទាំងពីរ' : 'ចម្លងទាំងពីរ'}</span>
              </button>

              <button
                type="button"
                onClick={() => onCopy('prompt', generatedPrompt)}
                className={copyBtnClass}
              >
                {copiedKey === 'prompt' ? (
                  <Check size={13} className="text-st-ok" aria-hidden="true" />
                ) : (
                  <Copy size={13} aria-hidden="true" />
                )}
                <span>{copiedKey === 'prompt' ? 'បានចម្លង' : 'ចម្លង Style'}</span>
              </button>

              <button
                type="button"
                onClick={onDownloadZip}
                disabled={isExportingZip}
                title="ទាញយក Prompt, ទំនុកច្រៀង, កូដភ្លេង និង Prompt ក្របអាល់ប៊ុម ជាឯកសារ ZIP"
                className={`${copyBtnClass} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isExportingZip ? (
                  <Loader2 size={13} className="animate-spin text-st-accent" aria-hidden="true" />
                ) : copiedKey === 'zip' ? (
                  <Check size={13} className="text-st-ok" aria-hidden="true" />
                ) : (
                  <Archive size={13} aria-hidden="true" />
                )}
                <span>
                  {isExportingZip
                    ? 'កំពុងខ្ចប់...'
                    : copiedKey === 'zip'
                      ? 'បានទាញយក ZIP'
                      : 'ទាញយក .zip'}
                </span>
              </button>

              <a
                href="https://suno.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={copyBtnClass}
              >
                <span>បើក Suno</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </div>

          {isStyleAnimating ? (
            <MidnightBurstText
              key={styleBurstKey}
              text={generatedPrompt}
              burstKey={styleBurstKey}
              onComplete={() => setIsStyleAnimating(false)}
              onInteract={() => {
                setIsStyleAnimating(false);
                window.requestAnimationFrame(() => styleTextareaRef.current?.focus());
              }}
              className={`w-full bg-st-canvas rounded-lg p-4 font-mono text-sm leading-relaxed text-st-hi border border-transparent ${
                sunoFormat === 'v4' ? 'min-h-[96px]' : 'min-h-[140px]'
              }`}
            />
          ) : (
            <textarea
              ref={styleTextareaRef}
              value={generatedPrompt}
              onChange={(e) => {
                isUserEditingStyleRef.current = true;
                onStylePromptChange(e.target.value);
              }}
              rows={sunoFormat === 'v4' ? 3 : 5}
              spellCheck={false}
              aria-label="Suno Style of Music Prompt"
              className={`w-full bg-st-canvas rounded-lg p-4 font-mono text-sm leading-relaxed text-st-hi border focus:outline-none resize-y studio-scroll transition-colors ${
                isOverLimit
                  ? 'border-st-err-border focus:border-st-err'
                  : 'border-transparent focus:border-st-accent'
              }`}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <p className="text-[13px] text-st-muted">
              {isOverLimit
                ? `លើសដែនកំណត់ ${promptMaxChars} តួអក្សររបស់ Suno ${sunoFormat === 'v4' ? 'v4' : 'v4.5/v5'}។`
                : 'អាចកែប្រែដោយផ្ទាល់ · ធ្វើបច្ចុប្បន្នភាពស្វ័យប្រវត្តិពេលប្តូរការកំណត់បទ។'}
            </p>
            <div className="flex items-center gap-2">
              {isStyleCustomized && (
                <button
                  type="button"
                  onClick={onResetStylePrompt}
                  className={copyBtnClass}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>កំណត់ឡើងវិញ</span>
                </button>
              )}
              <button
                type="button"
                onClick={onRefineStylePrompt}
                disabled={isAnyAiLoading}
                className={`btn-2027-ai inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-[13px] font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                  isRefiningStyle ? 'btn-neon-generating' : ''
                }`}
              >
                {isRefiningStyle ? (
                  <Loader2 size={14} className="animate-spin btn-neon-icon" aria-hidden="true" />
                ) : (
                  <Sparkles size={14} className="text-st-accent" aria-hidden="true" />
                )}
                <span>{isRefiningStyle ? 'កំពុងផ្គូផ្គង...' : 'AI ផ្គូផ្គងតាមបទ'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Exclude Styles / Negative Prompt */}
        <div className="p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-[15px] font-semibold text-st-hi">
                Exclude Styles (Negative Prompt)
              </h3>
              <p className="text-[13px] text-st-muted">
                បិទភ្ជាប់ក្នុងប្រអប់ Exclude Styles ដើម្បីការពារសំឡេងខុសចង្វាក់ ឬសំឡេងមនុស្ស។
              </p>
            </div>
            <button
              type="button"
              onClick={() => onCopy('negative', negativePrompt)}
              className={copyBtnClass}
            >
              {copiedKey === 'negative' ? (
                <Check size={13} className="text-st-ok" aria-hidden="true" />
              ) : (
                <Copy size={13} aria-hidden="true" />
              )}
              <span>{copiedKey === 'negative' ? 'បានចម្លង' : 'ចម្លង'}</span>
            </button>
          </div>

          <div
            key={negativeFlashKey}
            className={`bg-st-canvas rounded-lg px-4 py-3 font-mono text-[13px] leading-relaxed text-st-sub select-all break-words ${
              negativeFlashKey > 0 ? 'mf-panel-flash' : ''
            }`}
          >
            {negativePrompt}
          </div>
        </div>
      </section>

      {/* Studio Action Toolbar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <button
          type="button"
          onClick={onGenerateLyrics}
          disabled={isAnyAiLoading}
          className={`${toolBtnClass} ${isGeneratingLyrics ? 'btn-neon-generating' : ''}`}
        >
          {isGeneratingLyrics ? (
            <Loader2 size={17} className="animate-spin btn-neon-icon" aria-hidden="true" />
          ) : isInstrumentalOnly ? (
            <SlidersHorizontal size={17} className="text-st-accent" aria-hidden="true" />
          ) : (
            <Mic size={17} className="text-st-accent" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">
            {isInstrumentalOnly ? 'រចនាសម្ព័ន្ធភ្លេង' : 'អត្ថបទចម្រៀង'}
          </span>
        </button>

        <button
          type="button"
          onClick={onGenerateStory}
          disabled={isAnyAiLoading}
          className={`${toolBtnClass} ${isGeneratingStory ? 'btn-neon-generating' : ''}`}
        >
          {isGeneratingStory ? (
            <Loader2 size={17} className="animate-spin btn-neon-icon" aria-hidden="true" />
          ) : (
            <BookOpen size={17} className="text-st-muted" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">សាច់រឿងបទ</span>
        </button>

        <button
          type="button"
          onClick={onGenerateArt}
          disabled={isAnyAiLoading}
          className={`${toolBtnClass} ${isGeneratingArt ? 'btn-neon-generating' : ''}`}
        >
          {isGeneratingArt ? (
            <Loader2 size={17} className="animate-spin btn-neon-icon" aria-hidden="true" />
          ) : (
            <Palette size={17} className="text-st-muted" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">ក្របអាល់ប៊ុម</span>
        </button>

        <button
          type="button"
          onClick={onGenerateChords}
          disabled={isAnyAiLoading}
          className={`${toolBtnClass} ${isGeneratingChords ? 'btn-neon-generating' : ''}`}
        >
          {isGeneratingChords ? (
            <Loader2 size={17} className="animate-spin btn-neon-icon" aria-hidden="true" />
          ) : (
            <ListMusic size={17} className="text-st-muted" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">កូដភ្លេង</span>
        </button>

        <button
          type="button"
          onClick={onAnalyzeLyrics}
          disabled={isAnyAiLoading || !aiLyrics || isInstrumentalOnly}
          className={`${toolBtnClass} col-span-2 sm:col-span-1 ${
            isAnalyzingLyrics ? 'btn-neon-generating' : ''
          }`}
          title={
            isAutoSmartEdit
              ? 'កែសម្រួលចុងចួន (កំពុងបើកស្វ័យប្រវត្តិ)'
              : 'កែសម្រួលចុងចួន និងចង្វាក់ទំនុកច្រៀង'
          }
        >
          {isAnalyzingLyrics ? (
            <Loader2 size={17} className="animate-spin btn-neon-icon" aria-hidden="true" />
          ) : (
            <Wand2
              size={17}
              className={isAutoSmartEdit && !isInstrumentalOnly ? 'text-st-accent' : 'text-st-muted'}
              aria-hidden="true"
            />
          )}
          <span className="whitespace-nowrap">កែសម្រួលចុងចួន</span>
        </button>
      </div>

      {/* Auto Rhyme Toggle Bar */}
      {!isInstrumentalOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-xl bg-st-panel border border-st-line">
          <div className="flex items-center gap-2 text-[13px] text-st-sub min-w-0">
            <Sparkles
              size={14}
              className={isAutoSmartEdit ? 'text-st-accent shrink-0' : 'text-st-dim shrink-0'}
              aria-hidden="true"
            />
            <span className="truncate">
              កែសម្រួលចុងចួនដោយស្វ័យប្រវត្តិ ពេលបង្កើត ឬបិទភ្ជាប់ទំនុកច្រៀង
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isAutoSmartEdit}
            onClick={() => onToggleAutoSmartEdit(!isAutoSmartEdit)}
            disabled={isAnalyzingLyrics}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
              isAutoSmartEdit ? 'btn-2027-ai' : 'btn-2027-secondary'
            }`}
          >
            {isAutoSmartEdit && <Check size={13} className="text-st-accent" aria-hidden="true" />}
            <span>{isAutoSmartEdit ? 'ស្វ័យប្រវត្តិ: បើក' : 'ស្វ័យប្រវត្តិ: បិទ'}</span>
          </button>
        </div>
      )}

      {/* Inline Loading Status for Lyrics / Polish */}
      {(isGeneratingLyrics || isAnalyzingLyrics) && (
        <div
          role="status"
          className="bg-st-panel border border-st-line rounded-xl p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-st-sub">
              <Loader2 size={16} className="animate-spin text-st-accent shrink-0" aria-hidden="true" />
              <span>
                {isAnalyzingLyrics
                  ? 'កំពុងកែសម្រួលចុងចួនកំណាព្យ និងចង្វាក់ផ្ទាល់...'
                  : 'កំពុងបង្កើតទំនុកច្រៀងផ្ទាល់...'}
              </span>
            </div>
            {(isGeneratingLyrics || isAnalyzingLyrics) && (
              <button
                type="button"
                onClick={onCancelStream}
                className={copyBtnClass}
              >
                <Square size={11} aria-hidden="true" />
                <span>បញ្ឈប់</span>
              </button>
            )}
          </div>
          {!aiLyrics && (
            <div className="space-y-2 pt-1">
              <div className="h-3.5 w-2/5 rounded bg-st-surface animate-pulse" />
              <div className="h-3.5 w-4/5 rounded bg-st-surface animate-pulse" />
              <div className="h-3.5 w-3/4 rounded bg-st-surface animate-pulse" />
              <div className="h-3.5 w-2/3 rounded bg-st-surface animate-pulse" />
            </div>
          )}
        </div>
      )}

      {/* Lyrics / Instrumental Structure Sheet */}
      {aiLyrics && (
        <section className="panel-shoot-out bg-st-panel border border-st-line rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-base sm:text-[17px] font-semibold text-st-hi">
                {isInstrumentalOnly ? 'រចនាសម្ព័ន្ធសាច់ភ្លេង' : 'ទំនុកច្រៀង (Lyrics Sheet)'}
              </h3>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-st-muted">
                <span>អាចកែប្រែអក្សរដោយផ្ទាល់</span>
                <span aria-hidden="true">·</span>
                <span
                  aria-live="polite"
                  className="font-mono tabular-nums text-st-sub"
                >
                  {lyricsStats.chars.toLocaleString()} តួអក្សរ
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-st-sub">
                  {lyricsStats.words.toLocaleString()} ពាក្យ
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-st-muted">
                  {lyricsStats.lines.toLocaleString()} បន្ទាត់
                </span>
                {autoPolished && !isInstrumentalOnly && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-st-ok font-medium">បានកែសម្រួលចុងចួនរួច</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canRevertRhyme && onRevertRhyme && !isInstrumentalOnly && (
                <button
                  type="button"
                  onClick={onRevertRhyme}
                  className={copyBtnClass}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>ត្រឡប់ដើម</span>
                </button>
              )}

              {!isInstrumentalOnly && language === 'កម្ពុជា' && (
                <button
                  type="button"
                  onClick={() => {
                    if (isLyricsAnimating) {
                      userDismissedLyricsRef.current = true;
                      setIsLyricsAnimating(false);
                    }
                    onToggleSpacing();
                  }}
                  className={
                    isSpaced
                      ? 'btn-2027-ai px-3 py-1.5 text-[13px] font-medium rounded-lg cursor-pointer whitespace-nowrap shrink-0'
                      : copyBtnClass
                  }
                >
                  {isSpaced ? 'ភ្ជាប់ពាក្យវិញ' : 'ផ្តាច់ពាក្យ Suno'}
                </button>
              )}

              <button
                type="button"
                onClick={() => onCopy('lyrics', aiLyrics)}
                className={copyBtnClass}
              >
                {copiedKey === 'lyrics' ? (
                  <Check size={13} className="text-st-ok" aria-hidden="true" />
                ) : (
                  <Copy size={13} aria-hidden="true" />
                )}
                <span>{copiedKey === 'lyrics' ? 'បានចម្លង' : 'ចម្លងទំនុក'}</span>
              </button>

              <button
                type="button"
                onClick={onDownload}
                className={copyBtnClass}
              >
                <Download size={13} aria-hidden="true" />
                <span>ទាញយក .txt</span>
              </button>

              <button
                type="button"
                onClick={onDownloadZip}
                disabled={isExportingZip}
                title="ទាញយកកញ្ចប់ ZIP ពេញលេញ"
                className={`${copyBtnClass} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {isExportingZip ? (
                  <Loader2 size={13} className="animate-spin text-st-accent" aria-hidden="true" />
                ) : copiedKey === 'zip' ? (
                  <Check size={13} className="text-st-ok" aria-hidden="true" />
                ) : (
                  <Archive size={13} aria-hidden="true" />
                )}
                <span>
                  {isExportingZip
                    ? 'កំពុងខ្ចប់...'
                    : copiedKey === 'zip'
                      ? 'បានទាញយក ZIP'
                      : 'ទាញយក .zip'}
                </span>
              </button>
            </div>
          </div>

          {isLyricsAnimating ? (
            <MidnightStreamText
              key={lyricsSession.key}
              text={aiLyrics}
              initialSettledText={lyricsSession.initialText}
              isStreaming={isLyricsStreaming}
              onSettled={() => setIsLyricsAnimating(false)}
              onInteract={(savedScrollTop) => {
                userDismissedLyricsRef.current = true;
                setIsLyricsAnimating(false);
                window.requestAnimationFrame(() => {
                  const ta = lyricsTextareaRef.current;
                  if (ta) {
                    ta.focus({ preventScroll: true });
                    ta.scrollTop = savedScrollTop;
                  }
                });
              }}
              className="w-full min-h-[420px] max-h-[664px] bg-st-canvas rounded-lg p-4 text-base leading-relaxed text-st-hi border border-transparent studio-scroll"
            />
          ) : (
            <textarea
              ref={lyricsTextareaRef}
              value={aiLyrics}
              onChange={(e) => {
                isUserEditingLyricsRef.current = true;
                onLyricsChange(e.target.value);
              }}
              onPaste={(e) => {
                if (isInstrumentalOnly || !onPasteMultiLineLyrics || isAnyAiLoading) return;
                const pasted = e.clipboardData?.getData('text') ?? '';
                const lyricLines = pasted
                  .split(/\r?\n/)
                  .map((l) => l.trim())
                  .filter((l) => l && !/^\[[^\]]+\]$/.test(l));
                if (lyricLines.length < 2) return;
                const ta = e.currentTarget;
                const existingLyricLines = aiLyrics
                  .split(/\r?\n/)
                  .map((l) => l.trim())
                  .filter((l) => l && !/^\[[^\]]+\]$/.test(l));
                const isReplacingAll =
                  existingLyricLines.length === 0 ||
                  (ta.selectionStart === 0 && ta.selectionEnd === aiLyrics.length);
                if (isReplacingAll) {
                  e.preventDefault();
                  onPasteMultiLineLyrics(pasted);
                }
              }}
              rows={lyricsRows}
              aria-label={isInstrumentalOnly ? 'រចនាសម្ព័ន្ធសាច់ភ្លេង' : 'ទំនុកច្រៀង'}
              className="w-full min-h-[420px] bg-st-canvas rounded-lg p-4 text-base leading-relaxed text-st-hi border border-transparent focus:border-st-accent focus:outline-none resize-y studio-scroll"
            />
          )}
        </section>
      )}

      {/* Secondary Generated Outputs (Story, Chords, Album Art) */}
      {hasSecondaryContent && (
        <section className="panel-shoot-out bg-st-panel border border-st-line rounded-xl divide-y divide-st-line">
          {aiStory && (
            <div className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-st-hi">
                  បរិយាកាស និងសាច់រឿងបទ
                </h3>
                <button
                  type="button"
                  onClick={() => onCopy('story', aiStory)}
                  className={copyBtnClass}
                >
                  {copiedKey === 'story' ? (
                    <Check size={13} className="text-st-ok" aria-hidden="true" />
                  ) : (
                    <Copy size={13} aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'story' ? 'បានចម្លង' : 'ចម្លង'}</span>
                </button>
              </div>
              <p className="text-[15px] leading-relaxed text-st-sub">{aiStory}</p>
            </div>
          )}

          {aiChords && (
            <div className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-st-hi">
                  ណែនាំកូដភ្លេង និង Scales
                </h3>
                <button
                  type="button"
                  onClick={() => onCopy('chords', aiChords)}
                  className={copyBtnClass}
                >
                  {copiedKey === 'chords' ? (
                    <Check size={13} className="text-st-ok" aria-hidden="true" />
                  ) : (
                    <Copy size={13} aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'chords' ? 'បានចម្លង' : 'ចម្លង'}</span>
                </button>
              </div>
              <div className="bg-st-canvas rounded-lg p-4 font-mono text-[13px] leading-relaxed text-st-sub whitespace-pre-line">
                {aiChords}
              </div>
            </div>
          )}

          {albumArtPrompt && (
            <div className="p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[15px] font-semibold text-st-hi">
                  Prompt រូបក្របអាល់ប៊ុម
                </h3>
                <button
                  type="button"
                  onClick={() => onCopy('art', albumArtPrompt)}
                  className={copyBtnClass}
                >
                  {copiedKey === 'art' ? (
                    <Check size={13} className="text-st-ok" aria-hidden="true" />
                  ) : (
                    <Copy size={13} aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'art' ? 'បានចម្លង' : 'ចម្លង'}</span>
                </button>
              </div>
              <div className="bg-st-canvas rounded-lg p-4 font-mono text-[13px] leading-relaxed text-st-sub select-all break-words">
                {albumArtPrompt}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Calm Empty State */}
      {!hasAnyContent && !isAnyAiLoading && (
        <section className="bg-st-panel border border-st-line rounded-xl px-6 py-16 text-center space-y-5">
          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="text-lg font-semibold text-st-hi">
              រួចរាល់សម្រាប់បង្កើតបទថ្មី
            </h3>
            <p className="text-[15px] text-st-sub leading-relaxed">
              Style Prompt ខាងលើបានធ្វើបច្ចុប្បន្នភាពដោយស្វ័យប្រវត្តិរួចហើយ។ ចុចប៊ូតុងខាងក្រោមដើម្បីបង្កើត
              {isInstrumentalOnly ? 'រចនាសម្ព័ន្ធសាច់ភ្លេង និងសាច់រឿង' : 'ទំនុកច្រៀង និងសាច់រឿងបទ'}។
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onGenerateAll}
              className="btn-2027-primary inline-flex items-center justify-center gap-2 px-6 py-3 text-[15px] font-bold rounded-xl cursor-pointer whitespace-nowrap"
            >
              <Wand2 size={17} aria-hidden="true" />
              <span>
                {isInstrumentalOnly ? 'បង្កើតរចនាសម្ព័ន្ធភ្លេងសុទ្ធ' : 'បង្កើតភ្លេង និងអត្ថបទ'}
              </span>
            </button>
            {!isInstrumentalOnly && (
              <button
                type="button"
                onClick={() => {
                  isUserEditingLyricsRef.current = true;
                  onLyricsChange('[Verse 1]\n');
                  window.requestAnimationFrame(() => {
                    const ta = lyricsTextareaRef.current;
                    if (ta) {
                      ta.focus();
                      const end = ta.value.length;
                      ta.setSelectionRange(end, end);
                    }
                  });
                }}
                className="btn-2027-secondary inline-flex items-center justify-center gap-2 px-5 py-3 text-[14px] font-semibold rounded-xl cursor-pointer whitespace-nowrap"
              >
                <Mic size={16} aria-hidden="true" />
                <span>បញ្ចូលទំនុកច្រៀងផ្ទាល់</span>
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
