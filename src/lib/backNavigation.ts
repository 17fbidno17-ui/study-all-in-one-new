import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';

interface BackOverlayEntry {
  id: number;
  close: () => void;
}

const overlayStack: BackOverlayEntry[] = [];
const overlaySubscribers = new Set<() => void>();
let nextOverlayId = 1;

function notifyOverlaySubscribers() {
  for (const listener of overlaySubscribers) {
    listener();
  }
}

export function registerBackOverlay(close: () => void): () => void {
  const id = nextOverlayId++;
  overlayStack.push({ id, close });
  notifyOverlaySubscribers();
  pushBrowserNavStep('overlay');

  return () => {
    const idx = overlayStack.findIndex((entry) => entry.id === id);
    if (idx !== -1) {
      overlayStack.splice(idx, 1);
      notifyOverlaySubscribers();
    }
  };
}

export function popTopBackOverlay(): boolean {
  const top = overlayStack.pop();
  if (!top) return false;
  notifyOverlaySubscribers();
  top.close();
  return true;
}

export function hasActiveBackOverlays(): boolean {
  return overlayStack.length > 0;
}

export function subscribeBackOverlays(listener: () => void): () => void {
  overlaySubscribers.add(listener);
  return () => {
    overlaySubscribers.delete(listener);
  };
}

/**
 * Registers a modal, drawer, or popup with the global back-button overlay stack
 * while `active` is true so pressing Back on any phone closes the popup first.
 */
export function useBackOverlay(active: boolean, onClose: () => void): void {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!active) return;
    return registerBackOverlay(() => closeRef.current());
  }, [active]);
}

export function ensureBrowserRootState(): void {
  if (typeof window === 'undefined' || Capacitor.isNativePlatform()) return;
  try {
    const st = window.history.state as Record<string, unknown> | null;
    if (!st || (!st.__studyNavRoot && !st.__studyNavStep && !st.__studyExitGuard)) {
      window.history.replaceState(
        { ...(st ?? {}), __studyNavRoot: true },
        '',
        window.location.href
      );
    }
  } catch {
    // Ignore restricted history contexts
  }
}

export function pushBrowserNavStep(tag: string): void {
  if (typeof window === 'undefined' || Capacitor.isNativePlatform()) return;
  try {
    window.history.pushState(
      { __studyNavStep: true, tag },
      '',
      window.location.href
    );
  } catch {
    // Ignore restricted history contexts
  }
}

export function pushBrowserExitGuard(): void {
  if (typeof window === 'undefined' || Capacitor.isNativePlatform()) return;
  try {
    const st = window.history.state as Record<string, unknown> | null;
    if (st && (st.__studyExitGuard || st.__studyNavStep)) return;
    window.history.pushState(
      { __studyExitGuard: true },
      '',
      window.location.href
    );
  } catch {
    // Ignore restricted history contexts
  }
}
