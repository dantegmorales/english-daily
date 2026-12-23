import { useState } from 'react';
import { SESSIONS, TOPICS, sessionName, topicOf, unitName } from '../content';
import type { TopicId } from '../content';
import { lastTopic, nextLesson, openLesson } from '../lib/library';
import { libraryLessonToday, sessionDoneToday, sessionMinutes } from '../lib/plan';
import { libraryTopic, openLibrary } from '../lib/route';
import { sessionDraft } from '../lib/session';
import { useStore } from '../lib/storage';
import { startPractice } from './startPractice';
import { Icon } from './ui';

/** The session of the day can be the one of the plan (planN, in the card above) or a lesson of the library. */
export function DailyChoice({ planN }: { planN: number }) {
  const st = useStore((s) => s);
  const [picked, setPicked] = useState<TopicId>();
  if (sessionDoneToday(st)) return null;

  const plan = sessionName(planN);
  const done = libraryLessonToday(st);
  if (done) {
    return (
      <section className="panel stack" aria-label="Session of the day">
        <div>
          <h2>Your session of the day is done</h2>
          <p>You finished “{SESSIONS[done.n].title}” from the Library.</p>
          <p className="help">{plan} of your plan waits for your next study day. You can still do it today if you want.</p>
        </div>
      </section>
    );
  }

  const topic = picked ?? openLesson(st)?.topic ?? libraryTopic() ?? lastTopic(st) ?? TOPICS[0].id;
  const lesson = nextLesson(st, topic);
  const start = lesson && lesson.n === openLesson(st)?.n ? 'Continue' : 'Start';
  return (
    <section className="panel stack" aria-label="Choose your session of the day">
      <div>
        <h2>Plan or Library: you choose</h2>
        <p className="help">
          Do the session above, or do one lesson from the Library. Both count as your session of the day. If you choose the Library, {plan} waits for your next study day{sessionDraft(st) ? ' and your answers there stay saved' : ''}.
        </p>
      </div>
      <label className="field">
        <span>Library topic</span>
        <select value={topic} onChange={(e) => setPicked(e.target.value as TopicId)}>
          {TOPICS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
      {lesson ? (
        <div className="list">
          <div className="list-row">
            <div className="grow">
              <strong>{lesson.title}</strong>
              <p className="small muted">{unitName(topic, lesson.unit!)} · about {sessionMinutes(lesson.n)} min</p>
            </div>
            <button className="btn sm" aria-label={`${start}: ${lesson.title}`} onClick={() => void startPractice(lesson.n)}><Icon name="play" /> {start}</button>
          </div>
        </div>
      ) : <p className="muted">You finished all the lessons in {topicOf(topic).name}. Choose another topic.</p>}
      <button className="btn ghost sm" onClick={() => openLibrary(topic)}>See all the lessons in the Library <Icon name="chevron" /></button>
    </section>
  );
}
