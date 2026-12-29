import { useEffect } from 'react';

/** Keeps the screen on while enabled. The browser drops the lock when the page is hidden. */
export function useWakeLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let lock: WakeLockSentinel | undefined;
    let over = false;

    const release = (old?: WakeLockSentinel) => {
      old?.release().catch(() => {});
    };
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock?.request('screen');
        if (over) {
          release(next);
        } else {
          release(lock);
          lock = next;
        }
      } catch {
        // Refused, e.g. to save battery.
      }
    };

    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      over = true;
      document.removeEventListener('visibilitychange', request);
      release(lock);
    };
  }, [enabled]);
}
