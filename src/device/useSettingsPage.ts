import { useEffect, useRef, useState } from 'react';

const HASH = '#settings';

/** Marks a history entry that has the timers right before it. Survives a reload. */
type EntryState = { openedFromTimers?: boolean } | null;

const isAtSettings = () => location.hash === HASH;

/** Settings has its own address, so that the back gesture closes it. */
export function useSettingsPage() {
  const [isOpen, setIsOpen] = useState(isAtSettings);
  const goingBack = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      goingBack.current = false;
      setIsOpen(isAtSettings());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  return {
    isOpen,
    open() {
      const state: EntryState = { openedFromTimers: true };
      history.pushState(state, '', HASH);
      setIsOpen(true);
    },
    close() {
      if ((history.state as EntryState)?.openedFromTimers) {
        // Takes a moment, then closes the page through `popstate`. Meanwhile a
        // second tap must not go back once more.
        if (goingBack.current) return;
        goingBack.current = true;
        history.back();
      } else {
        setIsOpen(false);
        history.replaceState(null, '', location.pathname + location.search);
      }
    },
  };
}
