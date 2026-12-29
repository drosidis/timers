# ADR-0004: Themes are three colours, and the default stays dark

Status: accepted, 2026-12-29

## Context

Adds to ADR-0001 and ADR-0003, which assume a nearly black screen. The app had one fixed look, made for the night. It is also used by day, where a brighter or light screen is easier to read.

## Decision

- The user chooses from a fixed list of themes. A theme is three core colours (background, text, accent) and a dark or light scheme; the other colours are mixed from the three in CSS, by the same rules for every theme.
- Everyone starts with Ember, whatever the phone's light or dark setting. It is the app's identity and the safe choice at night, so it stays dark, dim and warm.
- Other themes may be brighter, light or blue. No theme flashes.
- The app's own code applies the chosen theme, just before the first render. `index.html` has no script with its own copy of the colours.
- The status bar and the browser's own parts follow the theme.
- Fading works the same way in every theme.

## Consequences

- A new theme is one entry in a list. No theme can adjust a single mixed colour by hand.
- A light theme keeps a bright screen on while a timer runs, and fading does little there. Light themes are for daytime.
- The launch screen and the app icon stay black: they are fixed when the app is installed.
- Someone with a light theme may see black for a moment at startup. Nobody with a dark theme sees a bright flash.
