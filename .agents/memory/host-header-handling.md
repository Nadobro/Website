---
name: Trusting the Host header in a Node server
description: Why request headers must never build a URL base, why a throw in a request listener is fatal, and why validation beats escaping for hostnames.
---

## A request header must never become a URL base

`new URL(req.url, \`http://${req.headers.host}\`)` looks harmless because the
host is only there to satisfy the parser. It is not: `Host` is arbitrary
attacker-controlled text, and anything that is not a legal authority makes
`new URL` throw `ERR_INVALID_URL`.

**Why:** the throw happens inside the request listener, and Node does not catch
those. It becomes an uncaught exception and the process exits. A single curl
with a malformed `Host` kept the server down until it was restarted, which is a
one-packet denial of service on an endpoint that needs no authentication.

**How to apply:** when only the pathname is wanted, resolve against a fixed
base such as `http://localhost`. Even then wrap it, because a protocol-relative
target like `//[` still throws. Give the whole listener a `try/catch` boundary
that replies 500 (checking `res.headersSent` first) so synchronous `fs` calls
in the static path cannot kill the process either.

## Validate hostnames, do not merely escape them

Escaping is the wrong primary control for a value that has a narrow legal
grammar. Reduce the header to lowercase `hostname[:port]` against an anchored
pattern and reject everything else. That makes quotes, angle brackets,
semicolons, backslashes and whitespace unrepresentable, so the value is safe in
*every* context at once rather than in the one context you remembered to encode
for. Keep escaping as the second layer.

**Why:** the same host string tends to land in several contexts (an `href`, a
`<title>`, a JS literal). Context-correct encoding has to be re-derived at each
splice; validation only has to be right once.

Related traps found together with this:

- `X-Forwarded-Host` is preferred over `Host` by most code, and it is *more*
  attacker-controlled, not less. Only trust it behind a proxy that overwrites
  it, and pin it to an allowlist where one is configurable. Take the first
  comma-separated hop, since a forwarding chain arrives as `first, second`.
- Falling back to the first allowlisted host on rejection is better than
  falling back to the raw header, and better than an empty string.
- Prefer reading a value back out of the DOM (`getAttribute`) over splicing it
  into a `<script>` block. It removes the JavaScript string context entirely,
  so there is no quote to break out of.
- If the server can legitimately produce an empty host, guard the consumer.
  `"exps://"` is still truthy, so a naive `if (link)` check will happily
  navigate to a scheme with nothing after it.

## The `String.replace` substitution trap

`template.replace(/PLACEHOLDER/g, value)` treats `$&`, `` $` `` and `$'` inside
`value` as substitution patterns, so a value containing them is not inserted
literally. Escaping for HTML does not neutralise `$`.

**How to apply:** pass a function, `replace(/X/g, () => value)`. A function
replacer's return value is always inserted verbatim.
