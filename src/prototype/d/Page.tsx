import { useEffect, useState } from 'react';
import { AddSheet } from './AddSheet';
import './d.css';
import { keepScreenOn, playSound, unlockSound } from './device';
import { mockTimers } from './mock';
import type { Timer } from './model';

const two = (n: number) => String(n).padStart(2, '0');
const clock = (s: number) => `${two(Math.floor(s / 60))}:${two(s % 60)}`;

const icons = {
  bin: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  play: 'M8 5l11 7-11 7z',
  stop: 'M6 6h12v12H6z',
};
const Icon = ({ name }: { name: keyof typeof icons }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={icons[name]} />
  </svg>
);

export function Page() {
  const [timers, setTimers] = useState(mockTimers);
  const [now, setNow] = useState(() => Date.now());
  const [adding, setAdding] = useState(false);
  const [deleted, setDeleted] = useState<{ timer: Timer; index: number }>();
  const anyRunning = timers.some((t) => t.endAt);

  useEffect(() => {
    if (!anyRunning) return;
    const id = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (!timers.some((t) => t.endAt && t.endAt <= time)) return;
      void playSound();
      setTimers(
        timers.map((t) =>
          t.endAt && t.endAt <= time ? { ...t, endAt: undefined, doneAt: t.endAt } : t,
        ),
      );
    }, 200);
    return () => clearInterval(id);
  }, [timers, anyRunning]);

  useEffect(() => (anyRunning ? keepScreenOn() : undefined), [anyRunning]);

  useEffect(() => {
    if (!deleted) return;
    const id = setTimeout(() => setDeleted(undefined), 6000);
    return () => clearTimeout(id);
  }, [deleted]);

  const patch = (id: string, change: Partial<Timer>) =>
    setTimers(timers.map((t) => (t.id === id ? { ...t, ...change } : t)));

  const start = (t: Timer) => {
    unlockSound();
    const time = Date.now();
    setNow(time);
    patch(t.id, { endAt: time + t.seconds * 1000, doneAt: undefined });
  };

  const remove = (timer: Timer) => {
    setDeleted({ timer, index: timers.indexOf(timer) });
    setTimers(timers.filter((t) => t !== timer));
  };

  const undo = () => {
    if (!deleted) return;
    setTimers(timers.toSpliced(deleted.index, 0, deleted.timer));
    setDeleted(undefined);
  };

  return (
    <main className="shell d-page">
      <ul className="d-list">
        {timers.map((t) => {
          const time = clock(t.seconds);
          return (
            <li key={t.id} className={t.endAt ? 'd-row d-running' : 'd-row'}>
              <button className="d-bin" aria-label={`Delete ${time}`} onClick={() => remove(t)}>
                <Icon name="bin" />
              </button>
              {/* The time belongs to the same button as play, for a large target. */}
              <button
                className="d-go"
                aria-label={`${t.endAt ? 'Stop' : 'Start'} ${time}`}
                onClick={() => (t.endAt ? patch(t.id, { endAt: undefined }) : start(t))}
              >
                <span className="d-time">
                  {t.endAt
                    ? clock(Math.min(t.seconds, Math.max(0, Math.ceil((t.endAt - now) / 1000))))
                    : time}
                </span>
                {t.doneAt && (
                  <span className="d-done">
                    done {new Date(t.doneAt).toTimeString().slice(0, 5)}
                  </span>
                )}
                <Icon name={t.endAt ? 'stop' : 'play'} />
              </button>
            </li>
          );
        })}
      </ul>
      <button className="d-add" onClick={() => setAdding(true)}>
        {timers.length ? 'Add another' : 'Add a timer'}
      </button>

      {deleted && (
        <div className="d-undo" role="status">
          {clock(deleted.timer.seconds)} deleted
          <button onClick={undo}>Undo</button>
        </div>
      )}
      {adding && (
        <AddSheet
          onClose={() => setAdding(false)}
          onAdd={(seconds) => {
            setTimers([...timers, { id: crypto.randomUUID?.() ?? `t${Date.now()}`, seconds }]);
            setAdding(false);
          }}
        />
      )}
    </main>
  );
}
