import type { CSSProperties } from 'react';

/** At least this many items in a row, so the band is always wider than the screen. */
const MIN_ITEMS = 6;

/**
 * A scrolling band of short facts, hearts between them, tilted `angle` degrees. The row is
 * repeated so the loop is seamless, so the tape is hidden from screen readers: the same facts
 * must be on the screen elsewhere. Nothing is drawn when there are no items.
 */
export function Tape({
  items,
  tone,
  angle,
}: {
  items: { id: string; text: string }[];
  tone: 'black' | 'white';
  angle: number;
}) {
  if (items.length === 0) return null;
  let row = items;
  while (row.length < MIN_ITEMS) row = row.concat(items);
  const half = (copy: number) =>
    row.flatMap((item, i) => [
      <span key={`${copy}-${i}-${item.id}`}>{item.text}</span>,
      <i key={`${copy}-${i}-${item.id}-heart`} />,
    ]);
  return (
    <div
      className={`dp-tape dp-tape-${tone}`}
      style={{ '--dp-tilt': `${angle}deg` } as CSSProperties}
      aria-hidden="true"
    >
      <div className="dp-tape-track">
        {half(0)}
        {half(1)}
      </div>
    </div>
  );
}
