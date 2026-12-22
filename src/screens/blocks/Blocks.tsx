import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { Root as Collapsible, Trigger as CollapsibleTrigger, Content as CollapsibleContent } from '@radix-ui/react-collapsible';
import { motion, AnimatePresence } from 'motion/react';
import { fadeUp, slide, reveal as revealV, press, softSpring, dur, ease } from '../../lib/motion';
import type { BlockProps } from './types';
import { useScratch, addScore, addOrderScore } from './types';
import { RecallDeck } from './Recall';
import { MCItem, ErrorView, GapView, Dots, WordOrderView } from './items';
import { MixedSituationView } from './MixedSituation';
import { getState, setState, useStore } from '../../lib/storage';
import { stopSpeaking, chime } from '../../lib/speech';
import { pickWordOrder, wordCount, seededShuffle, usesTerm } from '../../lib/text';
import { speakPrompt, mockPrompt, evalPacket } from '../../lib/prompts';
import { finishLabel } from '../../lib/plan';
import { SESSIONS, grammarOf, weekOf, dayIndexOf, weekSessions, PLAN, isLibrary, isSaturday, isShortText } from '../../content';
import type { MCQuestion, ErrorItem, GapItem, ReadingMaterial, SessionContent } from '../../content';
import { mixedSituations, type MixedSituation } from '../../content/mixedPractice';
import { Scale, Icon, useKey, isTyping, onControl } from '../../components/ui';
import { CoachPromptDetails, CoachPromptLink, FeedbackImport } from '../../components/CoachFeedback';
import { ClaudeReview } from '../../components/ClaudeReview';
import { CodeView } from '../../components/CodeView';
import { PracticeButton, PracticeCard, PracticeTextarea } from '../../components/practice-ui';
import { ReadingReference } from '../../components/ReadingReference';
import { SpeakingPractice } from './SpeakingPractice';
import { WritingCheck } from './WritingCheck';
import { SpeechAnswerField } from '../../components/SpeechAnswerField';
import { MAX_REVIEW_PROMPT, MAX_REVIEW_TEXT } from '../../lib/claudeReview';
import type { Match } from '../../lib/text';

export const Foot = ({ onNext, label = 'Next block', disabled, note }: { onNext: () => void; label?: string; disabled?: boolean; note?: string }) => {
  useKey((e) => {
    if (e.key === 'Enter' && !e.repeat && !isTyping(e) && !onControl(e) && !disabled && !e.defaultPrevented) onNext();
  }, [disabled, onNext]);
  return (
    <div className="block-foot">
      {note && <span className="hint">{note}</span>}
      <motion.button className="btn primary big" onClick={onNext} disabled={disabled} {...press}>
        {label} <span className="kbd">⏎</span>
      </motion.button>
    </div>
  );
};

/** Height reveal for panels that open on demand (model answers). */
function RevealPanel({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div key="panel" variants={revealV} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ======================= Recall ======================= */
export function Recall({ step, done, n, block }: BlockProps) {
  const [queue, setQueue] = useScratch<string[] | null>(step, 'queue', null);
  return (
    <RecallDeck
      limit={isSaturday(n) ? 60 : 30}
      queue={queue}
      setQueue={setQueue}
      sessionStep={step}
      mic={block.part === 'call'}
      onEmptyDone={done}
    />
  );
}

/* ======================= Language focus ======================= */
type FocusItem = { kind: 'err'; e: ErrorItem } | { kind: 'gap'; g: GapItem } | { kind: 'order'; sentence: string } | { kind: 'mc'; q: MCQuestion; reading: ReadingMaterial } | { kind: 'situation'; situation: MixedSituation };
type FocusResult = { ok: boolean; data: unknown };

function GrammarTip({ s, open }: { s: SessionContent; open: boolean }) {
  const { grammar, tip, forms, signals, examples, watchOut } = grammarOf(s);
  return (
    <motion.details className="panel tight tip" open={open} variants={fadeUp} initial="hidden" animate="show">
      <summary>
        <span>
          <span className="small faint">{isLibrary(s.n) ? 'Grammar to practice here' : 'Grammar of the week'}</span>
          <br />
          <b>{grammar}</b>
        </span>
        <span className="small faint">show / hide</span>
      </summary>
      <div className="stack" style={{ marginTop: 12 }}>
        <p>{tip}</p>
        {forms && (
          <div className="table-scroll">
            <table className="data">
              <thead><tr><th>Tense</th><th>+</th><th>−</th><th>?</th></tr></thead>
              <tbody>
                {forms.map((form) => (
                  <tr key={form.name}><td className="muted">{form.name}</td><td>{form.yes}</td><td>{form.no}</td><td>{form.question}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {signals && <p className="small"><span className="muted">Words that often go with it:</span> {signals}</p>}
        <div className="stack" style={{ gap: 4 }}>
          {examples.map((x) => (
            <p key={x} className="ex">{x}</p>
          ))}
        </div>
        <p className="watch">{watchOut}</p>
      </div>
    </motion.details>
  );
}

function SavedWordOrder({ sentence, step, result, onCheck }: {
  sentence: string;
  step: number;
  result?: { value: string; accuracy: number };
  onCheck: (value: string, accuracy: number) => void;
}) {
  const [order, setOrder] = useScratch<number[]>(step, 'wordOrder', []);
  const [firstTry, setFirstTry] = useScratch<number | null>(step, 'wordOrderFirst', null);
  return <WordOrderView sentence={sentence} result={result} onCheck={onCheck} saved={{ order, setOrder, firstTry, setFirstTry }} />;
}

function ItemRunner({ items, step, scoreKeyOf, update, onFinish, finishLabel, resultKey = 'res' }: {
  items: FocusItem[];
  step: number;
  scoreKeyOf: (it: FocusItem) => 'errors' | 'gaps' | 'order' | 'mixed' | 'mc';
  update: BlockProps['update'];
  onFinish: () => void;
  finishLabel?: string;
  resultKey?: string;
}) {
  const [idx, setIdx] = useScratch(step, 'idx', 0);
  const [res, setRes] = useScratch<Record<number, FocusResult>>(step, resultKey, {});
  const it = items[idx];
  const r = res[idx];
  const record = (ok: boolean, data: unknown, id: string) => {
    if (res[idx]) return;
    setRes((x) => ({ ...x, [idx]: { ok, data } }));
    const key = scoreKeyOf(it);
    if (key === 'order') update((rec) => addOrderScore(rec, (data as { accuracy: number }).accuracy));
    else update((rec) => addScore(rec, key, ok, id));
  };
  const last = idx >= items.length - 1;
  if (!it) return <Foot onNext={onFinish} label={finishLabel} />;
  return (
    <div className="stack-lg">
      <Dots total={items.length} current={idx} results={items.map((_, i) => res[i]?.ok)} />
      <div style={{ position: 'relative' }}>
      <AnimatePresence mode="popLayout" initial={false} custom={1}>
      <motion.div key={idx} custom={1} variants={slide} initial="enter" animate="center" exit="exit">
        {it.kind === 'err' && <ErrorView e={it.e} picked={r?.data as { idx: number; ok: boolean }} onPick={(i, ok) => record(ok, { idx: i, ok }, it.e.id)} />}
        {it.kind === 'gap' && <GapView g={it.g} result={r?.data as { value: string; match: Match }} onCheck={(value, match) => record(match !== 'wrong', { value, match }, it.g.id)} />}
        {it.kind === 'order' && <SavedWordOrder step={step} sentence={it.sentence} result={r?.data as { value: string; accuracy: number }} onCheck={(value, accuracy) => record(accuracy >= 0.85, { value, accuracy }, 'order')} />}
        {it.kind === 'mc' && <MCItem q={it.q} reading={it.reading} picked={r?.data as number | undefined} onPick={(i, ok) => record(ok, i, it.q.id)} />}
        {it.kind === 'situation' && <MixedSituationView situation={it.situation} picked={r?.data as number | undefined} onPick={(i, ok) => record(ok, i, it.situation.question.id)} />}
      </motion.div>
      </AnimatePresence>
      </div>
      {r && (last ? <Foot onNext={onFinish} label={finishLabel} /> : <Foot onNext={() => {
        stopSpeaking();
        chime('advance');
        setIdx(idx + 1);
      }} label="Next item" />)}
    </div>
  );
}

export function Focus({ s, n, step, update, done }: BlockProps) {
  const items = useMemo<FocusItem[]>(() => {
    const sentence = pickWordOrder(s.reading, s.vocab.map((v) => v.term));
    return [...s.errors.map((e) => ({ kind: 'err' as const, e })), ...s.gaps.map((g) => ({ kind: 'gap' as const, g })), { kind: 'order' as const, sentence }];
  }, [s]);
  const newGrammar = dayIndexOf(n) === 0 || n === 2 || isLibrary(n);
  return (
    <div className="stack-lg">
      <GrammarTip s={s} open={newGrammar} />
      <ItemRunner items={items} step={step} update={update} onFinish={done} scoreKeyOf={(it) => (it.kind === 'err' ? 'errors' : it.kind === 'gap' ? 'gaps' : 'order')} />
    </div>
  );
}

/* ======================= Mixed (Saturday) ======================= */
export function Mixed({ n, step, update, done }: BlockProps) {
  // A pre-existing answer indexes into the original exercise order.
  const legacy = Object.hasOwn(getState().active?.scratch ?? {}, `${step}:res`);
  const items = useMemo<FocusItem[]>(() => {
    const st = getState();
    const w = weekOf(n);
    const situations = legacy ? [] : mixedSituations(w);
    const pool: { it: FocusItem; weight: number; missed: boolean }[] = [];
    const push = (k: number, earlier: boolean) => {
      const c = SESSIONS[k];
      if (!c || k === 1 || isSaturday(k)) return;
      const wrong = new Set(st.records[k]?.wrong ?? []);
      const reading = { title: c.title, paragraphs: c.reading };
      const add = (it: FocusItem, id: string) => {
        const missed = wrong.has(id);
        pool.push({ it, missed, weight: (missed ? 2 : 0) + (earlier ? -1 : 0) });
      };
      c.questions.forEach((q) => q.kind === 'mc' && add({ kind: 'mc', q, reading }, q.id));
      c.errors.forEach((e) => add({ kind: 'err', e }, e.id));
      c.gaps.forEach((g) => add({ kind: 'gap', g }, g.id));
    };
    for (const k of weekSessions(w)) if (k < n) push(k, false);
    const thisWeek = seededShuffle(pool, `mix${n}`).sort((a, b) => b.weight - a.weight).slice(0, 12 - situations.length);
    const earlierPool: typeof pool = [];
    for (const k of PLAN) {
      if (k < 2 || weekOf(k) >= w) continue;
      const before = pool.length;
      push(k, true);
      earlierPool.push(...pool.splice(before));
    }
    const earlier = seededShuffle(earlierPool, `old${n}`).sort((a, b) => b.weight - a.weight).slice(0, 3);
    const review = seededShuffle([...thisWeek, ...earlier], `all${n}`);
    if (legacy) return review.map(({ it }) => it);

    const exercises = review.sort((a, b) => Number(b.missed) - Number(a.missed)).map(({ it }) => it);
    const items: FocusItem[] = [];
    situations.forEach((situation, i) => {
      items.push({ kind: 'situation', situation }, ...exercises.slice(i * 2, i * 2 + 2));
    });
    return [...items, ...exercises.slice(situations.length * 2)];
  }, [n, legacy]);
  return (
    <div className="stack-lg">
      <p className="muted">{legacy ? 'Review exercises from this week and earlier lessons.' : 'Alternate between workplace situations and review exercises.'}</p>
      <ItemRunner items={items} step={step} update={update} onFinish={done} scoreKeyOf={() => 'mixed'} resultKey={legacy ? 'res' : 'mixedAnswers'} />
    </div>
  );
}

/* ======================= Retell (fluency) ======================= */
interface RetellRound { text: string; seconds: number }

function retellSource(readings: ReadingMaterial[], topic: string) {
  // One reading is sent in full; for a week review, the first sentence of each paragraph keeps it short.
  const body = readings.length === 1
    ? readings[0].paragraphs.join('\n')
    : readings.map((r) => `${r.title}: ${r.paragraphs.map((p) => p.split(/(?<=[.!?])\s/)[0]).join(' ')}`).join('\n');
  return `Topic: ${topic}\nSource:\n${body}`.slice(0, MAX_REVIEW_PROMPT);
}

function RoundSummary({ index, round, previous, keywords }: { index: number; round: RetellRound; previous?: RetellRound; keywords: string[] }) {
  const words = wordCount(round.text);
  const wpm = round.seconds > 0 && words ? Math.round((words / round.seconds) * 60) : 0;
  const used = keywords.filter((k) => usesTerm(k, round.text)).length;
  const before = previous && wordCount(previous.text) && previous.seconds ? Math.round((wordCount(previous.text) / previous.seconds) * 60) : 0;
  return (
    <div className="inset spread small">
      <strong>Round {index + 1}</strong>
      <span className="num">{round.seconds} s</span>
      {words ? <>
        <span className="num">{words} words</span>
        <span className="num">{wpm} words/min{before ? (wpm > before ? ' ↑' : wpm < before ? ' ↓' : '') : ''}</span>
        {keywords.length > 0 && <span className="num">{used}/{keywords.length} key words</span>}
      </> : <span className="muted">Spoken aloud, no transcript</span>}
    </div>
  );
}

export function Retell({ s, n, step, update, done }: BlockProps) {
  // Three shorter rounds (4/3/2): the warm-up for the call.
  const rounds = isSaturday(n) ? [90, 60, 45] : [60, 45, 30];
  const [round, setRound] = useScratch(step, 'round', 0);
  const [left, setLeft] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [results, setResults] = useScratch<Record<number, RetellRound>>(step, 'retellRounds', {});
  const [draft, setDraft] = useScratch(step, 'retellDraft', '');
  const [rating, setRating] = useScratch<number | undefined>(step, 'rating', undefined);
  const finished = round >= rounds.length;
  const roundId = useId();

  const endRound = (seconds: number) => {
    setResults((previous) => ({ ...previous, [round]: { text: draft.trim(), seconds } }));
    setDraft('');
    setLeft(null);
    setRound(round + 1);
  };

  useEffect(() => {
    if (left === null || paused) return;
    if (left <= 0) {
      chime('soft');
      endRound(rounds[round]);
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, paused]);

  const topic = s.talk ?? `Retell "${s.title}" in your own words.`;
  const assignedReference = s.talk ? s.reference : undefined;
  const keywords = s.vocab.length ? s.vocab.map((v) => v.term) : weekTerms(n);
  const readings: ReadingMaterial[] = isSaturday(n)
    ? weekSessions(weekOf(n)).filter((k) => k < n).map((k) => SESSIONS[k])
        .filter((session) => session?.tag !== 'diagnostic' && session?.reading.length)
        .map(({ title, reading }) => ({ title, paragraphs: reading }))
    : [assignedReference ?? { title: s.title, paragraphs: s.reading }];
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
  const allText = [...Object.values(results).map((r) => r.text), draft].join(' ');
  const transcript = rounds.map((seconds, i) => results[i]?.text ? `Round ${i + 1} (${results[i].seconds} of ${seconds} seconds): ${results[i].text}` : '')
    .filter(Boolean).join('\n').slice(0, MAX_REVIEW_TEXT);
  const done_ = Object.keys(results).map(Number).sort((a, b) => a - b);

  return (
    <div className="stack-lg">
      <div className="stack">
        <p style={{ fontSize: 19, fontFamily: 'var(--font-read)' }}>{topic}</p>
        <p className="help">Tell the same story three times. Each round is shorter. Don't stop to fix mistakes. Dictate one or two sentences at a time to keep a transcript, or just speak out loud.</p>
        <div className="chips" aria-label="Key words">
          {keywords.map((k) => {
            const used = usesTerm(k, allText);
            return <span className={`chip${used ? ' used' : ''}`} key={k}>{used && <Icon name="check" size={13} />} {k}</span>;
          })}
        </div>
      </div>
      {readings.length > 0 && (
        <div className="reference-list">
          {readings.map((material) => <ReadingReference key={material.title} material={material} initiallyOpen={material === assignedReference} />)}
        </div>
      )}
      <div className="panel stack centered">
        <div className="rounds" style={{ justifyContent: 'center' }}>
          {rounds.map((r, i) => (
            <span key={i} className={i === round && !finished ? 'on' : i < round ? 'done' : ''}>
              {i === round && !finished && <motion.i layoutId={`round-hl-${roundId}`} className="round-hl" transition={softSpring} />}
              Round {i + 1}: {fmt(r)}
            </span>
          ))}
        </div>
        <motion.div
          key={finished ? 'done' : `round-${round}`}
          className="round-clock"
          aria-live="off"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: dur.base, ease }}
        >
          {finished ? 'Done' : fmt(left ?? rounds[round])}
        </motion.div>
        {!finished && (
          left === null ? (
            <motion.button className="btn primary big" {...press} onClick={() => {
              stopSpeaking();
              chime('start');
              setPaused(false);
              setLeft(rounds[round]);
            }}>
              <Icon name="play" /> Start round {round + 1}
            </motion.button>
          ) : (
            <div className="stack" style={{ width: '100%', textAlign: 'left' }}>
              <SpeechAnswerField label={`Round ${round + 1} transcript (optional)`} value={draft} onChange={setDraft} maxLength={1000}
                placeholder="Dictate in short turns, or speak without a transcript…" />
              <div className="row" style={{ justifyContent: 'center' }}>
                <button className="btn" onClick={() => setPaused(!paused)}>{paused ? 'Resume round' : 'Pause round'}</button>
                <button className="btn" onClick={() => {
                  chime('advance');
                  endRound(rounds[round] - left);
                }}>I finished early</button>
              </div>
            </div>
          )
        )}
      </div>
      {done_.length > 0 && (
        <section className="stack" aria-label="Your rounds">
          {done_.map((i) => <RoundSummary key={i} index={i} round={results[i]} previous={results[i - 1]} keywords={keywords} />)}
          {!finished && results[round - 1] && (
            <p className="help">Next round: say the same main ideas in less time. Try to use one more key word.</p>
          )}
        </section>
      )}
      {finished && (
        <motion.section className="panel stack coach-panel" variants={fadeUp} initial="hidden" animate="show">
          <h2>Retell feedback</h2>
          {transcript
            ? <ClaudeReview request={{ kind: 'retell', text: transcript, prompt: retellSource(readings, topic) }} session={n} />
            : <p className="help">No transcript this time. Next time, dictate a few short turns in each round to get feedback on your ideas.</p>}
          <div className="stack centered">
            <p>How fluent did the last round feel?</p>
            <Scale label="Fluency" value={rating} onChange={(v) => (setRating(v), update((r) => ({ ...r, fluency: v })))} />
          </div>
        </motion.section>
      )}
      {(finished || round > 0) && <Foot onNext={done} label={finishLabel(n, step)} note={finished ? undefined : 'You can skip the remaining rounds'} />}
    </div>
  );
}

function weekTerms(n: number) {
  const w = weekOf(n);
  const out: string[] = [];
  for (const k of weekSessions(w)) if (k < n) SESSIONS[k]?.vocab.slice(0, 2).forEach((v) => out.push(v.term));
  return out.slice(0, 10);
}

/* ======================= Speak & Mock ======================= */
// Speaking tasks run as three short turns so each dictation stays brief.
const SPEAK_FINISH: Record<string, string> = {
  roleplay: 'Finish: agree on a next step or close politely.',
  conversation: 'Finish: ask one follow-up question.',
  interview: 'Finish: sum up your answer in one sentence.',
  explain: 'Finish: check that your listener understood.',
};

function speakParts(sp: NonNullable<SessionContent['speak']>) {
  return [
    'Start: say one or two sentences to open the conversation.',
    `Main point: ${sp.goal}`,
    SPEAK_FINISH[sp.kind] ?? 'Finish: close in one sentence.',
  ];
}

export function Speak({ s, n, step, rec, done, block }: BlockProps) {
  const isMock = block.id === 'mock';
  const prompt = isMock ? mockPrompt(s) : speakPrompt(s);
  const [promptIndex, setPromptIndex] = useScratch(step, 'speakingPrompt', 0);
  const [answers, setAnswers] = useScratch<Record<number, string>>(step, 'speakingDrafts', {});
  const sp = s.speak;
  const questions = isMock && s.mock?.questions.length ? s.mock.questions : sp ? speakParts(sp) : [s.title];
  const position = Math.min(promptIndex, questions.length - 1);
  const question = questions[position];
  const task = sp && !isMock
    ? `This turn: ${question}\nOverall goal: ${sp.goal}\nSituation: ${sp.situation}\nSpeaker: ${sp.userRole}\nListener: ${sp.aiRole}`
    : question;
  const move = (next: number) => {
    stopSpeaking();
    chime('advance');
    setPromptIndex(next);
  };
  return (
    <div className="stack-lg">
      {sp?.usesReading && <ReadingReference material={{ title: s.title, paragraphs: s.reading }} />}
      {rec.briefing?.trim() && (
        <details className="panel tight coach-details" open>
          <summary>Your plan for the call</summary>
          <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{rec.briefing}</p>
        </details>
      )}
      <PracticeCard className="study-card speaking-card" aria-label="Conversation with AI">
        <div className="study-card-header"><Icon name="coach" size={20} /><h2>{isMock ? 'Mock interview with AI' : 'Conversation with AI'}</h2></div>
        {sp && !isMock && (
          <div className="speaking-context stack">
            <p>{sp.situation}</p>
            <dl className="scenario small">
              <dt>You</dt><dd>{sp.userRole}</dd>
              <dt>AI</dt><dd>{sp.aiRole}</dd>
              <dt>Goal</dt><dd>{sp.goal}</dd>
            </dl>
          </div>
        )}
        {isMock && s.mock && <p className="small muted">Interviewer: {s.mock.interviewer} · {s.mock.questions.length} questions</p>}
        {!isMock && s.vocab.length > 0 && (
          <div className="chips" aria-label="Words to use">{s.vocab.map((v) => <span className="chip" key={v.id}>{v.term}</span>)}</div>
        )}
        <div className="row"><CoachPromptLink prompt={prompt} prefill label={isMock ? 'Start the interview in ChatGPT' : 'Start the conversation in ChatGPT'} className="btn primary big" /></div>
        <ol className="help stack" style={{ margin: 0, paddingLeft: 20 }}>
          <li>The button opens your English Coach project with the prompt in the message box. Press send.</li>
          <li>Tap the voice button in ChatGPT and talk. Your phone works best for voice.</li>
          <li>Say “feedback” when you finish. Then paste the answer in Call feedback.</li>
        </ol>
        <CoachPromptDetails prompt={prompt} summary="Empty message box? Copy the prompt and paste it in ChatGPT" />
        {isMock && s.tag !== 'review' && <p className="help">Save your estimated CEFR level. Compare it with your other tests later.</p>}
      </PracticeCard>
      <Collapsible className="panel tight coach-panel speaking-external">
        <CollapsibleTrigger asChild>
          <PracticeButton className="ghost speaking-external-trigger">
            <Icon name="mic" /> No ChatGPT today? Practice here in short turns <Icon name="chevron" />
          </PracticeButton>
        </CollapsibleTrigger>
        <CollapsibleContent forceMount className="stack speaking-external-content">
          <div className="spread">
            <p className="help">Dictate or type a short answer and get a hint from Claude.</p>
            {questions.length > 1 && <span className="num small muted">{isMock ? 'Question' : 'Part'} {position + 1} of {questions.length}</span>}
          </div>
          <AnimatePresence mode="wait" custom={1} initial={false}>
            <motion.div className="stack" key={position} custom={1} variants={slide} initial="enter" animate="center" exit="exit">
              <SpeakingPractice question={question} task={task} session={n} seconds={isMock ? 40 : 30} answer={answers[position] ?? ''}
                onChange={(value) => setAnswers((previous) => ({ ...previous, [position]: value }))} />
            </motion.div>
          </AnimatePresence>
          {questions.length > 1 && (
            <div className="row">
              {position > 0 && <button className="btn ghost" onClick={() => move(position - 1)}><Icon name="back" /> {isMock ? 'Previous question' : 'Previous part'}</button>}
              {position < questions.length - 1 && <button className="btn primary" onClick={() => move(position + 1)}>{isMock ? 'Next question' : 'Next part'} <Icon name="chevron" /></button>}
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
      <Foot onNext={done} label={finishLabel(n, step)} />
    </div>
  );
}

/* ======================= Write ======================= */
export function Write({ s, n, step, rec, update, done }: BlockProps) {
  const [text, setText] = useScratch(step, 'text', rec.writing ?? '');
  const [showModel, setShowModel] = useScratch(step, 'model', false);
  const task = s.write!;
  const opens = s.questions.filter((q) => q.kind === 'open').map((q) => ({ q: q.prompt, a: rec.open?.[q.id] ?? '' }));
  const packet = evalPacket(s, opens, text);
  const words = wordCount(text);
  const target = n === 1 || s.tag === 'final' ? 80 : 30;
  const terms = s.vocab.map((v) => v.term);
  return (
    <div className="stack-lg">
      <div className="stack">
        <p style={{ fontSize: 19, fontFamily: 'var(--font-read)', lineHeight: 1.5 }}>{task.prompt}</p>
        <p className="help">Do not translate word by word. {terms.length ? 'Use some of these words, and the grammar of the lesson.' : 'Use the grammar you know.'}</p>
        {terms.length > 0 && (
          <div className="chips" aria-label="Words to use">
            {terms.map((term) => {
              const used = usesTerm(term, text);
              return <span className={`chip${used ? ' used' : ''}`} key={term}>{used && <Icon name="check" size={13} />} {term}</span>;
            })}
          </div>
        )}
      </div>
      {isShortText(n) && <GrammarTip s={s} open={false} />}
      {s.code && <CodeView sample={s.code} />}
      {s.reference && <ReadingReference material={s.reference} initiallyOpen />}
      {task.usesReading && <ReadingReference material={{ title: s.title, paragraphs: s.reading }} initiallyOpen />}
      <div className="stack">
        <PracticeTextarea
          aria-label="Your written answer"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            update((r) => ({ ...r, writing: e.target.value }));
          }}
          placeholder="Write here…"
          style={{ minHeight: 180, fontSize: 16 }}
        />
        <div className="spread">
          <span className={`small ${words >= target ? 'muted' : 'faint'} num`}>{words} words{words < target ? ` (aim for ${target}+)` : ''}</span>
          {!showModel && (
            <button className="btn sm ghost" onClick={() => setShowModel(true)}>
              Show model answer
            </button>
          )}
        </div>
      </div>
      <RevealPanel show={showModel}>
        <div className="inset">
          <p className="small faint" style={{ marginBottom: 4 }}>Model answer</p>
          <p style={{ fontFamily: 'var(--font-read)', fontSize: 17 }}>{task.model}</p>
        </div>
      </RevealPanel>
      <WritingCheck step={step} text={text} target={target} terms={terms} />
      <section className="panel stack coach-panel">
        <h2>Get writing feedback</h2>
        <ClaudeReview request={{ kind: 'writing', text, prompt: task.prompt }} session={n} />
        <p className="muted">Send the correction prompt in English Coach. You can also return to this session from {s.topic ? 'the Library' : 'Plan'}.</p>
        <div className="row"><CoachPromptLink prompt={packet} label="Copy writing & open English Coach" /></div>
        <CoachPromptDetails prompt={packet} />
        <FeedbackImport
          target={{ n, step, kind: 'writing' }}
          entry={rec.coachFeedback?.writing}
          score={rec.writeScore}
          onScore={(value) => update((r) => ({ ...r, writeScore: value }))}
        />
      </section>
      <Foot onNext={done} label={finishLabel(n, step)} />
    </div>
  );
}

/* ======================= Reflect (Saturday) ======================= */
export function Reflect({ n, step, practice, done }: BlockProps) {
  const w = weekOf(n);
  const existing = useStore((st) => st.reflections[w]);
  const intention = useStore((st) => st.settings.intention);
  const [good, setGood] = useState(existing?.good ?? '');
  const [improve, setImprove] = useState(existing?.improve ?? '');
  const [plan, setPlan] = useState(existing?.intention ?? intention);
  const save = () => {
    if (practice) {
      done();
      return;
    }
    setState((st) => ({
      ...st,
      settings: { ...st.settings, intention: plan || st.settings.intention },
      reflections: { ...st.reflections, [w]: { week: w, good, improve, intention: plan, date: new Date().toISOString() } },
    }));
    done();
  };
  return (
    <div className="stack-lg">
      <label className="field">
        <span>What went well this week?</span>
        <textarea value={good} onChange={(e) => setGood(e.target.value)} style={{ minHeight: 70 }} />
      </label>
      <label className="field">
        <span>What is one thing you will do differently next week?</span>
        <textarea value={improve} onChange={(e) => setImprove(e.target.value)} style={{ minHeight: 70 }} />
      </label>
      <label className="field">
        <span>Your when–then plan for next week</span>
        <input type="text" value={plan} onChange={(e) => setPlan(e.target.value)} />
      </label>
      <p className="help">A "when X, then Y" plan helps you build the habit most. Link it to something you already do, like dinner or closing your work laptop.</p>
      {practice && <p className="help">Practice mode: your saved reflection does not change.</p>}
      <Foot onNext={save} label={finishLabel(n, step)} />
    </div>
  );
}
