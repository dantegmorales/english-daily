import { resumePoint } from '../lib/resume';
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react';
import { slide, reveal, fadeUp, stagger, ease } from '../lib/motion';
import { getState, setState, useStore, type ActiveSession, type SessionRecord, type ScoreKey } from '../lib/storage';
import { dayDone, isLibraryLesson, blocksFor, hasTwoParts, keepsResult, partBlocks, partStart, blockSecondsOf, sessionOf, sessionLabel, STRAND_LABEL, PART_LABEL, partPosition, type BlockId } from '../lib/plan';
import { chime, stopSpeaking } from '../lib/speech';
import { nextInTopic } from '../lib/library';
import { speakPrompt } from '../lib/prompts';
import { finishRecord, secondsBetween, HIDDEN_LIMIT } from '../lib/session';
import { SESSIONS, isLibrary, nextInPlan, positionOf, sessionName, topicOf } from '../content';
import { Track } from '../components/Track';
import { CoachPromptLink } from '../components/CoachFeedback';
import { ParkSheet } from '../components/ParkSheet';
import { SCORE_LABEL } from '../components/SessionResults';
import { Icon, Scale, useKey, useKeepFocus, isTyping, onControl, CountUp, MotionButton } from '../components/ui';
import type { BlockProps } from './blocks/types';
import { Recall, Focus, Retell, Speak, Write, Mixed, Reflect } from './blocks/Blocks';
import { Read, Words } from './blocks/Study';
import { Intro, Placement, Setup, Celebrate } from './blocks/Special';
import { Prep, Feedback } from './blocks/Call';

const COMPONENTS: Record<BlockId, ComponentType<BlockProps>> = {
  intro: Intro,
  placement: Placement,
  setup: Setup,
  recall: Recall,
  words: Words,
  read: Read,
  focus: Focus,
  retell: Retell,
  speak: Speak,
  write: Write,
  mixed: Mixed,
  mock: Speak,
  reflect: Reflect,
  celebrate: Celebrate,
  prep: Prep,
  feedback: Feedback,
};

const EMPTY: ActiveSession = { n: 1, practice: false, step: 0, startedAt: '', elapsed: [], rec: { n: 1, startedAt: '', seconds: 0, score: {}, wrong: [] }, scratch: {} };

const fmt = (sec: number) => {
  const s = Math.abs(Math.round(sec));
  return `${sec < 0 ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

/** Seconds between two saves of the clock. */
const SAVE_EVERY = 5;

/**
 * The seconds in a block: what this tab counted there. Another tab can have the same session open too. So it is the
 * saved time when this tab did not count in that block yet, or when it is a whole save behind.
 */
const timeIn = (block: string, counted: { block: string; secs: number }, saved: number) =>
  counted.block === block && saved < counted.secs + SAVE_EVERY ? counted.secs : saved;

export function Session({ onExit }: { onExit: (n: number) => void }) {
  const activeMaybe = useStore((s) => s.active);
  const active = activeMaybe ?? EMPTY;
  const n = active.n;
  const s = sessionOf(n);
  const blocks = blocksFor(n);
  const step = active.step;
  const block = blocks[step];
  const [paused, setPaused] = useState(false);
  const [park, setPark] = useState(false);
  const parkOpener = useRef<HTMLElement | null>(null);
  const saved = active.elapsed[step] ?? 0;
  const place = `${active.startedAt}:${active.practice}:${step}`;
  const [counted, setCounted] = useState({ block: place, secs: saved });
  const secs = timeIn(place, counted, saved);
  // The saved clock when this tab was last on screen. When it changes while this tab is hidden, the learner is in the
  // session in another tab. Then this tab does not count and does not ring.
  const clock = `${place}:${saved}`;
  const onScreen = useRef(clock);
  useEffect(() => {
    if (!document.hidden) onScreen.current = clock;
  });
  const chimed = useRef(false);
  const prevStep = useRef(step);
  const dir = step >= prevStep.current ? 1 : -1;
  useEffect(() => {
    prevStep.current = step;
  }, [step]);
  const [timerScope, runTimer] = useAnimate();
  const stage = useRef<HTMLElement>(null);
  useKeepFocus(stage, !!activeMaybe);
  const reduce = useReducedMotion();
  const blockId = block?.id;
  const pp = partPosition(n, step);
  const twoParts = hasTwoParts(n);
  const repeat = useStore((st) => !!st.active && !keepsResult(st, st.active));

  useEffect(() => {
    chimed.current = false;
    stopSpeaking();
    window.scrollTo({ top: 0 });
  }, [step]);

  useEffect(() => {
    if (paused || park || !blockId) return;
    // Chrome runs the timers of a hidden tab once a minute, so each tick adds the real time since the last one.
    let last = Date.now();
    let away = 0; // seconds counted since this tab was hidden
    const count = (hidden: boolean) => {
      const now = Date.now();
      const passed = secondsBetween(last, now);
      // Less than half a second waits for the next tick. After a sleep, the clock starts again from now.
      last = passed ? last + passed * 1000 : Math.abs(now - last) < 1000 ? last : now;
      const savedNow = getState().active?.elapsed[step] ?? 0;
      if (hidden && onScreen.current !== `${place}:${savedNow}`) return;
      const add = Math.min(passed, HIDDEN_LIMIT - away);
      away = document.hidden ? away + add : 0;
      if (add) setCounted((c) => ({ block: place, secs: timeIn(place, c, savedNow) + add }));
    };
    const t = setInterval(() => count(document.hidden), 1000);
    // Back on screen: this adds the time since the last tick, which was in the hidden tab.
    const onShow = () => {
      if (!document.hidden) count(true);
    };
    document.addEventListener('visibilitychange', onShow);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', onShow);
    };
  }, [paused, park, place, step, blockId]);

  // Saves the clock every 5 s, and when this tab leaves the screen. A hidden tab counts (in Part 2 the call can be in
  // another tab), but it saves only when it closes: only the tab that the learner uses changes the saved data.
  useEffect(() => {
    const saveClock = () => {
      if (secs <= saved) return;
      onScreen.current = `${place}:${secs}`;
      setState((st) => {
        if (!st.active) return st;
        const elapsed = [...st.active.elapsed];
        elapsed[step] = secs;
        return { ...st, active: { ...st.active, elapsed } };
      });
    };
    if (Math.floor(secs / SAVE_EVERY) > Math.floor(saved / SAVE_EVERY) && !document.hidden) saveClock();
    const onHide = () => {
      if (document.hidden) saveClock();
    };
    const onClose = () => {
      const savedNow = getState().active?.elapsed[step] ?? 0;
      if (onScreen.current === `${place}:${savedNow}`) saveClock();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onClose);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onClose);
    };
  }, [secs, saved, place, step]);

  const planned = (block?.minutes ?? 0) * 60;
  const remaining = planned - secs;
  useEffect(() => {
    if (blockId && remaining <= 0 && !chimed.current) {
      chimed.current = true;
      if (!document.hidden || onScreen.current === clock) chime('end');
      // one gentle pulse, never a loop
      if (!reduce && remaining === 0 && timerScope.current) runTimer(timerScope.current, { scale: [1, 1.08, 1] }, { duration: 0.5, ease });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, blockId, reduce, runTimer, timerScope]);

  const openPark = () => {
    parkOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPark(true);
  };
  const closePark = () => {
    setPark(false);
    requestAnimationFrame(() => parkOpener.current?.focus());
  };

  useKey((e) => {
    if (e.altKey && e.code === 'KeyP') {
      e.preventDefault();
      openPark();
    }
  }, []);

  const goTo = (i: number) => {
    if (i !== step) chime('advance');
    setState((st) => {
      if (!st.active) return st;
      const elapsed = [...st.active.elapsed];
      elapsed[st.active.step] = secs;
      return { ...st, active: { ...st.active, step: i, elapsed } };
    });
  };

  const update = (fn: (r: SessionRecord) => SessionRecord) =>
    setState((st) => (st.active ? { ...st, active: { ...st.active, rec: fn(st.active.rec) } } : st));

  /** Ends Part 1 at work: saves the keyboard work and returns to Today for Part 2. */
  const completePart1 = () => {
    setState((st) => {
      if (!st.active) return st;
      const elapsed = [...st.active.elapsed];
      elapsed[st.active.step] = secs;
      const rec: SessionRecord = {
        ...st.active.rec,
        part1FinishedAt: st.active.rec.part1FinishedAt ?? new Date().toISOString(),
        seconds: elapsed.reduce((a, b) => a + (b || 0), 0),
        blockSeconds: blockSecondsOf(n, elapsed),
      };
      return { ...st, records: { ...st.records, [n]: rec }, active: undefined };
    });
  };

  /** Footer "next" button from a block. The Part 1 boundary saves and exits. */
  const advance = () => {
    const next = step + 1;
    if (block?.part === 'desk' && blocks[next]?.part === 'call' && !active.practice && !active.rec.part1FinishedAt) {
      completePart1();
      chime('complete');
      onExit(n);
      return;
    }
    goTo(next);
  };

  const Comp = block ? COMPONENTS[block.id] : null;
  if (!activeMaybe) return null;
  const totalPlanned = blocks.reduce((a, b) => a + b.minutes, 0);
  // A Part 2 draft does not keep the Part 1 exercises, so the summary only links back to Part 2.
  const trackPart = block?.part ?? (active.practice ? undefined : 'call');
  const trackBlocks = trackPart ? partBlocks(n, trackPart) : blocks;
  const trackStart = trackPart ? partStart(n, trackPart) : 0;
  const trackCurrent = block ? step - trackStart : trackBlocks.length;
  const jumpWithinPart = (i: number) => goTo(trackStart + i);

  return (
    <div className="focus">
      <header className="topbar" inert={park}>
        <button
          className="btn ghost sm"
          onClick={() => {
            goTo(step);
            onExit(n);
          }}
          title="Your progress is saved. You can continue later."
        >
          <Icon name="close" /> Pause and exit
        </button>
        <div className="session-track">
          <span className="session-track-title small muted">
            {trackPart && twoParts ? `${PART_LABEL[trackPart]} · ` : ''}{sessionName(n)} · {s.title}
          </span>
          <Track blocks={trackBlocks} current={trackCurrent} progress={planned ? Math.min(1, secs / planned) : 0} onJump={jumpWithinPart} />
        </div>
        <div className="top-actions">
          {block && (
            <button ref={timerScope} className={`timer ${remaining < 0 ? 'over' : ''} ${paused ? 'paused' : ''}`} onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Resume timer' : 'Pause timer'}>
              <span className="num">{fmt(remaining)}</span>
              <span className="small faint">{paused ? 'paused' : remaining < 0 ? 'over' : 'left'}</span>
            </button>
          )}
          <button className="btn sm" onClick={openPark} title="Park a thought (⌥P)">
            <Icon name="park" /> Park <span className="kbd">⌥P</span>
          </button>
        </div>
      </header>

      <main className="stage" inert={park} ref={stage} tabIndex={-1}>
        {/* A screen reader says where the learner is after each step. */}
        <p className="sr-only" role="status">{block ? resumePoint(active).label : 'Session summary'}</p>
        {repeat && <div className="timeup">Practice mode: this repeat does not change your plan, your scores or your review cards.</div>}
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          {block && Comp ? (
            <motion.div key={`${n}-${step}`} custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
              <div className="block-head" style={{ ['--block-color' as string]: `var(--${block.strand})` }}>
                <div className="step">
                  <span className="dot" style={{ background: `var(--${block.strand})` }} />
                  <span>
                    {pp && twoParts ? `${PART_LABEL[pp.part]} · Block ${pp.index + 1} of ${pp.count}` : `Block ${step + 1} of ${blocks.length}`}, {block.minutes} min, {STRAND_LABEL[block.strand].toLowerCase()}
                  </span>
                </div>
                <h1>{block.title}</h1>
                <p className="help">{resumePoint(active).cue}</p>
              </div>
              <AnimatePresence initial={false}>
                {remaining < 0 && (
                  <motion.div key="timeup" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
                    <div className="timeup">
                      <Icon name="today" /> Time is up for this block. Finish the item you are on and continue; you can always come back later.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <Comp key={`${n}-${step}`} n={n} s={s} block={block} step={step} practice={repeat} rec={active.rec} update={update} done={advance} />
            </motion.div>
          ) : (
            <motion.div key="close" custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
              <Close totalPlanned={totalPlanned} onFinish={() => onExit(n)} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <AnimatePresence>{park && <ParkSheet key="park" session={n} onClose={closePark} />}</AnimatePresence>
    </div>
  );
}

/* ======================= Close ======================= */
const formatCoachScore = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format;

function Close({ totalPlanned, onFinish }: { totalPlanned: number; onFinish: () => void }) {
  const active = useStore((s) => s.active) ?? EMPTY;
  const parked = useStore((s) => s.parked);
  const rec = active.rec;
  const n = active.n;
  const [rating, setRating] = useState<number | undefined>(rec.selfRating);
  const minutes = Math.round(active.elapsed.reduce((a, b) => a + (b || 0), 0) / 60);
  const open = parked.filter((p) => !p.done);
  const nextN = nextInPlan(n);
  const { topic, speak } = SESSIONS[n];
  const nextHere = useStore((s) => (topic ? nextInTopic(s, topic, n) : undefined));

  const countsToday = useStore((s) => isLibraryLesson(n) && !!s.active && keepsResult(s, s.active) && !dayDone(s));

  const finish = () => {
    chime('complete');
    setState((st) => {
      if (!st.active) return st;
      const record = finishRecord(st.active, rating, st.records[n]);
      return {
        ...st,
        records: keepsResult(st, st.active) ? { ...st.records, [n]: record } : st.records,
        active: undefined,
      };
    });
    onFinish();
  };
  useKey((e) => {
    if (e.key === 'Enter' && !isTyping(e) && !onControl(e)) finish();
  }, [rating]);

  const scores = (Object.keys(SCORE_LABEL) as ScoreKey[]).filter((k) => rec.score[k]);

  return (
    <motion.div className="stack-lg" variants={stagger(0.08, 0.05)} initial="hidden" animate="show">
      <motion.div className="block-head" style={{ marginBottom: 0 }} variants={fadeUp}>
        <div className="step">{sessionName(n)} complete</div>
        <h1>{minutes > 0 ? `Nice work. That's ${minutes} minute${minutes === 1 ? '' : 's'} of English.` : 'Nice work.'}</h1>
        <p className="help">Plan: {totalPlanned} min. You do not need to be perfect.{isLibrary(n) ? (countsToday ? ' This lesson counts as your session of the day.' : '') : ' Just come back tomorrow.'}</p>
      </motion.div>

      {(scores.length > 0 || rec.speakScore || rec.writeScore) ? (
        <motion.table className="data" variants={fadeUp}>
          <motion.tbody variants={stagger(0.06, 0.1)} initial="hidden" animate="show">
            {scores.map((k) => {
              const [c, t] = rec.score[k]!;
              return (
                <motion.tr key={k} variants={rowIn}>
                  <td className="muted">{SCORE_LABEL[k]}</td>
                  <td className="num">
                    {k === 'dictation' || k === 'order' ? (
                      <CountUp to={Math.round((c / Math.max(1, t)) * 100)} format={(v) => `${Math.round(v)}%`} />
                    ) : (
                      <>
                        <CountUp to={c} /> / {t}
                      </>
                    )}
                  </td>
                </motion.tr>
              );
            })}
            {rec.speakScore && (
              <motion.tr variants={rowIn}>
                <td className="muted">Speaking (ChatGPT)</td>
                <td className="num">
                  <CountUp to={rec.speakScore} format={formatCoachScore} /> / 5
                </td>
              </motion.tr>
            )}
            {rec.writeScore && (
              <motion.tr variants={rowIn}>
                <td className="muted">Writing (ChatGPT)</td>
                <td className="num">
                  <CountUp to={rec.writeScore} format={formatCoachScore} /> / 5
                </td>
              </motion.tr>
            )}
          </motion.tbody>
        </motion.table>
      ) : null}

      <motion.div className="spread" variants={fadeUp}>
        <span>How did this session feel?</span>
        <Scale label="Session rating" value={rating} onChange={setRating} />
      </motion.div>

      {open.length > 0 && (
        <motion.div className="panel stack" variants={fadeUp}>
          <h3>Parked thoughts</h3>
          <p className="help">Now decide what to do with each idea you parked.</p>
          <div className="list">
            {open.map((p) => (
              <div className="list-row" key={p.id}>
                <span className="grow">{p.text}</span>
                <span className="small faint">{p.when.toLowerCase()}</span>
                <button className="btn sm" onClick={() => setState((st) => ({ ...st, parked: st.parked.map((x) => (x.id === p.id ? { ...x, done: true } : x)) }))}>
                  <Icon name="check" /> Done
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {isLibrary(n) && speak && (
        <motion.div className="panel stack" variants={fadeUp}>
          <h3>Say it out loud</h3>
          <p className="muted">Optional: talk with ChatGPT about this lesson. {speak.situation}</p>
          <div className="row"><CoachPromptLink prompt={speakPrompt(SESSIONS[n])} prefill label="Start the conversation in ChatGPT" className="btn sm" /></div>
        </motion.div>
      )}
      {topic && nextHere && (
        <motion.p className="muted" variants={fadeUp}>
          Next in {topicOf(topic).name}: {nextHere.title}
        </motion.p>
      )}
      {nextN !== undefined && !active.practice && (
        <motion.p className="muted" variants={fadeUp}>
          Next time: Session {positionOf(nextN)}, {SESSIONS[nextN]?.title} <span className="faint">({sessionLabel(nextN)})</span>
        </motion.p>
      )}
      <motion.div className="block-foot" variants={fadeUp}>
        <MotionButton className="btn primary big" onClick={finish}>
          Finish <span className="kbd">⏎</span>
        </MotionButton>
      </motion.div>
    </motion.div>
  );
}

const rowIn = { hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.3, ease } } };
