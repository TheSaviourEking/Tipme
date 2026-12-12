import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  FEATURE_SWITCHES,
  FEATURE_SWITCH_CATALOGUE,
  OPS_CATALOGUE,
  OPS_PERMISSIONS,
  SERIOUS_ACTIONS,
  SERIOUS_ACTION_PERMISSIONS,
  SERIOUS_ACTION_WORDS,
  featureSwitchFromEnv,
  isFeatureSwitch,
  opsFeatureSwitchSetSchema,
} from '../dist/index.js';

// Owner, 14 Nov 2026: switches move from the environment to admin (docs/runbooks/settings-and-switches.md).

test('the registered switches, page_studio and refund_fee_return included for their open PRs, and the train’s', () => {
  assert.deepEqual([...FEATURE_SWITCHES].sort(), [
    'adult_platform_links',
    'analytics',
    'bank_name_backfill',
    'business',
    'business_owners',
    'business_pro',
    'business_shares',
    'business_signup',
    'campaign_pages',
    'dashboard_poster',
    'giving',
    'giving_collect',
    'page_studio',
    'pro_auto_renew',
    'pro_billing',
    'pro_pay_from_balance',
    'pro_refunds',
    'referral_device_match',
    'referrals',
    'refund_fee_return',
    'supporter_recognition',
    'team_tips',
    'tip_refunds',
    'you_collect',
  ]);
  for (const key of FEATURE_SWITCHES) {
    const entry = FEATURE_SWITCH_CATALOGUE[key];
    assert.ok(entry.label.length > 2, key);
    assert.ok(entry.description.length > 10, key);
    assert.match(entry.env.name, /^[A-Z][A-Z0-9_]+$/);
  }
});

test('money switches are exactly the owner’s list (and team tips), and none defaults to on', () => {
  const money = FEATURE_SWITCHES.filter(
    (key) => FEATURE_SWITCH_CATALOGUE[key].money,
  ).sort();
  assert.deepEqual(money, [
    'business_shares',
    'giving',
    'giving_collect',
    'pro_auto_renew',
    'pro_billing',
    'pro_pay_from_balance',
    'pro_refunds',
    'refund_fee_return',
    'team_tips',
    'tip_refunds',
    'you_collect',
  ]);
  for (const key of money)
    assert.equal(FEATURE_SWITCH_CATALOGUE[key].default, false, key);
});

test('referral switches are not money switches and default off', () => {
  for (const key of ['referrals', 'referral_device_match']) {
    assert.equal(FEATURE_SWITCH_CATALOGUE[key].money, false, key);
    assert.equal(FEATURE_SWITCH_CATALOGUE[key].default, false, key);
  }
  assert.equal(FEATURE_SWITCH_CATALOGUE.referrals.env.name, 'REFERRALS');
  assert.equal(
    FEATURE_SWITCH_CATALOGUE.referral_device_match.env.name,
    'REFERRAL_DEVICE_MATCH',
  );
});

// You collect bank-name check (spec 2026-12-09): the backfill only reads what is stored and opens
// reviews, so it is not a money switch, and it starts off.
test('bank_name_backfill is a non-money switch that defaults off', () => {
  const entry = FEATURE_SWITCH_CATALOGUE.bank_name_backfill;
  assert.equal(entry.label, 'Check existing You collect bank names');
  assert.equal(entry.money, false);
  assert.equal(entry.default, false);
  assert.equal(entry.env.name, 'BANK_NAME_BACKFILL');
  assert.ok(entry.description.length > 20);
  // Final review M8: backfilled people may not be verified yet.
  assert.doesNotMatch(entry.description, /verified/);
  assert.match(entry.description, /their legal names/);
});

test('defaults are today’s code defaults', () => {
  const on = FEATURE_SWITCHES.filter(
    (key) => FEATURE_SWITCH_CATALOGUE[key].default,
  ).sort();
  assert.deepEqual(on, [
    'adult_platform_links',
    'analytics',
    'supporter_recognition',
  ]);
});

test('an old variable is read in its own words; unset or blank is no value; anything else throws', () => {
  assert.equal(
    featureSwitchFromEnv('pro_billing', { PRO_BILLING_ENABLED: 'true' }),
    true,
  );
  assert.equal(
    featureSwitchFromEnv('pro_billing', { PRO_BILLING_ENABLED: 'false' }),
    false,
  );
  assert.equal(
    featureSwitchFromEnv('pro_refunds', { PRO_REFUNDS: 'on' }),
    true,
  );
  assert.equal(
    featureSwitchFromEnv('pro_refunds', { PRO_REFUNDS: 'off' }),
    false,
  );
  assert.equal(
    featureSwitchFromEnv('adult_platform_links', {
      ADULT_PLATFORM_LINKS: 'off',
    }),
    false,
  );
  assert.equal(
    featureSwitchFromEnv('page_studio', { PAGE_STUDIO_ENABLED: 'true' }),
    true,
  );
  assert.equal(featureSwitchFromEnv('pro_billing', {}), undefined);
  assert.equal(
    featureSwitchFromEnv('pro_billing', { PRO_BILLING_ENABLED: '' }),
    undefined,
  );
  assert.throws(
    () => featureSwitchFromEnv('pro_billing', { PRO_BILLING_ENABLED: 'on' }),
    /PRO_BILLING_ENABLED/,
  );
  assert.throws(
    () => featureSwitchFromEnv('pro_refunds', { PRO_REFUNDS: 'true' }),
    /PRO_REFUNDS/,
  );
});

test('isFeatureSwitch knows only registered keys', () => {
  assert.equal(isFeatureSwitch('page_studio'), true);
  assert.equal(isFeatureSwitch('toString'), false);
  assert.equal(isFeatureSwitch('PAGE_STUDIO_ENABLED'), false);
});

test('switches.manage is a sensitive settings permission; feature_switch.set maps to it', () => {
  assert.ok(OPS_PERMISSIONS.includes('switches.manage'));
  assert.equal(OPS_CATALOGUE['switches.manage'].sensitive, true);
  assert.equal(OPS_CATALOGUE['switches.manage'].group, 'settings');
  assert.ok(SERIOUS_ACTIONS.includes('feature_switch.set'));
  assert.equal(
    SERIOUS_ACTION_PERMISSIONS['feature_switch.set'],
    'switches.manage',
  );
  assert.match(SERIOUS_ACTION_WORDS['feature_switch.set'], /switch/i);
});

test('a change says on or off, with a reason of at least 10 characters', () => {
  assert.equal(
    opsFeatureSwitchSetSchema.safeParse({
      on: true,
      reason: 'Opening Pro to everyone',
    }).success,
    true,
  );
  assert.equal(
    opsFeatureSwitchSetSchema.safeParse({ on: true, reason: 'short' }).success,
    false,
  );
  assert.equal(
    opsFeatureSwitchSetSchema.safeParse({
      on: 'true',
      reason: 'Opening Pro to everyone',
    }).success,
    false,
  );
  assert.equal(
    opsFeatureSwitchSetSchema.safeParse({
      on: true,
      reason: 'Opening Pro to everyone',
      extra: 1,
    }).success,
    false,
  );
});

// Display settings (owner, 14 Nov 2026, #216): the pilot notice and the launch time, set in admin
// instead of the web app's Vercel settings. Non-money: a reason and a fresh code.
test('the display settings are the pilot notice and the launch time, each naming its old setting', async () => {
  const { DISPLAY_SETTINGS, DISPLAY_SETTING_CATALOGUE } =
    await import('../dist/index.js');
  assert.deepEqual(
    [...DISPLAY_SETTINGS],
    ['pilot_notice', 'production_launch_at', 'announcement_daily_limit'],
  );
  assert.equal(DISPLAY_SETTING_CATALOGUE.pilot_notice.envName, 'PILOT_NOTICE');
  assert.equal(
    DISPLAY_SETTING_CATALOGUE.production_launch_at.envName,
    'PRODUCTION_LAUNCH_AT',
  );
  for (const key of ['pilot_notice', 'production_launch_at'])
    assert.equal(DISPLAY_SETTING_CATALOGUE[key].group, 'web');
});

// The announcements daily limit (owner, 15 Nov 2026) is kept with the display settings, in its own
// "Limits" group: a whole number from 1 to 100,000, 300 while unset. It replaced no variable.
test('the announcements daily limit is a whole number from 1 to 100,000, 300 while unset', async () => {
  const {
    ANNOUNCEMENT_DAILY_LIMIT,
    DISPLAY_SETTING_CATALOGUE,
    announcementDailyLimitOf,
    checkedDisplayValue,
  } = await import('../dist/index.js');
  const entry = DISPLAY_SETTING_CATALOGUE.announcement_daily_limit;
  assert.equal(entry.kind, 'count');
  assert.equal(entry.group, 'limits');
  assert.equal(entry.envName, null);
  assert.deepEqual(ANNOUNCEMENT_DAILY_LIMIT, {
    default: 300,
    min: 1,
    max: 100_000,
  });
  assert.equal(checkedDisplayValue('announcement_daily_limit', '1'), '1');
  assert.equal(
    checkedDisplayValue('announcement_daily_limit', '100000'),
    '100000',
  );
  assert.equal(checkedDisplayValue('announcement_daily_limit', '0300'), '300');
  for (const bad of [null, '0', '100001', '-1', '2.5', '1e3', ' 5', 'many'])
    assert.throws(
      () => checkedDisplayValue('announcement_daily_limit', bad),
      String(bad),
    );
  assert.equal(announcementDailyLimitOf(undefined), 300);
  assert.equal(announcementDailyLimitOf(null), 300);
  assert.equal(announcementDailyLimitOf('nonsense'), 300);
  assert.equal(announcementDailyLimitOf('0'), 300);
  assert.equal(announcementDailyLimitOf('1200'), 1200);
});

test('a display value is checked: on or off for the notice; an exact instant, or none, for the launch', async () => {
  const { checkedDisplayValue, opsDisplaySettingSetSchema } =
    await import('../dist/index.js');
  assert.equal(checkedDisplayValue('pilot_notice', 'on'), 'on');
  assert.equal(checkedDisplayValue('pilot_notice', 'off'), 'off');
  assert.throws(() => checkedDisplayValue('pilot_notice', null));
  assert.throws(() => checkedDisplayValue('pilot_notice', 'true'));
  // Stored as UTC, whatever offset was given; none means open now.
  assert.equal(
    checkedDisplayValue('production_launch_at', '2026-10-27T00:00:00+01:00'),
    '2026-10-26T23:00:00.000Z',
  );
  assert.equal(checkedDisplayValue('production_launch_at', null), null);
  for (const bad of [
    '',
    '2026-10-27T00:00:00',
    'tomorrow',
    '2026-02-30T00:00:00Z',
  ])
    assert.throws(() => checkedDisplayValue('production_launch_at', bad));
  assert.throws(() => checkedDisplayValue('nope', 'on'));
  assert.equal(
    opsDisplaySettingSetSchema.safeParse({
      value: null,
      reason: 'Opening the site now',
    }).success,
    true,
  );
  assert.equal(
    opsDisplaySettingSetSchema.safeParse({ value: 'on', reason: 'short' })
      .success,
    false,
  );
});

test('the launch parser moved here and refuses anything but an exact instant, naming the old setting', async () => {
  const { parseProductionLaunchAt } = await import('../dist/index.js');
  assert.equal(parseProductionLaunchAt(undefined), null);
  assert.equal(
    parseProductionLaunchAt('2026-10-26T23:00:00Z'),
    Date.parse('2026-10-26T23:00:00Z'),
  );
  assert.throws(
    () => parseProductionLaunchAt('2026-10-27T00:00:00'),
    /PRODUCTION_LAUNCH_AT/,
  );
});

// Train 2 (owner, 14 Nov 2026: fewer environment variables): Business Pro's variable became a switch.
test('business_pro is a non-money switch, off by default, seeded from BUSINESS_PRO_ENABLED', () => {
  const entry = FEATURE_SWITCH_CATALOGUE.business_pro;
  assert.equal(entry.money, false);
  assert.equal(entry.default, false);
  assert.equal(entry.env.name, 'BUSINESS_PRO_ENABLED');
  assert.equal(
    featureSwitchFromEnv('business_pro', { BUSINESS_PRO_ENABLED: 'true' }),
    true,
  );
});

test('business_signup and business_owners are non-money switches, off by default, seeded from their variables', () => {
  for (const [key, name] of [
    ['business_signup', 'BUSINESS_SIGNUP_ENABLED'],
    ['business_owners', 'BUSINESS_OWNERS_ENABLED'],
  ]) {
    const entry = FEATURE_SWITCH_CATALOGUE[key];
    assert.equal(entry.money, false, key);
    assert.equal(entry.default, false, key);
    assert.equal(entry.env.name, name);
  }
});

test('campaign_pages is a non-money switch, off by default, seeded from CAMPAIGN_PAGES_ENABLED (#220)', () => {
  const entry = FEATURE_SWITCH_CATALOGUE.campaign_pages;
  assert.equal(entry.money, false);
  assert.equal(entry.default, false);
  assert.equal(entry.env.name, 'CAMPAIGN_PAGES_ENABLED');
});

// Owner, 14 Nov 2026: the switch only records a final refund at once (instead of two staff). A
// chargeback always returns TipMe's fee, with no switch, so the words never mention one or a fee.
// Staff read these words.
test('refund_fee_return says only what it does: final refunds recorded without two staff', () => {
  const entry = FEATURE_SWITCH_CATALOGUE.refund_fee_return;
  assert.equal(entry.money, true);
  assert.equal(entry.default, false);
  assert.equal(entry.env.name, 'REFUND_FEE_RETURN');
  assert.equal(entry.label, 'Record final refunds at once');
  assert.match(entry.description, /without two staff/);
  assert.doesNotMatch(entry.description, /chargeback|dispute|fee/i);
});

// #221 (owner, 14 Nov 2026: fewer variables): staff tip refunds move money, so a money switch.
test('tip_refunds is a money switch, off by default, seeded from TIP_REFUNDS (on/off)', () => {
  const entry = FEATURE_SWITCH_CATALOGUE.tip_refunds;
  assert.equal(entry.money, true);
  assert.equal(entry.default, false);
  assert.equal(entry.env.name, 'TIP_REFUNDS');
  assert.equal(
    featureSwitchFromEnv('tip_refunds', { TIP_REFUNDS: 'on' }),
    true,
  );
  assert.match(entry.description, /minus TipMe’s fee/);
});

// 16 Nov 2026: a switch with nothing built behind it stays registered (stored rows and old variables
// stay valid) but is marked, so admin can't offer turning it on and the API refuses it.
test('team_tips and business_owners are marked not built; every other switch is built', async () => {
  const { featureSwitchBuilt } = await import('../dist/index.js');
  const notBuilt = FEATURE_SWITCHES.filter((key) => !featureSwitchBuilt(key));
  assert.deepEqual(notBuilt.sort(), ['business_owners', 'team_tips']);
  for (const key of notBuilt) {
    assert.equal(FEATURE_SWITCH_CATALOGUE[key].notBuilt, true, key);
    assert.equal(FEATURE_SWITCH_CATALOGUE[key].default, false, key);
    // The mark says it, not the words staff read beside it.
    assert.doesNotMatch(
      FEATURE_SWITCH_CATALOGUE[key].description,
      /not built/i,
      key,
    );
  }
  assert.ok(isFeatureSwitch('team_tips'));
  assert.ok(isFeatureSwitch('business_owners'));
});

// Fee waivers (spec 2026-11-23 §5): the business withdrawal fee is the `business`/`withdrawal` fee
// waiver rule now (its migration carried the switch's value over), so the switch is retired. A stored
// row or an old variable for it is no longer a switch anyone reads.
test('business_payout_fee_absorbed is no longer a switch, and its old variable is not read', () => {
  assert.equal(isFeatureSwitch('business_payout_fee_absorbed'), false);
  assert.equal(
    'business_payout_fee_absorbed' in FEATURE_SWITCH_CATALOGUE,
    false,
  );
  for (const key of FEATURE_SWITCHES)
    assert.notEqual(
      FEATURE_SWITCH_CATALOGUE[key].env.name,
      'BUSINESS_PAYOUT_FEE_ABSORBED',
      key,
    );
});

// You collect (ADR-0016, proposed; plan Tasks 3 and 16): registered by Task 3 with nothing behind it;
// Task 16 removed the mark once the flow was built. It stays a money switch, off by default, so
// production stays off until the owner turns it on (with a second person).
test('you_collect is a money switch, off by default, and staff can turn it on', async () => {
  const { featureSwitchBuilt } = await import('../dist/index.js');
  const entry = FEATURE_SWITCH_CATALOGUE.you_collect;
  assert.equal(entry.money, true);
  assert.equal(entry.default, false);
  assert.equal(entry.notBuilt, undefined);
  assert.equal(featureSwitchBuilt('you_collect'), true);
  assert.equal(entry.label, 'You collect for new recipients');
  assert.equal(
    entry.description,
    'New sign-ups take tips through TipMe and add bank details when they first withdraw. Off, nobody new is put on it; recipients already on it keep it.',
  );
  assert.deepEqual(entry.env, { name: 'YOU_COLLECT', on: 'on', off: 'off' });
  assert.equal(
    featureSwitchFromEnv('you_collect', { YOU_COLLECT: 'on' }),
    true,
  );
  // Users never see the partner's name, and staff read no wallet or custody words here.
  assert.doesNotMatch(entry.description, /bachs|wallet|protected|insured/i);
});

// TipMe Giving phase 2 slice 1 (Task 2): organisations on You collect take gifts through TipMe's account.
// Task 7 removed the not-built mark (C7) once a confirmed gift is booked.
test('giving_collect is a money switch, off by default, and built', async () => {
  const { featureSwitchBuilt } = await import('../dist/index.js');
  const entry = FEATURE_SWITCH_CATALOGUE.giving_collect;
  assert.equal(entry.money, true);
  assert.equal(entry.default, false);
  assert.equal(entry.env.name, 'GIVING_COLLECT');
  assert.equal(entry.notBuilt, undefined);
  assert.equal(featureSwitchBuilt('giving_collect'), true);
  assert.equal(entry.label, 'You collect for Giving');
  assert.doesNotMatch(entry.description, /bachs/i);
});
