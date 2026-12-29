import { Icon } from './Icon';
import type { ActiveTimer } from './model';
import { clock } from './time';

type Props = {
  timer: ActiveTimer;
  now: number;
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

export function ActiveCard(props: Props) {
  const { timer, now } = props;
  const left = Math.min(remainingMs(timer, now), timer.totalMs);
  const done = timer.status === 'done';
  const paused = timer.status === 'paused';
  const fraction = Math.max(0, left / timer.totalMs);
  const time = done
    ? `−${clock(Math.max(0, Math.floor(-left / 1000)))}`
    : clock(Math.max(0, Math.ceil(left / 1000)));
  const name = timer.name || `${clock(timer.seconds)} timer`;
  const state = done ? 'Time’s up' : paused ? 'Paused' : '';

  const main = done ? (
    <button
      className="e-round e-main"
      aria-label={`Stop ${name}`}
      onClick={props.onDismiss}
    >
      <Icon name="close" />
    </button>
  ) : paused ? (
    <button
      className="e-round e-main"
      aria-label={`Resume ${name}`}
      onClick={props.onResume}
    >
      <Icon name="play" />
    </button>
  ) : (
    <button
      className="e-round e-main"
      aria-label={`Pause ${name}`}
      onClick={props.onPause}
    >
      <Icon name="pause" />
    </button>
  );
  const plus = (
    <button
      className="e-round"
      aria-label={`Add one minute to ${name}`}
      onClick={props.onAddMinute}
    >
      +1:00
    </button>
  );
  const again =
    done || paused ? (
      <button
        className="e-round"
        aria-label={done ? `Repeat ${name}` : `Reset ${name}`}
        onClick={done ? props.onRepeat : props.onReset}
      >
        <Icon name="reset" />
      </button>
    ) : null;
  const cancel = (
    <button
      className="e-round"
      aria-label={`Cancel ${name}`}
      onClick={props.onDismiss}
    >
      <Icon name="close" />
    </button>
  );

  return (
    <section className={`e-row e-${timer.status}`}>
      <div className="e-row-text">
        <span className="e-row-name">
          {state ? `${state} · ${name}` : name}
        </span>
        <span className="e-time">{time}</span>
      </div>
      <div className="e-row-controls">
        {!done && cancel}
        {done || paused ? again : plus}
        {main}
      </div>
      <div className="e-bar" style={{ transform: `scaleX(${fraction})` }} />
    </section>
  );
}
