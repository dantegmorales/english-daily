// Builds a recurring calendar reminder (RFC 5545 .ics) for the daily session.
//
// Time zone approach: when the Mac runs in America/Mexico_City we write
// DTSTART;TZID=America/Mexico_City plus a VTIMEZONE block (fixed -0600, CST;
// Mexico City has no daylight saving time since 2022). Apple Calendar imports
// TZID + VTIMEZONE reliably and keeps the event at 8:00 PM local even if the
// Mac's zone changes later. For any other zone we fall back to "floating"
// local time (no TZID, no Z), which every calendar shows at the same clock
// time in whatever zone the device is in.

export interface IcsOptions {
  time: string; // "HH:MM" local
  alarmMinutes: number; // 0 = at start
  durationMinutes?: number;
  title?: string;
  description?: string;
  startDate?: Date; // defaults to the next Mon–Sat at or after now
  timeZone?: string; // defaults to the browser zone
}

const MX = 'America/Mexico_City';
const pad = (n: number) => String(n).padStart(2, '0');

const localStamp = (d: Date) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

const utcStamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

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

export function untilDate(start: Date): Date {
  const u = new Date(start);
  u.setDate(u.getDate() + 14 * 7);
  return u;
}

export function buildIcs(opts: IcsOptions): string {
  const {
    time,
    alarmMinutes,
    durationMinutes = 55,
    title = 'English Daily — today’s session',
    description = 'Open English Daily.html. Part 1 Desk is quiet keyboard work. Part 2 Call is a voice call with ChatGPT.',
  } = opts;
  const zone = opts.timeZone ?? (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  const useMx = zone === MX;
  const start = opts.startDate ?? firstSessionDate(time);
  const end = new Date(start.getTime() + durationMinutes * 60000);
  const until = untilDate(start);
  const tz = useMx ? `;TZID=${MX}` : '';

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
    'BEGIN:VEVENT',
    'UID:english-daily-session@local',
    `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART${tz}:${localStamp(start)}`,
    `DTEND${tz}:${localStamp(end)}`,
    // UNTIL must be UTC when DTSTART has a TZID; for floating times it stays local.
    `RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA;UNTIL=${useMx ? utcStamp(until) : localStamp(until)}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(description)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `TRIGGER:${alarmMinutes > 0 ? `-PT${alarmMinutes}M` : 'PT0M'}`,
    `DESCRIPTION:${escapeText(title)}`,
    'END:VALARM',
    'END:VEVENT',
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

/** Builds and downloads the reminder with the user's current settings. */
export function exportReminder(settings: { reminderTime: string; reminderAlarm: number; intention: string }) {
  const text = buildIcs({
    time: settings.reminderTime,
    alarmMinutes: settings.reminderAlarm,
    description: `${settings.intention}\nOpen English Daily.html and press Enter.`,
  });
  downloadIcs('english-daily-reminder.ics', text);
  return text;
}
