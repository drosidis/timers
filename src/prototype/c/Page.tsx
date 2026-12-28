import { useEffect, useMemo, useRef, useState } from 'react';
import { MISTAP_SEC, counts, dayPart, deriveRows } from './model';
import type { DayPart, Marks, Run, Tile } from './model';
import { mockMarks, mockRuns } from './mock';
import { clock, countdown, label, parts } from './format';
import { playEnd, unlockSound } from './sound';
import { Ruler, nudge } from './Ruler';
import { History } from './History';
import './c.css';

const endOf = (run: Run) => run.startedAt + run.durationSec * 1000;

export function Page() {
  const [runs, setRuns] = useState<Run[]>(mockRuns);
  const [marks, setMarks] = useState<Marks>(mockMarks);
  const [view, setView] = useState<'home' | 'running' | 'done' | 'history'>('home');
  const [current, setCurrent] = useState<Run | null>(null);
  const [value, setValue] = useState(420);
  const [part, setPart] = useState<DayPart>(() => dayPart(Date.now()));

  function start(durationSec: number) {
    unlockSound();
    const run: Run = { id: crypto.randomUUID?.() ?? String(Math.random()), durationSec, startedAt: Date.now() };
    setRuns([...runs, run]);
    setCurrent(run);
    setView('running');
  }

  function stop() {
    if (!current) return;
    const stoppedAfterSec = Math.floor((Date.now() - current.startedAt) / 1000);
    setRuns(runs.map((r) => (r.id === current.id ? { ...r, stoppedAfterSec } : r)));
    setView('home');
  }

  function loadScenario(empty: boolean) {
    setRuns(empty ? [] : mockRuns);
    setMarks(empty ? {} : mockMarks);
    setValue(empty ? 300 : 420);
  }

  if (view === 'running' && current) {
    return (
      <main className="shell c-page">
        <Running key={current.id} run={current} onStop={stop} onZero={() => setView('done')} />
      </main>
    );
  }
  if (view === 'done' && current) {
    return (
      <main className="shell c-page">
        <div className="c-face">
          <p className="c-remaining">0:00</p>
          <p className="c-note" role="status">
            {label(current.durationSec)}, ended {clock(endOf(current))}
          </p>
        </div>
        <button className="c-wide c-quiet" onClick={() => start(current.durationSec)}>
          Again, {label(current.durationSec)}
        </button>
        <button className="c-wide" onClick={() => setView('home')}>
          Done
        </button>
      </main>
    );
  }
  if (view === 'history') {
    return (
      <main className="shell c-page">
        <History runs={runs} marks={marks} onMarks={setMarks} onBack={() => setView('home')} />
      </main>
    );
  }
  return (
    <main className="shell c-page">
      <Home
        runs={runs}
        marks={marks}
        part={part}
        value={value}
        onValue={setValue}
        onStart={start}
        onHistory={() => setView('history')}
      />
      <div className="c-dev">
        <span>Prototype:</span>
        <button aria-pressed={runs.length === 0} onClick={() => loadScenario(runs.length > 0)}>
          {runs.length ? 'Show first use' : 'Load history'}
        </button>
        <button onClick={() => setPart(part === 'night' ? 'day' : 'night')}>
          As if {part === 'night' ? 'night' : 'day'} (switch)
        </button>
      </div>
    </main>
  );
}

type HomeProps = {
  runs: Run[];
  marks: Marks;
  part: DayPart;
  value: number;
  onValue: (sec: number) => void;
  onStart: (sec: number) => void;
  onHistory: () => void;
};

function Home({ runs, marks, part, value, onValue, onStart, onHistory }: HomeProps) {
  // Worked out when the screen opens, not on a clock: a button never changes under the thumb.
  const rows = useMemo(() => deriveRows(runs, marks, Date.now(), part), [runs, marks, part]);
  const uses = useMemo(() => {
    const map = new Map<number, number>();
    for (const r of runs) if (counts(r, marks)) map.set(r.durationSec, (map.get(r.durationSec) ?? 0) + 1);
    return map;
  }, [runs, marks]);
  const [number, unit] = parts(value);

  return (
    <>
      <header className="c-header">
        <h1>Timers</h1>
        <button className="c-small c-plain" onClick={onHistory}>
          History
        </button>
      </header>

      <section className="c-set" aria-label="Set a time">
        <Ruler value={value} onChange={onValue} uses={uses} />
        <div className="c-set-row">
          <button className="c-step" aria-label="Less" onClick={() => onValue(nudge(value, -1))}>
            −
          </button>
          <output className="c-value">
            {number} <small>{unit}</small>
          </output>
          <button className="c-step" aria-label="More" onClick={() => onValue(nudge(value, 1))}>
            +
          </button>
          <button className="c-start" onClick={() => onStart(value)}>
            Start
          </button>
        </div>
      </section>

      <section className="c-rows" aria-label="Start with one tap">
        {runs.length === 0 && (
          <p className="c-note">Tap one to start. These become the times you use.</p>
        )}
        {rows.map((row, index) => (
          <div className="c-row" key={row.band.label}>
            {row.main ? (
              <TileButton tile={row.main} size="main" level={index + 1} onStart={onStart} />
            ) : (
              <div className="c-tile c-main c-hole" />
            )}
            {row.side && <TileButton tile={row.side} size="side" onStart={onStart} />}
          </div>
        ))}
      </section>
    </>
  );
}

type TileProps = { tile: Tile; size: 'main' | 'side'; level?: number; onStart: (sec: number) => void };

function TileButton({ tile, size, level, onStart }: TileProps) {
  const [number, unit] = parts(tile.durationSec);
  return (
    <button
      className={`c-tile c-${size} c-${tile.source}`}
      aria-label={`Start ${label(tile.durationSec)}${tile.source === 'pinned' ? ', pinned' : ''}`}
      onClick={() => onStart(tile.durationSec)}
    >
      <span>
        {number} <small>{unit}</small>
      </span>
      {level && <i className="c-level" style={{ width: `${level * 25}%` }} />}
    </button>
  );
}

function Running({ run, onStop, onZero }: { run: Run; onStop: () => void; onZero: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const zeroed = useRef(false);
  const onZeroRef = useRef(onZero);
  const end = endOf(run);

  useEffect(() => {
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      if (time >= end && !zeroed.current) {
        zeroed.current = true;
        clearInterval(timer);
        playEnd();
        onZeroRef.current();
      }
    }, 200);
    return () => clearInterval(timer);
  }, [end]);

  useEffect(() => {
    let released = false;
    let lock: WakeLockSentinel | undefined;
    navigator.wakeLock
      ?.request('screen')
      .then((l) => {
        if (released) void l.release();
        else lock = l;
      })
      .catch(() => {});
    return () => {
      released = true;
      void lock?.release();
    };
  }, []);

  const left = Math.max(0, end - now);
  const early = now - run.startedAt < MISTAP_SEC * 1000;

  return (
    <>
      <div className="c-face">
        <p className="c-remaining" role="timer">
          {countdown(Math.ceil(left / 1000))}
        </p>
        <div className="c-bar">
          <i style={{ width: `${(left / (run.durationSec * 1000)) * 100}%` }} />
        </div>
        <p className="c-note">
          {label(run.durationSec)}, ends {clock(end)}
        </p>
      </div>
      <p className="c-note c-hint">{early ? 'Wrong one? Stop now and it is not remembered.' : ''}</p>
      <button
        className="c-wide"
        onClick={() => {
          // A double tap on a one-tap button must not stop what it just started.
          if (Date.now() - run.startedAt > 600) onStop();
        }}
      >
        Stop
      </button>
    </>
  );
}
