import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { newId } from './device/newId';
import { playNote, unlockSound } from './device/sound';
import {
  loadActive,
  loadSaved,
  storeActive,
  storeSaved,
} from './device/storage';
import type { ActiveTimer, SavedTimer } from './timers/model';
import {
  advance,
  isDoubleTap,
  pause,
  remove,
  repeat,
  reset,
  resume,
  sortSaved,
  start,
} from './timers/timers';

const TICK_MS = 200;

/** A saved timer from the sheet; a new one has no id yet. */
export type Draft = Omit<SavedTimer, 'id'> & { id?: string };

/** Connects the plain timer functions to React, storage and sound. */
export function useTimers() {
  const [saved, setSaved] = useState(loadSaved);
  const [active, setActive] = useState(loadActive);
  const [now, setNow] = useState(() => Date.now());

  // The current list, ahead of React's state: a tick must not see a timer end twice.
  const latest = useRef(active);
  // When a tap last moved the rows or swapped their buttons.
  const lastMove = useRef(-Infinity);

  /** Every change to the active timers goes through here, ticks included. */
  function changeActive(
    now: number,
    change: (timers: ActiveTimer[]) => ActiveTimer[] = (timers) => timers,
  ) {
    const advanced = advance(latest.current, now);
    if (advanced.playNote) playNote();
    const next = change(advanced.timers);
    setNow(now);
    if (next === latest.current) return;
    latest.current = next;
    setActive(next);
    storeActive(next);
  }

  /**
   * Something else is now under the finger: the second half of a double tap, or a
   * tap meant for a button that zero just replaced, must not act on it.
   */
  function isStrayTap(now: number, id?: string) {
    const timer = latest.current.find((timer) => timer.id === id);
    return (
      isDoubleTap(lastMove.current, now) ||
      (timer?.status === 'done' && isDoubleTap(timer.endAt, now))
    );
  }

  function changeOne(
    id: string,
    change: (timer: ActiveTimer, now: number) => ActiveTimer,
  ) {
    const now = Date.now();
    if (isStrayTap(now, id)) return;
    changeActive(now, (timers) =>
      timers.map((timer) => (timer.id === id ? change(timer, now) : timer)),
    );
  }

  const tick = useEffectEvent(() => changeActive(Date.now()));
  const ticking = active.some((timer) => timer.status !== 'paused');

  // Before the first paint, so that a timer that ended meanwhile never shows as running.
  useLayoutEffect(() => {
    if (!ticking) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is the external system
    tick();
    const interval = setInterval(() => tick(), TICK_MS);
    const onVisible = () => tick();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [ticking]);

  function changeSaved(next: SavedTimer[]) {
    setSaved(next);
    storeSaved(next);
  }

  return {
    saved: sortSaved(saved),
    active,
    now,

    /** Returns false when the tap is ignored as a stray one. */
    start(timer: SavedTimer): boolean {
      const now = Date.now();
      if (isStrayTap(now)) return false;
      unlockSound();
      const id = newId();
      lastMove.current = now;
      changeActive(now, (timers) => [start(timer, id, now), ...timers]);
      return true;
    },
    pause(id: string) {
      changeOne(id, pause);
    },
    resume(id: string) {
      unlockSound();
      changeOne(id, resume);
    },
    reset(id: string) {
      changeOne(id, reset);
    },
    repeat(id: string) {
      unlockSound();
      const now = Date.now();
      if (isStrayTap(now, id)) return;
      changeOne(id, repeat);
      lastMove.current = now;
    },
    dismiss(id: string) {
      const now = Date.now();
      if (isStrayTap(now, id)) return;
      lastMove.current = now;
      changeActive(now, (timers) => remove(timers, id));
    },

    save({ id, name, seconds }: Draft) {
      const timer = { id: id ?? newId(), name, seconds };
      changeSaved(
        id
          ? saved.map((other) => (other.id === id ? timer : other))
          : [...saved, timer],
      );
    },
    deleteSaved(id: string) {
      changeSaved(saved.filter((timer) => timer.id !== id));
    },
  };
}
