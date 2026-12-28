import { BANDS, bandIndex, counts, pinsInBand } from './model';
import type { Marks, Run } from './model';
import { label, when } from './format';

type Props = { runs: Run[]; marks: Marks; onMarks: (marks: Marks) => void; onBack: () => void };

export function History({ runs, marks, onMarks, onBack }: Props) {
  const durations = [...new Set(runs.map((r) => r.durationSec))].sort((a, b) => a - b);
  const recent = [...runs].reverse().slice(0, 20);

  function row(sec: number) {
    const learned = runs.filter((r) => r.durationSec === sec && counts(r, marks));
    const pinned = marks[sec]?.pinnedAt !== undefined;
    const forgotten = marks[sec]?.forgottenAt !== undefined && learned.length === 0 && !pinned;
    if (learned.length === 0 && !forgotten && !pinned) return null; // only ever a wrong tap
    const full = !pinned && pinsInBand(marks, bandIndex(sec)).length >= 2;
    return (
      <li key={sec} className={forgotten ? 'c-item c-forgotten' : 'c-item'}>
        <strong>{label(sec)}</strong>
        <span className="c-info">
          {forgotten ? (
            'Forgotten'
          ) : (
            <>
              {learned.length === 1 ? 'once' : `${learned.length} times`}
              {learned.length > 0 && <br />}
              {learned.length > 0 && when(learned[learned.length - 1].startedAt)}
            </>
          )}
        </span>
        {forgotten ? (
          <button className="c-small" onClick={() => onMarks({ ...marks, [sec]: {} })}>
            Bring back
          </button>
        ) : (
          <>
            <button
              className={pinned ? 'c-small c-on' : 'c-small'}
              aria-pressed={pinned}
              disabled={full}
              onClick={() =>
                onMarks({ ...marks, [sec]: { ...marks[sec], pinnedAt: pinned ? undefined : Date.now() } })
              }
            >
              {pinned ? 'Pinned' : full ? 'Full' : 'Pin'}
            </button>
            <button
              className="c-small"
              onClick={() => onMarks({ ...marks, [sec]: { forgottenAt: Date.now() } })}
            >
              Forget
            </button>
          </>
        )}
      </li>
    );
  }

  return (
    <>
      <header className="c-header">
        <button className="c-small" onClick={onBack}>
          Back
        </button>
        <h1>History</h1>
      </header>
      {runs.length === 0 ? (
        <p className="c-note">Nothing yet. Each time you start a timer it is remembered here.</p>
      ) : (
        <>
          <p className="c-note">
            Each row of buttons offers the times you use most, lately and at this time of day. Pin one to keep it
            there. Forget one to drop it until you use it again.
          </p>
          {BANDS.map((band, index) => {
            const inBand = durations.filter((d) => bandIndex(d) === index);
            return (
              inBand.length > 0 && (
                <section key={band.label}>
                  <h2 className="c-h2">{band.label}</h2>
                  <ul className="c-list">{inBand.map(row)}</ul>
                </section>
              )
            );
          })}
          <h2 className="c-h2">Latest</h2>
          <ul className="c-list">
            {recent.map((r) => (
              <li key={r.id} className="c-log">
                <span>{when(r.startedAt)}</span>
                <span>{label(r.durationSec)}</span>
                <span>
                  {r.stoppedAfterSec === undefined
                    ? ''
                    : r.stoppedAfterSec < 10
                      ? 'wrong tap, ignored'
                      : `stopped at ${label(r.stoppedAfterSec)}`}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
