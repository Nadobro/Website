/**
 * Builder stats read model.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * READ-ONLY. These tables live in the Nadobro BOT's Postgres, not the website
 * database, and their migrations are owned by the bot (`src/nadobro/db.py`).
 *
 * NEVER run `drizzle-kit push` against this schema. It would attempt to alter
 * tables another service owns. This file exists purely so the API server gets
 * typed reads; treat it as a view of someone else's contract.
 *
 * Writer:  Nadobro bot, APScheduler jobs `builder_stats_ingest` / `..._rollup`
 * Source:  on-chain `BuilderFeePayment` events for builder ID 2900, plus the
 *          bot's own users / trades / vault_lp_events tables.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import {
  bigint,
  date,
  doublePrecision,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Append-only on-chain ledger: one row per builder-attributed match event.
 *
 * One row = one transaction. Do NOT deduplicate by `txHash` — Nado's off-chain
 * sequencer batches many matches into a single L2 submission, so counting L2
 * transaction hashes undercounts trading activity by one to two orders of
 * magnitude.
 */
export const builderFeeEvents = pgTable(
  "builder_fee_events",
  {
    txHash: text("tx_hash").notNull(),
    logIndex: integer("log_index").notNull(),
    blockNumber: bigint("block_number", { mode: "bigint" }).notNull(),
    blockTs: timestamp("block_ts", { withTimezone: true }),
    network: text("network").notNull().default("mainnet"),
    subaccount: text("subaccount").notNull(),
    wallet: text("wallet"),
    productId: integer("product_id").notNull(),
    orderDigest: text("order_digest").notNull(),
    feeAmountX18: numeric("fee_amount_x18", { precision: 78, scale: 0 }).notNull(),
    feeRateRaw: numeric("fee_rate_raw", { precision: 78, scale: 0 }).notNull(),
    volumeUsd: doublePrecision("volume_usd"),
  },
  (t) => [
    primaryKey({ columns: [t.txHash, t.logIndex] }),
    index("idx_bfe_block").on(t.blockNumber),
    index("idx_bfe_digest").on(t.orderDigest),
    index("idx_bfe_ts").on(t.blockTs),
    index("idx_bfe_wallet").on(t.wallet),
  ],
);

/**
 * Daily serving read model. Fully rebuildable from `builder_fee_events` plus
 * the bot's own tables, so it is safe to truncate and recompute.
 *
 * On-chain columns (`transactions`, `volumeUsd`, `builderRevenueUsd`,
 * `activeWallets`, `markets`) are NULL on testnet: the bot bypasses builder
 * routing there, so no `BuilderFeePayment` events exist.
 */
export const statsDaily = pgTable(
  "stats_daily",
  {
    day: date("day").notNull(),
    network: text("network").notNull(),

    // On-chain verified.
    transactions: bigint("transactions", { mode: "number" }),
    volumeUsd: doublePrecision("volume_usd"),
    builderRevenueUsd: doublePrecision("builder_revenue_usd"),
    activeWallets: integer("active_wallets"),
    markets: integer("markets"),

    // Nadobro ledger.
    usersTotal: bigint("users_total", { mode: "number" }),
    usersNew: integer("users_new"),
    usersActive: integer("users_active"),
    nlpMintUsdt0: doublePrecision("nlp_mint_usdt0"),
    nlpBurnUsdt0: doublePrecision("nlp_burn_usdt0"),

    // Reconciliation between the two.
    dbTransactions: bigint("db_transactions", { mode: "number" }),
    dbVolumeUsd: doublePrecision("db_volume_usd"),
    reconDeltaPct: doublePrecision("recon_delta_pct"),
    unmatchedDigests: integer("unmatched_digests"),

    updatedAt: timestamp("updated_at", { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.day, t.network] }),
    index("idx_stats_daily_day").on(t.network, t.day),
  ],
);

export type BuilderFeeEvent = typeof builderFeeEvents.$inferSelect;
export type StatsDaily = typeof statsDaily.$inferSelect;
