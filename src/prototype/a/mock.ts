import type { ActiveTimer, SavedTimer } from '../../timers/model';
import type { Theme, ThemeId } from './model';

/** The first one is the default: today's colours. */
export const themes: Theme[] = [
  { id: 'ember', name: 'Ember', bg: '#000000', text: '#b8a48f', accent: '#b9793f' },
  { id: 'moss', name: 'Moss', bg: '#000000', text: '#9dad94', accent: '#6f9a5c' },
  { id: 'dusk', name: 'Dusk', bg: '#0b0810', text: '#b0a3b8', accent: '#9a78a8' },
  { id: 'ash', name: 'Ash', bg: '#000000', text: '#a8a5a0', accent: '#8f8a82' },
  { id: 'darkroom', name: 'Darkroom', bg: '#000000', text: '#dc7d6c', accent: '#b8402f' },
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
