import assert from 'node:assert/strict';
import { test } from 'node:test';

// A zone with no daylight saving time, so the dates in these tests are the same on every computer.
// It is set before the first date is made.
process.env.TZ = 'America/Mexico_City';
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {}, removeItem() {} } });

const { buildIcs, reminderTimes, reminderSummary, formatTime, firstSessionDate, untilDate } = await import('../src/lib/ics');
const { LESSON_MINUTES, LESSON_PART_MINUTES } = await import('../src/lib/plan');

const MX = 'America/Mexico_City';
const STUDY_DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const DAYS_AFTER = ['TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const DAY = 24 * 60;
const DESK = LESSON_PART_MINUTES.desk;
const CALL = LESSON_PART_MINUTES.call;
const monday = new Date(2026, 11, 21);
const settings = { reminderTime: '20:00', reminderAlarm: 5, intention: 'When I finish dinner, I open English Daily.' };
// Part 1 at 23:40 ends after midnight: with no Call time, Part 2 starts on Tuesday (at 00:16 for a Desk part of 36 minutes).
const late = { reminderTime: '23:40' };
const lateCall = new Date(2026, 11, 21, 23, 40 + DESK);

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
const clockOf = (date: Date) => clock(date.getHours() * 60 + date.getMinutes());
const minutesBetween = (from: Date, to: Date) => (to.getTime() - from.getTime()) / 60000;
/** A date as the file writes it: local time (20261221T200000), or UTC with a final Z. */
const local = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
const utc = (d: Date) => `${d.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;

function dateOf(stamp: string): Date {
  const [y, mo, d, h, mi, s] = [[0, 4], [4, 6], [6, 8], [9, 11], [11, 13], [13, 15]].map(([from, to]) => Number(stamp.slice(from, to)));
  return stamp.endsWith('Z') ? new Date(Date.UTC(y, mo - 1, d, h, mi, s)) : new Date(y, mo - 1, d, h, mi, s);
}

/** TEXT values: a comma, a semicolon and a backslash need a backslash before them, and a new line is \n. */
const escaped = (raw: string) => /^(?:[^\\;,\r\n]|\\[\\;,n])*$/.test(raw);
const unescape = (raw: string) => raw.replace(/\\([\\;,n])/g, (_, c: string) => (c === 'n' ? '\n' : c));

type Props = Record<string, string>;

/** Reads the file like a calendar: joins the folded lines, then lists the properties of each event and of its alert. */
function read(ics: string) {
  const lines = ics.replace(/\r\n /g, '').split('\r\n');
  const found: { props: Props; alarm: Props }[] = [];
  let target: Props | undefined;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') found.push({ props: {}, alarm: {} });
    const event = found.at(-1);
    if (line === 'BEGIN:VEVENT' || line === 'END:VALARM') target = event?.props;
    else if (line === 'BEGIN:VALARM') target = event?.alarm;
    else if (line === 'END:VEVENT') target = undefined;
    else if (target) target[line.slice(0, line.indexOf(':'))] = line.slice(line.indexOf(':') + 1);
  }
  const events = found.map(({ props, alarm }) => {
    const startKey = Object.keys(props).find((key) => key.startsWith('DTSTART')) ?? '';
    const endKey = Object.keys(props).find((key) => key.startsWith('DTEND')) ?? '';
    const rule: Props = Object.fromEntries(props.RRULE.split(';').map((part) => part.split('=') as [string, string]));
    return {
      props, alarm, startKey, endKey, rule,
      start: dateOf(props[startKey]),
      end: dateOf(props[endKey]),
      days: rule.BYDAY.split(','),
      until: dateOf(rule.UNTIL),
    };
  });
  return { lines, events };
}

type CalendarEvent = ReturnType<typeof read>['events'][number];

/** Every start of a weekly event, as a calendar shows it: from DTSTART to UNTIL, on the BYDAY weekdays. */
function starts(event: CalendarEvent): Date[] {
  const out: Date[] = [];
  for (const day = new Date(event.start); day <= event.until; day.setDate(day.getDate() + 1)) {
    if (event.days.includes(WEEKDAYS[day.getDay()])) out.push(new Date(day));
  }
  return out;
}

const build = (extra: Partial<Parameters<typeof buildIcs>[0]> = {}, timeZone = MX) =>
  read(buildIcs({ ...settings, ...extra }, { startDate: monday, timeZone }));

test('the file has one event for each part, with its own title, time, length, UID and alert', () => {
  const { lines, events } = build();
  assert.equal(lines.filter((line) => line === 'BEGIN:VCALENDAR').length, 1);
  assert.equal(lines.filter((line) => line === 'END:VCALENDAR').length, 1);
  assert.equal(events.length, 2);
  const [desk, call] = events;

  assert.equal(desk.props.SUMMARY, 'English Daily — Part 1 · Desk');
  assert.equal(call.props.SUMMARY, 'English Daily — Part 2 · Call');
  assert.equal(desk.props.UID, 'english-daily-desk@local');
  assert.equal(call.props.UID, 'english-daily-call@local');

  assert.deepEqual(desk.start, new Date(2026, 11, 21, 20, 0));
  assert.equal(minutesBetween(desk.start, desk.end), DESK);
  assert.equal(minutesBetween(call.start, call.end), CALL);

  // The same weekly rule and end date as the single event had: Monday to Saturday, for 14 weeks.
  for (const event of events) {
    assert.equal(event.rule.FREQ, 'WEEKLY');
    assert.deepEqual(event.days, STUDY_DAYS);
    assert.deepEqual(event.until, untilDate(event.start));
    assert.equal(starts(event).length, 14 * 6 + 1);
    assert.match(event.props.DTSTAMP, /^\d{8}T\d{6}Z$/);
  }
  assert.deepEqual(starts(desk).at(-1), new Date(2027, 2, 29, 20, 0));

  // Each event has its own alert, with the title of its part.
  for (const event of events) {
    assert.deepEqual(event.alarm, { ACTION: 'DISPLAY', TRIGGER: '-PT5M', DESCRIPTION: event.props.SUMMARY });
  }
  for (const event of build({ reminderAlarm: 15 }).events) assert.equal(event.alarm.TRIGGER, '-PT15M');
  for (const event of build({ reminderAlarm: 0 }).events) assert.equal(event.alarm.TRIGGER, 'PT0M');
});

test('each event says what its part is, and the Desk event keeps the when-then plan', () => {
  const [desk, call] = build().events;
  const deskText = unescape(desk.props.DESCRIPTION);
  assert.ok(deskText.startsWith(`${settings.intention}\n`));
  assert.match(deskText, /quiet keyboard work/);
  const callText = unescape(call.props.DESCRIPTION);
  assert.match(callText, /voice call with ChatGPT/);
  assert.match(callText, /place where you can talk/);
  assert.ok(!callText.includes(settings.intention));

  // With no plan, the Desk text has no empty first line.
  assert.match(unescape(build({ intention: '  ' }).events[0].props.DESCRIPTION), /^Part 1 is quiet keyboard work\./);
});

test('with no Call time, Part 2 starts when Part 1 ends, for every start time', () => {
  for (let minutes = 0; minutes < DAY; minutes++) {
    const reminderTime = clock(minutes);
    const [desk, call] = build({ reminderTime }).events;
    assert.deepEqual(desk.start, new Date(2026, 11, 21, 0, minutes), reminderTime);
    assert.deepEqual(call.start, desk.end, reminderTime);
    // The two events cover the span of the old single event.
    assert.equal(minutesBetween(desk.start, call.end), LESSON_MINUTES, reminderTime);

    const afterMidnight = minutes + DESK >= DAY;
    assert.equal(call.start.getDate(), afterMidnight ? 22 : 21, reminderTime);
    assert.deepEqual(desk.days, STUDY_DAYS, reminderTime);
    assert.deepEqual(call.days, afterMidnight ? DAYS_AFTER : STUDY_DAYS, reminderTime);
    assert.equal(minutesBetween(desk.until, call.until), DESK, reminderTime);
    assert.deepEqual(reminderTimes({ reminderTime }), {
      desk: reminderTime, call: clock((minutes + DESK) % DAY), custom: false, callNextDay: afterMidnight,
    });
  }
  assert.deepEqual(build().events[1].start, new Date(2026, 11, 21, 20, DESK));
});

test('a custom Call time moves only Part 2, on the same days as Part 1', () => {
  const [desk, call] = build({ callReminderTime: '21:15' }).events;
  assert.deepEqual(desk.props, { ...build().events[0].props, DTSTAMP: desk.props.DTSTAMP });
  assert.deepEqual(call.start, new Date(2026, 11, 21, 21, 15));
  assert.equal(minutesBetween(call.start, call.end), CALL);
  assert.deepEqual(call.days, STUDY_DAYS);
  assert.equal(starts(call).length, starts(desk).length);
  assert.deepEqual(starts(call).at(-1), new Date(2027, 2, 29, 21, 15), 'the last Call is on the last study day');
  assert.deepEqual(reminderTimes({ reminderTime: '20:00', callReminderTime: '21:15' }), { desk: '20:00', call: '21:15', custom: true, callNextDay: false });

  // A morning call is earlier on the clock than Part 1. It is on the same days, from the first study day.
  const morning = build({ callReminderTime: '07:00' }).events[1];
  assert.deepEqual(morning.start, new Date(2026, 11, 21, 7, 0));
  assert.deepEqual(morning.days, STUDY_DAYS);
  assert.ok(starts(morning).every((day) => day.getDay() !== 0), 'no call on Sundays');
  assert.equal(reminderTimes({ reminderTime: '20:00', callReminderTime: '07:00' }).callNextDay, false);

  // A chosen time stays when Part 1 moves, also when it is the time right after Part 1.
  const after = reminderTimes({ reminderTime: '20:00' }).call;
  assert.equal(reminderTimes({ reminderTime: '20:00', callReminderTime: after }).custom, true);
  assert.equal(reminderTimes({ reminderTime: '18:00', callReminderTime: after }).call, after);
});

test('Part 2 after midnight is on the next day, and its weekdays move one day', () => {
  assert.equal(lateCall.getDate(), 22, 'the example needs a Part 1 that ends after midnight');
  for (const zone of [MX, 'Europe/Madrid']) {
    const [desk, call] = build(late, zone).events;
    assert.deepEqual(desk.start, new Date(2026, 11, 21, 23, 40));
    assert.equal(desk.start.getDay(), 1);
    assert.deepEqual(call.start, lateCall);
    assert.equal(call.start.getDay(), 2);
    assert.equal(minutesBetween(call.start, call.end), CALL);
    assert.deepEqual(desk.days, STUDY_DAYS);
    assert.deepEqual(call.days, DAYS_AFTER);

    // Like a calendar: every Part 1 from Monday to Saturday has its Part 2 right after it, to the last day.
    const desks = starts(desk);
    const calls = starts(call);
    assert.equal(desks.length, 14 * 6 + 1);
    assert.deepEqual(calls, desks.map((day) => new Date(day.getTime() + DESK * 60000)));
    assert.deepEqual([...new Set(desks.map((day) => day.getDay()))].sort(), [1, 2, 3, 4, 5, 6]);
    assert.deepEqual([...new Set(calls.map((day) => day.getDay()))].sort(), [0, 2, 3, 4, 5, 6], 'Sunday for Saturday night, and no Monday');
    assert.deepEqual(desks.at(-1), new Date(2027, 2, 29, 23, 40));
    assert.deepEqual(calls.at(-1), new Date(2027, 2, 29, 23, 40 + DESK));
  }

  // The first study day can be a Saturday: its Part 2 is on Sunday.
  const saturday = read(buildIcs({ ...settings, ...late }, { startDate: new Date(2026, 11, 26), timeZone: MX })).events;
  assert.deepEqual(saturday[1].start, new Date(2026, 11, 26, 23, 40 + DESK));
  assert.equal(starts(saturday[1])[0].getDay(), 0);

  // A chosen Call time in the small hours, earlier than Part 1, is in the same night too.
  const [lateDesk, night] = build({ reminderTime: '23:00', callReminderTime: '00:30' }).events;
  assert.deepEqual(night.start, new Date(2026, 11, 22, 0, 30));
  assert.deepEqual(night.days, DAYS_AFTER);
  assert.deepEqual(starts(night), starts(lateDesk).map((day) => new Date(day.getTime() + 90 * 60000)));
  assert.equal(reminderTimes({ ...late, callReminderTime: clockOf(lateCall) }).callNextDay, true, 'the same as with no Call time');
  assert.equal(reminderTimes({ reminderTime: '23:00', callReminderTime: '03:59' }).callNextDay, true);
  assert.equal(reminderTimes({ reminderTime: '23:00', callReminderTime: '04:00' }).callNextDay, false, 'from 4:00 AM it is a morning call');
  // After midnight, but later than Part 1: the same day.
  assert.equal(reminderTimes({ reminderTime: '00:30', callReminderTime: '01:30' }).callNextDay, false);
  assert.deepEqual(build({ reminderTime: '00:30', callReminderTime: '01:30' }).events[1].start, new Date(2026, 11, 21, 1, 30));
});

test('the time zone is written as before, for both events', () => {
  const deskEnd = lateCall;
  const callEnd = new Date(lateCall.getTime() + CALL * 60000);
  const lastDesk = new Date(2027, 2, 29, 23, 40);
  const lastCall = new Date(2027, 2, 29, 23, 40 + DESK);

  // Mexico City: a TZID with its VTIMEZONE block, and UNTIL in UTC.
  const mexico = build(late);
  assert.equal(mexico.lines.filter((line) => line === 'BEGIN:VTIMEZONE').length, 1);
  assert.ok(mexico.lines.includes(`TZID:${MX}`));
  assert.ok(mexico.lines.indexOf('END:VTIMEZONE') < mexico.lines.indexOf('BEGIN:VEVENT'));
  assert.deepEqual(mexico.events.map((event) => [event.startKey, event.props[event.startKey], event.endKey, event.props[event.endKey], event.props.RRULE]), [
    [`DTSTART;TZID=${MX}`, '20261221T234000', `DTEND;TZID=${MX}`, local(deskEnd), 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA;UNTIL=20270330T054000Z'],
    [`DTSTART;TZID=${MX}`, local(deskEnd), `DTEND;TZID=${MX}`, local(callEnd), `FREQ=WEEKLY;BYDAY=TU,WE,TH,FR,SA,SU;UNTIL=${utc(lastCall)}`],
  ]);
  assert.equal(utc(lastDesk), '20270330T054000Z');

  // Any other zone: floating local times, with no TZID, no VTIMEZONE and a local UNTIL.
  const other = build(late, 'Europe/Madrid');
  assert.ok(!other.lines.some((line) => line.includes('VTIMEZONE') || line.includes('TZID')));
  assert.deepEqual(other.events.map((event) => [event.startKey, event.props.DTSTART, event.endKey, event.props.DTEND, event.props.RRULE]), [
    ['DTSTART', '20261221T234000', 'DTEND', local(deskEnd), 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA;UNTIL=20270329T234000'],
    ['DTSTART', local(deskEnd), 'DTEND', local(callEnd), `FREQ=WEEKLY;BYDAY=TU,WE,TH,FR,SA,SU;UNTIL=${local(lastCall)}`],
  ]);
});

test('on the night when the clocks change, the file still has the chosen clock times', () => {
  // In New York, 02:00 to 02:59 does not exist on 14 March 2027, and 01:00 to 01:59 happens twice on 7 November 2027.
  // Both nights are the Part 2 of a Saturday. The weekly event takes its time from this first day.
  process.env.TZ = 'America/New_York';
  try {
    for (const [saturday, callReminderTime, start, end, until] of [
      [new Date(2027, 2, 13), '02:30', '20270314T023000', '20270314T024900', '20270620T023000'],
      [new Date(2027, 10, 6), '01:50', '20271107T015000', '20271107T020900', '20280213T015000'],
    ] as const) {
      const ics = buildIcs({ ...settings, reminderTime: '23:00', callReminderTime }, { startDate: saturday, timeZone: 'America/New_York' });
      const { props, rule } = read(ics).events[1];
      assert.equal(props.DTSTART, start);
      assert.equal(props.DTEND, end, `${CALL} minutes later`);
      assert.equal(rule.UNTIL, until);
    }
  } finally {
    process.env.TZ = MX;
  }
});

test('text is escaped and long lines are folded in both events', () => {
  const intention = `When I finish dinner, I open English Daily; then I press Start.\nMy notes are in C:\\notes — ¡sí, señor! 😀 ${'ñandú, '.repeat(30)}`;
  const ics = buildIcs({ ...settings, intention }, { startDate: monday, timeZone: MX });

  // Every line ends with CRLF, and no line of the file is longer than 75 octets.
  assert.ok(ics.endsWith('\r\n'));
  const physical = ics.slice(0, -2).split('\r\n');
  assert.ok(!physical.some((line) => /[\r\n]/.test(line)), 'no line break without CRLF');
  for (const line of physical) {
    assert.ok(Buffer.byteLength(line) <= 75, line);
    assert.equal(Buffer.from(line).toString(), line, 'a fold never cuts a character');
  }

  const { events } = read(ics);
  assert.equal(events.length, 2);
  /** The lines that the description of an event takes in the file. */
  const descriptionLines = (event: CalendarEvent) => {
    const first = physical.findIndex((line) => line.startsWith('DESCRIPTION:') && event.props.DESCRIPTION.startsWith(line.slice(12)));
    let count = 1;
    while (physical[first + count].startsWith(' ')) count++;
    return count;
  };
  const [desk, call] = events;
  // The long text of each event is folded, and a calendar reads it back whole.
  assert.ok(descriptionLines(desk) > 4);
  assert.ok(descriptionLines(call) > 1);
  for (const event of events) {
    for (const raw of [event.props.SUMMARY, event.props.DESCRIPTION, event.alarm.DESCRIPTION]) assert.ok(escaped(raw), raw);
  }
  assert.ok(desk.props.DESCRIPTION.includes('dinner\\, I open English Daily\\; then'));
  assert.ok(desk.props.DESCRIPTION.includes('Start.\\nMy notes are in C:\\\\notes'));
  assert.ok(unescape(desk.props.DESCRIPTION).startsWith(`${intention.trim()}\n`));
  assert.equal(call.props.DESCRIPTION, build().events[1].props.DESCRIPTION, 'the Call text does not change with the plan');
});

test('the first study day is the next Monday to Saturday with Part 1 still ahead', (t) => {
  assert.deepEqual(firstSessionDate('20:00', new Date(2026, 11, 21, 10, 0)), new Date(2026, 11, 21, 20, 0));
  assert.deepEqual(firstSessionDate('20:00', new Date(2026, 11, 21, 20, 0)), new Date(2026, 11, 22, 20, 0));
  assert.deepEqual(firstSessionDate('20:00', new Date(2026, 11, 26, 21, 0)), new Date(2026, 11, 28, 20, 0), 'Saturday night goes to Monday');
  assert.deepEqual(firstSessionDate('20:00', new Date(2026, 11, 27, 9, 0)), new Date(2026, 11, 28, 20, 0), 'Sunday is skipped');
  assert.deepEqual(untilDate(new Date(2026, 11, 21, 20, 0)), new Date(2027, 2, 29, 20, 0));

  // With no start date and no zone, the file starts from now, in the zone of the computer.
  // Monday 20:10: Part 1 at 20:00 is over for today, so both events start on Tuesday.
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 21, 20, 10) });
  const { lines, events } = read(buildIcs(settings));
  assert.ok(lines.includes(`TZID:${MX}`));
  assert.deepEqual(events.map((event) => event.start), [new Date(2026, 11, 22, 20, 0), new Date(2026, 11, 22, 20, DESK)]);
  assert.equal(events[0].props.DTSTAMP, '20261222T021000Z');
  // Saturday 20:10 with a late Part 1: Part 1 is tonight, and Part 2 is on Sunday, after midnight.
  t.mock.timers.setTime(new Date(2026, 11, 26, 20, 10).getTime());
  assert.deepEqual(read(buildIcs({ ...settings, ...late })).events.map((event) => event.start), [
    new Date(2026, 11, 26, 23, 40), new Date(2026, 11, 26, 23, 40 + DESK),
  ]);
});

test('the words on the screens say what the events do', () => {
  assert.match(formatTime('20:00'), /^8:00\sPM$/);
  assert.equal(
    reminderSummary(reminderTimes({ reminderTime: '20:00' })),
    `Part 1 at ${formatTime('20:00')} and Part 2 at ${formatTime(clock(20 * 60 + DESK))}, Monday to Saturday`,
  );
  assert.equal(
    reminderSummary(reminderTimes(late)),
    `Part 1 at ${formatTime('23:40')}, Monday to Saturday, and Part 2 at ${formatTime(clockOf(lateCall))} the next day, Tuesday to Sunday`,
  );

  // The times and the days in the words are the ones in the file.
  for (const extra of [
    {}, { callReminderTime: '21:15' }, { callReminderTime: '07:00' }, { callReminderTime: '20:00' },
    late, { reminderTime: '23:24' }, { reminderTime: '23:00', callReminderTime: '00:30' },
    { reminderTime: '00:10' }, { reminderTime: '13:00', callReminderTime: '03:00' },
  ]) {
    const times = reminderTimes({ ...settings, ...extra });
    const words = reminderSummary(times);
    const [desk, call] = build(extra).events;
    assert.ok(words.startsWith(`Part 1 at ${formatTime(clockOf(desk.start))}`), words);
    assert.ok(words.includes(`Part 2 at ${formatTime(clockOf(call.start))}`), words);
    assert.deepEqual(desk.days, STUDY_DAYS);
    assert.equal(words.endsWith(' the next day, Tuesday to Sunday'), call.days.includes('SU'), words);
    assert.equal(words.endsWith(', Monday to Saturday'), !call.days.includes('SU'), words);
    assert.equal(call.start.getDate() - desk.start.getDate(), times.callNextDay ? 1 : 0, words);
  }
});
