import type { Timer } from './model';

export const mockTimers: Timer[] = [
  { id: 't1', seconds: 7 * 60 },
  { id: 't2', seconds: 10 * 60 },
  { id: 't3', seconds: 12 * 60 },
  { id: 't4', seconds: 10 }, // short, to try reaching zero
];
