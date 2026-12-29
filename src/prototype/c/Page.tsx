import { useEffect, useLayoutEffect, useState } from 'react';
import '../../App.css';
import { ActiveRow } from '../../components/ActiveRow';
import { Icon } from '../../components/Icon';
import { SavedRow } from '../../components/SavedRow';
import type { ActiveTimer } from '../../timers/model';
import {
  advance,
  pause,
  remove,
  repeat,
  reset,
  resume,
  start,
} from '../../timers/timers';
import './c.css';
import { mockActive, mockPlan, mockSaved, presets } from './mock';
import { periodAt, themeFor, type Period } from './model';
import { ThemeSheet } from './ThemeSheet';

export function Page() {
  const [now, setNow] = useState(() => Date.now());
  const [active, setActive] = useState(() => mockActive(Date.now()));
  const [plan, setPlan] = useState(mockPlan);
  // The half of the plan being edited; null while the settings are closed.
  const [editing, setEditing] = useState<Period | null>(null);

  useEffect(() => {
    const tick = setInterval(() => {
      const time = Date.now();
      setNow(time);
      setActive((timers) => advance(timers, time).timers);
    }, 200);
    return () => clearInterval(tick);
  }, []);

  const date = new Date(now);
  const current = periodAt(plan, date.getHours() * 60 + date.getMinutes());
  // While the settings are open, the page shows the half being edited, whatever the time.
  const { bg, text, accent } = themeFor(plan, editing ?? current, presets);

  useLayoutEffect(() => {
    const { style } = document.documentElement;
    style.setProperty('--color-bg', bg);
    style.setProperty('--color-text', text);
    style.setProperty('--color-accent', accent);
    return () => {
      style.removeProperty('--color-bg');
      style.removeProperty('--color-text');
      style.removeProperty('--color-accent');
    };
  }, [bg, text, accent]);

  const change = (id: string, action: (timer: ActiveTimer) => ActiveTimer) =>
    setActive((timers) => timers.map((t) => (t.id === id ? action(t) : t)));

  return (
    <main className="shell">
      <header className="c-header">
        <h1>Timers</h1>
        <button aria-label="Settings" onClick={() => setEditing(current)}>
          <SettingsIcon />
        </button>
      </header>

      {active.length > 0 && (
        <ul className="rows active-rows" aria-label="Active timers">
          {active.map((timer) => (
            <ActiveRow
              key={timer.id}
              timer={timer}
              now={now}
              onPause={() => change(timer.id, (t) => pause(t, Date.now()))}
              onResume={() => change(timer.id, (t) => resume(t, Date.now()))}
              onReset={() => change(timer.id, reset)}
              onRepeat={() => change(timer.id, (t) => repeat(t, Date.now()))}
              onDismiss={() => setActive((timers) => remove(timers, timer.id))}
            />
          ))}
        </ul>
      )}

      {active.length > 0 && <h2>Saved</h2>}
      <ul className="rows" aria-label="Saved timers">
        {mockSaved.map((timer) => (
          <SavedRow
            key={timer.id}
            timer={timer}
            onStart={() => {
              const time = Date.now();
              setActive((timers) => [
                start(timer, `${timer.id}-${time}`, time),
                ...timers,
              ]);
              window.scrollTo({ top: 0 });
            }}
            onEdit={() => {}}
          />
        ))}
      </ul>
      <button className="add">
        <Icon name="add" /> Add timer
      </button>
      <p className="warning">
        Keep this app open. If you lock the phone or switch apps, the sound may
        be late or missing.
      </p>

      {editing && (
        <ThemeSheet
          plan={plan}
          editing={editing}
          current={current}
          onEdit={setEditing}
          onChange={setPlan}
          onClose={() => setEditing(null)}
        />
      )}
    </main>
  );
}

function SettingsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M10.3 5.0L10.4 2.1L13.6 2.1L13.7 5.0L15.7 5.8L17.9 3.9L20.1 6.1L18.2 8.3L19.0 10.3L21.9 10.4L21.9 13.6L19.0 13.7L18.2 15.7L20.1 17.9L17.9 20.1L15.7 18.2L13.7 19.0L13.6 21.9L10.4 21.9L10.3 19.0L8.3 18.2L6.1 20.1L3.9 17.9L5.8 15.7L5.0 13.7L2.1 13.6L2.1 10.4L5.0 10.3L5.8 8.3L3.9 6.1L6.1 3.9L8.3 5.8zM12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z"
      />
    </svg>
  );
}
