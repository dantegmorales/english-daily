import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { fadeUp, reveal, spring } from '../lib/motion';
import { setState, useStore, type ScoreKey, type AppState } from '../lib/storage';
import { blocksFor, nextSession, kindLabel, sessionLabel, isSessionDone, partDone, pendingPart, partMinutes, startOptions, PARTS, PART_LABEL } from '../lib/plan';
import { sessionDraft, startSession } from '../lib/session';
import { evalPacket, speakPrompt, mockPrompt } from '../lib/prompts';
import { SESSIONS, WEEKS, dayIndexOf, DAY_NAMES, TOTAL_SESSIONS, CONTENT_SESSIONS, isExtra, positionOf, weekOf } from '../content';
import { Track } from '../components/Track';
import { Icon } from '../components/ui';
import { CoachPromptLink, FeedbackImport } from '../components/CoachFeedback';

const SCORE_LABEL: Record<ScoreKey, string> = {
  recall: 'Recall',
  mc: 'Reading questions',
  errors: 'Spot the error',
  gaps: 'Fill the gap',
  dictation: 'Dictation',
  order: 'Word order',
  mixed: 'Mixed practice',
  placement: 'Placement test',
};

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function statusOf(st: AppState, n: number, next: number) {
  const rec = st.records[n];
  if (isSessionDone(rec)) {
    const when = rec?.finishedAt ?? rec?.part2FinishedAt ?? rec?.part1FinishedAt ?? '';
    const extra = rec?.speakScore ? `, speaking ${rec.speakScore}/5` : rec?.score.placement ? `, ${rec.score.placement[0]}/${rec.score.placement[1]}` : '';
    return { text: `Done ${shortDate(when)}${extra}`, cls: 'st ok' };
  }
  if (sessionDraft(st)?.n === n) return { text: 'In progress', cls: 'st' };
  if (isExtra(n)) return { text: 'Extra lesson, optional', cls: 'st' };
  if (partDone(rec, 'desk')) return { text: 'Part 2 next', cls: 'st' };
  if (n === next) return { text: 'Next', cls: 'st' };
  return { text: kindLabel(n), cls: 'st' };
}

function Detail({ n, st, next }: { n: number; st: AppState; next: number }) {
  const s = SESSIONS[n];
  const rec = st.records[n];
  const done = isSessionDone(rec);
  const part1 = partDone(rec, 'desk');
  const part2 = partDone(rec, 'call');
  const draft = sessionDraft(st);
  const inProgress = draft?.n === n;
  const practiceInProgress = sessionDraft(st, true)?.n === n;
  const option = draft ? undefined : startOptions(st).find((o) => o.n === n);
  const canStart = inProgress || !!option;
  const extra = isExtra(n);
  const blocks = blocksFor(n);
  const pending = option?.part ?? pendingPart(rec) ?? 'desk';
  const draftBlock = inProgress && draft ? blocks[Math.min(draft.step, blocks.length - 1)] : undefined;
  const scores = rec && (done || part1) ? (Object.keys(SCORE_LABEL) as ScoreKey[]).filter((k) => rec.score[k]) : [];
  const writingAnswers = s.questions.filter((q) => q.kind === 'open').map((q) => ({ q: q.prompt, a: rec?.open?.[q.id] ?? '' }));
  const setScore = (key: 'speakScore' | 'writeScore', v: number) =>
    setState((x) => {
      if (!x.records[n]) return x;
      // A paused Part 2 saves its own copy of the record, so update it too.
      const sync = (d: AppState['active']) => d && d.n === n && !d.practice ? { ...d, rec: { ...d.rec, [key]: v } } : d;
      return { ...x, records: { ...x.records, [n]: { ...x.records[n], [key]: v } }, active: sync(x.active), pausedSession: sync(x.pausedSession) };
    });

  return (
    <div className="panel stack" style={{ marginTop: 8 }}>
      <div className="spread">
        <div>
          <h3>
            {extra ? 'Extra lesson' : `Session ${positionOf(n)}`}: {s.title}
          </h3>
          <p className="small faint">
            {kindLabel(n)}, {sessionLabel(n)}
          </p>
        </div>
      </div>
      <Track blocks={blocks} current={blocks.length} variant="compact" />
      {PARTS.map((part) => {
        const list = blocks.filter((b) => b.part === part);
        if (!list.length) return null;
        return (
          <p className="small muted" key={part}>
            <strong>{PART_LABEL[part]}</strong> · {partMinutes(n, part)} min: {list.map((b) => `${b.title} ${b.minutes} min`).join(', ')}
          </p>
        );
      })}

      {scores.length > 0 && (
        <table className="data">
          <tbody>
            {scores.map((k) => {
              const [c, t] = rec!.score[k]!;
              return (
                <tr key={k}>
                  <td className="muted">{SCORE_LABEL[k]}</td>
                  <td className="num">{k === 'dictation' || k === 'order' ? `${Math.round((c / Math.max(1, t)) * 100)}%` : `${c} / ${t}`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {rec && ((part2 && (s.speak || s.mock)) || (part1 && s.write)) && (
        <details className="coach-details plan-feedback">
          <summary>English Coach feedback</summary>
          <div className="stack">
            {part2 && (s.speak || s.mock) && <FeedbackImport
              target={{ n, kind: 'speaking' }}
              entry={rec.coachFeedback?.speaking}
              score={rec.speakScore}
              onScore={(value) => setScore('speakScore', value)}
            />}
            {part1 && s.write && <FeedbackImport
              target={{ n, kind: 'writing' }}
              entry={rec.coachFeedback?.writing}
              score={rec.writeScore}
              onScore={(value) => setScore('writeScore', value)}
            />}
          </div>
        </details>
      )}

      {part1 && rec?.writing && (
        <div className="inset">
          <p className="small faint" style={{ marginBottom: 4 }}>What you wrote</p>
          <p style={{ fontFamily: 'var(--font-read)', fontSize: 16.5, whiteSpace: 'pre-wrap' }}>{rec!.writing}</p>
        </div>
      )}

      <div className="row">
        {canStart && (
          <button className="btn primary" onClick={() => startSession(n, false)}>
            <Icon name="play" /> {inProgress ? `Continue ${PART_LABEL[draftBlock?.part ?? pending]}` : `Start ${PART_LABEL[pending]}`}
          </button>
        )}
        {(done || extra) && (
          <button className={extra ? 'btn primary' : 'btn'} onClick={() => startSession(n, true)}>
            {practiceInProgress ? 'Continue practice' : extra ? 'Practice this extra lesson' : 'Practice again'}
          </button>
        )}
        {!canStart && !done && !extra && (
          <>
            <button className="btn" disabled>
              Start
            </button>
            <span className="hint">{draft ? `Finish or discard session ${positionOf(draft.n)} first` : `Finish session ${positionOf(next)} first`}</span>
            <button className="btn ghost sm" onClick={() => startSession(n, true)}>
              {practiceInProgress ? 'Continue practice' : 'Preview as practice'}
            </button>
          </>
        )}
        <span className="grow" />
        {s.speak && <CoachPromptLink prompt={speakPrompt(s)} label="Copy speaking & open coach" className="btn sm" />}
        {s.mock && <CoachPromptLink prompt={mockPrompt(s)} label="Copy interview & open coach" className="btn sm" />}
        {part1 && rec?.writing && <CoachPromptLink prompt={evalPacket(s, writingAnswers, rec.writing)} label="Copy writing & open coach" className="btn sm" />}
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
        <p className="help">{TOTAL_SESSIONS} sessions: one a day, Monday to Saturday. Most weeks have 4 lessons, 1 AI session and 1 review session. You move by session, not by date. If you miss a day, just do the next one.</p>
        <p className="help">Each week also has 1 extra lesson ({CONTENT_SESSIONS - TOTAL_SESSIONS} in total). They are optional practice and do not change your plan.</p>
      </div>
      <div>
        {WEEKS.map((w) => {
          const ns = Object.values(SESSIONS).map((x) => x.n).filter((n) => weekOf(n) === w.n).sort((a, b) => a - b);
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
                <p className="small muted">{w.grammar}</p>
              </div>
              <div>
                <div className="plan-sessions">
                  {ns.map((n) => {
                    const status = statusOf(st, n, next);
                    return (
                      <button
                        key={n}
                        className={`plan-s ${n === next ? 'next' : ''} ${isExtra(n) ? 'extra' : ''}`}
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
                        <span className="n">{positionOf(n) || '+'}</span>
                        <span className="dname">{isExtra(n) ? 'Extra' : DAY_NAMES[dayIndexOf(n)]}</span>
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
