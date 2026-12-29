import { useEffect, useRef, useState } from 'react';
import { Keypad } from './Keypad';
import type { SavedTimer } from './model';
import { digitsToSeconds, secondsToDigits } from './time';

export type Draft = Omit<SavedTimer, 'id'> & { id?: string };

type Props = {
  draft: Draft;
  onSave: (draft: Draft) => void;
  onDelete: (id: string) => void;
  onCancel: () => void;
};

/** The one place to add, change or delete a timer. */
export function Editor({ draft, onSave, onDelete, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(draft.name);
  const [digits, setDigits] = useState(secondsToDigits(draft.seconds));
  const seconds = digitsToSeconds(digits);
  const id = draft.id;
  // When editing, the first digit typed replaces the old time instead of extending it.
  const [untouched, setUntouched] = useState(Boolean(id));

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="e-sheet"
      aria-label={id ? 'Edit timer' : 'New timer'}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <form
        className="e-sheet-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (seconds) onSave({ id, name: name.trim(), seconds });
        }}
      >
        <div className="e-sheet-head">
          <button type="button" className="e-text" onClick={onCancel}>
            Cancel
          </button>
          <strong>{id ? 'Edit timer' : 'New timer'}</strong>
          <button type="submit" className="e-text e-accent" disabled={!seconds}>
            Save
          </button>
        </div>
        <input
          className="e-name"
          value={name}
          maxLength={40}
          placeholder="Name (optional)"
          aria-label="Name"
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
        />
        <Keypad
          digits={digits}
          replace={untouched}
          onChange={(next) => {
            setUntouched(false);
            setDigits(next);
          }}
        />
        {id && (
          <button
            type="button"
            className="e-text e-delete"
            onClick={() => onDelete(id)}
          >
            Delete timer
          </button>
        )}
      </form>
    </dialog>
  );
}
