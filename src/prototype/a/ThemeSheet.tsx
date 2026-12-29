import { useEffect, useRef, type CSSProperties } from 'react';
import { Icon } from '../../components/Icon';
import '../../components/TimerSheet.css';
import type { Theme, ThemeId } from './model';

type Props = {
  themes: Theme[];
  chosen: ThemeId;
  onChoose: (id: ThemeId) => void;
  onClose: () => void;
};

/** The app's bottom sheet. A tap applies the theme at once and leaves the sheet open. */
export function ThemeSheet({ themes, chosen, onChoose, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="sheet a-sheet"
      aria-label="Theme"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="sheet-body">
        <div className="sheet-head">
          <strong>Theme</strong>
          <button className="save" onClick={close}>
            Done
          </button>
        </div>
        <div className="a-themes" role="radiogroup" aria-label="Theme">
          {themes.map((theme) => (
            <label
              key={theme.id}
              className="a-theme themed"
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
                name="a-theme"
                checked={theme.id === chosen}
                onChange={() => onChoose(theme.id)}
              />
              <span className="a-dot" />
              <span className="a-name">{theme.name}</span>
              <span className="a-sample" aria-hidden="true">
                5:00
                <Icon name="play" />
              </span>
            </label>
          ))}
        </div>
      </div>
    </dialog>
  );
}
