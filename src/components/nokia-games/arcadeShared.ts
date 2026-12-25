export type NokiaGameId =
  | 'snake'
  | 'wall-breaker'
  | 'space-impact'
  | 'bounce'
  | 'rapid-roll'
  | 'bantumi'
  | 'pairs'
  | 'block-drop';

export type ArcadeStyle = 'retro' | 'digital';
export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'STAGE_CLEAR' | 'GAME_OVER';

export const SCORE_STORAGE_KEYS: Record<NokiaGameId, string> = {
  snake: 'nokia_snake_highscore_v1',
  'wall-breaker': 'nokia_wallbreaker_highscore_v1',
  'space-impact': 'nokia_spaceimpact_highscore_v1',
  bounce: 'nokia_bounce_highscore_v1',
  'rapid-roll': 'nokia_rapidroll_highscore_v1',
  bantumi: 'nokia_bantumi_highscore_v1',
  pairs: 'nokia_pairs_highscore_v1',
  'block-drop': 'nokia_blockdrop_highscore_v1',
};

export const WALL_MAX_STAGE_KEY = 'nokia_wallbreaker_maxstage_v1';
export const BOUNCE_MAX_LEVEL_KEY = 'nokia_bounce_maxlevel_v1';
export const ARCADE_STYLE_KEY = 'nokia_games_style_v1';

export function readStoredInt(key: string, fallback = 0, minVal = 0): number {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number(raw) : fallback;
    return Number.isFinite(parsed) && parsed >= minVal ? Math.floor(parsed) : fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredInt(key: string, value: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, String(Math.max(0, Math.floor(value))));
  } catch {
    // ignore storage errors
  }
}

export function readArcadeStyle(): ArcadeStyle {
  if (typeof window === 'undefined') return 'retro';
  try {
    const raw = window.localStorage.getItem(ARCADE_STYLE_KEY);
    return raw === 'digital' ? 'digital' : 'retro';
  } catch {
    return 'retro';
  }
}

export function saveArcadeStyle(style: ArcadeStyle): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ARCADE_STYLE_KEY, style);
  } catch {
    // ignore storage errors
  }
}

export function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export interface CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
}

/** Dual-personality audio engine: 1-bit square piezo in Retro mode, rich harmonic synth in Digital mode */
export function createArcadeSoundEngine() {
  let ctx: AudioContext | null = null;
  let style: ArcadeStyle = 'retro';

  const ensureCtx = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const tone = (
    freq: number,
    durationSec: number,
    wave: OscillatorType = 'square',
    gainLevel = 0.045,
    delaySec = 0,
    freqEnd?: number
  ) => {
    const ac = ensureCtx();
    if (!ac) return;
    try {
      const startAt = ac.currentTime + delaySec;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, startAt);
      if (freqEnd !== undefined && freqEnd > 0) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, startAt + durationSec);
      }
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(gainLevel, startAt + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(startAt);
      osc.stop(startAt + durationSec + 0.015);
    } catch {
      // ignore audio glitches
    }
  };

  return {
    setStyle: (nextStyle: ArcadeStyle) => {
      style = nextStyle;
    },
    unlock: () => {
      ensureCtx();
    },
    eat: (combo = 1) => {
      if (style === 'retro') {
        tone(660, 0.05, 'square', 0.045, 0);
        tone(880, 0.07, 'square', 0.045, 0.045);
      } else {
        const pitch = Math.min(1240, 520 + (combo - 1) * 45);
        tone(pitch, 0.075, 'triangle', 0.055, 0, pitch * 1.35);
        tone(pitch * 1.5, 0.09, 'sine', 0.035, 0.035);
      }
    },
    bonus: () => {
      if (style === 'retro') {
        tone(784, 0.055, 'square', 0.048, 0);
        tone(1046, 0.055, 'square', 0.048, 0.055);
        tone(1318, 0.1, 'square', 0.048, 0.11);
      } else {
        tone(659, 0.07, 'triangle', 0.05, 0);
        tone(880, 0.08, 'triangle', 0.05, 0.05);
        tone(1174, 0.09, 'sine', 0.05, 0.1);
        tone(1568, 0.14, 'sine', 0.045, 0.15);
      }
    },
    shrink: () => {
      if (style === 'retro') {
        tone(980, 0.06, 'square', 0.04, 0, 520);
      } else {
        tone(880, 0.09, 'sine', 0.05, 0, 440);
        tone(660, 0.11, 'triangle', 0.035, 0.06);
      }
    },
    launch: () => {
      if (style === 'retro') {
        tone(520, 0.06, 'square', 0.04, 0, 780);
      } else {
        tone(360, 0.09, 'triangle', 0.05, 0, 740);
      }
    },
    laser: () => {
      if (style === 'retro') {
        tone(1120, 0.045, 'square', 0.028, 0, 440);
      } else {
        tone(1280, 0.065, 'sawtooth', 0.024, 0, 320);
      }
    },
    explode: () => {
      if (style === 'retro') {
        tone(240, 0.09, 'square', 0.05, 0, 95);
        tone(170, 0.12, 'sawtooth', 0.04, 0.04, 70);
      } else {
        tone(190, 0.14, 'sawtooth', 0.055, 0, 55);
        tone(125, 0.18, 'triangle', 0.06, 0.02, 42);
      }
    },
    paddle: () => {
      if (style === 'retro') {
        tone(420, 0.038, 'square', 0.045, 0);
      } else {
        tone(380, 0.05, 'triangle', 0.055, 0, 490);
      }
    },
    wall: () => {
      if (style === 'retro') {
        tone(280, 0.028, 'square', 0.032, 0);
      } else {
        tone(260, 0.035, 'sine', 0.04, 0);
      }
    },
    brick: (combo = 1) => {
      const f = Math.min(1260, 460 + combo * 55);
      if (style === 'retro') {
        tone(f, 0.045, 'square', 0.04, 0);
      } else {
        tone(f, 0.065, 'triangle', 0.048, 0, f * 1.18);
      }
    },
    brickArmor: () => {
      if (style === 'retro') {
        tone(330, 0.04, 'square', 0.038, 0);
      } else {
        tone(290, 0.045, 'triangle', 0.045, 0);
      }
    },
    steel: () => {
      if (style === 'retro') {
        tone(920, 0.03, 'square', 0.03, 0);
      } else {
        tone(980, 0.05, 'sine', 0.035, 0);
      }
    },
    powerup: () => {
      if (style === 'retro') {
        tone(587, 0.05, 'square', 0.045, 0);
        tone(880, 0.085, 'square', 0.045, 0.05);
      } else {
        tone(523, 0.06, 'triangle', 0.05, 0);
        tone(659, 0.06, 'triangle', 0.05, 0.045);
        tone(1046, 0.1, 'sine', 0.05, 0.09);
      }
    },
    jump: () => {
      if (style === 'retro') {
        tone(340, 0.06, 'square', 0.04, 0, 680);
      } else {
        tone(310, 0.08, 'triangle', 0.05, 0, 740);
      }
    },
    spring: () => {
      if (style === 'retro') {
        tone(420, 0.05, 'square', 0.045, 0, 980);
      } else {
        tone(380, 0.09, 'sine', 0.055, 0, 1120);
      }
    },
    tick: (pitch = 520) => {
      if (style === 'retro') {
        tone(pitch, 0.032, 'square', 0.032, 0);
      } else {
        tone(pitch, 0.04, 'triangle', 0.038, 0);
      }
    },
    lineClear: (lines = 1) => {
      const wave: OscillatorType = style === 'retro' ? 'square' : 'triangle';
      const base = lines >= 4 ? 660 : 520;
      tone(base, 0.06, wave, 0.045, 0);
      tone(base * 1.25, 0.06, wave, 0.045, 0.055);
      if (lines >= 2) tone(base * 1.5, 0.09, wave, 0.05, 0.11);
      if (lines >= 4) tone(base * 2, 0.14, wave, 0.055, 0.17);
    },
    lifeLost: () => {
      tone(320, 0.11, 'sawtooth', 0.04, 0, 180);
      tone(200, 0.16, 'sawtooth', 0.04, 0.11, 110);
    },
    stageClear: () => {
      const wave: OscillatorType = style === 'retro' ? 'square' : 'triangle';
      tone(523, 0.07, wave, 0.045, 0);
      tone(659, 0.07, wave, 0.045, 0.075);
      tone(784, 0.07, wave, 0.045, 0.15);
      tone(1046, 0.18, wave, 0.052, 0.225);
    },
    gameOver: () => {
      const wave: OscillatorType = style === 'retro' ? 'square' : 'sawtooth';
      tone(440, 0.11, wave, 0.042, 0);
      tone(349, 0.11, wave, 0.042, 0.115);
      tone(293, 0.13, wave, 0.042, 0.23);
      tone(220, 0.24, wave, 0.042, 0.36, 165);
    },
    dispose: () => {
      if (ctx) {
        void ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}

export function getArcadePalette(style: ArcadeStyle, isDarkActive: boolean) {
  const isNokia1100 =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-ui') === 'nokia1100';

  if (style === 'retro') {
    if (isNokia1100) {
      return isDarkActive
        ? {
            mode: 'retro' as const,
            screenBg: '#161916',
            gridLine: 'rgba(217, 220, 215, 0.08)',
            ink: '#d9dcd7',
            inkSoft: '#969c93',
            head: '#eef1ec',
            food: '#d9dcd7',
            bonus: '#f4f6f2',
            shrink: '#cbd0c8',
            paddle: '#eceee9',
            ball: '#f4f6f2',
            brick1: '#9aa097',
            brick2: '#c3c8bf',
            brick3: '#eceee9',
            brickTnt: '#d9dcd7',
            brickSteel: '#686e65',
            border: '#4d534b',
            laser: '#f4f6f2',
          }
        : {
            mode: 'retro' as const,
            screenBg: '#c3c8be',
            gridLine: 'rgba(23, 25, 22, 0.085)',
            ink: '#171a16',
            inkSoft: '#494f46',
            head: '#0d0f0c',
            food: '#171a16',
            bonus: '#0d0f0c',
            shrink: '#2c312a',
            paddle: '#171a16',
            ball: '#0d0f0c',
            brick1: '#596056',
            brick2: '#353a33',
            brick3: '#141713',
            brickTnt: '#20241e',
            brickSteel: '#7a8076',
            border: '#636960',
            laser: '#0d0f0c',
          };
    }

    return isDarkActive
      ? {
          mode: 'retro' as const,
          screenBg: '#141b13',
          gridLine: 'rgba(182, 214, 152, 0.07)',
          ink: '#b8d49c',
          inkSoft: '#7f9b67',
          head: '#d7ecc2',
          food: '#c6e2aa',
          bonus: '#e6f5d5',
          shrink: '#9dc27f',
          paddle: '#d7ecc2',
          ball: '#e6f5d5',
          brick1: '#8ca875',
          brick2: '#afd093',
          brick3: '#d7ecc2',
          brickTnt: '#c6e2aa',
          brickSteel: '#586c48',
          border: '#4d613e',
          laser: '#e6f5d5',
        }
      : {
          mode: 'retro' as const,
          screenBg: '#a8bc8e',
          gridLine: 'rgba(22, 34, 16, 0.09)',
          ink: '#1c2a15',
          inkSoft: '#445937',
          head: '#0e170a',
          food: '#182412',
          bonus: '#0e170a',
          shrink: '#2a3c20',
          paddle: '#141f0f',
          ball: '#0e170a',
          brick1: '#4d623f',
          brick2: '#2c3d22',
          brick3: '#121b0d',
          brickTnt: '#1f2d17',
          brickSteel: '#687d59',
          border: '#566b47',
          laser: '#0e170a',
        };
  }

  return isDarkActive
    ? {
        mode: 'digital' as const,
        screenBg: '#070b14',
        gridLine: 'rgba(56, 189, 248, 0.07)',
        ink: '#10b981',
        inkSoft: '#64748b',
        head: '#34d399',
        food: '#fbbf24',
        bonus: '#fb7185',
        shrink: '#38bdf8',
        paddle: '#38bdf8',
        ball: '#f8fafc',
        brick1: '#22c55e',
        brick2: '#f59e0b',
        brick3: '#a855f7',
        brickTnt: '#ef4444',
        brickSteel: '#64748b',
        border: '#1e293b',
        laser: '#f43f5e',
      }
    : {
        mode: 'digital' as const,
        screenBg: '#0e1726',
        gridLine: 'rgba(94, 234, 212, 0.08)',
        ink: '#14b8a6',
        inkSoft: '#64748b',
        head: '#2dd4bf',
        food: '#fbbf24',
        bonus: '#f43f5e',
        shrink: '#38bdf8',
        paddle: '#38bdf8',
        ball: '#f8fafc',
        brick1: '#10b981',
        brick2: '#f59e0b',
        brick3: '#8b5cf6',
        brickTnt: '#ef4444',
        brickSteel: '#64748b',
        border: '#334155',
        laser: '#fb7185',
      };
}

export interface NokiaGameSharedProps {
  styleMode: ArcadeStyle;
  soundEnabled: boolean;
  isDarkActive: boolean;
  onExit: () => void;
  onHighScoreChange: (best: number) => void;
}
