import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkWriting } from '../src/lib/writingCheck';

const notes = (text: string) => checkWriting(text).map((note) => `${note.wrong} → ${note.right}`);

test('present perfect allows prepositions and conjunctions before a past time', () => {
  const right = [
    'I have had this job since last year.',
    'I have had a headache since yesterday.',
    'We have fixed ten bugs since last week.',
    'I have read the messages from yesterday.',
    'I have seen the video from two weeks ago.',
    'I have checked the logs because yesterday the server crashed.',
    'I have finished the report and yesterday I sent it.',
    'It has changed a lot since last year.',
    'We have moved on since last year.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('I have fixed the bug yesterday.'), ['I have fixed the bug yesterday → ']);
  assert.deepEqual(notes('We have deployed the app two days ago.'), ['We have deployed the app two days ago → ']);
});

test('present perfect allows a that-clause with a past time', () => {
  const right = [
    'I have noticed that last week the tests were slower.',
    "I've heard that two years ago the office was in Texas.",
    'We have learned that last year the company lost money.',
    'I have noticed that the tests yesterday were slower.',
    'I have noticed that tests last week were slower.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('I have fixed that bug yesterday.'), ['I have fixed that bug yesterday → ']);
  assert.deepEqual(notes('I have done that yesterday.'), ['I have done that yesterday → ']);
  assert.deepEqual(notes('She has seen him last night.'), ['She has seen him last night → ']);
});

test('IT in capitals is not treated as the pronoun it', () => {
  const right = [
    'IT work can be stressful.',
    'IT help is free for all employees.',
    'I like my job because IT work is interesting.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('It work well on my laptop.'), ['It work → It works']);
  assert.deepEqual(notes('I like this script because it help me every day.'), ['because it help → because it helps']);
});

test('present continuous sleeps when since means because or follows a participle', () => {
  const right = [
    "We're releasing on Thursday since Friday deployments are risky.",
    "I'm leaving early since Friday traffic is terrible.",
    'They are closing tickets opened since Monday.',
    'They are fixing bugs found since Monday.',
    'We are reviewing docs written since Tuesday.',
    "I'm packing light since July flights cost extra.",
    "I'm leaving early since Friday afternoon traffic is terrible.",
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('I am working here since 2022.'), ['I am working here since 2022 → I have been working here since 2022']);
  assert.deepEqual(notes('I am working here since 2022 and I like it.'), ['I am working here since 2022 → I have been working here since 2022']);
  // Here the word in -ed (tired, Fred, bed) is not a participle after a noun.
  assert.deepEqual(notes('I am feeling tired since Monday.'), ['I am feeling tired since Monday → I have been feeling tired since Monday']);
  assert.deepEqual(notes('I am feeling very tired since Monday.'), ['I am feeling very tired since Monday → I have been feeling very tired since Monday']);
  assert.deepEqual(notes('I am working with Fred since 2020.'), ['I am working with Fred since 2020 → I have been working with Fred since 2020']);
  assert.deepEqual(notes('I am staying in bed since Monday.'), ['I am staying in bed since Monday → I have been staying in bed since Monday']);
  assert.deepEqual(notes('I am waiting outside since Monday at work.'), ['I am waiting outside since Monday → I have been waiting outside since Monday']);
});

test('relative clause who did it does not trigger the question rule', () => {
  const right = [
    'The developer who did it left the company.',
    'The person who did it asked for help.',
    'The engineer who did it wrote a clear note.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('Why did it crashed?'), ['did it crashed → did it crash']);
  assert.deepEqual(notes('Did it worked on staging?'), ['Did it worked → Did it work']);
  assert.deepEqual(notes('What did I missed?'), ['did I missed → did I miss']);
});

test('much as an object before a countable subject and can or could is allowed', () => {
  const right = [
    "There isn't much developers can do about it.",
    'There is not much people can do without a password.',
    "There wasn't much users could do after the outage.",
    "I don't think there is much developers can do.",
    'There is so much people can learn from this.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('So much people can use it.'), ['much people → many people']);
  assert.deepEqual(notes('There are much errors in the log.'), ['much errors → many errors']);
  assert.deepEqual(notes("We don't have much developers on the team."), ['much developers → many developers']);
});

test('a and an follow the sound of Nvidia, ukulele, Ugandan, Utah and utopian', () => {
  const right = [
    'We bought an Nvidia GPU for the server.',
    'It is an Nvidia-powered server.',
    'She plays a ukulele after work.',
    'He is a Ugandan developer on our team.',
    'They work for a Utah company.',
    'It sounds like a utopian idea.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('We bought a Nvidia GPU for the server.'), ['a Nvidia → an Nvidia']);
  assert.deepEqual(notes('She plays an ukulele after work.'), ['an ukulele → a ukulele']);
  assert.deepEqual(notes('It sounds like an utopian idea.'), ['an utopian → a utopian']);
});

test('short forms of days, months and time units do not end a sentence', () => {
  const right = [
    'The build takes 10 min. and then the tests run.',
    'It takes about 5 min. to finish.',
    'I work on Sat. and Sun. this month.',
    'The team ships updates from Jan. to Mar. every year.',
    'The script runs for 2 hrs. and then stops.',
    'Wait 30 sec. before you try again.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('The build finished. then the tests ran.'), ['then → Then']);
  assert.deepEqual(notes('We sat in the sun. then we went home.'), ['then → Then']);
  assert.deepEqual(notes('We deployed the fix. after that we checked the logs.'), ['after → After']);
});

test('a quoted question that continues after the quote is not missing a subject', () => {
  const right = [
    '“Is better testing possible?” my boss asked.',
    '"Is more memory necessary?" the engineer asked.',
    '(Is better caching possible?) We checked the metrics.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('Is important to test the page.'), ['Is important → It is important']);
  assert.deepEqual(notes('Is important to ask “Is it ready?” every time.'), ['Is important → It is important']);
  assert.deepEqual(notes('"Is necessary to restart the server." he said.'), ['Is necessary → It is necessary']);
});

test('reseed is accepted as a base verb after did', () => {
  const right = [
    'We did not reseed the database.',
    "We didn't reseed the test environment.",
    'Did you reseed the local database?',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('We did not updated the database.'), ['did not updated → did not update']);
  assert.deepEqual(notes('We did not reseeded the database.'), ['did not reseeded → ']);
});

test('a job title followed by of does not require a or an', () => {
  const right = [
    'He worked as manager of the store for two years.',
    'She works as architect of the platform.',
    'He is working as senior manager of the mobile team.',
  ];
  for (const text of right) assert.deepEqual(notes(text), [], text);
  assert.deepEqual(notes('I work as software developer.'), ['work as software developer → work as a software developer']);
  assert.deepEqual(notes('He worked as manager often.'), ['worked as manager → worked as a manager']);
  assert.deepEqual(notes('She works as engineer at a bank.'), ['works as engineer → works as an engineer']);
});
