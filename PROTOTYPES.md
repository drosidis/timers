# Prototype setup

Written by `/setup-prototype` and read by `/prototype`: how throwaway prototypes work in this project.

## Prototype area

- Folder: `src/prototype/`, with its entry component in `src/prototype/index.tsx` (default export).
- Mounted in `src/main.tsx`, the only file changed outside the folder. The app has no router and no login, so the mount is a check on the path: when `location.pathname` is `/timers/prototype` or below (build it from `import.meta.env.BASE_URL`), render the prototype entry instead of `<App />`.
- Load the entry with `React.lazy` and a dynamic `import()`, inside `<Suspense>`.

## Variant routing

- An app with routes: `/prototype/<letter>` for each variant, under the base path `/timers/`. `/prototype` shows the first variant in the list.
- There is no router library, and none is needed: the entry reads the letter from `location.pathname`. Links between variants are plain `<a>` elements that reload the page.
- A reload resets state held in memory, so a variant with several screens switches between them with component state, not links.

## Switcher

- A component in `src/prototype/`, rendered by the entry next to the current variant and fixed to a corner.
- The app is used on a phone: keep the switcher small and collapsible, so that it never covers a variant's controls at 360px wide.

## Model source

- Vite's raw-text import: `import modelSource from './a/model.ts?raw'`.

## Visual style

- `src/styles/theme.css`: colours, spacing, radius and font as CSS variables. Dark only: true black, dim and warm, no bright white, no blue, no flashes.
- `src/styles/global.css`: base styles and `.shell`, the centred column that is the app's shell.
- `src/App.tsx`: the shell's markup, `<main className="shell">`. Each variant renders its own, since the shell isn't a separate component.
- `src/main.tsx` imports both stylesheets, so prototypes get them without importing anything.
- The look is only a starting point: there are no finished screens or shared components to match yet.

## Running the app

- `npm install` once, then `npm run dev`.
- Prototypes: http://localhost:5173/timers/prototype
- On a phone on the same network: `npm run dev -- --host`, then the "Network" address it prints, followed by `prototype`. That address is plain HTTP, so features that need HTTPS (screen wake lock, installing, offline use) don't work there.
- No login.

## Commit hooks

None.

## Render check

`npx vite build`. It proves that every variant compiles and bundles, not that it renders. Don't use `npm run build`: it typechecks first, which prototypes skip.
