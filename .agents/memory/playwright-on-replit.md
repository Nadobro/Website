---
name: Playwright e2e on Replit
description: Environment constraints and page-specific traps when writing browser tests for a Vite site in this workspace.
---

# Playwright e2e on Replit

## Chromium comes from the Nix store
There is no writable browser cache, so `playwright install` is not an option.
`REPLIT_PLAYWRIGHT_CHROMIUM_EXECUTABLE` points at a prebuilt Chromium; pass it as
`launchOptions.executablePath` together with `--no-sandbox --disable-dev-shm-usage`.

**Why:** that binary belongs to exactly one Playwright release, so bumping the test
package without a matching binary fails with a revision mismatch.

**How to apply:** pin the `@playwright/test` dependency to the release the binary came from.

## Test the preview build, not the dev server
**Why:** the Replit dev-banner and cartographer plugins inject console output, which makes
any "no console errors" assertion meaningless. A production build served by `vite preview`
has none of it, and it is also what actually ships.

**How to apply:** artifact vite configs throw unless `PORT` and `BASE_PATH` are set, so the
Playwright `webServer` block has to supply both, plus `NODE_ENV=production`.

## scroll-behavior: smooth silently breaks programmatic scrolling
Smooth scrolling makes `window.scrollTo` asynchronous. A loop that steps by a fixed amount
and pauses ~100ms races far ahead of the real position: it believes it reached the bottom
while `window.scrollY` is not yet half way, so whole sections are never shown and their
reveals look permanently stuck.

**Why:** the failure presents as "the animation is broken in section X", which sends you
into the component instead of the harness. Measure `window.scrollY` before believing it.

**How to apply:** in-test, set `scroll-behavior: auto` with `important` on
`documentElement`, and drive the walk off the real `window.scrollY`, stopping when a step
no longer moves it, rather than off a counter.

## Detecting a stuck Framer Motion reveal
Check the **inline** `opacity` style, never the computed value.

**Why:** Framer Motion writes inline styles, while Tailwind opacity utilities come from a
class. Computed opacity therefore reports decorative translucent elements as stuck.
Playwright's `toBeVisible()` is no help either: it does not treat `opacity: 0` as invisible.

**How to apply:** query `[style*="opacity"]` within the section and poll until none sit
below ~1. Report the offending element's testid, offset and text, not just a count, or the
failure is undiagnosable.

## Scrolling a section into view is not enough
Sections taller than the viewport keep their lower reveals outside the `whileInView`
trigger margin, so a test that jumps from section to section reports them as stuck. Walk
the whole document in viewport-sized steps instead.
