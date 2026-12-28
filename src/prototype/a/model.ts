// Where the data lives: one localStorage key, `timers:saved`, holding a plain
// array of numbers, e.g. [120,300,600]. Only the Save / Remove button writes it.
// Everything else is in memory and gone on reload.

/** A length of time in seconds. It is also the timer's identity and its label. */
export type Seconds = number;

/** Stored. Unique, kept sorted from short to long. No names, ids or order field. */
export type Saved = Seconds[];

/**
 * In memory. When the running count-down reaches zero (epoch ms), or null when
 * nothing runs. "Finished" is not stored: it is simply `endsAt <= now`.
 */
export type EndsAt = number | null;