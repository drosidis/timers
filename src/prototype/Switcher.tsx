import { useState } from 'react';
import './switcher.css';
import { variants, type Variant } from './variants';

export function Switcher({ current }: { current?: Variant }) {
  const [open, setOpen] = useState(false);
  const [showModel, setShowModel] = useState(false);
  return (
    <aside className="proto-switcher">
      {open && (
        <div className="proto-panel">
          <nav>
            {variants.map((v) => (
              <a
                key={v.letter}
                href={`${import.meta.env.BASE_URL}prototype/${v.letter.toLowerCase()}`}
                aria-current={v === current ? 'page' : undefined}
              >
                {v.letter}
              </a>
            ))}
          </nav>
          {current && (
            <>
              <strong>{current.name}</strong>
              <p>{current.summary}</p>
              <button onClick={() => setShowModel(!showModel)}>
                {showModel ? 'Hide model' : 'Show model'}
              </button>
              {showModel && <pre>{current.modelSource}</pre>}
            </>
          )}
        </div>
      )}
      <button
        className="proto-toggle"
        aria-expanded={open}
        aria-label="Prototype variants"
        onClick={() => setOpen(!open)}
      >
        {open ? '×' : (current?.letter ?? '?')}
      </button>
    </aside>
  );
}
