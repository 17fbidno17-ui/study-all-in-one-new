import React, { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  CURRENT,
  applyPendingUpdate,
  findUpdate,
  hasPendingUpdate,
  installUpdate,
  type UpdateInfo,
} from '../lib/liveUpdate';

export const UpdateCard: React.FC = () => {
  const [update, setUpdate] = useState<UpdateInfo | null>(null);
  const [staged, setStaged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const check = useCallback(async (silent = false) => {
    if (!Capacitor.isNativePlatform()) {
      if (!silent) setMessage('Updates work only in the installed Android app.');
      return;
    }
    if (!silent) {
      setBusy(true);
      setMessage('Checking…');
    }
    try {
      const found = await findUpdate();
      setUpdate(found);
      if (found) {
        const isReady = await hasPendingUpdate(found.version);
        setStaged(isReady);
        setMessage(
          isReady
            ? `Version ${found.version} is downloaded and ready.`
            : `Version ${found.version} is available.`,
        );
      } else {
        setStaged(false);
        if (!silent) setMessage('You have the latest version.');
      }
    } catch {
      if (!silent) setMessage('Could not check. Check your internet and try again.');
    } finally {
      if (!silent) setBusy(false);
    }
  }, []);

  useEffect(() => {
    void check(true);
  }, [check]);

  const install = async (next: UpdateInfo) => {
    setBusy(true);
    setProgress(null);
    setMessage(staged ? 'Restarting into new version…' : 'Downloading update…');
    try {
      if (staged && (await applyPendingUpdate(next.version))) {
        return;
      }
      await installUpdate(next, {
        applyImmediately: true,
        onProgress: (pct) => {
          setProgress(pct);
          setMessage(`Downloading update… ${pct}%`);
        },
      });
    } catch (error) {
      setMessage(`Download failed: ${(error as Error).message}`);
      setProgress(null);
      setBusy(false);
    }
  };

  const button = 'rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60';

  return (
    <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-[#262a34] dark:bg-[#1b1e24]">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">App update</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Current version: {CURRENT || 'development'} · Automatic updates are on
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void check(false)}
          className={`${button} border border-slate-300 text-slate-800 dark:border-[#313644] dark:text-slate-100`}
        >
          Check for update
        </button>
        {update && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void install(update)}
            className={`${button} bg-[#0099FF] text-white`}
          >
            {staged ? 'Restart to apply' : 'Install update'}
          </button>
        )}
      </div>
      {progress !== null && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#262a34]">
          <div
            className="h-full rounded-full bg-[#0099FF] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {message && (
        <p aria-live="polite" className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {message}
        </p>
      )}
    </div>
  );
};
