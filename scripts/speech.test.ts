import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PRON_WORDS, MINIMAL_PAIRS } from '../src/content/pronunciation';
import { cancelListening, isAsrError, listenOnce, scoreSpeech, stopListening } from '../src/lib/asr';

/** Minimal SpeechRecognition double for timer, local model and abort tests. */
function installMockRecognition(opts: { localAvailable?: () => Promise<string> } = {}) {
  class FakeRec {
    static available = opts.localAvailable;
    lang = '';
    interimResults = false;
    continuous = false;
    maxAlternatives = 1;
    processLocally = false;
    started = 0;
    stopped = 0;
    aborted = 0;
    onstart: (() => void) | null = null;
    onresult: ((e: unknown) => void) | null = null;
    onerror: ((e: unknown) => void) | null = null;
    onend: (() => void) | null = null;
    constructor() {
      if (!opts.localAvailable) delete (this as { processLocally?: boolean }).processLocally;
      instances.push(this);
    }
    start() {
      this.started++;
    }
    stop() {
      this.stopped++;
    }
    abort() {
      this.aborted++;
    }
    emitResult(transcript: string, alternatives = [transcript]) {
      const res: Record<number, { transcript: string; confidence: number }> & { length: number } = { length: alternatives.length };
      alternatives.forEach((t, i) => { res[i] = { transcript: t, confidence: 0.9 }; });
      this.onresult?.({ results: [res] });
    }
    emitError(error: string) {
      this.onerror?.({ error });
    }
    emitEnd() {
      this.onend?.();
    }
  }
  const instances: FakeRec[] = [];
  const prev = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = { SpeechRecognition: FakeRec };
  return {
    instances,
    restore() {
      cancelListening();
      if (prev === undefined) delete (globalThis as { window?: unknown }).window;
      else (globalThis as { window?: unknown }).window = prev;
    },
  };
}

test('listenOnce starts maxMs only after onstart, so a 5 s permission wait still accepts speech', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = installMockRecognition();
  try {
    const promise = listenOnce({ maxMs: 4600, preferLocal: false });
    assert.equal(env.instances.length, 1);
    const rec = env.instances[0];
    assert.equal(rec.started, 1);

    // Permission granted after 5 s (longer than maxMs).
    t.mock.timers.tick(5000);
    assert.equal(rec.stopped, 0, 'must not stop before permission is granted');
    rec.onstart?.();

    // Learner speaks 1.5 s after onstart.
    t.mock.timers.tick(1500);
    assert.equal(rec.stopped, 0);
    rec.emitResult('cache');

    const result = await promise;
    assert.equal(isAsrError(result), false);
    if (!isAsrError(result)) assert.equal(result.transcript, 'cache');

    // No timers remain active after resolution.
    t.mock.timers.tick(120_000);
    assert.equal(rec.stopped, 0);
    assert.equal(rec.aborted, 0);
  } finally {
    env.restore();
  }
});

test('listenOnce enforces maxMs after onstart, uses a 60 s guard before onstart, and clears timers on error', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const env = installMockRecognition();
  try {
    // Case 1: onstart fires, then silence for maxMs.
    const p1 = listenOnce({ maxMs: 4600, preferLocal: false });
    const rec1 = env.instances[0];
    t.mock.timers.tick(5000);
    rec1.onstart?.();
    t.mock.timers.tick(4599);
    assert.equal(rec1.stopped, 0);
    t.mock.timers.tick(1);
    assert.equal(rec1.stopped, 1);
    t.mock.timers.tick(1500);
    assert.equal(rec1.aborted, 1);
    const r1 = await p1;
    assert.equal(isAsrError(r1) && r1.error, 'no-speech');

    // Case 2: permission prompt never answered -> 60 s guard ends with no-speech.
    const p2 = listenOnce({ maxMs: 4600, preferLocal: false });
    const rec2 = env.instances[1];
    t.mock.timers.tick(59_999);
    assert.equal(rec2.stopped, 0);
    t.mock.timers.tick(1);
    assert.equal(rec2.stopped, 1);
    rec2.emitEnd();
    const r2 = await p2;
    assert.equal(isAsrError(r2) && r2.error, 'no-speech');
    // End timer was cleared when onend fired.
    t.mock.timers.tick(5000);
    assert.equal(rec2.aborted, 0);

    // Stop before the permission is not a recording to keep: the caller aborts, and both timers end.
    const early = new AbortController();
    const p4 = listenOnce({ maxMs: 4600, preferLocal: false, signal: early.signal });
    const rec4 = env.instances[2];
    assert.equal(stopListening(early.signal), false);
    early.abort();
    assert.equal(rec4.aborted, 1);
    const r4 = await p4;
    assert.equal(isAsrError(r4) && r4.error, 'aborted');
    const during = new AbortController();
    const p5 = listenOnce({ maxMs: 4600, preferLocal: false, signal: during.signal });
    env.instances[3].onstart?.();
    assert.equal(stopListening(during.signal), true);
    assert.equal(env.instances[3].stopped, 1);
    env.instances[3].emitEnd();
    await p5;

    // Case 3: permission denied -> error clears the guard timer.
    const p3 = listenOnce({ maxMs: 4600, preferLocal: false });
    const rec3 = env.instances[4];
    rec3.emitError('not-allowed');
    const r3 = await p3;
    assert.equal(isAsrError(r3) && r3.error, 'not-allowed');
    t.mock.timers.tick(120_000);
    assert.equal(rec3.stopped, 0);
    assert.equal(rec3.aborted, 0);
  } finally {
    env.restore();
  }
});

test('listenOnce still works with the local voice model and clears timers when aborted during model check', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let resolveAvailable!: (v: string) => void;
  const env = installMockRecognition({
    localAvailable: () => new Promise<string>((r) => { resolveAvailable = r; }),
  });
  try {
    // Local model ready -> sets processLocally and starts maxMs in onstart.
    const p1 = listenOnce({ maxMs: 4600, preferLocal: true });
    resolveAvailable('available');
    await Promise.resolve();
    await Promise.resolve();
    const rec1 = env.instances[0];
    assert.equal(rec1.processLocally, true);
    assert.equal(rec1.started, 1);
    t.mock.timers.tick(5000);
    rec1.onstart?.();
    t.mock.timers.tick(1000);
    rec1.emitResult('Linux');
    const r1 = await p1;
    assert.equal(isAsrError(r1), false);
    if (!isAsrError(r1)) assert.equal(r1.transcript, 'Linux');

    // Aborted while waiting for local model check -> never starts recognition.
    const ac = new AbortController();
    const p2 = listenOnce({ maxMs: 4600, preferLocal: true, signal: ac.signal });
    const rec2 = env.instances[1];
    assert.equal(stopListening(ac.signal), false);
    ac.abort();
    const r2 = await p2;
    assert.equal(isAsrError(r2) && r2.error, 'aborted');
    resolveAvailable('available');
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rec2.started, 0);
    assert.equal(rec2.processLocally, false);
    t.mock.timers.tick(120_000);
    assert.equal(rec2.stopped, 0);
    assert.equal(rec2.aborted, 0);
  } finally {
    env.restore();
  }
});

test('cancelListening aborts active and pending recognition so a try is not scored', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let resolveAvailable!: (v: string) => void;
  const env = installMockRecognition({
    localAvailable: () => new Promise<string>((r) => { resolveAvailable = r; }),
  });
  try {
    // Active recognition: cancelListening aborts it and ignores late results.
    const p1 = listenOnce({ maxMs: 4600, preferLocal: false });
    const rec1 = env.instances[0];
    rec1.onstart?.();
    cancelListening();
    assert.equal(rec1.aborted, 1);
    assert.equal(rec1.stopped, 0);
    rec1.emitResult('cache');
    const r1 = await p1;
    assert.equal(isAsrError(r1) && r1.error, 'aborted');

    // Pending local model check: cancelListening prevents rec.start().
    const p2 = listenOnce({ maxMs: 4600, preferLocal: true });
    const rec2 = env.instances[1];
    cancelListening();
    const r2 = await p2;
    assert.equal(isAsrError(r2) && r2.error, 'aborted');
    resolveAvailable('available');
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(rec2.started, 0);
  } finally {
    env.restore();
  }
});

test('scoreSpeech accepts homophones via heardAs for pronunciation words and minimal pairs', () => {
  const byId = new Map(PRON_WORDS.map((w) => [w.id, w]));
  const cases: [string, string][] = [
    ['pw-cache', 'cash'],
    ['pw-queue', 'Q'],
    ['pw-queue', 'cue'],
    ['pw-suite', 'sweet'],
    ['pw-route', 'root'],
    ['pw-gui', 'gooey'],
    ['pw-sql', 'sequel'],
    ['pw-nginx', 'engine x'],
    ['pw-sudo', 'pseudo'],
    ['pw-vue', 'view'],
    ['pw-json', 'Jason'],
    ['pw-clothes', 'close'],
    ['pw-through', 'threw'],
    ['pw-through', 'thru'],
    ['pw-char', 'car'],
    ['pw-array', 'a ray'],
    ['pw-postgresql', 'postgres sql'],
  ];
  for (const [id, heard] of cases) {
    const w = byId.get(id);
    assert.ok(w, `missing ${id}`);
    const sc = scoreSpeech(w.word, [heard], { heardAs: w.heardAs });
    assert.equal(sc.score, 1, `${w.word} should accept "${heard}"`);
  }

  // The stress that the tip warns about is not accepted.
  assert.equal(scoreSpeech('async', ['a sink'], { heardAs: byId.get('pw-async')!.heardAs }).score, 0);
  // heardAs does not accept fuzzy near-misses or partial phrases.
  const cache = byId.get('pw-cache')!;
  const nginx = byId.get('pw-nginx')!;
  assert.equal(scoreSpeech(cache.word, ['crash'], { heardAs: cache.heardAs }).score, 0);
  assert.equal(scoreSpeech(nginx.word, ['engine'], { heardAs: nginx.heardAs }).score, 0);

  // Minimal pair homophones (including digit 3 for "three").
  const pairById = new Map(MINIMAL_PAIRS.map((p) => [p.id, p]));
  const pairCases: [string, 'a' | 'b', string][] = [
    ['mp-three-tree', 'a', '3'],
    ['mp-bit-beat', 'b', 'beet'],
    ['mp-fill-feel', 'a', 'Phil'],
    ['mp-berry-very', 'a', 'bury'],
    ['mp-price-prize', 'b', 'pries'],
  ];
  for (const [id, side, heard] of pairCases) {
    const p = pairById.get(id)!;
    const otherSide = side === 'a' ? 'b' : 'a';
    const sc = scoreSpeech(p[side], [heard], { heardAs: p.heardAs?.[side], contrast: p[otherSide] });
    assert.equal(sc.score, 1, `${p[side]} should accept "${heard}"`);
  }
});

test('scoreSpeech rejects the contrast word of every minimal pair and never lets heardAs match it', () => {
  for (const p of MINIMAL_PAIRS) {
    assert.equal(scoreSpeech(p.a, [p.b], { heardAs: p.heardAs?.a, contrast: p.b }).score, 0, `${p.a} must reject contrast "${p.b}"`);
    assert.equal(scoreSpeech(p.b, [p.a], { heardAs: p.heardAs?.b, contrast: p.a }).score, 0, `${p.b} must reject contrast "${p.a}"`);
    assert.equal(scoreSpeech(p.a, [p.a], { heardAs: p.heardAs?.a, contrast: p.b }).score, 1, `${p.a} must accept itself`);
    assert.equal(scoreSpeech(p.b, [p.b], { heardAs: p.heardAs?.b, contrast: p.a }).score, 1, `${p.b} must accept itself`);
  }
  // The best guess is the contrast word: a second guess does not make it clear.
  assert.equal(scoreSpeech('three', ['tree', 'three'], { heardAs: ['3'], contrast: 'tree' }).score, 0);
  assert.equal(scoreSpeech('three', ['free', 'three'], { heardAs: ['3'], contrast: 'tree' }).score, 1);
  // Contrast word still blocked even if listed in heardAs.
  assert.equal(scoreSpeech('three', ['tree'], { heardAs: ['3', 'tree'], contrast: 'tree' }).score, 0);
  // One-letter rule still applies to other words longer than 4 letters.
  assert.equal(scoreSpeech('price', ['prices'], { contrast: 'prize' }).score, 1);
});

test('analysis and debug pronunciation tips are accurate', () => {
  const analysis = PRON_WORDS.find((w) => w.id === 'pw-analysis');
  const debug = PRON_WORDS.find((w) => w.id === 'pw-debug');
  assert.equal(
    analysis?.tip,
    "Stress 'NAL', the same syllable as in Spanish 'análisis': 'uh-NAL-uh-sis'. The other vowels are weak.",
  );
  assert.equal(
    debug?.tip,
    "Stress 'BUG'. The vowel is /ʌ/, a short, relaxed sound, not the open 'a' of 'bag': 'dee-BUG'. Do not use a Spanish u.",
  );
});
