import { useState } from 'react';
import { BookOpen, Check, ChevronDown, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { KHMER_POETIC_METERS } from '../data/musicCatalog';
import type { KhmerPoeticMeterId } from '../data/musicCatalog';

interface KhmerMeterPanelProps {
  selectedMeterId: KhmerPoeticMeterId;
  onSelectMeter: (id: KhmerPoeticMeterId) => void;
  hasLyrics: boolean;
  isAnyAiLoading: boolean;
  isGeneratingLyrics: boolean;
  isAnalyzingLyrics: boolean;
  onApplyMeterToLyrics: () => void;
  onGenerateLyrics: () => void;
  embedded?: boolean;
}

export function KhmerMeterPanel({
  selectedMeterId,
  onSelectMeter,
  hasLyrics,
  isAnyAiLoading,
  isGeneratingLyrics,
  isAnalyzingLyrics,
  onApplyMeterToLyrics,
  onGenerateLyrics,
  embedded = false,
}: KhmerMeterPanelProps) {
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const selected =
    KHMER_POETIC_METERS.find((m) => m.id === selectedMeterId) ?? KHMER_POETIC_METERS[0];
  const isClassical = selected.id !== 'auto';

  const handleSelect = (id: KhmerPoeticMeterId) => {
    onSelectMeter(id);
    if (id !== 'auto') {
      setShowGuide(true);
    }
  };

  const innerContent = (
    <>
      {!embedded && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <BookOpen size={16} className="text-st-accent shrink-0" aria-hidden="true" />
              <h3 className="text-base sm:text-[17px] font-semibold text-st-hi">
                ទម្រង់កាព្យបុរាណខ្មែរ
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-st-muted">
              <span className={isClassical ? 'text-st-accent-soft font-medium' : 'text-st-sub'}>
                {selected.name}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-st-sub">{selected.syllablePattern}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.linesPerStanza}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowGuide((prev) => !prev)}
            aria-expanded={showGuide}
            className="btn-2027-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{showGuide ? 'បង្រួមក្បួនកាព្យ' : 'បង្ហាញក្បួនកាព្យ'}</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform duration-150 ${showGuide ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      )}

      {/* Meter Selector Grid */}
      <div
        role="radiogroup"
        aria-label="ជ្រើសរើសទម្រង់កាព្យបុរាណខ្មែរ"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
      >
        {KHMER_POETIC_METERS.map((meter) => {
          const active = meter.id === selected.id;
          return (
            <button
              key={meter.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => handleSelect(meter.id)}
              className={`flex items-center justify-between gap-1.5 px-3 py-2.5 min-h-[42px] rounded-lg text-[13px] font-semibold cursor-pointer whitespace-nowrap ${
                active ? 'btn-2027-ai text-st-hi' : 'btn-2027-secondary text-st-sub'
              }`}
            >
              <span className="truncate">{meter.name}</span>
              {active && <Check size={13} className="text-st-accent shrink-0" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {/* Detailed Display of Selected Poetic Form */}
      {(embedded || showGuide) && (
        <div className="pt-3.5 border-t border-st-line space-y-3.5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className={`${selected.sampleLines.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-2.5`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-st-hi">{selected.subtitle}</p>
                <span className="text-xs font-mono tabular-nums text-st-dim">
                  {selected.linesPerStanza}
                </span>
              </div>
              <dl className="space-y-1.5 text-[13px] leading-relaxed">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <dt className="text-st-muted shrink-0">រង្វាស់ព្យាង្គ៖</dt>
                  <dd className="font-mono tabular-nums text-st-accent-soft font-medium">
                    {selected.syllablePattern}
                  </dd>
                </div>
                <div>
                  <dt className="inline text-st-muted mr-1.5">ក្បួនចាប់ចុងចួន៖</dt>
                  <dd className="inline text-st-sub">{selected.rhymeRule}</dd>
                </div>
                <div>
                  <dt className="inline text-st-muted mr-1.5">ស័ក្តិសមសម្រាប់៖</dt>
                  <dd className="inline text-st-sub">{selected.bestFor}</dd>
                </div>
              </dl>
            </div>

            {selected.sampleLines.length > 0 && (
              <div className="lg:col-span-5 bg-st-canvas rounded-lg p-3.5 space-y-2">
                <div className="text-xs font-medium text-st-muted">
                  គំរូកំណាព្យ ({selected.shortName})
                </div>
                <ol className="space-y-1 text-sm leading-relaxed text-st-hi">
                  {selected.sampleLines.map((line, index) => (
                    <li key={line} className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs tabular-nums text-st-dim w-4 shrink-0 text-right">
                        {index + 1}.
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          {isClassical && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-st-line">
              <p className="text-[13px] text-st-muted">
                {hasLyrics
                  ? `ចុចបំប្លែងដើម្បីរៀបចំទំនុកច្រៀងបច្ចុប្បន្នឱ្យត្រូវតាមទម្រង់ «${selected.shortName}»។`
                  : `ទម្រង់ «${selected.shortName}» នឹងត្រូវអនុវត្តដោយស្វ័យប្រវត្តិពេលបង្កើតទំនុកច្រៀង។`}
              </p>

              {hasLyrics ? (
                <button
                  type="button"
                  onClick={onApplyMeterToLyrics}
                  disabled={isAnyAiLoading}
                  className={`btn-2027-ai inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                    isAnalyzingLyrics ? 'btn-neon-generating' : ''
                  }`}
                >
                  {isAnalyzingLyrics ? (
                    <Loader2 size={14} className="animate-spin btn-neon-icon" aria-hidden="true" />
                  ) : (
                    <Sparkles size={14} className="text-st-accent" aria-hidden="true" />
                  )}
                  <span>
                    {isAnalyzingLyrics
                      ? `កំពុងរៀបចំតាម ${selected.shortName}...`
                      : `បំប្លែងទំនុកតាម «${selected.shortName}»`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onGenerateLyrics}
                  disabled={isAnyAiLoading}
                  className={`btn-2027-ai inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                    isGeneratingLyrics ? 'btn-neon-generating' : ''
                  }`}
                >
                  {isGeneratingLyrics ? (
                    <Loader2 size={14} className="animate-spin btn-neon-icon" aria-hidden="true" />
                  ) : (
                    <Wand2 size={14} className="text-st-accent" aria-hidden="true" />
                  )}
                  <span>
                    {isGeneratingLyrics
                      ? `កំពុងនិពន្ធតាម ${selected.shortName}...`
                      : `បង្កើតទំនុកតាម «${selected.shortName}»`}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );

  if (embedded) {
    return <div className="space-y-3.5">{innerContent}</div>;
  }

  return (
    <section
      aria-label="ទម្រង់កាព្យបុរាណខ្មែរ"
      className="bg-st-panel border border-st-line rounded-xl p-5 space-y-4"
    >
      {innerContent}
    </section>
  );
}
