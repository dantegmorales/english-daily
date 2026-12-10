import { ActiveEdge } from '../../components/ActiveEdge';
import { PracticeButton, PracticeCard, PracticeTextarea } from '../../components/practice-ui';
import { readingStepIndex, readingSteps } from '../../lib/readingSteps';
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import type { SessionContent, VocabItem } from '../../content';
import { ReadingReference } from '../../components/ReadingReference';
import { AnswerFeedback, Icon, MotionButton, isTyping, onControl, toast, useKey } from '../../components/ui';
import { slide, fadeIn } from '../../lib/motion';
import { chime, speak, stopSpeaking } from '../../lib/speech';
import { vocabToCard } from '../../lib/srs';
import { setState, useStore } from '../../lib/storage';
import { seededShuffle, termPattern } from '../../lib/text';
import { MCItem, PracticeInput, YourAnswer } from './items';
import { addScore, useScratch, type BlockProps } from './types';

function StudyProgress({ label, position, count, showLabel = true }: { label: string; position: number; count: number; showLabel?: boolean }) {
  return (
    <div className="study-progress">
      <div className="spread"><strong className={showLabel ? undefined : 'visually-hidden'}>{label}</strong><span className="num study-counter">{position + 1} / {count}</span></div>
      <div className="study-pips" role="progressbar" aria-label={label} aria-valuemin={1} aria-valuemax={count} aria-valuenow={position + 1}>
        {Array.from({ length: count }, (_, i) => <span key={i} data-state={i < position ? 'done' : i === position ? 'current' : 'next'} />)}
      </div>
    </div>
  );
}

function StudyControls({ back, next, label, disabled, other }: {
  back?: () => void; next: () => void; label: string; disabled?: boolean; other?: ReactNode;
}) {
  const present = useIsPresent();
  useKey((event) => {
    if (!present || disabled || event.key !== 'Enter' || event.repeat || event.defaultPrevented || isTyping(event) || onControl(event)) return;
    event.preventDefault();
    next();
  }, [present, disabled]);
  return (
    <div className="study-controls">
      {back && <PracticeButton className="ghost" onClick={back} disabled={!present}><Icon name="back" /> Back</PracticeButton>}
      <span className="grow" />
      {other}
      <MotionButton className="btn primary" onClick={next} disabled={disabled || !present}>
        {label} <Icon name="chevron" />
      </MotionButton>
    </div>
  );
}

export function Words({ s, n, step, done }: BlockProps) {
  const spanish = useStore((st) => st.settings.showTranslations);
  const [savedPosition, setPosition] = useScratch(step, 'wordPosition', 0);
  const [revealed, setRevealed] = useScratch<Record<string, boolean>>(step, 'wordReveal', {});
  const [guesses] = useScratch<Record<string, string>>(step, 'wordGuesses', {});
  const [choices, setChoices] = useScratch<Record<string, string>>(step, 'wordChoices', {});
  const [direction, setDirection] = useState(1);
  const [justAnswered, setJustAnswered] = useState<string>();
  const position = Math.min(savedPosition, s.vocab.length - 1);
  const word = s.vocab[position];
  const visible = !!revealed[word.id];
  const guess = guesses[word.id] ?? '';
  const choice = choices[word.id];
  const meaningQuestion = useMemo(() => {
    const definitions = [...new Set(s.vocab.map((item) => item.def))].filter((def) => def !== word.def);
    const alternatives = seededShuffle(definitions, word.id).slice(0, 2);
    return { kind: 'mc' as const, id: word.id, prompt: 'Choose the meaning.', options: [word.def, ...alternatives], answer: 0 };
  }, [s.vocab, word]);
  const last = position === s.vocab.length - 1;

  const move = (amount: number) => {
    stopSpeaking();
    chime('advance');
    setJustAnswered(undefined);
    setDirection(amount);
    setPosition(position + amount);
  };
  const next = () => {
    if (!visible) {
      setRevealed((previous) => ({ ...previous, [word.id]: true }));
      chime('select');
    } else if (!last) {
      move(1);
    } else {
      setState((state) => {
        const cards = { ...state.cards };
        for (const item of s.vocab) cards[item.id] ??= vocabToCard(item, n);
        return { ...state, cards };
      });
      done();
    }
  };

  return (
    <div className="study-flow word-flow">
      <StudyProgress label="Word progress" position={position} count={s.vocab.length} showLabel={false} />
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div className="study-slide" key={word.id} custom={direction} variants={slide} initial="enter" animate="center" exit="exit">
          <article className="study-card word-study-card"><ActiveEdge />
            <div className="spread word-title">
              <h2>{word.term}</h2>
              <button className="study-audio" onClick={() => speak(visible ? `${word.term}. ${word.example}` : word.term)} aria-label={`Listen to ${word.term}`}>
                <Icon name="speaker" size={22} />
              </button>
            </div>
            {visible ? (
              <motion.div className="stack" variants={fadeIn} initial="hidden" animate="show">
                <YourAnswer value={guess} />
                {choice && <AnswerFeedback tone={choice === word.def ? 'correct' : 'retry'} instant={justAnswered !== word.id}>
                  {choice === word.def ? 'Correct.' : 'Compare your choice with the meaning below.'}
                </AnswerFeedback>}
                {choice && choice !== word.def && <YourAnswer value={choice} />}
                <div className="word-answer">
                  <p className="small muted">Meaning</p>
                  <p>{word.def}</p>
                  {spanish && <p className="translation">{word.es}</p>}
                  <p className="word-example">{word.example}</p>
                </div>
              </motion.div>
            ) : meaningQuestion.options.length > 1 && <MCItem q={meaningQuestion} onPick={(index) => {
              setJustAnswered(word.id);
              setChoices((previous) => ({ ...previous, [word.id]: meaningQuestion.options[index] }));
              setRevealed((previous) => ({ ...previous, [word.id]: true }));
            }} />}
          </article>
          <StudyControls
            back={position > 0 ? () => move(-1) : undefined}
            next={next}
            label={!visible ? 'Show meaning' : last ? 'Add words to review' : 'Next word'}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Highlighted({ text, vocab, selected, onSelect, definitionId }: {
  text: string; vocab: VocabItem[]; selected?: VocabItem; onSelect: (word: VocabItem) => void; definitionId: string;
}) {
  const parts = useMemo(() => {
    let result: (string | { hit: string; word: VocabItem })[] = [text];
    for (const word of vocab) {
      const pattern = new RegExp(`\\b(${termPattern(word.term)})`, 'i');
      let found = false;
      result = result.flatMap((part) => {
        if (found || typeof part !== 'string') return [part];
        const match = pattern.exec(part);
        if (!match) return [part];
        found = true;
        return [part.slice(0, match.index), { hit: match[0], word }, part.slice(match.index + match[0].length)];
      });
    }
    return result;
  }, [text, vocab]);
  return parts.map((part, i) => typeof part === 'string'
    ? <span key={i}>{part}</span>
    : <button className="term" key={i} aria-expanded={selected?.id === part.word.id} aria-controls={definitionId}
        onClick={() => onSelect(part.word)}>{part.hit}</button>);
}

function ReadingPart({ text, part, s }: { text: string; part: number; s: SessionContent }) {
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<VocabItem>();
  const spanish = useStore((st) => st.settings.showTranslations);
  const definitionId = useId();
  const listen = (rate?: number) => speak(text, {
    rate,
    onPending: () => setPlaying(true),
    onIndex: () => setPlaying(true),
    onEnd: () => setPlaying(false),
    onError: () => toast('Try another English voice in Settings.'),
  });
  return (
    <article className="study-card read-study-card"><ActiveEdge />
      <div className="study-card-header"><Icon name="notebook" size={21} /> <h2>Read part {part} of {s.reading.length}</h2></div>
      <p className="reading"><Highlighted text={text} vocab={s.vocab} selected={selected} definitionId={definitionId}
        onSelect={(word) => setSelected((previous) => previous?.id === word.id ? undefined : word)} /></p>
      <div id={definitionId} aria-live="polite" className="reading-definition">
        {selected && (
          <div className="word-answer">
            <strong>{selected.term}</strong><p>{selected.def}</p>{spanish && <p className="translation">{selected.es}</p>}
          </div>
        )}
      </div>
      <div className="row">
        {playing
          ? <button className="btn" onClick={stopSpeaking}><Icon name="stop" /> Stop audio</button>
          : <>
              <button className="btn" onClick={() => listen()}><Icon name="speaker" /> Listen to this part</button>
              <button className="btn ghost" onClick={() => listen(0.8)}><Icon name="turtle" /> Slower</button>
            </>}
      </div>
    </article>
  );
}

export function Read({ s, step, update, done }: BlockProps) {
  const stages = useMemo(() => readingSteps(s), [s]);
  const [savedPosition] = useScratch(step, 'readingPosition', 0);
  const [savedStage, setStage] = useScratch(step, 'readingStage', '');
  const [recalled, setRecalled] = useScratch(step, 'readingRecall', false);
  const [recallText, setRecallText] = useScratch(step, 'readingRecallText', '');
  const [mainIdea, setMainIdea] = useScratch(step, 'readingMainIdea', '');
  const [mainIdeaAttempt, setMainIdeaAttempt] = useScratch<'written' | 'aloud' | 'skipped' | null>(step, 'readingMainIdeaAttempt', null);
  const [answers, setAnswers] = useScratch<Record<string, number>>(step, 'mc', {});
  const [open, setOpen] = useScratch<Record<string, string>>(step, 'open', {});
  const [shown, setShown] = useScratch<Record<string, boolean>>(step, 'shown', {});
  const [direction, setDirection] = useState(1);
  const position = readingStepIndex(stages, savedStage, savedPosition);
  const current = stages[position];
  const last = position === stages.length - 1;
  useEffect(() => () => stopSpeaking(), []);

  const move = (amount: number) => {
    stopSpeaking();
    if (amount > 0 && last) {
      done();
      return;
    }
    chime('advance');
    setDirection(amount);
    setStage(stages[position + amount].id);
  };

  const isRecall = current.kind === 'recall';
  const isMainIdea = current.kind === 'main-idea';
  const rebuilding = isMainIdea && !mainIdeaAttempt;
  const waitingForAnswer = (current.kind === 'mc' && answers[current.id] === undefined) || (rebuilding && !mainIdea.trim());
  const nextLabel = rebuilding ? 'Compare with the text' : last ? 'Next block' :
    isRecall && !recalled ? (recallText.trim() ? 'Compare answer' : 'Show answer') : 'Continue';
  const compareMainIdea = (method: 'written' | 'aloud' | 'skipped') => {
    stopSpeaking();
    setMainIdeaAttempt(method);
    chime('select');
  };
  const next = () => {
    if (rebuilding) {
      if (mainIdea.trim()) compareMainIdea('written');
    } else if (isRecall && !recalled) {
      setRecalled(true);
      chime('select');
    } else move(1);
  };

  return (
    <div className="study-flow">
      <StudyProgress label={s.title} position={position} count={stages.length} />
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div className="study-slide" key={current.id} custom={direction} variants={slide} initial="enter" animate="center" exit="exit">
          {current.kind === 'read' && <ReadingPart text={current.text} part={current.part} s={s} />}
          {current.kind === 'recall' && (
            <article className="study-card recall-study-card"><ActiveEdge />
              <div className="study-card-header"><Icon name="quote" size={21} /><h2>Quick recall</h2></div>
              <p className="study-question">{current.prompt}</p>
              {!recalled ? (
                <PracticeInput label="Write a short answer or say it aloud" value={recallText} onChange={setRecallText} onSubmit={next} />
              ) : (
                <motion.div className="stack" variants={fadeIn} initial="hidden" animate="show">
                  <YourAnswer value={recallText} />
                  <div className="word-answer"><p className="small muted">{current.caption}</p><p>{current.answer}</p></div>
                </motion.div>
              )}
            </article>
          )}
          {isMainIdea && (
            <PracticeCard className="study-card recall-study-card">
              <div className="study-card-header"><Icon name="quote" size={21} /><h2>Rebuild the main idea</h2></div>
              {rebuilding ? (
                <>
                  <p className="study-question">What is the main point of the whole reading?</p>
                  <label className="field">
                    <span>Summarize it in one sentence, in your own words.</span>
                    <PracticeTextarea rows={2} value={mainIdea} onChange={(event) => setMainIdea(event.target.value)}
                      placeholder="The main point is…" />
                  </label>
                  <div className="row">
                    <PracticeButton onClick={() => compareMainIdea('aloud')}><Icon name="mic" /> I said it aloud</PracticeButton>
                    <PracticeButton className="ghost" onClick={() => compareMainIdea('skipped')}>I couldn’t recall it</PracticeButton>
                  </div>
                </>
              ) : (
                <motion.div className="stack" variants={fadeIn} initial="hidden" animate="show">
                  {mainIdeaAttempt === 'written' && <YourAnswer value={mainIdea} />}
                  <p role="status" className="small muted">
                    {mainIdeaAttempt === 'skipped'
                      ? 'As you reread, look for the main point and one detail that supports it.'
                      : 'Compare your summary with the text. Did you capture the main point?'}
                  </p>
                  <ReadingReference material={{ title: 'Full reading', paragraphs: s.reading }} initiallyOpen />
                  {s.reference && <ReadingReference material={s.reference} />}
                </motion.div>
              )}
            </PracticeCard>
          )}
          {current.kind === 'mc' && current.q.kind === 'mc' && (
            <div className="study-card question-study-card"><ActiveEdge />
              <MCItem q={current.q} picked={answers[current.id]} onPick={(i, ok) => {
                if (answers[current.id] !== undefined) return;
                setAnswers((previous) => ({ ...previous, [current.id]: i }));
                update((record) => addScore(record, 'mc', ok, current.id));
              }} />
            </div>
          )}
          {current.kind === 'open' && current.q.kind === 'open' && (
            <article className="study-card"><ActiveEdge />
              <p className="study-question">{current.q.prompt}</p>
              <label className="field">
                <span>Write 1–3 sentences. This step is optional.</span>
                <PracticeTextarea value={open[current.id] ?? ''} onChange={(event) => {
                  const value = event.target.value;
                  setOpen((previous) => ({ ...previous, [current.id]: value }));
                  update((record) => ({ ...record, open: { ...(record.open ?? {}), [current.id]: value } }));
                }} placeholder="Your answer" />
              </label>
              {shown[current.id]
                ? <motion.p className="word-answer" variants={fadeIn} initial="hidden" animate="show">{current.q.model}</motion.p>
                : <button className="btn sm" onClick={() => setShown((previous) => ({ ...previous, [current.id]: true }))}>Show a model answer</button>}
            </article>
          )}
          <StudyControls
            back={position > 0 && !rebuilding ? () => move(-1) : undefined}
            next={next}
            disabled={waitingForAnswer}
            label={nextLabel}
            other={isRecall && !recalled && <button className="btn ghost" onClick={() => move(1)}>Skip recall</button>}
          />
        </motion.div>
      </AnimatePresence>
      {!isMainIdea && (
        <div className="reference-list" key={current.id}>
          {s.reference && <ReadingReference material={s.reference} />}
          <ReadingReference material={{ title: 'Full reading', paragraphs: s.reading }} />
        </div>
      )}
    </div>
  );
}
