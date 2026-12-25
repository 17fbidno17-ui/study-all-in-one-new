import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Heart, Pause, Play, RotateCcw } from 'lucide-react';
import {
  BOUNCE_MAX_LEVEL_KEY,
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

const BN_W = 400;
const BN_H = 260;

interface PlatformBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'solid' | 'spring' | 'water' | 'inflator' | 'deflator';
}

interface RingHoop {
  x: number;
  y: number;
  collected: boolean;
}

interface SpikeHazard {
  x: number;
  y: number;
  w: number;
  h: number;
  movingRange?: number;
  baseX?: number;
  dir?: number;
}

interface Checkpoint {
  x: number;
  y: number;
  reached: boolean;
}

interface BounceLevelDef {
  name: string;
  worldWidth: number;
  startX: number;
  startY: number;
  goalX: number;
  goalY: number;
  platforms: PlatformBlock[];
  rings: RingHoop[];
  spikes: SpikeHazard[];
  checkpoints: Checkpoint[];
}

function buildBounceLevel(levelNum: number): BounceLevelDef {
  const idx = (levelNum - 1) % 4;
  if (idx === 0) {
    return {
      name: 'Rolling Meadows',
      worldWidth: 1120,
      startX: 52,
      startY: 160,
      goalX: 1030,
      goalY: 164,
      platforms: [
        { x: 0, y: 224, w: 360, h: 36, kind: 'solid' },
        { x: 180, y: 164, w: 96, h: 16, kind: 'solid' },
        { x: 360, y: 210, w: 180, h: 50, kind: 'water' },
        { x: 300, y: 210, w: 50, h: 14, kind: 'inflator' },
        { x: 540, y: 224, w: 580, h: 36, kind: 'solid' },
        { x: 640, y: 206, w: 46, h: 18, kind: 'spring' },
        { x: 740, y: 132, w: 130, h: 16, kind: 'solid' },
        { x: 920, y: 180, w: 46, h: 14, kind: 'deflator' },
      ],
      rings: [
        { x: 228, y: 126, collected: false },
        { x: 450, y: 158, collected: false },
        { x: 805, y: 92, collected: false },
        { x: 945, y: 134, collected: false },
      ],
      spikes: [{ x: 605, y: 204, w: 26, h: 20 }],
      checkpoints: [{ x: 565, y: 194, reached: false }],
    };
  }
  if (idx === 1) {
    return {
      name: 'Spike Canyon',
      worldWidth: 1240,
      startX: 48,
      startY: 165,
      goalX: 1150,
      goalY: 150,
      platforms: [
        { x: 0, y: 224, w: 280, h: 36, kind: 'solid' },
        { x: 230, y: 206, w: 44, h: 18, kind: 'spring' },
        { x: 330, y: 168, w: 150, h: 18, kind: 'solid' },
        { x: 530, y: 192, w: 180, h: 18, kind: 'solid' },
        { x: 740, y: 220, w: 210, h: 40, kind: 'water' },
        { x: 660, y: 178, w: 42, h: 14, kind: 'inflator' },
        { x: 950, y: 224, w: 290, h: 36, kind: 'solid' },
        { x: 1010, y: 140, w: 120, h: 16, kind: 'solid' },
      ],
      rings: [
        { x: 252, y: 112, collected: false },
        { x: 405, y: 130, collected: false },
        { x: 620, y: 148, collected: false },
        { x: 845, y: 166, collected: false },
        { x: 1070, y: 98, collected: false },
      ],
      spikes: [
        { x: 375, y: 150, w: 24, h: 18 },
        { x: 585, y: 172, w: 28, h: 20, movingRange: 65, baseX: 585, dir: 1 },
        { x: 1030, y: 204, w: 28, h: 20 },
      ],
      checkpoints: [{ x: 550, y: 162, reached: false }],
    };
  }
  if (idx === 2) {
    return {
      name: 'Sky Factory',
      worldWidth: 1320,
      startX: 48,
      startY: 160,
      goalX: 1235,
      goalY: 118,
      platforms: [
        { x: 0, y: 224, w: 240, h: 36, kind: 'solid' },
        { x: 270, y: 192, w: 110, h: 16, kind: 'solid' },
        { x: 420, y: 156, w: 110, h: 16, kind: 'solid' },
        { x: 575, y: 186, w: 46, h: 18, kind: 'spring' },
        { x: 680, y: 120, w: 160, h: 16, kind: 'solid' },
        { x: 870, y: 212, w: 190, h: 48, kind: 'water' },
        { x: 800, y: 106, w: 42, h: 14, kind: 'inflator' },
        { x: 1060, y: 224, w: 260, h: 36, kind: 'solid' },
        { x: 1100, y: 206, w: 46, h: 18, kind: 'spring' },
        { x: 1165, y: 152, w: 140, h: 18, kind: 'solid' },
      ],
      rings: [
        { x: 325, y: 148, collected: false },
        { x: 475, y: 112, collected: false },
        { x: 755, y: 78, collected: false },
        { x: 965, y: 162, collected: false },
        { x: 1125, y: 92, collected: false },
      ],
      spikes: [
        { x: 720, y: 102, w: 24, h: 18 },
        { x: 1175, y: 204, w: 32, h: 20, movingRange: 45, baseX: 1175, dir: 1 },
      ],
      checkpoints: [{ x: 695, y: 90, reached: false }],
    };
  }
  return {
    name: 'Citadel Spire',
    worldWidth: 1400,
    startX: 50,
    startY: 160,
    goalX: 1315,
    goalY: 114,
    platforms: [
      { x: 0, y: 224, w: 260, h: 36, kind: 'solid' },
      { x: 190, y: 206, w: 46, h: 18, kind: 'spring' },
      { x: 295, y: 134, w: 135, h: 16, kind: 'solid' },
      { x: 485, y: 174, w: 135, h: 16, kind: 'solid' },
      { x: 660, y: 214, w: 210, h: 46, kind: 'water' },
      { x: 585, y: 160, w: 42, h: 14, kind: 'inflator' },
      { x: 870, y: 224, w: 220, h: 36, kind: 'solid' },
      { x: 940, y: 206, w: 46, h: 18, kind: 'spring' },
      { x: 1055, y: 146, w: 135, h: 16, kind: 'solid' },
      { x: 1225, y: 152, w: 165, h: 18, kind: 'solid' },
    ],
    rings: [
      { x: 215, y: 94, collected: false },
      { x: 362, y: 94, collected: false },
      { x: 552, y: 132, collected: false },
      { x: 765, y: 162, collected: false },
      { x: 965, y: 90, collected: false },
      { x: 1122, y: 102, collected: false },
    ],
    spikes: [
      { x: 335, y: 116, w: 24, h: 18 },
      { x: 515, y: 154, w: 26, h: 20, movingRange: 55, baseX: 515, dir: 1 },
      { x: 900, y: 204, w: 28, h: 20 },
      { x: 1100, y: 128, w: 24, h: 18 },
    ],
    checkpoints: [
      { x: 505, y: 144, reached: false },
      { x: 890, y: 194, reached: false },
    ],
  };
}

export const NokiaBounceGame: React.FC<NokiaGameSharedProps> = ({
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
  const [bestScore, setBestScore] = useState(() => readStoredInt(SCORE_STORAGE_KEYS.bounce, 0));
  const [maxUnlocked, setMaxUnlocked] = useState(() =>
    Math.min(4, Math.max(1, readStoredInt(BOUNCE_MAX_LEVEL_KEY, 1, 1)))
  );
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [levelNum, setLevelNum] = useState(1);
  const [ringsLeft, setRingsLeft] = useState(4);
  const [lives, setLives] = useState(3);
  const [isBigBall, setIsBigBall] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);

  const inputRef = useRef({ left: false, right: false, jump: false });
  const hudCacheRef = useRef({ score: -1, lives: -1, ringsLeft: -1, big: false });

  const simRef = useRef({
    level: buildBounceLevel(1),
    levelNum: 1,
    x: 52,
    y: 160,
    vx: 0,
    vy: 0,
    radius: 10,
    isBig: false,
    grounded: false,
    respawnX: 52,
    respawnY: 160,
    camX: 0,
    lives: 3,
    score: 0,
    best: readStoredInt(SCORE_STORAGE_KEYS.bounce, 0),
    invuln: 0,
    squash: 0,
    particles: [] as CanvasParticle[],
    popups: [] as FloatingText[],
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
    const lvl = s.level;

    ctx.fillStyle = pal.screenBg;
    ctx.fillRect(0, 0, BN_W, BN_H);

    // Subtle parallax background grid
    ctx.strokeStyle = pal.gridLine;
    ctx.lineWidth = 1;
    const bgOffset = -(s.camX * 0.4) % 32;
    for (let x = bgOffset; x < BN_W; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, BN_H);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(-s.camX, 0);

    // Platforms, Springs, Water Pools, Morph Pads
    for (const p of lvl.platforms) {
      if (p.kind === 'water') {
        ctx.fillStyle = isDigital ? 'rgba(56, 189, 248, 0.35)' : pal.inkSoft;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = isDigital ? '#38bdf8' : pal.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        for (let wx = p.x; wx <= p.x + p.w; wx += 12) {
          ctx.lineTo(wx + 6, p.y + 3);
          ctx.lineTo(wx + 12, p.y);
        }
        ctx.stroke();
      } else if (p.kind === 'spring') {
        ctx.fillStyle = isDigital ? '#f59e0b' : pal.brick3;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = isDigital ? '#fef3c7' : pal.screenBg;
        ctx.fillRect(p.x + 6, p.y + 3, p.w - 12, 4);
      } else if (p.kind === 'inflator') {
        ctx.fillStyle = isDigital ? '#a855f7' : pal.brick2;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BIG', p.x + p.w / 2, p.y + 10);
      } else if (p.kind === 'deflator') {
        ctx.fillStyle = isDigital ? '#10b981' : pal.brick1;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SML', p.x + p.w / 2, p.y + 10);
      } else {
        ctx.fillStyle = isDigital ? '#334155' : pal.ink;
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = isDigital ? '#475569' : pal.inkSoft;
        ctx.fillRect(p.x, p.y, p.w, 4);
      }
    }

    // Checkpoints
    for (const cp of lvl.checkpoints) {
      ctx.fillStyle = cp.reached
        ? isDigital
          ? '#34d399'
          : pal.head
        : isDigital
          ? '#64748b'
          : pal.inkSoft;
      ctx.fillRect(cp.x - 2, cp.y, 4, 30);
      ctx.fillRect(cp.x + 2, cp.y, 14, 10);
    }

    // Spikes
    for (const sp of lvl.spikes) {
      ctx.fillStyle = isDigital ? '#ef4444' : pal.head;
      const teeth = Math.max(2, Math.round(sp.w / 9));
      const tw = sp.w / teeth;
      for (let t = 0; t < teeth; t += 1) {
        const tx = sp.x + t * tw;
        ctx.beginPath();
        ctx.moveTo(tx, sp.y + sp.h);
        ctx.lineTo(tx + tw / 2, sp.y);
        ctx.lineTo(tx + tw, sp.y + sp.h);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Rings / Hoops
    for (const ring of lvl.rings) {
      ctx.strokeStyle = ring.collected
        ? isDigital
          ? 'rgba(148, 163, 184, 0.35)'
          : pal.inkSoft
        : isDigital
          ? '#fbbf24'
          : pal.head;
      ctx.lineWidth = ring.collected ? 2 : 3.5;
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, 9, 17, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Exit Gate
    const allCollected = lvl.rings.every((r) => r.collected);
    ctx.strokeStyle = allCollected ? (isDigital ? '#34d399' : pal.head) : pal.inkSoft;
    ctx.lineWidth = 3;
    ctx.strokeRect(lvl.goalX - 16, lvl.goalY - 30, 32, 60);
    if (allCollected) {
      ctx.fillStyle = isDigital ? 'rgba(52, 211, 153, 0.35)' : pal.inkSoft;
      ctx.fillRect(lvl.goalX - 13, lvl.goalY - 27, 26, 54);
    }

    // Bouncing Ball
    const hideBlink = s.invuln > 0 && Math.floor(s.invuln * 16) % 2 === 0;
    if (!hideBlink) {
      const rx = s.radius + s.squash * 2.5;
      const ry = Math.max(5, s.radius - s.squash * 2.2);
      ctx.fillStyle = isDigital ? '#ef4444' : pal.head;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isDigital ? '#fca5a5' : pal.screenBg;
      ctx.beginPath();
      ctx.arc(s.x - rx * 0.28, s.y - ry * 0.28, Math.max(2, rx * 0.24), 0, Math.PI * 2);
      ctx.fill();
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

    ctx.restore();

    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, BN_W - 2, BN_H - 2);
  }, [isDarkActive, styleMode]);

  const loadLevel = useCallback(
    (num: number, keepScore = false) => {
      const s = simRef.current;
      const lvl = buildBounceLevel(num);
      s.level = lvl;
      s.levelNum = num;
      s.x = lvl.startX;
      s.y = lvl.startY;
      s.vx = 0;
      s.vy = 0;
      s.radius = 10;
      s.isBig = false;
      s.respawnX = lvl.startX;
      s.respawnY = lvl.startY;
      s.camX = 0;
      s.invuln = 0.7;
      s.squash = 0;
      s.particles = [];
      s.popups = [];
      if (!keepScore) {
        s.score = 0;
        s.lives = 3;
      }
      s.phase = 'PLAYING';
      hudCacheRef.current = { score: -1, lives: -1, ringsLeft: -1, big: false };
      setLevelNum(num);
      setScore(s.score);
      setLives(s.lives);
      setRingsLeft(lvl.rings.length);
      setIsBigBall(false);
      setIsNewBest(false);
      setPhase('PLAYING');
      drawFrame();
    },
    [drawFrame]
  );

  const startFreshGame = useCallback(
    (startLvl = selectedLevel) => {
      soundRef.current?.unlock();
      loadLevel(startLvl, false);
    },
    [loadLevel, selectedLevel]
  );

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

    const addPts = (pts: number, px: number, py: number, label?: string) => {
      const s = simRef.current;
      s.score += pts;
      if (s.score > s.best) {
        s.best = s.score;
        setBestScore(s.best);
        setIsNewBest(true);
        saveStoredInt(SCORE_STORAGE_KEYS.bounce, s.best);
        onHighScoreChange(s.best);
      }
      s.popups.push({
        x: px,
        y: py,
        vy: -28,
        text: label ?? `+${pts}`,
        life: 0.7,
        maxLife: 0.7,
        color: '#fbbf24',
      });
    };

    const hitHazard = () => {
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
      s.x = s.respawnX;
      s.y = s.respawnY;
      s.vx = 0;
      s.vy = 0;
      s.invuln = 1.4;
      if (soundEnabled) soundRef.current?.lifeLost();
    };

    const step = (now: number) => {
      const dt = Math.min(0.03, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const s = simRef.current;
      if (s.phase !== 'PLAYING') return;

      const lvl = s.level;
      if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);
      if (s.squash > 0) s.squash = Math.max(0, s.squash - dt * 5);

      // Horizontal acceleration
      const accel = 760;
      const maxVx = 215;
      if (inputRef.current.left) {
        s.vx = Math.max(-maxVx, s.vx - accel * dt);
      } else if (inputRef.current.right) {
        s.vx = Math.min(maxVx, s.vx + accel * dt);
      } else {
        s.vx *= Math.pow(0.02, dt);
        if (Math.abs(s.vx) < 4) s.vx = 0;
      }

      // Check water overlap for buoyancy
      const inWater = lvl.platforms.some(
        (p) =>
          p.kind === 'water' &&
          s.x + s.radius > p.x &&
          s.x - s.radius < p.x + p.w &&
          s.y + s.radius > p.y &&
          s.y - s.radius < p.y + p.h
      );

      if (inWater && s.isBig) {
        s.vy -= 720 * dt; // Big inflated ball floats upward in water!
        s.vy = Math.max(-165, Math.min(180, s.vy));
      } else {
        s.vy += (inWater ? 340 : 690) * dt;
      }

      if (inputRef.current.jump && (s.grounded || inWater)) {
        s.vy = inWater ? -215 : s.isBig ? -335 : -305;
        s.grounded = false;
        s.squash = 0.7;
        if (soundEnabled) soundRef.current?.jump();
      }

      s.x += s.vx * dt;
      if (s.x - s.radius < 2) {
        s.x = 2 + s.radius;
        s.vx = Math.max(0, s.vx);
      } else if (s.x + s.radius > lvl.worldWidth - 2) {
        s.x = lvl.worldWidth - 2 - s.radius;
        s.vx = Math.min(0, s.vx);
      }

      s.y += s.vy * dt;
      s.grounded = false;

      // Platform collisions
      for (const p of lvl.platforms) {
        if (p.kind === 'water') continue;
        const closestX = Math.max(p.x, Math.min(s.x, p.x + p.w));
        const closestY = Math.max(p.y, Math.min(s.y, p.y + p.h));
        const dx = s.x - closestX;
        const dy = s.y - closestY;
        if (dx * dx + dy * dy <= s.radius * s.radius) {
          const overTop = s.y + s.radius - p.y;
          const overBottom = p.y + p.h - (s.y - s.radius);
          const overLeft = s.x + s.radius - p.x;
          const overRight = p.x + p.w - (s.x - s.radius);
          const minY = Math.min(overTop, overBottom);
          const minX = Math.min(overLeft, overRight);

          if (minY <= minX) {
            if (overTop < overBottom && s.vy >= 0) {
              s.y = p.y - s.radius;
              if (p.kind === 'spring') {
                s.vy = -440;
                s.squash = 1;
                if (soundEnabled) soundRef.current?.spring();
              } else {
                if (s.vy > 150) s.squash = 0.75;
                // Natural rubber bounce unless holding tiny roll
                s.vy = s.vy > 140 ? -s.vy * 0.42 : 0;
                s.grounded = true;
              }
              if (p.kind === 'inflator' && !s.isBig) {
                s.isBig = true;
                s.radius = 14;
                s.y = p.y - s.radius;
                if (soundEnabled) soundRef.current?.powerup();
              } else if (p.kind === 'deflator' && s.isBig) {
                s.isBig = false;
                s.radius = 10;
                if (soundEnabled) soundRef.current?.shrink();
              }
            } else if (overBottom < overTop && s.vy < 0) {
              s.y = p.y + p.h + s.radius;
              s.vy = 0;
            }
          } else {
            if (overLeft < overRight) s.x = p.x - s.radius;
            else s.x = p.x + p.w + s.radius;
            s.vx = 0;
          }
        }
      }

      // Fell below canyon
      if (s.y - s.radius > BN_H + 10) {
        hitHazard();
        if (s.phase !== 'PLAYING') return;
      }

      // Moving Spikes
      for (const sp of lvl.spikes) {
        if (sp.movingRange && sp.baseX !== undefined) {
          sp.x += (sp.dir ?? 1) * 58 * dt;
          if (sp.x > sp.baseX + sp.movingRange) sp.dir = -1;
          if (sp.x < sp.baseX - sp.movingRange) sp.dir = 1;
        }
        if (
          s.x + s.radius - 2 > sp.x &&
          s.x - s.radius + 2 < sp.x + sp.w &&
          s.y + s.radius - 2 > sp.y &&
          s.y - s.radius + 2 < sp.y + sp.h
        ) {
          hitHazard();
          if (s.phase !== 'PLAYING') return;
        }
      }

      // Checkpoints
      for (const cp of lvl.checkpoints) {
        if (!cp.reached && Math.hypot(s.x - cp.x, s.y - (cp.y + 15)) < 26) {
          cp.reached = true;
          s.respawnX = cp.x;
          s.respawnY = cp.y - 4;
          addPts(40, cp.x, cp.y, 'CHECKPOINT');
          if (soundEnabled) soundRef.current?.powerup();
        }
      }

      // Hoops
      for (const ring of lvl.rings) {
        if (!ring.collected && Math.hypot(s.x - ring.x, s.y - ring.y) < s.radius + 13) {
          ring.collected = true;
          addPts(75, ring.x, ring.y - 12);
          for (let k = 0; k < 10; k += 1) {
            const ang = (Math.PI * 2 * k) / 10;
            s.particles.push({
              x: ring.x,
              y: ring.y,
              vx: Math.cos(ang) * 90,
              vy: Math.sin(ang) * 90,
              life: 0.4,
              maxLife: 0.4,
              size: 3.5,
              color: '#fbbf24',
            });
          }
          if (soundEnabled) soundRef.current?.bonus();
        }
      }

      // Exit Gate Check
      const remainingRings = lvl.rings.filter((r) => !r.collected).length;
      if (remainingRings === 0 && Math.abs(s.x - lvl.goalX) < 20 && Math.abs(s.y - lvl.goalY) < 32) {
        addPts(150 + s.lives * 30, lvl.goalX, lvl.goalY, 'CLEAR!');
        setScore(s.score);
        s.phase = 'STAGE_CLEAR';
        setPhase('STAGE_CLEAR');
        const nextUnlock = Math.min(4, Math.max(maxUnlocked, s.levelNum + 1));
        if (nextUnlock > maxUnlocked) {
          setMaxUnlocked(nextUnlock);
          saveStoredInt(BOUNCE_MAX_LEVEL_KEY, nextUnlock);
        }
        if (soundEnabled) soundRef.current?.stageClear();
        drawFrame();
        return;
      }

      // Camera smooth follow
      const targetCam = Math.max(0, Math.min(lvl.worldWidth - BN_W, s.x - BN_W * 0.38));
      s.camX += (targetCam - s.camX) * Math.min(1, dt * 8);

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

      const cache = hudCacheRef.current;
      if (cache.score !== s.score) {
        cache.score = s.score;
        setScore(s.score);
      }
      if (cache.lives !== s.lives) {
        cache.lives = s.lives;
        setLives(s.lives);
      }
      if (cache.ringsLeft !== remainingRings) {
        cache.ringsLeft = remainingRings;
        setRingsLeft(remainingRings);
      }
      if (cache.big !== s.isBig) {
        cache.big = s.isBig;
        setIsBigBall(s.isBig);
      }

      drawFrame();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [drawFrame, maxUnlocked, onHighScoreChange, phase, soundEnabled]);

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
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (phase === 'PLAYING') {
          e.preventDefault();
          inputRef.current.jump = true;
        }
      } else if (e.key === 'p' || e.key === 'P') {
        if (phase === 'PLAYING' || phase === 'PAUSED') togglePause();
      } else if (e.key === 'Enter') {
        if (phase === 'TITLE_MENU' || phase === 'GAME_OVER') startFreshGame(selectedLevel);
        else if (phase === 'STAGE_CLEAR') loadLevel(simRef.current.levelNum + 1, true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = false;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = false;
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        inputRef.current.jump = false;
      }
    };
    const onBlur = () => {
      inputRef.current = { left: false, right: false, jump: false };
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [loadLevel, phase, selectedLevel, startFreshGame, togglePause]);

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
            <div className="text-lg font-bold leading-tight text-rose-600 dark:text-rose-400">{bestScore}</div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Hoops Left
            </div>
            <div className="text-lg font-bold leading-tight text-amber-600 dark:text-amber-400">
              {ringsLeft}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isBigBall && (
            <span className="font-mono text-xs font-bold text-violet-600 dark:text-violet-400">
              Big Ball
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
        <div className="relative mx-auto aspect-[400/260] w-full overflow-hidden rounded-lg">
          <canvas
            ref={canvasRef}
            width={BN_W}
            height={BN_H}
            onPointerDown={(e) => {
              if (simRef.current.phase !== 'PLAYING') return;
              e.preventDefault();
              inputRef.current.jump = true;
            }}
            onPointerUp={() => {
              inputRef.current.jump = false;
            }}
            onPointerCancel={() => {
              inputRef.current.jump = false;
            }}
            onPointerLeave={() => {
              inputRef.current.jump = false;
            }}
            className="block h-full w-full touch-none select-none"
          />

          {phase === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-slate-950/88 p-3 sm:p-4 text-center text-white backdrop-blur-xs">
              <div className="my-auto flex w-full max-w-xs flex-col items-center">
                <div className="font-mono text-xs font-semibold text-rose-400">
                  {styleMode === 'retro' ? 'Retro LCD Mode' : 'Digital Neon Mode'}
                </div>
                <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight">Bounce</h2>
                <p className="mt-1 text-[11px] sm:text-xs leading-snug text-slate-300">
                  Pass through all Golden Hoops to unlock the exit gate. Use Big pads to float in water and springs to clear thorns.
                </p>

                <div className="mt-2.5 grid w-full grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((lv) => {
                    const unlocked = lv <= maxUnlocked;
                    return (
                      <button
                        key={lv}
                        type="button"
                        data-no-sound="true"
                        disabled={!unlocked}
                        onClick={() => setSelectedLevel(lv)}
                        className={`min-h-[34px] shrink-0 rounded-lg font-mono text-xs font-bold transition-colors ${
                          selectedLevel === lv
                            ? 'bg-rose-500 text-white'
                            : unlocked
                              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                              : 'bg-slate-900 text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        Lv {lv}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  data-no-sound="true"
                  onClick={() => startFreshGame(selectedLevel)}
                  className="mt-3 inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-rose-500 px-6 text-sm font-bold text-white shadow-md whitespace-nowrap transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Start Level {selectedLevel}</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-slate-950/80 p-3 sm:p-4 text-center text-white backdrop-blur-xs">
              <div className="my-auto flex flex-col items-center">
                <div className="text-xl font-bold">Game Paused</div>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    data-no-sound="true"
                    onClick={togglePause}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-rose-500 px-5 text-sm font-bold text-white whitespace-nowrap"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Resume</span>
                  </button>
                  <button
                    type="button"
                    data-no-sound="true"
                    onClick={() => loadLevel(levelNum, false)}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-white whitespace-nowrap hover:bg-slate-700"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Restart</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === 'STAGE_CLEAR' && (
            <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-slate-950/85 p-3 sm:p-4 text-center text-white backdrop-blur-xs">
              <div className="my-auto flex flex-col items-center">
                <div className="font-mono text-xs font-bold text-emerald-400">
                  Level {levelNum} Complete
                </div>
                <div className="mt-1 font-mono text-3xl font-bold tabular-nums">{score}</div>
                <button
                  type="button"
                  data-no-sound="true"
                  onClick={() => loadLevel(levelNum + 1, true)}
                  className="mt-3.5 inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-emerald-400 px-6 text-sm font-bold text-slate-950 whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Next Level ({levelNum + 1})</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-slate-950/88 p-3 sm:p-4 text-center text-white backdrop-blur-xs">
              <div className="my-auto flex flex-col items-center">
                <div className="font-mono text-xs font-bold text-rose-400">Popped!</div>
                <div className="mt-1 font-mono text-3xl sm:text-4xl font-bold tabular-nums">{score}</div>
                <div className="mt-1 text-xs font-semibold text-amber-400 tabular-nums">
                  {isNewBest ? 'New High Score!' : `Level ${levelNum} · Best: ${bestScore}`}
                </div>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    data-no-sound="true"
                    onClick={() => startFreshGame(levelNum)}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-rose-500 px-5 text-sm font-bold text-white whitespace-nowrap"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Play Again</span>
                  </button>
                  <button
                    type="button"
                    data-no-sound="true"
                    onClick={onExit}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-slate-200 whitespace-nowrap hover:bg-slate-700"
                  >
                    Games
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bounce Roll Left / Jump / Right Controls */}
      <div className="mx-auto grid w-full max-w-[440px] grid-cols-3 gap-2.5 pt-1">
        <button
          type="button"
          data-no-sound="true"
          aria-label="Roll Left"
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
          className="flex min-h-[54px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 shadow-xs active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Left</span>
        </button>

        <button
          type="button"
          data-no-sound="true"
          aria-label="Bounce Jump"
          onPointerDown={(e) => {
            e.preventDefault();
            inputRef.current.jump = true;
          }}
          onPointerUp={() => {
            inputRef.current.jump = false;
          }}
          onPointerCancel={() => {
            inputRef.current.jump = false;
          }}
          onPointerLeave={() => {
            inputRef.current.jump = false;
          }}
          className="flex min-h-[54px] items-center justify-center gap-1.5 rounded-xl border border-rose-600 bg-rose-600 text-sm font-bold text-white shadow-sm active:scale-[0.97]"
        >
          <ArrowUp className="h-5 w-5" />
          <span>Jump</span>
        </button>

        <button
          type="button"
          data-no-sound="true"
          aria-label="Roll Right"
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
          className="flex min-h-[54px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 shadow-xs active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          <span>Right</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
