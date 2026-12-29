import { defaultSound, sounds, type SoundId } from '../sounds';
import type { ActiveTimer, SavedTimer } from '../timers/model';
import { defaultTimers } from '../timers/timers';
import { defaultTheme, themes, type ThemeId } from '../themes';

const SAVED_KEY = 'timers:saved';
const ACTIVE_KEY = 'timers:active';
const THEME_KEY = 'timers:theme';

/** All but the sound, which `withSound` takes care of. */
function isTimer(value: unknown): value is SavedTimer {
  if (typeof value !== 'object' || value === null) return false;
  const { id, name, seconds } = value as Record<string, unknown>;
  return (
    typeof id === 'string' &&
    typeof name === 'string' &&
    Number.isInteger(seconds) &&
    (seconds as number) > 0
  );
}

function isActiveTimer(value: unknown): value is ActiveTimer {
  if (!isTimer(value)) return false;
  const { status, endAt, remainingMs } = value as unknown as Record<
    string,
    unknown
  >;
  return status === 'paused'
    ? Number.isFinite(remainingMs)
    : (status === 'running' || status === 'done') && Number.isFinite(endAt);
}

const isSoundId = (value: unknown): value is SoundId =>
  sounds.some((sound) => sound.id === value);

/** Timers stored before there was a choice, or with a sound that is gone, get the default. */
const withSound = <T extends SavedTimer | ActiveTimer>(timer: T): T =>
  isSoundId(timer.soundId) ? timer : { ...timer, soundId: defaultSound.id };

const isThemeId = (value: unknown): value is ThemeId =>
  themes.some((theme) => theme.id === value);

const isListOf =
  <T>(isItem: (value: unknown) => value is T) =>
  (value: unknown): value is T[] =>
    Array.isArray(value) && value.every(isItem);

function read<T>(key: string, isValid: (value: unknown) => value is T) {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (isValid(value)) return value;
  } catch {
    // Storage is blocked, or the data isn't JSON.
  }
  return undefined;
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Blocked or full: the app carries on in memory.
  }
}

export const loadSaved = () =>
  read(SAVED_KEY, isListOf(isTimer))?.map(withSound) ?? defaultTimers;
export const storeSaved = (timers: SavedTimer[]) => write(SAVED_KEY, timers);

export const loadActive = () =>
  read(ACTIVE_KEY, isListOf(isActiveTimer))?.map(withSound) ?? [];
export const storeActive = (timers: ActiveTimer[]) => write(ACTIVE_KEY, timers);

export const loadThemeId = () => read(THEME_KEY, isThemeId) ?? defaultTheme.id;
export const storeThemeId = (id: ThemeId) => write(THEME_KEY, id);
