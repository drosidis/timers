import type { Marks, Run } from './model';

const now = Date.now();

function run(daysAgo: number, hour: number, minute: number, durationSec: number, stoppedAfterSec?: number): Run {
  const at = new Date(now);
  at.setDate(at.getDate() - daysAgo);
  at.setHours(hour, minute, 0, 0);
  return {
    id: `${daysAgo}-${hour}-${minute}-${durationSec}`,
    durationSec,
    startedAt: at.getTime(),
    stoppedAfterSec,
  };
}

function build(): Run[] {
  const runs: Run[] = [];
  for (let d = 0; d < 35; d++) {
    const m = (d * 17) % 50;
    // Nights
    if (d % 4 !== 3) runs.push(run(d, 23, m, 300, d % 9 === 5 ? 140 : undefined));
    if (d % 2 === 1) runs.push(run(d, 2, m, 120));
    if (d % 3 === 0) runs.push(run(d, 22, m, 600));
    if (d % 6 === 2) runs.push(run(d, 21, m, 1200));
    // Days
    if (d % 2 === 0) runs.push(run(d, 8, m, 240));
    if (d % 3 === 1) runs.push(run(d, 12, m, 180));
    if (d % 5 === 1) runs.push(run(d, 18, m, 720));
    if (d % 4 === 1) runs.push(run(d, 15, m, 1500));
  }
  runs.push(
    // The very short one, for reaching zero quickly while testing
    run(1, 22, 55, 10),
    run(2, 22, 56, 10),
    run(3, 22, 57, 10),
    run(4, 23, 58, 10),
    run(1, 14, 1, 10),
    run(2, 14, 2, 10),
    run(3, 14, 3, 10),
    // One-offs
    run(3, 1, 12, 360),
    run(17, 0, 40, 360),
    run(5, 22, 5, 1800),
    run(12, 22, 8, 1800),
    run(9, 19, 30, 90),
    run(20, 11, 0, 2700),
    run(28, 16, 0, 5400),
    run(23, 17, 10, 450),
    // Wrong taps: stopped within seconds, so not learned from
    run(1, 23, 59, 1200, 3),
    run(2, 1, 30, 600, 4),
  );
  return runs.filter((r) => r.startedAt + r.durationSec * 1000 < now).sort((a, b) => a.startedAt - b.startedAt);
}

export const mockRuns = build();

export const mockMarks: Marks = { 600: { pinnedAt: now - 9 * 86_400_000 } };
