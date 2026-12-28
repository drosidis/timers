/*
 * Where the data would live: localStorage, key `timers:list` (ADR-0002), in the
 * order added. Written by "Add another", the bin and its Undo, play and stop,
 * and by the app itself when a timer reaches zero.
 * A running timer is a row with an `endAt`; the time left is endAt - now (ADR-0001).
 */
export type Timer = {
  id: string;
  /** What the row shows when idle, and goes back to after stop or zero. */
  seconds: number;
  /** Set while running. Rows are independent, so several can run at once. */
  endAt?: number;
  /** When it last reached zero. Cleared when it is started again. */
  doneAt?: number;
};
