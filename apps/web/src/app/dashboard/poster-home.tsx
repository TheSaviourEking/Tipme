'use client';
import '@/components/dashboard-poster/dashboard-poster.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ActivityRow, DashboardSummary } from '@tipme/contracts';
import { COLLECT_HELD_NOTE } from '@tipme/contracts/copy';
import { Skeleton, Slip } from '@tipme/ui';
import { useRecipient } from '@/components/account/recipient-context';
import { ActivityList } from '@/components/dashboard/activity-list';
import {
  CollectHeldNotes,
  useCollectStatus,
  withAmount,
} from '@/components/dashboard/collect-status';
import { LoadFailed } from '@/components/dashboard/load-failed';
import { Moments } from '@/components/dashboard/moments';
import { RecapTeaser } from '@/components/dashboard/recap-teaser';
import { TrendChart } from '@/components/dashboard/trend-chart';
import { usePanel } from '@/components/dashboard/use-panel';
import { useWithdrawalQuote } from '@/components/dashboard/use-withdrawal-quote';
import { useLatestNotes } from '@/components/dashboard/week-notes';
import {
  Chip,
  GiantMoney,
  NotePaper,
  Pill,
  Stamp,
  Tape,
} from '@/components/dashboard-poster';
import { useWithdrawalInFlight } from '@/components/live/live-provider';
import { useArrivals } from '@/components/live/use-live-merge';
import { recipientReturned, track } from '@/lib/analytics';
import { formatNaira } from '@/lib/demo-amount';
import { change } from '@/lib/money';
import { homeReminders } from '@/lib/owner-attention';
import {
  canHold,
  greeting,
  HIDE_BALANCE_KEY,
  keepLine,
  notesPile,
  pendingLine,
  posterHomeState,
  shownBalanceMinor,
  todaySentence,
} from '@/lib/poster-home';
import { withdrawalInFlight } from '@/lib/quote-merge';
import { usePlanFees } from '@/lib/use-plan-fees';
import { withdrawableNow, withdrawState } from '@/lib/withdraw-state';
import { useHold } from './use-hold';

const WITHDRAW = '/dashboard/withdraw';
const BANK_SETTINGS = '/dashboard/settings#get-paid';
/** The tilt of each note in the pile, top to bottom (COMPONENTS.md §3). */
const NOTE_TILTS = [-3, 2, -1];

/** Minor units as the API sends them: a whole number, maybe negative. */
const isMinor = (value: unknown): value is string =>
  typeof value === 'string' && /^-?\d+$/.test(value);

/**
 * The amounts Home turns into numbers. One that isn't a whole number of kobo would throw, so the
 * summary is then treated as a failed read rather than crashing Home or showing a wrong ₦0.
 */
const summaryReadable = (summary: DashboardSummary) =>
  [
    summary.availableMinor,
    summary.confirmingMinor,
    summary.keptMinor,
    summary.onItsWayMinor,
    summary.refundHeldMinor,
    summary.today,
    summary.yesterday,
    summary.thisWeek,
    summary.lastWeek,
  ].every(isMinor);

/** The eye's choice, kept in this browser under HIDE_BALANCE_KEY ('1' when hidden). */
const hideListeners = new Set<() => void>();
function subscribeHidden(listener: () => void) {
  hideListeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    hideListeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}
function readHidden(): boolean {
  try {
    return localStorage.getItem(HIDE_BALANCE_KEY) === '1';
  } catch {
    return false;
  }
}
function writeHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.setItem(HIDE_BALANCE_KEY, '1');
    else localStorage.removeItem(HIDE_BALANCE_KEY);
  } catch {
    // Storage refused (private mode): the choice lasts until the page is left.
  }
  hideListeners.forEach((listener) => listener());
}

function EyeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {hidden ? <path d="M3 3l18 18" /> : null}
    </svg>
  );
}

/** The sentence under the number, with its one highlighted word or words. */
function Sentence({
  text,
  highlight,
}: {
  text: string;
  highlight: string | null;
}) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (!highlight || at === -1) return <p className="dp-say dp-rl">{text}</p>;
  return (
    <p className="dp-say dp-rl">
      {text.slice(0, at)}
      <em>{highlight}</em>
      {text.slice(at + highlight.length)}
    </p>
  );
}

/**
 * The dashboard Home in the poster style (plan 2026-12-12-dashboard-poster-home, SCREENS.md §1),
 * without the 3D stage. It reads the same panels as today's Home (home-view.tsx), and the hold on
 * the balance only opens Withdraw: it never sends money.
 */
export default function PosterHome() {
  const { profile, attention } = useRecipient();
  const router = useRouter();
  const balance = usePanel<DashboardSummary>('/v1/me/dashboard', {
    live: ['tips.changed', 'withdrawals.changed'],
  });
  const quote = useWithdrawalQuote(['withdrawals.changed']);
  const recent = usePanel<ActivityRow[]>('/v1/me/activity', {
    live: ['tips.changed', 'withdrawals.changed'],
  });
  useWithdrawalInFlight(() =>
    withdrawalInFlight(recent.data?.filter((row) => row.kind === 'withdrawal')),
  );
  const activity = recent.data;
  const { arriving, highlighted } = useArrivals(activity);
  const { collect } = useCollectStatus();
  const fees = usePlanFees();
  const notes = useLatestNotes(NOTE_TILTS.length);
  const hidden = useSyncExternalStore(subscribeHidden, readHidden, () => false);
  const [openedAt] = useState(() => new Date());
  const [shared, setShared] = useState('');
  const firstName = profile.displayName.split(/\s+/)[0] ?? profile.displayName;

  // A recipient coming back counts once per Lagos day per browser, with no handle or id.
  useEffect(recipientReturned, []);

  const readable = balance.data ? summaryReadable(balance.data) : true;
  // Home waits for both reads, so a new account never flashes the stamps of a returning one.
  const summary = readable && activity ? balance.data : null;
  const failed =
    balance.error === 'load' || recent.error === 'load' || !readable;

  // The same inputs today's Home and Withdraw give, so the three never disagree.
  const quoteNow = quote.data && !quote.error ? quote.data : null;
  const withdrawalsAvailable = summary?.withdrawalsAvailable ?? false;
  const withdraw = withdrawState({
    withdrawalsAvailable,
    quote: quoteNow,
    needsCheck: quote.needsCheck,
  });
  const withdrawable =
    summary && quoteNow
      ? withdrawableNow({
          availableMinor: summary.availableMinor,
          withdrawalsAvailable,
          quote: quoteNow,
          needsCheck: quote.needsCheck,
        })
      : BigInt(0);
  const state = posterHomeState({
    summary,
    failed,
    tipCount: activity
      ? activity.filter((row) => row.kind === 'tip').length
      : null,
    hasBank: withdraw.kind !== 'no_destination',
    needsCheck: withdraw.kind === 'needs_check',
    // As today's Home decides its Withdraw button: only once the quote answered or failed.
    quoteSettled:
      quote.data !== null || quote.error !== null || quote.needsCheck,
    withdrawable,
  });
  // The poster's figures and actions wait for the state, so no pill flashes one way then another.
  const shown = state === 'loading' ? null : summary;
  const holdable = canHold(state, withdrawable);
  const { attach, holding, handlers } = useHold(
    () => router.push(WITHDRAW),
    holdable,
  );

  if (state === 'failed')
    return (
      <LoadFailed
        title="We couldn’t load your dashboard"
        onRetry={() => Promise.all([balance.reload(), recent.reload()])}
      />
    );

  const share = async () => {
    const url = `${location.origin}/@${profile.handle}`;
    track('recipient_shared_link', { surface: 'dashboard' });
    try {
      if (navigator.share)
        await navigator.share({ title: `Tip ${firstName} on TipMe`, url });
      else {
        await navigator.clipboard.writeText(url);
        setShared('Link copied');
      }
    } catch {
      // The supporter closed the share sheet.
    }
  };

  const offline = attention?.find((item) => item.id === 'page_offline');
  const rates =
    fees.state === 'read'
      ? {
          freeBps: Math.round(fees.fees.freePercent * 100),
          proBps: Math.round(fees.fees.proPercent * 100),
        }
      : null;
  const chip = offline
    ? 'Your page is offline'
    : keepLine(profile.plan ?? 'free', rates);
  const isNew = state === 'new';
  const pending = shown ? pendingLine(shown.confirmingMinor) : null;
  const sentence = shown ? todaySentence(state, shown.today) : null;
  const pile = notesPile(state, notes);
  const reminders = homeReminders(attention);
  const tips = (activity ?? [])
    .filter(
      (row) =>
        row.kind === 'tip' && row.state === 'paid' && isMinor(row.amountMinor),
    )
    .slice(0, 12)
    .map((row) => ({
      id: row.id,
      text: `${formatNaira(row.amountMinor)} from ${row.supporterLabel ?? 'Someone'}`,
    }));

  const sharePill = (tone: 'white' | 'black') => (
    <Pill tone={tone} onClick={() => void share()}>
      Share link
    </Pill>
  );
  const offlinePill = offline && (
    <Pill
      tone={isNew ? 'white' : 'black'}
      href={offline.action?.href ?? '/dashboard/settings#page'}
    >
      Put my page back online
    </Pill>
  );
  const pills = isNew ? (
    (offlinePill ?? sharePill('white'))
  ) : (
    <>
      {state === 'no_bank' ? (
        <Pill tone="white" href={withdraw.notice.href ?? BANK_SETTINGS}>
          Add a bank account to withdraw
        </Pill>
      ) : (
        <Pill tone="white" href={WITHDRAW}>
          Withdraw
        </Pill>
      )}
      {offlinePill || sharePill('black')}
      <Pill tone="outline" href="/dashboard/qr">
        Show QR
      </Pill>
    </>
  );
  const stampChange = (current: string, previous: string, versus: string) => {
    const delta = change(current, previous);
    return {
      text: `${delta.text} ${versus}`,
      tone: delta.tone === 'flat' ? '' : delta.tone,
    };
  };

  return (
    <>
      <div className="dp">
        <section className="dp-loud" aria-labelledby="dp-greeting">
          <div className="dp-top">
            {chip && (
              <div className="dp-row dp-rl">
                <Chip>{chip}</Chip>
              </div>
            )}
            <h1 id="dp-greeting" className="dp-hi dp-rl">
              {greeting(firstName, openedAt)}
            </h1>
          </div>
          <div className="dp-bal dp-rl">
            <div className="dp-bal-label">
              <span>Your balance</span>
              <button
                type="button"
                className="dp-eye"
                aria-label="Hide balance"
                aria-pressed={hidden}
                onClick={() => writeHidden(!hidden)}
              >
                <EyeIcon hidden={hidden} />
              </button>
              {holdable && (
                <span className="dp-holdtip">Hold the number to withdraw</span>
              )}
            </div>
            {shown ? (
              // One element whatever the state, so the number never mounts (and counts up) twice.
              <div
                ref={attach}
                className={
                  holdable ? `dp-hold${holding ? ' dp-on' : ''}` : undefined
                }
                role={holdable ? 'button' : undefined}
                tabIndex={holdable ? 0 : undefined}
                aria-label={
                  holdable
                    ? 'Withdraw: hold for a moment, or press Enter'
                    : undefined
                }
                data-testid="balance"
                {...handlers}
              >
                <GiantMoney
                  minor={shownBalanceMinor(shown)}
                  hidden={hidden}
                  countUp
                />
              </div>
            ) : (
              <Skeleton label="Loading your numbers" />
            )}
            {pending && <p className="dp-pend">{pending}</p>}
            {shown && collect && (
              // The refund-held part is not in the balance, so it is said on its own below (R5-M2).
              <CollectHeldNotes
                summary={shown}
                className="dp-pend"
                refundHeld={false}
              />
            )}
            {/* What the quote allows now, as today's Home says it (withdrawableNow). */}
            {shown && withdrawable > BigInt(0) && (
              <p className="dp-pend" data-testid="ready">
                Ready to withdraw {formatNaira(withdrawable)}
              </p>
            )}
            {shown && shown.refundHeldMinor !== '0' && (
              <p className="dp-pend" data-testid="refund-held-note">
                {withAmount(
                  COLLECT_HELD_NOTE.refundHeld,
                  shown.refundHeldMinor,
                )}
              </p>
            )}
          </div>
          {shown && sentence && (
            <div className="dp-copy">
              <Sentence text={sentence.text} highlight={sentence.highlight} />
              <nav className="dp-acts dp-rl" aria-label="Actions">
                {pills}
              </nav>
              <p role="status" className="dp-holdtip">
                {shared}
              </p>
              {!isNew && (
                <div className="dp-stamps dp-rv">
                  <Stamp
                    label="Today"
                    value={formatNaira(shown.today)}
                    change={stampChange(
                      shown.today,
                      shown.yesterday,
                      'vs yesterday',
                    )}
                  />
                  <Stamp
                    label="This week"
                    value={formatNaira(shown.thisWeek)}
                    change={stampChange(
                      shown.thisWeek,
                      shown.lastWeek,
                      'vs last week',
                    )}
                  />
                </div>
              )}
            </div>
          )}
          {shown && pile !== 'nothing' && (
            <div className="dp-pile dp-rv" role="group" aria-label="Notes">
              {pile === 'notes' && notes?.state === 'read' ? (
                notes.notes.map((note, i) => (
                  <NotePaper
                    key={note.tipId}
                    name={note.who}
                    text={note.note}
                    tilt={NOTE_TILTS[i] ?? 0}
                  />
                ))
              ) : (
                <NotePaper
                  name={null}
                  text="Your first note will land here."
                  tilt={NOTE_TILTS[0] ?? 0}
                />
              )}
            </div>
          )}
        </section>
        <Tape items={tips} tone="black" angle={-2.2} />
        <Tape items={tips} tone="white" angle={2.2} />
        {(state === 'check' || reminders.length > 0) && (
          <section
            className="owner-attention owner-attention--home"
            aria-label="Reminders"
          >
            {state === 'check' && (
              // Withdraw's own notice and action for it: re-read the full quote ("Check again").
              <Slip
                tone="neutral"
                title={withdraw.notice.title}
                data-testid="withdraw-check"
              >
                {withdraw.notice.body}{' '}
                <Pill tone="black" onClick={() => void quote.reload()}>
                  Check again
                </Pill>
              </Slip>
            )}
            {reminders.map((item) => (
              <Slip key={item.id} tone="neutral" title={item.title}>
                {item.body}
                {item.action && (
                  <>
                    {' '}
                    <Link
                      className="tm-button tm-button--primary owner-attention__action"
                      href={item.action.href}
                    >
                      {item.action.label}
                    </Link>
                  </>
                )}
              </Slip>
            ))}
          </section>
        )}
      </div>
      {summary && activity && (
        <div>
          <section aria-labelledby="performance-title" className="performance">
            <h2 id="performance-title">Your numbers</h2>
            <TrendChart days={summary.last7Days} />
            <Link className="performance__more" href="/dashboard/earnings">
              See your earnings
            </Link>
          </section>
          <section aria-labelledby="recent-title" className="dashboard-recent">
            <div className="dashboard-recent__head">
              <h2 id="recent-title">Your tips</h2>
              <Link href="/dashboard/tips">See all tips</Link>
            </div>
            <ActivityList
              rows={activity}
              arriving={arriving}
              highlighted={highlighted}
            />
          </section>
          <Moments />
          {profile.plan === 'pro' && <RecapTeaser />}
        </div>
      )}
    </>
  );
}
