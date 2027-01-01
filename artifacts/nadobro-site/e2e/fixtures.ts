import type { Page } from '@playwright/test';

export const BOT = 'https://t.me/Nadbro_bot';
export const SYMBOLS = 'https://gateway.prod.nado.xyz/v1/query?type=symbols';

/**
 * A stand-in for Nado's public list of markets, so the suite tests the page and not the network.
 * Besides the open ones it holds what the page must not count: the vault's token, and markets that are closed, being removed or not open yet.
 */
export async function stubNado(page: Page, mode: 'ok' | 'offline' | 'malformed' | 'error' | 'empty' = 'ok', count = { perps: 74, spots: 12 }): Promise<void> {
  const rows = [
    ...Array.from({ length: count.perps }, (_, i) => ({ symbol: `S${i}-PERP`, type: 'perp', trading_status: 'live' })),
    ...Array.from({ length: count.spots }, (_, i) => ({ symbol: `S${i}`, type: 'spot', trading_status: 'live' })),
    { symbol: 'NLP', type: 'spot', trading_status: 'live' },
    ...['not_tradable', 'reduce_only', 'soft_reduce_only', 'post_only'].flatMap((trading_status) => [
      { symbol: `${trading_status}-PERP`, type: 'perp', trading_status },
      { symbol: trading_status, type: 'spot', trading_status },
    ]),
  ];
  const symbols = Object.fromEntries((mode === 'empty' ? [] : rows).map((row) => [row.symbol, row]));
  await page.route((url) => url.href === SYMBOLS, (route) =>
    mode === 'offline'
      ? route.abort('failed')
      : route.fulfill({
          status: mode === 'error' ? 503 : 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: mode === 'malformed' ? '<html>' : JSON.stringify({ status: 'success', data: { symbols } }),
        }));
}

/** Starts recording anything the page reports as broken. Call before `goto`. */
export function problems(page: Page): string[] {
  const list: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') list.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => list.push(`error: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) list.push(`${r.status()}: ${r.url()}`); });
  return list;
}

/** Walks the page the way a visitor does, and gives every scene a moment on screen. */
export async function walk(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.7) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await wait(60);
    }
    await wait(300);
  });
}

/**
 * Scrolls down the page and returns the lines that could not be read at any moment on the way, each with the reason.
 * A line counts as read once all of it is on the screen, not faded out, and with nothing on top of it.
 * Left out: the rows of markets, which run past by themselves, words that are only there for screen readers, the row of bot names, which slides on a phone, and the text of the bots that are not chosen.
 * The loop is on this side, so it also works with JavaScript off in the page.
 */
export async function unread(page: Page, pause = 60): Promise<string[]> {
  const { height } = page.viewportSize()!;
  const left = await page.evaluateHandle(() => {
    const own = (el: Element) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
    const lines = new Map<Element, string>();
    for (const el of document.querySelectorAll('main *, footer *')) {
      if (own(el) && el.checkVisibility({ visibilityProperty: true }) && !el.closest('[aria-hidden="true"], .hush, .rows, .bots__list, svg') && getComputedStyle(el).clipPath !== 'inset(50%)') lines.set(el, 'never whole on the screen');
    }
    return lines;
  });
  const end = await page.evaluate(() => document.documentElement.scrollHeight);
  const look = async () => {
    if (pause) await page.waitForTimeout(pause);
    await left.evaluate((lines) => {
      const width = document.documentElement.clientWidth;
      for (const el of lines.keys()) {
        const box = el.getBoundingClientRect();
        if (!box.width || box.top < 0 || box.bottom > innerHeight) continue;
        let alpha = 1;
        for (let e: Element | null = el; e; e = e.parentElement) alpha *= Number(getComputedStyle(e).opacity);
        // words that let the pointer through are still words: make them count for this one look
        const { style } = el as HTMLElement;
        const through = getComputedStyle(el).pointerEvents === 'none';
        if (through) style.pointerEvents = 'auto';
        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        if (through) style.removeProperty('pointer-events');
        if (box.left < -1 || box.right > width + 1) lines.set(el, 'cut off at the side');
        else if (getComputedStyle(el).visibility !== 'visible' || alpha < 0.9) lines.set(el, 'faded out');
        else if (!top || !(el.contains(top) || top.contains(el))) lines.set(el, 'covered');
        else lines.delete(el);
      }
    });
  };
  for (let y = 0; y < end; y += height * 0.1) {
    // on a narrow screen the phones are a row that the visitor slides, so while it is in view it is read at every place where it stops
    const stops = await page.evaluate((y) => {
      window.scrollTo({ top: y, behavior: 'instant' });
      const row = document.querySelector('.phones')!;
      const box = row.getBoundingClientRect();
      if (row.scrollWidth <= row.clientWidth + 1 || box.bottom < 0 || box.top > innerHeight) return [];
      const at = [...row.children].map((phone) => (phone as HTMLElement).offsetLeft);
      return at.map((left) => left - at[0]!);
    }, y);
    for (const stop of stops) {
      await page.evaluate((stop) => document.querySelector('.phones')!.scrollTo({ left: stop, behavior: 'instant' }), stop);
      await look();
    }
    if (!stops.length) await look();
  }
  return left.evaluate((lines) => [...lines].map(([el, why]) => `"${el.textContent!.replace(/\s+/g, ' ').trim().slice(0, 60)}" is ${why}`));
}

/** Tries to push the page sideways at every screenful, and returns how far it went. 0 is right. */
export async function sideways(page: Page): Promise<number> {
  const size = page.viewportSize()!;
  const [height, laid] = await page.evaluate(() => [document.documentElement.scrollHeight, innerWidth]);
  // a phone lays a page out wider than its screen when something sticks out, and the visitor can then drag it sideways
  let most = laid! - size.width;
  for (let y = 0; y < height!; y += size.height) {
    most = Math.max(most, await page.evaluate((y) => {
      window.scrollTo(0, y);
      window.scrollBy(600, 0);
      const x = window.scrollX;
      window.scrollTo(0, y);
      return x;
    }, y));
  }
  return most;
}

/**
 * What has words in it and reaches past the right or left edge of the page. The page clips its own sides, so such a part does not make it scroll:
 * it is cut off without a sign. What a section clips on purpose, such as the rows of markets, does not count, and neither do photos, which may run off the side.
 */
export async function cutOff(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const clipped = (el: Element) => {
      for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).overflowX !== 'visible') return true;
      return false;
    };
    return [...document.querySelectorAll('main *, footer *')]
      .filter((el) => el.textContent!.trim() && el.checkVisibility() && !clipped(el))
      .map((el) => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 1 && (box.right > width + 1 || box.left < -1))
      .map(({ el, box }) => `${el.tagName.toLowerCase()} "${el.textContent!.trim().slice(0, 30)}" from ${Math.round(box.left)} to ${Math.round(box.right)} of ${width}`);
  });
}
