import { createRoot } from 'react-dom/client';
import { App } from './App';
import { MotionRoot } from './lib/motion';
import './styles.css';
import './practice.css';

createRoot(document.getElementById('root')!).render(
  <MotionRoot>
    <App />
  </MotionRoot>,
);
