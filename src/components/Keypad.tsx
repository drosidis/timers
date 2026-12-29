import { MAX_DIGITS, pressKey } from '../timers/time';
import { Icon } from './Icon';
import './Keypad.css';

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0'];
const units = ['h', 'm', 's'];

type Props = {
  digits: string;
  /** The next digit starts a new time. */
  replace: boolean;
  onChange: (digits: string) => void;
};

/** Digits fill from the right into h, m, s. */
export function Keypad({ digits, replace, onChange }: Props) {
  const padded = digits.padStart(MAX_DIGITS, '0');
  const firstSet = MAX_DIGITS - digits.length;

  return (
    <div>
      <div className="entry">
        {units.map((unit, i) => (
          <span key={unit}>
            {[i * 2, i * 2 + 1].map((position) => (
              <span
                key={position}
                className={position >= firstSet ? 'set' : undefined}
              >
                {padded[position]}
              </span>
            ))}
            <small className={i * 2 + 1 >= firstSet ? 'set' : undefined}>
              {unit}
            </small>
          </span>
        ))}
      </div>
      <div className="keys">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(pressKey(replace ? '' : digits, key))}
          >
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
