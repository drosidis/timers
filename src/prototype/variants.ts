import type { ComponentType } from 'react';
import { Page as PageA } from './a/Page';
import modelA from './a/model.ts?raw';
import { Page as PageB } from './b/Page';
import modelB from './b/model.ts?raw';
import { Page as PageC } from './c/Page';
import modelC from './c/model.ts?raw';
import { Page as PageD } from './d/Page';
import modelD from './d/model.ts?raw';
import { Page as PageE } from './e/Page';
import modelE from './e/model.ts?raw';

export type Variant = {
  letter: string; // never reused, even after a variant is dropped
  name: string;
  summary: string;
  Page: ComponentType;
  modelSource: string;
};

export const variants: Variant[] = [
  {
    letter: 'A',
    name: 'Just the minutes',
    summary:
      'A grid of saved durations and one dial. Tap a duration to start it, or step the dial and tap Start.',
    Page: PageA,
    modelSource: modelA,
  },
  {
    letter: 'B',
    name: 'Familiar clock app',
    summary:
      'One-tap round presets above a keypad, with a ring, pause, +1:00 and several timers at once.',
    Page: PageB,
    modelSource: modelB,
  },
  {
    letter: 'C',
    name: 'Worn-in timers',
    summary:
      'Nothing to save: four fixed rows offer the times you use most, learned from what you have run.',
    Page: PageC,
    modelSource: modelC,
  },
  {
    letter: 'D',
    name: 'Plain list',
    summary:
      'One row per timer with delete and play/stop. The running row turns green; Add another opens a sheet with wheels.',
    Page: PageD,
    modelSource: modelD,
  },
  {
    letter: 'E',
    name: 'Rows with a pencil',
    summary:
      'B without modes: every timer is a row. Tap it to start, tap its pencil to change it. One sheet adds, edits and deletes.',
    Page: PageE,
    modelSource: modelE,
  },
];
