const two = (n: number) => String(n).padStart(2, '0');

export const MAX_DIGITS = 6;

/** 305 -> "5:05", 3600 -> "1:00:00" */
export function clock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** Adds a key to the digits; ignored when they would no longer fit. */
export function pressKey(digits: string, key: string): string {
  const next = (digits + key).replace(/^0+/, '');
  return next.length <= MAX_DIGITS ? next : digits;
}

/** Keypad digits fill from the right, as hhmmss: "500" -> 5 min, "90" -> 90 s */
export function digitsToSeconds(digits: string): number {
  const d = digits.padStart(MAX_DIGITS, '0');
  return (
    Number(d.slice(0, 2)) * 3600 +
    Number(d.slice(2, 4)) * 60 +
    Number(d.slice(4))
  );
}

/** Each part stops at 99, so that even "999999" (100:40:39) fits six digits again. */
export function secondsToDigits(seconds: number): string {
  const h = Math.min(99, Math.floor(seconds / 3600));
  const m = Math.min(99, Math.floor((seconds - h * 3600) / 60));
  const s = seconds - h * 3600 - m * 60;
  return `${two(h)}${two(m)}${two(s)}`.replace(/^0+/, '');
}
