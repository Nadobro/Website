---
name: Nado DEX market data as a source of truth
description: Where the real asset list lives, why the docs page is not it, and what cannot be inferred from a ticker.
---

**The docs page is not the asset list.** `docs.nado.xyz/developer-resources/api/v2/assets`
documents the response *schema* and shows three illustrative assets (USDT0,
BTC-PERP, BTC). Quoting those three as the tradable universe would be wrong by
an order of magnitude.

**The live endpoint is public and browser-reachable:**
`https://gateway.prod.nado.xyz/v2/assets` (no auth, one small JSON array).
It reflects the request origin in `access-control-allow-origin`, so a static
marketing page can call it client-side with no proxy.

**Listed is not open.** That array also holds markets nobody can trade.
`https://gateway.prod.nado.xyz/v1/query?type=symbols` (same access) gives each
one a `trading_status`; only `live` ones are open. On 1 January 2027: 84
futures listed and 74 open, 14 spot listed and 12 open (without NLP).
`reduce_only` means a market is being removed, and `soft_reduce_only` means it
is closed for a weekend or holiday (docs.nado.xyz, `symbols.md`).

Any GitBook page under `docs.nado.xyz` is also available as raw markdown by
appending `.md`, and `docs.nado.xyz/llms.txt` is the full page index. The
gateway base URLs are listed on the API v2 page, not on the endpoint pages.

**Asset class cannot be inferred from a symbol.** The feed gives
`market_type` (`spot`/`perp`) but no category. Grouping into crypto, equities,
FX and commodities requires knowing that `WTI` is oil, `XAG` is silver,
`SPCX` is SpaceX and `CHIP` is a token. A naive "unknown means crypto" rule
will file the next equity listing under crypto and put a false statement on
the page.

**Why this matters:** the resulting split is to show live *counts* (which need
no classification and therefore cannot become wrong) alongside hand-curated
symbol chips. Keep that division when touching market copy: derive anything
countable, curate anything categorical.
