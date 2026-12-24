/** A text with *the words of the grammar* between asterisks. */
export function Marked({ text }: { text: string }) {
  return <>{text.split('*').map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}</>;
}
