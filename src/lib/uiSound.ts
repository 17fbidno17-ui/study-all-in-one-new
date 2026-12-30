export type SoundUiMode = 'classic' | 'studio' | 'ps5' | 'aura' | 'lumia' | 'nokia2700' | 'nokia1100' | 'matrix';

type SoundKind = 'selection' | 'scroll';

const LEGACY_STORAGE_KEY = 'eng2nd_ui_sound_enabled';
const CLICK_STORAGE_KEY = 'eng2nd_ui_click_sound_enabled';
const SCROLL_STORAGE_KEY = 'eng2nd_ui_scroll_sound_enabled';

const SOUND_URLS: Record<SoundKind, string> = {
  selection: '/assets/aistudio/ps5-selection-button_e6f35147.mp3',
  scroll: '/assets/aistudio/ps5-scroll_c5ad4827.mp3',
};

const SOUND_GAIN: Record<SoundKind, number> = {
  selection: 0.62,
  scroll: 0.48,
};

const clickListeners = new Set<(enabled: boolean) => void>();
const scrollListeners = new Set<(enabled: boolean) => void>();
const listeners = new Set<(enabled: boolean) => void>();

let audioCtx: AudioContext | null = null;
let masterBus: AudioNode | null = null;
const rawBufferCache: Partial<Record<SoundKind, ArrayBuffer>> = {};
const rawFetchPromises: Partial<Record<SoundKind, Promise<ArrayBuffer | null>>> = {};
const decodedCache: Partial<Record<SoundKind, AudioBuffer>> = {};
const decodePromises: Partial<Record<SoundKind, Promise<AudioBuffer | null>>> = {};
const htmlTemplates: Partial<Record<SoundKind, HTMLAudioElement>> = {};

let lastClickAt = 0;
let lastSelectAt = 0;
let lastBackAt = 0;
let lastScrollAt = 0;
let lastFocusAt = 0;

function readFlag(key: string): boolean {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) return raw === '1' || raw === 'true';
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy !== null) return legacy === '1' || legacy === 'true';
    return true;
  } catch {
    return true;
  }
}

export function isClickSoundEnabled(): boolean {
  return readFlag(CLICK_STORAGE_KEY);
}

export function isScrollSoundEnabled(): boolean {
  return readFlag(SCROLL_STORAGE_KEY);
}

export function isUiSoundEnabled(): boolean {
  return isClickSoundEnabled() || isScrollSoundEnabled();
}

function notifyAnyListeners(): void {
  const anyEnabled = isUiSoundEnabled();
  listeners.forEach((cb) => {
    try {
      cb(anyEnabled);
    } catch {
      // ignore listener errors
    }
  });
}

export function setClickSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(CLICK_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage failures
  }
  if (enabled) {
    preloadUiAudio();
    unlockUiAudio();
  }
  clickListeners.forEach((cb) => {
    try {
      cb(enabled);
    } catch {
      // ignore listener errors
    }
  });
  notifyAnyListeners();
}

export function setScrollSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(SCROLL_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage failures
  }
  if (enabled) {
    preloadUiAudio();
    unlockUiAudio();
  }
  scrollListeners.forEach((cb) => {
    try {
      cb(enabled);
    } catch {
      // ignore listener errors
    }
  });
  notifyAnyListeners();
}

export function setUiSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(LEGACY_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage failures
  }
  setClickSoundEnabled(enabled);
  setScrollSoundEnabled(enabled);
}

export function subscribeClickSoundEnabled(cb: (enabled: boolean) => void): () => void {
  clickListeners.add(cb);
  return () => {
    clickListeners.delete(cb);
  };
}

export function subscribeScrollSoundEnabled(cb: (enabled: boolean) => void): () => void {
  scrollListeners.add(cb);
  return () => {
    scrollListeners.delete(cb);
  };
}

export function subscribeUiSoundEnabled(cb: (enabled: boolean) => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getActiveUiMode(): SoundUiMode {
  try {
    const attr = document.documentElement.getAttribute('data-ui');
    if (
      attr === 'classic' ||
      attr === 'studio' ||
      attr === 'ps5' ||
      attr === 'aura' ||
      attr === 'lumia' ||
      attr === 'nokia2700' ||
      attr === 'nokia1100' ||
      attr === 'matrix'
    ) {
      return attr;
    }
  } catch {
    // ignore DOM errors
  }
  return 'classic';
}

function getOrCreateAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
      // Transparent soft master limiter prevents speaker clipping on rapid overlapping taps/scrolls
      if (typeof audioCtx.createDynamicsCompressor === 'function') {
        const limiter = audioCtx.createDynamicsCompressor();
        limiter.threshold.setValueAtTime(-4, audioCtx.currentTime);
        limiter.knee.setValueAtTime(6, audioCtx.currentTime);
        limiter.ratio.setValueAtTime(12, audioCtx.currentTime);
        limiter.attack.setValueAtTime(0.002, audioCtx.currentTime);
        limiter.release.setValueAtTime(0.08, audioCtx.currentTime);
        limiter.connect(audioCtx.destination);
        masterBus = limiter;
      } else {
        masterBus = audioCtx.destination;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function ensureHtmlTemplate(kind: SoundKind): HTMLAudioElement | null {
  try {
    if (typeof Audio === 'undefined') return null;
    let tpl = htmlTemplates[kind];
    if (!tpl) {
      tpl = new Audio(SOUND_URLS[kind]);
      tpl.preload = 'auto';
      tpl.volume = SOUND_GAIN[kind];
      htmlTemplates[kind] = tpl;
    }
    return tpl;
  } catch {
    return null;
  }
}

function fetchRawBytes(kind: SoundKind): Promise<ArrayBuffer | null> {
  if (rawBufferCache[kind]) {
    return Promise.resolve(rawBufferCache[kind]!);
  }
  if (rawFetchPromises[kind]) {
    return rawFetchPromises[kind]!;
  }
  const p = fetch(SOUND_URLS[kind], { cache: 'no-cache' })
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((buf) => {
      if (buf) {
        rawBufferCache[kind] = buf;
      }
      return buf;
    })
    .catch(() => null);
  rawFetchPromises[kind] = p;
  return p;
}

function ensureDecodedBuffer(kind: SoundKind, ctx: AudioContext): Promise<AudioBuffer | null> {
  if (decodedCache[kind]) {
    return Promise.resolve(decodedCache[kind]!);
  }
  if (decodePromises[kind]) {
    return decodePromises[kind]!;
  }
  const p = fetchRawBytes(kind)
    .then((raw) => {
      if (!raw) return null;
      return ctx.decodeAudioData(raw.slice(0));
    })
    .then((decoded) => {
      if (decoded) {
        decodedCache[kind] = decoded;
      }
      return decoded;
    })
    .catch(() => null);
  decodePromises[kind] = p;
  return p;
}

/**
 * Prefetches the MP3 payloads without constructing an AudioContext prior to user interaction.
 */
export function preloadUiAudio(): void {
  if (typeof window === 'undefined' || !isUiSoundEnabled()) return;
  if (isClickSoundEnabled()) {
    void fetchRawBytes('selection');
    ensureHtmlTemplate('selection');
  }
  if (isScrollSoundEnabled()) {
    void fetchRawBytes('scroll');
    ensureHtmlTemplate('scroll');
  }
}

/**
 * Unlocks Web Audio on the first user gesture and decodes active PS5 MP3 tracks into memory.
 */
export function unlockUiAudio(): void {
  if (!isUiSoundEnabled()) return;
  const ctx = getOrCreateAudioContext();
  if (isClickSoundEnabled()) {
    ensureHtmlTemplate('selection');
    if (ctx) void ensureDecodedBuffer('selection', ctx);
  }
  if (isScrollSoundEnabled()) {
    ensureHtmlTemplate('scroll');
    if (ctx) void ensureDecodedBuffer('scroll', ctx);
  }
}

function playHtmlFallback(kind: SoundKind): void {
  try {
    const tpl = ensureHtmlTemplate(kind);
    if (!tpl) return;
    const node = tpl.cloneNode(true) as HTMLAudioElement;
    node.volume = SOUND_GAIN[kind];
    node.currentTime = 0;
    const playPromise = node.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  } catch {
    // ignore HTMLAudio fallback errors
  }
}

function playSoundFile(kind: SoundKind): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) {
    playHtmlFallback(kind);
    return;
  }

  const cached = decodedCache[kind];
  if (cached) {
    try {
      const now = ctx.currentTime;
      const dur = cached.duration;
      const targetGain = SOUND_GAIN[kind];
      const src = ctx.createBufferSource();
      src.buffer = cached;

      // Micro fade-in + guaranteed clean zero fade-out tail to eliminate end clicks or buzz
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(targetGain, now + 0.003);
      const fadeOutStart = Math.max(now + 0.02, now + dur - 0.045);
      const fadeOutEnd = Math.max(fadeOutStart + 0.015, now + dur - 0.005);
      gain.gain.setValueAtTime(targetGain, fadeOutStart);
      gain.gain.exponentialRampToValueAtTime(0.0001, fadeOutEnd);

      src.connect(gain);
      gain.connect(masterBus ?? ctx.destination);
      src.onended = () => {
        try {
          src.disconnect();
          gain.disconnect();
        } catch {
          // ignore cleanup failures
        }
      };
      src.start(now);
      src.stop(now + dur);
      return;
    } catch {
      // fall through to HTMLAudio fallback
    }
  }

  // Decode in the background for zero-latency subsequent triggers while playing immediately
  void ensureDecodedBuffer(kind, ctx);
  playHtmlFallback(kind);
}

function canPlay(nowMs: number, lastMs: number, cooldownMs: number): boolean {
  return nowMs - lastMs >= cooldownMs;
}

// Uniform PS5 selection & scroll sound effects across all 6 UI themes
export function playClickSound(_uiMode?: SoundUiMode, force = false): void {
  if (!force && !isClickSoundEnabled()) return;
  const nowMs = performance.now();
  if (!force && !canPlay(nowMs, lastClickAt, 45)) return;
  lastClickAt = nowMs;
  playSoundFile('selection');
}

export function playSelectSound(_uiMode?: SoundUiMode, force = false): void {
  if (!force && !isClickSoundEnabled()) return;
  const nowMs = performance.now();
  if (!force && !canPlay(nowMs, lastSelectAt, 60)) return;
  lastSelectAt = nowMs;
  playSoundFile('selection');
}

export function playBackSound(_uiMode?: SoundUiMode, force = false): void {
  if (!force && !isClickSoundEnabled()) return;
  const nowMs = performance.now();
  if (!force && !canPlay(nowMs, lastBackAt, 60)) return;
  lastBackAt = nowMs;
  playSoundFile('selection');
}

export function playFocusSound(_uiMode?: SoundUiMode, force = false): void {
  if (!force && !isScrollSoundEnabled()) return;
  const nowMs = performance.now();
  if (!force && !canPlay(nowMs, lastFocusAt, 65)) return;
  lastFocusAt = nowMs;
  playSoundFile('scroll');
}

export function playScrollSound(_uiMode?: SoundUiMode): void {
  if (!isScrollSoundEnabled()) return;
  const nowMs = performance.now();
  if (!canPlay(nowMs, lastScrollAt, 105)) return;
  lastScrollAt = nowMs;
  playSoundFile('scroll');
}

export function playThemePreviewSound(uiMode: SoundUiMode): void {
  playSelectSound(uiMode, true);
}

export function playScrollPreviewSound(uiMode?: SoundUiMode): void {
  playFocusSound(uiMode, true);
}
