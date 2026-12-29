import { defaultSound, loudness } from '../sounds';
import { DOUBLE_TAP_MS, REMOVE_AFTER_MS, SOUND_WITHIN_MS } from './limits';
import type { ActiveTimer, SavedTimer } from './model';

/** What a new install starts with. */
export const defaultTimers: SavedTimer[] = [
  { id: 'default-2', name: '', seconds: 120, soundId: defaultSound.id },
  { id: 'default-5', name: '', seconds: 300, soundId: defaultSound.id },
  { id: 'default-10', name: '', seconds: 600, soundId: defaultSound.id },
];

/** Shortest first; the same time by name, unnamed first. */
export function sortSaved(timers: SavedTimer[]): SavedTimer[] {
  return [...timers].sort(
    (a, b) => a.seconds - b.seconds || a.name.localeCompare(b.name),
  );
}

function run(timer: ActiveTimer, ms: number, now: number): ActiveTimer {
  const { id, name, seconds, soundId } = timer;
  return { id, name, seconds, soundId, status: 'running', endAt: now + ms };
}

function hold(timer: ActiveTimer, remainingMs: number): ActiveTimer {
  const { id, name, seconds, soundId } = timer;
  return { id, name, seconds, soundId, status: 'paused', remainingMs };
}

export function start(saved: SavedTimer, id: string, now: number): ActiveTimer {
  const { name, seconds, soundId } = saved;
  return {
    id,
    name,
    seconds,
    soundId,
    status: 'running',
    endAt: now + seconds * 1000,
  };
}

// Each of these returns the timer unchanged when its status doesn't allow the action.

export function pause(timer: ActiveTimer, now: number): ActiveTimer {
  return timer.status === 'running' ? hold(timer, timeLeft(timer, now)) : timer;
}

export function resume(timer: ActiveTimer, now: number): ActiveTimer {
  return timer.status === 'paused' ? run(timer, timer.remainingMs, now) : timer;
}

/** Back to the full time, still paused. */
export function reset(timer: ActiveTimer): ActiveTimer {
  return timer.status === 'paused' ? hold(timer, timer.seconds * 1000) : timer;
}

export function repeat(timer: ActiveTimer, now: number): ActiveTimer {
  return timer.status === 'done'
    ? run(timer, timer.seconds * 1000, now)
    : timer;
}

export function remove(timers: ActiveTimer[], id: string): ActiveTimer[] {
  return timers.filter((timer) => timer.id !== id);
}

/** In milliseconds; negative once past zero, never more than the full time. */
export function timeLeft(timer: ActiveTimer, now: number): number {
  const left =
    timer.status === 'paused' ? timer.remainingMs : timer.endAt - now;
  return Math.min(left, timer.seconds * 1000);
}

/**
 * Brings the timers up to date: ends those past zero and drops those that ended
 * long ago. Returns the same array when nothing changed, and the timer whose sound
 * is to be played, if any: the loudest of those that just ended.
 */
export function advance(
  timers: ActiveTimer[],
  now: number,
): { timers: ActiveTimer[]; toSound?: ActiveTimer } {
  let changed = false;
  let toSound: ActiveTimer | undefined;
  const next: ActiveTimer[] = [];
  for (const timer of timers) {
    if (timer.status === 'paused' || timer.endAt > now) {
      next.push(timer);
      continue;
    }
    const late = now - timer.endAt;
    if (late >= REMOVE_AFTER_MS) {
      changed = true;
    } else if (timer.status === 'running') {
      changed = true;
      if (
        late <= SOUND_WITHIN_MS &&
        (!toSound || loudness(timer.soundId) > loudness(toSound.soundId))
      )
        toSound = timer;
      next.push({ ...timer, status: 'done' });
    } else {
      next.push(timer);
    }
  }
  return { timers: changed ? next : timers, toSound };
}

/** False when the clock was set back, so that it can't block the next tap. */
export function isDoubleTap(startedAt: number, now: number): boolean {
  return now >= startedAt && now - startedAt < DOUBLE_TAP_MS;
}
