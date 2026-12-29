/*
 * The theme in use is never stored: it is worked out from the clock.
 * What is stored is a small plan: one theme for the day and, if wanted, another for the night.
 *
 * Where it lives: localStorage, key `timers:themes`, one ThemePlan as JSON.
 * Who writes it:  only the settings sheet, on each change. The switch at night writes nothing.
 * The presets are constants in the code; the plan holds only their ids.
 */

export type Theme = {
  id: string;
  name: string;
  bg: string;
  text: string;
  accent: string;
};

export type Period = 'day' | 'night';

export type ThemePlan = {
  day: Theme['id'];
  night: {
    /** Off: the day theme is used around the clock. The rest is kept for next time. */
    on: boolean;
    theme: Theme['id'];
    /** Local time, in minutes after midnight. Usually from > until, as the night crosses midnight. */
    from: number;
    until: number;
  };
};

export function periodAt({ night }: ThemePlan, minute: number): Period {
  if (!night.on) return 'day';
  const { from, until } = night;
  const isNight =
    from < until
      ? minute >= from && minute < until
      : minute >= from || minute < until;
  return isNight ? 'night' : 'day';
}

export function themeFor(
  plan: ThemePlan,
  period: Period,
  presets: Theme[],
): Theme {
  const id = period === 'night' ? plan.night.theme : plan.day;
  // A preset that a later version dropped falls back to the default, the first one.
  return presets.find((theme) => theme.id === id) ?? presets[0];
}
