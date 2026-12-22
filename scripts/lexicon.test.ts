import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gapWords, isKnownWord, matchGap } from '../src/lib/lexicon';
import { isFormSlip, matchAnswer, norm } from '../src/lib/text';
import { SESSIONS } from '../src/content';

const gaps = Object.values(SESSIONS).flatMap((s) => s.gaps);
// What the gap screen passes to matchAnswer.
const real = (hint = '') => gapWords({ hint });
const byId = (id: string) => gaps.find((g) => g.id === id)!;

test('the lexicon knows the English words of the course', () => {
  // From the reading of S2, a gap answer and a contraction. Capital letters do not matter.
  for (const word of ['developer', 'installation', 'explains', "doesn't", 'README', 'a', 'I']) assert.equal(isKnownWord(word), true, word);
});

test('the lexicon leaves out Spanish translations, wrong versions and pieces of other things', () => {
  // V: prerequisite | requisito previo · V: branch | rama · V: deprecated | obsoleto, en desuso
  for (const word of ['requisito', 'rama', 'obsoleto']) assert.equal(isKnownWord(word), false, word);
  // ERR: {crashs|crashed} · {droped|dropped} · {the informations|the information}
  for (const word of ['crashs', 'droped', 'informations']) assert.equal(isKnownWord(word), false, word);
  // "add -s", "4 p.m." and "N+1" do not make words.
  for (const word of ['s', 'p', 'n']) assert.equal(isKnownWord(word), false, word);
  // "ES5", "March 1st" and "Lucía" are not cut into pieces.
  for (const word of ['es', 'st', 'luc']) assert.equal(isKnownWord(word), false, word);
  assert.equal(isKnownWord('Lucía'), true);
});

test('no gap accepts its own hint as a typo', () => {
  let checked = 0;
  for (const g of gaps) {
    // "store (passive)" → store. "unless / if" → unless, if.
    const forms = g.hint.replace(/\([^)]*\)/g, '').split('/').map((form) => form.trim()).filter(Boolean);
    for (const form of forms) {
      if (g.answers.some((answer) => norm(answer) === norm(form))) continue;
      checked++;
      assert.equal(matchAnswer(form, g.answers, real(g.hint)), 'wrong', `${g.id}: "${form}" for ${g.answers.join(' / ')}`);
    }
  }
  assert.ok(checked > 150, `only ${checked} hints were checked`);
});

test('no gap accepts a wrong ending of its own answers', () => {
  // Real mistakes that passed as typos: the word list does not know these forms.
  for (const [id, typed] of [
    ['s57-g2', 'informations'], ['s54-g3', 'simulates'], ['s50-g4', 'completed'], ['s20-g3', 'merges'],
    ['s61-g3', 'contrasts'], ['s62-g1', 'noises'], ['s34-g1', 'display'], ['s3-g1', 'retrieve'],
  ]) {
    const g = byId(id);
    assert.equal(matchAnswer(typed, g.answers, real(g.hint)), 'wrong', `${id}: "${typed}" for ${g.answers.join(' / ')}`);
    assert.equal(isFormSlip(typed, g.answers, real(g.hint)), true, `${id}: "${typed}" is another form`);
  }
  // Every answer with one final -s more: never close, unless that is an accepted answer too.
  let checked = 0;
  for (const g of gaps) {
    const accepted = g.answers.map(norm);
    for (const answer of accepted) {
      if (answer.length <= 4 || answer.endsWith('s') || accepted.includes(`${answer}s`)) continue;
      checked++;
      assert.equal(matchAnswer(`${answer}s`, g.answers, real(g.hint)), 'wrong', `${g.id}: "${answer}s"`);
    }
  }
  assert.ok(checked > 200, `only ${checked} answers were checked`);
});

test('matchGap, the check of the gap screen, uses the hint and the words of the course', () => {
  assert.deepEqual(['learns', 'learn', 'lerns'].map((typed) => matchGap(byId('s6-g1'), typed)), ['exact', 'wrong', 'close']);
  // Another real word that is not the hint and not a wrong ending: "The coverage was a little worse".
  assert.equal(matchGap(byId('s39-g4'), 'worst'), 'wrong');
  // -ed or -es without its last letter is a typo.
  for (const [id, typed] of [['s17-g2', 'deploye'], ['s15-g2', 'have fixe'], ['s3-g1', 'fetche'], ['s27-g2', 'wa trained']]) {
    assert.equal(matchGap(byId(id), typed), 'close', `${id}: ${typed}`);
  }
  // A form of an irregular verb that no text has is a wrong form, not a typo: "you sung" for "you sang".
  const sang = { id: 'x', before: 'The song ', after: ' at the wedding was beautiful.', answers: ['you sang'], hint: 'you / sing (past)' };
  assert.equal(matchGap(sang, 'you sung'), 'wrong');
  assert.equal(matchGap(sang, 'you sanng'), 'close');
  for (const word of ['sung', 'swum', 'brought', 'flew', 'withdrew']) assert.equal(isKnownWord(word), true, word);
  // A short form cannot end a clause: "Yes, there's." is not "Yes, there is.".
  const there = { id: 'y', before: '“Is there a bus?” “Yes, ', after: '. It stops here.”', answers: ['there is'], hint: 'there / be' };
  assert.deepEqual(["there's", 'there is'].map((typed) => matchGap(there, typed)), ['wrong', 'exact']);
  // The app knows this from the verb of the answer. If a new gap fails here, add its verb to MORE_FORMS in lexicon.ts,
  // or here when the text without the last letter is a real verb (retrieve).
  let cut = 0;
  for (const g of gaps) {
    const accepted = g.answers.map(norm);
    for (const answer of accepted) {
      const typed = answer.slice(0, -1);
      if (answer.length <= 4 || !/e[ds]$/.test(answer) || accepted.includes(typed)) continue;
      cut++;
      const last = typed.split(' ').at(-1)!;
      const isVerb = isKnownWord(last) || ['retrieve', 'realize'].includes(last);
      assert.equal(matchGap(g, typed), isVerb ? 'wrong' : 'close', `${g.id}: "${typed}" for "${answer}"`);
    }
  }
  assert.ok(cut > 90, `only ${cut} answers were checked`);
  // Another form of an irregular verb is wrong, also when no text of the course has it.
  for (const [id, typed] of [['s89-g1', 'begin'], ['s89-g1', 'begun'], ['s81-g2', 'spoken'], ['s6-g1', 'learnt']]) {
    assert.equal(matchGap(byId(id), typed), 'wrong', `${id}: ${typed}`);
  }
  // Correct answers that are one letter from another accepted answer: "we could need another week".
  assert.equal(matchGap(byId('s73-g2'), 'could'), 'exact');
  assert.equal(matchGap(byId('s86-g2'), 'could be'), 'exact');
});

test('every accepted answer of every gap is still exact', () => {
  for (const g of gaps) {
    for (const answer of g.answers) assert.equal(matchAnswer(answer, g.answers, real(g.hint)), 'exact', `${g.id}: ${answer}`);
  }
});

test('with the course words, a wrong form is wrong and a misspelling is close', () => {
  const answers = ['explains', 'shows', 'describes'];
  assert.equal(matchAnswer('explain', answers, real('explain')), 'wrong');
  assert.equal(isFormSlip('explain', answers, real('explain')), true);
  assert.equal(matchAnswer('describe', answers, real('explain')), 'wrong', 'the base form of another accepted verb');
  assert.equal(matchAnswer('explans', answers, real('explain')), 'close');
  assert.equal(matchAnswer('explains', answers, real('explain')), 'exact');

  assert.equal(matchAnswer('write', ['wrote'], real('write')), 'wrong');
  assert.equal(isFormSlip('write', ['wrote'], real('write')), true);
  assert.equal(matchAnswer('remove', ['removed'], real('remove')), 'wrong');

  assert.equal(matchAnswer('enviroment', ['environment'], real()), 'close');
  assert.equal(matchAnswer('am readin', ['am reading'], real('read')), 'close');
  assert.equal(matchAnswer('proces', ['process'], real()), 'close');
  // "droped" is the wrong version of an error item, so it is still a spelling slip here.
  assert.equal(matchAnswer('droped', ['removed', 'deleted', 'dropped'], real('remove')), 'close');
});

test("a short form alone is \"has\" or \"had\" only when a verb follows the gap", () => {
  // "A teammate ___ added a heavy job": 'd is "had".
  assert.equal(matchGap(byId('s79-g3'), "'d"), 'exact');
  assert.equal(matchGap(byId('s81-g1'), '’d'), 'exact');
  // "Every function ___ its own scope" and "If I ___ more money": the short form is not the main verb.
  assert.equal(matchGap(byId('s101-g1'), "'s"), 'wrong');
  assert.equal(matchGap(byId('s74-g1'), "'d"), 'wrong');
  assert.equal(matchGap(byId('s101-g1'), 'has'), 'exact');
});

test('another form of the verb is not a typing slip', () => {
  assert.equal(matchGap(byId('s151-g4'), 'did not known'), 'wrong');
  assert.equal(matchGap(byId('s20-g1'), 'has rise'), 'wrong');
  assert.equal(matchGap(byId('s20-g1'), 'has risen'), 'exact');
});

