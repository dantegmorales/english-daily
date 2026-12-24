export interface MCQuestion {
  id: string;
  kind: 'mc';
  prompt: string;
  options: string[]; // as authored; options[answer] is correct
  answer: number;
}

export interface OpenQuestion {
  id: string;
  kind: 'open';
  prompt: string;
  model: string;
}

export type Question = MCQuestion | OpenQuestion;

export interface VocabItem {
  id: string;
  term: string;
  es: string;
  def: string;
  example: string;
}

export interface ErrorItem {
  id: string;
  before: string;
  wrong: string;
  right: string;
  after: string;
  why: string;
}

export interface GapItem {
  id: string;
  before: string;
  after: string;
  answers: string[];
  hint: string;
}

export type SpeakKind = 'roleplay' | 'conversation' | 'interview' | 'explain';

export interface SpeakTask {
  kind: SpeakKind;
  aiRole: string;
  userRole: string;
  situation: string;
  goal: string;
  usesReading?: boolean;
}

export interface MockTask {
  kind: string;
  interviewer: string;
  questions: string[];
}

export interface WriteTask {
  prompt: string;
  model: string;
  usesReading?: boolean;
}

export interface ReadingMaterial {
  title: string;
  paragraphs: string[];
  code?: CodeSample; // the code that the text talks about (library)
}

/** One tense in its three forms, for the grammar note. */
export interface TenseForm {
  name: string;
  yes: string;
  no: string;
  question: string;
}

/** A few lines of code that a library lesson talks about. */
export interface CodeSample {
  title: string;
  code: string;
}

export type Pose = 'stand' | 'walk' | 'run' | 'work' | 'cook' | 'read' | 'phone' | 'sleep' | 'wait' | 'think' | 'talk' | 'happy' | 'sad';
export type FlowIcon = 'person' | 'people' | 'thing' | 'unknown';

/** Something on the line Past | Now | Future. The places go from 0 (far past) to 50 (now) and 100 (far future). */
export interface TimeMark {
  text: string; // a sentence, with *the grammar* between asterisks
  at?: number; // a single event
  from?: number; // an action that lasts, from here
  to?: number; // to here
  repeat?: boolean; // separate dots: a habit
  open?: boolean; // the bar ends in an arrow: it goes on
  unreal?: boolean; // imagined: it did not happen
  pose?: Pose; // the person on the line
  label?: string; // a few words under the mark
}
export interface OrderWord {
  text: string;
  role: 'subject' | 'helper' | 'verb' | 'object' | 'question' | 'other';
  key?: string; // the same key in two rows is the same word: an arrow joins them
}
export interface FlowStep {
  from: string;
  icon?: FlowIcon;
  action: string;
  to: string;
  toIcon?: FlowIcon;
  text: string;
  focus?: 'from' | 'to'; // the part that the sentence starts with
}

/** A drawing of a grammar explanation. The app draws it from this data (components/GrammarVisual.tsx). */
export type Visual =
  | { kind: 'timeline'; title: string; marks: TimeMark[] }
  | { kind: 'order'; title: string; rows: { name: string; words: OrderWord[] }[] }
  | { kind: 'flow'; title: string; steps: FlowStep[] }
  | { kind: 'scale'; title: string; low: string; high: string; items: { word: string; value: number; text: string }[] }
  | { kind: 'scene'; title: string; items: { picture: string; text: string }[] };

/** What Language focus explains. Each week has one, and so has each lesson about the verb tenses. */
export interface GrammarNote {
  grammar: string;
  tip: string; // explanation in basic English
  examples: string[]; // English examples
  watchOut: string; // typical Spanish-speaker trap
  forms?: TenseForm[];
  signals?: string; // words that often go with the tense: "yesterday, last week, in 2024"
  table?: { head: string[]; rows: string[][] }; // the forms or the uses, when they are not a tense
  pairs?: { es: string; en: string }[]; // how to say in English what the learner says in Spanish
  visuals?: Visual[]; // drawings (visuals.ts)
}

/** A sentence to put in order. The Spanish says what it means. */
export interface OrderItem {
  id: string;
  sentence: string;
  es: string;
}

/** The topics of the library (see library.ts). */
export type TopicId = 'javascript' | 'typescript' | 'react' | 'node' | 'postgres' | 'tenses' | 'grammar' | 'questions' | 'ai' | 'work';

export interface SessionContent {
  n: number;
  title: string;
  tag: 'tech' | 'ai' | 'general' | 'soft' | 'review' | 'checkpoint' | 'diagnostic' | 'final' | 'library';
  topic?: TopicId; // library only
  unit?: string; // library only: the level, or the group of tenses
  code?: CodeSample; // library only
  grammar?: GrammarNote; // library only: this lesson has its own grammar note
  grammarWeek?: number; // library only: it practices the grammar of a week of the plan
  grammarLesson?: number; // library only: it practices the grammar of another library lesson
  reuse?: string[]; // library only: terms of other lessons. index.ts puts them in vocab
  es?: string; // grammar lessons only: the name of the lesson in Spanish
  marked?: string[]; // grammar lessons only: the reading with *the words of the grammar* between asterisks
  orders?: OrderItem[]; // grammar lessons only
  keys?: string[]; // grammar lessons only: words of the grammar to use in the text
  reading: string[]; // paragraphs
  readCheck?: { after: number; prompt: string; answer: string };
  reference?: ReadingMaterial;
  questions: Question[];
  vocab: VocabItem[];
  errors: ErrorItem[];
  gaps: GapItem[];
  speak?: SpeakTask;
  write?: WriteTask;
  talk?: string;
  mock?: MockTask;
}
