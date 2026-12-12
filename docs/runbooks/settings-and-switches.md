# Settings and switches

Owner's request, 14 Nov 2026: feature switches such as `PAGE_STUDIO_ENABLED` are set by staff in admin, the way
payment and email providers already are, and the system needs fewer environment variables.

This page is the audit of every environment variable the API, the worker and the web app read (from
`apps/api/src/config.ts`, `apps/worker/src/config.ts`, the shared shapes in `packages/payments`, `packages/mail`
and `packages/contracts`, the web app's `process.env` reads, `deploy/*.env.example` and `deploy/compose.*.yml`),
and what happens to each.

## Classes

- **Secret** (keys, tokens, passwords, signing secrets): stays in the environment. A database is the wrong place
  for a credential, and admin must never show one.
- **Infrastructure** (addresses, hosts, database and Redis, ports, origins, process counts, versions, logging):
  stays in the environment. It describes the machine, is needed before the database can be read, or differs per
  copy or per process.
- **Safety gate**: stays in the environment unless moving it is clearly safe. Each says why below.
- **Product switch** (a feature on or off): **moves to admin** (`/ops/switches`).
- **Tunable** (limits, rates, lists): the rate limits and money tunables take the code defaults everywhere
  (owner, 14 Nov 2026): no deploy file names them, and the config keeps each as an optional override.
- **Display setting** (what the web app shows): moves to admin (owner, 14 Nov 2026): the pilot notice and
  the launch time.

Where: **A** API, **W** worker, **Web** the web app (on the server since 26 Nov 2026: a build arg from a GitHub
variable, or a line in the server's env file; `apps/web/DEPLOYMENT.md`), **P** production deploy files, **S** staging deploy
files.

## Product switches: moved to admin

Each is now a row in `feature_switches`, read through `featureOn(db, key)` (cached for 15 seconds in each process,
cleared at once in the process that changed it and, while live updates are on, in every API copy). A **money**
switch is a serious action (`feature_switch.set`: a reason, a fresh code and a second person when one exists); any
other needs a reason and a fresh code. Every change is in the audit log and the switch's own history.

| Variable                  | Switch key              | Money | Default | What it does                                                                                                                                                                                                                                                                                                                                              | Where   |
| ------------------------- | ----------------------- | ----- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `PRO_BILLING_ENABLED`     | `pro_billing`           | yes   | off     | Recipients may buy a Pro month (live money also needs the live gates below)                                                                                                                                                                                                                                                                               | A P S   |
| `PRO_PAY_FROM_BALANCE`    | `pro_pay_from_balance`  | yes   | off     | Pay for Pro from the TipMe balance (waits on the partner's answer, plan Q1)                                                                                                                                                                                                                                                                               | A P S   |
| `PRO_REFUNDS`             | `pro_refunds`           | yes   | off     | Staff refunds of card-paid Pro months (the payment history on the admin page view shows either way)                                                                                                                                                                                                                                                       | A P S   |
| `PRO_AUTO_RENEW`          | `pro_auto_renew`        | yes   | off     | Auto-renew on a saved card: the offer (API) and the `pro.renew` sweep (worker), now one switch                                                                                                                                                                                                                                                            | A W P S |
| `BUSINESS_SHARES_ENABLED` | `business_shares`       | yes   | off     | Business release 2 share agreements, a business's own balance, and the worker's share moves (option B)                                                                                                                                                                                                                                                    | A W P S |
| `TEAM_TIPS_ENABLED`       | `team_tips`             | yes   | off     | Tipping a whole business team (release 2). **Not built yet**: can't be turned on (see below)                                                                                                                                                                                                                                                              | A P S   |
| `BUSINESS_ENABLED`        | `business`              | no    | off     | TipMe for businesses: every business route, and a tip's business member                                                                                                                                                                                                                                                                                   | A P S   |
| `ANALYTICS_ENABLED`       | `analytics`             | no    | on      | Anonymous, cookieless visit counts and server outcomes (owner, 9 Nov 2026; D-07 stays open)                                                                                                                                                                                                                                                               | A W P S |
| `ADULT_PLATFORM_LINKS`    | `adult_platform_links`  | no    | on      | OnlyFans and Fansly links on Pro pages (`adult-platform-links.md`)                                                                                                                                                                                                                                                                                        | A P S   |
| `SUPPORTER_RECOGNITION`   | `supporter_recognition` | no    | on      | The repeat supporters' tick box on Pro pages (`supporter-recognition.md`)                                                                                                                                                                                                                                                                                 | A P S   |
| `GIVING`                  | `giving`                | yes   | off     | TipMe Giving (plan 2026-11-26-tipme-giving-phase1): organisations register and receive gifts through a QR code or link, on pretend money until the money flow is decided. Built (Task 20), off everywhere; **do not turn on in production** (owner, 23 Nov 2026): staging only until O1 is answered in writing. See "Giving: turning it on and off" below | A W     |
| `GIVING_COLLECT`          | `giving_collect`        | yes   | off     | You collect for Giving (phase 2 slice 1): organisations on You collect take gifts through TipMe's own account with our payment partner. Needs `giving` on. Built (plan Task 7: a confirmed gift is booked as money held for the organisation); off everywhere, **staging only**. See "Giving: turning it on and off" below                                | A W     |
| `REFERRALS`               | `referrals`             | no    | off     | Referral links (spec 2026-12-08): every account gets a link and code and a Referrals page with counts. Off, `/v1/referrals/*` answers 404                                                                                                                                                                                                                 | A W     |
| `REFERRAL_DEVICE_MATCH`   | `referral_device_match` | no    | off     | Also remember a referral by a hashed device mark. Off, no device script runs and no device hash is stored; it also needs `referrals` on (only while both are on)                                                                                                                                                                                          | A W     |

Registered for open pull requests, so they can read the switch instead of adding a variable:

| Variable                   | Switch key          | Money | Default | Pull request                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------- | ------------------- | ----- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PAGE_STUDIO_ENABLED`      | `page_studio`       | no    | off     | #210 `feat/page-studio-1` (no variable: the switch alone, owner 14 Nov 2026); #222 reads it. **Do not turn on until** the web reads #283's tall cover crops (`tall` on the public cover data) through `<picture>` with a media/aspect query, using them only where the cover box is 4:5 or taller, so Stage and Horizon photo covers meet the 2000 ms lab LCP (about 3.3 s on a phone without it; `tests/e2e-perf/lcp.spec.ts`, the parked real-photo test). Then, on merged dev, re-run `pnpm perf:lab` for `/@tobi` and every `/@style*` fixture first |
| `DASHBOARD_POSTER_ENABLED` | `dashboard_poster`  | no    | off     | Plan 2026-12-12 `feat/dashboard-poster-home`: signed-in people see the new poster-style Home; today's Home stays for everyone while it is off. Read by the web from `/health/release` (`dashboardPoster`). No deploy file names the variable                                                                                                                                                                                                                                                                                                             |
| `REFUND_FEE_RETURN`        | `refund_fee_return` | yes   | off     | #193 `feat/business-r2-b`, wired in the API and the worker: a final refund is recorded at once instead of by two staff; that is all it does. A chargeback always returns TipMe's fee, with no switch (owner, 14 Nov 2026). No deploy file names the variable                                                                                                                                                                                                                                                                                             |
| `TIP_REFUNDS`              | `tip_refunds`       | yes   | off     | #221 `feat/tip-refund`: staff "Refund tip" (`tip.refund`, a second person); the supporter gets back the tip minus TipMe's fee. An approval after it is turned off records nothing; a refund already approved is still sent. No deploy file names the variable                                                                                                                                                                                                                                                                                            |
| `YOU_COLLECT`              | `you_collect`       | yes   | off     | You collect plan, Tasks 3–16 (ADR-0016, **PROPOSED**): on, new sign-ups take tips through TipMe's own partner account and add bank details at their first withdrawal. Built (Task 16), **off in every environment**: production stays off until the owner turns it on, after the preconditions in `live-activation.md` (ADR-0016 accepted, P1 in writing). D-04, D-06 and D-07 stay open. What on and off do: [below](#you-collect-turning-it-on-and-off). No deploy file names the variable                                                             |

Switches from merge train 2 (owner, 14 Nov 2026: each PR's flag became a switch before it shipped). None of
these variables was ever in a deploy file, so nothing needs deleting from the servers; each still seeds its
switch on a database with no row yet (local runs and the e2e stack, `playwright.config.ts`). Buying Business
Pro (Phase B) is not here.

| Variable                  | Switch key        | Money | Default | What it does                                                                                     | Pull request |
| ------------------------- | ----------------- | ----- | ------- | ------------------------------------------------------------------------------------------------ | ------------ |
| `BUSINESS_PRO_ENABLED`    | `business_pro`    | no    | off     | Business plans: staff and location limits, and the Business Pro price in admin. Needs `business` | #212         |
| `BUSINESS_SIGNUP_ENABLED` | `business_signup` | no    | off     | Signing up as a business with no personal page, the "verified" moment, the account switcher      | #211         |
| `BUSINESS_OWNERS_ENABLED` | `business_owners` | no    | off     | Co-owners and handover (Phase E). **Not built yet**: can't be turned on (see below)              | #211         |
| `CAMPAIGN_PAGES_ENABLED`  | `campaign_pages`  | no    | off     | A campaign link's own page (headline, description, cover) above the same tip area                | #220         |

### Switches with nothing built behind them (16 Nov 2026)

`team_tips` (its controller has no routes) and `business_owners` (only reported on `/health/release`; no screen or
route reads it) gate nothing yet. (`you_collect` was marked too, from its schema on 19 Nov 2026 until its last task
built it on 22 Nov 2026.) They stay in `FEATURE_SWITCHES`, so stored rows and old variables stay valid, but
the catalogue marks them `notBuilt`: `/ops/switches` lists them with a "Not built yet" tag and no "Turn on", and the
API refuses turning one on with `409 SWITCH_NOT_BUILT`, before any approval is asked and again inside the change
itself (an approval asked earlier can't turn it on either). Turning one off always works. The PR that builds the
feature removes its `notBuilt` mark.

### You collect: turning it on and off

`you_collect` is a money switch (spec §12, ADR-0016 **PROPOSED**). It is off by default and off in every environment
when its last PR merges. **Production stays off until the owner turns it on**, and only after the preconditions in
[`live-activation.md`](live-activation.md#you-collect-before-the-switch-is-turned-on) are met. Nothing here is a
regulatory approval: D-04, D-06 and D-07 stay open. Who decides: the owner. A change waits for a second person when
there is one (`feature_switch.set`), like every money switch.

**Turning it on** (spec §12.4) changes who new money is collected for, not anyone already set up:

- A new sign-up is written `collect` at once: their page takes tips with no payment account, TipMe holds their share
  (`held_for_recipients`), and they add their name and bank at their first withdrawal. Sign-ups are written undecided
  instead (so direct) while a `collect_invariant_broken` issue is open.
- A recipient who never finished payment setup (no account, or onboarding not finished) is decided at their next
  quote: `collect`. One with an ACTIVE account stays `direct`, and a RESTRICTED or FAILED one stays `direct` and
  blocked, as today (ruling P22). An account whose creation outcome is unknown is left undecided (P23).
- Every quote keeps the mode it was quoted under; the switch never moves a tip already quoted.
- The recommended start: on for new sign-ups, with staff watching Ops → You collect (held money, reserve, transfers
  waiting, disputes) every day for the first two weeks, and TipMe's own balance topped up above the warning level
  first.

**Turning it off** (spec §12.5) only stops new recipients being put on it:

- New sign-ups are written undecided again, which is direct, exactly as before You collect.
- **Recipients already on `collect` keep it.** Their pages keep taking tips (held for them, as before), their held
  money still moves once they add bank details, and their refunds, disputes, holds and returns keep running: that
  money is owed. The Withdraw and Get paid screens keep showing them the You collect form.
- The `collect.transfers`, reserve and reconciliation jobs keep running with it off, and the reserve levels keep
  applying while anything is held.
- In an emergency, staff pause every collect transfer with the serious action `collect_transfers.pause` (Ops →
  You collect → Settings), and resume with `collect_transfers.resume`; that is separate from this switch.
- Switching off does not refund or move anyone's held money, and no code moves a `collect` recipient back to
  `direct` (Ops → Users shows the mode, read-only).

### You collect: trust limits (settings)

These are the `collect_settings` rows staff change in Ops → You collect → Settings (serious action `collect_settings.change`, `fees.manage`, a second person). The table is append-only; a change writes a new row. Rules, not approvals: D-04, D-06, D-07 and D-11 stay open and nothing here is identity verification.

| Setting                                                  | Default  | Bounds               | What it does                                                                                                                                                                            |
| -------------------------------------------------------- | -------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First wait (`delayHours`)                                | 24 h     | 0 to 72 h            | The wait for a tip above the allowance, halved once per clean Lagos tip day (24, 12, 6, 3, 1, then 0). Below 1 hour is 0. At 0 there is no wait                                         |
| Allowance with no wait (`allowanceMinor`)                | ₦50,000  | ₦0 to ₦500,000       | The first tips of a recipient arrive with no wait. Counted by what supporters paid (`tips.gross_minor`), in every status, so a refund does not refill it. 0 turns the allowance off     |
| First withdrawal cap                                     | ₦50,000  | at least the minimum | Unchanged                                                                                                                                                                               |
| New-account daily limit                                  | ₦200,000 | at least the minimum | Per Lagos day, for every You collect account, until ID checks exist. The withdrawal fee counts toward it                                                                                |
| Delay applies for (days), Daily limit applies for (days) | retired  | none                 | `delayForDays` and `newDailyLimitDays` are gone from the screen and from every rule. The columns stay (the table is append-only); new rows copy the value in force and nothing reads it |

How the wait is worked out, when a tip settles:

- The tip is inside the allowance when the recipient's earlier tips plus this one stay within `allowanceMinor`: no wait. The tip that crosses the line waits in full, the clean-days wait on its whole amount.
- A clean day is a completed Lagos day with at least one settled tip to the recipient and none of these bad events: a dispute opened (whatever its outcome), a chargeback or partner refund, a staff refund, a page suspension, an account-takeover freeze of withdrawals, a staff hold on a transfer, a same-bank flag. Any of them sends the count back to day 1. Counting starts at the account's creation or the end of the day of the latest bad event, whichever is later. An anonymous report alone never resets it.
- The wait is fixed at settle time. Tips already waiting keep their time.
- **Deploying this change:** a collect settings change still waiting for a second approver at deploy time must be raised again, because its stored payload lacks `allowanceMinor`.

**Same bank account on two pages.** A match is checked when a direct page or a You collect page saves its bank account (business bank saves are not checked). The page saving the account now is held, whatever the pages' ages (owner, 5 Dec); the page that had it first is untouched, and a page re-saving an account it had first is not held. A page saved before hashing that sends its same account again counts its old bank row as its first use. Known gaps: if someone saves a creator's account before the creator does, the creator is held when they save it, until staff clear it; and a page saved before hashing that adds its account under a new destination before re-saving the old one counts as a first save. The held page: a You collect page has its shares moved to review (`same_bank`); a direct page gets a `same_bank` withdrawal hold, shown to the recipient as the usual paused withdrawals. Both open a `collect_same_bank` issue ("Bank account shared by two pages"). Only the two-person action `collect_same_bank.clear` (Ops → You collect → Transfers, `collect.manage`) releases it; closing the issue by hand returns `409 ISSUE_SAME_BANK_CLEAR`. A new third page on an already-cleared account is held again. Direct pages saved before this change are not checked until their next bank save. When a page saved before hashing saves its account again, a page that copied it meanwhile was never held, and the re-saving page is not held either: staff get a `same_bank_notice` ("Bank account shared by two pages, nothing held") naming the later page, so they can check whether it should be held. Nothing is held by a notice and it does not appear on Transfers; one person closes it with the normal Resolve. Closed, it is not opened again for that pair and account.

### Referrals: turning them on and off

`referrals` and `referral_device_match` are ordinary switches (not money), both off by default (spec
`2026-12-08-referral-links-design` §9). Nothing here is an approval: D-07 stays open and the privacy entries are
provisional until D-07 and a legal check.

- **Before `referrals`:** staff can already set up BRMs and codes in Ops → Referrals (those routes work with it off).
  Check the Referrals entries in `docs/security/privacy-register.md` and the "Referral links" section of the privacy
  page are current.
- **Turning `referrals` on:** every account gets a code and link on first view of its Referrals page; `/r/<CODE>` sets the
  `tipme_ref` cookie (30 days, first link wins); the account made at sign-in is tied to the referral; `/v1/referrals/*`
  answers instead of 404. Staff watch Ops → Referrals flags for the first week.
- **`referral_device_match` stays off in production** until the owner and a legal check say yes. It needs `referrals`
  on too. While off, no device script runs and no device mark or session hash is written. Turn it on in staging first.
- **Turning off:** `referrals` off stops new attributions and the public referral routes (the `/r` link still
  redirects, recording nothing). Existing attributions and stages stay. The daily job still deletes device marks past
  30 days and keeps moving stages whatever the switches say.
- **Settings** (tips, total, window) are changed in Ops → Referrals with `referrals.manage`. Excluding a referral or
  changing its referrer is a serious action (a second person when one exists).

### Giving: turning it on and off

`giving` is a money switch (plan `2026-11-26-tipme-giving-phase1`). It is off by default, **staging only, never on in
production** (owner, 23 Nov 2026). It is built (plan Task 20) and off in every environment; turning it on is the
serious action `feature_switch.set` (a reason, a fresh code and a second person when one exists). Do not turn it on
in production: staging only until O1 is answered in writing. The launch gates still open are O1 in writing, O2, the
load test and a two-person switch-on. Nothing here is an approval: D-04, D-06, D-07 and D-11 stay open.

- **Name a second holder of `giving.route`** (a second staff member) before `giving` or `giving_collect` goes on in production, so a route switch always has a second approver (owner, 11 Dec 2026).

**You collect for Giving (`giving_collect`, phase 2 slice 1).** A money switch, off by default, **staging only**: in
production it also needs the partner's written agreement on file (P2-9), and nothing in this slice turns it on there.
It is built (plan Task 7 removed the not-built mark), so staff can turn it on with a second person. It needs `giving` on. An organisation
registered while it is on starts on You collect (`giving_organisations.giving_route = 'collect'`); while it is off, on
direct. Migration 0151 moved every organisation that already existed to You collect. Each gift copies the route when it
starts, and every later step reads the gift's route, never the organisation's. Off, organisations on You collect take no
new gifts; gifts already paid are still recorded.

**Fees and fee waivers (plan Task 19, built).** The giver never pays a fee: the organisation pays TipMe's fee all-in,
out of the gift (P2-5), so the giver's summary shows the amount and a total equal to it, with no fee line (`priceGift`).
A Giving fee waiver is recorded: a gift started while a TipMe-pays Giving rule is in force stores that rule on the gift
(`fee_waiver_id`), and a repeat start keeps it. Giving rules are **kind-scope only**: an organisation-scope Giving rule
is refused. On Ops → Fees, "Who pays the fees" marks the Giving row "(not live)" and shows no monthly cost
("—"). The figure a TipMe-pays Giving rule asks staff to confirm is the last 30 days' gift fees (successful gifts), and
for a gift TipMe already covered, the partner's fee TipMe paid on it (`estimateFeeWaiverMonthlyCost`).

**Off** (the default):

- Every Giving route answers `404` exactly like an unknown path, before any session or rate-limit check
  (`GivingEnabledGuard`, first on every Giving controller): the public routes (`/v1/give/...`), a gift's receipt
  (`/v1/gifts/:id/receipt`), the organisation dashboard routes (`/v1/me/giving/...`, including images, reports and Pro),
  and the ops routes (`/v1/ops/giving...`, the Giving Pro price). So the public giving pages (`/give/...`) show the
  not-found page, the dashboard Giving screens and the ops Giving screens have no data behind them, and Individual and
  Business behave as before.
- The worker skips the Giving Pro work: the expiry sweep of Giving Pro months, the Pro reminders for Giving, and the
  Monday weekly summaries. No Giving Pro month is lapsed and no reminder or weekly summary is sent while it is off.
- **Gifts already started are still finished.** A gift that was mid-checkout when the switch went off is still read
  back, by its payment event (the pretend provider's webhook, `POST /v1/webhooks/mock`, which reads no switch) and by
  the reconcile tick in the worker's payments job. A paid one turns successful and its giver still gets the `gift_receipt` email when they left
  an address: the money was taken. Only the organisation's first-gift email (`giving_first_gift`) is skipped, and it
  is skipped **for good**: it is sent only for an organisation's first successful gift, so it never goes later.
- **Giving Pro purchases already paid are still confirmed.** The Pro payment event and the Pro reconcile read no
  switch, so a Giving Pro month someone paid for is still applied (ruling G-R45: TipMe must not hold money without
  delivering the plan).
- **The retention job still runs.** On the analytics job (daily, 01:00 Lagos) it deletes unshared receipt emails older
  than 180 days, clears the receipt link a failed gift keeps for a late payment after 7 days, and empties gift event
  payloads older than 30 days. It reads no switch: expired personal data must be deleted whether Giving is on or off.

**On:**

- The routes above answer, and the public pages, dashboard and ops screens work for organisations that exist. Staff
  review verifications and set Giving Pro's price in Ops → Giving.
- The Giving Pro jobs and weekly summaries run. The retention job runs as before.
- A giver can start and pay a gift on the pretend provider (`POST /v1/gifts`, Task 18); the receipt follows once the
  server has read the payment back.
- Money stays pretend. With a real payment provider chosen, starting a gift is refused (`GIVING_COLLECTION_NOT_CHOSEN`,
  `TODO(O1)`).

**Turning it off again** stops the API routes and the jobs above within 15 seconds (the switch is cached that long, like every switch).
The public pages may take up to about 5 minutes to follow, because the public page cache keeps a page 30 seconds
before revalidating and expires it after 300 seconds. It deletes nothing: organisations, gifts and settings stay in the database.

#### Giving routes

Phase 2 slice 2. Staff-only. Nothing here is a regulatory approval, and production stays off.

- **The default route.** New organisations start on the default route. Ops → Giving → Settings shows it. Changing it
  needs `giving.route`, a fresh code and a reason, and is audited. It is not a serious action (no second person): it
  moves no money and touches only organisations registered afterwards. While `giving_collect` is off, the card says so,
  and new organisations take the direct route.
- **An organisation's own account.** The direct route needs the organisation's own account with the payment partner. Staff with
  `giving.route` can open it from the organisation's route panel in Ops → Giving, with a reason, so a You collect
  organisation can get ready before a switch. The owner of the organisation finishes the partner's hosted set-up from
  the dashboard (**How gifts reach you**). HQ admins see its state and can press **Check again**; staff with `giving.manage` can press **Check again** on the route panel, which reads the account back and moves no money (it asks for a fresh code, as it writes what the partner says). The panel shows each
  route's account apart. Ready to take direct gifts means: the account is active, card and NGN bank transfer are both
  active, fees are collected by TipMe, and payouts are set to TipMe-controlled (manual). A live copy offers neither set-up nor
  direct gifts (`GIVING_ROUTE_UNAVAILABLE`).
- **Switching.** On the organisation's route panel, **Switch to Direct…** or **Switch to You collect…** (`giving_route.switch`,
  `giving.route`, a reason, a fresh code) is a serious action: a second approver confirms it, its
  owner is told by email and in the app, and the history keeps every switch. A gift copies its route when it starts,
  so gifts already started finish on the route they began on.
- **The refusals**, all `409`, in this order: `GIVING_ROUTE_UNCHANGED` (already on that route), `GIVING_ROUTE_UNAVAILABLE`
  (that route is not wired or switched on here), `GIVING_ROUTE_NOT_READY` (the organisation is not verified, or the new
  route's account is not ready), `GIVING_ROUTE_SWITCH_PENDING` (a switch is already waiting for its approver). A pending
  organisation cannot be switched: verify it first.
- **A lone holder acts alone, with the alert** (S12, owner decision, 11 Dec 2026). The serious-action rule stands: while
  `giving.route` is held by the owner role only, the owner switches alone, and the usual alert goes out. That is accepted
  on staging. Before `giving` or `giving_collect` goes on in production a second staff member must hold `giving.route`
  (the production checklist under "Giving: turning it on and off").
- **Money already held.** Switching to direct does not move money. Money TipMe holds for an organisation from You collect gifts
  is released by slice 3's rule (a held gift of an organisation on the direct route waits no longer), not by the
  switch itself. Direct gifts book the organisation's share as payable to it on the same ledger, and slice 3's
  withdrawals pay it out.
- **The owner's check.** `docs/runbooks/giving-direct-sandbox-check.md` (staging, the partner's sandbox, test money).

### Release day and after

1. **Nothing changes on deploy.** At start, each API and worker process writes any switch that has no row yet:
   from its old variable if that is set (`source: env`), otherwise from the code default (`source: default`). The
   first process to start wins, and the API and worker read the same values from the same file. The compose files
   still pass the old variables through for this one release, so the first start sees the server's current values.
2. **After that, the stored value wins.** A variable that is still set is ignored, and each start logs
   `feature_switch.env_ignored` naming it (never its value).
3. **Then delete the old lines** from `/srv/tipme/staging.env` and `/srv/tipme-production/production.env` once
   `/ops/switches` shows the expected values on that copy. The `.env.example` files no longer list them.
4. **Next release (follow-up):** remove the pass-through lines from `deploy/compose.*.yml` and the seed-only fields
   from the config schemas.

An unreadable switches table (an outage) never turns a feature on by itself: each process keeps the last value it
read, and before any read the code default, which is off for every money switch.

## Safety gates: stay in the environment

| Variable                                      | What it does                                                                 | Where     | Why it stays                                                                                                                                                                                                                                                                                |
| --------------------------------------------- | ---------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PAYMENTS_LIVE_ENABLED`                       | Whether checkout takes real money (bachs-live only)                          | A W P S   | The deploy script checks it together with `ALERT_WEBHOOK_URL` and compares it with what it was told to expect before any colour starts; the worker refuses to start live without the alert address. Moving it would take real money out of that check.                                      |
| `PAYMENT_PROVIDER`                            | mock, bachs-sandbox or bachs-live                                            | A W P S   | Chooses which credentials and adapter a process builds at start; production refuses mock and sandbox at start.                                                                                                                                                                              |
| `PAYMENT_WITHDRAW_ONLY_PROVIDERS`             | Providers that only pay out money already held (comma list, default empty)   | A W P S   | Which adapters a process builds beyond the active one; production refuses mock and mock_alt at start. Never set on production while only `bachs-live` exists.                                                                                                                               |
| `LIVE_CHECKOUT_HANDLES`                       | Who may take real tips while live payments are on                            | A P       | Part of the live-money gate with `PAYMENTS_LIVE_ENABLED` (live-activation runbook). A tunable, but moving it needs the owner's word (owner, 14 Nov 2026: stays).                                                                                                                            |
| `REWARD_CASH_BUDGET_MINOR_PER_MONTH`          | Monthly cash rewards budget                                                  | W P S     | Must be 0 in production until D-05; the worker refuses any other value at start.                                                                                                                                                                                                            |
| `DEPLOYMENT_MODE`, `RELEASE_KIND`, `NODE_ENV` | What this copy is (production, preview, test)                                | A W Web S | Decide what is allowed at all (mock providers, diagnostics, rehearsal settings) before anything else is read.                                                                                                                                                                               |
| `POINT_IN_TIME_RECOVERY`                      | Whether this copy keeps its own WAL and base backups                         | A S       | Describes the machine's backups; `/health/backups` and the watcher depend on it.                                                                                                                                                                                                            |
| `DIAGNOSTICS_ENABLED`                         | Development-only diagnostic routes                                           | A P S     | Mounted at start, refused in production; not a product feature.                                                                                                                                                                                                                             |
| `MAIL_DEFAULT_PROVIDER`                       | Mail provider until staff choose one in Providers                            | A W P S   | Already a fallback only: staff choose the provider in admin. The deploy refuses a missing value so production never mails a pretend inbox.                                                                                                                                                  |
| `BREVO_TRANSACTIONAL`                         | on: Brevo is offered in Providers for codes, receipts and alerts             | A W P S   | Owner, 23 Nov 2026: opt-in, off by default. Builds a provider at start, so it needs a restart; needs `BREVO_API_KEY` and `BREVO_WEBHOOK_TOKEN`. Staff still switch to Brevo by hand (a confirmed test, a reason, a fresh code); it becomes a backup only through `MAIL_FALLBACK_PROVIDERS`. |
| `MAIL_FALLBACK_PROVIDERS`                     | Automatic email failover: the backup provider(s), e.g. `brevo`; empty is off | A W P S   | Owner, 23 Nov 2026: empty by default, so nothing changes until it is set. Builds the failover group at start (a restart); a listed provider must be configured. Staff can still fix the provider or clear a trip in Providers (`admin-roles.md`, "Automatic email failover").               |
| `SITE_INDEXING`                               | Search engines may index this copy (built in: `PRODUCTION_SITE_INDEXING`)    | Web       | A staging copy must never be indexed; it is read while rendering metadata, before any API answer.                                                                                                                                                                                           |
| `NEXT_PUBLIC_PRETEND_DELIVERY`                | The pretend inbox and crash pages in a production build                      | Web       | Built into the web bundle; test copies only.                                                                                                                                                                                                                                                |
| `NEXT_PUBLIC_PREVIEW_GATE`                    | Sends credentials to the password-gated preview                              | Web       | Built into the bundle; describes the preview gateway.                                                                                                                                                                                                                                       |

### Withdraw-only providers: `PAYMENT_WITHDRAW_ONLY_PROVIDERS`

`PAYMENT_PROVIDER` stays the one active provider: new tips, withdrawals, refunds, disputes and webhooks. This setting
(a comma list, default empty, same names as `PAYMENT_PROVIDER` plus `mock_alt`) names providers that take **no new
tips** but still pay out money already held there, and still serve refunds, disputes, reconciliation and webhooks.

- **Never set on production while only `bachs-live` exists.** Production has no second provider to list; the key stays empty there.
- Startup refuses: `mock` or `mock_alt` on production; `mock_alt` outside `NODE_ENV=test` (a test-only second adapter);
  a duplicate or the active provider itself; a withdraw-only provider from the same partner as the active one in another
  environment (both Bachs names record as `bachs`, and the money tables carry no environment); each Bachs name has its
  own environment rule (`bachs-sandbox` is refused on production, `bachs-live` off it); a Bachs name without its API
  key, or (API only) its webhook secret.
- **Retiring a withdraw-only provider** (design §4): remove it from the list only once the ops screen shows no owner with
  money there and nothing open (payouts, refunds, disputes) through it for 30 days. Removing it early brings back the
  block for anyone with money there. Change the setting on the API, worker and preview together, then restart.

## Product switch that stays in the environment

| Variable               | What it does                                                           | Where | Why it stays                                                                                                                                                                                  |
| ---------------------- | ---------------------------------------------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LIVE_UPDATES_ENABLED` | Live updates over text/event-stream; off, the stream routes answer 204 | A P S | The owner's decision (14 Nov 2026): it is wired at process start, deciding whether each API copy opens a Redis subscriber and takes stream slots, so it stays a setting that needs a restart. |

## Display settings: moved to admin

The web app's two old settings (owner, 14 Nov 2026; on Vercel then, in the server's env file since 26 Nov 2026). Set at `/ops/switches`, under "What the web app shows",
with a reason and a fresh code (not money), audited, with history. The API serves them on its public
`/health/release` (`display`), which the web already reads; each web instance asks at most once a minute, so a
change shows within about a minute.

| Variable (old)         | Setting                | What it does                                                                        |
| ---------------------- | ---------------------- | ----------------------------------------------------------------------------------- |
| `PILOT_NOTICE`         | `pilot_notice`         | The pilot line where money moves; still shown only while payments are live          |
| `PRODUCTION_LAUNCH_AT` | `production_launch_at` | Before it, every page shows "coming soon"; none means TipMe is open (stored as UTC) |

- **Release day:** a display setting has no value until staff first set it. Until then the web keeps reading its
  own setting (the env file's line), so nothing changes on deploy. Once both are set at `/ops/switches`, delete
  the two lines from the env files.
- **If the API can't be read:** the web keeps the last value it read; with none, there is no pilot notice and no
  launch gate. That is what an unset `PILOT_NOTICE` and an unset `PRODUCTION_LAUNCH_AT` always meant.
- **The countdown check** (`tests/e2e/countdown.config.ts`, run by hand) runs the web app alone, so it starts a
  small stand-in API that answers "not set in admin", and the web keeps the run's `PRODUCTION_LAUNCH_AT`.

## Limits: set in admin

Stored with the display settings (the same table, reason, fresh code, audit and history), shown at `/ops/switches`
under "Limits". Each replaced no variable; while unset its default applies. Not served on `/health/release`.

| Setting                    | Default | Bounds      | What it does                                                                                                    |
| -------------------------- | ------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| `announcement_daily_limit` | 300     | 1 – 100,000 | Most announcement emails (tests included) queued in any 24 hours; at the limit a send pauses (`admin-roles.md`) |

## Tunables: code defaults, overridable

| Variable                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | What it does                                                                           | Where | Why it stays                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RATE_LIMIT_*` (21: quotes, intents, handles, analytics, reports, unsubscribe, avatars, cover designs, QR art, QR thumbs, bank resolve, bank read, business public, business note, live connect, auth, sign-in codes (`RATE_LIMIT_SIGN_IN_CODES_PER_HOUR`, default 60 per address, at most 1,000; an IPv6 /48 gets 10×), ops code, ops request, ops read, Studio drafts (`RATE_LIMIT_STUDIO_DRAFTS_PER_MIN`, default 60: saves, publishes and discards)) and `RATE_LIMIT_CODES_PER_NUMBER_PER_HOUR`, and `RATE_LIMIT_SIGN_IN_CODE_SPIKE_PER_HOUR` (default 1,000 sign-in codes an hour to addresses with no account before a staff issue opens; an alert only) | Per-address and per-person request limits                                              | A P S | Abuse protection (sign-in codes, bank look-ups). Owner, 14 Nov 2026: no deploy file names them; the code default is the value. The config keeps each as an optional override, for tests, e2e, drills and an emergency (add the line to the env file and the compose file).                                                                                                       |
| `PARTNER_QUOTE_CACHE_SECONDS`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | How long a withdrawal quote's provider answer is reused                                | A P S | As the rate limits: code default (30 s), overridable.                                                                                                                                                                                                                                                                                                                            |
| `BREVO_TRANSACTIONAL_SANDBOX`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | on: Brevo checks each code and receipt and delivers nothing                            | A W   | Code default (off), not a deploy setting, like `BREVO_SANDBOX` (announcements). Separate from it so staging can keep announcements dropped while sign-in codes really arrive. Production refuses to start with it on.                                                                                                                                                            |
| `MAIL_BREAKER_FAILURES`, `MAIL_BREAKER_WINDOW_MS`, `MAIL_BREAKER_REST_MS`, `MAIL_CODE_UNUSED_AFTER_MS`, `MAIL_CODE_WINDOW_MS`, `MAIL_CODE_MIN_SAMPLES`, `MAIL_CODE_UNUSED_RATIO`, `MAIL_CODE_TRIAL_CODES`, `MAIL_RESEND_WINDOW_MS`                                                                                                                                                                                                                                                                                                                                                                                                                             | Automatic email failover's numbers                                                     | A W   | Code defaults (owner, 23 Nov 2026): 3 send failures in 300000 ms rest a provider for 900000 ms; a code unused after 180000 ms counts as unused; at least 5 addresses given codes in 600000 ms with 0.6 of them using none rest it; 3 trial codes; an unused code asked for again within 600000 ms goes through the other provider. Read only with `MAIL_FALLBACK_PROVIDERS` set. |
| `LIVE_MAX_STREAMS`, `LIVE_HEARTBEAT_MS`, `LIVE_TIP_LIFETIME_MS`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Open streams per API process; the stream's heartbeat; a receipt stream's life (15 min) | A P S | Per-process capacity, sized to the machine.                                                                                                                                                                                                                                                                                                                                      |
| `BACHS_RESERVE_ALERT_MINOR`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | When the payment reserve counts as low                                                 | W P S | As the rate limits: code default (₦1,000), overridable.                                                                                                                                                                                                                                                                                                                          |
| `RECONCILE_INTERVAL_MS`, `RECONCILE_MIN_AGE_MS`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | How often and how late the worker asks about unconfirmed tips                          | W P S | Worker timing, read when its loops start.                                                                                                                                                                                                                                                                                                                                        |
| `SHUTDOWN_DRAIN_MS`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | How long a stopping API copy drains                                                    | A P S | Tied to the edge's health-check timing.                                                                                                                                                                                                                                                                                                                                          |
| `BACKUP_RETAIN`, `BASE_BACKUPS`, `BASE_BACKUP_RETAIN`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Staging backups kept                                                                   | S     | Read by the backup loop, which has no admin.                                                                                                                                                                                                                                                                                                                                     |
| `MAIL_FROM_DOMAIN`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `MAIL_REPLY_TO`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Mail senders                                                                           | W P S | Must match domains verified at the mail provider; a typo stops mail.                                                                                                                                                                                                                                                                                                             |

## Infrastructure: stays

| Variable                                                                                                                                                                                                         | What it does                                                 | Where       |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------- |
| `DATABASE_URL`, `MIGRATION_DATABASE_URL`, `DATABASE_ADMIN_URL`                                                                                                                                                   | Database roles (the URLs carry passwords: also secrets)      | A W P S     |
| `DATABASE_POOL_MAX`, `WORKER_DATABASE_POOL_MAX`, `DATABASE_POOL_CONNECT_TIMEOUT_MS`, `DATABASE_BUDGET_MARGIN`, `DATABASE_BUDGET_API_PROCESSES`, `DATABASE_BUDGET_WORKER_PROCESSES`, `DATABASE_BUDGET_REFRESH_MS` | Connection budget                                            | A W P S     |
| `REDIS_URL`, `QUEUE_PREFIX`                                                                                                                                                                                      | Redis and the queue/key namespace                            | A W P S     |
| `HOST`, `PORT`, `TRUST_PROXY_HOPS`, `API_HOST`, `ACME_EMAIL`, `HEALTH_BASE_URL`                                                                                                                                  | Listening and the edge                                       | A P S       |
| `WEB_ORIGIN`, `API_ORIGIN`, `WEB_REVALIDATE_URL`, `PREVIEW_COOKIE_DOMAIN`, `SITE_URL`, `NEXT_PUBLIC_API_ORIGIN`, `API_INTERNAL_ORIGIN`                                                                           | Origins and addresses                                        | A W Web P S |
| `TIPME_HOME`, `TIPME_VERSION`, `TIPME_BLUE_VERSION`, `TIPME_GREEN_VERSION`, `GIT_SHA`, `TIPME_BUILD_VERSION`, `TIPME_BACKUP_DIR`, `TIPME_OFFSITE_ENV_FILE`, `PG_ARCHIVE_MODE`, `PG_ARCHIVE_TIMEOUT`              | Deploy paths and versions                                    | A W Web P S |
| `MIGRATE_CONFIRM_DATABASE`, `MIGRATE_BACKUP_DONE`                                                                                                                                                                | Migration guards (the deploy script sets them)               | P S         |
| `LOG_LEVEL`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_TRACES_SAMPLER_RATIO`, `API_METRICS_PORT`, `WORKER_METRICS_PORT`, `OPS_TRACE_URL_TEMPLATE`, `SENTRY_ENVIRONMENT`, `NEXT_PUBLIC_SENTRY_ENVIRONMENT`             | Observability                                                | A W Web P S |
| `SES_REGION`, `ZEPTOMAIL_API_BASE`, `ZEPTOMAIL_BOUNCE_ADDRESS`, `SES_CONFIGURATION_SET`, `SES_CONFIGURATION_SET_UNTRACKED`, `SES_SNS_TOPIC_ARN`, `BACHS_PLATFORM_ORGANIZATION_ID`, `R2_ACCOUNT_ID`, `R2_BUCKET`  | Provider account identifiers (configured with their secrets) | A W P S     |
| `MAIL_PRETEND_DOMAINS`, `TRACE_PROBE_TEST_DELAY_MS`                                                                                                                                                              | Test copies only                                             | A W S       |
| `NEXT_RUNTIME`, `TIPME_BUILD_VERSION` (the deployed sha, a build arg)                                                                                                                                            | Set by Next.js and Vercel                                    | Web         |

## Secrets: stay

`STATUS_TOKEN_SECRET`, `AUTH_CODE_SECRET`, `WEB_REVALIDATE_SECRET`, `OPS_TOTP_KEY`, `MAIL_SEAL_KEY`,
`CHANGELOG_SIGNING_SECRET`, `RELEASE_CHECK_TOKEN`, `PREVIEW_PASSWORD`, `MOCK_PROVIDER_WEBHOOK_SECRET`,
`BACHS_SANDBOX_API_KEY`, `BACHS_LIVE_API_KEY`, `BACHS_WEBHOOK_SECRET`, `BACHS_PREVIOUS_WEBHOOK_SECRET`,
`BACHS_LIVE_WEBHOOK_SECRET`, `BACHS_LIVE_PREVIOUS_WEBHOOK_SECRET`, `ZEPTOMAIL_API_KEY`, `ZEPTOMAIL_WEBHOOK_KEY`,
`BREVO_API_KEY`, `BREVO_WEBHOOK_TOKEN` (announcements, and codes with `BREVO_TRANSACTIONAL=on`),
`SES_ACCESS_KEY_ID`, `SES_SECRET_ACCESS_KEY`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `SENTRY_DSN`,
`NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN`, `ALERT_WEBHOOK_URL` (the address is the credential), `BACKUP_KEY`,
`POSTGRES_PASSWORD`, `POSTGRES_RUNTIME_PASSWORD`, `POSTGRES_MIGRATOR_PASSWORD`, `POSTGRES_BACKUP_PASSWORD`.

## Counts

Counted on `dev` at 0a490475 (the two variables of open PRs are not on `dev`, so not counted).

| Class              | Variables                                                                   |
| ------------------ | --------------------------------------------------------------------------- |
| Secret             | 30                                                                          |
| Infrastructure     | 60                                                                          |
| Safety gate        | 13                                                                          |
| Product switch     | 11 (10 moved, `LIVE_UPDATES_ENABLED` stays); plus 2 registered for open PRs |
| Display setting    | 2 (both moved)                                                              |
| Tunable            | 34 (22 now code defaults only: 20 rate limits and 2 money tunables)         |
| **Total distinct** | **150**                                                                     |

| Deploy file                    | `dev` | After this change             | After the follow-up |
| ------------------------------ | ----- | ----------------------------- | ------------------- |
| `production.env.example` lines | 100   | 68                            | 68                  |
| `staging.env.example` lines    | 64    | 53                            | 53                  |
| `compose.production.yml` names | 99    | 77                            | 67                  |
| `compose.staging.yml` names    | 110   | 88                            | 78                  |
| Vercel (web) settings          | –     | 2 to delete once set in admin | –                   |

## The owner's answers (14 Nov 2026, on #216)

1. **Live updates** (`LIVE_UPDATES_ENABLED`) stays in the environment: it is wired at process start.
2. **The pilot notice and the launch time** move to admin as display settings (above), read by the web through
   `/health/release`, with the fallback above.
3. **`LIVE_CHECKOUT_HANDLES`** stays in the environment, next to `PAYMENTS_LIVE_ENABLED`.
4. **Rate limits and money tunables** leave the deploy files: the code defaults are the values, and the config
   keeps them as optional overrides for tests and emergencies.
5. **Team tips** is a money switch (a second person approves).

## Plan fees: TipMe's share per tip (owner, 18 Nov 2026)

Not a switch: two rates in basis points, Free and Pro, at `/ops/plan-fees` (table `plan_fee_rates`, append-only
history, read on every quote, no cache). They started at Free 500 (5%) and Pro 300 (3%), seeded by migration
`0118_plan_fee_rates` with a system audit row; with no row the coded defaults (`DEFAULT_PLAN_FEE_RATES`, the
same numbers) apply. A change is the serious action `plan_fees.change` (permission `fees.manage`, a reason, a
fresh code and a second person when one exists), audited as `plan_fees.changed` with from, to and approver. It
applies to new quotes only: a quote already shown keeps the fee it recorded, and paid tips and the ledger are
never touched. Bounds (owner, 18 Nov 2026): whole basis points 150 to 1000 (1.5% to 10%) on each plan, and Pro never above Free;
a move of more than 200 bps on either plan needs the explicit confirm (`confirmLargeChange` in the request, a
ticked box on the screen). Migration `0118` also cleared per-page deals no longer below the new rate (Free 500 and
up, Pro 300 and up), one `fee.capped` audit row each. A per-page fee staff set
(`fee.change`, ADR-0014) still wins below the plan's rate. Each personal withdrawal pays the partner's ₦50 from the amount,
unless an unused top-up or a fee waiver covers it (owner, 25 Nov 2026). Business tips use the staff member's own plan rate:
there is no separate business per-tip rate.

## Fee waivers: who pays the fees (spec 2026-11-23)

Not a switch: rules in `fee_waivers` (append-only history, read on every tip quote and every withdrawal
request, no cache). Each rule names a scope (a whole kind of account, or one account), a kind (`individual`,
`business`, `giving`), a fee (`tip` or `withdrawal`) and who pays:

- `tipme`: TipMe pays that fee. A waived tip is priced with no TipMe fee; a waived withdrawal is sent whole,
  with the fee topped up from the platform payment reserve, as for an unused top-up today.
- `account`: the normal rules. On one account it opts that account out of a kind-wide waiver.
- `inherit` (account rules only): the account follows its kind's rule.

An account rule other than `inherit` beats its kind's rule. With neither, today's rules apply: the plan rate
for tips (with any per-page rate and fee-free credits), and for withdrawals the person or business pays the fee on every withdrawal (profit guards, owner
25 Nov 2026) unless an unused top-up pays it. A rule may have an end date (within 24 months). A newer row for the same key replaces the older one from its start. Rows are never
edited. A change is the serious action `fee_waiver.set` (permission `fees.manage`, a reason, a fresh code and a
second person when one exists), audited with before and after. A kind-wide TipMe-pays rule asks the approver to
confirm its estimated monthly cost.

What is recorded:

- A tip quote records the rule (`tip_quotes.fee_waiver_id`) and keeps its terms if the rule ends before payment.
- A withdrawal records it on every part (`payouts.fee_waiver_id`). `waived_fee_minor` holds the one fee the
  account would have paid; it is 0 when TipMe was paying anyway (an unused top-up).

**The `business_payout_fee_absorbed` switch is retired.** Migration `0131_fee_waiver_carry_over` wrote one kind
rule (`business`, `withdrawal`, reason "Carried over from the switch") matching the switch's stored value: TipMe
pays if it was on, the business pays otherwise. It has a system audit row. The switch has left `/ops/switches`;
its stored row stays and nothing reads it, and `BUSINESS_PAYOUT_FEE_ABSORBED` seeds nothing.

**Before approving a kind-wide tip waiver, fund TipMe's balance at the partner** (§5). The processing on a
waived tip is charged to TipMe's own balance there. If that balance can't cover it, the partner may charge the
recipient instead (ADR-0004). While the active provider's latest reserve reading is low (payments) or
critical (You collect), new quotes ignore tip waivers and price normally until it recovers. Withdrawal waivers
are not paused.

## Card costs: when card is offered (owner, 26 Nov 2026)

Not a switch: three figures on the Plan fees page (`/ops/plan-fees`, section "Card costs"; `GET`/`POST
/v1/ops/card-costs`), stored in `card_cost_settings` (append-only history, migration `0129_card_cost_settings`,
no seed). With no row the coded defaults apply (`DEFAULT_CARD_COST`): card fee 2% (200 bps), 3D Secure fixed
cost ₦45 and margin ₦15. A tip checkout offers card only when TipMe's share of that tip covers card fee × amount +
fixed cost + margin; bank transfer is always offered, and Pro subscription checkouts keep both. The screen shows,
from the plan rates in force, the tip amount from which each plan offers card: the smallest whole naira from
which every whole-naira tip offers card, with TipMe's share priced exactly as the quote prices it (rounded half
up to the kobo; `cardOfferedFromNaira` in `@tipme/domain`). With the defaults: Free from ₦2,000, Pro from ₦6,000.
A change is the serious action `card_costs.change` (permission `fees.manage`,
a reason, a fresh code and a second person when one exists; a lone admin acts alone with the alert to owners),
audited as `card_costs.changed` with from, to and approver. Bounds: rate 0 to 10000 bps, amounts 0 or more, in
kobo; the cost already in force is refused. Checkouts read it as it was when the tip was quoted
(`cardCostAt(db, quote.createdAt)`, never cached), so a change applies to tips quoted after it. Change it when the
partner's card price or the exchange rate moves.

## Giving fees and limits (Giving slice 3a)

Staff settings for TipMe Giving, under permission `giving.fees`, behind the `giving` switch (404 when off).
Screens: Ops → Giving → Fees and Limits (`/ops/giving/fees`, `/ops/giving/limits`); an organisation's own fee
is on its page, in the Money panel (`/ops/giving/organisations/:id`). **Every change needs a second person**:
each is a serious action (a reason of 10 to 500 characters, a fresh code, another holder of `giving.fees`
approves in Approvals; a lone admin acts alone and the alert says so), audited. A change applies to gifts
that start or settle after it; a gift keeps the fee it started with. A change that is already in force is
refused. Reading needs no fresh code.

- **Gift fee per plan** (`giving_fees.change`; `GET`/`POST /v1/ops/giving/fees`; table `giving_fee_rates`,
  append-only history). What TipMe keeps of each gift, payment processing included: Free and Pro, each 150 to
  1000 basis points (1.5% to 10%). With no row the coded defaults apply: Free 3%, Pro 2.5%.
- **An organisation's own fee** (`giving_fee.set`; `POST /v1/ops/giving/organisations/:id/fee`;
  `giving_organisations.custom_fee_bps`). 150 to 1000 basis points; it overrides the plan rate on Free and Pro
  alike. Clearing it (set `null`) returns the organisation to the plan rate. Staff who are also admins of that
  organisation can't ask for its fee.
- **Limits** (`giving_limits.change`; `GET`/`POST /v1/ops/giving/limits`; table `giving_limit_settings`,
  append-only history). Four values, set together: the daily withdrawal limit (₦10,000 to ₦50,000,000, per
  organisation); the first withdrawal limit (from the minimum withdrawal up to the daily limit); the allowance
  with no wait (the first gifts an organisation receives arrive with no wait; 0 turns it off); and the release
  wait (0 to 168 hours, halved for each clean gift day). Defaults with no row: daily ₦2,000,000, first
  withdrawal ₦500,000, allowance ₦200,000, wait 24 hours.
- **Money panel** (`GET /v1/ops/giving/organisations/:id/money`, `giving.manage`). Read-only: the fee in force,
  each partner account apart (kind, status, last six of the reference, balance read from the partner, or
  "couldn't be read"), the bank (name, last four, name-check state), what TipMe holds for the organisation
  (`held_for_recipients`) and owes it (`organisation_payable`), and the release wait a gift settling now would get.
