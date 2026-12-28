# ADR-0001: Installable web app first, native shell later if needed

Status: accepted, 2026-12-28

## Context

The app should install on an Android phone, work offline and play a sound when a timer ends. Android can freeze web pages that are in the background or behind a locked screen, so a web app can't guarantee a sound on time there. Wrapping the web app as an APK has the same limit; a native shell (Capacitor) can use real Android alarms.

## Decision

Build a PWA: a manifest and a service worker that precaches the whole app. While a timer runs, keep the screen awake with the Screen Wake Lock API, on a nearly black display.

## Consequences

- One codebase, installed from Chrome, with no store or Android tooling.
- A timer that ends while the phone is locked, or while another app is in front, may sound late or not at all. The UI should not promise otherwise.
- Keep the timer logic separate from the UI and browser APIs, so that a native shell could reuse it.
- If timers must work on a locked phone, add Capacitor in a new decision record.
