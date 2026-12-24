import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SESSIONS } from '../src/content';
import { isKnownWord, matchGap } from '../src/lib/lexicon';
import { matchAnswer, termAnswers, usesTerm } from '../src/lib/text';

const gaps = Object.values(SESSIONS).flatMap((s) => s.gaps);
const byId = (id: string) => gaps.find((g) => g.id === id)!;

test('hyphenated terms also accept spaces in place of hyphens', () => {
  assert.equal(matchAnswer('one on one', termAnswers('one-on-one')), 'exact');
  assert.equal(matchAnswer('end to end', termAnswers('end-to-end')), 'exact');
  assert.equal(matchAnswer('LLM as a judge', termAnswers('LLM-as-a-judge')), 'exact');
  // The original hyphenated form and the bare verb without "to" still work.
  assert.equal(matchAnswer('end-to-end', termAnswers('end-to-end')), 'exact');
  assert.equal(matchAnswer('re run', termAnswers('to re-run')), 'exact');
  assert.equal(matchAnswer('to re run', termAnswers('to re-run')), 'exact');
  // The minus of a number or of a flag stays.
  assert.equal(matchAnswer('1', termAnswers('-1')), 'wrong');
  assert.notEqual(matchAnswer('git add p', termAnswers('git add -p')), 'exact');
});

test('invented comparatives and participles count as wrong, not typos', () => {
  assert.equal(matchGap(byId('s39-g4'), 'worser'), 'wrong');
  for (const [id, typed] of [
    ['s325-g1', 'have eated'],
    ['s325-g7', 'have eated it'],
    ['s315-g2', 'had drived'],
    ['s333-g5', 'had taked'],
    ['s333-g7', 'had taked'],
    ['s327-g5', 'had taked a'],
    ['s319-g1', 'is taked away'],
    ['s181-g3', 'have not heared'],
    ['s327-g7', 'had not spoked'],
  ]) {
    assert.equal(matchGap(byId(id), typed), 'wrong', `${id}: "${typed}"`);
  }
  for (const word of ['worser', 'eated', 'taked', 'drived', 'gived', 'maked', 'heared', 'broked', 'chosed', 'spoked', 'rised']) {
    assert.equal(isKnownWord(word), true, word);
  }
});

test('British spellings of the three reported gaps match as exact', () => {
  assert.equal(matchGap(byId('s19-g3'), 'have travelled'), 'exact');
  assert.equal(matchGap(byId('s6-g4'), 'is summarising'), 'exact');
  assert.equal(matchGap(byId('s22-g3'), 'are serialised'), 'exact');
});

test('British spelling rules work from American to British, including multi-word answers', () => {
  const exact = (typed: string, accepted: string) =>
    assert.equal(matchAnswer(typed, [accepted]), 'exact', `"${typed}" for "${accepted}"`);
  // -ize / -izing / -ized / -ization / -izes and -yze forms.
  exact('summarise', 'summarize');
  exact('summarises', 'summarizes');
  exact('summarised', 'summarized');
  exact('summarising', 'summarizing');
  exact('organisation', 'organization');
  exact('organisations', 'organizations');
  exact('tokeniser', 'tokenizer');
  exact('analyse', 'analyze');
  exact('analysed', 'analyzed');
  exact('analysing', 'analyzing');
  exact('emphasise', 'emphasize');
  exact('synthesised', 'synthesized');
  // Double l for the listed verbs.
  for (const [uk, us] of [
    ['travelled', 'traveled'], ['travelling', 'traveling'], ['traveller', 'traveler'],
    ['cancelled', 'canceled'], ['cancelling', 'canceling'],
    ['modelled', 'modeled'], ['modelling', 'modeling'],
    ['labelled', 'labeled'], ['labelling', 'labeling'], ['unlabelled', 'unlabeled'],
    ['signalled', 'signaled'], ['signalling', 'signaling'],
    ['levelled', 'leveled'], ['levelling', 'leveling'],
    ['channelled', 'channeled'], ['channelling', 'channeling'],
    ['fuelled', 'fueled'], ['fuelling', 'fueling'], ['refuelled', 'refueled'],
    ['totalled', 'totaled'], ['totalling', 'totaling'],
    ['tunnelled', 'tunneled'], ['tunnelling', 'tunneling'],
  ]) {
    exact(uk, us);
  }
  // Short word list and noun licence.
  for (const [uk, us] of [
    ['colour', 'color'], ['colours', 'colors'], ['coloured', 'colored'],
    ['behaviour', 'behavior'], ['favour', 'favor'], ['favourite', 'favorite'],
    ['honour', 'honor'], ['neighbour', 'neighbor'], ['neighbourhood', 'neighborhood'],
    ['labour', 'labor'], ['centre', 'center'], ['centres', 'centers'], ['centred', 'centered'],
    ['catalogue', 'catalog'], ['catalogues', 'catalogs'],
    ['grey', 'gray'], ['licence', 'license'], ['licences', 'licenses'],
    ["driver's licence", "driver's license"], ['software licences', 'software licenses'],
  ]) {
    exact(uk, us);
  }
  // Multiple words (all British or mixed).
  exact('my favourite colour in the city centre', 'my favorite color in the city center');
  exact('my favorite colour', 'my favorite color');
  exact('re-analyse the cancelled job', 're-analyze the canceled job');
});

test('British spelling rules do not run backwards or accept wrong forms', () => {
  // Never British -> American: -ise verbs must not accept -ize.
  assert.notEqual(matchAnswer('exercize', ['exercise']), 'exact');
  assert.notEqual(matchAnswer('advertize', ['advertise']), 'exact');
  // Words with no British -ise form stay non-exact ("sise" stays wrong).
  assert.equal(matchAnswer('sise', ['size']), 'wrong');
  assert.notEqual(matchAnswer('resise', ['resize']), 'exact');
  assert.notEqual(matchAnswer('resising', ['resizing']), 'exact');
  assert.notEqual(matchAnswer('prise', ['prize']), 'exact');
  assert.notEqual(matchAnswer('seise', ['seize']), 'exact');
  // Verb forms of "license" stay "license".
  assert.notEqual(matchAnswer('to licence', ['to license']), 'exact');
  assert.notEqual(matchAnswer('licenced', ['licensed']), 'exact');
  assert.notEqual(matchAnswer('licencing', ['licensing']), 'exact');
  // "program" is not in the British spelling list.
  assert.equal(matchAnswer('programme', ['program']), 'wrong');
});

test('term "props" also matches its singular form "prop"', () => {
  assert.equal(usesTerm('props', 'I pass a prop to the child'), true);
  assert.equal(usesTerm('props', 'The Avatar receives the name as a prop.'), true);
  assert.equal(usesTerm('props', 'I pass props to the child'), true);
  assert.equal(usesTerm('props', 'This property is optional.'), false);
});

test('term "to take seriously" matches with an object in the middle', () => {
  assert.equal(usesTerm('to take seriously', 'At first, nobody took JavaScript seriously.'), true);
  assert.equal(usesTerm('to take seriously', 'You should take it seriously.'), true);
  assert.equal(usesTerm('to take seriously', 'The bug was not taken seriously.'), true);
  assert.equal(usesTerm('to take seriously', 'We take seriously every alert.'), true);
});
