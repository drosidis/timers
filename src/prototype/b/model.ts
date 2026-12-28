/*
 * Where the data would live:
 * - SavedTimer[]: localStorage, key `timers:saved` (ADR-0002). Written by the
 *   editor sheet: add, edit, delete, undo a delete.
 * - ActiveTimer[]: localStorage, key `timers:active`, so a reload doesn't lose a
 *   running count-down. Written by start, pause, resume, +1:00, reset, dismiss,
 *   and by the app itself when a timer reaches zero. Several can exist at once.
 * The remaining time is never stored while running: it is endAt - now (ADR-0001).
 */

export type SavedTimer = {
  id: string;
  /** Optional: '' shows the duration alone. */
  name: string;
  seconds: number;
};

type ActiveBase = {
  id: string;
  /** Copied from the saved timer, so editing that one doesn't touch a running one. */
  name: string;
  /** What reset and repeat go back to. */
  seconds: number;
  /** Full length of the ring: `seconds` plus any minutes added. */
  totalMs: number;
};

export type ActiveTimer = ActiveBase &
  (
    | { status: 'running'; endAt: number }
    | { status: 'paused'; remainingMs: number }
    | { status: 'done'; endAt: number }
  );
