import { Capacitor } from '@capacitor/core';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { confirmAppStarted, registerWebUpdateChecker } from './lib/liveUpdate';
import { UpdatePopup } from './components/UpdatePopup';

// The service worker is for the website/PWA only; inside the APK it would keep showing old files
if (Capacitor.isNativePlatform()) {
  void navigator.serviceWorker?.getRegistrations().then((all) => all.forEach((r) => void r.unregister()));
  if ('caches' in window) void caches.keys().then((keys) => keys.forEach((k) => void caches.delete(k)));
} else {
  const hadController = Boolean(navigator.serviceWorker?.controller);
  let reloading = false;
  let swReg: ServiceWorkerRegistration | null = null;

  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });

  const forceCheckWebSW = async (): Promise<boolean> => {
    if (!swReg) return false;
    await swReg.update();
    if (swReg.waiting) {
      swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
      return true;
    }
    const installing = swReg.installing;
    if (!installing) return false;
    return await new Promise<boolean>((resolve) => {
      const done = (result: boolean) => {
        installing.removeEventListener('statechange', onState);
        resolve(result);
      };
      const onState = () => {
        if (installing.state === 'installed') {
          if (swReg?.waiting) {
            swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          done(Boolean(navigator.serviceWorker?.controller));
        } else if (installing.state === 'activated' || installing.state === 'redundant') {
          done(false);
        }
      };
      installing.addEventListener('statechange', onState);
    });
  };

  registerWebUpdateChecker(forceCheckWebSW);

  registerSW({
    immediate: true,
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      swReg = registration;
      // Immediately check on startup, on tab focus, on reconnect, and every 5 minutes
      void forceCheckWebSW().catch(() => {});
      window.setInterval(() => {
        if (navigator.onLine) {
          void forceCheckWebSW().catch(() => {});
        }
      }, 5 * 60 * 1000);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && navigator.onLine) {
          void forceCheckWebSW().catch(() => {});
        }
      });
      window.addEventListener('online', () => {
        void forceCheckWebSW().catch(() => {});
      });
    },
  });
}

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <UpdatePopup />
  </>
);

setTimeout(confirmAppStarted, 1000);
