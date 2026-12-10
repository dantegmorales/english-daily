import { blocksFor, STRAND_LABEL, type Strand } from '../lib/plan';
import { motion } from 'motion/react';
import { Track } from '../components/Track';
import { fadeUp } from '../lib/motion';

const STRANDS: Strand[] = ['input', 'language', 'fluency', 'output', 'setup'];

const PRINCIPLES: { title: string; body: string; source: string; href: string }[] = [
  {
    title: 'One part at a time',
    body: 'En Listen & read avanzas párrafo a párrafo. En New words ves una palabra por pantalla. El ritmo lo marcas tú. Mayer y Chandler probaron esta idea en explicaciones multimedia y encontraron mejoras en tareas de aplicación.',
    source: 'Mayer y Chandler (2001)',
    href: 'https://tecfa.unige.ch/tecfa/teaching/methodo/Mayer_Chandler01.pdf',
  },
  {
    title: 'Recall while you read',
    body: 'A mitad de la lectura, Quick recall te pide recuperar una idea antes de mostrar la respuesta. Es una adaptación de dos experimentos en los que intercalar preguntas de memoria en clases en video redujo las distracciones mentales.',
    source: 'Szpunar, Khan y Schacter (2013)',
    href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3631699/',
  },
  {
    title: 'Four balanced strands',
    body: 'Un curso equilibrado reparte el tiempo entre input (escuchar y leer), enfoque en el idioma (vocabulario y gramática), fluidez y output (hablar y escribir). Por eso tus 40 minutos tienen esos cuatro tipos de bloque.',
    source: 'Nation, The Four Strands',
    href: 'https://core.ac.uk/download/357330216.pdf',
  },
  {
    title: 'Spaced repetition',
    body: 'Repasar con intervalos que crecen funciona mejor que repasar todo junto. El bloque Recall te devuelve cada palabra y cada error a los 1, 3, 7, 14, 30 y 60 días. Las pausas de Breaks usan la misma lógica en ráfagas cortas y opcionales.',
    source: 'Kim & Webb (2022), meta-análisis',
    href: 'https://peeref.com/works/24199363',
  },
  {
    title: 'Interleaving',
    body: 'Mezclar temas al practicar cuesta más en el momento, pero se retiene mejor. En la sesión de repaso de cada semana, el bloque Mixed practice combina la semana con algo de semanas anteriores.',
    source: 'Pan et al. (2024)',
    href: 'https://sc-pan.github.io/pdf/PRKL_2024.pdf',
  },
  {
    title: 'Fluency through repetition',
    body: 'Contar lo mismo tres veces con menos tiempo te obliga a hablar más rápido con palabras que ya conoces. Es la técnica 4/3/2, adaptada en el bloque Retell.',
    source: 'Nation, técnica 4/3/2',
    href: 'https://englishonline.tki.org.nz/content/download/7184/40816/file/Paul+Nation%5C%27s+4-3-2.doc',
  },
  {
    title: 'Task first, then language',
    body: 'Primero lees y entiendes, luego haces una tarea real (un rol, una entrevista) y al final revisas el idioma con la retroalimentación de ChatGPT.',
    source: 'Willis, Task-Based Learning',
    href: 'https://jalt-publications.org/tlt/articles/2333-task-based-learning-what-kind-adventure',
  },
  {
    title: 'When–then plans',
    body: 'Decidir de antemano cuándo y dónde harás algo ("cuando termine de cenar, abro la app") aumenta mucho la probabilidad de hacerlo. Lo defines el día 1 y lo revisas en cada sesión de repaso.',
    source: 'Implementation intentions',
    href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5730820',
  },
  {
    title: 'Park the thought',
    body: 'Una tarea pendiente sigue "sonando" en tu cabeza hasta que haces un plan para ella. Por eso el botón Park te pide la idea y cuándo la atenderás.',
    source: 'Masicampo & Baumeister (2011)',
    href: 'https://pubmed.ncbi.nlm.nih.gov/21688924/',
  },
  {
    title: 'Fixed timed blocks',
    body: 'Los bloques con tiempo y descansos definidos reducen la fatiga mejor que decidir sobre la marcha. Tú no decides qué sigue: la app te lleva.',
    source: 'Pomodoro research summary',
    href: 'https://en.wikipedia.org/wiki/Pomodoro_Technique',
  },
  {
    title: 'Phrases you can reuse',
    body: 'Hablar con fluidez depende mucho de frases que ya traes armadas ("Let me walk you through…", "The trade-off here is…"). Estudiarlas de forma explícita mejoró su uso y la fluidez oral en estudiantes de nivel intermedio. Por eso la página Phrases tiene 150 frases por situación, una frase del día en Today y tarjetas que regresan en Recall.',
    source: 'Orang et al., formulaic sequences y fluidez oral',
    href: 'https://katalog.lib.cas.cz/KNAV/EdsRecord/edo,181215431',
  },
  {
    title: 'Feedback on your pronunciation',
    body: 'Un metaanálisis encontró que el reconocimiento de voz ayuda a adultos de nivel intermedio a mejorar su pronunciación, con más efecto en los sonidos individuales que en el ritmo. En Pronunciation dices palabras y frases, Chrome transcribe lo que entendió y te marca lo que no reconoció. Úsalo como práctica, no como calificación.',
    source: 'Ngo, Chen & Lai (2024), ReCALL',
    href: 'https://scholar.lib.ntnu.edu.tw/en/publications/the-effectiveness-of-automatic-speech-recognition-in-eslefl-pronu/',
  },
];

const HABITS: { title: string; body: string }[] = [
  {
    title: 'Writing about your day',
    body: 'Escribir un párrafo diario sobre cómo te sentiste y cómo estuvo tu día crea el hábito de producir inglés sobre tu propia vida, que es justo lo que te piden en small talk y entrevistas. El Journal es una herramienta de hábito, no un ejercicio calificado: escribe con honestidad y sin presión; la corrección con ChatGPT es opcional.',
  },
];

export function Method() {
  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>Why it works</h1>
        <p className="es">La rutina está armada con hallazgos de investigación sobre aprendizaje de idiomas, memoria y atención.</p>
      </div>

      <div className="panel stack-lg">
        <div className="stack">
          <h3>A weekday session</h3>
          <Track blocks={blocksFor(2)} current={7} variant="big" animateIn />
        </div>
        <div className="stack">
          <h3>A review session</h3>
          <Track blocks={blocksFor(7)} current={5} variant="big" animateIn />
        </div>
        <div className="legend">
          {STRANDS.map((k) => (
            <span key={k}>
              <span className="dot" style={{ background: `var(--${k})` }} />
              {STRAND_LABEL[k]}
            </span>
          ))}
        </div>
      </div>

      <div className="list">
        {PRINCIPLES.map((p) => (
          <motion.div
            className="list-row"
            key={p.title}
            style={{ display: 'block', padding: '16px 4px' }}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.08 }}
          >
            <h3>{p.title}</h3>
            <p style={{ marginTop: 4 }}>{p.body}</p>
            <a className="small" href={p.href} target="_blank" rel="noreferrer">
              {p.source}
            </a>
          </motion.div>
        ))}
        {HABITS.map((p) => (
          <motion.div
            className="list-row"
            key={p.title}
            style={{ display: 'block', padding: '16px 4px' }}
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.08 }}
          >
            <h3>{p.title}</h3>
            <p style={{ marginTop: 4 }}>{p.body}</p>
            <span className="small faint">Herramienta de hábito, sin fuente académica.</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
