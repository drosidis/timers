/** A tap this soon after the rows or their buttons changed is a stray one, not a choice. */
export const DOUBLE_TAP_MS = 600;

/** A sound plays only this soon after zero: late at night, no sound is better (ADR-0003). */
export const SOUND_WITHIN_MS = 5_000;

/** A finished timer is removed this long after zero (ADR-0003). */
export const REMOVE_AFTER_MS = 60 * 60 * 1000;

/** Without a touch for this long, everything but the running times fades. */
export const FADE_AFTER_MS = 12_000;

export const MAX_NAME_LENGTH = 40;
