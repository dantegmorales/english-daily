import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useIsPresent } from 'motion/react';
import { useStore, setState, type PronounceLog } from '../lib/storage';
import { PRON_WORDS, MINIMAL_PAIRS, SOUND_TIPS, type PronWord, type MinimalPair } from '../content/pronunciation';
import { SESSIONS, sessionName } from '../content';
import { byStart, partDone } from '../lib/plan';
import { chime, speak, stopSpeaking } from '../lib/speech';
import { splitSentences, wordCount, seededShuffle } from '../lib/text';
import {
  asrSupport,
  localModelStatus,
  installLocalModel,
  listenOnce,
  stopListening,
  cancelListening,
  isAsrError,
  scoreSpeech,
  verdict,
  type AsrMode,
  type LocalModel,
  type SpeechScore,
} from '../lib/asr';
import { AnswerFeedback, Icon, useKey, isTyping, onControl, toast, MotionButton } from '../components/ui';
import { fadeUp, stagger, slide, reveal } from '../lib/motion';

const speechTones = { ok: 'correct', mid: 'close', no: 'retry' } as const;

type Section = 'words' | 'pairs' | 'sounds' | 'sentences';
const SECTIONS: { id: Section; label: string }[] = [
  { id: 'words', label: 'Tech words' },
  { id: 'pairs', label: 'Minimal pairs' },
  { id: 'sounds', label: 'Sounds' },
  { id: 'sentences', label: 'My sentences' },
];

/* ---------- logging ---------- */
function logTry(id: string, score: number) {
  setState((s) => {
    const prev: PronounceLog | undefined = s.pronounce?.[id];
    const next: PronounceLog = { tries: (prev?.tries ?? 0) + 1, best: Math.max(prev?.best ?? 0, score), last: new Date().toISOString() };
    return { ...s, pronounce: { ...(s.pronounce ?? {}), [id]: next } };
  });
}

const hashId = (t: string) => {
  let h = 0;
  for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h.toString(36);
};

/** Stop any active recognition before playing audio so the microphone cannot score the app's own voice. */
function listen(text: string, opts?: Parameters<typeof speak>[1]) {
  cancelListening();
  speak(text, opts);
}

/* ---------- Say it (mic → score) ---------- */
type SayState =
  | { kind: 'idle' }
  | { kind: 'listening' }
  | { kind: 'result'; score: SpeechScore }
  | { kind: 'error'; message: string }
  | { kind: 'self'; ok?: boolean };

function SayIt({
  id,
  target,
  heardAs,
  contrast,
  mode,
  label = 'Say it',
  hotkey = false,
  onDone,
}: {
  id: string;
  target: string;
  heardAs?: string[];
  contrast?: string;
  mode: AsrMode;
  label?: string;
  hotkey?: boolean;
  onDone?: (score: number) => void;
}) {
  const [st, setSt] = useState<SayState>({ kind: 'idle' });
  const pending = useRef<AbortController | null>(null);
  const present = useIsPresent();
  const abort = () => {
    pending.current?.abort();
    pending.current = null;
  };
  useEffect(() => {
    setSt({ kind: 'idle' });
    return abort;
  }, [id]);
  useEffect(() => {
    if (present) return;
    abort();
    // The screen can come back while it leaves: it must not show a try that has ended.
    setSt((s) => (s.kind === 'listening' ? { kind: 'idle' } : s));
  }, [present]);

  const stop = () => {
    const controller = pending.current;
    if (!controller) return;
    if (!stopListening(controller.signal)) {
      controller.abort();
      pending.current = null;
      setSt({ kind: 'idle' });
    }
  };

  const start = async () => {
    stopSpeaking();
    if (mode === 'none') {
      setSt({ kind: 'self' });
      return;
    }
    abort();
    const controller = new AbortController();
    pending.current = controller;
    setSt({ kind: 'listening' });
    const r = await listenOnce({ maxMs: Math.min(12000, 4000 + wordCount(target) * 600), signal: controller.signal });
    if (pending.current !== controller) return;
    pending.current = null;
    if (controller.signal.aborted || (isAsrError(r) && r.error === 'aborted')) {
      setSt({ kind: 'idle' });
      return;
    }
    if (isAsrError(r)) {
      setSt({ kind: 'error', message: r.message });
      return;
    }
    const sc = scoreSpeech(target, r.alternatives.length ? r.alternatives : [r.transcript], { heardAs, contrast });
    chime(speechTones[verdict(sc.score).tone]);
    logTry(id, sc.score);
    setSt({ kind: 'result', score: sc });
    onDone?.(sc.score);
  };

  const self = (ok: boolean) => {
    chime(ok ? 'correct' : 'retry');
    logTry(id, ok ? 1 : 0.3);
    setSt({ kind: 'self', ok });
    onDone?.(ok ? 1 : 0.3);
  };

  useKey(
    (e) => {
      if (!present || !hotkey || e.repeat || isTyping(e) || onControl(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter' && st.kind !== 'listening') {
        e.preventDefault();
        start();
      }
    },
    [present, hotkey, st.kind, target, mode, heardAs, contrast],
  );

  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="row">
        {st.kind === 'listening' ? (
          <button className="btn primary" onClick={stop} aria-label="Stop listening">
            <motion.span
              aria-hidden="true"
              style={{ width: 9, height: 9, borderRadius: 9, background: 'currentColor', display: 'inline-block' }}
              initial={{ opacity: 0.4 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            />
            Listening… speak now
          </button>
        ) : (
          <MotionButton className={`btn ${hotkey ? 'primary' : ''}`} onClick={start}>
            <Icon name="mic" /> {mode === 'none' ? `${label} out loud` : label}
            {hotkey && <span className="kbd">⏎</span>}
          </MotionButton>
        )}
      </div>
      <AnimatePresence initial={false} mode="wait">
        {st.kind === 'result' && <ResultView key="r" score={st.score} />}
        {st.kind === 'error' && (
          <motion.div key="e" className="feedback no stack" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
            <p role="status">{st.message}</p>
            <button className="btn sm" onClick={() => setSt({ kind: 'self' })}>Use self-check</button>
          </motion.div>
        )}
        {st.kind === 'self' && (
          <motion.div key="s" className="inset stack" style={{ gap: 8, overflow: 'hidden' }} variants={reveal} initial="hidden" animate="show" exit="exit">
            <p className="small muted">Say it out loud, then be honest with yourself.</p>
            <p className="help">No speech recognition. Compare with the audio and decide yourself.</p>
            <div className="row">
              <button className={`btn sm ${st.ok === true ? 'good' : ''}`} onClick={() => self(true)}>
                <Icon name="check" /> I said it well
              </button>
              <button className={`btn sm ${st.ok === false ? 'bad' : ''}`} onClick={() => self(false)}>
                Not yet
              </button>
            </div>
            {st.ok !== undefined && <AnswerFeedback key={String(st.ok)} tone={st.ok ? 'correct' : 'retry'}>
              {st.ok ? 'Practice saved.' : 'Listen again and try it a little slower.'}
            </AnswerFeedback>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ResultView({ score }: { score: SpeechScore }) {
  const v = verdict(score.score);
  return (
    <motion.div variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
      <AnswerFeedback tone={speechTones[v.tone]}>
        <b>{v.label}</b> <span className="num faint">{Math.round(score.score * 100)}%</span>
        <p className="fixline" style={{ marginTop: 8, color: 'var(--ink)' }}>
          {score.words.map((w, i) => (
            <span key={i}>
              {w.ok ? w.w : <s style={{ color: 'var(--bad)', textDecoration: 'underline wavy' }}>{w.w}</s>}{' '}
            </span>
          ))}
        </p>
        <span className="why">Chrome heard: “{score.heard || '…'}”</span>
      </AnswerFeedback>
    </motion.div>
  );
}

function ListenButtons({ text, compact }: { text: string; compact?: boolean }) {
  return (
    <div className="row">
      <button className={`btn ${compact ? 'sm' : ''}`} onClick={() => listen(text)} aria-label={`Listen: ${text}`}>
        <Icon name="speaker" /> Listen
      </button>
      <button className={`btn ghost ${compact ? 'sm' : ''}`} onClick={() => listen(text, { rate: 0.7 })} aria-label={`Listen slowly: ${text}`}>
        <Icon name="turtle" /> Slower
      </button>
    </div>
  );
}

/* ---------- stepper shared by sections ---------- */
function Stepper({ idx, total, setIdx }: { idx: number; total: number; setIdx: (i: number) => void }) {
  const move = (next: number) => {
    if (next < 0 || next >= total) return;
    stopSpeaking();
    cancelListening();
    chime('advance');
    setIdx(next);
  };
  useKey(
    (e) => {
      if (e.repeat || isTyping(e) || onControl(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') move(idx + 1);
      if (e.key === 'ArrowLeft') move(idx - 1);
    },
    [idx, total],
  );
  return (
    <div className="row" style={{ justifyContent: 'flex-end' }}>
      <span className="hint">← → to move</span>
      <button className="btn sm ghost" disabled={idx === 0} onClick={() => move(idx - 1)}>
        Previous
      </button>
      <span className="small faint num">
        {idx + 1} / {total}
      </span>
      <button className="btn sm" disabled={idx >= total - 1} onClick={() => move(idx + 1)}>
        Next
      </button>
    </div>
  );
}

/* ---------- Tech words ---------- */
function Words({ mode, log, focus }: { mode: AsrMode; log: Record<string, PronounceLog>; focus?: { id: string } }) {
  const [filter, setFilter] = useState<'all' | 'new' | 'work'>('all');
  const list = useMemo(() => {
    if (filter === 'new') return PRON_WORDS.filter((w) => !log[`w:${w.id}`]);
    if (filter === 'work') return PRON_WORDS.filter((w) => (log[`w:${w.id}`]?.best ?? 1) < 0.6);
    return PRON_WORDS;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);
  const [idx, setIdx] = useState(() => Math.max(0, focus ? PRON_WORDS.findIndex((w) => `w:${w.id}` === focus.id) : -1));
  const [dir, setDir] = useState(1);
  useEffect(() => {
    if (!focus) return;
    const i = PRON_WORDS.findIndex((w) => `w:${w.id}` === focus.id);
    if (i >= 0) {
      setFilter('all');
      setIdx(i);
    }
  }, [focus]);
  const go = (i: number) => (setDir(i > idx ? 1 : -1), setIdx(i));
  const w: PronWord | undefined = list[Math.min(idx, list.length - 1)];

  return (
    <div className="stack-lg">
      <div className="spread">
        <div className="seg" role="group" aria-label="Filter words">
          {(['all', 'new', 'work'] as const).map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => { if (f !== filter) { setFilter(f); setIdx(0); } }}>
              {f === 'all' ? 'All' : f === 'new' ? 'Not practiced' : 'Needs work'}
            </button>
          ))}
        </div>
        {w && <Stepper idx={Math.min(idx, list.length - 1)} total={list.length} setIdx={go} />}
      </div>
      {!w ? (
        <p className="muted">{PRON_WORDS.length ? 'Nothing here yet. Try another filter.' : 'The word list is loading. Come back in a moment.'}</p>
      ) : (
        <AnimatePresence mode="popLayout" custom={dir} initial={false}>
          <motion.div key={w.id} className="panel stack-lg" custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
            <div className="stack" style={{ gap: 6 }}>
              <div className="row" style={{ alignItems: 'baseline', gap: 16 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 44, fontWeight: 650, letterSpacing: '-0.02em' }}>{w.word}</span>
                <span className="num" style={{ fontSize: 20, color: 'var(--lamp-text)' }}>{w.soundsLike}</span>
                <span className="faint" style={{ fontFamily: 'var(--font-read)', fontSize: 18 }}>{w.ipa}</span>
              </div>
              <p className="help" style={{ fontSize: 15 }}>{w.tip}</p>
            </div>
            <ListenButtons text={w.word} />
            <SayIt id={`w:${w.id}`} target={w.word} heardAs={w.heardAs} mode={mode} hotkey />
            <div className="inset stack" style={{ gap: 10 }}>
              <p style={{ fontFamily: 'var(--font-read)', fontSize: 18 }}>{w.example}</p>
              <ListenButtons text={w.example} compact />
              <SayIt id={`we:${w.id}`} target={w.example} mode={mode} label="Say the example" />
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

/* ---------- Minimal pairs ---------- */
function Pairs({ mode, focus }: { mode: AsrMode; focus?: { id: string } }) {
  const order = useMemo(() => seededShuffle(MINIMAL_PAIRS, `pairs${new Date().toDateString()}`), []);
  const [idx, setIdx] = useState(() => Math.max(0, focus ? order.findIndex((p) => `p:${p.id}` === focus.id) : -1));
  const [dir, setDir] = useState(1);
  const [played, setPlayed] = useState<'a' | 'b' | null>(null);
  const [picked, setPicked] = useState<'a' | 'b' | null>(null);
  useEffect(() => {
    if (!focus) return;
    const i = order.findIndex((p) => `p:${p.id}` === focus.id);
    if (i >= 0) setIdx(i);
  }, [focus, order]);
  const p: MinimalPair | undefined = order[idx];
  useEffect(() => {
    setPlayed(null);
    setPicked(null);
  }, [idx]);

  const play = () => {
    const which = played ?? (Math.random() < 0.5 ? 'a' : 'b');
    setPlayed(which);
    listen(which === 'a' ? p!.a : p!.b, { rate: 0.85 });
  };
  const pick = (x: 'a' | 'b') => {
    if (!played || picked || !p) return;
    stopSpeaking();
    chime(x === played ? 'correct' : 'retry');
    setPicked(x);
    logTry(`pl:${p.id}`, x === played ? 1 : 0);
  };
  useKey(
    (e) => {
      if (isTyping(e) || onControl(e) || e.metaKey || e.ctrlKey || e.altKey || !p) return;
      if (e.key === ' ' && !picked) {
        e.preventDefault();
        play();
      }
      if (e.key === '1') pick('a');
      if (e.key === '2') pick('b');
    },
    [played, picked, idx],
  );

  if (!p) return <p className="muted">The pairs are loading. Come back in a moment.</p>;
  const otherSide = played === 'a' ? 'b' : 'a';
  const other = p[otherSide];
  const contrast = played === 'a' ? p.a : p.b;
  const ok = picked && picked === played;
  return (
    <div className="stack-lg">
      <div className="spread">
        <p className="help">First train your ear: listen and choose the word you heard. Then say the other one.</p>
        <Stepper idx={idx} total={order.length} setIdx={(i) => (setDir(i > idx ? 1 : -1), setIdx(i))} />
      </div>
      <AnimatePresence mode="popLayout" custom={dir} initial={false}>
        <motion.div key={p.id} className="panel stack-lg" custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
          <div className="spread">
            <span className="small faint">{p.sound}</span>
            <button className="btn" onClick={play}>
              <Icon name="play" /> {played ? 'Play again' : 'Play a word'} <span className="kbd">space</span>
            </button>
          </div>
          <div className="two-col">
            {(['a', 'b'] as const).map((x, i) => {
              const word = x === 'a' ? p.a : p.b;
              let cls = 'opt';
              if (picked && x === played) cls += ' correct';
              else if (picked === x) cls += ' wrong';
              return (
                <motion.button
                  key={x}
                  className={cls}
                  disabled={!played || !!picked}
                  onClick={() => pick(x)}
                  style={{ justifyContent: 'center', fontSize: 28, fontFamily: 'var(--font-display)', fontWeight: 620, padding: '22px 14px' }}
                >
                  <span className="k" style={{ fontSize: 13 }}>{i + 1}</span>
                  <span>{word}</span>
                </motion.button>
              );
            })}
          </div>
          {!played && <p className="hint">Press space to hear one of the two words.</p>}
          <AnimatePresence initial={false}>
            {picked && (
              <motion.div key="fb" className="stack" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
                <AnswerFeedback tone={ok ? 'correct' : 'retry'}>
                  {ok ? 'You heard it right.' : `It was “${played === 'a' ? p.a : p.b}”.`}
                  <span className="why">{p.tip}</span>
                </AnswerFeedback>
                <p className="muted">
                  Now say <b style={{ color: 'var(--ink)' }}>{other}</b>, then the sentence: <span style={{ fontFamily: 'var(--font-read)' }}>{p.sentence}</span>
                </p>
                <div className="row">
                  <button className="btn sm" onClick={() => listen(other)}>
                    <Icon name="speaker" /> {other}
                  </button>
                  <button className="btn sm ghost" onClick={() => listen(p.sentence)}>
                    <Icon name="speaker" /> Sentence
                  </button>
                </div>
                <SayIt id={`p:${p.id}`} target={other} heardAs={p.heardAs?.[otherSide]} contrast={contrast} mode={mode} label={`Say “${other}”`} hotkey />
                <SayIt id={`ps:${p.id}`} target={p.sentence} mode={mode} label="Say the sentence" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Sounds ---------- */
function Sounds({ mode }: { mode: AsrMode }) {
  const [open, setOpen] = useState<string | null>(SOUND_TIPS[0]?.id ?? null);
  if (!SOUND_TIPS.length) return <p className="muted">The sound tips are loading. Come back in a moment.</p>;
  return (
    <motion.div className="stack" variants={stagger(0.05)} initial="hidden" animate="show">
      {SOUND_TIPS.map((t) => (
        <motion.div key={t.id} className="panel tight" variants={fadeUp}>
          <button
            className="spread"
            style={{ all: 'unset', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}
            aria-expanded={open === t.id}
            onClick={() => setOpen(open === t.id ? null : t.id)}
          >
            <h3>{t.title}</h3>
            <span className="small faint">{open === t.id ? 'Hide' : 'Show'}</span>
          </button>
          <AnimatePresence initial={false}>
            {open === t.id && (
              <motion.div key="c" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
                <div className="stack" style={{ paddingTop: 12 }}>
                  <p className="help" style={{ fontSize: 15 }}>{t.explain}</p>
                  <div className="list">
                    {t.examples.map((ex, i) => (
                      <div className="list-row" key={ex} style={{ flexWrap: 'wrap' }}>
                        <span className="grow" style={{ fontFamily: 'var(--font-read)', fontSize: 18 }}>{ex}</span>
                        <button className="btn sm" onClick={() => listen(ex)} aria-label={`Listen: ${ex}`}>
                          <Icon name="speaker" /> Listen
                        </button>
                        <div style={{ flexBasis: '100%' }}>
                          <SayIt id={`s:${t.id}:${i}`} target={ex} mode={mode} label="Repeat" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </motion.div>
  );
}

/* ---------- My sentences (shadowing) ---------- */
function useMySentences() {
  const records = useStore((s) => s.records);
  const cards = useStore((s) => s.cards);
  return useMemo(() => {
    const out: { id: string; text: string; from: string }[] = [];
    const seen = new Set<string>();
    Object.values(records)
      .filter((r) => partDone(r, 'desk'))
      .sort((a, b) => byStart(b, a))
      .forEach((r) => {
        const s = SESSIONS[r.n];
        if (!s?.reading.length) return;
        s.reading
          .flatMap(splitSentences)
          .filter((t) => {
            const n = wordCount(t);
            return n >= 6 && n <= 16 && !/["“”:;()]/.test(t);
          })
          .slice(0, 4)
          .forEach((t) => {
            if (seen.has(t)) return;
            seen.add(t);
            out.push({ id: `sen:${hashId(t)}`, text: t, from: `${sessionName(r.n)}: ${s.title}` });
          });
      });
    Object.values(cards)
      .filter((c) => c.kind === 'fix' && wordCount(c.back) >= 3)
      .forEach((c) => {
        if (seen.has(c.back)) return;
        seen.add(c.back);
        out.push({ id: `sen:${hashId(c.back)}`, text: c.back, from: 'One of your ChatGPT fixes' });
      });
    return out;
  }, [records, cards]);
}

function Sentences({ mode, focus }: { mode: AsrMode; focus?: { id: string } }) {
  const list = useMySentences();
  const [idx, setIdx] = useState(() => Math.max(0, focus ? list.findIndex((x) => x.id === focus.id) : -1));
  const [dir, setDir] = useState(1);
  useEffect(() => {
    if (!focus) return;
    const i = list.findIndex((x) => x.id === focus.id);
    if (i >= 0) setIdx(i);
    // Only when the focus changes. The list is a new one each time another tab saves, and the learner can be at another sentence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);
  const item = list[Math.min(idx, list.length - 1)];
  if (!item)
    return (
      <div className="panel stack">
        <p>Your sentences appear here after your first session.</p>
        <p className="help">These sentences come from your finished readings and your ChatGPT corrections.</p>
      </div>
    );
  return (
    <div className="stack-lg">
      <div className="spread">
        <p className="help">Shadowing: listen, then say it at the same speed, like an echo.</p>
        <Stepper idx={Math.min(idx, list.length - 1)} total={list.length} setIdx={(i) => (setDir(i > idx ? 1 : -1), setIdx(i))} />
      </div>
      <AnimatePresence mode="popLayout" custom={dir} initial={false}>
        <motion.div key={item.id} className="panel stack-lg" custom={dir} variants={slide} initial="enter" animate="center" exit="exit">
          <div className="stack" style={{ gap: 6 }}>
            <span className="small faint">{item.from}</span>
            <p style={{ fontFamily: 'var(--font-read)', fontSize: 22, lineHeight: 1.5 }}>{item.text}</p>
          </div>
          <ListenButtons text={item.text} />
          <SayIt id={item.id} target={item.text} mode={mode} hotkey />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- Page ---------- */
export function Pronounce() {
  const log = useStore((s) => s.pronounce);
  const safeLog = log ?? EMPTY_LOG;
  const sentences = useMySentences();
  const [section, setSection] = useState<Section>('words');
  const [mode, setMode] = useState<AsrMode | null>(null);
  const [model, setModel] = useState<LocalModel>('unknown');
  const [installing, setInstalling] = useState(false);
  const [focus, setFocus] = useState<{ id: string } | undefined>();

  useEffect(() => {
    let alive = true;
    asrSupport().then((m) => alive && setMode(m));
    localModelStatus().then((m) => alive && setModel(m));
    return () => {
      alive = false;
      cancelListening();
      stopSpeaking();
    };
  }, []);

  const install = async () => {
    setInstalling(true);
    const ok = await installLocalModel();
    setInstalling(false);
    const st = await localModelStatus();
    setModel(st);
    if (st === 'available') setMode('local');
    toast(ok ? 'English voice model ready on this Mac' : 'Could not download the model. Cloud recognition still works with internet.');
  };

  const ids: Record<Section, string[]> = {
    words: PRON_WORDS.map((w) => `w:${w.id}`),
    pairs: MINIMAL_PAIRS.map((p) => `pl:${p.id}`),
    sounds: SOUND_TIPS.flatMap((t) => t.examples.map((_, i) => `s:${t.id}:${i}`)),
    sentences: sentences.map((s) => s.id),
  };
  const practiced = (sec: Section) => ids[sec].filter((id) => safeLog[id]).length;

  const needsWork = Object.entries(safeLog)
    .filter(([, v]) => v.best < 0.6)
    .map(([id]) => {
      if (id.startsWith('w:')) {
        const w = PRON_WORDS.find((x) => `w:${x.id}` === id);
        return w ? { id, label: w.word, section: 'words' as Section } : null;
      }
      if (id.startsWith('p:') || id.startsWith('pl:')) {
        const pid = id.replace(/^pl?:/, '');
        const p = MINIMAL_PAIRS.find((x) => x.id === pid);
        return p ? { id: `p:${p.id}`, label: `${p.a} / ${p.b}`, section: 'pairs' as Section } : null;
      }
      if (id.startsWith('sen:')) {
        const s = sentences.find((x) => x.id === id);
        return s ? { id, label: s.text.length > 48 ? s.text.slice(0, 46) + '…' : s.text, section: 'sentences' as Section } : null;
      }
      return null;
    })
    .filter((x): x is { id: string; label: string; section: Section } => !!x)
    .filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i)
    .slice(0, 12);

  const modeLine =
    mode === 'local'
      ? { t: 'Automatic feedback on. Recognition runs on this Mac.', help: 'Your voice stays on this computer.' }
      : mode === 'cloud'
        ? { t: 'Automatic feedback on. It uses Chrome’s online recognition.', help: 'It needs the internet. Chrome sends the audio to its service to write it down.' }
        : mode === 'none'
          ? { t: 'Self-check mode. This browser has no speech recognition.', help: 'Listen, repeat out loud and score yourself. Everything else works the same.' }
          : { t: 'Checking speech recognition…', help: '' };

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>Pronunciation</h1>
        <p className="help">
          Listen, repeat, and Chrome shows what it heard. Recognition is a help, not a perfect judge. Accents are different, and sometimes it makes mistakes.
        </p>
      </div>

      <motion.div className="panel tight stack" style={{ gap: 6 }} variants={fadeUp} initial="hidden" animate="show">
        <div className="spread">
          <span className="badge">
            <span className="dot" style={{ background: mode === 'none' ? 'var(--setup)' : 'var(--good)' }} />
            <span style={{ color: 'var(--ink)' }}>{modeLine.t}</span>
          </span>
          {model === 'downloadable' && (
            <button className="btn sm" onClick={install} disabled={installing}>
              <Icon name="download" /> {installing ? 'Downloading…' : 'Download the English voice model (one time)'}
            </button>
          )}
        </div>
        {modeLine.help && <p className="help">{modeLine.help}</p>}
        {mode !== 'none' && (
          <p className="help">The app opens from a local file, so Chrome may ask for the microphone every time. Choose “Allow”.</p>
        )}
      </motion.div>

      <div className="spread">
        <div className="seg" role="group" aria-label="Section">
          {SECTIONS.map((s) => (
            <button key={s.id} aria-pressed={section === s.id} onClick={() => { stopSpeaking(); cancelListening(); setSection(s.id); setFocus(undefined); }}>
              {s.label}
            </button>
          ))}
        </div>
        <span className="small faint num">
          {practiced(section)} of {ids[section].length} practiced
        </span>
      </div>

      {mode === null ? (
        <p className="muted">Checking your microphone options…</p>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={section} variants={fadeUp} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
            {section === 'words' && <Words mode={mode} log={safeLog} focus={focus} />}
            {section === 'pairs' && <Pairs mode={mode} focus={focus} />}
            {section === 'sounds' && <Sounds mode={mode} />}
            {section === 'sentences' && <Sentences mode={mode} focus={focus} />}
          </motion.div>
        </AnimatePresence>
      )}

      {needsWork.length > 0 && (
        <div className="panel stack">
          <h3>Needs work</h3>
          <p className="help">Items you found hard (under 60%). Practice them again another day.</p>
          <div className="chips">
            {needsWork.map((x) => (
              <button key={x.id} className="chip" style={{ cursor: 'pointer', color: 'inherit', font: 'inherit' }} onClick={() => { stopSpeaking(); cancelListening(); setSection(x.section); setFocus({ id: x.id }); }}>
                {x.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const EMPTY_LOG: Record<string, PronounceLog> = {};
