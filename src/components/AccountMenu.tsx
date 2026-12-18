import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, KeyRound, LogOut, RefreshCw } from 'lucide-react';
import { signOutAccount } from '../lib/firebase';
import { fetchKeyPoolStatus } from '../services/geminiClient';
import type { KeyPoolStatus } from '../services/geminiClient';

interface AccountMenuProps {
  user: User;
  compact?: boolean;
}

export function AccountMenu({ user, compact = false }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const [keyStatus, setKeyStatus] = useState<KeyPoolStatus | null>(null);
  const [statusError, setStatusError] = useState<string>('');
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const refreshStatus = async () => {
    setLoadingStatus(true);
    setStatusError('');
    try {
      const data = await fetchKeyPoolStatus();
      setKeyStatus(data);
    } catch (err) {
      setKeyStatus(null);
      setStatusError(
        err instanceof Error && err.message
          ? err.message
          : 'មិនអាចពិនិត្យស្ថានភាព API Key បានទេ។',
      );
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    if (open) {
      void refreshStatus();
    }
  }, [open]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOutAccount();
    } finally {
      setIsSigningOut(false);
      setOpen(false);
    }
  };

  const displayName = user.displayName || user.email?.split('@')[0] || 'Google User';
  const initial = displayName.charAt(0).toUpperCase();
  const safePhotoUrl =
    user.photoURL && user.photoURL.startsWith('https://') ? user.photoURL : null;

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="គណនី Google"
        className="btn-2027-secondary inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-lg border text-[13px] font-medium cursor-pointer whitespace-nowrap shrink-0"
      >
        {safePhotoUrl ? (
          <img
            src={safePhotoUrl}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="w-6 h-6 rounded-full object-cover border border-st-line-2 shrink-0"
          />
        ) : (
          <span className="w-6 h-6 rounded-full bg-st-accent/20 text-st-accent-soft text-xs font-bold flex items-center justify-center shrink-0">
            {initial}
          </span>
        )}
        <span className={`${compact ? 'hidden md:inline' : 'hidden sm:inline'} max-w-[110px] truncate text-st-main`}>
          {displayName}
        </span>
        <ChevronDown
          size={13}
          aria-hidden="true"
          className={`text-st-dim transition-transform ${open ? 'rotate-180 text-st-accent' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 rounded-xl bg-st-panel border border-st-line studio-popover-shadow p-3.5 space-y-3 z-50"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-st-line">
            {safePhotoUrl ? (
              <img
                src={safePhotoUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-st-line-2 shrink-0"
              />
            ) : (
              <span className="w-10 h-10 rounded-full bg-st-accent/20 text-st-accent-soft text-sm font-bold flex items-center justify-center shrink-0">
                {initial}
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-st-hi truncate">{displayName}</p>
              <p className="text-xs text-st-muted truncate">{user.email}</p>
            </div>
          </div>

          <div className="rounded-lg bg-st-surface border border-st-line-2 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-st-sub">
                <KeyRound size={13} className="text-st-accent shrink-0" aria-hidden="true" />
                <span>ប្តូរ API Key ស្វ័យប្រវត្តិ</span>
              </div>
              <button
                type="button"
                onClick={() => void refreshStatus()}
                aria-label="ពិនិត្យស្ថានភាព"
                className="text-st-dim hover:text-st-hi cursor-pointer p-0.5"
              >
                <RefreshCw
                  size={12}
                  className={loadingStatus ? 'animate-spin' : ''}
                  aria-hidden="true"
                />
              </button>
            </div>
            <p className="text-[11px] text-st-muted leading-relaxed">
              {statusError
                ? statusError
                : keyStatus === null
                  ? 'កំពុងពិនិត្យស្ថានភាព API Key នៅលើ Server...'
                  : keyStatus.poolSize === 0
                    ? 'មិនទាន់បានកំណត់ GEMINI_API_KEY នៅលើ Server ទេ។'
                    : keyStatus.autoFailoverEnabled
                      ? `មាន API Key ចំនួន ${keyStatus.poolSize} (រួចរាល់ ${keyStatus.availableCount}) · ប្តូរស្វ័យប្រវត្តិបើកដំណើរការ`
                      : `មាន API Key ចំនួន 1 (រួចរាល់ ${keyStatus.availableCount}) · អាចបន្ថែម Key បម្រុងនៅក្នុង Secrets`}
            </p>
          </div>

          <button
            type="button"
            role="menuitem"
            disabled={isSigningOut}
            onClick={() => void handleSignOut()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-st-surface hover:bg-st-err-bg text-st-sub hover:text-st-err-soft border border-st-line-2 hover:border-st-err-border transition-colors cursor-pointer disabled:opacity-50"
          >
            <LogOut size={14} aria-hidden="true" />
            <span>{isSigningOut ? 'កំពុងចាកចេញ...' : 'ចាកចេញ (Sign out)'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
