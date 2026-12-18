import type { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { GenerationModeId, KhmerPoeticMeterId } from '../data/musicCatalog';
import type { SunoFormat } from '../utils/promptHelpers';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';

export interface SyncedStudioPreferences {
  language: string;
  style: string;
  subStyle: string;
  mood: string;
  tempo: string;
  duration: string;
  singer: string;
  vocalSpeed: string;
  masteringId: string;
  sunoFormat: SunoFormat;
  generationMode: GenerationModeId;
  enableMicroTags: boolean;
  isAutoSmartEdit: boolean;
  khmerMeter: KhmerPoeticMeterId;
}

const VALID_SUNO_FORMATS = new Set<string>(['v4', 'v4.5', 'v5']);
const VALID_GEN_MODES = new Set<string>(['flash', 'studio', 'ultra']);

function clampStr(value: string, maxLen: number): string {
  return String(value ?? '').slice(0, maxLen);
}

function sanitizePhotoUrl(raw: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (trimmed.startsWith('https://') && trimmed.length <= 1000) {
    return trimmed;
  }
  return '';
}

function sanitizePreferences(prefs: SyncedStudioPreferences): SyncedStudioPreferences {
  const sunoFormat: SunoFormat = VALID_SUNO_FORMATS.has(prefs.sunoFormat)
    ? prefs.sunoFormat
    : 'v5';
  const generationMode: GenerationModeId = VALID_GEN_MODES.has(prefs.generationMode)
    ? prefs.generationMode
    : 'flash';

  return {
    language: clampStr(prefs.language, 64),
    style: clampStr(prefs.style, 120),
    subStyle: clampStr(prefs.subStyle, 160),
    mood: clampStr(prefs.mood, 120),
    tempo: clampStr(prefs.tempo, 64),
    duration: clampStr(prefs.duration, 80),
    singer: clampStr(prefs.singer, 120),
    vocalSpeed: clampStr(prefs.vocalSpeed, 80),
    masteringId: clampStr(prefs.masteringId, 64),
    sunoFormat,
    generationMode,
    enableMicroTags: Boolean(prefs.enableMicroTags),
    isAutoSmartEdit: Boolean(prefs.isAutoSmartEdit),
    khmerMeter: clampStr(prefs.khmerMeter, 64) as KhmerPoeticMeterId,
  };
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;

  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = clampStr(user.displayName || user.email.split('@')[0] || 'User', 120);
  const email = clampStr(user.email, 254);
  const photoURL = sanitizePhotoUrl(user.photoURL);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName,
        email,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data();
      if (
        existing.displayName !== displayName ||
        existing.email !== email ||
        (existing.photoURL ?? '') !== photoURL
      ) {
        await updateDoc(ref, {
          displayName,
          email,
          photoURL,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function loadStudioPreferences(
  uid: string,
): Promise<Partial<SyncedStudioPreferences> | null> {
  const prefPath = `users/${uid}/preferences/studio`;
  const ref = doc(db, 'users', uid, 'preferences', 'studio');

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    const result: Partial<SyncedStudioPreferences> = {};
    if (typeof data.language === 'string') result.language = data.language;
    if (typeof data.style === 'string') result.style = data.style;
    if (typeof data.subStyle === 'string') result.subStyle = data.subStyle;
    if (typeof data.mood === 'string') result.mood = data.mood;
    if (typeof data.tempo === 'string') result.tempo = data.tempo;
    if (typeof data.duration === 'string') result.duration = data.duration;
    if (typeof data.singer === 'string') result.singer = data.singer;
    if (typeof data.vocalSpeed === 'string') result.vocalSpeed = data.vocalSpeed;
    if (typeof data.masteringId === 'string') result.masteringId = data.masteringId;
    if (typeof data.sunoFormat === 'string' && VALID_SUNO_FORMATS.has(data.sunoFormat)) {
      result.sunoFormat = data.sunoFormat as SunoFormat;
    }
    if (typeof data.generationMode === 'string' && VALID_GEN_MODES.has(data.generationMode)) {
      result.generationMode = data.generationMode as GenerationModeId;
    }
    if (typeof data.enableMicroTags === 'boolean') result.enableMicroTags = data.enableMicroTags;
    if (typeof data.isAutoSmartEdit === 'boolean') result.isAutoSmartEdit = data.isAutoSmartEdit;
    if (typeof data.khmerMeter === 'string') result.khmerMeter = data.khmerMeter as KhmerPoeticMeterId;
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, prefPath);
  }
}

export async function saveStudioPreferences(
  user: User,
  prefs: SyncedStudioPreferences,
): Promise<void> {
  if (!user.emailVerified) return;

  const prefPath = `users/${user.uid}/preferences/studio`;
  const ref = doc(db, 'users', user.uid, 'preferences', 'studio');
  const clean = sanitizePreferences(prefs);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, prefPath);
  }
}
