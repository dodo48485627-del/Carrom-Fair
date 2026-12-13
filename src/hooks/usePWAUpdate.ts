import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export function usePWAUpdate() {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remoteBuildId, setRemoteBuildId] = useState<string | null>(null);
  const updateSWRef = useRef<((reloadPage?: boolean) => Promise<void>) | null>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const swNeedRefreshRef = useRef(false);

  const checkRemoteVersion = useCallback(async (): Promise<boolean> => {
    if (typeof fetch !== 'function' || !navigator.onLine) return false;
    try {
      const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return false;
      const data = (await res.json()) as { buildId?: string };
      if (data.buildId && typeof __APP_BUILD_ID__ === 'string' && data.buildId !== __APP_BUILD_ID__) {
        setRemoteBuildId(data.buildId);
        setUpdateAvailable(true);
        setDismissed(false);
        return true;
      }
    } catch {
      // Ignore network errors while offline
    }
    return false;
  }, []);

  useEffect(() => {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        swNeedRefreshRef.current = true;
        setUpdateAvailable(true);
        setDismissed(false);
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
    updateSWRef.current = updateSW;

    // Check version.json shortly after load and whenever user returns to app
    const bootTimer = setTimeout(() => {
      void checkRemoteVersion();
    }, 2500);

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
        try {
          await swRegRef.current.update();
        } catch {
          // ignore SW update check errors
        }
      }
      const foundRemote = await checkRemoteVersion();
      const hasUpdate = swNeedRefreshRef.current || foundRemote || updateAvailable;
      if (hasUpdate) {
        setUpdateAvailable(true);
        setDismissed(false);
      }
      return hasUpdate;
    } finally {
      setIsChecking(false);
    }
  }, [checkRemoteVersion, updateAvailable]);

  const applyUpdate = useCallback(async () => {
    setIsUpdating(true);
    try {
      if (swNeedRefreshRef.current && updateSWRef.current) {
        await updateSWRef.current(true);
        return;
      }
      if (swRegRef.current) {
        await swRegRef.current.update().catch(() => {});
        if (swRegRef.current.waiting) {
          swRegRef.current.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      window.location.reload();
    } catch {
      window.location.reload();
    }
  }, []);

  const dismissUpdate = useCallback(() => {
    setDismissed(true);
  }, []);

  return {
    updateAvailable: updateAvailable && !dismissed,
    hasPendingUpdate: updateAvailable,
    remoteBuildId,
    isUpdating,
    isChecking,
    checkForUpdates,
    applyUpdate,
    dismissUpdate,
  };
}
