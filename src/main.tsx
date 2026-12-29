import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadThemeId } from './device/storage';
import { applyTheme } from './device/useTheme';
import './styles/theme.css';
import './styles/global.css';

applyTheme(loadThemeId());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
