import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HOLD_SLOP_PX,
  holdProgress,
  movedOffHold,
} from '../src/app/dashboard/use-hold.ts';

// Home's balance is held for 0.9 s to go to Withdraw (plan 2026-12-12-dashboard-poster-home, Task 4).

test('a hold starts empty', () => {
  assert.equal(holdProgress(1000, 1000), 0);
});

test('halfway through 0.9 s is half full', () => {
  assert.equal(holdProgress(1000, 1450), 0.5);
});

test('a hold is full at 0.9 s and stays full after it', () => {
  assert.equal(holdProgress(1000, 1900), 1);
  assert.equal(holdProgress(1000, 3000), 1);
});

test('a time before the hold started counts as not started', () => {
  assert.equal(holdProgress(1000, 400), 0);
});

test('another length can be given', () => {
  assert.equal(holdProgress(0, 700, 1400), 0.5);
});

test('a pointer that moves more than 10 px drops the hold (a scroll or a drag, not a hold)', () => {
  assert.equal(HOLD_SLOP_PX, 10);
  const at = { x: 100, y: 200 };
  assert.equal(movedOffHold(at, { x: 100, y: 200 }), false);
  assert.equal(movedOffHold(at, { x: 106, y: 208 }), false); // exactly 10 px
  assert.equal(movedOffHold(at, { x: 100, y: 211 }), true);
  assert.equal(movedOffHold(at, { x: 89, y: 200 }), true);
});
