import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SESSIONS, TENSES, TOPICS, grammarOf, isGrammarLesson, isShortText, topicLessons, topicOf, topicTexts, unitName } from '../content';
import type { SessionContent, TenseRow, Topic, TopicId } from '../content';
import { linksOf, type LinkKind, type TopicLink } from '../content/links';
import { GrammarExplanation, Marked } from '../components/GrammarNote';
import { CoachLinks, SessionResults } from '../components/SessionResults';
import { startPractice } from '../components/startPractice';
import { Icon } from '../components/ui';
import { doneInTopic } from '../lib/library';
import { fadeUp, reveal, stagger } from '../lib/motion';
import { isSessionDone, sessionMinutes } from '../lib/plan';
import { libraryTopic, openLibrary } from '../lib/route';
import { sessionDraft } from '../lib/session';
import { useStore } from '../lib/storage';

const KINDS: Record<LinkKind, { name: string; one: string; icon: string }> = {
  blog: { name: 'Blogs', one: 'Blog', icon: 'notebook' },
  video: { name: 'Videos', one: 'Video', icon: 'video' },
  reel: { name: 'Reels', one: 'Reel', icon: 'video' },
  tiktok: { name: 'TikToks', one: 'TikTok', icon: 'video' },
};

/** One lesson or one short text, with a button to start it, and its results when it is done. */
function Row({ s }: { s: SessionContent }) {
  const record = useStore((state) => state.records[s.n]);
  const open = useStore((state) => sessionDraft(state, true)?.n === s.n);
  const [details, setDetails] = useState<'results' | 'grammar'>();
  const toggle = (part: 'results' | 'grammar') => setDetails(details === part ? undefined : part);
  const done = isSessionDone(record);
  const text = isShortText(s.n);
  const answers = record?.score.mc;
  const start = open ? 'Continue' : done ? 'Practice again' : 'Start';
  return (
    <div className="library-item">
      <div className="list-row">
        <span className={`library-glyph${done ? ' is-done' : ''}`}><Icon name={done ? 'check' : text ? 'pen' : 'notebook'} size={17} /></span>
        <div className="grow">
          <strong>{s.title}</strong>
          {s.grammar && isGrammarLesson(s.n) ? <>
            <p className="small"><Marked text={s.grammar.examples[0]} /></p>
            <p className="small muted"><span lang="es">{s.es}</span> · about {sessionMinutes(s.n)} min</p>
          </> : (
            <p className="small muted">
              {text ? 'Read and write' : 'Lesson'} · about {sessionMinutes(s.n)} min · {grammarOf(s).grammar}
            </p>
          )}
          {done && <p className="small" style={{ color: 'var(--good)' }}>
            Done{answers ? ` · ${answers[0]} of ${answers[1]} right` : ''}{record.writeScore ? ` · writing ${record.writeScore}/5` : ''}
          </p>}
        </div>
        {s.grammar && <button className="btn sm ghost" aria-label={`Explanation: ${s.title}`} aria-expanded={details === 'grammar'} onClick={() => toggle('grammar')}>Explanation</button>}
        {done && <button className="btn sm ghost" aria-label={`Results: ${s.title}`} aria-expanded={details === 'results'} onClick={() => toggle('results')}>Results</button>}
        <button className={`btn sm${done || open ? '' : ' primary'}`} aria-label={`${start}: ${s.title}`} onClick={() => void startPractice(s.n)}>
          <Icon name="play" /> {start}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {s.grammar && details === 'grammar' && (
          <motion.div key="grammar" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
            <div className="library-results"><GrammarExplanation note={s.grammar} /></div>
          </motion.div>
        )}
        {done && details === 'results' && (
          <motion.div key="results" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
            <div className="stack library-results">
              <SessionResults n={s.n} />
              <div className="row"><CoachLinks n={s.n} /></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LinkRow({ link }: { link: TopicLink }) {
  const { one, icon } = KINDS[link.kind];
  return (
    <a className="list-row library-link" href={link.url} target="_blank" rel="noopener noreferrer">
      <span className="library-glyph"><Icon name={icon} size={17} /></span>
      <span className="grow">
        <strong>{link.title}</strong>
        <span className="small muted">{one} · {link.by}{link.minutes ? ` · ${link.minutes} min` : ''} · {unitName(link.topic, link.unit)}</span>
        <span className="small">{link.note}</span>
      </span>
      <Icon name="external" />
    </a>
  );
}

function Links({ topic }: { topic: TopicId }) {
  const [kind, setKind] = useState<LinkKind>();
  const links = linksOf(topic);
  const kinds = (Object.keys(KINDS) as LinkKind[]).filter((id) => links.some((link) => link.kind === id));
  const shown = links.filter((link) => !kind || link.kind === kind);
  if (!links.length) return null;
  return (
    <section className="panel stack" aria-label="Extra: blogs and videos">
      <div>
        <h2>Extra: blogs and videos</h2>
        <p className="help">
          Optional: the lessons above are complete without these links. Real English from other sites; each link opens in a new tab.
          {shown.some((link) => link.kind === 'video') && ' YouTube can play a video with Spanish audio: if you hear Spanish, open the settings of the video (the gear) and choose the English audio track.'}
        </p>
      </div>
      {kinds.length > 1 && (
        <div className="seg library-kinds" role="group" aria-label="Type of link">
          <button aria-pressed={!kind} onClick={() => setKind(undefined)}>All</button>
          {kinds.map((id) => <button key={id} aria-pressed={kind === id} onClick={() => setKind(id)}>{KINDS[id].name}</button>)}
        </div>
      )}
      <div className="list">{shown.map((link) => <LinkRow key={link.url} link={link} />)}</div>
    </section>
  );
}

const TENSE_TABLES: Partial<Record<TopicId, { title: string; head: string[]; cells: (row: TenseRow) => string[] }>> = {
  tenses: { title: 'All the tenses in one table', head: ['Use it for', 'Form', 'Example'], cells: (row) => [row.use, row.form, row.example] },
  questions: { title: 'Questions in all the tenses in one table', head: ['Yes or no', 'With a question word'], cells: (row) => [row.ask, row.wh] },
};

/** All the tenses by what the learner wants to say: the same groups as the lessons about tenses. */
function TensesTable({ topic }: { topic: TopicId }) {
  const table = TENSE_TABLES[topic];
  if (!table) return null;
  return (
    <motion.details className="panel" variants={fadeUp}>
      <summary><strong>{table.title}</strong></summary>
      <table className="data stacks tenses">
        <thead><tr><th>Tense</th>{table.head.map((name) => <th key={name}>{name}</th>)}</tr></thead>
        {topicOf('tenses').units.filter((unit) => TENSES.some((row) => row.unit === unit.id)).map((unit) => (
          <tbody key={unit.id}>
            <tr className="group"><th colSpan={table.head.length + 1} scope="rowgroup">{unit.name}</th></tr>
            {TENSES.filter((row) => row.unit === unit.id).map((row) => (
              <tr key={row.name}><td><b>{row.name}</b></td>{table.cells(row).map((cell) => <td key={cell}>{cell}</td>)}</tr>
            ))}
          </tbody>
        ))}
      </table>
    </motion.details>
  );
}

function TopicPage({ topic }: { topic: Topic }) {
  const sessions = [...topicLessons(topic.id), ...topicTexts(topic.id)];
  const done = useStore((state) => doneInTopic(state, topic.id));
  return (
    <motion.div className="stack-lg" variants={stagger(0.05)} initial="hidden" animate="show">
      <motion.section className="stack" variants={fadeUp}>
        <div className="spread" style={{ alignItems: 'baseline' }}>
          <h2>{topic.name}</h2>
          <span className="small muted num">{done} of {sessions.length} done</span>
        </div>
        <p className="muted">{topic.about}</p>
      </motion.section>
      <TensesTable topic={topic.id} />
      {topic.units.map((unit) => (
        <motion.section className="panel" key={unit.id} variants={fadeUp} aria-label={unit.name}>
          <h3>{unit.name}</h3>
          <div className="list">{sessions.filter((s) => s.unit === unit.id).map((s) => <Row key={s.n} s={s} />)}</div>
        </motion.section>
      ))}
      <motion.div variants={fadeUp}><Links topic={topic.id} /></motion.div>
    </motion.div>
  );
}

export function Library() {
  const state = useStore((s) => s);
  const draft = sessionDraft(state, true);
  const [id, setId] = useState<TopicId>(libraryTopic() ?? (draft && SESSIONS[draft.n].topic) ?? TOPICS[0].id);
  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>Library</h1>
        <p className="help">More to read, write and watch by topic. The first time you finish a lesson, it counts as your session of the day. A short text is extra. Your first result in each one is saved, and your plan keeps its place.</p>
      </div>
      <div className="chips" role="group" aria-label="Topics">
        {TOPICS.map((topic) => {
          const on = topic.id === id;
          return (
            <button key={topic.id} className="btn sm" aria-pressed={on} style={on ? { background: 'var(--lamp-soft)', borderColor: 'var(--lamp-text)' } : undefined}
              onClick={() => {
                setId(topic.id);
                openLibrary(topic.id);
              }}>
              {topic.name}
            </button>
          );
        })}
      </div>
      <TopicPage key={id} topic={topicOf(id)} />
    </div>
  );
}
