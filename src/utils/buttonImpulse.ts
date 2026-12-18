const PUSH_CLASS_DEFAULT = 'btn-push-right';
const PUSH_CLASS_STRONG = 'btn-push-right-strong';

const cleanupTimers = new WeakMap<HTMLElement, number>();

export function triggerButtonRightPush(el: HTMLElement, strong = false): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const existingTimer = cleanupTimers.get(el);
  if (existingTimer !== undefined) {
    window.clearTimeout(existingTimer);
  }

  el.classList.remove(PUSH_CLASS_DEFAULT, PUSH_CLASS_STRONG);
  // Force reflow so rapid consecutive clicks replay the rightward launch cleanly
  void el.offsetWidth;

  const cls = strong ? PUSH_CLASS_STRONG : PUSH_CLASS_DEFAULT;
  el.classList.add(cls);

  const timer = window.setTimeout(() => {
    el.classList.remove(cls);
    cleanupTimers.delete(el);
  }, 520);
  cleanupTimers.set(el, timer);
}

export function installGlobalButtonRightPush(): () => void {
  const handlePointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const btn = target.closest('button:not(:disabled)');
    if (!(btn instanceof HTMLElement)) return;
    if (btn.dataset.noPush === 'true') return;

    const isStrong =
      btn.dataset.pushStrength === 'strong' ||
      btn.hasAttribute('aria-haspopup') ||
      btn.classList.contains('gen-orb-btn');
    triggerButtonRightPush(btn, isStrong);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.repeat) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!target.matches('button:not(:disabled)')) return;
    if (target.dataset.noPush === 'true') return;

    const isStrong =
      target.dataset.pushStrength === 'strong' ||
      target.hasAttribute('aria-haspopup') ||
      target.classList.contains('gen-orb-btn');
    triggerButtonRightPush(target, isStrong);
  };

  document.addEventListener('pointerdown', handlePointerDown, true);
  document.addEventListener('keydown', handleKeyDown, true);

  return () => {
    document.removeEventListener('pointerdown', handlePointerDown, true);
    document.removeEventListener('keydown', handleKeyDown, true);
  };
}
