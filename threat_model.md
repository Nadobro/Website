# Threat Model

## Project Overview

NadoBro is a marketing site and mobile shell for a Telegram-native perpetual-futures trading terminal on the Nado DEX (Ink L2). The project is a pnpm monorepo with three production-facing components:

- **Marketing site** (`artifacts/nadobro-site/`): React + Vite static site, no auth, read-only.
- **Mobile app landing server** (`artifacts/nadobro-mobile/server/serve.js`): Bare Node.js HTTP server that serves Expo Go QR-code landing pages and platform manifests.
- **API server** (`artifacts/api-server/`): Express 5 + PostgreSQL + Drizzle. Currently only exposes `/api/healthz`. No auth yet.

The project is not yet deployed (no active deployment at scan time).

## Assets

- **User-facing HTML responses** — the landing page must not be injectable; any XSS erodes trust in a financial product page.
- **Expo manifests** — iOS/Android platform manifests served by the mobile server; tampering could redirect app updates.
- **Application secrets** — no secrets found hardcoded; runtime secrets (DB connection string, etc.) expected from environment variables.
- **Future user and trading data** — the API server schema will likely grow to include wallet addresses, trade history, or account settings, which are high-value targets.

## Trust Boundaries

- **Client → Mobile Landing Server**: Unauthenticated HTTP. All headers including `Host` and `X-Forwarded-*` are attacker-controlled unless a validated reverse proxy sits in front.
- **Client → API Server**: Unauthenticated HTTP. CORS is currently open (`*`). No sensitive data exposed today; boundary will become critical as routes are added.
- **API Server → PostgreSQL**: Server-side only; Drizzle ORM used for queries (parameterized by default).
- **Static Site → External CDNs**: The landing page loads `qr-code-styling` from `unpkg.com` without SRI, creating a supply-chain trust boundary.
- **Public surface**: Both the site and the mobile landing server are fully public. No authenticated or admin routes exist at scan time.

## Scan Anchors

- **Highest-risk file today**: `artifacts/nadobro-mobile/server/serve.js` — bare Node HTTP server with header reflection into HTML.
- **API entry point**: `artifacts/api-server/src/app.ts` + `artifacts/api-server/src/routes/`
- **Template with injection points**: `artifacts/nadobro-mobile/server/templates/landing-page.html`
- **Dev-only**: `artifacts/mockup-sandbox/` — design canvas, not production-reachable.
- **Static marketing site** (`artifacts/nadobro-site/`): React SPA built by Vite; no server-side logic; low attack surface.

## Threat Categories

### Spoofing / Information Disclosure — Host Header Injection

The mobile landing server reflects `Host` / `X-Forwarded-Host` into JavaScript and HTML attribute contexts without sanitization. An attacker who controls the Host header seen by the server (possible without a validating reverse proxy, or trivially via `X-Forwarded-Host`) can inject arbitrary script into the landing page. This is the highest-risk active finding.

**Required guarantee**: Host and forwarding headers MUST be validated against an allowlist of known deployment hostnames before being spliced into HTML or JavaScript.

### Tampering — Supply Chain (CDN)

`landing-page.html` loads `qr-code-styling@1.6.0` from `unpkg.com` without Subresource Integrity. A compromised CDN or malicious package update would silently execute attacker-controlled code on every device that loads the landing page.

**Required guarantee**: All third-party scripts loaded from external CDNs MUST carry `integrity` + `crossorigin="anonymous"` attributes, or be vendored into the build.

### Elevation of Privilege — CORS

The API server applies an open `cors()` policy (wildcard). As authenticated or data-bearing routes are added, this will allow cross-site requests from any origin to read API responses.

**Required guarantee**: CORS origin list MUST be restricted to the specific hostnames of first-party frontends before any authenticated or sensitive endpoint is deployed.

### Injection — Path Traversal (Assessed Non-Exploitable)

SAST flagged two `fs.readFile` calls in `serve.js`. Manual review confirmed both are protected: manifest path is gated by an `ios`/`android` allowlist; static file path has `normalize` + dotdot strip + `startsWith(STATIC_ROOT)` guards. No exploitation path found at current code.

### Denial of Service

No rate limiting exists on either the mobile server or the API server. Resource-intensive requests (large bodies, many concurrent connections) are not bounded. Low risk at current feature set; should be addressed before launch.
