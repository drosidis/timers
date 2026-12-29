import { useEffect, useRef, useState } from 'react';
import { MAX_NAME_LENGTH } from '../timers/limits';
import { digitsToSeconds, secondsToDigits } from '../timers/time';
import type { Draft } from '../useTimers';
import { Keypad } from './Keypad';
import { SoundPicker } from './SoundPicker';
import './TimerSheet.css';

type Props = {
  draft: Draft;
  onSave: (draft: Draft) => void;
  onDelete: (id: string) => void;
  /** Always called last, however the sheet was closed. */
  onClose: () => void;
};

/** The one place to add, change or delete a saved timer. */
export function TimerSheet({ draft, onSave, onDelete, onClose }: Props) {
  const { id } = draft;
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const [name, setName] = useState(draft.name);
  const [soundId, setSoundId] = useState(draft.soundId);
  const [digits, setDigits] = useState(() => secondsToDigits(draft.seconds));
  // When editing, the first digit typed replaces the old time instead of extending it.
  const [replace, setReplace] = useState(id !== undefined);
  const seconds = digitsToSeconds(digits);
  const title = id ? 'Edit timer' : 'New timer';

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  // The dialog closes itself (Escape, Android's back gesture, or this) and then
  // reports it, which also returns the focus to where it was.
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-label={title}
      onClose={onClose}
      onPointerDown={(e) => {
        pressedOutside.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        // Selecting text in the name and letting go outside isn't a tap outside.
        if (pressedOutside.current && e.target === e.currentTarget) close();
      }}
    >
      <form
        className="sheet-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (!seconds) return;
          onSave({ id, name: name.trim(), seconds, soundId });
          close();
        }}
      >
        <div className="sheet-head">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <strong>{title}</strong>
          <button type="submit" className="save" disabled={!seconds}>
            Save
          </button>
        </div>
        <input
          className="name"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          placeholder="Name (optional)"
          aria-label="Name"
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
        />
        <SoundPicker soundId={soundId} onChoose={setSoundId} />
        <Keypad
          digits={digits}
          replace={replace}
          onChange={(next) => {
            setReplace(false);
            setDigits(next);
          }}
        />
        {id && (
          <button
            type="button"
            className="delete"
            onClick={() => {
              onDelete(id);
              close();
            }}
          >
            Delete timer
          </button>
        )}
      </form>
    </dialog>
  );
}
