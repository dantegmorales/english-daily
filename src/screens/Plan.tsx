import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { fadeUp, reveal, spring } from '../lib/motion';
import { setState, useStore, type ScoreKey, type AppState } from '../lib/storage';
import { blocksFor, nextSession, kindLabel, sessionLabel } from '../lib/plan';
import { sessionDraft, startSession } from '../lib/session';
import { evalPacket, speakPrompt, mockPrompt } from '../lib/prompts';
import { SESSIONS, WEEKS, dayIndexOf, firstOfWeek, DAY_NAMES, TOTAL_SESSIONS, SESSIONS_PER_WEEK } from '../content';
import { Track } from '../components/Track';
import { Icon } from '../components/ui';
import { CoachPromptLink, FeedbackImport } from '../components/CoachFeedback';

const SCORE_LABEL: Record<ScoreKey, string> = {
  recall: 'Recall',
  mc: 'Reading questions',
  errors: 'Spot the error',
  gaps: 'Fill the gap',
  dictation: 'Dictation',
  mixed: 'Mixed practice',
  placement: 'Placement test',
};

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function statusOf(st: AppState, n: number, next: number) {
  const rec = st.records[n];
  if (rec?.finishedAt) {
    const extra = rec.speakScore ? `, speaking ${rec.speakScore}/5` : rec.score.placement ? `, ${rec.score.placement[0]}/${rec.score.placement[1]}` : '';
    return { text: `Done ${shortDate(rec.finishedAt)}${extra}`, cls: 'st ok' };
  }
  if (sessionDraft(st)?.n === n) return { text: 'In progress', cls: 'st' };
  if (n === next) return { text: 'Next', cls: 'st' };
  return { text: kindLabel(n), cls: 'st' };
}

function Detail({ n, st, next }: { n: number; st: AppState; next: number }) {
  const s = SESSIONS[n];
  const rec = st.records[n];
  const done = !!rec?.finishedAt;
  const inProgress = sessionDraft(st)?.n === n;
  const practiceInProgress = sessionDraft(st, true)?.n === n;
  const canStart = n === next || inProgress;
  const blocks = blocksFor(n);
  const scores = rec ? (Object.keys(SCORE_LABEL) as ScoreKey[]).filter((k) => rec.score[k]) : [];
  const writingAnswers = s.questions.filter((q) => q.kind === 'open').map((q) => ({ q: q.prompt, a: rec?.open?.[q.id] ?? '' }));
  const setScore = (key: 'speakScore' | 'writeScore', v: number) =>
    setState((x) => (x.records[n] ? { ...x, records: { ...x.records, [n]: { ...x.records[n], [key]: v } } } : x));

  return (
    <div className="panel stack" style={{ marginTop: 8 }}>
      <div className="spread">
        <div>
          <h3>
            Session {n}: {s.title}
          </h3>
          <p className="small faint">
            {kindLabel(n)}, {sessionLabel(n)}
          </p>
        </div>
      </div>
      <Track blocks={blocks} current={blocks.length} variant="compact" />
      <p className="small muted">{blocks.map((b) => `${b.title} ${b.minutes} min`).join(', ')}</p>

      {done && scores.length > 0 && (
        <table className="data">
          <tbody>
            {scores.map((k) => {
              const [c, t] = rec!.score[k]!;
              return (
                <tr key={k}>
                  <td className="muted">{SCORE_LABEL[k]}</td>
                  <td className="num">{k === 'dictation' ? `${Math.round((c / Math.max(1, t)) * 100)}%` : `${c} / ${t}`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {done && rec && (
        <details className="coach-details plan-feedback">
          <summary>English Coach feedback</summary>
          <div className="stack">
            {(s.speak || s.mock) && <FeedbackImport
              target={{ n, kind: 'speaking' }}
              entry={rec.coachFeedback?.speaking}
              score={rec.speakScore}
              onScore={(value) => setScore('speakScore', value)}
            />}
            {s.write && <FeedbackImport
              target={{ n, kind: 'writing' }}
              entry={rec.coachFeedback?.writing}
              score={rec.writeScore}
              onScore={(value) => setScore('writeScore', value)}
            />}
          </div>
        </details>
      )}

      {done && rec!.writing && (
        <div className="inset">
          <p className="small faint" style={{ marginBottom: 4 }}>What you wrote</p>
          <p style={{ fontFamily: 'var(--font-read)', fontSize: 16.5, whiteSpace: 'pre-wrap' }}>{rec!.writing}</p>
        </div>
      )}

      <div className="row">
        {canStart && (
          <button className="btn primary" onClick={() => startSession(n, false)}>
            <Icon name="play" /> {inProgress ? 'Continue' : 'Start'}
          </button>
        )}
        {done && (
          <button className="btn" onClick={() => startSession(n, true)}>
            {practiceInProgress ? 'Continue practice' : 'Practice again'}
          </button>
        )}
        {!canStart && !done && (
          <>
            <button className="btn" disabled>
              Start
            </button>
            <span className="hint">Finish session {next} first</span>
            <button className="btn ghost sm" onClick={() => startSession(n, true)}>
              {practiceInProgress ? 'Continue practice' : 'Preview as practice'}
            </button>
          </>
        )}
        <span className="grow" />
        {s.speak && <CoachPromptLink prompt={speakPrompt(s)} label="Copy speaking & open coach" className="btn sm" />}
        {s.mock && <CoachPromptLink prompt={mockPrompt(s)} label="Copy interview & open coach" className="btn sm" />}
        {done && rec?.writing && <CoachPromptLink prompt={evalPacket(s, writingAnswers, rec.writing)} label="Copy writing & open coach" className="btn sm" />}
      </div>
    </div>
  );
}

export function Plan() {
  const st = useStore((s) => s);
  const next = nextSession(st);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>Your 13-week plan</h1>
        <p className="es">{TOTAL_SESSIONS} sesiones de lunes a sábado: cada semana tiene 5 lecciones, 1 de inteligencia artificial y 1 de repaso. Avanzas por sesión, no por fecha: si faltas un día, sigues con la siguiente.</p>
      </div>
      <div>
        {WEEKS.map((w) => {
          const ns = Array.from({ length: SESSIONS_PER_WEEK }, (_, i) => firstOfWeek(w.n) + i).filter((n) => n <= TOTAL_SESSIONS);
          const openHere = open !== null && ns.includes(open);
          return (
            <motion.div
              className="plan-week"
              key={w.n}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.08 }}
            >
              <div className="stack" style={{ gap: 4 }}>
                <span className="small faint">Week {w.n}</span>
                <h3>{w.theme}</h3>
                <p className="es">{w.themeEs}</p>
                <p className="small muted">{w.grammar}</p>
              </div>
              <div>
                <div className="plan-sessions">
                  {ns.map((n) => {
                    const status = statusOf(st, n, next);
                    return (
                      <button
                        key={n}
                        className={`plan-s ${n === next ? 'next' : ''}`}
                        onClick={() => setOpen(open === n ? null : n)}
                        aria-expanded={open === n}
                        style={{ position: 'relative', isolation: 'isolate' }}
                      >
                        {open === n && (
                          <motion.span
                            layoutId="plan-open-row"
                            aria-hidden="true"
                            transition={spring}
                            style={{
                              position: 'absolute',
                              inset: 0,
                              zIndex: -1,
                              borderRadius: 'inherit',
                              background: 'var(--surface-2)',
                              border: '1px solid var(--glass-border)',
                            }}
                          />
                        )}
                        <span className="n">{n}</span>
                        <span className="dname">{DAY_NAMES[dayIndexOf(n)]}</span>
                        <span>{SESSIONS[n]?.title}</span>
                        <span className={status.cls}>{status.text}</span>
                      </button>
                    );
                  })}
                </div>
                <AnimatePresence initial={false}>
                  {openHere && (
                    <motion.div key={open} variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
                      <Detail n={open!} st={st} next={next} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
