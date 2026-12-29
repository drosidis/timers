import type { ActiveTimer, SavedTimer } from '../../timers/model';
import type { Theme, ThemeId } from './model';

/** The first one is the default: today's dim and warm colours, for the night. */
export const themes: Theme[] = [
  { id: 'ember', name: 'Ember', scheme: 'dark', bg: '#000000', text: '#b8a48f', accent: '#b9793f' },
  { id: 'midnight', name: 'Midnight', scheme: 'dark', bg: '#10151c', text: '#d3dae2', accent: '#7fb2dc' },
  { id: 'paper', name: 'Paper', scheme: 'light', bg: '#f7f0e3', text: '#3a2d21', accent: '#a04e1a' },
  { id: 'daylight', name: 'Daylight', scheme: 'light', bg: '#fbfcfd', text: '#1d2830', accent: '#12708a' },
];

/** As if read from `timers:theme`. */
export const storedTheme: ThemeId = 'ember';

export const savedTimers: SavedTimer[] = [
  { id: 's1', name: 'Tea', seconds: 180 },
  { id: 's2', name: '', seconds: 300 },
  { id: 's3', name: 'White noise off', seconds: 1200 },
  { id: 's4', name: 'Check that the baby is still asleep upstairs', seconds: 2700 },
  { id: 's5', name: 'Bread, second rise', seconds: 5400 },
];

export const activeTimers = (now: number): ActiveTimer[] => [
  { id: 'a1', name: 'White noise off', seconds: 1200, status: 'running', endAt: now + 754_000 },
  { id: 'a2', name: 'Tea', seconds: 180, status: 'paused', remainingMs: 95_000 },
];
