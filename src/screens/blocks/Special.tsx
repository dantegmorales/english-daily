import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { slide, fadeUp, stagger, press } from '../../lib/motion';
import type { BlockProps } from './types';
import { useScratch, addScore } from './types';
import { MCItem, Dots } from './items';
import { getState, setState, useStore } from '../../lib/storage';
import { exportBackup } from '../../lib/storage';
import { deckStats } from '../../lib/srs';
import { doneCount } from '../../lib/plan';
import { DIAGNOSTIC, TOTAL_SESSIONS } from '../../content';
import type { MCQuestion } from '../../content';
import { CoachSetup } from '../CoachSetup';
import { useKey, isTyping, onControl, Icon, CountUp } from '../../components/ui';
import { chime } from '../../lib/speech';

const rowsStagger = stagger(0.07, 0.1);

function Next({ onNext, label = 'Next block', disabled }: { onNext: () => void; label?: string; disabled?: boolean }) {
  useKey((e) => {
    if (e.key === 'Enter' && !e.repeat && !e.defaultPrevented && !isTyping(e) && !onControl(e) && !disabled) onNext();
  }, [disabled, onNext]);
  return (
    <div className="block-foot">
      <motion.button className="btn primary big" onClick={onNext} disabled={disabled} {...press}>
        {label} <span className="kbd">⏎</span>
      </motion.button>
    </div>
  );
}

/* ======================= Intro (Session 1) ======================= */
export function Intro({ done }: BlockProps) {
  const settings = useStore((s) => s.settings);
  const [name, setName] = useState(settings.name);
  const [intention, setIntention] = useState(settings.intention);
  const save = () => {
    setState((s) => ({ ...s, settings: { ...s.settings, name: name.trim() || s.settings.name, intention: intention.trim() || s.settings.intention } }));
    done();
  };
  return (
    <div className="stack-lg">
      <div className="stack">
        <p style={{ fontSize: 19 }}>
          Every evening, Monday to Saturday, you follow the same 40-minute routine. The app tells you what to do, in order, with a timer. You only need to press Enter.
        </p>
        <p className="es">
          Cada sesión tiene bloques con tiempo: repaso, palabras nuevas, lectura, gramática, fluidez, conversación con ChatGPT y escritura. Cada semana incluye una sesión de inglés para inteligencia artificial y termina con una sesión de repaso y entrevista simulada. El domingo descansas.
        </p>
      </div>
      <div className="panel stack">
        <p>
          <b>When an idea distracts you</b>, press <span className="kbd">⌥ P</span> (Park a thought). Write it, choose when you will handle it, and go back to English. You will see it again at the end of the session.
        </p>
        <p>
          <b>If you miss a day</b>, nothing breaks. The plan moves by session, not by date: you just continue with the next one.
        </p>
      </div>
      <label className="field">
        <span>Your name</span>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        <span>Your when–then plan (connect it to something you already do every evening)</span>
        <input type="text" value={intention} onChange={(e) => setIntention(e.target.value)} />
      </label>
      <p className="es">Ejemplo: “Cuando termine de cenar, abro English Daily y presiono Start.” Un disparador fijo es lo que convierte la práctica en hábito.</p>
      <Next onNext={save} label="Start the placement test" />
    </div>
  );
}

/* ======================= Placement test (S1 & S78) ======================= */
export function bandFor(score: number) {
  if (score <= 10) return 'A2';
  if (score <= 15) return 'B1';
  if (score <= 19) return 'B1+';
  if (score <= 22) return 'B2';
  return 'B2+';
}

export function Placement({ n, step, update, done }: BlockProps) {
  const qs = DIAGNOSTIC.questions.filter((q): q is MCQuestion => q.kind === 'mc');
  const [idx, setIdx] = useScratch(step, 'idx', 0);
  const [answers, setAnswers] = useScratch<Record<string, number>>(step, 'answers', {});
  const finished = idx >= qs.length;
  const q = qs[idx];
  const isText = q?.prompt.startsWith('(Text)');
  const score = qs.filter((x) => answers[x.id] === x.answer).length;
  const first = n === TOTAL_SESSIONS ? getState().records[1]?.score.placement : undefined;

  if (finished) {
    const wrong = qs.filter((x) => answers[x.id] !== x.answer);
    return (
      <div className="stack-lg">
        <motion.div className="panel stack" variants={fadeUp} initial="hidden" animate="show">
          <div className="row" style={{ alignItems: 'baseline' }}>
            <span className="num" style={{ fontSize: 48, fontWeight: 600 }}><CountUp to={score} duration={0.8} /></span>
            <span className="muted">of {qs.length} correct</span>
            <span className="grow" />
            <span className="badge">Rough level: <b style={{ color: 'var(--ink)' }}>{bandFor(score)}</b></span>
          </div>
          {first && <p className="muted">On day 1 you had {first[0]} of {first[1]}.</p>}
          <p className="es">Es una estimación rápida de gramática, vocabulario y lectura. La evaluación oral y escrita con ChatGPT completa la foto.</p>
        </motion.div>
        {wrong.length > 0 && (
          <div className="stack">
            <h3>Review what you missed</h3>
            <div className="list">
              {wrong.map((x) => (
                <details className="list-row" key={x.id} style={{ display: 'block' }}>
                  <summary>{x.prompt.replace('(Text) ', '')}</summary>
                  <p className="small muted">Your answer: {x.options[answers[x.id]] ?? 'Skipped'}</p>
                  <p className="small" style={{ color: 'var(--good)' }}>Correct answer: {x.options[x.answer]}</p>
                </details>
              ))}
            </div>
          </div>
        )}
        <Next onNext={done} />
      </div>
    );
  }

  return (
    <div className="stack-lg">
      <Dots total={qs.length} current={idx} showScore={false} results={qs.map((x) => (answers[x.id] === undefined ? undefined : true))} />
      <p className="es">Sin presión: si no sabes, elige la que te parezca mejor. No verás la respuesta hasta el final.</p>
      {isText && (
        <div className="reading inset" style={{ fontSize: 17 }}>
          {DIAGNOSTIC.reading.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
      <div style={{ position: 'relative' }}>
        <AnimatePresence mode="popLayout" initial={false} custom={1}>
          <motion.div key={q.id} custom={1} variants={slide} initial="enter" animate="center" exit="exit">
            <MCItem
              q={{ ...q, prompt: q.prompt.replace('(Text) ', '') }}
              picked={answers[q.id]}
              reveal={false}
              onPick={(i, ok) => {
                if (answers[q.id] !== undefined) return;
                setAnswers((a) => ({ ...a, [q.id]: i }));
                update((r) => addScore(r, 'placement', ok, q.id));
              }}
            />
          </motion.div>
        </AnimatePresence>
      </div>
      {answers[q.id] !== undefined && (
        <>
          <p className="small muted" role="status">Answer saved.</p>
          <Next onNext={() => {
            chime(idx === qs.length - 1 ? 'complete' : 'advance');
            setIdx(idx + 1);
          }} label={idx === qs.length - 1 ? 'See results' : 'Next question'} />
        </>
      )}
    </div>
  );
}

/* ======================= Setup coach (S1) ======================= */
export function Setup({ done }: BlockProps) {
  const ready = useStore((s) => s.coachReady);
  return (
    <div className="stack-lg">
      <p className="muted">Your ChatGPT project grades your speaking and writing every day. Set it up once; it takes about four minutes.</p>
      <CoachSetup />
      <label className="row" style={{ cursor: 'pointer' }}>
        <input type="checkbox" checked={!!ready} onChange={(e) => setState((s) => ({ ...s, coachReady: e.target.checked }))} />
        <span>My English Coach project is ready</span>
      </label>
      <Next onNext={done} label="Finish session" />
    </div>
  );
}

/* ======================= Celebrate (S78) ======================= */
export function Celebrate({ done }: BlockProps) {
  const st = getState();
  const first = st.records[1];
  const last = st.active?.rec;
  const deck = deckStats(st);
  const speakScores = Object.values(st.records).filter((r) => r.speakScore).sort((a, b) => a.n - b.n);
  const minutes = Math.round(Object.values(st.records).reduce((a, r) => a + r.seconds, 0) / 60);
  const rows = useMemo(
    () => [
      ['Sessions completed', `${doneCount(st) + 1} of ${TOTAL_SESSIONS}`],
      ['Minutes practiced', `${minutes}`],
      ['Placement test', `${first?.score.placement?.[0] ?? '—'} → ${last?.score.placement?.[0] ?? '—'} of 24`],
      ['Speaking score', `${speakScores[0]?.speakScore ?? '—'} → ${speakScores[speakScores.length - 1]?.speakScore ?? '—'} of 5`],
      ['Words and fixes in your deck', `${deck.total} (${deck.mastered} mastered)`],
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <div className="stack-lg">
      <p style={{ fontSize: 19 }}>Three months ago you started with a placement test and a short interview. Here is how far you came.</p>
      <table className="data">
        <motion.tbody variants={rowsStagger} initial="hidden" animate="show">
          {rows.map(([k, v]) => (
            <motion.tr key={k} variants={fadeUp}>
              <td className="muted">{k}</td>
              <td className="num"><b>{v}</b></td>
            </motion.tr>
          ))}
        </motion.tbody>
      </table>
      <p className="es">Compara también el nivel CEFR que te dio ChatGPT el día 1 con el de hoy. Sigue repasando tu mazo: lo que no se repasa, se olvida.</p>
      <button className="btn" onClick={exportBackup} style={{ alignSelf: 'start' }}>
        <Icon name="download" /> Download a backup of everything
      </button>
      <Next onNext={done} label="Finish the program" />
    </div>
  );
}
