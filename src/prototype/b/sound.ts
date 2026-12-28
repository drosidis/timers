let ctx: AudioContext | undefined;

/** Call in a tap: browsers only allow sound after one. */
export function unlockSound() {
  ctx ??= new AudioContext();
  if (ctx.state !== 'running') void ctx.resume();
}

/** One soft note, about a third of a second. */
export function chime() {
  if (!ctx) return;
  if (ctx.state !== 'running') void ctx.resume();
  const t = ctx.currentTime + 0.02;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 620;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.08, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.4);
}
