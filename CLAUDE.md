# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A single-page count-down timer app: start a timer for a set time or with one click from a saved list, and hear its sound at zero, from a short, discreet note (the default) to a loud alarm. It must work offline, install on Android as a PWA, and, in its default theme, be comfortable to look at in the dark.

## Common commands

- `npm run dev`: dev server at http://localhost:5173/timers/ (no service worker)
- `npm run build` then `npm run preview`: production build with the service worker, to check offline use and installing
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`: the checks; CI also runs the build
- `npm run format`: fix formatting
- `npx vitest run src/App.test.tsx`: one test file; add `-t "<name>"` for one test

## Architecture

- **Static and offline:** no backend. `vite-plugin-pwa` in `vite.config.ts` generates the manifest and a service worker that precaches the build. Bundle every asset (sounds, fonts), never load one from another site; a new file type must be added to `globPatterns`.
- **Base path:** the app is served under `/timers/`. In code, import assets or use `import.meta.env.BASE_URL`; never hard-code a path from `/`.
- **Themes (ADR-0004):** a theme is three core colours in `src/themes.ts`; `src/styles/theme.css` mixes the others from them and holds the spacing. Use its CSS variables instead of literal values. Ember, the default, stays dark, dim and warm: no bright white, no blue. Other themes may be brighter, light or blue. No flashes in any theme.
- **Adding a theme:** add one entry to the list in `src/themes.ts`. `src/themes.test.ts` checks that every theme is readable; change the colours, not the limits, when it fails.
- **Sounds (ADR-0005):** a sound is a list of tones in `src/sounds.ts`, played with Web Audio by `src/device/sound.ts`; there are no audio files. The list goes from quiet to loud, and `advance()` relies on that order. To add a sound, add one entry; `src/sounds.test.ts` checks the order and the volume.
- **Timing (ADR-0001):** browsers throttle background pages, so work out the remaining time from a stored end time, never by counting ticks. Keep timer logic apart from React and browser APIs.
- **Code layout:** `src/timers/` is the plain timer logic (no React or browser APIs; the current time is passed in), with its time limits in `limits.ts`. `src/themes.ts` and `src/sounds.ts` are the lists of themes and sounds, plain data too. `src/device/` holds the browser features: storage, sound, wake lock, fading, applying the theme (`useTheme.ts`) and the address of the Settings page, `#settings` (`useSettingsPage.ts`). `src/useTimers.ts` connects the two to React; `src/App.tsx` and `src/components/` are the screen, with one CSS file per component.
- **When nobody is watching (ADR-0003):** active timers survive a reload, a sound plays only within 5 seconds of zero, finished timers go after 1 hour, and the screen stays on only while a timer runs. Every change to the active timers goes through `advance()`, on load and on each tick alike.
- **Storage (ADR-0002):** `localStorage`, with keys prefixed `timers:` because the domain is shared with other pages: `timers:saved` for the saved list, `timers:active` for running, paused and finished timers, `timers:theme` for the id of the chosen theme (missing or unknown means Ember). A stored timer with a missing or unknown `soundId` gets the default sound. Write on changes, never on ticks, and check the shape when reading.
- **Icons:** the PNGs in `public/` are generated from `public/icon.svg` with `npx @vite-pwa/assets-generator` (settings in `pwa-assets.config.js`).
- **Deployment:** `.github/workflows/ci.yml` checks every pull request, and deploys `main` to GitHub Pages when the checks pass.

## Workflow skills

Settings for the `flow` plugin (https://github.com/drosidis/skills#project-settings).

- **Main branch:** `main`
- **Decision records:** ADRs in `docs/decisions/`, cited as `ADR-NNNN`; a changed decision gets a new ADR superseding the old one
- **Checks:** see Common commands
- **Prototype setup:** `PROTOTYPES.md`
