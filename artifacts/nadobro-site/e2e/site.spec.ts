import { expect, test, type Page } from '@playwright/test';
import { BOT, cutOff, problems, sideways, stubNado, unread, walk } from './fixtures';

test.beforeEach(async ({ page }) => { await stubNado(page); });

/** Waits until the page has stopped being scrolled. */
const settled = (page: Page) => page.evaluate(() => new Promise<void>((done) => {
  let last = -1;
  const look = () => { if (scrollY === last) done(); else { last = scrollY; setTimeout(look, 120); } };
  look();
}));

test.describe('the page', () => {
  test('scrolls from top to bottom without an error', async ({ page }) => {
    const list = problems(page);
    await page.goto('/');
    await walk(page);
    expect(list).toEqual([]);
  });

  for (const width of [1920, 1440, 1024, 900, 768, 390, 320]) {
    test(`nothing scrolls sideways or is cut off at ${width} px wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/');
      expect(await cutOff(page)).toEqual([]);
      expect(await sideways(page)).toBe(0);
      // the headline is three lines that fit their own column
      const [column, lines] = await page.evaluate(() => [
        document.querySelector('.hero__text')!.getBoundingClientRect().right,
        [...document.querySelectorAll('h1 span')].map((el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().right; }),
      ] as const);
      expect(lines).toHaveLength(3);
      for (const right of lines) expect(right).toBeLessThanOrEqual(column + 1);
    });
  }

  test('the first screen can be read within 0.8 seconds', async ({ page }) => {
    await page.goto('/');
    // the opening is put at 0.8 s by hand, so a slow computer gives the same answer as a fast one
    const faint = await page.evaluate(() => {
      const hero = document.querySelector<HTMLElement>('.hero')!;
      // it may be over by the time the page has loaded, so it is played once more
      document.documentElement.classList.remove('js');
      void hero.offsetWidth;
      document.documentElement.classList.add('js');
      const opening = hero.getAnimations({ subtree: true }).filter((a) => a.effect!.getComputedTiming().iterations !== Infinity);
      for (const a of opening) { a.pause(); a.currentTime = 800; }
      const clear = (el: Element | null): number => (el ? Number(getComputedStyle(el).opacity) * clear(el.parentElement) : 1);
      const words = [...hero.querySelectorAll('h1 span, .lede, .ctas a, .film')];
      const list = words.filter((el) => clear(el) < 0.9).map((el) => `${el.className || el.tagName}: ${clear(el).toFixed(2)}`);
      return { list, words: words.length, opening: opening.length };
    });
    expect(faint.words).toBe(7);
    expect(faint.opening).toBeGreaterThan(5);
    expect(faint.list).toEqual([]);
  });

  test('every line can be read on the way down', async ({ page }) => {
    await page.goto('/');
    // the opening has a test of its own, above
    await page.evaluate(() => Promise.all(document.querySelector('.hero')!.getAnimations({ subtree: true }).filter((a) => a.effect!.getComputedTiming().iterations !== Infinity).map((a) => a.finished)));
    expect(await unread(page)).toEqual([]);
  });

  test('every link to Telegram opens the real bot', async ({ page }) => {
    await page.goto('/');
    const links = await page.locator('a').evaluateAll((all) =>
      all.filter((a) => /telegram|t\.me|tg:|open bot/i.test(`${a.getAttribute('href')} ${a.textContent}`)).map((a) => a.getAttribute('href')));
    expect(links.length).toBe(3);
    expect([...new Set(links)]).toEqual([BOT]);
  });

  test('links that leave the site', async ({ page }) => {
    await page.goto('/');
    const out = await page.locator('a').evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute('href')!).filter((href) => !href.startsWith('#')))].sort());
    expect(out).toEqual([
      'https://app.nado.xyz?join=fzposwx',
      'https://github.com/Nadobro',
      'https://nadobro.gitbook.io/docs',
      'https://nadobro.gitbook.io/docs/support/terms-of-service',
      BOT,
      'https://x.com/Nadobro_',
      'mailto:jerry@nadobro.org',
    ].sort());
  });

  test('makes no promise that is not true, and says nothing twice', async ({ page }) => {
    await page.goto('/');
    const said = await page.evaluate(() => {
      const attributes = [...document.querySelectorAll('*')].flatMap((el) => ['alt', 'aria-label', 'content', 'title'].map((name) => el.getAttribute(name) ?? ''));
      return [document.title, document.body.textContent, ...attributes].join(' \n ').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\s\u00a0]+/g, ' ');
    });
    expect(said).toContain('telegram');
    for (const phrase of ['cannot withdraw', 'trade-only', 'non-custodial', 'never leave your device', 'bro mode', 'referral', '\u2014']) expect(said.includes(phrase), `the page says "${phrase}"`).toBe(false);
    const sentences = await page.evaluate(() => [...document.querySelectorAll('main p:not(.hush), footer p')].flatMap((p) => p.textContent!.replace(/\s+/g, ' ').split(/(?<=[.?!])\s+/)).filter((s) => s.split(' ').length > 3));
    expect(sentences.length).toBeGreaterThan(20);
    expect(sentences.filter((s, i) => sentences.indexOf(s) !== i)).toEqual([]);
  });

  test('the header takes you to each section', async ({ page, isMobile }) => {
    await page.goto('/');
    const nav = page.locator('.nav');
    // a phone has the page and the bot, and no row of links
    await expect(nav).toBeVisible({ visible: !isMobile });
    const wanted = await nav.locator('a').evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
    expect(wanted).toEqual(['#features', '#strategies', '#vault', '#security', '#start']);
    for (const hash of wanted) {
      if (isMobile) await page.evaluate((h) => { location.hash = h; }, hash);
      else await nav.locator(`a[href="${hash}"]`).click();
      // a busy computer can hold a smooth scroll still for a moment, so this waits for the place and not for the stillness
      await expect.poll(() => page.locator(hash).evaluate((el) => Math.abs(el.getBoundingClientRect().top - 64)), hash).toBeLessThan(6);
      await settled(page);
      expect(await page.locator(hash).evaluate((el) => Math.abs(el.getBoundingClientRect().top - 64)), hash).toBeLessThan(6);
    }
    await page.getByRole('link', { name: 'Nadobro, top of the page' }).click();
    await settled(page);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test('every picture has loaded, says what it shows, and the cards are whole', async ({ page, baseURL }) => {
    await page.goto('/');
    await walk(page);
    // on a phone the screenshots and the cards are rows to swipe, and each picture loads when it is near
    for (const name of ['.phones', '.runs__row']) {
      await page.locator(name).evaluate(async (row) => {
        row.scrollIntoView({ block: 'center', behavior: 'instant' });
        for (let x = 0; x <= row.scrollWidth; x += 150) { row.scrollTo({ left: x, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); }
      });
    }
    const images = page.locator('img');
    expect(await images.evaluateAll((all) => all.filter((i) => !i.hasAttribute('alt')).map((i) => (i as HTMLImageElement).src))).toEqual([]);
    await expect.poll(() => images.evaluateAll((all) =>
      all.filter((i) => i.checkVisibility() && !((i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth)).map((i) => (i as HTMLImageElement).src))).toEqual([]);
    const cards = await page.locator('.runs__row img').evaluateAll((all) => all.map((i) => {
      const { naturalWidth, naturalHeight, width, height } = i as HTMLImageElement;
      return Math.abs(width / height - naturalWidth / naturalHeight);
    }));
    expect(cards).toHaveLength(3);
    for (const off of cards) expect(off).toBeLessThan(0.02);

    const files = await page.evaluate(() => [
      ...[...document.querySelectorAll('link[rel*=icon]')].map((l) => (l as HTMLLinkElement).href),
      document.querySelector('meta[property="og:image"]')!.getAttribute('content')!,
    ].map((url) => new URL(url).pathname));
    for (const file of files) {
      const answer = await page.request.head(new URL(file, baseURL).href);
      expect(answer.ok() && /^image\//.test(answer.headers()['content-type'] ?? ''), file).toBe(true);
    }
  });
});

test.describe('numbers', () => {
  test('counts the markets that are open on Nado, and not the closed ones or the vault token', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#count')).toHaveText('74 futures and 12 spot markets are open on Nado right now.');
  });

  test('the count follows the data', async ({ page }) => {
    await page.unrouteAll();
    await stubNado(page, 'ok', { perps: 91, spots: 17 });
    await page.goto('/');
    await expect(page.locator('#count')).toHaveText('91 futures and 17 spot markets are open on Nado right now.');
  });

  for (const mode of ['offline', 'malformed', 'error', 'empty'] as const) {
    test(`gives no number when Nado's answer is: ${mode}`, async ({ page }) => {
      await page.unrouteAll();
      await stubNado(page, mode);
      const broken: string[] = [];
      page.on('pageerror', (e) => broken.push(e.message));
      await page.goto('/');
      await page.waitForTimeout(500);
      await expect(page.locator('#count')).toHaveText('Futures and spot on Nado.');
      expect(broken).toEqual([]);
    });
  }

  test('the big number rolls to the right figure', async ({ page }) => {
    await page.goto('/');
    await page.locator('#volume').scrollIntoViewIfNeeded();
    /** The digits that can be seen through their windows. */
    const seen = () => page.locator('#volume').evaluate((el) => [...el.querySelectorAll('.digit')].map((digit) => {
      const box = digit.getBoundingClientRect();
      const middle = box.top + box.height / 2;
      return [...digit.querySelectorAll('i span')].find((face) => { const f = face.getBoundingClientRect(); return f.top <= middle && f.bottom > middle; })?.textContent;
    }).join(''));
    await expect.poll(seen).toBe('3000000');
    await expect(page.locator('#volume .hush')).toHaveText('$3,000,000+');
  });
});

/** What the film is doing. */
const film = (page: Page) => page.locator('video').evaluate((el) => {
  const v = el as HTMLVideoElement;
  return { playing: !v.paused && !v.ended && v.readyState > 2, silent: v.muted, loop: v.loop, controls: v.controls, at: v.currentTime, file: v.currentSrc.split('/').pop() };
});

test.describe('the film', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // some Chromium builds come without this video format, and then there is nothing to play
    test.skip(await page.evaluate(() => !document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"')), 'this browser cannot play the film');
  });

  test('starts by itself without sound, and only while it can be seen', async ({ page }) => {
    await expect.poll(async () => (await film(page)).playing, { timeout: 15_000 }).toBe(true);
    expect(await film(page)).toMatchObject({ silent: true, loop: true, controls: false, file: 'bro-chat-720.mp4' });
    await expect(page.locator('.film__still')).toBeHidden();
    await page.locator('#strategies').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await expect.poll(async () => (await film(page)).playing).toBe(false);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(async () => (await film(page)).playing).toBe(true);
  });

  test('the button starts it again with sound and hands it over', async ({ page, isMobile }) => {
    await expect.poll(async () => (await film(page)).at, { timeout: 15_000 }).toBeGreaterThan(1.5);
    // where the film is when its sound comes on, noted in the page itself, so a slow computer gives the same answer
    await page.locator('video').evaluate((v) => v.addEventListener('volumechange', () => { (v as HTMLElement).dataset.from = String((v as HTMLVideoElement).currentTime); }, { once: true }));
    await page.getByRole('button', { name: 'Watch with sound' }).click();
    await expect.poll(async () => (await film(page)).playing).toBe(true);
    expect(await film(page)).toMatchObject({ silent: false, loop: false, controls: true, file: isMobile ? 'bro-chat-720.mp4' : 'bro-chat-1080.mp4' });
    expect(Number(await page.locator('video').getAttribute('data-from'))).toBeLessThan(0.5);
    await expect(page.locator('#watch')).toBeHidden();
    await expect(page.locator('video')).toBeFocused();
    // nobody wants a voice from a part of the page they have left, and it does not start again by itself
    await page.locator('#strategies').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await expect.poll(async () => (await film(page)).playing).toBe(false);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(600);
    expect((await film(page)).playing).toBe(false);
  });

  test('has captions for every spoken line', async ({ page }) => {
    const cues = await page.locator('video').evaluate(async (el) => {
      const { track } = el.querySelector('track')!;
      track.mode = 'hidden';
      for (let i = 0; i < 50 && !track.cues?.length; i++) await new Promise((r) => setTimeout(r, 100));
      return [...track.cues!].map((cue) => ({ from: cue.startTime, to: cue.endTime, words: (cue as VTTCue).text }));
    });
    expect(cues).toHaveLength(32);
    expect(cues[0]!.words).toBe('What if the most powerful trading terminal');
    for (const [i, cue] of cues.entries()) {
      expect(cue.to).toBeGreaterThan(cue.from);
      if (i) expect(cue.from).toBeGreaterThanOrEqual(cues[i - 1]!.to);
    }
  });
});

test('when the film cannot be read, its picture stays and there is no dead button', async ({ page }) => {
  await page.route('**/*.mp4', (route) => route.abort('failed'));
  await page.goto('/');
  await expect(page.locator('#watch')).toBeHidden({ timeout: 15_000 });
  await expect(page.locator('.film__still')).toBeVisible();
});

test('every market in the rows has its own logo and its own name', async ({ page }) => {
  await page.goto('/');
  const shown = () => page.locator('.rows li:not([aria-hidden])').evaluateAll((all) => all.map((li) => {
    const img = li.querySelector('img')!;
    return { name: li.textContent!.trim(), file: img.currentSrc.split('/').pop()!, there: img.complete && img.naturalWidth > 0 };
  }));
  await expect.poll(async () => (await shown()).filter((m) => !m.there)).toEqual([]);
  const list = await shown();
  expect(list).toHaveLength(44);
  expect(new Set(list.map((m) => m.name)).size).toBe(44);
  expect(new Set(list.map((m) => m.file)).size).toBe(44);
});

test.describe('the three screens of the bot', () => {
  test('are real screenshots, each with its words for those who cannot see it', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.phones h3')).toHaveText(['Copy Trading', 'Portfolio', 'Alerts']);
    await expect(page.locator('#features .head p')).toContainText('Testnet');
    const pictures = page.locator('.phones .phone img');
    await expect(pictures).toHaveCount(3);
    for (const [i, name] of ['copy-trading', 'portfolio', 'alerts'].entries()) {
      const picture = pictures.nth(i);
      await picture.scrollIntoViewIfNeeded();
      await expect.poll(() => picture.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBe(1206);
      expect(await picture.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain(name);
      await expect(picture).toHaveAttribute('alt', /Testnet.{40,}/);
    }
  });

  test('stand side by side, or in a row that slides to the last one', async ({ page }) => {
    await page.goto('/');
    const row = page.locator('.phones');
    const last = page.locator('.phones .phone').last();
    await row.scrollIntoViewIfNeeded();
    const inside = () => last.evaluate((el) => { const box = el.getBoundingClientRect(); return box.left >= 0 && box.right <= document.documentElement.clientWidth; });
    if (page.viewportSize()!.width > 940) return void expect(await inside()).toBe(true);
    expect(await inside()).toBe(false);
    // at every width a part of the next phone shows that there is more
    const size = page.viewportSize()!;
    for (const width of [320, 360, 390, 430, 480, 540, 599, 600, 640, 702, 717, 768, 820, 940]) {
      await page.setViewportSize({ width, height: size.height });
      await page.waitForTimeout(200);
      const part = await page.locator('.phones .phone').evaluateAll((all) => all.map((el) => { const box = el.getBoundingClientRect(); return Math.round(Math.min(box.right, innerWidth) - box.left) / box.width; }).find((seen) => seen < 0.99));
      expect(part, `${width} px wide`).toBeGreaterThan(0.03);
    }
    await page.setViewportSize(size);
    await row.focus();
    await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }));
    await expect.poll(inside).toBe(true);
  });
});

test('the links at the bottom are icons with a name', async ({ page }) => {
  await page.goto('/');
  const links = page.getByRole('navigation', { name: 'Links' }).getByRole('link');
  for (const name of ['Nadobro on X', 'Nadobro on GitHub', 'Email jerry@nadobro.org', 'Docs', 'Terms of service']) await expect(page.getByRole('navigation', { name: 'Links' }).getByRole('link', { name, exact: true })).toBeVisible();
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) {
    await expect(link.locator('svg')).toBeVisible();
    const box = (await link.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
});

test.describe('the six bots', () => {
  const tab = (page: Page, name: string) => page.getByRole('tab', { name });

  test('a press shows that bot, and the choice stays', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tabs').scrollIntoViewIfNeeded();
    for (const [name, words] of [['Reverse Grid', 'one trailing stop'], ['Delta Neutral', 'shorts the same amount'], ['Volume Bot', 'You pay the fees each time']] as const) {
      await tab(page, name).click();
      await expect(tab(page, name)).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('tab', { selected: true })).toHaveCount(1);
      await expect(page.getByRole('tabpanel')).toHaveCount(1);
      await expect(page.getByRole('tabpanel')).toContainText(words);
    }
    await page.waitForTimeout(10_000);
    await expect(tab(page, 'Volume Bot')).toHaveAttribute('aria-selected', 'true');
  });

  test('moves on by itself until somebody chooses', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tabs').scrollIntoViewIfNeeded();
    await expect(tab(page, 'Reverse Grid')).toHaveAttribute('aria-selected', 'true', { timeout: 20_000 });
  });

  test('follows the arrow keys', async ({ page }) => {
    await page.goto('/');
    await tab(page, 'Grid').first().focus();
    await page.keyboard.press('ArrowUp');
    await expect(tab(page, 'Volume Bot')).toBeFocused();
    await expect(page.getByRole('tabpanel')).toContainText('Buys, waits and sells on spot');
    await page.keyboard.press('Home');
    await expect(page.locator('#t-grid')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(tab(page, 'Reverse Grid')).toBeFocused();
  });
});

test.describe('the theme', () => {
  const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  test('is dark first, and a choice is kept for the next visit', async ({ page }) => {
    await page.goto('/');
    expect(await background(page)).toBe('rgb(16, 19, 24)');
    await page.getByRole('button', { name: 'Switch to the light theme' }).click();
    await expect.poll(() => background(page)).toBe('rgb(250, 250, 250)');
    await page.reload();
    expect(await background(page)).toBe('rgb(250, 250, 250)');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#fafafa');
    await page.getByRole('button', { name: 'Switch to the dark theme' }).click();
    await expect.poll(() => background(page)).toBe('rgb(16, 19, 24)');
  });
});

test('the drawings have their colours even when the styles arrive after the script', async ({ page }) => {
  // Safari on the iPhone does this by itself; here the stylesheet is taken out and put back late
  await page.route('**/*.css', async (route) => { await new Promise((r) => setTimeout(r, 1200)); await route.continue(); });
  await page.route((url) => url.pathname === '/', async (route) => {
    const answer = await route.fetch();
    // a browser that waits for styles before it runs a script does not wait for these
    await route.fulfill({ response: answer, body: (await answer.text()).replace(/<link rel="stylesheet"([^>]*)>/, '<link rel="preload" as="style" onload="this.rel=\'stylesheet\'"$1>').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/i, '') });
  });
  await page.goto('/');
  // the test is only worth something if the styles really came late
  expect(await page.locator('link[onload]').count()).toBe(1);
  for (const canvas of ['#plot']) {
    await page.locator(canvas).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const brightest = () => page.locator(canvas).evaluate((el) => {
      const c = el as HTMLCanvasElement;
      const { data } = c.getContext('2d')!.getImageData(0, 0, c.width || 1, c.height || 1);
      let most = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i + 3]! > 200) most = Math.max(most, data[i + 1]!);
      return most;
    });
    await expect.poll(brightest, canvas).toBeGreaterThan(200);
  }
});

/** Everything that moves by itself: the film, the rows of markets and the drawings. */
const picture = (page: Page) => page.evaluate(() => [
  document.querySelector('video')!.currentTime,
  ...[...document.querySelectorAll('.rows ul')].map((row) => row.getBoundingClientRect().left),
  document.querySelector<HTMLElement>('[aria-selected="true"]')!.style.getPropertyValue('--run'),
  ...[...document.querySelectorAll('canvas')].map((c) => c.toDataURL()),
].join());
const PLACES = ['.hero', '.rows', '#plot'];
const moves = async (page: Page, where: string) => {
  await page.locator(where).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(400);
  const before = await picture(page);
  await page.waitForTimeout(500);
  return (await picture(page)) !== before;
};

test.describe('the pause button', () => {
  test('stops everything, is remembered, and starts it again', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Pause all motion' });
    for (const where of PLACES) expect(await moves(page, where), where).toBe(true);
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    for (const where of PLACES) expect(await moves(page, where), where).toBe(false);
    await page.reload();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    for (const where of PLACES) expect(await moves(page, where), where).toBe(false);
    await button.click();
    for (const where of PLACES) expect(await moves(page, where), where).toBe(true);
  });
});

test.describe('with reduced motion', () => {
  test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: 'reduce' }); });

  test('nothing moves, every line can be read, and the controls still work', async ({ page }) => {
    await page.goto('/');
    for (const where of PLACES) expect(await moves(page, where), where).toBe(false);
    expect(await unread(page, 20)).toEqual([]);
    expect(await film(page)).toMatchObject({ playing: false, at: 0 });
    await page.getByRole('tab', { name: 'Mid Mode' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('Keeps a buy just under the price');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every line can be read, with all six bots, and nothing is cut off', async ({ page }) => {
    await page.goto('/');
    expect(await unread(page, 0)).toEqual([]);
    // the film has its still picture and the browser's own controls
    await expect(page.locator('video')).toHaveAttribute('controls');
    await expect(page.locator('video')).toHaveAttribute('poster', /\.webp$/);
    await expect(page.locator('#watch')).toBeHidden();
    await expect(page.locator('.bots__copy h3')).toHaveText(['Grid', 'Reverse Grid', 'Dynamic Grid', 'Mid Mode', 'Delta Neutral', 'Volume Bot']);
    await expect(page.locator('#volume')).toHaveText('$3,000,000+');
    await expect(page.locator('#theme, #motion')).toHaveCount(2);
    for (const id of ['#theme', '#motion']) await expect(page.locator(id)).toBeHidden();
    expect(await cutOff(page)).toEqual([]);
    expect(await sideways(page)).toBe(0);
  });
});

test.describe('haptics', () => {
  const buzzes = (page: Page) => page.evaluate(() => (window as unknown as { buzzes: unknown[] }).buzzes.length);

  test('a phone ticks when a button is pressed, and a computer does not', async ({ page, isMobile }) => {
    await page.addInitScript(() => {
      const list: unknown[] = [];
      Object.assign(window, { buzzes: list });
      Object.defineProperty(navigator, 'vibrate', { value: (pattern: unknown) => { list.push(pattern); return true; } });
    });
    await page.goto('/');
    const bot = page.getByRole('tab', { name: 'Reverse Grid' });
    if (isMobile) await bot.tap();
    else await bot.click();
    await page.waitForTimeout(200);
    expect(await buzzes(page)).toBe(isMobile ? 1 : 0);
    // plain words are not a button
    await page.locator('.lede').click();
    await page.waitForTimeout(200);
    expect(await buzzes(page)).toBe(isMobile ? 1 : 0);
  });
});

test('a row that is slid by hand ticks once for each card that comes to the front', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'only a phone has rows to slide');
  await page.addInitScript(() => {
    const list: unknown[] = [];
    Object.assign(window, { buzzes: list });
    Object.defineProperty(navigator, 'vibrate', { value: (pattern: unknown) => { list.push(pattern); return true; } });
  });
  await page.goto('/');
  const row = page.locator('.phones');
  await row.scrollIntoViewIfNeeded();
  await page.locator('.phones h3').first().tap();
  const buzzes = () => page.evaluate(() => (window as unknown as { buzzes: unknown[] }).buzzes.length);
  expect(await buzzes()).toBe(0);
  for (const i of [1, 2]) {
    await row.evaluate((el, i) => el.scrollTo({ left: (el.children[i] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: 'instant' }), i);
    await expect.poll(buzzes).toBe(i);
  }
});

test('the glass is there, and the light on its edge turns', async ({ page, isMobile }) => {
  await page.goto('/');
  const glass = page.locator('.glass');
  await expect(glass).toHaveCount(3);
  // a computer bends what is behind the glass, a phone blurs it
  for (const el of await glass.all()) await expect(el).toHaveCSS('backdrop-filter', isMobile ? /blur/ : /url\("?#lens-/);
  const light = () => glass.first().evaluate((el) => getComputedStyle(el).getPropertyValue('--light'));
  const turn = async (n: number) => {
    if (isMobile) await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), n * 200);
    else await page.mouse.move(100 + n * 300, 200 + n * 150);
    await page.waitForTimeout(100);
    return light();
  };
  const first = await turn(1);
  expect(first).toMatch(/deg$/);
  expect(await turn(2)).not.toBe(first);
});

for (const [width, height] of [[844, 390], [667, 375]] as const) {
  test(`on a phone on its side, ${width} by ${height}, the button is on the first screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => Promise.all(document.querySelector('.hero')!.getAnimations({ subtree: true }).map((a) => a.finished)));
    const box = (await page.locator('.hero .ctas .btn').first().boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    expect(await cutOff(page)).toEqual([]);
    expect(await sideways(page)).toBe(0);
  });
}

test('on the smallest phone the logo does not touch the theme button', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const logo = (await page.locator('.logo').boundingBox())!;
  const theme = (await page.locator('#theme').boundingBox())!;
  expect(theme.x - logo.x - logo.width).toBeGreaterThanOrEqual(8);
});

test('the light behind the first and the last screen is there at every size', async ({ page }) => {
  for (const width of [2560, 1440, 768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    // a browser drops a gradient it cannot read, without an error
    for (const glow of ['.hero .glow', '.end .glow', '.bots__panel', '.vault']) await expect(page.locator(glow), `${glow} at ${width} px`).toHaveCSS('background-image', /radial-gradient/);
  }
});

test('AI assistants and search engines get their own files, and llms.txt says what the page says', async ({ page, request }) => {
  const get = async (file: string) => {
    const answer = await request.get(file);
    expect(answer.ok(), file).toBe(true);
    // an address that does not exist gets the home page, so a missing file would look fine
    expect(answer.headers()['content-type'], file).not.toContain('html');
    return answer.text();
  };
  const [llms, robots, sitemap] = [await get('/llms.txt'), await get('/robots.txt'), await get('/sitemap.xml')];
  expect(robots).toContain('Sitemap: https://nadobro.org/sitemap.xml');
  expect(robots).not.toMatch(/^Disallow: *\S/m);
  expect(sitemap).toContain('<loc>https://nadobro.org/</loc>');

  expect(llms).toMatch(/^# Nadobro\n\n> Nadobro is a Telegram trading bot for Nado/);
  expect([...new Set(llms.match(/https:\/\/t\.me\/\w+/g))]).toEqual([BOT]);
  expect(llms).not.toMatch(/non-custodial|trade-only|cannot withdraw|never leave your device|bro mode|referral|\u2014/i);

  await page.goto('/');
  const words = (await page.locator('body').textContent())!.replace(/\s+/g, ' ');
  for (const fact of ['$3,000,000', '2,176', '0.01%', 'p to 50x on Bitcoin and Ethereum', '4 days', 'English, Chinese, French, Arabic, Russian and Korean', 'only to your own wallet', 'the UK|the United Kingdom', 'Singapore']) {
    const [here, there = here] = fact.split('|');
    expect(words, `the page: ${here}`).toContain(here);
    expect(llms, `llms.txt: ${there}`).toContain(there);
  }
  for (const bot of await page.locator('.bots [role="tab"] b, .bots [role="tab"] strong').allTextContents()) expect(llms).toContain(`- ${bot.trim()}:`);
});
