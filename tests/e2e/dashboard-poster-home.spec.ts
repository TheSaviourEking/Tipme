import { expect, test, type Browser, type Page } from '@playwright/test';
import { fitsViewport, signUpRecipient, tipAsVisitor } from './helpers';
import { sql } from './ops-helpers';
import { API_ORIGIN } from './stack';

// The poster Home behind the dashboard_poster switch (plan 2026-12-12-dashboard-poster-home,
// Task 5): /dashboard picks it on the server while the switch is on, and today's Home otherwise.
// Behaviour only: how it looks is checked by eye on the PR's screenshots.
//
// @alone: the switch changes /dashboard for every account on the lane, so nothing may run beside
// these tests (dashboard*.spec.ts expects today's Home). The file runs in order in one worker: the
// switch-off test first, then the rest with the switch on.
test.describe.configure({ mode: 'serial' });

const alone = { tag: '@alone' };

/**
 * Sets the switch as staff would (written directly), then waits until the API answers with it: the
 * API keeps switches for up to 15 seconds. Off is the lane's seed (no DASHBOARD_POSTER_ENABLED in
 * playwright.config.ts), so off removes the row.
 */
async function setPosterSwitch(on: boolean) {
  if (on)
    await sql(
      `INSERT INTO feature_switches (key, enabled, source, changed_at, reason)
       VALUES ('dashboard_poster', true, 'staff', now(), 'e2e: the poster Home')
       ON CONFLICT (key) DO UPDATE SET enabled = true, source = 'staff'`,
    );
  else await sql(`DELETE FROM feature_switches WHERE key = 'dashboard_poster'`);
  await expect
    .poll(
      async () => {
        const response = await fetch(`${API_ORIGIN}/health/release`);
        return (
          (await response.json()) as { data: { dashboardPoster: boolean } }
        ).data.dashboardPoster;
      },
      { timeout: 40_000, intervals: [1000] },
    )
    .toBe(on);
}

/** The poster's balance, once Home has read everything (the sentence shows with the state). */
async function posterReady(page: Page) {
  await page.goto('/dashboard');
  await expect(page.locator('.dp')).toBeVisible();
  await expect(page.locator('.dp .dp-say')).toBeVisible();
  return page.locator('.dp').getByTestId('balance');
}

test(
  "with the switch off, Home is today's Home",
  alone,
  async ({ page }, testInfo) => {
    await setPosterSwitch(false);
    await signUpRecipient(page, testInfo);
    await page.goto('/dashboard');
    await expect(
      page.getByRole('heading', { name: 'Get your page ready to share' }),
    ).toBeVisible();
    await expect(page.getByTestId('balance')).toHaveText('₦0');
    await expect(page.locator('.dp')).toHaveCount(0);
  },
);

test.describe('with the switch on', () => {
  test.beforeAll(async () => {
    await setPosterSwitch(true);
  });
  // Runs even when a test fails, so the lane's later tests see today's Home again.
  test.afterAll(async () => {
    await setPosterSwitch(false);
  });

  test(
    'a new account sees ₦0, the first-tip sentence and Share link',
    alone,
    async ({ page }, testInfo) => {
      await signUpRecipient(page, testInfo);
      const balance = await posterReady(page);
      await expect(balance).toHaveText('₦0');
      const home = page.locator('.dp');
      await expect(
        home.getByText('Share your link. Your first tip lands right here.'),
      ).toBeVisible();
      await expect(
        home
          .getByRole('navigation', { name: 'Actions' })
          .getByRole('button', { name: 'Share link' }),
      ).toBeVisible();
      // Today's Home is not there beside it: one balance, the poster's.
      await expect(page.getByTestId('balance')).toHaveCount(1);
      await expect(page.locator('.balance-card')).toHaveCount(0);
      // Today's Home-only items, below the poster: the first-day steps and More (phones reach
      // Campaigns and Get help only from here).
      await expect(
        page.getByRole('heading', { name: 'Get your page ready to share' }),
      ).toBeVisible();
      const more = page.getByRole('navigation', { name: 'More' });
      await expect(more.getByRole('link', { name: 'Campaigns' })).toBeVisible();
      await expect(more.getByRole('link', { name: 'Get help' })).toBeVisible();
    },
  );

  test(
    'the balance cannot be held with nothing to withdraw',
    alone,
    async ({ page }, testInfo) => {
      await signUpRecipient(page, testInfo);
      const balance = await posterReady(page);
      await expect(balance).toHaveText('₦0');
      await expect(page.getByText('Hold the number to withdraw')).toHaveCount(
        0,
      );
      await expect(
        page.getByRole('button', { name: /Withdraw: hold/ }),
      ).toHaveCount(0);
      await expect(balance).not.toHaveAttribute('role', 'button');
      await expect(balance).not.toHaveAttribute('tabindex');
      // Enter on it does nothing either.
      await balance.press('Enter').catch(() => undefined);
      await expect(page).toHaveURL(/\/dashboard$/);
    },
  );

  /**
   * A tip clears; with no bank the number asks for one; with one, holding it (or Enter) opens
   * Withdraw.
   */
  async function holdOpensWithdraw(
    page: Page,
    browser: Browser,
    testInfo: Parameters<typeof signUpRecipient>[1],
  ) {
    const { handle } = await signUpRecipient(page, testInfo);
    await tipAsVisitor(browser, handle, { name: 'Ada M.' });
    // The tip has cleared once it is in the balance.
    await expect(async () => {
      const balance = await posterReady(page);
      await expect(balance).toHaveText('₦1,900', { timeout: 1000 });
    }).toPass({ timeout: 20_000 });

    // No bank: the pretend provider always has somewhere to pay, so the quote answers as the real
    // one does for a person with no bank saved. Home asks for one, and the number is not a button.
    await page.route('**/v1/me/withdrawal-quote', (route) =>
      route.fulfill({
        json: { data: { inReview: false, state: 'no_destination' } },
      }),
    );
    await posterReady(page);
    await expect(
      page
        .getByRole('navigation', { name: 'Actions' })
        .getByRole('link', { name: 'Add a bank account to withdraw' }),
    ).toBeVisible();
    await expect(page.getByText('Hold the number to withdraw')).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: /Withdraw: hold/ }),
    ).toHaveCount(0);
    await page.unroute('**/v1/me/withdrawal-quote');

    await posterReady(page);
    await expect(page.getByTestId('ready')).toHaveText(
      'Ready to withdraw ₦1,900',
    );
    await expect(page.getByText('Hold the number to withdraw')).toBeVisible();
    // Its name says the amount, since a name replaces what is inside it.
    const hold = page.getByRole('button', {
      name: 'Your balance, ₦1,900. Withdraw: hold for a moment, or press Enter',
    });
    await expect(hold).toBeVisible();

    // Holding it opens Withdraw (it never sends money from Home).
    const box = await hold.boundingBox();
    if (!box) throw new Error('The balance has no box');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(page).toHaveURL(/\/dashboard\/withdraw$/);
    await page.mouse.up();

    // Enter on it does the same, at once.
    await posterReady(page);
    await hold.press('Enter');
    await expect(page).toHaveURL(/\/dashboard\/withdraw$/);
  }

  test(
    'after a tip, holding the balance opens Withdraw',
    alone,
    async ({ page, browser }, testInfo) => {
      test.setTimeout(90_000);
      await holdOpensWithdraw(page, browser, testInfo);
    },
  );

  // The @mobile project skips @alone tests, so the phone run is here, at the phone project's size.
  test.describe('on a phone', () => {
    test.use({ viewport: { width: 360, height: 800 } });
    test(
      'after a tip, holding the balance opens Withdraw',
      alone,
      async ({ page, browser }, testInfo) => {
        test.setTimeout(90_000);
        await holdOpensWithdraw(page, browser, testInfo);
      },
    );
  });

  test(
    'hiding the balance survives a reload',
    alone,
    async ({ page }, testInfo) => {
      await signUpRecipient(page, testInfo);
      const balance = await posterReady(page);
      const eye = page.getByRole('button', { name: 'Hide balance' });
      await expect(eye).toHaveAttribute('aria-pressed', 'false');
      await eye.click();
      await expect(eye).toHaveAttribute('aria-pressed', 'true');
      await expect(balance.getByText('Amount hidden')).toBeAttached();

      await page.reload();
      await posterReady(page);
      await expect(eye).toHaveAttribute('aria-pressed', 'true');
      await expect(balance.getByText('Amount hidden')).toBeAttached();

      // And showing it again lasts too.
      await eye.click();
      await expect(eye).toHaveAttribute('aria-pressed', 'false');
      await page.reload();
      await posterReady(page);
      await expect(eye).toHaveAttribute('aria-pressed', 'false');
      await expect(balance.getByText('Amount hidden')).toHaveCount(0);
    },
  );

  test('no sideways scroll at 390', alone, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await signUpRecipient(page, testInfo);
    await posterReady(page);
    expect(await fitsViewport(page)).toBe(true);
  });

  test(
    'at 320, a long one-word first name and the add-bank pill wrap, never clip',
    alone,
    async ({ page }, testInfo) => {
      await page.setViewportSize({ width: 320, height: 720 });
      const { handle } = await signUpRecipient(page, testInfo);
      await sql(
        'UPDATE profiles SET display_name = $2 WHERE handle_lower = $1',
        [handle.toLowerCase(), 'Oluwatobilobaadeyemi Okafor'],
      );
      // A returning person with money and no bank saved: the summary as read, with a balance.
      await page.route('**/v1/me/dashboard', async (route) => {
        const response = await route.fetch();
        const body = (await response.json()) as {
          data: Record<string, unknown>;
        };
        body.data.availableMinor = '190000';
        await route.fulfill({ response, json: body });
      });
      await page.route('**/v1/me/withdrawal-quote', (route) =>
        route.fulfill({
          json: { data: { inReview: false, state: 'no_destination' } },
        }),
      );
      await posterReady(page);
      await expect(page.locator('.dp-hi')).toContainText(
        'Oluwatobilobaadeyemi',
      );
      const pill = page
        .getByRole('navigation', { name: 'Actions' })
        .getByRole('link', { name: 'Add a bank account to withdraw' });
      await expect(pill).toBeVisible();
      const clipped = (selector: string) =>
        page
          .locator(selector)
          .first()
          .evaluate((el) => {
            const box = el.getBoundingClientRect();
            return (
              el.scrollWidth > el.clientWidth + 1 ||
              box.left < 0 ||
              box.right > window.innerWidth
            );
          });
      expect(await clipped('.dp-hi')).toBe(false);
      expect(await clipped('.dp-acts .dp-pill-white')).toBe(false);
      expect(await fitsViewport(page)).toBe(true);
    },
  );

  test(
    'the balance shows before the withdrawal quote answers; the pills wait for it',
    alone,
    async ({ page }, testInfo) => {
      await signUpRecipient(page, testInfo);
      let answer: () => void = () => undefined;
      const answered = new Promise<void>((resolve) => {
        answer = resolve;
      });
      await page.route('**/v1/me/withdrawal-quote', async (route) => {
        await answered;
        await route.continue();
      });
      await page.goto('/dashboard');
      const home = page.locator('.dp');
      await expect(home.getByTestId('balance')).toHaveText('₦0');
      await expect(home.locator('.dp-say')).toBeVisible();
      await expect(
        home.getByRole('navigation', { name: 'Actions' }),
      ).toHaveCount(0);
      answer();
      await expect(
        home
          .getByRole('navigation', { name: 'Actions' })
          .getByRole('button', { name: 'Share link' }),
      ).toBeVisible();
    },
  );

  test(
    'after a refresh fails, the balance says when it was last read',
    alone,
    async ({ page, browser }, testInfo) => {
      test.setTimeout(90_000);
      const { handle } = await signUpRecipient(page, testInfo);
      const balance = await posterReady(page);
      await expect(balance).toHaveText('₦0');
      await expect(page.getByTestId('refresh-note')).toHaveCount(0);
      // The tip's live signal re-reads the summary, and that read fails.
      await page.route('**/v1/me/dashboard', (route) =>
        route.fulfill({ status: 500, json: { error: 'boom' } }),
      );
      await tipAsVisitor(browser, handle, { name: 'Ada M.' });
      await expect(page.getByTestId('refresh-note')).toHaveText(/^Updated /, {
        timeout: 30_000,
      });
      // The last figures stay, marked as stale: never a blank or a made-up ₦0 after a failure.
      await expect(balance).toHaveText('₦0');
    },
  );
});
