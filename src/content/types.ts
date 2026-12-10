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
}

export interface SessionContent {
  n: number;
  title: string;
  tag: 'tech' | 'ai' | 'general' | 'soft' | 'review' | 'checkpoint' | 'diagnostic' | 'final';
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
