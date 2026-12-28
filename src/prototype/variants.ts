import type { ComponentType } from 'react';
import { Page as PageA } from './a/Page';
import modelA from './a/model.ts?raw';
import { Page as PageB } from './b/Page';
import modelB from './b/model.ts?raw';
import { Page as PageC } from './c/Page';
import modelC from './c/model.ts?raw';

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
];
