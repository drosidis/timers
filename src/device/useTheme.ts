import { useState } from 'react';
import { defaultTheme, themes, type ThemeId } from '../themes';
import { loadThemeId, storeThemeId } from './storage';

/** Recolours the page and, on a phone, the status bar. */
export function applyTheme(id: ThemeId) {
  const theme = themes.find((theme) => theme.id === id) ?? defaultTheme;
  const { style, dataset } = document.documentElement;
  style.setProperty('--color-bg', theme.background);
  style.setProperty('--color-text', theme.text);
  style.setProperty('--color-accent', theme.accent);
  // theme.css sets `color-scheme` from this.
  dataset.scheme = theme.scheme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme.background);
}

/** The chosen theme. `main.tsx` has already applied the stored one. */
export function useTheme() {
  const [themeId, setThemeId] = useState(loadThemeId);

  function chooseTheme(id: ThemeId) {
    setThemeId(id);
    applyTheme(id);
    storeThemeId(id);
  }

  return { themeId, chooseTheme };
}
