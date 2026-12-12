# TipMe dashboard motion, physics, money moments and sound

All code is from `reference/guards-off.html`. Port it; do not re-derive it.

Shared:
- `reduced = matchMedia('(prefers-reduced-motion: reduce)').matches`
- `buzz(pattern)` calls `navigator.vibrate` when not reduced.
- One `requestAnimationFrame` loop per system, started on demand and stopped when its elements leave the page or the tab is hidden.

---

## 1. Entrances, count-up, press feedback

Elements carry `.rv` (rise 46px), `.rl` (from the left 90px), `.rr` (from the right 90px) or `.rs` (scale from .9). They get `.in` on the next frame, staggered 50ms up to 400ms. Opacity .7s, transform .9s, `--ease`. On phones the side slides become rises. Gated behind `html.js`.

```js
function reveal(root) {
  var els = $$('.rv,.rl,.rr,.rs', root);
  if (reduced) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  els.forEach(function (e, i) { e.style.setProperty('--d', Math.min(i * 0.05, 0.4) + 's'); requestAnimationFrame(function () { requestAnimationFrame(function () { e.classList.add('in'); }); }); });
}
function countUp(root) {
  $$('[data-count]', root).forEach(function (el) {
    var to = Number(el.dataset.count), pre = el.dataset.pre || '';
    if (reduced) { el.textContent = pre + Math.round(to).toLocaleString('en-NG'); return; }
    var t0 = performance.now(), dur = 900;
    (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + Math.round(to * e).toLocaleString('en-NG'); if (k < 1) requestAnimationFrame(step); })(t0);
  });
}
function countTo(el, from, to, dur) {
  if (reduced) { el.textContent = naira(to); return; }
  var t0 = performance.now(); (function step(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = naira(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0);
}
```


- Giant numbers count up from 0 in 900ms (cubic ease-out) every time the screen opens.
- Press: ripple from the tap point (.6s), pill pop .92 → 1.06 → 1 (.42s spring), invalid input shakes ±7px (.42s).
- Hover: pills scale 1.07 and tilt -2°; tabs lift 3px and tilt -3°; stamps straighten and scale 1.12; the serif line skews -6° and spreads its letters; stickers flip their tilt and scale 1.12.

```js
function ripple(el, e) { if (reduced) return; var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span'); s.className = 'ripple'; s.style.width = s.style.height = d + 'px'; s.style.left = ((e.clientX || r.left + r.width / 2) - r.left - d / 2) + 'px'; s.style.top = ((e.clientY || r.top + r.height / 2) - r.top - d / 2) + 'px'; el.appendChild(s); setTimeout(function () { s.remove(); }, 650); }
```


---

## 2. Sparks and shake

Every tap on a pill, tab, chip, icon button, sticker, stamp or the hold circle throws seven small hearts from the pointer (white, black, lavender, purple) and plays the tap sound. Use at L3 and L2 only.

```js
function sparks(x, y) {
  if (reduced) return;
  for (var i = 0; i < 7; i++) (function (i) {
    var e = document.createElement('i'); e.className = 'spk'; e.innerHTML = '<svg viewBox="0 0 32 30"><path fill="' + ['#fff', '#0b0b0b', '#b58cff', '#7A32F9'][i % 4] + '" d="' + HEART + '"/></svg>'; document.body.appendChild(e);
    var a = Math.random() * 6.28, d = 30 + Math.random() * 46;
    e.animate([{ transform: 'translate(' + (x - 7) + 'px,' + (y - 6) + 'px) scale(.3)', opacity: 1 }, { transform: 'translate(' + (x - 7 + Math.cos(a) * d) + 'px,' + (y - 6 + Math.sin(a) * d - 16) + 'px) scale(' + (.8 + Math.random()) + ') rotate(' + (Math.random() * 120 - 60) + 'deg)', opacity: 0 }], { duration: 480 + Math.random() * 260, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = function () { e.remove(); };
  })(i);
}
function shake(el) { if (reduced) return; el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); setTimeout(function () { el.classList.remove('shk'); }, 600); }
```

```css
@keyframes shk{10%{transform:translate(-9px,5px) rotate(-.6deg)}25%{transform:translate(8px,-6px) rotate(.5deg)}40%{transform:translate(-7px,-4px)}55%{transform:translate(6px,5px) rotate(-.3deg)}70%{transform:translate(-4px,2px)}85%{transform:translate(3px,-2px)}}
.shk{animation:shk .55s cubic-bezier(.36,.07,.19,.97)}
.spk{position:fixed;left:0;top:0;z-index:130;pointer-events:none;width:14px;height:13px}
```


Shake the money act and the page once when money lands. Shake a sticker when it is slapped down. Never shake for errors.

---

## 3. Rope physics

The rope comes first; the cards hang from it.

1. **Layout pass.** Render each row with its cards (random overlap 3–16px, flex-grow .8–1.3, z-index 1–3), no vertical offsets yet.
2. **Weights.** Each card's weight is its area (`width × height / 10000`).
3. **Rope shape.** The rope is fixed at two anchors 60px outside the row, at heights 10–44px (random per row, seeded). With point loads `w_i` at `x_i`, the left reaction is `RA = Σ w_i (L − x_i) / L` and the bending moment at `x` is `M(x) = RA·x − Σ_{x_i<x} w_i (x − x_i)`. The rope's drop at each clip is `M(x_i) / H`, where the tension `H` is chosen so the deepest point drops 40px (22px on phones), varied ±30% per rope. That is the funicular shape: straight between loads, bending at each one, lowest under the heaviest cards.
4. **Draw.** Quadratic segments between consecutive points with a small extra sag (`span × 0.018`) for the rope's own weight. Three strokes: dark edge 5.5px, tan 3.6px, dashed twist 3.6px `2 5`.
5. **Thread it.** In a second SVG above the cards, redraw the 18px of rope inside each clip handle, then draw the handle's front wire over it (dark 4.2px under light 2.4px). The rope now reads as passing through the loop.
6. **Hang the cards.** Each card's top is 28px below the rope at its clip. It leans by half the rope's slope there, plus up to ±0.8°.
7. **Swing.** Each card is a damped pendulum pivoting at the rope.

```js
function rr(i, k) { var x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }
function ropeHtml(list) {
  var W = ($('#tlist').clientWidth || 1000), phone = W < 620, n = phone ? 2 : Math.max(3, Math.min(5, Math.floor(W / 270))), h = '';
  for (var r = 0; r * n < list.length; r++) {
    var row = list.slice(r * n, r * n + n);
    h += '<div class="rrow" data-r="' + r + '" style="z-index:' + (r % 2 ? 3 : 1) + '"><svg class="ropesvg" aria-hidden="true"></svg>';
    row.forEach(function (t, j) {
      var i = r * n + j, pa = paidAs(t), ov = Math.round(3 + rr(i, 5) * (phone ? 8 : 16)), z = 1 + Math.floor(rr(i, 6) * 3), g = (.8 + rr(i, 7) * .5).toFixed(2);
      var st = 'margin:0 ' + (j === row.length - 1 && row.length === n ? 0 : -ov) + 'px 0 ' + (j === 0 ? 0 : -ov) + 'px;z-index:' + z + ';flex:' + g + ' 1 0';
      if (t.note) h += '<button class="paper rcard wnote" data-act="tip" data-id="' + t.id + '" data-i="' + i + '" style="' + st + '"><span class="a num">' + naira(t.amt) + (t.status === 'checking' ? statusTag(t.status) : '') + '</span><q>' + esc(t.note) + '</q><small>— ' + esc(t.name || 'Anonymous') + ' · ' + when(t.at) + (pa ? ' · ' + pa : '') + '</small></button>';
      else h += '<button class="paper rcard wpill" data-act="tip" data-id="' + t.id + '" data-i="' + i + '" style="' + st + '"><b class="num">' + naira(t.amt) + '</b>from ' + esc(who(t)) + '<span>' + when(t.at) + (pa ? ' · ' + pa : '') + '</span>' + (t.status === 'checking' ? statusTag(t.status) : '') + '</button>';
    });
    for (var f = row.length; f < n; f++) h += '<i class="rfill" style="flex:1 1 0"></i>';
    h += '<svg class="ropesvg front" aria-hidden="true"></svg></div>';
  }
  return '<div class="ropes">' + h + '</div>';
}
function drawRopes() {
  var phone = ($('#tlist').clientWidth || 1000) < 620, GRIP = 28; SWING = [];
  $$('.rrow').forEach(function (row) {
    var ri = Number(row.dataset.r), cards = $$('.rcard', row); if (!cards.length) return;
    var off = 60, L = row.offsetWidth + off * 2;
    // weights: bigger cards are heavier
    var P = cards.map(function (c) { return { el: c, x: c.offsetLeft + c.offsetWidth / 2 + off, w: c.offsetWidth * c.offsetHeight / 10000 }; });
    // anchors at slightly different heights, and a tension that differs per rope
    var yL = 10 + rr(ri, 9) * (phone ? 18 : 34), yR = 10 + rr(ri, 10) * (phone ? 18 : 34);
    var RA = P.reduce(function (s, p) { return s + p.w * (L - p.x) / L; }, 0);
    function M(x) { return RA * x - P.reduce(function (s, p) { return s + (p.x < x ? p.w * (x - p.x) : 0); }, 0); }
    var maxM = Math.max.apply(null, P.map(function (p) { return M(p.x); })), sagMax = (phone ? 22 : 40) * (.75 + rr(ri, 11) * .6), H = maxM / sagMax;
    P.forEach(function (p) { p.y = yL + (yR - yL) * p.x / L + M(p.x) / H; });
    // rope: anchor, each clip, anchor. Almost straight between clips, with a little sag from its own weight.
    var pts = [[0, yL]].concat(P.map(function (p) { return [p.x, p.y]; }), [[L, yR]]), d = 'M0 ' + yL.toFixed(1);
    for (var k = 1; k < pts.length; k++) { var a = pts[k - 1], b2 = pts[k], own = (b2[0] - a[0]) * .018; d += ' Q' + ((a[0] + b2[0]) / 2).toFixed(1) + ' ' + ((a[1] + b2[1]) / 2 + own).toFixed(1) + ' ' + b2[0].toFixed(1) + ' ' + b2[1].toFixed(1); }
    var strokes = function (dd) { return '<path d="' + dd + '" fill="none" stroke="#5b4526" stroke-width="5.5" stroke-linecap="round"/><path d="' + dd + '" fill="none" stroke="#c9a26b" stroke-width="3.6"/><path d="' + dd + '" fill="none" stroke="#8a6a3e" stroke-width="3.6" stroke-dasharray="2 5"/>'; };
    row.querySelector('.ropesvg').innerHTML = strokes(d);
    // in front of the clips: the short piece of rope inside each wire handle, then the front wire over it, so the rope reads as threaded through
    var front = '';
    P.forEach(function (p, k) {
      var prev = pts[k], next = pts[k + 2], sl = (p.y - prev[1]) / (p.x - prev[0]), sr = (next[1] - p.y) / (next[0] - p.x);
      front += strokes('M' + (p.x - 9).toFixed(1) + ' ' + (p.y - 9 * sl).toFixed(1) + ' L' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ' L' + (p.x + 9).toFixed(1) + ' ' + (p.y + 9 * sr).toFixed(1));
      var wd = 'M' + (p.x - 12).toFixed(1) + ' ' + (p.y + 15).toFixed(1) + ' L' + (p.x - 10).toFixed(1) + ' ' + (p.y - 3).toFixed(1) + ' Q' + (p.x - 10).toFixed(1) + ' ' + (p.y - 7).toFixed(1) + ' ' + (p.x - 6).toFixed(1) + ' ' + (p.y - 7).toFixed(1) + ' L' + (p.x + 6).toFixed(1) + ' ' + (p.y - 7).toFixed(1) + ' Q' + (p.x + 10).toFixed(1) + ' ' + (p.y - 7).toFixed(1) + ' ' + (p.x + 10).toFixed(1) + ' ' + (p.y - 3).toFixed(1) + ' L' + (p.x + 12).toFixed(1) + ' ' + (p.y + 15).toFixed(1);
      front += '<path d="' + wd + '" fill="none" stroke="#3a3a3f" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="' + wd + '" fill="none" stroke="#e9e9ee" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
      // the card hangs from the rope: its top sits one clip-length below it, and it leans a little with the rope
      var lean = Math.atan((sl + sr) / 2) * 180 / Math.PI * .5 + (rr(Number(p.el.dataset.i), 3) - .5) * 1.6;
      p.el.style.marginTop = (p.y + GRIP).toFixed(1) + 'px'; p.el.style.setProperty('--r', lean.toFixed(2) + 'deg');
      SWING.push({ el: p.el, a: 0, v: 0, last: 0, len: 60 + p.el.offsetHeight / 2, g: .8 + rr(Number(p.el.dataset.i), 12) * .4, ph: rr(Number(p.el.dataset.i), 13) * 6.28 });
    });
    row.querySelector('.ropesvg.front').innerHTML = front;
    row.style.marginTop = ri ? -Math.round((phone ? 14 : 30) + rr(ri, 2) * (phone ? 26 : 46)) + 'px' : '0';
  });
  lastSY = scrollY; scrollAcc = 0; kick();
}
function kick() { if (!swingRaf && !reduced) { swingT = 0; swingRaf = requestAnimationFrame(swingStep); } }
function swingStep(t) {
  if (!$('.ropes') || document.hidden) { swingRaf = 0; return; }
  var dt = Math.min(.034, swingT ? (t - swingT) / 1000 : .016); swingT = t;
  var inst = Math.max(-2600, Math.min(2600, scrollAcc / dt)); scrollAcc = 0;
  scrollV += (inst - scrollV) * Math.min(1, dt * 7);          // low-pass: no jumps from single wheel ticks
  if (Math.abs(scrollV) < .5) scrollV = 0;
  var sub = dt / 2;
  for (var i = 0; i < SWING.length; i++) {
    var s = SWING[i], k = 9.8 * 180 / s.len, c = 2 * .55 * Math.sqrt(k);
    var breeze = k * .5 * Math.sin(t / 1000 * .55 + s.ph), pull = scrollV * .05 * s.g;
    if (!s.held) for (var n = 0; n < 2; n++) { s.v += (-k * s.a - c * .45 * s.v + pull + breeze) * sub; s.a += s.v * sub; }
    if (s.held) { s.v = 0; } if (s.a > 70) { s.a = 70; s.v = Math.min(0, s.v); } else if (s.a < -70) { s.a = -70; s.v = Math.max(0, s.v); }
    var out = Math.round(s.a * 100) / 100;
    if (out !== s.last) { s.last = out; s.el.style.setProperty('--a', out + 'deg'); }
  }
  swingRaf = requestAnimationFrame(swingStep);
}
```


Pendulum constants: stiffness `k = 9.8 × 180 / length` (length = 60px + half the card height), damping ratio about 0.25 after the guards-off change, two sub-steps per frame, angle capped at ±70°.

Inputs, all smooth:
- **Scroll.** Accumulate scroll delta per frame, convert to speed, clamp to ±2600px/s, low-pass it (`v += (inst − v) × min(1, dt × 7)`), and apply `v × 0.05 × gain` as a steady pull. Cards lean while scrolling and ease back. Never apply per-event kicks.
- **Breeze.** A slow sine per card (`0.55 rad/s`, random phase) worth about half a degree.
- **Pointer.** Moving across a card adds `movementX × 0.25` to its speed.
- **Drag** (mouse and pen): past 6px the card follows the pointer (`dx × 0.3°`, ±65°); on release it keeps the last speed and the click is suppressed.

Re-run the layout on resize (180ms debounce) and whenever the list changes.

---

## 4. Money moments

One overlay, three scripts. Open with `actOpen({ title, big, say, src, dst, note })`.

```js
function actOpen(o) {
  var a = $('#act'); actTimers.forEach(clearTimeout); actTimers = []; $('#actCoins').innerHTML = '';
  a.className = 'act'; a.hidden = false; $('#actTag').hidden = true; $('#actStamp').textContent = /tip is landing/i.test(o.title) ? 'TIPPED' : 'LANDED';
  $('#actTitle').textContent = o.title; $('#actBig').innerHTML = '<span class="cur">₦</span>' + Math.round(o.big).toLocaleString('en-NG'); $('#actSay').innerHTML = o.say; $('#actNote').textContent = o.note || '';
  $('#actSrc small').textContent = o.src[0]; $('#actSrc b').textContent = o.src[1]; $('#actDst small').textContent = o.dst[0]; $('#actDst b').textContent = o.dst[1];
  requestAnimationFrame(function () { requestAnimationFrame(function () { a.classList.add('on'); $('#actDone').focus(); }); });
}
function flyCoins(from, to, n, sym, done) {
  if (reduced || $('#act').hidden) { if (done) done(); return; }
  var A = from.getBoundingClientRect(), B = to.getBoundingClientRect(), box = $('#actCoins'), left = n;
  var x0 = A.left + A.width / 2, y0 = A.top + A.height / 2, x1 = B.left + B.width / 2, y1 = B.top + B.height / 2;
  for (var i = 0; i < n; i++) (function (i) {
    var c = document.createElement('i'); c.className = 'mc'; c.textContent = sym || '₦'; box.appendChild(c);
    var lift = -(50 + Math.random() * 110), jx = (Math.random() - .5) * 50;
    var an = c.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.4)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'translate(' + ((x0 + x1) / 2 + jx) + 'px,' + ((y0 + y1) / 2 + lift) + 'px) scale(1.2)', offset: .5 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.55)', opacity: 1, offset: .92 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.2)', opacity: 0 }], { duration: 850 + Math.random() * 300, delay: i * 95, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' });
    an.onfinish = function () { snd('coin'); c.remove(); if (to.classList.contains('actnode')) { to.classList.remove('pop'); void to.offsetWidth; to.classList.add('pop'); } buzz(5); if (--left === 0 && done) done(); };
  })(i);
}
function moneyAct(v, w, before) {
  actOpen({ title: 'Leaving TipMe', big: v, say: 'Hold tight. Your money is <em>on the move</em>.', src: ['Your TipMe balance', naira(before)], dst: ['GTBank ••4821', '₦0'], note: 'Prototype: the journey is sped up. Real withdrawals usually take about 30 minutes, and this moment plays when the money lands.' });
  actLater(function () { countTo($('#actSrc b'), before, before - v, 1500); flyCoins($('#actSrc'), $('#actMid'), 12, '₦'); }, 500);
  actLater(function () { $('#act').classList.add('way'); $('#actTitle').textContent = 'On its way'; $('#actSay').innerHTML = 'Out of TipMe and heading to <em>GTBank ••4821</em>.'; }, 2500);
  actLater(function () {
    var open = !$('#act').hidden;
    function land() {
      w.status = 'sent'; w.mins = 1; burst(); buzz([20, 50, 20, 50, 40]);
      if (open && !$('#act').hidden) { $('#act').classList.remove('way'); $('#act').classList.add('landed'); $('#actTag').hidden = false; $('#actTitle').textContent = 'Landed.'; $('#actSay').innerHTML = '<em>' + naira(v) + '</em> is in your bank. We’ve emailed you the receipt.'; }
      else { toast(naira(v) + ' landed in your bank'); if (/withdraw|home/.test(location.hash) && $('#sheet').hidden) route(); }
    }
    if (open) { $('#act').classList.remove('way'); countTo($('#actDst b'), 0, v, 1500); flyCoins($('#actMid'), $('#actDst'), 12, '₦', land); if (reduced) { /* land already called */ } } else land();
  }, 6200);
}
function tipAct() {
  var S = [['Amaka', 'Lagos', '₦', 5000, '₦5,000', 'Thanks for taking my call late.'], ['A supporter in London', 'paid $10', '$', 15500, '$10', 'Best advice I have had all year.'], ['Chidi', 'Uyo', '₦', 2000, '₦2,000', 'For the coffee next time.']], t = S[Math.floor(Math.random() * S.length)], bal = balance(), k = Math.round(t[3] * (1 - fee()));
  actOpen({ title: 'A tip is landing', big: t[3], say: 'From <em>' + esc(t[0]) + '</em>, right now.', src: [t[0], t[4]], dst: ['Your TipMe balance', naira(bal)], note: 'Sample tip for the prototype. Your real balance doesn’t change.' });
  actLater(function () { countTo($('#actDst b'), bal, bal + k, 1500); flyCoins($('#actSrc'), $('#actDst'), 12, t[2], function () { if ($('#act').hidden) return; burst(); buzz([20, 50, 20, 50, 40]); $('#act').classList.add('landed'); $('#actTitle').textContent = 'You got tipped.'; $('#actSay').innerHTML = '“' + esc(t[5]) + '” <em>' + esc(t[0]) + '</em>'; }); if (reduced) { $('#act').classList.add('landed'); $('#actTitle').textContent = 'You got tipped.'; $('#actSay').innerHTML = '“' + esc(t[5]) + '” <em>' + esc(t[0]) + '</em>'; } }, 600);
}
function holdAct() {
  var v = Math.max(20000, Math.min(balance(), 60000)), before = Math.max(balance(), v);
  actOpen({ title: 'On hold', big: v, say: 'We need to <em>confirm it’s you</em> before this leaves. Your money is safe.', src: ['Your TipMe balance', naira(before)], dst: ['GTBank ••4821', '₦0'], note: 'Prototype: the identity check is sped up, and your balance doesn’t change.' });
  actLater(function () { $('#actTitle').textContent = 'Released'; $('#actSay').innerHTML = 'Check passed. It’s <em>on its way</em> to your bank.'; $('#act').classList.add('way'); buzz([10, 30, 10]); countTo($('#actSrc b'), before, before - v, 1400); flyCoins($('#actSrc'), $('#actMid'), 10, '₦'); }, 2800);
  actLater(function () { if ($('#act').hidden) return; $('#act').classList.remove('way'); countTo($('#actDst b'), 0, v, 1400); flyCoins($('#actMid'), $('#actDst'), 10, '₦', function () { if ($('#act').hidden) return; burst(); buzz([20, 50, 20, 50, 40]); $('#act').classList.add('landed'); $('#actTag').hidden = false; $('#actTitle').textContent = 'Landed.'; $('#actSay').innerHTML = '<em>' + naira(v) + '</em> is in your bank.'; }); }, 6200);
}
```


### Withdrawal: "Leaving TipMe" → "On its way" → "Landed."

| Time | What happens |
|---|---|
| 0s | Purple screen. Serif "Leaving TipMe". Giant amount. Left node "Your TipMe balance" with the balance; right, a clipped bank slip at ₦0. |
| 0.5s | 12 coins arc from the balance node to the middle of the wire, 95ms apart, each lifting 50–160px. The balance counts down. Each coin clinks and ticks the phone. |
| 2.5s | "On its way". A white dot runs along the dashed wire (1.8s loop). Sentence: "Out of TipMe and heading to GTBank ••4821." |
| on the real landing event | 12 coins arc from the middle onto the slip; the slip pops with each and counts up. |
| landed | Screen turns black. "Landed." The slip shows a green "Landed" tag. Hearts and dots burst. The giant "LANDED" stamp slams in at -13°. The screen shakes. Cash-register sound. Phone buzz `[20,50,20,50,40]`. Sentence: "₦20,000 is in your bank. We've emailed you the receipt." |

In the prototype the landing is faked at 6.2s. In production, play steps 1–3 at once and the landing when the backend confirms it: live if the person is still on the screen, otherwise as a notification that opens straight into the landing beat. If the overlay was closed, show a toast and a burst instead.

### Tip arriving: "A tip is landing" → "You got tipped."
Coins in the supporter's currency symbol fly from the supporter's node into "Your TipMe balance", which counts up by what you keep. Then black, the note in the serif sentence with the name highlighted, burst, the "TIPPED" stamp. Trigger on the real cleared-tip event, respecting the person's "Pop-ups and sound for new tips" setting.

### Held, then released: "On hold" → "Released" → "Landed."
Starts calm: "We need to confirm it's you before this leaves. Your money is safe." When the check passes: a short buzz, "Released", coins move, then the normal landing.

### Moments still to build (same overlay, same grammar)
| Moment | Title beats | Stamp | Trigger |
|---|---|---|---|
| First tip ever | "Your first tip." | FIRST | first cleared tip |
| Record day or week | "Best week yet." | RECORD | report generation |
| Milestones (50, 100, 250, 500, 1000 tips) | "250 tips." | 250 | count crossing |
| Went Pro | "You're Pro." | PRO | plan change; page elements unlock one by one |
| Withdrawal failed | "That didn't go through." | none | failure event; coins fly back from the wire to the balance; no shake, no burst |
| Business: tips split | "Shared out." | SPLIT | split run; coins fan out to staff nodes |

---

## 5. Coin pit physics

```js
function pitInit() {
  var cv = $('#pit'); if (PIT) cancelAnimationFrame(PIT.raf); if (!cv) { PIT = null; return; }
  var dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  var n = Math.min(72, Math.round(balance() / 5000)), R = W < 600 ? 17 : 25, coins = [];
  for (var i = 0; i < n; i++) coins.push({ x: R + Math.random() * (W - 2 * R), y: -40 - Math.random() * 700, vx: (Math.random() - .5) * 3, vy: 0, r: R * (.82 + Math.random() * .36), s: ['₦', '₦', '₦', '$', '€', '£'][i % 6], a: Math.random() * 6.28, k: i % 5 === 3 });
  PIT = { cv: cv, ctx: ctx, W: W, H: H, coins: coins, drag: null, raf: 0, gone: false, mx: 0, my: 0 };
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.onpointerdown = function (e) { var p = pos(e); for (var i = coins.length - 1; i >= 0; i--) { var c = coins[i]; if (Math.hypot(c.x - p[0], c.y - p[1]) < c.r + 6) { PIT.drag = c; PIT.mx = p[0]; PIT.my = p[1]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} snd('coin'); e.preventDefault(); break; } } };
  cv.onpointermove = function (e) { if (!PIT.drag) return; var p = pos(e); PIT.drag.vx = (p[0] - PIT.mx) * .9; PIT.drag.vy = (p[1] - PIT.my) * .9; PIT.mx = p[0]; PIT.my = p[1]; PIT.drag.x = p[0]; PIT.drag.y = p[1]; };
  cv.onpointerup = cv.onpointercancel = function () { PIT.drag = null; };
  PIT.raf = requestAnimationFrame(pitStep);
}
function pitLaunch() { if (!PIT) return; PIT.gone = true; PIT.coins.forEach(function (c) { c.vy = -(16 + Math.random() * 18); c.vx = (Math.random() - .5) * 14; }); snd('coin'); }
function pitStep() {
  var P = PIT; if (!P || !document.body.contains(P.cv)) { PIT = null; return; }
  var C = P.coins, W = P.W, H = P.H, ctx = P.ctx, i, j, hit = false;
  for (var sub = 0; sub < 2; sub++) {
    for (i = 0; i < C.length; i++) { var c = C[i]; if (c === P.drag) continue; c.vy += .32; c.x += c.vx * .5; c.y += c.vy * .5; c.a += c.vx * .5 / c.r;
      if (!P.gone) { if (c.x < c.r) { c.x = c.r; c.vx *= -.45; } if (c.x > W - c.r) { c.x = W - c.r; c.vx *= -.45; } if (c.y > H - c.r) { if (c.vy > 5) hit = true; c.y = H - c.r; c.vy *= -.3; c.vx *= .96; } } }
    for (i = 0; i < C.length; i++) for (j = i + 1; j < C.length; j++) { var a = C[i], b = C[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, m = a.r + b.r; if (d2 < m * m && d2 > .01) { var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, o = (m - d) / 2;
      if (a !== P.drag) { a.x -= nx * o; a.y -= ny * o; } if (b !== P.drag) { b.x += nx * o; b.y += ny * o; }
      var rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { var imp = -rv * .6; if (rv < -7) hit = true; if (a !== P.drag) { a.vx -= nx * imp; a.vy -= ny * imp; } if (b !== P.drag) { b.vx += nx * imp; b.vy += ny * imp; } } } }
  }
  if (hit) snd('coin');
  ctx.clearRect(0, 0, W, H);
  for (i = 0; i < C.length; i++) { var q = C[i]; if (q.y < -q.r * 2 || q.y > H + q.r * 2) continue;
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a);
    var g = ctx.createRadialGradient(-q.r * .3, -q.r * .35, q.r * .1, 0, 0, q.r); if (q.k) { g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#e8e5df'); g.addColorStop(1, '#a8a5a0'); } else { g.addColorStop(0, '#d6c2ff'); g.addColorStop(.5, '#7A32F9'); g.addColorStop(1, '#3d1296'); }
    ctx.beginPath(); ctx.arc(0, 0, q.r, 0, 6.2832); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, q.r * .72, 0, 6.2832); ctx.lineWidth = 1.5; ctx.strokeStyle = q.k ? 'rgba(11,11,11,.3)' : 'rgba(255,255,255,.45)'; ctx.stroke();
    ctx.fillStyle = q.k ? '#0b0b0b' : '#fff'; ctx.font = '800 ' + Math.round(q.r * .95) + 'px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(q.s, 0, q.r * .06); ctx.restore(); }
  if (P.gone && C.every(function (c) { return c.y < -80 || c.y > H + 80; })) { P.coins.length = 0; ctx.clearRect(0, 0, W, H); return; }
  P.raf = requestAnimationFrame(pitStep);
}
```


- Gravity 0.32 per sub-step, two sub-steps, wall bounce 0.45, floor bounce 0.3, floor friction 0.96, pairwise circle collision with positional correction and a 0.6 impulse.
- Coins spawn above the pit and fall in on every render, so adding money visibly drops coins.
- Drag picks the top coin under the pointer and throws it with the pointer's last velocity.
- Scrolling lifts coins near the floor in proportion to scroll speed.
- A hard hit (floor speed over 5 or closing speed over 7) plays the coin sound, throttled to one every 70ms.
- `pitLaunch()` fires every coin upward with walls off; the money act opens 700ms later.
- Stop the loop when the canvas leaves the page. Re-initialise on resize.

---

## 6. Screen wipe

```js
function route() {
  var r = (location.hash.replace(/^#\/?/, '') || 'home').split('/')[0];
  if (route.first || reduced || r === curRoute || !SCREENS[r]) { curRoute = r; return routeNow(); }
  curRoute = r;
  var col = { tips: '#E9DDFF', qr: '#E9DDFF', earnings: '#0b0b0b', campaigns: '#0b0b0b', withdraw: '#7A32F9', news: '#7A32F9' }[r] || (r === 'home' && STATE.loud ? '#7A32F9' : 'var(--bg)');
  var w = document.createElement('div'); w.className = 'wipe'; w.style.background = col; document.body.appendChild(w); snd('whoosh');
  var at = lastXY[0] + 'px ' + lastXY[1] + 'px';
  w.animate([{ clipPath: 'circle(0px at ' + at + ')' }, { clipPath: 'circle(150vmax at ' + at + ')' }], { duration: 430, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).onfinish = function () {
    routeNow();
    w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = function () { w.remove(); };
  };
}
```

```css
.wipe{position:fixed;inset:0;z-index:70;pointer-events:none}
```


The flood colour is the next screen's scene colour. Skip the wipe on first load, when the route has not changed, and under reduced motion.

---

## 7. Burst

Seventy particles from the upper middle of the screen, a third of them hearts, in purple, lavender, black, gold `#ffc46b` and white, with gravity, fading over 1.4s. Used when money lands, a tip lands, a campaign is created, Pro is bought and sample money is added.

```js
function burst() {
  if (reduced) return;
  var cv = $('#burst'), ctx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight, parts = [];
  for (var i = 0; i < 70; i++) { var a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9; parts.push({ x: W / 2, y: H * 0.45, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5, r: 4 + Math.random() * 7, c: ['#7A32F9', '#b58cff', '#0b0b0b', '#ffc46b', '#ffffff'][i % 5], h: i % 3 === 0 }); }
  var t0 = performance.now();
  (function f(t) { var k = (t - t0) / 1400; ctx.clearRect(0, 0, W, H); parts.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.32; p.vx *= 0.99; ctx.globalAlpha = Math.max(0, 1 - k); ctx.fillStyle = p.c; if (p.h) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.r / 16, p.r / 16); ctx.fill(new Path2D(HEART)); ctx.restore(); } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r / 2, 0, 7); ctx.fill(); } }); if (k < 1) requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H); })(t0);
}
```


---

## 8. Sound

Synthesised with the Web Audio API; no audio files. Created on the first user gesture.

```js
function tone(f, dur, type, vol, at, to) { var t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02); }
function noise(dur, vol, f0, f1) { var n = AC.sampleRate * dur, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s2 = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; s2.buffer = b; fl.type = 'bandpass'; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s2.connect(fl); fl.connect(g); g.connect(AC.destination); s2.start(t); }
function snd(name) {
  if (!soundOn) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); if (AC.state !== 'running' && name !== 'tap') return;
    if (name === 'tap') tone(740, .05, 'triangle', .04);
    else if (name === 'coin') { var n = performance.now(); if (n - lastCoin < 70) return; lastCoin = n; tone(1500 + Math.random() * 500, .09, 'sine', .05); tone(2300 + Math.random() * 400, .14, 'sine', .035, .03); }
    else if (name === 'whoosh') noise(.32, .1, 300, 2400);
    else if (name === 'thud') tone(120, .22, 'sine', .3, 0, 42);
    else if (name === 'kaching') { tone(120, .25, 'sine', .32, 0, 40); [1047, 1319, 1568, 2093].forEach(function (f, i) { tone(f, .16, 'triangle', .07, .05 + i * .07); }); tone(2637, .5, 'sine', .06, .36); noise(.18, .05, 5000, 9000); }
  } catch (e) {}
}
```


| Sound | Made of | Plays on |
|---|---|---|
| `tap` | 740Hz triangle, 50ms, quiet | Pills, tabs, chips, icon buttons, stickers |
| `coin` | 1.5–2kHz sine plus 2.3–2.7kHz sine, 90–140ms, throttled 70ms | Coin collisions, each flying coin, grabbing a coin |
| `whoosh` | Band-passed noise sweeping 300Hz → 2.4kHz, 320ms | Screen wipe, coins leaving the pit, releasing a dragged card, peeling a sticker |
| `thud` | 120Hz → 42Hz sine, 220ms | Sticker slapped down |
| `kaching` | Thud, then 1047 / 1319 / 1568 / 2093Hz triangles 70ms apart, a 2637Hz ring, and a short high noise | Money landed, tip landed |

Production rules: start with sound off unless the person turned on "Pop-ups and sound for new tips"; remember the choice; never play before a gesture; keep every peak under 0.32 gain; provide the speaker toggle in the top row.

---

## 9. Reduced motion, lite mode, no WebGL, no sound

| Condition | What changes |
|---|---|
| `prefers-reduced-motion` | Reveals show at once. No count-up (final value shown). No sparks, shake, wipe, burst, sway, breeze, tape scroll or coin flight. Money acts jump to their end state, with the stamp shown still. Holds still take time but show only the bar. |
| Lite mode (Data Saver, 2G/3G, `deviceMemory ≤ 2`, touch with ≤ 4 cores, or `?lite=1`) | No three.js; the flat SVG poster of the 3D objects shows. No coin pit physics: draw a still pile. Ropes are drawn once and cards hang still. No sparks. |
| No WebGL | Same as lite for the 3D stage. |
| Sound off | Everything else unchanged. Haptics still run. |
| Tab hidden | All loops stop. |
| Off screen | Coin pit, ropes and tape pause. |

---

## 10. Haptics

`8ms` on any press; `[10,30,10]` on a small success; `[14,40,22]` when a hold completes; `[20,50,20,50,40]` when money lands; `5ms` per coin landing; `[20,40,20]` on a refused amount.
