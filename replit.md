# NadoBro

Marketing site (and mobile shell) for **NadoBro** — a Telegram-native trading terminal for perpetual futures on Nado DEX, a CLOB perp venue on Ink L2.

## Run & Operate

- `pnpm --filter @workspace/nadobro-site run dev` — the marketing site
- `pnpm --filter @workspace/nadobro-mobile run dev` — the Expo mobile app
- `pnpm --filter @workspace/api-server run dev` — API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

Restart a workflow after changing code, packages, or run commands. Only the main agent can restart workflows.

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Site: React + Vite, Tailwind v4, Framer Motion, shadcn/ui
- API: Express 5; DB: PostgreSQL + Drizzle; Validation: Zod (`zod/v4`)

## Where things live

- `artifacts/nadobro-site/` — the marketing site. Sections are one component each in `src/components/`, composed in `src/App.tsx`.
- `artifacts/nadobro-site/src/index.css` — the single source of truth for theme tokens (light + dark). The Google Fonts `@import` **must** stay the first line of this file.
- `artifacts/nadobro-site/src/assets/` — imported images (logo). Vite rewrites these URLs for the artifact base path automatically.
- `artifacts/nadobro-site/public/media/` — the demo video and poster. These are **not** import-rewritten.

## Product facts — source of truth

Product claims on the site come from the official docs at <https://nadobro.gitbook.io/docs> (each page is also available as Markdown by appending `.md`, and `llms.txt` is the full index), cross-checked against the bot repo at <https://github.com/jayblitz/Nadobro_bot>.

**Do not invent, extrapolate, or round any product fact** — no numbers, fees, limits, capabilities, or product names that aren't in those two sources. This site describes a financial product.

Facts the docs get wrong or ambiguous, resolved by the owner:

- **Leverage** — up to 50x on BTC and ETH; every other asset has its own cap (SOL 40x, HYPE 10x). The docs contradict themselves here (Placing Trades says 50x, the FAQ says 40x). Never state a blanket "50x" for all assets.
- **Nado Vault ≠ custody.** The Vault is NLP, the Nado Liquidity Provider vault. Self-custody is a separate feature called Linked Signer (1CT). An earlier version of the site conflated the two.
- **Custody is framed by permissions, not key location.** Say that the user's wallet keys stay theirs and that NadoBro cannot deposit or withdraw assets to and from the account. Do not write "your keys never leave your device" — the 1CT signer is generated on device but held encrypted at rest in NadoBro's store, which `/revoke` clears, so that phrasing contradicts the rest of the section.
- **Volume Bot is taker-only and spot-only.** The owner switched it off `post_only` maker orders; every order is now sent as a taker, which fills immediately and suits people who want spot volume quickly and in quantity. Any copy describing it as a maker-volume strategy is stale.
- **NadoBro trades every market Nado lists**, both perps and spot. Confirmed by the owner on 31 July 2026.
- **Brand casing.** The name is written **NadoBro** in prose. It appears in caps only in the logo lockup, and that lockup is artwork rather than text, so the caps come from the image while the accessible name stays `NadoBro`.
- **External handles do not follow the brand casing and must never be "corrected".** The Telegram bot is `t.me/Nadbro_bot` (no `o` after `Nad`); the Telegram community group is a different handle, `t.me/Nadobro1`, and the two must never be normalized to each other. X is `x.com/Nadobro_`, GitHub is `github.com/jayblitz/Nadobro_bot`. The brand sheet prints `t.me/NadoBroBot`, which is wrong. Confirmed by the owner on 31 July 2026.
- **Links to the DEX carry the owner's join code**: `https://app.nado.xyz?join=fzposwx`. This is a join link, not a paid referral, so it stays consistent with the no-referral-rewards rule below.
- **NLP is not tradable.** Nado’s assets feed returns it with `market_type: "spot"`, but it is the Nado LP vault token, not a market. The feed carries no tradability flag, so it has to be excluded by name wherever spot products are listed or counted.

Not live — must not appear on the site:

- **Bro Mode** (AI autonomous trading) — not available.
- **Referral rewards / commissions** — referral codes exist but pay nothing, so referrals stay off the site entirely.

## Architecture decisions

- The hero video ships as **both** MP4 (H.264) and WebM (VP9), MP4 first. Safari/iOS only accepts H.264; the Playwright test browser is a Chromium build with no H.264 decoder, so without the WebM the video is permanently unverifiable in automated tests.
- The video has an explicit `play()` call with a tap-to-play fallback and a one-shot retry on first gesture. Muted autoplay is blocked outright in iOS Low Power Mode; without this the hero silently sits on a poster frame.
- Theme is light/dark via a class on the root, toggled in `ThemeProvider`. Every section must be legible in both.

## User preferences

- Product facts must be verified against the docs and repo before going on the page. Ask rather than assume.
- The features list uses the **emojis from the docs** (⌨️ 🤖 📊 📈 🏦 🔄 🏆 🔐). This is a deliberate exception to the usual "no emojis in UI" rule.
- The brand lockup is the supplied artwork end to end: the **NB monogram** (`src/assets/nadobro-mark.png`) beside the **wordmark** (`src/assets/nadobro-wordmark-light.png` and `-dark.png`). The wordmark is drawn art, not type. Green accent marks sit inside the A, O and R, so no font reproduces it and none should be substituted for it. Two colour variants exist because the artwork is navy while the share cards the bot posts use white; `dark:` classes swap them so the site matches those cards in either theme. Never tint or recolour either raster, and re-cut from the supplied artwork rather than redrawing if a new size is needed.
- The strategies (market making, delta neutral, copy trading, volume bot) are the differentiator and should always get the most prominent treatment on the page.
- The owner can supply real product screenshots on request. Ask for them **one at a time** so they don't get mixed up.
- **No em dashes** anywhere in user-facing copy. Use a period, comma, colon or parentheses instead.
- Keep the writing plain and human. Avoid stacked jargon ("Nado-native, inventory-aware maker engine") and marketing-deck phrasing ("institutional-grade", "natural-language execution"). Say what the thing does the way a person would say it out loud.

## Gotchas

- Files in `public/` must be referenced as `` `${import.meta.env.BASE_URL}media/...` ``, and paths in `index.html` must be relative (`favicon.svg`, not `/favicon.svg`). A leading slash escapes the artifact base path and 404s in the preview.
- Framer Motion: inside a typed `Variants` object, `ease` must be a named string (`'easeOut'`); a cubic-bezier number array fails the typecheck. `AnimatePresence mode="wait"` needs exactly one child.
- `pnpm exec tsc --noEmit` reports pre-existing React 19 type-duplication errors in `src/components/ui/**` (shadcn). Filter those out: `npx tsc --noEmit 2>&1 | grep -E "^src/" | grep -v "^src/components/ui/"` should be empty.
- Screenshotting immediately after scrolling catches `whileInView` reveals mid-fade and looks like a contrast bug. Wait ~2.5s and measure computed opacity before believing it.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
