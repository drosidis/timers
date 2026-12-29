import type { ComponentType } from 'react';
import { Page as PageA } from './a/Page';
import modelA from './a/model.ts?raw';
import { Page as PageB } from './b/Page';
import modelB from './b/model.ts?raw';
import { Page as PageC } from './c/Page';
import modelC from './c/model.ts?raw';
import { Page as PageD } from './d/Page';
import modelD from './d/model.ts?raw';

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
    name: 'Theme sheet',
    summary:
      'The gear opens the app’s own bottom sheet with two dark and two light themes. A tap recolours the page behind it at once.',
    Page: PageA,
    modelSource: modelA,
  },
  {
    letter: 'B',
    name: 'Settings screen',
    summary:
      'The gear opens a full Settings page, with a grid of miniature home screens to choose from.',
    Page: PageB,
    modelSource: modelB,
  },
  {
    letter: 'C',
    name: 'Day and night',
    summary:
      'One theme for the day and, if you want, another for the night. The clock switches between them.',
    Page: PageC,
    modelSource: modelC,
  },
  {
    letter: 'D',
    name: 'Settings page, theme rows',
    summary:
      'B’s Settings page with A’s theme rows: the gear opens a page with a Themes section and the four themes.',
    Page: PageD,
    modelSource: modelD,
  },
];
