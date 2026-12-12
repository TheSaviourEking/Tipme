import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// The poster Home's stylesheet (plan 2026-12-12-dashboard-poster-home, Task 3). The dashboard layout
// links it on every dashboard page (route-css.test.mjs: no unused preload), so every rule sits under
// .dp and today's Home and every other page stay unchanged.

const css = readFileSync(
  new URL(
    '../src/components/dashboard-poster/dashboard-poster.css',
    import.meta.url,
  ),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '');

/** Every block in the sheet: { head, body, parents }, body without nested blocks. */
function blocks(text) {
  const found = [];
  const stack = [];
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '{') {
      stack.push({
        head: text.slice(start, i).trim().replace(/\s+/g, ' '),
        bodyStart: i + 1,
      });
      start = i + 1;
    } else if (text[i] === '}') {
      const open = stack.pop();
      let body = '';
      let depth = 0;
      for (const ch of text.slice(open.bodyStart, i)) {
        if (ch === '{') depth += 1;
        if (depth === 0) body += ch;
        if (ch === '}') depth -= 1;
      }
      found.push({
        head: open.head,
        body: body.replace(/\s+/g, ' ').trim(),
        parents: stack.map((s) => s.head),
      });
      start = i + 1;
    }
  }
  return found;
}

const all = blocks(css);
const declarations = (body) =>
  body
    .split(';')
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const at = d.indexOf(':');
      return [d.slice(0, at).trim(), d.slice(at + 1).trim()];
    });

test('every rule is scoped to .dp', () => {
  assert.ok(all.length > 20, 'the sheet has its rules');
  for (const { head, parents } of all) {
    if (head.startsWith('@')) continue;
    if (parents.some((p) => p.startsWith('@keyframes'))) continue;
    for (const selector of head.split(',').map((s) => s.trim()))
      assert.match(
        selector,
        /^\.dp(?![\w-])/,
        `"${selector}" is not under .dp`,
      );
  }
});

test('the giant number follows the 12 Dec type rule', () => {
  const giant = all.filter(
    ({ head, parents }) =>
      parents.length === 0 &&
      head.split(',').some((s) => s.trim() === '.dp .dp-giant'),
  );
  assert.ok(giant.length > 0, 'a .dp .dp-giant block');
  const props = new Map(giant.flatMap(({ body }) => declarations(body)));
  assert.equal(props.get('font-weight'), '600');
  assert.match(props.get('letter-spacing') ?? '', /^-0?\.065em$/);
  assert.match(props.get('line-height') ?? '', /^0?\.86$/);
  for (const { head, body } of all)
    if (/\.dp-giant/.test(head))
      assert.doesNotMatch(body, /text-shadow/, `${head} has a text-shadow`);
});

test('reduced motion stops every animation', () => {
  const reduced = all.filter(({ parents }) =>
    parents.some((p) => /prefers-reduced-motion:\s*reduce/.test(p)),
  );
  assert.ok(reduced.length > 0, 'a prefers-reduced-motion: reduce block');
  const stopped = reduced
    .filter(({ body }) =>
      declarations(body).some(([k, v]) => k === 'animation' && v === 'none'),
    )
    .flatMap(({ head }) => head.split(',').map((s) => s.trim()));
  for (const cls of ['dp-tape-track', 'dp-rv', 'dp-rl', 'dp-rr', 'dp-rs'])
    assert.ok(
      stopped.some((s) => new RegExp(`\\.${cls}(?![\\w-])`).test(s)),
      `.${cls} keeps animating under reduced motion`,
    );
  // Every animation in the sheet is one of those.
  const animated = all
    .filter(({ parents }) => parents.length === 0)
    .filter(({ body }) =>
      declarations(body).some(
        ([k, v]) =>
          (k === 'animation' || k === 'animation-name') && v !== 'none',
      ),
    )
    .flatMap(({ head }) => head.split(',').map((s) => s.trim()));
  for (const selector of animated)
    assert.ok(
      stopped.some((s) => selector.includes(s.replace(/^\.dp /, ''))),
      `${selector} animates and is not stopped under reduced motion`,
    );
});

test('the fonts come from the root layout, never a new font file', () => {
  assert.doesNotMatch(css, /@font-face|@import|fonts\.googleapis/);
  assert.match(css, /var\(--font-manrope\)/);
  assert.match(css, /var\(--font-dm-serif\)/);
});

const rule = (selector) =>
  new Map(
    all
      .filter(({ head, parents }) => parents.length === 0 && head === selector)
      .flatMap(({ body }) => declarations(body)),
  );

test('the hold lets the page scroll up and down on a phone', () => {
  assert.equal(rule('.dp .dp-hold').get('touch-action'), 'pan-y');
});

test('a long one-word first name wraps instead of being cut off', () => {
  assert.equal(rule('.dp .dp-hi').get('overflow-wrap'), 'anywhere');
});

test('no rules for the hold hint that is never shown', () => {
  assert.doesNotMatch(css, /dp-holdhint|dp-blink/);
});
