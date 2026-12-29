/** Three core colours; `theme.css` mixes the others from them. */
type ThemeShape = {
  id: string;
  name: string;
  scheme: 'dark' | 'light';
  background: string;
  text: string;
  accent: string;
};

/** In the order they are offered. The first one is the default. */
export const themes = [
  {
    id: 'ember',
    name: 'Ember',
    scheme: 'dark',
    // Also in theme.css, for the moment before the code runs.
    background: '#000000',
    text: '#b8a48f',
    accent: '#b9793f',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    scheme: 'dark',
    background: '#10151c',
    text: '#d3dae2',
    accent: '#7fb2dc',
  },
  {
    id: 'paper',
    name: 'Paper',
    scheme: 'light',
    background: '#f7f0e3',
    text: '#3a2d21',
    accent: '#a04e1a',
  },
  {
    id: 'daylight',
    name: 'Daylight',
    scheme: 'light',
    background: '#fbfcfd',
    text: '#1d2830',
    accent: '#12708a',
  },
] as const satisfies readonly ThemeShape[];

export type Theme = (typeof themes)[number];
export type ThemeId = Theme['id'];

export const defaultTheme = themes[0];
