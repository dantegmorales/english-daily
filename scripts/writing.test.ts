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
  ['I sent Sofía a a message.', ['a a → a']],
  ["I didn't received the email.", ["didn't received → didn't receive"]],
  ["We didn't refuted it.", ["didn't refuted → "]],
  ['Why did it crashed?', ['did it crashed → did it crash']],
  ['He is agree with his manager.', ['He is agree → He agrees']],
  ['I was not agree with him.', ["I was not agree → I didn't agree"]],
  ['She is interesting in AI.', ['She is interesting in → She is interested in']],
  ['He gave me a good advice.', ['a good advice → some good advice']],
  ['They have 60 years old.', ['have 60 years old → are 60 years old']],
  ['My parents have 60 years old.', ['have 60 years old → ']],
  ['Thanks for fix the bug.', ['for fix → for fixing']],
  ['Thanks for let me know.', ['for let → for letting']],
  ['He came for help me.', ['for help me → to help me']],
  ['I have a other question.', ['a other → another']],
  ['My senior advices me to write tests.', ['advices → advises']],
  ['The womans computer is slow.', ['womans → ']],
  ['I look forward to receive your answer.', ['look forward to receive → look forward to receiving']],
  ['I work as engineer.', ['work as engineer → work as an engineer']],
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
    // Right sentences that an earlier version marked.
    'I have reviewed the pull request you opened yesterday.', 'She read the documentation and found the answer.', 'The project ran from May to September.',
    'We send a url and an href to the page.', 'The report shows how much users pay each month.', 'Managing people is harder than managing servers.',
    'Can we do this this week?', 'I rewrote all the commits since Monday.', 'I work as a software and data engineer.', 'I have clients in the U.S. and Canada.',
    'The project follows most best practices.', 'Is more testing necessary before we move to Node.js 24?', 'They are interesting in different ways.',
    'The loop stops when i reaches 10.', 'The value of i goes from 0 to 9.', 'We use IM for quick questions.', 'That depends of course on the size of the team.',
    'With my laptop in one hand and a coffee in the other hand, I ran to the meeting.', 'AWS said us-east-1 was down.', 'The new version made some questions easier to answer.',
    "I didn't left join the orders table.", 'He did not found the company.', "I didn't need to change it.", 'The script that did it worked all night.',
    'We send three requests, and each times out after five seconds.', 'The staging server is ready for use this week.', 'The second if is not necessary, so I removed it.',
    'The request looks like /users?fields=name,email and it is fast.', 'I worked at Yahoo! in 2015.', 'Thanks for review and approval.', 'The company is 10 years old.',
    'Thanks for your time.\n\nBest regards,\nJuan Pérez, Full Stack Developer at Globex', 'You can read more about it in our guide: https://example.com/docs/guide',
    'fix: handle an empty answer in the login form', 'Changed: the export button is now on the top bar\nFixed: the login page did not load on Safari',
    // Questions with a modal and "have": they are not the present perfect.
    'Should I have told her the truth yesterday?', 'Could we have won the game yesterday?', 'What could I have done last week?',
    "Couldn't you have told me last night?", 'Where should we have parked yesterday?',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
});

test('each mistake appears once, in the order of the text', () => {
  const found = checkWriting('people is late. I am agree. people is late.');
  assert.deepEqual(found.map((note) => note.wrong), ['people is', 'I am agree']);
  assert.ok(found[0].at < found[1].at);
});

test('an irregular verb takes the participle after "have" or "be", and the check says nothing after "to" or "did"', () => {
  assert.deepEqual(notes('I have writed the docs.'), ['writed → written']);
  assert.deepEqual(notes("She's already goed home."), ['goed → gone']);
  assert.deepEqual(notes('The build was breaked by my change.'), ['breaked → broken']);
  assert.deepEqual(notes('We have buyed a new server.'), ['buyed → bought']);
  assert.deepEqual(notes('She writed the test.'), ['writed → wrote']);
  assert.ok(!notes('I want to writed more tests.').includes('writed → wrote'));
  assert.ok(!notes('He will not goed there.').includes('goed → went'));
});

test('the check stays silent in more right sentences that look like a mistake', () => {
  const right = [
    'I need more time, since 30 minutes isn’t enough.',
    'We should reschedule, since two weeks have passed.',
    'We are meeting on Thursday since Tuesday works better.',
    'Nothing much changes after a deploy.',
    'It was an unironic comment.',
    'They made a question mandatory in the form.',
    'Everything we did we tested.',
    'It does more good for the team.',
    'In most worst-case scenarios, it retries.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
});
