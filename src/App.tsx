import { useEffect, useRef, type ReactElement } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { page, spring, dur, ease } from './lib/motion';
import { useStore } from './lib/storage';
import { showTheme } from './lib/showTheme';
import { useRoute, go, openLibrary, type Route } from './lib/route';
import { loadVoices, stopSpeaking } from './lib/speech';
import { currentSession, doneCount } from './lib/plan';
import { SESSIONS, TOTAL_SESSIONS, positionOf } from './content';
import { Icon, Toaster } from './components/ui';
import { RecoveryNotice } from './components/RecoveryNotice';
import { SaveNotice } from './components/SaveNotice';
import { Today } from './screens/Today';
import { Session } from './screens/Session';
import { Library } from './screens/Library';
import { Plan } from './screens/Plan';
import { Progress } from './screens/Progress';
import { Notebook } from './screens/Notebook';
import { Coach } from './screens/Coach';
import { Method } from './screens/Method';
import { Settings } from './screens/Settings';
import { Breaks } from './screens/Breaks';
import { Interview } from './screens/Interview';
import { Journal } from './screens/Journal';
import { Phrases } from './screens/Phrases';
import { Pronounce } from './screens/Pronounce';

const navigation: { title: string; items: { id: Exclude<Route, 'session'>; label: string; icon: string }[] }[] = [
  { title: 'Course', items: [
    { id: 'today', label: 'Today', icon: 'today' },
    { id: 'plan', label: 'Plan', icon: 'plan' },
    { id: 'progress', label: 'Progress', icon: 'progress' },
  ] },
  { title: 'Practice', items: [
    { id: 'library', label: 'Library', icon: 'library' },
    { id: 'breaks', label: 'Breaks', icon: 'cup' },
    { id: 'notebook', label: 'Notebook', icon: 'notebook' },
    { id: 'pronounce', label: 'Pronunciation', icon: 'mic' },
    { id: 'interview', label: 'Interview prep', icon: 'briefcase' },
    { id: 'phrases', label: 'Phrases', icon: 'quote' },
    { id: 'journal', label: 'Journal', icon: 'pen' },
  ] },
  { title: 'Tools', items: [
    { id: 'coach', label: 'ChatGPT coach', icon: 'coach' },
    { id: 'method', label: 'Method', icon: 'method' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ] },
];

function useTheme() {
  const theme = useStore((s) => s.settings.theme);
  const palette = useStore((s) => s.settings.palette);
  const ownColors = useStore((s) => s.settings.ownColors);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const apply = () => showTheme({ theme, palette, ownColors });
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme, palette, ownColors]);
}

function Menu({ current }: { current: Route }) {
  const bar = useRef<HTMLElement>(null);
  // On a phone the menu is one row that scrolls: keep the button of the open page in view.
  useEffect(() => {
    const nav = bar.current;
    const box = nav?.querySelector('[aria-current="page"]')?.getBoundingClientRect();
    if (!nav || !box) return;
    const row = nav.getBoundingClientRect();
    nav.scrollTo({ left: nav.scrollLeft + box.left - row.left - (row.width - box.width) / 2 });
  }, [current]);
  return (
    <nav className="nav" aria-label="Main" ref={bar}>
      {navigation.map(({ title, items }) => (
        <div key={title} className="nav-group">
          <h2>{title}</h2>
          {items.map((item) => {
            const on = current === item.id;
            return (
              <motion.button
                key={item.id}
                aria-current={on ? 'page' : undefined}
                whileTap={{ scale: 0.98 }}
                onClick={(e) => {
                  // A mouse or touch click leaves the focus on this button, and Enter would press it again.
                  // The keyboard keeps its focus (detail is 0 for a key press).
                  if (e.detail > 0) e.currentTarget.blur();
                  go(item.id);
                }}
              >
                {on && <motion.span layoutId="nav-pill" className="nav-selected" aria-hidden="true" transition={spring} />}
                <span className="nav-label"><Icon name={item.icon} size={17} />{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function App() {
  useTheme();
  const route = useRoute();
  const active = useStore((s) => s.active);
  const st = useStore((s) => s);
  useEffect(() => {
    loadVoices();
  }, []);
  useEffect(() => () => stopSpeaking(), [route]);
  useEffect(() => {
    if (route === 'session' && !active) go('today');
  }, [route, active]);

  const inSession = route === 'session' && !!active;
  const pageKey: Exclude<Route, 'session'> = route === 'session' ? 'today' : route;

  const n = currentSession(st);
  const completed = doneCount(st);
  const pages: Record<Exclude<Route, 'session'>, ReactElement> = {
    today: <Today />,
    plan: <Plan />,
    library: <Library />,
    progress: <Progress />,
    notebook: <Notebook />,
    coach: <Coach />,
    method: <Method />,
    settings: <Settings />,
    breaks: <Breaks />,
    interview: <Interview />,
    journal: <Journal />,
    phrases: <Phrases />,
    pronounce: <Pronounce />,
  };

  return (
    <>
      <RecoveryNotice />
      {/* The Journal has its own message, next to the text that was not saved. */}
      {(inSession || pageKey !== 'journal') && <SaveNotice />}
      <AnimatePresence mode="wait" initial={false}>
        {inSession ? (
          <motion.div
            key="session"
            style={{ height: '100%' }}
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.3, ease } }}
            exit={{ opacity: 0, scale: 0.99, transition: { duration: dur.fast, ease } }}
          >
            <Session onExit={(n) => (SESSIONS[n].topic ? openLibrary(SESSIONS[n].topic) : go('today'))} />
          </motion.div>
        ) : (
          <motion.div
            key="shell"
            className="shell"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: dur.base, ease } }}
            exit={{ opacity: 0, transition: { duration: dur.fast, ease } }}
          >
            <aside className="sidebar">
              <div className="brand">
                <span className="brand-mark" aria-hidden="true"><Icon name="notebook" /></span>
                <b>English Daily</b>
              </div>
              <Menu current={pageKey} />
              <button className="sidebar-foot" onClick={() => go('progress')}>
                <span className="spread"><strong>Course progress</strong><span className="num">{completed}/{TOTAL_SESSIONS}</span></span>
                <span className="sidebar-meter"><motion.span animate={{ scaleX: completed / TOTAL_SESSIONS }} transition={spring} /></span>
                <span>{completed === TOTAL_SESSIONS ? 'Course completed' : `Next session · ${positionOf(n)}`}</span>
              </button>
            </aside>
            <main className="main">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={pageKey} variants={page} initial="hidden" animate="show" exit="exit">
                  {pages[pageKey]}
                </motion.div>
              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
      <Toaster />
    </>
  );
}
