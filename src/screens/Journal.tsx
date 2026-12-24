import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore, useSaveFailure, setState, getState, today, type JournalEntry } from '../lib/storage';
import { MOODS, moodWord, moodColor, TAGS, startersFor, WORD_TARGET, longDate, shortDate, journalPrompt, journalMarkdown, journalStats } from '../lib/journal';
import { hasCard, parseFixes } from '../lib/srs';
import { currentSession } from '../lib/plan';
import { downloadText } from '../lib/clipboard';
import { go } from '../lib/route';
import { wordCount } from '../lib/text';
import { fadeUp, stagger, reveal, dur, ease } from '../lib/motion';
import { CopyButton, CountUp, Icon, MotionButton, toast } from '../components/ui';
import { LineChart } from '../components/LineChart';
import { ClaudeReview } from '../components/ClaudeReview';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** True when a journal entry has nothing saved yet. */
export function isEmptyJournalEntry(entry?: JournalEntry): boolean {
  if (!entry) return true;
  return !entry.text.trim() && !entry.mood && !entry.energy && !entry.tags?.length && !entry.corrected?.trim();
}

/**
 * When the Journal comes back into view on a new day, move to the new day only if it was showing
 * the old today, that entry is empty, and nothing is being typed. Otherwise leave the date alone.
 */
export function nextJournalDate(params: {
  date: string;
  prevToday: string;
  now: string;
  entry?: JournalEntry;
  typing: boolean;
}): string {
  const { date, prevToday, now, entry, typing } = params;
  if (now === prevToday || date !== prevToday || typing || !isEmptyJournalEntry(entry)) return date;
  return now;
}

function saveEntry(date: string, patch: Partial<JournalEntry>) {
  return setState((s) => {
    const prev = s.journal[date];
    const next: JournalEntry = { ...(prev ?? { date, mood: 0, text: '' }), ...patch, updated: new Date().toISOString() };
    if (!next.text.trim() && !next.mood && !next.energy && !next.tags?.length && !next.corrected?.trim()) {
      if (!prev) return s;
      const journal = { ...s.journal };
      delete journal[date];
      return { ...s, journal };
    }
    return { ...s, journal: { ...s.journal, [date]: next } };
  });
}

/* ======================= Editor ======================= */
/** The two texts of an entry that the learner types. */
type Typing = Partial<Pick<JournalEntry, 'text' | 'corrected'>>;

function Editor({ date, typingRef }: { date: string; typingRef?: RefObject<boolean> }) {
  const entry = useStore((s) => s.journal[date]);
  const saveFailed = useSaveFailure();
  // The field with the cursor shows what the learner types. A field without the cursor shows what is saved,
  // so it follows a change that comes from another tab.
  const [typing, setTyping] = useState<Typing>({});
  const text = typing.text ?? entry?.text ?? '';
  const corrected = typing.corrected ?? entry?.corrected ?? '';
  const [selectedText, setSelectedText] = useState('');
  const [saved, setSaved] = useState<'idle' | 'saved' | 'done'>('idle');
  const [fixes, setFixes] = useState('');
  const [showFix, setShowFix] = useState(!!entry?.corrected);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pending = useRef<Typing>({}); // the typing that is not saved yet
  const savedTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const area = useRef<HTMLTextAreaElement>(null);
  const correctedArea = useRef<HTMLTextAreaElement>(null);
  const isToday = date === today();
  if (typingRef) {
    typingRef.current = !!(
      typing.text?.trim() ||
      typing.corrected?.trim() ||
      fixes.trim() ||
      pending.current.text?.trim() ||
      pending.current.corrected?.trim()
    );
  }

  const flash = (kind: 'saved' | 'done') => {
    setSaved(kind);
    clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved('idle'), kind === 'done' ? 2200 : 1400);
  };
  const save = (patch: Partial<JournalEntry>, kind: 'saved' | 'done' = 'saved') => {
    clearTimeout(timer.current);
    const typed = pending.current;
    pending.current = {};
    if (saveEntry(date, { ...typed, ...patch })) {
      flash(kind);
      if (kind === 'done') toast('Journal saved');
    } else {
      clearTimeout(savedTimer.current);
      setSaved('idle');
    }
  };

  /** The learner changes a field: it is saved after a short pause, or when the cursor leaves the field. */
  const type = (field: keyof Typing, value: string) => {
    setSaved('idle');
    const boxes = { text: area.current, corrected: correctedArea.current };
    const other = field === 'text' ? 'corrected' : 'text';
    // One Undo can change the two fields (text that was dragged from one to the other), but this event is for one of them.
    const both = !!boxes[other] && boxes[other].value !== (other === 'text' ? text : corrected);
    // Undo and the sentence starters can change a field that does not have the cursor: that is saved now.
    if (both || document.activeElement !== boxes[field]) {
      setTyping((t) => ({ ...t, [field]: undefined, ...(both && { [other]: undefined }) }));
      return save({ [field]: value, ...(both && { [other]: boxes[other]!.value }) });
    }
    setTyping((t) => ({ ...t, [field]: value }));
    pending.current[field] = value;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save({}), 400);
  };
  /**
   * The cursor leaves a field: its text is saved, if it is not yet, and the field shows the saved entry again.
   * The other field can have new typing already: when Undo goes to that field, Chrome changes it before this event.
   */
  const leave = (field: keyof Typing) => {
    const value = typing[field];
    // A change that was undone is not saved, now or later: it could replace what another tab saved.
    delete pending.current[field];
    if (value !== undefined && value !== (entry?.[field] ?? '')) save({ [field]: value });
    else if (!Object.keys(pending.current).length) clearTimeout(timer.current);
    setTyping((t) => ({ ...t, [field]: undefined }));
  };
  const onText = (value: string) => {
    type('text', value);
    setSelectedText('');
  };
  useEffect(() => {
    const flushDraft = () => {
      clearTimeout(timer.current);
      const typed = pending.current;
      pending.current = {};
      if (Object.keys(typed).length) saveEntry(date, typed);
    };
    window.addEventListener('pagehide', flushDraft);
    return () => {
      window.removeEventListener('pagehide', flushDraft);
      flushDraft();
      clearTimeout(savedTimer.current);
    };
  }, [date]);

  const saveNow = () => save({}, 'done');
  const downloadDraft = () => {
    const contents = corrected ? `${text}\n\nCorrected version\n\n${corrected}` : text;
    downloadText(`english-daily-journal-draft-${date}.txt`, contents, 'text/plain;charset=utf-8');
  };
  const addStarter = (st: string) => {
    const base = text.trim() ? `${text.trimEnd()} ` : '';
    const v = base + st.replace('…', ' ');
    onText(v);
    requestAnimationFrame(() => {
      area.current?.focus();
      area.current?.setSelectionRange(v.length, v.length);
    });
  };
  const words = wordCount(text);
  const tags = entry?.tags ?? [];
  const parsed = parseFixes(fixes, currentSession(getState()));

  const addFixes = () => {
    if (!parsed.length) return;
    let added = 0;
    setState((s) => {
      const cards = { ...s.cards };
      parsed.forEach((c) => {
        if (!hasCard(cards, c)) {
          cards[c.id] = c;
          added++;
        }
      });
      return { ...s, cards };
    });
    toast(added ? `${added} card${added === 1 ? '' : 's'} added to your review deck` : 'Those fixes are already in your deck');
    setFixes('');
  };

  return (
    <motion.section className="panel stack-lg" variants={stagger(0.06)} initial="hidden" animate="show" aria-label="Journal entry">
      <motion.div className="spread" variants={fadeUp}>
        <div className="stack" style={{ gap: 2 }}>
          <span className="small faint">{isToday ? 'Today' : 'Past entry'}</span>
          <h2>{longDate(date)}</h2>
        </div>
        {!saveFailed && <AnimatePresence>
          {saved !== 'idle' && (
            <motion.span
              key={saved}
              className="badge"
              style={{ color: saved === 'done' ? 'var(--good)' : 'var(--ink-3)' }}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0, transition: { duration: dur.fast, ease } }}
              exit={{ opacity: 0, transition: { duration: dur.base } }}
            >
              <Icon name="check" /> Saved
            </motion.span>
          )}
        </AnimatePresence>}
      </motion.div>

      <motion.div className="stack" variants={fadeUp}>
        <div className="spread">
          <span>How did you feel {isToday ? 'today' : 'that day'}?</span>
          <div className="seg" role="group" aria-label="Mood">
            {MOODS.map((m, i) => (
              <button key={m} aria-pressed={entry?.mood === i + 1} onClick={() => save({ mood: entry?.mood === i + 1 ? 0 : i + 1 })}>
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="spread">
          <span className="muted small">Energy (optional)</span>
          <div className="seg" role="group" aria-label="Energy">
            {[1, 2, 3, 4, 5].map((v) => (
              <button key={v} aria-pressed={entry?.energy === v} onClick={() => save({ energy: entry?.energy === v ? undefined : v })}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div className="stack" variants={fadeUp}>
        <label className="field" htmlFor="journal-text">
          <span>How was your day? One paragraph in English</span>
        </label>
        <div className="chips" aria-label="Sentence starters">
          {startersFor(date).map((st) => (
            <button key={st} className="chip" style={{ cursor: 'pointer', color: 'var(--ink)', font: 'inherit', fontSize: 14 }} onClick={() => addStarter(st)}>
              {st}
            </button>
          ))}
        </div>
        <textarea
          id="journal-text"
          ref={area}
          value={text}
          onChange={(e) => onText(e.target.value)}
          onBlur={() => leave('text')}
          onSelect={(e) => {
            const { value, selectionStart, selectionEnd } = e.currentTarget;
            setSelectedText(value.slice(selectionStart, selectionEnd).trim());
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              saveNow();
            }
          }}
          placeholder="Today I felt… because…"
          style={{ minHeight: 150, fontSize: 16, fontFamily: 'var(--font-read)', lineHeight: 1.6 }}
          aria-describedby="journal-hint"
        />
        <div className="spread">
          <span className={`small num ${words >= WORD_TARGET.min ? 'muted' : 'faint'}`}>
            {words} words {words < WORD_TARGET.min ? `(aim for ${WORD_TARGET.min}–${WORD_TARGET.max})` : words > WORD_TARGET.max ? '(more than enough!)' : ''}
          </span>
          <MotionButton className="btn primary sm" onClick={saveNow}>
            Save <span className="kbd">⌘⏎</span>
          </MotionButton>
        </div>
        {saveFailed && (
          <div className="row">
            <span role="alert" className="small" style={{ color: 'var(--bad)' }}>Your latest changes could not be saved to this browser.</span>
            <button className="btn sm" onClick={downloadDraft}><Icon name="download" /> Download draft</button>
          </div>
        )}
        <p id="journal-hint" className="help">Write freely. Mistakes are OK. 4–6 sentences are enough.</p>
        <ClaudeReview
          request={{ kind: 'journal', text: selectedText || text }}
          session={currentSession(getState())}
          selection={!!selectedText}
        />
        <div className="row" role="group" aria-label="Tags">
          {TAGS.map((t) => {
            const on = tags.includes(t);
            return (
              <button
                key={t}
                className="chip"
                aria-pressed={on}
                style={{ cursor: 'pointer', font: 'inherit', fontSize: 13, color: on ? 'var(--lamp-ink)' : 'var(--ink-2)', background: on ? 'var(--lamp)' : undefined, borderColor: on ? 'transparent' : undefined }}
                onClick={() => save({ tags: on ? tags.filter((x) => x !== t) : [...tags, t] })}
              >
                {t}
              </button>
            );
          })}
        </div>
      </motion.div>

      <motion.div className="stack" variants={fadeUp}>
        <div className="spread">
          <h3>Manual corrections</h3>
          {!showFix && (
            <button className="btn ghost sm" onClick={() => setShowFix(true)}>
              Show
            </button>
          )}
        </div>
        <AnimatePresence initial={false}>
          {showFix && (
            <motion.div key="fix" variants={reveal} initial="hidden" animate="show" exit="exit" style={{ overflow: 'hidden' }}>
              <div className="stack" style={{ paddingTop: 4 }}>
                <p className="help">
                  Copy your draft and ask ChatGPT for a correction.
                </p>
                <div className="row">
                  {text.trim() ? (
                    <CopyButton text={journalPrompt({ date, text, mood: entry?.mood })} label="Copy for correction" done="Copied. Paste it in your English Coach project" />
                  ) : (
                    <button className="btn" disabled>
                      <Icon name="copy" /> Copy for correction
                    </button>
                  )}
                  <span className="hint">ChatGPT keeps your meaning and tone, and gives no score.</span>
                </div>
                <label className="field">
                  <span>Paste the corrected version</span>
                  <textarea
                    ref={correctedArea}
                    value={corrected}
                    onChange={(e) => type('corrected', e.target.value)}
                    onBlur={() => leave('corrected')}
                    placeholder="CORRECTED: …"
                    style={{ minHeight: 90, fontFamily: 'var(--font-read)', fontSize: 15.5 }}
                  />
                </label>
                <label className="field">
                  <span>Paste the FIXES lines (❌ what you wrote → ✅ better version)</span>
                  <textarea value={fixes} onChange={(e) => setFixes(e.target.value)} placeholder="❌ I feel very tired because I worked a lot of hours → ✅ I felt really tired because I worked long hours" style={{ minHeight: 80 }} />
                </label>
                <div className="row">
                  <button className="btn" disabled={!parsed.length} onClick={addFixes}>
                    Add {parsed.length || ''} to review deck
                  </button>
                  <span className="hint">Each line with an arrow becomes a review card.</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.section>
  );
}

/* ======================= Calendar ======================= */
function Calendar({ selected, onPick }: { selected: string; onPick: (d: string) => void }) {
  const journal = useStore((s) => s.journal);
  const t = today();
  const [month, setMonth] = useState(selected.slice(0, 7));
  useEffect(() => setMonth(selected.slice(0, 7)), [selected]);
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const daysIn = new Date(y, m, 0).getDate();
  const cells: (string | null)[] = [...Array(offset).fill(null), ...Array.from({ length: daysIn }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
  const shift = (k: number) => {
    const d = new Date(y, m - 1 + k, 1);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  };
  const label = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return (
    <div className="panel stack">
      <div className="spread">
        <h3>{label}</h3>
        <div className="row" style={{ gap: 4 }}>
          <button className="btn ghost sm" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
          <button className="btn ghost sm" onClick={() => shift(1)} disabled={month >= t.slice(0, 7)} aria-label="Next month">›</button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }} role="grid" aria-label={`Journal calendar, ${label}`}>
        {WEEKDAYS.map((d) => (
          <span key={d} className="small faint" style={{ textAlign: 'center', paddingBottom: 4 }}>{d}</span>
        ))}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />;
          const e = journal[d];
          const future = d > t;
          const isSel = d === selected;
          return (
            <button
              key={d}
              disabled={future}
              onClick={() => onPick(d)}
              aria-label={`${shortDate(d)}${e ? `, ${moodWord(e.mood)}` : ', no entry'}`}
              aria-pressed={isSel}
              style={{
                all: 'unset',
                cursor: future ? 'default' : 'pointer',
                boxSizing: 'border-box',
                height: 44,
                borderRadius: 10,
                display: 'grid',
                placeItems: 'center',
                alignContent: 'center',
                gap: 3,
                fontSize: 13,
                fontFamily: 'var(--font-num)',
                color: future ? 'var(--ink-3)' : d === t ? 'var(--ink)' : 'var(--ink-2)',
                opacity: future ? 0.45 : 1,
                fontWeight: d === t ? 650 : 400,
                background: isSel ? 'var(--lamp-soft)' : 'transparent',
                border: `1px solid ${isSel ? 'var(--lamp-text)' : 'transparent'}`,
              }}
            >
              <span>{Number(d.slice(8))}</span>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: e ? moodColor(e.mood) : 'transparent', border: e && !e.mood ? '1px solid var(--ink-3)' : 'none' }} />
            </button>
          );
        })}
      </div>
      <div className="legend" aria-label="Mood colors">
        {MOODS.map((mw, i) => (
          <span key={mw}>
            <span className="dot" style={{ background: moodColor(i + 1) }} />
            {mw}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ======================= Insights ======================= */
function Insights() {
  const journal = useStore((s) => s.journal);
  const st = useMemo(() => journalStats(journal), [journal]);
  const fmt = (v: number | null) => (v == null ? '—' : v.toFixed(1));
  const trend = st.last7 != null && st.prev7 != null ? st.last7 - st.prev7 : null;
  return (
    <div className="panel stack">
      <h3>Patterns</h3>
      <p className="help">This helps you see patterns. It is not a grade.</p>
      <div className="stack" style={{ gap: 8 }}>
        <div className="spread">
          <span>Entries this month</span>
          <b className="num"><CountUp to={st.thisMonth} /></b>
        </div>
        <div className="spread">
          <span>Words written in English</span>
          <b className="num"><CountUp to={st.words} /></b>
        </div>
        <div className="spread">
          <span>Average mood, last 7 days</span>
          <b className="num">
            {fmt(st.last7)}
            {trend != null && <span className="small faint"> ({trend >= 0 ? '+' : ''}{trend.toFixed(1)} vs. previous week)</span>}
          </b>
        </div>
      </div>
    </div>
  );
}

function MoodChart() {
  const journal = useStore((s) => s.journal);
  const st = useMemo(() => journalStats(journal), [journal]);
  if (!st.mood30.some((v) => v != null)) return null;
  return (
    <section className="panel stack">
      <h3>Mood over the last 30 days</h3>
      <p className="help">1 = rough, 5 = great. Days with no entry stay empty.</p>
      <LineChart
        title="Mood over the last 30 days"
        labels={st.days30.map((d) => String(Number(d.slice(8))))}
        series={[{ name: 'Mood', color: 'var(--series-1)', values: st.mood30 }]}
        min={1}
        max={5}
        unit=""
        ticks={[1, 3, 5]}
        height={200}
      />
    </section>
  );
}

/* ======================= Page ======================= */
export function Journal() {
  const journal = useStore((s) => s.journal);
  const [date, setDate] = useState(today);
  const [, setDay] = useState(date);
  const [q, setQ] = useState('');
  const dayRef = useRef(date);
  const dateRef = useRef(date);
  dateRef.current = date;
  const editorTyping = useRef(false);

  // Move to the new day when the page comes back into view after midnight, if nothing was written yet.
  useEffect(() => {
    const checkDay = () => {
      if (document.visibilityState === 'hidden') return;
      const now = today();
      if (now === dayRef.current) return;
      const prevToday = dayRef.current;
      const d = dateRef.current;
      const typing = editorTyping.current;
      const next = nextJournalDate({ date: d, prevToday, now, entry: getState().journal[d], typing });
      dayRef.current = now;
      if (next !== d) {
        setDay(now);
        setDate(next);
      } else if (!typing) {
        setDay(now);
      }
    };
    window.addEventListener('focus', checkDay);
    document.addEventListener('visibilitychange', checkDay);
    return () => {
      window.removeEventListener('focus', checkDay);
      document.removeEventListener('visibilitychange', checkDay);
    };
  }, []);
  const list = useMemo(
    () =>
      Object.values(journal)
        .filter((e) => (e.text.trim() || e.mood) && (!q.trim() || `${e.text} ${e.corrected ?? ''}`.toLowerCase().includes(q.trim().toLowerCase())))
        .sort((a, b) => (a.date < b.date ? 1 : -1)),
    [journal, q],
  );
  const pick = (d: string) => {
    setDate(d);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const hasAny = Object.keys(journal).length > 0;

  return (
    <div className="stack-lg">
      <div className="page-head spread" style={{ alignItems: 'flex-end' }}>
        <div>
          <h1>Journal</h1>
          <p className="help">Write one paragraph a day in English: how you felt and how your day was. Nobody grades it.</p>
        </div>
        {/* It has its place before the first entry too. Without this, the first save moves the page under a click. */}
        <button className="btn sm" style={{ visibility: hasAny ? undefined : 'hidden' }} onClick={() => (downloadText(`english-daily-journal-${today()}.md`, journalMarkdown(getState().journal)), toast('Journal downloaded'))}>
          <Icon name="download" /> Download journal
        </button>
      </div>

      {date !== today() && (
        <div className="row">
          <button className="btn ghost sm" onClick={() => setDate(today())}>
            ‹ Back to today
          </button>
          <span className="hint">You can fill in past days if you forgot.</span>
        </div>
      )}
      <Editor key={date} date={date} typingRef={editorTyping} />

      <div className="two-col">
        <Calendar selected={date} onPick={pick} />
        <Insights />
      </div>
      <MoodChart />

      <section className="stack">
        <div className="spread">
          <h2>Entries</h2>
          <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your journal…" aria-label="Search your journal" style={{ maxWidth: 280 }} />
        </div>
        {list.length === 0 ? (
          <p className="muted">{q ? 'No entries match that search.' : 'Your entries will appear here. Write two minutes tonight and you will have your first one.'}</p>
        ) : (
          <div className="list">
            <AnimatePresence initial={false}>
              {list.map((e) => (
                <motion.button
                  key={e.date}
                  layout="position"
                  className="list-row"
                  onClick={() => pick(e.date)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ all: 'unset', cursor: 'pointer', display: 'grid', gridTemplateColumns: '130px 90px 1fr', gap: 14, alignItems: 'baseline', padding: '12px 4px', borderBottom: '1px solid var(--hairline)', background: e.date === date ? 'var(--lamp-soft)' : undefined, borderRadius: 6 }}
                  aria-label={`Open ${shortDate(e.date)}`}
                >
                  <span className="small muted">{shortDate(e.date)}</span>
                  <span className="badge">
                    <span className="dot" style={{ background: moodColor(e.mood) }} />
                    {moodWord(e.mood)}
                  </span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.text.trim().split(/(?<=[.!?])\s/)[0] || <span className="faint">Mood only</span>}</span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}

/* ======================= Today card ======================= */
/** Small card for the Today page. */
export function JournalTodayCard() {
  const entry = useStore((s) => s.journal[today()]);
  const early = new Date().getHours() < 17;
  const written = !!entry && (!!entry.text.trim() || !!entry.mood);
  return (
    <motion.div
      className="panel tight spread"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: written || !early ? 1 : 0.78, y: 0, transition: { duration: dur.slow, ease, delay: 0.5 } }}
      aria-label="Today's journal"
    >
      {written ? (
        <>
          <span className="row" style={{ gap: 10 }}>
            <span className="dot" style={{ background: moodColor(entry!.mood) }} />
            <span>
              Journal done for today <span className="muted">({moodWord(entry!.mood).toLowerCase()})</span>
            </span>
          </span>
          <button className="btn sm ghost" onClick={() => go('journal')}>
            <Icon name="pen" /> Edit
          </button>
        </>
      ) : (
        <>
          <span className={early ? 'muted' : undefined}>
            How was your day? Write today's journal <span className="faint">(2 min)</span>
          </span>
          <button className="btn sm" onClick={() => go('journal')}>
            <Icon name="pen" /> Write
          </button>
        </>
      )}
    </motion.div>
  );
}
