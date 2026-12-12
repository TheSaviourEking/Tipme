import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { formatNaira } from '../src/lib/demo-amount.ts';
import { giantMoneyEm } from '../src/lib/giant-money-fit.ts';

// A long balance shrinks to fit its row instead of being cut off (Task 3 review, plan Review
// Focus #4: a 9-digit balance at 390px fits with no sideways scroll). Widths measured in Chromium
// on the built app's poster Home (.dp .dp-giant, its own Manrope, tabular numerals), 12 Dec 2026.

const MEASURED = {
  '₦0': 0.942,
  '₦5,000': 2.833,
  '₦50,000,000': 5.278,
  '₦999,999,999': 5.833,
  '₦9,999,999,999': 6.614,
  '₦999,999,999.99': 7.165,
  '−₦5': 1.417,
};

test('the estimate is never narrower than the measured width, and at most 5% wider', () => {
  for (const [text, em] of Object.entries(MEASURED)) {
    const est = giantMoneyEm(text);
    assert.ok(est >= em, `${text}: ${est} < measured ${em}`);
    assert.ok(est <= em * 1.05, `${text}: ${est} is too loose against ${em}`);
  }
  assert.ok(giantMoneyEm('−₦5') > giantMoneyEm('₦5'));
});

// The model of .dp-giant's font-size in dashboard-poster.css, pinned below:
// min(the reference clamp, room / em), room = the dashboard container's width.
const clamp = (lo, v, hi) => Math.min(hi, Math.max(lo, v));
function giant(viewport, text) {
  const phone = viewport <= 860;
  const ref = phone
    ? clamp(64, 0.19 * viewport, 250)
    : clamp(72, 0.196 * viewport, 310);
  const room = viewport <= 640 ? viewport - 40 : Math.min(1248, viewport - 96);
  const size = Math.min(ref, room / giantMoneyEm(text));
  return { ref, size, width: size * MEASURED_OR_EST(text) };
}
const MEASURED_OR_EST = (text) => MEASURED[text] ?? giantMoneyEm(text);

test('₦999,999,999 fits inside 390 − 2×20 px on a phone and the 1240 px content width on a desktop', () => {
  for (const text of ['₦999,999,999', '₦999,999,999.99', '₦9,999,999,999']) {
    assert.ok(giant(390, text).width <= 390 - 40, `${text} at 390px`);
    assert.ok(giant(360, text).width <= 360 - 40, `${text} at 360px`);
    for (const vw of [1024, 1280, 1440, 1920, 2560])
      assert.ok(
        giant(vw, text).width <= Math.min(1240, vw - 80),
        `${text} at ${vw}px`,
      );
  }
});

test('short amounts keep the reference size', () => {
  for (const vw of [390, 768, 1440, 1920])
    // Up to ₦50,000: a seven-figure amount is wider than the 1248 px row at the reference size.
    for (const text of ['₦0', '₦5,000', formatNaira('5000000')]) {
      const { ref, size } = giant(vw, text);
      assert.equal(size, ref, `${text} at ${vw}px`);
    }
});

test('the stylesheet sizes the giant number by its width in em', () => {
  const css = readFileSync(
    new URL(
      '../src/components/dashboard-poster/dashboard-poster.css',
      import.meta.url,
    ),
    'utf8',
  ).replace(/\s+/g, ' ');
  assert.match(
    css,
    /\.dp \.dp-giant \{[^}]*font-size: min\( clamp\(72px, 19\.6vw, 310px\), calc\(var\(--dp-room\) \/ var\(--dp-fit, 1\)\) \);/,
  );
  assert.match(css, /--dp-room: min\(1248px, calc\(100vw - 96px\)\);/);
  assert.match(
    css,
    /font-size: min\( clamp\(64px, 19vw, 250px\), calc\(var\(--dp-room\) \/ var\(--dp-fit, 1\)\) \);/,
  );
  assert.match(
    css,
    /@media \(max-width: 640px\) \{ \.dp \{ --dp-room: calc\(100vw - 40px\); \} \}/,
  );
  const component = readFileSync(
    new URL(
      '../src/components/dashboard-poster/giant-money.tsx',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(component, /'--dp-fit': giantMoneyEm\(/);
});
