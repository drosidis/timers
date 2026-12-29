import type { SavedTimer } from '../timers/model';
import { clock } from '../timers/time';
import { Icon } from './Icon';
import './SavedRow.css';

type Props = {
  timer: SavedTimer;
  onStart: () => void;
  onEdit: () => void;
};

export function SavedRow({ timer, onStart, onEdit }: Props) {
  const time = clock(timer.seconds);
  const label = `${time} ${timer.name}`.trim();

  return (
    <li className="saved-row">
      <button className="edit" aria-label={`Edit ${label}`} onClick={onEdit}>
        <Icon name="edit" />
      </button>
      <button className="start" aria-label={`Start ${label}`} onClick={onStart}>
        <span className="row-text">
          {timer.name && <span className="row-name">{timer.name}</span>}
          <span className="time">{time}</span>
        </span>
        <span className="play">
          <Icon name="play" />
        </span>
      </button>
    </li>
  );
}
