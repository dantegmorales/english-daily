import type { GrammarNote } from '../content/types';
import { GrammarVisual } from './GrammarVisual';
import { Marked } from './Marked';

export { Marked };

/** The explanation of a point of grammar: what it is for, its forms, examples, how it is in Spanish, and the typical mistake. */
export function GrammarExplanation({ note }: { note: GrammarNote }) {
  const { tip, forms, table, signals, examples, pairs, watchOut, visuals } = note;
  return (
    <div className="stack grammar-note">
      {visuals?.map((visual) => <GrammarVisual key={visual.title} visual={visual} />)}
      <p><Marked text={tip} /></p>
      {forms && (
        <div className="table-scroll">
          <table className="data">
            <thead><tr><th>Tense</th><th>+</th><th>−</th><th>?</th></tr></thead>
            <tbody>
              {forms.map((form) => (
                <tr key={form.name}><td className="muted">{form.name}</td><td>{form.yes}</td><td>{form.no}</td><td>{form.question}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {table && (
        <table className="data stacks">
          <thead><tr>{table.head.map((name) => <th key={name}>{name}</th>)}</tr></thead>
          <tbody>
            {/* On a phone the head is hidden and each row is a block: the name of the column goes before each cell. */}
            {table.rows.map((row) => <tr key={row.join()}>{row.map((cell, i) => <td key={i} data-label={i > 0 ? table.head[i] : undefined}><Marked text={cell} /></td>)}</tr>)}
          </tbody>
        </table>
      )}
      {signals && <p className="small"><span className="muted">Words that often go with it:</span> {signals}</p>}
      <div className="stack" style={{ gap: 4 }}>
        {examples.map((x) => (
          <p key={x} className="ex"><Marked text={x} /></p>
        ))}
      </div>
      {pairs && (
        <table className="data stacks">
          <thead><tr><th>In Spanish</th><th>In English</th></tr></thead>
          <tbody>
            {pairs.map((pair) => <tr key={pair.en}><td className="muted" lang="es">{pair.es}</td><td><Marked text={pair.en} /></td></tr>)}
          </tbody>
        </table>
      )}
      <p className="watch"><Marked text={watchOut} /></p>
    </div>
  );
}
