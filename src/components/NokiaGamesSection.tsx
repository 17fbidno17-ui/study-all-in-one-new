import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Gamepad2,
  Monitor,
  Moon,
  Play,
  Sparkles,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { isClickSoundEnabled } from '../lib/uiSound';
import {
  ArcadeStyle,
  NokiaGameId,
  SCORE_STORAGE_KEYS,
  getArcadePalette,
  readArcadeStyle,
  readStoredInt,
  saveArcadeStyle,
} from './nokia-games/arcadeShared';
import { NokiaSnakeGame, NokiaWallBreakerGame } from './nokia-games/SnakeAndBreakerGames';
import { NokiaSpaceImpactGame } from './nokia-games/SpaceImpactGame';
import { NokiaBounceGame } from './nokia-games/BounceGame';
import { NokiaRapidRollGame } from './nokia-games/RapidRollGame';
import {
  NokiaBantumiGame,
  NokiaBlockDropGame,
  NokiaPairsGame,
} from './nokia-games/ClassicTableGames';

export type { ArcadeStyle, NokiaGameId };

interface NokiaGamesSectionProps {
  selectedGame: NokiaGameId | null;
  onSelectGame: (game: NokiaGameId | null) => void;
  isDarkActive: boolean;
  onToggleTheme: () => void;
}

type LobbyCategory = 'all' | 'action' | 'platform' | 'puzzle';

interface NokiaGameCatalogItem {
  id: NokiaGameId;
  title: string;
  category: Exclude<LobbyCategory, 'all'>;
  featuresLine: string;
  description: string;
  ctaLabel: string;
  ctaClass: string;
  scoreClass: string;
  borderHoverClass: string;
}

const NOKIA_GAME_CATALOG: NokiaGameCatalogItem[] = [
  {
    id: 'snake',
    title: 'Nokia Snake II',
    category: 'action',
    featuresLine: '4 Speeds · 4 Mazes · Critters & Trim Orbs',
    description:
      'Classic Solid Walls, Wrap-Around, or Maze obstacle runs with Auto Speed-Up, streak multipliers, and survival stats.',
    ctaLabel: 'Play Snake',
    ctaClass: 'bg-emerald-600 hover:bg-emerald-700',
    scoreClass: 'text-emerald-700 dark:text-emerald-400',
    borderHoverClass: 'hover:border-emerald-500/60',
  },
  {
    id: 'space-impact',
    title: 'Space Impact',
    category: 'action',
    featuresLine: 'Sector Bosses · Spread & Missiles · Mega Bombs',
    description:
      'Side-scrolling alien shooter with 3 difficulty modes, Triple Spread plasma, heavy missiles, shields, and Sector Dreadnoughts.',
    ctaLabel: 'Play Space Impact',
    ctaClass: 'bg-sky-600 hover:bg-sky-700',
    scoreClass: 'text-sky-700 dark:text-sky-400',
    borderHoverClass: 'hover:border-sky-500/60',
  },
  {
    id: 'wall-breaker',
    title: 'Wall Breaker',
    category: 'action',
    featuresLine: '6 Stages · TNT & Steel · 6 Power Capsules',
    description:
      'Chain-detonate TNT bricks and wield Multi-Ball, Twin Lasers, Fireball pierce, Wide Paddle, and Serve control.',
    ctaLabel: 'Play Wall Breaker',
    ctaClass: 'bg-amber-600 hover:bg-amber-700',
    scoreClass: 'text-amber-600 dark:text-amber-400',
    borderHoverClass: 'hover:border-amber-500/60',
  },
  {
    id: 'bounce',
    title: 'Bounce',
    category: 'platform',
    featuresLine: '4 Levels · Big/Small Morph · Hoops & Springs',
    description:
      'Roll and bounce across canyons, collect Golden Hoops to unlock exit gates, float in water pools, and dodge moving thorns.',
    ctaLabel: 'Play Bounce',
    ctaClass: 'bg-rose-600 hover:bg-rose-700',
    scoreClass: 'text-rose-600 dark:text-rose-400',
    borderHoverClass: 'hover:border-rose-500/60',
  },
  {
    id: 'rapid-roll',
    title: 'Rapid Roll',
    category: 'platform',
    featuresLine: 'Classic & Turbo · Conveyors · Fragile Ledges',
    description:
      'Endless vertical drop survival dodging spiked ceilings, crumbling platforms, and trap ledges while grabbing slow feathers.',
    ctaLabel: 'Play Rapid Roll',
    ctaClass: 'bg-indigo-600 hover:bg-indigo-700',
    scoreClass: 'text-indigo-600 dark:text-indigo-400',
    borderHoverClass: 'hover:border-indigo-500/60',
  },
  {
    id: 'bantumi',
    title: 'Bantumi',
    category: 'puzzle',
    featuresLine: '3 AI Levels · 2-Player · Extra Turns & Captures',
    description:
      'Nokia 3310 tactical bean-sowing board game with animated pit distribution, opposite pit captures, and local AI.',
    ctaLabel: 'Play Bantumi',
    ctaClass: 'bg-teal-600 hover:bg-teal-700',
    scoreClass: 'text-teal-700 dark:text-teal-400',
    borderHoverClass: 'hover:border-teal-500/60',
  },
  {
    id: 'pairs',
    title: 'Pairs II',
    category: 'puzzle',
    featuresLine: '4x3 / 4x4 / 6x4 · Timed & Relaxed · Peek Power',
    description:
      'Flip classic Nokia glyph tiles to chain consecutive pair streaks, beat the sprint clock, or play relaxed moves.',
    ctaLabel: 'Play Pairs II',
    ctaClass: 'bg-violet-600 hover:bg-violet-700',
    scoreClass: 'text-violet-600 dark:text-violet-400',
    borderHoverClass: 'hover:border-violet-500/60',
  },
  {
    id: 'block-drop',
    title: 'Block Stack',
    category: 'puzzle',
    featuresLine: 'Ghost Guide · Hold Swap · 10 Speed Levels',
    description:
      'Classic falling tetromino puzzle with wall kicks, piece holding, ghost drop guide, hard drop, and 4-line bonuses.',
    ctaLabel: 'Play Block Stack',
    ctaClass: 'bg-cyan-600 hover:bg-cyan-700',
    scoreClass: 'text-cyan-700 dark:text-cyan-400',
    borderHoverClass: 'hover:border-cyan-500/60',
  },
];

const ArcadeStyleSwitcher: React.FC<{
  styleMode: ArcadeStyle;
  onChange: (style: ArcadeStyle) => void;
}> = ({ styleMode, onChange }) => (
  <div
    role="group"
    aria-label="Arcade display style"
    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
  >
    <button
      type="button"
      data-no-sound="true"
      onClick={() => onChange('retro')}
      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
        styleMode === 'retro'
          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
      }`}
    >
      <Monitor className="h-3.5 w-3.5" />
      <span>Retro</span>
    </button>
    <button
      type="button"
      data-no-sound="true"
      onClick={() => onChange('digital')}
      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
        styleMode === 'digital'
          ? 'bg-emerald-600 text-white shadow-xs dark:bg-emerald-500 dark:text-slate-950'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
      }`}
    >
      <Sparkles className="h-3.5 w-3.5" />
      <span>Digital</span>
    </button>
  </div>
);

const GamePreviewGraphic: React.FC<{
  gameId: NokiaGameId;
  styleMode: ArcadeStyle;
  retroPal: ReturnType<typeof getArcadePalette>;
}> = ({ gameId, styleMode, retroPal }) => {
  const isDigital = styleMode === 'digital';

  switch (gameId) {
    case 'snake':
      return (
        <svg viewBox="0 0 220 84" className="h-full w-full max-w-[240px]" aria-hidden="true">
          <rect
            x="3"
            y="3"
            width="214"
            height="78"
            rx={isDigital ? 6 : 0}
            fill="none"
            stroke={isDigital ? '#38bdf8' : retroPal.ink}
            strokeWidth="2.5"
          />
          <rect
            x="32"
            y="14"
            width="26"
            height="6"
            rx={isDigital ? 2 : 0}
            fill={isDigital ? '#475569' : retroPal.inkSoft}
          />
          {[
            [34, 52],
            [48, 52],
            [62, 52],
            [76, 52],
            [76, 38],
            [90, 38],
            [104, 38],
            [118, 38],
            [132, 38],
          ].map(([sx, sy], i, arr) => {
            const isHead = i === arr.length - 1;
            return (
              <rect
                key={i}
                x={sx}
                y={sy}
                width="11"
                height="11"
                rx={isDigital ? 3.5 : 0}
                fill={
                  isDigital
                    ? isHead
                      ? '#34d399'
                      : '#10b981'
                    : isHead
                      ? retroPal.head
                      : retroPal.ink
                }
              />
            );
          })}
          {isDigital ? (
            <>
              <circle cx="170" cy="43" r="6" fill="#fbbf24" />
              <circle cx="186" cy="22" r="4.5" fill="#fb7185" />
            </>
          ) : (
            <>
              <rect x="168" y="37" width="4" height="4" fill={retroPal.food} />
              <rect x="164" y="41" width="4" height="4" fill={retroPal.food} />
              <rect x="172" y="41" width="4" height="4" fill={retroPal.food} />
              <rect x="168" y="45" width="4" height="4" fill={retroPal.food} />
            </>
          )}
        </svg>
      );

    case 'wall-breaker':
      return (
        <svg viewBox="0 0 220 84" className="h-full w-full max-w-[240px]" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((c) => (
            <React.Fragment key={c}>
              <rect
                x={16 + c * 32}
                y="10"
                width="27"
                height="9"
                rx={isDigital ? 2.5 : 0}
                fill={
                  isDigital
                    ? c === 2 || c === 3
                      ? '#ef4444'
                      : '#f59e0b'
                    : retroPal.brick2
                }
              />
              {c !== 1 && (
                <rect
                  x={16 + c * 32}
                  y="23"
                  width="27"
                  height="9"
                  rx={isDigital ? 2.5 : 0}
                  fill={isDigital ? (c === 4 ? '#a855f7' : '#22c55e') : retroPal.brick1}
                />
              )}
            </React.Fragment>
          ))}
          <circle cx="104" cy="50" r="5" fill={isDigital ? '#fb923c' : retroPal.ball} />
          <rect x="83" y="36" width="3" height="9" fill={isDigital ? '#f43f5e' : retroPal.laser} />
          <rect x="133" y="36" width="3" height="9" fill={isDigital ? '#f43f5e' : retroPal.laser} />
          <rect
            x="78"
            y="68"
            width="64"
            height="8"
            rx={isDigital ? 4 : 0}
            fill={isDigital ? '#38bdf8' : retroPal.paddle}
          />
        </svg>
      );

    case 'space-impact':
      return (
        <svg viewBox="0 0 220 84" className="h-full w-full max-w-[240px]" aria-hidden="true">
          {/* Player fighter */}
          <polygon
            points="44,42 20,30 25,42 20,54"
            fill={isDigital ? '#34d399' : retroPal.head}
          />
          {/* Lasers */}
          <rect x="52" y="40" width="16" height="3" fill={isDigital ? '#38bdf8' : retroPal.ink} />
          <rect x="78" y="30" width="14" height="3" fill={isDigital ? '#f59e0b' : retroPal.ink} />
          {/* Enemies & Boss */}
          <polygon
            points="126,28 148,18 144,28 148,38"
            fill={isDigital ? '#38bdf8' : retroPal.inkSoft}
          />
          <rect
            x="166"
            y="18"
            width="34"
            height="48"
            rx={isDigital ? 4 : 0}
            fill={isDigital ? '#ef4444' : retroPal.brick3}
          />
          <rect
            x="156"
            y="34"
            width="12"
            height="16"
            fill={isDigital ? '#fde047' : retroPal.screenBg}
          />
        </svg>
      );

    case 'bounce':
      return (
        <svg viewBox="0 0 220 84" className="h-full w-full max-w-[240px]" aria-hidden="true">
          <rect
            x="10"
            y="64"
            width="200"
            height="12"
            fill={isDigital ? '#334155' : retroPal.ink}
          />
          <ellipse
            cx="134"
            cy="36"
            rx="8"
            ry="17"
            fill="none"
            stroke={isDigital ? '#fbbf24' : retroPal.head}
            strokeWidth="3.5"
          />
          <polygon
            points="84,64 90,50 96,64"
            fill={isDigital ? '#ef4444' : retroPal.head}
          />
          <polygon
            points="96,64 102,50 108,64"
            fill={isDigital ? '#ef4444' : retroPal.head}
          />
          <circle cx="52" cy="48" r="11" fill={isDigital ? '#ef4444' : retroPal.head} />
          <rect
            x="168"
            y="54"
            width="28"
            height="10"
            fill={isDigital ? '#f59e0b' : retroPal.brick2}
          />
        </svg>
      );

    case 'rapid-roll':
      return (
        <svg viewBox="0 0 220 84" className="h-full w-full max-w-[240px]" aria-hidden="true">
          {/* Top spikes */}
          {[16, 44, 72, 100, 128, 156, 184].map((x) => (
            <polygon
              key={x}
              points={`${x},2 ${x + 8},12 ${x + 16},2`}
              fill={isDigital ? '#ef4444' : retroPal.head}
            />
          ))}
          <rect x="26" y="32" width="58" height="9" fill={isDigital ? '#94a3b8' : retroPal.ink} />
          <rect x="118" y="48" width="66" height="9" fill={isDigital ? '#38bdf8' : retroPal.paddle} />
          <rect x="54" y="68" width="64" height="9" fill={isDigital ? '#22c55e' : retroPal.brick2} />
          <circle cx="148" cy="36" r="8" fill={isDigital ? '#38bdf8' : retroPal.head} />
          <circle cx="84" cy="22" r="5" fill={isDigital ? '#fbbf24' : retroPal.food} />
        </svg>
      );

    case 'bantumi':
      return (
        <svg viewBox="0 0 220 84" className="h-full w-full max-w-[240px]" aria-hidden="true">
          <rect
            x="10"
            y="14"
            width="26"
            height="56"
            rx="6"
            fill="none"
            stroke={isDigital ? '#fb7185' : retroPal.ink}
            strokeWidth="2.5"
          />
          <rect
            x="184"
            y="14"
            width="26"
            height="56"
            rx="6"
            fill="none"
            stroke={isDigital ? '#10b981' : retroPal.head}
            strokeWidth="2.5"
          />
          {[0, 1, 2, 3].map((i) => (
            <React.Fragment key={i}>
              <rect
                x={46 + i * 33}
                y="16"
                width="26"
                height="22"
                rx="5"
                fill="none"
                stroke={isDigital ? '#64748b' : retroPal.inkSoft}
                strokeWidth="2"
              />
              <rect
                x={46 + i * 33}
                y="46"
                width="26"
                height="22"
                rx="5"
                fill="none"
                stroke={isDigital ? '#34d399' : retroPal.ink}
                strokeWidth="2"
              />
            </React.Fragment>
          ))}
        </svg>
      );

    case 'pairs':
      return (
        <svg viewBox="0 0 220 84" className="h-full w-full max-w-[240px]" aria-hidden="true">
          {[0, 1, 2, 3].map((c) => (
            <React.Fragment key={c}>
              <rect
                x={24 + c * 46}
                y="10"
                width="34"
                height="28"
                rx={isDigital ? 5 : 1}
                fill={
                  c === 0 || c === 2
                    ? isDigital
                      ? '#10b981'
                      : retroPal.ink
                    : isDigital
                      ? '#1e293b'
                      : retroPal.brick1
                }
              />
              <rect
                x={24 + c * 46}
                y="46"
                width="34"
                height="28"
                rx={isDigital ? 5 : 1}
                fill={
                  c === 1
                    ? isDigital
                      ? '#a855f7'
                      : retroPal.head
                    : isDigital
                      ? '#1e293b'
                      : retroPal.brick1
                }
              />
            </React.Fragment>
          ))}
        </svg>
      );

    case 'block-drop':
      return (
        <svg viewBox="0 0 220 84" className="h-full w-full max-w-[240px]" aria-hidden="true">
          <rect
            x="66"
            y="6"
            width="88"
            height="72"
            fill="none"
            stroke={isDigital ? '#334155' : retroPal.inkSoft}
            strokeWidth="2"
          />
          {/* T piece */}
          <rect x="96" y="14" width="14" height="14" fill={isDigital ? '#c084fc' : retroPal.ink} />
          <rect x="82" y="28" width="14" height="14" fill={isDigital ? '#c084fc' : retroPal.ink} />
          <rect x="96" y="28" width="14" height="14" fill={isDigital ? '#c084fc' : retroPal.ink} />
          <rect x="110" y="28" width="14" height="14" fill={isDigital ? '#c084fc' : retroPal.ink} />
          {/* Stacked bottom */}
          <rect x="70" y="60" width="14" height="14" fill={isDigital ? '#38bdf8' : retroPal.inkSoft} />
          <rect x="84" y="60" width="14" height="14" fill={isDigital ? '#fbbf24' : retroPal.inkSoft} />
          <rect x="124" y="60" width="14" height="14" fill={isDigital ? '#22c55e' : retroPal.inkSoft} />
          <rect x="138" y="60" width="14" height="14" fill={isDigital ? '#f43f5e' : retroPal.inkSoft} />
        </svg>
      );
  }
};

export const NokiaGamesSection: React.FC<NokiaGamesSectionProps> = ({
  selectedGame,
  onSelectGame,
  isDarkActive,
  onToggleTheme,
}) => {
  const [scoresById, setScoresById] = useState<Record<NokiaGameId, number>>(() => ({
    snake: readStoredInt(SCORE_STORAGE_KEYS.snake, 0),
    'wall-breaker': readStoredInt(SCORE_STORAGE_KEYS['wall-breaker'], 0),
    'space-impact': readStoredInt(SCORE_STORAGE_KEYS['space-impact'], 0),
    bounce: readStoredInt(SCORE_STORAGE_KEYS.bounce, 0),
    'rapid-roll': readStoredInt(SCORE_STORAGE_KEYS['rapid-roll'], 0),
    bantumi: readStoredInt(SCORE_STORAGE_KEYS.bantumi, 0),
    pairs: readStoredInt(SCORE_STORAGE_KEYS.pairs, 0),
    'block-drop': readStoredInt(SCORE_STORAGE_KEYS['block-drop'], 0),
  }));

  const [category, setCategory] = useState<LobbyCategory>('all');
  const [soundEnabled, setSoundEnabled] = useState(() => isClickSoundEnabled());
  const [styleMode, setStyleMode] = useState<ArcadeStyle>(() => readArcadeStyle());

  const handleStyleChange = useCallback((next: ArcadeStyle) => {
    setStyleMode(next);
    saveArcadeStyle(next);
  }, []);

  const updateGameScore = useCallback((gameId: NokiaGameId, best: number) => {
    setScoresById((prev) => ({ ...prev, [gameId]: best }));
  }, []);

  const retroPreviewPalette = useMemo(
    () => getArcadePalette('retro', isDarkActive),
    [isDarkActive]
  );

  const combinedBest = useMemo(
    () => Object.values(scoresById).reduce((acc, v) => acc + v, 0),
    [scoresById]
  );

  const filteredGames = useMemo(
    () =>
      category === 'all'
        ? NOKIA_GAME_CATALOG
        : NOKIA_GAME_CATALOG.filter((g) => g.category === category),
    [category]
  );

  if (selectedGame !== null) {
    return (
      <div className="flex min-h-dvh w-full flex-col bg-[#f5f6fa] text-slate-900 dark:bg-[#0f1318] dark:text-slate-100">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-3 sm:px-4">
            <button
              type="button"
              onClick={() => onSelectGame(null)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-100 px-3 text-xs font-bold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Games</span>
            </button>

            <ArcadeStyleSwitcher styleMode={styleMode} onChange={handleStyleChange} />

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-no-sound="true"
                onClick={() => setSoundEnabled((prev) => !prev)}
                aria-label={soundEnabled ? 'Mute game audio' : 'Unmute game audio'}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDarkActive ? 'Switch to light theme' : 'Switch to dark theme'}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {isDarkActive ? (
                  <Sun className="h-4 w-4 text-amber-400" />
                ) : (
                  <Moon className="h-4 w-4 text-slate-700" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="flex flex-1 flex-col justify-center pb-6">
          {selectedGame === 'snake' && (
            <NokiaSnakeGame
              styleMode={styleMode}
              soundEnabled={soundEnabled}
              isDarkActive={isDarkActive}
              onExit={() => onSelectGame(null)}
              onHighScoreChange={(best) => updateGameScore('snake', best)}
            />
          )}
          {selectedGame === 'wall-breaker' && (
            <NokiaWallBreakerGame
              styleMode={styleMode}
              soundEnabled={soundEnabled}
              isDarkActive={isDarkActive}
              onExit={() => onSelectGame(null)}
              onHighScoreChange={(best) => updateGameScore('wall-breaker', best)}
            />
          )}
          {selectedGame === 'space-impact' && (
            <NokiaSpaceImpactGame
              styleMode={styleMode}
              soundEnabled={soundEnabled}
              isDarkActive={isDarkActive}
              onExit={() => onSelectGame(null)}
              onHighScoreChange={(best) => updateGameScore('space-impact', best)}
            />
          )}
          {selectedGame === 'bounce' && (
            <NokiaBounceGame
              styleMode={styleMode}
              soundEnabled={soundEnabled}
              isDarkActive={isDarkActive}
              onExit={() => onSelectGame(null)}
              onHighScoreChange={(best) => updateGameScore('bounce', best)}
            />
          )}
          {selectedGame === 'rapid-roll' && (
            <NokiaRapidRollGame
              styleMode={styleMode}
              soundEnabled={soundEnabled}
              isDarkActive={isDarkActive}
              onExit={() => onSelectGame(null)}
              onHighScoreChange={(best) => updateGameScore('rapid-roll', best)}
            />
          )}
          {selectedGame === 'bantumi' && (
            <NokiaBantumiGame
              styleMode={styleMode}
              soundEnabled={soundEnabled}
              isDarkActive={isDarkActive}
              onExit={() => onSelectGame(null)}
              onHighScoreChange={(best) => updateGameScore('bantumi', best)}
            />
          )}
          {selectedGame === 'pairs' && (
            <NokiaPairsGame
              styleMode={styleMode}
              soundEnabled={soundEnabled}
              isDarkActive={isDarkActive}
              onExit={() => onSelectGame(null)}
              onHighScoreChange={(best) => updateGameScore('pairs', best)}
            />
          )}
          {selectedGame === 'block-drop' && (
            <NokiaBlockDropGame
              styleMode={styleMode}
              soundEnabled={soundEnabled}
              isDarkActive={isDarkActive}
              onExit={() => onSelectGame(null)}
              onHighScoreChange={(best) => updateGameScore('block-drop', best)}
            />
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <Gamepad2 className="h-4 w-4" />
            <span>Complete Nokia Arcade Suite</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            All Classic Nokia Games
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Eight classic Nokia titles packed with full features — switch freely between Retro LCD and Digital Neon modes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ArcadeStyleSwitcher styleMode={styleMode} onChange={handleStyleChange} />

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <Trophy className="h-5 w-5 text-amber-500" />
            <div className="font-mono tabular-nums">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Total High Score
              </div>
              <div className="text-base font-bold text-slate-950 dark:text-white">
                {combinedBest} pts
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-1.5">
        {(
          [
            ['all', 'All Games (8)'],
            ['action', 'Arcade Action'],
            ['platform', 'Platform & Runner'],
            ['puzzle', 'Strategy & Puzzle'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={`min-h-[36px] rounded-lg px-3.5 text-xs font-bold whitespace-nowrap transition-colors ${
              category === key
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Balanced Grid of All 8 Nokia Classics */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredGames.map((game) => (
          <div
            key={game.id}
            className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${game.borderHoverClass}`}
          >
            <div>
              <div
                className="mb-4 flex h-34 items-center justify-center rounded-xl border-2 p-4 transition-colors"
                style={{
                  backgroundColor:
                    styleMode === 'digital' ? '#070b14' : retroPreviewPalette.screenBg,
                  borderColor:
                    styleMode === 'digital' ? '#1e293b' : retroPreviewPalette.border,
                }}
              >
                <GamePreviewGraphic
                  gameId={game.id}
                  styleMode={styleMode}
                  retroPal={retroPreviewPalette}
                />
              </div>

              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {game.featuresLine}
              </div>
              <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-950 dark:text-white">
                {game.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{game.description}</p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="font-mono tabular-nums">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  High Score
                </div>
                <div className={`text-lg font-bold ${game.scoreClass}`}>
                  {scoresById[game.id]}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectGame(game.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-bold text-white shadow-xs whitespace-nowrap shrink-0 transition-transform hover:scale-[1.02] active:scale-[0.98] ${game.ctaClass}`}
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{game.ctaLabel}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mode Summary Footer */}
      <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-5 text-xs text-slate-600 sm:grid-cols-2 dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-start gap-2.5">
          <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-slate-700 dark:text-slate-300" />
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Retro LCD Mode:</span>{' '}
            Authentic FSTN monochrome dot-matrix visuals, square pixels, and classic 1-bit piezo tones across all 8 games.
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Flame className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <span className="font-semibold text-slate-900 dark:text-slate-100">Digital Neon Mode:</span>{' '}
            High-contrast dark OLED styling with trails, particle bursts, floating popups, and layered synth FX.
          </div>
        </div>
      </div>
    </div>
  );
};
