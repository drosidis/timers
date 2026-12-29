import type { SavedTimer } from './model';

// Delete them all (pencil, then Delete timer) to see the empty state.
export const savedTimers: SavedTimer[] = [
  { id: 's1', name: 'Test', seconds: 10 },
  { id: 's2', name: 'Breathing', seconds: 90 },
  { id: 's3', name: '', seconds: 120 },
  { id: 's4', name: 'Settle the baby', seconds: 300 },
  { id: 's5', name: '', seconds: 600 },
  { id: 's6', name: 'Nap', seconds: 1200 },
  { id: 's7', name: 'Hot water bottle off', seconds: 2700 },
  { id: 's8', name: 'Audiobook', seconds: 5400 },
];
