import { useEffect, useRef, useState } from 'react';
import { ActiveCard, remainingMs } from './ActiveCard';
import './b.css';
import { Editor, type Draft } from './Editor';
import { Icon } from './Icon';
import { Keypad } from './Keypad';
import { savedTimers } from './mock';
import type { ActiveTimer, SavedTimer } from './model';
import { chime, unlockSound } from './sound';
import { clock, digitsToSeconds, short } from './time';

const DIM_AFTER_MS = 12_000;
const UNDO_MS = 6_000;

export function Page() {
  const [saved, setSaved] = useState<SavedTimer[]>(savedTimers);
  const [active, setActive] = useState<ActiveTimer[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [digits, setDigits] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [deleted, setDeleted] = useState<SavedTimer | null>(null);
  const [touchedAt, setTouchedAt] = useState(0);
  const [dim, setDim] = useState(false);

  const activeRef = useRef(active);
  const sounded = useRef(new Set<string>());
  const lastStart = useRef(0);
  const nextId = useRef(1);

  const hasActive = active.length > 0;
  const hasRunning = active.some((t) => t.status === 'running');
  const showKeypad = !hasActive || adding;
  const entered = digitsToSeconds(digits);
  const sorted = [...saved].sort((a, b) => a.seconds - b.seconds);
  const soonest = active
    .filter((t) => t.status !== 'paused')
    .sort((a, b) => remainingMs(a, now) - remainingMs(b, now))[0];

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // One clock for every timer. It only compares with the stored end times.
  useEffect(() => {
    if (!hasActive) return;
    const tick = () => {
      const t = Date.now();
      const ended = activeRef.current.filter((a) => a.status === 'running' && a.endAt <= t);
      const fresh = ended.filter(
        (a) => a.status === 'running' && !sounded.current.has(`${a.id}:${a.endAt}`),
      );
      if (fresh.length > 0) {
        for (const a of fresh) if (a.status === 'running') sounded.current.add(`${a.id}:${a.endAt}`);
        chime();
        setActive((list) =>
          list.map((a) =>
            a.status === 'running' && a.endAt <= t ? { ...a, status: 'done' as const } : a,
          ),
        );
      }
      setNow(t);
    };
    const id = setInterval(tick, 200);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [hasActive]);

  // Keep the screen on only while something is counting down (ADR-0001).
  useEffect(() => {
    if (!hasRunning) return;
    let lock: WakeLockSentinel | undefined;
    let over = false;
    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock?.request('screen');
        if (over) void next?.release();
        else lock = next;
      } catch {
        // Not available, e.g. over plain HTTP.
      }
    };
    void request();
    document.addEventListener('visibilitychange', request);
    return () => {
      over = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release();
    };
  }, [hasRunning]);

  // Fade everything but the time when the phone is left alone.
  useEffect(() => {
    setDim(false);
    if (!hasActive) return;
    const id = setTimeout(() => setDim(true), DIM_AFTER_MS);
    return () => clearTimeout(id);
  }, [hasActive, touchedAt]);

  useEffect(() => {
    if (!deleted) return;
    const id = setTimeout(() => setDeleted(null), UNDO_MS);
    return () => clearTimeout(id);
  }, [deleted]);

  function start(seconds: number, name: string) {
    const t = Date.now();
    // A sleepy double tap must not start two timers.
    if (!seconds || t - lastStart.current < 600) return;
    lastStart.current = t;
    unlockSound();
    const timer: ActiveTimer = {
      id: `a${nextId.current++}`,
      name,
      seconds,
      totalMs: seconds * 1000,
      status: 'running',
      endAt: t + seconds * 1000,
    };
    setNow(t);
    setActive((list) => [timer, ...list]);
    setDigits('');
    setAdding(false);
    window.scrollTo({ top: 0 });
  }

  function change(id: string, update: (timer: ActiveTimer, t: number) => ActiveTimer) {
    const t = Date.now();
    unlockSound();
    setNow(t);
    setActive((list) => list.map((a) => (a.id === id ? update(a, t) : a)));
  }

  function run(a: ActiveTimer, t: number, ms: number, totalMs: number): ActiveTimer {
    const { id, name, seconds } = a;
    return { id, name, seconds, totalMs, status: 'running', endAt: t + ms };
  }

  function hold(a: ActiveTimer, ms: number, totalMs: number): ActiveTimer {
    const { id, name, seconds } = a;
    return { id, name, seconds, totalMs, status: 'paused', remainingMs: ms };
  }

  function dismiss(id: string) {
    setActive((list) => list.filter((a) => a.id !== id));
  }

  function save(d: Draft) {
    const timer: SavedTimer = {
      id: d.id ?? `n${nextId.current++}`,
      name: d.name,
      seconds: d.seconds,
    };
    setSaved((list) =>
      d.id ? list.map((s) => (s.id === d.id ? timer : s)) : [...list, timer],
    );
    if (!d.id) setDigits('');
    setDraft(null);
  }

  function remove(id: string) {
    setDeleted(saved.find((s) => s.id === id) ?? null);
    setSaved((list) => list.filter((s) => s.id !== id));
    setDraft(null);
  }

  function undo() {
    if (deleted) setSaved((list) => [...list, deleted]);
    setDeleted(null);
  }

  const savedSection = (
    <section className={editing ? 'b-saved b-editing' : 'b-saved'}>
      <div className="b-section-head">
        <h2>{editing ? 'Tap a timer to change it' : 'Saved'}</h2>
        <button className="b-text" onClick={() => setEditing(!editing)}>
          {editing ? 'Done' : 'Edit'}
        </button>
      </div>
      {sorted.length === 0 && !editing && (
        <p className="b-empty">No saved timers. Tap Edit to add one, then start it with one tap.</p>
      )}
      <div className="b-grid">
        {sorted.map((s) => {
          const { value, unit } = short(s.seconds);
          return (
            <button
              key={s.id}
              className="b-preset"
              aria-label={`${editing ? 'Edit' : 'Start'} ${value} ${unit} ${s.name}`}
              onClick={() => (editing ? setDraft(s) : start(s.seconds, s.name))}
            >
              <span className="b-circle">
                <span className={value.length > 4 ? 'b-value b-long' : 'b-value'}>{value}</span>
                <span className="b-unit">{unit}</span>
              </span>
              <span className="b-preset-name">{s.name}</span>
            </button>
          );
        })}
        {editing && (
          <button className="b-preset" onClick={() => setDraft({ name: '', seconds: 0 })}>
            <span className="b-circle b-add">
              <Icon name="add" />
            </span>
            <span className="b-preset-name">Add</span>
          </button>
        )}
      </div>
    </section>
  );

  return (
    <main
      className={dim ? 'shell b-shell b-dim' : 'shell b-shell'}
      onPointerDown={() => setTouchedAt(Date.now())}
      onKeyDown={() => setTouchedAt(Date.now())}
    >
      <header className="b-header">
        <h1>{adding && hasActive ? 'New timer' : 'Timers'}</h1>
      </header>

      {hasActive && !adding && (
        <div className="b-active">
          {active.map((a) => (
            <ActiveCard
              key={a.id}
              timer={a}
              now={now}
              large={active.length === 1}
              onPause={() =>
                change(a.id, (x, t) =>
                  x.status === 'running' ? hold(x, Math.max(0, x.endAt - t), x.totalMs) : x,
                )
              }
              onResume={() =>
                change(a.id, (x, t) =>
                  x.status === 'paused' ? run(x, t, x.remainingMs, x.totalMs) : x,
                )
              }
              onAddMinute={() =>
                change(a.id, (x, t) =>
                  x.status === 'running'
                    ? run(x, t, x.endAt - t + 60_000, x.totalMs + 60_000)
                    : run(x, t, 60_000, 60_000),
                )
              }
              onReset={() => change(a.id, (x) => hold(x, x.seconds * 1000, x.seconds * 1000))}
              onRepeat={() =>
                change(a.id, (x, t) => run(x, t, x.seconds * 1000, x.seconds * 1000))
              }
              onDismiss={() => dismiss(a.id)}
            />
          ))}
        </div>
      )}

      {hasActive && adding && soonest && (
        <p className="b-meanwhile">
          {soonest.name || 'Timer'}:{' '}
          {soonest.status === 'done'
            ? 'time’s up'
            : `${clock(Math.max(0, Math.ceil(remainingMs(soonest, now) / 1000)))} left`}
        </p>
      )}

      <div className="b-fades">
        {!adding && savedSection}

        {showKeypad && !editing && (
          <section className="b-new">
            <Keypad digits={digits} onChange={setDigits} />
            <div className="b-new-actions">
              {hasActive ? (
                <button className="b-text" onClick={() => setAdding(false)}>
                  Cancel
                </button>
              ) : (
                <span />
              )}
              <button
                className="b-start"
                aria-label="Start"
                disabled={!entered}
                onClick={() => start(entered, '')}
              >
                <Icon name="play" />
              </button>
              <button
                className="b-text"
                disabled={!entered}
                onClick={() => setDraft({ name: '', seconds: entered })}
              >
                Save…
              </button>
            </div>
          </section>
        )}

        {hasActive && !adding && !editing && (
          <button className="b-another" onClick={() => setAdding(true)}>
            <Icon name="add" /> Set another time
          </button>
        )}
      </div>

      {draft && (
        <Editor
          key={draft.id ?? 'new'}
          draft={draft}
          onSave={save}
          onDelete={remove}
          onCancel={() => setDraft(null)}
        />
      )}

      {deleted && (
        <div className="b-snack" role="status">
          <span>Timer deleted</span>
          <button className="b-text b-accent" onClick={undo}>
            Undo
          </button>
        </div>
      )}
    </main>
  );
}
