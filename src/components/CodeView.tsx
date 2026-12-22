import type { CodeSample } from '../content';

/** The code that a lesson of the library talks about. */
export function CodeView({ sample }: { sample: CodeSample }) {
  return (
    <figure className="code-sample">
      <figcaption className="small muted">{sample.title}</figcaption>
      <pre tabIndex={0} aria-label={`Code: ${sample.title}`}><code>{sample.code}</code></pre>
    </figure>
  );
}
