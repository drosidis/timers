import { expect, test } from 'vitest';
import { sounds, type Sound, type Tone } from './sounds';

/** The highest volume that tones starting together can reach. */
function peak({ tones }: Sound): number {
  const byStart = new Map<number, number>();
  for (const { at, peakGain } of tones as readonly Tone[])
    byStart.set(at, (byStart.get(at) ?? 0) + peakGain);
  return Math.max(...byStart.values());
}

test('sounds go from quiet to loud', () => {
  const peaks = sounds.map(peak);
  expect(peaks).toEqual([...peaks].sort((a, b) => a - b));
  expect(new Set(peaks).size).toBe(sounds.length);
});

test('two sounds at once are not distorted', () => {
  for (const sound of sounds) expect(peak(sound)).toBeLessThanOrEqual(0.5);
});

test('every tone has time for its fades', () => {
  for (const tone of sounds.flatMap((sound): readonly Tone[] => sound.tones))
    expect(tone.fadeIn + (tone.hold ?? 0)).toBeLessThan(tone.length);
});
