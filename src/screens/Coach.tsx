import { setState, useStore } from '../lib/storage';
import { currentSession } from '../lib/plan';
import { EXTRA_PROMPTS, weekVocab } from '../lib/prompts';
import { CoachSetup } from './CoachSetup';
import { motion } from 'motion/react';
import { CopyButton } from '../components/ui';
import { stagger, fadeUp } from '../lib/motion';

export function Coach() {
  const st = useStore((s) => s);
  const n = currentSession(st);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>ChatGPT coach</h1>
        <p className="help">
          The ChatGPT coach needs no API and no server, so you do not pay for API tokens. Your ChatGPT Plus checks your English inside a Project. You give it the instructions one time. Each day, you paste the prompt from the app. Review with Claude is a separate, optional button inside the app. It needs the local server and an Anthropic API key.
        </p>
      </div>

      <div className="panel stack-lg">
        <h2>Set up once</h2>
        <CoachSetup />
        <label className="row" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={!!st.coachReady} onChange={(e) => setState((s) => ({ ...s, coachReady: e.target.checked }))} />
          <span>My English Coach project is ready</span>
        </label>
      </div>

      <div className="panel stack">
        <h2>How the loop works</h2>
        <p className="help">Each session completes the cycle: practice → correction → review.</p>
        <motion.ol className="steps" variants={stagger(0.06)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.08 }}>
          <motion.li variants={fadeUp}>Copy the exercise prompt and open your English Coach project with one button.</motion.li>
          <motion.li variants={fadeUp}>Paste it in a chat in the project, then talk in voice mode or send your text.</motion.li>
          <motion.li variants={fadeUp}>You say “feedback” when you finish.</motion.li>
          <motion.li variants={fadeUp}>ChatGPT answers with a SCORE and lines like ❌ what you said → ✅ better version.</motion.li>
          <motion.li variants={fadeUp}>Paste the entire reply in the exercise. English Daily saves the score and adds the corrections to Recall.</motion.li>
        </motion.ol>
      </div>

      <div className="panel stack">
        <h2>Extra prompts</h2>
        <p className="help">Use these when you have extra time or want more practice.</p>
        <div className="list">
          {EXTRA_PROMPTS.map((p) => {
            const text = p.text.includes('{{WORDS}}') ? p.text.replace('{{WORDS}}', weekVocab(n)) : p.text;
            return (
              <div className="list-row" key={p.title}>
                <div className="grow">
                  <b>{p.title}</b>
                  <p className="help">{p.help}</p>
                </div>
                <CopyButton text={text} className="btn sm" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
