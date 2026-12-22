import { useMemo, type ReactNode } from 'react';
import { Icon } from '../../components/ui';
import { usesTerm, wordCount } from '../../lib/text';
import { checkWriting } from '../../lib/writingCheck';
import { useScratch } from './types';

function Line({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start', color: ok ? 'var(--good)' : undefined }}>
      <span style={{ paddingTop: 3 }}><Icon name={ok ? 'check' : 'info'} size={15} /></span>
      <span>{children}</span>
    </li>
  );
}

/** Checks a text at once, without AI: the length, the words of the lesson, and typical mistakes. The notes go away while the learner corrects them. */
export function WritingCheck({ step, text, target, terms }: { step: number; text: string; target: number; terms: string[] }) {
  const [checked, setChecked] = useScratch(step, 'checked', false);
  const notes = useMemo(() => (checked ? checkWriting(text) : []), [checked, text]);
  const words = wordCount(text);
  const used = terms.filter((term) => usesTerm(term, text)).length;
  const enough = Math.min(2, terms.length);
  return (
    <section className="panel tight" aria-label="Quick check">
      <div className="spread">
        <div>
          <h2 style={{ fontSize: 21 }}>Quick check</h2>
          <p className="small muted">It finds typical mistakes at once, without AI.</p>
        </div>
        {/* The button stays after the check: if it went away, the focus would fall to the page and the next Enter would end the block. */}
        <button className="btn sm" disabled={!words && !checked} aria-expanded={checked} onClick={() => setChecked(!checked)}>{checked ? 'Hide the check' : 'Check my text'}</button>
      </div>
      {/* This region is always on the page, so a screen reader reads the result when it comes. */}
      <div aria-live="polite">
        {checked && <div className="stack" style={{ marginTop: 'var(--space-4)' }}>
          <ul className="stack small" style={{ gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
            <Line ok={words >= target}>{words} words (aim for {target} or more)</Line>
            {terms.length > 0 && <Line ok={used >= enough}>{used} of {terms.length} words of this lesson (use {enough} or more)</Line>}
            <Line ok={!notes.length}>{notes.length ? `${notes.length} thing${notes.length === 1 ? '' : 's'} to correct` : 'No typical mistakes'}</Line>
          </ul>
          {notes.map((note) => (
            <div className="inset" key={`${note.at}:${note.why}`}>
              <p><s style={{ color: 'var(--bad)' }}>{note.wrong}</s>{note.right && <> → <strong>{note.right}</strong></>}</p>
              <p className="small muted">{note.why}</p>
            </div>
          ))}
          <p className="help">Correct your text and this list changes. It does not know every mistake: for a score and a full correction, use the feedback below.</p>
        </div>}
      </div>
    </section>
  );
}
