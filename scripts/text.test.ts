import assert from 'node:assert/strict';
import { test } from 'node:test';
import { closeAnswer, hintGivesAnswer, isFormSlip, matchAnswer, pickWordOrder, splitSentences, termAnswers, wordCount } from '../src/lib/text';
import { SESSIONS, PLAN, isSaturday } from '../src/content';
import { sentenceWords } from '../src/lib/chunks';

// A small word list for the pure tests. The gap screen passes the course lexicon.
const known = ['am', 'is', 'show', 'how', 'ever'];
const isWord = (word: string) => known.includes(word);

test('without options, one typo in a longer answer is close', () => {
  assert.equal(matchAnswer('Explains.', ['explains']), 'exact');
  assert.equal(matchAnswer('enviroment', ['environment']), 'close');
  // Recall cards call it this way and keep this behavior.
  assert.equal(matchAnswer('explain', ['explains', 'shows', 'describes']), 'close');
  assert.equal(matchAnswer('write', ['wrote'], {}), 'close', 'empty options know no real words');
  assert.equal(matchAnswer('doe', ['does']), 'wrong', 'answers of 4 letters or less have no typo allowance');
  assert.equal(matchAnswer('describe', ['explains']), 'wrong');
  assert.equal(matchAnswer('  ', ['explains']), 'wrong');
});

test('the short forms of has and had are right, and they do not make a wrong sentence right', () => {
  const has = ['has finished', 'finished'];
  assert.deepEqual(["'s finished", '’s finished', "'S finished."].map((typed) => matchAnswer(typed, has, { hint: 'finish' })), ['exact', 'exact', 'exact']);
  assert.equal(matchAnswer("'d already left", ['had already left']), 'exact');
  assert.equal(matchAnswer("'s been waiting", ['has been waiting']), 'exact');
  // They are still the short forms of is and would.
  assert.equal(matchAnswer("'s waiting", ['is waiting']), 'exact');
  assert.equal(matchAnswer("'d wait", ['would wait']), 'exact');
  assert.equal(matchAnswer("'s waited", ['is waiting'], { hint: 'wait' }), 'wrong');
  assert.equal(matchAnswer('is finished', ['has finished'], { hint: 'finish' }), 'wrong', 'the complete words are not short forms');
  assert.equal(matchAnswer("'s finishd", has, { hint: 'finish' }), 'close');
  assert.equal(closeAnswer("'s finishd", has, { hint: 'finish' }), 'has finished');
});

test('a term with a part in parentheses has more than one right answer', () => {
  const all = (term: string, typed: string[]) => typed.map((value) => matchAnswer(value, termAnswers(term)));
  assert.deepEqual(all('to keep (someone) posted', ['to keep someone posted', 'keep someone posted', 'keep posted', 'to keep (someone) posted']), ['exact', 'exact', 'exact', 'exact']);
  assert.deepEqual(all('large language model (LLM)', ['LLM', 'large language model']), ['exact', 'exact']);
  assert.deepEqual(all('LTS (long-term support)', ['LTS', 'long-term support']), ['exact', 'exact']);
  assert.deepEqual(all('to miss (a flight)', ['miss', 'to miss a flight', 'a flight']), ['exact', 'exact', 'wrong']);
  assert.deepEqual(all('to deploy', ['deploy', 'to deploy', 'to']), ['exact', 'exact', 'wrong']);
});

test('a near miss made of real words is a wrong form, not a typo', () => {
  const answers = ['explains', 'shows', 'describes'];
  const opts = { hint: 'explain', isWord };
  assert.equal(matchAnswer('explain', answers, opts), 'wrong', 'the hint is a real word');
  assert.equal(isFormSlip('explain', answers, opts), true);
  assert.equal(matchAnswer('show', answers, opts), 'wrong', 'the word list knows it');
  assert.equal(isFormSlip('show', answers, opts), true);
  assert.equal(matchAnswer('explans', answers, opts), 'close');
  assert.equal(isFormSlip('explans', answers, opts), false);
  assert.equal(matchAnswer('explains', answers, opts), 'exact');
  assert.equal(isFormSlip('explains', answers, opts), false);

  // Irregular forms and answers with two words.
  assert.equal(matchAnswer('write', ['wrote'], { hint: 'write' }), 'wrong');
  assert.equal(isFormSlip('write', ['wrote'], { hint: 'write' }), true);
  assert.equal(matchAnswer('remove', ['removed'], { hint: 'remove' }), 'wrong');
  assert.equal(matchAnswer('is send', ['is sent'], { hint: 'send (passive)', isWord }), 'wrong');
  assert.equal(matchAnswer('Is send.', ['is sent'], { hint: 'send (passive)', isWord }), 'wrong', 'capital letters and the final period do not matter');
});

test('a typo that is not a real word stays close', () => {
  assert.equal(matchAnswer('enviroment', ['environment'], { isWord }), 'close');
  assert.equal(matchAnswer('am readin', ['am reading'], { hint: 'read', isWord }), 'close');
  assert.equal(matchAnswer('proces', ['process'], { isWord }), 'close', 'also when the answer ends in s');
  assert.equal(matchAnswer('remved', ['removed'], { hint: 'remove', isWord }), 'close');
  // A stray comma or a space in the wrong place is a typing slip, even when every word is real.
  assert.equal(matchAnswer('am, reading', ['am reading'], { hint: 'read', isWord: () => true }), 'close');
  assert.equal(matchAnswer('how ever', ['however'], { isWord }), 'close');
  assert.equal(isFormSlip('how ever', ['however'], { isWord }), false);
});

test('a final -s or -d more or less is another form, also for words that no list knows', () => {
  // The typical mistakes of the course: plural of an uncountable noun, a missing or extra -s, the wrong tense.
  assert.equal(matchAnswer('informations', ['information', 'data'], {}), 'wrong');
  assert.equal(isFormSlip('informations', ['information', 'data'], {}), true);
  assert.equal(matchAnswer('display', ['shows', 'displays'], { hint: 'show' }), 'wrong', 'the base form of another accepted verb');
  assert.equal(matchAnswer('simulates', ['simulate'], { hint: 'simulate' }), 'wrong');
  assert.equal(matchAnswer('completed', ['complete'], {}), 'wrong');
  assert.equal(matchAnswer('expire', ['expired'], {}), 'wrong');
  assert.equal(matchAnswer('merges', ['merged'], { hint: 'merge (participle)' }), 'wrong');
  assert.equal(matchAnswer('are stores', ['are stored'], {}), 'wrong', 'the one changed word of a longer answer');
  assert.equal(isFormSlip('are stores', ['are stored'], {}), true);

  // A last letter that belongs to the word is a spelling slip.
  for (const [typed, answer] of [['proces', 'process'], ['processs', 'process'], ['statu', 'status'], ['analysi', 'analysis'],
    ['spee', 'speed'], ['metho', 'method'], ['methos', 'method'], ['explainss', 'explains'], ['showd', 'shows']]) {
    assert.equal(matchAnswer(typed, [answer], {}), 'close', `${typed} for ${answer}`);
  }
  // Without options (the card deck) nothing changes.
  assert.equal(matchAnswer('informations', ['information']), 'close');
});

test('-ed or -es without its last letter is a typo, unless that is the base form', () => {
  const opts = (hint: string) => ({ hint, isWord: (word: string) => ['have', 'was', 'sent', 'hop'].includes(word) });
  for (const [typed, answer, hint] of [['deploye', 'deployed', 'deploy'], ['shippe', 'shipped', 'ship'], ['carrie', 'carried', 'carry'],
    ['have fixe', 'have fixed', 'fix'], ['fetche', 'fetches', 'fetch'], ['wa sent', 'was sent', 'send']]) {
    assert.equal(matchAnswer(typed, [answer], opts(hint)), 'close', `${typed} for ${answer}`);
    assert.equal(isFormSlip(typed, [answer], opts(hint)), false, typed);
  }
  // The base form ends in -e, so it is another form, also when the text without -e is a word (hop).
  for (const [typed, answer] of [['remove', 'removed'], ['hope', 'hoped'], ['release', 'releases']]) {
    assert.equal(matchAnswer(typed, [answer], opts(typed)), 'wrong', `${typed} for ${answer}`);
    assert.equal(isFormSlip(typed, [answer], opts(typed)), true, typed);
  }
});

test('another real word is wrong, and only another form gets the form message', () => {
  const known = (word: string) => ['would', 'could', 'cold', 'in', 'on', 'monday', 'a', 'an', 'hour'].includes(word);
  assert.equal(matchAnswer('would', ['could'], { isWord: known }), 'wrong');
  assert.equal(isFormSlip('would', ['could'], { isWord: known }), false, 'another word, not another form');
  assert.equal(matchAnswer('in Monday', ['on Monday'], { isWord: known }), 'wrong', 'a wrong preposition is not a typo');
  assert.equal(isFormSlip('in Monday', ['on Monday'], { isWord: known }), false);
  assert.equal(matchAnswer('a hour', ['an hour'], { isWord: known }), 'wrong', 'a wrong article is not a typo');
  assert.equal(isFormSlip('a a cold hour', ['as a cold hour'], { isWord: known }), false, '"a" is no form of "as"');
  assert.equal(matchAnswer('coud', ['could'], { isWord: known }), 'close');
});

test('a close answer names the answer it almost spells', () => {
  const answers = ['removed', 'deleted', 'dropped'];
  assert.equal(closeAnswer('droped', answers), 'dropped');
  assert.equal(closeAnswer('Delted.', answers, { hint: 'remove' }), 'deleted');
  assert.equal(closeAnswer('remove', answers, { hint: 'remove' }), undefined, 'a wrong form is not close to anything');
  assert.equal(closeAnswer('fixed', answers), undefined);
});

test('hint notes are not words, an exact answer wins, and only a near miss is a form slip', () => {
  // "(present)" is a note. A slash separates two hint words.
  assert.equal(matchAnswer('write', ['wrote'], { hint: 'send (write)' }), 'close');
  assert.equal(matchAnswer('write', ['wrote'], { hint: 'send / write' }), 'wrong');
  assert.equal(matchAnswer('train', ['trains'], { hint: 'train (passive, past)' }), 'wrong');

  assert.equal(matchAnswer('fail', ['fails', 'fail'], { hint: 'fail', isWord: () => true }), 'exact');

  // Far from every answer, or an answer too short for a typo: wrong as before, with the usual feedback.
  assert.equal(matchAnswer('describe', ['explains'], { hint: 'explain', isWord: () => true }), 'wrong');
  assert.equal(isFormSlip('describe', ['explains'], { hint: 'explain', isWord: () => true }), false);
  assert.equal(matchAnswer('run', ['ran'], { hint: 'run' }), 'wrong');
  assert.equal(isFormSlip('run', ['ran'], { hint: 'run' }), false);
});

test('a gap hint that shows the answer is detected', () => {
  assert.equal(hintGivesAnswer('went (past of go)', ['went']), true);
  assert.equal(hintGivesAnswer('past of "go"', ['went']), false);
  assert.equal(hintGivesAnswer('use "have been" + -ing', ['have been working']), false);
  assert.equal(hintGivesAnswer("don't + verb", ["don't"]), true);
  assert.equal(hintGivesAnswer('an article', ['a']), false, 'a word inside another word is not a leak');
});

test('a sentence does not end after "p.m." or after a question in quotes, if it goes on', () => {
  assert.deepEqual(splitSentences('Don’t drink coffee after 4 p.m. if you can. It ended at 9 p.m. Then we slept.'), ['Don’t drink coffee after 4 p.m. if you can.', 'It ended at 9 p.m.', 'Then we slept.']);
  assert.deepEqual(splitSentences('"Is it ready?" is a good question. "Yes!" Ana said.'), ['"Is it ready?" is a good question.', '"Yes!"', 'Ana said.']);
  assert.deepEqual(splitSentences('We use hooks. useMemo saves a value.'), ['We use hooks.', 'useMemo saves a value.']);
  assert.deepEqual(splitSentences(''), []);
});

test('Word order shows a complete sentence, with only one right order when the reading has one', () => {
  const pick = (text: string, terms: string[] = []) => pickWordOrder([text], terms);
  assert.equal(pick('TypeORM and Prisma are two popular tools. Many teams use a tool like this.', ['tool']), 'Many teams use a tool like this.');
  // At the end, the period shows which of the two is the last one.
  assert.equal(pick('The section explains them with examples and screenshots.'), 'The section explains them with examples and screenshots.');
  assert.equal(pick('My back or my wrists hurt every day.'), 'My back or my wrists hurt every day.', 'better than no sentence');
  assert.deepEqual(sentenceWords('Is it really ready for all users?'), ['Is', 'it', 'really', 'ready', 'for', 'all', 'users?']);
  for (const s of Object.values(SESSIONS)) {
    if (!s.reading.length) continue;
    const sentence = pickWordOrder(s.reading, s.vocab.map((v) => v.term));
    assert.match(sentence, /^["“]?[A-Z0-9].*[.!?]["”]?$/, `S${s.n}`);
  }
});

test('Word order sentences are short enough for tiles on a phone', () => {
  const long: string[] = [];
  for (const n of PLAN) {
    const s = SESSIONS[n];
    if (n === 1 || isSaturday(n) || !s.reading.length) continue;
    const sentence = pickWordOrder(s.reading, s.vocab.map((v) => v.term));
    assert.ok(wordCount(sentence) >= 6, `S${n}: ${sentence}`);
    if (wordCount(sentence) > 12) long.push(`S${n} (${wordCount(sentence)})`);
  }
  // A reading without a short sentence uses its shortest one.
  assert.ok(long.length <= 3, long.join(', '));
});
