import { CHATGPT_URL, getCoachProjectUrl, PROJECT_NAME, PROJECT_INSTRUCTIONS, LEARNER_PROFILE_MD, RUBRICS_MD, syllabusMd } from '../lib/prompts';
import { downloadText } from '../lib/clipboard';
import { motion } from 'motion/react';
import { CopyButton, Icon, toast } from '../components/ui';
import { stagger, fadeUp } from '../lib/motion';
import { setState, useStore } from '../lib/storage';

/** Step-by-step setup for the ChatGPT project that evaluates speaking and writing. */
export function CoachSetup() {
  const projectUrl = useStore((s) => getCoachProjectUrl(s.settings.coachProjectUrl));
  return (
    <div className="stack-lg">
      <motion.ol className="steps" variants={stagger(0.06)} initial="hidden" animate="show">
        <motion.li variants={fadeUp}>
          <div className="stack" style={{ gap: 6 }}>
            <b>Create a project</b>
            <span className="muted">In ChatGPT, open the sidebar and choose “New project”. Name it “{PROJECT_NAME}”.</span>
            <span className="es">Proyectos están incluidos en ChatGPT Plus. Las instrucciones del proyecto solo aplican dentro de él.</span>
          </div>
        </motion.li>
        <motion.li variants={fadeUp}>
          <div className="stack" style={{ gap: 8 }}>
            <b>Paste the project instructions</b>
            <span className="muted">Open the project settings, find “Instructions” and paste this text.</span>
            <div className="row">
              <CopyButton text={PROJECT_INSTRUCTIONS} label="Copy instructions" done="Instructions copied" className="btn primary" />
            </div>
            <details>
              <summary className="small faint" style={{ cursor: 'pointer' }}>See the instructions</summary>
              <pre className="prompt-box" style={{ marginTop: 8 }}>{PROJECT_INSTRUCTIONS}</pre>
            </details>
          </div>
        </motion.li>
        <motion.li variants={fadeUp}>
          <div className="stack" style={{ gap: 8 }}>
            <b>Upload three files</b>
            <span className="muted">Download them and add them to the project files. They tell ChatGPT who you are, how to grade and what you study each week.</span>
            <div className="row">
              <button className="btn" onClick={() => downloadText('learner-profile.md', LEARNER_PROFILE_MD)}>
                <Icon name="download" /> learner-profile.md
              </button>
              <button className="btn" onClick={() => downloadText('rubrics.md', RUBRICS_MD)}>
                <Icon name="download" /> rubrics.md
              </button>
              <button className="btn" onClick={() => downloadText('syllabus.md', syllabusMd())}>
                <Icon name="download" /> syllabus.md
              </button>
            </div>
          </div>
        </motion.li>
        <motion.li variants={fadeUp}>
          <div className="stack" style={{ gap: 6 }}>
            <b>Use one new chat per activity</b>
            <span className="muted">
              Each Speak, Write or interview block gives you a prompt that starts with a tag like [ROLEPLAY] or [EVALUATE]. Paste it in a new chat inside the project. For speaking, send the prompt first and then switch to voice mode in that same chat.
            </span>
            <span className="es">Al terminar, di “feedback”: ChatGPT te da SCORE y líneas ❌ → ✅ que pegas en la app para que se vuelvan tarjetas de repaso.</span>
          </div>
        </motion.li>
      </motion.ol>
      <form className="stack" onSubmit={(event) => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get('projectUrl') ?? '').trim();
        const url = getCoachProjectUrl(value);
        if (value && !url) {
          toast('Open your project in ChatGPT and copy the address from the browser.');
          return;
        }
        setState((s) => ({ ...s, settings: { ...s.settings, coachProjectUrl: url } }));
        toast(url ? 'Project link saved.' : 'Project link cleared.');
      }}>
        <label className="field">
          <span>English Coach project link (optional)</span>
          <input type="url" name="projectUrl" defaultValue={projectUrl} placeholder="https://chatgpt.com/g/…/project" />
        </label>
        <button type="submit" className="btn" style={{ alignSelf: 'start' }}>Save project link</button>
      </form>
      <a className="btn" href={projectUrl ?? CHATGPT_URL} target="_blank" rel="noreferrer" style={{ alignSelf: 'start' }}>
        <Icon name="external" /> {projectUrl ? 'Open English Coach project' : 'Open ChatGPT'}
      </a>
    </div>
  );
}
