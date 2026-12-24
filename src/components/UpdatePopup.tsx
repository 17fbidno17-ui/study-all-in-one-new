import React, { useEffect, useState } from 'react';
import {
  getUpdateState,
  runForceUpdateCheck,
  subscribeUpdateState,
  type ForceUpdateState,
} from '../lib/liveUpdate';

const CHECK_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Automatic forced updater overlay.
 * Checks on launch, resume, reconnect, and periodically every 5 minutes.
 * Never asks for permission and never shows a "Later" button—updates download
 * and install immediately whenever a newer version is available.
 */
export const UpdatePopup: React.FC = () => {
  const [state, setState] = useState<ForceUpdateState>(() => getUpdateState());

  useEffect(() => {
    const unsub = subscribeUpdateState(setState);

    const triggerCheck = () => {
      if (document.visibilityState === 'visible') {
        void runForceUpdateCheck({ manual: false });
      }
    };

    triggerCheck();
    const timer = window.setInterval(triggerCheck, CHECK_INTERVAL_MS);
    document.addEventListener('visibilitychange', triggerCheck);
    window.addEventListener('online', triggerCheck);

    return () => {
      unsub();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', triggerCheck);
      window.removeEventListener('online', triggerCheck);
    };
  }, []);

  if (state.phase !== 'downloading' && state.phase !== 'applying') {
    return null;
  }

  const pct = state.progress !== null ? Math.max(0, Math.min(100, state.progress)) : null;

  return (
    <div
      role="status"
      aria-live="assertive"
      className="fixed inset-0 z-[250] flex items-center justify-center bg-slate-950/70 px-6 backdrop-blur-sm"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-2xl dark:border-[#262a34] dark:bg-[#1b1e24]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0099FF]/12 text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
          <svg
            className="h-6 w-6 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeWidth="3"
            />
            <path
              d="M21 12a9 9 0 0 0-9-9"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-slate-100">
          {state.version ? `Updating to v${state.version}` : 'Installing update'}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {state.phase === 'applying'
            ? 'Applying the latest version now. The app will restart automatically…'
            : 'Downloading the latest version automatically. Please wait a moment…'}
        </p>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#262a34]">
          <div
            className="h-full rounded-full bg-[#0099FF] transition-all duration-150"
            style={{ width: `${pct ?? 100}%` }}
          />
        </div>
        {pct !== null && (
          <div className="mt-2 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
            {pct}%
          </div>
        )}
      </div>
    </div>
  );
};
