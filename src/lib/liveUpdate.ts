import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const BASE = 'https://raw.githubusercontent.com/17fbidno17-ui/study-all-in-one-new/updates';
export const CURRENT = Number(import.meta.env.VITE_BUILD_NUMBER ?? 0);

// Returns the newer version number, or null when there is nothing to install
export async function findUpdate(): Promise<string | null> {
  if (!Capacitor.isNativePlatform() || !CURRENT) return null;
  const res = await CapacitorHttp.get({ url: `${BASE}/version.json?t=${Date.now()}` });
  if (res.status !== 200) throw new Error('Update server not reachable');
  const info = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
  return Number(info.version) > CURRENT ? String(info.version) : null;
}

// Download the new web bundle and restart the app into it
export async function installUpdate(version: string): Promise<void> {
  const name = `1.0.${version}`;
  const { bundles } = await CapacitorUpdater.list();
  const saved = bundles.find((b) => b.version === name && b.status === 'pending');
  const bundle =
    saved ??
    (await CapacitorUpdater.download({ url: `${BASE}/web.zip?v=${version}`, version: name }));
  await CapacitorUpdater.set({ id: bundle.id });
}

// Tells the updater this version started correctly, so it is not rolled back
export function confirmAppStarted(): void {
  if (Capacitor.isNativePlatform()) void CapacitorUpdater.notifyAppReady();
}
// Tells the updater this version started correctly, so it is not rolled back
export function confirmAppStarted(): void {
  if (Capacitor.isNativePlatform()) void CapacitorUpdater.notifyAppReady();
}
