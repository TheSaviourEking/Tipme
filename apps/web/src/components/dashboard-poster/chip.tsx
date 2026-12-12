import type { ReactNode } from 'react';

/** A black pill label with a four-point star: the line above a poster's greeting. */
export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="dp-chip">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"
        />
      </svg>
      {children}
    </span>
  );
}
