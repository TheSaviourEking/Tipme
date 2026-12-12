# Dashboard Home in the poster style: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the dashboard Home screen in the approved "guards off" poster style. It ships behind a new switch, `dashboard_poster`, which is off by default, so production and staging keep today's Home until the owner turns the switch on.

**Architecture:**

- `app/dashboard/page.tsx` reads the switch on the server through the public `/health/release`, the same way as `page_studio`. It renders the new `PosterHome` or today's `DashboardHome`.
- `PosterHome` uses the data hooks today's Home already uses. Its state and copy come from pure functions in `lib/poster-home.ts`, which are unit-tested.
- The poster pieces live in `components/dashboard-poster/`, with one stylesheet scoped under `.dp`.

**Tech Stack:** Next.js App Router (client view inside the existing dashboard shell), CSS, `node --test` for unit tests, Playwright for e2e.

**Spec:** `.claude/skills/tipme-dashboard/` (#454):

- `SKILL.md`, with the type rule of 12 Dec at the top
- `DESIGN.md` §3 (loudness), §6 (type), §8 (layout) and §12 (facts)
- `SCREENS.md` §1 (Home)
- `COMPONENTS.md` for the exact CSS of the pieces
- `MOTION.md` §1 (entrances and count-up) and §9 (reduced motion)
- `reference/guards-off.html`, the source of truth for the look. Open it and click everything.

## Scope of this slice

**In:**

- the switch
- the Home poster head: chip, greeting, balance with the eye toggle and hold to withdraw, pending line, today sentence, three pills, two stamps
- the pile of the 3 latest notes on paper (static)
- the two tapes of the latest 12 tips
- the attention banner
- every Home state in `SCREENS.md` §1, plus loading and load failed
- below the poster, today's lower sections reused as they are

**Out (later slices, one PR each):**

- the 3D stage
- the coin pit
- the money-act overlay
- stickers
- draggable notes
- sound and haptics
- the screen-flood transition
- the new nav shell (pill tabs and phone tab bar)
- restyling the lower sections

## Global Constraints

- **Type (overrides the skill's older type table):**
  - Giant numbers: Manrope 600, tracking -.065em, line-height .86, no text-shadow. The `₦` sign is Manrope too.
  - Voice line: Manrope 500, `clamp(32px,4vw,54px)`, -.04em.
  - Sentence: Manrope 500, `clamp(23px,2.5vw,36px)`, line-height 1.14, -.035em, max 25ch. The highlight is one word in `--hl`, weight 700, with no black block.
  - DM Serif Display only on note paper.
- **Colour:** one loud colour, `#7A32F9`, plus black, white, cream and lilac. Home is L3 on the purple scene.
- **Money copy:**
  - "You keep N%" comes from the live plan rates (`lib/plan-fees-api`, as `components/landing/with-fees.tsx` does). Never write a literal 95% or 97%.
  - Never name the payment provider.
  - Never invent numbers or people.
- **Hold to withdraw:**
  - Holding the balance for **0.9 s** (or pressing Enter or Space on it) **goes to `/dashboard/withdraw`**. It never sends money from Home. Whether one gesture may send everything is still the owner's open decision (`DESIGN.md` §13.3).
  - The number cannot be held when there's nothing to withdraw, no bank is saved, or an identity check is needed.
- **Motion:** with reduced motion, nothing loops, nothing is hidden, and the count-up shows the final number at once. A refetch never animates the balance upwards unless the API value rose (reuse `useBalanceRose`).
- **Phones:** no sideways scroll at 390px. Every target is at least 44px.
- **CSS:** all new rules sit under `.dp` in `components/dashboard-poster/dashboard-poster.css`, linked by the dashboard layout (12 Dec, CI on #455: imported by `PosterHome`, the nav's Home prefetch preloaded it unused on every other dashboard page), so it adds about 3 KB gzip to dashboard pages and, scoped under `.dp`, changes nothing outside the poster Home.
- **Switch:** non-money (`money: false`), `default: false`, seeded by `DASHBOARD_POSTER_ENABLED`. Never turned on in production by this plan.

## Review Focus

1. **A recipient on You collect:** the balance must still carry the held-money notes today's Home shows (`CollectHeldNotes`). Pinned in Task 4.
2. **A failed `/v1/me/dashboard` read:** show the load-failed state, never `₦0`. A `₦0` would look like real money gone. Pinned in Task 2 (`posterHomeState` returns `'failed'`) and Task 4.
3. **The switch read failing or timing out:** fall back to today's Home, never a blank page. Pinned in Task 1.
4. **A long first name or a 9-digit balance at 390px:** no sideways scroll. The balance scales with `clamp` and keeps `nowrap`. Pinned in Task 5's e2e.
5. **A balance that is hidden with the eye:** it stays hidden after a reload (`localStorage` key `tm-hide-balance`, value `'1'`), and the hold still works. Pinned in Task 2 and Task 5.

---

### Task 1: The `dashboard_poster` switch, read by the web

**Files:**

- Modify: `packages/contracts/src/switches.ts`: add `'dashboard_poster'` to `FEATURE_SWITCHES` with a comment line, and an entry with label `'New dashboard Home'`, description `'Signed-in people see the new poster-style Home. Today’s Home stays for everyone while this is off.'`, `money: false`, `default: false`, `env: truthy('DASHBOARD_POSTER_ENABLED')`.
- Modify: `packages/contracts/src/release.ts`: add `dashboardPoster: boolean` to `ReleaseInfo`, with a doc comment.
- Modify: `apps/api/src/release/release.controller.ts`: read `featureOn(db, 'dashboard_poster')` and return it as `dashboardPoster`.
- Create: `apps/web/src/lib/dashboard-poster-switch.ts`, with `dashboardPosterOn(release: unknown): boolean`, shaped like `page-studio-switch.ts`.
- Create: `apps/web/src/lib/dashboard-poster-switch-api.ts`, with `getDashboardPosterOn(): Promise<boolean>`, shaped like `page-studio-switch-api.ts` (`connection()`, `no-store`, 3000 ms timeout, any failure is `false`).
- Test: `apps/web/test/dashboard-poster-switch.test.mjs`, `apps/api/test/health.test.mjs`.
- Regenerate: `docs/api/openapi.json` (`pnpm api:openapi`). Update any test that lists every switch. Search for `'bank_name_backfill'` in `*.test.*` and `tests/`.

**Interfaces:**

- Produces: `getDashboardPosterOn(): Promise<boolean>` for Task 5, and the `dashboard_poster` key that Task 5's e2e writes to `feature_switches`.

- [ ] **Step 1: Write the failing tests.** In `dashboard-poster-switch.test.mjs`:
  - `the switch is on only when the release says true`: `dashboardPosterOn({ dashboardPoster: true })` is `true`.
  - `anything unreadable is off`: `false` for `{ dashboardPoster: 'true' }`, `{}`, `null`, `undefined` and `'x'`.
  - In `health.test.mjs`: `/health/release` includes `dashboardPoster: false` by default.
- [ ] **Step 2: Run them and see them fail.** `cd apps/web && node --test test/dashboard-poster-switch.test.mjs` fails with a module-not-found error.
- [ ] **Step 3: Implement** the files above.
- [ ] **Step 4: Run them and see them pass.**
  - `cd apps/web && node --test test/dashboard-poster-switch.test.mjs`
  - `pnpm --filter @tipme/api test`
  - `pnpm api:openapi --check`
  - `pnpm typecheck`
- [ ] **Step 5: Commit** `feat(switches): dashboard_poster, off everywhere, on /health/release`.

### Task 2: Home's state and words as pure functions

**Files:**

- Create: `apps/web/src/lib/poster-home.ts`
- Test: `apps/web/test/poster-home.test.mjs`

**Interfaces:**

- Consumes: `DashboardSummary` and `ActivityRow` from `@tipme/contracts`, and the `withdrawableNow` input shape from `lib/withdraw-state.ts`.
- Produces, for Task 4:
  - `type PosterHomeState = 'loading' | 'failed' | 'new' | 'empty' | 'no_bank' | 'check' | 'ready'`
  - `posterHomeState(input: { summary: DashboardSummary | null; failed: boolean; tipCount: number | null; hasBank: boolean; needsCheck: boolean; withdrawable: bigint }): PosterHomeState`, applied in this order:
    1. `failed` gives `'failed'`.
    2. No summary gives `'loading'`.
    3. `tipCount === 0` gives `'new'`.
    4. `needsCheck` gives `'check'`.
    5. `!hasBank` gives `'no_bank'`.
    6. `availableMinor === '0'` gives `'empty'`.
    7. Otherwise `'ready'`.
  - `canHold(state: PosterHomeState, withdrawable: bigint): boolean`. True only for `'ready'` with `withdrawable > 0n`.
  - `greeting(firstName: string, now: Date): string`. Uses the Lagos hour (`Africa/Lagos`): before 12 gives `Good morning, <name>.`, before 17 gives `Good afternoon, <name>.`, otherwise `Good evening, <name>.`.
  - `keepLine(plan: 'free' | 'pro', rates: { freeBps: number; proBps: number } | null): string | null`. Returns `TipMe Pro · You keep 97% of every tip` for Pro at 300 bps, and `You keep 95% of every tip` for Free at 500 bps. Halves show one decimal (150 bps gives `98.5%`). `null` rates give `null`, and the chip is then not shown.
  - `todaySentence(state: PosterHomeState, todayMinor: string): { text: string; highlight: string | null }`:
    - `'new'` gives `Share your link. Your first tip lands right here.` with highlight `first tip`.
    - `'empty'` gives `Your balance is empty.` with no highlight.
    - Otherwise, today above 0 gives `<₦amount> came in today.` with the amount as the highlight.
    - Otherwise `Nothing yet today. Share your link to change that.` with highlight `Share your link`.
  - `pendingLine(confirmingMinor: string): string | null`. Returns `<₦amount> being checked. It joins your balance once it clears.`, or `null` at 0.
  - `HIDE_BALANCE_KEY = 'tm-hide-balance'`.

- [ ] **Step 1: Write the failing tests.** One `test()` per function, using the exact strings above:
  - `posterHomeState`: every branch, including `failed` winning over a present summary, and `new` winning over `no_bank`.
  - `greeting`: 11:59 and 12:00 Lagos time, given as UTC instants 10:59Z and 11:00Z.
  - `keepLine`: 300, 500 and 150 bps, and `null`.
  - `canHold`: `false` for `'ready'` with `0n`.
  - Format amounts with the existing `naira()` from `lib/money`, for example `'₦5,335'`.
- [ ] **Step 2: Run them and see them fail.** `cd apps/web && node --test test/poster-home.test.mjs`
- [ ] **Step 3: Implement** `lib/poster-home.ts`.
- [ ] **Step 4: Run them and see them pass.**
- [ ] **Step 5: Commit** `feat(web): poster Home state and words`.

### Task 3: The poster pieces and stylesheet

**Files:**

- Create in `apps/web/src/components/dashboard-poster/`:
  - `dashboard-poster.css`
  - `chip.tsx`
  - `giant-money.tsx`
  - `pill.tsx`
  - `stamp.tsx`
  - `note-paper.tsx`
  - `tape.tsx`
  - `index.ts`
- Test: `apps/web/test/dashboard-poster-css.test.mjs`

**Interfaces:**

- Produces:
  - `Chip({ children })`
  - `GiantMoney({ minor: string; hidden?: boolean; countUp?: boolean })`: renders `₦` and the grouped digits, with tabular numerals and `nowrap`.
  - `Pill({ tone: 'white' | 'black' | 'outline'; href?: string; onClick?: () => void; children })`: a `Link` when `href` is set, otherwise a `button`.
  - `Stamp({ label: string; value: ReactNode; change?: { text: string; tone: string } })`
  - `NotePaper({ name: string | null; text: string; tilt: number })`
  - `Tape({ items: { id: string; text: string }[]; tone: 'black' | 'white'; angle: number })`
- Port the CSS for these pieces from `COMPONENTS.md` and `reference/guards-off.html`:
  - tokens and the purple scene variables, scoped to `.dp`
  - the type values in Global Constraints (not the old extruded weight 800)
  - radii from `DESIGN.md` §8: card 32px, pill 999px, paper 3px, stamp 22px
  - reveal, count-up and tape scroll from `MOTION.md` §1, each turned off under `prefers-reduced-motion: reduce`
- Use the existing font CSS variables from `app/layout.tsx`, and add no new font files.

- [ ] **Step 1: Write the failing CSS test.** Read `dashboard-poster.css` as text:
  - `every rule is scoped to .dp`: each selector starts with `.dp`, or sits inside `@media` or `@keyframes`.
  - `the giant number follows the 12 Dec type rule`: the `.dp-giant` block has `font-weight: 600`, `letter-spacing: -0.065em` (or `-.065em`) and no `text-shadow`.
  - `reduced motion stops every animation`: there is a `prefers-reduced-motion: reduce` block that sets `animation: none` on the tape and reveal classes.
- [ ] **Step 2: Run it and see it fail.**
- [ ] **Step 3: Implement** the pieces and the stylesheet.
- [ ] **Step 4: Run it and see it pass.** Also run `pnpm typecheck` and `pnpm lint`.
- [ ] **Step 5: Commit** `feat(web): poster pieces for the dashboard`.

### Task 4: `PosterHome`

**Files:**

- Create: `apps/web/src/app/dashboard/poster-home.tsx` (the client view)
- Create: `apps/web/src/app/dashboard/use-hold.ts`
- Test: `apps/web/test/use-hold.test.mjs` (the pure timer core)

**Interfaces:**

- Consumes:
  - Task 2's functions and Task 3's pieces.
  - The hooks today's `home-view.tsx` uses: `useRecipient`, `usePanel('/v1/me/dashboard')`, `usePanel('/v1/me/activity')`, `useWithdrawalQuote`, `useBalanceRose`, `useCollectStatus`, `withdrawableNow`, `homeReminders`.
  - Notes, through `components/dashboard/week-notes.ts`: the 3 latest `status=paid&note=with` tips and their messages.
  - The live plan rates, through `lib/plan-fees-api`.
- Produces:
  - `export default function PosterHome()`
  - `holdProgress(startedAt: number, now: number, ms = 900): number`, clamped from 0 to 1. `use-hold.ts` exports it and the hook `useHold(onDone: () => void, enabled: boolean)`.

**Inputs to `posterHomeState`:**

- `hasBank`, `needsCheck` and `withdrawable` come from `withdrawState` and `withdrawableNow` in `lib/withdraw-state.ts`, with the same inputs today's Home passes. Home and Withdraw must never disagree.
- `tipCount` is the number of `kind === 'tip'` rows in `/v1/me/activity`, or `null` while it loads. Activity is newest-first, so 0 means no tip ever.

**Composition** follows `SCREENS.md` §1, items 1–8 and 11–12, and the Home grid in `DESIGN.md` §8, without the stage:

1. Chip: `keepLine`, or `Your page is offline` when the `page_offline` reminder is present.
2. Greeting.
3. `Your balance`, the eye button (`aria-pressed`, stored under `HIDE_BALANCE_KEY`), and `Hold the number to withdraw` only when `canHold` is true.
4. `GiantMoney` for `availableMinor`. While it can be held, it is a `button` with an accessible name of `Withdraw: hold for a moment, or press Enter`.
5. `pendingLine`, then `CollectHeldNotes` when on You collect.
6. `todaySentence`.
7. Pills, depending on the state:
   - Withdraw (white, `/dashboard/withdraw`)
   - Share link (black, copies the page link the way today's Home does)
   - Show QR (outline, `/dashboard/qr`)
   - `'no_bank'`: the white pill reads `Add a bank account to withdraw` and goes to the existing bank settings route.
   - `'new'`: only Share link, as the primary pill.
   - Page offline: a black pill `Put my page back online`, using the same action as today's reminder.
8. Stamps: Today against yesterday and This week against last week, using `change()` from `lib/money`. None in `'new'`.
9. Notes pile: up to 3 `NotePaper`, tilted -3, 2 and -1. In `'new'`, a single placeholder reading `Your first note will land here.`
10. Two crossing tapes with the latest 12 tips from activity: the amount and the supporter label or `Someone`.
11. Attention banner from `homeReminders`, except for `page_offline`, which the chip handles.
12. Below the poster, the existing `TrendChart`, `ActivityList`, `Moments` and `RecapTeaser` blocks, unchanged, in a plain section.

**Other states:**

- `'loading'`: the poster frame with `Skeleton` in place of the number.
- `'failed'`: the existing `LoadFailed`.

- [ ] **Step 1: Write the failing test** for `holdProgress`: 0 at the start, 0.5 at 450 ms, 1 at 900 ms and at 2000 ms, and 0 for a `now` earlier than `startedAt`.
- [ ] **Step 2: Run it and see it fail.**
- [ ] **Step 3: Implement** `use-hold.ts` and `poster-home.tsx`. Releasing before 0.9 s cancels the hold, and the progress shows as a fill on the number. Enter or Space goes straight to Withdraw.
- [ ] **Step 4: Run** the unit test, `pnpm typecheck` and `pnpm lint`.
- [ ] **Step 5: Commit** `feat(web): the poster Home view`.

### Task 5: Choose the Home on the server, prove it in the browser, and open the PR

**Files:**

- Modify: `apps/web/src/app/dashboard/page.tsx`. It becomes an async server component: `(await getDashboardPosterOn()) ? <PosterHome /> : <DashboardHome />`. Keep `export const instant = false`.
- Test: `tests/e2e/dashboard-poster-home.spec.ts`

- [ ] **Step 1: Write the failing e2e.** Behaviour only, with no screenshot assertions:
  - Turn the switch on in `beforeAll` and off in `afterAll`, using the `INSERT … ON CONFLICT` pattern in `tests/e2e/studio-page.spec.ts:832`.
  - Tests:
    - `with the switch off, Home is today's Home`: a known element of `home-view.tsx` is visible and `.dp` is absent.
    - `a new account sees ₦0, the first-tip sentence and Share link`.
    - `the balance cannot be held with nothing to withdraw`: no `Hold the number to withdraw` text, and the number is not a button.
    - `after a tip, holding the balance opens Withdraw` (`@mobile` too): use `tipAsVisitor`, wait for the tip to clear, and if there's no bank, assert the `Add a bank account to withdraw` pill instead. Then press Enter on the number and expect `/dashboard/withdraw`.
    - `hiding the balance survives a reload`.
    - `no sideways scroll at 390`: `fitsViewport`.
- [ ] **Step 2: Run it in a lane and see it fail.**
  ```
  cd /Users/dev/Workspace/SynqHQ/Tipme/.claude/worktrees/dashboard-home && E2E_LANE=6 TIPME_TEST_DATABASE=tipme_test_lane6 pnpm exec playwright test tests/e2e/dashboard-poster-home.spec.ts --retries=0
  ```
- [ ] **Step 3: Implement** the `page.tsx` switch.
- [ ] **Step 4: Run it until it passes,** then with `--repeat-each=3`. Then run `dashboard*.spec.ts` with the switch off to show today's Home is unchanged.
- [ ] **Step 5: Screenshots.** Take phone (390×844) and desktop (1440×900) shots, each next to `reference/guards-off.html`, for the states ready, new and no bank. Upload them to `pr-assets/pr-N/`.
- [ ] **Step 6: Push and open the PR.**
  - Run `pnpm api:openapi --check` first.
  - Push one at a time, with `caffeinate`, and confirm with `ls-remote` afterwards.
  - The PR body lists what's in and out of this slice, the differences from the reference that couldn't be closed, and that the switch is off everywhere.
  - Commit `feat(web): poster Home behind dashboard_poster`.
