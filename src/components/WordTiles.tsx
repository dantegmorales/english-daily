import { useMemo, useState } from 'react';
import { cleanPhrase } from '../lib/chunks';
import { seededShuffle } from '../lib/text';
import { chime } from '../lib/speech';
import { AnswerFeedback } from './ui';

export function phraseWords(text: string) {
  return cleanPhrase(text).replace(/\s+([,;:.!?])/g, '$1').match(/\S+/g) ?? [];
}

export function canBuildPhrase(words: string[]) {
  return words.length <= 12 && new Set(words).size > 1;
}

export function WordTiles({ words, seed, order, onChange, onSolved, onWrong }: {
  words: string[]; seed: string; order: number[]; onChange: (order: number[]) => void; onSolved: (answer: string) => void;
  onWrong?: (order: number[]) => void;
}) {
  const [failedChecks, setFailedChecks] = useState(0);
  const shuffled = useMemo(() => {
    const indices = seededShuffle(words.map((_, index) => index), seed);
    if (indices.every((index, i) => words[index] === words[i])) {
      const different = indices.findIndex((index) => words[index] !== words[0]);
      if (different > 0) [indices[0], indices[different]] = [indices[different], indices[0]];
    }
    return indices;
  }, [words, seed]);
  const changeOrder = (next: number[]) => {
    setFailedChecks(0);
    onChange(next);
  };

  return (
    <div className="stack">
      <div className="word-answer tile-line" role="status" aria-label="Your assembled phrase">
        {order.length ? order.map((index) => words[index]).join(' ') : <span className="muted">Tap the words in order.</span>}
      </div>
      <div className="row" role="group" aria-label="Available words">
        {shuffled.map((index) => {
          const used = order.includes(index);
          return <button key={index} type="button" className="btn word-tile" aria-disabled={used}
            onClick={() => { if (!used) changeOrder([...order, index]); }}>{words[index]}</button>;
        })}
      </div>
      <div className="row">
        <button type="button" className="btn sm ghost" disabled={!order.length} onClick={() => changeOrder(order.slice(0, -1))}>Undo last word</button>
        <button type="button" className="btn sm ghost" disabled={!order.length} onClick={() => changeOrder([])}>Clear</button>
        <button type="button" className="btn primary" disabled={order.length !== words.length} onClick={() => {
          if (!order.every((index, i) => words[index] === words[i])) {
            chime('retry');
            setFailedChecks((count) => count + 1);
            onWrong?.(order);
            return;
          }
          chime('correct');
          onSolved(words.join(' '));
        }}>Check order</button>
      </div>
      {failedChecks > 0 && <AnswerFeedback key={failedChecks} tone="retry">Try a different order.</AnswerFeedback>}
    </div>
  );
}
