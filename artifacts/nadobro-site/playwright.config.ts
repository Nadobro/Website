import { defineConfig } from '@playwright/test';

/**
 * E2E config for the Nadobro landing page.
 *
 * Two things about this environment are worth knowing before changing it:
 *
 * 1. There is no writable Playwright browser cache here, so `playwright
 *    install` is not an option. Replit ships a matching Chromium in the Nix
 *    store and exposes it as REPLIT_PLAYWRIGHT_CHROMIUM_EXECUTABLE. The
 *    @playwright/test version in package.json stays on the 1.55 line that
 *    Chromium build belongs to (1.55.1 is the security fix of that line).
 *
 * 2. vite.config.ts throws unless PORT and BASE_PATH are set, so the web
 *    server block has to supply both. Tests run against a production build
 *    served by `vite preview` rather than the dev server: it is what actually
 *    ships, and it keeps the dev banner and HMR client out of the console so
 *    the "no console errors" assertion means something.
 */

const PORT = Number(process.env.E2E_PORT ?? 4173);
const BASE_URL = `http://127.0.0.1:${PORT}`;

const chromiumPath = process.env.REPLIT_PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: './e2e',
  // The page draws on every frame, so many browsers side by side starve each other. Two is the most that helps.
  workers: 2,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  timeout: 45_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: {
      ...(chromiumPath ? { executablePath: chromiumPath } : {}),
      // The container has no user namespace for the sandbox, and /dev/shm is
      // small enough that Chromium will crash on it without this.
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
    },
  },

  // Both projects are Chromium; only the viewport differs. The layout changes
  // substantially below the `sm` breakpoint, so the narrow pass is the one
  // that catches mobile regressions.
  projects: [
    {
      name: 'desktop',
      use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'mobile',
      use: {
        browserName: 'chromium',
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],

  webServer: {
    command: 'pnpm run build && pnpm run serve',
    url: `${BASE_URL}/`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      PORT: String(PORT),
      BASE_PATH: '/',
      NODE_ENV: 'production',
    },
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
