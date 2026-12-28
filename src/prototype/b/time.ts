const two = (n: number) => String(n).padStart(2, '0');

/** 305 -> "5:05", 3600 -> "1:00:00" */
export function clock(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** The short form for a round button: 300 -> 5 min, 90 -> 1:30 min, 5400 -> 1:30 hr */
export function short(seconds: number): { value: string; unit: string } {
  if (seconds < 60) return { value: String(seconds), unit: 'sec' };
  if (seconds < 3600)
    return { value: seconds % 60 ? clock(seconds) : String(seconds / 60), unit: 'min' };
  if (seconds % 60) return { value: clock(seconds), unit: 'hr' };
  const h = Math.floor(seconds / 3600);
  const m = (seconds % 3600) / 60;
  return { value: m ? `${h}:${two(m)}` : String(h), unit: 'hr' };
}

/** Keypad digits fill from the right, as hhmmss: "500" -> 5 min */
export function digitsToSeconds(digits: string) {
  const d = digits.padStart(6, '0');
  return Number(d.slice(0, 2)) * 3600 + Number(d.slice(2, 4)) * 60 + Number(d.slice(4));
}

export function secondsToDigits(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${two(h)}${two(m)}${two(seconds % 60)}`.replace(/^0+/, '');
}
