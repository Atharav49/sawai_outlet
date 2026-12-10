import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Registers the PWA service worker in production, checks for updates on app open
 * and resume, and exposes applyUpdate() to activate a waiting service worker.
 */
export function useServiceWorkerUpdate() {
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const registrationRef = useRef(null);
  const reloadingRef = useRef(false);
  const hadControllerRef = useRef(
    typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      Boolean(navigator.serviceWorker.controller)
  );

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

    let cancelled = false;

    const watchInstallingWorker = (worker) => {
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (
          worker.state === 'installed' &&
          navigator.serviceWorker.controller &&
          !cancelled
        ) {
          setWaitingWorker(worker);
          setDismissed(false);
        }
      });
    };

    const handleControllerChange = () => {
      if (hadControllerRef.current && !reloadingRef.current) {
        reloadingRef.current = true;
        window.location.reload();
      }
    };

    navigator.serviceWorker.addEventListener(
      'controllerchange',
      handleControllerChange
    );

    const registerAndCheck = async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', {
          updateViaCache: 'none',
        });
        if (cancelled) return;
        registrationRef.current = reg;

        if (reg.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(reg.waiting);
          setDismissed(false);
        }

        if (reg.installing) {
          watchInstallingWorker(reg.installing);
        }

        reg.addEventListener('updatefound', () => {
          watchInstallingWorker(reg.installing);
        });

        // Proactively check for updates whenever the app opens
        reg.update().catch(() => {});
      } catch {
        // Ignore registration errors in unsupported or private environments
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        registrationRef.current?.update().catch(() => {});
      }
    };

    registerAndCheck();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        handleControllerChange
      );
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const applyUpdate = useCallback(() => {
    if (!waitingWorker || isUpdating) return;
    setIsUpdating(true);
    hadControllerRef.current = true;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });

    // Safety fallback reload if controllerchange was already handled or delayed
    window.setTimeout(() => {
      if (!reloadingRef.current) {
        reloadingRef.current = true;
        window.location.reload();
      }
    }, 1500);
  }, [waitingWorker, isUpdating]);

  const dismissUpdate = useCallback(() => {
    setDismissed(true);
  }, []);

  return {
    updateAvailable: Boolean(waitingWorker) && !dismissed,
    isUpdating,
    applyUpdate,
    dismissUpdate,
  };
}
