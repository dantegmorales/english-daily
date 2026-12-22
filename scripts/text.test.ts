import assert from 'node:assert/strict';
import { test } from 'node:test';
import { closeAnswer, diffWords, errorTokens, hintGivesAnswer, isFormSlip, matchAnswer, optionOrder, pickWordOrder, shortFormAtEnd, shownAnswers, splitSentences, termAnswers, usesTerm, wordCount, wrongNegativeOrder } from '../src/lib/text';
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

test('"not" before the subject of a question is wrong, although the short form is right', () => {
  const call = { before: '', after: ' you call me yesterday?' };
  assert.equal(matchAnswer("Didn't", ["Didn't"], call), 'exact');
  assert.equal(matchAnswer('Did not', ["Didn't"], call), 'wrong', 'did not you call');
  assert.equal(wrongNegativeOrder('Did not', call), true);
  assert.equal(isFormSlip('Did not', ["Didn't"], call), false, 'it is not a wrong form of a word');
  assert.equal(matchAnswer('do not', ["don't"], { before: 'Why ', after: ' we make her a cake?' }), 'wrong');
  const whole = ["Didn't you see", 'Did you not see'];
  assert.deepEqual(['Did not you see', 'did you not see', "didn't you see"].map((typed) => matchAnswer(typed, whole, { before: '', after: ' the bus?' })), ['wrong', 'exact', 'exact']);
  assert.equal(matchAnswer('is not it', ["isn't it"], { before: "It's cold, ", after: '?' }), 'wrong');
  assert.equal(matchAnswer('is not', ["isn't"], { before: 'Why ', after: ' it working?' }), 'wrong');
  // In a statement the same words are right.
  assert.equal(matchAnswer('do not', ["don't"], { before: 'We ', after: ' have time today.' }), 'exact');
  assert.equal(matchAnswer('is not', ["isn't"], { before: 'I think that this ', after: ' it.' }), 'exact');
  assert.equal(matchAnswer('was not', ["wasn't"], { before: 'The winner ', after: ' you.' }), 'exact');
  assert.equal(matchAnswer('did not think', ["didn't think"], { before: 'I ', after: ' you would come.' }), 'exact');
  // The "not" of the sentence around the gap is not the learner's.
  assert.equal(matchAnswer('happy', ['happy'], { before: 'Is not he ', after: '?' }), 'exact');
  assert.equal(matchAnswer('Did not you', ['Did not you'], call), 'exact', 'an answer that the lesson gives in full wins');
});

test('an answer with only its apostrophe missing is close, and it shows the right spelling', () => {
  const know = { before: 'I ', after: ' know the answer.' };
  assert.equal(matchAnswer('dont', ["don't", 'do not'], know), 'close');
  assert.equal(closeAnswer('dont', ["don't", 'do not'], know), "don't");
  assert.deepEqual(['Im', 'wont', 'theyve', 'didnt', 'youre', 'thats'].map((typed, i) => matchAnswer(typed, [["I'm"], ["won't"], ["They've"], ["Didn't"], ["You're"], ["That's"]][i])),
    ['close', 'close', 'close', 'close', 'close', 'close']);
  assert.equal(matchAnswer('didnt', ["Didn't"], { before: '', after: ' you call me?' }), 'close');
  // Short forms that are also other words are not repaired, and another word stays wrong.
  assert.equal(matchAnswer('its', ["it's"]), 'wrong');
  assert.equal(matchAnswer('were', ["we're"]), 'wrong');
  assert.equal(matchAnswer('well', ["we'll"]), 'wrong');
  assert.equal(matchAnswer('cant', ['can']), 'wrong');
  assert.equal(matchAnswer('dosent', ["doesn't"]), 'wrong');
  assert.equal(matchAnswer('its', ['its']), 'exact');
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
  // A title goes with its name.
  assert.deepEqual(splitSentences('Dear Ms. Novak, I will arrive at ten. Dr. Lee and Mr. Ito are coming too.'), ['Dear Ms. Novak, I will arrive at ten.', 'Dr. Lee and Mr. Ito are coming too.']);
  assert.deepEqual(splitSentences('I asked the Dr. She said yes.'), ['I asked the Dr. She said yes.'], 'a title at the end of a sentence is rare, and the text stays whole');
});

test('a short form cannot end a clause', () => {
  const yes = { before: '“Is there a bank near here?” “Yes, ', after: '.”' };
  assert.equal(matchAnswer('there is', ['there is'], yes), 'exact');
  for (const typed of ["there's", 'There’s', "there's.", 'theres']) {
    assert.equal(matchAnswer(typed, ['there is'], yes), 'wrong', typed);
    assert.equal(shortFormAtEnd(typed, ['there is'], yes), true, typed);
    assert.equal(isFormSlip(typed, ['there is'], yes), false, 'it is not a wrong form of a word');
  }
  assert.equal(matchAnswer("he's", ['he is', 'that is'], { before: 'I have no idea who ', after: '.' }), 'wrong');
  assert.equal(matchAnswer("I've", ['I have'], { before: '“Have you finished?” “Yes, ', after: ',” she said.' }), 'wrong');
  assert.equal(matchAnswer("I'd", ['I would'], { before: '“Would you go?” “Yes, ', after: '' }), 'wrong');
  assert.equal(matchAnswer("it's", ['it is'], { before: 'Do you know what time ', after: '?' }), 'wrong');
  // The negative short form is right at the end, and so is a short form when the clause goes on.
  assert.equal(matchAnswer("there isn't", ['there is not'], { before: '“No, ', after: '.”' }), 'exact');
  assert.equal(matchAnswer("there's", ['there is'], { before: 'Look, ', after: ' a bank on the corner.' }), 'exact');
  assert.equal(matchAnswer("he's", ['he is'], { before: 'I think ', after: ' right.' }), 'exact');
  // An answer of the key that ends this way is another thing: a name with 's, or let's.
  assert.equal(matchAnswer("Ana's", ["Ana's"], { before: 'This laptop is ', after: '.' }), 'exact');
  assert.equal(matchAnswer("ana´s", ["Ana's"], { before: 'This laptop is ', after: '.' }), 'exact');
  assert.equal(matchAnswer("let's", ["let's", 'we should'], { before: '“Should we start?” “Yes, ', after: '.”' }), 'exact');
  assert.equal(shortFormAtEnd("Ana's", ["Ana's"], { before: 'This laptop is ', after: '.' }), false);
  // A recall card has no sentence around the answer, so nothing changes there.
  assert.equal(matchAnswer("there's", ['there is']), 'exact');
  assert.equal(shortFormAtEnd("there's", ['there is']), false);
});

test('a mark that touches the wrong words can be tapped like them', () => {
  const marks = (before: string, wrong: string, after: string) => errorTokens({ before, wrong, after }).filter((tk) => tk.err && tk.t.trim()).map((tk) => tk.t);
  assert.deepEqual(marks('', 'Are you agree', '?'), ['Are', 'you', 'agree', '?']);
  assert.deepEqual(marks('She said, “', 'Is', ' important to read it.”'), ['“', 'Is']);
  assert.deepEqual(marks('We ', 'use', ' to deploy by hand, but now we have a pipeline.'), ['use']);
  assert.deepEqual(marks('I went ', 'to home', '. Then I slept.'), ['to', 'home', '.']);
  assert.deepEqual(marks('It is ', 'child', "'s toy."), ['child'], 'letters after the mistake are another piece');
  // The places stay as they were: one piece for each word and each space.
  const pieces = errorTokens({ before: 'We ', wrong: 'was late', after: '. Sorry!' });
  assert.deepEqual(pieces.map((tk) => tk.t), ['We', ' ', 'was', ' ', 'late', '.', ' ', 'Sorry!']);
  assert.deepEqual(pieces.map((tk) => tk.err), [false, false, true, true, true, true, false, false]);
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

test('the feedback of a wrong gap shows three answers, and first the one that the learner almost wrote', () => {
  assert.equal(shownAnswers('went', ['takes', 'lasts'], {}), 'takes / lasts');
  const many = ['takes', 'lasts', 'needs', 'finishes in', 'runs in'];
  assert.equal(shownAnswers('went', many, {}), 'takes / lasts / needs. Other answers are right too.');
  assert.equal(shownAnswers('run in', many, {}), 'runs in / takes / lasts. Other answers are right too.');
});

test('a word card accepts a pronoun in the place of the person or the thing', () => {
  assert.equal(matchAnswer('walk me through', termAnswers('to walk (someone) through')), 'exact');
  assert.equal(matchAnswer('do me a favor', termAnswers('to do (someone) a favor')), 'exact');
  assert.equal(matchAnswer('take it personally', termAnswers('to take (something) personally')), 'exact');
  assert.equal(matchAnswer('catch my attention', termAnswers("to catch (someone's) attention")), 'exact');
  assert.equal(matchAnswer('ahead of his time', termAnswers('ahead of (her) time')), 'exact');
  assert.equal(matchAnswer("I'm afraid", termAnswers("I'm afraid…")), 'exact');
  assert.equal(matchAnswer('walk over there', termAnswers('to walk (someone) through')), 'wrong');
});

test('the words of a lesson count in any form that the learner writes', () => {
  const uses = (term: string, text: string) => assert.equal(usesTerm(term, text), true, `${term}: ${text}`);
  uses('to stand out', 'My CV stood out.');
  uses('to do your homework', 'I did my homework before the interview.');
  uses('to break', 'The build broke, and now it is broken again.');
  uses('to throw away', 'The milk was old, so I threw it away.');
  uses('to call back', 'Can I call you back in an hour?');
  uses('to take (something) for granted', 'We took the backups for granted.');
  uses('to get rid of', 'We got rid of 2,000 lines of old code.');
  uses('large language model (LLM)', 'I asked an LLM, and two LLMs gave the same answer.');
  uses('on-call', "I'm on call this weekend.");
  // The keyboard of a phone types the curly apostrophe.
  uses("why didn't you", 'Why didn’t you call me?');
  uses("why didn't you", "Why didn't you call me?");
  uses("I'm going to", 'Tomorrow I’m going to visit my aunt.');
  uses("isn't he?", 'He is your brother, isn’t he?');
  uses("one's own", 'It is good to have one’s own room.');
  assert.equal(usesTerm('to stand out', 'We stand in the door.'), false);
  assert.equal(usesTerm('large language model (LLM)', 'I asked a small model.'), false);
  assert.equal(usesTerm('to run', 'The orange is fresh.'), false);
});


test('a word with a short form, a hyphen or a comma in a number counts like the others', () => {
  const share = (target: string, typed: string) => diffWords(target, typed).accuracy;
  // The same text is always 100 %.
  for (const text of ["I didn't go.", "I'm afraid we don't have a smaller one.", 'The list has 1,000 rows.', 'The rows re-render too often.']) {
    assert.equal(share(text, text), 1, text);
  }
  // The last two tiles of a sentence to order in the wrong place: one word of nine is out of order.
  const order = diffWords("My parents didn't call, and neither did my sister.", "My parents didn't call, and neither did sister. my");
  assert.equal(order.accuracy, 8 / 9);
  assert.deepEqual(order.words.filter((word) => !word.ok).map((word) => word.w), ['my']);
  // What the microphone hears can have the full form for the short one, or the short one for the full form.
  assert.equal(share("I didn't go.", 'I did not go'), 1);
  assert.equal(share('I did not go.', "I didn't go"), 1);
  assert.equal(share("I didn't go.", 'I did go'), 2 / 3, 'half of a word is not the word');
  assert.deepEqual(diffWords("I didn't go.", 'I did go').words.map((word) => word.ok), [true, false, true]);
  assert.equal(share('We need a re-render.', 'we need a rerender'), 3 / 4);
  // A mark alone is not a word: nobody can say it, so it does not count.
  assert.equal(share('Yes — it works.', 'yes it works'), 1);
  assert.equal(share('', 'anything'), 0);
});

test('the options of a question get an order of their own, the same after a reload', () => {
  const ids = Array.from({ length: 24 }, (_, i) => `s1-q${i + 1}`);
  for (const id of ids) {
    const order = optionOrder(4, id);
    assert.deepEqual([...order].sort(), [0, 1, 2, 3], id);
    assert.deepEqual(optionOrder(4, id), order, 'the same order again');
  }
  // Ids that differ only at the end do not share their order.
  assert.ok(new Set(ids.map((id) => optionOrder(4, id).join(''))).size >= 12);
  assert.ok(new Set(['s1-q20', 's1-q21', 's1-q22', 's1-q23', 's1-q24'].map((id) => optionOrder(3, id).join(''))).size >= 3);
  assert.deepEqual(optionOrder(1, 'x'), [0]);
  assert.deepEqual(optionOrder(0, 'x'), []);
});

test('diffWords reads a short form with the word after it', () => {
  assert.equal(diffWords("It's been a long day.", "It's been a long day.").accuracy, 1);
  assert.equal(diffWords("It's been a long day.", 'It has been a long day.').accuracy, 1);
  assert.equal(diffWords('It has been a long day.', 'It’s been a long day.').accuracy, 1);
  assert.equal(diffWords("She's finished the report.", 'She has finished the report.').accuracy, 1);
  assert.equal(diffWords("She's finished the report.", 'She is finished the report.').accuracy, 1);
  assert.equal(diffWords("I'd already seen it.", 'I had already seen it.').accuracy, 1);
  assert.equal(diffWords("I'd like a coffee.", 'I would like a coffee.').accuracy, 1);
  assert.equal(diffWords("You'd better go now.", 'You had better go now.').accuracy, 1);
  // "has" before a noun is not "'s", and "'s" before a noun is not "has".
  assert.deepEqual(diffWords('She has a dog.', "She's a dog.").words.map((w) => w.ok), [true, false, true, true]);
  assert.deepEqual(diffWords("She's a developer.", 'She has a developer.').words.map((w) => w.ok), [false, true, true]);
  // The same tiles in the wrong order are still wrong.
  assert.ok(diffWords("It's been a long day.", "been It's a long day.").accuracy < 1);
});

test('diffWords does not count a mark that stands alone', () => {
  const same = diffWords('The build — after the fix — passed.', 'The build — after the fix — passed.');
  assert.equal(same.accuracy, 1);
  assert.ok(same.words.every((w) => w.ok));
  assert.equal(diffWords('The build — after the fix — passed.', 'The build passed.').accuracy, 3 / 6);
});
