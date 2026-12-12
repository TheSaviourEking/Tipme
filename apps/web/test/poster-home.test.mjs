import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HIDE_BALANCE_KEY,
  canHold,
  greeting,
  keepLine,
  notesPile,
  pendingLine,
  posterHomeState,
  shownBalanceMinor,
  todaySentence,
} from '../src/lib/poster-home.ts';

const summary = (
  availableMinor = '533500',
  keptMinor = '0',
  onItsWayMinor = '0',
) => ({
  availableMinor,
  keptMinor,
  onItsWayMinor,
});
const base = {
  summary: summary(),
  failed: false,
  tipCount: 3,
  hasBank: true,
  needsCheck: false,
  quoteSettled: true,
  withdrawable: 100n,
};

test('posterHomeState follows the order: failed, loading, new, check, no_bank, empty, ready', () => {
  assert.equal(posterHomeState({ ...base, failed: true }), 'failed');
  assert.equal(
    posterHomeState({ ...base, summary: null, failed: true }),
    'failed',
  );
  assert.equal(posterHomeState({ ...base, summary: null }), 'loading');
  assert.equal(
    posterHomeState({ ...base, tipCount: 0, hasBank: false }),
    'new',
  );
  assert.equal(posterHomeState({ ...base, tipCount: null }), 'ready');
  assert.equal(
    posterHomeState({ ...base, needsCheck: true, hasBank: false }),
    'check',
  );
  assert.equal(posterHomeState({ ...base, hasBank: false }), 'no_bank');
  assert.equal(
    posterHomeState({ ...base, hasBank: false, summary: summary('0') }),
    'no_bank',
  );
  assert.equal(posterHomeState({ ...base, summary: summary('0') }), 'empty');
  assert.equal(posterHomeState(base), 'ready');
});

test('the shown balance is available, kept and on its way together, as today’s Home', () => {
  assert.equal(shownBalanceMinor(summary('100', '20', '3')), '123');
  assert.equal(shownBalanceMinor(summary('0')), '0');
});

test('money TipMe holds for a You collect recipient is never an empty balance', () => {
  // Kept until they add bank details, or on its way: shown, but nothing to withdraw yet.
  assert.equal(
    posterHomeState({
      ...base,
      summary: summary('0', '500000'),
      withdrawable: 0n,
    }),
    'ready',
  );
  assert.equal(
    posterHomeState({
      ...base,
      summary: summary('0', '0', '7000'),
      withdrawable: 0n,
    }),
    'ready',
  );
  assert.equal(canHold('ready', 0n), false);
  assert.equal(
    posterHomeState({ ...base, summary: summary('0', '0', '0') }),
    'empty',
  );
});

test('Home stays loading until the withdrawal quote has answered or failed', () => {
  // No pill flashes Withdraw and then "Add a bank account to withdraw".
  assert.equal(
    posterHomeState({ ...base, quoteSettled: false, hasBank: false }),
    'loading',
  );
  assert.equal(
    posterHomeState({ ...base, quoteSettled: false, failed: true }),
    'failed',
  );
  assert.equal(posterHomeState({ ...base, hasBank: false }), 'no_bank');
});

test('the notes pile shows notes, the first-note placeholder, or nothing', () => {
  const note = { tipId: 't1', note: 'Thanks', who: 'Ada', grossMinor: '100' };
  assert.equal(notesPile('ready', null), 'nothing');
  assert.equal(notesPile('new', null), 'placeholder');
  assert.equal(notesPile('new', { state: 'failed' }), 'placeholder');
  assert.equal(notesPile('ready', { state: 'failed' }), 'nothing');
  assert.equal(notesPile('ready', { state: 'read', notes: [] }), 'placeholder');
  assert.equal(notesPile('ready', { state: 'read', notes: [note] }), 'notes');
  // Notes exist but none could be shown (all hidden or unreadable): never "your first note".
  assert.equal(notesPile('ready', { state: 'unshown' }), 'nothing');
});

test('canHold is true only for ready with something withdrawable', () => {
  assert.equal(canHold('ready', 1n), true);
  assert.equal(canHold('ready', 0n), false);
  for (const state of ['loading', 'failed', 'new', 'empty', 'no_bank', 'check'])
    assert.equal(canHold(state, 100n), false, state);
});

test('greeting uses the Lagos hour', () => {
  const at = (iso) => new Date(iso);
  assert.equal(
    greeting('Ada', at('2026-12-12T10:59:00Z')),
    'Good morning, Ada.',
  );
  assert.equal(
    greeting('Ada', at('2026-12-12T11:00:00Z')),
    'Good afternoon, Ada.',
  );
  assert.equal(
    greeting('Ada', at('2026-12-12T15:59:00Z')),
    'Good afternoon, Ada.',
  );
  assert.equal(
    greeting('Ada', at('2026-12-12T16:00:00Z')),
    'Good evening, Ada.',
  );
  assert.equal(
    greeting('Ada', at('2026-12-11T23:00:00Z')),
    'Good morning, Ada.',
  );
});

test('keepLine shows what the person keeps, or nothing without rates', () => {
  const rates = { freeBps: 500, proBps: 300 };
  assert.equal(keepLine('pro', rates), 'TipMe Pro · You keep 97% of every tip');
  assert.equal(keepLine('free', rates), 'You keep 95% of every tip');
  assert.equal(
    keepLine('pro', { freeBps: 500, proBps: 150 }),
    'TipMe Pro · You keep 98.5% of every tip',
  );
  assert.equal(keepLine('pro', null), null);
  assert.equal(keepLine('free', null), null);
});

test('todaySentence says what happened today', () => {
  assert.deepEqual(todaySentence('new', '0'), {
    text: 'Share your link. Your first tip lands right here.',
    highlight: 'first tip',
  });
  assert.deepEqual(todaySentence('empty', '500'), {
    text: 'Your balance is empty.',
    highlight: null,
  });
  assert.deepEqual(todaySentence('ready', '533500'), {
    text: '₦5,335 came in today.',
    highlight: '₦5,335',
  });
  assert.deepEqual(todaySentence('ready', '0'), {
    text: 'Nothing yet today. Share your link to change that.',
    highlight: 'Share your link',
  });
});

test('pendingLine names the amount being checked, or nothing at zero', () => {
  assert.equal(
    pendingLine('533500'),
    '₦5,335 being checked. It joins your balance once it clears.',
  );
  assert.equal(pendingLine('0'), null);
});

test('the hide-balance key is stable', () => {
  assert.equal(HIDE_BALANCE_KEY, 'tm-hide-balance');
});
