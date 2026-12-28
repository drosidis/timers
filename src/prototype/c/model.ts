// Variant C: the app stores what was run, never a list of saved timers.
//
// Where it lives: localStorage, two keys.
//   timers:runs   Run[], appended by every start, patched once by Stop. Trimmed to the last ~200.
//   timers:marks  Marks, written only by Pin / Forget in the history view.
// The one-tap buttons are never stored: `deriveRows` works them out from those two.

export type Run = {
  id: string;
  durationSec: number;
  startedAt: number; // epoch ms; the end time is startedAt + durationSec
  stoppedAfterSec?: number; // absent when it ran to zero
};

/** The only thing the user manages by hand, keyed by duration in seconds. */
export type Marks = Record<number, { pinnedAt?: number; forgottenAt?: number }>;

export type DayPart = 'night' | 'day';

/** Derived. A button on the home screen. */
export type Tile = { durationSec: number; source: 'learned' | 'pinned' | 'starter' };

/** Derived. One row per length band, always the same four in the same order. */
export type Row = { band: Band; main?: Tile; side?: Tile };

export type Band = { label: string; maxSec: number; starterSec: number };

// Position means length: history decides which duration a row offers, never where the row is.
export const BANDS: Band[] = [
  { label: 'Up to 3 min', maxSec: 209, starterSec: 120 },
  { label: '4 to 7 min', maxSec: 450, starterSec: 300 },
  { label: '8 to 15 min', maxSec: 900, starterSec: 600 },
  { label: 'Over 15 min', maxSec: Infinity, starterSec: 1800 },
];

export const MISTAP_SEC = 10; // stopped sooner than this: a wrong tap, not learned from
const HALF_LIFE_DAYS = 14;
const OTHER_PART_WEIGHT = 0.3; // a day-time run says little about the night, and vice versa
const TAKEOVER = 1.25; // a challenger must be clearly ahead, so near-ties don't keep swapping
const MIN_SCORE = 0.1;
const DAY_MS = 86_400_000;

export const bandIndex = (sec: number) => BANDS.findIndex((b) => sec <= b.maxSec);

export function dayPart(at: number): DayPart {
  const hour = new Date(at).getHours();
  return hour >= 21 || hour < 7 ? 'night' : 'day';
}

export function counts(run: Run, marks: Marks) {
  const mistap = run.stoppedAfterSec !== undefined && run.stoppedAfterSec < MISTAP_SEC;
  return !mistap && run.startedAt > (marks[run.durationSec]?.forgottenAt ?? 0);
}

function scoresAt(runs: Run[], at: number, part: DayPart) {
  const scores = new Map<number, number>();
  for (const run of runs) {
    if (run.startedAt > at) continue;
    const age = (at - run.startedAt) / DAY_MS;
    const weight =
      Math.pow(0.5, age / HALF_LIFE_DAYS) * (dayPart(run.startedAt) === part ? 1 : OTHER_PART_WEIGHT);
    scores.set(run.durationSec, (scores.get(run.durationSec) ?? 0) + weight);
  }
  return scores;
}

/** Replays the runs in order, so the holder of a button keeps it until clearly beaten. */
function holder(runs: Run[], now: number, part: DayPart): number | undefined {
  let current: number | undefined;
  let score = 0;
  for (const at of [...runs.map((r) => r.startedAt), now]) {
    const scores = scoresAt(runs, at, part);
    score = current === undefined ? 0 : (scores.get(current) ?? 0);
    for (const [sec, s] of scores) {
      if (current === undefined || s > score * TAKEOVER) {
        current = sec;
        score = s;
      }
    }
  }
  return score >= MIN_SCORE ? current : undefined;
}

export function pinsInBand(marks: Marks, index: number) {
  return Object.entries(marks)
    .filter(([sec, m]) => m.pinnedAt !== undefined && bandIndex(Number(sec)) === index)
    .sort((a, b) => a[1].pinnedAt! - b[1].pinnedAt!)
    .map(([sec]) => Number(sec));
}

export function deriveRows(allRuns: Run[], marks: Marks, now: number, part: DayPart): Row[] {
  const usable = allRuns.filter((r) => counts(r, marks)).sort((a, b) => a.startedAt - b.startedAt);
  return BANDS.map((band, index) => {
    const tiles: Tile[] = pinsInBand(marks, index)
      .slice(0, 2)
      .map((durationSec) => ({ durationSec, source: 'pinned' }));
    while (tiles.length < 2) {
      const next = holder(
        usable.filter(
          (r) =>
            bandIndex(r.durationSec) === index &&
            !tiles.some((t) => t.durationSec === r.durationSec),
        ),
        now,
        part,
      );
      if (next === undefined) break;
      tiles.push({ durationSec: next, source: 'learned' });
    }
    if (tiles.length === 0 && !marks[band.starterSec]?.forgottenAt) {
      tiles.push({ durationSec: band.starterSec, source: 'starter' });
    }
    return { band, main: tiles[0], side: tiles[1] };
  });
}
