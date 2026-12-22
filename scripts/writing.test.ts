import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SESSIONS } from '../src/content';
import { CHUNKS } from '../src/content/chunks';
import { checkWriting } from '../src/lib/writingCheck';

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const notes = (text: string) => checkWriting(text).map((note) => `${note.wrong} → ${note.right}`);

test('the check finds nothing in the right texts of the app', () => {
  const texts = Object.values(SESSIONS).flatMap((s) => [
    ...s.reading, ...(s.reference?.paragraphs ?? []), s.write?.model ?? '',
    ...s.questions.map((q) => (q.kind === 'open' ? q.model : '')),
    ...s.vocab.map((v) => v.example),
    ...s.errors.map((e) => capital(e.before + e.right + e.after)),
    ...s.gaps.flatMap((g) => g.answers.map((answer) => capital(g.before + answer + g.after))),
  ]).concat(CHUNKS.map((chunk) => chunk.example));
  assert.ok(texts.length > 2000);
  const wrong = texts.flatMap((text) => notes(text).map((note) => `${note} | ${text}`));
  assert.deepEqual(wrong, []);
});

// Each line is a mistake and its correction. A line with two mistakes shows that both are found.
const MISTAKES: [string, string[]][] = [
  ['Yesterday i finished the page.', ['i → I']],
  ["Now i'm ready.", ['i → I']],
  ['The enviroment is ready, becouse Ana helped.', ['enviroment → environment', 'becouse → because']],
  ['They dont work.', ["dont → don't"]],
  ['She writed the test and I runned it.', ['writed → wrote', 'runned → ran']],
  ['Thanks for the feedbacks. Informations are here.', ['feedbacks → feedback', 'Informations → Information']],
  ['I need an information about the API.', ['an information → some information']],
  ['A feedback is a gift. I got a informations.', ['A feedback → Some feedback', 'a informations → some information']],
  ['Many people is waiting.', ['people is → people are']],
  ["People doesn't like it.", ["People doesn't → People don't"]],
  ['I am agree with you.', ['I am agree → I agree']],
  ['We are not agree with the plan.', ["We are not agree → We don't agree"]],
  ['It depends of the server.', ['depends of → depends on']],
  ['In the other hand, it is cheap.', ['In the other hand → On the other hand']],
  ['Can you explain me the problem?', ['explain me → explain to me']],
  ['She said me the truth.', ['said me → told me']],
  ['I made a question in the meeting.', ['made a question → asked a question']],
  ['I have 30 years old.', ['have 30 years old → am 30 years old']],
  ['I have worked here since three years.', ['since three years → for three years']],
  ['I am working here since 2022.', ['I am working here since 2022 → I have been working here since 2022']],
  ['I have fixed the bug yesterday.', ['I have fixed the bug yesterday → ']],
  ['We have deployed it two days ago.', ['We have deployed it two days ago → ']],
  ['The new page is more faster.', ['more faster → faster']],
  ['This way is more easy to read. It was more easy.', ['more easy → easier']],
  ['It is the most fastest query.', ['most fastest → fastest']],
  ['He work with me.', ['He work → He works']],
  ['I like it because it work well.', ['because it work → because it works']],
  ["She don't know the answer.", ["She don't → She doesn't"]],
  ["I didn't went to the meeting.", ["didn't went → didn't go"]],
  ['Did you saw the message?', ['Did you saw → Did you see']],
  ['You must to restart the server.', ['must to → must']],
  ['There are much errors in the log.', ['much errors → many errors']],
  ['I study every days.', ['every days → every day']],
  ['I like it because is easy.', ['because is → because it is']],
  ['I wrote a script for fix the data.', ['for fix → to fix']],
  ['Thank you for help me.', ['for help me → for helping me']],
  ['I look forward to hear from you.', ['look forward to hear → look forward to hearing']],
  ["I'm very interesting in this job.", ["I'm very interesting in → I'm very interested in"]],
  ['I very like this team.', ['I very like → I really like']],
  ['I assisted to the meeting.', ['assisted to → attended']],
  ['Please actualize the page.', ['actualize → update']],
  ['I work as software developer.', ['work as software developer → work as a software developer']],
  ['We tested the the page.', ['the the → the']],
  ['It is fast,simple and cheap.', ['fast,simple → fast, simple']],
  ['It is a easy task for an user.', ['a easy → an easy', 'an user → a user']],
  ['We call a API from an URL in a hour.', ['a API → an API', 'an URL → a URL', 'a hour → an hour']],
  ['It works. then we wrote a test.', ['then → Then']],
  ['Is important to test the page.', ['Is important → It is important']],
  ['We fixed the page and wrote a new test', ['new test → new test.']],
];

for (const [text, expected] of MISTAKES) {
  test(`finds the mistake in “${text}”`, () => assert.deepEqual(notes(text), expected));
}

test('the check stays silent when a sentence only looks like a mistake', () => {
  const right = [
    'The number of people is growing. One of the people is Ana.', 'We need a feedback form and a software engineer.', 'It is a news site for a hardware store.',
    'I have already fixed the bug that Ana found yesterday.', 'She has worked here for the last month.', 'I have to finish the report that we started two weeks ago.',
    'The variable i starts at zero, and for i in the list we add one.', 'I will write more later.', 'We have more new files than last week.',
    'We do what we can to help. The will to learn is important.', 'Is the server down? Is it possible to restart it?', 'I use npm. npm installs the packages.',
    'It is a unique user in a European university.', 'She is an honest developer with an hour of free time.', 'Does it work? Did she use it? Let it go.',
    'I am using it since it is fast.', 'Plan A is better than option b.', 'We tested it, e.g. the login page, at 10 p.m. and it was fine.',
    'Is this a REST API? It is an SQL query in a JSON file.', 'Thanks,\nAna', 'I had had the same problem before.', 'She said that that page was slow.',
    'The company has 30 years of experience.', 'I made some of the questions easier.', 'Please assist the team in the meeting.', 'I look forward to work and rest.',
    'The team sends Lucía a text file, and José is an expert.', 'René is in Bogotá at ten.',
    "I'll send you the times when I book my flights. I miss you! Love, Lucía", 'The build is green again, so we can release today. Best regards, Ana López',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
});

test('each mistake appears once, in the order of the text', () => {
  const found = checkWriting('people is late. I am agree. people is late.');
  assert.deepEqual(found.map((note) => note.wrong), ['people is', 'I am agree']);
  assert.ok(found[0].at < found[1].at);
});
