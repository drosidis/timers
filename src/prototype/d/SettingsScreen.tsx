import { useEffect, useRef, type CSSProperties } from 'react';
import { Icon } from '../../components/Icon';
import type { Theme, ThemeId } from './model';

type Props = {
  themes: Theme[];
  chosen: ThemeId;
  onChoose: (id: ThemeId) => void;
  onBack: () => void;
};

/** A page of its own. A tap applies the theme at once, to this page too. */
export function SettingsScreen({ themes, chosen, onChoose, onBack }: Props) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => back.current?.focus(), []);

  return (
    <main className="shell">
      <header className="d-header d-settings-header">
        <button ref={back} aria-label="Back to timers" onClick={onBack}>
          <BackIcon />
        </button>
        <h1>Settings</h1>
      </header>

      <h2 id="d-themes-title">Themes</h2>
      <div
        className="d-themes"
        role="radiogroup"
        aria-labelledby="d-themes-title"
      >
        {themes.map((theme) => (
          <label
            key={theme.id}
            className="d-theme themed"
            style={
              {
                '--color-bg': theme.bg,
                '--color-text': theme.text,
                '--color-accent': theme.accent,
              } as CSSProperties
            }
          >
            <input
              type="radio"
              name="d-theme"
              checked={theme.id === chosen}
              onChange={() => onChoose(theme.id)}
            />
            <span className="d-dot" />
            <span className="d-name">{theme.name}</span>
            <span className="d-sample" aria-hidden="true">
              5:00
              <Icon name="play" />
            </span>
          </label>
        ))}
      </div>
    </main>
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
