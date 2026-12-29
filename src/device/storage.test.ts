import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { ActiveTimer } from '../timers/model';
import { advance } from '../timers/timers';
import {
  loadActive,
  loadSaved,
  loadThemeId,
  storeActive,
  storeSaved,
  storeThemeId,
} from './storage';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

test('first use gives 2, 5 and 10 minutes and nothing active', () => {
  expect(loadSaved().map((t) => t.seconds)).toEqual([120, 300, 600]);
  expect(loadActive()).toEqual([]);
});

test('an emptied list stays empty', () => {
  storeSaved([]);
  expect(loadSaved()).toEqual([]);
});

test.each([
  'not json',
  'null',
  '{}',
  '[1]',
  '[{"id":"a","name":"","seconds":0}]',
  '[{"id":"a","seconds":5}]',
  '[{"id":"a","name":"","seconds":5,"status":"running"}]',
  '[{"id":"a","name":"","seconds":5,"status":"paused","endAt":5}]',
])('unreadable active data gives no timers: %s', (data) => {
  localStorage.setItem('timers:active', data);
  expect(loadActive()).toEqual([]);
});

test.each(['not json', '{}', '[1]', '[{"id":"a","name":"","seconds":"5"}]'])(
  'unreadable saved data gives the first timers: %s',
  (data) => {
    localStorage.setItem('timers:saved', data);
    expect(loadSaved()).toHaveLength(3);
  },
);

test('the chosen theme comes back after a reload', () => {
  storeThemeId('paper');
  expect(localStorage.getItem('timers:theme')).toBe('"paper"');
  expect(loadThemeId()).toBe('paper');
});

test('without a chosen theme it is Ember', () => {
  expect(loadThemeId()).toBe('ember');
});

test.each(['paper', '"neon"', 'null', '["paper"]', '{"id":"paper"}'])(
  'unreadable theme data gives Ember: %s',
  (data) => {
    localStorage.setItem('timers:theme', data);
    expect(loadThemeId()).toBe('ember');
  },
);

test('storage that throws is ignored', () => {
  const blocked = () => {
    throw new DOMException('blocked', 'SecurityError');
  };
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
  expect(() => storeSaved([])).not.toThrow();
  expect(() => storeActive([])).not.toThrow();
  expect(() => storeThemeId('paper')).not.toThrow();
  expect(loadSaved()).toHaveLength(3);
  expect(loadActive()).toEqual([]);
  expect(loadThemeId()).toBe('ember');
});

test('running, paused and ended timers come back after a reload', () => {
  const base = { name: '', seconds: 60 };
  const timers: ActiveTimer[] = [
    { ...base, id: 'running', status: 'running', endAt: 90_000 },
    { ...base, id: 'paused', status: 'paused', remainingMs: 5000 },
    { ...base, id: 'ended', status: 'running', endAt: 50_000 },
    { ...base, id: 'done', status: 'done', endAt: 40_000 },
  ];
  storeActive(timers);
  expect(loadActive()).toEqual(timers);
  const { timers: after, playNote } = advance(loadActive(), 60_000);
  expect(after.map((t) => `${t.id} ${t.status}`)).toEqual([
    'running running',
    'paused paused',
    'ended done',
    'done done',
  ]);
  expect(playNote).toBe(false);
});
