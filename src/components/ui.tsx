import { useEffect, useId, useRef, useState, useSyncExternalStore, type ComponentProps, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, animate, motion, useReducedMotion } from 'motion/react';
import { copyText } from '../lib/clipboard';
import { chime, isPreparingVoice, stopSpeaking, subscribeVoicePreparation } from '../lib/speech';
import { dur, ease, spring } from '../lib/motion';

/* ---------- Question ---------- */
/**
 * Asks the learner before the app deletes something. While the question is open, this tab cannot take what another tab
 * saves, and the other tab would undo a change of old data. So this tab takes those saves before the change.
 */
export async function ask(question: string): Promise<boolean> {
  if (!confirm(question)) return false;
  await new Promise((resolve) => setTimeout(resolve, 100));
  return true;
}

/* ---------- Toast ---------- */
let toastMsg = '';
let toastTimer: ReturnType<typeof setTimeout> | undefined;
const toastSubs = new Set<() => void>();
export function toast(msg: string) {
  toastMsg = msg;
  toastSubs.forEach((f) => f());
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMsg = '';
    toastSubs.forEach((f) => f());
  }, 2200);
}
export function Toaster() {
  const preparing = useSyncExternalStore(subscribeVoicePreparation, isPreparingVoice);
  const msg = useSyncExternalStore(
    (cb) => {
      toastSubs.add(cb);
      return () => toastSubs.delete(cb);
    },
    () => toastMsg,
  );
  return (
    <AnimatePresence>
      {preparing && (
        <motion.div key="voice-progress" className="voice-progress" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <span role="status">Preparing neural voice…</span>
          <button className="btn sm ghost" onClick={stopSpeaking}>Cancel audio</button>
        </motion.div>
      )}
      {msg && (
        <motion.div
          key="toast"
          className="toast"
          role="status"
          aria-live="polite"
          style={{ x: '-50%' }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { duration: dur.base, ease } }}
          exit={{ opacity: 0, transition: { duration: dur.fast } }}
        >
          {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Animated number: counts from 0 to `to` once on mount (instant with reduced motion). */
export function CountUp({ to, duration = 0.6, format = (v: number) => String(Math.round(v)) }: { to: number; duration?: number; format?: (v: number) => string }) {
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (reduce) {
      setV(to);
      return;
    }
    const c = animate(0, to, { duration, ease, onUpdate: setV });
    return () => c.stop();
  }, [to, duration, reduce]);
  return <span className="num">{format(v)}</span>;
}

/** motion.button with a soft press. Use for primary actions. */
export function MotionButton(props: ComponentProps<typeof motion.button>) {
  return <motion.button whileTap={{ scale: 0.97 }} transition={spring} {...props} />;
}

export const matchTone = { exact: 'correct', close: 'close', wrong: 'retry' } as const;
type AnswerTone = (typeof matchTone)[keyof typeof matchTone];

const answerStyle = {
  correct: { className: 'ok', icon: 'check' },
  close: { className: 'close', icon: 'info' },
  retry: { className: 'no', icon: 'retry' },
};

export function AnswerFeedback({ tone, children, instant, announce = true }: {
  tone: AnswerTone; children: ReactNode; instant?: boolean; announce?: boolean;
}) {
  const style = answerStyle[tone];
  return (
    <div className={`feedback answer-feedback ${style.className}`} role={announce ? 'status' : undefined} data-animate={!instant}>
      <span className="answer-feedback-icon"><Icon name={style.icon} size={15} /></span>
      <div className="answer-feedback-body">{children}</div>
    </div>
  );
}

/* ---------- Keyboard ---------- */
export const isTyping = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
};

/** True when Enter would already activate a focused control (avoid double actions). */
export const onControl = (e: KeyboardEvent) => !!(e.target as HTMLElement | null)?.closest?.('button, a, summary, select, [role="button"]');

export function useKey(handler: (e: KeyboardEvent) => void, deps: unknown[]) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const fn = (e: KeyboardEvent) => ref.current(e);
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Keeps the keyboard focus in an area while it is on the screen. When the control that has the focus goes away
 * with its step, the browser moves the focus to the page body, and a screen reader loses its place: the area takes it.
 * A press of the mouse on an empty place is the learner's own choice, so that stays as it is. The area needs tabIndex={-1}.
 */
export function useKeepFocus(area: RefObject<HTMLElement | null>, on = true) {
  useEffect(() => {
    const el = area.current;
    if (!on || !el) return;
    let last: Element | null = document.activeElement;
    let pressed = -1000;
    const take = () => { if (document.activeElement === document.body) el.focus({ preventScroll: true }); };
    const focused = (e: FocusEvent) => { last = e.target as Element; };
    const press = () => { pressed = performance.now(); };
    const left = (e: FocusEvent) => {
      if (e.relatedTarget) return; // the focus went to another control
      const byHand = performance.now() - pressed < 50;
      // A browser can send this event while the page is still changing, so the check waits until the change is done.
      queueMicrotask(() => {
        if (document.activeElement !== document.body) return; // the window lost the focus: the control still has it
        if (byHand) last = null;
        else take();
      });
    };
    // Some browsers send no event when they remove the control that has the focus.
    const watch = new MutationObserver(() => {
      if (!last || last.isConnected) return;
      last = null;
      take();
    });
    document.addEventListener('focusin', focused);
    document.addEventListener('focusout', left);
    document.addEventListener('mousedown', press, true);
    watch.observe(document.body, { childList: true, subtree: true });
    take();
    return () => {
      document.removeEventListener('focusin', focused);
      document.removeEventListener('focusout', left);
      document.removeEventListener('mousedown', press, true);
      watch.disconnect();
    };
  }, [area, on]);
}

/* ---------- Buttons ---------- */
export function CopyButton({ text, label = 'Copy prompt', done = 'Copied. Paste it in ChatGPT', className = 'btn' }: { text: string; label?: string; done?: string; className?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      className={className}
      onClick={async () => {
        const res = await copyText(text);
        if (res) chime('saved');
        setOk(res);
        toast(res ? done : 'Could not copy. Select the text and press ⌘C.');
        setTimeout(() => setOk(false), 2000);
      }}
    >
      <span style={{ display: 'inline-grid', width: 16, height: 16 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={ok ? 'check' : 'copy'}
            style={{ display: 'inline-grid', gridArea: '1 / 1' }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: dur.fast, ease } }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.1 } }}
          >
            <Icon name={ok ? 'check' : 'copy'} />
          </motion.span>
        </AnimatePresence>
      </span>
      {ok ? 'Copied' : label}
    </button>
  );
}

export function Scale({ value, onChange, max = 5, label }: { value?: number; onChange: (v: number) => void; max?: number; label: string }) {
  const id = useId();
  return (
    <div className="scale" role="group" aria-label={label}>
      {Array.from({ length: max }, (_, i) => i + 1).map((v) => {
        const on = value === v;
        return (
          <motion.button
            key={v}
            aria-pressed={on}
            onClick={() => onChange(v)}
            aria-label={`${v} of ${max}`}
            whileTap={{ scale: 0.92 }}
            transition={spring}
          >
            {on && (
              <motion.span
                layoutId={`scale-${id}`}
                aria-hidden="true"
                transition={spring}
                className="scale-selected"
              />
            )}
            <span style={{ position: 'relative', zIndex: 1 }}>{v}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function Es({ children }: { children: ReactNode }) {
  return <p className="help">{children}</p>;
}

/* ---------- Icons (SF Symbols-like, 1.6 stroke) ---------- */
const paths: Record<string, ReactNode> = {
  back: <path d="m15 6-6 6 6 6" />,
  star: <path d="m12 2.5 2.9 5.9 6.6 1-4.8 4.7 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6-4.8-4.7 6.6-1Z" />,
  rest: <path d="M20.5 15a8.5 8.5 0 0 1-11.6-11A8.8 8.8 0 1 0 20.5 15Z" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  today: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  plan: <><rect x="3" y="4" width="18" height="17" rx="3" /><path d="M3 9h18M8 2v4M16 2v4" /></>,
  progress: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  notebook: <><path d="M5 3h11a3 3 0 0 1 3 3v15H8a3 3 0 0 1-3-3z" /><path d="M5 18a3 3 0 0 1 3-3h11M9 7h6" /></>,
  coach: <><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" /></>,
  library: <><path d="M4 4v16M8.5 4v16M4 4h4.5M4 20h4.5M4 8h4.5" /><path d="m12.5 5 4-1 4 15.2-4 1z" /></>,
  video: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M10 9v6l5-3z" /></>,
  method: <><path d="M12 3 2 8l10 5 10-5-10-5z" /><path d="M6 10.5V16c2 2 10 2 12 0v-5.5" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" /></>,
  play: <path d="M7 4.5v15l12-7.5z" />,
  pause: <><path d="M8 5v14M16 5v14" /></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2.5" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  retry: <path d="M4 11a8 8 0 1 1 1.6 5.8M4 5v6h6" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  park: <><path d="M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3z" /><path d="M9.5 20.5h5" /></>,
  speaker: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></>,
  turtle: <><path d="M4 15c0-4 3.6-7 8-7s8 3 8 7z" /><path d="M7 15v2.5M17 15v2.5M20 13l2-1" /></>,
  download: <><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" /></>,
  upload: <><path d="M12 20V9M7 13.5l5-5 5 5M5 4h14" /></>,
  quote: <><path d="M5 11h4v6H5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM5 11c0-3 1.5-5 4-6M15 11h4v6h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM15 11c0-3 1.5-5 4-6" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" /></>,
  pen: <><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  cup: <><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2.5" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  calendar: <><rect x="3" y="4" width="18" height="17" rx="3" /><path d="M3 9h18M8 2v4M16 2v4M12 13v4M10 15h4" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
};

export function Icon({ name, size }: { name: keyof typeof paths | string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size ?? 16} height={size ?? 16} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
