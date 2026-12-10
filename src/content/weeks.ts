// Week-level plan: theme + grammar focus. Grammar tips are written in Spanish
// (help language) with English examples.

export interface WeekInfo {
  n: number;
  month: 1 | 2 | 3;
  theme: string;
  themeEs: string;
  grammar: string;
  tip: string; // Spanish explanation
  examples: string[]; // English examples
  watchOut: string; // typical Spanish-speaker trap
}

export const WEEKS: WeekInfo[] = [
  {
    n: 1, month: 1,
    theme: 'Docs & daily basics', themeEs: 'Documentación y lo básico del día a día',
    grammar: 'Present simple vs. present continuous',
    tip: 'La documentación describe lo que el código HACE siempre: presente simple ("The function returns a promise"). El presente continuo es para lo que pasa AHORA o temporalmente ("I am fixing the login bug this week"). En 3ª persona singular el presente simple lleva -s: it returns, she works, the app runs.',
    examples: ['The CLI creates a new folder.', 'We are migrating the database this sprint.', 'This endpoint returns a list of users.'],
    watchOut: 'No olvides la -s: "The API return…" ✗ → "The API returns…" ✓',
  },
  {
    n: 2, month: 1,
    theme: 'Instructions & setup', themeEs: 'Instrucciones y configuración',
    grammar: 'Imperatives & modal verbs (must, should, can, need to)',
    tip: 'Las instrucciones usan imperativo sin sujeto: "Run npm install", "Do not commit the .env file". Los modales van seguidos del verbo base SIN "to": must use, should check, can skip. Excepción: "need to" y "have to" sí llevan "to".',
    examples: ['Run the migrations before you start the server.', 'You should not store secrets in the repository.', 'You need to restart the terminal.'],
    watchOut: '"You must to install…" ✗ → "You must install…" ✓',
  },
  {
    n: 3, month: 1,
    theme: 'Reporting work', themeEs: 'Reportar tu trabajo',
    grammar: 'Past simple vs. present perfect',
    tip: 'Pasado simple = momento terminado y concreto (yesterday, last week, in 2023): "I fixed the bug yesterday". Presente perfecto = resultado relevante ahora, sin fecha concreta, o con for/since/already/yet/just: "I have already fixed it", "We have used React since 2021".',
    examples: ['Yesterday I reviewed two pull requests.', 'We have deployed version 2.1.', 'Have you merged the branch yet?'],
    watchOut: '"I have fixed it yesterday" ✗ → "I fixed it yesterday" ✓',
  },
  {
    n: 4, month: 1,
    theme: 'How systems work', themeEs: 'Cómo funcionan los sistemas',
    grammar: 'Passive voice',
    tip: 'La voz pasiva (be + participio) se usa cuando importa la acción, no quién la hace. Es MUY común en documentación: "The request is validated", "The token is signed with a secret", "The data was deleted". Si quieres decir quién lo hace, usa "by".',
    examples: ['The password is hashed before it is saved.', 'The service was deployed last night.', 'Requests are handled by the controller.'],
    watchOut: '"The request is validate" ✗ → "The request is validated" ✓',
  },
  {
    n: 5, month: 2,
    theme: 'Errors & edge cases', themeEs: 'Errores y casos límite',
    grammar: 'Zero & first conditionals (if, when, unless)',
    tip: 'Condicional cero = siempre es verdad: If + presente, presente ("If the token expires, the API returns 401"). Primer condicional = posible en el futuro: If + presente, will + verbo ("If we cache this, the page will load faster"). Nunca uses "will" después de "if". "Unless" = "if not".',
    examples: ['If the input is invalid, the API returns a 400 error.', 'If you push now, the pipeline will fail.', 'The job does not run unless the flag is enabled.'],
    watchOut: '"If it will fail, …" ✗ → "If it fails, …" ✓',
  },
  {
    n: 6, month: 2,
    theme: 'Trade-offs', themeEs: 'Ventajas y desventajas',
    grammar: 'Comparatives, superlatives & quantifiers',
    tip: 'Adjetivos cortos: -er / the -est (faster, the fastest). Largos: more / the most (more scalable). Irregulares: good → better → the best; bad → worse → the worst. Con contables: many, fewer; con incontables: much, less ("fewer requests", "less memory").',
    examples: ['GraphQL is more flexible than REST for complex screens.', 'This query is the slowest one in the app.', 'We need fewer re-renders and less memory.'],
    watchOut: '"more fast" ✗ → "faster" ✓ · "more better" ✗ → "better" ✓',
  },
  {
    n: 7, month: 2,
    theme: 'Defining concepts', themeEs: 'Definir conceptos',
    grammar: 'Relative clauses (that, which, who, where)',
    tip: 'Para definir: "A middleware is a function THAT runs before the handler". Usa who para personas, which/that para cosas, where para lugares. En definiciones técnicas "that" es lo más natural. Con coma (información extra) se usa which, no that.',
    examples: ['An ORM is a library that maps tables to objects.', 'The developer who wrote this module left the company.', 'Docker Hub is the place where images are stored.'],
    watchOut: '"A hook is a function what…" ✗ → "A hook is a function that…" ✓',
  },
  {
    n: 8, month: 2,
    theme: 'Planning', themeEs: 'Planeación',
    grammar: 'Future forms (will, going to, present continuous)',
    tip: '"Going to" = plan o intención ya decidida ("We are going to migrate to Postgres 16"). "Will" = decisión en el momento, promesa o predicción ("I will check it now"). Presente continuo = cita o plan con fecha ("We are releasing on Friday").',
    examples: ['We are going to split the monolith next quarter.', 'Don\'t worry, I will review it after lunch.', 'We are meeting the client on Thursday.'],
    watchOut: '"I will to deploy" ✗ → "I will deploy" ✓',
  },
  {
    n: 9, month: 2,
    theme: 'Data & information', themeEs: 'Datos e información',
    grammar: 'Articles & countable / uncountable nouns',
    tip: 'Incontables en inglés (sin plural, sin "a"): information, feedback, advice, software, hardware, equipment, research, code (como masa), data (normalmente singular). Se cuentan con "a piece of". "a" ante sonido consonante, "an" ante sonido vocal: an API, an SQL query (/es/), a user (/yu/). Para hablar en general NO se usa "the": "Users hate slow apps".',
    examples: ['Can you give me some feedback on my code?', 'I need an API key.', 'Data is stored in two tables.'],
    watchOut: '"informations / feedbacks / softwares" ✗ · "The users hate…" (general) ✗',
  },
  {
    n: 10, month: 3,
    theme: 'Work style & teamwork', themeEs: 'Estilo de trabajo y equipo',
    grammar: 'Gerunds vs. infinitives',
    tip: 'Después de algunos verbos va -ing: enjoy, avoid, consider, finish, suggest, keep, mind ("I enjoy pairing"). Después de otros va to + verbo: decide, want, plan, need, agree, learn ("We decided to refactor"). Después de preposiciones SIEMPRE -ing: "I\'m good at debugging", "Thanks for helping", "I\'m used to working remotely".',
    examples: ['I avoid pushing directly to main.', 'We agreed to use TypeScript strict mode.', 'I am interested in learning Go.'],
    watchOut: '"I\'m used to work remotely" ✗ → "I\'m used to working remotely" ✓',
  },
  {
    n: 11, month: 3,
    theme: 'Hypotheticals & diplomacy', themeEs: 'Hipótesis y diplomacia',
    grammar: 'Second conditional & polite language (would, could)',
    tip: 'Segundo condicional = situación imaginaria: If + pasado, would + verbo ("If traffic grew 10x, I would add a load balancer"). En entrevistas te preguntan "What would you do if…?" — responde con would. Para sonar amable: "Could you…?", "Would it be possible to…?", "I would suggest…".',
    examples: ['If I had more time, I would add more tests.', 'Would it be possible to move the deadline?', 'I would start by measuring the problem.'],
    watchOut: '"If I would have time…" ✗ → "If I had time…" ✓',
  },
  {
    n: 12, month: 3,
    theme: 'Telling stories', themeEs: 'Contar historias',
    grammar: 'Linkers & narrative tenses (past continuous, past perfect)',
    tip: 'Para contar historias (STAR): pasado continuo para el contexto ("We were migrating the API when…"), pasado simple para las acciones, pasado perfecto para algo anterior ("The team had already released it"). Conectores: first, then, however, therefore, although, as a result, in the end.',
    examples: ['We were deploying when the database went down.', 'Although the deadline was tight, we delivered on time.', 'As a result, response time dropped by 40%.'],
    watchOut: '"However" no une dos frases con coma: usa punto o punto y coma antes.',
  },
  {
    n: 13, month: 3,
    theme: 'Interview-ready', themeEs: 'Listo para la entrevista',
    grammar: 'Reported speech & consolidation',
    tip: 'Para reportar lo que alguien dijo, el verbo suele ir un tiempo atrás: "We need more tests" → "She said (that) they needed more tests". Usa "told + persona" y "said (to persona)": "He told me…", "He said…". Para preguntas: "She asked if we could…" (sin invertir el orden).',
    examples: ['The client said they wanted a dark mode.', 'My manager told me the release was delayed.', 'She asked if I had experience with NestJS.'],
    watchOut: '"He said me…" ✗ → "He told me…" ✓',
  },
];

// Each week has 7 sessions: 5 lessons, 1 AI lesson (day 6) and a review (day 7).
export const SESSIONS_PER_WEEK = 7;
export const weekOf = (session: number) => Math.ceil(session / SESSIONS_PER_WEEK);
export const dayIndexOf = (session: number) => (session - 1) % SESSIONS_PER_WEEK; // 0 … 6
export const firstOfWeek = (week: number) => (week - 1) * SESSIONS_PER_WEEK + 1;
export const isSaturday = (session: number) => dayIndexOf(session) === SESSIONS_PER_WEEK - 1; // weekly review
export const isAiDay = (session: number) => dayIndexOf(session) === SESSIONS_PER_WEEK - 2;
export const DAY_NAMES = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'AI', 'Review'];
export const TOTAL_SESSIONS = 13 * SESSIONS_PER_WEEK;
