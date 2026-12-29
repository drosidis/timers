import { describe, expect, test } from 'vitest';
import type { ActiveTimer, SavedTimer } from './model';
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
  timeLeft,
} from './timers';

const NOW = 1_000_000;
const HOUR = 60 * 60 * 1000;
const tea: SavedTimer = { id: 's', name: 'Tea', seconds: 60, soundId: 'bell' };
const running = start(tea, 'a', NOW);
const ending = (id: string, endAt: number) =>
  ({ ...running, id, endAt }) as ActiveTimer;

describe('actions', () => {
  test('start copies the saved timer and stores the end time', () => {
    expect(running).toEqual({
      id: 'a',
      name: 'Tea',
      seconds: 60,
      soundId: 'bell',
      status: 'running',
      endAt: NOW + 60_000,
    });
  });

  test('pause keeps the time left, and resume continues from it', () => {
    const paused = pause(running, NOW + 20_000);
    expect(paused).toEqual({
      id: 'a',
      name: 'Tea',
      seconds: 60,
      soundId: 'bell',
      status: 'paused',
      remainingMs: 40_000,
    });
    expect(timeLeft(paused, NOW + 500_000)).toBe(40_000);
    expect(resume(paused, NOW + 500_000)).toEqual({
      ...running,
      endAt: NOW + 540_000,
    });
  });

  test('reset goes back to the full time, still paused', () => {
    const timer = reset(pause(running, NOW + 20_000));
    expect(timer).toMatchObject({ status: 'paused', remainingMs: 60_000 });
  });

  test('repeat starts a finished timer again', () => {
    const done = advance([running], NOW + 60_000).timers[0]!;
    expect(repeat(done, NOW + 70_000)).toEqual({
      ...running,
      endAt: NOW + 130_000,
    });
  });

  test('actions that do not fit the status change nothing', () => {
    expect(resume(running, NOW)).toBe(running);
    expect(reset(running)).toBe(running);
    expect(repeat(running, NOW)).toBe(running);
    const paused = pause(running, NOW);
    expect(pause(paused, NOW)).toBe(paused);
  });

  test('remove takes out one timer', () => {
    const other = ending('b', NOW);
    expect(remove([running, other], 'a')).toEqual([other]);
  });

  test('time left goes below zero, but never above the full time', () => {
    expect(timeLeft(running, NOW + 61_000)).toBe(-1000);
    expect(timeLeft(running, NOW - 10_000)).toBe(60_000);
  });
});

describe('advance', () => {
  test('returns the same list while nothing ends', () => {
    const timers = [running, pause(running, NOW)];
    const result = advance(timers, NOW + 59_999);
    expect(result.timers).toBe(timers);
    expect(result.toSound).toBeUndefined();
  });

  test('ends a timer at zero, with a sound only the first time', () => {
    const first = advance([running], NOW + 60_000);
    expect(first.timers).toEqual([{ ...running, status: 'done' }]);
    expect(first.toSound?.id).toBe('a');
    const second = advance(first.timers, NOW + 60_200);
    expect(second.timers).toBe(first.timers);
    expect(second.toSound).toBeUndefined();
  });

  test('plays the sound up to 5 seconds late, and not later', () => {
    expect(advance([ending('a', NOW)], NOW + 5000).toSound?.id).toBe('a');
    const late = advance([ending('a', NOW)], NOW + 5001);
    expect(late.toSound).toBeUndefined();
    expect(late.timers[0]!.status).toBe('done');
  });

  test('only a timer that ended in time gives its sound', () => {
    const timers = [ending('a', NOW - 20_000), ending('b', NOW)];
    const result = advance(timers, NOW);
    expect(result.toSound?.id).toBe('b');
    expect(result.timers.map((t) => t.status)).toEqual(['done', 'done']);
  });

  test('the loudest sound wins when timers end together', () => {
    const quiet = { ...ending('quiet', NOW), soundId: 'note' as const };
    const loud = { ...ending('loud', NOW), soundId: 'alarm' as const };
    expect(advance([quiet, loud], NOW).toSound?.id).toBe('loud');
    expect(advance([loud, quiet], NOW).toSound?.id).toBe('loud');
  });

  test('removes timers 1 hour after zero, also if they were still running', () => {
    const done = advance([ending('a', NOW)], NOW).timers;
    expect(advance(done, NOW + HOUR - 1).timers).toHaveLength(1);
    expect(advance(done, NOW + HOUR).timers).toEqual([]);
    expect(advance([ending('a', NOW)], NOW + HOUR)).toEqual({
      timers: [],
      toSound: undefined,
    });
  });
});

test('saved timers go by time, then name, unnamed first', () => {
  const timer = (name: string, seconds: number) => ({
    id: '',
    name,
    seconds,
    soundId: 'note' as const,
  });
  const sorted = sortSaved([
    timer('Tea', 300),
    timer('', 600),
    timer('Nap', 300),
    timer('', 300),
    timer('', 90),
  ]);
  expect(sorted.map((t) => `${t.seconds}${t.name}`)).toEqual([
    '90',
    '300',
    '300Nap',
    '300Tea',
    '600',
  ]);
});

test('a second start within 0.6 seconds is a double tap', () => {
  expect(isDoubleTap(NOW, NOW + 599)).toBe(true);
  expect(isDoubleTap(NOW, NOW + 600)).toBe(false);
  expect(isDoubleTap(NOW, NOW - 5000)).toBe(false);
});
