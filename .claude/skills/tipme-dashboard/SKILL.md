---
name: tipme-dashboard
description: Design and build any TipMe dashboard screen (creator, business or admin) in the approved "guards off" poster style. Use for every page, state, sheet, email-free in-app surface and effect inside usetipme.xyz/dashboard and the admin tool.
---

> ## TYPE RULE (12 December 2026). This overrides every type instruction below and in COMPONENTS.md.
> The layout, colour, props and motion stay radical. **The type follows the `tipme-landing` skill.**
> - Giant money numbers: Manrope **600**, tracking -.065em, line-height .86, **no text-shadow**. The currency sign is Manrope too.
> - Giant words ("On.", "Lost.", "Kept."): Manrope **500**, same tracking, no shadow.
> - Voice line above the number: Manrope 500, `clamp(32px,4vw,54px)`, -.04em. Not serif.
> - Sentence under the number: Manrope 500, `clamp(23px,2.5vw,36px)`, line-height 1.14, -.035em, max 25ch. Keep it this big. The highlight is one coloured word in `--hl` (black on purple scenes, `#b58cff` on ink), weight 700, **no black block**.
> - DM Serif is only for supporter notes and things printed on paper.
> - The extruded weight-800 look survives in two places only: the slammed stamps and the number inside the money-moment overlay.
> - In the reference files this is the default (`html.ltype`). The **Aa** button switches to the old radical type for comparison only. Never ship the old type, and remove the switch in production.



# TipMe dashboard: build it the way the prototype was built

You are continuing a design that already exists and that the founder loves. Your job is not to invent a style. It is to extend one, with the same judgement, to every screen in the product: the creator dashboard, the business dashboard and the admin dashboard, including the screens nobody sees until something goes wrong.

Read these files in this order before writing any code. They are the brain transfer.

1. `DESIGN.md`: what the style is, why it works, and the rules for deciding how loud a screen should be.
2. `COMPONENTS.md`: every building block with its exact CSS and markup.
3. `MOTION.md`: every effect, physics model, money moment and sound, with the code.
4. `SCREENS.md`: every screen in the product, what its one job is, its composition, and all its states.
5. `reference/guards-off.html`: the approved prototype. One self-contained file. It is the source of truth for anything visual. Open it in a browser and click everything before you start.

If `reference/guards-off.html` is missing, stop and ask for it.

## What "done like the prototype" means

Three sentences carry the whole style. If a screen fails any of them, it is wrong, however tidy it looks.

1. **It is a poster, not a dashboard.** One full-bleed colour, one giant thing, a serif line that talks like a person, and physical props (paper, clips, rope, tape, stamps, stickers, coins).
2. **It says "use me".** The giant thing is something you act on or care about, and the main action is on screen without scrolling.
3. **Moving money is an act.** When money moves, the whole screen performs it: it leaves, it travels, it lands, and you feel it land.

## Hard rules

1. **Match the reference.** Port what is there. Do not redesign it, tidy it, or make it "more professional". If something looks wrong to you, flag it in your summary and leave it.
2. **One loud colour.** TipMe purple `#7A32F9`, plus black, white, cream and lilac. No second accent. The tan rope is the only other colour and it is a material, not a brand colour.
3. **Never name payment providers** in copy, alt text, comments or logs that reach the screen.
4. **Never invent numbers, people, reviews or features.** If a screen needs data you don't have, use labelled sample data in development and wire real data in production. The features in `SCREENS.md` marked "confirm" must be confirmed before you build them.
5. **Money copy must be true.** Use the facts in `DESIGN.md` section 12. Do not state the items listed there as unconfirmed.
6. **Effects are rewards, not requirements.** Every screen must work with reduced motion on, with sound off, with WebGL missing and on a cheap Android phone. See `MOTION.md` section 9. This is part of the design.
7. **Money actions need a deliberate gesture and a truthful result.** Hold to send. Show "Landed" only when the backend says the money landed. Never animate a success that has not happened.
8. **Loudness is chosen per screen** using the scale in `DESIGN.md` section 3. Admin and settings screens are quieter on purpose. Do not make everything Level 3.
9. Do not touch auth, payments or the public tip page logic. This skill covers how the dashboards look and feel.

## How to work

### Step 1: Look
- Find the stack. The live site looks like Next.js App Router with client-rendered dashboard pages under `/dashboard`. Confirm it. Find the existing routes, data hooks, components and tokens.
- List every route and state that exists today. `SCREENS.md` has the list as of December 2026; the codebase wins if they differ.
- Open the reference and each live screen side by side.

### Step 2: Lay the foundations once
Build these before any screen. `COMPONENTS.md` and `MOTION.md` have the code.
- Tokens, scenes and the theme attribute.
- Fonts through the framework's font loader: Manrope 400–800, DM Serif Display 400.
- The shell: top pill tabs on desktop, black tab bar with the raised QR button on phones, the scene wrapper.
- Shared pieces: `Chip`, `SerifLine`, `GiantNumber` (with count-up and extrusion), `Say`, `Stamp`, `Tape`, `Paper` (with clip), `Sticker`, `Pill`, `Sheet`, `Toast`, `Banner`.
- The effect layer: `reveal`, `sparks`, `shake`, `burst`, `wipe`, `sound`, `haptics`, and the `MoneyAct` overlay.
- One scroll driver and one animation-frame scheduler shared by everything that animates.

### Step 3: Build screens in this order
1. Home. 2. Withdraw. 3. Tips. 4. Money moments wired to real events. 5. My QR. 6. Earnings. 7. Campaigns. 8. Settings and Page Studio. 9. Reports. 10. Help and What's new. 11. Business. 12. Admin.

For each screen:
- Write down its **one job** and its **one giant thing** before you write markup. `SCREENS.md` gives both for every known screen. For a new screen, use the method in `DESIGN.md` section 4.
- Pick its loudness level and its scene colour.
- Build every state listed for it: loading, empty, new account, error, offline, held, locked on Free, and the phone layout.

### Step 4: Check your work
Do all of these and report the results. Do not just say it is done.
- Side by side with the reference at 1440×900 and 390×844, in light and dark, for every screen that exists in the reference. List differences you could not close.
- Reduced motion: nothing loops, nothing is hidden, money moments show their end state.
- Sound off by default in production; the toggle works; no sound plays before a user gesture.
- Lite mode (`?lite=1`): no three.js request, no coin pit physics, no rope physics; the screen still looks like a poster.
- Phone: no sideways scroll at 390px; the tab bar never covers a primary button; every target is at least 44px.
- Keyboard: every action reachable; focus visible on every colour; hold gestures work with Space or Enter held.
- Money: an amount over the balance is refused; a failed withdrawal shows the failure screen; "Landed" appears only on the real event.
- Performance: Lighthouse mobile on a production build. three.js and the physics code are not in the first load. Report LCP, CLS and total JS.
- Search the build output for any payment provider name. It must find none.

## When you are unsure

Ask yourself what the prototype's author would do:
- Would a poster designer put this on a wall? If not, it is a form, and it belongs at Level 1.
- What is the one thing on this screen? Make it enormous. Make everything else small.
- Is there a real-world object for this? A receipt, a slip, a stamp, a peg, a tape. Use the object.
- Does anything here move money or mark a milestone? Give it a moment. If not, keep it still.
- Is this honest? If the animation claims something the backend has not confirmed, take it out.

Then build it, and say in your summary which call you made and why.
