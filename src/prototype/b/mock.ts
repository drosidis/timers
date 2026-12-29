import type { ActiveTimer, SavedTimer } from '../../timers/model';
import type { Settings, Theme } from './model';

/** The first is the default: today's colours. */
export const themes: Theme[] = [
  {
    id: 'ember',
    name: 'Ember',
    bg: '#000000',
    text: '#b8a48f',
    accent: '#b9793f',
  },
  {
    id: 'darkroom',
    name: 'Darkroom',
    bg: '#000000',
    text: '#cc8272',
    accent: '#b04a3a',
  },
  {
    id: 'moss',
    name: 'Moss',
    bg: '#000000',
    text: '#9db08f',
    accent: '#6f9a55',
  },
  {
    id: 'lagoon',
    name: 'Lagoon',
    bg: '#030706',
    text: '#93b0a8',
    accent: '#4f9488',
  },
  {
    id: 'dusk',
    name: 'Dusk',
    bg: '#070508',
    text: '#b3a0b8',
    accent: '#9a6fa6',
  },
  {
    id: 'ash',
    name: 'Ash',
    bg: '#000000',
    text: '#a8a8a4',
    accent: '#8f8a80',
  },
];

export const initialSettings: Settings = { themeId: 'ember' };

export const savedTimers: SavedTimer[] = [
  { id: 's1', name: '', seconds: 120 },
  { id: 's2', name: 'Tea', seconds: 240 },
  { id: 's3', name: 'Breathing', seconds: 600 },
  { id: 's4', name: 'Read one chapter, then lights off', seconds: 1500 },
  { id: 's5', name: 'White noise', seconds: 3600 },
];

export function initialActive(now: number): ActiveTimer[] {
  return [
    {
      id: 'a1',
      name: 'Read one chapter, then lights off',
      seconds: 1500,
      status: 'running',
      endAt: now + 1_042_000,
    },
    {
      id: 'a2',
      name: 'Tea',
      seconds: 240,
      status: 'paused',
      remainingMs: 95_000,
    },
  ];
}
