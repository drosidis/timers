import { useEffect, useReducer, useRef, useState } from 'react';
import type { EndsAt, Saved, Seconds } from './model';
import { dialSteps, initialDial, mockSaved } from './mock';
import { keepScreenOn, playSound, unlockSound } from './device';
import './a.css';

export function Page() {
  const [saved, setSaved] = useState<Saved>(mockSaved);
  const [dial, setDial] = useState<Seconds>(initialDial);
  const [endsAt, setEndsAt] = useState<EndsAt>(null);

  const start = (seconds: Seconds) => {
    unlockSound();
    // The dial follows, so a saved timer can be removed or repeated after it ran.
    setDial(seconds);
    setEndsAt(Date.now() + seconds * 1000);
  };

  if (endsAt !== null) {
    return <Running key="running" endsAt={endsAt} onClose={() => setEndsAt(null)} />;
  }

  const isSaved = saved.includes(dial);
  const toggleSaved = () =>
    setSaved(isSaved ? saved.filter((s) => s !== dial) : [...saved, dial].sort((a, b) => a - b));

  return (
    <main key="home" className="shell a-screen">
      <div className="a-saved">
        {saved.map((seconds) => (
          <button
            key={seconds}
            className={seconds === dial ? 'a-timer a-match' : 'a-timer'}
            aria-label={`Start ${label(seconds)}`}
            onClick={() => start(seconds)}
          >
            <Duration seconds={seconds} />
          </button>
        ))}
        {saved.length === 0 && (
          <p className="a-empty">Set a time and tap Save to start it with one tap next time.</p>
        )}
      </div>

      <div className="a-dial">
        <div className="a-set">
          <StepButton name="Less" sign="−" atEnd={dial === dialSteps[0]} onStep={() => setDial((d) => step(d, -1))} />
          <output className="a-value">
            <Duration seconds={dial} />
          </output>
          <StepButton name="More" sign="+" atEnd={dial === dialSteps.at(-1)} onStep={() => setDial((d) => step(d, 1))} />
        </div>
        <div className="a-actions">
          <button className="a-quiet" onClick={toggleSaved}>
            {isSaved ? 'Remove' : 'Save'}
          </button>
          <button className="a-start" onClick={() => start(dial)}>
            Start
          </button>
        </div>
      </div>
    </main>
  );
}

function Running({ endsAt, onClose }: { endsAt: number; onClose: () => void }) {
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    const letScreenSleep = keepScreenOn();
    // The cleanup clears the interval, so StrictMode's second run can't double the sound.
    const interval = setInterval(() => {
      redraw();
      if (Date.now() < endsAt) return;
      clearInterval(interval);
      letScreenSleep();
      void playSound();
    }, 200);
    return () => {
      clearInterval(interval);
      letScreenSleep();
    };
  }, [endsAt]);

  const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

  return (
    <main className="shell a-screen">
      <div className={left === 0 ? 'a-left a-zero' : 'a-left'} role="timer">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </div>
      <button className="a-stop" onClick={onClose}>
        {left === 0 ? 'Done' : 'Stop'}
      </button>
    </main>
  );
}

/** Steps once on a tap, and keeps stepping while held. */
function StepButton(props: { name: string; sign: string; atEnd: boolean; onStep: () => void }) {
  const timer = useRef<number | undefined>(undefined);
  const release = () => window.clearTimeout(timer.current);
  useEffect(() => release, []);

  const press = () => {
    release();
    props.onStep();
    const repeat = () => {
      props.onStep();
      timer.current = window.setTimeout(repeat, 130);
    };
    timer.current = window.setTimeout(repeat, 450);
  };

  return (
    <button
      className="a-step"
      aria-label={props.name}
      aria-disabled={props.atEnd}
      onPointerDown={(e) => e.button === 0 && press()}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      // detail 0: a click from the keyboard or a screen reader, with no pointer events.
      onClick={(e) => e.detail === 0 && props.onStep()}
    >
      {props.sign}
    </button>
  );
}

function Duration({ seconds }: { seconds: Seconds }) {
  const [amount, unit] = label(seconds).split(' ');
  return (
    <>
      {amount} <small>{unit}</small>
    </>
  );
}

function label(seconds: Seconds) {
  return seconds < 60 ? `${seconds} sec` : `${seconds / 60} min`;
}

function step(from: Seconds, direction: 1 | -1): Seconds {
  return dialSteps[dialSteps.indexOf(from) + direction] ?? from;
}