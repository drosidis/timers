import { useEffect, useRef, type CSSProperties } from 'react';
import '../../components/TimerSheet.css';
import { presets } from './mock';
import { themeFor, type Period, type ThemePlan } from './model';

type Props = {
  plan: ThemePlan;
  editing: Period;
  /** The half of the plan in use at this time of day. */
  current: Period;
  onEdit: (period: Period) => void;
  onChange: (plan: ThemePlan) => void;
  onClose: () => void;
};

const DAY = 24 * 60;
const STEP = 30;

const hour = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export function ThemeSheet({
  plan,
  editing,
  current,
  onEdit,
  onChange,
  onClose,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { night } = plan;
  const chosen = themeFor(plan, editing, presets);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  const close = () => dialog.current?.close();

  const setNight = (part: Partial<ThemePlan['night']>) =>
    onChange({ ...plan, night: { ...night, ...part } });

  return (
    <dialog
      ref={dialog}
      className="sheet c-sheet"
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

        {night.on && (
          <div className="c-periods" role="group" aria-label="Theme for">
            {(['day', 'night'] as const).map((period) => (
              <button
                key={period}
                aria-pressed={editing === period}
                onClick={() => onEdit(period)}
              >
                <span>
                  {period === 'day' ? 'Day' : 'Night'}
                  {current === period && ' · now'}
                </span>
                <small>
                  {period === 'day'
                    ? `${hour(night.until)}–${hour(night.from)}`
                    : `${hour(night.from)}–${hour(night.until)}`}
                </small>
              </button>
            ))}
          </div>
        )}

        <ul className="c-presets" aria-label="Preset themes">
          {presets.map((theme) => (
            <li key={theme.id}>
              <button
                className="themed c-preset"
                style={
                  {
                    '--color-bg': theme.bg,
                    '--color-text': theme.text,
                    '--color-accent': theme.accent,
                  } as CSSProperties
                }
                aria-pressed={theme.id === chosen.id}
                onClick={() =>
                  editing === 'night'
                    ? setNight({ theme: theme.id })
                    : onChange({ ...plan, day: theme.id })
                }
              >
                <span>{theme.name}</span>
                {theme.id === chosen.id && (
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M9.5 18 4 12.5 5.5 11l4 4 9-9L20 7.5z" />
                  </svg>
                )}
              </button>
            </li>
          ))}
        </ul>

        <button
          className="c-switch"
          role="switch"
          aria-checked={night.on}
          onClick={() => {
            setNight({ on: !night.on });
            // Turned on: the next thing to do is choose the night theme.
            onEdit(night.on ? 'day' : 'night');
          }}
        >
          Different theme at night
          <span className="c-track" />
        </button>

        {night.on && (
          <div className="c-hours">
            <Stepper
              label="Night starts"
              value={night.from}
              other={night.until}
              onChange={(from) => setNight({ from })}
            />
            <span>to</span>
            <Stepper
              label="Night ends"
              value={night.until}
              other={night.from}
              onChange={(until) => setNight({ until })}
            />
          </div>
        )}
      </div>
    </dialog>
  );
}

function Stepper({
  label,
  value,
  other,
  onChange,
}: {
  label: string;
  value: number;
  /** The other end of the night, which this one can't reach. */
  other: number;
  onChange: (value: number) => void;
}) {
  const earlier = (value - STEP + DAY) % DAY;
  const later = (value + STEP) % DAY;
  return (
    <div className="c-stepper" role="group" aria-label={label}>
      <button
        aria-label="Earlier"
        disabled={earlier === other}
        onClick={() => onChange(earlier)}
      >
        −
      </button>
      <output>{hour(value)}</output>
      <button
        aria-label="Later"
        disabled={later === other}
        onClick={() => onChange(later)}
      >
        +
      </button>
    </div>
  );
}
