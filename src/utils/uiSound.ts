export type UiSoundKind = 'click' | 'hover' | 'popout' | 'generate' | 'close';

const SOUND_STORAGE_KEY = 'khmer-studio-sound-v1';

type AudioContextCtor = typeof AudioContext;

let audioCtx: AudioContext | null = null;
let lastPressTime = 0;
let lastHoverTime = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (audioCtx) return audioCtx;
  try {
    const win = window as Window & { webkitAudioContext?: AudioContextCtor };
    const Ctor = window.AudioContext ?? win.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
    return audioCtx;
  } catch {
    return null;
  }
}

export function loadSoundEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (raw === null) return true;
    return raw === '1' || raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

function playTone(
  ctx: AudioContext,
  opts: {
    type: OscillatorType;
    startFreq: number;
    endFreq: number;
    delay?: number;
    duration: number;
    gain: number;
    attack?: number;
  },
): void {
  const start = ctx.currentTime + (opts.delay ?? 0);
  const attack = opts.attack ?? 0.003;
  const end = start + opts.duration;

  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.startFreq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), end);

  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.linearRampToValueAtTime(opts.gain, start + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(start);
  osc.stop(end + 0.012);
  osc.onended = () => {
    osc.disconnect();
    amp.disconnect();
  };
}

function renderSound(ctx: AudioContext, kind: UiSoundKind): void {
  switch (kind) {
    case 'hover': {
      // Whisper-soft tactile micro-tick when gliding across buttons
      playTone(ctx, {
        type: 'sine',
        startFreq: 920,
        endFreq: 760,
        duration: 0.022,
        gain: 0.022,
        attack: 0.002,
      });
      break;
    }
    case 'click': {
      // Crisp damped studio switch click
      playTone(ctx, {
        type: 'triangle',
        startFreq: 660,
        endFreq: 310,
        duration: 0.042,
        gain: 0.085,
        attack: 0.002,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 1420,
        endFreq: 980,
        duration: 0.018,
        gain: 0.028,
        attack: 0.001,
      });
      break;
    }
    case 'popout': {
      // Light upward two-tone blip when opening a menu or dock panel
      playTone(ctx, {
        type: 'triangle',
        startFreq: 520,
        endFreq: 740,
        duration: 0.055,
        gain: 0.075,
        attack: 0.003,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 1040,
        endFreq: 1220,
        delay: 0.012,
        duration: 0.04,
        gain: 0.025,
        attack: 0.002,
      });
      break;
    }
    case 'close': {
      // Soft downward release tick
      playTone(ctx, {
        type: 'triangle',
        startFreq: 500,
        endFreq: 280,
        duration: 0.048,
        gain: 0.065,
        attack: 0.002,
      });
      break;
    }
    case 'generate': {
      // Warm 3D studio console engage: subtle low thump + bright fifth chime
      playTone(ctx, {
        type: 'sine',
        startFreq: 150,
        endFreq: 62,
        duration: 0.095,
        gain: 0.13,
        attack: 0.003,
      });
      playTone(ctx, {
        type: 'triangle',
        startFreq: 523.25,
        endFreq: 523.25,
        delay: 0.01,
        duration: 0.19,
        gain: 0.09,
        attack: 0.004,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 783.99,
        endFreq: 783.99,
        delay: 0.045,
        duration: 0.24,
        gain: 0.085,
        attack: 0.005,
      });
      playTone(ctx, {
        type: 'sine',
        startFreq: 1046.5,
        endFreq: 1046.5,
        delay: 0.085,
        duration: 0.22,
        gain: 0.04,
        attack: 0.005,
      });
      break;
    }
  }
}

export function playUiSound(kind: UiSoundKind = 'click'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = performance.now();
  if (kind === 'hover') {
    if (ctx.state !== 'running') return;
    if (now - lastHoverTime < 65) return;
    lastHoverTime = now;
    try {
      renderSound(ctx, 'hover');
    } catch {
      // Ignore synthesis errors
    }
    return;
  }

  if (now - lastPressTime < 30) return;
  lastPressTime = now;

  try {
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          try {
            renderSound(ctx, kind);
          } catch {
            // Ignore synthesis errors
          }
        })
        .catch(() => {
          // Ignore autoplay restriction errors
        });
      return;
    }
    renderSound(ctx, kind);
  } catch {
    // Ignore synthesis errors
  }
}

const INTERACTIVE_SELECTOR =
  'button:not(:disabled), [role="button"]:not([aria-disabled="true"]), input[type="checkbox"]:not(:disabled), select:not(:disabled)';

function findInteractiveTarget(target: Element): HTMLElement | null {
  const direct = target.closest(INTERACTIVE_SELECTOR);
  if (direct instanceof HTMLElement) return direct;
  const label = target.closest('label');
  if (
    label instanceof HTMLLabelElement &&
    label.control instanceof HTMLInputElement &&
    label.control.type === 'checkbox' &&
    !label.control.disabled
  ) {
    return label.control;
  }
  return null;
}

function resolveSoundKind(el: HTMLElement): UiSoundKind | 'none' {
  const explicit = el.dataset.sfx;
  if (
    explicit === 'none' ||
    explicit === 'click' ||
    explicit === 'hover' ||
    explicit === 'popout' ||
    explicit === 'generate' ||
    explicit === 'close'
  ) {
    return explicit;
  }
  return 'click';
}

export function installGlobalButtonSounds(isEnabled: () => boolean): () => void {
  let lastHoveredEl: HTMLElement | null = null;

  const handlePointerDown = (event: PointerEvent) => {
    if (!isEnabled()) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const interactive = findInteractiveTarget(target);
    if (!interactive) return;
    const kind = resolveSoundKind(interactive);
    if (kind === 'none') return;
    playUiSound(kind);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isEnabled() || event.repeat) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.matches('button:not(:disabled), [role="button"]:not([aria-disabled="true"]), input[type="checkbox"]:not(:disabled)')) {
      return;
    }
    const kind = resolveSoundKind(target);
    if (kind === 'none') return;
    playUiSound(kind);
  };

  const handlePointerOver = (event: PointerEvent) => {
    if (!isEnabled() || event.pointerType !== 'mouse') return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const interactive = target.closest('button:not(:disabled), [role="button"]:not([aria-disabled="true"])');
    if (!(interactive instanceof HTMLElement)) {
      lastHoveredEl = null;
      return;
    }
    if (interactive === lastHoveredEl) return;
    lastHoveredEl = interactive;
    if (interactive.dataset.sfx === 'none') return;
    playUiSound('hover');
  };

  document.addEventListener('pointerdown', handlePointerDown, true);
  document.addEventListener('keydown', handleKeyDown, true);
  document.addEventListener('pointerover', handlePointerOver, true);

  return () => {
    document.removeEventListener('pointerdown', handlePointerDown, true);
    document.removeEventListener('keydown', handleKeyDown, true);
    document.removeEventListener('pointerover', handlePointerOver, true);
  };
}
