import { useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { label } from './format';

const MIN = 60;
// Evenly spaced stops: fine steps for short times, coarse ones for long times.
const STOPS = [
  10, 20, 30, 45, 1 * MIN, 90, 2 * MIN, 150, 3 * MIN, 4 * MIN, 5 * MIN, 6 * MIN, 7 * MIN, 8 * MIN, 9 * MIN,
  10 * MIN, 12 * MIN, 15 * MIN, 20 * MIN, 25 * MIN, 30 * MIN, 40 * MIN, 50 * MIN, 60 * MIN, 90 * MIN, 120 * MIN,
];
const LABELLED = [60, 300, 600, 1800, 3600];
const MAX = STOPS[STOPS.length - 1];

function position(sec: number) {
  const next = STOPS.findIndex((s) => s >= sec);
  if (next <= 0) return next === 0 ? 0 : 1;
  const from = STOPS[next - 1];
  return (next - 1 + (sec - from) / (STOPS[next] - from)) / (STOPS.length - 1);
}

export function nudge(sec: number, direction: 1 | -1) {
  const from = direction === 1 ? sec : sec - 1;
  const step = from < 60 ? 10 : from < 180 ? 30 : from < 3600 ? 60 : 300;
  const next = direction === 1 ? (Math.floor(sec / step) + 1) * step : (Math.ceil(sec / step) - 1) * step;
  return Math.min(MAX, Math.max(10, next));
}

type Props = { value: number; onChange: (sec: number) => void; uses: Map<number, number> };

/** A ruler with worn marks: the more often a time was used, the taller its mark. */
export function Ruler({ value, onChange, uses }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const most = Math.max(1, ...uses.values());
  const targets = [...new Set([...STOPS, ...uses.keys()])];

  function pick(event: PointerEvent) {
    const box = track.current!.getBoundingClientRect();
    const at = (event.clientX - box.left) / box.width;
    const nearest = targets.reduce((a, b) =>
      Math.abs(position(b) - at) < Math.abs(position(a) - at) ? b : a,
    );
    if (nearest !== value) onChange(nearest);
  }

  function onKeyDown(event: KeyboardEvent) {
    const up = event.key === 'ArrowRight' || event.key === 'ArrowUp';
    const down = event.key === 'ArrowLeft' || event.key === 'ArrowDown';
    if (!up && !down) return;
    event.preventDefault();
    onChange(nudge(value, up ? 1 : -1));
  }

  return (
    <div
      className="c-ruler"
      role="slider"
      tabIndex={0}
      aria-label="Time"
      aria-valuemin={10}
      aria-valuemax={MAX}
      aria-valuenow={value}
      aria-valuetext={label(value)}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pick(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) pick(e);
      }}
    >
      <div className="c-track" ref={track}>
        {STOPS.map((s) => (
          <i key={s} className="c-tick" style={{ left: `${position(s) * 100}%` }} />
        ))}
        {[...uses].map(([s, n]) => (
          <i
            key={`used-${s}`}
            className="c-tick c-worn"
            style={{ left: `${position(s) * 100}%`, height: 12 + 22 * Math.sqrt(n / most) }}
          />
        ))}
        {LABELLED.map((s) => (
          <span key={`label-${s}`} className="c-tick-label" style={{ left: `${position(s) * 100}%` }}>
            {s === 3600 ? '1 h' : s / 60}
          </span>
        ))}
        <b className="c-thumb" style={{ left: `${position(value) * 100}%` }} />
      </div>
    </div>
  );
}
