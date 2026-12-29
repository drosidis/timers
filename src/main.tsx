import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/theme.css';
import './styles/global.css';

const Prototype = lazy(() => import('./prototype'));
const prototypePath = `${import.meta.env.BASE_URL}prototype`;
const isPrototype =
  location.pathname === prototypePath ||
  location.pathname.startsWith(`${prototypePath}/`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isPrototype ? (
      <Suspense>
        <Prototype />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
