import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bomb,
  Crosshair,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Shield,
} from 'lucide-react';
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

const SI_W = 400;
const SI_H = 260;

type Difficulty = 'cadet' | 'pilot' | 'ace';
type EnemyKind = 'grunt' | 'sine' | 'heavy' | 'mine';
type WeaponKind = 'normal' | 'spread' | 'missile';

interface EnemyShip {
  x: number;
  y: number;
  baseY: number;
  vx: number;
  hp: number;
  maxHp: number;
  kind: EnemyKind;
  phase: number;
  fireCd: number;
  flash: number;
}

interface BossShip {
  x: number;
  y: number;
  vy: number;
  hp: number;
  maxHp: number;
  fireCd: number;
  flash: number;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fromPlayer: boolean;
  kind: 'plasma' | 'missile' | 'enemy';
  dmg: number;
}

interface PowerDrop {
  x: number;
  y: number;
  vx: number;
  kind: 'SPREAD' | 'MISSILE' | 'BOMB' | 'SHIELD' | 'LIFE';
}

const DIFF_MULT: Record<Difficulty, number> = {
  cadet: 0.82,
  pilot: 1,
  ace: 1.24,
};

export const NokiaSpaceImpactGame: React.FC<NokiaGameSharedProps> = ({
  styleMode,
  soundEnabled,
  isDarkActive,
  onExit,
  onHighScoreChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef<ReturnType<typeof createArcadeSoundEngine> | null>(null);

  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('pilot');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() =>
    readStoredInt(SCORE_STORAGE_KEYS['space-impact'], 0)
  );
  const [sector, setSector] = useState(1);
  const [lives, setLives] = useState(3);
  const [bombs, setBombs] = useState(2);
  const [weapon, setWeapon] = useState<WeaponKind>('normal');
  const [bossHpRatio, setBossHpRatio] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const inputRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    fire: false,
  });

  const hudRef = useRef({
    score: -1,
    lives: -1,
    bombs: -1,
    sector: -1,
    weapon: 'normal' as WeaponKind,
    bossRatio: null as number | null,
  });

  const simRef = useRef({
    shipX: 46,
    shipY: SI_H / 2,
    invulnTimer: 0,
    shieldTimer: 0,
    weapon: 'normal' as WeaponKind,
    weaponTimer: 0,
    fireCd: 0,
    sector: 1,
    sectorProgress: 0,
    sectorTarget: 18,
    spawnCd: 0.7,
    bombs: 2,
    lives: 3,
    score: 0,
    best: readStoredInt(SCORE_STORAGE_KEYS['space-impact'], 0),
    enemies: [] as EnemyShip[],
    boss: null as BossShip | null,
    bullets: [] as Bullet[],
    drops: [] as PowerDrop[],
    particles: [] as CanvasParticle[],
    popups: [] as FloatingText[],
    stars: Array.from({ length: 34 }, () => ({
      x: Math.random() * SI_W,
      y: Math.random() * SI_H,
      speed: 24 + Math.random() * 68,
      size: Math.random() < 0.3 ? 2 : 1,
    })),
    flashBomb: 0,
    phase: 'TITLE_MENU' as GamePhase,
    difficulty: 'pilot' as Difficulty,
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
    simRef.current.difficulty = difficulty;
  }, [difficulty, phase]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = getArcadePalette(styleMode, isDarkActive);
    const isDigital = pal.mode === 'digital';
    const s = simRef.current;

    ctx.fillStyle = pal.screenBg;
    ctx.fillRect(0, 0, SI_W, SI_H);

    // Starfield
    for (const st of s.stars) {
      ctx.fillStyle = isDigital ? 'rgba(148, 163, 184, 0.55)' : pal.inkSoft;
      ctx.fillRect(st.x, st.y, st.size, st.size);
    }

    // Perimeter border
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, SI_W - 2, SI_H - 2);

    // Mega-bomb flash wash
    if (s.flashBomb > 0) {
      ctx.fillStyle = isDigital
        ? `rgba(248, 250, 252, ${s.flashBomb * 0.45})`
        : `rgba(255, 255, 255, ${s.flashBomb * 0.35})`;
      ctx.fillRect(0, 0, SI_W, SI_H);
    }

    // Drops
    for (const d of s.drops) {
      const label =
        d.kind === 'SPREAD'
          ? '3'
          : d.kind === 'MISSILE'
            ? 'M'
            : d.kind === 'BOMB'
              ? 'B'
              : d.kind === 'SHIELD'
                ? 'S'
                : '+';
      ctx.fillStyle = isDigital
        ? d.kind === 'BOMB'
          ? '#fb7185'
          : d.kind === 'MISSILE'
            ? '#f59e0b'
            : d.kind === 'SPREAD'
              ? '#38bdf8'
              : d.kind === 'SHIELD'
                ? '#c084fc'
                : '#34d399'
        : pal.ink;
      if (isDigital) {
        ctx.beginPath();
        ctx.roundRect(d.x - 9, d.y - 9, 18, 18, 5);
        ctx.fill();
        ctx.fillStyle = '#090d16';
      } else {
        ctx.fillRect(d.x - 8, d.y - 8, 16, 16);
        ctx.fillStyle = pal.screenBg;
      }
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, d.x, d.y + 0.5);
    }

    // Enemies
    for (const en of s.enemies) {
      ctx.fillStyle =
        en.flash > 0
          ? '#ffffff'
          : isDigital
            ? en.kind === 'heavy'
              ? '#a855f7'
              : en.kind === 'mine'
                ? '#f43f5e'
                : en.kind === 'sine'
                  ? '#38bdf8'
                  : '#f59e0b'
            : en.kind === 'heavy'
              ? pal.brick3
              : pal.ink;

      if (en.kind === 'mine') {
        if (isDigital) {
          ctx.beginPath();
          ctx.arc(en.x, en.y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fda4af';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(en.x - 11, en.y);
          ctx.lineTo(en.x + 11, en.y);
          ctx.moveTo(en.x, en.y - 11);
          ctx.lineTo(en.x, en.y + 11);
          ctx.stroke();
        } else {
          ctx.fillRect(en.x - 6, en.y - 6, 12, 12);
          ctx.fillRect(en.x - 9, en.y - 1, 18, 2);
          ctx.fillRect(en.x - 1, en.y - 9, 2, 18);
        }
      } else if (en.kind === 'heavy') {
        ctx.fillRect(en.x - 15, en.y - 12, 30, 24);
        ctx.fillStyle = isDigital ? '#e9d5ff' : pal.screenBg;
        ctx.fillRect(en.x - 10, en.y - 4, 8, 8);
      } else {
        // Sleek Wedge Ship
        ctx.beginPath();
        ctx.moveTo(en.x - 12, en.y);
        ctx.lineTo(en.x + 10, en.y - 9);
        ctx.lineTo(en.x + 6, en.y);
        ctx.lineTo(en.x + 10, en.y + 9);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Sector Boss Dreadnought
    if (s.boss) {
      const b = s.boss;
      ctx.fillStyle = b.flash > 0 ? '#ffffff' : isDigital ? '#ef4444' : pal.brick3;
      ctx.fillRect(b.x - 24, b.y - 34, 48, 68);
      ctx.fillRect(b.x - 38, b.y - 16, 14, 32);
      ctx.fillStyle = isDigital ? '#fef08a' : pal.screenBg;
      ctx.fillRect(b.x - 32, b.y - 6, 10, 12);
      ctx.fillStyle = isDigital ? '#7f1d1d' : pal.inkSoft;
      ctx.fillRect(b.x - 8, b.y - 26, 22, 10);
      ctx.fillRect(b.x - 8, b.y + 16, 22, 10);
    }

    // Player Fighter Ship
    const blinkHide = s.invulnTimer > 0 && Math.floor(s.invulnTimer * 18) % 2 === 0;
    if (!blinkHide) {
      if (s.shieldTimer > 0) {
        ctx.strokeStyle = isDigital ? '#c084fc' : pal.ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(s.shipX, s.shipY, 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Thruster flame
      if (s.phase === 'PLAYING') {
        ctx.fillStyle = isDigital ? '#38bdf8' : pal.inkSoft;
        ctx.fillRect(s.shipX - 20 - (Math.random() > 0.5 ? 5 : 2), s.shipY - 2, 7, 4);
      }

      ctx.fillStyle = isDigital ? '#34d399' : pal.head;
      ctx.beginPath();
      ctx.moveTo(s.shipX + 16, s.shipY);
      ctx.lineTo(s.shipX - 11, s.shipY - 10);
      ctx.lineTo(s.shipX - 7, s.shipY);
      ctx.lineTo(s.shipX - 11, s.shipY + 10);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = isDigital ? '#ecfdf5' : pal.screenBg;
      ctx.fillRect(s.shipX - 2, s.shipY - 2, 6, 4);
    }

    // Bullets
    for (const bul of s.bullets) {
      if (bul.fromPlayer) {
        if (bul.kind === 'missile') {
          ctx.fillStyle = isDigital ? '#f59e0b' : pal.bonus;
          ctx.fillRect(bul.x - 5, bul.y - 2.5, 11, 5);
        } else {
          ctx.fillStyle = isDigital ? '#38bdf8' : pal.laser;
          ctx.fillRect(bul.x - 4, bul.y - 1.5, 9, 3);
        }
      } else {
        ctx.fillStyle = isDigital ? '#fb7185' : pal.brick2;
        ctx.beginPath();
        ctx.arc(bul.x, bul.y, 3.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Particles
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
  }, [isDarkActive, styleMode]);

  const fireMegaBomb = useCallback(() => {
    soundRef.current?.unlock();
    const s = simRef.current;
    if (s.phase !== 'PLAYING' || s.bombs <= 0) return;
    s.bombs -= 1;
    s.flashBomb = 1;
    // Clear enemy bullets
    s.bullets = s.bullets.filter((b) => b.fromPlayer);
    let bonusPts = 0;
    for (let i = s.enemies.length - 1; i >= 0; i -= 1) {
      const en = s.enemies[i];
      bonusPts += 25;
      s.sectorProgress += 1;
      for (let k = 0; k < 8; k += 1) {
        const ang = Math.random() * Math.PI * 2;
        s.particles.push({
          x: en.x,
          y: en.y,
          vx: Math.cos(ang) * 120,
          vy: Math.sin(ang) * 120,
          life: 0.4,
          maxLife: 0.4,
          size: 3.5,
          color: styleMode === 'digital' ? '#fb7185' : '#1c2a15',
        });
      }
      s.enemies.splice(i, 1);
    }
    if (s.boss) {
      s.boss.hp = Math.max(1, s.boss.hp - 14);
      s.boss.flash = 0.14;
      bonusPts += 60;
    }
    if (bonusPts > 0) {
      s.score += bonusPts;
      if (s.score > s.best) {
        s.best = s.score;
        setBestScore(s.best);
        setIsNewBest(true);
        saveStoredInt(SCORE_STORAGE_KEYS['space-impact'], s.best);
        onHighScoreChange(s.best);
      }
    }
    setBombs(s.bombs);
    if (soundEnabled) soundRef.current?.explode();
  }, [onHighScoreChange, soundEnabled, styleMode]);

  const startFreshGame = useCallback(() => {
    soundRef.current?.unlock();
    const s = simRef.current;
    s.shipX = 46;
    s.shipY = SI_H / 2;
    s.invulnTimer = 1.2;
    s.shieldTimer = 0;
    s.weapon = 'normal';
    s.weaponTimer = 0;
    s.fireCd = 0;
    s.sector = 1;
    s.sectorProgress = 0;
    s.sectorTarget = 16;
    s.spawnCd = 0.6;
    s.bombs = 2;
    s.lives = 3;
    s.score = 0;
    s.enemies = [];
    s.boss = null;
    s.bullets = [];
    s.drops = [];
    s.particles = [];
    s.popups = [];
    s.flashBomb = 0;
    s.phase = 'PLAYING';

    hudRef.current = {
      score: 0,
      lives: 3,
      bombs: 2,
      sector: 1,
      weapon: 'normal',
      bossRatio: null,
    };
    setScore(0);
    setSector(1);
    setLives(3);
    setBombs(2);
    setWeapon('normal');
    setBossHpRatio(null);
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

    const addScore = (pts: number, x?: number, y?: number, label?: string) => {
      const s = simRef.current;
      s.score += pts;
      if (s.score > s.best) {
        s.best = s.score;
        setBestScore(s.best);
        setIsNewBest(true);
        saveStoredInt(SCORE_STORAGE_KEYS['space-impact'], s.best);
        onHighScoreChange(s.best);
      }
      if (x !== undefined && y !== undefined) {
        s.popups.push({
          x,
          y,
          vy: -28,
          text: label ?? `+${pts}`,
          life: 0.6,
          maxLife: 0.6,
          color: '#38bdf8',
        });
      }
    };

    const spawnBurst = (x: number, y: number, color: string, count = 8) => {
      const s = simRef.current;
      for (let i = 0; i < count; i += 1) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        s.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.38,
          maxLife: 0.38,
          size: styleMode === 'digital' ? 3.5 : 3,
          color,
        });
      }
    };

    const damagePlayer = () => {
      const s = simRef.current;
      if (s.invulnTimer > 0) return;
      if (s.shieldTimer > 0) {
        s.shieldTimer = 0;
        s.invulnTimer = 1.2;
        spawnBurst(s.shipX, s.shipY, '#c084fc', 12);
        if (soundEnabled) soundRef.current?.brickArmor();
        return;
      }
      s.lives -= 1;
      s.weapon = 'normal';
      s.weaponTimer = 0;
      s.invulnTimer = 1.8;
      spawnBurst(s.shipX, s.shipY, '#fb7185', 14);
      if (s.lives <= 0) {
        s.lives = 0;
        setLives(0);
        s.phase = 'GAME_OVER';
        setPhase('GAME_OVER');
        if (soundEnabled) soundRef.current?.gameOver();
        drawFrame();
        return;
      }
      if (soundEnabled) soundRef.current?.lifeLost();
    };

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const s = simRef.current;
      if (s.phase !== 'PLAYING') return;

      const dm = DIFF_MULT[s.difficulty];

      // Stars scroll
      for (const st of s.stars) {
        st.x -= st.speed * dt;
        if (st.x < 0) {
          st.x = SI_W;
          st.y = Math.random() * SI_H;
        }
      }

      if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);
      if (s.shieldTimer > 0) s.shieldTimer = Math.max(0, s.shieldTimer - dt);
      if (s.flashBomb > 0) s.flashBomb = Math.max(0, s.flashBomb - dt * 2.8);
      if (s.fireCd > 0) s.fireCd = Math.max(0, s.fireCd - dt);
      if (s.weaponTimer > 0) {
        s.weaponTimer = Math.max(0, s.weaponTimer - dt);
        if (s.weaponTimer === 0) s.weapon = 'normal';
      }

      // Ship Movement
      const shipSpeed = 215;
      if (inputRef.current.left) s.shipX -= shipSpeed * dt;
      if (inputRef.current.right) s.shipX += shipSpeed * dt;
      if (inputRef.current.up) s.shipY -= shipSpeed * dt;
      if (inputRef.current.down) s.shipY += shipSpeed * dt;
      s.shipX = Math.max(20, Math.min(SI_W * 0.62, s.shipX));
      s.shipY = Math.max(18, Math.min(SI_H - 18, s.shipY));

      // Fire Weapons (on Fire hold OR tap)
      if (inputRef.current.fire && s.fireCd <= 0) {
        if (s.weapon === 'spread') {
          s.bullets.push(
            { x: s.shipX + 16, y: s.shipY, vx: 380, vy: 0, fromPlayer: true, kind: 'plasma', dmg: 1 },
            { x: s.shipX + 14, y: s.shipY - 5, vx: 365, vy: -85, fromPlayer: true, kind: 'plasma', dmg: 1 },
            { x: s.shipX + 14, y: s.shipY + 5, vx: 365, vy: 85, fromPlayer: true, kind: 'plasma', dmg: 1 }
          );
          s.fireCd = 0.21;
        } else if (s.weapon === 'missile') {
          s.bullets.push({
            x: s.shipX + 16,
            y: s.shipY,
            vx: 310,
            vy: 0,
            fromPlayer: true,
            kind: 'missile',
            dmg: 3,
          });
          s.fireCd = 0.26;
        } else {
          s.bullets.push({
            x: s.shipX + 16,
            y: s.shipY,
            vx: 410,
            vy: 0,
            fromPlayer: true,
            kind: 'plasma',
            dmg: 1,
          });
          s.fireCd = 0.16;
        }
        if (soundEnabled) soundRef.current?.laser();
      }

      // Enemy Waves or Boss Spawn
      if (!s.boss) {
        if (s.sectorProgress >= s.sectorTarget) {
          const bossHp = Math.round((24 + s.sector * 12) * dm);
          s.boss = {
            x: SI_W - 46,
            y: SI_H / 2,
            vy: 68 + s.sector * 10,
            hp: bossHp,
            maxHp: bossHp,
            fireCd: 1.1,
            flash: 0,
          };
        } else {
          s.spawnCd -= dt;
          if (s.spawnCd <= 0) {
            const roll = Math.random();
            const kind: EnemyKind =
              roll < 0.42 ? 'grunt' : roll < 0.72 ? 'sine' : roll < 0.88 ? 'mine' : 'heavy';
            const hp =
              kind === 'heavy'
                ? 3 + Math.floor(s.sector / 2)
                : kind === 'mine'
                  ? 2
                  : 1;
            const y = 26 + Math.random() * (SI_H - 52);
            s.enemies.push({
              x: SI_W + 20,
              y,
              baseY: y,
              vx:
                (kind === 'heavy' ? 62 : kind === 'sine' ? 115 : kind === 'mine' ? 78 : 132) *
                (1 + (s.sector - 1) * 0.1) *
                dm,
              hp,
              maxHp: hp,
              kind,
              phase: Math.random() * Math.PI * 2,
              fireCd: kind === 'heavy' ? 1.4 : 2.1 + Math.random() * 1.4,
              flash: 0,
            });
            s.spawnCd = Math.max(0.38, (1.15 - s.sector * 0.1) / dm);
          }
        }
      }

      // Move Enemies
      for (let i = s.enemies.length - 1; i >= 0; i -= 1) {
        const en = s.enemies[i];
        if (en.flash > 0) en.flash = Math.max(0, en.flash - dt);
        en.x -= en.vx * dt;
        if (en.kind === 'sine') {
          en.phase += dt * 4.5;
          en.y = en.baseY + Math.sin(en.phase) * 34;
          en.y = Math.max(18, Math.min(SI_H - 18, en.y));
        }

        en.fireCd -= dt;
        if (en.fireCd <= 0 && en.x < SI_W - 24 && en.x > s.shipX + 30) {
          if (en.kind !== 'mine') {
            s.bullets.push({
              x: en.x - 12,
              y: en.y,
              vx: -195 * dm,
              vy: en.kind === 'heavy' ? ((s.shipY - en.y) * 0.4) : 0,
              fromPlayer: false,
              kind: 'enemy',
              dmg: 1,
            });
          }
          en.fireCd = (en.kind === 'heavy' ? 1.55 : 2.4) / dm;
        }

        // Player collision
        if (Math.abs(en.x - s.shipX) < 18 && Math.abs(en.y - s.shipY) < 15) {
          s.enemies.splice(i, 1);
          damagePlayer();
          if (s.phase !== 'PLAYING') return;
          continue;
        }

        if (en.x < -28) {
          s.enemies.splice(i, 1);
        }
      }

      // Boss AI
      if (s.boss) {
        const b = s.boss;
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
        b.y += b.vy * dt;
        if (b.y < 46) {
          b.y = 46;
          b.vy = Math.abs(b.vy);
        } else if (b.y > SI_H - 46) {
          b.y = SI_H - 46;
          b.vy = -Math.abs(b.vy);
        }

        b.fireCd -= dt;
        if (b.fireCd <= 0) {
          s.bullets.push(
            { x: b.x - 32, y: b.y, vx: -220 * dm, vy: 0, fromPlayer: false, kind: 'enemy', dmg: 1 },
            { x: b.x - 24, y: b.y - 20, vx: -200 * dm, vy: -48, fromPlayer: false, kind: 'enemy', dmg: 1 },
            { x: b.x - 24, y: b.y + 20, vx: -200 * dm, vy: 48, fromPlayer: false, kind: 'enemy', dmg: 1 }
          );
          b.fireCd = Math.max(0.65, 1.35 - s.sector * 0.12);
        }
      }

      // Bullets
      for (let i = s.bullets.length - 1; i >= 0; i -= 1) {
        const bul = s.bullets[i];
        bul.x += bul.vx * dt;
        bul.y += bul.vy * dt;

        if (bul.x < -12 || bul.x > SI_W + 12 || bul.y < -12 || bul.y > SI_H + 12) {
          s.bullets.splice(i, 1);
          continue;
        }

        if (!bul.fromPlayer) {
          if (Math.hypot(bul.x - s.shipX, bul.y - s.shipY) < 13) {
            s.bullets.splice(i, 1);
            damagePlayer();
            if (s.phase !== 'PLAYING') return;
          }
          continue;
        }

        let consumed = false;
        for (let ei = s.enemies.length - 1; ei >= 0; ei -= 1) {
          const en = s.enemies[ei];
          const hitW = en.kind === 'heavy' ? 18 : 13;
          if (Math.abs(bul.x - en.x) < hitW && Math.abs(bul.y - en.y) < hitW) {
            en.hp -= bul.dmg;
            en.flash = 0.06;
            consumed = bul.kind !== 'missile' || en.hp > 0;
            if (en.hp <= 0) {
              const pts = en.kind === 'heavy' ? 45 : en.kind === 'mine' ? 25 : 20;
              addScore(pts, en.x, en.y);
              spawnBurst(en.x, en.y, styleMode === 'digital' ? '#fbbf24' : '#1c2a15', 8);
              s.sectorProgress += 1;
              if (Math.random() < 0.17 && s.drops.length < 3) {
                const r = Math.random();
                const kind: PowerDrop['kind'] =
                  r < 0.3
                    ? 'SPREAD'
                    : r < 0.56
                      ? 'MISSILE'
                      : r < 0.74
                        ? 'SHIELD'
                        : r < 0.89
                          ? 'BOMB'
                          : 'LIFE';
                s.drops.push({ x: en.x, y: en.y, vx: -62, kind });
              }
              s.enemies.splice(ei, 1);
              if (soundEnabled) soundRef.current?.brick(2);
            } else if (soundEnabled) {
              soundRef.current?.brickArmor();
            }
            if (consumed) break;
          }
        }

        if (!consumed && s.boss) {
          const b = s.boss;
          if (Math.abs(bul.x - b.x) < 28 && Math.abs(bul.y - b.y) < 35) {
            b.hp -= bul.dmg;
            b.flash = 0.05;
            consumed = true;
            if (soundEnabled) soundRef.current?.brickArmor();
            if (b.hp <= 0) {
              const clearPts = 250 + s.sector * 100;
              addScore(clearPts, b.x, b.y, `SECTOR CLEAR +${clearPts}`);
              spawnBurst(b.x, b.y, '#ef4444', 24);
              s.boss = null;
              s.sector += 1;
              s.sectorProgress = 0;
              s.sectorTarget = 16 + s.sector * 4;
              s.bombs = Math.min(5, s.bombs + 1);
              if (soundEnabled) soundRef.current?.stageClear();
            }
          }
        }

        if (consumed) {
          s.bullets.splice(i, 1);
        }
      }

      // Pickups
      for (let i = s.drops.length - 1; i >= 0; i -= 1) {
        const d = s.drops[i];
        d.x += d.vx * dt;
        if (Math.hypot(d.x - s.shipX, d.y - s.shipY) < 20) {
          if (d.kind === 'SPREAD') {
            s.weapon = 'spread';
            s.weaponTimer = 14;
          } else if (d.kind === 'MISSILE') {
            s.weapon = 'missile';
            s.weaponTimer = 12;
          } else if (d.kind === 'BOMB') {
            s.bombs = Math.min(5, s.bombs + 1);
          } else if (d.kind === 'SHIELD') {
            s.shieldTimer = 12;
          } else if (d.kind === 'LIFE') {
            s.lives = Math.min(5, s.lives + 1);
          }
          addScore(30, d.x, d.y, d.kind);
          if (soundEnabled) soundRef.current?.powerup();
          s.drops.splice(i, 1);
        } else if (d.x < -16) {
          s.drops.splice(i, 1);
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

      const bossRatio = s.boss ? Math.max(0, s.boss.hp / s.boss.maxHp) : null;
      const cache = hudRef.current;
      if (cache.score !== s.score) {
        cache.score = s.score;
        setScore(s.score);
      }
      if (cache.lives !== s.lives) {
        cache.lives = s.lives;
        setLives(s.lives);
      }
      if (cache.bombs !== s.bombs) {
        cache.bombs = s.bombs;
        setBombs(s.bombs);
      }
      if (cache.sector !== s.sector) {
        cache.sector = s.sector;
        setSector(s.sector);
      }
      if (cache.weapon !== s.weapon) {
        cache.weapon = s.weapon;
        setWeapon(s.weapon);
      }
      if (cache.bossRatio !== bossRatio) {
        cache.bossRatio = bossRatio;
        setBossHpRatio(bossRatio);
      }

      drawFrame();
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [drawFrame, onHighScoreChange, phase, soundEnabled, styleMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      const k = e.key;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') {
        e.preventDefault();
        inputRef.current.up = true;
      } else if (k === 'ArrowDown' || k === 's' || k === 'S') {
        e.preventDefault();
        inputRef.current.down = true;
      } else if (k === 'ArrowLeft' || k === 'a' || k === 'A') {
        e.preventDefault();
        inputRef.current.left = true;
      } else if (k === 'ArrowRight' || k === 'd' || k === 'D') {
        e.preventDefault();
        inputRef.current.right = true;
      } else if (k === ' ') {
        if (phase === 'PLAYING') {
          e.preventDefault();
          inputRef.current.fire = true;
        }
      } else if (k === 'b' || k === 'B') {
        fireMegaBomb();
      } else if (k === 'p' || k === 'P') {
        if (phase === 'PLAYING' || phase === 'PAUSED') togglePause();
      } else if (k === 'Enter' && (phase === 'TITLE_MENU' || phase === 'GAME_OVER')) {
        e.preventDefault();
        startFreshGame();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') inputRef.current.up = false;
      else if (k === 'ArrowDown' || k === 's' || k === 'S') inputRef.current.down = false;
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') inputRef.current.left = false;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') inputRef.current.right = false;
      else if (k === ' ') inputRef.current.fire = false;
    };
    const onBlur = () => {
      inputRef.current = { up: false, down: false, left: false, right: false, fire: false };
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [fireMegaBomb, phase, startFreshGame, togglePause]);

  const dragShipTo = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || simRef.current.phase !== 'PLAYING') return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((clientX - rect.left) / rect.width) * SI_W;
    const ny = ((clientY - rect.top) / rect.height) * SI_H;
    simRef.current.shipX = Math.max(20, Math.min(SI_W * 0.62, nx));
    simRef.current.shipY = Math.max(18, Math.min(SI_H - 18, ny));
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
            <div className="text-lg font-bold leading-tight text-sky-600 dark:text-sky-400">{bestScore}</div>
          </div>
          <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />
          <div>
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Sector</div>
            <div className="text-lg font-bold leading-tight text-slate-950 dark:text-white">{sector}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {weapon !== 'normal' && (
            <span className="font-mono text-xs font-bold uppercase text-amber-600 dark:text-amber-400">
              {weapon}
            </span>
          )}
          {bossHpRatio !== null && (
            <div className="w-20" title="Boss health">
              <div className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400">BOSS</div>
              <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full bg-rose-500"
                  style={{ width: `${Math.round(bossHpRatio * 100)}%` }}
                />
              </div>
            </div>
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
            width={SI_W}
            height={SI_H}
            onPointerDown={(e) => {
              dragShipTo(e.clientX, e.clientY);
              inputRef.current.fire = true;
            }}
            onPointerMove={(e) => {
              if (e.buttons > 0 || e.pointerType === 'touch') {
                dragShipTo(e.clientX, e.clientY);
              }
            }}
            onPointerUp={() => {
              inputRef.current.fire = false;
            }}
            onPointerCancel={() => {
              inputRef.current.fire = false;
            }}
            onPointerLeave={() => {
              inputRef.current.fire = false;
            }}
            className="block h-full w-full touch-none select-none cursor-crosshair"
          />

          {phase === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-slate-950/88 p-3 sm:p-4 text-center text-white backdrop-blur-xs">
              <div className="my-auto flex w-full max-w-xs flex-col items-center">
                <div className="font-mono text-xs font-semibold text-sky-400">
                  {styleMode === 'retro' ? 'Retro LCD Mode' : 'Digital Neon Mode'}
                </div>
                <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight">Space Impact</h2>
                <p className="mt-1 text-[11px] sm:text-xs leading-snug text-slate-300">
                  Drag screen or use arrows to pilot. Grab Triple Spread, Missiles, Shields & Mega Bombs to defeat Sector Bosses.
                </p>

                <div className="mt-2.5 grid w-full grid-cols-3 gap-1.5">
                  {(['cadet', 'pilot', 'ace'] as const).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      data-no-sound="true"
                      onClick={() => setDifficulty(diff)}
                      className={`min-h-[34px] shrink-0 rounded-lg text-xs font-bold capitalize whitespace-nowrap transition-colors ${
                        difficulty === diff
                          ? 'bg-sky-500 text-slate-950'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  data-no-sound="true"
                  onClick={startFreshGame}
                  className="mt-3 inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-sky-500 px-6 text-sm font-bold text-slate-950 shadow-md whitespace-nowrap transition-transform hover:scale-[1.03] active:scale-[0.98]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Launch Mission</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-slate-950/80 p-3 sm:p-4 text-center text-white backdrop-blur-xs">
              <div className="my-auto flex flex-col items-center">
                <div className="text-xl font-bold">Mission Paused</div>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    data-no-sound="true"
                    onClick={togglePause}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-sky-500 px-5 text-sm font-bold text-slate-950 whitespace-nowrap"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Resume</span>
                  </button>
                  <button
                    type="button"
                    data-no-sound="true"
                    onClick={startFreshGame}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-slate-800 px-4 text-sm font-bold text-white whitespace-nowrap hover:bg-slate-700"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Restart</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-slate-950/88 p-3 sm:p-4 text-center text-white backdrop-blur-xs">
              <div className="my-auto flex flex-col items-center">
                <div className="font-mono text-xs font-bold text-rose-400">Ship Destroyed</div>
                <div className="mt-1 font-mono text-3xl sm:text-4xl font-bold tabular-nums">{score}</div>
                <div className="mt-1 text-xs font-semibold text-sky-400 tabular-nums">
                  {isNewBest ? 'New High Score!' : `Sector ${sector} · Best: ${bestScore}`}
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    data-no-sound="true"
                    onClick={startFreshGame}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl bg-sky-500 px-5 text-sm font-bold text-slate-950 whitespace-nowrap"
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

      {/* Flight D-Pad + Fire & Mega-Bomb */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="grid grid-cols-3 gap-1.5 w-[184px]">
          <div />
          <button
            type="button"
            data-no-sound="true"
            aria-label="Fly up"
            onPointerDown={(e) => {
              e.preventDefault();
              inputRef.current.up = true;
            }}
            onPointerUp={() => {
              inputRef.current.up = false;
            }}
            onPointerCancel={() => {
              inputRef.current.up = false;
            }}
            onPointerLeave={() => {
              inputRef.current.up = false;
            }}
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
          <div />

          <button
            type="button"
            data-no-sound="true"
            aria-label="Fly left"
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
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex min-h-[48px] items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-900">
            <Shield className="h-4 w-4" />
          </div>
          <button
            type="button"
            data-no-sound="true"
            aria-label="Fly right"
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
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <ArrowRight className="h-5 w-5" />
          </button>

          <div />
          <button
            type="button"
            data-no-sound="true"
            aria-label="Fly down"
            onPointerDown={(e) => {
              e.preventDefault();
              inputRef.current.down = true;
            }}
            onPointerUp={() => {
              inputRef.current.down = false;
            }}
            onPointerCancel={() => {
              inputRef.current.down = false;
            }}
            onPointerLeave={() => {
              inputRef.current.down = false;
            }}
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-900 shadow-xs active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <ArrowDown className="h-5 w-5" />
          </button>
          <div />
        </div>

        <div className="flex flex-1 flex-col gap-2 min-w-[140px]">
          <button
            type="button"
            data-no-sound="true"
            aria-label="Hold to fire cannons"
            onPointerDown={(e) => {
              e.preventDefault();
              inputRef.current.fire = true;
            }}
            onPointerUp={() => {
              inputRef.current.fire = false;
            }}
            onPointerCancel={() => {
              inputRef.current.fire = false;
            }}
            onPointerLeave={() => {
              inputRef.current.fire = false;
            }}
            className="flex min-h-[58px] items-center justify-center gap-2 rounded-xl border border-sky-600 bg-sky-600 px-4 text-sm font-bold text-white shadow-sm active:scale-[0.97]"
          >
            <Crosshair className="h-5 w-5" />
            <span>Fire Cannon</span>
          </button>

          <button
            type="button"
            data-no-sound="true"
            disabled={bombs <= 0 || phase !== 'PLAYING'}
            onClick={fireMegaBomb}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-rose-500/60 bg-rose-600/15 px-4 text-xs font-bold text-rose-700 whitespace-nowrap disabled:opacity-40 dark:bg-rose-500/20 dark:text-rose-300"
          >
            <Bomb className="h-4 w-4" />
            <span>Shockwave Bomb ({bombs})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
