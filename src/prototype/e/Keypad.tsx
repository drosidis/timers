import { Icon } from './Icon';

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0'];

type Props = {
  digits: string;
  /** The next digit starts a new time. */
  replace: boolean;
  onChange: (digits: string) => void;
};

/** Google Clock's time entry: digits fill from the right into h, m, s. */
export function Keypad({ digits, replace, onChange }: Props) {
  const padded = digits.padStart(6, '0');
  const firstSet = 6 - digits.length;

  function press(key: string) {
    const next = ((replace ? '' : digits) + key).replace(/^0+/, '');
    if (next.length <= 6) onChange(next);
  }

  return (
    <div>
      <div className="e-entry">
        {['h', 'm', 's'].map((unit, i) => (
          <span key={unit}>
            {[i * 2, i * 2 + 1].map((pos) => (
              <span
                key={pos}
                className={pos >= firstSet ? 'e-digit e-set' : 'e-digit'}
              >
                {padded[pos]}
              </span>
            ))}
            <small className={(i + 1) * 2 > firstSet ? 'e-set' : ''}>
              {unit}
            </small>
          </span>
        ))}
      </div>
      <div className="e-keys">
        {keys.map((key) => (
          <button key={key} type="button" onClick={() => press(key)}>
            {key}
          </button>
        ))}
        <button
          type="button"
          aria-label="Delete last digit"
          onClick={() => onChange(digits.slice(0, -1))}
        >
          <Icon name="back" />
        </button>
      </div>
    </div>
  );
}
