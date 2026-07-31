import { motion } from 'framer-motion';
import mmShareCard from '../assets/mm-share-card.jpeg';
import dnSpreads from '../assets/dn-spreads.png';
import copyTraderCard from '../assets/copy-trader-card.jpeg';
import volumeBotCard from '../assets/volume-bot-card.jpeg';
import { Ticker } from './Ticker';

/**
 * The strategies section — "treated special" per the owner's request.
 * This is what separates NadoBro from every other Telegram bot.
 * 
 * Market Making, Delta Neutral, Copy Trading, and Volume Bot — each with
 * real detail, editorial weight, and room to breathe. Not a uniform card grid.
 */
export function StrategiesSection() {
  return (
    <section id="strategies" className="relative py-16 sm:py-24 md:py-32 px-5 sm:px-6 border-t border-border overflow-hidden scroll-mt-28 md:scroll-mt-16" data-testid="section-strategies">
      {/* Ambient gradient — softer, wider */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-full max-w-4xl h-96 bg-accent/5 blur-3xl rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center mb-12 sm:mb-20">
          <motion.h2
            className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-7xl mb-5 sm:mb-6"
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
            className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            data-testid="text-strategies-subheadline"
          >
            These aren&rsquo;t starter templates. Real market making that watches your inventory, funding arbitrage, and mirror trading. The kind of thing you&rsquo;d normally need a desk to run. You&rsquo;ll find them all under <strong className="text-foreground font-semibold">Strategy Lab</strong> in the bot menu.
          </motion.p>
        </div>

        {/* Market Making — the flagship */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-10 sm:mb-16 md:mb-20"
          data-testid="strategy-market-making"
        >
          <div className="border border-border rounded-2xl p-5 sm:p-8 md:p-10 lg:p-12 bg-card">
            <div className="flex items-start gap-3 sm:gap-4 mb-5 sm:mb-6">
              <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <span className="text-2xl" aria-hidden="true">📊</span>
              </div>
              <div>
                <h3 className="font-display text-xl sm:text-2xl md:text-3xl mb-2" data-testid="text-strategy-mm-title">
                  Market Making
                </h3>
                <p className="text-base text-muted-foreground leading-relaxed" data-testid="text-strategy-mm-description">
                  A maker engine built for Nado. It quotes both sides of the perp book around the clock while keeping track of the inventory it builds up. One strategy with four modes, all sharing the same risk checks, fee model and live dashboards.
                </p>
              </div>
            </div>

            <div className="mb-6 p-4 sm:p-5 rounded-xl bg-muted/30 border border-border/50">
              <p className="text-sm font-mono text-foreground leading-relaxed" data-testid="text-strategy-mm-economics">
                NadoBro&rsquo;s market-making bots automatically place and manage maker orders on Nado, helping you capture spreads, earn maker rebates, and provide liquidity around the clock.
              </p>
              <p className="text-sm font-mono text-foreground leading-relaxed mt-3">
                Set your strategy once, monitor it from Telegram, and let NadoBro handle the repetitive execution.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="p-4 sm:p-5 rounded-xl border border-border bg-background/50">
                <h4 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                  <span className="text-accent">GRID</span>
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Symmetric maker grid around an EMA reference. For calm, range-bound markets.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl border border-border bg-background/50">
                <h4 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                  <span className="text-accent">Reverse GRID (RGRID)</span>
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Anchor follows fills, with momentum-aware reversal. For trending pairs you want to participate in.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl border border-border bg-background/50">
                <h4 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                  <span className="text-accent">Dynamic GRID (DGRID)</span>
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Auto-switches GRID ↔ RGRID based on realized variance. Set-and-forget on volatile majors.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-xl border border-border bg-background/50">
                <h4 className="font-semibold text-sm mb-1.5 flex items-center gap-2">
                  <span className="text-accent">Mid Mode</span>
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Pure mid ± spread × level. Clean maker quoting without soft-reset complexity.
                </p>
              </div>
            </div>

            <figure className="mt-8" data-testid="figure-mm-share-card">
              <img
                src={mmShareCard}
                alt="A NadoBro share card for BTC:PERP-USDC running the RGrid strategy, showing 5,316.30 dollars of volume on Nado, 1.37 dollars in net fees and 6.45 dollars of PnL."
                width={1672}
                height={941}
                loading="lazy"
                decoding="async"
                className="w-full rounded-xl border border-border"
              />
              <figcaption className="mt-3 text-xs text-muted-foreground">
                A real run, straight from the bot. Every strategy closes out with a share card like this one.
              </figcaption>
            </figure>

            <p className="mt-6 text-xs text-muted-foreground" data-testid="text-strategy-mm-risk">
              Stops are denominated in margin (notional / leverage), not raw notional, and your actual max-loss number is shown on the pre-trade card before you start.
            </p>
          </div>
        </motion.div>

        {/* Delta Neutral: the other strategy that earns its own full-width card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-10 sm:mb-16 md:mb-20"
          data-testid="strategy-delta-neutral"
        >
          <div className="border border-border rounded-2xl p-5 sm:p-8 md:p-10 lg:p-12 bg-card">
            <div className="flex items-start gap-3 sm:gap-4 mb-5 sm:mb-6">
              <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <span className="text-2xl" aria-hidden="true">📈</span>
              </div>
              <div>
                <h3 className="font-display text-xl sm:text-2xl md:text-3xl mb-2" data-testid="text-strategy-dn-title">
                  Delta Neutral
                </h3>
                <p className="text-base text-muted-foreground leading-relaxed" data-testid="text-strategy-dn-description">
                  Two offsetting legs, sized so your net exposure to price sits at roughly zero. NadoBro opens the pair for you, accrues funding hourly while the funding sign favors your side, and closes out on its own when the position drifts outside its target band.
                </p>
              </div>
            </div>

            <div className="mb-8 p-4 sm:p-5 rounded-xl bg-muted/30 border border-border/50">
              <p className="text-sm font-mono text-foreground leading-relaxed" data-testid="text-strategy-dn-economics">
                The direction of the market stops being your problem. Your returns come from funding, yield, fees, and incentives instead of predicting the next move.
              </p>
              <p className="text-sm font-mono text-foreground leading-relaxed mt-3">
                Set it up once, track it from Telegram, and let NadoBro manage the balance.
              </p>
            </div>

            <figure data-testid="figure-dn-spreads">
              <img
                src={dnSpreads}
                alt="The Spreads tab on Nado showing a delta neutral BTC position: 0.00160 kBTC long on spot against 0.00160 BTC short on perps, with spot PnL of plus 67 cents, perp PnL of plus 16 cents, and net PnL of plus 83 cents."
                width={1600}
                height={267}
                loading="lazy"
                decoding="async"
                className="w-full rounded-xl border border-border"
              />
              <figcaption className="mt-3 text-xs text-muted-foreground">
                A real spread running on Nado. The two legs are equal and opposite, so the direction of the market stops mattering.
              </figcaption>
            </figure>

            <p className="mt-6 text-xs text-muted-foreground" data-testid="text-strategy-dn-usecase">
              Reach for it when you expect funding to stay one-sided, or to park inventory between strategies without leaving Nado.
            </p>
          </div>
        </motion.div>

        {/* Copy Trading: the third strategy the owner singled out, so it gets real weight too */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-6"
          data-testid="strategy-copy-trading"
        >
          <div className="border border-border rounded-2xl p-5 sm:p-8 md:p-10 lg:p-12 bg-card">
            <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-center">
              <div>
                <div className="flex items-start gap-3 sm:gap-4 mb-5">
                  <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                    <span className="text-2xl" aria-hidden="true">👥</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl md:text-3xl pt-0.5 sm:pt-1" data-testid="text-strategy-copy-title">
                    Copy Trading
                  </h3>
                </div>
                <p className="text-base text-muted-foreground leading-relaxed mb-5" data-testid="text-strategy-copy-description">
                  Mirror the trades of any Nado wallet address. Paste an address and NadoBro polls every 30 seconds for new positions, mirroring them with the same TP/SL as the source trader.
                </p>
                <div className="mb-5 p-4 sm:p-5 rounded-xl bg-muted/30 border border-border/50">
                  <p className="text-sm font-mono text-foreground leading-relaxed" data-testid="text-strategy-copy-economics">
                    Find a wallet that trades well and let NadoBro follow it for you, at the size and leverage you choose.
                  </p>
                  <p className="text-sm font-mono text-foreground leading-relaxed mt-3">
                    Pick a wallet once, watch it from Telegram, and let NadoBro handle the mirroring.
                  </p>
                </div>
                <div className="space-y-1.5 text-xs text-muted-foreground font-mono">
                  <p>• Max 5 active mirrors per user</p>
                  <p>• Margin per trade: $5 to $5,000</p>
                  <p>• Leverage cap: 1x to 40x</p>
                  <p>• Cumulative stop-loss auto-stops</p>
                </div>
              </div>

              <figure data-testid="figure-copy-trader-card">
                <img
                  src={copyTraderCard}
                  alt="A NadoBro share card for a copied top trader on the wallet ending 02E4, showing 11,850.97 dollars of volume on Nado, 5.10 dollars in net fees and 16.62 dollars of PnL, running Grid mode. A referral code in the corner is blurred out."
                  width={1400}
                  height={788}
                  loading="lazy"
                  decoding="async"
                  className="w-full rounded-xl border border-border"
                />
                <figcaption className="mt-3 text-xs text-muted-foreground">
                  A finished copy run. Every wallet you mirror closes out with its own card, so you can see what following it actually returned.
                </figcaption>
              </figure>
            </div>
          </div>
        </motion.div>

        {/* Volume Bot: same two-column treatment as Copy Trading now that there is a real card for it */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          data-testid="strategy-volume-bot"
        >
          <div className="border border-border rounded-2xl p-5 sm:p-8 md:p-10 lg:p-12 bg-card">
            <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-center">
              <div>
                <div className="flex items-start gap-3 sm:gap-4 mb-5">
                  <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                    <span className="text-2xl" aria-hidden="true">🔄</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl md:text-3xl pt-0.5 sm:pt-1" data-testid="text-strategy-vb-title">
                    Volume Bot
                  </h3>
                </div>
                <p className="text-base text-muted-foreground leading-relaxed mb-5" data-testid="text-strategy-vb-description">
                  An automated volume strategy that rotates a fixed <Ticker>USDT0</Ticker> amount through a single Nado spot product on a buy → wait → sell loop. It runs on Nado spot only, and every order is now sent as a taker rather than posted to the book.
                </p>
                <div className="mb-5 p-4 sm:p-5 rounded-xl bg-muted/30 border border-border/50">
                  <p className="text-sm font-mono text-foreground leading-relaxed" data-testid="text-strategy-vb-economics">
                    Taker-only execution means every order fills straight away, which suits anyone who wants to build spot volume quickly and in quantity. The same balance cycles through buys and sells, so your capital stays put while the volume adds up.
                  </p>
                  <p className="text-sm font-mono text-foreground leading-relaxed mt-3">
                    Set a target once, watch it from Telegram, and it stops on its own when it gets there.
                  </p>
                </div>
                <div className="space-y-1.5 text-xs text-muted-foreground font-mono">
                  <p>• 1× (spot only)</p>
                  <p>• Default hold: 60 seconds</p>
                  <p>• Stops at target volume or stop-loss</p>
                </div>
              </div>

              <figure data-testid="figure-volume-bot-card">
                <img
                  src={volumeBotCard}
                  alt="A NadoBro share card for a KBTC Volume Bot run, showing 102.37 dollars of volume on Nado, 4 cents in net fees and PnL of zero. A referral code in the corner is blurred out."
                  width={1400}
                  height={788}
                  loading="lazy"
                  decoding="async"
                  className="w-full rounded-xl border border-border"
                />
                {/* TODO: this share card predates the switch to taker-only execution. The
                    four cents in net fees printed on the image is a maker-era figure and
                    understates what a taker run costs. The owner is supplying a replacement
                    card; swap the image before publishing. The caption no longer quotes the
                    fee, but the number is still visible in the image itself. */}
                <figcaption className="mt-3 text-xs text-muted-foreground">
                  $102.37 of spot volume from a single KBTC run. PnL is not what this one is for. The volume is.
                </figcaption>
              </figure>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
