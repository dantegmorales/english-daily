// Builds the recurring calendar reminders (RFC 5545 .ics) for the daily session:
// one event for Part 1 · Desk and one for Part 2 · Call, because the two parts
// can happen at different times.
//
// Time zone approach: when the Mac runs in America/Mexico_City we write
// DTSTART;TZID=America/Mexico_City plus a VTIMEZONE block (fixed -0600, CST;
// Mexico City has no daylight saving time since 2022). Apple Calendar imports
// TZID + VTIMEZONE reliably and keeps the event at 8:00 PM local even if the
// Mac's zone changes later. For any other zone we fall back to "floating"
// local time (no TZID, no Z), which every calendar shows at the same clock
// time in whatever zone the device is in.

import { LESSON_PART_MINUTES, PART_LABEL, type Part } from './plan';
import type { Settings } from './storage';

/** The settings that the reminders use. reminderAlarm: minutes before each event, 0 = at the start. */
export type ReminderSettings = Pick<Settings, 'reminderTime' | 'callReminderTime' | 'reminderAlarm' | 'intention'>;

export interface IcsOptions {
  startDate?: Date; // the first study day; defaults to the next Mon–Sat with Part 1 still ahead
  timeZone?: string; // defaults to the browser zone
}

const MX = 'America/Mexico_City';
const MX_TO_UTC = 6 * 60; // minutes, as in the VTIMEZONE block
const pad = (n: number) => String(n).padStart(2, '0');

/** The UTC fields of a date, as the file writes them: 20261221T200000. */
const stampOf = (d: Date) => d.toISOString().replace(/[-:]/g, '').slice(0, 15);
const utcStamp = (d: Date) => `${stampOf(d)}Z`;

/** Escapes TEXT values (RFC 5545 §3.3.11). */
export const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Folds a content line to ≤ 75 octets (UTF-8 safe), continuation lines start with a space. */
export function foldLine(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let cur = '';
  let limit = 75;
  for (const ch of line) {
    if (enc.encode(cur + ch).length > limit) {
      parts.push(cur);
      cur = ch;
      limit = 74; // the leading space counts
    } else cur += ch;
  }
  if (cur) parts.push(cur);
  return parts.join('\r\n ');
}

/** First Mon–Sat date whose session time is still ahead (skips Sundays). */
export function firstSessionDate(time: string, from = new Date()): Date {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), h || 0, m || 0, 0, 0);
  if (d.getTime() <= from.getTime()) d.setDate(d.getDate() + 1);
  while (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return d;
}

/** The reminders repeat for 14 weeks: the 13 weeks of the course and one more. */
const REPEAT_DAYS = 14 * 7;

export function untilDate(start: Date): Date {
  const u = new Date(start);
  u.setDate(u.getDate() + REPEAT_DAYS);
  return u;
}

const DAY = 24 * 60;
// The small hours belong to the night before: a Call time before 4:00 AM that is earlier than
// Part 1 comes after that Part 1. A later one (7:00 AM) is a morning call on the same days.
const NIGHT_ENDS = 4 * 60;
const STUDY_DAYS = 'MO,TU,WE,TH,FR,SA';
const DAYS_AFTER = 'TU,WE,TH,FR,SA,SU';

/** Minutes after midnight of "HH:MM". */
const minutesOf = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const clockOf = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

// The events are written in clock time: "02:30" is 02:30, also on the night when the clocks change.
// So a clock time lives in the UTC fields of a date, where no hour is missing or repeated.
/** A day at a clock time ("HH:MM"), or some days later at that time. */
const atTime = (day: Date, time: string, plusDays = 0) =>
  new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate() + plusDays, 0, minutesOf(time)));
const plusMinutes = (d: Date, minutes: number) => new Date(d.getTime() + minutes * 60000);

/** When the two reminders start, as "HH:MM" local times. */
export interface ReminderTimes {
  desk: string; // Part 1 · Desk
  call: string; // Part 2 · Call: the time that the learner chose, or the time right after Part 1
  custom: boolean; // the learner chose the Call time
  callNextDay: boolean; // Part 2 starts after midnight: its date is the day after its Part 1
}

export function reminderTimes(settings: Pick<ReminderSettings, 'reminderTime' | 'callReminderTime'>): ReminderTimes {
  const desk = minutesOf(settings.reminderTime);
  const after = desk + LESSON_PART_MINUTES.desk;
  const custom = !!settings.callReminderTime;
  const call = settings.callReminderTime ? minutesOf(settings.callReminderTime) : after % DAY;
  // Right after a late Part 1 can be after midnight. A chosen time is after midnight only in the small hours.
  const callNextDay = custom ? call < desk && call < NIGHT_ENDS : after >= DAY;
  return { desk: clockOf(desk), call: clockOf(call), custom, callNextDay };
}

/** The two reminders in words, for the screens: "Part 1 at 8:00 PM and Part 2 at 8:36 PM, Monday to Saturday". */
export function reminderSummary(times: ReminderTimes): string {
  const desk = `Part 1 at ${formatTime(times.desk)}`;
  const call = `Part 2 at ${formatTime(times.call)}`;
  return times.callNextDay
    ? `${desk}, Monday to Saturday, and ${call} the next day, Tuesday to Sunday`
    : `${desk} and ${call}, Monday to Saturday`;
}

// What each event says. The Desk event starts with the learner's when–then plan.
const PART_NOTE: Record<Part, string> = {
  desk: 'Part 1 is quiet keyboard work. Open English Daily.html and start Part 1 · Desk.',
  call: 'Part 2 is a voice call with ChatGPT. Choose a place where you can talk. Open English Daily.html and start Part 2 · Call.',
};

export function buildIcs(settings: ReminderSettings, opts: IcsOptions = {}): string {
  const zone = opts.timeZone ?? (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  const useMx = zone === MX;
  const tz = useMx ? `;TZID=${MX}` : '';
  const stamp = utcStamp(new Date());
  const times = reminderTimes(settings);
  const first = opts.startDate ?? firstSessionDate(times.desk);

  // One weekly event for one part, with its own UID, end date and alert.
  const event = (part: Part, start: Date, days: string, description: string) => {
    const title = `English Daily — ${PART_LABEL[part]}`;
    const until = plusMinutes(start, REPEAT_DAYS * DAY);
    return [
      'BEGIN:VEVENT',
      `UID:english-daily-${part}@local`,
      `DTSTAMP:${stamp}`,
      `DTSTART${tz}:${stampOf(start)}`,
      `DTEND${tz}:${stampOf(plusMinutes(start, LESSON_PART_MINUTES[part]))}`,
      // UNTIL must be UTC when DTSTART has a TZID; for floating times it stays local.
      `RRULE:FREQ=WEEKLY;BYDAY=${days};UNTIL=${useMx ? utcStamp(plusMinutes(until, MX_TO_UTC)) : stampOf(until)}`,
      `SUMMARY:${escapeText(title)}`,
      `DESCRIPTION:${escapeText(description)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `TRIGGER:${settings.reminderAlarm > 0 ? `-PT${settings.reminderAlarm}M` : 'PT0M'}`,
      `DESCRIPTION:${escapeText(title)}`,
      'END:VALARM',
      'END:VEVENT',
    ];
  };
  const plan = [settings.intention.trim(), PART_NOTE.desk].filter(Boolean).join('\n');
  // After midnight, Part 2 is one day later than its Part 1, so its weekdays move one day too.
  const callStart = atTime(first, times.call, times.callNextDay ? 1 : 0);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//English Daily//Reminder 1.0//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...(useMx
      ? [
          'BEGIN:VTIMEZONE',
          `TZID:${MX}`,
          'BEGIN:STANDARD',
          'DTSTART:19700101T000000',
          'TZOFFSETFROM:-0600',
          'TZOFFSETTO:-0600',
          'TZNAME:CST',
          'END:STANDARD',
          'END:VTIMEZONE',
        ]
      : []),
    ...event('desk', atTime(first, times.desk), STUDY_DAYS, plan),
    ...event('call', callStart, times.callNextDay ? DAYS_AFTER : STUDY_DAYS, PART_NOTE.call),
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

export function downloadIcs(filename: string, text: string) {
  const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** "8:00 PM" from "20:00". */
export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const d = new Date(2000, 0, 1, h || 0, m || 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** Builds and downloads the two reminders with the user's current settings. */
export function exportReminder(settings: ReminderSettings) {
  const text = buildIcs(settings);
  downloadIcs('english-daily-reminder.ics', text);
  return text;
}
