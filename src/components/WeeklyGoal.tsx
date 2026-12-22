import { useState } from 'react';
import { addDays, setState, today, useStore } from '../lib/storage';
import { SESSIONS, WEEKS, weekOf } from '../content';
import { durationCheck, grammarChecks, weeklyGoals } from '../content/goals';

function resultLabel(attempt: { correct: boolean; hinted: boolean }) {
  if (attempt.correct) return attempt.hinted ? 'Done, with a hint' : 'Done, without a hint';
  return attempt.hinted ? 'Practice more · with a hint' : 'Practice more · without a hint';
}

function Exercise({ id, title, prompt, hint, criteria, choices }: {
  id: string; title: string; prompt: string; hint: string; criteria?: readonly string[]; choices?: readonly string[];
}) {
  const attempt = useStore((state) => state.goalAttempts?.[id]);
  const hinted = useStore((state) => !!state.goalHints?.[id]);
  const [check, setCheck] = useState(false);
  const [marked, setMarked] = useState<string[]>([]);
  const [selected, setSelected] = useState('');
  const save = (correct: boolean) => setState((state) => state.goalAttempts?.[id] ? state : ({
    ...state,
    goalAttempts: { ...state.goalAttempts, [id]: { day: today(), correct, hinted: !!state.goalHints?.[id] } },
  }));
  return (
    <section className="stack inset">
      <h3>{title}</h3>
      <p>{prompt}</p>
      {attempt ? (
        <p role="status" className={`feedback ${attempt.correct ? 'ok' : 'no'}`}>
          {resultLabel(attempt)}{choices && ` · Answer: ${choices[0]}`}
        </p>
      ) : (
        <>
          {hinted ? <p className="help">{hint}</p> : <button className="btn sm" onClick={() => setState((state) => ({ ...state, goalHints: { ...state.goalHints, [id]: true } }))}>Show hint</button>}
          {choices ? (
            <form className="stack" onSubmit={(event) => {
              event.preventDefault();
              if (selected) save(selected === choices[0]);
            }}>
              <div className="row">
                {[...choices].sort().map((choice) => (
                  <label className="row" key={choice}>
                    <input type="radio" name={id} checked={selected === choice} onChange={() => setSelected(choice)} /> {choice}
                  </label>
                ))}
              </div>
              <div><button className="btn primary sm" disabled={!selected}>Check</button></div>
            </form>
          ) : check ? (
            <>
              <div className="stack">
                {criteria?.map((criterion) => (
                  <label className="row" key={criterion}>
                    <input type="checkbox" checked={marked.includes(criterion)} onChange={(event) => {
                      setMarked(event.target.checked ? [...marked, criterion] : marked.filter((item) => item !== criterion));
                    }} />
                    {criterion}
                  </label>
                ))}
              </div>
              <button className="btn primary sm" onClick={() => save(marked.length === criteria?.length)}>Save my check</button>
            </>
          ) : (
            <>
              <p className="small muted">Answer out loud. Then check what you said.</p>
              <button className="btn primary sm" onClick={() => setCheck(true)}>Check my answer</button>
            </>
          )}
        </>
      )}
    </section>
  );
}

export function WeeklyGoal({ week }: { week: number }) {
  const goal = weeklyGoals[week - 1];
  const baseline = useStore((state) => state.goalAttempts?.[`goal:${week}:first`]);
  const [goalText, first, transfer, ...criteria] = goal;
  const due = baseline && addDays(baseline.day, 3);
  return (
    <details className="panel tight">
      <summary><strong>Week {week}</strong> · I can {goalText.charAt(0).toLowerCase() + goalText.slice(1)}</summary>
      <div className="stack" style={{ marginTop: 12 }}>
        <Exercise id={`goal:${week}:first`} title="First task" prompt={first} hint={WEEKS[week - 1].examples[0]} criteria={criteria} />
        {due && due <= today() ? (
          <Exercise id={`goal:${week}:transfer`} title="Second task" prompt={transfer} hint={WEEKS[week - 1].examples[1]} criteria={criteria} />
        ) : <p className="small muted">{due ? `The second task opens on ${due}.` : 'You can try a second task 3 days after you save the first one.'}</p>}
      </div>
    </details>
  );
}

export function PedagogyReview() {
  const records = useStore((state) => state.records);
  const attempts = useStore((state) => state.goalAttempts);
  const now = today();
  const grammarDays = new Map<string, string>();
  for (const record of Object.values(records)) {
    const stamp = record.part1FinishedAt ?? record.finishedAt;
    if (!stamp) continue;
    const date = today(new Date(stamp));
    for (const id of record.wrong ?? []) {
      const match = /^s(\d+)-[eg]/.exec(id);
      if (!match) continue;
      const session = SESSIONS[Number(match[1])];
      if (!session) continue;
      const week = session.grammarWeek ?? weekOf(session.n);
      if (!week) continue; // a lesson of the library with its own grammar
      const group = `grammar:${week}`;
      const exercise = session.gaps.find((item) => item.id === id) ?? session.errors.find((item) => item.id === id);
      const sentence = exercise ? exercise.before + ' ' + exercise.after : '';
      const ids = week === 3 && /\b(?:since|for)\b/i.test(sentence) ? [group, 'grammar:duration'] : [group];
      for (const key of ids) {
        if (!grammarDays.has(key) || date < grammarDays.get(key)!) grammarDays.set(key, date);
      }
    }
  }
  const dueGrammar = [...grammarDays].filter(([, date]) => addDays(date, 3) <= now);
  const dueWeeks = weeklyGoals.flatMap((_, index) => {
    const week = index + 1;
    const first = attempts?.[`goal:${week}:first`];
    return first && addDays(first.day, 3) <= now  ? [week] : [];
  });
  return (
    <div className="stack">
      <h2>Practice with a new task</h2>
      {dueWeeks.map((week) => {
        const result = attempts?.[`goal:${week}:transfer`];
        return result
          ? <p key={week} className="small muted">Week {week} · Second task · {resultLabel(result)}</p>
          : <WeeklyGoal key={week} week={week} />;
      })}
      {dueGrammar.map(([id]) => {
        const week = Number(id.split(':')[1]);
        const [prompt, correct, other, hint] = id === 'grammar:duration' ? durationCheck : grammarChecks[week - 1];
        return <Exercise key={id} id={id} title={id === 'grammar:duration' ? 'Since or for' : `Week ${week} review · ${WEEKS[week - 1].grammar}`} prompt={prompt} hint={hint} choices={[correct, other]} />;
      })}
      {!dueWeeks.length && !dueGrammar.length && <p className="small muted">New tasks will show here when they are ready.</p>}
    </div>
  );
}
