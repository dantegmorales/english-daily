# English Daily

Tu rutina guiada de inglés: **40 minutos por la noche, de lunes a sábado, en 13 semanas temáticas (91 sesiones)**. Está pensada para un desarrollador fullstack (React, NestJS, PostgreSQL) que quiere inglés técnico, inglés para inteligencia artificial, entrevistas en inglés y más fluidez en conversaciones normales.

La app te dice qué hacer, en qué orden y por cuánto tiempo, como una app de ejercicio. Tú solo presionas **Enter**.

---

## Cómo abrirla

1. Haz doble clic en **`English Daily.html`** (o en `start.command`). Ábrela con **Google Chrome**.
2. Puedes abrirla y estudiar sin servidor ni instalación. La voz neuronal descarga sus recursos la primera vez que la usas. ChatGPT requiere conexión.
3. Tu progreso se guarda en el almacenamiento local de Chrome **en esta Mac**. Si borras los datos de navegación de Chrome, se pierde.
4. **Cada semana descarga un respaldo**: Settings → *Download backup*. Para restaurarlo: Settings → *Restore from backup*.

> Si `start.command` no abre la primera vez, haz clic derecho → *Abrir* (macOS pide confirmar archivos descargados).

---

## La rutina

Cada semana tiene 7 sesiones: 5 lecciones, 1 lección de IA y 1 de repaso. Haces una sesión por día de lunes a sábado; como el plan avanza por sesión, una semana del curso dura poco más de una semana del calendario.

**Lecciones y lección de IA (40 min)**

| Bloque | Min | Qué haces |
|---|---|---|
| Recall | 4 | Di o escribe la respuesta, voltea la tarjeta y califica cuánto recordaste |
| Listen & read | 9 | Escuchar el texto, leerlo y contestar preguntas; las palabras nuevas aparecen resaltadas con su significado |
| New words | 3 | Repasar las 6 palabras de la lectura: recordar su significado y compararlo |
| Language focus | 7 | Gramática de la semana: detectar errores, llenar huecos, dictado |
| Retell | 5 | Fluidez: contar el texto 3 veces (2:00 → 1:30 → 1:00) |
| Speak | 9 | Responde a una situación en tres partes cortas (abrir, idea principal, cerrar), recibe una pista y vuelve a intentarlo |
| Write | 3 | Escribir, comparar con un modelo y pedir un análisis de estructura, naturalidad y errores |

**Repaso, la última sesión de cada semana (40 min):** Recall (8) · Mixed practice (10) · Retell de la semana (6) · Mock interview (13) · Reflect (3).

**Domingo:** descanso.

**Inglés para IA.** La sexta sesión de cada semana trata un tema de inteligencia artificial con la gramática de esa semana: modelos y LLM, prompts, cómo la IA cambió el trabajo, entrenamiento y fine-tuning, alucinaciones, elegir un modelo (tokens, latencia, ventana de contexto), agentes y MCP, RAG y embeddings, contexto y memoria, programar en pareja con IA, riesgos y uso responsable, un incidente con un agente y evals.

Cuando una actividad necesita una lectura o un ejemplo, el bloque muestra **Reference material**. La sesión 2 incluye **Taskly README.md** dentro de *Listen & read*, *Retell* y *Write*.

**Listen & read** divide el texto en párrafos e intercala una pregunta breve de memoria. Al llegar al final, intenta reconstruir la idea principal en una frase antes de volver al texto y compararla. **Mixed practice** alterna ejercicios de repaso con situaciones como aclarar un requisito, comunicar un retraso y elegir el tiempo verbal que pide el contexto.

**Racha.** Cuenta un día al terminar una sesión del curso o una pausa con ejercicios respondidos. Varias prácticas el mismo día cuentan una vez. Puedes descansar el domingo y continuar la racha el lunes. En respaldos antiguos, la app reconoce las pausas que alcanzaron su duración prevista y registraron respuestas.

**Sesiones especiales**
- **S1** — diagnóstico: prueba de ubicación de 24 preguntas, muestra de escritura, entrevista de evaluación y configuración del coach de ChatGPT.
- **S28 y S63** — checkpoints mensuales con evaluación oral (nivel CEFR estimado).
- **S91** — evaluación final: repite la prueba de la sesión 1 para comparar.

Si faltas un día no pasa nada: el plan avanza **por sesión, no por fecha**. Continúas con la siguiente.

---

## Atajos de teclado

| Tecla | Acción |
|---|---|
| `Enter` | Acción principal (empezar, siguiente bloque, comprobar) |
| `⌥ P` | *Park a thought*: anota una idea que te distrae y decide cuándo atenderla |
| `1` `2` `3` | Elegir opción en preguntas / calificar tarjeta (Again, Good, Easy) |
| `Espacio` | Voltear una tarjeta después de escribir una respuesta, cuando el foco está fuera del campo |
| `Esc` | Cerrar la ventana de *Park a thought* |
| `1` `2` `3` (en Breaks) | Empezar una pausa de 3, 5 o 10 minutos (`Enter` = 5 min) |
| `Enter` (en Interview prep) | Empezar / terminar el temporizador de 2:00 y pasar a la siguiente pregunta |

El temporizador (arriba a la derecha) se pausa con un clic. Cuando se acaba el tiempo suena una campana, pero no te saca del bloque.

---

## Funciones extra (fuera de los 40 minutos)

Son opcionales y **no mueven tu plan de 91 sesiones**.

- **Breaks** — pausas de 3, 5 o 10 minutos con lo que ya estudiaste: tarjetas pendientes, ejercicios mezclados (primero los que fallaste), un dictado y, en la de 10, palabras para decir en voz alta. Úsalas entre tareas del trabajo o en un rato libre. Los minutos aparecen como extra en Progress.
- **Interview prep** — 50 preguntas reales de entrevista (comportamiento, React, NestJS, PostgreSQL, diseño de sistemas, cierre), tus historias STAR y práctica en voz alta con temporizador de 2 minutos. Pega una vacante real y copia el prompt para que ChatGPT te prepare para ese puesto. Ideal para fines de semana.
- **Phrases** — 150 frases hechas en 10 grupos (daily standup, juntas, no estar de acuerdo, explicar trade-offs, pedir aclaraciones, entrevistas, ganar tiempo, small talk, correos). Hay una frase del día en Today y las frases que agregues regresan como tarjetas en Recall.
- **Pronunciation** — palabras técnicas que casi todos pronuncian mal, pares mínimos (ship/sheep), consejos de sonidos difíciles para hispanohablantes y shadowing. Chrome transcribe lo que dices y marca lo que no reconoció. Necesita **permiso de micrófono** (al abrir la app como archivo local, Chrome puede pedirlo en cada visita) y puede descargar una vez un modelo de inglés para reconocer la voz en tu Mac.
- **Journal** — un párrafo diario en inglés sobre cómo te sentiste y cómo estuvo tu día, con tu ánimo del 1 al 5. Para la noche, después de la sesión o antes de dormir. La corrección con ChatGPT es opcional.
- **Recordatorio en Calendario** — en Settings eliges la hora y descargas un `.ics`; con doble clic queda en Calendario de lunes a sábado, con alerta y sin domingos.

**Privacidad:** el progreso y el diario se guardan en Chrome. Al pedir una revisión en Journal, Claude recibe el texto de la entrada o el fragmento seleccionado. Los campos de ánimo, energía y etiquetas se quedan en el navegador.

---

## Practicar con Claude

Con Node 22.9 o superior y pnpm, puedes levantar la interfaz y el backend de NestJS con un solo comando. Crea `.env` a partir del ejemplo e introduce tu clave de Claude Console en `ANTHROPIC_API_KEY`.

```bash
pnpm install
cp .env.example .env
pnpm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Si ya estudiaste abriendo el archivo HTML, descarga un respaldo en **Settings → Download backup** desde esa versión e impórtalo en localhost con **Restore from backup**. Chrome guarda los datos por separado en cada dirección.

En **Write** o **Journal**, pulsa **Review with Claude**. Claude analiza el párrafo completo: qué funciona, si cumple la consigna, consejos de estructura (orden de ideas, conectores, inicio y cierre), frases que suenan traducidas con una versión más natural y hasta dos errores con pistas en inglés sencillo. Al final puedes ver una versión mejorada de tu texto. Puedes reescribir cada frase, revelar la corrección y guardar tarjetas en **Recall**. Esta revisión usa esfuerzo alto y tarda entre 15 y 60 segundos; puedes cambiar el modelo o el esfuerzo con `ANTHROPIC_WRITING_MODEL` y `ANTHROPIC_WRITING_EFFORT` en `.env`. Para revisar una parte del diario, selecciónala en el editor antes de pulsar el botón.

En **Speak** y **Mock interview**, dicta o escribe tu respuesta y pulsa **Get a speaking hint**. El dictado escucha hasta 10 segundos por turno: di una o dos oraciones y vuelve a pulsar **Dictate** para agregar la siguiente. El micrófono del navegador funciona mejor con turnos cortos. Claude recibe el texto y la consigna. Si detecta algo que puedes mejorar, te da una pista. Repite la frase para desbloquear el modelo y guardarlo en **Recall** si te sirve. Después de repasar una corrección al menos una vez, puedes pedirle a Claude otra situación para practicar el mismo patrón. La variación usa el calendario de la tarjeta original.

## El coach de ChatGPT (flujo manual)

Puedes practicar una conversación completa o una entrevista en un **Proyecto de ChatGPT** llamado **English Coach**.

Configúralo una vez desde la página **ChatGPT coach** de la app (también aparece en la sesión 1): ahí copias las instrucciones del proyecto y descargas tres archivos (`learner-profile.md`, `rubrics.md`, `syllabus.md`).

1. En *Speak* o *Mock interview*, abre el apartado de ChatGPT y copia el prompt. En *Write*, el botón está en **Get writing feedback**.
2. Pégalo en un chat del proyecto. Para hablar, cambia a modo voz y di **"feedback"** al terminar.
3. Pega la respuesta completa en el campo **Feedback from English Coach**. La app guarda la nota y convierte las correcciones en tarjetas. Para importar después de cerrar la sesión, abre **English Coach feedback** desde *Plan*.

## Voz y sonidos

En **Settings → Voice**, el modo automático prefiere Google US English si Chrome la ofrece. Bella usa [KittenTTS Nano INT8](https://huggingface.co/KittenML/kitten-tts-nano-0.8-int8) para generar audio en el navegador. La app descarga los archivos de la voz al primer uso y recurre a una voz del sistema si la descarga falla. **System voice (offline only)** usa las voces locales de tu dispositivo.

Las campanas del temporizador y los sonidos para iniciar, avanzar, responder, guardar y completar se controlan desde **Settings → Timer and exercise sounds**.

---

## Por qué está ordenada así

- **Cuatro hebras de Nation**: cada sesión equilibra input (leer/escuchar), práctica del idioma, fluidez y producción (hablar/escribir).
- **Repetición espaciada**: las tarjetas vuelven en 1, 3, 7, 14, 30 y 60 días; recordar con esfuerzo fija la memoria.
- **Práctica intercalada**: en la sesión de repaso se mezclan tipos de ejercicio y temas de la semana (y algunos anteriores), empezando por lo que fallaste.
- **Técnica 4/3/2 (adaptada a 2/1.5/1)**: contar lo mismo tres veces con menos tiempo desarrolla la fluidez.
- **Ciclo de aprendizaje por tareas (Willis)**: preparar (palabras y lectura) → tarea (rol con ChatGPT) → enfoque en la forma (correcciones).
- **Intenciones de implementación + "Park a thought"**: un plan "cuando X, entonces Y" crea el hábito, y anotar las ideas que distraen (con cuándo atenderlas) libera la atención.

Las fuentes están en la página **Method** de la app.

---

## Editar o agregar contenido

El contenido vive en `src/content/week01.ts` … `week13.ts` (y `diagnostic.ts`) en un formato de líneas sencillo:

```
## S2 | Título | tech|ai|general|soft|review|checkpoint|final
READ:
Párrafos del texto (línea en blanco = nuevo párrafo)
Q: Pregunta | *opción correcta | opción | opción
OPEN: Pregunta abierta => respuesta modelo
V: término | español | definición | ejemplo
ERR: Oración con {incorrecto|correcto} // explicación en español
GAP: Oración con ___ = respuesta1, respuesta2 | pista
SPEAK: roleplay|conversation|interview|explain | rol de ChatGPT | tu rol | situación | objetivo
WRITE: Instrucción => respuesta modelo
```

Las sesiones de repaso (día 7 de cada semana) usan `TALK: tema` y `MOCK: tipo | entrevistador | pregunta1 ;; pregunta2 ;; …`.

`REFERENCE: Título` permite incluir un ejemplo, seguido de sus párrafos. Usa `SPEAK-READ:` o `WRITE-READ:` para que el bloque correspondiente muestre la lectura de esa sesión y la incluya en el prompt del coach.

`READ-CHECK: número de párrafo | pregunta | respuesta` crea una pregunta breve de memoria entre dos párrafos.

Reglas: no uses comillas invertidas (`` ` ``) ni `${` dentro del texto; la sesión 6 de cada semana es de IA y usa la etiqueta `ai`; cada lección lleva 2 `Q`, 1 `OPEN`, 6 `V`, 4 `ERR` y 4 `GAP`; los términos de vocabulario no se repiten en todo el curso.

Después de editar, valida:

```bash
npm run validate
```

---

## Reconstruir la app

Requiere **Node 18 o superior**.

```bash
npm install        # solo la primera vez
npm run build      # genera "English Daily.html"
pnpm run dev       # construye, observa cambios y sirve la app con NestJS
npm run typecheck  # opcional
```

El build genera un único archivo autocontenido, `English Daily.html`, en la raíz del proyecto (reemplaza al anterior; tus datos no se pierden porque viven en Chrome).

Las animaciones usan [Motion](https://motion.dev) (`motion/react`). El lenguaje de movimiento compartido (duraciones, curvas y reglas) está en `src/lib/motion.tsx`: el movimiento solo explica cambios (entrar, acertar, fallar, abrir), nunca se repite en bucle mientras practicas, y respeta la opción de macOS "Reducir movimiento".

---

## Estructura

```
English Daily.html     ← la app lista para usar
start.command          ← doble clic en Mac: abre la app (y la construye si hace falta)
build.mjs              ← build con esbuild a un solo HTML
index.html             ← plantilla del HTML
scripts/validate.ts    ← validador del contenido
src/
  content/             ← semanas, gramática, diagnóstico (formato de líneas)
    interview.ts       ← banco de 50 preguntas de entrevista
    chunks.ts          ← 150 frases hechas por situación
    pronunciation.ts   ← palabras técnicas, pares mínimos y sonidos difíciles
  lib/                 ← almacenamiento, repetición espaciada, voz, prompts, plan
    breaks.ts          ← arma las pausas con material de sesiones terminadas
    ics.ts             ← genera el recordatorio .ics para Calendario
    interviewPrompts.ts← prompts de entrevista y vacantes para ChatGPT
    journal.ts         ← lógica del diario
    chunks.ts          ← frase del día y tarjetas de frases
    asr.ts             ← reconocimiento de voz de Chrome (en el dispositivo si está disponible)
  components/          ← track de la sesión, gráficas, UI
  screens/             ← Today, Plan, Progress, Notebook, ChatGPT coach, Method, Settings
    Breaks.tsx, Interview.tsx, Phrases.tsx, Pronounce.tsx, Journal.tsx
  screens/blocks/      ← cada bloque de la sesión
  styles.css           ← tema "Dusk desk" (oscuro y claro)
```
