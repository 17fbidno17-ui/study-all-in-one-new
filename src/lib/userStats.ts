import { Capacitor } from '@capacitor/core';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocFromServer,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

export const DEVICE_ID_STORAGE_KEY = 'shaonzx_device_id_v1';
export const INSTALLED_DEVICE_REGISTERED_KEY = 'shaonzx_installed_device_registered_v1';
export const ACCOUNT_REGISTERED_UID_KEY = 'shaonzx_account_registered_uid_v1';

const STATS_REGISTERED_DOC = ['stats', 'registered'] as const;
const INSTALLED_DEVICES_COL = 'installed_devices';
const VALID_DEVICE_ID = /^[a-zA-Z0-9_-]{16,64}$/;

// Devices with a heartbeat inside the last 3 minutes count as currently active
const ACTIVE_DEVICE_WINDOW_MS = 3 * 60 * 1000;
const HEARTBEAT_MIN_INTERVAL_MS = 60 * 1000;
const HEARTBEAT_TIMER_MS = 90 * 1000;
const STATS_POLL_INTERVAL_MS = 20 * 1000;

export type InstalledPlatform = 'android' | 'ios' | 'pwa';

export interface PublicUserStats {
  totalInstalledDevices: number | null;
  registeredUsers: number | null;
  activeDevices: number | null;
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

/**
 * Returns the installed app platform (`android`, `ios`, or installed standalone `pwa`),
 * or `null` if opened in a regular un-installed browser tab.
 */
export function getInstalledPlatform(): InstalledPlatform | null {
  if (typeof window === 'undefined') return null;
  try {
    if (Capacitor.isNativePlatform()) {
      const p = Capacitor.getPlatform();
      if (p === 'ios') return 'ios';
      return 'android';
    }
    const standalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    if (standalone) return 'pwa';
  } catch {
    // ignore environment detection issues
  }
  return null;
}

export function isInstalledAppEnvironment(): boolean {
  return getInstalledPlatform() !== null;
}

let heartbeatInFlight: Promise<void> | null = null;
let lastHeartbeatAt = 0;
let accountRegInFlight = new Map<string, Promise<void>>();

/**
 * Registers this installed device (APK or installed PWA only) in `installed_devices/{deviceId}`
 * and refreshes its `lastSeenAt` heartbeat so live active devices can be counted accurately.
 * Regular un-installed browser visits are intentionally ignored.
 */
export async function syncInstalledDevicePresence(force = false): Promise<void> {
  if (!db || !isFirebaseConfigured || typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

  const platform = getInstalledPlatform();
  if (!platform) return;

  const now = Date.now();
  if (!force && lastHeartbeatAt > 0 && now - lastHeartbeatAt < HEARTBEAT_MIN_INTERVAL_MS) {
    return;
  }

  if (heartbeatInFlight) return heartbeatInFlight;

  const deviceId = getOrCreateDeviceId();
  if (!deviceId) return;

  const firestore = db;
  heartbeatInFlight = (async () => {
    try {
      const ref = doc(firestore, INSTALLED_DEVICES_COL, deviceId);
      let alreadyRegistered = false;
      try {
        alreadyRegistered =
          window.localStorage.getItem(INSTALLED_DEVICE_REGISTERED_KEY) === '1';
      } catch {
        // proceed
      }

      if (alreadyRegistered) {
        try {
          await updateDoc(ref, {
            lastSeenAt: serverTimestamp(),
            platform,
          });
          lastHeartbeatAt = Date.now();
          return;
        } catch (err) {
          const code =
            typeof err === 'object' && err !== null && 'code' in err
              ? String((err as { code?: unknown }).code).toLowerCase()
              : '';
          if (!code.includes('not-found')) {
            throw err;
          }
          // Fall through to recreate doc if missing on server
        }
      }

      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          lastSeenAt: serverTimestamp(),
          platform,
        });
      } else {
        await setDoc(ref, {
          createdAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
          platform,
        });
      }

      try {
        window.localStorage.setItem(INSTALLED_DEVICE_REGISTERED_KEY, '1');
      } catch {
        // ignore storage failures
      }
      lastHeartbeatAt = Date.now();
    } catch {
      // Silent retry next online heartbeat (or once updated firestore.rules are published)
    } finally {
      heartbeatInFlight = null;
    }
  })();

  return heartbeatInFlight;
}

/**
 * Starts automatic installed-device registration & foreground presence heartbeats.
 * Returns a cleanup function.
 */
export function startInstalledDevicePresence(): () => void {
  if (typeof window === 'undefined' || !isInstalledAppEnvironment()) {
    return () => {};
  }

  void syncInstalledDevicePresence(true);

  const onVisible = () => {
    if (document.visibilityState === 'visible') {
      void syncInstalledDevicePresence(false);
    }
  };
  const onOnline = () => {
    void syncInstalledDevicePresence(true);
  };
  const onAppInstalled = () => {
    void syncInstalledDevicePresence(true);
  };

  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('online', onOnline);
  window.addEventListener('appinstalled', onAppInstalled);

  const intervalId = window.setInterval(() => {
    void syncInstalledDevicePresence(false);
  }, HEARTBEAT_TIMER_MS);

  return () => {
    document.removeEventListener('visibilitychange', onVisible);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('appinstalled', onAppInstalled);
    window.clearInterval(intervalId);
  };
}

/**
 * Registers a signed-in Firebase account once and atomically increments `/stats/registered`
 * by +1.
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
        const safeCount =
          Number.isFinite(currentCount) && currentCount >= 0 ? Math.floor(currentCount) : 0;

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

async function fetchInstalledDeviceAggregates(): Promise<{
  totalInstalledDevices: number;
  activeDevices: number;
}> {
  if (!db) {
    throw new Error('Cloud database is not configured.');
  }
  const colRef = collection(db, INSTALLED_DEVICES_COL);
  const cutoff = Timestamp.fromMillis(Date.now() - ACTIVE_DEVICE_WINDOW_MS);
  const activeQuery = query(colRef, where('lastSeenAt', '>=', cutoff));

  const [totalSnap, activeSnap] = await Promise.all([
    getCountFromServer(colRef),
    getCountFromServer(activeQuery),
  ]);

  return {
    totalInstalledDevices: totalSnap.data().count,
    activeDevices: activeSnap.data().count,
  };
}

/**
 * Fetches all 3 live metrics from the server on demand:
 * - Total Installed Devices (APK + installed PWA only)
 * - Total Registered Devices / Accounts
 * - Total Active Devices (active right now)
 */
export async function fetchPublicUserStats(): Promise<PublicUserStats> {
  if (!db || !isFirebaseConfigured) {
    return {
      totalInstalledDevices: null,
      registeredUsers: null,
      activeDevices: null,
      updatedAt: null,
      loading: false,
      rulesRequired: false,
      error: 'Cloud database is not configured.',
    };
  }

  const regRef = doc(db, STATS_REGISTERED_DOC[0], STATS_REGISTERED_DOC[1]);

  try {
    const readRegWithFallback = async () => {
      try {
        return await getDocFromServer(regRef);
      } catch (err) {
        if (isPermissionDenied(err)) throw err;
        return await getDoc(regRef);
      }
    };

    const [regSnap, deviceCounts] = await Promise.all([
      readRegWithFallback(),
      fetchInstalledDeviceAggregates(),
    ]);

    const reg = regSnap.exists()
      ? readDocCount(regSnap.data() as Record<string, unknown>)
      : { count: 0, updatedAt: null };

    return {
      totalInstalledDevices: deviceCounts.totalInstalledDevices,
      registeredUsers: reg.count,
      activeDevices: deviceCounts.activeDevices,
      updatedAt: Date.now(),
      loading: false,
      rulesRequired: false,
      error: null,
    };
  } catch (error) {
    if (isPermissionDenied(error)) {
      return {
        totalInstalledDevices: null,
        registeredUsers: null,
        activeDevices: null,
        updatedAt: null,
        loading: false,
        rulesRequired: true,
        error:
          'Publish the updated firestore.rules in Firebase Console to enable installed device counts.',
      };
    }
    if (isUnavailableError(error)) {
      return {
        totalInstalledDevices: null,
        registeredUsers: null,
        activeDevices: null,
        updatedAt: null,
        loading: false,
        rulesRequired: false,
        error: 'Cannot reach Cloud Firestore right now. Reconnect and tap Refresh.',
      };
    }
    return {
      totalInstalledDevices: null,
      registeredUsers: null,
      activeDevices: null,
      updatedAt: null,
      loading: false,
      rulesRequired: false,
      error: error instanceof Error ? error.message : 'Unable to load device stats right now.',
    };
  }
}

/**
 * Subscribes to live public counts (registered snapshot + server aggregate counts for installed
 * & currently active devices). Automatically cleans up listeners & timers on unmount.
 */
export function subscribePublicUserStats(
  onUpdate: (stats: PublicUserStats) => void
): () => void {
  if (!db || !isFirebaseConfigured) {
    onUpdate({
      totalInstalledDevices: null,
      registeredUsers: null,
      activeDevices: null,
      updatedAt: null,
      loading: false,
      rulesRequired: false,
      error: 'Cloud database is not configured.',
    });
    return () => {};
  }

  let totalInstalledDevices: number | null = null;
  let registeredUsers: number | null = null;
  let activeDevices: number | null = null;
  let updatedAt: number | null = null;
  let regReady = false;
  let devicesReady = false;
  let denied = false;
  let lastError: string | null = null;
  let disposed = false;

  const emit = () => {
    if (disposed) return;
    onUpdate({
      totalInstalledDevices,
      registeredUsers,
      activeDevices,
      updatedAt,
      loading: !denied && !lastError && (!regReady || !devicesReady),
      rulesRequired: denied,
      error: denied
        ? 'Publish the updated firestore.rules in Firebase Console to enable installed device counts.'
        : lastError,
    });
  };

  emit();

  const regRef = doc(db, STATS_REGISTERED_DOC[0], STATS_REGISTERED_DOC[1]);
  const unsubReg = onSnapshot(
    regRef,
    (snap) => {
      regReady = true;
      const parsed = snap.exists()
        ? readDocCount(snap.data() as Record<string, unknown>)
        : { count: 0, updatedAt: null };
      registeredUsers = parsed.count;
      updatedAt = Date.now();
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
        lastError = error.message || 'Unable to load registered count.';
      }
      emit();
    }
  );

  const pollDevices = async () => {
    if (disposed) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      devicesReady = true;
      emit();
      return;
    }
    try {
      const counts = await fetchInstalledDeviceAggregates();
      if (disposed) return;
      totalInstalledDevices = counts.totalInstalledDevices;
      activeDevices = counts.activeDevices;
      updatedAt = Date.now();
      devicesReady = true;
      denied = false;
      lastError = null;
      emit();
    } catch (error) {
      if (disposed) return;
      devicesReady = true;
      if (isPermissionDenied(error)) {
        denied = true;
      } else if (isUnavailableError(error)) {
        lastError =
          'Cannot reach Cloud Firestore right now. Will update automatically when connected.';
      } else {
        lastError = error instanceof Error ? error.message : 'Unable to load installed devices.';
      }
      emit();
    }
  };

  void pollDevices();
  const intervalId = window.setInterval(() => {
    void pollDevices();
  }, STATS_POLL_INTERVAL_MS);

  return () => {
    disposed = true;
    unsubReg();
    window.clearInterval(intervalId);
  };
}
