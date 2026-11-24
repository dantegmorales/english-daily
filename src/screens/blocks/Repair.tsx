import { useEffect, useRef, useState } from 'react';
import { AnswerFeedback } from '../../components/ui';
import { chime } from '../../lib/speech';
import { norm, seededShuffle } from '../../lib/text';

/** Find a short replacement shared by the stored original and model. */
export function findRepair(original: string, model: string) {
  const words = original.trim().replace(/^([^"“”]+)["”]$/, '$1').match(/\S+/g) ?? [];
  const answer = model.match(/\S+/g) ?? [];
  const limit = Math.min(words.length, answer.length);
  let start = 0;
  while (start < limit && norm(words[start]) === norm(answer[start])) start++;
  let suffix = 0;
  while (suffix < limit - start && norm(words[words.length - suffix - 1]) === norm(answer[answer.length - suffix - 1])) suffix++;
  const end = words.length - suffix;
  const answerEnd = answer.length - suffix;
  if (start + suffix < 2 || end === start || answerEnd === start || Math.max(end, answerEnd) - start > 4) return null;
  return { words, start, end, before: words.slice(start, end).join(' '), after: answer.slice(start, answerEnd).join(' ') };
}

export function Repair({ sentence, seed, picked, onPick, onSolved }: {
  sentence: NonNullable<ReturnType<typeof findRepair>>; seed: string; picked?: number;
  onPick: (index: number) => void; onSolved: () => void;
}) {
  const [feedback, setFeedback] = useState({ attempt: 0, triedOriginal: false });
  const found = picked !== undefined && picked >= sentence.start && picked < sentence.end;
  const firstReplacement = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (found) firstReplacement.current?.focus({ preventScroll: true });
  }, [found]);

  return (
    <div className="stack">
      {found ? (
        <>
          <AnswerFeedback key={feedback.triedOriginal ? feedback.attempt : 'found'} tone={feedback.triedOriginal ? 'retry' : 'correct'} instant={feedback.attempt === 0}>
            {feedback.triedOriginal ? 'That’s the original wording. Try again.' : 'You found it. Now fill the gap.'}
          </AnswerFeedback>
          <p className="sentence">
            {sentence.words.slice(0, sentence.start).join(' ')}{' '}
            <span className="repair-gap"><span className="visually-hidden">blank</span><span aria-hidden="true">…</span></span>{' '}
            {sentence.words.slice(sentence.end).join(' ')}
          </p>
          <div className="row" role="group" aria-label="Replacement options">
            {seededShuffle([sentence.before, sentence.after], seed).map((option, index) => (
              <button key={option} type="button" ref={index === 0 ? firstReplacement : undefined} className="btn word-tile" onClick={() => {
                if (option === sentence.after) {
                  chime('correct');
                  onSolved();
                } else {
                  chime('retry');
                  setFeedback(({ attempt }) => ({ attempt: attempt + 1, triedOriginal: true }));
                }
              }}>{option}</button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="muted">Tap the word or part you would change.</p>
          <div className="repair-tokens" role="group" aria-label="Original sentence">
            {sentence.words.map((word, index) => (
              <button key={index} type="button" className="btn word-tile" aria-pressed={index === picked}
                onClick={() => {
                  chime(index >= sentence.start && index < sentence.end ? 'correct' : 'retry');
                  setFeedback(({ attempt }) => ({ attempt: attempt + 1, triedOriginal: false }));
                  onPick(index);
                }}>{word}</button>
            ))}
          </div>
          {picked !== undefined && <AnswerFeedback key={feedback.attempt} tone="retry" instant={feedback.attempt === 0}>Try another part of the sentence.</AnswerFeedback>}
        </>
      )}
    </div>
  );
}
