import { useEffect, useRef, useState } from 'react';
import { ActiveCard } from './ActiveCard';
import './e.css';
import { Editor, type Draft } from './Editor';
import { Icon } from './Icon';
import { savedTimers } from './mock';
import type { ActiveTimer, SavedTimer } from './model';
import { chime, unlockSound } from './sound';
import { clock } from './time';

const DIM_AFTER_MS = 12_000;
const UNDO_MS = 6_000;

export function Page() {
  const [saved, setSaved] = useState<SavedTimer[]>(savedTimers);
  const [active, setActive] = useState<ActiveTimer[]>([]);
  const [now, setNow] = useState(() => Date.now());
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
  const sorted = [...saved].sort((a, b) => a.seconds - b.seconds);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // One clock for every timer. It only compares with the stored end times.
  useEffect(() => {
    if (!hasActive) return;
    const tick = () => {
      const t = Date.now();
      const ended = activeRef.current.filter(
        (a) => a.status === 'running' && a.endAt <= t,
      );
      const fresh = ended.filter(
        (a) =>
          a.status === 'running' && !sounded.current.has(`${a.id}:${a.endAt}`),
      );
      if (fresh.length > 0) {
        for (const a of fresh)
          if (a.status === 'running') sounded.current.add(`${a.id}:${a.endAt}`);
        chime();
        setActive((list) =>
          list.map((a) =>
            a.status === 'running' && a.endAt <= t
              ? { ...a, status: 'done' as const }
              : a,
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
    window.scrollTo({ top: 0 });
  }

  function change(
    id: string,
    update: (timer: ActiveTimer, t: number) => ActiveTimer,
  ) {
    const t = Date.now();
    unlockSound();
    setNow(t);
    setActive((list) => list.map((a) => (a.id === id ? update(a, t) : a)));
  }

  function run(
    a: ActiveTimer,
    t: number,
    ms: number,
    totalMs: number,
  ): ActiveTimer {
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

  return (
    <main
      className={dim ? 'shell e-shell e-dim' : 'shell e-shell'}
      onPointerDown={() => setTouchedAt(Date.now())}
      onKeyDown={() => setTouchedAt(Date.now())}
    >
      <header className="e-header">
        <h1>Timers</h1>
      </header>

      {hasActive && (
        <div className="e-active">
          {active.map((a) => (
            <ActiveCard
              key={a.id}
              timer={a}
              now={now}
              onPause={() =>
                change(a.id, (x, t) =>
                  x.status === 'running'
                    ? hold(x, Math.max(0, x.endAt - t), x.totalMs)
                    : x,
                )
              }
              onResume={() =>
                change(a.id, (x, t) =>
                  x.status === 'paused'
                    ? run(x, t, x.remainingMs, x.totalMs)
                    : x,
                )
              }
              onAddMinute={() =>
                change(a.id, (x, t) =>
                  x.status === 'running'
                    ? run(x, t, x.endAt - t + 60_000, x.totalMs + 60_000)
                    : run(x, t, 60_000, 60_000),
                )
              }
              onReset={() =>
                change(a.id, (x) => hold(x, x.seconds * 1000, x.seconds * 1000))
              }
              onRepeat={() =>
                change(a.id, (x, t) =>
                  run(x, t, x.seconds * 1000, x.seconds * 1000),
                )
              }
              onDismiss={() => dismiss(a.id)}
            />
          ))}
        </div>
      )}

      <div className="e-fades">
        {active.length > 0 && sorted.length > 0 && (
          <h2 className="e-heading">Saved</h2>
        )}
        {sorted.length === 0 && (
          <p className="e-empty">
            No saved timers yet. Add one, then start it with one tap.
          </p>
        )}
        <ul className="e-list">
          {sorted.map((s) => {
            const label = `${clock(s.seconds)} ${s.name}`.trim();
            return (
              <li key={s.id} className="e-item">
                <button
                  className="e-edit"
                  aria-label={`Edit ${label}`}
                  onClick={() => setDraft(s)}
                >
                  <Icon name="edit" />
                </button>
                <button
                  className="e-go"
                  aria-label={`Start ${label}`}
                  onClick={() => start(s.seconds, s.name)}
                >
                  <span className="e-row-text">
                    {s.name && <span className="e-row-name">{s.name}</span>}
                    <span className="e-time">{clock(s.seconds)}</span>
                  </span>
                  <span className="e-play">
                    <Icon name="play" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <button
          className="e-another"
          onClick={() => setDraft({ name: '', seconds: 0 })}
        >
          <Icon name="add" /> Add timer
        </button>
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
        <div className="e-snack" role="status">
          <span>Timer deleted</span>
          <button className="e-text e-accent" onClick={undo}>
            Undo
          </button>
        </div>
      )}
    </main>
  );
}
