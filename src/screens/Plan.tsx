import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { fadeUp, reveal, spring } from '../lib/motion';
import { useStore, type AppState } from '../lib/storage';
import { blocksFor, nextSession, kindLabel, sessionLabel, isSessionDone, partDone, pendingPart, partMinutes, startOptions, PARTS, PART_LABEL } from '../lib/plan';
import { sessionDraft, startSession } from '../lib/session';
import { SESSIONS, WEEKS, dayIndexOf, DAY_NAMES, TOTAL_SESSIONS, CONTENT_SESSIONS, isExtra, positionOf, sessionName, weekOf } from '../content';
import { Track } from '../components/Track';
import { Icon } from '../components/ui';
import { CoachLinks, SessionResults } from '../components/SessionResults';
import { startPractice } from '../components/startPractice';

const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function statusOf(st: AppState, n: number, next: number) {
  const rec = st.records[n];
  if (isSessionDone(rec)) {
    const when = rec?.finishedAt ?? rec?.part2FinishedAt ?? rec?.part1FinishedAt ?? '';
    const extra = rec?.speakScore ? `, speaking ${rec.speakScore}/5` : rec?.score.placement ? `, ${rec.score.placement[0]}/${rec.score.placement[1]}` : '';
    return { text: `Done ${shortDate(when)}${extra}`, cls: 'st ok' };
  }
  if (sessionDraft(st, isExtra(n))?.n === n) return { text: 'In progress', cls: 'st' };
  if (isExtra(n)) return { text: 'Extra lesson, optional', cls: 'st' };
  if (partDone(rec, 'desk')) return { text: 'Part 2 next', cls: 'st' };
  if (n === next) return { text: 'Next', cls: 'st' };
  return { text: kindLabel(n), cls: 'st' };
}

function Detail({ n, st, next }: { n: number; st: AppState; next: number }) {
  const s = SESSIONS[n];
  const rec = st.records[n];
  const done = isSessionDone(rec);
  const draft = sessionDraft(st);
  const inProgress = draft?.n === n;
  const practiceInProgress = sessionDraft(st, true)?.n === n;
  const waiting = startOptions(st).find((o) => o.n === n); // it can start when no part is open
  const option = draft ? undefined : waiting;
  const canStart = inProgress || !!option;
  const extra = isExtra(n);
  const blocks = blocksFor(n);
  const pending = option?.part ?? pendingPart(rec) ?? 'desk';
  const draftBlock = inProgress && draft ? blocks[Math.min(draft.step, blocks.length - 1)] : undefined;

  return (
    <div className="panel stack" style={{ marginTop: 8 }}>
      <div className="spread">
        <div>
          <h3>
            {sessionName(n)}: {s.title}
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

      <SessionResults n={n} />

      <div className="row">
        {canStart && (
          <button className="btn primary" onClick={() => startSession(n, false)}>
            <Icon name="play" /> {inProgress ? `Continue ${PART_LABEL[draftBlock?.part ?? pending]}` : `Start ${PART_LABEL[pending]}`}
          </button>
        )}
        {(done || extra) && (
          <button className={done ? 'btn' : 'btn primary'} onClick={() => void startPractice(n)}>
            {done ? (practiceInProgress ? 'Continue practice' : 'Practice again') : practiceInProgress ? 'Continue this extra lesson' : 'Start this extra lesson'}
          </button>
        )}
        {!canStart && !done && !extra && (
          <>
            <button className="btn" disabled>
              Start
            </button>
            <span className="hint">{draft && waiting ? `Finish the open part of session ${positionOf(draft.n)} first, or discard it in Today` : `Finish session ${positionOf(next)} first`}</span>
            <button className="btn ghost sm" onClick={() => void startPractice(n)}>
              {practiceInProgress ? 'Continue practice' : 'Preview as practice'}
            </button>
          </>
        )}
        <span className="grow" />
        <CoachLinks n={n} />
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
        <p className="help">Each week also has 1 extra lesson ({CONTENT_SESSIONS - TOTAL_SESSIONS} in total). They are optional and do not change your plan, but your first result is saved. For more topics, open the Library.</p>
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
