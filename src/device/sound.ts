import { sounds, type SoundId, type Tone } from '../sounds';

/** Exponential fades can't start or end at zero. */
const SILENT = 0.0001;

/** Cutting a tone off at once would click. */
const STOP_SECONDS = 0.05;

/** The key of the sound that is played when choosing one. */
const PREVIEW = 'preview';

let context: AudioContext | undefined;

/** How to stop each sound that is playing, by the key it was started with. */
const playing = new Map<string, () => void>();

/** Call in a tap: browsers only allow sound after one. */
export async function unlockSound() {
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') await context.resume();
  } catch {
    // No audio on this device: the timers still work.
  }
}

function playTone(
  context: AudioContext,
  tone: Tone,
  soundStart: number,
  output: AudioNode,
): OscillatorNode {
  const start = soundStart + tone.at;
  const peakAt = start + tone.fadeIn;
  const end = start + tone.length;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = tone.type;
  oscillator.frequency.value = tone.frequency;
  gain.gain.setValueAtTime(SILENT, start);
  gain.gain.exponentialRampToValueAtTime(tone.peakGain, peakAt);
  if (tone.hold) gain.gain.setValueAtTime(tone.peakGain, peakAt + tone.hold);
  gain.gain.exponentialRampToValueAtTime(SILENT, end);
  oscillator.connect(gain).connect(output);
  oscillator.start(start);
  oscillator.stop(end);
  return oscillator;
}

/**
 * Plays a sound now or never: a blocked one would sound at the next touch.
 * The key, such as the timer's id, is what `stopSound` takes.
 */
export function playSound(id: SoundId, key: string) {
  stopSound(key);
  const sound = sounds.find((sound) => sound.id === id);
  if (!sound || context?.state !== 'running') return;
  const audio = context;
  const output = audio.createGain();
  output.connect(audio.destination);
  const start = audio.currentTime + 0.02;
  const oscillators = sound.tones.map((tone) =>
    playTone(audio, tone, start, output),
  );

  const stop = () => {
    const end = audio.currentTime + STOP_SECONDS;
    output.gain.setValueAtTime(1, audio.currentTime);
    output.gain.linearRampToValueAtTime(0, end);
    for (const oscillator of oscillators) oscillator.stop(end);
  };
  playing.set(key, stop);

  let left = oscillators.length;
  for (const oscillator of oscillators) {
    oscillator.onended = () => {
      left -= 1;
      if (left > 0) return;
      output.disconnect();
      // The key may be in use again by a newer sound.
      if (playing.get(key) === stop) playing.delete(key);
    };
  }
}

/** Does nothing when the sound has already ended. */
export function stopSound(key: string) {
  playing.get(key)?.();
  playing.delete(key);
}

/** Call in a tap, which may be the first one: then audio needs a moment to start. */
export async function previewSound(id: SoundId) {
  await unlockSound();
  playSound(id, PREVIEW);
}

export const stopPreview = () => stopSound(PREVIEW);
