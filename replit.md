# Nadobro

Marketing site (and mobile shell) for **Nadobro** — a Telegram-native trading terminal for perpetual futures on Nado DEX, a CLOB perp venue on Ink L2.

## Run & Operate

- `pnpm --filter @workspace/nadobro-site run dev` — the marketing site
- `pnpm --filter @workspace/nadobro-mobile run dev` — the Expo mobile app
- `pnpm --filter @workspace/api-server run dev` — API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

Restart a workflow after changing code, packages, or run commands. Only the main agent can restart workflows.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Site: one page of plain HTML and TypeScript, built by Vite. No framework and no runtime dependencies.
- API: Express 5; DB: PostgreSQL + Drizzle; Validation: Zod (`zod/v4`)

## Where things live

- `artifacts/nadobro-site/index.html`: the page, every word of it, in order. It reads without JavaScript.
- `artifacts/nadobro-site/STORY.md`: what each section is for, where each picture comes from, and the source of every claim.
- `artifacts/nadobro-site/src/site.css`: all styles. Every colour is named at the top, once for the dark theme and once for the light one. The two typefaces are self-hosted in `src/fonts/`.
- `artifacts/nadobro-site/src/main.ts`: the film, the rows of markets, the rolling number, the tabs, the theme and the last words.
- `artifacts/nadobro-site/src/motion.ts`: one clock for everything that moves by itself, and the pause button that stops it.
- `artifacts/nadobro-site/src/sim.ts`, `draw.ts`: the six bots on a made-up price, and how they are drawn.
- `artifacts/nadobro-site/src/glass.ts`, `haptic.ts`: the liquid glass (the button on the film, "See what it does" and the vault figures) and the ticks in the hand.
- `artifacts/nadobro-site/public/boot.js`: sets the saved theme before the page is drawn.

## Product facts — source of truth

Product claims on the site come from the app's code, <https://github.com/Nadobro/Nadobro_bot>. The docs at <https://nadobro.gitbook.io/docs> are behind the app (owner, December 2026), so they are not a source. Every claim on the page and the file it comes from is listed in `artifacts/nadobro-site/STORY.md`.

**Do not invent, extrapolate, or round any product fact** — no numbers, fees, limits, capabilities, or product names that aren't in the code. This site describes a financial product.

Facts the docs get wrong or ambiguous, resolved by the owner:

- **Leverage** — up to 50x on BTC and ETH; every other asset has its own cap (SOL 40x, HYPE 10x). The docs contradict themselves here (Placing Trades says 50x, the FAQ says 40x). Never state a blanket "50x" for all assets.
- **Nado Vault ≠ custody.** The Vault is NLP, the Nado Liquidity Provider vault. How Nadobro gets to trade is a separate feature called Linked Signer (1-Click Trading in Nado). An earlier version of the site conflated the two.
- **Custody.** Say that Nadobro never asks for the wallet's private key or recovery phrase, that it uses a separate key switched on in Nado, and that our server keeps that key encrypted until `/revoke`. Do not write "cannot withdraw", "non-custodial" or "your keys never leave your device": the app's code does not support them.
- **Volume Bot is taker-only and spot-only.** The owner switched it off `post_only` maker orders; every order is now sent as a taker, which fills immediately and suits people who want spot volume quickly and in quantity. Any copy describing it as a maker-volume strategy is stale. (1 January 2027: the code now has more than one way to place its orders, so the site says nothing about takers.)
- **Nadobro trades every market Nado lists**, both perps and spot. Confirmed by the owner on 31 July 2026.
- **Brand casing.** The site writes **Nadobro**, the way the bot writes its own name. Caps appear only in the logo lockup, which is artwork rather than text.
- **External handles do not follow the brand casing and must never be "corrected".** The Telegram bot is `t.me/Nadbro_bot` (no `o` after `Nad`); the Telegram community group is a different handle, `t.me/Nadobro1`, and the two must never be normalized to each other. X is `x.com/Nadobro_`, GitHub is `github.com/Nadobro`. The brand sheet prints `t.me/NadoBroBot`, which is wrong. Confirmed by the owner on 31 July 2026.
- **Links to the DEX carry the owner's join code**: `https://app.nado.xyz?join=fzposwx`. This is a join link, not a paid referral, so it stays consistent with the no-referral-rewards rule below.
- **NLP is not tradable.** Nado’s assets feed returns it with `market_type: "spot"`, but it is the Nado LP vault token, not a market. It has to be excluded by name wherever spot products are listed or counted.
- **Listed is not open.** Nado also lists markets that are closed, being removed or not open yet. The page counts the ones `query?type=symbols` marks `live`.

Not live — must not appear on the site:

- **Bro Mode** (AI autonomous trading) — not available.
- **Referral rewards / commissions** — referral codes exist but pay nothing, so referrals stay off the site entirely.

## Architecture decisions

- The colours, the two typefaces (Syne and JetBrains Mono), the pills and the card corners are measured from <https://nadobro.replit.app/>. The layout and rhythm follow <https://koto.trade/> (owner, January 2027). Nothing of koto's words, code or pictures is used.
- One page, and each fact is said once. A new fact replaces something or goes where its subject already is.
- Dark is the first theme. The button in the header switches to light, and the choice is kept under `nadobro-theme`, the same name the old site used.
- Cyan `#00eeff` is too pale to read on white, so words and lines in the light theme use a darker cyan of the same hue (`--cyan-text`).
- Syne's normal figures are old-style: `USDT0` reads as `USDTo`. The page turns on the full-height ones with `font-variant-numeric: lining-nums`.
- Liquid glass: Chromium bends the picture behind the glass with an SVG filter made for each element's size. Safari and Firefox cannot do that to a backdrop and get blur, tint and a light edge instead. Phones get the same simpler glass. The light on the edge follows the pointer, and on a phone it turns with the scroll.
- Haptics: `navigator.vibrate` on Android, a hidden switch on iPhones, nothing on computers. It can be felt only on a real phone.
- The row of markets is moved by the script, because Safari on the iPhone leaves the far parts of a row that wide empty when CSS moves it. The browser tests run in Chrome and cannot see this. After changing it, look at the page in the iOS Simulator.
- Two quieter versions of the same page: **reduced motion** and **no JavaScript**. Both show every word and picture.
- The production build adds a Content-Security-Policy that allows only our own files and Nado's public list of markets.

## User preferences

- Product facts must be verified against the docs and repo before going on the page. Ask rather than assume.
- The brand lockup is the supplied artwork end to end: the **NB monogram** (`src/assets/nadobro-mark.png`) beside the **wordmark** (`src/assets/nadobro-wordmark-light.png` and `-dark.png`). The page uses smaller copies of them: `mark.webp`, `wordmark-light.webp` (for the light theme) and `wordmark-dark.webp` (white, for the dark theme). Keep the PNGs, they are the originals. The wordmark is drawn art, not type. Green accent marks sit inside the A, O and R, so no font reproduces it and none should be substituted for it. Two colour variants exist: navy on light backgrounds, white on dark ones. Never tint or recolour either raster, and re-cut from the supplied artwork rather than redrawing if a new size is needed.
- The strategies (market making, delta neutral, copy trading, volume bot) are the differentiator and should always get the most prominent treatment on the page.
- The owner can supply real product screenshots on request. Ask for them **one at a time** so they don't get mixed up.
- **No em dashes** anywhere in user-facing copy. Use a period, comma, colon or parentheses instead.
- Keep the writing plain and human. Avoid stacked jargon ("Nado-native, inventory-aware maker engine") and marketing-deck phrasing ("institutional-grade", "natural-language execution"). Say what the thing does the way a person would say it out loud.

## Gotchas

- In `index.html`, write file paths with a leading slash (`/src/assets/mark.webp`). Vite puts the base path in front.
- The browser tests run two at a time on purpose. The page draws on every frame, so more browsers side by side starve each other.
- The wordmark art is 839 px wide at most. Shown wider than about 420 px it turns rough on sharp screens.
- Chromium drops a radial gradient whose size mixes px and % in `min()`, without an error. Limit the width of the element instead.
- A new host in a `fetch` also has to go into the Content-Security-Policy in `vite.config.ts`, or it works in development and fails in production.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
