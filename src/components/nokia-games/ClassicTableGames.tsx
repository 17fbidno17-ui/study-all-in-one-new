import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronsDown,
  Eye,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Users,
} from 'lucide-react';
import {
  GamePhase,
  NokiaGameSharedProps,
  SCORE_STORAGE_KEYS,
  createArcadeSoundEngine,
  formatDuration,
  getArcadePalette,
  readStoredInt,
  saveStoredInt,
} from './arcadeShared';

/* ============================================================================
 * 1. BANTUMI (NOKIA 3310 STRATEGY MANCALA)
 * ========================================================================== */

// Board indices:
// 0..5   : Player 1 (Bottom) pits (left to right)
// 6      : Player 1 Store (Right)
// 7..12  : Player 2 / AI (Top) pits (7 is rightmost, 12 is leftmost)
// 13     : Player 2 / AI Store (Left)
type BantumiDifficulty = 'easy' | 'classic' | 'master' | '2p';

function createInitialBantumiBoard(seedsPerPit: number): number[] {
  return [
    seedsPerPit,
    seedsPerPit,
    seedsPerPit,
    seedsPerPit,
    seedsPerPit,
    seedsPerPit,
    0,
    seedsPerPit,
    seedsPerPit,
    seedsPerPit,
    seedsPerPit,
    seedsPerPit,
    seedsPerPit,
    0,
  ];
}

function simulateBantumiMove(
  boardInput: number[],
  pitIndex: number,
  player: 1 | 2
): {
  nextBoard: number[];
  extraTurn: boolean;
  captured: number;
  finished: boolean;
} {
  const board = [...boardInput];
  let seeds = board[pitIndex];
  board[pitIndex] = 0;

  let cur = pitIndex;
  const skipStore = player === 1 ? 13 : 6;
  const ownStore = player === 1 ? 6 : 13;

  while (seeds > 0) {
    cur = (cur + 1) % 14;
    if (cur === skipStore) continue;
    board[cur] += 1;
    seeds -= 1;
  }

  let captured = 0;
  const isOwnPit = player === 1 ? cur >= 0 && cur <= 5 : cur >= 7 && cur <= 12;
  if (isOwnPit && board[cur] === 1) {
    const opposite = 12 - cur;
    if (board[opposite] > 0) {
      captured = board[opposite] + 1;
      board[ownStore] += captured;
      board[cur] = 0;
      board[opposite] = 0;
    }
  }

  const p1Empty = board.slice(0, 6).every((v) => v === 0);
  const p2Empty = board.slice(7, 13).every((v) => v === 0);
  let finished = false;
  if (p1Empty || p2Empty) {
    finished = true;
    for (let i = 0; i < 6; i += 1) {
      board[6] += board[i];
      board[i] = 0;
    }
    for (let i = 7; i < 13; i += 1) {
      board[13] += board[i];
      board[i] = 0;
    }
  }

  return {
    nextBoard: board,
    extraTurn: !finished && cur === ownStore,
    captured,
    finished,
  };
}

function chooseAiBantumiMove(board: number[], diff: Exclude<BantumiDifficulty, '2p'>): number {
  const validMoves = [7, 8, 9, 10, 11, 12].filter((idx) => board[idx] > 0);
  if (validMoves.length === 0) return -1;
  if (diff === 'easy') {
    return validMoves[Math.floor(Math.random() * validMoves.length)];
  }

  const evaluateMove = (pit: number, depth: number): number => {
    const res = simulateBantumiMove(board, pit, 2);
    let score = (res.nextBoard[13] - board[13]) * 3 + res.captured * 2 + (res.extraTurn ? 4 : 0);
    if (depth > 1 && !res.finished) {
      if (res.extraTurn) {
        const subMoves = [7, 8, 9, 10, 11, 12].filter((i) => res.nextBoard[i] > 0);
        if (subMoves.length > 0) {
          score += Math.max(
            ...subMoves.map((m) => simulateBantumiMove(res.nextBoard, m, 2).nextBoard[13] - res.nextBoard[13])
          );
        }
      } else {
        const oppMoves = [0, 1, 2, 3, 4, 5].filter((i) => res.nextBoard[i] > 0);
        if (oppMoves.length > 0) {
          const maxOppGain = Math.max(
            ...oppMoves.map((m) => {
              const r = simulateBantumiMove(res.nextBoard, m, 1);
              return r.nextBoard[6] - res.nextBoard[6] + (r.extraTurn ? 2 : 0);
            })
          );
          score -= maxOppGain;
        }
      }
    }
    return score;
  };

  let bestPit = validMoves[0];
  let bestVal = -Infinity;
  for (const pit of validMoves) {
    const val = evaluateMove(pit, diff === 'master' ? 2 : 1);
    if (val > bestVal) {
      bestVal = val;
      bestPit = pit;
    }
  }
  return bestPit;
}

export const NokiaBantumiGame: React.FC<NokiaGameSharedProps> = ({
  styleMode,
  soundEnabled,
  isDarkActive,
  onExit,
  onHighScoreChange,
}) => {
  const soundRef = useRef<ReturnType<typeof createArcadeSoundEngine> | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [mode, setMode] = useState<BantumiDifficulty>('classic');
  const [seedsPerPit, setSeedsPerPit] = useState<3 | 4 | 5>(4);
  const [board, setBoard] = useState<number[]>(() => createInitialBantumiBoard(4));
  const [turn, setTurn] = useState<1 | 2>(1);
  const [animating, setAnimating] = useState(false);
  const [activePit, setActivePit] = useState<number | null>(null);
  const [selectedPitIdx, setSelectedPitIdx] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState('Your Turn — Select a bottom pit');
  const [lastScore, setLastScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readStoredInt(SCORE_STORAGE_KEYS.bantumi, 0));
  const [isNewBest, setIsNewBest] = useState(false);

  const timersRef = useRef<number[]>([]);
  const animatingRef = useRef(false);
  const moveTokenRef = useRef(0);
  const bestScoreRef = useRef(bestScore);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  useEffect(() => {
    const engine = createArcadeSoundEngine();
    engine.setStyle(styleMode);
    soundRef.current = engine;
    return () => {
      moveTokenRef.current += 1;
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      engine.dispose();
      soundRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    soundRef.current?.setStyle(styleMode);
  }, [styleMode]);

  const clearScheduled = useCallback(() => {
    moveTokenRef.current += 1;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    animatingRef.current = false;
  }, []);

  const finishMatch = useCallback(
    (finalBoard: number[]) => {
      const p1 = finalBoard[6];
      const p2 = finalBoard[13];
      const pts = p1 * 10 + Math.max(0, p1 - p2) * 5 + (p1 > p2 ? 40 : 0);
      setLastScore(pts);
      if (pts > bestScoreRef.current) {
        bestScoreRef.current = pts;
        setBestScore(pts);
        setIsNewBest(true);
        saveStoredInt(SCORE_STORAGE_KEYS.bantumi, pts);
        onHighScoreChange(pts);
      }
      if (soundEnabled) {
        if (p1 >= p2) soundRef.current?.stageClear();
        else soundRef.current?.gameOver();
      }
      setPhase('GAME_OVER');
    },
    [onHighScoreChange, soundEnabled]
  );

  const playPitMove = useCallback(
    (pitIdx: number, actingPlayer: 1 | 2, currentBoard: number[]) => {
      if (animatingRef.current || currentBoard[pitIdx] <= 0) return;
      soundRef.current?.unlock();
      animatingRef.current = true;
      setAnimating(true);

      const token = moveTokenRef.current;
      const temp = [...currentBoard];
      let seeds = temp[pitIdx];
      temp[pitIdx] = 0;
      setBoard([...temp]);
      setActivePit(pitIdx);

      const skipStore = actingPlayer === 1 ? 13 : 6;
      const ownStore = actingPlayer === 1 ? 6 : 13;
      const steps: number[] = [];
      let cursor = pitIdx;
      while (seeds > 0) {
        cursor = (cursor + 1) % 14;
        if (cursor === skipStore) continue;
        steps.push(cursor);
        seeds -= 1;
      }

      steps.forEach((targetIdx, idx) => {
        const tid = window.setTimeout(() => {
          if (moveTokenRef.current !== token) return;
          temp[targetIdx] += 1;
          setActivePit(targetIdx);
          setBoard([...temp]);
          if (soundEnabled) soundRef.current?.tick(460 + (idx % 6) * 45);

          if (idx === steps.length - 1) {
            const finishTid = window.setTimeout(() => {
              if (moveTokenRef.current !== token) return;
              const lastPit = targetIdx;
              const isOwnPit =
                actingPlayer === 1 ? lastPit >= 0 && lastPit <= 5 : lastPit >= 7 && lastPit <= 12;
              let capturedMsg = '';
              if (isOwnPit && temp[lastPit] === 1) {
                const opp = 12 - lastPit;
                if (temp[opp] > 0) {
                  const cap = temp[opp] + 1;
                  temp[ownStore] += cap;
                  temp[lastPit] = 0;
                  temp[opp] = 0;
                  capturedMsg = ` Captured ${cap}!`;
                  if (soundEnabled) soundRef.current?.bonus();
                }
              }

              const p1Empty = temp.slice(0, 6).every((v) => v === 0);
              const p2Empty = temp.slice(7, 13).every((v) => v === 0);
              if (p1Empty || p2Empty) {
                for (let i = 0; i < 6; i += 1) {
                  temp[6] += temp[i];
                  temp[i] = 0;
                }
                for (let i = 7; i < 13; i += 1) {
                  temp[13] += temp[i];
                  temp[i] = 0;
                }
                setBoard([...temp]);
                setActivePit(null);
                animatingRef.current = false;
                setAnimating(false);
                finishMatch(temp);
                return;
              }

              setBoard([...temp]);
              setActivePit(null);
              animatingRef.current = false;
              setAnimating(false);

              if (lastPit === ownStore) {
                if (soundEnabled) soundRef.current?.powerup();
                setStatusMsg(
                  actingPlayer === 1
                    ? `Extra Turn! Play again.${capturedMsg}`
                    : `${mode === '2p' ? 'Player 2' : 'Nokia AI'} gets an Extra Turn!`
                );
                setTurn(actingPlayer);
              } else {
                const nextPlayer: 1 | 2 = actingPlayer === 1 ? 2 : 1;
                setTurn(nextPlayer);
                setStatusMsg(
                  nextPlayer === 1
                    ? `Your Turn.${capturedMsg}`
                    : `${mode === '2p' ? 'Player 2 Turn.' : 'Nokia AI thinking...'}${capturedMsg}`
                );
              }
            }, 150);
            timersRef.current.push(finishTid);
          }
        }, (idx + 1) * 115);
        timersRef.current.push(tid);
      });
    },
    [finishMatch, mode, soundEnabled]
  );

  // Trigger AI move automatically when turn === 2 and mode !== '2p'
  useEffect(() => {
    if (phase !== 'PLAYING' || mode === '2p' || turn !== 2 || animating) return;
    const token = moveTokenRef.current;
    const tid = window.setTimeout(() => {
      if (moveTokenRef.current !== token) return;
      const pit = chooseAiBantumiMove(board, mode);
      if (pit >= 0) {
        playPitMove(pit, 2, board);
      }
    }, 450);
    timersRef.current.push(tid);
    return () => window.clearTimeout(tid);
  }, [animating, board, mode, phase, playPitMove, turn]);

  const startFreshGame = useCallback(() => {
    clearScheduled();
    soundRef.current?.unlock();
    setBoard(createInitialBantumiBoard(seedsPerPit));
    setTurn(1);
    setAnimating(false);
    setActivePit(null);
    setSelectedPitIdx(0);
    setLastScore(0);
    setIsNewBest(false);
    setStatusMsg('Your Turn — Choose any bottom bowl');
    setPhase('PLAYING');
  }, [clearScheduled, seedsPerPit]);

  const openOptions = useCallback(() => {
    clearScheduled();
    setAnimating(false);
    setActivePit(null);
    setPhase('TITLE_MENU');
  }, [clearScheduled]);

  // Keyboard shortcuts for desktop & Nokia D-pad style selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (phase === 'TITLE_MENU' || phase === 'GAME_OVER') {
        if (e.key === 'Enter') {
          e.preventDefault();
          startFreshGame();
        }
        return;
      }

      if (phase !== 'PLAYING' || animatingRef.current) return;

      if (e.key >= '1' && e.key <= '6') {
        const idx = Number(e.key) - 1;
        if (turn === 1 && board[idx] > 0) {
          e.preventDefault();
          setSelectedPitIdx(idx);
          playPitMove(idx, 1, board);
        } else if (mode === '2p' && turn === 2) {
          const p2Idx = 12 - idx;
          if (board[p2Idx] > 0) {
            e.preventDefault();
            playPitMove(p2Idx, 2, board);
          }
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedPitIdx((prev) => (prev + 5) % 6);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedPitIdx((prev) => (prev + 1) % 6);
      } else if ((e.key === 'Enter' || e.key === ' ') && turn === 1) {
        if (board[selectedPitIdx] > 0) {
          e.preventDefault();
          playPitMove(selectedPitIdx, 1, board);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [board, mode, phase, playPitMove, selectedPitIdx, startFreshGame, turn]);

  const isRetro = styleMode === 'retro';
  const pal = getArcadePalette(styleMode, isDarkActive);
  const topIndices = [12, 11, 10, 9, 8, 7];
  const bottomIndices = [0, 1, 2, 3, 4, 5];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 px-3 py-3 sm:px-6 sm:py-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300/80 bg-white/90 px-3.5 py-2.5 shadow-xs dark:border-slate-700/80 dark:bg-slate-900/90">
        <div className="flex items-center gap-3.5 font-mono tabular-nums">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">You</div>
            <div className="text-lg font-bold leading-tight text-emerald-700 dark:text-emerald-400">
              {board[6]}
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {mode === '2p' ? 'Player 2' : 'CPU'}
            </div>
            <div className="text-lg font-bold leading-tight text-rose-600 dark:text-rose-400">
              {board[13]}
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Best</div>
            <div className="text-lg font-bold leading-tight text-slate-950 dark:text-white">
              {bestScore}
            </div>
          </div>
        </div>

        <div className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
          {statusMsg}
        </div>
      </div>

      {/* Tactile Bantumi Board / Title / Game Over */}
      <div
        className="relative flex min-h-[320px] flex-col justify-center rounded-2xl border-4 p-3 sm:p-5 shadow-lg"
        style={{
          backgroundColor:
            phase === 'PLAYING'
              ? isRetro
                ? pal.screenBg
                : isDarkActive
                  ? '#09111f'
                  : '#0f172a'
              : '#090f1d',
          borderColor: phase === 'PLAYING' && isRetro ? pal.border : '#1e293b',
          color: phase === 'PLAYING' && isRetro ? pal.ink : '#f8fafc',
        }}
      >
        {phase === 'TITLE_MENU' ? (
          <div className="mx-auto flex w-full max-w-sm flex-col items-center py-2 text-center text-white">
            <div className="font-mono text-xs font-semibold text-emerald-400">
              {styleMode === 'retro' ? 'Retro LCD Mode' : 'Digital Neon Mode'}
            </div>
            <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-white">Bantumi</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Sow beans counter-clockwise. Land your last bean in your own store for an extra turn, or in an empty pit to capture across!
            </p>

            <div className="mt-3.5 grid w-full grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  ['easy', 'Easy AI'],
                  ['classic', 'Classic AI'],
                  ['master', 'Master AI'],
                  ['2p', '2 Players'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  data-no-sound="true"
                  onClick={() => setMode(k)}
                  className={`min-h-[36px] shrink-0 rounded-lg px-2 text-xs font-bold whitespace-nowrap transition-colors ${
                    mode === k ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-slate-300">Beans per pit:</span>
              {([3, 4, 5] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  data-no-sound="true"
                  onClick={() => setSeedsPerPit(n)}
                  className={`h-8 w-8 shrink-0 rounded-lg font-mono text-xs font-bold transition-colors ${
                    seedsPerPit === n ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-no-sound="true"
              onClick={startFreshGame}
              className="mt-4 inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-7 text-sm font-bold text-slate-950 shadow-md whitespace-nowrap active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start Match</span>
            </button>
          </div>
        ) : phase === 'GAME_OVER' ? (
          <div className="mx-auto flex w-full max-w-sm flex-col items-center py-3 text-center text-white">
            <div className="font-mono text-xs font-bold text-amber-400">
              {board[6] > board[13]
                ? 'Victory!'
                : board[6] === board[13]
                  ? 'Draw Match!'
                  : `${mode === '2p' ? 'Player 2' : 'CPU'} Wins`}
            </div>
            <div className="mt-1 font-mono text-3xl font-bold tabular-nums">
              {board[6]} — {board[13]}
            </div>
            <div className="mt-1 text-xs font-semibold text-emerald-400 tabular-nums">
              {isNewBest
                ? `New Best Score: ${lastScore}!`
                : `Match Score ${lastScore} · Best: ${bestScore}`}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                data-no-sound="true"
                onClick={startFreshGame}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-slate-950 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                data-no-sound="true"
                onClick={openOptions}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-white whitespace-nowrap hover:bg-slate-700"
              >
                Options
              </button>
              <button
                type="button"
                data-no-sound="true"
                onClick={onExit}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-slate-200 whitespace-nowrap hover:bg-slate-700"
              >
                Games
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-2 flex items-center justify-between px-1 font-mono text-[10px] font-semibold opacity-70">
              <span>← {mode === '2p' ? 'Player 2 Side' : 'CPU Side'}</span>
              <span>Counter-clockwise Sow</span>
              <span>Your Side →</span>
            </div>

            <div className="grid grid-cols-[44px_1fr_44px] sm:grid-cols-[68px_1fr_68px] items-stretch gap-1.5 sm:gap-3">
              {/* Left Store (Player 2 / CPU) */}
              <div
                className="flex flex-col items-center justify-center rounded-xl border-2 p-1.5 sm:p-2 font-mono tabular-nums transition-all"
                style={{
                  borderColor:
                    activePit === 13
                      ? isRetro
                        ? pal.head
                        : '#fb7185'
                      : isRetro
                        ? pal.inkSoft
                        : '#334155',
                  backgroundColor:
                    activePit === 13
                      ? isRetro
                        ? pal.head
                        : 'rgba(244, 63, 94, 0.28)'
                      : isRetro
                        ? 'transparent'
                        : 'rgba(244, 63, 94, 0.12)',
                  color:
                    activePit === 13 && isRetro ? pal.screenBg : isRetro ? pal.ink : '#f8fafc',
                }}
              >
                <span className="text-[10px] font-bold uppercase opacity-75">
                  {mode === '2p' ? 'P2' : 'CPU'}
                </span>
                <span className="mt-1 text-xl sm:text-2xl font-bold">{board[13]}</span>
              </div>

              {/* Center 2x6 Pits */}
              <div className="flex flex-col gap-2 sm:gap-2.5">
                {/* Top Row (Opponent) */}
                <div className="grid grid-cols-6 gap-1 sm:gap-2">
                  {topIndices.map((idx) => {
                    const canClick =
                      phase === 'PLAYING' && mode === '2p' && turn === 2 && !animating && board[idx] > 0;
                    const isActive = activePit === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        data-no-sound="true"
                        disabled={!canClick}
                        onClick={() => playPitMove(idx, 2, board)}
                        className={`flex min-h-[60px] sm:min-h-[72px] flex-col items-center justify-center rounded-xl border-2 font-mono tabular-nums transition-transform ${
                          canClick ? 'cursor-pointer hover:scale-[1.03] active:scale-95' : 'cursor-default'
                        }`}
                        style={{
                          borderColor: isActive
                            ? isRetro
                              ? pal.head
                              : '#fb7185'
                            : canClick
                              ? isRetro
                                ? pal.head
                                : '#f43f5e'
                              : isRetro
                                ? pal.inkSoft
                                : '#334155',
                          backgroundColor: isActive
                            ? isRetro
                              ? pal.ink
                              : 'rgba(244, 63, 94, 0.28)'
                            : isRetro
                              ? 'transparent'
                              : 'rgba(30, 41, 59, 0.7)',
                          color: isActive && isRetro ? pal.screenBg : isRetro ? pal.ink : '#f8fafc',
                        }}
                      >
                        <span className="text-base sm:text-xl font-bold leading-none">{board[idx]}</span>
                        <div className="mt-1.5 flex flex-wrap justify-center gap-0.5 max-w-[26px] sm:max-w-[30px]">
                          {Array.from({ length: Math.min(6, board[idx]) }, (_, d) => (
                            <span
                              key={d}
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                backgroundColor:
                                  isActive && isRetro ? pal.screenBg : isRetro ? pal.ink : '#fb7185',
                              }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Row (Player 1) */}
                <div className="grid grid-cols-6 gap-1 sm:gap-2">
                  {bottomIndices.map((idx) => {
                    const canClick = phase === 'PLAYING' && turn === 1 && !animating && board[idx] > 0;
                    const isActive = activePit === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        data-no-sound="true"
                        disabled={!canClick}
                        onClick={() => {
                          setSelectedPitIdx(idx);
                          playPitMove(idx, 1, board);
                        }}
                        className={`flex min-h-[60px] sm:min-h-[72px] flex-col items-center justify-center rounded-xl border-2 font-mono tabular-nums transition-transform ${
                          canClick
                            ? `cursor-pointer hover:scale-[1.04] active:scale-95 ${
                                selectedPitIdx === idx ? 'ring-2 ring-amber-400/70 ring-offset-1 ring-offset-transparent' : ''
                              }`
                            : 'cursor-default opacity-80'
                        }`}
                        style={{
                          borderColor: isActive
                            ? isRetro
                              ? pal.head
                              : '#34d399'
                            : canClick
                              ? isRetro
                                ? pal.head
                                : '#10b981'
                              : isRetro
                                ? pal.inkSoft
                                : '#334155',
                          backgroundColor: isActive
                            ? isRetro
                              ? pal.head
                              : 'rgba(16, 185, 129, 0.28)'
                            : isRetro
                              ? 'transparent'
                              : 'rgba(15, 23, 42, 0.85)',
                          color: isActive && isRetro ? pal.screenBg : isRetro ? pal.ink : '#f8fafc',
                        }}
                      >
                        <span className="text-base sm:text-xl font-bold leading-none">{board[idx]}</span>
                        <div className="mt-1.5 flex flex-wrap justify-center gap-0.5 max-w-[26px] sm:max-w-[30px]">
                          {Array.from({ length: Math.min(6, board[idx]) }, (_, d) => (
                            <span
                              key={d}
                              className="h-1.5 w-1.5 rounded-full"
                              style={{
                                backgroundColor:
                                  isActive && isRetro ? pal.screenBg : isRetro ? pal.head : '#34d399',
                              }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Store (Player 1) */}
              <div
                className="flex flex-col items-center justify-center rounded-xl border-2 p-1.5 sm:p-2 font-mono tabular-nums transition-all"
                style={{
                  borderColor:
                    activePit === 6
                      ? isRetro
                        ? pal.head
                        : '#34d399'
                      : isRetro
                        ? pal.head
                        : '#10b981',
                  backgroundColor:
                    activePit === 6
                      ? isRetro
                        ? pal.head
                        : 'rgba(16, 185, 129, 0.28)'
                      : isRetro
                        ? 'transparent'
                        : 'rgba(16, 185, 129, 0.14)',
                  color:
                    activePit === 6 && isRetro ? pal.screenBg : isRetro ? pal.ink : '#f8fafc',
                }}
              >
                <span className="text-[10px] font-bold uppercase opacity-75">YOU</span>
                <span className="mt-1 text-xl sm:text-2xl font-bold">{board[6]}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {phase === 'PLAYING' && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" />
            <span>
              {mode === '2p' ? '2-Player Pass & Play' : `Vs ${mode.toUpperCase()} AI`} · Keys 1–6
            </span>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-no-sound="true"
              onClick={openOptions}
              className="font-semibold hover:text-slate-900 dark:hover:text-white"
            >
              Options
            </button>
            <button
              type="button"
              data-no-sound="true"
              onClick={startFreshGame}
              className="inline-flex items-center gap-1 font-semibold hover:text-slate-900 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Board</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. PAIRS II (NOKIA TIMED MEMORY MATCH)
 * ========================================================================== */

const PAIRS_SYMBOLS = [
  '★',
  '♦',
  '♠',
  '♣',
  '♥',
  '☀',
  '☾',
  '⚡',
  '✿',
  '♫',
  '❖',
  '▲',
];

interface PairCard {
  id: number;
  symbolIdx: number;
  flipped: boolean;
  matched: boolean;
}

type PairsGridSize = '4x3' | '4x4' | '6x4';

export const NokiaPairsGame: React.FC<NokiaGameSharedProps> = ({
  styleMode,
  soundEnabled,
  isDarkActive,
  onExit,
  onHighScoreChange,
}) => {
  const soundRef = useRef<ReturnType<typeof createArcadeSoundEngine> | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [gridSize, setGridSize] = useState<PairsGridSize>('4x4');
  const [timedMode, setTimedMode] = useState(true);
  const [cards, setCards] = useState<PairCard[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readStoredInt(SCORE_STORAGE_KEYS.pairs, 0));
  const [timeLeft, setTimeLeft] = useState(75);
  const [peekAvailable, setPeekAvailable] = useState(true);
  const [isPeeking, setIsPeeking] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);

  const lockRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const phaseRef = useRef<GamePhase>(phase);
  const timeLeftRef = useRef(timeLeft);
  const movesRef = useRef(moves);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);
  useEffect(() => {
    movesRef.current = moves;
  }, [moves]);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const engine = createArcadeSoundEngine();
    engine.setStyle(styleMode);
    soundRef.current = engine;
    return () => {
      clearScheduledTimers();
      engine.dispose();
      soundRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    soundRef.current?.setStyle(styleMode);
  }, [styleMode]);

  const totalPairs = gridSize === '4x3' ? 6 : gridSize === '4x4' ? 8 : 12;

  const startFreshGame = useCallback(() => {
    clearScheduledTimers();
    soundRef.current?.unlock();
    const pairCount = gridSize === '4x3' ? 6 : gridSize === '4x4' ? 8 : 12;
    const pool = [...Array(pairCount).keys(), ...Array(pairCount).keys()];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setCards(
      pool.map((sym, idx) => ({
        id: idx,
        symbolIdx: sym,
        flipped: false,
        matched: false,
      }))
    );
    setSelectedIds([]);
    setMoves(0);
    setStreak(0);
    setScore(0);
    setTimeLeft(gridSize === '6x4' ? 110 : gridSize === '4x4' ? 75 : 55);
    setPeekAvailable(true);
    setIsPeeking(false);
    setIsNewBest(false);
    lockRef.current = false;
    setPhase('PLAYING');
  }, [clearScheduledTimers, gridSize]);

  useEffect(() => {
    if (phase !== 'PLAYING' || !timedMode) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearScheduledTimers();
          lockRef.current = false;
          setPhase('GAME_OVER');
          if (soundEnabled) soundRef.current?.gameOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [clearScheduledTimers, phase, soundEnabled, timedMode]);

  const triggerPeek = () => {
    if (!peekAvailable || phase !== 'PLAYING' || lockRef.current) return;
    setPeekAvailable(false);
    setIsPeeking(true);
    if (soundEnabled) soundRef.current?.powerup();
    const tid = window.setTimeout(() => {
      setIsPeeking(false);
    }, 1200);
    timersRef.current.push(tid);
  };

  const handleCardTap = (cardId: number) => {
    if (phase !== 'PLAYING' || lockRef.current || isPeeking) return;
    const target = cards.find((c) => c.id === cardId);
    if (!target || target.flipped || target.matched) return;

    soundRef.current?.unlock();
    const updated = cards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
    setCards(updated);
    if (soundEnabled) soundRef.current?.tick(640);

    const nextSelected = [...selectedIds, cardId];
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      lockRef.current = true;
      setMoves((m) => m + 1);
      const first = updated.find((c) => c.id === nextSelected[0])!;
      const second = updated.find((c) => c.id === nextSelected[1])!;

      if (first.symbolIdx === second.symbolIdx) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const pts = 50 + (nextStreak - 1) * 25;
        const nextScore = score + pts;
        setScore(nextScore);
        if (soundEnabled) soundRef.current?.eat(nextStreak);

        const nextCards = updated.map((c) =>
          c.id === first.id || c.id === second.id ? { ...c, matched: true } : c
        );
        const allMatchedNow = nextCards.every((c) => c.matched);
        const totalMovesUsed = movesRef.current + 1;

        const tid = window.setTimeout(() => {
          if (phaseRef.current !== 'PLAYING') {
            lockRef.current = false;
            return;
          }
          setCards(nextCards);
          setSelectedIds([]);
          lockRef.current = false;
          if (allMatchedNow) {
            const timeBonus = timedMode
              ? timeLeftRef.current * 6
              : Math.max(20, 200 - totalMovesUsed * 5);
            const finalScore = nextScore + timeBonus;
            setScore(finalScore);
            if (finalScore > bestScore) {
              setBestScore(finalScore);
              setIsNewBest(true);
              saveStoredInt(SCORE_STORAGE_KEYS.pairs, finalScore);
              onHighScoreChange(finalScore);
            }
            if (soundEnabled) soundRef.current?.stageClear();
            setPhase('GAME_OVER');
          }
        }, 260);
        timersRef.current.push(tid);
      } else {
        setStreak(0);
        const tid = window.setTimeout(() => {
          if (phaseRef.current !== 'PLAYING') {
            lockRef.current = false;
            return;
          }
          setCards((curr) =>
            curr.map((c) =>
              c.id === first.id || c.id === second.id ? { ...c, flipped: false } : c
            )
          );
          setSelectedIds([]);
          lockRef.current = false;
        }, 620);
        timersRef.current.push(tid);
      }
    }
  };

  const isRetro = styleMode === 'retro';
  const pal = getArcadePalette(styleMode, isDarkActive);
  const colsClass = gridSize === '6x4' ? 'grid-cols-6' : 'grid-cols-4';
  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-3 py-3 sm:px-6 sm:py-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300/80 bg-white/90 px-3.5 py-2.5 shadow-xs dark:border-slate-700/80 dark:bg-slate-900/90">
        <div className="flex items-center gap-3.5 font-mono tabular-nums">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Score</div>
            <div className="text-lg font-bold text-slate-950 dark:text-white">{score}</div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Best</div>
            <div className="text-lg font-bold text-violet-600 dark:text-violet-400">{bestScore}</div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {timedMode ? 'Time' : 'Moves'}
            </div>
            <div className="text-lg font-bold text-slate-950 dark:text-white">
              {timedMode ? formatDuration(timeLeft) : moves}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {streak >= 2 && (
            <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
              {streak}x Combo
            </span>
          )}
          {phase === 'PLAYING' && (
            <button
              type="button"
              data-no-sound="true"
              disabled={!peekAvailable}
              onClick={triggerPeek}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-2.5 text-xs font-bold text-slate-800 whitespace-nowrap disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Peek</span>
            </button>
          )}
        </div>
      </div>

      <div
        className="relative flex min-h-[310px] flex-col justify-center rounded-2xl border-4 p-3 sm:p-4 shadow-lg"
        style={{
          backgroundColor:
            phase === 'PLAYING'
              ? isRetro
                ? pal.screenBg
                : isDarkActive
                  ? '#070b14'
                  : '#0f172a'
              : '#090f1d',
          borderColor: phase === 'PLAYING' && isRetro ? pal.border : '#1e293b',
        }}
      >
        {phase === 'TITLE_MENU' ? (
          <div className="mx-auto flex w-full max-w-xs flex-col items-center py-2 text-center text-white">
            <div className="font-mono text-xs font-semibold text-violet-400">
              {styleMode === 'retro' ? 'Retro LCD Mode' : 'Digital Neon Mode'}
            </div>
            <h2 className="mt-0.5 text-2xl font-bold tracking-tight">Pairs II</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Flip matching Nokia glyph cards back-to-back to stack combo multipliers. Use one free Peek per round!
            </p>

            <div className="mt-3 grid w-full grid-cols-3 gap-1.5">
              {(['4x3', '4x4', '6x4'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  data-no-sound="true"
                  onClick={() => setGridSize(sz)}
                  className={`min-h-[34px] shrink-0 rounded-lg font-mono text-xs font-bold ${
                    gridSize === sz ? 'bg-violet-500 text-white' : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <div className="mt-2 grid w-full grid-cols-2 gap-1.5">
              <button
                type="button"
                data-no-sound="true"
                onClick={() => setTimedMode(true)}
                className={`min-h-[34px] shrink-0 rounded-lg text-xs font-bold ${
                  timedMode ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200'
                }`}
              >
                Timed Sprint
              </button>
              <button
                type="button"
                data-no-sound="true"
                onClick={() => setTimedMode(false)}
                className={`min-h-[34px] shrink-0 rounded-lg text-xs font-bold ${
                  !timedMode ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200'
                }`}
              >
                Relaxed Moves
              </button>
            </div>

            <button
              type="button"
              data-no-sound="true"
              onClick={startFreshGame}
              className="mt-4 inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-500 px-6 text-sm font-bold text-white shadow-md whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Deal Cards</span>
            </button>
          </div>
        ) : phase === 'GAME_OVER' ? (
          <div className="mx-auto flex w-full max-w-xs flex-col items-center py-3 text-center text-white">
            <div className="font-mono text-xs font-bold text-emerald-400">
              {matchedPairs === totalPairs ? 'All Pairs Matched!' : 'Time Up'}
            </div>
            <div className="mt-1 font-mono text-4xl font-bold tabular-nums">{score}</div>
            <div className="mt-1 text-xs font-semibold text-violet-300 tabular-nums">
              {isNewBest ? 'New High Score!' : `Moves ${moves} · Best: ${bestScore}`}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                data-no-sound="true"
                onClick={startFreshGame}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-violet-500 px-5 text-sm font-bold text-white whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                data-no-sound="true"
                onClick={onExit}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-slate-200 whitespace-nowrap"
              >
                Games
              </button>
            </div>
          </div>
        ) : (
          <div className={`grid ${colsClass} gap-2 sm:gap-2.5`}>
            {cards.map((card) => {
              const revealed = card.flipped || card.matched || isPeeking;
              return (
                <button
                  key={card.id}
                  type="button"
                  data-no-sound="true"
                  disabled={card.matched || phase !== 'PLAYING'}
                  onClick={() => handleCardTap(card.id)}
                  className="flex aspect-square min-h-[54px] items-center justify-center rounded-xl border-2 text-2xl font-bold transition-transform active:scale-95"
                  style={{
                    borderColor: card.matched
                      ? isRetro
                        ? pal.inkSoft
                        : '#10b981'
                      : revealed
                        ? isRetro
                          ? pal.head
                          : '#38bdf8'
                        : isRetro
                          ? pal.inkSoft
                          : '#334155',
                    backgroundColor: card.matched
                      ? isRetro
                        ? 'rgba(0,0,0,0.08)'
                        : 'rgba(16, 185, 129, 0.16)'
                      : revealed
                        ? isRetro
                          ? pal.ink
                          : '#1e293b'
                        : isRetro
                          ? pal.brick1
                          : '#0f172a',
                    color: revealed
                      ? isRetro
                        ? pal.screenBg
                        : '#f8fafc'
                      : isRetro
                        ? pal.screenBg
                        : '#475569',
                  }}
                >
                  {revealed ? PAIRS_SYMBOLS[card.symbolIdx % PAIRS_SYMBOLS.length] : '·'}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. BLOCK STACK (CLASSIC NOKIA TETROMINO PUZZLE)
 * ========================================================================== */

const BD_COLS = 10;
const BD_ROWS = 20;
const BD_CELL = 19;
const BD_W = BD_COLS * BD_CELL; // 190
const BD_H = BD_ROWS * BD_CELL; // 380

type PieceKey = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

const PIECE_SHAPES: Record<PieceKey, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
};

const PIECE_COLORS: Record<PieceKey, string> = {
  I: '#38bdf8',
  O: '#fbbf24',
  T: '#c084fc',
  S: '#22c55e',
  Z: '#f43f5e',
  J: '#60a5fa',
  L: '#fb923c',
};

function rotateMatrix(mat: number[][]): number[][] {
  const n = mat.length;
  const out = Array.from({ length: n }, () => Array(n).fill(0));
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      out[c][n - 1 - r] = mat[r][c];
    }
  }
  return out;
}

function makeBag(): PieceKey[] {
  const keys: PieceKey[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  for (let i = keys.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [keys[i], keys[j]] = [keys[j], keys[i]];
  }
  return keys;
}

export const NokiaBlockDropGame: React.FC<NokiaGameSharedProps> = ({
  styleMode,
  soundEnabled,
  isDarkActive,
  onExit,
  onHighScoreChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef<ReturnType<typeof createArcadeSoundEngine> | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [startLevel, setStartLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() =>
    readStoredInt(SCORE_STORAGE_KEYS['block-drop'], 0)
  );
  const [level, setLevel] = useState(1);
  const [linesCleared, setLinesCleared] = useState(0);
  const [nextPiece, setNextPiece] = useState<PieceKey>('T');
  const [holdPiece, setHoldPiece] = useState<PieceKey | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const simRef = useRef({
    grid: Array.from({ length: BD_ROWS }, () => Array<PieceKey | null>(BD_COLS).fill(null)),
    bag: makeBag(),
    activeKey: 'T' as PieceKey,
    activeShape: PIECE_SHAPES.T,
    px: 3,
    py: 0,
    nextKey: 'I' as PieceKey,
    holdKey: null as PieceKey | null,
    canHold: true,
    score: 0,
    best: readStoredInt(SCORE_STORAGE_KEYS['block-drop'], 0),
    lines: 0,
    level: 1,
    phase: 'TITLE_MENU' as GamePhase,
  });

  useEffect(() => {
    const engine = createArcadeSoundEngine();
    engine.setStyle(styleMode);
    soundRef.current = engine;
    return () => {
      engine.dispose();
      soundRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    soundRef.current?.setStyle(styleMode);
  }, [styleMode]);

  useEffect(() => {
    simRef.current.phase = phase;
  }, [phase]);

  const collides = (
    grid: (PieceKey | null)[][],
    shape: number[][],
    x: number,
    y: number
  ): boolean => {
    for (let r = 0; r < shape.length; r += 1) {
      for (let c = 0; c < shape[r].length; c += 1) {
        if (!shape[r][c]) continue;
        const gx = x + c;
        const gy = y + r;
        if (gx < 0 || gx >= BD_COLS || gy >= BD_ROWS) return true;
        if (gy >= 0 && grid[gy][gx] !== null) return true;
      }
    }
    return false;
  };

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = getArcadePalette(styleMode, isDarkActive);
    const isDigital = pal.mode === 'digital';
    const s = simRef.current;

    ctx.fillStyle = pal.screenBg;
    ctx.fillRect(0, 0, BD_W, BD_H);

    // Subtle Grid
    ctx.strokeStyle = pal.gridLine;
    ctx.lineWidth = 1;
    for (let x = BD_CELL; x < BD_W; x += BD_CELL) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, BD_H);
      ctx.stroke();
    }
    for (let y = BD_CELL; y < BD_H; y += BD_CELL) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(BD_W, y + 0.5);
      ctx.stroke();
    }

    const drawBlock = (gx: number, gy: number, key: PieceKey, ghost = false) => {
      if (gy < 0) return;
      const x = gx * BD_CELL;
      const y = gy * BD_CELL;
      if (ghost) {
        ctx.strokeStyle = isDigital ? PIECE_COLORS[key] : pal.inkSoft;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 2, y + 2, BD_CELL - 4, BD_CELL - 4);
        return;
      }
      ctx.fillStyle = isDigital ? PIECE_COLORS[key] : pal.ink;
      if (isDigital) {
        ctx.beginPath();
        ctx.roundRect(x + 1, y + 1, BD_CELL - 2, BD_CELL - 2, 3);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(x + 3, y + 3, BD_CELL - 6, 3);
      } else {
        ctx.fillRect(x + 1, y + 1, BD_CELL - 2, BD_CELL - 2);
        ctx.strokeStyle = pal.screenBg;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 3, y + 3, BD_CELL - 6, BD_CELL - 6);
      }
    };

    // Locked blocks
    for (let r = 0; r < BD_ROWS; r += 1) {
      for (let c = 0; c < BD_COLS; c += 1) {
        const cell = s.grid[r][c];
        if (cell) drawBlock(c, r, cell, false);
      }
    }

    if (s.phase === 'PLAYING' || s.phase === 'PAUSED') {
      // Ghost landing projection
      let ghostY = s.py;
      while (!collides(s.grid, s.activeShape, s.px, ghostY + 1)) {
        ghostY += 1;
      }
      for (let r = 0; r < s.activeShape.length; r += 1) {
        for (let c = 0; c < s.activeShape[r].length; c += 1) {
          if (s.activeShape[r][c]) drawBlock(s.px + c, ghostY + r, s.activeKey, true);
        }
      }
      // Active piece
      for (let r = 0; r < s.activeShape.length; r += 1) {
        for (let c = 0; c < s.activeShape[r].length; c += 1) {
          if (s.activeShape[r][c]) drawBlock(s.px + c, s.py + r, s.activeKey, false);
        }
      }
    }

    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, BD_W - 2, BD_H - 2);
  }, [isDarkActive, styleMode]);

  const pullFromBag = (): PieceKey => {
    const s = simRef.current;
    if (s.bag.length === 0) s.bag = makeBag();
    return s.bag.pop()!;
  };

  const spawnNextPiece = useCallback(
    (forcedKey?: PieceKey) => {
      const s = simRef.current;
      const key = forcedKey ?? s.nextKey;
      if (!forcedKey) {
        s.nextKey = pullFromBag();
        setNextPiece(s.nextKey);
      }
      s.activeKey = key;
      s.activeShape = PIECE_SHAPES[key].map((r) => [...r]);
      s.px = key === 'O' ? 4 : 3;
      s.py = -1;
      if (collides(s.grid, s.activeShape, s.px, 0)) {
        s.phase = 'GAME_OVER';
        setPhase('GAME_OVER');
        if (soundEnabled) soundRef.current?.gameOver();
        drawFrame();
        return;
      }
      s.py = 0;
    },
    [drawFrame, soundEnabled]
  );

  const lockActivePiece = useCallback(() => {
    const s = simRef.current;
    for (let r = 0; r < s.activeShape.length; r += 1) {
      for (let c = 0; c < s.activeShape[r].length; c += 1) {
        if (!s.activeShape[r][c]) continue;
        const gx = s.px + c;
        const gy = s.py + r;
        if (gy < 0) {
          s.phase = 'GAME_OVER';
          setPhase('GAME_OVER');
          if (soundEnabled) soundRef.current?.gameOver();
          drawFrame();
          return;
        }
        s.grid[gy][gx] = s.activeKey;
      }
    }

    let cleared = 0;
    for (let r = BD_ROWS - 1; r >= 0; r -= 1) {
      if (s.grid[r].every((cell) => cell !== null)) {
        s.grid.splice(r, 1);
        s.grid.unshift(Array<PieceKey | null>(BD_COLS).fill(null));
        cleared += 1;
        r += 1;
      }
    }

    if (cleared > 0) {
      const linePts = [0, 100, 300, 500, 800][cleared] * s.level;
      s.score += linePts;
      s.lines += cleared;
      s.level = Math.max(startLevel, Math.floor(s.lines / 10) + startLevel);
      setLinesCleared(s.lines);
      setLevel(s.level);
      if (soundEnabled) soundRef.current?.lineClear(cleared);
    } else {
      s.score += 10;
      if (soundEnabled) soundRef.current?.tick(310);
    }

    setScore(s.score);
    if (s.score > s.best) {
      s.best = s.score;
      setBestScore(s.best);
      setIsNewBest(true);
      saveStoredInt(SCORE_STORAGE_KEYS['block-drop'], s.best);
      onHighScoreChange(s.best);
    }

    s.canHold = true;
    spawnNextPiece();
    drawFrame();
  }, [drawFrame, onHighScoreChange, soundEnabled, spawnNextPiece, startLevel]);

  const moveHorizontal = useCallback(
    (dx: -1 | 1) => {
      const s = simRef.current;
      if (s.phase !== 'PLAYING') return;
      if (!collides(s.grid, s.activeShape, s.px + dx, s.py)) {
        s.px += dx;
        if (soundEnabled) soundRef.current?.tick(460);
        drawFrame();
      }
    },
    [drawFrame, soundEnabled]
  );

  const rotateActive = useCallback(() => {
    const s = simRef.current;
    if (s.phase !== 'PLAYING') return;
    const rotated = rotateMatrix(s.activeShape);
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!collides(s.grid, rotated, s.px + kick, s.py)) {
        s.activeShape = rotated;
        s.px += kick;
        if (soundEnabled) soundRef.current?.tick(620);
        drawFrame();
        return;
      }
    }
  }, [drawFrame, soundEnabled]);

  const stepDown = useCallback(
    (softBonus = false) => {
      const s = simRef.current;
      if (s.phase !== 'PLAYING') return;
      if (!collides(s.grid, s.activeShape, s.px, s.py + 1)) {
        s.py += 1;
        if (softBonus) {
          s.score += 1;
          setScore(s.score);
          if (s.score > s.best) {
            s.best = s.score;
            setBestScore(s.best);
            setIsNewBest(true);
            saveStoredInt(SCORE_STORAGE_KEYS['block-drop'], s.best);
            onHighScoreChange(s.best);
          }
        }
        drawFrame();
      } else {
        lockActivePiece();
      }
    },
    [drawFrame, lockActivePiece, onHighScoreChange]
  );

  const hardDrop = useCallback(() => {
    const s = simRef.current;
    if (s.phase !== 'PLAYING') return;
    let dropped = 0;
    while (!collides(s.grid, s.activeShape, s.px, s.py + 1)) {
      s.py += 1;
      dropped += 1;
    }
    if (dropped > 0) {
      s.score += dropped * 2;
      setScore(s.score);
    }
    lockActivePiece();
  }, [lockActivePiece]);

  const swapHold = useCallback(() => {
    const s = simRef.current;
    if (s.phase !== 'PLAYING' || !s.canHold) return;
    s.canHold = false;
    const prevHold = s.holdKey;
    s.holdKey = s.activeKey;
    setHoldPiece(s.holdKey);
    if (soundEnabled) soundRef.current?.powerup();
    if (prevHold) {
      spawnNextPiece(prevHold);
    } else {
      spawnNextPiece();
    }
    drawFrame();
  }, [drawFrame, soundEnabled, spawnNextPiece]);

  const startFreshGame = useCallback(() => {
    soundRef.current?.unlock();
    const s = simRef.current;
    s.grid = Array.from({ length: BD_ROWS }, () => Array<PieceKey | null>(BD_COLS).fill(null));
    s.bag = makeBag();
    s.holdKey = null;
    s.canHold = true;
    s.score = 0;
    s.lines = 0;
    s.level = startLevel;
    const first = pullFromBag();
    const next = pullFromBag();
    s.activeKey = first;
    s.activeShape = PIECE_SHAPES[first].map((r) => [...r]);
    s.nextKey = next;
    s.px = first === 'O' ? 4 : 3;
    s.py = 0;
    s.phase = 'PLAYING';
    setScore(0);
    setLinesCleared(0);
    setLevel(startLevel);
    setNextPiece(next);
    setHoldPiece(null);
    setIsNewBest(false);
    setPhase('PLAYING');
    drawFrame();
  }, [drawFrame, startLevel]);

  const togglePause = useCallback(() => {
    setPhase((prev) => {
      if (prev === 'PLAYING') return 'PAUSED';
      if (prev === 'PAUSED') return 'PLAYING';
      return prev;
    });
  }, []);

  useEffect(() => {
    drawFrame();
    if (phase !== 'PLAYING') return;
    const gravityMs = Math.max(95, 720 - (level - 1) * 62);
    const id = window.setInterval(() => {
      stepDown(false);
    }, gravityMs);
    return () => window.clearInterval(id);
  }, [drawFrame, level, phase, stepDown]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveHorizontal(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveHorizontal(1);
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        rotateActive();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        stepDown(true);
      } else if (e.key === ' ') {
        if (phase === 'PLAYING') {
          e.preventDefault();
          hardDrop();
        }
      } else if (e.key === 'c' || e.key === 'C' || e.key === 'Shift') {
        if (phase === 'PLAYING') {
          e.preventDefault();
          swapHold();
        }
      } else if (e.key === 'p' || e.key === 'P') {
        if (phase === 'PLAYING' || phase === 'PAUSED') togglePause();
      } else if (e.key === 'Enter' && (phase === 'TITLE_MENU' || phase === 'GAME_OVER')) {
        e.preventDefault();
        startFreshGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hardDrop, moveHorizontal, phase, rotateActive, startFreshGame, stepDown, swapHold, togglePause]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-3 py-3 sm:px-6 sm:py-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300/80 bg-white/90 px-3.5 py-2.5 shadow-xs dark:border-slate-700/80 dark:bg-slate-900/90">
        <div className="flex items-center gap-3.5 font-mono tabular-nums">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Score</div>
            <div className="text-lg font-bold text-slate-950 dark:text-white">{score}</div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Best</div>
            <div className="text-lg font-bold text-cyan-600 dark:text-cyan-400">{bestScore}</div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Lv {level} · Lines
            </div>
            <div className="text-lg font-bold text-slate-950 dark:text-white">{linesCleared}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            Hold: <strong className="text-slate-900 dark:text-white">{holdPiece ?? '-'}</strong>
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            Next: <strong className="text-slate-900 dark:text-white">{nextPiece}</strong>
          </span>
          {(phase === 'PLAYING' || phase === 'PAUSED') && (
            <button
              type="button"
              data-no-sound="true"
              onClick={togglePause}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {phase === 'PAUSED' ? (
                <Play className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      <div
        className={`relative mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border-4 p-2 shadow-lg ${
          styleMode === 'retro'
            ? 'border-slate-700 bg-slate-800'
            : 'border-slate-800 bg-slate-950'
        }`}
      >
        <div className="relative aspect-[190/380] w-full overflow-hidden rounded-lg">
          <canvas
            ref={canvasRef}
            width={BD_W}
            height={BD_H}
            onClick={rotateActive}
            className="block h-full w-full touch-none select-none cursor-pointer"
          />

          {phase === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-4 text-center text-white backdrop-blur-xs">
              <div className="font-mono text-xs font-semibold text-cyan-400">
                {styleMode === 'retro' ? 'Retro LCD Mode' : 'Digital Neon Mode'}
              </div>
              <h2 className="mt-0.5 text-2xl font-bold tracking-tight">Block Stack</h2>
              <p className="mt-1 text-xs text-slate-300">
                Clear horizontal lines with Ghost guide, Hold swap, Wall Kicks, and Tetris 4-line bonuses.
              </p>

              <div className="mt-3 flex items-center gap-1.5">
                {[1, 3, 5, 7].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    data-no-sound="true"
                    onClick={() => setStartLevel(lv)}
                    className={`h-8 rounded-lg px-2.5 font-mono text-xs font-bold ${
                      startLevel === lv ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    Lv {lv}
                  </button>
                ))}
              </div>

              <button
                type="button"
                data-no-sound="true"
                onClick={startFreshGame}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-cyan-400 px-6 text-sm font-bold text-slate-950 whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Stack</span>
              </button>
            </div>
          )}

          {phase === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/85 p-4 text-center text-white backdrop-blur-xs">
              <div className="text-xl font-bold">Game Paused</div>
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={togglePause}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 text-sm font-bold text-slate-950"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={startFreshGame}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 text-sm font-bold text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 p-4 text-center text-white backdrop-blur-xs">
              <div className="font-mono text-xs font-bold text-rose-400">Stack Topped Out</div>
              <div className="mt-1 font-mono text-4xl font-bold tabular-nums">{score}</div>
              <div className="mt-1 text-xs font-semibold text-cyan-400 tabular-nums">
                {isNewBest ? 'New High Score!' : `${linesCleared} Lines · Best: ${bestScore}`}
              </div>
              <div className="mt-4 flex flex-col gap-2 w-full max-w-[180px]">
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={startFreshGame}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 text-sm font-bold text-slate-950"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={onExit}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 text-sm font-bold text-slate-200"
                >
                  Games
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Block Stack Controls */}
      <div className="mx-auto grid w-full max-w-[360px] grid-cols-5 gap-2 pt-1">
        <button
          type="button"
          data-no-sound="true"
          aria-label="Move Left"
          onClick={() => moveHorizontal(-1)}
          className="flex min-h-[52px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          data-no-sound="true"
          aria-label="Rotate Piece"
          onClick={rotateActive}
          className="flex min-h-[52px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <RotateCw className="h-5 w-5" />
        </button>
        <button
          type="button"
          data-no-sound="true"
          aria-label="Soft Drop"
          onClick={() => stepDown(true)}
          className="flex min-h-[52px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <ArrowDown className="h-5 w-5" />
        </button>
        <button
          type="button"
          data-no-sound="true"
          aria-label="Hard Drop"
          onClick={hardDrop}
          className="flex min-h-[52px] items-center justify-center rounded-xl border border-cyan-600 bg-cyan-500 text-slate-950 shadow-xs active:scale-95"
        >
          <ChevronsDown className="h-5 w-5" />
        </button>
        <button
          type="button"
          data-no-sound="true"
          aria-label="Move Right"
          onClick={() => moveHorizontal(1)}
          className="flex min-h-[52px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-[360px] justify-center">
        <button
          type="button"
          data-no-sound="true"
          onClick={swapHold}
          disabled={phase !== 'PLAYING'}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 shadow-xs disabled:opacity-45 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Hold / Swap Piece (C)</span>
        </button>
      </div>
    </div>
  );
};
