let context: AudioContext | undefined;

/** Call from the tap that starts a timer: browsers only allow sound after a gesture. */
export function unlockSound() {
  context ??= new AudioContext();
  void context.resume();
}

/** One soft, low note, about a third of a second. */
export function playEnd() {
  if (!context) return;
  const ctx = context;
  void ctx.resume().then(() => {
    const at = ctx.currentTime + 0.02;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 523;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.08, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + 0.35);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.37);
  });
}
