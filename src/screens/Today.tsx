import { ActiveEdge } from '../components/ActiveEdge';
import { WeeklyGoal, PedagogyReview } from '../components/WeeklyGoal';
import { JournalTodayCard } from './Journal';
import { PhraseOfTheDay } from './Phrases';
import { useStore, exportBackup, setState } from '../lib/storage';
import { exportReminder, formatTime } from '../lib/ics';
import { blocksFor, nextSession, doneToday, doneCount, kindLabel, type BlockId } from '../lib/plan';
import { startSession, discardDraft, sessionDraft } from '../lib/session';
import { go, openQuickBreak } from '../lib/route';
import { resumePoint } from '../lib/resume';
import { deckStats } from '../lib/srs';
import { SESSIONS, TOTAL_SESSIONS, SESSIONS_PER_WEEK, firstOfWeek, weekOf, WEEKS } from '../content';
import { StreakCard } from '../components/StreakCard';
import art from '../assets/practice-notebook.webp';
import { Icon, useKey, isTyping, onControl, MotionButton, toast } from '../components/ui';
import { motion } from 'motion/react';
import { fadeUp, stagger } from '../lib/motion';

const blockIcons: Record<BlockId, string> = {
  intro: 'today', placement: 'progress', setup: 'coach', recall: 'copy', words: 'speaker',
  read: 'notebook', focus: 'settings', retell: 'quote', speak: 'mic', write: 'pen',
  mixed: 'copy', mock: 'briefcase', reflect: 'pen', celebrate: 'star',
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 19 ? 'Good afternoon' : 'Good evening';
};

export function Today() {
  const st = useStore((s) => s);
  const n = nextSession(st);
  const finishedAll = n > TOTAL_SESSIONS;
  const active = sessionDraft(st);
  const practice = sessionDraft(st, true);
  const resumingThis = active && active.n === n;
  const resume = active ? resumePoint(active) : undefined;
  const otherActive = active && !resumingThis ? active : undefined;
  const sunday = new Date().getDay() === 0;
  const already = doneToday(st);
  const deck = deckStats(st);
  const openParked = st.parked.filter((p) => !p.done).length;
  const week = weekOf(Math.min(n, TOTAL_SESSIONS));
  const w = WEEKS[week - 1];
  const s = SESSIONS[Math.min(n, TOTAL_SESSIONS)];
  const completed = doneCount(st);
  const blocks = blocksFor(Math.min(n, TOTAL_SESSIONS));
  const needsReminder = !st.reminderExported && completed > 0;
  const needsBackup = completed > 0 && (!st.lastBackup || Date.now() - new Date(st.lastBackup).getTime() > 7 * 864e5);
  const relaxed = sunday || already;
  const previous = resumingThis ? Math.min(active.step, blocks.length) : 0;
  const weekSessions = Array.from({ length: SESSIONS_PER_WEEK }, (_, i) => firstOfWeek(week) + i);

  useKey((e) => {
    if (e.key === 'Enter' && !isTyping(e) && !onControl(e) && !finishedAll && !relaxed) {
      if (otherActive) startSession(otherActive.n, otherActive.practice);
      else startSession(n);
    }
  }, [n, relaxed, finishedAll, otherActive]);

  const pendingPractice = practice && (
    <motion.div className="panel tight spread" variants={fadeUp} initial="hidden" animate="show">
      <span>Practice session {practice.n}, {SESSIONS[practice.n]?.title}.</span>
      <span className="row">
        <button className="btn sm" onClick={() => startSession(practice.n, true)}>Resume practice · {resumePoint(practice).label}</button>
        <button className="btn sm ghost" onClick={() => discardDraft(practice)}>Discard practice</button>
      </span>
    </motion.div>
  );

  if (finishedAll) {
    return (
      <motion.div className="stack-lg" variants={fadeUp} initial="hidden" animate="show">
        <div className="page-head">
          <h1>You finished all {TOTAL_SESSIONS} sessions.</h1>
          <p className="help">You finished the program. Keep reviewing your cards a few minutes a day. Repeat the mock interviews when you want.</p>
        </div>
        {pendingPractice}
        <div className="progress-streak"><StreakCard celebrate /></div>
        <PedagogyReview />
        <div className="row">
          <button className="btn" onClick={openQuickBreak}>Tengo 3 min</button>
          <button className="btn primary big" onClick={() => go('notebook')}>Review your deck</button>
          <button className="btn big" onClick={() => go('plan')}>Practice any session</button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="stack-lg">
      {otherActive && (
        <motion.div className="panel tight spread" variants={fadeUp} initial="hidden" animate="show">
          <span>
            You have an unfinished session {otherActive.n}, {SESSIONS[otherActive.n]?.title}.
          </span>
          <span className="row">
            <button className="btn sm" onClick={() => startSession(otherActive.n)}>Resume · {resume?.label}</button>
            <button className="btn sm ghost" onClick={() => discardDraft(otherActive)}>Discard</button>
          </span>
        </motion.div>
      )}
      {pendingPractice}

      <header className="today-header">
        <p className="today-kicker">{greeting()}, {st.settings.name}.</p>
        <span className="today-week-label"><Icon name="plan" /> Week {week} of {WEEKS.length}</span>
      </header>

      <div className="today-grid">
        <div className="today-track">
          <motion.section className={otherActive ? "today-hero" : "today-hero active-card-edge"} variants={stagger(0.045)} initial="hidden" animate="show">
            {!otherActive && <ActiveEdge />}
            <div className="today-primary">
              <motion.p className="today-session" variants={fadeUp}>
                {kindLabel(n)} <span aria-hidden="true">·</span> Session {n} of {TOTAL_SESSIONS}
              </motion.p>
              <motion.h1 className="today-title" variants={fadeUp}>{s.title}</motion.h1>
              <motion.p className="today-meta" variants={fadeUp}>
                {already ? 'You finished a session today.' : sunday ? 'Sunday is a rest day.' : w.grammar}
              </motion.p>
              {!otherActive && (
                <motion.div className="row today-actions" variants={fadeUp}>
                  <MotionButton className="btn primary big" onClick={() => startSession(n)}>
                    <Icon name="play" />
                    {resumingThis ? `Resume · ${resume?.label}` : relaxed ? 'Start next session' : 'Start session'}
                    {!relaxed && <span className="kbd">⏎</span>}
                  </MotionButton>
                  {resumingThis && <p className="today-resume-cue">{resume?.cue}</p>}
                </motion.div>
              )}
              <button className="btn today-quick" onClick={openQuickBreak}><Icon name="cup" /> Tengo 3 min</button>
            </div>
            <motion.img className="today-art" src={art} alt="" width={550} height={537} draggable={false} variants={fadeUp} />
          </motion.section>

          <WeeklyGoal key={week} week={week} />
          <section className="course-path" aria-label={`Week ${week} lesson path`}>
            <div className="spread course-path-header">
              <div>
                <p className="small muted">Week {week} path</p>
                <h2>{w.theme}</h2>
              </div>
              <button className="btn ghost sm" onClick={() => go('plan')}>Full plan <Icon name="chevron" /></button>
            </div>
            <motion.ol className="course-nodes" variants={stagger(0.035)} initial="hidden" animate="show">
              {weekSessions.map((number) => {
                const lesson = SESSIONS[number];
                const done = !!st.records[number]?.finishedAt;
                const current = number === n;
                const glyph = done ? 'check' : current ? 'play' : lesson.mock ? 'briefcase' : 'notebook';
                return (
                  <motion.li key={number} variants={fadeUp} aria-current={current ? 'step' : undefined}
                    className={`course-node${done ? ' is-done' : ''}${current ? ' is-current' : ''}`}>
                    <span className="course-glyph" aria-hidden="true"><Icon name={glyph} size={22} /></span>
                    <div className="course-node-label">
                      <span className="small muted">Session {number}{done ? ' · Done' : current ? ' · Up next' : ''}</span>
                      <strong>{lesson.title}</strong>
                    </div>
                  </motion.li>
                );
              })}
            </motion.ol>
          </section>
        </div>

        <aside className="today-rail">
          <StreakCard celebrate />
          <section className="today-outline">
            <div className="spread today-outline-head">
              <h2>Session outline</h2>
              <span className="small muted num">{previous ? `${previous}/${blocks.length} done` : `${blocks.reduce((sum, block) => sum + block.minutes, 0)} min`}</span>
            </div>
            <ol className="today-blocks">
              {blocks.map((block, i) => {
                const current = !!resumingThis && active.step === i;
                return (
                  <li key={block.id} aria-current={current ? 'step' : undefined} style={{ ['--strand-color' as string]: `var(--${block.strand})` }}>
                    <span className="outline-icon"><Icon name={i < previous ? 'check' : blockIcons[block.id]} size={15} /></span>
                    <span className="grow">{block.title}</span>
                    <span className="small muted num">{i < previous ? 'Done' : `${block.minutes} min`}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="today-shortcuts" aria-label="Quick practice" role="group">
            <button className="today-shortcut" onClick={() => go('notebook')}>
              <span className="shortcut-icon review-icon"><Icon name="notebook" size={20} /></span>
              <span className="grow">Review deck<small>{deck.due} cards due</small></span>
              <Icon name="chevron" />
            </button>
            <button className="today-shortcut" onClick={() => go('breaks')}>
              <span className="shortcut-icon break-icon"><Icon name="cup" size={20} /></span>
              <span className="grow">Practice break<small>3, 5 or 10 min</small></span>
              <Icon name="chevron" />
            </button>
          </div>
        </aside>
      </div>

      <PedagogyReview />
      <div className="two-col">
        <JournalTodayCard />
        <PhraseOfTheDay />
      </div>
      <div className="panel tight spread today-habit">
        <div>
          <h3>Your study cue</h3>
          <p className="muted">{st.settings.intention}</p>
        </div>
        {openParked > 0 && <button className="btn ghost sm" onClick={() => go('notebook')}>{openParked} parked thought{openParked === 1 ? '' : 's'}</button>}
      </div>

      {(!st.coachReady && n > 1) || needsBackup || needsReminder ? (
        <motion.section className="stack" variants={fadeUp} initial="hidden" animate="show">
          {!st.coachReady && n > 1 && (
            <div className="panel tight spread">
              <span>Your ChatGPT coach is not set up yet. Speaking and writing are graded there.</span>
              <button className="btn sm" onClick={() => go('coach')}>Set it up</button>
            </div>
          )}
          {needsReminder && (
            <div className="panel tight spread">
              <span>
                Get a daily reminder at {formatTime(st.settings.reminderTime)}, Monday to Saturday.
                <span className="help" style={{ display: 'block' }}>The app cannot remind you by itself. Add the event to your Calendar.</span>
              </span>
              <span className="row">
                <button className="btn sm ghost" onClick={() => go('settings')}>Change time</button>
                <button
                  className="btn sm"
                  onClick={() => {
                    exportReminder(st.settings);
                    setState((s) => ({ ...s, reminderExported: new Date().toISOString() }));
                    toast('Downloaded. Double-click the file to add it to Calendar');
                  }}
                >
                  <Icon name="calendar" /> Add to Calendar
                </button>
              </span>
            </div>
          )}
          {needsBackup && (
            <div className="panel tight spread">
              <span>Your progress lives only in this browser. Download a backup once a week.</span>
              <button className="btn sm" onClick={exportBackup}>
                <Icon name="download" /> Download backup
              </button>
            </div>
          )}
        </motion.section>
      ) : null}
    </div>
  );
}
