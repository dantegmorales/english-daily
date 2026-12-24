import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { getState, setState, useStore, uid, type AppState, type Story, type StoryDraft } from '../lib/storage';
import { QUESTIONS, CATEGORY_LABEL, CATEGORY_HELP, STORY_TAGS, TAG_HELP, type QCategory, type InterviewQuestion, type StoryTag } from '../content/interview';
import { questionPrompt, storyFeedbackPrompt, tailorPrompt, fullMockPrompt, STORY_WORDS, storyLength } from '../lib/interviewPrompts';
import { CHATGPT_URL, getCoachProjectUrl } from '../lib/prompts';
import { chime } from '../lib/speech';
import { seededShuffle, wordCount } from '../lib/text';
import { fadeUp, stagger, slide, reveal } from '../lib/motion';
import { ask, CopyButton, Scale, Icon, MotionButton, CountUp, toast, useKey, isTyping, onControl } from '../components/ui';

type Tab = 'practice' | 'stories' | 'posting' | 'bank';
type Filter = 'mixed' | 'new' | QCategory;

const CATEGORIES = Object.keys(CATEGORY_LABEL) as QCategory[];
const TOTAL = QUESTIONS.length;
const ANSWER_SECONDS = 120;

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Stories whose tags match a behavioral question, best match first. */
function storiesFor(q: InterviewQuestion, stories: Story[]): Story[] {
  if (!q.tags?.length) return [];
  return stories
    .map((s) => ({ s, hits: s.tags.filter((t) => q.tags!.includes(t)).length }))
    .filter((x) => x.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((x) => x.s);
}

export function Interview() {
  const [tab, setTab] = useState<Tab>('practice');
  const [startWith, setStartWith] = useState<string | null>(null);
  const practice = useStore((s) => s.interview);
  const practiced = QUESTIONS.filter((q) => practice[q.id]?.count).length;

  return (
    <motion.div className="stack-lg" variants={stagger(0.06)} initial="hidden" animate="show">
      <motion.div className="page-head" variants={fadeUp}>
        <h1>Interview prep</h1>
        <p className="help">
          Prepare your stories once. Practice answers out loud in your free time. This does not change your session plan.
        </p>
      </motion.div>

      <motion.div className="spread" variants={fadeUp}>
        <div className="seg" role="tablist" aria-label="Interview prep sections">
          {(
            [
              ['practice', 'Practice'],
              ['stories', 'My stories'],
              ['posting', 'Job posting'],
              ['bank', 'Question bank'],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} aria-pressed={tab === id} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>
        <span className="small muted num">
          <CountUp to={practiced} /> of {TOTAL} questions practiced
        </span>
      </motion.div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} variants={fadeUp} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
          {tab === 'practice' && <PracticeTab startWith={startWith} clearStart={() => setStartWith(null)} />}
          {tab === 'stories' && <StoriesTab />}
          {tab === 'posting' && <PostingTab />}
          {tab === 'bank' && (
            <BankTab
              onPractice={(id) => {
                setStartWith(id);
                setTab('practice');
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

/* ======================= Practice ======================= */
function Coverage() {
  const practice = useStore((s) => s.interview);
  return (
    <div className="stack" style={{ gap: 8 }}>
      {CATEGORIES.map((c) => {
        const qs = QUESTIONS.filter((q) => q.category === c);
        const done = qs.filter((q) => practice[q.id]?.count).length;
        return (
          <div key={c} style={{ display: 'grid', gridTemplateColumns: '170px 1fr 48px', alignItems: 'center', gap: 12 }}>
            <span className="small muted">{CATEGORY_LABEL[c]}</span>
            <div style={{ height: 6, borderRadius: 3, background: 'var(--surface-2)', overflow: 'hidden' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(done / qs.length) * 100}%` }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: '100%', borderRadius: 3, background: 'var(--ink-3)' }}
              />
            </div>
            <span className="small faint num" style={{ textAlign: 'right' }}>
              {done}/{qs.length}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function buildQueue(filter: Filter, practice: Record<string, { count: number }>, first?: string | null): string[] {
  let pool = QUESTIONS;
  if (filter === 'new') pool = QUESTIONS.filter((q) => !practice[q.id]?.count);
  else if (filter !== 'mixed') pool = QUESTIONS.filter((q) => q.category === filter);
  // least practiced first, shuffled inside each group
  const shuffled = seededShuffle(pool, `${filter}-${Date.now()}`).sort((a, b) => (practice[a.id]?.count ?? 0) - (practice[b.id]?.count ?? 0));
  const ids = shuffled.map((q) => q.id);
  if (first) return [first, ...ids.filter((id) => id !== first)];
  return ids;
}

function PracticeTab({ startWith, clearStart }: { startWith: string | null; clearStart: () => void }) {
  const practice = useStore((s) => s.interview);
  const stories = useStore((s) => s.stories);
  const [filter, setFilter] = useState<Filter>('mixed');
  const [queue, setQueue] = useState<string[]>(() => buildQueue('mixed', practice, startWith));
  const [pos, setPos] = useState(0);

  useEffect(() => {
    if (startWith) {
      setQueue(buildQueue(filter, practice, startWith));
      setPos(0);
      clearStart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startWith]);

  const changeFilter = (f: Filter) => {
    // let Enter start the timer right away instead of reopening the select
    (document.activeElement as HTMLElement | null)?.blur?.();
    setFilter(f);
    setQueue(buildQueue(f, practice));
    setPos(0);
  };

  const q = QUESTIONS.find((x) => x.id === queue[pos]);

  return (
    <div className="stack-lg">
      <div className="row">
        <label className="row small muted" style={{ gap: 8 }}>
          Questions from
          <select value={filter} onChange={(e) => changeFilter(e.target.value as Filter)} style={{ width: 'auto' }} aria-label="Question set">
            <option value="mixed">Mixed (least practiced first)</option>
            <option value="new">Not practiced yet</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
        <span className="grow" />
        {q && (
          <span className="small faint num">
            Question {pos + 1} of {queue.length}
          </span>
        )}
      </div>

      <AnimatePresence mode="wait" custom={1}>
        {q ? (
          <motion.div key={`${q.id}-${pos}`} custom={1} variants={slide} initial="enter" animate="center" exit="exit">
            <QuestionCard q={q} stories={stories} prev={practice[q.id]} onNext={() => {
              chime(pos + 1 === queue.length ? 'complete' : 'advance');
              setPos((p) => p + 1);
            }} />
          </motion.div>
        ) : (
          <motion.div key="empty" className="panel stack" variants={fadeUp} initial="hidden" animate="show">
            <h3>{queue.length ? 'You finished this set.' : 'Nothing here yet.'}</h3>
            <p className="help">
              {queue.length ? 'Good work. Choose another group of questions, or start this one again.' : 'You practiced all the questions in this group. Choose "Mixed" to review them.'}
            </p>
            <div className="row">
              <button className="btn primary" onClick={() => changeFilter(filter)}>
                Start this set again
              </button>
              <button className="btn" onClick={() => changeFilter('mixed')}>
                Mixed questions
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="panel stack">
        <div className="spread">
          <h3>Coverage</h3>
          <span className="small faint">Practice each question at least once before a real interview</span>
        </div>
        <Coverage />
      </div>
    </div>
  );
}

export type Phase = 'ready' | 'running' | 'done';

/** Records one completed practice pass for an interview question. */
export function recordQuestionPractice(
  s: AppState,
  qId: string,
  data: { score?: number; storyId?: string; notes?: string },
  now = new Date().toISOString(),
): AppState {
  const old = s.interview[qId];
  return {
    ...s,
    interview: {
      ...s.interview,
      [qId]: {
        count: (old?.count ?? 0) + 1,
        last: now,
        score: data.score ?? old?.score,
        storyId: data.storyId ?? old?.storyId,
        notes: data.notes?.trim() || old?.notes,
      },
    },
  };
}

/** What Enter does on a question card, or null when the key should be ignored. */
export function questionCardKeyAction(params: {
  key: string;
  repeat: boolean;
  present: boolean;
  left: boolean;
  typing: boolean;
  onControl: boolean;
  phase: Phase;
}): 'start' | 'finish' | 'next' | null {
  if (!params.present || params.left || params.repeat || params.key !== 'Enter' || params.typing || params.onControl) return null;
  if (params.phase === 'ready') return 'start';
  if (params.phase === 'running') return 'finish';
  return 'next';
}

/** One-shot guard shared by Next question and card unmount so an answer is saved and left at most once. */
export function createQuestionLeaveGuard(onSave: () => void, onAdvance: () => void) {
  let left = false;
  // Not the same as left: the browser can bring back a page that saved on its way out, and Next question must still work there.
  let saved = false;
  return {
    hasLeft: () => left,
    next: (phase: Phase) => {
      if (left) return false;
      left = true;
      if (phase !== 'ready' && !saved) onSave();
      saved = true;
      onAdvance();
      return true;
    },
    saveOnLeave: (phase: Phase) => {
      if (saved || phase !== 'done') return false;
      saved = true;
      onSave();
      return true;
    },
  };
}

function QuestionCard({ q, stories, prev, onNext }: { q: InterviewQuestion; stories: Story[]; prev?: { count: number; score?: number; notes?: string }; onNext: () => void }) {
  const matches = useMemo(() => storiesFor(q, stories), [q, stories]);
  const [phase, setPhase] = useState<Phase>('ready');
  const [left, setLeft] = useState(ANSWER_SECONDS);
  const [score, setScore] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [storyId, setStoryId] = useState<string | undefined>(matches[0]?.id);
  const [showStory, setShowStory] = useState(false);
  const story = stories.find((s) => s.id === storyId);
  const present = useIsPresent();
  const latest = useRef({ phase, score, notes, storyId, onNext });
  latest.current = { phase, score, notes, storyId, onNext };
  const guard = useRef<ReturnType<typeof createQuestionLeaveGuard> | null>(null);
  guard.current ??= createQuestionLeaveGuard(
    () => setState((s) => recordQuestionPractice(s, q.id, latest.current)),
    () => latest.current.onNext(),
  );

  useEffect(() => {
    if (phase !== 'running') return;
    if (left <= 0) {
      chime('soft');
      setPhase('done');
      return;
    }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left]);

  // Save a finished answer if the learner leaves the card without clicking Next question.
  // Empty deps keep re-renders (rating, notes, timer) from running this cleanup.
  useEffect(() => {
    const saveOnLeave = () => {
      guard.current!.saveOnLeave(latest.current.phase);
    };
    window.addEventListener('pagehide', saveOnLeave);
    return () => {
      window.removeEventListener('pagehide', saveOnLeave);
      saveOnLeave();
    };
  }, []);

  const next = () => {
    guard.current!.next(latest.current.phase);
  };

  useKey(
    (e) => {
      const action = questionCardKeyAction({
        key: e.key,
        repeat: e.repeat,
        present,
        left: guard.current!.hasLeft(),
        typing: isTyping(e),
        onControl: onControl(e),
        phase,
      });
      if (!action) return;
      e.preventDefault();
      if (action === 'start') setPhase('running');
      else if (action === 'finish') setPhase('done');
      else next();
    },
    [present, phase],
  );

  return (
    <div className="stack-lg">
      <div className="stack" style={{ gap: 10 }}>
        <span className="small faint">
          {CATEGORY_LABEL[q.category]}
          {prev?.count ? `, practiced ${prev.count} time${prev.count === 1 ? '' : 's'}${prev.score ? `, last score ${prev.score}/5` : ''}` : ''}
        </span>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 32, lineHeight: 1.2, fontWeight: 620, letterSpacing: '-0.015em', maxWidth: '26ch' }}>{q.q}</p>
        <p className="help">{q.focus}</p>
      </div>

      <div className="inset stack" style={{ gap: 6 }}>
        <span className="small faint">Tip</span>
        <p>{q.tip}</p>
      </div>

      {q.category === 'behavioral' && (
        <div className="stack" style={{ gap: 8 }}>
          {stories.length === 0 ? (
            <p className="small muted">Write your STAR stories in “My stories” and the app will suggest one for each behavioral question.</p>
          ) : (
            <>
              <div className="row">
                <span className="small muted">Story to use</span>
                <select value={storyId ?? ''} onChange={(e) => setStoryId(e.target.value || undefined)} style={{ width: 'auto' }} aria-label="Story to use">
                  <option value="">No story</option>
                  {[...matches, ...stories.filter((s) => !matches.includes(s))].map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title || '(no title)'}
                      {matches.includes(s) ? ' (good fit)' : ''}
                    </option>
                  ))}
                </select>
                {story && (
                  <button className="btn ghost sm" onClick={() => setShowStory((x) => !x)}>
                    {showStory ? 'Hide notes' : 'Show my notes'}
                  </button>
                )}
              </div>
              <AnimatePresence initial={false}>
                {story && showStory && (
                  <motion.div variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
                    <div className="inset stack small" style={{ gap: 6 }}>
                      <p><b>S</b> {story.situation}</p>
                      <p><b>T</b> {story.task}</p>
                      <p><b>A</b> {story.action}</p>
                      <p><b>R</b> {story.result}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      )}

      <div className="panel stack centered" style={{ textAlign: 'center' }}>
        <div className="round-clock" aria-live="off" style={{ fontSize: 64, color: phase === 'done' && left <= 0 ? 'var(--lamp-text)' : undefined }}>
          {fmt(left)}
        </div>
        {phase === 'ready' && (
          <>
            <p className="help">Answer out loud, like in a real interview. Do not write the answer.</p>
            <MotionButton className="btn primary big" onClick={() => setPhase('running')}>
              <Icon name="play" /> Answer out loud <span className="kbd">⏎</span>
            </MotionButton>
          </>
        )}
        {phase === 'running' && (
          <button className="btn" onClick={() => setPhase('done')}>
            I'm done <span className="kbd">⏎</span>
          </button>
        )}
        {phase === 'done' && <p className="small muted">{left <= 0 ? 'Time is up. Finish your sentence, then rate your answer.' : 'How did that answer feel?'}</p>}
      </div>

      <AnimatePresence initial={false}>
        {phase === 'done' && (
          <motion.div variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
            <div className="stack">
              <div className="spread">
                <span>Rate your answer</span>
                <Scale label="Answer rating" value={score} onChange={setScore} />
              </div>
              <label className="field">
                <span>Note for next time (optional)</span>
                <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={prev?.notes || 'Say the result with a number…'} />
              </label>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="block-foot">
        <CopyButton text={questionPrompt(q, story)} label="Copy for ChatGPT" done="Copied. Paste it in your English Coach project and use voice mode" />
        <MotionButton className={`btn ${phase === 'done' ? 'primary' : ''} big`} onClick={next}>
          {phase === 'ready' ? 'Skip' : 'Next question'} {phase === 'done' && <span className="kbd">⏎</span>}
        </MotionButton>
      </div>
    </div>
  );
}

/* ======================= Stories ======================= */
export const NEW_STORY_DRAFT = 'new';

export const storyDraftKey = (id: string) => id || NEW_STORY_DRAFT;

export function toStoryDraft(s: Pick<Story, 'title' | 'situation' | 'task' | 'action' | 'result' | 'tags'>): StoryDraft {
  return {
    title: s.title,
    situation: s.situation,
    task: s.task,
    action: s.action,
    result: s.result,
    tags: [...s.tags],
  };
}

/** True when a draft differs from the saved story, or has any text or tag for a new story. */
export function storyDraftChanged(draft: StoryDraft, saved?: Story): boolean {
  if (!saved) {
    return !!(draft.title.trim() || draft.situation.trim() || draft.task.trim() || draft.action.trim() || draft.result.trim() || draft.tags.length);
  }
  const sameTags = draft.tags.length === saved.tags.length && draft.tags.every((t) => saved.tags.includes(t));
  return (
    draft.title !== saved.title ||
    draft.situation !== saved.situation ||
    draft.task !== saved.task ||
    draft.action !== saved.action ||
    draft.result !== saved.result ||
    !sameTags
  );
}

export function hasStoryDraft(drafts: Record<string, StoryDraft> | undefined, saved?: Story): boolean {
  const draft = drafts?.[storyDraftKey(saved?.id ?? '')];
  return !!draft && storyDraftChanged(draft, saved);
}

/** Returns the story with any saved draft applied on top so the editor resumes where the learner left off. */
export function openStoryWithDraft(story: Story, drafts?: Record<string, StoryDraft>): Story {
  const draft = drafts?.[storyDraftKey(story.id)];
  return draft ? { ...story, ...draft, tags: [...draft.tags] } : story;
}

export function dropStoryDraft(s: AppState, id: string): AppState {
  const key = storyDraftKey(id);
  if (!s.storyDrafts || !(key in s.storyDrafts)) return s;
  const next = { ...s.storyDrafts };
  delete next[key];
  if (Object.keys(next).length === 0) {
    const { storyDrafts: _removed, ...rest } = s;
    return rest;
  }
  return { ...s, storyDrafts: next };
}

export function putStoryDraft(s: AppState, id: string, draft: StoryDraft): AppState {
  const key = storyDraftKey(id);
  const saved = id ? s.stories.find((x) => x.id === id) : undefined;
  // Another tab can delete the story while its editor is open here: its draft goes too.
  if ((id && !saved) || !storyDraftChanged(draft, saved)) return dropStoryDraft(s, id);
  return { ...s, storyDrafts: { ...s.storyDrafts, [key]: toStoryDraft(draft) } };
}

export function saveStoryState(s: AppState, d: Story, now = new Date().toISOString()): AppState {
  const draftId = d.id;
  const saved: Story = { ...d, id: d.id || uid(), title: d.title.trim(), updated: now };
  const stories = s.stories.some((x) => x.id === saved.id)
    ? s.stories.map((x) => (x.id === saved.id ? saved : x))
    : [...s.stories, saved];
  return dropStoryDraft({ ...s, stories }, draftId);
}

export function deleteStoryState(s: AppState, id: string): AppState {
  return dropStoryDraft({ ...s, stories: s.stories.filter((x) => x.id !== id) }, id);
}

const EMPTY_STORY = (): Story => ({ id: '', title: '', situation: '', task: '', action: '', result: '', tags: [], updated: '' });

const FIELDS: { key: 'situation' | 'task' | 'action' | 'result'; label: string; help: string; rows: number }[] = [
  { key: 'situation', label: 'Situation', help: 'Short context: where you worked, the project and what happened. 1–2 sentences.', rows: 2 },
  { key: 'task', label: 'Task', help: 'Your responsibility or the specific challenge. 1 sentence.', rows: 2 },
  { key: 'action', label: 'Action', help: 'What YOU did, step by step. Use "I…". This is the longest part.', rows: 5 },
  { key: 'result', label: 'Result', help: 'The result, with a number if possible, and what you learned.', rows: 3 },
];

const storyWords = (s: Story) => wordCount([s.situation, s.task, s.action, s.result].join(' '));

function StoriesTab() {
  const stories = useStore((s) => s.stories);
  const drafts = useStore((s) => s.storyDrafts);
  const [editing, setEditing] = useState<{ key: string; seq: number } | null>(null);
  const openEditor = (key: string) => setEditing((cur) => (cur?.key === key ? cur : { key, seq: (cur?.seq ?? 0) + 1 }));
  const editingStory = !editing
    ? null
    : editing.key === NEW_STORY_DRAFT
      ? EMPTY_STORY()
      : stories.find((s) => s.id === editing.key) ?? null;
  const hasNewDraft = hasStoryDraft(drafts);

  return (
    <div className="stack-lg">
      <div className="spread">
        <p className="muted" style={{ maxWidth: '62ch' }}>
          Write 5–6 real stories once. With small changes they answer most behavioral questions. Aim for {STORY_WORDS.min}–{STORY_WORDS.max} words: about two minutes out loud.
        </p>
        <MotionButton className="btn primary" onClick={() => openEditor(NEW_STORY_DRAFT)}>
          {hasNewDraft ? 'Continue your story' : 'New story'}
        </MotionButton>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {editing && editingStory && (
          <motion.div key={`${editing.key}-${editing.seq}`} variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
            <StoryEditor story={editingStory} onClose={() => setEditing(null)} />
          </motion.div>
        )}
      </AnimatePresence>

      {stories.length === 0 && !editingStory ? (
        <div className="panel stack">
          <h3>No stories yet</h3>
          <p className="help">
            Ideas to start: a conflict with a teammate, a bug in production, a very tight deadline, something you learned fast, and the project you are most proud of.
          </p>
        </div>
      ) : (
        <motion.div className="stack" variants={stagger(0.05)} initial="hidden" animate="show">
          {stories.map((s) => {
            const fits = QUESTIONS.filter((q) => q.tags?.some((t) => s.tags.includes(t)));
            const words = storyWords(s);
            const hasDraft = hasStoryDraft(drafts, s);
            return (
              <motion.div key={s.id} className="panel stack" variants={fadeUp} layout>
                <div className="spread">
                  <div className="row" style={{ gap: 8 }}>
                    <h3>{s.title || '(no title)'}</h3>
                    {hasDraft && <span className="small" style={{ color: 'var(--lamp-text)' }}>Unsaved changes</span>}
                  </div>
                  <span className={`small num ${storyLength(words) === 'good' ? 'muted' : 'faint'}`}>{words} words</span>
                </div>
                {s.tags.length > 0 && (
                  <div className="chips">
                    {s.tags.map((t) => (
                      <span key={t} className="chip small">{t}</span>
                    ))}
                  </div>
                )}
                {fits.length > 0 && (
                  <p className="small muted">
                    Answers {fits.length} question{fits.length === 1 ? '' : 's'}, for example: “{fits[0].q}”
                  </p>
                )}
                <div className="row">
                  <button className="btn sm" onClick={() => openEditor(s.id)}>Edit</button>
                  <CopyButton text={storyFeedbackPrompt(s)} label="Copy story for feedback" done="Copied. Paste it in your English Coach project" className="btn sm" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

function StoryEditor({ story, onClose }: { story: Story; onClose: () => void }) {
  const [d, setD] = useState<Story>(() => openStoryWithDraft(story, getState().storyDrafts));
  const present = useIsPresent();
  const draftRef = useRef(d);
  const pending = useRef<StoryDraft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closed = useRef(false); // after Save, Cancel or Delete the editor still works while it leaves the screen
  const words = storyWords(d);
  const length = storyLength(words);
  const canSave = !!d.title.trim() && !!d.action.trim();

  const flushDraft = () => {
    clearTimeout(timer.current);
    const draft = pending.current;
    pending.current = null;
    if (draft) setState((s) => putStoryDraft(s, story.id, draft));
  };

  const set = (patch: Partial<Story>) => {
    if (closed.current) return;
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    setD(next);
    pending.current = toStoryDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(flushDraft, 400);
  };

  // Flush as soon as the editor starts leaving so switching stories or tabs never loses recent typing.
  useEffect(() => {
    if (!present) flushDraft();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [present]);

  useEffect(() => {
    window.addEventListener('pagehide', flushDraft);
    return () => {
      window.removeEventListener('pagehide', flushDraft);
      flushDraft();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story.id]);

  /** The draft is finished: nothing writes it again. */
  const close = () => {
    closed.current = true;
    clearTimeout(timer.current);
    pending.current = null;
    onClose();
  };

  const save = () => {
    if (closed.current) return;
    setState((s) => saveStoryState(s, draftRef.current));
    toast('Story saved');
    close();
  };

  const cancel = async () => {
    const saved = story.id ? getState().stories.find((x) => x.id === story.id) : undefined;
    if (storyDraftChanged(toStoryDraft(draftRef.current), saved) && !(await ask('Discard your unsaved changes to this story?'))) return;
    if (closed.current) return;
    setState((s) => dropStoryDraft(s, story.id));
    close();
  };

  const remove = async () => {
    if (!d.id || !(await ask(`Delete the story "${d.title || 'no title'}"?`)) || closed.current) return;
    setState((s) => deleteStoryState(s, d.id));
    toast('Story deleted');
    close();
  };

  const toggleTag = (t: StoryTag) => set({ tags: d.tags.includes(t) ? d.tags.filter((x) => x !== t) : [...d.tags, t] });

  return (
    <div className="panel stack-lg">
      <div className="spread">
        <h3>{story.id ? 'Edit story' : 'New story'}</h3>
        <span className={`small num ${length === 'good' ? 'muted' : 'faint'}`}>
          {words} words {length === 'short' ? `(aim for ${STORY_WORDS.min}–${STORY_WORDS.max})` : length === 'long' ? '(a bit long for 2 minutes)' : '(good length)'}
        </span>
      </div>
      <label className="field">
        <span>Title (for you)</span>
        <input type="text" value={d.title} onChange={(e) => set({ title: e.target.value })} placeholder="The N+1 query that slowed the orders page" />
      </label>
      <div className="stack" style={{ gap: 8 }}>
        <span className="small muted">What can this story show? Choose all that apply.</span>
        <div className="chips">
          {STORY_TAGS.map((t) => {
            const on = d.tags.includes(t);
            return (
              <motion.button
                key={t}
                className="chip"
                aria-pressed={on}
                title={TAG_HELP[t]}
                onClick={() => toggleTag(t)}
                whileTap={{ scale: 0.94 }}
                style={{
                  cursor: 'pointer',
                  font: 'inherit',
                  fontSize: 14,
                  color: on ? 'var(--ink)' : 'var(--ink-2)',
                  background: on ? 'var(--lamp-soft)' : undefined,
                  borderColor: on ? 'var(--lamp-text)' : undefined,
                }}
              >
                {t}
              </motion.button>
            );
          })}
        </div>
      </div>
      {FIELDS.map((f) => (
        <label className="field" key={f.key}>
          <span>
            {f.label} <span className="help" style={{ display: 'inline', fontSize: 13 }}>{f.help}</span>
          </span>
          <textarea rows={f.rows} value={d[f.key]} onChange={(e) => set({ [f.key]: e.target.value } as Partial<Story>)} style={{ minHeight: f.rows * 28 + 24 }} />
        </label>
      ))}
      <div className="row">
        <MotionButton className="btn primary" onClick={save} disabled={!canSave}>
          <Icon name="check" /> Save story
        </MotionButton>
        <button className="btn ghost" onClick={cancel}>Cancel</button>
        <span className="grow" />
        {story.id && (
          <button className="btn ghost sm" onClick={remove}>
            Delete
          </button>
        )}
      </div>
      {!canSave && <p className="small faint">Add a title and the Action part to save.</p>}
    </div>
  );
}

/* ======================= Job posting ======================= */
function PostingTab() {
  const stories = useStore((s) => s.stories);
  const projectUrl = useStore((s) => getCoachProjectUrl(s.settings.coachProjectUrl));
  const [posting, setPosting] = useState('');
  const ready = wordCount(posting) >= 20;
  return (
    <div className="stack-lg">
      <label className="field">
        <span>Paste a real job posting</span>
        <textarea value={posting} onChange={(e) => setPosting(e.target.value)} placeholder="Senior Fullstack Developer (React / NestJS)… Responsibilities… Requirements…" style={{ minHeight: 220 }} />
      </label>
      <p className="help">The app does not save the job posting. It only uses it to make the prompts. Your saved stories are added by title.</p>
      <div className="panel stack">
        <h3>Prepare for this job</h3>
        <p className="muted">ChatGPT lists the 8 most likely questions, matches them with your stories, writes a tailored “Tell me about yourself”, explains 5 key words and gives you 3 questions to ask.</p>
        <div className="row">
          {ready ? <CopyButton text={tailorPrompt(posting, stories)} label="Copy preparation prompt" className="btn primary" /> : <button className="btn primary" disabled>Copy preparation prompt</button>}
        </div>
      </div>
      <div className="panel stack">
        <h3>Run a full mock for this job</h3>
        <p className="muted">Six questions from the hiring manager, one at a time in voice mode, with feedback and a hire decision at the end.</p>
        <div className="row">
          {ready ? <CopyButton text={fullMockPrompt(posting, stories)} label="Copy mock interview prompt" className="btn" /> : <button className="btn" disabled>Copy mock interview prompt</button>}
          <a className="btn ghost" href={projectUrl ?? CHATGPT_URL} target="_blank" rel="noreferrer">
            <Icon name="external" /> {projectUrl ? 'Open English Coach' : 'Open ChatGPT'}
          </a>
        </div>
      </div>
      {!ready && <p className="small faint">Paste the full posting (at least 20 words) to enable the prompts.</p>}
    </div>
  );
}

/* ======================= Question bank ======================= */
function BankTab({ onPractice }: { onPractice: (id: string) => void }) {
  const practice = useStore((s) => s.interview);
  return (
    <div className="stack-lg">
      {CATEGORIES.map((c) => {
        const qs = QUESTIONS.filter((q) => q.category === c);
        return (
          <motion.section key={c} className="stack" variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.08 }}>
            <div>
              <h3>{CATEGORY_LABEL[c]}</h3>
              <p className="help">{CATEGORY_HELP[c]}</p>
            </div>
            <div className="list">
              {qs.map((q) => {
                const p = practice[q.id];
                return (
                  <div className="list-row" key={q.id}>
                    <span className="dot" style={{ background: p?.count ? 'var(--good)' : 'var(--hairline)' }} aria-hidden="true" />
                    <span className="grow">{q.q}</span>
                    <span className="small faint num" style={{ whiteSpace: 'nowrap' }}>
                      {p?.count ? `${p.count}×${p.score ? `, ${p.score}/5` : ''}` : 'not yet'}
                    </span>
                    <button className="btn sm" onClick={() => onPractice(q.id)}>
                      Practice this
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.section>
        );
      })}
    </div>
  );
}
