import { Icon } from './Icon';
import type { ActiveTimer } from './model';
import { clock, short } from './time';

type Props = {
  timer: ActiveTimer;
  now: number;
  /** The only timer gets the large ring; several become rows. */
  large: boolean;
  onPause: () => void;
  onResume: () => void;
  onAddMinute: () => void;
  onReset: () => void;
  onRepeat: () => void;
  onDismiss: () => void;
};

export function remainingMs(timer: ActiveTimer, now: number) {
  return timer.status === 'paused' ? timer.remainingMs : timer.endAt - now;
}

const R = 46;
const LENGTH = 2 * Math.PI * R;

export function ActiveCard(props: Props) {
  const { timer, now, large } = props;
  const left = Math.min(remainingMs(timer, now), timer.totalMs);
  const done = timer.status === 'done';
  const paused = timer.status === 'paused';
  const fraction = Math.max(0, left / timer.totalMs);
  const time = done
    ? `−${clock(Math.max(0, Math.floor(-left / 1000)))}`
    : clock(Math.max(0, Math.ceil(left / 1000)));
  const { value, unit } = short(timer.seconds);
  const name = timer.name || `${value} ${unit} timer`;
  const state = done ? 'Time’s up' : paused ? 'Paused' : '';

  const main = done ? (
    <button className="b-round b-main" aria-label={`Stop ${name}`} onClick={props.onDismiss}>
      {large ? 'Stop' : <Icon name="close" />}
    </button>
  ) : paused ? (
    <button className="b-round b-main" aria-label={`Resume ${name}`} onClick={props.onResume}>
      <Icon name="play" />
    </button>
  ) : (
    <button className="b-round b-main" aria-label={`Pause ${name}`} onClick={props.onPause}>
      <Icon name="pause" />
    </button>
  );
  const plus = (
    <button className="b-round" aria-label={`Add one minute to ${name}`} onClick={props.onAddMinute}>
      +1:00
    </button>
  );
  const again =
    done || paused ? (
      <button
        className="b-round"
        aria-label={done ? `Repeat ${name}` : `Reset ${name}`}
        onClick={done ? props.onRepeat : props.onReset}
      >
        <Icon name="reset" />
      </button>
    ) : null;
  const cancel = (
    <button className="b-round" aria-label={`Cancel ${name}`} onClick={props.onDismiss}>
      <Icon name="close" />
    </button>
  );

  if (large) {
    return (
      <section className={`b-large b-${timer.status}`}>
        <div className="b-ring">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r={R} />
            <circle
              className="b-ring-left"
              cx="50"
              cy="50"
              r={R}
              strokeDasharray={LENGTH}
              strokeDashoffset={LENGTH * (1 - fraction)}
            />
          </svg>
          <div className="b-ring-text">
            <span className="b-ring-name">{name}</span>
            <span className={time.length > 6 ? 'b-time b-long' : 'b-time'}>{time}</span>
            <span className="b-state" role="status">
              {state}
            </span>
          </div>
        </div>
        <div className="b-controls">
          {done ? again : cancel}
          {main}
          {/* Paused swaps +1:00 for reset, as Google Clock does. */}
          {paused ? again : plus}
        </div>
      </section>
    );
  }

  return (
    <section className={`b-row b-${timer.status}`}>
      <div className="b-row-text">
        <span className="b-row-name">{state ? `${state} · ${name}` : name}</span>
        <span className="b-time">{time}</span>
      </div>
      <div className="b-row-controls">
        {!done && cancel}
        {done || paused ? again : plus}
        {main}
      </div>
      <div className="b-bar" style={{ transform: `scaleX(${fraction})` }} />
    </section>
  );
}
