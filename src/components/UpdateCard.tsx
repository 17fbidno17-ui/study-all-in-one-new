import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  CURRENT,
  getUpdateState,
  runForceUpdateCheck,
  subscribeUpdateState,
  type ForceUpdateState,
} from '../lib/liveUpdate';

export const UpdateCard: React.FC = () => {
  const [state, setState] = useState<ForceUpdateState>(() => getUpdateState());

  useEffect(() => {
    return subscribeUpdateState(setState);
  }, []);

  const busy =
    state.phase === 'checking' ||
    state.phase === 'downloading' ||
    state.phase === 'applying';

  const checkAndInstall = async () => {
    await runForceUpdateCheck({ manual: true });
  };

  return (
    <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-[#262a34] dark:bg-[#1b1e24]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            App update
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Current version: {CURRENT || 'web/latest'} · Force auto-update is on (updates install automatically without asking).
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void checkAndInstall()}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#0099FF] px-4 py-2 text-xs font-semibold text-white transition-opacity disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
          <span>{busy ? 'Updating…' : 'Check & install now'}</span>
        </button>
      </div>

      {state.progress !== null && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#262a34]">
          <div
            className="h-full rounded-full bg-[#0099FF] transition-all duration-150"
            style={{ width: `${state.progress}%` }}
          />
        </div>
      )}

      {state.message && (
        <p aria-live="polite" className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
          {state.message}
        </p>
      )}
    </div>
  );
};
