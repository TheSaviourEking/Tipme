import type { ReactNode } from 'react';

/**
 * A fact stated flat: label small above, value big, change small below. Stamps alternate black
 * and white in their row. `change.tone` is 'up', 'down' or '' (no colour).
 */
export function Stamp({
  label,
  value,
  change,
}: {
  label: string;
  value: ReactNode;
  change?: { text: string; tone: string };
}) {
  return (
    <div className="dp-stamp">
      <span>{label}</span>
      <b className="dp-num">{value}</b>
      {change ? (
        <small className={change.tone ? `dp-${change.tone}` : undefined}>
          {change.text}
        </small>
      ) : null}
    </div>
  );
}
