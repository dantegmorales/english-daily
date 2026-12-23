import { sessionName } from '../content';
import { isSessionDone, sessionMinutes } from '../lib/plan';
import { recommendedLesson } from '../lib/recommend';
import { setState, today, useStore } from '../lib/storage';
import { startPractice } from './startPractice';
import { Icon, toast } from './ui';

/** One lesson of the library for today, and why. It is optional: the session of the day stays the main action. */
export function RecommendedLesson() {
  const state = useStore((s) => s);
  const found = recommendedLesson(state);
  if (!found) return null;
  const { lesson, reason, open } = found;
  const start = open ? 'Continue' : isSessionDone(state.records[lesson.n]) ? 'Practice again' : 'Start';
  const hide = () => {
    if (setState((s) => ({ ...s, recommendationHidden: today() }))) toast('Hidden until tomorrow');
  };
  return (
    <section className="panel stack" aria-label="Recommended lesson">
      <div>
        <h2>Recommended lesson</h2>
        <p className="help">{reason}</p>
      </div>
      <div>
        <strong>{lesson.title}</strong>
        <p className="small muted">{sessionName(lesson.n)} · about {sessionMinutes(lesson.n)} min · optional</p>
      </div>
      <div className="row">
        <button className="btn sm" aria-label={`${start}: ${lesson.title}`} onClick={() => void startPractice(lesson.n)}><Icon name="play" /> {start}</button>
        <button className="btn ghost sm" aria-label="Not now: hide the recommended lesson until tomorrow" onClick={hide}>Not now</button>
      </div>
    </section>
  );
}
