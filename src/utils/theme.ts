export type StudioSkinId =
  | 'obsidian'
  | 'midnight'
  | 'emerald'
  | 'violet'
  | 'crimson'
  | 'ivory';

export type StudioAccentId =
  | 'brass'
  | 'cyan'
  | 'emerald'
  | 'violet'
  | 'coral'
  | 'rose';

export type StudioBrightnessId = 'dim' | 'balanced' | 'bright' | 'vivid';

export type StudioGlowId = 'soft' | 'medium' | 'high';

export type StudioNeonFxId = 'aurora' | 'prism' | 'plasma' | 'cyber' | 'monarch' | 'custom';

export interface StudioThemeConfig {
  skin: StudioSkinId;
  accent: StudioAccentId;
  brightness: StudioBrightnessId;
  glow: StudioGlowId;
  neonFx: StudioNeonFxId;
  customNeonPrimary: string;
  customNeonSecondary: string;
}

export interface StudioSkinPreset {
  id: StudioSkinId;
  label: string;
  subtitle: string;
  defaultAccent: StudioAccentId;
  isLight?: boolean;
  swatchClass: string;
}

export interface StudioAccentPreset {
  id: StudioAccentId;
  label: string;
  swatchClass: string;
}

export interface StudioNeonFxPreset {
  id: StudioNeonFxId;
  label: string;
  subtitle: string;
  swatchClass: string;
}

export interface QuickNeonColorOption {
  hex: string;
  label: string;
}

export interface StudioStepOption<T extends string> {
  id: T;
  label: string;
}

export const STUDIO_THEME_STORAGE_KEY = 'khmer-studio-theme-v2';

export const DEFAULT_STUDIO_THEME: StudioThemeConfig = {
  skin: 'midnight',
  accent: 'cyan',
  brightness: 'balanced',
  glow: 'medium',
  neonFx: 'aurora',
  customNeonPrimary: '#00ffaa',
  customNeonSecondary: '#ff2bd6',
};

export const QUICK_NEON_COLORS: QuickNeonColorOption[] = [
  { hex: '#00ffaa', label: 'បៃតងអ៊ុយរ៉ូរ៉ា' },
  { hex: '#00e5ff', label: 'ខៀវសាយប័រ' },
  { hex: '#3b82f6', label: 'ខៀវអគ្គិសនី' },
  { hex: '#a855f7', label: 'ស្វាយណេអុង' },
  { hex: '#ff2bd6', label: 'ផ្កាឈូកភ្លឺ' },
  { hex: '#ff2a55', label: 'ក្រហមឡាស៊ែរ' },
  { hex: '#ff9e00', label: 'ទឹកក្រូចភ្លឺ' },
  { hex: '#ffe600', label: 'មាសអគ្គិសនី' },
];

export const STUDIO_SKINS: StudioSkinPreset[] = [
  {
    id: 'midnight',
    label: 'រាត្រីខៀវ',
    subtitle: 'ស្ទូឌីយោ 2027',
    defaultAccent: 'cyan',
    swatchClass: 'swatch-skin-midnight',
  },
  {
    id: 'obsidian',
    label: 'មាសខ្មៅ',
    subtitle: 'ស្ទូឌីយោបុរាណ',
    defaultAccent: 'brass',
    swatchClass: 'swatch-skin-obsidian',
  },
  {
    id: 'emerald',
    label: 'មរកតជ្រៅ',
    subtitle: 'អាណាឡូកស្ងប់',
    defaultAccent: 'emerald',
    swatchClass: 'swatch-skin-emerald',
  },
  {
    id: 'violet',
    label: 'សំឡេងរាត្រី',
    subtitle: 'ស្វាយស៊ីន',
    defaultAccent: 'violet',
    swatchClass: 'swatch-skin-violet',
  },
  {
    id: 'crimson',
    label: 'បន្ទប់ថត',
    subtitle: 'កក់ក្តៅស៊ីជម្រៅ',
    defaultAccent: 'coral',
    swatchClass: 'swatch-skin-crimson',
  },
  {
    id: 'ivory',
    label: 'ភ្លឺថ្ងៃ',
    subtitle: 'ផ្ទៃសស្រឡះ',
    defaultAccent: 'cyan',
    isLight: true,
    swatchClass: 'swatch-skin-ivory',
  },
];

export const STUDIO_ACCENTS: StudioAccentPreset[] = [
  { id: 'cyan', label: 'ខៀវអគ្គិសនី', swatchClass: 'swatch-acc-cyan' },
  { id: 'violet', label: 'ស្វាយភ្លឺ', swatchClass: 'swatch-acc-violet' },
  { id: 'emerald', label: 'មរកត', swatchClass: 'swatch-acc-emerald' },
  { id: 'brass', label: 'មាស', swatchClass: 'swatch-acc-brass' },
  { id: 'coral', label: 'ទឹកក្រូច', swatchClass: 'swatch-acc-coral' },
  { id: 'rose', label: 'ផ្កាឈូក', swatchClass: 'swatch-acc-rose' },
];

export const STUDIO_NEON_FX: StudioNeonFxPreset[] = [
  {
    id: 'aurora',
    label: 'អ៊ុយរ៉ូរ៉ា ២០២៧',
    subtitle: 'បៃតង ខៀវ ស្វាយឈូក',
    swatchClass: 'swatch-neon-aurora',
  },
  {
    id: 'prism',
    label: 'ឥន្ទធនូ ៧ ពណ៌',
    subtitle: 'ពន្លឺរត់ចម្រុះជុំវិញ',
    swatchClass: 'swatch-neon-prism',
  },
  {
    id: 'plasma',
    label: 'ផ្លាស្មា អគ្គិសនី',
    subtitle: 'មាស ក្រហមឈូក ស្វាយ',
    swatchClass: 'swatch-neon-plasma',
  },
  {
    id: 'cyber',
    label: 'សាយប័រ ឡាស៊ែរ',
    subtitle: 'ផ្កាឈូក ខៀវអគ្គិសនី',
    swatchClass: 'swatch-neon-cyber',
  },
  {
    id: 'monarch',
    label: 'មាសបុរាណ & ត្បូង',
    subtitle: 'មាសភ្លឺ និងខៀវទឹកសមុទ្រ',
    swatchClass: 'swatch-neon-monarch',
  },
  {
    id: 'custom',
    label: 'ជ្រើសពណ៌តាមចិត្ត',
    subtitle: 'កំណត់ពណ៌ Neon ផ្ទាល់ខ្លួន',
    swatchClass: 'swatch-neon-custom',
  },
];

export const STUDIO_BRIGHTNESS_STEPS: StudioStepOption<StudioBrightnessId>[] = [
  { id: 'dim', label: 'ស្រទន់' },
  { id: 'balanced', label: 'ស្តង់ដារ' },
  { id: 'bright', label: 'ភ្លឺល្មម' },
  { id: 'vivid', label: 'ភ្លឺច្បាស់' },
];

export const STUDIO_GLOW_STEPS: StudioStepOption<StudioGlowId>[] = [
  { id: 'soft', label: 'ស្រាល' },
  { id: 'medium', label: 'ល្មម' },
  { id: 'high', label: 'ខ្លាំង' },
];

const VALID_SKINS = new Set<string>(STUDIO_SKINS.map((s) => s.id));
const VALID_ACCENTS = new Set<string>(STUDIO_ACCENTS.map((a) => a.id));
const VALID_BRIGHTNESS = new Set<string>(STUDIO_BRIGHTNESS_STEPS.map((b) => b.id));
const VALID_GLOW = new Set<string>(STUDIO_GLOW_STEPS.map((g) => g.id));
const VALID_NEON_FX = new Set<string>(STUDIO_NEON_FX.map((n) => n.id));
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function normalizeHex(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value) ? value.toLowerCase() : fallback;
}

function hexToRgbTriplet(hex: string): string {
  const clean = HEX_COLOR_RE.test(hex) ? hex.slice(1) : '00ffaa';
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

function blendHex(hexA: string, hexB: string, t: number): string {
  const a = HEX_COLOR_RE.test(hexA) ? hexA.slice(1) : '00ffaa';
  const b = HEX_COLOR_RE.test(hexB) ? hexB.slice(1) : 'ff2bd6';
  const mix = (idx: number) => {
    const va = Number.parseInt(a.slice(idx, idx + 2), 16);
    const vb = Number.parseInt(b.slice(idx, idx + 2), 16);
    return Math.max(0, Math.min(255, Math.round(va + (vb - va) * t)))
      .toString(16)
      .padStart(2, '0');
  };
  return `#${mix(0)}${mix(2)}${mix(4)}`;
}

export function loadStudioTheme(): StudioThemeConfig {
  try {
    const raw = window.localStorage.getItem(STUDIO_THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_STUDIO_THEME;
    const parsed = JSON.parse(raw) as Partial<Record<keyof StudioThemeConfig, unknown>>;
    return {
      skin:
        typeof parsed.skin === 'string' && VALID_SKINS.has(parsed.skin)
          ? (parsed.skin as StudioSkinId)
          : DEFAULT_STUDIO_THEME.skin,
      accent:
        typeof parsed.accent === 'string' && VALID_ACCENTS.has(parsed.accent)
          ? (parsed.accent as StudioAccentId)
          : DEFAULT_STUDIO_THEME.accent,
      brightness:
        typeof parsed.brightness === 'string' && VALID_BRIGHTNESS.has(parsed.brightness)
          ? (parsed.brightness as StudioBrightnessId)
          : DEFAULT_STUDIO_THEME.brightness,
      glow:
        typeof parsed.glow === 'string' && VALID_GLOW.has(parsed.glow)
          ? (parsed.glow as StudioGlowId)
          : DEFAULT_STUDIO_THEME.glow,
      neonFx:
        typeof parsed.neonFx === 'string' && VALID_NEON_FX.has(parsed.neonFx)
          ? (parsed.neonFx as StudioNeonFxId)
          : DEFAULT_STUDIO_THEME.neonFx,
      customNeonPrimary: normalizeHex(
        parsed.customNeonPrimary,
        DEFAULT_STUDIO_THEME.customNeonPrimary,
      ),
      customNeonSecondary: normalizeHex(
        parsed.customNeonSecondary,
        DEFAULT_STUDIO_THEME.customNeonSecondary,
      ),
    };
  } catch {
    return DEFAULT_STUDIO_THEME;
  }
}

export function saveStudioTheme(config: StudioThemeConfig): void {
  try {
    window.localStorage.setItem(STUDIO_THEME_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

const CUSTOM_NEON_PROPS = [
  '--neon-fx-a',
  '--neon-fx-b',
  '--neon-fx-c',
  '--neon-fx-d',
  '--neon-fx-rgb-a',
  '--neon-fx-rgb-b',
  '--neon-fx-rgb-c',
  '--neon-fx-core',
  '--neon-fx-speed',
] as const;

export function applyStudioTheme(config: StudioThemeConfig): void {
  const root = document.documentElement;
  root.dataset.skin = config.skin;
  root.dataset.accent = config.accent;
  root.dataset.brightness = config.brightness;
  root.dataset.glow = config.glow;
  root.dataset.neonfx = config.neonFx;

  if (config.neonFx === 'custom') {
    const primary = normalizeHex(config.customNeonPrimary, DEFAULT_STUDIO_THEME.customNeonPrimary);
    const secondary = normalizeHex(
      config.customNeonSecondary,
      DEFAULT_STUDIO_THEME.customNeonSecondary,
    );
    const mid = blendHex(primary, secondary, 0.5);
    const core = blendHex(primary, '#ffffff', 0.72);
    root.style.setProperty('--neon-fx-a', primary);
    root.style.setProperty('--neon-fx-b', secondary);
    root.style.setProperty('--neon-fx-c', mid);
    root.style.setProperty('--neon-fx-d', primary);
    root.style.setProperty('--neon-fx-rgb-a', hexToRgbTriplet(primary));
    root.style.setProperty('--neon-fx-rgb-b', hexToRgbTriplet(secondary));
    root.style.setProperty('--neon-fx-rgb-c', hexToRgbTriplet(mid));
    root.style.setProperty('--neon-fx-core', core);
    root.style.setProperty('--neon-fx-speed', '1.35s');
  } else {
    for (const prop of CUSTOM_NEON_PROPS) {
      root.style.removeProperty(prop);
    }
  }
}

export function isDefaultStudioTheme(config: StudioThemeConfig): boolean {
  return (
    config.skin === DEFAULT_STUDIO_THEME.skin &&
    config.accent === DEFAULT_STUDIO_THEME.accent &&
    config.brightness === DEFAULT_STUDIO_THEME.brightness &&
    config.glow === DEFAULT_STUDIO_THEME.glow &&
    config.neonFx === DEFAULT_STUDIO_THEME.neonFx &&
    config.customNeonPrimary === DEFAULT_STUDIO_THEME.customNeonPrimary &&
    config.customNeonSecondary === DEFAULT_STUDIO_THEME.customNeonSecondary
  );
}
