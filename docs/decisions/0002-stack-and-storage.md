# ADR-0002: React, TypeScript and Vite, with data on the device

Status: accepted, 2026-12-28

## Context

A small single-page app, hosted as static files on GitHub Pages, for one person on their own device.

## Decision

React, TypeScript and Vite. Plain CSS with variables for the theme, and no UI library. Saved timers live in `localStorage`. No backend, accounts or sync.

## Consequences

- Saved timers don't move between devices, and clearing the browser's site data deletes them.
- The app is served from `www.drosidis.com/timers/`, so it shares its `localStorage` with everything else on that domain: prefix every key with `timers:`.
- TypeScript stays on 6.0 until `typescript-eslint` supports 7.
