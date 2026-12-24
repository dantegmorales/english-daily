import { ActiveEdge } from '../components/ActiveEdge';
import { WeeklyGoal, PedagogyReview } from '../components/WeeklyGoal';
import { JournalTodayCard } from './Journal';
import { PhraseOfTheDay } from './Phrases';
import { useStore, exportBackup, setState } from '../lib/storage';
import { useToday } from '../lib/useToday';
import { exportReminder, reminderTimes, reminderSummary } from '../lib/ics';
import { blocksFor, currentSession, courseDone, keepsResult, startOptions, sessionMinutes, doneToday, dayDone, doneCount, kindLabel, isSessionDone, partDone, pendingPart, partMinutes, PART_LABEL, PART_HELP, PARTS, type BlockId, type BlockDef, type Part } from '../lib/plan';
import { startSession, discardDraft, sessionDraft } from '../lib/session';
import { go, openLibrary, openQuickBreak } from '../lib/route';
import { resumePoint } from '../lib/resume';
import { deckStats } from '../lib/srs';
import { SESSIONS, TOTAL_SESSIONS, positionOf, sessionName, topicOf, unitName, weekSessions, weekOf, WEEKS } from '../content';
import { DailyChoice } from '../components/DailyChoice';
import { RecommendedLesson } from '../components/RecommendedLesson';
import { StreakCard } from '../components/StreakCard';
import { startPractice } from '../components/startPractice';
import { moreForToday } from '../lib/library';
import art from '../assets/practice-notebook.webp';
import { ask, Icon, useKey, isTyping, onControl, MotionButton, toast } from '../components/ui';
import { motion } from 'motion/react';
import { fadeUp, stagger } from '../lib/motion';

const blockIcons: Record<BlockId, string> = {
  intro: 'today', placement: 'progress', setup: 'coach', recall: 'copy', words: 'speaker',
  read: 'notebook', focus: 'settings', retell: 'quote', speak: 'mic', write: 'pen',
  mixed: 'copy', mock: 'briefcase', reflect: 'pen', celebrate: 'star',
  prep: 'pen', feedback: 'coach',
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 19 ? 'Good afternoon' : 'Good evening';
};

/** Short texts to read and write, for the time that is left when the session of the day is done. */
function MoreForToday() {
  const st = useStore((s) => s);
  const texts = moreForToday(st);
  const open = sessionDraft(st, true)?.n;
  if (!texts.length) return null;
  return (
    <section className="panel stack" aria-label="More for today">
      <div>
        <h2>More for today</h2>
        <p className="help">Your session is done. If you want more, read a short text, answer 4 questions and write a few sentences.</p>
      </div>
      <div className="list">
        {texts.map((s) => (
          <div className="list-row" key={s.n}>
            <div className="grow">
              <strong>{s.title}</strong>
              <p className="small muted">{topicOf(s.topic!).name} · {unitName(s.topic!, s.unit!)} · about {sessionMinutes(s.n)} min</p>
            </div>
            <button className="btn sm" aria-label={`${s.n === open ? 'Continue' : 'Start'}: ${s.title}`} onClick={() => void startPractice(s.n)}><Icon name="play" /> {s.n === open ? 'Continue' : 'Start'}</button>
          </div>
        ))}
      </div>
      <button className="btn ghost sm" onClick={() => openLibrary()}>See all the topics <Icon name="chevron" /></button>
    </section>
  );
}

export function Today() {
  useToday(); // Re-render when the day changes so the greeting, status and child cards stay current.
  const st = useStore((s) => s);
  const finishedAll = courseDone(st);
  const active = sessionDraft(st);
  const practice = sessionDraft(st, true);
  const options = active ? [] : startOptions(st);
  // The hero shows the open session, or the oldest part you can start now.
  const heroN = active?.n ?? options[0]?.n ?? currentSession(st);
  const deskAhead = options.length > 1 ? options[1] : undefined;
  const resume = active ? resumePoint(active) : undefined;
  const sunday = new Date().getDay() === 0;
  const already = doneToday(st);
  const sessionToday = dayDone(st);
  const deck = deckStats(st);
  const openParked = st.parked.filter((p) => !p.done).length;
  const week = weekOf(heroN);
  const w = WEEKS[week - 1];
  const s = SESSIONS[heroN];
  const completed = doneCount(st);
  const blocks = blocksFor(heroN);
  const currentRecord = st.records[heroN];
  const nextPart: Part = options[0]?.part ?? pendingPart(currentRecord) ?? 'desk';
  const activePart = active ? blocks[Math.min(active.step, blocks.length)]?.part : undefined;
  const totalBlockMinutes = sessionMinutes(heroN);
  const blockDone = (block: BlockDef, i: number) => (!!active && i < active.step) || partDone(currentRecord, block.part);
  const doneBlocks = blocks.filter(blockDone).length;
  const heroMeta =
    activePart === 'call'
      ? 'Part 1 · Desk is done. Continue Part 2 · Call.'
      : partDone(currentRecord, 'desk') && !partDone(currentRecord, 'call')
        ? 'Part 1 · Desk is done. Next: Part 2 · Call.'
        : already ? 'You studied today. You can continue if you want.'
          : sunday ? 'Sunday is a rest day.'
            : w.grammar;
  const needsReminder = !st.reminderExported && completed > 0;
  const needsBackup = completed > 0 && (!st.lastBackup || Date.now() - new Date(st.lastBackup).getTime() > 7 * 864e5);
  const relaxed = sunday || sessionToday;
  const sessionsThisWeek = weekSessions(week);

  useKey((e) => {
    if (e.key === 'Enter' && !isTyping(e) && !onControl(e) && !finishedAll && !relaxed) startSession(heroN);
  }, [heroN, relaxed, finishedAll]);

  const counts = practice && keepsResult(st, practice); // not a repeat: the answers are the first ones
  const discardActive = async () => {
    if (!active) return;
    const part = blocks[Math.min(active.step, blocks.length - 1)].part;
    const saved = part === 'call' && partDone(currentRecord, 'desk') ? ' Part 1 stays saved.' : '';
    if (await ask(`Discard your answers in ${PART_LABEL[part]} of ${sessionName(heroN)}, “${s.title}”? Only the answers of this part are deleted.${saved}`)) discardDraft(active);
  };
  const discardPractice = async () => {
    if (practice && (!counts || (await ask(`Discard your answers in “${SESSIONS[practice.n].title}”?`)))) discardDraft(practice);
  };
  const pendingPractice = practice && (
    <motion.div className="panel tight spread" variants={fadeUp} initial="hidden" animate="show">
      <span>{counts ? 'Open' : 'Practice'}: {sessionName(practice.n)} · {SESSIONS[practice.n].title}</span>
      <span className="row">
        <button className="btn sm" onClick={() => startSession(practice.n, true)}>Resume · {resumePoint(practice).label}</button>
        <button className="btn sm ghost" onClick={() => void discardPractice()}>Discard</button>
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
        <MoreForToday />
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
      {pendingPractice}

      <header className="today-header">
        <p className="today-kicker">{greeting()}{st.settings.name.trim() ? `, ${st.settings.name.trim()}` : ''}.</p>
        <span className="today-week-label"><Icon name="plan" /> Week {week} of {WEEKS.length}</span>
      </header>

      <div className="today-grid">
        <div className="today-track">
          <motion.section className="today-hero active-card-edge" variants={stagger(0.045)} initial="hidden" animate="show">
            <ActiveEdge />
            <div className="today-primary">
              <motion.p className="today-session" variants={fadeUp}>
                {kindLabel(heroN)} <span aria-hidden="true">·</span> Session {positionOf(heroN) || 'extra'} of {TOTAL_SESSIONS}
              </motion.p>
              <motion.h1 className="today-title" variants={fadeUp}>{s.title}</motion.h1>
              <motion.p className="today-meta" variants={fadeUp}>
                {heroMeta}
              </motion.p>
              <motion.div className="row today-actions" variants={fadeUp}>
                <div className="row">
                  <MotionButton className="btn primary big" onClick={() => startSession(heroN)}>
                    <Icon name="play" />
                    {active ? `Resume · ${resume?.label}` : `Start ${PART_LABEL[nextPart]}`}
                    {!relaxed && <span className="kbd">⏎</span>}
                  </MotionButton>
                  {active && (
                    <button className="btn sm ghost" style={{ color: 'var(--hero-copy)' }} onClick={() => void discardActive()}>
                      Discard
                    </button>
                  )}
                </div>
                {active && <p className="today-resume-cue">{resume?.cue}</p>}
                {deskAhead && (
                  <button className="btn today-ahead" onClick={() => startSession(deskAhead.n)}>
                    <Icon name="pen" /> At your desk? Start Part 1 · Session {positionOf(deskAhead.n)}
                  </button>
                )}
              </motion.div>
              <button className="btn today-quick" onClick={openQuickBreak}><Icon name="cup" /> Tengo 3 min</button>
            </div>
            <motion.img className="today-art" src={art} alt="" width={550} height={537} draggable={false} variants={fadeUp} />
          </motion.section>

          <DailyChoice planN={heroN} />
          <RecommendedLesson />
          {sessionToday && <MoreForToday />}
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
              {sessionsThisWeek.map((number) => {
                const lesson = SESSIONS[number];
                const record = st.records[number];
                const done = isSessionDone(record);
                const partial = !done && partDone(record, 'desk');
                const current = number === heroN;
                const glyph = done ? 'check' : current ? 'play' : lesson.mock ? 'briefcase' : 'notebook';
                return (
                  <motion.li key={number} variants={fadeUp} aria-current={current ? 'step' : undefined}
                    className={`course-node${done ? ' is-done' : ''}${current ? ' is-current' : ''}`}>
                    <span className="course-glyph" aria-hidden="true"><Icon name={glyph} size={22} /></span>
                    <div className="course-node-label">
                      <span className="small muted">Session {positionOf(number)}{done ? ' · Done' : partial ? ' · Part 1 done' : current ? ' · Up next' : ''}</span>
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
              <span className="small muted num">{doneBlocks ? `${doneBlocks}/${blocks.length} done` : `about ${totalBlockMinutes} min`}</span>
            </div>
            {PARTS.map((part) => {
              const items = blocks.map((block, i) => ({ block, i })).filter(({ block }) => block.part === part);
              if (!items.length) return null;
              const partComplete = items.every(({ block, i }) => blockDone(block, i));
              return (
                <div className="outline-part" key={part}>
                  <div className="spread outline-part-head">
                    <strong className="small">{PART_LABEL[part]}</strong>
                    <span className="small muted num">{partComplete ? `Done · ${partMinutes(heroN, part)} min` : `about ${partMinutes(heroN, part)} min`}</span>
                  </div>
                  <p className="small muted outline-part-help">{PART_HELP[part]}</p>
                  <ol className="today-blocks">
                    {items.map(({ block, i }) => {
                      const current = !!active && active.step === i;
                      const done = blockDone(block, i);
                      return (
                        <li key={block.id} aria-current={current ? 'step' : undefined} style={{ ['--strand-color' as string]: `var(--${block.strand})` }}>
                          <span className="outline-icon"><Icon name={done ? 'check' : blockIcons[block.id]} size={15} /></span>
                          <span className="grow">{block.title}</span>
                          <span className="small muted num">{done ? 'Done' : `${block.minutes} min`}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              );
            })}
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
            <button className="today-shortcut" onClick={() => openLibrary()}>
              <span className="shortcut-icon"><Icon name="library" size={20} /></span>
              <span className="grow">Library<small>Lessons, short texts and links by topic</small></span>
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

      {(!st.coachReady && heroN > 1) || needsBackup || needsReminder ? (
        <motion.section className="stack" variants={fadeUp} initial="hidden" animate="show">
          {!st.coachReady && heroN > 1 && (
            <div className="panel tight spread">
              <span>Your ChatGPT coach is not set up yet. Speaking and writing are graded there.</span>
              <button className="btn sm" onClick={() => go('coach')}>Set it up</button>
            </div>
          )}
          {needsReminder && (
            <div className="panel tight spread">
              <span>
                Get daily reminders: {reminderSummary(reminderTimes(st.settings))}.
                <span className="help" style={{ display: 'block' }}>The app cannot remind you by itself. Add the two events to your Calendar.</span>
              </span>
              <span className="row">
                <button className="btn sm ghost" onClick={() => go('settings')}>Change times</button>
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
