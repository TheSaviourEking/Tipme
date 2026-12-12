import type { DashboardSummary } from '@tipme/contracts';
import { formatNaira as naira } from './demo-amount.ts';

/** What the poster Home shows, from the first matching rule in posterHomeState(). */
export type PosterHomeState =
  'loading' | 'failed' | 'new' | 'empty' | 'no_bank' | 'check' | 'ready';

/** Where the person's "hide my balance" choice is kept in this browser. */
export const HIDE_BALANCE_KEY = 'tm-hide-balance';

/** The amounts that make up the balance Home shows. */
export type ShownBalance = Pick<
  DashboardSummary,
  'availableMinor' | 'keptMinor' | 'onItsWayMinor'
>;

/**
 * The balance Home shows, as today's Home does: available, plus what TipMe keeps for a You collect
 * recipient and what is on its way to them. Kept and on its way are "0" for everyone else. Only
 * part of it may be withdrawable now (withdrawableNow), which decides the hold, not this.
 */
export function shownBalanceMinor(summary: ShownBalance): string {
  return (
    BigInt(summary.availableMinor) +
    BigInt(summary.keptMinor) +
    BigInt(summary.onItsWayMinor)
  ).toString();
}

export function posterHomeState(input: {
  summary: ShownBalance | null;
  failed: boolean;
  tipCount: number | null;
  hasBank: boolean;
  needsCheck: boolean;
  withdrawable: bigint;
}): PosterHomeState {
  if (input.failed) return 'failed';
  if (!input.summary) return 'loading';
  if (input.tipCount === 0) return 'new';
  if (input.needsCheck) return 'check';
  if (!input.hasBank) return 'no_bank';
  // Empty only when nothing at all is shown: money TipMe holds for them is never "empty".
  if (shownBalanceMinor(input.summary) === '0') return 'empty';
  return 'ready';
}

/** The hold-to-withdraw control is live only when ready and something can go now. */
export function canHold(state: PosterHomeState, withdrawable: bigint): boolean {
  return state === 'ready' && withdrawable > BigInt(0);
}

const lagosHour = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Lagos',
  hour: 'numeric',
  hourCycle: 'h23',
});

export function greeting(firstName: string, now: Date): string {
  const hour = Number(lagosHour.format(now));
  const part = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
  return `Good ${part}, ${firstName}.`;
}

function percent(bps: number): string {
  const value = 100 - bps / 100;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** The chip under the greeting: what the person keeps of a tip. Null (no chip) without rates. */
export function keepLine(
  plan: 'free' | 'pro',
  rates: { freeBps: number; proBps: number } | null,
): string | null {
  if (!rates) return null;
  if (plan === 'pro')
    return `TipMe Pro · You keep ${percent(rates.proBps)}% of every tip`;
  return `You keep ${percent(rates.freeBps)}% of every tip`;
}

export function todaySentence(
  state: PosterHomeState,
  todayMinor: string,
): { text: string; highlight: string | null } {
  if (state === 'new')
    return {
      text: 'Share your link. Your first tip lands right here.',
      highlight: 'first tip',
    };
  if (state === 'empty')
    return { text: 'Your balance is empty.', highlight: null };
  if (BigInt(todayMinor) > BigInt(0)) {
    const amount = naira(todayMinor);
    return { text: `${amount} came in today.`, highlight: amount };
  }
  return {
    text: 'Nothing yet today. Share your link to change that.',
    highlight: 'Share your link',
  };
}

export function pendingLine(confirmingMinor: string): string | null {
  if (BigInt(confirmingMinor) <= BigInt(0)) return null;
  return `${naira(confirmingMinor)} being checked. It joins your balance once it clears.`;
}
