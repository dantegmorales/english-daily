// The answers of the gaps that the course once refused although they are right English, and wrong answers of the same gaps.
import assert from 'node:assert/strict';
import test from 'node:test';
import { SESSIONS } from '../src/content';
import { matchGap } from '../src/lib/lexicon';

/** The id of the gap, right answers, and answers that must stay wrong. */
const ANSWERS: [id: string, right: string[], wrong: string[]][] = [
  ['s4-g2', ['preserves'], ['deletes', 'loses']],
  ['s4-g3', ['still need'], ['have', 'needed']],
  ['s5-g2', ['has been working'], ['worked', 'working']],
  ['s5-g4', ['am at'], ['eat', 'have']],
  ['s6-g2', ['has been adding'], ['added', 'adding']],
  ['s8-g3', ['ought'], ['had', 'must']],
  ['s9-g1', ['Make a copy of'], ['Open', 'Delete']],
  ['s9-g4', ['ought to', 'had better'], ['can', 'might']],
  ['s10-g4', ['passes down', 'supplies'], ['receives', 'pass', 'supply']],
  ['s11-g2', ['ought to', 'had better'], ['can', 'might']],
  ['s15-g1', ['shut down', 'replaced', 'got rid of', 'retired', 'discontinued'], ['kept', 'used', 'retire']],
  ['s15-g2', ['have addressed', 'have patched', 'have eliminated'], ['have added', 'fixing']],
  ['s15-g3', ["Haven't"], ['Did', 'Has']],
  ['s15-g4', ['announced', 'delivered', 'completed'], ['had', 'has released']],
  ['s16-g2', ["Haven't"], ['Did', 'Has']],
  ['s16-g3', ['was showing', 'was displaying', 'was rendering'], ['was', 'showing']],
  ['s16-g4', ['have always had', 'have always left'], ['have always used', 'have used']],
  ['s17-g1', ['took a look', 'had a look'], ['took', 'saw']],
  ['s18-g2', ['has grown into', 'has evolved into', 'has developed into'], ['is', 'was']],
  ['s20-g3', ['introduced', 'incorporated'], ['merging', 'incorporate']],
  ['s20-g4', ["Haven't"], ['Did', 'Are']],
  ['s22-g2', ['is submitted', 'is issued'], ['is read', 'is stored']],
  ['s22-g4', ['are retrieved'], ['are stored', 'are sent']],
  ['s23-g2', ['was refused', 'was declined'], ['was expired', 'was signed']],
  ['s24-g1', ['is attached', 'is tied'], ['is written', 'is created']],
  ['s24-g4', ['has been inspired', 'has been influenced', 'is heavily inspired'], ['is copied', 'was written']],
  ['s25-g3', ['got here', 'was dropped off', 'showed up'], ['was lost', 'was delivering']],
  ['s25-g4', ['are categorized', 'are divided', 'are arranged'], ['are printed', 'are bought']],
  ['s26-g2', ['that is chosen', 'that is used', 'that was chosen', 'which is chosen', 'preferred'], ['that is choose', 'choosing']],
  ['s27-g1', ['are excluded', 'are discarded'], ['are added', 'are sold']],
  ['s27-g2', ['was pre-trained'], ['was pre-traineds', 'is trained', 'trained']],
  ['s27-g3', ['be assessed', 'be examined'], ['be ignored', 'be bought']],
  ['s27-g4', ['is comprised'], ['is sold', 'is printed']],
  ['s30-g3', ['finish'], ['start', 'begin']],
  ['s31-g1', ['shut'], ['open', 'start']],
  ['s31-g2', ['lessen', 'mitigate'], ['increase', 'raise']],
  ['s33-g2', ["aren't going to"], ["didn't", 'are not']],
  ['s36-g1', ['far more'], ['far less', 'far fewer']],
  ['s37-g1', ['far more'], ['far less', 'far fewer']],
  ['s37-g2', ['a lot easier', 'far easier'], ['far harder', 'a lot harder']],
  ['s38-g1', ['far more'], ['far less', 'far fewer']],
  ['s38-g2', ['a lot cheaper', 'far cheaper'], ['far more', 'far less']],
  ['s38-g4', ['far less'], ['far more', 'far fewer']],
  ['s39-g2', ['far more'], ['far less', 'far fewer']],
  ['s41-g1', ['far less'], ['far more', 'far fewer']],
  ['s41-g2', ['far more'], ['far less', 'far fewer']],
  ['s41-g4', ['far slower'], ['far faster', 'far smaller']],
  ['s54-g4', ['far fewer', 'a lot fewer'], ['far more', 'a lot more']],
  ['s55-g1', ['will be using'], ['were using', 'used']],
  ['s57-g1', ['exactly one'], ['two', 'many']],
  ['s59-g3', ['kept private', 'given privately'], ['public', 'shared']],
  ['s65-g1', ['transferring', 'you move', 'we move', 'that you move', 'that we move'], ['you moving', 'moves']],
  ['s65-g2', ['if I add', 'if I attach'], ['to add', 'if I added']],
  ['s68-g3', ['if I keep', 'if we keep', 'if I leave', 'if we leave'], ['if I kept', 'if we keeping']],
  ['s69-g2', ['you try', 'that you try'], ['you tried', 'you trying']],
  ['s71-g3', ['were to expire', 'could expire'], ['will expire', 'would expire']],
  ['s75-g3', ['interpolate'], ['interpolated', 'writing']],
  ['s76-g1', ['were to share'], ['will share', 'would share']],
  ['s80-g1', ['thus', 'hence'], ['but', 'because']],
  ['s87-g2', ['were going to'], ['will', 'going to']],
  ['s101-g3', ['am working', 'am still working'], ['work', 'still working']],
  ['s106-g1', ['much less', 'a lot less', 'far less', 'even less'], ['fewer', 'far fewer']],
  ['s122-g2', ['is testing', 'is still testing'], ['tests', 'still testing']],
  ['s123-g2', ["doesn't return", 'never returns'], ['never return', 'not return']],
  ['s126-g1', ['fewer', 'far fewer', 'a lot fewer', 'many fewer'], ['less', 'far less']],
  ['s142-g1', ['Never write', 'Avoid writing'], ['Write', "Don't writing"]],
  ['s155-g7', ['have gotten', 'have got', 'have grown', 'have become'], ['have been', 'have grow']],
  ['s171-g1', ['is split', 'is cut', 'gets cut', 'is divided', 'is broken'], ['was cut', 'is cutted']],
  ['s171-g3', ['got divided', 'was split', 'got split', 'was cut'], ['is divided', 'was splitted']],
  ['s171-g4', ['are not cut', 'are not split', "aren't split", 'do not get split', "don't get split"], ['are split', 'do not split']],
  ['s172-g1', ["can't", 'must not', "mustn't", 'should not', "shouldn't"], ['must', 'can']],
  ['s173-g1', ['much cheaper', 'far cheaper', 'far less expensive'], ['more cheap', 'far more expensive']],
  ['s173-g3', ['much less', 'far less', 'even less'], ['fewer', 'more']],
  ['s309-g4', ['How often', 'How frequently'], ['How much', 'How frequent']],
  ['s317-g5', ['As soon as', 'The moment', 'The minute'], ['Then', 'Unless']],
  ['s323-g1', ['it down', 'that down', 'the sound down'], ['that up', 'this down']],
  ['s327-g7', ['did not speak', 'had not learned', 'had not learnt', "hadn't learnt"], ['had not learns', 'had not learn']],
  ['s329-g3', ['did they know', 'did they realize', 'did they realise'], ['did they realised', 'they realise']],
  ['s332-g8', ['repaired', 'mended'], ['broken', 'mend']],
  ['s341-g1', ['do you normally get up'], ['you normally get up', 'does you normally get up']],
  ['s341-g5', ['does she usually meet'], ['she usually meets', 'do she usually meet']],
  ['s346-g8', ['which date'], ['whose date', 'where']],
];

const gaps = new Map(Object.values(SESSIONS).flatMap((s) => s.gaps.map((g) => [g.id, g] as const)));

test('the gaps accept every right answer that a learner can write naturally, and refuse the wrong ones', () => {
  for (const [id, right, wrong] of ANSWERS) {
    const gap = gaps.get(id);
    assert.ok(gap, `${id} is not in the course`);
    for (const answer of right) assert.equal(matchGap(gap, answer), 'exact', `${id}: ${gap.before}${answer}${gap.after}`);
    for (const answer of wrong) assert.equal(matchGap(gap, answer), 'wrong', `${id}: ${gap.before}${answer}${gap.after}`);
  }
});
