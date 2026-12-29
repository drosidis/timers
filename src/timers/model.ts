import type { SoundId } from '../sounds';

export type SavedTimer = {
  id: string;
  /** Optional: '' shows the duration alone. */
  name: string;
  seconds: number;
  soundId: SoundId;
};

type ActiveBase = {
  id: string;
  /** Copied from the saved timer, so editing that one doesn't touch a running one. */
  name: string;
  /** What reset and repeat go back to. */
  seconds: number;
  soundId: SoundId;
};

/** While running, only the end time is kept: the time left is worked out from it (ADR-0001). */
export type ActiveTimer = ActiveBase &
  (
    | { status: 'running'; endAt: number }
    | { status: 'paused'; remainingMs: number }
    | { status: 'done'; endAt: number }
  );
