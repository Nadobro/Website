import { expect, type Page } from '@playwright/test';

export const NADO_ASSETS_ENDPOINT = 'https://gateway.prod.nado.xyz/v2/assets';

/** The counts MarketsSection falls back to when the live feed cannot be read. */
export const FALLBACK_COUNTS = { perps: 72, spot: 13 };

/** Section wrappers, in the order they appear down the page. */
export const SECTION_TESTIDS = [
  'section-hero',
  'section-features',
  'section-strategies',
  'section-vault',
  'section-custody',
  'section-markets',
  'section-specs',
  'section-cta',
] as const;

/**
 * Every outbound link on the page and the destination it must point at.
 * These are the whole conversion path, so a silent typo here is expensive.
 */
export const EXTERNAL_LINKS: Record<string, string> = {
  'button-cta-hero': 'https://t.me/Nadbro_bot',
  'button-cta-nav': 'https://t.me/Nadbro_bot',
  'button-cta-primary': 'https://t.me/Nadbro_bot',
  'button-cta-secondary': 'https://nadobro.gitbook.io/docs',
  'link-nado-dex': 'https://app.nado.xyz?join=fzposwx',
  'link-footer-bot': 'https://t.me/Nadbro_bot',
  'link-footer-docs': 'https://nadobro.gitbook.io/docs',
  'link-footer-nado': 'https://app.nado.xyz?join=fzposwx',
  'link-footer-github': 'https://github.com/jayblitz/Nadobro_bot',
  'link-footer-guides': 'https://nadobro.gitbook.io/docs',
  'link-footer-twitter': 'https://x.com/Nadobro_',
  'link-footer-telegram': 'https://t.me/Nadobro1',
  'icon-footer-github': 'https://github.com/jayblitz/Nadobro_bot',
  'icon-footer-twitter': 'https://x.com/Nadobro_',
  'icon-footer-telegram': 'https://t.me/Nadbro_bot',
};

/**
 * A stand-in for the live assets feed. Always carries an NLP row: that is the
 * vault LP token, which appears in the feed as spot but is not a tradable
 * market, so the component is expected to filter it back out.
 */
export function buildAssetsPayload(perps: number, spot: number) {
  const rows: Array<{ symbol: string; market_type: string }> = [];
  for (let i = 0; i < perps; i += 1) {
    rows.push({ symbol: `SYM${i}-PERP`, market_type: 'perp' });
  }
  for (let i = 0; i < spot; i += 1) {
    rows.push({ symbol: `SPOT${i}`, market_type: 'spot' });
  }
  rows.push({ symbol: 'NLP', market_type: 'spot' });
  return rows;
}

export type AssetsFeed =
  | { kind: 'ok'; perps: number; spot: number }
  | { kind: 'malformed'; body: string }
  | { kind: 'status'; status: number }
  | { kind: 'offline' };

export interface ExternalStubCounters {
  /** How many times the page actually hit the Nado assets endpoint. */
  assetsRequests: number;
}

/**
 * Cuts every third-party dependency out of the page.
 *
 * Without this the suite would depend on Google Fonts and the Nado gateway
 * being reachable, which makes "no console errors" a test of the network
 * rather than of the site. Stubbing also lets the market-count logic be
 * driven deliberately instead of asserted against whatever is live today.
 */
export async function stubExternalRequests(
  page: Page,
  feed: AssetsFeed = { kind: 'ok', perps: FALLBACK_COUNTS.perps, spot: FALLBACK_COUNTS.spot },
): Promise<ExternalStubCounters> {
  const counters: ExternalStubCounters = { assetsRequests: 0 };

  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' }),
  );
  await page.route('https://fonts.gstatic.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'font/woff2', body: '' }),
  );

  await page.route(`${NADO_ASSETS_ENDPOINT}*`, (route) => {
    counters.assetsRequests += 1;
    switch (feed.kind) {
      case 'offline':
        return route.abort('failed');
      case 'status':
        return route.fulfill({
          status: feed.status,
          contentType: 'application/json',
          body: '{}',
        });
      case 'malformed':
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: feed.body,
        });
      default:
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(buildAssetsPayload(feed.perps, feed.spot)),
        });
    }
  });

  return counters;
}

/**
 * Starts recording anything the page reports as broken. Call before `goto`.
 *
 * SectionBoundary logs through console.error when it swallows a section, so
 * this also catches a section quietly vanishing from the page.
 */
export function collectConsoleProblems(page: Page): string[] {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      problems.push(`console.error: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => {
    problems.push(`pageerror: ${error.message}`);
  });
  return problems;
}

/**
 * Walks the page the way a visitor does, in viewport-sized steps.
 *
 * Scrolling a section into view is not enough. Several sections are taller
 * than the viewport, so their lower reveals never cross the -100px trigger
 * margin and look permanently stuck to a test that only jumps from one
 * section to the next. Stepping through the whole document is both more
 * faithful to real use and the only way to give every reveal a chance.
 */
export async function scrollThroughPage(page: Page, direction: 'down' | 'up' = 'down'): Promise<void> {
  await page.evaluate(async (dir: 'down' | 'up') => {
    // The page sets scroll-behavior: smooth, which makes window.scrollTo
    // asynchronous. Without this override the loop below races far ahead of
    // the real scroll position and whole sections are never actually shown,
    // which reads as a stuck animation. Forcing instant scrolling changes how
    // the test travels, not what it asserts.
    document.documentElement.style.setProperty('scroll-behavior', 'auto', 'important');

    const pause = () => new Promise((resolve) => setTimeout(resolve, 120));
    const step = Math.max(200, Math.round(window.innerHeight * 0.6));
    const maxSteps = 300;

    // Driven by the real scroll position rather than a counter, so it stops
    // exactly at the end however much the document grows as reveals land.
    for (let i = 0; i < maxSteps; i += 1) {
      const before = window.scrollY;
      window.scrollTo(0, dir === 'down' ? before + step : Math.max(0, before - step));
      await pause();
      const moved = dir === 'down' ? window.scrollY > before : window.scrollY < before;
      if (!moved) break;
    }
    await pause();
  }, direction);
}

/**
 * Asserts every scroll reveal inside a section has finished.
 *
 * Framer Motion drives these with an inline `opacity` style, so an element
 * still sitting below 1 after the section has been scrolled into view is a
 * reveal that never fired, and the content is invisible to a real visitor.
 * Checking the inline style rather than the computed value matters: Tailwind's
 * opacity utilities set opacity through a class, so genuinely translucent
 * decoration is correctly ignored instead of being reported as stuck.
 */
export async function expectRevealsSettled(page: Page, sectionTestId: string): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate((id: string) => {
          const root = document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
          if (!root) return ['SECTION MISSING FROM THE DOM'];
          const animated: HTMLElement[] = [];
          if (root.matches('[style*="opacity"]')) animated.push(root);
          animated.push(...Array.from(root.querySelectorAll<HTMLElement>('[style*="opacity"]')));
          return animated
            .filter((el) => Number(el.style.opacity || '1') < 0.99)
            .map((el) => {
              const box = el.getBoundingClientRect();
              const testId = el.getAttribute('data-testid');
              return [
                el.tagName.toLowerCase(),
                testId ? '[' + testId + ']' : '',
                ' opacity=' + el.style.opacity,
                ' top=' + Math.round(box.top),
                ' height=' + Math.round(box.height),
                ' text=' + JSON.stringify((el.textContent || '').trim().slice(0, 40)),
              ].join('');
            });
        }, sectionTestId),
      {
        timeout: 15_000,
        message: `Reveal animations never settled in ${sectionTestId}`,
      },
    )
    .toEqual([]);
}
