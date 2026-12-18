import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Loader2, Moon, Palette, RotateCcw, Sparkles, Sun, X, Zap } from 'lucide-react';
import {
  DEFAULT_STUDIO_THEME,
  QUICK_NEON_COLORS,
  STUDIO_ACCENTS,
  STUDIO_BRIGHTNESS_STEPS,
  STUDIO_GLOW_STEPS,
  STUDIO_NEON_FX,
  STUDIO_SKINS,
  isDefaultStudioTheme,
} from '../utils/theme';
import type { StudioThemeConfig } from '../utils/theme';

interface ThemeCustomizerProps {
  theme: StudioThemeConfig;
  onChange: (next: StudioThemeConfig) => void;
  compactLabel?: boolean;
}

export function ThemeCustomizer({
  theme,
  onChange,
  compactLabel = false,
}: ThemeCustomizerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [neonColorSlot, setNeonColorSlot] = useState<'primary' | 'secondary'>('primary');
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current || !panelRef.current) return;
    const tRect = triggerRef.current.getBoundingClientRect();
    const pRect = panelRef.current.getBoundingClientRect();
    const originX = Math.round(
      Math.max(34, Math.min(pRect.width - 34, tRect.left + tRect.width / 2 - pRect.left)),
    );
    panelRef.current.style.setProperty('--nav-pop-origin-x', `${originX}px`);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const activeSkin = STUDIO_SKINS.find((s) => s.id === theme.skin) ?? STUDIO_SKINS[0];
  const isDefault = isDefaultStudioTheme(theme);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-sfx={isOpen ? 'close' : 'popout'}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="កំណត់ពណ៌ស្បែក និងកម្រិតពន្លឺស្ទូឌីយោ"
        className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 text-[13px] font-medium rounded-lg border transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
          isOpen
            ? 'btn-2027-ai text-st-accent-soft nav-btn-active-glow'
            : 'btn-2027-secondary text-st-sub'
        }`}
      >
        <Palette size={14} aria-hidden="true" />
        <span className={compactLabel ? 'hidden md:inline' : 'hidden sm:inline'}>
          រចនាប័ទ្ម
        </span>
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={panelRef}
            role="dialog"
            aria-label="កំណត់រចនាប័ទ្មស្ទូឌីយោ"
            className="fixed right-3 sm:right-6 lg:right-8 top-[60px] z-50 w-[min(372px,calc(100vw-1.5rem))] pt-[18px]"
          >
            <div className="nav-pop-in nav-balloon-shell">
              <svg viewBox="0 0 38 20" aria-hidden="true" className="nav-nozzle-top">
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
              <div className="nav-balloon-card studio-popover-shadow">
              {/* Header */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-st-line">
                <div className="flex items-center gap-2 min-w-0">
                  <Palette size={15} className="text-st-accent shrink-0" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-st-hi truncate">
                    រចនាប័ទ្ម និងពន្លឺស្ទូឌីយោ
                  </h2>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => onChange(DEFAULT_STUDIO_THEME)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-st-muted hover:text-st-hi hover:bg-st-surface rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw size={11} aria-hidden="true" />
                      <span>ដើម</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    aria-label="បិទផ្ទាំងរចនាប័ទ្ម"
                    className="p-1.5 text-st-muted hover:text-st-hi hover:bg-st-surface rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-5 max-h-[calc(100vh-136px)] overflow-y-auto studio-scroll">
                {/* 1. Studio Skins */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-st-sub">ពណ៌ស្បែកស្ទូឌីយោ</span>
                    <span className="text-st-muted">{activeSkin.label}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {STUDIO_SKINS.map((skin) => {
                      const selected = theme.skin === skin.id;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            onChange({
                              ...theme,
                              skin: skin.id,
                              accent: skin.defaultAccent,
                            })
                          }
                          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors duration-150 cursor-pointer ${
                            selected
                              ? 'bg-st-accent/15 ring-1 ring-inset ring-st-accent/60 text-st-hi'
                              : 'bg-st-surface text-st-sub hover:bg-st-surface-2 hover:text-st-hi'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`w-7 h-7 rounded-md border border-st-strong/60 shrink-0 ${skin.swatchClass}`}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-semibold leading-tight truncate">
                              {skin.label}
                            </span>
                            <span className="block text-[11px] text-st-muted leading-tight mt-0.5 truncate">
                              {skin.subtitle}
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
                </section>

                {/* 2. Brightness Level */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-st-sub">
                      {theme.brightness === 'dim' ? (
                        <Moon size={13} className="text-st-muted" aria-hidden="true" />
                      ) : (
                        <Sun size={13} className="text-st-muted" aria-hidden="true" />
                      )}
                      <span>កម្រិតពន្លឺអេក្រង់</span>
                    </span>
                    <span className="text-st-muted">
                      {STUDIO_BRIGHTNESS_STEPS.find((b) => b.id === theme.brightness)?.label}
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label="កម្រិតពន្លឺអេក្រង់"
                    className="grid grid-cols-4 gap-1 p-1 bg-st-canvas rounded-lg"
                  >
                    {STUDIO_BRIGHTNESS_STEPS.map((step) => {
                      const selected = theme.brightness === step.id;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onChange({ ...theme, brightness: step.id })}
                          className={`py-1.5 px-1 text-[11px] font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                            selected
                              ? 'bg-st-accent/20 text-st-accent-soft font-semibold'
                              : 'text-st-muted hover:text-st-hi hover:bg-st-surface'
                          }`}
                        >
                          {step.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 3. Accent / LED Color */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-st-sub">ពណ៌ភ្លើង និងប៊ូតុងសំខាន់</span>
                    <span className="text-st-muted">
                      {STUDIO_ACCENTS.find((a) => a.id === theme.accent)?.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-2">
                    {STUDIO_ACCENTS.map((accent) => {
                      const selected = theme.accent === accent.id;
                      return (
                        <button
                          key={accent.id}
                          type="button"
                          title={accent.label}
                          aria-label={`ពណ៌${accent.label}`}
                          aria-pressed={selected}
                          onClick={() => onChange({ ...theme, accent: accent.id })}
                          className={`group flex flex-col items-center justify-center py-1.5 rounded-lg transition-colors cursor-pointer ${
                            selected
                              ? 'bg-st-surface-2 ring-1 ring-st-accent'
                              : 'hover:bg-st-surface'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-150 group-hover:scale-105 ${accent.swatchClass}`}
                          >
                            {selected && (
                              <Check
                                size={13}
                                strokeWidth={3}
                                className="text-st-on-accent"
                                aria-hidden="true"
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 4. 3D Button Glow Intensity */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-st-sub">
                      <Sparkles size={13} className="text-st-muted" aria-hidden="true" />
                      <span>កម្រិតភ្លើងប៊ូតុង 3D</span>
                    </span>
                    <span className="text-st-muted">
                      {STUDIO_GLOW_STEPS.find((g) => g.id === theme.glow)?.label}
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label="កម្រិតភ្លើងប៊ូតុង 3D"
                    className="grid grid-cols-3 gap-1 p-1 bg-st-canvas rounded-lg"
                  >
                    {STUDIO_GLOW_STEPS.map((step) => {
                      const selected = theme.glow === step.id;
                      return (
                        <button
                          key={step.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onChange({ ...theme, glow: step.id })}
                          className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                            selected
                              ? 'bg-st-accent/20 text-st-accent-soft font-semibold'
                              : 'text-st-muted hover:text-st-hi hover:bg-st-surface'
                          }`}
                        >
                          {step.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 5. Generating Neon Animation Style */}
                <section className="space-y-2.5 pt-2 border-t border-st-line">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-st-sub">
                      <Zap size={13} className="text-st-accent" aria-hidden="true" />
                      <span>ចលនាពន្លឺ Neon ពេលបង្កើត</span>
                    </span>
                    <span className="btn-neon-generating inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0">
                      <Loader2 size={11} className="animate-spin btn-neon-icon" aria-hidden="true" />
                      <span>គំរូ Neon</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {STUDIO_NEON_FX.map((fx) => {
                      const selected = theme.neonFx === fx.id;
                      return (
                        <button
                          key={fx.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onChange({ ...theme, neonFx: fx.id })}
                          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors duration-150 cursor-pointer ${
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
                                    background: `conic-gradient(from 45deg, ${theme.customNeonPrimary}, ${theme.customNeonSecondary}, ${theme.customNeonPrimary})`,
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

                  {/* Custom Neon Color Picker Panel */}
                  <div className="bg-st-surface border border-st-line rounded-lg p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-st-sub">
                        កំណត់ពណ៌ Neon ផ្ទាល់ខ្លួន
                      </span>
                      <span className="text-st-muted">
                        {theme.neonFx === 'custom' ? 'កំពុងប្រើពណ៌ផ្ទាល់ខ្លួន' : 'រើសពណ៌ដើម្បីបើក'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div
                        className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-md border transition-colors ${
                          neonColorSlot === 'primary'
                            ? 'bg-st-surface-2 border-st-accent/60'
                            : 'bg-st-canvas border-st-line'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setNeonColorSlot('primary')}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <span className="block text-[11px] font-medium text-st-hi leading-tight">
                            ពណ៌ទី ១
                          </span>
                          <span className="block text-[10px] font-mono text-st-muted uppercase">
                            {theme.customNeonPrimary}
                          </span>
                        </button>
                        <input
                          type="color"
                          aria-label="ជ្រើសរើសពណ៌ Neon ទី ១"
                          value={theme.customNeonPrimary}
                          onChange={(e) => {
                            setNeonColorSlot('primary');
                            onChange({
                              ...theme,
                              neonFx: 'custom',
                              customNeonPrimary: e.target.value,
                            });
                          }}
                          className="w-7 h-7 rounded cursor-pointer border border-st-line-2 bg-transparent p-0 shrink-0"
                        />
                      </div>

                      <div
                        className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-md border transition-colors ${
                          neonColorSlot === 'secondary'
                            ? 'bg-st-surface-2 border-st-accent/60'
                            : 'bg-st-canvas border-st-line'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setNeonColorSlot('secondary')}
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <span className="block text-[11px] font-medium text-st-hi leading-tight">
                            ពណ៌ទី ២
                          </span>
                          <span className="block text-[10px] font-mono text-st-muted uppercase">
                            {theme.customNeonSecondary}
                          </span>
                        </button>
                        <input
                          type="color"
                          aria-label="ជ្រើសរើសពណ៌ Neon ទី ២"
                          value={theme.customNeonSecondary}
                          onChange={(e) => {
                            setNeonColorSlot('secondary');
                            onChange({
                              ...theme,
                              neonFx: 'custom',
                              customNeonSecondary: e.target.value,
                            });
                          }}
                          className="w-7 h-7 rounded cursor-pointer border border-st-line-2 bg-transparent p-0 shrink-0"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 pt-0.5">
                      {QUICK_NEON_COLORS.map((color) => {
                        const activeHex =
                          neonColorSlot === 'primary'
                            ? theme.customNeonPrimary
                            : theme.customNeonSecondary;
                        const isSelected =
                          theme.neonFx === 'custom' &&
                          activeHex.toLowerCase() === color.hex.toLowerCase();
                        return (
                          <button
                            key={color.hex}
                            type="button"
                            title={`${color.label} (${neonColorSlot === 'primary' ? 'ពណ៌ទី ១' : 'ពណ៌ទី ២'})`}
                            aria-label={`ពណ៌ ${color.label}`}
                            aria-pressed={isSelected}
                            onClick={() =>
                              onChange({
                                ...theme,
                                neonFx: 'custom',
                                ...(neonColorSlot === 'primary'
                                  ? { customNeonPrimary: color.hex }
                                  : { customNeonSecondary: color.hex }),
                              })
                            }
                            style={{ backgroundColor: color.hex }}
                            className={`w-6 h-6 rounded-full cursor-pointer transition-transform duration-150 hover:scale-110 flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'ring-2 ring-st-hi ring-offset-2 ring-offset-st-surface scale-105'
                                : 'ring-1 ring-st-strong/60'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </section>
              </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
