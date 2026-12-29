import { useEffect, useState } from 'react';

const events = ['pointerdown', 'keydown'] as const;

/** True once the page hasn't been touched for `ms`, counted from when it was enabled. */
export function useLeftAlone(enabled: boolean, ms: number): boolean {
  const [leftAlone, setLeftAlone] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const wait = () => setTimeout(() => setLeftAlone(true), ms);
    let timeout = wait();
    const touched = () => {
      setLeftAlone(false);
      clearTimeout(timeout);
      timeout = wait();
    };
    for (const event of events) window.addEventListener(event, touched);
    return () => {
      for (const event of events) window.removeEventListener(event, touched);
      clearTimeout(timeout);
      setLeftAlone(false);
    };
  }, [enabled, ms]);

  return leftAlone;
}
