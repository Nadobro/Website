import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/**
 * Builder statistics dashboard.
 *
 * Every figure carries its provenance. "On-chain verified" means it is derived
 * from BuilderFeePayment events for builder 2900 and is independently auditable.
 * "Nadobro ledger" means it comes from our own database and cannot be checked
 * against the chain — builder codes attach to orders only, so they carry no
 * account identity and no deposit semantics.
 */

type Range = 30 | 90 | 0; // 0 = all

interface Summary {
  transactions: number | null;
  volumeUsd: number | null;
  builderRevenueUsd: number | null;
  usersTotal: number | null;
  usersActive: number | null;
  activeWallets: number | null;
  nlpMintUsdt0: number | null;
  nlpBurnUsdt0: number | null;
  reconDeltaPct: number | null;
  updatedAt: string | null;
}

interface Point {
  day: string;
  value: number;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "same-origin" });
  if (res.status === 401 || res.status === 403) {
    throw new Error("Not authorised. This dashboard is admin-only.");
  }
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

const nf = new Intl.NumberFormat("en-US");

function usd(v: number | null | undefined): string {
  if (v == null) return "—";
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `$${(v / 1_000).toFixed(2)}K`;
  return `$${v.toFixed(2)}`;
}

function count(v: number | null | undefined): string {
  return v == null ? "—" : nf.format(v);
}

function Card({
  label,
  value,
  sub,
  provenance,
}: {
  label: string;
  value: string;
  sub?: string;
  provenance: "chain" | "ledger";
}) {
  return (
    <div
      className="flex flex-col gap-2 rounded-lg border p-5"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div
        className="text-xs font-medium uppercase tracking-wider"
        style={{ color: "var(--text-muted)" }}
      >
        {label}
      </div>
      <div className="tnum text-3xl font-semibold leading-none">{value}</div>
      <div className="flex items-center gap-2">
        <span
          className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide"
          style={{
            color: provenance === "chain" ? "var(--good)" : "var(--text-muted)",
            border: `1px solid ${
              provenance === "chain" ? "var(--good)" : "var(--border)"
            }`,
          }}
        >
          {provenance === "chain" ? "On-chain verified" : "Nadobro ledger"}
        </span>
        {sub ? (
          <span className="tnum text-xs" style={{ color: "var(--text-muted)" }}>
            {sub}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function ReconBanner({ delta }: { delta: number | null }) {
  if (delta == null) return null;
  const breached = Math.abs(delta) > 1;
  return (
    <div
      className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm"
      style={{
        background: "var(--surface)",
        borderColor: breached ? "var(--warn)" : "var(--border)",
        color: breached ? "var(--warn)" : "var(--text-muted)",
      }}
    >
      <span
        aria-hidden
        className="inline-block h-2 w-2 shrink-0 rounded-full"
        style={{ background: breached ? "var(--warn)" : "var(--good)" }}
      />
      <span>
        {breached
          ? `On-chain and ledger volume differ by ${delta.toFixed(2)}%. Fill attribution needs review.`
          : `On-chain and ledger volume agree within ${Math.abs(delta).toFixed(2)}%.`}
      </span>
    </div>
  );
}

export default function App() {
  const [range, setRange] = useState<Range>(30);

  const summary = useQuery({
    queryKey: ["stats", "summary"],
    queryFn: () => getJson<Summary>("/api/stats/summary?network=mainnet"),
  });

  const series = useQuery({
    queryKey: ["stats", "transactions", range],
    queryFn: () =>
      getJson<{ points: Point[] }>(
        `/api/stats/timeseries?metric=transactions&network=mainnet&days=${range}`,
      ),
  });

  const s = summary.data;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            NadoBro Statistics
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>
            Builder-attributed activity on Nado · builder ID 2900 · mainnet
          </p>
        </div>
        {s?.updatedAt ? (
          <span className="tnum text-xs" style={{ color: "var(--text-muted)" }}>
            Updated {new Date(s.updatedAt).toLocaleString()}
          </span>
        ) : null}
      </header>

      {summary.isError ? (
        <div
          className="rounded-lg border px-4 py-3 text-sm"
          style={{ borderColor: "var(--crit)", color: "var(--crit)" }}
        >
          {(summary.error as Error).message}
        </div>
      ) : null}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card
          label="Total Transactions"
          value={summary.isLoading ? "…" : count(s?.transactions)}
          provenance="chain"
        />
        <Card
          label="Total Volume"
          value={summary.isLoading ? "…" : usd(s?.volumeUsd)}
          sub={s?.builderRevenueUsd != null ? `${usd(s.builderRevenueUsd)} revenue` : undefined}
          provenance="chain"
        />
        <Card
          label="Total Users"
          value={summary.isLoading ? "…" : count(s?.usersTotal)}
          sub={s?.activeWallets != null ? `${count(s.activeWallets)} trading wallets` : undefined}
          provenance="ledger"
        />
        <Card
          label="NLP Deposits"
          value={summary.isLoading ? "…" : usd(s?.nlpMintUsdt0)}
          sub={s?.nlpBurnUsdt0 != null ? `${usd(s.nlpBurnUsdt0)} withdrawn` : undefined}
          provenance="ledger"
        />
      </section>

      <ReconBanner delta={s?.reconDeltaPct ?? null} />

      <section
        className="flex flex-col gap-4 rounded-lg border p-5"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Transactions per day</h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
              Builder-attributed trades routed through NadoBro.
            </p>
          </div>
          <div className="flex gap-1" role="group" aria-label="Date range">
            {([30, 90, 0] as Range[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                aria-pressed={range === r}
                className="rounded px-2.5 py-1 text-xs font-medium"
                style={{
                  background: range === r ? "var(--accent)" : "transparent",
                  color: range === r ? "#fff" : "var(--text-muted)",
                  border: `1px solid ${range === r ? "var(--accent)" : "var(--border)"}`,
                }}
              >
                {r === 0 ? "All" : `${r}d`}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          {series.isLoading ? (
            <div
              className="flex h-full items-center justify-center text-sm"
              style={{ color: "var(--text-muted)" }}
            >
              Loading…
            </div>
          ) : series.isError ? (
            <div
              className="flex h-full items-center justify-center text-sm"
              style={{ color: "var(--crit)" }}
            >
              {(series.error as Error).message}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series.data?.points ?? []}>
                <CartesianGrid stroke="var(--grid)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "var(--border)" }}
                  minTickGap={24}
                />
                <YAxis
                  tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                />
                <Tooltip
                  cursor={{ fill: "var(--grid)" }}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    color: "var(--text)",
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [nf.format(v), "Transactions"]}
                />
                <Bar dataKey="value" fill="var(--accent)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <footer className="text-xs" style={{ color: "var(--text-muted)" }}>
        Transactions and volume are derived from on-chain BuilderFeePayment
        events and are independently auditable. Users and NLP deposits come from
        NadoBro&rsquo;s own records — builder codes attach to orders only, so
        they carry no account identity or deposit attribution.
      </footer>
    </div>
  );
}
