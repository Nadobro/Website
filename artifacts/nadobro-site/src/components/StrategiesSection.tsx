import { motion } from 'framer-motion';

/**
 * The strategies section — "treated special" per the owner's request.
 * This is what separates NadoBro from every other Telegram bot.
 * 
 * Market Making, Delta Neutral, Copy Trading, and Volume Bot — each with
 * real detail, editorial weight, and room to breathe. Not a uniform card grid.
 */
export function StrategiesSection() {
  return (
    <section className="relative py-24 md:py-32 px-6 border-t border-border overflow-hidden" data-testid="section-strategies">
      {/* Ambient gradient — softer, wider */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-accent/5 blur-3xl rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center mb-20">
          <motion.h2
            className="font-display text-4xl md:text-5xl lg:text-7xl mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            data-testid="text-strategies-headline"
          >
            Strategies built by traders,
            <br />
            <span className="text-accent">for traders.</span>
          </motion.h2>
          <motion.p
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            data-testid="text-strategies-subheadline"
          >
            Not basic templates — real inventory-aware market making, funding arbitrage, and mirror trading. The kind of strategies that require understanding how markets actually work. You&rsquo;ll find them all under <strong className="text-foreground font-semibold">Strategy Lab</strong> in the bot menu.
          </motion.p>
        </div>

        {/* Market Making — the flagship */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-16 md:mb-20"
          data-testid="strategy-market-making"
        >
          <div className="border border-border rounded-2xl p-8 md:p-10 lg:p-12 bg-card">
            <div className="flex items-start gap-4 mb-6">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <span className="text-2xl" aria-hidden="true">📊</span>
              </div>
              <div>
                <h3 className="font-display text-2xl md:text-3xl mb-2" data-testid="text-strategy-mm-title">
                  Market Making
                </h3>
                <p className="text-base text-muted-foreground leading-relaxed" data-testid="text-strategy-mm-description">
                  A Nado-native, inventory-aware maker engine that quotes continuously on Nado perps to capture the maker rebate and the spread. One strategy, four modes, sharing the same risk preflight, fee model and live dashboards.
                </p>
              </div>
            </div>

            <div className="mb-6 p-5 rounded-xl bg-muted/30 border border-border/50">
              <p className="text-sm font-mono text-foreground leading-relaxed" data-testid="text-strategy-mm-economics">
                On Nado, takers pay <strong className="text-accent">1.5 bp</strong> and makers earn up to <strong className="text-accent">−0.8 bp</strong> — a fee differential of <strong className="text-accent">2.3 bp</strong> per round-turn in a maker&rsquo;s favour. What you actually realise depends on fills, spread and inventory.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-border bg-background/50">
                <h4 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                  <span className="text-accent">GRID</span>
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Symmetric maker grid around an EMA reference. For calm, range-bound markets.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-border bg-background/50">
                <h4 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                  <span className="text-accent">Reverse GRID (RGRID)</span>
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Anchor follows fills, with momentum-aware reversal. For trending pairs you want to participate in.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-border bg-background/50">
                <h4 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                  <span className="text-accent">Dynamic GRID (DGRID)</span>
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Auto-switches GRID ↔ RGRID based on realized variance. Set-and-forget on volatile majors.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-border bg-background/50">
                <h4 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                  <span className="text-accent">Mid Mode</span>
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Pure mid ± spread × level. Clean maker quoting without soft-reset complexity.
                </p>
              </div>
            </div>

            <p className="mt-6 text-xs text-muted-foreground" data-testid="text-strategy-mm-risk">
              Stops are denominated in margin (notional / leverage), not raw notional, and your actual max-loss number is shown on the pre-trade card before you start.
            </p>
          </div>
        </motion.div>

        {/* Delta Neutral, Copy Trading, Volume Bot — in a 3-column layout on desktop */}
        <div className="grid md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="border border-border rounded-xl p-6 md:p-7 bg-card"
            data-testid="strategy-delta-neutral"
          >
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
              <span className="text-xl" aria-hidden="true">📈</span>
            </div>
            <h3 className="font-display text-xl mb-3" data-testid="text-strategy-dn-title">
              Delta Neutral
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4" data-testid="text-strategy-dn-description">
              Holds offsetting long and short exposure to harvest funding while keeping price-direction PnL close to zero. NadoBro opens the offsetting pair sized so net delta ≈ 0, accrues funding hourly while the funding sign favors your delta, and performs automatic maintenance closes when the position drifts outside its target band.
            </p>
            <p className="text-xs text-muted-foreground">
              Use it when you expect funding to stay one-sided, or to park inventory between strategies without exiting Nado.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="border border-border rounded-xl p-6 md:p-7 bg-card"
            data-testid="strategy-copy-trading"
          >
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
              <span className="text-xl" aria-hidden="true">👥</span>
            </div>
            <h3 className="font-display text-xl mb-3" data-testid="text-strategy-copy-title">
              Copy Trading
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4" data-testid="text-strategy-copy-description">
              Mirror the trades of any Nado wallet address. Paste an address and NadoBro polls every 30 seconds for new positions, mirroring them with the same TP/SL as the source trader.
            </p>
            <div className="space-y-1 text-xs text-muted-foreground font-mono">
              <p>• Max 5 active mirrors per user</p>
              <p>• Margin per trade: $5 to $5,000</p>
              <p>• Leverage cap: 1x to 40x</p>
              <p>• Cumulative stop-loss auto-stops</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
            className="border border-border rounded-xl p-6 md:p-7 bg-card"
            data-testid="strategy-volume-bot"
          >
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
              <span className="text-xl" aria-hidden="true">🔄</span>
            </div>
            <h3 className="font-display text-xl mb-3" data-testid="text-strategy-vb-title">
              Volume Bot
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4" data-testid="text-strategy-vb-description">
              An automated maker-volume strategy that rotates a fixed USDT0 amount through a single Nado spot product on a buy → wait → sell loop. Every order is posted post_only, so you only ever pay or earn the maker fee.
            </p>
            <div className="space-y-1 text-xs text-muted-foreground font-mono">
              <p>• 1× (spot only)</p>
              <p>• Default hold: 60 seconds</p>
              <p>• Stops at target volume or stop-loss</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
