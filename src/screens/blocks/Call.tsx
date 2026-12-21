import { finishLabel } from '../../lib/plan';
import type { BlockProps } from './types';
import { Foot } from './Blocks';
import { FeedbackImport } from '../../components/CoachFeedback';
import { PracticeTextarea } from '../../components/practice-ui';

/* ======================= Prepare the call (end of Part 1) ======================= */
export function Prep({ s, n, step, rec, update, done }: BlockProps) {
  const sp = s.speak;
  const briefing = rec.briefing ?? '';
  return (
    <div className="stack-lg">
      <div className="stack">
        <p className="help">Part 2 is a call with ChatGPT. Read the situation and write a few ideas for what you will say. No microphone needed.</p>
        {sp ? (
          <>
            <p style={{ fontSize: 19, fontFamily: 'var(--font-read)', lineHeight: 1.5 }}>{sp.situation}</p>
            <dl className="scenario small">
              <dt>You</dt><dd>{sp.userRole}</dd>
              <dt>AI</dt><dd>{sp.aiRole}</dd>
              <dt>Goal</dt><dd>{sp.goal}</dd>
            </dl>
          </>
        ) : (
          <p style={{ fontSize: 19, fontFamily: 'var(--font-read)', lineHeight: 1.5 }}>{s.talk ?? s.title}</p>
        )}
      </div>
      {s.vocab.length > 0 && (
        <div className="chips" aria-label="Words to use">
          {s.vocab.map((v) => <span className="chip" key={v.id}>{v.term}</span>)}
        </div>
      )}
      <label className="field">
        <span>Your plan for the call (optional)</span>
        <PracticeTextarea
          rows={4}
          value={briefing}
          onChange={(event) => update((record) => ({ ...record, briefing: event.target.value }))}
          placeholder="1. My answer…  2. An example…  3. A question for the other person…"
          style={{ minHeight: 110 }}
        />
      </label>
      <p className="help">You will see these notes in Part 2. You can also finish Part 1 now and do the call later.</p>
      <Foot onNext={done} label={finishLabel(n, step)} />
    </div>
  );
}

/* ======================= Call feedback (end of Part 2) ======================= */
export function Feedback({ n, step, rec, update, done }: BlockProps) {
  return (
    <div className="stack-lg">
      <div className="stack">
        <p style={{ fontSize: 19, fontFamily: 'var(--font-read)', lineHeight: 1.5 }}>Paste the feedback from your ChatGPT call.</p>
        <p className="help">Say “feedback” in ChatGPT when you finish. Then copy the reply and paste it here. The score is saved and the ❌ → ✅ lines become review cards for your next Desk part.</p>
      </div>
      <section className="panel stack coach-panel">
        <FeedbackImport
          target={{ n, step, kind: 'speaking' }}
          entry={rec.coachFeedback?.speaking}
          score={rec.speakScore}
          onScore={(value) => update((record) => ({ ...record, speakScore: value }))}
        />
        <p className="small muted">No feedback yet? Skip this block. You can also paste it later from Plan.</p>
      </section>
      <Foot onNext={done} label={finishLabel(n, step)} />
    </div>
  );
}
