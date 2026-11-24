import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { slide, fadeUp, reveal as revealV, ease } from '../../lib/motion';
import { getState, setState, useStore, type Card } from '../../lib/storage';
import { dueCards, schedule, type Grade } from '../../lib/srs';
import { matchAnswer, norm, levenshtein, type Match } from '../../lib/text';
import { cleanPhrase } from '../../lib/chunks';
import { chime, speak, stopSpeaking } from '../../lib/speech';
import { AnswerFeedback, Icon, isTyping, matchTone, onControl, useKey } from '../../components/ui';
import { canBuildPhrase, phraseWords, WordTiles } from '../../components/WordTiles';
import { addScore } from './types';
import { findRepair, Repair } from './Repair';

interface RecallProgress {
  pos: number;
  typedText: string;
  match: Match | null;
  revealed: boolean;
  repairPick?: number;
  tileOrder?: number[];
  writeVersion?: boolean;
}

const emptyProgress: RecallProgress = { pos: 0, typedText: '', match: null, revealed: false };

/**
 * Spaced retrieval practice. Vocab cards: read the definition, type the word.
 * Fix cards: edit a small part or assemble the saved correction.
 */
/** Phrase matching: ignores "…" and end punctuation, tolerates small typos in long phrases. */
function matchPhrase(input: string, phrase: string): Match {
  const a = norm(cleanPhrase(input));
  const b = norm(cleanPhrase(phrase));
  if (!a) return 'wrong';
  if (a === b) return 'exact';
  const allowed = b.length > 12 ? Math.max(1, Math.floor(b.length * 0.08)) : 1;
  return levenshtein(a, b) <= allowed ? 'close' : matchAnswer(input, [phrase]);
}

const checkCard = (c: Card, value: string): Match =>
  c.kind === 'chunk'
    ? matchPhrase(value, c.back)
    : matchAnswer(value, [c.back, c.back.replace(/^to /, ''), c.back.replace(/\s*\(.*?\)/g, '')]);

export function RecallDeck({
  limit,
  queue,
  setQueue,
  onScore,
  onEmptyDone,
  emptyText,
  sessionStep,
}: {
  limit: number;
  queue: string[] | null;
  setQueue: (q: string[]) => void;
  onScore?: (ok: boolean, card: Card) => void;
  onEmptyDone: () => void;
  emptyText?: string;
  sessionStep?: number;
}) {
  useEffect(() => {
    if (queue === null) setQueue(dueCards(getState(), limit).map((c) => c.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [localProgress, setLocalProgress] = useState(emptyProgress);
  const progressKey = sessionStep === undefined ? undefined : `${sessionStep}:recallProgress`;
  const savedProgress = useStore((s) => progressKey === undefined ? undefined : s.active?.scratch[progressKey] as RecallProgress | undefined);
  const olderPosition = useStore((s) => progressKey === undefined ? 0 : (s.active?.rec.score.recall?.[1] ?? 0));
  const progress = progressKey === undefined ? localProgress : savedProgress ?? { ...emptyProgress, pos: Math.min(olderPosition, queue?.length ?? 0) };
  const { pos, typedText, match, revealed } = progress;
  const input = useRef<HTMLInputElement>(null);
  const resumedAnswer = useRef(match !== null ? pos : undefined).current;

  const ids = queue ?? [];
  const card = ids[pos] ? getState().cards[ids[pos]] : undefined;
  const manualReview = card?.kind === 'fix' || card?.kind === 'custom';
  const repair = card?.kind === 'fix' ? findRepair(card.front, card.back) : null;
  const repairWords = card?.kind === 'fix' && !repair ? phraseWords(card.back) : [];
  const guided = !!repair || canBuildPhrase(repairWords);
  const writing = !guided || (progress.writeVersion ?? Boolean(typedText));

  useEffect(() => {
    const timer = setTimeout(() => input.current?.focus(), 30);
    return () => clearTimeout(timer);
  }, [pos]);

  const saveAttempt = (change: Partial<Omit<RecallProgress, 'pos'>>) => {
    const next = { ...progress, ...change };
    if (progressKey === undefined) {
      setLocalProgress(next);
      return;
    }
    setState((s) => {
      const active = s.active;
      if (!active || active.step !== sessionStep) return s;
      const saved = active.scratch[progressKey] as RecallProgress | undefined;
      if (saved && saved.pos !== pos) return s;
      return { ...s, active: { ...active, scratch: { ...active.scratch, [progressKey]: next } } };
    });
  };

  const grade = (g: Grade) => {
    if (!card) return;
    const next = { ...emptyProgress, pos: pos + 1 };
    let graded = false;
    setState((s) => {
      const active = s.active;
      const saved = progressKey === undefined ? undefined : active?.scratch[progressKey] as RecallProgress | undefined;
      if (progressKey !== undefined && (!active || active.step !== sessionStep || saved?.pos !== pos)) return s;
      const cards = { ...s.cards, [card.id]: schedule(s.cards[card.id] ?? card, g) };
      graded = true;
      if (progressKey === undefined || !active) return { ...s, cards };
      return { ...s, cards, active: { ...active, rec: addScore(active.rec, 'recall', g !== 'again'), scratch: { ...active.scratch, [progressKey]: next } } };
    });
    if (!graded) return;
    stopSpeaking();
    chime('advance');
    if (progressKey === undefined) {
      setLocalProgress(next);
      onScore?.(g !== 'again', card);
    }
  };

  const suggested: Grade = match === 'wrong' ? 'again' : 'good';
  const showAnswer = revealed || match !== null;

  useKey(
    (e) => {
      if (onControl(e) || e.repeat || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (!card) {
        if (e.key === 'Enter' && !isTyping(e)) onEmptyDone();
        return;
      }
      if (showAnswer && !isTyping(e)) {
        if (e.key === '1') grade('again');
        if (e.key === '2') grade('good');
        if (e.key === '3') grade('easy');
        if (e.key === 'Enter') grade(suggested);
      } else if (manualReview && writing && (e.key === ' ' || e.key === 'Enter') && !isTyping(e)) {
        e.preventDefault();
        chime('select');
        saveAttempt({ revealed: true });
      }
    },
    [card, manualReview, writing, showAnswer, suggested],
  );

  if (queue !== null && !card) {
    return (
      <div className="stack">
        <motion.div className="card-face" variants={fadeUp} initial="hidden" animate="show">
          <p className="front">{ids.length ? `Done. You reviewed ${ids.length} card${ids.length === 1 ? '' : 's'}.` : emptyText ?? 'Nothing to review yet. Your new words will appear here tomorrow.'}</p>
          <p className="es">{ids.length ? 'Lo que recuerdas con esfuerzo se queda más tiempo.' : 'Las palabras de hoy entran a tu mazo y regresan en 1, 3, 7, 14 y 30 días.'}</p>
        </motion.div>
        <div className="block-foot">
          <button className="btn primary" onClick={onEmptyDone}>
            Continue <span className="kbd">⏎</span>
          </button>
        </div>
      </div>
    );
  }
  if (!card) return null;

  const submit = () => {
    if (manualReview) {
      chime('select');
      saveAttempt({ revealed: true });
    } else {
      const result = checkCard(card, typedText);
      chime(typedText.trim() ? matchTone[result] : 'select');
      saveAttempt({ match: result });
    }
  };
  const hasAnswer = !!typedText.trim();
  const placeholder = {
    fix: 'Your correction…', custom: 'Type your answer…',
    chunk: 'Type the phrase…', vocab: 'Type the word or expression…',
  }[card.kind];
  const submitLabel = manualReview ? (hasAnswer ? 'Compare' : 'Reveal') : (hasAnswer ? 'Check' : "I don't know");

  return (
    <div className="stack">
      <div className="spread">
        <span className="small faint num">
          Card {pos + 1} of {ids.length}
        </span>
        {!manualReview && <span className="small faint">{card.kind === 'vocab' ? 'Type the word' : 'Type the phrase'}</span>}
      </div>
      <div style={{ position: 'relative' }}>
      <AnimatePresence mode="popLayout" initial={false} custom={1}>
      <motion.div key={pos} className="stack" custom={1} variants={slide} initial="enter" animate="center" exit="exit">
      <div className={`card-face${guided ? ' guided-card' : ''}`} style={{ perspective: 800 }}>
        {card.kind === 'vocab' ? (
          <>
            <p className="front">{card.front}</p>
            {card.es && <p className="es">{card.es}</p>}
          </>
        ) : card.kind === 'chunk' ? (
          <>
            <p className="small faint">Which phrase fits?</p>
            <p className="front">{card.front}</p>
          </>
        ) : (
          <>
            <p className="small faint">{card.kind === 'fix' ? 'Fix this sentence' : 'Recall the answer'}</p>
            {!showAnswer && !writing && repair ? (
              <Repair sentence={repair} seed={card.id} picked={progress.repairPick} onPick={(repairPick) => saveAttempt({ repairPick })}
                onSolved={() => saveAttempt({ match: 'exact' })} />
            ) : <p className="front">{card.front}</p>}
            {!showAnswer && !writing && !repair && (
              <WordTiles words={repairWords} seed={card.id} order={progress.tileOrder ?? []} onChange={(tileOrder) => saveAttempt({ tileOrder })}
                onSolved={() => saveAttempt({ match: 'exact' })} />
            )}
            {!showAnswer && writing && (
              <p className="es">{card.kind === 'fix' ? 'Escribe la frase corregida o dila en voz alta y pulsa Reveal.' : 'Escribe tu respuesta o dila en voz alta y pulsa Reveal.'}</p>
            )}
          </>
        )}
        {showAnswer && (
          <motion.div
            className="stack"
            style={{ marginTop: 8, transformOrigin: 'top center' }}
            initial={{ opacity: 0, rotateX: -70, y: 6 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            transition={{ duration: 0.3, ease }}
          >
            {manualReview && hasAnswer && (
              <div className="inset">
                <p className="small muted">Your version</p>
                <p>{typedText.trim()}</p>
              </div>
            )}
            {manualReview && <p className="small muted">{card.kind === 'fix' ? 'Suggested correction' : 'Saved answer'}</p>}
            <div className="row">
              <span className="answer">{card.back}</span>
              <button className="btn ghost sm" onClick={() => speak(manualReview ? card.back : `${card.back.replace(/…/g, '')}. ${card.example ?? ''}`)} aria-label="Listen">
                <Icon name="speaker" />
              </button>
            </div>
            {card.example && <p className="muted" style={{ fontFamily: 'var(--font-read)' }}>{card.example}</p>}
            {card.kind === 'chunk' && <p className="es">Now say it aloud in your own sentence. Ahora dila en voz alta en una oración tuya.</p>}
          </motion.div>
        )}
      </div>

      {!showAnswer && writing && (
        <div className="row">
          <input
            ref={manualReview ? undefined : input}
            type="text"
            className="grow"
            style={{ width: 'auto', minWidth: 0, flex: 1 }}
            value={typedText}
            onChange={(e) => saveAttempt({ typedText: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.repeat && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.stopPropagation();
                submit();
              }
            }}
            placeholder={placeholder}
            aria-label={card.kind === 'fix' ? 'Your corrected sentence' : 'Your answer'}
            autoComplete="off"
            spellCheck={false}
          />
          <button className="btn" onClick={submit}>
            {submitLabel}
            {manualReview && !hasAnswer && <span className="kbd">space</span>}
          </button>
        </div>
      )}
      {!showAnswer && guided && (
        <div className="row">
          <button type="button" className="btn sm ghost" onClick={() => saveAttempt({ writeVersion: !writing })}>
            {writing ? 'Use guided practice' : 'Write your own version'}
          </button>
          {!writing && <button type="button" className="btn sm ghost" onClick={submit}>Reveal correction</button>}
        </div>
      )}
      {match !== null && (
        <motion.div variants={revealV} initial="hidden" animate="show" style={{ overflow: 'hidden' }}>
          <AnswerFeedback tone={match === 'wrong' && !hasAnswer ? 'close' : matchTone[match]} instant={resumedAnswer === pos}>
            {match === 'exact' ? (manualReview ? 'Correction complete.' : 'Correct.') : match === 'close' ? 'Almost. Check the spelling.' : hasAnswer ? `You wrote "${typedText}".` : 'No problem. It will come back soon.'}
          </AnswerFeedback>
        </motion.div>
      )}
      {showAnswer && (
        <motion.div className="row" style={{ justifyContent: 'flex-end' }} variants={fadeUp} initial="hidden" animate="show">
          <span className="hint">How well did you know it?</span>
          {(['again', 'good', 'easy'] as Grade[]).map((g, i) => (
            <button key={g} className={`btn ${g === suggested ? 'primary' : ''}`} onClick={() => grade(g)}>
              {g === 'again' ? 'Again' : g === 'good' ? 'Good' : 'Easy'} <span className="kbd">{i + 1}</span>
            </button>
          ))}
        </motion.div>
      )}
      </motion.div>
      </AnimatePresence>
      </div>
    </div>
  );
}
