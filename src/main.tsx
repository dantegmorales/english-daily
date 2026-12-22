import { createRoot } from 'react-dom/client';
import { App } from './App';
import { MotionRoot } from './lib/motion';
import { getState } from './lib/storage';
import { go } from './lib/route';
import { loadBreakDraft } from './lib/breakDraft';
import { showTheme } from './lib/showTheme';
import './styles.css';
import './practice.css';

// The colors go on the page before the first screen, so the page never shows the colors of another theme.
showTheme(getState().settings);

// The app opens on Today after a reload. If a break was on screen in this tab when the page
// went away, open Breaks again: the break continues there.
if (loadBreakDraft(getState())?.open) go('breaks');

createRoot(document.getElementById('root')!).render(
  <MotionRoot>
    <App />
  </MotionRoot>,
);
