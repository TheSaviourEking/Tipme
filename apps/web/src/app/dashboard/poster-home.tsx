'use client';
import '@/components/dashboard-poster/dashboard-poster.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type {
  ActivityRow,
  DashboardSummary,
  WeeklyReportData,
} from '@tipme/contracts';
import { COLLECT_COPY, COLLECT_HELD_NOTE } from '@tipme/contracts/copy';
import { Skeleton, Slip, StandingWarning } from '@tipme/ui';
import { useRecipient } from '@/components/account/recipient-context';
import { AddBusinessLink } from '@/components/business/add-business-link';
import { ActivityList } from '@/components/dashboard/activity-list';
import {
  CollectHeldNotes,
  useCollectStatus,
  withAmount,
} from '@/components/dashboard/collect-status';
import { LoadFailed } from '@/components/dashboard/load-failed';
import { Moments } from '@/components/dashboard/moments';
import { PageCard } from '@/components/dashboard/page-card';
import { RecapTeaser } from '@/components/dashboard/recap-teaser';
import { TrendChart } from '@/components/dashboard/trend-chart';
import { usePanel } from '@/components/dashboard/use-panel';
import { UsernameTakeBackBanner } from '@/components/dashboard/username-take-back-banner';
import { useWithdrawalQuote } from '@/components/dashboard/use-withdrawal-quote';
import { useLatestNotes } from '@/components/dashboard/week-notes';
import { WhatsNewSlip } from '@/components/dashboard/whats-new-slip';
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
import { usePaymentMode } from '@/components/payment-mode-context';
import { recipientReturned, track } from '@/lib/analytics';
import { formatNaira } from '@/lib/demo-amount';
import { tipsCoveredLine } from '@/lib/fee-waiver-recipient';
import { weekTeaserLabel } from '@/lib/iso-week';
import { updatedLabel } from '@/lib/live-merge';
import { change } from '@/lib/money';
import { homeReminders, isPaymentAttention } from '@/lib/owner-attention';
import { paymentModeCopy } from '@/lib/payment-mode-copy';
import {
  canHold,
  chipLine,
  greeting,
  HIDE_BALANCE_KEY,
  keepLine,
  notesPile,
  pendingLine,
  posterCopyState,
  posterHomeState,
  shownBalanceMinor,
  todaySentence,
} from '@/lib/poster-home';
import { withdrawalInFlight } from '@/lib/quote-merge';
import { useReferralConfig } from '@/lib/referral-client';
import { homeSetup, resetSetupSteps } from '@/lib/reset-setup';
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
 * without the 3D stage. It reads the same panels as today's Home (home-view.tsx) and says the same
 * money notices, and the hold on the balance only opens Withdraw: it never sends money.
 */
export default function PosterHome() {
  const { profile, attention, paymentsNeedSetup } = useRecipient();
  const copy = paymentModeCopy(usePaymentMode());
  // Referral links: null while the switch is off, and then More has no Referrals link.
  const referrals = useReferralConfig() !== null;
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
  const week = usePanel<{ week: string; data: WeeklyReportData }[]>(
    '/v1/me/reports',
    { live: ['reports.changed'] },
  );
  const activity = recent.data;
  const { arriving, highlighted } = useArrivals(activity);
  const { collect, known: collectKnown } = useCollectStatus();
  const fees = usePlanFees();
  const notes = useLatestNotes(NOTE_TILTS.length);
  const hidden = useSyncExternalStore(subscribeHidden, readHidden, () => false);
  const [openedAt] = useState(() => new Date());
  const [shared, setShared] = useState('');
  const firstName = profile.displayName.split(/\s+/)[0] ?? profile.displayName;
  const latestWeek = week.data?.[0] ?? null;
  // By its dates, and gone once it is more than a week old (UI-12), from when Home opened.
  const weekLabel = latestWeek
    ? weekTeaserLabel(latestWeek.week, openedAt.getTime())
    : null;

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
  const activityCount = activity ? activity.length : null;
  // The number, its notes, the sentence and the stamps: as soon as the summary and activity are read.
  const story = posterCopyState({ summary, activityCount });
  // The pills and the hold: only once the quote answered or failed, as today's Home decides its
  // Withdraw button, so no pill flashes Withdraw and then "Add a bank account to withdraw".
  const state = posterHomeState({
    summary,
    failed,
    activityCount,
    hasBank: withdraw.kind !== 'no_destination',
    needsCheck: withdraw.kind === 'needs_check',
    quoteSettled:
      quote.data !== null || quote.error !== null || quote.needsCheck,
    withdrawable,
  });
  const settled = state !== 'loading';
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
  // Fee waivers (spec 2026-11-23 §7, W17): said only while a new tip would be waived.
  const tipsCovered = summary ? tipsCoveredLine(summary.tipFeeWaiver) : null;
  const chip = chipLine({
    offline: Boolean(offline),
    waiverOn: tipsCovered !== null,
    keep: keepLine(profile.plan ?? 'free', rates),
  });
  const isNew = state === 'new';
  const shownMinor = summary ? shownBalanceMinor(summary) : '0';
  const pending = summary ? pendingLine(summary.confirmingMinor) : null;
  const sentence =
    summary && story !== 'loading' ? todaySentence(story, summary.today) : null;
  const pile = story === 'loading' ? 'nothing' : notesPile(story, notes);
  const reminders = homeReminders(attention);
  // When the figures on screen were last read: the older of the two that failed to refresh.
  const lastRead = [balance, recent]
    .filter((panel) => panel.error === 'refresh' && panel.updatedAt)
    .map((panel) => panel.updatedAt as Date)
    .sort((a, b) => a.getTime() - b.getTime())[0];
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

  // The hold's name carries the amount (or that it is hidden), since a name replaces the content.
  const balanceName = hidden
    ? 'Your balance, amount hidden'
    : `Your balance, ${formatNaira(shownMinor)}`;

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

  // Today's Home's money notices (home-view.tsx), as they are, in the poster's attention section.
  const collectNotice = collect?.paused ? (
    <StandingWarning
      title={COLLECT_COPY.pausedRecipient}
      className="collect-paused"
      actions={
        // Bank details already being checked: Withdraw says so; there is nothing to add.
        !collect.bank && (
          <Link
            className="tm-button tm-button--continue"
            href="/dashboard/withdraw"
          >
            {COLLECT_COPY.withdrawNoBank}
          </Link>
        )
      }
    />
  ) : collect && !collect.verified && !collect.bank ? (
    <p className="collect-line">
      {COLLECT_COPY.dashboardNoBank}{' '}
      <Link href="/dashboard/withdraw">{COLLECT_COPY.withdrawNoBank}</Link>
    </p>
  ) : null;
  // A dispute on one of their tips holds part of their balance (spec §6.2, §10), while it does.
  const disputeNotice = collect && collect.disputeHeldMinor !== '0' && (
    <Slip
      tone="neutral"
      title={withAmount(COLLECT_COPY.disputeHold, collect.disputeHeldMinor)}
      className="collect-dispute"
    />
  );
  const feeWaiverNotice = tipsCovered && (
    <Slip
      tone="neutral"
      title={tipsCovered}
      className="fee-waiver-slip"
      data-testid="tip-fee-waiver"
    />
  );
  const attentionShown =
    state === 'check' ||
    reminders.length > 0 ||
    Boolean(collectNotice) ||
    Boolean(disputeNotice) ||
    Boolean(feeWaiverNotice);

  // Today's Home-only items below the poster, in the same conditions today's Home shows them.
  const firstDay =
    summary !== null && activityCount === 0 && summary.availableMinor === '0';
  const profileDetailsComplete =
    profile.displayName !== profile.handle &&
    Boolean(profile.role?.trim() || profile.bio?.trim());
  // The first payment-related notice, if any (they are listed most urgent first).
  const paymentTodo = attention?.find(isPaymentAttention);
  const pageReady =
    profileDetailsComplete && profile.pageState === 'live' && !paymentTodo;
  const live = profile.pageState === 'live';
  const goLiveStep = (
    <li>
      <div>
        <strong>Put your page online</strong>
        <p>You can take it offline again whenever you want.</p>
      </div>
      {live ? (
        <span className="recipient-setup__done">Live</span>
      ) : (
        <Link
          className="tm-button tm-button--continue"
          href="/dashboard/settings"
        >
          Go live
        </Link>
      )}
    </li>
  );
  // Nothing until known, so the step never flips from one story to another. A recipient on You
  // collect has nothing to set up: TipMe takes their tips.
  const paymentStep =
    collect ||
    !collectKnown ||
    paymentsNeedSetup === null ? null : paymentsNeedSetup ? (
      <li>
        <div>
          <strong>Set up payments</strong>
          <p>{paymentTodo ? paymentTodo.body : copy.dashboardPaymentStep}</p>
        </div>
        {paymentTodo ? (
          paymentTodo.action ? (
            <Link href={paymentTodo.action.href}>
              {paymentTodo.action.label}
            </Link>
          ) : (
            <span>
              {paymentTodo.id === 'payments_checking' ? 'Checking' : 'To do'}
            </span>
          )
        ) : (
          <span className="recipient-setup__done">Done</span>
        )}
      </li>
    ) : (
      <li>
        <div>
          <strong>Set up payments and payouts</strong>
          <p>
            You can’t set this up yet. Real payments and payouts stay off until
            TipMe opens them.
          </p>
        </div>
        <span>Coming later</span>
      </li>
    );
  const setup = homeSetup({ afterReset: profile.afterReset, firstDay });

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
              <span id="dp-balance-label">Your balance</span>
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
            {summary ? (
              // One element whatever the state, so the number never mounts (and counts up) twice.
              <div
                ref={attach}
                className={
                  holdable ? `dp-hold${holding ? ' dp-on' : ''}` : undefined
                }
                role={holdable ? 'button' : 'group'}
                tabIndex={holdable ? 0 : undefined}
                aria-label={
                  holdable
                    ? `${balanceName}. Withdraw: hold for a moment, or press Enter`
                    : undefined
                }
                aria-labelledby={holdable ? undefined : 'dp-balance-label'}
                data-testid="balance"
                {...handlers}
              >
                <GiantMoney minor={shownMinor} hidden={hidden} countUp />
              </div>
            ) : (
              <Skeleton label="Loading your numbers" />
            )}
            {pending && <p className="dp-pend">{pending}</p>}
            {summary && (
              // The refund-held part is not in the balance, so it is said on its own below (R5-M2).
              // "0" for everyone not on You collect, so it says nothing for them.
              <CollectHeldNotes
                summary={summary}
                className="dp-pend"
                refundHeld={false}
              />
            )}
            {/* What the quote allows now, as today's Home says it (withdrawableNow). */}
            {summary && withdrawable > BigInt(0) && (
              <p className="dp-pend" data-testid="ready">
                Ready to withdraw{' '}
                <span className="money">{formatNaira(withdrawable)}</span>
              </p>
            )}
            {summary && summary.refundHeldMinor !== '0' && (
              <p className="dp-pend" data-testid="refund-held-note">
                {withAmount(
                  COLLECT_HELD_NOTE.refundHeld,
                  summary.refundHeldMinor,
                )}
              </p>
            )}
            {/* A refresh failed: the figures above are from this read, not now (today's refreshNote). */}
            {summary && lastRead && (
              <p className="dp-pend" data-testid="refresh-note">
                {updatedLabel(lastRead)}
              </p>
            )}
          </div>
          {summary && sentence && (
            <div className="dp-copy">
              <Sentence text={sentence.text} highlight={sentence.highlight} />
              {settled && (
                <nav className="dp-acts dp-rl" aria-label="Actions">
                  {pills}
                </nav>
              )}
              <p role="status" className="dp-holdtip">
                {shared}
              </p>
              {story !== 'new' && (
                <div className="dp-stamps dp-rv">
                  <Stamp
                    label="Today"
                    value={formatNaira(summary.today)}
                    change={stampChange(
                      summary.today,
                      summary.yesterday,
                      'vs yesterday',
                    )}
                  />
                  <Stamp
                    label="This week"
                    value={formatNaira(summary.thisWeek)}
                    change={stampChange(
                      summary.thisWeek,
                      summary.lastWeek,
                      'vs last week',
                    )}
                  />
                </div>
              )}
            </div>
          )}
          {summary && pile !== 'nothing' && (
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
        {attentionShown && (
          <section
            className="owner-attention owner-attention--home"
            aria-label="Reminders"
          >
            {collectNotice}
            {disputeNotice}
            {feeWaiverNotice}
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
        <div className="dashboard-home">
          <div className="dashboard-home__main">
            <UsernameTakeBackBanner />
            <WhatsNewSlip />
            {setup === 'reset' && (
              <section
                className="first-day recipient-setup"
                aria-labelledby="next"
                data-testid="reset-setup"
              >
                <div>
                  {/* h2: the poster's greeting is the page's h1. */}
                  <h2 id="next">Your page isn&apos;t set up yet</h2>
                </div>
                <ol className="recipient-setup__steps">
                  {resetSetupSteps(profile).map((step) => (
                    <li key={step.id}>
                      <div>
                        <strong>{step.title}</strong>
                      </div>
                      {step.done ? (
                        <span className="recipient-setup__done">Done</span>
                      ) : (
                        <Link href={step.href}>{step.action}</Link>
                      )}
                    </li>
                  ))}
                  {paymentStep}
                  {goLiveStep}
                </ol>
              </section>
            )}
            {setup === 'reset' && firstDay ? null : setup === 'first-day' ? (
              <section
                className="first-day recipient-setup"
                aria-labelledby="next"
              >
                <div>
                  <h2 id="next">
                    {pageReady
                      ? 'Your page is ready to share'
                      : 'Get your page ready to share'}
                  </h2>
                  <p>
                    {pageReady
                      ? 'Your page is live. Share your link or QR code so supporters can find you.'
                      : 'Set up the page supporters will see, then share your link or QR code.'}
                  </p>
                </div>
                <ol className="recipient-setup__steps">
                  <li>
                    <div>
                      <strong>Make your page feel like you</strong>
                      <p>
                        Add what you do and a short introduction. A photo is
                        optional.
                      </p>
                    </div>
                    {profileDetailsComplete ? (
                      <span className="recipient-setup__done">Done</span>
                    ) : (
                      <Link href="/dashboard/settings">Edit page</Link>
                    )}
                  </li>
                  {goLiveStep}
                  {paymentStep}
                  <li className={live ? undefined : 'recipient-setup__later'}>
                    <div>
                      <strong>Share your link or QR</strong>
                      <p>Let people know where to send their tips.</p>
                    </div>
                    {live ? (
                      <Link href="/dashboard/qr">Sharing tools</Link>
                    ) : (
                      <span>After going live</span>
                    )}
                  </li>
                </ol>
              </section>
            ) : (
              setup === 'none' && (
                <>
                  <section
                    aria-labelledby="performance-title"
                    className="performance"
                  >
                    <h2 id="performance-title">Your numbers</h2>
                    <TrendChart days={summary.last7Days} />
                    <Link
                      className="performance__more"
                      href="/dashboard/earnings"
                    >
                      See your earnings
                    </Link>
                  </section>
                  <section
                    aria-labelledby="recent-title"
                    className="dashboard-recent"
                  >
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
                </>
              )
            )}
          </div>
          <aside className="dashboard-home__side" aria-label="Your page">
            <PageCard profile={profile} />
            {latestWeek && weekLabel && (
              <Link
                className="week-teaser"
                href={`/dashboard/reports/${latestWeek.week}`}
              >
                <strong>{weekLabel}</strong>
                <span className="week-teaser__figure money">
                  {formatNaira(latestWeek.data.totalNetMinor)}
                </span>
                <span>
                  from {latestWeek.data.tipCount}{' '}
                  {latestWeek.data.tipCount === 1 ? 'tip' : 'tips'}
                  <b>See your week</b>
                </span>
              </Link>
            )}
            {profile.plan === 'pro' && <RecapTeaser />}
            <Moments />
            <nav className="dashboard-more" aria-label="More">
              <Link href="/dashboard/campaigns">Campaigns</Link>
              {/* Phones reach Referrals from here: the tab bar keeps four items. */}
              {referrals && <Link href="/dashboard/referrals">Referrals</Link>}
              <Link href="/dashboard/help">Get help</Link>
            </nav>
            <AddBusinessLink />
          </aside>
        </div>
      )}
    </>
  );
}
