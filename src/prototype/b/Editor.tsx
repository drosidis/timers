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

/** Bottom sheet to add or edit a saved timer. */
export function Editor({ draft, onSave, onDelete, onCancel }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState(draft.name);
  const [digits, setDigits] = useState(secondsToDigits(draft.seconds));
  const seconds = digitsToSeconds(digits);
  const id = draft.id;

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="b-sheet"
      aria-label={id ? 'Edit saved timer' : 'New saved timer'}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <form
        className="b-sheet-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (seconds) onSave({ id, name: name.trim(), seconds });
        }}
      >
        <div className="b-sheet-head">
          <button type="button" className="b-text" onClick={onCancel}>
            Cancel
          </button>
          <strong>{id ? 'Edit timer' : 'New saved timer'}</strong>
          <button type="submit" className="b-text b-accent" disabled={!seconds}>
            Save
          </button>
        </div>
        <input
          className="b-name"
          value={name}
          maxLength={40}
          placeholder="Name (optional)"
          aria-label="Name"
          autoComplete="off"
          onChange={(e) => setName(e.target.value)}
        />
        <Keypad digits={digits} onChange={setDigits} />
        {id && (
          <button type="button" className="b-text b-delete" onClick={() => onDelete(id)}>
            Delete timer
          </button>
        )}
      </form>
    </dialog>
  );
}
