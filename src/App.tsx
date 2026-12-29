import { useEffect, useRef, useState } from 'react';
import './App.css';
import { ActiveRow } from './components/ActiveRow';
import { Icon } from './components/Icon';
import { SavedRow } from './components/SavedRow';
import { Settings } from './components/Settings';
import { TimerSheet } from './components/TimerSheet';
import { useLeftAlone } from './device/useLeftAlone';
import { useSettingsPage } from './device/useSettingsPage';
import { useTheme } from './device/useTheme';
import { useUnlockSound } from './device/useUnlockSound';
import { useWakeLock } from './device/useWakeLock';
import { defaultSound } from './sounds';
import { FADE_AFTER_MS } from './timers/limits';
import { useTimers, type Draft } from './useTimers';

export function App() {
  const timers = useTimers();
  const { saved, active, now } = timers;
  const [draft, setDraft] = useState<Draft | null>(null);
  const { themeId, chooseTheme } = useTheme();
  const settings = useSettingsPage();

  const running = active.some((timer) => timer.status === 'running');
  useWakeLock(running);
  useUnlockSound(running);
  const faded = useLeftAlone(active.length > 0, FADE_AFTER_MS);
  const shell = faded ? 'shell faded' : 'shell';

  const cog = useRef<HTMLButtonElement>(null);
  const settingsWereOpen = useRef(settings.isOpen);
  useEffect(() => {
    if (settingsWereOpen.current && !settings.isOpen) cog.current?.focus();
    settingsWereOpen.current = settings.isOpen;
  }, [settings.isOpen]);

  // The browser's Forward can open Settings over the sheet, which closes it.
  if (settings.isOpen && draft) setDraft(null);

  if (settings.isOpen) {
    return (
      <main className={shell}>
        <Settings
          themeId={themeId}
          onChooseTheme={chooseTheme}
          onBack={settings.close}
        />
      </main>
    );
  }

  return (
    <main className={shell}>
      <header className="header fades">
        <h1>Timers</h1>
        <button ref={cog} aria-label="Settings" onClick={settings.open}>
          <Icon name="settings" />
        </button>
      </header>

      {active.length > 0 && (
        <ul className="rows active-rows" aria-label="Active timers">
          {active.map((timer) => (
            <ActiveRow
              key={timer.id}
              timer={timer}
              now={now}
              onPause={() => timers.pause(timer.id)}
              onResume={() => timers.resume(timer.id)}
              onReset={() => timers.reset(timer.id)}
              onRepeat={() => timers.repeat(timer.id)}
              onDismiss={() => timers.dismiss(timer.id)}
            />
          ))}
        </ul>
      )}

      <div className="fades">
        {active.length > 0 && saved.length > 0 && <h2>Saved</h2>}
        {saved.length === 0 && (
          <p className="empty">
            No saved timers yet. Add one, then start it with one tap.
          </p>
        )}
        <ul className="rows" aria-label="Saved timers">
          {saved.map((timer) => (
            <SavedRow
              key={timer.id}
              timer={timer}
              onStart={() => {
                // The new row is at the top of the page.
                if (timers.start(timer)) window.scrollTo({ top: 0 });
              }}
              onEdit={() => setDraft(timer)}
            />
          ))}
        </ul>
        <button
          className="add"
          onClick={() =>
            setDraft({ name: '', seconds: 0, soundId: defaultSound.id })
          }
        >
          <Icon name="add" /> Add timer
        </button>
        <p className="warning">
          Keep this app open. If you lock the phone or switch apps, the sound
          may be late or missing.
        </p>
      </div>

      {draft && (
        <TimerSheet
          draft={draft}
          onSave={timers.save}
          onDelete={timers.deleteSaved}
          onClose={() => setDraft(null)}
        />
      )}
    </main>
  );
}
