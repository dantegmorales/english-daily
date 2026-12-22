// ChatGPT prompts for the Interview prep page (no API: copy and paste).
import { FEEDBACK_FORMAT, aboutMe } from './prompts';
import type { InterviewQuestion } from '../content/interview';
import type { Story } from './storage';

// Why I practice. This follows "About me" in the prompts of this file.
const GOALS = 'I am preparing for job interviews in English with companies that work with US clients or remote teams.';
const me = () => `${aboutMe()} ${GOALS}`;

/**
 * How long a STAR story should be, in words: about two minutes out loud.
 * The story editor and the prompt for the coach both use it, so they ask for the same length.
 */
export const STORY_WORDS = { min: 150, max: 250 };

/** A story's word count against the range. The editor shows one hint for each answer. */
export function storyLength(words: number): 'short' | 'good' | 'long' {
  return words < STORY_WORDS.min ? 'short' : words > STORY_WORDS.max ? 'long' : 'good';
}

const storyText = (s: Story) =>
  `Title: ${s.title || '(no title)'}\nSituation: ${s.situation.trim()}\nTask: ${s.task.trim()}\nAction: ${s.action.trim()}\nResult: ${s.result.trim()}`;

export function questionPrompt(q: InterviewQuestion, story?: Story): string {
  const lines = [
    `[MOCK-INTERVIEW] One question: ${q.q}`,
    '',
    `You are a friendly but realistic interviewer at a software company. ${me()}`,
    '',
    'Rules',
    `1. Ask me exactly this question: "${q.q}" Then wait for my spoken answer (I will use voice mode).`,
    `2. ${q.followUp ? `After my answer, ask this follow-up: "${q.followUp}"` : 'After my answer, ask one natural follow-up question.'}`,
    '3. Do not correct my English until the end.',
    q.category === 'behavioral' ? '4. I should answer with the STAR structure (situation, task, action, result). Tell me if a part was missing.' : '4. Check that my answer is technically correct and clear for a non-native speaker.',
    '5. When I finish the follow-up, or when I say "feedback", reply with:',
    FEEDBACK_FORMAT,
    'BETTER ANSWER: an improved version of my answer in natural spoken English (max 90 words).',
  ];
  if (story) lines.push('', 'The story I plan to use (for context, do not read it to me):', storyText(story));
  lines.push('', 'Start now: ask the question.');
  return lines.join('\n');
}

export function storyFeedbackPrompt(s: Story): string {
  return [
    `[EVALUATE] Interview story: ${s.title || '(no title)'}`,
    '',
    me(),
    'This is one of my STAR stories for behavioral interview questions. Please:',
    '1. Correct my English and tell me if the STAR structure is clear (is the Action about what I did, in first person? Is the Result concrete, ideally with a number?).',
    '2. Reply with this format:',
    FEEDBACK_FORMAT,
    `SPOKEN VERSION: an improved version I can say out loud in about 2 minutes (${STORY_WORDS.min}–${STORY_WORDS.max} words), in simple, natural American English, using "I" for my actions.`,
    'QUESTIONS IT ANSWERS: 3 interview questions this story can answer.',
    '',
    storyText(s),
  ].join('\n');
}

const postingStories = (stories: Story[]) =>
  stories.length
    ? stories.map((s, i) => `${i + 1}. ${s.title || '(no title)'} [${s.tags.join(', ') || 'no tags'}]`).join('\n')
    : '(I have not written any stories yet: suggest which 3 stories I should prepare.)';

export function tailorPrompt(posting: string, stories: Story[]): string {
  return [
    '[EVALUATE] Prepare me for this job posting',
    '',
    me(),
    '',
    'Here is a real job posting I am applying to. Please give me, in simple and natural English:',
    '1. QUESTIONS: the 8 interview questions they are most likely to ask me for this role (mix behavioral and technical, based on the posting).',
    '2. STORIES: for each behavioral question, which of my stories (list below) I should use, and one sentence on what to emphasize.',
    '3. TELL ME ABOUT YOURSELF: a tailored answer of 60–90 seconds (150–200 words) for this role, written for me to say out loud.',
    '4. KEY WORDS: the 5 most important words or phrases from the posting, each with its meaning in very simple English and an example sentence.',
    '5. MY QUESTIONS: 3 smart questions I can ask the interviewer about this role.',
    'Be honest: if the posting asks for something I probably do not have, tell me how to talk about it.',
    '',
    'My stories:',
    postingStories(stories),
    '',
    'Job posting:',
    '"""',
    posting.trim(),
    '"""',
  ].join('\n');
}

export function fullMockPrompt(posting: string, stories: Story[]): string {
  return [
    '[MOCK-INTERVIEW] Full mock interview for this job',
    '',
    `You are the hiring manager for the job posting below. ${me()}`,
    '',
    'Rules',
    '1. Ask me 6 questions, one at a time, based on the posting: 1 introduction, 3 behavioral (STAR), 2 technical.',
    '2. Wait for my spoken answer each time (I will use voice mode). Ask one short follow-up when an answer is vague.',
    '3. Do not correct my English during the interview.',
    '4. When we finish, or when I say "feedback", reply with:',
    FEEDBACK_FORMAT,
    'BETTER ANSWER: an improved version of my weakest answer (max 90 words).',
    'HIRE DECISION: would you move me to the next round? One honest sentence and the top thing to improve.',
    '',
    'Stories I have prepared (titles only):',
    postingStories(stories),
    '',
    'Job posting:',
    '"""',
    posting.trim(),
    '"""',
    '',
    'Start now with question 1.',
  ].join('\n');
}
