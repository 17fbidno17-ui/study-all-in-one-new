export type SoundUiMode = 'classic' | 'studio' | 'ps5' | 'aura' | 'lumia' | 'nokia2700';

type SoundKind = 'selection' | 'scroll';

const STORAGE_KEY = 'eng2nd_ui_sound_enabled';

const SOUND_URLS: Record<SoundKind, string> = {
  selection: '/assets/aistudio/ps5-selection-button_e6f35147.mp3',
  scroll: '/assets/aistudio/ps5-scroll_c5ad4827.mp3',
};

const SOUND_GAIN: Record<SoundKind, number> = {
  selection: 0.72,
  scroll: 0.58,
};

const listeners = new Set<(enabled: boolean) => void>();

let audioCtx: AudioContext | null = null;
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

function readEnabled(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return true;
    return raw === '1' || raw === 'true';
  } catch {
    return true;
  }
}

export function isUiSoundEnabled(): boolean {
  return readEnabled();
}

export function setUiSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage failures
  }
  listeners.forEach((cb) => {
    try {
      cb(enabled);
    } catch {
      // ignore listener errors
    }
  });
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
      attr === 'nokia2700'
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
  const p = fetch(SOUND_URLS[kind])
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
  if (typeof window === 'undefined' || !readEnabled()) return;
  void fetchRawBytes('selection');
  void fetchRawBytes('scroll');
  ensureHtmlTemplate('selection');
  ensureHtmlTemplate('scroll');
}

/**
 * Unlocks Web Audio on the first user gesture and decodes both PS5 MP3 tracks into memory.
 */
export function unlockUiAudio(): void {
  if (!readEnabled()) return;
  const ctx = getOrCreateAudioContext();
  ensureHtmlTemplate('selection');
  ensureHtmlTemplate('scroll');
  if (ctx) {
    void ensureDecodedBuffer('selection', ctx);
    void ensureDecodedBuffer('scroll', ctx);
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
      const src = ctx.createBufferSource();
      src.buffer = cached;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(SOUND_GAIN[kind], ctx.currentTime);
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(0);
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
  if (!force && !readEnabled()) return;
  const nowMs = performance.now();
  if (!force && !canPlay(nowMs, lastClickAt, 45)) return;
  lastClickAt = nowMs;
  playSoundFile('selection');
}

export function playSelectSound(_uiMode?: SoundUiMode, force = false): void {
  if (!force && !readEnabled()) return;
  const nowMs = performance.now();
  if (!force && !canPlay(nowMs, lastSelectAt, 60)) return;
  lastSelectAt = nowMs;
  playSoundFile('selection');
}

export function playBackSound(_uiMode?: SoundUiMode, force = false): void {
  if (!force && !readEnabled()) return;
  const nowMs = performance.now();
  if (!force && !canPlay(nowMs, lastBackAt, 60)) return;
  lastBackAt = nowMs;
  playSoundFile('selection');
}

export function playFocusSound(_uiMode?: SoundUiMode, force = false): void {
  if (!force && !readEnabled()) return;
  const nowMs = performance.now();
  if (!force && !canPlay(nowMs, lastFocusAt, 65)) return;
  lastFocusAt = nowMs;
  playSoundFile('scroll');
}

export function playScrollSound(_uiMode?: SoundUiMode): void {
  if (!readEnabled()) return;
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
