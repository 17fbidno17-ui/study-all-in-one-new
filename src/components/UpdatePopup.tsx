import React, { useEffect, useState } from 'react';
import { findUpdate, installUpdate } from '../lib/liveUpdate';

export const UpdatePopup: React.FC = () => {
  const [version, setVersion] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check when the app opens and each time the user returns to it
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      findUpdate().then((v) => v && setVersion(v)).catch(() => {});
    };
    check();
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);

  if (!version) return null;

  const download = async () => {
    setBusy(true);
    setError('');
    try {
      await installUpdate(version);
    } catch {
      setError('Download failed. Check your internet and try again.');
      setBusy(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 px-6">
      <div className="w-full max-w-xs rounded-2xl bg-white p-5 text-center dark:bg-[#1b1e24]">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">New update available</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Download the latest version of the app.</p>
        {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
        <button type="button" disabled={busy} onClick={() => void download()}
          className="mt-4 w-full rounded-xl bg-[#0099FF] py-3 font-semibold text-white disabled:opacity-60">
          {busy ? 'Downloading…' : 'Download update'}
        </button>
        {!busy && (
          <button type="button" onClick={() => setVersion(null)} className="mt-2 w-full py-2 text-sm text-slate-500">
            Later
          </button>
        )}
      </div>
    </div>
  );
};
