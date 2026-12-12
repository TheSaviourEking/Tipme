import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dashboardPosterOn } from '../src/lib/dashboard-poster-switch.ts';

test('the switch is on only when the release says true', () => {
  assert.equal(dashboardPosterOn({ dashboardPoster: true }), true);
});

test('anything unreadable is off', () => {
  for (const value of [{ dashboardPoster: 'true' }, {}, null, undefined, 'x']) {
    assert.equal(dashboardPosterOn(value), false);
  }
});
