import { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { slide, fadeUp, stagger, press } from '../../lib/motion';
import type { BlockProps } from './types';
import { useScratch, addScore } from './types';
import { MCItem, Dots } from './items';
import { getState, setState, useStore } from '../../lib/storage';
import { exportBackup } from '../../lib/storage';
import { deckStats } from '../../lib/srs';
import { doneCount, finishLabel, LESSON_MINUTES } from '../../lib/plan';
import { PLAN, TOTAL_SESSIONS, FINAL_SESSION } from '../../content';
import type { MCQuestion } from '../../content';
import { CoachSetup } from '../CoachSetup';
import { useKey, isTyping, onControl, Icon, CountUp } from '../../components/ui';
import { chime } from '../../lib/speech';

const rowsStagger = stagger(0.07, 0.1);

function Next({ onNext, label = 'Next block', disabled }: { onNext: () => void; label?: string; disabled?: boolean }) {
  useKey((e) => {
    if (e.key === 'Enter' && !e.repeat && !e.defaultPrevented && !isTyping(e) && !onControl(e) && !disabled) onNext();
  }, [disabled, onNext]);
  return (
    <div className="block-foot">
      <motion.button className="btn primary big" onClick={onNext} disabled={disabled} {...press}>
        {label} <span className="kbd">⏎</span>
      </motion.button>
    </div>
  );
}

/* ======================= Intro (Session 1) ======================= */
export function Intro({ step, practice, done }: BlockProps) {
  const settings = useStore((s) => s.settings);
  const [name, setName] = useScratch(step, 'introName', settings.name);
  const [intention, setIntention] = useScratch(step, 'introPlan', settings.intention);
  const save = () => {
    if (!practice) setState((s) => ({ ...s, settings: { ...s.settings, name: name.trim() || s.settings.name, intention: intention.trim() || s.settings.intention } }));
    done();
  };
  return (
    <div className="stack-lg">
      <div className="stack">
        <p style={{ fontSize: 19 }}>
          You do one session a day, Monday to Saturday: 78 sessions in 13 weeks. Each session has two parts. Part 1 · Desk is quiet keyboard work. Part 2 · Call is a voice call with ChatGPT. A session takes about {LESSON_MINUTES} minutes. Take the time you need. The app tells you what to do, in order, with a timer. You only need to press Enter.
        </p>
        <p className="help">
          Most weeks have 4 lessons, 1 AI English session and 1 review session. Part 1 has review, reading, words, grammar and writing. Part 2 has a fluency warm-up, a ChatGPT conversation and feedback. If you cannot do the call, you can do Part 1 of the next session first. Sunday is a rest day.
        </p>
      </div>
      <div className="panel stack">
        <p>
          <b>When an idea distracts you</b>, press <span className="kbd">⌥ P</span> (Park a thought). Write it, choose when you will handle it, and go back to English. You will see it again at the end of the session.
        </p>
        <p>
          <b>If you miss a day</b>, nothing breaks. The plan moves by session, not by date: you just continue with the next one.
        </p>
      </div>
      <label className="field">
        <span>Your name</span>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span>Your when–then plan (connect it to something you already do every day)</span>
        <input type="text" value={intention} onChange={(e) => setIntention(e.target.value)} />
      </label>
      <p className="help">Example: “When I finish dinner, I open English Daily and press Enter.” A fixed trigger turns practice into a habit.</p>
      <Next onNext={save} label="Start the placement test" />
    </div>
  );
}

/* ======================= Placement test (S1 & S91) ======================= */
export function bandFor(score: number) {
  if (score <= 10) return 'A2';
  if (score <= 15) return 'B1';
  if (score <= 19) return 'B1+';
  if (score <= 22) return 'B2';
  return 'B2+';
}

export function Placement({ n, s, step, update, done }: BlockProps) {
  const qs = s.questions.filter((q): q is MCQuestion => q.kind === 'mc');
  const [idx, setIdx] = useScratch(step, 'idx', 0);
  const [answers, setAnswers] = useScratch<Record<string, number>>(step, 'answers', {});
  const finished = idx >= qs.length;
  const q = qs[idx];
  const isText = q?.prompt.startsWith('(Text)');
  const score = qs.filter((x) => answers[x.id] === x.answer).length;
  const first = n === FINAL_SESSION ? getState().records[1]?.score.placement : undefined;

  if (finished) {
    const wrong = qs.filter((x) => answers[x.id] !== x.answer);
    return (
      <div className="stack-lg">
        <motion.div className="panel stack" variants={fadeUp} initial="hidden" animate="show">
          <div className="row" style={{ alignItems: 'baseline' }}>
            <span className="num" style={{ fontSize: 48, fontWeight: 600 }}><CountUp to={score} duration={0.8} /></span>
            <span className="muted">of {qs.length} correct</span>
            <span className="grow" />
            <span className="badge">Rough level: <b style={{ color: 'var(--ink)' }}>{bandFor(score)}</b></span>
          </div>
          {first && <p className="muted">On day 1 you had {first[0]} of {first[1]}.</p>}
          <p className="help">This is a quick check of grammar, vocabulary and reading. The speaking and writing test with ChatGPT gives the full picture.</p>
        </motion.div>
        {wrong.length > 0 && (
          <div className="stack">
            <h3>Review what you missed</h3>
            <div className="list">
              {wrong.map((x) => (
                <details className="list-row" key={x.id} style={{ display: 'block' }}>
                  <summary>{x.prompt.replace('(Text) ', '')}</summary>
                  <p className="small muted">Your answer: {x.options[answers[x.id]] ?? 'Skipped'}</p>
                  <p className="small" style={{ color: 'var(--good)' }}>Correct answer: {x.options[x.answer]}</p>
                </details>
              ))}
            </div>
          </div>
        )}
        <Next onNext={done} />
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <Dots total={qs.length} current={idx} showScore={false} results={qs.map((x) => (answers[x.id] === undefined ? undefined : true))} />
      <p className="help">No pressure. If you do not know, choose your best guess. You will see the answers at the end.</p>
      {isText && (
        <div className="reading inset" style={{ fontSize: 17 }}>
          {s.reading.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
      <div style={{ position: 'relative' }}>
        <AnimatePresence mode="popLayout" initial={false} custom={1}>
          <motion.div key={q.id} custom={1} variants={slide} initial="enter" animate="center" exit="exit">
            <MCItem
              q={{ ...q, prompt: q.prompt.replace('(Text) ', '') }}
              picked={answers[q.id]}
              reveal={false}
              onPick={(i, ok) => {
                if (answers[q.id] !== undefined) return;
                setAnswers((a) => ({ ...a, [q.id]: i }));
                update((r) => addScore(r, 'placement', ok, q.id));
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>
      {answers[q.id] !== undefined && (
        <>
          <p className="small muted" role="status">Answer saved.</p>
          <Next onNext={() => {
            chime(idx === qs.length - 1 ? 'complete' : 'advance');
            setIdx(idx + 1);
          }} label={idx === qs.length - 1 ? 'See results' : 'Next question'} />
        </>
      )}
    </div>
  );
}

/* ======================= Setup coach (S1) ======================= */
export function Setup({ n, step, block, practice, done }: BlockProps) {
  const ready = useStore((s) => s.coachReady);
  return (
    <div className="stack-lg">
      <p className="muted">Your ChatGPT project grades your speaking and writing every day. Set it up once; it takes about {block.minutes} minutes.</p>
      <CoachSetup />
      <label className="row" style={{ cursor: 'pointer' }}>
        <input type="checkbox" checked={!!ready} onChange={(e) => { if (!practice) setState((s) => ({ ...s, coachReady: e.target.checked })); }} />
        <span>My English Coach project is ready</span>
      </label>
      <Next onNext={done} label={finishLabel(n, step)} />
    </div>
  );
}

/* ======================= Celebrate (S91) ======================= */
/** The deck has words, phrases, fixes and your own cards, so the label says "cards". Progress shows the same label. */
export const DECK_LABEL = 'Cards in your deck';

export function Celebrate({ practice, done }: BlockProps) {
  const st = getState();
  const first = st.records[1];
  const last = st.active?.rec;
  const deck = deckStats(st);
  const allScores = [...Object.values(st.records), ...(last ? [last] : [])].filter((r) => r.speakScore && PLAN.includes(r.n));
  const seenSessions = new Set<number>();
  const speakScores = allScores.filter((r) => {
    if (seenSessions.has(r.n)) return false;
    seenSessions.add(r.n);
    return true;
  }).sort((a, b) => a.n - b.n);
  const active = st.active && !st.active.practice ? st.active : undefined;
  const activeSeconds = active ? active.elapsed.reduce((a, b) => a + (b || 0), 0) : 0;
  const savedSeconds = Object.values(st.records).reduce((a, r) => a + (active?.n === r.n ? 0 : r.seconds), 0);
  const minutes = Math.round((savedSeconds + activeSeconds) / 60);
  const rows = useMemo(
    () => [
      ['Sessions completed', `${practice ? doneCount(st) : Math.min(TOTAL_SESSIONS, doneCount(st) + 1)} of ${TOTAL_SESSIONS}`],
      ['Minutes practiced', `${minutes}`],
      ['Placement test', `${first?.score.placement?.[0] ?? '—'} → ${last?.score.placement?.[0] ?? '—'} of 24`],
      ['Speaking score', `${speakScores[0]?.speakScore ?? '—'} → ${speakScores[speakScores.length - 1]?.speakScore ?? '—'} of 5`],
      [DECK_LABEL, `${deck.total} (${deck.mastered} mastered)`],
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <div className="stack-lg">
      <p style={{ fontSize: 19 }}>Three months ago you started with a placement test and a short interview. Here is how far you came.</p>
      <table className="data">
        <motion.tbody variants={rowsStagger} initial="hidden" animate="show">
          {rows.map(([k, v]) => (
            <motion.tr key={k} variants={fadeUp}>
              <td className="muted">{k}</td>
              <td className="num"><b>{v}</b></td>
            </motion.tr>
          ))}
        </motion.tbody>
      </table>
      <p className="help">Also compare your CEFR level from ChatGPT on day 1 with today. Keep reviewing your cards. If you do not review, you forget.</p>
      <button className="btn" onClick={exportBackup} style={{ alignSelf: 'start' }}>
        <Icon name="download" /> Download a backup of everything
      </button>
      <Next onNext={done} label="Finish the program" />
    </div>
  );
}
