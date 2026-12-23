import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Clean up any previously registered VitePWA dev service worker so Preview never serves stale caches.
if (import.meta.env.DEV && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      let unregistered = false;
      for (const reg of registrations) {
        if (reg.active?.scriptURL?.includes('dev-sw') || reg.installing?.scriptURL?.includes('dev-sw') || reg.waiting?.scriptURL?.includes('dev-sw')) {
          void reg.unregister();
          unregistered = true;
        }
      }
      if (unregistered && 'caches' in window) {
        void caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))));
      }
    })
    .catch(() => {
      // Ignore iframe sandbox restrictions
    });
}

createRoot(document.getElementById('root')!).render(<App />);
