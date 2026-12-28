import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const ITEM = 48; // px, same as .d-wheel button in d.css
const two = (n: number) => String(n).padStart(2, '0');
const MINUTES = Array.from({ length: 100 }, (_, i) => i);
const SECONDS = Array.from({ length: 12 }, (_, i) => i * 5);

type WheelProps = {
  label: string;
  values: number[];
  value: number;
  onChange: (value: number) => void;
};

function Wheel({ label, values, value, onChange }: WheelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const initial = useRef(values.indexOf(value));

  // Runs after the sheet's layout effect has opened the dialog, so it can scroll.
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = initial.current * ITEM;
  }, []);

  const goTo = (index: number) =>
    ref.current?.scrollTo({
      top: Math.max(0, Math.min(values.length - 1, index)) * ITEM,
      behavior: 'smooth',
    });

  return (
    <div className="d-wheel-box">
      <div
        ref={ref}
        className="d-wheel"
        role="spinbutton"
        aria-label={label}
        aria-valuenow={value}
        tabIndex={0}
        onScroll={(e) => {
          const next = values[Math.round(e.currentTarget.scrollTop / ITEM)];
          if (next !== undefined && next !== value) onChange(next);
        }}
        onKeyDown={(e) => {
          const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
          if (!step) return;
          e.preventDefault();
          goTo(values.indexOf(value) + step);
        }}
      >
        {values.map((v, i) => (
          <button
            key={v}
            tabIndex={-1}
            className={v === value ? 'd-on' : undefined}
            onClick={() => goTo(i)}
          >
            {two(v)}
          </button>
        ))}
      </div>
      <span className="d-unit">{label}</span>
    </div>
  );
}

type Props = { onAdd: (seconds: number) => void; onClose: () => void };

export function AddSheet({ onAdd, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const total = minutes * 60 + seconds;

  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  return (
    // Native dialog: Escape and Android's back gesture close it.
    <dialog
      ref={dialog}
      className="d-sheet"
      aria-label="Add a timer"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="d-sheet-body">
        <div className="d-wheels">
          <Wheel label="min" values={MINUTES} value={minutes} onChange={setMinutes} />
          <Wheel label="sec" values={SECONDS} value={seconds} onChange={setSeconds} />
        </div>
        <div className="d-actions">
          <button onClick={onClose}>Cancel</button>
          <button className="d-primary" disabled={!total} onClick={() => onAdd(total)}>
            Add {two(minutes)}:{two(seconds)}
          </button>
        </div>
      </div>
    </dialog>
  );
}
