import { SESSIONS } from '../content';
import { partDone } from '../lib/plan';
import { evalPacket, mockPrompt, speakPrompt } from '../lib/prompts';
import { setState, useStore, type AppState, type ScoreKey } from '../lib/storage';
import { CoachPromptLink, FeedbackImport } from './CoachFeedback';

export const SCORE_LABEL: Record<ScoreKey, string> = {
  recall: 'Recall',
  mc: 'Reading questions',
  errors: 'Spot the error',
  gaps: 'Fill the gap',
  dictation: 'Dictation',
  order: 'Word order',
  mixed: 'Mixed practice',
  placement: 'Placement test',
};

function setCoachScore(n: number, key: 'speakScore' | 'writeScore', value: number) {
  setState((state) => {
    if (!state.records[n]) return state;
    // A paused Part 2 saves its own copy of the record, so update it too.
    const sync = (d: AppState['active']) => (d && d.n === n && !d.practice ? { ...d, rec: { ...d.rec, [key]: value } } : d);
    return { ...state, records: { ...state.records, [n]: { ...state.records[n], [key]: value } }, active: sync(state.active), pausedSession: sync(state.pausedSession) };
  });
}

/** What is saved about a session: the scores, the feedback of the coach and the text of the learner. */
export function SessionResults({ n }: { n: number }) {
  const rec = useStore((state) => state.records[n]);
  const s = SESSIONS[n];
  const part1 = partDone(rec, 'desk');
  const part2 = partDone(rec, 'call');
  if (!rec || !part1) return null;
  const scores = (Object.keys(SCORE_LABEL) as ScoreKey[]).filter((key) => rec.score[key]);
  const spoke = part2 && !!(s.speak || s.mock);

  return (
    <>
      {scores.length > 0 && (
        <table className="data">
          <tbody>
            {scores.map((key) => {
              const [correct, total] = rec.score[key]!;
              return (
                <tr key={key}>
                  <td className="muted">{SCORE_LABEL[key]}</td>
                  <td className="num">{key === 'dictation' || key === 'order' ? `${Math.round((correct / Math.max(1, total)) * 100)}%` : `${correct} / ${total}`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {(spoke || s.write) && (
        <details className="coach-details plan-feedback">
          <summary>English Coach feedback</summary>
          <div className="stack">
            {spoke && <FeedbackImport target={{ n, kind: 'speaking' }} entry={rec.coachFeedback?.speaking} score={rec.speakScore}
              onScore={(value) => setCoachScore(n, 'speakScore', value)} />}
            {s.write && <FeedbackImport target={{ n, kind: 'writing' }} entry={rec.coachFeedback?.writing} score={rec.writeScore}
              onScore={(value) => setCoachScore(n, 'writeScore', value)} />}
          </div>
        </details>
      )}

      {rec.writing && (
        <div className="inset">
          <p className="small faint" style={{ marginBottom: 4 }}>What you wrote</p>
          <p style={{ fontFamily: 'var(--font-read)', fontSize: 16.5, whiteSpace: 'pre-wrap' }}>{rec.writing}</p>
        </div>
      )}
    </>
  );
}

/** Links that take a session to ChatGPT: the conversation, the interview, and the text if there is one. */
export function CoachLinks({ n }: { n: number }) {
  const rec = useStore((state) => state.records[n]);
  const s = SESSIONS[n];
  const answers = s.questions.filter((q) => q.kind === 'open').map((q) => ({ q: q.prompt, a: rec?.open?.[q.id] ?? '' }));
  return (
    <>
      {s.speak && <CoachPromptLink prompt={speakPrompt(s)} label="Copy speaking & open coach" className="btn sm" />}
      {s.mock && <CoachPromptLink prompt={mockPrompt(s)} label="Copy interview & open coach" className="btn sm" />}
      {partDone(rec, 'desk') && rec.writing && <CoachPromptLink prompt={evalPacket(s, answers, rec.writing)} label="Copy writing & open coach" className="btn sm" />}
    </>
  );
}
