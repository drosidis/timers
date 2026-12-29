import { useEffect, useRef, type CSSProperties } from 'react';
import { themes, type ThemeId } from '../themes';
import { Icon } from './Icon';
import './Settings.css';

type Props = {
  themeId: ThemeId;
  onChooseTheme: (id: ThemeId) => void;
  onBack: () => void;
};

export function Settings({ themeId, onChooseTheme, onBack }: Props) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => back.current?.focus(), []);

  return (
    <div className="settings fades">
      <header className="header">
        <button ref={back} aria-label="Back to timers" onClick={onBack}>
          <Icon name="arrowBack" />
        </button>
        <h1>Settings</h1>
      </header>

      <h2 id="themes-title">Themes</h2>
      <div className="themes" role="radiogroup" aria-labelledby="themes-title">
        {themes.map((theme) => (
          <label
            key={theme.id}
            className="theme-row themed"
            style={
              {
                '--color-bg': theme.background,
                '--color-text': theme.text,
                '--color-accent': theme.accent,
              } as CSSProperties
            }
          >
            <input
              type="radio"
              name="theme"
              checked={theme.id === themeId}
              onChange={() => onChooseTheme(theme.id)}
            />
            <span className="dot" />
            <span className="name">{theme.name}</span>
            <span className="sample" aria-hidden="true">
              5:00
              <Icon name="play" />
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
