/*
 * Where it lives: the presets are a constant in the code (e.g. src/themes.ts),
 * so a new release can add or retune them. Only the user's choice is stored, in
 * localStorage under `timers:settings`, next to `timers:saved` (ADR-0002).
 * What writes it: the settings screen, on each tap on a theme. There is no Save.
 */

export type ThemeId = 'ember' | 'darkroom' | 'moss' | 'lagoon' | 'dusk' | 'ash';

export type Theme = {
  id: ThemeId;
  name: string;
  /** The three core colours, as #rrggbb. The rest is derived in CSS. */
  bg: string;
  text: string;
  accent: string;
};

/**
 * An object, so that later settings can be added beside the theme.
 * Missing, or an id that no longer exists: the default theme.
 */
export type Settings = {
  themeId: ThemeId;
};
