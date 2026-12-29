import { expect, test } from 'vitest';
import css from './styles/theme.css?raw';
import { defaultTheme, themes, type Theme } from './themes';

type Rgb = [number, number, number];

const toRgb = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)) as Rgb;

/** A colour that theme.css mixes from the text and the background. */
function mixed(name: string, theme: Theme): Rgb {
  const percentage = new RegExp(
    `${name}:\\s*color-mix\\(\\s*in srgb,\\s*var\\(--color-text\\) (\\d+)%,\\s*var\\(--color-bg\\)\\s*\\)`,
  ).exec(css)?.[1];
  if (!percentage) throw new Error(`${name} is not a mix in theme.css`);
  const share = Number(percentage) / 100;
  const background = toRgb(theme.background);
  return toRgb(theme.text).map(
    (channel, i) => channel * share + background[i]! * (1 - share),
  ) as Rgb;
}

/** Relative luminance and contrast ratio as WCAG 2 defines them. */
function luminance(color: Rgb): number {
  const [r, g, b] = color.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

test.each(themes)('$name is readable on the page and on the rows', (theme) => {
  const text = toRgb(theme.text);
  const muted = mixed('--color-text-muted', theme);
  const accent = toRgb(theme.accent);
  for (const behind of [
    toRgb(theme.background),
    mixed('--color-surface', theme),
  ]) {
    expect(contrast(text, behind)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(muted, behind)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(accent, behind)).toBeGreaterThanOrEqual(3);
  }
});

test('theme.css starts with the colours of the default theme', () => {
  const core = (name: string) =>
    new RegExp(`${name}:\\s*(#[0-9a-f]{6});`).exec(css)?.[1];
  expect(core('--color-bg')).toBe(defaultTheme.background);
  expect(core('--color-text')).toBe(defaultTheme.text);
  expect(core('--color-accent')).toBe(defaultTheme.accent);
});
