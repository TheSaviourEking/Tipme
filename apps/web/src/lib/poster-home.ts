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

type HomeSummary = ShownBalance & Pick<DashboardSummary, 'confirmingMinor'>;

/**
 * What the balance's story is from the summary and activity alone, before the withdrawal quote
 * answers: so the number, its notes, the sentence and the stamps show at once, and only the pills
 * and the hold wait for the quote. "New" is today's Home's first day: no activity at all and
 * nothing shown or being checked. It never counts tips in the activity, which is only the newest 10
 * rows of tips and withdrawals mixed (ten withdrawals since the last tip would read as new).
 */
export function posterCopyState(input: {
  summary: HomeSummary | null;
  /** Rows in /v1/me/activity; null while not read. */
  activityCount: number | null;
}): 'loading' | 'new' | 'empty' | 'ready' {
  if (!input.summary || input.activityCount === null) return 'loading';
  const shown = shownBalanceMinor(input.summary);
  if (
    input.activityCount === 0 &&
    shown === '0' &&
    BigInt(input.summary.confirmingMinor) === BigInt(0)
  )
    return 'new';
  // Empty only when nothing at all is shown: money TipMe holds for them is never "empty".
  return shown === '0' ? 'empty' : 'ready';
}

/** The first matching rule wins. Everything but 'failed' waits for the withdrawal quote. */
export function posterHomeState(input: {
  summary: HomeSummary | null;
  failed: boolean;
  /** Rows in /v1/me/activity; null while not read. */
  activityCount: number | null;
  hasBank: boolean;
  needsCheck: boolean;
  /** The withdrawal quote answered or failed. Until then, whether a bank is saved isn't known. */
  quoteSettled: boolean;
  withdrawable: bigint;
}): PosterHomeState {
  if (input.failed) return 'failed';
  if (!input.summary || !input.quoteSettled) return 'loading';
  const story = posterCopyState(input);
  if (story === 'new') return 'new';
  if (input.needsCheck) return 'check';
  if (!input.hasBank) return 'no_bank';
  return story === 'empty' ? 'empty' : 'ready';
}

/**
 * Home's read of the latest notes: `read` with what can be shown (none when the person has no
 * notes), `unshown` when they have notes but none could be shown (hidden or unreadable), or `failed`.
 */
export type LatestNotesRead<Note = unknown> =
  { state: 'read'; notes: Note[] } | { state: 'unshown' } | { state: 'failed' };

/**
 * What the notes pile shows. The "Your first note will land here." placeholder only for a new
 * account or a person the read showed has no notes: never after a failed read, which would tell
 * someone with notes that they have none.
 */
export function notesPile(
  state: PosterHomeState,
  read: LatestNotesRead | null,
): 'notes' | 'placeholder' | 'nothing' {
  if (read?.state === 'read' && read.notes.length > 0) return 'notes';
  if (state === 'new' || read?.state === 'read') return 'placeholder';
  return 'nothing';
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

/** 100% less `bps`, to two decimals with trailing zeros trimmed: exact, so it never overstates. */
function percent(bps: number): string {
  const keep = 10000 - Math.round(bps);
  const whole = Math.floor(keep / 100);
  const cents = String(keep % 100)
    .padStart(2, '0')
    .replace(/0+$/, '');
  return cents ? `${whole}.${cents}` : String(whole);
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

/**
 * The chip above the greeting: an offline page first. While TipMe covers the fee on new tips the
 * "You keep N%" line isn't true, so there is no chip (the fee-waiver slip says what is).
 */
export function chipLine(input: {
  offline: boolean;
  waiverOn: boolean;
  keep: string | null;
}): string | null {
  if (input.offline) return 'Your page is offline';
  if (input.waiverOn) return null;
  return input.keep;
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
