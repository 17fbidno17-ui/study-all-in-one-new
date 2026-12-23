import React, { useEffect, useRef, useState } from 'react';
import {
  applyPendingUpdate,
  findUpdate,
  hasPendingUpdate,
  installUpdate,
  type UpdateInfo,
} from '../lib/liveUpdate';

export const UpdatePopup: React.FC = () => {
  const [readyVersion, setReadyVersion] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const dismissedRef = useRef<Set<string>>(new Set());
  const checkingRef = useRef(false);

  useEffect(() => {
    let active = true;

    const checkAndStage = async () => {
      if (document.visibilityState !== 'visible' || checkingRef.current) return;
      checkingRef.current = true;
      try {
        const info: UpdateInfo | null = await findUpdate();
        if (!active || !info || dismissedRef.current.has(info.version)) return;

        const alreadyStaged = await hasPendingUpdate(info.version);
        if (!alreadyStaged) {
          // Download silently and stage via next() so it auto-applies even if the user ignores this prompt
          await installUpdate(info, { applyImmediately: false });
        }

        if (active && !dismissedRef.current.has(info.version)) {
          setReadyVersion(info.version);
          setError('');
        }
      } catch {
        // Silent background retry on next resume or when connectivity returns
      } finally {
        checkingRef.current = false;
      }
    };

    void checkAndStage();
    document.addEventListener('visibilitychange', checkAndStage);
    window.addEventListener('online', checkAndStage);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', checkAndStage);
      window.removeEventListener('online', checkAndStage);
    };
  }, []);

  if (!readyVersion) return null;

  const restartNow = async () => {
    setApplying(true);
    setError('');
    try {
      const applied = await applyPendingUpdate(readyVersion);
      if (!applied) {
        const latest = await findUpdate();
        if (latest) {
          await installUpdate(latest, { applyImmediately: true });
        } else {
          setReadyVersion(null);
        }
      }
    } catch (err) {
      setError((err as Error).message || 'Could not apply update. Restart the app to finish.');
      setApplying(false);
    }
  };

  const dismiss = () => {
    dismissedRef.current.add(readyVersion);
    setReadyVersion(null);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-4 z-[200] mx-auto max-w-sm rounded-2xl border border-slate-200/80 bg-white/95 p-4 shadow-xl backdrop-blur dark:border-[#262a34] dark:bg-[#1b1e24]/95"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Update v{readyVersion} ready
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Downloaded in the background. It will apply automatically next launch, or restart now.
          </p>
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={applying}
          onClick={() => void restartNow()}
          className="flex-1 rounded-xl bg-[#0099FF] px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {applying ? 'Restarting…' : 'Restart now'}
        </button>
        {!applying && (
          <button
            type="button"
            onClick={dismiss}
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 dark:border-[#313644] dark:text-slate-300"
          >
            Later
          </button>
        )}
      </div>
    </div>
  );
};
