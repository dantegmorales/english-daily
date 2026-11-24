import { setState, useStore } from '../lib/storage';
import { nextSession } from '../lib/plan';
import { EXTRA_PROMPTS, weekVocab } from '../lib/prompts';
import { TOTAL_SESSIONS } from '../content';
import { CoachSetup } from './CoachSetup';
import { motion } from 'motion/react';
import { CopyButton } from '../components/ui';
import { stagger, fadeUp } from '../lib/motion';

export function Coach() {
  const st = useStore((s) => s);
  const n = Math.min(nextSession(st), TOTAL_SESSIONS);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>ChatGPT coach</h1>
        <p className="es">
          Sin API, tu ChatGPT Plus hace de evaluador dentro de un Proyecto: le das instrucciones fijas una vez, y cada día pegas el prompt que te da la app. Así no gastas tokens de API ni dependes de un servidor.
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
        <p className="es">Cada sesión cierra el ciclo práctica → corrección → repaso.</p>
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
        <p className="es">Para cuando te sobre tiempo o quieras practicar más allá de la sesión.</p>
        <div className="list">
          {EXTRA_PROMPTS.map((p) => {
            const text = p.text.includes('{{WORDS}}') ? p.text.replace('{{WORDS}}', weekVocab(n)) : p.text;
            return (
              <div className="list-row" key={p.title}>
                <div className="grow">
                  <b>{p.title}</b>
                  <p className="es">{p.es}</p>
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
