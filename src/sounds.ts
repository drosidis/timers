/** One oscillator with its own volume curve; times are in seconds. */
export type Tone = {
  type: 'sine' | 'triangle' | 'square';
  frequency: number;
  /** When it starts, counted from the start of the sound. */
  at: number;
  peakGain: number;
  fadeIn: number;
  /** How long it stays at its peak before fading out; without it, it fades at once. */
  hold?: number;
  /** The whole length, fades included. */
  length: number;
};

type SoundShape = { id: string; name: string; tones: readonly Tone[] };

function repeated(tones: Tone[], times: number, every: number): Tone[] {
  return Array.from({ length: times }, (_, i) =>
    tones.map((tone) => ({ ...tone, at: tone.at + i * every })),
  ).flat();
}

/** From quiet to loud, which is also how they are offered. The first one is the default. */
export const sounds = [
  {
    id: 'note',
    name: 'Note',
    tones: [
      {
        type: 'sine',
        frequency: 620,
        at: 0,
        peakGain: 0.08,
        fadeIn: 0.03,
        length: 0.35,
      },
    ],
  },
  {
    id: 'chime',
    name: 'Chime',
    tones: [
      {
        type: 'sine',
        frequency: 660,
        at: 0,
        peakGain: 0.16,
        fadeIn: 0.02,
        length: 0.9,
      },
      {
        type: 'sine',
        frequency: 880,
        at: 0.3,
        peakGain: 0.16,
        fadeIn: 0.02,
        length: 1.2,
      },
    ],
  },
  {
    id: 'bowl',
    name: 'Bowl',
    // The overtones of a bowl are not whole multiples of its lowest tone.
    tones: [
      {
        type: 'sine',
        frequency: 330,
        at: 0,
        peakGain: 0.2,
        fadeIn: 0.03,
        length: 4,
      },
      {
        type: 'sine',
        frequency: 894,
        at: 0,
        peakGain: 0.08,
        fadeIn: 0.02,
        length: 3,
      },
      {
        type: 'sine',
        frequency: 1716,
        at: 0,
        peakGain: 0.03,
        fadeIn: 0.02,
        length: 1.5,
      },
    ],
  },
  {
    id: 'bell',
    name: 'Bell',
    tones: repeated(
      [
        {
          type: 'triangle',
          frequency: 880,
          at: 0,
          peakGain: 0.28,
          fadeIn: 0.005,
          length: 2,
        },
        {
          type: 'sine',
          frequency: 2429,
          at: 0,
          peakGain: 0.12,
          fadeIn: 0.005,
          length: 1.2,
        },
      ],
      4,
      1.1,
    ),
  },
  {
    id: 'alarm',
    name: 'Alarm',
    // Three beeps and a pause, for 8 seconds.
    tones: repeated(
      repeated(
        [
          {
            type: 'square',
            frequency: 988,
            at: 0,
            peakGain: 0.45,
            fadeIn: 0.005,
            hold: 0.1,
            length: 0.14,
          },
        ],
        3,
        0.2,
      ),
      8,
      1,
    ),
  },
] as const satisfies readonly SoundShape[];

export type Sound = (typeof sounds)[number];
export type SoundId = Sound['id'];

export const defaultSound = sounds[0];

/** Where a sound stands from quiet (0) to loud. */
export const loudness = (id: SoundId): number =>
  sounds.findIndex((sound) => sound.id === id);
