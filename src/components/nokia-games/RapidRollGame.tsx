import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Heart, Pause, Play, RotateCcw } from 'lucide-react';
import {
  CanvasParticle,
  FloatingText,
  GamePhase,
  NokiaGameSharedProps,
  SCORE_STORAGE_KEYS,
  createArcadeSoundEngine,
  getArcadePalette,
  readStoredInt,
  saveStoredInt,
} from './arcadeShared';

const RR_W = 340;
const RR_H = 420;
const RR_BALL_R = 8;

type LedgeKind = 'solid' | 'spring' | 'fragile' | 'conveyorL' | 'conveyorR' | 'spike';

interface Ledge {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: LedgeKind;
  crumbleTimer: number;
  broken: boolean;
}

interface RollPickup {
  x: number;
  y: number;
  kind: 'coin' | 'feather' | 'heart';
}

export const NokiaRapidRollGame: React.FC<NokiaGameSharedProps> = ({
  styleMode,
  soundEnabled,
  isDarkActive,
  onExit,
  onHighScoreChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef<ReturnType<typeof createArcadeSoundEngine> | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [turboMode, setTurboMode] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() =>
    readStoredInt(SCORE_STORAGE_KEYS['rapid-roll'], 0)
  );
  const [depthMeters, setDepthMeters] = useState(0);
  const [lives, setLives] = useState(3);
  const [slowTimerUi, setSlowTimerUi] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);

  const inputRef = useRef({ left: false, right: false });
  const hudCacheRef = useRef({ score: -1, depth: -1, lives: -1, slow: -1 });

  const simRef = useRef({
    x: RR_W / 2,
    y: 120,
    vx: 0,
    vy: 0,
    invuln: 0,
    slowTimer: 0,
    scrollSpeed: 96,
    depthPx: 0,
    ledges: [] as Ledge[],
    pickups: [] as RollPickup[],
    particles: [] as CanvasParticle[],
    popups: [] as FloatingText[],
    trail: [] as { x: number; y: number }[],
    lives: 3,
    score: 0,
    best: readStoredInt(SCORE_STORAGE_KEYS['rapid-roll'], 0),
    turbo: false,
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
    simRef.current.turbo = turboMode;
  }, [phase, turboMode]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = getArcadePalette(styleMode, isDarkActive);
    const isDigital = pal.mode === 'digital';
    const s = simRef.current;

    ctx.fillStyle = pal.screenBg;
    ctx.fillRect(0, 0, RR_W, RR_H);

    // Subtle grid
    ctx.strokeStyle = pal.gridLine;
    ctx.lineWidth = 1;
    for (let y = 24; y < RR_H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(RR_W, y + 0.5);
      ctx.stroke();
    }

    // Ceiling Spikes
    ctx.fillStyle = isDigital ? '#ef4444' : pal.head;
    for (let sx = 4; sx < RR_W - 6; sx += 12) {
      ctx.beginPath();
      ctx.moveTo(sx, 2);
      ctx.lineTo(sx + 6, 13);
      ctx.lineTo(sx + 12, 2);
      ctx.closePath();
      ctx.fill();
    }

    // Ledges
    for (const ld of s.ledges) {
      if (ld.broken) continue;
      if (ld.kind === 'spike') {
        ctx.fillStyle = isDigital ? '#f43f5e' : pal.head;
        ctx.fillRect(ld.x, ld.y + 4, ld.w, ld.h - 4);
        for (let sx = ld.x + 2; sx < ld.x + ld.w - 6; sx += 10) {
          ctx.beginPath();
          ctx.moveTo(sx, ld.y + 4);
          ctx.lineTo(sx + 4, ld.y - 3);
          ctx.lineTo(sx + 8, ld.y + 4);
          ctx.closePath();
          ctx.fill();
        }
      } else if (ld.kind === 'spring') {
        ctx.fillStyle = isDigital ? '#22c55e' : pal.brick2;
        ctx.fillRect(ld.x, ld.y, ld.w, ld.h);
        ctx.fillStyle = isDigital ? '#bbf7d0' : pal.screenBg;
        ctx.fillRect(ld.x + 8, ld.y + 2, ld.w - 16, 3);
      } else if (ld.kind === 'fragile') {
        ctx.fillStyle = isDigital ? '#f59e0b' : pal.inkSoft;
        ctx.fillRect(ld.x, ld.y, ld.w, ld.h);
        ctx.strokeStyle = pal.screenBg;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ld.x + ld.w * 0.35, ld.y);
        ctx.lineTo(ld.x + ld.w * 0.5, ld.y + ld.h);
        ctx.moveTo(ld.x + ld.w * 0.7, ld.y);
        ctx.lineTo(ld.x + ld.w * 0.6, ld.y + ld.h);
        ctx.stroke();
      } else if (ld.kind === 'conveyorL' || ld.kind === 'conveyorR') {
        ctx.fillStyle = isDigital ? '#38bdf8' : pal.paddle;
        ctx.fillRect(ld.x, ld.y, ld.w, ld.h);
        ctx.fillStyle = isDigital ? '#082f49' : pal.screenBg;
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ld.kind === 'conveyorL' ? '<<<' : '>>>', ld.x + ld.w / 2, ld.y + ld.h / 2 + 0.5);
      } else {
        ctx.fillStyle = isDigital ? '#94a3b8' : pal.ink;
        ctx.fillRect(ld.x, ld.y, ld.w, ld.h);
      }
    }

    // Pickups
    for (const pk of s.pickups) {
      if (pk.kind === 'coin') {
        ctx.fillStyle = isDigital ? '#fbbf24' : pal.food;
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (pk.kind === 'feather') {
        ctx.fillStyle = isDigital ? '#38bdf8' : pal.shrink;
        ctx.fillRect(pk.x - 6, pk.y - 6, 12, 12);
        ctx.fillStyle = isDigital ? '#082f49' : pal.screenBg;
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('S', pk.x, pk.y + 0.5);
      } else {
        ctx.fillStyle = isDigital ? '#fb7185' : pal.bonus;
        ctx.fillRect(pk.x - 6, pk.y - 6, 12, 12);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('+', pk.x, pk.y + 0.5);
      }
    }

    // Trail & Ball
    if (isDigital) {
      for (let i = 0; i < s.trail.length; i += 1) {
        const tp = s.trail[i];
        ctx.fillStyle = `rgba(56, 189, 248, ${((i + 1) / (s.trail.length + 1)) * 0.3})`;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, RR_BALL_R * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const hideBlink = s.invuln > 0 && Math.floor(s.invuln * 16) % 2 === 0;
    if (!hideBlink) {
      ctx.fillStyle = isDigital ? '#38bdf8' : pal.head;
      if (isDigital) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, RR_BALL_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(s.x - 2.5, s.y - 2.5, 2.3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(s.x - RR_BALL_R + 1, s.y - RR_BALL_R + 1, (RR_BALL_R - 1) * 2, (RR_BALL_R - 1) * 2);
      }
    }

    for (const pt of s.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      ctx.restore();
    }

    if (isDigital) {
      for (const pop of s.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = pop.color;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    }

    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, RR_W - 2, RR_H - 2);
  }, [isDarkActive, styleMode]);

  const spawnLedgeAt = (y: number, forceSafe = false): Ledge => {
    const w = 68 + Math.random() * 38;
    const x = 8 + Math.random() * (RR_W - w - 16);
    let kind: LedgeKind = 'solid';
    if (!forceSafe) {
      const r = Math.random();
      if (r < 0.14) kind = 'spring';
      else if (r < 0.3) kind = 'fragile';
      else if (r < 0.42) kind = 'conveyorL';
      else if (r < 0.54) kind = 'conveyorR';
      else if (r < 0.69) kind = 'spike';
    }
    return { x, y, w, h: 11, kind, crumbleTimer: 0, broken: false };
  };

  const startFreshGame = useCallback(() => {
    soundRef.current?.unlock();
    const s = simRef.current;
    const initialLedges: Ledge[] = [];
    for (let row = 0; row < 7; row += 1) {
      const y = 135 + row * 56;
      if (row === 0) {
        initialLedges.push({
          x: RR_W / 2 - 54,
          y,
          w: 108,
          h: 11,
          kind: 'solid',
          crumbleTimer: 0,
          broken: false,
        });
      } else {
        initialLedges.push(spawnLedgeAt(y, row <= 2));
      }
    }

    s.ledges = initialLedges;
    s.pickups = [];
    s.particles = [];
    s.popups = [];
    s.trail = [];
    s.x = RR_W / 2;
    s.y = 115;
    s.vx = 0;
    s.vy = 0;
    s.invuln = 0.8;
    s.slowTimer = 0;
    s.scrollSpeed = s.turbo ? 124 : 92;
    s.depthPx = 0;
    s.lives = 3;
    s.score = 0;
    s.phase = 'PLAYING';
    hudCacheRef.current = { score: 0, depth: 0, lives: 3, slow: 0 };
    setScore(0);
    setDepthMeters(0);
    setLives(3);
    setSlowTimerUi(0);
    setIsNewBest(false);
    setPhase('PLAYING');
    drawFrame();
  }, [drawFrame]);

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

    let rafId = 0;
    let lastTs = performance.now();

    const addPts = (pts: number, px?: number, py?: number, label?: string) => {
      const s = simRef.current;
      s.score += pts;
      if (s.score > s.best) {
        s.best = s.score;
        setBestScore(s.best);
        setIsNewBest(true);
        saveStoredInt(SCORE_STORAGE_KEYS['rapid-roll'], s.best);
        onHighScoreChange(s.best);
      }
      if (px !== undefined && py !== undefined) {
        s.popups.push({
          x: px,
          y: py,
          vy: -30,
          text: label ?? `+${pts}`,
          life: 0.65,
          maxLife: 0.65,
          color: '#fbbf24',
        });
      }
    };

    const loseLifeAndRescue = () => {
      const s = simRef.current;
      if (s.invuln > 0) return;
      s.lives -= 1;
      if (s.lives <= 0) {
        s.lives = 0;
        setLives(0);
        s.phase = 'GAME_OVER';
        setPhase('GAME_OVER');
        if (soundEnabled) soundRef.current?.gameOver();
        drawFrame();
        return;
      }
      const safe =
        s.ledges.find((l) => !l.broken && l.kind !== 'spike' && l.y > 90 && l.y < RR_H - 60) ??
        s.ledges.find((l) => !l.broken && l.kind !== 'spike');
      if (safe) {
        s.x = safe.x + safe.w / 2;
        s.y = safe.y - RR_BALL_R - 4;
      } else {
        s.x = RR_W / 2;
        s.y = 140;
      }
      s.vy = 0;
      s.invuln = 1.4;
      if (soundEnabled) soundRef.current?.lifeLost();
    };

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const s = simRef.current;
      if (s.phase !== 'PLAYING') return;

      if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);
      if (s.slowTimer > 0) s.slowTimer = Math.max(0, s.slowTimer - dt);

      const baseSpd = (s.turbo ? 124 : 92) + Math.min(110, s.depthPx * 0.015);
      s.scrollSpeed = s.slowTimer > 0 ? baseSpd * 0.65 : baseSpd;

      s.trail.push({ x: s.x, y: s.y });
      if (s.trail.length > 6) s.trail.shift();

      // Steering
      const moveSpd = 240;
      if (inputRef.current.left) s.vx = -moveSpd;
      else if (inputRef.current.right) s.vx = moveSpd;
      else s.vx *= Math.pow(0.04, dt);

      s.x += s.vx * dt;
      s.x = Math.max(RR_BALL_R + 2, Math.min(RR_W - RR_BALL_R - 2, s.x));

      const prevBottom = s.y + RR_BALL_R;
      s.vy = Math.min(460, s.vy + 760 * dt);
      s.y += s.vy * dt;

      // Move ledges & pickups upward
      const dyScroll = s.scrollSpeed * dt;
      const prevDepth = Math.floor(s.depthPx / 32);
      s.depthPx += dyScroll;
      const newDepth = Math.floor(s.depthPx / 32);
      if (newDepth > prevDepth) {
        addPts(2);
      }

      for (const ld of s.ledges) {
        ld.y -= dyScroll;
        if (ld.crumbleTimer > 0 && !ld.broken) {
          ld.crumbleTimer -= dt;
          if (ld.crumbleTimer <= 0) {
            ld.broken = true;
            if (soundEnabled) soundRef.current?.brickArmor();
          }
        }
      }

      for (let i = s.pickups.length - 1; i >= 0; i -= 1) {
        const pk = s.pickups[i];
        pk.y -= dyScroll;
        if (Math.hypot(pk.x - s.x, pk.y - s.y) < RR_BALL_R + 9) {
          if (pk.kind === 'coin') {
            addPts(25, pk.x, pk.y);
            if (soundEnabled) soundRef.current?.eat(2);
          } else if (pk.kind === 'feather') {
            s.slowTimer = 6;
            addPts(15, pk.x, pk.y, 'SLOW');
            if (soundEnabled) soundRef.current?.powerup();
          } else {
            s.lives = Math.min(5, s.lives + 1);
            addPts(20, pk.x, pk.y, '+1 LIFE');
            if (soundEnabled) soundRef.current?.bonus();
          }
          s.pickups.splice(i, 1);
        } else if (pk.y < -12) {
          s.pickups.splice(i, 1);
        }
      }

      // Remove off-screen top ledges & spawn bottom ledges
      s.ledges = s.ledges.filter((l) => l.y + l.h > -14);
      while (s.ledges.length < 8) {
        const lowestY = s.ledges.reduce((maxY, l) => Math.max(maxY, l.y), 200);
        const ny = Math.max(RR_H + 10, lowestY + 56);
        const nl = spawnLedgeAt(ny, false);
        s.ledges.push(nl);
        if (nl.kind !== 'spike' && Math.random() < 0.34 && s.pickups.length < 4) {
          const r = Math.random();
          s.pickups.push({
            x: nl.x + nl.w / 2,
            y: nl.y - 12,
            kind: r < 0.72 ? 'coin' : r < 0.9 ? 'feather' : 'heart',
          });
        }
      }

      // Landing on ledges
      if (s.vy >= 0) {
        for (const ld of s.ledges) {
          if (ld.broken) continue;
          if (
            s.x + RR_BALL_R - 2 >= ld.x &&
            s.x - RR_BALL_R + 2 <= ld.x + ld.w &&
            prevBottom <= ld.y + 8 &&
            s.y + RR_BALL_R >= ld.y
          ) {
            if (ld.kind === 'spike') {
              loseLifeAndRescue();
              if (s.phase !== 'PLAYING') return;
              break;
            }
            s.y = ld.y - RR_BALL_R;
            if (ld.kind === 'spring') {
              s.vy = -275;
              if (soundEnabled) soundRef.current?.spring();
            } else {
              s.vy = -s.scrollSpeed; // match exact upward scroll velocity without dt jitter
            }
            if (ld.kind === 'fragile' && ld.crumbleTimer === 0) {
              ld.crumbleTimer = 0.42;
            } else if (ld.kind === 'conveyorL') {
              s.x = Math.max(RR_BALL_R + 2, s.x - 85 * dt);
            } else if (ld.kind === 'conveyorR') {
              s.x = Math.min(RR_W - RR_BALL_R - 2, s.x + 85 * dt);
            }
            break;
          }
        }
      }

      // Ceiling spike & bottom abyss checks
      if (s.y - RR_BALL_R <= 12 || s.y - RR_BALL_R > RR_H + 8) {
        loseLifeAndRescue();
        if (s.phase !== 'PLAYING') return;
      }

      for (let i = s.particles.length - 1; i >= 0; i -= 1) {
        const pt = s.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }
      for (let i = s.popups.length - 1; i >= 0; i -= 1) {
        const pop = s.popups[i];
        pop.y += pop.vy * dt;
        pop.life -= dt;
        if (pop.life <= 0) s.popups.splice(i, 1);
      }

      const depthVal = Math.floor(s.depthPx / 12);
      const slowSec = Math.ceil(s.slowTimer);
      const cache = hudCacheRef.current;
      if (cache.score !== s.score) {
        cache.score = s.score;
        setScore(s.score);
      }
      if (cache.depth !== depthVal) {
        cache.depth = depthVal;
        setDepthMeters(depthVal);
      }
      if (cache.lives !== s.lives) {
        cache.lives = s.lives;
        setLives(s.lives);
      }
      if (cache.slow !== slowSec) {
        cache.slow = slowSec;
        setSlowTimerUi(slowSec);
      }

      drawFrame();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [drawFrame, onHighScoreChange, phase, soundEnabled]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        inputRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        inputRef.current.right = true;
      } else if (e.key === 'p' || e.key === 'P' || e.key === ' ') {
        if (phase === 'PLAYING' || phase === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
      } else if (e.key === 'Enter' && (phase === 'TITLE_MENU' || phase === 'GAME_OVER')) {
        e.preventDefault();
        startFreshGame();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
    };
    const onBlur = () => {
      inputRef.current = { left: false, right: false };
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [phase, startFreshGame, togglePause]);

  const steerToClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || simRef.current.phase !== 'PLAYING') return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const cx = ((clientX - rect.left) / rect.width) * RR_W;
    simRef.current.x = Math.max(RR_BALL_R + 2, Math.min(RR_W - RR_BALL_R - 2, cx));
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3 px-3 py-3 sm:px-6 sm:py-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300/80 bg-white/90 px-3.5 py-2.5 shadow-xs dark:border-slate-700/80 dark:bg-slate-900/90">
        <div className="flex items-center gap-3.5 font-mono tabular-nums">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Score</div>
            <div className="text-lg font-bold leading-tight text-slate-950 dark:text-white">{score}</div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Best</div>
            <div className="text-lg font-bold leading-tight text-amber-600 dark:text-amber-400">{bestScore}</div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Depth</div>
            <div className="text-lg font-bold leading-tight text-slate-950 dark:text-white">{depthMeters}m</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {slowTimerUi > 0 && (
            <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400 tabular-nums">
              SLOW {slowTimerUi}s
            </span>
          )}
          <div className="flex items-center gap-0.5" aria-label={`${lives} lives left`}>
            {Array.from({ length: Math.max(0, lives) }, (_, idx) => (
              <Heart key={idx} className="h-4 w-4 fill-rose-500 text-rose-500" aria-hidden="true" />
            ))}
          </div>
          {(phase === 'PLAYING' || phase === 'PAUSED') && (
            <button
              type="button"
              data-no-sound="true"
              onClick={togglePause}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2.5 text-xs font-bold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
        className={`relative overflow-hidden rounded-2xl border-4 p-2 shadow-lg ${
          styleMode === 'retro'
            ? 'border-slate-700 bg-slate-800'
            : 'border-slate-800 bg-slate-950'
        }`}
      >
        <div className="relative mx-auto aspect-[340/420] w-full max-w-[400px] overflow-hidden rounded-lg">
          <canvas
            ref={canvasRef}
            width={RR_W}
            height={RR_H}
            onPointerDown={(e) => steerToClientX(e.clientX)}
            onPointerMove={(e) => {
              if (e.buttons > 0 || e.pointerType === 'touch') steerToClientX(e.clientX);
            }}
            className="block h-full w-full touch-none select-none cursor-ew-resize"
          />

          {phase === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/88 p-5 text-center text-white backdrop-blur-xs">
              <div className="font-mono text-xs font-semibold text-amber-400">
                {styleMode === 'retro' ? 'Retro LCD Mode' : 'Digital Neon Mode'}
              </div>
              <h2 className="mt-0.5 text-2xl font-bold tracking-tight">Rapid Roll</h2>
              <p className="mt-1 max-w-xs text-xs text-slate-300">
                Drop cleanly between ledges, ride springs, avoid spikes, and watch out for fragile cracking platforms and the spiked ceiling.
              </p>

              <div className="mt-4 grid w-full max-w-xs grid-cols-2 gap-2">
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={() => setTurboMode(false)}
                  className={`min-h-[36px] rounded-lg text-xs font-bold transition-colors ${
                    !turboMode ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  Classic Pace
                </button>
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={() => setTurboMode(true)}
                  className={`min-h-[36px] rounded-lg text-xs font-bold transition-colors ${
                    turboMode ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  Turbo Pace
                </button>
              </div>

              <button
                type="button"
                data-no-sound="true"
                onClick={startFreshGame}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-6 text-sm font-bold text-slate-950 shadow-md whitespace-nowrap transition-transform hover:scale-[1.03]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Drop</span>
              </button>
            </div>
          )}

          {phase === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-4 text-center text-white backdrop-blur-xs">
              <div className="text-xl font-bold">Game Paused</div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={togglePause}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-bold text-slate-950 whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Resume</span>
                </button>
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={startFreshGame}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-white whitespace-nowrap hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restart</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/88 p-5 text-center text-white backdrop-blur-xs">
              <div className="font-mono text-xs font-bold text-rose-400">Game Over</div>
              <div className="mt-1 font-mono text-4xl font-bold tabular-nums">{score}</div>
              <div className="mt-1 text-xs font-semibold text-amber-400 tabular-nums">
                {isNewBest ? 'New High Score!' : `Depth ${depthMeters}m · Best: ${bestScore}`}
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={startFreshGame}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-bold text-slate-950 whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={onExit}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-slate-200 whitespace-nowrap hover:bg-slate-700"
                >
                  Games
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[400px] grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          data-no-sound="true"
          aria-label="Steer Left"
          onPointerDown={(e) => {
            e.preventDefault();
            inputRef.current.left = true;
          }}
          onPointerUp={() => {
            inputRef.current.left = false;
          }}
          onPointerCancel={() => {
            inputRef.current.left = false;
          }}
          onPointerLeave={() => {
            inputRef.current.left = false;
          }}
          className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 shadow-xs active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Left</span>
        </button>

        <button
          type="button"
          data-no-sound="true"
          aria-label="Steer Right"
          onPointerDown={(e) => {
            e.preventDefault();
            inputRef.current.right = true;
          }}
          onPointerUp={() => {
            inputRef.current.right = false;
          }}
          onPointerCancel={() => {
            inputRef.current.right = false;
          }}
          onPointerLeave={() => {
            inputRef.current.right = false;
          }}
          className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 shadow-xs active:scale-[0.98] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <span>Right</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
