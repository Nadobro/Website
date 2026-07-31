import { expect, test } from '@playwright/test';

import { FALLBACK_COUNTS, stubExternalRequests } from './fixtures';

/**
 * The market counts are the one genuinely live number on the page. They are
 * also the part most likely to go quietly wrong, because the failure mode is
 * a plausible-looking but stale figure rather than a crash.
 */
test.describe('market counts', () => {
  test('reads live counts and excludes the NLP vault token', async ({ page }) => {
    const counters = await stubExternalRequests(page, { kind: 'ok', perps: 80, spot: 5 });
    await page.goto('/');

    // The stub adds one NLP spot row on top of the 5 requested. NLP is the
    // vault LP token, not a market, so the page must still say 5.
    await expect(page.getByTestId('text-markets-perp-count')).toHaveText('80 perpetual markets');
    await expect(page.getByTestId('text-markets-spot-count')).toHaveText('5 tradable spot products');

    // Without this the test would still pass if the fetch were removed:
    // the hardcoded fallback is itself a plausible-looking number.
    expect(counters.assetsRequests).toBeGreaterThan(0);
  });

  test('keeps the last verified counts when the feed is unreachable', async ({ page }) => {
    await stubExternalRequests(page, { kind: 'offline' });
    await page.goto('/');

    await expect(page.getByTestId('text-markets-perp-count')).toHaveText(
      `${FALLBACK_COUNTS.perps} perpetual markets`,
    );
    await expect(page.getByTestId('text-markets-spot-count')).toHaveText(
      `${FALLBACK_COUNTS.spot} tradable spot products`,
    );
  });

  test('keeps the last verified counts when the feed errors', async ({ page }) => {
    await stubExternalRequests(page, { kind: 'status', status: 503 });
    await page.goto('/');

    await expect(page.getByTestId('text-markets-perp-count')).toHaveText(
      `${FALLBACK_COUNTS.perps} perpetual markets`,
    );
  });

  test('keeps the last verified counts when the feed is reshaped', async ({ page }) => {
    // A payload that parses but is not the assets list. Trusting this blindly
    // would print "0 perpetual markets" on a live marketing page.
    await stubExternalRequests(page, { kind: 'malformed', body: '[{"nope":true}]' });
    await page.goto('/');

    await expect(page.getByTestId('text-markets-perp-count')).toHaveText(
      `${FALLBACK_COUNTS.perps} perpetual markets`,
    );
  });
});
