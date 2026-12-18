import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { AlertCircle, Loader2, Music2, ShieldCheck } from 'lucide-react';
import { auth, signInWithGoogle } from '../lib/firebase';
import { ensureUserProfile } from '../services/userPreferences';

interface AuthGateProps {
  children: (user: User) => ReactNode;
}

function formatGoogleSignInError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'អ្នកបានបិទផ្ទាំង Sign in។ សូមចុចម្តងទៀតដើម្បីចូលប្រើ។';
  }
  if (code === 'auth/popup-blocked') {
    return 'កម្មវិធីរុករកបានបិទផ្ទាំង Popup។ សូមអនុញ្ញាត Popup ហើយសាកល្បងម្តងទៀត។';
  }
  if (code === 'auth/network-request-failed') {
    return 'បញ្ហាការតភ្ជាប់អ៊ីនធឺណិត។ សូមពិនិត្យបណ្តាញហើយសាកល្បងម្តងទៀត។';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Domain នេះមិនទាន់ត្រូវបានអនុញ្ញាតនៅក្នុង Firebase Authentication ទេ។';
  }
  return 'មិនអាច Sign in ជាមួយ Google បានទេ។ សូមព្យាយាមម្តងទៀត។';
}

export function AuthGate({ children }: AuthGateProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void ensureUserProfile(nextUser).catch((err) => {
          console.error('Profile sync failed:', err);
        });
      }
    });
    return unsubscribe;
  }, []);

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(formatGoogleSignInError(err));
    } finally {
      setIsSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-dvh w-full bg-st-canvas text-st-main flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="animate-spin text-st-accent" aria-hidden="true" />
          <p className="text-sm text-st-sub">កំពុងពិនិត្យគណនី Google...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-dvh w-full bg-st-canvas text-st-main flex items-center justify-center px-4 py-10 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full bg-st-accent/10 blur-3xl"
        />

        <div className="relative z-10 w-full max-w-md rounded-2xl bg-st-panel/95 border border-st-line p-7 sm:p-8 space-y-6 studio-popover-shadow backdrop-blur-md">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-st-surface border border-st-line-2 flex items-center justify-center shadow-inner">
              <Music2 size={28} className="text-st-accent" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-st-hi">
                ភ្លេងខ្មែរ <span className="text-st-accent">Studio 2027</span>
              </h1>
              <p className="text-sm text-st-sub leading-relaxed">
                ចូលគណនី Google ដើម្បីប្រើប្រាស់ស្ទូឌីយោបង្កើត Prompt និងទំនុកច្រៀង AI ពេញលេញ ជាមួយប្រព័ន្ធប្តូរ API Key ស្វ័យប្រវត្តិ
              </p>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl bg-st-err-bg border border-st-err-border px-3.5 py-2.5 text-xs sm:text-sm text-st-err-soft"
            >
              <AlertCircle size={16} className="text-st-err mt-0.5 shrink-0" aria-hidden="true" />
              <p className="leading-relaxed">{errorMsg}</p>
            </div>
          )}

          <button
            type="button"
            disabled={isSigningIn}
            onClick={() => void handleGoogleSignIn()}
            className="btn-2027-ai w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-xl text-sm sm:text-[15px] font-semibold text-st-hi cursor-pointer disabled:opacity-60 transition-all"
          >
            {isSigningIn ? (
              <Loader2 size={18} className="animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
            )}
            <span>{isSigningIn ? 'កំពុងភ្ជាប់គណនី Google...' : 'Sign in ជាមួយ Google'}</span>
          </button>

          <div className="flex items-start gap-2.5 pt-2 border-t border-st-line text-xs text-st-muted leading-relaxed">
            <ShieldCheck size={15} className="text-st-accent mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              ការតភ្ជាប់ AI និង API Key ទាំងអស់ត្រូវបានគ្រប់គ្រង និងប្តូរដោយស្វ័យប្រវត្តិនៅលើ Server ប្រកបដោយសុវត្ថិភាព។
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children(user)}</>;
}
