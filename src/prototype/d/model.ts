/*
 * Where it lives:
 * - The presets are a constant in the code (e.g. src/themes.ts), not user data.
 * - Only the chosen id is stored: localStorage `timers:theme`, a plain JSON string,
 *   e.g. "paper". It is written when a theme is tapped, and by nothing else.
 *
 * Reading: a missing or unknown id (a preset removed later) means the first preset.
 * Because only the id is stored, improving a preset's colours reaches everyone who uses it.
 */

export type ThemeId = 'ember' | 'midnight' | 'paper' | 'daylight';

export type Theme = {
  id: ThemeId;
  name: string;
  /** Becomes `color-scheme`, so that the browser's own parts (scrollbars, inputs) match. */
  scheme: 'dark' | 'light';
  /** Become --color-bg, --color-text and --color-accent; CSS mixes the rest from them. */
  bg: string;
  text: string;
  accent: string;
};
