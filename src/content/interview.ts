// Interview question bank for a fullstack developer (React, NestJS, PostgreSQL,
// TypeScript) interviewing in English, often with US companies or remote teams.

export type QCategory = 'intro' | 'behavioral' | 'react' | 'backend' | 'database' | 'system' | 'closing';

export interface InterviewQuestion {
  id: string;
  category: QCategory;
  q: string;
  focus: string; // what they really want to know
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

export const CATEGORY_HELP: Record<QCategory, string> = {
  intro: 'Introduce yourself and your career',
  behavioral: 'Real situations: answer with a STAR story',
  react: 'Technical frontend questions',
  backend: 'Technical backend questions',
  database: 'Databases and data modeling',
  system: 'Basic system design',
  closing: 'Closing: your questions, salary and start date',
};

export const STORY_TAGS = ['conflict', 'failure', 'deadline', 'feedback', 'leadership', 'learning', 'performance', 'teamwork', 'ambiguity', 'communication', 'proud'] as const;
export type StoryTag = (typeof STORY_TAGS)[number];

export const TAG_HELP: Record<StoryTag, string> = {
  conflict: 'conflict or disagreement',
  failure: 'mistake or failure',
  deadline: 'deadline',
  feedback: 'feedback',
  leadership: 'leadership',
  learning: 'learning fast',
  performance: 'performance',
  teamwork: 'teamwork',
  ambiguity: 'unclear requirements',
  communication: 'remote communication',
  proud: 'a project you are proud of',
};

export const QUESTIONS: InterviewQuestion[] = [
  // ---------- Intro (5) ----------
  {
    id: 'intro-1', category: 'intro',
    q: 'Tell me about yourself.',
    focus: 'Who you are at work, in 60–90 seconds, and why you are a good fit for this role.',
    tip: 'Use present → past → future: what you do now, two relevant achievements, and why this role is your next step. Do not tell your life story.',
    followUp: 'What are you most proud of in your current role?',
  },
  {
    id: 'intro-2', category: 'intro',
    q: 'Walk me through your resume.',
    focus: 'Go through your experience in order and explain each job change.',
    tip: 'One or two sentences per job: the product, your stack, one result with a number. Explain each move in a positive way.',
    followUp: 'Why did you move from that company to the next one?',
  },
  {
    id: 'intro-3', category: 'intro',
    q: 'What does a typical day look like in your current job?',
    focus: 'How you work every day: meetings, code, reviews, communication.',
    tip: 'Mention the team size, your rituals (standup, code reviews) and the split between frontend and backend work.',
    followUp: 'Which part of your day do you enjoy the most?',
  },
  {
    id: 'intro-4', category: 'intro',
    q: 'Which project are you most proud of, and what was your role in it?',
    focus: 'One specific project, and which part was yours, not the team\'s.',
    tip: 'Name the problem, your specific contribution ("I built…", "I designed…") and a measurable result.',
    followUp: 'If you started that project again today, what would you do differently?',
    tags: ['proud'],
  },
  {
    id: 'intro-5', category: 'intro',
    q: 'Why are you interested in this position?',
    focus: 'What you like about the role and the company, not only the salary.',
    tip: 'Connect two things from the job posting to your experience, and one thing you want to learn there.',
    followUp: 'What do you know about our product?',
  },

  // ---------- Behavioral (14) ----------
  {
    id: 'beh-1', category: 'behavioral',
    q: 'Tell me about a time you disagreed with a teammate. How did you handle it?',
    focus: 'How you handle disagreements without personal conflict.',
    tip: 'Show that you listened, used data or a small test to decide, and kept a good relationship. End with what the team learned.',
    followUp: 'What would you do if you still disagreed after the discussion?',
    tags: ['conflict', 'teamwork'],
  },
  {
    id: 'beh-2', category: 'behavioral',
    q: 'Tell me about a mistake you made at work. What happened next?',
    focus: 'If you accept your mistakes and learn from them.',
    tip: 'Pick a real but recoverable mistake. Spend most of the time on how you fixed it and what you changed so it would not happen again.',
    followUp: 'How did you communicate the mistake to your manager?',
    tags: ['failure'],
  },
  {
    id: 'beh-3', category: 'behavioral',
    q: 'Describe a time you had to deliver something with a very tight deadline.',
    focus: 'How you set priorities and agree on scope under pressure.',
    tip: 'Explain how you cut scope or split the work, what you communicated early, and the result.',
    followUp: 'What did you decide not to do, and why?',
    tags: ['deadline'],
  },
  {
    id: 'beh-4', category: 'behavioral',
    q: 'Tell me about a time you received difficult feedback.',
    focus: 'If you accept criticism and change the way you work.',
    tip: 'Quote the feedback briefly, show your first reaction honestly, then the concrete change you made.',
    followUp: 'How do you give feedback to other people?',
    tags: ['feedback'],
  },
  {
    id: 'beh-5', category: 'behavioral',
    q: 'Tell me about a time you took the lead on something without being asked.',
    focus: 'Initiative and leadership, even if you are not a manager.',
    tip: 'Leadership can be small: improving a process, a tool or the documentation. Show the impact on the team.',
    followUp: 'How did you get other people to follow your idea?',
    tags: ['leadership', 'proud'],
  },
  {
    id: 'beh-6', category: 'behavioral',
    q: 'Tell me about a time you had to learn a new technology very quickly.',
    focus: 'How you learn something new fast when the project needs it.',
    tip: 'Describe your method: official docs, a small prototype, asking an expert. Say how long it took to be productive.',
    followUp: 'How do you keep up to date with new tools?',
    tags: ['learning'],
  },
  {
    id: 'beh-7', category: 'behavioral',
    q: 'Describe a situation where you disagreed with a technical decision made by your lead or your manager.',
    focus: 'If you can defend your opinion with respect and then commit to the decision.',
    tip: 'Use "disagree and commit": you raised the concern with data, accepted the decision, and helped it succeed.',
    followUp: 'Looking back, who was right?',
    tags: ['conflict', 'communication'],
  },
  {
    id: 'beh-8', category: 'behavioral',
    q: 'How do you prioritize when you have several urgent tasks at the same time?',
    focus: 'Your method to set priorities and communicate when everything is urgent.',
    tip: 'Mention impact versus effort, asking the stakeholder which one matters most, and making trade-offs visible.',
    followUp: 'Tell me about a time when you had to say no to a request.',
    tags: ['deadline', 'communication'],
  },
  {
    id: 'beh-9', category: 'behavioral',
    q: 'Tell me about a time something you built broke in production.',
    focus: 'How you react to an incident and what you learn from it.',
    tip: 'Follow the timeline: detect, mitigate (rollback or hotfix), find the root cause, prevent it next time. Stay blameless.',
    followUp: 'What monitoring or tests did you add afterwards?',
    tags: ['failure', 'performance'],
  },
  {
    id: 'beh-10', category: 'behavioral',
    q: 'Tell me about a time you helped a teammate who was struggling.',
    focus: 'If you work well with others and share what you know.',
    tip: 'Show how you helped without taking over: pairing, a short guide, unblocking them. Mention what they achieved.',
    followUp: 'How do you onboard new developers?',
    tags: ['teamwork', 'leadership'],
  },
  {
    id: 'beh-11', category: 'behavioral',
    q: 'Describe a project where the requirements were unclear. What did you do?',
    focus: 'How you handle unclear situations and make the requirements clear.',
    tip: 'Explain the questions you asked, the small prototype or mockup you used to confirm, and how you wrote down the agreement.',
    followUp: 'How do you document decisions?',
    tags: ['ambiguity', 'communication'],
  },
  {
    id: 'beh-12', category: 'behavioral',
    q: 'How do you communicate with a team that works in different time zones?',
    focus: 'Async and remote communication in English.',
    tip: 'Give concrete habits: complete async messages, written updates, clear PR descriptions, overlapping hours for calls.',
    followUp: 'Tell me about a misunderstanding in a remote team and how you solved it.',
    tags: ['communication', 'teamwork'],
  },
  {
    id: 'beh-13', category: 'behavioral',
    q: 'Tell me about a time you improved the performance of an application.',
    focus: 'A real optimization example, with numbers before and after.',
    tip: 'Measure → find the bottleneck → fix → measure again. Give the numbers (for example, from 4 s to 600 ms).',
    followUp: 'How did you find the bottleneck?',
    tags: ['performance', 'proud'],
  },
  {
    id: 'beh-14', category: 'behavioral',
    q: 'Why are you looking to leave your current job?',
    focus: 'Why you want to change jobs, without saying bad things about your current company.',
    tip: 'Stay positive and forward-looking: growth, bigger products, an international team. Never criticize your current employer.',
    followUp: 'What would make you stay in a company for many years?',
    tags: ['learning'],
  },

  // ---------- React & frontend (8) ----------
  {
    id: 'react-1', category: 'react',
    q: 'What is the difference between props and state in React?',
    focus: 'Basic React concepts, explained clearly.',
    tip: 'Props come from the parent and are read-only; state belongs to the component and changes over time. Give a tiny example.',
    followUp: 'When would you lift state up to a parent component?',
  },
  {
    id: 'react-2', category: 'react',
    q: 'How does useEffect work, and what is the dependency array for?',
    focus: 'If you understand side effects and when they run.',
    tip: 'It runs after render; the dependency array controls when it runs again; mention the cleanup function and a common bug with missing dependencies.',
    followUp: 'When would you not need useEffect at all?',
  },
  {
    id: 'react-3', category: 'react',
    q: 'A page in your React app feels slow. How would you find and fix the problem?',
    focus: 'How you find and fix performance problems in the frontend.',
    tip: 'Start with measuring: React DevTools Profiler and the network tab. Then options: moving state down, memoization (by hand or with the React Compiler), virtualization, code splitting.',
    followUp: 'When can useMemo make things worse?',
  },
  {
    id: 'react-4', category: 'react',
    q: 'How do you manage state in a medium-size React application?',
    focus: 'How you choose tools to manage state.',
    tip: 'Separate server state (TanStack Query) from client state (useState, Context, Zustand). Explain why, not only which library.',
    followUp: 'When would you choose Redux Toolkit?',
  },
  {
    id: 'react-5', category: 'react',
    q: 'What are keys in React lists, and why should you avoid using the index as a key?',
    focus: 'A technical detail that shows if you understand reconciliation.',
    tip: 'Keys help React match items between renders; with an index, reordering or deleting items can mix up state and inputs.',
  },
  {
    id: 'react-6', category: 'react',
    q: 'How do you handle forms and validation in React?',
    focus: 'How you build strong, reliable forms.',
    tip: 'Mention controlled versus uncontrolled inputs, a library like React Hook Form with a schema (Zod), and validating again on the server.',
    followUp: 'How do you show server-side validation errors in the form?',
  },
  {
    id: 'react-7', category: 'react',
    q: 'How do you make a web app accessible?',
    focus: 'Practical accessibility, not only theory.',
    tip: 'Semantic HTML, labels, keyboard navigation, visible focus, color contrast, and testing with a screen reader or axe.',
    followUp: 'Tell me about an accessibility problem you fixed.',
  },
  {
    id: 'react-8', category: 'react',
    q: 'How do you test your frontend code?',
    focus: 'Your testing plan for the frontend.',
    tip: 'Unit tests for logic, React Testing Library for components (test behavior, not implementation), and a few end-to-end tests with Playwright or Cypress.',
    followUp: 'What do you not test, and why?',
  },

  // ---------- Node & NestJS (8) ----------
  {
    id: 'back-1', category: 'backend',
    q: 'How is a NestJS application organized?',
    focus: 'If you know the NestJS architecture.',
    tip: 'Modules group features, controllers handle requests, providers (services) contain business logic, and dependency injection connects them.',
    followUp: 'Why is dependency injection useful for testing?',
  },
  {
    id: 'back-2', category: 'backend',
    q: 'What happens in NestJS between the moment a request arrives and the moment the controller runs?',
    focus: 'The life cycle of a request in NestJS.',
    tip: 'Middleware → guards → interceptors (before) → pipes → controller; then interceptors (after) and exception filters for errors.',
    followUp: 'Where would you put authentication, and where validation?',
  },
  {
    id: 'back-3', category: 'backend',
    q: 'How do you validate request data in a NestJS API?',
    focus: 'Input validation and basic security.',
    tip: 'DTOs with class-validator and a global ValidationPipe with whitelist and forbidNonWhitelisted. Never trust the client.',
  },
  {
    id: 'back-4', category: 'backend',
    q: 'How would you implement authentication in an API?',
    focus: 'Secure authentication from start to end.',
    tip: 'Hash passwords with bcrypt or argon2, issue short-lived access tokens (JWT) plus refresh tokens, and protect routes with guards. Mention HTTPS and token storage.',
    followUp: 'Where should the frontend store the tokens, and why?',
  },
  {
    id: 'back-5', category: 'backend',
    q: 'How do you handle errors in a Node.js or NestJS API?',
    focus: 'Consistent error handling and logs.',
    tip: 'Throw HTTP exceptions with clear messages, use a global exception filter for a consistent format, and log unexpected errors with context.',
  },
  {
    id: 'back-6', category: 'backend',
    q: 'Explain the event loop in Node.js in simple words.',
    focus: 'A key Node concept: concurrency on a single thread.',
    tip: 'Node runs JavaScript on one thread; I/O is handled asynchronously and callbacks wait in queues. CPU-heavy work blocks everything, so move it to workers or queues.',
    followUp: 'What would you do with a CPU-heavy task like generating large PDFs?',
  },
  {
    id: 'back-7', category: 'backend',
    q: 'When would you use a queue or background job in a backend?',
    focus: 'Async processes and real experience with them.',
    tip: 'For slow or unreliable work that the user should not wait for: emails, reports, image processing, third-party calls. Mention retries and idempotency.',
    followUp: 'How do you make sure a job is not processed twice?',
  },
  {
    id: 'back-8', category: 'backend',
    q: 'REST or GraphQL: which one would you choose for a new project, and why?',
    focus: 'If you can explain pros and cons.',
    tip: 'There is no single answer: compare clients, data shape, caching and team experience, then decide for a concrete scenario.',
  },

  // ---------- PostgreSQL & data (6) ----------
  {
    id: 'db-1', category: 'database',
    q: 'A query is slow in PostgreSQL. What steps do you follow?',
    focus: 'How you find the cause of slow queries.',
    tip: 'Run EXPLAIN ANALYZE, look for sequential scans on big tables, check indexes, avoid N+1 queries, and measure again after the change.',
    followUp: 'When can an index make performance worse?',
  },
  {
    id: 'db-2', category: 'database',
    q: 'What is a database transaction, and when do you need one?',
    focus: 'Transactions and data consistency.',
    tip: 'A group of operations that succeed or fail together (atomicity). Example: creating an order and reducing stock at the same time.',
    followUp: 'What isolation level does PostgreSQL use by default?',
  },
  {
    id: 'db-3', category: 'database',
    q: 'How would you design the tables for a simple booking system?',
    focus: 'Data modeling and relationships.',
    tip: 'Name the entities (users, resources, bookings), the relationships and foreign keys, and how you prevent double bookings (constraint or transaction).',
    followUp: 'How would you prevent two people from booking the same slot?',
  },
  {
    id: 'db-4', category: 'database',
    q: 'What is the N+1 query problem, and how do you avoid it?',
    focus: 'A classic ORM problem.',
    tip: 'One query for a list plus one extra query per item. Fix it with joins, eager loading or batching, and detect it with query logs.',
  },
  {
    id: 'db-5', category: 'database',
    q: 'How do you handle database migrations in a team?',
    focus: 'Safe schema changes in production.',
    tip: 'Versioned migrations in the repository, never edit applied ones, small changes, and multi-step changes for renames on big tables.',
  },
  {
    id: 'db-6', category: 'database',
    q: 'When would you choose a NoSQL database instead of PostgreSQL?',
    focus: 'How you choose a database.',
    tip: 'Mention flexible documents, very high write volume or simple key-value lookups, and that PostgreSQL with JSONB covers many cases.',
  },

  // ---------- System design light (5) ----------
  {
    id: 'sys-1', category: 'system',
    q: 'How would you design a URL shortener?',
    focus: 'A classic system design question, at a basic level.',
    tip: 'Ask about scale first. Then: create and redirect endpoints, code generation, database, a cache for reads, and how you would scale it.',
    followUp: 'How would you handle 100 times more traffic?',
  },
  {
    id: 'sys-2', category: 'system',
    q: 'How would you design a notifications system that sends emails and push messages?',
    focus: 'Queues, retries and external providers.',
    tip: 'Use a queue, separate workers per channel, retries with backoff, user preferences, and idempotency to avoid duplicates.',
    followUp: 'What happens if the email provider is down for an hour?',
  },
  {
    id: 'sys-3', category: 'system',
    q: 'Your API traffic will grow ten times next month. What would you do?',
    focus: 'Scaling with clear reasons and measurements.',
    tip: 'Measure first to find the bottleneck; then stateless instances behind a load balancer, caching, connection pooling, read replicas and queues.',
  },
  {
    id: 'sys-4', category: 'system',
    q: 'Monolith or microservices for a new product with a team of five developers?',
    focus: 'If you avoid over-engineering.',
    tip: 'Recommend a modular monolith, explain the cost of microservices, and when you would extract a service later.',
  },
  {
    id: 'sys-5', category: 'system',
    q: 'How would you add caching to an application, and what problems can it create?',
    focus: 'Caching and old (stale) data.',
    tip: 'Cache-aside with Redis and a TTL; explain invalidation and stale data, and that you measure before adding a cache.',
    followUp: 'How do you invalidate the cache when data changes?',
  },

  // ---------- Closing (4) ----------
  {
    id: 'close-1', category: 'closing',
    q: 'Do you have any questions for us?',
    focus: 'Always have 3 questions ready. They show interest.',
    tip: 'Ask about the team, a typical week, how success is measured in the first 90 days, or the biggest technical challenge right now.',
  },
  {
    id: 'close-2', category: 'closing',
    q: 'What are your salary expectations?',
    focus: 'Give a salary range with confidence, based on research.',
    tip: 'Give a researched range and a reason ("Based on my experience with React, NestJS and PostgreSQL…"), or politely ask for their budget first.',
    followUp: 'Would you accept a contractor role instead of an employee role?',
  },
  {
    id: 'close-3', category: 'closing',
    q: 'When could you start, and how many hours of overlap can you have with our time zone?',
    focus: 'When you can start, and your working hours in remote teams.',
    tip: 'Give a clear date (including your notice period) and the exact hours you can overlap with their time zone.',
  },
  {
    id: 'close-4', category: 'closing',
    q: 'Why should we hire you?',
    focus: 'Your final answer: a short summary of why you are a good choice.',
    tip: 'Three points: relevant stack experience, one proof with a number, and how you work with a team. Keep it under one minute.',
  },
];
