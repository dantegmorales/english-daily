// Interview question bank for a fullstack developer (React, NestJS, PostgreSQL,
// TypeScript) interviewing in English, often with US companies or remote teams.

export type QCategory = 'intro' | 'behavioral' | 'react' | 'backend' | 'database' | 'system' | 'closing';

export interface InterviewQuestion {
  id: string;
  category: QCategory;
  q: string;
  es: string; // what they really want to know (Spanish)
  tip: string; // one concrete tip
  followUp?: string;
  tags?: string[]; // story tags that fit (behavioral)
}

export const CATEGORY_LABEL: Record<QCategory, string> = {
  intro: 'Introduction',
  behavioral: 'Behavioral (STAR)',
  react: 'React & frontend',
  backend: 'Node & NestJS',
  database: 'PostgreSQL & data',
  system: 'System design',
  closing: 'Closing',
};

export const CATEGORY_ES: Record<QCategory, string> = {
  intro: 'Presentarte y tu trayectoria',
  behavioral: 'Situaciones reales: responde con una historia STAR',
  react: 'Preguntas técnicas de frontend',
  backend: 'Preguntas técnicas de backend',
  database: 'Bases de datos y modelado',
  system: 'Diseño de sistemas a nivel básico',
  closing: 'Cierre: preguntas, salario y disponibilidad',
};

export const STORY_TAGS = ['conflict', 'failure', 'deadline', 'feedback', 'leadership', 'learning', 'performance', 'teamwork', 'ambiguity', 'communication', 'proud'] as const;
export type StoryTag = (typeof STORY_TAGS)[number];

export const TAG_ES: Record<StoryTag, string> = {
  conflict: 'conflicto o desacuerdo',
  failure: 'error o fracaso',
  deadline: 'fecha límite',
  feedback: 'retroalimentación',
  leadership: 'liderazgo',
  learning: 'aprender rápido',
  performance: 'rendimiento',
  teamwork: 'trabajo en equipo',
  ambiguity: 'requisitos poco claros',
  communication: 'comunicación remota',
  proud: 'proyecto del que estás orgulloso',
};

export const QUESTIONS: InterviewQuestion[] = [
  // ---------- Intro (5) ----------
  {
    id: 'intro-1', category: 'intro',
    q: 'Tell me about yourself.',
    es: 'Quién eres profesionalmente, en 60–90 segundos, y por qué encajas en este puesto.',
    tip: 'Use present → past → future: what you do now, two relevant achievements, and why this role is your next step. Do not tell your life story.',
    followUp: 'What are you most proud of in your current role?',
  },
  {
    id: 'intro-2', category: 'intro',
    q: 'Walk me through your resume.',
    es: 'Recorre tu experiencia en orden y explica cada cambio de trabajo.',
    tip: 'One or two sentences per job: the product, your stack, one result with a number. Explain each move in a positive way.',
    followUp: 'Why did you move from that company to the next one?',
  },
  {
    id: 'intro-3', category: 'intro',
    q: 'What does a typical day look like in your current job?',
    es: 'Cómo trabajas en el día a día: reuniones, código, revisiones, comunicación.',
    tip: 'Mention the team size, your rituals (standup, code reviews) and the split between frontend and backend work.',
    followUp: 'Which part of your day do you enjoy the most?',
  },
  {
    id: 'intro-4', category: 'intro',
    q: 'Which project are you most proud of, and what was your role in it?',
    es: 'Un proyecto concreto y qué parte fue tuya, no del equipo.',
    tip: 'Name the problem, your specific contribution ("I built…", "I designed…") and a measurable result.',
    followUp: 'If you started that project again today, what would you do differently?',
    tags: ['proud'],
  },
  {
    id: 'intro-5', category: 'intro',
    q: 'Why are you interested in this position?',
    es: 'Qué te atrae del puesto y la empresa, más allá del salario.',
    tip: 'Connect two things from the job posting to your experience, and one thing you want to learn there.',
    followUp: 'What do you know about our product?',
  },

  // ---------- Behavioral (14) ----------
  {
    id: 'beh-1', category: 'behavioral',
    q: 'Tell me about a time you disagreed with a teammate. How did you handle it?',
    es: 'Cómo manejas desacuerdos sin conflicto personal.',
    tip: 'Show that you listened, used data or a small test to decide, and kept a good relationship. End with what the team learned.',
    followUp: 'What would you do if you still disagreed after the discussion?',
    tags: ['conflict', 'teamwork'],
  },
  {
    id: 'beh-2', category: 'behavioral',
    q: 'Tell me about a mistake you made at work. What happened next?',
    es: 'Si reconoces errores y aprendes de ellos.',
    tip: 'Pick a real but recoverable mistake. Spend most of the time on how you fixed it and what you changed so it would not happen again.',
    followUp: 'How did you communicate the mistake to your manager?',
    tags: ['failure'],
  },
  {
    id: 'beh-3', category: 'behavioral',
    q: 'Describe a time you had to deliver something with a very tight deadline.',
    es: 'Cómo priorizas y negocias alcance bajo presión.',
    tip: 'Explain how you cut scope or split the work, what you communicated early, and the result.',
    followUp: 'What did you decide not to do, and why?',
    tags: ['deadline'],
  },
  {
    id: 'beh-4', category: 'behavioral',
    q: 'Tell me about a time you received difficult feedback.',
    es: 'Si aceptas críticas y cambias tu forma de trabajar.',
    tip: 'Quote the feedback briefly, show your first reaction honestly, then the concrete change you made.',
    followUp: 'How do you give feedback to other people?',
    tags: ['feedback'],
  },
  {
    id: 'beh-5', category: 'behavioral',
    q: 'Tell me about a time you took the lead on something without being asked.',
    es: 'Iniciativa y liderazgo aunque no seas jefe.',
    tip: 'Leadership can be small: improving a process, a tool or the documentation. Show the impact on the team.',
    followUp: 'How did you get other people to follow your idea?',
    tags: ['leadership', 'proud'],
  },
  {
    id: 'beh-6', category: 'behavioral',
    q: 'Tell me about a time you had to learn a new technology very quickly.',
    es: 'Cómo aprendes rápido algo nuevo cuando el proyecto lo necesita.',
    tip: 'Describe your method: official docs, a small prototype, asking an expert. Say how long it took to be productive.',
    followUp: 'How do you keep up to date with new tools?',
    tags: ['learning'],
  },
  {
    id: 'beh-7', category: 'behavioral',
    q: 'Describe a situation where you disagreed with a technical decision made by your lead or your manager.',
    es: 'Si sabes defender una opinión con respeto y luego comprometerte.',
    tip: 'Use "disagree and commit": you raised the concern with data, accepted the decision, and helped it succeed.',
    followUp: 'Looking back, who was right?',
    tags: ['conflict', 'communication'],
  },
  {
    id: 'beh-8', category: 'behavioral',
    q: 'How do you prioritize when you have several urgent tasks at the same time?',
    es: 'Tu método para priorizar y comunicar cuando todo es urgente.',
    tip: 'Mention impact versus effort, asking the stakeholder which one matters most, and making trade-offs visible.',
    followUp: 'Tell me about a time when you had to say no to a request.',
    tags: ['deadline', 'communication'],
  },
  {
    id: 'beh-9', category: 'behavioral',
    q: 'Tell me about a time something you built broke in production.',
    es: 'Cómo reaccionas ante un incidente y qué aprendes.',
    tip: 'Follow the timeline: detect, mitigate (rollback or hotfix), find the root cause, prevent it next time. Stay blameless.',
    followUp: 'What monitoring or tests did you add afterwards?',
    tags: ['failure', 'performance'],
  },
  {
    id: 'beh-10', category: 'behavioral',
    q: 'Tell me about a time you helped a teammate who was struggling.',
    es: 'Si colaboras y compartes conocimiento.',
    tip: 'Show how you helped without taking over: pairing, a short guide, unblocking them. Mention what they achieved.',
    followUp: 'How do you onboard new developers?',
    tags: ['teamwork', 'leadership'],
  },
  {
    id: 'beh-11', category: 'behavioral',
    q: 'Describe a project where the requirements were unclear. What did you do?',
    es: 'Cómo manejas la ambigüedad y aclaras requisitos.',
    tip: 'Explain the questions you asked, the small prototype or mockup you used to confirm, and how you wrote down the agreement.',
    followUp: 'How do you document decisions?',
    tags: ['ambiguity', 'communication'],
  },
  {
    id: 'beh-12', category: 'behavioral',
    q: 'How do you communicate with a team that works in different time zones?',
    es: 'Comunicación asíncrona y remota en inglés.',
    tip: 'Give concrete habits: complete async messages, written updates, clear PR descriptions, overlapping hours for calls.',
    followUp: 'Tell me about a misunderstanding in a remote team and how you solved it.',
    tags: ['communication', 'teamwork'],
  },
  {
    id: 'beh-13', category: 'behavioral',
    q: 'Tell me about a time you improved the performance of an application.',
    es: 'Un caso real de optimización con números antes y después.',
    tip: 'Measure → find the bottleneck → fix → measure again. Give the numbers (for example, from 4 s to 600 ms).',
    followUp: 'How did you find the bottleneck?',
    tags: ['performance', 'proud'],
  },
  {
    id: 'beh-14', category: 'behavioral',
    q: 'Why are you looking to leave your current job?',
    es: 'Tu motivo para cambiar, sin hablar mal de tu empresa actual.',
    tip: 'Stay positive and forward-looking: growth, bigger products, an international team. Never criticize your current employer.',
    followUp: 'What would make you stay in a company for many years?',
    tags: ['learning'],
  },

  // ---------- React & frontend (8) ----------
  {
    id: 'react-1', category: 'react',
    q: 'What is the difference between props and state in React?',
    es: 'Conceptos básicos de React explicados con claridad.',
    tip: 'Props come from the parent and are read-only; state belongs to the component and changes over time. Give a tiny example.',
    followUp: 'When would you lift state up to a parent component?',
  },
  {
    id: 'react-2', category: 'react',
    q: 'How does useEffect work, and what is the dependency array for?',
    es: 'Si entiendes efectos secundarios y cuándo se ejecutan.',
    tip: 'It runs after render; the dependency array controls when it runs again; mention the cleanup function and a common bug with missing dependencies.',
    followUp: 'When would you not need useEffect at all?',
  },
  {
    id: 'react-3', category: 'react',
    q: 'A page in your React app feels slow. How would you find and fix the problem?',
    es: 'Tu proceso de diagnóstico de rendimiento en el frontend.',
    tip: 'Start with measuring: React DevTools Profiler and the network tab. Then options: memoization, moving state down, virtualization, code splitting.',
    followUp: 'When can useMemo make things worse?',
  },
  {
    id: 'react-4', category: 'react',
    q: 'How do you manage state in a medium-size React application?',
    es: 'Tu criterio para elegir herramientas de estado.',
    tip: 'Separate server state (TanStack Query) from client state (useState, Context, Zustand). Explain why, not only which library.',
    followUp: 'When would you choose Redux Toolkit?',
  },
  {
    id: 'react-5', category: 'react',
    q: 'What are keys in React lists, and why should you avoid using the index as a key?',
    es: 'Detalle técnico que revela si entiendes la reconciliación.',
    tip: 'Keys help React match items between renders; with an index, reordering or deleting items can mix up state and inputs.',
  },
  {
    id: 'react-6', category: 'react',
    q: 'How do you handle forms and validation in React?',
    es: 'Cómo construyes formularios robustos.',
    tip: 'Mention controlled versus uncontrolled inputs, a library like React Hook Form with a schema (Zod), and validating again on the server.',
    followUp: 'How do you show server-side validation errors in the form?',
  },
  {
    id: 'react-7', category: 'react',
    q: 'How do you make a web app accessible?',
    es: 'Accesibilidad práctica, no solo teoría.',
    tip: 'Semantic HTML, labels, keyboard navigation, visible focus, color contrast, and testing with a screen reader or axe.',
    followUp: 'Tell me about an accessibility problem you fixed.',
  },
  {
    id: 'react-8', category: 'react',
    q: 'How do you test your frontend code?',
    es: 'Tu estrategia de pruebas en el frontend.',
    tip: 'Unit tests for logic, React Testing Library for components (test behavior, not implementation), and a few end-to-end tests with Playwright or Cypress.',
    followUp: 'What do you not test, and why?',
  },

  // ---------- Node & NestJS (8) ----------
  {
    id: 'back-1', category: 'backend',
    q: 'How is a NestJS application organized?',
    es: 'Si conoces la arquitectura de NestJS.',
    tip: 'Modules group features, controllers handle requests, providers (services) contain business logic, and dependency injection connects them.',
    followUp: 'Why is dependency injection useful for testing?',
  },
  {
    id: 'back-2', category: 'backend',
    q: 'What happens in NestJS between the moment a request arrives and the moment the controller runs?',
    es: 'El ciclo de vida de una petición en NestJS.',
    tip: 'Middleware → guards → interceptors (before) → pipes → controller; then interceptors (after) and exception filters for errors.',
    followUp: 'Where would you put authentication, and where validation?',
  },
  {
    id: 'back-3', category: 'backend',
    q: 'How do you validate request data in a NestJS API?',
    es: 'Validación de entrada y seguridad básica.',
    tip: 'DTOs with class-validator and a global ValidationPipe with whitelist and forbidNonWhitelisted. Never trust the client.',
  },
  {
    id: 'back-4', category: 'backend',
    q: 'How would you implement authentication in an API?',
    es: 'Autenticación segura de punta a punta.',
    tip: 'Hash passwords with bcrypt or argon2, issue short-lived access tokens (JWT) plus refresh tokens, and protect routes with guards. Mention HTTPS and token storage.',
    followUp: 'Where should the frontend store the tokens, and why?',
  },
  {
    id: 'back-5', category: 'backend',
    q: 'How do you handle errors in a Node.js or NestJS API?',
    es: 'Manejo consistente de errores y logs.',
    tip: 'Throw HTTP exceptions with clear messages, use a global exception filter for a consistent format, and log unexpected errors with context.',
  },
  {
    id: 'back-6', category: 'backend',
    q: 'Explain the event loop in Node.js in simple words.',
    es: 'Concepto fundamental de Node: concurrencia en un solo hilo.',
    tip: 'Node runs JavaScript on one thread; I/O is handled asynchronously and callbacks wait in queues. CPU-heavy work blocks everything, so move it to workers or queues.',
    followUp: 'What would you do with a CPU-heavy task like generating large PDFs?',
  },
  {
    id: 'back-7', category: 'backend',
    q: 'When would you use a queue or background job in a backend?',
    es: 'Procesos asíncronos y experiencia real.',
    tip: 'For slow or unreliable work that the user should not wait for: emails, reports, image processing, third-party calls. Mention retries and idempotency.',
    followUp: 'How do you make sure a job is not processed twice?',
  },
  {
    id: 'back-8', category: 'backend',
    q: 'REST or GraphQL: which one would you choose for a new project, and why?',
    es: 'Si sabes argumentar ventajas y desventajas.',
    tip: 'There is no single answer: compare clients, data shape, caching and team experience, then decide for a concrete scenario.',
  },

  // ---------- PostgreSQL & data (6) ----------
  {
    id: 'db-1', category: 'database',
    q: 'A query is slow in PostgreSQL. What steps do you follow?',
    es: 'Diagnóstico de consultas lentas.',
    tip: 'Run EXPLAIN ANALYZE, look for sequential scans on big tables, check indexes, avoid N+1 queries, and measure again after the change.',
    followUp: 'When can an index make performance worse?',
  },
  {
    id: 'db-2', category: 'database',
    q: 'What is a database transaction, and when do you need one?',
    es: 'Transacciones y consistencia de datos.',
    tip: 'A group of operations that succeed or fail together (atomicity). Example: creating an order and reducing stock at the same time.',
    followUp: 'What isolation level does PostgreSQL use by default?',
  },
  {
    id: 'db-3', category: 'database',
    q: 'How would you design the tables for a simple booking system?',
    es: 'Modelado de datos y relaciones.',
    tip: 'Name the entities (users, resources, bookings), the relationships and foreign keys, and how you prevent double bookings (constraint or transaction).',
    followUp: 'How would you prevent two people from booking the same slot?',
  },
  {
    id: 'db-4', category: 'database',
    q: 'What is the N+1 query problem, and how do you avoid it?',
    es: 'Un problema clásico de ORMs.',
    tip: 'One query for a list plus one extra query per item. Fix it with joins, eager loading or batching, and detect it with query logs.',
  },
  {
    id: 'db-5', category: 'database',
    q: 'How do you handle database migrations in a team?',
    es: 'Cambios de esquema seguros en producción.',
    tip: 'Versioned migrations in the repository, never edit applied ones, small changes, and multi-step changes for renames on big tables.',
  },
  {
    id: 'db-6', category: 'database',
    q: 'When would you choose a NoSQL database instead of PostgreSQL?',
    es: 'Criterio para elegir bases de datos.',
    tip: 'Mention flexible documents, very high write volume or simple key-value lookups, and that PostgreSQL with JSONB covers many cases.',
  },

  // ---------- System design light (5) ----------
  {
    id: 'sys-1', category: 'system',
    q: 'How would you design a URL shortener?',
    es: 'Diseño de sistemas clásico a nivel básico.',
    tip: 'Ask about scale first. Then: create and redirect endpoints, code generation, database, a cache for reads, and how you would scale it.',
    followUp: 'How would you handle 100 times more traffic?',
  },
  {
    id: 'sys-2', category: 'system',
    q: 'How would you design a notifications system that sends emails and push messages?',
    es: 'Colas, reintentos y proveedores externos.',
    tip: 'Use a queue, separate workers per channel, retries with backoff, user preferences, and idempotency to avoid duplicates.',
    followUp: 'What happens if the email provider is down for an hour?',
  },
  {
    id: 'sys-3', category: 'system',
    q: 'Your API traffic will grow ten times next month. What would you do?',
    es: 'Escalabilidad con criterio y medición.',
    tip: 'Measure first to find the bottleneck; then stateless instances behind a load balancer, caching, connection pooling, read replicas and queues.',
  },
  {
    id: 'sys-4', category: 'system',
    q: 'Monolith or microservices for a new product with a team of five developers?',
    es: 'Si evitas la sobreingeniería.',
    tip: 'Recommend a modular monolith, explain the cost of microservices, and when you would extract a service later.',
  },
  {
    id: 'sys-5', category: 'system',
    q: 'How would you add caching to an application, and what problems can it create?',
    es: 'Caché y datos desactualizados.',
    tip: 'Cache-aside with Redis and a TTL; explain invalidation and stale data, and that you measure before adding a cache.',
    followUp: 'How do you invalidate the cache when data changes?',
  },

  // ---------- Closing (4) ----------
  {
    id: 'close-1', category: 'closing',
    q: 'Do you have any questions for us?',
    es: 'Siempre ten 3 preguntas listas: muestran interés.',
    tip: 'Ask about the team, a typical week, how success is measured in the first 90 days, or the biggest technical challenge right now.',
  },
  {
    id: 'close-2', category: 'closing',
    q: 'What are your salary expectations?',
    es: 'Dar un rango con seguridad, basado en investigación.',
    tip: 'Give a researched range and a reason ("Based on my experience with React, NestJS and PostgreSQL…"), or politely ask for their budget first.',
    followUp: 'Would you accept a contractor role instead of an employee role?',
  },
  {
    id: 'close-3', category: 'closing',
    q: 'When could you start, and how many hours of overlap can you have with our time zone?',
    es: 'Disponibilidad y horario en equipos remotos.',
    tip: 'Give a clear date (including your notice period) and the exact hours you can overlap with their time zone.',
  },
  {
    id: 'close-4', category: 'closing',
    q: 'Why should we hire you?',
    es: 'Tu cierre: el resumen de por qué eres buena opción.',
    tip: 'Three points: relevant stack experience, one proof with a number, and how you work with a team. Keep it under one minute.',
  },
];
