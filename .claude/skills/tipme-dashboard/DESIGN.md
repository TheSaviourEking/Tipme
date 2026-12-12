# TipMe dashboard design language

> ## TYPE RULE (12 December 2026). This overrides every type instruction below and in COMPONENTS.md.
> The layout, colour, props and motion stay radical. **The type follows the `tipme-landing` skill.**
> - Giant money numbers: Manrope **600**, tracking -.065em, line-height .86, **no text-shadow**. The currency sign is Manrope too.
> - Giant words ("On.", "Lost.", "Kept."): Manrope **500**, same tracking, no shadow.
> - Voice line above the number: Manrope 500, `clamp(32px,4vw,54px)`, -.04em. Not serif.
> - Sentence under the number: Manrope 500, `clamp(23px,2.5vw,36px)`, line-height 1.14, -.035em, max 25ch. Keep it this big. The highlight is one coloured word in `--hl` (black on purple scenes, `#b58cff` on ink), weight 700, **no black block**.
> - DM Serif is only for supporter notes and things printed on paper.
> - The extruded weight-800 look survives in two places only: the slammed stamps and the number inside the money-moment overlay.
> - In the reference files this is the default (`html.ltype`). The **Aa** button switches to the old radical type for comparison only. Never ship the old type, and remove the switch in production.


Name of the style: **poster maximalism, guards off.**
Applies to: the creator dashboard, the business dashboard, the admin dashboard, and every sheet, state and message inside them.
Source of truth: `reference/guards-off.html`.

---

## 1. Where this came from (so you can make the same calls)

The marketing site set the bar: Cash App's confidence applied to tipping. Black, one loud purple, huge type, 3D objects, things you can touch.

The dashboard went through four versions, and the lessons are the style:

| Version | What it was | Why it failed or won |
|---|---|---|
| 1 | Sidebar, cards, small headings, landing colours | Failed. "Falling out of our design guide." Tokens were right, the composition was a generic admin panel. |
| 2 | Landing parts reused evenly on every screen | Failed. "It doesn't say use me." It was a report: things to read, nothing to do. |
| 3 | The founder's own "loud Home": full purple, giant heavy balance, serif greeting, tilted stamps, paper notes, black tape | Won. One loud idea per screen, committed to completely. |
| 3b | A "tidier" revision: giant numbers swapped for words, Home cut to the poster only | Failed. "The last was better." Variety was traded for the punch. |
| 4 | Guards off: extruded type, coin pit, ropes with physics, sound, wipes, slammed stamps, stickers | Won. "I love this." |

What to take from that history:

- **Commitment beats balance.** A screen with one enormous idea beats a screen with five good medium ideas.
- **Colour reuse is not style.** The style lives in composition, scale, props and behaviour.
- **Do not tidy it.** Every attempt to make it calmer, more consistent or more "correct" was rejected. The roughness and the excess are the point.
- **Function still counts.** The founder accepted functional changes (hold to withdraw, Withdraw in the tab bar) and rejected visual ones. Add capability; do not subtract character.
- **Physical things must behave physically.** "The rope isn't realistic. There's no physics." A prop that is only drawn gets called out. If you show a rope, the weights shape it. If something hangs, it swings.
- **Motion must be smooth.** Kicks and twitches were rejected. Drive motion with smoothed inputs and let it settle.

---

## 2. The seven principles

1. **Poster first.** Every screen opens as a poster: full-bleed colour, one giant element, one serif sentence, the main action.
2. **One giant thing.** A number, a word or an object so big it is nearly cropped. Everything else is small by comparison. There is no medium.
3. **The giant thing is live.** It counts up, it can be held, typed, scanned or thrown. Never a decoration.
4. **Real objects.** Notes are paper held by binder clips on a rope. Stats are rubber stamps. Section breaks are packing tape. Money is coins with weight. Achievements are stickers.
5. **Speak like a person.** The serif voice says what is happening in a sentence: "1 tip today. The latest note: 'Thanks for the patience.'"
6. **Money is an act.** Leaving, travelling, landing. Each has a screen, a sound and a physical consequence.
7. **Honest excess.** As wild as possible, never false. No fake numbers, no fake success, no effect that hides a failure.

---

## 3. The loudness scale (the most important judgement call)

Not every screen is a poster at full volume. Pick the level by what the person is doing.

| Level | Name | When | What it has | What it never has |
|---|---|---|---|---|
| **L3** | Poster | The person is looking at their money or their supporters: Home, Withdraw, My QR, Tips, Earnings, Campaigns, reports, money moments, milestones | Full-bleed scene colour, giant extruded element, serif line and sentence, stamps, tape, props, physics, sound | Tables above the fold, more than one giant thing |
| **L2** | Loud tool | The person is making or choosing something: Page Studio, QR styles, new campaign, business setup | Scene colour, a serif headline at large size, a big live preview as the giant thing, stamps for choices, tape as divider | Physics toys that distract from the preview |
| **L1** | Calm | The person is filling in or checking details: Settings, help forms, sheets, confirm steps, sign-in inside the dashboard | Cream or black base scene, serif headline, heavy numbers, pills, paper for anything that is a document, one sticker at most | Full-bleed purple, tape across content, coin pits, sparks on every click |
| **L0** | Dense | The person is working through volume: admin queues, tables, logs, search results | Base scene, serif page title, a row of stamps for the key counts, compact rows, status tags, one accent action per row | Props inside the table, rotation on rows, sound on routine actions |

Rules for moving between levels:

- **A calm screen can still open loud.** L1 and L0 screens get an L3 header band when there is a number worth shouting (for example the admin "Held payouts" queue opens with a giant count and amount).
- **Any screen goes to L3 for a moment.** A successful withdrawal from a calm sheet still plays the full money act.
- **Errors and holds are L1 in tone, L3 in clarity.** Big, plain, calm. No shake, no sparks, no jokes. See `SCREENS.md` section 9.
- **Never mix levels inside one fold.** A table directly under a coin pit reads as two products.

---

## 4. Method for a new screen

Use this for any screen that is not in `SCREENS.md`.

1. **Job.** Finish the sentence "The person came here to ___." If there are two answers, it is two screens or one screen with a clear primary.
2. **Giant thing.** What single number, word or object answers that job? Prefer, in order: a number of naira they can act on; an object they can use (QR, page preview); a count that matters to them; a short verb phrase.
3. **Level and scene.** Pick the loudness level (section 3) and the scene colour (section 5). Neighbouring tabs should not share a colour.
4. **Sentence.** Write the serif sentence a friend would say about this screen's data right now, with one highlighted phrase.
5. **Action.** Put the primary action within thumb reach, in the first screenful, as a 60px pill or as a gesture on the giant thing.
6. **Props.** Pick one or two that fit the content (section 7). Do not use a prop without a reason.
7. **Below the fold.** Lists become paper on ropes or slips; stats become stamps; dividers become tape. If it has to be a table, it is L0 and gets a quiet card.
8. **States.** Empty, loading, error, held, locked, new account, phone. Design each (section 10).
9. **Moment.** Does anything here change money or mark a milestone? If yes, define its moment (`MOTION.md` section 4).

---

## 5. Colour

### Tokens

| Token | Light (cream) | Dark | Use |
|---|---|---|---|
| `--bg` | `#F4F2EE` | `#0b0b0b` | Base page |
| `--fg` | `#0b0b0b` | `#ffffff` | Text |
| `--sub` | `#45423d` | `#c9c6c0` | Secondary text |
| `--mute` | `#77736c` | `#8f8b85` | Labels, captions |
| `--card` | `#ffffff` | `#171717` | Cards |
| `--card2` | `#FAF9F6` | `#121212` | Inset fields |
| `--block` | `#0b0b0b` | `#1d1d1d` | Black blocks |
| `--line` | `rgba(11,11,11,.12)` | `rgba(255,255,255,.12)` | Hairlines |
| `--chip` | `#E8E5DF` | `#262626` | Chips, icon buttons |
| `--p` | `#7A32F9` | same | Purple |
| `--pd` | `#5a22cc` | same | Purple pressed |
| `--pl` | `#EFE6FF` | `#2a1a48` | Purple tint |
| `--hl` | `#7A32F9` | `#b58cff` | Highlight, links |
| `--pbtn` | `#7A32F9` | same | Primary button fill (changes per scene) |
| `--bar` | `#d6c2ff` | `#3d2b63` | Chart bars |
| `--ex` | `#7A32F9` | same | Extrusion colour of giant type |
| `--paper` | `#FFFDF9` | `#1f1d1a` | Banners |
| `--ok` / `--okbg` | `#1f9d55` / `#e3f5ea` | `#4ade80` / 12% | Paid, sent, landed |
| `--warn` / `--warnbg` | `#b45309` / `#fdf0dc` | `#fbbf24` / 12% | Checking, on its way |
| `--bad` / `--badbg` | `#c0262d` / `#fbe3e4` | `#f87171` / 12% | Held, failed |

Fixed colours that never change with theme: paper `#FFFDF9`, receipt `#fbfaf6`, ink `#0b0b0b`, lavender `#b58cff`, pale lavender `#d6c2ff`, deep purple `#4a16b5` / `#3d1296`, rope `#c9a26b` with edge `#5b4526` and twist `#8a6a3e`, wire `#e9e9ee` on `#3a3a3f`.

### Scenes

A scene repaints the whole page. Set it as `data-scene` on the shell wrapper (not on `html`), so sheets, the tab bar and toasts keep the theme colours.

| Scene | `--bg` | Text | Cards | `--hl` | `--pbtn` | `--ex` |
|---|---|---|---|---|---|---|
| base | theme | theme | theme | `#7A32F9` / `#b58cff` | purple | purple |
| purple | `#7A32F9` | white | `#0b0b0b` with dark tokens inside | `#0b0b0b` | `#0b0b0b` outside cards, purple inside | black |
| lilac | `#E9DDFF` | `#0b0b0b` | white with light tokens | `#7A32F9` | purple | purple |
| ink | `#0b0b0b` | white | `#171717` with dark tokens | `#b58cff` | purple | purple |

Inside a card on the purple scene, reset to the dark token set so links and tags stay readable. On purple, page-level secondary text is pure white, not grey.

### Scene per screen

| Screen | Scene |
|---|---|
| Home | purple |
| Tips | lilac |
| Earnings | ink |
| Withdraw | purple |
| My QR | lilac |
| Campaigns | ink |
| Reports (week, month) | purple |
| What's new | purple |
| Page Studio | lilac |
| Business home | ink |
| Settings, Help, forms | base |
| Admin | base, with ink for money queues |

Money act overlay: purple while moving, black when landed. Hold and failure states: black.

### Dark mode

Purple, lilac and ink scenes look the same in both themes by design. The theme only changes base-scene screens, sheets, the tab bar and inputs. This is an open product decision (section 13); do not add a "night lilac".

---

## 6. Type

Two families only.

- **Manrope** 400, 500, 600, 700, 800. Everything functional and everything giant.
- **DM Serif Display** 400. The human voice: greetings, sentences, notes, the currency sign, units.

| Role | Family | Size | Weight | Tracking | Line height | Notes |
|---|---|---|---|---|---|---|
| Giant number | Manrope | `clamp(64px, 16.5vw, 250px)`; Home balance `clamp(72px, 19.6vw, 310px)`; phones `19vw` | 800 | -.075em | .8 | `white-space: nowrap`, tabular numerals, extruded (below) |
| Giant word | Manrope | `clamp(64px, 15vw, 230px)` | 800 | -.075em | .82 | Two words at most: "Scan me." |
| Currency sign | DM Serif | .46em of the number | 400 | 0 | — | Raised: `vertical-align: .7em`. No extrusion. |
| Unit after a count | DM Serif | .26em | 400 | 0 | — | "tips", "visits" |
| Serif line (page voice) | DM Serif | `clamp(34px, 3.6vw, 56px)` | 400 | -.02em | 1 | "Good morning, Saviour." Leans and spreads on hover. |
| Serif sentence | DM Serif | `clamp(24px, 2.6vw, 38px)` | 400 | 0 | 1.1 | Max 26–30 characters wide. One highlighted phrase. |
| Note text | DM Serif | 19–34px | 400 | 0 | 1.08 | On paper only |
| Section headline | Manrope | `clamp(32px, 4vw, 54px)` | 500 | -.04em | 1.02 | One word may take `--hl` |
| Stamp value | Manrope | `clamp(24px, 2.4vw, 34px)` | 800 | -.04em | 1.05 | |
| Stamp label | Manrope | 12.5–13.5px | 700–800 | 0 | — | |
| Card title | Manrope | 20px | 600 | -.02em | — | |
| Body | Manrope | 15–16px | 500 | 0 | 1.45 | |
| Label, caption | Manrope | 12.5–14px | 600–700 | 0 | — | |
| Tape text | Manrope | `clamp(18px, 2vw, 28px)` | 800 | -.03em | — | |
| Pill | Manrope | 15–17px | 700–800 | 0 | — | |
| Sheet title | DM Serif | 28px | 400 | -.01em | — | |
| Table header (L0) | Manrope | 12.5px upper | 800 | .05em | — | |

**Extrusion.** Giant numbers and words get a solid 3D edge made from 14 stacked text shadows, each offset `.0042em` further down and right, in `--ex`. Black on purple, purple on black, lilac and cream. The currency sign is not extruded.

**Highlight.** In a serif sentence, wrap one phrase in `<em>`: no italics, black block with white text, `padding: 0 .18em`, `border-radius: .16em`, `box-decoration-break: clone`. On black scenes the block is purple.

**Rules.**
- There is no size between about 56px and the giant size on a poster. Do not add a 90px heading.
- Sentence case everywhere. No exclamation marks in interface copy. Notes from supporters keep theirs.
- Numbers are always tabular. Naira is `₦` followed by a grouped number: `₦199,800`.

---

## 7. Props (the physical vocabulary)

Use the object that already exists in the real world for the content. Each prop has one meaning. Do not swap them.

| Prop | Means | Build | Use on | Never |
|---|---|---|---|---|
| **Paper note** | Words from a supporter | `#FFFDF9`, 3px radius, grain overlay, four-layer shadow, DM Serif quote, purple amount, small signature | Tips, Home pile, tip detail, reports | For system messages |
| **Binder clip** | "This is hung up to keep" | Black clip with wire handle, on the top edge centre of a paper | Notes, QR card, bank slip | On buttons or stats |
| **Rope** | A line of things collected over time | Twisted tan rope, physically shaped by the weights hung on it, threaded through each clip's wire | Tips feed, any timeline of notes | As a decorative divider |
| **Stamp** | A fact, stated flat | Rounded block, black or white, tilted -2.5° or 3°, label, heavy value, small change line | Today, This week, averages, ranks, admin counts | For actions |
| **Slammed stamp** | It happened | Huge tilted outlined word that scales from 3.4 to 1 and shakes the screen | "LANDED", "TIPPED", "PAID", "RELEASED" | For anything not confirmed by the backend |
| **Tape** | A break, and a stream of live facts | Full-bleed band rotated -2.2°, black, 800 weight, scrolling, hearts between items | Under every L3 header; two crossing on Home | Over content it would hide |
| **Sticker** | A reward or a flourish | Die-cut SVG with white outline, lit gradient, highlight, drop shadow; wobbles on hover, spins on tap | Corners and edges; milestones; the sticker bomb | Over text or controls |
| **Coin** | Money you have | Purple gradient disc, white rim, inner ring, currency symbol; has weight, collides, can be thrown | Coin pit, money acts, hold circle | As a bullet or icon |
| **Bank slip** | Where money is going | Small paper with clip: bank and last four digits, amount, status tag | Money acts, withdrawal history | |
| **Phone frame** | "This is what supporters see" | Black body, metal edge, real tip page inside | Page Studio, My page | For dashboard previews |
| **3D objects** | The brand's toys | three.js heart, coins, padlock, QR block, bell; lit for the time of day | Home only, top right | On working screens |
| **Heart pattern** | Quiet texture | 46px heart-and-coin tile at 10% | Black blocks, calm headers | On purple posters |

Prop rules:
- Paper has grain, a clip or a torn edge. Flat white rectangles are cards, not paper.
- Things that hang, swing. Things with weight, fall. Things on tape, scroll.
- Tilt comes from physics or from being stamped by hand: -5° to 5°, never the same angle twice in a row.
- A screen uses at most three kinds of prop.

---

## 8. Layout

- Content width 1240px, 20px side padding (16px on phones). L3 elements may bleed past it: tape always does, the giant number may touch the edge.
- **Poster header (L3)**: chip, serif line, giant thing, serif sentence, actions, stamps, then tape. Left-aligned. Stickers on the right edge.
- **Home grid** (desktop): two columns, areas `top stage / bal bal / copy pile`. The 3D stage sits top right and the balance runs full width under it. On phones everything stacks: stage, chip, greeting, balance, sentence, actions, stamps, notes.
- Cards: 32px radius, 26px padding. Blocks: 40px radius. Pills: 999px. Paper: 3px. Stamps: 22px.
- Gaps: 10px between cards in a grid; 30px between rope rows; `clamp(56px, 7vw, 96px)` above a section headline.
- Nothing is centred except sheets, empty states and the money act on phones.
- Overlap is allowed and wanted: notes over notes, tape over the fold, stickers over edges, the stamp over the amount. Text that carries meaning is never fully covered.

Breakpoints: `1100px` (desktop tabs hide, tab bar shows at 1023px), `860px` (stack; ropes go two across; parallax off), `700px` (sheets come up from the bottom), `600px`.

---

## 9. Navigation

**Desktop.** One row: `tipme` wordmark (the "me" takes `--hl`), pill tabs in a rounded track (Home, Tips, Earnings, Withdraw, Campaigns, My QR, Settings), then Prototype controls (development only), sound, theme, notifications, account pill. No sidebar, ever.

**Phones.** A floating black tab bar, 68px, 26px radius, 12px from the edges: Home, Tips, raised purple QR button (62px, 22px radius, lifted 14px, ring in page colour), Withdraw, More. Withdraw is never under More.

**Changing screens.** The next screen's colour floods out as a circle from the tap point (430ms), the content swaps under it, then the flood fades (300ms). See `MOTION.md` section 6.

**Sheets.** Details, confirmations and forms open in a sheet: from the right on desktop (480px), from the bottom on phones with a grab handle and swipe-down to close. Sheets are always L1 on theme colours.

**Admin** uses the same top row with its own tabs, plus a persistent search field. See `SCREENS.md` section 8.

---

## 10. States (design every one)

| State | Rule |
|---|---|
| **Loading** | The poster frame appears at once in its scene colour with the chip and serif line. The giant number shows `₦` and counts up when data arrives. No grey skeleton bars on L3. L0 tables may use skeleton rows. |
| **Empty / new account** | The giant thing stays giant: `₦0`, or a serif line as the giant ("Your first note lands here."). The sentence says what to do. The primary action becomes "Share my link". A paper note placeholder hangs on the rope. No sad illustrations. |
| **Zero after withdrawing** | `₦0` with "Your balance is empty." The coin pit is empty and black. |
| **Checking** | Amber tag with a blinking dot: "Checking". A line under the balance: "₦5,335 being checked. It joins your balance once it clears." |
| **Held** | Black scene. Serif: "On hold." Plain reason and what to do. A lock, not a warning triangle. Money shown as safe. Plays the "Held, then released" moment when it clears. |
| **Failed** | Black scene, L1. "That didn't go through." The amount, "Your money is back in your balance.", one retry action, one help link. No shake, no sound beyond a soft thud. |
| **Offline** | A cream banner on paper: "You're offline. Showing what we last had." Money actions disabled with the reason on the button. |
| **Locked on Free** | The control is visible at 50% with a purple lock and "Pro". Tapping shakes it and names what Pro adds. Never hide Pro features. |
| **Needs attention** | A paper banner at the top with one black pill, and a purple dot on the tab. One banner at a time; the most blocking wins. |
| **Reduced motion, lite, no sound** | See `MOTION.md` section 9. |

---

## 11. Voice

- Talk to the person getting tipped as "you". The people tipping are "supporters".
- The serif sentence states the newest true thing: "1 tip today. The latest note: 'Thanks for the patience.'" / "Quiet day so far. ₦60,528 this week."
- Headlines are short and physical: "Send it home." "Scan me." "Every tip. Every note." "What you've earned." "Put it where people are."
- Money moments use three beats: "Leaving TipMe" → "On its way" → "Landed."
- Reasons are plain: "We need to confirm it's you before this leaves. Your money is safe."
- Say "identity check" before "KYC". Never say "transaction", "payout failed due to", "insufficient", "invalid".
- Admin copy is the same voice, shorter: "14 on hold." "Release it." "Why was this held?"

---

## 12. Business facts the screens must match

- Fees: today Free pays 5% of each tip and Pro pays 3%, processing included. Staff can change both in Ops (1.5% to 10%), so **never hard-code 95% or 97%**. Read the live rates the way the home page does (`lib/plan-fees-api`, `components/landing/with-fees.tsx`), and work out "You keep N%" from them. The 97% in the examples in this skill is today's Pro rate, not a constant.
- Withdrawals: the person pays a ₦50 transfer fee on every withdrawal (owner, 25 Nov 2026). Show it on the Withdraw screen before the hold-to-send gesture, using the existing copy in `packages/contracts/src/copy.ts`.
- Pro price: ₦3,000 a month; Business Pro ₦5,000 a month (owner, 11 Dec 2026). Staff set prices in Ops (`/ops/pro-price`), so screens read the current price from the API and never hard-code it.
- Smallest tip ₦2,000. Pro can set its own minimum and up to four suggested amounts.
- Supporters can pay in naira, US dollars, euros or pounds. Tips from abroad are shown in naira with a "$10 from abroad" label.
- Withdrawals "usually land within about 30 minutes". Money can be held for an identity check.
- Notes and anonymous tips are allowed. The handle can be changed 3 times, then support helps. Disputes are handled by staff.
- Business: each location has its own QR; tips can be split across staff. Business page lives at `/b/<business>`.
- Campaigns: up to 20; counts under 3 tips show "Fewer than 3" so no supporter can be picked out.
- Reports: weekly (Monday start, Lagos time) and monthly, each shareable as a card; the total can be hidden on the card.

**Unconfirmed. Do not state these until the founder confirms:**
- Which currency creators are paid in.
- Whether Business has its own per-tip fee.
- The exact identity-check steps.

---

## 13. Open product decisions (flag, do not decide)

1. **Sound on by default.** The prototype starts with sound on. A real app should probably start off and remember the choice. The live app already has a "Pop-ups and sound for new tips" setting; use it.
2. **Sticker bomb on money screens.** Stickers can cover controls. Options: keep them off Withdraw and sheets, or make them non-blocking there.
3. **One-gesture withdrawal.** Holding the Home balance sends everything with no confirm step. Decide whether a confirm sheet is required above some amount.
4. **Landing is not instant.** "Landed." must be driven by a real event: push notification, or the next app open. Decide which.
5. **Dark mode.** Coloured scenes ignore it. Keep the toggle for calm screens, or remove it.
6. **Heart cursor and click sparks** on calm and admin screens. Recommended: off at L1 and L0.
7. **Battery.** Coin pit and rope physics run continuously. Recommended: pause off screen, disable in lite mode.
