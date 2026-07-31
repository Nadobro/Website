import { expect, test } from '@playwright/test';

import { stubExternalRequests } from './fixtures';

const STORAGE_KEY = 'nadobro-theme';

test.describe('dark and light mode', () => {
  test('defaults to dark', async ({ page }) => {
    await stubExternalRequests(page);
    await page.goto('/');

    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect
      .poll(() => page.evaluate((key: string) => localStorage.getItem(key), STORAGE_KEY))
      .toBe('dark');
  });

  test('the toggle switches to light and back', async ({ page }) => {
    await stubExternalRequests(page);
    await page.goto('/');

    const html = page.locator('html');
    const toggle = page.getByTestId('button-theme-toggle');
    await expect(html).toHaveClass(/dark/);

    await toggle.click();
    await expect(html).not.toHaveClass(/dark/);
    await expect
      .poll(() => page.evaluate((key: string) => localStorage.getItem(key), STORAGE_KEY))
      .toBe('light');

    await toggle.click();
    await expect(html).toHaveClass(/dark/);
    await expect
      .poll(() => page.evaluate((key: string) => localStorage.getItem(key), STORAGE_KEY))
      .toBe('dark');
  });

  test('a stored light preference survives a reload', async ({ page }) => {
    await stubExternalRequests(page);
    // Seeded before any document script runs, so this exercises the same path
    // as a returning visitor rather than a mid-session toggle.
    await page.addInitScript(
      ([key, value]: string[]) => localStorage.setItem(key, value),
      [STORAGE_KEY, 'light'],
    );
    await page.goto('/');

    await expect(page.locator('html')).not.toHaveClass(/dark/);

    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });

  test('the pre-paint script sets the theme before the app bundle runs', async ({ page }) => {
    await stubExternalRequests(page);

    // Blocking the app bundle leaves only the inline bootstrap in index.html.
    // Asserting that #root is still empty is what makes this a real test of the
    // no-flash guard rather than of the end state ThemeProvider settles on.
    await page.route('**/assets/*.js', (route) => route.abort());

    await page.goto('/');
    expect(
      await page.evaluate(() => document.getElementById('root')?.childElementCount ?? 0),
    ).toBe(0);
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.addInitScript(
      ([key, value]: string[]) => localStorage.setItem(key, value),
      [STORAGE_KEY, 'light'],
    );
    await page.goto('/');
    expect(
      await page.evaluate(() => document.getElementById('root')?.childElementCount ?? 0),
    ).toBe(0);
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });
});
