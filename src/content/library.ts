// The library: extra lessons, short texts and links by topic. Everything here is optional and stays out of the plan.
import type { TopicId } from './types';

/** A part of a topic: a level, or one use of the verb tenses. */
export interface Unit {
  id: string;
  name: string;
}

export interface Topic {
  id: TopicId;
  name: string;
  about: string;
  units: readonly Unit[];
}

const LEVELS: readonly Unit[] = [
  { id: 'basic', name: 'Basic' },
  { id: 'intermediate', name: 'Intermediate' },
  { id: 'advanced', name: 'Advanced' },
];

export const TOPICS: readonly Topic[] = [
  { id: 'javascript', name: 'JavaScript', about: 'Explain the language: variables, functions, closures, promises and the event loop.', units: LEVELS },
  { id: 'typescript', name: 'TypeScript', about: 'Talk about types: from interfaces and unions to generics and conditional types.', units: LEVELS },
  { id: 'react', name: 'React', about: 'Describe components, state, effects and how React decides what to render.', units: LEVELS },
  { id: 'node', name: 'Node.js', about: 'Talk about servers: modules, streams, errors, memory and performance.', units: LEVELS },
  { id: 'postgres', name: 'PostgreSQL', about: 'Describe tables, queries, indexes, transactions and query plans.', units: LEVELS },
  {
    id: 'tenses', name: 'Verb tenses', about: 'Review all the tenses by what you want to say, not by their name.',
    units: [
      { id: 'past', name: 'Past events' },
      { id: 'habits', name: 'Habits' },
      { id: 'now', name: 'Happening now' },
      { id: 'since', name: 'Started in the past and still true' },
      { id: 'future', name: 'Future events' },
      { id: 'all', name: 'All the tenses together' },
    ],
  },
  {
    id: 'grammar', name: 'Grammar', about: 'One lesson for each point of grammar, from the first steps to the structures of an advanced speaker.',
    units: [
      { id: 'basic', name: 'Basic (A1–A2)' },
      { id: 'intermediate', name: 'Intermediate (B1–B2)' },
      { id: 'advanced', name: 'Advanced (C1–C2)' },
    ],
  },
  {
    id: 'questions', name: 'Questions', about: 'How to ask in every tense, and the kinds of questions that are difficult for a Spanish speaker.',
    units: [
      { id: 'tenses', name: 'In all the tenses' },
      { id: 'structure', name: 'Order and structure' },
      { id: 'talk', name: 'In a conversation' },
      { id: 'hard', name: 'Modals, conditionals and other difficult ones' },
    ],
  },
  { id: 'ai', name: 'AI', about: 'More to read, write and watch about models, prompts, agents and evals.', units: LEVELS },
  { id: 'work', name: 'English at work', about: 'Standups, code reviews, meetings and interviews in English.', units: LEVELS },
];

export const topicOf = (id: TopicId): Topic => TOPICS.find((topic) => topic.id === id)!;
export const unitName = (topic: TopicId, unit: string): string => topicOf(topic).units.find((u) => u.id === unit)?.name ?? unit;

/** One row of the table with all the tenses. */
export interface TenseRow {
  name: string;
  unit: string; // the unit of the topic "tenses" that teaches it
  use: string;
  form: string;
  example: string;
  ask: string; // a yes/no question
  wh: string; // a question with a question word
}

export const TENSES: readonly TenseRow[] = [
  { name: 'Present simple', unit: 'habits', use: 'Habits, facts and routines', form: 'work / works', example: 'I work from home on Mondays.',
    ask: 'Do you work from home?', wh: 'Where do you work?' },
  { name: 'Present continuous', unit: 'now', use: 'Things that are happening now or these days', form: 'am / is / are + working', example: 'I am working on the login page right now.',
    ask: 'Are you working on it now?', wh: 'What are you working on?' },
  { name: 'Past simple', unit: 'past', use: 'Finished events at a time in the past', form: 'worked', example: 'I worked on it yesterday.',
    ask: 'Did you work yesterday?', wh: 'When did you finish it?' },
  { name: 'Past continuous', unit: 'past', use: 'What was in progress when something else happened', form: 'was / were + working', example: 'I was working when the server went down.',
    ask: 'Were you working at nine?', wh: 'What were you doing when it failed?' },
  { name: 'Past perfect', unit: 'past', use: 'An event before another past event', form: 'had + worked', example: 'I had finished the tests before the meeting started.',
    ask: 'Had you used Redis before?', wh: 'How many tests had you written by then?' },
  { name: 'Past perfect continuous', unit: 'past', use: 'How long something was in progress before a past event', form: 'had been + working', example: 'I had been working for two hours when I found the bug.',
    ask: 'Had you been waiting long?', wh: 'How long had you been working when you found it?' },
  { name: 'Used to', unit: 'habits', use: 'Habits in the past that are not true now', form: 'used to + work', example: 'I used to work in an office.',
    ask: 'Did you use to work in an office?', wh: 'Where did you use to live?' },
  { name: 'Present perfect', unit: 'since', use: 'From the past until now, or a past event with a result now', form: 'have / has + worked', example: 'I have worked here since 2022.',
    ask: 'Have you ever used Redis?', wh: 'How long have you known Ana?' },
  { name: 'Present perfect continuous', unit: 'since', use: 'An activity that started in the past and is still in progress', form: 'have / has been + working', example: 'I have been working on this bug for three days.',
    ask: 'Have you been waiting long?', wh: 'How long have you been working here?' },
  { name: 'Future with will', unit: 'future', use: 'Decisions you make now, promises and predictions', form: 'will + work', example: 'I will work on it after lunch.',
    ask: 'Will you help me?', wh: 'When will you be back?' },
  { name: 'Going to', unit: 'future', use: 'Plans and intentions you already have', form: 'am / is / are going to + work', example: 'I am going to work on the tests next week.',
    ask: 'Are you going to change it?', wh: 'What are you going to do about it?' },
  { name: 'Present continuous for the future', unit: 'future', use: 'Meetings and plans with a date', form: 'am / is / are + working', example: 'I am working with Ana on Friday.',
    ask: 'Are you meeting Ana tomorrow?', wh: 'Who are you meeting on Friday?' },
  { name: 'Future continuous', unit: 'future', use: 'What will be in progress at a time in the future', form: 'will be + working', example: 'This time tomorrow, I will be working on the demo.',
    ask: 'Will you be using this room at three?', wh: 'What will you be doing this time tomorrow?' },
  { name: 'Future perfect', unit: 'future', use: 'What will be finished before a time in the future', form: 'will have + worked', example: 'By Friday, I will have finished the report.',
    ask: 'Will you have finished by Friday?', wh: 'How many pages will you have moved by Friday?' },
  { name: 'Future perfect continuous', unit: 'future', use: 'How long something will be in progress at a time in the future', form: 'will have been + working', example: 'In March, I will have been working here for five years.',
    ask: 'Will you have been working here for a year in May?', wh: 'How long will you have been living there in March?' },
];
