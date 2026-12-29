import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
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
import './b.css';
import { initialActive, initialSettings, savedTimers, themes } from './mock';
import type { Theme, ThemeId } from './model';

const coreColours = (theme: Theme) => ({
  '--color-bg': theme.bg,
  '--color-text': theme.text,
  '--color-accent': theme.accent,
});

export function Page() {
  const [now, setNow] = useState(() => Date.now());
  const [active, setActive] = useState(() => initialActive(Date.now()));
  const [settings, setSettings] = useState(initialSettings);
  const [screen, setScreen] = useState<'home' | 'settings'>('home');
  const gear = useRef<HTMLButtonElement>(null);
  const theme = themes.find((t) => t.id === settings.themeId) ?? themes[0];

  useEffect(() => {
    const tick = setInterval(() => {
      const time = Date.now();
      setNow(time);
      setActive((timers) => advance(timers, time).timers);
    }, 200);
    return () => clearInterval(tick);
  }, []);

  useLayoutEffect(() => {
    const { style } = document.documentElement;
    const colours = Object.entries(coreColours(theme));
    for (const [name, value] of colours) style.setProperty(name, value);
    return () => {
      for (const [name] of colours) style.removeProperty(name);
    };
  }, [theme]);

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
        themeId={theme.id}
        onTheme={(themeId) => setSettings({ ...settings, themeId })}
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
    setActive((timers) =>
      timers.map((timer) => (timer.id === id ? action(timer, time) : timer)),
    );
  };

  return (
    <main className="shell">
      <header className="b-header">
        <h1>Timers</h1>
        <button
          ref={gear}
          className="b-icon-button"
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
              onDismiss={() => setActive((timers) => remove(timers, timer.id))}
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
    </main>
  );
}

type SettingsProps = {
  themeId: ThemeId;
  onTheme: (id: ThemeId) => void;
  onBack: () => void;
};

function SettingsScreen({ themeId, onTheme, onBack }: SettingsProps) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => back.current?.focus(), []);

  return (
    <main className="shell b-settings">
      <header className="b-header b-header-settings">
        <button
          ref={back}
          className="b-icon-button"
          aria-label="Back to timers"
          onClick={onBack}
        >
          <BackIcon />
        </button>
        <h1>Settings</h1>
      </header>

      <h2 id="b-theme-title">Theme</h2>
      <div
        className="b-themes"
        role="radiogroup"
        aria-labelledby="b-theme-title"
      >
        {themes.map((theme) => (
          <label key={theme.id} className="b-theme">
            <input
              type="radio"
              name="b-theme"
              checked={theme.id === themeId}
              onChange={() => onTheme(theme.id)}
            />
            <Thumbnail theme={theme} />
            <span className="b-theme-name">
              <span className="b-radio" aria-hidden="true" />
              {theme.name}
            </span>
          </label>
        ))}
      </div>
    </main>
  );
}

/** The home screen in miniature, in the theme's own colours. */
function Thumbnail({ theme }: { theme: Theme }) {
  return (
    <span
      className="themed b-thumb"
      style={coreColours(theme) as CSSProperties}
      aria-hidden="true"
    >
      <span className="b-thumb-active">
        <span className="b-thumb-time">17:22</span>
        <span className="b-thumb-pause">
          <Icon name="pause" />
        </span>
      </span>
      {['2:00', '4:00', '10:00'].map((time) => (
        <span key={time} className="b-thumb-saved">
          {time}
          <Icon name="play" />
        </span>
      ))}
    </span>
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
      <path d="M19.14 12.94a7.07 7.07 0 0 0 0-1.88l2.03-1.58a.5.5 0 0 0 .12-.61l-1.92-3.32a.5.5 0 0 0-.59-.22l-2.39.96a7 7 0 0 0-1.62-.94l-.36-2.54a.5.5 0 0 0-.48-.41h-3.84a.5.5 0 0 0-.47.41l-.36 2.54a7.4 7.4 0 0 0-1.62.94l-2.39-.96a.5.5 0 0 0-.59.22L2.74 8.87a.5.5 0 0 0 .12.61l2.03 1.58a7.07 7.07 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54a7.4 7.4 0 0 0 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.5.5 0 0 0-.12-.61zM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z" />
    </svg>
  );
}
