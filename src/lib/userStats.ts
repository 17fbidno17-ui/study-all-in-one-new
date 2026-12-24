import { Capacitor } from '@capacitor/core';
import type { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

export const DEVICE_ID_STORAGE_KEY = 'shaonzx_device_id_v1';
export const DEVICE_REGISTERED_STORAGE_KEY = 'shaonzx_device_registered_v1';
export const ACCOUNT_REGISTERED_UID_KEY = 'shaonzx_account_registered_uid_v1';

const STATS_REGISTERED_DOC = ['stats', 'registered'] as const;
const STATS_DEVICES_DOC = ['stats', 'devices'] as const;
const VALID_DEVICE_ID = /^[a-zA-Z0-9_-]{16,64}$/;

export interface PublicUserStats {
  registeredUsers: number | null;
  totalDevices: number | null;
  updatedAt: number | null;
  loading: boolean;
  rulesRequired: boolean;
  error: string | null;
}

function isPermissionDenied(error: unknown): boolean {
  if (!error) return false;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code).toLowerCase()
      : '';
  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    code.includes('permission-denied') ||
    message.includes('permission') ||
    message.includes('insufficient')
  );
}

function isUnavailableError(error: unknown): boolean {
  if (!error) return false;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code).toLowerCase()
      : '';
  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    code.includes('unavailable') ||
    message.includes('unavailable') ||
    message.includes('could not reach cloud firestore') ||
    message.includes('client is offline') ||
    message.includes('network')
  );
}

function timestampToMs(value: unknown): number | null {
  if (!value) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'object' && value !== null && 'toMillis' in value) {
    const ms = (value as Timestamp).toMillis();
    return Number.isFinite(ms) ? ms : null;
  }
  return null;
}

function createDeviceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function getOrCreateDeviceId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && VALID_DEVICE_ID.test(existing)) return existing;
    const next = createDeviceId();
    window.localStorage.setItem(DEVICE_ID_STORAGE_KEY, next);
    return next;
  } catch {
    return null;
  }
}

function getPlatformName(): 'web' | 'android' | 'ios' {
  const p = Capacitor.getPlatform();
  if (p === 'android') return 'android';
  if (p === 'ios') return 'ios';
  return 'web';
}

let deviceRegInFlight: Promise<void> | null = null;
let accountRegInFlight = new Map<string, Promise<void>>();

/**
 * Registers this device once (anonymous UUID, zero PII) and atomically increments
 * `/stats/devices` by +1. Safe to call on startup and whenever coming back online.
 */
export async function registerDeviceIfNeeded(): Promise<void> {
  if (!db || !isFirebaseConfigured || typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  try {
    if (window.localStorage.getItem(DEVICE_REGISTERED_STORAGE_KEY) === '1') return;
  } catch {
    // proceed
  }

  if (deviceRegInFlight) return deviceRegInFlight;

  const deviceId = getOrCreateDeviceId();
  if (!deviceId) return;

  const firestore = db;
  deviceRegInFlight = (async () => {
    try {
      const markerRef = doc(firestore, 'app_devices', deviceId);
      const existing = await getDoc(markerRef);
      if (existing.exists()) {
        window.localStorage.setItem(DEVICE_REGISTERED_STORAGE_KEY, '1');
        return;
      }

      const counterRef = doc(firestore, STATS_DEVICES_DOC[0], STATS_DEVICES_DOC[1]);
      await runTransaction(firestore, async (tx) => {
        const markerSnap = await tx.get(markerRef);
        if (markerSnap.exists()) return;

        const counterSnap = await tx.get(counterRef);
        const currentCount = counterSnap.exists()
          ? Number((counterSnap.data() as { count?: unknown }).count)
          : 0;
        const safeCount = Number.isFinite(currentCount) && currentCount >= 0 ? Math.floor(currentCount) : 0;

        tx.set(markerRef, {
          createdAt: serverTimestamp(),
          platform: getPlatformName(),
        });

        if (counterSnap.exists()) {
          tx.update(counterRef, {
            count: safeCount + 1,
            updatedAt: serverTimestamp(),
            lastId: deviceId,
          });
        } else {
          tx.set(counterRef, {
            count: 1,
            updatedAt: serverTimestamp(),
            lastId: deviceId,
          });
        }
      });

      window.localStorage.setItem(DEVICE_REGISTERED_STORAGE_KEY, '1');
    } catch {
      // Silent retry next online session (or after updated Firestore rules are deployed)
    } finally {
      deviceRegInFlight = null;
    }
  })();

  return deviceRegInFlight;
}

/**
 * Registers a signed-in Firebase account once and atomically increments `/stats/registered`
 * by +1. Works for both brand-new signups and existing accounts opening the app.
 */
export async function registerAccountIfNeeded(user: User): Promise<void> {
  if (!db || !isFirebaseConfigured || !user?.uid || typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  try {
    if (window.localStorage.getItem(ACCOUNT_REGISTERED_UID_KEY) === user.uid) return;
  } catch {
    // proceed
  }

  const existingPromise = accountRegInFlight.get(user.uid);
  if (existingPromise) return existingPromise;

  const firestore = db;
  const providerRaw = user.providerData?.[0]?.providerId || 'firebase';
  const provider = providerRaw.slice(0, 40);

  const task = (async () => {
    try {
      const markerRef = doc(firestore, 'registered_users', user.uid);
      const existing = await getDoc(markerRef);
      if (existing.exists()) {
        window.localStorage.setItem(ACCOUNT_REGISTERED_UID_KEY, user.uid);
        return;
      }

      const counterRef = doc(firestore, STATS_REGISTERED_DOC[0], STATS_REGISTERED_DOC[1]);
      await runTransaction(firestore, async (tx) => {
        const markerSnap = await tx.get(markerRef);
        if (markerSnap.exists()) return;

        const counterSnap = await tx.get(counterRef);
        const currentCount = counterSnap.exists()
          ? Number((counterSnap.data() as { count?: unknown }).count)
          : 0;
        const safeCount = Number.isFinite(currentCount) && currentCount >= 0 ? Math.floor(currentCount) : 0;

        tx.set(markerRef, {
          createdAt: serverTimestamp(),
          provider,
        });

        if (counterSnap.exists()) {
          tx.update(counterRef, {
            count: safeCount + 1,
            updatedAt: serverTimestamp(),
          });
        } else {
          tx.set(counterRef, {
            count: 1,
            updatedAt: serverTimestamp(),
          });
        }
      });

      window.localStorage.setItem(ACCOUNT_REGISTERED_UID_KEY, user.uid);
    } catch {
      // Silent retry next online session (or after updated Firestore rules are deployed)
    } finally {
      accountRegInFlight.delete(user.uid);
    }
  })();

  accountRegInFlight.set(user.uid, task);
  return task;
}

function readDocCount(data: Record<string, unknown> | undefined): {
  count: number;
  updatedAt: number | null;
} {
  if (!data) return { count: 0, updatedAt: null };
  const raw = Number(data.count);
  const count = Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
  return { count, updatedAt: timestampToMs(data.updatedAt) };
}

/**
 * Fetches live public aggregate counts from the server on demand.
 */
export async function fetchPublicUserStats(): Promise<PublicUserStats> {
  if (!db || !isFirebaseConfigured) {
    return {
      registeredUsers: null,
      totalDevices: null,
      updatedAt: null,
      loading: false,
      rulesRequired: false,
      error: 'Cloud database is not configured.',
    };
  }

  const regRef = doc(db, STATS_REGISTERED_DOC[0], STATS_REGISTERED_DOC[1]);
  const devRef = doc(db, STATS_DEVICES_DOC[0], STATS_DEVICES_DOC[1]);

  try {
    const readWithFallback = async (ref: typeof regRef) => {
      try {
        return await getDocFromServer(ref);
      } catch (err) {
        if (isPermissionDenied(err)) throw err;
        return await getDoc(ref);
      }
    };

    const [regSnap, devSnap] = await Promise.all([
      readWithFallback(regRef),
      readWithFallback(devRef),
    ]);

    const reg = regSnap.exists()
      ? readDocCount(regSnap.data() as Record<string, unknown>)
      : { count: 0, updatedAt: null };
    const dev = devSnap.exists()
      ? readDocCount(devSnap.data() as Record<string, unknown>)
      : { count: 0, updatedAt: null };

    const latestUpdated =
      reg.updatedAt && dev.updatedAt
        ? Math.max(reg.updatedAt, dev.updatedAt)
        : reg.updatedAt ?? dev.updatedAt;

    return {
      registeredUsers: reg.count,
      totalDevices: dev.count,
      updatedAt: latestUpdated,
      loading: false,
      rulesRequired: false,
      error: null,
    };
  } catch (error) {
    if (isPermissionDenied(error)) {
      return {
        registeredUsers: null,
        totalDevices: null,
        updatedAt: null,
        loading: false,
        rulesRequired: true,
        error: 'Publish the updated firestore.rules in Firebase Console to enable public user counts.',
      };
    }
    if (isUnavailableError(error)) {
      return {
        registeredUsers: null,
        totalDevices: null,
        updatedAt: null,
        loading: false,
        rulesRequired: false,
        error: 'Cannot reach Cloud Firestore right now. Reconnect and tap Refresh.',
      };
    }
    return {
      registeredUsers: null,
      totalDevices: null,
      updatedAt: null,
      loading: false,
      rulesRequired: false,
      error: error instanceof Error ? error.message : 'Unable to load user count right now.',
    };
  }
}

/**
 * Subscribes to live public counts (`stats/registered` and `stats/devices`) while visible.
 * Automatically cleans up listeners on unmount.
 */
export function subscribePublicUserStats(
  onUpdate: (stats: PublicUserStats) => void
): () => void {
  if (!db || !isFirebaseConfigured) {
    onUpdate({
      registeredUsers: null,
      totalDevices: null,
      updatedAt: null,
      loading: false,
      rulesRequired: false,
      error: 'Cloud database is not configured.',
    });
    return () => {};
  }

  let regCount: number | null = null;
  let devCount: number | null = null;
  let regUpdated: number | null = null;
  let devUpdated: number | null = null;
  let regReady = false;
  let devReady = false;
  let denied = false;
  let lastError: string | null = null;

  const emit = () => {
    const updatedAt =
      regUpdated && devUpdated
        ? Math.max(regUpdated, devUpdated)
        : regUpdated ?? devUpdated;
    onUpdate({
      registeredUsers: regCount,
      totalDevices: devCount,
      updatedAt,
      loading: !denied && !lastError && (!regReady || !devReady),
      rulesRequired: denied,
      error: denied
        ? 'Publish the updated firestore.rules in Firebase Console to enable public user counts.'
        : lastError,
    });
  };

  emit();

  const regRef = doc(db, STATS_REGISTERED_DOC[0], STATS_REGISTERED_DOC[1]);
  const devRef = doc(db, STATS_DEVICES_DOC[0], STATS_DEVICES_DOC[1]);

  const unsubReg = onSnapshot(
    regRef,
    (snap) => {
      regReady = true;
      const parsed = snap.exists()
        ? readDocCount(snap.data() as Record<string, unknown>)
        : { count: 0, updatedAt: null };
      regCount = parsed.count;
      regUpdated = parsed.updatedAt;
      denied = false;
      lastError = null;
      emit();
    },
    (error) => {
      regReady = true;
      if (isPermissionDenied(error)) denied = true;
      else if (isUnavailableError(error)) {
        lastError = 'Cannot reach Cloud Firestore right now. Will update automatically when connected.';
      } else {
        lastError = error.message || 'Unable to load user count.';
      }
      emit();
    }
  );

  const unsubDev = onSnapshot(
    devRef,
    (snap) => {
      devReady = true;
      const parsed = snap.exists()
        ? readDocCount(snap.data() as Record<string, unknown>)
        : { count: 0, updatedAt: null };
      devCount = parsed.count;
      devUpdated = parsed.updatedAt;
      denied = false;
      lastError = null;
      emit();
    },
    (error) => {
      devReady = true;
      if (isPermissionDenied(error)) denied = true;
      else if (isUnavailableError(error)) {
        lastError = 'Cannot reach Cloud Firestore right now. Will update automatically when connected.';
      } else {
        lastError = error.message || 'Unable to load device count.';
      }
      emit();
    }
  );

  return () => {
    unsubReg();
    unsubDev();
  };
}
