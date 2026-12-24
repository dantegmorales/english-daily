import { useMemo, useRef, useState, useEffect, useId, type ReactNode } from 'react';
import { motion, AnimatePresence, useIsPresent, useReducedMotion, type Variants } from 'motion/react';
import type { MCQuestion, ErrorItem, GapItem, ReadingMaterial } from '../../content';
import { isFormSlip, closeAnswer, errorTokens, hintGivesAnswer, optionOrder, shortFormAtEnd, shownAnswers, wrongNegativeOrder, type Match } from '../../lib/text';
import { gapWords, matchGap } from '../../lib/lexicon';
import { chime } from '../../lib/speech';
import { AnswerFeedback, isTyping, matchTone, useKey } from '../../components/ui';
import { Marked } from '../../components/GrammarNote';
import { ReadingReference } from '../../components/ReadingReference';
import { WordTiles } from '../../components/WordTiles';
import { sentenceWords } from '../../lib/chunks';
import { orderAccuracy } from './types';
import { ease, dur, spring, stagger, reveal as revealV } from '../../lib/motion';

/* Motion targets kept as constants so re-renders never restart them. */
const softPop = { scale: [1, 1.02, 1], transition: { duration: 0.24, ease } };
const optIn: Variants = {
  hidden: { opacity: 0, y: 6 },
  show: { opacity: 1, y: 0, transition: { duration: dur.base, ease } },
};
const optsStagger = stagger(0.04);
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
  const order = useMemo(() => optionOrder(q.options.length, q.id), [q]);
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
  const tokens = useMemo(() => errorTokens(e), [e]);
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
            {e.why && <span className="why"><Marked text={e.why} /></span>}
          </AnswerFeedback>
        )}
      </Reveal>
    </div>
  );
}

/* ---------- Fill the gap ---------- */
export function GapView({ g, result, onCheck }: { g: GapItem; result?: { value: string; match: Match }; onCheck: (value: string, match: Match) => void }) {
  const [val, setVal] = useState(result?.value ?? '');
  const [hinted, setHinted] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const answeredOnMount = useRef(!!result).current;
  useEffect(() => {
    if (!result) ref.current?.focus();
  }, [g.id, result]);
  const check = () => {
    if (!val.trim()) return;
    // One edit from the answer is a typo only when it is not another word or form: "explain" for "explains" is a wrong form.
    const match = matchGap(g, val);
    chime(matchTone[match]);
    onCheck(val, match);
  };
  // Some hints contain the answer: they appear only after you check.
  const hintHidden = useMemo(() => !g.hint || hintGivesAnswer(g.hint, g.answers), [g]);
  const showHint = !!g.hint && (!!result || (hinted && !hintHidden));
  // The saved result is only the value and the match, so the wrong form is found again from the value.
  const formSlip = result?.match === 'wrong' && isFormSlip(result.value, g.answers, gapWords(g));
  // "Did not you call?": the words are right, but "not" cannot go before the subject.
  const notFirst = result?.match === 'wrong' && wrongNegativeOrder(result.value, gapWords(g));
  // "Yes, there's.": the words are right, but a short form cannot end a clause.
  const shortEnd = result?.match === 'wrong' && shortFormAtEnd(result.value, g.answers, gapWords(g));
  return (
    <div className="q">
      <p className="q-prompt">
        Complete the sentence.{' '}
        {showHint
          ? <span className="faint" style={{ fontWeight: 400 }}>Hint: {g.hint}</span>
          : !result && !hintHidden && <button type="button" className="btn ghost sm" onClick={() => { setHinted(true); ref.current?.focus(); }}>Show hint</button>}
      </p>
      <p className="gap-sentence">
        {g.before}
        <motion.input
          ref={ref}
          className={`gap-input ${result ? (result.match === 'wrong' ? 'no' : result.match === 'close' ? 'close' : 'ok') : ''}`}
          value={result?.value ?? val} // the saved answer can come from another tab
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
            {result.match === 'close' && `Almost. Watch the spelling: ${closeAnswer(result.value, g.answers, gapWords(g)) ?? g.answers[0]}`}
            {result.match === 'wrong' && `${notFirst ? 'In a question, use the short form (n’t) before the subject, or put “not” after it. ' : shortEnd ? 'At the end of a sentence or before a comma, use the full form: “Yes, I am”, not “Yes, I’m”. ' : formSlip ? 'Check the form of the word. ' : ''}The answer is: ${shownAnswers(result.value, g.answers, gapWords(g))}`}
          </AnswerFeedback>
        )}
      </Reveal>
    </div>
  );
}

/* ---------- Word order (silent) ---------- */
export function WordOrderView({ sentence, es, result, onCheck, saved }: {
  sentence: string;
  es?: string; // what it means, in the lessons where the sentence is not from the reading
  result?: { value: string; accuracy: number };
  onCheck: (value: string, accuracy: number) => void;
  /** The session draft or the break keeps these. The score is the first full try; later tries only finish the sentence. */
  saved: { order: number[]; setOrder: (order: number[]) => void; firstTry: number | null; setFirstTry: (value: number) => void };
}) {
  const { order, setOrder, firstTry, setFirstTry } = saved;
  const words = useMemo(() => sentenceWords(sentence), [sentence]);
  const prompt = es ? 'Say it in English: tap the words in the correct order.' : 'Word order: tap the words in the correct order.';
  if (result) {
    const percent = Math.round(result.accuracy * 100);
    return (
      <div className="q">
        <p className="q-prompt">{prompt}</p>
        {es && <p className="order-meaning" lang="es">{es}</p>}
        <div className="word-answer tile-line">{result.value}</div>
        <AnswerFeedback tone={result.accuracy === 1 ? 'correct' : 'close'} announce={false}>
          {result.accuracy === 1 ? 'Correct order.' : `This is the right order. First try: ${percent}% of the words in order.`}
        </AnswerFeedback>
      </div>
    );
  }
  return (
    <div className="q">
      <p className="q-prompt">{prompt}</p>
      {es && <p className="order-meaning" lang="es">{es}</p>}
      <p className="help">{es ? '' : 'The sentence is from a reading you did. '}Tap “Check order” when it is complete.</p>
      <WordTiles words={words} seed={sentence} order={order} onChange={setOrder}
        onWrong={(attempt) => { if (firstTry === null) setFirstTry(orderAccuracy(words, attempt)); }}
        onSolved={(answer) => onCheck(answer, firstTry ?? 1)} />
      {firstTry !== null && (
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => onCheck(words.join(' '), firstTry)}>Show the answer</button>
        </div>
      )}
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
