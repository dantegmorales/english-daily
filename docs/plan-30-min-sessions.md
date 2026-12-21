# Plan: sesiones de 30 minutos sin tocar el temario

Estado: **reemplazado, no implementar.** El diseño actual (dos partes, Desk y Call, 6 sesiones por semana) está en README.md, `src/lib/layouts.ts` y `src/content/weeks.ts`. Fecha del plan: 2026-12-12.

## 0. Resumen (léelo completo antes de empezar)

**Objetivo.** Cada sesión de estudio debe durar 30 minutos en vez de 40. El contenido (lecturas, palabras, ejercicios, tareas de Speak y Write, entrevistas) **no cambia**. Para no recortar contenido, cada sesión del temario se divide en **dos partes de 30 minutos**: Parte A y Parte B. Se hacen en días distintos (una parte por día). El curso pasa de 91 sesiones de 40 min a 91 sesiones × 2 partes = 182 sentadas de 30 min.

**Idea clave.** La numeración de sesiones no cambia (S1 … S91) y los registros se siguen guardando por número de sesión (`records[n]`). Solo se agrega el concepto de "parte" dentro de una sesión. Esto es lo que mantiene el cambio pequeño y seguro.

**Reglas para quien implemente:**
1. No edites ningún archivo de `src/content/` (ahí vive el temario).
2. Trabaja en el orden de las fases. Cada fase termina con `pnpm run typecheck`, `pnpm test` y `pnpm run validate` en verde.
3. No inventes nombres: usa los identificadores exactos que aparecen aquí.
4. Toda la interfaz está en inglés básico (A2). No agregues texto en español a la app.
5. Si algo del plan no coincide con el código que ves, detente y anótalo en la sección "Dudas" al final de este archivo en vez de improvisar.
6. Haz un commit al final de cada fase con el mensaje indicado. No hagas push.

---

## 1. Diseño de las partes (la fuente de verdad)

Cada bloque tiene minutos. Las dos partes de cada sesión suman exactamente 30 minutos cada una.

### 1.1 Lecciones (días 1–5 de cada semana) y lección de IA (día 6)

| Parte A: "Learn" (30 min) | min | Parte B: "Speak & write" (30 min) | min |
|---|---|---|---|
| Recall | 3 | Recall | 4 |
| Listen & read | 10 | Read again (bloque nuevo `reread`) | 4 |
| New words | 4 | Speak | 12 |
| Language focus | 8 | Word check (bloque `words` con otro título) | 3 |
| Retell | 5 | Write | 7 |
| **Total** | **30** | **Total** | **30** |

Por qué este reparto: la Parte A es entrada y práctica del idioma (leer, palabras, gramática, fluidez). La Parte B es producción. Speak sube de 9 a 12 min y Write de 3 a 7 min porque la conversación con ChatGPT y el análisis de Claude necesitan ese tiempo. "Read again" va justo antes de Speak para respetar la regla "lectura y luego Speak".

### 1.2 Sesión de repaso (día 7 de cada semana: S7, S14, S21, … S91 no, ver 1.4)

| Parte A (30) | min | Parte B (30) | min |
|---|---|---|---|
| Recall | 8 | Recall | 5 |
| Mixed practice | 14 | Mock interview | 20 |
| Retell | 8 | Reflect | 5 |

### 1.3 Sesión 1 (diagnóstico)

| Parte A (30) | min | Parte B (30) | min |
|---|---|---|---|
| Welcome (`intro`) | 4 | Set up your coach (`setup`) | 10 |
| Placement test | 16 | Mock interview | 20 |
| Write | 10 | | |

### 1.4 Sesión 91 (evaluación final)

| Parte A (30) | min | Parte B (30) | min |
|---|---|---|---|
| Recall | 5 | Recall | 5 |
| Placement test | 16 | Mock interview | 20 |
| Write | 9 | Your three months (`celebrate`) | 5 |

### 1.5 Nombres visibles de las partes

- Parte A: `Part A · Learn`
- Parte B: `Part B · Speak & write`
- En S1 y en las sesiones de repaso y final, usa: `Part A` y `Part B` (sin subtítulo).

---

## 2. Fase 1 — Modelo del plan (`src/lib/plan.ts`)

Archivo: `src/lib/plan.ts`.

### 2.1 Tipos

1. Agrega el tipo de parte y amplía `BlockDef`:

```ts
export type Part = 'a' | 'b';

export interface BlockDef {
  id: BlockId;
  minutes: number;
  title: string;
  help: string;
  strand: Strand;
  part: Part; // NEW: which 30-minute part this block belongs to
}
```

2. Agrega `'reread'` a `BlockId`:

```ts
export type BlockId =
  | 'intro' | 'placement' | 'setup'
  | 'recall' | 'words' | 'read' | 'reread' | 'focus' | 'retell' | 'speak' | 'write'
  | 'mixed' | 'mock' | 'reflect' | 'celebrate';
```

3. Agrega la definición del bloque nuevo al objeto `B` (junto a `read`):

```ts
reread: { id: 'reread', title: 'Read again', help: 'Listen to the text once more before you speak.', strand: 'input' },
```

### 2.2 `blocksFor`

Reemplaza la función `make` y `blocksFor` por esto (copia tal cual):

```ts
type Entry = [BlockId, number] | [BlockId, number, Partial<Pick<BlockDef, 'title' | 'help'>>];

const make = (part: Part, list: Entry[]): BlockDef[] =>
  list.map(([id, minutes, overrides]) => ({ ...B[id], ...overrides, minutes, part }));

const WORD_CHECK = { title: 'Word check', help: 'Quick check of today’s six words before you write.' };

/** All blocks of a session: Part A first, then Part B. Each part is 30 minutes. */
export function blocksFor(n: number): BlockDef[] {
  if (n === 1) {
    return [
      ...make('a', [['intro', 4], ['placement', 16], ['write', 10]]),
      ...make('b', [['setup', 10], ['mock', 20]]),
    ];
  }
  if (n === TOTAL_SESSIONS) {
    return [
      ...make('a', [['recall', 5], ['placement', 16], ['write', 9]]),
      ...make('b', [['recall', 5], ['mock', 20], ['celebrate', 5]]),
    ];
  }
  if (isSaturday(n)) {
    return [
      ...make('a', [['recall', 8], ['mixed', 14], ['retell', 8]]),
      ...make('b', [['recall', 5], ['mock', 20], ['reflect', 5]]),
    ];
  }
  return [
    ...make('a', [['recall', 3], ['read', 10], ['words', 4], ['focus', 8], ['retell', 5]]),
    ...make('b', [['recall', 4], ['reread', 4], ['speak', 12], ['words', 3, WORD_CHECK], ['write', 7]]),
  ];
}

export const PART_MINUTES = 30;

/** Blocks of one part only. */
export const partBlocks = (n: number, part: Part) => blocksFor(n).filter((b) => b.part === part);

/** Index (in blocksFor) of the first block of Part B. */
export const partBStart = (n: number) => blocksFor(n).findIndex((b) => b.part === 'b');

/** Part of a given step index. */
export const partOfStep = (n: number, step: number): Part => blocksFor(n)[step]?.part ?? 'b';

export function partLabel(n: number, part: Part): string {
  const plain = n === 1 || n === TOTAL_SESSIONS || isSaturday(n);
  if (plain) return part === 'a' ? 'Part A' : 'Part B';
  return part === 'a' ? 'Part A · Learn' : 'Part B · Speak & write';
}

/** Which part the learner should do next for session n. */
export function nextPart(s: AppState, n: number): Part {
  const r = s.records[n];
  return r?.partAFinishedAt && !r.finishedAt ? 'b' : 'a';
}
```

Nota: `nextPart` usa `partAFinishedAt`, que se agrega en la Fase 2. El typecheck fallará hasta que termines la Fase 2; es esperado.

### 2.3 Contadores

Reemplaza `doneToday` por:

```ts
export function doneToday(s: AppState): boolean {
  const t = today();
  return Object.values(s.records).some((r) =>
    (r.finishedAt && today(new Date(r.finishedAt)) === t) || (r.partAFinishedAt && today(new Date(r.partAFinishedAt)) === t));
}

/** Finished 30-minute parts (a finished session counts as two). */
export const donePartsCount = (s: AppState) =>
  Object.values(s.records).reduce((total, r) => total + (r.finishedAt ? 2 : r.partAFinishedAt ? 1 : 0), 0);

export const TOTAL_PARTS = TOTAL_SESSIONS * 2;
```

`doneCount` y `nextSession` no cambian.

Commit de la fase (después de la Fase 2, cuando compile): `Split every session into two 30-minute parts in the plan model`.

---

## 3. Fase 2 — Datos: `SessionRecord`, respaldo, migración

### 3.1 `src/lib/storage.ts`

1. En `SessionRecord`, agrega después de `finishedAt?: string;`:

```ts
partAFinishedAt?: string; // ISO time when Part A was finished (Part B still pending)
```

2. En `AppState`, agrega:

```ts
planVersion?: number; // 2 = sessions split into two 30-minute parts
```

3. En `fresh()` agrega `planVersion: 2,`.

4. En `withDefaults(backup)`, después del bucle `for (const draft of ...)`, agrega la migración. Los borradores guardados con el plan anterior tienen índices de bloque con otro significado, así que se descartan:

```ts
if ((restored.planVersion ?? 1) < 2) {
  restored.active = undefined;
  restored.pausedSession = undefined;
  restored.planVersion = 2;
}
```

### 3.2 `src/lib/backup.ts`

1. En `sessionRecord = shape({...})` agrega `partAFinishedAt: optional(timestamp),` después de `finishedAt`.
2. En `draftFields`, cambia `step: integer(0, 7)` por `step: integer(0, 11)` (ahora una sesión tiene hasta 10 bloques; 11 deja margen).
3. En `backupFields`, agrega `planVersion: optional(count),` si existe un validador `count`; si no, usa `optional((value) => Number.isInteger(value))`.

### 3.3 `src/lib/streak.ts`

En `studyStreak`, dentro del bucle de `records`, agrega la Parte A como día de estudio:

```ts
for (const record of Object.values(records)) {
  if (record.finishedAt) add(record.finishedAt);
  if (record.partAFinishedAt) add(record.partAFinishedAt);
}
```

### 3.4 `src/lib/session.ts`

`startSession(n, practice)` debe empezar en la Parte B cuando la Parte A ya está guardada. Reemplaza la creación del borrador nuevo por:

```ts
const saved = practice ? undefined : s.records[n];
const resumePartB = !!saved?.partAFinishedAt && !saved.finishedAt;
active: draft?.n === n ? draft : {
  n,
  practice,
  step: resumePartB ? partBStart(n) : 0,
  startedAt,
  elapsed: [],
  rec: resumePartB ? saved! : { n, startedAt, seconds: 0, score: {}, wrong: [] },
  scratch: {},
},
```

Importa `partBStart` desde `./plan`. Revisa que no haya import circular (`plan.ts` importa `storage`, no `session`; está bien).

Verificación: `pnpm run typecheck` y `pnpm test` en verde.

Commit: `Split every session into two 30-minute parts in the plan model`.

---

## 4. Fase 3 — Bloque nuevo `Reread`

Archivo: `src/screens/blocks/Study.tsx`. Agrega al final:

```tsx
export function Reread({ s, done }: BlockProps) {
  const [playing, setPlaying] = useState(false);
  const text = s.reading.join(' ');
  const listen = () => speak(text, {
    onPending: () => setPlaying(true),
    onIndex: () => setPlaying(true),
    onEnd: () => setPlaying(false),
    onError: () => toast('Try another English voice in Settings.'),
  });
  return (
    <div className="stack-lg">
      <p className="help">Listen once or read quickly. Then you talk about it with ChatGPT.</p>
      <div className="row">
        {playing
          ? <button className="btn" onClick={stopSpeaking}><Icon name="stop" /> Stop audio</button>
          : <button className="btn" onClick={listen}><Icon name="speaker" /> Listen to the whole text</button>}
      </div>
      <ReadingReference material={{ title: s.title, paragraphs: s.reading }} initiallyOpen />
      {s.vocab.length > 0 && (
        <div className="chips" aria-label="Words to use">{s.vocab.map((v) => <span className="chip" key={v.id}>{v.term}</span>)}</div>
      )}
      <StudyControls next={done} label="Next block" />
    </div>
  );
}
```

- Importa `ReadingReference` desde `'../../components/ReadingReference'` si no está importado.
- `StudyControls` ya existe en ese archivo; revisa su firma (`{ back, next, label, disabled, other }`) y ajusta si hace falta.
- Si `speak`, `stopSpeaking`, `toast`, `Icon` no están importados en el archivo, impórtalos desde donde ya se usan en `ReadingPart`.

Archivo: `src/screens/Session.tsx`. En `COMPONENTS` agrega `reread: Reread,` e importa `Reread` desde `'./blocks/Study'` (junto a `Words` y `Read`).

Archivo: `src/lib/resume.ts`. En `resumePoint`, agrega un caso:

```ts
case 'reread': return { label: 'Read again', cue: 'Listen to the text once more before you speak.' };
```

Verificación: typecheck en verde. Abre la app con `pnpm run dev`, empieza la sesión 2 y usa "Practice" o avanza hasta la Parte B para ver el bloque (la Fase 4 todavía no existe, así que la sesión mostrará las 10 partes seguidas; es normal en esta fase).

Commit: `Add the Read again block`.

---

## 5. Fase 4 — Pantalla de sesión: frontera entre partes

Archivo: `src/screens/Session.tsx`.

### 5.1 Qué debe pasar

- Dentro de una parte, el encabezado dice `Block i of k` contando **solo los bloques de esa parte**, y muestra el nombre de la parte.
- Al terminar el último bloque de la Parte A (en modo normal, no práctica), la app **no** pasa al primer bloque de la Parte B. En su lugar muestra la pantalla `PartDone`: guarda el registro con `partAFinishedAt`, cierra el borrador y vuelve a Today.
- En modo práctica (`active.practice === true`) la frontera se ignora: se continúa con la Parte B sin guardar nada.
- Al terminar el último bloque de la Parte B se muestra la pantalla `Close` actual (sin cambios de comportamiento) y `finishedAt` se guarda como hoy.

### 5.2 Cambios

1. Calcula las variables de la parte, justo después de `const blocks = blocksFor(n);` y `const step = active.step;`:

```ts
const part = partOfStep(n, step);
const partList = partBlocks(n, part);
const stepInPart = step - blocks.findIndex((b) => b.part === part);
const lastOfPartA = part === 'a' && step === partBStart(n) - 1;
```

Importa `partOfStep`, `partBlocks`, `partBStart`, `partLabel` desde `'../lib/plan'`.

2. Cambia el encabezado `Block {step + 1} of {blocks.length}, …` por:

```tsx
{partLabel(n, part)} · Block {stepInPart + 1} of {partList.length}, {block.minutes} min, {STRAND_LABEL[block.strand].toLowerCase()}
```

3. `totalPlanned` debe ser la suma de minutos **de la parte actual**: `partList.reduce((a, b) => a + b.minutes, 0)`.

4. El `done` que se pasa al componente del bloque:

```tsx
done={() => (lastOfPartA && !active.practice ? setPartDone(true) : goTo(step + 1))}
```

Agrega `const [partDone, setPartDone] = useState(false);` cerca de los otros `useState`.

5. Renderizado: donde hoy se decide `block && Comp ? (...) : (<Close .../>)`, agrega antes la condición de `partDone`:

```tsx
{partDone ? (
  <motion.div key="part-done" custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
    <PartDone n={n} elapsed={secs} onFinish={onExit} />
  </motion.div>
) : block && Comp ? ( ...igual que hoy... ) : ( ...Close igual que hoy... )}
```

6. Nuevo componente `PartDone`, en el mismo archivo, debajo de `Close`. Copia la estructura visual de `Close` (misma clase `stack-lg`, `block-head`, botón primario) pero con este contenido y esta lógica:

```tsx
function PartDone({ n, elapsed, onFinish }: { n: number; elapsed: number; onFinish: () => void }) {
  const finish = () => {
    chime('complete');
    setState((st) => {
      if (!st.active) return st;
      const done = [...st.active.elapsed];
      done[st.active.step] = elapsed;
      const seconds = done.reduce((a, b) => a + (b || 0), 0);
      const record: SessionRecord = { ...st.active.rec, seconds, partAFinishedAt: new Date().toISOString() };
      return { ...st, records: { ...st.records, [n]: record }, active: undefined };
    });
    onFinish();
  };
  useKey((e) => { if (e.key === 'Enter' && !isTyping(e) && !onControl(e)) finish(); }, []);
  return (
    <div className="stack-lg">
      <div className="block-head">
        <h1>Part A done</h1>
        <p className="help">Good work. Tomorrow you do Part B: a conversation with ChatGPT and a short text. Your streak counts today.</p>
      </div>
      <StreakCard celebrate />
      <button className="btn primary big" onClick={finish}>Save and finish for today</button>
    </div>
  );
}
```

- `secs` es el contador de segundos del bloque actual que ya existe en el componente de sesión; pásalo como `elapsed`.
- Importa `StreakCard` desde `'../components/StreakCard'` si no está.
- En `Close.finish`, cambia el cálculo de segundos para sumar lo que ya traía el registro de la Parte A:
  `const seconds = st.active.rec.seconds + st.active.elapsed.reduce((a, b) => a + (b || 0), 0);`
  Cuidado: `st.active.rec.seconds` es 0 en sesiones que empiezan desde la Parte A, así que no cambia nada para ellas.

7. Pie de la pantalla `Close` ("Next time: Session {nextN}, …"): cámbialo para que diga la parte que sigue:

```tsx
Next time: Session {nextN}, {SESSIONS[nextN]?.title} · {partLabel(nextN, 'a')}
```

Verificación manual con `pnpm run dev`: empieza S2, termina Retell → aparece "Part A done" → botón → vuelves a Today. Today debe mostrar S2 de nuevo (Fase 5 lo etiqueta como Part B). Vuelve a entrar: debe empezar en Recall de la Parte B y el encabezado debe decir `Part B · Speak & write · Block 1 of 5`.

Commit: `Finish Part A as its own study day`.

---

## 6. Fase 5 — Today, Plan, Progress, Method

### 6.1 `src/screens/Today.tsx`

1. Calcula `const part = nextPart(st, n);` (importa `nextPart`, `partBlocks`, `partLabel`, `PART_MINUTES` de `'../lib/plan'`).
2. Donde hoy se calcula `const blocks = blocksFor(Math.min(n, TOTAL_SESSIONS));` usa `partBlocks(Math.min(n, TOTAL_SESSIONS), part)`.
3. En el texto `Session {n} of {TOTAL_SESSIONS}` agrega la parte: `Session {n} of {TOTAL_SESSIONS} · {partLabel(n, part)} · {PART_MINUTES} min`.
4. El cálculo `previous = resumingThis ? Math.min(active.step, blocks.length) : 0` debe restar el inicio de la parte: `Math.min(active.step - (part === 'b' ? partBStart(n) : 0), blocks.length)`.
5. Donde se listan los bloques con `active.step === i`, compara contra el índice dentro de la parte: `active.step - (part === 'b' ? partBStart(n) : 0) === i`.
6. Si en la pantalla aparece "40 min" en texto fijo, cámbialo a `{PART_MINUTES} min`.

### 6.2 `src/screens/Plan.tsx`

1. En `statusOf`, antes de `if (sessionDraft(st)?.n === n)`, agrega:

```ts
if (rec?.partAFinishedAt) return { text: `Part A done ${shortDate(rec.partAFinishedAt)} · Part B next`, cls: 'st' };
```

2. En `Detail`, los bloques se muestran con `blocksFor(n)`. Muéstralos en dos grupos: un subtítulo `partLabel(n, 'a')` con `partBlocks(n, 'a')` y otro `partLabel(n, 'b')` con `partBlocks(n, 'b')`. Reutiliza el mismo componente que ya lista los bloques (`Track` u otro); no inventes estilos nuevos.
3. Texto del encabezado: `{TOTAL_SESSIONS} sessions, each in two parts of 30 minutes…` (busca la frase actual que menciona sesiones y ajústala).

### 6.3 `src/screens/Progress.tsx`

1. Junto a "Sessions completed" (`{done} / {TOTAL_SESSIONS}`), agrega una línea pequeña con partes: `{donePartsCount(st)} of {TOTAL_PARTS} parts`. Importa `donePartsCount`, `TOTAL_PARTS` de `'../lib/plan'`.
2. No cambies las gráficas.

### 6.4 `src/screens/Method.tsx`

1. `<Track blocks={blocksFor(2)} current={7} …/>` → `<Track blocks={partBlocks(2, 'a')} current={4} …/>`.
2. `<Track blocks={blocksFor(7)} current={5} …/>` → `<Track blocks={partBlocks(7, 'b')} current={1} …/>`.
3. En el texto que dice "your 40 minutes have these four types of block", cambia a "your 30-minute parts have these four types of block".

### 6.5 `src/screens/blocks/Special.tsx`

- Texto de bienvenida: "Every evening, Monday to Saturday, you follow the same 40-minute routine" → "Every evening, Monday to Saturday, you do one 30-minute part. Each session has two parts: Part A to learn, Part B to speak and write."
- En `celebrate`, `['Sessions completed', ...]` queda igual.

Verificación: typecheck. Manual: Today muestra `Part A · Learn · 30 min` y la pista con 5 bloques; Plan muestra ambas partes al abrir una sesión.

Commit: `Show the 30-minute parts in Today, Plan, Progress and Method`.

---

## 7. Fase 6 — Textos "40 minutos" y recordatorio

Cambia todas las menciones a 40 minutos. Lista exacta (verifica con `grep -rn "40 min\|40-minute\|40 minutes" src README.md`):

| Archivo | Cambio |
|---|---|
| `src/lib/ics.ts` | `durationMinutes = 40` → `30`; `title = 'English Daily — 40 min'` → `'English Daily — 30 min'` |
| `src/lib/prompts.ts` línea "I practice 40 minutes a day" | "I practice 30 minutes a day" |
| `src/lib/prompts.ts` línea "Study routine: 40 minutes every evening" | "Study routine: 30 minutes every evening (each lesson has two parts on two days)" |
| `src/lib/prompts.ts` `# Syllabus — 13 weeks (Monday to Saturday, 40 minutes)` | `# Syllabus — 13 themes (Monday to Saturday, 30 minutes a day)` |
| `src/components/Track.tsx` comentario "The 40-minute session track" | "The session-part track" |
| `src/screens/Settings.tsx` | Si hay texto sobre el recordatorio con "40", cámbialo a 30 |

No toques `src/content/week10.ts` (menciona 40 minutos dentro de una respuesta modelo; es contenido).

### README.md

- Línea 3: "**40 minutes every evening … (91 sessions)**" → "**30 minutes every evening, Monday to Saturday. 13 weekly themes, 91 sessions, each in two parts (182 study days)**".
- Sección "The routine": explica que cada sesión tiene Parte A (Learn) y Parte B (Speak & write), una por día. Reemplaza la tabla de bloques por dos tablas con los minutos de la sección 1.1 de este plan. Actualiza la línea de la sesión de repaso con las dos partes de 1.2.
- "Extra features (outside the 40 minutes)" → "(outside the 30 minutes)".
- Agrega una nota: "At one part a day, the whole course takes about 30 weeks."

Commit: `Update texts and the calendar reminder for 30-minute parts`.

---

## 8. Fase 7 — Pruebas automáticas

Crea `scripts/plan.test.ts` (los tests usan `node --test` con `tsx`; mira `scripts/coach.test.ts` como ejemplo):

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { blocksFor, partBlocks, partBStart, nextPart, donePartsCount, doneToday } from '../src/lib/plan';
import { TOTAL_SESSIONS } from '../src/content';
import { studyStreak } from '../src/lib/streak';

test('every session has two parts of exactly 30 minutes', () => {
  for (let n = 1; n <= TOTAL_SESSIONS; n++) {
    const a = partBlocks(n, 'a');
    const b = partBlocks(n, 'b');
    assert.ok(a.length > 0 && b.length > 0, `S${n} needs both parts`);
    assert.equal(a.reduce((t, x) => t + x.minutes, 0), 30, `S${n} part A`);
    assert.equal(b.reduce((t, x) => t + x.minutes, 0), 30, `S${n} part B`);
    assert.equal(partBStart(n), a.length, `S${n} part B starts after part A`);
    assert.deepEqual(blocksFor(n).map((x) => x.part), [...a.map(() => 'a'), ...b.map(() => 'b')]);
  }
});

test('part A counts as a study day and part B is next', () => {
  const now = new Date().toISOString();
  const records = { 2: { n: 2, startedAt: now, seconds: 1800, score: {}, wrong: [], partAFinishedAt: now } };
  const state = { records, breaks: [] } as never;
  assert.equal(nextPart(state, 2), 'b');
  assert.equal(donePartsCount(state), 1);
  assert.equal(doneToday(state), true);
  assert.equal(studyStreak(records as never, []).current, 1);
});
```

Si `plan.ts` importa algo que necesita `localStorage` al cargarse, define antes `globalThis.localStorage = { getItem: () => null, setItem() {} } as never;` al inicio del test (ver cómo lo hace `scripts/storage.test.ts`).

Además, en `scripts/storage.test.ts` agrega un caso: un respaldo con `partAFinishedAt` en un registro y `step: 9` en un borrador debe pasar la validación de `backup.ts`.

Verificación: `pnpm test` en verde.

Commit: `Test the two-part plan`.

---

## 9. Fase 8 — Build y revisión final

1. `pnpm run typecheck`, `pnpm test`, `pnpm run validate`, `pnpm run build`.
2. Lista de comprobación manual en `pnpm run dev`:
   - [ ] Today: `Session 2 of 91 · Part A · Learn · 30 min`, pista con Recall, Listen & read, New words, Language focus, Retell.
   - [ ] Sesión: encabezado `Part A · Learn · Block 1 of 5`. Al terminar Retell aparece "Part A done" y la racha cuenta el día.
   - [ ] Today después: `Part B · Speak & write`. Al entrar, empieza en Recall (Parte B), luego Read again, Speak, Word check, Write.
   - [ ] Al terminar Write aparece la pantalla de cierre normal y Plan marca la sesión como "Done".
   - [ ] S1: Parte A = Welcome, Placement test, Write; Parte B = Set up your coach, Mock interview.
   - [ ] Sesión 7 (repaso): Parte A = Recall, Mixed practice, Retell; Parte B = Recall, Mock interview, Reflect.
   - [ ] Modo práctica de una sesión terminada recorre las 10 partes seguidas sin pantalla "Part A done".
   - [ ] Settings → descargar `.ics`: el evento dura 30 min.
   - [ ] Restaurar un respaldo antiguo (sin `partAFinishedAt`) funciona y no muestra borradores viejos.
3. Commit final: `Build the app with 30-minute session parts`.

---

## 10. Lo que NO se hace en este plan

- No se cambia el contenido ni la numeración de sesiones.
- No se cambia la lógica de Recall, Speak, Write, Retell, Mixed o Mock.
- No se agregan pausas, días ni "semanas de 14 días" al calendario. El plan sigue avanzando por sesión, no por fecha.
- No se tocan las funciones extra (Breaks, Interview prep, Phrases, Pronunciation, Journal).

## 11. Dudas encontradas durante la implementación

(Escribe aquí cualquier diferencia entre el plan y el código, con archivo y línea.)
