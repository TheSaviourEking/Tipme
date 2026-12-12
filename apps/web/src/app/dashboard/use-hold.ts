'use client';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';

/** How long the balance is held to go to Withdraw (plan 2026-12-12-dashboard-poster-home). */
export const HOLD_MS = 900;

/** How far a hold that started at `startedAt` has filled by `now`, from 0 to 1. */
export function holdProgress(
  startedAt: number,
  now: number,
  ms = HOLD_MS,
): number {
  if (now <= startedAt) return 0;
  return Math.min(1, (now - startedAt) / ms);
}

/** How far the pointer may move before a hold becomes a scroll or a drag and is dropped. */
export const HOLD_SLOP_PX = 10;

/** Whether a pointer that went down at `from` and is now at `to` has moved off the hold. */
export function movedOffHold(
  from: { x: number; y: number },
  to: { x: number; y: number },
  slop = HOLD_SLOP_PX,
): boolean {
  return Math.hypot(to.x - from.x, to.y - from.y) > slop;
}

/**
 * Press and hold an element for 0.9 s to call `onDone`. Letting go, or the pointer leaving, before
 * then cancels it, and so does moving it more than 10 px (the page scrolling fires pointercancel,
 * since the element lets the page pan up and down). Enter or Space calls `onDone` at once. The fill is written to the element's
 * `--h` (0 to 1) each frame, so the page doesn't re-render while it fills; `holding` is true while
 * a hold is under way. Nothing happens while `enabled` is false.
 */
export function useHold(onDone: () => void, enabled: boolean) {
  const target = useRef<HTMLElement | null>(null);
  const frame = useRef(0);
  const done = useRef(onDone);
  const allowed = useRef(enabled);
  const downAt = useRef({ x: 0, y: 0 });
  const [holding, setHolding] = useState(false);
  useEffect(() => {
    done.current = onDone;
    allowed.current = enabled;
  });

  const paint = (value: number) =>
    target.current?.style.setProperty('--h', String(value));

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    target.current?.style.setProperty('--h', '0');
    setHolding(false);
  }, []);

  // A hold under way stops when the page goes.
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const attach = useCallback((node: HTMLElement | null) => {
    target.current = node;
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!enabled || event.button !== 0 || frame.current) return;
    event.preventDefault();
    downAt.current = { x: event.clientX, y: event.clientY };
    setHolding(true);
    const startedAt = performance.now();
    const tick = (now: number) => {
      // Holding stopped being allowed mid-hold (the quote changed): the hold is dropped.
      if (!allowed.current) {
        stop();
        return;
      }
      const progress = holdProgress(startedAt, now);
      paint(progress);
      if (progress >= 1) {
        stop();
        done.current();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!frame.current) return;
    if (movedOffHold(downAt.current, { x: event.clientX, y: event.clientY }))
      stop();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!enabled || event.repeat) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    done.current();
  };

  return {
    attach,
    holding: enabled && holding,
    handlers: enabled
      ? {
          onPointerDown,
          onPointerMove,
          onPointerUp: stop,
          onPointerLeave: stop,
          onPointerCancel: stop,
          onKeyDown,
          // A long press must not open the phone's menu over the number.
          onContextMenu: (event: { preventDefault: () => void }) =>
            event.preventDefault(),
        }
      : {},
  };
}
