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
}

export const TENSES: readonly TenseRow[] = [
  { name: 'Present simple', unit: 'habits', use: 'Habits, facts and routines', form: 'work / works', example: 'I work from home on Mondays.' },
  { name: 'Present continuous', unit: 'now', use: 'Things that are happening now or these days', form: 'am / is / are + working', example: 'I am working on the login page right now.' },
  { name: 'Past simple', unit: 'past', use: 'Finished events at a time in the past', form: 'worked', example: 'I worked on it yesterday.' },
  { name: 'Past continuous', unit: 'past', use: 'What was in progress when something else happened', form: 'was / were + working', example: 'I was working when the server went down.' },
  { name: 'Past perfect', unit: 'past', use: 'An event before another past event', form: 'had + worked', example: 'I had finished the tests before the meeting started.' },
  { name: 'Past perfect continuous', unit: 'past', use: 'How long something was in progress before a past event', form: 'had been + working', example: 'I had been working for two hours when I found the bug.' },
  { name: 'Used to', unit: 'habits', use: 'Habits in the past that are not true now', form: 'used to + work', example: 'I used to work in an office.' },
  { name: 'Present perfect', unit: 'since', use: 'From the past until now, or a past event with a result now', form: 'have / has + worked', example: 'I have worked here since 2022.' },
  { name: 'Present perfect continuous', unit: 'since', use: 'An activity that started in the past and is still in progress', form: 'have / has been + working', example: 'I have been working on this bug for three days.' },
  { name: 'Future with will', unit: 'future', use: 'Decisions you make now, promises and predictions', form: 'will + work', example: 'I will work on it after lunch.' },
  { name: 'Going to', unit: 'future', use: 'Plans and intentions you already have', form: 'am / is / are going to + work', example: 'I am going to work on the tests next week.' },
  { name: 'Present continuous for the future', unit: 'future', use: 'Meetings and plans with a date', form: 'am / is / are + working', example: 'I am working with Ana on Friday.' },
  { name: 'Future continuous', unit: 'future', use: 'What will be in progress at a time in the future', form: 'will be + working', example: 'This time tomorrow, I will be working on the demo.' },
  { name: 'Future perfect', unit: 'future', use: 'What will be finished before a time in the future', form: 'will have + worked', example: 'By Friday, I will have finished the report.' },
  { name: 'Future perfect continuous', unit: 'future', use: 'How long something will be in progress at a time in the future', form: 'will have been + working', example: 'In March, I will have been working here for five years.' },
];
