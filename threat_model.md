# Threat Model

## Project Overview

NadoBro is a marketing site and mobile shell for a Telegram-native perpetual-futures trading terminal on the Nado DEX (Ink L2). The project is a pnpm monorepo with three production-facing components:

- **Marketing site** (`artifacts/nadobro-site/`): static HTML and TypeScript built by Vite, no auth. It reads Nado's public list of markets and nothing else from outside. Its film is served from the same place as the page.
- **Mobile app landing server** (`artifacts/nadobro-mobile/server/serve.js`): Bare Node.js HTTP server that serves Expo Go QR-code landing pages and platform manifests.
- **API server** (`artifacts/api-server/`): Express 5 + PostgreSQL + Drizzle. Currently only exposes `/api/healthz`. No auth yet.

The project is not yet deployed (no active deployment at scan time).

## Assets

- **The bot's identity** — the brand is Nadobro but the handle is `@Nadbro_bot`. Visitors must be able to tell the real bot from a copy.
- **User-facing HTML responses** — the landing page must not be injectable; any XSS erodes trust in a financial product page.
- **Expo manifests** — iOS/Android platform manifests served by the mobile server; tampering could redirect app updates.
- **Application secrets** — no secrets found hardcoded; runtime secrets (DB connection string, etc.) expected from environment variables.
- **Future user and trading data** — the API server schema will likely grow to include wallet addresses, trade history, or account settings, which are high-value targets.

## Trust Boundaries

- **Client → Mobile Landing Server**: Unauthenticated HTTP. All headers including `Host` and `X-Forwarded-*` are attacker-controlled unless a validated reverse proxy sits in front.
- **Client → API Server**: Unauthenticated HTTP. CORS is limited to the origins in `ALLOWED_ORIGINS`; with none set, cross-origin requests are refused. No sensitive data exposed today; boundary will become critical as routes are added.
- **API Server → PostgreSQL**: Server-side only; Drizzle ORM used for queries (parameterized by default).
- **Mobile landing page → External CDN**: it loads `qr-code-styling` from `unpkg.com`, pinned with an integrity hash. The marketing site loads no outside scripts.
- **Marketing site → Nado**: every visit reads the market list from `gateway.prod.nado.xyz`. Nado sees the visitor's IP address. Only two counts reach the page, as text.
- **Public surface**: Both the site and the mobile landing server are fully public. No authenticated or admin routes exist at scan time.

## Scan Anchors

- **Highest-risk file today**: `artifacts/nadobro-mobile/server/serve.js` — bare Node HTTP server with header reflection into HTML.
- **API entry point**: `artifacts/api-server/src/app.ts` + `artifacts/api-server/src/routes/`
- **Template with injection points**: `artifacts/nadobro-mobile/server/templates/landing-page.html`
- **Dev-only**: `artifacts/mockup-sandbox/` — design canvas, not production-reachable.
- **Static marketing site** (`artifacts/nadobro-site/`): static page built by Vite with a Content-Security-Policy in the production build; no server-side logic; low attack surface. The policy is a meta tag, so it cannot stop other sites from framing the page: the host has to send `frame-ancestors 'none'` and the other response headers.

## Threat Categories

### Spoofing / Information Disclosure — Host Header Injection

The mobile landing server puts the host name it was asked for into HTML and JavaScript. It now accepts only well-formed host names, and only those in `ALLOWED_HOSTS` or `REPLIT_DOMAINS` when either is set. With neither set, a caller can still choose which host name is shown.

**Required guarantee**: Host and forwarding headers MUST be validated against an allowlist of known deployment hostnames before being spliced into HTML or JavaScript.

### Spoofing — Lookalike Bots

Someone who searches Telegram for "Nadobro" can land on a copy. A copy can hand over a trading key the attacker holds, or ask for a wallet's private key.

**Required guarantee**: The site MUST show the exact handle `@Nadbro_bot` as readable text, link to nothing else on Telegram, and say that Nadobro never asks for a private key or a recovery phrase.

### Information Disclosure — Published Media

An earlier demo recording in `public/media/` showed part of a real wallet address and its balance. It was removed in December 2026. The raw recording is still in `attached_assets/` and both are in the git history.

The page now opens with the owner's launch film. It was read by text recognition once a second and looked through on 1 January 2027: it shows no address, balance or contact, and the bot's screens in it say Testnet.

**Required guarantee**: Recordings on the site MUST come from the test network and be checked frame by frame for addresses, balances and notifications.

### Tampering — Supply Chain (CDN)

`landing-page.html` loads `qr-code-styling@1.6.0` from `unpkg.com` with an integrity hash, so a changed file is refused by the browser.

**Required guarantee**: All third-party scripts loaded from external CDNs MUST carry `integrity` + `crossorigin="anonymous"` attributes, or be vendored into the build.

### Elevation of Privilege — CORS

The API server uses an allowlist, `ALLOWED_ORIGINS`.

**Required guarantee**: CORS origin list MUST be restricted to the specific hostnames of first-party frontends before any authenticated or sensitive endpoint is deployed.

### Injection — Path Traversal (Assessed Non-Exploitable)

SAST flagged two `fs.readFile` calls in `serve.js`. Manual review confirmed both are protected: manifest path is gated by an `ios`/`android` allowlist; static file path has `normalize` + dotdot strip + `startsWith(STATIC_ROOT)` guards. No exploitation path found at current code.

### Denial of Service

No rate limiting exists on either the mobile server or the API server. Resource-intensive requests (large bodies, many concurrent connections) are not bounded. Low risk at current feature set; should be addressed before launch.
