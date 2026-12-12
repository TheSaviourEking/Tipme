# TipMe dashboard components

> ## TYPE RULE (12 December 2026). This overrides every type instruction below and in COMPONENTS.md.
> The layout, colour, props and motion stay radical. **The type follows the `tipme-landing` skill.**
> - Giant money numbers: Manrope **600**, tracking -.065em, line-height .86, **no text-shadow**. The currency sign is Manrope too.
> - Giant words ("On.", "Lost.", "Kept."): Manrope **500**, same tracking, no shadow.
> - Voice line above the number: Manrope 500, `clamp(32px,4vw,54px)`, -.04em. Not serif.
> - Sentence under the number: Manrope 500, `clamp(23px,2.5vw,36px)`, line-height 1.14, -.035em, max 25ch. Keep it this big. The highlight is one coloured word in `--hl` (black on purple scenes, `#b58cff` on ink), weight 700, **no black block**.
> - DM Serif is only for supporter notes and things printed on paper.
> - The extruded weight-800 look survives in two places only: the slammed stamps and the number inside the money-moment overlay.
> - In the reference files this is the default (`html.ltype`). The **Aa** button switches to the old radical type for comparison only. Never ship the old type, and remove the switch in production.


Every block below is lifted from `reference/guards-off.html`. Class names are the prototype's; rename them to fit the codebase, but keep the values. Where a data URI was too long to print, copy it from the reference.

Conventions:
- `--spring: cubic-bezier(.34,1.56,.64,1)` for anything that pops. `--ease: cubic-bezier(.2,.7,.2,1)` for anything that settles.
- `.num` sets tabular numerals.
- `.rv`, `.rl`, `.rr`, `.rs` are reveal classes (rise, from left, from right, scale). See `MOTION.md`.

---

## 1. Tokens, themes and scenes

```css
:root{--bg:#F4F2EE;--fg:#0b0b0b;--sub:#45423d;--mute:#77736c;--card:#ffffff;--card2:#FAF9F6;--block:#0b0b0b;--blockfg:#ffffff;--blocksub:#c9c6c0;--line:rgba(11,11,11,.12);--chip:#E8E5DF;--p:#7A32F9;--pd:#5a22cc;--pl:#EFE6FF;--hl:#7A32F9;--ok:#1f9d55;--okbg:#e3f5ea;--warn:#b45309;--warnbg:#fdf0dc;--bad:#c0262d;--badbg:#fbe3e4;--paper:#FFFDF9;--side:260px;--max:1120px;--ease:cubic-bezier(.2,.7,.2,1);--spring:cubic-bezier(.34,1.56,.64,1)}
html[data-theme="dark"]{--bg:#0b0b0b;--fg:#ffffff;--sub:#c9c6c0;--mute:#8f8b85;--card:#171717;--card2:#121212;--block:#1d1d1d;--blockfg:#ffffff;--blocksub:#c9c6c0;--line:rgba(255,255,255,.12);--chip:#262626;--pl:#2a1a48;--hl:#b58cff;--ok:#4ade80;--okbg:rgba(74,222,128,.12);--warn:#fbbf24;--warnbg:rgba(251,191,36,.12);--bad:#f87171;--badbg:rgba(248,113,113,.12);--paper:#1f1d1a}
:root{--bar:#d6c2ff;--pbtn:#7A32F9}
html[data-theme="dark"]{--bar:#3d2b63}
.shell{background:var(--bg);color:var(--fg);min-height:100vh;overflow-x:clip;transition:background-color .7s cubic-bezier(.4,0,.2,1),color .7s cubic-bezier(.4,0,.2,1)}
.shell[data-scene="purple"]{--bg:#7A32F9;--fg:#ffffff;--sub:rgba(255,255,255,.86);--mute:rgba(255,255,255,.72);--card:#0b0b0b;--card2:#171717;--block:#0b0b0b;--line:rgba(255,255,255,.3);--chip:rgba(255,255,255,.18);--hl:#0b0b0b;--pbtn:#0b0b0b;--pl:rgba(255,255,255,.16);--paper:#FFFDF9}
.shell[data-scene="purple"] .card,.shell[data-scene="purple"] .kv,.shell[data-scene="ink"],.shell[data-scene="purple"] .block{--fg:#ffffff;--sub:#c9c6c0;--mute:#8f8b85;--line:rgba(255,255,255,.14);--chip:#262626;--hl:#b58cff;--pbtn:#7A32F9;--pl:#2a1a48;--card2:#121212;--bar:#3d2b63;--ok:#4ade80;--okbg:rgba(74,222,128,.12);--warn:#fbbf24;--warnbg:rgba(251,191,36,.12);--bad:#f87171;--badbg:rgba(248,113,113,.12)}
.shell[data-scene="purple"] .card{color:#fff}
.shell[data-scene="purple"] .card .pill.k{background:#fff;color:#0b0b0b}
.shell[data-scene="ink"]{--bg:#0b0b0b;--card:#171717;--block:#1d1d1d;--paper:#1f1d1a}
.shell[data-scene="lilac"]{--bg:#E9DDFF;--fg:#0b0b0b;--sub:#3d2f5c;--mute:#6b5d8a;--card:#ffffff;--card2:#F6F1FF;--block:#0b0b0b;--line:rgba(11,11,11,.14);--chip:rgba(11,11,11,.08);--hl:#7A32F9;--pl:#EFE6FF;--bar:#d6c2ff;--ok:#1f9d55;--okbg:#e3f5ea;--warn:#b45309;--warnbg:#fdf0dc;--bad:#c0262d;--badbg:#fbe3e4;--paper:#FFFDF9}
.shell[data-scene="purple"]{--mute:rgba(255,255,255,.9)}
.shell[data-scene="purple"] .moment,.shell[data-scene="purple"] .biz{background:#0b0b0b}
.shell[data-scene="purple"] .banner{--fg:#0b0b0b;--bg:#ffffff;--sub:#45423d;--pl:#EFE6FF;--hl:#7A32F9;--pbtn:#7A32F9;color:#0b0b0b}
.shell[data-scene="ink"] .lsay em,html[data-theme="dark"] .shell:not([data-scene]) .lsay em{background:#7A32F9}
.shell[data-scene="ink"] .lstamp:not(.w){background:#7A32F9}
.shell[data-scene="ink"] .ltape{background:#7A32F9}
.shell[data-scene="ink"] .ltape b,.shell[data-scene="ink"] .ltape i{color:#0b0b0b}
.shell[data-scene="lilac"] .spec{background:#0b0b0b}
.shell[data-scene="purple"] .card.wmain{--pbtn:#0b0b0b}
.shell{--ex:#7A32F9}
.shell[data-scene="purple"]{--ex:#0b0b0b}
.shell[data-scene="ink"] .chart .bar{background:repeating-linear-gradient(0deg,#3d1296 0 3px,#7A32F9 3px 13px);border-radius:12px 12px 4px 4px}
.shell[data-scene="ink"] .chart .col.hi .bar{background:repeating-linear-gradient(0deg,#b9b6b0 0 3px,#ffffff 3px 13px)}
.shell[data-scene="ink"] .chart .col:hover .bar{filter:brightness(1.25)}
```


The scene is set on the shell wrapper per route:

```js
var scene = { tips: 'lilac', earnings: 'ink', withdraw: 'purple', qr: 'lilac', news: 'purple', campaigns: 'ink' }[route];
// Home is purple when the loud Home is on (it always is in production)
if (scene) shell.dataset.scene = scene; else delete shell.dataset.scene;
```

---

## 2. Shell and navigation

Top row on desktop, floating tab bar on phones. No sidebar.

```css
.logo{display:flex;align-items:center;gap:8px;font-weight:800;font-size:22px;letter-spacing:-.04em;text-decoration:none;padding:0 10px 18px}
.iconbtn{position:relative;width:42px;height:42px;border-radius:50%;border:0;background:var(--chip);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;transition:transform .2s ease,background-color .2s ease}
.iconbtn .badge{position:absolute;top:8px;right:9px;width:9px;height:9px;border-radius:50%;background:var(--p);box-shadow:0 0 0 2px var(--chip)}
.wrap{max-width:1240px;margin:0 auto;padding:0 20px}
.navx{position:relative;z-index:5;display:flex;gap:12px;align-items:center;padding:20px 0}
.logo{font-weight:800;font-size:28px;letter-spacing:-.03em;text-decoration:none;padding:0;margin-right:auto;display:inline-block}
.logo span{color:var(--hl)}
.tabs{display:flex;gap:2px;padding:4px;border-radius:999px;background:var(--chip);margin-right:auto}
.tabs a{position:relative;display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 15px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px;color:var(--sub);transition:background-color .25s ease,color .25s ease}
.tabs a:hover{color:var(--fg)}
.tabs a[aria-current="page"]{background:var(--card);color:var(--fg)}
.tabs .dot{width:7px;height:7px;border-radius:50%;background:var(--hl)}
.mebtn{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 14px 0 4px;border-radius:999px;border:0;background:var(--chip);cursor:pointer;font-weight:700;font-size:14px}
.view{max-width:1240px;padding:0 20px 60px}
.tabs a{transition:transform .3s var(--spring),background-color .25s ease,color .25s ease}
.tabs a:hover{transform:translateY(-3px) rotate(-3deg)}
```

Phone tab bar (inside `@media (max-width:1023px)`):

```css
.tabbar{display:grid;grid-template-columns:repeat(5,1fr);align-items:end;position:fixed;z-index:40;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom));height:68px;padding:0 6px 8px;border-radius:26px;background:var(--block);color:var(--blockfg);box-shadow:0 20px 40px -20px rgba(0,0,0,.55)}
.tabbar a,.tabbar button{display:flex;flex-direction:column;align-items:center;gap:3px;text-decoration:none;font-size:11px;font-weight:700;color:rgba(255,255,255,.6);background:none;border:0;padding:0;cursor:pointer}
.tabbar [aria-current="page"]{color:#fff}
.tabbar [aria-current="page"] svg{stroke:#b58cff}
.tabbar .qrb{position:relative;top:-14px;width:62px;height:62px;margin:0 auto;border-radius:22px;background:var(--p);color:#fff;justify-content:center;box-shadow:0 14px 26px -10px rgba(122,50,249,.8),0 0 0 5px var(--bg)}
.tabbar .qrb svg{width:26px;height:26px}
```


Rules: five slots (Home, Tips, QR, Withdraw, More). The QR button is the raised one. The shell gets bottom padding of `110px + safe area` so nothing hides behind the bar.

---

## 3. Poster header (L3)

The opening of every loud screen. Order never changes: chip → serif line → giant thing → serif sentence → actions or stamps → tape.

```html
<section class="lhd">
  <button class="stk" style="top:4%;right:6%;--sr:12deg">…sticker svg…</button>
  <span class="spec rl">✦ Newest first</span>
  <h1 class="lhi rl">Every tip. Every note.</h1>
  <div class="lbig num rl"><span data-count="264">0</span><span class="lunit">tips</span></div>
  <p class="lsay rl"><em>176</em> came with a note. You keep 97% of every one.</p>
  <div class="lstamps rv">…two stamps…</div>
</section>
<div class="ltape gap">…</div>
```

```css
.spec{display:inline-flex;align-items:center;gap:8px;padding:9px 16px 9px 12px;border-radius:999px;background:var(--pbtn);color:#fff;font-weight:700;font-size:13px;letter-spacing:.01em}
.spec svg{width:16px;height:16px}
.lhi{margin:0;font-family:"DM Serif Display",serif;font-weight:400;font-size:clamp(34px,3.6vw,56px);line-height:1;letter-spacing:-.02em}
.lbig{font-weight:800;font-size:clamp(64px,16.5vw,250px);letter-spacing:-.075em;line-height:.8;white-space:nowrap;margin:10px 0 0 -.03em}
.lbig .cur{font-family:"DM Serif Display",serif;font-weight:400;font-size:.46em;vertical-align:.7em;letter-spacing:0;margin-right:.08em}
.lsay{margin:0;max-width:26ch;font-family:"DM Serif Display",serif;font-size:clamp(24px,2.6vw,38px);line-height:1.1}
.lsay em{font-style:normal;background:#0b0b0b;color:#fff;padding:0 .18em;border-radius:.16em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.lacts{display:flex;flex-wrap:wrap;gap:10px}
.lacts .pill{height:60px;padding:0 30px;font-size:16px}
.pill.kk{background:#0b0b0b;color:#fff}
.pill.gw{background:transparent;color:#fff;box-shadow:inset 0 0 0 2px #fff}
.lacts .pill{flex:1 1 auto;padding:0 18px;height:56px}
.lhd{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:14px;padding:clamp(10px,2vw,28px) 0 clamp(30px,3.4vw,50px);min-width:0}
.lhd .lbig{margin-top:2px;max-width:100%}
.lhd .lsay{max-width:30ch}
.lhd .lstamps{margin-top:12px}
.lhd > .stk{width:clamp(58px,7vw,96px)}
.lunit{font-family:"DM Serif Display",serif;font-weight:400;font-size:.26em;letter-spacing:0;margin-left:.22em}
.lword{font-weight:800;font-size:clamp(64px,15vw,230px);letter-spacing:-.075em;line-height:.82;margin:2px 0 0 -.03em;white-space:nowrap}
.shell:not([data-scene="purple"]) .pill.gw{color:var(--fg);box-shadow:inset 0 0 0 2px var(--fg)}
.shell[data-scene="ink"] .lsay em,html[data-theme="dark"] .shell:not([data-scene]) .lsay em{background:#7A32F9}
.lbig,.lword{text-shadow:0.0042em 0.0042em 0 var(--ex),0.0084em 0.0084em 0 var(--ex),0.0126em 0.0126em 0 var(--ex),0.0168em 0.0168em 0 var(--ex),0.0210em 0.0210em 0 var(--ex),0.0252em 0.0252em 0 var(--ex),0.0294em 0.0294em 0 var(--ex),0.0336em 0.0336em 0 var(--ex),0.0378em 0.0378em 0 var(--ex),0.0420em 0.0420em 0 var(--ex),0.0462em 0.0462em 0 var(--ex),0.0504em 0.0504em 0 var(--ex),0.0546em 0.0546em 0 var(--ex),0.0588em 0.0588em 0 var(--ex)}
.lbig .cur{text-shadow:none}
.lbal .lbig{font-size:clamp(72px,19.6vw,310px)}
.lhi{transition:letter-spacing .5s var(--spring),transform .5s var(--spring);transform-origin:left center}
```


Helper used by every loud screen:

```js
function lhd(chip, hi, big, say, extra, stks) { return '<section class="lhd">' + (stks || '') + '<span class="spec rl">' + LSTAR + chip + '</span><h1 class="lhi rl">' + hi + '</h1>' + (big || '') + (say ? '<p class="lsay rl">' + say + '</p>' : '') + (extra || '') + '</section>'; }
```


### Home's poster

Home uses a grid so the 3D stage sits beside the greeting and the balance runs full width.

```css
.loud{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.9fr);grid-template-areas:"top stage" "bal bal" "copy pile";align-items:start;gap:0 28px;padding:clamp(6px,1.4vw,20px) 0 clamp(48px,6vw,90px)}
.ltop{grid-area:top;align-self:end;position:relative;z-index:3;display:flex;flex-direction:column;align-items:flex-start;gap:16px;padding-bottom:10px;min-width:0}
.lrow{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.lstage{grid-area:stage;position:relative;z-index:1;margin-bottom:clamp(-140px,-8vw,-40px);min-width:0}
.lstage .stage{height:min(44vh,420px);min-height:260px}
.lstage .hint{display:none}
.lbal{grid-area:bal;position:relative;z-index:3;min-width:0}
.lbal .lbl{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:var(--sub)}
.lbal .eye{width:36px;height:36px;border-radius:50%;border:0;background:#0b0b0b;color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
.lbal .eye svg{width:17px;height:17px}
.lpend{display:flex;align-items:center;gap:8px;margin-top:16px;font-weight:600;font-size:14.5px;color:var(--sub)}
.lcopy{grid-area:copy;position:relative;z-index:3;display:flex;flex-direction:column;align-items:flex-start;gap:22px;padding-top:clamp(18px,2.4vw,34px);min-width:0}
.lpile{grid-area:pile;position:relative;min-height:460px;margin-top:clamp(30px,4vw,60px)}
.loud{grid-template-columns:minmax(0,1fr);grid-template-areas:"stage" "top" "bal" "copy" "pile";gap:0}
.lstage{margin-bottom:-24px}
.lstage .stage{height:230px;min-height:0}
.ltop{padding-bottom:6px}
.lpile{margin-top:34px}
.lpile{min-height:0;display:flex;flex-direction:column;gap:16px;padding-bottom:24px}.lnote{position:relative;left:auto;top:auto}.lnote:nth-child(2){align-self:flex-end}.lnote:nth-child(3){align-self:center}.lbig{font-size:clamp(64px,19vw,250px)}
.lholdtip{font-weight:600;font-size:13.5px;opacity:.85}
```

The full Home header, including the sentence logic, the stamps and the note pile:

```js
function loudHero(o) {
  var tc = window.tmContext || {}, notes = o.noted.slice(0, 3), recent = tipsList().slice(0, 12);
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg>';
  var say;
  if (STATE.fresh) say = 'Share your link. Your <em>first tip</em> lands right here.';
  else if (o.nToday) say = '<em>' + o.nToday + (o.nToday === 1 ? ' tip' : ' tips') + '</em> today' + (notes.length ? '. The latest note: “' + esc(notes[0].note) + '”' : ', and ' + naira(o.week) + ' this week.');
  else say = 'Quiet day so far. <em>' + naira(o.week) + '</em> this week.';
  function pct(a, b) { if (!b) return a ? 'New' : '—'; var p = Math.round((a - b) / b * 100); return (p > 0 ? '↑ ' : p < 0 ? '↓ ' : '') + Math.abs(p) + '%'; }
  function dir(a, b) { return !b ? '' : a > b ? 'up' : a < b ? 'down' : ''; }
  var h = '<section class="loud" aria-labelledby="loudH">' +
    stk('heart', 'top:2%;left:47%;--sr:-14deg') + stk('coin', 'bottom:2%;left:40%;--sr:10deg', tc.sym || '₦') + stk('bell', 'bottom:30%;right:-1%;--sr:8deg') +
    '<div class="ltop"><div class="lrow rl"><span class="spec">' + STAR + esc(o.chip) + '</span><button class="lswap" data-act="loudswap">See the current home</button></div>' +
    '<h1 class="lhi rl" id="loudH">' + greeting() + ', ' + esc(USER.first) + '.</h1></div>' +
    '<div class="stageslot lstage rr" id="stageSlot"></div>' +
    '<div class="lbal rl' + (STATE.hideBal ? ' hidden-amt' : '') + '" id="balCard"><div class="lbl">Your balance <button class="eye" data-act="hide" aria-label="' + (STATE.hideBal ? 'Show balance' : 'Hide balance') + '">' + I(STATE.hideBal ? 'eye' : 'eyeoff') + '</button>' + (STATE.bank && STATE.kyc === 'done' && o.bal > 0 ? '<span class="lholdtip">Hold the number to withdraw</span>' : '') + '</div>' +
    (function () { var can = STATE.bank && STATE.kyc === 'done' && o.bal > 0; return '<div class="lbig num' + (can ? ' lhold" id="holdBal" role="button" tabindex="0" aria-label="Press and hold to withdraw ' + naira(o.bal) + ' to GTBank ending 4821' : '') + '"><span class="amt"><span class="cur">₦</span><span data-count="' + o.bal + '">0</span></span></div>' + (can ? '' : (!STATE.fresh && o.bal <= 0 ? '<div class="lholdhint"><span>Your balance is empty. <a href="#/home" data-act="addmoney">Add sample money</a> to keep testing.</span></div>' : '')); })() +
    (o.pend ? '<div class="lpend">' + I('clock') + '<span><span class="amt">' + naira(o.pend) + '</span> being checked. It joins your balance once it clears.</span></div>' : '') + '</div>' +
    '<div class="lcopy"><p class="lsay rl">' + say + '</p>' +
    '<div class="lacts rl"><a class="pill w" href="#/withdraw">' + I('withdraw') + 'Withdraw</a><button class="pill kk" data-act="share">' + I('share') + 'Share link</button><a class="pill gw" href="#/qr">' + I('qr') + 'Show QR</a></div>' +
    (STATE.fresh ? '' : '<div class="lstamps rv"><div class="lstamp"><span>Today</span><b class="num">' + naira(o.today) + '</b><small class="' + dir(o.today, o.yday) + '">' + pct(o.today, o.yday) + ' vs yesterday</small></div><div class="lstamp w"><span>This week</span><b class="num">' + naira(o.week) + '</b><small class="' + dir(o.week, o.lweek) + '">' + pct(o.week, o.lweek) + ' vs last week</small></div></div>') + '</div>' +
    '<div class="lpile rv" role="group" aria-label="Latest notes. You can drag them around.">' + (notes.length ? notes.map(function (t, i) {
      var pos = [['0%', '0px', '-5deg'], ['26%', '136px', '4deg'], ['4%', '280px', '-2deg']][i];
      return '<button class="paper lnote" data-act="tip" data-id="' + t.id + '" style="--x:' + pos[0] + ';--y:' + pos[1] + ';--r:' + pos[2] + '"><span class="a num">' + naira(t.amt) + '</span><q>' + esc(t.note) + '</q><small>— ' + esc(t.name || 'Anonymous') + ' · ' + when(t.at) + '</small></button>';
    }).join('') : '<div class="paper lnote" style="--x:10%;--y:20px;--r:-4deg;cursor:default"><q>Your first note will land here.</q><small>Notes from supporters show up as they come in.</small></div>') + '</div>' +
    '</section>';
  var tape = recent.length ? recent.map(function (t) { return '<span><b>' + naira(t.amt) + '</b> from ' + esc(who(t)) + '</span>'; }) : ['<span>Share your link</span>', '<span>Put your QR where people can see it</span>', '<span><b>A little tip</b> goes a long way</span>'];
  var row = tape.join('<i></i>') + '<i></i>';
  return h + '<div class="ltape" aria-hidden="true"><div class="track">' + row + row + '</div></div><div class="ltape alt" aria-hidden="true"><div class="track">' + row + row + '</div></div>';
}
```


---

## 4. Stamps

A fact, stated flat. Black, then white, alternating, each tilted the other way.

```css
.lstamps{display:flex;flex-wrap:wrap;gap:12px;margin-top:4px}
.lstamp{display:flex;flex-direction:column;gap:3px;padding:14px 20px 16px;border-radius:22px;background:#0b0b0b;color:#fff;transform:rotate(-2.5deg)}
.lstamp.w{background:#fff;color:#0b0b0b;transform:rotate(3deg)}
.lstamp span{font-weight:700;font-size:12.5px;opacity:.8}
.lstamp b{font-weight:800;font-size:clamp(24px,2.4vw,34px);letter-spacing:-.04em;line-height:1.05}
.lstamp small{font-weight:800;font-size:12.5px;opacity:.8}
.lstamp small.up{color:#4ade80;opacity:1}.lstamp small.down{color:#f87171;opacity:1}
.lstamp.w small.up{color:#15803d}.lstamp.w small.down{color:#b91c1c}
.shell[data-scene="ink"] .lstamp:not(.w){background:#7A32F9}
.lstamp{transition:transform .45s var(--spring)}
.lstamp:hover{transform:rotate(0deg) scale(1.12)}
```

```js
function lstamp(label, val, small, w) { return '<div class="lstamp' + (w ? ' w' : '') + '"><span>' + label + '</span><b class="num">' + val + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</div>'; }
```


Use: two under a poster header; four in a row for a stats strip (Earnings); a ranked row (`#2`, `#3`, `#4`) for comparisons. Value first in size, label small above, change small below. Up is green `#4ade80` on black and `#15803d` on white; down is `#f87171` and `#b91c1c`.

---

## 5. Tape

A full-bleed scrolling band under every L3 header. Hearts sit between items. Items are short live facts.

```css
@keyframes tk{to{transform:translateX(-50%)}}
.ltape{position:relative;z-index:4;margin:-10px calc(50% - 50vw - 40px) 24px;transform:rotate(-2.2deg);background:#0b0b0b;color:#fff;padding:18px 0;overflow:hidden}
.ltape .track{display:flex;align-items:center;gap:26px;width:max-content;animation:tk 38s linear infinite;font-weight:800;font-size:clamp(18px,2vw,28px);letter-spacing:-.03em;white-space:nowrap}
.ltape b{color:#b58cff}
.ltape i{font-style:normal;color:#b58cff}
.ltape i::before{content:"\2665"}
.ltape{margin-top:6px}
.shell[data-scene="ink"] .ltape{background:#7A32F9}
.shell[data-scene="ink"] .ltape b,.shell[data-scene="ink"] .ltape i{color:#0b0b0b}
.ltape.gap{margin-top:34px;margin-bottom:64px}
.ltape.gap{margin-bottom:84px}
.ltape.alt{background:#fff;color:#0b0b0b;transform:rotate(2.6deg);margin-top:-52px;z-index:3;box-shadow:0 18px 30px -18px rgba(0,0,0,.5)}
.ltape.alt .track{animation-direction:reverse;animation-duration:30s}
.ltape.alt b,.ltape.alt i{color:#7A32F9}
.ltape{box-shadow:0 18px 30px -18px rgba(0,0,0,.5)}
```

```js
function ltape(items, cls) { if (!items.length) return ''; while (items.length < 6) items = items.concat(items); var row = items.map(function (x) { return '<span>' + x + '</span>'; }).join('<i></i>') + '<i></i>'; return '<div class="ltape ' + (cls || '') + '" aria-hidden="true"><div class="track">' + row + row + '</div></div>'; }
```


- Black tape on purple and lilac. Purple tape on black. A second white tape crossing the first, running the other way, on Home only.
- Leave at least 64px between the tape and the next control.
- Content is duplicated once so the loop is seamless; mark the tape `aria-hidden` and make sure the same facts exist elsewhere on the screen.

---

## 6. Paper and the binder clip

```css
.paper{position:relative;isolation:isolate;box-shadow:inset 0 0 0 .5px rgba(0,0,0,.1),0 1px 1px rgba(0,0,0,.14),0 6px 10px -4px rgba(0,0,0,.28),0 24px 36px -18px rgba(0,0,0,.5)}
.paper::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;opacity:.5;mix-blend-mode:multiply;background:linear-gradient(115deg,rgba(255,255,255,0) 40%,rgba(0,0,0,.07) 100%),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .28 0 0 0 0 .25 0 0 0 .55 0'/%3E%3C/filter%3E%3Cre /* …long data URI trimmed: copy from the reference */}
.paper::after{content:"";position:absolute;top:-36px;left:50%;width:60px;height:54px;margin-left:-30px;z-index:2;pointer-events:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.35)) drop-shadow(0 8px 10px rgba(0,0,0,.25));background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 72'%3E%3Cdefs%3E%3ClinearGradient id='b' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%233a3a3f'/%3E%3Cstop offset='.35' stop-color='%23141416'/%3E%3Cstop offset='1' stop-color='%23050505'/%3E /* …long data URI trimmed: copy from the reference */}
```


`.paper::before` is a grain overlay (SVG fractal noise, multiply, 50%). `.paper::after` is the binder clip image, 60×54px, centred on the top edge, sitting 36px above it. Copy both data URIs from the reference.

Paper variants:

```css
.tnote{background:#FFFDF9;color:#0b0b0b;border-radius:20px;padding:18px 20px;box-shadow:0 18px 40px -26px rgba(0,0,0,.6);transform:rotate(-1.2deg)}
.qrcardx{width:min(320px,100%);background:#fff;color:#0b0b0b;border-radius:30px;padding:22px 22px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;box-shadow:0 30px 60px -30px rgba(40,10,90,.55);transition:background-color .3s ease,color .3s ease}
.qrcardx.dk{background:#0b0b0b;color:#fff}
.qrcardx.pp{background:#7A32F9;color:#fff}
.qrcardx .qrbox{width:100%;aspect-ratio:1/1;background:#fff;border-radius:20px;padding:10px}
.qrcardx .qrbox svg{width:100%;height:100%;display:block}
.qrcardx .scan{font-weight:800;font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.qrcardx .h{font-weight:700;font-size:21px;letter-spacing:-.03em}
.qrcardx .u{font-weight:600;font-size:12.5px;opacity:.6}
.pnote{background:#FFFDF9;color:#0b0b0b;border-radius:3px;padding:30px 24px 22px;transform:rotate(-2.2deg);margin:40px 10px 6px;display:flex;flex-direction:column;gap:10px;transition:transform .5s var(--spring);cursor:pointer;border:0;text-align:left;width:calc(100% - 20px)}
.pnote q{font-family:"DM Serif Display",serif;font-size:clamp(26px,2.6vw,34px);line-height:1.08;quotes:none}
.tnote{border-radius:3px;margin-top:34px;padding:26px 22px 18px}
.qrcardx{border-radius:4px;transform:rotate(-3deg);transition:transform .6s var(--spring),background-color .3s ease,color .3s ease}
.lnote{position:absolute;left:var(--x);top:var(--y);width:min(310px,86%);background:#FFFDF9;color:#0b0b0b;border-radius:3px;padding:30px 22px 18px;display:flex;flex-direction:column;gap:8px;border:0;text-align:left;font:inherit;transform:rotate(var(--r));transition:transform .5s var(--spring);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
.lnote:hover{transform:rotate(calc(var(--r) * -.4)) scale(1.03)}
.lnote.drag{cursor:grabbing;transform:rotate(0deg) scale(1.06);transition:transform .2s ease}
.lnote .a{font-weight:800;font-size:15px;color:#7A32F9;letter-spacing:-.01em}
.lnote q{font-family:"DM Serif Display",serif;font-size:clamp(20px,1.8vw,25px);line-height:1.08;quotes:none}
.lnote small{font-weight:700;font-size:12.5px;color:#5b5852}
.lnote{width:min(300px,78%)}
.wnote{display:flex;flex-direction:column;gap:8px;width:100%;break-inside:avoid;margin:40px 0 16px;background:#FFFDF9;color:#0b0b0b;border-radius:3px;padding:28px 20px 16px;border:0;text-align:left;font:inherit;cursor:pointer;transform:rotate(var(--r));transition:transform .5s var(--spring)}
.wnote:hover{transform:rotate(0deg) scale(1.04)}
.wnote .a{font-weight:800;font-size:15px;color:#7A32F9;display:flex;align-items:center;gap:8px}
.wnote q{font-family:"DM Serif Display",serif;font-size:clamp(21px,1.9vw,26px);line-height:1.08;quotes:none}
.wnote small{font-weight:700;font-size:12.5px;color:#5b5852}
.wpill{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;width:100%;break-inside:avoid;margin:0 0 14px;background:#0b0b0b;color:#fff;border-radius:22px;padding:14px 18px;border:0;text-align:left;font:inherit;font-weight:600;font-size:13.5px;cursor:pointer;transform:rotate(var(--r));transition:transform .5s var(--spring)}
.wpill:hover{transform:rotate(0deg) scale(1.04)}
.wpill b{font-weight:800;font-size:22px;letter-spacing:-.04em}
.wpill span{opacity:.75}
.actnode.slip{background:#FFFDF9;color:#0b0b0b;border-radius:3px;transform:rotate(2.5deg);padding-top:22px}
.actnode.slip.pop{animation:slipin .45s var(--spring)}
```


- **Note with words**: paper, amount in purple 800, quote in DM Serif, signature line "— Name · when".
- **Tip without words**: a black rounded pill with the amount and "from Name". It still gets a clip when it hangs on a rope.
- **QR card**: paper, tilted -3°, straightens on hover; white, black or purple card.
- **Bank slip**: small paper, tilted 2.5°, bank and last four digits, amount, status tag.

---

## 7. Rope feed

Notes hang from ropes. The rope is computed from the weights; see `MOTION.md` section 3 for the physics. Markup per row:

```html
<div class="ropes">
  <div class="rrow" data-r="0" style="z-index:1">
    <svg class="ropesvg"></svg>            <!-- rope behind the cards -->
    <button class="paper rcard wnote" …>…</button>
    <button class="paper rcard wpill" …>…</button>
    <svg class="ropesvg front"></svg>      <!-- rope inside each handle + front wire -->
  </div>
</div>
```

```css
.lbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:6px 0 10px}
.lbar > div:last-child{min-width:0;max-width:100%}
.ropes{display:flex;flex-direction:column;padding:14px 0 40px}
.rrow{position:relative;display:flex;align-items:flex-start;padding:0 4px}
.ropesvg{position:absolute;left:-60px;top:0;width:calc(100% + 120px);height:100%;overflow:visible;pointer-events:none;z-index:0;filter:drop-shadow(0 4px 3px rgba(0,0,0,.28))}
.ropesvg.front{z-index:6;filter:none}
.rcard{min-width:0;transform-origin:50% -28px;transform:rotate(calc(var(--r,0deg) + var(--a,0deg)))!important;transition:none!important;animation:none!important;will-change:transform}
.rcard.wnote,.rcard.wpill{width:auto}
.rcard.wpill{padding-top:22px;border-radius:18px}
.rcard:hover{z-index:5!important}
.rfill{min-width:0}
.lbar .seg{background:var(--card)}
.lbar .seg button[aria-pressed="true"]{background:#0b0b0b;color:#fff}
```


Rows hold 4 cards on desktop (3–5 by width) and 2 on phones. Cards overlap their neighbours by 3–16px and rows are pulled 30–76px into each other, alternating which row is in front, so some ropes pass behind cards. A "No ropes" view (staggered columns, floating clips) exists behind a toggle for comparison; ropes are the default.

---

## 8. Stickers

```css
.stk{position:absolute;z-index:4;width:clamp(58px,7vw,92px);aspect-ratio:1/1;filter:drop-shadow(0 14px 18px rgba(0,0,0,.28));transform:rotate(var(--sr,-10deg));transition:transform .45s cubic-bezier(.34,1.56,.64,1);cursor:pointer;border:0;padding:0;background:transparent}
.stk svg{display:block;width:100%;height:100%}
.stk:hover{transform:rotate(calc(var(--sr,-10deg) * -1)) scale(1.12)}
.stk.spin{animation:stkspin .7s cubic-bezier(.34,1.56,.64,1)}
@keyframes stkspin{from{transform:rotate(var(--sr,-10deg)) scale(1)}50%{transform:rotate(200deg) scale(1.2)}to{transform:rotate(calc(var(--sr,-10deg) + 360deg)) scale(1)}}
```

```js
function stk(kind, style, sym) {
  var i = ++stkN, svg;
  if (kind === 'heart') svg = '<svg viewBox="0 0 64 60" aria-hidden="true"><defs><linearGradient id="sh' + i + '" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#c9a9ff"/><stop offset=".45" stop-color="#7A32F9"/><stop offset="1" stop-color="#4a16b5"/></linearGradient></defs><path transform="translate(2 2) scale(1.875)" d="' + HEART + '" fill="url(#sh' + i + ')" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="19" cy="17" rx="7" ry="4.5" fill="#fff" opacity=".55" transform="rotate(-28 19 17)"/></svg>';
  else if (kind === 'bell') svg = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="sb' + i + '" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#d6c2ff"/><stop offset="1" stop-color="#9b6bff"/></linearGradient></defs><rect x="29" y="10" width="6" height="9" rx="3" fill="#e8e5df" stroke="#fff" stroke-width="1.5"/><circle cx="32" cy="9" r="5" fill="#e8e5df" stroke="#fff" stroke-width="1.5"/><path d="M9 46a23 23 0 0 1 46 0z" fill="url(#sb' + i + ')" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><rect x="4" y="45" width="56" height="10" rx="5" fill="#0b0b0b" stroke="#fff" stroke-width="2.5"/></svg>';
  else svg = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="sc' + i + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d6c2ff"/><stop offset=".5" stop-color="#7A32F9"/><stop offset="1" stop-color="#3d1296"/></radialGradient></defs><circle cx="32" cy="32" r="29" fill="url(#sc' + i + ')" stroke="#fff" stroke-width="3"/><circle cx="32" cy="32" r="21" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/><text x="32" y="42" text-anchor="middle" font-family="Manrope,sans-serif" font-weight="800" font-size="28" fill="#fff">' + (sym || '₦') + '</text><ellipse cx="21" cy="17" rx="7" ry="3.5" fill="#fff" opacity=".5" transform="rotate(-30 21 17)"/></svg>';
  return '<button type="button" class="stk" data-act="spin" aria-label="Spin the sticker" style="' + style + '">' + svg + '</button>';
}
```


Three kinds: heart, coin (with any currency symbol), bell. All share the white die-cut outline, a lit gradient and a highlight ellipse. Place them on corners and edges with `--sr` between -14° and 14°. One or two per screen.

### Sticker bomb
A fixed layer where the person slaps stickers that stay across screens. Kinds: heart, coin ₦, coin $, bell, and word stamps "PAID", "WOW", "10/10", "₦₦₦", "THANK YOU". Drag to move, double-click to peel. Stored locally, 24 at most.

```css
#stkLayer{position:fixed;inset:0;z-index:60;pointer-events:none}
.sbx{position:absolute;pointer-events:auto;touch-action:none;filter:drop-shadow(0 12px 14px rgba(0,0,0,.35));user-select:none;-webkit-user-select:none}
.sbx.in{animation:slap .4s cubic-bezier(.2,1.6,.4,1)}
@keyframes slap{from{transform:rotate(var(--sr2,0deg)) scale(2.4);opacity:0}to{transform:rotate(var(--sr2,0deg)) scale(1);opacity:1}}
.sbx{transform:rotate(var(--sr2,0deg))}
.sbx .stk{position:static;width:84px;pointer-events:none;filter:none;transform:none!important}
.sbx.word{font-weight:800;font-size:30px;letter-spacing:-.03em;line-height:1;padding:8px 14px 10px;border-radius:14px;background:#fff;color:#0b0b0b;border:4px solid #0b0b0b}
.sbx.word.p{background:#7A32F9;color:#fff;border-color:#fff}
.sbx.word.k{background:#0b0b0b;color:#fff;border-color:#fff}
.stkfab{position:fixed;left:16px;bottom:18px;z-index:61;height:52px;padding:0 20px;border-radius:999px;border:3px solid #fff;background:#0b0b0b;color:#fff;font-weight:800;font-size:15px;display:inline-flex;align-items:center;gap:8px;transform:rotate(-4deg);box-shadow:0 16px 30px -12px rgba(0,0,0,.6);transition:transform .3s var(--spring)}
.stkfab:hover{transform:rotate(3deg) scale(1.08)}
```


---

## 9. Buttons, chips and controls

```css
.pill{position:relative;overflow:hidden;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 22px;border-radius:999px;border:0;font-weight:700;font-size:15px;text-decoration:none;cursor:pointer;background:var(--chip);color:var(--fg);transition:transform .2s ease,background-color .2s ease,opacity .2s ease;white-space:nowrap}
.pill:active{transform:scale(.96)}
.pill.p{background:var(--pbtn);color:#fff}
.pill.p:hover{background:var(--pd)}
.pill.k{background:var(--fg);color:var(--bg)}
.pill.w{background:#fff;color:#0b0b0b}
.pill.ghost{background:transparent;box-shadow:inset 0 0 0 1.5px var(--line)}
.pill.sm{height:38px;padding:0 16px;font-size:14px}
.pill.danger{background:var(--badbg);color:var(--bad)}
.pill[disabled]{opacity:.45;pointer-events:none}
.chipbtn{height:38px;padding:0 15px;border-radius:999px;border:0;background:var(--card);box-shadow:inset 0 0 0 1.5px var(--line);font-weight:700;font-size:13.5px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:background-color .2s ease,color .2s ease,box-shadow .2s ease}
.chipbtn[aria-pressed="true"]{background:var(--fg);color:var(--bg);box-shadow:none}
.seg{display:inline-flex;padding:4px;border-radius:999px;background:var(--chip);gap:2px}
.seg button{height:36px;padding:0 16px;border-radius:999px;border:0;background:transparent;font-weight:700;font-size:13.5px;cursor:pointer;color:var(--sub);transition:background-color .25s ease,color .25s ease}
.seg button[aria-pressed="true"]{background:var(--card);color:var(--fg);box-shadow:0 2px 8px -4px rgba(0,0,0,.3)}
.inp{height:50px;border-radius:16px;border:0;background:var(--card2);box-shadow:inset 0 0 0 1.5px var(--line);padding:0 16px;font-size:15px;font-weight:600;width:100%;transition:box-shadow .2s ease}
.inp:focus{outline:none;box-shadow:inset 0 0 0 2px var(--p)}
.inpwrap{display:flex;align-items:center;gap:0;border-radius:16px;background:var(--card2);box-shadow:inset 0 0 0 1.5px var(--line);overflow:hidden}
.sw{position:relative;width:52px;height:32px;flex:0 0 52px;border-radius:999px;border:0;background:var(--chip);cursor:pointer;transition:background-color .25s ease;padding:0}
.sw::after{content:"";position:absolute;top:4px;left:4px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25);transition:transform .3s var(--spring)}
.sw[aria-checked="true"]{background:var(--p)}
.sw[aria-checked="true"]::after{transform:translateX(20px)}
.tag{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 10px;border-radius:999px;font-size:12px;font-weight:800;white-space:nowrap}
.tag.ok{background:var(--okbg);color:var(--ok)}
.tag.warn{background:var(--warnbg);color:var(--warn)}
.tag.bad{background:var(--badbg);color:var(--bad)}
.tag.p{background:var(--pl);color:var(--hl)}
.tag.k{background:var(--chip);color:var(--sub)}
.tag .d{width:6px;height:6px;border-radius:50%;background:currentColor}
.tag.warn .d{animation:blink 1.4s ease-in-out infinite}
.pill{transition:transform .3s var(--spring),background-color .2s ease}
.pill:hover{transform:scale(1.07) rotate(-2deg)}
```


- Primary action on a poster: white pill (`.w`) on purple, black (`.kk`) second, outlined (`.gw`) third. 60px tall, 30px side padding.
- Inside cards and sheets: purple pill (`.p`) for the primary, black for the second, chip-grey for the rest. 48px tall.
- Pills grow 7% and tilt -2° on hover, shrink to 96% on press, and ripple from the tap point.
- Status tags: green "Paid" / "Sent" / "Landed", amber "Checking" / "On its way" with a blinking dot, red "Held" / "Failed", purple "Pro", grey neutral.

---

## 10. The hold circle (pick an amount)

From the landing page's hold-to-tip. On Withdraw it picks the amount.

```css
.hcwrap{display:flex;flex-direction:column;align-items:center;gap:14px}
.hcirc{width:230px;height:230px;border-radius:50%;border:0;padding:0;cursor:pointer;background:conic-gradient(#fff calc(var(--h,0) * 360deg),rgba(255,255,255,.22) 0);display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .3s var(--spring)}
.hcirc:active{transform:scale(.96)}
.hcirc span{width:196px;height:196px;border-radius:50%;background:#0b0b0b;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:21px;text-align:center;padding:0 18px;pointer-events:none}
.hcirc:focus-visible{outline:3px solid #fff;outline-offset:6px;border-radius:50%}
.hchint{font-weight:600;font-size:15px;color:#fff;text-align:center;max-width:250px;min-height:2.9em}
```

```js
function wireCircle() {
  var c = $('#hcirc'); if (!c) return;
  var bal = balance(), inp = $('#wamt'), lbl = $('#hcLbl'), hint = $('#hcHint'), raf = 0, t0 = 0, timer = 0, down = false, filling = false, full = false, chosen = 0;
  function set(v) { inp.value = v.toLocaleString('en-NG'); fitAmt(inp); var h = $('#wHint'); h.textContent = 'Available: ' + naira(bal); h.style.color = ''; }
  function step(now) {
    if (!filling) return;
    var p = Math.min(1, (now - t0) / 2600), v = p >= 1 ? bal : Math.round(Math.pow(p, 1.6) * bal / 500) * 500;
    c.style.setProperty('--h', p.toFixed(3));
    if (v !== chosen) { if (Math.floor(v / 10000) !== Math.floor(chosen / 10000)) buzz(5); chosen = v; set(v); }
    if (p >= 1) { filling = false; full = true; buzz([14, 40, 22]); lbl.textContent = 'All of it'; hint.textContent = 'That’s everything. Tap the circle to send it, or hold again to change.'; return; }
    raf = requestAnimationFrame(step);
  }
  function start(e) {
    if (e) e.preventDefault(); if (down) return; down = true; buzz(8);
    timer = setTimeout(function () { filling = true; chosen = -1; lbl.textContent = 'Let go'; hint.textContent = 'Keep holding for more.'; t0 = performance.now(); raf = requestAnimationFrame(step); }, 230);
  }
  function end() {
    if (!down) return; down = false; clearTimeout(timer);
    if (filling) { filling = false; cancelAnimationFrame(raf); if (chosen > 0) { lbl.textContent = 'Send'; hint.textContent = naira(chosen) + '. Tap the circle to send it, or hold again to change.'; } else { set(0); lbl.textContent = 'Hold'; hint.textContent = 'Hold to fill it up. Let go at the amount you want.'; c.style.setProperty('--h', 0); } return; }
    if (full) { full = false; return; }
    if (parseAmt(inp.value) > 0) withdrawReview(); else { toast('Hold the circle to fill it up'); c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  }
  c.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { c.addEventListener(ev, end); });
  c.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) start(e); });
  c.addEventListener('keyup', function (e) { if (e.key === 'Enter' || e.key === ' ') end(); });
  c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  c.addEventListener('click', function (e) { e.preventDefault(); });
}
```


Behaviour: hold to fill from ₦0 to the whole balance over 2.6s (eased so small amounts are easy to hit, ₦500 steps); let go to stop; hold to the end for "All of it"; tap once an amount is set to open the confirm sheet; hold again to start over. A 230ms delay separates a tap from a hold.

---

## 11. The giant amount field (Withdraw)

```css
.amtin{display:flex;align-items:baseline;justify-content:center;gap:4px;font-weight:600;letter-spacing:-.06em;line-height:1}
.amtin span{font-size:44px;opacity:.6}
.amtin input{border:0;background:transparent;font-size:clamp(52px,14vw,72px);font-weight:600;letter-spacing:-.06em;width:6ch;max-width:80%;text-align:left;padding:0;color:inherit}
.amtin span{font-size:clamp(34px,9vw,44px)}
.amtin input:focus{outline:none}
.amtin input{font-weight:500}
.wside{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:start;margin-top:26px}
.wside > .card{margin-top:0!important}
.wmain{background:transparent!important;padding:6px 0 0!important;border-radius:0!important;--pbtn:#0b0b0b;align-items:flex-start}
.wmain > label{text-align:left!important;font-weight:700;font-size:15px;color:#fff!important}
.wmain .amtin{justify-content:flex-start;max-width:100%}
.wmain .amtin input{font-size:clamp(64px,14vw,200px);font-weight:800;letter-spacing:-.075em;line-height:.9;max-width:100%}
.wmain .amtin span{font-family:"DM Serif Display",serif;font-weight:400;font-size:clamp(34px,6.4vw,92px);opacity:1;align-self:flex-start;margin-top:.1em}
.wmain .chips{justify-content:flex-start!important}
.wmain #wHint{text-align:left!important;color:rgba(255,255,255,.86)}
.wmain .bankcard,.wmain .pill.block-w{max-width:520px;width:100%}
.wmain .bankcard{background:#0b0b0b;box-shadow:none}
.wmain > div[style*="text-align:center"]{text-align:left!important}
.wmain .big{font-weight:800!important;font-size:clamp(64px,14vw,200px)!important;letter-spacing:-.075em;line-height:.9}
.wmain .stk{top:-10px!important;right:4%!important}
.wmain .stk{display:none}
```


The amount is an input set at giant size straight on the purple page, with a serif ₦. Width follows the digits (`fitAmt`). Chips for 25%, 50% and "All of it" sit under it. An amount over the balance turns the hint red and shakes the field.

---

## 12. Hold the balance (Home)

```css
.lbig.lhold{position:relative;display:inline-block;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .3s var(--spring)}
.lholdtip{font-weight:600;font-size:13.5px;opacity:.85}
.lbig.lhold::after{opacity:0;transition:opacity .2s ease;content:"";position:absolute;left:0;right:0;bottom:-.09em;height:.06em;min-height:8px;border-radius:99px;background:linear-gradient(90deg,#0b0b0b calc(var(--h,0) * 100%),rgba(255,255,255,.35) calc(var(--h,0) * 100%))}
.lbig.lhold.on::after{opacity:1}
.lbig.lhold:active{transform:scale(.985)}
.lbig.lhold:focus-visible{outline:3px solid #fff;outline-offset:8px;border-radius:20px}
.lholdhint{display:flex;align-items:center;gap:8px;margin-top:14px;font-weight:700;font-size:15px;color:#fff}
.lholdhint i{flex:0 0 9px;width:9px;height:9px;border-radius:50%;background:#0b0b0b;animation:blink 1.4s ease-in-out infinite}
.lholdhint a{color:#fff}
```

```js
function wireHoldBal() {
  var b = $('#holdBal'); if (!b) return;
  var raf = 0, t0 = 0, done = false, v = balance();
  function tick(t) { var k = Math.min(1, (t - t0) / 1300); b.style.setProperty('--h', k); if (k >= 1) { done = true; buzz([14, 40, 22]); var w = { id: 's' + Date.now(), at: new Date(), amt: v, status: 'way' }; STATE.withdrawals.unshift(w); pitLaunch(); snd('whoosh'); setTimeout(function () { moneyAct(v, w, v); }, 700); return; } raf = requestAnimationFrame(tick); }
  function start(e) { if (done) return; e.preventDefault(); buzz(8); b.classList.add('on'); t0 = performance.now(); raf = requestAnimationFrame(tick); }
  function stop() { if (done || !t0) return; cancelAnimationFrame(raf); if (performance.now() - t0 < 400) toast('Keep holding to withdraw'); t0 = 0; b.classList.remove('on'); b.style.setProperty('--h', 0); }
  b.addEventListener('pointerdown', start); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });
  b.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) start(e); }); b.addEventListener('keyup', stop);
  b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}
```


At rest the number looks exactly like the poster. A small "Hold the number to withdraw" sits beside the "Your balance" label. A black bar appears under the number only while it is held, fills in 1.3s, then the coins leave the pit and the money act starts. Releasing early cancels.

---

## 13. Coin pit

```css
.pit{position:relative;margin:70px 0 10px}
.pit .lhi{margin:0 0 6px}
.pit p{margin:0 0 18px;font-family:"DM Serif Display",serif;font-size:clamp(20px,2vw,28px)}
.pit canvas{display:block;width:100%;height:340px;border-radius:40px;background:#0b0b0b;touch-action:pan-y;box-shadow:inset 0 -30px 60px -30px rgba(122,50,249,.6)}
```


A black rounded pit, 340px tall (280px on phones), one coin per ₦5,000, 72 at most. Every fifth coin is silver-white; the rest are purple. Symbols rotate through ₦ ₦ ₦ $ € £. Physics and drawing are in `MOTION.md` section 5.

---

## 14. Money act overlay

```css
.act{position:fixed;inset:0;z-index:110;background:#7A32F9;color:#fff;display:flex;align-items:center;justify-content:center;padding:28px 24px;opacity:0;transition:opacity .35s ease,background-color .7s ease;overflow:auto}
.act[hidden]{display:none}
.act.on{opacity:1}
.act.landed{background:#0b0b0b}
.actin{width:min(820px,100%);display:flex;flex-direction:column;align-items:flex-start;gap:16px;margin:auto 0}
.act .lhi{margin:0}
.act .lbig{font-size:clamp(60px,15vw,200px);margin:0;white-space:nowrap}
.act .lsay{max-width:30ch;margin:0;min-height:2.2em}
.act.landed .lsay em{background:#7A32F9}
.actwire{position:relative;display:flex;align-items:center;justify-content:space-between;width:100%;margin:44px 0 14px;gap:12px}
.actwire::before{content:"";position:absolute;left:14%;right:14%;top:50%;border-top:3px dashed rgba(255,255,255,.45)}
.actmid{position:absolute;left:50%;top:50%;width:2px;height:2px}
.actnode{position:relative;z-index:1;display:flex;flex-direction:column;gap:2px;padding:14px 18px;border-radius:22px;background:#0b0b0b;color:#fff;min-width:min(150px,38vw);transition:background-color .6s ease}
.actnode small{font-weight:700;font-size:12.5px;opacity:.8}
.actnode b{font-weight:800;font-size:clamp(18px,2.6vw,28px);letter-spacing:-.03em}
.actnode.slip{background:#FFFDF9;color:#0b0b0b;border-radius:3px;transform:rotate(2.5deg);padding-top:22px}
.actnode.slip.pop{animation:slipin .45s var(--spring)}
.act.landed .actnode:not(.slip){background:#7A32F9}
.actnode .tag{align-self:flex-start;margin-top:4px}
.actx{position:absolute;top:18px;right:18px;background:rgba(255,255,255,.18);color:#fff}
.runner{position:absolute;top:50%;left:14%;width:22px;height:22px;margin:-11px;border-radius:50%;background:#fff;box-shadow:0 0 0 5px rgba(255,255,255,.3);animation:run 1.8s linear infinite;display:none}
.act.way .runner{display:block}
@keyframes run{to{left:86%}}
.actnote{font-weight:600;font-size:12.5px;opacity:.75}
.mc{position:fixed;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#d6c2ff 45%,#9b6bff);color:#3d1296;font-style:normal;font-weight:800;font-size:16px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2.5px #fff,0 8px 16px -6px rgba(0,0,0,.5);z-index:2;pointer-events:none}
.act{--ex:#0b0b0b}.act.landed{--ex:#7A32F9}
.act .lbig{text-shadow:0.0042em 0.0042em 0 var(--ex),0.0084em 0.0084em 0 var(--ex),0.0126em 0.0126em 0 var(--ex),0.0168em 0.0168em 0 var(--ex),0.0210em 0.0210em 0 var(--ex),0.0252em 0.0252em 0 var(--ex),0.0294em 0.0294em 0 var(--ex),0.0336em 0.0336em 0 var(--ex),0.0378em 0.0378em 0 var(--ex),0.0420em 0.0420em 0 var(--ex),0.0462em 0.0462em 0 var(--ex),0.0504em 0.0504em 0 var(--ex),0.0546em 0.0546em 0 var(--ex),0.0588em 0.0588em 0 var(--ex)}
.stampx{position:absolute;right:max(4%,calc(50% - 560px));top:9%;z-index:3;font-weight:800;font-size:clamp(40px,8vw,112px);letter-spacing:-.04em;line-height:1;padding:.08em .22em .12em;border:.09em solid currentColor;border-radius:.18em;color:#fff;background:rgba(122,50,249,.9);transform:rotate(-13deg) scale(3.4);opacity:0;pointer-events:none;box-shadow:0 20px 40px -16px rgba(0,0,0,.7)}
.act.landed .stampx{animation:slam .55s cubic-bezier(.2,1.5,.4,1) forwards}
@keyframes slam{0%{transform:rotate(-13deg) scale(3.4);opacity:0}60%{opacity:1}100%{transform:rotate(-13deg) scale(1);opacity:.95}}
```


Structure: serif title, giant amount, a wire with the source node on the left and a clipped bank slip on the right, a serif sentence, one white "Done" pill, a small note. The slammed stamp sits top right. Sequences are in `MOTION.md` section 4.

---

## 15. Sheets, toasts, banners

```css
.banner{display:flex;align-items:center;gap:14px;padding:14px 14px 14px 18px;border-radius:22px;background:var(--paper);box-shadow:inset 0 0 0 1.5px var(--line);margin-bottom:14px}
.banner .ic{width:40px;height:40px;border-radius:14px;background:var(--pl);color:var(--hl);display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.banner .txt{flex:1 1 220px;min-width:0}
.banner .txt b{display:block}
.banner .txt small{color:var(--sub);font-weight:500}
.scrim{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .3s ease}
.scrim.on{opacity:1;pointer-events:auto}
.sheet{position:fixed;z-index:90;right:0;top:0;bottom:0;width:min(480px,100%);background:var(--bg);display:flex;flex-direction:column;transform:translateX(104%);transition:transform .45s var(--ease);box-shadow:-30px 0 60px -30px rgba(0,0,0,.4)}
.sheet.on{transform:none}
.sheet .sh{display:flex;align-items:center;gap:10px;padding:18px 18px 8px}
.sheet .sh h2{flex:1;margin:0;font-weight:600;font-size:19px;letter-spacing:-.02em}
.sheet .sb{flex:1;overflow:auto;padding:8px 22px 28px;display:flex;flex-direction:column;gap:16px;overscroll-behavior:contain}
.sheet .sb{padding-bottom:calc(28px + env(safe-area-inset-bottom))}
.toast{position:fixed;z-index:100;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translate(-50%,30px);opacity:0;background:var(--fg);color:var(--bg);font-weight:700;font-size:14px;padding:12px 18px 12px 14px;border-radius:999px;display:flex;align-items:center;gap:8px;transition:opacity .25s ease,transform .4s var(--spring);pointer-events:none;white-space:nowrap}
.toast.on{opacity:1;transform:translate(-50%,0)}
.tamt{text-align:center;padding:10px 0 4px}
.tamt .big{font-size:64px;display:block}
.kv{display:flex;flex-direction:column;background:var(--card);border-radius:22px;padding:4px 18px}
.kv .row{padding:13px 0}
.kv .row span{color:var(--sub);font-weight:600}
.kv .row b{margin-left:auto;text-align:right}
.steps{display:flex;flex-direction:column;gap:0;padding:4px 0}
.steps div{display:flex;gap:12px;align-items:flex-start;position:relative;padding-bottom:14px}
.steps div::before{content:"";position:absolute;left:11px;top:24px;bottom:0;width:2px;background:var(--line)}
.steps div:last-child::before{display:none}
.steps i{width:24px;height:24px;border-radius:50%;background:var(--p);color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.steps i svg{width:14px;height:14px;stroke-width:3}
.steps .off i{background:var(--chip);color:var(--mute)}
.done{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;padding:20px 0}
.done .ring{width:96px;height:96px;border-radius:50%;background:var(--p);color:#fff;display:flex;align-items:center;justify-content:center;animation:pop .6s var(--spring)}
.done .ring svg{width:48px;height:48px;stroke-width:3;stroke-dasharray:30;stroke-dashoffset:30;animation:draw .5s .25s var(--ease) forwards}
```


- Sheet: 480px from the right on desktop; bottom sheet with 28px top radius and a grab handle on phones; swipe down over 110px closes it. Title in DM Serif 28px.
- Tip detail sheet: "Name tipped you", giant amount, status tag, the note on clipped paper tilted -1.2°, a key-value card (You keep, TipMe fee, They paid, When, Came from), a three-step status (Tip sent → Checked → In your balance), "Show this note on my page" switch, "Something wrong with this tip?".
- Toast: black pill, bottom centre, above the tab bar, 2.4s.
- Banner: paper-coloured row with a purple icon tile, a bold line, one sentence and one black pill.

---

## 16. Charts

Bars only. No lines, no pies, no axes.

```css
.chart{position:relative;height:180px;display:flex;align-items:flex-end;gap:8px;padding-top:28px}
.chart.tall{height:240px}
.chart .col{flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;height:100%;justify-content:flex-end;cursor:pointer;background:none;border:0;padding:0;min-width:0}
.chart .bar{width:100%;max-width:84px;border-radius:14px 14px 6px 6px;background:var(--bar);height:calc(100% - 24px);transform-origin:bottom;transform:scaleY(var(--s,1));transition:transform .9s var(--ease),background-color .25s ease}
.chart .col.hi .bar{background:var(--p)}
.chart .col:hover .bar,.chart .col.on .bar{background:var(--pd)}
.chart .col span{font-size:11.5px;font-weight:700;color:var(--mute);white-space:nowrap}
.chart.pre .bar{transform:scaleY(.02)}
.tip{position:absolute;top:0;transform:translateX(-50%);background:var(--fg);color:var(--bg);font-size:12.5px;font-weight:800;padding:6px 10px;border-radius:10px;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .2s ease,left .25s var(--ease)}
.tip.on{opacity:1}
.shell[data-scene="ink"] .chart .bar{background:repeating-linear-gradient(0deg,#3d1296 0 3px,#7A32F9 3px 13px);border-radius:12px 12px 4px 4px}
.shell[data-scene="ink"] .chart .col.hi .bar{background:repeating-linear-gradient(0deg,#b9b6b0 0 3px,#ffffff 3px 13px)}
.shell[data-scene="ink"] .chart .col:hover .bar{filter:brightness(1.25)}
```

```js
function bars(vals, labels, opt) {
  opt = opt || {};
  var max = Math.max.apply(null, vals.concat([1])), hiIdx = vals.indexOf(Math.max.apply(null, vals));
  return '<div class="chart pre' + (opt.tall ? ' tall' : '') + (vals.length > 8 ? ' many' : '') + '" role="img" aria-label="' + esc(opt.label || 'Chart') + '"><div class="tip"></div>' + vals.map(function (v, i) {
    return '<button class="col' + (i === hiIdx && v > 0 ? ' hi' : '') + '" data-v="' + esc(naira(v)) + (opt.sub ? ' · ' + esc(opt.sub[i]) : '') + '" aria-label="' + esc(labels[i] + ': ' + naira(v)) + '"><i class="bar" style="--s:' + Math.max(0.02, v / max).toFixed(3) + ';transition-delay:' + (i * 0.04).toFixed(2) + 's"></i><span>' + esc(labels[i]) + '</span></button>';
  }).join('') + '</div>';
}
```


- Bars grow from the bottom on entry, 40ms apart. The highest bar is highlighted. Hover, focus or tap shows a black tooltip with the value.
- On the black Earnings scene the bars are stacks of coins: a repeating 13px stripe. The best period is a white stack.
- Over 8 bars, hide every other label on phones.

---

## 17. QR

Real, scannable codes (error correction H so the centre logo is safe). Five module styles in the prototype: Classic squares, Rounded, Dots, Diamond, Soft; three code colourings; three card colours; an optional "Scan to tip @handle" frame. The live product has many more styles (see `SCREENS.md`); render each through the same function and show them as a strip of thumbnails.

```js
function qrSvg(text, st, col) {
  var M = qrMatrix(text); if (!M) return '<svg viewBox="0 0 10 10"><text x="5" y="5.5" font-size="1" text-anchor="middle">QR unavailable</text></svg>';
  var n = M.length, c = QCOLORS[col] || QCOLORS.k, body = c[0], eye = c[1], d = '';
  var R = { sq: [0, 0], round: [2, 1], circle: [3.5, 1.5] }[st.f];
  function inFinder(x, y) { return (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7); }
  var lo = Math.floor(n / 2) - 3, hi = Math.floor(n / 2) + 3;
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
    if (!M[y][x] || inFinder(x, y)) continue;
    if (st.logo && x >= lo && x <= hi && y >= lo && y <= hi) continue;
    if (st.m === 'dot') d += 'M' + (x + .09) + ' ' + (y + .5) + 'a.41 .41 0 1 0 .82 0a.41 .41 0 1 0-.82 0z';
    else if (st.m === 'sq') d += 'M' + x + ' ' + y + 'h1.02v1.02h-1.02z';
    else if (st.m === 'diamond') d += 'M' + (x + .5) + ' ' + (y - .02) + 'l.52 .52-.52 .52-.52-.52z';
    else d += 'M' + (x + .5) + ' ' + y + 'h0a.5 .5 0 0 1 .5 .5v0a.5 .5 0 0 1-.5 .5h0a.5 .5 0 0 1-.5-.5v0a.5 .5 0 0 1 .5-.5z';
  }
  var s = '<svg viewBox="-1 -1 ' + (n + 2) + ' ' + (n + 2) + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="-1" y="-1" width="' + (n + 2) + '" height="' + (n + 2) + '" fill="#fff"/>';
  [[0, 0], [n - 7, 0], [0, n - 7]].forEach(function (p) {
    s += '<rect x="' + (p[0] + .5) + '" y="' + (p[1] + .5) + '" width="6" height="6" rx="' + R[0] + '" fill="none" stroke="' + eye + '" stroke-width="1"/>';
    s += '<rect x="' + (p[0] + 2) + '" y="' + (p[1] + 2) + '" width="3" height="3" rx="' + R[1] + '" fill="' + eye + '"/>';
  });
  s += '<path d="' + d + '" fill="' + body + '"/>';
  if (st.logo) { var cx = n / 2; s += '<rect x="' + (cx - 3.2) + '" y="' + (cx - 3.2) + '" width="6.4" height="6.4" rx="1.8" fill="#7A32F9"/><path transform="translate(' + (cx - 2.1) + ' ' + (cx - 2) + ') scale(.135)" d="' + HEART + '" fill="#fff"/>'; }
  return s + '</svg>';
}
```


---

## 18. Calm pieces (L1 and L0)

```css
.card{background:var(--card);border-radius:28px;padding:22px;transition:background-color .5s ease}
.cardhead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.field{display:flex;flex-direction:column;gap:7px}
.field label,.field .lab{font-weight:700;font-size:14px}
.field .hint{font-size:13px;font-weight:500;color:var(--mute)}
.row{display:flex;align-items:center;gap:14px;padding:14px 0;border-top:1px solid var(--line)}
.row .txt{flex:1;min-width:0}
.row .txt b{display:block;font-size:15px}
.row .txt small{display:block;color:var(--mute);font-weight:600;font-size:13px;margin-top:2px}
.empty{text-align:center;padding:40px 20px;display:flex;flex-direction:column;align-items:center;gap:10px}
.tbl{width:100%;border-collapse:collapse}
.tbl th{text-align:left;font-size:12.5px;font-weight:800;color:var(--mute);text-transform:uppercase;letter-spacing:.05em;padding:10px 12px;border-bottom:1px solid var(--line)}
.tbl td{padding:14px 12px;border-bottom:1px solid var(--line);font-weight:600;vertical-align:middle}
.tbl td.n,.tbl th.n{text-align:right}
.fewer{color:var(--mute);font-size:13px;font-weight:700}
.bankcard{display:flex;align-items:center;gap:14px;padding:16px;border-radius:22px;background:var(--card2);box-shadow:inset 0 0 0 1.5px var(--line)}
.bankcard .ic{width:46px;height:46px;border-radius:15px;background:var(--fg);color:var(--bg);display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.setgrid{display:grid;grid-template-columns:220px minmax(0,1fr);gap:24px;align-items:start}
.setnav{position:sticky;top:20px;display:flex;flex-direction:column;gap:2px}
.setnav a{display:flex;align-items:center;gap:8px;height:42px;padding:0 14px;border-radius:14px;text-decoration:none;font-weight:600;color:var(--sub)}
.setnav a[aria-current="page"]{background:var(--card);color:var(--fg);box-shadow:0 2px 10px -6px rgba(0,0,0,.25)}
.setnav a .dot{width:8px;height:8px;border-radius:50%;background:var(--p);margin-left:auto}
.linkrow{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:var(--card2)}
.lock{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:800;color:var(--hl)}
.locked{opacity:.5;pointer-events:none}
.planx{border-radius:24px;padding:20px;display:flex;flex-direction:column;gap:8px;box-shadow:inset 0 0 0 1.5px var(--line)}
.planx.on{background:var(--block);color:var(--blockfg);box-shadow:none}
.planx .pr{font-weight:600;font-size:40px;letter-spacing:-.05em;line-height:1}
.proto{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 12px 0 10px;border-radius:999px;border:0;background:var(--warnbg);color:var(--warn);font-weight:800;font-size:12.5px;cursor:pointer}
.card{border-radius:32px;padding:26px}
.block{border-radius:40px;padding:clamp(26px,3.4vw,44px)}
```


Calm screens keep: the serif headline (`.lhi` at `clamp(44px, 5.4vw, 80px)`), 32px card radius, heavy numbers, pills, tags, and paper for anything that is a document. They drop: full-bleed colour, tape, rotation, physics.
