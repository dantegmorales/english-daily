import { useEffect, useId, useRef, useState } from 'react';
import { isAsrError, listenOnce, stopListening } from '../lib/asr';
import { stopSpeaking } from '../lib/speech';
import { PracticeButton, PracticeTextarea } from './practice-ui';
import { Icon } from './ui';

// Short turns work better with browser speech recognition than long monologues.
export const DICTATION_MS = 10_000;

export function SpeechAnswerField({ label, value, onChange, maxLength, placeholder }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  placeholder?: string;
}) {
  const id = useId();
  const pending = useRef<AbortController | null>(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => () => {
    pending.current?.abort();
    pending.current = null;
  }, []);

  async function dictate() {
    if (pending.current) {
      if (!stopListening(pending.current.signal)) pending.current.abort();
      return;
    }
    stopSpeaking();
    const controller = new AbortController();
    pending.current = controller;
    setListening(true);
    setError('');
    const result = await listenOnce({ maxMs: DICTATION_MS, signal: controller.signal });
    if (pending.current !== controller) return;
    pending.current = null;
    setListening(false);
    if (controller.signal.aborted) return;
    if (isAsrError(result) || !result.transcript.trim()) {
      setError('No transcript this time. Try the microphone again or type your answer.');
      return;
    }
    onChange([value.trimEnd(), result.transcript].filter(Boolean).join(' ').slice(0, maxLength));
  }

  return (
    <div className="stack">
      <label className="field" htmlFor={id}>
        <span>{label}</span>
        <PracticeTextarea id={id} rows={3} value={value} maxLength={maxLength} readOnly={listening}
          spellCheck={false} autoComplete="off" placeholder={placeholder}
          onChange={(event) => { setError(''); onChange(event.target.value); }} />
      </label>
      <div className="row">
        <PracticeButton className="sm" onClick={() => void dictate()} aria-pressed={listening}
          disabled={!listening && value.length >= maxLength}>
          <Icon name={listening ? 'stop' : 'mic'} /> {listening ? 'Stop dictation' : 'Dictate'}
        </PracticeButton>
        <span className="small muted" role={listening ? 'status' : undefined}>
          {listening ? 'Listening… say one or two sentences.' : value.trim() ? 'Press Dictate again to add the next sentence.' : 'One or two sentences per turn (up to 10 seconds).'}
        </span>
      </div>
      {error && <p className="small muted" role="status">{error}</p>}
    </div>
  );
}
