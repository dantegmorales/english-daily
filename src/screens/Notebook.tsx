import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { reveal, fadeIn, ease, dur } from '../lib/motion';
import { setState, useStore, useTranslations, uid, today, addDays, type Card } from '../lib/storage';
import { deckStats, hasCard, parseFixes, stageOf, type Stage } from '../lib/srs';
import { currentSession } from '../lib/plan';
import { RecallDeck } from './blocks/Recall';
import { ask, Icon, toast } from '../components/ui';

type Filter = 'all' | Card['kind'];

// One label for each kind of card, in the order of the filter buttons. A kind
// with no label is a type error, so no card can be seen only under All.
const KIND_LABEL: Record<Card['kind'], string> = { vocab: 'Words', chunk: 'Phrases', fix: 'Fixes', custom: 'Custom' };
export const FILTERS: Filter[] = ['all', ...(Object.keys(KIND_LABEL) as Card['kind'][])];

const STAGE_LABEL = { learning: 'Learning', familiar: 'Familiar', mastered: 'Mastered' } as const satisfies Record<Stage, string>;
/** The stage of a card in words, with the same rule as the numbers on Progress. */
export const boxLabel = (b: number) => STAGE_LABEL[stageOf(b)];

const REVIEW_LIMIT = 30;

export function Notebook() {
  const translations = useTranslations();
  const st = useStore((s) => s);
  const stats = deckStats(st);
  const dueNow = Math.min(stats.due, REVIEW_LIMIT);
  const [reviewing, setReviewing] = useState(false);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [es, setEs] = useState('');
  const [fixText, setFixText] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [recent, setRecent] = useState<string[]>([]);
  const session = currentSession(st);

  const addCustom = () => {
    if (!front.trim() || !back.trim()) return;
    const card: Card = {
      id: `custom:${uid()}`,
      kind: 'custom',
      front: front.trim(),
      back: back.trim(),
      es: es.trim() || undefined,
      session,
      box: 0,
      due: addDays(today(), 1),
      reps: 0,
      lapses: 0,
      created: today(),
    };
    setState((s) => ({ ...s, cards: { ...s.cards, [card.id]: card } }));
    setRecent((r) => [card.id, ...r]);
    setFront('');
    setBack('');
    setEs('');
    toast('Card added. It comes back tomorrow');
  };

  const addFixes = () => {
    const parsed = parseFixes(fixText, session);
    let added = 0;
    const ids: string[] = [];
    setState((s) => {
      const cards = { ...s.cards };
      parsed.forEach((c) => {
        if (!hasCard(cards, c)) {
          cards[c.id] = c;
          ids.push(c.id);
          added++;
        }
      });
      return { ...s, cards };
    });
    if (ids.length) setRecent((r) => [...ids, ...r]);
    const hasArrow = /→|->/.test(fixText);
    toast(
      added
        ? `${added} card${added === 1 ? '' : 's'} added`
        : parsed.length
          ? 'Those fixes are already in your deck'
          : hasArrow
            ? 'No corrections found in those lines'
            : 'No lines with an arrow (→) found',
    );
    if (added) setFixText('');
  };

  const removeCard = async (id: string) => {
    if (!(await ask('Delete this card?'))) return;
    setState((s) => {
      const cards = { ...s.cards };
      delete cards[id];
      return { ...s, cards };
    });
  };

  const q = query.trim().toLowerCase();
  const cards = Object.values(st.cards)
    .filter((c) => filter === 'all' || c.kind === filter)
    .filter((c) => !q || c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q) || (c.es ?? '').toLowerCase().includes(q))
    .sort((a, b) => {
      // cards added during this visit stay on top so you can see them arrive
      const ra = recent.indexOf(a.id);
      const rb = recent.indexOf(b.id);
      if (ra !== -1 || rb !== -1) return (ra === -1 ? Infinity : ra) - (rb === -1 ? Infinity : rb);
      return a.due === b.due ? a.back.localeCompare(b.back) : a.due < b.due ? -1 : 1;
    });

  const parkedOpen = st.parked.filter((p) => !p.done);
  const parkedDone = st.parked.filter((p) => p.done);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <h1>Notebook</h1>
        <p className="help">Your review deck, your ChatGPT corrections and your parked ideas.</p>
      </div>

      <div className="panel stack">
        <h2>Review now</h2>
        <p className="help">Good for Sundays or when you have 5 free minutes. It does not move your plan forward, but it helps you remember.</p>
        <AnimatePresence mode="wait" initial={false}>
          {reviewing ? (
            <motion.div key="deck" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
              <RecallDeck
                limit={REVIEW_LIMIT}
                queue={queue}
                setQueue={setQueue}
                onEmptyDone={() => {
                  setReviewing(false);
                  setQueue(null);
                }}
                emptyText="Nothing is due right now. Come back tomorrow."
              />
            </motion.div>
          ) : stats.due > 0 ? (
            <motion.div key="start" className="row" variants={fadeIn} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: dur.fast } }}>
              <motion.button className="btn primary" onClick={() => setReviewing(true)} whileTap={{ scale: 0.97 }}>
                <Icon name="play" /> Review {dueNow} due card{dueNow === 1 ? '' : 's'}
              </motion.button>
            </motion.div>
          ) : (
            <motion.p key="none" className="muted" variants={fadeIn} initial="hidden" animate="show" exit={{ opacity: 0, transition: { duration: dur.fast } }}>
              Nothing is due today. {stats.total ? 'Your cards come back on their own schedule.' : 'Finish a session to add your first words.'}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="two-col">
        <div className="panel stack">
          <h2>Add your own card</h2>
          <p className="help">For words you find at work or in documentation.</p>
          <label className="field">
            <span>Definition or wrong sentence</span>
            <input type="text" value={front} onChange={(e) => setFront(e.target.value)} />
          </label>
          <label className="field">
            <span>Word or correct sentence</span>
            <input type="text" value={back} onChange={(e) => setBack(e.target.value)} />
          </label>
          <label className="field">
            <span>Spanish translation (optional)</span>
            <input type="text" value={es} onChange={(e) => setEs(e.target.value)} />
          </label>
          <div className="row">
            <button className="btn" onClick={addCustom} disabled={!front.trim() || !back.trim()}>
              Add card
            </button>
          </div>
        </div>

        <div className="panel stack">
          <h2>Paste fixes from ChatGPT</h2>
          <p className="help">Paste the ❌ … → ✅ … lines from any conversation. Each line becomes a card.</p>
          <textarea value={fixText} onChange={(e) => setFixText(e.target.value)} placeholder={'❌ I am agree → ✅ I agree'} style={{ minHeight: 150 }} />
          <div className="row">
            <button className="btn" onClick={addFixes} disabled={!fixText.trim()}>
              Add fixes
            </button>
          </div>
        </div>
      </div>

      <div className="panel stack">
        <div className="spread">
          <h2>All cards</h2>
          <span className="small faint num">{cards.length} shown</span>
        </div>
        <div className="row">
          <input type="text" className="grow" style={{ width: 'auto', flex: 1 }} placeholder="Search cards…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search cards" />
          <div className="seg">
            {FILTERS.map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : KIND_LABEL[f]}
              </button>
            ))}
          </div>
        </div>
        {cards.length ? (
          <div className="table-scroll">
          <table className="data">
            <thead>
              <tr>
                <th>Answer</th>
                <th>Prompt</th>
                <th>Stage</th>
                <th>Next review</th>
                <th />
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
              {cards.map((c) => (
                <motion.tr
                  key={c.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: dur.slow, ease } }}
                  exit={{ opacity: 0, transition: { duration: dur.fast, ease } }}
                  style={recent.includes(c.id) ? { background: 'var(--lamp-soft)' } : undefined}
                >
                  <td>
                    <b>{c.back}</b>
                    {c.es && translations && <div className="translation">{c.es}</div>}
                  </td>
                  <td className="muted">{c.front}</td>
                  <td className="small">{boxLabel(c.box)}</td>
                  <td className="small num" style={{ whiteSpace: 'nowrap' }}>{c.due}</td>
                  <td>
                    <button className="btn ghost sm" onClick={() => removeCard(c.id)} aria-label={`Delete card ${c.back}`}>
                      <Icon name="close" />
                    </button>
                  </td>
                </motion.tr>
              ))}
              </AnimatePresence>
            </tbody>
          </table>
          </div>
        ) : (
          <p className="muted">
            {!stats.total ? 'No cards yet. Finish a session to add your first words.' : q ? 'No cards match your search.' : 'No cards of this kind yet.'}
          </p>
        )}
      </div>

      <div className="panel stack">
        <div className="spread">
          <h2>Parked thoughts</h2>
          {parkedDone.length > 0 && (
            <button className="btn sm ghost" onClick={() => setState((s) => ({ ...s, parked: s.parked.filter((p) => !p.done) }))}>
              Clear done
            </button>
          )}
        </div>
        <p className="help">The ideas you parked with ⌥P during sessions.</p>
        {st.parked.length ? (
          <div className="list">
            <AnimatePresence initial={false}>
            {[...parkedOpen, ...parkedDone].map((p) => (
              <motion.div
                className="list-row"
                key={p.id}
                layout="position"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto', transition: { duration: dur.base, ease } }}
                exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, transition: { duration: dur.base, ease } }}
                style={{ overflow: 'hidden' }}
              >
                <span className="grow" style={p.done ? { textDecoration: 'line-through', color: 'var(--ink-3)' } : undefined}>
                  {p.text}
                </span>
                <span className="small faint">{p.when.toLowerCase()}</span>
                {!p.done && (
                  <button className="btn sm" onClick={() => setState((s) => ({ ...s, parked: s.parked.map((x) => (x.id === p.id ? { ...x, done: true } : x)) }))}>
                    <Icon name="check" /> Done
                  </button>
                )}
                <button className="btn ghost sm" onClick={() => setState((s) => ({ ...s, parked: s.parked.filter((x) => x.id !== p.id) }))} aria-label="Delete">
                  <Icon name="close" />
                </button>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>
        ) : (
          <p className="muted">Nothing parked. During a session, press ⌥P when an idea pulls you away.</p>
        )}
      </div>
    </div>
  );
}
