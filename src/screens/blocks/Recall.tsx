import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { motion, useIsPresent } from 'motion/react';
import { fadeUp } from '../../lib/motion';
import { getState, setState, useStore, useTranslations, type Card } from '../../lib/storage';
import { keepsResult } from '../../lib/plan';
import { dueCards, roundCards, schedule, type Grade } from '../../lib/srs';
import { matchAnswer, norm, levenshtein, termAnswers, type Match } from '../../lib/text';
import { canBuildPhrase, cleanPhrase, phraseWords } from '../../lib/chunks';
import { chime, speak, stopSpeaking } from '../../lib/speech';
import { isAsrError, listenOnce } from '../../lib/asr';
import { MAX_RECALL_VARIANT_TEXT, type RecallVariant, type RecallVariantRequest } from '../../lib/claudeReview';
import { AnswerFeedback, Icon, isTyping, matchTone, onControl, useKey } from '../../components/ui';
import { PracticeButton, PracticeCard, PracticeInput, PracticeTextarea } from '../../components/practice-ui';
import { WordTiles } from '../../components/WordTiles';
import { addScore } from './types';
import { findRepair, Repair } from './Repair';
import './recall.css';

interface RecallProgress {
  pos: number;
  typedText: string;
  match: Match | null;
  revealed: boolean;
  attempt?: 'spoken' | 'skipped';
  repairPick?: number;
  tileOrder?: number[];
  writeVersion?: boolean;
  variant?: RecallVariant;
}

type AttemptChange = Partial<Omit<RecallProgress, 'pos'>>;

const emptyProgress: RecallProgress = { pos: 0, typedText: '', match: null, revealed: false };
const grades: Grade[] = ['again', 'good', 'easy'];

const prompts = {
  vocab: { title: 'Recall the word', label: 'Word or expression', placeholder: 'Type the English word' },
  chunk: { title: 'Recall the phrase', label: 'English phrase', placeholder: 'Type the complete phrase' },
  fix: { title: 'Fix the sentence', label: 'Corrected sentence', placeholder: 'Rewrite the sentence in English' },
  custom: { title: 'Recall the answer', label: 'Your answer', placeholder: 'Type what you remember' },
};

const situation = {
  title: 'Use the same pattern in a new situation',
  label: 'What would you say?',
  placeholder: 'Write a sentence for this situation',
};

/** Phrase matching ignores “…” and end punctuation, and tolerates small typos. */
function matchPhrase(input: string, phrase: string): Match {
  const a = norm(cleanPhrase(input));
  const b = norm(cleanPhrase(phrase));
  if (!a) return 'wrong';
  if (a === b) return 'exact';
  const allowed = b.length > 12 ? Math.max(1, Math.floor(b.length * 0.08)) : 1;
  return levenshtein(a, b) <= allowed ? 'close' : matchAnswer(input, [phrase]);
}

function checkCard(card: Card, value: string): Match {
  return card.kind === 'chunk'
    ? matchPhrase(value, card.back)
    : matchAnswer(value, termAnswers(card.back));
}

export function RecallDeck({
  limit,
  queue,
  setQueue,
  onScore,
  onEmptyDone,
  emptyText,
  sessionStep,
  mic = true,
}: {
  limit: number;
  queue: string[] | null;
  setQueue: (q: string[]) => void;
  onScore?: (ok: boolean, card: Card) => void;
  onEmptyDone: () => void;
  emptyText?: string;
  sessionStep?: number;
  /** False in Part 1 Desk: no microphone options, keyboard only. */
  mic?: boolean;
}) {
  useEffect(() => {
    if (queue === null) setQueue(dueCards(getState(), limit).map((card) => card.id));
    // Take a snapshot of the queue when a review starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [localProgress, setLocalProgress] = useState(emptyProgress);
  const localPosition = useRef(0);
  const present = useIsPresent();
  const emptyDeck = useRef<HTMLDivElement>(null);
  const progressKey = sessionStep === undefined ? undefined : `${sessionStep}:recallProgress`;
  const queueKey = `${sessionStep}:queue`; // where the Recall block of a session keeps its queue
  const active = useStore((state) => progressKey === undefined ? undefined : state.active);
  const olderPosition = active?.rec.score.recall?.[1] ?? 0;
  const savedProgress = progressKey === undefined ? undefined : active?.scratch[progressKey] as RecallProgress | undefined;
  const cards = useStore((state) => state.cards);
  const stored = progressKey === undefined ? localProgress : savedProgress ?? { ...emptyProgress, pos: Math.min(olderPosition, queue?.length ?? 0) };
  const { pos } = stored;
  // Deleted cards leave the round. The saved queue follows with the next answer, so until then queue[pos] is
  // the card of the saved attempt: when it is not there any more, the next card starts with an empty attempt.
  const ids = roundCards(queue ?? [], pos, cards);
  const card: Card | undefined = cards[ids[pos]];
  const progress = ids[pos] === queue?.[pos] ? stored : { ...emptyProgress, pos };

  const saveAttempt = (change: AttemptChange) => {
    if (progressKey === undefined) {
      if (ids.length !== queue?.length) setQueue(ids);
      setLocalProgress((current) => current.pos !== pos ? current : { ...(progress === stored ? current : progress), ...change });
      return;
    }
    setState((state) => {
      const current = state.active;
      if (!current || current.startedAt !== active?.startedAt || current.step !== sessionStep) return state;
      const saved = current.scratch[progressKey] as RecallProgress | undefined;
      if (saved && saved.pos !== pos) return state;
      const attempt = { ...(progress === stored && saved ? saved : progress), ...change };
      return { ...state, active: { ...current, scratch: { ...current.scratch, [queueKey]: ids, [progressKey]: attempt } } };
    });
  };

  const grade = (value: Grade) => {
    if (!card || (progressKey === undefined && localPosition.current !== pos)) return;
    const next = { ...emptyProgress, pos: pos + 1 };
    let graded = false;
    setState((state) => {
      const current = state.active;
      const saved = progressKey === undefined ? undefined : current?.scratch[progressKey] as RecallProgress | undefined;
      if (progressKey !== undefined && (!current || current.startedAt !== active?.startedAt || current.step !== sessionStep || saved?.pos !== pos)) return state;
      // Another tab deleted this card a moment ago: it does not come back.
      if (!Object.hasOwn(state.cards, card.id)) return state;
      // A repeat of a finished session must not change the review schedule.
      const repeat = progressKey !== undefined && !!current && !keepsResult(state, current);
      const cards = repeat ? state.cards : { ...state.cards, [card.id]: schedule(state.cards[card.id], value) };
      graded = true;
      if (progressKey === undefined || !current) return { ...state, cards };
      return {
        ...state,
        cards,
        active: {
          ...current,
          rec: addScore(current.rec, 'recall', value !== 'again'),
          scratch: { ...current.scratch, [queueKey]: ids, [progressKey]: next },
        },
      };
    });
    if (!graded) return;
    stopSpeaking();
    chime('advance');
    if (progressKey === undefined) {
      localPosition.current = next.pos;
      if (ids.length !== queue?.length) setQueue(ids);
      setLocalProgress(next);
      onScore?.(value !== 'again', card);
    }
  };

  useKey((event) => {
    if (!present || emptyDeck.current?.closest('[inert]') || queue === null || card || event.repeat ||
      event.defaultPrevented || isTyping(event) || onControl(event)) return;
    if (event.key === 'Enter') onEmptyDone();
  }, [present, queue, card, onEmptyDone]);

  if (queue === null) return null;
  if (!card) {
    return (
      <div className="stack" ref={emptyDeck}>
        <motion.div variants={fadeUp} initial="hidden" animate="show">
          <PracticeCard className="card-face">
            <p className="front">{ids.length ? `Done. You reviewed ${ids.length} card${ids.length === 1 ? '' : 's'}.` : emptyText ?? 'Nothing to review yet. Your new words will appear here tomorrow.'}</p>
            <p className="help">{ids.length ? 'When you work hard to remember, you remember longer.' : 'Today’s words go into your cards. They come back on different days.'}</p>
          </PracticeCard>
        </motion.div>
        <div className="block-foot">
          <PracticeButton className="primary" onClick={onEmptyDone}>
            Continue <span className="kbd">⏎</span>
          </PracticeButton>
        </div>
      </div>
    );
  }

  return <RecallCard key={`${pos}:${card.id}`} card={card} progress={progress} total={ids.length} onAttempt={saveAttempt} onGrade={grade} mic={mic} />;
}

function RecallCard({ card, progress, total, onAttempt, onGrade, mic }: {
  card: Card;
  progress: RecallProgress;
  total: number;
  onAttempt: (change: AttemptChange) => void;
  onGrade: (grade: Grade) => void;
  mic: boolean;
}) {
  const translations = useTranslations();
  const { attempt, match, pos, revealed, typedText, variant } = progress;
  const showAnswer = revealed || match !== null;
  const manualReview = card.kind === 'fix' || card.kind === 'custom';
  const repair = card.kind === 'fix' && !variant ? findRepair(card.front, card.back) : null;
  const repairWords = card.kind === 'fix' && !repair && !variant ? phraseWords(card.back) : [];
  const guided = !!repair || canBuildPhrase(repairWords);
  const resumedGuidance = progress.repairPick !== undefined || !!progress.tileOrder?.length;
  const writing = !guided || (progress.writeVersion ?? !resumedGuidance);
  const hasAnswer = !!typedText.trim();
  const suggested: Grade = attempt === 'skipped' || match === 'wrong' ? 'again' : 'good';
  const prompt = variant ? situation : prompts[card.kind];
  const front = variant?.prompt ?? card.front;
  const answer = variant?.answer ?? card.back;
  const mayRequestVariant = card.kind === 'fix' && card.reps > 0 && !variant && window.location.protocol !== 'file:' &&
    card.front.length <= MAX_RECALL_VARIANT_TEXT && card.back.length <= MAX_RECALL_VARIANT_TEXT;

  const titleId = useId();
  const fieldId = useId();
  const answerId = useId();
  const present = useIsPresent();
  const cardElement = useRef<HTMLDivElement>(null);
  const answerFace = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const pendingVariant = useRef<AbortController | null>(null);
  const recording = useRef<AbortController | null>(null);
  const [listening, setListening] = useState(false);
  const [speechNote, setSpeechNote] = useState('');
  const [generating, setGenerating] = useState(false);
  const [variantError, setVariantError] = useState('');

  useEffect(() => {
    if (showAnswer) answerFace.current?.focus({ preventScroll: true });
    else if (writing && window.matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
  }, [showAnswer, writing, variant]);

  useEffect(() => () => {
    pendingVariant.current?.abort();
    recording.current?.abort();
  }, []);

  const cancelVariant = () => {
    if (!pendingVariant.current) return;
    pendingVariant.current.abort();
    pendingVariant.current = null;
    setGenerating(false);
  };

  const endRecording = () => {
    if (!recording.current) return;
    recording.current.abort();
    recording.current = null;
    setListening(false);
  };

  const submit = () => {
    if (!hasAnswer) return;
    cancelVariant();
    endRecording();
    if (manualReview) {
      chime('select');
      onAttempt({ revealed: true });
      return;
    }
    const result = checkCard(card, typedText);
    chime(matchTone[result]);
    onAttempt({ match: result });
  };

  const reveal = (source: 'spoken' | 'skipped') => {
    cancelVariant();
    endRecording();
    chime('select');
    onAttempt({ revealed: true, attempt: source });
  };

  useKey((event) => {
    if (!present || cardElement.current?.closest('[inert]') || event.repeat || event.defaultPrevented ||
      event.metaKey || event.ctrlKey || event.altKey || isTyping(event)) return;
    if (showAnswer) {
      const grade = grades[Number(event.key) - 1];
      if (grade || (event.key === 'Enter' && !onControl(event))) {
        event.preventDefault();
        onGrade(grade ?? suggested);
      }
    } else if (writing && hasAnswer && !onControl(event) && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      submit();
    }
  }, [present, showAnswer, writing, hasAnswer, suggested, pos]);

  const record = async () => {
    if (recording.current) {
      endRecording();
      return;
    }
    cancelVariant();
    stopSpeaking();
    const request = new AbortController();
    recording.current = request;
    setListening(true);
    setSpeechNote('');
    const result = await listenOnce({ maxMs: card.kind === 'vocab' ? 6000 : 12000, signal: request.signal });
    if (request.signal.aborted || recording.current !== request) return;
    recording.current = null;
    setListening(false);
    if (isAsrError(result) || !result.transcript.trim()) {
      setSpeechNote('Microphone transcription is unavailable. Type your answer or use “I said it aloud”.');
      return;
    }
    onAttempt({ typedText: result.transcript });
    setSpeechNote('Check the transcript before turning the card.');
    input.current?.focus({ preventScroll: true });
  };

  const requestVariant = async () => {
    if (pendingVariant.current || hasAnswer || listening) return;
    const request = new AbortController();
    pendingVariant.current = request;
    setGenerating(true);
    setVariantError('');
    setSpeechNote('');
    const body: RecallVariantRequest = { original: card.front, correction: card.back };
    try {
      const response = await fetch('/api/coach/recall-variant', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: request.signal,
      });
      const result = response.headers.get('content-type')?.includes('application/json') ? await response.json() : null;
      if (!response.ok || typeof result?.prompt !== 'string' || typeof result.answer !== 'string' || !result.prompt.trim() || !result.answer.trim()) {
        throw new Error('Could not generate a new situation.');
      }
      if (!request.signal.aborted) onAttempt({ variant: { prompt: result.prompt, answer: result.answer }, writeVersion: true });
    } catch {
      if (!request.signal.aborted) setVariantError('Could not generate a new situation. You can practice the saved correction.');
    } finally {
      if (pendingVariant.current === request) {
        pendingVariant.current = null;
        setGenerating(false);
      }
    }
  };

  const inputProps = {
    id: fieldId,
    value: typedText,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      endRecording();
      cancelVariant();
      setSpeechNote('');
      onAttempt({ typedText: event.target.value });
    },
    placeholder: prompt.placeholder,
    'aria-describedby': titleId,
    autoComplete: 'off',
    autoCorrect: 'off',
    spellCheck: false,
  };

  return (
    <motion.div className="stack recall-card" ref={cardElement} variants={fadeUp} initial="hidden" animate="show">
      <div className="recall-position">
        <span className="small muted num">Card {pos + 1} of {total}</span>
        <progress aria-label="Cards reviewed" value={pos} max={total} />
      </div>

      <div className="recall-flip" data-revealed={showAnswer}>
        <div className="recall-flip-inner">
          <PracticeCard className="card-face recall-side recall-front" aria-hidden={showAnswer} inert={showAnswer}>
            <p className="recall-label" id={titleId}>{prompt.title}</p>
            {!writing && repair ? (
              <Repair sentence={repair} seed={card.id} picked={progress.repairPick}
                onPick={(repairPick) => onAttempt({ repairPick })}
                onSolved={() => onAttempt({ match: 'exact' })} />
            ) : <p className="front">{front}</p>}
            {!writing && !repair && (
              <WordTiles words={repairWords} seed={card.id} order={progress.tileOrder ?? []}
                onChange={(tileOrder) => onAttempt({ tileOrder })}
                onSolved={() => onAttempt({ match: 'exact' })} />
            )}
            {card.kind === 'vocab' && card.es && translations && <p className="translation">{card.es}</p>}
          </PracticeCard>

          <PracticeCard className="card-face recall-side recall-back" ref={answerFace} tabIndex={-1}
            aria-hidden={!showAnswer} inert={!showAnswer} aria-labelledby={showAnswer ? answerId : undefined}>
            {showAnswer && (
              <>
                <p className="recall-label">{variant ? 'Example response' : card.kind === 'fix' ? 'Suggested correction' : 'Answer'}</p>
                <div className="row recall-answer-row">
                  <span className="answer" id={answerId}>{answer}</span>
                  <PracticeButton className="ghost sm recall-audio" onClick={() => speak(answer.replace(/…/g, ''))} aria-label="Listen to the answer">
                    <Icon name="speaker" />
                  </PracticeButton>
                </div>
                {!variant && card.example && <p className="muted recall-example">{card.example}</p>}
                {manualReview && hasAnswer && attempt !== 'skipped' && (
                  <div className="recall-comparison">
                    <p className="small muted">Your version</p>
                    <p>{typedText.trim()}</p>
                  </div>
                )}
              </>
            )}
          </PracticeCard>
        </div>
      </div>

      {!showAnswer && (
        <div className="stack recall-controls">
          {writing && (
            <form className="stack" onSubmit={(event) => { event.preventDefault(); submit(); }}>
              <label className="recall-answer-label" htmlFor={fieldId}>{prompt.label}</label>
              <div className="recall-entry">
                {card.kind === 'vocab' ? (
                  <PracticeInput {...inputProps} ref={(node) => { input.current = node; }} />
                ) : (
                  <PracticeTextarea {...inputProps} ref={(node) => { input.current = node; }} rows={2}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                        event.preventDefault();
                        submit();
                      }
                    }} />
                )}
                <PracticeButton className="primary recall-flip-action" type="submit" disabled={!hasAnswer || listening}>
                  <Icon name="retry" /> Turn card
                </PracticeButton>
              </div>
            </form>
          )}
          {listening ? <p className="small muted" role="status">Listening…</p> : mic && speechNote && <p className="small muted" role="status">{speechNote}</p>}
          <div className="row recall-options">
            {writing && mic && (
              <>
                <PracticeButton className="sm" onClick={() => void record()} disabled={generating}>
                  <Icon name={listening ? 'close' : 'mic'} /> {listening ? 'Cancel mic' : 'Use mic'}
                </PracticeButton>
                {!hasAnswer && <PracticeButton className="ghost sm" onClick={() => reveal('spoken')}>I said it aloud</PracticeButton>}
              </>
            )}
            {guided && (
              <PracticeButton className="ghost sm" onClick={() => {
                endRecording();
                cancelVariant();
                setSpeechNote('');
                onAttempt({ writeVersion: !writing });
              }}>{writing ? 'Use guided practice' : 'Write your own version'}</PracticeButton>
            )}
            <PracticeButton className="ghost sm" onClick={() => reveal('skipped')}>I don’t remember</PracticeButton>
          </div>
          {mayRequestVariant && writing && !hasAnswer && (
            <div className="stack">
              <div className="row">
                <PracticeButton className="ghost sm" disabled={generating || listening} onClick={() => void requestVariant()}>
                  <Icon name="coach" /> {generating ? 'Creating a situation…' : 'Try a new situation with Claude'}
                </PracticeButton>
                {generating && <span className="small muted" role="status">You can keep practicing this card.</span>}
              </div>
              {variantError && <p className="small muted" role="status">{variantError}</p>}
            </div>
          )}
        </div>
      )}

      {showAnswer && (
        <div className="stack">
          {attempt === 'skipped' ? (
            <AnswerFeedback tone="close">Choose Again to bring this card back tomorrow.</AnswerFeedback>
          ) : match !== null ? (
            <AnswerFeedback tone={matchTone[match]}>
              {match === 'exact' ? (manualReview ? 'Correction complete.' : 'Correct.') : match === 'close' ? 'Almost. Check the spelling.' : hasAnswer ? `You answered “${typedText}”.` : 'Choose Again to bring this card back tomorrow.'}
            </AnswerFeedback>
          ) : null}
          {card.kind === 'chunk' && <p className="small muted">{mic ? 'Say it aloud in a sentence of your own.' : 'Think of a sentence of your own with it.'}</p>}
          <div className="recall-grading">
            <span className="small muted">How well did you remember?</span>
            <div className="row" role="group" aria-label="Grade your recall">
              {grades.map((grade, index) => (
                <PracticeButton key={grade} className={grade === suggested ? 'primary' : undefined} onClick={() => onGrade(grade)}>
                  {grade === 'again' ? 'Again' : grade === 'good' ? 'Good' : 'Easy'} <span className="kbd">{index + 1}</span>
                </PracticeButton>
              ))}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
