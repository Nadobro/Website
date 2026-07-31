import { test } from '@playwright/test';

import {
  SECTION_TESTIDS,
  expectRevealsSettled,
  scrollThroughPage,
  stubExternalRequests,
} from './fixtures';

test.describe('scroll reveals', () => {
  test('every section reveal settles across a full scroll', async ({ page }) => {
    await stubExternalRequests(page);
    await page.goto('/');

    // The hero animates on mount; everything below it waits for whileInView.
    await scrollThroughPage(page, 'down');

    for (const testId of SECTION_TESTIDS) {
      await expectRevealsSettled(page, testId);
    }
  });

  test('content stays revealed after scrolling back up', async ({ page }) => {
    await stubExternalRequests(page);
    await page.goto('/');

    await scrollThroughPage(page, 'down');
    await scrollThroughPage(page, 'up');

    // viewport.once is true, so nothing should fade back out on the way up.
    for (const testId of SECTION_TESTIDS) {
      await expectRevealsSettled(page, testId);
    }
  });
});
