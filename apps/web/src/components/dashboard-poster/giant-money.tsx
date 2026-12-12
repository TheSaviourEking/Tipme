'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { formatNaira } from '@/lib/demo-amount';
import { giantMoneyEm } from '@/lib/giant-money-fit';

/** MOTION.md §1: giant numbers count up in 900 ms, cubic ease-out. */
const COUNT_MS = 900;

/** `formatNaira` split so the ₦ sign can be styled apart from the digits. */
function nairaParts(minor: bigint): { minus: string; digits: string } {
  const text = formatNaira(minor);
  const at = text.indexOf('₦');
  return { minus: text.slice(0, at), digits: text.slice(at + 1) };
}

/**
 * A giant amount of naira: the ₦ sign and the grouped digits, tabular and on one line.
 * `minor` is minor units as the API's decimal string. With `countUp`, the digits count up to the
 * value when it first shows and whenever it rises; never down, never for a value that hasn't
 * changed, and never with reduced motion (the final value shows at once). The rendered text is
 * always the final value, so a server render, no JavaScript or a cancelled count shows the truth.
 * A long amount shrinks to fit its row (--dp-fit, its width in em), so no digit is ever cut off.
 * `hidden` blurs the amount and tells screen readers it is hidden.
 */
export function GiantMoney({
  minor,
  hidden = false,
  countUp = false,
}: {
  minor: string;
  hidden?: boolean;
  countUp?: boolean;
}) {
  const target = BigInt(minor);
  const { minus, digits } = nairaParts(target);
  const digitsRef = useRef<HTMLSpanElement>(null);
  /** The value last shown in full; null before the first one. */
  const shownRef = useRef<bigint | null>(null);

  // A layout effect, so the count's first frame replaces the final value before it is painted.
  // The count writes the text node's value only, so React's node stays in place. React rewrites
  // the text only when the value changes, so the final value is put back here whenever no count
  // runs (a count cut short by a change of countUp would otherwise leave a midway number).
  useLayoutEffect(() => {
    const from = shownRef.current ?? BigInt(0);
    shownRef.current = target;
    const node = digitsRef.current?.firstChild;
    if (!node) return;
    const final = nairaParts(target).digits;
    if (
      !countUp ||
      target <= from ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      node.nodeValue = final;
      return;
    }

    const start = Number(from);
    const span = Number(target - from);
    const t0 = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / COUNT_MS);
      if (k >= 1) {
        node.nodeValue = final;
        return;
      }
      const eased = 1 - Math.pow(1 - k, 3);
      // Whole naira while counting, so the kobo don't flicker, rounded down so the count never
      // passes the value and never dips under where it started.
      const value = Math.max(
        start,
        Math.floor((start + span * eased) / 100) * 100,
      );
      node.nodeValue = nairaParts(BigInt(value)).digits;
      frame = requestAnimationFrame(step);
    };
    step(t0);
    return () => cancelAnimationFrame(frame);
  }, [target, countUp]);

  return (
    <div
      className={`dp-giant dp-num${hidden ? ' dp-hidden' : ''}`}
      style={{ '--dp-fit': giantMoneyEm(formatNaira(target)) } as CSSProperties}
    >
      {hidden ? <span className="dp-sr">Amount hidden</span> : null}
      <span className="dp-amt" aria-hidden={hidden || undefined}>
        {minus}
        <span className="dp-cur">₦</span>
        <span ref={digitsRef}>{digits}</span>
      </span>
    </div>
  );
}
