import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReadingMaterial } from '../content/types';
import { reveal } from '../lib/motion';
import { speak, stopSpeaking } from '../lib/speech';
import { CodeView } from './CodeView';
import { Icon, toast } from './ui';

export function ReadingReference({ material, initiallyOpen = false }: { material: ReadingMaterial; initiallyOpen?: boolean }) {
  const [open, setOpen] = useState(initiallyOpen);
  const [playing, setPlaying] = useState(false);
  const id = useId();

  return (
    <section className="reference">
      <button
        type="button"
        className="reference-toggle"
        aria-controls={id}
        aria-expanded={open}
        onClick={() => {
          if (open && playing) stopSpeaking();
          setOpen(!open);
        }}
      >
        <span className="reference-icon"><Icon name="notebook" /></span>
        <span className="grow">
          <span className="reference-label">Reference material</span>
          <strong>{material.title}</strong>
        </span>
        <motion.span className="reference-chevron" animate={{ rotate: open ? 90 : 0 }} aria-hidden="true">
          <Icon name="chevron" size={16} />
        </motion.span>
      </button>
      <div id={id} inert={!open}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div key="reference" variants={reveal} initial="hidden" animate="show" exit="exit" className="reference-reveal">
              <div className="reference-body">
                <div className="reading">
                  {material.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
                </div>
                {material.code && <CodeView sample={material.code} />}
                <button className="btn sm" type="button" onClick={() => {
                  if (playing) {
                    stopSpeaking();
                    return;
                  }
                  speak(material.paragraphs, {
                    onPending: () => setPlaying(true),
                    onIndex: () => setPlaying(true),
                    onEnd: () => setPlaying(false),
                    onError: () => toast('Voice unavailable. Try another voice in Settings.'),
                  });
                }}>
                  <Icon name={playing ? 'stop' : 'speaker'} /> {playing ? 'Stop' : 'Listen to reference'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
