import { useMemo, useState } from 'react';
import { SESSIONS } from '../content';
import { sessionDraft } from '../lib/session';
import { useStore } from '../lib/storage';
import { weakPoints, type WeakPoint } from '../lib/weakPoints';
import { startPractice } from './startPractice';
import { Icon } from './ui';

const FIRST = 6;

function Point({ point, most }: { point: WeakPoint; most: number }) {
  const open = useStore((state) => sessionDraft(state, true)?.n === point.lesson);
  const start = open ? 'Continue' : point.lessonDone ? 'Practice again' : 'Start lesson';
  const title = SESSIONS[point.lesson].title;
  return (
    <li className="list-row" style={{ flexWrap: 'wrap', rowGap: 8 }}>
      <div className="grow" style={{ flexBasis: 220 }}>
        <strong>{point.name}</strong>
        <p className="small muted">
          {point.mistakes} mistake{point.mistakes === 1 ? '' : 's'} in {point.answers} answer{point.answers === 1 ? '' : 's'}
          {title !== point.name && ` · Lesson: ${title}`}
        </p>
        {point.lessonDone && <p className="small" style={{ color: 'var(--good)' }}>Lesson done after these mistakes</p>}
        <div className="deckbar" aria-hidden="true" style={{ height: 6, marginTop: 6, maxWidth: 360 }}>
          <div style={{ background: 'var(--series-1)', width: `${(point.mistakes / most) * 100}%` }} />
        </div>
      </div>
      <button className="btn sm" aria-label={`${start}: ${title}`} onClick={() => void startPractice(point.lesson)}>
        <Icon name="play" /> {start}
      </button>
    </li>
  );
}

/** The points of grammar with the most mistakes, each with the lesson that explains it. */
export function WeakPoints() {
  const state = useStore((s) => s);
  const points = useMemo(() => weakPoints(state), [state]);
  const [all, setAll] = useState(false);
  const most = Math.max(1, ...points.map((point) => point.mistakes));
  return (
    <section className="panel stack" aria-label="Where you make mistakes">
      <h2>Where you make mistakes</h2>
      {points.length ? <>
        <p className="help">The grammar that needs the most work comes first. This counts your saved answers in grammar exercises, not questions about a text or new words.</p>
        <ul className="list" id="weak-points" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {(all ? points : points.slice(0, FIRST)).map((point) => <Point key={point.id} point={point} most={most} />)}
        </ul>
        {points.length > FIRST && (
          <div>
            <button className="btn sm ghost" aria-expanded={all} aria-controls="weak-points" onClick={() => setAll(!all)}>
              {all ? 'Show less' : `Show all ${points.length}`}
            </button>
          </div>
        )}
      </> : (
        <p className="muted">No grammar mistakes yet. When you miss a grammar exercise, its topic shows here with a lesson that explains it.</p>
      )}
    </section>
  );
}
