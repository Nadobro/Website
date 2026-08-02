# NadoBro Statistics — Build Spec

Implementation spec. Read [`architecture.md`](./architecture.md) §1–§3 once, then work from here.

The work spans two repos. **Do not start the website side until the bot side reconciles** (§2 gate) —
the UI has nothing real to render until then.

| Side | Repo | Language |
|---|---|---|
| Ingest + rollups | NadoBro bot (private) | Python 3.11 |
| API + dashboard | `Nadobro/Website` (this repo) | TypeScript |

---

## 1. Locked definitions

**Total Transactions** — one `BuilderFeePayment` event = one transaction. Never deduplicate by
`tx_hash`; see architecture.md §3. Use the word **"transactions"** in every column, API field and
label. Not "fills". Not "orders".

**Total Volume** — `Σ (feeAmount / feeRate)` in USD.

**Total Users** — `count(*)` from the bot's `users` table. On-chain wallet count is a separate
`active_wallets` column, surfaced as "trading wallets".

**NLP Deposits** — gross mint in USDT0 as the headline; burn stored alongside so net is derivable.

**Network** — mainnet only for on-chain columns; NULL on testnet.

---

## 2. Bot side (Python repo)

### Schema

Two tables, added to the bot's `db.py` DDL. Mirrored for typed reads in
[`lib/stats-db/src/schema.ts`](../../lib/stats-db/src/schema.ts) — **keep the two in sync**, and never
run `drizzle-kit push` against them.

```sql
CREATE TABLE IF NOT EXISTS builder_fee_events (
    tx_hash        TEXT          NOT NULL,
    log_index      INT           NOT NULL,
    block_number   BIGINT        NOT NULL,
    block_ts       TIMESTAMPTZ,
    network        TEXT          NOT NULL DEFAULT 'mainnet',
    subaccount     TEXT          NOT NULL,
    wallet         TEXT,
    product_id     INT           NOT NULL,
    order_digest   TEXT          NOT NULL,
    fee_amount_x18 NUMERIC(78,0) NOT NULL,
    fee_rate_raw   NUMERIC(78,0) NOT NULL,
    volume_usd     DOUBLE PRECISION,
    PRIMARY KEY (tx_hash, log_index)
);
CREATE INDEX IF NOT EXISTS idx_bfe_block  ON builder_fee_events (block_number);
CREATE INDEX IF NOT EXISTS idx_bfe_digest ON builder_fee_events (order_digest);
CREATE INDEX IF NOT EXISTS idx_bfe_ts     ON builder_fee_events (block_ts);
CREATE INDEX IF NOT EXISTS idx_bfe_wallet ON builder_fee_events (wallet);

CREATE TABLE IF NOT EXISTS stats_daily (
    day                  DATE   NOT NULL,
    network              TEXT   NOT NULL,
    transactions         BIGINT,
    volume_usd           DOUBLE PRECISION,
    builder_revenue_usd  DOUBLE PRECISION,
    active_wallets       INT,
    markets              INT,
    users_total          BIGINT,
    users_new            INT,
    users_active         INT,
    nlp_mint_usdt0       DOUBLE PRECISION,
    nlp_burn_usdt0       DOUBLE PRECISION,
    db_transactions      BIGINT,
    db_volume_usd        DOUBLE PRECISION,
    recon_delta_pct      DOUBLE PRECISION,
    unmatched_digests    INT,
    updated_at           TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (day, network)
);
CREATE INDEX IF NOT EXISTS idx_stats_daily_day ON stats_daily (network, day DESC);
```

### Modules

Placed in existing packages so no new import edges are introduced (the bot's layering test only
permits the edge set to shrink):

- `venue/builder_ledger.py` — `eth_getLogs` reader and persistence
- `quant/builder_stats.py` — pure aggregation, no IO
- `db.py` — DDL · `runtime/scheduler.py` — job registration · `config.py` — constants

```python
def fetch_builder_logs(from_block: int, to_block: int) -> list[dict]:
    """topics = [BUILDER_FEE_PAYMENT_TOPIC0, None, <builder_id as 32-byte topic>, None]
       data   = (bytes32 digest, int128 feeAmount, int128 feeRate)
       Address from load_deployment("mainnet").offchain_exchange_addr — never hardcode."""

def ingest_builder_logs(*, network: str = "mainnet") -> dict:
    """Cursor-driven, chunked, idempotent.
       UPSERT ON CONFLICT (tx_hash, log_index) DO NOTHING.
       Advance the cursor only after a chunk commits. Stop at head - finality_lag."""

def resolve_block_timestamps(limit: int = 500) -> int:
    """Fill block_ts. Prefer joining order_digest to the bot's own fill records;
       fall back to eth_getBlockByNumber with a per-block cache."""
```

`wallet` is the first 20 bytes of `subaccount`; populate on insert.

### Scheduling

The bot's scheduler is `AsyncIOScheduler`, so jobs are coroutines and blocking work is offloaded to
the thread pool — never call blocking IO in a coroutine body. Register both jobs with
`max_instances=1` so a slow RPC cannot stack overlapping runs, behind a
`NADO_BUILDER_STATS_ENABLED` flag that ships disabled.

### Verification gates

Every check must pass before writing website code.

| ID | Check | Pass condition |
|---|---|---|
| **V0** | Group the bot's existing fills by taker/maker where a builder fee was charged | Maker fills carry builder fees. If they do not, on-chain volume undercounts and the design needs revisiting. |
| **V1** | `eth_getLogs` by address only over a range with known activity; list distinct `topic0` | The derived `BuilderFeePayment` topic appears. If not, the deployed signature differs from the docs — recompute from the real ABI. |
| **V2** | Take one log, match it to a fill by `order_digest`; compute `feeAmount/feeRate` treating the rate as (a) an x18 fraction, (b) raw 0.1bp units | One reproduces price × size. Pin that scale. |
| **V3** | Full-history totals vs the public NadoExplorer figures for builder 2900 | Within ~2%. |
| **V4** | Archive `events` with `mint_lp` vs `mint_nlp` for a subaccount known to have minted | Exactly one returns rows; fix the other in the bot's archive client. |
| **V5** | `get_builder_info(2900)` | Returns the registered owner and fee-rate bounds. |

**Gate:** V0–V5 pass, then `recon_delta_pct` stays under 1% for 7 consecutive days.

---

## 3. Website side (this repo)

### 3.1 `lib/stats-db` — done

Read-only drizzle client and schema, already scaffolded. Requires `STATS_DATABASE_URL` pointing at
the bot's Postgres with a **SELECT-only role**. Separate from `@workspace/db` on purpose.

### 3.2 `artifacts/api-server` — to build

Add `src/routes/stats.ts` and register it in `src/routes/index.ts`, following the existing
`health.ts` pattern (Express 5, pino logging).

```
GET /api/stats/summary?network=mainnet
    -> { transactions, volumeUsd, builderRevenueUsd, usersTotal, usersActive,
         activeWallets, nlpMintUsdt0, nlpBurnUsdt0, reconDeltaPct, updatedAt }
       Lifetime totals: SUM over stats_daily, plus latest usersTotal.

GET /api/stats/timeseries?metric=transactions&network=mainnet&days=30
    -> { points: [{ day, value }] }
       days=0 means all. Whitelist `metric` against an allowlist — never
       interpolate it into SQL.

GET /api/stats/healthz
    -> { ok, lastRollupAt, staleMinutes }
```

**Auth:** admin only, on every `/api/stats/*` route. Reject with 401 before touching the database.
The dashboard exposes aggregate user financial data — there is no public tier. Return aggregates
only; no per-user or per-wallet rows.

Add the endpoints to `lib/api-spec/openapi.yaml` and regenerate the typed client via orval, matching
how the rest of the API is defined.

### 3.3 `artifacts/nadobro-stats` — scaffolded

Vite + React + Tailwind + recharts, port 24460, matching `nadobro-site` conventions. `src/App.tsx`
renders four KPI cards, the transactions bar chart with 30/90/all toggle, and the reconciliation
banner. Both light and dark themes are defined via CSS custom properties.

Remaining work: swap the hand-written `fetch` calls in `App.tsx` for the generated
`@workspace/api-client-react` hooks once §3.2 lands, and add the artifact to the deploy config.

`index.html` carries `noindex, nofollow`. Keep it.

---

## 4. Task order

**Phase 0 — verify (bot).** V0–V5. Record results, pin the `feeRate` scale.
**Phase 1 — ingest (bot).** Schema, `builder_ledger.py`, tests, full backfill. *Gate: V3 within 2%.*
**Phase 2 — rollups (bot).** `builder_stats.py`, rollup job, scheduler wiring behind the flag.
*Gate: `recon_delta_pct` < 1% for 7 days.*
**Phase 3 — API (web).** `stats.ts` routes, auth, OpenAPI + orval client.
**Phase 4 — UI (web).** Wire the generated client, deploy.

Phases 3–4 are presentation. Once `stats_daily` is populated, a direct SQL query already answers
every question the dashboard will.

---

## 5. Acceptance

- [ ] Bot: full test suite and type check green
- [ ] Lifetime totals within 2% of the public NadoExplorer figures for builder 2900
- [ ] Re-running ingest over an already-ingested range inserts zero rows
- [ ] Killing ingest mid-run and restarting loses no events and duplicates none
- [ ] `NADO_BUILDER_STATS_ENABLED=false` leaves bot scheduler behaviour unchanged
- [ ] `pnpm run typecheck` green at the workspace root
- [ ] Every `/api/stats/*` route rejects unauthenticated requests before querying
- [ ] Every metric on screen is labelled **On-chain verified** or **NadoBro ledger**
