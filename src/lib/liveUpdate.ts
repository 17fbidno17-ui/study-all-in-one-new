import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater, type BundleInfo } from '@capgo/capacitor-updater';

const BASE = 'https://raw.githubusercontent.com/17fbidno17-ui/study-all-in-one-new/updates';
export const CURRENT = Number(import.meta.env.VITE_BUILD_NUMBER ?? 0);

export interface UpdateInfo {
  version: string;
  checksum?: string;
}

export interface InstallOptions {
  applyImmediately?: boolean;
  onProgress?: (percent: number) => void;
}

const SHA256_HEX = /^[0-9a-f]{64}$/;
let inFlightDownload: { version: string; promise: Promise<BundleInfo> } | null = null;
const progressListeners = new Set<(percent: number) => void>();

function normalizeChecksum(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const cleaned = value.trim().toLowerCase();
  return SHA256_HEX.test(cleaned) ? cleaned : undefined;
}

function getZipUrl(version: string): string {
  return `${BASE}/web.zip?v=${encodeURIComponent(version)}`;
}

async function computeRemoteChecksum(url: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Missing update checksum and SHA-256 is unavailable on this device.');
  }
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Could not fetch update package (HTTP ${response.status}).`);
  }
  const buffer = await response.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function findPendingBundle(version: string): Promise<BundleInfo | undefined> {
  const { bundles } = await CapacitorUpdater.list();
  return bundles.find((bundle) => bundle.version === version && bundle.status === 'pending');
}

/** Checks whether a previously downloaded update bundle is already staged for the given version. */
export async function hasPendingUpdate(version: string): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  return Boolean(await findPendingBundle(version));
}

/** Applies a previously downloaded pending bundle immediately (reloads the WebView into it). */
export async function applyPendingUpdate(version: string): Promise<boolean> {
  if (!Capacitor.isNativePlatform()) return false;
  const saved = await findPendingBundle(version);
  if (!saved) return false;
  await CapacitorUpdater.set({ id: saved.id });
  return true;
}

/** Returns metadata for a newer live-update bundle, or null when already up to date. */
export async function findUpdate(): Promise<UpdateInfo | null> {
  if (!Capacitor.isNativePlatform() || !CURRENT) return null;
  const res = await CapacitorHttp.get({
    url: `${BASE}/version.json?t=${Date.now()}`,
  });
  if (res.status !== 200) throw new Error('Update server not reachable');
  const info = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
  const nextVersion = Number(info?.version);
  if (!Number.isFinite(nextVersion) || nextVersion <= CURRENT) return null;
  return {
    version: String(info.version),
    checksum: normalizeChecksum(info?.checksum),
  };
}

/**
 * Downloads the web bundle with a verified SHA-256 checksum (required by @capgo/capacitor-updater v7),
 * deduplicates concurrent requests, and either applies immediately or stages it for the next launch.
 */
export async function installUpdate(
  update: UpdateInfo | string,
  options: InstallOptions = {},
): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const { applyImmediately = true, onProgress } = options;
  const version = typeof update === 'string' ? update : update.version;
  const providedChecksum = typeof update === 'string' ? undefined : normalizeChecksum(update.checksum);

  let bundle = await findPendingBundle(version);

  if (!bundle) {
    if (onProgress) progressListeners.add(onProgress);
    try {
      if (!inFlightDownload || inFlightDownload.version !== version) {
        const promise = (async () => {
          const listener = await CapacitorUpdater.addListener('download', (event) => {
            if (event.bundle.version !== version) return;
            const pct = Math.max(0, Math.min(100, Math.round(event.percent)));
            progressListeners.forEach((cb) => cb(pct));
          });
          try {
            const url = getZipUrl(version);
            const checksum = providedChecksum ?? (await computeRemoteChecksum(url));
            return await CapacitorUpdater.download({ url, version, checksum });
          } finally {
            await listener.remove().catch(() => {});
          }
        })();
        inFlightDownload = { version, promise };
        void promise.finally(() => {
          if (inFlightDownload?.promise === promise) inFlightDownload = null;
        });
      }
      bundle = await inFlightDownload.promise;
    } finally {
      if (onProgress) progressListeners.delete(onProgress);
    }
  }

  if (applyImmediately) {
    await CapacitorUpdater.set({ id: bundle.id });
  } else {
    await CapacitorUpdater.next({ id: bundle.id });
  }
}

/** Tells the updater this version started cleanly so it is not rolled back. */
export function confirmAppStarted(): void {
  if (Capacitor.isNativePlatform()) void CapacitorUpdater.notifyAppReady();
}

export type ForceUpdatePhase = 'idle' | 'checking' | 'downloading' | 'applying' | 'up-to-date' | 'error';

export interface ForceUpdateState {
  phase: ForceUpdatePhase;
  version: string | null;
  progress: number | null;
  message: string;
}

const updateState: ForceUpdateState = {
  phase: 'idle',
  version: null,
  progress: null,
  message: '',
};

const stateListeners = new Set<(state: ForceUpdateState) => void>();
let inFlightForceCheck: Promise<boolean> | null = null;
let webUpdateChecker: (() => Promise<boolean>) | null = null;

function emitUpdateState(): void {
  const snapshot: ForceUpdateState = { ...updateState };
  stateListeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // ignore listener errors
    }
  });
}

function setUpdateState(patch: Partial<ForceUpdateState>): void {
  Object.assign(updateState, patch);
  emitUpdateState();
}

export function getUpdateState(): ForceUpdateState {
  return { ...updateState };
}

export function subscribeUpdateState(cb: (state: ForceUpdateState) => void): () => void {
  stateListeners.add(cb);
  cb({ ...updateState });
  return () => {
    stateListeners.delete(cb);
  };
}

/** Registers the Web/PWA service-worker update trigger from main.tsx. */
export function registerWebUpdateChecker(fn: () => Promise<boolean>): void {
  webUpdateChecker = fn;
}

/**
 * Checks for a newer version and IMMEDIATELY downloads, verifies, and applies it
 * without asking for user permission. Returns true if an update is being applied.
 */
export function runForceUpdateCheck(options: { manual?: boolean } = {}): Promise<boolean> {
  const { manual = false } = options;
  if (inFlightForceCheck) return inFlightForceCheck;

  const task = (async (): Promise<boolean> => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (manual) {
        setUpdateState({
          phase: 'error',
          progress: null,
          message: 'Offline · updates install automatically when back online.',
        });
      }
      return false;
    }

    // Web / PWA path: ask the registered service worker to fetch & activate the latest build immediately.
    if (!Capacitor.isNativePlatform()) {
      if (!webUpdateChecker) {
        if (manual) {
          setUpdateState({
            phase: 'up-to-date',
            progress: null,
            message: 'Automatic web updates are active.',
          });
        }
        return false;
      }
      if (manual) {
        setUpdateState({
          phase: 'checking',
          progress: null,
          message: 'Checking for web update…',
        });
      }
      try {
        const updating = await webUpdateChecker();
        if (updating) {
          setUpdateState({
            phase: 'applying',
            progress: 100,
            message: 'Installing latest version…',
          });
          return true;
        }
        if (manual) {
          setUpdateState({
            phase: 'up-to-date',
            progress: null,
            message: 'You are on the latest version.',
          });
        }
        return false;
      } catch (err) {
        if (manual) {
          setUpdateState({
            phase: 'error',
            progress: null,
            message: (err as Error).message || 'Could not check for web update.',
          });
        }
        return false;
      }
    }

    // Native Android APK live-update path (force download + immediate reload, no prompt).
    if (!CURRENT) {
      if (manual) {
        setUpdateState({
          phase: 'up-to-date',
          progress: null,
          message: 'Development build · force auto-update runs in installed app.',
        });
      }
      return false;
    }

    if (manual) {
      setUpdateState({
        phase: 'checking',
        progress: null,
        message: 'Checking for update…',
      });
    }

    try {
      const found = await findUpdate();
      if (!found) {
        setUpdateState({
          phase: manual ? 'up-to-date' : 'idle',
          version: null,
          progress: null,
          message: manual ? 'You have the latest version.' : '',
        });
        return false;
      }

      const alreadyStaged = await hasPendingUpdate(found.version);
      if (alreadyStaged) {
        setUpdateState({
          phase: 'applying',
          version: found.version,
          progress: 100,
          message: `Installing update v${found.version}…`,
        });
        const applied = await applyPendingUpdate(found.version);
        if (applied) return true;
      }

      setUpdateState({
        phase: 'downloading',
        version: found.version,
        progress: 0,
        message: `Installing update v${found.version}… 0%`,
      });

      await installUpdate(found, {
        applyImmediately: true,
        onProgress: (pct) => {
          setUpdateState({
            phase: pct >= 100 ? 'applying' : 'downloading',
            version: found.version,
            progress: pct,
            message:
              pct >= 100
                ? `Applying update v${found.version}…`
                : `Installing update v${found.version}… ${pct}%`,
          });
        },
      });

      setUpdateState({
        phase: 'applying',
        version: found.version,
        progress: 100,
        message: `Applying update v${found.version}…`,
      });
      return true;
    } catch (error) {
      setUpdateState({
        phase: 'error',
        progress: null,
        message: manual
          ? `Update retry pending: ${(error as Error).message}`
          : '',
      });
      return false;
    }
  })();

  inFlightForceCheck = task;
  void task.finally(() => {
    if (inFlightForceCheck === task) inFlightForceCheck = null;
  });
  return task;
}
