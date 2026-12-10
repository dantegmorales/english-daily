import { useEffect, useState } from 'react';
import { ClaudeReview } from '../../components/ClaudeReview';
import { PracticeButton } from '../../components/practice-ui';
import { SpeechAnswerField } from '../../components/SpeechAnswerField';
import { Icon, toast } from '../../components/ui';
import { MAX_REVIEW_PROMPT, MAX_REVIEW_TEXT } from '../../lib/claudeReview';
import { chime, speak, stopSpeaking } from '../../lib/speech';


export function SpeakingPractice({ question, task, answer, onChange, session, seconds: practiceSeconds = 30 }: {
  question: string;
  seconds?: number;
  task: string;
  answer: string;
  onChange: (value: string) => void;
  session: number;
}) {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(practiceSeconds);
  const [finished, setFinished] = useState(false);
  const running = deadline !== null;

  useEffect(() => {
    if (deadline === null) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) {
        setDeadline(null);
        setFinished(true);
        chime('soft');
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [deadline]);

  function toggleTimer() {
    if (running) {
      setDeadline(null);
      return;
    }
    stopSpeaking();
    const duration = finished ? practiceSeconds : seconds;
    setFinished(false);
    setSeconds(duration);
    setDeadline(Date.now() + duration * 1000);
  }

  return (
    <div className="stack-lg">
      <div className="stack">
        <p className="study-question">{question}</p>
        <div className="row">
          <PracticeButton className="sm" onClick={() => speak(question, { onError: () => toast('Voice unavailable. Try another English voice in Settings.') })}>
            <Icon name="speaker" /> Listen to task
          </PracticeButton>
          <PracticeButton className="ghost sm" onClick={toggleTimer}>
            <Icon name={running ? 'pause' : 'play'} /> {running ? 'Pause timer' : seconds < practiceSeconds && !finished ? 'Resume timer' : `Start ${practiceSeconds}-second timer`}
          </PracticeButton>
          {(running || seconds < practiceSeconds) && !finished && (
            <><span className="num" role="timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>
              <PracticeButton className="ghost sm" onClick={() => { setDeadline(null); setFinished(true); }}>Finish timer</PracticeButton></>
          )}
        </div>
      </div>
      <SpeechAnswerField label="Your answer in English" value={answer} onChange={onChange} maxLength={MAX_REVIEW_TEXT}
        placeholder="Dictate or type what you would say…" />
      <ClaudeReview request={{ kind: 'speaking', text: answer, prompt: task.slice(0, MAX_REVIEW_PROMPT) }} session={session} />
    </div>
  );
}
