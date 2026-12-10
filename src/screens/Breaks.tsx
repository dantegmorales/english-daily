import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore, useTranslations, setState, getState, uid } from '../lib/storage';
import { buildBreak, breakStats, finishedContentSessions, BREAK_SPECS, type BreakLength, type BreakPlan, type BreakItem } from '../lib/breaks';
import { chime, stopSpeaking, speak } from '../lib/speech';
import { takeQuickBreakRequest } from '../lib/route';
import { fadeUp, stagger, slide, reveal, press } from '../lib/motion';
import { RecallDeck } from './blocks/Recall';
import { MCItem, ErrorView, GapView, DictationView, Dots, PracticeInput, YourAnswer } from './blocks/items';
import { CountUp, Icon, useKey, isTyping, onControl } from '../components/ui';
import { StreakCard } from '../components/StreakCard';
import type { Match } from '../lib/text';

const LENGTHS: BreakLength[] = [3, 5, 10];

const fmt = (sec: number) => {
  const s = Math.abs(Math.round(sec));
  return `${sec < 0 ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
  ', ' +
  new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

type Phase = { kind: 'home' } | { kind: 'run'; minutes: BreakLength; plan: BreakPlan; started: number } | { kind: 'done'; minutes: BreakLength; seconds: number; correct: number; total: number; completed: boolean };

export function Breaks() {
  const [phase, setPhase] = useState<Phase>({ kind: 'home' });

  const start = (minutes: BreakLength) => {
    chime('start');
    const plan = buildBreak(getState(), minutes, String(Date.now()));
    setPhase({ kind: 'run', minutes, plan, started: Date.now() });
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    if (!takeQuickBreakRequest()) return;
    const started = Date.now();
    setPhase({ kind: 'run', minutes: 3, plan: buildBreak(getState(), 3, String(started)), started });
  }, []);

  const finish = (minutes: BreakLength, seconds: number, correct: number, total: number, completed: boolean) => {
    stopSpeaking();
    chime('complete');
    setState((s) => ({
      ...s,
      breaks: [...(s.breaks ?? []), { id: uid(), date: new Date().toISOString(), minutes, seconds, correct, total, completed }],
    }));
    setPhase({ kind: 'done', minutes, seconds, correct, total, completed });
    window.scrollTo({ top: 0 });
  };

  if (phase.kind === 'run')
    return (
      <Runner
        key={phase.started}
        minutes={phase.minutes}
        plan={phase.plan}
        onFinish={(sec, c, t) => finish(phase.minutes, sec, c, t, t > 0)}
        onStop={(sec, c, t) => (t > 0 || sec >= 30 ? finish(phase.minutes, sec, c, t, false) : setPhase({ kind: 'home' }))}
      />
    );
  if (phase.kind === 'done') return (
    <div className="stack-lg">
      <Done {...phase} onHome={() => setPhase({ kind: 'home' })} onAgain={() => start(phase.minutes)} />
      {phase.completed && <div className="break-streak"><StreakCard celebrate /></div>}
    </div>
  );
  return <Home onStart={start} />;
}

/* ======================= Home ======================= */
function Home({ onStart }: { onStart: (m: BreakLength) => void }) {
  const st = useStore((s) => s);
  const available = finishedContentSessions(st).length > 0;
  const stats = breakStats(st);

  useKey((e) => {
    if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '1') onStart(3);
    if (available && e.key === '2') onStart(5);
    if (available && e.key === '3') onStart(10);
    if (e.key === 'Enter' && !onControl(e)) onStart(available ? 5 : 3);
  }, [available]);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>Breaks</h1>
        <p className="help">Optional 3, 5 or 10-minute practice with what you already studied. It does not change your plan.</p>
      </div>

      {!available ? (
        <motion.div className="panel stack" variants={fadeUp} initial="hidden" animate="show">
          <h3>Your first short practice</h3>
          <p className="muted">Read a short text about a to-do app. Then answer three questions.</p>

          <div className="row">
            <button className="btn primary" onClick={() => onStart(3)}>
              Start a 3-minute practice
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div className="break-choices" variants={stagger(0.06)} initial="hidden" animate="show">
          {LENGTHS.map((m, i) => {
            const spec = BREAK_SPECS[m];
            return (
              <motion.button
                key={m}
                className="panel break-choice"
                data-recommended={m === 5 ? '' : undefined}
                variants={fadeUp}
                whileTap={{ scale: 0.98 }}
                onClick={() => onStart(m)}
                aria-label={`Start a ${m}-minute break`}
              >
                <span className="spread">
                  <span className="num" style={{ fontSize: 34, fontWeight: 600, lineHeight: 1 }}>
                    {m}
                    <span className="faint" style={{ fontSize: 15, fontWeight: 500 }}> min</span>
                  </span>
                  <span className="kbd">{i + 1}</span>
                </span>
                <span>{spec.desc}</span>
                <span className="help">{spec.help}</span>
              </motion.button>
            );
          })}
        </motion.div>
      )}
      {available && <p className="hint">Press 1, 2 or 3 to start. Enter starts the 5-minute break.</p>}

      <motion.div className="two-col" variants={fadeUp} initial="hidden" animate="show" transition={{ delay: 0.2 }}>
        <div className="panel stack">
          <div className="spread">
            <span>Bonus minutes today</span>
            <b className="num">{stats.todayMinutes}</b>
          </div>
          <div className="spread">
            <span>Breaks this week</span>
            <b className="num">{stats.weekCount}</b>
          </div>
          <div className="spread">
            <span>Bonus minutes in total</span>
            <b className="num">{stats.totalMinutes}</b>
          </div>
        </div>
        <div className="panel stack">
          <h3>Recent breaks</h3>
          {stats.recent.length === 0 ? (
            <p className="muted small">Your breaks will appear here.</p>
          ) : (
            <div className="list">
              {stats.recent.map((b) => (
                <div className="list-row" key={b.id}>
                  <span className="grow small">{dateLabel(b.date)}</span>
                  <span className="small faint num">{b.minutes} min</span>
                  <span className="small num">{b.total ? `${b.correct} / ${b.total}` : '—'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/* ======================= Runner ======================= */
type ItemResult = { ok?: boolean; data: unknown };

function Foot({ onNext, label }: { onNext: () => void; label: string }) {
  useKey((e) => {
    if (e.key === 'Enter' && !isTyping(e) && !onControl(e) && !e.defaultPrevented) onNext();
  }, [onNext]);
  return (
    <div className="block-foot">
      <motion.button className="btn primary big" onClick={onNext} {...press}>
        {label} <span className="kbd">⏎</span>
      </motion.button>
    </div>
  );
}

function Runner({ minutes, plan, onFinish, onStop }: { minutes: BreakLength; plan: BreakPlan; onFinish: (sec: number, correct: number, total: number) => void; onStop: (sec: number, correct: number, total: number) => void }) {
  const hasCards = plan.cardIds.length > 0;
  const steps = (hasCards ? 1 : 0) + plan.items.length;
  const [idx, setIdx] = useState(0);
  const [res, setRes] = useState<Record<number, ItemResult>>({});
  const [queue, setQueue] = useState<string[] | null>(plan.cardIds);
  const [cardScore, setCardScore] = useState<[number, number]>([0, 0]);
  const [secs, setSecs] = useState(0);
  const chimed = useRef(false);

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => {
      clearInterval(t);
      stopSpeaking();
    };
  }, []);
  const remaining = minutes * 60 - secs;
  useEffect(() => {
    if (remaining <= 0 && !chimed.current) {
      chimed.current = true;
      chime('soft');
    }
  }, [remaining]);

  const totals = () => {
    let c = cardScore[0];
    let t = cardScore[1];
    Object.values(res).forEach((r) => {
      if (r.ok === undefined) return;
      t++;
      if (r.ok) c++;
    });
    return [c, t] as const;
  };

  const next = () => {
    stopSpeaking();
    if (idx + 1 >= steps) {
      const [c, t] = totals();
      onFinish(secs, c, t);
    } else {
      chime('advance');
      setIdx(idx + 1);
    }
  };

  const itemIdx = hasCards ? idx - 1 : idx;
  const onCards = hasCards && idx === 0;
  const it = onCards ? undefined : plan.items[itemIdx];
  const r = res[idx];
  const record = (ok: boolean | undefined, data: unknown) => setRes((x) => (x[idx] ? x : { ...x, [idx]: { ok, data } }));
  const last = idx >= steps - 1;

  return (
    <div className="stack-lg" style={{ maxWidth: 760 }}>
      <div className="spread">
        <div className="stack" style={{ gap: 2 }}>
          <span className="small faint">Break</span>
          <h2>{minutes}-minute break</h2>
        </div>
        <div className="row">
          <span className={`timer ${remaining < 0 ? 'over' : ''}`}>
            <span className="num">{fmt(remaining)}</span>
            <span className="small faint">{remaining < 0 ? 'over' : 'left'}</span>
          </span>
          <button
            className="btn ghost sm"
            onClick={() => {
              const [c, t] = totals();
              onStop(secs, c, t);
            }}
          >
            <Icon name="close" /> Stop break
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {remaining < 0 && (
          <motion.div key="up" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
            <div className="timeup">Time is up. Finish this item and go back to work, or keep going if you have time.</div>
          </motion.div>
        )}
      </AnimatePresence>

      <Dots total={steps} current={idx} results={Array.from({ length: steps }, (_, i) => res[i]?.ok)} />

      <div style={{ position: 'relative' }}>
        <AnimatePresence mode="popLayout" initial={false} custom={1}>
          <motion.div key={idx} custom={1} variants={slide} initial="enter" animate="center" exit="exit">
            {onCards && (
              <div className="stack">
                <p className="muted">Review the cards that are due today.</p>
                <RecallDeck
                  limit={plan.cardIds.length}
                  queue={queue}
                  setQueue={setQueue}
                  onScore={(ok) => setCardScore(([c, t]) => [c + (ok ? 1 : 0), t + 1])}
                  onEmptyDone={next}
                />
              </div>
            )}
            {it && <ItemView it={it} r={r} record={record} />}
          </motion.div>
        </AnimatePresence>
      </div>
      {!onCards && r && <Foot onNext={next} label={last ? 'Finish break' : 'Next'} />}
    </div>
  );
}

function ItemView({ it, r, record }: { it: BreakItem; r?: ItemResult; record: (ok: boolean | undefined, data: unknown) => void }) {
  if (it.kind === 'mc') return <MCItem q={it.q} reading={it.reading} readingOpen={it.q.id.startsWith('starter-')} picked={r?.data as number | undefined} onPick={(i, ok) => record(ok, i)} />;
  if (it.kind === 'err') return <ErrorView e={it.e} picked={r?.data as { idx: number; ok: boolean }} onPick={(i, ok) => record(ok, { idx: i, ok })} />;
  if (it.kind === 'gap') return <GapView g={it.g} result={r?.data as { value: string; match: Match }} onCheck={(value, match) => record(match !== 'wrong', { value, match })} />;
  if (it.kind === 'dict') return <DictationView sentence={it.sentence} result={r?.data as { value: string; accuracy: number }} onCheck={(value, accuracy) => record(accuracy >= 0.85, { value, accuracy })} />;
  return <SayItem v={it.v} revealed={!!r} onReveal={() => record(undefined, true)} />;
}

function SayItem({ v, revealed, onReveal }: { v: { term: string; es: string; def: string; example: string }; revealed: boolean; onReveal: () => void }) {
  const translations = useTranslations();
  const [attempt, setAttempt] = useState('');
  useKey((e) => {
    if (revealed || e.repeat || e.defaultPrevented || isTyping(e) || onControl(e)) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onReveal();
    }
  }, [revealed]);
  return (
    <div className="q">
      <p className="q-prompt">Use the word in a sentence</p>
      <p className="help">Remember the word and use it in a sentence. Write it or say it out loud.</p>
      <div className="card-face">
        <p className="front">{v.def}</p>
        {translations && <p className="translation">{v.es}</p>}
        <AnimatePresence initial={false}>
          {revealed && (
            <motion.div key="ans" variants={reveal} initial="hidden" animate="show" style={{ overflow: 'hidden' }}>
              <div className="stack" style={{ marginTop: 8 }}>
                <YourAnswer value={attempt} />
                <div className="row">
                  <span className="answer">{v.term}</span>
                  <button className="btn ghost sm" onClick={() => speak(`${v.term}. ${v.example}`)} aria-label="Listen">
                    <Icon name="speaker" />
                  </button>
                </div>
                <p className="muted" style={{ fontFamily: 'var(--font-read)' }}>{v.example}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {!revealed && (
        <div className="stack">
          <PracticeInput label="Your sentence (optional)" value={attempt} onChange={setAttempt} onSubmit={onReveal} />
          <button className="btn primary" onClick={onReveal}>
            {attempt.trim() ? 'Compare with example' : 'Reveal example'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ======================= Done ======================= */
function Done({ minutes, seconds, correct, total, onHome, onAgain }: { minutes: BreakLength; seconds: number; correct: number; total: number; onHome: () => void; onAgain: () => void }) {
  useKey((e) => {
    if (e.key === 'Enter' && !isTyping(e) && !onControl(e)) onHome();
  }, []);
  const mins = Math.max(1, Math.round(seconds / 60));
  return (
    <motion.div className="stack-lg" variants={stagger(0.07)} initial="hidden" animate="show">
      <motion.div className="page-head" variants={fadeUp}>
        <h1>Break done</h1>
        <p className="help">These minutes are extra. Your plan does not change.</p>
      </motion.div>
      <motion.div className="stats" variants={fadeUp} style={{ gridTemplateColumns: 'repeat(2, minmax(0, 260px))' }}>
        <div className="stat panel tight">
          <div className="v">
            {total ? (
              <>
                <CountUp to={correct} />
                <span className="faint" style={{ fontSize: 20 }}> / {total}</span>
              </>
            ) : (
              '—'
            )}
          </div>
          <div className="l">Correct answers</div>
        </div>
        <div className="stat panel tight">
          <div className="v">
            <CountUp to={mins} />
          </div>
          <div className="l">{mins === 1 ? 'Minute' : 'Minutes'} of English ({minutes}-minute break)</div>
        </div>
      </motion.div>
      <motion.div className="row" variants={fadeUp}>
        <motion.button className="btn primary big" onClick={onHome} {...press}>
          Back to work <span className="kbd">⏎</span>
        </motion.button>
        <button className="btn big" onClick={onAgain}>
          Another break
        </button>
      </motion.div>
    </motion.div>
  );
}
