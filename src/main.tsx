import { Capacitor } from '@capacitor/core';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { confirmAppStarted } from './lib/liveUpdate';
import { UpdatePopup } from './components/UpdatePopup';

// The service worker is for the website only; inside the APK it would keep showing old files
if (Capacitor.isNativePlatform()) {
  void navigator.serviceWorker?.getRegistrations().then((all) => all.forEach((r) => void r.unregister()));
  if ('caches' in window) void caches.keys().then((keys) => keys.forEach((k) => void caches.delete(k)));
} else {
  registerSW({ immediate: true });
}

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <UpdatePopup />
  </>
);

setTimeout(confirmAppStarted, 1000);
