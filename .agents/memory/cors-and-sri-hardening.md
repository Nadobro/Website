---
name: CORS allowlists and Subresource Integrity
description: Two non-obvious behaviours when hardening browser-facing surfaces — the cors package never rejects, and SRI failing closed can take a page's real purpose down with it.
---

# CORS allowlists and Subresource Integrity

## The express `cors` origin callback does not reject anything

`callback(null, false)` inside `cors({ origin })` does **not** block the
request. It only omits the `Access-Control-Allow-Origin` header; the *browser*
is what refuses to hand the response to the calling page. The route handler
still runs and still returns 200.

**Why this matters:** that is the behaviour you want. Throwing from the callback
instead turns a disallowed origin into a 500, which breaks uptime probes and
server-to-server callers. Those send no `Origin` header at all and are not
subject to the same-origin policy in the first place, so there is nothing to
grant and nothing to withhold.

**How to apply:** let a missing `Origin` through untouched, compare the rest
against a normalised allowlist (`new URL(x).origin` lowercased, so a bare
hostname, a trailing slash and odd casing all collapse to one form). Verify
with curl on three cases — allowed origin, attacker origin, no origin — and
assert on the *presence or absence of the response header*, never the status
code, because all three return 200.

## SRI fails closed, so guard whatever depends on the script

Adding `integrity` to a CDN `<script>` means the browser refuses to execute a
tampered file. If the inline code that follows calls into that library at top
level, the entire inline block throws and everything after it silently stops —
including logic that has nothing to do with the library.

**Why:** a security control is only an improvement if its failure mode is
narrower than the thing it protects. A blocked QR-code library should not also
disable a page's redirect.

**How to apply:** wrap the dependent call so the rest of the page survives, and
prove it with a negative control rather than by reasoning. In Playwright,
intercept the page HTML, rewrite the hash to a deliberately wrong value, then
assert both that the library was blocked and that no uncaught page error
escaped. Also confirm the real hash is accepted by a real browser; computing it
with `openssl dgst -sha384` only proves you hashed the bytes you fetched.
