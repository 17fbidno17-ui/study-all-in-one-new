import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Cloud,
  Database,
  FolderTree,
  Gamepad2,
  LayoutGrid,
  LogOut,
  MonitorSmartphone,
  Moon,
  RefreshCw,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Terminal,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  getCloudSyncState,
  signOutDeveloperOnly,
  subscribeCloudSyncState,
  syncLocalProgressToCloud,
  type CloudSyncState,
} from '../lib/cloudSync';
import {
  fetchPublicUserStats,
  getInstalledPlatform,
  registerAccountIfNeeded,
  subscribePublicUserStats,
  syncInstalledDevicePresence,
  type PublicUserStats,
} from '../lib/userStats';
import {
  isClickSoundEnabled,
  isScrollSoundEnabled,
  playFocusSound,
  playSelectSound,
  setClickSoundEnabled,
  setScrollSoundEnabled,
  subscribeClickSoundEnabled,
  subscribeScrollSoundEnabled,
} from '../lib/uiSound';
import { useBackOverlay } from '../lib/backNavigation';
import { LoginPage } from './LoginPage';
import { UpdateCard } from './UpdateCard';

export type ThemeMode = 'system' | 'light' | 'dark';
export type UiMode = 'classic' | 'studio' | 'ps5' | 'aura' | 'lumia' | 'nokia2700' | 'nokia1100' | 'matrix';

interface DeveloperViewProps {
  themeMode: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  uiMode: UiMode;
  onChangeUiMode: (mode: UiMode) => void;
  totalAnswered: number;
  totalQuestions: number;
}

export const DeveloperView: React.FC<DeveloperViewProps> = ({
  themeMode,
  onChangeTheme,
  uiMode,
  onChangeUiMode,
  totalAnswered,
  totalQuestions,
}) => {
  const isOnline = useOnlineStatus();
  const [cloudState, setCloudState] = useState<CloudSyncState>(() => getCloudSyncState());

  const [showLogin, setShowLogin] = useState(false);
  useBackOverlay(showLogin, () => setShowLogin(false));
  const installedPlatform = getInstalledPlatform();
  const [userStats, setUserStats] = useState<PublicUserStats>({
    totalInstalledDevices: null,
    registeredUsers: null,
    activeDevices: null,
    updatedAt: null,
    loading: true,
    rulesRequired: false,
    error: null,
  });
  const [refreshingStats, setRefreshingStats] = useState(false);
  const [clickSoundEnabled, setClickEnabledState] = useState<boolean>(() =>
    isClickSoundEnabled()
  );
  const [scrollSoundEnabled, setScrollEnabledState] = useState<boolean>(() =>
    isScrollSoundEnabled()
  );

  useEffect(() => {
    return subscribeCloudSyncState(setCloudState);
  }, []);

  useEffect(() => {
    const unsubClick = subscribeClickSoundEnabled(setClickEnabledState);
    const unsubScroll = subscribeScrollSoundEnabled(setScrollEnabledState);
    return () => {
      unsubClick();
      unsubScroll();
    };
  }, []);

  useEffect(() => {
    void syncInstalledDevicePresence(true);
    return subscribePublicUserStats(setUserStats);
  }, []);

  useEffect(() => {
    if (cloudState.user) {
      void registerAccountIfNeeded(cloudState.user);
    }
  }, [cloudState.user]);

  const handleRefreshStats = async () => {
    setRefreshingStats(true);
    try {
      await syncInstalledDevicePresence(true);
      if (cloudState.user) {
        await registerAccountIfNeeded(cloudState.user);
      }
      const latest = await fetchPublicUserStats();
      setUserStats(latest);
    } finally {
      setRefreshingStats(false);
    }
  };

  const uiOptions: {
    id: UiMode;
    name: string;
    badge: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'classic',
      name: 'Classic Explorer',
      badge: 'Original UI',
      description:
        'PC folder & numbered file list order with Azure top/bottom navigation bars.',
      icon: FolderTree,
    },
    {
      id: 'studio',
      name: 'Atelier Studio',
      badge: 'Workbench UI',
      description:
        'Split-pane workbench, docked command rail, quick jump (⌘K), editorial serif & grid.',
      icon: LayoutGrid,
    },
    {
      id: 'ps5',
      name: 'PS5 Horizon',
      badge: 'Console Sliding UI',
      description:
        'PlayStation 5 style sliding tile carousel, ambient hero spotlight & circular subject orbs.',
      icon: Gamepad2,
    },
    {
      id: 'aura',
      name: 'Aura Glass',
      badge: 'Liquid Glass UI',
      description:
        'Ethereal pastel aurora, liquid glass refraction, glowing orb bento dashboard & floating pill dock injected everywhere.',
      icon: Sparkles,
    },
    {
      id: 'lumia',
      name: 'Nokia Lumia',
      badge: 'Metro Live Tiles',
      description:
        'Windows Phone 8.1 flat live tiles, pure OLED black/white canvas, 0px sharp corners, lowercase panorama headers & circular app bar.',
      icon: Square,
    },
    {
      id: 'nokia2700',
      name: 'Nokia 2700 Classic',
      badge: 'Series 40 UI',
      description:
        'Retro Nokia S40 3x3 icon menu, active standby clock & signal bar, blue highlight strips, and 3-softkey bar.',
      icon: Smartphone,
    },
    {
      id: 'nokia1100',
      name: 'Nokia 1100',
      badge: 'Monochrome LCD',
      description:
        '2003 FSTN classic monochrome silver-grey daylight / night backlit LCD, single-item Menu Cycler, block progress gauge, and classic 1-0 keypad deck.',
      icon: Smartphone,
    },
    {
      id: 'matrix',
      name: 'The Matrix',
      badge: 'Digital Rain UI',
      description:
        'Animated digital rain canvas, deep obsidian terminal surfaces, phosphor emerald green highlights, and full Construct navigation.',
      icon: Terminal,
    },
  ];

  const accentGradient =
    uiMode === 'studio'
      ? 'from-[#047857] to-[#0d9488]'
      : uiMode === 'ps5'
        ? 'from-[#0050b3] to-[#00a2ff]'
        : uiMode === 'aura'
          ? 'from-[#f1724d] to-[#c984d8]'
          : uiMode === 'lumia'
            ? 'from-[#1ba1e2] to-[#0050ef]'
            : uiMode === 'nokia2700'
              ? 'from-[#124191] to-[#1e64c8]'
              : uiMode === 'nokia1100'
                ? 'from-[#272a25] to-[#5a5e57]'
                : uiMode === 'matrix'
                  ? 'from-[#045d23] to-[#00b831]'
                  : 'from-[#0099FF] to-[#12B7F5]';

  const avatarBg =
    uiMode === 'studio'
      ? 'bg-[#047857]'
      : uiMode === 'ps5'
        ? 'bg-[#0070d1]'
        : uiMode === 'aura'
          ? 'aura-orb'
          : uiMode === 'lumia'
            ? 'bg-[#1ba1e2]'
            : uiMode === 'nokia2700'
              ? 'bg-[#124191]'
              : uiMode === 'nokia1100'
                ? 'bg-[#272a25]'
                : uiMode === 'matrix'
                  ? 'bg-[#057a2e]'
                  : 'bg-[#0099FF]';

  const activeModeLabel =
    uiMode === 'studio'
      ? 'Atelier Studio'
      : uiMode === 'ps5'
        ? 'PS5 Horizon'
        : uiMode === 'aura'
          ? 'Aura Glass'
          : uiMode === 'lumia'
            ? 'Nokia Lumia'
            : uiMode === 'nokia2700'
              ? 'Nokia 2700 Classic'
              : uiMode === 'nokia1100'
                ? 'Nokia 1100'
                : uiMode === 'matrix'
                  ? 'The Matrix'
                  : 'Classic Explorer';

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:py-8">
      {/* Development Status Notice (Bangla) */}
      <div
        className={`mb-5 flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium ${
          uiMode === 'studio'
            ? 'border-[#047857]/25 bg-[#047857]/[0.06] text-slate-800 dark:border-[#10b981]/30 dark:bg-[#10b981]/10 dark:text-slate-100'
            : uiMode === 'aura'
              ? 'border-[#f1724d]/25 bg-[#f1724d]/[0.07] text-slate-800 dark:border-[#ff9a7a]/30 dark:bg-[#f1724d]/12 dark:text-slate-100'
              : uiMode === 'nokia2700'
                ? 'border-[#124191]/25 bg-[#124191]/[0.06] text-slate-800 dark:border-[#3b82f6]/30 dark:bg-[#2563eb]/12 dark:text-slate-100'
                : uiMode === 'nokia1100'
                  ? 'border-[#272a25]/45 bg-[#b8bcb5]/75 text-[#171916] dark:border-[#6d726b]/55 dark:bg-[#222522] dark:text-[#d9dcd7]'
                  : uiMode === 'matrix'
                    ? 'border-[#057a2e]/30 bg-[#057a2e]/10 text-[#072610] dark:border-[#00ff41]/30 dark:bg-[#00ff41]/10 dark:text-[#dcffe3]'
                    : 'border-[#0099FF]/25 bg-[#0099FF]/[0.06] text-slate-800 dark:border-[#38BDF8]/30 dark:bg-[#38BDF8]/10 dark:text-slate-100'
        }`}
      >
        <Sparkles
          className={`h-4 w-4 shrink-0 ${
            uiMode === 'studio'
              ? 'text-[#047857] dark:text-[#34d399]'
              : uiMode === 'aura'
                ? 'text-[#d95b3d] dark:text-[#ff9a7a]'
                : uiMode === 'nokia2700'
                  ? 'text-[#124191] dark:text-[#60a5fa]'
                  : uiMode === 'nokia1100'
                    ? 'text-[#171916] dark:text-[#d9dcd7]'
                    : uiMode === 'matrix'
                      ? 'text-[#057a2e] dark:text-[#00ff41]'
                      : 'text-[#0099FF] dark:text-[#38BDF8]'
          }`}
        />
        <p className="min-w-0 leading-relaxed">
          এখনো ডেভেলপের কাজ চলছে, ধীরে ধীরে সবকিছু অ্যাড হবে। অনুগ্রহ করে সাথেই থাকুন।
        </p>
      </div>

      {/* Settings Profile Header Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-[#262a34] dark:bg-[#1b1e24]">
        <div className={`h-24 bg-gradient-to-r ${accentGradient}`} />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div
                className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white text-2xl font-bold text-white dark:border-[#1b1e24] ${avatarBg}`}
              >
                SH
              </div>
              <div className="pb-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Settings
                </p>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-slate-100">
                  Shahariar Hasan Shaon
                </h1>
              </div>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400">
              Study · English, Bangla, Math &amp; Mental Ability
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-[#262a34] dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-slate-100">Contact (WhatsApp):</span>
            <a
              href="https://wa.me/8801571056139"
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold hover:underline ${
                uiMode === 'studio'
                  ? 'text-[#047857] dark:text-[#34d399]'
                  : 'text-[#0099FF] dark:text-[#38BDF8]'
              }`}
            >
              01571056139
            </a>
          </div>
        </div>
      </div>

      {/* Individual Click & Scroll Sound Effects ON/OFF Controls */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-[#262a34] dark:bg-[#1b1e24]">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              clickSoundEnabled || scrollSoundEnabled
                ? 'bg-[#0099FF]/12 text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                : 'bg-slate-100 text-slate-500 dark:bg-[#262a34] dark:text-slate-400'
            }`}
          >
            {clickSoundEnabled || scrollSoundEnabled ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <VolumeX className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              UI Sound Effects
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              PS5 clicking &amp; scrolling sounds across all UI themes
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Individual Clicking Sound ON/OFF */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#f5f6fa]/75 px-4 py-3 dark:border-[#262a34] dark:bg-[#111318]">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Click Sound
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Buttons, tabs &amp; navigation
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={clickSoundEnabled}
              data-no-sound="true"
              onClick={() => {
                const next = !clickSoundEnabled;
                setClickSoundEnabled(next);
                setClickEnabledState(next);
                if (next) {
                  playSelectSound(uiMode, true);
                }
              }}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                clickSoundEnabled
                  ? uiMode === 'studio'
                    ? 'bg-[#047857] text-white'
                    : uiMode === 'aura'
                      ? 'bg-[#f1724d] text-white'
                      : uiMode === 'lumia'
                        ? 'bg-[#1ba1e2] text-white'
                        : uiMode === 'nokia2700'
                          ? 'bg-[#124191] text-white'
                          : uiMode === 'nokia1100'
                            ? 'bg-[#171916] text-[#c4c8c0] dark:bg-[#d9dcd7] dark:text-[#121412]'
                            : uiMode === 'matrix'
                              ? 'bg-[#057a2e] text-white dark:bg-[#00ff41] dark:text-[#020803]'
                              : 'bg-[#0099FF] text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-[#262a34] dark:text-slate-300'
              }`}
            >
              {clickSoundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>OFF</span>
                </>
              )}
            </button>
          </div>

          {/* Individual Scrolling Sound ON/OFF */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#f5f6fa]/75 px-4 py-3 dark:border-[#262a34] dark:bg-[#111318]">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Scroll Sound
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Scrolling &amp; carousel slide
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={scrollSoundEnabled}
              data-no-sound="true"
              onClick={() => {
                const next = !scrollSoundEnabled;
                setScrollSoundEnabled(next);
                setScrollEnabledState(next);
                if (next) {
                  playFocusSound(uiMode, true);
                }
              }}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold transition-colors ${
                scrollSoundEnabled
                  ? uiMode === 'studio'
                    ? 'bg-[#047857] text-white'
                    : uiMode === 'aura'
                      ? 'bg-[#f1724d] text-white'
                      : uiMode === 'lumia'
                        ? 'bg-[#1ba1e2] text-white'
                        : uiMode === 'nokia2700'
                          ? 'bg-[#124191] text-white'
                          : uiMode === 'nokia1100'
                            ? 'bg-[#171916] text-[#c4c8c0] dark:bg-[#d9dcd7] dark:text-[#121412]'
                            : uiMode === 'matrix'
                              ? 'bg-[#057a2e] text-white dark:bg-[#00ff41] dark:text-[#020803]'
                              : 'bg-[#0099FF] text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-[#262a34] dark:text-slate-300'
              }`}
            >
              {scrollSoundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>ON</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>OFF</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Live Installed, Registered & Active Devices Card (visible to everyone) */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-[#262a34] dark:bg-[#1b1e24]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                uiMode === 'studio'
                  ? 'bg-[#047857]/10 text-[#047857] dark:bg-[#10b981]/15 dark:text-[#34d399]'
                  : uiMode === 'aura'
                    ? 'bg-[#f1724d]/10 text-[#d95b3d] dark:bg-[#f1724d]/15 dark:text-[#ff9a7a]'
                    : uiMode === 'nokia2700'
                      ? 'bg-[#124191]/10 text-[#124191] dark:bg-[#3b82f6]/15 dark:text-[#60a5fa]'
                      : uiMode === 'nokia1100'
                        ? 'bg-[#171916]/12 text-[#171916] dark:bg-[#6d726b]/25 dark:text-[#d9dcd7]'
                        : uiMode === 'matrix'
                          ? 'bg-[#057a2e]/12 text-[#057a2e] dark:bg-[#00ff41]/15 dark:text-[#00ff41]'
                          : 'bg-[#0099FF]/10 text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
              }`}
            >
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Installed &amp; Active Devices
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Counts installed app devices only (Android, iOS &amp; installed app). Regular web visits are excluded.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={refreshingStats || !isOnline}
            onClick={() => void handleRefreshStats()}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#313644] dark:bg-[#111318] dark:text-slate-200 dark:hover:bg-[#262a34]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshingStats ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#f5f6fa]/75 p-4 dark:border-[#262a34] dark:bg-[#111318]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0099FF]/12 text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Total Installed Devices
              </div>
              <div className="mt-0.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {userStats.loading
                  ? '—'
                  : userStats.totalInstalledDevices !== null
                    ? userStats.totalInstalledDevices.toLocaleString()
                    : '—'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                App installed on phones
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#f5f6fa]/75 p-4 dark:border-[#262a34] dark:bg-[#111318]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <UserCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Total Registered Devices
              </div>
              <div className="mt-0.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {userStats.loading
                  ? '—'
                  : userStats.registeredUsers !== null
                    ? userStats.registeredUsers.toLocaleString()
                    : '—'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Signed-in accounts
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-[#f5f6fa]/75 p-4 dark:border-[#262a34] dark:bg-[#111318]">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/12 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
              <Activity className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Total Active Devices
              </div>
              <div className="mt-0.5 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {userStats.loading
                  ? '—'
                  : userStats.activeDevices !== null
                    ? userStats.activeDevices.toLocaleString()
                    : '—'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Active right now
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            {installedPlatform
              ? `This device: Installed App (${installedPlatform.toUpperCase()})`
              : 'This session: Web Browser (not counted as installed)'}
          </span>
          {userStats.updatedAt && !userStats.error && (
            <span>Last updated: {new Date(userStats.updatedAt).toLocaleTimeString()}</span>
          )}
        </div>

        {userStats.error && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="min-w-0 break-words leading-relaxed">
              {userStats.rulesRequired
                ? 'Live counts need the updated firestore.rules deployed to your Firebase project (study-all-in-one).'
                : !isOnline
                  ? 'Offline · reconnect to load live device counts.'
                  : userStats.error}
            </span>
          </div>
        )}
      </div>

      {/* Google Account & Cloud Backup Card (Developer tab only) */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-[#262a34] dark:bg-[#1b1e24]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                uiMode === 'studio'
                  ? 'bg-[#047857]/10 text-[#047857] dark:bg-[#10b981]/15 dark:text-[#34d399]'
                  : uiMode === 'aura'
                    ? 'bg-[#f1724d]/10 text-[#d95b3d] dark:bg-[#f1724d]/15 dark:text-[#ff9a7a]'
                    : uiMode === 'nokia2700'
                      ? 'bg-[#124191]/10 text-[#124191] dark:bg-[#3b82f6]/15 dark:text-[#60a5fa]'
                      : uiMode === 'nokia1100'
                        ? 'bg-[#171916]/12 text-[#171916] dark:bg-[#6d726b]/25 dark:text-[#d9dcd7]'
                        : uiMode === 'matrix'
                          ? 'bg-[#057a2e]/12 text-[#057a2e] dark:bg-[#00ff41]/15 dark:text-[#00ff41]'
                          : 'bg-[#0099FF]/10 text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
              }`}
            >
              <Cloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Cloud Backup
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {cloudState.user
                  ? 'Your answered questions, completed tests, scores, and settings sync silently in the background.'
                  : 'Optional: Log in to back up your progress to the cloud and restore it after reinstalling. Offline mode continues to work normally.'}
              </p>
            </div>
          </div>

          {!cloudState.user && (
            <button
              type="button"
              onClick={() => setShowLogin(true)}
              className="min-h-[42px] shrink-0 rounded-xl bg-[#0099FF] px-5 py-2 text-sm font-semibold text-white"
            >
              Log in / Sign up
            </button>
          )}
        </div>

        {showLogin && !cloudState.user && (
          <LoginPage cloudState={cloudState} onClose={() => setShowLogin(false)} />
        )}

        {cloudState.user && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-[#f5f6fa]/75 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-[#262a34] dark:bg-[#111318]">
            <div className="flex min-w-0 items-center gap-3">
              {cloudState.user.photoURL ? (
                <img
                  src={cloudState.user.photoURL}
                  alt={cloudState.user.displayName || 'User'}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 shrink-0 rounded-full object-cover border border-slate-200 dark:border-[#313644]"
                />
              ) : (
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${avatarBg}`}
                >
                  {(cloudState.user.displayName || cloudState.user.email || 'U')
                    .slice(0, 1)
                    .toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {cloudState.user.displayName || 'My account'}
                </div>
                <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {cloudState.user.email || cloudState.user.uid}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {cloudState.syncing
                    ? 'Syncing with cloud…'
                    : cloudState.lastRestoredAt
                      ? `Restored ${cloudState.restoredKeyCount} saved items · ${new Date(
                          cloudState.lastRestoredAt
                        ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : cloudState.lastSyncedAt
                        ? `Last synced · ${new Date(cloudState.lastSyncedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}`
                        : isOnline
                          ? 'Cloud sync active'
                          : 'Offline · changes will sync when online'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={cloudState.busy || cloudState.syncing || !isOnline}
                onClick={() => void syncLocalProgressToCloud(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#313644] dark:bg-[#1b1e24] dark:text-slate-200 dark:hover:bg-[#262a34]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${cloudState.syncing ? 'animate-spin' : ''}`} />
                <span>Sync Now</span>
              </button>
              <button
                type="button"
                disabled={cloudState.busy}
                onClick={() => void signOutDeveloperOnly()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{cloudState.busy ? 'Signing out…' : 'Sign out'}</span>
              </button>
            </div>
          </div>
        )}

        {cloudState.error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2.5 rounded-xl border border-rose-300/80 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span className="min-w-0 break-words leading-relaxed">{cloudState.error}</span>
          </div>
        )}
      </div>

      <UpdateCard />

      {/* Interface Layout Switcher Card */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-[#262a34] dark:bg-[#1b1e24]">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Interface Layout (UI Mode)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Switch anytime between Classic Explorer, Atelier Studio, PS5 Horizon, Aura Glass, Nokia Lumia, Nokia 2700 Classic, Nokia 1100, and The Matrix. All study progress stays synced.
            </p>
          </div>
          <span
            className={`mt-1 self-start text-xs font-semibold sm:mt-0 sm:self-auto ${
              uiMode === 'studio'
                ? 'text-[#047857] dark:text-[#34d399]'
                : uiMode === 'ps5'
                  ? 'text-[#0070d1] dark:text-[#38BDF8]'
                  : uiMode === 'aura'
                    ? 'text-[#d95b3d] dark:text-[#ff9a7a]'
                    : uiMode === 'lumia'
                      ? 'text-[#1ba1e2] dark:text-[#38bdf8]'
                      : uiMode === 'nokia2700'
                        ? 'text-[#124191] dark:text-[#60a5fa]'
                        : uiMode === 'nokia1100'
                          ? 'text-[#272a25] dark:text-[#d9dcd7]'
                          : uiMode === 'matrix'
                            ? 'text-[#057a2e] dark:text-[#00ff41]'
                            : 'text-[#0099FF] dark:text-[#38BDF8]'
            }`}
          >
            Active: {activeModeLabel}
          </span>
        </div>

        <div
          className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3"
          role="radiogroup"
          aria-label="Interface UI mode"
        >
          {uiOptions.map((opt) => {
            const Icon = opt.icon;
            const active = uiMode === opt.id;
            const activeAccent =
              opt.id === 'studio'
                ? 'border-[#047857] bg-[#047857]/[0.06] dark:border-[#34d399] dark:bg-[#10b981]/[0.1]'
                : opt.id === 'ps5'
                  ? 'border-[#0070d1] bg-[#0070d1]/[0.07] dark:border-[#00a2ff] dark:bg-[#00a2ff]/[0.12]'
                  : opt.id === 'aura'
                    ? 'border-[#f1724d] bg-[#f1724d]/[0.08] dark:border-[#ff9a7a] dark:bg-[#f1724d]/[0.14]'
                    : opt.id === 'lumia'
                      ? 'border-[#1ba1e2] bg-[#1ba1e2]/[0.09] dark:border-[#1ba1e2] dark:bg-[#1ba1e2]/[0.16]'
                      : opt.id === 'nokia2700'
                        ? 'border-[#124191] bg-[#124191]/[0.08] dark:border-[#60a5fa] dark:bg-[#2563eb]/[0.16]'
                        : opt.id === 'nokia1100'
                          ? 'border-[#272a25] bg-[#c4c8c0]/55 dark:border-[#6d726b] dark:bg-[#181a18]'
                          : opt.id === 'matrix'
                            ? 'border-[#057a2e] bg-[#057a2e]/10 dark:border-[#00ff41] dark:bg-[#00ff41]/12'
                            : 'border-[#0099FF] bg-[#0099FF]/[0.06] dark:border-[#38BDF8] dark:bg-[#38BDF8]/[0.1]';
            const iconBg =
              opt.id === 'studio'
                ? active
                  ? 'bg-[#047857] text-white dark:bg-[#059669]'
                  : 'bg-slate-100 text-slate-600 dark:bg-[#262a34] dark:text-slate-300'
                : opt.id === 'ps5'
                  ? active
                    ? 'bg-[#0070d1] text-white dark:bg-[#00a2ff]'
                    : 'bg-slate-100 text-slate-600 dark:bg-[#262a34] dark:text-slate-300'
                  : opt.id === 'aura'
                    ? active
                      ? 'aura-orb text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-[#262a34] dark:text-slate-300'
                    : opt.id === 'lumia'
                      ? active
                        ? 'bg-[#1ba1e2] text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-[#262a34] dark:text-slate-300'
                      : opt.id === 'nokia2700'
                        ? active
                          ? 'bg-[#124191] text-white dark:bg-[#2563eb]'
                          : 'bg-slate-100 text-slate-600 dark:bg-[#262a34] dark:text-slate-300'
                        : opt.id === 'nokia1100'
                          ? active
                            ? 'bg-[#171916] text-[#c4c8c0] dark:bg-[#d9dcd7] dark:text-[#121412]'
                            : 'bg-slate-100 text-slate-600 dark:bg-[#262a34] dark:text-slate-300'
                          : opt.id === 'matrix'
                            ? active
                              ? 'bg-[#057a2e] text-white dark:bg-[#00ff41] dark:text-[#020803]'
                              : 'bg-slate-100 text-slate-600 dark:bg-[#262a34] dark:text-slate-300'
                            : active
                              ? 'bg-[#0099FF] text-white'
                              : 'bg-slate-100 text-slate-600 dark:bg-[#262a34] dark:text-slate-300';

            return (
              <div
                key={opt.id}
                role="radio"
                tabIndex={0}
                aria-checked={active}
                data-no-sound="true"
                onClick={() => {
                  onChangeUiMode(opt.id);
                  if (clickSoundEnabled) playSelectSound(opt.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onChangeUiMode(opt.id);
                    if (clickSoundEnabled) playSelectSound(opt.id);
                  }
                }}
                className={`flex min-h-[104px] cursor-pointer items-start gap-3.5 rounded-xl border p-4 text-left transition-all ${
                  active
                    ? activeAccent
                    : 'border-slate-200/80 bg-[#f5f6fa]/70 hover:border-slate-300 dark:border-[#262a34] dark:bg-[#111318] dark:hover:border-slate-600'
                }`}
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {opt.name}
                    </span>
                    {active && (
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          opt.id === 'studio'
                            ? 'text-[#047857] dark:text-[#34d399]'
                            : opt.id === 'ps5'
                              ? 'text-[#0070d1] dark:text-[#00a2ff]'
                              : opt.id === 'aura'
                                ? 'text-[#f1724d] dark:text-[#ff9a7a]'
                                : opt.id === 'lumia'
                                  ? 'text-[#1ba1e2] dark:text-[#38bdf8]'
                                  : opt.id === 'nokia2700'
                                    ? 'text-[#124191] dark:text-[#60a5fa]'
                                    : opt.id === 'nokia1100'
                                      ? 'text-[#272a25] dark:text-[#d9dcd7]'
                                      : opt.id === 'matrix'
                                        ? 'text-[#057a2e] dark:text-[#00ff41]'
                                        : 'text-[#0099FF] dark:text-[#38BDF8]'
                        }`}
                      />
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {opt.badge}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {opt.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grouped Settings Rows */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100 dark:border-[#262a34] dark:bg-[#1b1e24] dark:divide-[#262a34]">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0099FF]/10 text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Local Device Storage
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isOnline ? 'Connected · Saved locally' : 'Offline mode · Saved locally'}
              </div>
            </div>
          </div>
          <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {totalAnswered}/{totalQuestions}
          </div>
        </div>

        <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Appearance
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Switch between System, Light, and Dark themes
            </div>
          </div>

          <div
            className="inline-flex items-center gap-1 rounded-xl bg-[#f5f6fa] p-1 dark:bg-[#111318] self-start sm:self-auto"
            role="group"
            aria-label="Theme preference"
          >
            {(
              [
                { id: 'system', label: 'System', icon: MonitorSmartphone },
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = themeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTheme(opt.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? uiMode === 'studio'
                        ? 'bg-white text-[#047857] shadow-xs dark:bg-[#262a34] dark:text-[#34d399]'
                        : uiMode === 'aura'
                          ? 'bg-white text-[#d95b3d] shadow-xs dark:bg-[#262a34] dark:text-[#ff9a7a]'
                          : uiMode === 'lumia'
                            ? 'bg-[#1ba1e2] text-white'
                            : uiMode === 'nokia2700'
                              ? 'bg-[#124191] text-white dark:bg-[#2563eb]'
                              : uiMode === 'nokia1100'
                                ? 'bg-[#171916] text-[#c4c8c0] dark:bg-[#d9dcd7] dark:text-[#121412]'
                                : uiMode === 'matrix'
                                  ? 'bg-[#057a2e] text-white dark:bg-[#00ff41] dark:text-[#020803]'
                                  : 'bg-white text-[#0099FF] shadow-xs dark:bg-[#262a34] dark:text-[#38BDF8]'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
