import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import './d.css';
import { activeTimers, savedTimers, storedTheme, themes } from './mock';
import { SettingsScreen } from './SettingsScreen';

export function Page() {
  const [now, setNow] = useState(() => Date.now());
  const [active, setActive] = useState(() => activeTimers(Date.now()));
  const [themeId, setThemeId] = useState(storedTheme);
  const [screen, setScreen] = useState<'home' | 'settings'>('home');
  const gear = useRef<HTMLButtonElement>(null);
  const theme = themes.find((t) => t.id === themeId) ?? themes[0];

  useLayoutEffect(() => {
    const { style } = document.documentElement;
    style.setProperty('--color-bg', theme.bg);
    style.setProperty('--color-text', theme.text);
    style.setProperty('--color-accent', theme.accent);
    style.setProperty('color-scheme', theme.scheme);
    // The phone's status bar.
    const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
    meta?.setAttribute('content', theme.bg);
    return () => {
      style.removeProperty('--color-bg');
      style.removeProperty('--color-text');
      style.removeProperty('--color-accent');
      style.removeProperty('color-scheme');
      meta?.setAttribute('content', '#000000');
    };
  }, [theme]);

  useEffect(() => {
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      setActive((list) => advance(list, time).timers);
    }, 200);
    return () => clearInterval(timer);
  }, []);

  // Settings is a history entry, so that Android's back gesture leaves it.
  useEffect(() => {
    const onPop = () => {
      setScreen('home');
      requestAnimationFrame(() => gear.current?.focus());
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (screen === 'settings') {
    return (
      <SettingsScreen
        themes={themes}
        chosen={theme.id}
        onChoose={setThemeId}
        onBack={() => history.back()}
      />
    );
  }

  const change = (
    id: string,
    action: (timer: ActiveTimer, now: number) => ActiveTimer,
  ) => {
    const time = Date.now();
    setNow(time);
    setActive((list) => list.map((t) => (t.id === id ? action(t, time) : t)));
  };

  return (
    <main className="shell">
      <header className="d-header">
        <h1>Timers</h1>
        <button
          ref={gear}
          aria-label="Settings"
          onClick={() => {
            history.pushState(null, '');
            setScreen('settings');
            window.scrollTo({ top: 0 });
          }}
        >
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
              onPause={() => change(timer.id, pause)}
              onResume={() => change(timer.id, resume)}
              onReset={() => change(timer.id, reset)}
              onRepeat={() => change(timer.id, repeat)}
              onDismiss={() => setActive((list) => remove(list, timer.id))}
            />
          ))}
        </ul>
      )}

      {active.length > 0 && <h2>Saved</h2>}
      <ul className="rows" aria-label="Saved timers">
        {savedTimers.map((timer) => (
          <SavedRow
            key={timer.id}
            timer={timer}
            onStart={() => {
              const time = Date.now();
              setNow(time);
              setActive((list) => [
                start(timer, `${timer.id}-${time}`, time),
                ...list,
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
      <circle
        cx="12"
        cy="12"
        r="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <rect
          key={angle}
          x="10.2"
          y="2"
          width="3.6"
          height="4"
          rx="0.6"
          transform={`rotate(${angle} 12 12)`}
        />
      ))}
    </svg>
  );
}
