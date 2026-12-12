import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HIDE_BALANCE_KEY,
  canHold,
  chipLine,
  greeting,
  keepLine,
  notesPile,
  pendingLine,
  posterCopyState,
  posterHomeState,
  shownBalanceMinor,
  todaySentence,
} from '../src/lib/poster-home.ts';

const summary = (
  availableMinor = '533500',
  keptMinor = '0',
  onItsWayMinor = '0',
  confirmingMinor = '0',
) => ({
  availableMinor,
  keptMinor,
  onItsWayMinor,
  confirmingMinor,
});
const base = {
  summary: summary(),
  failed: false,
  activityCount: 3,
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
    posterHomeState({
      ...base,
      activityCount: 0,
      summary: summary('0'),
      hasBank: false,
    }),
    'new',
  );
  assert.equal(posterHomeState({ ...base, activityCount: null }), 'ready');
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

test('“new” is today’s first day: no activity at all and nothing shown or being checked', () => {
  // /v1/me/activity is the newest 10 rows, tips and withdrawals mixed: ten withdrawals since the
  // last tip are not a new account, whatever tips are in the list.
  assert.equal(posterHomeState({ ...base, activityCount: 10 }), 'ready');
  assert.equal(
    posterHomeState({ ...base, activityCount: 10, summary: summary('0') }),
    'empty',
  );
  // No activity, but money shown or being checked: not new.
  assert.equal(posterHomeState({ ...base, activityCount: 0 }), 'ready');
  assert.equal(
    posterHomeState({
      ...base,
      activityCount: 0,
      summary: summary('0', '500'),
      withdrawable: 0n,
    }),
    'ready',
  );
  assert.equal(
    posterHomeState({
      ...base,
      activityCount: 0,
      summary: summary('0', '0', '0', '700'),
    }),
    'empty',
  );
  assert.equal(
    posterHomeState({ ...base, activityCount: 0, summary: summary('0') }),
    'new',
  );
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
  // Up to two decimals, trailing zeros trimmed, never rounded up.
  assert.equal(
    keepLine('free', { freeBps: 125, proBps: 100 }),
    'You keep 98.75% of every tip',
  );
  assert.equal(
    keepLine('free', { freeBps: 1, proBps: 100 }),
    'You keep 99.99% of every tip',
  );
  assert.equal(
    keepLine('free', { freeBps: 1000, proBps: 100 }),
    'You keep 90% of every tip',
  );
  assert.equal(
    keepLine('free', { freeBps: 210, proBps: 100 }),
    'You keep 97.9% of every tip',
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

test('the chip: an offline page first, nothing while a fee waiver is on, else what they keep', () => {
  const keep = 'You keep 95% of every tip';
  assert.equal(
    chipLine({ offline: true, waiverOn: true, keep }),
    'Your page is offline',
  );
  // keepLine is not true while TipMe covers the fee: the waiver slip says what is.
  assert.equal(chipLine({ offline: false, waiverOn: true, keep }), null);
  assert.equal(chipLine({ offline: false, waiverOn: false, keep }), keep);
  assert.equal(chipLine({ offline: false, waiverOn: false, keep: null }), null);
});

test('the balance’s story is known before the withdrawal quote answers', () => {
  // The number, its notes, the sentence and the stamps show once the summary and activity are
  // read; only the pills and the hold wait for the quote (M1).
  const read = { summary: summary(), activityCount: 3 };
  assert.equal(posterCopyState({ ...read, summary: null }), 'loading');
  assert.equal(posterCopyState({ ...read, activityCount: null }), 'loading');
  assert.equal(posterCopyState(read), 'ready');
  assert.equal(posterCopyState({ ...read, summary: summary('0') }), 'empty');
  assert.equal(
    posterCopyState({ summary: summary('0'), activityCount: 0 }),
    'new',
  );
  assert.equal(
    posterCopyState({ summary: summary('0', '0', '0', '1'), activityCount: 0 }),
    'empty',
  );
});
