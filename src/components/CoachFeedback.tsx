import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { copyText } from '../lib/clipboard';
import { importCoachFeedback, type FeedbackTarget } from '../lib/feedback';
import { keepsResult } from '../lib/plan';
import { press, reveal } from '../lib/motion';
import { CHATGPT_URL, chatgptLaunch, getCoachProjectUrl } from '../lib/prompts';
import { chime } from '../lib/speech';
import { useStore, type CoachFeedback as SavedFeedback } from '../lib/storage';
import { CopyButton, Icon, Scale, toast } from './ui';

export function CoachPromptLink({ prompt, label = 'Copy prompt & open English Coach', className = 'btn primary', prefill = false }: {
  prompt: string; label?: string; className?: string; prefill?: boolean;
}) {
  const projectUrl = useStore((s) => s.settings.coachProjectUrl);
  const launch = chatgptLaunch(prompt, projectUrl);
  const prefilled = prefill && launch.prefilled;
  return (
    <motion.a className={className} href={prefilled ? launch.url : getCoachProjectUrl(projectUrl) ?? CHATGPT_URL} target="_blank" rel="noreferrer" {...press}
      onClick={() => {
        void copyText(prompt).then((copied) => {
          if (copied) chime('saved');
          toast(prefilled
            ? 'ChatGPT opens with your prompt. If the message box is empty, paste it (⌘V).'
            : copied ? 'Prompt copied. Paste it into English Coach (⌘V).' : 'Could not copy. Use the separate Copy prompt button.');
        });
      }}
    >
      <Icon name="external" /> {label}
    </motion.a>
  );
}

interface FeedbackImportProps {
  target: FeedbackTarget;
  entry?: SavedFeedback;
  score?: number;
  initialText?: string;
  onScore: (score: number) => void;
}

export function FeedbackImport({ target, entry, score, initialText = '', onScore }: FeedbackImportProps) {
  const [draft, setDraft] = useState(initialText);
  const [error, setError] = useState(false);
  // In a repeat of a finished session the score and the corrections are shown, but not saved.
  const repeat = useStore((st) => target.step !== undefined && !!st.active && !keepsResult(st, st.active));
  const importText = (value: string) => {
    if (importCoachFeedback(value, target)) {
      setDraft('');
      setError(false);
      chime('saved');
      return;
    }
    setDraft(value);
    setError(true);
  };

  return (
    <div className="feedback-import stack">
      <div>
        <h3>Import {target.kind} feedback</h3>
        <p className="small muted">{repeat ? 'Paste the full reply to see the score and the corrections. This repeat does not save them.' : 'Paste the full reply. The score and corrections are saved as soon as you paste.'}</p>
      </div>
      <label className="field">
        <span>Feedback from English Coach</span>
        <textarea
          value={draft}
          placeholder={'SCORE: 4/5\n❌ I am agree → ✅ I agree'}
          onChange={(event) => {
            setDraft(event.target.value);
            setError(false);
          }}
          onPaste={(event) => {
            const value = event.clipboardData.getData('text/plain');
            if (!value.trim()) return;
            event.preventDefault();
            importText(value);
          }}
        />
      </label>
      <div className="row">
        {draft.trim() && <motion.button className="btn sm" {...press} onClick={() => importText(draft)}>Import feedback</motion.button>}
        <details className="manual-score">
          <summary>Enter a score manually{score !== undefined ? ` · ${score}/5` : ''}</summary>
          <Scale label={`${target.kind} score`} value={score} onChange={onScore} />
        </details>
      </div>
      <div aria-live="polite">
        <AnimatePresence initial={false} mode="wait">
          {error ? (
            <motion.p key="error" className="feedback no" variants={reveal} initial="hidden" animate="show" exit="exit">
              Couldn’t find a score or corrections. Look for SCORE: 4/5 or lines in the ❌ → ✅ format.
            </motion.p>
          ) : entry ? (
            <motion.div key="saved" className="feedback ok coach-result" variants={reveal} initial="hidden" animate="show" exit="exit">
              <span className="row"><Icon name="check" /> <strong>{repeat ? 'Feedback read' : 'Feedback saved'}</strong></span>
              <span>{[score === undefined ? undefined : `Score ${score}/5`, repeat ? 'not saved: this is a repeat' : `${entry.cardCount} review card${entry.cardCount === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      {entry && <details className="coach-details">
        <summary>{repeat ? 'View the feedback' : 'View saved feedback'}</summary>
        <p className="coach-transcript">{entry.text}</p>
      </details>}
    </div>
  );
}

export function CoachPromptDetails({ prompt, summary = 'View prompt or copy it separately' }: { prompt: string; summary?: string }) {
  return (
    <details className="coach-details">
      <summary>{summary}</summary>
      <div className="stack">
        <pre className="prompt-box">{prompt}</pre>
        <CopyButton text={prompt} done="Prompt copied. Paste it into English Coach." className="btn sm" />
      </div>
    </details>
  );
}
