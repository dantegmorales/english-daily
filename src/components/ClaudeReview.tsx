import { useEffect, useRef, useState } from 'react';
import { MAX_REVIEW_TEXT, type NaturalPhrasing, type RetellAnalysis, type ReviewCorrection, type ReviewRequest, type ReviewResult, type WritingAnalysis } from '../lib/claudeReview';
import { fixToCard, hasCard } from '../lib/srs';
import { setState, useStore } from '../lib/storage';
import { speak } from '../lib/speech';
import { PracticeButton, PracticeCard, PracticeInput } from './practice-ui';
import { SpeechAnswerField } from './SpeechAnswerField';
import { Icon, toast } from './ui';

function Correction({ item, session, speaking }: { item: ReviewCorrection; session: number; speaking: boolean }) {
  const [revealed, setRevealed] = useState(false);
  const [retry, setRetry] = useState('');
  const [spoken, setSpoken] = useState(false);

  return (
    <PracticeCard className="inset stack coach-correction" aria-label="Coach feedback">
      <p><strong>{speaking ? 'Your first try' : 'You wrote'}</strong> · {item.original}</p>
      <p className="coach-hint"><Icon name="info" size={17} /><span><strong>Hint</strong> · {item.hint}</span></p>
      {speaking ? (
        <SpeechAnswerField label="Rephrase this part" value={retry} onChange={setRetry} maxLength={MAX_REVIEW_TEXT}
          placeholder="Say it again or type your new version…" />
      ) : (
        <label className="field">
          <span>Try writing it again</span>
          <PracticeInput value={retry} onChange={(event) => setRetry(event.target.value)} placeholder="Rewrite this part…" />
        </label>
      )}
      {revealed ? (
        <div className="stack" aria-live="polite">
          <p><strong>{speaking ? 'Model phrasing' : 'Correction'}</strong> · {item.correction}</p>
          <div className="row">
            {speaking && <PracticeButton className="sm" onClick={() => speak(item.correction)}><Icon name="speaker" /> Listen to model</PracticeButton>}
            <SaveToRecall wrong={item.original} right={item.correction} session={session} />
          </div>
        </div>
      ) : (
        <div className="row">
          <PracticeButton className="sm" disabled={speaking && !retry.trim() && !spoken} onClick={() => setRevealed(true)}>
            {speaking ? 'Show model phrasing' : 'Show correction'}
          </PracticeButton>
          {speaking && !retry.trim() && !spoken && (
            <PracticeButton className="ghost sm" onClick={() => setSpoken(true)}>I retried aloud</PracticeButton>
          )}
        </div>
      )}
    </PracticeCard>
  );
}

function SaveToRecall({ wrong, right, session }: { wrong: string; right: string; session: number }) {
  const card = fixToCard(wrong, right, session);
  const saved = useStore((state) => hasCard(state.cards, card));
  return (
    <PracticeButton className="sm" disabled={saved} onClick={() => {
      setState((state) => hasCard(state.cards, card) ? state : { ...state, cards: { ...state.cards, [card.id]: card } });
      toast('Added to Recall');
    }}>
      {saved ? 'Saved to Recall' : 'Save to Recall'}
    </PracticeButton>
  );
}

function Natural({ item, session }: { item: NaturalPhrasing; session: number }) {
  return (
    <div className="inset stack">
      <p><span className="muted">You wrote</span> · {item.original}</p>
      <p><strong>More natural</strong> · {item.better}</p>
      {item.why && <p className="small muted">{item.why}</p>}
      <div className="row"><SaveToRecall wrong={item.original} right={item.better} session={session} /></div>
    </div>
  );
}

function Analysis({ analysis, session }: { analysis: WritingAnalysis; session: number }) {
  const [showUpgrade, setShowUpgrade] = useState(false);
  return (
    <div className="stack" aria-label="Writing analysis">
      {analysis.works && <p className="feedback ok"><strong>What works</strong> · {analysis.works}</p>}
      {analysis.task && <p><strong>The task</strong> · {analysis.task}</p>}
      {analysis.structure.length > 0 && (
        <PracticeCard className="inset stack" aria-label="Structure tips">
          <p><strong>Structure and ideas</strong></p>
          <ul className="stack" style={{ margin: 0, paddingLeft: 20 }}>
            {analysis.structure.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </PracticeCard>
      )}
      {analysis.natural.length > 0 && (
        <div className="stack">
          <p><strong>Sound more natural</strong></p>
          {analysis.natural.map((item) => <Natural key={item.original} item={item} session={session} />)}
        </div>
      )}
      {analysis.upgrade && (showUpgrade ? (
        <div className="inset stack" aria-live="polite">
          <p className="small faint">A stronger version of your text</p>
          <p style={{ fontFamily: 'var(--font-read)', fontSize: 17, whiteSpace: 'pre-wrap' }}>{analysis.upgrade}</p>
          <p className="small muted">Compare it with yours: look at the first sentence, the linking words and the ending.</p>
        </div>
      ) : (
        <div className="row">
          <PracticeButton className="sm ghost" onClick={() => setShowUpgrade(true)}>Show a stronger version</PracticeButton>
          <span className="small muted">Try the tips first, then compare.</span>
        </div>
      ))}
    </div>
  );
}

function RetellView({ retell }: { retell: RetellAnalysis }) {
  const [showModel, setShowModel] = useState(false);
  return (
    <div className="stack" aria-label="Retell feedback">
      {retell.covered.length > 0 && (
        <PracticeCard className="inset stack" aria-label="Ideas you included">
          <p><strong>Ideas you included</strong></p>
          <ul className="stack" style={{ margin: 0, paddingLeft: 20 }}>{retell.covered.map((idea) => <li key={idea}>{idea}</li>)}</ul>
        </PracticeCard>
      )}
      {retell.missing.length > 0 ? (
        <PracticeCard className="inset stack" aria-label="Ideas to add next time">
          <p><strong>Add next time</strong></p>
          <ul className="stack" style={{ margin: 0, paddingLeft: 20 }}>{retell.missing.map((idea) => <li key={idea}>{idea}</li>)}</ul>
        </PracticeCard>
      ) : <p className="feedback ok">You included all the main ideas.</p>}
      {retell.fluency && <p><strong>Your rounds</strong> · {retell.fluency}</p>}
      {retell.model && (showModel ? (
        <div className="inset stack" aria-live="polite">
          <p className="small faint">A short model retell</p>
          <p style={{ fontFamily: 'var(--font-read)', fontSize: 17 }}>{retell.model}</p>
          <div className="row">
            <PracticeButton className="sm" onClick={() => speak(retell.model)}><Icon name="speaker" /> Listen</PracticeButton>
            <span className="small muted">Listen, then say it once in your own words.</span>
          </div>
        </div>
      ) : (
        <div className="row"><PracticeButton className="sm ghost" onClick={() => setShowModel(true)}>Show a model retell</PracticeButton></div>
      ))}
    </div>
  );
}

export function ClaudeReview({ request, session, selection = false }: {
  request: ReviewRequest;
  session: number;
  selection?: boolean;
}) {
  const [result, setResult] = useState<{ draft: string; review: ReviewResult }>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const retell = request.kind === 'retell';
  const speaking = request.kind === 'speaking' || retell;
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  if (window.location.protocol === 'file:') {
    return request.kind === 'journal' || speaking ? (
      <p className="small muted">
        To review with Claude, run <code>pnpm run dev</code> and open <a href="http://localhost:3000">English Daily on localhost</a>.
      </p>
    ) : null;
  }

  const draft = request.text.trim();
  const tooLong = draft.length > MAX_REVIEW_TEXT;
  const review = async () => {
    if (pending.current || !draft || tooLong) return;
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setError('');
    setResult(undefined);
    try {
      const response = await fetch('/api/coach/review', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...request, text: draft }),
        signal: controller.signal,
      });
      if (!response.headers.get('content-type')?.includes('application/json')) {
        throw new Error('The Claude review server is unavailable.');
      }
      const data = await response.json();
      if (!response.ok) {
        throw new Error(typeof data.message === 'string' ? data.message : 'Could not review your draft. Try again.');
      }
      setResult({ draft, review: data as ReviewResult });
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(failure instanceof Error && !(failure instanceof TypeError) ? failure.message : 'Could not reach the local review server.');
      }
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  const alreadyReviewed = result?.draft === draft;

  return (
    <div className="stack">
      <div className="row">
        <PracticeButton className="primary" disabled={!draft || tooLong || loading || alreadyReviewed} onClick={() => void review()}>
          {retell ? 'Get retell feedback' : speaking ? 'Get a speaking hint' : 'Review with Claude'}
        </PracticeButton>
        <span className="small muted">
          {request.kind === 'journal'
            ? selection ? 'Sends the selected text to Claude.' : 'Select a passage to review just that part. Otherwise, this sends the whole entry.'
            : retell ? 'Sends your rounds and the text to Claude.' : speaking ? 'Sends your answer and the task to Claude.' : 'Sends your draft and the writing task to Claude.'}
        </span>
      </div>
      {tooLong && <p className="small muted">Choose up to 3,000 characters to review.</p>}
      {loading && <p className="small muted" role="status">{retell ? 'Comparing your rounds with the text…' : speaking ? 'Reviewing your answer…' : 'Analyzing your writing. This can take up to a minute…'}</p>}
      {error && <p className="feedback no" role="alert">{error}</p>}
      {result && (
        <div className="stack" aria-label="Claude review">
          {!alreadyReviewed && <p className="small muted">These hints are for the text you sent.</p>}
          {result.review.retell && <RetellView retell={result.review.retell} />}
          {result.review.analysis && <Analysis analysis={result.review.analysis} session={session} />}
          {(result.review.analysis || result.review.retell) && result.review.corrections.length > 0 && <p><strong>Fix</strong></p>}
          {result.review.unchecked && <p className="small muted" role="status">Claude sent a correction, but it does not match the text you sent. The app does not show it.</p>}
          {result.review.corrections.length === 0
            ? retell || result.review.unchecked ? null : <p className="feedback ok" role="status">{speaking ? 'Claude found no clear issue in your answer.' : 'Claude didn’t flag any errors in the text you sent.'}</p>
            : result.review.corrections.map((item) => <Correction key={item.original} item={item} session={session} speaking={speaking} />)}
        </div>
      )}
    </div>
  );
}
