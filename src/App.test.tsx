import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './App';

/** Called with the frequency of each tone that is started. */
const notes = vi.fn();
/** Called when a sound is cut short. */
const silenced = vi.fn();
let audioState: AudioContextState;

class FakeAudioContext {
  currentTime = 0;
  destination = {};
  get state() {
    return audioState;
  }
  resume() {
    return Promise.resolve();
  }
  createOscillator() {
    const node = {
      frequency: { value: 0 },
      connect: (next: unknown) => next,
      start: () => notes(node.frequency.value),
      stop: () => {},
    };
    return node;
  }
  createGain() {
    return {
      gain: {
        setValueAtTime: () => {},
        exponentialRampToValueAtTime: () => {},
        linearRampToValueAtTime: silenced,
      },
      connect: (next: unknown) => next,
    };
  }
}

// jsdom has no modal dialogs.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('AudioContext', FakeAudioContext);
  vi.stubGlobal('scrollTo', () => {});
  audioState = 'running';
  notes.mockClear();
  silenced.mockClear();
  localStorage.clear();
  history.replaceState(null, '', '/');
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const open = () =>
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const tap = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));
const has = (name: string) => screen.queryByRole('button', { name }) !== null;
const activeRows = () => {
  const list = screen.queryByRole('list', { name: 'Active timers' });
  return list
    ? within(list)
        .getAllByRole('listitem')
        .map((row) => row.textContent)
    : [];
};
const savedLabels = () =>
  screen
    .queryAllByRole('button', { name: /^Start / })
    .map((button) => button.getAttribute('aria-label'));

test('starts with 2, 5 and 10 minutes, and one tap starts a timer', () => {
  open();
  expect(savedLabels()).toEqual(['Start 2:00', 'Start 5:00', 'Start 10:00']);
  expect(activeRows()).toEqual([]);
  tap('Start 5:00');
  expect(activeRows()).toEqual(['5:00 timer5:00']);
  wait(61_000);
  expect(activeRows()).toEqual(['5:00 timer3:59']);
});

test('pauses, resets, resumes and cancels', () => {
  open();
  tap('Start 2:00');
  wait(20_000);
  tap('Pause 2:00 timer');
  wait(60_000);
  expect(activeRows()).toEqual(['Paused · 2:00 timer1:40']);
  tap('Resume 2:00 timer');
  wait(10_000);
  expect(activeRows()).toEqual(['2:00 timer1:30']);
  tap('Pause 2:00 timer');
  tap('Reset 2:00 timer');
  expect(activeRows()).toEqual(['Paused · 2:00 timer2:00']);
  tap('Cancel 2:00 timer');
  expect(activeRows()).toEqual([]);
});

test('zero plays one note, then counts on until Repeat or Stop', () => {
  open();
  tap('Start 2:00');
  wait(119_800);
  expect(notes).not.toHaveBeenCalled();
  wait(200);
  expect(notes).toHaveBeenCalledTimes(1);
  wait(65_000);
  expect(activeRows()).toEqual(['Time’s up · 2:00 timer−1:05']);
  expect(notes).toHaveBeenCalledTimes(1);
  tap('Repeat 2:00 timer');
  expect(activeRows()).toEqual(['2:00 timer2:00']);
  wait(121_000);
  expect(notes).toHaveBeenCalledTimes(2);
  tap('Stop 2:00 timer');
  expect(activeRows()).toEqual([]);
});

test('a blocked note is dropped, not played at the next touch', () => {
  open();
  tap('Start 2:00');
  audioState = 'suspended';
  wait(121_000);
  audioState = 'running';
  fireEvent.pointerUp(window);
  wait(1000);
  expect(notes).not.toHaveBeenCalled();
});

test('a double tap starts one timer and does not reach its buttons', () => {
  open();
  tap('Start 2:00');
  wait(200);
  tap('Start 2:00');
  tap('Pause 2:00 timer');
  tap('Cancel 2:00 timer');
  expect(activeRows()).toEqual(['2:00 timer2:00']);
  wait(400);
  tap('Start 5:00');
  expect(activeRows()).toEqual(['5:00 timer5:00', '2:00 timer2:00']);
});

test('a double tap on Repeat does not cancel the timer', () => {
  open();
  tap('Start 2:00');
  wait(121_000);
  tap('Repeat 2:00 timer');
  wait(200);
  tap('Cancel 2:00 timer');
  expect(activeRows()).toEqual(['2:00 timer2:00']);
});

test('a double tap does not reach the timer that moves under the finger', () => {
  open();
  tap('Start 2:00');
  wait(1000);
  tap('Start 5:00');
  wait(200);
  tap('Pause 2:00 timer');
  expect(activeRows()).toEqual(['5:00 timer5:00', '2:00 timer1:59']);
  wait(1000);
  tap('Cancel 5:00 timer');
  wait(200);
  tap('Cancel 2:00 timer');
  tap('Start 10:00');
  expect(activeRows()).toEqual(['2:00 timer1:58']);
});

test('a tap just after zero does not hit the buttons that replaced the old ones', () => {
  open();
  tap('Start 2:00');
  wait(120_200);
  tap('Repeat 2:00 timer');
  tap('Stop 2:00 timer');
  expect(activeRows()).toEqual(['Time’s up · 2:00 timer−0:00']);
  wait(600);
  tap('Stop 2:00 timer');
  expect(activeRows()).toEqual([]);
});

test('adds, edits and deletes a timer, and remembers it', () => {
  const { unmount } = open();
  tap('Add timer');
  expect(
    screen.getByRole<HTMLButtonElement>('button', { name: 'Save' }).disabled,
  ).toBe(true);
  expect(has('Delete timer')).toBe(false);
  fireEvent.change(screen.getByLabelText('Name'), {
    target: { value: ' Test ' },
  });
  tap('1');
  tap('0');
  tap('Save');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(savedLabels()[0]).toBe('Start 0:10 Test');

  // The first digit replaces the old time.
  tap('Edit 0:10 Test');
  tap('9');
  tap('0');
  tap('Save');
  expect(savedLabels()[0]).toBe('Start 1:30 Test');

  unmount();
  open();
  expect(savedLabels()[0]).toBe('Start 1:30 Test');
  tap('Edit 1:30 Test');
  tap('Delete timer');
  expect(savedLabels()).toEqual(['Start 2:00', 'Start 5:00', 'Start 10:00']);
});

const chooseSound = (name: string) =>
  // Audio may need a moment to start, so the sound comes just after the tap.
  act(async () => {
    fireEvent.click(screen.getByRole('radio', { name }));
  });
const chosenSound = () =>
  screen.getAllByRole<HTMLInputElement>('radio').find((radio) => radio.checked)
    ?.labels?.[0]?.textContent;

test('a timer keeps the sound chosen for it, and plays it at zero', async () => {
  const { unmount } = open();
  tap('Add timer');
  expect(chosenSound()).toBe('Note');
  await chooseSound('Chime');
  expect(chosenSound()).toBe('Chime');
  tap('1');
  tap('0');
  tap('Save');

  unmount();
  open();
  tap('Edit 0:10');
  expect(chosenSound()).toBe('Chime');
  tap('Cancel');
  notes.mockClear();
  tap('Start 0:10');
  wait(1000);
  tap('Pause 0:10 timer');
  tap('Resume 0:10 timer');
  wait(10_000);
  expect(notes.mock.calls).toEqual([[660], [880]]);
});

test('a tapped sound plays, also again, until another one or the end of the sheet', async () => {
  open();
  tap('Add timer');
  await chooseSound('Note');
  await chooseSound('Note');
  expect(notes.mock.calls).toEqual([[620], [620]]);
  expect(silenced).toHaveBeenCalledTimes(1);
  await chooseSound('Bowl');
  expect(silenced).toHaveBeenCalledTimes(2);
  tap('Cancel');
  expect(silenced).toHaveBeenCalledTimes(3);
});

test.each(['Stop', 'Repeat'])(
  '%s ends the sound of that timer only',
  (name) => {
    open();
    tap('Start 5:00');
    wait(180_000);
    tap('Start 2:00');
    wait(121_000);
    // Both end at once, and the upper one, 2:00, gives the sound.
    expect(notes).toHaveBeenCalledTimes(1);
    tap(`${name} 5:00 timer`);
    expect(silenced).not.toHaveBeenCalled();
    wait(1000);
    tap(`${name} 2:00 timer`);
    expect(silenced).toHaveBeenCalledTimes(1);
  },
);

test('cancelling a timer at the very end leaves no sound behind', () => {
  open();
  tap('Start 2:00');
  wait(119_900);
  vi.setSystemTime(Date.now() + 100);
  tap('Cancel 2:00 timer');
  expect(activeRows()).toEqual([]);
  expect(silenced).toHaveBeenCalledTimes(notes.mock.calls.length);
});

test('cancelling the sheet changes nothing', () => {
  open();
  tap('Edit 2:00');
  tap('7');
  tap('Cancel');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(savedLabels()[0]).toBe('Start 2:00');
});

test('a timer that ends while the app is closed is silent when reopened', () => {
  const { unmount } = open();
  tap('Start 2:00');
  wait(60_000);
  unmount();
  vi.setSystemTime(Date.now() + 90_000);
  open();
  expect(activeRows()).toEqual(['Time’s up · 2:00 timer−0:30']);
  expect(notes).not.toHaveBeenCalled();
});

test('writes on changes, not on ticks', () => {
  open();
  tap('Start 2:00');
  const write = vi.spyOn(Storage.prototype, 'setItem');
  wait(60_000);
  expect(write).not.toHaveBeenCalled();
  write.mockRestore();
});

test('fades when left alone, and comes back at a touch but not at zero', () => {
  open();
  const faded = () => screen.getByRole('main').classList.contains('faded');
  wait(20_000);
  expect(faded()).toBe(false);
  tap('Start 2:00');
  wait(11_900);
  expect(faded()).toBe(false);
  wait(110_000);
  expect(activeRows()[0]).toContain('Time’s up');
  expect(faded()).toBe(true);
  fireEvent.pointerDown(window);
  expect(faded()).toBe(false);
});

const atSettings = () =>
  screen.queryByRole('heading', { name: 'Settings' }) !== null;
const chosenTheme = () =>
  screen
    .getAllByRole<HTMLInputElement>('radio')
    .filter((radio) => radio.checked)
    .map((radio) => radio.labels?.[0]?.textContent);
/** Going back or forward takes a moment, in jsdom as in a browser; jsdom waits on the fake clock. */
const goThroughHistory = (go: () => void) =>
  act(async () => {
    const done = new Promise((resolve) =>
      window.addEventListener('popstate', resolve, { once: true }),
    );
    go();
    vi.advanceTimersByTime(1);
    await done;
  });

test('choosing a theme applies and stores it, and stays on Settings', () => {
  const root = document.documentElement;
  open();
  tap('Settings');
  expect(screen.getByRole('radiogroup', { name: 'Themes' })).toBeTruthy();
  expect(chosenTheme()).toEqual(['Ember5:00']);
  expect(localStorage.getItem('timers:theme')).toBeNull();

  fireEvent.click(screen.getByRole('radio', { name: 'Paper' }));
  expect(chosenTheme()).toEqual(['Paper5:00']);
  expect(root.style.getPropertyValue('--color-bg')).toBe('#f7f0e3');
  expect(root.dataset.scheme).toBe('light');
  expect(localStorage.getItem('timers:theme')).toBe('"paper"');
  expect(atSettings()).toBe(true);
});

test('the back arrow and the browser both go back to the timers', async () => {
  open();
  const entries = history.length;
  const doubleTapArrow = () => {
    tap('Back to timers');
    tap('Back to timers');
  };
  for (const back of [doubleTapArrow, () => history.back()]) {
    tap('Settings');
    expect(atSettings()).toBe(true);
    expect(location.hash).toBe('#settings');
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Back to timers' }),
    );
    await goThroughHistory(back);
    expect(atSettings()).toBe(false);
    expect(location.hash).toBe('');
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Settings' }),
    );
  }
  // Settings only ever took the one entry after the timers.
  expect(history.length).toBe(entries + 1);
});

test('Settings reached with Forward closes the sheet for good', async () => {
  open();
  tap('Settings');
  await goThroughHistory(() => tap('Back to timers'));
  tap('Add timer');
  await goThroughHistory(() => history.forward());
  expect(atSettings()).toBe(true);
  await goThroughHistory(() => tap('Back to timers'));
  expect(atSettings()).toBe(false);
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('Settings opened by its address leads to the timers', () => {
  history.replaceState(null, '', '/#settings');
  const entries = history.length;
  open();
  expect(atSettings()).toBe(true);
  tap('Back to timers');
  expect(atSettings()).toBe(false);
  expect(location.hash).toBe('');
  expect(history.length).toBe(entries);
});

test('a timer that ends while Settings is open plays its note', () => {
  open();
  tap('Start 2:00');
  tap('Settings');
  wait(121_000);
  expect(atSettings()).toBe(true);
  expect(notes).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('main').classList.contains('faded')).toBe(true);
});

test('keeps the screen on only while a timer runs', async () => {
  const release = vi.fn(() => Promise.resolve());
  const request = vi.fn(() => Promise.resolve({ release }));
  vi.stubGlobal(
    'navigator',
    Object.assign(Object.create(navigator), { wakeLock: { request } }),
  );
  open();
  expect(request).not.toHaveBeenCalled();
  tap('Start 2:00');
  await act(async () => {});
  expect(request).toHaveBeenCalledTimes(1);
  wait(1000);
  tap('Pause 2:00 timer');
  expect(release).toHaveBeenCalledTimes(1);
});
