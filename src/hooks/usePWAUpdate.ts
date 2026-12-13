import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export function usePWAUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remoteBuildId, setRemoteBuildId] = useState<string | null>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const checkInFlightRef = useRef<Promise<boolean> | null>(null);

  const fetchRemoteBuildId = async (): Promise<string | null> => {
    if (typeof fetch !== 'function' || !navigator.onLine) return null;
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = (await res.json()) as { buildId?: unknown };
      if (typeof data.buildId === 'string' && data.buildId.trim().length > 0) {
        return data.buildId.trim();
      }
    } catch {
      // Ignore transient offline/network errors
    }
    return null;
  };

  const checkRemoteVersion = useCallback(async (skipStabilityDelay = false): Promise<boolean> => {
    if (checkInFlightRef.current) {
      return checkInFlightRef.current;
    }

    const task = (async () => {
      if (typeof __APP_BUILD_ID__ !== 'string' || !__APP_BUILD_ID__) return false;
      const firstId = await fetchRemoteBuildId();
      if (!firstId || firstId === __APP_BUILD_ID__) {
        return false;
      }

      // Wait briefly and re-verify so an in-progress update never triggers prematurely
      let confirmedId = firstId;
      if (!skipStabilityDelay) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        const secondId = await fetchRemoteBuildId();
        if (!secondId || secondId === __APP_BUILD_ID__ || secondId !== firstId) {
          return false;
        }
        confirmedId = secondId;
      }

      setRemoteBuildId(confirmedId);
      setUpdateAvailable(true);
      return true;
    })().finally(() => {
      checkInFlightRef.current = null;
    });

    checkInFlightRef.current = task;
    return task;
  }, []);

  useEffect(() => {
    // Strip temporary ?upd=... query param after reloading into an updated build
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('upd')) {
        url.searchParams.delete('upd');
        window.history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
    } catch {
      // Ignore URL parse errors
    }

    registerSW({
      immediate: true,
      onNeedRefresh() {
        // Never trust SW onNeedRefresh blindly (dev-sw fires spuriously); verify content hash via version.json
        void checkRemoteVersion();
      },
      onRegisteredSW(_swUrl, registration) {
        if (registration) {
          swRegRef.current = registration;
        }
      },
      onRegisterError(err) {
        console.warn('SW registration skipped or failed:', err);
      },
    });

    const bootTimer = setTimeout(() => {
      void checkRemoteVersion();
    }, 300);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkRemoteVersion();
        if (swRegRef.current) {
          void swRegRef.current.update().catch(() => {});
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const intervalId = setInterval(() => {
      void checkRemoteVersion();
      if (swRegRef.current) {
        void swRegRef.current.update().catch(() => {});
      }
    }, 5 * 60 * 1000);

    return () => {
      clearTimeout(bootTimer);
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [checkRemoteVersion]);

  const checkForUpdates = useCallback(async (): Promise<boolean> => {
    setIsChecking(true);
    try {
      if (swRegRef.current) {
        await swRegRef.current.update().catch(() => {});
      }
      const foundRemote = await checkRemoteVersion(true);
      return foundRemote || updateAvailable;
    } finally {
      setIsChecking(false);
    }
  }, [checkRemoteVersion, updateAvailable]);

  const applyUpdate = useCallback(async () => {
    setIsUpdating(true);
    try {
      // 1. Activate any waiting Service Worker without allowing premature reload before caches are purged
      if (swRegRef.current) {
        await swRegRef.current.update().catch(() => {});
        if (swRegRef.current.waiting) {
          swRegRef.current.waiting.postMessage({ type: 'SKIP_WAITING' });
          await new Promise<void>((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              navigator.serviceWorker?.removeEventListener('controllerchange', finish);
              resolve();
            };
            navigator.serviceWorker?.addEventListener('controllerchange', finish);
            setTimeout(finish, 600);
          });
        }
      }

      // 2. Purge all Cache Storage entries so old game modules/HTML are never served again
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }

      // 3. Revalidate browser HTTP cache for shell and game entry document before navigating
      const primeWithTimeout = (path: string) =>
        Promise.race([
          fetch(path, { cache: 'reload' }).catch(() => undefined),
          new Promise<void>((resolve) => setTimeout(resolve, 1200)),
        ]);
      await Promise.all([primeWithTimeout('/'), primeWithTimeout('/carrom-game.html')]);
    } catch {
      // Proceed straight to forced reload even if cache cleanup throws
    }

    // 4. Reload cleanly with cache-bust token so the app boots through the game loading page
    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('upd', remoteBuildId || String(Date.now()));
      window.location.replace(nextUrl.toString());
    } catch {
      window.location.reload();
    }
  }, [remoteBuildId]);

  return {
    updateAvailable,
    hasPendingUpdate: updateAvailable,
    remoteBuildId,
    isUpdating,
    isChecking,
    checkForUpdates,
    applyUpdate,
  };
}
