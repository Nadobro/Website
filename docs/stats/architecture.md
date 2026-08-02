# NadoBro Statistics — Architecture

How the builder statistics dashboard gets its numbers, and why it is built this way.

Metrics: **Total Transactions** (bar chart), **Total Volume**, **Total Users**, **NLP Deposits**.

---

## 1. There is no builder stats API

The obvious approach — "ask Nado for our builder's stats" — does not exist. The complete Nado
developer docs index (`docs.nado.xyz/llms.txt`, covering gateway queries, the archive indexer, the v2
REST API and subscriptions) contains no builder-scoped analytics endpoint. The builder integration
surface is four things:

| Surface | What it gives |
|---|---|
| Order `appendix` bits 48–63 / 38–47 | Route an order under a builder ID and fee rate |
| `getBuilder(builderId)` | Owner address, default fee tier, fee-rate bounds |
| `getClaimableBuilderFee(0, builderId)` | **Currently claimable** balance — resets to zero on claim |
| `BuilderFeePayment` event log | **Per-trade** builder attribution, on-chain, permanent |

`getClaimableBuilderFee` is a drawdown balance, not a cumulative total, so it cannot produce any of
the four metrics. The only complete, permanent, builder-scoped ledger is the event:

```solidity
event BuilderFeePayment(
    bytes32 indexed subaccount,   // topic1
    uint32  indexed builder,      // topic2  <- our builder ID, filterable
    uint32  indexed productId,    // topic3
    bytes32 digest,               // data
    int128  feeAmount,
    int128  feeRate
);
```

`builder` is an indexed topic, so `eth_getLogs` filters server-side on builder ID 2900. **This event
is the architecture.**

Since `builder_fee = maker_price × |amount| × builder_fee_rate`, notional is recoverable exactly:

```
volume = feeAmount / feeRate
```

That yields an on-chain, auditable volume figure that does not depend on our own trade-attribution
pipeline — which is what makes the reconciliation panel (§4) possible.

### Prior art

`nadoexplorer.com/builders/2900/cohorts` publicly displays these statistics for NadoBro, derived the
same way — it labels its own fee panel "On-chain". It is a useful cross-check but not a backend:
`/api/builders/*` returns 404, the page issues no client-side requests, and the figures are baked into
its server-rendered payload. We treat it as an independent oracle to reconcile against.

---

## 2. What each metric can honestly claim

Builder codes attach to **orders**. They carry no account identity and no deposit semantics, so two
of the four metrics structurally cannot come from Nado.

| Metric | Source | Provenance shown in UI |
|---|---|---|
| Total Transactions | `BuilderFeePayment` log count | **On-chain verified** |
| Total Volume | `Σ feeAmount / feeRate` | **On-chain verified** |
| Total Users | NadoBro `users` table | **NadoBro ledger** |
| NLP Deposits | NadoBro `vault_lp_events` | **NadoBro ledger** |

The dashboard labels every figure with its provenance. A reader must never assume all four are
equally auditable.

**Total Users** deserves a note: the chain gives *wallets*, not accounts, and isolated margin mints a
separate subaccount per position — so counting distinct subaccounts overcounts. On-chain wallet count
is surfaced separately as "trading wallets", which is the more interesting number anyway.

---

## 3. Definition of a transaction

> **One `BuilderFeePayment` event = one transaction.**

Counts are **not** deduplicated by transaction hash. Nado's off-chain sequencer batches many matches
into a single L2 submission, so counting L2 transaction hashes undercounts real trading activity by
one to two orders of magnitude. `tx_hash` is stored, so `count(DISTINCT tx_hash)` remains available
if a settlement-level figure is ever specifically requested; it is not displayed.

---

## 4. System shape

```mermaid
flowchart LR
    subgraph BOT["NadoBro bot (Python, separate repo)"]
        RPC["Ink L2 RPC<br/>eth_getLogs"] --> ING["builder_stats_ingest<br/>every 5 min"]
        ING --> BFE[("builder_fee_events")]
        BFE --> ROLL["builder_stats_rollup<br/>every 15 min"]
        LEDGER[("users · trades<br/>vault_lp_events")] --> ROLL
        ROLL --> SD[("stats_daily")]
    end

    subgraph WEB["Nadobro/Website (this repo)"]
        SD -.->|"STATS_DATABASE_URL<br/>read-only role"| API["@workspace/api-server<br/>/api/stats/*"]
        API --> UI["@workspace/nadobro-stats<br/>Vite + React"]
    end

    style BOT fill:#0d3b2e,stroke:#1f9d73,color:#e6fff5
    style WEB fill:#1a2a4a,stroke:#4a7fd4,color:#e6f0ff
```

**Single writer.** The bot owns every write. It already has the venue client, the RPC config, request
throttling and circuit breakers, so putting ingest anywhere else means duplicating all of that and
adding advisory locks. This repo reads and renders — nothing more.

**Two databases, deliberately.** `@workspace/db` points at the website's own `DATABASE_URL`.
`@workspace/stats-db` points at the bot's Postgres via `STATS_DATABASE_URL`, using a role with
`SELECT` and nothing else. Keeping them apart means `drizzle-kit push` on the website schema can never
alter tables the bot owns.

**Rollups are derived.** `stats_daily` can be truncated and rebuilt from `builder_fee_events` plus the
bot's own tables at any time. The rollup job recomputes a trailing window each run so late-arriving
data self-heals.

---

## 5. Reconciliation is the point

`stats_daily` carries both the on-chain volume and the volume computed from NadoBro's own trade
records, plus the percentage delta between them.

A healthy pipeline sits near zero. Drift means trade attribution has broken — and it surfaces on a
dashboard rather than in a user's transaction history. The banner turns amber past 1%.

This matters because the venue reports no per-fill realised PnL: every PnL and volume figure NadoBro
shows is derived from its own fill attribution. An independent on-chain measure of the same quantity
is a continuous correctness check on the system's weakest link.

---

## 6. Constraints worth knowing

- **Mainnet only.** The bot bypasses builder routing on testnet entirely — Nado's builder registry is
  mainnet-only — so `BuilderFeePayment` events do not exist there. On-chain columns are NULL for
  testnet rows.
- **The pinned Python SDK is behind the docs.** `nado-protocol==0.3.3` has `get_builder_info` and
  `claim_builder_fee` but not `get_claimable_builder_fee`, and its `IOffchainExchange` ABI has no
  `BuilderFeePayment` event. The bot supplies a local ABI fragment and derives the topic itself.
- **The archive indexer cannot substitute.** Its `matches` query exposes a per-fill `builder_fee`
  field but is queryable only by subaccount (max 5) or by product — there is no builder filter.
- **Reorg safety.** Ingest only advances to `head − finality lag`, and `(tx_hash, log_index)` is the
  primary key, so replays are idempotent.
- **Self-matching.** If two NadoBro users cross each other, both sides carry the builder appendix and
  both emit an event. Nado charges the builder fee per side, so fee-derived volume counts both; this
  is disclosed rather than silently corrected.
