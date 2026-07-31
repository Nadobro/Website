import { expect, test } from '@playwright/test';

import {
  EXTERNAL_LINKS,
  SECTION_TESTIDS,
  collectConsoleProblems,
  scrollThroughPage,
  stubExternalRequests,
} from './fixtures';

test.describe('landing page', () => {
  test('renders every section', async ({ page }) => {
    await stubExternalRequests(page);
    await page.goto('/');

    for (const testId of SECTION_TESTIDS) {
      await expect(
        page.getByTestId(testId),
        `${testId} is missing. SectionBoundary renders null on a crash, so a section that disappears means it threw.`,
      ).toBeAttached();
    }

    await expect(page.getByTestId('navbar')).toBeVisible();
    await expect(page.getByTestId('footer')).toBeAttached();

    // Fail loudly when a section is added, because SECTION_TESTIDS also drives
    // the reveal and scroll assertions and would otherwise skip it in silence.
    const rendered = await page
      .locator('[data-testid^="section-"]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-testid')));
    expect(rendered.sort()).toEqual([...SECTION_TESTIDS].sort());
  });

  test('every outbound link points at the right destination', async ({ page }) => {
    await stubExternalRequests(page);
    await page.goto('/');

    for (const [testId, href] of Object.entries(EXTERNAL_LINKS)) {
      await expect(page.getByTestId(testId), `${testId} has the wrong href`).toHaveAttribute(
        'href',
        href,
      );
    }
  });

  test('scrolls from top to bottom without a console error', async ({ page }) => {
    const problems = collectConsoleProblems(page);
    await stubExternalRequests(page);
    await page.goto('/');

    await expect(page.getByTestId('section-hero')).toBeVisible();

    // Walk the whole page so every observer, reveal and lazy asset actually runs.
    await scrollThroughPage(page, 'down');

    expect(problems, `Page reported problems:\n${problems.join('\n')}`).toEqual([]);
  });

  test('hero demo video has a source this browser can actually decode', async ({ page }) => {
    await stubExternalRequests(page);
    await page.goto('/');

    const video = page.getByTestId('video-product-demo');
    await expect(video).toBeAttached();

    // H.264 is listed first for Safari, but Chromium builds without proprietary
    // codecs fall through to VP9. Losing the WebM source would leave the hero
    // blank on exactly the browsers this suite runs in.
    const sourceTypes = await video
      .locator('source')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('type')));
    expect(sourceTypes).toContain('video/mp4');
    expect(sourceTypes).toContain('video/webm');

    await expect
      .poll(() => video.evaluate((el) => (el as HTMLVideoElement).readyState), {
        timeout: 20_000,
        message: 'The demo video never loaded metadata from any of its sources',
      })
      .toBeGreaterThan(0);

    const mediaError = await video.evaluate(
      (el) => (el as HTMLVideoElement).error?.code ?? null,
    );
    expect(mediaError).toBeNull();
  });
});
