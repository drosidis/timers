# ADR-0003: What happens to a timer when the app isn't watching

Status: accepted, 2026-12-29

## Context

Adds to ADR-0001. The app can be closed, reloaded or frozen by Android while a timer runs, so it may only notice that a timer ended long after it did. It is used at night, next to people who sleep.

## Decision

- Running, paused and finished timers are stored on the device and survive a reload. A running timer keeps only its end time.
- The note plays only if the app notices within 5 seconds of zero. A late sound at night is worse than none.
- A finished timer stays on screen, counting past zero, and is removed 1 hour after zero. One that ended longer ago than that is gone when the app is reopened.
- The screen is kept on only while at least one timer is running, whatever its length. Paused and finished timers let it sleep.

## Consequences

- A timer that ends while the app is closed or frozen is usually silent: the row says "Time's up" when the app is opened again.
- The same rules apply on load and on every tick, so there is one function for both.
- A paused timer stays until it is cancelled, however old it is.
- A long timer keeps the screen on for its whole length, which uses battery; the screen is nearly black and fades.
