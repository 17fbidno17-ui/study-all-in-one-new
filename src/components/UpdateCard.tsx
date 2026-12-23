import React, { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { CURRENT, findUpdate, installUpdate } from '../lib/liveUpdate';

export const UpdateCard: React.FC = () => {
  const [version, setVersion] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const check = async () => {
    if (!Capacitor.isNativePlatform()) {
      setMessage('Updates work only in the installed Android app.');
      return;
    }
    setBusy(true);
    setMessage('Checking…');
    try {
      const found = await findUpdate();
      setVersion(found);
      setMessage(found ? `Version ${found} is available.` : 'You have the latest version.');
    } catch {
      setMessage('Could not check. Check your internet and try again.');
    }
    setBusy(false);
  };

  const install = async (next: string) => {
    setBusy(true);
    setMessage('Downloading… the app will restart.');
    try {
      await installUpdate(next);
    } catch (error) {
      setMessage(`Download failed: ${(error as Error).message}`);
      setBusy(false);
    }
  };

  const button = 'rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60';

  return (
    <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-[#262a34] dark:bg-[#1b1e24]">
      <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">App update</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Current version: {CURRENT || 'development'}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void check()}
          className={`${button} border border-slate-300 text-slate-800 dark:border-[#313644] dark:text-slate-100`}>
          Check for update
        </button>
        {version && (
          <button type="button" disabled={busy} onClick={() => void install(version)}
            className={`${button} bg-[#0099FF] text-white`}>
            Install update
          </button>
        )}
      </div>
      <p aria-live="polite" className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p>
    </div>
  );
};
