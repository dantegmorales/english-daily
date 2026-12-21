import { addDays, today, type AppState } from './storage';

export const localDate = (day: string) => new Date(`${day}T12:00:00`);

function followsDay(previous: string, next: string) {
  return addDays(previous, 1) === next ||
    (localDate(previous).getDay() === 6 && addDays(previous, 2) === next);
}

export function studyStreak(records: AppState['records'], breaks: AppState['breaks'], date: string = today()) {
  const days = new Set<string>();
  const add = (dateTime: string) => {
    const timestamp = new Date(dateTime);
    if (Number.isNaN(timestamp.getTime())) return;
    const day = today(timestamp);
    if (day <= date) days.add(day);
  };
  for (const record of Object.values(records)) {
    // Each finished part counts as a study day; old records only have finishedAt.
    for (const stamp of [record.part1FinishedAt, record.part2FinishedAt, record.finishedAt]) {
      if (stamp) add(stamp);
    }
  }
  for (const attempt of breaks ?? []) {
    if (attempt.completed ?? (attempt.total > 0 && attempt.seconds >= attempt.minutes * 60)) add(attempt.date);
  }

  let current = 0;
  let best = 0;
  let previous = '';
  for (const day of [...days].sort()) {
    current = previous && followsDay(previous, day) ? current + 1 : 1;
    best = Math.max(best, current);
    previous = day;
  }
  if (previous && previous !== date && !followsDay(previous, date)) current = 0;

  const monday = addDays(date, -((localDate(date).getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    return { day, done: days.has(day), rest: i === 6 };
  });
  return { current, best, doneToday: days.has(date), week };
}
