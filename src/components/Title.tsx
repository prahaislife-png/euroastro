/** Renders a heading in which *starred* words are set in italic gold. */
export function Title({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/);
  return <>{parts.map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}</>;
}

/** The same heading as plain text, for page titles and labels. */
export const plainTitle = (text: string) => text.replace(/\*/g, "");
