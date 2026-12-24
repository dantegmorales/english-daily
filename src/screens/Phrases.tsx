import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CHUNKS, CHUNK_GROUPS, type Chunk, type ChunkGroup } from '../content/chunks';
import { useStore, useTranslations, setState, getState } from '../lib/storage';
import { canBuildPhrase, chunkToCard, groupChunks, groupProgress, missedChunkCards, phraseOfTheDay, phraseWords } from '../lib/chunks';
import { currentSession } from '../lib/plan';
import { chime, speak, stopSpeaking } from '../lib/speech';
import { seededShuffle } from '../lib/text';
import { fadeUp, stagger, slide, reveal, press } from '../lib/motion';
import { AnswerFeedback, Icon, toast, useKey, isTyping, onControl } from '../components/ui';
import { WordTiles } from '../components/WordTiles';
import { YourAnswer } from './blocks/items';

const sessionNow = () => currentSession(getState());

function addChunks(list: Chunk[]): number {
  let added = 0;
  setState((s) => {
    const cards = { ...s.cards };
    const n = currentSession(s);
    list.forEach((c) => {
      if (!cards[c.id]) {
        cards[c.id] = chunkToCard(c, n);
        added++;
      }
    });
    return { ...s, cards };
  });
  return added;
}

function removeChunk(id: string) {
  setState((s) => {
    const cards = { ...s.cards };
    delete cards[id];
    return { ...s, cards };
  });
}

const listen = (c: Chunk) => speak(`${c.phrase.replace(/…/g, '')}. ${c.example}`);

function DeckToggle({ c, inDeck }: { c: Chunk; inDeck: boolean }) {
  return inDeck ? (
    <button className="btn sm good" onClick={() => removeChunk(c.id)} title="Remove from your review deck">
      <Icon name="check" /> In your deck
    </button>
  ) : (
    <button
      className="btn sm"
      onClick={() => {
        addChunks([c]);
        toast('Added to your review deck');
      }}
    >
      Add to review
    </button>
  );
}

function ProgressBar({ total, inDeck, mastered }: { total: number; inDeck: number; mastered: number }) {
  const pct = (v: number) => (total ? `${(v / total) * 100}%` : '0%');
  return (
    <div className="stack" style={{ gap: 6 }}>
      <div style={{ position: 'relative', height: 6, borderRadius: 3, background: 'var(--surface-2)', overflow: 'hidden' }} aria-hidden="true">
        <div style={{ position: 'absolute', inset: 0, width: pct(inDeck), background: 'color-mix(in srgb, var(--language) 40%, transparent)', borderRadius: 3 }} />
        <div style={{ position: 'absolute', inset: 0, width: pct(mastered), background: 'var(--language)', borderRadius: 3 }} />
      </div>
      <span className="small faint">
        {inDeck} of {total} in your deck, {mastered} mastered
      </span>
    </div>
  );
}

/* ======================= Practice ======================= */
function Practice({ group, onExit }: { group: ChunkGroup; onExit: () => void }) {
  const translations = useTranslations();
  const queue = useMemo(() => seededShuffle(groupChunks(group), `${group}-${new Date().toDateString()}`), [group]);
  const [idx, setIdx] = useState(0);
  const [response, setResponse] = useState<'pending' | 'solved' | 'revealed'>('pending');
  const shown = response !== 'pending';
  const [order, setOrder] = useState<number[]>([]);
  const [got, setGot] = useState(0);
  const [missed, setMissed] = useState(0);
  const c = queue[idx];
  const done = idx >= queue.length;

  const grade = (ok: boolean) => {
    if (!c) return;
    if (ok) setGot((g) => g + 1);
    else {
      setMissed((m) => m + 1);
      setState((s) => ({ ...s, cards: missedChunkCards(s.cards, c, currentSession(s)) }));
    }
    stopSpeaking();
    chime(idx + 1 === queue.length ? 'complete' : 'advance');
    setResponse('pending');
    setOrder([]);
    setIdx((i) => i + 1);
  };

  const revealPhrase = () => {
    chime('select');
    setResponse('revealed');
  };

  useKey(
    (e) => {
      // A focused button already handles Enter and space. The keys 1 and 2 still work there.
      if (e.repeat || e.defaultPrevented || isTyping(e) || ((e.key === 'Enter' || e.key === ' ') && onControl(e)) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (done) {
        if (e.key === 'Enter') onExit();
        return;
      }
      if (!shown && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        revealPhrase();
      } else if (shown) {
        if (e.key === '1' || e.key === 'Enter') grade(true);
        if (e.key === '2') grade(false);
      }
    },
    [shown, done, idx],
  );

  if (done) {
    return (
      <motion.div className="panel stack" variants={fadeUp} initial="hidden" animate="show">
        <h2>Practice done</h2>
        <p>
          You knew {got} of {queue.length}. {missed ? `${missed} went to your review deck so they come back.` : 'Nice, all of them.'}
        </p>
        <p className="help">Use one of these phrases today with ChatGPT or in a work message.</p>
        <div className="row">
          <button className="btn primary" onClick={onExit}>
            Back to phrases <span className="kbd">⏎</span>
          </button>
        </div>
      </motion.div>
    );
  }

  const words = phraseWords(c.phrase);
  const build = canBuildPhrase(words);
  const attempt = order.map((index) => words[index]).join(' ');
  return (
    <div className="stack-lg">
      <div className="spread">
        <span className="small faint num">
          Phrase {idx + 1} of {queue.length}
        </span>
        <button className="btn ghost sm" onClick={onExit}>
          <Icon name="close" /> Stop practice
        </button>
      </div>
      <div style={{ position: 'relative' }}>
        <AnimatePresence mode="popLayout" initial={false} custom={1}>
          <motion.div key={idx} className="card-face guided-card" custom={1} variants={slide} initial="enter" animate="center" exit="exit">
            <p className="small faint">{build ? 'Build the English phrase' : 'How do you say it?'}</p>
            <p className="front">{c.use}</p>
            {translations && <p className="translation">{c.es}</p>}
            {!shown && build && <WordTiles words={words} seed={c.id} order={order} onChange={setOrder} onSolved={() => setResponse('solved')} />}
            {!shown && !build && <p className="help">Say the phrase in English. Then show the example.</p>}
            {shown && (
              <motion.div className="stack" style={{ marginTop: 8, overflow: 'hidden' }} variants={reveal} initial="hidden" animate="show">
                {response === 'solved' && <AnswerFeedback tone="correct">Correct order.</AnswerFeedback>}
                <YourAnswer value={attempt} />
                <div className="row">
                  <span className="answer">{c.phrase}</span>
                  <button className="btn ghost sm" onClick={() => listen(c)} aria-label="Listen">
                    <Icon name="speaker" />
                  </button>
                </div>
                <p className="muted" style={{ fontFamily: 'var(--font-read)' }}>{c.example}</p>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        {!shown ? (
          <button className={`btn ${build ? 'ghost' : 'primary'}`} onClick={revealPhrase}>
            Reveal phrase <span className="kbd">space</span>
          </button>
        ) : (
          <>
            <span className="hint">Did you remember the phrase?</span>
            <motion.button className="btn primary" onClick={() => grade(true)} {...press}>
              Got it <span className="kbd">1</span>
            </motion.button>
            <motion.button className="btn" onClick={() => grade(false)} {...press}>
              Not yet <span className="kbd">2</span>
            </motion.button>
          </>
        )}
      </div>
    </div>
  );
}

/* ======================= Page ======================= */
export function Phrases() {
  const translations = useTranslations();
  const st = useStore((s) => s);
  const [group, setGroup] = useState<ChunkGroup | undefined>(CHUNK_GROUPS[0]?.id);
  const [practice, setPractice] = useState(false);
  const g = CHUNK_GROUPS.find((x) => x.id === group) ?? CHUNK_GROUPS[0];

  if (!CHUNKS.length || !g) {
    return (
      <div className="stack-lg">
        <div className="page-head">
          <h1>Phrases</h1>
          <p className="help">Common phrases that native speakers use in meetings and interviews. Learn them as whole phrases to sound more fluent.</p>
        </div>
        <div className="panel">
          <p>The phrase library is not available in this build yet.</p>
        </div>
      </div>
    );
  }

  const list = groupChunks(g.id);
  const prog = groupProgress(st, g.id);
  const missing = list.filter((c) => !st.cards[c.id]);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>{practice ? g.title : 'Phrases'}</h1>
        {!practice && <p className="help">Common phrases that native speakers use in meetings and interviews. Learn them as whole phrases to sound more fluent.</p>}
      </div>

      {!practice && <div className="chips" role="group" aria-label="Phrase groups">
        {CHUNK_GROUPS.map((x) => {
          const p = groupProgress(st, x.id);
          const on = x.id === g.id;
          return (
            <button
              key={x.id}
              className="btn sm"
              aria-pressed={on}
              style={on ? { background: 'var(--lamp-soft)', borderColor: 'var(--lamp-text)' } : undefined}
              onClick={() => setGroup(x.id)}
            >
              {x.title}
              {p.inDeck > 0 && <span className="faint num">{p.inDeck}/{p.total}</span>}
            </button>
          );
        })}
      </div>}

      {practice ? (
        <Practice key={g.id} group={g.id} onExit={() => setPractice(false)} />
      ) : (
        <>
          <motion.div key={`head-${g.id}`} className="panel stack" variants={fadeUp} initial="hidden" animate="show">
            <div className="spread" style={{ alignItems: 'flex-start' }}>
              <div className="stack" style={{ gap: 4 }}>
                <h2>{g.title}</h2>
                <p className="help">{g.about}</p>
              </div>
              <div className="row">
                <button className="btn primary" onClick={() => setPractice(true)}>
                  <Icon name="play" /> Practice this group
                </button>
                <button
                  className="btn"
                  disabled={!missing.length}
                  onClick={() => {
                    const n = addChunks(missing);
                    toast(n ? `${n} phrases added to your review deck` : 'All phrases are already in your deck');
                  }}
                >
                  {missing.length ? `Add all ${list.length} from this group` : 'All in your deck'}
                </button>
              </div>
            </div>
            <ProgressBar {...prog} />
          </motion.div>

          <motion.div key={`list-${g.id}`} className="list" variants={stagger(0.035)} initial="hidden" animate="show">
            {list.map((c) => (
              <motion.div key={c.id} className="list-row" variants={fadeUp} style={{ alignItems: 'flex-start' }}>
                <div className="stack grow" style={{ gap: 4 }}>
                  <span className="term-big" style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 620 }}>
                    {c.phrase}
                  </span>
                  {translations && <span className="translation">{c.es}</span>}
                  <span className="small muted">{c.use}</span>
                  <span style={{ fontFamily: 'var(--font-read)', fontSize: 16 }}>{c.example}</span>
                </div>
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <button className="btn sm ghost" onClick={() => listen(c)} aria-label={`Listen to ${c.phrase}`}>
                    <Icon name="speaker" /> Listen
                  </button>
                  <DeckToggle c={c} inDeck={!!st.cards[c.id]} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}

/** "Phrase of the day" card for the Today page. */
export function PhraseOfTheDay() {
  const cards = useStore((s) => s.cards);
  const c = phraseOfTheDay();
  if (!c) return null;
  const inDeck = !!cards[c.id];
  return (
    <motion.section
      className="panel tight spread"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Phrase of the day"
      style={{ alignItems: 'center' }}
    >
      <div className="stack" style={{ gap: 2 }}>
        <span className="small faint">Phrase of the day</span>
        <b style={{ fontSize: 17 }}>{c.phrase}</b>
        <span className="help">{c.use}. Try to use it today.</span>
      </div>
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <button className="btn sm ghost" onClick={() => listen(c)} aria-label="Listen to the phrase of the day">
          <Icon name="speaker" /> Listen
        </button>
        <DeckToggle c={c} inDeck={inDeck} />
      </div>
    </motion.section>
  );
}

export { sessionNow };
