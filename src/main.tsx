import { createRoot } from 'react-dom/client';
import { App } from './App';
import { MotionRoot } from './lib/motion';
import { getState } from './lib/storage';
import { go } from './lib/route';
import { loadBreakDraft } from './lib/breakDraft';
import './styles.css';
import './practice.css';

// The app opens on Today after a reload. If a break was on screen in this tab when the page
// went away, open Breaks again: the break continues there.
if (loadBreakDraft(getState())?.open) go('breaks');

createRoot(document.getElementById('root')!).render(
  <MotionRoot>
    <App />
  </MotionRoot>,
);
