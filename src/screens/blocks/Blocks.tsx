import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { Root as Collapsible, Trigger as CollapsibleTrigger, Content as CollapsibleContent } from '@radix-ui/react-collapsible';
import { motion, AnimatePresence } from 'motion/react';
import { fadeUp, slide, reveal as revealV, press, softSpring, dur, ease } from '../../lib/motion';
import type { BlockProps } from './types';
import { useScratch, addScore } from './types';
import { RecallDeck } from './Recall';
import { MCItem, ErrorView, GapView, DictationView, Dots } from './items';
import { MixedSituationView } from './MixedSituation';
import { getState, setState, useStore } from '../../lib/storage';
import { speak, stopSpeaking, chime } from '../../lib/speech';
import { pickDictation, wordCount, seededShuffle } from '../../lib/text';
import { speakPrompt, mockPrompt, evalPacket } from '../../lib/prompts';
import { importCoachFeedback } from '../../lib/feedback';
import { weekInfo, blocksFor } from '../../lib/plan';
import { SESSIONS, WEEKS, weekOf, dayIndexOf, firstOfWeek, isSaturday } from '../../content';
import type { MCQuestion, ErrorItem, GapItem, ReadingMaterial, SessionContent } from '../../content';
import { mixedSituations, type MixedSituation } from '../../content/mixedPractice';
import { Scale, Icon, useKey, isTyping, onControl } from '../../components/ui';
import { CoachPromptDetails, CoachPromptLink, FeedbackImport } from '../../components/CoachFeedback';
import { ClaudeReview } from '../../components/ClaudeReview';
import { PracticeButton, PracticeCard, PracticeTextarea } from '../../components/practice-ui';
import { ReadingReference } from '../../components/ReadingReference';
import { SpeakingPractice } from './SpeakingPractice';
import type { Match } from '../../lib/text';

const Foot = ({ onNext, label = 'Next block', disabled, note }: { onNext: () => void; label?: string; disabled?: boolean; note?: string }) => {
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
export function Recall({ step, done, n }: BlockProps) {
  const [queue, setQueue] = useScratch<string[] | null>(step, 'queue', null);
  return (
    <RecallDeck
      limit={isSaturday(n) ? 40 : 20}
      queue={queue}
      setQueue={setQueue}
      sessionStep={step}
      onEmptyDone={done}
    />
  );
}

/* ======================= Language focus ======================= */
type FocusItem = { kind: 'err'; e: ErrorItem } | { kind: 'gap'; g: GapItem } | { kind: 'dict'; sentence: string } | { kind: 'mc'; q: MCQuestion; reading: ReadingMaterial } | { kind: 'situation'; situation: MixedSituation };
type FocusResult = { ok: boolean; data: unknown };

function GrammarTip({ n, open }: { n: number; open: boolean }) {
  const w = WEEKS[weekOf(n) - 1];
  return (
    <motion.details className="panel tight tip" open={open} variants={fadeUp} initial="hidden" animate="show">
      <summary>
        <span>
          <span className="small faint">Grammar of the week</span>
          <br />
          <b>{w.grammar}</b>
        </span>
        <span className="small faint">show / hide</span>
      </summary>
      <div className="stack" style={{ marginTop: 12 }}>
        <p>{w.tip}</p>
        <div className="stack" style={{ gap: 4 }}>
          {w.examples.map((x) => (
            <p key={x} className="ex">{x}</p>
          ))}
        </div>
        <p className="watch">{w.watchOut}</p>
      </div>
    </motion.details>
  );
}

function ItemRunner({ items, step, scoreKeyOf, update, onFinish, finishLabel, resultKey = 'res' }: {
  items: FocusItem[];
  step: number;
  scoreKeyOf: (it: FocusItem) => 'errors' | 'gaps' | 'dictation' | 'mixed' | 'mc';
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
    if (key === 'dictation') {
      const acc = (data as { accuracy: number }).accuracy;
      update((rec) => {
        const [c, t] = rec.score.dictation ?? [0, 0];
        return { ...rec, score: { ...rec.score, dictation: [c + Math.round(acc * 100), t + 100] } };
      });
    } else update((rec) => addScore(rec, key, ok, id));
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
        {it.kind === 'dict' && <DictationView sentence={it.sentence} result={r?.data as { value: string; accuracy: number }} onCheck={(value, accuracy) => record(accuracy >= 0.85, { value, accuracy }, `dict`)} />}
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
    const dict = pickDictation(s.reading, s.vocab.map((v) => v.term));
    return [...s.errors.map((e) => ({ kind: 'err' as const, e })), ...s.gaps.map((g) => ({ kind: 'gap' as const, g })), { kind: 'dict' as const, sentence: dict }];
  }, [s]);
  const firstOfWeek = dayIndexOf(n) === 0 || n === 2;
  return (
    <div className="stack-lg">
      <GrammarTip n={n} open={firstOfWeek} />
      <ItemRunner items={items} step={step} update={update} onFinish={done} scoreKeyOf={(it) => (it.kind === 'err' ? 'errors' : it.kind === 'gap' ? 'gaps' : 'dictation')} />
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
    for (let k = firstOfWeek(w); k < n; k++) push(k, false);
    const thisWeek = seededShuffle(pool, `mix${n}`).sort((a, b) => b.weight - a.weight).slice(0, 12 - situations.length);
    const earlierPool: typeof pool = [];
    for (let k = 2; k < firstOfWeek(w); k++) {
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
export function Retell({ s, n, step, update, done }: BlockProps) {
  const rounds = isSaturday(n) ? [180, 120, 60] : [120, 90, 60];
  const [round, setRound] = useScratch(step, 'round', 0);
  const [left, setLeft] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [cues, setCues] = useScratch(step, 'retellCues', '');
  const [rating, setRating] = useScratch<number | undefined>(step, 'rating', undefined);
  const finished = round >= rounds.length;
  const roundId = useId();

  useEffect(() => {
    if (left === null || paused) return;
    if (left <= 0) {
      chime('soft');
      setLeft(null);
      setRound(round + 1);
      return;
    }
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, paused]);

  const topic = s.talk ?? `Summarize "${s.title}" in your own words. Use the reference below to prepare before starting the timer.`;
  const assignedReference = s.talk ? s.reference : undefined;
  const keywords = s.vocab.length ? s.vocab.map((v) => v.term) : weekTerms(n);
  const readings = isSaturday(n)
    ? Array.from({ length: 5 }, (_, i) => SESSIONS[n - 5 + i])
        .filter((session) => session?.tag !== 'diagnostic' && session?.reading.length)
        .map(({ title, reading }) => ({ title, paragraphs: reading }))
    : [assignedReference ?? { title: s.title, paragraphs: s.reading }];
  const fmt = (x: number) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;

  return (
    <div className="stack-lg">
      <div className="stack">
        <p style={{ fontSize: 19, fontFamily: 'var(--font-read)' }}>{topic}</p>
        <p className="es">Habla en voz alta sin detenerte a corregir. Cuenta lo mismo tres veces: cada ronda tiene menos tiempo, así que irás más rápido y con más soltura.</p>
        <div className="chips">
          {keywords.map((k) => (
            <span className="chip" key={k}>{k}</span>
          ))}
        </div>
        <label className="field">
          <span>Your cue words (optional)</span>
          <input type="text" value={cues} onChange={(event) => setCues(event.target.value)} placeholder="Two or three words to help you get started" />
        </label>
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
            <div className="row">
              <button className="btn" onClick={() => setPaused(!paused)}>{paused ? 'Resume round' : 'Pause round'}</button>
              <button className="btn" onClick={() => {
                chime('advance');
                setLeft(null);
                setRound(round + 1);
              }}>I finished early</button>
            </div>
          )
        )}
        {finished && (
          <motion.div className="stack centered" variants={fadeUp} initial="hidden" animate="show">
            <p>How fluent did the last round feel?</p>
            <Scale label="Fluency" value={rating} onChange={(v) => (setRating(v), update((r) => ({ ...r, fluency: v })))} />
          </motion.div>
        )}
      </div>
      {(finished || round > 0) && <Foot onNext={done} label="Next block" note={finished ? undefined : 'You can skip the remaining rounds'} />}
    </div>
  );
}

function weekTerms(n: number) {
  const w = weekOf(n);
  const out: string[] = [];
  for (let k = firstOfWeek(w); k < n; k++) SESSIONS[k]?.vocab.slice(0, 2).forEach((v) => out.push(v.term));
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

export function Speak({ s, n, step, rec, update, done, block }: BlockProps) {
  const isMock = block.id === 'mock';
  const prompt = isMock ? mockPrompt(s) : speakPrompt(s);
  const [previousFixes] = useScratch(step, 'fixes', '');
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
      <PracticeCard className="study-card speaking-card" aria-label="Speaking practice">
        <div className="spread">
          <div className="study-card-header"><Icon name="mic" size={20} /><h2>{isMock && s.mock ? s.mock.kind : 'Speaking task'}</h2></div>
          {questions.length > 1 && <span className="num small muted">{isMock ? 'Question' : 'Part'} {position + 1} of {questions.length}</span>}
        </div>
        {sp && !isMock && (
          <div className="speaking-context stack">
            <p>{sp.situation}</p>
            <dl className="scenario small">
              <dt>You</dt><dd>{sp.userRole}</dd>
              <dt>Partner</dt><dd>{sp.aiRole}</dd>
            </dl>
          </div>
        )}
        {isMock && s.mock && <p className="small muted">Interviewer: {s.mock.interviewer}</p>}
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
      </PracticeCard>
      <Collapsible className="panel tight coach-panel speaking-external">
        <CollapsibleTrigger asChild>
          <PracticeButton className="ghost speaking-external-trigger">
            <Icon name="coach" /> {isMock ? 'Full interview in ChatGPT' : 'Full conversation in ChatGPT'} <Icon name="chevron" />
          </PracticeButton>
        </CollapsibleTrigger>
        <CollapsibleContent forceMount className="stack speaking-external-content">
          <p className="es">Pega el prompt en un chat de English Coach. Puedes responder por escrito o activar la voz y decir “feedback” al terminar.</p>
          <div className="row"><CoachPromptLink prompt={prompt} /></div>
          <CoachPromptDetails prompt={prompt} />
          {isMock && s.tag !== 'review' && <p className="es">Guarda la estimación de tu nivel CEFR para compararla con tus otras evaluaciones.</p>}
          <FeedbackImport
            target={{ n, step, kind: 'speaking' }}
            entry={rec.coachFeedback?.speaking}
            score={rec.speakScore}
            initialText={rec.coachFeedback?.speaking ? '' : previousFixes}
            onScore={(value) => update((r) => ({ ...r, speakScore: value }))}
          />
        </CollapsibleContent>
      </Collapsible>
      <Foot onNext={() => {
        if (previousFixes && !rec.coachFeedback?.speaking) importCoachFeedback(previousFixes, { n, step, kind: 'speaking' });
        done();
      }} label="Next block" />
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
  return (
    <div className="stack-lg">
      <div className="stack">
        <p style={{ fontSize: 19, fontFamily: 'var(--font-read)', lineHeight: 1.5 }}>{task.prompt}</p>
        <p className="es">Escribe sin traducir palabra por palabra. Usa las palabras y la gramática de hoy.</p>
      </div>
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
      <section className="panel stack coach-panel">
        <h2>Get writing feedback</h2>
        <ClaudeReview request={{ kind: 'writing', text, prompt: task.prompt }} session={n} />
        <p className="muted">Send the correction prompt in English Coach. You can also return to this session from Plan.</p>
        <div className="row"><CoachPromptLink prompt={packet} label="Copy writing & open English Coach" /></div>
        <CoachPromptDetails prompt={packet} />
        <FeedbackImport
          target={{ n, step, kind: 'writing' }}
          entry={rec.coachFeedback?.writing}
          score={rec.writeScore}
          onScore={(value) => update((r) => ({ ...r, writeScore: value }))}
        />
      </section>
      <Foot onNext={done} label={step === blocksFor(n).length - 1 ? 'Finish session' : 'Next block'} />
    </div>
  );
}

/* ======================= Reflect (Saturday) ======================= */
export function Reflect({ n, done }: BlockProps) {
  const w = weekOf(n);
  const existing = useStore((st) => st.reflections[w]);
  const intention = useStore((st) => st.settings.intention);
  const [good, setGood] = useState(existing?.good ?? '');
  const [improve, setImprove] = useState(existing?.improve ?? '');
  const [plan, setPlan] = useState(existing?.intention ?? intention);
  const save = () => {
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
      <p className="es">Un plan "cuando X, entonces Y" ligado a algo que ya haces (cenar, cerrar la laptop del trabajo) es lo que más ayuda a crear el hábito.</p>
      <Foot onNext={save} label="Save and finish" />
    </div>
  );
}

export { weekInfo };
