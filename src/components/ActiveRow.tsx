import type { ActiveTimer } from '../timers/model';
import { clock } from '../timers/time';
import { timeLeft } from '../timers/timers';
import './ActiveRow.css';
import { Icon } from './Icon';

type Props = {
  timer: ActiveTimer;
  now: number;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onRepeat: () => void;
  onDismiss: () => void;
};

const states = { running: '', paused: 'Paused', done: 'Time’s up' };

export function ActiveRow({ timer, now, ...on }: Props) {
  const { status } = timer;
  const left = timeLeft(timer, now);
  const time =
    status === 'done'
      ? `−${clock(Math.max(0, Math.floor(-left / 1000)))}`
      : clock(Math.max(0, Math.ceil(left / 1000)));
  const fraction = Math.max(0, left / (timer.seconds * 1000));
  const name = timer.name || `${clock(timer.seconds)} timer`;

  return (
    <li className={`active-row ${status}`}>
      <div className="row-text">
        <span className="row-name">
          {[states[status], name].filter(Boolean).join(' · ')}
        </span>
        <span className="time">{time}</span>
      </div>
      <div className="active-controls">
        {status !== 'done' && (
          <button aria-label={`Cancel ${name}`} onClick={on.onDismiss}>
            <Icon name="close" />
          </button>
        )}
        {status === 'paused' && (
          <button aria-label={`Reset ${name}`} onClick={on.onReset}>
            <Icon name="reset" />
          </button>
        )}
        {status === 'done' && (
          <button aria-label={`Repeat ${name}`} onClick={on.onRepeat}>
            <Icon name="reset" />
          </button>
        )}
        {status === 'running' && (
          <button
            className="main"
            aria-label={`Pause ${name}`}
            onClick={on.onPause}
          >
            <Icon name="pause" />
          </button>
        )}
        {status === 'paused' && (
          <button
            className="main"
            aria-label={`Resume ${name}`}
            onClick={on.onResume}
          >
            <Icon name="play" />
          </button>
        )}
        {status === 'done' && (
          <button
            className="main"
            aria-label={`Stop ${name}`}
            onClick={on.onDismiss}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      <div
        className="progress"
        style={{ transform: `scaleX(${fraction})` }}
        aria-hidden="true"
      />
    </li>
  );
}
