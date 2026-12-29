import { useEffect } from 'react';
import { unlockSound } from './sound';

// A touch only counts as one for the browser when it ends, so not `pointerdown`.
const events = ['pointerup', 'keydown'] as const;

/**
 * After a reload no tap has started the timers, so any touch on the page allows
 * sound. Some browsers allow it without one, e.g. for an installed app.
 */
export function useUnlockSound(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    void unlockSound();
    for (const event of events) window.addEventListener(event, unlockSound);
    return () => {
      for (const event of events)
        window.removeEventListener(event, unlockSound);
    };
  }, [enabled]);
}
