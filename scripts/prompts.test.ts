import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Story } from '../src/lib/storage';

// The prompts read the learner from the saved settings, so these tests need a place to save them.
const storage = new Map<string, string>();
const progressKey = 'english-daily:v1';
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    get length() {
      return storage.size;
    },
    key: (index: number) => [...storage.keys()][index] ?? null,
    getItem: (key: string) => storage.get(key) ?? null,
    removeItem: (key: string) => storage.delete(key),
    setItem: (key: string, value: string) => {
      storage.set(key, value);
    },
  },
});

const { getState, setState, importBackup } = await import('../src/lib/storage');
const { isBackup, ABOUT_MAX } = await import('../src/lib/backup');
const {
  DEFAULT_ABOUT, aboutMe, speakPrompt, mockPrompt, evalPacket, EXTRA_PROMPTS, projectInstructions, learnerProfileMd,
  RUBRICS_MD, syllabusMd, chatgptLaunch,
} = await import('../src/lib/prompts');
const { questionPrompt, storyFeedbackPrompt, tailorPrompt, fullMockPrompt, STORY_WORDS, storyLength } = await import('../src/lib/interviewPrompts');
const { journalPrompt } = await import('../src/lib/journal');
const { LESSON_MINUTES } = await import('../src/lib/plan');
const { SESSIONS } = await import('../src/content');
const { QUESTIONS } = await import('../src/content/interview');

const sessions = Object.values(SESSIONS);
const story: Story = {
  id: 's1', title: 'The slow orders page', situation: 'Our orders page was slow.', task: 'I had to find the reason.',
  action: 'I measured the queries and fixed an N+1 query.', result: 'The page loaded in one second.', tags: ['performance'],
  updated: '2026-12-01T10:00:00.000Z',
};
const posting = 'We are looking for a developer who writes clear code and works well with a remote team.';
const backupFile = (value: unknown) => new File([JSON.stringify(value)], 'backup.json');

/** Saves the name and the About text, like the Settings screen does. */
const saveLearner = (name: string, about?: string) => setState((s) => ({ ...s, settings: { ...s.settings, name, about } }));

// The sentence that follows "About me" in each file. These did not change.
const DAILY_GOALS = 'I am preparing for job interviews in English and I want to be more fluent in everyday conversations.';
const INTERVIEW_GOALS = 'I am preparing for job interviews in English with companies that work with US clients or remote teams.';

type Text = { name: string; text: string };

/** Every prompt that tells ChatGPT who the learner is, built now, with the sentence that follows "About me". */
function promptsAboutMe(): (Text & { goals: string })[] {
  const daily: Text[] = [];
  for (const s of sessions) {
    if (s.speak) daily.push({ name: `S${s.n} speak`, text: speakPrompt(s) });
    if (s.mock) daily.push({ name: `S${s.n} mock`, text: mockPrompt(s) });
  }
  for (const extra of EXTRA_PROMPTS) {
    if (!extra.text.includes('{{WORDS}}')) daily.push({ name: `extra: ${extra.title}`, text: extra.text });
  }
  const interview: Text[] = [
    { name: 'story feedback', text: storyFeedbackPrompt(story) },
    { name: 'job posting', text: tailorPrompt(posting, [story]) },
    { name: 'full mock', text: fullMockPrompt(posting, []) },
  ];
  for (const q of QUESTIONS) {
    interview.push({ name: `question ${q.id}`, text: questionPrompt(q) }, { name: `question ${q.id} with a story`, text: questionPrompt(q, story) });
  }
  return [...daily.map((p) => ({ ...p, goals: DAILY_GOALS })), ...interview.map((p) => ({ ...p, goals: INTERVIEW_GOALS }))];
}

/** Every text that the app makes for ChatGPT, built now from the saved settings. */
function allTexts(): Text[] {
  const { settings } = getState();
  const texts: Text[] = [
    ...promptsAboutMe(),
    ...EXTRA_PROMPTS.map((extra) => ({ name: `extra: ${extra.title}`, text: extra.text })),
    { name: 'project instructions', text: projectInstructions(settings) },
    { name: 'learner-profile.md', text: learnerProfileMd(settings) },
    { name: 'rubrics.md', text: RUBRICS_MD },
    { name: 'syllabus.md', text: syllabusMd() },
    { name: 'journal', text: journalPrompt({ date: '2026-12-01', text: 'Today I felt good.', mood: 4 }) },
  ];
  for (const s of sessions) {
    texts.push({ name: `S${s.n} writing`, text: evalPacket(s, [{ q: 'What does the text say?', a: 'It explains the steps.' }], 'My answer.') });
  }
  return texts;
}

test('a learner who changed nothing gets the default name and the default About text', () => {
  assert.equal(getState().settings.name, 'Dante');
  assert.equal('about' in getState().settings, false, 'the About text is not a saved default');
  assert.equal(aboutMe(), `About me: my name is Dante. ${DEFAULT_ABOUT}`);
  for (const { name, text, goals } of promptsAboutMe()) {
    assert.ok(text.includes(`About me: my name is Dante. ${DEFAULT_ABOUT} ${goals}`), name);
  }
});

test('every prompt with an "About me" part has the name and the About text from Settings', () => {
  saveLearner('Ximena', 'Quechua speaker from Cusco, around A2 level in English, nurse.');
  const first = promptsAboutMe();
  assert.ok(first.length > 150, 'the session, extra and interview prompts are all here');
  for (const { name, text, goals } of first) {
    assert.ok(text.includes(`About me: my name is Ximena. Quechua speaker from Cusco, around A2 level in English, nurse. ${goals}`), name);
    assert.equal(text.split('About me:').length, 2, `${name}: one "About me"`);
  }

  // A change in Settings is in the next prompt. Nothing was built when the files loaded, not even the extra prompts.
  saveLearner('Kenji', 'Japanese speaker from Osaka, B2, data analyst');
  for (const { name, text, goals } of promptsAboutMe()) {
    assert.ok(text.includes(`About me: my name is Kenji. Japanese speaker from Osaka, B2, data analyst. ${goals}`), name);
    assert.doesNotMatch(text, /Ximena|Quechua/, name);
  }
  assert.equal(aboutMe(), 'About me: my name is Kenji. Japanese speaker from Osaka, B2, data analyst.');
});

test('the extra prompts keep their shape for the Coach page', () => {
  assert.deepEqual(EXTRA_PROMPTS.map((extra) => extra.title), ['Free conversation', 'Vocabulary check', 'Explain it simply']);
  for (const extra of EXTRA_PROMPTS) {
    assert.deepEqual(Object.keys(extra), ['title', 'help', 'text']);
    assert.equal(typeof extra.text, 'string');
  }
  assert.ok(EXTRA_PROMPTS[1].text.includes('{{WORDS}}'));
});

test('the project instructions and the learner profile are built from the settings', () => {
  const learner = { name: 'Ximena', about: 'Quechua speaker from Cusco, around A2 level in English, nurse.' };
  const instructions = projectInstructions(learner);
  assert.equal(instructions.split('\n')[0], `You are my English coach. About me: my name is Ximena. ${learner.about}`);
  assert.ok(instructions.includes('\nMy goals: (1) technical English for documentation, meetings and code reviews;'));

  const profile = learnerProfileMd(learner).split('\n');
  assert.equal(profile[0], '# Learner profile — Ximena');
  assert.equal(profile[2], `- About me: ${learner.about}`);
  // The About text replaces the bullets that had the first language, the level and the job. The other bullets stay.
  const bullets = profile.filter((line) => line.startsWith('- ')).map((line) => line.slice(2, line.indexOf(':')));
  assert.deepEqual(bullets, ['About me', 'Gaps', 'Goals for the next 3 months', 'Study routine', 'How I learn best', 'Feedback I want']);

  // Other settings give other texts: the two documents are functions of the settings.
  const other = { name: 'Kenji', about: 'Japanese speaker from Osaka, B2, data analyst.' };
  assert.ok(projectInstructions(other).startsWith(`You are my English coach. About me: my name is Kenji. ${other.about}\n`));
  assert.ok(learnerProfileMd(other).startsWith(`# Learner profile — Kenji\n\n- About me: ${other.about}\n`));
  for (const text of [projectInstructions(other), learnerProfileMd(other)]) assert.doesNotMatch(text, /Ximena|Quechua|Dante|Mexico/);
});

test('a missing or blank About text gives the default text', () => {
  // The default keeps every fact of the texts that were written by hand before: two prompts and learner-profile.md.
  for (const fact of [
    'Spanish speaker', 'Mexico', 'B1 level in English', 'self-assessed', 'fullstack developer', 'React', 'NestJS', 'PostgreSQL', 'TypeScript',
    'I can have non-technical conversations but without much fluency.',
  ]) {
    assert.ok(DEFAULT_ABOUT.includes(fact), fact);
  }
  assert.ok(DEFAULT_ABOUT.length <= ABOUT_MAX, 'the Settings field shows the default text, so it must fit');

  for (const about of [undefined, '', '   ', ' \n\t ', '-', '...']) {
    const learner = { name: 'Ximena', about };
    assert.equal(aboutMe(learner), `About me: my name is Ximena. ${DEFAULT_ABOUT}`, JSON.stringify(about));
    assert.ok(projectInstructions(learner).startsWith(`You are my English coach. About me: my name is Ximena. ${DEFAULT_ABOUT}\n`));
    assert.ok(learnerProfileMd(learner).includes(`\n- About me: ${DEFAULT_ABOUT}\n`));
  }

  // The same for the settings that the app saves: unset first, then left empty in the field.
  for (const about of [undefined, '']) {
    saveLearner('Ximena', about);
    for (const { name, text, goals } of promptsAboutMe()) {
      assert.ok(text.includes(`About me: my name is Ximena. ${DEFAULT_ABOUT} ${goals}`), name);
    }
  }
});

test('the texts read well with an empty name, and with text that needs cleaning', () => {
  for (const name of ['', '   ', '?']) {
    const learner = { name, about: 'I am a nurse from Peru.' };
    assert.equal(aboutMe(learner), 'About me: I am a nurse from Peru.');
    assert.equal(projectInstructions(learner).split('\n')[0], 'You are my English coach. About me: I am a nurse from Peru.');
    assert.equal(learnerProfileMd(learner).split('\n')[0], '# Learner profile');
  }
  saveLearner('');
  for (const { name, text, goals } of promptsAboutMe()) {
    assert.ok(text.includes(`About me: ${DEFAULT_ABOUT} ${goals}`), name);
    assert.doesNotMatch(text, /my name is/, name);
  }

  // The field has several lines, but each prompt needs the text on one line, ending like a sentence.
  assert.equal(aboutMe({ name: '  Ana   María ', about: ' I am a nurse from Peru.\n\nMy level   is A2 ' }), 'About me: my name is Ana María. I am a nurse from Peru. My level is A2.');
  assert.equal(learnerProfileMd({ name: 'Ana', about: 'Nurse from Peru\nLevel A2' }).split('\n')[2], '- About me: Nurse from Peru, Level A2.');
  // Settings asks for the first language, the level and the job, so many learners write one per line.
  for (const [about, line] of [
    ['Spanish\nB1\nBackend developer', 'Spanish, B1, Backend developer.'],
    ['Spanish  \r\n B1 \r\n\r\n Backend developer\n', 'Spanish, B1, Backend developer.'],
    ['Spanish.\nB1.\nBackend developer.', 'Spanish. B1. Backend developer.'],
    ['First language: Spanish,\nLevel:\nB1', 'First language: Spanish, Level: B1.'],
    ['Developer (React)\nLevel B1', 'Developer (React), Level B1.'],
    ['- Spanish\n- B1\n\n* Backend developer', 'Spanish, B1, Backend developer.'],
    ['1. Spanish\n---\n2) 3.5 years in React', 'Spanish, 3.5 years in React.'],
    // A sentence that goes on in the next line.
    ['I am a fullstack developer with five years of\nexperience in React.\nMy level is B1.', 'I am a fullstack developer with five years of experience in React. My level is B1.'],
  ]) {
    assert.equal(aboutMe({ name: '', about }), `About me: ${line}`, JSON.stringify(about));
  }
  for (const [about, end] of [
    ['Is this enough?', 'enough?'], ['I love English!', 'English!'], ['I say "hello."', '"hello."'], ['Developer (React)', '(React).'],
    ['Nurse from Peru,', 'Peru.'], ['My level: ', 'level.'],
  ]) {
    assert.ok(aboutMe({ name: '', about }).endsWith(end), about);
  }
  assert.equal(aboutMe({ name: 'Dante G.', about: 'Developer.' }), 'About me: my name is Dante G. Developer.');

  // With any of these, the lines that say who the learner is have no hole in them.
  for (const learner of [{ name: '', about: '' }, { name: 'Ana', about: undefined }, { name: 'Ana María', about: 'Nurse' }]) {
    const lines = [aboutMe(learner), projectInstructions(learner).split('\n')[0], ...learnerProfileMd(learner).split('\n').slice(0, 3)];
    for (const line of lines) assert.doesNotMatch(line, /undefined|null|NaN| {2}|\.\.|: \.| \./, `${JSON.stringify(learner)}: ${line}`);
  }
});

test('with another name, no text for ChatGPT says "Dante"', () => {
  // The control: the default name is in the prompts, so this test can fail.
  saveLearner('Dante');
  assert.ok(allTexts().filter(({ text }) => text.includes('Dante')).length > 150);

  saveLearner('Ximena');
  const texts = allTexts();
  assert.ok(texts.length > 250, 'the session, extra, interview and journal prompts and the project files are all here');
  for (const { name, text } of texts) assert.doesNotMatch(text, /dante/i, name);
  for (const { name, text } of promptsAboutMe()) assert.ok(text.includes('my name is Ximena.'), name);
});

test('with another level, no text for ChatGPT asks for the level of the default text', () => {
  const levels = (text: string) => text.replaceAll('A2, B1, B1+, B2, B2+, C1', 'any level').match(/\bB1\b.*/g) ?? [];
  // The control: the default text has the level, so this test can fail.
  assert.ok(promptsAboutMe().every(({ text }) => levels(text).length === 1));

  saveLearner('Ximena', 'Quechua speaker from Cusco, around A2 level in English, nurse.');
  // rubrics.md describes each level, so it stays out.
  for (const { name, text } of allTexts().filter((item) => item.name !== 'rubrics.md')) assert.deepEqual(levels(text), [], name);
});

test('the instructions and the profile say the real minutes of a lesson', () => {
  for (const text of [projectInstructions(getState().settings), learnerProfileMd(getState().settings)]) {
    assert.ok(text.includes(`one session a day (about ${LESSON_MINUTES} minutes)`));
    const minutes = [...text.matchAll(/about (\d+) minutes/g)].map((found) => Number(found[1]));
    assert.deepEqual(minutes, [LESSON_MINUTES]);
  }
});

test('the story editor and the story prompt ask for the same length', () => {
  assert.deepEqual(STORY_WORDS, { min: 150, max: 250 });
  const { min, max } = STORY_WORDS;

  // The prompt asks the coach for a spoken version inside the range of the editor.
  const spoken = storyFeedbackPrompt(story).split('\n').find((line) => line.startsWith('SPOKEN VERSION')) ?? '';
  assert.ok(spoken.includes(`in about 2 minutes (${min}–${max} words)`), spoken);
  assert.deepEqual([...spoken.matchAll(/\d+/g)].map((found) => Number(found[0])), [2, min, max]);

  // So the editor never marks a version of that length as too short or too long.
  assert.equal(storyLength(min - 1), 'short');
  assert.equal(storyLength(max + 1), 'long');
  for (let words = min; words <= max; words++) assert.equal(storyLength(words), 'good', `${words} words`);
  assert.equal(storyLength(0), 'short');

  // The editor screen cannot run in these tests, so its source is checked: it uses the shared range and check,
  // and it has no numbers of its own for the length of a story.
  const editor = readFileSync(new URL('../src/screens/Interview.tsx', import.meta.url), 'utf8');
  for (const shared of ['STORY_WORDS.min', 'STORY_WORDS.max', 'storyLength(']) assert.ok(editor.includes(shared), shared);
  assert.doesNotMatch(editor, /\d+–\d+ words|aim for \d|words\s*[<>]=?\s*\d/i);
});

test('backup data with and without the About text is valid, and the prompts use what was restored', async () => {
  const without = { v: 1, records: {}, settings: { name: 'Lupita' } };
  const withAbout = { v: 1, records: {}, settings: { name: 'Lupita', about: 'Spanish speaker from Chile, B1, tester.' } };
  assert.ok(isBackup(without));
  assert.ok(isBackup(withAbout));
  assert.ok(isBackup({ ...without, settings: { about: '' } }));
  assert.ok(isBackup({ ...without, settings: { about: 'a'.repeat(ABOUT_MAX) } }));
  // Only text, and never longer than the Settings field allows.
  for (const bad of ['a'.repeat(ABOUT_MAX + 1), 7, null, false, ['text'], { text: 'About me' }]) {
    assert.equal(isBackup({ ...without, settings: { about: bad } }), false, JSON.stringify(bad));
  }

  assert.equal(await importBackup(backupFile(withAbout)), null);
  assert.equal(getState().settings.about, 'Spanish speaker from Chile, B1, tester.');
  assert.equal(aboutMe(), 'About me: my name is Lupita. Spanish speaker from Chile, B1, tester.');
  assert.ok(isBackup(JSON.parse(storage.get(progressKey) ?? 'null')), 'what the app saves is valid too');

  // An old backup has no About text. The setting gets no saved default, and the prompts use the default text.
  assert.equal(await importBackup(backupFile(without)), null);
  assert.equal('about' in getState().settings, false);
  assert.equal(aboutMe(), `About me: my name is Lupita. ${DEFAULT_ABOUT}`);
  assert.ok(isBackup(JSON.parse(storage.get(progressKey) ?? 'null')));
});

test('with the longest About text, the link that opens ChatGPT still has the prompt inside', () => {
  // The worst case for the length of the link: a project link, and an About text where each character takes three bytes.
  const project = 'https://chatgpt.com/g/g-p-0123456789abcdef0123456789abcdef-english-coach/project';
  saveLearner('Ximena', '語'.repeat(ABOUT_MAX));
  for (const s of sessions) {
    for (const [name, prompt] of [['speak', s.speak && speakPrompt(s)], ['mock', s.mock && mockPrompt(s)]] as const) {
      if (!prompt) continue;
      const link = chatgptLaunch(prompt, project);
      assert.ok(link.url.startsWith(`${project}?q=`), `S${s.n} ${name}`);
      assert.equal(link.prefilled, true, `S${s.n} ${name}`);
    }
  }
});
