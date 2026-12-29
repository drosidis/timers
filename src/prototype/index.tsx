import './derived.css';
import { Switcher } from './Switcher';
import { variants } from './variants';

export default function Prototype() {
  const letter = location.pathname.match(/\/prototype\/([^/]+)/)?.[1];
  const current = letter
    ? variants.find((v) => v.letter.toLowerCase() === letter.toLowerCase())
    : variants[0];
  return (
    <>
      {current ? (
        <current.Page />
      ) : (
        <main className="shell">No such variant.</main>
      )}
      <Switcher current={current} />
    </>
  );
}
