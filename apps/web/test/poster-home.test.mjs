import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HIDE_BALANCE_KEY,
  canHold,
  greeting,
  keepLine,
  pendingLine,
  posterHomeState,
  todaySentence,
} from '../src/lib/poster-home.ts';

const summary = (availableMinor = '533500') => ({ availableMinor });
const base = {
  summary: summary(),
  failed: false,
  tipCount: 3,
  hasBank: true,
  needsCheck: false,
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
