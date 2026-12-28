let audio: AudioContext | undefined;

/** Call inside a tap: browsers only allow sound that a tap unlocked. */
export function unlockSound() {
  audio ??= new AudioContext();
  void audio.resume();
}

/** One soft, low-volume note that fades out within half a second. */
export async function playSound() {
  if (!audio) return;
  await audio.resume();
  const start = audio.currentTime + 0.03;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.frequency.value = 620;
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(0.09, start + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
  tone.connect(volume).connect(audio.destination);
  tone.start(start);
  tone.stop(start + 0.5);
}

/** Keeps the screen on until the returned function is called. Needs HTTPS or localhost. */
export function keepScreenOn() {
  let released = false;
  let lock: WakeLockSentinel | undefined;

  const request = async () => {
    if (document.visibilityState !== 'visible') return;
    try {
      const next = await navigator.wakeLock?.request('screen');
      if (released) void next?.release();
      else lock = next;
    } catch {
      // Refused (e.g. low battery): the count-down still works.
    }
  };

  void request();
  // The browser drops the lock when the page is hidden.
  document.addEventListener('visibilitychange', request);
  return () => {
    released = true;
    document.removeEventListener('visibilitychange', request);
    void lock?.release();
  };
}