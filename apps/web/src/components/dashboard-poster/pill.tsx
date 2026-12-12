import Link from 'next/link';
import type { ReactNode } from 'react';

export type PosterPillTone = 'white' | 'black' | 'outline';

/** A poster action: white first, black second, outlined third. A link when it has an href. */
export function Pill({
  tone,
  href,
  onClick,
  children,
}: {
  tone: PosterPillTone;
  href?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const className = `dp-pill dp-pill-${tone}`;
  if (href !== undefined)
    return (
      <Link href={href} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  return (
    <button type="button" className={className} onClick={onClick}>
      {children}
    </button>
  );
}
