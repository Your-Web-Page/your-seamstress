/** Opaque facts strip component used in hero and inner-page headers. */
import type { EditableAttributes } from '@your-web-page/yourweb-core/visual-editor';

/** A single fact item displayed in the strip. */
export interface Fact {
  id?: string;
  text: string;
}

/** Props for the {@link FactStrip} component. */
interface FactStripProps {
  facts?: Fact[] | null;
  className?: string;
  /** Preview-only click-to-edit attributes for the whole list. */
  attributes?: EditableAttributes;
}

/** Opaque facts band shared by the home hero and every inner-page header. */
export function FactStrip({ facts, className = '', attributes }: FactStripProps) {
  if (!facts?.length) return null;

  const columns =
    facts.length >= 4
      ? 'sm:grid-cols-2 lg:grid-cols-4'
      : facts.length === 3
        ? 'sm:grid-cols-3'
        : 'sm:grid-cols-2';

  return (
    <div
      {...attributes}
      className={`grid gap-px overflow-hidden rounded-xl border border-border bg-border font-mono text-label font-semibold uppercase leading-5 tracking-[0.08em] shadow-xs ${columns} ${className}`.trim()}
    >
      {facts.map((fact) => (
        <p
          className="m-0 break-words bg-card px-4 py-3 text-foreground sm:px-5"
          key={fact.id || fact.text}
        >
          {fact.text}
        </p>
      ))}
    </div>
  );
}
