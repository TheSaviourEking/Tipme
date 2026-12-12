# TipMe dashboard: every screen

For each screen: its **job**, its **giant thing**, its **level and scene** (see `DESIGN.md` sections 3 and 5), its **composition**, and its **states**. "In reference" means it exists in `reference/guards-off.html` and must match it. "Not in reference" means design it with the method in `DESIGN.md` section 4 and the notes here.

Inventory source: the live dashboard at `usetipme.xyz/dashboard`, read in December 2026, plus the prototype. The codebase wins if it has more.

Legend: ✅ in reference · 🟡 partly in reference · ⬜ not in reference yet.

---

## 0. Coverage map

| Area | Route | Status |
|---|---|---|
| Home | `/dashboard` | ✅ |
| Tips feed | `/dashboard/tips` | ✅ |
| Tip detail | `/dashboard/tips/[id]` | 🟡 sheet only; needs a full-page version for deep links |
| Earnings | `/dashboard/earnings` | ✅ |
| Withdraw | `/dashboard/withdraw` | ✅ |
| Campaigns | `/dashboard/campaigns` | ✅ |
| My QR | `/dashboard/qr` | 🟡 5 styles of ~25; no full screen or print card |
| Settings | `/dashboard/settings` | 🟡 calm version of 7 sections; several live features missing (below) |
| Page Studio | from Settings › My page | ⬜ |
| Weekly report | `/dashboard/reports/[week]` | 🟡 sheet only |
| Monthly recap | `/dashboard/reports/month/[month]` | 🟡 sheet only; no share card |
| What's new | `/dashboard/whats-new` | 🟡 placeholder cards |
| Get help | `/dashboard/help` | 🟡 FAQ only; live has request types and "Your requests" |
| Notifications | bell | 🟡 sheet |
| Create your business | `/dashboard/business/apply` | ⬜ |
| Business home, locations, staff, splits | `/dashboard/business` | ⬜ |
| Pro upgrade and checkout | `/pro`, Settings › Plan | 🟡 plan cards only |
| Sign-in, verification codes, recovery inside the dashboard | Settings › Sign-in and security | 🟡 |
| Money moments | overlay | ✅ three; six more listed in `MOTION.md` |
| Errors, offline, 404 inside the dashboard | — | ⬜ |
| Admin dashboard | not live at `/admin` | ⬜ everything |

---

## 1. Home ✅

- **Job:** see what I have and take it, or share to get more.
- **Giant thing:** the balance. It can be held to withdraw.
- **Level / scene:** L3, purple.
- **Composition, top to bottom:**
  1. Chip: the special-date line (festive, Valentine's, Independence Day) or "TipMe Pro · You keep 97% of every tip".
  2. Serif greeting by time of day: "Good morning, Saviour."
  3. "Your balance" label, eye button to blur it, "Hold the number to withdraw".
  4. The balance: `₦` in serif, digits at `19.6vw`, extruded in black, counting up.
  5. "₦5,335 being checked. It joins your balance once it clears." when anything is pending.
  6. Serif sentence about today.
  7. Three pills: Withdraw (white), Share link (black), Show QR (outlined).
  8. Two stamps: Today, This week, each with the change against the previous period.
  9. Top right: the 3D stage. Lower right: a pile of the three latest notes on clipped paper, draggable.
  10. Stickers: heart, coin, bell on the edges.
  11. Two crossing tapes with the latest twelve tips.
  12. Attention banner if needed (recovery email, identity check).
  13. Coin pit: "Your balance, in coins."
  14. Below: Your numbers (Today, This week, Last 7 days chart), Your tips (latest five, latest note on paper, page card), Moments, all-time count with last week's and last month's report links, the business band.
- **States:**
  - New account: `₦0`, sentence "Share your link. Your first tip lands right here.", a single paper placeholder "Your first note will land here.", no stamps, no coin pit, primary pill "Share link".
  - Balance empty after withdrawing: `₦0`, "Your balance is empty.", empty black pit.
  - No bank yet: the number cannot be held; a white pill "Add a bank account to withdraw" replaces Withdraw.
  - Identity check needed: banner "Confirm it's you to withdraw"; number cannot be held.
  - Page offline: chip reads "Your page is offline"; a black pill "Put my page back online".
- **Open:** the lower half repeats Today and This week. Either remove "Your numbers" on Home or keep it; the founder preferred the longer version over the cut one.

## 2. Tips ✅

- **Job:** read what people said and see every tip.
- **Giant thing:** the tip count with a serif "tips" unit. (A version that used the latest note as the giant thing was rejected; keep the number.)
- **Level / scene:** L3, lilac.
- **Composition:** chip "Newest first"; "Every tip. Every note."; count; sentence "176 came with a note. You keep 97% of every one."; stamps Today and This week; black tape of recent quotes; filter chips (All, With a note, Anonymous, From abroad, Being checked) with counts; "On ropes | No ropes"; search; CSV; then the rope feed.
- **Feed:** notes on clipped paper, tips without notes as black pills with clips, 33 at a time, then "Load more" (prototype shows a note about the CSV; production should paginate).
- **States:** nothing matching a filter ("Nothing matches. Try another filter or search."); no tips at all (one paper placeholder on a rope and "Share my link"); loading (ropes draw first, cards drop on).
- **Tap a card:** tip detail sheet.

## 3. Tip detail 🟡

- **Job:** understand one tip.
- **Giant thing:** the amount.
- **Level:** L1 sheet from the feed; **L3 page on lilac** when opened by link or notification.
- **Contents:** who, amount, status tag; the note on clipped paper; You keep / TipMe fee / They paid (if from abroad) / When / Came from; the three-step status; "Show this note on my page"; "Something wrong with this tip?" which opens a help request prefilled with the tip.
- **Full page adds:** a tape of other notes from the same day; "Back to tips".
- **States:** checking (steps two and three greyed), held (red "Held" tag and the reason), disputed (black banner "Our team is looking into this tip."), refunded.

## 4. Earnings ✅

- **Job:** see how it's going over time.
- **Giant thing:** the total kept for the chosen range.
- **Level / scene:** L3, ink.
- **Composition:** chip "After TipMe's fee · Lagos time · Last 12 weeks"; "What you've earned."; total in white with purple extrusion; "kept from 99 tips. Last 12 weeks."; Weeks / Months / Years switch and CSV; the coin-stack chart in a 40px black block; purple tape with where tips came from; four stamps (Supporters gave, Average tip, Fees paid, Best week); then "Where tips came from" bars and the Pro card ("Pro kept ₦16,115 more for you" or the Free version with the upgrade pill).
- **States:** no earnings in range ("Nothing in this range yet."), Free plan variant, year view with fewer bars.

## 5. Withdraw ✅

- **Job:** send money to my bank.
- **Giant thing:** the amount being sent, typed or filled by holding the circle.
- **Level / scene:** L3, purple.
- **Composition:** chip "Usually within about 30 minutes"; "Send it home."; "How much?"; the giant amount field starting at `₦0`; chips 25% / 50% / All of it; "Available: ₦199,800"; bank row with Change; black "Continue"; the hold circle to the right (under the amount on phones); then three cards: Your withdrawals, the tipme → Your bank wire, Why money is sometimes held; tape of past withdrawals.
- **Confirm sheet:** "Check and confirm": amount, To, Name on account, Arrives, Left in your balance, and a hold bar "Hold to withdraw". Then the money act.
- **States:** no bank (white pill "Add a bank account" and the add-bank sheet with bank picker, 10-digit account number and name check); identity check needed ("Confirm it's you first" and the three-step sheet); details being checked (amber tag); nothing to withdraw; amount over balance; withdrawal on its way (history row with amber tag); held; failed.
- **Open:** two holds in a row (circle, then bar). Consider a plain tap on the confirm sheet.

## 6. Campaigns ✅

- **Job:** see which place brings in tips, and add places.
- **Giant thing:** total visits in the last 30 days, with a serif "visits" unit.
- **Level / scene:** L3 header on ink, L0 table below.
- **Composition:** chip "Last 30 days · 3 of 20 places used"; "Put it where people are."; count; sentence; purple "New campaign" pill; bell sticker; purple tape of places with visit counts; then a quiet card with the table (Campaign, Link, Visits, Tips, Received, copy and QR buttons) and the privacy note about "Fewer than 3".
- **New campaign sheet:** name the place, live link preview, Create. Burst on success.
- **States:** only the page link exists; 20 of 20 used (pill disabled with the reason); a campaign with under 3 tips.
- **Not yet designed:** rename, pause and delete a campaign; a per-campaign page with its own QR and chart.

## 7. My QR 🟡

- **Job:** get my code in front of people.
- **Giant thing:** the words "Scan me." beside the code on clipped paper.
- **Level / scene:** L3 header, L2 controls, lilac.
- **Composition:** chip "Print it · Stick it · Show it"; "Your QR code."; "Scan me."; sentence with the handle highlighted; tape (Scan to tip, @handle, No app, No account, Two taps); the code on tilted paper with a heart sticker; controls card (Which link, Style, Colours, Card, "Scan to tip" frame switch, Download PNG, SVG for print, Copy link).
- **Live product has, and the build must include:**
  - Style groups: Purple, Clean, Patterns (Heart modules, Jewel, Cross-stitch, Raised keys, Petals, Stone chips, Coin, Heart shape, Liquid, Pillars, Diamond, Sparkle, Circles, Leaf), gradients (Dusk, Lagoon), Naira centre, Cards, Photo, Photo mosaic.
  - Print card, Show full screen, Download image.
- **How to design the rest:**
  - Styles as a horizontally scrolling strip of square thumbnails on white, grouped by small labels, selected one ringed in purple, Pro ones with a lock.
  - **Show full screen** is its own L3 moment: black screen, the code as large as the screen allows, "Scan to tip" in serif above, the handle below, brightness hint, tap anywhere to close. This is the screen a barber holds up.
  - **Print card** opens a paper-sized preview on a clipped sheet with trim marks, a size choice (table tent, sticker, A6) and Download.
- **States:** "Drawing your design…" while a style renders (the paper stays, the code fades); Free plan with locked styles; a campaign selected.

## 8. Settings 🟡

- **Job:** change one thing and leave.
- **Level / scene:** L1, base. Serif "Settings." headline. Section nav on the left (a scrolling pill row on phones).
- **Sections and everything inside them (from the live product):**
  1. **My page:** live/offline switch and link; **Page Studio** entry; photo (change, drag, remove); About you (display name, what you do, bio 280, show bio); Your links (add by pasting, quick-add TikTok, Facebook, Instagram, YouTube, X, WhatsApp channel, more; show links); **Your username** (change, with "3 changes" rule).
  2. **Make it yours:** **Tip amounts (Pro)**: up to four amounts, smallest tip, which amount the page starts on; **Cover**: change cover, animated covers (Drifting, Rising, Ripple, Pulse, Night sky, Sunrise), "Or choose a design" with about 24 named designs, "Let TipMe pick"; **What supporters see** preview; **Your thank-you**: line, card style (Paper, Violet, Night), sign it with your name; **The supporter's receipt** preview.
  3. **Getting paid:** payments status ("Ready to receive tips"), bank (bank, account number), identity check status.
  4. **Notifications:** Emails (per type), **Pop-ups and sound** for new tips.
  5. **Sign-in and security:** your email (change with a code sent to the new address), phone numbers coming soon, show email on page, recovery email (with code), devices (this device, others, sign out, sign out of all others).
  6. **Plan:** current plan, Pro benefits, price, upgrade or switch; Business.
  7. **Your data and page:** download data, take page offline, close account.
- **Design rules:** each group is a 32px card with a 20px title and one sentence. One primary pill per card ("Save changes"). Anything that is a preview of something supporters see goes in a phone frame or on paper. Destructive actions are red-tinted pills at the bottom, confirmed in a sheet.
- **States:** saved (toast), invalid field (red hint, shake), code sent (six-box code entry in a sheet), username taken, changes left: 0 ("Our team can help."), Pro-locked groups, account with money cannot be closed ("Withdraw ₦199,800 first").

## 9. Page Studio ⬜ (and cover, thank-you, receipt)

- **Job:** make my tip page mine.
- **Giant thing:** the page itself in a phone frame, live.
- **Level / scene:** L2, lilac.
- **Composition:** serif "Make it yours."; the phone at centre left, large; to its right, a column of choices as tappable stamps and swatches: page style, block order (drag paper strips to reorder), cover (a strip of thumbnails; animated ones play on hover), colour, thank-you card style (three small cards: Paper, Violet, Night). Changes apply to the phone at once. "TipMe checks every change, so your page stays readable on every phone" appears as a small serif line.
- **Edit in place:** tapping the name, what you do, bio or an amount in the phone lets you type there; amounts under the smallest tip are raised with a toast.
- **Thank-you and receipt:** shown as two clipped papers beside the phone: what the supporter sees after tipping, and their receipt.
- **States:** Free plan (choices visible, locked, with what Pro adds); a change that fails the readability check ("That colour makes your name hard to read. We kept the last one."); unsaved changes bar; saved.
- **Moment:** saving a new look plays a short wipe across the phone only.

## 10. Reports 🟡

### Weekly: "Your week, 2 Nov to 8 Nov"
- **Job:** feel the week and share it.
- **Giant thing:** what you received that week.
- **Level / scene:** L3, purple.
- **Composition:** chip with the dates; serif "You got 11 tips."; the amount; stamps (Tips, Notes from supporters, Best day); a seven-bar chart on a black block; the week's notes on a rope; pills "Share my week" and "See all tips"; tape.
- **Share card:** a 4:5 poster: purple, `tipme` wordmark, "My week on TipMe", the amount extruded (or hidden), tip count, a heart sticker. Preview it on clipped paper; Share and Download.

### Monthly: "Your November recap"
- Same grammar on ink: amount, tips, average tip, best week, "₦0 the month before" comparison stamp, the month's best three notes, "Your card" with "Show my total on the card" switch, "Share my month", "See your earnings".
- **States:** a week or month with nothing ("A quiet week. Your link is still live."), first ever week.

## 11. What's new 🟡
- **Job:** see what changed.
- **Level / scene:** L3 header on purple, then L1.
- **Composition:** serif "What's new."; the latest entry's headline as the giant words (short), its date as the chip; then entries as clipped papers on a single rope, newest first, each with a date, a title and two lines; tags "New", "Pro", "Fixed".

## 12. Get help 🟡
- **Job:** get a person to fix something.
- **Level / scene:** L1, base. Serif "We've got you."
- **Composition:** "Pro requests are answered first." as a small tag for Pro; "What do you need help with?" as four large stamps (A withdrawal, A tip, My account, Something else); choosing one opens "Tell us what happened" with a textarea and, for tips and withdrawals, a picker of recent ones on paper slips; "Send to TipMe support"; **Your requests** list with status tags (Open, Waiting on you, Solved); quick answers below.
- **States:** none yet ("None yet."), sent (toast and the request appears on top), reply received (purple dot on the tab and a banner).

## 13. Notifications 🟡
- Sheet from the bell. Rows with a black icon tile, bold line, one line, time. Unread rows tinted purple. Types: tip landed, withdrawal landed, on hold, released, weekly report ready, monthly recap ready, new feature, support reply. Tapping a money one opens its moment at the landing beat.

## 14. Pro ⬜
- **Job:** decide to pay.
- **Giant thing:** the price, struck-through old price beside it once confirmed.
- **Level / scene:** L3, purple.
- **Composition:** serif "Keep more of every tip."; price; sentence "On Pro you'd have kept ₦16,115 more in the last 12 weeks." using their real numbers; a row of what unlocks, each as a sticker-topped stamp (own minimum, four amounts, page styles, all QR styles, covers, insights, answered first); one white pill.
- **Checkout:** L1 sheet. **Success:** the "You're Pro." moment; locks across the app open.
- **States:** already Pro (renewal date, Switch to Free), payment failed, price unconfirmed (see `DESIGN.md` section 12).

## 15. Business ⬜

Live today: "Create your business" (business name, address on TipMe `/b/your-business`, first location name and address, street address, contact name, email, optional phone, Create business) and an empty `/dashboard/business`.

- **Create your business:** L2 on ink. Serif "One QR for each place." The form is one card of three short steps (Business, First location, Contact). Beside it, a live preview: a table-tent QR card on paper with the business name, updating as they type. Success: burst and "Shared out"-style stamp "OPEN".
- **Business home:** L3 on ink. Giant thing: tips received across all locations this week. Stamps: per-location totals, ranked. Tape: latest tips by location. Below: Locations (each a clipped QR card you can open), Staff (rows with a share percentage), Splits.
- **Location page:** its QR (full screen and print), its tips on a rope, its staff.
- **Staff and splits:** L1/L0. A table of staff with share, status and what they've received; "Split now" or a schedule. The split moment: coins fan from the business node to each staff node.
- **States:** no locations, no staff, a staff member without a TipMe account (invite), a split with a remainder.
- **Unconfirmed:** business per-tip fee, how splits are calculated, staff roles. Ask before building.

## 16. In-dashboard errors ⬜
- **404 inside the dashboard:** base scene, L1. Serif "We can't find that page." Giant words "Lost." with a heart sticker. Pills: Go home, My tips.
- **Something broke:** black. "That didn't load." One pill "Try again", one link "Tell us". Never show a stack trace or an error code as the headline.
- **Offline:** paper banner; last data stays visible; money actions disabled with the reason.
- **Signed out mid-session:** L1 sheet asking for the sign-in link or code; return to the same screen after.

---

## 17. Admin dashboard ⬜

The admin tool was not reachable (`/admin` returned 404 in December 2026), so the screens below are derived from what the product does. **Confirm the real list of admin jobs with the founder before building.** The design rules are firm; the inventory is a proposal.

### Rules for admin
- Same language, turned down. Default **L0** on the base scene, with an **L3 band** at the top of any screen whose number matters today. Money queues use the ink scene for the band.
- Same props, different jobs: **stamps** for queue counts, **tape** only on the overview, **paper slips** for the thing being reviewed (a tip, a withdrawal, an identity document, a note), **slammed stamps** for staff decisions: RELEASED, REFUNDED, VERIFIED, REJECTED, SUSPENDED.
- No coin pit, no stickers, no sparks, no heart cursor, no sound by default. Hover feedback stays.
- Every destructive or money-moving action is a **hold**, names the person and the amount on the button ("Hold to release ₦20,000 to @chidi"), requires a reason, and writes to the audit log.
- Tables: 12.5px upper headers, 52px rows, tabular numbers right-aligned, one status tag per row, the row's primary action as a small black pill on the right, everything else in a row sheet. Filters are chips. Search is always in the top row.
- Density: 15px body, 10px gaps, no rotation on rows. Bulk actions appear in a black bar at the bottom when rows are selected.
- People's data: show handles and first names by default; reveal full details in the row sheet; never show full bank numbers.

### Proposed screens
| Screen | Job | Giant thing (L3 band) | Main content |
|---|---|---|---|
| Overview | What needs me now | Count of items waiting, "14 need you." | Stamps per queue (On hold, Identity checks, Disputes, Help requests, Failed withdrawals); tape of live events; today's volume chart |
| Withdrawals | Move or stop money | Amount on hold | Queue with status chips (On its way, Held, Failed); row sheet with the slip, the account, history, Release / Retry / Refund to balance |
| Identity checks | Verify people | Number waiting | Queue; row sheet with submitted details on paper, match result, Verify / Ask again / Reject |
| Tips | Find and fix a tip | Today's tips | Search by handle, amount, date; row sheet like the creator's tip detail plus payer currency and campaign; Refund |
| Disputes | Resolve a dispute | Open disputes | Queue with age; row sheet with the tip, both sides' messages on paper, decision with reason |
| People | Look someone up | — (L0) | Search; profile sheet: page, plan, balance, tips, withdrawals, devices, handle changes left; Suspend / Reinstate; change handle beyond the limit |
| Businesses | Review and support | Businesses waiting | Applications queue; business sheet with locations, staff, splits |
| Help requests | Answer people | Open requests, Pro first | Inbox by type; thread on paper; reply; link to the tip or withdrawal |
| Pages and content | Keep pages safe | Flags waiting | Reported pages, photos, bios, notes; hide a note, take a page offline |
| Plans and pricing | Manage plans | — | Pro and Business subscribers, failed renewals, price settings |
| What's new | Publish updates | — | Editor for changelog entries with a preview on paper |
| Audit log | See who did what | — | Time, staff member, action, target, reason; filter by person and type; read-only |
| Staff and roles | Control access | — | Staff list, roles, last seen, sign out everywhere |

### Admin states
Empty queue ("Nothing waiting. Go outside." in serif, one heart sticker allowed), another staff member is viewing this item (amber tag on the row), action failed (black banner, nothing changed), action needs a second approver (if the business wants one; ask).

---

## 18. Checklist for any screen you add

- [ ] One job, one giant thing, one sentence, one primary action in the first screenful.
- [ ] Level and scene chosen; neighbours don't share a colour.
- [ ] Props mean what they mean in `DESIGN.md` section 7; three kinds at most.
- [ ] Below the fold uses props or a quiet card, not a second poster.
- [ ] Every state in `DESIGN.md` section 10 that can happen here is designed.
- [ ] Phone layout: the giant thing and the action are visible above the tab bar.
- [ ] Works with reduced motion, lite mode and sound off.
- [ ] Any money change has a moment tied to a real event.
- [ ] Copy follows the voice and the confirmed facts.

---

## Update, 12 December 2026: what is now designed, and the real admin

### Creator and business screens now in `reference/every-screen.html`
Built on top of `guards-off.html`. Routes: `#/week`, `#/month` (reports with share card and "Show my total on the card"), `#/studio` (Page Studio: edit name, bio and amounts on the phone itself; covers; page colour; thank-you card Paper/Violet/Night; supporter receipt), `#/pro`, `#/business` (create form with live table card, then home with locations, staff shares, split), `#/help` (four request types, Your requests, quick answers), `#/news` (changelog on a rope), QR "Show full screen" and "Print card", and a 404 (`Lost.`).
Still not designed: tip detail as a full page, offline state, first-tip / record / milestone money moments, failed withdrawal.

### The real admin (usetipme.xyz/ops), replacing the proposed list above
Gate: authenticator code to enter. Some pages ask for a **fresh code** again ("so an unattended laptop can't do it").
Serious actions wait for a **second person** with the same permission; if nobody else can approve, they run at once and the log says "Acted alone".
Contacts are **hidden**; revealing one needs a reason, which is recorded.

| Group | Route | Screen |
|---|---|---|
| Now | /ops | Overview: withdrawals switch, pending approvals, staff activity, money this week vs last, payment reserve, tipping funnel, reliability, page speed against budgets, recipients |
| Now | /ops/approvals | Waiting, History |
| Now | /ops/issues | Inbox. Status: Open/Resolved/All. Kind: Money/Account/Info |
| Now | /ops/search | Username, name, or end of a tip / withdrawal / ledger reference |
| People | /ops/users | People. Plan, Page (Live/Offline/Suspended/No page yet), Payouts, joined dates, List/Grid |
| People | /ops/businesses | Waiting/Verified/Paused |
| People | /ops/pages | Find a page; plan, tip amounts, minimum |
| People | /ops/usernames | Reserved names, check a name (fresh code) |
| People | /ops/referrals | BRMs and their counts |
| Money | /ops/pro-price | Prices: Personal Pro, Business (fresh code) |
| Money | /ops/plan-fees | Fees (fresh code); /ops/plan-fees/waivers Fee waivers |
| Money | /ops/collect | You collect: money TipMe holds for recipients |
| Money | /ops/split-accounts | Money held at more than one provider |
| Platform | /ops/switches | Feature switches |
| Platform | /ops/providers | Email providers, automatic failover |
| Platform | /ops/email | Every email sent |
| Platform | /ops/visibility | Anonymous visit analytics, 28 days |
| Platform | /ops/market | Hand-recorded outside observations |
| Record | /ops/audit | Audit log, cannot be changed |
| Record | /ops/changelog | Merged changes; All/Drafts; publish to What's new |
| Record | /ops/announcements | One email to many; needs a second person |
| Staff | /ops/staff/people, /ops/staff/roles, /ops/staff | Staff members, Roles, Your access |

### Admin design rules (see `reference/admin.html`)
The first admin attempt was rejected ("falling out of style"): it was a sidebar, a boxed colour band and white cards, written by hand to look similar. **Do not approximate. Build admin from the same code as the creator dashboard.**

- Same shell: pill nav across the top (no sidebar), full-bleed scene colour for the whole page, the giant "tipme" at the foot. A thin black strip above the nav says "Admin · Staff area · every view and action is recorded".
- Every screen opens with the same poster head as the creator screens (`lhd`): chip, serif voice line, one giant word or number with the extruded shadow, one serif sentence with a highlight, a sticker in a corner. The giant thing is the answer staff came for ("Withdrawals are **On.**", "Waiting for a second person: **2**", "Open right now: **9**").
- Scenes rotate like the landing page: ink, purple, lilac, base. See `OSC` in the reference for the map.
- Full-bleed tilted tape under the head carries live activity (staff actions, newest issues).
- Overview carries the 3D stage. Approval requests are paper notes clipped to a rope. Stamps carry the small numbers and may be buttons that filter.
- Dense data goes in a card with a table (`.ot`), 14px, row opens the right sheet. This is the only calm part of the page.
- **Hold to do a serious thing.** Overview: hold the giant word for 1.4 s. Elsewhere: hold the pill or switch for 0.9 s. Keyboard: Enter opens a confirm sheet. Then a fresh code if needed, then a slammed stamp: "ON", "OFF", "APPROVED", "RESOLVED" or "SENT FOR APPROVAL", with shake and sparks.
- Every serious form has a required "Why?" box. Hidden contacts show as dots with "Reveal…", which asks for a reason in place.
- Never name payment providers. Say "payment partner".
- Left out of admin on purpose: the coin pit and the heart cursor. Sound and the sticker button are still there from the shared shell; decide whether staff want them.
