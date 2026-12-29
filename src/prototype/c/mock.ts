import type { ActiveTimer, SavedTimer } from '../../timers/model';
import type { Theme, ThemePlan } from './model';

export const presets: Theme[] = [
  { id: 'ember', name: 'Ember', bg: '#000000', text: '#b8a48f', accent: '#b9793f' },
  { id: 'red', name: 'Red light', bg: '#000000', text: '#d9705f', accent: '#b03a2e' },
  { id: 'amber', name: 'Amber', bg: '#000000', text: '#c9a04e', accent: '#c07f1c' },
  { id: 'moss', name: 'Moss', bg: '#020402', text: '#9aab8c', accent: '#6f8f4e' },
  { id: 'plum', name: 'Plum', bg: '#060305', text: '#b597a6', accent: '#94607a' },
  { id: 'ash', name: 'Ash', bg: '#000000', text: '#a3a09c', accent: '#7d7a76' },
];

/** A new install would have `night.on: false`; it is on here to show the idea. */
export const mockPlan: ThemePlan = {
  day: 'ember',
  night: { on: true, theme: 'red', from: 22 * 60, until: 7 * 60 },
};

export const mockSaved: SavedTimer[] = [
  { id: 's1', name: '', seconds: 120 },
  { id: 's2', name: 'Tea', seconds: 240 },
  { id: 's3', name: 'Breathing exercise before sleep', seconds: 600 },
  { id: 's4', name: 'Settle the baby, then check again', seconds: 1200 },
  { id: 's5', name: 'Nap', seconds: 5400 },
];

export const mockActive = (now: number): ActiveTimer[] => [
  {
    id: 'a1',
    name: 'Bottle in the warmer',
    seconds: 600,
    status: 'running',
    endAt: now + 402_000,
  },
  {
    id: 'a2',
    name: 'Reading',
    seconds: 1800,
    status: 'paused',
    remainingMs: 1_115_000,
  },
];
