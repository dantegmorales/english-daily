import { useEffect, useId, useRef, useState } from 'react';
import { isAsrError, listenOnce, stopListening } from '../lib/asr';
import { stopSpeaking } from '../lib/speech';
import { PracticeButton, PracticeTextarea } from './practice-ui';
import { Icon } from './ui';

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
    const result = await listenOnce({ maxMs: 22_000, signal: controller.signal });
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
        {listening && <span className="small muted" role="status">Listening…</span>}
      </div>
      {error && <p className="small muted" role="status">{error}</p>}
    </div>
  );
}
