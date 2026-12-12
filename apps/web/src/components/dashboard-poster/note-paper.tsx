import type { CSSProperties } from 'react';

/**
 * A supporter's note on paper with a binder clip, tilted `tilt` degrees. The signature line
 * shows only when there is a name to sign with.
 */
export function NotePaper({
  name,
  text,
  tilt,
}: {
  name: string | null;
  text: string;
  tilt: number;
}) {
  return (
    <figure
      className="dp-paper dp-note"
      style={{ '--r': `${tilt}deg` } as CSSProperties}
    >
      <q>{text}</q>
      {name !== null ? <small>— {name}</small> : null}
    </figure>
  );
}
