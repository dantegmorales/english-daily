import { WeakPoints } from '../components/WeakPoints';
import { WeeklyGoal } from '../components/WeeklyGoal';
import { useStore, type ScoreKey } from '../lib/storage';
import { deckStats } from '../lib/srs';
import { byStart, doneCount, currentSession, blockTimings, isSessionDone, partDone } from '../lib/plan';
import { weekOf, PLAN, SESSIONS, TOTAL_SESSIONS, FINAL_SESSION, WEEKS, isLibrary, positionOf } from '../content';
import { LineChart, type Series } from '../components/LineChart';
import { bandFor, DECK_LABEL } from './blocks/Special';
import { motion } from 'motion/react';
import { CountUp } from '../components/ui';
import { fadeUp, stagger, ease } from '../lib/motion';
import { StreakCard } from '../components/StreakCard';

const inView = { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: 0.08 }, variants: fadeUp } as const;

const weeksForGoals = WEEKS.map((week) => week.n);

const SKILLS: { key: ScoreKey; name: string; color: string }[] = [
  { key: 'mc', name: 'Reading questions', color: 'var(--series-1)' },
  { key: 'errors', name: 'Spot the error', color: 'var(--series-2)' },
  { key: 'gaps', name: 'Fill the gap', color: 'var(--series-3)' },
  { key: 'order', name: 'Word order', color: 'var(--series-4)' },
  { key: 'dictation', name: 'Dictation (older sessions)', color: 'var(--ink-3)' },
];

export function Progress() {
  const st = useStore((s) => s);
  const records = Object.values(st.records);
  const finished = records
    .filter((r) => partDone(r, 'desk'))
    .sort(byStart);
  const done = doneCount(st);
  const extra = records.filter((r) => isSessionDone(r) && !PLAN.includes(r.n)).length;
  const minutes = Math.round(records.reduce((a, r) => a + (r.seconds || 0), 0) / 60);
  const deck = deckStats(st);
  const bonusMinutes = Math.round((st.breaks ?? []).reduce((a, b) => a + b.seconds, 0) / 60);
  const currentWeek = weekOf(currentSession(st));

  const weeks = Array.from({ length: Math.max(1, currentWeek) }, (_, i) => i + 1);
  const accuracy: Series[] = SKILLS.map((sk) => ({
    name: sk.name,
    color: sk.color,
    values: weeks.map((w) => {
      let c = 0;
      let t = 0;
      finished.filter((r) => weekOf(r.n) === w).forEach((r) => {
        const sc = r.score[sk.key];
        if (sc) {
          c += sc[0];
          t += sc[1];
        }
      });
      return t ? (c / t) * 100 : null;
    }),
  })).filter((series) => series.name !== 'Dictation (older sessions)' || series.values.some((v) => v !== null));

  const scored = finished.filter((r) => r.speakScore || r.writeScore);
  const chat: Series[] = [
    { name: 'Speaking', color: 'var(--series-1)', values: scored.map((r) => r.speakScore ?? null) },
    { name: 'Writing', color: 'var(--series-2)', values: scored.map((r) => r.writeScore ?? null) },
  ];

  const timings = blockTimings(st);
  const fmtMin = (m: number) => (m >= 10 ? Math.round(m).toString() : m.toFixed(1));
  const p1 = st.records[1]?.score.placement;
  const pF = st.records[FINAL_SESSION]?.score.placement;
  const deckTotal = Math.max(1, deck.learning + deck.familiar + deck.mastered);
  const deckParts = [
    { label: 'Learning', count: deck.learning, color: 'color-mix(in srgb, var(--series-1) 35%, transparent)' },
    { label: 'Familiar', count: deck.familiar, color: 'color-mix(in srgb, var(--series-1) 65%, transparent)' },
    { label: 'Mastered', count: deck.mastered, color: 'var(--series-1)' },
  ];

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>Progress</h1>
        <p className="help">Your real progress: sessions, accuracy by skill, ChatGPT scores and your review cards.</p>
      </div>

      <div className="progress-streak"><StreakCard /></div>
      <details className="panel stack">
        <summary>Goals for the 13 weeks</summary>
        <div className="stack">{weeksForGoals.map((week) => <WeeklyGoal key={week} week={week} />)}</div>
      </details>

      <motion.div className="stats" variants={stagger(0.06)} initial="hidden" animate="show">
        <motion.div className="stat panel tight" variants={fadeUp}>
          <div className="v">
            <CountUp to={done} />
            <span className="faint" style={{ fontSize: 18 }}> / {TOTAL_SESSIONS}</span>
          </div>
          <div className="l">Sessions done{extra ? `, plus ${extra} extra` : ''}</div>
        </motion.div>
        <motion.div className="stat panel tight" variants={fadeUp}>
          <div className="v">
            <CountUp to={minutes} duration={0.8} />
          </div>
          <div className="l">Minutes practiced{bonusMinutes > 0 ? `, plus ${bonusMinutes} bonus from breaks` : ''}</div>
        </motion.div>
        <motion.div className="stat panel tight" variants={fadeUp}>
          <div className="v">
            <CountUp to={deck.total} />
          </div>
          <div className="l">{DECK_LABEL}, {deck.mastered} mastered</div>
        </motion.div>
        <motion.div className="stat panel tight" variants={fadeUp}>
          <div className="v">
            <CountUp to={currentWeek} duration={0.4} />
          </div>
          <div className="l">Current week of 13</div>
        </motion.div>
      </motion.div>

      <WeakPoints />

      <motion.div className="panel stack" {...inView}>
        <h2>Accuracy by week</h2>
        <p className="help">Percent of correct answers for each exercise type. It is normal for it to go up and down. Each week has new grammar.</p>
        {finished.length ? (
          <LineChart title="Accuracy by week" labels={weeks.map((w) => `W${w}`)} series={accuracy} />
        ) : (
          <p className="muted">Finish Part 1 of your first session to see data here.</p>
        )}
      </motion.div>

      <motion.div className="panel stack" {...inView}>
        <h2>Time per block</h2>
        <p className="help">Average real minutes compared with the plan. Blocks that take longer than planned come first.</p>
        {timings.length ? (
          <div className="table-scroll">
            <table className="data timing">
              <thead>
                <tr>
                  <th>Block</th>
                  <th className="num">Plan</th>
                  <th className="num">Real</th>
                  <th className="num">Difference</th>
                  <th className="num">Sessions</th>
                </tr>
              </thead>
              <tbody>
                {timings.map((t) => {
                  const diff = t.realMinutes - t.plannedMinutes;
                  return (
                    <tr key={t.id}>
                      <td>{t.title}</td>
                      <td className="num">{fmtMin(t.plannedMinutes)} min</td>
                      <td className="num">{fmtMin(t.realMinutes)} min</td>
                      <td className="num" style={{ color: diff > 1 ? 'var(--bad)' : diff < -1 ? 'var(--good)' : undefined }}>
                        {diff >= 0 ? '+' : '−'}{fmtMin(Math.abs(diff))}
                      </td>
                      <td className="num muted">{t.sessions}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">Finish Part 1 of a session to see how long each block really takes.</p>
        )}
      </motion.div>

      <motion.div className="panel stack" {...inView}>
        <h2>ChatGPT scores</h2>
        <p className="help">Your scores from 1 to 5 after you speak or write with your ChatGPT project.</p>
        {scored.length ? (
          <LineChart
            title="ChatGPT scores"
            labels={scored.map((r) => (PLAN.includes(r.n) ? `S${positionOf(r.n)}` : isLibrary(r.n) ? 'Lib' : 'Extra'))}
            names={scored.map((r) => `${PLAN.includes(r.n) ? `S${positionOf(r.n)}` : isLibrary(r.n) ? 'Library' : 'Extra'} · ${SESSIONS[r.n]?.title ?? ''}`)}
            series={chat}
            min={0}
            max={5}
            unit=""
            ticks={[1, 3, 5]}
          />
        ) : (
          <p className="muted">Add a score in a Write block or in Call feedback to see it here.</p>
        )}
      </motion.div>

      <motion.div className="panel stack" {...inView}>
        <h2>Your review deck</h2>
        <p className="help">Learning = new cards. Familiar = you remember them after a few days. Mastered = you remember them after weeks.</p>
        {deck.total ? (
          <>
            <div className="deckbar" role="img" aria-label={`Learning ${deck.learning}, familiar ${deck.familiar}, mastered ${deck.mastered}`}>
              {deckParts
                .filter((p) => p.count > 0)
                .map((p, i) => (
                  <motion.div
                    key={p.label}
                    style={{ background: p.color }}
                    title={`${p.label}: ${p.count}`}
                    initial={{ width: '0%' }}
                    whileInView={{ width: `${(p.count / deckTotal) * 100}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease, delay: 0.15 + i * 0.12 }}
                  />
                ))}
            </div>
            <div className="legend">
              {deckParts.map((p) => (
                <span key={p.label}>
                  <i style={{ background: p.color, height: 10, width: 10, borderRadius: 3 }} />
                  {p.label} <b className="num" style={{ color: 'var(--ink)' }}>{p.count}</b>
                </span>
              ))}
            </div>
            <p className="muted">
              {deck.due} card{deck.due === 1 ? '' : 's'} due today.
            </p>
          </>
        ) : (
          <p className="muted">Finish your first session to see data here. New words enter your deck after the New words block.</p>
        )}
      </motion.div>

      <motion.div className="panel stack" {...inView}>
        <h2>Placement test</h2>
        <p className="help">Session 1 and the last session have different questions about the same skills, so you can compare the two results.</p>
        <div className="two-col">
          <div className="stat">
            <div className="v">{p1 ? `${p1[0]} / ${p1[1]}` : '—'}</div>
            <div className="l">Day 1{p1 ? `, rough level ${bandFor(p1[0])}` : ': take it in session 1'}</div>
          </div>
          <div className="stat">
            <div className="v">{pF ? `${pF[0]} / ${pF[1]}` : '—'}</div>
            <div className="l">Final{pF ? `, rough level ${bandFor(pF[0])}` : `: session ${TOTAL_SESSIONS}`}</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
