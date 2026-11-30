import { useMemo, useRef, useState, useEffect, useId, type ReactNode } from 'react';
import { motion, AnimatePresence, useIsPresent, useReducedMotion, type Variants } from 'motion/react';
import type { MCQuestion, ErrorItem, GapItem, ReadingMaterial } from '../../content';
import { seededShuffle, matchAnswer, diffWords, type Match } from '../../lib/text';
import { chime, speak, stopSpeaking } from '../../lib/speech';
import { AnswerFeedback, Icon, isTyping, matchTone, useKey } from '../../components/ui';
import { ReadingReference } from '../../components/ReadingReference';
import { ease, dur, spring, stagger, fadeIn, reveal as revealV } from '../../lib/motion';

/* Motion targets kept as constants so re-renders never restart them. */
const softPop = { scale: [1, 1.02, 1], transition: { duration: 0.24, ease } };
const optIn: Variants = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: dur.base, ease } },
};
const optsStagger = stagger(0.04);
const wordsStagger = stagger(0.025, 0.08);
const TINT = { scale: [1, 1.45, 1], transition: { duration: 0.3, ease } };
const REST = { scale: 1 };

export function PracticeInput({ label, value, onChange, onSubmit }: {
  label: string; value: string; onChange: (value: string) => void; onSubmit: () => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} autoComplete="off"
        onKeyDown={(e) => {
          if (e.key !== 'Enter' || e.repeat || e.nativeEvent.isComposing) return;
          e.preventDefault();
          e.stopPropagation();
          onSubmit();
        }} />
    </label>
  );
}

export function YourAnswer({ value }: { value: string }) {
  if (!value.trim()) return null;
  return <div className="word-answer"><p className="small muted">Your answer</p><p>{value.trim()}</p></div>;
}

/** Height-reveal wrapper for feedback panels. `instant` skips the animation (resumed state). */
function Reveal({ show, instant, children }: { show: boolean; instant?: boolean; children: ReactNode }) {
  return (
    <div aria-live="polite">
      <AnimatePresence initial={false}>
        {show && (
          <motion.div key="reveal" variants={revealV} initial={instant ? false : 'hidden'} animate="show" exit="exit" style={{ overflow: 'hidden' }}>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Multiple choice ---------- */
export function MCItem({
  q,
  picked,
  onPick,
  reveal = true,
  keyboardActive = true,
  reading,
  readingOpen = false,
  explanation,
}: {
  q: MCQuestion;
  picked?: number;
  onPick: (i: number, correct: boolean) => void;
  reveal?: boolean; // false in test mode: no right/wrong colors
  keyboardActive?: boolean;
  reading?: ReadingMaterial;
  readingOpen?: boolean;
  explanation?: string;
}) {
  const order = useMemo(() => seededShuffle(q.options.map((_, i) => i), q.id), [q]);
  const answered = picked !== undefined;
  const answeredOnMount = useRef(answered).current;
  const present = useIsPresent();
  const pick = (i: number) => {
    const correct = i === q.answer;
    chime(reveal ? (correct ? 'correct' : 'retry') : 'select');
    onPick(i, correct);
  };
  useKey(
    (e) => {
      if (!present || answered || !keyboardActive || isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = Number(e.key);
      if (k >= 1 && k <= order.length && !e.repeat && !e.defaultPrevented) {
        e.preventDefault();
        pick(order[k - 1]);
      }
    },
    [answered, q, present],
  );
  return (
    <div className="q">
      <p className="q-prompt">{q.prompt}</p>
      {reading && <ReadingReference material={reading} initiallyOpen={readingOpen} />}
      <motion.div className="opts" variants={optsStagger} initial={answeredOnMount ? false : 'hidden'} animate="show">
        {order.map((oi, k) => {
          let cls = 'opt';
          if (answered && reveal) {
            if (oi === q.answer) cls += ' correct';
            else if (oi === picked) cls += ' wrong';
          } else if (answered && oi === picked) cls += ' picked';
          const isPicked = answered && oi === picked;
          const feedback = isPicked && !reveal && !answeredOnMount ? softPop : undefined;
          return (
            <motion.button key={oi} className={cls} variants={optIn} animate={feedback} aria-pressed={isPicked} disabled={answered} onClick={() => pick(oi)}>
              <span className="k">{k + 1}</span>
              <span>{q.options[oi]}</span>
            </motion.button>
          );
        })}
      </motion.div>
      <Reveal show={answered && reveal} instant={answeredOnMount}>
        <AnswerFeedback tone={picked === q.answer ? 'correct' : 'retry'} instant={answeredOnMount} announce={false}>
          {picked === q.answer ? 'Correct.' : `Not quite. The answer is: ${q.options[q.answer]}`}
          {explanation && <p className="why">{explanation}</p>}
        </AnswerFeedback>
      </Reveal>
    </div>
  );
}

/* ---------- Spot the error ---------- */
const split = (s: string) => s.split(/(\s+)/).filter((x) => x !== '');

/** The corrected words get a short left-to-right highlight sweep. */
function Sweep({ children, instant }: { children: ReactNode; instant?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.mark
      initial={instant || reduce ? false : { backgroundSize: '0% 100%' }}
      animate={{ backgroundSize: '100% 100%' }}
      transition={{ duration: 0.4, ease, delay: 0.14 }}
      style={{ backgroundImage: 'linear-gradient(var(--good-soft), var(--good-soft))', backgroundRepeat: 'no-repeat', backgroundColor: 'transparent' }}
    >
      {children}
    </motion.mark>
  );
}

export function ErrorView({ e, picked, onPick }: { e: ErrorItem; picked?: { idx: number; ok: boolean }; onPick: (idx: number, ok: boolean) => void }) {
  const tokens = useMemo(() => {
    const list: { t: string; err: boolean }[] = [];
    split(e.before).forEach((t) => list.push({ t, err: false }));
    split(e.wrong).forEach((t) => list.push({ t, err: true }));
    split(e.after).forEach((t) => list.push({ t, err: false }));
    return list;
  }, [e]);
  const answered = !!picked;
  const answeredOnMount = useRef(answered).current;
  return (
    <div className="q">
      <p className="q-prompt">Click the part of the sentence that has a mistake.</p>
      <p className="sentence">
        {tokens.map((tk, i) =>
          /^\s+$/.test(tk.t) ? (
            <span key={i}>{tk.t}</span>
          ) : (
            <motion.button
              key={i}
              className={`tok ${answered && picked!.idx === i ? (tk.err ? 'hit' : 'miss') : ''} ${answered && tk.err && picked!.idx !== i ? 'reveal' : ''}`}
              disabled={answered}
              initial={false}
              style={{ display: 'inline-block' }}
              onClick={() => {
                chime(tk.err ? 'correct' : 'retry');
                onPick(i, tk.err);
              }}
            >
              {tk.t}
            </motion.button>
          ),
        )}
      </p>
      <Reveal show={answered} instant={answeredOnMount}>
        {picked && (
          <AnswerFeedback tone={picked.ok ? 'correct' : 'retry'} instant={answeredOnMount} announce={false}>
            <span>{picked.ok ? 'You found it.' : 'The mistake was somewhere else.'}</span>
            <p className="fixline" style={{ marginTop: 8, color: 'var(--ink)' }}>
              {e.before}
              <s>{e.wrong}</s> <Sweep instant={answeredOnMount}>{e.right}</Sweep>
              {e.after}
            </p>
            {e.why && <span className="why">{e.why}</span>}
          </AnswerFeedback>
        )}
      </Reveal>
    </div>
  );
}

/* ---------- Fill the gap ---------- */
export function GapView({ g, result, onCheck }: { g: GapItem; result?: { value: string; match: Match }; onCheck: (value: string, match: Match) => void }) {
  const [val, setVal] = useState(result?.value ?? '');
  const ref = useRef<HTMLInputElement>(null);
  const answeredOnMount = useRef(!!result).current;
  useEffect(() => {
    if (!result) ref.current?.focus();
  }, [g.id, result]);
  const check = () => {
    if (!val.trim()) return;
    const match = matchAnswer(val, g.answers);
    chime(matchTone[match]);
    onCheck(val, match);
  };
  return (
    <div className="q">
      <p className="q-prompt">
        Complete the sentence. <span className="faint" style={{ fontWeight: 400 }}>Hint: {g.hint}</span>
      </p>
      <p className="gap-sentence">
        {g.before}
        <motion.input
          ref={ref}
          className={`gap-input ${result ? (result.match === 'wrong' ? 'no' : result.match === 'close' ? 'close' : 'ok') : ''}`}
          value={val}
          disabled={!!result}
          initial={false}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !result && (e.preventDefault(), e.stopPropagation(), check())}
          aria-label="Your answer"
          autoComplete="off"
          spellCheck={false}
        />
        {g.after}
      </p>
      {!result && (
        <div className="row">
          <button className="btn" onClick={check} disabled={!val.trim()}>
            Check <span className="kbd">⏎</span>
          </button>
        </div>
      )}
      <Reveal show={!!result} instant={answeredOnMount}>
        {result && (
          <AnswerFeedback tone={matchTone[result.match]} instant={answeredOnMount} announce={false}>
            {result.match === 'exact' && 'Correct.'}
            {result.match === 'close' && `Almost. Watch the spelling: ${g.answers[0]}`}
            {result.match === 'wrong' && `The answer is: ${g.answers.join(' / ')}`}
          </AnswerFeedback>
        )}
      </Reveal>
    </div>
  );
}

/* ---------- Dictation ---------- */
export function DictationView({ sentence, result, onCheck }: { sentence: string; result?: { value: string; accuracy: number }; onCheck: (value: string, accuracy: number) => void }) {
  const [val, setVal] = useState(result?.value ?? '');
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const answeredOnMount = useRef(!!result).current;
  const diff = result ? diffWords(sentence, result.value) : null;
  const play = (rate?: number) => {
    stopSpeaking();
    setPlaying(true);
    setAudioError(false);
    setPlays((p) => p + 1);
    speak(sentence, { rate, onEnd: () => setPlaying(false), onError: () => setAudioError(true) });
  };
  const check = () => {
    const accuracy = diffWords(sentence, val).accuracy;
    stopSpeaking();
    chime(accuracy >= 0.85 ? 'correct' : 'retry');
    onCheck(val, accuracy);
  };
  useEffect(() => () => stopSpeaking(), []);
  return (
    <div className="q">
      <p className="q-prompt">Dictation: listen and type what you hear.</p>
      <p className="es">Escucha las veces que necesites. La versión lenta ayuda con las palabras pegadas.</p>
      <div className="row">
        <button className="btn" onClick={() => play()}>
          <Icon name="play" /> Play
        </button>
        <button className="btn" onClick={() => play(0.7)}>
          <Icon name="turtle" /> Slower
        </button>
        {playing && <button className="btn ghost" onClick={stopSpeaking}><Icon name="stop" /> Stop audio</button>}
        <span className="hint">{plays ? `Played ${plays}×` : ''}</span>
      </div>
      {audioError && <p className="small muted" role="status">Audio unavailable. Try another English voice in Settings.</p>}
      <input
        type="text"
        value={val}
        disabled={!!result}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !result && val.trim() && (e.preventDefault(), e.stopPropagation(), check())}
        placeholder="Type the sentence…"
        aria-label="Dictation answer"
        autoComplete="off"
        spellCheck={false}
      />
      {!result && (
        <div className="row">
          <button className="btn" disabled={!val.trim()} onClick={check}>
            Check <span className="kbd">⏎</span>
          </button>
        </div>
      )}
      <Reveal show={!!diff} instant={answeredOnMount}>
        {diff && (
          <AnswerFeedback tone={diff.accuracy >= 0.85 ? 'correct' : 'retry'} instant={answeredOnMount} announce={false}>
            <span>{Math.round(diff.accuracy * 100)}% of the words. Missing or wrong words are marked.</span>
            <motion.p className="fixline" style={{ marginTop: 8, color: 'var(--ink)' }} variants={wordsStagger} initial={answeredOnMount ? false : 'hidden'} animate="show">
              {diff.words.map((w, i) => (
                <motion.span key={i} variants={fadeIn}>
                  {w.ok ? w.w : <s style={{ color: 'var(--bad)', textDecoration: 'underline wavy' }}>{w.w}</s>}{' '}
                </motion.span>
              ))}
            </motion.p>
          </AnswerFeedback>
        )}
      </Reveal>
    </div>
  );
}

/* ---------- Progress dots ---------- */
export function Dots({ total, current, results, showScore = true }: {
  total: number; current: number; results: (boolean | undefined)[]; showScore?: boolean;
}) {
  const id = useId();
  if (total === 0) return null;
  return (
    <div className="item-position">
      <span className="num small muted">Item {current + 1} of {total}</span>
      <div className="progress-dots" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <motion.i
            key={i}
            className={i === current ? 'cur' : results[i] === undefined ? '' : !showScore ? 'on' : results[i] ? 'ok' : 'no'}
            initial={false}
            animate={results[i] === undefined ? REST : TINT}
          >
            {i === current && <motion.span layoutId={`dot-ring-${id}`} className="dot-ring" transition={spring} />}
          </motion.i>
        ))}
      </div>
    </div>
  );
}
