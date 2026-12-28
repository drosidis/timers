# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A single-page count-down timer app: start a timer for a set time or with one click from a saved list, and hear a short, discreet sound at zero. It must work offline, install on Android as a PWA, and be comfortable to look at in the dark. Only the empty app shell exists so far.

## Common commands

- `npm run dev`: dev server at http://localhost:5173/timers/ (no service worker)
- `npm run build` then `npm run preview`: production build with the service worker, to check offline use and installing
- `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`: the checks; CI also runs the build
- `npm run format`: fix formatting
- `npx vitest run src/App.test.tsx`: one test file; add `-t "<name>"` for one test

## Architecture

- **Static and offline:** no backend. `vite-plugin-pwa` in `vite.config.ts` generates the manifest and a service worker that precaches the build. Bundle every asset (sounds, fonts), never load one from another site; a new file type must be added to `globPatterns`.
- **Base path:** the app is served under `/timers/`. In code, import assets or use `import.meta.env.BASE_URL`; never hard-code a path from `/`.
- **Theme:** dark only. Colours and spacing are CSS variables in `src/styles/theme.css`; use them instead of literal values. Keep everything dim and warm: no bright white, no blue, no flashes.
- **Timing (ADR-0001):** browsers throttle background pages, so work out the remaining time from a stored end time, never by counting ticks. Keep timer logic apart from React and browser APIs.
- **Storage (ADR-0002):** `localStorage`, with keys prefixed `timers:` because the domain is shared with other pages.
- **Icons:** the PNGs in `public/` are generated from `public/icon.svg` with `npx @vite-pwa/assets-generator` (settings in `pwa-assets.config.js`).
- **Deployment:** `.github/workflows/ci.yml` checks every pull request, and deploys `main` to GitHub Pages when the checks pass.

## Workflow skills

Settings for the `flow` plugin (https://github.com/drosidis/skills#project-settings).

- **Main branch:** `main`
- **Decision records:** ADRs in `docs/decisions/`, cited as `ADR-NNNN`; a changed decision gets a new ADR superseding the old one
- **Checks:** see Common commands
- **Prototype setup:** `PROTOTYPES.md`
