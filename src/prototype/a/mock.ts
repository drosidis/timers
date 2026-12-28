import type { Saved, Seconds } from './model';

/** 10 seconds is first, so that zero is quick to reach while testing. */
export const mockSaved: Saved = [10, 120, 180, 300, 600, 1200, 2700, 5400];

/** What the dial shows on opening. Not saved yet, so the button reads "Save". */
export const initialDial: Seconds = 15 * 60;

const range = (from: number, to: number, step: number) =>
  Array.from({ length: (to - from) / step + 1 }, (_, i) => (from + i * step) * 60);

/** The times − and + step through: fine when short, coarse when long, up to 2 hours. */
export const dialSteps: Seconds[] = [
  10,
  30,
  ...range(1, 15, 1),
  ...range(20, 60, 5),
  ...range(75, 120, 15),
];