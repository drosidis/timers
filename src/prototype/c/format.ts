const two = (n: number) => String(n).padStart(2, '0');

export function parts(sec: number): [string, string] {
  if (sec < 60) return [String(sec), 's'];
  if (sec < 3600) return [sec % 60 ? `${Math.floor(sec / 60)}:${two(sec % 60)}` : String(sec / 60), 'min'];
  const min = Math.round((sec % 3600) / 60);
  return [min ? `${Math.floor(sec / 3600)}:${two(min)}` : String(sec / 3600), 'h'];
}

export const label = (sec: number) => parts(sec).join(' ');

export function countdown(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h ? `${h}:${two(m)}:${two(sec % 60)}` : `${m}:${two(sec % 60)}`;
}

export const clock = (at: number) => `${two(new Date(at).getHours())}:${two(new Date(at).getMinutes())}`;

export function when(at: number) {
  const midnight = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(Date.now()) - midnight(at)) / 86_400_000);
  const day =
    days === 0
      ? 'today'
      : days === 1
        ? 'yesterday'
        : days < 7
          ? new Date(at).toLocaleDateString('en-GB', { weekday: 'short' })
          : new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `${day} ${clock(at)}`;
}
