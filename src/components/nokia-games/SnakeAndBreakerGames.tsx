import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Crosshair,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';
import {
  CanvasParticle,
  FloatingText,
  GamePhase,
  NokiaGameSharedProps,
  SCORE_STORAGE_KEYS,
  WALL_MAX_STAGE_KEY,
  createArcadeSoundEngine,
  formatDuration,
  getArcadePalette,
  readStoredInt,
  saveStoredInt,
} from './arcadeShared';

/* ============================================================================
 * 1. FULL-FEATURED NOKIA SNAKE II (RETRO + DIGITAL)
 * ========================================================================== */

type SnakeSpeed = 'slow' | 'normal' | 'fast' | 'pro';
type SnakeArenaMode = 'walls' | 'wrap' | 'maze';
type SnakeMazePreset = 0 | 1 | 2 | 3;
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const SNAKE_COLS = 20;
const SNAKE_ROWS = 18;
const SNAKE_CELL = 18;
const SNAKE_W = SNAKE_COLS * SNAKE_CELL; // 360
const SNAKE_H = SNAKE_ROWS * SNAKE_CELL; // 324

interface GridPoint {
  x: number;
  y: number;
}

const SNAKE_TICK_MS: Record<SnakeSpeed, number> = {
  slow: 162,
  normal: 114,
  fast: 80,
  pro: 58,
};

const SNAKE_SPEED_MULT: Record<SnakeSpeed, number> = {
  slow: 8,
  normal: 12,
  fast: 16,
  pro: 22,
};

const MAZE_NAMES = ['Box Chambers', 'Cross Gates', 'Twin Pillars', 'Nokia Ring'] as const;

function buildMazeWalls(preset: SnakeMazePreset): GridPoint[] {
  const walls: GridPoint[] = [];
  const add = (x: number, y: number) => {
    if (x >= 0 && x < SNAKE_COLS && y >= 0 && y < SNAKE_ROWS) {
      walls.push({ x, y });
    }
  };

  if (preset === 0) {
    for (let x = 2; x <= 6; x += 1) {
      add(x, 2);
      add(SNAKE_COLS - 1 - x, 2);
      add(x, SNAKE_ROWS - 3);
      add(SNAKE_COLS - 1 - x, SNAKE_ROWS - 3);
    }
    for (let y = 3; y <= 5; y += 1) {
      add(2, y);
      add(SNAKE_COLS - 3, y);
      add(2, SNAKE_ROWS - 1 - y);
      add(SNAKE_COLS - 3, SNAKE_ROWS - 1 - y);
    }
  } else if (preset === 1) {
    for (let y = 1; y <= 5; y += 1) {
      add(9, y);
      add(10, SNAKE_ROWS - 1 - y);
    }
    for (let x = 2; x <= 6; x += 1) {
      add(x, 5);
      add(SNAKE_COLS - 1 - x, 12);
    }
  } else if (preset === 2) {
    for (let y = 3; y <= 14; y += 1) {
      if (y === 8 || y === 9) continue;
      add(5, y);
      add(14, y);
    }
  } else {
    for (let x = 4; x <= 15; x += 1) {
      if (x === 9 || x === 10) continue;
      add(x, 4);
      add(x, 13);
    }
    for (let y = 5; y <= 12; y += 1) {
      if (y === 8 || y === 9) continue;
      add(4, y);
      add(15, y);
    }
  }

  return walls;
}

function getSafeStartSnake(preset: SnakeMazePreset, arenaMode: SnakeArenaMode): GridPoint[] {
  if (arenaMode === 'maze' && preset === 2) {
    return [
      { x: 11, y: 9 },
      { x: 10, y: 9 },
      { x: 9, y: 9 },
      { x: 8, y: 9 },
    ];
  }
  return [
    { x: 10, y: 9 },
    { x: 9, y: 9 },
    { x: 8, y: 9 },
    { x: 7, y: 9 },
  ];
}

function spawnFreeCell(occupied: GridPoint[]): GridPoint {
  const taken = new Set(occupied.map((p) => `${p.x},${p.y}`));
  const free: GridPoint[] = [];
  for (let y = 0; y < SNAKE_ROWS; y += 1) {
    for (let x = 0; x < SNAKE_COLS; x += 1) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(Math.random() * free.length)];
}

function isOppositeDir(a: Direction, b: Direction): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export const NokiaSnakeGame: React.FC<NokiaGameSharedProps> = ({
  styleMode,
  soundEnabled,
  isDarkActive,
  onExit,
  onHighScoreChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef<ReturnType<typeof createArcadeSoundEngine> | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [speed, setSpeed] = useState<SnakeSpeed>('normal');
  const [autoRamp, setAutoRamp] = useState(true);
  const [arenaMode, setArenaMode] = useState<SnakeArenaMode>('walls');
  const [mazePreset, setMazePreset] = useState<SnakeMazePreset>(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readStoredInt(SCORE_STORAGE_KEYS.snake, 0));
  const [snakeLen, setSnakeLen] = useState(4);
  const [foodsEaten, setFoodsEaten] = useState(0);
  const [streak, setStreak] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [bonusRatio, setBonusRatio] = useState(0);
  const [shrinkActive, setShrinkActive] = useState(false);

  const stateRef = useRef({
    snake: getSafeStartSnake(0, 'walls') as GridPoint[],
    digesting: [] as string[],
    dir: 'RIGHT' as Direction,
    dirQueue: [] as Direction[],
    mazeWalls: [] as GridPoint[],
    food: { x: 14, y: 9 } as GridPoint,
    bonus: null as GridPoint | null,
    bonusTicksLeft: 0,
    bonusMaxTicks: 42,
    shrinkPill: null as GridPoint | null,
    shrinkTicksLeft: 0,
    foodsEaten: 0,
    streak: 0,
    streakTicksLeft: 0,
    score: 0,
    best: readStoredInt(SCORE_STORAGE_KEYS.snake, 0),
    phase: 'TITLE_MENU' as GamePhase,
    speed: 'normal' as SnakeSpeed,
    autoRamp: true,
    arenaMode: 'walls' as SnakeArenaMode,
    mazePreset: 0 as SnakeMazePreset,
    tickCounter: 0,
    particles: [] as CanvasParticle[],
    popups: [] as FloatingText[],
  });

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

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
    stateRef.current.speed = speed;
    stateRef.current.autoRamp = autoRamp;
    stateRef.current.arenaMode = arenaMode;
    stateRef.current.mazePreset = mazePreset;
    stateRef.current.phase = phase;
    if (phase === 'TITLE_MENU') {
      stateRef.current.mazeWalls = arenaMode === 'maze' ? buildMazeWalls(mazePreset) : [];
    }
  }, [arenaMode, autoRamp, mazePreset, phase, speed]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = getArcadePalette(styleMode, isDarkActive);
    const st = stateRef.current;
    const isDigital = pal.mode === 'digital';
    const digestSet = new Set(st.digesting);

    ctx.fillStyle = pal.screenBg;
    ctx.fillRect(0, 0, SNAKE_W, SNAKE_H);

    ctx.strokeStyle = pal.gridLine;
    ctx.lineWidth = 1;
    for (let x = SNAKE_CELL; x < SNAKE_W; x += SNAKE_CELL) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, SNAKE_H);
      ctx.stroke();
    }
    for (let y = SNAKE_CELL; y < SNAKE_H; y += SNAKE_CELL) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(SNAKE_W, y + 0.5);
      ctx.stroke();
    }

    if (st.arenaMode === 'wrap') {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = pal.inkSoft;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, SNAKE_W - 2, SNAKE_H - 2);
      ctx.restore();
    } else {
      ctx.strokeStyle = isDigital ? pal.shrink : pal.ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, SNAKE_W - 3, SNAKE_H - 3);
    }

    for (const wall of st.mazeWalls) {
      const wx = wall.x * SNAKE_CELL;
      const wy = wall.y * SNAKE_CELL;
      if (isDigital) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(wx + 1, wy + 1, SNAKE_CELL - 2, SNAKE_CELL - 2);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.strokeRect(wx + 2, wy + 2, SNAKE_CELL - 4, SNAKE_CELL - 4);
      } else {
        ctx.fillStyle = pal.inkSoft;
        ctx.fillRect(wx + 1, wy + 1, SNAKE_CELL - 2, SNAKE_CELL - 2);
        ctx.fillStyle = pal.screenBg;
        ctx.fillRect(wx + 4, wy + 4, 4, 4);
        ctx.fillRect(wx + 10, wy + 10, 4, 4);
      }
    }

    const fx = st.food.x * SNAKE_CELL;
    const fy = st.food.y * SNAKE_CELL;
    if (isDigital) {
      const pulse = 1 + Math.sin(st.tickCounter * 0.55) * 0.14;
      const cx = fx + SNAKE_CELL / 2;
      const cy = fy + SNAKE_CELL / 2;
      const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, 11 * pulse);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.75)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 11 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.food;
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(cx - 1.5, cy - 1.5, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = pal.food;
      const dot = 4;
      ctx.fillRect(fx + 7, fy + 2, dot, dot);
      ctx.fillRect(fx + 2, fy + 7, dot, dot);
      ctx.fillRect(fx + 12, fy + 7, dot, dot);
      ctx.fillRect(fx + 7, fy + 12, dot, dot);
    }

    if (st.bonus) {
      const bx = st.bonus.x * SNAKE_CELL;
      const by = st.bonus.y * SNAKE_CELL;
      const blinkOn = st.bonusTicksLeft > 12 || st.tickCounter % 2 === 0;
      if (blinkOn) {
        if (isDigital) {
          const cx = bx + SNAKE_CELL / 2;
          const cy = by + SNAKE_CELL / 2;
          ctx.fillStyle = 'rgba(251, 113, 133, 0.35)';
          ctx.beginPath();
          ctx.arc(cx, cy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = pal.bonus;
          ctx.beginPath();
          ctx.moveTo(cx, by + 2);
          ctx.lineTo(bx + SNAKE_CELL - 2, cy);
          ctx.lineTo(cx, by + SNAKE_CELL - 2);
          ctx.lineTo(bx + 2, cy);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fff1f2';
          ctx.beginPath();
          ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = pal.bonus;
          ctx.fillRect(bx + 4, by + 5, 10, 8);
          ctx.fillRect(bx + 2, by + 3, 3, 3);
          ctx.fillRect(bx + 13, by + 3, 3, 3);
          ctx.fillRect(bx + 2, by + 12, 3, 3);
          ctx.fillRect(bx + 13, by + 12, 3, 3);
        }
      }
    }

    if (st.shrinkPill) {
      const px = st.shrinkPill.x * SNAKE_CELL;
      const py = st.shrinkPill.y * SNAKE_CELL;
      const blink = st.shrinkTicksLeft > 10 || st.tickCounter % 2 === 0;
      if (blink) {
        if (isDigital) {
          const cx = px + SNAKE_CELL / 2;
          const cy = py + SNAKE_CELL / 2;
          ctx.fillStyle = pal.shrink;
          ctx.beginPath();
          ctx.arc(cx, cy, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 3.5, cy);
          ctx.lineTo(cx + 3.5, cy);
          ctx.stroke();
        } else {
          ctx.strokeStyle = pal.shrink;
          ctx.lineWidth = 2;
          ctx.strokeRect(px + 3, py + 3, 12, 12);
          ctx.fillStyle = pal.shrink;
          ctx.fillRect(px + 5, py + 8, 8, 2);
        }
      }
    }

    for (let i = st.snake.length - 1; i >= 0; i -= 1) {
      const seg = st.snake[i];
      const sx = seg.x * SNAKE_CELL;
      const sy = seg.y * SNAKE_CELL;
      const hasFoodBulge = i > 0 && i < st.snake.length - 1 && digestSet.has(`${seg.x},${seg.y}`);

      if (i === 0) {
        if (isDigital) {
          ctx.fillStyle = pal.head;
          ctx.beginPath();
          ctx.roundRect(sx + 1, sy + 1, SNAKE_CELL - 2, SNAKE_CELL - 2, 5);
          ctx.fill();
          ctx.fillStyle = '#064e3b';
        } else {
          ctx.fillStyle = pal.head;
          ctx.fillRect(sx + 1, sy + 1, SNAKE_CELL - 2, SNAKE_CELL - 2);
          ctx.fillStyle = pal.screenBg;
        }
        if (st.dir === 'RIGHT') {
          ctx.fillRect(sx + 11, sy + 4, 3, 3);
          ctx.fillRect(sx + 11, sy + 11, 3, 3);
        } else if (st.dir === 'LEFT') {
          ctx.fillRect(sx + 4, sy + 4, 3, 3);
          ctx.fillRect(sx + 4, sy + 11, 3, 3);
        } else if (st.dir === 'UP') {
          ctx.fillRect(sx + 4, sy + 4, 3, 3);
          ctx.fillRect(sx + 11, sy + 4, 3, 3);
        } else {
          ctx.fillRect(sx + 4, sy + 11, 3, 3);
          ctx.fillRect(sx + 11, sy + 11, 3, 3);
        }
      } else {
        const isTail = i === st.snake.length - 1;
        if (isDigital) {
          const ratio = 1 - i / Math.max(6, st.snake.length + 2);
          const pad = isTail ? 4 : hasFoodBulge ? 1 : 2.5;
          ctx.fillStyle = hasFoodBulge
            ? '#34d399'
            : ratio > 0.5
              ? '#10b981'
              : '#059669';
          ctx.beginPath();
          ctx.roundRect(
            sx + pad,
            sy + pad,
            SNAKE_CELL - pad * 2,
            SNAKE_CELL - pad * 2,
            isTail ? 5 : 4
          );
          ctx.fill();
        } else {
          const pad = isTail ? 3.5 : hasFoodBulge ? 0.5 : 2;
          ctx.fillStyle = pal.ink;
          ctx.fillRect(sx + pad, sy + pad, SNAKE_CELL - pad * 2, SNAKE_CELL - pad * 2);
          if (!isTail && (hasFoodBulge || i % 2 === 0)) {
            ctx.fillStyle = pal.screenBg;
            ctx.fillRect(sx + 7, sy + 7, 4, 4);
          }
        }
      }
    }

    for (const p of st.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    }

    if (isDigital) {
      for (const pop of st.popups) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = pop.color;
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    }
  }, [isDarkActive, styleMode]);

  const queueDirection = useCallback((nextDir: Direction) => {
    const st = stateRef.current;
    if (st.phase !== 'PLAYING') return;
    const queue = st.dirQueue;
    const lastPlanned = queue.length > 0 ? queue[queue.length - 1] : st.dir;
    if (nextDir === lastPlanned || isOppositeDir(lastPlanned, nextDir)) {
      return;
    }
    if (queue.length < 2) {
      queue.push(nextDir);
    }
  }, []);

  const startFreshGame = useCallback(() => {
    soundRef.current?.unlock();
    const st = stateRef.current;
    const mazeWalls = st.arenaMode === 'maze' ? buildMazeWalls(st.mazePreset) : [];
    const initialSnake = getSafeStartSnake(st.mazePreset, st.arenaMode);
    st.mazeWalls = mazeWalls;
    st.snake = initialSnake;
    st.digesting = [];
    st.dir = 'RIGHT';
    st.dirQueue = [];
    st.food = spawnFreeCell([...initialSnake, ...mazeWalls]);
    st.bonus = null;
    st.bonusTicksLeft = 0;
    st.shrinkPill = null;
    st.shrinkTicksLeft = 0;
    st.foodsEaten = 0;
    st.streak = 0;
    st.streakTicksLeft = 0;
    st.score = 0;
    st.tickCounter = 0;
    st.particles = [];
    st.popups = [];
    st.phase = 'PLAYING';
    setScore(0);
    setSnakeLen(initialSnake.length);
    setFoodsEaten(0);
    setStreak(0);
    setElapsedSec(0);
    setBonusRatio(0);
    setShrinkActive(false);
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
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    drawFrame();
    if (phase !== 'PLAYING') return;

    const baseMs = SNAKE_TICK_MS[speed];
    const effectiveMs = autoRamp ? Math.max(46, Math.round(baseMs - foodsEaten * 2.2)) : baseMs;

    const timerId = window.setInterval(() => {
      const st = stateRef.current;
      if (st.phase !== 'PLAYING') return;

      st.tickCounter += 1;

      for (let i = st.particles.length - 1; i >= 0; i -= 1) {
        const pt = st.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 1;
        if (pt.life <= 0) st.particles.splice(i, 1);
      }
      for (let i = st.popups.length - 1; i >= 0; i -= 1) {
        const pop = st.popups[i];
        pop.y += pop.vy;
        pop.life -= 1;
        if (pop.life <= 0) st.popups.splice(i, 1);
      }

      if (st.dirQueue.length > 0) {
        const next = st.dirQueue.shift()!;
        if (!isOppositeDir(st.dir, next)) {
          st.dir = next;
        }
      }

      const head = st.snake[0];
      let nx = head.x;
      let ny = head.y;
      if (st.dir === 'RIGHT') nx += 1;
      else if (st.dir === 'LEFT') nx -= 1;
      else if (st.dir === 'UP') ny -= 1;
      else if (st.dir === 'DOWN') ny += 1;

      if (st.arenaMode === 'wrap') {
        nx = (nx + SNAKE_COLS) % SNAKE_COLS;
        ny = (ny + SNAKE_ROWS) % SNAKE_ROWS;
      } else if (nx < 0 || nx >= SNAKE_COLS || ny < 0 || ny >= SNAKE_ROWS) {
        st.phase = 'GAME_OVER';
        setPhase('GAME_OVER');
        if (soundEnabled) soundRef.current?.gameOver();
        drawFrame();
        return;
      }

      if (st.mazeWalls.some((w) => w.x === nx && w.y === ny)) {
        st.phase = 'GAME_OVER';
        setPhase('GAME_OVER');
        if (soundEnabled) soundRef.current?.gameOver();
        drawFrame();
        return;
      }

      const ateFood = nx === st.food.x && ny === st.food.y;
      const ateBonus = st.bonus !== null && nx === st.bonus.x && ny === st.bonus.y;
      const ateShrink = st.shrinkPill !== null && nx === st.shrinkPill.x && ny === st.shrinkPill.y;

      const checkBody = ateFood ? st.snake : st.snake.slice(0, st.snake.length - 1);
      const hitSelf = checkBody.some((seg) => seg.x === nx && seg.y === ny);
      if (hitSelf) {
        st.phase = 'GAME_OVER';
        setPhase('GAME_OVER');
        if (soundEnabled) soundRef.current?.gameOver();
        drawFrame();
        return;
      }

      const nextSnake = [{ x: nx, y: ny }, ...st.snake];
      if (!ateFood) {
        nextSnake.pop();
      }
      if (ateShrink && nextSnake.length > 5) {
        nextSnake.pop();
        if (nextSnake.length > 5) nextSnake.pop();
      }
      st.snake = nextSnake;
      setSnakeLen(nextSnake.length);

      const snakeSet = new Set(nextSnake.map((p) => `${p.x},${p.y}`));
      st.digesting = st.digesting.filter((key) => snakeSet.has(key));
      if (ateFood) {
        st.digesting.push(`${nx},${ny}`);
      }

      if (st.streakTicksLeft > 0) {
        st.streakTicksLeft -= 1;
        if (st.streakTicksLeft === 0 && st.streak !== 0) {
          st.streak = 0;
          setStreak(0);
        }
      }

      const spawnBurst = (gx: number, gy: number, color: string, count = 8) => {
        const cx = gx * SNAKE_CELL + SNAKE_CELL / 2;
        const cy = gy * SNAKE_CELL + SNAKE_CELL / 2;
        for (let k = 0; k < count; k += 1) {
          const ang = (Math.PI * 2 * k) / count + Math.random() * 0.4;
          const spd = 1.4 + Math.random() * 2.2;
          st.particles.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 11,
            maxLife: 11,
            size: styleMode === 'digital' ? 3.5 : 3,
            color,
          });
        }
      };

      const addPopup = (gx: number, gy: number, text: string, color: string) => {
        st.popups.push({
          x: gx * SNAKE_CELL + SNAKE_CELL / 2,
          y: gy * SNAKE_CELL + 2,
          vy: -1.1,
          text,
          life: 14,
          maxLife: 14,
          color,
        });
      };

      const baseOccupied = () => [
        ...nextSnake,
        ...st.mazeWalls,
        st.food,
        ...(st.bonus ? [st.bonus] : []),
        ...(st.shrinkPill ? [st.shrinkPill] : []),
      ];

      let pointsAdded = 0;
      if (ateFood) {
        st.streak = Math.min(5, st.streak + 1);
        st.streakTicksLeft = 24;
        setStreak(st.streak);
        const streakBonus = st.streak >= 3 ? (st.streak - 2) * 4 : 0;
        const pts = SNAKE_SPEED_MULT[speed] + (arenaMode === 'maze' ? 4 : 0) + streakBonus;
        pointsAdded += pts;
        st.foodsEaten += 1;
        setFoodsEaten(st.foodsEaten);

        spawnBurst(nx, ny, styleMode === 'digital' ? '#fbbf24' : '#1c2a15', 8);
        addPopup(nx, ny, `+${pts}`, '#fbbf24');

        st.food = spawnFreeCell(baseOccupied());
        if (st.foodsEaten % 5 === 0 && !st.bonus) {
          st.bonus = spawnFreeCell([...baseOccupied(), st.food]);
          st.bonusMaxTicks = 42;
          st.bonusTicksLeft = 42;
          setBonusRatio(1);
        }
        if (st.foodsEaten % 8 === 0 && nextSnake.length >= 8 && !st.shrinkPill) {
          st.shrinkPill = spawnFreeCell([...baseOccupied(), st.food]);
          st.shrinkTicksLeft = 36;
          setShrinkActive(true);
        }
        if (soundEnabled) soundRef.current?.eat(st.streak);
      }

      if (ateBonus) {
        const bonusPts = 50 + Math.round(st.bonusTicksLeft * 1.4);
        pointsAdded += bonusPts;
        spawnBurst(nx, ny, styleMode === 'digital' ? '#fb7185' : '#1c2a15', 12);
        addPopup(nx, ny, `+${bonusPts}`, '#fb7185');
        st.bonus = null;
        st.bonusTicksLeft = 0;
        setBonusRatio(0);
        if (soundEnabled) soundRef.current?.bonus();
      } else if (st.bonus) {
        st.bonusTicksLeft -= 1;
        if (st.bonusTicksLeft <= 0) {
          st.bonus = null;
          st.bonusTicksLeft = 0;
          setBonusRatio(0);
        } else {
          setBonusRatio(st.bonusTicksLeft / st.bonusMaxTicks);
        }
      }

      if (ateShrink) {
        const shrinkPts = 35;
        pointsAdded += shrinkPts;
        spawnBurst(nx, ny, styleMode === 'digital' ? '#38bdf8' : '#1c2a15', 10);
        addPopup(nx, ny, `TRIM +${shrinkPts}`, '#38bdf8');
        st.shrinkPill = null;
        st.shrinkTicksLeft = 0;
        setShrinkActive(false);
        if (soundEnabled) soundRef.current?.shrink();
      } else if (st.shrinkPill) {
        st.shrinkTicksLeft -= 1;
        if (st.shrinkTicksLeft <= 0) {
          st.shrinkPill = null;
          st.shrinkTicksLeft = 0;
          setShrinkActive(false);
        }
      }

      if (pointsAdded > 0) {
        st.score += pointsAdded;
        setScore(st.score);
        if (st.score > st.best) {
          st.best = st.score;
          setBestScore(st.best);
          setIsNewBest(true);
          saveStoredInt(SCORE_STORAGE_KEYS.snake, st.best);
          onHighScoreChange(st.best);
        }
      }

      drawFrame();
    }, effectiveMs);

    return () => window.clearInterval(timerId);
  }, [arenaMode, autoRamp, drawFrame, foodsEaten, onHighScoreChange, phase, soundEnabled, speed, styleMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const k = e.key;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') {
        e.preventDefault();
        queueDirection('UP');
      } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
        e.preventDefault();
        queueDirection('DOWN');
      } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
        e.preventDefault();
        queueDirection('LEFT');
      } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
        e.preventDefault();
        queueDirection('RIGHT');
      } else if (k === 'p' || k === 'P' || k === ' ') {
        if (phase === 'PLAYING' || phase === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
      } else if (k === 'Enter' && (phase === 'TITLE_MENU' || phase === 'GAME_OVER')) {
        e.preventDefault();
        startFreshGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, queueDirection, startFreshGame, togglePause]);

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
            <div className="text-lg font-bold leading-tight text-emerald-700 dark:text-emerald-400">
              {bestScore}
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Length</div>
            <div className="text-lg font-bold leading-tight text-slate-950 dark:text-white">{snakeLen}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {streak >= 2 && (
            <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {streak}x Streak
            </span>
          )}
          {shrinkActive && (
            <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400">
              Trim Orb
            </span>
          )}
          {bonusRatio > 0 && (
            <div className="w-20" title="Bonus bug timer">
              <div className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-400">Bonus</div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full bg-rose-500 transition-[width] duration-100"
                  style={{ width: `${Math.round(bonusRatio * 100)}%` }}
                />
              </div>
            </div>
          )}

          {(phase === 'PLAYING' || phase === 'PAUSED') && (
            <button
              type="button"
              data-no-sound="true"
              onClick={togglePause}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 text-xs font-bold text-slate-800 whitespace-nowrap shrink-0 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {phase === 'PAUSED' ? (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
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
        <div className="relative mx-auto aspect-[360/324] w-full overflow-hidden rounded-lg">
          <canvas
            ref={canvasRef}
            width={SNAKE_W}
            height={SNAKE_H}
            onTouchStart={(e) => {
              if (e.touches.length === 1) {
                touchStartRef.current = {
                  x: e.touches[0].clientX,
                  y: e.touches[0].clientY,
                };
              }
            }}
            onTouchMove={(e) => {
              const start = touchStartRef.current;
              if (!start || e.touches.length !== 1) return;
              const dx = e.touches[0].clientX - start.x;
              const dy = e.touches[0].clientY - start.y;
              if (Math.hypot(dx, dy) >= 22) {
                if (Math.abs(dx) > Math.abs(dy)) {
                  queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
                } else {
                  queueDirection(dy > 0 ? 'DOWN' : 'UP');
                }
                touchStartRef.current = {
                  x: e.touches[0].clientX,
                  y: e.touches[0].clientY,
                };
              }
            }}
            onTouchEnd={() => {
              touchStartRef.current = null;
            }}
            className="block h-full w-full touch-none select-none"
          />

          {phase === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-slate-950/86 p-4 text-center text-white backdrop-blur-xs">
              <div className="text-xs font-mono font-semibold text-emerald-400">
                {styleMode === 'retro' ? 'Retro LCD Mode' : 'Digital Neon Mode'}
              </div>
              <h2 className="mt-0.5 text-2xl font-bold tracking-tight">Snake II</h2>
              <p className="mt-1 max-w-xs text-xs text-slate-300">
                Eat apples, catch timed bonus critters, and grab Trim Orbs to shorten a long tail.
              </p>

              <div className="mt-3 w-full max-w-xs space-y-2.5 text-left">
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-300">
                    <span>Speed</span>
                    <button
                      type="button"
                      data-no-sound="true"
                      onClick={() => setAutoRamp((v) => !v)}
                      className={`font-mono text-[11px] underline underline-offset-2 ${
                        autoRamp ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      Auto Speed-Up: {autoRamp ? 'On' : 'Off'}
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['slow', 'normal', 'fast', 'pro'] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        data-no-sound="true"
                        onClick={() => setSpeed(sp)}
                        className={`min-h-[34px] rounded-lg text-xs font-bold capitalize whitespace-nowrap transition-colors ${
                          speed === sp
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {sp}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1 text-[11px] font-semibold text-slate-300">Arena Mode</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['walls', 'Solid Walls'],
                        ['wrap', 'Wrap Around'],
                        ['maze', 'Maze'],
                      ] as const
                    ).map(([modeKey, label]) => (
                      <button
                        key={modeKey}
                        type="button"
                        data-no-sound="true"
                        onClick={() => setArenaMode(modeKey)}
                        className={`min-h-[34px] rounded-lg px-2 text-xs font-bold whitespace-nowrap transition-colors ${
                          arenaMode === modeKey
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {arenaMode === 'maze' && (
                  <div>
                    <div className="mb-1 text-[11px] font-semibold text-slate-300">Maze Layout</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {MAZE_NAMES.map((name, idx) => (
                        <button
                          key={name}
                          type="button"
                          data-no-sound="true"
                          onClick={() => setMazePreset(idx as SnakeMazePreset)}
                          className={`min-h-[32px] rounded-lg px-2 text-[11px] font-semibold truncate transition-colors ${
                            mazePreset === idx
                              ? 'bg-sky-500 text-slate-950'
                              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                data-no-sound="true"
                onClick={startFreshGame}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-6 text-sm font-bold text-slate-950 shadow-md whitespace-nowrap shrink-0 transition-transform hover:scale-[1.03] active:scale-[0.98]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Game</span>
              </button>
            </div>
          )}

          {phase === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-4 text-center text-white backdrop-blur-xs">
              <div className="text-xl font-bold">Game Paused</div>
              <div className="mt-1 text-xs font-mono text-slate-300 tabular-nums">
                Score {score} · Length {snakeLen} · {formatDuration(elapsedSec)}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={togglePause}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-slate-950 whitespace-nowrap"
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
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/88 p-4 text-center text-white backdrop-blur-xs">
              <div className="text-xs font-mono font-bold text-rose-400">Game Over</div>
              <div className="mt-1 font-mono text-4xl font-bold tabular-nums">{score}</div>
              <div className="mt-1 text-xs font-semibold text-emerald-400 tabular-nums">
                {isNewBest ? 'New High Score!' : `Best Score: ${bestScore}`}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono text-slate-300 tabular-nums">
                <span>Length: {snakeLen}</span>
                <span aria-hidden="true">·</span>
                <span>Foods: {foodsEaten}</span>
                <span aria-hidden="true">·</span>
                <span>Time: {formatDuration(elapsedSec)}</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={startFreshGame}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-slate-950 whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={() => setPhase('TITLE_MENU')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-white whitespace-nowrap hover:bg-slate-700"
                >
                  Options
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

      <div className="mx-auto grid w-full max-w-[270px] grid-cols-3 gap-2 pt-1">
        <div />
        <button
          type="button"
          data-no-sound="true"
          aria-label="Move Up"
          onPointerDown={(e) => {
            e.preventDefault();
            queueDirection('UP');
          }}
          className="flex min-h-[54px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 active:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:active:bg-slate-700"
        >
          <ArrowUp className="h-6 w-6" />
        </button>
        <div />

        <button
          type="button"
          data-no-sound="true"
          aria-label="Move Left"
          onPointerDown={(e) => {
            e.preventDefault();
            queueDirection('LEFT');
          }}
          className="flex min-h-[54px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 active:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:active:bg-slate-700"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <button
          type="button"
          data-no-sound="true"
          aria-label={phase === 'PLAYING' ? 'Pause game' : 'Start or resume game'}
          onClick={() => {
            if (phase === 'TITLE_MENU' || phase === 'GAME_OVER') startFreshGame();
            else togglePause();
          }}
          className="flex min-h-[54px] items-center justify-center rounded-xl border border-slate-800 bg-slate-900 font-mono text-xs font-bold text-white shadow-xs active:scale-95 dark:border-slate-600 dark:bg-slate-700"
        >
          {phase === 'PLAYING' ? 'II' : 'OK'}
        </button>
        <button
          type="button"
          data-no-sound="true"
          aria-label="Move Right"
          onPointerDown={(e) => {
            e.preventDefault();
            queueDirection('RIGHT');
          }}
          className="flex min-h-[54px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 active:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:active:bg-slate-700"
        >
          <ArrowRight className="h-6 w-6" />
        </button>

        <div />
        <button
          type="button"
          data-no-sound="true"
          aria-label="Move Down"
          onPointerDown={(e) => {
            e.preventDefault();
            queueDirection('DOWN');
          }}
          className="flex min-h-[54px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 active:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:active:bg-slate-700"
        >
          <ArrowDown className="h-6 w-6" />
        </button>
        <div />
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. FULL-FEATURED NOKIA WALL BREAKER (RETRO + DIGITAL)
 * ========================================================================== */

const WB_W = 360;
const WB_H = 420;
const WB_PADDLE_H = 11;
const WB_PADDLE_Y = WB_H - 28;
const WB_BALL_R = 6;
const WB_COLS = 8;
const WB_BRICK_H = 16;
const WB_BRICK_GAP = 4;
const WB_BRICK_PAD_X = 12;
const WB_BRICK_TOP = 38;
const WB_BRICK_W = (WB_W - WB_BRICK_PAD_X * 2 - WB_BRICK_GAP * (WB_COLS - 1)) / WB_COLS;

type BrickKind = 'normal' | 'armor' | 'tnt' | 'steel';

interface Brick {
  row: number;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  kind: BrickKind;
  hitFlash: number;
}

interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
}

interface LaserBolt {
  x: number;
  y: number;
  vy: number;
}

type CapsuleKind = 'WIDE' | 'SLOW' | 'MULTI' | 'LASER' | 'FIRE' | 'LIFE';

interface Capsule {
  x: number;
  y: number;
  vy: number;
  kind: CapsuleKind;
}

const STAGE_MAPS: { name: string; grid: number[][] }[] = [
  {
    name: 'Classic Wall',
    grid: [
      [2, 2, 2, 2, 2, 2, 2, 2],
      [1, 1, 1, 4, 4, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },
  {
    name: 'Twin Fortress',
    grid: [
      [2, 2, 2, 0, 0, 2, 2, 2],
      [2, 4, 2, 1, 1, 2, 4, 2],
      [1, 1, 1, 2, 2, 1, 1, 1],
      [1, 9, 0, 1, 1, 0, 9, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },
  {
    name: 'Explosive Core',
    grid: [
      [3, 1, 2, 1, 1, 2, 1, 3],
      [1, 2, 4, 2, 2, 4, 2, 1],
      [2, 4, 3, 4, 4, 3, 4, 2],
      [1, 2, 1, 2, 2, 1, 2, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },
  {
    name: 'Steel Maze',
    grid: [
      [0, 2, 3, 2, 2, 3, 2, 0],
      [2, 9, 4, 9, 9, 4, 9, 2],
      [1, 2, 2, 1, 1, 2, 2, 1],
      [9, 1, 1, 4, 4, 1, 1, 9],
      [0, 1, 2, 1, 1, 2, 1, 0],
    ],
  },
  {
    name: 'Laser Grid',
    grid: [
      [3, 3, 2, 4, 4, 2, 3, 3],
      [2, 1, 9, 2, 2, 9, 1, 2],
      [4, 2, 2, 3, 3, 2, 2, 4],
      [1, 9, 1, 1, 1, 1, 9, 1],
      [1, 1, 2, 2, 2, 2, 1, 1],
    ],
  },
  {
    name: 'Final Citadel',
    grid: [
      [3, 9, 3, 4, 4, 3, 9, 3],
      [3, 2, 4, 3, 3, 4, 2, 3],
      [2, 3, 2, 9, 9, 2, 3, 2],
      [1, 2, 4, 2, 2, 4, 2, 1],
      [1, 1, 2, 1, 1, 2, 1, 1],
    ],
  },
];

function buildStageBricks(stageNumber: number): Brick[] {
  const stageDef = STAGE_MAPS[(stageNumber - 1) % STAGE_MAPS.length];
  const layout = stageDef.grid;
  const bricks: Brick[] = [];
  const loopTier = Math.floor((stageNumber - 1) / STAGE_MAPS.length);

  for (let r = 0; r < layout.length; r += 1) {
    for (let c = 0; c < WB_COLS; c += 1) {
      const code = layout[r][c];
      if (!code) continue;

      let kind: BrickKind = 'normal';
      let hp = 1;
      if (code === 9) {
        kind = 'steel';
        hp = 999;
      } else if (code === 4) {
        kind = 'tnt';
        hp = 1;
      } else if (code === 2 || code === 3) {
        kind = 'armor';
        hp = Math.min(3, code + (loopTier > 0 ? 1 : 0));
      } else {
        kind = loopTier > 0 ? 'armor' : 'normal';
        hp = loopTier > 0 ? Math.min(3, 1 + loopTier) : 1;
      }

      bricks.push({
        row: r,
        col: c,
        x: WB_BRICK_PAD_X + c * (WB_BRICK_W + WB_BRICK_GAP),
        y: WB_BRICK_TOP + r * (WB_BRICK_H + WB_BRICK_GAP),
        w: WB_BRICK_W,
        h: WB_BRICK_H,
        hp,
        maxHp: hp,
        kind,
        hitFlash: 0,
      });
    }
  }
  return bricks;
}

const CAPSULE_META: Record<CapsuleKind, { code: string; label: string }> = {
  WIDE: { code: 'W', label: 'Wide Paddle' },
  SLOW: { code: 'S', label: 'Slow Ball' },
  MULTI: { code: 'M', label: 'Multi-Ball' },
  LASER: { code: 'L', label: 'Laser' },
  FIRE: { code: 'F', label: 'Fireball' },
  LIFE: { code: '+', label: '+1 Life' },
};

export const NokiaWallBreakerGame: React.FC<NokiaGameSharedProps> = ({
  styleMode,
  soundEnabled,
  isDarkActive,
  onExit,
  onHighScoreChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef<ReturnType<typeof createArcadeSoundEngine> | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() =>
    readStoredInt(SCORE_STORAGE_KEYS['wall-breaker'], 0)
  );
  const [maxUnlockedStage, setMaxUnlockedStage] = useState(() =>
    Math.min(STAGE_MAPS.length, Math.max(1, readStoredInt(WALL_MAX_STAGE_KEY, 1, 1)))
  );
  const [selectedStartStage, setSelectedStartStage] = useState(1);
  const [stage, setStage] = useState(1);
  const [lives, setLives] = useState(3);
  const [ballCount, setBallCount] = useState(1);
  const [isDocked, setIsDocked] = useState(true);
  const [isNewBest, setIsNewBest] = useState(false);
  const [activeEffect, setActiveEffect] = useState<string | null>(null);

  const inputRef = useRef({ left: false, right: false });
  const hudCacheRef = useRef({
    score: -1,
    lives: -1,
    balls: -1,
    docked: true,
    effect: '' as string | null,
  });

  const simRef = useRef({
    paddleW: 78,
    paddleX: (WB_W - 78) / 2,
    prevPaddleX: (WB_W - 78) / 2,
    paddleHitFlash: 0,
    balls: [
      {
        x: WB_W / 2,
        y: WB_PADDLE_Y - WB_BALL_R - 1,
        vx: 140,
        vy: -235,
        trail: [],
      },
    ] as BallState[],
    docked: true,
    baseSpeed: 270,
    bricks: buildStageBricks(1),
    capsules: [] as Capsule[],
    lasers: [] as LaserBolt[],
    particles: [] as CanvasParticle[],
    popups: [] as FloatingText[],
    wideTimer: 0,
    slowTimer: 0,
    laserTimer: 0,
    fireTimer: 0,
    laserCooldown: 0,
    shakeTimer: 0,
    combo: 0,
    score: 0,
    best: readStoredInt(SCORE_STORAGE_KEYS['wall-breaker'], 0),
    stage: 1,
    lives: 3,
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

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = getArcadePalette(styleMode, isDarkActive);
    const isDigital = pal.mode === 'digital';
    const s = simRef.current;

    ctx.save();
    if (s.shakeTimer > 0) {
      const mag = s.shakeTimer * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    ctx.fillStyle = pal.screenBg;
    ctx.fillRect(0, 0, WB_W, WB_H);

    ctx.strokeStyle = pal.gridLine;
    ctx.lineWidth = 1;
    for (let y = 24; y < WB_H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(WB_W, y + 0.5);
      ctx.stroke();
    }
    if (isDigital) {
      for (let x = 24; x < WB_W; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, WB_H);
        ctx.stroke();
      }
    }

    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, WB_W - 2, WB_H - 2);

    for (const b of s.bricks) {
      let baseColor = pal.brick1;
      if (b.kind === 'steel') baseColor = pal.brickSteel;
      else if (b.kind === 'tnt') baseColor = pal.brickTnt;
      else if (b.hp === 3) baseColor = pal.brick3;
      else if (b.hp === 2) baseColor = pal.brick2;

      ctx.fillStyle = b.hitFlash > 0 ? '#ffffff' : baseColor;
      if (isDigital) {
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 3.5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      } else {
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.strokeStyle = pal.screenBg;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      }

      if (b.kind === 'tnt') {
        ctx.fillStyle = isDigital ? '#ffffff' : pal.screenBg;
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TNT', b.x + b.w / 2, b.y + b.h / 2 + 0.5);
      } else if (b.kind === 'steel') {
        ctx.strokeStyle = isDigital ? '#cbd5e1' : pal.screenBg;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(b.x + 5, b.y + 5);
        ctx.lineTo(b.x + b.w - 5, b.y + b.h - 5);
        ctx.moveTo(b.x + b.w - 5, b.y + 5);
        ctx.lineTo(b.x + 5, b.y + b.h - 5);
        ctx.stroke();
      } else {
        if (b.hp >= 2) {
          ctx.fillStyle = isDigital ? 'rgba(255,255,255,0.75)' : pal.screenBg;
          ctx.fillRect(b.x + b.w / 2 - 4, b.y + b.h / 2 - 1.5, 8, 3);
        }
        if (b.hp === 3) {
          ctx.fillStyle = isDigital ? 'rgba(255,255,255,0.75)' : pal.screenBg;
          ctx.fillRect(b.x + 5, b.y + 4, 2.5, 8);
          ctx.fillRect(b.x + b.w - 7.5, b.y + 4, 2.5, 8);
        }
      }
    }

    for (const bolt of s.lasers) {
      ctx.fillStyle = pal.laser;
      if (isDigital) {
        ctx.fillRect(bolt.x - 1.5, bolt.y - 7, 3, 12);
        ctx.fillStyle = '#fecdd3';
        ctx.fillRect(bolt.x - 0.5, bolt.y - 6, 1, 10);
      } else {
        ctx.fillRect(bolt.x - 1.5, bolt.y - 6, 3, 10);
      }
    }

    for (const cap of s.capsules) {
      const capColor = isDigital
        ? cap.kind === 'LIFE'
          ? '#fb7185'
          : cap.kind === 'WIDE'
            ? '#38bdf8'
            : cap.kind === 'SLOW'
              ? '#fbbf24'
              : cap.kind === 'MULTI'
                ? '#c084fc'
                : cap.kind === 'LASER'
                  ? '#f43f5e'
                  : '#fb923c'
        : cap.kind === 'LIFE' || cap.kind === 'FIRE'
          ? pal.bonus
          : cap.kind === 'WIDE' || cap.kind === 'LASER'
            ? pal.paddle
            : pal.food;

      ctx.fillStyle = capColor;
      if (isDigital) {
        ctx.beginPath();
        ctx.roundRect(cap.x - 13, cap.y - 7.5, 26, 15, 6);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#090d16';
      } else {
        ctx.fillRect(cap.x - 13, cap.y - 7, 26, 14);
        ctx.strokeStyle = pal.screenBg;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cap.x - 13, cap.y - 7, 26, 14);
        ctx.fillStyle = pal.screenBg;
      }

      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(CAPSULE_META[cap.kind].code, cap.x, cap.y + 0.5);
    }

    const squashOffset = s.paddleHitFlash > 0 ? 1.5 : 0;
    ctx.fillStyle = s.laserTimer > 0 && isDigital ? '#f43f5e' : pal.paddle;
    if (isDigital) {
      ctx.beginPath();
      ctx.roundRect(s.paddleX, WB_PADDLE_Y + squashOffset, s.paddleW, WB_PADDLE_H, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(s.paddleX + 10, WB_PADDLE_Y + 2 + squashOffset, s.paddleW - 20, 2);
    } else {
      ctx.fillRect(s.paddleX, WB_PADDLE_Y + squashOffset, s.paddleW, WB_PADDLE_H);
      ctx.fillStyle = pal.screenBg;
      ctx.fillRect(s.paddleX + 6, WB_PADDLE_Y + 3 + squashOffset, 5, 4);
      ctx.fillRect(s.paddleX + s.paddleW - 11, WB_PADDLE_Y + 3 + squashOffset, 5, 4);
    }

    if (s.laserTimer > 0) {
      ctx.fillStyle = isDigital ? '#fda4af' : pal.head;
      ctx.fillRect(s.paddleX + 5, WB_PADDLE_Y - 5 + squashOffset, 4, 5);
      ctx.fillRect(s.paddleX + s.paddleW - 9, WB_PADDLE_Y - 5 + squashOffset, 4, 5);
    }

    for (const pt of s.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      ctx.restore();
    }

    const isFireball = s.fireTimer > 0;
    for (const ball of s.balls) {
      if (isDigital && !s.docked) {
        for (let t = 0; t < ball.trail.length; t += 1) {
          const pos = ball.trail[t];
          const alpha = ((t + 1) / (ball.trail.length + 1)) * 0.35;
          ctx.fillStyle = isFireball
            ? `rgba(251, 146, 60, ${alpha})`
            : `rgba(56, 189, 248, ${alpha})`;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, WB_BALL_R * (0.45 + 0.45 * (t / ball.trail.length)), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (isFireball) {
        ctx.fillStyle = isDigital ? '#fb923c' : pal.bonus;
        if (isDigital) {
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, WB_BALL_R + 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, WB_BALL_R - 1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(
            ball.x - WB_BALL_R - 1,
            ball.y - WB_BALL_R - 1,
            (WB_BALL_R + 1) * 2,
            (WB_BALL_R + 1) * 2
          );
        }
      } else if (isDigital) {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, WB_BALL_R, 0, Math.PI * 2);
        ctx.fillStyle = pal.ball;
        ctx.fill();
      } else {
        ctx.fillStyle = pal.ball;
        ctx.fillRect(
          Math.round(ball.x - WB_BALL_R + 1),
          Math.round(ball.y - WB_BALL_R + 1),
          WB_BALL_R * 2 - 2,
          WB_BALL_R * 2 - 2
        );
      }
    }

    if (s.docked && s.phase === 'PLAYING') {
      ctx.fillStyle = isDigital ? 'rgba(248, 250, 252, 0.85)' : pal.ink;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TAP OR SPACE TO SERVE', WB_W / 2, WB_PADDLE_Y - 26);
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

    ctx.restore();
  }, [isDarkActive, styleMode]);

  const dockBallOnPaddle = (stageNum: number) => {
    const s = simRef.current;
    const speed = Math.min(395, 270 + (stageNum - 1) * 16);
    s.baseSpeed = speed;
    s.paddleW = s.wideTimer > 0 ? 112 : 78;
    s.paddleX = Math.max(4, Math.min(WB_W - s.paddleW - 4, s.paddleX));
    s.docked = true;
    s.balls = [
      {
        x: s.paddleX + s.paddleW / 2,
        y: WB_PADDLE_Y - WB_BALL_R - 1,
        vx: 0,
        vy: -speed,
        trail: [],
      },
    ];
    s.combo = 0;
  };

  const launchOrFireAction = useCallback(() => {
    soundRef.current?.unlock();
    const s = simRef.current;
    if (s.phase !== 'PLAYING') return;

    if (s.docked) {
      const paddleDelta = s.paddleX - s.prevPaddleX;
      const steerBias =
        inputRef.current.right || paddleDelta > 0.5
          ? 0.32
          : inputRef.current.left || paddleDelta < -0.5
            ? -0.32
            : (Math.random() < 0.5 ? -1 : 1) * 0.25;
      const ball = s.balls[0];
      if (ball) {
        ball.vx = Math.sin(steerBias) * s.baseSpeed;
        ball.vy = -Math.cos(steerBias) * s.baseSpeed;
      }
      s.docked = false;
      setIsDocked(false);
      if (soundEnabled) soundRef.current?.launch();
      return;
    }

    if (s.laserTimer > 0 && s.laserCooldown <= 0 && s.lasers.length < 10) {
      s.lasers.push(
        { x: s.paddleX + 7, y: WB_PADDLE_Y - 6, vy: -440 },
        { x: s.paddleX + s.paddleW - 7, y: WB_PADDLE_Y - 6, vy: -440 }
      );
      s.laserCooldown = 0.28;
      if (soundEnabled) soundRef.current?.laser();
    }
  }, [soundEnabled]);

  const startFreshGame = useCallback(
    (startStage = selectedStartStage) => {
      soundRef.current?.unlock();
      const s = simRef.current;
      s.score = 0;
      s.stage = startStage;
      s.lives = 3;
      s.wideTimer = 0;
      s.slowTimer = 0;
      s.laserTimer = 0;
      s.fireTimer = 0;
      s.laserCooldown = 0;
      s.shakeTimer = 0;
      s.capsules = [];
      s.lasers = [];
      s.particles = [];
      s.popups = [];
      s.paddleW = 78;
      s.paddleX = (WB_W - 78) / 2;
      s.prevPaddleX = s.paddleX;
      s.bricks = buildStageBricks(startStage);
      dockBallOnPaddle(startStage);
      s.phase = 'PLAYING';

      hudCacheRef.current = {
        score: 0,
        lives: 3,
        balls: 1,
        docked: true,
        effect: null,
      };
      setScore(0);
      setStage(startStage);
      setLives(3);
      setBallCount(1);
      setIsDocked(true);
      setIsNewBest(false);
      setActiveEffect(null);
      setPhase('PLAYING');
      drawFrame();
    },
    [drawFrame, selectedStartStage]
  );

  const startNextStage = useCallback(() => {
    const s = simRef.current;
    s.stage += 1;
    const nextUnlock = Math.min(STAGE_MAPS.length, Math.max(maxUnlockedStage, s.stage));
    if (nextUnlock > maxUnlockedStage) {
      setMaxUnlockedStage(nextUnlock);
      saveStoredInt(WALL_MAX_STAGE_KEY, nextUnlock);
    }

    s.wideTimer = 0;
    s.slowTimer = 0;
    s.laserTimer = 0;
    s.fireTimer = 0;
    s.laserCooldown = 0;
    s.capsules = [];
    s.lasers = [];
    s.particles = [];
    s.popups = [];
    s.paddleW = 78;
    s.paddleX = (WB_W - 78) / 2;
    s.bricks = buildStageBricks(s.stage);
    dockBallOnPaddle(s.stage);
    s.phase = 'PLAYING';

    hudCacheRef.current = {
      score: s.score,
      lives: s.lives,
      balls: 1,
      docked: true,
      effect: null,
    };
    setStage(s.stage);
    setBallCount(1);
    setIsDocked(true);
    setActiveEffect(null);
    setPhase('PLAYING');
    drawFrame();
  }, [drawFrame, maxUnlockedStage]);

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

    const addPoints = (pts: number, px?: number, py?: number, label?: string) => {
      const s = simRef.current;
      s.score += pts;
      if (s.score > s.best) {
        s.best = s.score;
        setBestScore(s.best);
        setIsNewBest(true);
        saveStoredInt(SCORE_STORAGE_KEYS['wall-breaker'], s.best);
        onHighScoreChange(s.best);
      }
      if (px !== undefined && py !== undefined) {
        s.popups.push({
          x: px,
          y: py,
          vy: -32,
          text: label ?? `+${pts}`,
          life: 0.65,
          maxLife: 0.65,
          color: '#fde047',
        });
      }
    };

    const spawnParticles = (x: number, y: number, color: string, count = 8) => {
      const s = simRef.current;
      for (let i = 0; i < count; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 145;
        s.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.42,
          maxLife: 0.42,
          size: styleMode === 'digital' ? 3.8 : 3,
          color,
        });
      }
    };

    const maybeDropCapsule = (brick: Brick) => {
      const s = simRef.current;
      if (s.capsules.length >= 4 || Math.random() >= 0.24) return;
      const r = Math.random();
      const kind: CapsuleKind =
        r < 0.24
          ? 'WIDE'
          : r < 0.44
            ? 'SLOW'
            : r < 0.63
              ? 'MULTI'
              : r < 0.79
                ? 'LASER'
                : r < 0.92
                  ? 'FIRE'
                  : 'LIFE';
      s.capsules.push({
        x: brick.x + brick.w / 2,
        y: brick.y + brick.h / 2,
        vy: 118,
        kind,
      });
    };

    const detonateBrickAndNeighbors = (originBrick: Brick) => {
      const s = simRef.current;
      const queue: Brick[] = [originBrick];
      const visited = new Set<string>([`${originBrick.row},${originBrick.col}`]);
      let chainCount = 0;

      while (queue.length > 0) {
        const target = queue.shift()!;
        const idx = s.bricks.indexOf(target);
        if (idx !== -1) {
          s.bricks.splice(idx, 1);
        }
        spawnParticles(
          target.x + target.w / 2,
          target.y + target.h / 2,
          styleMode === 'digital' ? '#ef4444' : '#1c2a15',
          14
        );
        chainCount += 1;

        for (let j = s.bricks.length - 1; j >= 0; j -= 1) {
          const nb = s.bricks[j];
          if (nb.kind === 'steel') continue;
          if (Math.abs(nb.row - target.row) <= 1 && Math.abs(nb.col - target.col) <= 1) {
            const key = `${nb.row},${nb.col}`;
            if (nb.kind === 'tnt' && !visited.has(key)) {
              visited.add(key);
              queue.push(nb);
            } else {
              nb.hp -= 2;
              nb.hitFlash = 0.08;
              if (nb.hp <= 0) {
                s.bricks.splice(j, 1);
                spawnParticles(
                  nb.x + nb.w / 2,
                  nb.y + nb.h / 2,
                  styleMode === 'digital' ? '#f97316' : '#1c2a15',
                  7
                );
                chainCount += 1;
              }
            }
          }
        }
      }

      s.shakeTimer = 0.16;
      addPoints(
        chainCount * 22,
        originBrick.x + originBrick.w / 2,
        originBrick.y,
        `BOOM +${chainCount * 22}`
      );
      if (soundEnabled) soundRef.current?.explode();
    };

    const hitBrick = (brick: Brick, isFireball: boolean) => {
      const s = simRef.current;
      if (brick.kind === 'steel') {
        brick.hitFlash = 0.06;
        if (soundEnabled) soundRef.current?.steel();
        return;
      }

      if (brick.kind === 'tnt') {
        detonateBrickAndNeighbors(brick);
        return;
      }

      brick.hp -= isFireball ? brick.hp : 1;
      brick.hitFlash = 0.06;
      s.combo += 1;

      if (brick.hp <= 0) {
        const idx = s.bricks.indexOf(brick);
        if (idx !== -1) s.bricks.splice(idx, 1);
        const pts = 15 * brick.maxHp + Math.min(25, (s.combo - 1) * 4);
        addPoints(pts, brick.x + brick.w / 2, brick.y + 4);
        spawnParticles(
          brick.x + brick.w / 2,
          brick.y + brick.h / 2,
          styleMode === 'digital'
            ? brick.maxHp === 3
              ? '#a855f7'
              : brick.maxHp === 2
                ? '#f59e0b'
                : '#22c55e'
            : '#1c2a15',
          8
        );
        maybeDropCapsule(brick);
        if (soundEnabled) soundRef.current?.brick(s.combo);
      } else {
        addPoints(5);
        if (soundEnabled) soundRef.current?.brickArmor();
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const s = simRef.current;
      if (s.phase !== 'PLAYING') return;

      if (s.paddleHitFlash > 0) s.paddleHitFlash = Math.max(0, s.paddleHitFlash - dt);
      if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
      if (s.laserCooldown > 0) s.laserCooldown = Math.max(0, s.laserCooldown - dt);

      for (const b of s.bricks) {
        if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
      }

      const effectParts: string[] = [];
      if (s.wideTimer > 0) {
        s.wideTimer = Math.max(0, s.wideTimer - dt);
        s.paddleW = s.wideTimer > 0 ? 112 : 78;
        if (s.wideTimer > 0) effectParts.push(`WIDE ${Math.ceil(s.wideTimer)}s`);
      }
      if (s.slowTimer > 0) {
        s.slowTimer = Math.max(0, s.slowTimer - dt);
        if (s.slowTimer > 0) effectParts.push(`SLOW ${Math.ceil(s.slowTimer)}s`);
      }
      if (s.laserTimer > 0) {
        s.laserTimer = Math.max(0, s.laserTimer - dt);
        if (s.laserTimer > 0) effectParts.push(`LASER ${Math.ceil(s.laserTimer)}s`);
      }
      if (s.fireTimer > 0) {
        s.fireTimer = Math.max(0, s.fireTimer - dt);
        if (s.fireTimer > 0) effectParts.push(`FIRE ${Math.ceil(s.fireTimer)}s`);
      }
      const nextEffectLabel = effectParts.length > 0 ? effectParts.join(' · ') : null;

      s.prevPaddleX = s.paddleX;
      const paddleSpeed = 350;
      if (inputRef.current.left) s.paddleX -= paddleSpeed * dt;
      if (inputRef.current.right) s.paddleX += paddleSpeed * dt;
      s.paddleX = Math.max(4, Math.min(WB_W - s.paddleW - 4, s.paddleX));

      if (!s.docked && s.laserTimer > 0 && s.laserCooldown <= 0 && s.lasers.length < 8) {
        s.lasers.push(
          { x: s.paddleX + 7, y: WB_PADDLE_Y - 6, vy: -440 },
          { x: s.paddleX + s.paddleW - 7, y: WB_PADDLE_Y - 6, vy: -440 }
        );
        s.laserCooldown = 0.55;
        if (soundEnabled) soundRef.current?.laser();
      }

      for (let i = s.lasers.length - 1; i >= 0; i -= 1) {
        const bolt = s.lasers[i];
        bolt.y += bolt.vy * dt;
        if (bolt.y < 0) {
          s.lasers.splice(i, 1);
          continue;
        }
        let consumed = false;
        for (let bi = 0; bi < s.bricks.length; bi += 1) {
          const br = s.bricks[bi];
          if (bolt.x >= br.x && bolt.x <= br.x + br.w && bolt.y <= br.y + br.h && bolt.y + 8 >= br.y) {
            hitBrick(br, false);
            consumed = true;
            break;
          }
        }
        if (consumed) {
          s.lasers.splice(i, 1);
        }
      }

      const speedMul = s.slowTimer > 0 ? 0.72 : 1;
      const isFireball = s.fireTimer > 0;

      if (s.docked && s.balls.length > 0) {
        s.balls[0].x = s.paddleX + s.paddleW / 2;
        s.balls[0].y = WB_PADDLE_Y - WB_BALL_R - 1;
        s.balls[0].trail = [];
      } else {
        for (let bi = s.balls.length - 1; bi >= 0; bi -= 1) {
          const ball = s.balls[bi];
          ball.trail.push({ x: ball.x, y: ball.y });
          if (ball.trail.length > 6) ball.trail.shift();

          ball.x += ball.vx * speedMul * dt;
          ball.y += ball.vy * speedMul * dt;

          if (ball.x - WB_BALL_R <= 2) {
            ball.x = 2 + WB_BALL_R;
            ball.vx = Math.abs(ball.vx);
            if (soundEnabled) soundRef.current?.wall();
          } else if (ball.x + WB_BALL_R >= WB_W - 2) {
            ball.x = WB_W - 2 - WB_BALL_R;
            ball.vx = -Math.abs(ball.vx);
            if (soundEnabled) soundRef.current?.wall();
          }
          if (ball.y - WB_BALL_R <= 2) {
            ball.y = 2 + WB_BALL_R;
            ball.vy = Math.abs(ball.vy);
            if (soundEnabled) soundRef.current?.wall();
          }

          if (
            ball.vy > 0 &&
            ball.y + WB_BALL_R >= WB_PADDLE_Y &&
            ball.y - WB_BALL_R <= WB_PADDLE_Y + WB_PADDLE_H &&
            ball.x + WB_BALL_R >= s.paddleX &&
            ball.x - WB_BALL_R <= s.paddleX + s.paddleW
          ) {
            const hitOffset = (ball.x - (s.paddleX + s.paddleW / 2)) / (s.paddleW / 2);
            const clampedOffset = Math.max(-0.92, Math.min(0.92, hitOffset));
            const maxAngle = (64 * Math.PI) / 180;
            const bounceAngle = clampedOffset * maxAngle;
            const speedMag = Math.min(410, Math.hypot(ball.vx, ball.vy) + 3);
            ball.vx = Math.sin(bounceAngle) * speedMag;
            ball.vy = -Math.max(120, Math.cos(bounceAngle) * speedMag);
            ball.y = WB_PADDLE_Y - WB_BALL_R - 0.5;
            s.combo = 0;
            s.paddleHitFlash = 0.08;
            if (soundEnabled) soundRef.current?.paddle();
          }

          for (let i = 0; i < s.bricks.length; i += 1) {
            const b = s.bricks[i];
            const closestX = Math.max(b.x, Math.min(ball.x, b.x + b.w));
            const closestY = Math.max(b.y, Math.min(ball.y, b.y + b.h));
            const dx = ball.x - closestX;
            const dy = ball.y - closestY;
            if (dx * dx + dy * dy <= WB_BALL_R * WB_BALL_R) {
              const shouldBounce = !isFireball || b.kind === 'steel';
              if (shouldBounce) {
                const overlapLeft = ball.x + WB_BALL_R - b.x;
                const overlapRight = b.x + b.w - (ball.x - WB_BALL_R);
                const overlapTop = ball.y + WB_BALL_R - b.y;
                const overlapBottom = b.y + b.h - (ball.y - WB_BALL_R);
                if (Math.min(overlapLeft, overlapRight) < Math.min(overlapTop, overlapBottom)) {
                  ball.vx = -ball.vx;
                } else {
                  ball.vy = -ball.vy;
                }
              }
              hitBrick(b, isFireball);
              break;
            }
          }

          if (ball.y - WB_BALL_R > WB_H + 6) {
            s.balls.splice(bi, 1);
          }
        }
      }

      for (let i = s.capsules.length - 1; i >= 0; i -= 1) {
        const cap = s.capsules[i];
        cap.y += cap.vy * dt;
        const caught =
          cap.y + 7 >= WB_PADDLE_Y &&
          cap.y - 7 <= WB_PADDLE_Y + WB_PADDLE_H &&
          cap.x + 13 >= s.paddleX &&
          cap.x - 13 <= s.paddleX + s.paddleW;
        if (caught) {
          if (cap.kind === 'WIDE') {
            s.wideTimer = 12;
            s.paddleW = 112;
            s.paddleX = Math.min(WB_W - s.paddleW - 4, s.paddleX);
          } else if (cap.kind === 'SLOW') {
            s.slowTimer = 10;
          } else if (cap.kind === 'LASER') {
            s.laserTimer = 10;
          } else if (cap.kind === 'FIRE') {
            s.fireTimer = 9;
          } else if (cap.kind === 'LIFE') {
            s.lives = Math.min(5, s.lives + 1);
          } else if (cap.kind === 'MULTI') {
            const source = s.balls[0];
            if (source && s.balls.length < 3) {
              const spd = Math.max(s.baseSpeed, Math.hypot(source.vx, source.vy));
              const addAngles = s.balls.length === 1 ? [-0.45, 0.45] : [0.35];
              for (const offset of addAngles) {
                if (s.balls.length >= 3) break;
                const baseAng = Math.atan2(source.vx, -source.vy) + offset;
                s.balls.push({
                  x: source.x,
                  y: source.y,
                  vx: Math.sin(baseAng) * spd,
                  vy: -Math.max(120, Math.abs(Math.cos(baseAng) * spd)),
                  trail: [],
                });
              }
              s.docked = false;
            }
          }
          addPoints(25, cap.x, WB_PADDLE_Y - 12, CAPSULE_META[cap.kind].label);
          if (soundEnabled) soundRef.current?.powerup();
          s.capsules.splice(i, 1);
        } else if (cap.y > WB_H + 16) {
          s.capsules.splice(i, 1);
        }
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

      const remainingDestructible = s.bricks.some((b) => b.kind !== 'steel');
      if (!remainingDestructible) {
        const clearBonus = 120 + s.lives * 30;
        addPoints(clearBonus);
        setScore(s.score);
        s.phase = 'STAGE_CLEAR';
        setPhase('STAGE_CLEAR');
        const nextUnlock = Math.min(STAGE_MAPS.length, Math.max(maxUnlockedStage, s.stage + 1));
        if (nextUnlock > maxUnlockedStage) {
          setMaxUnlockedStage(nextUnlock);
          saveStoredInt(WALL_MAX_STAGE_KEY, nextUnlock);
        }
        if (soundEnabled) soundRef.current?.stageClear();
        drawFrame();
        return;
      }

      if (s.balls.length === 0) {
        s.lives -= 1;
        s.capsules = [];
        s.lasers = [];
        s.wideTimer = 0;
        s.slowTimer = 0;
        s.laserTimer = 0;
        s.fireTimer = 0;
        if (s.lives <= 0) {
          setLives(0);
          setBallCount(0);
          setActiveEffect(null);
          s.phase = 'GAME_OVER';
          setPhase('GAME_OVER');
          if (soundEnabled) soundRef.current?.gameOver();
          drawFrame();
          return;
        }
        if (soundEnabled) soundRef.current?.lifeLost();
        dockBallOnPaddle(s.stage);
      }

      const cache = hudCacheRef.current;
      if (cache.score !== s.score) {
        cache.score = s.score;
        setScore(s.score);
      }
      if (cache.lives !== s.lives) {
        cache.lives = s.lives;
        setLives(s.lives);
      }
      if (cache.balls !== s.balls.length) {
        cache.balls = s.balls.length;
        setBallCount(s.balls.length);
      }
      if (cache.docked !== s.docked) {
        cache.docked = s.docked;
        setIsDocked(s.docked);
      }
      if (cache.effect !== nextEffectLabel) {
        cache.effect = nextEffectLabel;
        setActiveEffect(nextEffectLabel);
      }

      drawFrame();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [drawFrame, maxUnlockedStage, onHighScoreChange, phase, soundEnabled, styleMode]);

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
      } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        if (phase === 'PLAYING') {
          e.preventDefault();
          launchOrFireAction();
        }
      } else if (e.key === 'p' || e.key === 'P') {
        if (phase === 'PLAYING' || phase === 'PAUSED') {
          e.preventDefault();
          togglePause();
        }
      } else if (e.key === 'Enter') {
        if (phase === 'TITLE_MENU' || phase === 'GAME_OVER') {
          e.preventDefault();
          startFreshGame(selectedStartStage);
        } else if (phase === 'STAGE_CLEAR') {
          e.preventDefault();
          startNextStage();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
    };
    const onBlur = () => {
      inputRef.current.left = false;
      inputRef.current.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [launchOrFireAction, phase, selectedStartStage, startFreshGame, startNextStage, togglePause]);

  const movePaddleToClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || simRef.current.phase !== 'PLAYING') return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const canvasX = ((clientX - rect.left) / rect.width) * WB_W;
    const nextX = canvasX - simRef.current.paddleW / 2;
    simRef.current.paddleX = Math.max(4, Math.min(WB_W - simRef.current.paddleW - 4, nextX));
  };

  const currentStageName = STAGE_MAPS[(stage - 1) % STAGE_MAPS.length].name;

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
            <div className="text-lg font-bold leading-tight text-amber-600 dark:text-amber-400">
              {bestScore}
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Stage {stage}
            </div>
            <div className="max-w-[95px] truncate text-xs font-bold leading-tight text-slate-950 dark:text-white">
              {currentStageName}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {ballCount > 1 && (
            <span className="font-mono text-xs font-bold text-violet-600 dark:text-violet-400 tabular-nums">
              {ballCount}x Balls
            </span>
          )}
          {activeEffect && (
            <span className="max-w-[140px] truncate font-mono text-[11px] font-bold text-sky-700 dark:text-sky-400 tabular-nums">
              {activeEffect}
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
        <div className="relative mx-auto aspect-[360/420] w-full max-w-[440px] overflow-hidden rounded-lg">
          <canvas
            ref={canvasRef}
            width={WB_W}
            height={WB_H}
            onPointerDown={(e) => {
              movePaddleToClientX(e.clientX);
              launchOrFireAction();
            }}
            onPointerMove={(e) => {
              if (e.buttons > 0 || e.pointerType === 'touch') {
                movePaddleToClientX(e.clientX);
              }
            }}
            className="block h-full w-full touch-none select-none cursor-ew-resize"
          />

          {phase === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-slate-950/88 p-4 text-center text-white backdrop-blur-xs">
              <div className="text-xs font-mono font-semibold text-amber-400">
                {styleMode === 'retro' ? 'Retro LCD Mode' : 'Digital Neon Mode'}
              </div>
              <h2 className="mt-0.5 text-2xl font-bold tracking-tight">Wall Breaker</h2>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-300">
                Smash armored blocks and TNT crates. Catch power capsules to split balls, fire lasers, or charge up Fireball mode.
              </p>

              <div className="mt-3 grid w-full max-w-xs grid-cols-3 gap-1.5 rounded-xl bg-slate-900/90 p-2.5 text-[11px] font-mono">
                <div>
                  <div className="font-bold text-sky-400">[W]</div>
                  <div className="text-slate-300">Wide Pad</div>
                </div>
                <div>
                  <div className="font-bold text-amber-400">[S]</div>
                  <div className="text-slate-300">Slow Ball</div>
                </div>
                <div>
                  <div className="font-bold text-violet-400">[M]</div>
                  <div className="text-slate-300">Multi-Ball</div>
                </div>
                <div>
                  <div className="font-bold text-rose-400">[L]</div>
                  <div className="text-slate-300">Laser</div>
                </div>
                <div>
                  <div className="font-bold text-orange-400">[F]</div>
                  <div className="text-slate-300">Fireball</div>
                </div>
                <div>
                  <div className="font-bold text-emerald-400">[+]</div>
                  <div className="text-slate-300">+1 Life</div>
                </div>
              </div>

              <div className="mt-3 w-full max-w-xs text-left">
                <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-300">
                  <span>Select Stage</span>
                  <span className="font-mono text-amber-400 truncate max-w-[140px]">
                    {STAGE_MAPS[selectedStartStage - 1]?.name}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {STAGE_MAPS.map((stInfo, idx) => {
                    const num = idx + 1;
                    const unlocked = num <= maxUnlockedStage;
                    return (
                      <button
                        key={stInfo.name}
                        type="button"
                        data-no-sound="true"
                        disabled={!unlocked}
                        onClick={() => setSelectedStartStage(num)}
                        className={`min-h-[34px] rounded-lg font-mono text-xs font-bold transition-colors ${
                          selectedStartStage === num
                            ? 'bg-amber-400 text-slate-950'
                            : unlocked
                              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                              : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                data-no-sound="true"
                onClick={() => startFreshGame(selectedStartStage)}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-6 text-sm font-bold text-slate-950 shadow-md whitespace-nowrap shrink-0 transition-transform hover:scale-[1.03] active:scale-[0.98]"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Start Stage {selectedStartStage}</span>
              </button>
            </div>
          )}

          {phase === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-4 text-center text-white backdrop-blur-xs">
              <div className="text-xl font-bold">Game Paused</div>
              <div className="mt-1 text-xs font-mono text-slate-300 tabular-nums">
                Stage {stage} · Score {score}
              </div>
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
                  onClick={() => startFreshGame(stage)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-white whitespace-nowrap hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restart Stage</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'STAGE_CLEAR' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/84 p-5 text-center text-white backdrop-blur-xs">
              <div className="font-mono text-xs font-bold text-emerald-400">
                Stage {stage} Cleared
              </div>
              <div className="mt-1 font-mono text-3xl font-bold tabular-nums">{score}</div>
              <p className="mt-1 text-xs text-slate-300">
                Next: Stage {stage + 1} ({STAGE_MAPS[stage % STAGE_MAPS.length].name})
              </p>
              <button
                type="button"
                data-no-sound="true"
                onClick={startNextStage}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-400 px-6 text-sm font-bold text-slate-950 shadow-md whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Next Stage ({stage + 1})</span>
              </button>
            </div>
          )}

          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/88 p-5 text-center text-white backdrop-blur-xs">
              <div className="font-mono text-xs font-bold text-rose-400">Game Over</div>
              <div className="mt-1 font-mono text-4xl font-bold tabular-nums">{score}</div>
              <div className="mt-1 text-xs font-semibold text-amber-400 tabular-nums">
                {isNewBest ? 'New High Score!' : `Stage ${stage} · Best: ${bestScore}`}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={() => startFreshGame(selectedStartStage)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-400 px-5 text-sm font-bold text-slate-950 whitespace-nowrap"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play Again</span>
                </button>
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={() => setPhase('TITLE_MENU')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-white whitespace-nowrap hover:bg-slate-700"
                >
                  Stages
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

      <div className="mx-auto grid w-full max-w-[440px] grid-cols-[1fr_auto_1fr] gap-2.5 pt-1">
        <button
          type="button"
          data-no-sound="true"
          aria-label="Move paddle left"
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
          className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 shadow-xs active:scale-[0.98] active:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:active:bg-slate-700"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Left</span>
        </button>

        <button
          type="button"
          data-no-sound="true"
          onClick={launchOrFireAction}
          disabled={phase !== 'PLAYING'}
          aria-label={isDocked ? 'Launch ball' : 'Fire lasers'}
          className="flex min-h-[54px] min-w-[96px] items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs font-bold text-white shadow-xs whitespace-nowrap active:scale-[0.97] disabled:opacity-45 dark:border-slate-600 dark:bg-slate-700"
        >
          {isDocked ? (
            <>
              <Zap className="h-4 w-4 text-amber-400" />
              <span>Serve</span>
            </>
          ) : (
            <>
              <Crosshair className="h-4 w-4 text-rose-400" />
              <span>Fire</span>
            </>
          )}
        </button>

        <button
          type="button"
          data-no-sound="true"
          aria-label="Move paddle right"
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
          className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 shadow-xs active:scale-[0.98] active:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:active:bg-slate-700"
        >
          <span>Right</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
