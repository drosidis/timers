/** The one sound of the app: a soft note that fades in and out, so it doesn't click. */
const note = {
  type: 'sine',
  frequency: 620,
  peakGain: 0.08,
  fadeInSeconds: 0.03,
  seconds: 0.35,
} as const;

/** Exponential fades can't start or end at zero. */
const SILENT = 0.0001;

let context: AudioContext | undefined;

/** Call in a tap: browsers only allow sound after one. */
export function unlockSound() {
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') context.resume().catch(() => {});
  } catch {
    // No audio on this device: the timers still work.
  }
}

/** Plays the note now or never: a blocked note would sound at the next touch. */
export function playNote() {
  if (context?.state !== 'running') return;
  const start = context.currentTime + 0.02;
  const end = start + note.seconds;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = note.type;
  oscillator.frequency.value = note.frequency;
  gain.gain.setValueAtTime(SILENT, start);
  gain.gain.exponentialRampToValueAtTime(
    note.peakGain,
    start + note.fadeInSeconds,
  );
  gain.gain.exponentialRampToValueAtTime(SILENT, end);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end);
}
