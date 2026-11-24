// Daily journal helpers: one short paragraph per day about how you felt.
import type { JournalEntry } from './storage';
import { addDays, today } from './storage';
import { wordCount } from './text';
import { FEEDBACK_FORMAT } from './prompts';

export const MOODS = ['Rough', 'Low', 'Okay', 'Good', 'Great'] as const;
export const moodWord = (m?: number) => (m && m >= 1 && m <= 5 ? MOODS[m - 1] : 'No mood');

/** One hue, five steps (sequential): low mood = faint, great = full lamp. */
export const moodColor = (m?: number) =>
  m && m >= 1 ? `color-mix(in srgb, var(--lamp) ${[18, 36, 56, 78, 100][m - 1]}%, transparent)` : 'var(--hairline)';

export const TAGS = ['work', 'study', 'health', 'family', 'social', 'english'];

const STARTERS = [
  'Today I felt…',
  'The best part of my day was…',
  'Something that was hard today was…',
  'At work, I…',
  'Tomorrow I want to…',
  'I was proud of myself because…',
  'Something I learned today is…',
  'I spent most of the day…',
];

/** Three starters that rotate by date, so each day suggests different ones. */
export function startersFor(date: string): string[] {
  const seed = Number(date.replace(/-/g, '')) % STARTERS.length;
  return [0, 1, 2].map((i) => STARTERS[(seed + i * 3) % STARTERS.length]);
}

export const WORD_TARGET = { min: 40, max: 100 };

export function longDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

export function shortDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function journalPrompt(e: { date: string; text: string; mood?: number }): string {
  return `[EVALUATE] Journal entry ${e.date}

This is my personal English journal (one short paragraph about my day). Mood today: ${moodWord(e.mood)}.
Please correct it gently:
- Keep my meaning and my personal tone. Don't make it formal and don't add new ideas.
- Do NOT give a score; this is a diary, not a test.

Reply with:
CORRECTED: my paragraph corrected, in natural American English
${FEEDBACK_FORMAT.split('\n').filter((l) => !l.startsWith('SCORE')).join('\n')}

My entry:
"""${e.text.trim()}"""`;
}

export function journalMarkdown(journal: Record<string, JournalEntry>): string {
  const entries = Object.values(journal)
    .filter((e) => e.text.trim())
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const lines = ['# English Daily — Journal', ''];
  for (const e of entries) {
    lines.push(`## ${longDate(e.date)}`, '', `Mood: ${moodWord(e.mood)}${e.energy ? ` · Energy: ${e.energy}/5` : ''}${e.tags?.length ? ` · ${e.tags.join(', ')}` : ''}`, '', e.text.trim(), '');
    if (e.corrected?.trim()) lines.push('**Corrected:**', '', e.corrected.trim(), '');
  }
  return lines.join('\n');
}

export function journalStats(journal: Record<string, JournalEntry>) {
  const t = today();
  const all = Object.values(journal).filter((e) => e.text.trim() || e.mood);
  const month = t.slice(0, 7);
  const avg = (from: number, to: number) => {
    const vals: number[] = [];
    for (let i = from; i < to; i++) {
      const m = journal[addDays(t, -i)]?.mood;
      if (m) vals.push(m);
    }
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };
  const days30 = Array.from({ length: 30 }, (_, i) => addDays(t, i - 29));
  return {
    thisMonth: all.filter((e) => e.date.startsWith(month)).length,
    words: all.reduce((a, e) => a + wordCount(e.text), 0),
    last7: avg(0, 7),
    prev7: avg(7, 14),
    days30,
    mood30: days30.map((d) => journal[d]?.mood || null),
  };
}
