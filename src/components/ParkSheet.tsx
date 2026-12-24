import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { dur, ease, spring } from '../lib/motion';
import { setState, uid } from '../lib/storage';
import { chime } from '../lib/speech';
import { toast, Icon } from './ui';

const WHEN = ['After this session', 'Tomorrow', 'This weekend'];

/**
 * "Park a thought": write down the idea that is pulling you away, plus when you
 * will deal with it. Making a plan is what quiets the thought
 * (Masicampo & Baumeister, 2011).
 */
export function ParkSheet({ session, onClose }: { session?: number; onClose: () => void }) {
  const [text, setText] = useState('');
  const [when, setWhen] = useState(WHEN[0]);
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => ref.current?.focus(), []);

  const save = () => {
    if (!text.trim()) return onClose();
    setState((s) => ({
      ...s,
      parked: [...s.parked, { id: uid(), text: text.trim(), when, created: new Date().toISOString(), done: false, session }],
    }));
    chime('saved');
    toast('Parked. Back to English');
    onClose();
  };

  return (
    <motion.div
      className="scrim"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: dur.fast, ease } }}
      exit={{ opacity: 0, transition: { duration: dur.fast, ease } }}
    >
      <motion.div
        className="sheet stack"
        style={{ animation: 'none' }}
        initial={{ opacity: 0, y: -10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1, transition: spring }}
        exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.12, ease } }}
        role="dialog"
        tabIndex={-1}
        aria-modal="true"
        aria-labelledby="park-title"
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Escape') onClose();
          if (e.key === 'Enter' && e.target === ref.current && !e.nativeEvent.isComposing && (e.metaKey || !e.shiftKey)) {
            e.preventDefault();
            save();
          }
        }}
      >
        <div className="spread">
          <h3 id="park-title">Park a thought</h3>
          <button className="btn ghost sm" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <p className="help">Write the idea that distracts you. Choose when you will deal with it. Then your mind can let it go.</p>
        <textarea ref={ref} aria-label="Thought to park" value={text} onChange={(e) => setText(e.target.value)} placeholder="Reply to Luis about the deploy, look up that keyboard…" style={{ minHeight: 84 }} />
        <div className="row">
          <span className="small muted">I'll deal with it</span>
          <div className="seg">
            {WHEN.map((w) => (
              <button key={w} aria-pressed={when === w} onClick={() => setWhen(w)}>
                {w.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <span className="hint">Esc to cancel</span>
          <button className="btn primary" onClick={save}>
            Park it <span className="kbd">⏎</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
